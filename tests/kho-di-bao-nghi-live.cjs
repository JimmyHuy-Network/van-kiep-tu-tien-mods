// node --test tests/kho-di-bao-nghi-live.cjs   (TT_ZIP_kho_di_bao=... để thử một ZIP khác)
// Game web thật, nhưng trả bảng dấu /mod/patchable.json đã sửa để giả làm một bản game đổi hàm mà mod cần.
// Hồ sơ mới, save dùng một lần. Không đọc save của người chơi.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {gameUrl} = require('./v8-support.cjs');
const {KHO, caiNhieuMod, inLife, ready} = require('./tuong-thich-fixture.cjs');

const dan = 'item.kho_di_bao_bat_diet', tenDan = 'Túc Kiếp Quy Nguyên Đan';
const nut = (page, name) => page.getByRole('button', {name, exact:true});

// Kiếp 2, Luyện Khí, còn viên đan trong túi.
async function mangDan(page) {
  await page.evaluate(() => game.dev(ctx => {
    Object.assign(ctx.run.nhanVat.chiSo, {than_thuc:41, ngo_tinh:59, khi_van:20, than_phap:92, can_cot:37});
    ctx.run.ketThuc = {lyDo:'het_tho', nam:ctx.run.nam}; ctx.run.active = undefined; ctx.run.tran = undefined;
  }));
  const ben = page.getByRole('dialog', {name:'Bến Vong Xuyên', exact:true}), vaoBen = page.locator('button.mo-dau-nut-ben');
  const cuoiKiep = nut(page, 'Luân hồi').filter({visible:true}).first();
  await cuoiKiep.or(vaoBen).first().waitFor();
  if (!await vaoBen.isVisible()) await cuoiKiep.click();
  await vaoBen.waitFor({state:'attached'});
  if (!await vaoBen.isEnabled()) await page.locator('.mo-dau-chan button', {hasText:'Bỏ qua'}).dispatchEvent('click');
  await vaoBen.click();
  await ben.locator('.ben-bao-luc').getByRole('button', {name:tenDan, exact:true}).waitFor();
  await ben.getByRole('button', {name:'Rời bến', exact:true}).click();
  await page.locator('button.mo-dau-nut').filter({hasText:'Luân hồi'}).first().click();
  await page.waitForFunction(() => game.state.run?.kiep === 2 && !game.state.run.ketThuc, null, {timeout:40000});
  await page.locator('.mo-dau.chuyen').waitFor({state:'hidden', timeout:15000}).catch(() => {});
  await page.evaluate(() => game.act(c => { c.run.nhanVat.canhGioi = 1; return 'khong_tick'; }));
  assert.equal(await page.evaluate(id => game.state.run.nhanVat.tuiDo[id], dan), 1);
}

const xem = page => page.evaluate(id => ({
  dan:game.state.run.nhanVat.tuiDo[id], chiSo:game.state.run.nhanVat.chiSo, thach:game.state.run.nhanVat.linhThach,
  chan:tuTien.core['kernel/effects'].itemUseBlockReason(game.state.run.nhanVat, tuTien.content.items.get(id), game.state.run.flags, tuTien.content),
}), dan);
async function taiLai(page) {
  await page.reload({waitUntil:'domcontentloaded'});
  // Mod nghỉ mà không khai viên đan thì game dừng ở hộp "Thiếu mod" và chờ này sẽ hết giờ.
  await ready(page, [KHO]); await inLife(page);
}

let bo;
before(async () => { bo = await caiNhieuMod([KHO], mangDan); }, {timeout:120000});
after(() => bo?.dispose());

describe('Bản game đổi hàm mà Kho Dị Bảo cần', {concurrency:3}, () => { for (const [ten, sua, loiNhan] of [
  ['Game sửa createRun', files => { files['core/kernel/run'].createRun.hash = '00000000'; }, /Kho Dị Bảo tạm nghỉ: bản game này khác bản mod đã kiểm.*Viên đan trong túi vẫn được giữ/],
  ['Game sửa useItem và bỏ relicPool', files => { files['core/kernel/effects'].useItem.hash = '00000000'; delete files['core/progress/relicCarry'].relicPool; }, /Kho Dị Bảo tạm nghỉ: bản game này khác bản mod đã kiểm.*Viên đan trong túi vẫn được giữ/],
  ['Không đọc được bảng dấu', null, /Kho Dị Bảo tạm nghỉ: chưa kiểm được bản game này/],
]) test(ten + ': mod nghỉ, viên đan còn trong túi và không uống mất; bảng dấu khớp lại thì uống được', {timeout:120000}, async () => {
  const {page, context, close} = await bo.boot();
  try {
    assert.equal((await xem(page)).chan, undefined, 'bản game hiện tại thì mod đang chạy');
    // Service worker của game tự trả bảng dấu; bỏ qua nó để route bên dưới thấy được yêu cầu.
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable'); await cdp.send('Network.setBypassServiceWorker', {bypass:true});
    const bang = await page.evaluate(() => fetch('/mod/patchable.json').then(r => r.json()));
    sua?.(bang.files);
    const url = new URL('/mod/patchable.json', gameUrl).href;
    await page.route(url, route => sua ? route.fulfill({json:bang}) : route.abort());
    await taiLai(page);
    await page.getByText(loiNhan).first().waitFor({timeout:20000});
    const nghi = await xem(page);
    assert.equal(nghi.dan, 1); assert.match(nghi.chan, /tạm nghỉ/);
    // Uống thẳng qua game: có thể trả câu từ chối hoặc ném lỗi thường, nhưng viên đan và chỉ số giữ nguyên.
    await page.evaluate(id => { try { game.useItem(id); } catch { /* game từ chối */ } }, dan);
    await page.evaluate(() => game.act(c => { c.run.nhanVat.linhThach += 1; return 'khong_tick'; }));
    await page.evaluate(() => game.saveNow(game.state.run)); await page.waitForTimeout(400);
    await taiLai(page);
    assert.deepEqual(await xem(page), {...nghi, thach:nghi.thach + 1});
    assert.equal(await page.evaluate(id => tuTien.mods.find(m => m.id === id).disabled ?? false, KHO), false, 'nghỉ chứ không phải bị game tắt vì lỗi');

    await page.unroute(url);
    await taiLai(page);
    await page.waitForFunction(id => !tuTien.core['kernel/effects'].itemUseBlockReason(game.state.run.nhanVat, tuTien.content.items.get(id), game.state.run.flags, tuTien.content), dan);
    await page.evaluate(id => game.useItem(id), dan);
    const xong = await xem(page);
    assert.equal(xong.dan, undefined); assert.equal(xong.chiSo.ngo_tinh, 59); assert.equal(xong.chiSo.than_phap, 92);
    assert.deepEqual(page.errors, []);
  } finally { await close(); }
}); });
