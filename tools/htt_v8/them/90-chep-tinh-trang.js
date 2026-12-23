/* ===== 8.8.0 (Huy): 📋 Chép tình trạng nhân vật =====
   Huy muốn nhờ Claude (chat riêng, ngoài game) phân tích nhân vật để mạnh hơn. Mod không gọi mạng, không cần API key: bấm nút → mod gom tình trạng nhân vật thành một đoạn chữ gọn
   và chép vào clipboard, Huy dán vào chat. Chỉ ĐỌC, không đổi save, không đổi cấu hình.
   Mục "SỐ LIỆU TÍNH BẰNG HÀM GAME" dùng chính hàm của game (tốc độ tu luyện, dự đoán đột phá, playerSheet, kinh mạch) và các bảng của mod (🧭 Hướng tu, 📘 Build mẫu)
   để người phân tích không phải đoán luật. Mỗi mục lỗi tự ghi "(không đọc được)" chứ không làm hỏng cả đoạn.
   Hai mức: Gọn (khoảng 3–5 nghìn ký tự, dán được mọi nơi) và Đầy đủ (thêm đồ trong túi, bộ kinh mạch khác, nhiều hướng/tông hơn).
   Chép: navigator.clipboard.writeText gọi NGAY trong lần bấm (Safari iOS chỉ cho khi còn trong thao tác bấm); không được thì thử execCommand('copy'); vẫn không được thì
   ô chữ ngay dưới nút có sẵn nội dung: bấm "Chọn hết" rồi chọn Sao chép của điện thoại. */
const CP_HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', quang: 'Quang', vo_sac: 'Vô sắc' };
const CP_TTHAI = { thong: 'thông', tac: 'tắc', khoa: 'khóa', dong: 'đóng', chua: 'chưa thông' };
const cpHe = (h) => CP_HE[h] || h;
const cpN = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n.toLocaleString('vi-VN', { maximumFractionDigits: d === undefined ? 1 : d }) : '?'; };
const cpP = (v, d) => { const n = Number(v); return Number.isFinite(n) ? cpN(n * 100, d === undefined ? 0 : d) + '%' : '?'; };
const cpCat = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
/* tên + phẩm của một món */
function cpDo(ctx, id) { const it = yen(() => ctx.content.items.get(id), null); if (!it) return String(id); const p = PHAM[it.pham_cap]; return (it.ten || id) + (p ? ' (' + p + ')' : ''); }
/* tên gọi của một thứ chưa rõ dạng (chuỗi / đối tượng có ten, name, id) */
const cpTen = (v) => (v == null ? '' : typeof v === 'string' ? v : typeof v === 'object' ? String(v.ten || v.name || v.id || v.item || '') : String(v));

