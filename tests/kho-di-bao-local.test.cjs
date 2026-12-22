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
function fixture(gameVersion = '0.3.4', legacy = false) {
  const items = new Map();
  const actions = {};
  const listeners = {};
  const map = new Map();
  const storage = new Map();
  const after = [];
  const meta = { kiep: 2, chuyenKiepTruoc: { kiep: 2 } };
  let run = structuredClone(oldRun);
  if (legacy) run.modData = {kho_di_bao:{applied:JSON.stringify([2, "old", "fixture", 1000])}};
  const add = (k, v) => map.set(k, v);
  const carry = 'core/progress/relicCarry';
  add(carry + ':relicCarrySlots', () => 2);
  add(carry + ':needsRelicCarrySelection', () => true);
  add(carry + ':relicCarryCandidates', () => ['a', 'b']);
  add(carry + ':relicCarryGuides', () => ['guide']);
  add(carry + ':relicCarryChosen', (m,c) => (m.vatTheoKiep ?? []).filter(id=>map.get(carry + ':relicCarryCandidates')(m,c).includes(id)));
  add(carry + ':selectRelicCarry', (m,c,ids) => { m.vatTheoKiep = ids; });
  add(carry + ':migrateRelicCarry', (m) => { m.archived = [...(m.vatTheoKiep ?? [])]; });
  add(carry + ':prepareRelicCarry', (m,c) => map.get(carry + ':relicCarryCandidates')(m,c));
  add('hud/ui/ItemCard:ItemDrugInfo', () => undefined);
  add('core/progress/relics:allRelics', () => [{ id: item }, { id: 'vanilla' }]);
  add('core/kernel/run:endLife', () => 'native');
  add('core/progress/relics:heldRelics', () => [item, 'native']);
  add(carry + ':relicPool', () => [item, 'native']);
  add('core/kernel/effects:itemUseBlockReason', () => undefined);
  add('core/kernel/effects:useItem', (ctx, id) => { ctx.run.nhanVat.tuiDo[id]--; });
  add('core/kernel/run:createRun', (_, __, opts) => ({
    kiep: 3, seed: opts.seed ?? 'next', namBatDau: 1000,
    banDo: 'fixture', difficulty: 'normal', ...opts.overrides,
    nhanVat: { canhGioi: 0, chiSo: { ...base, dao_tam: 13 }, tuiDo: {} },
  }));
  add('hud/screens/RelicCarrySelection:RelicCarrySelection', () => 'native UI');
  const buffs = { called: 0 };
  const game = {
    gameVersion, state: () => ({ meta, run }),
    React: { createElement(type, props, ...children) { return { type, props, children }; },
      useState(v) { return [v, () => {}]; }, useEffect() {}, Fragment: 'fragment' },
    core: { 'progress/challenge': { challengeOf: (m) => m.challenge },
      'progress/relicCarry': Object.fromEntries(['relicCarryGuides','relicCarryCandidates','relicCarryChosen'].map(name=>[name,(...args)=>map.get(carry+':'+name)(...args)])) },
    content: { items }, ui: { toast() {} },
    on(name, f) { listeners[name] = f; }, subscribe(f) { after.push(f); return () => {}; },
    game: {
      env: {}, ben(f) { return f(meta); },
      modAction(id, action, arg) {
        buffs.called++;
        return actions[action]({ run, meta }, arg, {
          setData(d) { (run.modData ??= {})[id] = d; },
          setMetaData(d) { (meta.modData ??= {})[id] = d; },
        });
      },
    },
  };
  game.game.env.content=game.content;
  const modApi = {
    patch(path, name, factory, options) {
      assert.match(options.expect, /^[a-f0-9]{8}$/);
      const key = path + ':' + name;
      map.set(key, factory(map.get(key)));
    },
    log() {},
    addContent(doc) { for (const group of Object.values(doc)) for (const i of group) items.set(i.id, i); },
    addAction(name, f) { actions[name] = f; }, addEffect() {},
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
  return { game, meta, map, items, buffs, die, find, listeners, actions, after,
    pick: (...ids) => map.get(carry+':selectRelicCarry')(meta,game.content,ids),
    choices: () => map.get(carry+':relicCarryCandidates')(meta,game.content),
    chosen: () => map.get(carry+':relicCarryChosen')(meta,game.content),
    prepare: () => map.get(carry+':prepareRelicCarry')(meta,game.content),
    migrate: () => map.get(carry+':migrateRelicCarry')(meta,game.content),
    slots: () => map.get(carry + ':relicCarrySlots')(meta),
    blocked: () => map.get(carry + ':needsRelicCarrySelection')(meta),
    next(opts = {}, source = meta) {
      run = map.get('core/kernel/run:createRun')(game.game.env, source, opts);
      return run;
    },
    use() { return map.get('core/kernel/effects:useItem')({run,meta}, item); },
    replay(r) { run = structuredClone(r); return run; },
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
  assert(!f.choices().includes(item));
  assert.equal(f.find('Mang Bất Diệt'), undefined);
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'4'}});
  assert(f.choices().includes(item));
  f.pick('b',item);
  assert.equal(f.slots(), 4);
  assert.deepEqual(f.chosen(), ['b',item]);
  assert(!f.prepare().includes(item));
  f.migrate();
  assert.deepEqual(f.meta.archived,['b']);
  assert.deepEqual(f.meta.vatTheoKiep,['b',item]);
  f.pick('b');
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'auto'}});
  assert.equal(f.slots(), 2);
});

