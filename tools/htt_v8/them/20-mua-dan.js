// Tự mua đan chữa thương (bản Huy, port từ 5.0.3; đã thử thật ở tm3-1800). Mặc định TẮT.
// Khi đang mở màn mua của một tiệm bán bằng linh thạch: mua đan chữa thương dùng được ở cảnh giới này (hiệu quả trên giá cao nhất)
// tới khi đủ số viên cần giữ. Có trần: chừa lại ít nhất giuLT linh thạch, chi tối đa namLT linh thạch mỗi năm. Mua là mất tiền, không hoàn lại.
// 7.2.x: đủ như 5.0.3 (đan hồi khí huyết khi bật dùng đan trong trận, chừa tiền build; viền/chip ở 25-bang-dan.js).
CFG.dan = Object.assign({ tuMua: false, giu: 3, giuLT: 200, namLT: 300 }, CFG.dan || {});
/* 8.3.5 (Huy: tách đếm đan chữa thương và đan hồi khí huyết): giu / min là của đan CHỮA THƯƠNG; giuMau / minMau là của đan HỒI KHÍ HUYẾT. Cấu hình cũ chưa có thì lấy đúng số cũ (trước đây hai loại dùng chung một số), từ đó chỉnh riêng. */
if (CFG.dan.giuMau === undefined) CFG.dan.giuMau = CFG.dan.giu;
const danGiuMau = () => Math.max(0, Math.floor(Number(CFG.dan.giuMau) || 0));
/* hàm game: core/character/heal_item.healOf (lượng đỡ thương), kernel/effects.healTooWeak (đan quá yếu với cảnh giới), itemUseBlockReason (kháng đan, luật hướng tu…) */
let DAN_H = null; const danHam = () => { if (DAN_H && DAN_H.healOf) return DAN_H; DAN_H = { healOf: khoHam('character/heal_item', 'healOf'), chan: khoHam('kernel/effects', 'itemUseBlockReason'), yeu: khoHam('kernel/effects', 'healTooWeak') }; return DAN_H; };
const danHealOf = (it) => { if (!it) return 0; const H = danHam(); if (H.healOf) return Number(safe(() => H.healOf(it), 0)) || 0;
  let n = 0; for (const e of it.dung || []) { if (e && typeof e.thuong_the === 'number') return 0; if (e && typeof e.heal === 'number') n += e.heal; } return n; };
/* lý do KHÔNG dùng được lúc này (null = dùng được) */
const danLyThuong = (ctx, it) => { const nv = ctx.run.nhanVat; const H = danHam();
  if (H.yeu) { if (safe(() => H.yeu(nv, it), false)) return 'đan lực quá yếu với cảnh giới hiện tại'; }
  else if (it.canh_gioi !== undefined && (nv.canhGioi || 0) > it.canh_gioi + 2) return 'đan lực quá yếu với cảnh giới hiện tại';
  if (H.chan) { const r = safe(() => H.chan(nv, it, ctx.run.flags || {}), null); if (r) return String(r); } return null; };
