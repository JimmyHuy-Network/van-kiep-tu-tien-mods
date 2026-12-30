const { runV8Block } = require('./v8-block.cjs');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { browserFor, manifestField, modId, scriptPath } = require('./v8-support.cjs');

test('fixture cục bộ: đăng ký V8 và không xóa storage ngoài namespace V8', { timeout: 30000 }, async (t) => {
  const browser = await browserFor(t);
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const fixtureUrl = 'https://v8-smoke.invalid/';
  await context.route('**/*', async (route) => {
    if (route.request().url() === fixtureUrl) {
      await route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>V8 smoke fixture</title>' });
    } else {
      await route.abort();
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(fixtureUrl);
  await page.evaluate((id) => {
    localStorage.setItem(`mod:${id}:legacy-fixture`, 'old');
    localStorage.setItem('mod:ho_tro_tan_thu_tm:synthetic-sentinel', 'keep V7');
    localStorage.setItem('synthetic-sentinel', 'keep unrelated');
  }, modId);
  await page.addScriptTag({ path: scriptPath });
  const result = await page.evaluate((id) => {
    const matches = window.tuTienMods.filter((entry) => entry.id === id);
    return {
      registration: matches.map(({ version, apiVersion, ready }) => ({ version, apiVersion, ready: typeof ready })),
      updaterVersion: window.__VKCN.mods[id].ver,
      legacy: localStorage.getItem(`mod:${id}:legacy-fixture`),
      migrated: JSON.parse(localStorage.getItem(`mod:${id}:xoa6`)).ver,
      v7: localStorage.getItem('mod:ho_tro_tan_thu_tm:synthetic-sentinel'),
      unrelated: localStorage.getItem('synthetic-sentinel'),
    };
  }, modId);
  const version = manifestField('version');
  assert.deepEqual(result, {
    registration: [{ version, apiVersion: 1, ready: 'function' }],
    updaterVersion: version,
    legacy: null,
    migrated: version,
    v7: 'keep V7',
    unrelated: 'keep unrelated',
  });
  // A reload/new evaluation must not repeat the one-time migration.
  await page.evaluate((id) => localStorage.setItem(`mod:${id}:synthetic-new`, 'keep V8'), modId);
  await page.reload();
  await page.addScriptTag({ path: scriptPath });
  assert.equal(await page.evaluate((id) => localStorage.getItem(`mod:${id}:synthetic-new`), modId), 'keep V8');
  assert.deepEqual(errors, []);
});

function modBlock(start, end) {
  const source = require('node:fs').readFileSync(scriptPath, 'utf8');
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  assert(from >= 0 && to > from, start);
  return source.slice(from, to);
}

test('Build mục tiêu: không dùng lý do loại hay điểm cũ sau khi đổi cảnh giới', async () => {
  const nv = { canhGioi: 1, tuiDo: { owned: 1 }, kinhMach: { manh: [] } };
  const peers = Array.from({ length: 19 }, (_, i) => 'peer' + i);
  const items = new Map([
    ['owned', { pham_cap: 5 }], ['blocked', { pham_cap: 5 }], ['future', { pham_cap: 5, realm: 3 }],
    ['unlocked', { pham_cap: 4 }], ['low', { pham_cap: 1 }],
    ...peers.map(id => [id, { pham_cap: 2 }]),
  ]);
  const ctx = { run: { nhanVat: nv }, content: { items } };
  const shop = { offers: [...items.keys()].map(itemId => ({ itemId })) };
  const MUA = { kq: new Map([['unlocked', { ly: 'cảnh giới' }], ['low', { full: 9 }]]) };
  // Chạy mã dựng đến lúc chuyển túi giả cho bộ giải. Không giả lập sức chiến đấu.
  const stop = new Error('solver input');
  let candidates;
  const { muaKhoa, muaCombo } = runV8Block([
    modBlock('function huyBuildDaXoa(', 'function huyBuildDaLuu('),
    modBlock('const muaKhoa =', 'async function muaGiai('),
    modBlock('const muaKhoaOk =', 'async function muaChay('),
    '({ muaKhoa, muaCombo })',
  ].join('\n'), {
    MUA, CFG: {}, structuredClone, seedKey: () => 'test', huyChoMa: () => false,
    huyMaMuc: () => 'can',
    huyBuildDau: () => 'cùng bộ', runNow: () => ctx.run, boAct: () => 0,
    safe: fn => fn(), chanMua: () => false, mauCua: () => null, huyDuongCuaBo:() => null, huyHuongBo:() => ({k:'', ta:false, biet:false, diem:() => 0}), huyMaManh:m => m?.item?.id || m?.item,
    keIds: () => [], dgIds: () => [], tongKe: () => [],
    C: () => ({ laManh: Boolean, canhGioiDungManh: it => it.realm, itemPlaceError: (x, it, id) =>
      id === 'blocked' || (id === 'unlocked' && x.canhGioi < 2) ? 'cảnh giới' : null }),
    kmMay({ run }) {
      if (run.nhanVat === nv) return { camMa: () => false };
      candidates = Object.keys(run.nhanVat.tuiDo).filter(id => id !== 'owned');
      throw stop;
    },
  });
  MUA.k = muaKhoa(ctx);
  nv.canhGioi = 2;
  await assert.rejects(muaCombo(ctx, shop), err => err === stop);
  assert.deepEqual(candidates, ['unlocked', ...peers]);
  // Khi khóa khớp, điểm thử hiện hành vẫn được ưu tiên trong giới hạn 20 món.
  MUA.k = muaKhoa(ctx);
  MUA.kq.delete('unlocked');
  await assert.rejects(muaCombo(ctx, shop), err => err === stop);
  assert.deepEqual(candidates, ['low', 'unlocked', ...peers.slice(0, 18)]);
  for (const [field, value] of [['trangThai', 'thong'], ['mau', 'hoa']]) {
    MUA.k = muaKhoa(ctx);
    nv.kinhMach[field] = [value];
    await assert.rejects(muaCombo(ctx, shop), err => err === stop);
    assert.deepEqual(candidates, ['unlocked', ...peers]);
  }
  assert.deepEqual(nv.tuiDo, { owned: 1 });
});

test('Build đã chốt: tính lại nền đủ lực và phân biệt bước biên với điểm bỏ món', async () => {
  const nv = { tuiDo: { owned: 1 }, kinhMach: { manh: [], mastery: { owned: 1 } } };
  const ctx = { run: { nhanVat: nv }, content: { items: new Map() } };
  const mua = ['a', 'b'];
  const plan = ['owned', ...mua].map(item => ({ item }));
  // Điểm giả định chỉ để kiểm tra phép tính của mod. Cặp a+b mới cho thêm điểm.
  const scores = { '': 10, owned: 20, 'owned,a': 20, 'owned,b': 20, 'owned,a,b': 50 };
  const solver = {
    mt: 'test', maMode: 'can', base: 999, camMa: () => false, cs: () => ({}),
    tinh({ kinhMach }) {
      assert.deepEqual(Object.keys(kinhMach.mastery), []);
      return scores[kinhMach.manh.map(q => q.item).join(',')];
    },
    diem: x => x + 10, diemThat: x => x,
    giai: () => assert.fail('Không chạy lại solver khi giữ chốt'),
  };
  const { muaCombo, gopMon } = runV8Block([
    modBlock('function huyBuildDaXoa(', 'function huyBuildDaLuu('),
    modBlock('const gopMon =', 'async function muaChay('),
    '({ muaCombo, gopMon })',
  ].join('\n'), {
    CFG: { kmChot: true, kmBuild: { seed: 'test', mua, plan } },
    structuredClone, performance, setTimeout, MUA: {}, AUTO: {}, MT_TEN: {},
    kmMay: () => solver, muaKhoa: () => 'new', seedKey: () => 'test',
    huyBuildDau: () => 'cùng bộ', runNow: () => ctx.run, boAct: () => 0,
    safe: fn => fn(), C: () => ({ laManh: () => true }), mauCua: () => null,
    huyDuongCuaBo:() => null, huyHuongBo:() => ({k:'', ta:false, biet:false, diem:() => 0}), huyMaManh:m => m?.item?.id || m?.item, huyDkGiuManh: () => true, huyDkTheoPlan: () => null, saveCfg: () => {},
    keIds: () => [], dgIds: () => [], tongKe: () => [], chanMua: () => false,
    itemName: (_, id) => id,
  });
  const shop = { offers: mua.map(itemId => ({ itemId, unitPrice: 1 })) };
  const empty = await muaCombo(ctx, shop);
  assert.equal(empty.gain, 4); // (50 - 10) / 10
  assert.equal(empty.ds[0].dong, 0);
  assert.equal(gopMon(empty.ds[0]), 1.5); // (60 - 30) / 20 với điểm chọn
  assert.equal(gopMon(empty.ds[1]), 3); // (50 - 20) / 10 với điểm thật
  assert.equal(empty.ds[1].luyKe, empty.gain);
  nv.kinhMach.manh = [{ item: 'owned' }];
  assert.equal((await muaCombo(ctx, shop)).gain, 1.5); // (50 - 20) / 20
  assert.deepEqual(nv.kinhMach.mastery, { owned: 1 });
});

test('So đồ chỉ đọc dùng bộ Chiến đấu có đồ, kiểm hướng, nguồn và điểm ngay lúc gắn', async () => {
  const piece = item => ({ item, x: 0, y: 0, xoay: 0 });
  const nv = { tuiDo: { a: 1, b: 1 }, kinhMach: { manh: [], mastery: {}, daLinhNgo: ['a'],
    loadouts: [{ pieces: [piece('a')] }, { pieces: [] }] } };
  const ctx = { run: { nhanVat: nv }, content: { items: new Map(['a','b','c'].map(id => [id, { id }])) } };
  const B = { seed: 1, mt: 'chien', plan: [piece('c')] };
  const before = structuredClone({ nv, B });
  let source = null, immediate = 12;
  const M = {
    mt: 'chien', camMa: () => false,
    K: { itemPlaceError: () => null, validPlacements: (_, __, id) => [piece(id)], namLinhNgo: () => 1 },
    chon: async () => ({ tot: true, R: { plan: [piece('b')] } }),
    tinh({ kinhMach: k }) {
      const id = k.manh[0].item;
      return { manh: [{ thong: true }], d: id === 'a' ? 10 : id === 'b' ? (k.mastery.b === 0 ? immediate : 20) : 30 };
    },
    diemThat: x => x.d,
  };
  const preview = require('node:vm').runInNewContext(
    modBlock('const kmKhoaManh =', 'function kmMoiBox(') + '\nkmMoiXem', {
      CFG: { kmBuild: B, kmChot: true }, structuredClone, boAct: () => 1, boDs: n => n.kinhMach.loadouts,
      mauHuong: () => ({ muc: 'chien' }), kmMay: () => M, num: String,
      itemName: (_, id) => id, seedKey: () => 1, nguonMon: () => source,
      huyDuongCuaBo:() => null, huyHuongBo:() => ({k:'', ta:false, biet:false, diem:() => 0}), huyMaManh:m => m?.item?.id || m?.item, huyBuildDieuKien: () => ({ids: []}),
    });
  const text = await preview(ctx);
  assert.match(text, /Bộ 2 trống.*Mốc Bộ 1 · 10 \/ 10/);
  assert.match(text, /Gắn ngay.*12 \/ 20.*\nTháo a\nGắn b/);
  assert.doesNotMatch(text, /%|Nên kiếm tiếp · c ·/);
  assert.deepEqual({ nv, B }, before);
  source = { loai: 'dg', ten: 'X' };
  assert.match(await preview(ctx), /Nên kiếm tiếp · c ·.*không chắc thắng/);
  B.plan[0].xoay = 1;
  immediate = 9;
  assert.doesNotMatch(await preview(ctx), /Gắn ngay|Nên kiếm tiếp · c ·/);
  B.plan = [piece('c'), piece('c')];
  assert.doesNotMatch(await preview(ctx), /Nên kiếm tiếp · c ·/);
  nv.kinhMach.loadouts[0].pieces = [];
  assert.match(await preview(ctx), /Chưa có bộ/);
});

test('Lập lại build mục tiêu giữ hàng qua lần vẽ lại và bỏ kết quả của bộ khác', async () => {
  const ctx = { run: { nhanVat: { canhGioi:5 } } };
  let board = 0, reply, rendered, toastText, beforeResolve;
  const cfg = { kmBuild:null };
  const mua = {};
  const helpers = runV8Block(modBlock('function huyBuildXoaDat(', 'function huyBuildDaLuu(') +
    modBlock('const huyBuildKey =', '/* 7.2.2 (Huy: "1 dòng') +
    '\n({huyLapBuild,huyBuildReport})', {
      CFG:cfg, MUA:mua, KM_TD:{}, DATA_VER:0, document:{querySelector:()=>null}, ctxNow:()=>ctx,
      boAct:()=>board, muaKhoa:()=> 'run', comboKhoa:()=> 'offers', seedKey:()=> 'seed',
      huyBuildDau:()=>String(board), kmKhoaTuLap:()=> 'món',
      muaCombo:async (_ctx,_shop,manual)=>{assert.equal(manual,true); beforeResolve?.(); return reply;},
      safe:fn=>fn(), toast:text=>{toastText=text;}, act:()=>{}, note:()=>{}, saveCfg:()=>{}, itemName:(_,id)=>id,
    });
  const show = () => { rendered=helpers.huyBuildReport(ctx); };
  reply = { plan:{mua:['kiếm A']}, ds:[{id:'kiếm A'}] };
  await helpers.huyLapBuild(show);
  assert.equal(rendered.combo.ds[0].id,'kiếm A');
  reply = { plan:{mua:['kiếm B']}, ds:[{id:'kiếm B'}] };
  await helpers.huyLapBuild(show);
  mua.combo=null; // Background refresh invalidates the shop cache.
  assert.equal(helpers.huyBuildReport(ctx).combo.ds[0].id,'kiếm B');
  reply = { ds:[], ly:'không có hàng' };
  await helpers.huyLapBuild(show);
  assert.equal(rendered.reason,'không có hàng');
  assert.equal(rendered.combo,null);
  assert.equal(rendered.plan.mua[0],'kiếm B');
  beforeResolve=()=>{ board=1; };
  reply={plan:{mua:['không được lưu']},ds:[{id:'không được lưu'}]};
  await helpers.huyLapBuild(show);
  assert.match(toastText,/Đã bỏ kết quả/);
  assert.equal(helpers.huyBuildReport(ctx),null);
  assert.equal(cfg.kmBuild.mua[0],'kiếm B');
});

test('V8 giữ món của Hộ Đạo Build khi lọc bán, nộp hoặc ném đồ', () => {
  const worn = new Map([['worn', [2]]]);
  const ids = ['target', 'disposable', 'worn'];
  const run = { nhanVat: { canhGioi: 4, tuiDo: Object.fromEntries(ids.map(id => [id, 1])) } };
  const ctx = { run, content: { schools: new Map(), items: new Map(ids.map(id => [id, {
    id, ten: id, loai: 'nguyen_lieu', canh_gioi: 0, gia: 10, pham_cap: 1,
  }])) } };
  const { sale, donate, flee } = runV8Block([
    "vkBuildOwnership('ho_dao_build').protect(() => new Set(['target']));",
    modBlock('const BAN_LOAI =', 'const banXem ='),
    modBlock('function donTuiDeXuat(', 'const VD ='),
    modBlock('function huyGiuThem(', '/* 7.1.0: nút "💰 Bán nhanh"'),
    modBlock('function huyKhongBan(', 'const HUY_MEM_LY'),
    modBlock('function huyNemXem(', 'HUY_KHOI.push'),
    '({sale: banLoc(true).hold, donate: donTuiDeXuat(ctx).map(x => x.id), flee: huyNemXem(1).se_nem})',
  ].join('\n'), {
    ctx, VER: 'fixture', CFG: { ban: { cho: { target: 1 } } },
    TT: { state: () => ({ run }) }, ctxNow: () => ctx, G: () => ({ readCtx: () => ctx }),
    C: () => ({ laManh: () => false }), boMon: () => worn, huyNemSau: () => 0,
    safe: fn => fn(),
  });
  assert.deepEqual({ ...sale }, { target: 1e9, worn: 1e9 });
  assert.deepEqual([...donate], ['disposable']);
  assert.deepEqual([...flee], ['disposable ×1']);
});

test('Tra nguồn phân biệt tiệm từng thấy, kỳ đấu giá và bảo khố thiếu quyền', () => {
  const ctx = { run:{nam:5.5,viTri:'here',tongMon:{slot:'s',capBac:1}} };
  const item = 'item';
  const search = require('node:vm').runInNewContext(
    modBlock('function huyTraNguon(ctx, id)', 'const HUY_NGUON_BO') + '\nhuyTraNguon', {
      num:String,yrs:String,seedKey:()=> 'life',safe:(fn,fallback)=>{try{return fn()}catch{return fallback}},
      CFG:{kmShops:{seed:'old',ds:{a:{ten:'Tiệm kiếp cũ',of:{[item]:100}}}},kmDuDoan:false},
      travelY:()=>1,G:()=>({shopView:()=>null,travelBlockReason:()=>null}),
      tongKe:()=>[{id:item,capBac:2,gia:125}],placeName:()=> 'Tông thử', MAU_BAC:[],
      dgDuDoan:(_ctx,fresh)=>{
        assert.equal(fresh,true);
        return [{tu:5.5,den:6,slot:'far',ten:'Đại hội',mon:[{id:item,bd:80,nd:1,tran:170}]}];
      },
    });
  const result = search(ctx,item).join('\n');
  assert.doesNotMatch(result,/Tiệm kiếp cũ/);
  assert.match(result,/125 CH.*cần bậc 2/);
  assert.match(result,/khởi điểm 80 linh thạch.*170 linh thạch.*không chắc thắng.*không đến kịp/);
});

test('Luân hồi phân biệt chính, trung lập và tà, giữ lựa chọn con khi đổi điều kiện tông', () => {
  const cfg = { reroll:{tmCo:'co',tmPhe:'chinh',tmPhai:['kiem']} };
  const places = {
    a:{loai:'tong_mon',ten:'Tông A',phai:'kiem',chinh_ma:'chinh'},
    b:{loai:'tong_mon',ten:'Tông B',phai:'kiem',chinh_ma:'trung_lap'},
    c:{loai:'tong_mon',ten:'Tông C',phai:'thi',chinh_ma:'ta'},
    d:{loai:'gia_toc',ten:'Nhà D',phai:'kiem',chinh_ma:'chinh'},
  };
  const { rrTm, rrTmMatch } = require('node:vm').runInNewContext(
    modBlock('var RR_PHAI =', '/* Huy: coi linh khí') + '\n({rrTm,rrTmMatch})', {
      CFG:cfg, ctxNow:()=>({run:{banDo:'actual'},world:{slots:Object.keys(places).map(id=>({id})),info:id=>({diaDanh:places[id]})}}),
      safe:(f,fallback)=>{try{return f()}catch{return fallback}}, C:()=>({}),
    });
  const read = (slot,banDo='actual') => rrTm({banDo,flags:{mon_phai:slot}});
  assert.equal(rrTmMatch(read('a')),true);
  for(const id of ['b','c','d']) assert.equal(rrTmMatch(read(id)),false);
  assert.equal(rrTmMatch(read('a','other')),false);
  cfg.reroll.tmTen=['Tông A'];
  cfg.reroll.tmPhe='ma';
  assert.equal(rrTmMatch(read('c')),true);
  cfg.reroll.tmCo='khong';
  assert.equal(rrTmMatch(rrTm({})),true);
  assert.equal(rrTmMatch(read('c')),false);
  cfg.reroll.tmCo='';
  assert.equal(rrTmMatch(read('a')),true);
  cfg.reroll.tmCo='co';
  assert.equal(rrTmMatch(read('a')),false);
  assert.equal(rrTmMatch(read('c')),true);
  cfg.reroll.tmPhe='chinh';
  assert.equal(rrTmMatch(read('a')),true);
  assert.deepEqual(cfg.reroll.tmPhai,['kiem']);
  assert.deepEqual(cfg.reroll.tmTen,['Tông A']);
});

test('Luân hồi chỉ hiện Tự đủ số lần khi dò nhanh và có giới hạn', () => {
  const cfg = {reroll:{nhanh:true,toiDa:200,toiDaTu:false}};
  const render = require('node:vm').runInNewContext(
    modBlock('function huyRrNhanhBat(', '/* Dò: __HTT_NHANH') + '\nhuyRrNhanhBat',
    {CFG:cfg,batTat:(label,get)=>[label,get()]});
  const rows = () => {const result=[]; render({append:(x)=>result.push(x)}); return result;};
  assert.equal(rows().length,2);
  cfg.reroll.toiDa=0;
  assert.equal(rows().length,1);
  cfg.reroll.toiDa=200;
  cfg.reroll.nhanh=false;
  assert.equal(rows().length,1);
  cfg.reroll.nhanh=true;
  assert.equal(rows()[1][1],false);
});

test('Tự Săn Hồ Bì xác nhận menu theo ID, chỉ bắt đầu khi bấm và bỏ mục tiêu khi đổi kiếp', async () => {
  const item = 'item.ho_bi';
  const fox = { id: 'enemy.bach_linh_ho', ten: 'Bạch Linh Hồ', dia_hinh: ['son'] };
  const locations = ['hu-son-a', 'hu-son-b'];
  let life = 'test-life', menu = [{ id: 'enemy.da_vien', ten: 'Dã Viên' }], starts = 0, confirmation;
  const notices = [];
  const ctx = {
    run: { viTri: locations[0], daKhamPha: locations, nhanVat: { tuiDo: {} } },
    content: { enemies: new Map([[fox.id, fox]]) },
    world: { info: () => ({ diaHinh: ['son'] }) },
  };
  const cfg = { san: { mau: { safe: true } }, sanDang: 0 };
  const auto = { on: false };
  const body = { rows: [], append(...rows) { this.rows.push(...rows); } };
  const api = runV8Block(modBlock('function huyMenuSan(', '/* thẻ "🎯 Săn món"') +
    ';({ huyNoiSan, huySanMonDungNeuDoiKiep })', {
    CFG: cfg, AUTO: auto, S: { txt: '', sub: '' },
    G: () => ({ targetHuntBlock: () => null, huntTargets: () => menu, huntRisk: () => ({ level: 'safe' }) }),
    safe: (fn, fallback) => { try { return fn(); } catch { return fallback; } },
    ctxNow: () => ctx, seedKey: () => life,
    monDich: () => ({ ds: new Set([fox.id]) }),
    allowed: () => true, huyHopSan: () => true, huyLaSan: () => true,
    monSan: () => cfg.san.mon,
    monDat: (_ctx, id, so) => { cfg.san.mon = { id, so, seed: life }; },
    saveCfg() {}, autoSync() {}, toast: text => notices.push(text),
    huyAutoStart: async (_mode, _sync, ready) => {
      if (confirmation) await confirmation();
      if (ready()) { starts++; auto.on = true; cfg.sanDang = 1; }
    },
    el: (_tag, _style, text) => ({ text, rows: [], append(...rows) { this.rows.push(...rows); } }),
    btn: (text, click) => ({ text, click }),
    placeName: () => 'Hư Sơn', tenQuoc: (_ctx, slot) => slot === locations[0] ? 'Quốc A' : 'Quốc B',
    travelBetween: () => 1.5, diMat: years => years + ' năm', goBtn: () => null, line: text => ({ text }),
  });
  const sources = new Map([[item, [{ kind: 'enemy', from: fox.id }]]]);
  const render = () => {
    body.rows = [];
    api.huyNoiSan(ctx, item, body, sources, true);
    return body.rows[0].rows[1];
  };
  const blocked = render();
  assert.equal(starts, 0);
  assert(body.rows.some(x => x.text?.includes('Hư Sơn · Quốc A · hu-son-a · đang ở đây (0)')));
  assert(body.rows.some(x => x.text?.includes('Hư Sơn · Quốc B · hu-son-b · 1.5 năm')));
  assert(body.rows.some(x => x.text?.includes('chưa xác nhận có quái')));
  await blocked.click();
  assert.equal(starts, 0);
  assert.match(notices.at(-1), /Menu Săn yêu tại đây chưa có quái/);
  menu = [fox];
  const ready = render();
  assert(body.rows.some(x => x.text?.includes('có trong menu Săn yêu hiện tại')));
  assert.equal(starts, 0);
  await ready.click();
  assert.equal(starts, 1);
  assert.equal(cfg.san.mon.id, item);
  assert.match(render().text, /Dừng săn/);
  life = 'next-life';
  assert.equal(api.huySanMonDungNeuDoiKiep(), true);
  assert.equal(cfg.san.mon, null);
  assert.equal(cfg.sanDang, 0);
  auto.on = false;
  confirmation = () => { life = 'third-life'; };
  await render().click();
  assert.equal(starts, 1);
  assert.match(notices.at(-1), /Đã đổi kiếp/);
});

test('Build dùng chung: đúng loại, chỉ tính mảnh Thông, và giữ yêu cầu đang hoạt động', () => {
  const vm = require('node:vm');
  const item = (id, kind, type = 'tam_phap') => ({id, type, ngu_linh:{loai:kind}});
  const items = new Map(Object.entries({
    beast:item('beast','thu'), alt:item('alt','thu'), ghost:item('ghost','hon'),
    passive:item('passive','thu','phap_khi'),
  }));
  const nv = {tuiDo:{beast:1,alt:1},kinhMach:{manh:[]},familiars:[]};
  const ctx = {run:{nhanVat:nv},content:{items}};
  const build = vm.runInNewContext([
    modBlock('const HUY_KHE =', '/* ── them/29-build-hien-thi.js'),
    modBlock('function huyDkTheoPlan(', '/* ── them/29-huong-bo.js'),
    '({huyBuildDieuKien,huyDkGiuManh,huyDkNguonChac,huyDkHang})',
  ].join('\n'), {
    C(name) {
      if (name === 'character/kinh_mach') return {loaiManh:i=>i.type,tinhKinhMach:n=>({manh:n.kinhMach.manh})};
      return {};
    },
    safe(fn, fallback) { try { return fn(); } catch { return fallback; } },
    G:()=>({shopView:()=>null}), tongNguon:()=>null,
  });
  const layout = (...manh) => ({manh});
  const active = item => ({item,thong:true});
  const missing = build.huyBuildDieuKien(ctx,'ngu_thu',nv,layout());
  assert.equal(missing.ok,false);
  assert.deepEqual([...missing.ids],['beast','alt']);
  assert.equal(build.huyBuildDieuKien(ctx,'ngu_thu',nv,layout(active('ghost'),active('passive'),{item:'beast',thong:false})).ok,false);
  const current = build.huyBuildDieuKien(ctx,'ngu_thu',nv,layout(active('beast')));
  assert.equal(current.ok,true);
  assert.equal(build.huyDkGiuManh(current,missing),false);
  assert.equal(build.huyDkGiuManh(current,current),true);
  assert.equal(build.huyDkHang(layout(active('beast'),active('alt')),[new Set(missing.ids)]),1);
  assert.equal(build.huyDkNguonChac(ctx,'beast',{offers:[{itemId:'beast',fake:true}]}),'');
  assert.equal(build.huyDkNguonChac(ctx,'beast',{offers:[{itemId:'beast',lockCode:'sold_out'}]}),'');
  assert.match(build.huyDkNguonChac(ctx,'beast',{offers:[{itemId:'beast'}],title:'Tiệm thử'}),/Kệ đang mở/);
});
