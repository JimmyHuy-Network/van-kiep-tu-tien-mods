const assert = require('node:assert/strict');
const { test } = require('node:test');
const { browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { statSync } = require('node:fs');

test('game thật (opt-in): cài ZIP V8 qua màn Mods trong hồ sơ sạch', { timeout: 90000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  assert(statSync(testZip).isFile());
  const browser = await browserFor(t);
  const context = await browser.newContext({ locale: 'vi-VN' });
  const page = await context.newPage();
  let response;
  try {
    response = await page.goto(gameUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  } catch (error) {
    throw new Error(`CHƯA KIỂM CHỨNG game thật: không mở được game (${error.message})`, { cause: error });
  }
  assert(response?.ok(), `CHƯA KIỂM CHỨNG game thật: HTTP ${response?.status() ?? 'không rõ'}`);
  assert.equal(new URL(page.url()).origin, new URL(gameUrl).origin, 'Game chuyển sang origin ngoài dự kiến');
  const mods = page.getByRole('button', { name: /(?:^|\s)Mods(?:\s|$)/i });
  // Fresh profiles may require language selection before the main menu.
  const enter = page.getByRole('button', { name: 'Vào game', exact: true });
  await enter.or(mods.first()).first().waitFor({ state: 'visible', timeout: 30000 });
  if (await enter.isVisible()) {
    await enter.click();
    await page.getByText('Bỏ qua', { exact: true }).first().click();
    await page.getByText('Cấu hình', { exact: true }).last().click();
  }
  await mods.first().waitFor({ state: 'visible', timeout: 20000 });
  // Require the actual game version in the rendered UI; never silently exercise an unknown baseline.
  const gameVersion = process.env.V8_TEST_GAME_VERSION || manifestField('game_version');
  assert((await page.locator('body').innerText()).includes(gameVersion),
    `CHƯA KIỂM CHỨNG đúng phiên bản: UI không hiện game ${gameVersion}`);
  await mods.first().click();
  await page.getByRole('button', { name: /Cài mod$/ }).click({ timeout: 12000 });
  const fileChooser = page.waitForEvent('filechooser', { timeout: 12000 });
  await Promise.all([
    fileChooser.then((chooser) => chooser.setFiles(testZip)),
    page.getByRole('button', { name: 'Chọn tệp .zip / .js', exact: true }).click({ timeout: 12000 }),
  ]);
  await page.getByText(`Cài ${manifestField('name')}?`, { exact: true }).waitFor({ timeout: 12000 });
  await page.getByRole('button', { name: 'Cài', exact: true }).last().click();
  const installed = manifestField('name') + manifestField('version');
  await page.getByText(installed, { exact: true }).first().waitFor({ state: 'visible', timeout: 12000 });
  if (process.env.V8_TEST_ZIP) {
    await page.getByRole('button', { name: 'Tải lại', exact: true }).last().click();
    await page.waitForFunction(() => window.tuTienMods?.some(m => m.id === 'ho_tro_tan_thu_tm_v8'),
      null, { timeout: 15000 });
  }
  if (process.env.V8_TEST_CAMPAIGN === '1') {
    assert(process.env.V8_TEST_ZIP, 'V8_TEST_CAMPAIGN requires V8_TEST_ZIP');
    // Only use the newly created disposable campaign and its public catalog.
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const skip = page.getByText('Bỏ qua',{exact:true}).first();
    if(await skip.isVisible()) await skip.click();
    await page.getByRole('button',{name:'Khởi đầu',exact:true}).click({timeout:10000});
    await page.getByRole('button',{name:'Tu hành',exact:true}).waitFor({timeout:15000});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:15000});
    const fixture = await page.evaluate(() => {
      const g=game, nv=g.state.run.nhanVat, ct=g.env.content;
      const funcs = key => {
        const [names, get] = __tuTienPatch[key];
        return Object.fromEntries(names.split(',').map((name,i)=>[name,get()[i]]));
      };
      const K=funcs('core/character/kinh_mach'), L=funcs('core/character/meridianLoadout');
      nv.canhGioi=5; nv.tieuCanhGioi=3; nv.tuVi=8200;
      nv.theChat='the_chat.kiem_cot'; nv.linhCan={pham:'thien',he:['kim']};
      const km=nv.kinhMach=K.taoKinhMach(ct.theChat.get(nv.theChat),nv.linhCan,{int:()=>42,pick:a=>a[0],shuffle:a=>a},ct.linhCan.get('linh_can.thien'));
      km.trangThai.fill('thong');
      const item='item.vo_minh_kiem'; nv.tuiDo[item]=1; km.daLinhNgo=[item];
      const pos=K.validPlacements(nv,ct,item,[0,1,2,3]).find(p=>{
        km.manh=[p];const ok=K.tinhKinhMach(nv,ct).manh.every(m=>m.thong);km.manh=[];return ok;
      });
      if (!pos) throw Error('Synthetic fixture has no valid piece');
      km.loadouts=[{pieces:[pos],used:true},{pieces:[],used:true}];km.activeLoadout=1;
      return [L.activeLoadout(nv),L.loadoutsOf(nv).map(x=>x.pieces.length),nv.kinhMach.manh.length];
    });
    assert.deepEqual(fixture,[1,[1,0],0]);
    await page.getByRole('button', { name: 'Bản thân', exact: true }).click({ timeout: 8000 });
    await page.getByRole('button', { name: 'Kinh mạch', exact: true }).dispatchEvent('click', {}, { timeout: 8000 });
    const settings = page.getByText(/Cách xếp$/).first();
    const combat=page.getByRole("button",{name:"Chiến đấu",exact:true}).last();
    if(!await combat.isVisible()) await settings.dispatchEvent("click",{},{timeout:5000});
    await combat.dispatchEvent("click",{},{timeout:5000});
    const fold=page.getByText("🎯 Build mục tiêu",{exact:true});
    if(!await page.getByRole("button",{name:"So đồ có sẵn · chỉ xem",exact:true}).isVisible()) await fold.dispatchEvent("click",{},{timeout:8000});
    const preview=page.getByRole("button",{name:"So đồ có sẵn · chỉ xem",exact:true});
    await preview.dispatchEvent("click",{},{timeout:8000});

    await page.getByText(/Bộ 2 trống.*Mốc Bộ 1/).waitFor({timeout:10000});
    assert.deepEqual(errors, []);
  }
});
