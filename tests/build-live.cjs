// Game thật, ZIP cài qua Mods và hồ sơ mới. Mọi nhân vật/túi đồ ở đây đều là dữ liệu thử.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {browserFor, gameUrl, manifestField} = require('./v8-support.cjs');
const {routeGame} = require('./game-http.cjs');

const V8 = 'ho_tro_tan_thu_tm_v8';
const BUILD = 'ho_dao_build';
const targets = [V8, BUILD];
const useProxy = process.env.BUILD_TEST_USE_HTTPS_PROXY === '1';
const focusPersistence = process.env.BUILD_TEST_FOCUS_PERSISTENCE === '1';
const testTimeout = native => ({timeout:useProxy ? native * 2 : native});
const version = process.env.BUILD_TEST_GAME_VERSION || '0.3.7f';
const manual = {
  kmTuDong:false, kmBuildTuDong:false, khoaBuild:false, khoaBo:false, mauRepo:false, mauTuChat:false, kmKieu:'nhanh',
};
const locked = 'item.thiet_kiem', missing = 'item.thuong_lan_kiem';
const protectedItem = 'item.han_thiet_dao', cleanupControl = 'item.u_minh_thiet', watched = 'item.ho_bi';
const template = require('../data/build-mauV2.json').tran.kiem[2].mon.map(([id]) => id);
const initialStock = [locked, ...template, 'item.thanh_van_kiem_quyet'];
const button = (root, name) => root.getByRole('button', {name, exact:typeof name === 'string'});
async function activate(locator) {
  if (!useProxy) return locator.click();
  await locator.waitFor({state:'visible'});
  assert(await locator.isEnabled(), 'Không thể bấm nút đang khóa');
  // Kích hoạt nút qua đúng handler UI một lần khi Chromium Cloud vướng chờ sự kiện con trỏ.
  return locator.dispatchEvent('click');
}

function packageFor(id, source = {}) {
  const manifest = readFileSync(path.join(__dirname, '../mods', id, 'mod.yaml'), 'utf8');
  const field = key => manifest.match(new RegExp('^' + key + ':\\s*([^\\r\\n]+)', 'm'))[1].trim();
  const name = field('name');
  const override = {[BUILD]:'BUILD_TEST_ZIP', [V8]:'V8_TEST_ZIP', tu_luu_save:'SAVE_TEST_ZIP'}[id];
  const zip = source.zip || process.env[override] ||
    path.join(__dirname, '../dist', id + '.zip');
  const buffer = readFileSync(zip);
  const modVersion = source.version || field('version');
  console.log(id, modVersion, createHash('sha256').update(buffer).digest('hex'));
  return {id, name, version:modVersion, buffer};
}

async function fresh(t, mobile = false) {
  const browser = await browserFor(t);
  const context = await browser.newContext({
    locale:'vi-VN', viewport:mobile ? {width:390,height:844} : {width:1280,height:900},
    isMobile:mobile, hasTouch:mobile, serviceWorkers:'block',
  });
  await routeGame(context, {useProxy});
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  const pageErrors = [], invalidLocks = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    if (/invalid[ _-]*(?:item[ _-]*)?lock|khóa món không hợp lệ/i.test(message.text())) invalidLocks.push(message.text());
  });
  await page.addInitScript(() => { Math.random = () => 0.42; });
  return {page, pageErrors, invalidLocks};
}

async function config(page) {
  const mods = button(page, /(?:^|\s)Mods(?:\s|$)/i).filter({visible:true}).first();
  if (await mods.isVisible()) return;
  const control = page.locator('button[title="Cấu hình"]')
    .or(page.getByRole('button', {name:/Cấu hình(?! khung)/}))
    .or(page.getByText('Cấu hình', {exact:true})).filter({visible:true}).first();
  if (await page.evaluate(() => !!window.game?.state?.run?.nhanVat)) {
    await page.keyboard.press('o');
    if (await mods.waitFor({timeout:10000}).then(() => true, () => false)) return;
  }
  await activate(control);
  await mods.waitFor();
}

async function openMods(page) {
  const install = button(page, 'Cài mod');
  if (await install.isVisible()) return;
  await config(page);
  await activate(button(page, /(?:^|\s)Mods(?:\s|$)/i).filter({visible:true}).first());
  await install.waitFor();
}

async function upload(page, mod, {replace = false} = {}) {
  await activate(button(page, 'Cài mod'));
  const chooser = page.waitForEvent('filechooser');
  await button(page, 'Chọn tệp .zip / .js').click();
  await (await chooser).setFiles({name:mod.id + '.zip', mimeType:'application/zip', buffer:mod.buffer});
  if (replace) {
    // Mods giữ số bản đang nạp trên dòng hiện tại cho tới khi tải lại.
    const pending = page.locator('.mod-tai-lai').getByText(/^Đã đổi 1 mod, tải lại để có hiệu lực\.$/);
    const error = page.locator('.mod-loi-cai');
    await pending.or(error).first().waitFor();
    assert(!(await error.isVisible()), await error.allInnerTexts());
    return;
  }
  const confirm = page.getByText('Cài ' + mod.name + '?', {exact:true});
  await confirm.waitFor();
  await activate(button(page, 'Cài').last());
  await confirm.waitFor({state:'hidden'});
  const entry = page.getByText(mod.name + mod.version, {exact:true}).first();
  await entry.waitFor();
}

async function life(page) {
  await page.waitForFunction(() => !!window.game?.state?.run?.nhanVat, null, {timeout:65000});
}

async function boot(page, mods) {
  const response = await page.goto(gameUrl, {waitUntil:'domcontentloaded', timeout:60000});
  assert(response?.ok());
  assert.equal(new URL(page.url()).origin, new URL(gameUrl).origin);
  const enter = button(page, 'Vào game');
  const skipIntro = page.getByText('Bỏ qua', {exact:true}).first();
  await enter.or(skipIntro).first().waitFor({timeout:45000}).catch(async error => {
    throw new Error('Không vào được màn mở đầu: ' + (await page.locator('body').innerText()).slice(0, 500), {cause:error});
  });
  if (await enter.isVisible()) await activate(enter);
  await activate(skipIntro);
  await openMods(page);
  const runtime = (await page.locator('body').innerText()).match(/Phiên bản (\d+\.\d+\.\d+[a-z]*)/)?.[1];
  assert.equal(runtime, version);
  for (const mod of mods) await upload(page, mod);
  await activate(button(page, 'Tải lại').last());
  const skip = page.getByText('Bỏ qua', {exact:true}).first(), start = button(page, 'Khởi đầu');
  await skip.or(start).first().waitFor({timeout:65000});
  if (await skip.isVisible()) await activate(skip);
  const consent = page.getByRole('checkbox', {name:/Tôi đồng ý/});
  if (await consent.isVisible()) await consent.check();
  await activate(start);
  await life(page);
  await active(page, mods.map(mod => mod.id));
  const tip = button(page, 'Tắt gợi ý');
  if (await tip.isVisible()) await tip.dispatchEvent('click');
}

