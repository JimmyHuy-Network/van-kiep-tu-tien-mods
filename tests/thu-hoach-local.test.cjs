'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const js = fs.readFileSync(path.join(__dirname, '../mods/dieu_chinh_thu_hoach/main.js'), 'utf8');
const loot = 'core/combat/loot · ';
const effects = 'core/kernel/effects · ';
const character = 'core/character/character · ';
const hunt = 'core/world/hunt · huntDrops';
const hashes = {
  [effects + 'addStones']: '626905a1',
  ['core/progress/tong_mon · doiCongHien']: 'aa65716c',
  [effects + 'addTuViAutoBreak']: 'd7553339',
  [character + 'addTuVi']: '45d9994d',
  [loot + 'drawLoot']: '031cf63f',
  [loot + 'drawJackpot']: '3925b813',
  [loot + 'dropBeastCore']: '75912938',
  [loot + 'tableDropChances']: 'b03320b5',
  [loot + 'beastCoreChance']: '30395288',
  [hunt]: 'dad832a2',
};

function fixture(cfg = {}, sample = 0.45, liveHashes = hashes, navigator = {}, gameVersion = '0.3.7f') {
  const calls = [];
  const offers = new Map([['part', 0.4], ['none', 0], ['certain', 1]]);
  const beast = { loai: 'yeu_thu', canh_gioi: 1 };
  const directDrop = { add_item: 'part', if: { ngau_nhien: 0.25 } };
  const content = {
    items: new Map([['core', {}]]),
    enemies: new Map([['beast', { ...beast, roi: [directDrop] }]]),
  };
  const fixedCache = new WeakMap([[content, new WeakMap()]]);
  const ctx = {
    content, enc: { slot: 12 }, run: { viTri: 7 }, tuVi: 0, cores: 0,
    rngFor(key) {
      return {
        chance(p) {
          calls.push([key, p]);
          return sample < p;
        },
      };
    },
  };
  function beastRate(c, def, rank) {
    if (def.loai !== 'yeu_thu' || def.guong || def.canh_gioi < 1 || !c.content.items.has('core')) return;
    if (rank === 'boss') return [1, 0.5];
    return [0, rank === 'tinh_anh' ? 0.6 : 0.3];
  }
  const cache = new WeakMap();
  const original = {
    [loot + 'dropBeastCore'](c, def, rank, factor) {
      const rate = beastRate(c, def, rank);
      if (!rate) return;
      const [certain, chance] = rate;
      const mean = (certain + chance) * factor;
      const [count, p] = factor >= 1 ? rate : [Math.floor(mean), mean % 1];
      c.cores += count + Number(c.rngFor('hunt:' + (c.enc?.slot ?? c.run.viTri)).chance(p));
    },
    [loot + 'beastCoreChance'](c, def, rank) {
      const rate = beastRate(c, def, rank);
      if (rate) return { id: 'core', chance: Math.min(1, rate[0] + rate[1]) };
    },
    [loot + 'tableDropChances'](data, def, rank) {
      calls.push(['table', def, rank]);
      return offers;
    },
    [loot + 'drawLoot'](c, table, anchor, budget, remaining, tally, key) {
      return [{ id: key, so: 1 }];
    },
    [loot + 'drawJackpot'](c, table, anchor, rank, factor, tally, key) {
      return c.rngFor(key).chance(0.3 * factor) ? { id: 'jackpot', so: 1 } : undefined;
    },
    [hunt](c, id) {
      let rows = cache.get(c.content);
      if (!rows) {
        const part = hooks[loot + 'tableDropChances'](c.content, beast).get('part');
        rows = { id, part, core: hooks[loot + 'beastCoreChance'](c, beast).chance };
        cache.set(c.content, rows);
      }
      return rows;
    },
    [character + 'addTuVi'](c, n) {
      c.tuVi += n;
    },
    [effects + 'addTuViAutoBreak'](c, n) {
      hooks[character + 'addTuVi'](c, n / 2);
      hooks[character + 'addTuVi'](c, n / 2);
    },
  };
  const hooks = { ...original };
  const tried = {};
  const window = {};
  const global = {
    window, navigator, Map, localStorage: { getItem: () => JSON.stringify(cfg) },
    setTimeout(fn, ms) { if (ms === 1000) fn(); },
    setInterval() {},
  };
  vm.runInNewContext(js, global);
  const [mod] = window.tuTienMods;
  const api = { gameVersion, game: { env: { content } }, core: { 'combat/loot': { fixedCache } } };
  mod.boot(api, { patch(p, name, wrap, opts) {
    const key = p + ' · ' + name;
    tried[key] = opts.expect;
    if (opts.expect === liveHashes[key]) hooks[key] = wrap(original[key] ?? (() => {}));
  } });
  assert.deepEqual(tried, gameVersion === '0.3.7e'
    ? {...hashes, [loot + 'tableDropChances']: '8f6b79bc'} : hashes);
  mod.ready(api, { ui: { addPanel() {} } });
  return { diag: window.__TLR_DO, hooks, original, ctx, offers, beast, calls, directDrop, fixedCache, extra: global.__TLR_THEM };
}

