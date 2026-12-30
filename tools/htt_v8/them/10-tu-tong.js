// Tự Tông Vụ (bản Huy, port từ 5.0.3 lên gốc Mèo 4.11). Chạy chung bộ máy Tự săn: AUTO.mode = 'tong'.
// Móc vào lõi bằng các vá "tông vụ: …" trong tools/htt_v8/dung.py (autoStart/autoStop/autoStep/autoFlee/beQuanTho, mục Tự động).
const mucTen = (lv) => MUC_TEN[lv] || (lv && lv !== 'unknown' ? 'mức ' + lv : 'không rõ sức');
CFG.tm = Object.assign({ bang: true, thuongTruc: true, uuTienTongGiao: true, giaoTaiNui: true, giaoVuotLech: false, lechMax: 0, diSu: true, hoTong: false, thuongTrucMax: 10, toiDa: 20, mayRui: true, nguongMay: 70, mayDanh: true, phatKho: 30 }, CFG.tm || {});
if (CFG.tm.tuQuyet === undefined) CFG.tm.tuQuyet = true;   /* 7.0.0 (Huy): tự chọn an toàn khi gặp lựa chọn chưa rõ */
if (!CFG.tm.vuotMig) { CFG.tm.giaoVuotLech = false; CFG.tm.vuotMig = 1; }   /* Huy 2026-12-09: "Tông giao được vượt độ khó" mặc định tắt */

/* ── ma khí: theo hàm game. Chỉ đồ GẮN KINH MẠCH tỏa ma khí; tới nơi chính đạo game gieo xúc xắc (world/exposure); lộ ở chính sơn môn mình = trục xuất. Tông ma: tỉ lệ 0. ── */
const maSchool = (it) => { if (!it) return null; const f = fn('character/evilSchool', 'evilSchoolOf'); if (f) { const v = safe(() => f(it), undefined); if (v !== undefined) return v || null; }
  const tg = Array.isArray(it.tag) ? it.tag : []; const t = ['ma', 'thi', 'quy', 'doc', 'hop_hoan'].find((x) => tg.includes(x)) || (tg.includes('nghich') ? 'nghich' : null); if (t) return t;
  const l = it.ngu_linh && it.ngu_linh.loai; return l === 'thi' ? 'thi' : l === 'hon' ? 'quy' : null; };
const maRui = (ctx, slot) => { const g = G(); if (g && typeof g.exposureRisk === 'function') { const r = safe(() => g.exposureRisk(slot), null); if (r && typeof r.chance === 'number') return r.chance; }
  const f = fn('world/exposure', 'detectChance'); if (f) { const v = safe(() => f(ctx, slot), null); if (typeof v === 'number') return v; } return null; };
