// Mở game web thật bằng hồ sơ trình duyệt mới và một kiếp dùng một lần. Không đọc save hay tài khoản nào của người chơi.
// Cài ZIP một lần rồi chép hồ sơ cho từng ca, nên mỗi ca bắt đầu từ cùng một trạng thái và chạy song song được.
const {cpSync, existsSync, mkdtempSync, readFileSync, rmSync} = require('node:fs');
const {createHash} = require('node:crypto');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {chromium} = require('playwright');
const {gameUrl, manifestField, modId, zipPath} = require('./v8-support.cjs');

const cfgKey = 'mod:' + modId + ':cfg';
const sleep = ms => new Promise(done => setTimeout(done, ms));

async function openProfile(dir, {viewport = {width:1280, height:900}, ...options} = {}) {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const context = await chromium.launchPersistentContext(dir, {locale:'vi-VN', viewport, ...options, ...(executablePath ? {executablePath} : {})});
  await context.route('**/*', r => new URL(r.request().url()).origin === new URL(gameUrl).origin ? r.continue() : r.abort());
  const page = context.pages()[0] || await context.newPage();
  page.setDefaultTimeout(20000);
  page.errors = [];
  page.on('pageerror', error => page.errors.push(error.message));
  return {context, page};
}
const ready = page => page.waitForFunction(id => !!window.game?.state?.run?.nhanVat && window.tuTienMods?.some(m => m.id === id), modId, {timeout:60000});

// Trả về {boot, dispose, sha}. boot() mở một bản chép riêng của hồ sơ đã cài mod.
// Game lấy hạt giống thế giới từ Math.random lúc tạo nhân vật. Giữ một giá trị cố định (0 tới dưới 1) để lần cài nào cũng ra cùng một thế giới, đổi giá trị thì sang thế giới khác.
async function installedGame(file = process.env.V8_TEST_ZIP || zipPath, world = Number(process.env.V8_TEST_WORLD || 0.42)) {
  const buffer = readFileSync(file), root = mkdtempSync(path.join(tmpdir(), 'v8-game-')), base = path.join(root, 'goc');
  const {context, page} = await openProfile(base);
  try {
    await page.addInitScript(value => { Math.random = () => value; }, world);
    await page.goto(gameUrl, {waitUntil:'domcontentloaded', timeout:30000});
    await page.getByRole('button', {name:'Vào game', exact:true}).click();
    await page.getByText('Bỏ qua', {exact:true}).first().click();
    await page.getByText('Cấu hình', {exact:true}).last().dispatchEvent('click');
    const wanted = process.env.V8_TEST_GAME_VERSION || manifestField('game_version');
    if (!(await page.locator('body').innerText()).includes(wanted)) throw new Error('CHƯA KIỂM CHỨNG: game không phải bản ' + wanted);
    await page.getByRole('button', {name:/(?:^|\s)Mods(?:\s|$)/i}).first().click();
    await page.getByRole('button', {name:/Cài mod$/}).click();
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', {name:'Chọn tệp .zip / .js', exact:true}).click();
    await (await chooser).setFiles({name:modId + '.zip', mimeType:'application/zip', buffer});
    const ask = page.getByText('Cài ' + manifestField('name') + '?', {exact:true});
    await ask.waitFor();
    await page.getByRole('button', {name:'Cài', exact:true}).last().click();
    await ask.waitFor({state:'hidden'});
    await page.getByRole('button', {name:'Tải lại', exact:true}).last().click();
    await page.waitForFunction(id => window.tuTienMods?.some(m => m.id === id), modId);
    const skip = page.getByText('Bỏ qua', {exact:true}).first(), start = page.getByRole('button', {name:'Khởi đầu', exact:true});
    await skip.or(start).first().waitFor();
    if (await skip.isVisible()) await skip.click();
    await start.click();
    await ready(page);
    await sleep(1500);
    await page.evaluate(() => game.saveNow(game.state.run));
    await sleep(500);
  } finally { await context.close(); }
  let n = 0;
  return {
    sha:createHash('sha256').update(buffer).digest('hex'),
    dispose:() => rmSync(root, {recursive:true, force:true}),
    async boot(options, cfg) {
      const dir = path.join(root, 'ca-' + (++n));
      cpSync(base, dir, {recursive:true});
      const opened = await openProfile(dir, options);
      if (cfg) await opened.page.addInitScript(({key, cfg}) => {
        localStorage.setItem(key, JSON.stringify({...JSON.parse(localStorage.getItem(key) || '{}'), ...cfg}));
      }, {key:cfgKey, cfg});
      await opened.page.goto(gameUrl, {waitUntil:'domcontentloaded'});
      await ready(opened.page);
      return {...opened, async close() { await opened.context.close(); if (existsSync(dir)) rmSync(dir, {recursive:true, force:true}); }};
    },
  };
}

async function reload(page) { await page.reload({waitUntil:'domcontentloaded'}); await ready(page); }

// Dựng nhân vật rồi nạp lại trang. cfg được ghi trước khi mod đọc cấu hình.
// bag: id trong túi. grid: id gắn vào Bộ 1. open:false giữ nguyên các ô chưa thông, open:'canh_gioi' chỉ thông các ô của cảnh giới đó như game.
// color: hệ của mọi ô, trừ voSac ô đầu là vô sắc. path, stats: đạo cơ và chỉ số ghi thẳng. explored: số nơi gần nhất coi như đã đi qua.
async function setCharacter(page, character) {
  await page.evaluate(async ({c, key}) => {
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
    const seed = run.seed + '|' + run.namBatDau;
    // khoaMod: bỏ danh sách khóa của nhân vật ngẫu nhiên lúc cài, vì món đó có thể trùng món của ca thử.
    const cfg = JSON.parse(JSON.stringify({...JSON.parse(localStorage.getItem(key) || '{}'), khoaMod:null, ...c.cfg}).replaceAll('__SEED__', seed));
    sessionStorage.setItem('v8-test-cfg', JSON.stringify(cfg));
    const error = await game.importSave(await game.exportSave());
    if (error) throw Error(String(error));
    // Nạp save có thể mở lại ô theo cảnh giới, nên trạng thái ô bị chặn phải đặt sau cùng.
    if (c.blocked) game.state.run.nhanVat.kinhMach.trangThai.fill('tac');
    await game.saveNow(game.state.run);
  }, {c:character, key:cfgKey});
  await page.addInitScript(key => {
    const cfg = sessionStorage.getItem('v8-test-cfg');
    if (cfg) { localStorage.setItem(key, cfg); sessionStorage.removeItem('v8-test-cfg'); }
  }, cfgKey);
  await reload(page);
  if (character.blocked) await page.evaluate(() => { game.state.run.nhanVat.kinhMach.trangThai.fill('tac'); });
}

const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => setTimeout(() => requestAnimationFrame(() => done()), 0))));

module.exports = {cfgKey, installedGame, reload, setCharacter, settle, sleep};