test('×1 retains vanilla table identity, hunt RNG, rolls, and jackpot', () => {
  const { hooks, ctx, beast, calls, offers } = fixture();
  assert.equal(hooks[loot + 'tableDropChances'](ctx.content, beast, 'boss'), offers);
  const rngFor = ctx.rngFor;
  hooks[loot + 'dropBeastCore'](ctx, beast, 'thuong', 1);
  assert.equal(ctx.rngFor, rngFor);
  assert.equal(ctx.cores, 0);
  assert.deepEqual(calls, [['table', beast, 'boss'], ['hunt:12', 0.3]]);
  assert.deepEqual(hooks[loot + 'drawLoot'](ctx, {}, {}, 1, 1, {}, 'loot'), [{ id: 'loot', so: 1 }]);
  assert.equal(hooks[loot + 'drawJackpot'](ctx, {}, {}, 'boss', 1, {}, 'jackpot'), undefined);
});

test('×2 preserves beast eligibility, per-enemy limits, factor, and RNG restoration', () => {
  const { hooks, ctx, beast, calls } = fixture({ roi: 2 });
  const drop = hooks[loot + 'dropBeastCore'];
  const rngFor = ctx.rngFor;
  for (const def of [{ ...beast, loai: 'nguoi' }, { ...beast, guong: true }, { ...beast, canh_gioi: 0 }]) {
    drop(ctx, def, 'boss', 1);
  }
  assert.equal(ctx.cores, 0);
  assert.deepEqual(calls, []);
  drop(ctx, beast, 'thuong', 1);
  assert.equal(ctx.cores, 1);
  drop(ctx, beast, 'tinh_anh', 1);
  assert.equal(ctx.cores, 2);
  drop(ctx, beast, 'boss', 1);
  assert.equal(ctx.cores, 4);
  drop(ctx, beast, 'boss', 0.3);
  assert.equal(ctx.cores, 5);
  assert.deepEqual(calls.map(([key]) => key), Array(4).fill('hunt:12'));
  assert.ok(calls.every(([, p], i) => Math.abs(p - [0.6, 1, 1, 0.9][i]) < 1e-12));
  assert.equal(ctx.rngFor, rngFor);
  ctx.rngFor = () => { throw new Error('RNG'); };
  const failingRng = ctx.rngFor;
  assert.throws(() => drop(ctx, beast, 'boss', 1), /RNG/);
  assert.equal(ctx.rngFor, failingRng);
});

