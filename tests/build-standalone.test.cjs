const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { browserFor } = require('./v8-support.cjs');

test('Hộ Đạo Build khởi động qua ready với API game, không cần V8', { timeout: 30000 }, async (t) => {
  const browser = await browserFor(t);
  const context = await browser.newContext();
  const origin = 'https://build-smoke.invalid/';
  await context.route('**/*', (route) => route.request().url() === origin
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Build smoke fixture</title>' })
    : route.abort());
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(origin);
  await page.addScriptTag({ path: path.join(__dirname, '../mods/ho_dao_build/main.js') });
  const registration = await page.evaluate(() => {
    const [mod] = window.tuTienMods;
    localStorage.setItem('test:save', 'untouched');
    mod.ready({ state: () => ({ run: null }), game: {}, core: {} }, {});
    return window.tuTienMods.map(({ id, version }) => ({ id, version }));
  });
  const manifest = readFileSync(path.join(__dirname, '../mods/ho_dao_build/mod.yaml'), 'utf8');
  const version = manifest.match(/^version: (\S+)$/m)[1];
  assert.deepEqual(registration, [{ id: 'ho_dao_build', version }]);
  await page.getByRole('button', { name: 'Hộ Đạo Build' }).click();
  const panel = page.getByRole('dialog', { name: 'Hộ Đạo Build' });
  await panel.getByText('Chưa có nhân vật').waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('test:save')), 'untouched');
  await page.keyboard.press('Escape');
  await panel.waitFor({ state: 'hidden' });
  assert.deepEqual(pageErrors, []);
});
