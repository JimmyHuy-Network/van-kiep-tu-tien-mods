const assert = require('node:assert/strict');
const path = require('node:path');
const { after, before, test } = require('node:test');
const { chromium, devices, webkit } = require('playwright');

const useWebKit = process.env.BUILD_TEST_BROWSER === 'webkit';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const { defaultBrowserType, ...phone } = devices['iPhone 13'];
const portrait = { width: 390, height: 844 };
const origin = 'https://build-launcher.invalid/';
const script = path.resolve(__dirname, '../mods/ho_dao_build/main.js');
const positionKey = 'mod:ho_dao_build:launcher-position';
let browser;

before(async () => {
  browser = await (useWebKit ? webkit : chromium).launch(
    !useWebKit && executablePath ? { executablePath } : {},
  );
});

after(() => browser?.close());

async function fixture(t) {
  const context = await browser.newContext({ ...phone, viewport: portrait });
  t.after(() => context.close());
  await context.route('**/*', route => route.request().url() === origin
    ? route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><main></main>',
    })
    : route.abort());
  const page = await context.newPage();
  await page.addInitScript({ path: script });
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      window.tuTienMods[0].ready({ state: () => ({ run: null }), game: {}, core: {} }, {});
    });
  });
  await page.goto(origin);
  const launcher = page.getByRole('button', { name: 'Hộ Đạo Build', exact: true });
  const panel = page.getByRole('dialog', { name: 'Hộ Đạo Build' });
  await launcher.waitFor();
  return { page, context, launcher, panel };
}

function center({ x, y, width, height }) {
  return { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
}

async function viewportBounds(launcher) {
  return launcher.evaluate(button => {
    const rect = button.getBoundingClientRect();
    return rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
  });
}

async function assertPanel(launcher, panel, open) {
  await panel.waitFor({ state: open ? 'visible' : 'hidden' });
  assert.equal(await launcher.getAttribute('aria-expanded'), String(open));
}

test('Nút Build gọn, vùng chạm đủ rộng và bàn phím mở/đóng được', async t => {
  const { page, launcher, panel } = await fixture(t);
  const box = await launcher.boundingBox();
  assert(box.width >= 44 && box.height >= 44);
  const icon = launcher.locator(':scope > span');
  const visual = await icon.boundingBox();
  assert(visual.width >= 30 && visual.width <= 32 && visual.height === visual.width);
  assert.match(await icon.evaluate(el => getComputedStyle(el).borderRadius), /^50%$/);
  assert.equal(await launcher.getAttribute('aria-controls'), 'ho_dao_build_panel');
  assert(await viewportBounds(launcher));
  await launcher.press('Enter');
  await assertPanel(launcher, panel, true);
  await panel.getByText('Chưa có nhân vật', { exact: true }).waitFor();
  assert.equal(await panel.getByRole('heading', { name: 'Hộ Đạo Build' })
    .evaluate(el => el === document.activeElement), true);
  assert.equal(await panel.getByRole('button', { name: 'Đóng', exact: true }).count(), 0);
  await page.keyboard.press('Escape');
  await assertPanel(launcher, panel, false);
  assert.equal(await launcher.evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Space');
  await assertPanel(launcher, panel, true);
  await launcher.press('Enter');
  await assertPanel(launcher, panel, false);
});

test('Tap Build thật chỉ đổi trạng thái một lần kể cả có click detail=0 nối đuôi', async t => {
  const { page, launcher, panel } = await fixture(t);
  await launcher.evaluate(button => {
    window.buildGestures = [];
    window.buildTransitions = [];
    for (const type of ['pointerup', 'click']) {
      button.addEventListener(type, event => {
        buildGestures.push({ type, trusted: event.isTrusted, pointer: event.pointerType, detail: event.detail });
      }, true);
    }
    new MutationObserver(records => buildTransitions.push(...records.map(record => record.oldValue)))
      .observe(button, { attributes: true, attributeFilter: ['aria-expanded'], attributeOldValue: true });
    // Mô phỏng riêng click nối đuôi đã gặp trên iPhone, sau sự kiện touch đáng tin cậy.
    button.addEventListener('pointerup', event => {
      if (event.pointerType === 'touch') {
        queueMicrotask(() => button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 })));
      }
    });
  });
  await launcher.tap();
  await assertPanel(launcher, panel, true);
  await launcher.tap();
  await assertPanel(launcher, panel, false);
  const result = await page.evaluate(() => ({ gestures: buildGestures, transitions: buildTransitions }));
  assert.equal(result.gestures.filter(e => e.type === 'pointerup' && e.trusted && e.pointer === 'touch').length, 2);
  assert.equal(result.gestures.filter(e => e.type === 'click' && !e.trusted && e.detail === 0).length, 2);
  assert.deepEqual(result.transitions, ['false', 'true'], JSON.stringify(result.gestures));
  await page.keyboard.press('Enter');
  await assertPanel(launcher, panel, true);
});

