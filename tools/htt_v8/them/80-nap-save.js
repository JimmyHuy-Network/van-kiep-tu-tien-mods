/* ===== 7.0.0: nạp save thì không tự chạy tiếp =====
   Test 2026-12-09: nạp save cũ (năm lùi) trong lúc mod "chờ tay" (AUTO.choTay) hoặc còn cờ chạy tiếp sau F5 (CFG.sanDang) → mod tự chạy Tự tông vụ.
   Nhận ra nạp save: kiếp khác (seed | năm bắt đầu | kiếp) hoặc năm lùi so với mốc mod ghi. Khi đó: dừng, bỏ chờ tay, xóa cờ chạy tiếp, ghi nhật ký.
   Mốc lưu cả vào CFG.sanMoc (khi đang chạy / còn cờ) để bắt cả trường hợp F5 sau khi nạp. */
const NAP = { moc: null, luu: 0 };
const napKhoa = (r) => String(r.seed) + '|' + String(r.namBatDau) + '|' + String(r.kiep ?? '');
const napLech = (r, m) => !!(m && r && (m.k !== napKhoa(r) || (Number(r.nam) || 0) < (Number(m.nam) || 0) - 0.01));
/* Gọi lúc khởi động trước khi chạy tiếp (vá 'chạy tiếp sau F5: bỏ nếu đã nạp save'): true = đã nạp save khác → không chạy tiếp. */
function huyNapSave(r) { if (!napLech(r, CFG.sanMoc)) return false;
  alog('📂 Thấy save khác lúc trước (' + (CFG.sanMoc.k !== napKhoa(r) ? 'kiếp khác' : 'năm ' + (Math.round((Number(CFG.sanMoc.nam) || 0) * 100) / 100) + ' → ' + (Math.round((Number(r.nam) || 0) * 100) / 100)) + '): mod không tự chạy tiếp. Bấm Chạy nếu muốn.');
  CFG.sanDang = 0; CFG.sanMoc = null; AUTO.choTay = false; saveCfg(); safe(autoBadge); return true; }
/* So save đang chạy với mốc vừa thấy; nạp save khác thì dừng ngay. true = vừa dừng.
   Gọi ở đầu MỖI nhịp tự động (vá 'nạp save: kiểm trước mỗi nhịp tự động'): nếu chỉ kiểm theo đồng hồ 1,5 giây thì mod còn chơi thêm vài tháng trên save vừa nạp. */
function huyNapKiem() { const r = runNow(); if (!r || r.ketThuc) return false; let dung = false;
  if (napLech(r, NAP.moc) && (AUTO.on || AUTO.choTay || CFG.sanDang)) { const m = NAP.moc; const kiepKhac = m.k !== napKhoa(r);
    const why = '📂 Nạp save (' + (kiepKhac ? 'kiếp khác' : 'năm ' + (Math.round(m.nam * 100) / 100) + ' → ' + (Math.round((Number(r.nam) || 0) * 100) / 100)) + '): mod dừng, không tự chạy tiếp. Bấm Chạy nếu muốn.';
    AUTO.choTay = false; if (AUTO.on) autoStop(why); else alog(why); CFG.sanDang = 0; CFG.sanMoc = null; AUTO.choTay = false; saveCfg(); safe(autoBadge); dung = true; }
  NAP.moc = { k: napKhoa(r), nam: Number(r.nam) || 0 };
  if ((AUTO.on || CFG.sanDang) && Date.now() - NAP.luu > 20000) { NAP.luu = Date.now(); CFG.sanMoc = NAP.moc; saveCfg(); }
  return dung; }
HUY_KHOI.push(() => { setInterval(() => safe(huyNapKiem), 1500); });