const maTrenNguoi = (ctx) => { const nv = ctx.run.nhanVat; const ids = new Set((nv.kinhMach?.manh || []).map((p) => p.item)); return [...ids].filter((id) => !!maSchool(safe(() => ctx.content.items.get(id), null))); };
/* tông đang ở là ma đạo: theo world/faction.sectInfo(ctx, slot).evil của game; không đọc được thì đoán theo tên */
const tongLaMa = (ctx) => safe(() => { const tm = ctx.run.tongMon;
  const slot = tm?.slot || (typeof ctx.run.flags?.mon_phai === 'string' ? ctx.run.flags.mon_phai : null);
  if (!slot) return false;
  const f = fn('world/faction', 'sectInfo'), si = f ? safe(() => f(ctx, slot), null) : null;
  if (typeof si?.evil === 'boolean') return si.evil;
  const place = si?.place || safe(() => ctx.world.info(slot).diaDanh, null);
  if (place?.chinh_ma) return ['ma', 'ta'].includes(place.chinh_ma);
  const tv = safe(() => G().tongMonView(), null); const ten = String(tv?.ten || tm?.ten || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase() + ' ';
  return /huyet|ma |quy|sat |u minh|doc |thi |hop hoan|am /.test(ten); }, false);
/* tới sơn môn có nguy cơ bị trục xuất: tỉ lệ thật của game (>0 là chặn); không đọc được tỉ lệ thì chặn khi đang gắn đồ ma ở tông chính đạo (-1 = chưa rõ) */
const maChanSonMon = (ctx, slot) => { const p = maRui(ctx, slot); let kq; if (p !== null) kq = p > 0 ? p : 0; else if (tongLaMa(ctx)) kq = 0; else kq = maTrenNguoi(ctx).length ? -1 : 0;
  if (kq && (AUTO.mode === 'tong' || AUTO.mode === 'cd')) AUTO.tmMa = true;   /* 8.3.5: tông vụ / cơ duyên bị chặn vì ma khí → Tự xếp không gắn lại đồ ma (huyChoMa) */
  return kq; };
/* 8.3.5 (rà chồng chéo): "Dùng đồ ma đạo" bật ở tông chính đạo thì Tự xếp gắn đồ ma, Tự Tông Vụ dừng 'tmMa' (tỉ lệ bị lộ > 0), Huy tháo tay, 15 giây sau Tự xếp gắn lại.
   Giờ: tông vụ / cơ duyên đã bị chặn vì ma khí (AUTO.tmMa) thì Tự xếp coi đồ ma là cấm (và tháo đồ ma đang gắn) cho tới khi bấm chạy Tự Săn; ở tông ma đạo vẫn được dùng. Không thêm công tắc. */
function huyChoMa(ctx, bo) {
  ctx = ctx || ctxNow();
  if (ctx && tongLaMa(ctx)) return true;
  if (!CFG.choMa && !(ctx && huyHuongTaDuocDung(ctx, bo))) return false;
  return !(AUTO.tmMa && (AUTO.mode === 'tong' || AUTO.mode === 'cd'));
}
/* Bộ theo hướng tà mà cấm đồ ma thì không còn món nào đúng hướng. Người chơi tự chọn hướng tà là đủ để dùng đồ ma cho bộ đó.
   Hướng tà do mod tự nhận chỉ tính khi không ở tông nào: ở tông chính đạo, đồ ma có thể làm bị trục xuất nên vẫn cần bật tay. */
function huyHuongTaDuocDung(ctx, bo) {
  const i = Number.isInteger(bo) ? bo : boAct(ctx.run.nhanVat);
  return huyHuongBo(ctx, i).ta && (mauChonBo(i) !== 'auto' || !rrTm(ctx.run).co);
}
const maPct = (p) => p > 0 ? Math.round(p * 100) + '%' : 'chưa rõ';

/* ── bế quan không ăn vào hạn việc đang nhận / tông giao (dùng ở beQuanTho của Tự săn và trấn thủ) ── */
function bqHan() { const r = runNow(); const ctx = ctxNow(); if (!r || !ctx) return null; let cap = null, ten = '';
  const dat = (v, t) => { if (cap === null || v < cap) { cap = v; ten = t; } };
  for (const v of r.viecNhan || []) { const h = Number(v && v.hetHanNam); if (!(h > r.nam)) continue; const y = v.slot ? travelY(ctx, v.slot) : 0; dat(h - r.nam - (y === null ? 0 : y) - 0.1, tmClean(v.ten || 'việc đang nhận')); }   /* còn hạn − đường đi − 1 tháng dự phòng */
  const du = tmDuty(r); const sm = r.tongMon?.slot; if (du && Number(du.deadline) > r.nam && !(du.kind === 'guard' && r.viTri === sm)) {   /* trấn thủ mà đang ở sơn môn thì bế quan chính là làm việc */
    const y = sm ? travelY(ctx, sm) : 0; const lam = du.kind === 'guard' ? Math.max(0, (Number(du.need) || 0) - (Number(du.done) || 0)) : 0.25; dat(Number(du.deadline) - r.nam - (y === null ? 0 : y) - lam - 0.1, 'tông giao: ' + (DUTY_TEN[du.kind] || du.kind)); }
  return cap === null ? null : { y: cap, ten }; }

/* ── Tự Tông Vụ ── */
const tmClean = (x) => String(x || '').replace(/<[^>]*>/g, '').replace(/[-]/g, '').trim();
const tmLaNgoaiVu = (o) => { const f = safe(() => C('world/bounty').isErrandJob, null); return typeof f === 'function' ? !!yen(() => f(o), false) : (!o.giver && (o.kind === 'envoy' || o.kind === 'escort')); };
/* việc của sư môn đã nhận: nhận ở sơn môn mình (bảng Điện nhiệm vụ, ngoại vụ), không phải việc nhờ vả / việc thuê nhà */
const tmViec = (r) => { const s = r && r.tongMon && r.tongMon.slot; return ((r && r.viecNhan) || []).filter((v) => v && !v.giver && !v.house && (v.tuNoi === s || v.duty || tmLaNgoaiVu(v))).sort((a, b) => (a.hetHanNam || 0) - (b.hetHanNam || 0)); };
const tmDuty = (r) => { const d = r && r.tongMon && r.tongMon.duty; return d && (d.done || 0) < (d.need || 1) ? d : null; };
const DUTY_TEN = { bounty: 'việc Điện nhiệm vụ', place: 'việc ở nơi đặc trưng', order: 'đơn của tông', hall: 'việc chức đường', errand: 'việc ngoại vụ', guard: 'trấn thủ' };
/* tm4-1245 (Huy: ưu tiên đủ mọi loại tông giao). Luật theo mã game (progress/sect_law, sect_guard, tong_mon):
   bounty: xong việc bảng có cống hiến, địch ≥ dutyGap = min(minGap, cảnh giới tối đa − mình) · errand: xong bất kỳ ngoại vụ nào (game tự giao 1 việc có cờ duty)
   place / hall: lựa chọn có hiệu ứng nghia_vu_dem ở việc trong sơn môn · order: giao đơn ở Bảo khố (cần đủ món, món khóa không tính) · guard: Trấn thủ = bế quan ở sơn môn, tính theo năm */
const DUTY_NUI = ['place', 'order', 'guard', 'hall'];
const tmDutyGap = (ctx, d) => { const g0 = Number(d && d.minGap) || 0; const f = fn('progress/sect_law', 'dutyGap'); if (f) { const v = safe(() => f(ctx, g0), null); if (Number.isFinite(v)) return v; }
  const R = C('kernel/realms'); return Math.min(g0, (R.CANH_GIOI_MAX ?? 5) - (Number(ctx.run.nhanVat.canhGioi) || 0)); };
/* việc đã nhận này làm xong có được tính cho tông giao đang có không */
const tmTinhDuty = (ctx, r, v, du) => { if (!du || !v) return false; if (v.duty) return true; const nv = tmLaNgoaiVu(v); if (du.kind === 'errand') return nv;
  if (du.kind !== 'bounty' || nv || v.giver || v.house || !v.congHien) return false;
  const cg = safe(() => fn('world/bounty', 'bountyRealm')(ctx, r, v), null); return cg !== null && cg !== undefined && cg - (Number(r.nhanVat.canhGioi) || 0) >= tmDutyGap(ctx, du); };
/* việc đã nhận: việc tính cho tông giao lên trước, trừ khi có việc thường sắp trễ hạn (dư < 1 năm sau khi trừ đường đi) */
const tmSlack = (ctx, r, v) => { const y = travelY(ctx, v.slot); return ((Number(v.hetHanNam) || 0) - r.nam) - (y === null ? 0 : y); };
const tmViecXep = (ctx, r) => { const L = tmViec(r); const du = CFG.tm.uuTienTongGiao ? tmDuty(r) : null; if (!du || L.length < 2) return L;
  const co = L.filter((v) => tmTinhDuty(ctx, r, v, du)); if (!co.length || co.length === L.length) return L;
  if (L.some((v) => !co.includes(v) && tmSlack(ctx, r, v) < 1)) return L;
  return [...co, ...L.filter((v) => !co.includes(v))]; };
const TM_ENC = {};
const tmEncCo = (ctx, id, re) => { const k = id + '|' + re.source; if (!(k in TM_ENC)) TM_ENC[k] = !!safe(() => re.test(JSON.stringify(ctx.content.encounters.get(id))), false); return TM_ENC[k]; };
/* chọn lựa chọn đang hiện có hiệu ứng khớp re trong dữ liệu sự kiện (khớp chữ, không thì theo vị trí) */
function tmChonKhoa(ctx, encId, ch, re) {
  const enc = safe(() => ctx.content.encounters.get(encId), null); if (!enc) return null;
  const nm = (x) => tmClean(x).replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); const all = [];
  (function walk(o, d) { if (!o || typeof o !== 'object' || d > 10) return; if (Array.isArray(o)) { for (const x of o) walk(x, d + 1); return; }
    if (typeof o.text === 'string') all.push(o); for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object') walk(o[k], d + 1); })(enc, 0);
  for (const c of ch) { if (c.thoat || c.xacNhan || c.canhBao || (c.vat || []).length) continue;   /* rà soát 2026-12-09 */ const t = nm(c.text); const top = (enc.choices || [])[c.index];
    let hit = top && nm(top.text) === t ? top : all.find((o) => nm(o.text) === t && t); if (!hit) hit = top;
    if (hit && safe(() => re.test(JSON.stringify(hit)), false)) return c; }
  return null; }
/* làm tông giao trong sơn môn (place / order / guard / hall). Trả số ms nếu đã bấm, null nếu lúc này không làm được (ghi lý do, năm nay không thử lại) */
function tmGiaoTaiNui(ctx, r, g, T) {
  const du = CFG.tm.uuTienTongGiao && CFG.tm.giaoTaiNui ? tmDuty(r) : null; if (!du || !DUTY_NUI.includes(du.kind)) return null;
  const S0 = r.tongMon; if (!S0 || r.viTri !== S0.slot) return null;
  const nam = Math.floor(r.nam); T.giaoBo = T.giaoBo || {}; if (T.giaoBo[du.kind] === nam) return null;
  const ten0 = DUTY_TEN[du.kind] || du.kind;
  const bo = (why) => { T.giaoBo[du.kind] = nam; T.giaoLyDo = '📋 Tông giao (' + ten0 + ') chưa làm được: ' + why; alog(T.giaoLyDo); return null; };
  const dn = Number(du.done) || 0; if (T.giaoDem0 !== dn) { T.giaoDem0 = dn; T.giaoMo = 0; }
  if (++T.giaoMo > 4) return bo('đã mở việc ' + (T.giaoMo - 1) + ' lần mà chưa tính thêm. Mời đạo hữu xem.');
  const hd = safe(() => htViecHere(ctx), []) || [];
  const mo = (h, extra) => { const ten = tmClean(h.ten) || ten0; T.giao = Object.assign({ id: h.id, kind: du.kind, ten, done0: dn, chon: 0 }, extra || {}); T.giaoLyDo = '';
    if (r.oNoi !== r.viTri) safe(() => g.reopenPlace()); alog('📋 Làm tông giao (' + ten0 + ' ' + dn + '/' + (du.need ?? '?') + '): mở ' + ten + '.'); g.chooseActivity(h.id); return 700; };
  if (du.kind === 'guard') {
    if (S0.trial) return bo('đang có án treo ở Chấp pháp đường, game không cho trấn thủ.');
    const h = hd.find((x) => x.id === 'ev.tran_thu') || hd.find((x) => /trấn thủ/i.test(tmClean(x.ten))); if (!h) return bo('không thấy mục Trấn thủ trong sơn môn.');
    return mo(h); }
  if (du.kind === 'order') {
    const o = safe(() => fn('progress/tong_mon', 'sectOrder')(ctx), null); if (!o) return bo('tông chưa ra đơn.');
    const co = Number(safe(() => fn('progress/tong_mon', 'orderHave')(ctx, o.id), 0)) || 0; const ten = itemName(ctx, o.id);
    if (co < o.qty) { const sl = Number(r.nhanVat.tuiDo?.[o.id]) || 0; return bo('đơn cần ' + ten + ' ×' + o.qty + ', đang có ' + sl + (sl >= o.qty ? ' nhưng món đang KHÓA (mở khóa thì mod giao)' : '') + '. Đủ món thì mod tự giao.'); }
    const h = hd.find((x) => tmEncCo(ctx, x.id, /don_tong/)); if (!h) return bo('không thấy Bảo khố có mục giao đơn.');
    return mo(h); }
  if (du.kind === 'hall' && !S0.hall) return bo('chưa nhận chức đường: vào Chấp sự đường chọn một đường (mod không tự chọn chức).');
  const re = new RegExp('"nghia_vu_dem"\\s*:\\s*"' + du.kind + '"');
  const h = hd.find((x) => tmEncCo(ctx, x.id, re)); if (!h) return bo('chưa có việc trong sơn môn tính cho nghĩa vụ này (có thể đang hồi, thử lại năm sau).');
  return mo(h, { re }); }
/* bước trong sự kiện tông giao mod vừa mở */
function tmGiaoEnc(v, ch, r, g, T) {
  const G0 = T.giao; const ctx = ctxNow(); const du = tmDuty(r);
  const xong = !du || du.kind !== G0.kind || (Number(du.done) || 0) > G0.done0;
  const dong = (why) => { alog('📋 ' + G0.ten + ': ' + why); T.giao = null; const th = ch.find((c) => c.thoat && !c.risk && !(c.vat || []).length);
    if (th) { g.choose(th.index); return 600; } if (typeof g.resume === 'function') g.resume(null); else g.closeEncounter(); return 600; };
  if (G0.chon && xong) return dong(du && du.kind === G0.kind ? 'tông giao ' + (Number(du.done) || 0) + '/' + du.need + ', rời đi.' : 'xong việc tông giao.');
  if (G0.kind === 'guard') { if (G0.chon) return dong('chưa vào được trấn thủ.');
    const c = ch.find((x) => !x.thoat && !x.risk && !(x.vat || []).length && !x.xacNhan); if (!c) return dong('chưa có chỗ trấn thủ mở cho bậc của đạo hữu.');
    G0.chon = 1; alog('🛡 Nhận trấn thủ: ' + tmClean(c.text) + '.'); g.choose(c.index); return 700; }
  if (G0.kind === 'order') { const c = ch.find((x) => /^đơn của tông/i.test(tmClean(x.text)));
    if (c) { G0.chon = 1; alog('📦 Giao ' + tmClean(c.text) + '.'); g.choose(c.index); return 700; }
    if ((G0.menu = (G0.menu || 0) + 1) <= 2) { const m = tmChonKhoa(ctx, v.id, ch, /don_tong/); if (m) { alog('📦 ' + G0.ten + ': mở "' + tmClean(m.text) + '".'); g.choose(m.index); return 600; } }
    return dong('không thấy mục giao đơn (thiếu món hoặc kỳ này đã giao).'); }
  if ((G0.chon || 0) < 4) { const c = tmChonKhoa(ctx, v.id, ch, G0.re);
    if (c) { if (c.risk && !allowed(c.risk.level)) return dong('việc có trận ' + mucTen(c.risk.level) + ', ngoài màu cho phép.');
      G0.chon = (G0.chon || 0) + 1; alog('📋 ' + G0.ten + ': chọn "' + tmClean(c.text) + '" (tính cho tông giao).'); g.choose(c.index); return 700; }
    if (!G0.chon) { T.giaoBo = T.giaoBo || {}; T.giaoBo[G0.kind] = Math.floor(r.nam); T.giaoLyDo = '📋 Tông giao (' + (DUTY_TEN[G0.kind] || G0.kind) + ') chưa làm được: ' + G0.ten + ' lúc này không có lựa chọn tính cho tông giao (có thể đang hồi), thử lại năm sau. Các lựa chọn: ' + tmLietKe(ch); return dong('lúc này không có lựa chọn tính cho tông giao, thử lại năm sau.'); } }
  return tmBuoc(v, ch, { ten: G0.ten }, g); }
/* đang chờ bế quan sau khi nhận trấn thủ: nhập định đúng số năm còn thiếu (mốc gần nhất game cho) */
function tmBeQuan(r, g) {
  const T = AUTO.tm; const G0 = T && T.giao; if (!G0 || G0.kind !== 'guard') return undefined;
  const du = tmDuty(r); if (!du || du.kind !== 'guard') { T.giao = null; alog('🛡 Tông giao trấn thủ không còn: không nhập định.'); safe(() => g.nhapDinh(null)); return 600; }
  if (G0.bqDem !== (Number(du.done) || 0)) { G0.bqDem = Number(du.done) || 0; G0.bq = 0; }
  if ((G0.bq = (G0.bq || 0) + 1) > 3) return tmDung('Trấn thủ: bấm nhập định ' + (G0.bq - 1) + ' lần mà chưa vào. Mời đạo hữu xem.', false, 'tmKet');
  const p = safe(() => g.chuanBiBeQuan({ nam: 1, dan: [] }), null); const cb = p && p.cb; if (cb && cb.chan) { T.giao = null; safe(() => g.nhapDinh(null)); return tmDung('Trấn thủ: ' + cb.chan + '.', false, 'tmKet'); }
  const con = Math.max(0, (Number(du.need) || 0) - (Number(du.done) || 0)); const moc = ((cb && cb.moc) || []).filter((x) => Number(x) > 0);
  let nam = moc.find((x) => x >= con - 1e-9) ?? moc[moc.length - 1] ?? 1;
  { const H = safe(bqHan, null); const mx = safe(() => fn('character/character', 'thoNguyenToiDa')(r.nhanVat), null); let cap = H ? H.y : Infinity; if (mx) cap = Math.min(cap, mx - (Number(r.nhanVat.tuoi) || 0) - Math.max(Number(CFG.san.thoMin) || 0, 1));   /* rà soát 2026-12-09: không bế quan quá hạn việc đang nhận / thọ */
    if (nam > cap) { const m1 = moc.filter((x) => x <= cap + 1e-9).pop(); if (m1 === undefined) { T.giao = null; safe(() => g.nhapDinh(null)); return tmDung('Trấn thủ: mốc nhập định ngắn nhất dài hơn ' + yrs(Math.max(0, cap)) + ' còn lại (' + (H && H.y <= cap + 1e-9 ? H.ten + ' sắp hết hạn' : 'thọ') + '). Mời đạo hữu xem.', false, 'tmKet'); } alog('🛡 Trấn thủ: rút ngắn còn ' + yrs(m1) + ' cho kịp ' + (H && H.y <= cap + 1e-9 ? H.ten : 'thọ') + '.'); nam = m1; } }
  alog('🛡 Trấn thủ: nhập định ' + yrs(nam) + ' (tông giao còn thiếu ' + yrs(con) + ').'); g.nhapDinh({ nam, dan: [] }); return 800; }
/* Điện nhiệm vụ trong danh sách việc của sơn môn: theo id / tên (dữ liệu game), không có thì tìm sự kiện có việc thường trực */
const tmDien = (ctx) => { const hd = safe(() => htViecHere(ctx), []) || [];
  let h = hd.find((x) => /nhiem_vu/.test(String(x.id)) || /nhiệm vụ/i.test(String(x.ten || '')));
  if (!h) h = hd.find((x) => safe(() => (ctx.content.encounters.get(x.id)?.choices || []).some((c) => c && c.thuong_truc), false));
  return h || null; };
/* 7.0.0: dự đoán trận bằng đúng hàm game, tính cả quân kèm (combat/combat.taoRequest + combat/autoCombat.tocChien = đúng hàm game.duKienTran gọi).
   Mức của lựa chọn mà game ghi (choice_risk) coi "địch tháo chạy" là Đỏ; ở đây địch tháo chạy = không thua (tốc chiến buông tha, nhặt nửa chiến lợi phẩm).
   cx phải là bản đọc (readOnly) có cx.enc. Trả { lv: an_toan|ngang_suc|thua, fled, txt } hoặc null. */
const TM_LOI = { n: 0, cuoi: null };   /* 7.0.0: ghi bước hỏng gần nhất của tmDuKien (cho __HTT_LOC) */
const tmLoi = (buoc, e, x) => { TM_LOI.n++; TM_LOI.cuoi = { buoc, loi: e ? String((e && e.message) || e).slice(0, 200) : null, combat: x && x.combat, enc: safe(() => x && x.__enc, null) }; return null; };
function tmDuKien(cx, eff) { const tao = fn('combat/combat', 'taoRequest'); const mp = fn('combat/autoCombat', 'tocChien');   /* tocChien = p1(ctx, req): đúng hàm game.duKienTran gọi. (moPhongTran là TL(trạng thái trận, content), không nhận ctx: test 2026-12-10 lỗi structuredClone rngFor) */
  if (!tao || !mp) return tmLoi(!tao ? 'không có hàm combat/combat.taoRequest' : 'không có hàm combat/autoCombat.tocChien'); if (!cx || !eff || eff.combat === undefined) return null;
  let req = null; try { req = tao(cx, eff.combat, eff); } catch (e) { return tmLoi('taoRequest ném lỗi', e, eff); } if (!req) return tmLoi('taoRequest trả rỗng (biến ' + String(eff.combat) + ' = ' + String(safe(() => cx.enc.vars[String(eff.combat).replace(/[{}]/g, '')], '')) + ')', null, eff);
  let d = null; try { d = mp(cx, req); } catch (e) { return tmLoi('tocChien ném lỗi', e, eff); } if (!d) return tmLoi('tocChien trả rỗng', null, eff); const kq = d.ketQua || {}; const fled = !d.thang && !!kq.enemyFled;
  const lv = !(d.thang || fled) ? 'thua' : kq.thuongThe ? 'ngang_suc' : 'an_toan';
  const ds = safe(() => [req.enemyId, ...(req.kem || []).map((k) => k.enemyId)].map((id, i) => { const e = cx.content.enemies.get(id); return e && i === 0 && req.ten ? { ...e, ten: req.ten } : e; }).filter(Boolean), []) || [];   /* địch chính: tên game gán trong việc (vd Thiếu gia Cát Dương), sức theo mẫu địch */
  const cgMax = ds.reduce((m, e) => Math.max(m, Number(e.canh_gioi) || 0), -1); const dich = ds.slice(0, 4).map((e) => e.ten + (e.canh_gioi !== undefined ? ' (' + realmName(e.canh_gioi, 0).replace(/ Sơ kỳ$/, '') + ')' : ''));
  return { lv, fled, cgMax, txt: (lv === 'thua' ? 'game dự đoán thua' : fled ? 'game dự đoán địch tháo chạy sau ' + (d.nHiep || '?') + ' hiệp' : 'game dự đoán thắng') + (dich.length ? ' · địch: ' + dich.join(', ') : '') }; }
const tmCxDoc = (enc) => { const cx = safe(() => TT.game.readCtx(), null); if (!cx) return null; cx.readOnly = true; cx.enc = enc || cx.run.active; return cx.enc ? cx : null; };
/* Dự đoán trận của 1 việc trên bảng TRƯỚC khi nhận, với vars của việc (như game tự làm ở tin đồn), xét MỌI trận trong việc (mọi chặng, cả nhánh
   thành/bại), vì có việc chặng sau chỉ còn trận hiểm. Lấy trận xấu nhất. Việc đi sứ / hộ tống (ngoại vụ) không có trận định sẵn: dọc đường có thể bị
   chặn (biến cố chan_su), lấy mức hiểm nơi tới (encounter/do_hiem: mucHiem(doChenh)) làm mức. Kết quả nhớ theo việc + năm. */
const TM_RUI = new Map();
function tmRuiViec(o, err) { if (!o) return null; const r0 = runNow(); const k = o.id + '|' + Math.floor((r0 && r0.nam) || 0) + '|' + ((r0 && r0.nhanVat && r0.nhanVat.canhGioi) || 0) + '|' + (CFG.heLo ? 1 : 0); if (TM_RUI.has(k)) return TM_RUI.get(k);
  /* Bậc: an_toan 0, ngang_suc 1, chay 2 (địch tháo chạy: việc giết/bắt không xong), thua 3, khong_ro 3 (có trận mà không dựng được). */
  const BAC = { an_toan: 0, ngang_suc: 1, chay: 2, thua: 3, khong_ro: 3, hiem: 3, tu_dia: 3 }; let kq = null; const ghi = (dk) => { if (!kq || BAC[dk.lv] > BAC[kq.lv] || (BAC[dk.lv] === BAC[kq.lv] && dk.cgMax > kq.cgMax)) kq = { ...dk, cgMax: Math.max(dk.cgMax, kq ? kq.cgMax : -1) }; else kq.cgMax = Math.max(kq.cgMax, dk.cgMax); };
  if (err && o.slot) { const cx = tmCxDoc({ id: 'x' }); const lv = cx ? safe(() => fn('encounter/do_hiem', 'mucHiem')(fn('encounter/do_hiem', 'doChenh')(cx, cx.run, o.slot)).id, null) : null;
    if (lv) ghi({ lv, cgMax: -1, txt: 'nơi tới ' + mucTen(lv) + ' (dọc đường có thể bị chặn đánh)' }); }
  if (o.enc) { const cx = tmCxDoc({ id: o.enc, slot: o.slot, vars: { ...(o.vars || {}) }, nodeFlags: {}, hang: { tang: 1, so: 1, linhThach: 0, vat: {}, realm: true } });
    const E = cx && cx.content.encounters;
    if (E && E.get(o.enc)) {
      /* Gom MỌI hiệu ứng trận trong việc: mọi lựa chọn, mọi cảnh (scenes), nhánh thành/bại, và các sự kiện nối tiếp mà việc trỏ tới (chuỗi "ev.*" có trong content, sâu 2). */
      const effs = []; const seen = new WeakSet(); const evs = [o.enc]; const evSeen = new Set(evs);
      const walk = (x, d, sau, ev) => { if (!x || d > 12 || effs.length >= 24) return; if (typeof x === 'string') { if (sau < 2 && /^ev\./.test(x) && !evSeen.has(x) && E.get(x) && evs.length < 6) { evSeen.add(x); evs.push(x); walk(E.get(x), 0, sau + 1, x); } return; }
        if (typeof x !== 'object' || seen.has(x)) return; seen.add(x); if (!Array.isArray(x) && x.combat !== undefined) effs.push({ e: x, ev });
        for (const v of Array.isArray(x) ? x : Object.values(x)) walk(v, d + 1, sau, ev); };
      walk(E.get(o.enc), 0, 0, o.enc);
      /* Biến của việc ({dich}, {yeu_thu}, {dau_dan}…): việc đã nhận → lấy ở nút trên bản đồ (game đã gieo); chưa nhận → gieo thử bằng hàm game
         encounter/encounter.resolveVars trên bản sao (cùng trạng thái ngẫu nhiên lúc này, như khi bấm Nhận ngay). */
      const RV = fn('encounter/encounter', 'resolveVars'); const nut = safe(() => cx.run.nodes[o.slot], null); const VC = {};
      const varsOf = (ev) => { if (VC[ev]) return VC[ev]; let v = ev === o.enc && nut && nut.encounter === o.enc && nut.vars ? { ...nut.vars } : null;
        if (!v) v = (RV && safe(() => RV(cx, E.get(ev), o.slot, { ...(o.vars || {}), ...(ev !== o.enc ? varsOf(o.enc) : {}) }), null)) || { ...(o.vars || {}) }; VC[ev] = v; return v; };
      const hl = !!CFG.heLo; const CR = fn('encounter/choice_risk', 'combatRisk'); let n = 0; let hong = 0;
      const nhan = (e) => { const g0 = CR ? safe(() => CR(cx, e.combat, e), null) : null; if (!g0) return null;   /* nhãn game cho thấy (địch ẩn = unknown) */
        return { lv: g0.level === 'an_toan' || g0.level === 'ngang_suc' ? g0.level : 'thua', cgMax: -1, txt: 'nhãn game: ' + (g0.level === 'unknown' ? 'địch ẩn, không rõ sức' : mucTen(g0.level)) + (g0.enemy ? ' · ' + g0.enemy : '') }; };
      for (const { e, ev } of effs) { cx.enc = { id: ev, slot: o.slot, vars: varsOf(ev), nodeFlags: {}, hang: { tang: 1, so: 1, linhThach: 0, vat: {}, realm: true } }; let dk = null;
        if (hl) { dk = tmDuKien(cx, e); if (dk && dk.fled) dk = { ...dk, lv: 'chay', txt: dk.txt + ', việc không xong' }; if (!dk) { dk = nhan(e); if (dk) dk.txt += ' (Hé lộ không dựng được trận này)'; } }
        else { dk = nhan(e); if (dk) dk.txt += ' (Hé lộ tắt)'; }
        if (!dk) { hong++; continue; }   /* cả Hé lộ lẫn nhãn game đều không đọc được (địch gán giữa chừng): xét lúc gặp */
        n++; ghi(dk); }
      if (kq && n > 1) kq.txt += ' (trận khó nhất trong ' + n + ' trận của việc' + (evs.length > 1 ? ', ' + evs.length + ' chặng' : '') + ')';
      if (kq && hong) kq.txt += ' · ' + hong + ' trận chưa đọc được'; } }
  TM_RUI.set(k, kq); if (TM_RUI.size > 300) TM_RUI.delete(TM_RUI.keys().next().value); return kq; }
/* 7.0.0: danh sách việc đã rút lui, lưu bền trong CFG.tm.boQua {id việc: hạn} (qua các lượt Chạy). Id việc có năm nhận nên không trùng việc mới. */
const tmBoDs = () => { const t = CFG.tm || (CFG.tm = {}); if (!t.boQua || typeof t.boQua !== 'object') t.boQua = {}; return t.boQua; };
const tmBoQua = (v) => !!(v && v.id && tmBoDs()[v.id]);
/* Bỏ việc đã rút lui bằng game.boViec(id) (mã game T3e: gỡ việc, trừ danh vọng + 20% cống hiến của việc, đúng như khi quá hạn).
   Không bỏ việc tông giao (duty: bỏ = tội neglect_duty) và việc người nhờ (giver). Kiểm kết quả bằng viecNhan, không tin lời trả về. */
function tmBoViec(r, g) { const B = tmBoDs(); const ds = r.viecNhan || []; let doi = false;
  for (const id of Object.keys(B)) if (!ds.some((v) => v && v.id === id)) { delete B[id]; doi = true; }
  if (doi) saveCfg();
  if (r.active || r.tran || r.bienCo) return 0;
  const v = ds.find((x) => x && B[x.id] && !x.duty && !x.giver && !(AUTO.tm.boThu || {})[x.id]); if (!v || typeof g.boViec !== 'function') return 0;
  (AUTO.tm.boThu = AUTO.tm.boThu || {})[v.id] = 1; safe(() => g.boViec(v.id));
  const con = (runNow().viecNhan || []).some((x) => x && x.id === v.id);
  if (con) alog('⚠ Bỏ việc "' + tmClean(v.ten) + '" không được' + ((e) => e ? ' (' + tmClean(String(e)) + ')' : '')(safe(() => TT.game.state.error, '')) + ': mod chỉ bỏ qua, để việc tự hết hạn.');
  else { delete B[v.id]; saveCfg(); alog('↷ Đã bỏ việc "' + tmClean(v.ten) + '" bằng nút Bỏ việc của game.'); }
  return 500; }
function tongReset(r) { AUTO.tm = { n: 0, tt: 0, moBang: 0, dong: 0, vaoNode: {}, ch0: Number(r && r.nhanVat && r.nhanVat.congHien) || 0, baoGap: false, vuaMo: false }; }
/* Tông vụ / Cơ Duyên dùng cùng bộ máy với Tự Săn; chặn xung đột với auto ở mod khác bằng cùng xác nhận của Tự Săn. */
async function huyAutoStart(mode, again, beforeStart) { const k = modTuDongKhac(); if (k.length && !CFG.dungMeo) {
  if (!(await hoiChac('Đang có mod ' + k.join(', ') + ' cũng tự động', 'Chạy cả hai sẽ giành nhau. Dùng tự động của Hỗ Trợ Tân Thủ V8 (hãy tắt tự động ở mod kia)?'))) return false;
  CFG.dungMeo = true; saveCfg(); }
  if (!BUILD_OWNER.canAuto()) { toast('Mod khác đang chạy tự động. Hãy dừng lượt đó trước.'); return false; }
  if (beforeStart && !beforeStart()) return false;
  if (AUTO.on) autoStop('Đạo hữu chuyển chế độ tự động.', true); autoStart(false, mode); if (again) again(); return true; }
const tmBoard = (v, r) => Array.isArray(v.thuongTruc) || /treo|bang|board|bounty/i.test(String((r.active && r.active.waiting && r.active.waiting.kind) || v.waiting || ''));

function tongStep(r, nv, g) {
  const T = AUTO.tm || (tongReset(r), AUTO.tm); const ctx = ctxNow(); if (!ctx) return autoStop('Không đọc được bản đồ.');
  const S0 = r.tongMon; if (!S0 || !S0.slot) return autoStop('Chưa vào tông môn: Tự tông vụ không có việc để làm.', false, 'tmKhong');
  if (r.admin) return autoStop('Đạo hữu đang là Tông chủ / Lão tổ: không còn việc của đệ tử để làm.', false, 'tmKhong');
  T.vuaMo = false;
  // 1. Đang có việc sư môn: đi làm, việc sớm hết hạn trước
  { const w = tmBoViec(r, g); if (w) return w; }   /* 7.0.0: việc đã rút lui → bỏ bằng hàm game (phạt như quá hạn), việc tông giao thì chỉ bỏ qua */
  const jobs = tmViecXep(ctx, r).filter((v) => !tmBoQua(v));
  /* tm4-1245: tông giao làm trong sơn môn sắp hết hạn → làm trước việc đã nhận (trừ việc đã nhận sắp trễ hạn) */
  const duN = CFG.tm.uuTienTongGiao && CFG.tm.giaoTaiNui ? tmDuty(r) : null; const nuiOk = !!(duN && DUTY_NUI.includes(duN.kind) && (T.giaoBo || {})[duN.kind] !== Math.floor(r.nam));
  const gapNui = nuiOk && ((Number(duN.deadline) || 0) - r.nam) <= (duN.kind === 'guard' ? Math.max(0, (Number(duN.need) || 0) - (Number(duN.done) || 0)) + 1 : 1.5) && !jobs.some((v) => tmSlack(ctx, r, v) < 1);
  if (gapNui && !T.baoGapNui) { T.baoGapNui = true; alog('⏰ Tông giao (' + (DUTY_TEN[duN.kind] || duN.kind) + ') sắp hết hạn: về sơn môn làm trước.'); }
  if (jobs.length && !gapNui) { const v = jobs[0]; const ten = tmClean(v.ten) || 'việc sư môn'; const con = (Number(v.hetHanNam) || 0) - r.nam;
    if (r.viTri === v.slot) {
      if (tmLaNgoaiVu(v)) { const rows = safe(() => fn('progress/sect_errand', 'errandsAt')(ctx, v.slot), []) || []; const row0 = rows.find((x) => x.id === v.id) || rows[0];
        if (row0 && typeof g.doErrand === 'function') { const k = 'e|' + v.id; T.vaoNode[k] = (T.vaoNode[k] || 0) + 1; if (T.vaoNode[k] > 3) return autoStop('Việc "' + ten + '": đã tới nơi nhưng bấm việc nhiều lần không xong. Mời đạo hữu xem.', false, 'tmKet');
          alog('📨 ' + ten + ': ' + tmClean(row0.text) + '.'); if (r.oNoi !== r.viTri) safe(() => g.reopenPlace()); g.doErrand(row0.id); return 700; } }
      const k = 'n|' + v.id; T.vaoNode[k] = (T.vaoNode[k] || 0) + 1;
      /* tm3: lần vào trước có bỏ chạy (game dự đoán thua) thì không vào lại, tránh vòng vào việc → thua → ném đồ thoát */
      const chayNay = (AUTO.st && AUTO.st.chay) || 0; T.chayVao = T.chayVao || {};
      if (T.chayVao[k] !== undefined && chayNay > T.chayVao[k]) return autoStop('Việc "' + ten + '": địch trong việc mạnh hơn (game dự đoán thua, mod đã bỏ chạy). Mod không vào lại để khỏi mất thêm đồ: mạnh lên rồi bấm Chạy lại, hoặc tự làm.', false, 'tmManh');
      T.chayVao[k] = chayNay;
      if (T.vaoNode[k] > 3) return autoStop('Việc "' + ten + '": đã vào việc ở ' + placeName(ctx, v.slot) + ' ' + (T.vaoNode[k] - 1) + ' lần mà việc chưa xong. Mời đạo hữu xem, xong bấm Chạy lại.', false, 'tmKet');
      alog('🎯 Tới nơi làm việc "' + ten + '": vào việc.'); if (typeof g.enterNode === 'function') g.enterNode(v.slot); else g.travelTo(v.slot); return 700; }
    const y = travelY(ctx, v.slot); if (y === null) return autoStop('Việc "' + ten + '": không tìm được đường tới ' + placeName(ctx, v.slot) + '.', false, 'tmKet');
    if (y > con) return autoStop('Việc "' + ten + '" không kịp hạn (còn ' + yrs(con) + ', đường đi ' + yrs(y) + '). Mod không tự bỏ việc vì bỏ việc bị phạt: đạo hữu tự quyết.', false, 'tmHan');
    const blk = safe(() => g.travelBlockReason(v.slot), null); if (blk) return autoStop('Việc "' + ten + '": không đi tới được (' + blk + ').', false, 'tmKet');
    if (v.slot === S0.slot) { const p = maChanSonMon(ctx, v.slot); if (p) { const ma = maTrenNguoi(ctx); return autoStop('Việc "' + ten + '" ở sơn môn, nhưng tới đó có ' + maPct(p) + ' bị trưởng lão nhìn thấu ma khí và trục xuất' + (ma.length ? ' (đồ ma đang gắn kinh mạch: ' + ma.map((id) => itemName(ctx, id)).join(', ') + ')' : '') + '. Tháo đồ ma khỏi kinh mạch (để trong túi thì không sao) rồi bấm Chạy lại.', false, 'tmMa'); } }   /* tm3 (Huy): tỉ lệ thật của game */
    if (r.truyDuoi) return autoStop('Đang bị truy đuổi: việc "' + ten + '" ở ' + placeName(ctx, v.slot) + ' phải ra khỏi sơn môn nên mod dừng. Hết truy đuổi thì bấm Chạy lại.', false, 'tmKet');
    alog('🚶 Đi làm "' + ten + '" ở ' + placeName(ctx, v.slot) + ' (' + yrs(y) + ', hạn còn ' + yrs(con) + ').'); AUTO.prevSlot = r.viTri; AUTO.lastSlot = v.slot; g.travelTo(v.slot); return 700; }
  // 2. Hết việc: về sơn môn mở Điện nhiệm vụ
  if (!CFG.tm.bang && !CFG.tm.thuongTruc && !nuiOk) return autoStop('Đã tắt cả việc bảng lẫn việc thường trực.', false, 'tmTat');
  if (r.viTri !== S0.slot) { const y = travelY(ctx, S0.slot); const blk = safe(() => g.travelBlockReason(S0.slot), null); if (blk) return autoStop('Không về được sơn môn: ' + blk + '.', false, 'tmKet');
    { const p = maChanSonMon(ctx, S0.slot); if (p) { const ma = maTrenNguoi(ctx); return autoStop('Về sơn môn lúc này có ' + maPct(p) + ' bị trưởng lão nhìn thấu ma khí và trục xuất' + (ma.length ? ' (đồ ma đang gắn kinh mạch: ' + ma.map((id) => itemName(ctx, id)).join(', ') + ')' : '') + '. Tháo đồ ma khỏi kinh mạch (để trong túi thì không sao) rồi bấm Chạy lại.', false, 'tmMa'); } }   /* tm3 (Huy): tỉ lệ thật của game, chặn cả khi bật "Dùng đồ ma đạo" vì bị lộ ở sơn môn là bị trục xuất */
    alog('🏯 Về sơn môn ' + placeName(ctx, S0.slot) + (y !== null ? ' (' + yrs(y) + ')' : '') + ' nhận việc.'); g.travelTo(S0.slot); return 700; }
  { const w = tmGiaoTaiNui(ctx, r, g, T); if (w) return w; if (gapNui && jobs.length) return 300; }   /* tm4-1245: tông giao trong sơn môn trước khi mở bảng */
  if (!CFG.tm.bang && !CFG.tm.thuongTruc) return autoStop('Đã tắt cả việc bảng lẫn việc thường trực.', false, 'tmTat');
  const dien = tmDien(ctx); if (!dien) return autoStop('Không thấy Điện nhiệm vụ trong các việc ở sơn môn (có thể bậc chưa đủ hoặc tông không có điện). Gõ __HTT_TM() trong F12 → Console rồi gửi kết quả để sửa mod.', false, 'tmKet');
  if (++T.moBang > 3) return autoStop('Mở Điện nhiệm vụ nhiều lần mà không làm được gì. Gõ __HTT_TM() trong F12 → Console rồi gửi kết quả để sửa mod.', false, 'tmKet');
  if (r.oNoi !== r.viTri) safe(() => g.reopenPlace());
  T.vuaMo = true; alog('📜 Mở ' + (tmClean(dien.ten) || 'Điện nhiệm vụ') + '.'); g.chooseActivity(dien.id); return 700;
}

/* tm2: autoStop không trả gì; trả 0 để autoStep không rơi xuống luật chung của Tự săn (luật đó bấm rút lui, hỏng việc) */
const tmDung = (...a) => { autoStop(...a); return 0; };
/* 7.0.0 (test 2026-12-09: dừng "lựa chọn chưa rõ" mà nhật ký không nói có những lựa chọn nào): ghi từng lựa chọn kèm lý do mod không tự bấm */
const tmLietKe = (ch) => (ch || []).map((c, i) => (i + 1) + ') "' + tmClean(c.text) + '"' + [c.thoat ? 'rút lui / rời đi' : '', c.risk ? 'có trận ' + mucTen(c.risk.level) : '', c.chance ? 'may rủi' : '', (c.vat || []).length ? 'tốn đồ' : '', c.xacNhan ? 'cần xác nhận' : '', c.canhBao ? 'có cảnh báo' : '', c.available === false ? 'đang khóa' : ''].filter(Boolean).map((t) => ' [' + t + ']').join('')).join(' · ');
/* tm3: lựa chọn may rủi (có kiểm tra thành / bại) trong sự kiện của việc: tính tỉ lệ thành thật bằng hàm của game (như ⓘ Hé lộ);
   tỉ lệ thành ≥ ngưỡng cài đặt thì chọn, chọn cái cao nhất. Không tính được tỉ lệ thì không chọn (để dừng hỏi như cũ). Bỏ qua lựa chọn có trận, tốn đồ, cần xác nhận, có cảnh báo, và (8.3.4) lựa chọn có hại chắc chắn / bại nặng (hại nhẹ chỉ ở nhánh bại thì vẫn chọn khi đủ ngưỡng). */
function tmMayRui(v, ch, job, g) {
  const T = AUTO.tm; T.mayLyDo = ''; if (!CFG.tm.mayRui) return undefined;
  const ng = Math.min(100, Math.max(1, Number(CFG.tm.nguongMay) || 70)); const ds = []; let best = null;
  for (const c of ch) { if (!c.chance || c.risk || c.xacNhan || (c.vat || []).length || c.canhBao || c.available === false) continue;
    const p = huyTiLe(c); const ten = tmClean(c.text);   /* 8.3.5: Hé lộ tắt thì chỉ theo nhãn % game hiện */
    if (!p || !Number.isFinite(p.ok)) { ds.push('"' + ten + '": ' + (CFG.heLo ? 'không tính được tỉ lệ' : 'game không ghi số % (Hé lộ tắt nên mod không tự tính)')); continue; }
    const pc = Math.round(p.ok * 100);
    if (p.chac && p.chac !== 'ok') { ds.push('"' + ten + '": 🔮 biết trước ' + (p.chac === 'mot' ? 'chỉ thành một phần' : 'chắc chắn bại')); continue; }
    if (pc < ng) { ds.push('"' + ten + '": thành ' + pc + '%, dưới ngưỡng ' + ng + '%'); continue; }
    /* 8.3.4 (Huy): nhánh bại có hại mà tỉ lệ thành đạt ngưỡng thì vẫn chọn; hại ở nhánh thành / chắc chắn, hoặc nhánh bại nặng, hoặc không đọc được thì bỏ (huyHaiChac, them/86) */
    const hc = CFG.heLo ? huyHaiChac(v, c) : { hai: false, bai: '' }; if (hc.hai) { ds.push('"' + ten + '": thành ' + pc + '% nhưng có hại không chấp nhận được'); continue; }
    const bai = hc.bai;
    if (!best || p.ok > best.p.ok) best = { c, p, pc, bai }; }
  if (!ds.length && !best) return undefined;
  if (!best) { T.mayLyDo = ds.join(', '); return undefined; }
  const lk = 'may|' + v.id + '|' + best.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) > 6) { T.mayLyDo = 'đã chọn "' + tmClean(best.c.text) + '" 6 lần'; return undefined; }
  alog('🎲 ' + tmClean(job.ten) + ': chọn "' + tmClean(best.c.text) + '" (' + (best.p.nhan ? 'nhãn game ~' + best.pc + '% (Hé lộ tắt, không đoán nhánh bại)' : best.p.chac ? '🔮 biết trước: chắc chắn thành, tỉ lệ gốc ' + Math.round((best.p.goc || best.p).ok * 100) + '%' : 'thành ' + best.pc + '%, một phần ' + Math.round(best.p.mot * 100) + '%, bại ' + Math.round(best.p.bai * 100) + '%') + ' · ngưỡng ' + ng + '%' + (best.bai ? ' · bại: ' + best.bai + ', thành đạt ngưỡng nên vẫn chọn' : '') + ').');
  AUTO.mayTran = { id: v.id, nam: safe(() => runNow()?.nam, 0) || 0 };   /* tm3: nhớ để trận sinh ra từ lựa chọn này thì đánh luôn */
  g.choose(best.c.index); return 600; }
