// node --test tests/v8-mau-de-kiem-live.cjs   (O=ngu_thu3,ma_huyet4 để thử vài ô, V8_TEST_ZIP=... để thử một ZIP khác)
// Mẫu đầy đủ và mẫu đồ dễ kiếm trên game web thật: Tự xếp chỉ lấy đồ đang có, không gắn món không vừa, không tự đổi hướng;
// Build mẫu và Build mục tiêu tách nguồn đã xác minh khỏi nguồn dự đoán. Mỗi ca một hồ sơ sạch với kiếp thử, không đọc save của người chơi.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {openV8Panel} = require('./v8-support.cjs');
const {cfgKey, installedGame, reload, setCharacter, settle, sleep} = require('./v8-game-fixture.cjs');

const data = JSON.parse(readFileSync(path.join(__dirname, '../data/build-mauV2.json'), 'utf8'));
const simulator = ['mo-phong.js', 'nguoi-mon.js'].map(f => readFileSync(path.join(__dirname, '../tools/mo_phong_mau', f), 'utf8'));
const cells = Object.entries(data.tran).flatMap(([school, realms]) => Object.entries(realms).filter(([, cell]) => cell.de).map(([realm, cell]) => ({school, realm:+realm, cell, name:school + realm})));
const chosen = cells.filter(c => !process.env.O || process.env.O.split(',').includes(c.name));
const LOAI = {day:'Mẫu đầy đủ', de:'Đồ dễ kiếm'};
const ids = rows => rows.flatMap(([id,,, thay = [],, hon = []]) => [id, ...thay, ...hon]);

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const run = (name, body, options) => test(name, {timeout:180000}, async () => {
  const {page, close} = await installed.boot(options);
  try {
    for (const content of simulator) await page.addScriptTag({content});
    await body(page);
    assert.deepEqual(page.errors, []);
  } finally { await close(); }
});
const button = (page, name) => page.getByRole('button', {name, exact:true}).first();
const press = async (page, name) => { await button(page, name).dispatchEvent('click'); await settle(page); };
const wholeRun = page => page.evaluate(() => JSON.stringify(game.state.run));
const people = (page, school, realm) => page.evaluate(([k, r]) => OPT.people(k, r).tr.map(p => ({...p, colors:HY.person(p).kinhMach.mau})), [school, realm]);
const character = (who, {school, realm}, loai, more) => ({realm, body:who.body, elements:who.he, open:'canh_gioi', colors:who.colors, path:who.path, stats:{tam_ma:who.path === 'ta' ? 20 : 0, dao_tam:3}, ...more,
  cfg:{kmTuDong:false, kmBuildTuDong:false, khoaBo:false, khoaBuild:false, mauRepo:false, choMa:who.path === 'ta', kmMauLoai:loai && {[school + ':' + realm]:loai}, kmMauBo:{0:'phai:' + school}, ...more.cfg}});
async function meridians(page) { await openV8Panel(page); await press(page, 'Bản thân'); await press(page, 'Kinh mạch'); }
async function openFold(page, name) {
  const fold = page.locator(`[data-khung="${name}"]`).first(), head = fold.locator('> .htt-khung-dau');
  if (await head.getAttribute('aria-expanded') === 'false') { await head.dispatchEvent('click'); await settle(page); }
  return fold;
}
// Đọc lưới bằng hàm của game, không hỏi mod. sai: mảnh nằm ở chỗ mà game không cho đặt.
const audit = page => page.evaluate(key => {
  const core = name => { const [names, get] = __tuTienPatch['core/' + name], fns = get(); return Object.fromEntries(names.split(',').map((n, i) => [n, fns[i]])); };
  const K = core('character/kinh_mach'), nv = game.state.run.nhanVat, ct = game.env.content, manh = nv.kinhMach.manh, cfg = JSON.parse(localStorage.getItem(key));
  const sai = manh.filter(p => {
    const thu = structuredClone(nv);
    thu.kinhMach.manh = manh.filter(q => q !== p).map(q => ({...q}));
    return !K.validPlacements(thu, ct, p.item, [p.xoay]).some(q => q.x === p.x && q.y === p.y);
  }).map(p => p.item);
  return {gan:manh.map(p => p.item).sort(), thong:K.tinhKinhMach(nv, ct).manh.filter(m => m.thong).map(m => m.item.id || m.item), sai, tui:Object.entries(nv.tuiDo).filter(([, n]) => n > 0).sort(),
    huong:[nv.path, nv.pathShift ?? null, cfg.kmMauBo, cfg.kmMauLoai, cfg.kmMuc ?? null]};
}, cfgKey);
async function arrange(page, mode) {
  await page.getByLabel('Chế độ Tự xếp').selectOption(mode);
  await settle(page);
  if (mode === 'tot') await page.locator('[data-htt-km-run-best]').dispatchEvent('click');
  else await press(page, 'Xếp theo mẫu');
  await button(page, '✓ Áp dụng').waitFor({timeout:90000});
  await settle(page);
}