/* số viên chữa thương dùng được đang có trong túi */
const danCo = (ctx) => { let n = 0; for (const [id, k] of Object.entries(ctx.run.nhanVat.tuiDo || {})) { if (!(k > 0)) continue; const it = ctx.content.items.get(id); if (it && danHealOf(it) > 0 && !danLyThuong(ctx, it)) n += k; } return n; };
const DMUA = { t: 0 };
function danTuMua() { if (!BUILD_OWNER.canAuto() || !CFG.dan.tuMua) return;
  if (!document.querySelector('.ui-trade')) return; const r = runNow(); if (!r || r.tran || r.bienCo || r.truyDuoi || r.ketThuc) return;
  if (Date.now() - DMUA.t < 2000) return; const g = G(); if (typeof g.shopBuy !== 'function' || typeof g.shopView !== 'function') return; const sv = safe(() => g.shopView(), null); if (!sv || !Array.isArray(sv.offers) || sv.currency !== 'linh_thach') return;
  DMUA.t = Date.now(); const ctx = ctxNow(); if (!ctx) return; const ct = ctx.content; const nam = Math.floor(r.nam || 0);
  let C2 = CFG.dan.chi; if (!C2 || C2.seed !== seedKey() || C2.nam !== nam) C2 = CFG.dan.chi = { seed: seedKey(), nam, lt: 0 };
  const giu = Math.max(0, Math.floor(Number(CFG.dan.giu) || 0)); const T = danTui(ctx); const can = { thuong: Math.max(0, giu - T.nThuong), mau: CFG.dan.tranDung ? Math.max(0, danGiuMau() - T.nMau) : 0 };   /* 7.2.8: như 5.0.3, bật dùng đan trong trận thì mua cả đan hồi khí huyết */
  if (!can.thuong && !can.mau) return;
  const ngan = () => { const vi = Number((safe(() => g.shopView(), null) || sv).wallet) || 0; return Math.min(vi - Math.max(0, Number(CFG.dan.giuLT) || 0) - (CFG.dan.chuaBuild !== false ? huyDanCb() : 0), Math.max(0, Number(CFG.dan.namLT) || 0) - C2.lt); };
  let doi = false;
  for (const loai of ['thuong', 'mau']) { if (loai === 'mau' && doi) { const c3 = ctxNow(); if (c3) can.mau = CFG.dan.tranDung ? Math.max(0, danGiuMau() - danTui(c3).nMau) : 0; }   /* 8.3.5: đan hai tác dụng vừa mua cho chữa thương đã tính vào đan hồi khí huyết, không mua thừa */
  let con = can[loai]; if (!con) continue; const L = danLoc(ctx, sv, loai).filter((x) => !x.ly);
  for (const x of L) { let mua = 0, chi = 0; while (con > 0) { if (ngan() < x.o.unitPrice) break; const truoc = (runNow().nhanVat.tuiDo || {})[x.o.itemId] || 0; const vt = Number(safe(() => g.shopView().wallet, 0)) || 0;
      const e = safe(() => g.shopBuy(x.o.index, 1), 'loi'); const sau = (runNow().nhanVat.tuiDo || {})[x.o.itemId] || 0; const vs = Number(safe(() => g.shopView().wallet, 0)) || 0;
      if (sau <= truoc) { CFG.dan.loi = typeof e === 'string' && e ? e : (safe(() => TT.game.state.error, '') || 'mua không thành'); doi = true; break; }
      const d = sau - truoc; mua += d; con -= d; const tien = Math.max(0, vt - vs) || x.o.unitPrice; chi += tien; C2.lt += tien; doi = true; }
    if (mua) { const tin = 'Tự mua ' + mua + ' viên ' + (x.it.ten || x.o.itemId) + ' (' + num(chi) + ' linh thạch) ở ' + (sv.title || 'tiệm'); act(tin); safe(() => feed('💊 ' + tin + ' · năm nay đã chi ' + num(C2.lt) + '/' + num(Number(CFG.dan.namLT) || 0))); toast('💊 ' + tin); }
    if (!con || ngan() <= 0) break; }
  if (ngan() <= 0) break; }
  if (doi) saveCfg(); }
/* đan bán ở tiệm theo loại: thuong = chữa thương (healOf), mau = hồi khí huyết trong trận; xếp theo hiệu quả / giá */
function danLoc(ctx, sv, loai) { const ct = ctx.content; return (sv.offers || []).filter((o) => o && !o.lockedReason && (o.stock === undefined || o.stock > 0) && o.unitPrice > 0).map((o) => { const it = ct.items.get(o.itemId); if (!it) return null;
    const v = loai === 'thuong' ? danHealOf(it) : (danHealOf(it) > 0 ? 0 : danMauOf(it)); if (!(v > 0)) return null; const ly = loai === 'thuong' ? danLyThuong(ctx, it) : danLyMau(ctx, it); return { o, it, v, ly, hq: v / o.unitPrice }; }).filter(Boolean)
    .sort((a, b) => b.hq - a.hq || a.o.unitPrice - b.o.unitPrice); }