function tongEncounter(v, ch, r, g) {
  const T = AUTO.tm || (tongReset(r), AUTO.tm); const ctx = ctxNow(); if (!ctx) return undefined;
  if (T.giao && v.id === T.giao.id) { const w = tmGiaoEnc(v, ch, r, g, T); if (w !== undefined) return w; }   /* tm4-1245: tông giao trong sơn môn */
  // A. Sự kiện của việc đang làm (node việc, đi sứ, hộ tống): ưu tiên giao chiến trong màu cho phép, không bấm rút lui (rút là hỏng việc)
  if (!tmBoard(v, r)) {
    const job = safe(() => fn('world/bounty', 'viecDangLam')(ctx), null);
    if (T.vuaMo) { T.vuaMo = false; if (!job) { alog('⚠ Mở điện nhưng game mở "' + tmClean(v.ten || v.id) + '" (chờ: ' + String((r.active && r.active.waiting && r.active.waiting.kind) || v.waiting || 'không') + ').'); return tmDung('Mở Điện nhiệm vụ nhưng không nhận ra màn bảng. Gõ __HTT_TM() trong F12 → Console rồi gửi kết quả để sửa mod.', false, 'tmKet'); } }
    if (!job) return undefined;   // sự kiện khác giữa đường: luật chung của Tự săn
    return tmBuoc(v, ch, job, g);
  }
  return tongBang(v, ch, r, g, T, ctx);
}
/* 7.0.0 (Huy 2026-12-09: "tự quyết mọi quyết định trong game, có vấn đề thì load save"): gặp lựa chọn chưa rõ mà Hé lộ / may rủi / trận
   không quyết được thì tự chọn cái an toàn nhất theo dữ liệu sự kiện của game (phanLoaiLC, như Hé lộ):
   - loại: rút lui, tốn đồ, cần xác nhận, có cảnh báo, đang khóa, trận ngoài màu cho phép / địch mạnh, và mọi lựa chọn có hại (kể cả hại khi may rủi thất bại);
   - còn lại: lợi lớn > có lợi > không hại, cùng bậc thì tỉ lệ thành cao hơn;
   - không còn gì: rút lui nếu rút lui không hại (bỏ việc này, game có thể phạt như việc quá hạn). Theo mã game, tội "bỏ chạy khỏi việc tông" (flee_duty)
     chỉ tính khi bỏ chạy trong TRẬN (rh.fled), không tính lựa chọn rời đi trong sự kiện.
   Trả { c, why } hoặc null. CFG.tm.tuQuyet (mặc định bật). */
