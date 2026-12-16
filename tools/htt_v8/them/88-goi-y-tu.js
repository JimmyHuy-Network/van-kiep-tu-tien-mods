/* ===== 8.5.0 (Huy): 🧭 Hướng tu — gợi ý hướng tu, tông môn và nơi đến hợp tư chất nhân vật =====
   Dữ liệu lấy từ game lúc chạy, không đoán:
   - Tư chất: màu ô kinh mạch đã thông (do linh căn / thể chất quyết định), thể chất dac_tinh, huyết mạch — dùng lại mauTuChat / mauHeSo của build mẫu.
   - Hướng tu: với mỗi phái trong build mẫu (BUILD_MAU), lấy 3 chiêu + 2 tâm pháp tốt nhất của cảnh giới hiện tại, tính sức mạnh có và không có tư chất
     (hệ số màu 0,85–1,30 + cộng uy theo thể chất). "×1,25" = tư chất khuếch đại build mẫu của phái đó thêm 25%. Chưa so sức mạnh gốc giữa các phái.
   - Tông môn: sectInfo của game (phái, phái phụ qua world/school.subSchools, hệ, chính / ma, tầng, ẩn) cho cả tông chưa đến; xác suất đậu tuyển = chính hàm
     checkChance của game trên check của sự kiện "Tuyển đồ đại hội" (ev.tuyen_do_dai_hoi), đặt vị trí là tông đó (tông lớn / cấp nền cao thì khó hơn);
     kỳ tuyển đang mở = run.theGioi.dangDien world.tong_mon_tuyen_do.
   - Vị trí: quốc gia, thời gian đi, nút 📍 Đi tới (goBtn như mọi nơi khác của mod).
   Điểm xếp hạng tông = (phái chính ×2 và phái phụ ×1,5, trọng số kệ sách của game, lấy trung bình hệ số hướng tu) × √(hệ số màu theo hệ của tông) × (0,4 + 0,6 × xác suất đậu).
   Không có công tắc; chỉ có ô lọc Chính / Tà ngay trong bảng (nhớ lựa chọn). Chỉ đọc, không đổi cấu hình hay save. */
const GY_TANG = { dai_tong_mon: 'Đại tông', tong_mon: 'Tông môn', mon_phai: 'Tiểu môn' };
const GY_HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', quang: 'Quang', vo_sac: 'Vô sắc' };
const gyPhaiTen = (ctx, k) => safe(() => ctx.content.schools.get('school.' + k).ten, null) || MAU_TEN[k] || k;
const gyDuong = (ctx, k) => safe(() => ctx.content.schools.get('school.' + k).duong, null) || 'trung';
const gyX = (r) => '×' + r.toFixed(2).replace('.', ',');

/* tư chất; nhân vật mới chưa thông ô nào thì lấy hệ linh căn thay màu ô */
function gyTuChat(ctx) {
  const nv = ctx.run.nhanVat; const T0 = safe(() => mauTuChat(ctx), null); if (!T0) return null;
  if (T0.n > 0) return { ...T0, gia: false };
  const he = ((nv.linhCan && nv.linhCan.he) || []).filter(Boolean); const dem = {}; for (const h of he) dem[h] = 1; const n = he.length; if (!n) return { ...T0, gia: true };
  return { ...T0, dem, n, share: (c) => (n ? (dem[c] || 0) / n : 0), chinh: he.map((h) => (MAU_HE[h] || h)), gia: true };
}

/* hệ số tư chất của từng phái trong build mẫu, ở cảnh giới hiện tại */
function gyHuong(ctx, T) {
  const nv = ctx.run.nhanVat; const IT = BUILD_MAU.it; const UN = BUILD_MAU.ung; if (!IT || !UN || !T) return [];
  const gd0 = mauGd(nv.canhGioi); const out = [];
  for (const k of Object.keys(BUILD_MAU.mau || {})) {
    const P = UN[k]; if (!P) continue; let U = null; for (let g = gd0; g <= 5 && !U; g++) U = P[g]; for (let g = gd0 - 1; g >= 1 && !U; g--) U = P[g]; if (!U) continue;
    const L = Array.isArray(U) ? U : [...(U.core || []), ...(U.diBao || []), ...(U.alternatives || [])];
    const pick = (vai, n, w, fx) => { const c = []; for (const [id, v] of L) { if (v !== vai) continue; const m = IT[id]; if (!m || !(m[w] > 0)) continue; const hs = mauHeSo(T, m); c.push({ id, b: m[w], a: m[w] * hs[fx], ly: hs.ly }); }
      const A = c.slice().sort((p, q) => q.a - p.a).slice(0, n); const B = c.slice().sort((p, q) => q.b - p.b).slice(0, n);
      const sa = A.reduce((s, x) => s + x.a, 0); const sb = B.reduce((s, x) => s + x.b, 0); return sb > 0 ? { r: sa / sb, top: A[0] } : null; };
    const at = pick('atk', 3, 1, 'fc'); const tl = pick('tl', 2, 2, 'f'); if (!at && !tl) continue;
    const r = at && tl ? 0.6 * at.r + 0.4 * tl.r : (at || tl).r; const vd = at && at.top;
    out.push({ k, ten: gyPhaiTen(ctx, k), r, duong: gyDuong(ctx, k), vd: vd ? { ten: safe(() => ctx.content.items.get(vd.id).ten, vd.id), ly: vd.ly } : null });
  }
  return out.sort((p, q) => q.r - p.r);
}

