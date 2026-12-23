// Phần chạy trong trang game cho test Đột phá: dựng nhân vật dùng một lần, bấm Xung kích thật rồi ghi lại điều đã xảy ra.
// Mỗi nhân vật được dựng lại từ một bản gốc trong bộ nhớ của hồ sơ trình duyệt dùng một lần. Không đọc save của người chơi.

// Hàm này được gửi nguyên văn vào trang, nên không dùng biến nào bên ngoài.
function lab() {
  const mod = path => { const [names, get] = __tuTienPatch['core/' + path], fns = get(); return Object.fromEntries(names.split(',').map((n, i) => [n, fns[i]])); };
  // Bọc một hàm game để quan sát. Hàm gốc vẫn chạy y nguyên.
  const spy = (path, name, wrap) => { const [names, get, set] = __tuTienPatch['core/' + path], i = names.split(',').indexOf(name); set[i](wrap(get()[i])); };
  const K = mod('character/kinh_mach'), R = mod('kernel/realms'), CH = mod('character/character'), NPC = mod('character/npc');
  const nextAction = mod('combat/playerAutomation').nextAutomatedAction;
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  let base = '', seen = null, rolling = false, price = null;   // price: giá bỏ chạy khỏi tâm ma mà game đòi

  // Lúc game tung kết quả: năm nào, còn thương thế bậc mấy, có bị quấy không, ai hộ pháp, bảng yếu tố và con số game dùng.
  spy('progress/dot_pha', 'nguonTiLe', old => (...args) => { const rows = old(...args); if (rolling) seen.sources = rows.map(x => [x.ma, x.gt]); return rows; });
  spy('progress/dot_pha', 'tiLeDotPha', old => (ctx, ...rest) => { const rate = old(ctx, ...rest); if (rolling) seen.rate = rate; return rate; });
  spy('progress/dot_pha', 'quay', old => (ctx, choice, fight) => {
    seen = {year:ctx.run.nam, wound:choice.thuongThe ?? ctx.run.nhanVat.thuongThe, disturbed:!!choice.biQuay, guard:NPC.hoPhap(ctx)?.ten || '', fight:fight || ''};
    rolling = true;
    try { return seen.result = old(ctx, choice, fight); } finally { rolling = false; }
  });

  const brief = () => {
    const run = game.state.run, nv = run.nhanVat;
    return {year:run.nam, age:nv.tuoi, realm:nv.canhGioi, stage:nv.tieuCanhGioi, tuVi:nv.tuVi, binhCanh:nv.binhCanh || 0, stuck:CH.atBottleneck(nv), cleared:CH.peakBottleneckCleared(nv), wound:nv.thuongThe, demon:nv.chiSo.tam_ma, stones:nv.linhThach, bag:{...nv.tuiDo},
      obstacle:nv.obstacle?.id || '', insight:nv.pendingEnlightenment || '', insights:(nv.enlightenments || []).length, grade:nv.phamChat[nv.canhGioi] || '',
      scar:Number(run.flags['dot_pha_that_bai.' + (nv.canhGioi + 1)] || 0), root:Number(run.flags.can_co_ton || 0), end:run.ketThuc?.lyDo || '', guard:NPC.hoPhap(game.readCtx() || {run, content:game.env.content})?.ten || ''};
  };

  // c.realm, c.stage (0 Sơ kỳ tới 3 Đại viên mãn), c.full: tu vi so với mức đầy, c.cleared: phần bình cảnh đã phá, c.rng: đổi dãy ngẫu nhiên của lần xung kích.
  async function make(c) {
    base ||= await game.exportSave();
    const bad = await game.importSave(base); if (bad) throw Error('Không nạp được bản gốc: ' + bad);
    const run = game.state.run, nv = run.nhanVat, content = game.env.content, realm = c.realm, stage = realm === 0 ? 0 : c.stage ?? 3;
    nv.linhCan = {pham:c.root || 'thien', he:c.elements || ['kim']};
    Object.assign(nv, {canhGioi:realm, tieuCanhGioi:stage, peakStage:stage, thuongThe:c.wound ?? 0, fireToxin:c.toxin ?? 0, binhCanh:0, thoNguyenThem:0, lockedItems:[]});
    for (const k of ['peakCleared', 'obstacle', 'pendingEnlightenment', 'lanhThuong']) delete nv[k];
    nv.phamChat = {}; for (let i = 2; i <= realm; i++) nv.phamChat[i] = c.grade || 'trung';
    if (realm >= 3) nv.kimDan ??= 5;
    nv.kinhMach = K.taoKinhMach(content.theChat.get(nv.theChat), nv.linhCan, {int:() => 42, pick:a => a[0], shuffle:a => a}, content.linhCan.get('linh_can.' + nv.linhCan.pham));
    nv.kinhMach.trangThai = K.khuonCua(content, nv).vung.map(z => z >= 0 && z <= realm ? 'thong' : 'an');
    Object.assign(nv.chiSo, {dao_tam:20, tam_ma:0, ngo_tinh:20, can_cot:30, than_thuc:30, than_phap:20, khi_van:15}, c.stats);
    if (c.path) { nv.path = c.path; delete nv.pathShift; delete nv.kieuTuSi; }
    nv.tuVi = Math.floor(R.tuViCan(realm, stage) * (c.full ?? 1));
    if (c.cleared) nv.binhCanh = (CH.binhCanhThreshold(nv) || 0) * c.cleared;
    nv.tuiDo = Object.fromEntries((c.bag || []).map(id => [id, 1]));
    nv.linhThach = c.stones ?? 1000;
    nv.tuoi = c.left !== undefined ? CH.thoNguyenToiDa(nv) - c.left : Math.round((R.canhGioi(realm).thoNguyen || 70) / 2);
    if (c.difficulty) run.difficulty = c.difficulty;
    if (c.slot) run.viTri = c.slot;
    Object.assign(run.flags, realm === 4 && c.enlightened !== false ? {ngo_dao:true} : {}, c.flags);
    for (const k of ['active', 'tran', 'bienCo', 'truyDuoi', 'realmTrip']) delete run[k];
    run.companions = [];
    if (c.guard) {   // một người bạn cùng cảnh giới, còn sống c.guardLeft năm, đi cùng ('di_cung', thêm c.until năm) hoặc chỉ đang ở cùng chỗ ('tai_cho')
      const ctx = game.readCtx(), alive = Object.keys(run.npc).filter(id => run.npc[id].song), where = mod('character/npc_place').npcLocation;
      const id = (c.guard === 'di_cung' ? null : alive.find(id => where(ctx, ctx.run.npc[id]) === run.viTri)) || alive[0];
      Object.assign(run.npc[id], {danhPhan:'bang_huu', haoCam:80, canhGioi:Math.max(1, realm), tieuCanhGioi:3});
      run.npc[id].namSinh = run.nam + (c.guardLeft ?? 200) - mod('character/npc_items').npcLifespan(run.npc[id]);
      if (c.guard === 'di_cung') run.companions = [{npc:id, den:run.nam + (c.until ?? 5)}];
    }
    if (c.rng !== undefined) {
      run.rngKeys['dot_pha:' + realm + '.' + stage] = hash('a|' + c.rng); run.rngKeys.dot_pha_phu = hash('b|' + c.rng); run.rngKeys.dao_insight = hash('d|' + c.rng); run.rng = hash('c|' + c.rng);
    }
    const worse = await game.importSave(await game.exportSave()); if (worse) throw Error('Không nạp lại được: ' + worse);
    if (c.after) new Function('run', 'nv', 'game', 'mod', c.after)(game.state.run, game.state.run.nhanVat, game, mod);
    return brief();
  }

  // Đánh trận tâm ma bằng đúng các lệnh mà nút trong trận gửi đi. how: 'thang' tự đánh, 'thua' bỏ lượt, 'chay' huyết độn, 'kiet' huyết độn lúc máu gần cạn, 'nem' ném linh thạch rồi chạy.
  function fight(how) {
    const auto = {skillPriority:[], usePills:false, useTalismans:false, autoEndTurn:true}, tran = () => game.state.run.tran;
    if (how === 'kiet') tran().ta.khiHuyet = 1;
    price = mod('combat/actions').giaBoChay(tran());
    if (how === 'chay' || how === 'kiet') game.hanhDongTran({loai:'bo_chay', gia:'huyet_don'});
    else if (how === 'nem') game.hanhDongTran({loai:'bo_chay', gia:'nem_do', nem:{linhThach:price.linhThach, items:{}}});
    else {
      game.hanhDongTran({loai:'giao_chien'});
      for (let i = 0; i < 600 && tran() && !tran().ketThuc; i++) game.hanhDongTran(how === 'thua' ? {loai:'ket_luot'} : nextAction(tran(), game.env.content, auto) || {loai:'ket_luot'});
    }
    const end = tran()?.ketThuc; game.xongTran(); return end;
  }

  // Một lần xung kích ghi theo ba đoạn: trước khi bấm, vừa bấm xong (có trận tâm ma không), sau cùng. Bấm bằng lệnh hay bằng nút thật đều ghi như nhau.
  let out = null;
  const begin = () => { seen = null; out = {before:brief(), demon:null}; };
  const pressed = () => { const run = game.state.run; if (run.tran) out.demon = {level:run.tamMa?.muc, name:run.tamMa?.ten, year:run.nam, wound:run.nhanVat.thuongThe}; return !!run.tran; };
  const report = () => { const run = game.state.run; return {...out, refused:!seen && !run.ketThuc && run.nam === out.before.year, seen, after:brief()}; };

  // Bấm Xung kích bằng các lệnh mà nút của game gọi: mở màn Đột phá, chọn đan, xung kích, đánh tâm ma nếu có.
  function attempt(choice = {}, how = 'thang') {
    begin(); price = null; let end = '';
    if (game.canDo('ev.dot_pha')) { game.dotPha(); game.xungKich({dan:[], thieuDot:0, ...choice}); if (pressed()) end = fight(how); }
    return {...report(), end, price};
  }

  // Dùng một món trong túi, bế quan tối đa nam năm: đúng các lệnh mà nút của game gọi. Chuyện xen ngang lần bế quan trước thì bỏ qua.
  const use = id => { game.useItem(id); return brief(); };
  const sit = (nam, more) => { delete game.state.run.active; game.beQuan(); game.nhapDinh({nam, dan:[], ...more}); return brief(); };

  // all: mọi nơi. calm: nơi ngồi xung kích được ở mọi cảnh giới. blocked[cảnh giới]: một nơi game không cho ngồi ở cảnh giới đó.
  function places() {
    const ctx = game.readCtx(), ask = mod('progress/be_quan').chuanBiBeQuan, all = [...ctx.world.slots.values()].map(s => s.id), realms = [0, 1, 2, 3, 4];
    const why = (id, realm) => ask({...ctx, run:{...ctx.run, viTri:id, nhanVat:{...ctx.run.nhanVat, canhGioi:realm}}}, {}).chan;
    return {all, calm:all.filter((id, i) => i % 3 === 0 && realms.every(r => !why(id, r))), blocked:realms.map(r => all.find(id => why(id, r)))};
  }
  return window.__LAB = {mod, spy, make, places, brief, begin, pressed, report, attempt, fight, use, sit};
}

