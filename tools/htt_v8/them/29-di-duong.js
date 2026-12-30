/* Che ma khí khi đi đường, theo core/world/exposure và core/character/path của game 0.3.4:
   Ma khí = 100 × tỉ lệ ô là món tà (món đang Thông) + 0,5 × ma niệm nếu là tà tu. Liễm tức = tổng an_tuc của món đang Thông.
   Phần Ma khí vượt Liễm tức là phần lộ. Nơi thuộc chính đạo càng đông càng dễ nhận ra; thôn xóm và hoang dã khó hơn. */
function huyMaKhi(ctx, nv = ctx.run.nhanVat, km = null) {
  const P = C('character/path'), result = km || C('character/kinh_mach').tinhKinhMach(nv, ctx.content);
  const ma = P.demonAura(nv, ctx.content, result), an = P.concealment(result);
  return { ma, an, lo: Math.max(0, ma - an), oTa: P.gridPathInfo(result).share };
}
// Chọn đúng nhánh kiểm tra của vùng. Dấu bị lộ cũ có thể còn hiệu lực.
function huyLoHienTai(ctx, nv) {
  return safe(() => {
    const E = C('world/exposure'), slot = ctx.run.viTri;
    const thu = { ...ctx, run: { ...ctx.run, nhanVat: nv } };
    const site = E.exposureSite(thu, slot);
    const risk = site ? E.detectChance(thu, slot) : E.righteousDetectChance(thu, slot);
    if (!Number.isFinite(risk)) return null;
    return { risk, loai: site ? 'ma khí' : 'chính khí', hostile: !site && !!thu.world?.info?.(slot)?.phe, exposed: !!E.exposedAt(thu, slot) };
  }, null);
}

function huyLoTxt(ctx, nv) {
  const k = safe(() => huyMaKhi(ctx, nv), null);
  const n = huyLoHienTai(ctx, nv);
  const travel = safe(() => C('world/travel').travelProfile(nv, ctx.content).yearsPerUnit, null);
  const an = k ? 'Liễm tức ' + num(k.an, 1) + ' · ma khí ' + num(k.ma, 1) : 'Chưa đọc được Liễm tức và ma khí';
  const rate = n ? ' · nguy cơ ' + Math.round(n.risk * 1000) / 10 + '% mỗi lần xét ' + n.loai + ' ở đây' :
    ' · chưa đọc được nguy cơ ở đây';
  return { k, text: an + rate + (n?.exposed ? ' · vẫn còn dấu đã bị lộ' : '') +
    (Number.isFinite(travel) ? ' · đi lại ' + num(travel, 3) + ' năm/đơn vị đường' : '') };
}

function huyLiemXem(ctx, plan = null) {
  const before = huyLoTxt(ctx, ctx.run.nhanVat);
  const lines = ['Game · đang dùng · ' + before.text + '.'];
  if (!plan) return lines;
  const next = huyThuLuoi(ctx, plan);
  const K = C('character/kinh_mach');
  const learned = new Set(next.kinhMach.daLinhNgo || []);
  next.kinhMach.mastery ||= {};
  for (const {item} of plan)
    if (!learned.has(item) && safe(() => K.namLinhNgo(ctx.content.items.get(item)) > 0, false))
      next.kinhMach.mastery[item] ??= 0;
  const after = huyLoTxt(ctx, next);
  lines.push('Game · vừa gắn · ' + after.text + '.');
  next.kinhMach.mastery = {};
  const full = huyLoTxt(ctx, next);
  if (full.text !== after.text) lines.push('Giả định khi đủ lực · ' + full.text + '.');
  const P = C('character/path');
  const shift = safe(() => P.gridPathInfo(K.tinhKinhMach(next, ctx.content)).path !== P.pathOf(next), false);
  if (shift) lines.push('Giữ lưới này lâu có thể đổi đạo cơ theo cơ chế của game.');
  return lines;
}

