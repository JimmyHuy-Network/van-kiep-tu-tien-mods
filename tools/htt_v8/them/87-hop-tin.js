/* ===== 8.4.0 (Huy): Hộp tin cập nhật nhanh + tự xóa tin hết đúng =====
   Trước: runChecks (quét sinh tin) chỉ chạy khi có sự kiện game (timePass, travel…) hoặc năm nguyên đổi, nên mua đan / hết thương / xong việc không làm tin đổi;
   tin cần vắng 3 lần quét liên tiếp mới biến mất (~3 năm game); tin tạo ngoài runChecks (Tự săn dừng, túi đầy, tu vi đầy, bí cảnh…) hầu như không bao giờ hết.
   Giờ: (1) dấu vân tay trạng thái (túi, thương thế, cảnh giới, nơi đứng, tông, việc tông, Tự Săn…) đổi thì xếp lịch quét ngay (qua scheduleCheck: chờ rảnh, giãn nhịp tự động nếu quét nặng);
   (2) tin sống vắng 2 lần quét liên tiếp là xóa (không xét nhóm tin mà dữ liệu nguồn đang thiếu, tránh xóa nhầm);
   (3) mỗi loại tin có điều kiện "còn đúng" (huyTinHet) kiểm mỗi lần quét. */
const HUY_MISS = 2;
const HUY_TK = { n: 0, ms: 0, max: 0, cuoi: 0, tb: 0, trig: 0, xoa: 0, lyDo: {} };
function huyTkGhi(ms) { HUY_TK.n++; HUY_TK.ms = Math.round(ms); HUY_TK.max = Math.max(HUY_TK.max, Math.round(ms)); HUY_TK.cuoi = Date.now(); HUY_TK.tb = Math.round((HUY_TK.tb * (HUY_TK.n - 1) + ms) / HUY_TK.n); }
/* có tính "vắng một lần quét" cho tin này không: nhóm tin mà dữ liệu nguồn của nó đang thiếu thì bỏ qua */
function huyDemMiss(x) { const L = x.loai;
  if ((L === 'hen' || L === 'thecuc') && safe(() => missing('hen').length, 0)) return false;
  if (L === 'dibao' && safe(() => missing('dibao').length, 0)) return false;
  return true; }
/* điều kiện "còn đúng" cho tin tạo ngoài runChecks; trả chuỗi lý do nếu tin hết đúng, '' nếu còn */
function huyTinHet(x, nam) { const k = String(x.k || ''); const r = runNow(); if (!r) return '';
  const nv = r.nhanVat || {};
  if (k === 'san|dung') return AUTO.on ? 'tự động đã chạy lại' : '';
  if (k.startsWith('tuiday|')) return !AUTO.on || !AUTO.baoTui ? 'Tự săn không còn báo túi đầy' : '';
  if (k.startsWith('tvday|')) { const cg = Number(k.split('|')[1]); if (nv.canhGioi !== cg) return 'đã đổi cảnh giới'; const R0 = C('kernel/realms'); const need = safe(() => R0.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null); return need && nv.tuVi < need ? 'tu vi không còn đầy' : ''; }
  if (k.startsWith('bcv|') || k.startsWith('bctrieu|') || k.startsWith('bchan|')) { const sl = k.split('|')[1]; return !r.realmTrip || (k.startsWith('bcv|') && sl && sl !== 'undefined' && r.realmTrip.slot !== sl) ? 'đã ra khỏi bí cảnh' : ''; }
  if (k === 'hai-ban-7-8') return !(window.tuTienMods || []).some((m) => m && m.id === 'ho_tro_tan_thu_tm') ? 'không còn bản 7.x' : '';
  if (k.startsWith('khan|')) return !safe(() => cnLon(k.slice(5), VER), false) ? 'đã lên bản này hoặc mới hơn' : '';
  return ''; }
/* nạp lại: tin cũ lưu trong localStorage cũng được kiểm theo điều kiện trên ở lần quét đầu */
HUY_KHOI.push(() => {
  let fp = ''; setInterval(() => safe(() => { if (document.hidden) return; const r = runNow(); if (!r || r.ketThuc) { fp = ''; return; } const nv = r.nhanVat || {}; const tui = nv.tuiDo || {}; let n = 0; let s = 0; for (const id in tui) { n++; s += Number(tui[id]) || 0; }
    const du = (r.tongMon && r.tongMon.duty) || null; const f = [seedKey(), Math.floor(r.nam), nv.thuongThe, nv.canhGioi, nv.tieuCanhGioi, r.viTri, r.tongMon && r.tongMon.slot, n, s, (r.viecNhan || []).length, du && (du.done + '/' + du.need), !!r.realmTrip, !!AUTO.on, !!AUTO.baoTui, (nv.lockedItems || []).length, (nv.favoriteItems || nv.yeuThich || []).length].join('|');
    if (fp && f !== fp) { HUY_TK.trig++; scheduleCheck(); } else if (notiList().some((x) => x.live && !x.gone && x.miss > 0 && x.miss < HUY_MISS)) { HUY_TK.trig++; scheduleCheck(); } /* tin vừa vắng 1 lần: quét thêm 1 lần để chốt (không đợi sự kiện game) */ fp = f; }), 1000);
  /* dò: __HTT_HOPTIN() → số lần quét, thời gian quét (ms), chu kỳ giãn nhịp hiện tại, danh sách tin */
  safe(() => { window.__HTT_HOPTIN = () => ({ quet: HUY_TK.n, msCuoi: HUY_TK.ms, msTB: HUY_TK.tb, msMax: HUY_TK.max, truoc: HUY_TK.cuoi ? Math.round((Date.now() - HUY_TK.cuoi) / 100) / 10 + 's' : null, kichHoat: HUY_TK.trig, gianMs: QUIET.gian || 1500, xoa: HUY_TK.xoa, lyDo: HUY_TK.lyDo, miss: HUY_MISS,
    tin: notiList().map((x) => ({ k: x.k, t: x.t, lv: x.lv, live: !!x.live, miss: x.miss || 0, seen: !!x.seen, lo: !!x.lo })) }); }); });
