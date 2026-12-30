/* Quỷ tu: nhóm mảnh lấy từ dữ liệu game. Kết khế, bắt hồn và chứa oán hồn
   dùng ba điều kiện riêng trong familiar/slots, combat/familiarBattle và familiar/grudge. */
const HUY_QUY_NHOM = {
  khe: ['Tâm pháp mở Kết khế hồn', (i, K) => i.ngu_linh?.loai === 'hon' && K.loaiManh(i) === 'tam_phap'],
  bat: ['Chiêu thu phục ngự linh hồn', i => i.ngu_linh?.loai === 'hon' && (i.chieu?.bat === true || i.ngu_linh.bat === true)],
  chua: ['Hồn phiên chứa oán hồn sau trận', i => i.ngu_linh?.loai === 'hon' && i.ngu_linh.chua_hon > 0],
  lenh: ['Lệnh hợp kích hoặc thúc hồn', i => i.ngu_linh?.loai === 'hon' && ['hop_kich', 'thuc'].includes(i.chieu?.lenh)],
};
const HUY_QUY_CACHE = new WeakMap();
function huyQuyMon(ctx, K) {
  const bank = ctx.content.items;
  const cache = HUY_QUY_CACHE.get(bank);
  if (cache?.size === bank.size) return cache.groups;
  const groups = Object.fromEntries(Object.keys(HUY_QUY_NHOM).map(k => [k, []]));
  for (const i of bank.values()) {
    if (i.ngu_linh?.loai !== 'hon' || !K.laManh(i)) continue;
    for (const [k, [, hop]] of Object.entries(HUY_QUY_NHOM)) if (hop(i, K)) groups[k].push(i.id);
  }
  HUY_QUY_CACHE.set(bank, {size:bank.size, groups});
  return groups;
}

function huyKiemQuy(ctx, nv, km) {
  const ct = ctx.content, K = C('character/kinh_mach'), actual = ctx.run.nhanVat;
  const result = km || K.tinhKinhMach(nv, ct);
  const thong = new Set(result.manh.filter(m => m?.thong).map(huyMaManh));
  const pieces = new Set((actual.kinhMach?.manh || []).map(m => m.item));
  const requirements = [], external = [];
  for (const [nhom, all] of Object.entries(huyQuyMon(ctx, K))) {
    const ids = all.filter(id => (K.canhGioiDungManh(ct.items.get(id)) ?? 0) <= nv.canhGioi);
    if (!ids.length) continue;
    requirements.push({nhom, thay:true, loi:nhom === 'khe' || nhom === 'chua', label:HUY_QUY_NHOM[nhom][0], ids,
      active:ids.filter(id => thong.has(id)), owned:ids.filter(id => actual.tuiDo?.[id] > 0 || pieces.has(id))});
  }
  const missing = requirements.filter(r => !r.active.length);
  const byRole = nhom => requirements.find(r => r.nhom === nhom);
  const opened = !!byRole('khe')?.active.length;
  const uniq = field => [...new Set(requirements.flatMap(r => r[field]))];
  const report = {known:true, ok:!missing.length && opened, ready:opened ? null : false,
    ids:uniq('ids'), owned:uniq('owned'), active:uniq('active'), requirements, missing, external,
    text:missing.length ? 'Luyện hồn còn thiếu ' + missing.map(r => r.label.toLowerCase()).join(', ') + '.' :
      opened ? 'Đã Thông các mảnh Luyện hồn ở cảnh giới này.' : 'Chưa thấy tâm pháp Kết khế hồn dùng được ở cảnh giới này.'};
  // Bộ giải chỉ dùng danh sách chức năng. Các phép kiểm đội hình chỉ chạy khi hiển thị.
  if (km) return report;
  const slots = C('familiar/slots'), grudge = C('familiar/grudge');
  const field = safe(() => slots.fieldFamiliars(nv, ct), null);
  const pets = (nv.familiars || []).filter(f => f.kind === 'hon');
  const inside = field?.field.filter(f => f.kind === 'hon' && slots.possessHostIn?.(field.field, f)).length || 0;
  const count = field ? field.field.filter(f => f.kind === 'hon').length - inside : null;
  const cap = safe(() => grudge.grudgeCapacity(nv, ct), null);
  const souls = safe(() => grudge.grudgeCount(nv), null);
  const use = safe(() => slots.budgetUsage(nv, ct), null);
  const discount = safe(() => slots.familiarDiscount(nv, ct, 'hon'), null);
  const pack = safe(() => slots.packSupport(nv, ct, 'hon'), null);
  if (field) {
    report.ready = opened && count + inside > 0;
    external.push('Đội hình xét · ' + count + ' hồn đủ điều kiện ra sân' + (inside ? ', ' + inside + ' Phụ thể' : '') +
      ', ' + field.benched.filter(f => f.kind === 'hon').length + ' dự bị' +
      (use ? ' · ngự lực toàn đội ' + use.used + '/' + use.budget : '') + '.');
  }
  if (!pets.length) external.push(nv.canhGioi === 0 ?
    'Chưa có hồn. Dựng Khốn trận cùng tâm pháp hồn hoặc luyện chế Oán Linh.' :
    'Chưa có hồn. Thu bằng Nhiếp Hồn Thuật, Khốn trận hoặc xem Luyện chế trong Ngự linh.');
  else if (field && !count && !inside) {
    const blocked = pets.map(f => safe(() => slots.canEquip(nv, ct, f), null));
    external.push(blocked.every(Boolean) ? [...new Set(blocked)].join(' · ') : 'Kiểm tra ô đã Kết khế và tình trạng hồn trong Ngự linh.');
  }
  if (cap !== null && souls !== null) external.push('Oán hồn · ' + souls + '/' + cap + (cap && souls >= cap ? ' · hồn phiên đã đầy' : '') + '.');
  if (discount || pack?.hoiCon || pack?.duongThuong) {
    const values = [];
    if (discount) values.push('giảm ngự lực ' + num(discount * 100) + '%');
    if (pack?.hoiCon) values.push('hồi ' + num(pack.hoiCon * 100) + '% khí huyết hồn mỗi lượt');
    if (pack?.duongThuong) values.push('giảm ' + num(pack.duongThuong * 100) + '% thời gian dưỡng thương');
    external.push('Hỗ trợ hồn · ' + values.join(' · ') + '.');
  }
  if (byRole('bat')?.active.length) {
    const setup = C('combat/setup');
    const unit = safe(() => (setup.createPlayerSide || setup.taoBenTa)(nv, ct), null);
    const casts = unit?.chieu?.filter(c => c.bat === 'hon');
    if (casts && !casts.length) external.push('Mảnh thu phục đã Thông nhưng chưa thấy chiêu nhiếp hồn trong bộ chiêu chiến đấu.');
    if (casts?.length) {
      const block = safe(() => casts.map(c => C('combat/demonBattle').demonBlock({ta:unit}, c)), null);
      if (block?.every(Boolean)) external.push('Chiêu thu phục lúc vào trận · ' + [...new Set(block)].join(' · ') + '.');
    }
  }
  return report;
}

