// node --test tests/v8-km-state-live.cjs   (V8_TEST_ZIP=... để thử một ZIP khác)
// Trạng thái Kinh mạch qua giao diện mod trên game web thật: xem trước, áp dụng, hoàn tác, tự xếp, đổi bộ, F5 và Theo build mẫu.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {openV8Panel, openV8Fold} = require('./v8-support.cjs');
const {cfgKey, installedGame, reload, setCharacter, settle, sleep} = require('./v8-game-fixture.cjs');

const basic = ['item.thanh_phong_kiem', 'item.canh_kim_quyet', 'item.thanh_van_kiem_quyet'];
const first = 'item.thiet_kiem';
// Mẫu đã thử trận của Kiếm tu ở Trúc Cơ (nhân vật Kim, Kiếm cốt), và hai món không thuộc mẫu, cũng không phải món dùng tạm của mẫu.
const template = require('../data/build-mauV2.json').tran.kiem[2].mon.map(x => x[0]);
const outside = ['item.thuong_lan_kiem', 'item.thu_thuy_kiem_quyet'];
// Bốn món kiếm để thử chế độ Tốt nhất.
const swords = ['item.suong_nhan_ngung_than_kinh', 'item.tu_kim_phi_kiem', 'item.thuong_lan_kiem', 'item.thu_thuy_kiem_quyet'];
const manual = {kmTuDong:false, kmBuildTuDong:false};
const sword = {kmMauBo:{0:'phai:kiem'}};
const has = xs => [...xs].sort();

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const run = (name, body, timeout = 90000) => test(name, {timeout}, async () => {
  const {page, close} = await installed.boot();
  try { await body(page); assert.deepEqual(page.errors, []); }
  finally { await close(); }
});
const button = (page, name) => page.getByRole('button', {name, exact:true});
const press = async (page, name) => { await button(page, name).first().dispatchEvent('click'); await settle(page); };
const applyName = '✓ Áp dụng', undoName = '↶ Hoàn tác lần xếp trước';
const state = page => page.evaluate(key => {
  const nv = game.state.run.nhanVat, km = nv.kinhMach, cfg = JSON.parse(localStorage.getItem(key));
  return {items:km.manh.map(p => p.item).sort(), board:km.activeLoadout, cfg};
}, cfgKey);
const wholeRun = page => page.evaluate(() => JSON.stringify(game.state.run));
const passYear = page => page.evaluate(() => { game.state.run.nam += 1; });
async function meridians(page) {
  await openV8Panel(page);
  await press(page, 'Bản thân');
  await press(page, 'Kinh mạch');
  await sleep(100);
}
async function best(page) {
  await page.locator('[data-htt-km-run-best]').dispatchEvent('click');
  await button(page, applyName).first().waitFor();
  await settle(page);
}
// Chấm chiến đấu có thể bỏ món yếu. Đối chiếu từng tên với lưới thật sau khi áp.
async function applyPreview(page, text, own) {
  const names = await page.evaluate(ids => ids.map(id => game.env.content.items.get(id).ten), own);
  const line = prefix => text.split('\n').find(row => row.startsWith(prefix)) || '';
  const placed = line('Món mẫu xếp Thông: '), unused = line('Món mẫu chưa dùng: ');
  const expected = own.filter((id, i) => placed.includes(names[i]));
  assert(expected.length > 0, text);
  for (const [i, id] of own.entries()) assert.equal(unused.includes(names[i]), !expected.includes(id), text);
  await press(page, applyName);
  assert.deepEqual((await state(page)).items, has(expected), 'Chỉ gắn đúng món đã báo Thông');
  const active = await page.evaluate(() => {
    const [keys, get] = __tuTienPatch['core/character/meridians'];
    const effects = get()[keys.split(',').indexOf('computeMeridianEffects')];
    return effects(game.state.run.nhanVat, game.env.content).manh.filter(m => m.thong)
      .map(m => m.item.id || m.item).sort();
  });
  assert.deepEqual(active, has(expected), 'Game xác nhận mọi mảnh đã áp đều Thông');
  return active;
}
async function byTemplate(page) {
  await page.getByRole('combobox', {name:'Chế độ Tự xếp'}).selectOption('mau');
  await settle(page);
  await press(page, 'Xếp theo mẫu');
  // Chờ nút tính xong thật. Mod vẽ lại mục trong lúc tính, nên chữ báo có thể vắng mặt một nhịp.
  await page.waitForFunction(() => {
    const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Xếp theo mẫu');
    return b && !b.disabled && !b.parentElement.innerText.includes('Đang tìm cách xếp món đang có');
  }, null, {timeout:60000});
  await settle(page);
  if (await page.locator('[data-khung="km_xem_mon"]').count()) await openV8Fold(page, 'km_xem_mon');
  return button(page, 'Xếp theo mẫu').locator('..').innerText();
}

