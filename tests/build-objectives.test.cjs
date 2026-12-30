const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const source = readFileSync(join(__dirname, '../tools/htt_v8/them/29-build-ma-niem.js'), 'utf8');

test('Mục tiêu Ma niệm chấm theo lượt còn trụ, mức Ma hóa và rủi ro vượt trần', () => {
  const score = runInNewContext(source + '\nhuyMaDiem', {});
  const stable = {ta:true, cap:140, threshold:0.8, start:106, end:116, rounds:6,
    level:676, risk:0, above:5, enhanced:4, blocked:0};
  const burn = {...stable, end:50, level:453, above:0, enhanced:0, blocked:1};
  const overflow = {...stable, end:177, level:990, risk:3, above:6, enhanced:6};
  assert(score('tang', stable) > score('tang', burn));
  assert(score('tang', stable) > score('tang', overflow));
  const rising = {...stable, start:90, end:110, level:600, above:0, enhanced:0};
  assert(score('tang', rising) > score('tang', {...rising, end:55, level:560}),
    'Tăng ưu tiên tiến tới ngưỡng, tránh vòng chiêu đốt cạn khi bắt đầu dưới ngưỡng');
  assert(score('giam', burn) > score('giam', stable));
  assert(score('giam', {...burn, blocked:5}) < score('giam', burn));
  assert(score('can', stable) > score('can', overflow));
  assert.equal(score('tang', {...overflow, ta:false}), 1);
  assert.equal(score('tang', {...overflow, rounds:0}), 1);
});

test('Ngưỡng và trần Ma hóa do game cung cấp, giữ tác dụng chỉ ở tà đạo', () => {
  const start = runInNewContext(source + '\nhuyMaDauTran', {});
  const balance = {DEMONIZE_AT:0.8, ERODE:0.2};
  const native = {demonizedOn:r => r.path === 'ta' && r.value >= r.cap * balance.DEMONIZE_AT};
  for (const cap of [50,160]) {
    const hero = value => ({demon:{path:'ta', value, cap}});
    assert.equal(start(native, balance, hero(cap * 0.8 - 1)).ready, false);
    assert.equal(start(native, balance, hero(cap * 0.8)).ready, true);
    assert.equal(start(native, balance, hero(cap + 5)).start, cap + 5);
    assert.equal(start(native, balance, {demon:{...hero(cap).demon,path:'chinh'}}).ready, false);
  }
  assert.equal(start(native, {}, {demon:{path:'ta', value:81, cap:100}}), null);
});

test('Du hành xét phần khí bị lộ, sức tự vệ và nhánh nơi hiện tại của game', () => {
  const travelSource = readFileSync(join(__dirname, '../tools/htt_v8/them/29-di-duong.js'), 'utf8');
  const path = {
    pathOf:nv => nv.path,
    gridPathInfo:km => ({share:km.evil}),
    concealment:km => km.biDong.an_tuc || 0,
    demonAura:(nv, _ct, km) => 100 * km.evil + (nv.path === 'ta' ? nv.chiSo.tam_ma * 0.5 : 0),
  };
  const calls = [];
  const exposure = {
    exposureSite:(_, slot) => slot === 'chinh' ? {factor:0.3} : undefined,
    detectChance:ctx => { calls.push(ctx.run.nhanVat.path); return 0.17; },
    righteousDetectChance:ctx => { calls.push(ctx.run.nhanVat.path); return 0.21; },
    exposedAt:() => false,
  };
  const {score, risk} = runInNewContext(travelSource + '\n({score:huyDiemLiem,risk:huyLoHienTai})', {
    C:key => key === 'character/path' ? path : exposure,
    safe:(fn, fallback) => { try { return fn(); } catch { return fallback; } },
  });
  const nv = {path:'ta', canhGioi:2, chiSo:{tam_ma:60}};
  const ctx = {run:{viTri:'chinh', nhanVat:nv}, content:{}};
  const gear = {evil:0.2, biDong:{}, linhLuc:5, linhLucToiDa:50};
  const concealed = {...gear, biDong:{an_tuc:30}};
  assert(score(ctx, nv, concealed) > score(ctx, nv, gear));
  assert(score(ctx, nv, concealed) > score(ctx, nv, {...concealed, evil:0.9}));
  assert(score(ctx, nv, concealed) > score(ctx, nv, {...concealed, linhLuc:0, linhLucToiDa:0}));
  assert.equal(risk(ctx, nv).risk, 0.17);
  assert.equal(risk({...ctx,run:{...ctx.run,viTri:'ta'}}, {...nv,path:'chinh'}).risk, 0.21);
  assert.deepEqual(calls, ['ta','chinh']);
  assert.equal(nv.chiSo.tam_ma, 60);
});
