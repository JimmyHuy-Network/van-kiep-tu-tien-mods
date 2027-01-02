'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const js = fs.readFileSync(path.resolve(__dirname, '../mods/chinh_boss_di_bao/main.js'), 'utf8');
function game(cfg = {}, seed = 0.2, difficulty = 1, navigator = {}) {
  const ctx = {
    enc: { id: 'ev.di_bao_van_dan_trung' }, first: false, won: true,
    rngFor(key) { stream.push(key); return rng; },
  };
  let rolls = [], stream = [], prizes = 0, picks = 0, nexts = 0;
  const rng = {
    chance(p) { rolls.push(p); return this.next() < p; },
    next() { nexts++; return seed; },
    pick(a) { assert.equal(this, rng); picks++; return a[0]; },
  };
  const boss = 'core/combat/setup · createEnemyUnit';
  const effects = 'core/kernel/effects · applyEffects';
  const effectCond = 'core/kernel/effects · effectCondition';
  const condition = 'core/kernel/conditions · checkCondition';
  const abyss = 'core/tower/climb · towerRelicChance';
  const condKey = (c) => c.enc ? 'cond:' + c.enc.id : 'cond';
  const hooks = {
    [boss]: (def) => ({
      id: def?.id ?? 'enemy.boss', khiHuyet: 100, khiHuyetToiDa: 100, khiHuyetThapNhat: 100,
      spellPower: 10, chieu: [{ uy: 20 }], linhLuc: 40, linhLucToiDa: 40,
    }),
    [effects]: (ar, c) => { for (const a of ar) {
      if (!hooks[condition](hooks[effectCond](a), c)) continue;
      if ('roi_di_bao' in a) {
        const r = c.rngFor('effect:' + (c.enc?.id ?? 'effect') + ':roi_di_bao');
        if (r.chance(a.roi_di_bao * difficulty) && r.pick(['relic'])) prizes++;
      } else if (a.add_item) prizes++;
      if (a.ordinary) c.rngFor('ordinary').chance(0.03);
      if (a.throwError) throw Error('effect');
    } },
    [effectCond]: (e) => e.if,
    [condition]: (c, x) => !c || Object.entries(c).every(([k, v]) => (
      k === 'all' ? v.every((y) => hooks[condition](y, x))
      : k === 'relic_chance' ? x.rngFor(condKey(x)).next() < v * (x.first ? 2 : 1)
      : k === 'ngau_nhien' ? x.rngFor(condKey(x)).next() < v
      : k === 'node_flag' ? x.won : true
    )),
    [abyss]: (floor) => floor < 40 ? 0 : Math.min(0.05, 0.015 + (floor - 40) / 800),
  };
  const window = {};
  const api = { gameVersion: '0.3.7c', game: { env: { content: {
    enemies: new Map([['enemy.boss', { id: 'enemy.boss', roi: [{ roi_di_bao: 0.02 }] }]]), encounters: new Map(),
  } } } };
  const liveHash = { [boss]: '5cdd7593', [effects]: '7815aa4a', [effectCond]: '63f4f908', [condition]: '9977b323', [abyss]: 'a06f7e86' };
  const patch = (key, name, fn, opts) => {
    const id = key + ' · ' + name;
    assert.equal(opts.expect, liveHash[id]);
    hooks[id] = fn(hooks[id]);
  };
  vm.runInNewContext(js, { window, localStorage: { getItem: () => JSON.stringify(cfg) },
    setTimeout(fn, ms) { if (ms === 800) fn(); }, navigator });
  const mod = window.tuTienMods[0];
  assert.equal(mod.id, 'chinh_boss_di_bao');
  assert.equal(mod.version, '0.3.4');
  mod.boot(api, { patch });
  mod.ready(api, { ui: { addPanel() {} } });
  assert.equal(window.__CBD_DO().patch.length, Object.keys(liveHash).length);
  assert.ok(window.__CBD_DO().patch.every(p => p.ok));
  return { ctx, rng, exec: (a) => hooks[effects](a, ctx), co: (c) => hooks[condition](c, ctx),
    effect: (a) => hooks[condition](hooks[effectCond](a), ctx), tower: hooks[abyss], boss: hooks[boss],
    rolls, stream, picks: () => picks, prizes: () => prizes, nexts: () => nexts, diag: window.__CBD_DO };
}
const fixed = (p) => ({ roiMode: 'co_dinh', roiPhanTram: p });
const topFlag = (name = 'duoc_bao') => ({
  flag: { ten: name, pham_vi: 'node' },
  if: { all: [{ node_flag: 'won' }, { ngau_nhien: 0.07 }] },
});

test('fixed boss percentage is after difficulty, no changes to other effects or RNG keys', () => {
  for (const difficulty of [0.5, 1, 1.5]) {
    const h = game(fixed(35), 0.3, difficulty);
    const original = h.ctx.rngFor;
    h.exec([{ roi_di_bao: 0.02, ordinary: true }, { ordinary: true }]);
    assert.deepEqual(h.rolls, [0.35, 0.03, 0.03]);
    assert.deepEqual(h.stream, ['effect:ev.di_bao_van_dan_trung:roi_di_bao', 'ordinary', 'ordinary']);
    assert.equal(h.picks(), 1);
    assert.equal(h.prizes(), 1);
    assert.equal(h.ctx.rngFor, original);
    assert.throws(() => h.exec([{ roi_di_bao: 0.02 }, { throwError: true }]));
    assert.equal(h.ctx.rngFor, original);
  }
});

