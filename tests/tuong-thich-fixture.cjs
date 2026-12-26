// Cài nhiều mod đang phát hành vào cùng một hồ sơ trình duyệt mới, rồi chép hồ sơ cho từng ca. Không đọc save hay tài khoản của người chơi.
const {cpSync, mkdtempSync, readFileSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {chromium} = require('playwright');
const {gameUrl} = require('./v8-support.cjs');

const goc = path.join(__dirname, '..');
const field = (id, name) => readFileSync(path.join(goc, 'mods', id, 'mod.yaml'), 'utf8').match(new RegExp(`^${name}:[ \\t]*([^\\r\\n]+)$`, 'm'))[1].trim().replace(/^["']|["']$/g, '');
const V8 = 'ho_tro_tan_thu_tm_v8', KHO = 'kho_di_bao', LUU = 'tu_luu_save', HE = 'he_thong_ho_dao', CHI_SO = 'chinh_chi_so_nhan_vat';
const THU_HOACH = 'dieu_chinh_thu_hoach', BOSS = 'chinh_boss_di_bao', MA_TU = 'ma_tu_chi_nam';
// TT_ZIP_<id> đổi tệp cài cho một mod, dùng khi so bản đã phát hành với bản đang sửa.
const zipCua = id => process.env['TT_ZIP_' + id] || path.join(goc, 'dist', id + '.zip');

async function openProfile(dir) {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const context = await chromium.launchPersistentContext(dir, {locale:'vi-VN', viewport:{width:1280, height:900}, ...(executablePath ? {executablePath} : {})});
  await context.route('**/*', r => new URL(r.request().url()).origin === new URL(gameUrl).origin ? r.continue() : r.abort());
  const page = context.pages()[0] || await context.newPage();
  page.setDefaultTimeout(25000);
  page.errors = []; page.canhBao = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && /mod|patch/i.test(m.text())) page.canhBao.push(m.text().slice(0, 300)); });
  return {context, page};
}

const ready = (page, ids) => page.waitForFunction(ids => window.tuTien?.phase === 'ready' && !!window.game?.state && ids.every(id => window.tuTienMods?.some(m => m.id === id)), ids, {timeout:90000});
const inLife = page => page.waitForFunction(() => !!window.game?.state?.run?.nhanVat, null, {timeout:60000});

// ids: mod cài theo đúng thứ tự nạp. Trả về {boot, dispose}; boot() mở bản chép riêng đã ở trong kiếp 1.
// chuanBi(page) chạy một lần sau khi vào kiếp, trước khi chép, để các ca có cùng trạng thái đầu.
async function caiNhieuMod(ids, chuanBi) {
  const root = mkdtempSync(path.join(tmpdir(), 'tuong-thich-')), base = path.join(root, 'goc');
  const {context, page} = await openProfile(base);
  const nut = name => page.getByRole('button', {name, exact:true});
  try {
    await page.addInitScript(() => { Math.random = () => 0.42; });
    await page.goto(gameUrl, {waitUntil:'domcontentloaded', timeout:60000});
    await nut('Vào game').click();
    await page.getByText('Bỏ qua', {exact:true}).first().click();
    await page.getByText('Cấu hình', {exact:true}).last().dispatchEvent('click');
    await page.getByRole('button', {name:/(?:^|\s)Mods(?:\s|$)/i}).first().click();
    for (const id of ids) {
      const ten = field(id, 'name');
      await page.getByRole('button', {name:/Cài mod$/}).click();
      const chooser = page.waitForEvent('filechooser');
      await nut('Chọn tệp .zip / .js').click();
      await (await chooser).setFiles({name:id + '.zip', mimeType:'application/zip', buffer:readFileSync(zipCua(id))});
      const ask = page.getByText('Cài ' + ten + '?', {exact:true});
      await ask.waitFor(); await nut('Cài').last().click(); await ask.waitFor({state:'hidden'});
    }
    if (ids.length) { await nut('Tải lại').last().click(); }
    else await page.reload({waitUntil:'domcontentloaded'});
    await ready(page, ids);
    const skip = page.getByText('Bỏ qua', {exact:true}).first(), start = nut('Khởi đầu');
    await skip.or(start).first().waitFor();
    if (await skip.isVisible()) await skip.click();
    const terms = page.getByRole('checkbox', {name:/Tôi đồng ý với/});
    if (await terms.isVisible()) await terms.check();
    await start.click(); await inLife(page);
    await page.waitForTimeout(1500);
    if (chuanBi) await chuanBi(page);
    await page.evaluate(() => game.saveNow(game.state.run));
    await page.waitForTimeout(500);
  } finally { await context.close(); }
  let n = 0;
  return {
    ids, dispose:() => rmSync(root, {recursive:true, force:true}),
    async boot() {
      const dir = path.join(root, 'ca-' + (++n));
      cpSync(base, dir, {recursive:true});
      const opened = await openProfile(dir);
      await opened.page.goto(gameUrl, {waitUntil:'domcontentloaded'});
      await ready(opened.page, ids); await inLife(opened.page);
      return {...opened, async close() { await opened.context.close(); rmSync(dir, {recursive:true, force:true}); }};
    },
  };
}

// Bật hoặc tắt mod trong đúng bản ghi mà màn Mods của game dùng, rồi tải lại trang.
async function batTat(page, doi, con) {
  await page.evaluate(doi => {
    const k = 'tu-tien:mods', o = JSON.parse(localStorage.getItem(k)); Object.assign(o.enabled, doi); localStorage.setItem(k, JSON.stringify(o));
  }, doi);
  await page.reload({waitUntil:'domcontentloaded'}); await ready(page, con); await inLife(page);
}

module.exports = {BOSS, CHI_SO, HE, KHO, LUU, MA_TU, THU_HOACH, V8, batTat, caiNhieuMod, field, inLife, openProfile, ready};