function tmAnToan(v, ch, choRut) { const ct = safe(() => ctxNow().content, null); if (!ct) return null;
  if (!CFG.heLo) { const lui = ch.find((c) => c.thoat && !c.risk && !c.check && !c.chance && !c.canhBao && !c.xacNhan && !(c.vat || []).length && c.available !== false);   /* Hé lộ tắt: không đọc kết quả ẩn, chỉ lối rút sạch */
    return lui && choRut ? { c: lui, why: 'Hé lộ tắt nên không đoán được lựa chọn khác, chọn lối rút không trận, không tốn gì', rut: true } : null; } const def = safe(() => ct.encounters.get(v.id), null); const defs = def ? (safe(() => choiceDefs(def), []) || []) : [];
  const sach = (x) => String(x || '').replace(/<[^>]*>/g, '').replace(/[-]/g, '').trim(); const vars = safe(() => TT.state().run.active?.vars, null) || {}; const cg = safe(() => runNow().nhanVat.canhGioi, 0) || 0;
  const L = []; let rut = null; const ngMay = Math.min(100, Math.max(1, Number(CFG.tm.nguongMay) || 70));
  for (const c of ch) { if ((c.vat || []).length || c.xacNhan || c.canhBao || c.available === false) continue;
    const d0 = defs.find((x) => x.re.test(sach(c.text))); const pl = safe(() => phanLoaiLC(ct, d0 ? d0.o : null, vars, cg, c.available, c.risk && c.risk.level), null); if (!pl) continue;
    if (huyHaiChac(v, c).hai) continue;   /* 8.3.4: nhánh bại có hại mà tỉ lệ thành đạt ngưỡng thì vẫn được */
    if (c.thoat) { if (!c.risk) rut = c; continue; }
    if (c.risk && (!allowed(c.risk.level) || pl.manh || !['an_toan', 'ngang_suc'].includes(c.risk.level))) continue;
    const p = c.chance && EV_API.tiLeThat ? safe(() => EV_API.tiLeThat(c), null) : null; if (c.chance && !(p && Number.isFinite(p.ok) && p.ok * 100 >= ngMay)) continue;   /* 8.3.4: lựa chọn may rủi chỉ khi tỉ lệ thành ≥ ngưỡng CFG.tm.nguongMay (không tính được tỉ lệ thì không chọn) */
    const pk = p && Number.isFinite(p.ok) ? p.ok : 1;
    const bac = pl.tier === 'kc' ? 3 : pl.tier === 'loi' ? 2 : pl.tier === 'trong' ? 1 : 0;
    L.push({ c, d: bac * 10 + pk, why: (bac === 3 ? 'lợi lớn' : bac === 2 ? 'có lợi' : 'không thấy hại') + (c.chance ? (p && p.chac ? ', 🔮 biết trước chắc chắn thành (tỉ lệ gốc ' + Math.round((p.goc || p).ok * 100) + '%)' : ', may rủi thành ~' + Math.round(pk * 100) + '% (đủ ngưỡng ' + ngMay + '%), thất bại cũng không hại') : '') + (c.risk ? ', có trận ' + mucTen(c.risk.level) : '') }); }
  L.sort((a, b) => b.d - a.d); if (L.length) return L[0];
  if (rut && choRut) return { c: rut, why: 'không còn lựa chọn nào an toàn, rút lui (bỏ việc này) cũng không hại', rut: true };
  return null; }