/* 7.2.0 (như 5.0.3): chừa tiền cho món build mục tiêu bán ở chính tiệm này (MUA.combo của tiệm đang mở, tính bằng linh thạch) */
function huyDanCb() { return safe(() => (MUA.combo && MUA.combo.key === comboKhoa() && MUA.combo.dv === 'linh thạch' ? Number(MUA.combo.tong) || 0 : 0), 0) || 0; }
HUY_KHOI.push(() => { setInterval(() => safe(danTuMua), 2500); });
/* mục 💊 Tự mua đan trong tab Tự động (gọi từ VIEWS.td, sau mục Tự Tông Vụ) */
function huyDanMuc(a, ctx) {
  a.append(section('td_dan', '💊 Đan dược', (b) => {
    b.append(batTat('Tự mua đan chữa thương khi mở tiệm', () => !!CFG.dan.tuMua, (v) => { CFG.dan.tuMua = v; }, 'Mặc định: Tắt. Bật: khi bạn (hoặc Tự săn) mở màn mua của một tiệm bán bằng linh thạch, mod tự mua đan chữa thương dùng được ở cảnh giới này (đỡ thương trên giá cao nhất) cho tới khi đủ số viên cần giữ; nếu bật dùng đan trong trận thì mua thêm đan hồi khí huyết tới số "giữ đủ đan hồi khí huyết" (đếm riêng, không lẫn với đan chữa thương). Mua là mất tiền, không hoàn lại. Không mua bằng cống hiến, không mua khi chưa mở tiệm.'));
    const so = (k, ten, max) => { const r = el('label', 'display:flex;gap:6px;align-items:center;padding:3px 0;' + F(13)); const i = document.createElement('input'); i.type = 'number'; i.min = '0'; i.max = String(max); i.value = String(CFG.dan[k] ?? 0); i.style.cssText = 'width:84px;font-size:16px'; i.onchange = () => { CFG.dan[k] = Math.max(0, Math.min(max, Math.floor(Number(i.value) || 0))); saveCfg(); }; r.append(el('span', 'flex:1', ten), i); b.append(r); };
    b.append(batTat('Chừa tiền cho build mục tiêu', () => CFG.dan.chuaBuild !== false, (v) => { CFG.dan.chuaBuild = v; }, 'Mặc định: Bật. Không tiêu vào số linh thạch cần để mua các món build mục tiêu bán ở chính tiệm đó.'));
    so('giu', 'Giữ đủ đan chữa thương (viên) · mặc định 3', 99); so('giuMau', 'Giữ đủ đan hồi khí huyết (viên; đan vừa chữa thương vừa hồi máu chỉ tính phần dư sau khi đủ số chữa thương; chỉ khi bật dùng đan trong trận) · mặc định 3', 99); so('giuLT', 'Luôn chừa lại ít nhất (linh thạch) · mặc định 200', 1e9); so('namLT', 'Chi tối đa mỗi năm (linh thạch) · mặc định 300', 1e9);
    const c2 = CFG.dan.chi; const r = ctx && ctx.run;
    const tn = r ? safe(() => danTui(ctx), null) : null; b.append(el('div', S.sub, 'Đang có ' + (tn ? tn.nThuong : 0) + ' viên đan chữa thương dùng được' + (CFG.dan.tranDung ? ' · ' + (tn ? tn.nMau : 0) + ' viên đan hồi khí huyết dùng được' : '') + ' · năm nay đã tự mua ' + num(c2 && r && c2.seed === seedKey() && c2.nam === Math.floor(r.nam || 0) ? c2.lt : 0) + ' linh thạch.' + (CFG.dan.loi ? ' Lỗi lần trước: ' + CFG.dan.loi : '')));
    safe(() => huyDanBang(b, ctx));
  }, false, CFG.dan.tuMua ? 'Đang bật · giữ ' + (CFG.dan.giu || 0) + ' chữa thương' + (CFG.dan.tranDung ? ' · ' + danGiuMau() + ' hồi khí huyết' : '') : 'Đang tắt'));
}
/* 7.2.6: hàm dò CHỈ ĐỌC cho Tự mua đan: window.__HTT_DAN() → ở tiệm đang mở, theo cài đặt hiện tại mod SẼ mua gì (cùng bộ lọc / thứ tự / ngân sách với danTuMua), không gọi shopBuy.
   Ngoài tiệm: chỉ báo đan đang có, số cần giữ. */