/* ── từng mục: mỗi hàm trả về mảng dòng ── */
function cpNhanVat(ctx, full) {
  const run = ctx.run; const nv = run.nhanVat; const ct = ctx.content; const L = [];
  const R = C('kernel/realms'); const tmax = R.TIEU_MAX ?? 3;
  const maxTho = yen(() => fn('character/character', 'thoNguyenToiDa')(nv), null);
  L.push((nv.gioiTinh ? (nv.gioiTinh === 'nu' ? 'nữ' : nv.gioiTinh === 'nam' ? 'nam' : nv.gioiTinh) + ' · ' : '') + 'tuổi ' + Math.floor(nv.tuoi) + (maxTho ? ' / thọ tối đa ' + cpN(maxTho, 0) + ' (còn ' + cpN(Math.max(0, maxTho - nv.tuoi), 0) + ' năm)' : ''));
  const xt = yen(() => ct.origins.get('origin.' + nv.xuatThan).ten, null); if (xt) L.push('Xuất thân: ' + xt);
  const lcDef = yen(() => ct.linhCan.get('linh_can.' + (nv.linhCan && nv.linhCan.pham)), null);
  if (nv.linhCan) L.push('Linh căn: ' + ((lcDef && lcDef.ten) || nv.linhCan.pham) + ' · hệ ' + ((nv.linhCan.he || []).map(cpHe).join(', ') || '?')
    + (lcDef ? ' (nhân tốc độ tu ×' + cpN(lcDef.toc_do, 2) + ', đột phá ' + (lcDef.dot_pha >= 0 ? '+' : '') + Math.round((lcDef.dot_pha || 0) * 100) + '%, tông môn ưu ái ' + (lcDef.tong_mon >= 0 ? '+' : '') + (lcDef.tong_mon || 0) + ')' : ''));
  const tc = yen(() => ct.theChat.get(nv.theChat), null);
  if (tc) { const d0 = { ...(tc.dac_tinh || {}) }; const so = d0.kinh_lo_toi_da; delete d0.kinh_lo_toi_da;   /* kinh_lo_toi_da là SỐ Ô kinh mạch cộng thêm, không phải % */
    const dt = (yen(() => tcDacTinh(d0, nv.linhCan ? nv.linhCan.he || [] : []).map((x) => x[1]), []) || []).concat(typeof so === 'number' && so ? [(so > 0 ? '+' : '') + cpN(so, 0) + ' ô kinh mạch'] : []);
    L.push('Thể chất: ' + tc.ten + (dt.length ? ' — ' + dt.join(', ') : '') + (tc.mo_ta && full ? ' · ' + cpCat(tc.mo_ta, 160) : '')); }
  if (nv.bloodline) L.push('Huyết mạch: ' + nv.bloodline);
  const need = yen(() => R.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null);
  L.push('Cảnh giới: ' + realmName(nv.canhGioi, nv.tieuCanhGioi) + ' · tu vi ' + cpN(nv.tuVi, 0) + (need ? ' / ' + cpN(need, 0) + ' (' + Math.min(100, Math.floor((nv.tuVi / need) * 100)) + '%)' : '')
    + (nv.tieuCanhGioi >= tmax ? ' · đang ở Đại viên mãn' : '') + (Number(nv.binhCanh) > 0 ? ' · KẸT BÌNH CẢNH ' + cpN(nv.binhCanh, 2) : ''));
  const cs = nv.chiSo || {}; const path = yen(() => fn('character/path', 'pathOf')(nv), null) || nv.path || 'chinh';
  const cap = yen(() => fn('character/path', 'controlCap')(nv), null);
  L.push('Đường: ' + (path === 'ta' ? 'TÀ tu' : 'chính đạo') + ' · tâm ma/ma niệm ' + cpN(cs.tam_ma, 1) + (typeof cap === 'number' ? ' (trần khống ma ' + cpN(cap, 0) + ')' : '') + ' · đạo tâm ' + cpN(cs.dao_tam, 1) + (Number(nv.karmaDemon) > 0 ? ' · nghiệp ma ' + cpN(nv.karmaDemon, 1) : '')
    + (Number(nv.thuongThe) > 0 ? ' · THƯƠNG THẾ ' + cpN(nv.thuongThe, 1) : ' · không bị thương'));
  const eff = fn('character/stats', 'effectiveStat'); const defs = yen(() => C('character/statDefs').CHI_SO_STAT_DEFS, []) || [];
  const cst = defs.filter((d) => d.stat !== 'tam_ma' && d.stat !== 'dao_tam').map((d) => { const v = eff ? yen(() => eff(nv, d.stat, ct), null) : null; const g = cs[d.stat]; const x = (typeof v === 'number' ? v : g); if (x === undefined || x === null) return null;
    return d.label + ' ' + cpN(x, 1) + (typeof g === 'number' && typeof v === 'number' && Math.abs(v - g) > 0.05 ? ' (gốc ' + cpN(g, 1) + ')' : ''); }).filter(Boolean);
  if (cst.length) L.push('Chỉ số: ' + cst.join(' · '));
  L.push('Linh thạch ' + cpN(nv.linhThach, 0) + ' · cống hiến ' + cpN(nv.congHien, 0));
  if (nv.natal) { const n = nv.natal; L.push('Bản mệnh: ' + (n.item ? cpDo(ctx, n.item) : '?') + (n.grade ? ' · bậc ' + cpTen(n.grade) : '') + (Array.isArray(n.runes) && n.runes.length ? ' · ' + n.runes.length + ' văn' : '') + (yen(() => fn('character/natal', 'isNatalDamaged')(nv), false) ? ' · ĐANG CHẤN TỔN' : '')); }
  const fam = (nv.familiars || []); if (fam.length) L.push('Linh thú (' + fam.length + '): ' + fam.slice(0, full ? 8 : 4).map((f) => cpCat(yen(() => FF_TEN(ctx, f), null) || cpTen(f) || '?', 28)).join(', '));
  if (nv.nghe) L.push('Nghề: ' + cpCat(typeof nv.nghe === 'string' ? nv.nghe : JSON.stringify(nv.nghe), 90));
  return L;
}
function FF_TEN(ctx, f) { const FF = C('familiar/familiar'); return FF && FF.familiarDef ? FF.familiarDef(ctx.content, f).ten : null; }