// Chấm lưới đã Thông, giảm cả phần khí bị lộ và giữ một phần điểm cho tự vệ.
function huyDiemLiem(ctx, nv, km, site = null) {
  const P = C('character/path'), b = km.biDong || {};
  const an = safe(() => P.concealment(km), b.an_tuc || 0);
  const share = safe(() => P.gridPathInfo(km).share, null);
  const aura = safe(() => P.demonAura(nv, ctx.content, km), null);
  const ta = safe(() => P.pathOf(nv), nv.path) === 'ta';
  const maLo = aura === null ? 0 : Math.max(0, aura - an);
  const chinhLo = !ta && nv.canhGioi >= 1 && share !== null ? Math.max(0, 100 * (1 - share) - an) : 0;
  const regen = Math.max(0, km.linhLuc || 0);
  const mana = Math.max(0, km.linhLucToiDa || 0);
  const attack = (km.chieu || []).reduce((value, c) =>
    c.dang !== 'cong' && c.dang !== 'khong_che' || c.phi > mana || !ta && (c.nap || c.dot || c.maHoa) ? value :
      Math.max(value, (c.uyLuc || 0) / (1 + (c.hoi || 0)) * Math.min(1, (mana / 8 + regen) / Math.max(1, c.phi || 0))), 0);
  const stat = (x, max) => max * x / (max + Math.abs(x));
  const hostileToChinh = site?.loai === 'chính khí' && site.hostile;
  return 100 + an * .5 - (hostileToChinh ? .18 : .55) * maLo - (hostileToChinh ? .65 : .25) * chinhLo + stat(regen, 12) + stat(mana * .2, 8) +
    stat(attack * .12, 18) + stat((b.khi_huyet || 0) * 35 + (b.ho_the || 0) * 35, 16) +
    stat((b.chi_so?.than_phap || 0) * .4, 6) - (km.diemNghich || 0) * 2;
}

function huyMauLiem(ctx, board, path) {
  const nv = ctx.run.nhanVat, ct = ctx.content, gd = nv.canhGioi;
  const K = C('character/kinh_mach'), owned = new Set([...Object.keys(nv.tuiDo || {}).filter(id => nv.tuiDo[id] > 0),
    ...(nv.kinhMach.manh || []).map(p => p.item)]);
  const canMa = !huyChoMa(ctx, board);
  const canFit = it => it && K.laManh(it) && it.id !== nv.natal?.item && (!canMa || !laDoMa(ct, it.id));
  const fitRealm = (it, realm) => (K.canhGioiDungManh(it) ?? 0) <= realm;
  const coNguon = id => owned.has(id) || !mauKhongTong(ctx, id) &&
    (BUILD_MAU.src?.[id] || srcReady(ctx)?.get(id)?.length);
  // Quét danh mục một lần cho mỗi bộ dữ liệu. Xét nguồn và túi ở lần dựng hiện tại.
  if (HUY_LIEM_CATALOG.ct !== ct) {
    HUY_LIEM_CATALOG.ct = ct;
    HUY_LIEM_CATALOG.items = [...ct.items.values()].filter(it => K.laManh(it) && it.bi_dong?.an_tuc > 0)
      .sort((a, b) => b.bi_dong.an_tuc / Math.max(1, huySoO(b)) - a.bi_dong.an_tuc / Math.max(1, huySoO(a)));
  }
  const catalog = HUY_LIEM_CATALOG.items.filter(canFit);
  const ds = catalog.filter(it => fitRealm(it, gd) && coNguon(it.id)).slice(0, 8)
    .map(it => ({ id: it.id, vai: 'liem', gd, ly: '+' + it.bi_dong.an_tuc + ' Liễm tức gốc' }));
  for (const it of catalog.filter(it => !fitRealm(it, gd) && fitRealm(it, gd + 1) && coNguon(it.id)).slice(0, 4))
    ds.push({ id: it.id, vai: 'liem', gd: gd + 1, ly: '+' + it.bi_dong.an_tuc + ' Liễm tức gốc' });
  const ungXep = [...owned].filter(id => {
    const it = ct.items.get(id);
    return canFit(it) && fitRealm(it, gd) && (it.bi_dong?.an_tuc > 0 || K.loaiManh(it) === 'tam_phap' ||
      !!it.chieu || it.bi_dong?.khi_huyet > 0 || it.bi_dong?.ho_the > 0 || it.bi_dong?.chi_so?.than_phap > 0);
  });
  const hasOwned = catalog.some(it => owned.has(it.id) && fitRealm(it, gd));
  return { bo: board, muc: 'dulich', gd, k: path?.k || '*', ten: 'Du hành · Liễm tức',
    ds, ungXep, hasOwned, map: new Map(ds.map(x => [x.id, x])), giu: new Map() };
}
const HUY_LIEM_CATALOG = { ct: null, items: [] };

