// node --test tests/v8-km-state.test.cjs
// Trạng thái Kinh mạch: thứ hạng cách xếp, mốc tự xếp, hoàn tác, build đã xóa, kết quả tính ngầm đến muộn.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runV8Block} = require('./v8-block.cjs');

const read = name => readFileSync(join(__dirname, '../tools/htt_v8/them', name), 'utf8');
const km = read('30-kinh-mach.js'), saved = read('31-km-da-luu.js');
const block = (from, to, src = km) => {
  const a = src.indexOf(from), b = src.indexOf(to, a);
  assert(a >= 0 && b > a, 'Không thấy khối ' + from);
  return src.slice(a, b);
};
const safe = (f, d) => { try { return f(); } catch { return d; } };
const pos = (item, x) => ({item, x, y:0, xoay:0});
const plain = x => JSON.parse(JSON.stringify(x));

// Ô 0 dành cho món bắt buộc, ô 1 cho một món tính điểm. Điểm là số giả để kiểm phép so, không phải sức chiến đấu.
function solver(score, {bag, grid}) {
  const nv = {canhGioi:2, tieuCanhGioi:0, tuiDo:bag, kinhMach:{manh:grid, daLinhNgo:Object.keys(score)}};
  const cell = id => id.startsWith('need') ? 0 : 1;
  const K = {
    laManh:()=>true, namLinhNgo:()=>0, itemPlaceError:()=>null,
    validPlacements:(s, _, id) => s.kinhMach.manh.some(p => p.x === cell(id) || p.item === id) ? [] : [pos(id, cell(id))],
    tinhKinhMach:s => ({manh:s.kinhMach.manh.map(p => ({...p, thong:true})),
      linhLuc:s.kinhMach.manh.reduce((t, p) => t + score[p.item], 0), diemNghich:0}),
  };
  const need = new Set(Object.keys(score).filter(id => id.startsWith('need')));
  const on = k => (k?.manh || []).map(p => p.item).filter(id => need.has(id));
  const conditions = read('29-build-hien-thi.js');
  const eligible = block('function huyDkDuocDung(', '/* Mảnh lõi', conditions) +
    block('function huyDkNhom(', 'function huyDkGhim(', conditions);
  const kmMay = runV8Block(eligible + block('const kmKhoaManh =', '// Xem trước độc lập') + block('function kmMay(', '/* Gắn đúng plan bằng') + '\nkmMay', {
    structuredClone, performance, setTimeout, CFG:{kmNghichCD:'can'}, C:()=>K, safe, num:String,
    mauHuong:() => ({muc:'chien'}), huyMaMuc:() => 'can', huyMaDung:() => false, huyChienKinhLo:() => null,
    huyHuongBo:() => ({k:'phu', ta:false, biet:false, diem:() => 0}), huyMaManh:m => m?.item?.id || m?.item, huyChoMa:()=>false, laDoMa:()=>false, uyMa:()=>({uy:0}), thaoMax:()=>2,
    toHop:function* () {}, itemName:(_, id) => id,
    huyBuildDieuKien:()=>({ids:[...need]}),
    huyDkHang:(k, groups) => groups.filter(g => on(k).some(id => g.has(id))).length,
    huyDkGiuManh:()=>true, huyDkTheoPlan:()=>null,
  });
  return kmMay({run:{nhanVat:nv}, content:{items:{get:id => score[id] === undefined ? null : ({id, pham_cap:4}), }, schools:new Map()}});
}

test('Cùng hạng: 1000 lên 1001 và mức cao hơn đều được nhận, chênh do làm tròn thì không', async () => {
  for (const [old, next, want] of [[1000, 1001, true], [50000, 50001, true], [1000, 1000 + 1e-10, false], [1001, 1000, false]]) {
    const M = solver({need:0, a:old, b:next}, {bag:{b:1}, grid:[pos('need', 0), pos('a', 1)]});
    const {tot, R} = await M.chon(() => () => {}, 120);
    assert.equal(tot, want, old + ' → ' + next);
    if (want) assert.deepEqual(R.plan.map(p => p.item).sort(), ['b', 'need']);
  }
});

