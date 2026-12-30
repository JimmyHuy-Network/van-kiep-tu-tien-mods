// Cài ZIP qua Mods vào hồ sơ mới. Trận thử nằm trong bộ nhớ, dùng cùng fixture và seed cho mỗi ZIP.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {browserFor, gameUrl, openV8Panel} = require('./v8-support.cjs');
const {routeGame} = require('./game-http.cjs');
const samples = require('../data/build-mauV2.json');

const v8 = 'ho_tro_tan_thu_tm_v8';
const standalone = 'ho_dao_build';
const live = process.env.BUILD_TEST_GAME_VERSION || '0.3.6c';
const useProxy = process.env.BUILD_TEST_USE_HTTPS_PROXY === '1';
const baseline = process.env.BUILD_ROUTE_BASELINE_ZIP;
const v8Zip = process.env.V8_TEST_ZIP;
const standaloneZip = process.env.BUILD_TEST_ZIP;
const longOnly = process.env.BUILD_ROUTE_LONG === '1';
const bloodOnly = process.env.BUILD_ROUTE_BLOOD === '1';
const manual = {
  cheDo:'tt', kmTuDong:false, kmBuildTuDong:false, kmMuc:'chien', kmKieu:'nhanh',
  kmBamMau:false, khoaBo:false, khoaBuild:false, mauRepo:false, mauTuChat:false,
};
const probeCases = [
  {school:'kiem', realm:1, he:'kim', body:'the_chat.kiem_cot',
    first:'item.thiet_kiem', extra:['item.thanh_phong_kiem', 'item.canh_kim_quyet','item.thanh_van_kiem_quyet']},
  {school:'ngu_thu', realm:2, he:'moc', body:'the_chat.kiem_cot',
    first:'item.thiet_kiem', extra:['item.bach_thu_linh_bai']},
  {school:'ma_huyet', realm:4, he:'am', body:'the_chat.kiem_cot',
    first:'item.thiet_kiem', extra:[]},
];
const bloodCases = [
  {school:'ma_huyet', realm:3, he:'thuy', body:'the_chat.huyen_vu', direction:'auto', narrow:true},
  {school:'ma_huyet', realm:3, he:'kim', body:'the_chat.kiem_cot', direction:'phai:ma_huyet', narrow:true},
].map(options => ({...options, first:'item.huyet_vu_thuat',
  stock:['huyet_vu_thuat','huyet_trieu_quyet','duong_huyet_quyet','huyet_bao_chi','te_huyet_chuong',
    'huyet_anh_chi','thu_huyet_tram','huyen_am_sa_y','tai_than_tu_van_kinh','plum_blossom_three_movements'].map(id => 'item.' + id),
}));
const button = (root, name) => root.getByRole('button', {name, exact:typeof name === 'string'});
const press = loc => loc.dispatchEvent('click');

async function start(browser, id, zip) {
  const context = await browser.newContext({
    locale:'vi-VN', viewport:{width:390,height:844}, isMobile:true, hasTouch:true, serviceWorkers:'block',
  });
  try {
    await routeGame(context, {useProxy});
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({id, manual}) => {
      Math.random = () => 0.42;
      if (sessionStorage.getItem('build-route-configured')) return;
      localStorage.setItem('mod:' + id + ':xoa6', '1');
      localStorage.setItem('mod:' + id + ':cfg', JSON.stringify(manual));
      sessionStorage.setItem('build-route-configured', '1');
    }, {id, manual});
    const res = await page.goto(gameUrl, {waitUntil:'domcontentloaded', timeout:60000});
    assert(res?.ok());
    assert.equal(new URL(page.url()).origin, new URL(gameUrl).origin);
    const asset = await page.locator('script[src^="/assets/index-"]').first().getAttribute('src');
    await press(button(page, 'Vào game'));
    const skip = page.getByText('Bỏ qua', {exact:true}).first();
    await press(skip);
    await press(page.getByText('Cấu hình', {exact:true}).last());
    assert.equal((await page.locator('body').innerText()).match(/Phiên bản (\d+\.\d+\.\d+[a-z]*)/)?.[1],live);
    await press(button(page, /(?:^|\s)Mods(?:\s|$)/i).filter({visible:true}).first());
    await press(button(page, 'Cài mod'));
    await button(page, 'Chọn tệp .zip / .js').waitFor();
    const contents = readFileSync(zip);
    console.log(id, live, createHash('sha256').update(contents).digest('hex'));
    await page.locator('.mod-install input[type=file]').setInputFiles({
      name:id + '.zip', mimeType:'application/zip', buffer:contents,
    });
    const name = id === standalone ? 'Hộ Đạo Build' : 'Hỗ Trợ Tân Thủ (bản Huy V8)';
    const confirm = page.getByText('Cài ' + name + '?', {exact:true});
    await confirm.waitFor();
    await press(button(page, 'Cài').last());
    await confirm.waitFor({state:'hidden'});
    await press(button(page, 'Tải lại').last());
    const begin = button(page, 'Khởi đầu');
    await skip.or(begin).first().waitFor({timeout:60000});
    if (await skip.isVisible()) await press(skip);
    const consent = page.getByRole('checkbox',{name:/Tôi đồng ý/});
    if (await consent.isVisible()) await consent.check();
    await press(begin);
    await page.waitForFunction(id => window.game?.state?.run?.nhanVat &&
      window.tuTienMods?.some(mod => mod.id === id), id, {timeout:65000});
    const tip = button(page,'Tắt gợi ý');
    if (await tip.isVisible()) await press(tip);
    return {context,page,errors,asset};
  } catch (error) {
    await context.close();
    throw error;
  }
}

