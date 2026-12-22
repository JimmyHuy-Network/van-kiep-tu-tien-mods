// node --test tests/v8-huong-tu-live.cjs   (V8_TEST_ZIP=... để thử một ZIP khác)
// Một hướng tu cho mỗi bộ kinh mạch: chọn ở Build mẫu thì Tự xếp, Build mục tiêu, Theo build mẫu và Lộ trình phải cùng theo. Chạy trên game web thật.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {openV8Panel} = require('./v8-support.cjs');
const {cfgKey, installedGame, reload, setCharacter, settle, sleep} = require('./v8-game-fixture.cjs');

const manual = {kmTuDong:false, kmBuildTuDong:false, khoaBo:false, khoaBuild:false};
const sword = ['item.canh_kim_quyet', 'item.thanh_van_kiem_quyet', 'item.thanh_phong_kiem'], first = 'item.thiet_kiem';
const applyName = '✓ Áp dụng', moon = 'set_ma_huyet_hai_nguyet_liem';

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const run = (name, body, timeout = 120000) => test(name, {timeout}, async () => {
  const {page, close} = await installed.boot();
  try { await body(page); assert.deepEqual(page.errors, []); }
  finally { await close(); }
});
const button = (page, name) => page.getByRole('button', {name, exact:true});
const press = async (page, name) => { await button(page, name).first().dispatchEvent('click'); await settle(page); };
const probe = page => page.evaluate(() => __HTT_HUONG());
const config = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), cfgKey);
const gear = page => page.evaluate(() => game.state.run.nhanVat.kinhMach.manh.map(p => p.item).sort());
const wholeRun = page => page.evaluate(() => JSON.stringify(game.state.run));
const picker = page => page.locator('[data-htt-chon-huong]:visible');
async function open(page, group, item) {
  await openV8Panel(page);
  await press(page, group);
  await press(page, item);
  await sleep(100);
}
async function meridians(page) {
  await open(page, 'Bản thân', 'Kinh mạch');
  for (const fold of ['km_mau', 'km_tc', 'km_bo', 'km_build']) {
    const head = page.locator(`[data-khung="${fold}"] > .htt-khung-dau`).first();
    if (await head.getAttribute('aria-expanded') === 'false') { await head.dispatchEvent('click'); await settle(page); }
  }
  await picker(page).waitFor();
}
async function choose(page, value) {
  await picker(page).selectOption(value);
  await settle(page);
  assert.equal(await picker(page).inputValue(), value);
}
// Mọi dòng "Hướng tu" đang hiện cho một bộ, gom lại thành các mã khác nhau.
const shown = (page, board) => page.evaluate(bo => {
  const rows = [...document.querySelectorAll('[data-htt-huong]')].filter(e => e.dataset.bo === String(bo) && e.getClientRects().length);
  return {n:rows.length, keys:[...new Set(rows.map(e => e.getAttribute('data-htt-huong')))]};
}, board);
async function route(page) {
  await open(page, 'Tu hành', 'Lộ trình');
  const guide = page.locator('[data-htt-path-guide]:visible');
  await guide.waitFor();
  return {path:await guide.getAttribute('data-htt-current-path'), selected:await guide.locator('select').inputValue(), ...await shown(page, await page.evaluate(() => __HTT_HUONG().dangDung))};
}
async function best(page) {
  await page.locator('[data-htt-km-run-best]').dispatchEvent('click');
  await button(page, applyName).first().waitFor();
  await settle(page);
}
// Đổi dữ liệu qua game.dev để game báo cho mod biết, giống lúc nhập tông thật.
const joinSect = (page, school) => page.evaluate(k => game.dev(({run}) => {
  const slots = game.env.world.slots, list = [...(slots.values ? slots.values() : slots)];
  run.tongMon = undefined;
  const slot = k && list.map(s => s.id || s).find(id => { const p = game.env.world.info(id)?.diaDanh; return p?.loai === 'tong_mon' && p.phai === k; });
  if (k && !slot) throw Error('Không có tông phái ' + k);
  if (k) run.flags.mon_phai = slot; else delete run.flags.mon_phai;
}), school);

