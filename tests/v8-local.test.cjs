const assert = require('node:assert/strict');
const { test } = require('node:test');
const { browserFor, manifestField, modId, scriptPath } = require('./v8-support.cjs');

test('fixture cục bộ: đăng ký V8 và không xóa storage ngoài namespace V8', { timeout: 30000 }, async (t) => {
  const browser = await browserFor(t);
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const fixtureUrl = 'https://v8-smoke.invalid/';
  await context.route('**/*', async (route) => {
    if (route.request().url() === fixtureUrl) {
      await route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>V8 smoke fixture</title>' });
    } else {
      await route.abort();
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(fixtureUrl);
  await page.evaluate((id) => {
    localStorage.setItem(`mod:${id}:legacy-fixture`, 'old');
    localStorage.setItem('mod:ho_tro_tan_thu_tm:synthetic-sentinel', 'keep V7');
    localStorage.setItem('synthetic-sentinel', 'keep unrelated');
  }, modId);
  await page.addScriptTag({ path: scriptPath });
  const result = await page.evaluate((id) => {
    const matches = window.tuTienMods.filter((entry) => entry.id === id);
    return {
      registration: matches.map(({ version, apiVersion, ready }) => ({ version, apiVersion, ready: typeof ready })),
      updaterVersion: window.__VKCN.mods[id].ver,
      legacy: localStorage.getItem(`mod:${id}:legacy-fixture`),
      migrated: JSON.parse(localStorage.getItem(`mod:${id}:xoa6`)).ver,
      v7: localStorage.getItem('mod:ho_tro_tan_thu_tm:synthetic-sentinel'),
      unrelated: localStorage.getItem('synthetic-sentinel'),
    };
  }, modId);
  const version = manifestField('version');
  assert.deepEqual(result, {
    registration: [{ version, apiVersion: 1, ready: 'function' }],
    updaterVersion: version,
    legacy: null,
    migrated: version,
    v7: 'keep V7',
    unrelated: 'keep unrelated',
  });
  // A reload/new evaluation must not repeat the one-time migration.
  await page.evaluate((id) => localStorage.setItem(`mod:${id}:synthetic-new`, 'keep V8'), modId);
  await page.reload();
  await page.addScriptTag({ path: scriptPath });
  assert.equal(await page.evaluate((id) => localStorage.getItem(`mod:${id}:synthetic-new`), modId), 'keep V8');
  assert.deepEqual(errors, []);
});

function modBlock(start, end) {
  const source = require('node:fs').readFileSync(scriptPath, 'utf8');
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  assert(from >= 0 && to > from, start);
  return source.slice(from, to);
}

test('Build mục tiêu: không dùng lý do loại hay điểm cũ sau khi đổi cảnh giới', async () => {
  const nv = { canhGioi: 1, tuiDo: { owned: 1 }, kinhMach: { manh: [] } };
  const peers = Array.from({ length: 19 }, (_, i) => 'peer' + i);
  const items = new Map([
    ['owned', { pham_cap: 5 }], ['blocked', { pham_cap: 5 }], ['future', { pham_cap: 5, realm: 3 }],
    ['unlocked', { pham_cap: 4 }], ['low', { pham_cap: 1 }],
    ...peers.map(id => [id, { pham_cap: 2 }]),
  ]);
  const ctx = { run: { nhanVat: nv }, content: { items } };
  const shop = { offers: [...items.keys()].map(itemId => ({ itemId })) };
  const MUA = { kq: new Map([['unlocked', { ly: 'cảnh giới' }], ['low', { full: 9 }]]) };
  // Chạy mã dựng đến lúc chuyển túi giả cho bộ giải. Không giả lập sức chiến đấu.
  const stop = new Error('solver input');
  let candidates;
  const { muaKhoa, muaCombo } = require('node:vm').runInNewContext([
    modBlock('const muaKhoa =', 'async function muaGiai('),
    modBlock('const muaKhoaOk =', 'async function muaChay('),
    '({ muaKhoa, muaCombo })',
  ].join('\n'), {
    MUA, CFG: {}, structuredClone, seedKey: () => 'test', huyChoMa: () => false,
    safe: fn => fn(), chanMua: () => false, mauCua: () => null,
    keIds: () => [], dgIds: () => [], tongKe: () => [],
    C: () => ({ laManh: Boolean, canhGioiDungManh: it => it.realm, itemPlaceError: (x, it, id) =>
      id === 'blocked' || (id === 'unlocked' && x.canhGioi < 2) ? 'cảnh giới' : null }),
    kmMay({ run }) {
      if (run.nhanVat === nv) return { camMa: () => false };
      candidates = Object.keys(run.nhanVat.tuiDo).filter(id => id !== 'owned');
      throw stop;
    },
  });
  MUA.k = muaKhoa(ctx);
  nv.canhGioi = 2;
  await assert.rejects(muaCombo(ctx, shop), err => err === stop);
  assert.deepEqual(candidates, ['unlocked', ...peers]);
  // Khi khóa khớp, điểm thử hiện hành vẫn được ưu tiên trong giới hạn 20 món.
  MUA.k = muaKhoa(ctx);
  MUA.kq.delete('unlocked');
  await assert.rejects(muaCombo(ctx, shop), err => err === stop);
  assert.deepEqual(candidates, ['low', 'unlocked', ...peers.slice(0, 18)]);
  for (const [field, value] of [['trangThai', 'thong'], ['mau', 'hoa']]) {
    MUA.k = muaKhoa(ctx);
    nv.kinhMach[field] = [value];
    await assert.rejects(muaCombo(ctx, shop), err => err === stop);
    assert.deepEqual(candidates, ['unlocked', ...peers]);
  }
  assert.deepEqual(nv.tuiDo, { owned: 1 });
});

test('Build đã chốt: tính lại nền đủ lực và phân biệt bước biên với điểm bỏ món', async () => {
  const nv = { tuiDo: { owned: 1 }, kinhMach: { manh: [], mastery: { owned: 1 } } };
  const ctx = { run: { nhanVat: nv }, content: { items: new Map() } };
  const mua = ['a', 'b'];
  const plan = ['owned', ...mua].map(item => ({ item }));
  // Điểm giả định chỉ để kiểm tra phép tính của mod. Cặp a+b mới cho thêm điểm.
  const scores = { '': 10, owned: 20, 'owned,a': 20, 'owned,b': 20, 'owned,a,b': 50 };
  const solver = {
    mt: 'test', base: 999, camMa: () => false, cs: () => ({}),
    tinh({ kinhMach }) {
      assert.deepEqual(Object.keys(kinhMach.mastery), []);
      return scores[kinhMach.manh.map(q => q.item).join(',')];
    },
    diem: x => x + 10, diemThat: x => x,
    giai: () => assert.fail('Không chạy lại solver khi giữ chốt'),
  };
  const { muaCombo, gopMon } = require('node:vm').runInNewContext([
    modBlock('const gopMon =', 'async function muaChay('),
    '({ muaCombo, gopMon })',
  ].join('\n'), {
    CFG: { kmChot: true, kmBuild: { seed: 'test', mua, plan } },
    structuredClone, performance, setTimeout, MUA: {}, AUTO: {}, MUA_MT: {},
    kmMay: () => solver, muaKhoa: () => 'new', seedKey: () => 'test',
    safe: fn => fn(), C: () => ({ laManh: () => true }), mauCua: () => null,
    keIds: () => [], dgIds: () => [], tongKe: () => [], chanMua: () => false,
    itemName: (_, id) => id,
  });
  const shop = { offers: mua.map(itemId => ({ itemId, unitPrice: 1 })) };
  const empty = await muaCombo(ctx, shop);
  assert.equal(empty.gain, 4); // (50 - 10) / 10
  assert.equal(empty.ds[0].dong, 0);
  assert.equal(gopMon(empty.ds[0]), 1.5); // (60 - 30) / 20 với điểm chọn
  assert.equal(gopMon(empty.ds[1]), 3); // (50 - 20) / 10 với điểm thật
  assert.equal(empty.ds[1].luyKe, empty.gain);
  nv.kinhMach.manh = [{ item: 'owned' }];
  assert.equal((await muaCombo(ctx, shop)).gain, 1.5); // (50 - 20) / 20
  assert.deepEqual(nv.kinhMach.mastery, { owned: 1 });
});