test('Kéo Build bằng chuột lưu vị trí riêng qua reload và đổi chiều màn hình', async t => {
  const { page, launcher, panel } = await fixture(t);
  await page.evaluate(() => {
    localStorage.setItem('mod:ho_tro_tan_thu_tm_v8:cfg', '{"fabPos":{"x":17,"y":39}}');
    localStorage.setItem('mod:tu_luu_save:cfg', '{"nutCp":false}');
  });
  const start = center(await launcher.boundingBox());
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(367, 818, { steps: 8 });
  await page.mouse.up();
  const dragged = await launcher.boundingBox();
  assert(dragged.x > start.x + 120);
  await assertPanel(launcher, panel, false);
  const persisted = () => page.evaluate(key => localStorage.getItem(key), positionKey);
  const saved = await persisted();
  assert(saved);
  assert.deepEqual(await page.evaluate(() => [
    localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg'), localStorage.getItem('mod:tu_luu_save:cfg'),
  ]), ['{"fabPos":{"x":17,"y":39}}', '{"nutCp":false}']);

  await page.reload();
  await launcher.waitFor();
  assert.deepEqual(center(await launcher.boundingBox()), center(dragged));
  for (const size of [{ width: 690, height: 390 }, { width: 320, height: 568 }, portrait]) {
    await page.setViewportSize(size);
    await page.waitForFunction(() => {
      const box = document.querySelector('#ho_dao_build_open').getBoundingClientRect();
      return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
    });
    assert(await viewportBounds(launcher));
  }
  assert.equal(await persisted(), saved);
  const restoredCenter = center(dragged);
  // The smaller viewport's last position can already fit before the resize handler runs.
  await page.waitForFunction(({ x, y }) => {
    const box = document.querySelector('#ho_dao_build_open').getBoundingClientRect();
    return Math.round(box.left + box.width / 2) === x &&
      Math.round(box.top + box.height / 2) === y;
  }, restoredCenter);
  assert.deepEqual(center(await launcher.boundingBox()), restoredCenter);
  await launcher.click();
  await assertPanel(launcher, panel, true);
  await launcher.click();
  await assertPanel(launcher, panel, false);
});

test('Kéo Build bằng touch thật rồi tap lại', {
  skip: useWebKit && 'Playwright WebKit hỗ trợ tap, không cung cấp CDP touchMove',
}, async t => {
  const { page, context, launcher, panel } = await fixture(t);
  const start = center(await launcher.boundingBox());
  const touch = await context.newCDPSession(page);
  for (const [type, touchPoints] of [
    ['touchStart', [start]], ['touchMove', [{ x: 200, y: 760 }]],
    ['touchMove', [{ x: 367, y: 818 }]], ['touchEnd', []],
  ]) {
    await touch.send('Input.dispatchTouchEvent', { type, touchPoints });
  }
  assert((await launcher.boundingBox()).x > start.x + 120);
  await assertPanel(launcher, panel, false);
  await launcher.tap();
  await assertPanel(launcher, panel, true);
});
