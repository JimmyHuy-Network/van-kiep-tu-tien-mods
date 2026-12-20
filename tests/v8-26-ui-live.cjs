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

test('V8: 26 phái trong Lộ trình và Build qua ZIP trên game thật', { timeout: 1800000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  const buffer = readFileSync(testZip);
  const sha = require("node:crypto").createHash("sha256").update(buffer).digest("hex");
  assert.equal(sha,"642c90a5aed464c7dd7ed519d0b05d0ff2817b1521bf4b365e1c3df2ba8bea69");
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
  const installed = manifestField('name') + manifestField('version');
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
    const dest = process.env.V8_UI_LOG || '/tmp/v8-26-ui.jsonl';
    const fs = require('node:fs');
    fs.writeFileSync(dest,'');
    const records = [];
    async function record(section,key,name,read) {
      const row = {section,key,name,sha};
      try {
        try { Object.assign(row, await read()); }
        catch (e) {
          row.firstError=e.message.slice(0,350);
          await page.getByRole('button',{name:'Tu hành',exact:true}).dispatchEvent('click',{},{timeout:5000});
          Object.assign(row,await read());
        }
        row.ok=true;
      }
      catch (e) { row.ok=false; row.error=e.message.slice(0,350); }
      fs.appendFileSync(dest,JSON.stringify(row)+'\n');
      records.push(row);
      console.log(section,key,row.ok,row.error || '');
    }
    const setup = require('./v8-26-setup.cjs');
    const first = ['tran','ngu_thu','phu','nho','ma_huyet','thi','quy','khoi_loi','ma','hop_hoan'];
    schools.sort(([a],[b])=> (first.indexOf(a)+1 || 99) - (first.indexOf(b)+1 || 99));
    const button = name => page.getByRole('button',{name,exact:true});
    const guide=page.locator('[data-htt-path-guide]:visible');
    const select=guide.getByRole('combobox',{name:'Hướng tu để xem'});
    const picker=page.locator('select:has(option[value="phai:ngu_thu"])').first();
    const boxes=page.locator('[data-htt-build-path]:visible');
    const only = process.env.V8_UI_ONLY?.split(',');
    const settle = () => page.evaluate(()=> new Promise(done=>requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(()=>done()),0))));
    for (const [key,name] of schools.filter(([k])=>!only || only.includes(k))) await record('equipped',key,name,async()=>{
      const fixture = await page.evaluate(setup,key);
      await page.evaluate(async () => {
        const error = await game.importSave(await game.exportSave());
        if (error) throw Error(String(error));
      });
      if (process.env.V8_UI_RELOAD === '1') {
        await page.reload({waitUntil:'domcontentloaded'});
        await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:60000});
      }
      const placed = await page.evaluate(()=>game.state.run.nhanVat.kinhMach.manh.map(m=>m.item));
      assert.deepEqual(placed,fixture.ids);
      await openV8Panel(page);
      await button('Bản thân').click();
      await button('Kinh mạch').dispatchEvent('click');
      await settle();
      const title=page.getByText(/^📘 Build mẫu/).first();
      await title.waitFor({timeout:10000});
      if (!await picker.isVisible()) await title.dispatchEvent('click');
      if (!await button('So đồ có sẵn · chỉ xem').isVisible())
        await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click');
      const value='phai:'+key;
      await picker.selectOption(value,{timeout:8000});
      await settle();
      assert.equal(await picker.inputValue(),value);
      const texts=await boxes.allInnerTexts();
      assert.equal(texts.length,2);
      for(const text of texts) assert.match(text,/Xem cách chơi trong Lộ trình/);
      await button('Tu hành').dispatchEvent('click');
      await button('Lộ trình').dispatchEvent('click');
      await settle();
      await guide.waitFor({timeout:10000});
      const initial = await select.inputValue();
      await select.selectOption(key,{timeout:5000});
      await settle();
      await checkMobile(guide,/Cách chơi theo hướng tu/);
      const result=await guide.evaluate(el=>{
        const s=el.querySelector('select');
        return {selected:s.value,label:s.selectedOptions[0].textContent,
          heading:el.querySelector('strong').textContent,text:Array.from(s.nextElementSibling.children,n=>n.innerText).join("\n")};
      });
      assert.equal(result.selected,key);
      assert.equal(result.label,name);
      assert.match(result.text,/Bước tiếp theo/);
      const required=!!fixture.kind || ['tran','phu','nho','ma_huyet'].includes(key);
      const active=required ? texts.every(t=>/đã Thông/.test(t)) : null;
      return {fixture,placed,reloaded:process.env.V8_UI_RELOAD==='1',initial,...result,texts,required,active,
        fallback:result.text.includes('Chưa xác minh điều kiện riêng'),
        missingExternal:/Còn thiếu điều kiện vận hành/.test(result.text)};
    });
    assert.deepEqual(errors,[]);
    assert.deepEqual(records.filter(r=>!r.ok),[]);
  }
});
