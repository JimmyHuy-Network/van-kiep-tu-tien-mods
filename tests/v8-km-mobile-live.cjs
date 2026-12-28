// So sánh trên cùng fixture bằng V8_KM_BASELINE_ZIP và V8_TEST_ZIP, rồi chạy:
// node --test tests/v8-km-mobile-live.cjs
// V8_KM_EVIDENCE_DIR (tùy chọn) lưu ảnh khung mod và số đo, không lưu hồ sơ trình duyệt.
// V8_KM_WEBKIT=1 chỉ thử lối đi chính ở 390px. Dùng V8_KM_WEBKIT_PROXY nếu mạng cần proxy.
// V8_KM_WIDTHS=390 (tùy chọn) chỉ chạy các bề ngang được chọn, cách nhau bằng dấu phẩy.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {mkdirSync, writeFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {webkit} = require('playwright');
const {cfgKey, installedGame, observeSave, saveWrites} = require('./v8-game-fixture.cjs');
const {manifestField, zipPath} = require('./v8-support.cjs');

const template = require('../data/build-mauV2.json').tran.kiem[2].mon.map(([id]) => id);
const outside = 'item.thuong_lan_kiem';
const fixture = {
  bag: template, grid: [outside], locked: ['item.thanh_suong_kiem'], explored: 30, stones: 5000,
  cfg: {
    daChao:manifestField('version'), nhom:'tl', sub:{g_tl:'km'}, fabPos:{x:12,y:15}, tuDongBo:true,
    kmTuDong:false, kmBuildTuDong:false, khoaBo:false, khoaBuild:false, mauRepo:false, kmMauBo:{0:'phai:kiem'},
  },
};
const phoneSizes = [[320,568], [360,740], [390,844]];
const evidence = process.env.V8_KM_EVIDENCE_DIR;
const useWebKit = process.env.V8_KM_WEBKIT === '1';
const root = page => page.locator('.htt-win .htt-root');
const button = (page, name) => page.locator('.htt-win').getByRole('button', {name, exact:true});
const mode = page => root(page).getByRole('combobox', {name:'Chế độ Tự xếp'});
const apply = page => button(page, '✓ Áp dụng');
const undo = page => button(page, '↶ Hoàn tác lần xếp trước');
const startTemplate = page => button(page, 'Xếp theo mẫu');
const best = page => root(page).locator('[data-htt-km-run-best]');
async function waitApply(page, timeout = 45000) {
  try { await apply(page).waitFor({timeout}); }
  catch (error) {
    const section = root(page).locator('[data-htt-km-actions], [data-htt-km-template-result]').first();
    const summary = await section.count() ? (await section.innerText()).slice(0, 320) : await mode(page).inputValue().catch(() => '');
    throw new Error('Không hiện nút Áp dụng: ' + summary, {cause:error});
  }
}
const fold = (page, key) => root(page).locator(`[data-khung="${key}"]`).locator(':scope > .htt-khung-dau');
const expanded = item => item.getAttribute('aria-expanded').then(x => x === 'true');
const gameState = async page => createHash('sha256')
  .update(await page.evaluate(() => JSON.stringify(game.state.run))).digest('hex');