function cpTongViTri(ctx, full) {
  const run = ctx.run; const L = []; const g = G();
  const tv = yen(() => g.tongMonView && g.tongMonView(), null);
  if (tv) { const lw = tv.law || {}; const du = lw.duty;
    L.push('Tông: ' + tv.ten + ' · chức ' + (tv.capBac || '?') + (tv.congTich !== undefined ? ' · công tích ' + cpN(tv.congTich, 0) : '')
      + (tv.bacKe ? ' · bậc kế ' + tv.bacKe + (Array.isArray(tv.thieu) && tv.thieu.length ? ' (thiếu: ' + tv.thieu.join('; ') + ')' : ' (đã đủ điều kiện)') : ''));
    if (du) L.push('Việc tông giao: ' + (du.name || du.kind) + ' ' + (du.done ?? 0) + '/' + (du.need ?? '?') + (du.yearsLeft !== undefined ? ' · còn ' + yrs(du.yearsLeft) : ''));
    if (lw.guilt > 0) L.push('Tội trạng ' + lw.guilt + (lw.summonAt ? ' / ' + lw.summonAt : ''));
    if (tv.dacAn) L.push('Đặc ân: ' + cpCat(tv.dacAn, 100)); }
  else L.push('Tông: chưa vào tông môn');
  L.push('Vị trí: ' + placeName(ctx, run.viTri) + (yen(() => tenQuoc(ctx, run.viTri), '') ? ' (' + tenQuoc(ctx, run.viTri) + ')' : ''));
  const viec = run.viecNhan || []; if (viec.length) L.push('Việc đang nhận (' + viec.length + '): ' + viec.slice(0, full ? 6 : 3).map((v) => cpCat(cpTen(v) || (v && v.tieuDe) || '?', 40)).join('; '));
  return L;
}

