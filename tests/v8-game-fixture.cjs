// Mở game web thật bằng hồ sơ trình duyệt mới và một kiếp dùng một lần. Không đọc save hay tài khoản nào của người chơi.
// Cài ZIP một lần rồi chép hồ sơ cho từng ca, nên mỗi ca bắt đầu từ cùng một trạng thái và chạy song song được.
const {cpSync, existsSync, mkdtempSync, readFileSync, rmSync} = require('node:fs');
const {createHash} = require('node:crypto');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {chromium} = require('playwright');
const {gameUrl, manifestField, modId, zipPath} = require('./v8-support.cjs');

const {routeGame} = require('./game-http.cjs');

const cfgKey = 'mod:' + modId + ':cfg';
const sleep = ms => new Promise(done => setTimeout(done, ms));
const navigationOptions = {waitUntil:'domcontentloaded', timeout:60000};
const lifeIdentity = page => page.evaluate(() => {
  const {seed, namBatDau, kiep} = game.state.run;
  return JSON.stringify([seed, namBatDau, kiep]);
});

async function navigate(page, load) {
  const response = await load(navigationOptions);
  if (!response?.ok() || new URL(page.url()).origin !== new URL(gameUrl).origin) {
    throw new Error('Không tải được game thử: HTTP ' + (response?.status() ?? 'không có phản hồi') + ' · ' + page.url());
  }
}

async function openProfile(dir, {viewport = {width:1280, height:900}, ...options} = {}, browser = chromium) {
  const executablePath = browser === chromium && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const context = await browser.launchPersistentContext(dir, {locale:'vi-VN', viewport, serviceWorkers:'block', ...options, ...(executablePath ? {executablePath} : {})});
  await routeGame(context, {useProxy:process.env.BUILD_TEST_USE_HTTPS_PROXY === '1'});
  const page = context.pages()[0] || await context.newPage();
  page.setDefaultTimeout(20000);
  page.errors = [];
  page.on('pageerror', error => page.errors.push(error.message));
  return {context, page};
}
async function ready(page) {
  try {
    await page.waitForFunction(id => !!window.game?.state?.run?.nhanVat && window.tuTienMods?.some(m => m.id === id), modId, {timeout:60000});
  } catch (error) {
    const state = await page.evaluate(id => ({
      game:!!window.game, run:!!window.game?.state?.run?.nhanVat,
      installed:window.tuTienMods?.some(m => m.id === id) ?? false,
      buttons:[...document.querySelectorAll('button')].slice(0, 8).map(b => b.textContent.trim().slice(0, 45)),
      text:document.body?.innerText.slice(0, 180),
    }), modId).catch(() => null);
    throw new Error('Game thử chưa sẵn sàng: ' + JSON.stringify({state, errors:page.errors}), {cause:error});
  }
}

async function startCampaign(page, setup = node => node.click()) {
  const skip = page.getByText('Bỏ qua', {exact:true}).first(), start = page.getByRole('button', {name:'Khởi đầu', exact:true});
  await skip.or(start).first().waitFor({timeout:60000});
  if (await skip.isVisible()) await setup(skip);
  await start.waitFor();
  const consent = page.getByRole('checkbox', {name:/Tôi đồng ý/});
  if (await consent.isVisible()) await consent.check();
  await setup(start);
  await ready(page);
}

async function installZip(page, buffer, cfg, world) {
  // Game lấy hạt giống thế giới từ Math.random. V8_TEST_WORLD (0 tới dưới 1) đổi sang thế giới khác.
  await page.addInitScript(({key, cfg, world, origin}) => {
    if (location.origin !== origin) return;
    if (cfg && !sessionStorage.getItem('v8-fixture-configured')) {
      // Cấu hình thử ở định dạng V8 hiện tại, sau bước xóa cài đặt đời cũ.
      localStorage.setItem(key.replace(/cfg$/, 'xoa6'), '1');
      localStorage.setItem(key, JSON.stringify({...JSON.parse(localStorage.getItem(key) || '{}'), ...cfg}));
      sessionStorage.setItem('v8-fixture-configured', '1');
    }
    Math.random = () => world;
  }, {key:cfgKey, cfg, world, origin:new URL(gameUrl).origin});
  await navigate(page, options => page.goto(gameUrl, options));
  const setup = cfg ? node => node.dispatchEvent('click') : node => node.click();
  await setup(page.getByRole('button', {name:'Vào game', exact:true}));
  await setup(page.getByText('Bỏ qua', {exact:true}).first());
  await page.getByText('Cấu hình', {exact:true}).last().dispatchEvent('click');
  const wanted = process.env.V8_TEST_GAME_VERSION || manifestField('game_version');
  const gameText = await page.locator('body').innerText();
  const gameVersion = gameText.match(/Phiên bản (\d+\.\d+\.\d+[a-z]*)/i)?.[1];
  if (gameVersion !== wanted) throw new Error('CHƯA KIỂM CHỨNG: game bản ' + (gameVersion ?? 'không rõ') + ', cần ' + wanted);
  await setup(page.getByRole('button', {name:/(?:^|\s)Mods(?:\s|$)/i}).first());
  await setup(page.getByRole('button', {name:/Cài mod$/}));
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', {name:'Chọn tệp .zip / .js', exact:true}).click({force:!!cfg});
  await (await chooser).setFiles({name:modId + '.zip', mimeType:'application/zip', buffer});
  const ask = page.getByText('Cài ' + manifestField('name') + '?', {exact:true});
  await ask.waitFor();
  await setup(page.getByRole('button', {name:'Cài', exact:true}).last());
  await ask.waitFor({state:'hidden'});
  await setup(page.getByRole('button', {name:'Tải lại', exact:true}).last());
  await page.waitForFunction(id => window.tuTienMods?.some(m => m.id === id), modId, {timeout:60000});
  return gameVersion;
}

