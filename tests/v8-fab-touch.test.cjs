// Nút nổi thật từ mã sinh của V8, với dữ liệu game giả cho phép đếm chính xác mỗi lần mở/đóng.
// V8_FAB_SCRIPT=/path/to/main.js chỉ dùng để chạy đối chứng một bản cũ.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {after, before, test} = require('node:test');
const {chromium, devices, webkit} = require('playwright');
const {scriptPath} = require('./v8-support.cjs');

const useWebKit = process.env.V8_TEST_BROWSER === 'webkit';
const chrome = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const {defaultBrowserType, ...phone} = devices['iPhone 13'];
const mountFab = readFileSync(process.env.V8_FAB_SCRIPT || scriptPath, 'utf8')
  .match(/^function mountFab\(\) \{[\s\S]*?^\}(?=\nconst shopOpts)/m)[0];
let browser;
before(async () => {
  browser = await (useWebKit ? webkit : chromium).launch(!useWebKit && chrome ? {executablePath:chrome} : {});
});
after(() => browser?.close());

async function fixture(t, auto, duplicate = false, slow = false) {
  const page = await browser.newPage(phone);
  t.after(() => page.close());
  await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><main></main>');
  await page.addScriptTag({content: `
    let FAB, FAB_RS, FAB_T;
    const FAB_CAT = '', NAME = 'Hỗ Trợ Tân Thủ';
    const CFG = {fab:true, bao:'tat', tuDongBo:${auto}, fabPos:{x:15,y:750}};
    const el = (tag, css, text = '') => { const n = document.createElement(tag); n.style.cssText = css; n.textContent = text; return n; };
    const safe = (f, value) => { try { return f(); } catch (_) { return value; } };
    const cheDoNhe = () => false, fabTouch = () => true, shopOpts = () => false;
    const notiList = () => [], saveCfg = () => {}, cnDotVe = () => {}, autoBadge = () => {}, notiPaint = () => {};
    window.transitions = [];
    window.gestures = [];
    const WIN = { el:null, toggle() {
      if (${slow} && !this.el) { const drawn = performance.now() + 750; while (performance.now() < drawn) {} }
      if (this.el) { this.el.remove(); this.el = null; transitions.push('đóng'); }
      else {
        this.el = el('section', 'position:fixed;top:12px;left:12px;bottom:120px;right:12px;z-index:2147482000', 'Cửa sổ V8');
        this.el.className = 'htt-win'; this.el.tabIndex = -1;
        document.body.append(this.el); transitions.push('mở');
      }
      FAB._wake();
    } };
    ${mountFab}
    mountFab();
    for (const type of ['pointerup', 'click']) document.addEventListener(type, e => {
      if (FAB.contains(e.target)) gestures.push({type, detail:e.detail, pointerType:e.pointerType ?? null, trusted:e.isTrusted});
    }, true);
    if (${duplicate}) FAB.addEventListener('pointerup', e => {
      // Phát lại trường hợp click tương thích thiếu thông tin thiết bị SAU một tap thật.
      // Đây là tình huống tiêm có chủ ý; không phải kết luận Safari tự phát click này.
      if (e.pointerType === 'touch') queueMicrotask(() => FAB.dispatchEvent(new MouseEvent('click', {bubbles:true, detail:0})));
    });
  `});
  const fab = page.getByRole('button', {name:'Hỗ Trợ Tân Thủ', exact:true});
  const changes = () => page.evaluate(() => ({transitions, gestures, focused:document.activeElement?.className}));
  return {page, fab, changes};
}

for (const auto of [false, true]) {
  test('Một tap mở và một tap chủ ý đóng (tự đồng bộ ' + auto + ')', async t => {
    const {fab, changes} = await fixture(t, auto);
    await fab.tap();
    assert.deepEqual((await changes()).transitions, ['mở']);
    await fab.tap();
    const result = await changes();
    assert.deepEqual(result.transitions, ['mở', 'đóng']);
    assert.equal(result.gestures.filter(e => e.type === 'pointerup' && e.trusted && e.pointerType === 'touch').length, 2);
  });
  test('Tap thật và click detail=0 nối đuôi không toggle hai lần (tự đồng bộ ' + auto + ')', async t => {
    const {fab, changes} = await fixture(t, auto, true);
    await fab.tap();
    const result = await changes();
    assert.ok(result.gestures.some(e => e.type === 'pointerup' && e.trusted && e.pointerType === 'touch'));
    assert.ok(result.gestures.some(e => e.type === 'click' && !e.trusted && e.detail === 0));
    assert.deepEqual(result.transitions, ['mở'], JSON.stringify(result.gestures));
    // Bàn phím ngay sau chạm vẫn hoạt động; không phải chờ cửa sổ lọc thao tác chạm hết hạn.
    await fab.press('Enter');
    assert.deepEqual((await changes()).transitions, ['mở', 'đóng']);
    await fab.press('Space');
    const keyboard = await changes();
    assert.deepEqual(keyboard.transitions, ['mở', 'đóng', 'mở']);
    assert.equal(keyboard.focused, 'htt-win');
  });
}

test('Cú chạm vẫn chỉ mở một lần khi vẽ cửa sổ tốn hơn 500 ms', async t => {
  const {fab, changes} = await fixture(t, false, true, true);
  await fab.tap();
  const result = await changes();
  assert.ok(result.gestures.some(e => e.type === 'pointerup' && e.trusted && e.pointerType === 'touch'));
  assert.ok(result.gestures.some(e => e.type === 'click' && !e.trusted && e.detail === 0));
  assert.deepEqual(result.transitions, ['mở'], JSON.stringify(result.gestures));
});

test('Kéo nút bằng chuột không mở khung; lần chạm sau vẫn mở', async t => {
  const {page, fab, changes} = await fixture(t, false);
  const before = await fab.boundingBox();
  await page.mouse.move(before.x + 15, before.y + 15);
  await page.mouse.down();
  await page.mouse.move(before.x + 80, before.y + 45, {steps:5});
  await page.mouse.up();
  const after = await fab.boundingBox();
  assert.ok(after.x > before.x + 25);
  assert.deepEqual((await changes()).transitions, []);
  await fab.tap();
  assert.deepEqual((await changes()).transitions, ['mở']);
});

test('Kéo bằng touch thật trong Chromium không mở khung', {skip:useWebKit && 'Playwright WebKit không cung cấp touch-move'}, async t => {
  const {page, fab, changes} = await fixture(t, false, true);
  const {x, y} = await fab.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:x+15,y:y+15}]});
  await cdp.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[{x:x+75,y:y+35}]});
  await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  assert.ok((await fab.boundingBox()).x > x + 25);
  assert.deepEqual((await changes()).transitions, []);
  await fab.tap();
  assert.deepEqual((await changes()).transitions, ['mở']);
});
