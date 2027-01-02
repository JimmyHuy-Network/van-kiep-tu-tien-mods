// Build mẫu Huyết tu trên game web thật: đủ chức năng từng cảnh giới, món dùng tạm, ma niệm, bộ đi đường và cấu hình Ma tu cũ.
// Mỗi ca một hồ sơ trình duyệt sạch với kiếp thử, không đọc save của người chơi.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {openV8Panel, openV8Fold} = require('./v8-support.cjs');
const {installedGame, setCharacter, settle, sleep} = require('./v8-game-fixture.cjs');

const data = JSON.parse(readFileSync(path.join(__dirname, '../data/build-mauV2.json'), 'utf8'));
const template = data.tran.ma_huyet, item = id => 'item.' + id;
const manual = {kmTuDong:false, kmBuildTuDong:false, khoaBo:false, khoaBuild:false, mauRepo:false, choMa:true, kmMauLoai:{'ma_huyet:4':'day', 'ma_huyet:5':'day'}, kmMauBo:{0:'phai:ma_huyet'}};   // mẫu đầy đủ; đồ dễ kiếm có test riêng: v8-mau-de-kiem-live.cjs
// Nhân vật Luyện Khí Đại viên mãn: Thiên linh căn Thủy, Huyền Vũ thể, 24 ô Thủy và 3 ô Vô sắc, bản tâm 3.
const blood = {realm:1, body:'the_chat.huyen_vu', elements:['thuy'], open:'canh_gioi', color:'thuy', voSac:3, path:'ta', stats:{tam_ma:20, dao_tam:3}, cfg:manual};
const worn = ['duong_huyet_quyet', 'am_sat_quyet', 'huyet_anh_chi', 'thu_huyet_tram'].map(item);

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const run = (name, body, timeout = 120000) => test(name, {timeout}, async () => {
  const {page, close} = await installed.boot();
  try { await body(page); assert.deepEqual(page.errors, []); }
  finally { await close(); }
});
const button = (page, name) => page.getByRole('button', {name, exact:true}).first();
const press = async (page, name) => { await button(page, name).dispatchEvent('click'); await settle(page); };
const gear = page => page.evaluate(() => game.state.run.nhanVat.kinhMach.manh.map(p => p.item).sort());
const wholeRun = page => page.evaluate(() => JSON.stringify(game.state.run));
const fold = (page, name) => page.locator(`[data-khung="${name}"]`).first();
async function openFold(page, name) {
  await openV8Panel(page);
  await press(page, 'Bản thân');
  await press(page, 'Kinh mạch');
  const head = fold(page, name).locator('> .htt-khung-dau');
  if (await head.getAttribute('aria-expanded') === 'false') { await head.dispatchEvent('click'); await settle(page); }
  return fold(page, name).innerText();
}
async function previewTemplate(page) {
  await openFold(page, 'km_mau');
  const mode = page.getByLabel('Chế độ Tự xếp');
  await mode.selectOption('mau');
  await settle(page);
  await press(page, 'Xếp theo mẫu');
  await openV8Fold(page, 'km_xem_mon');
  await page.getByText(/^Món mẫu xếp Thông: /).first().waitFor();
}
// Chức năng của Huyết tu đọc thẳng từ dữ liệu món và lưới của game, không hỏi mod.
const functions = page => page.evaluate(() => {
  const core = (name, key) => { const [names, get] = __tuTienPatch['core/' + name]; return get()[names.split(',').indexOf(key)]; };
  const nv = game.state.run.nhanVat, content = game.env.content, km = core('character/meridians', 'computeMeridianEffects')(nv, content);
  const has = {tran:i => i.bi_dong_phai?.includes('huyet_nang'), chong:i => i.chieu?.effects?.some(e => e.kind === 'bleed'), no:i => i.chieu?.consume?.status === 'bleed',
    nap:i => i.chieu?.nap > 0, dot:i => i.chieu?.dot > 0, tieu:i => i.chieu?.huyet_nguyen > 0 || i.net?.some(n => n.base === 'essence')};
  const active = km.manh.filter(m => m.thong).map(m => content.items.get(m.item.id || m.item));
  return {roles:Object.keys(has).filter(k => active.some(has[k])), active:active.map(i => i.id).sort(), total:km.manh.length,
    over:active.filter(i => (core('character/meridians', 'pieceRealm')(i) ?? 0) > nv.canhGioi).map(i => i.id), relics:active.filter(i => i.tag?.includes('di_bao')).map(i => i.id)};
});
const travel = page => page.evaluate(() => {
  const core = (name, key) => { const [names, get] = __tuTienPatch['core/' + name]; return get()[names.split(',').indexOf(key)]; };
  const ctx = game.readCtx(), nv = ctx.run.nhanVat, km = core('character/meridians', 'computeMeridianEffects')(nv, ctx.content);
  const slot = ctx.run.viTri;
  const risk = core('world/exposure', 'exposureSite')(ctx, slot)
    ? core('world/exposure', 'detectChance')(ctx, slot)
    : core('world/exposure', 'righteousDetectChance')(ctx, slot);
  return {risk, aura:core('character/path', 'demonAura')(nv, ctx.content, km), hidden:core('character/path', 'concealment')(km),
    worst:Math.max(0, ...ctx.run.daKhamPha.map(slot => core('world/exposure', 'detectChance')(ctx, slot)))};
});