test('fixed event percentage ignores first-ever bonus, preserves roll order and not-won gates', () => {
  for (const first of [false, true]) {
    const yes = game(fixed(35), 0.34999);
    yes.ctx.first = first;
    const cond = Object.freeze({ relic_chance: 0.07 });
    assert.equal(yes.co(cond), true);
    assert.deepEqual(yes.stream, ['cond:ev.di_bao_van_dan_trung']);
    assert.equal(cond.relic_chance, 0.07);
    const no = game(fixed(35), 0.35);
    no.ctx.first = first;
    assert.equal(no.co(cond), false);
  }
  const h = game(fixed(35), 0.2);
  h.ctx.won = false;
  assert.equal(h.co({ node_flag: 'won', relic_chance: 0.07 }), false);
  assert.equal(h.nexts(), 0);
  assert.equal(h.co({ relic_chance: 0.07, node_flag: 'won' }), false);
  assert.equal(h.nexts(), 1);
});

test('fixed event percentage changes only known reward flags, not ordinary random gates', () => {
  const h = game(fixed(35), 0.2);
  const flag = topFlag();
  Object.freeze(flag.if.all[1]);
  Object.freeze(flag.if.all);
  Object.freeze(flag.if);
  assert.equal(h.effect(flag), true);
  assert.equal(h.effect(topFlag('another')), false);
  h.ctx.won = false;
  assert.equal(h.effect(flag), false);
  h.ctx.won = true;
  h.ctx.enc.id = 'ev.not_relic';
  assert.equal(h.effect(flag), false);
  h.ctx.enc.id = 'ev.di_bao_tan_phong';
  assert.equal(h.effect(topFlag('duoc_kich')), true);
  assert.equal(flag.if.all[1].ngau_nhien, 0.07);
  assert.deepEqual(h.rolls, []);
});
test('0% and 100% override eligible rolls, not rewards or floor gates', () => {
  for (const p of [0, 100]) {
    const h = game(fixed(p), p === 0 ? 0 : 0.999999, 0.5);
    h.exec([{ roi_di_bao: 0.02 }, { add_item: 'guaranteed_relic' }]);
    assert.equal(h.prizes(), p === 100 ? 2 : 1);
    assert.equal(h.nexts(), 1);
    assert.equal(h.co({ relic_chance: 0.03 }), p === 100);
    assert.equal(h.effect(topFlag()), p === 100);
    assert.equal(h.tower(39), 0);
    assert.equal(h.tower(40), p / 100);
    assert.equal(h.tower(100), p / 100);
  }
});

test('older multiplier and boss settings are preserved; disabling restores all vanilla rolls', () => {
  const fresh = game();
  assert.equal(fresh.diag().ti_le_co_dinh, 0.30);
  const old = game({ bat: false, roi: 3 }, 0.30);
  assert.equal(old.diag().che_do_roi_di_bao, 'nhan');
  assert.equal(old.boss().khiHuyet, 100);
  assert.equal(old.tower(40), 0.045);
  assert.equal(old.co({ relic_chance: 0.07 }), false);
  old.ctx.first = true;
  assert.equal(old.co({ relic_chance: 0.07 }), true);
  const off = game({ ...fixed(100), bat: true, hp: 2, dmg: 1.5, roiBat: false });
  assert.equal(off.boss({}).khiHuyet, 200);
  assert.equal(off.boss({}).spellPower, 15);
  assert.equal(off.tower(40), 0.015);
  assert.equal(off.effect(topFlag()), false);
  assert.equal(off.co({ relic_chance: 0.07 }), false);
  off.exec([{ roi_di_bao: 0.02 }]);
  assert.deepEqual(off.rolls, [0.02]);
});


test('createEnemyUnit scales only configured enemies and leaves allies on native stats', () => {
  const boss = { id: 'enemy.boss' };
  const outsider = { id: 'enemy.other' };
  const original = game({ hp: 1, dmg: 1 });
  const scaled = game({ hp: 2, dmg: 2 });
  const unit = scaled.boss(boss, {}, {}, false);
  for (const stat of ['khiHuyet', 'khiHuyetToiDa', 'khiHuyetThapNhat', 'spellPower']) {
    assert.equal(unit[stat], original.boss(boss)[stat] * 2);
  }
  assert.equal(unit.chieu[0].uy, original.boss(boss).chieu[0].uy * 2);
  assert.equal(unit.linhLuc, 40);
  assert.equal(unit.linhLucToiDa, 40);
  assert.deepEqual(scaled.boss(outsider), original.boss(outsider));
  assert.deepEqual(scaled.boss(boss, {}, {}, true), original.boss(boss, {}, {}, true));
});

test('Trình duyệt từ chối sao chép vẫn trả chẩn đoán và ghi lỗi', async () => {
  const navigator = {clipboard: {writeText: async () => { throw Error('Denied'); }}};
  const {diag} = game({}, 0.2, 1, navigator);
  assert(diag().patch.every(p => p.ok));
  await new Promise(resolve => setImmediate(resolve));
  assert(diag().loi.includes('Denied'));
});