function huyQuySucBen(km, ct) {
  let hoi = 0, duong = 0, giam = false;
  for (const piece of km.manh || []) {
    if (!piece?.thong) continue;
    const support = ct.items.get(huyMaManh(piece))?.ngu_linh;
    if (support?.loai !== 'hon') continue;
    hoi = Math.max(hoi, support.hoi_con || 0);
    duong = Math.max(duong, support.duong_thuong || 0);
    giam ||= !!support.giam_gia;
  }
  // Trọng số của bộ xếp. Game dùng mức hỗ trợ cao nhất của từng hiệu ứng.
  return hoi * 250 + duong * 16 + (giam ? 8 : 0);
}

function huyLoTrinhQuy(ctx, state) {
  const nv = ctx.run.nhanVat, ct = ctx.content;
  const body = el('details', 'min-width:0');
  body.append(el('summary', '', 'Thu hồn, nuôi hồn và lệnh chiến đấu'));
  const add = text => body.append(el('div', S.sub, text));
  add('Thu phục · Hạ mục tiêu bằng chiêu Nhiếp Hồn Thuật. Mục tiêu cần ngang hoặc dưới cảnh giới, thu phục được và Ngự linh đại còn chỗ. Game thử xác suất, tối đa một con mỗi trận.');
  add('Khốn trận · Dựng trận loại Khốn trước khi hạ mục tiêu và Thông một mảnh ngự hồn để game thử bắt. Phàm Nhân dùng Đằng La Trận Bàn nếu có.');
  add('Thu oán hồn · Thông mảnh chứa hồn rồi thắng trận có địch bị hạ. Hồn đã thu phục không tính vào oán hồn. Khi có hồn trong Ngự linh, dùng Luyện oán hồn để lên kinh nghiệm.');
  add('Nuôi · Dùng thức ăn đúng loại hồn hoặc luyện oán hồn tới bình cảnh. Xem nhánh, vật liệu và tỷ lệ trong Tiến hóa. Dưỡng thương theo thời gian hoặc dùng Trị thương. Hồi trong trận cần mảnh có Hồi con.');
  const bag = safe(() => C('familiar/capacity').familiarBagRoom(nv), null);
  if (bag !== null) add('Ngự linh đại còn ' + bag + ' chỗ, tính cả nghi thức đang chạy.');
  add('Ra trận · Gắn hồn ở Ngự linh → Kết khế. Game tự đưa hồn đủ điều kiện vào sân theo thứ tự và ngự lực toàn đội, tối đa 5 ô theo cân bằng mặc định. Trong trận có thể thu về và gọi lại theo điều kiện nút Ngự linh. Trận bắt buộc có thể chặn cả đội.');
  add('Lệnh · Thiêu Hồn Quyết lấy khí huyết của một ngự linh để hồi chủ. Quỷ Khốc Thuật gọi cả đội đang trên sân cùng đánh. Âm Ảnh Thúc Hồn tăng sát thương hồn đang trên sân, đánh tay cần một con và Tự chiến đấu cần ít nhất hai con.');
  if (nv.canhGioi === 0) add('Phàm Nhân · Tìm Dưỡng Hồn Quyết và Hồn Phiên Tàn ở Hồn phiên vô chủ. Hồn Phiên Tàn luyện Âm Hồn Luyện Khí. Tỏa Hồn Hồ Lô luyện Oán Linh Phàm Nhân. Chuẩn bị Nhiếp Hồn Thuật và Dưỡng Hồn Mộc khi lên Luyện Khí.');
  const branch = C('progress/intentBranch');
  const active = safe(() => branch.familiarBranchOf(nv, ct), null);
  const options = safe(() => branch.intentBranchOptions(nv, ct), []) || [];
  if (active?.effects?.includes('van_hon')) add('Ngự ý Vạn hồn đang hiệu lực · +30% sức chứa và oán hồn thu được, giảm 10% sát thương hồn gây ra.');
  else if (active?.effects?.includes('phu_the')) add('Ngự ý Phụ thể đang hiệu lực · Khi thi khôi ngã hẳn, hồn thoát ra với 80% khí huyết và đánh ngay. Hồn đứng riêng chịu thêm 10% sát thương.');
  else if (options.some(o => [o.a, o.b].some(side => side?.tac_dung?.some(e => e === 'van_hon' || e === 'phu_the')))) add('Đã có thể chọn nhánh Ngự ý cho hồn trong Ý cảnh.');
  else add('Ngự ý · Có hiệu lực từ Kết Đan. Nhánh hồn cần Nguyên Anh, Ngự ý bậc 3 (700 điểm) và đội hình Ngự linh đủ điều kiện để game hiện lựa chọn Vạn hồn hoặc Phụ thể.');
  const targets = safe(() => (nv.familiars || []).filter(f => f.kind === 'hon')
    .some(f => C('familiar/possess').possessTargets(nv, ct, f).length), false);
  add('Nhập thi · Cần hồn và thi khôi cùng Kết khế, thi khôi chưa có hồn nhập. ' +
    (targets ? 'Đội đang có mục tiêu nhập thi để kiểm tra trong Ngự linh.' : 'Có thể mở thêm Kết khế thi bằng tâm pháp Luyện thi nếu muốn dùng lối này.'));
  const km = safe(() => C('character/kinh_mach').tinhKinhMach(nv, ct), null);
  if (km) {
    const path = C('character/path');
    const mien = safe(() => path.concealment(km), 0);
    const aura = safe(() => path.demonAura(nv, ct, km), null);
    if (aura !== null) add('Ma khí ' + num(aura, 1) + ' · Liễm tức ' + num(mien, 1) + '. Liễm tức che khí tức khi đi đất đối đạo.');
    const ma = safe(() => huyMaNiem(ctx, nv, km), null);
    if (ma?.ta) {
      add('Ma niệm ' + num(ma.M, 1) + '/' + num(ma.cap, 1) + ' trần khống ma. ' +
        (ma.mat ? 'Vượt trần, mỗi lượt có ' + num(ma.mat * 100) + '% khả năng mất kiểm soát. ' : '') +
        (ma.nap || ma.dot ? 'Bộ chiêu có nạp ' + num(ma.nap, 1) + ' và đốt ' + num(ma.dot, 1) + ' mỗi lượt nếu dùng ngay khi hồi.' : 'Bộ chiêu không nạp hay đốt.'));
    } else if (ma?.nap || ma?.dot) add('Chính đạo chưa dùng được chiêu nạp hoặc đốt ma niệm.');
  }
  const next = !state.requirements.some(r => r.nhom === 'khe' && r.active.length) ? 'Thông một tâm pháp mở Kết khế hồn.' :
    !state.ready ? 'Có hồn rồi hãy mở Ngự linh → Kết khế và kiểm tra ngự lực.' :
      state.missing.some(r => r.nhom === 'chua') ? 'Thông một mảnh chứa oán hồn để nuôi đội giữa các trận.' :
        'Kiểm tra sức chứa oán hồn, tình trạng hồn và ma niệm trước chuỗi trận.';
  return {body,next};
}