function cpHamGame(ctx, full) {
  const run = ctx.run; const nv = run.nhanVat; const ct = ctx.content; const L = []; const g = G(); const R = C('kernel/realms'); const tmax = R.TIEU_MAX ?? 3;
  const td = yen(() => Number(fn('character/character', 'tocDoTuLuyen')(nv, ct)), null);
  const need = yen(() => R.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null);
  if (td) { L.push('Tốc độ tu luyện (hàm game): ×' + cpN(td, 2) + ' → khoảng ' + cpN(5 * td, 1) + ' tu vi/năm ở nơi hệ số 1 (nơi linh khí tốt, song tu… còn nhân thêm)'
    + (need && nv.tuVi < need ? ' · còn thiếu ' + cpN(need - nv.tuVi, 0) + ' tu vi ≈ ' + cpN((need - nv.tuVi) / (5 * td), 1) + ' năm tới bậc kế' : '')); }
  const top = yen(() => dinhNG(nv), false);
  if (top) L.push('Đột phá: đã ở đỉnh nhân giới, bản game hiện tại chưa có cảnh giới cao hơn.');
  else { const nx = yen(() => R.CANH_GIOI[nv.canhGioi + 1], null);
    if (nv.tieuCanhGioi >= tmax) { const dp = yen(() => g.chuanBiDotPha({ dan: [], thieuDot: 0 }), null); const dd = yen(() => duDoanDotPha(ctx, nv, dp), null);
      L.push('Đột phá lên ' + (nx ? nx.ten : 'cảnh giới kế') + ' nếu xung kích ngay, CHƯA dùng đan (hàm game): ' + (dd ? 'thành ' + cpP(dd.thanh) + (dd.chet > 0 ? ' · chết ' + cpP(dd.chet) : '') + (dd.tau > 0 ? ' · tẩu hỏa ' + cpP(dd.tau) : '') : 'không tính được')
        + (need && nv.tuVi < need ? ' · NHƯNG tu vi chưa đủ' : '')); }
    else if (!nx) L.push('Đột phá: đã ở đại cảnh giới cao nhất của game (' + realmName(nv.canhGioi, 0).replace(/ Sơ kỳ$/, '') + '), không còn đột phá lên đại cảnh giới; chỉ tích tu vi để lên bậc nhỏ.');
    else if (nx) L.push('Đột phá lên ' + nx.ten + ': tỉ lệ gốc ' + cpP(nx.tiLeDotPha) + ' (đan, đạo tâm, kinh mạch, chỗ bế quan cộng thêm); chỉ xung kích được khi tới Đại viên mãn.'); }
  const sh = yen(() => fn('combat/sheet', 'playerSheet')(nv, ct), null);
  if (sh) L.push('Chiến đấu (hàm game, theo bộ kinh mạch đang dùng): pháp lực ' + cpN(sh.spellPower, 1) + ' · nhục thân ' + cpN(sh.bodyPower, 1) + ' · tốc độ ' + cpN(sh.speed, 1) + ' · linh lực tối đa ' + cpN(sh.spiritMax, 1) + ' (hồi ' + cpN(sh.spiritPerTurn, 1) + '/lượt) · hộ thể ' + (typeof sh.guard === 'number' ? cpP(sh.guard, 1) : '?') + ' · ' + ((sh.skills || []).length) + ' chiêu');
  // ma khí
  const maDo = yen(() => maTrenNguoi(ctx), []) || [];
  if (maDo.length || nv.path === 'ta') { const ruiNay = yen(() => maRui(ctx, run.viTri), null);
    L.push('Ma khí: ' + (maDo.length ? 'đồ ma gắn kinh mạch: ' + maDo.map((id) => itemName(ctx, id)).join(', ') : 'không có đồ ma gắn kinh mạch') + (typeof ruiNay === 'number' && ruiNay >= 0 ? ' · nguy cơ bị lộ ở nơi đang đứng ' + cpP(ruiNay) : '')); }
  // 🧭 Hướng tu + tông (cùng bảng với mục Hướng tu)
  const T = yen(() => gyTuChat(ctx), null);
  if (T) { L.push('Màu ô kinh mạch đã thông: ' + (T.chinh.join(', ') || 'chủ yếu Vô sắc') + (T.gia ? ' (chưa thông ô nào, tạm theo hệ linh căn)' : ''));
    const hu = yen(() => gyHuong(ctx, T), []) || [];
    if (hu.length) L.push('🧭 Hướng tu hợp tư chất (hệ số "×1,25" = tư chất khuếch đại build mẫu phái đó thêm 25% so với người không có tư chất đó): ' + hu.slice(0, full ? 7 : 5).map((h) => h.ten + ' ' + gyX(h.r) + (h.duong === 'ta' ? ' 🌑tà' : '')).join(' · '));
    const ts = yen(() => gyTong(ctx, T, hu), []) || [];
    if (ts.length) { L.push('🏯 Tông môn hợp tư chất (hợp = trung bình hệ số phái × √hệ số màu; đậu = xác suất đậu tuyển theo hàm game tại tông đó):');
      for (const r of ts.slice(0, full ? 7 : 4)) L.push('  · ' + r.ten + ' (' + (GY_TANG[r.tang] || 'tông') + ', ' + (r.ma ? 'tà/ma' : r.trung ? 'trung lập' : 'chính') + (r.an ? ', ẩn' : '') + ', phái ' + gyPhaiTen(ctx, r.phai) + ') hợp ' + gyX(r.S)
        + (r.mem ? ' · ĐANG Ở ĐÂY' : r.pd === null ? '' : ' · đậu ~' + cpP(r.pd)) + (r.td ? ' · đang mở tuyển tới năm ' + Math.floor(r.td.denNam) : '') + (r.qg ? ' · ' + r.qg : '') + (r.y != null ? ' · ' + diMat(r.y).replace('khoảng chưa', 'chưa') : '')); } }
  return L;
}