async function fixture(page, options) {
  const hinted = samples.tran[options.school]?.[options.realm]?.mon?.map(([id]) => id) || [];
  return page.evaluate(async ({school, realm, he, body, first, extra, hinted, narrow, stock:stockOverride}) => {
    // Use the live private-name registry. Public mod compatibility still supports old names.
    window.buildRouteNative = key => {
      const [names, get] = __tuTienPatch['core/' + key], fns = get();
      return Object.fromEntries(names.split(',').map((name, i) => [name, fns[i]]));
    };
    const K = window.buildRouteNative('character/meridians'), ct = game.env.content;
    const nv = game.state.run.nhanVat;
    Object.assign(nv,{canhGioi:realm,tieuCanhGioi:3,theChat:body,linhCan:{pham:'thien',he:[he]},thuongThe:0});
    delete nv.path;
    delete nv.pathShift;
    if (school === 'ma_huyet') nv.path = 'ta';
    if (stockOverride) Object.assign(nv.chiSo,{tam_ma:21,dao_tam:50});
    const km = nv.kinhMach = K.createMeridians(ct.theChat.get(body), nv.linhCan,
      {int:()=>42,pick:a=>a[0],shuffle:a=>a},ct.linhCan.get('linh_can.thien'));
    km.trangThai = K.templateOf(ct,nv).vung.map(zone => zone >= 0 && zone <= realm - Number(narrow || false) ? 'thong' : 'an');
    const members = [...ct.items.values()].filter(item => K.isPiece(item) && item.canh_gioi <= realm &&
      (item.tag?.includes(school) || school === 'ngu_thu' && item.ngu_linh?.loai === 'thu'));
    members.sort((a,b) => b.canh_gioi - a.canh_gioi || b.pham_cap - a.pham_cap || a.id.localeCompare(b.id));
    const art = members.filter(item => K.pieceKind(item) === 'tam_phap').slice(0,3);
    const weapons = members.filter(item => item.chieu?.uy > 0).slice(0,5);
    const stock = [...new Set(stockOverride || [first,...extra,...hinted,...art.map(i=>i.id),...weapons.map(i=>i.id)])]
      .filter(id => ct.items.has(id) && ct.items.get(id).canh_gioi <= realm);
    if (stockOverride && stock.length !== stockOverride.length) throw Error('Thiếu món: ' + stockOverride.filter(id => !stock.includes(id)).join(', '));
    nv.tuiDo = Object.fromEntries(stock.map(id=>[id,1]));
    km.daLinhNgo = stock.slice();
    km.manh = [];
    const initial = K.validPlacements(nv,ct,first,[0,1,2,3]).find(piece => {
      km.manh = [piece];
      return K.computeMeridianEffects(nv,ct).manh[0]?.thong;
    });
    if (!initial) throw Error('Không dựng được mảnh mở đầu ' + first);
    km.manh = [initial];
    if (stockOverride) {
      const smallCore = 'item.duong_huyet_quyet';
      const core = K.validPlacements(nv,ct,smallCore,[0,1,2,3]).find(piece => {
        km.manh = [initial,piece];
        return K.computeMeridianEffects(nv,ct).manh.every(p => p.thong);
      });
      if (!core) throw Error('Không dựng được lưới thử với Dưỡng Huyết Quyết');
      km.manh = [initial,core];
    }
    km.loadouts = [{pieces:km.manh.slice(),used:true},{pieces:[],used:true}];
    km.activeLoadout = 0;
    nv.lockedItems = [first];
    if (school === 'ngu_thu') {
      const beast = [...ct.enemies.values()].find(e => e.loai === 'yeu_thu' && e.canh_gioi === 0);
      nv.familiars = ['linh_thu','thu'].map(kind => ({id:'fixture-' + kind,kind,template:beast.id,realm:0,stage:0,
        exp:0,aptitude:1,element:'vo_sac',skills:[],traits:[],skillSlots:1,traitSlots:0}));
      nv.petSlot = 'fixture-linh_thu';
      nv.familiarSlots = ['fixture-thu'];
    } else {
      nv.familiars = [];
      nv.petSlot = null;
      nv.familiarSlots = [];
    }
    const result = await game.importSave(await game.exportSave());
    if (result) throw Error(result);
    if (stockOverride) {
      const {world} = game.readCtx();
      const slot = world.slots.find(s => {
        const place = world.info(s.id).diaDanh;
        return place?.loai === 'tong_mon' && place.phai === 'ma';
      });
      if (!slot) throw Error('Không tìm được tông Ma tu trên bản đồ thử');
      const run = game.state.run;
      delete run.tongMon;
      run.flags.mon_phai = slot.id;
    }
    return stock;
  }, {...options,hinted});
}

