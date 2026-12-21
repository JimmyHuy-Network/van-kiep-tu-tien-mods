const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

const url = 'https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/';
const origin = new URL(url).origin;
const mod = 'Kho Dị Bảo';
const zip = resolve(process.env.KDB_TEST_ZIP || 'dist/kho_di_bao.zip');
const version = '0.2.0';
const ids = ['item.bat_chiet_kiem', 'item.cam_lo_tinh_binh', 'item.can_khon_gioi', 'item.do_hon_linh'];
const item = 'item.kho_di_bao_bat_diet';
const initial = { than_thuc: 41, ngo_tinh: 59, khi_van: 0, than_phap: 92, can_cot: 37 };
const fields = Object.keys(initial);

test('Kho Dị Bảo: Bất Diệt trong Bến Vong Xuyên và ô mang theo gốc', { timeout: 420_000 }, async (t) => {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const proxy = process.env.PLAYWRIGHT_PROXY;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    ...(proxy ? { proxy: { server: proxy } } : {}),
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ locale: 'vi-VN' });
  await context.route('**/*', (r) => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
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
    await enter.click();
    await skip.dispatchEvent('click');
    await page.getByText('Cấu hình', { exact: true }).last().dispatchEvent('click');
  }
  await mods.waitFor({ timeout: 30000 });
  assert.match(await page.locator('body').innerText(), /0\.3\.4/);
  await mods.click();
  await page.getByRole('button', { name: /Cài mod$/ }).click();
  await Promise.all([
    page.waitForEvent('filechooser').then((chooser) => chooser.setFiles({
      name: 'kho_di_bao.zip', mimeType: 'application/zip', buffer: readFileSync(zip),
    })),
    button('Chọn tệp .zip / .js').click(),
  ]);
  await page.getByText('Cài ' + mod + '?', { exact: true }).waitFor();
  await button('Cài').last().click();
  await page.getByText(mod + version, { exact: true }).first().waitFor();
  await button('Tải lại').last().click();
  await page.waitForFunction(() => window.tuTien?.phase === 'ready',null,{timeout:120000});
  await page.waitForFunction((id) => tuTien.content.items.has(id), item);
  await checkpoint('installed');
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
  await button('Khởi đầu').click();
  await page.waitForFunction(() => game.state.run?.kiep === 1);
  const original = await page.evaluate(() => game.exportSave());
  await checkpoint('alive');

  // Only the disposable fixture is edited; Game.act still performs the real life-end transition.
  const die = async (stats, giveIds = true) => {
    await page.evaluate(({ stats, giveIds, ids }) => game.dev((ctx) => {
      Object.assign(ctx.run.nhanVat.chiSo, { ...stats, dao_tam: 333 });
      if (giveIds) {
        const lore = ctx.meta.tienLo ??= { thanhTuu: [], cachChet: {} };
        lore.relics = [...new Set([...(lore.relics ?? []), ...ids])];
      }
      ctx.run.ketThuc = { lyDo: 'het_tho', nam: ctx.run.nam };
      ctx.run.active = undefined;
      ctx.run.tran = undefined;
    }), { stats, giveIds, ids });
    await page.waitForFunction(() => game.state.run?.ketThuc && game.state.meta.modData?.kho_di_bao?.prior);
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
  assert.match(await kho.innerText(), /Bất Diệt · Nghịch Thiên/);
  assert.match(await kho.innerText(), /Thần thức 41/);
  const select = kho.getByRole('combobox', { name: 'Số ô mang bất diệt' });
  const carry = kho.getByRole('checkbox', { name: 'Mang Bất Diệt' });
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
  assert.deepEqual(new Set(def.candidates), new Set(ids.slice(0, 3)));
  const nativeGrid = ben.locator('.ben-bao-luc');
  const sword = nativeGrid.getByRole('button', { name: 'Bất Chiết Kiếm', exact: true });
  const vial = nativeGrid.getByRole('button', { name: 'Cam Lộ Tịnh Bình', exact: true });
  await sword.click();
  assert.deepEqual((await blocks()).chosen, [ids[0]]);
  await select.selectOption('2');
  await vial.click();
  assert.deepEqual((await blocks()).chosen, [ids[0], ids[1]]);
  await sword.click();
  assert.deepEqual((await blocks()).chosen, [ids[1]], 'bỏ một món trong hai ô thường');
  await select.selectOption('0');
  assert.equal((await blocks()).slots, 0);
  assert.equal((await blocks()).blocked, false);
  assert.equal(await carry.isDisabled(), true);
  await ben.locator('[data-kdb-zero]').getByText(/Độ Hồn Linh/).waitFor();
  assert.deepEqual(await page.evaluate(() => tuTien.core['progress/relicCarry'].prepareRelicCarry(structuredClone(game.state.meta), tuTien.content)), [ids[3]]);
  await select.selectOption('auto');
  assert.equal((await blocks()).slots, 1);
  await carry.check();
  assert.equal((await blocks()).slots, 0, 'bất diệt chiếm đúng một ô');
  await carry.uncheck();
  assert.equal((await blocks()).slots, 1, 'bỏ chọn trả lại ô');
  assert.equal((await blocks()).key, def.key, 'xem trước hoặc bỏ chọn không ghi dữ liệu luân hồi');
  await select.selectOption('4');
  await carry.check();
  assert.equal((await blocks()).slots, 3);
  await page.evaluate(() => game.setChallenge({ noCarvings: true }));
  await page.waitForFunction(() => game.state.meta.challenge?.noCarvings === true);
  assert.equal(await carry.isDisabled(), true);
  assert.equal((await blocks()).slots, 4, 'thử thách bỏ chọn Bất Diệt');
  await page.evaluate(() => game.setChallenge({ noCarvings: undefined }));
  await page.waitForFunction(() => !game.state.meta.challenge?.noCarvings);
  assert.equal(await carry.isChecked(), false, 'tắt thử thách không tự chọn lại');
  await carry.check();
  assert.equal(await page.evaluate(() => game.state.meta.tienLo.relics.includes('item.kho_di_bao_bat_diet')), false);
  await start(2);
  await checkpoint('carried');
  const state2=await page.evaluate(() => ({nv:game.state.run.nhanVat, data:game.state.run.modData?.kho_di_bao}));
  assert.equal(state2.nv.tuiDo[item],1);
  assert.match(state2.data.pill.source,/^\[1,/);
  assert(state2.nv.chiSo.than_thuc<41);
  for (const id of ids) assert.equal(state2.nv.tuiDo[id],1,id);
  await page.locator('.mo-dau.chuyen').waitFor({state:'hidden',timeout:20000});
  await page.keyboard.press('k');
  const cells=page.locator('.bnv-tui [data-tui]:not(.trong)');
  await cells.first().waitFor({timeout:20000});
  const ix=await cells.evaluateAll((els,id)=>els.findIndex(el=>el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))]?.return?.memoizedProps?.it?.id===id),item);
  assert(ix>=0,'viên thật trong giao diện túi');
  await cells.nth(ix).click();
  const gate=await page.evaluate(id=>tuTien.core['kernel/effects'].itemUseBlockReason(game.state.run.nhanVat,tuTien.content.items.get(id),game.state.run.flags,tuTien.content),item);
  assert.match(gate,/Luyện Khí/);
  assert.equal(await page.evaluate(id=>game.state.run.nhanVat.tuiDo[id],item),1);
  await page.evaluate(()=>game.dev(ctx=>{ctx.run.nhanVat.canhGioi=1;ctx.run.nhanVat.chiSo.khi_van=35;}));
  await page.getByRole('button',{name:'Dùng',exact:true}).filter({visible:true}).last().click({timeout:12000});
  await page.getByText('Dùng Bất Diệt?',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Dùng',exact:true}).filter({visible:true}).last().click();
  await page.waitForFunction(id=>!game.state.run.nhanVat.tuiDo[id],item);
  const final=await page.evaluate(()=>game.state.run.nhanVat.chiSo);
  for (const f of fields.filter(k=>k!=='khi_van')) assert.equal(final[f],initial[f]);
  assert.equal(final.khi_van,35);
  await page.reload();
  await page.waitForFunction(()=>window.game?.state.run?.modData?.kho_di_bao?.consumed);
  assert.deepEqual(await page.evaluate(()=>game.state.run.nhanVat.chiSo),final);
  assert.deepEqual(errors,[]);
});