function huySoO(it) { return (it.hinh || []).join('').replace(/\./g, '').length; }
/* Món có Liễm tức dùng được ở cảnh giới này, đáng ô nhất trước. */
function huyMonLiem(ctx) {
  const K = C('character/kinh_mach'), cg = ctx.run.nhanVat.canhGioi;
  return [...ctx.content.items.values()].filter(i => K.laManh(i) && i.bi_dong?.an_tuc > 0 && (K.canhGioiDungManh(i) ?? 0) <= cg)
    .map(i => ({ id: i.id, an: i.bi_dong.an_tuc, o: huySoO(i), ta: laDoMa(ctx.content, i.id), rieng: !!i.thuoc || (i.tag || []).includes('di_bao') }))
    .sort((a, b) => b.an / b.o - a.an / a.o || b.an - a.an);
}
/* Bộ đi đường lấy từ đồ đang có: đủ món Liễm tức trước, còn chỗ mới thêm món đánh của mẫu, miễn là ước tính vẫn che kín. */
function huyMauDiDuong(ctx, bo) {
  const nv = ctx.run.nhanVat, ct = ctx.content, M = mauCua(ctx, bo);
  if (!M) return null;
  const co = id => nv.tuiDo?.[id] > 0 || nv.kinhMach.manh.some(p => p.item === id);
  const cho = nv.kinhMach.trangThai.filter(x => x === 'thong').length, maNiem = (nv.path || 'chinh') === 'ta' ? Math.max(0, nv.chiSo?.tam_ma || 0) * 0.5 : 0;
  const ds = [], tong = { o: 0, ta: 0, an: 0 };
  const them = (id, vai, o, ta, an) => { ds.push({ id, vai, gd: M.gd }); tong.o += o; tong.ta += ta ? o : 0; tong.an += an; };
  for (const x of huyMonLiem(ctx)) if (co(x.id) && tong.o + x.o <= cho * 0.75) them(x.id, 'liem', x.o, x.ta, x.an);
  for (const x of M.ds) {
    const it = ct.items.get(x.id);
    if (x.gd !== M.gd || !it || !co(x.id) || ds.some(y => y.id === x.id)) continue;
    const o = huySoO(it), ta = laDoMa(ct, x.id);
    if (tong.o + o > cho * 0.9 || 100 * (tong.ta + (ta ? o : 0)) / (tong.o + o) + maNiem > tong.an) continue;
    them(x.id, x.vai, o, ta, 0);
  }
  return { bo: M.bo, k: M.k, gd: M.gd, muc: 'di_duong', ds, nang: new Map(ds.map(x => [x.id, x.vai === 'liem' ? 3 : 1])) };
}
function huyThuLuoi(ctx, plan) {
  const nv = structuredClone(ctx.run.nhanVat);
  for (const p of nv.kinhMach.manh) nv.tuiDo[p.item] = Math.max(1, nv.tuiDo[p.item] || 0);
  nv.kinhMach.manh = plan.map(p => ({ ...p }));
  return nv;
}