async function panel(page, id, school, direction = 'phai:' + school) {
  let root;
  if (id === standalone) {
    root = page.locator('#ho_dao_build_panel');
    if (!await root.isVisible()) await press(page.locator('#ho_dao_build_open'));
  } else {
    await openV8Panel(page);
    await press(button(page,'Bản thân'));
    await press(button(page,'Kinh mạch'));
    root = page.locator('.htt-win .htt-km');
  }
  await root.waitFor();
  const section = root.locator('[data-khung="km_mau"] > .htt-khung-dau').first();
  if (await section.getAttribute('aria-expanded') === 'false') await press(section);
  const picker = root.locator('[data-htt-chon-huong="0"]');
  await picker.selectOption(direction);
  assert.equal(await picker.inputValue(), direction);
  if (bloodOnly) {
    const heading = root.locator('[data-htt-huong]').first();
    assert.match(await heading.innerText(),direction === 'auto'
      ? /Ma tu.*theo phái của tông|Huyết tu.*theo cơ chế Huyết tu/i
      : /Huyết tu \(bạn chọn\)/i);
  }
  return root;
}

const snapshot = page => page.evaluate(() => {
  const {kinhMach,lockedItems} = game.state.run.nhanVat;
  return {active:kinhMach.activeLoadout, pieces:kinhMach.manh, other:kinhMach.loadouts?.[1], locks:lockedItems,
    demon:game.state.run.nhanVat.chiSo.tam_ma};
});

async function solve(page, root, candidate, mode = 'best') {
  const before = await snapshot(page);
  const preview = button(root,'✓ Áp dụng').first();
  const go = mode === 'best' ? root.locator('[data-htt-km-run-best]') : button(root,'Xếp theo mẫu');
  const started = Date.now();
  await press(go);
  await preview.waitFor({timeout:35000}).catch(async error => {
    throw new Error('Không hiện phương án ' + mode + '\n' + (await root.innerText()).slice(0,1800), {cause:error});
  });
  const solveMs = Date.now() - started;
  assert.deepEqual(await snapshot(page),before,'Bấm xem trước không đổi kinh mạch hoặc khóa');
  if (candidate) {
    const details = mode === 'mau' ? 'km_xem_mon' : 'km_xem_bang';
    const fold = root.locator(`[data-khung="${details}"] > .htt-khung-dau`).first();
    if (await fold.getAttribute('aria-expanded') === 'false') await press(fold);
    assert.match(await root.innerText(),/Ước tính Chiến đấu/i);
    const rect = await root.boundingBox();
    assert(rect.x >= -1 && rect.x + rect.width <= 391, JSON.stringify(rect));
  }
  await press(preview);
  await preview.waitFor({state:'hidden'});
  const after = await snapshot(page);
  assert.equal(after.active,before.active);
  assert.deepEqual(after.other,before.other);
  assert.deepEqual(after.locks,before.locks);
  assert.equal(after.demon,before.demon,'Áp kinh mạch không ghi Ma niệm mô phỏng');
  if (candidate) {
    const fixed = before.pieces.filter(p => before.locks.includes(p.item));
    for (const p of fixed) assert.deepEqual(after.pieces.find(q => q.item === p.item),p,'Giữ tọa độ mảnh khóa tay');
  }
  return {after,solveMs};
}