// Trả về {boot, dispose, sha}. Mặc định sao chép hồ sơ đã cài ZIP.
// Với character, cài ZIP trong từng hồ sơ rồi tạo kiếp ngay ở viewport của ca.
async function installedGame(file = process.env.V8_TEST_ZIP || zipPath, {browser = chromium, profile, character, world = Number(process.env.V8_TEST_WORLD || 0.42)} = {}) {
  const buffer = readFileSync(file), root = mkdtempSync(path.join(tmpdir(), 'v8-game-')), base = path.join(root, 'goc');
  let savedLife, baseVersion;
  if (!character) {
    try {
      const {context, page} = await openProfile(base, profile, browser);
      try {
        baseVersion = await installZip(page, buffer, undefined, world);
        await startCampaign(page);
        await sleep(1500);
        savedLife = await lifeIdentity(page);
        await page.evaluate(() => game.saveNow(game.state.run));
        await sleep(500);
      } finally { await context.close(); }
    } catch (error) {
      rmSync(root, {recursive:true, force:true});
      throw error;
    }
  }
  let n = 0;
  return {
    sha:createHash('sha256').update(buffer).digest('hex'),
    dispose:() => rmSync(root, {recursive:true, force:true}),
    async boot(options, cfg) {
      const dir = path.join(root, 'ca-' + (++n));
      if (!character) cpSync(base, dir, {recursive:true});
      const opened = await openProfile(dir, {...profile, ...options}, browser);
      const close = async () => { await opened.context.close(); if (existsSync(dir)) rmSync(dir, {recursive:true, force:true}); };
      try {
        if (character) {
          const gameVersion = await installZip(opened.page, buffer, {...character.cfg, ...cfg}, world);
          await startCampaign(opened.page, node => node.dispatchEvent('click'));
          await setCharacter(opened.page, character, {refresh:false});
          return {...opened, close, gameVersion};
        } else {
          if (cfg) await opened.page.addInitScript(({key, cfg, origin}) => {
            if (location.origin === origin) localStorage.setItem(key, JSON.stringify({...JSON.parse(localStorage.getItem(key) || '{}'), ...cfg}));
          }, {key:cfgKey, cfg, origin:new URL(gameUrl).origin});
          await navigate(opened.page, options => opened.page.goto(gameUrl, options));
          await ready(opened.page);
          // Trình duyệt đã nạp kiếp đã lưu trước khi ca thử thay đổi nhân vật.
          if (await lifeIdentity(opened.page) !== savedLife) throw new Error('Hồ sơ sao chép không nạp đúng kiếp thử');
        }
        return {...opened, close, gameVersion:baseVersion};
      } catch (error) {
        await close();
        throw error;
      }
    },
  };
}

async function reload(page) {
  await navigate(page, options => page.reload(options));
  await ready(page);
}