const HUY_DI_GIU = { k: '', bang: null, apDung: null };
function huyDiDuongBox(ctx, bo, apDung) {
  const nv = ctx.run.nhanVat, box = el('div', 'display:grid;gap:4px'), lo = huyLoTxt(ctx, nv), M = huyMauDiDuong(ctx, bo);
  box.setAttribute('data-htt-di-duong', '');
  box.append(el('div', S.txt, 'Lưới đang gắn: ' + lo.text));
  const co = id => nv.tuiDo?.[id] > 0 || nv.kinhMach.manh.some(p => p.item === id);
  const liem = huyMonLiem(ctx), coAn = liem.filter(x => co(x.id)).reduce((t, x) => t + x.an, 0);
  const thieu = liem.filter(x => !co(x.id) && !x.rieng).slice(0, 4);
  box.append(el('div', S.sub, coAn ? 'Đồ đang có cho tối đa ' + num(coAn) + ' Liễm tức.' : 'Chưa có món nào tăng Liễm tức.'));
  if (lo.k?.lo > 0 && thieu.length) box.append(el('div', S.sub, 'Nên tìm: ' + thieu.map(x => {
    const n = safe(() => nguonMon(ctx, x.id), null);
    return itemName(ctx, x.id) + ' +' + x.an + ' (' + x.o + ' ô' + (n ? ', ' + nguonTxt(n) : ', ' + huyNguonNgan(ctx, x.id)) + ')';
  }).join('; ') + '.'));
  if (!M?.ds.some(x => x.vai === 'liem')) return box;
  const nam = safe(() => C('character/path').pathShiftYears(nv), null);
  const cach = { lay: huyMauDiDuong, nut: 'Xem bộ đi đường', ten: 'Bộ đi đường', them: (live, plan) => {
    const thu = huyThuLuoi(live, plan), sau = huyLoTxt(live, thu), out = ['Sau khi đổi: ' + sau.text];
    if (sau.k?.oTa < 1 / 3 && nv.path === 'ta') out.push('Món tà còn ' + Math.round(sau.k.oTa * 100) + '% số ô, dưới 1/3. Đeo liền ' + (nam ? num(nam) + ' năm' : 'lâu') + ' thì đạo cơ chuyển sang chính đạo và mất hút máu, chiêu nạp, chiêu đốt. Tới nơi thì đổi lại bộ đánh.');
    return out;
  } };
  const k = JSON.stringify([mauKiep(), nv.canhGioi, M.bo, M.k, mauIdsXep(M)]);
  HUY_DI_GIU.apDung = apDung;
  if (HUY_DI_GIU.bang && HUY_DI_GIU.k === k) HUY_DI_GIU.bang.kiemLai();
  else { HUY_DI_GIU.k = k; HUY_DI_GIU.bang = mauXepPanel(M, nv.canhGioi, (...a) => HUY_DI_GIU.apDung(...a), cach); }
  box.append(el('div', S.sub, 'Nên để bộ đi đường ở một bộ kinh mạch riêng rồi đổi bộ trước khi vào thành.'), HUY_DI_GIU.bang);
  return box;
}
/* Nguồn món: chữ có sẵn trong build mẫu, không có thì tra bảng của game (content/itemSources, dựng lúc rảnh vì mất vài giây). */
function huyNguonNgan(ctx, id) {
  if (BUILD_MAU.src?.[id]) return BUILD_MAU.src[id];
  const S = srcReady(ctx);
  if (!S) { srcWarm(); return 'đang tra nguồn'; }
  const nhan = [...new Set((S.get(id) || []).map(z => SOURCE_LABEL[z.kind] || z.kind))].slice(0, 3);
  return nhan.length ? nhan.join(', ') : 'game không ghi nguồn';
}
