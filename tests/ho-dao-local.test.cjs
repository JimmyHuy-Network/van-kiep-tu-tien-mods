const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const root = path.resolve(__dirname, '..');
const id = 'he_thong_ho_dao';
const sourceFile = name => path.join(root, 'mods', id, name);
const read = name => readFileSync(sourceFile(name), 'utf8');

test('Hộ Đạo đăng ký riêng và metadata gói khớp mã nguồn', () => {
  const manifest = read('mod.yaml');
  const version = manifest.match(/^version: (.+)$/m)[1];
  const source = read('main.js').split('/*@CAP_NHAT')[0];
  const window = {};
  runInNewContext(source, { window });
  assert.equal(window.tuTienMods.length, 1);
  const mod = window.tuTienMods[0];
  assert.equal(mod.id, id);
  assert.equal(mod.name, 'Hệ Thống Hộ Đạo');
  assert.equal(mod.version, version);
  assert.equal(mod.apiVersion, 1);
  const meta = JSON.parse(readFileSync(path.join(root, 'versions.json'), 'utf8')).mods[id];
  assert.equal(meta.version, version);
  assert.equal(meta.zip, 'dist/he_thong_ho_dao.zip');
  for (const name of ['main.js', 'mod.yaml']) {
    assert.equal(createHash('sha256').update(readFileSync(sourceFile(name))).digest('hex'), meta.files[name]);
  }
});

test('Hộ Đạo qua bảng: nhận quà một lần và dừng khi túi đầy', {timeout: 30000}, async t => {
  const { browserFor } = require('./v8-support.cjs');
  const browser = await browserFor(t);
  const context = await browser.newContext();
  await context.route('**/*', route => route.abort());
  const page = await context.newPage();
  await page.setContent('<main></main>');
  await page.addScriptTag({ content: read('main.js').split('/*@CAP_NHAT')[0] });
  await page.evaluate(id => {
    const items = new Map([
      ['item.fixture', { id: 'item.fixture', ten: 'Công pháp thử', loai: 'cong_phap',
        pham_cap: 2, canh_gioi: 0, he: ['kim'], tag: ['kiem'] }],
    ]);
    const content = { items };
    const run = {
      seed: 'fixture-a', kiep: 1, namBatDau: 100, modData: {},
      nhanVat: { canhGioi: 0, chiSo: { ngo_tinh: 10 }, tuiDo: {},
        linhCan: { he: ['kim'] }, kinhMach: { manh: [] } },
    };
    const state = { run };
    let action;
    window.fixture = {
      state, full: true,
      mount: () => window.fixture.panel.mount(document.querySelector('main')),
    };
    const tt = {
      state: () => state,
      core: {
        'character/stats': { changeStat: (ctx, key, amount) => {
          ctx.run.nhanVat.chiSo[key] += amount;
        } },
        'character/tui_do': {
          conCho: () => !window.fixture.full,
          nhanVaoTui: (ctx, item, amount) => {
            const bag = ctx.run.nhanVat.tuiDo;
            bag[item] = (bag[item] || 0) + amount;
            return true;
          },
        },
      },
      game: {
        env: { content },
        modAction: (_id, name, token) => {
          if (name !== 'quest') throw Error('Action không xác định');
          const next = structuredClone(state.run);
          action({run: next, content}, token, {
            data: () => next.modData[id],
            setData: data => { next.modData[id] = data; },
          });
          state.run = next;
        },
      },
    };
    const mod = window.tuTienMods.find(entry => entry.id === id);
    mod.boot(tt, { addAction: (_name, handler) => { action = handler; } });
    mod.ready(tt, { ui: { addPanel: panel => { window.fixture.panel = panel; } } });
    window.fixture.mount();
  }, id);
  const claim = page.locator('[data-hd="claim"]');
  assert(await claim.isDisabled());
  assert.match(await page.locator('[data-hd="reason"]').innerText(), /Túi đầy/);
  await page.evaluate(() => { window.fixture.full = false; });
  await page.locator('[data-hd="refresh"]').click();
  assert.match(await page.locator('[data-hd="preview"]').innerText(), /\+2 Ngộ tính.*Công pháp thử ×1/);
  await claim.evaluate(button => { button.click(); button.click(); });
  assert.match(await page.locator('[data-hd="stage"]').innerText(), /Nhập đạo/);
  await page.evaluate(() => window.fixture.mount());
  const result = await page.evaluate(() => {
    const { nhanVat } = window.fixture.state.run;
    return [nhanVat.chiSo.ngo_tinh, nhanVat.tuiDo['item.fixture']];
  });
  assert.deepEqual(result, [12, 1]);

  await page.locator('[data-hd="accept"]').click();
  await page.evaluate(() => {
    const run = window.fixture.state.run;
    run.nhanVat.canhGioi = 1;
    run.modData.he_thong_ho_dao.task.gift.stat = 5;
  });
  await page.locator('[data-hd="refresh"]').click();
  assert(await claim.isDisabled());
  assert.match(await page.locator('[data-hd="reason"]').innerText(), /không còn khớp giới hạn/);
});