// Dựng nhân vật rồi nạp lại trang. cfg được ghi trước khi mod đọc cấu hình.
// bag: id trong túi. grid: id gắn vào Bộ 1. open:false giữ nguyên các ô chưa thông, open:'canh_gioi' chỉ thông các ô của cảnh giới đó như game.
// color: hệ của mọi ô, trừ voSac ô đầu là vô sắc. path, stats: đạo cơ và chỉ số ghi thẳng. explored: số nơi gần nhất coi như đã đi qua.
async function setCharacter(page, character, {refresh = true} = {}) {
  await page.evaluate(async ({c, key, refresh}) => {
    const [names, get] = __tuTienPatch['core/character/kinh_mach'], fns = get();
    const K = Object.fromEntries(names.split(',').map((n, i) => [n, fns[i]]));
    const run = game.state.run, nv = run.nhanVat, content = game.env.content;
    Object.assign(nv, {canhGioi:c.realm ?? 2, tieuCanhGioi:3, theChat:c.body || 'the_chat.kiem_cot', linhCan:{pham:'thien', he:c.elements || ['kim']}});
    const km = nv.kinhMach = K.taoKinhMach(content.theChat.get(nv.theChat), nv.linhCan,
      {int:() => 42, pick:a => a[0], shuffle:a => a}, content.linhCan.get('linh_can.thien'));
    if (c.open === 'canh_gioi') km.trangThai = K.khuonCua(content, nv).vung.map(z => z >= 0 && z <= nv.canhGioi ? 'thong' : 'an');
    else if (c.open !== false) km.trangThai.fill('thong');
    if (c.color) { let n = c.voSac || 0; km.mau = km.mau.map((m, i) => km.trangThai[i] !== 'thong' ? m : n-- > 0 ? 'vo_sac' : c.color); }
    if (c.colors) km.mau = c.colors;
    if (c.path) { nv.path = c.path; delete nv.pathShift; delete nv.kieuTuSi; }
    Object.assign(nv.chiSo, c.stats);
    nv.tuiDo = Object.fromEntries([...c.bag || [], ...c.grid || []].map(id => [id, 1]));
    km.daLinhNgo = c.learned || Object.keys(nv.tuiDo);
    nv.lockedItems = c.locked || [];
    km.manh = [];
    for (const id of c.grid || []) for (const p of K.validPlacements(nv, content, id, [0, 1, 2, 3])) {
      km.manh.push(p);
      if (K.tinhKinhMach(nv, content).manh.every(m => m.thong)) break;
      km.manh.pop();
    }
    if (km.manh.length !== (c.grid || []).length) throw Error('Không dựng được lưới thử');
    km.loadouts = [{pieces:km.manh.slice(), used:true}, {pieces:[], used:true}];
    km.activeLoadout = 0;
    if (c.stones !== undefined) nv.linhThach = c.stones;
    if (c.explored) {
      const slots = game.readCtx().world.slots;
      const near = [...(slots.values ? slots.values() : slots)].map(s => { try { return [s.id, game.travelYears(s.id)]; } catch { return [s.id, null]; } });
      run.daKhamPha = [...new Set([...run.daKhamPha, ...near.filter(x => x[1] != null).sort((a, b) => a[1] - b[1]).slice(0, c.explored).map(x => x[0])])];
    }
    if (refresh) {
      const seed = run.seed + '|' + run.namBatDau;
      // khoaMod: bỏ danh sách khóa lúc cài, vì món đó có thể trùng món của ca thử.
      const cfg = JSON.parse(JSON.stringify({...JSON.parse(localStorage.getItem(key) || '{}'), khoaMod:null, ...c.cfg}).replaceAll('__SEED__', seed));
      sessionStorage.setItem('v8-test-cfg', JSON.stringify(cfg));
    }
    const error = await game.importSave(await game.exportSave());
    if (error) throw Error(String(error));
    // Nạp save có thể mở lại ô theo cảnh giới, nên trạng thái ô bị chặn phải đặt sau cùng.
    if (c.blocked) game.state.run.nhanVat.kinhMach.trangThai.fill('tac');
    await game.saveNow(game.state.run);
  }, {c:character, key:cfgKey, refresh});
  if (!refresh) return;
  await page.addInitScript(key => {
    const cfg = sessionStorage.getItem('v8-test-cfg');
    if (cfg) { localStorage.setItem(key, cfg); sessionStorage.removeItem('v8-test-cfg'); }
  }, cfgKey);
  await reload(page);
  if (character.blocked) await page.evaluate(() => { game.state.run.nhanVat.kinhMach.trangThai.fill('tac'); });
}

const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => setTimeout(() => requestAnimationFrame(() => done()), 0))));

const saveWrites = page => page.evaluate(() => window.v8KmSaveWrites);
const observeSave = page => page.evaluate(() => {
  const saveNow = game.saveNow;
  window.v8KmSaveWrites = 0;
  function observed(...args) {
    window.v8KmSaveWrites++;
    return saveNow.apply(this, args);
  }
  game.saveNow = observed;
  if (game.saveNow !== observed) throw Error('Không theo dõi được lời gọi saveNow');
});

module.exports = {cfgKey, installedGame, observeSave, reload, saveWrites, setCharacter, settle, sleep};