test('Nhóm bắt buộc đang Thông luôn đứng trên điểm', async () => {
  const M = solver({need:0, a:5}, {bag:{need:1}, grid:[pos('a', 1)]});
  const {tot, gainCore, R} = await M.chon(() => () => {}, 120);
  assert.equal(tot, true);
  assert.equal(gainCore, true);
  assert(R.plan.some(p => p.item === 'need'));
  assert.equal(M.honHan({manh:[pos('need', 0)], linhLuc:0}, {manh:[pos('a', 1)], linhLuc:9e9}), true);
  assert.equal(M.honHan(null, {manh:[], linhLuc:-5}), false, 'Cách không tính được không bao giờ thắng');
});

// Phần mốc tự xếp, khóa và hoàn tác, chạy với một nhân vật giả hai bộ.
function state() {
  const nv = {canhGioi:2, tieuCanhGioi:0, tuiDo:{a:1, b:1, da:3}, lockedItems:[], kinhMach:{manh:[pos('a', 0)], activeLoadout:0}};
  const env = {nv, life:'k1', CFG:{khoaMod:{seed:'s', ids:[]}, kmMuc:'chien'}, saves:0};
  const api = runV8Block(block('const mauIdsGiu =', '  const mauIdsXep =').split('\n')[0] + '\n' + block('const nvKhoa = ()', '/* 7.2.8 (test 7.2.7') + block('const kmKhoaManh =', '// Xem trước độc lập') +
    block('const kmMoc = (bo)', '/* tm3 (Huy): món kinh mạch (túi') + block('const kmMonCo =', 'function kmTuDong(ctx)') +
    '\n({nvKhoaTay, KM_TD, kmGhiMocTuDong, kmDangGiuTay, kmKhoaTuXep, kmDauXem, kmGhiHoanTac, kmBanHoanTac})', {
    CFG:env.CFG, safe, seedKey:()=>'s', mauKiep:()=>env.life, boAct:v=>v.kinhMach.activeLoadout,
    huyMaMoc:() => [],
    runNow:()=>({nhanVat:nv}), saveCfg:()=>{env.saves++;}, huyChoMa:()=>false,
    huyHuongBo:() => ({khoa:'phu|'}), C:()=>({laManh:it=>it?.km}),
  });
  const items = new Map([['a', {km:1}], ['b', {km:1}], ['c', {km:1}], ['da', {}]]);
  return {...api, env, nv, ctx:{run:{nhanVat:nv}, content:{items}}};
}

test('Áp tay xong thì tự xếp đứng yên qua F5 và đổi bộ, chạy lại khi có món mới hoặc đổi tùy chọn', () => {
  const s = state();
  s.kmGhiMocTuDong(s.ctx);
  assert.equal(s.kmDangGiuTay(s.ctx), true);
  assert.equal(s.KM_TD.k, s.kmKhoaTuXep(s.ctx));
  // F5: mốc nằm trong cấu hình đã lưu, không nằm trong bộ nhớ tạm.
  const reloaded = state();
  Object.assign(reloaded.env.CFG, plain(s.env.CFG));
  assert.equal(reloaded.kmDangGiuTay(reloaded.ctx), true);
  // Tự dời món trong game hoặc thêm vật phẩm không gắn kinh mạch không phải lý do xếp lại.
  s.nv.kinhMach.manh = [pos('a', 3)];
  s.nv.tuiDo.da = 9;
  assert.equal(s.kmDangGiuTay(s.ctx), true);
  // Bộ khác có mốc riêng, quay về vẫn còn mốc cũ.
  s.nv.kinhMach.activeLoadout = 1;
  assert.equal(s.kmDangGiuTay(s.ctx), false);
  assert.equal(s.KM_TD.k, '');
  s.nv.kinhMach.activeLoadout = 0;
  assert.equal(s.kmDangGiuTay(s.ctx), true);
  s.nv.tuiDo.c = 1;
  assert.equal(s.kmDangGiuTay(s.ctx), false);
  delete s.nv.tuiDo.c;
  s.env.CFG.kmMuc = 'bequan';
  assert.equal(s.kmDangGiuTay(s.ctx), false);
  s.env.CFG.kmMuc = 'chien';
  s.env.life = 'k2';
  assert.equal(s.kmDangGiuTay(s.ctx), false, 'Không mang sang kiếp khác');
  s.env.life = 'k1';
  s.KM_TD.k = '';
  assert.equal(s.kmDangGiuTay(s.ctx), false, 'Bấm cho chạy lại thì bỏ giữ');
});