function cpKinhMach(ctx, full) {
  const nv = ctx.run.nhanVat; const ct = ctx.content; const L = []; const KM = nv.kinhMach || {};
  const Lo = C('character/meridianLoadout'); const K = C('character/kinh_mach');
  const act0 = yen(() => boAct(nv), 0); const bo = yen(() => boDs(nv), []) || [];
  const mau = KM.mau || []; const tt = KM.trangThai || []; const cnt = {}; const cm = {};
  for (let i = 0; i < mau.length; i++) { const s = tt[i] || '?'; cnt[s] = (cnt[s] || 0) + 1; if (s === 'thong') cm[mau[i]] = (cm[mau[i]] || 0) + 1; }
  if (mau.length) L.push('Ô kinh mạch: ' + mau.length + ' ô · ' + Object.entries(cnt).map(([s, n]) => (CP_TTHAI[s] || s) + ' ' + n).join(', ') + (Object.keys(cm).length ? ' · ô thông theo màu: ' + Object.entries(cm).sort((a, b) => b[1] - a[1]).map(([c, n]) => cpHe(c) + ' ' + n).join(', ') : ''));
  const pc = (KM.manh || []).filter(Boolean); const nBo = Math.max(1, bo.length);
  L.push('Đang dùng Bộ ' + (act0 + 1) + '/' + nBo + (CFG.kmBoRieng !== false ? ' · mục tiêu bộ này: ' + (MT_TEN[yen(() => mauHuong(nv, act0).muc, '')] || '?') : '') + ' · hướng tu: ' + yen(() => huyHuongTxt(huyHuongBo(ctx, act0)), '?') + ' · ' + pc.length + ' mảnh gắn:');
  const loaiTen = (it) => (yen(() => loaiName(it.loai), '') || it.loai || '');
  if (!full) L.push('  ' + (pc.map((p) => cpDo(ctx, p.item)).join(', ') || '(chưa gắn mảnh nào)'));
  else for (const p of pc) { const it = yen(() => ct.items.get(p.item), null); L.push('  · ' + cpDo(ctx, p.item) + (it ? ' [' + loaiTen(it) + (it.he && it.he.length ? ', hệ ' + it.he.map(cpHe).join('/') : '') + (it.chieu ? ', có chiêu' : '') + ']' : '') + (p.xoay ? ' xoay' + p.xoay : '')); }
  if (full && !pc.length) L.push('  (chưa gắn mảnh nào)');
  const km = yen(() => K.tinhKinhMach(nv, ct), null);
  if (km) { const b = km.biDong || {}; const bit = [];
    if (b.toc_do) bit.push('tu luyện +' + cpN(b.toc_do * 100, 1) + '%'); if (b.dot_pha) bit.push('đột phá +' + cpN(b.dot_pha * 100, 1) + '%'); if (b.khang_tam_ma) bit.push('kháng tâm ma +' + cpN(b.khang_tam_ma * 100, 1) + '%');
    if (b.khi_huyet) bit.push('khí huyết +' + cpN(b.khi_huyet * 100, 1) + '%'); if (b.ho_the) bit.push('hộ thể +' + cpN(b.ho_the * 100, 1) + '%'); if (b.an_tuc) bit.push('liễm tức ' + cpN(b.an_tuc, 0));
    L.push('Tổng từ kinh mạch (hàm game): linh lực ' + cpN(km.linhLuc, 1) + (bit.length ? ' · ' + bit.join(' · ') : '') + (km.diemNghich ? ' · điểm nghịch ' + cpN(km.diemNghich, 1) : ''));
    const chAll = (km.chieu || []).slice().sort((p, q) => (Number(q.uyLuc) || 0) - (Number(p.uyLuc) || 0)); const chGh = full ? chAll : chAll.slice(0, 8);
    const ch = chGh.map((c) => (cpCat(cpTen(c) || cpTen(c.chieu) || '?', 30)) + ' uy ' + cpN(c.uyLuc, 1) + (c.nap ? ' nạp' + c.nap : '') + (c.dot ? ' đốt' + c.dot : '')); if (ch.length) L.push('Chiêu trên kinh mạch (' + chAll.length + (chAll.length > ch.length ? ', ' + ch.length + ' uy lực cao nhất' : '') + '): ' + ch.join(' · ')); }
  // bộ khác (chỉ tên món) khi đầy đủ
  if (full) for (let i = 0; i < bo.length; i++) { if (i === act0) continue; const ps = ((bo[i] && bo[i].pieces) || []).filter(Boolean); L.push('Bộ ' + (i + 1) + (ps.length ? ' (' + ps.length + ' mảnh): ' + ps.map((p) => cpDo(ctx, p.item)).join(', ') : ' chưa xếp')); }
  else if (bo.length > 1) L.push('Có ' + bo.length + ' bộ; bộ khác: ' + bo.map((b, i) => (i === act0 ? null : 'Bộ ' + (i + 1) + ' ' + (((b && b.pieces) || []).length) + ' mảnh')).filter(Boolean).join(', '));
  return L;
}

