const assert = require('node:assert/strict');
const { test } = require('node:test');
const { browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { statSync } = require('node:fs');

test('game thật (opt-in): Luân hồi V8 trong chiến dịch tổng hợp', { timeout: 170000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  assert(process.env.V8_TEST_ZIP, 'Use an explicit V8 test ZIP');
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
  const installed = manifestField('name') + (process.env.AUDIT_VERSION || manifestField('version'));
  await page.getByText(installed, { exact: true }).first().waitFor({ state: 'visible', timeout: 12000 });
  if (process.env.V8_TEST_ZIP) {
    await page.getByRole('button', { name: 'Tải lại', exact: true }).last().click();
    await page.waitForFunction(() => window.tuTienMods?.some(m => m.id === 'ho_tro_tan_thu_tm_v8'),
      null, { timeout: 15000 });
  }
  const skip=page.getByText('Bỏ qua',{exact:true}).first();
  if(await skip.isVisible()) await skip.click();
  await page.getByRole('button',{name:'Bến Vong Xuyên',exact:true}).click({timeout:8000});
  await page.getByText('Nhập mã kiếp',{exact:true}).first().waitFor({timeout:8000});
  const close=page.getByRole('button',{name:'Rời bến',exact:true}).last();
  if(await close.isVisible()) await close.click();
  await page.getByRole('button',{name:'Khởi đầu',exact:true}).click({timeout:8000});
  await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:20000});
  await page.getByRole('button',{name:'Tu hành',exact:true}).click({timeout:10000});
  await page.getByRole('button',{name:/Luân hồi/i}).click({timeout:8000});

  const btn = name=>page.getByRole('button',{name});
  const click = async name=>btn(name).first().dispatchEvent('click',{}, {timeout:7000});
  const read = ()=>page.evaluate(()=>{
    const run=game.state.run, nv=run.nhanVat,c=game.env.content;
    const sect=run.tongMon;
    const slot=sect?.slot || (typeof run.flags?.mon_phai==='string'?run.flags.mon_phai:null);
    const place=slot ? game.env.world.info(slot).diaDanh : null;
    return {grade:c.linhCan.get('linh_can.'+nv.linhCan.pham)?.ten,he:nv.linhCan.he,
      constitution:c.theChat.get(nv.theChat)?.ten, origin:nv.xuatThan,incarnation:run.kiep,
      affiliation:sect?.ten||place?.ten||null, slot, faction:place?.chinh_ma||null, school:place?.phai||null};
  });
  const auto=page.getByText(/^Đạt yêu cầu thì tự vào kiếp/).first();
  console.log('AUTO CONTROL',await auto.innerText({timeout:5000}));
  await click(/Chạy roll/);
  await page.getByText(/Đã vào kiếp mới/).first().waitFor({timeout:15000});
  const defaultActual = await read();
  const defaultReport = await page.getByText('✓ Đã vào kiếp mới', { exact:true }).first()
    .evaluate(e => e.closest('.htt-card').innerText);
  assert.ok(defaultReport.includes(defaultActual.grade));
  assert.ok(defaultReport.includes(defaultActual.constitution));
  console.log('DEFAULT', defaultActual, defaultReport);
  const toggle=auto.locator('xpath=ancestor::div[contains(@class,"hud-cau-hinh-hang")][1]').getByRole('button',{name:/Bật|Tắt/});
  await toggle.dispatchEvent('click');
  if((process.env.AUDIT_VERSION || manifestField('version'))==='8.12.4'){
    const shown = label => page.getByText(label).first().isVisible();
    assert.equal(await shown(/^Cách xét hệ/),false);
    await click(/^Kim$/);
    await page.getByText(/^Cách xét hệ/).first().waitFor();
    await click(/^Có đủ$/);
    await click(/^Kim$/);
    assert.equal(await shown(/^Cách xét hệ/),false);
    await click(/^Kim$/);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg')).reroll.heMode),'du');
    await click(/^Kim$/);
    const fast = page.getByText(/^⚡?\s*Dò nhanh/).first().locator('xpath=ancestor::div[contains(@class,"hud-cau-hinh-hang")][1]').getByRole('button',{name:/Bật|Tắt/});
    await fast.dispatchEvent('click');
    assert.equal(await shown(/^Tự đủ số lần/),false);
    await fast.dispatchEvent('click');
    await page.getByText(/^Tự đủ số lần/).first().waitFor();
    await click(/^Phải có$/);
    await page.getByText(/^Chính \/ ma/).first().waitFor();
    await click(/^Chính đạo$/);
    await click(/^Nho$/);
    await click(/^Ma đạo$/);
    assert.equal(await page.getByRole('button',{name:'Nho',exact:true}).count(),0);
    await click(/^Chính đạo$/);
    assert.ok(await page.getByRole('button',{name:'Nho',exact:true}).isVisible());
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg')).reroll.tmPhai),['nho']);
    await click(/^Nho$/);
    await click(/^Ma đạo$/);
    await click(/^Phải không có$/);
    assert.equal(await shown(/^Chính \/ ma/),false);
    await click(/^Phải có$/);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg')).reroll.tmPhe),'ma');
    console.log('PASS controls switch back');
  }
  await page.locator('[data-khung="rr_ct"] > .htt-khung-dau[aria-expanded="false"]').dispatchEvent('click');
  for(const [parent,faction] of [[/^Phải không có$/,null],[/^Phải có$/,/^Chính đạo$/],[/^Phải có$/,/^Ma đạo$/]]){
    await click(parent);
    if(faction) await click(faction);
    await page.evaluate(()=>{window.auditPreviousRun=game.state.run;});
    await click(/Chạy roll/);
    const enter=btn(/Vào kiếp này/).first();
    await enter.waitFor({timeout:85000});
    const card=await enter.evaluate(e=>e.parentElement.parentElement.innerText);
    console.log('FORECAST',String(parent),String(faction),card);
    await enter.dispatchEvent('click');
    await click(/^Bắt đầu$/);
    await page.getByText(/Đã vào kiếp mới/).first().waitFor({timeout:10000});
    const actual=await read();
    console.log('ACTUAL', actual);
    assert.ok(await page.evaluate(()=>game.state.run !== window.auditPreviousRun));
    const ok = await page.getByText('✓ Đã vào kiếp mới',{exact:true}).first().evaluate(e=>e.closest('.htt-card').innerText);
    console.log('REPORT',ok);
    if(actual.affiliation) assert.ok(ok.includes(actual.affiliation));
    else assert.ok(ok.includes('không tông'));
    const heVN={kim:'Kim',moc:'Mộc',thuy:'Thủy',hoa:'Hỏa',tho:'Thổ',loi:'Lôi',bang:'Băng',phong:'Phong',am:'Ám'};
    assert.ok(card.includes(actual.he.map(h=>heVN[h]).join('–')));
    assert.match(card,new RegExp(actual.grade));
    assert.ok(card.includes(actual.constitution));
    assert.equal(Boolean(actual.slot),String(parent).includes('không')===false);
    if(faction) assert.ok(String(faction).includes('Chính') ? actual.faction === 'chinh' : ['ta','ma'].includes(actual.faction));
  }
});
