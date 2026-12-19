// Read the native breakthrough preview. No action or random draw is performed.
function huyHeLoDotPha(ctx) {
  if (!ctx?.run?.nhanVat) return 'Chưa vào kiếp.';
  const opts = { dan: [], thieuDot: 0 };
  const engine = C('progress/dot_pha');
  const p = safe(() => G().chuanBiDotPha(opts), null);
  if (!p) return 'Chưa đọc được bản xem trước đột phá của game.';
  if (p.chan) return 'Chưa đủ điều kiện · ' + (typeof p.chan === 'string' ? p.chan : 'xem màn Đột phá của game.');
  if (!Number.isFinite(p.tiLe) || p.tiLe < 0 || p.tiLe > 1) return 'Chưa xác định tỷ lệ thành công.';
  const pct = x => num(x * 100, 1) + '%';
  const lines = ['Tỷ lệ thành công theo bản xem trước · ' + pct(p.tiLe)];
  if (p.tiLeBiQuay != null && Number.isFinite(p.tiLeBiQuay))
    lines.push('Nếu bị quấy · ' + pct(p.tiLeBiQuay));
  if (p.tamMa) lines.push('Có tâm ma kiếp · kết quả trận gặp tâm ma có thể đổi cơ hội.');
  const labels = { ha: 'Hạ', trung: 'Trung', thuong: 'Thượng', hoan_my: 'Hoàn mỹ' };
  if (p.len === 1) lines.push('Luyện Khí dùng phẩm Trung khi thành công, không có dải phẩm chọn được.');
  else if (Array.isArray(p.pham) && p.pham.length === 2 && p.pham.every(x => labels[x])) {
    const [low, high] = p.pham;
    lines.push('Phẩm nếu thành công · ' + (low === high ? labels[low] : labels[low] + ' đến ' + labels[high]));
    // 0.3.4 quality weights are public balance data. Use native grade rounding and caps.
    const byGrade = safe(() => {
      const normalized = engine.chuanHoa(ctx, opts);
      const base = engine.bacPhamGoc(ctx, normalized);
      if (!Number.isInteger(base) || engine.rolledGrade(base, -1, normalized.capGrade) !== low ||
          engine.rolledGrade(base, 1, normalized.capGrade) !== high) return null;
      const weights = C('balance/breakthrough').GRADE_ROLL;
      if (!Array.isArray(weights) || !weights.length) return null;
      const result = {};
      let sum = 0;
      for (const [shift, weight] of weights) {
        if (!Number.isInteger(shift) || !Number.isFinite(weight) || weight < 0) return null;
        sum += weight;
        const grade = engine.rolledGrade(base, shift, normalized.capGrade);
        if (!labels[grade]) return null;
        result[grade] = (result[grade] || 0) + weight;
      }
      return Math.abs(sum - 1) < 1e-9 ? result : null;
    }, null);
    if (byGrade) lines.push('Tỷ lệ phẩm trong các lần thành công · ' +
      Object.entries(byGrade).map(([grade, weight]) => labels[grade] + ' ' + pct(weight)).join(' · '));
  } else lines.push('Chưa xác định phẩm cho lần đột phá này.');
  lines.push('Theo nhân vật và nơi hiện tại, chưa dùng đan, thiêu đốt, trận pháp thêm hay hạ trần phẩm.');
  lines.push('Đây là xác suất, kết quả cụ thể xem ở màn Đột phá sau khi chọn điều kiện.');
  return lines.join('\n');
}

function huyHeLoDotPhaBox() {
  return section('gt_helo_dp', '🔮 Hé lộ · Tỷ lệ và phẩm đột phá', box => {
    box.append(el('div', S.txt + ';white-space:pre-line',
      safe(() => huyHeLoDotPha(ctxNow()), 'Chưa đọc được bản xem trước đột phá.')));
  }, false, 'Đọc bản xem trước của game');
}
