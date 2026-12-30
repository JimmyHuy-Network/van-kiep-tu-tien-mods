function huyDkTheoPlan(ctx, path, plan) {
  if (!Array.isArray(plan)) return null;
  const nv = ctx.run.nhanVat;
  const mock = { ...nv, kinhMach: { ...nv.kinhMach, manh: plan } };
  return huyBuildDieuKien(ctx, path, mock);
}
function huyDkDuocDung(rule, cam) {
  const allowed = ids => (ids || []).filter(id => !cam(id));
  return { requirements:huyDkNhom(rule).map(group => ({
    ...group, ids:allowed(group.ids), active:allowed(group.active)
  })).filter(group => group.ids.length) };
}
/* Mảnh lõi có thể đổi sang món cùng chức năng nếu cơ chế vẫn chạy trên lưới mới. */
function huyDkGiuManh(current, next) {
  return huyDkGhim(current).every(id => next?.active?.includes(id)) &&
    huyDkNhom(current).filter(group => group.thay && group.hoatDong !== false && group.active?.length)
      .every(group => (next?.requirements || []).some(other => other.nhom === group.nhom &&
        other.hoatDong !== false && other.active?.length));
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
/* Đã thuộc bí phương ra món này chưa, thiếu nguyên liệu chính nào. Đọc thẳng từ nhân vật, không đoán. */
function huyNguonLuyen(ctx, id) {
  const nv = ctx.run.nhanVat;
  for (const x of nv.donPhuong || []) {
    const p = ctx.content.donPhuong?.get(x);
    if (p?.ra !== id) continue;
    const thieu = (p.chu || []).map(m => [m.id, m.so - (nv.tuiDo?.[m.id] || 0)]).filter(([, n]) => n > 0);
    return { du: !thieu.length, txt: 'Tự luyện, đã thuộc ' + p.ten + (thieu.length ? ', còn thiếu ' + thieu.map(([m, n]) => itemName(ctx, m) + ' ×' + n).join(', ') : ', đủ nguyên liệu chính, luyện vẫn có thể hỏng') };
  }
  return null;
}
/* Nguồn của một món đang thiếu. hang càng nhỏ càng chắc:
   0 đã xác minh (kệ đang mở, bảo khố đủ bậc, tự luyện đủ nguyên liệu), 1 có trên kệ đang mở mà chưa mua được hoặc kệ đã thấy năm nay,
   2 chỉ dự đoán, 3 đấu giá, 4 biết bí phương mà thiếu nguyên liệu. null: chưa dò thấy, nơi gọi tự ghi nguồn thường gặp. */
function huyNguonXep(ctx, id, sv) {
  const chac = huyDkNguonChac(ctx, id, sv), luyen = safe(() => huyNguonLuyen(ctx, id), null);
  if (chac) return { hang: 0, txt: '✓ Nguồn đã xác minh · ' + chac, n: sv?.offers?.some(o => o.itemId === id) ? null : safe(() => tongNguon(ctx, id), null) };
  if (luyen?.du) return { hang: 0, txt: '✓ Nguồn đã xác minh · ' + luyen.txt };
  /* lockCode chỉ có khi hàng còn trên kệ: thiếu tiền hoặc túi đầy. Hết hàng thì không có. */
  const ket = sv?.offers?.find(o => o.itemId === id && !o.fake && o.lockCode);
  if (ket) return { hang: 1, txt: '🛒 Có trên kệ đang mở, chưa mua được · ' + (sv.title || 'tiệm hiện tại') + ' · ' + ket.lockedReason };
  const n = safe(() => nguonMon(ctx, id), null);
  const [hang, nhan] = !n ? [] : n.loai === 'thay' ? [1, '🛒 Đã thấy, chưa rõ còn hàng'] : n.loai === 'dg' ? [3, '🔨 Đấu giá, không chắc thắng'] : [2, '🔮 Nguồn chỉ dự đoán'];
  if (n) return { hang, txt: nhan + ' · ' + nguonTxt(n), n };
  return luyen ? { hang: 4, txt: luyen.txt } : null;
}
function huyDkBox(ctx, path, plan, target) {
  const nv = ctx.run.nhanVat;
  const box = el('div', 'display:grid;gap:4px');
  box.setAttribute('data-htt-build-path', '');
  const state = plan ? huyDkTheoPlan(ctx, path, plan) : huyBuildDieuKien(ctx, path);
  const groups = huyDkNhom(state);
  if (path === 'quy' && state) {
    box.append(el('div', S.txt, state.text));
    for (const text of state.external || []) box.append(el('div', S.sub, text));
  } else if (groups.some(group => !group.active?.length))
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
    detail.open = path !== 'quy' && active.size === 0;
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
