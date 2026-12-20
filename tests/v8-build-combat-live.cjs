const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { statSync } = require('node:fs');

test('V8: hiệu ứng Phù, Trận, Nho và Huyết qua ZIP trên game thật', { timeout: 150000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  assert(statSync(testZip).isFile());
  console.log(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(testZip)).digest('hex'));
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
    fileChooser.then((chooser) => chooser.setFiles(testZip)),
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
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:15000});
    const result = await page.evaluate(() => {
      const api = key => {
        const [list,get] = __tuTienPatch['core/'+key];
        return Object.fromEntries(list.split(',').map((n,i)=>[n,get()[i]]));
      };
      const items = [...game.env.content.items.values()];
      const P = api('character/schoolPassive'), A = api('combat/actions');
      const F = api('combat/formationBattle'), E = api('combat/edict'), B = api('combat/blood');
      const unit = () => ({bac:23,ten:'T',khiHuyet:1000,khiHuyetToiDa:1000,linhLuc:100,
        linhLucToiDa:100,hoThe:0,he:['kim'],chieu:[],schoolPassive:{}});
      const ta = unit(), foe = {...unit(),ma:'d0'};
      const state = {ta,dich:[foe],dongMinh:[],hiep:1,nhatKy:[]};
      const sources = ['uy_phu','phi_phu','tran_luc','huyet_nang','nho'].map(tag=>{
        const item=items.find(x=>x.pham_cap>=6 && (tag==='nho' ? x.tag?.includes(tag)&&x.loai==='cong_phap'&&!x.chieu : x.bi_dong_phai?.includes(tag)&& (tag!=='tran_luc'||x.loai==='cong_phap'&&!x.chieu)));
        if(!item)throw Error('Thiếu nguồn '+tag);
        P.addSchoolPassive(ta.schoolPassive,item,item.loai==='cong_phap'&&!item.chieu);
        return item.id;
      });
      const talisman=items.find(x=>x.loai==='phu_luc'&&x.tran?.chieu?.uy>0&&x.canh_gioi>=2);
      const power=[foe,ta].map(u=>A.uyPhu(talisman,u));
      const cost=[foe,ta].map(u=>A.unitTalismanCost(talisman,u));
      const board=items.find(x=>x.tran_phap?.kieu==='phong_ho'&&x.pham_cap===7);
      const ward=F.raiseFormation(state,'ta',{item:board.id,ten:board.ten,kind:'phong_ho',grade:7,locked:true});
      const redirected=F.wardRedirect(state,foe,{dang:'cong',scope:'single'},ta)?.ma===ward.eye;
      const v=game.env.content.items.get('item.khai_mong_thu').chieu.van_ngon;
      const move={uy:100,edict:{rules:[v.luat],turns:v.turns}};
      E.placeEdicts(state,ta,move);
      foe.evil=true;
      E.placeEdicts(state,foe,move);
      B.leechToEssence(state,ta,500);
      return {sources,talisman:talisman.id,power,cost,board:board.id,redirected,lock:ward.lock,
        max:ta.linhLucToiDa,cap:F.formationCap(state,'ta'),slots:E.edictSlots(state,'ta'),
        rules:state.edicts.map(x=>[x.side,x.rule]),blood:ta.bloodEssence,bloodCap:B.essenceCap(ta)};
    });
    console.log(result);
    assert(result.power[1]>result.power[0] && result.cost[1]<result.cost[0]);
    assert(result.redirected && result.lock>0 && result.max===100-result.lock && result.cap===3);
    assert.equal(result.slots,3);
    assert.deepEqual(result.rules,[['dich','no_heal']]);
    assert.equal(result.blood,400);
    assert.equal(result.bloodCap,result.blood);
    const flames = await page.evaluate(async () => {
      const g = game, ct = g.env.content, nv = g.state.run.nhanVat;
      const api = key => {
        const [names, get] = __tuTienPatch['core/' + key];
        return Object.fromEntries(names.split(',').map((n,i) => [n,get()[i]]));
      };
      const F = api('character/fire'), K = api('character/kinh_mach');
      const id = 'item.huyen_am_hac_hoa';
      nv.canhGioi = 5;
      nv.linhCan = {pham:'thien',he:['hoa']};
      nv.theChat = 'the_chat.kiem_cot';
      nv.tuiDo[id] = 1;
      nv.fire = {id, tier:1, refined:false};
      const bagOnly = !!F.activeFire(nv, ct);
      nv.fire.refined = true;
      const fire = F.activeFire(nv, ct);
      const probe = (he, active = fire) => {
        const out = F.buffSkillWithFire({he, dang:'cong', uy:100}, active);
        return [Math.round(out.uy * 10) / 10, out.pierce || 0];
      };
      const pure = probe(['hoa']), dark = probe(['am']), mixed = probe(['hoa','am']), neutral = probe(['vo_sac']);
      const compatible = ['item.thai_duong_chan_hoa','item.niet_ban_phuong_hoa'].map(id =>
        probe(['hoa'], F.describeFire(nv, ct, {id,tier:1,refined:true}))[0]);
      const km = nv.kinhMach = K.taoKinhMach(ct.theChat.get(nv.theChat), nv.linhCan,
        {int:()=>42,pick:a=>a[0],shuffle:a=>a},ct.linhCan.get('linh_can.thien'));
      km.trangThai.fill('thong');
      for (const item of ct.items.values()) {
        if (!item.chieu || item.he?.join() !== 'hoa' || item.canh_gioi > 5 || !K.laManh(item)) continue;
        nv.tuiDo[item.id] = Math.max(1,nv.tuiDo[item.id] || 0);
        const p = K.validPlacements(nv,ct,item.id,[0,1,2,3]).find(p => {
          km.manh = [p];
          return K.tinhKinhMach(nv,ct).manh[0]?.thong;
        });
        if (p) { km.manh = [p]; break; }
        km.manh = [];
      }
      if (!km.manh.length) throw Error('Không tìm thấy chiêu thuần Hỏa gắn Thông cho fixture');
      const error = await g.importSave(await g.exportSave());
      if (error) throw Error(String(error));
      return {bagOnly,pure,dark,mixed,neutral,compatible,
        schools:[...ct.schools.keys()].map(id=>id.replace(/^school\./,''))};
    });
    assert.equal(flames.bagOnly,false);
    assert.deepEqual(flames.pure,[100,0]);
    assert(flames.dark[0]>100 && flames.dark[1]>0);
    assert.deepEqual(flames.mixed,flames.dark);
    assert(flames.neutral[0]>100 && flames.neutral[0]<flames.dark[0] && flames.neutral[1]===0);
    assert(flames.compatible.every(x=>x>100));
    await openV8Panel(page);
    await page.getByRole('button',{name:'Tu hành',exact:true}).dispatchEvent('click');
    await page.getByRole('button',{name:'Lộ trình',exact:true}).dispatchEvent('click');
    const guide = page.locator('[data-htt-path-guide]:visible');
    const options = await guide.getByLabel('Hướng tu để xem').locator('option').evaluateAll(xs=>xs.map(x=>x.value));
    assert.deepEqual(flames.schools.filter(id=>!options.includes(id)),[]);
    const diHoa = page.locator('[data-htt-flame-guide]:visible');
    await diHoa.getByText(/Đã luyện hóa · Huyền Âm Hắc Hỏa/).waitFor({timeout:10000});
    assert.match(await diHoa.innerText(), /Chiêu uy cao đang xét.*Hỏa/);
    assert.match(await diHoa.innerText(), /Huyền Âm Hắc Hỏa · không cộng uy chiêu này/);
    const more = diHoa.locator('summary').filter({hasText:'Huyền Âm Hắc Hỏa'});
    await more.dispatchEvent('click');
    await diHoa.getByText(/Khe núi hút gió/).waitFor({timeout:8000});
    await diHoa.getByText(/Có thể rơi từ Nhiếp Hồn Trưởng Lão/).waitFor({timeout:8000});
    assert.deepEqual(errors,[]);
  }
});