/* các bước trong sự kiện của việc: ưu tiên giao chiến trong màu cho phép, không bấm rút lui (rút là hỏng việc) */
/* 7.0.0: lựa chọn giao chiến game ghi ngoài màu cho phép: tính lại bằng tmDuKien (game ghi Đỏ cả khi địch sẽ tháo chạy). Trả { c, dk } hoặc null. */
function tmTranLai(v, ch) { if (!CFG.heLo) return null; const cx = tmCxDoc(); if (!cx) return null; const def = safe(() => cx.content.encounters.get(v.id), null); const defs = def ? (safe(() => choiceDefs(def), []) || []) : []; if (!defs.length) return null;
  const sach = (x) => String(x || '').replace(/<[^>]*>/g, '').replace(/[\ue000-\uf8ff]/g, '').trim(); const L = [];
  for (const c of ch) { if (!c.risk || allowed(c.risk.level) || c.risk.level === 'tu_dia' || (c.vat || []).length || c.xacNhan || c.canhBao) continue;
    const d0 = defs.find((x) => x.re.test(sach(c.text))); const eff = d0 && d0.o && !d0.o.check && (d0.o.effects || []).find((e) => e && e.combat !== undefined); if (!eff) continue;
    const dk = tmDuKien(cx, eff); if (dk && allowed(dk.lv)) L.push({ c, dk, d: dk.lv === 'an_toan' ? 0 : 1 }); }
  L.sort((a, b) => a.d - b.d); return L[0] || null; }