async function active(page, ids) {
  await page.waitForFunction(({targets, ids}) => {
    if (window.tuTien?.phase !== 'ready') return false;
    const installed = new Set(window.tuTienMods?.map(mod => mod.id));
    return targets.every(id => installed.has(id) === ids.includes(id));
  }, {targets, ids}, {timeout:65000});
}

async function reload(page, ids) {
  await page.reload({waitUntil:'domcontentloaded', timeout:60000});
  await life(page);
  await active(page, ids);
}

async function synthetic(page, ids, preferences = {}, extraStock = []) {
  await page.evaluate(async ({locked, stock, ids, defaults, preferences}) => {
    const [names, get] = __tuTienPatch['core/character/meridians'];
    const fns = get(), K = Object.fromEntries(names.split(',').map((name, i) => [name, fns[i]]));
    const run = game.state.run, nv = run.nhanVat, content = game.env.content;
    Object.assign(nv, {canhGioi:2, tieuCanhGioi:3, theChat:'the_chat.kiem_cot', linhCan:{pham:'thien', he:['kim']}});
    const km = nv.kinhMach = K.createMeridians(content.theChat.get(nv.theChat), nv.linhCan,
      {int:() => 42, pick:a => a[0], shuffle:a => a}, content.linhCan.get('linh_can.thien'));
    km.trangThai.fill('thong');
    nv.tuiDo = Object.fromEntries(stock.map(id => [id, 1]));
    km.daLinhNgo = stock;
    const first = [...K.validPlacements(nv, content, locked, [0,1,2,3])].find(position => {
      km.manh = [position];
      return K.computeMeridianEffects(nv, content).manh.some(piece => piece.thong);
    });
    if (!first) throw Error('Không dựng được mảnh thử');
    km.loadouts = [{pieces:[first],used:true}, {pieces:[],used:true}];
    km.activeLoadout = 0;
    nv.lockedItems = [locked];
    nv.linhThach = 99999;
    await game.saveNow(run);
    for (const id of ids) {
      const key = 'mod:' + id + ':cfg';
      const cfg = {
        ...JSON.parse(localStorage.getItem(key) || '{}'), ...defaults,
        khoaMod:null, kmMoc:null, kmBuildXoa:null, kmBuildCat:{}, ...preferences[id],
      };
      const seed = run.seed + '|' + run.namBatDau;
      cfg.kmMauKiep = JSON.stringify([seed, run.kiep]);
      if (cfg.kmShops?.seed === '__SEED__') {
        cfg.kmShops.seed = seed;
        for (const shop of Object.values(cfg.kmShops.ds)) {
          shop.slot = run.viTri;
          shop.nam = Math.floor(run.nam);
        }
      }
      if (cfg.watchByLoadout?.life === '__LIFE__') cfg.watchByLoadout.life = cfg.kmMauKiep;
      cfg.kmBoAct = 0;
      cfg.kmMuc = 'chien';
      const plans = [cfg.kmBuild, ...Object.values(cfg.kmBuildBo || {})];
      for (const plan of plans) if (plan?.seed === '__SEED__') {
        plan.seed = seed;
        plan.kiep = run.kiep;
        plan.plan = plan.bo === 0 ? [first] : [];
      }
      sessionStorage.setItem('build-fixture-' + id, JSON.stringify(cfg));
    }
  }, {locked, stock:[...initialStock, ...extraStock], ids, defaults:manual, preferences});
  await page.addInitScript(ids => {
    for (const id of ids) {
      const key = 'build-fixture-' + id;
      const config = sessionStorage.getItem(key);
      if (config) {
        localStorage.setItem('mod:' + id + ':cfg', config);
        sessionStorage.removeItem(key);
      }
    }
  }, ids);
  await reload(page, ids);
}

async function observeNative(page) {
  await page.evaluate(() => {
    window.buildTestCalls = {locks:[], hunts:[], placements:[]};
    const place = game.datManh.bind(game);
    game.datManh = piece => {
      window.buildTestCalls.placements.push(piece);
      return place(piece);
    };
    const lock = game.toggleItemLock.bind(game), hunt = game.targetedHunt.bind(game);
    game.toggleItemLock = (id, ...args) => {
      const nv = game.state.run.nhanVat;
      const call = {id, inBag:nv.tuiDo[id] > 0, wasLocked:nv.lockedItems.includes(id)};
      const result = lock(id, ...args);
      window.buildTestCalls.locks.push({...call, isLocked:game.state.run.nhanVat.lockedItems.includes(id)});
      return result;
    };
    game.targetedHunt = (id, ...args) => {
      window.buildTestCalls.hunts.push(id);
      return hunt(id, ...args);
    };
  });
}

const state = page => page.evaluate(() => {
  const nv = game.state.run.nhanVat, km = nv.kinhMach;
  return {active:km.activeLoadout, pieces:km.manh, boards:km.loadouts, locks:nv.lockedItems, stock:nv.tuiDo};
});

async function standalone(page) {
  const launch = page.locator('#ho_dao_build_open'), panel = page.locator('#ho_dao_build_panel');
  if (!await panel.isVisible()) await activate(launch);
  await panel.waitFor();
  return panel;
}

async function openV8Panel(page) {
  const menu = button(page, 'Tu hành');
  const launcher = button(page, 'Hỗ Trợ Tân Thủ');
  await menu.or(launcher).first().waitFor();
  if (!await menu.isVisible()) await launcher.click({force:true});
  await menu.waitFor();
}

async function v8(page) {
  await openV8Panel(page);
  await button(page, 'Bản thân').dispatchEvent('click');
  await button(page, 'Kinh mạch').dispatchEvent('click');
}

async function fold(root, name) {
  const section = root.locator('[data-khung="' + name + '"]');
  const head = section.locator(':scope > .htt-khung-dau');
  await head.waitFor();
  if (await head.getAttribute('aria-expanded') !== 'true') await activate(head);
  await section.locator(':scope > .htt-khung-dau[aria-expanded="true"]').waitFor();
  return section;
}

