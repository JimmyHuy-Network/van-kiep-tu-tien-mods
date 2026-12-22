function huyDkTheoPlan(ctx, path, plan) {
  if (!Array.isArray(plan)) return null;
  const nv = ctx.run.nhanVat;
  const mock = { ...nv, kinhMach: { ...nv.kinhMach, manh: plan } };
  return huyBuildDieuKien(ctx, path, mock);
}
/* Nhóm thay được (vòng Huyết tu): đổi sang món khác cùng chức năng vẫn tính là còn. Nhóm còn lại (tâm pháp mở Kết khế) phải giữ đúng món đang Thông. */
function huyDkGiuManh(current, next) {
  return huyDkGhim(current).every(id => next?.active?.includes(id)) &&
    huyDkNhom(current).filter(group => group.thay && group.active?.length)
      .every(group => (next?.requirements || []).some(other => other.nhom === group.nhom && other.active?.length));
}
function huyDkNguonChac(ctx, id, shop) {
  const sv = shop || safe(() => G().shopView(), null);
  const offer = sv?.offers?.find(o => o.itemId === id && !o.fake && !o.lockedReason && !o.lockCode);
  if (offer) return 'Kệ đang mở · ' + (sv.title || 'tiệm hiện tại');
  const treasury = safe(() => tongNguon(ctx, id), null);
  if (treasury?.kip && treasury.tong?.du && !daHet(ctx, treasury, id))
    return 'Bảo khố đủ bậc · ' + treasury.ten;
  return '';
}
function huyDkBox(ctx, path, plan, target) {
  const nv = ctx.run.nhanVat;
  const box = el('div', 'display:grid;gap:4px');
  box.setAttribute('data-htt-build-path', '');
  const state = plan ? huyDkTheoPlan(ctx, path, plan) : huyBuildDieuKien(ctx, path);
  const groups = huyDkNhom(state);
  if (groups.some(group => !group.active?.length))
    box.append(el('div', S.txt, groups.some(group => group.thay) ? state.text : 'Thiếu mảnh bắt buộc đang Thông.'));
  else if (state?.ready === false)
    box.append(el('div', S.txt, 'Còn thiếu điều kiện vận hành ngoài kinh mạch.'));
  box.append(btn('Xem cách chơi trong Lộ trình', () => {
    HUY_HUONG_XEM = {path,life:seedKey(),board:boAct(nv)};
    try { moMuc(['td', 'mt']); } finally { HUY_HUONG_XEM = null; }
  }, 'nut-nho'));
  const shop = safe(() => G().shopView(), null);
  for (const group of groups) {
    const detail = el('details', '');
    const active = new Set(group.active || []);
    detail.open = active.size === 0;
    detail.append(el('summary', '', (group.thay ? '' : 'Bắt buộc · ') + group.label + (active.size ? ' · đã Thông' : ' · chưa Thông')));
    const options = (group.ids || []).map(id => ({
      id, active: active.has(id), owned: (nv.tuiDo?.[id] || 0) > 0 || (plan || nv.kinhMach.manh || []).some(q => q.item === id),
      source: huyDkNguonChac(ctx, id, shop),
    })).sort((a, b) => Number(b.active) - Number(a.active) || Number(b.owned) - Number(a.owned) || Number(!!b.source) - Number(!!a.source));
    for (const x of options.slice(0, 8)) {
      const status = x.active ? 'đang Thông' : x.owned ? 'đang có · cần gắn Thông' : x.source || 'chưa xác minh có hàng';
      const line = el('div', S.sub, itemName(ctx, x.id) + ' · ' + status);
      detail.append(line);
      if (!x.owned && !x.active && target) {
        const sub = el('details', '');
        sub.append(el('summary', '', 'Cách kiếm · ' + itemName(ctx, x.id)));
        sub.addEventListener('toggle', () => {
          if (!sub.open || sub.children.length > 1) return;
          const sources = safe(() => huyTraNguon(ctx, x.id), []) || [];
          const catalog = safe(() => nguonGameBox(ctx, x.id), null);
          for (const text of sources) sub.append(el('div', S.sub, text));
          if (catalog) sub.append(catalog);
          if (!sources.length) sub.append(el('div', S.sub, 'Chưa thấy offer phù hợp. Dữ liệu nguồn rơi chỉ để tra cứu.'));
        });
        detail.append(sub);
      }
    }
    if (options.length > 8) detail.append(el('div', S.sub, 'Hiện 8 lựa chọn ưu tiên trên ' + options.length + ' món.'));
    box.append(detail);
  }
  if (groups.length) box.append(el('div', S.sub, 'Mỗi nhóm có thể dùng món thay thế đúng loại. Các món tăng điểm khác là bổ trợ.'));
  return box;
}
function huyDkNhom(rule) {
  return rule?.requirements || (rule?.ids?.length ? [{ label: 'Mảnh đúng loại', ids: rule.ids, active: rule.active }] : []);
}
function huyDkGhim(rule) {
  return huyDkNhom(rule).flatMap(group => group.thay ? [] : (group.active || []).slice(0, 1));
}
function huyDkHang(km, groups) {
  const active = new Set((km?.manh || []).filter(p => p.thong).map(p => p.item?.id || p.item));
  return groups.filter(ids => [...ids].some(id => active.has(id))).length;
}
function huyDkThemPhai(ctx) {
  return [...[...(ctx.content.schools?.keys() || [])].filter(id => id.startsWith('school.')).map(id => id.slice(7)), 'trung', 'linh_thu'];
}
