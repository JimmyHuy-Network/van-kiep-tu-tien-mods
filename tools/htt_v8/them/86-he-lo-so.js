// 8.3.0 · Hé lộ trong sự kiện: số hiện ra khớp thực tế khi bật mod Điều Chỉnh Thu Hoạch, và hiện danh vọng theo phe.
// Các hàm này được gọi từ phanLoaiLC (vá trong dung.py). Dùng `function` để hoisting: phanLoaiLC có thể chạy trước khi tệp này chạy hết lúc khởi động.
// Không phụ thuộc mod khác: không có Điều Chỉnh Thu Hoạch, mod tắt, hoặc đọc lỗi → hệ số 1, Hé lộ giữ nguyên số gốc của game.
var HUY_HS;
// Hệ số lấy từ CẤU HÌNH THẬT của Điều Chỉnh Thu Hoạch (localStorage 'mod:dieu_chinh_thu_hoach:cfg', nó ghi mỗi lần đổi), đúng luật hs() của mod đó:
// bat tắt → 1; kẹp 0..10 (HS_MAX của nó). Chỉ đọc khi mod đó đang chạy (có trong window.tuTienMods).
function huyDocHs() {
  const r = {};
  try {
    if (!(window.tuTienMods || []).some((m) => m && m.id === 'dieu_chinh_thu_hoach')) return r;
    const c = JSON.parse(localStorage.getItem('mod:dieu_chinh_thu_hoach:cfg') || '{}') || {};
    if ('bat' in c && !c.bat) return r;
    for (const k of ['tv', 'lt', 'ch']) { const v = Number(c[k]); if (c[k] !== undefined && c[k] !== null && isFinite(v) && v !== 1) r[k] = Math.max(0, Math.min(10, v)); }
  } catch (_) { /* giữ 1 */ }
  return r;
}
function huyHs(k) { HUY_HS = HUY_HS || { t: 0, v: {} }; const now = Date.now(); if (now - HUY_HS.t > 500) { HUY_HS.t = now; HUY_HS.v = huyDocHs(); } return k in HUY_HS.v ? HUY_HS.v[k] : 1; }
// Cống hiến dạng {so, theo_canh_gioi:true}: game nhân thêm hệ số theo cấp bậc trong tông (đo: capBac 2/3/4 → ×2/×4/×8, còn lại ×1; không đổi theo cảnh giới).
// Lấy thẳng hàm của game (progress/tong_mon.heSoCongHien) để không chép bảng; đọc lỗi → 1 (số gốc trong sự kiện).
function huyHsCanh() {
  const v = Number(safe(() => C('progress/tong_mon').heSoCongHien(ctxNow()), 1));
  return isFinite(v) && v > 0 ? v : 1;
}
function huyNhanTxt(a, b) { return a === b ? '+' + a : '+' + a + ' → +' + b; }
function huyGhiChuHs() {
  const T = [['tv', 'tu vi'], ['lt', 'linh thạch'], ['ch', 'cống hiến']].filter((x) => huyHs(x[0]) !== 1).map((x) => x[1] + ' ×' + String(huyHs(x[0])).replace('.', ','));
  return 'Số sau mũi tên đã nhân hệ số của mod Điều Chỉnh Thu Hoạch (' + T.join(', ') + '); trước mũi tên là số gốc game ghi.';
}
// Danh vọng: game ghi dạng {phe: số} (đã thử: số cộng/trừ đúng bằng số trong sự kiện). Tên phe lấy từ bảng của game; 3 loại chung chung
// ('yeu_toc', 'nuoc', 'toc') game tự đổi thành tộc/nước ở nơi đó khi áp, nên chỉ ghi chung, không đoán tên cụ thể.
function huyTenDv(k) {
  if (k === 'yeu_toc') return 'yêu tộc';
  if (k === 'nuoc') return 'nước này';
  if (k === 'toc') return 'tộc nơi này';
  const t = safe(() => C('character/danh_vong').DANH_VONG, null);
  return (t && typeof t[k] === 'string' && t[k]) || String(k).replace(/_/g, ' ');
}
function huyDanhVong(dv, bai, inT, out) {
  if (!dv || !out) return;
  const hau = bai ? ' nếu bại' : inT ? ' nếu thắng' : '';
  const ghi = (n, ten) => { n = Number(n); if (!isFinite(n) || !n) return; out.push((n > 0 ? '+' : '−') + Math.abs(n) + ' danh vọng' + (ten ? ' ' + ten : '') + hau); };
  if (typeof dv === 'object' && !Array.isArray(dv)) { for (const [k, v] of Object.entries(dv)) ghi(v, huyTenDv(k)); } else ghi(Array.isArray(dv) ? dv[1] : dv, '');
}

// 8.3.2 · Tự chọn (chonHeLo): lựa chọn có kiểm tra chỉ được chọn khi tỉ lệ THÀNH ≥ 60% (ngưỡng cũ của bản gốc). Tỉ lệ lấy từ tiLeThat (giống Hé lộ).
// Không có kiểm tra → như cũ (chắc). Có kiểm tra mà không đọc được tỉ lệ → theo nhãn game: số % ≥ 60 hoặc "dễ" (≥70%); nhãn khác ("vừa sức", "khó", "phó mặc") coi là chưa chắc.
function huyChac(c, p) {
  if (!c || !c.chance) return true;
  if (p && typeof p.ok === 'number') return p.ok >= 0.6;
  const lab = String(c.chance); const n = parseFloat(lab.replace(',', '.'));
  if (/%/.test(lab) && isFinite(n)) return n >= 60;
  return /dễ/i.test(lab);
}