// Bộ sinh số cố định để lần chạy nào cũng thử đúng những nhân vật đó.
function random(seed) {
  let s = seed >>> 0;
  const next = () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return {next, pick:a => a[Math.floor(next() * a.length)], chance:p => next() < p};
}

const pills = [[], [], ['item.truc_co_dan', 'item.thanh_tam_dan'], ['item.ket_kim_dan', 'item.thien_loi_dan'],
  ['item.duong_anh_dan', 'item.hoa_anh_dan', 'item.tran_hon_dan'], ['item.ngo_dao_tra', 'item.thien_nhat_dan', 'item.van_tam_dan']];

// Một nhân vật ngẫu nhiên và cách chơi lần xung kích đó. Một phần ba được chuẩn bị kỹ và phần lớn chơi độ khó dễ, để cửa cao cũng có ca thắng tâm ma và ca thành công.
function randomCase(r, slots, rng) {
  const realm = r.pick([0, 1, 1, 2, 2, 3, 3, 4, 4]), good = r.chance(1 / 3);
  const c = {realm, rng, stats:good ? {dao_tam:r.pick([80, 100]), tam_ma:r.pick([0, 0, 8]), can_cot:90, than_thuc:90}
    : {dao_tam:r.pick([10, 20, 40]), tam_ma:realm >= 3 ? r.pick([0, 10, 20, 45]) : r.pick([0, 0, 8]), can_cot:r.pick([30, 90, 160]), than_thuc:r.pick([30, 90, 160])}};
  if (realm === 0) { c.full = r.pick([1, 1, 1, .6]); if (r.chance(.3)) c.root = 'vo'; }
  else { c.stage = good ? 3 : r.pick([3, 3, 3, 2, 1]); c.full = good ? 1 : c.stage === 3 ? r.pick([1, 1, .7]) : r.pick([1, .5]); }
  if (realm === 1 && c.stage === 3 && c.full === 1) c.cleared = good ? 1 : r.pick([0, .5, 1]);
  if (good) c.grade = r.pick(['thuong', 'hoan_my']); else if (r.chance(.1)) c.grade = 'ha';
  if (!good && r.chance(.4)) c.wound = r.pick([1, 2, 3]);
  if (!good && r.chance(.15)) c.toxin = r.pick([5, 20]);
  if (!good && realm && r.chance(.2)) c.flags = {['dot_pha_that_bai.' + (realm + 1)]:r.pick([1, 2])};
  if (r.chance(.12)) { c.path = 'ta'; c.stats.tam_ma = r.pick([0, 40, 90]); }
  if (r.chance(good ? .75 : .2)) c.difficulty = good ? 'easy' : r.pick(['easy', 'hardcore']);
  if (realm === 0 || r.chance(.7)) c.slot = r.pick(slots);
  if (r.chance(.3)) {
    c.guard = r.pick(['di_cung', 'tai_cho']);
    if (c.guard === 'di_cung') c.until = r.pick([0, 1, 3, 5, 8, 12]);
    if (r.chance(.2)) c.guardLeft = r.pick([1, 3, 7]);
  }
  if (realm === 4 && r.chance(.15)) c.enlightened = false;
  if (r.chance(.1)) c.left = r.pick([1, 3, 6, 12, 25]);
  c.bag = r.chance(good ? .7 : .3) ? pills[realm + 1] : [];
  return {c, usePills:r.chance(.8), how:r.pick(['thang', 'thang', 'thang', 'thua', 'chay'])};
}

