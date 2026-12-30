const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const source = readFileSync(join(__dirname, '../tools/htt_v8/them/29-build-luoi.js'), 'utf8');
const key = p => [p.item,p.x,p.y,p.xoay].join('|');
const solve = runInNewContext(source + '\nhuyGiaiLuoiChien', {
  structuredClone, performance, setTimeout, kmKhoaManh:key,
  kmLuoi:plan => plan.map(key).sort().join(',')
});
const pos = (item, x) => ({item, x, y:0, xoay:0});

function fixture(old, {allowed, power, locked = [], templateIds, pin = [], tranh = false, seedPlan} = {}) {
  const items = new Map(['phap','kiem','yeu','ho','ngoai'].map(id => [id, {id}]));
  const nv = {tuiDo:Object.fromEntries([...items.keys()].map(id => [id, 1])), kinhMach:{manh:old}};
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
  return solve({nv, ct:{items}, K, tinh, diemChon:km => ({hang:0, diem:km.power}),
    honHan:(a, b) => a.diem > b.diem, camMa:() => false, pin, fixed:locked, templateIds,
    nhanh:false, tranh, baoTien:() => {}, ms:250, thao:2, hopHuong:() => 0, seedPlan});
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