describe('V8 mẫu đồ dễ kiếm trên game thật', {concurrency:Number(process.env.V8_TEST_JOBS) || 3}, () => {
  for (const cell of chosen) for (const loai of ['day', 'de']) run(`Tự xếp chỉ lấy đồ đang có · ${cell.name} · ${LOAI[loai]}`, async page => {
    const rows = loai === 'de' ? cell.cell.de.mon : cell.cell.mon, main = rows.filter(x => !x[4]);
    // Cứ ba món thì thiếu một. Món thiếu có món thay thì cho món thay đầu tiên.
    const thieu = main.filter((_, i) => i % 3 === 2), co = rows.filter(x => !thieu.includes(x)).map(x => x[0]);
    const thay = thieu.map(x => (x[3] || []).find(id => !ids(rows.map(y => [y[0]])).includes(id))).filter(Boolean);
    const who = (await people(page, cell.school, cell.realm))[0];
    // Món bẫy: cần cảnh giới cao hơn, đồ ma (chỉ là bẫy với hướng chính đạo), và món đúng cảnh giới mà mẫu không có.
    const bay = await page.evaluate(([realm, evil, mau]) => {
      const core = name => { const [names, get] = __tuTienPatch['core/' + name], fns = get(); return Object.fromEntries(names.split(',').map((n, i) => [n, fns[i]])); };
      const K = core('character/kinh_mach'), all = [...game.env.content.items.values()].filter(i => K.laManh(i) && !i.thuoc && !i.di_bao && !mau.includes(i.id)), cg = i => K.canhGioiDungManh(i) ?? 0, ma = i => (i.tag || []).some(t => ['ma', 'huyet', 'nghich', 'thi', 'quy', 'doc', 'hop_hoan'].includes(t));
      const pick = f => all.filter(f).slice(0, 2).map(i => i.id);
      return {cao:pick(i => cg(i) > realm && !ma(i)), ma:evil ? [] : pick(i => cg(i) === realm && ma(i)), ngoai:pick(i => cg(i) === realm && !ma(i))};
    }, [cell.realm, who.path === 'ta', ids(rows)]);
    const bag = [...new Set([...co, ...thay, ...bay.cao, ...bay.ma, ...bay.ngoai])];
    for (const mode of ['mau', 'tot']) {
      await setCharacter(page, character(who, cell, loai, {bag}));
      await meridians(page);
      const save = await wholeRun(page), dau = await audit(page);
      await arrange(page, mode);
      assert.equal(await wholeRun(page), save, 'Xem trước không sửa save');
      if (mode === 'mau') {
        const thieuTen = await page.evaluate(ids => ids.map(id => game.env.content.items.get(id).ten), thieu.map(x => x[0])), text = await page.getByText(/^Chưa có: /).first().innerText();
        assert.deepEqual(thieuTen.filter(ten => !text.includes(ten)), [], 'Ghi rõ món còn thiếu');
      }
      await press(page, '✓ Áp dụng');
      const got = await audit(page);
      assert(got.gan.length > 0, 'Có gắn món');
      assert.deepEqual(got.gan.filter(id => !bag.includes(id)), [], 'Chỉ gắn món đang có');
      assert.equal(new Set(got.gan).size, got.gan.length, 'Không gắn một món hai lần');
      assert.deepEqual(got.tui, dau.tui, 'Túi đồ không mất và không thêm món');
      assert.deepEqual(got.sai, [], 'Mảnh nào cũng ở chỗ game cho đặt');
      assert.deepEqual(got.gan.filter(id => bay.cao.includes(id) || bay.ma.includes(id)), [], 'Không gắn món quá cảnh giới hoặc đồ ma khi chưa cho phép');
      assert.deepEqual(got.huong, dau.huong, 'Không đổi đạo cơ, hướng tu, loại mẫu hay mục tiêu');
      if (mode === 'mau') assert.deepEqual(got.gan.filter(id => !ids(rows).includes(id)), [], 'Theo build mẫu chỉ gắn món của mẫu, món thay hoặc món khó đang có');
      console.log(cell.name, loai, mode, 'gắn', got.gan.length, 'Thông', got.thong.length, 'trên', bag.length, 'món trong túi');
    }
  });

  for (const cell of chosen) {
    const rows = cell.cell.de.mon, row = rows.find(x => x[5]?.length);
    if (row) run(`Đang có món của mẫu đầy đủ thì dùng món đó, khỏi tìm món dễ kiếm · ${cell.name}`, async page => {
      const [easy,,,,, [own]] = row, [who] = await people(page, cell.school, cell.realm);
      const ten = await page.evaluate(ids => ids.map(id => game.env.content.items.get(id).ten), [easy, own]);
      await setCharacter(page, character(who, cell, 'de', {bag:[...rows.map(x => x[0]).filter(id => id !== easy), own]}));
      await meridians(page);
      const text = await (await openFold(page, 'km_mau')).innerText();
      assert(text.includes(': ' + ten[1] + ' (') && text.includes('đang có nên dùng thay ' + ten[0]), ten[1]);
      assert(!text.includes(': ' + ten[0] + ' ('), 'Không bắt tìm thêm ' + ten[0]);
      await arrange(page, 'mau');
      assert.equal(await page.getByText(/^Chưa có: /).count(), 0, 'Không còn món nào phải tìm');
      await press(page, '✓ Áp dụng');
      assert((await audit(page)).gan.includes(own), 'Gắn món đang có: ' + ten[1]);
    });
  }

  const first = chosen.find(c => c.cell.dai.thu) || chosen[0];
  if (first) run('Đổi loại mẫu chỉ đổi danh sách gợi ý, không đổi đồ, hướng tu hay save', async page => {
    const [who] = await people(page, first.school, first.realm);
    await setCharacter(page, character(who, first, undefined, {bag:first.cell.mon.slice(0, 3).map(x => x[0])}));
    await meridians(page);
    const save = await wholeRun(page), dau = await audit(page), box = page.locator('[data-htt-loai-mau]').first();
    const names = await page.evaluate(ids => Object.fromEntries(ids.map(id => [id, game.env.content.items.get(id).ten])), [...first.cell.mon, ...first.cell.de.mon].map(x => x[0]));
    const shown = async rows => {
      const fold = await openFold(page, 'km_mau');
      await fold.getByText(/^Bây giờ · /).first().waitFor();
      const text = (await fold.innerText()).split('Chuẩn bị · ')[0];
      const missing = rows.filter(x => !text.includes(': ' + names[x[0]] + ' (')).map(x => x[0]);
      if (missing.length) console.log(text.slice(-1300));
      return missing;
    };
    await openFold(page, 'km_mau');
    const initial = first.cell.de.macDinh ? 'de' : 'day', selected = initial === 'day' ? 'de' : 'day';
    const rows = loai => loai === 'day' ? first.cell.mon : first.cell.de.mon.filter(x => !(x[5] || []).length);
    assert.deepEqual(await shown(rows(initial)), [], 'Đúng mẫu mặc định');
    for (const loai of [selected, initial, selected]) {
      await page.locator('[data-khung="km_mau"] [data-htt-loai-mau]').getByRole('button', {name:LOAI[loai], exact:true}).dispatchEvent('click');
      await settle(page);
      assert.deepEqual(await shown(rows(loai)), [], 'Đủ món của ' + LOAI[loai]);
    }
    assert(await box.count());
    assert.equal(await wholeRun(page), save);
    assert.deepEqual((await audit(page)).huong.slice(0, 3), dau.huong.slice(0, 3));
    await reload(page);
    assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).kmMauLoai, cfgKey), {[first.school + ':' + first.realm]:selected}, 'Giữ lựa chọn sau khi tải lại');
    await meridians(page);
    assert.deepEqual(await shown(rows(selected)), [], 'Sau khi tải lại vẫn dùng mẫu đã chọn');
  });

  if (first) run('Nút chọn và bảng số đo vừa màn hình rộng 390 px', async page => {
    const [who] = await people(page, first.school, first.realm);
    await setCharacter(page, character(who, first, 'de', {bag:[]}));
    await meridians(page);
    const fold = await openFold(page, 'km_mau');
    const tran = await fold.evaluate(root => [root, ...root.querySelectorAll('[data-htt-loai-mau], [data-htt-loai-mau] button, [data-htt-so-do], [data-htt-so-do] span')].filter(x => {
      const box = x.getBoundingClientRect();
      return box.left < -1 || box.right > innerWidth + 1 || x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline';
    }).map(x => x.textContent.trim().slice(0, 60)));
    assert.deepEqual(tran, []);
    const so = await fold.locator('[data-htt-so-do]').first().innerText(), {day, de} = first.cell.dai;
    for (const x of [...day, ...de].flat()) assert(so.includes(x + '%'), x + '%');
  }, {viewport:{width:390, height:844}, isMobile:true, hasTouch:true});

  for (const cell of chosen.filter((c, i) => process.env.O || i === chosen.findIndex(x => x.school === c.school))) run(`Nguồn đã xác minh và nguồn dự đoán · ${cell.name}`, async page => {
    const [who] = await people(page, cell.school, cell.realm), mon = cell.cell.de.mon.map(x => x[0]);
    await setCharacter(page, character(who, cell, 'de', {bag:[], explored:500, stones:1e7}));
    // Tiệm thật ở nơi đã đi qua, năm nay có bày món của mẫu. Nhiều món trước.
    const shops = await page.evaluate(ids => {
      const core = name => { const [names, get] = __tuTienPatch['core/' + name], fns = get(); return Object.fromEntries(names.split(',').map((n, i) => [n, fns[i]])); };
      const ctx = game.readCtx(), {placeActivities} = core('encounter/director'), {shelfStock} = core('encounter/shop/market'), out = [];
      for (const slot of ctx.run.daKhamPha) for (const {id, lockedReason} of placeActivities(ctx, slot) || []) {
        const def = ctx.content.encounters.get(id);
        if (lockedReason || def?.kind !== 'cua_hang' || def.dau_gia) continue;
        const co = shelfStock(ctx, id, slot).map(x => x.itemId).filter(x => ids.includes(x));
        if (co.length) out.push({slot, name:def.ten, co});
      }
      return out.sort((a, b) => b.co.length - a.co.length).slice(0, 4);
    }, mon);
    assert(shops.length, 'Không tiệm nào đã đi qua bày món của mẫu trong năm nay');
    const visible = locator => locator.waitFor({timeout:6000}).then(() => true, () => false);
    let shop;
    for (shop of shops) {
      await page.evaluate(slot => { game.state.run.viTri = slot; return game.saveNow(game.state.run); }, shop.slot);
      await reload(page);
      const enter = page.getByRole('button', {name:/^Vào /}).first(), door = page.getByRole('button', {name:shop.name, exact:true}).first();
      if (await visible(enter)) { await enter.click(); if (await visible(door)) { await door.click(); break; } }
      shop = null;
    }
    assert(shop, 'Không vào được tiệm nào');
    await page.locator('.ui-trade .ui-item-tile').first().waitFor();
    // Món thật sự mua được ngay: đọc kệ bằng hàm của game.
    const onShelf = () => page.evaluate(ids => (game.shopView()?.offers || []).filter(o => ids.includes(o.itemId) && !o.fake && !o.lockedReason).map(o => o.itemId), mon);
    const lines = async box => {
      const names = await page.evaluate(ids => ids.map(id => [id, game.env.content.items.get(id).ten]), mon);
      return box.evaluate((root, names) => Object.fromEntries(names.map(([id, ten]) => [id, [...root.querySelectorAll('div')].map(d => d.firstElementChild?.tagName === 'SPAN' ? d.firstElementChild.textContent : '').find(t => t.includes(': ' + ten + ' ('))])), names);
    };
    const kind = text => /đã xác minh/.test(text) ? 'chac' : /chỉ dự đoán/.test(text) ? 'doan' : /Đấu giá, không chắc thắng/.test(text) ? 'dg' : /Đã thấy, chưa rõ còn hàng/.test(text) ? 'thay' : /chưa dò thấy nơi đang bán|wiki không ghi nguồn/.test(text) ? 'chua' : /Bảo khố/.test(text) ? 'kho' : 'la';
    await meridians(page);
    const buy = await onShelf(), text = await lines(await openFold(page, 'km_mau')), loai = Object.fromEntries(Object.entries(text).map(([id, t]) => [id, kind(t || '')]));
    console.log(cell.name, shop.name, 'đang bán', buy.join(', '), '|', Object.entries(loai).map(([id, x]) => id.slice(5) + ' ' + x).join(', '));
    assert(buy.length, 'Kệ đang mở phải có món của mẫu');
    assert.deepEqual(Object.keys(loai).filter(id => loai[id] === 'chac').sort(), [...new Set(buy)].sort(), 'Chỉ món đang mua được mới ghi nguồn đã xác minh');
    assert.deepEqual(Object.keys(loai).filter(id => loai[id] === 'la'), [], 'Món nào cũng phải ghi rõ loại nguồn');

    // Build mục tiêu dùng đúng các nhãn đó.
    const target = page.getByRole('button', {name:/Lập(?: lại)? build mục tiêu$/}).first();
    if (!await target.isVisible()) { await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click'); await settle(page); }
    const plan = page.locator('[data-htt-saved-plan="0"]').first(), busy = page.getByText(/Mod đang tính kinh mạch, đợi vài giây/).first();
    for (let i = 0; i < 4 && !await plan.isVisible(); i++) {
      await target.dispatchEvent('click');
      await plan.or(busy).first().waitFor({timeout:60000});
      if (!await plan.isVisible()) await sleep(4000);
    }
    const steps = await plan.evaluate(root => [...root.children].filter(d => /^Bước /.test(d.textContent)).map(d => d.innerText + ' ' + [...d.querySelectorAll('details')].map(x => x.textContent).join(' ')));
    const buyNames = await page.evaluate(() => (game.shopView()?.offers || []).filter(o => !o.fake && !o.lockedReason).map(o => game.env.content.items.get(o.itemId)?.ten));
    assert(steps.length, 'Build mục tiêu có món cần tìm');
    for (const step of steps) {
      const chac = buyNames.some(ten => step.startsWith('Bước ') && step.split('\n')[0].includes(' ' + ten));
      assert.equal(/Nguồn đã xác minh · Kệ đang mở/.test(step), chac, step.slice(0, 200));
      assert.match(step, /Nguồn đã xác minh|Nguồn dự đoán · chưa xác nhận|Đấu giá · không chắc thắng|Chưa xác minh nguồn hoặc giá/);
    }
    console.log(cell.name, 'Build mục tiêu', steps.map(x => x.replace(/\s+/g, ' ').slice(0, 110)).join(' || '));

    // Rời tiệm thì không còn gì là đã xác minh.
    await page.evaluate(() => game.leaveShop());
    await settle(page);
    await press(page, 'Tu hành');
    await meridians(page);
    const sau = await lines(await openFold(page, 'km_mau'));
    assert.deepEqual(Object.keys(sau).filter(id => kind(sau[id] || '') === 'chac'), [], 'Rời tiệm thì không món nào còn ghi nguồn đã xác minh');
  });
});