// Người sắp cạn thọ: còn từ nửa lần tới hai mươi lần số năm xung kích, hay thua hoặc Huyết độn khỏi tâm ma, có lúc máu đã cạn. Các câu nói về thọ chỉ khác nhau ở vùng này, mà phần ngẫu nhiên ở trên có ít người như vậy.
const shortLife = (r, slots, rng, years) => { const x = randomCase(r, slots, rng); x.c.left = years[x.c.realm] * (.5 + 19.5 * r.next() ** 2); x.how = r.pick(['thang', 'thua', 'chay', 'kiet']); return x; };

// Dựng nhân vật, đọc chẩn đoán rồi mới bấm Xung kích. Chạy trong trang.
const diagnoseThenAttempt = async ({c, how, usePills}) => {
  await __LAB.make(c);
  const d = __HTT_DOTPHA(), chosen = usePills ? d.dan.dung.map(p => p.id).slice(0, 2) : [], shown = game.chuanBiDotPha({dan:chosen, thieuDot:0}).tiLe;
  return {c, how, chosen, d, shown, x:__LAB.attempt({dan:chosen}, how)};
};

// Hỏng nặng mà không tụt bậc được: Phàm Nhân mất nửa tu vi, người chưa tới Đại viên mãn mất hết tu vi bậc đó.
const outcome = ({before, after, refused, seen}) => refused ? 'bị từ chối' : after.end === 'het_tho' ? 'hết thọ' : after.end ? 'chết' : seen.result === 'thanh_cong' ? 'thành'
  : after.root > before.root ? 'tẩu hỏa' : after.stage < before.stage ? 'tụt bậc' : after.tuVi > before.tuVi / 2 ? 'hỏng nhẹ' : 'tán tu vi';

