const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require('playwright');
const { routeGame } = require('./game-http.cjs');

const url = 'https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/';
const origin = new URL(url).origin;
const mod = 'Kho Dị Bảo';
const zip = resolve(process.env.KDB_TEST_ZIP || 'dist/kho_di_bao.zip');
const { field } = require('./tuong-thich-fixture.cjs');
const version = field('kho_di_bao', 'version');
const ids = ['item.bat_chiet_kiem', 'item.cam_lo_tinh_binh', 'item.can_khon_gioi', 'item.do_hon_linh'];
const item = 'item.kho_di_bao_bat_diet';
const pillName = 'Túc Kiếp Quy Nguyên Đan';
const initial = { than_thuc: 41, ngo_tinh: 59, khi_van: 0, than_phap: 92, can_cot: 37, dao_tam: 76.25 };
const fields = Object.keys(initial);

test('Kho Dị Bảo: Túc Kiếp Quy Nguyên Đan trong Bến Vong Xuyên và ô mang theo gốc', { timeout: 420_000 }, async (t) => {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const proxy = process.env.PLAYWRIGHT_PROXY;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    ...(proxy ? { proxy: { server: proxy } } : {}),
  });
  t.after(() => browser.close());
  const useProxy = process.env.KDB_TEST_SYSTEM_CA === '1';
  const context = await browser.newContext({ locale: 'vi-VN', hasTouch:true, serviceWorkers: 'block' });
  await routeGame(context, { useProxy });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (/kho_di_bao|Kho Dị Bảo|addContent/.test(m.text())) console.log('GAME', m.type(), m.text().slice(0, 1500)); });
  const checkpoint = async (stage) => {
    const snap = await page.evaluate(() => ({
      run: game?.state?.run?.kiep, dead: !!game?.state?.run?.ketThuc, error: game?.state?.error,
      version: tuTien.gameVersion, mod: !!tuTien.content.items.get('item.kho_di_bao_bat_diet'),
      prior: !!game?.state?.meta?.modData?.kho_di_bao?.prior,
    }));
    console.log(stage, snap);
  };
  const response = await page.goto(url, { waitUntil: 'commit', timeout: 80000 });
  assert(response?.ok());
  assert.equal(new URL(page.url()).origin, origin);
  const button = (name) => page.getByRole('button', { name, exact: true });
  const mods = page.getByRole('button', { name: /(?:^|\s)Mods(?:\s|$)/i }).first();
  const enter = button('Vào game');
  const skip = page.getByText('Bỏ qua', { exact: true }).first();
  await enter.or(mods).first().waitFor({ timeout: 30000 });
  if (await enter.isVisible()) {
    await enter.dispatchEvent('click');
    await skip.dispatchEvent('click');
    await page.getByText('Cấu hình', { exact: true }).last().dispatchEvent('click');
  }
  await mods.waitFor({ timeout: 30000 });
  const uiVersion = (await page.getByText(/Phiên bản [0-9]+\.[0-9]+\.[0-9]+/).last().innerText()).match(/Phiên bản (\S+)/)[1];
  if (process.env.KDB_TEST_GAME_VERSION) assert.equal(uiVersion, process.env.KDB_TEST_GAME_VERSION);
  await mods.dispatchEvent('click');
  async function install(id, file) {
    const name = field(id, 'name');
    await page.getByRole('button', { name: /Cài mod$/ }).dispatchEvent('click');
    await Promise.all([
      page.waitForEvent('filechooser').then((chooser) => chooser.setFiles({
        name: id + '.zip', mimeType: 'application/zip', buffer: readFileSync(file),
      })),
      button('Chọn tệp .zip / .js').dispatchEvent('click'),
    ]);
    await page.getByText('Cài ' + name + '?', { exact: true }).waitFor();
    await button('Cài').last().dispatchEvent('click');
    await page.getByText(name + field(id, 'version'), { exact: true }).first().waitFor();
  }
  await install('kho_di_bao', zip);
  await install('tu_luu_save', resolve('dist/tu_luu_save.zip'));
  await button('Tải lại').last().dispatchEvent('click');
  await page.waitForFunction(() => window.tuTien?.phase === 'ready',null,{timeout:120000});
  await page.waitForFunction((id) => tuTien.content.items.has(id), item);
  assert.equal(await page.evaluate(() => tuTien.gameVersion), uiVersion);
  console.log('GAME VERSION', uiVersion, await page.locator('script[type=module][src]').first().getAttribute('src'));
  await checkpoint('installed');
  await page.getByText('Cấu hình', { exact: true }).last().dispatchEvent('click');
  await mods.click();
  const modRow = page.locator('.mod-dong').filter({hasText:mod}).filter({hasText:version});
  await modRow.click();
  assert.equal(await modRow.getByRole('switch', {name:'Bật Kho Dị Bảo'}).getAttribute('aria-checked'), 'true');
  const modIssues = await modRow.locator('..').locator('.mod-loi').allTextContents();
  console.log('KHO DỊ BẢO MODS', {version, modIssues});
  assert.deepEqual(modIssues, []);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  const content = await page.evaluate((id) => ({
    item: tuTien.content.items.get(id),
    nativeHasItem: tuTien.core['progress/relics'].allRelics(tuTien.content).some(it => it.id === id),
    realSlots: tuTien.core['progress/relicCarry'].relicCarrySlots(game.state.meta),
    known: Array.from(tuTien.content.items.keys()).filter(id=>/bat_chiet_kiem|cam_lo_tinh_binh|can_khon_gioi|do_hon_linh/.test(id)),
  }), item);
  assert.equal(content.item.pham_cap, 8);
  assert.equal(content.nativeHasItem, false);
  assert.equal(content.realSlots, 1);
  assert.deepEqual(new Set(content.known), new Set(ids));
  await skip.or(button('Khởi đầu')).first().waitFor();
  if (await skip.isVisible()) await skip.dispatchEvent('click');
  const terms = page.getByRole('checkbox', {name:/Tôi đồng ý với/});
  if (await terms.isVisible()) await terms.check();
  await button('Khởi đầu').dispatchEvent('click');
  await page.waitForFunction(() => game.state.run?.kiep === 1);
  await checkpoint('alive');

  // Equip a native piece with passive Đạo tâm and verify the game applies the bonus.
  const equipDaoTam = async () => {
    return page.evaluate(() => {
      const id = 'item.ngu_am_tam_quyet';
      const stat = tuTien.core['character/stats'].effectiveStat;
      const km = tuTien.core['character/kinh_mach'];
      const effective = () => stat(game.state.run.nhanVat, 'dao_tam', tuTien.content);
      const before = effective();
      game.dev(ctx => {
        const nv = ctx.run.nhanVat;
        nv.tuiDo[id] = 1;
        nv.kinhMach.daLinhNgo = [...new Set([...(nv.kinhMach.daLinhNgo ?? []), id])];
        nv.kinhMach.manh = [];
        for (const p of km.validPlacements(nv, ctx.content, id, [0, 1, 2, 3])) {
          nv.kinhMach.manh.push(p);
          if (stat(nv, 'dao_tam', ctx.content) > nv.chiSo.dao_tam) break;
          nv.kinhMach.manh.pop();
        }
      });
      return { before, after: effective(), base: game.state.run.nhanVat.chiSo.dao_tam };
    });
  };

  // Only the disposable fixture is edited; Game.act still performs the real life-end transition.
  const die = async (stats, giveIds = true) => {
    await page.evaluate(value => game.dev(ctx => { ctx.run.nhanVat.chiSo.dao_tam = value; }), stats.dao_tam);
    const equipped = await equipDaoTam();
    assert.equal(equipped.base, stats.dao_tam);
    assert(equipped.after > equipped.base, 'kiếp trước có Đạo tâm cộng từ kinh mạch');
    await page.evaluate(({ stats, giveIds, ids }) => game.dev((ctx) => {
      Object.assign(ctx.run.nhanVat.chiSo, stats);
      if (giveIds) {
        const lore = ctx.meta.tienLo ??= { thanhTuu: [], cachChet: {} };
        lore.relics = [...new Set([...(lore.relics ?? []), ...ids])];
      }
      ctx.run.ketThuc = { lyDo: 'het_tho', nam: ctx.run.nam };
      ctx.run.active = undefined;
      ctx.run.tran = undefined;
    }), { stats, giveIds, ids });
    await page.waitForFunction(() => game.state.run?.ketThuc && game.state.meta.modData?.kho_di_bao?.prior);
    assert.equal(await page.evaluate(() => game.state.meta.modData.kho_di_bao.prior.stats.dao_tam), stats.dao_tam);
    console.log('PRIOR DAO TAM', equipped);
  };
  const benOpen = async () => {
    const ben = page.getByRole('dialog', { name: 'Bến Vong Xuyên', exact: true });
    if (!await ben.isVisible()) {
      // The dead-character summary button opens the initial rebirth narration;
      // only the intro's Vong Xuyên button opens the real native ferry dialog.
      const death = page.getByRole('button', { name: 'Luân hồi', exact: true }).filter({visible:true}).first();
      const intro = page.locator('button.mo-dau-nut-ben');
      await death.or(intro).first().waitFor({timeout:25000});
      if (!await intro.isVisible()) await death.click({timeout:25000});
      await intro.waitFor({ state: 'attached', timeout: 25000 });
      const skipIntro = page.locator('.mo-dau-chan button', { hasText: 'Bỏ qua' });
      if (!await intro.isEnabled()) await skipIntro.dispatchEvent('click');
      await intro.click({ timeout: 25000 });
    }
    await ben.waitFor();
    return ben;
  };
  const start = async (n) => {
    const ben = page.getByRole('dialog', { name: 'Bến Vong Xuyên', exact: true });
    if (await ben.isVisible()) await ben.getByRole('button', { name: 'Rời bến', exact: true }).click();
    const luanHoi = page.locator('button.mo-dau-nut').filter({ hasText: 'Luân hồi' });
    if (!await luanHoi.count()) console.log((await page.locator('body').innerText()).slice(-2800));
    await luanHoi.first().click({ timeout: 25000 });
    await page.waitForFunction((life) => game.state.run?.kiep === life && !game.state.run.ketThuc, n, { timeout: 35000 });
  };

  await die(initial);
  await checkpoint('died');
  const ben = await benOpen();
  const kho = ben.locator('[data-kdb-ben]');
  await kho.waitFor();
  assert.equal(await kho.getByRole('checkbox').count(),0);
  assert.match(await kho.innerText(), /Thần thức 41/);
  assert.match(await kho.innerText(), /Đạo tâm\D+76[.,]25/);
  const select = kho.getByRole('combobox', { name: 'Số ô mang bất diệt' });
  const carry = ben.locator('.ben-bao-luc').getByRole('button', { name: pillName, exact: true });
  const icon = async (cell) => {
    const image=cell.locator('img.bnv-anh, .bnv-anh > img').first();
    await image.waitFor();
    await image.evaluate(img => img.decode());
    const size=await image.evaluate(img=>[img.naturalWidth,img.naturalHeight,img.getBoundingClientRect().width]);
    assert.deepEqual(size.slice(0,2),[64,64]);
    assert(size[2]>16, 'icon is visibly sized');
    assert.match(await image.getAttribute('src'),/^(?:blob:|\/mods\/kho_di_bao\/)/);
    return size;
  };
  const blocks = async () => page.evaluate(() => {
    const c = tuTien.core['progress/relicCarry'];
    const m = game.state.meta;
    return { slots: c.relicCarrySlots(m), blocked: c.needsRelicCarrySelection(m, tuTien.content),
      guides: c.relicCarryGuides(m, tuTien.content), candidates: c.relicCarryCandidates(m, tuTien.content),
      chosen: c.relicCarryChosen(m, tuTien.content), key: m.modData.kho_di_bao.prior.key };
  });
  const def = await blocks();
  assert.equal(def.slots, 1);
  assert.deepEqual(def.guides, [ids[3]]);
  assert.deepEqual(new Set(def.candidates), new Set([...ids.slice(0, 3),item]));
  const nativeGrid = ben.locator('.ben-bao-luc');
  const sword = nativeGrid.getByRole('button', { name: 'Bất Chiết Kiếm', exact: true });
  const vial = nativeGrid.getByRole('button', { name: 'Cam Lộ Tịnh Bình', exact: true });
  console.log('FERRY ICON', await icon(carry));
  if(process.env.KDB_TILE_SCREENSHOTS) await carry.screenshot({path:process.env.KDB_TILE_SCREENSHOTS+'/ferry-pill.png'});
  await sword.click();
  assert.deepEqual((await blocks()).chosen, [ids[0]]);
  await carry.tap();
  assert.deepEqual((await blocks()).chosen, [item], 'tap đan thế chỗ kiếm khi chỉ có một ô');
  await sword.click();
  assert.deepEqual((await blocks()).chosen, [ids[0]]);
  await select.selectOption('2');
  await vial.click();
  assert.deepEqual((await blocks()).chosen, [ids[0], ids[1]]);
  await carry.focus();
  await page.keyboard.press('Enter');
  assert.deepEqual((await blocks()).chosen, [ids[1],item], 'Enter chọn như món native khi hết ô');
  await page.keyboard.press('Space');
  assert.deepEqual((await blocks()).chosen, [ids[1]], 'Space bỏ chọn như món native');
  await select.selectOption('0');
  assert.equal((await blocks()).slots, 0);
  assert.equal((await blocks()).blocked, false);
  assert.equal(await carry.count(), 0);
  await ben.locator('[data-kdb-zero]').getByText(/Độ Hồn Linh/).waitFor();
  assert.deepEqual(await page.evaluate(() => tuTien.core['progress/relicCarry'].prepareRelicCarry(structuredClone(game.state.meta), tuTien.content)), [ids[3]]);
  await select.selectOption('auto');
  assert.equal((await blocks()).slots, 1);
  await carry.click();
  assert.deepEqual((await blocks()).chosen, [item], 'đan chiếm một ô thường');
  assert.equal((await blocks()).key, def.key, 'chọn không ghi lại nguồn luân hồi');
  await select.selectOption('4');
  const automaticPill = nativeGrid.getByRole('img', {name:pillName, exact:true});
  assert.match(await automaticPill.getAttribute('class'), /\bdang-chon\b/, 'đủ ô thì tự mang theo cả nhóm');
  assert.equal((await blocks()).slots, 4, 'không trừ thêm ô bên ngoài chính grid');
  await page.evaluate(() => game.setChallenge({ noCarvings: true }));
  await page.waitForFunction(() => game.state.meta.challenge?.noCarvings === true);
  await automaticPill.waitFor({state:'hidden'});
  assert(!(await blocks()).candidates.includes(item));
  await page.evaluate(() => game.setChallenge({ noCarvings: undefined }));
  await page.waitForFunction(() => !game.state.meta.challenge?.noCarvings);
  assert.match(await automaticPill.getAttribute('class'), /\bdang-chon\b/);
  const migrated = await page.evaluate(id => {
    const meta = structuredClone(game.state.meta);
    meta.pendingImmortalItems = [id, 'item.bat_chiet_kiem'];
    tuTien.core['progress/relicCarry'].migrateRelicCarry(meta, tuTien.content);
    return { pending: meta.pendingImmortalItems, relics: meta.tienLo.relics };
  }, item);
  assert.equal(migrated.pending, undefined);
  assert(!migrated.relics.includes(item));
  assert(migrated.relics.includes(ids[0]));
  assert.equal(await page.evaluate(() => game.state.meta.tienLo.relics.includes('item.kho_di_bao_bat_diet')), false);
  await start(2);
  await checkpoint('carried');
  const state2=await page.evaluate(() => ({nv:game.state.run.nhanVat, data:game.state.run.modData?.kho_di_bao}));
  assert.equal(state2.nv.tuiDo[item],1);
  assert.match(state2.data.pill.source,/^\[1,/);
  assert(state2.nv.chiSo.than_thuc<41);
  for (const id of ids) assert.equal(state2.nv.tuiDo[id],1,id);
  await page.locator('.mo-dau.chuyen').waitFor({state:'hidden',timeout:20000});
  await page.evaluate(() => game.saveAllNow());
  await page.reload();
  await page.waitForFunction(id => window.game?.state.run?.nhanVat?.tuiDo?.[id] === 1, item);
  const launcher = button('Checkpoint');
  const menu = page.getByRole('dialog', { name:'Checkpoint', exact:true });
  await launcher.click();
  await menu.getByRole('button', {name:'Đặt check point'}).click();
  await menu.getByRole('status').getByText(/Đã đặt check point/).waitFor();
  const cp = await page.evaluate(async () => (await __TLS_DO()).cp?.id);
  assert(cp, 'đặt checkpoint ở kiếp 2 với đúng một viên đan');
  await page.keyboard.press('Escape');
  await page.keyboard.press('k');
  const cells=page.locator('.bnv-tui [data-tui]:not(.trong)');
  await cells.first().waitFor({timeout:20000});
  const ix=await cells.evaluateAll((els,id)=>els.findIndex(el=>el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))]?.return?.memoizedProps?.it?.id===id),item);
  assert(ix>=0,'viên thật trong giao diện túi');
  console.log('INVENTORY ICON', await icon(cells.nth(ix)));
  if(process.env.KDB_TILE_SCREENSHOTS) await cells.nth(ix).screenshot({path:process.env.KDB_TILE_SCREENSHOTS+'/inventory-pill.png'});
  await cells.nth(ix).click();
  await page.locator('[data-kdb-pill-hint]').filter({hasText:/Dùng từ Luyện Khí/}).first().waitFor({timeout:10000});
  assert.match(await page.locator('[data-kdb-pill-hint]').first().innerText(), /Đạo tâm/);
  await page.getByText(/Lấy một sợi tàn ấn chân linh/).first().waitFor({timeout:10000});
  const gate=await page.evaluate(id=>tuTien.core['kernel/effects'].itemUseBlockReason(game.state.run.nhanVat,tuTien.content.items.get(id),game.state.run.flags,tuTien.content),item);
  assert.match(gate,/Luyện Khí/);
  assert.equal(await page.evaluate(id=>game.state.run.nhanVat.tuiDo[id],item),1);
  const lenLuyenKhi = (daoTam = 76.125) => page.evaluate(value => game.dev(ctx => {
    ctx.run.nhanVat.canhGioi = 1;
    ctx.run.nhanVat.chiSo.khi_van = 35;
    ctx.run.nhanVat.chiSo.dao_tam = value;
  }), daoTam);
  await lenLuyenKhi();
  const buffed = await equipDaoTam();
  assert(buffed.base < initial.dao_tam && buffed.after > initial.dao_tam,
    'Đạo tâm gốc hiện tại thấp hơn kiếp trước dù tổng chỉ số cao hơn');
  const armed = await page.evaluate(() => game.exportSave());
  await page.getByRole('button',{name:'Dùng',exact:true}).filter({visible:true}).last().click({timeout:12000});
  await page.getByText('Dùng Túc Kiếp Quy Nguyên Đan?',{exact:true}).waitFor();
  await page.keyboard.press('Escape');
  await page.getByText('Dùng Túc Kiếp Quy Nguyên Đan?',{exact:true}).waitFor({state:'hidden'});
  assert.equal(await page.evaluate(id => game.state.run.nhanVat.tuiDo[id], item), 1, 'hủy xác nhận giữ viên đan');
  await page.getByRole('button',{name:'Dùng',exact:true}).filter({visible:true}).last().click();
  await page.getByText('Dùng Túc Kiếp Quy Nguyên Đan?',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Dùng',exact:true}).filter({visible:true}).last().click();
  await page.waitForFunction(id=>!game.state.run.nhanVat.tuiDo[id],item);
  await page.getByText(/Đạo tâm gốc tăng từ 76[.,]125 lên 76[.,]25/).first().waitFor();
  const final=await page.evaluate(()=>game.state.run.nhanVat.chiSo);
  for (const f of fields.filter(k=>k!=='khi_van')) assert.equal(final[f],initial[f]);
  assert.equal(final.khi_van,35);
  console.log('DAO TAM WITH PASSIVE BONUS', { ...buffed, restored: final.dao_tam });
  await page.reload();
  await page.waitForFunction(()=>window.game?.state.run?.modData?.kho_di_bao?.consumed);
  const statsAndPill = () => page.evaluate(id => ({
    stats: game.state.run.nhanVat.chiSo,
    pill: game.state.run.nhanVat.tuiDo[id] ?? 0,
  }), item);
  assert.deepEqual(await statsAndPill(), {stats:final, pill:0});
  await page.evaluate(id => { try { game.useItem(id); } catch { /* game từ chối khi hết đan */ } }, item);
  assert.deepEqual(await statsAndPill(), {stats:final, pill:0});
  assert.equal(await page.evaluate(async () => (await __TLS_DO()).cp?.id), cp);
  await launcher.click();
  await menu.getByRole('button', {name:'Về check point'}).click();
  await page.getByText(/Mọi thứ từ lúc đó tới giờ/).waitFor();
  await button('Về check point').last().click();
  await page.waitForFunction(id => game.state.run.nhanVat.tuiDo[id] === 1, item);
  assert.deepEqual(await statsAndPill(), {stats:state2.nv.chiSo, pill:1});
  await lenLuyenKhi();
  await page.evaluate(id => game.useItem(id), item);
  assert.deepEqual(await statsAndPill(), {stats:final, pill:0});
  await page.reload();
  await page.waitForFunction(() => window.game?.state.run?.modData?.kho_di_bao?.consumed);
  assert.deepEqual(await statsAndPill(), {stats:final, pill:0});
  console.log('PILL COUNTS', {rebirth:1, reload:1, used:0, repeatedUse:0, restoredCheckpoint:1, usedAfterRestoreAndReload:0});

  for (const [scenario, current] of [['higher', 93.625], ['equal', initial.dao_tam], ['old snapshot', 13.375]]) {
    await page.evaluate(s => game.importSave(s), armed);
    await page.waitForFunction(id => game.state.run?.nhanVat?.tuiDo?.[id] === 1, item);
    await lenLuyenKhi(current);
    if (scenario === 'old snapshot') {
      await page.evaluate(() => game.dev(ctx => { delete ctx.meta.modData.kho_di_bao.prior.stats.dao_tam; }));
      assert.equal(await page.evaluate(() => game.state.meta.modData.kho_di_bao.prior.stats.dao_tam), undefined);
    }
    await page.evaluate(id => game.useItem(id), item);
    await page.waitForFunction(id => !game.state.run.nhanVat.tuiDo[id], item);
    const result = await statsAndPill();
    assert.deepEqual(result, { stats: { ...final, dao_tam: current }, pill: 0 }, scenario);
    const notice = scenario === 'old snapshot' ? 'Đạo tâm không có dữ liệu gốc' : 'Giữ Đạo tâm gốc ở mức ' + current;
    // Nạp save và dùng vật phẩm có thể xếp nhiều thông báo vào hàng đợi chung.
    // Đóng các thông báo đứng trước để kiểm đúng thông báo của lần uống này.
    await page.waitForFunction(text => {
      const toast = document.querySelector('.mod-toast:not(.mod-fault)');
      if (!toast) return false;
      if (toast.textContent.includes(text)) return true;
      toast.click();
      return false;
    }, notice);
    console.log('DAO TAM', { scenario, before: current, after: result.stats.dao_tam });
  }
  assert.deepEqual(errors,[]);
});