/* hệ số màu của một nhóm hệ (cùng công thức game dùng cho mảnh kinh mạch) */
const gyHeSo = (T, he) => { const hs = (he && he.length) ? he : ['vo_sac']; return 0.85 + 0.45 * (hs.reduce((s, h) => s + mauHop(T, h), 0) / hs.length); };

function gyTong(ctx, T, huong) {
  const W = C('world/faction'); const CKm = safe(() => C('kernel/checks'), null); const SS = safe(() => C('world/school'), null);
  const enc = safe(() => ctx.content.encounters.get('ev.tuyen_do_dai_hoi'), null); const chk = safe(() => enc.choices.find((c) => c.check && c.check.tuyen_do).check, null);
  const nv = ctx.run.nhanVat; const hm = new Map(huong.map((h) => [h.k, h])); const td = new Map();
  for (const e of ctx.run.theGioi?.dangDien || []) if (e.id === 'world.tong_mon_tuyen_do' && e.slot) td.set(e.slot, e);
  const own = safe(() => { const tv = G().tongMonView && G().tongMonView(); return tv ? (ctx.run.tongMon && ctx.run.tongMon.slot) || ctx.run.flags.mon_phai || true : null; }, null);
  const rows = [];
  for (const sl of ctx.world.slots || []) {
    const inf = safe(() => (ctx.world.info(sl.id).diaDanh?.loai === 'tong_mon' ? W.sectInfo(ctx, sl.id) : null), null); const p = inf && inf.place; if (!p || !p.phai) continue;
    if (p.an && !CFG.heLo && !explored(ctx, sl.id)) continue;
    const phu = safe(() => (SS ? SS.subSchools(ctx, p) : []), []) || []; const phais = [[p.phai, 2], ...phu.map((k) => [k, 1.5])];
    const he = (p.he || []).filter(Boolean); const fHe = gyHeSo(T, he);
    const rs = phais.map(([k, w]) => ({ k, w, r: hm.has(k) ? hm.get(k).r : fHe, tab: hm.has(k) }));
    const sPhai = rs.reduce((s, x) => s + x.w * x.r, 0) / rs.reduce((s, x) => s + x.w, 0); const S = sPhai * Math.sqrt(fHe);
    const laMem = own && (own === true ? false : own === sl.id);
    let pd = null; if (!laMem && chk && CKm) pd = safe(() => CKm.checkChance({ ...ctx, run: Object.create(ctx.run, { viTri: { value: sl.id } }), enc: { id: enc.id, vars: {} } }, chk), null);
    const ma = !!inf.evil || p.chinh_ma === 'ma' || p.chinh_ma === 'ta';
    rows.push({ slot: sl.id, ten: p.ten, tang: p.tang, phai: p.phai, phu, he, ma, trung: p.chinh_ma === 'trung_lap', an: !!p.an, S, key: S * (0.4 + 0.6 * (pd === null ? 1 : pd)), pd, rs, fHe, td: td.get(sl.id) || null, mem: laMem, y: travelY(ctx, sl.id), qg: tenQuoc(ctx, sl.id) });
  }
  return rows.sort((a, b) => b.key - a.key);
}

function gyLyHe(T, he) { if (!he.length) return 'không rõ hệ'; const t = he.map((h) => (GY_HE[h] || h) + (T.share(h) >= 0.15 ? ' ✔ trùng ô kinh mạch của bạn' : mauHop(T, h) > 0 ? ' (cùng gốc)' : ' ✘ lệch màu')); return 'hệ ' + t.join(' · '); }