test('Mỗi bộ có hoàn tác riêng, chỉ dùng được đúng kiếp và lưới vừa áp; bản ghi cũ không rõ nguồn bị bỏ', () => {
  const s = state(), old = [pos('b', 0)], other = [pos('c', 1)];
  s.env.CFG.kmCu = [pos('d', 0)]; // Dạng 8.12.10 lưu cho nút Tự xếp tốt nhất.
  assert.equal(s.kmBanHoanTac(), null);
  s.kmGhiHoanTac(old);
  assert.equal(s.kmBanHoanTac(), old);
  s.nv.kinhMach.activeLoadout = 1;
  assert.equal(s.kmBanHoanTac(), null);
  s.kmGhiHoanTac(other);
  assert.equal(s.kmBanHoanTac(), other);
  s.nv.kinhMach.activeLoadout = 0;
  assert.equal(s.kmBanHoanTac(), old, 'Áp ở Bộ 2 không làm mất hoàn tác của Bộ 1');
  s.env.life = 'k2';
  assert.equal(s.kmBanHoanTac(), null);
  s.env.life = 'k1';
  s.nv.kinhMach.manh = [pos('a', 2)];
  assert.equal(s.kmBanHoanTac(), null);
});

test('Dấu xem trước đổi theo bộ, lưới, túi, khóa tay; không đổi vì khóa mod tự đặt hay thuần thục', () => {
  const s = state(), start = s.kmDauXem(s.ctx);
  s.nv.lockedItems = ['a'];
  s.env.CFG.khoaMod.ids = ['a'];
  assert.deepEqual([...s.nvKhoaTay()], []);
  s.nv.kinhMach.mastery = {a:0.4};
  assert.equal(s.kmDauXem(s.ctx), start);
  for (const [name, change, back] of [
    ['khóa tay', () => { s.env.CFG.khoaMod.ids = []; }, () => { s.env.CFG.khoaMod.ids = ['a']; }],
    ['bộ', () => { s.nv.kinhMach.activeLoadout = 1; }, () => { s.nv.kinhMach.activeLoadout = 0; }],
    ['lưới', () => { s.nv.kinhMach.manh = []; s.nv.tuiDo.a = 1; }, () => { s.nv.kinhMach.manh = [pos('a', 0)]; }],
    ['túi', () => { delete s.nv.tuiDo.b; }, () => { s.nv.tuiDo.b = 1; }],
    ['kiếp', () => { s.env.life = 'k2'; }, () => { s.env.life = 'k1'; }],
  ]) {
    change();
    assert.notEqual(s.kmDauXem(s.ctx), start, name);
    back();
    assert.equal(s.kmDauXem(s.ctx), start, name + ' trở lại');
  }
});

test('Build đã xóa không sống lại từ bản cất theo bộ, bộ bên cạnh giữ nguyên', () => {
  const a = {seed:'s', kiep:1, bo:0, mua:['a']}, b = {seed:'s', kiep:1, bo:1, mua:['b']};
  const CFG = {kmBoAct:0, kmBuild:a, kmBuildBo:[a, b]};
  const nv = {}, ctx = {run:{kiep:1, nhanVat:nv}, content:{items:new Map()}};
  const MUA = {manualBuild:{}, combo:{}, kq:new Map([['a', {}]])}, KM_TD = {k:'cũ', bk:'cũ'};
  let board = 0, key = 'món1';
  const {huyBuildDaLuu:load, huyXoaBuild:clear, huyBuildDaXoa:cleared} = runV8Block(saved + '\n({huyBuildDaLuu, huyXoaBuild, huyBuildDaXoa})', {
    CFG, MUA, KM_TD, DATA_VER:0, safe, boDongBo(){}, boAct:()=>board, seedKey:()=>'s', ctxNow:()=>ctx, mauKiep:()=>'k',
    kmKhoaTuLap:()=>key, saveCfg(){},
  });
  assert.equal(load(ctx).plan, a);
  clear(true);
  assert.equal(load(ctx), null);
  assert.deepEqual(plain(CFG.kmBuildBo), [null, b]);
  assert.equal(cleared(ctx), true);
  assert.equal(KM_TD.bk, 'món1', 'Không tự lập lại ngay sau khi xóa');
  key = 'món2';
  assert.equal(cleared(ctx), false, 'Có món mới thì được lập lại');
  board = 1; // Game vừa đổi bộ, mod chưa kịp đồng bộ: đọc bản cất của bộ mới.
  assert.equal(load(ctx).plan, b);
  CFG.kmBoAct = 1; CFG.kmBuild = a;
  assert.equal(load(ctx), null, 'Build của bộ khác không hiện nhầm');
});

