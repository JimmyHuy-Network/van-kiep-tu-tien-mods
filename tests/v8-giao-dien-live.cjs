// node --test tests/v8-giao-dien-live.cjs   (V8_TEST_ZIP=... để thử một ZIP khác)
// Giao diện mod trên game web thật bằng Chromium: đủ mục, nâng cấp cấu hình cũ, bàn phím, chạm và không tràn màn hình.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {cfgKey, installedGame, reload, setCharacter, settle, sleep} = require('./v8-game-fixture.cjs');

const items = {
  'Bản thân':['Nhân vật', 'Kinh mạch', 'Pháp bảo', 'Ngự linh'],
  'Tu hành':['Lộ trình', 'Tự săn', 'Hộp tin', 'Luân hồi', 'Hướng tu'],
  'Hành tẩu':['Quanh đây', 'Bí cảnh', 'Tông môn', 'Quan hệ'],
  'Tài vật':['Túi đồ', 'Tìm và canh', 'Dị bảo', 'Chế tạo'],
  'Thêm':['Hướng dẫn', 'Cài đặt', 'Ủng hộ'],
};
const bag = ['item.thiet_kiem', 'item.thanh_phong_kiem', 'item.canh_kim_quyet', 'item.thanh_van_kiem_quyet', 'item.trung_sa_tich'];
const phone = (width, height) => ({viewport:{width, height}, hasTouch:true, isMobile:true});

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const run = (name, options, body, timeout = 120000) => test(name, {timeout}, async () => {
  const {page, close} = await installed.boot(options);
  try { await body(page); assert.deepEqual(page.errors, []); }
  finally { await close(); }
});
const fab = page => page.getByRole('button', {name:'Hỗ Trợ Tân Thủ', exact:true});
const group = (page, name) => page.locator('.htt-nav button').and(page.getByRole('button', {name, exact:true}));
const item = (page, name) => page.locator('.htt-muc-thanh button').and(page.getByRole('button', {name, exact:true}));
async function open(page) { if (!await page.locator('.htt-win').count()) await fab(page).click(); await page.locator('.htt-win .htt-root').waitFor(); await settle(page); }
async function go(page, g, i) { await group(page, g).dispatchEvent('click'); await settle(page); if (i) { await item(page, i).dispatchEvent('click'); await settle(page); } await sleep(150); }
const fold = (page, name) => page.locator('.htt-khung-dau').filter({hasText:name}).first();
const expanded = (page, name) => fold(page, name).getAttribute('aria-expanded');
const config = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), cfgKey);

// Phần tử thò ra ngoài khung mod theo chiều ngang, bỏ qua phần nằm trong vùng tự cuộn.
const overflow = page => page.evaluate(() => {
  const win = document.querySelector('.htt-win'), edge = win.getBoundingClientRect(), out = [];
  if (edge.left < 0 || edge.right > innerWidth + 0.5 || edge.top < 0 || edge.bottom > innerHeight + 0.5) out.push('cửa sổ mod ra ngoài màn hình');
  for (const e of win.querySelectorAll('*')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.right <= edge.right + 1 && r.left >= edge.left - 1) continue;
    let p = e.parentElement, scroll = false;
    while (p && p !== win) { if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX) && !p.matches('.htt-root,.htt-body')) { scroll = true; break; } p = p.parentElement; }
    if (!scroll) out.push(e.tagName + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 40));
  }
  return out.slice(0, 5);
});
// Chữ có tương phản dưới 4,5 so với nền thật phía sau. Bỏ nút đang tắt, lớp mờ và hình món do game vẽ.
const faint = page => page.evaluate(() => {
  const parse = s => { const m = s.match(/[\d.]+/g).map(Number); return s.startsWith('color(srgb') ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const root = document.querySelector('.htt-win'), out = new Map(), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement, text = n.data.trim();
    if (!/[\p{L}\p{N}]/u.test(text) || !e.getClientRects().length || e.closest('option,textarea,select,.htt-ic')) continue;
    const layers = []; let skip = false, image = false;
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (Number(s.opacity) < 1 || p.disabled) { skip = true; break; }
      if (/gradient/.test(s.backgroundImage)) { image = true; break; }
      const c = parse(s.backgroundColor); if (c[3]) layers.push(c); if (c[3] === 1) break;
      if (p === root) break;
    }
    if (skip || image) continue;
    const bg = layers.reverse().reduce((b, c) => over(c, b), [240, 233, 214, 1]), fg = over(parse(getComputedStyle(e).color), bg);
    const [x, y] = [lum(fg.slice(0, 3)), lum(bg.slice(0, 3))].sort((a, b) => b - a), ratio = (x + .05) / (y + .05);
    if (ratio < 4.5) out.set(getComputedStyle(e).color + ' ' + text.slice(0, 40), Math.round(ratio * 100) / 100);
  }
  return [...out].slice(0, 12);
});