describe('V8 hướng tu trên game thật', {concurrency:Number(process.env.V8_TEST_JOBS) || 3}, () => {
  run('Đủ 26 phái: Build mẫu, Tự xếp, Build mục tiêu, Bộ kinh mạch và Lộ trình cùng một hướng', async page => {
    await setCharacter(page, {bag:sword, grid:[first], cfg:manual});
    await joinSect(page, 'kiem');
    const schools = await page.evaluate(() => [...game.env.content.schools.values()].map(s => [s.id.slice(7), s.ten]));
    assert.equal(schools.length, 26);
    const before = await gear(page), wrong = [];
    for (const [key, name] of schools) {
      await meridians(page);
      await choose(page, 'phai:' + key);
      const km = await shown(page, 0), {bo:[board]} = await probe(page), way = await route(page);
      if (km.n < 4 || km.keys.join() !== key + '|' || board.khoa !== key + '|' || board.ten !== name || way.path !== key || way.selected !== key || way.keys.join() !== key + '|')
        wrong.push({key, km, board, way});
    }
    assert.deepEqual(wrong, []);
    assert.deepEqual(await gear(page), before, 'Đổi hướng không tự đổi đồ');
  }, 240000);

  run('Tự xếp chọn món đúng phái đã chọn, không theo phái của tông', async page => {
    await setCharacter(page, {bag:sword, grid:[first], body:'the_chat.pham_the', cfg:manual});
    await joinSect(page, 'kiem');
    // Mỗi phái một cặp món một ô: món đúng phái yếu hơn món đối chứng 1%, chỉ thắng nhờ được chấm đúng hướng.
    const schools = await page.evaluate(() => {
      const items = game.env.content.items, base = items.get('item.thu_huyet_tram'), out = [];
      const other = he => he === 'moc' ? 'tho' : 'moc';
      for (const s of game.env.content.schools.values()) {
        if (!s.loc) continue;
        const key = s.id.slice(7), he = s.loc.he?.[0] || 'hoa';
        const make = (id, ten, uy, tag, he) => items.set(id, {...base, id, ten, tag, he, net:undefined, vu_khi:'kiem',
          chieu:{ten, phi:1, hoi:0, uy, dang:'cong'}});
        make('item.thu_dung_' + key, 'Món đúng phái ' + key, 1, s.loc.tag || [], [he]);
        make('item.thu_khac_' + key, 'Món khác phái ' + key, 1.01, [], [s.loc.he ? other(he) : he]);
        out.push(key);
      }
      return out;
    });
    assert.equal(schools.length, 24);
    const pick = async (key, value) => {
      await page.evaluate(k => {
        const nv = game.state.run.nhanVat, km = nv.kinhMach, ids = ['item.thu_dung_' + k, 'item.thu_khac_' + k];
        nv.path = game.env.content.schools.get('school.' + k).duong === 'ta' ? 'ta' : 'chinh';
        nv.tuiDo = Object.fromEntries(ids.map(id => [id, 1]));
        km.daLinhNgo = ids;
        km.manh = [];
        km.mau.fill('vo_sac');
        // Chỉ mở một ô cạnh đan điền (ô giữa lưới).
        const mid = km.trangThai.length >> 1;
        km.trangThai = km.trangThai.map((t, i) => i === mid ? t : i === mid + 1 ? 'thong' : 'tac');
      }, key);
      await meridians(page);
      await choose(page, value);
      await best(page);
      await press(page, applyName);
      return (await gear(page)).join();
    };
    const wrong = [];
    for (const key of schools) {
      const got = await pick(key, 'phai:' + key);
      if (got !== 'item.thu_dung_' + key) wrong.push([key, got]);
    }
    assert.deepEqual(wrong, []);
    // Đối chứng: chọn phái khác thì món đúng phái cũ không còn được ưu tiên.
    assert.equal(await pick('the', 'phai:ngu_thu'), 'item.thu_khac_the');
  }, 300000);

  run('Bám sát build mẫu: món mẫu yếu hơn 20% chỉ được chọn khi bật', async page => {
    for (const bam of [false, true]) {
      await setCharacter(page, {bag:sword, grid:[first], body:'the_chat.pham_the', cfg:{...manual, kmMauBo:{0:'phai:kiem'}, kmBamMau:bam, kmBamMauHs:.4}});
      const [mau] = (await probe(page)).mau.filter(([, vai, gd]) => vai === 'atk' && gd === 2);
      const ids = [mau[0], 'item.thu_doi_chung'];
      await page.evaluate(([mau, khac]) => {
        const items = game.env.content.items, base = items.get('item.thu_huyet_tram'), nv = game.state.run.nhanVat, km = nv.kinhMach, mid = km.trangThai.length >> 1;
        const make = (id, ten, uy) => items.set(id, {...base, id, ten, tag:[], he:['hoa'], net:undefined, chieu:{ten, phi:1, hoi:0, uy, dang:'cong'}});
        make(mau, 'Món mẫu', 1);
        make(khac, 'Món đối chứng', 1.2);
        nv.tuiDo = {[mau]:1, [khac]:1};
        km.daLinhNgo = [mau, khac];
        km.manh = [];
        km.mau.fill('vo_sac');
        km.trangThai = km.trangThai.map((t, i) => i === mid ? t : i === mid + 1 ? 'thong' : 'tac');
      }, ids);
      await meridians(page);
      await best(page);
      await press(page, applyName);
      assert.deepEqual(await gear(page), [ids[bam ? 0 : 1]]);
    }
  });

  run('Combo Huyết Hải Nguyệt Liêm: mọi nơi hiện combo, Tự xếp ưu tiên món lõi của combo', async page => {
    await setCharacter(page, {bag:[...sword, 'item.te_huyet_chuong'], grid:[first], cfg:manual});
    await joinSect(page, 'kiem');
    await meridians(page);
    await choose(page, 'combo:' + moon);
    const {bo:[board], diem} = await probe(page), km = await shown(page, 0);
    assert.match(board.khoa, new RegExp('\\|' + moon + '$'));
    assert.match(board.ten, /Huyết Hải Nguyệt Liêm/);
    assert.deepEqual(km.keys, [board.khoa]);
    assert.deepEqual(Object.keys(diem), ['item.te_huyet_chuong'], 'Kiếm của tông không được tính là đúng hướng');
    assert.equal(diem['item.te_huyet_chuong'], 2);
    const way = await route(page);
    assert.deepEqual(way.keys, [board.khoa]);
    assert.match(await page.locator('[data-htt-path-guide]:visible').innerText(), /Huyết Hải Nguyệt Liêm/);
    await reload(page);
    assert.equal((await probe(page)).bo[0].khoa, board.khoa);
  });

  run('Tự nhận: theo tông, tà tu theo phái tà trong kinh mạch, đổi tông thì mọi nơi đổi theo', async page => {
    await setCharacter(page, {bag:sword, grid:[first], cfg:manual});
    const auto = async () => { const p = await probe(page); return [p.bo[0].chon, p.bo[0].khoa]; };
    await joinSect(page, null);
    assert.deepEqual(await auto(), ['auto', '|']);
    await meridians(page);
    assert.match(await page.locator('[data-htt-huong]:visible').first().innerText(), /chưa xác định/);
    for (const key of ['kiem', 'dan', 'phat']) {
      await joinSect(page, key);
      assert.deepEqual(await auto(), ['auto', key + '|']);
      await meridians(page);
      assert.equal(await picker(page).inputValue(), 'auto');
      assert.deepEqual((await shown(page, 0)).keys, [key + '|']);
      assert.equal((await route(page)).path, key);
    }
    // Tà tu ở tông chính đạo: theo phái tà chiếm nhiều ô nhất.
    await page.evaluate(() => game.dev(({run}) => { run.nhanVat.path = 'ta'; }));
    assert.equal((await auto())[1], 'ma|');
    await joinSect(page, 'quy');
    assert.match((await auto())[1], /quy/);
  });

  run('Đổi hướng làm bản xem trước và build mục tiêu cũ hết hạn, không tự đổi đồ dù bật tự xếp', async page => {
    const target = {seed:'__SEED__', bo:0, cg:2, mt:'chien', plan:[{item:'item.tu_kim_phi_kiem', x:0, y:0, xoay:0}], mua:['item.tu_kim_phi_kiem']};
    await setCharacter(page, {bag:sword, grid:[first], cfg:{...manual, kmMoc:null, kmMuc:'chien', kmMauBo:{0:'phai:kiem'}, kmBuild:target}});
    // Người chơi áp tay rồi mới bật tự xếp và tự lập build, nên cả hai đang đứng yên trước khi đổi hướng.
    await meridians(page);
    await best(page);
    await press(page, applyName);
    await page.evaluate(key => {
      const cfg = JSON.parse(localStorage.getItem(key));
      sessionStorage.setItem('v8-test-cfg', JSON.stringify({...cfg, kmTuDong:true, kmBuildTuDong:true}));
      return game.saveNow(game.state.run);
    }, cfgKey);
    await reload(page);
    // Thêm lặng lẽ, không qua game.dev: nếu mod thấy món mới thì tự xếp sẽ gắn luôn và không còn gì để xem trước.
    await page.evaluate(id => { game.state.run.nhanVat.tuiDo[id] = 1; }, 'item.toai_thien_kiem');
    await meridians(page);
    await best(page);
    assert.equal(await page.locator('[data-htt-saved-plan]').count(), 1);
    const before = await gear(page);
    await choose(page, 'phai:the');
    assert.equal(await button(page, applyName).count(), 0, 'Bản xem trước của hướng cũ phải mất');
    assert.equal(await page.locator('[data-htt-saved-plan]').count(), 0, 'Build của hướng cũ không được treo ở hướng mới');
    assert.equal((await config(page)).kmBuild, null);
    for (let i = 0; i < 3; i++) { await page.evaluate(() => { game.state.run.nam += 1; }); await sleep(4000); }
    assert.deepEqual(await gear(page), before);
    await page.evaluate(() => game.saveNow(game.state.run));
    await reload(page);
    await sleep(12000);
    assert.deepEqual(await gear(page), before, 'F5 cũng không làm tự xếp chạy vì đổi hướng');
    await meridians(page);
    await choose(page, 'phai:kiem');
    assert.deepEqual((await config(page)).kmBuild?.mua, target.mua, 'Quay lại hướng cũ thì dùng lại build đã lập');
  });

  run('Hủy không đụng save; Áp dụng gắn đúng bản vừa xem của hướng mới', async page => {
    await setCharacter(page, {bag:[...sword, 'item.huyet_trao_cong', 'item.te_huyet_chuong'], grid:[first], cfg:{...manual, kmMauBo:{0:'phai:kiem'}}});
    await meridians(page);
    await choose(page, 'phai:ma');
    const save = await wholeRun(page);
    await best(page);
    assert.equal(await wholeRun(page), save);
    await press(page, 'Hủy');
    assert.equal(await wholeRun(page), save);
    assert.equal(await button(page, applyName).count(), 0);
    await best(page);
    await press(page, applyName);
    assert.notEqual(await wholeRun(page), save);
    assert.equal((await probe(page)).bo[0].khoa, 'ma|');
  });

  run('Hướng riêng từng bộ, giữ qua đổi bộ và F5; kiếp khác và save khác không bị lây', async page => {
    await setCharacter(page, {realm:5, bag:sword, grid:[first], cfg:manual});
    await meridians(page);
    await choose(page, 'phai:kiem');
    await page.getByRole('button', {name:/^Bộ 2 ·/}).first().dispatchEvent('click');
    await settle(page);
    await choose(page, 'combo:' + moon);
    const keys = (await probe(page)).bo.map(b => b.khoa);
    assert.equal(keys[0], 'kiem|');
    assert.match(keys[1], new RegExp('\\|' + moon));
    assert.equal((await route(page)).path, 'kiem', 'Chọn cho Bộ 2 không đổi hướng của bộ đang dùng');
    await page.evaluate(() => game.switchLoadout(1));
    await sleep(3300);
    assert.deepEqual((await route(page)).keys, [keys[1]]);
    await page.evaluate(() => game.saveNow(game.state.run));
    await reload(page);
    assert.deepEqual((await probe(page)).bo.map(b => b.khoa), keys);
    assert.deepEqual((await route(page)).keys, [keys[1]]);
    const save = await page.evaluate(() => game.exportSave());
    await page.evaluate(() => game.newRun({seed:'huong-kiep-khac', difficulty:'normal', gioiTinh:'nam'}));
    await sleep(500);
    assert.deepEqual((await probe(page)).bo.map(b => b.chon).filter(x => x !== 'auto'), []);
    await meridians(page);
    await choose(page, 'phai:dan');
    await page.evaluate(async data => { const e = await game.importSave(data); if (e) throw Error(String(e)); }, save);
    await sleep(500);
    assert.deepEqual((await probe(page)).bo.map(b => b.khoa), keys);
  });

  run('Cấu hình cũ có Đường tu khác Build mẫu: giữ Build mẫu, bộ chưa chọn thì nhận Đường tu cũ', async page => {
    await setCharacter(page, {realm:5, bag:sword, grid:[first], cfg:{...manual, kmDuong:'school.the', kmMauKiep:null, kmBoAct:0,
      kmBoHuong:[{muc:'chien', duong:'school.the'}, {muc:'bequan', duong:'school.dan'}], kmMauBo:{0:'phai:kiem'}}});
    assert.deepEqual((await probe(page)).bo.slice(0, 2).map(b => b.khoa), ['kiem|', 'dan|']);
    const cfg = await config(page);
    assert.equal('kmDuong' in cfg, false);
    assert(cfg.kmBoHuong.every(h => !('duong' in h)));
    assert.equal(cfg.kmBoHuong[1].muc, 'bequan');
    await meridians(page);
    assert.equal(await page.getByRole('combobox', {name:/Đường tu/}).count(), 0, 'Chỉ còn một ô chọn hướng');
    assert.equal(await picker(page).count(), 1);
  });

  run('Đề xuất bán không gọi món của tông mình là sai hướng', async page => {
    await setCharacter(page, {bag:[...sword, 'item.thuong_lan_kiem'], grid:[first], cfg:manual});
    await joinSect(page, 'kiem');
    const flagged = await page.evaluate(() => JSON.stringify(window.__HTT_NEM ? __HTT_NEM() : []));
    assert.doesNotMatch(flagged, /sai (đường|hướng)/i);
  });
});