const meridians = page => page.evaluate(() => {
  const {activeLoadout, manh} = game.state.run.nhanVat.kinhMach;
  return {activeLoadout, manh};
});
const config = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), cfgKey);
// Việc gửi sự kiện chạm vẫn đi qua trình duyệt. Bỏ bước đợi hai frame ổn định
// vì engine headless có thể giảm nhịp vẽ khi chạy nhiều viewport.
async function tap(locator, mobile) {
  await locator.evaluate(el => {
    const pane = el.closest('.htt-body,.mod-panel');
    if (!pane) return;
    const area = pane.getBoundingClientRect(), box = el.getBoundingClientRect();
    const heading = pane.querySelector('.htt-muc-thanh')?.parentElement.getBoundingClientRect();
    const tabBar = pane.matches('.mod-panel') && pane.querySelector('.htt-nav')?.getBoundingClientRect();
    const upper = heading?.top <= area.top + 1 ? Math.max(area.top, heading.bottom) : area.top;
    const lower = tabBar && tabBar.bottom >= area.bottom - 1 ? Math.min(area.bottom, tabBar.top) : area.bottom;
    if (box.bottom > lower) pane.scrollTop += box.bottom - lower + 4;
    else if (box.top < upper) pane.scrollTop -= upper - box.top + 4;
  });
  if (mobile) await locator.tap({force:true});
  else await locator.click({force:true});
}
const settle = page => page.evaluate(() => new Promise(done => {
  const fallback = setTimeout(done, 200);
  requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(fallback); done(); }));
}));
const position = locator => locator.evaluate(el => {
  const parent = el.closest('.htt-body'), viewport = parent.getBoundingClientRect(), box = el.getBoundingClientRect();
  const heading = parent.querySelector('.htt-muc-thanh')?.parentElement.getBoundingClientRect();
  const visibleTop = heading?.top <= viewport.top + 1 ? Math.max(viewport.top, heading.bottom) : viewport.top;
  const distance = Math.max(0, Math.ceil(box.bottom - viewport.bottom), Math.ceil(visibleTop - box.top));
  return {top:parent.scrollTop, distance, height:Math.round(box.height)};
});
const top = page => root(page).evaluate(el => { el.closest('.htt-body').scrollTop = 0; });

async function dimensions(page) {
  return root(page).evaluate(el => {
    const body = el.closest('.htt-body'), win = el.closest('.htt-win');
    return {
      viewport:[innerWidth, innerHeight],
      contentHeight:body.scrollHeight,
      visibleHeight:body.clientHeight,
      maxScroll:body.scrollHeight - body.clientHeight,
      horizontalOverflow:Math.max(body.scrollWidth - body.clientWidth, el.scrollWidth - el.clientWidth, win.scrollWidth - win.clientWidth),
      panelFits: (() => {
        const r = win.getBoundingClientRect();
        return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1;
      })(),
    };
  });
}

async function screenshot(page, filename) {
  if (!evidence) return;
  const clip = await page.locator('.htt-win').boundingBox();
  assert(clip, 'Không tìm thấy khung mod để chụp');
  await page.screenshot({path:path.join(evidence, filename + '.png'), clip, animations:'disabled', scale:'css', timeout:8000})
    .catch(error => console.warn('Không chụp được ' + filename + ': ' + error.message.split('\n')[0]));
}

async function openPanel(page, mobile, resetScroll = true) {
  const fab = page.locator('.htt-fab');
  await fab.waitFor();
  const own = button(page, 'Bản thân');
  const km = root(page).locator('.htt-muc-thanh button[aria-label="Kinh mạch"]');
  let keyboardFallback = false;
  const enter = async () => {
    await own.waitFor({timeout:6000});
    if (!await km.isVisible()) {
      await tap(own, mobile);
      await km.waitFor({timeout:6000});
    }
    if (await km.getAttribute('aria-current') !== 'page') await tap(km, mobile);
    await mode(page).waitFor({timeout:8000});
  };
  if (!await own.isVisible()) await tap(fab, mobile);
  try { await enter(); }
  catch (error) {
    if (!mobile || await own.isVisible()) throw error;
    // Ghi riêng click mô phỏng đến trễ trên FAB của main. Mở lại bằng phím
    // thật để vẫn đo được thao tác chạm của màn Kinh mạch trong cùng ca.
    const sawOpen = await page.evaluate(() => window.testFabOpened);
    if (!sawOpen) throw error;
    keyboardFallback = true;
    await fab.press('Enter');
    await enter();
  }
  await settle(page);
  if (resetScroll) await top(page);
  return keyboardFallback;
}

async function openGroup(page, key, text, mobile) {
  const header = fold(page, key);
  await header.waitFor();
  if (!await expanded(header)) await tap(header, mobile);
  assert.equal(await expanded(header), true, key);
  const body = header.locator('..').locator(':scope > .htt-khung-than');
  await body.waitFor();
  if (text) assert.match(await body.innerText(), text, key);
  if (mobile) assert((await position(header)).height >= 40, key + ': vùng chạm');
  return body;
}