/* build mẫu mod đang gợi ý cho cảnh giới hiện tại: món nào đã có, món nào còn thiếu và lấy ở đâu */
function cpBuildMau(ctx, full) {
  const nv = ctx.run.nhanVat; const L = []; const M = yen(() => (CFG.kmMau === false ? null : mauCua(ctx)), null); if (!M) return L;
  const gan = new Set((nv.kinhMach && nv.kinhMach.manh || []).map((p) => p && p.item)); const tui = nv.tuiDo || {}; const kho = (ctx.run.tongMon && ctx.run.tongMon.storage) || {};
  const ds = M.ds.filter((x) => x.gd === M.gd);
  L.push('Build mẫu mod gợi ý: ' + M.ten + ' · ' + (MT_TEN[M.muc] || M.muc) + ' · ' + (MAU_GD[M.gd] || M.gd) + (M.tu ? ' (' + M.tu + ')' : '') + (M.loai === 'de' ? ' · đồ dễ kiếm' : '') + ' — đã có ' + ds.filter((x) => gan.has(x.id) || tui[x.id] > 0).length + '/' + ds.length + ' món:');
  for (const x of ds.slice(0, full ? 14 : 9)) { const st = gan.has(x.id) ? '✓ đang gắn' : tui[x.id] > 0 ? '✓ trong túi' : kho[x.id] > 0 ? '✓ kho tông' : '✗ chưa có';
    L.push('  · ' + cpDo(ctx, x.id) + ' (' + yen(() => MAU_VAI(x.vai), x.vai) + ') ' + st + (st[0] === '✗' && BUILD_MAU.src && BUILD_MAU.src[x.id] ? ' — nguồn (wiki): ' + cpCat(BUILD_MAU.src[x.id], 70) : '')); }
  return L;
}