// So lời chẩn đoán trước khi bấm với điều đã xảy ra. off: chỗ chẩn đoán nói sai. moved: người hộ pháp đổi ý ngoài lịch, điều mà chẩn đoán đã nói là game xét lại.
function compare({c, how, chosen, d, x}) {
  const off = [], say = text => off.push(text), row = ma => d.sau.find(s => s.ma === ma) || {ly:''}, near = (a, b) => Math.abs(a - b) < 1e-4;
  const {before, after, seen, demon} = x, blood = demon && /^(chay|kiet)$/.test(how) && d.huyetDon, ready = d.ketLuan === 'du' || d.ketLuan === 'som';
  if (!ready && d.ketLuan !== 'thieu') say('không kết luận được: ' + d.khongDoc);
  if (d.khongDoc.length) say('không đọc được: ' + d.khongDoc);
  if (d.batBuoc.some(b => b.ma === 'khac')) say('game chặn vì điều chưa có trong bảng: ' + d.batBuoc.find(b => b.ma === 'khac').ly);
  if (ready === x.refused) say(ready ? 'báo đủ mà game từ chối' : 'báo thiếu mà game vẫn cho');
  if (ready === d.batBuoc.some(b => b.ok !== true)) say('dòng điều kiện không khớp kết luận');
  if (x.refused) { if (JSON.stringify(after) !== JSON.stringify(before)) say('bị từ chối mà nhân vật vẫn đổi'); return {off, moved:false}; }
  if (d.tho === 'het') { if (after.end !== 'het_tho' || seen) say('báo không đủ thọ mà không hết thọ'); return {off, moved:false}; }
  if (!seen) { if (!(after.end === 'het_tho' && blood)) say('hết thọ trước lúc có kết quả mà không báo'); return {off, moved:false}; }

  if (!near((demon || seen).year - before.year, d.nam)) say('số năm tới lúc có kết quả ' + ((demon || seen).year - before.year) + ', báo ' + d.nam);
  if (seen.wound !== d.thuongSau) say('thương thế lúc tung ' + seen.wound + ', báo ' + d.thuongSau);
  if (after.end === 'het_tho' && d.tho !== 'sat' && !blood) say('hỏng rồi hết thọ lúc hồi phục mà không nhắc trước');
  if (seen.disturbed && row('bien_co').co !== 'co_the') say('báo không có biến cố mà vẫn bị quấy');
  if ((row('tam_ma').co === 'chac') !== !!demon) say('trận tâm ma ' + !!demon + ', báo ' + row('tam_ma').co);
  const moved = !!seen.guard !== (row('ho_phap').co === 'co_the');
  if (demon && !moved) {
    const order = ['thuong', 'tinh_anh', 'boss'], calm = d.dan.dung.some(p => p.epTM && chosen.includes(p.id)), diff = order.indexOf(demon.level) - order.indexOf(d.tamMa.muc);
    if (calm ? diff > 0 : diff) say('tâm ma mức ' + demon.level + ', báo ' + d.tamMa.muc);
  }
  if (seen.result === 'thanh_cong') {
    if (d.lanHet || d.canDan && !chosen.length) say('báo phần cản lấn hết phần giúp mà vẫn thành');
    if (seen.fight === 'thua' || seen.fight === 'chay') say('không thắng tâm ma mà vẫn thành');
  } else {
    const after1 = after.year - seen.year, text = row('hau_qua').ly;
    if (after.end === 'dot_pha' && !/có thể chết/.test(text)) say('chết mà không báo trước');
    if (!after.end) {
      if (after1 < d.nam - 1e-4 || after1 > 3 * d.nam + 1e-4) say('hồi phục ' + after1 + ' năm, báo ' + d.nam + ' tới ' + 3 * d.nam);
      const kind = outcome(x), told = {'tẩu hỏa':/Tẩu hỏa thì mất hết tu vi/, 'tụt bậc':/Nặng thì tụt về/, 'tán tu vi':before.realm ? /Nặng thì tán hết tu vi bậc này/ : /Nặng thì mất một nửa tu vi/}[kind];
      if (told && !told.test(text)) say(kind + ' mà không báo trước: ' + text);
      if (after.scar !== before.scar + 1) say('hỏng mà không để lại chấn tổn đạo cơ');
      if (/bình cảnh đã tích cũng mất/.test(text) !== (before.stuck && before.binhCanh > 0) || after.binhCanh > 0) say('phần bình cảnh đã tích ' + before.binhCanh + ' → ' + after.binhCanh);
      if (before.cleared && after.stage === before.stage && !after.cleared) say('đã phá bình cảnh mà hỏng xong phải phá lại');
    }
  }
  // Từng yếu tố hỗ trợ: có mặt, đúng chiều, đúng mức ở lúc game tung kết quả. Hỏa độc tan bớt và tâm ma đổi sau trận nên chỉ xét chiều.
  // Từ Nguyên Anh, còn sớm thì game nhân cả bảng cho một hệ số, nên không xét mức của dòng đó.
  if (seen.sources) {
    const skip = new Set(['goc', 'cap', 'floor', 'blocked', 'ho_phap', 'dan', 'bi_quay', 'thang_tam_ma']), real = new Map(), level = v => Math.abs(v) >= .1 ? 3 : Math.abs(v) >= .04 ? 2 : 1;
    for (const [ma, gt] of seen.sources) if (!skip.has(ma)) { const k = ma === 'early' ? 'som' : ma; real.set(k, (real.get(k) || 0) + gt); }
    for (const h of d.hoTro.filter(h => h.nang)) {
      const gt = real.get(h.ma), loose = h.ma === 'hoa_doc' || h.ma === 'tam_ma' || h.ma === 'som' && d.len >= 4;
      if (gt === undefined ? !loose : gt > 0 !== h.giup || !loose && level(gt) !== h.nang) say('yếu tố ' + h.ma + ' báo ' + (h.giup ? '+' : '−') + h.nang + ', lúc tung ' + gt);
    }
    for (const [ma, gt] of real) if (Math.abs(gt) > 1e-9 && !d.hoTro.some(h => h.ma === ma && h.nang)) say('thiếu yếu tố ' + ma + ' ' + gt);
  }
  return {off, moved};
}

