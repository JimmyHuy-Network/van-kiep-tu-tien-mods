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
const { openV8Panel, manifestField } = require('./v8-support.cjs');
const item = 'item.kho_di_bao_bat_diet';
const pillName = 'Túc Kiếp Quy Nguyên Đan';
const initial = { than_thuc: 41, ngo_tinh: 59, khi_van: 0, than_phap: 92, can_cot: 37, dao_tam: 76.25 };

test('Kho Dị Bảo + V8: đan qua tự luân hồi, đúng một lần', { timeout: 420_000 }, async (t) => {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const proxy = process.env.PLAYWRIGHT_PROXY;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    ...(proxy ? { proxy: { server: proxy } } : {}),
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ locale: 'vi-VN', serviceWorkers: 'block' });
  await routeGame(context, { useProxy: process.env.KDB_TEST_SYSTEM_CA === '1' });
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
  async function install(label, filename, ver) {
    await page.getByRole('button', { name: /Cài mod$/ }).dispatchEvent('click');
    await Promise.all([
      page.waitForEvent('filechooser').then(c => c.setFiles({name:filename,mimeType:'application/zip',buffer:readFileSync(filename === 'kho_di_bao.zip' ? zip : 'dist/'+filename)})),
      button('Chọn tệp .zip / .js').dispatchEvent('click'),
    ]);
    await page.getByText('Cài '+label+'?',{exact:true}).waitFor();
    await button('Cài').last().dispatchEvent('click');
    await page.getByText(label+ver,{exact:true}).first().waitFor();
  }
  await install(mod,'kho_di_bao.zip',version);
  await install(manifestField('name'),'ho_tro_tan_thu_tm_v8.zip',manifestField('version'));
  for (const id of ['ho_dao_build', 'tu_luu_save']) {
    await install(field(id, 'name'), id + '.zip', field(id, 'version'));
  }
  await button('Tải lại').last().dispatchEvent('click');
  await page.waitForFunction(() => window.tuTien?.phase === 'ready',null,{timeout:120000});
  await page.waitForFunction((id) => tuTien.content.items.has(id), item);
  assert.equal(await page.evaluate(() => tuTien.gameVersion), uiVersion);
  const installed = await page.evaluate(() => Object.fromEntries(
    tuTien.mods.filter(m => !m.disabled).map(m => [m.id, m.version])));
  for (const id of ['kho_di_bao', 'ho_tro_tan_thu_tm_v8', 'ho_dao_build', 'tu_luu_save']) {
    assert.equal(installed[id], field(id, 'version'), id);
  }
  console.log('GAME VERSION', uiVersion, await page.locator('script[type=module][src]').first().getAttribute('src'));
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
  const terms = page.getByRole('checkbox', {name:/Tôi đồng ý với/});
  if (await terms.isVisible()) await terms.check();
  await button('Khởi đầu').dispatchEvent('click');
  await page.waitForFunction(() => game.state.run?.kiep === 1);
  const original = await page.evaluate(() => game.exportSave());
  await checkpoint('alive');

  // Only the disposable fixture is edited; Game.act still performs the real life-end transition.
  const die = async (stats) => {
    const event = await page.evaluate(() => [...tuTien.content.encounters.values()]
      .find(def => !def.tien_ich && (def.weight ?? 1) > 0)?.id);
    assert(event, 'fixture cần một sự kiện game có thể lưu lại qua kiếp');
    await page.evaluate(({ stats, event, ids }) => game.dev((ctx) => {
      Object.assign(ctx.run.nhanVat.chiSo, stats);
      const lore = ctx.meta.tienLo ??= { thanhTuu: [], cachChet: {} };
      lore.relics = [...new Set([...(lore.relics ?? []), ...ids])];
      ctx.run.history[event] = { lan: 1, namCuoi: ctx.run.nam };
      ctx.run.ketThuc = { lyDo: 'het_tho', nam: ctx.run.nam };
      ctx.run.active = undefined;
      ctx.run.tran = undefined;
    }), { stats, event, ids });
    await page.waitForFunction(() => game.state.run?.ketThuc && game.state.meta.modData?.kho_di_bao?.prior);
    assert(await page.evaluate(id => game.state.meta.pastEvents?.[0]?.includes(id), event),
      'endLife vẫn ghi lịch sử sự kiện của game cùng với chỉ số mod');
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

  async function arm() {
    const ben = await benOpen();
    const kho = ben.locator('[data-kdb-ben]');
    await kho.getByRole('combobox',{name:'Số ô mang bất diệt'}).selectOption('4');
    const c = ben.locator('.ben-bao-luc').getByRole('img',{name:pillName,exact:true});
    assert.match(await c.getAttribute('class'), /\bdang-chon\b/, 'đủ 4 ô thì cả nhóm theo hồn');
    console.log('ARMED',await page.evaluate(()=>({raw:game.state.meta.modData.kho_di_bao.prior.stats,ordinary:tuTien.core['progress/relicCarry'].relicCarrySlots(game.state.meta),prior:game.state.meta.kiep})));
    return ben;
  }
  const read = () => page.evaluate(() => {
    const r=game.state.run;
    return {kiep:r?.kiep,seed:r?.seed,map:r?.banDo,stats:r?.nhanVat?.chiSo, pill:r?.nhanVat?.tuiDo?.['item.kho_di_bao_bat_diet']??0, grant:r?.modData?.kho_di_bao, active:!!r&&!r.ketThuc, meta:game.state.meta.kiep};
  });
  async function roll() {
    await page.locator('.mo-dau.chuyen').waitFor({state:'hidden',timeout:15000});
    await openV8Panel(page);
    const a=button('Tu hành'); await a.click({timeout:4000}).catch(async e=>{console.log('NAV dispatched',e.message.slice(0,100)); await a.dispatchEvent('click');});
    await page.locator('button[data-k=rr]').filter({visible:true}).first().dispatchEvent('click',{}, {timeout:7000});
    const auto=page.getByText(/^Đạt yêu cầu thì tự vào kiếp/).first();
    const setting=auto.locator('xpath=ancestor::div[contains(@class,"hud-cau-hinh-hang")][1]').getByRole('button',{name:/Bật|Tắt/});
    console.log('CONTROL',await setting.innerText({timeout:6000}));
    const before=await read();
    const fast=page.getByText(/^⚡?\s*Dò nhanh/).first().locator('xpath=ancestor::div[contains(@class,"hud-cau-hinh-hang")][1]').getByRole('button',{name:/Bật|Tắt/});
    if ((await fast.innerText()).includes('Bật')) await fast.dispatchEvent('click');
    const go=page.getByRole('button',{name:/Chạy roll/}).first();
    await go.dispatchEvent('click',{}, {timeout:10000});
    await page.waitForFunction((s)=>window.game?.state?.run && !game.state.run.ketThuc && game.state.run.seed!==s,before.seed,{timeout:65000});
    await page.getByText('✓ Đã vào kiếp mới',{exact:true}).first().waitFor({timeout:15000});
    console.log('V8 REPORT',(await page.getByText('✓ Đã vào kiếp mới',{exact:true}).first().evaluate(e=>e.closest('.htt-card').innerText)).slice(0,250));
    return read();
  }

  await die(initial);
  const ferry=await arm();
  await ferry.getByRole('button',{name:'Rời bến',exact:true}).click();
  const before = await read();
  console.log('DIRECT_BEFORE', before);
  assert.equal(before.active,false);
  assert.equal(before.meta,1);
  const direct=await roll();
  console.log('AUTO_DIRECT_AFTER_VONG',direct);
  assert.equal(direct.kiep,2);
  assert.equal(direct.pill,1);
  assert(direct.stats.than_thuc<41,'không tự cộng khi sinh');
  assert(direct.stats.dao_tam < initial.dao_tam);
  const rerolled=await roll();
  console.log('AUTO_REROLL',rerolled);
  assert.equal(rerolled.kiep,2);
  assert.equal(rerolled.pill,1);
  assert(rerolled.stats.than_thuc<41,'roll cũng không tự cộng');
  await page.evaluate(id=>game.useItem(id),item);
  assert.equal((await read()).pill,1,'Phàm Nhân không mất viên');
  assert.match(await page.evaluate(id=>tuTien.core['kernel/effects'].itemUseBlockReason(game.state.run.nhanVat,tuTien.content.items.get(id),game.state.run.flags,tuTien.content),item), /Luyện Khí/);
  await page.evaluate(()=>game.dev(ctx=>{
    ctx.run.nhanVat.canhGioi=1;
    ctx.run.nhanVat.chiSo.khi_van=35;
    ctx.run.nhanVat.chiSo.dao_tam=10.5;
  }));
  const oldPill = await page.evaluate(()=>game.exportSave());
  await page.evaluate(id=>game.useItem(id),item);
  const drank=await read();
  console.log('DRANK',drank);
  assert.equal(drank.pill,0);
  assert.equal(drank.stats.than_thuc,41);
  assert.equal(drank.stats.ngo_tinh,59);
  assert.equal(drank.stats.khi_van,35);
  assert.equal(drank.stats.than_phap,92);
  assert.equal(drank.stats.can_cot,37);
  assert.equal(drank.stats.dao_tam,initial.dao_tam);
  await page.reload();
  await page.waitForFunction(()=>window.game?.state.run?.modData?.kho_di_bao?.consumed);
  assert.equal((await read()).stats.than_thuc,41);
  assert.equal((await read()).stats.dao_tam,initial.dao_tam);
  for (let n = 0; n < 2; n++) {
    const afterDrinking = await roll();
    assert.equal(afterDrinking.kiep, 2);
    assert.equal(afterDrinking.pill, 0);
    assert.equal(afterDrinking.grant.consumed, drank.grant.consumed);
    assert(afterDrinking.stats.dao_tam < initial.dao_tam, 'roll cùng kiếp không hồi lại Đạo tâm đã uống');
    console.log('AUTO REROLL AFTER DRINK', {
      life: afterDrinking.kiep, pill: afterDrinking.pill, daoTam: afterDrinking.stats.dao_tam,
    });
  }
  await page.evaluate(s=>game.importSave(s),oldPill);
  assert.equal((await read()).pill,1,'save trước lúc uống còn viên đan, chỉ số cũng ở mức cũ');
  assert((await read()).stats.than_thuc<41);
  await page.evaluate(id=>game.useItem(id),item);
  const again=await read();
  assert.equal(again.pill,0);
  assert.deepEqual(again.stats,drank.stats,'uống lại cho đúng kết quả cũ, không cộng dồn');
  await page.evaluate(save=>game.importSave(save),original);
  await page.waitForFunction(()=>window.game?.state.run?.kiep===1);
  assert.equal((await read()).pill,0);
});