function cpTui(ctx, full) {
  const nv = ctx.run.nhanVat; const ct = ctx.content; const L = []; const tui = nv.tuiDo || {};
  const ids = Object.keys(tui).filter((id) => tui[id] > 0); const tong = ids.reduce((s, id) => s + Math.floor(tui[id]), 0);
  L.push('Túi đồ: ' + ids.length + ' loại, ' + tong + ' món' + (nv.choCat && Object.keys(nv.choCat).length ? ' · đồ cất chỗ khác ' + Object.keys(nv.choCat).length + ' loại' : ''));
  const gan = new Set((nv.kinhMach && nv.kinhMach.manh || []).map((p) => p && p.item)); const kinh = new Set(); for (const id of gan) { const lo = yen(() => ct.items.get(id).loai, null); if (lo) kinh.add(lo); }
  const GEAR = new Set(['cong_phap', 'phap_khi', ...kinh]);
  const nhom = new Map(); for (const id of ids) { const it = yen(() => ct.items.get(id), null); if (!it) continue; const k = it.loai || '?'; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push({ id, it, n: Math.floor(tui[id]) }); }
  const gia = (x) => (Number(x.it.pham_cap) || 0) * 1e6 + (Number(x.it.gia) || 0);
  const ten1 = (x) => cpDo(ctx, x.id) + (x.n > 1 ? ' ×' + x.n : '');
  const order = [...nhom.keys()].sort((a, b) => Number(GEAR.has(b)) - Number(GEAR.has(a)) || nhom.get(b).length - nhom.get(a).length);
  for (const k of order) { const arr = nhom.get(k).sort((a, b) => gia(b) - gia(a)); const gear = GEAR.has(k); const gh = gear ? (full ? 14 : 8) : (full ? 8 : 3);
    L.push('  ' + (yen(() => loaiName(k), '') || k) + ' (' + arr.length + ' loại, ' + arr.reduce((s, x) => s + x.n, 0) + ' món): ' + arr.slice(0, gh).map(ten1).join(', ') + (arr.length > gh ? ', … +' + (arr.length - gh) : '')); }
  const kho = (ctx.run.tongMon && ctx.run.tongMon.storage) || {}; const kids = Object.keys(kho).filter((id) => kho[id] > 0);
  if (kids.length) L.push('Kho tông: ' + kids.length + ' loại · ' + kids.sort((a, b) => (Number(yen(() => ct.items.get(b).pham_cap, 0)) || 0) - (Number(yen(() => ct.items.get(a).pham_cap, 0)) || 0)).slice(0, full ? 8 : 4).map((id) => cpDo(ctx, id) + (kho[id] > 1 ? ' ×' + Math.floor(kho[id]) : '')).join(', '));
  return L;
}

function cpDiBao(ctx, full) {
  const nv = ctx.run.nhanVat; const ct = ctx.content; const L = []; const tat = [...ct.items.values()].filter((i) => (i.tag || []).includes('di_bao'));
  const meta = yen(() => TT.state().meta, null) || ctx.meta; const f = fn('progress/relics', 'relicsOwned'); const co = f ? yen(() => f(meta) || [], null) : null;
  const dang = tat.filter((i) => (nv.tuiDo && nv.tuiDo[i.id] > 0) || (nv.kinhMach && (nv.kinhMach.manh || []).some((p) => p && p.item === i.id)) || (nv.natal && nv.natal.item === i.id));
  if (co) L.push('Dị bảo từng nhận ở mọi kiếp: ' + co.length + '/' + tat.length + (co.length ? ' — ' + co.slice(0, full ? 40 : 14).map((x) => cpDo(ctx, typeof x === 'string' ? x : x && (x.id || x.item))).join(', ') : ''));
  L.push('Đang giữ kiếp này: ' + (dang.length ? dang.map((i) => cpDo(ctx, i.id)).join(', ') : 'không có'));
  return L;
}

/* ráp toàn bộ đoạn chữ; trả null khi chưa vào kiếp */
function cpDung(full) {
  const r = runNow(); const ctx = yen(() => TT.game.readCtx(), null) || ctxNow(); if (!r || r.ketThuc || !ctx) return null;
  const out = [];
  const mods = yen(() => (window.tuTienMods || []).map((m) => m.id + '@' + m.version).join(', '), '?');
  out.push('📋 TÌNH TRẠNG NHÂN VẬT · Vạn Kiếp Tu Tiên · game ' + yen(() => (window.tuTien && (tuTien.gameVersion || tuTien.version)) || '?', '?') + ' · mod Hỗ Trợ Tân Thủ V8 ' + VER + ' · năm ' + Math.floor(r.nam) + (full ? ' · mức đầy đủ' : ' · mức gọn'));
  out.push('Nhờ Claude phân tích để nhân vật mạnh hơn: nên xếp kinh mạch / đổi món ra sao, hướng tu và tông nào hợp, bao giờ nên đột phá, còn thiếu gì. Mục "SỐ LIỆU TÍNH BẰNG HÀM GAME" là số thật của game: hãy dùng, đừng đoán lại luật. Chỗ nào ghi "?" hoặc "không đọc được" là mod chưa đọc được, đừng suy diễn.');
  const sec = (ten, f) => { const L = safe(() => f(ctx, full), ['(không đọc được)']); if (L && L.length) out.push('', '■ ' + ten, ...L); };
  sec('NHÂN VẬT', cpNhanVat);
  sec('TÔNG MÔN · VỊ TRÍ', cpTongViTri);
  sec('SỐ LIỆU TÍNH BẰNG HÀM GAME', cpHamGame);
  sec('KINH MẠCH', cpKinhMach);
  sec('BUILD MẪU', cpBuildMau);
  sec('ĐỒ', cpTui);
  sec('DỊ BẢO', cpDiBao);
  if (mods && full) out.push('', 'Mod đang bật: ' + mods);
  return out.join('\n');
}