async function verifyFits(page, label) {
  const metrics = await dimensions(page);
  assert(metrics.horizontalOverflow <= 1, label + ' ' + JSON.stringify(metrics));
  assert(metrics.panelFits, label + ': cửa sổ nằm ngoài màn hình');
  const issues = await root(page).evaluate(el => {
    const pane = el.closest('.htt-body').getBoundingClientRect(), out = [];
    for (const node of el.querySelectorAll('*')) {
      const box = node.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const css = getComputedStyle(node);
      if (box.left < pane.left - 1 || box.right > pane.right + 1 ||
        (['auto', 'scroll'].includes(css.overflowY) && node.scrollHeight > node.clientHeight + 1 && node.tagName !== 'TEXTAREA')) {
        out.push((node.getAttribute('data-khung') || node.className || node.tagName) + ' ' + Math.round(box.right - pane.right));
      }
    }
    return out.slice(0, 6);
  });
  assert.deepEqual(issues, [], label + ': tràn ngang hoặc cuộn dọc lồng');
}

async function nativeHost(page, mobile) {
  await tap(button(page, 'Đổi sang Bộ 1'), mobile);
  assert.equal((await meridians(page)).activeLoadout, 0);
  const floating = page.locator('.htt-win');
  await tap(button(page, 'Đóng mod'), mobile);
  await floating.waitFor({state:'hidden'});
  await tap(page.getByRole('button', {name:'Mod', exact:true}), mobile);
  await tap(page.locator('.mod-fab-menu').getByRole('button', {name:/Hộ Đạo.*Hỗ Trợ Tân Thủ|Hỗ Trợ Tân Thủ.*Hộ Đạo/}), mobile);
  const dialog = page.getByRole('dialog', {name:'Hộ Đạo', exact:true});
  const host = dialog.locator('.htt-root');
  await host.waitFor();
  const km = host.locator('.htt-muc-thanh button[aria-label="Kinh mạch"]');
  if (!await km.isVisible()) await tap(host.getByRole('button', {name:'Bản thân', exact:true}), mobile);
  if (await km.getAttribute('aria-current') !== 'page') await tap(km, mobile);
  const actions = host.locator('[data-htt-km-actions]');
  await actions.waitFor();
  const save = await gameState(page);
  await tap(actions.getByRole('button', {name:'Xếp theo mẫu', exact:true}), mobile);
  const apply = actions.getByRole('button', {name:'✓ Áp dụng', exact:true});
  await apply.waitFor({timeout:45000});
  assert.equal(await gameState(page), save, 'Xem trước từ Hộ Đạo giữ nguyên save');
  const panel = await host.evaluate(root => {
    let scroller = root;
    while (scroller && !['auto','scroll'].includes(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const viewport = scroller?.getBoundingClientRect(), row = root.querySelector('[data-htt-km-actions]').getBoundingClientRect();
    return {
      present:!!viewport, overflow:root.scrollWidth - root.clientWidth,
      hostOverflow:scroller ? scroller.scrollWidth - scroller.clientWidth : null,
      width:row.width, right:row.right,
    };
  });
  assert(panel.present && panel.overflow <= 1 && panel.hostOverflow <= 1 &&
    panel.right <= (page.viewportSize()?.width || Infinity) + 1, JSON.stringify(panel));
  await tap(actions.getByRole('button', {name:'Hủy', exact:true}), mobile);
  assert.equal(await apply.count(), 0);
  await tap(dialog.getByRole('button', {name:'Đóng', exact:true}), mobile);
  await dialog.waitFor({state:'hidden'});
}

async function realRerender(page) {
  await fold(page, 'km_mau').evaluate(el => { el.dataset.testVeLai = '1'; game.state.run.nam += 1; });
  await page.waitForFunction(() => !document.querySelector('.htt-win [data-test-ve-lai]'), null, {timeout:20000});
  await settle(page);
}

async function smoke(installed, variant, width, height) {
  const mobile = width < 700;
  const {page, close, gameVersion} = await installed.boot({viewport:{width,height}, hasTouch:mobile, isMobile:mobile, reducedMotion:'reduce'});
  try {
    console.log(`${variant} ${width}px · game ${gameVersion} · ZIP ${installed.sha}`);
    const hint = page.getByRole('button', {name:'Tắt gợi ý', exact:true});
    if (await hint.isVisible()) await tap(hint, mobile);
    const cfg = await config(page);
    for (const key of ['kmTuDong', 'kmBuildTuDong', 'khoaBo', 'khoaBuild']) assert.equal(cfg[key], false, key + ' trong fixture');
    const originalSave = await gameState(page), board = await meridians(page);
    assert.deepEqual(board.manh.map(x => x.item), [outside]);
    await observeSave(page);
    await page.evaluate(() => {
      window.testFabOpened = false;
      new MutationObserver(records => {
        if (records.some(record => [...record.addedNodes].some(node => node.matches?.('.htt-win')))) window.testFabOpened = true;
      }).observe(document.body, {childList:true});
    });
    const keyboardFallback = await openPanel(page, mobile);
    assert.equal(await gameState(page), originalSave, 'Mở mục giữ nguyên save');
    assert.equal(await saveWrites(page), 0, 'Mở mục không gọi saveNow');
    assert.deepEqual((await config(page)).kmBuild ?? null, cfg.kmBuild ?? null, 'Mở mục không tự lập build');
    const collapsed = await dimensions(page);
    assert.deepEqual(collapsed.viewport, [width,height]);
    console.log(`${variant} ${width}px · tổng quan ${collapsed.contentHeight}px, vùng xem ${collapsed.visibleHeight}px`);
    await screenshot(page, `${variant}-${width}-tong-quan`);
    const before = [];
    const recordAction = async (name, locator) => {
      const metrics = await position(locator);
      if (mobile) assert(metrics.height >= 40, name + ': vùng chạm');
      before.push({name, ...metrics});
      await tap(locator, mobile);
      await settle(page);
    };
    if (variant === 'before') {
      before.push({name:'Chọn chế độ', ...await position(mode(page))});
      await mode(page).selectOption('mau');
      await settle(page);
    } else {
      await verifyFits(page, 'Tổng quan');
      assert.equal(await mode(page).inputValue(), 'tot');
      assert.match(await root(page).locator('[data-htt-km-overview]').innerText(), /Bộ 1[\s\S]*Kiếm[\s\S]*Linh lực/);
      assert(await best(page).isEnabled(), 'Tự xếp tốt nhất có sẵn');
    }
    await recordAction('Xếp theo mẫu', startTemplate(page));
    await waitApply(page);
    await settle(page);
    assert.equal(await gameState(page), originalSave, 'Xem trước giữ nguyên save');
    assert.equal(await saveWrites(page), 0, 'Xem trước theo mẫu không gọi saveNow');
    const preview = await dimensions(page);
    await screenshot(page, `${variant}-${width}-xem-truoc`);
    await recordAction('Áp dụng', apply(page));
    await undo(page).waitFor();
    await page.waitForFunction(() => game.state.run.nhanVat.kinhMach.manh[0]?.item !== 'item.thuong_lan_kiem');
    const applied = (await meridians(page)).manh.map(x => x.item);
    assert(applied.length > 1 && applied.every(id => template.includes(id)), 'Chỉ gắn các món của mẫu');
    await recordAction('Hoàn tác', undo(page));
    assert.deepEqual(await meridians(page), board, 'Hoàn tác trả về đúng bộ và vị trí mảnh');
    const result = {gameVersion,width,height,keyboardFallback,collapsed,preview,actions:before,scrollPath:before.reduce((sum, x) => sum + x.distance, 0)};
    console.log(variant, installed.sha, JSON.stringify(result));
    if (!useWebKit) {
      await mode(page).selectOption('tot');
      await top(page);
      const save = await gameState(page);
      const writes = await saveWrites(page);
      await tap(best(page), mobile);
      const unchanged = root(page).getByText(/Cách đang xếp (?:đã|vẫn) tốt nhất/).first();
      await apply(page).or(unchanged).first().waitFor({timeout:45000});
      assert.equal(await gameState(page), save, 'Xem trước cách tốt nhất giữ nguyên save');
      assert.equal(await saveWrites(page), writes, 'Xem trước cách tốt nhất không gọi saveNow');
      if (await apply(page).isVisible()) {
        const bestPreview = await dimensions(page);
        result.best = {preview:bestPreview, apply:await position(apply(page))};
        console.log(`${variant} ${width}px · Tốt nhất`, JSON.stringify(result.best));
        await tap(apply(page), mobile);
        await undo(page).waitFor();
        assert((await meridians(page)).manh.length > 1, 'Áp dụng cách tốt nhất');
        await tap(undo(page), mobile);
        assert.deepEqual(await meridians(page), board, 'Hoàn tác cách tốt nhất');
      } else {
        // Bộ giải có giới hạn thời gian; ca đo 5 món vẫn buộc đi hết nhánh Áp/Hoàn tác.
        assert(await unchanged.isVisible(), 'Hiện thông báo khi không tìm được cách tốt hơn');
        assert.equal(await undo(page).count(), 0);
      }
    }
    if (variant !== 'before' && !useWebKit) await details(page, mobile, width, height);
    if (variant !== 'before' && !useWebKit && width === 390) await nativeHost(page, mobile);
    assert.deepEqual(page.errors, []);
    return result;
  } finally { await close(); }
}

async function details(page, mobile, width, height) {
  const reopenPreview = async () => {
    const save = await gameState(page);
    await mode(page).selectOption('mau');
    await top(page);
    await tap(startTemplate(page), mobile);
    await waitApply(page);
    assert.equal(await gameState(page), save);
  };
  await reopenPreview();
  assert.equal(await expanded(fold(page, 'km_xem_bang')), false);
  const table = root(page).locator('[data-htt-km-before-after]').first();
  assert.equal(await table.isVisible(), false);
  await openGroup(page, 'km_xem_bang', /Chỉ số Trước → Sau/, mobile);
  const snapshot = await table.innerText();
  await openGroup(page, 'km_xem_mon', /Món mẫu xếp Thông/, mobile);
  await verifyFits(page, 'So sánh và món đang xem trước');
  await realRerender(page);
  assert.equal(await mode(page).inputValue(), 'mau');
  assert.equal(await table.innerText(), snapshot);
  assert.equal(await expanded(fold(page, 'km_xem_bang')), true);
  assert.equal(await expanded(fold(page, 'km_xem_mon')), true);
  if (mobile) {
    await page.setViewportSize({width:height, height:width});
    await settle(page);
    assert.equal(await table.innerText(), snapshot);
    await verifyFits(page, 'Xoay trong khoảng màn hình mobile');
    await page.setViewportSize({width,height});
    await settle(page);
    assert.equal(await table.innerText(), snapshot);
  }
  const save = await gameState(page);
  const writes = await saveWrites(page);
  await tap(button(page, 'Hủy'), mobile);
  assert.equal(await apply(page).count(), 0);
  assert.equal(await gameState(page), save, 'Hủy xem trước giữ nguyên save');
  assert.equal(await saveWrites(page), writes, 'Hủy xem trước không gọi saveNow');

  for (const [key, text] of [
    ['km_mau', /Hướng tu/], ['km_mau_mon', /Bây giờ/], ['km_build', /Lập build/],
    ['km_mau_tc', /Tư chất/i], ['km_mau_dk', /Điều kiện|Kiếm|Lộ trình/],
    ['km_build_tc', /Giữ chốt/], ['km_build_dk', /So đồ có sẵn/],
    ['km_tc', /Mục tiêu/], ['km_bo', /Bộ 2/], ['km_bq', /Bế quan/],
    ['km_bang', /Linh lực/], ['km_khoa', /Thanh Sương Kiếm/], ['km_thuan_thuc', /Thương Lan Kiếm/],
  ]) {
    assert.equal(await expanded(fold(page, key)), false, key + ': đóng mặc định');
    await openGroup(page, key, text, mobile);
  }
  await verifyFits(page, 'Mở hết nhóm');
  const pane = page.locator('.htt-win .htt-body');
  const offset = await pane.evaluate(el => {
    el.scrollTop = Math.min(el.scrollHeight - el.clientHeight, el.clientHeight * 2);
    return el.scrollTop;
  });
  assert(offset > 100, 'Cần cuộn thật sâu trước khi đóng');
  await tap(button(page, 'Đóng mod'), mobile);
  await pane.waitFor({state:'hidden'});
  await openPanel(page, mobile, false);
  const stored = (await config(page)).cuon['tl/km'];
  assert(Math.abs(stored - offset) <= 3, 'Lưu vị trí đọc');
  assert(Math.abs(await pane.evaluate(el => el.scrollTop) - offset) <= 3, 'Khôi phục vị trí đọc');
  await realRerender(page);
  assert(Math.abs(await pane.evaluate(el => el.scrollTop) - offset) <= 3, 'Giữ vị trí đọc qua lần vẽ lại');
  if (width === 390) {
    await reopenPreview();
    const readOnlySave = await gameState(page);
    const title = root(page).locator('[data-htt-km-template-result] > strong');
    const previewTitle = await title.innerText();
    const sim = button(page, 'So đồ có sẵn · chỉ xem');
    await tap(sim, mobile);
    const result = root(page).locator('[data-htt-km-preview]');
    await page.waitForFunction(() => {
      const text = document.querySelector('[data-htt-km-preview]')?.textContent;
      return text && !text.startsWith('Đang thử cách xếp');
    }, null, {timeout:60000});
    assert.match(await result.innerText(), /Điểm mod|Đang dùng|Hiện tại|Có sẵn|Có thể|Chưa đủ/i);
    assert.equal(await title.innerText(), previewTitle, 'Mô phỏng giữ tiêu đề xem trước cách xếp');
    assert.equal(await gameState(page), readOnlySave, 'Mô phỏng giữ nguyên save');
    await tap(button(page, 'Hủy'), mobile);
    const build = root(page).locator('[data-khung="km_build"]');
    await tap(build.getByRole('button', {name:/Lập(?: lại)? build mục tiêu$/}), mobile);
    await fold(page, 'km_build_mon').waitFor({timeout:60000});
    await openGroup(page, 'km_build_mon', /Chi tiết kế hoạch/, mobile);
    await openGroup(page, 'km_build_bang', /Chỉ số Trước → Sau/, mobile);
    await verifyFits(page, 'Build mục tiêu đã lập');
    assert.equal(await gameState(page), readOnlySave, 'Lập build mục tiêu giữ nguyên save');

    await reopenPreview();
    const boardBeforeLock = await meridians(page);
    // Đổi khóa rồi bấm chính nút cũ trước khi lần vẽ định kỳ thay nó.
    const expectedWrites = await apply(page).evaluate(async (button, id) => {
      await game.toggleItemLock(id);
      const writes = window.v8KmSaveWrites;
      button.click();
      return writes;
    }, outside);
    await apply(page).waitFor({state:'hidden'});
    assert.match(await root(page).locator('[data-htt-km-template-result]').innerText(), /đã đổi.*tính lại/i);
    assert.deepEqual(await meridians(page), boardBeforeLock);
    assert.equal(await saveWrites(page), expectedWrites, 'Áp dụng bản xem trước hết hạn không gọi saveNow');
    await page.evaluate(id => game.toggleItemLock(id), outside);

    const repeat = root(page).locator('.hud-cau-hinh-hang')
      .filter({hasText:'Nút Tự xếp: tự áp và tìm lại tới khi hết cách tốt hơn'}).locator('.htt-gat');
    await mode(page).selectOption('tot');
    await tap(repeat, mobile);
    await root(page).getByText(/Tự xếp lặp đang bật: chế độ này sẽ tự áp/).waitFor();
    await tap(repeat, mobile);
  }
  const chooseBoard = button(page, 'Đổi sang Bộ 2');
  await tap(chooseBoard, mobile);
  assert.equal((await meridians(page)).activeLoadout, 1);
  assert.match(await root(page).locator('[data-htt-km-overview]').innerText(), /Bộ 2/);
  const objective = fold(page, 'km_tc').locator('..').getByRole('button', {name:'Đột phá', exact:true});
  await objective.focus();
  await page.keyboard.press('Enter');
  await settle(page);
  assert.equal((await config(page)).kmMuc, 'dotpha');
  assert.match(await root(page).locator('[data-htt-km-overview]').innerText(), /Đột phá/);
  assert.equal(await objective.evaluate(el => document.activeElement === el), true, 'Giữ focus qua lần đổi mục tiêu');
  const direction = root(page).getByRole('combobox', {name:'Hướng tu của Bộ 2'});
  await direction.selectOption('phai:kiem');
  await settle(page);
  await realRerender(page);
  assert.equal((await meridians(page)).activeLoadout, 1);
  assert.equal((await config(page)).kmMuc, 'dotpha');
  assert.equal(await expanded(fold(page, 'km_tc')), true);
  assert.equal(await direction.inputValue(), 'phai:kiem');
}

test('Kinh mạch V8 qua cài ZIP trên game thật, cùng fixture ở 320/360/390 px', {timeout:900000}, async () => {
  if (evidence) mkdirSync(evidence, {recursive:true});
  const baseline = process.env.V8_KM_BASELINE_ZIP;
  const candidate = process.env.V8_TEST_ZIP || (!baseline && zipPath);
  const files = [['before', baseline], ['after', candidate]].filter(([,file]) => file);
  const report = {game:process.env.V8_TEST_GAME_VERSION || manifestField('game_version'), mod:manifestField('version')};
  const failures = [];
  for (const [variant,file] of files) {
    const proxy = process.env.V8_KM_WEBKIT_PROXY;
    const installed = await installedGame(file, {
      character:fixture, ...(useWebKit ? {browser:webkit, profile:proxy ? {proxy:{server:proxy}} : {}} : {}),
    });
    try {
      const widths = process.env.V8_KM_WIDTHS?.split(',').map(Number);
      const sizes = (useWebKit ? [phoneSizes[2]] : variant === 'after' ? [...phoneSizes,[1280,900]] : phoneSizes)
        .filter(([w]) => !widths || widths.includes(w));
      assert(sizes.length, 'Không có viewport phù hợp');
      const results = [];
      for (const [w,h] of sizes) {
        try {
          const result = await smoke(installed, variant, w, h);
          results.push(result);
        } catch (error) {
          console.error(`${variant} ${w}×${h}`, error);
          failures.push(new Error(`${variant} ${w}×${h}`, {cause:error}));
        }
      }
      report[variant] = {sha:installed.sha, results};
    } finally { installed.dispose(); }
  }
  if (report.before && report.after) for (const old of report.before.results) {
    const current = report.after.results.find(x => x.width === old.width);
    if (!current) continue;
    assert(current.collapsed.contentHeight < old.collapsed.contentHeight, `${old.width}: tổng quan cao hơn`);
    assert(current.preview.contentHeight < old.preview.contentHeight, `${old.width}: xem trước cao hơn`);
    assert(current.scrollPath <= old.scrollPath, `${old.width}: cuộn nhiều hơn để xếp, áp và hoàn tác`);
    if (current.best && old.best) {
      assert(current.best.preview.contentHeight < old.best.preview.contentHeight, `${old.width}: xem trước cách tốt nhất cao hơn`);
      assert(current.best.apply.distance <= old.best.apply.distance, `${old.width}: cuộn nhiều hơn để Áp dụng cách tốt nhất`);
    }
  }
  if (evidence) writeFileSync(path.join(evidence, 'so-do.json'), JSON.stringify(report, null, 2) + '\n');
  if (failures.length) throw new AggregateError(failures, 'Có ca chưa đạt');
});
