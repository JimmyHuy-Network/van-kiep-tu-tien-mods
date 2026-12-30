// BUILD_TEST_OBJECTIVES=1 node --test --test-name-pattern='^Mục tiêu bộ' tests/build-live.cjs
const assert = require('node:assert/strict');

const ids = names => names.map(name => 'item.' + name);
const lock = 'item.thiet_kiem';
const shopItem = 'item.kim_suong_luyen_khi_kinh';
const stock = ids([
  'thiet_kiem', 'huyet_anh_chi', 'huyet_diem_ma_trao', 'cau_hon_toa', 'huyet_trao_cong',
  'am_cot_kiem', 'huyet_hoa_cham', 'thuc_huyet_liem', 'huyet_dang_tien',
  'hoa_huyet_dai_phap', 'am_huyet_ma_bat', 'tiem_lan_quyet', 'an_linh_chau',
  'bao_phac_quyet', 'tang_khi_quyet', 'tang_khi_ngoc_boi', 'tran_ban_liem_tuc',
]);
const clean = {
  kmTuDong:false, kmBuildTuDong:false, khoaBuild:false, khoaBo:false, khoaMau:false, khoaTuDong:false,
  mauRepo:false, mauTuChat:false, kmKieu:'nhanh', kmMuc:'chien', kmMauBo:{0:'phai:ma_huyet',1:'phai:ma_huyet'},
};

async function seedCharacter(page, mods) {
  await page.evaluate(async ({mods, lock, stock, clean, shopItem}) => {
    const K = tuTien.core['character/meridians'] || tuTien.core['character/kinh_mach'];
    const calc = K.computeMeridianEffects || K.tinhKinhMach;
    const create = K.createMeridians || K.taoKinhMach;
    const {run} = game.state, ctx = game.readCtx(), nv = run.nhanVat, ct = ctx.content;
    Object.assign(nv, {canhGioi:2, tieuCanhGioi:3, path:'ta', kieuTuSi:'ma_huyet', theChat:'the_chat.pham_the',
      linhCan:{pham:'thien',he:['am','hoa']}});
    nv.chiSo.tam_ma = 65;
    const km = nv.kinhMach = create(ct.theChat.get(nv.theChat), nv.linhCan,
      {int:() => 42, pick:a => a[0], shuffle:a => a}, ct.linhCan.get('linh_can.thien'));
    km.trangThai.fill('thong');
    km.mau.fill('vo_sac');
    for (const id of stock) if (!ct.items.has(id)) throw Error('Thiếu món thử ' + id);
    nv.tuiDo = Object.fromEntries(stock.map(id => [id, 1]));
    km.daLinhNgo = stock;
    const first = [...K.validPlacements(nv, ct, lock, [0,1,2,3])].find(pos => {
      km.manh = [pos];
      return calc(nv, ct).manh.some(piece => piece.thong);
    });
    if (!first) throw Error('Không đặt được món khóa');
    km.loadouts = [{pieces:[first],used:true}, {pieces:[],used:true}];
    km.activeLoadout = 0;
    nv.lockedItems = [lock];
    const X = tuTien.core['world/exposure'], profile = {...ctx,run};
    const sites = [...ctx.world.slots.values()].map(slot => slot.id);
    const contested = sites.find(id => X.exposureSite(profile, id) && X.detectChance(profile, id) > 0);
    if (!contested) throw Error('Không có đất chính đạo để thử');
    run.viTri = contested;
    nv.linhThach = 99999;
    for (const id of mods) {
      const key = 'mod:' + id + ':cfg';
      const cfg = {...JSON.parse(localStorage.getItem(key) || '{}'), ...clean};
      cfg.daChao = window.tuTienMods.find(mod => mod.id === id)?.version;
      cfg.kmMauKiep = JSON.stringify([run.seed + '|' + run.namBatDau, run.kiep]);
      cfg.kmDuDoan = false;
      cfg.kmShops = {seed:run.seed + '|' + run.namBatDau, ds:{
        fixture:{ten:'Kệ thử Liễm tức', dv:'linh thạch', of:{[shopItem]:123}, slot:run.viTri, nam:Math.floor(run.nam)},
      }};
      localStorage.setItem(key, JSON.stringify(cfg));
    }
    await game.saveNow(run);
  }, {mods, lock, stock, clean, shopItem});
}

async function exposure(page) {
  return page.evaluate(() => {
    const K = tuTien.core['character/meridians'] || tuTien.core['character/kinh_mach'];
    const P = tuTien.core['character/path'], X = tuTien.core['world/exposure'], ctx = game.readCtx();
    const km = (K.computeMeridianEffects || K.tinhKinhMach)(ctx.run.nhanVat, ctx.content);
    const righteous = {...ctx, run:{...ctx.run, nhanVat:{...ctx.run.nhanVat, path:'chinh'}}};
    const safe = [...ctx.world.slots.values()].map(slot => slot.id).find(id => !ctx.world.info(id).phe);
    return {anTuc:P.concealment(km), chance:X.detectChance(ctx), safe:X.righteousDetectChance(righteous, safe),
      slot:ctx.run.viTri, ma:ctx.run.nhanVat.chiSo.tam_ma, pieces:km.manh.filter(p => p.thong).map(p => p.item.id)};
  });
}