function tmBuoc(v, ch, job, g) { const T = AUTO.tm; {
    const fight = ch.filter((c) => c.risk && allowed(c.risk.level)).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];
    if (fight) { alog('⚔ ' + tmClean(job.ten) + ': ' + tmClean(fight.text) + ' (' + mucTen(fight.risk.level) + ').'); g.choose(fight.index); return 600; }
    { const f2 = tmTranLai(v, ch); if (f2) { alog('⚔ ' + tmClean(job.ten) + ': ' + tmClean(f2.c.text) + ' (game ghi ' + mucTen(f2.c.risk.level) + ', nhưng ' + f2.dk.txt + ': không thua).'); g.choose(f2.c.index); return 600; } }
    if (ch.length && ch.every((c) => c.risk)) { const any = ch[0]; return tmDung('Việc "' + tmClean(job.ten) + '": địch ở mức ' + mucTen(any.risk.level) + ', ngoài màu cho phép. Mod không đánh.', false, 'tmManh'); }
    const may = tmMayRui(v, ch, job, g); if (may !== undefined) return may;   /* tm3: lựa chọn may rủi theo ngưỡng tỉ lệ thành */
    /* 8.3.3: lựa chọn có kiểm tra (may rủi) do tmMayRui quyết theo ngưỡng CFG.tm.nguongMay; chonHeLo (ngưỡng 60% của Tự săn) không chọn thêm để khỏi vượt ngưỡng đó. */
    const k = CFG.heLo ? chonHeLo(v, ch.filter((c) => !c.thoat && !c.chance)) : null; if (k) { const lk = 'tm|' + v.id + '|' + k.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 6) { alog('🔮 ' + tmClean(job.ten) + ': chọn "' + tmClean(k.c.text) + '" (' + k.why + ').'); g.choose(k.c.index); return 600; } }
    if (CFG.tm.tuQuyet !== false) { const a = tmAnToan(v, ch, true); const lk = 'tq|' + v.id + '|' + (a ? a.c.index : '');
      AUTO.lap = AUTO.lap || {}; if (a && (AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 4) { alog('🤖 ' + tmClean(job.ten) + ': các lựa chọn ' + tmLietKe(ch) + ' → tự chọn "' + tmClean(a.c.text) + '" (' + a.why + ').');
        if (a.rut && job.id) { const B = tmBoDs(); B[job.id] = Number(job.hetHanNam) || 1; saveCfg(); alog('↷ Rút lui khỏi việc "' + tmClean(job.ten) + '": mod không vào lại việc này' + (job.duty ? ' (việc tông giao: không bỏ, để tự hết hạn)' : ', sẽ bỏ việc bằng nút Bỏ việc của game (phạt như quá hạn)') + '.'); }
        g.choose(a.c.index); return 600; } }
    alog('✋ Việc "' + tmClean(job.ten) + '" (' + tmClean(v.ten || v.id) + ') có các lựa chọn: ' + tmLietKe(ch) + '. Mod không tự chọn vì chưa biết lựa chọn nào có lợi (Hé lộ không cho thấy, không phải trận trong màu cho phép, không phải may rủi đủ ngưỡng).');
    return tmDung('Việc "' + tmClean(job.ten) + '": lựa chọn chưa rõ lợi hại' + (T.mayLyDo ? ' (' + T.mayLyDo + ')' : '') + '. Mời đạo hữu tự chọn, xong mod làm tiếp.');
  } }