function huyDanXem() { const ctx = ctxNow(); if (!ctx) return { loi: 'chưa vào kiếp' }; const ct = ctx.content; const r = ctx.run; const g = G(); const nam = Math.floor(r.nam || 0);
  const C2 = CFG.dan.chi && CFG.dan.chi.seed === seedKey() && CFG.dan.chi.nam === nam ? CFG.dan.chi : { lt: 0 }; const giu = Math.max(0, Math.floor(Number(CFG.dan.giu) || 0)); const co = danCo(ctx);
  const out = { ban: VER, tu_mua: !!CFG.dan.tuMua, dang_co_dung_duoc: co, giu_du: giu, giu_mau: danGiuMau(), dang_co_mau: danTui(ctx).nMau, can_mua_mau: CFG.dan.tranDung ? Math.max(0, danGiuMau() - danTui(ctx).nMau) : 0, can_mua: Math.max(0, giu - co), nam_nay_da_chi: C2.lt, chi_toi_da_nam: Number(CFG.dan.namLT) || 0, luon_chua: Number(CFG.dan.giuLT) || 0, chua_build: CFG.dan.chuaBuild !== false ? huyDanCb() : 0 };
  const sv = safe(() => g.shopView(), null); if (!sv || !document.querySelector('.ui-trade')) { out.o_tiem = false; out.ly = 'không đứng ở màn mua của tiệm'; return out; }
  out.o_tiem = sv.title || true; out.tien_te = sv.currency; out.vi = Number(sv.wallet) || 0; if (sv.currency !== 'linh_thach') { out.ly = 'tiệm này không bán bằng linh thạch → không tự mua'; return out; }
  const T = danTui(ctx); const can = { thuong: out.can_mua, mau: CFG.dan.tranDung ? Math.max(0, danGiuMau() - T.nMau) : 0 }; out.dang_co_mau = T.nMau; out.can_mua_mau = can.mau; out.mua_ca_mau = !!CFG.dan.tranDung;
  let vi = out.vi, chiNam = C2.lt; const ngan = () => Math.min(vi - out.luon_chua - out.chua_build, out.chi_toi_da_nam - chiNam); out.ngan_sach = ngan();
  const LT = danLoc(ctx, sv, 'thuong'), LM = danLoc(ctx, sv, 'mau'); const ghi = (x, dv) => x.it.ten + ' · ' + dv + ' · ' + x.o.unitPrice + ' LT' + (x.ly ? ' · ✗ ' + x.ly : '');
  out.dan_o_tiem = LT.map((x) => ghi(x, 'đỡ ' + x.v)); out.dan_mau_o_tiem = LM.map((x) => ghi(x, 'hồi ' + Math.round(x.v * 100) + '% khí huyết') + (CFG.dan.tranDung ? '' : ' · không tự mua (tắt dùng đan trong trận)'));
  const se = []; for (const [loai, L] of [['thuong', LT], ['mau', LM]]) { let con = can[loai]; if (!con) continue; for (const x of L.filter((y) => !y.ly)) { let k = 0; while (con > 0 && ngan() >= x.o.unitPrice && (x.o.stock === undefined || k < x.o.stock)) { k++; con--; vi -= x.o.unitPrice; chiNam += x.o.unitPrice; } if (k) se.push(x.it.ten + ' ×' + k + ' (' + k * x.o.unitPrice + ' LT)'); if (!con || ngan() <= 0) break; } }
  out.se_mua = se; if (!se.length) out.ly = !out.tu_mua ? 'Tự mua đang tắt (nếu bật thì vẫn như trên)' : !can.thuong && !can.mau ? 'đã đủ số viên cần giữ' : !(can.thuong && LT.some((y) => !y.ly)) && !(can.mau && LM.some((y) => !y.ly)) ? 'tiệm không có loại đan cần mua (dùng được, còn hàng, túi không đầy)' : 'không đủ ngân sách (ví − luôn chừa − chừa build, hoặc hết mức chi năm)';
  return out; }
HUY_KHOI.push(() => { safe(() => { window.__HTT_DAN = () => huyDanXem(); }); });