async function nativeCombat(page, mode) {
  return page.evaluate(mode => {
    const get = key => tuTien.core[key];
    const K = get('character/meridians') || get('character/kinh_mach');
    const S = get('combat/setup'), A = get('combat/autoCombat'), R = get('combat/result'), P = get('character/path');
    const D = get('combat/demonBattle'), base = game.readCtx(), ct = base.content;
    const [names, extract, set] = __tuTienPatch['core/combat/demonBattle'];
    const index = names.split(',').indexOf('demonCast'), native = extract()[index];
    const enemyId = [...ct.enemies.values()].filter(e => e.canh_gioi === 2 && !e.guong && (e.muc || 'thuong') === 'thuong')
      .map(e => e.id).sort()[0];
    const rng = Object.getPrototypeOf(base.rngFor('verify')).constructor;
    let uses;
    // Observe the actual cast result, including its Ma hóa flag and native gain/burn.
    set[index]((battle, skill) => {
      const start = battle.ta.demon?.value, cast = native(battle, skill);
      if (cast) uses.push({id:skill.id, school:cast.school, active:cast.maHoa, gain:cast.gain, burn:cast.burn, start});
      return cast;
    });
    try {
      return [0.72,0.96,1.12].map(ratio => {
        const nv = structuredClone(base.run.nhanVat);
        const km = (K.computeMeridianEffects || K.tinhKinhMach)(nv, ct);
        const cap = P.controlCap(nv, ct, km);
        nv.chiSo.tam_ma = cap * ratio;
        const run = {...base.run, nhanVat:nv, seed:'build-objectives', tran:undefined};
        const ctx = {...base, run, enc:undefined, rngFor:key => rng.fromSeed('build-objectives|' + key)};
        uses = [];
        const battle = (S.beginCombat || S.batDauTran)(ctx, {enemyId, batBuoc:true});
        const start = battle.ta.demon.value, active = D.demonizedOn(battle.ta.demon);
        const danger = D.loseControlChance(battle.ta.demon);
        (S.engage || S.giaoChien)(battle);
        for (let i = 0; !battle.ketThuc && i < 60; i++) (A.aiPlayerTurn || A.aiLuotTa)(battle, ct);
        const end = (R.combatResult || R.ketQuaTran)(battle);
        return {mode, ratio, cap, start, active, danger, final:battle.ta.demon.value, win:end.thang,
          hp:battle.ta.khiHuyet, foes:battle.dich.map(foe => foe.khiHuyet), turns:battle.hiep, uses};
      });
    } finally { set[index](native); }
  }, mode);
}