function tongBang(v, ch, r, g, T, ctx) {
  // B. Màn bảng Điện nhiệm vụ đang mở
  T.vuaMo = false; T.moBang = 0;
  const nv = r.nhanVat; const me = Number(nv.canhGioi) || 0; const du = CFG.tm.uuTienTongGiao ? tmDuty(r) : null;
  const dongBang = (why) => { if (++T.dong > 3) return tmDung('Không đóng được màn bảng Điện nhiệm vụ. Mời đạo hữu đóng tay rồi bấm Chạy lại.', false, 'tmKet');
    alog('📕 Đóng bảng: ' + why); if (typeof g.resume === 'function') g.resume(null); else g.closeEncounter(); return 600; };
  if (tmViec(r).some((x) => !tmBoQua(x))) return dongBang('đã có việc, đi làm.');
  T.dong = 0;
  const toiDa = Number(CFG.tm.toiDa) || 20;
  if (CFG.tm.bang && T.n < toiDa) {
    const offers = (safe(() => r.noiChon[r.viTri].treoThuong.viec, null) || []).filter(Boolean); const taken = new Set((r.viecNhan || []).map((x) => x.id));
    const BR = fn('world/bounty', 'bountyRealm'); const lech = Number(CFG.tm.lechMax) || 0;
    const dg = du && du.kind === 'bounty' ? tmDutyGap(ctx, du) : null; const lechDu = dg !== null && CFG.tm.giaoVuotLech ? Math.max(lech, dg) : lech;   /* tm4-1245: việc tông giao được vượt "Việc khó nhất" tới đúng mức tông đòi */
    const L = [];
    for (const o of offers) { if (taken.has(o.id)) continue; if (r.truyDuoi && o.slot !== r.viTri) continue;   /* tm3-1915: đang bị truy đuổi thì chỉ nhận việc ngay trong sơn môn */ const err = tmLaNgoaiVu(o);
      if (err && !(o.kind === 'envoy' ? CFG.tm.diSu : CFG.tm.hoTong)) continue;
      const cg = err ? null : safe(() => BR(ctx, r, o), null); const gap = cg === null || cg === undefined ? null : cg - me;
      const tinh = du && ((du.kind === 'bounty' && !err && o.congHien && gap !== null && gap >= dg) || (du.kind === 'errand' && err));   /* việc này xong được tính cho tông giao */
      if (!err && (gap === null || gap > (tinh ? lechDu : lech))) continue;
      const dk = tmRuiViec(o, err); { const vuot = dk && dk.cgMax >= 0 && dk.cgMax - me > (tinh ? lechDu : lech);
        if (dk && (!allowed(dk.lv) || vuot)) { (T.boBang = T.boBang || []).push(tmClean(o.ten) + ': ' + dk.txt + (vuot ? ' (địch +' + (dk.cgMax - me) + ' cảnh giới, quá "Việc khó nhất")' : MUC_TEN[dk.lv] ? ' (' + mucTen(dk.lv) + ', ngoài màu cho phép)' : '')); continue; } }   /* 7.0.0: đọc trận thật (cả quân kèm) trước khi nhận */
      const y = travelY(ctx, o.slot); if (y === null || y > (Number(o.han) || 3) * (tinh ? 0.85 : 0.6)) continue;   // đường đi không quá 60% hạn (việc tính tông giao: 85%)
      let d = (Number(o.congHien) || 0) / (y + 0.5);
      if (gap !== null && gap > 0) d *= Math.pow(1 - Math.min(100, Math.max(0, Number(CFG.tm.phatKho) || 0)) / 100, gap);   /* tm3 (Huy): việc càng khó hơn mình càng bị trừ điểm, mỗi cảnh giới chênh trừ phatKho% */
      if (tinh) d += 1e6;
      L.push({ o, err, gap, y, d, dk }); }
    if (dg !== null && dg > lech && !T.baoGap) { T.baoGap = true; alog(CFG.tm.giaoVuotLech ? '📋 Tông giao cần việc địch cao hơn ' + dg + ' cảnh giới: chỉ riêng việc tính cho tông giao được nhận vượt "Việc khó nhất". Trận vẫn theo màu cho phép và dự đoán thắng.' : '⚠ Việc tông giao cần việc địch cao hơn ' + dg + ' cảnh giới, vượt "Việc khó nhất": bật "Tông giao được vượt độ khó" hoặc nâng độ khó nếu muốn mod lo phần này.'); }
    if (T.hlBao !== !!CFG.heLo) { T.hlBao = !!CFG.heLo; alog(CFG.heLo ? '🔮 Lọc việc theo Hé lộ: dựng trận thật của mọi chặng (địch, quân kèm, cảnh giới, kết quả dự đoán) trước khi nhận.' : '🔮 Hé lộ đang TẮT: lọc việc chỉ theo nhãn trận game cho thấy, việc có địch ẩn hoặc Đỏ/Tím đều bỏ; biến cố chỉ chọn lối rút sạch. Bật Hé lộ (🔮 trên thanh tiêu đề mod) để mod đọc trận đầy đủ.'); }
    if ((T.boBang || []).length) { alog('⏭ Không nhận ' + T.boBang.length + ' việc vì trận không chắc thắng: ' + T.boBang.slice(0, 4).join(' · ') + (T.boBang.length > 4 ? ' …' : '') + '.'); T.boBang = []; }
    L.sort((a, b) => b.d - a.d); const best = L[0];
    if (best && typeof g.nhanViec === 'function') { const o = best.o; T.n++;
      alog('📜 Nhận việc ' + T.n + ': ' + tmClean(o.ten) + ' ở ' + placeName(ctx, o.slot) + (best.err ? ' (ngoại vụ)' : ' (địch ' + (best.gap > 0 ? '+' : '') + best.gap + ' cảnh giới)') + (o.congHien ? ', ' + num(o.congHien) + ' cống hiến' : '') + (best.d >= 1e6 ? ' · tính cho việc tông giao' : '') + ' · 🔮 ' + (best.dk ? best.dk.txt : 'không có trận định sẵn') + '.');
      g.nhanViec(o.id); return 700; } }
  if (CFG.tm.thuongTruc && T.tt < (Number(CFG.tm.thuongTrucMax) || 0) && typeof g.lamViecThuongTruc === 'function') {
    const c = (v.thuongTruc || []).find((x) => x && x.available && !x.xacNhan && !(x.vat || []).length && !x.risk);
    if (c) { T.tt++; alog('🧹 Việc thường trực ' + T.tt + ': ' + tmClean(c.text) + '.'); g.lamViecThuongTruc(c.index); return 800; } }
  const why = T.n >= toiDa ? 'Đã nhận đủ ' + T.n + ' việc theo cài đặt.' : 'Hết việc vừa sức trên bảng' + (CFG.tm.thuongTruc ? ' và hết lượt việc thường trực' : '') + '. Bảng tự làm mới sau mỗi năm.';
  return tmDung(why, false, 'tmHet');
}

// 7.0.0: dò lọc việc: gõ __HTT_LOC() khi đứng ở sơn môn (bảng việc của nơi đang đứng) → mỗi việc: mod thấy trận gì, có nhận không
safe(() => { window.__HTT_LOC = () => { const r = runNow(); const cx = ctxNow(); if (!r || !cx) return 'chưa vào kiếp'; TM_RUI.clear(); const me = Number(r.nhanVat.canhGioi) || 0; const lech = Number(CFG.tm.lechMax) || 0;
  const offers = (safe(() => r.noiChon[r.viTri].treoThuong.viec, null) || []).filter(Boolean); const BR = fn('world/bounty', 'bountyRealm');
  TM_LOI.n = 0; TM_LOI.cuoi = null; const kq = { heLo: !!CFG.heLo, mau: CFG.san.mau, lechMax: lech, viec: offers.map((o) => { const err = tmLaNgoaiVu(o); const dk = tmRuiViec(o, err); const cg = err ? null : safe(() => BR(cx, r, o), null);
    return { ten: tmClean(o.ten), id: o.id, enc: o.enc, kind: o.kind, ngoaiVu: !!err, dichGame: cg === null ? null : cg - me, du_kien: dk, nhan: !dk || (allowed(dk.lv) && !(dk.cgMax >= 0 && dk.cgMax - me > lech)) }; }),
    dangNhan: (r.viecNhan || []).map((o) => ({ ten: tmClean(o.ten), enc: o.enc, kind: o.kind, du_kien: tmRuiViec(o, tmLaNgoaiVu(o)) })) }; kq.loiDungTran = { lan: TM_LOI.n, cuoi: TM_LOI.cuoi }; return kq; }; });
// Dò cho bản sửa: gõ __HTT_TM() trong F12 → Console, chép kết quả gửi người sửa mod
safe(() => { window.__HTT_THU_MAY = (on) => { AUTO.mayThu = !!on; AUTO.mayTran = null; return AUTO.mayThu; }; });   /* tm3: công cụ thử, mặc định tắt */
safe(() => { window.__HTT_TM = () => { const r = runNow(); const cx = ctxNow(); const g = G(); if (!r) return 'chưa vào kiếp';
  const ev = safe(() => g.encounterView(), null);
  return { mode: AUTO.mode, on: AUTO.on, why: AUTO.why, tm: AUTO.tm, sect: r.tongMon && { slot: r.tongMon.slot, capBac: r.tongMon.capBac, duty: r.tongMon.duty }, viTri: r.viTri, oNoi: r.oNoi,
    dien: safe(() => tmDien(cx), null), giao: { gap: safe(() => r.tongMon.duty && tmDutyGap(cx, r.tongMon.duty), null), don: safe(() => fn('progress/tong_mon', 'sectOrder')(cx), null), dang: AUTO.tm && AUTO.tm.giao, lyDo: AUTO.tm && AUTO.tm.giaoLyDo, bo: AUTO.tm && AUTO.tm.giaoBo,
      viecNui: safe(() => htViecHere(cx).filter((h) => tmEncCo(cx, h.id, /nghia_vu_dem|don_tong/) || h.id === 'ev.tran_thu').map((h) => h.id), null) }, hoatDong: safe(() => htViecHere(cx).map((h) => ({ id: h.id, ten: h.ten })), null),
    waiting: r.active && r.active.waiting && r.active.waiting.kind, view: ev && { id: ev.id, ten: ev.ten, waiting: ev.waiting, done: ev.done, choices: (ev.choices || []).map((c) => ({ i: c.index, t: tmClean(c.text), ok: c.available, risk: c.risk && c.risk.level })), thuongTruc: ev.thuongTruc && ev.thuongTruc.map((c) => ({ i: c.index, t: tmClean(c.text), ok: c.available })) },
    bang: safe(() => (r.noiChon?.[r.viTri]?.treoThuong?.viec || []).map((o) => ({ id: o.id, ten: tmClean(o.ten), slot: o.slot, kind: o.kind, congHien: o.congHien, han: o.han })), null),
    viecNhan: (r.viecNhan || []).map((v) => ({ id: v.id, ten: tmClean(v.ten), slot: v.slot, kind: v.kind, tuNoi: v.tuNoi, het: v.hetHanNam, giver: v.giver })),
    log: (AUTO.log || []).slice(0, 15).map((x) => x.t) }; }; });

