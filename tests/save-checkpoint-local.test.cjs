const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

test('Tự Lưu Save: nút nổi dùng kho cũ và không phục hồi checkpoint khi chưa xác nhận', async () => {
  const sub = [];
  const effects = { exports: 0, confirmations: [], imports: [], storage: new Map() };
  const dom = function (tag) {
    return { tag, attrs: {}, handlers: {}, children: [], hidden: false, style: {},
      append(...xs) { this.children.push(...xs); for (const x of xs) x.parent = this; },
      remove() { this.parent.children = this.parent.children.filter(x => x !== this); },
      setAttribute(k, v) { this.attrs[k] = v; },
      addEventListener(name, cb) { this.handlers[name] = cb; }, focus() {}, setPointerCapture() {},
      getBoundingClientRect() { const { style } = this.parent; return { left: parseFloat(style.left), top: parseFloat(style.top) }; },
      get isConnected() { return this === body || body.children.includes(this); },
    };
  };
  const body = dom('body');
  const document = { body, createElement: dom,
    getElementById: id => body.children.find(x => x.id === id),
    addEventListener() {}, removeEventListener() {},
  };
  const tables = { meta: new Map(), data: new Map() };
  const request = (result) => {
    const r = { result };
    queueMicrotask(() => r.onsuccess?.());
    return r;
  };
  const database = { transaction() {
    const tx = {
      objectStore(name) {
        const table = tables[name];
        return { getAll: () => request([...table.values()]), get: (id) => request(table.get(id)),
          put: (row, id) => table.set(id ?? row.id, row), delete: (id) => table.delete(id) };
      },
    };
    setImmediate(() => tx.oncomplete());
    return tx;
  } };
  const indexedDB = { open: () => request(database) };
  const localStorage = {
    getItem: (name) => effects.storage.get(name) ?? null,
    setItem: (name, value) => effects.storage.set(name, value),
  };
  const state = { meta: { kiep: 0 }, run: null };
  let approve = false;
  const game = { exportSave: () => { effects.exports++; return 'VKTT-disposable'; },
    importSave: (text) => { effects.imports.push(text); } };
  const tt = { game, state: () => state, subscribe: f => sub.push(f),
    ui: { toast() {}, confirm: async (opts) => { effects.confirmations.push(opts); return approve; } } };
  const mod = { log() {}, ui: { addPanel() {} } };
  const context = { window: {}, document, indexedDB, localStorage, TextEncoder,
    setTimeout, clearTimeout, setInterval, Date, console };
  // Only the ordinary mod script; its unrelated updater owns periodic network work.
  const code = readFileSync('mods/tu_luu_save/main.js', 'utf8').split('/*@CAP_NHAT')[0];
  runInNewContext(code, context);
  const ready = () => context.window.tuTienMods[0].ready(tt, mod);
  const sync = () => sub.forEach(f => f());
  const launchers = () => body.children.filter(x => x.id === 'tu_luu_save-checkpoint');
  ready();
  const [box] = launchers();
  const [, panel, launcher] = box.children;
  const [, set, restore] = panel.children;
  assert.equal(box.hidden, true);
  state.run = { seed: 'fixture', nam: 1000, nhanVat: { ten: 'fixture', tuoi: 19 } };
  sync();
  assert.equal(box.hidden, false);
  const posKey = 'mod:tu_luu_save:vitri-checkpoint';
  const pointer = (type, x, y) => launcher.handlers[type]({ type, clientX: x, clientY: y, pointerId: 2, isPrimary: true, button: 0 });
  pointer('pointerdown', 360, 750);
  pointer('pointermove', 190, 390);
  assert.equal(effects.storage.has(posKey), false, 'kéo chưa thả không ghi vị trí');
  pointer('pointercancel', 190, 390);
  assert.equal(effects.storage.has(posKey), false, 'hủy kéo trả vị trí cũ');
  pointer('pointerdown', 360, 750);
  pointer('pointermove', 20, 20);
  pointer('pointerup', 20, 20);
  assert.deepEqual(JSON.parse(effects.storage.get(posKey)), {x: 0, y: 0});
  launcher.onclick({detail: 1});
  assert.equal(panel.hidden, true, 'click tổng hợp sau kéo không mở bảng');
  assert.equal(effects.exports, 0);
  launcher.onclick({detail: 0});
  assert.equal(launcher.attrs['aria-expanded'], 'true');
  assert.equal(effects.exports, 0, 'mở bảng không lưu');
  await set.onclick();
  assert.equal(effects.exports, 1);
  assert.equal(tables.meta.size, 1);
  assert.equal([...tables.meta.values()][0].loai, 'cp');
  await restore.onclick();
  assert.equal(effects.confirmations.length, 1);
  assert.equal(effects.imports.length, 0);
  assert.equal(panel.hidden, true);
  approve = true;
  launcher.onclick();
  await restore.onclick();
  assert.deepEqual(effects.imports, ['VKTT-disposable']);
  assert.equal(tables.meta.size, 1, 'khôi phục không xóa hay tạo mốc');
  state.run.tran = {};
  sync();
  assert.equal(box.hidden, true);
  delete state.run.tran;
  sync();
  assert.equal(box.hidden, false);
  launcher.onclick();
  state.run.tran = {};
  sync();
  assert.equal(box.hidden || panel.hidden, false, 'tự săn vào trận liên tục không đóng bảng đang mở');
  assert.deepEqual([restore.disabled, set.disabled], [false, true]);
  launcher.onclick();
  sync();
  assert.equal(box.hidden, true);
  delete state.run.tran;
  sync();
  ready();
  assert.equal(launchers().length, 1);
  effects.storage.set('mod:tu_luu_save:cfg', '{"nutCp":false}');
  ready();
  assert.equal(launchers().length, 1);
  assert.equal(launchers()[0].hidden, true);
});

