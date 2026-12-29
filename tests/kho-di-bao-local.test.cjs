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
// doi: hàm game đã sửa (khác dấu, game bỏ phần thay của mod); mat: hàm game không còn; loi: hàm còn trong bảng dấu nhưng thay bị lỗi;
// moc: false là game không có điểm móc itemUseBlock; bang: false là không đọc được bảng dấu; tre: bảng dấu về sau pha ready; oMang: số ô người chơi đã đặt từ trước;
// status: mã HTTP của bảng dấu (dù thân trả về có vẻ hợp lệ); save: {meta, run} có sẵn lúc mở game.
async function fixture({ gameVersion = '0.3.5i', legacy = false, doi = [], mat = [], loi = [], moc = true, bang = true, status = 200, tre = false, oMang, save } = {}) {
  const items = new Map();
  const actions = {};
  const listeners = {};
  const map = new Map();
  const storage = new Map(oMang === undefined ? [] : [['mod:kho_di_bao:so-o', String(oMang)]]);
  const files = {};
  const hooks = {};
  const toasts = [];
  const after = [];
  const meta = structuredClone(save?.meta ?? { kiep: 2, chuyenKiepTruoc: { kiep: 2 } });
  let run = structuredClone(save ? save.run : oldRun);
  if (legacy) run.modData = {kho_di_bao:{applied:JSON.stringify([2, "old", "fixture", 1000])}};
  const add = (k, v) => map.set(k, v);
  const carry = 'core/progress/relicCarry';
  add(carry + ':relicCarrySlots', () => 2);
  add(carry + ':needsRelicCarrySelection', () => true);
  add(carry + ':relicCarryCandidates', () => ['a', 'b']);
  add(carry + ':relicCarryGuides', () => ['guide']);
  add(carry + ':relicCarryChosen', (m,c) => (m.vatTheoKiep ?? []).filter(id=>map.get(carry + ':relicCarryCandidates')(m,c).includes(id)));
  add(carry + ':selectRelicCarry', (m,c,ids) => { m.vatTheoKiep = ids; });
  add(carry + ':migrateRelicCarry', (m) => {
    m.archived = [...new Set([...(m.pendingImmortalItems ?? []), ...(m.vatTheoKiep ?? [])])];
    delete m.pendingImmortalItems;
    delete m.immortalCarryBonus;
  });
  add(carry + ':prepareRelicCarry', (m,c) => map.get(carry + ':relicCarryCandidates')(m,c));
  add('hud/ui/ItemCard:ItemDrugInfo', () => undefined);
  add('core/progress/relics:allRelics', () => [{ id: item }, { id: 'vanilla' }]);
  add('core/kernel/run:endLife', () => 'native');
  add('core/progress/relics:heldRelics', () => [item, 'native']);
  add(carry + ':relicPool', () => [item, 'native']);
  const chan = id => hooks.itemUseBlock?.({ id, value: undefined }) || undefined;
  add('core/kernel/effects:useItem', (ctx, id) => {
    if (chan(id)) throw new Error(chan(id));
    if (--ctx.run.nhanVat.tuiDo[id] === 0) delete ctx.run.nhanVat.tuiDo[id];
  });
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
    content: { items }, ui: { toast(text) { toasts.push(text); } },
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
      const key = path + ':' + name;
      if (mat.includes(name)) throw new Error('không có ' + key);
      if (options) assert.match(options.expect, /^[a-f0-9]{8}$/);
      else assert.equal(name, 'ItemDrugInfo', 'chỉ dòng mô tả được thay mà không kèm dấu');
      (files[path] ??= {})[name] = { hash: doi.includes(name) ? '00000000' : options?.expect };
      if (loi.includes(name)) throw new Error('không thay được ' + key);
      const wrapped = factory(map.get(key));
      if (!options || !doi.includes(name)) map.set(key, wrapped);
    },
    modify(name, f) {
      if (!moc) throw new Error('không có điểm móc ' + name);
      hooks[name] = f;
    },
    log() {},
    addContent(doc) { for (const group of Object.values(doc)) for (const i of group) items.set(i.id, i); },
    addAction(name, f) { actions[name] = f; }, addEffect() {},
  };
  const w = { window: {}, localStorage: {
    getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v),
  }, structuredClone, queueMicrotask, async fetch(url) {
    assert.equal(url, '/mod/patchable.json');
    if (!bang) throw new TypeError('Failed to fetch');
    return { ok: status === 200, json: async () => ({ v: gameVersion, files }) };
  } };
  runInNewContext(source, w);
  const mod = w.window.tuTienMods[0];
  mod.boot(game, modApi);
  // Game đọc xong bảng dấu rồi mới tới pha ready.
  if (!tre) await new Promise(setImmediate);
  mod.ready(game, modApi);
  if (tre) await new Promise(setImmediate);
  const view = () => {
    const v = map.get('hud/screens/RelicCarrySelection:RelicCarrySelection')({});
    const flat = (x) => x && typeof x === 'object' ? [x, ...x.children.flatMap(flat)] : [];
    return flat(v.type(v.props));
  };
  const find = text => view().find(e => e.props?.['aria-label'] === text);
  const die = () => map.get('core/kernel/run:endLife')(meta, run);
  return { game, meta, map, items, buffs, die, find, listeners, actions, after, toasts,
    chan,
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

test('Bất Diệt không thêm vào Bảo lục gốc, cap 0 / theo game / nhiều ô', async () => {
  const f = await fixture();
  assert.equal(f.items.get(item).pham_cap, 8);
  assert.deepEqual(f.map.get('core/progress/relics:allRelics')().map(i => i.id), ['vanilla']);
  const moTa = id => f.map.get('hud/ui/ItemCard:ItemDrugInfo')({it:{id}});
  assert.match(moTa(item).children[0], /Dùng từ Luyện Khí/);
  assert.equal(moTa('vanilla').props.it.id, 'vanilla', 'món khác để game tự vẽ');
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
  f.meta.pendingImmortalItems = ['a', item];
  f.meta.immortalCarryBonus = 2;
  f.migrate();
  assert.deepEqual(f.meta.archived,['a','b']);
  assert.deepEqual(f.meta.vatTheoKiep,['b',item]);
  assert.equal(f.meta.pendingImmortalItems, undefined);
  assert.equal(f.meta.immortalCarryBonus, undefined);
  f.pick('b');
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'auto'}});
  assert.equal(f.slots(), 2);
});