// Từng câu chẩn đoán đã nói ở bao nhiêu lượt, và sau khi bấm thì đúng như vậy ở bao nhiêu lượt: [câu, số lượt, số lượt đúng].
// Câu "có thể" không đúng cũng không sai, nên để riêng ở maybe: [câu, số lượt, số lượt xảy ra].
// screen: vì sao chẩn đoán không đưa tỉ lệ. Màn của game tính con số lúc bấm, tới lúc tung thì tính lại, còn thua hoặc bỏ chạy tâm ma thì không tung.
function claims(rows) {
  const says = (r, ma) => r.d.sau.find(s => s.ma === ma) || {}, count = (name, ds, ok) => [name, ds.length, ds.filter(ok).length], life = tho => rows.filter(r => !r.x.refused && r.d.tho === tho);
  const ran = rows.filter(r => r.x.seen), failed = ran.filter(r => r.x.seen.result !== 'thanh_cong'), deadly = r => /có thể chết/.test(says(r, 'hau_qua').ly);
  const calmed = r => r.d.dan.dung.some(p => p.epTM && r.chosen.includes(p.id)), rolled = ran.filter(r => r.x.seen.rate !== undefined);
  return {
    screen:{rolled:rolled.length, off:rolled.filter(r => Math.abs(r.shown - r.x.seen.rate) >= .05).length, none:ran.length - rolled.length},
    sure:[
      count('Chưa xung kích được: game từ chối', rows.filter(r => r.d.ketLuan === 'thieu'), r => r.x.refused),
      count('Đủ điều kiện hoặc còn sớm: game cho xung kích', rows.filter(r => /^(du|som)$/.test(r.d.ketLuan)), r => !r.x.refused),
      count('Hết thọ trước khi có kết quả', life('het'), r => r.x.after.end === 'het_tho' && !r.x.seen),
      count('Không nhắc gì về thọ: không hết thọ, kể cả khi hỏng', life('du').filter(r => !r.d.huyetDon), r => r.x.after.end !== 'het_tho'),
      count('Mất đúng số năm đã báo mới tới lúc có kết quả hoặc gặp tâm ma', ran, r => Math.abs((r.x.demon || r.x.seen).year - r.x.before.year - r.d.nam) < 1e-4),
      count('Thương thế còn lại lúc có kết quả', ran.filter(r => r.c.wound), r => r.x.seen.wound === r.d.thuongSau),
      count('Không có biến cố', ran.filter(r => says(r, 'bien_co').co === 'khong'), r => !r.x.seen.disturbed),
      count('Có người hộ pháp lúc có kết quả', ran.filter(r => says(r, 'ho_phap').co === 'co_the'), r => r.x.seen.guard),
      count('Không có người hộ pháp lúc có kết quả', ran.filter(r => says(r, 'ho_phap').co === 'khong'), r => !r.x.seen.guard),
      count('Phải đánh tâm ma', ran.filter(r => says(r, 'tam_ma').co === 'chac'), r => r.x.demon),
      count('Tâm ma đúng mức đã báo (khi không dùng đan ép)', ran.filter(r => r.x.demon && !calmed(r)), r => r.x.demon.level === r.d.tamMa.muc),
      count('Không phải đánh tâm ma', ran.filter(r => says(r, 'tam_ma').co === 'khong'), r => !r.x.demon),
      count('Phần cản lấn hết phần giúp: không thành', ran.filter(r => r.d.lanHet || r.d.canDan && !r.chosen.length), r => r.x.seen.result !== 'thanh_cong'),
      count('Hỏng mà không báo có thể chết: không chết', failed.filter(r => !deadly(r)), r => r.x.after.end !== 'dot_pha'),
    ],
    maybe:[
      count('Nếu hỏng thì có thể không đủ thọ để hồi phục: hết thọ thật', life('sat'), r => r.x.after.end === 'het_tho'),
      count('Có thể bị quấy: bị quấy thật', ran.filter(r => says(r, 'bien_co').co === 'co_the'), r => r.x.seen.disturbed),
      count('Hỏng mà có báo có thể chết: chết thật', failed.filter(deadly), r => r.x.after.end === 'dot_pha'),
    ],
  };
}

