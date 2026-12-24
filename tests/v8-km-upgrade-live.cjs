// V8_KM_BASELINE_ZIP=/path/to/main.zip V8_TEST_ZIP=/path/to/candidate.zip node --test tests/v8-km-upgrade-live.cjs
// Cài đè ZIP trong cùng hồ sơ Chromium mới để thử cuộn đã lưu của V8 8.12.12.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const {cfgKey, installedGame, observeSave, saveWrites} = require('./v8-game-fixture.cjs');
const {manifestField, modId, zipPath} = require('./v8-support.cjs');

const owned = require('../data/build-mauV2.json').tran.kiem[2].mon.slice(0,5).map(([id]) => id);
const fixture = {
  bag:owned, grid:['item.thuong_lan_kiem'], locked:[owned[1]], explored:30, stones:5000,
  cfg:{
    daChao:manifestField('version'), nhom:'tl', sub:{g_tl:'km'}, kmMauBo:{0:'phai:kiem'},
    kmTuDong:false, kmBuildTuDong:false, khoaBo:false, khoaBuild:false, mauRepo:false, tuDongBo:false,
  },
};
const config = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), cfgKey);
const save = page => page.evaluate(() => {
  const {seed, kiep, nam, nhanVat} = game.state.run;
  const {kinhMach, tuiDo, lockedItems} = nhanVat;
  return {seed, kiep, nam, kinhMach, tuiDo, lockedItems};
});
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

async function replaceZip(page, buffer) {
  await page.keyboard.press('o');
  await page.getByRole('button', {name:/(?:^|\s)Mods(?:\s|$)/i}).first().dispatchEvent('click');
  await page.getByRole('button', {name:/Cài mod$/}).dispatchEvent('click');
  const choosing = page.waitForEvent('filechooser');
  await page.getByRole('button', {name:'Chọn tệp .zip / .js', exact:true}).click({force:true});
  await (await choosing).setFiles({name:modId + '.zip', mimeType:'application/zip', buffer});
  const confirm = page.getByRole('button', {name:/^(?:Cài|Cài đè|Thay thế|Ghi đè|Cập nhật)$/i}).last();
  await confirm.waitFor();
  await confirm.dispatchEvent('click');
  const restart = page.getByRole('button', {name:'Tải lại', exact:true}).last();
  await restart.waitFor();
  await Promise.all([
    page.waitForEvent('domcontentloaded', {timeout:60000}),
    restart.dispatchEvent('click'),
  ]);
  await page.waitForFunction(id => window.game?.state?.run?.nhanVat &&
    window.tuTienMods?.some(mod => mod.id === id), modId, {timeout:60000});
}

test('Cài đè V8: giữ cấu hình, bộ đồ và chặn cuộn cũ tại giới hạn mới', {timeout:420000}, async () => {
  assert(process.env.V8_KM_BASELINE_ZIP, 'Cần ZIP 8.12.12 từ main');
  const next = readFileSync(process.env.V8_TEST_ZIP || zipPath);
  const installed = await installedGame(process.env.V8_KM_BASELINE_ZIP, {character:fixture});
  assert.notEqual(installed.sha, sha(next), 'Cần hai ZIP khác nhau');
  let close;
  try {
    const opened = await installed.boot({viewport:{width:390,height:844}, hasTouch:true, isMobile:true, reducedMotion:'reduce'});
    const {page, gameVersion} = opened;
    close = opened.close;
    console.log({gameVersion, modVersion:manifestField('version'), beforeZip:installed.sha, afterZip:sha(next)});
    const fab = page.locator('.htt-fab');
    const panel = page.locator('.htt-win');
    const pane = panel.locator('.htt-body');
    const overview = panel.locator('[data-htt-km-overview]');
    const expand = key => pane.locator('[data-khung="' + key + '"] > .htt-khung-dau');
    await fab.press('Enter');
    await panel.getByRole('combobox', {name:'Chế độ Tự xếp'}).waitFor();
    assert.equal(await overview.count(), 0, 'Đang chạy giao diện ZIP cũ');
    await expand('km_tc').press('Enter');
    await pane.locator('[data-khung="km_tc"]').getByRole('button', {name:'Đột phá', exact:true}).press('Enter');
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).kmMuc === 'dotpha', cfgKey);
    await expand('km_mau').press('Enter');
    const oldDeep = await pane.evaluate(el => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop;
    });
    assert(oldDeep > 600, 'Đã đọc sâu trong danh sách dài của bản cũ');

    await panel.getByRole('button', {name:'Đóng mod', exact:true}).press('Enter');
    await panel.waitFor({state:'hidden'});
    const before = await config(page);
    const savedOffset = before.cuon['tl/km'];
    assert(Math.abs(savedOffset - oldDeep) <= 1, 'Bản cũ đã lưu vị trí đọc thực tế');
    const originalSave = await save(page);
    const preferences = ({nhom,sub,kmMuc,kmMauBo,kmBoHuong,kmTuDong,kmBuildTuDong}) =>
      ({nhom,section:sub.g_tl,kmMuc,kmMauBo,kmBoHuong,kmTuDong,kmBuildTuDong});
    console.log({oldDeep, savedOffset});
    await replaceZip(page, next);
    const after = await config(page);
    assert.deepEqual(preferences(after), preferences(before), 'Giữ nhóm, mục tiêu và hướng tu');
    assert.equal(after.cuon['tl/km'], savedOffset, 'Giữ vị trí cũ trước khi mở');
    assert.deepEqual(await save(page), originalSave, 'Giữ kiếp, lưới, túi và khóa qua cài đè');
    await observeSave(page);
    await fab.press('Enter');
    await overview.waitFor();
    assert.match(await overview.innerText(), /Bộ 1[\s\S]*Đột phá[\s\S]*Kiếm/);
    assert.equal(await expand('km_mau').getAttribute('aria-expanded'), 'true');
    assert.equal(await expand('km_mau_mon').getAttribute('aria-expanded'), 'false');
    await page.waitForFunction(offset => {
      const el = document.querySelector('.htt-win .htt-body');
      const max = el?.scrollHeight - el?.clientHeight;
      return max > 0 && max < offset && Math.abs(el.scrollTop - max) <= 1;
    }, savedOffset);
    const restored = await pane.evaluate(el => ({top:el.scrollTop, max:el.scrollHeight - el.clientHeight}));
    assert(savedOffset > restored.max, 'Vị trí từ bản cũ vượt giới hạn mới');
    assert.deepEqual(await save(page), originalSave, 'Mở lần đầu sau cài đè giữ nguyên save');
    assert.equal(await saveWrites(page), 0, 'Mở lần đầu sau cài đè không gọi saveNow');
    console.log({savedOffset, restored, activeLoadout:originalSave.kinhMach.activeLoadout, saveNowCalls:await saveWrites(page)});
    assert.deepEqual(page.errors, []);
  } finally {
    if (close) await close();
    installed.dispose();
  }
});