test('Một viên qua roll, không tăng lúc sinh, dùng một lần từ Luyện Khí', async () => {
  const f = await fixture();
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
  const withExtraPill = f.replay(beforeDrinking);
  withExtraPill.nhanVat.tuiDo[item] = 2;
  f.use();
  assert.equal(withExtraPill.nhanVat.tuiDo[item], 1, 'một lần dùng chỉ tiêu một viên');
  assert.equal(f.use(), 'khong_tick');
  assert.equal(withExtraPill.nhanVat.tuiDo[item], 1, 'kiếp đã uống không mất viên còn lại');
});

test('Tắt rồi bật lại mod: trả đúng viên game đã bỏ, không trả khi đã uống hoặc đang cất', async () => {
  const f = await fixture();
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

test('Game đổi số bản mà các hàm mod cần còn nguyên thì mod vẫn chạy, kể cả khi bảng dấu về trễ', async () => {
  for (const options of [{gameVersion: '0.4.0'}, {doi: ['ItemDrugInfo']}, {mat: ['ItemDrugInfo']}, {tre: true}]) {
    const f = await fixture(options);
    f.die();
    f.pick(item);
    const run = f.next();
    assert.equal(run.nhanVat.tuiDo[item], 1, JSON.stringify(options));
    assert.match(f.chan(item), /Luyện Khí/);
    run.nhanVat.canhGioi = 1;
    assert.equal(f.chan(item), undefined);
    f.use();
    assert.equal(run.nhanVat.chiSo.ngo_tinh, 70);
    assert.deepEqual(f.toasts, []);
  }
});

test('Game sửa hoặc bỏ một hàm mod cần, hoặc không đọc được bảng dấu: cả mod nghỉ, viên đan không mất', async () => {
  const on = await fixture();
  on.die();
  on.pick(item);
  const ben = structuredClone(on.meta), carried = structuredClone(on.next());
  carried.nhanVat.canhGioi = 1;
  for (const options of [{doi: ['createRun']}, {doi: ['RelicCarrySelection', 'useItem']}, {mat: ['relicPool']}, {loi: ['endLife']}, {moc: false}, {bang: false}, {bang: false, tre: true}, {status: 503}]) {
    const name = JSON.stringify(options), f = await fixture({...options, oMang: 4, save: {meta: ben, run: carried}});
    assert(f.items.has(item), name + ': vẫn khai viên đan để game không xóa khỏi túi');
    assert.equal(f.toasts.length, 1, name);
    assert.match(f.toasts[0], options.bang === false || options.status === 503 ? /tải lại trang.*Viên đan trong túi vẫn được giữ/ : /chờ bản mod mới.*Viên đan trong túi vẫn được giữ/, name);
    const run = f.game.state().run;
    if (options.moc !== false) assert.match(f.chan(item), /tạm nghỉ/, name);
    assert.equal(f.chan('item.khac'), undefined, name);
    if (options.doi?.includes('useItem')) assert.throws(() => f.use(), /tạm nghỉ/, name);
    else assert.equal(f.use(), 'khong_tick', name);
    assert.deepEqual(run, carried, name);
    assert.equal(f.slots(), 2, name + ': số ô về theo game');
    assert(!f.choices().includes(item), name);
    assert.equal(f.next().nhanVat.tuiDo[item], undefined, name);
    run.ketThuc = {lyDo: 'het_tho'};
    f.replay(run);
    assert.equal(f.die(), 'native');
    assert.deepEqual(f.meta.modData, ben.modData, name + ': không ghi đè chỉ số gốc đã lưu');
  }
  const oBen = await fixture({doi: ['createRun'], save: {meta: ben, run: null}});
  assert.match(oBen.toasts[0], /khoan luân hồi/, 'còn ở bến thì nhắc, vì luân hồi lúc này không được phát viên đan');
  const het = structuredClone(carried);
  delete het.nhanVat.tuiDo[item];
  for (const save of [undefined, {meta: ben, run: het}]) {
    assert.doesNotMatch((await fixture({doi: ['createRun'], save})).toasts[0], /đan/i, 'không có viên nào thì không nhắc');
  }
});

test('Mod tạm nghỉ không trả đan bằng hành động khôi phục', async () => {
  const active = await fixture();
  active.die();
  active.pick(item);
  const run = active.next();
  delete run.nhanVat.tuiDo[item];
  const paused = await fixture({doi:['createRun'], save:{meta:active.meta, run}});
  assert.match(paused.chan(item), /tạm nghỉ/);
  paused.game.game.modAction('kho_di_bao', 'tra_dan');
  assert.equal(paused.game.state().run.nhanVat.tuiDo[item], undefined);
  active.game.game.modAction('kho_di_bao', 'tra_dan');
  assert.equal(run.nhanVat.tuiDo[item], 1);
});

test('Không phát nếu cùng API nhưng khác dòng, Nhập mã, Tuyệt Mệnh hoặc Bỏ chân linh', async () => {
  for (const opts of [{ fromCode:true }, { banDo:'khac' }, { kiep:4 }, { difficulty:'oneLife' }, { challenge:{noCarvings:true} }]) {
    const f=await fixture();
    f.die();
    f.pick(item);
    const r=f.next({overrides:opts});
    assert.equal(r.nhanVat.tuiDo[item],undefined);
  }
});

test('Không cấp viên cho hiệu lực 0.1.0 đã nhận', async ()=>{
  const f=await fixture({legacy:true});
  f.die();
  assert(!f.choices().includes(item));
  assert.equal(f.next().nhanVat.tuiDo[item],undefined);
});

 test('Giữ lựa chọn cũ 0.2.0 cho tới khi chọn lại bằng ô native', async () => {
  const f=await fixture();
  f.die();
  f.meta.vatTheoKiep=['a','b'];
  const prior=f.meta.modData.kho_di_bao.prior;
  prior.selected=true;
  assert.deepEqual(Array.from(f.chosen()),['b',item]);
  f.pick('a');
  assert.equal(prior.selected,undefined);
  assert.equal(f.next().nhanVat.tuiDo[item],undefined);
 });
 test('Đủ ô thì đan đi theo cả nhóm, không chiếm ô của món dẫn hồn', async () => {
  const f=await fixture();
  f.die();
  f.find('Số ô mang bất diệt').props.onChange({target:{value:'3'}});
  assert.equal(f.next().nhanVat.tuiDo[item],1);
 });