function gyViewImpl(a, ctx, again) {
  const nv = ctx.run.nhanVat; if (!nv || !nv.linhCan || !nv.theChat) { a.append(el('div', S.sub, 'Vào kiếp rồi mình gợi ý hướng tu theo tư chất của bạn 🐾')); return; }
  if (!BUILD_MAU || !BUILD_MAU.it || !BUILD_MAU.ung) { a.append(card('Chưa có dữ liệu build mẫu', 'Bản build mẫu hiện tại chưa có danh sách ứng viên nên chưa xếp được hướng tu.', 'lam')); return; }
  const T = gyTuChat(ctx); if (!T) { a.append(card('Chưa đọc được tư chất', 'Không đọc được màu ô kinh mạch của nhân vật.', 'lam')); return; }
  const dao = lsGet('gyDao', 'all'); const loc = (ma) => dao === 'all' || (dao === 'ta' ? ma : !ma);
  const lcDef = safe(() => ctx.content.linhCan.get('linh_can.' + nv.linhCan.pham), null); const tcDef = safe(() => ctx.content.theChat.get(nv.theChat), null);
  const xt = safe(() => ctx.content.origins.get('origin.' + nv.xuatThan).ten, null); const heCo = nv.linhCan.he || [];
  const top = el('div', S.card); top.append(el('div', 'font-weight:700;' + F(14) + ';color:var(--muc)', '🧭 Tư chất của bạn'));
  { const l1 = el('div', S.txt); l1.append(el('b', null, 'Linh căn: '), document.createTextNode(((lcDef && lcDef.ten) || nv.linhCan.pham || '?') + ' — ')); heCo.forEach((h, i) => { if (i) l1.append(document.createTextNode(' · ')); l1.append(heSpan(h)); }); top.append(l1); }
  if (tcDef) { const l2 = el('div', S.txt); l2.append(el('b', null, 'Thể chất: '), document.createTextNode((tcDef.ten || '') + (safe(() => tcDacTinh(tcDef.dac_tinh, heCo).length, 0) ? ' — ' : ''))); safe(() => tcDacTinh(tcDef.dac_tinh, heCo)).forEach((s, i) => { if (i) l2.append(el('span', 'color:#9a8f80', ' · ')); l2.append(el('span', 'color:' + s[0], s[1])); }); top.append(l2); }
  top.append(el('div', S.txt, (xt ? 'Xuất thân: ' + xt + ' · ' : '') + 'Đạo hiện tại: ' + (nv.path === 'ta' ? 'tà' : 'chính') + ' · ' + realmName(nv.canhGioi | 0, nv.tieuCanhGioi | 0)));
  top.append(el('div', S.sub, (T.gia ? 'Chưa thông ô kinh mạch nào, tạm tính theo hệ linh căn.' : 'Màu ô kinh mạch đã thông: ' + (T.chinh.join(', ') || 'chủ yếu Vô sắc') + '.')));
  a.append(top);
  const chips = el('div', 'display:flex;gap:6px;flex-wrap:wrap;align-items:center'); chips.append(el('span', S.sub, 'Lọc đạo:'));
  for (const [v, t] of [['all', 'Tất cả'], ['chinh', '🌿 Chính / trung lập'], ['ta', '🌑 Tà / ma']]) chips.append(btn(t, () => { lsSet('gyDao', v); act('gợi ý: lọc ' + v); again(); }, dao === v ? 'nut-phu' : 'nut-nho'));
  a.append(chips);
  const huong = safe(() => gyHuong(ctx, T), []); const hDuyet = huong.filter((h) => loc(h.duong === 'ta'));
  const dangDi = safe(() => { const p = mauPhai(ctx); return p && p.k; }, null);
  a.append(section('gy_huong', '🧭 Hướng tu hợp bạn', (b) => {
    if (!hDuyet.length) { b.append(el('div', S.sub, 'Không có hướng nào khớp bộ lọc.')); return; }
    hDuyet.slice(0, 6).forEach((h, i) => { const ta = h.duong === 'ta';
      const doi = ta && nv.path !== 'ta' ? '\n⚠ Tà đạo: bạn đang đi chính đạo. Muốn thành tà tu phải để ≥1/3 ô kinh mạch là món tà, đổi đạo mất 5–60 năm tùy cảnh giới (theo game).' : (!ta && nv.path === 'ta' && h.duong === 'chinh' ? '\n⚠ Bạn đang đi tà đạo: sang phái chính phải bỏ bớt món tà khỏi kinh mạch.' : '');
      b.append(card((i + 1) + '. ' + h.ten + ' · tư chất ' + gyX(h.r) + (ta ? ' · 🌑 tà' : h.duong === 'chinh' ? ' · 🌿 chính' : ''), (h.vd ? 'Chiêu hợp nhất: ' + h.vd.ten + (h.vd.ly ? ' — ' + h.vd.ly : '') : '') + doi + (dangDi === h.k ? '\n✔ Đang là đường tu của bạn trong build mẫu.' : ''), i === 0 ? 'xanh' : null)); });
    b.append(el('div', S.sub, 'Tư chất ×1,25 nghĩa là linh căn, thể chất và màu ô kinh mạch của bạn làm build mẫu của phái đó mạnh thêm khoảng 25% so với người không có tư chất đó. Chưa so sức mạnh gốc giữa các phái. Chọn đường tu ở Kinh mạch.'));
  }, true, 'Phái nào tư chất của bạn khuếch đại nhiều nhất'));
  const ds = safe(() => gyTong(ctx, T, huong), []); const dsL = ds.filter((r) => loc(r.ma));
  a.append(section('gy_tong', '🏯 Tông môn hợp bạn', (b) => {
    if (own0(ctx)) { const me = ds.findIndex((r) => r.mem); if (me >= 0) b.append(card('Bạn đang ở ' + ds[me].ten, 'Hợp ' + gyX(ds[me].S) + ' · hạng ' + (me + 1) + '/' + ds.length + ' trong các tông môn đã biết. Bảng dưới là nếu muốn đổi tông.', 'lam')); }
    const hang = (r) => { const L = [];
      const dao1 = (r.ma ? '🌑 tà / ma' : r.trung ? '⚖ trung lập' : '🌿 chính') + (r.an ? ' · ẩn' : '');
      const tuyen = r.mem ? 'đang là đệ tử' : (r.pd === null ? '' : 'đậu ~' + Math.round(r.pd * 100) + '%') + (r.td ? ' · 🟢 mở tuyển tới năm ' + Math.floor(r.td.denNam) + ' (còn ' + yrs(r.td.denNam - ctx.run.nam) + ')' : ' · chưa mở kỳ tuyển');
      L.push(dao1 + ' · ' + tuyen.replace(/^ · /, ''));
      L.push((r.qg ? r.qg + ' · ' : '') + (r.y !== null && r.y !== undefined ? diMat(r.y) : 'chưa rõ đường đi'));
      L.push('Phái ' + r.rs.map((x, i) => (i ? '+' : '') + gyPhaiTen(ctx, x.k).replace(/ (tu|sư)$/, '') + ' ' + gyX(x.r) + (x.tab ? '' : '*')).join(' ') + ' · ' + gyLyHe(T, r.he));
      if (r.ma && nv.path !== 'ta') L.push('⚠ Cần đổi sang tà đạo mới theo được phái này.'); else if (!r.ma && !r.trung && nv.path === 'ta') L.push('⚠ Đang đi tà đạo: ma khí bị lộ sẽ bị trục xuất.');
      return card(r.ten + ' · ' + (GY_TANG[r.tang] || 'Tông') + ' · hợp ' + gyX(r.S), L.join('\n'), r.td ? 'xanh' : null, goBtn(ctx, r.slot)); };
    if (!dsL.length) { b.append(el('div', S.sub, 'Không có tông nào khớp bộ lọc' + (CFG.heLo ? '.' : ' (tông ẩn chỉ hiện khi bật Hé lộ hoặc đã đến).'))); return; }
    const dau = dsL.slice(0, 5); for (const r of dau) b.append(hang(r));
    const tuyen = dsL.filter((r) => r.td && !dau.includes(r)).slice(0, 3);
    if (tuyen.length) { b.append(nhomT('🟢 Đang mở tuyển, hợp nhất trong số còn lại')); for (const r of tuyen) b.append(hang(r)); }
    b.append(el('div', S.sub, 'Xếp theo độ hợp tư chất, có trừ điểm tông khó đậu. Đậu tuyển tính bằng chính hàm của game ở nơi đó (tông lớn, cấp nền cao thì khó hơn); Phàm nhân / Luyện Khí phải tới đúng kỳ tuyển. * = phái không có trong build mẫu nên tính theo màu hệ.'
      + (safe(() => (window.tuTienMods || []).some((m) => m && m.id === 'ma_tu_chi_nam'), false) ? ' Mod Ma Tu Chỉ Nam có danh sách tông ma riêng xếp theo phái tà, thứ tự có thể khác bảng này.' : '')));
  }, true, 'Phái, hệ, chính / ma, xác suất đậu, kỳ tuyển, nơi đến'));
}
const own0 = (ctx) => !!ctx && !!safe(() => G().tongMonView && G().tongMonView(), null);
VIEWS.gyv = (a, ctx, again) => gyViewImpl(a, ctx, again);
window.__HTT_GOIY = () => { const ctx = ctxNow(); if (!ctx) return null; const T = gyTuChat(ctx); const h = gyHuong(ctx, T); const t = gyTong(ctx, T, h); return { T: T && { chinh: T.chinh, n: T.n, gia: T.gia, ten: T.ten }, huong: h.map((x) => [x.k, +x.r.toFixed(3), x.duong]), tong: t.map((r) => [r.ten, r.tang, r.phai, r.phu.join('/'), r.he.join('/'), r.ma ? 'ma' : r.trung ? 'trung' : 'chinh', +r.S.toFixed(3), r.pd === null ? null : +r.pd.toFixed(3), r.td ? Math.floor(r.td.denNam) : null, r.an ? 'an' : '', +r.key.toFixed(3)]) }; };