// Khung nói gì về thọ, bao nhiêu lượt được xung kích, và trong đó: hết thọ trước khi có kết quả, hết thọ lúc hồi phục, không hết thọ.
function lifeClaims(rows) {
  const says = d => d.tho === 'het' ? 0 : d.tho === 'sat' ? 1 : d.huyetDon ? 2 : 3, dead = r => r.x.after.end === 'het_tho';
  return ['Không sống tới lúc có kết quả', 'Nếu hỏng thì có thể không đủ thọ để hồi phục', 'Đủ thọ, nhưng Huyết độn khỏi tâm ma thì có thể hết', 'Không nhắc gì'].map((name, i) => {
    const ds = rows.filter(r => !r.x.refused && says(r.d) === i);
    return [name, ds.length, ds.filter(r => dead(r) && !r.x.seen).length, ds.filter(r => dead(r) && r.x.seen).length, ds.filter(r => !dead(r)).length];
  });
}

// Những chỗ khác nhau giữa hai bản chụp, ghi theo đường dẫn.
function changes(a, b, at = '') {
  if (Object.is(a, b)) return [];
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return [at + ': ' + String(JSON.stringify(a)).slice(0, 60) + ' → ' + String(JSON.stringify(b)).slice(0, 60)];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => changes(a[k], b[k], at + '/' + k));
}

module.exports = {changes, claims, compare, diagnoseThenAttempt, lab, lifeClaims, outcome, random, randomCase, shortLife};