describe('V8 Build mẫu Huyết tu trên game thật', {concurrency:Number(process.env.V8_TEST_JOBS) || 3}, () => {
  const expected = [['chong', 'nap'], ['tran', 'chong', 'no', 'nap', 'dot'], ...Array(4).fill(['tran', 'chong', 'no', 'nap', 'dot', 'tieu'])];
  for (const [part, realms] of [['Phàm Nhân tới Trúc Cơ', [0, 1, 2]], ['Kết Đan tới Hóa Thần', [3, 4, 5]]]) {
    run('Theo build mẫu đối chiếu từng món và đủ chức năng: ' + part, async page => {
      for (const realm of realms) {
        // Phần tử thứ năm bằng 1 là món thêm khi còn ô trống, không bắt buộc vừa.
        const ids = template[realm].mon.filter(x => !x[4]).map(x => x[0]);
        await setCharacter(page, {...blood, realm, bag:template[realm].mon.map(x => x[0])});
        const before = await wholeRun(page);
        await previewTemplate(page);
        assert.equal(await wholeRun(page), before, 'Xem trước không sửa save');
        // docs/qa/build-kinh-lo.md: chiến đấu chỉ lấy ứng viên từ mẫu, không thưởng lấp ô.
        const preview = await fold(page, 'km_xem_mon').innerText();
        const names = await page.evaluate(ids => Object.fromEntries(ids.map(id => [id, game.env.content.items.get(id).ten])),
          template[realm].mon.map(x => x[0]));
        await press(page, '✓ Áp dụng');
        const got = await functions(page);
        assert.equal(got.total, got.active.length);
        assert(got.active.length && got.active.every(id => Object.hasOwn(names, id)));
        const placed = preview.split('\n').find(line => line.startsWith('Món mẫu xếp Thông: '));
        const unused = preview.split('\n').find(line => line.startsWith('Món mẫu chưa dùng: ')) || '';
        assert(placed, preview);
        for (const id of ids) {
          assert.equal(placed.includes(names[id]), got.active.includes(id), id);
          assert.equal(unused.includes(names[id]), !got.active.includes(id), id);
        }
        assert.deepEqual(expected[realm].filter(k => !got.roles.includes(k)), [], 'Đủ chức năng ở cảnh giới ' + realm + ' · ' + preview);
        assert.deepEqual([got.over, got.relics], [[], []]);
      }
    }, 180000);
  }

  run('Thiếu món: ghi món thiếu, dùng món thay đang có, không đổi sang chế độ khác', async page => {
    await setCharacter(page, {...blood, grid:worn, bag:[item('huyen_am_sa_y')]});
    await openFold(page, 'km_mau');
    await openV8Fold(page, 'km_mau_mon');
    const text = await fold(page, 'km_mau_mon').innerText(), rows = template[1].mon;
    const need = rows.find(x => x[2] === 'chong' && x[3].includes(item('huyet_anh_chi')));
    const name = id => page.evaluate(id => game.env.content.items.get(id).ten, id);
    assert.match(text, new RegExp('Huyết Ảnh Chỉ.*dùng tạm thay ' + await name(need[0])));
    for (const missing of ['Huyết Bạo Chỉ', 'Câu Hồn Tỏa']) assert.match(text, new RegExp(missing));
    await openV8Fold(page, 'km_mau_dk');
    assert.match(await fold(page, 'km_mau_dk').innerText(), /Vòng Huyết tu còn thiếu: chiêu nổ xuất huyết, chiêu đốt ma niệm\./);
    await previewTemplate(page);
    assert.match(await page.getByText(/^Chưa có: /).first().innerText(), /Huyết Bạo Chỉ/);
    assert.equal(await page.getByLabel('Chế độ Tự xếp').inputValue(), 'mau');
    if (await page.getByText('Bộ đang dùng đã xếp như cách này.', {exact:true}).isVisible()) {
      assert.equal(await button(page, '✓ Áp dụng').count(), 0);
      assert.deepEqual(await gear(page), [...worn].sort());
    } else {
      await press(page, '✓ Áp dụng');
    }
    const got = await functions(page);
    assert(got.active.includes(item('huyet_anh_chi')) && got.active.includes(item('duong_huyet_quyet')), got.active.join());
  });

  run('Ma niệm thấp, gần trần, vượt trần: cảnh báo khớp hàm controlCap và loseControlChance của game', async page => {
    for (const [demon, warn] of [[13, null], [40, /Sắp chạm trần/], [62, /Đang vượt trần, mỗi lượt 38% mất kiểm soát/]]) {
      await setCharacter(page, {...blood, stats:{tam_ma:demon, dao_tam:3}, grid:worn});
      const real = await page.evaluate(() => {
        const core = (name, key) => { const [names, get] = __tuTienPatch['core/' + name]; return get()[names.split(',').indexOf(key)]; };
        const nv = game.state.run.nhanVat, content = game.env.content, km = core('character/meridians', 'computeMeridianEffects')(nv, content), cap = core('character/path', 'controlCap')(nv, content, km);
        return {cap, lose:core('combat/demonBattle', 'loseControlChance')({path:'ta', value:nv.chiSo.tam_ma, cap})};
      });
      assert.equal(real.cap, 43);
      await openFold(page, 'km_mau');
      await openV8Fold(page, 'km_mau_mon');
      await previewTemplate(page);
      const text = await fold(page, 'km_xem_mon').innerText();
      assert.match(text, new RegExp('Ma niệm ' + demon + ' trên trần khống ma 43'));
      assert.equal(/mất kiểm soát/.test(text), real.lose > 0);
      if (warn) assert.match(text, warn);
      if (demon === 62) assert.equal(Math.round(real.lose * 100), 38);
    }
  }, 150000);

  run('Đi đường: thiếu Liễm tức thì cảnh báo, đủ thì che kín, số khớp hàm game', async page => {
    // Lưới bốn món, chưa có gì che.
    await setCharacter(page, {...blood, stats:{tam_ma:62, dao_tam:3}, grid:worn, explored:25});
    let text = await openFold(page, 'km_di'), real = await travel(page);
    assert(real.aura > real.hidden && real.worst > 0, JSON.stringify(real));
    assert(text.includes('Còn lộ ' + Math.round(real.aura) + ' điểm ma khí'), text);
    assert(text.includes('Liễm tức 0 · ma khí ' + Math.round(real.aura)), text);
    assert(text.includes('nguy cơ ' + Math.round(real.risk * 1000) / 10 + '%'), text);
    assert.match(text, /Chưa có món nào tăng Liễm tức/);
    assert.match(text, /Nên tìm: /);
    assert.equal(await button(page, 'Xem bộ đi đường').count(), 0);
    // Có đủ món che trong túi.
    await setCharacter(page, {...blood, stats:{tam_ma:62, dao_tam:3}, grid:worn, explored:25, bag:['huyen_am_sa_y', 'tang_khi_ngoc_boi', 'tiem_lan_quyet'].map(item)});
    text = await openFold(page, 'km_di');
    assert.match(text, /Đồ đang có cho tối đa 50 Liễm tức/);
    const before = await wholeRun(page);
    await press(page, 'Xem bộ đi đường');
    await fold(page, 'km_di').getByText(/^Sau khi đổi: /).waitFor();
    assert.equal(await wholeRun(page), before, 'Xem trước không sửa save');
    text = await fold(page, 'km_di').innerText();
    assert.match(text, /Sau khi đổi: Liễm tức 50 · ma khí 31 · nguy cơ 0%/);
    assert.match(text, /dưới 1\/3.*đạo cơ chuyển sang chính đạo/);
    const apply = fold(page, 'km_di').getByRole('button', {name:'✓ Áp dụng', exact:true});
    // Rủi ro phụ thuộc nơi đứng. Phương án phải hết hạn nếu đã chuyển vùng.
    await apply.evaluate(button => {
      const run = game.state.run, old = run.viTri;
      const other = run.daKhamPha.find(id => id !== old);
      if (other == null) throw Error('Thiếu nơi thứ hai trong kiếp thử');
      try { run.viTri = other; button.click(); } finally { run.viTri = old; }
    });
    await fold(page, 'km_di').getByText(/đã đổi.*để tính lại/).waitFor();
    assert.equal(await wholeRun(page), before);
    await press(page, 'Xem bộ đi đường');
    await apply.dispatchEvent('click');
    await settle(page);
    real = await travel(page);
    assert.deepEqual([real.hidden, real.aura], [50, 31]);
    assert(real.hidden >= real.aura && real.worst === 0, JSON.stringify(real));
  });

  run('Cấu hình Ma tu cũ giữ nguyên mẫu Ma tu, Huyết tu có mẫu riêng', async page => {
    const read = async () => page.evaluate(() => __HTT_HUONG());
    await setCharacter(page, {...blood, grid:worn, cfg:{...manual, kmMauBo:{0:'phai:ma'}}});
    const ma = await read();
    assert.equal(ma.bo[0].khoa, 'ma|');
    const mauMa = data.tran.ma[1].mon.map(x => x[0]);   // Ma tu cũng có mẫu đã thử trận riêng
    const list = ma.mau.filter(x => x[2] === 1).map(x => x[0]);
    assert(list.length > 3 && list.every(id => mauMa.includes(id)), list.join());
    await setCharacter(page, {...blood, grid:worn, cfg:manual});
    const huyet = (await read()).mau.filter(x => x[2] === 1).map(x => x[0]);
    assert.deepEqual(template[1].mon.map(x => x[0]).filter(id => !huyet.includes(id)), []);
    assert.notDeepEqual(huyet, list);
    // Mục tiêu bế quan không dùng bộ đánh nhau, vẫn chọn theo điểm tu luyện.
    await setCharacter(page, {...blood, grid:worn, cfg:{...manual, kmMuc:'be_quan', kmMucBo:{0:'be_quan'}}});
    const rest = await read();
    assert.equal(rest.bo[0].khoa, 'ma_huyet|');
    assert(rest.mau.length > 0);
  });

  run('Đấu đúng luật game: mẫu mới giữ được ma niệm qua 24 trận liền, mẫu Ma tu thì không', async page => {
    await setCharacter(page, blood);
    const result = await page.evaluate(({fresh, old}) => {
      const mod = name => { const [names, get] = __tuTienPatch['core/' + name], f = get(); return Object.fromEntries(names.split(',').map((k, i) => [k, f[i]])); };
      const K = mod('character/meridians'), S = mod('combat/setup'), A = mod('combat/autoCombat'), R = mod('combat/result'), P = mod('character/path'), content = game.env.content, base = game.readCtx();
      const foes = [...content.enemies.values()].filter(e => e.canh_gioi === 1 && (e.muc || 'thuong') === 'thuong' && !e.guong).map(e => e.id).sort().filter((_, i) => i % 5 === 0).slice(0, 24);
      const fight = ids => {
        const nv = structuredClone(base.run.nhanVat);
        nv.tuiDo = Object.fromEntries(ids.map(id => [id, 1]));
        nv.kinhMach.daLinhNgo = ids;
        nv.kinhMach.manh = [];
        for (const id of ids) for (const p of K.validPlacements(nv, content, id, [0, 1, 2, 3])) {
          nv.kinhMach.manh.push(p);
          if (K.computeMeridianEffects(nv, content).manh.every(m => m.thong)) break;
          nv.kinhMach.manh.pop();
        }
        let win = 0;
        for (const [i, enemyId] of foes.entries()) {
          const ctx = {...base, run:{...base.run, seed:'huyet-tu', nhanVat:structuredClone(nv), tran:undefined}, enc:undefined, rngFor:k => Object.getPrototypeOf(base.rngFor('x')).constructor.fromSeed('huyet' + i + '|' + k)};
          const t = S.beginCombat(ctx, {enemyId, batBuoc:true});
          S.engage(t);
          for (let n = 0; !t.ketThuc && n < 400; n++) A.aiPlayerTurn(t, content);
          if (R.combatResult(t, nv.canhGioi).thang) win++;
          nv.chiSo.tam_ma = t.ta.demon.value;
        }
        return {placed:nv.kinhMach.manh.length, win, demon:nv.chiSo.tam_ma, cap:P.controlCap(nv, content, K.computeMeridianEffects(nv, content)), n:foes.length};
      };
      return {fresh:fight(fresh), old:fight(old)};
    }, {fresh:template[1].mon.filter(x => !x[4]).map(x => x[0]), old:data.mau.ma[1].map(x => x[0])});
    console.log(JSON.stringify(result));
    assert.equal(result.fresh.placed, template[1].mon.filter(x => !x[4]).length);
    assert(result.fresh.win >= 22, 'Mẫu mới thắng ít nhất 22/24');
    assert(result.fresh.demon < result.fresh.cap * 1.25, 'Ma niệm quanh trần');
    assert(result.old.demon > result.old.cap * 2, 'Mẫu Ma tu vượt trần');
  });
});
