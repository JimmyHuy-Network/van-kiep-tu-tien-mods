const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, openV8Fold, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { statSync } = require('node:fs');

test('game thật (opt-in): cài ZIP V8 qua màn Mods trong hồ sơ sạch', { timeout: process.env.V8_TEST_RESTORE ? 240000 : 90000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  assert(statSync(testZip).isFile());
  const browser = await browserFor(t);
  const context = await browser.newContext({ locale: 'vi-VN' });
  const page = await context.newPage();
  if (process.env.V8_TEST_RESTORE) page.setDefaultTimeout(15000);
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
  const installed = manifestField('name') + (process.env.V8_TEST_MOD_VERSION || manifestField('version'));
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
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:25000});
    await openV8Panel(page);
    if (process.env.V8_TEST_HUNT === '1') {
      const fixture = await page.evaluate(() => {
        const g = game, r = g.state.run;
        const [names, get] = __tuTienPatch['core/content/itemSources'];
        const itemSources = get()[names.split(',').indexOf('itemSources')];
        const ids = itemSources(g.env.content).get('item.ho_bi')
          .filter(row => /^enemy(?:_rare)?$/.test(row.kind)).map(row => row.from.match(/enemy\.[a-z0-9_]+/)?.[0]);
        if (!ids.length) throw Error('Game catalog has no Hồ Bì enemy sources');
        r.nhanVat.canhGioi = 5;
        r.nhanVat.tieuCanhGioi = 3;
        r.nhanVat.tuVi = 0;
        const mapSlots = g.env.world.slots.map(slot => slot.id);
        let negative, positive, fallback;
        for (const slot of mapSlots) {
          r.viTri = slot;
          if (g.targetHuntBlock()) continue;
          const targets = g.huntTargets();
          const drops = targets.filter(t => ids.includes(t.id));
          const fox = drops.find(t => !g.env.content.enemies.get(t.id)?.overlord &&
            ['an_toan', 'ngang_suc'].includes(g.huntRisk(t.id, false)?.level));
          if (fox && !positive) positive = { slot, fox: fox.id };
          if (!drops.length && targets.length && !negative) negative = {slot};
          if (!fallback && targets.some(t => !ids.includes(t.id)))
            fallback = {slot, menu: targets.filter(t => !ids.includes(t.id))};
          if (positive && negative) break;
        }
        negative ||= fallback;
        if (!positive || !negative) throw Error('Map has no usable positive/negative menu pair: ' + JSON.stringify({positive, negative, ids}));
        if (negative.menu) {
          const huntTargets = g.huntTargets.bind(g);
          g.huntTargets = () => r.viTri === negative.slot ? negative.menu : huntTargets();
        }
        r.daKhamPha = [...new Set([...r.daKhamPha, negative.slot, positive.slot])];
        r.viTri = negative.slot;
        window.testHuntCalls = [];
        const hunt = g.targetedHunt.bind(g);
        g.targetedHunt = (id, ...args) => {
          window.testHuntCalls.push(id);
          return hunt(id, ...args);
        };
        return { negative, positive, ids };
      });
      await page.getByRole('button', {name:'Tài vật',exact:true}).last().click();
      await page.getByRole('button', {name:'Tìm và canh',exact:true}).last().dispatchEvent('click');
      const input = page.getByPlaceholder('Tìm món, sự kiện, tông môn, nơi…');
      await input.fill('Hồ Bì');
      const useHunt = async (view, expected) => {
        await page.waitForFunction(({view, expected}) => {
          const clickKey = view + '|' + expected;
          if (window.testHuntUiClick === clickKey) return true;
          const visible = node => node.getClientRects().length > 0;
          let hunt = [...document.querySelectorAll('button')].find(b => visible(b) && b.textContent.includes('Tự săn món này'));
          if (!hunt) {
            const label = [...document.querySelectorAll(view === 'Tìm' ? 'div' : 'span')]
              .find(node => visible(node) && node.childElementCount === 0 && node.textContent === 'Hồ Bì');
            const open = view === 'Tìm'
              ? [...(label?.parentElement.parentElement.querySelectorAll('button') || [])].find(b => b.textContent === '▸')
              : label;
            open?.click();
            hunt = [...document.querySelectorAll('button')].find(b => visible(b) && b.textContent.includes('Tự săn món này'));
          }
          if (!hunt || !document.body.innerText.includes(expected)) return false;
          window.testHuntUiClick = clickKey;
          hunt.click();
          return true;
        }, {view, expected}, {timeout:25000, polling:200}).catch(async error => {
          const relevant = (await page.locator('body').innerText()).split('\n')
            .filter(line => /Hồ Bì|Nơi săn|Tự săn|Săn yêu tại đây|chưa xác nhận/.test(line)).slice(-18);
          throw Error(`${view}: thiếu nút hoặc trạng thái “${expected}” (${relevant.join(' | ')})`, {cause:error});
        });
      };
      const absent = 'Menu Săn yêu tại đây chưa có quái rơi món này';
      await useHunt('Tìm', absent);
      assert.deepEqual(await page.evaluate(() => window.testHuntCalls), []);
      await page.getByTitle('Canh món này: Mèo báo đấu giá, quái mang món').first().dispatchEvent('click');
      // Món đang canh nằm ngay dưới ô tìm; xóa ô tìm để chỉ còn danh sách canh.
      await input.fill('');
      await page.locator('.htt-khung-dau').filter({hasText:'Đang canh (1)'}).waitFor();
      await useHunt('Canh', absent);
      assert.deepEqual(await page.evaluate(() => window.testHuntCalls), []);
      await page.evaluate(slot => { game.state.run.viTri = slot; }, fixture.positive.slot);
      await page.getByRole('button', {name:'Dị bảo',exact:true}).last().dispatchEvent('click');
      await page.getByRole('button', {name:'Tìm và canh',exact:true}).last().dispatchEvent('click');
      assert.deepEqual(await page.evaluate(() => window.testHuntCalls), []);
      await useHunt('Canh', 'có trong menu Săn yêu hiện tại');
      await page.waitForFunction(() => window.testHuntCalls.length > 0, null, {timeout:8000});
      const calls = await page.evaluate(() => window.testHuntCalls);
      assert(calls.every(id => fixture.ids.includes(id)), calls.join(', '));
      assert.deepEqual(errors, []);
      console.log('Săn yêu 0.3.4:', fixture, calls);
      return;
    }
    if (process.env.V8_TEST_REPEAT === '1') {
      const fixtureConfig = await page.evaluate(async restore => {
        const g=game, r=g.state.run, nv=r.nhanVat;
        nv.canhGioi=5; nv.tieuCanhGioi=3; nv.tuVi=8200;
        nv.kinhMach.trangThai.fill('thong');
        const id='item.vo_minh_kiem';
        delete nv.tuiDo[id]; nv.kinhMach.manh=[];
        if (restore) {
          nv.kinhMach.loadouts = [{pieces:[],used:true},{pieces:[],used:true}];
          nv.kinhMach.activeLoadout = 0;
        }
        const save = await g.exportSave();
        const error = await g.importSave(save);
        if(error) throw Error(String(error));
        const key='mod:ho_tro_tan_thu_tm_v8:cfg';
        const cfg=JSON.parse(localStorage.getItem(key)||'{}');
        Object.assign(cfg,{kmMuc:'chien',kmBoRieng:true,kmTuDong:false,kmBuildTuDong:false,kmDuDoan:false,kmDauGia:false,
          kmBuild:null,kmShops:{seed:String(r.seed)+'|'+String(r.namBatDau),ds:{fixture:{
            slot:r.viTri,nam:Math.floor(r.nam),ten:'Tiệm thử',of:{[id]:100},dv:'linh thạch'
          }}}});
        localStorage.setItem(key,JSON.stringify(cfg));
        return {key,cfg};
      }, !!process.env.V8_TEST_RESTORE);
      if (!process.env.V8_TEST_RESTORE)
        await page.addInitScript(({key,cfg})=>localStorage.setItem(key,JSON.stringify(cfg)),fixtureConfig);

      await page.reload();
      await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:20000});
      const self=page.getByRole('button',{name:'Bản thân',exact:true});
      if(!await self.isVisible()) await openV8Panel(page);
      await self.dispatchEvent('click', {}, {timeout:10000});
      await page.getByRole('button',{name:'Kinh mạch',exact:true}).dispatchEvent('click',{}, {timeout:8000});

      const list = page.getByText(/Chi tiết kế hoạch/).filter({visible:true}).first();
      const item = page.getByText(/^Bước .+ Vô Minh Kiếm/).filter({visible:true}).first();
      const initial = page.getByRole('button', { name: /Lập build mục tiêu$/ });
      if (!await initial.isVisible()) {
        await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click', {}, { timeout: 8000 });
      }
      await initial.dispatchEvent('click', {}, { timeout: 8000 });
      await page.locator('[data-khung="km_build_mon"], [data-htt-saved-plan]').first().waitFor({ timeout: 20000 });
      if (await page.locator('[data-khung="km_build_mon"]').count()) await openV8Fold(page, 'km_build_mon');
      await list.waitFor({ timeout: 20000 });
      await item.waitFor({ timeout: 5000 });
      const timestamp = () => JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg')).kmBuild?.t;
      if (process.env.V8_TEST_RESTORE !== 'baseline') {
        const initialTime = await page.evaluate(timestamp);
        await page.getByRole('button', { name: /Lập lại build mục tiêu$/ }).dispatchEvent('click', {}, { timeout: 8000 });
        await page.waitForFunction(old => JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg')).kmBuild?.t > old,
          initialTime, { timeout: 20000 });
        // Switch away and back so the assertions see a newly rendered panel.
        await page.getByRole('button', { name: 'Tu hành', exact: true }).dispatchEvent('click');
        await page.getByRole('button', { name: 'Bản thân', exact: true }).dispatchEvent('click');
        await page.getByRole('button', { name: 'Kinh mạch', exact: true }).dispatchEvent('click', {});
        await openV8Fold(page, 'km_build');
        if (await page.locator('[data-khung="km_build_mon"]').count()) await openV8Fold(page, 'km_build_mon');
        await list.waitFor({timeout:10000}).catch(async error => {
          const body = (await page.locator('body').innerText()).split('\n')
            .filter(line => /Lập|Build mục tiêu|Vô Minh Kiếm|Điều kiện vận hành/.test(line)).slice(-16);
          throw Error('Thiếu danh sách sau Lập lại · ' + body.join(' | '), {cause:error});
        });
        await item.waitFor({ timeout: 5000 });
      }
      if (process.env.V8_TEST_RESTORE) {
        const cfg = () => JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg'));
        const redraw = async () => {
          const self = page.getByRole('button',{name:'Bản thân',exact:true});
          if (!await self.isVisible()) await openV8Panel(page);
          const idle = page.getByRole('button',{name:'Tu hành',exact:true});
          if (await idle.isVisible()) await idle.dispatchEvent('click');
          await self.dispatchEvent('click');
          await page.getByRole('button',{name:'Kinh mạch',exact:true}).dispatchEvent('click');
          if (!await page.getByRole('button',{name:/Lập(?: lại)? build mục tiêu$/}).isVisible())
            await page.getByText(/Build mục tiêu$/).first().dispatchEvent('click');
          if (await page.locator('[data-khung="km_build_mon"]').count()) await openV8Fold(page, 'km_build_mon');
        };
        const switchTo = async index => {
          const button = page.getByRole('button',{name:'Đổi sang Bộ ' + (index + 1),exact:true});
          if (!await button.isVisible()) await openV8Fold(page, 'km_bo');
          await button.dispatchEvent('click');
          await page.waitForFunction(index => game.state.run.nhanVat.kinhMach.activeLoadout === index &&
            JSON.parse(localStorage.getItem('mod:ho_tro_tan_thu_tm_v8:cfg')).kmBoAct === index,index,{timeout:12000});
          await redraw();
        };
        const saved = await page.evaluate(timestamp);
        console.log('Đã có kế hoạch tổng hợp', saved);
        await switchTo(1);
        assert.equal(await item.count(), 0);
        assert.equal(await page.evaluate(cfg).then(c => c.kmBuild?.t), undefined);
        await switchTo(0);
        console.log('Đã đổi bộ A → B → A');
        assert.equal(await page.evaluate(timestamp), saved);
        if (process.env.V8_TEST_RESTORE === 'baseline') {
          console.log('8.12.5 số dòng sau A → B → A:', await item.count());
          await page.reload();
          await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat);
          await redraw();
          assert.equal(await page.evaluate(timestamp), saved);
          assert.equal(await item.count(), 0, '8.12.5 loses the rendered list after reloading');
          console.log('8.12.5: saved plan persisted but item list vanished after reload');
          return;
        }
        await item.waitFor({timeout:8000});
        await page.evaluate(() => {
          const key='mod:ho_tro_tan_thu_tm_v8:cfg';
          const c=JSON.parse(localStorage.getItem(key));
          c.kmShops.ds={};
          localStorage.setItem(key,JSON.stringify(c));
        });
        await page.reload();
        await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat);
        await redraw();
        await item.waitFor({timeout:8000});
        console.log('Reload giữ đúng danh sách');
        const restored = page.locator('[data-htt-saved-plan="0"]');
        assert.match(await restored.innerText(), /Chưa xác minh nguồn hoặc giá/);
        assert.doesNotMatch(await restored.innerText(), /100 linh thạch/);
        // Ngay sau khi tải lại, mod có thể đang tự tính nên báo "đợi vài giây rồi bấm lại": làm đúng như lời báo.
        const reason = page.getByText(/Chưa lập được build mới/).first(), busy = page.getByText(/Mod đang tính kinh mạch, đợi vài giây/).first();
        for (let i = 0; i < 4 && !await reason.isVisible(); i++) {
          await page.getByRole('button',{name:/Lập lại build mục tiêu$/}).dispatchEvent('click');
          await reason.or(busy).first().waitFor({timeout:20000});
          if (!await reason.isVisible()) await page.waitForTimeout(5000);
        }
        await reason.waitFor({timeout:20000});
        assert.equal(await page.evaluate(timestamp), saved);
        await item.waitFor({timeout:8000});
        await page.evaluate(() => { game.state.run.nhanVat.tuiDo['item.vo_minh_kiem']=1; });
        await redraw();
        await page.getByText(/đủ các món|đã đủ đồ|đủ món/i).first().waitFor({timeout:8000});
      }
      if (process.env.V8_TEST_SOURCES === '1') {
        const source = item.locator('xpath=..').getByText('Tra tất cả nguồn', { exact:true });
        await source.dispatchEvent('click', {}, { timeout:8000 });
        await page.getByText(/Đã thấy năm .*Tiệm thử.*100 linh thạch/).first().waitFor({ timeout:8000 });
        const heLo = page.getByRole('button', { name:/Hé lộ/ }).first();
        if (await heLo.getAttribute('aria-pressed') !== 'true') await heLo.dispatchEvent('click');
        await page.getByRole('button', { name:'Thêm', exact:true }).last().click();
        const guide = page.getByRole('button', { name:'Hướng dẫn', exact:true }).last();
        if (await guide.isVisible()) await guide.click();
        await page.getByText(/Hướng dẫn sử dụng|Bắt đầu nhanh|Giới thiệu/i).first().waitFor({ timeout:8000 });
        assert.equal(await page.getByText(/Hé lộ · Tỷ lệ và phẩm đột phá/).count(), 0);
      }
      assert.deepEqual(errors, []);
      return;
    }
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
    await page.getByRole('button', { name: 'Bản thân', exact: true }).dispatchEvent('click', {}, { timeout: 12000 });
    await page.getByRole('button', { name: 'Kinh mạch', exact: true }).dispatchEvent('click', {}, { timeout: 8000 });
    const settings = page.getByText(/Cách xếp$/).first();
    const combat=page.getByRole("button",{name:"Chiến đấu",exact:true}).last();
    if(!await combat.isVisible()) await settings.dispatchEvent("click",{},{timeout:5000});
    await combat.dispatchEvent("click",{},{timeout:5000});
    await openV8Fold(page, 'km_build');
    await openV8Fold(page, 'km_build_dk');
    const preview=page.getByRole("button",{name:"So đồ có sẵn · chỉ xem",exact:true});
    await preview.dispatchEvent("click",{},{timeout:8000});

    await page.getByText(/Bộ 2 trống.*Mốc Bộ 1/).waitFor({timeout:10000});
    assert.deepEqual(errors, []);
  }
});