async function templateDirection(root, direction, board = 0) {
  const samples = await fold(root, 'km_mau');
  const field = samples.locator('[data-htt-chon-huong="' + board + '"]');
  if (!await field.isVisible()) await activate(button(samples, new RegExp('^Bộ ' + (board + 1) + ' ·')).first());
  const value = 'phai:' + direction;
  assert(await field.locator('option[value="' + value + '"]').count(), 'Không có hướng ' + value);
  await field.selectOption(value);
  assert.equal(await field.inputValue(), value);
}

async function assertLockCalls(page) {
  const calls = await page.evaluate(() => window.buildTestCalls);
  assert.deepEqual(calls.hunts, [], 'Không tự săn khi chưa yêu cầu trong UI');
  assert.deepEqual(calls.locks.filter(call => !call.inBag || call.wasLocked === call.isLocked), []);
  assert((await state(page)).locks.includes(locked), 'Khóa tay của fixture được giữ');
}

async function manualBuild(page, root, mobile) {
  const before = await state(page);
  await templateDirection(root, 'kiem');
  assert.deepEqual(await state(page), before);
  const autoMode = root.getByRole('combobox', {name:'Chế độ Tự xếp', exact:true});
  await autoMode.selectOption('tot');
  await activate(root.locator('[data-htt-km-run-best]'));
  const apply = button(root, '✓ Áp dụng').first();
  await apply.waitFor({timeout:90000});
  const comparison = await fold(root, 'km_xem_bang');
  const diff = comparison.locator('[data-htt-km-before-after]');
  assert.match(await diff.innerText(), /Chỉ số Trước → Sau/);
  assert.deepEqual(await state(page), before, 'Xem trước tốt nhất không đổi save');
  if (mobile) {
    const rect = await root.boundingBox();
    assert(rect && rect.x >= -1 && rect.x + rect.width <= 391, JSON.stringify(rect));
    assert(await root.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  }
  await activate(button(root, 'Hủy').first());
  assert.equal(await apply.count(), 0);
  assert.deepEqual(await state(page), before, 'Hủy không đổi save');
  await autoMode.selectOption('mau');
  const find = button(root, 'Xếp theo mẫu');
  await activate(find);
  await apply.waitFor({timeout:90000});
  assert.deepEqual(await state(page), before, 'Xem trước xếp mẫu không đổi save');
  await activate(apply);
  assert((await state(page)).pieces.length > before.pieces.length);
  await activate(button(root, '↶ Hoàn tác lần xếp trước'));
  assert.deepEqual((await state(page)).pieces, before.pieces);

  const options = await fold(root, 'km_tc');
  for (const objective of ['Bế quan', 'Đột phá', 'Chiến đấu']) {
    await activate(button(options, objective).first());
    const overview = root.locator('[data-htt-km-overview]');
    assert.match(await overview.innerText(), new RegExp('Mục tiêu: ' + objective));
  }
  const boards = await fold(root, 'km_bo');
  await activate(button(boards, 'Đổi sang Bộ 2'));
  assert.equal((await state(page)).active, 1);
  await templateDirection(root, 'ngu_thu', 1);
  const samples = await fold(root, 'km_mau');
  const requirements = await fold(samples, 'km_mau_dk');
  const path = requirements.locator('[data-htt-build-path]');
  assert.match(await samples.innerText(), /Ngự thú/i);
  assert.match(await path.innerText(), /Kết khế/i);
  await templateDirection(root, 'ma_huyet', 1);
  await fold(samples, 'km_mau_dk');
  assert.match(await path.innerText(), /Huyết tu/i);
  await activate(button(boards, 'Đổi sang Bộ 1'));
  assert.equal((await state(page)).active, 0);
  await templateDirection(root, 'kiem');
  await assertLockCalls(page);
}


async function savedPlan(page, root) {
  await page.evaluate(missing => {
    game.shopView = () => ({
      title:'Kệ thử', offers:[{itemId:missing, unitPrice:123, currency:'linh_thach'}],
    });
  }, missing);
  const section = await fold(root, 'km_build');
  await fold(section, 'km_build_mon');
  const list = section.locator('[data-htt-saved-plan="0"]');
  if (await list.count() !== 1) {
    const details = await page.evaluate(id => {
      const {seed, namBatDau, kiep} = game.state.run;
      const {kmBuild, kmBuildBo, kmBuildCat, kmMoc} = JSON.parse(localStorage.getItem('mod:' + id + ':cfg') || '{}');
      return {life:[seed, namBatDau, kiep], kmBuild, kmBuildBo, kmBuildCat, kmMoc};
    }, BUILD);
    assert.fail((await section.innerText()) + '\n' + JSON.stringify(details));
  }
  const text = await list.innerText();
  assert.match(text, /còn thiếu 1 món/);
  assert.match(text, /Đã có 1 món/);
  assert.match(text, /Kệ thử · 123 linh thạch/);
  await activate(list.getByText('Tra tất cả nguồn', {exact:true}));
  await list.getByText(/Chỉ gồm dữ liệu đã biết/).waitFor();
  const before = await state(page);
  await activate(button(section, /Lập lại build mục tiêu/));
  const outcome = root.getByRole('status').filter({hasText:/Đã lập build mục tiêu mới|Chưa lập được build mới/});
  await outcome.waitFor({timeout:45000});
  assert.match(await outcome.innerText(), /Đã lập build mục tiêu mới/);
  assert.deepEqual(await state(page), before, 'Lập lại danh sách không áp kinh mạch hoặc mua món');
  await activate(section.locator(':scope > .htt-khung-dau'));
}

async function watchItem(page, root) {
  const watch = await fold(root, 'build_watch');
  const search = watch.getByRole('searchbox', {name:'Tìm món để canh'});
  await search.fill('item.ho_bi');
  await activate(button(watch.locator('.htt-card').filter({has:page.getByText('Hồ Bì', {exact:true})}), 'Canh món'));
  await search.fill('');
  await button(watch, 'Thôi canh').waitFor();
  assert.match(await watch.innerText(), /Hồ Bì/);
  await activate(button(watch, 'Thôi canh'));
  assert.match(await watch.innerText(), /Chưa có món đang canh/);
  await assertLockCalls(page);
  await activate(watch.locator(':scope > .htt-khung-dau'));
}

async function autoArrange(page, root) {
  const options = await fold(root, 'km_tc');
  const toggle = options.locator('.hud-cau-hinh-hang')
    .filter({hasText:'Tự xếp khi có cách tốt hơn'}).locator('button.htt-gat');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  await activate(toggle);
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await page.evaluate(() => {
    game.state.run.nhanVat.tuiDo['item.trong_nhac_kiem_phap'] = 1;
    game.state.run.nam++;
  });
  await page.waitForFunction(() => game.state.run.nhanVat.kinhMach.manh.length > 1, null, {timeout:40000});
  await assertLockCalls(page);
  await activate(toggle);
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
}

async function autoLock(page, root) {
  const board = await fold(root, 'km_bo');
  const toggle = name => board.locator('.hud-cau-hinh-hang')
    .filter({hasText:name}).locator('button.htt-gat');
  const permission = toggle('Cho phép mod tự đổi khóa món');
  const loadout = toggle('Tự khóa món trong các bộ');
  assert.equal(await permission.getAttribute('aria-pressed'), 'false');
  assert.equal(await loadout.getAttribute('aria-pressed'), 'false');
  await activate(loadout);
  assert.deepEqual((await state(page)).locks, [locked], 'Quyền tự khóa vẫn tắt');
  await activate(permission);
  await page.waitForFunction(() => window.buildTestCalls.locks.some(call => call.isLocked));
  await assertLockCalls(page);
  await activate(permission);
  await page.waitForFunction(locked => {
    const ids = game.state.run.nhanVat.lockedItems;
    return ids.length === 1 && ids[0] === locked;
  }, locked);
  await assertLockCalls(page);
}

for (const [id, mobile] of [[V8, false], [BUILD, true]]) {
  test('Lý do khóa món trong kinh mạch game · ' + id, testTimeout(120000), async t => {
    const {page, pageErrors} = await fresh(t, mobile);
    // Ở màn hẹp, nút Cấu hình cài mod nằm ngoài lớp mở đầu.
    if (!mobile) await page.setViewportSize({width:390, height:844});
    await boot(page, [packageFor(id)]);
    await synthetic(page, [id]);
    const other = 'item.thanh_van_kiem_quyet';
    await page.evaluate(other => {
      const [names, get] = __tuTienPatch['core/character/meridians'];
      const K = Object.fromEntries(names.split(',').map((name, i) => [name, get()[i]]));
      const nv = game.state.run.nhanVat, km = nv.kinhMach;
      const before = km.manh.slice();
      for (const p of K.validPlacements(nv, game.env.content, other, [0,1,2,3])) {
        km.manh = [...before, p];
        if (K.computeMeridianEffects(nv, game.env.content).manh.every(piece => piece.thong)) break;
        km.manh = before;
      }
      if (km.manh.length !== 2) throw Error('Không gắn được hai món thử');
      km.loadouts[0].pieces = km.manh.slice();
      nv.lockedItems = [...nv.lockedItems, other];
    }, other);

    const v8Panel = page.locator('.htt-win');
    if (await v8Panel.isVisible()) await page.keyboard.press('f');
    await v8Panel.waitFor({state:'hidden'});
    await button(page, /^Nhân vật/).click();
    await page.locator('button').filter({hasText:/^Kinh mạch · Túi đồ$/}).click();
    if (!mobile) await page.setViewportSize({width:1280, height:900});
    const grid = page.locator('.km-than');
    await grid.waitFor();
    const header = page.locator('.km-tieu-de-hang').filter({has:button(page, 'Mở khóa hết')});
    assert.equal(await button(header, 'Mở khóa hết').getAttribute('aria-pressed'), 'true');
    const banner = page.locator('[data-htt-khoaly]');
    const items = [0, 1].map(index => grid.locator(`[data-manh="${index}"]`).first());
    const measure = () => grid.evaluate(el => {
      const {top, width, height} = el.getBoundingClientRect();
      const scroll = [window.scrollY];
      for (let node = el; node; node = node.parentElement) scroll.push(node.scrollTop);
      return {top, width, height, scroll};
    });
    const before = await measure();
    if (!mobile) {
      for (const item of items) {
        await item.hover();
        // Đợi qua một lượt quét lock-label (700ms) khi con trỏ vẫn ở ô món.
        await page.waitForTimeout(850);
        assert.deepEqual(await measure(), before, 'Rê chuột giữ nguyên vị trí và cuộn của lưới');
        assert.equal(await header.locator(banner).count(), 0, 'Nút mở khóa hết không có banner món');
      }
      await page.mouse.move(0, 0);
      await page.waitForTimeout(850);
      assert.deepEqual(await measure(), before, 'Rời món giữ nguyên vị trí và cuộn của lưới');
    }
    await (mobile ? items[0].tap() : items[0].click());
    const action = page.locator('.hud-hanh-dong').getByRole('button', {name:'Mở khóa', exact:true});
    await action.waitFor();
    await banner.waitFor();
    assert.match(await banner.innerText(), /Bạn hoặc game khóa món này/);
    assert.equal(await header.locator(banner).count(), 0);
    await (mobile ? action.tap() : action.click());
    await banner.waitFor({state:'hidden'});
    assert.deepEqual((await state(page)).locks, [other], 'Mở khóa riêng đúng một món');
    assert.deepEqual(pageErrors, []);
    console.log(id, mobile ? '390 × 844 (touch)' : '1280 × 900 (hover)', JSON.stringify(before));
  });
}

test('Build độc lập trên giao diện 390 × 844', testTimeout(240000), async t => {
  const {page, pageErrors, invalidLocks} = await fresh(t, true);
  await boot(page, [packageFor(BUILD)]);
  console.log('Build mobile · ZIP cài xong, đã vào kiếp thử');
  await synthetic(page, [BUILD], {[BUILD]:{
    kmMauBo:{0:'phai:kiem'}, kmChot:true,
    kmDuDoan:false,
    kmShops:{seed:'__SEED__', ds:{fixture:{ten:'Kệ thử', dv:'linh thạch', of:{[missing]:123}}}},
    kmBuild:{seed:'__SEED__', bo:0, cg:2, mt:'chien', mua:[missing]},
  }});
  await observeNative(page);
  const initial = await state(page);
  const root = await standalone(page);
  assert.deepEqual(await state(page), initial, 'Chỉ mở Build không sửa save');
  await savedPlan(page, root);
  await watchItem(page, root);
  console.log('Build mobile · đã kiểm tra kế hoạch và danh sách canh');
  await manualBuild(page, root, true);
  console.log('Build mobile · đã kiểm tra đổi bộ, đổi hướng và áp / hoàn tác');
  await autoArrange(page, root);
  await autoLock(page, root);
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(invalidLocks, []);
});

if (process.env.BUILD_TEST_FOCUS_LAUNCHER === '1') {
  test('Nút nổi Build trên game chính thức cùng V8 và Checkpoint', testTimeout(150000), async t => {
    const {page, pageErrors} = await fresh(t, true);
    const checkpoint = 'tu_luu_save';
    const packs = [packageFor(V8), packageFor(checkpoint), packageFor(BUILD)];
    await boot(page, packs);
    await synthetic(page, targets);
    const versions = await page.evaluate(ids => Object.fromEntries(
      window.tuTienMods.filter(mod => ids.includes(mod.id)).map(mod => [mod.id, mod.version]),
    ), packs.map(mod => mod.id));
    assert.deepEqual(versions, Object.fromEntries(packs.map(mod => [mod.id, mod.version])));

    const launch = page.locator('#ho_dao_build_open');
    const panel = page.getByRole('dialog', {name:'Hộ Đạo Build', exact:true});
    const v8Button = button(page, 'Hỗ Trợ Tân Thủ');
    const cpButton = button(page, 'Checkpoint');
    const cpPanel = page.getByRole('dialog', {name:'Checkpoint', exact:true});
    const v8Panel = page.locator('.htt-win');
    // V8 có thể tự mở lúc vào kiếp thử lần đầu.
    if (await v8Panel.isVisible()) await page.keyboard.press('f');
    await v8Panel.waitFor({state:'hidden'});
    const peers = async () => {
      await v8Button.waitFor();
      await cpButton.waitFor();
      return [await v8Button.boundingBox(), await cpButton.boundingBox()];
    };
    const before = await launch.boundingBox();
    const neighbors = await peers();
    const separate = (a, b) => a.x + a.width <= b.x || b.x + b.width <= a.x ||
      a.y + a.height <= b.y || b.y + b.height <= a.y;
    assert(neighbors.every(box => separate(before, box)), JSON.stringify({before, neighbors}));
    const baseline = await state(page);

    await launch.tap();
    await panel.waitFor();
    assert.equal(await launch.getAttribute('aria-expanded'), 'true');
    await panel.locator('[data-htt-km-run-best]').waitFor({state:'attached'});
    assert.equal(await cpPanel.isVisible(), false);
    assert.equal(await v8Panel.isVisible(), false);
    await launch.tap();
    await panel.waitFor({state:'hidden'});
    assert.equal(await launch.getAttribute('aria-expanded'), 'false');

    const cdp = await page.context().newCDPSession(page);
    const center = box => ({x:Math.round(box.x + box.width / 2), y:Math.round(box.y + box.height / 2)});
    for (const [type, touchPoints] of [
      ['touchStart', [center(before)]], ['touchMove', [{x:92, y:695}]],
      ['touchMove', [{x:165, y:590}]], ['touchEnd', []],
    ]) await cdp.send('Input.dispatchTouchEvent', {type, touchPoints});
    const moved = await launch.boundingBox();
    assert(moved.x > before.x + 80);
    assert.equal(await panel.isVisible(), false, 'Kéo không mở Build');
    assert.deepEqual(await peers(), neighbors);
    assert.deepEqual(await state(page), baseline);

    await cpButton.tap();
    await cpPanel.waitFor();
    assert.equal(await panel.isVisible(), false);
    await cpButton.tap();
    await cpPanel.waitFor({state:'hidden'});
    await openV8Panel(page);
    await v8Panel.waitFor();
    assert.equal(await panel.isVisible(), false);
    await page.keyboard.press('f');
    await v8Panel.waitFor({state:'hidden'});

    await reload(page, targets);
    await launch.waitFor();
    assert.deepEqual(center(await launch.boundingBox()), center(moved));
    const landscape = {width:690, height:390};
    await page.setViewportSize(landscape);
    await page.waitForFunction(() => {
      const r = document.querySelector('#ho_dao_build_open').getBoundingClientRect();
      return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
    });
    await launch.tap();
    await panel.waitFor();
    await page.keyboard.press('Escape');
    await panel.waitFor({state:'hidden'});
    await page.setViewportSize({width:390, height:844});
    assert.deepEqual(center(await launch.boundingBox()), center(moved));
    assert.deepEqual(await state(page), baseline);
    assert.deepEqual(pageErrors, []);
  });
}

test('V8 độc lập vẫn hiện Tự xếp trên giao diện 390 × 844', testTimeout(180000), async t => {
  const {page, pageErrors, invalidLocks} = await fresh(t, true);
  await boot(page, [packageFor(V8)]);
  await synthetic(page, [V8], {[V8]:{kmMauBo:{0:'phai:kiem'}}});
  await button(page, 'Hỗ Trợ Tân Thủ').tap();
  await v8(page);
  assert.equal(await page.locator('#ho_dao_build_open').count(), 0);
  const root = page.locator('.htt-win .htt-km');
  const samples = root.locator('[data-khung="km_mau"] > .htt-khung-dau');
  await samples.tap();
  assert.equal(await samples.getAttribute('aria-expanded'), 'true');
  await samples.tap();
  assert.equal(await samples.getAttribute('aria-expanded'), 'false');

  const before = await state(page);
  await root.locator('[data-htt-km-run-best]').tap();
  const apply = button(root, '✓ Áp dụng').first(), cancel = button(root, 'Hủy').first();
  await apply.waitFor({timeout:90000});
  const comparison = root.locator('[data-khung="km_xem_bang"]');
  await comparison.locator(':scope > .htt-khung-dau').tap();
  const preview = comparison.locator('[data-htt-km-before-after]');
  assert.match(await preview.innerText(), /Chỉ số Trước → Sau/);
  assert.deepEqual(await state(page), before);
  await cancel.tap();
  await apply.waitFor({state:'hidden'});
  assert.deepEqual(await state(page), before);

  await root.locator('[data-htt-km-run-best]').tap();
  await apply.tap({timeout:90000});
  assert((await state(page)).pieces.length > before.pieces.length);
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(invalidLocks, []);
});

async function chooseEnabled(page, mod, enabled, ids) {
  await openMods(page);
  const toggle = page.getByRole('switch', {name:'Bật ' + mod.name, exact:true});
  assert.equal(await toggle.getAttribute('aria-checked'), String(!enabled));
  await activate(toggle);
  assert.equal(await toggle.getAttribute('aria-checked'), String(enabled));
  await activate(button(page, 'Tải lại').last());
  await life(page);
  await active(page, ids);
}

const preferences = (page, id) => page.evaluate(id => {
  const cfg = JSON.parse(localStorage.getItem('mod:' + id + ':cfg') || '{}');
  return {directions:cfg.kmMauBo, sorting:cfg.kmTuDong, planning:cfg.kmBuildTuDong, lock:cfg.khoaBo};
}, id);

const planFixture = (bo, mt, item) => ({seed:'__SEED__', bo, cg:2, mt, mua:[item]});

async function switchBoard(page, root, number) {
  const boards = await fold(root, 'km_bo');
  await activate(button(boards, 'Đổi sang Bộ ' + number));
  assert.equal((await state(page)).active, number - 1);
}

async function readPlan(root, board) {
  const section = await fold(root, 'km_build');
  const items = await fold(section, 'km_build_mon');
  return items.locator('[data-htt-saved-plan="' + board + '"]');
}

async function applyOnce(page, root) {
  const before = await state(page);
  await root.getByRole('combobox', {name:'Chế độ Tự xếp', exact:true}).selectOption('mau');
  const arrange = button(root, 'Xếp theo mẫu');
  await activate(arrange);
  const panel = arrange.locator('..');
  const apply = button(panel, '✓ Áp dụng');
  const result = panel.getByText(/Không có món nào|Chưa tìm được bố cục|Bộ đang dùng đã xếp như cách này|thử lại khi rảnh|Bấm Xếp theo mẫu để tính lại/);
  await apply.or(result).first().waitFor({timeout:90000});
  assert(await apply.isVisible(), await panel.innerText());
  assert.equal(await page.getByRole('button', {name:'✓ Áp dụng', exact:true}).count(), 1);
  await activate(apply);
  const placements = await page.evaluate(() => window.buildTestCalls.placements);
  assert(placements.length > 0, 'Một lần bấm phải thực sự áp kinh mạch');
  assert.equal(new Set(placements.map(p => JSON.stringify(p))).size, placements.length, 'Không lặp thao tác đặt cùng một mảnh');
  assert.notDeepEqual((await state(page)).pieces, before.pieces);
  const undo = button(root, '↶ Hoàn tác lần xếp trước');
  await activate(undo);
  assert.deepEqual((await state(page)).pieces, before.pieces);
  assert.equal(await undo.count(), 0, 'Đã dùng lần hoàn tác của bộ');
}

async function protectFromCleanup(page) {
  const item = await page.evaluate(({id, controlId}) => {
    const nv = game.state.run.nhanVat;
    const control = game.env.content.items.get(controlId);
    if (!control || !nv.tuiDo[controlId] || !nv.tuiDo[id]) throw Error('Túi thử thiếu món cần giữ hoặc món đối chứng');
    game.shopView = () => ({
      title:'Kệ thử', offering:window.buildTestOffering ? {cap:1000, offered:0} : undefined,
      currency:window.buildTestOffering ? 'cong_hien' : 'linh_thach',
      sells:[id, controlId].map(itemId => ({itemId, count:1, unitPrice:100})),
    });
    return {protected:game.env.content.items.get(id).ten, control:control.ten};
  }, {id:protectedItem, controlId:cleanupControl});
  await openV8Panel(page);
  await button(page, 'Tài vật').dispatchEvent('click');
  await button(page, 'Túi đồ').dispatchEvent('click');
  const cleanup = await fold(page, 'tui_don');
  assert.equal(await cleanup.getByText(item.protected + ' ×1', {exact:true}).count(), 0);
  await cleanup.getByText(item.control + ' ×1', {exact:true}).waitFor().catch(async error => {
    const debug = await page.evaluate(({id, controlId}) => {
      const nv = game.state.run.nhanVat;
      return {realm:nv.canhGioi, board:nv.kinhMach.activeLoadout,
        protectedCount:nv.tuiDo[id], controlCount:nv.tuiDo[controlId],
        holds:__HTT_BAN().hold, discard:__HTT_NEM().giu_lai};
    }, {id:protectedItem, controlId:cleanupControl});
    throw new Error('Món đối chứng không hiện trong đề xuất: ' + await cleanup.innerText() + '\n' + JSON.stringify(debug), {cause:error});
  });
  await button(cleanup, /Bán 1 món đã chọn/).waitFor();
  const {filter, discard} = await page.evaluate(() => ({filter:__HTT_BAN(), discard:__HTT_NEM()}));
  assert(filter.hold.includes(item.protected), 'Bộ lọc bán nhanh giữ món Build');
  assert(!filter.xem.some(row => row.startsWith(item.protected + '×')));
  assert(discard.giu_lai.includes(item.protected + ' (thuộc build)'));
  assert(!discard.se_nem.some(row => row.startsWith(item.protected + ' ×')));
  await page.evaluate(() => { window.buildTestOffering = true; });
  await activate(cleanup.locator(':scope > .htt-khung-dau'));
  await fold(page, 'tui_don');
  await button(cleanup, /Nộp 1 món đã chọn/).waitFor();
  assert.equal(await cleanup.getByText(item.protected + ' ×1', {exact:true}).count(), 0);
}

async function removePlan(t, page, root) {
  const first = await readPlan(root, 0);
  assert.match(await first.innerText(), /còn thiếu 1 món/);
  const watch = await fold(root, 'build_watch');
  await watch.getByText('Thiết Kiếm', {exact:true}).waitFor();
  assert.equal(await watch.getByText('Hồ Bì', {exact:true}).count(), 0);
  await switchBoard(page, root, 2);
  const second = await readPlan(root, 1);
  await second.waitFor();
  await fold(root, 'build_watch');
  await watch.getByText('Hồ Bì', {exact:true}).waitFor();
  assert.equal(await watch.getByText('Thiết Kiếm', {exact:true}).count(), 0);
  if (!focusPersistence) {
    await t.test('V8 giữ món thuộc Build khi dọn, bán, nộp và ném đồ', async () => {
      try { await protectFromCleanup(page); }
      finally {
        const close = button(page, 'Đóng mod');
        if (await close.isVisible()) await activate(close);
      }
    });
  }
  await activate(button(root, 'Xóa build mục tiêu'));
  assert.equal(await second.count(), 0);
  if (!focusPersistence) {
    await switchBoard(page, root, 1);
    await first.waitFor();
    await switchBoard(page, root, 2);
    assert.equal(await second.count(), 0);
  }
  await page.evaluate(() => game.saveNow(game.state.run));
}

async function assertRemovedPlan(root) {
  const section = await fold(root, 'km_build');
  if (await section.locator('[data-khung="km_build_mon"]').count()) await fold(section, 'km_build_mon');
  assert.equal(await section.locator('[data-htt-saved-plan]').count(), 0, 'Không phục hồi build vừa xóa của Bộ 2');
  const watch = await fold(root, 'build_watch');
  await watch.getByText('Hồ Bì', {exact:true}).waitFor();
}

for (const first of [V8, BUILD]) {
  test('Hai mod cùng bật, cài ' + first + ' trước', testTimeout(first === V8 ? 360000 : 240000), async t => {
    const {page, pageErrors, invalidLocks} = await fresh(t);
    const mods = [packageFor(first), packageFor(first === V8 ? BUILD : V8)];
    await boot(page, mods);
    console.log('Cùng bật · đã cài ZIP theo thứ tự ' + mods.map(mod => mod.id).join(', '));
    const regression = first === V8;
    const coexistence = regression ? {
      kmBuild:planFixture(0, 'chien', missing),
      kmBuildBo:{1:planFixture(1, 'bequan', protectedItem)},
      kmChot:true, watchByLoadout:{life:'__LIFE__', boards:{0:['item.thiet_kiem'], 1:[watched]}},
    } : {};
    await synthetic(page, targets, {[V8]:{kmMauBo:{0:'phai:ma_huyet'}}, [BUILD]:{kmMauBo:{0:'phai:kiem'}, ...coexistence}},
      regression ? [protectedItem, cleanupControl] : []);
    await observeNative(page);
    const before = await state(page);
    const oldCfg = await preferences(page, V8);
    await v8(page);
    assert.equal(await page.locator('[data-htt-km-run-best]:visible').count(), 0, 'V8 chuyển quyền Build');
    await activate(button(page, 'Mở Hộ Đạo Build'));
    const root = await standalone(page);
    assert.equal(await page.locator('[data-htt-km-run-best]:visible').count(), 1);
    await templateDirection(root, 'ngu_thu');
    assert.deepEqual(await state(page), before, 'Mở Build và đổi hướng không chạm lưới hoặc khóa');
    assert.deepEqual(await preferences(page, V8), oldCfg);
    assert.equal((await preferences(page, BUILD)).directions[0], 'phai:ngu_thu');
    await assertLockCalls(page);
    if (regression) {
      await templateDirection(root, 'kiem');
      await removePlan(t, page, root);
      console.log('Cùng bật · hai bộ có kế hoạch và món canh riêng, đã xóa kế hoạch Bộ 2');
      if (!focusPersistence) {
        await switchBoard(page, root, 1);
        await applyOnce(page, root);
        console.log('Cùng bật · một lần Áp dụng theo mẫu, hoàn tác thành công');
        await switchBoard(page, root, 2);
        await page.evaluate(() => game.saveNow(game.state.run));
      }
    }

    await reload(page, targets);
    if (regression) {
      const persistedRoot = await standalone(page);
      await assertRemovedPlan(persistedRoot);
      await page.keyboard.press('Escape');
      await persistedRoot.waitFor({state:'hidden'});
      console.log('Cùng bật · F5 giữ món canh và không khôi phục kế hoạch đã xóa');
    }
    assert.equal((await preferences(page, BUILD)).directions[0], regression ? 'phai:kiem' : 'phai:ngu_thu');
    assert.deepEqual(await preferences(page, V8), oldCfg);

    const [disable] = mods;
    const remaining = disable.id === V8 ? BUILD : V8;
    await chooseEnabled(page, disable, false, [remaining]);
    if (remaining === BUILD) {
      const remainingRoot = await standalone(page);
      await assertRemovedPlan(remainingRoot);
      await page.keyboard.press('Escape');
      await remainingRoot.waitFor({state:'hidden'});
      assert.equal(await button(page, 'Hỗ Trợ Tân Thủ').count(), 0);
    } else {
      await v8(page);
      assert.equal(await page.locator('#ho_dao_build_open').count(), 0);
      await page.locator('[data-htt-km-run-best]').waitFor();
    }
    console.log('Cùng bật · mod còn lại hoạt động sau khi tắt ' + disable.id);
    await chooseEnabled(page, disable, true, targets);
    if (regression) {
      await assertRemovedPlan(await standalone(page));
      console.log('Cùng bật · bật lại V8 vẫn giữ món canh và không phục hồi kế hoạch Bộ 2');
    }
    assert.equal((await preferences(page, BUILD)).directions[0], regression ? 'phai:kiem' : 'phai:ngu_thu');
    assert.deepEqual(await preferences(page, V8), oldCfg);
    assert.deepEqual(pageErrors, []);
    assert.deepEqual(invalidLocks, []);
  });
}

// Pick a real catalog drop and a native local hunt menu in a disposable life.
async function prepareSingleHunt(page) {
  return page.evaluate(id => {
    const g = game, run = g.state.run, nv = run.nhanVat;
    const [names, get] = __tuTienPatch['core/content/itemSources'];
    const itemSources = get()[names.split(',').indexOf('itemSources')];
    const sources = itemSources(g.env.content).get(id);
    const ids = new Set(sources
      .filter(row => /^enemy(?:_rare)?$/.test(row.kind))
      .map(row => row.from.match(/enemy\.[a-z0-9_]+/)?.[0]).filter(Boolean));
    if (!ids.size) throw Error('Không tìm được quái rơi món thử');
    nv.canhGioi = 5;
    nv.tieuCanhGioi = 3;
    nv.tuVi = 0;
    const visited = run.daKhamPha.slice();
    const slots = g.readCtx().world.slots;
    for (const {id:slot} of slots.values()) {
      run.viTri = slot;
      if (g.targetHuntBlock()) continue;
      const enemies = g.huntTargets().filter(enemy =>
        ids.has(enemy.id) && !g.env.content.enemies.get(enemy.id)?.overlord &&
        g.huntRisk(enemy.id, false)?.level === 'an_toan');
      if (!enemies.length) continue;
      run.daKhamPha = [...new Set([...visited, slot])];
      return {slot, ids:enemies.map(enemy => enemy.id)};
    }
    throw Error('Không có mục tiêu an toàn trong menu Săn yêu tại chỗ');
  }, watched);
}

if (process.env.BUILD_TEST_FOCUS_HUNT === '1') {
  test('Một lượt săn Hồ Bì khi cả Build và V8 cùng bật', testTimeout(180000), async t => {
    const {page, pageErrors, invalidLocks} = await fresh(t);
    const mods = [packageFor(V8), packageFor(BUILD)];
    const checkpoint = process.env.BUILD_TEST_HUNT_CHECKPOINT === '1' ? require('./build-checkpoint.cjs') : null;
    if (checkpoint) mods.push(packageFor('tu_luu_save'));
    await boot(page, mods);
    console.log('Săn món · các ZIP đã vào kiếp thử trên game ' + version);
    const fixture = await prepareSingleHunt(page);
    await page.evaluate(() => {
      window.buildHuntDispatches = [];
      const original = game.targetedHunt.bind(game);
      game.targetedHunt = (id, ...args) => {
        const state = globalThis[Symbol.for('vktt.build-ownership.v1')];
        const call = {id, owner:state.auto, busy:!!game.targetHuntBlock()};
        window.buildHuntDispatches.push(call);
        return original(id, ...args);
      };
    });
    let checkpointReady = false;
    if (checkpoint) {
      await t.test('Chuẩn bị checkpoint trên kiếp thử', async () => {
        await checkpoint.prepareCheckpoint(page, activate);
        checkpointReady = true;
      });
    }
    const ownership = () => page.evaluate(() => {
      const state = globalThis[Symbol.for('vktt.build-ownership.v1')];
      const cfg = JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg') || '{}');
      return {auto:state.auto, hosts:[...state.hosts.keys()].sort(), v8Auto:cfg.sanDang || 0};
    });
    assert.deepEqual(await ownership(), {auto:null, hosts:[...targets].sort(), v8Auto:0});
    const root = await standalone(page);
    const watch = await fold(root, 'build_watch');
    await watch.getByRole('searchbox', {name:'Tìm món để canh'}).fill(watched);
    const card = watch.locator('.htt-card').filter({has:page.getByText('Hồ Bì', {exact:true})});
    await card.getByText(/có trong menu Săn yêu hiện tại/).first().waitFor();
    assert.deepEqual(await page.evaluate(() => window.buildHuntDispatches), []);
    await activate(button(card, /Tự Săn món này/i));
    await page.waitForFunction(() => window.buildHuntDispatches.length > 0, null, {timeout:25000}).catch(async error => {
      throw new Error('Build chưa gọi săn: ' + await root.getByRole('status').innerText().catch(() => '(chưa báo)'), {cause:error});
    });
    const [first] = await page.evaluate(() => window.buildHuntDispatches);
    assert(fixture.ids.includes(first.id));
    assert.equal(first.owner, BUILD);
    assert.equal(first.busy, false);
    console.log('Săn món · game nhận đúng mục tiêu tại chỗ và chỉ Build giữ quyền', fixture, first);
    const stop = button(root, 'Dừng săn món');
    if (checkpointReady) {
      await t.test('Giữ xác nhận checkpoint qua nhiều nhịp săn', async () => {
        await checkpoint.assertCheckpointHeld(page, activate);
      });
      if (await stop.isVisible()) await stop.dispatchEvent('click');
      await checkpoint.cancelCheckpoint(page, activate);
    } else if (await stop.isVisible()) await activate(stop);
    await page.waitForFunction(() => globalThis[Symbol.for('vktt.build-ownership.v1')].auto === null);
    await page.waitForTimeout(2000);
    const calls = await page.evaluate(() => window.buildHuntDispatches);
    assert.equal(calls.length, 1, JSON.stringify(calls));
    assert(fixture.ids.includes(calls[0].id));
    assert.equal(calls[0].owner, BUILD);
    assert.equal(calls[0].busy, false);
    assert.deepEqual(await ownership(), {auto:null, hosts:[...targets].sort(), v8Auto:0});
    assert.deepEqual(pageErrors, []);
    assert.deepEqual(invalidLocks, []);
    console.log('Săn món · đúng một lần gọi game, quyền thuộc Build và đã được nhả', fixture, calls);
  });
}

// Exercise an ordinary update through Mods with the original release-tag ZIP.
const legacyZip = process.env.BUILD_TEST_LEGACY_V8_ZIP;
if (legacyZip) {
  test('Nâng cấp V8 8.12.12 qua Mods khi Build đã cài', testTimeout(240000), async t => {
    const {page, pageErrors, invalidLocks} = await fresh(t);
    const legacy = packageFor(V8, {zip:legacyZip, version:'8.12.12'});
    const v8Candidate = packageFor(V8);
    await boot(page, [legacy]);
    await synthetic(page, [V8], {[V8]:{kmMauBo:{0:'phai:ma_huyet'}, watch:[watched]}});
    const before = await state(page);
    const beforeCfg = await preferences(page, V8);
    await openMods(page);
    await upload(page, packageFor(BUILD));
    await activate(button(page, 'Tải lại').last());
    await life(page);
    await active(page, targets);
    const panel = await standalone(page);
    await panel.getByText('Cần cập nhật V8', {exact:true}).waitFor();
    assert.equal(await panel.locator('[data-htt-km-run-best]').count(), 0);
    assert.deepEqual(await state(page), before);
    assert.deepEqual(await preferences(page, V8), beforeCfg);
    await page.keyboard.press('Escape');
    await panel.waitFor({state:'hidden'});
    console.log('Nâng cấp · Build chờ thay bản V8 cũ, cấu hình và kinh mạch giữ nguyên');

    await openMods(page);
    await upload(page, v8Candidate, {replace:true});
    await activate(button(page, 'Tải lại').last());
    await life(page);
    await active(page, targets);
    const loadedVersion = await page.evaluate(id => window.tuTienMods.find(mod => mod.id === id)?.version, V8);
    assert.equal(loadedVersion, v8Candidate.version, 'Bản thay thế phải thật sự được nạp sau tải lại');
    const owners = await page.evaluate(() => [...globalThis[Symbol.for('vktt.build-ownership.v1')].hosts.keys()].sort());
    assert.deepEqual(owners, [...targets].sort());
    await v8(page);
    assert.equal(await page.locator('[data-htt-km-run-best]:visible').count(), 0);
    await activate(button(page, 'Mở Hộ Đạo Build'));
    const upgraded = await standalone(page);
    await upgraded.locator('[data-htt-km-run-best]').waitFor();
    await templateDirection(upgraded, 'kiem');
    assert.deepEqual(await state(page), before);
    assert.deepEqual(await preferences(page, V8), beforeCfg);
    assert.deepEqual(await page.evaluate(() =>
      JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg')).watch), [watched]);
    assert.deepEqual(pageErrors, []);
    assert.deepEqual(invalidLocks, []);
    console.log('Nâng cấp · V8 giữ cấu hình và món canh, Build nhận quyền');
  });
}

if (process.env.BUILD_TEST_OBJECTIVES === '1') {
  require('./build-objectives-fixture.cjs')({
    test, testTimeout, targets, V8, BUILD, fresh, boot, packageFor, reload, v8, standalone,
    fold, button, activate, switchBoard, state,
  });
}
