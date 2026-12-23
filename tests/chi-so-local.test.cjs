const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const filename = path.resolve(__dirname, '../mods/chinh_chi_so_nhan_vat/main.js');
const script = fs.readFileSync(filename, 'utf8').split('/*@CAP_NHAT')[0];
const key = 'mod:chinh_chi_so_nhan_vat:v1:["map",17,1,0]';

function fixture({ skipContext = false, skipStat = false, version = '0.3.4b' } = {}) {
  const window = { addEventListener() {} };
  const storage = new Map([[key, JSON.stringify({
    enabled: true,
    delta: { ngo_tinh: 7, than_phap: -30, can_cot: 2000, tam_ma: 10 },
  })]]);
  vm.runInNewContext(script, {
    window,
    localStorage: { getItem: name => storage.get(name) ?? null },
  }, { filename });

  const env = { content: {} };
  const run = {
    banDo: 'map', seed: 17, kiep: 1, namBatDau: 0,
    nhanVat: { chiSo: { ngo_tinh: 10, than_phap: 5, can_cot: 8, tam_ma: 2 } },
  };
  const state = { run };
  const nextOpen = (env, run) => ({ ctx: { ...env, run } });
  const nextStat = (character, stat) => character.chiSo[stat] + 3;
  let open = nextOpen;
  let stat = nextStat;
  const mod = {
    patch(module, name, wrap, options) {
      if (module === 'core/kernel/context' && name === 'openCtx') {
        assert.equal(options.expect, '4957e8ae');
        if (!skipContext) open = wrap(open);
      } else {
        assert.equal(module, 'core/character/stats');
        assert.equal(name, 'effectiveStat');
        assert.equal(options.expect, '81d976d7');
        if (!skipStat) stat = wrap(stat);
      }
    },
    ui: { addPanel() {} },
  };
  let ready = false;
  const game = {
    gameVersion: version,
    get game() {
      assert(ready, 'game available only after ready');
      return { env, read: callback => callback(open(env, state.run).ctx) };
    },
    state() {
      assert(ready, 'state available only after ready');
      return state;
    },
  };
  const entry = window.tuTienMods[0];
  entry.boot(game, mod);
  open(env, structuredClone(run));
  assert.equal(stat(run.nhanVat, 'ngo_tinh', env.content), 13);
  ready = true;
  entry.ready(game, mod);
  return {
    run, state, env,
    context: (run, source = env) => open(source, run).ctx,
    effective: (character, key) => stat(character, key, env.content),
  };
}

test('modifier follows only the active player and official context clone', () => {
  const { run, state, env, context, effective } = fixture();
  const clone = context(structuredClone(run));
  const npc = structuredClone(run.nhanVat);
  const foreign = context(structuredClone(run), { ...env });
  assert.equal(effective(run.nhanVat, 'ngo_tinh'), 20);
  assert.equal(effective(clone.run.nhanVat, 'ngo_tinh'), 20);
  assert.equal(effective(clone.run.nhanVat, 'ngo_tinh'), 20);
  assert.equal(effective(npc, 'ngo_tinh'), 13);
  assert.equal(effective(foreign.run.nhanVat, 'ngo_tinh'), 13);
  assert.equal(effective(run.nhanVat, 'than_phap'), 0);
  assert.equal(effective(run.nhanVat, 'can_cot'), 11);
  assert.equal(effective(run.nhanVat, 'tam_ma'), 5);
  assert.equal(run.nhanVat.chiSo.ngo_tinh, 10);

  // A native bonus changes the original stat independently of this wrapper.
  run.nhanVat.chiSo.ngo_tinh += 2;
  assert.equal(effective(run.nhanVat, 'ngo_tinh'), 22);
  state.run = { ...structuredClone(run), kiep: 2 };
  assert.equal(effective(context(state.run).run.nhanVat, 'ngo_tinh'), 15);
  assert.equal(effective(clone.run.nhanVat, 'ngo_tinh'), 13);
});

test('a patch the game skipped leaves all stats native; a new version number alone does not', () => {
  for (const options of [{ skipContext: true }, { skipStat: true }]) {
    const { run, effective } = fixture(options);
    assert.equal(effective(run.nhanVat, 'ngo_tinh'), 13);
  }
  const { run, effective } = fixture({ version: '0.4.0' });
  assert.equal(effective(run.nhanVat, 'ngo_tinh'), 20);
});
