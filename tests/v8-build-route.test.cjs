const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const source = readFileSync(join(__dirname, '../tools/htt_v8/them/29-build-luoi.js'), 'utf8');
const key = p => [p.item,p.x,p.y,p.xoay].join('|');
const solve = runInNewContext(source + '\nhuyGiaiLuoiChien', {
  // Check choices within the solver's evaluation limit, independent of CI load.
  structuredClone, performance:{now:() => 0}, setTimeout, kmKhoaManh:key,
  safe:(fn, fallback) => { try { return fn(); } catch { return fallback; } },
  kmLuoi:plan => plan.map(key).sort().join(',')
});
const pos = (item, x) => ({item, x, y:0, xoay:0});

function fixture(old, {allowed, natal, power, mauHuyet = false, rank = () => 0, cores, locked = [], templateIds, pin = [], tranh = false, seedPlan} = {}) {
  const items = new Map(['phap','kiem','yeu','ho','ngoai'].map(id => [id, {id}]));
  const nv = {natal, tuiDo:Object.fromEntries([...items.keys()].map(id => [id, 1])), kinhMach:{manh:old}};
  const K = {
    laManh:() => true, itemPlaceError:() => null, namLinhNgo:() => 0,
    loaiManh:it => it.id === 'phap' ? 'tam_phap' : 'phap_khi',
    validPlacements(sim, ct, id) {
      return (allowed[id] || []).filter(x => !sim.kinhMach.manh.some(p => p.x === x)).map(x => pos(id,x));
    }
  };
  const tinh = ({kinhMach:{manh}}) => ({
    manh:manh.map(p => ({...p, thong:p.x < 2 || manh.some(q => q.item === 'phap' && q.x === 1)})),
    diemNghich:manh.some(p => p.item === 'ngoai') ? 1 : 0,
    power:power(manh),
  });
  return solve({nv, ct:{items}, K, tinh, diemChon:km => ({hang:rank(km), diem:km.power}),
    honHan:(a,b) => a.hang > b.hang || a.hang === b.hang && a.diem > b.diem,
    camMa:() => false, pin, fixed:locked, templateIds,
    nhanh:false, tranh, baoTien:() => {}, ms:250, thao:2, hopHuong:() => 0, seedPlan, mauHuyet, loi:cores});
}
const layout = result => Array.from(result.plan, key).sort();

test('Kinh lộ có thể tốt hơn khi dời cùng pháp khí, không thưởng món làm giảm sức', async () => {
  const old = [pos('phap',1),pos('kiem',0),pos('yeu',3)];
  const picked = await fixture(old, {
    allowed:{phap:[1], kiem:[0,2], yeu:[3]},
    power:plan => plan.reduce((s,p) => s + (p.item === 'kiem' ? p.x === 2 ? 12 : 10 : p.item === 'yeu' ? -4 : 0), 0)
  });
  assert.deepEqual(layout(picked), layout({plan:[pos('kiem',2),pos('phap',1)]}));
  assert.equal(old[1].x, 0);
});

test('Mẫu theo toàn lưới, giữ khóa và chỉ thử món đúng mẫu', async () => {
  const fixed = pos('ho',0);
  const result = await fixture([fixed,pos('ngoai',1)], {
    allowed:{ho:[0], ngoai:[1], kiem:[1,2], phap:[1], yeu:[3]}, locked:[fixed],
    templateIds:['kiem','phap','yeu'], tranh:true,
    power:plan => plan.reduce((s,p) => s + (p.item === 'kiem' ? p.x === 2 ? 12 : 10 : p.item === 'yeu' ? -2 : p.item === 'ngoai' ? 99 : 0), 0)
  });
  assert.deepEqual(layout(result), layout({plan:[fixed,pos('phap',1),pos('kiem',2)]}));
});

test('Bám build mục tiêu vẫn giữ món ghim và khóa tay', async () => {
  const fixed = pos('ho',0), saved = pos('phap',1);
  const result = await fixture([fixed], {allowed:{ho:[0], phap:[1], kiem:[1]}, locked:[fixed], pin:[saved],
    power:plan => plan.some(p => p.item === 'kiem') ? 10 : 1});
  assert.deepEqual(layout(result), layout({plan:[fixed,saved]}));
});

