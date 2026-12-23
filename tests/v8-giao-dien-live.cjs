// node --test tests/v8-giao-dien-live.cjs   (V8_TEST_ZIP=... để thử một ZIP khác)
// Giao diện mod trên game web thật bằng Chromium: đủ mục, nâng cấp cấu hình cũ, bàn phím, chạm và không tràn màn hình.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {cfgKey, installedGame, reload, setCharacter, settle, sleep} = require('./v8-game-fixture.cjs');
const {expanded, fab, faint, fold, go, group, item, open, openAll, overflow, phone, tiny} = require('./v8-giao-dien-fixture.cjs');

const items = {
  'Bản thân':['Nhân vật', 'Kinh mạch', 'Pháp bảo', 'Ngự linh'],
  'Tu hành':['Lộ trình', 'Tự săn', 'Hộp tin', 'Luân hồi', 'Hướng tu'],
  'Hành tẩu':['Quanh đây', 'Bí cảnh', 'Tông môn', 'Quan hệ'],
  'Tài vật':['Túi đồ', 'Tìm và canh', 'Dị bảo', 'Chế tạo'],
  'Thêm':['Hướng dẫn', 'Cài đặt', 'Ủng hộ'],
};
const bag = ['item.thiet_kiem', 'item.thanh_phong_kiem', 'item.canh_kim_quyet', 'item.thanh_van_kiem_quyet', 'item.trung_sa_tich'];

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const run = (name, options, body, timeout = 120000) => test(name, {timeout}, async () => {
  const {page, close} = await installed.boot(options);
  try { await body(page); assert.deepEqual(page.errors, []); }
  finally { await close(); }
});
const config = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), cfgKey);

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
