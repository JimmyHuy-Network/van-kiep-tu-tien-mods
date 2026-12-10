// Thống kê riêng theo chế độ (bản Huy, port từ 5.0.3 tm3-0902): AUTO.stM.san / tong / cd, bấm Chạy lượt mới thì xóa bộ đếm của chế độ đó.
// Thêm đếm cống hiến, việc xong; tách phần mod Điều Chỉnh Thu Hoạch cộng thêm (globalThis.__TLR_THEM, DCTH 0.3.1 trở lên).
// Móc bằng các vá "thống kê: …" trong tools/htt_v8/dung.py (newStat, trackStat, statBox, autoStart).
function tlrThem() { const t = globalThis.__TLR_THEM; return t && typeof t === 'object' ? { lt: Number(t.lt) || 0, ch: Number(t.ch) || 0, tv: Number(t.tv) || 0 } : null; }
/* phần thêm vào bảng thống kê của gốc: cống hiến, việc xong, phần DCTH cộng */
function huyStatThem(box, o, s2) {
  if (s2.ch) o('Cống hiến', (s2.ch >= 0 ? '+' : '') + num(Math.round(s2.ch)), 'Cống hiến tông môn chênh lệch lúc mod chạy.');
  if (s2.viec) o('Việc xong', s2.viec, 'Số việc đã nhận biến khỏi danh sách việc (xong hoặc giao), và cơ duyên đã làm.');
  const t0 = s2.tlr0, t1 = tlrThem(); if (t0 && t1) { const d = { lt: t1.lt - t0.lt, ch: t1.ch - t0.ch, tv: t1.tv - t0.tv };
    if (d.lt || d.ch || d.tv) box.append(el('div', S.sub, '⚖ Trong đó mod Điều Chỉnh Thu Hoạch cộng thêm: ' + [d.lt ? num(Math.round(d.lt)) + ' linh thạch' : '', d.ch ? num(Math.round(d.ch)) + ' cống hiến' : '', d.tv ? num(Math.round(d.tv)) + ' tu vi' : ''].filter(Boolean).join(', '))); } }
/* bảng thống kê của một chế độ (dùng trong mục Tự Tông Vụ / Tự Cơ Duyên) */
function huyStatBox(ctx, mode) { const st = (AUTO.stM || {})[mode]; if (!st) return null; const cu = AUTO.st; AUTO.st = st;
  try { return statBox(ctx, false); } finally { AUTO.st = cu; } }