test('So lưới xuất phát qua luật đặt gốc và giữ vị trí mảnh khóa', async () => {
  const fixed = pos('ho',0), old = [fixed];
  const common = {
    allowed:{ho:[0,1], phap:[1], kiem:[1,2]}, locked:[fixed],
    power:plan => {
      assert.equal(new Set(plan.map(p => p.x)).size,plan.length);
      assert(!plan.some(p => p.item === 'ho' && p.x !== fixed.x));
      return plan.length === 3 ? 100 : 0;
    },
  };
  const legal = [fixed,pos('phap',1),pos('kiem',2)];
  for (const seedPlan of [
    [fixed,pos('phap',1),pos('kiem',1)],
    [pos('ho',1),pos('phap',1),pos('kiem',2)],
  ]) {
    assert.deepEqual(layout(await fixture(old, {...common,seedPlan})),layout({plan:legal}));
  }
  assert.deepEqual(layout(await fixture(old, {...common,seedPlan:legal})),layout({plan:legal}));
});

test('Tâm pháp không vừa vẫn giữ lưới hợp lệ và khóa tay', async () => {
  const locked = pos('ho',0), old = [locked,pos('kiem',1)];
  const result = await fixture(old, {
    allowed:{ho:[0],phap:[0],kiem:[1]}, locked:[locked], cores:new Set(['phap']),
    rank:km => Number(km.manh.some(p => p.item === 'phap' && p.thong)),
    power:plan => Number(plan.some(p => p.item === 'kiem')),
  });
  assert.deepEqual(layout(result),layout({plan:old}));
});

test('Chấm vòng dài: ưu tiên hồi linh lực và có thể bỏ pháp khí yếu tiêu hao', () => {
  const zero = () => 0;
  const move = (id, uy, phi, hoi = 0) => ({id, ten:id, dang:'cong', uy, phi, hoi});
  const basic = move('quyen',1,0);
  const main = move('kiem',100,8,2);
  const weak = move('yeu',1,4);
  const pieces = [{item:{id:'phap'}, thong:true}, {
    item:{id:'kiem', loai:'phap_khi'}, thong:true, kinhLo:1.1, kinhLoCap:1.5, kinhLoDuong:[0],
  }];
  const native = {
    'combat/setup':{createPlayerSide:nv => ({
      khiHuyet:nv.hp ?? 600, khiHuyetToiDa:600, spellPower:20, toc:nv.speed ?? 2, hoThe:0, phanPhe:1, hoi:{},
      linhLuc:8, linhLucToiDa:8, linhLucMoiLuot:nv.regen, chieu:nv.moves, momentum:{},
    })},
    'combat/damage':{scoreCombatSkill:(_, a, b, m) => m.uy, computeDamage:(_, a, b, uy) => uy,
      punch:() => basic, skillHeal:zero, skillShield:zero, shieldRoom:zero},
    'combat/turn':{backlashChance:zero},
    'combat/demonBattle':{demonBlock:zero, previewDemonSkill:(_, m) => m, demonCast:() => null, loseControlChance:zero},
    'combat/blood':{aiEssenceOk:() => true, payEssence:() => 1},
    'combat/weapon':{swordNeed:() => 4, addSwordMomentum:zero},
  };
  const scoreSource = readFileSync(join(__dirname, '../tools/htt_v8/them/29-build-kinh-lo.js'), 'utf8');
  const model = runInNewContext(scoreSource + '\nhuyChienKinhLo', {C:key => native[key] || {}, safe:f => f()});
  const profile = {kinhMach:{manh:[]}, moves:[], regen:2};
  const score = model({run:{nhanVat:profile},content:{}});
  const normal = score({...profile,moves:[main]}, {manh:pieces});
  const poor = score({...profile,moves:[main,weak]}, {manh:pieces});
  const rich = score({...profile,moves:[main,weak],regen:6}, {manh:pieces});
  assert(normal.diem > poor.diem);
  assert(rich.diem > normal.diem);
  assert(poor.luotCan > 0);
  assert.equal(normal.phapKhiChinh.heSo,1.1);
  assert.deepEqual(Array.from(normal.phapKhiChinh.duong),['phap']);
  const fragile = {...profile,hp:10,speed:1};
  const slow = score({...fragile,moves:[main]}, {manh:pieces});
  const first = score({...fragile,moves:[{...main, first:true}]}, {manh:pieces});
  assert.equal(slow.diem,0,'Không cộng sát thương sau khi ngã trước lượt đầu');
  assert(first.diem > 0,'Cờ ra tay trước của game cho nhân vật lượt đánh trước khi nhận đòn');
});