/* ── giao diện: tab "Chép tình trạng" ở nhóm Bản thân ── */
async function cpChep(s, ta) {
  try { await navigator.clipboard.writeText(s); return true; } catch (e) { /* thử cách khác */ }
  try { if (ta) { ta.focus(); ta.select(); ta.setSelectionRange(0, s.length); if (document.execCommand('copy')) return true; } } catch (e) { /* thử cách khác */ }
  return false;
}
VIEWS.cpv = (a, ctx, again) => {
  const full = lsGet('cpMuc', 'gon') === 'day';
  a.append(card('📋 Chép tình trạng nhân vật', 'Bấm Chép rồi dán vào chat Claude để nhờ phân tích nhân vật mạnh hơn. Mod chỉ chép vào clipboard của máy, không gửi đi đâu và không đổi gì trong game.', 'lam'));
  const chips = el('div', 'display:flex;gap:6px;flex-wrap:wrap;align-items:center'); chips.append(el('span', S.sub, 'Mức:'));
  for (const [v, t] of [['gon', 'Gọn'], ['day', 'Đầy đủ (thêm đồ, bộ kinh mạch khác)']]) chips.append(btn(t, () => { lsSet('cpMuc', v); act('chép tình trạng: mức ' + v); again(); }, (v === 'day') === full ? 'nut-phu' : 'nut-nho'));
  a.append(chips);
  const s = safe(() => cpDung(full), null);
  if (!s) { a.append(card('Chưa có nhân vật', 'Vào kiếp rồi mới chép được tình trạng.', 'vang')); return; }
  const ta = el('textarea', 'width:100%;box-sizing:border-box;min-height:220px;max-height:50vh;padding:8px;border-radius:8px;border:1px solid var(--vien-muc);background:var(--nen-hud,#efe6d2);color:var(--muc);' + F(12) + ';line-height:1.4;resize:vertical'); ta.readOnly = true; ta.value = s; ta.setAttribute('aria-label', 'Tình trạng nhân vật, chọn hết rồi sao chép');
  const kq = el('div', S.sub, s.length.toLocaleString('vi-VN') + ' ký tự · ' + s.split('\n').length + ' dòng');
  const chep = btn('📋 Chép', async () => { const moi = cpDung(full) || s; ta.value = moi; const ok = await cpChep(moi, ta); act('chép tình trạng nhân vật');
    kq.textContent = ok ? '✓ Đã chép ' + moi.length.toLocaleString('vi-VN') + ' ký tự. Mở chat Claude và dán.' : 'Máy không cho chép tự động. Bấm "Chọn hết" rồi chọn Sao chép của điện thoại.'; kq.style.color = ok ? MUC.xanh : '#b8322a'; toast(ok ? 'Đã chép tình trạng nhân vật' : 'Chưa chép được: bấm Chọn hết rồi Sao chép'); }, 'nut-chinh'); chep.style.minHeight = '44px'; chep.style.fontWeight = '700';
  const chon = btn('Chọn hết', () => { ta.focus(); ta.select(); try { ta.setSelectionRange(0, ta.value.length); } catch (e) { /* bỏ qua */ } kq.textContent = 'Đã chọn hết: chọn Sao chép của điện thoại.'; kq.style.color = ''; }, 'nut-phu');
  a.append(row(chep, chon), kq, ta);
  a.append(el('div', S.sub, 'Chỉ gồm tình trạng và số liệu lấy từ game. Không có tên nhân vật hay thông tin tài khoản.'));
};
window.__HTT_TINHTRANG = (day) => cpDung(!!day);
