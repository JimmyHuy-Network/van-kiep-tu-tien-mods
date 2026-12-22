const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { readFileSync } = require('node:fs');

async function checkMobile(guide, label) {
  const metrics = await guide.evaluate(root => {
    const rect = root.getBoundingClientRect();
    return {
      viewport: [innerWidth, innerHeight],
      bounds: [rect.left, rect.right],
      overflow: root.scrollWidth - root.clientWidth,
      clipped: [...root.querySelectorAll('button, summary, label, strong')].filter(el => {
        const r = el.getBoundingClientRect();
        return r.width && (r.left < -1 || r.right > innerWidth + 1 ||
          (el.clientWidth && el.scrollWidth > el.clientWidth + 1));
      }).map(el => el.textContent.trim().slice(0,80)),
    };
  });
  assert.deepEqual(metrics.viewport, [390,844]);
  assert(metrics.bounds[0] >= -1 && metrics.bounds[1] <= 391, JSON.stringify(metrics));
  assert(metrics.overflow <= 1, JSON.stringify(metrics));
  assert.deepEqual(metrics.clipped, []);
  assert.match(await guide.innerText(), label);
}

test('V8: tự đồng bộ hướng tu qua ZIP trên game thật', { timeout: 1800000 }, async (t) => {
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
    // Đổi cỡ trước khi vào kiếp: game 0.3.4 tự sập khi đang trong kiếp mà bề ngang đi qua mốc 700 px, kể cả không cài mod.
    await page.setViewportSize({width:390,height:844});
    const skip = page.getByText('Bỏ qua',{exact:true}).first();
    await skip.or(page.getByRole("button",{name:"Khởi đầu",exact:true})).first().waitFor();
    if(await skip.isVisible()) await skip.click();
    await page.getByRole('button',{name:'Khởi đầu',exact:true}).click({timeout:10000});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:60000});
    // Keep the automatic optimizer from changing the deliberately inactive fixture.
    await openV8Panel(page);
    await page.getByRole('button',{name:'Bản thân',exact:true}).click();
    await page.getByRole('button',{name:'Kinh mạch',exact:true}).dispatchEvent('click');
    const auto = page.locator('.hud-cau-hinh-hang').filter({hasText:'Tự xếp khi có cách tốt hơn'}).locator('button.htt-gat');
    if (!await auto.isVisible()) await page.getByText(/Cách xếp$/).first().dispatchEvent('click');
    if (await auto.getAttribute('aria-pressed') === 'true') await auto.dispatchEvent('click');
    assert.equal(await auto.getAttribute('aria-pressed'),'false');
    await page.getByRole('button',{name:'Tu hành',exact:true}).click();
    const schools = await page.evaluate(()=>[...game.env.content.schools.values()].map(s=>[s.id.slice(7),s.ten]));
    assert.equal(new Set(schools.map(([k])=>k)).size,26);
    const fs=require('node:fs');
    const dest=process.env.V8_DIRECTION_LOG || '/tmp/v8-direction-'+sha.slice(0,8)+'.jsonl';
    fs.writeFileSync(dest,'');
    const button=name=>page.getByRole('button',{name,exact:true});
    const picker=page.locator('select:has(option[value="phai:ngu_thu"])').first();
    const guide=page.locator('[data-htt-path-guide]:visible');
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(()=>resolve()),0))));
    const reports=[];
    async function build(key) {
      await openV8Panel(page);
      await button('Bản thân').dispatchEvent('click');
      await button('Kinh mạch').dispatchEvent('click');
      await settle();
      if (!await picker.isVisible()) await page.locator('[data-khung="km_mau"] > .htt-khung-dau').dispatchEvent('click');
      if (key) await choose(key);
    }
    async function choose(key) {
      await picker.selectOption('phai:'+key);
      await settle();
      assert.equal(await picker.inputValue(),'phai:'+key);
    }
    async function route() {
      await openV8Panel(page);
      await button('Tu hành').dispatchEvent('click');
      await button('Lộ trình').dispatchEvent('click');
    }
    async function inspect(step,expected) {
      // Never change the guide selection to obtain a passing result.
      await settle();
      await guide.waitFor({timeout:12000});
      const seen=await guide.evaluate(el=>{
        const s=el.querySelector('select');
        return {selected:s.value,label:s.selectedOptions[0]?.textContent,board:game.state.run.nhanVat.kinhMach.activeLoadout||0,
          text:Array.from(s.nextElementSibling.children,n=>n.innerText).join('\n')};
      });
      const ok=seen.selected===expected && seen.label===new Map(schools).get(expected) && /Bước tiếp theo/.test(seen.text);
      const row={sha,version,step,expected,...seen,ok};
      reports.push(row);
      fs.appendFileSync(dest,JSON.stringify(row)+'\n');
      console.log(step,expected,seen.selected,ok);
      await checkMobile(guide,/Cách chơi theo hướng tu/);
    }
    if (!process.env.V8_BOARDS_ONLY) for (const [key] of schools) {
      await build(key);
      await route();
      await inspect('auto',key);
    }
    const config=()=>page.evaluate(()=>{
      const c=JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg'));
      return {mau:c.kmMauBo,path:c.kmDuong,boards:c.kmBoHuong,active:game.state.run.nhanVat.kinhMach.activeLoadout||0};
    });
    await page.evaluate(async()=>{
      const nv=game.state.run.nhanVat;
      nv.canhGioi=5;
      nv.kinhMach.loadouts=[{pieces:[],used:true},{pieces:[],used:true}];
      nv.kinhMach.activeLoadout=0;
      nv.kinhMach.manh=[];
      const err=await game.importSave(await game.exportSave());
      if (err) throw Error(String(err));
    });
    await build('ngu_thu');
    const board2=page.getByRole('button',{name:/^Bộ 2 ·/}).first();
    await board2.dispatchEvent('click',{},{timeout:8000});
    await choose('phu');
    await route();
    await inspect('active-not-preview','ngu_thu');
    const prior=await config();
    const manual=guide.getByRole('combobox',{name:'Hướng tu để xem'});
    await manual.selectOption('kiem');
    await inspect('manual','kiem');
    assert.deepEqual(await config(),prior);
    await build();
    await route();
    await inspect('reentry','ngu_thu');
    await build();
    if (!await button('So đồ có sẵn · chỉ xem').isVisible())
      await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click');
    const link=box=>page.locator(`[data-khung="${box}"]`).getByRole('button',{name:'Xem cách chơi trong Lộ trình',exact:true});
    await link('km_mau').dispatchEvent('click');
    await inspect('sample-link','phu');
    await build();
    await link('km_build').dispatchEvent('click');
    await inspect('target-link','ngu_thu');
    assert.deepEqual(await config(),prior);
    const switchTo=async index=>{
      await page.evaluate(i=>game.switchLoadout(i),index);
      await settle();
      assert.equal((await config()).active,index);
    };
    await build();
    await switchTo(1);
    await route();
    await inspect('switch-to-2','phu');
    await page.evaluate(async()=>{
      const err=await game.importSave(await game.exportSave());
      if (err) throw Error(String(err));
    });
    await build();
    await route();
    await inspect('import','phu');
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:60000});
    await route();
    await inspect('reload','phu');
    await build();
    await switchTo(0);
    await route();
    await inspect('switch-back','ngu_thu');
    // Synthetic second life must not inherit the explicit paths from the first.
    const save=await page.evaluate(()=>game.exportSave());
    await page.evaluate(()=>game.newRun({seed:'direction-second-life',difficulty:'normal',gioiTinh:'nam'}));
    await build();
    assert.equal(await picker.inputValue(),'auto');
    await choose('kiem');
    await route();
    await inspect('second-life','kiem');
    await page.evaluate(async data=>{
      const err=await game.importSave(data);
      if(err) throw Error(String(err));
    },save);
    await route();
    await inspect('restore-first','ngu_thu');
    assert.deepEqual(errors,[]);
    assert.deepEqual(reports.filter(r=>!r.ok).map(r=>r.expected),[]);
  }
});
