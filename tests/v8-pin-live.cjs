const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { readFileSync } = require('node:fs');

test('V8: ghim Hành lý qua ZIP trên game thật', { timeout: 1800000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  const buffer = readFileSync(testZip);
  const sha = require("node:crypto").createHash("sha256").update(buffer).digest("hex");
  const version = process.env.V8_DIRECTION_VERSION || manifestField("version");
  const browser = await browserFor(t);
  const context = await browser.newContext({ locale: 'vi-VN' });
  await context.route("**/*", r => new URL(r.request().url()).origin === new URL(gameUrl).origin ? r.continue() : r.abort());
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
    fileChooser.then((chooser) => chooser.setFiles({ name: 'ho_tro_tan_thu_tm_v8.zip', mimeType: 'application/zip', buffer })),
    page.getByRole('button', { name: 'Chọn tệp .zip / .js', exact: true }).click({ timeout: 12000 }),
  ]);
  await page.getByText(`Cài ${manifestField('name')}?`, { exact: true }).waitFor({ timeout: 12000 });
  await page.getByRole('button', { name: 'Cài', exact: true }).last().click();
  const installed = manifestField('name') + version;
  await page.getByText(installed, { exact: true }).first().waitFor({ state: 'visible', timeout: 12000 });
  {
    await page.getByRole('button', { name: 'Tải lại', exact: true }).last().click();
    await page.waitForFunction(() => window.tuTienMods?.some(m => m.id === 'ho_tro_tan_thu_tm_v8'),
      null, { timeout: 15000 });
  }
  {

    // Only use the newly created disposable campaign and its public catalog.
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const skip = page.getByText('Bỏ qua',{exact:true}).first();
    await skip.or(page.getByRole("button",{name:"Khởi đầu",exact:true})).first().waitFor();
    if(await skip.isVisible()) await skip.click();
    await page.getByRole('button',{name:'Khởi đầu',exact:true}).click({timeout:25000});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:60000});
    const fixture=await page.evaluate(async()=>{
      const r=game.state.run, nv=r.nhanVat;
      const ids=['item.duong_thu_quyet','item.duong_hon_quyet','item.bach_thu_linh_bai'];
      nv.tuiDo=Object.fromEntries(ids.map(id=>[id,1]));
      nv.kinhMach.manh=[];
      nv.kinhMach.loadouts=[{pieces:[],used:true},{pieces:[],used:true}];
      nv.kinhMach.activeLoadout=0;
      const seed=String(r.seed)+'|'+String(r.namBatDau);
      const key='mod:ho_tro_tan_thu_tm_v8:cfg';
      const cfg=JSON.parse(localStorage.getItem(key)||'{}');
      Object.assign(cfg,{kmMau:false,kmTuDong:false,kmBuildTuDong:false,kmChot:true,vienBuild:true,
        kmBuild:{seed,plan:[{item:ids[0]}],mua:[ids[1]]}});
      const err=await game.importSave(await game.exportSave());
      if(err) throw Error(String(err));
      return {key,cfg,ids};
    });
    await page.addInitScript(({key,cfg})=>{
      if (!sessionStorage.getItem('pinFixture')) {
        localStorage.setItem(key,JSON.stringify(cfg));
        sessionStorage.setItem('pinFixture','1');
      }
    },fixture);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat);
    const button=name=>page.getByRole('button',{name,exact:true});
    const gap=process.env.V8_EXPECT_RELEASE_GAP === '1';
    if(gap) assert.equal(sha,'642c90a5aed464c7dd7ed519d0b05d0ff2817b1521bf4b365e1c3df2ba8bea69');
    await button('Hỗ Trợ Tân Thủ').waitFor();
    await page.keyboard.press('k');
    const cells=page.locator('.bnv-tui [data-tui]:not(.trong)');
    await cells.first().waitFor({timeout:25000});
    const inspect=async (enabled,board=0)=>{
      const expected=!gap && enabled && board===0?fixture.ids.slice(0,2).sort():[];
      assert.equal(await page.evaluate(()=>game.state.run.nhanVat.kinhMach.activeLoadout||0),board);
      await page.waitForFunction(n=>document.querySelectorAll('.bnv-tui [data-tui][data-htt-build]').length===n,
        expected.length,{timeout:18000}).catch(()=>{});
      const observed=await cells.evaluateAll(els=>els.map(el=>{
        const fiber=el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))];
        return {id:fiber?.return?.memoizedProps?.it?.id, marker:el.getAttribute('data-htt-build'),
          icon:getComputedStyle(el,'::before').content,border:getComputedStyle(el).boxShadow};
      }));
      console.log(JSON.stringify({sha,version,enabled,board,observed}));
      assert.deepEqual(observed.map(x=>x.id).sort(),[...fixture.ids].sort());
      assert.deepEqual(observed.filter(x=>x.marker).map(x=>x.id).sort(),expected);
      assert.deepEqual(observed.filter(x=>x.icon.includes('📌')).map(x=>x.id).sort(),expected);
      assert.deepEqual(observed.filter(x=>x.border.includes('184, 50, 128')).map(x=>x.id).sort(),expected);
      assert.equal(await page.locator('.bnv-tui .trong[data-htt-build]').count(),0);
    };
    if (gap) await page.waitForTimeout(3300); // two complete 1.5 s scans
    await inspect(true);
    if(gap) return;
    await button('Hỗ Trợ Tân Thủ').waitFor();
    if (!await button('Tài vật').isVisible()) await button('Hỗ Trợ Tân Thủ').dispatchEvent('click');
    if (!await button('Tài vật').isVisible()) await page.keyboard.press('f');
    await button('Tài vật').dispatchEvent('click');
    await button('Túi đồ').dispatchEvent('click');
    const toggle=page.locator('.hud-cau-hinh-hang').filter({hasText:'Viền món trong build'}).locator('button.htt-gat');
    if(!await toggle.isVisible()) await page.getByText(/Viền ở cửa hàng$/).first().dispatchEvent('click');
    await toggle.waitFor({timeout:18000});
    await toggle.dispatchEvent('click');
    await inspect(false);
    await toggle.dispatchEvent('click');
    await inspect(true);
    const order=()=>cells.evaluateAll(nodes=>nodes.map(el=>el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))]?.return?.memoizedProps?.it?.id));
    const original=await order();
    await page.evaluate(()=>game.doiChoTui(0,2));
    await page.waitForFunction(id=>{
      const el=document.querySelector('.bnv-tui [data-tui="0"]');
      return el && el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))]?.return?.memoizedProps?.it?.id===id;
    },original[2],{timeout:18000});
    assert.deepEqual(await order(),original.reverse());
    await page.waitForTimeout(1700); // periodic pin scan after reordering
    await inspect(true);
    await page.evaluate(()=>game.switchLoadout(1));
    await inspect(true,1);
    await page.evaluate(()=>game.switchLoadout(0));
    await inspect(true);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat);
    await page.keyboard.press('k');
    await cells.first().waitFor({timeout:25000});
    await inspect(true);
    assert.deepEqual(errors,[]);
  }
});