describe('V8 Kinh mạch trên game thật', {concurrency:Number(process.env.V8_TEST_JOBS) || 3}, () => {
  run('Xem trước của Bộ 1 không áp được sang Bộ 2 hoặc lưới đã đổi', async page => {
    // Tắt tự khóa món: việc đó ghi vào save theo nhịp riêng, còn ở đây chỉ xét xem trước.
    await setCharacter(page, {bag:[...basic, ...swords], grid:[first], cfg:{...manual, khoaBo:false, khoaBuild:false}});
    await meridians(page);
    const save = await wholeRun(page);
    await best(page);
    assert.equal(await wholeRun(page), save, 'Xem trước không sửa save');
    await page.evaluate(() => game.switchLoadout(1));
    await press(page, applyName);
    assert.deepEqual((await state(page)).items, []);
    await page.evaluate(() => game.switchLoadout(0));
    await sleep(3300);
    await meridians(page);
    await best(page);
    await page.evaluate(() => { game.goHetManh(); });
    await press(page, applyName);
    assert.deepEqual((await state(page)).items, []);
  });

  run('Số Vừa gắn khớp hàm game sau khi áp, số Đủ lực nằm ở cột riêng', async page => {
    await setCharacter(page, {bag:[...basic, ...swords], grid:[first], learned:[first], cfg:manual});
    await meridians(page);
    await best(page);
    await openV8Fold(page, 'km_xem_bang');
    const table = page.locator('[data-htt-km-before-after]').first();
    assert.match(await table.innerText(), /Đang dùng\s+Vừa gắn\s+Đủ lực/);
    const row = await table.evaluate(box => {
      const cells = [...box.querySelectorAll('span, strong')].map(e => e.textContent), i = cells.indexOf('Linh lực');
      return cells.slice(i + 1, i + 4).map(t => Number(t.replace(/[^\d,]/g, '').replace(',', '.')));
    });
    await press(page, applyName);
    const real = await page.evaluate(() => {
      const [names, get] = __tuTienPatch['core/character/meridians'];
      return get()[names.split(',').indexOf('computeMeridianEffects')](game.state.run.nhanVat, game.env.content).linhLuc;
    });
    assert(Math.abs(row[1] - real) <= 0.051, `${row[1]} / ${real}`);
    assert(row[2] > row[1]);
  });

  run('Hoàn tác giữ được khi game bận và không hiện ở bộ khác', async page => {
    await setCharacter(page, {bag:[...basic, ...swords], grid:[first], cfg:manual});
    await meridians(page);
    await best(page);
    await press(page, applyName);
    const arranged = (await state(page)).items;
    await page.evaluate(() => { window.__active = game.state.run.active; game.state.run.active = {id:'ev.x'}; });
    await press(page, undoName);
    await page.evaluate(() => { game.state.run.active = window.__active; });
    assert.deepEqual((await state(page)).items, arranged);
    await page.evaluate(() => game.switchLoadout(1));
    await sleep(3300);
    await meridians(page);
    assert.equal(await button(page, undoName).count(), 0);
    await page.evaluate(() => game.switchLoadout(0));
    await sleep(3300);
    await meridians(page);
    await press(page, undoName);
    assert.deepEqual((await state(page)).items, [first]);
    assert.equal(await button(page, undoName).count(), 0);
  });

  run('Tự xếp ở Bộ 2 không làm mất hoàn tác của Bộ 1; hoàn tác xong tự xếp không đè', async page => {
    await setCharacter(page, {bag:[...basic, ...swords], grid:[first], cfg:{...manual, kmTuDong:true}});
    // Sang năm mới thì mod kiểm lại, nên cứ vài giây cho qua một năm tới khi tự xếp xong.
    const arranged = async () => {
      for (let i = 0; i < 12; i++) {
        if ((await state(page)).items.length > 1) return;
        await passYear(page);
        await sleep(3000);
      }
      assert.fail('Tự xếp không chạy');
    };
    await arranged();
    await page.evaluate(() => game.switchLoadout(1));
    await arranged();
    await page.evaluate(() => game.switchLoadout(0));
    await sleep(3300);
    await meridians(page);
    await press(page, undoName);
    assert.deepEqual((await state(page)).items, [first]);
    await sleep(15300);
    await passYear(page);
    await sleep(8000);
    assert.deepEqual((await state(page)).items, [first], 'Tự xếp không đè lựa chọn hoàn tác');
  });

  run('Cách áp tay theo mẫu còn nguyên sau F5 dù bật tự xếp; món mới làm tự xếp chạy lại', async page => {
    await setCharacter(page, {bag:[...basic, first, ...template], cfg:{...manual, kmTuDong:true, ...sword}});
    await page.evaluate(() => { game.state.run.nhanVat.kinhMach.manh = []; });
    await meridians(page);
    const applied = await applyPreview(page, await byTemplate(page), template);
    await page.evaluate(() => game.saveNow(game.state.run));
    await reload(page);
    await sleep(16000);
    await passYear(page);
    await sleep(7000);
    assert.deepEqual((await state(page)).items, applied);
    await page.evaluate(() => { game.state.run.nhanVat.tuiDo['item.trong_nhac_kiem_phap'] = 1; });
    await passYear(page);
    await page.waitForFunction(old => game.state.run.nhanVat.kinhMach.manh.map(p => p.item).sort().join() !== old, applied.join(), {timeout:15000});
  }, 120000);

  run('Cửa sổ mod bị dựng lại lúc đang lập Build mục tiêu, kết quả hiện ở cửa sổ đang mở', async page => {
    await setCharacter(page, {bag:basic, grid:[first], explored:120, stones:1e6, cfg:{...manual, ...sword, khoaBo:false, khoaBuild:false}});
    await meridians(page);
    const make = page.getByRole('button', {name:/Lập(?: lại)? build mục tiêu$/}).first();
    if (!await make.isVisible()) { await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click'); await settle(page); }
    const old = await make.elementHandle();
    await make.dispatchEvent('click');
    // Bề ngang đổi từ cỡ máy tính sang cỡ máy tính bảng thì mod dựng lại cả cửa sổ. Lên Kết Đan lần đầu, mở lại cửa sổ cũng vậy.
    await page.setViewportSize({width:900, height:720});
    await page.waitForFunction(node => !node.isConnected, old);
    const built = () => page.evaluate(key => !!JSON.parse(localStorage.getItem(key)).kmBuild, cfgKey);
    assert(!await built(), 'Ca này chỉ có nghĩa khi cửa sổ dựng lại xong trước lúc mod tính xong');
    for (let i = 0; i < 300 && !await built(); i++) await sleep(100);
    const fold = page.locator('[data-khung="km_build"]').first();
    assert.match(await fold.locator('> .htt-khung-dau').innerText(), /Đã lập/, 'Mod báo đã lập xong thì cửa sổ đang mở không được ghi Chưa lập');
    // Danh sách hiện nằm trong khung con mặc định thu gọn của cửa sổ mới.
    await openV8Fold(page, 'km_build');
    await openV8Fold(page, 'km_build_mon');
    assert(await fold.locator('[data-htt-saved-plan="0"]').first().isVisible(), 'Danh sách phải hiện ở cửa sổ đang mở');
  });

  run('Build mục tiêu đã xóa không hiện lại khi đổi bộ và F5', async page => {
    const kmBuild = {seed:'__SEED__', bo:0, cg:2, mt:'chien', plan:[{item:swords[1], x:0, y:0, xoay:0}], mua:[swords[1]]};
    await setCharacter(page, {bag:basic, grid:[first], cfg:{...manual, kmMuc:'chien', kmBuild}});
    for (const board of [1, 0]) { await page.evaluate(i => game.switchLoadout(i), board); await sleep(3300); }
    await reload(page);
    await meridians(page);
    await openV8Fold(page, 'km_build');
    await openV8Fold(page, 'km_build_mon');
    await settle(page);
    assert.equal(await page.locator('[data-htt-saved-plan]').count(), 1, 'Danh sách còn nguyên sau khi đổi bộ và F5');
    await press(page, 'Xóa build mục tiêu');
    for (const board of [1, 0]) { await page.evaluate(i => game.switchLoadout(i), board); await sleep(3300); }
    await page.evaluate(() => game.saveNow(game.state.run));
    await reload(page);
    await meridians(page);
    assert.equal(await page.locator('[data-htt-saved-plan]').count(), 0);
    const {cfg} = await state(page);
    assert.equal(cfg.kmBuild, null);
    assert(!cfg.kmBuildBo?.[0]);
  });

  run('Tự lập build cho Bộ 1 chạy xong sau khi đã đổi sang Bộ 2 thì không ghi đè build Bộ 2', async page => {
    const other = {seed:'__SEED__', bo:1, cg:2, mt:'chien', plan:[{item:'item.hoa_van_kiem_phap', x:0, y:0, xoay:0}], mua:['item.hoa_van_kiem_phap']};
    const direction = {muc:'chien', duong:null};
    // Mod bắt đầu lập build là chép nhân vật trong muaCombo. Dùng chỗ đó để biết chắc Bộ 1 đang tính dở rồi mới đổi bộ.
    await page.addInitScript(() => {
      const goc = window.structuredClone;
      window.structuredClone = (...a) => { if (/muaCombo/.test(new Error().stack)) window.dangLapBuild = true; return goc(...a); };
    });
    // Đổi sang rồi thì Bộ 2 cũng tự lập build của chính nó. Chốt build để chỉ còn kết quả tính dở của Bộ 1 có thể ghi đè.
    await setCharacter(page, {bag:basic, grid:[first], stones:99999, explored:40, cfg:{...manual, kmBuildTuDong:true, kmChot:true, kmMuc:'chien',
      kmBoAct:0, kmBoHuong:[direction, direction, direction], kmBuild:null, kmBuildBo:[null, other]}});
    await page.waitForFunction(() => window.dangLapBuild, null, {timeout:20000});
    await page.evaluate(() => game.switchLoadout(1));
    await sleep(12000);
    const {cfg} = await state(page);
    assert.equal(cfg.kmBuild?.bo, 1);
    assert.deepEqual(cfg.kmBuild.mua, other.mua);
  });

  for (const [name, own] of [['không món nào', []], ['một phần', template.slice(1, 4)], ['đủ món', template]])
    run('Theo build mẫu Trúc Cơ, Kim, Kiếm cốt: có ' + name, async page => {
      // Để khóa tự động ở mặc định: khóa đó không được làm kẹt món đang gắn.
      await setCharacter(page, {bag:own, grid:outside, cfg:{...manual, ...sword}});
      await page.waitForFunction(id => game.state.run.nhanVat.lockedItems?.includes(id), outside[0]);
      await meridians(page);
      const save = await wholeRun(page), text = await byTemplate(page);
      assert.equal(await wholeRun(page), save, 'Xem trước không sửa save');
      assert.equal(await page.getByRole('combobox', {name:'Chế độ Tự xếp'}).inputValue(), 'mau');
      if (!own.length) {
        assert.match(text, /Không có món nào của mẫu/);
        assert.equal(await button(page, applyName).count(), 0);
        return;
      }
      const missing = await page.evaluate(ids => ids.map(id => game.env.content.items.get(id).ten).join(', '), template.filter(id => !own.includes(id)));
      if (missing) assert(text.includes('Chưa có: ' + missing), text);
      else assert.doesNotMatch(text, /Chưa có:/);
      assert.match(text, /Trả về túi: .*Thương Lan Kiếm/);
      await applyPreview(page, text, own);
    });

  run('Theo build mẫu: đủ món nhưng không có chỗ đặt thì báo rõ, không tự đổi chế độ', async page => {
    await setCharacter(page, {bag:template, blocked:true, cfg:{...manual, ...sword}});
    await meridians(page);
    const text = await byTemplate(page);
    assert.match(text, /Chưa tìm được bố cục/);
    assert.match(text, /Món mẫu chưa dùng:/);
    assert.equal(await button(page, applyName).count(), 0);
    assert.equal(await page.getByRole('combobox', {name:'Chế độ Tự xếp'}).inputValue(), 'mau');
    assert.deepEqual((await state(page)).items, []);
  });

  run('Khóa món bằng tay trong lúc xem trước làm phương án hết hạn; món khóa tay được giữ nguyên', async page => {
    await setCharacter(page, {bag:template, grid:outside.slice(0, 1), cfg:{...manual, khoaBo:false, khoaBuild:false, ...sword}});
    await meridians(page);
    await byTemplate(page);
    await page.evaluate(id => game.toggleItemLock(id), outside[0]);
    await press(page, applyName);
    assert.deepEqual((await state(page)).items, outside.slice(0, 1));
    await meridians(page);
    assert.match(await byTemplate(page), /Giữ nguyên: Thương Lan Kiếm/);
  });

  run('Mod tự đồng bộ không làm mất bản xem trước theo mẫu; túi đổi thì báo tính lại', async page => {
    await setCharacter(page, {bag:template, grid:outside.slice(0, 1), cfg:{...manual, khoaBo:false, khoaBuild:false, ...sword}});
    await meridians(page);
    const text = () => button(page, 'Xếp theo mẫu').locator('..').innerText();
    const preview = await byTemplate(page);
    assert.match(preview, /Xem trước · Xếp theo mẫu · Bộ 1/);
    const synced = async change => {
      await page.evaluate(() => { document.querySelector('[data-khung="km_mau"]').dataset.cu = '1'; });
      await page.evaluate(change);
      await page.waitForFunction(() => !document.querySelector('[data-khung="km_mau"][data-cu]'), null, {timeout:20000});
      await settle(page);
    };
    await synced(() => { game.state.run.nam += 1; });
    assert.equal(await text(), preview, 'Qua năm mà túi và lưới như cũ thì bản xem trước còn nguyên');
    await synced(() => { delete game.state.run.nhanVat.tuiDo['item.thanh_suong_kiem']; game.state.run.nam += 1; });
    assert.match(await text(), /đã đổi\. Bấm Xếp theo mẫu để tính lại/);
    assert.equal(await button(page, applyName).count(), 0, 'Không còn nút áp phương án cũ');
    assert.match(await byTemplate(page), /Chưa có: Thanh Sương Kiếm/);
  });
});