test('Một viên qua roll, không tăng lúc sinh, dùng một lần từ Luyện Khí', () => {
  const f = fixture();
  f.die();
  f.pick(item);
  const r = f.next();
  assert.equal(r.nhanVat.tuiDo[item],1);
  assert.equal(r.nhanVat.chiSo.ngo_tinh,base.ngo_tinh);
  const before = f.next({seed:'reroll'});
  assert.equal(before.nhanVat.tuiDo[item],1);
  assert.equal(f.use(),'khong_tick');
  assert.equal(before.nhanVat.tuiDo[item],1);
  before.nhanVat.canhGioi=1;
  const beforeDrinking = structuredClone(before);
  f.use();
  assert.equal(before.nhanVat.tuiDo[item],undefined);
  assert.equal(before.nhanVat.chiSo.ngo_tinh,70);
  assert.equal(before.nhanVat.chiSo.khi_van,base.khi_van);
  assert.equal(before.nhanVat.chiSo.dao_tam,13);
  assert.equal(f.next({seed:'after-drink'}).nhanVat.tuiDo[item],undefined);
  assert.equal(f.next({seed:'after-drink-2'}).nhanVat.tuiDo[item],undefined,'roll nhiều lượt sau khi uống cũng không cấp lại');
  const replay = f.replay(beforeDrinking);
  f.use();
  assert.equal(replay.nhanVat.tuiDo[item],undefined);
  assert.equal(replay.nhanVat.chiSo.ngo_tinh,70,'về save trước lúc uống thì uống lại được');
  replay.nhanVat.tuiDo[item]=1;
  replay.nhanVat.chiSo.ngo_tinh=base.ngo_tinh;
  assert.equal(f.use(),'khong_tick','một kiếp chỉ uống một lần');
  assert.equal(replay.nhanVat.chiSo.ngo_tinh,base.ngo_tinh);
});

test('Tắt rồi bật lại mod: trả đúng viên game đã bỏ, không trả khi đã uống hoặc đang cất', () => {
  const f = fixture();
  f.die();
  f.pick(item);
  const strip = () => { const r = f.next(); r.nhanVat.canhGioi = 1; return r; };
  const reload = added => { f.game.game.modReport = {added}; f.after.forEach(fn => fn()); };
  const lost = strip();
  delete lost.nhanVat.tuiDo[item];
  reload([]);
  assert.equal(lost.nhanVat.tuiDo[item], undefined, 'tải lại bình thường thì không phát thêm');
  reload(['kho_di_bao']);
  assert.equal(lost.nhanVat.tuiDo[item], 1);
  f.after.forEach(fn => fn());
  assert.equal(f.buffs.called, 1);
  f.use();
  reload(['kho_di_bao']);
  assert.equal(lost.nhanVat.tuiDo[item], undefined, 'đã uống');
  f.replay({...oldRun, modData:{}});
  const stored = strip();
  delete stored.nhanVat.tuiDo[item];
  stored.nhanVat.choCat = {[item]: 1};
  reload(['kho_di_bao']);
  assert.equal(stored.nhanVat.tuiDo[item], undefined, 'đang nằm trong chỗ cất');
});

test('Không phát nếu cùng API nhưng khác dòng, Nhập mã, Tuyệt Mệnh hoặc Bỏ chân linh', () => {
  for (const opts of [{ fromCode:true }, { banDo:'khac' }, { kiep:4 }, { difficulty:'oneLife' }, { challenge:{noCarvings:true} }]) {
    const f=fixture();
    f.die();
    f.pick(item);
    const r=f.next({overrides:opts});
    assert.equal(r.nhanVat.tuiDo[item],undefined);
  }
  const off=fixture('0.3.5');
  assert.equal(off.items.size,0);
  assert.equal(off.slots(),2);
});

test('Không cấp viên cho hiệu lực 0.1.0 đã nhận', ()=>{
  const f=fixture('0.3.4',true);
  f.die();
  assert(!f.choices().includes(item));
  assert.equal(f.next().nhanVat.tuiDo[item],undefined);
});

 test('Giữ lựa chọn cũ 0.2.0 cho tới khi chọn lại bằng ô native', () => {
  const f=fixture();
  f.die();
  f.meta.vatTheoKiep=['a','b'];
  const prior=f.meta.modData.kho_di_bao.prior;
  prior.selected=true;
  assert.deepEqual(Array.from(f.chosen()),['b',item]);
  f.pick('a');
  assert.equal(prior.selected,undefined);
  assert.equal(f.next().nhanVat.tuiDo[item],undefined);
 });
 test('Đủ ô thì đan đi theo cả nhóm, không chiếm ô của món dẫn hồn', () => {
  const f=fixture();
  f.die();
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'3'}});
  assert.equal(f.next().nhanVat.tuiDo[item],1);
 });