module.exports = ({test, testTimeout, targets, V8, BUILD, fresh, boot, packageFor, reload, v8, standalone,
  fold, button, activate, switchBoard, state}) => {
  async function rootFor(page, owner) {
    if (owner === BUILD) return standalone(page);
    await v8(page);
    return page.locator('.htt-win .htt-km');
  }

  async function maMode(root, label) {
    await fold(root, 'km_tc');
    const control = root.locator('[data-htt-ma-mode]:visible').first();
    await control.waitFor();
    await activate(button(control, label));
  }

  async function objective(root, text) {
    const section = await fold(root, 'km_tc');
    await activate(button(section, text).first());
    assert.match(await root.locator('[data-htt-km-overview]').innerText(), new RegExp('Mục tiêu: ' + text));
  }

  async function config(page, id) {
    return page.evaluate(id => {
      const c = JSON.parse(localStorage.getItem('mod:' + id + ':cfg') || '{}');
      return {mode:c.kmMaBo, objective:c.kmMuc};
    }, id);
  }

  async function arrange(page, root, byTemplate = false) {
    const before = await state(page);
    await root.getByRole('combobox', {name:'Chế độ Tự xếp', exact:true}).selectOption('tot');
    const run = byTemplate ? button(root, 'Xếp theo mẫu') : root.locator('[data-htt-km-run-best]');
    await activate(run);
    const apply = button(root, '✓ Áp dụng').first();
    await apply.waitFor({timeout:30000}).catch(async error => {
      const status = await root.getByRole('status').allInnerTexts();
      throw Error('Tự xếp chưa có bản xem trước: ' + status.join(' · '), {cause:error});
    });
    assert.deepEqual(await state(page), before, 'Xem trước giữ nguyên kinh mạch và túi');
    return apply;
  }

  for (const mods of [[V8],[BUILD],targets]) {
    test('Mục tiêu bộ · ' + mods.join(' + '), testTimeout(210000), async t => {
      const {page,pageErrors,invalidLocks} = await fresh(t);
      await boot(page, mods.map(id => packageFor(id)));
      await seedCharacter(page, mods);
      await reload(page, mods);
      const owner = mods.includes(BUILD) ? BUILD : V8;
      let root = await rootFor(page, owner);
      const starting = await exposure(page);
      assert(starting.chance > 0);
      assert.equal(starting.safe, 0);

      const reports = [];
      for (const [value,label] of [['tang','Tăng'],['giam','Giảm'],['can','Cân bằng']]) {
        await maMode(root, label);
        assert.equal((await config(page, owner)).mode?.[0] || 'can', value);
        if (mods.length > 1) continue;
        const apply = await arrange(page, root);
        const maPreview = root.locator('[data-htt-ma-preview]:visible');
        assert((await maPreview.allInnerTexts()).some(text => /ngưỡng Ma hóa.*80%/.test(text)));
        await activate(apply);
        assert.equal((await exposure(page)).ma, starting.ma, 'Áp dụng giữ nguyên raw ma niệm');
        reports.push(...await nativeCombat(page, value));
        await activate(button(root, '↶ Hoàn tác lần xếp trước').first());
        assert.deepEqual((await exposure(page)).pieces, starting.pieces);
      }
      if (reports.length) {
        assert.equal(reports.length, 9);
        assert(reports.every(r => r.active === (r.ratio >= 0.8)));
        assert(reports.some(r => r.mode === 'tang' && r.uses.some(cast => cast.active)),
          'Chiêu Ma hóa phải có một lần thực sự thi triển ở chế độ Tăng');
        console.log('Native combat', JSON.stringify(reports.map(({uses,...r}) => ({
          ...r, casts:uses.length, activations:uses.filter(c => c.active).map(c => c.school),
          gain:uses.reduce((n,c) => n + c.gain, 0), burn:uses.reduce((n,c) => n + c.burn, 0),
        }))));
      }

      await maMode(root, 'Tăng');
      await objective(root, 'Du hành · Liễm tức');
      const apply = await arrange(page, root, mods.length > 1);
      const comparison = await fold(root, 'km_xem_bang');
      assert.match(await comparison.innerText(), /Liễm tức/);
      const travelPreview = root.locator('[data-htt-liem-tuc]:visible');
      assert((await travelPreview.allInnerTexts()).some(text => /nguy cơ.*%/.test(text)));
      await activate(apply);
      const travel = await exposure(page);
      assert(travel.anTuc > starting.anTuc, JSON.stringify({starting,travel}));
      assert(travel.chance < starting.chance, JSON.stringify({starting,travel}));
      assert.equal(travel.slot, starting.slot);
      assert.equal(travel.ma, starting.ma);
      assert.equal(travel.safe, 0);
      assert(!travel.pieces.includes('item.tran_ban_liem_tuc'));
      assert((await state(page)).locks.includes(lock));
      console.log('Native exposure', JSON.stringify({starting,travel}));

      await switchBoard(page, root, 2);
      await maMode(root, 'Giảm');
      for (const text of ['Đột phá', 'Bế quan']) await objective(root, text);
      await page.evaluate(() => game.saveNow(game.state.run));
      await reload(page, mods);
      root = await rootFor(page, owner);
      assert.equal((await state(page)).active, 1);
      assert.deepEqual((await config(page, owner)).mode, {0:'tang',1:'giam'});
      assert.equal((await config(page, owner)).objective, 'bequan');
      await switchBoard(page, root, 1);
      assert.equal((await config(page, owner)).objective, 'dulich');
      assert.deepEqual(await exposure(page), travel);
      if (mods.length > 1) {
        // Kệ thử dùng nguồn đã lưu, phần kinh mạch và cách tính đều do game thật cung cấp.
        const snapshot = await state(page);
        const target = await fold(root, 'km_build');
        await activate(button(target, /Lập(?: lại)? build mục tiêu$/).first());
        const outcome = root.getByRole('status').filter({hasText:/Đã lập build mục tiêu mới|Chưa lập được build mới/});
        await outcome.waitFor({timeout:45000});
        assert.match(await outcome.innerText(), /Đã lập build mục tiêu mới/);
        const plan = await page.evaluate(id => JSON.parse(localStorage.getItem('mod:' + id + ':cfg')).kmBuild, owner);
        assert.equal(plan.mt, 'dulich');
        assert(plan.mua.includes(shopItem), JSON.stringify(plan));
        assert.deepEqual(await state(page), snapshot);
        await v8(page);
        assert.equal(await page.locator('.htt-win [data-htt-km-run-best]:visible').count(), 0);
        assert.equal((await config(page, V8)).mode?.[0] || 'can', 'can');
      }
      assert.deepEqual(pageErrors, []);
      assert.deepEqual(invalidLocks, []);
    });
  }
};
