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