async function openFold(root, key) {
  const fold = root.locator(`[data-khung="${key}"]`);
  const header = fold.locator('> .htt-khung-dau').first();
  if (await header.getAttribute('aria-expanded') === 'false') await press(header);
  return fold;
}

async function bloodControls(page, root, id, direction, before, arranged) {
  const undo = button(root,'↶ Hoàn tác lần xếp trước');
  await press(undo);
  assert.deepEqual(await snapshot(page),before,'Hoàn tác trả đúng lưới xuất phát và khóa');
  const options = await openFold(root,'km_tc');
  const mode = options.locator('[data-htt-ma-mode="0"]');
  const preview = root.locator('[data-htt-km-preview-title]').locator('..');
  for (const name of ['Tăng','Giảm','Cân bằng']) {
    await press(button(mode,name));
    await press(root.locator('[data-htt-km-run-best]'));
    await button(root,'✓ Áp dụng').first().waitFor({timeout:35000});
    const estimate = await preview.locator('[data-htt-ma-preview]').innerText();
    assert.match(estimate,new RegExp('Ma niệm · ' + name + ' ·.*ngưỡng Ma hóa','s'));
    assert.deepEqual(await snapshot(page),before,'Xem trước ' + name + ' giữ lưới và Ma niệm thật');
    await press(button(root,'Hủy').first());
  }

  const boards = await openFold(root,'km_bo');
  await press(button(boards,'Đổi sang Bộ 2'));
  assert.equal((await snapshot(page)).active,1);
  await openFold(root,'km_tc');
  await press(button(options,'Du hành · Liễm tức'));
  await press(root.locator('[data-htt-km-run-best]'));
  const apply = button(root,'✓ Áp dụng').first();
  await apply.waitFor({timeout:35000});
  assert.match(await preview.locator('[data-htt-liem-tuc]').innerText(),/Liễm tức/);
  await press(apply);
  const travel = await snapshot(page);
  assert(travel.pieces.some(p => p.item === 'item.huyen_am_sa_y'),'Bộ đi đường dùng món Liễm tức có sẵn');
  assert.equal(travel.demon,before.demon);

  await openFold(root,'km_bo');
  await press(button(boards,'Đổi sang Bộ 1'));
  const restored = await snapshot(page);
  assert.deepEqual(restored.pieces,before.pieces);
  assert.deepEqual(restored.other.pieces,travel.pieces);
  await solve(page,root,true);
  const saved = await snapshot(page);
  assert(saved.pieces.some(p => ['item.huyet_trieu_quyet','item.duong_huyet_quyet'].includes(p.item)));
  assert.deepEqual(saved.other,restored.other);
  assert.deepEqual(saved.locks,arranged.locks);
  await page.evaluate(() => game.saveNow(game.state.run));
  await page.reload({waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(id => window.game?.state?.run?.nhanVat &&
    window.tuTienMods?.some(mod => mod.id === id), id, {timeout:65000});
  const reopened = await panel(page,id,'ma_huyet',direction);
  assert.deepEqual(await snapshot(page),saved,'F5 giữ cả hai bộ, khóa tay và Ma niệm thật');
  await openFold(reopened,'km_tc');
  assert.match(await reopened.locator('[data-htt-km-overview]').innerText(),/Mục tiêu: Chiến đấu/);
}

async function trials(page, school) {
  return page.evaluate(({school, longOnly, bloodOnly}) => {
    const api = window.buildRouteNative;
    const K = api('character/meridians'), S = api('combat/setup');
    const A = api('combat/autoCombat'), Action = api('combat/actions'), R = api('combat/result');
    const F = api('combat/familiar');
    const ctx = game.readCtx(), {content} = ctx, nv = ctx.run.nhanVat;
    const powers = K.computeMeridianEffects(nv,content).manh.map(p => ({
      id:p.item.id, factor:p.heSo, route:p.kinhLo, via:p.kinhLoDuong, active:p.thong,
    }));
    const ta = S.createPlayerSide(nv,content);
    const probe = {};
    const blood = bloodOnly ? api('combat/blood') : null;
    if (blood) probe.blood = {cap:blood.essenceCap(ta),focus:api('combat/bloodSeed').bloodFocusOf(ta)};
    if (school === 'kiem') {
      const W = api('combat/weapon');
      const copy = structuredClone(nv), km = copy.kinhMach;
      const first = 'item.thiet_kiem', second = 'item.thanh_phong_kiem';
      copy.tuiDo[first] = 1;
      copy.tuiDo[second] = 1;
      km.manh = [];
      function mount(id, source) {
        km.manh = source.slice();
        for (const piece of K.validPlacements(copy,content,id,[0,1,2,3])) {
          km.manh = [...source,piece];
          if (K.computeMeridianEffects(copy,content).manh.every(p => p.thong)) return;
        }
        throw Error('Không tìm được chỗ đặt ' + id + ' để thử Kiếm thế');
      }
      mount(first,[]);
      const alone = S.createPlayerSide(copy,content);
      mount(second,km.manh);
      const pair = S.createPlayerSide(copy,content);
      probe.sword = {
        single:W.swordCount(alone), singleRatio:W.swordReleaseRatio(alone),
        multiple:W.swordCount(pair), multipleRatio:W.swordReleaseRatio(pair),
        pieces:km.manh.map(p => p.item),
      };
    }
    if (school === 'ngu_thu') {
      const copy = structuredClone(nv);
      const removed = copy.kinhMach.manh.filter(p => {
        const item = content.items.get(p.item);
        return K.pieceKind(item) === 'tam_phap' && item.ngu_linh?.loai === 'thu';
      });
      copy.kinhMach.manh = copy.kinhMach.manh.filter(p => !removed.includes(p));
      const field = F.familiarSetup({...ctx,run:{...ctx.run,nhanVat:copy}},{}).roster
        .filter(f => f.state === 'field').map(f => f.familiarId);
      probe.familiar = {removed:removed.map(p=>p.item),field};
    }
    const rivalPool = [...content.enemies.values()].filter(i => i.canh_gioi === nv.canhGioi && !i.guong)
      .sort((a,b) => a.id.localeCompare(b.id));
    const one = (def, seed, durable, group = 'original', trialNv = nv, trialTa = ta) => {
      const req = {enemyId:def.id,batBuoc:false};
      const rival = S.createEnemyUnit({...def,tieu_canh_gioi:nv.tieuCanhGioi},content,req);
      if (rival.bac !== trialTa.bac) throw Error('Cảnh giới đối thủ lệch: ' + rival.bac + ' ≠ ' + trialTa.bac);
      // Stress regen with the same tougher practice unit for both ZIPs. Native combat still handles all effects.
      if (durable) {
        const power = bloodOnly ? 0.22 : 0.6;
        rival.khiHuyet = rival.khiHuyetToiDa = rival.khiHuyetThapNhat = Math.ceil(rival.khiHuyetToiDa * (bloodOnly ? 3 : 2));
        rival.spellPower *= power;
        if (rival.bodyPower != null) rival.bodyPower *= power;
        for (const skill of rival.chieu) skill.uy *= power;
      }
      const max = rival.khiHuyetToiDa;
      const fam = F.familiarSetup({...ctx,run:{...ctx.run,nhanVat:trialNv}},req);
      const battle = S.createCombat(structuredClone(trialTa),rival,req,seed,[],fam);
      if (blood) battle.fx = {frames:[]};
      Action.applyAction(battle,content,{loai:'giao_chien'});
      let minSpirit = battle.ta.linhLuc;
      let maxSeeds = 0, maxEssence = 0;
      for (let turn = 0; turn < 40 && !battle.ketThuc; turn++) {
        A.aiPlayerTurn(battle,content);
        minSpirit = Math.min(minSpirit,battle.ta.linhLuc);
        if (blood) {
          maxSeeds = Math.max(maxSeeds,battle.dich[0].bloodSeed || 0);
          maxEssence = Math.max(maxEssence,blood.essenceOf(battle.ta));
        }
      }
      const result = R.combatResult(battle,trialTa.bac);
      const round = (x,d=100) => Math.round(x*d)/d;
      const terminal = battle.ketThuc || null;
      const outcome = !terminal ? 'unfinished' : result.enemyFled ? 'enemy-fled' :
        terminal === 'het_hiep' ? 'round-cap' : result.boChay ? 'player-fled' :
        !result.thang ? 'loss' : battle.dich.every(foe => foe.khiHuyet <= 0) ? 'kill' : 'other-win';
      const bloodEvents = blood && {
        maxSeeds:round(maxSeeds),maxEssence:round(maxEssence),
        seedDrinks:battle.fx.frames.filter(f => /Huyết chủng rót về/.test(f.line)).length,
        spends:battle.fx.frames.filter(f => Number(f.line.match(/tế huyết: dùng (\d+(?:[.,]\d+)?) huyết nguyên/)?.[1].replace(',','.')) > 0).length,
        bursts:battle.fx.frames.filter(f => /Huyết bạo: .* sát thương/.test(f.line)).length,
        skills:[...new Set(battle.fx.frames.filter(f => f.actor === 'ta' && f.skill?.id).map(f => f.skill.id))],
      };
      return {group,outcome,terminal,enemy:def.id,seed,durable,enemyHp:max,rank:rival.bac,rounds:battle.hiep,
        won:!!result.thang,ended:!!battle.ketThuc,hp:round(battle.ta.khiHuyet/trialTa.khiHuyetToiDa),
        damage:round(1-battle.dich[0].khiHuyet/max),spirit:round(battle.ta.linhLuc),minSpirit:round(minSpirit),
        enemyFled:!!result.enemyFled,playerFled:!!result.boChay,
        roster:battle.familiars?.map(x=>x.familiarId) || [], ...(bloodEvents && {bloodEvents})};
    };
    const trials = [one(rivalPool[0],7049,false),one(rivalPool[1],8039,false),one(rivalPool[0],7049,true)];
    if (bloodOnly) {
      const cores = ['huyet_trieu_quyet','duong_huyet_quyet','tai_than_tu_van_kinh','plum_blossom_three_movements'];
      const gear = ['huyet_vu_thuat','huyet_bao_chi','te_huyet_chuong','thu_huyet_tram'];
      probe.coreComparisons = cores.map(core => {
        const copy = structuredClone(nv), km = copy.kinhMach;
        km.manh = [];
        km.trangThai.fill('thong');
        for (const id of [core,...gear].map(key => 'item.' + key)) {
          const base = km.manh.slice();
          const p = K.validPlacements(copy,content,id,[0,1,2,3]).find(piece => {
            km.manh = [...base,piece];
            return K.computeMeridianEffects(copy,content).manh.every(row => row.thong);
          });
          if (!p) throw Error('Không dựng được đối chứng tâm pháp: ' + id);
        }
        const side = S.createPlayerSide(copy,content);
        return {core,focus:api('combat/bloodSeed').bloodFocusOf(side),cap:blood.essenceCap(side),
          result:one(rivalPool[0],7049,true,'core',copy,side)};
      });
    }
    if (longOnly) {
      const pool = rivalPool.slice(2);
      const first = pool[Math.floor(pool.length / 3)], second = pool[Math.floor(pool.length * 2 / 3)];
      if (!first || !second || first === second) throw Error('Thiếu đối thủ giữ riêng');
      trials.push(one(first,10271,false,'holdout'),one(second,15733,true,'holdout'));
    }
    return {powers,spiritMax:ta.linhLucToiDa,spiritRegen:ta.linhLucMoiLuot,schoolPassive:ta.schoolPassive,probe,trials};
  }, {school, longOnly, bloodOnly});
}

test('Kinh lộ Chiến đấu qua ZIP trên game thật, cùng đối thủ và seed', {timeout:330000}, async t => {
  assert(baseline || v8Zip || standaloneZip, 'Đặt BUILD_ROUTE_BASELINE_ZIP, V8_TEST_ZIP hoặc BUILD_TEST_ZIP.');
  const browser = await browserFor(t);
  const oldRows = new Map();
  let gameAsset;
  for (const [id,zip,candidate] of [[v8,baseline,false],[v8,v8Zip,true],[standalone,standaloneZip,true]]) {
    if (!zip) continue;
    const {context,page,errors,asset} = await start(browser,id,path.resolve(zip));
    try {
      gameAsset ??= asset;
      assert.equal(asset,gameAsset,'Game thay asset giữa hai ZIP, cần đối chứng lại trên cùng bản dựng');
      console.log('Game JS', asset);
      const cases = bloodOnly ? (id === standalone ? bloodCases.slice(-1) : bloodCases) : id === standalone ? probeCases.slice(0,1) :
        longOnly ? probeCases.filter(o => o.school !== 'ngu_thu') : probeCases;
      for (const options of cases) {
        let firstGrid;
        const repeats = longOnly && id === v8 ? 2 : 1;
        for (let repeat = 1; repeat <= repeats; repeat++) {
          const bag = await fixture(page,options);
          const root = await panel(page,id,options.school,options.direction);
          const before = await snapshot(page);
          const {after,solveMs} = await solve(page,root,candidate || longOnly);
          const row = await trials(page,options.school);
          assert.equal(row.powers.length,after.pieces.length);
          assert(row.powers.length && row.powers.every(p=>p.active));
          if (bloodOnly) {
            const [stronger,weaker,finance,music] = row.probe.coreComparisons;
            assert(stronger.cap > weaker.cap && weaker.focus > 0);
            assert.equal(finance.focus,0);
            assert.equal(music.focus,0);
            if (candidate) {
              assert(row.probe.blood.focus > 0,'Bộ Chiến đấu giữ một Huyết Hải vận hành');
              assert(row.trials.some(trial => trial.bloodEvents.maxSeeds > 0),'Chiêu trong bộ đã gieo Huyết chủng trong trận native');
            }
          }
          if (options.school === 'kiem') {
            const sword = row.probe.sword;
            assert.equal(sword.single,1);
            assert.equal(sword.multiple,2);
            assert(sword.multipleRatio > sword.singleRatio,'Nhiều nguồn kiếm tăng uy Kiếm thế');
          }
          if (options.school === 'ngu_thu') {
            for (const result of row.trials) assert(result.roster.includes('fixture-thu'),'Ngự thú vẫn ra trận');
            assert(row.probe.familiar.removed.length > 0);
            assert(!row.probe.familiar.field.includes('fixture-thu'),'Bỏ tâm pháp làm Ngự thú không ra trận');
          }
          const instance = (options.direction || options.school) + '|' + repeat;
          const input = {bag, trials:row.trials.map(({group,enemy,seed,durable,rank,enemyHp}) =>
            ({group,enemy,seed,durable,rank,enemyHp}))};
          if (!candidate) oldRows.set(instance,input);
          if (candidate && oldRows.has(instance)) assert.deepEqual(input,oldRows.get(instance));
          const grid = JSON.stringify(after.pieces.slice().sort((a,b)=>a.item.localeCompare(b.item)));
          const sameGrid = firstGrid === undefined ? null : firstGrid === grid;
          firstGrid ??= grid;
          console.log(JSON.stringify({id,candidate,school:options.school,realm:options.realm,repeat,sameGrid,
            direction:options.direction,bag,solveMs,pieces:after.pieces,...row}));
          if (bloodOnly && candidate && id === standalone)
            await bloodControls(page,root,id,options.direction,before,after);
        }
        if (id === standalone && !bloodOnly) {
          await fixture(page,options);
          const another = await panel(page,id,options.school);
          const targetFold = another.locator('[data-khung="km_build"] > .htt-khung-dau');
          if (await targetFold.getAttribute('aria-expanded') === 'false') await press(targetFold);
          const arrange = button(another,/Lập (?:lại )?build mục tiêu/i).filter({visible:true}).first();
          await press(arrange);
          await page.waitForFunction(() => ![...document.querySelectorAll('#ho_dao_build_panel button')]
            .some(node => /Lập (?:lại )?build mục tiêu/i.test(node.textContent) &&
              node.getAttribute('aria-disabled') === 'true'));
          const still = await snapshot(page);
          assert.equal(still.pieces.length,1,'Lập Build mục tiêu chỉ xem trước');
          const targetResult = another.locator('[data-khung="km_build_bang"] > .htt-khung-dau');
          if (await targetResult.count()) {
            if (await targetResult.getAttribute('aria-expanded') === 'false') await press(targetResult);
            assert.match(await another.innerText(),/Ước tính Chiến đấu/i);
          }
          await solve(page,another,candidate,'mau');
        }
      }
      assert.deepEqual(errors,[]);
    } finally {
      await context.close();
    }
  }
});
