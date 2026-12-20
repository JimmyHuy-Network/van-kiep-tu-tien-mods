const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { readFileSync } = require('node:fs');

test('V8: Xóa kế hoạch và tự xếp qua ZIP trên game thật', { timeout: 1800000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  const buffer = readFileSync(testZip);
  const sha = require("node:crypto").createHash("sha256").update(buffer).digest("hex");
  const version = process.env.V8_CLEAR_VERSION || manifestField("version");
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
    await page.getByRole('button',{name:'Khởi đầu',exact:true}).click({timeout:10000});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:60000});
    await page.setViewportSize({width:390,height:844});
    const button=name=>page.getByRole('button',{name,exact:true});
    const picker=page.locator('select:has(option[value="phai:ngu_thu"])').first();
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(()=>resolve()),0))));
    async function build(key) {
      await openV8Panel(page);
      await button('Bản thân').dispatchEvent('click');
      await button('Kinh mạch').dispatchEvent('click');
      await settle();
      if (!await picker.isVisible()) await page.getByText(/^📘 Build mẫu/).first().dispatchEvent('click');
      if (key) await choose(key);
    }
    async function choose(key) {
      await picker.selectOption('phai:'+key);
      await settle();
      assert.equal(await picker.inputValue(),'phai:'+key);
    }
    console.log({sha,version,gameVersion});
    const key='mod:ho_tro_tan_thu_tm_v8:cfg';
    const accessory='item.bach_thu_linh_bai';
    const fixture=await page.evaluate(async({key,accessory})=>{
      const c = game.env.content, nv = game.state.run.nhanVat;
      const api = key => {
        const [list,get] = __tuTienPatch['core/' + key];
        return Object.fromEntries(list.split(',').map((n,i) => [n,get()[i]]));
      };
      const K = api('character/kinh_mach');
      nv.canhGioi = 5;
      nv.tieuCanhGioi = 3;
      nv.theChat = 'the_chat.kiem_cot';
      nv.linhCan = { pham:'thien', he:['kim'] };
      const km = nv.kinhMach = K.taoKinhMach(c.theChat.get(nv.theChat), nv.linhCan,
        {int:()=>42, pick:a=>a[0], shuffle:a=>a}, c.linhCan.get('linh_can.thien'));
      km.trangThai.fill('thong');
      const all=[accessory,'item.duong_thu_quyet','item.tru_tien_kiem'];
      nv.tuiDo=Object.fromEntries(all.map(id=>[id,1]));
      nv.lockedItems=[accessory];
      km.daLinhNgo=all;
      km.loadouts=[{pieces:km.manh.slice(),used:true},{pieces:[],used:true}];
      km.activeLoadout=0;
      const r=game.state.run;
      const seed=String(r.seed)+'|'+String(r.namBatDau);
      const cfg=JSON.parse(localStorage.getItem(key)||'{}');
      const plan=(bo,item)=>({seed,bo,kiep:r.kiep,plan:[{item}],mua:[item]});
      const A=plan(0,'item.duong_hon_quyet'), B=plan(1,'item.vo_minh_kiem');
      Object.assign(cfg,{kmMau:true,khoaBuild:false,khoaBo:false,kmTuDong:false,kmBuildTuDong:false,kmChot:true,
        kmBoRieng:true,kmBoAct:0,kmLap:false,kmBuild:A,kmBuildBo:{0:A,1:B},kmBamMauHs:0.15});
      const err=await game.importSave(await game.exportSave());
      if(err) throw Error(String(err));
      return cfg;
    },{key,accessory});
    // Set up each fixture before the mod starts, avoiding saves on page unload.
    await page.addInitScript(({key,fixture})=>{
      const mode=sessionStorage.getItem('clearFixture');
      if(!mode) return;
      sessionStorage.removeItem('clearFixture');
      localStorage.setItem(key,JSON.stringify({...fixture,kmBamMau:mode==='level'}));
    },{key,fixture});
    const config=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const reload=async()=>{
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:60000});
      await build('ngu_thu');
      if (!await button('So đồ có sẵn · chỉ xem').isVisible())
        await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click');
      await settle();
    };
    const saved=page.locator('[data-htt-saved-plan]:visible');
    const verifyEmpty=async()=>{
      const inspect=button('So đồ có sẵn · chỉ xem');
      if (!await inspect.isVisible()) await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click');
      await inspect.waitFor();
      const state=await config();
      assert.equal(state.kmBuild,null);
      assert(!state.kmBuildBo[0]);
      assert.deepEqual(state.kmBuildBo[1],fixture.kmBuildBo[1]);
    };
    const baseline=process.env.V8_EXPECT_RELEASE_GAP==='1';
    if(baseline) assert.equal(sha,'ea96188247998c4dc25fe37e42b4e3408dca1e6e4185f7e20f68aae962323f7b');
    for (const mode of ['toggle','level']){
      await page.evaluate(mode=>sessionStorage.setItem('clearFixture',mode),mode);
      await reload();

      assert.match(await saved.innerText(),/Dưỡng Hồn Quyết/);
      if(mode==='toggle'){
        const toggle=page.locator('.hud-cau-hinh-hang').filter({hasText:/^Bám sát build mẫu/}).locator('button.htt-gat');
        await toggle.dispatchEvent('click');
      } else await page.locator('select:has(option[value="0.4"]):has(option[value="0.05"])').first().selectOption('0.4');
      await settle();
      const cfg=await config();
      console.log(mode,{backup:cfg.kmBuildBo[0]?.mua,visible:await saved.count()});
      assert.equal(cfg.kmBamMau,true);
      if(mode==='level') assert.equal(cfg.kmBamMauHs,0.4);
      assert.equal(cfg.kmBuild,null);
      assert.deepEqual(cfg.kmBuildBo[1],fixture.kmBuildBo[1]);
      if(baseline){
        assert.deepEqual(cfg.kmBuildBo[0],fixture.kmBuild);
        assert.match(await saved.innerText(),/Dưỡng Hồn Quyết/);
        continue;
      }
      await verifyEmpty();
      assert.equal(await saved.count(),0);
      await reload();
      await verifyEmpty();
      assert.equal(await saved.count(),0);
      assert(!cfg.kmBuildBo[0]);
      for(const i of [1,0]){
        await page.evaluate(i=>game.switchLoadout(i),i);
        await page.waitForFunction(({key,i})=>JSON.parse(localStorage.getItem(key)).kmBoAct===i,{key,i});
        await settle();
        await build();
        assert.equal(await page.evaluate(()=>game.state.run.nhanVat.kinhMach.activeLoadout),i);
        console.log('board',i,(await config()).kmBuild?.mua);
        if(i) assert.match(await saved.innerText(),/Vô Minh Kiếm/);
        else { await verifyEmpty(); assert.equal(await saved.count(),0); }
        assert.deepEqual((await config()).kmBuildBo[1],fixture.kmBuildBo[1]);
      }
    }
    console.log('Both clear checks complete');
    if(baseline) return;
    await reload();
    console.log((await page.locator('.htt-root button:visible').allTextContents()).filter(x=>/xếp|build mục tiêu/i.test(x)));
    await page.locator('button:visible').filter({hasText:/Tự xếp tốt nhất/}).first().click({timeout:8000});
    await button('✓ Áp dụng').click({timeout:60000});
    await settle();
    const active=await page.evaluate(()=>{
      const [list,get]=__tuTienPatch['core/character/kinh_mach'];
      return get()[list.split(',').indexOf('tinhKinhMach')](game.state.run.nhanVat,game.env.content).manh.filter(m=>m.thong).map(m=>m.item.id);
    });
    console.log('active',active);
    assert(active.includes('item.duong_thu_quyet'));
    assert.deepEqual(errors,[]);
  }
});