// Nút thấp hơn 40 px. Nút giải thích tròn không tính vì vùng chạm rộng hơn hình vẽ.
const tiny = page => page.evaluate(() => [...document.querySelectorAll('.htt-win button:not(.htt-i)')].map(b => [b.getBoundingClientRect(), b]).filter(([r]) => r.width && r.height && r.height < 39.5)
  .slice(0, 6).map(([r, b]) => (b.textContent.trim() || b.title || b.getAttribute('aria-label') || '?').slice(0, 30) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)));

// Mở mọi khung đang đóng, kể cả khung nằm trong khung vừa mở.
const openAll = page => page.evaluate(async () => {
  for (let i = 0; i < 4; i++) {
    const heads = [...document.querySelectorAll('.htt-win .htt-khung-dau[aria-expanded="false"]')];
    if (!heads.length) return;
    for (const h of heads) h.click();
    await new Promise(done => setTimeout(done, 80));
  }
});

describe('V8 giao diện trên game thật (Chromium)', {concurrency:Number(process.env.V8_TEST_JOBS) || 3}, () => {
  for (const [name, options] of [['máy tính 1280×900', {}], ['điện thoại 390×844', phone(390, 844)], ['điện thoại 360×740', phone(360, 740)], ['điện thoại 320×568', phone(320, 568)]]) {
    run('Đủ mục, không lỗi, không tràn, chữ dễ đọc: ' + name, options, async page => {
      await setCharacter(page, {bag, explored:30, stones:5000, cfg:{heLo:true}});
      await open(page);
      const bad = [];
      for (const [g, names] of Object.entries(items)) {
        await go(page, g);
        assert.ok((await page.locator('.htt-nav').innerText()).includes(g), 'Thanh nhóm có chữ');
        assert.equal(new Set(await page.locator('.htt-muc-thanh button').evaluateAll(b => b.map(x => x.offsetTop))).size, 1, g + ': các mục nằm trên một hàng');
        assert.deepEqual(await page.locator('.htt-muc-thanh button').evaluateAll(b => b.map(x => x.getAttribute('aria-label'))), names, g);
        for (const i of names) {
          await go(page, g, i);
          assert.equal(await item(page, i).getAttribute('aria-current'), 'page');
          // Lượt đầu xem màn như lúc mới mở, lượt sau mở hết khung thu gọn.
          for (const state of ['', ' (mở hết)']) {
            if (state) await openAll(page);
            const at = g + '/' + i + state, text = await page.locator('.htt-root').innerText();
            assert.doesNotMatch(text, /Lỗi khi mở phần này|Phần này tạm tắt|undefined|\[object|NaN/, at);
            for (const x of await overflow(page)) bad.push(at + ' tràn: ' + x);
            if (options.hasTouch) for (const x of await tiny(page)) bad.push(at + ' nút chạm nhỏ: ' + x);
            for (const [x, r] of await faint(page)) bad.push(at + ' chữ mờ ' + r + ': ' + x);
          }
        }
      }
      assert.deepEqual(bad, []);
    });
  }

  run('Cấu hình cũ mở đúng chỗ mới và giữ mọi lựa chọn', {}, async page => {
    await setCharacter(page, {bag, cfg:{nhom:'tim', sub:{g_tim:'canh', g_them:'mat', g_tl:'cp'}, watch:['item.truc_co_dan'], coChu:1.1, thuTu:{i_tim:['canh', 'tui', 'tk', 'db', 'ct']}}});
    await open(page);
    assert.equal(await item(page, 'Tìm và canh').getAttribute('aria-current'), 'page');
    assert.equal(await expanded(page, 'Đang canh (1)'), 'true');
    await go(page, 'Thêm');
    assert.equal(await item(page, 'Cài đặt').getAttribute('aria-current'), 'page');
    assert.equal(await expanded(page, 'Bảo vệ mắt'), 'true');
    await page.getByText('Lọc ánh sáng xanh', {exact:false}).first().waitFor();
    await go(page, 'Bản thân');
    assert.equal(await item(page, 'Nhân vật').getAttribute('aria-current'), 'page');
    assert.equal(await expanded(page, 'Chép tình trạng'), 'true');
    assert.ok((await page.getByRole('textbox', {name:/Tình trạng nhân vật/}).inputValue()).length > 200);
    const cfg = await config(page);
    assert.deepEqual([cfg.watch, cfg.coChu, cfg.sub.g_tim, cfg.sub.g_them, cfg.sub.g_tl], [['item.truc_co_dan'], 1.1, 'tk', 'gt', 'nv']);
  });

  run('Bảng "Mục cũ nay ở đâu" đưa tới đúng khung', {}, async page => {
    await setCharacter(page, {bag});
    await open(page);
    for (const [old, target, box] of [['Canh đồ:', 'Tìm và canh', 'Đang canh'], ['Bảo vệ mắt:', 'Cài đặt', 'Bảo vệ mắt'], ['Chép tình trạng:', 'Nhân vật', 'Chép tình trạng']]) {
      await go(page, 'Thêm', 'Hướng dẫn');
      if (await expanded(page, 'Mod có gì') !== 'true') await fold(page, 'Mod có gì').click();
      await page.locator('.htt-khung-than div').filter({hasText:old}).last().getByRole('button', {name:/Đi tới/}).click();
      await sleep(300);
      assert.equal(await item(page, target).getAttribute('aria-current'), 'page');
      assert.equal(await expanded(page, box), 'true');
    }
  });

  run('Dùng được hoàn toàn bằng bàn phím', {}, async page => {
    await setCharacter(page, {bag});
    await fab(page).focus();
    await page.keyboard.press('Enter');
    await page.locator('.htt-win .htt-root').waitFor();
    assert.ok(await page.evaluate(() => document.querySelector('.htt-win').contains(document.activeElement)), 'Mở xong thì focus ở trong cửa sổ');
    await group(page, 'Bản thân').focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Tu hành');
    await page.keyboard.press('Enter');
    await item(page, 'Tự săn').focus();
    await page.keyboard.press('Enter');
    await sleep(200);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Tự săn');
    // Bật một lựa chọn làm mục vẽ lại: focus phải ở nguyên nút đó.
    await fold(page, 'Cài đặt săn').focus();
    await page.keyboard.press('Enter');
    assert.equal(await expanded(page, 'Cài đặt săn'), 'true');
    const chip = page.getByRole('button', {name:/Việc tại chỗ/}).first();
    await chip.focus();
    await page.keyboard.press('Space');
    await sleep(200);
    assert.match(await page.evaluate(() => document.activeElement.textContent), /Việc tại chỗ/);
    await page.mouse.move(5, 5);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.htt-win').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Hỗ Trợ Tân Thủ');
  });

  run('Tin cũ trỏ vào Canh đồ vẫn mở đúng khung', {}, async page => {
    await setCharacter(page, {bag, cfg:{watch:['item.truc_co_dan']}});
    await page.evaluate(() => {
      const k = Object.keys(localStorage).find(x => x.startsWith('mod:ho_tro_tan_thu_tm_v8:noti:'));
      localStorage.setItem(k, JSON.stringify([{k:'thu', t:'Tin thử từ bản cũ', d:'', lv:'do', loai:'canh', open:['tim', 'canh'], at:Date.now(), nam:game.state.run.nam}]));
    });
    await reload(page);
    await open(page);
    await go(page, 'Tu hành', 'Hộp tin');
    await page.getByRole('button', {name:/Mở Tìm và canh/}).first().click();
    await sleep(300);
    assert.equal(await item(page, 'Tìm và canh').getAttribute('aria-current'), 'page');
    assert.equal(await expanded(page, 'Đang canh (1)'), 'true');
  });

  run('Lần đầu dùng mod: Hé lộ tự bật khi bảng đang mở thì nút trên thanh tiêu đề đổi theo', {}, async page => {
    await setCharacter(page, {bag, cfg:{heLo:false, heLo431:0}});
    await open(page);
    const title = page.locator('.htt-hl-gat');
    assert.equal(await title.getAttribute('aria-pressed'), 'false');
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).heLo === true, cfgKey, {timeout:30000});
    await settle(page);
    assert.equal(await title.getAttribute('aria-pressed'), 'true');
    assert.match(await title.innerText(), /Bật/);
  });

  run('Lần đầu dùng mod: tự mở bảng sớm thì mục đang xem không bị đổi sang Hướng dẫn', {}, async page => {
    await setCharacter(page, {bag});
    await page.evaluate(key => { const cfg = JSON.parse(localStorage.getItem(key)); cfg.daChao = ''; sessionStorage.setItem('v8-test-cfg', JSON.stringify(cfg)); }, cfgKey);
    // Bấm ngay khi nút mod vừa hiện, sớm hơn lời chào (2,5 giây sau khi mod nạp).
    await page.addInitScript(() => {
      const timer = setInterval(() => {
        const tab = document.querySelector('.htt-nav button[aria-label="Tài vật"]');
        if (tab) { tab.click(); clearInterval(timer); window.__daMo = performance.now(); return; }
        [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Hỗ Trợ Tân Thủ')?.click();
      }, 60);
    });
    await reload(page);
    await page.waitForFunction(() => window.__daMo && performance.now() - window.__daMo > 4000);
    // Game đổi dữ liệu thì mod tự vẽ lại; phải vẽ đúng mục đang chọn.
    await page.evaluate(() => { document.querySelector('.htt-dau-muc').dataset.cu = '1'; game.state.run.nam += 1; });
    await page.waitForFunction(() => !document.querySelector('.htt-dau-muc[data-cu]'), null, {timeout:20000});
    await settle(page);
    assert.equal(await item(page, 'Tìm và canh').getAttribute('aria-current'), 'page');
    assert.match(await page.locator('.htt-root').innerText(), /Tìm món, quái, nơi/);
  });
});