test('Vòng Huyết Hải gieo, thu và tiêu Huyết nguyên, nổ Huyết chủng giữa các lượt', () => {
  const zero = () => 0;
  const basic = {id:'basic', ten:'Quyền', uy:1, phi:0, hoi:0};
  const seed = {id:'seed', ten:'Gieo', dang:'cong', uy:20, phi:1, hoi:0, sows:true};
  const spend = {id:'spend', ten:'Tế', dang:'cong', uy:5, phi:1, hoi:0, essenceCost:4};
  const burst = {id:'burst', ten:'Nổ', dang:'cong', uy:2, phi:1, hoi:0, consume:{status:'bleed',hpPct:0.02}};
  const roots = (move, foe) => move.consume && foe.bloodSeed >= 5 ? foe.bloodSeed : 0;
  const native = {
    'combat/setup':{createPlayerSide:nv => ({
      khiHuyet:600,khiHuyetToiDa:600,spellPower:2,toc:2,hoThe:0,phanPhe:1,hoi:{},
      linhLuc:12,linhLucToiDa:12,linhLucMoiLuot:12,chieu:nv.moves,
      bloodFocus:nv.focus,bloodEssence:0,momentum:{},
    })},
    'combat/damage':{scoreCombatSkill:(_, a, b, move) => move.uy + 10 * roots(move,b),
      computeDamage:(_, a, b, uy) => uy,punch:() => basic,skillHeal:zero,skillShield:zero,
      shieldRoom:zero,applyEffect:zero,startStatusTurn:zero},
    'combat/turn':{backlashChance:zero},
    'combat/demonBattle':{demonBlock:zero,previewDemonSkill:(_, move) => move,demonCast:() => null,loseControlChance:zero},
    'combat/blood':{essenceOf:unit => unit.bloodEssence,
      aiEssenceOk:(unit, move) => unit.bloodEssence >= (move.essenceCost || 0),
      payEssence:(_, unit, move) => { unit.bloodEssence -= move.essenceCost || 0; return 1; },
      bloodBurst:(_, a, b, ratio, amount) => b.khiHuyetToiDa * ratio * amount},
    'combat/bloodSeed':{bloodFocusOf:unit => unit.bloodFocus,
      plantSeed:(unit, move, foe) => {
        if (move.sows) foe.bloodSeed = Math.min(5,(foe.bloodSeed || 0) + unit.bloodFocus);
      },
      drinkSeeds:(_, unit, [foe]) => { unit.bloodEssence = Math.min(30,unit.bloodEssence + (foe.bloodSeed || 0)); }},
    'combat/hooks':{consumeFactor:() => 1,consumeStacks:(move, foe) => {
      const amount = roots(move,foe);
      if (amount) foe.bloodSeed = 0;
      return amount;
    }},
    'combat/weapon':{swordNeed:() => 4,addSwordMomentum:zero},
  };
  const source = readFileSync(join(__dirname, '../tools/htt_v8/them/29-build-kinh-lo.js'), 'utf8');
  const model = runInNewContext(source + '\nhuyChienKinhLo', {C:key => native[key] || {},safe:fn => fn()});
  const hero = {kinhMach:{manh:[]},moves:[seed,spend,burst],focus:1};
  const initial = structuredClone(hero);
  const score = model({run:{nhanVat:hero},content:{}});
  const layout = {manh:[]};
  const active = score(hero,layout);
  const inactive = score({...hero,focus:0},layout);
  assert(active.huyet.gieo >= 5);
  assert(active.huyet.thu > 0 && active.huyet.tieu > 0);
  assert(active.huyet.no > 0 && active.huyet.satThuongNo > 0);
  assert(active.diem > inactive.diem);
  assert.deepEqual({...inactive.huyet},{gieo:0,thu:0,tieu:0,no:0,satThuongNo:0,chiTieu:0});
  assert.deepEqual(score(hero,layout).huyet,active.huyet,'Các lượt thử lưới không dùng chung Huyết chủng');
  assert.deepEqual(hero,initial);
});