test('Tự lập build ngầm: đổi bộ, xóa hoặc thay build giữa chừng thì không ghi đè', async () => {
  const run = async during => {
    const CFG = {kmBuild:null}, nv = {canhGioi:2, tuiDo:{}, kinhMach:{manh:[], mastery:{}}};
    let mark = 'bộ1';
    const M = {mt:'chien', base:0, camMa:()=>false, cs:()=>({}), tinh:n=>n.kinhMach.manh.length, diem:x=>x, diemThat:x=>x,
      giai:async () => { during({CFG, move:() => { mark = 'bộ2'; }}); return {plan:[pos('x', 0)]}; }};
    const {muaCombo} = runV8Block(block('function huyBuildDaXoa(', 'function huyBuildDaLuu(', saved) +
      block('const gopMon =', 'async function muaChay(') + '\n({muaCombo})', {
      CFG, structuredClone, performance, setTimeout, MUA:{kq:new Map()}, AUTO:{}, MT_TEN:{}, kmMay:()=>M,
      huyBuildDau:()=>mark, runNow:()=>({nhanVat:nv}), boAct:()=>0, muaKhoa:()=>'m', seedKey:()=>'s', safe,
      C:()=>({laManh:()=>true, canhGioiDungManh:()=>0, itemPlaceError:()=>null}), mauCua:()=>null, huyHuongBo:() => ({k:'', ta:false, biet:false, diem:() => 0}), huyMaManh:m => m?.item?.id || m?.item,
      huyBuildDieuKien:()=>null, huyDkNhom:()=>[], huyDkGiuManh:()=>true, huyDkTheoPlan:()=>null, saveCfg(){}, nguonMon:()=>null,
      keIds:()=>[], dgIds:()=>[], tongKe:()=>[], chanMua:()=>false, itemName:(_, id)=>id,
    });
    await muaCombo({run:{kiep:1, nhanVat:nv}, content:{items:new Map([['x', {id:'x'}]])}}, {offers:[{itemId:'x', unitPrice:1}]});
    return CFG.kmBuild;
  };
  assert.deepEqual(plain((await run(() => {})).mua), ['x'], 'Không đổi gì thì vẫn lưu');
  assert.equal(await run(({move}) => move()), null);
  const mine = {seed:'s', plan:[], mua:['tay']};
  assert.equal(await run(({CFG}) => { CFG.kmBuild = mine; }), mine);
});

test('Bảng Trước → Sau tách số thật và số giả định', () => {
  const el = (tag, style, text = '') => ({children:[], get text() { return [text, ...this.children.map(c => c.text)].join(' '); }, setAttribute(){}, append(...c) { this.children.push(...c); }});
  const show = runV8Block(saved + '\nhuyKmTruocSau', {el, S:{}, MUC:{}, num:String});
  const text = show({x:10, y:5, z:1}, {x:8, y:5, z:1}, {}, 'ghi chú', {x:16, y:7, z:1}).text.replace(/\s+/g, ' ');
  assert.match(text, /Chỉ số Trước → Sau Đang dùng Vừa gắn Đủ lực x 10 → 8 16 y 5 → 5 7 ghi chú/);
  assert.doesNotMatch(text, / z /);
});


