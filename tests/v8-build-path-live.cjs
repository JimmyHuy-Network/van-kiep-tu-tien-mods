const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { cfgKey } = require('./v8-game-fixture.cjs');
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

test('V8: điều kiện tâm pháp và ngự linh qua ZIP trên game thật', { timeout: 480000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  const buffer = readFileSync(testZip);
  console.log(require('node:crypto').createHash('sha256').update(buffer).digest('hex'));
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
    const setup = async scenario => page.evaluate(scenario => {
      const kind = scenario === 'inactive' ? 'thu' : scenario;
      const c = game.env.content, nv = game.state.run.nhanVat;
      const api = key => {
        const [list,get] = __tuTienPatch['core/' + key];
        return Object.fromEntries(list.split(',').map((n,i) => [n,get()[i]]));
      };
      const K = api('character/kinh_mach'), S = api('familiar/slots');
      nv.canhGioi = 5;
      nv.tieuCanhGioi = 3;
      nv.theChat = 'the_chat.kiem_cot';
      nv.linhCan = { pham:'thien', he:['kim'] };
      const km = nv.kinhMach = K.taoKinhMach(c.theChat.get(nv.theChat), nv.linhCan,
        {int:()=>42, pick:a=>a[0], shuffle:a=>a}, c.linhCan.get('linh_can.thien'));
      km.trangThai.fill('thong');
      const item = [...c.items.values()].find(i=>i.ngu_linh?.loai === (kind || 'thu') && K.loaiManh(i) === 'tam_phap');
      const accessory = 'item.bach_thu_linh_bai';
      nv.tuiDo = {[item.id]:1,[accessory]:1};
      km.daLinhNgo = [item.id,accessory];
      const mount = (id,active) => {
        for (const pos of K.validPlacements(nv,c,id,[0,1,2,3])) {
          km.manh.push(pos);
          const pieces = K.tinhKinhMach(nv,c).manh;
          const piece = pieces.find(m=>m.item.id === id);
          if (piece && !!piece.thong === active && pieces.some(m=>m.item.id === accessory && m.thong))
            return pos;
          km.manh.pop();
        }
        throw Error('No valid placement for ' + id + ' in ' + scenario);
      };
      const support = mount(accessory,true);
      if (kind) mount(item.id,scenario !== 'inactive');
      // Disposable synthetic creatures. Slot decisions and deployment are native.
      const template = [...c.enemies.values()].find(e=>e.canh_gioi === 0).id;
      const creature = k => ({id:'fixture-' + k,kind:k,template,realm:0,stage:0,exp:0,
        aptitude:1,element:'vo_sac',skills:[],traits:[],skillSlots:1,traitSlots:0});
      const [pet, beast] = nv.familiars = ['linh_thu','thu'].map(creature);
      nv.petSlot = null;
      nv.familiarSlots = [];
      const ctx = {run:game.state.run,content:c};
      S.equipFamiliar(ctx,pet);
      const blocked = S.equipFamiliar(ctx,beast);
      const setup = api('combat/setup'), req = {enemyId:template,batBuoc:false};
      const units = api('combat/familiar').familiarSetup(ctx,req);
      const ta = setup.taoBenTa(nv,c);
      const battle = setup.taoTran(ta,structuredClone(ta),req,1,[],units);
      const forced = {...req,batBuoc:true};
      const solo = setup.taoTran(structuredClone(ta),structuredClone(ta),forced,1,[],api('combat/familiar').familiarSetup(ctx,forced));
      if (solo.dongMinh.length) throw Error('Unexpected companions in forced battle');
      return { support, roster:battle.familiars.map(f=>f.familiarId), allies:battle.dongMinh.length, item:item.id, name:item.ten, open:S.openKinds(nv,c), blocked:!!blocked,
        deployed:S.deployedFamiliars(nv,c).map(f=>f.kind), pet:nv.petSlot };
    }, scenario);
    const cases = [null,'thu','hon','inactive'];
    let fixed;
    for (const kind of cases) {
      const state = await setup(kind);
      fixed ??= state.support;
      assert.deepEqual(state.support,fixed);
      console.log(kind, state);
      assert.deepEqual(state.open, kind && kind !== 'inactive' ? [kind] : []);
      assert.equal(state.blocked, kind !== 'thu');
      assert.deepEqual(state.roster, state.deployed.map(k=>'fixture-'+k));
      assert.equal(state.allies,state.roster.length);
      assert.equal(state.pet, 'fixture-linh_thu');
      assert.deepEqual(state.deployed, kind === 'thu' ? ['linh_thu','thu'] : ['linh_thu']);
    }
    // Lên Kết Đan thì mod tự chuyển sang Thành thạo đúng một lần và dựng lại cả cửa sổ. Chờ xong việc đó rồi mới đọc giao diện.
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key) || '{}').cheDo === 'tt', cfgKey, {timeout:30000});
    // Mod vẽ mục sau vài khung hình. getAttribute chờ đầu khung có mặt, nên không bấm đóng nhầm khung đang mở.
    const openFold = async name => {
      const head = page.locator(`[data-khung="${name}"] > .htt-khung-dau`).first();
      if (await head.getAttribute('aria-expanded') === 'false') await head.dispatchEvent('click');
    };
    for (const kind of cases) {
      const state = await setup(kind);
      assert.equal(await page.evaluate(async () => (await game.importSave(await game.exportSave())) || null),null);
      await openV8Panel(page);
      await page.getByRole('button', {name:'Bản thân',exact:true}).click();
      await page.getByRole('button', {name:'Kinh mạch',exact:true}).dispatchEvent('click');
      const picker = page.locator('select:has(option[value="phai:ngu_thu"])').first();
      await openFold('km_mau');
      if (await picker.inputValue() === "phai:ngu_thu") await picker.selectOption("phai:kiem");
      await picker.selectOption('phai:ngu_thu');
      const boxes = page.locator('[data-htt-build-path]:visible');
      await openFold('km_build');
      await boxes.nth(1).waitFor({timeout:8000});
      assert.equal(await boxes.count(), 2);
      const shortcut = 'Xem cách chơi trong Lộ trình';
      for (const box of await boxes.all()) {
        const text = await box.innerText();
        assert.match(text, kind === 'thu' ? /đã Thông/i : /Thiếu mảnh bắt buộc đang Thông|chưa Thông/i);
        assert.doesNotMatch(text,/Bước tiếp theo|Linh thú ở ô riêng/);
        const detail = box.locator('details').filter({hasText:'Tâm pháp mở Kết khế'}).first();
        // Mở và đọc trong một bước: mod vẽ lại xen giữa thì phần này đóng về như cũ.
        const lines = await detail.evaluate(el => { if (!el.open) el.querySelector('summary').click(); return el.innerText; });
        if (kind === 'hon') assert.match(lines,/chưa xác minh có hàng/);
        else assert(lines.includes(state.name + (kind === 'thu' ? ' · đang Thông' : ' · đang có')),lines);
        assert.equal(await box.getByRole('button',{name:shortcut}).count(),1);
      }
      if (kind === null) {
        await page.getByRole('button',{name:'Tu hành',exact:true}).click();
        await page.getByRole('button',{name:'Lộ trình',exact:true}).dispatchEvent('click');
      } else {
        await boxes.first().getByRole('button',{name:shortcut}).dispatchEvent('click');
      }
      const guide = page.locator('[data-htt-path-guide]:visible');
      await guide.waitFor({timeout:12000});
      await checkMobile(guide, /Cách chơi theo hướng tu/);
      const flame = page.locator('[data-htt-flame-guide]:visible');
      await checkMobile(flame, /Dị hỏa/i);
      const content = await guide.innerText();
      assert.match(content,/Bước tiếp theo/);
      assert.match(content,/Linh thú ở ô riêng/);
      assert.match(content,kind === 'thu' ? /Ngự thú · đã thông/ :
        kind === 'hon' ? /Ngự thú · cần kiếm/ : /Ngự thú · đã có, cần gắn/);
      const select = guide.getByRole('combobox',{name:'Hướng tu để xem'});
      assert.equal(await select.inputValue(),'ngu_thu');
      await select.selectOption('kiem');
      assert.match(await guide.innerText(), /Lối đánh trực tiếp/);
      await select.selectOption('ngu_thu');
      await checkMobile(guide,/Ngự thú/);
      console.log('UI validated at 390x844',kind);
    }
    assert.deepEqual(errors, []);
  }
});