test('Kinh lộ qua tâm pháp đến pháp khí, bỏ bản mệnh kể cả trong mẫu và lưới gợi ý', async () => {
  const result = await fixture([], {
    allowed:{phap:[1], kiem:[2], ngoai:[0]},
    natal:{item:'ngoai'}, templateIds:['phap','kiem','ngoai'],
    seedPlan:[pos('ngoai',0), pos('phap',1), pos('kiem',2)],
    power:plan => plan.reduce((n,p) => n + (p.item === 'ngoai' ? 100 : 1), 0),
  });
  assert.deepEqual(layout(result), layout({plan:[pos('phap',1),pos('kiem',2)]}));
  assert(result.sau.manh.every(p => p.thong));
});

test('Mẫu nhiều vị trí đặt vẫn thử các chiêu cuối trước khi hết lượt chấm lưới', async () => {
  const result = await fixture([], {
    allowed:{phap:Array(2900).fill(1), kiem:[2], ho:[3], yeu:[4]},
    mauHuyet:true, cores:new Set(['phap']), templateIds:['phap','kiem','ho','yeu'],
    rank:km => km.manh.filter(p => p.item !== 'yeu').length,
    power:plan => -plan.length,
  });
  assert.deepEqual(layout(result), layout({plan:[pos('phap',1),pos('kiem',2),pos('ho',3)]}));
});

test('Áp bộ đi đường đã xác nhận được thay chiêu chiến đấu, tự xếp thường vẫn phải giữ', () => {
  const js = readFileSync(join(__dirname, '../tools/htt_v8/them/30-kinh-mach.js'), 'utf8');
  const fn = js.slice(js.indexOf('function kmApDung('), js.indexOf('return { loi: Math.max(1, thieu) }; }') + 'return { loi: Math.max(1, thieu) }; }'.length);
  const manh = [pos('huyet', 0)], nv = {kinhMach:{manh}};
  const game = {state:{run:{nhanVat:nv}}, placePiece:p => manh.push(p), removePiece:i => manh.splice(i,1)};
  const apply = runInNewContext(fn + '\nkmApDung', {
    BUILD_OWNER:{canBuild:() => true, canAuto:() => true}, TT:{game}, G:() => game,
    C:() => ({banViec:() => null}), ctxNow:() => ({run:game.state.run, content:{}}),
    safe:(f, def) => { try { return f(); } catch { return def; } },
    huyDuongCuaBo:() => 'ma_huyet', boAct:() => 0, mauHuong:() => ({muc:'chien'}),
    huyBuildDieuKien:() => ({requirements:[{active:['huyet']}]}), huyChoMa:() => true,
    huyDkGhim:() => [], huyDkNhom:r => r?.requirements || [], huyDkTheoPlan:() => ({}),
    huyDkGiuManh:() => false, kmKhoaManh:key, DATA_VER:0, CTX_RUN:null, KM_LOI:'',
  });
  const travel = [pos('an_tuc', 1)];
  assert.match(apply(travel), /mảnh bắt buộc/);
  assert.equal(manh[0].item, 'huyet');
  assert.equal(apply(travel, {diDuong:true}), null);
  assert.deepEqual(manh.map(key), travel.map(key));
});