test('ordinary table uses one probability adjustment and jackpot uses one factor adjustment', () => {
  for (const k of [0, 0.5, 1.5, 2]) {
    const { hooks, ctx, offers, beast, calls } = fixture({ roi: k });
    const expected = new Map([[0, 0], [0.5, 0.2], [1.5, 0.52], [2, 0.64]]).get(k);
    const table = hooks[loot + 'tableDropChances'](ctx.content, beast, 'boss');
    assert.ok(Math.abs(table.get('part') - expected) < 1e-12);
    assert.equal(table.get('none'), 0);
    assert.equal(table.get('certain'), Math.min(1, k));
    assert.equal(offers.get('part'), 0.4);
    assert.deepEqual(calls, [['table', beast, 'boss']]);

    hooks[loot + 'drawJackpot'](ctx, {}, {}, 'boss', 1, {}, 'jackpot');
    assert.deepEqual(calls.at(-1), ['jackpot', 0.3 * k]);
  }
  const { hooks, ctx } = fixture({ roi: 2 });
  assert.deepEqual([...hooks[loot + 'drawLoot'](ctx, {}, {}, 1, 1, {}, 'loot')].map(r => r.id), ['loot', 'loot:tlr1']);
});

test('native hunt display uses scaled ordinary and core chances with its own cache', () => {
  const { hooks, ctx, beast, offers } = fixture({ roi: 2 });
  const first = hooks[hunt](ctx, 'beast');
  assert.deepEqual(first, { id: 'beast', part: 0.64, core: 0.6 });
  assert.equal(hooks[hunt](ctx, 'beast'), first);
  assert.equal(ctx.content.items.has('core'), true);
  assert.equal(offers.get('part'), 0.4);
  assert.equal(hooks[loot + 'beastCoreChance'](ctx, { ...beast, guong: true }), undefined);
});

test('direct enemy probability changes invalidate the shared vanilla budget cache', () => {
  const vanilla = fixture();
  assert.equal(vanilla.directDrop.if.ngau_nhien, 0.25);
  assert.equal(vanilla.fixedCache.has(vanilla.ctx.content), true);

  const scaled = fixture({ roi: 2 });
  assert.equal(scaled.directDrop.if.ngau_nhien, 0.5);
  assert.equal(scaled.fixedCache.has(scaled.ctx.content), false);
});

test('×2 tu vi multiplies once through bế quan and leaves costs alone', () => {
  const { hooks, ctx, extra } = fixture({ roi: 2, tv: 2 });
  hooks[character + 'addTuVi'](ctx, 4);
  hooks[effects + 'addTuViAutoBreak'](ctx, 10);
  hooks[character + 'addTuVi'](ctx, -3);
  assert.equal(ctx.tuVi, 25);
  assert.equal(extra.tv, 14);
});

test('unexpected game fingerprint leaves the targeted hook untouched', () => {
  const key = loot + 'dropBeastCore';
  const { hooks, original } = fixture({ roi: 2 }, 0.45, { ...hashes, [key]: '00000000' });
  assert.equal(hooks[key], original[key]);
});

test('Trình duyệt từ chối sao chép vẫn trả chẩn đoán và ghi lỗi', async () => {
  const navigator = {clipboard: {writeText: async () => { throw Error('Denied'); }}};
  const {diag} = fixture({}, 0.45, hashes, navigator);
  assert(diag().patch.every(p => p.ok));
  await new Promise(resolve => setImmediate(resolve));
  assert(diag().loi.includes('Denied'));
});

test('Bảng rơi giữ dấu riêng của 0.3.7e và từ chối dấu lạ trên 0.3.7f', () => {
  const key = loot + 'tableDropChances';
  const previous = {...hashes, [key]: '8f6b79bc'};
  const old = fixture({roi:2}, 0.45, previous, {}, '0.3.7e');
  assert.equal(old.hooks[key](old.ctx.content, old.beast).get('part'), 1 - 0.6 ** 2);
  const current = fixture({roi:2}, 0.45, previous);
  assert.equal(current.hooks[key], current.original[key]);
});
