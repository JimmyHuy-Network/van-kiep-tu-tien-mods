const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { test } = require('node:test');

const path = 'mods/kho_di_bao/main.js';
const source = readFileSync(path, 'utf8').split('/*@CAP_NHAT')[0];
const fields = ['than_thuc', 'ngo_tinh', 'khi_van', 'than_phap', 'can_cot'];
const base = Object.fromEntries(fields.map((key, i) => [key, 30 + i]));
const old = { ...base, khi_van: 1, ngo_tinh: 70, dao_tam: 900 };
const oldRun = { kiep: 2, banDo: 'fixture', seed: 'old', namBatDau: 1000, ketThuc: { lyDo: 'het_tho' }, nhanVat: { chiSo: old } };
const item = 'item.kho_di_bao_bat_diet';
function fixture(gameVersion = '0.3.4') {
  const items = new Map();
  const actions = {};
  const listeners = {};
  const map = new Map();
  const storage = new Map();
  const after = [];
  const meta = { kiep: 2, chuyenKiepTruoc: { kiep: 2 } };
  let run = oldRun;
  const add = (k, v) => map.set(k, v);
  const carry = 'core/progress/relicCarry';
  add(carry + ':relicCarrySlots', () => 2);
  add(carry + ':needsRelicCarrySelection', () => true);
  add(carry + ':relicCarryChosen', () => ['a', 'b', 'not-used']);
  add('core/progress/relics:allRelics', () => [{ id: item }, { id: 'vanilla' }]);
  add('core/kernel/run:endLife', () => 'native');
  add('hud/screens/RelicCarrySelection:RelicCarrySelection', () => 'native UI');
  const buffs = { called: 0 };
  const game = {
    gameVersion, state: () => ({ meta, run }),
    React: { createElement(type, props, ...children) { return { type, props, children }; },
      useState(v) { return [v, () => {}]; }, useEffect() {}, Fragment: 'fragment' },
    core: { 'progress/challenge': { challengeOf: (m) => m.challenge },
      'progress/relicCarry': { relicCarryGuides: () => ['guide'] } },
    content: { items }, ui: { toast() {} },
    on(name, f) { listeners[name] = f; }, subscribe(f) { after.push(f); return () => {}; },
    game: {
      modAction(id, action, arg) {
        buffs.called++;
        return actions[action]({ run, meta }, arg, {
          setData(d) { (run.modData ??= {})[id] = d; },
          setMetaData(d) { (meta.modData ??= {})[id] = d; },
        });
      },
    },
  };
  const modApi = {
    patch(path, name, factory, options) {
      assert.match(options.expect, /^[a-f0-9]{8}$/);
      const key = path + ':' + name;
      map.set(key, factory(map.get(key)));
    },
    log() {},
    addContent(doc) { for (const group of Object.values(doc)) for (const i of group) items.set(i.id, i); },
    addAction(name, f) { actions[name] = f; },
  };
  const w = { window: {}, localStorage: {
    getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v),
  }, structuredClone, queueMicrotask };
  runInNewContext(source, w);
  const mod = w.window.tuTienMods[0];
  mod.boot(game, modApi);
  mod.ready(game, modApi);
  const view = () => {
    const v = map.get('hud/screens/RelicCarrySelection:RelicCarrySelection')({});
    const flat = (x) => x && typeof x === 'object' ? [x, ...x.children.flatMap(flat)] : [];
    return flat(v.type(v.props));
  };
  const find = text => view().find(e => e.props?.['aria-label'] === text);
  const die = () => map.get('core/kernel/run:endLife')(meta, run);
  return { game, meta, map, items, buffs, die, find, listeners, actions,
    slots: () => map.get(carry + ':relicCarrySlots')(meta),
    blocked: () => map.get(carry + ':needsRelicCarrySelection')(meta),
    next: (opts = {}) => { run = { kiep: 3, banDo: 'fixture', seed: 'new', namBatDau: 1000,
      nhanVat: { chiSo: { ...base, dao_tam: 13 } }, ...opts }; return run; },
  };
}

test('Bất Diệt không thêm vào Bảo lục gốc, cap 0 / theo game / nhiều ô', () => {
  const f = fixture();
  assert.equal(f.items.get(item).pham_cap, 8);
  assert.deepEqual(f.map.get('core/progress/relics:allRelics')().map(i => i.id), ['vanilla']);
  assert.equal(f.slots(), 2);
  assert.equal(f.die(), 'native');
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'0'}});
  assert.equal(f.slots(), 0);
  assert.equal(f.blocked(), false);
  assert.equal(f.find('Mang Bất Diệt').props.disabled, true);
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'4'}});
  f.find('Mang Bất Diệt').props.onChange({target:{checked:true}});
  assert.equal(f.slots(), 3);
  f.find('Mang Bất Diệt').props.onChange({target:{checked:false}});
  assert.equal(f.slots(), 4);
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'auto'}});
  assert.equal(f.slots(), 2);
});

test('Đúng lượt runStart, dùng max năm chỉ số gốc và chỉ một lần', () => {
  const f = fixture();
  f.die();
  f.find('Mang Bất Diệt').props.onChange({target:{checked:true}});
  const r = f.next();
  f.listeners.runStart();
  f.listeners.runStart();
  assert.equal(f.buffs.called, 1);
  assert.equal(r.nhanVat.chiSo.ngo_tinh, 70);
  assert.equal(r.nhanVat.chiSo.khi_van, base.khi_van);
  assert.equal(r.nhanVat.chiSo.dao_tam, 13);
  assert.equal(f.meta.modData.kho_di_bao, undefined);
});

test('Không mang nếu nhập mã, khác dòng kiếp, Kiếp Tuyệt Mệnh hay Bỏ chân linh', () => {
  for (const opts of [{ fromCode: true }, { banDo: 'khac' }, { kiep: 4 }, { difficulty: 'oneLife' }, { challenge: { noCarvings: true } }]) {
    const f = fixture();
    f.die();
    f.find('Mang Bất Diệt').props.onChange({target:{checked:true}});
    const r = f.next(opts);
    f.listeners.runStart();
    assert.equal(f.buffs.called, 0);
    assert.equal(r.nhanVat.chiSo.ngo_tinh, base.ngo_tinh);
  }
  const off = fixture('0.3.5');
  assert.equal(off.items.size, 0);
  assert.equal(off.slots(), 2);
});

