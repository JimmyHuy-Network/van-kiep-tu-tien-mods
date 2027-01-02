const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

const url = 'https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/';
const origin = new URL(url).origin;
const mod = 'Tự Lưu Save';
const zip = resolve(process.env.TLS_TEST_ZIP || 'dist/tu_luu_save.zip');
const id = 'tu_luu_save-checkpoint';
const version = '0.2.5';

test('Tự Lưu Save: nút nổi Checkpoint qua ZIP chính thức của game', { timeout: 240_000 }, async (t) => {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const proxy = process.env.PLAYWRIGHT_PROXY;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    ...(proxy ? { proxy: { server: proxy } } : {}),
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ locale: 'vi-VN', hasTouch: true });
  // Isolate browser data and block unrelated origins, including the mod update checker.
  await context.route('**/*', (r) => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  assert(response?.ok());
  assert.equal(new URL(page.url()).origin, origin);
  const button = (name) => page.getByRole('button', { name, exact: true });
  const launcher = button('Checkpoint');
  const menu = page.getByRole('dialog', { name: 'Checkpoint', exact: true });
  const mods = page.getByRole('button', { name: /(?:^|\s)Mods(?:\s|$)/i }).first();
  const enter = button('Vào game');
  const skip = page.getByText('Bỏ qua', { exact: true }).first();
  await enter.or(mods).first().waitFor({ timeout: 30000 });
  if (await enter.isVisible()) {
    await enter.click();
    await skip.click();
    await page.getByText('Cấu hình', { exact: true }).last().click();
  }
  await mods.waitFor({ timeout: 30000 });
  assert.equal((await page.locator('body').innerText()).match(/Phiên bản (\d+\.\d+\.\d+[a-z]*)/i)?.[1], '0.3.7e');
  await mods.click();
  await page.getByRole('button', { name: /Cài mod$/ }).click();
  await Promise.all([
    page.waitForEvent('filechooser').then((chooser) => chooser.setFiles({
      name: 'tu_luu_save.zip', mimeType: 'application/zip', buffer: readFileSync(zip),
    })),
    button('Chọn tệp .zip / .js').click(),
  ]);
  await page.getByText('Cài ' + mod + '?', { exact: true }).waitFor();
  await button('Cài').last().click();
  await page.getByText(mod + version, { exact: true }).first().waitFor();
  // Game 0.3.4 tự sập ("Thiên đạo rối loạn", kể cả không cài mod) khi đang trong kiếp mà bề ngang đi qua mốc 700 px, nên chọn cỡ điện thoại trước khi vào kiếp
  // và lúc xoay ngang vẫn giữ dưới mốc đó.
  await page.setViewportSize({ width: 390, height: 844 });
  await button('Tải lại').last().click();
  await page.waitForFunction(() => typeof window.__TLS_DO === 'function');
  assert.equal(await launcher.isVisible(), false, 'không nổi ở màn chưa vào kiếp');
  await skip.or(button('Khởi đầu')).first().waitFor();
  if (await skip.isVisible()) await skip.click();
  const consent = page.getByRole('checkbox', { name: /Tôi đồng ý/ });
  if (await consent.isVisible()) await consent.check();
  await button('Khởi đầu').click();
  await launcher.waitFor();
  assert.equal(await page.locator('#' + id).count(), 1);
  const buttonBounds = () => launcher.boundingBox();
  const inside = (r, w, h) => r && r.x >= 0 && r.x + r.width <= w && r.y >= 0 && r.y + r.height <= h;
  const drag = async (x, y) => {
    const r = await buttonBounds();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 8 });
    await page.mouse.up();
  };
  const before = await buttonBounds();
  assert.deepEqual([before.width, before.height], [44, 44]);
  assert.equal((await launcher.locator('span').boundingBox()).width, 30);
  await drag(1, 1);
  const topLeft = await buttonBounds();
  assert(inside(topLeft, 390, 844) && topLeft.x <= 10 && topLeft.y <= 10, JSON.stringify(topLeft));
  assert.equal(await menu.isVisible(), false, 'kéo chuột không mở bảng');
  assert.equal(await page.evaluate(async () => (await __TLS_DO()).ds.length), 0, 'kéo không tạo mốc');
  await launcher.click();
  assert(inside(await menu.boundingBox(), 390, 844), 'popover không tràn ở góc trên trái');
  assert.equal(await menu.getByRole('button', { name: 'Đóng', exact: true }).count(), 0);
  await launcher.click();
  await menu.waitFor({ state: 'hidden' });
  await launcher.click();
  await page.mouse.click(300, 180);
  await menu.waitFor({ state: 'hidden' });
  const cdp = await context.newCDPSession(page);
  const r = await buttonBounds();
  const mid = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  for (const [type, touchPoints] of [['touchStart', [mid]], ['touchMove', [{x: 110, y: 110}]],
    ['touchMove', [{x: 389, y: 843}]], ['touchEnd', []]]) {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  }
  const bottomRight = await buttonBounds();
  assert(inside(bottomRight, 390, 844) && bottomRight.x >= 330 && bottomRight.y >= 780, JSON.stringify(bottomRight));
  await menu.waitFor({ state: 'hidden' });
  await page.touchscreen.tap(bottomRight.x + 22, bottomRight.y + 22);
  await menu.waitFor();
  assert(inside(await menu.boundingBox(), 390, 844), 'popover không tràn ở góc dưới phải');
  await launcher.click();
  await menu.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 690, height: 390 });
  await page.waitForFunction(() => document.querySelector('#tu_luu_save-checkpoint').getBoundingClientRect().bottom <= 390);
  const landscape = await buttonBounds();
  assert(inside(landscape, 690, 390) && landscape.x >= 626 && landscape.y >= 330, JSON.stringify(landscape));
  await launcher.click();
  assert(inside(await menu.boundingBox(), 690, 390), 'popover không tràn khi xoay ngang');
  await launcher.click();
  await page.setViewportSize({ width: 390, height: 844 });
  await launcher.click();
  await menu.waitFor();
  assert.equal(await launcher.getAttribute('aria-expanded'), 'true');
  assert.equal(await menu.getByRole('button', { name: 'Đặt check point' }).evaluate(b => b === document.activeElement), true);
  const bounds = await menu.boundingBox();
  assert(bounds && bounds.x >= 0 && bounds.x + bounds.width <= 390 && bounds.y >= 0 && bounds.y + bounds.height <= 844, JSON.stringify(bounds));
  const get = () => page.evaluate(async () => __TLS_DO());
  assert.equal((await get()).ds.length, 0, 'mở không tự tạo mốc');
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  assert.equal(await launcher.getAttribute('aria-expanded'), 'false');
  await launcher.click();
  await menu.getByRole('button', { name: 'Đặt check point' }).click();
  await menu.getByRole('status').getByText(/Đã đặt check point/).waitFor();
  const d = await get();
  assert.equal(d.ds.length, 1);
  assert.equal(d.cp.loai, 'cp');
  const ten = await page.evaluate(() => game.state.run.nhanVat.ten);
  await page.evaluate(() => { game.state.run.nhanVat.ten = 'Fixture sau checkpoint'; });
  await menu.getByRole('button', { name: 'Về check point' }).click();
  const warning = page.getByText(/Mọi thứ từ lúc đó tới giờ/);
  await warning.waitFor();
  assert.equal(await page.evaluate(() => game.state.run.nhanVat.ten), 'Fixture sau checkpoint', 'chưa xác nhận thì chưa nạp');
  await page.getByRole('button', { name: /^(?:Hủy|Thôi|Không)$/ }).last().click();
  await warning.waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => game.state.run.nhanVat.ten), 'Fixture sau checkpoint');
  await launcher.click();
  await menu.getByRole('button', { name: 'Về check point' }).click();
  await warning.waitFor();
  await button('Về check point').last().click();
  await page.waitForFunction((n) => game.state.run.nhanVat.ten === n, ten);
  assert.equal((await get()).cp.id, d.cp.id);
  await page.reload();
  await launcher.waitFor();
  assert.equal(await page.locator('#' + id).count(), 1);
  assert.equal((await get()).cp.id, d.cp.id, 'Checkpoint còn sau tải lại');
  const daLuu = await buttonBounds();
  assert(inside(daLuu, 390, 844) && daLuu.x >= 330 && daLuu.y >= 780, 'vị trí còn sau tải lại');
  await page.evaluate(() => {
    const key = 'mod:tu_luu_save:cfg';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) || '{}'), nutCp: false }));
  });
  await page.reload();
  await page.waitForFunction(() => typeof window.__TLS_DO === 'function' && !!game.state.run);
  assert.equal(await launcher.isVisible(), false);
  assert.equal((await get()).cp.id, d.cp.id);
  assert.deepEqual(errors, []);
});