/* ── mục 🏯 Tự Tông Vụ trong tab Tự động (gọi từ VIEWS.td, ngay sau mục Săn yêu) ── */
function huyTongMuc(a, ctx, again) {
const g = G();
const kem = (row, ngan) => { const w = el('div', 'display:grid;gap:0'); w.append(row, el('div', S.sub + ';margin:-1px 0 5px 2px', ngan)); return w; };
a.append(section('td_tm', '🏯 Tự Tông Vụ', (b) => {
  const r = ctx.run; const S0 = r && r.tongMon; const tv = safe(() => g.tongMonView && g.tongMonView(), null);
  if (!S0 || !S0.slot || !tv) { b.append(lock('Chưa vào tông môn', 'vào tông môn rồi mod tự nhận việc ở Điện nhiệm vụ')); return; }
  const dang = AUTO.on && AUTO.mode === 'tong'; const cho = AUTO.choTay && !AUTO.on && AUTO.mode === 'tong';
  const st = el('div', S.card + ';border-left:4px solid ' + (dang ? MUC.xanh : 'var(--vien-muc)'));
  st.append(el('div', 'font-weight:700;' + F(14) + ';color:' + (dang ? MUC.xanh : 'var(--muc)'), dang ? '● Đang làm tông vụ' + (AUTO.tm ? ' · đã nhận ' + AUTO.tm.n + ' việc, ' + AUTO.tm.tt + ' việc thường trực' : '') : '○ Đang nghỉ'),
    el('div', S.sub, dang ? 'Mod tự về sơn môn, nhận việc vừa sức, đi làm, đánh theo luật Tự săn. Bấm Dừng bất cứ lúc nào.' : (AUTO.mode === 'tong' && AUTO.why ? 'Lần cuối: ' + AUTO.why : 'Bấm Chạy: mod tự nhận việc Điện nhiệm vụ, làm việc thường trực, ưu tiên việc tông giao.')));
  const big = dang || cho ? btn(cho ? '⏸ Chờ bạn · Dừng' : '⏹ DỪNG TÔNG VỤ', () => { autoStop('Đạo hữu bấm Dừng.', true); again(); }, 'nut-chinh')
    : btn('▶ CHẠY TỰ TÔNG VỤ', () => { void huyAutoStart('tong', again); }, 'nut-chinh');
  big.style.cssText += ';width:100%;min-height:48px;' + F(17); st.prepend(big);
  const du = tv.law && tv.law.duty; if (du) st.append(line('📋 Việc tông giao: ' + (du.name || DUTY_TEN[du.kind] || du.kind) + ' ' + (du.done ?? 0) + '/' + (du.need ?? '?') + (du.yearsLeft !== undefined ? ' · còn ' + yrs(du.yearsLeft) : ''), null, du.yearsLeft !== undefined && du.yearsLeft < 1 ? MUC.do : null));
  if (du && AUTO.tm && AUTO.tm.giaoLyDo) st.append(el('div', S.sub + ';color:#b8322a', AUTO.tm.giaoLyDo));
  for (const v of tmViec(r).slice(0, 3)) st.append(line('🎯 Đang nhận: ' + tmClean(v.ten) + ' · ' + placeName(ctx, v.slot) + ' · hạn còn ' + yrs((Number(v.hetHanNam) || 0) - r.nam), null));
  if (AUTO.tm && AUTO.mode === 'tong') { const d = (Number(r.nhanVat.congHien) || 0) - AUTO.tm.ch0; st.append(el('div', S.sub, 'Cống hiến lượt này: ' + (d >= 0 ? '+' : '') + num(d) + ' · công tích ' + num(tv.congTich ?? 0))); }
  { const sb = safe(() => huyStatBox(ctx, 'tong'), null); if (sb) st.append(sb); }
  if (AUTO.mode === 'tong') for (const e of (AUTO.log || []).slice(0, 3)) { const t = String(e.t || ''); st.append(el('div', S.sub + (/^(⏹|💀|⚠|✋)|Lỗi|lỗi/.test(t) ? ';color:#b8322a' : ''), t.slice(0, 90))); }
  b.append(st);
  const bt = (label, k, tip) => batTat(label, () => !!CFG.tm[k], (v) => { CFG.tm[k] = v; }, tip);
  b.append(fold('td_tmcd', '⚙ Tùy chọn tông vụ', 'Nhận việc gì · độ khó', (cd) => { cd.append(
    nhom('Nhận việc gì',
      kem(bt('Việc trên bảng Điện nhiệm vụ', 'bang', 'Nhận việc đánh quái / ngoại vụ trên bảng, đi tới nơi, đánh theo luật Tự săn. Mỗi lần nhận 1 việc, làm xong mới nhận việc khác.'), 'Mặc định: Bật.'),
      kem(bt('Việc thường trực', 'thuongTruc', 'Khi bảng không còn việc vừa sức: làm việc thường trực của điện (làm tại chỗ, không hạn) tới số lần giới hạn ở Nâng cao.'), 'Mặc định: Bật. Làm khi bảng hết việc vừa sức.'),
      kem(bt('Ưu tiên việc tông giao', 'uuTienTongGiao', 'Đang có nhiệm vụ tông giao chưa xong: trên bảng chọn trước việc được tính (việc đủ độ khó tông đòi, hoặc ngoại vụ); việc đã nhận được tính thì làm trước (trừ việc khác sắp trễ hạn).'), 'Mặc định: Bật. Quá hạn tông giao bị +15 tội.'),
      kem(bt('Làm tông giao trong sơn môn', 'giaoTaiNui', 'Trấn thủ (bế quan đúng số năm còn thiếu), giao đơn ở Bảo khố khi đủ món, việc ở nơi đặc trưng, việc chức đường. Sắp hết hạn thì về núi làm trước việc đã nhận. Không tự chọn chức đường, không tự mua món cho đơn.'), 'Mặc định: Bật.'),
      kem(bt('Tông giao được vượt độ khó', 'giaoVuotLech', 'Tông đòi việc địch cao hơn bạn (thường là Chân truyền, +1 cảnh giới) mà "Việc khó nhất" thấp hơn: riêng việc tính cho tông giao vẫn được nhận, tới đúng mức tông đòi. Trận vẫn theo màu cho phép và dự đoán thắng; thua thì bỏ chạy (ở tông ma, bỏ chạy giữa việc tông là có tội: mod dừng hỏi thay vì tự chạy).'), 'Mặc định: Tắt.'),
      kem(bt('Gặp lựa chọn chưa rõ: tự chọn an toàn', 'tuQuyet', 'Trong sự kiện của việc (và cơ duyên), khi Hé lộ, may rủi, trận đều không quyết được: mod tự chọn lựa chọn không hại theo dữ liệu sự kiện của game (lựa chọn may rủi chỉ khi tỉ lệ thành đạt ngưỡng của công tắc may rủi (mặc định 70%); bỏ rút lui, tốn đồ, cần xác nhận, có cảnh báo, trận ngoài màu, lựa chọn hại chắc chắn hoặc bại nặng như mất thọ lớn, vi phạm luật, bị xét án; hại nhẹ chỉ ở nhánh bại thì vẫn chọn nếu tỉ lệ thành đạt ngưỡng). Không còn gì an toàn thì rút lui nếu rút lui không hại (không áp dụng ở tông ma). Tắt: dừng hỏi bạn như trước. Lý do chọn ghi trong nhật ký.'), 'Mặc định: Bật. Tắt thì dừng hỏi bạn.'),
      kem(bt('Việc đi sứ', 'diSu', 'Đi sứ: mang thư / cống phẩm tới tông khác; trên đường có thể bị chặn.'), 'Mặc định: Bật.'),
      kem(bt('Việc hộ tống', 'hoTong', 'Hộ tống đồng môn: người đi cùng chết là việc hỏng.'), 'Mặc định: Tắt. Người đi cùng chết là hỏng việc.')),
    nhom('Độ khó',
      kem(hang('Việc khó nhất được nhận', 'So cảnh giới địch của việc với bạn. Dễ: chỉ việc địch thấp hơn · Ngang sức: tới bằng bạn · Khó: cả việc địch cao hơn 1 cảnh giới. Việc tông giao của Chân truyền cần Khó.', chonNut([[-1, 'Dễ'], [0, 'Ngang sức'], [1, 'Khó']], (v) => Number(CFG.tm.lechMax) === v, (v) => { CFG.tm.lechMax = v; saveCfg(); act('tông vụ lệch=' + v); })), 'Mặc định: Ngang sức.')),
    fold('td_tmnc', '⚙ Nâng cao', 'Trừ điểm việc khó · giới hạn mỗi lượt', (c2) => c2.append(
      kem(hang('Trừ điểm việc khó (% mỗi cảnh giới)', 'Khi chọn việc trên bảng, mỗi cảnh giới địch cao hơn bạn thì điểm của việc (cống hiến chia đường đi) bị trừ chừng này %, cộng dồn. 0: chỉ nhìn cống hiến. 100: luôn chọn việc không khó hơn mình nếu còn. Không ảnh hưởng ưu tiên tông giao.', soO(() => CFG.tm.phatKho, (v) => { CFG.tm.phatKho = v; }, 0, 100)), 'Mặc định 30: việc khó hơn 1 cảnh giới phải cho nhiều hơn ~43% cống hiến mới được chọn.'),
      kem(hang('Số việc bảng tối đa mỗi lượt', null, soO(() => CFG.tm.toiDa, (v) => { CFG.tm.toiDa = v; }, 1, 200)), 'Mặc định 20. Đủ số thì mod dừng.'),
      kem(hang('Số việc thường trực tối đa mỗi lượt', null, soO(() => CFG.tm.thuongTrucMax, (v) => { CFG.tm.thuongTrucMax = v; }, 0, 200)), 'Mặc định 10.'))),
    el('div', S.sub, 'Trận, màu địch, bỏ chạy, ăn đan, khi nào dừng: theo cài đặt Tự săn (Săn yêu, 🛠 Nâng cao). Mod không tự bỏ việc đã nhận. Về sơn môn mà game báo có nguy cơ lộ ma khí thì mod dừng trước.'));
  }));
}, false, AUTO.on && AUTO.mode === 'tong' ? '● đang làm' : 'Điện nhiệm vụ, tông giao'));
}
