const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, openV8Fold, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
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

test('V8: Xếp theo mẫu qua ZIP trên game thật', { timeout: 1800000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  const buffer = readFileSync(testZip);
  const sha = require("node:crypto").createHash("sha256").update(buffer).digest("hex");
  const version = process.env.V8_TEMPLATE_VERSION || manifestField("version");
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
    await page.getByText('Cấu hình', { exact: true }).last().dispatchEvent('click');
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
    const button=name=>page.getByRole('button',{name,exact:true});
    const picker=page.locator('select:has(option[value="phai:ngu_thu"])').first();
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(()=>resolve()),0))));
    async function build(key) {
      await openV8Panel(page);
      await button('Bản thân').dispatchEvent('click');
      await button('Kinh mạch').dispatchEvent('click');
      await settle();
      if (!await picker.isVisible()) await page.locator('[data-khung="km_mau"] > .htt-khung-dau').dispatchEvent('click');
      if (key) await choose(key);
      await openV8Fold(page, 'km_mau_mon');
    }
    async function choose(key) {
      await picker.selectOption('phai:'+key);
      await settle();
      assert.equal(await picker.inputValue(),'phai:'+key);
    }
    console.log({sha,version,gameVersion});
    const key='mod:ho_tro_tan_thu_tm_v8:cfg';
    const accessory='item.bach_thu_linh_bai';
    const setup=async (ids=[],blocked=false)=>page.evaluate(async({ids,blocked,key,accessory})=>{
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
      const all=[accessory,'item.duong_thu_quyet',...ids];
      nv.tuiDo=Object.fromEntries(all.map(id=>[id,1]));
      nv.lockedItems=[accessory];
      km.daLinhNgo=all;
      if (blocked) km.trangThai.fill('an');
      else {
        for(const pos of K.validPlacements(nv,c,accessory,[0,1,2,3])) {
          km.manh=[pos];
          if(K.tinhKinhMach(nv,c).manh.some(m=>m.thong)) break;
          km.manh=[];
        }
        if (!km.manh.length) throw Error('Missing accessory fixture');
      }
      km.loadouts=[{pieces:km.manh.slice(),used:true},{pieces:[],used:true}];
      km.activeLoadout=0;
      const r=game.state.run;
      const seed=String(r.seed)+'|'+String(r.namBatDau);
      const cfg=JSON.parse(localStorage.getItem(key)||'{}');
      Object.assign(cfg,{kmMoc:null,kmMauBo:{0:'phai:kiem'},kmMau:true,khoaBuild:false,khoaBo:false,kmTuDong:false,kmBuildTuDong:false,kmChot:true,
        kmBuild:{seed,plan:[{item:'item.duong_hon_quyet'}],mua:['item.duong_hon_quyet']}});
      const err=await game.importSave(await game.exportSave());
      if(err) throw Error(String(err));
      // Import normalizes unopened cells to the current realm. Obstruct them after import.
      if(blocked){
        const v=game.state.run.nhanVat;
        v.kinhMach.trangThai.fill('tac');
        if([...K.validPlacements(v,c,ids[0],[0,1,2,3])].length) throw Error('Native placement still available');
      }
      return {key,cfg};
    },{ids,blocked,key,accessory});
    const fixture=await setup();
    await page.addInitScript(({key,cfg})=>{
      if (!sessionStorage.getItem('fixture')) {
        localStorage.setItem(key,JSON.stringify(cfg));
        sessionStorage.setItem('fixture','1');
      }
    },fixture);
    const reload=async()=>{
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:60000});
    };
    await reload();
    await build('kiem');
    const sample=async()=>page.getByText(/^Bây giờ · Hóa Thần/).first().evaluate(el=>{
      const rows=[...el.parentElement.querySelectorAll(':scope > div > span')].map(n=>n.textContent);
      return [...game.env.content.items.values()].filter(it=>rows.some(line=>line.includes(': '+it.ten+' (') && line.includes(' — '))).map(it=>[it.id,it.ten]);
    });
    const pairs=await sample();
    console.log(pairs);
    const ids=pairs.map(([id])=>id);
    assert(ids.length>=2 && !ids.includes(accessory));
    const modeSelect=page.getByRole('combobox',{name:'Chế độ Tự xếp',exact:true});
    assert.equal(await modeSelect.inputValue(),'tot');
    assert.equal(await page.locator('[data-htt-km-run-best]').count(),1);
    await modeSelect.selectOption('mau');
    assert.equal(await page.locator('[data-htt-km-run-best]').count(),0);
    const find=button('Xếp theo mẫu');
    const result=page.locator('[data-htt-km-template-result]');
    const apply=result.getByRole('button',{name:/Áp dụng/});
    const snapshot=()=>page.evaluate(key=>{
      const nv=game.state.run.nhanVat, km=nv.kinhMach;
      const cfg=JSON.parse(localStorage.getItem(key));
      return {pieces:km.manh,board:km.activeLoadout,other:km.loadouts[1],locked:nv.lockedItems,
        stock:nv.tuiDo,money:nv.linhThach,target:cfg.kmBuild,pinned:cfg.kmChot};
    },key);
    async function preview(expected) {
      const before=await snapshot();
      if(await modeSelect.inputValue()!=='mau') await modeSelect.selectOption('mau');
      await find.click({timeout:60000});
      // Mod vẽ lại mục trong lúc tính, nên chờ nút mở lại chứ không chờ chữ báo biến mất.
      await page.waitForFunction(()=>{
        const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Xếp theo mẫu');
        return b && !b.disabled && !b.parentElement.innerText.includes('Đang tìm cách xếp món đang có');
      },null,{timeout:90000});
      await settle();
      if (await result.locator('[data-khung="km_xem_bang"]').count()) {
        await openV8Fold(page, 'km_xem_bang');
        await openV8Fold(page, 'km_xem_mon');
      }
      const text=await result.innerText();
      console.log(text.slice(0,340));
      assert.match(text,expected);
      assert.deepEqual(await snapshot(),before);
      return text;
    }
    const initial=await snapshot();
    assert.deepEqual(initial.target,fixture.cfg.kmBuild);
    assert.equal(initial.pinned,true);
    await preview(/Không có món nào/);
    assert.equal(await apply.count(),0);
    const view=async n=>{
      await page.getByRole('button',{name:new RegExp('^Bộ '+n+' ·')}).first().dispatchEvent('click');
      await settle();
      await choose('kiem');
    };
    await view(2);
    // Chỉ xem mẫu Bộ 2 không được chuyển đích tự xếp khỏi Bộ 1 đang dùng.
    assert(await find.isEnabled());
    assert.deepEqual(await snapshot(),initial);
    await view(1);
    for (const mode of ['partial','all','blocked']) {
      const own=mode==='all'?ids:ids.slice(0,1);
      await setup(own,mode==='blocked');
      await build('kiem');
      const before=await snapshot();
      const actual=await sample();
      assert.deepEqual(actual,pairs);
      console.log(mode);
      if(mode==='blocked') {
        await preview(/Chưa tìm được bố cục/);
        assert.equal(await apply.count(),0);
        continue;
      }
      const msg=await preview(/Xem trước/);
      assert.match(msg,/Giữ nguyên: Bách Thú Linh Bài/);
      assert.match(msg,/Chỉ số Trước → Sau[\s\S]*Món mẫu xếp Thông/);
      const comparison = result.locator('[data-htt-km-before-after]');
      assert.equal(await comparison.count(),1);
      assert.match(await comparison.innerText(),/→\s+\d/);
      assert.deepEqual(await snapshot(),before,'Xem trước không đổi kinh mạch');
      if(mode==='partial') {
        await modeSelect.selectOption('tot');
        assert.equal(await page.locator('[data-htt-km-run-best]').count(),1);
        assert.equal(await apply.count(),0);
        await modeSelect.selectOption('mau');
        assert.equal(await apply.count(),0,'Đổi chế độ bỏ phương án cũ');
        assert.deepEqual(await snapshot(),before);
        await preview(/Xem trước/);
      }
      if(mode==='partial'){
        assert(msg.includes('Chưa có:') && msg.includes(pairs[1][1]));
        await checkMobile(result,/Xem trước/);
        await result.getByRole('button',{name:'Hủy'}).click();
        assert.equal(await apply.count(),0);
        assert.deepEqual(await snapshot(),before);
        await preview(/Xem trước/);
        await page.evaluate(()=>game.state.run.nhanVat.tuiDo['item.duong_thu_quyet']++);
        await apply.click();
        assert.match(await result.innerText(),/đã đổi/);
        assert.deepEqual((await snapshot()).pieces,before.pieces);
        await page.evaluate(()=>game.state.run.nhanVat.tuiDo['item.duong_thu_quyet']--);
        await preview(/Xem trước/);
      } else assert(!msg.includes('Chưa có:'));
      await apply.click();
      await settle();
      const after=await snapshot();
      console.log(mode,after.pieces.map(p=>p.item));
      assert.deepEqual({...after,pieces:[]},{...before,pieces:[]});
      assert.deepEqual(after.pieces.filter(p=>p.item===accessory),before.pieces);
      assert(after.pieces.length>1);
      // Mẫu Hóa Thần nhiều món, mà một món khóa ngoài mẫu đã chiếm chỗ, nên có thể không vừa hết. Món nào không lên lưới thì phải được báo tên, không được im lặng bỏ qua.
      const left=own.filter(id=>!after.pieces.some(p=>p.item===id));
      console.log(mode,'không vừa',left);
      assert(left.length<=1,left.join());
      const told=(msg.match(/Chưa xếp Thông trong cách tìm được: (.*)\. Bấm lại/)||[])[1]||'';
      assert.equal(told,pairs.filter(([id])=>left.includes(id)).map(([,name])=>name).join(', '));
      assert.deepEqual(after.pieces.map(p=>p.item).sort(),[accessory,...own.filter(id=>!left.includes(id))].sort());
      assert(after.pieces.every(p=>p.item===accessory||own.includes(p.item)));
      assert.deepEqual(after.target,initial.target);
      await page.evaluate(()=>game.saveNow(game.state.run));
      await reload();
      assert.deepEqual(await snapshot(),after);
    }
    assert.deepEqual(errors,[]);
  }
});