// Điều kiện của toggleItemLock trong game 0.3.4b: món có trong danh mục và tuiDo[id] > 0.
// Fixture giữ riêng túi, mảnh đang gắn, trang bị và khóa được lưu khi món ở ngoài túi.
function lockFixture({bag = {}, grid = [], targets = [], locked = [], owned = [], known = [], templates = () => []} = {}) {
  const nv = {tuiDo:{...bag}, kinhMach:{manh:grid.map(id => pos(id, 0))},
    trangBi:{tran_phap:'other_gear'}, lockedItems:[...locked]};
  const r = {nhanVat:nv, nam:10};
  const items = new Map(known.map(id => [id, {id}]));
  const calls = [], messages = [];
  class Game {
    toggleItemLock(id) {
      calls.push(id);
      if (!(nv.tuiDo[id] > 0) || !items.has(id)) { messages.push('Vật phẩm này không có trong túi'); return; }
      nv.lockedItems = nv.lockedItems.includes(id) ? nv.lockedItems.filter(x => x !== id) : nv.lockedItems.concat(id);
    }
  }
  const game = new Game();
  const CFG = {kmBuild:{seed:'s', plan:targets.map(item => ({item}))}, khoaMod:{seed:'s', ids:[...owned], v:3, mig:1, nam:10, bo:[]}};
  const khoaBuild = runV8Block(block('const mauIdsGiu =', '  const mauIdsXep =').split('\n')[0] + '\n' + block('const nvKhoa = ()', '/* tm4-1400 (Huy): món nằm trong build') + '\nkhoaBuild', {
    CFG, safe, seedKey:()=>'s', runNow:()=>r, ctxNow:()=>({run:r,content:{items}}), G:()=>game, saveCfg:()=>{},
    setInterval:()=>{}, buildIdsGiu:()=>[], boMon:()=>new Map(grid.map(id => [id, {}])), mauMoiBo:templates,
  });
  return {cfg:CFG, nv, game, calls, messages, khoaBuild};
}

test('Tự khóa không gọi game cho mảnh chỉ thấy trên lưới hoặc ID không còn trong danh mục', () => {
  const s = lockFixture({bag:{valid:1, removed:1}, grid:['absent'], targets:['absent', 'removed', 'valid'], known:['absent', 'valid']});
  s.khoaBuild();
  s.khoaBuild();
  assert.deepEqual(s.calls, ['valid']);
  assert.deepEqual(s.messages, []);
  assert.deepEqual(s.nv.lockedItems, ['valid']);
  assert.deepEqual(s.cfg.khoaMod.ids, ['valid']);
  s.game.toggleItemLock('valid'); // mở khóa tay phải được mod tôn trọng
  s.khoaBuild();
  assert.deepEqual(s.calls, ['valid', 'valid']);
  assert.deepEqual(s.nv.lockedItems, []);
  assert(s.cfg.khoaMod.bo.includes('valid'));
  s.nv.tuiDo.absent = 1; // quay lại túi thật: tiếp tục tự khóa
  s.khoaBuild();
  assert.deepEqual(s.calls, ['valid', 'valid', 'absent']);
});

test('Khóa của mod còn trong kho không được gửi thao tác mở khóa trước khi món về túi', () => {
  const s = lockFixture({locked:['stored', 'manual'], owned:['stored'], known:['stored', 'manual']});
  s.khoaBuild();
  s.khoaBuild();
  assert.deepEqual(s.calls, []);
  assert.deepEqual(s.messages, []);
  assert.deepEqual(s.cfg.khoaMod.ids, ['stored']);
  s.nv.tuiDo.stored = 1;
  s.khoaBuild();
  assert.deepEqual(s.calls, ['stored']);
  assert.deepEqual(s.nv.lockedItems, ['manual']);
  assert.deepEqual(plain(s.cfg.khoaMod.ids), []);
});

test('Đổi mẫu giữ guard túi thật, khóa tay và mở khóa sau khi món về túi', () => {
  let easy = false;
  const templates = () => [{
    gd:3,
    ds:(easy ? ['grid', 'pocket', 'manual'] : ['stored', 'manual']).map(id => ({id, gd:3})),
    giu:new Map(),
  }];
  const s = lockFixture({
    bag:{stored:1, pocket:1, manual:1}, grid:['grid'], locked:['manual'],
    known:['grid', 'pocket', 'stored', 'manual'], templates,
  });
  s.khoaBuild();
  assert.deepEqual(s.calls, ['stored']);
  delete s.nv.tuiDo.stored;
  easy = true;
  s.khoaBuild();
  assert.deepEqual(s.calls, ['stored', 'pocket']);
  assert(s.cfg.khoaMod.ids.includes('stored'));
  s.game.toggleItemLock('pocket');
  s.khoaBuild();
  assert(s.cfg.khoaMod.bo.includes('pocket'));
  s.nv.tuiDo.stored = 1;
  s.khoaBuild();
  assert.deepEqual(s.calls, ['stored', 'pocket', 'pocket', 'stored']);
  assert.deepEqual(s.nv.lockedItems, ['manual']);
  assert.deepEqual(s.messages, []);
});
