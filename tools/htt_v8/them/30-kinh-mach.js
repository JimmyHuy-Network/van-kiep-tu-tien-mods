/* ===== 7.1.0: Kinh mạch nâng cao (port từ 5.0.3, khối km_tu): bộ giải kmMay, tự xếp, áp từng bước theo hàm game, bộ kinh mạch,
   khóa món, Đề xuất nộp / bán, viền ở cửa hàng, build mục tiêu / mẫu / gợi ý mua (7.2 test). maSchool, maRui, tongLaMa, maTrenNguoi,
   maChanSonMon, maPct dùng bản của 7.0.0 (10-tu-tong.js). ===== */
/* mặc định như 5.0.3 (khối cau_hinh) */
if (CFG.kmTuDong === undefined) CFG.kmTuDong = true; if (CFG.kmTuDongBamBuild === undefined) CFG.kmTuDongBamBuild = true; if (CFG.kmBuildTuDong === undefined) CFG.kmBuildTuDong = true; if (CFG.kmThaoMax === undefined) CFG.kmThaoMax = 2;
if (CFG.kmDuDoan === undefined) CFG.kmDuDoan = true; if (CFG.kmDuDoanXa === undefined) CFG.kmDuDoanXa = 0; if (CFG.kmMau === undefined) CFG.kmMau = true; if (CFG.kmBamMau === undefined) CFG.kmBamMau = false;

  // tm3 (Huy): bộ giải kinh mạch dùng chung (nút ✨ Tự xếp và Tự xếp tự động) + nhận đồ ma đạo.
  /* Đồ ma đạo, theo đúng mã game (core/character/evilSchool.evilSchoolOf): món có tag thuộc EVIL_SCHOOLS (ma, nghich, thi, quy, doc, hop_hoan)
     hoặc ngu_linh.loai thi / hon. Thêm danh sách tay CFG.kmCam nếu muốn cấm thêm. */
  const MA_SCH = ['ma', 'nghich', 'thi', 'quy', 'doc', 'hop_hoan'];
  const laDoMa = (ct, id) => { if ((CFG.kmCam || []).includes(id)) return true; const it = safe(() => ct.items.get(id), null); return !!maSchool(it); };
  const MA_TIP = 'Một công tắc chung cho mọi thứ ma đạo. Theo mã game: đồ ma đạo là món có tag ma / nghịch / thi / quỷ / độc / hợp hoan (Huyết Hỏa Châm thuộc loại này); chỉ món GẮN TRONG KINH MẠCH mới tỏa ma khí, để trong túi không sao. Mỗi lần tới một nơi của chính đạo, game gieo xúc xắc nhìn thấu: ở chính sơn môn của mình bị lộ là bị trục xuất. Tắt (mặc định): tự xếp kinh mạch không gắn đồ ma, món đang gắn bị tháo khi xếp lại. Bật: dùng như thường. Dù bật hay tắt, Tự tông vụ vẫn dừng trước khi về sơn môn nếu game báo tỉ lệ lộ > 0 (ở tông ma đạo như Huyết Sát Tông tỉ lệ này là 0).';
  /* món thuộc build mục tiêu của kiếp đang chơi (đã mua hoặc sắp mua): không vào 🧹 / 🧩 */
  /* rà soát 2026-12-09: build mục tiêu của mọi bộ kinh mạch (CFG.kmBuild = bộ đang dùng, CFG.kmBuildBo[i] = bộ khác) — dùng để GIỮ món (không bán / nộp / ném / mở khóa) */
  const buildIdsGiu = () => { const sk = seedKey(); const o = new Set(buildIds()); for (const B of [...Object.values(CFG.kmBuildBo || {})]) { if (!B || B.seed !== sk) continue; for (const q of (Array.isArray(B.plan) ? B.plan : [])) if (q && q.item) o.add(q.item); for (const id of (Array.isArray(B.mua) ? B.mua : [])) if (id) o.add(id); } return [...o]; };
  const buildIds = () => { const B = CFG.kmBuild; return B && B.seed === seedKey() ? [...new Set([...(Array.isArray(B.plan) ? B.plan.map((q) => q && q.item).filter(Boolean) : []), ...(Array.isArray(B.mua) ? B.mua : [])])] : []; };   /* tm3-1645: gồm cả món đã có trong plan (trước chỉ món phải mua → món build trong túi bị đề xuất bán) */
  function huyBuildGiu(ctx, includeTemplates = CFG.khoaMau !== false) {
    if (!ctx) return new Set();
    const ids = new Set(buildIdsGiu());
    if (includeTemplates) for (const model of mauMoiBo(ctx)) for (const id of mauIdsGiu(model)) ids.add(id);
    return ids;
  }
  function donTuiDeXuat(ctx, opt = {}) {
    const nv = ctx.run.nhanVat; const ct = ctx.content; const cg = nv.canhGioi || 0; const K = C('character/kinh_mach'); const tui = nv.tuiDo || {};
    const gan = new Set(boMon(nv).keys());   /* tm4-1115: món trong bất kỳ bộ kinh mạch nào (bộ đang dùng = kinhMach.manh) không bao giờ đề xuất nộp / bán */
    const build = BUILD_OWNER.canBuild() ? safe(() => huyBuildGiu(ctx, true), new Set()) : BUILD_OWNER.protectedIds();
    const khoa = new Set([...(nv.lockedItems || []), ...(nv.favoriteItems || nv.yeuThich || []), ...build]); const watch = new Set(CFG.watch || []);   /* tm3-1645: món build mẫu (cảnh giới này + kế tiếp) cũng không đề xuất bán */   /* tm3: món thuộc build mục tiêu không bao giờ đề xuất bán / nộp */ const loaiThu = new Set((nv.familiars || []).map((f) => f.kind));
    const PHAI = safe(() => [...ct.schools.values()], []) || [];
    /* Món hợp hướng của bộ nào cũng giữ. Chưa bộ nào có hướng thì không được bảo một món là "sai đường". */
    const huong = BUILD_OWNER.canBuild() ? Array.from({ length: mauSoBo(nv) }, (_, i) => huyHuongBo(ctx, CFG.kmBoRieng === false ? boAct(nv) : i)).filter((h) => h.k || h.combo) : [];
    const tagKhac = new Map(); if (huong.length) for (const x of PHAI) if (!huong.some((h) => 'school.' + h.k === x.id)) for (const t of (x.loc && x.loc.tag) || []) tagKhac.set(t, x.ten || x.id);
    const he = (nv.linhCan && nv.linhCan.he) || []; const out = [];
    for (const [id, n] of Object.entries(tui)) { if (!(n > 0) || gan.has(id) || khoa.has(id) || watch.has(id) || id === nv.natal?.item || (!opt.tatCa && (CFG.donBo || {})[id])) continue; const it = ct.items.get(id); if (!it) continue;
      if (it.loai === 'dan_duoc' || it.loai === 'dan' || /dan/.test(String(it.loai)) || it.tu_luyen || it.dot_pha || it.thuoc || it.chua_thuong) continue;
      if (it.cho_an && (it.cho_an.loai || []).some((k) => loaiThu.has(k))) continue; if (it.loai === 'lenh_bai' || it.nhiem_vu) continue;
      const tg = Array.isArray(it.tag) ? it.tag : []; const icg = it.canh_gioi ?? cg; let ly = null;
      if (safe(() => K.laManh(it), false)) { const dung = huong.some((h) => h.diem(id) > 0); const khac = tg.map((t) => tagKhac.get(t)).find(Boolean); const heIt = Array.isArray(it.he) ? it.he : [];
        if (dung) continue; if (khac) ly = 'thuộc đường ' + khac + ', không phải đường đang tu'; else if (icg < cg - 1) ly = 'dưới cảnh giới';   /* tm3: bỏ lý do "khác hệ linh căn" (đoán, game vẫn dùng được món khác hệ khi xếp) */ }
      else if (icg < cg - 1) ly = 'dưới cảnh giới, ít dùng tới';
      if (ly) out.push({ id, n, it, ly, nop: it.loai === 'cong_phap' }); }
    out.sort((x, y) => (y.it.gia || 0) * y.n - (x.it.gia || 0) * x.n); out.duong = [...new Set(huong.map((h) => h.ten))].join(' / ') || null; return out; }
  /* tm3 (Huy): viền món nên nộp / bán (theo donTuiDeXuat) khi đang mở màn có nút / tab "Nộp" hoặc "Bán" (Tàng Kinh Các, tiệm).
     Viền xám nét đứt + nhãn 🧹, khác bảng màu của Ma Tu Chỉ Nam (đỏ, vàng, xanh, tím). Không sửa chữ của game: chỉ gắn thuộc tính data-htt-don. */
  const VD = { ids: null, ten: null, t: 0, obs: null, raf: 0 };
  function vdCss() { if (document.getElementById('htt-don-css')) return; const st = document.createElement('style'); st.id = 'htt-don-css';
    st.textContent = '[data-htt-don]{outline:3px dashed #6e6e6e !important;outline-offset:-3px}[data-htt-don-rel]{position:relative}[data-htt-don]::after{content:"🧹";position:absolute;bottom:1px;right:1px;font-size:11px;line-height:14px;padding:0 2px;border-radius:3px;background:#6e6e6e;color:#fff;z-index:5;pointer-events:none}'
      + '[data-htt-combo]::after{content:attr(data-htt-combo);position:absolute;top:1px;left:1px;font-size:11px;line-height:14px;padding:0 3px;border-radius:3px;background:#b8860b;color:#fff;z-index:7;pointer-events:none;font-weight:700}[data-htt-mua]{box-shadow:inset 0 0 0 3px #1e8e3e,0 0 6px #1e8e3e !important}[data-htt-mua^="⏳"]{box-shadow:inset 0 0 0 3px #7cbf8a !important}[data-htt-mua^="⏳"]::before{background:#5a9e6a !important}[data-htt-mua]::before{content:attr(data-htt-mua);position:absolute;top:1px;right:1px;font-size:10px;line-height:13px;padding:0 3px;border-radius:3px;background:#1e8e3e;color:#fff;z-index:6;pointer-events:none;font-weight:700}'
      + '[data-htt-loai]{outline:3px dotted #2b6cb0 !important;outline-offset:-3px}[data-htt-loai]::after{content:"🧩";position:absolute;bottom:1px;right:1px;font-size:11px;line-height:14px;padding:0 2px;border-radius:3px;background:#2b6cb0;color:#fff;z-index:5;pointer-events:none}';
    document.head.append(st); }
  function vdXoa(root, attrs = ['data-htt-don', 'data-htt-loai', 'data-htt-mua', 'data-htt-combo']) {
    const selector = attrs.map((attr) => '[' + attr + ']').join(',');
    for (const e of (root || document).querySelectorAll(selector)) {
      for (const attr of attrs) e.removeAttribute(attr);
      e.removeAttribute('data-htt-don-rel');
      if (e.getAttribute('data-htt-don-tip')) {
        e.removeAttribute('title');
        e.removeAttribute('data-htt-don-tip');
      }
    }
  }
  const NHAN_BAN = new Set(['nộp', 'bán']), NHAN_MUA = new Set(['đổi', 'mua']);
  function vdQuet() {
    if (ID === 'ho_dao_build') return vdBuildQuet();
    const ownsBuild = BUILD_OWNER.canBuild();
    const cleanup = () => ownsBuild ? vdXoa() : vdXoa(null, ['data-htt-don', 'data-htt-loai']);
    if (CFG.vienDon === false) { cleanup(); if (!ownsBuild) safe(BUILD_OWNER.scanOwnerShop); return; }
    if (!VD.ids || Date.now() - VD.t > 3000) { const ctx = ctxNow(); if (!ctx) return; const DS = safe(() => donTuiDeXuat(ctx), []) || []; VD.ids = new Map(DS.map((x) => [x.id, x])); VD.ten = new Map(DS.map((x) => [norm(x.it.ten), x])); VD.t = Date.now(); }
    const TR = manTrade();
    if (TR.length) { cleanup(); vdCss(); safe(BUILD_OWNER.scanOwnerShop);
      if (ownsBuild && CFG.vienLoai !== false && KM_LOAI.size) for (const o of document.querySelectorAll('.ui-item-tile')) { if (o.closest('.htt-root,.htt-win,[data-htt-skip]')) continue; const id = tileId(o); if (id && KM_LOAI.has(id) && !buildIds().includes(id)) danVien(o, 'data-htt-loai', '1', '🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(id)); }
      for (const m of TR) if (m.kieu === 'ban') for (const o of m.tiles) { const id = tileId(o); const x = id && VD.ids.get(id); if (!x) continue; o.removeAttribute('data-htt-loai');
        if (o.getAttribute('data-htt-don-tip')) o.removeAttribute('title'); danVien(o, 'data-htt-don', '1', '🧹 Nên ' + (x.nop ? 'nộp / bán' : 'bán') + ': ' + x.ly + (KM_LOAI.has(x.id) ? '\n🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(x.id) : '')); }
      return; }
    const nut = huyNhanRieng(NHAN_BAN);
    const roots = new Set(); for (const b of nut) { let r = b; for (let i = 0; i < 10 && r.parentElement && r.parentElement !== document.body; i++) { r = r.parentElement; if (r.querySelectorAll('img,[style*="background-image"]').length >= 3) break; } if (r !== document.body) roots.add(r); }
    cleanup(); vdCss(); safe(BUILD_OWNER.scanOwnerShop);
    const nhan = (e) => { let it = null; for (const a of ['data-id', 'data-item', 'data-item-id']) { const v = e.getAttribute(a); if (v) return v; }
      for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { const t = norm(String(v).split(/\n| [-·|] /)[0]).replace(/\s*([x×]\s*\d+|\(\d+\))$/, ''); it = VD.tenId && VD.tenId.get(t); if (it) return it; } } return null; };
    if (ownsBuild && CFG.vienLoai !== false && KM_LOAI.size) { if (!VD.tenId || VD.tenIdN !== KM_LOAI.size + VD.ids.size) { const c0 = ctxNow(); VD.tenId = new Map(); for (const id of new Set([...KM_LOAI.keys(), ...VD.ids.keys()])) { const t = safe(() => c0.content.items.get(id)?.ten, null); if (t) VD.tenId.set(norm(t), id); } VD.tenIdN = KM_LOAI.size + VD.ids.size; }
      for (const e of document.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id]')) { if (e.getAttribute('data-htt-don-tip') || e.closest('.htt-root,.htt-win,[data-htt-skip]') || (WIN.el && WIN.el.contains(e))) continue;
        const id = nhan(e); if (!id || !KM_LOAI.has(id) || buildIdsGiu().includes(id)) continue; const o = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? e.parentElement : e; if (!o || o.getAttribute('data-htt-loai')) continue;
        o.setAttribute('data-htt-loai', '1'); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1');
        if (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip')) { o.setAttribute('title', '🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(id)); o.setAttribute('data-htt-don-tip', '1'); } } }
    if (!roots.size || !VD.ids.size) return;
    for (const root of roots) for (const e of root.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id]')) { if (e.getAttribute('data-htt-don-tip')) continue;
      let x = null; for (const a of ['data-id', 'data-item', 'data-item-id']) { const v = e.getAttribute(a); if (v && VD.ids.has(v)) { x = VD.ids.get(v); break; } }
      if (!x) for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { x = VD.ten.get(norm(v)) || VD.ten.get(norm(String(v).split(/\n| [-·|] /)[0])) || VD.ten.get(norm(v).replace(/\s*([x×]\s*\d+|\(\d+\))$/, '')); if (x) break; } }
      if (!x) continue; let o = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? e.parentElement : e; if (!o) continue;
      if (o.getAttribute('data-htt-don')) continue; o.removeAttribute('data-htt-loai'); if (o.getAttribute('data-htt-don-tip')) o.removeAttribute('title'); o.setAttribute('data-htt-don', '1'); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1');
      if (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip')) { o.setAttribute('title', '🧹 Nên ' + (x.nop ? 'nộp / bán' : 'bán') + ': ' + x.ly + (KM_LOAI.has(x.id) ? '\n🧩 Tự xếp kinh mạch bỏ ra: ' + KM_LOAI.get(x.id) : '')); o.setAttribute('data-htt-don-tip', '1'); } } }
  function vdBuildQuet() {
    if (!BUILD_OWNER.canBuild()) return;
    vdXoa(null, ['data-htt-mua', 'data-htt-combo']);
    vdCss();
    for (const trade of manTrade()) if (trade.kieu !== 'mua' || CFG.vienMua === false) {
      for (const node of trade.d.querySelectorAll('[data-htt-chip],[data-htt-ly]')) node.remove();
    }
    safe(muaQuet);
  }
  /* tm3 (Huy): món kinh mạch trong cửa hàng (tab Đổi ở Tàng Kinh Các, tiệm có nút Mua) mạnh hơn đồ đang có không:
     thêm món vào túi giả, chạy bộ giải kinh mạch (cách Nhanh, mục tiêu / hướng tu / món nghịch / đồ ma đạo như cài đặt), so với cách xếp tốt nhất bằng đồ hiện có.
     Tính dần trong nền, mỗi món ~0,4 giây; có kết quả thì viền xanh lá + nhãn ⬆x% (box-shadow, không đè viền của Ma Tu Chỉ Nam). */
  /* tm3: ô món của game chỉ có ảnh + giá (không alt / title) → nhận món bằng "dấu vân" ảnh: dựng icon từng món bằng TT.ui.kit.itemIcon (đúng thứ game vẽ), lấy tên tệp ảnh + chữ nhãn (體, 劍…) làm khóa */
  const VAN = { ct: null, m: null, n: 0 };
  const vanTep = (u) => String(u || '').replace(/^url\(["']?|["']?\)$/g, '').split(/[?#]/)[0].split('/').pop();
  function vanCua(node) { const ps = []; const w = (e) => { if (!e || e.nodeType !== 1) return; if (e.tagName === 'IMG') ps.push('i:' + vanTep(e.getAttribute('src')));
      const bg = (e.style && e.style.backgroundImage) || ''; if (/url\(/.test(bg)) ps.push('b:' + vanTep(bg.match(/url\([^)]*\)/)[0]));
      for (const c of e.childNodes) { if (c.nodeType === 3) { const t = c.data.trim(); if (t && !/^[\d.,\s]*(CH|LT|linh thạch)?$/i.test(t)) ps.push('t:' + t); } else w(c); } };
    w(node); return ps.sort().join('|'); }
  function vanMap() { const ct = safe(() => (ctxNow() || { content: TT.game.env.content }).content, null); if (!ct) return null; if (VAN.ct === ct && VAN.m) return VAN.m;
    const m = new Map(); let n = 0; for (const it of ct.items.values()) { const k0 = safe(() => TT.ui.kit.itemIcon({ id: it.id, size: 40 }), null); if (!(k0 instanceof Node)) continue; n++; const k = vanCua(k0); if (!k) continue; if (!m.has(k)) m.set(k, []); m.get(k).push(it.id); }
    VAN.ct = ct; VAN.m = m; VAN.n = n; return m; }
  /* các ô món trong một màn: theo thuộc tính (alt, title, data-id) trước, không có thì theo ô có giá "N CH" + dấu vân ảnh */
  const coAnh = (e) => !!(e.querySelector && e.querySelector('img,svg,canvas,picture,[style*="background-image"]'));
  function oTrongRoot(root, tenMap, ct) { const out = []; const seen = new Set();
    for (const e of root.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id]')) { if (e.getAttribute('data-htt-don-tip') || e.getAttribute('data-mtcn-tip')) continue;
      let id = null; for (const a of ['data-id', 'data-item', 'data-item-id']) { const v = e.getAttribute(a); if (v && ct.items.get(v)) { id = v; break; } }
      if (!id) for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { id = tenMap.get(norm(String(v).split(/\n| [-·|] /)[0]).replace(/\s*([x×]\s*\d+|\(\d+\))$/, '')) || null; if (id) break; } }
      if (!id) continue; const o = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? e.parentElement : e; if (o && !seen.has(o)) { seen.add(o); out.push({ o, ids: [id], cach: 'ten' }); } }
    const VM = safe(vanMap, null); if (!VM) return out;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const gia = [];
    while ((n = w.nextNode())) if (/^\s*[\d.,]+\s*(CH|LT|linh thạch)\s*$/i.test(n.data) && n.parentElement) gia.push(n.parentElement);
    for (const g of gia) { let c = g; for (let i = 0; i < 4 && c.parentElement && c.parentElement !== root; i++) { c = c.parentElement; if (coAnh(c)) break; } if (!coAnh(c) || seen.has(c)) continue;
      const anh = [...c.children].find((x) => coAnh(x) && !x.contains(g)) || c; const ids = VM.get(vanCua(anh)) || VM.get(vanCua(c)); if (!ids) { out.push({ o: anh, ids: [], cach: 'van?' , van: vanCua(anh) }); continue; }
      seen.add(c); out.push({ o: anh, ids, cach: 'van' }); }
    return out; }
  /* tm3: theo mã game, màn mua bán là hộp .ui-trade; tab đang chọn là [role=tab][aria-selected=true] ("Đổi"/"Mua" hoặc "Nộp"/"Bán");
     mỗi ô là .ui-item-tile có aria-label = tên món, và React giữ đúng món (props.it) trên ô → lấy id chắc chắn, không cần đoán ảnh */
  const TEN_IDS = { ct: null, m: null };
  const tenIds = (ct) => { if (TEN_IDS.ct === ct && TEN_IDS.m) return TEN_IDS.m; const m = new Map(); for (const it of ct.items.values()) if (it && it.ten) { const k = norm(it.ten); if (!m.has(k)) m.set(k, []); m.get(k).push(it.id); } TEN_IDS.ct = ct; TEN_IDS.m = m; return m; };
  /* tm3 (Huy: mua xong món biến mất mà viền không theo món): React giữ lại ô cũ cho món khác, và con trỏ fiber trên ô có thể là bản CŨ (alternate) → đọc ra món đã mua.
     Giờ xét cả fiber lẫn alternate, chỉ nhận món có tên khớp aria-label hiện tại của ô (React luôn cập nhật thuộc tính này); không khớp thì tra theo tên. */
  function tileId(o, ok) { const t = o.getAttribute('aria-label'); const ct = safe(() => ctxNow().content, null); const nt = t ? norm(t) : null; let duPhong = null;
    for (const k of Object.keys(o)) if (k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')) { for (const f0 of [o[k], o[k] && o[k].alternate]) { let f = f0; for (let i = 0; f && i < 6; i++, f = f.return) { const it = f.memoizedProps && f.memoizedProps.it; if (it && typeof it === 'object' && typeof it.id === 'string') { const ten = safe(() => (ct && ct.items.get(it.id) || it).ten, null); if (!nt || (ten && norm(ten) === nt)) return it.id; if (!duPhong) duPhong = it.id; break; } } } }
    if (!nt || !ct) return duPhong; const L = tenIds(ct).get(nt) || []; const L2 = ok ? L.filter((i) => ok.has(i)) : L; return L2[0] || L[0] || duPhong; }
  function manTrade() { const out = []; for (const d of document.querySelectorAll('.ui-trade')) { if (d.closest('.htt-root,.htt-win,[data-htt-skip]')) continue; const tab = d.querySelector('[role="tab"][aria-selected="true"]');
      const lb = tab ? norm((tab.childNodes[0] && tab.childNodes[0].textContent) || tab.textContent) : ''; const kieu = /^(doi|mua)/.test(lb) ? 'mua' : /^(nop|ban)/.test(lb) ? 'ban' : ''; out.push({ d, kieu, tiles: [...d.querySelectorAll('.ui-item-tile')] }); } return out; }
  const danVien = (o, attr, val, tip) => { o.setAttribute(attr, val); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1'); if (tip && (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip'))) { o.setAttribute('title', tip); o.setAttribute('data-htt-don-tip', '1'); } };
  const MUA = { k: '', base: null, kq: new Map(), q: [], dang: false, ten: null, ct: null, tt: null };
  const muaKhoa = (ctx) => { const nv = ctx.run.nhanVat; const K = C('character/kinh_mach'); const tui = Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0 && safe(() => K.laManh(ctx.content.items.get(id)), false)).sort().join(',');
    return seedKey() + '|' + JSON.stringify([nv.kinhMach.manh, nv.kinhMach.trangThai, nv.kinhMach.mau]) + '|' + tui + '|' + nv.canhGioi + '.' + nv.tieuCanhGioi + '|' + [CFG.kmMuc, CFG.kmNghich, CFG.kmNghichCD, huyChoMa(), CFG.kmThaoMax, huyMaMuc(ctx, boAct(nv), CFG.kmMuc), nv.path, nv.chiSo?.tam_ma, nv.chiSo?.dao_tam, safe(() => huyHuongBo(ctx).khoa, '')].join(','); };
  async function muaGiai(ctx, them) { const nv2 = structuredClone(ctx.run.nhanVat); if (them) nv2.tuiDo[them] = Math.max(1, nv2.tuiDo[them] || 0);
    const M = kmMay({ ...ctx, run: { ...ctx.run, nhanVat: nv2 } }, { kieu: 'nhanh' }); if (!M) return null; const R = await M.giai(M.cheNghich === 'tranh', () => {}, 400); return { R, M }; }
  /* tm3 (Huy, bản b): đánh giá món cửa hàng theo đúng luật gắn của game (itemPlaceError / validPlacements):
     so với cách ĐANG gắn; thử gắn vào chỗ trống, hoặc tháo đúng 1 món rồi gắn (món cùng gốc / khác phẩm thì game bắt thay).
     Món mới chưa lĩnh ngộ: game cho 50% lực lúc đầu → tính cả "bây giờ" lẫn "khi đủ lực". Không gợi ý thì ghi lý do. */
  /* các tổ hợp k chỉ số trong n (theo thứ tự từ điển), cho k từ kMin tới kMax */

  function* toHop(n, kMin, kMax) { for (let k = kMin; k <= Math.min(kMax, n); k++) { const a = Array.from({ length: k }, (_, i) => i); while (true) { yield a.slice(); let i = k - 1; while (i >= 0 && a[i] === n - k + i) i--; if (i < 0) break; a[i]++; for (let j = i + 1; j < k; j++) a[j] = a[j - 1] + 1; } } }

  const thaoMax = () => Math.max(1, Math.min(4, Math.round(Number(CFG.kmThaoMax) || 2)));

  async function muaThu(ctx, id) {
    const M = kmMay(ctx, { kieu: 'nhanh' }); if (!M) return null; const { K, ct, tinh, diem } = M; const nv = ctx.run.nhanVat; const it = ct.items.get(id); const MTT = MT_TEN[M.mt] || M.mt;
    if (!it) return { tot: false, ly: 'không đọc được món' };
    if (M.camMa(id)) return { tot: false, ly: 'đồ ma đạo, đang tắt "Dùng đồ ma đạo"' };
    const cgCan = safe(() => K.canhGioiDungManh(it), null);
    const thu = structuredClone(nv); thu.tuiDo[id] = Math.max(1, thu.tuiDo[id] || 0); const loi0 = safe(() => K.itemPlaceError(thu, it, id, -1), null);
    if ((typeof cgCan === 'number' && (nv.canhGioi || 0) < cgCan) || (loi0 && /cảnh giới/i.test(loi0))) return { tot: false, ly: 'chưa đủ cảnh giới để gắn' + (typeof cgCan === 'number' ? ' (cần ' + realmName(cgCan, 0) + ')' : ''), cg: cgCan };
    if (loi0 && !/đã có trên kinh mạch/i.test(loi0)) return { tot: false, ly: 'game không cho gắn: ' + loi0 };
    /* tm3 (rà soát): cùng chuẩn với build mục tiêu (Huy chọn "lâu dài thuần"): mốc so sánh và cách gắn thử đều tính như mọi món đã đủ lực; con số lúc mới gắn (50% lực) chỉ ghi thêm để biết */

    const nvF = structuredClone(nv); nvF.kinhMach.mastery = {}; const d0 = diem(M.moc || tinh(nvF)); const daNgo = new Set(nv.kinhMach.daLinhNgo || []); const moi = !daNgo.has(id) && !!safe(() => K.namLinhNgo(it) > 0, false);
    const mk = (mas) => { const x = structuredClone(nv); x.tuiDo[id] = Math.max(1, x.tuiDo[id] || 0); x.kinhMach.mastery = mas === 1 ? {} : { ...(x.kinhMach.mastery || {}) }; if (moi && mas !== 1) x.kinhMach.mastery[id] = mas; return x; };
    const sim = mk(1); const sim50 = moi ? mk(0) : null; const base = nv.kinhMach.manh.map((q) => ({ ...q })); const ROT = [0, 1, 2, 3];
    let tot = null, fitted = false, t0 = performance.now();
    const deadline = M.toanLuoi ? t0 + 450 : Infinity;
    const locks = M.toanLuoi ? safe(nvKhoaTay, new Set()) : new Set();
    for (const q of base) sim.tuiDo[q.item] = Math.max(1, sim.tuiDo[q.item] || 0);
    async function nhuong() {
      await new Promise(resolve => setTimeout(resolve, 0));
      t0 = performance.now();
    }
    async function choTot(rid) {
      let top = null;
      for (const p of safe(() => K.validPlacements(sim, ct, rid, ROT), []) || []) {
        if (performance.now() >= deadline) break;
        if (M.toanLuoi && performance.now() - t0 > 12) await nhuong();
        sim.kinhMach.manh.push(p);
        const km = tinh(sim);
        sim.kinhMach.manh.pop();
        if (!km?.manh.at(-1)?.thong || M.toanLuoi && (km.manh.some(m => !m.thong) ||
            M.cheNghich === 'tranh' && km.diemNghich > 0)) continue;
        const score = diem(km);
        if (!top || score > top.s) top = {p, s:score};
      }
      return top;
    }
    async function thuBo(indices) {
      if (indices.some(i => locks.has(base[i].item))) return;
      sim.kinhMach.manh = base.filter((_, i) => !indices.includes(i));
      const top = await choTot(id);
      if (!top) return;
      fitted = true;
      sim.kinhMach.manh.push(top.p);
      let score = top.s;
      for (const i of indices) {
        const back = await choTot(base[i].item);
        if (back && back.s > score + 1e-9) {
          sim.kinhMach.manh.push(back.p);
          score = back.s;
        }
      }
      const km = tinh(sim);
      if ((!tot || score > tot.s) && (!M.combat || M.honHan(km, M.moc))) {
        tot = {s:score, cfg:sim.kinhMach.manh.map(q => ({...q})), ng:km?.diemNghich || 0};
      }
    }
    for (let i = -1; i < base.length && performance.now() < deadline; i++) {
      if (performance.now() - t0 > 30) await nhuong();
      await thuBo(i < 0 ? [] : [i]);
    }
    const max = thaoMax();
    const until = Math.min(deadline, performance.now() + Math.min(1200, 400 * (max - 1)));
    const contribution = [];
    for (let i = 0; i < base.length && max > 1 && performance.now() < until; i++) {
      if (locks.has(base[i].item)) continue;
      if (M.toanLuoi && performance.now() - t0 > 12) await nhuong();
      sim.kinhMach.manh = base.filter((_, j) => j !== i);
      contribution.push({i, value:diem(tinh(sim))});
    }
    contribution.sort((a, b) => b.value - a.value);
    for (const ids of toHop(contribution.length, 2, max)) {
      if (performance.now() >= until) break;
      if (performance.now() - t0 > 30) await nhuong();
      await thuBo(ids.map(i => contribution[i].i));
    }
    if (!tot && fitted) return { tot: false, ly: 'Chưa tìm được cách gắn món này giúp bộ Chiến đấu tốt hơn.' };
    if (!tot) return { tot: false, ly: loi0 && /đã có trên kinh mạch/i.test(loi0) ? 'đã gắn một bản khác của món này, mà thay vào thì không lọt ô' : 'không đặt vừa: hình món không lọt vào ô kinh mạch đã thông, kể cả khi tháo tới ' + thaoMax() + ' món' };
    const cauHinh = tot.cfg; sim.kinhMach.manh = cauHinh.map((q) => ({ ...q })); const kmFull = tinh(sim);
    let dNow = tot.s, kmNow = kmFull; if (sim50) { sim50.kinhMach.manh = cauHinh.map((q) => ({ ...q })); kmNow = tinh(sim50); dNow = diem(kmNow); }
    const den = Math.max(1, Math.abs(d0)); const gNow = (dNow - diem(tinh(nv))) / den, gFull = (tot.s - d0) / den;
    const A0 = M.cs(tinh(nvF) || {}), B1 = M.cs(kmFull || {}); const ds = Object.keys(B1).map((k2) => [k2, (B1[k2] || 0) - (A0[k2] || 0)]).filter(([, d]) => Math.abs(d) >= 0.05).sort((p2, q2) => Math.abs(q2[1]) / (Math.abs(A0[q2[0]]) + 1) - Math.abs(p2[1]) / (Math.abs(A0[p2[0]]) + 1)).slice(0, 3).map(([k2, d]) => k2.toLowerCase() + ' ' + (d >= 0 ? '+' : '') + num(d, 1) + (M.DV[k2] || ''));
    const conGan = new Set(tot.cfg.map((q) => q.item)); const thay = [...new Set(base.map((q) => q.item).filter((x) => !conGan.has(x)))].map((x) => itemName(ctx, x)); const ng0 = (tinh(nv) || {}).diemNghich || 0;
    const r0 = { gain: gNow, full: gFull, ds, thay, mt: MTT, moi, nghich: tot.ng > ng0, cfg: cauHinh.map((q) => ({ ...q })) };
    if (gFull > 1e-6) return { ...r0, tot: true };   /* xét theo lúc đủ lực, như build; không bỏ cải thiện chỉ vì nhỏ */
    return { ...r0, tot: false, ly: 'không mạnh hơn cho mục tiêu ' + MTT + ' (' + (gFull >= 0 ? '+' : '') + Math.round(gFull * 1000) / 10 + '%' + (moi ? ' kể cả khi đủ lực' : '') + ')' + (tot.ng > ng0 ? '; còn gây nghịch kinh mạch' : '') + (ds.length ? ' · ' + ds.join(', ') : '') };
  }
  /* tm3 (Huy): combo = xếp kinh mạch lý tưởng với túi giả gồm đồ đang có + các món cửa hàng (tối đa 16 món đáng xét, tính khi đủ lực),
     rồi suy ra nên mua món nào, thứ tự theo phần đóng góp trên mỗi CH / linh thạch. Chạy nền, tối đa ~5 giây, sau khi tính xong từng món lẻ. */
  /* theo mã game (encounter/shop/view.offerView): món bị khóa có lockedReason; lockCode 'short_funds' (thiếu tiền) và 'bag_full' (túi đầy) vẫn coi là mua được.
     Còn lại (cần Chân truyền, cấp bậc, hết hàng, đồ giả…) thì loại khỏi đánh giá. */
  const chanMua = (of) => !!(of && of.lockedReason && of.lockCode !== 'short_funds' && of.lockCode !== 'bag_full');
  const comboKhoa = () => MUA.k + '|' + ((MUA.sv && MUA.sv.offers) || []).map((o) => o.itemId).sort().join(',');
  /* tm3 (Huy, chống vòng lặp mua): chốt một BUILD MỤC TIÊU (CFG.kmBuild: cách gắn lý tưởng + danh sách món cần mua), lưu theo kiếp / cảnh giới / mục tiêu.
     Mỗi lần tính lại, túi giả gồm đồ đang có + món cửa hàng này + món còn thiếu của build (kể cả ở cửa hàng khác). Build mục tiêu tự đổi khi tìm được build có điểm cao hơn build hiện tại.
     Mọi gợi ý chỉ hướng về build: món không nằm trong build thì không viền, kể cả khi lẻ nó mạnh hơn. Lên đại cảnh giới / đổi mục tiêu thì lập build mới. */
  /* tm3: nhớ hàng mua được ở mọi cửa hàng đã mở trong kiếp này (CFG.kmShops), để build mục tiêu xét cả món ở nơi khác */
  /* tm3 (Huy: không tính gánh hàng rong): tiệm dạng sự kiện ngẫu nhiên (mã ev.*, biến cố, treo thưởng, không phải tiện ích cố định của nơi) không đến theo ý được → bỏ khỏi dự đoán, nhớ tiệm, build */
  const shopNgauNhien = (u) => !u || /hang_rong|dau_gia|du_dan_su/.test(String(u.id || '')) || !!(u.limits && u.limits.hoi_chieu_nam) || !!u.bien_co || !!u.treo_thuong;   /* mọi tiệm đều mã ev.*; tiệm sự kiện = có hồi chiêu (gánh hàng rong, chợ âm, chợ đêm…), đấu giá, đan sư rong */
  function shopNho(sv) { if (!sv || !sv.offers) return; { const c0 = ctxNow(); const u0 = safe(() => c0.content.encounters.get(sv.encounterId), null); if (/hang_rong|dau_gia|du_dan_su/.test(String(sv.encounterId || '')) || (u0 && shopNgauNhien(u0))) return; } const sk = seedKey(); if (!CFG.kmShops || CFG.kmShops.seed !== sk) CFG.kmShops = { seed: sk, ds: {} };
    const key = String(sv.place || '') + '|' + String(sv.title || ''); const of = {}; for (const o of sv.offers) if (!chanMua(o) && o.itemId) of[o.itemId] = o.unitPrice || 0;
    const cu = CFG.kmShops.ds[key]; const r0 = runNow(); const moi = { ten: (sv.title || 'Cửa hàng') + (sv.place && sv.place !== sv.title ? ' · ' + sv.place : ''), dv: sv.currency === 'cong_hien' ? 'CH' : 'linh thạch', of, slot: safe(() => (r0.active && r0.active.slot) || r0.viTri, null), nam: safe(() => Math.floor(r0.nam), null) };
    if (cu && JSON.stringify(cu.of) === JSON.stringify(of) && cu.slot) return; CFG.kmShops.ds[key] = moi; const ks = Object.keys(CFG.kmShops.ds); if (ks.length > 8) delete CFG.kmShops.ds[ks[0]]; saveCfg(); }
  /* tm3 (Huy: hàng ở tiệm chưa mở): theo mã game (encounter/shop/market.shelfStock), kệ mỗi tiệm sinh tất định từ seed kiếp | nơi | mã tiệm | năm (đổi mỗi năm).
     Mod tính kệ của mọi tiệm ở các nơi đã đi qua (run.noiChon), tiệm nào có ở nơi nào theo encounter/director.matchesPlace. Chỉ đúng trong năm hiện tại; giá là ước (giá gốc món × hệ số kệ),
     điều kiện khóa (Chân truyền, cấp bậc…) chưa biết tới khi vào tiệm. Không gồm Tàng Kinh Các / bảo khố tông môn (đi đường riêng). Tắt bằng CFG.kmDuDoan. Dò: __HTT_KE(). */
  const KE = { k: '', ds: [], loi: '', mm: new Map() };
  /* 8.9.2 (Huy: học cách đọc nguồn món của Mèo 4.32): (1) tiệm ở mỗi nơi = placeActivities của game (bỏ việc đang bị khóa), hàng cố định phải qua coHangBayAt + checkCondition (món bị điều kiện chặn thì KHÔNG tính là mua được);
     (4) keDuDoan(ctx, dy) tính kệ của năm hiện tại + dy (shelfStock với run.nam = năm + dy + 0,01, như Mèo). Ghi công: ý tưởng đọc nguồn từ Hỗ Trợ Tân Thủ của Mèo Lão Tổ, viết lại theo cách của V8. */
  function keDuDoan(ctx, dy, fresh = false) { dy = dy | 0; if (!ctx) return []; const r = ctx.run; const nv0 = r.nhanVat || {}; const k = seedKey() + '|' + Math.floor(r.nam || 0) + '|' + dy + '|' + Object.keys(r.noiChon || {}).length + '|' + ((r.daKhamPha || []).length) + '|' + (nv0.canhGioi || 0) + '|' + ((r.tongMon && r.tongMon.capBac) || 0) + '|' + JSON.stringify(CFG.kmGiaHs || {}); if (dy === 0 && KE.k === '') KE.mm.delete(0); const hit = KE.mm.get(dy); if (!fresh && hit && hit.k === k) return hit.ds;
    const kN = khoHam('encounter/shop/market', 'shelfStock'), Gl = khoHam('encounter/director', 'matchesPlace'), laKho = khoHam('encounter/shop/policy', 'isSectTreasury'), PA = khoHam('encounter/director', 'placeActivities'), CoH = khoHam('encounter/encounter', 'coHangBayAt'), CK = khoHam('kernel/conditions', 'checkCondition'); const cK = dy ? { ...ctx, run: { ...ctx.run, nam: Math.floor(r.nam || 0) + dy + 0.01 } } : ctx;
    const ds = []; KE.loi = !kN ? 'thiếu hàm shelfStock' : !Gl && !PA ? 'thiếu hàm matchesPlace / placeActivities' : '';
    if (kN && (Gl || PA)) { const shops = [...ctx.content.encounters.values()].filter((u) => u && u.kind === 'cua_hang' && !shopNgauNhien(u) && ((Array.isArray(u.ke_hang) && u.ke_hang.length) || (u.choices || []).some((c) => (c.effects || []).some((ef) => ef && ef.mua))) && !u.an && !u.mat_bi && !/tang_kinh|bao_kho|kho_tong|tong_mon/.test(String(u.id || '')) && !u.tong_mon);   /* tm3-2030: không gọi isSectTreasury nữa (game tự ghi lỗi 'flags' kể cả khi mod bắt lỗi) */   /* tm3-1915: lỗi 'flags' c=42 đến từ đây (safe ghi sổ lỗi) */
      for (const slot of [...new Set([...Object.keys(r.noiChon || {}), ...(Array.isArray(r.daKhamPha) ? r.daKhamPha : [])])].filter((sl) => safe(() => ctx.world.hasSlot(sl), true)).slice(0, 400)) { const hoat = PA ? safe(() => (PA(ctx, slot) || []).filter((x) => x && x.id), null) : null; const khoaSet = hoat ? new Set(hoat.filter((x) => x.lockedReason).map((x) => x.id)) : null; const coMat = hoat && !Gl ? new Set(hoat.filter((x) => !x.lockedReason).map((x) => x.id)) : null;   /* Gl (matchesPlace) vẫn là nguồn chính vì đã đo khớp 100%; placeActivities chỉ để LOẠI tiệm game đang khóa */ for (const u of shops) {   /* 8.9.0 (Huy: tự tìm món không cần mở tiệm): quét cả mọi nơi đã khám phá (run.daKhamPha), không chỉ run.noiChon (khởi tạo rỗng, chỉ có nơi có trạng thái riêng) */
         let hop = false; try { hop = coMat ? coMat.has(u.id) : !!Gl(ctx, u, slot); if (hop && khoaSet && khoaSet.has(u.id)) hop = false; } catch (e) { hop = false; } if (!hop) continue;   /* test 13:27: vài tiệm làm matchesPlace ném lỗi (thiếu flags) → bỏ qua lặng lẽ, không ghi log */
        let ke = null; try { ke = kN(cK, u.id, slot); } catch (e) { ke = null; } ke = Array.isArray(ke) ? ke.slice() : [];
        /* test 13:27: kệ dự đoán khớp 100%, nhưng thiếu hàng cố định của tiệm (choices có hiệu ứng mua, như game shopItemsAt) */
        const coDinh = new Set(ke.map((x) => x.itemId)); for (const [ci, c] of (u.choices || []).entries()) { if (CoH && !safe(() => CoH(ctx, c, ci, u.id, slot), true)) continue; if (CK && c.requires && !safe(() => CK(c.requires, ctx), true)) continue; for (const ef of c.effects || []) { const mu = ef && ef.mua; const id = typeof mu === 'string' ? mu : mu && typeof mu === 'object' ? mu.id : null; if (typeof id === 'string' && ctx.content.items.has(id) && !coDinh.has(id)) { coDinh.add(id); ke.push({ itemId: id, priceFactor: (mu && typeof mu === 'object' && mu.giam) || 1, coDinh: true }); } } }
        if (!ke.length) continue;
        ds.push({ slot, shop: u.id, ten: (safe(() => String(u.ten || '').replace(/\{[^}]*\}/g, '').trim(), '') || 'Tiệm') + ' · ' + placeName(ctx, slot), nam: Math.floor(r.nam || 0) + dy, mon: ke.map((x) => { const goc = (Number(ctx.content.items.get(x.itemId)?.gia) || 0) * (Number(x.priceFactor) || 1); const HS = CFG.kmGiaHs || {}; const thay = (CFG.kmGiaThay || {})[x.itemId]; return { id: x.itemId, goc, pf: Number(x.priceFactor) || 1, thay: !!(thay && thay.seed === seedKey()), gia: thay && thay.seed === seedKey() ? thay.gia : Math.round(goc * (Number(HS[u.id]) || Number(HS._) || 1)) }; })   /* tm3-1930: đã thấy giá thật của món ở tiệm nào thì dùng giá đó */ }); } } }   /* tm3-1915: giá ước × hệ số học từ giá thật (CFG.kmGiaHs theo tiệm, _ = trung bình) */
    KE.mm.set(dy, { k, ds }); if (KE.mm.size > 12) KE.mm.delete(KE.mm.keys().next().value); if (dy === 0) { KE.k = k; KE.ds = ds; } return ds; }
  /* tm3 (Huy: chỉ dự đoán trong phạm vi đến mua được): bỏ tiệm bị chặn đường (travelBlockReason) và tiệm xa hơn hạn đi.
     Hạn mặc định = phần còn lại của năm (kệ đổi khi sang năm mới, đến muộn thì hàng đã khác); CFG.kmDuDoanXa > 0 thì dùng số năm đó (tối đa vẫn là hết năm). */
  const keHan = (ctx) => { const con = Math.max(0, Math.floor(ctx.run.nam) + 1 - ctx.run.nam); const x = Number(CFG.kmDuDoanXa) || 0; return x > 0 ? Math.min(x, con) : con; };
  function keToi(ctx) { if (!ctx) return []; const han = keHan(ctx); const out = [];
    for (const x of safe(() => keDuDoan(ctx), []) || []) { const y = x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot); if (y === null || y === undefined || y > han) continue; if (x.slot !== ctx.run.viTri && safe(() => G().travelBlockReason(x.slot), null)) continue; out.push({ ...x, y }); }
    return out; }
  /* tm3 (Huy: "ở cửa hàng khác thì sao biết đường đi"): nơi mua tốt nhất của 1 món = tiệm đã thấy (CFG.kmShops) hoặc tiệm dự đoán; ưu tiên đến kịp trong năm, rồi gần nhất.
     Trả { ten, slot, y (năm đường), gia, dv, loai 'thay'|'du', nam, kip } hoặc null (không còn thấy ở đâu). */
  /* 8.9.0 (Huy: "tính cả đấu giá, chỉ khi không tới lấy kịp thì mới tìm món thay thế"): lô đấu giá cũng là NGUỒN MUA của build mục tiêu / build mẫu.
     Danh mục = hàm thuần của (seed kiếp, nơi, kỳ) như game (encounter/auction.buildAuction, kỳ = periodKey), nên đoán trước được không cần vào sàn. Kỳ đã mở và đã có phiên
     lưu (run.noiChon[nơi].auctionHouse | dauGia, cùng khóa kỳ) thì bỏ lô đã có kết quả. Nơi chỉ tính khi đã khám phá (visible). Đại hội đấu giá (thế cục) chỉ tính khi đã biết.
     Đấu giá KHÔNG chắc thắng (đối thủ trả tới trần của họ): giá ước = trần đối thủ cao nhất, nên chỉ là nguồn DỰ PHÒNG: nguonMon chỉ dùng khi không có tiệm nào tới kịp.
     Kịp = tới nơi (chờ tới đầu kỳ nếu kỳ chưa mở) trước khi hết kỳ và trong CFG.kmDGHan năm (mặc định 3). Tắt: CFG.kmDauGia = false. Dò: __HTT_DG(). */
  const DG = { k: '', ds: [], loi: '', ms: 0 };
  const dgHan = () => (Number(CFG.kmDGHan) > 0 ? Number(CFG.kmDGHan) : 3);
  function dgDuDoan(ctx, fresh = false) { if (!ctx || CFG.kmDauGia === false) return []; const r = ctx.run; const han = dgHan();
    const k = seedKey() + '|' + Math.floor(r.nam || 0) + '|' + ((r.daKhamPha || []).length) + '|' + han + '|' + Object.keys(r.noiChon || {}).length + '|' + (CFG.heLo ? 1 : 0) + '|' + ((r.theGioi && r.theGioi.dangDien || []).length); if (!fresh && DG.k === k) return DG.ds;
    const t0 = Date.now(); const A = C('encounter/auction'); DG.loi = !A || !A.buildAuction || !A.periodKey ? 'thiếu hàm encounter/auction' : ''; const ds = [];
    if (!DG.loi) { const jobs = [];
      for (const p of safe(() => auctionPlaces(ctx), []) || []) { if (!visible(ctx, p.slot)) continue; const e = ctx.content.encounters.get(p.enc); if (!e) continue;
        const k0 = safe(() => A.periodKey(ctx, e, { slot: p.slot }), null); if (typeof k0 !== 'number' || !(p.cyc > 0)) continue;
        for (let kk = k0; kk <= r.nam + han; kk += p.cyc) jobs.push({ slot: p.slot, enc: p.enc, key: kk, tu: kk, den: kk + p.cyc, kind: 'dau_gia', truong: e.dau_gia && e.dau_gia.chu_ky_nam ? 'auctionHouse' : 'dauGia' }); }
      for (const g of safe(() => grandKeys(ctx), []) || []) if ((g.biet || CFG.heLo) && g.enc) jobs.push({ slot: g.slot, enc: g.enc, key: g.key, tu: g.nam, den: typeof g.den === 'number' ? g.den : g.nam + 1, kind: 'dai_hoi', truong: 'dauGia' });
      for (const j of jobs) { const e = ctx.content.encounters.get(j.enc); if (!e || j.den <= r.nam) continue;
        const luu = safe(() => r.noiChon && r.noiChon[j.slot] && r.noiChon[j.slot][j.truong], null); let lots = null;
        if (luu && luu.key === j.key && Array.isArray(luu.lots)) lots = luu.lots.filter((l) => l && !l.result); else { const b = safe(() => A.buildAuction(ctx, e, { slot: j.slot }, j.key), null); lots = b && Array.isArray(b.lots) ? b.lots : null; }   /* đã đo trong game 0.3.3 (Hắc Huyễn Thành, kỳ 1731): dựng bằng ctx THẬT cho đúng 8/8 lô + trần đối thủ như phiên thật; dựng với npc rỗng + factionLive trung tính như Mèo 4.32 thì khởi điểm đúng nhưng trần đối thủ SAI ở 5/7 lô → không dùng */
        if (!lots || !lots.length) continue;
        ds.push({ ...j, ten: (j.kind === 'dai_hoi' ? 'Đại hội đấu giá' : 'Đấu giá') + ' · ' + placeName(ctx, j.slot), mon: lots.map((l) => ({ id: l.itemId, bd: Number(l.start) || 0, tran: Math.max(0, ...(Array.isArray(l.rivals) ? l.rivals : []).map((x) => Number(x && x.cap) || 0)), nd: (Array.isArray(l.rivals) ? l.rivals : []).length })) }); } }
    DG.k = k; DG.ds = ds; DG.ms = Date.now() - t0; return ds; }
  function dgNguon(ctx, id) { if (!ctx || CFG.kmDauGia === false) return []; const r = ctx.run; const han = dgHan(); const L = [];
    for (const x of safe(() => dgDuDoan(ctx), []) || []) for (const m of x.mon) if (m.id === id) { const y = x.slot === r.viTri ? 0 : travelY(ctx, x.slot); if (y === null || y === undefined) continue; if (x.slot !== r.viTri && safe(() => G().travelBlockReason(x.slot), null)) continue;
      const cho = Math.max(0, x.tu - r.nam); const toi = Math.max(y, cho); const con = x.den - r.nam; if (!(toi < con - 1e-6) || toi > han) continue;
      const gia = m.nd > 0 && m.tran > 0 ? Math.max(m.bd, m.tran) : m.bd; L.push({ ten: x.ten, slot: x.slot, y: toi, gia, dv: 'linh thạch (ước)', loai: 'dg', nam: x.tu, kip: true, dg: { bd: m.bd, tran: m.tran, nd: m.nd, tu: x.tu, den: x.den, cho: cho > y, con } }); }
    return L.sort((a1, b1) => (a1.y - b1.y) || (a1.gia - b1.gia)); }
  const dgIds = (ctx) => CFG.kmDauGia === false ? [] : [...new Set(safe(() => dgDuDoan(ctx), []).flatMap((x) => x.mon.map((m) => m.id)))].filter((id) => dgNguon(ctx, id).length > 0);
  /* 8.9.0 (Huy: "món trong tông theo tông của nhân vật, chưa vào tông thì không xét"): bảo khố / Tàng Kinh Các CỦA TÔNG MÌNH, đọc bằng đúng hàm của game (progress/tong_mon.hangTong,
     kệ tông là hàm thuần của nội dung + tông, gồm giá cống hiến + bậc cần có). Chưa vào tông thì hàm trả rỗng → không có nguồn. Chỉ tính là TỚI KỊP khi bậc hiện tại đủ bậc cần có
     và đường tới sơn môn trong hạn; bậc chưa đủ thì không dùng làm nguồn (không hứa món chưa đổi được). Dò: __HTT_TONG(). */
  const TG = { k: '', ds: [] };
  function tongKe(ctx) { if (!ctx) return []; const r = ctx.run; const tm = r.tongMon; if (!tm || !tm.slot) return []; const nv = r.nhanVat || {};
    const k = seedKey() + '|' + Math.floor(r.nam || 0) + '|' + tm.slot + '|' + (tm.capBac || 0) + '|' + Object.keys(nv.tuiDo || {}).length; if (TG.k === k) return TG.ds;
    const f = khoHam('progress/tong_mon', 'hangTong'); const ds = [];
    if (f) for (const loai of ['cong_phap', 'phap_khi']) { let L = []; try { L = f(ctx, loai) || []; } catch (e) { L = []; } for (const x of L) if (x && x.id) ds.push({ id: x.id, gia: Number(x.gia) || 0, capBac: Number(x.capBac) || 0, loai }); }
    /* 8.9.2 (Mèo 4.32 bkDoi): món đổi bằng cống hiến ở sự kiện ev.bao_kho (đan, vật liệu… ngoài công pháp / pháp khí): effects.doi {id, gia} + requires.cap_bac. Chỉ tông của nhân vật (hàm này rỗng khi chưa vào tông). */
    const gd = khoHam('progress/tong_mon', 'giaDoi'); const ebk = safe(() => ctx.content.encounters.get('ev.bao_kho'), null);
    for (const c of (ebk && ebk.choices) || []) for (const ef of c.effects || []) { const d = ef && ef.doi; if (d && typeof d.id === 'string' && ctx.content.items.has(d.id) && !ds.some((z) => z.id === d.id)) { const gia = safe(() => (gd ? Number(gd(ctx, d.id, d.gia)) : Number(d.gia)) || 0, 0); ds.push({ id: d.id, gia, capBac: Number(String((c.requires || {}).cap_bac || '0').replace(/[^\d]/g, '')) || 0, loai: 'bao_kho' }); } }
    TG.k = k; TG.ds = ds; return ds; }
  function tongNguon(ctx, id) { const r = ctx && ctx.run; const tm = r && r.tongMon; if (!tm || !tm.slot) return null; const x = tongKe(ctx).find((z) => z.id === id); if (!x) return null;
    const y = tm.slot === r.viTri ? 0 : travelY(ctx, tm.slot); if (y === null || y === undefined) return null; const du = (tm.capBac || 0) >= x.capBac;
    return { ten: 'Bảo khố tông mình · ' + placeName(ctx, tm.slot), slot: tm.slot, y, gia: x.gia, dv: 'CH', loai: 'tong', nam: Math.floor(r.nam), kip: du && y <= Math.max(keHan(ctx), dgHan()), tong: { can: x.capBac, co: tm.capBac || 0, du, kind: x.loai } }; }
  /* 8.9.2 (Mèo 4.32 vsLay, viết lại): giá và lý do khóa THẬT của một món ở một tiệm, bằng viewShop của game với run giả (đứng ở tiệm, đúng lúc tới nơi): offers có unitPrice, currency, lockedReason, lockCode,
     fake (hàng giả), treasure (kho báu ngẫu nhiên). Khóa vì thiếu tiền / đầy túi KHÔNG tính là khóa cứng. Không đọc được (thiếu hàm / lỗi) → trả null, nguồn giữ giá ước. Dò: __HTT_GIATHAT(). */
  const GT = { m: new Map() };
  function giaThatMap(ctx, shop, slot, T, fresh = false) { const V = khoHam('encounter/shop/view', 'viewShop'); if (!V) return null; const key = seedKey() + '|' + slot + '|' + shop + '|' + Math.floor(T * 12) + '|' + ((ctx.run.nhanVat || {}).canhGioi || 0); if (!fresh && GT.m.has(key)) return GT.m.get(key);
    const run = ctx.run; const runA = { ...run, nam: T, viTri: slot, active: { id: shop, slot, vars: {}, nodeFlags: {} } }; let v = null; try { v = V({ ...ctx, run: runA, noi: slot, enc: runA.active, readCache: new Map() }); } catch (e) { v = null; }
    let m = null; if (v && Array.isArray(v.offers)) { m = new Map(); for (const o of v.offers) if (o && o.itemId && !o.treasure && !m.has(o.itemId)) m.set(o.itemId, { gia: Number(o.unitPrice) || 0, tien: o.currency, khoa: o.lockedReason ? String(typeof o.lockedReason === 'string' ? o.lockedReason : (o.lockedReason.text || o.lockedReason.msg || '')) : '', code: o.lockCode || '', fake: !!o.fake }); }
    GT.m.set(key, m); if (GT.m.size > 3000) GT.m.clear(); return m; }
  function giaThat(ctx, c, id) { if (CFG.kmGiaThat === false || !c || (c.loai !== 'du' && c.loai !== 'sau') || !c.shop) return null; const r = ctx.run; const T = c.loai === 'sau' ? c.nam + 0.01 : Math.min(r.nam + (c.y || 0), Math.floor(r.nam) + 0.99);
    const m = giaThatMap(ctx, c.shop, c.slot, T); if (!m) return null; const o = m.get(id); if (!o) return null; if (o.fake) return 'bo'; if (o.khoa && o.code && !/short_funds|bag_full/.test(o.code)) return 'bo';
    return { gia: o.gia, dv: o.tien === 'cong_hien' ? 'CH' : 'linh thạch' }; }
  /* 8.9.2 (Mèo 4.32 buildKeSau, rút gọn): nhìn xa — kệ của các năm tới (đến CFG.kmDGHan năm, mặc định 3; Mèo mặc định 20), tính từng năm trong nền (không giật), xong thì làm mới build. Món chỉ có ở kệ năm sau → nguồn 'sau': chờ tới năm đó rồi mới tới tiệm. */
  const KS = { k: '', busy: false, ready: new Set() };
  function keSauChay(ctx) { const N = dgHan(); if (!ctx || !(N > 0) || CFG.kmDuDoan === false) return; const r = ctx.run; const key = seedKey() + '|' + Math.floor(r.nam) + '|' + ((r.daKhamPha || []).length) + '|' + N + '|' + ((r.nhanVat || {}).canhGioi || 0) + '|' + ((r.tongMon && r.tongMon.capBac) || 0); if (KS.k === key) return; KS.k = key; KS.ready = new Set(); KS.busy = true; let dy = 1;
    const buoc = () => { const c = ctxNow(); if (!c || KS.k !== key) { KS.busy = false; return; } safe(() => keDuDoan(c, dy)); KS.ready.add(dy); dy++; if (dy <= N) ranh(buoc, 800); else { KS.busy = false; safe(() => { MUA.combo = null; KM_TD.bk = ''; DATA_VER++; }); } }; ranh(buoc, 800); }
  function keSauNguon(ctx, id) { const r = ctx.run; const N = dgHan(); const L = []; for (const dy of KS.ready) { if (dy > N) continue; for (const x of safe(() => keDuDoan(ctx, dy), []) || []) for (const m of x.mon) if (m.id === id) {
      const y = x.slot === r.viTri ? 0 : travelY(ctx, x.slot); if (y === null || y === undefined) continue; if (x.slot !== r.viTri && safe(() => G().travelBlockReason(x.slot), null)) continue; const cho = Math.max(0, x.nam - r.nam); const toi = Math.max(y, cho);
      if (!(toi < x.nam + 1 - r.nam - 1e-6) || toi > N) continue; L.push({ ten: x.ten, slot: x.slot, shop: x.shop, y: toi, gia: m.gia, dv: 'linh thạch (ước)', loai: 'sau', nam: x.nam, kip: true, sau: { cho: cho > y } }); } }
    return L.sort((a1, b1) => (a1.nam - b1.nam) || (a1.y - b1.y) || (a1.gia - b1.gia)); }
  // Chỉ tra khi mở. Không dùng danh sách tham khảo này để đổi nguồn ưu tiên của nguonMon.
  function huyTraNguon(ctx, id) {
    const r = ctx.run, nam = Math.floor(r.nam), rows = [];
    const tien = (g, dv) => Number.isFinite(g) ? num(g) + ' ' + (dv || 'linh thạch') : 'chưa rõ giá';
    const di = slot => !slot ? null : slot === r.viTri ? 0 : safe(() => travelY(ctx, slot), null);
    function them(slot, label, ten, gia, lyDo, den) {
      const y = di(slot);
      const chan = slot && slot !== r.viTri && safe(() => G().travelBlockReason(slot), null);
      const loi = [lyDo, chan ? 'đường bị chặn' : '', Number.isFinite(y) && r.nam + y >= den ? 'không đến kịp' : ''].filter(Boolean);
      rows.push([label, ten, gia, y === 0 ? 'ở đây' : Number.isFinite(y) ? 'đi ~' + yrs(y) : 'chưa rõ đường', loi.length ? 'chưa đủ điều kiện: ' + loi.join(', ') : Number.isFinite(den) && Number.isFinite(y) ? 'kịp theo đường hiện tại' : ''].filter(Boolean).join(' · '));
    }
    const sv = safe(() => G().shopView(), null);
    for (const o of sv?.offers || []) if (o.itemId === id)
      them(r.viTri, 'Đã thấy · đang mở', sv.title || 'Tiệm hiện tại', tien(o.unitPrice, (o.currency || sv.currency) === 'cong_hien' ? 'CH' : 'linh thạch'),
        o.fake ? 'hàng giả' : o.lockedReason || o.lockCode ? String(o.lockCode || o.lockedReason?.text || o.lockedReason) : '');
    const nho = CFG.kmShops;
    for (const x of Object.values(nho && nho.seed === seedKey() && nho.ds || {})) if (x.of?.[id] !== undefined)
      them(x.slot, 'Đã thấy năm ' + (x.nam ?? '?') + ' · chưa rõ tồn kho', x.ten, tien(x.of[id], x.dv), x.nam === nam && daHet(ctx, x, id) ? 'đã ghi nhận hết ở nơi này' : '');
    if (CFG.kmDuDoan !== false) {
      safe(() => keSauChay(ctx));
      for (const dy of [0, ...KS.ready]) {
        if (dy > dgHan()) continue;
        for (const x of safe(() => keDuDoan(ctx, dy, true), []) || []) for (const m of x.mon) if (m.id === id) {
          const t = Math.max(x.nam + 0.01, r.nam + (di(x.slot) || 0));
          const map = CFG.kmGiaThat !== false && t < x.nam + 1 ? safe(() => giaThatMap(ctx, x.shop, x.slot, t, true), null) : null;
          const o = map?.get(id);
          const lyDo = !dy && daHet(ctx, x, id) ? 'đã ghi nhận hết ở nơi này' : map && !o ? 'không thấy trên kệ mô phỏng' : o?.fake ? 'hàng giả' : o?.khoa || o?.code;
          them(x.slot, 'Dự đoán năm ' + x.nam, x.ten, '~' + tien(o ? o.gia : m.gia, o?.tien === 'cong_hien' ? 'CH' : 'linh thạch'), lyDo, x.nam + 1);
        }
      }
    }
    const tm = r.tongMon;
    if (tm?.slot) for (const x of safe(() => tongKe(ctx), []) || []) if (x.id === id)
      them(tm.slot, 'Kệ tông mình', placeName(ctx, tm.slot), tien(x.gia, 'CH'), (tm.capBac || 0) < x.capBac ? 'cần bậc ' + (MAU_BAC[x.capBac] || x.capBac) : '');
    if (CFG.kmDauGia !== false) for (const x of safe(() => dgDuDoan(ctx, true), []) || []) for (const m of x.mon) if (m.id === id)
      them(x.slot, 'Dự đoán · ' + (x.tu > r.nam ? 'mở sau ~' + yrs(x.tu - r.nam) : 'trong kỳ') + ' · còn ' + yrs(x.den - r.nam), x.ten,
        'khởi điểm ' + tien(m.bd) + (m.nd ? ' · ngân sách ước ~' + tien(Math.max(m.bd, m.tran)) + ' (theo đối thủ)' : ' · chưa có giá ước') + ' · không chắc thắng', '', x.den);
    return rows;
  }
  const HUY_NGUON_BO = { scope: '', nodes: new Map() };
  function huyNguonScope(ctx) {
    const r = ctx?.run;
    return r ? JSON.stringify([seedKey(), r.nam, r.viTri, r.active?.id, r.active?.slot,
      r.nhanVat?.canhGioi, r.tongMon?.slot, r.tongMon?.capBac, CFG.heLo, CFG.kmDuDoan, CFG.kmDauGia, dgHan()]) : '';
  }
  function huyMoNguon(id, group = 'build') {
    const key = group + '|' + id;
    const scope = huyNguonScope(ctxNow());
    if (scope !== HUY_NGUON_BO.scope || HUY_NGUON_BO.nodes.size >= 64) {
      HUY_NGUON_BO.scope = scope;
      HUY_NGUON_BO.nodes.clear();
    }
    if (HUY_NGUON_BO.nodes.has(key)) return HUY_NGUON_BO.nodes.get(key);
    const d = el('details', 'margin:3px 0 5px 14px;' + F(12));
    const ds = el('div', 'display:grid;gap:5px');
    d.append(el('summary', 'cursor:pointer', 'Tra tất cả nguồn'), ds);
    d.ontoggle = () => {
      if (!d.open) return;
      const c = ctxNow();
      const rows = c?.run && huyNguonScope(c) === scope ? safe(() => huyTraNguon(c, id), null) : null;
      ds.replaceChildren(el('div', S.sub, 'Chỉ gồm dữ liệu đã biết và các kỳ đã tính theo cài đặt. Giá và tồn kho có thể đổi. Mở lại để cập nhật.'));
      if (!rows?.length) ds.append(el('div', S.sub, rows ? 'Chưa thấy nguồn trong phạm vi này.' : 'Chưa đọc được dữ liệu nguồn.'));
      for (const text of rows || []) ds.append(el('div', S.txt, text));
    };
    HUY_NGUON_BO.nodes.set(key, d);
    return d;
  }
  function nguonMon(ctx, id) { if (!ctx) return null; const han = keHan(ctx); const nam = Math.floor(ctx.run.nam); const L = [];
    for (const x of Object.values((CFG.kmShops && CFG.kmShops.seed === seedKey() && CFG.kmShops.ds) || {})) if (x.of && x.of[id] !== undefined) { if (!x.slot) continue; const y = x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot); if (x.slot !== ctx.run.viTri && safe(() => G().travelBlockReason(x.slot), null)) continue; L.push({ ten: x.ten, slot: x.slot, y, gia: x.of[id], dv: x.dv, loai: 'thay', nam: x.nam, kip: x.nam === nam && y !== null && y !== undefined && y <= han }); }
    if (CFG.kmDuDoan !== false) for (const x of safe(() => keDuDoan(ctx), []) || []) for (const m of x.mon) if (m.id === id) { const y = x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot); const chan = x.slot !== ctx.run.viTri && !!safe(() => G().travelBlockReason(x.slot), null); if (chan) continue; L.push({ ten: x.ten, slot: x.slot, shop: x.shop, y, gia: m.gia, thay: m.thay, dv: 'linh thạch (ước)', loai: 'du', nam: x.nam, kip: y !== null && y !== undefined && y <= han }); }
    const tg = safe(() => tongNguon(ctx, id), null); if (tg && tg.kip) L.push(tg);   /* 8.9.0: bảo khố tông của nhân vật */
    const L2 = L.filter((x) => x.kip && !daHet(ctx, x, id)); L2.sort((a1, b1) => ((a1.y ?? 1e9) - (b1.y ?? 1e9)) || (a1.gia - b1.gia));
    for (const c of L2.slice(0, 4)) { const v = safe(() => giaThat(ctx, c, id), null); if (v === 'bo') continue; return v ? { ...c, gia: v.gia, dv: v.dv, thay: true, that: true } : c; }   /* 8.9.2 (Mèo 4.32): giá và khóa THẬT bằng viewShop; hàng giả / khóa cứng thì bỏ nguồn đó */
    safe(() => keSauChay(ctx));
    for (const c of safe(() => keSauNguon(ctx, id), []) || []) { const v = safe(() => giaThat(ctx, c, id), null); if (v === 'bo') continue; return v ? { ...c, gia: v.gia, dv: v.dv, thay: true, that: true } : c; }   /* 8.9.2: kệ của các năm tới (chờ tới năm đó) */
    return safe(() => dgNguon(ctx, id).find((x) => !daHet(ctx, x, id)), null) || null; }   /* 8.9.0: không tiệm nào tới kịp → lô đấu giá tới kịp (dự phòng) */   /* Huy: chỉ tiệm tới được (kịp trong năm, có đường, không bị chặn) */
  /* 8.12.0 (Mèo 4.32 DI_MON, viết lại): bấm 📍 Đi tới ở một nguồn món → khi nhân vật TỚI ĐÚNG NƠI (do mình đi hoặc do bản đồ), kiểm lại bằng dữ liệu của năm hiện tại:
     tiệm = kệ năm nay + viewShop thật (hàng giả / khóa cứng = không còn), đấu giá = lô của kỳ đang mở, bảo khố = hangTong. Còn → báo ✅ (kèm khóa mềm nếu có); hết → báo ⚠, ghi "đã hết" (daHet) để lần lập build sau không chọn lại nguồn đó, rồi lập lại build.
     Hết hạn sau (đi + chờ + 1) năm. Nguồn 'sau' chỉ kiểm khi đã tới năm của kệ. Công tắc: CFG.kmKiemToiNoi (mặc định bật). */
  const HET = new Set(); const hetKey = (slot, id, nam) => seedKey() + '|' + slot + '|' + id + '|' + Math.floor(nam);
  const daHet = (ctx, x, id) => !!x && !!x.slot && x.loai !== 'sau' && HET.has(hetKey(x.slot, id, ctx.run.nam));
  const DI = { d: null };
  function diMon(ctx, n, id) { const b = goBtn(ctx, n && n.slot); if (!b || !n || CFG.kmKiemToiNoi === false || !['thay', 'du', 'sau', 'dg', 'tong'].includes(n.loai)) return b;
    b.addEventListener('click', () => { const r = runNow() || ctx.run; const tuNam = n.loai === 'sau' ? n.nam : Math.floor(r.nam); DI.d = { slot: n.slot, id, ten: n.ten || '', loai: n.loai, tuNam, toi: r.nam + Math.max(n.y || 0, n.loai === 'sau' ? n.nam - r.nam : 0) + 1, seed: seedKey() }; }, true); return b; }
  function diMonKiem(c, d) { const r = c.run; const nam = r.nam;
    if (d.loai === 'dg') { DG.k = ''; const L = safe(() => dgDuDoan(c), []) || []; return { ok: L.some((x) => x.slot === d.slot && x.tu <= nam && x.den > nam && x.mon.some((m) => m.id === d.id)) }; }
    if (d.loai === 'tong') { const t = safe(() => tongNguon(c, d.id), null); return { ok: !!t && t.slot === d.slot }; }
    /* tiệm không nằm trong phần dự đoán (Tàng Kinh Các, bảo khố) hoặc game thiếu hàm: không kết luận được thì KHÔNG báo hết */
    GT.m.clear(); const ke = safe(() => keDuDoan(c, 0), []) || []; if (KE.loi || !ke.some((x) => x.slot === d.slot)) return { ok: true, chua: true }; if (d.loai === 'thay' && d.ten && !ke.some((x) => x.slot === d.slot && d.ten.startsWith(x.ten.split(' · ')[0]))) return { ok: true, chua: true };
    const sh = []; for (const x of ke) if (x.slot === d.slot && x.mon.some((m) => m.id === d.id)) sh.push(x.shop);
    if (!sh.length) return { ok: false }; let doc = false, khoa = '';
    for (const s of sh) { const m = safe(() => giaThatMap(c, s, d.slot, nam), null); if (!m) { doc = true; continue; } const o = m.get(d.id); if (!o || o.fake) continue; if (o.khoa && o.code && !/short_funds|bag_full/.test(o.code)) { khoa = o.khoa; continue; } return { ok: true, gia: o.gia, dv: o.tien === 'cong_hien' ? 'CH' : 'linh thạch' }; }
    return doc ? { ok: true, chua: true } : { ok: false, khoa }; }
  function huyNguonToiNoi() { const d = DI.d; if (!d) return; const r = runNow(); if (!r) return; if (d.seed !== seedKey() || r.nam > d.toi) { DI.d = null; return; } if (r.viTri !== d.slot || r.active || r.tran) return; if (d.loai === 'sau' && Math.floor(r.nam) < d.tuNam) return;
    const c = ctxNow(); if (!c) return; DI.d = null; const ten = itemName(c, d.id); const k = safe(() => diMonKiem(c, d), null); if (!k) return;
    if (k.ok) toast((k.chua ? '📍' : '✅') + ' Tới nơi: ' + ten + (k.chua ? ': mod chưa kiểm được kệ' : ' vẫn còn') + (k.gia ? ' · giá ' + num(k.gia) + ' ' + k.dv : '') + '. ' + (d.loai === 'dg' ? 'Vào đấu giá để ra giá.' : d.loai === 'tong' ? 'Vào bảo khố để đổi.' : 'Vào tiệm để mua.'));
    else { HET.add(hetKey(d.slot, d.id, r.nam)); toast('⚠ Tới nơi nhưng ' + ten + ' không còn' + (k.khoa ? ' mua được (đang khóa: ' + String(k.khoa).slice(0, 40) + ')' : ' (kệ đã đổi hoặc hàng giả)') + '. Mod lập lại nguồn / build.'); safe(() => { MUA.combo = null; KM_TD.bk = ''; DATA_VER++; }); } }
  BUILD_OWNER.every('source-arrival', 3000, () => safe(huyNguonToiNoi));
  const nguonTxt = (n) => !n ? 'không còn tiệm nào tới kịp bán món này' : n.loai === 'sau' ? n.ten + ' · kệ dự đoán năm ' + n.nam + (n.sau && n.sau.cho ? ' (chờ tới năm đó)' : '') + ' · tới ~' + yrs(n.y) + (n.gia ? ' · ~' + num(n.gia) + ' ' + n.dv : '') : n.loai === 'tong' ? n.ten + ' · cần bậc ' + (MAU_BAC[n.tong.can] || n.tong.can) + ' (bạn ' + (MAU_BAC[n.tong.co] || n.tong.co) + ') · ' + (n.y > 0 ? 'đi ~' + yrs(n.y) : 'đang ở đây') + ' · ' + num(n.gia) + ' CH' : n.loai === 'dg' ? n.ten + (n.dg.cho ? ' · chờ tới năm ' + Math.floor(n.dg.tu) : ' · đang mở') + ' · còn ' + yrs(n.dg.con) + ' tới hết kỳ · ' + (n.y > 0 ? 'tới ~' + yrs(n.y) : 'đang ở đây') + ' · khởi điểm ' + num(n.dg.bd) + (n.dg.nd > 0 && n.dg.tran > 0 ? ', đối thủ trả tới ~' + num(n.dg.tran) : '') + ' linh thạch · KHÔNG chắc thắng' : n.ten + (n.loai === 'du' && !n.thay && n.gia ? ' · giá chưa thấy, có thể ' + num(Math.round(n.gia * 0.75)) + '–' + num(Math.round(n.gia * 1.55)) : '') + (n.y !== null && n.y !== undefined ? ' · đi ~' + yrs(n.y) : '') + (n.gia ? ' · ' + (n.loai === 'du' ? '~' : '') + num(n.gia) + ' ' + n.dv : '') + (n.loai === 'du' ? ' · dự đoán năm ' + n.nam : n.nam !== undefined && n.nam !== null ? ' · đã thấy năm ' + n.nam : ' · đã thấy') + '';
  const keIds = (ctx) => CFG.kmDuDoan === false ? [] : [...new Set(safe(() => keToi(ctx), []).flatMap((x) => x.mon.map((m) => m.id)))];
  const shopGia = (id) => { const L = []; for (const x of Object.values((CFG.kmShops && CFG.kmShops.seed === seedKey() && CFG.kmShops.ds) || {})) if (x.of[id] !== undefined) L.push({ gia: x.of[id], ten: x.ten, dv: x.dv }); const that = L.sort((a2, b2) => a2.gia - b2.gia)[0];
    if (that || CFG.kmDuDoan === false) return that || null; const c0 = ctxNow(); const D = []; for (const x of safe(() => keToi(c0), []) || []) for (const m of x.mon) if (m.id === id) D.push({ gia: m.gia, ten: 'dự đoán năm ' + x.nam + ': ' + x.ten + ' (đi ~' + yrs(x.y || 0) + ')', dv: 'linh thạch (ước)', duDoan: true });
    return D.sort((a2, b2) => a2.gia - b2.gia)[0] || null; };
  const SO_TRON = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫', '⑬', '⑭', '⑮', '⑯'];
  /* tm3 (Huy, 2026-12-08): BUILD MẪU theo phái × cảnh giới, sinh từ wiki Vạn Kiếp Cẩm Nang 0.3.2 (builds/gen_mau_mod.py → mau-build-mod.json, tài liệu builds/build-duong-tu.md).
     Mỗi giai đoạn (1 LK, 2 TC, 3 KĐ, 4 NA, 5 HT): tối đa 2 tâm pháp tu luyện ('tl'), 3 chiêu ('atk', điểm chiêu là CÔNG THỨC TỰ ĐẶT, không phải của game), 1 hộ thân ('def'), và các món của bộ cộng hưởng ('bo:<tên bộ>').
     Chỉ là ĐỊNH HƯỚNG: mod vẫn lập build / tự xếp theo sức tính thật bằng hàm game. Build mẫu chỉ (1) đưa món mẫu mua được ở tiệm tới được lên đầu danh sách xét (bộ lập build chỉ xét 20 món),
     (2) đánh dấu 📘 ở cửa hàng + build mục tiêu, (3) liệt kê món mục tiêu kể cả ở bảo khố tông (cần cấp bậc) trong mục Kinh mạch. Tắt bằng CFG.kmMau. Chọn tay phái: CFG.kmMauPhai. */
  const BUILD_MAU_NHUNG = /*@BUILD_MAU*/null;   /* dung.py chép nguyên data/build-mauV2.json vào đây: bản nhúng và bản trên repo cùng một nguồn */
  const MAU_TEN = { dan: 'Đan', am: 'Âm', kiem: 'Kiếm', khi: 'Khí', phu: 'Phù', tran: 'Trận', phat: 'Phật', ngu_thu: 'Ngự thú', khoi_loi: 'Khôi lỗi', the: 'Thể', ma: 'Ma', thi: 'Thi', doc: 'Độc cổ', hop_hoan: 'Hợp hoan', quy: 'Quỷ', hoa_phap: 'Hỏa', loi_phap: 'Lôi', bang_phap: 'Băng', am_sat: 'Thích khách' };
  const MAU_GD = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];
  const MAU_VAI = (v) => v === 'liem' ? 'Liễm tức' : v === 'tl' ? 'Tâm pháp tu luyện' : v === 'atk' ? 'Chiêu chủ lực' : v === 'def' ? 'Hộ thân' : v === 'dp' ? 'Món đột phá' : /^bo:/.test(v) ? 'Bộ ' + v.slice(3) : v;
  const MAU_BAC = ['Tạp dịch', 'Ngoại môn', 'Nội môn', 'Chân truyền', 'Trưởng lão']; const MAU_GRADE = [0, 2, 4, 5, 5];   /* = PHAM_CAP_BAC của game (đã kiểm code 0.3.2, hàm M2) */
  const mauGd = (cg) => Math.max(1, Math.min(5, Number(cg) || 0));   /* Phàm Nhân dùng mẫu Luyện Khí */
  const MAU_C = { k: '', v: null, lanXep: 0 };
  /* tm4-1030 (Huy): build mẫu đọc từ repo (data/build-mauV2.json) để đổi build mẫu không cần ra bản mod mới. Bản nhúng ở trên là dự phòng khi offline / tệp repo hỏng.
     Kiểm schema 1 cũ hoặc schema 2 có combos (phái + hướng tu, mỗi giai đoạn có lõi/thay thế). Cache localStorage, hạn 6 giờ. Tắt bằng CFG.mauRepo = false. */
  const MAU_URL = 'https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/data/build-mauV2.json';
  const MAU_HAN = 6 * 3600e3;
  let BUILD_MAU = BUILD_MAU_NHUNG;
  const MAU_NGUON = { tu: 'nhung', ngay: String(BUILD_MAU_NHUNG?.ngay || ''), taiLuc: 0, loi: '', dangTai: false };
  /* Mod mới cài có thể đi kèm dữ liệu mới hơn bản đã lưu hoặc bản trên repo: không để bản cũ đè lên. */
  const mauCuHon = (d) => String(d.ngay || '') < String(BUILD_MAU_NHUNG?.ngay || '');
  function mauHopLe(d) { if (!d || typeof d !== 'object' || ![1, 2].includes(d.schema) || !d.mau || typeof d.mau !== 'object' || (d.src && typeof d.src !== 'object')) return 'sai định dạng (schema)';
    let n = 0; for (const [k, st] of Object.entries(d.mau)) { if (!/^[a-z_]+$/.test(k) || !st || typeof st !== 'object') return 'phái ' + k + ' sai';
      for (const [g, ds] of Object.entries(st)) { if (!/^[1-5]$/.test(g) || !Array.isArray(ds)) return 'giai đoạn ' + k + '/' + g + ' sai';
        for (const x of ds) { if (!Array.isArray(x) || typeof x[0] !== 'string' || !/^item\./.test(x[0]) || typeof x[1] !== 'string') return 'món ở ' + k + '/' + g + ' sai'; n++; } } }
    if (d.ung !== undefined) { if (!d.ung || typeof d.ung !== 'object' || !d.it || typeof d.it !== 'object') return 'ung/it sai';
      for (const [k, st] of Object.entries(d.ung)) for (const [g, ds] of Object.entries(st || {})) { if (!/^[1-5]$/.test(g) || !Array.isArray(ds)) return 'ung ' + k + '/' + g + ' sai';
        for (const x of ds) if (!Array.isArray(x) || typeof x[0] !== 'string' || typeof x[1] !== 'string' || !Array.isArray(d.it[x[0]])) return 'ung ' + k + '/' + g + ' thiếu it'; } }
    if (d.schema === 2) { if (!d.combos || typeof d.combos !== 'object') return 'thiếu combos'; for (const [id, c] of Object.entries(d.combos)) { if (!c || c.id !== id || typeof c.ten !== 'string' || typeof c.phai !== 'string' || typeof c.huong !== 'string' || !c.giaiDoan || typeof c.giaiDoan !== 'object') return 'combo ' + id + ' sai'; for (const [g, q] of Object.entries(c.giaiDoan)) { if (!/^[1-5]$/.test(g) || !q || !Array.isArray(q.core) || !Array.isArray(q.alternatives) || (q.diBao !== undefined && !Array.isArray(q.diBao))) return 'combo ' + id + '/' + g + ' sai'; for (const x of [...q.core, ...q.alternatives, ...(q.diBao || [])]) if (!Array.isArray(x) || typeof x[0] !== 'string' || typeof x[1] !== 'string' || !Array.isArray(d.it && d.it[x[0]])) return 'combo ' + id + '/' + g + ' thiếu it'; } } }
    return n >= 10 ? '' : 'quá ít món (' + n + ')'; }
  function mauDung(d, tu, taiLuc) { const N0 = BUILD_MAU_NHUNG; const du = !!(d.ung && d.it); BUILD_MAU = { mau: d.mau, src: Object.assign({}, N0.src || {}, d.src || {}), ung: du ? d.ung : (N0.ung || null), it: du ? d.it : (N0.it || null), combos: (d.schema === 2 && d.combos) || N0.combos || {}, dauGia: (d.schema === 2 && d.dauGia) || N0.dauGia || {}, tran: d.tran || N0.tran || {}, tranQuy: d.tranQuy || N0.tranQuy };   /* Schema 1 vẫn hợp lệ; dùng combo nhúng nếu tệp tải chưa có combos. */
    // Bản repo cũ vẫn dùng được, cùng nguồn đã kiểm của mẫu Luyện hồn nhúng.
    if (!d.tranQuy && N0.tranQuy) {
      for (const cell of Object.values(N0.tranQuy)) for (const [id,,, thay = [],, nang = []] of cell.mon)
        for (const key of [id, ...thay, ...nang]) if (N0.src?.[key]) BUILD_MAU.src[key] = N0.src[key];
    }
    /* Bản lưu cùng ngày trước khi xét sức trụ còn chọn đồ dễ kiếm ở Kết Đan. */
    if (d.tran?.ngu_thu?.[3]?.de?.macDinh && d.ngay === N0.ngay && N0.tran?.ngu_thu?.[3]) {
      BUILD_MAU.tran = { ...d.tran, ngu_thu: { ...d.tran.ngu_thu, 3: N0.tran.ngu_thu[3] } };
    }
    Object.assign(MAU_NGUON, { tu, ngay: String(d.ngay || ''), taiLuc: taiLuc || 0 }); MAU_C.k = ''; try { KM_TD.bk = ''; } catch (e) { /* tm4-1645: lúc nạp mod KM_TD chưa khai báo (TDZ) → bỏ qua, không ghi lỗi */ } }
  safe(() => { const c = lsGet('buildMau', null); if (c && c.d && !mauHopLe(c.d) && c.d.ung && c.d.it && !mauCuHon(c.d)) mauDung(c.d, 'repo', c.t); });   /* 5.0.1: bản lưu cũ thiếu ung/it thì bỏ, để mod tải lại từ repo ngay */   /* lần trước đã tải: dùng ngay, không chờ mạng */
  async function mauTaiRepo(ep) { if (!BUILD_OWNER.canBuild() || CFG.mauRepo === false || MAU_NGUON.dangTai) return false; if (!ep && Date.now() - MAU_NGUON.taiLuc < MAU_HAN) return false;
    const ownership = BUILD_OWNER.stamp();
    MAU_NGUON.dangTai = true;
    try { const r = await fetch(MAU_URL + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json(); const loi = mauHopLe(d); if (loi) throw new Error(loi);
      if (BUILD_OWNER.stamp() !== ownership) return false;
      const t = Date.now(); if (mauCuHon(d)) { MAU_NGUON.taiLuc = t; MAU_NGUON.loi = ''; act('build mẫu: bản trên repo (' + (d.ngay || '?') + ') cũ hơn bản đi kèm mod'); return true; } lsSet('buildMau', { t, d }); mauDung(d, 'repo', t); MAU_NGUON.loi = ''; act('build mẫu: tải từ repo, dữ liệu ' + (d.ngay || '?')); return true;
    } catch (e) { MAU_NGUON.loi = String((e && e.message) || e).slice(0, 120); act('build mẫu: không tải được (' + MAU_NGUON.loi + '), dùng ' + (MAU_NGUON.tu === 'repo' ? 'bản đã lưu' : 'bản nhúng')); return false;
    } finally { MAU_NGUON.dangTai = false; } }
  BUILD_OWNER.every('templates', 30 * 60e3, () => safe(() => mauTaiRepo(false)), 4000);
  const mauNguonTxt = () => (MAU_NGUON.tu === 'repo' ? 'Build mẫu từ repo' + (MAU_NGUON.ngay ? ' (dữ liệu ' + MAU_NGUON.ngay + ')' : '') + ', tải lúc ' + new Date(MAU_NGUON.taiLuc).toLocaleString('vi-VN') : 'Build mẫu đi kèm mod' + (MAU_NGUON.ngay ? ' (dữ liệu ' + MAU_NGUON.ngay + ')' : '') + (MAU_NGUON.taiLuc ? ', bản trên repo không mới hơn' : ', chưa tải bản trên repo')) + (MAU_NGUON.loi ? ' · lỗi lần tải gần nhất: ' + MAU_NGUON.loi : '') + (CFG.mauRepo === false ? ' · đã tắt tải từ repo' : '');
  // Lựa chọn hướng tu lưu theo từng kiếp. Bản cũ chưa có khóa kiếp được nhận đúng một lần.
  function mauKiep() {
    const run = runNow();
    return run?.nhanVat && run.seed != null && run.kiep != null ? JSON.stringify([seedKey(),run.kiep]) : '';
  }
  function mauChonBo(bo) {
    const life = mauKiep();
    if (!life) return 'auto';
    if (!BUILD_OWNER.canBuild()) return CFG.kmMauKiep === life ? CFG.kmMauBo?.[huyKhoaBo(bo)] || 'auto' : 'auto';
    if (CFG.kmMauKiep !== life) {
      const history = CFG.kmMauLuu ||= {};
      if (CFG.kmMauKiep) {
        huyChuyenDuongCu();
        history[CFG.kmMauKiep] = {mau:CFG.kmMauBo || {}};
        const restored = history[life];
        // Lịch sử của bản cũ còn giữ Đường tu riêng: gộp vào Build mẫu lúc lấy ra.
        CFG.kmMauBo = restored ? huyGopDuongCu(restored.mau, restored.directions, restored.shared,
          Number.isInteger(CFG.kmBoAct) ? CFG.kmBoAct : 0) : {};
        delete history[life];
      } else {
        CFG.kmMauBo ||= {};
        if (CFG.kmMauPhai) for (let i=0;i<3;i++) CFG.kmMauBo[i] ??= 'phai:' + CFG.kmMauPhai;
        CFG.kmMauPhai = null;
      }
      CFG.kmMauKiep = life;
      saveCfg();
    }
    huyChuyenDuongCu();
    return CFG.kmMauBo?.[huyKhoaBo(bo)] || 'auto';
  }
  /* tm4-1330 (Huy: build mẫu tính cả tư chất). Theo code game 0.3.2:
     - linh căn (và thể chất ép Băng/Ám) quyết định MÀU ô kinh mạch (nv.kinhMach.mau); mảnh nhân 0,85 + 0,45 × khớp (đúng màu 1, cùng gốc/ô Vô sắc 0,5, khác 0; mảnh Vô sắc: ô Vô sắc 1, ô màu 0,5). Hệ số này nhân cả chiêu lẫn bị động (tu luyện…).
     - thể chất dac_tinh.uy_luc_he[hệ] (+ huyết mạch) nhân uy chiêu cùng hệ; kiem_uy_luc nhân chiêu món nhãn kiếm; the_uy_luc nhân sức thể tu.
     - phan_phe (phản phệ tà công, Liệt Dương 1,5, Huyền Vũ/Hoang Cổ 0,5) không đổi sức mạnh mà gây phản phệ trong trận → chỉ ghi chú ở bảng, không tính điểm.
     Đọc màu ô thật của nhân vật (ô đã thông), nên tính cả đổi màu ô. Chọn lại 2 tâm pháp / 3 chiêu / 1 hộ thân từ ứng viên rộng (BUILD_MAU.ung) theo điểm × hệ số; bộ giữ nguyên. */
  const MAU_NSI = { loi: 'moc', phong: 'moc', bang: 'thuy', am: 'thuy' }; const mauGoc = (h) => MAU_NSI[h] || h;
  const MAU_HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', vo_sac: 'Vô sắc' };
  function mauTuChat(ctx) { const nv = ctx.run.nhanVat; const km = nv.kinhMach || {}; const mau = km.mau || []; const tt = km.trangThai || []; const dem = {}; let n = 0;
    for (const lop of [['thong'], ['thong', 'tac']]) { for (let i = 0; i < mau.length; i++) if (lop.includes(tt[i])) { dem[mau[i]] = (dem[mau[i]] || 0) + 1; n++; } if (n >= 6) break; for (const k of Object.keys(dem)) delete dem[k]; n = 0; }
    const tc = safe(() => ctx.content.theChat.get(nv.theChat), null); const dt = (tc && tc.dac_tinh) || {};
    const hm = safe(() => { if (!nv.bloodline) return null; for (const x of ctx.content.theChat.values()) if (x.huyet_mach && x.huyet_mach.toc === nv.bloodline) return x.huyet_mach; return null; }, null);
    const share = (c) => (n ? (dem[c] || 0) / n : 0);
    const chinh = Object.entries(dem).filter(([c]) => c !== 'vo_sac').sort((a2, b2) => b2[1] - a2[1]).slice(0, 3).map(([c, v]) => (MAU_HE[c] || c) + ' ' + Math.round((v / n) * 100) + '%');
    return { dem, n, share, dt, hm, ten: (tc && tc.ten) || '', chinh, pp: dt.phan_phe ?? 1, key: (nv.theChat || '') + '|' + (nv.bloodline || '') + '|' + Object.entries(dem).sort().map(([c, v]) => c + v).join(',') }; }
  function mauHop(T, h) { if (h === 'vo_sac') return T.share('vo_sac') >= 0.15 ? 1 : 0.5; if (T.share(h) >= 0.15) return 1;
    const gan = Object.keys(T.dem).filter((c) => c !== h && (c === 'vo_sac' || mauGoc(c) === mauGoc(h))).reduce((s, c) => s + T.share(c), 0); return gan >= 0.15 ? 0.5 : 0; }
  function mauHeSo(T, meta) { if (!T) return { f: 1, fc: 1, ly: '' }; const hs = (meta[0] && meta[0].length) ? meta[0] : ['vo_sac']; const co = meta[4] || ''; const ly = [];
    const m = hs.reduce((s, h) => s + mauHop(T, h), 0) / hs.length; let f = 0.85 + 0.45 * m; ly.push('màu ×' + f.toFixed(2)); let fc = f;
    const uy = Math.max(0, ...hs.map((h) => ((T.dt.uy_luc_he || {})[h] || 0) + (((T.hm || {}).uy_luc_he || {})[h] || 0))); if (uy > 0 && (meta[1] || 0) > 0) { fc *= 1 + uy; ly.push(hs.map((h) => MAU_HE[h] || h).join('/') + ' +' + Math.round(uy * 100) + '% (thể chất)'); }
    if (co.includes('k') && T.dt.kiem_uy_luc) { fc *= 1 + T.dt.kiem_uy_luc; ly.push('kiếm +' + Math.round(T.dt.kiem_uy_luc * 100) + '%'); }
    if (co.includes('b') && T.dt.the_uy_luc) { fc *= 1 + T.dt.the_uy_luc; ly.push('thể tu +' + Math.round(T.dt.the_uy_luc * 100) + '%'); }
    return { f, fc, ly: ly.join(', ') }; }
  function mauChon(T, ung, it, tongKhac, MA, muc) { const SL = MAU_SL[muc] || MAU_SL.chien; const core = Array.isArray(ung) ? [] : (ung && ung.core || []); const diBao = Array.isArray(ung) ? [] : (ung && ung.diBao || []); const alternatives = Array.isArray(ung) ? ung : (ung && ung.alternatives || []); const coreIds = new Set([...core, ...diBao].map((x) => x[0])); const diBaoIds = new Set(diBao.map((x) => x[0])); const seen = new Set(); const L = [...core, ...diBao, ...alternatives].filter(([id, vai]) => {
    const key = id + '|' + vai;
    if (seen.has(key) || tongKhac(id) || !it[id]) return false;
    seen.add(key);
    return true;
  }); const out = []; const da = new Set(); let bo = 0;
    const lay = (vai, n, diem) => { const c = L.filter((x) => x[1] === vai).map(([id]) => { const hs = mauHeSo(T, it[id]); return { id, d: diem(it[id], hs), ly: hs.ly, loi: coreIds.has(id), db: diBaoIds.has(id) }; }).filter((x) => x.d > 0).sort((a2, b2) => Number(b2.loi) - Number(a2.loi) || b2.d - a2.d);
      for (const x of c) { if (out.filter((y) => y.vai === vai).length >= n) break; if (da.has(x.id)) continue; da.add(x.id); out.push({ id: x.id, vai, ly: x.ly, loi: x.loi, db: diBaoIds.has(x.id) }); } };
    if (SL.dp) lay('dp', SL.dp, (m, hs) => (m[5] || 0) * hs.f);   /* tm4-1430: mục tiêu Đột phá */
    lay('tl', SL.tl, (m, hs) => (m[2] || 0) * hs.f);
    /* tm4-1400: tà tu / đường tà → chọn bộ 3 chiêu theo ma niệm nạp + đốt thật của món (content.items[].chieu.nap/dot), xét mọi tổ hợp trong 8 ứng viên đầu */
    const chMa = (id) => { const c0 = MA && safe(() => MA.ct.items.get(id).chieu, null); return c0 && (c0.nap || c0.dot || c0.ma_hoa) ? c0 : null; };
    if (SL.atk && MA && MA.T && L.some(([id, v]) => v === 'atk' && chMa(id))) { const c = L.filter((x) => x[1] === 'atk' && !da.has(x[0])).map(([id]) => { const hs = mauHeSo(T, it[id]); const c0 = chMa(id); const tag = it[id][4] || '';
        return { id, loi: coreIds.has(id), ly: hs.ly, ch: { uyLuc: (it[id][1] || 0) * hs.fc, evil: c0 || /t/.test(tag) ? 'ma' : null, nap: c0 && c0.nap, dot: c0 && c0.dot, maHoa: c0 && c0.ma_hoa } }; }).filter((x) => x.ch.uyLuc > 0).sort((a2, b2) => Number(b2.loi) - Number(a2.loi) || b2.ch.uyLuc - a2.ch.uyLuc).slice(0, 8);
      let tot = null; const k = Math.min(SL.atk, c.length); for (const ts of toHop(c.length, k, k)) { const r = uyMa(MA.T, { chieu: ts.map((i) => c[i].ch) }); r.uy *= huyMaDiemMau(MA, r); const tho = ts.reduce((s, i) => s + c[i].ch.uyLuc, 0); if (!tot || r.uy > tot.uy + 1e-9 || (Math.abs(r.uy - tot.uy) <= 1e-9 && tho > tot.tho)) tot = { uy: r.uy, tho, ts, r }; }
      if (tot) { for (const i of tot.ts) { da.add(c[i].id); out.push({ id: c[i].id, vai: 'atk', db: diBaoIds.has(c[i].id), ly: c[i].ly + (c[i].ch.nap ? (c[i].ly ? ' · ' : '') + 'nạp ' + c[i].ch.nap : c[i].ch.dot ? (c[i].ly ? ' · ' : '') + 'đốt ' + c[i].ch.dot : ''), loi: coreIds.has(c[i].id) }); } out.ma = tot.r; } }
    else if (SL.atk) lay('atk', SL.atk, (m, hs) => (m[1] || 0) * hs.fc);    lay('def', SL.def, (m, hs) => (m[3] || 0) * hs.f);
    for (const [id, vai] of L) if (/^bo:/.test(vai)) { if (tongKhac(id)) { bo++; continue; } if (!out.some((x) => x.id === id)) out.push({ id, vai, ly: '', loi: coreIds.has(id) }); }
    return out; }
  /* tm4-1430 (Huy: build mẫu theo hướng tu Chiến / Bế quan / Đột phá, và theo từng bộ kinh mạch). Số món mỗi vai theo mục tiêu (bộ món giữ nguyên):
     Chiến đấu 2 tâm pháp + 3 chiêu + 1 hộ thân · Bế quan 4 tâm pháp + 1 chiêu + 1 hộ thân · Đột phá 4 món đột phá (đột phá, kháng tâm ma; gồm món chung không nhãn phái) + 1 tâm pháp + 1 hộ thân.
     Mỗi bộ dùng Mục tiêu + hướng tu của bộ đó. */
  const MAU_SL = { chien: { tl: 2, atk: 3, def: 1, dp: 0 }, bequan: { tl: 4, atk: 1, def: 1, dp: 0 }, dotpha: { tl: 1, atk: 0, def: 1, dp: 4 } };
  function mauHuong(nv, bo) { mauChonBo(0); const a = boAct(nv); const i = Number.isInteger(bo) ? bo : a;
    if (i === a || CFG.kmBoRieng === false) return { bo: i, muc: MT_TEN[CFG.kmMuc] ? CFG.kmMuc : boMucMacDinh(a) };
    return { bo: i, muc: boHuong(i).muc }; }
  const mauSoBo = (nv) => CFG.kmBoRieng === false ? 1 : Math.max(1, boDs(nv).length);
  /* build mẫu của mọi bộ đã mở (dùng cho khóa, viền, không đề xuất bán) */
  const mauMoiBo = (ctx) => { const nv = ctx.run.nhanVat; const out = []; const a = boAct(nv); for (let i = 0; i < mauSoBo(nv); i++) { const M = safe(() => mauCua(ctx, CFG.kmBoRieng === false ? a : i), null); if (M) out.push(M); } return out; };
  const mauKhongTong = (ctx, id) => { const m = /Bảo khố ([^;]+)/.exec(BUILD_MAU.src[id] || ''); if (!m) return false; const tm = safe(() => rrTm(ctx.run), null); const ten = tm && tm.co && tm.ten ? norm(tm.ten) : ''; return !ten || norm(m[1].trim()) !== ten; };
  function mauCua(ctx, bo) { if (!ctx || CFG.kmMau === false) return null; const nv = ctx.run.nhanVat; const H = mauHuong(nv, bo); const p = mauPhai(ctx, H.bo);
    if (H.muc === 'dulich') return huyMauLiem(ctx, H.bo, p);
    if (!p) return null;
    const mode = huyMaMuc(ctx, H.bo, H.muc);
    const thuMa = H.muc === 'chien' && huyMaDung(ctx, H.bo);
    const tuyMa = thuMa && mode !== 'can';
    const gd = huyMauTran(p, H.muc, nv.canhGioi) ? nv.canhGioi : mauGd(nv.canhGioi);
    const ownMa = thuMa ? huyMonChieuMa(ctx, H.bo, gd).sort() : [];
    const tmM = safe(() => rrTm(ctx.run), null); const tmTen = tmM && tmM.co && tmM.ten ? norm(tmM.ten) : '';   /* tm4-1015: món thuộc riêng bảo khố tông KHÁC (game: item.thuoc, chỉ lên kệ tông đó) thì không lấy được → bỏ khỏi mẫu khi đã có tông */
    const tongKhac = (id) => mauKhongTong(ctx, id);   /* 8.9.0 (Huy: món trong tông theo tông của nhân vật; chưa vào tông thì không xét): chưa có tông cũng bỏ món có Bảo khố trong nguồn */
    const T = CFG.mauTuChat !== false && BUILD_MAU.ung && BUILD_MAU.it ? safe(() => mauTuChat(ctx), null) : null;
    const phaiTa = safe(() => ctx.content.schools.get('school.' + p.k)?.duong === 'ta', false); const MT0 = H.muc === 'chien' ? safe(() => maTrang(ctx, phaiTa), null) : null; const MA = MT0 && (MT0.ta || phaiTa) ? { T: MT0, ct: ctx.content, mode, threshold: C('balance/path').DEMONIZE_AT } : null;   /* tm4-1400 */
    const key = H.bo + '|' + H.muc + '|' + p.k + '|' + p.tu + '|' + gd + '|' + tmTen + '|' + (p.combo && p.combo.id || '-') + '|' + (T ? T.key : '-') + '|' + (MA ? (MT0.ta ? 'ta' : 'sap') + MT0.M + '/' + MT0.cap + '/' + mode : '-') + '|' + ownMa.join(',') + [gd, gd + 1].map((g) => { const b = huyMauTran(p, H.muc, g); return b ? '|' + huyMauTranKhoa(ctx, b, H.bo) : ''; }).join('');
    if (MAU_C.k !== 'ok' || !MAU_C.m) { MAU_C.m = new Map(); MAU_C.k = 'ok'; } if (MAU_C.m.has(key)) return MAU_C.m.get(key); const map = new Map(); const ds = []; let boTong = 0; let maR = null; let ungXep = [];
    for (const g of [gd, gd + 1].filter((x) => MAU_GD[x])) { const daThu = huyMauTran(p, H.muc, g);
      const curated = daThu ? huyMauTranChon(ctx, daThu, H.bo) : [];
      if (daThu && !tuyMa) {
        for (const x of curated) { ds.push({ ...x, gd: g }); if (!map.has(x.id)) map.set(x.id, { vai: x.vai, gd: g, loi: !x.thayCho }); }
        if (thuMa && g === gd) ungXep = ownMa.slice();
        continue;
      }
      const baseU = BUILD_MAU.it && BUILD_MAU.ung && BUILD_MAU.ung[p.k] && BUILD_MAU.ung[p.k][g]; const comboU = p.combo && p.combo.giaiDoan && p.combo.giaiDoan[g]; let U = p.combo && p.combo.phai === '*' ? { core: (comboU && comboU.core) || [], diBao: (comboU && comboU.diBao) || [], alternatives: [...(comboU && comboU.alternatives || []), ...(Array.isArray(baseU) ? baseU : [...(baseU && baseU.core || []), ...(baseU && baseU.alternatives || [])])] } : comboU || baseU;   /* tm4-1430: luôn chọn từ ứng viên (T null = không tính tư chất) */
      if (tuyMa && curated.length) {
        const byRole = curated.filter(x => BUILD_MAU.it?.[x.id]).map(x => [x.id, x.vai]);
        if (byRole.length) U = { ...(Array.isArray(U) ? {alternatives: U} : U),
          core: [...byRole, ...(Array.isArray(U) ? [] : U?.core || [])] };
      }
      if (U && g === gd && H.muc === 'chien') {
        ungXep = (Array.isArray(U) ? U : [...(U.core || []), ...(U.diBao || []), ...(U.alternatives || [])])
          .map(([id]) => id).filter(id => !tongKhac(id) && ctx.content.items.has(id));
      }
      if (g === gd && thuMa) ungXep.push(...ownMa);
      if (U) { const ch0 = mauChon(T, U, BUILD_MAU.it, tongKhac, MA, H.muc); if (g === gd && ch0.ma) maR = ch0.ma; for (const x of ch0) { ds.push({ ...x, gd: g }); if (!map.has(x.id)) map.set(x.id, { vai: x.vai, gd: g, loi: !!x.loi }); } boTong += (Array.isArray(U) ? U : [...(U.core || []), ...(U.alternatives || [])]).filter(([id]) => tongKhac(id)).length; continue; }
      for (const [id, vai] of (BUILD_MAU.mau[p.k]?.[g] || [])) { if (tongKhac(id)) { boTong++; continue; } ds.push({ id, vai, gd: g }); if (!map.has(id)) map.set(id, { vai, gd: g }); } }
    const ten = p.combo ? p.combo.ten : (safe(() => ctx.content.schools.get('school.' + p.k)?.ten, null) || MAU_TEN[p.k] || p.k);
    const giu = new Map(); for (const g of [gd, gd + 1]) { const o = huyMauO(p, H.muc, g); const phu = o?.de || o?.tru; if (phu) for (const [id] of [...o.mon, ...phu.mon]) if (map.get(id)?.gd !== g && !giu.has(id)) giu.set(id, g); }
    const v = { ungXep, maMode:mode, k: p.k, tu: p.tu, ten, combo: p.combo || null, gd, ds, map, giu, loai: huyMauLoai(p, H.muc, gd), boTong, tc: T ? { ten: T.ten, chinh: T.chinh, pp: T.pp } : null, tran: tuyMa ? null : huyMauTran(p, H.muc, gd), nang: huyMauTranNang(ds, gd), ma: maR, bo: H.bo, muc: H.muc }; if (MAU_C.m.size > 24) MAU_C.m.clear(); MAU_C.m.set(key, v); return v; }
  /* Món không nên bán hay nộp: mẫu đang chọn và món của loại mẫu kia (đầy đủ hoặc dễ kiếm), để đổi loại mẫu không làm mất đồ đang có. nay: chỉ cảnh giới này. */
  const mauIdsGiu = (M, nay) => [...new Set([...(nay ? M.ds.filter((x) => x.gd === M.gd).map((x) => x.id) : M.map.keys()), ...[...M.giu].filter(([, g]) => !nay || g === M.gd).map(([id]) => id)])];
  const mauNhan = (M, id) => { const x = M && M.map.get(id); return x ? '📘 Thuộc build mẫu ' + M.ten + ' · ' + MT_TEN[M.muc] + ' · ' + MAU_GD[x.gd] + ' (' + MAU_VAI(x.vai) + ')' + (x.gd > M.gd ? ', cảnh giới sau' : '') : ''; };
  /* nguồn theo wiki + suy luận bậc tông cần (phẩm ≤ grade[bậc]) */
  function mauNguonWiki(ctx, id) { const s = BUILD_MAU.src[id] || ''; const m = /Bảo khố ([^;]+)/.exec(s); const tm = safe(() => rrTm(ctx.run), null); const pc = safe(() => ctx.content.items.get(id)?.pham_cap, 0) || 0;
    let bac = -1; for (let r = 0; r < MAU_GRADE.length; r++) if (MAU_GRADE[r] >= pc) { bac = r; break; }
    const bacTxt = bac >= 0 ? 'có lẽ cần bậc ' + MAU_BAC[bac] + ' trở lên (đoán theo phẩm ' + (PHAM[pc] || pc) + ')' : 'phẩm ' + (PHAM[pc] || pc) + ' có lẽ không đổi được';
    { const tg = safe(() => tongNguon(ctx, id), null); if (tg) return { loai: 'kho', minh: true, txt: '🏯 ' + tg.ten + ' (đọc từ kệ thật của game) · cần bậc ' + (MAU_BAC[tg.tong.can] || tg.tong.can) + ' · bạn đang ' + (MAU_BAC[tg.tong.co] || tg.tong.co) + (tg.tong.du ? ' ✓ đổi được' : ' ✗ chưa đủ bậc') + ' · ' + num(tg.gia) + ' CH' + (tg.y > 0 ? ' · đi ~' + yrs(tg.y) : ''), tg }; }   /* 8.9.0 */
    if (m) { const ten = m[1].trim(); const minh = !!(tm && tm.co && tm.ten && norm(tm.ten) === norm(ten)); const cb = safe(() => ctx.run.tongMon.capBac, null);
      return { loai: 'kho', minh, txt: '🏯 Bảo khố ' + ten + (minh ? ' (tông mình, đổi ở Tàng Kinh Các bằng CH)' : ' (tông khác)') + ' · ' + bacTxt + (minh && typeof cb === 'number' ? ' · bạn đang là ' + (MAU_BAC[cb] || 'bậc ' + cb) : '') + (s.replace(m[0], '').replace(/^[;\s]+/, '') ? ' · khác: ' + s.replace(m[0], '').replace(/^[;\s]+/, '') : '') }; }
    return s ? { loai: 'khac', txt: '📜 ' + s } : { loai: 'khong', txt: '❓ wiki không ghi nguồn (có thể ở hàng ngẫu nhiên của tiệm hoặc phần thưởng)' }; }
  /* 8.9.0 (Huy: tự tìm nguồn mọi món, không chỉ mua): món chưa có tiệm / đấu giá / bảo khố nào tới kịp → hiện nguồn từ bảng nguồn món CỦA GAME (content/itemSources: quái rơi, sự kiện,
     luyện, hái, cơ duyên) và nơi săn quái đã khám phá (dùng lại noiSan của Mèo, không viết lại). Chỉ là nơi / loại nguồn, không đảm bảo "bây giờ có" như kệ tiệm. Dựng khi mở. */
  function nguonGameBox(ctx, id) { const srcs = srcReady(ctx); const L = srcs ? (srcs.get(id) || []) : []; const nhan = [...new Set(L.filter((z) => z.kind !== 'shelf' && z.kind !== 'sect_treasury').map(nhanNguon))];
    const det = el('details', 'margin:0 0 3px 14px'); det.append(el('summary', 'cursor:pointer;' + F(12), '🔎 Nguồn khác trong game' + (nhan.length ? ': ' + nhan.join(', ') : ' (bấm để dò)'))); let xong = false;
    det.addEventListener('toggle', () => { if (!det.open || xong) return; xong = true; const body = el('div', 'display:grid;gap:3px;padding-left:8px'); det.append(body); const m = safe(() => srcMap(ctx), new Map()); const Lm = m.get(id) || [];
      const sk = Lm.filter((z) => z.kind === 'encounter' || z.kind === 'encounter_rare' || z.kind === 'special' || z.kind === 'recipe' || z.kind === 'forage').slice(0, 6);
      for (const z of sk) body.append(el('div', S.sub, '· ' + nhanNguon(z) + (laTangKinh(z) ? '' : ': ' + (safe(() => ctx.content.encounters.get(z.from)?.ten, null) || String(z.from).replace(/^(ev|enemy|item)\./, ''))) + (z.minCg ? ' · từ ' + realmName(z.minCg, 0).replace(/ Sơ kỳ$/, '') : '')));
      safe(() => noiSan(ctx, id, body, m));
      if (Lm.some((z) => z.kind === 'shelf')) body.append(el('div', S.sub, '· Có thể lên kệ tiệm, nhưng chưa thấy ở nơi đã khám phá năm nay (kệ đổi mỗi năm).'));
      if (!body.childNodes.length) body.append(el('div', S.sub, 'Game không ghi nguồn cụ thể cho món này (cơ duyên / phần thưởng).')); });
    return det; }
  /* Mẫu thử trận chỉ ưu tiên món ở cảnh giới hiện tại. Món dự trữ vẫn được bảo vệ. */
  function mauUuTien(M, id) { return M.tran ? M.map.get(id)?.gd === M.gd : M.map.has(id); }
  function doiLoaiMau() {
    HUY_BUILD_LAN++;
    MUA.manualBuild = MUA.combo = null;
    MUA.kq.clear();
    MUA.k = KM_TD.k = KM_TD.bk = '';
  }
  const mauIdsXep = M => [...new Set(M.ds.filter(x => x.gd === M.gd).map(x => x.id))];
  const mauCoUngVien = M => mauIdsXep(M).length || M.ungXep?.length;
  /* Bản xem trước theo mẫu sống qua các lần mod tự đồng bộ vẽ lại mục, giống KM_GIU của chế độ Tốt nhất.
     Khác kiếp, bộ, cảnh giới hoặc mẫu thì lập bảng mới. apDung lấy từ lần vẽ gần nhất vì nó trỏ vào màn đang hiện. */
  const MAU_GIU = { k: '', bang: null, apDung: null };
  function mauBoGiu() { MAU_GIU.k = ''; MAU_GIU.bang = null; }
  function mauBangXep(displayed, realm, apDung) {
    const k = JSON.stringify([mauKiep(), realm, displayed.bo, displayed.k, displayed.muc, displayed.maMode, displayed.combo?.id, mauIdsXep(displayed), displayed.ungXep]);
    MAU_GIU.apDung = apDung;
    if (MAU_GIU.bang && MAU_GIU.k === k) { MAU_GIU.bang.kiemLai(); return MAU_GIU.bang; }
    MAU_GIU.k = k;
    MAU_GIU.bang = mauXepPanel(displayed, realm, (...a) => MAU_GIU.apDung(...a), { gon: true });
    return MAU_GIU.bang;
  }
  /* cach: { lay(ctx, bộ): mẫu đang dùng, nut: chữ trên nút, them(ctx, plan): dòng thêm ở bản xem trước }. Bộ đi đường dùng chung khung này. */
  function mauXepPanel(displayed, realm, apDung, cach = {}) {
    const layMau = cach.lay || mauCua, tenNut = cach.nut || 'Xếp theo mẫu', tenBan = cach.ten || tenNut + (displayed.loai === 'de' ? ' · Đồ dễ kiếm' : '');
    const out = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:4px');
    const result = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:4px');
    if (cach.gon) { result.className = 'htt-km-empty'; result.setAttribute('data-htt-km-template-result', ''); }
    const ids = realm === displayed.gd ? mauIdsXep(displayed) : [];
    const signature = M => JSON.stringify([M.bo, M.k, M.gd, M.muc, M.maMode, M.combo?.id, mauIdsXep(M), M.ungXep]);
    const template = signature(displayed), life = mauKiep(), board = displayed.bo;
    const K = C('character/kinh_mach');
    function state() {
      CTX_RUN = null;
      const ctx = ctxNow(), nv = ctx?.run?.nhanVat;
      if (!nv || nv.canhGioi !== realm || mauKiep() !== life) return null;
      safe(boDongBo);
      if (boAct(nv) !== board) return null;
      const M = layMau(ctx, board);
      if (!M || signature(M) !== template) return null;
      const current = nv.kinhMach.manh.map(p => ({...p}));
      const travel = !!cach.them || M.muc === 'dulich';
      const lock = new Set([...nvKhoaTay(), ...(travel ? [] : huyDkGhim(huyBuildDieuKien(ctx, M.k)))]);
      const fixed = current.filter(p => lock.has(p.item));
      const candidates = [...new Set([...ids, ...(!cach.them && M.ungXep || [])])];
      const owned = candidates.filter(id => current.some(p => p.item === id) || nv.tuiDo?.[id] > 0);
      const stamp = JSON.stringify([nv.canhGioi, nv.tieuCanhGioi, nv.kinhMach, nv.path, nv.chiSo, nv.thuongThe, nv.fire, nv.intent, nv.familiarSlots, nv.familiars, travel && ctx.run.viTri,
        Object.entries(nv.tuiDo || {}).sort(), [...lock].sort(), CFG.kmCam, CFG.kmNghich, CFG.kmNghichCD, huyChoMa()]);
      return {ctx, current, fixed, owned, stamp};
    }
    let shown = null;   // dấu của phương án đang hiện
    const message = text => { shown = null; const msg = el('div', S.sub, text); msg.setAttribute('role', 'status'); result.replaceChildren(msg); };
    const expired = 'Kiếp, bộ, mẫu, túi hoặc khóa đã đổi. Bấm ' + tenNut + ' để tính lại.';
    out.kiemLai = () => { if (shown && state()?.stamp !== shown) message(expired); };
    const button = btn(tenNut, async () => {
      const start = state();
      if (!start) { message(expired); return; }
      const blocked = safe(() => K.banViec(start.ctx), 'Chưa kiểm được trạng thái game');
      if (blocked || inTrip() || KM_TD.dang) { message(blocked || 'Đang bận. Hãy thử lại khi rảnh.'); return; }
      const names = list => list.map(id => itemName(start.ctx, id)).join(', ');
      const missing = ids.filter(id => !start.owned.includes(id));
      const lines = [];
      if (missing.length) lines.push('Chưa có: ' + names(missing));
      if (!start.owned.length) { message(['Không có món nào của mẫu hiện tại.', ...lines].join(' · ')); return; }
      const bangPhim = button.matches(':focus-visible');
      button.disabled = true;
      out.setAttribute('aria-busy', 'true');
      message('Đang tìm cách xếp món đang có…');
      try {
        const model = kmMay(start.ctx, {templateIds:start.owned, templateNang:displayed.nang, that:true, pathBoard:board, diDuong:!!cach.them, hat:7 + 7919 * MAU_C.lanXep++});
        const found = await model?.giai(model.cheNghich === 'tranh', () => {}, 8000, start.fixed);
        const now = state();
        if (!now || now.stamp !== start.stamp) { message(expired); return; }
        const plan = found?.plan;
        const active = new Set((found?.sau?.manh || []).filter(p => p.thong).map(p => p.item?.id || p.item));
        const unplaced = start.owned.filter(id => !active.has(id));
        if (unplaced.length) lines.push('Món mẫu chưa dùng: ' + names(unplaced) + '.');
        // Bộ đi đường để che ma khí, không để đánh, nên không nhắc vòng chiêu còn thiếu.
        const condition = cach.them || displayed.muc === 'dulich' ? null : huyDkTheoPlan(now.ctx, displayed.k, plan || now.fixed);
        if (condition?.ok === false || condition?.ready === false) {
          lines.push(condition.text, ...(condition.external || []));
          if (displayed.k === 'ngu_thu' && !condition.ok) lines.push('Chưa dùng được yêu thú Kết khế với cách này.');
        }
        if (!plan?.length || (!model.toanLuoi && unplaced.length === start.owned.length)) {
          message(['Chưa tìm được bố cục có món mẫu đang Thông.', ...lines].join(' · ')); return;
        }
        if (model.combat && !huyDkGiuManh(huyBuildDieuKien(now.ctx, displayed.k), condition)) {
          message('Cách xếp tìm được chưa giữ đủ điều kiện vận hành đang có.'); return;
        }
        const before = new Set(now.current.map(kmKhoaManh));
        const after = new Set(plan.map(kmKhoaManh));
        const changed = before.size !== after.size || [...after].some(key => !before.has(key));
        const kept = new Set(plan.map(p => p.item));
        const removed = now.current.filter(p => !kept.has(p.item)).map(p => p.item);
        lines.unshift((cach.them ? 'Món xếp Thông: ' : 'Món mẫu xếp Thông: ') + names(start.owned.filter(id => active.has(id))));
        if (removed.length) lines.push('Trả về túi: ' + names(removed));
        if (now.fixed.length) lines.push('Giữ nguyên: ' + names(now.fixed.map(p => p.item)));
        if (cach.them) lines.unshift(...cach.them(now.ctx, plan));
        const so = huyKmSoLuoi(now.ctx, model, plan);
        const goal = huyXemMucTieu(now.ctx, model, plan, so);
        const title = el('strong', '', 'Xem trước · ' + tenBan + ' · Bộ ' + (board + 1));
        if (cach.gon) title.setAttribute('data-htt-km-preview-title', '');
        const bang = () => huyKmTruocSau(so?.before, so?.now, model.DV, huyKmGhiChuSo(so), so?.full);
        const ghiChu = () => [...huyKmKinhLoDong(now.ctx, so), ...lines].map(text => el('div', S.sub, text));
        result.replaceChildren(title, ...(goal ? [goal] : []));
        if (!cach.gon) result.append(bang(), ...ghiChu());
        else {
          const tom = [start.owned.length - unplaced.length + ' món mẫu xếp Thông', ...(missing.length ? ['thiếu ' + missing.length + ' món'] : []),
            ...(unplaced.length ? ['chưa xếp ' + unplaced.length + ' món'] : [])].join(' · ');
          result.append(el('span', S.sub, tom));
        }
        shown = start.stamp;
        const cancel = btn('Hủy', () => { if (cach.gon) button.focus({ preventScroll: true }); shown = null; result.replaceChildren(); }, 'nut-phu');
        if (!changed) result.append(el('div', S.sub, 'Bộ đang dùng đã xếp như cách này.'), cancel);
        else {
          const ap = btn('✓ Áp dụng', () => {
            if (cach.gon) button.focus({ preventScroll: true });
            const latest = state();
            if (!latest || latest.stamp !== start.stamp) { message(expired); return; }
            if (KM_TD.dang || inTrip()) { message('Đang bận. Hãy thử lại khi rảnh.'); return; }
            mauBoGiu();
            apDung(plan, { theoMau: true, diDuong: !!cach.them });
          }, 'nut-chinh');
          if (cach.gon) {
            const nut = el('div');
            nut.className = 'htt-km-action-pair';
            nut.append(ap, cancel);
            result.append(nut);
          } else result.append(row(ap, cancel));
        }
        if (cach.gon) result.append(fold('km_xem_bang', 'Chỉ số trước / sau', null, (b) => b.append(bang())),
          fold('km_xem_mon', 'Món gắn, món thiếu và ghi chú', null, (b) => b.append(...ghiChu())));
      } catch (err) { note(err); message('Không kiểm được cách xếp bằng game.'); }
      finally { button.disabled = false; out.removeAttribute('aria-busy'); if (cach.gon && bangPhim && document.activeElement === document.body) button.focus({ preventScroll: true }); }
    }, cach.gon ? 'nut-chinh' : 'nut-phu');
    if (boAct(ctxNow()?.run?.nhanVat) !== board) {
      button.disabled = true;
      message('Hãy chuyển sang Bộ ' + (board + 1) + ' trước khi xếp.');
    } else if (!ids.length && !displayed.ungXep?.length) {
      button.disabled = true;
      message('Mẫu này chưa có món ở cảnh giới hiện tại.');
    }
    out.append(button, result);
    return out;
  }
  function mauPanel(ctx, again) { const nv = ctx.run.nhanVat; const ct = ctx.content; const nBo = CFG.kmBoRieng === false ? 1 : Math.max(mauSoBo(nv), Number(safe(() => C('character/meridianLoadout').MERIDIAN_LOADOUT_SLOTS, 0)) || 0); const daMo = boDs(nv).length; const aBo = boAct(nv);
    const viewKey = JSON.stringify([seedKey(),ctx.run.kiep,aBo]);
    if (MAU_C.viewKey !== viewKey) { MAU_C.viewKey = viewKey; MAU_C.xem = aBo; }
    if (!Number.isInteger(MAU_C.xem) || MAU_C.xem >= nBo) MAU_C.xem = aBo; const M = mauCua(ctx, MAU_C.xem);
    const gan = M && M.bo !== aBo ? new Set([...boMon(nv)].filter(([, l]) => l.includes(M.bo + 1)).map(([id]) => id)) : new Set((nv.kinhMach.manh || []).map((q) => q.item)); const tui = (id) => (nv.tuiDo || {})[id] > 0; const bIds = new Set(safe(() => buildIds(), []) || []);
    const box = el('div', 'display:grid;gap:4px');
    if (nBo > 1) box.append(el('strong', '', 'Bộ kinh mạch'), chonNut([...Array(nBo).keys()].map((i) => [i, 'Bộ ' + (i + 1) + ' · ' + MT_TEN[mauHuong(nv, i).muc] + (i === aBo ? ' ✓' : i >= daMo ? ' 🔒' : '')]), (v) => MAU_C.xem === v, (v) => { MAU_C.xem = v; again(); }));
    box.append(huyChonHuong(ctx, MAU_C.xem, again));
    const maControl = MAU_C.xem !== aBo && huyChonMaMode(ctx, MAU_C.xem, again);
    if (maControl) box.append(maControl);
    if (CFG.kmMau === false) { box.append(el('div', S.sub, 'Build mẫu đang tắt nên không liệt kê món. Hướng tu ở trên vẫn dùng để chấm điểm.')); return box; }
    if (!M) { box.append(el('div', S.sub, 'Chưa xác định được hướng vì chưa vào tông. Chọn hướng ở trên.')); return box; }
    const planDk = M.bo === aBo ? nv.kinhMach.manh : boDs(nv)[M.bo]?.pieces || boDs(nv)[M.bo]?.manh || [];
    if (M.k !== '*' && M.muc !== 'dulich') box.append(fold('km_mau_dk', 'Điều kiện vận hành', null, (b) => b.append(huyDkBox(ctx, M.k, planDk, true))));
    if (M.muc === 'dulich') {
      box.append(el('div', S.sub, 'Tìm mảnh Liễm tức theo cảnh giới. Khi xếp, mod thử ghép với đồ đang có để giữ linh lực và tự vệ.'));
      if (!M.hasOwned) box.append(huyBao('trong', 'Chưa có món Liễm tức dùng được ở cảnh giới này.'));
      if (!M.ds.length) box.append(el('div', S.sub, 'Chưa tìm thấy món Liễm tức có nguồn cho cảnh giới này và kế tiếp.'));
    } else if (!M.ds.length) box.append(huyBao('trong', 'Chưa có món mẫu cho ' + M.ten + '. Tự xếp vẫn ưu tiên món đúng hướng này trong đồ bạn đang có.'));
    { const loai = huyMauLoaiChon(M, () => { doiLoaiMau(); again(); }); if (loai) box.append(loai); }
    box.append(fold('km_mau_mon', 'Danh sách món và nguồn kiếm', null, (box) => {
    if (M.tran?.dai) box.append(huyMauDaiBox(ctx, M));
    else if (M.tran) { const t = huyMauTranTxt(M.tran, M.k); box.append(el('div', S.sub, (t.yeu ? '⚠ ' : M.k === 'quy' ? '' : '✓ ') + t.text)); }
    else if (M.muc !== 'dulich') {
    box.append(el('div', S.sub, 'Bộ ' + (M.bo + 1) + ' · mục tiêu ' + MT_TEN[M.muc] + ' (' + Object.entries(MAU_SL[M.muc]).filter(([, n]) => n).map(([v, n]) => n + ' ' + MAU_VAI(v).toLowerCase()).join(', ') + ', cộng các bộ món). Build ' + M.ten + ' (' + M.tu + ')' + (M.combo ? ' · ưu tiên món lõi, dùng món thay thế khi cần' : '') + ' · đang ' + MAU_GD[M.gd] + '. Nguồn: wiki cộng đồng 0.3.2; điểm chiêu là ước lượng; bậc tông cần theo bảng PHAM_CAP_BAC của game (phẩm ≤2 Ngoại môn, ≤4 Nội môn, 5 Chân truyền; món riêng của tông ít nhất Nội môn). Mod vẫn chỉ gợi ý mua / tự xếp theo sức tính thật; món mẫu được xét trước và có dấu 📘.' + (M.boTong ? ' Đã bỏ ' + M.boTong + (safe(() => { const tm = rrTm(ctx.run); return tm && tm.co; }, false) ? ' món chỉ có ở bảo khố tông khác.' : ' món có bảo khố tông (chưa vào tông nên không xét).') : '')));
    box.append(el('div', S.sub, M.tc ? '🧬 Chọn theo tư chất: thể chất ' + (M.tc.ten || '?') + ' · màu ô đã thông: ' + (M.tc.chinh.join(', ') || 'chủ yếu Vô sắc') + '. Mỗi món ghi hệ số: màu (0,85–1,30 như game) và cộng uy theo thể chất.' + (M.tc.pp > 1 ? ' ⚠ Thể chất này bị tà công phản phệ ×' + M.tc.pp + ', đi đường tà sẽ mất máu nhiều hơn.' : M.tc.pp < 1 ? ' Thể chất này ít bị tà công phản phệ (×' + M.tc.pp + ').' : '') : (CFG.mauTuChat === false ? '🧬 Đang tắt chọn theo tư chất: dùng mẫu chung của phái.' : '🧬 Bản build mẫu này chưa có dữ liệu ứng viên, dùng mẫu chung của phái.')));
    if (M.ma) box.append(el('div', S.sub, 'Ma niệm · ' + HUY_MA_MODE[M.maMode] +
      ' · bộ chiêu gợi ý có nạp +' + num(M.ma.N, 1) + ' / đốt −' + num(M.ma.D, 1) +
      ' theo thông số món. Xếp theo mẫu để xem dự báo theo lưới Thông.'));
    }
    const sv = safe(() => G().shopView(), null);
    for (const g of [M.gd, M.gd + 1].filter((x) => MAU_GD[x])) { const L = M.ds.filter((x) => x.gd === g); const comboStage = M.combo && M.combo.giaiDoan[String(g)] || {}; const dauGiaMap = new Map(); for (const [id, nhom, phai] of M.muc !== 'dulich' && BUILD_MAU.dauGia?.[String(g)] || []) if (phai === '*' || phai === M.k) dauGiaMap.set(id, [id, nhom]); for (const [id, nhom] of comboStage.dauGia || []) dauGiaMap.set(id, [id, nhom]); const dauGia = [...dauGiaMap.values()]; if (!L.length && !M.combo && !dauGia.length) continue;
      box.append(el('div', 'font-weight:600;margin-top:4px', (g === M.gd ? 'Bây giờ · ' : 'Chuẩn bị · ') + MAU_GD[g] + (g > M.gd ? ' (chưa gắn được tới khi lên cảnh giới)' : '')));
      const bo = new Map(); for (const x of L) if (/^bo:/.test(x.vai)) { const t = x.vai.slice(3); if (!bo.has(t)) bo.set(t, []); bo.get(t).push(x.id); }
      for (const [t, ids] of bo) { const n = ids.filter((i) => gan.has(i) || tui(i)).length; box.append(el('div', S.sub, '• Bộ ' + t + ': có ' + n + '/' + ids.length + ' món' + (n === ids.length ? ' ✓' : ''))); }
      for (const x of L) { const it = ct.items.get(x.id); if (!it) continue; const d = el('div', 'margin:2px 0 2px 6px;line-height:1.4;' + F(12.5)); let st = '', go = null, kemNguon = false;
        const di = (g, id) => g?.n?.slot && g.n.slot !== ctx.run.viTri ? safe(() => diMon(ctx, g.n, id), null) : null, lenh = M.tran && huyLenhTran(M.k, it); let nguon = null;
        if (gan.has(x.id)) st = '✓ đang gắn'; else if (tui(x.id)) st = '✓ trong túi'; else { nguon = safe(() => huyNguonXep(ctx, x.id, sv), null); if (nguon) { st = nguon.txt; go = di(nguon, x.id); } else { const w = mauNguonWiki(ctx, x.id); st = (w.loai === 'khac' ? 'chưa dò thấy nơi đang bán · ' : '') + w.txt; kemNguon = true; } }
        d.append(el('span', null, (bIds.has(x.id) ? '🎯 ' : '') + MAU_VAI(x.vai) + (M.combo ? (x.db ? ' · Dị bảo' : x.loi ? ' · Lõi' : ' · Thay thế') : '') + (x.them ? ' · thêm khi còn ô trống' : x.nhom ? ' · ' + huyNhomTran(M.k, x.nhom) : '') + (lenh ? ' · ' + lenh : '') + ': ' + (it.ten || x.id) + ' (' + (PHAM[it.pham_cap] || '?') + ') — ' + st + (x.thayCho ? ' · dùng tạm thay ' + itemName(ctx, x.thayCho) : x.honCho ? ' · đang có nên dùng thay ' + itemName(ctx, x.honCho) : '') + (x.ly ? ' · ' + x.ly : '')));
        if (x.thay?.length && !gan.has(x.id) && !tui(x.id)) { d.append(el('div', S.sub, 'Thay được bằng: ' + x.thay.map((id) => itemName(ctx, id)).join(', ')));
          /* Mẫu dễ kiếm: món thay có nguồn chắc hơn món chính thì chỉ ra để mua trước. */
          if (M.loai === 'de' && g === M.gd && nguon?.hang !== 0) { const tot = x.thay.filter((id) => !gan.has(id) && !tui(id)).map((id) => [id, safe(() => huyNguonXep(ctx, id, sv), null)]).filter(([, y]) => y && y.hang < (nguon?.hang ?? 9)).sort((p2, q2) => p2[1].hang - q2[1].hang)[0];
            if (tot) { d.append(el('div', S.sub, 'Dễ lấy hơn lúc này: ' + itemName(ctx, tot[0]) + ' · ' + tot[1].txt)); const go2 = di(tot[1], tot[0]); if (go2) d.append(go2); } } }
        if (go) { go.style.marginLeft = '6px'; d.append(go); } box.append(d); if (kemNguon) { const gb = safe(() => nguonGameBox(ctx, x.id), null); if (gb) box.append(gb); } }
      if (M.combo) { const p = comboStage; const chosen = new Set(L.map((x) => x.id)); const details = el('details', 'margin:4px 0 4px 6px'); details.append(el('summary', 'cursor:pointer;' + F(12.5), 'Toàn bộ combo · lõi ' + (p.core || []).length + ' món · dị bảo ' + (p.diBao || []).length + ' lựa chọn · thay thế ' + (p.alternatives || []).length + ' món'));
        for (const [label, xs] of [['Lõi', p.core || []], ['Dị bảo', p.diBao || []], ['Thay thế', p.alternatives || []]]) { if (!xs.length) continue; const group = el('div', 'padding-left:8px'); group.append(el('div', 'font-weight:600;margin-top:3px', label)); for (const [id, vai] of xs) { const it = ct.items.get(id); if (!it || mauKhongTong(ctx, id)) continue; const state = chosen.has(id) ? '· mod đang chọn' : tui(id) ? '· có trong túi' : safe(() => nguonMon(ctx, id), null) ? '· có nguồn mua' : '· ' + mauNguonWiki(ctx, id).txt; group.append(el('div', 'line-height:1.35', MAU_VAI(vai) + ': ' + (it.ten || id) + ' — ' + state)); } details.append(group); } box.append(details); }
      if (dauGia.length) { const details = el('details', 'margin:4px 0 4px 6px'); details.append(el('summary', 'cursor:pointer;' + F(12.5), 'Đấu giá bổ trợ · ' + dauGia.length + ' món (không tính vào đồ gắn)')); details.append(el('div', S.sub, 'Nguồn đấu giá theo wiki; không đảm bảo có lô trong kỳ hiện tại. Các món này không được tự gắn hoặc tự mua.')); for (const [id, nhom] of dauGia) { const it = ct.items.get(id); if (!it) continue; const state = tui(id) ? '✓ trong túi' : mauNguonWiki(ctx, id).txt; details.append(el('div', 'line-height:1.35;padding-left:8px;' + F(12.5), '🔨 ' + nhom + ': ' + (it.ten || id) + ' (' + (PHAM[it.pham_cap] || '?') + ') — ' + state)); } box.append(details); }
    }
    box.append(el('div', S.sub, '🎯 = đang nằm trong build mục tiêu · 🛒 = tiệm tới được trong năm · 🏯 = bảo khố tông (kiểm cấp bậc thật khi mở Tàng Kinh Các).'));
    }));
    box.append(el('div', S.sub, '📥 ' + mauNguonTxt()), row(btn(MAU_NGUON.dangTai ? 'Đang tải…' : '📥 Tải lại build mẫu từ repo', async () => { const ok = await mauTaiRepo(true); toast(ok ? 'Đã tải build mẫu mới từ repo.' : 'Không tải được build mẫu: ' + (MAU_NGUON.loi || 'đã tắt') + '. Vẫn dùng bản đang có.'); again(); }, 'nut-nho')));
    return box; }
  const gopMon = (x) => (x.dong > 0.0005 ? x.dong : (x.gop || 0));   /* tm3-2000: % góp của 1 bước mua = bước biên (như lũy kế); bước biên ≈ 0 (món chỉ phát huy khi đủ bộ) thì lấy phần góp vào cả build */
  const muaKhoaOk = (ctx) => safe(() => muaKhoa(ctx) === MUA.k, false);
  function muaUngVien(ctx, sv, K, M0, co, nho) {
    const ct = ctx.content; const nv = ctx.run.nhanVat;
    /* Khi lập ngoài tiệm, kết quả thử lẻ có thể thuộc cảnh giới hoặc bộ đồ cũ. */
    const kq = muaKhoaOk(ctx) ? MUA.kq : new Map();
    const choGan = (id) => {
      const it = ct.items.get(id); if (!it) return false;
      const cgCan = safe(() => K.canhGioiDungManh(it), null);
      if (typeof cgCan === 'number' && (nv.canhGioi || 0) < cgCan) return false;
      const x = structuredClone({ tuiDo: { [id]: 1 }, natal: nv.natal, canhGioi: nv.canhGioi, kinhMach: { manh: [] } }); const e = safe(() => K.itemPlaceError(x, it, id, -1), null); return !(e && /cảnh giới|không phải/i.test(e)); };
    let cands = [...new Set([...(sv.offers || []).filter((o) => !chanMua(o)).map((o) => o.itemId), ...nho])].filter((id) => !co.has(id) && safe(() => K.laManh(ct.items.get(id)), false) && !M0.camMa(id) && !/cảnh giới|game không cho/.test((kq.get(id) || {}).ly || '') && choGan(id));
    const relevance = id => {
      const it = ct.items.get(id);
      if (M0.mt === 'dulich') return it?.bi_dong?.an_tuc || 0;
      if (M0.mt !== 'chien' || M0.maMode === 'can') return 0;
      const c = it?.chieu;
      return M0.maMode === 'giam' ? c?.dot || 0 : Math.max(c?.nap || 0, c?.ma_hoa ? 1 : 0);
    };
    cands.sort((a2, b2) => (relevance(b2) - relevance(a2)) || (((kq.get(b2) || {}).full || 0) - ((kq.get(a2) || {}).full || 0)) || ((ct.items.get(b2)?.pham_cap || 0) - (ct.items.get(a2)?.pham_cap || 0))); { const MAUc = safe(() => mauCua(ctx), null); if (MAUc) { const mc = cands.filter((id) => mauUuTien(MAUc, id)).slice(0, CFG.kmBamMau ? 14 : 8); cands = [...new Set([...mc, ...cands])]; } }   /* tm3: món build mẫu mua được xét trước (tối đa 8 chỗ), còn lại theo sức */ const tongCands = cands.length;
    return { cands: cands.slice(0, 20), tongCands };
  }
  async function muaCombo(ctx, sv0, manual = false) { if (!BUILD_OWNER.canBuild() || (!manual && huyBuildDaXoa(ctx))) return null; const sv = sv0 || MUA.sv; if (!sv) return null; const K = C('character/kinh_mach'); const ct = ctx.content; const nv = ctx.run.nhanVat; const M0 = kmMay(ctx, { kieu: 'ky' }); if (!M0) return null;
    /* Tính mất 5–12 giây. Trong lúc đó người chơi có thể đổi bộ, sang kiếp khác, xóa hoặc lập build khác: khi đó bỏ kết quả, không ghi vào bộ đang mở. */
    const dau = huyBuildDau(nv), ownership = BUILD_OWNER.stamp(); const conDung = () => BUILD_OWNER.stamp() === ownership && huyBuildDau(runNow()?.nhanVat) === dau;
    let buildDau = CFG.kmBuild; const duocGhi = () => !manual && conDung() && CFG.kmBuild === buildDau;
    const ghiBuild = (moi) => { if (duocGhi()) { CFG.kmBuild = buildDau = moi; saveCfg(); } };
    const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((q) => q.item)]);
    const B0c = manual ? null : CFG.kmBuild; let B0 = B0c && B0c.seed === seedKey() && (B0c.maMode || 'can') === M0.maMode && ((B0c.mt !== 'dulich' && M0.mt !== 'dulich') || B0c.mt === M0.mt) && (CFG.kmChot || (B0c.cg === (nv.canhGioi || 0) && B0c.mt === M0.mt)) ? B0c : null;   /* tm3-1700 (Huy): Giữ chốt build → giữ build dù đổi cảnh giới / mục tiêu */
    const nho = [...new Set([...Object.values((CFG.kmShops && CFG.kmShops.seed === seedKey() && CFG.kmShops.ds) || {}).flatMap((x) => Object.keys(x.of)), ...keIds(ctx), ...safe(() => dgIds(ctx), []), ...safe(() => tongKe(ctx).map((x) => x.id).filter((id) => { const t = tongNguon(ctx, id); return !!t && t.kip; }), [])])].filter((id) => safe(() => K.laManh(ct.items.get(id)), false) && !!nguonMon(ctx, id));   /* Huy: chỉ món mua được ở tiệm tới được */   /* + hàng dự đoán ở tiệm chưa mở */
    let { cands, tongCands } = muaUngVien(ctx, sv, K, M0, co, nho);
    const huong = huyHuongBo(ctx), path = huong.k;
    const currentDk = M0.mt === 'chien' ? huyBuildDieuKien(ctx, path) : null;
    const core = new Set(currentDk?.ids || []);
    const availableCore = [...core].filter(id => !co.has(id) && !M0.camMa(id) &&
      (safe(() => K.canhGioiDungManh(ct.items.get(id)), Infinity) ?? 0) <= nv.canhGioi && huyDkNguonChac(ctx, id, sv));
    cands = [...new Set([...availableCore, ...cands.filter(id => !core.has(id))])].slice(0, 20);
    if (B0 && !CFG.kmChot && B0.mua.some((id) => !co.has(id) && !(sv.offers || []).some((o) => o.itemId === id && !chanMua(o)) && !nguonMon(ctx, id))) { B0 = null; }   /* tm3: build cũ còn món không mua được ở đâu nữa (kệ đổi năm / quá xa) → lập lại */
    if (B0 && currentDk && (!huyDkGiuManh(currentDk, huyDkTheoPlan(ctx, path, B0.plan)) ||
      B0.mua.some(id => core.has(id) && !co.has(id) && !availableCore.includes(id)))) {
      if (CFG.kmChot) return { ds: [], tong: 0, gain: 0,
        ly: 'Build đã chốt cần kiểm lại mảnh bắt buộc hoặc nguồn; chưa đổi kế hoạch.' };
      B0 = null;
    }
    const thieu = B0 ? B0.mua.filter((id) => !co.has(id) && !M0.camMa(id)) : []; const allC = [...new Set([...cands, ...thieu])];
    const nv2 = structuredClone(nv); nv2.kinhMach.daLinhNgo = [...new Set([...(nv2.kinhMach.daLinhNgo || []), ...allC])]; for (const id of allC) { nv2.tuiDo[id] = Math.max(1, nv2.tuiDo[id] || 0); if (nv2.kinhMach.mastery) delete nv2.kinhMach.mastery[id]; } nv2.kinhMach.mastery = {};   /* Huy chọn "lâu dài thuần": mọi món tính như đã đủ lực */
    const M = kmMay({ ...ctx, run: { ...ctx.run, nhanVat: nv2 } }, { kieu: 'ky' }); const sim = structuredClone(nv2); const gop = (plan) => { sim.kinhMach.manh = plan.map((q) => ({ ...q })); const km = safe(() => M.tinh(sim), null); return km ? M.diem(km) : -1e12; }; const gopT = (plan) => { sim.kinhMach.manh = plan.map((q) => ({ ...q })); const km = safe(() => M.tinh(sim), null); return km ? M.diemThat(km) : -1e12; };   /* tm4: gop = điểm chọn (có cộng bám mẫu), gopT = sức thật để hiện % */
    const nvF = structuredClone(nv); nvF.kinhMach.mastery = {}; const d0 = M.diem(M.tinh(nvF)); const den = Math.max(1, Math.abs(d0)); const d0T = M.diemThat(M.tinh(nvF)); const denT = Math.max(1, Math.abs(d0T));
    let B = B0, doi = null;
    if (allC.length && !(CFG.kmChot && B0)) { const R = await M.giai(M.cheNghich === 'tranh', () => {}, 5000); if (!conDung()) return null; const resultDk = currentDk ? huyDkTheoPlan(ctx, path, R.plan) : null;
      const dNew = huyDkGiuManh(currentDk, resultDk) ? gop(R.plan) : -1e12; const dB = B0 ? gop(B0.plan) : -1e12;
      const gainCore = huyDkNhom(resultDk).filter(g => g.active?.length).length -
        huyDkNhom(currentDk).filter(g => g.active?.length).length;
      if (!B0 || dNew > dB + 1e-6 || gainCore > 0) { const mua = [...new Set(R.plan.map((q) => q.item).filter((id) => allC.includes(id)))];
        if (mua.length && dNew > -1e12 && (dNew > d0 + 1e-6 || gainCore > 0)) { B = { seed: seedKey(), bo: boAct(nv), kiep: ctx.run.kiep, cg: nv.canhGioi || 0, mt: M0.mt, maMode: M0.maMode, huong: huong.khoa, plan: R.plan.map((q) => ({ ...q })), mua, t: Date.now() }; if (gainCore > 0) doi = 'Ưu tiên mở thêm điều kiện vận hành bằng nguồn đã kiểm.'; else if (B0) doi = 'Đổi build: build mới có điểm cao hơn build cũ ~' + Math.round((dNew - dB) / Math.max(1, Math.abs(dB)) * 1000) / 10 + '%.'; ghiBuild(B); } } }
    /* Giữ nguyên mọi món trong plan được solver chọn: món đóng góp điểm nhỏ vẫn có thể cần để khép hình / tạo tổ hợp. */
    /* 7.2.3 (test 7.2.2: ngoài tiệm báo "không món nào mạnh hơn" còn trong Tàng Kinh Các cùng món +3,9–5%): bộ giải ghép 5 giây xếp lại từ đầu nên có khi không vượt cách đang gắn;
       trong tiệm có điểm từng món (muaThu, gắn thử vào cách đang gắn) làm phương án dự phòng, ngoài tiệm sau F5 thì chưa có. Giờ thiếu thì tự thử ≤ 10 món, tối đa ~6 giây. */
    const KQ2 = new Map(); if (!B && allC.length) { const muaK = safe(() => muaKhoa(ctx), null); const t1 = Date.now(); let nThu = 0;
      for (const id of allC) { if (Date.now() - t1 > 6000 || nThu >= 10) break; if (MUA.kq.has(id) && muaK === MUA.k) continue; nThu++; let x = null; try { x = await muaThu(ctx, id); } catch (e3) { x = null; } if (x && muaK === MUA.k) MUA.kq.set(id, x); if (x) KQ2.set(id, x); await new Promise((ok) => setTimeout(ok, 0)); } }
    if (!conDung()) return null;
    if (!B) { const le = [...(muaKhoaOk(ctx) ? MUA.kq : new Map()), ...KQ2].filter(([i2, v2]) => v2 && v2.tot && Array.isArray(v2.cfg) && huyDkGiuManh(currentDk, huyDkTheoPlan(ctx, path, v2.cfg)) && allC.includes(i2) && !co.has(i2)).sort((p2, q2) => (q2[1].full || 0) - (p2[1].full || 0))[0];   /* tm3-1845: bộ giải ghép (5 giây, xếp từ đầu) có khi không vượt được cách đang gắn dù có món lẻ tốt hơn → lấy món lẻ đó làm build */
      if (le) { B = { seed: seedKey(), bo: boAct(nv), kiep: ctx.run.kiep, cg: nv.canhGioi || 0, mt: M0.mt, maMode: M0.maMode, huong: huong.khoa, plan: le[1].cfg.map((q) => ({ ...q })), mua: [le[0]], t: Date.now(), le: true }; ghiBuild(B); } }
    const nODay = cands.filter((i2) => (sv.offers || []).some((o) => o.itemId === i2)).length, nXa = allC.length - nODay; const MAUx = safe(() => mauCua(ctx), null); const nMau = MAUx ? allC.filter((i2) => mauUuTien(MAUx, i2)).length : 0;
    const nguonDem = { tiem: 0, dg: 0, tong: 0, khac: 0 }; for (const i2 of allC) { if ((sv.offers || []).some((o) => o.itemId === i2)) continue; const n2 = safe(() => nguonMon(ctx, i2), null); if (!n2) nguonDem.khac++; else if (n2.loai === 'dg') nguonDem.dg++; else if (n2.loai === 'tong') nguonDem.tong++; else nguonDem.tiem++; };   /* 8.9.1: đếm theo nguồn để lý do nói rõ mod đã xét những nguồn nào */
    const lyKhong = 'đã xét ' + allC.length + (tongCands > cands.length ? '/' + tongCands : '') + ' món kinh mạch chưa có (' + nODay + ' ở tiệm đang mở; ngoài ra ' + nguonDem.tiem + ' ở tiệm khác tới kịp, ' + nguonDem.dg + ' đấu giá, ' + nguonDem.tong + ' bảo khố tông mình' + (MAUx ? '; ' + nMau + ' món build mẫu' : '') + '): không tìm được cách ghép nào có điểm cao hơn cách đang gắn (mục tiêu ' + (MT_TEN[M0.mt] || M0.mt) + ', tính khi đủ lực)';
    if (!B) return { ds: [], tong: 0, gain: 0, xet: allC.length, ly: allC.length ? lyKhong : 'không có món kinh mạch nào mua được để ghép (chưa có, không bị chặn điều kiện, gắn được ở cảnh giới này)', mt: MT_TEN[M0.mt] || M0.mt };
    const gia = new Map((sv.offers || []).filter((o) => !chanMua(o)).map((o) => [o.itemId, o.unitPrice || 0])); const dB = gop(B.plan);
    const giaMon = (id) => gia.has(id) ? gia.get(id) : ((ngMon(id) || {}).gia ?? 1e9); const NG = new Map(); const ngMon = (id) => { if (!NG.has(id)) NG.set(id, nguonMon(ctx, id)); return NG.get(id); }; const noiMon = (id) => gia.has(id) ? null : nguonTxt(ngMon(id));
    /* tm3 (Huy hỏi "sao chùy lại mua ①"): thứ tự mua theo LỢI ÍCH BIÊN từng bước, không theo "bỏ riêng món khỏi build đủ bộ" (cách cũ đẩy món chỉ phát huy khi đủ bộ lên đầu).
       Bước k: trạng thái = cách gắn của build chỉ giữ đồ đã có + các món đã chọn mua; trạng thái tốt nhất = max(đó, cách đang gắn). Mỗi bước chọn món tăng nhiều nhất trên mỗi CH; món ở cửa hàng khác xét sau cùng. */
    const MAUb = safe(() => mauCua(ctx), null); const coB = B.mua.filter((id) => co.has(id)); const conB = B.mua.filter((id) => !co.has(id)); const daCo = new Set(co);
    const trang = (them) => Math.max(d0, gop(B.plan.filter((q) => daCo.has(q.item) || them.has(q.item))));
    const csTr = (them) => { const pl = B.plan.filter((q) => daCo.has(q.item) || them.has(q.item)); sim.kinhMach.manh = pl.map((q) => ({ ...q })); return M.cs(safe(() => M.tinh(sim), null) || {}); };
    const chon = new Set(); let cur = trang(chon); const trangT = (them) => Math.max(d0T, gopT(B.plan.filter((q) => daCo.has(q.item) || them.has(q.item)))); let curT = trangT(chon); let csCur = M.cs(M.tinh(nvF) || {}); const buoc = []; let t0 = performance.now();
    const gfMon = new Map(conB.map((id) => [id, dB - gop(B.plan.filter((q) => q.item !== id))]));   /* tm3-1915: phần mỗi món góp vào cả build (bỏ nó ra thì mất bao nhiêu) */
    while (chon.size < conB.length) { let best = null;
      for (const id of conB) { if (chon.has(id)) continue; if (performance.now() - t0 > 30) { await new Promise((ok) => setTimeout(ok, 0)); t0 = performance.now(); }
        const th = new Set([...chon, id]); const v = trang(th); const g = giaMon(id); const diemB = (v - cur) / Math.max(1, g);
        const gf = (gfMon.get(id) || 0) / Math.max(1, g); const hon = (a, b) => (a.diemB > 1e-6) !== (b.diemB > 1e-6) ? a.diemB > 1e-6 : a.diemB > 1e-6 ? a.diemB > b.diemB : a.gf > b.gf; const ung = { id, v, diemB, gf }; if (!best || hon(ung, best)) best = ung; }   /* lẻ chưa món nào tăng → lấy món góp nhiều nhất vào cả build trên giá */
      chon.add(best.id); const cs2 = csTr(chon); const doi = Object.keys(cs2).map((k2) => [k2, (cs2[k2] || 0) - (csCur[k2] || 0)]).filter(([, d]) => Math.abs(d) >= 0.05).sort((a2, b2) => Math.abs(b2[1]) / (Math.abs(csCur[b2[0]]) + 1) - Math.abs(a2[1]) / (Math.abs(csCur[a2[0]]) + 1)).slice(0, 3).map(([k2, d]) => k2.toLowerCase() + ' ' + (d >= 0 ? '+' : '') + num(d, 1) + (M.DV[k2] || ''));
      const g0 = giaMon(best.id); const vT = trangT(chon); buoc.push({ gop: (gfMon.get(best.id) || 0) / den, thua: (gfMon.get(best.id) || 0) < 0.005 * den, id: best.id, ten: itemName(ctx, best.id) + (MAUb && mauUuTien(MAUb, best.id) ? ' 📘' : ''), dong: (vT - curT) / denT, luyKe: (vT - d0T) / denT, mau: !!(MAUb && mauUuTien(MAUb, best.id)), cs: doi, oDay: gia.has(best.id), noi: noiMon(best.id), slot: gia.has(best.id) ? null : (ngMon(best.id) || {}).slot || null, gia: g0 < 1e9 ? g0 : 0, co: false }); cur = best.v; curT = vT; csCur = cs2; }
    const ds = [...coB.map((id) => ({ id, ten: itemName(ctx, id) + (MAUb && mauUuTien(MAUb, id) ? ' 📘' : ''), co: true, dong: 0, luyKe: 0, cs: [], oDay: gia.has(id), gia: gia.get(id) || 0 })), ...buoc];
    const order = ds.map(x => x.id);
    if (JSON.stringify(B.thuTu) !== JSON.stringify(order)) {
      if (manual) B = { ...B, thuTu: order };
      else if (duocGhi()) { B.thuTu = order; saveCfg(); }
    }
    const vi = Number(sv.wallet) || 0; let cong = 0; const ng = Number(CFG.kmNguongMua) || 0;
    for (const x of ds) { if (x.co) continue; x.khongDang = ng > 0 && x.gia > 0 && (gopMon(x) * 100) / x.gia * 100 < ng;   /* tm3-1945: theo phần góp vào cả build, không chỉ bước biên */ if (x.oDay) { cong += x.gia; x.du = cong <= vi; } }
    { const st = (AUTO.stM || {}).tong; MUA.chNam = st && st.nam >= 0.2 && st.ch > 0 ? st.ch / st.nam : null; }
    if (!conDung()) return null;
    return { ...(manual ? { plan: B } : {}), ds, tong: cong, vi, dv: sv.currency === 'cong_hien' ? 'CH' : 'linh thạch', gain: (gopT(B.plan) - d0T) / denT, bamMau: !!M.bamMau, moi100: cong > 0 ? ds.filter((x) => !x.co && x.oDay).reduce((t, x) => t + gopMon(x), 0) * 100 / cong * 100 : null,   /* tm3-1945: chỉ phần của món ở tiệm này */ tongAll: ds.filter((x) => !x.co).reduce((t, x) => t + (x.gia || 0), 0),   /* tm3-1930: trước thiếu ×100 (lệch 100 lần) */ mt: MT_TEN[M0.mt] || M0.mt, doi, xong: ds.filter((x) => x.co).length };
  }
  async function muaChay() { if (!BUILD_OWNER.canBuild() || MUA.dang) return; MUA.dang = true;
    try { while (BUILD_OWNER.canBuild() && MUA.q.length) { const ctx = ctxNow(); if (!ctx) break; const k = muaKhoa(ctx); if (k !== MUA.k) { MUA.k = k; MUA.kq.clear(); }
        const id = MUA.q.shift(); if (MUA.kq.has(id)) continue; let x = null; try { x = await muaThu(ctx, id); MUA.loi = ''; } catch (e1) { MUA.loi = String((e1 && e1.message) || e1).slice(0, 120); x = { tot: false, ly: 'lỗi khi tính: ' + MUA.loi }; } if (MUA.k !== k) continue; MUA.kq.set(id, x || { tot: false, ly: 'bộ tính kinh mạch không chạy được (game thiếu hàm kinh mạch)' });
        safe(vdQuet); await new Promise((ok) => setTimeout(ok, 30)); }
      { const ctx = ctxNow(); const kc = comboKhoa(); if (BUILD_OWNER.canBuild() && ctx && !MUA.manualBusy && MUA.sv && !huyBuildDaXoa(ctx) && (!MUA.combo || MUA.combo.key !== kc)) { MUA.comboDang = true; safe(vdQuet); let cb = null; try { cb = await muaCombo(ctx); } catch (e2) { cb = { ds: [], ly: 'lỗi: ' + String((e2 && e2.message) || e2).slice(0, 100) }; } if (BUILD_OWNER.canBuild()) MUA.combo = { ...(cb || { ds: [] }), key: kc, seed: seedKey(), cg: (ctx.run.nhanVat.canhGioi || 0) }; MUA.comboDang = false; safe(vdQuet); } }
    } catch (e) { note(e); } finally { MUA.dang = false; MUA.comboDang = false; } }
  function muaQuet() { if (CFG.vienMua === false) return;
    const TRm = manTrade().filter((m) => m.kieu === 'mua'); if (TRm.length) return muaQuetTrade(TRm);
    const nut = huyNhanRieng(NHAN_MUA);
    if (!nut.length) return; const ctx = ctxNow(); if (!ctx) return; const ct = ctx.content; const K = C('character/kinh_mach'); if (!K.laManh) return;
    if (MUA.ct !== ct) { MUA.ct = ct; MUA.ten = new Map(); for (const it of ct.items.values()) if (it && it.ten) MUA.ten.set(norm(it.ten), it.id); }
    const k = muaKhoa(ctx); if (k !== MUA.k) { MUA.k = k; MUA.kq.clear(); MUA.base = null; MUA.q = []; }
    const roots = new Set(); for (const b of nut) { let r0 = b; for (let i = 0; i < 10 && r0.parentElement && r0.parentElement !== document.body; i++) { r0 = r0.parentElement; if (r0.querySelectorAll('img,[style*="background-image"]').length >= 3) break; } if (r0 !== document.body) roots.add(r0); }
    const nv = ctx.run.nhanVat; const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((p) => p.item)]);
    const TT2 = { o: 0, nhan: 0, mon: 0, xong: 0, tot: 0, mo: 0 };
    for (const root of roots) for (const x0 of oTrongRoot(root, MUA.ten, ct)) { TT2.o++; if (!x0.ids.length) continue; TT2.nhan++; const cand = x0.ids.filter((i) => !co.has(i) && safe(() => K.laManh(ct.items.get(i)), false)); if (cand.length > 1) TT2.mo++; if (cand.length !== 1) continue; const id = cand[0]; TT2.mon++;
      const kq = MUA.kq.get(id); if (!kq) { if (!MUA.q.includes(id)) MUA.q.push(id); continue; } TT2.xong++; if (!kq.tot) continue; TT2.tot++;
      const o = x0.o; if (!o || o.getAttribute('data-htt-mua')) continue;
      let gia = null; for (let x = o, i = 0; x && i < 4; x = x.parentElement, i++) { const m = /([\d.,]+)\s*(CH|linh thạch|LT)\b/i.exec(x.textContent || ''); if (m) { gia = { n: Number(m[1].replace(/[.,]/g, '')), dv: /CH/i.test(m[2]) ? 'CH' : 'LT' }; break; } if ((x.textContent || '').length > 60) break; }
      const coN = gia ? (gia.dv === 'CH' ? Number(nv.congHien) || 0 : Number(nv.linhThach) || 0) : null;
      o.setAttribute('data-htt-mua', '⬆' + Math.round(kq.gain * 100) + '%'); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1');
      if (!o.getAttribute('title') || o.getAttribute('data-htt-don-tip')) { o.setAttribute('title', '⬆ Đáng lấy: mạnh hơn ~' + Math.round(kq.gain * 100) + '% (mục tiêu ' + kq.mt + ')' + (kq.ds.length ? ' · ' + kq.ds.join(', ') : '') + (kq.thay.length ? '\nThay ra: ' + kq.thay.join(', ') : '\nGắn thêm, không phải tháo món nào') + (kq.moi ? '\n(Món mới gắn chỉ 50% lực, đeo lâu mới đủ; số trên đã tính vậy)' : '') + (gia ? '\nGiá ' + num(gia.n) + ' ' + gia.dv + ' · đang có ' + num(coN) + (coN < gia.n ? ' (thiếu ' + num(gia.n - coN) + ')' : ' (đủ)') : '')); o.setAttribute('data-htt-don-tip', '1'); } }
    MUA.tt = { ...TT2, man: roots.size, luc: Date.now() }; if (MUA.q.length && !MUA.dang) setTimeout(() => safe(muaChay), 300); }
  /* tm3 (Huy dùng cả PC lẫn điện thoại): điện thoại không có rê chuột → ngoài title, lời mod hiện ngay trong khung chi tiết của game khi CHẠM chọn 1 ô,
     và một dòng trạng thái ở đầu danh sách (đang tính bao nhiêu món, bao nhiêu món đáng lấy). */
  function muaMoTa(kq, of, sv, nv) { if (!kq) return { t: '🧭 Mod đang tính món này… (món phẩm cao được tính trước)', c: '#7a6a4a' };
    if (!kq.tot) return { t: '🧭 Mod không gợi ý: ' + kq.ly, c: '#7a6a4a' };
    const dv = of && of.currency === 'cong_hien' ? 'CH' : 'LT'; const gia = of ? of.unitPrice : null; const coN = of ? (sv && sv.wallet !== undefined ? sv.wallet : (dv === 'CH' ? nv.congHien : nv.linhThach)) : null;
    return { c: '#1e8e3e', t: '⬆ Đáng lấy: khi đủ lực mạnh hơn ~' + Math.round(kq.full * 100) + '%' + (kq.moi ? ' (mới gắn chỉ 50% lực, lúc đầu ' + (kq.gain >= 0 ? '+' : '') + Math.round(kq.gain * 100) + '%)' : '') + ' (mục tiêu ' + kq.mt + ')' + (kq.ds.length ? ' · ' + kq.ds.join(', ') : '') + (kq.thay.length ? '\nThay ra: ' + kq.thay.join(', ') : '\nGắn thêm, không phải tháo món nào') + (kq.nghich ? '\n⚠ Cách gắn này gây thêm nghịch kinh mạch' : '') + (gia !== null ? '\nGiá ' + num(gia) + ' ' + dv + ' · đang có ' + num(coN) + (coN < gia ? ' (thiếu ' + num(gia - coN) + ')' : ' (đủ)') : '') };
  }
  /* số thứ tự mua của build: chỉ đếm món CHƯA có (theo túi + kinh mạch lúc này), không theo vị trí trong danh sách build */
  function muaSoBuoc(CB, co0) { const m = new Map(); let n = 0; CB.ds.forEach((x, i) => { if (m.has(x.id)) return; const da = co0(x.id); m.set(x.id, { i, so: da ? -1 : n }); if (!da) n++; }); m.con = n; return m; }
  function muaQuetTrade(TRm) { const ctx = ctxNow(); if (!ctx) return; const ct = ctx.content; const K = C('character/kinh_mach'); const nv = ctx.run.nhanVat;
    const co0 = (id2) => (nv.tuiDo || {})[id2] > 0 || (nv.kinhMach.manh || []).some((p) => p.item === id2);
    const sv = safe(() => G().shopView(), null); const offers = new Map(((sv && sv.offers) || []).map((x) => [x.itemId, x])); const ok = offers.size ? new Set(offers.keys()) : null; MUA.sv = sv;
    safe(() => shopNho(sv));
    safe(() => { if (!sv || sv.currency !== 'linh_thach' || !Array.isArray(sv.offers)) return; const T0 = CFG.kmGiaThay = CFG.kmGiaThay || {}; let doi = false; for (const o of sv.offers) if (o && o.itemId && o.unitPrice > 0 && !(T0[o.itemId] && T0[o.itemId].seed === seedKey() && T0[o.itemId].gia === o.unitPrice)) { T0[o.itemId] = { seed: seedKey(), gia: o.unitPrice }; doi = true; } if (doi) { const ks = Object.keys(T0); if (ks.length > 600) for (const k2 of ks.slice(0, ks.length - 600)) delete T0[k2]; saveCfg(); KE.k = ''; } });
    safe(() => { const a = ctx.run.active; if (!a || !sv || sv.currency !== 'linh_thach' || !Array.isArray(sv.offers)) return; const x = (keDuDoan(ctx) || []).find((d) => d.shop === a.id && d.slot === (a.slot || ctx.run.viTri)); if (!x) return;   /* tm3-1915: học hệ số giá thật / giá gốc của tiệm này */
      const R = []; for (const m of x.mon) { const o = sv.offers.find((y) => y.itemId === m.id); if (o && o.unitPrice > 0 && m.goc > 0) R.push(o.unitPrice / m.goc); } if (R.length < 2) return; R.sort((p2, q2) => p2 - q2); const med = Math.round(R[Math.floor(R.length / 2)] * 1000) / 1000;
      const HS = CFG.kmGiaHs = CFG.kmGiaHs || {}; if (HS[a.id] === med) return; HS[a.id] = med; const v = Object.keys(HS).filter((k2) => k2 !== '_').map((k2) => HS[k2]); HS._ = Math.round(v.reduce((t, y) => t + y, 0) / v.length * 1000) / 1000; saveCfg(); KE.k = ''; });
    const k = muaKhoa(ctx); if (k !== MUA.k) { MUA.k = k; MUA.kq.clear(); MUA.base = null; MUA.q = []; }
    const CBdung = MUA.combo && MUA.combo.key === comboKhoa() ? MUA.combo : null;
    /* tm3 (Huy: mua xong thì nhãn sai): mua 1 món → túi đổi, danh sách cửa hàng đổi → build cũ hết khóa và đang tính lại. Trong lúc đó vẫn dùng tạm build cũ (cùng kiếp, cùng cảnh giới),
       món vừa mua coi là đã có (✓), các bước còn lại đánh số lại ①②… theo món CHƯA có, để nhãn không nhảy sang gợi ý lẻ hay lệch số. */
    const CBtam = !CBdung && MUA.combo && MUA.combo.ds && MUA.combo.ds.length && MUA.combo.seed === seedKey() && (CFG.kmChot || MUA.combo.cg === (nv.canhGioi || 0)) ? MUA.combo : null; const CB = CBdung || CBtam;
    const soB = CB ? muaSoBuoc(CB, co0) : new Map(); const hang = new Map([...soB].filter(([, v]) => v.so >= 0).map(([id2, v]) => [id2, v.i]));
    const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((p) => p.item)]);
    const TT2 = { o: 0, nhan: 0, mon: 0, xong: 0, tot: 0, mo: 0, chan: 0, cach: 'ui-trade' };
    const tip = (o, t) => { if (o.getAttribute('data-htt-mua') || (o.getAttribute('title') && !o.getAttribute('data-htt-don-tip'))) return; o.setAttribute('title', t); o.setAttribute('data-htt-don-tip', '1'); };
    MUA.bo = []; const moTa = new Map();
    for (const m of TRm) for (const o of m.tiles) { TT2.o++; const id = tileId(o, ok); o.setAttribute('data-htt-id', id || '?'); if (!id) { tip(o, '🧭 Mod không nhận ra món ở ô này.'); continue; } TT2.nhan++;
      if (!K.laManh || !safe(() => K.laManh(ct.items.get(id)), false)) { moTa.set(id, { t: '🧭 Không phải món gắn kinh mạch: mod không so.', c: '#7a6a4a' }); continue; }
      if (co.has(id)) { const trongB = CB && soB.has(id); const x = { t: trongB ? '✓ Đã có món này, nó thuộc build mục tiêu (không cần mua thêm).' : '🧭 Mod không gợi ý: đã có món này (trong túi hoặc đang gắn).', c: trongB ? '#1e8e3e' : '#7a6a4a' }; moTa.set(id, x); if (trongB) danVien(o, 'data-htt-combo', '✓', x.t); else tip(o, x.t); continue; }
      { const of0 = offers.get(id); if (chanMua(of0)) { TT2.chan++; const x = { t: '🧭 Mod bỏ qua, chưa đủ điều kiện mua: ' + of0.lockedReason, c: '#7a6a4a' }; moTa.set(id, x); tip(o, x.t); continue; } }
      TT2.mon++;
      const kq = MUA.kq.get(id); if (!kq && !MUA.q.includes(id)) MUA.q.push(id); if (kq) TT2.xong++; if (kq && kq.tot) TT2.totAll = (TT2.totAll || 0) + 1;
      const x = muaMoTa(kq, offers.get(id), sv, nv); const coBuild = !!(CB && CB.ds.length);
      if (hang.has(id)) { const n0 = hang.get(id); const h = CB.ds[n0]; x.t = '🎯 Mua bước ' + SO_TRON[soB.get(id).so] + ' (' + (soB.get(id).so + 1) + '/' + soB.con + ' món còn thiếu) của build mục tiêu' + (CBtam ? ' (đang tính lại sau khi mua, số liệu tạm)' : '') + ': mua tới bước này thì ' + (h.dong >= 0 ? '+' : '') + Math.round(h.dong * 1000) / 10 + '% (lũy kế ' + (h.luyKe >= 0 ? '+' : '') + Math.round(h.luyKe * 1000) / 10 + '% so với đang gắn, khi đủ lực)' + (h.cs && h.cs.length ? ' · ' + h.cs.join(', ') : '') + (h.dong <= 0.001 ? '\nMua riêng bước này chưa thấy lợi: nó chỉ phát huy khi gắn cùng các món ở bước sau (cùng hệ / chỗ xếp).' : '') + (h.du === false ? '\nChưa đủ tiền.' : '') + '\n' + x.t; x.c = '#1e8e3e'; o.setAttribute('data-htt-combo', 'Mua' + SO_TRON[soB.get(id).so]); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-don-rel', '1'); }
      else if (coBuild && kq && kq.tot) { x.t = '🧭 Lẻ thì mạnh hơn ~' + Math.round((kq.full || 0) * 100) + '%, nhưng KHÔNG nằm trong build mục tiêu (về sau sẽ bị thay ra) nên mod không gợi ý mua.'; x.c = '#7a6a4a'; }
      moTa.set(id, x);
      if (!kq) { tip(o, x.t); continue; }
      if (coBuild && !hang.has(id)) { tip(o, x.t); continue; }   /* có build: chỉ viền món thuộc build */
      if (!kq.tot) { tip(o, x.t); MUA.bo.push({ id, ten: itemName(ctx, id), pc: ct.items.get(id)?.pham_cap || 0, ly: kq.ly }); continue; } TT2.tot++; if (o.getAttribute('data-htt-mua')) continue;
      danVien(o, 'data-htt-mua', '⬆' + Math.round(kq.full * 100) + '%', x.t); }
    const MAUs = safe(() => mauCua(ctx), null); MUA.q.sort((a2, b2) => ((MAUs && mauUuTien(MAUs, b2) ? 1 : 0) - (MAUs && mauUuTien(MAUs, a2) ? 1 : 0)) || (ct.items.get(b2)?.pham_cap || 0) - (ct.items.get(a2)?.pham_cap || 0));   /* phẩm cao tính trước; tm3: món build mẫu trước nữa */
    let mauN = 0; if (MAUs) for (const [id2, x2] of moTa) { const t2 = mauNhan(MAUs, id2); if (!t2) continue; if (!co.has(id2)) mauN++; if (x2.t.indexOf('📘') < 0) x2.t += '\n' + t2 + (co.has(id2) ? '' : '. Có dấu 📘 nhưng mod vẫn chỉ gợi ý mua khi tính ra mạnh hơn thật.'); }
    MUA.tt = { ...TT2, man: TRm.length, luc: Date.now() }; if ((MUA.q.length || (!CB && TT2.mon)) && !MUA.dang) setTimeout(() => safe(muaChay), 300);
    for (const m of TRm) {
      /* dòng trạng thái ở đầu danh sách */
      const loc = m.d.querySelector('.ui-trade-filters'); if (loc) { let chip = m.d.querySelector('[data-htt-chip]'); if (!chip) { chip = el('div', 'flex:1 1 100%;width:100%;font-size:12px;line-height:1.35;color:#1e5e2e;padding:2px 2px 0;white-space:pre-line;overflow-wrap:anywhere'); chip.setAttribute('data-htt-chip', '1'); loc.append(chip); }
        const tChip = '🧭 Hộ đạo ' + VER + ': ' + (TT2.mon ? 'đã tính ' + TT2.xong + '/' + TT2.mon + ' món kinh mạch mua được · ' + (CB && CB.ds && CB.ds.length ? (TT2.totAll || 0) + ' món mạnh hơn nếu mua lẻ (có build nên chỉ viền món thuộc build)' : TT2.tot + ' món đáng lấy (viền xanh)') + (TT2.chan ? ' · loại ' + TT2.chan + ' món chưa đủ điều kiện mua' : '') + (MUA.dang || MUA.q.length ? ' · đang tính…' : '') : (TT2.nhan ? 'không có món kinh mạch nào mua được mà bạn chưa có' + (TT2.chan ? ' (loại ' + TT2.chan + ' món chưa đủ điều kiện mua)' : '') : 'chưa đọc được ô nào')) + (mauN ? ' · 📘 ' + mauN + ' món của build mẫu ' + MAUs.ten : '') + '. Chạm 1 ô để xem lý do.'  + (MUA.loi ? ' Lỗi: ' + MUA.loi : '')
          + (MUA.comboDang && !CB ? '\n🎯 Đang tính build mục tiêu (tối đa ~5 giây)…' : CB ? (CB.ds.length ? '\n' + CB.ds.map((x) => { const cx = soB.get(x.id) || { so: -1 }; return [x, cx.so < 0, cx.so]; }).map(([x, daCo, so]) => '\u0001' + (daCo ? '✓ ' + x.ten : 'Mua' + SO_TRON[so] + ' ' + x.ten + ' · ' + (x.luyKe >= 0 ? '+' : '') + (Math.round(x.luyKe * 1000) / 10 + '').replace('.', ',') + '%' + (Math.abs(x.dong || 0) < 0.0005 && so < soB.con - 1 ? ' (cần món sau)' : '') + ' · ' + (x.oDay ? 'tiệm này ' + num(x.gia) + (x.du === false ? ' (thiếu tiền)' : '') : ((x.noi || 'tiệm khác').split(' · ')[0]) + (x.gia ? (/dự đoán/.test(x.noi || '') ? ' ~' : ' ') + num(x.gia) : '')) + (x.khongDang ? ' · ⚠ dưới ngưỡng' : '') + (x.thua ? ' · ⚠ gần như không góp' : ''))).join('\n') + (CB.tong && CB.vi < CB.tong ? '\nTiệm này cần ' + num(CB.tong) + ', thiếu ' + num(CB.tong - CB.vi) + ' ' + CB.dv + (MUA.chNam ? ' (~' + num((CB.tong - CB.vi) / MUA.chNam, 1) + ' năm tông vụ)' : '') : '') + (CFG.kmChot && soB.con > 0 && CB.ds.filter((x) => !x.co && !co0(x.id)).every((x) => !x.oDay && /không còn tiệm/.test(x.noi || '')) ? '\n⚠ Món còn thiếu hết nguồn năm nay → Lập lại build (mục Kinh mạch)' : '') + (CB.doi ? '\n🔄 ' + CB.doi : '') : '\n🎯 Build: ' + (CB.ly || 'không mạnh hơn cách đang gắn') + '.') : '');

        /* tm3 (rà soát UI, điện thoại): dòng đầu luôn hiện; lộ trình build + chú giải gập lại, chạm để mở (nhớ trạng thái) */

        if (!chip.querySelector('[data-p]')) { chip.textContent = ''; const p1 = el('div'); p1.setAttribute('data-p', '1'); const dt = document.createElement('details'); dt.open = false;   /* tm3-2215: mỗi lần mở tiệm đều gập */ dt.addEventListener('toggle', () => { MUA.chipMo = dt.open; }); const sm = document.createElement('summary'); sm.style.cssText = 'cursor:pointer;font-weight:600;padding:2px 0'; const bd = el('div', 'white-space:pre-line;padding:2px 0 2px 6px'); dt.append(sm, bd); chip.append(p1, dt); }

        { const i0 = tChip.indexOf('\n'); const l1Dai = i0 < 0 ? tChip : tChip.slice(0, i0); const con = [(MUA.loi ? '⚠ Lỗi tính: ' + MUA.loi : ''), (mauN ? '📘 ' + mauN + ' món build mẫu ' + MAUs.ten : ''), (i0 < 0 ? '' : tChip.slice(i0 + 1))].filter(Boolean).join('\n');   /* tm3-2215 (Huy: loãng, che lưới món): bỏ dòng lặp + chú giải (chú giải ở mục Kinh mạch của mod) */   /* tm3-2115 (Huy: rối mắt): dòng đầu gọn, chi tiết vào phần gập; lỗi xếp kinh mạch chỉ ở mục Kinh mạch */
          const nDang = CB && CB.ds && CB.ds.length ? (TT2.totAll || 0) : TT2.tot; const l1 = '🧭 ' + VER + ' · ' + (TT2.mon ? TT2.xong + '/' + TT2.mon + ' món đã tính' + (nDang ? ' · ' + nDang + ' món mạnh hơn' + (CB && CB.ds && CB.ds.length ? ' nếu mua lẻ (chỉ món build có nhãn)' : '') : '') : 'không có món kinh mạch mới') + (MUA.dang || MUA.q.length ? ' · đang tính…' : '') + (KM_LOI ? ' · ⚠ kinh mạch: xem mục Kinh mạch của mod' : '') + (MUA.loi ? ' · lỗi tính' : '');

          const tSum = MUA.comboDang && !CB ? '🎯 Đang tính build mục tiêu…' : CB && CB.ds.length ? '🎯 Build' + (CFG.kmChot ? ' 🔒' : '') + (CB.bamMau ? ' 📘' : '') + ' · ' + (soB.con ? 'còn ' + soB.con + ' món' : 'đủ ✓') + (CB.gain < -0.0005 ? ' · YẾU hơn ~' + (Math.round(-CB.gain * 1000) / 10 + '').replace('.', ',') + '%, nên Lập lại' : CB.gain < 0.0005 ? ' · ngang đang gắn' : ' · +' + (Math.round(CB.gain * 1000) / 10 + '').replace('.', ',') + '%') + (CB.tongAll && soB.con ? ' · ~' + num(CB.tongAll) + (CB.dv === 'CH' ? ' CH' : ' LT') : '') + (CBtam ? ' (đang tính lại)' : '') : '🎯 Build: ' + (CB ? 'không có build mạnh hơn' : 'chưa có');

          const p1 = chip.querySelector('[data-p]'), sm = chip.querySelector('summary'), bd = chip.querySelector('details > div'); if (p1.textContent !== l1) p1.textContent = l1; if (sm.textContent !== tSum) sm.textContent = tSum; if (bd.getAttribute('data-k') !== con) { bd.setAttribute('data-k', con); bd.textContent = ''; bd.style.whiteSpace = 'normal'; for (const l of con.split('\n')) { if (l.charAt(0) === '\u0001') { const [a1, b1] = l.slice(1).split('\u0002'); const r = el('div', 'padding:3px 0 3px 4px;border-top:1px solid rgba(0,0,0,.12)'); r.append(el('div', 'font-weight:600', a1)); if (b1) r.append(el('div', 'font-size:11.5px;opacity:.8;padding-left:14px', b1)); bd.append(r); } else bd.append(el('div', 'padding:2px 0;white-space:pre-line', l)); } }   /* tm3-1715 (Huy): mỗi món 1 hàng, nơi mua / giá ở dòng nhỏ bên dưới */ } }
      /* lời mod trong khung chi tiết của ô đang chọn (chạm trên điện thoại / bấm trên PC) */
      const sel = m.d.querySelector('.ui-item-tile[aria-pressed="true"]'); const info = m.d.querySelector('.ui-trade-detail-info'); const x0 = sel && info ? moTa.get(tileId(sel, ok)) : null;
      const cu = m.d.querySelector('[data-htt-ly]'); if (cu && (!x0 || cu.textContent !== x0.t || cu.parentElement !== info)) cu.remove();
      if (x0 && !(m.d.querySelector('[data-htt-ly]'))) { const x = x0; { const d = el('div', 'white-space:pre-line;margin-top:6px;padding:6px 8px;border-radius:6px;border:1px solid ' + x.c + ';color:' + x.c + ';font-size:12.5px;line-height:1.4', x.t); d.setAttribute('data-htt-ly', '1'); info.append(d); } } } }
  // dò đấu giá dự đoán: __HTT_DG() — các kỳ đấu giá tính được, lô nào, tới kịp không
  safe(() => { window.__HTT_DG = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; DG.k = ''; const ds = dgDuDoan(ctx); const K = C('character/kinh_mach'); const ten = (id) => itemName(ctx, id);
    return { bat: CFG.kmDauGia !== false, loi: DG.loi, ms: DG.ms, han_nam: dgHan(), nam: ctx.run.nam, so_ky: ds.length, ky: ds.map((x) => ({ ten: x.ten, loai: x.kind, tu: x.tu, den: x.den, di_nam: x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot), so_lo: x.mon.length, kinh_mach: x.mon.filter((m) => safe(() => K.laManh(ctx.content.items.get(m.id)), false)).map((m) => ten(m.id) + ' khởi ' + m.bd + ' trần ' + m.tran + (dgNguon(ctx, m.id).some((z) => z.slot === x.slot && z.nam === x.tu) ? ' ✓kịp' : ' ✗')) })) }; }; });
  // dò nguồn mọi món kinh mạch: __HTT_NGUON() — món nào có nguồn gì (tiệm thấy / dự đoán / đấu giá / bảo khố tông mình), tới kịp không, và vì sao bị loại khỏi nhóm xét của build mục tiêu
  safe(() => { window.__HTT_NGUON = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; const K = C('character/kinh_mach'); const ct = ctx.content; const nv = ctx.run.nhanVat; const co = new Set([...Object.keys(nv.tuiDo || {}).filter((i) => nv.tuiDo[i] > 0), ...((nv.kinhMach && nv.kinhMach.manh) || []).map((q) => q.item)]);
    const ids = [...new Set([...Object.values((CFG.kmShops && CFG.kmShops.seed === seedKey() && CFG.kmShops.ds) || {}).flatMap((x) => Object.keys(x.of)), ...keIds(ctx), ...dgIds(ctx), ...tongKe(ctx).map((x) => x.id)])].filter((i) => ct.items.has(i) && safe(() => K.laManh(ct.items.get(i)), false));
    const out = ids.map((i) => { const n = nguonMon(ctx, i); const it = ct.items.get(i); return { ten: it.ten, pham: it.pham_cap, cg: it.canh_gioi, co: co.has(i), nguon: n ? n.loai + ' · ' + n.ten + ' · đi ' + (n.y == null ? '?' : Math.round(n.y * 100) / 100) + ' năm · ' + n.gia + ' ' + n.dv : null }; });
    return { tong_mon_kinh_mach_co_nguon: ids.length, co_nguon_toi_kip: out.filter((x) => x.nguon && !x.co).length, da_co: out.filter((x) => x.co).length, mon: out.filter((x) => !x.co) }; }; });
  // dò giá thật: __HTT_GIATHAT('tên món') — mọi tiệm dự đoán có món đó (năm nay + năm tới đã tính), kèm kết quả viewShop (giá thật / khóa / hàng giả); dùng để so với tiệm thật khi tới nơi
  safe(() => { window.__HTT_GIATHAT = (q) => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; const ct = ctx.content; const it = [...ct.items.values()].find((x) => x.id === q || String(x.ten || '').toLowerCase().includes(String(q || '').toLowerCase())); if (!it) return 'không thấy món ' + q; const out = [];
    for (const dy of [0, ...KS.ready]) for (const x of keDuDoan(ctx, dy)) { const m = x.mon.find((z) => z.id === it.id); if (!m) continue; const c = { loai: dy ? 'sau' : 'du', shop: x.shop, slot: x.slot, nam: x.nam, y: x.slot === ctx.run.viTri ? 0 : travelY(ctx, x.slot) }; const v = safe(() => giaThat(ctx, c, it.id), null); const mp = safe(() => giaThatMap(ctx, x.shop, x.slot, dy ? x.nam + 0.01 : ctx.run.nam), null); out.push({ tiem: x.ten, nam: x.nam, di_nam: c.y, gia_uoc: m.gia, kq: v === 'bo' ? 'BỎ (khóa cứng / hàng giả)' : v, thong_tin: mp && mp.get(it.id) || (mp ? 'viewShop không có món này' : 'viewShop không đọc được') }); }
    return { mon: it.ten, nguon_chon: nguonMon(ctx, it.id), cac_tiem: out, nam_toi_da_tinh: [...KS.ready] }; }; });
  // dò bảo khố tông mình: __HTT_TONG() — kệ thật của game cho tông của nhân vật (rỗng nếu chưa vào tông)
  safe(() => { window.__HTT_TONG = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; TG.k = ''; const ds = tongKe(ctx); const K = C('character/kinh_mach'); const tm = ctx.run.tongMon || null;
    return { tong: tm ? { slot: tm.slot, ten: tm.ten, capBac: tm.capBac } : null, co_ham: !!khoHam('progress/tong_mon', 'hangTong'), so_mon: ds.length, kinh_mach: ds.filter((x) => safe(() => K.laManh(ctx.content.items.get(x.id)), false)).map((x) => itemName(ctx, x.id) + ' · bậc ' + x.capBac + ' · ' + x.gia + ' CH ' + x.loai) }; }; });
  // dò công thức giá: __HTT_GIA() khi đang mở tiệm → hàm của module market + giá gốc / hệ số kệ / giá thật từng món
  safe(() => { window.__HTT_GIA = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; const Mk = C('encounter/shop/market') || {}; const sv = safe(() => G().shopView(), null); const a = ctx.run.active; const x = a ? (keDuDoan(ctx) || []).find((d) => d.shop === a.id && d.slot === (a.slot || ctx.run.viTri)) : null;
    return { ham_market: Object.keys(Mk).concat(Object.keys(Mk.__modPrivate || {}).map((k) => 'private.' + k)), tiem: a && a.id, he_so_tiem: (CFG.kmGiaHs || {})[a && a.id], mon: ((sv && sv.offers) || []).slice(0, 30).map((o) => { const it = ctx.content.items.get(o.itemId) || {}; const m = x && x.mon.find((y) => y.id === o.itemId); return { ten: it.ten, gia_goc: it.gia, pham: it.pham_cap, cg: it.canh_gioi, he_so_ke: m ? m.pf : null, that: o.unitPrice, ti_le: it.gia ? Math.round(o.unitPrice / it.gia * 100) / 100 : null }; }) }; }; });
  // dò hàng dự đoán: __HTT_KE() — đang đứng trong tiệm thì so dự đoán với kệ thật
  safe(() => { window.__HTT_KE = () => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; KE.k = ''; const ds = keDuDoan(ctx); const K = C('character/kinh_mach'); const ten = (id) => itemName(ctx, id);
    const a = ctx.run.active; const sv = safe(() => G().shopView(), null); let so = null;
    if (a && sv && sv.offers) { const x = ds.find((d) => d.shop === a.id && d.slot === (a.slot || ctx.run.viTri)); const keThat = new Set(sv.offers.map((o) => o.itemId)); const du = new Set(x ? x.mon.map((m) => m.id) : []);
      so = { tiem: a.id, tim_thay_du_doan: !!x, khop: [...du].filter((i) => keThat.has(i)).length, chi_du_doan: [...du].filter((i) => !keThat.has(i)).map(ten), chi_ke_that: [...keThat].filter((i) => !du.has(i)).map(ten), gia: x ? x.mon.filter((m) => keThat.has(m.id)).map((m) => ten(m.id) + ' ước ' + m.gia + ' / thật ' + (sv.offers.find((o) => o.itemId === m.id) || {}).unitPrice) : [] }; }
    const toi = new Set(keToi(ctx).map((x) => x.slot + '|' + x.shop)); return { bat: CFG.kmDuDoan !== false, loi: KE.loi, nam: Math.floor(ctx.run.nam || 0), han_di_nam: Math.round(keHan(ctx) * 100) / 100, so_tiem: ds.length, so_tiem_den_kip: toi.size, so_sanh_tiem_dang_dung: so,
      tiem: ds.map((d) => ({ ten: d.ten, shop: d.shop, den_kip: toi.has(d.slot + '|' + d.shop), di_nam: d.slot === ctx.run.viTri ? 0 : travelY(ctx, d.slot), so_mon: d.mon.length, kinh_mach: d.mon.filter((m) => safe(() => K.laManh(ctx.content.items.get(m.id)), false)).map((m) => ten(m.id) + ' ~' + m.gia) })) }; }; });
  // chẩn đoán: __HTT_MUA() khi đang mở tab Đổi / tiệm
  safe(() => { window.__HTT_MUA = () => { const ctx = ctxNow(); const VM = safe(vanMap, null); const nut = [...document.querySelectorAll('button,[role="tab"],a,div,span')].filter((e) => e.childElementCount === 0 && /^(đổi|mua)$/i.test((e.textContent || '').trim())).length;
    let mau = null; safe(() => { const g = [...document.querySelectorAll('*')].find((e) => e.childElementCount === 0 && /^\s*[\d.,]+\s*CH\s*$/i.test(e.textContent || '')); let c = g; for (let i = 0; i < 4 && c && c.parentElement; i++) { c = c.parentElement; if (coAnh(c)) break; } if (c) mau = { html: c.outerHTML.slice(0, 900), van: vanCua(c) }; });
    const tr = safe(() => manTrade().map((m) => ({ tab: m.kieu, o: m.tiles.length, id3: m.tiles.slice(0, 3).map((o) => tileId(o)) })), null);
    return { man_trade: tr, co_kiep: !!ctx, nut_doi_mua: nut, tt: MUA.tt, hang_doi: MUA.q.length, dang_tinh: MUA.dang, da_tinh: MUA.kq.size, tot: [...MUA.kq].filter(([, v]) => v.tot).map(([k, v]) => k + ' +' + Math.round((v.full || 0) * 1000) / 10 + '% khi đủ lực (mới gắn ' + Math.round((v.gain || 0) * 1000) / 10 + '%)'), van_mon: VAN.n, van_khoa: VM && VM.size, o_mau: mau, vienMua: CFG.vienMua !== false }; }; });
  function vdBat() { if (VD.obs || !window.MutationObserver || (ID === 'ho_dao_build' && BUILD_OWNER.has('ho_tro_tan_thu_tm_v8'))) return;
    VD.obs = new MutationObserver((ms) => { if (!VD.raf && huyDomGame(ms)) VD.raf = setTimeout(() => { VD.raf = 0; safe(vdQuet); }, 400); });
    VD.obs.observe(document.body, { childList: true, subtree: true });
    /* tm3: sau khi mua, React có thể dùng lại ô cũ cho món khác (chỉ đổi ảnh / aria-label) → không có thêm bớt node. Mỗi 0,7 giây so dấu: id món từng ô + túi + ví; đổi thì quét lại ngay. */
    setInterval(() => safe(() => { const TR = document.querySelector('.ui-trade'); if (!TR) { VD.dau = ''; return; } const ok = null;
      const ids = [...document.querySelectorAll('.ui-trade .ui-item-tile')].map((o) => (tileId(o, ok) || '?') + '~' + (o.getAttribute('aria-label') || '')).join(','); const r = runNow(); const nv = r && r.nhanVat;
      const dau = ids + '|' + (nv ? Object.keys(nv.tuiDo || {}).filter((k) => nv.tuiDo[k] > 0).sort().join(',') + '|' + nv.congHien + '|' + nv.linhThach + '|' + JSON.stringify((nv.kinhMach || {}).manh || []) : '');
      const lech = [...document.querySelectorAll('.ui-trade .ui-item-tile[data-htt-id]')].some((o) => o.getAttribute('data-htt-id') !== (tileId(o, ok) || '?'));
      if (dau !== VD.dau || lech) { VD.dau = dau; vdQuet(); } }), 700); }
  safe(() => setTimeout(vdBat, 2000));
  /* tm4-1115 (Huy): game có tối đa 3 bộ kinh mạch (core character/meridianLoadout: kinhMach.loadouts [{pieces, used}], kinhMach.activeLoadout, TT.game.switchLoadout(i)).
     Bộ đang dùng = kinhMach.manh; bản lưu của bộ đang dùng trong loadouts chỉ được game cập nhật lúc đổi bộ nên bỏ qua (cũ).
     Mỗi bộ có mục tiêu riêng (CFG.kmBoHuong[i] = {muc}) + build mục tiêu riêng (CFG.kmBuildBo[i]); boDongBo() nạp của bộ đang dùng vào CFG.kmMuc / kmBuild. Hướng tu của bộ: 29-huong-bo.js. */
  const MT_TEN = { chien: 'Chiến đấu', bequan: 'Bế quan', dotpha: 'Đột phá', dulich: 'Du hành · Liễm tức' };
  const boAct = (nv) => { const v = safe(() => C('character/meridianLoadout').activeLoadout(nv), null); return Number.isInteger(v) ? v : ((nv && nv.kinhMach && nv.kinhMach.activeLoadout) || 0); };
  const boDs = (nv) => { const d = safe(() => C('character/meridianLoadout').loadoutsOf(nv), null) || (nv && nv.kinhMach && nv.kinhMach.loadouts); return Array.isArray(d) && d.length ? d : [{ pieces: [] }]; };
  const boMucMacDinh = (i) => i === 1 ? 'bequan' : 'chien';
  /* món đang nằm trong một bộ bất kỳ: Map id → [số bộ 1..3] */
  function boMon(nv) { const m = new Map(); if (!nv || !nv.kinhMach) return m; const a = boAct(nv);
    const add = (id, i) => { if (!id) return; const l = m.get(id) || []; if (!l.includes(i + 1)) l.push(i + 1); m.set(id, l); };
    for (const p of nv.kinhMach.manh || []) add(p && p.item, a);
    boDs(nv).forEach((lo, i) => { if (i === a) return; for (const p of (lo && (lo.pieces || lo.manh)) || []) add(p && p.item, i); }); return m; }
  /* món nằm trong bộ KHÁC bộ đang dùng (tự xếp bộ đang dùng không coi là món bị bỏ ra) */
  const boMonKhac = (nv) => { const a = boAct(nv) + 1; const s2 = new Set(); for (const [id, l] of boMon(nv)) if (l.some((x) => x !== a)) s2.add(id); return s2; };
  const boHuong = (i) => { const H = Array.isArray(CFG.kmBoHuong) ? CFG.kmBoHuong : []; const h = H[i] || {}; return { muc: MT_TEN[h.muc] ? h.muc : boMucMacDinh(i) }; };
  function boDongBo() { if (!BUILD_OWNER.canBuild()) return; mauChonBo(0); if (CFG.kmBoRieng === false) return; const r = runNow(); if (!r || !r.nhanVat || !r.nhanVat.kinhMach) return; const a = boAct(r.nhanVat); const sk = seedKey();
    if (!Array.isArray(CFG.kmBoHuong)) { CFG.kmBoHuong = [0, 1, 2].map((i) => ({ muc: boMucMacDinh(i) })); CFG.kmBoHuong[a] = { muc: MT_TEN[CFG.kmMuc] ? CFG.kmMuc : boMucMacDinh(a) }; CFG.kmBoAct = a; }
    if (!CFG.kmBuildBo || typeof CFG.kmBuildBo !== 'object') CFG.kmBuildBo = {};
    const H = CFG.kmBoHuong; const cu = Number.isInteger(CFG.kmBoAct) ? CFG.kmBoAct : a;
    if (cu === a) { const h = boHuong(a); const muc = MT_TEN[CFG.kmMuc] ? CFG.kmMuc : h.muc;
      if (CFG.kmMuc !== muc || !H[a] || H[a].muc !== muc || CFG.kmBoAct !== a) { H[a] = { muc }; CFG.kmMuc = muc; CFG.kmBoAct = a; saveCfg(); } return; }
    /* vừa đổi bộ (bằng game hay nút của mod): cất mục tiêu + build của bộ cũ, nạp của bộ mới */
    H[cu] = { muc: MT_TEN[CFG.kmMuc] ? CFG.kmMuc : boMucMacDinh(cu) }; CFG.kmBuildBo[cu] = huyBuildHopLe(CFG.kmBuild, r, sk, cu) ? CFG.kmBuild : null;
    const h = boHuong(a); H[a] = h; CFG.kmMuc = h.muc; const B = CFG.kmBuildBo[a]; CFG.kmBuild = huyBuildHopLe(B, r, sk, a) ? B : null; CFG.kmBoAct = a; saveCfg();
    safe(() => { MUA.combo = null; MUA.k = ''; MUA.kq.clear(); }); safe(() => KM_LOAI.clear()); DATA_VER++; act('đổi sang bộ ' + (a + 1) + ' · ' + MT_TEN[h.muc]); }
  /* đổi mục tiêu của bộ i từ giao diện mod (hướng tu: huyDatHuong) */
  function boDatMuc(i, muc) { if (!BUILD_OWNER.canBuild()) return; safe(boDongBo); if (!Array.isArray(CFG.kmBoHuong)) CFG.kmBoHuong = [0, 1, 2].map((k) => boHuong(k)); const h = { muc }; CFG.kmBoHuong[i] = h;
    const r = runNow(); if (r && r.nhanVat && boAct(r.nhanVat) === i) {
      if (CFG.kmMuc !== muc && (CFG.kmMuc === 'dulich' || muc === 'dulich')) huyXoaBuild();
      CFG.kmMuc = h.muc; safe(() => { KM_TD.k = ''; KM_TD.bk = ''; }); } else if (CFG.kmBuildBo) CFG.kmBuildBo[i] = null;
    saveCfg(); act('bộ ' + (i + 1) + ' → ' + MT_TEN[h.muc]); }
  /* tm3 (Huy): TỰ KHÓA món thuộc build mục tiêu bằng khóa của game (TT.game.toggleItemLock) để không bị nộp / bán nhầm, kể cả nút "Nộp nhanh" của game.
     Chỉ khóa món đang có (túi / kinh mạch). Ghi nhớ món do mod khóa (CFG.khoaMod {seed, ids}); món rời build thì chỉ mở khóa món mod đã khóa, không đụng món Huy tự khóa.
     Huy tự mở khóa một món mod đã khóa → ghi CFG.khoaMod.bo, mod không khóa lại món đó. Tắt công tắc → mở khóa mọi món mod đã khóa. */
  const nvKhoa = () => { const r = runNow(); return new Set((r && r.nhanVat && r.nhanVat.lockedItems) || []); };
  /* Khóa mod tự đặt chỉ chống bán / nộp nhầm. Mặc định mọi món đang gắn đều bị mod khóa, nên nếu coi khóa đó là "ghim" thì Theo build mẫu không thay được món nào. */
  const nvKhoaTay = () => { const K = CFG.khoaMod; const mod = new Set(K && K.seed === seedKey() ? K.ids : []); return new Set([...nvKhoa()].filter((id) => !mod.has(id))); };
  /* 7.2.8 (test 7.2.7: khôi phục save CÙNG năm → năm không lùi, 9 khóa mất bị ghi nhầm "bạn tự mở"). Nhận "bạn tự mở" theo đúng nút của game:
     bọc TT.game.toggleItemLock / setLoadoutItemsLocked (nút khóa trên ô món và "Mở khóa hết" ở kinh mạch đều gọi 2 hàm này); món mất khóa mà không qua đó (nạp save, game dọn) thì mod khóa lại. */
  const KHOA_TAY = new Set(); let KHOA_MOD = false;
  function khoaBoc() {
    const game = safe(() => G(), null);
    if (!game) return false;
    return safe(() => BUILD_OWNER.watchLocks(game, (call) => {
      if (KHOA_MOD) return call();
      const before = nvKhoa();
      try { return call(); }
      finally { safe(() => { const after = nvKhoa(); for (const id of before) if (!after.has(id)) KHOA_TAY.add(id); }); }
    }), false);
  }
  /* Game chỉ cho đổi khóa món đang có số lượng dương trong túi và còn trong danh mục.
     Tên trên mảnh kinh mạch, trong kho hoặc trong build đã lưu không đủ. */
  const coDeDaoKhoa = (id) => runNow()?.nhanVat?.tuiDo?.[id] > 0 && !!ctxNow()?.content?.items?.has(id);
  const daoKhoa = (id) => { if (!BUILD_OWNER.canBuild() || !coDeDaoKhoa(id)) return false; const t = safe(() => G().toggleItemLock, null); if (typeof t !== 'function') return false; const a = nvKhoa().has(id); KHOA_MOD = true; try { safe(() => t.call(G(), id)); } finally { KHOA_MOD = false; } return nvKhoa().has(id) !== a; };
  /* 8.2.0: chuyển từ 7.x sang V8: khóa do 7.x đặt nằm trong save game, V8 không biết là của mod nên sẽ không bao giờ mở. Lần đầu mỗi kiếp: nhận các món 7.x đã khóa (đọc cấu hình 7.x, chỉ đọc)
     và, nếu 7.x đủ bản 7.2.8 (khoaMod.v = 3), cả danh sách "bạn tự mở" của nó. Cấu hình 7.x không bị sửa. */
  function khoaNhapTu7(KM, sk, dangKhoa) { if (ID !== 'ho_tro_tan_thu_tm_v8') return 0; try { const raw = localStorage.getItem('mod:ho_tro_tan_thu_tm:cfg'); const c = raw ? JSON.parse(raw) : null; const K7 = c && c.khoaMod; if (!K7 || K7.seed !== sk) return 0; let n = 0;
      for (const id of K7.ids || []) if (typeof id === 'string' && dangKhoa.has(id) && !KM.ids.includes(id)) { KM.ids.push(id); n++; }
      if (K7.v === 3) for (const id of K7.bo || []) if (typeof id === 'string' && !dangKhoa.has(id) && !KM.bo.includes(id)) KM.bo.push(id);
      return n; } catch (e) { return 0; } }
  function khoaBuild() { if (!BUILD_OWNER.canBuild() || !BUILD_OWNER.canAuto()) return; const r = runNow(); if (!r || !r.nhanVat) return; const nv = r.nhanVat; const sk = seedKey();
    const manage = CFG.khoaTuDong !== false;
    if (!manage && (CFG.khoaMod?.seed !== sk || !CFG.khoaMod.ids?.length)) return;
    let KM = CFG.khoaMod; if (!KM || KM.seed !== sk) { KM = CFG.khoaMod = { seed: sk, ids: [], bo: [] }; saveCfg(); } let doi = false;
    const dangKhoa = new Set(nv.lockedItems || []);
    /* 7.2.6 (test 7.2.5: nạp save cũ → game mất 11 khóa do mod đặt, mod tưởng "bạn tự mở" nên không khóa lại). Năm lùi = nạp save: quên món mod đã khóa mà nay không còn khóa
       (không ghi vào "bạn tự mở"), xóa danh sách tự mở của dòng thời gian cũ → mod khóa lại theo bộ / build. Lên 7.2.6 xóa danh sách tự mở một lần (11 món ghi nhầm). */
    const bocOk = khoaBoc();
    { const namNay = Number(r.nam) || 0; if (KM.v !== 3) { KM.v = 3; KM.bo = []; doi = true; }   /* 7.2.8: xóa một lần danh sách tự mở ghi nhầm do khôi phục save cùng năm */
      if (typeof KM.nam === 'number' && namNay < KM.nam - 1e-6) { KM.ids = KM.ids.filter((id) => dangKhoa.has(id)); KM.bo = []; doi = true; safe(() => act('nạp save cũ: khóa lại món bộ / build')); }
      if (KM.nam !== namNay) { KM.nam = namNay; doi = true; } }
    if (KM.mig !== 1) { KM.mig = 1; doi = true; const n7 = khoaNhapTu7(KM, sk, dangKhoa); if (n7) safe(() => act('nhận ' + n7 + ' khóa từ bản 7.x')); }
    /* Huy tự mở khóa món mod đã khóa → tôn trọng, không khóa lại */
    const co0 = (id) => (nv.tuiDo || {})[id] > 0 || (nv.kinhMach && (nv.kinhMach.manh || []).some((q) => q.item === id));
    { const mat = KM.ids.filter((id) => !dangKhoa.has(id));   /* không bọc được nút của game thì đoán: mất ≥2 khóa cùng lúc = nạp save */
      for (const id of mat) { KM.ids = KM.ids.filter((x) => x !== id); if ((bocOk ? KHOA_TAY.has(id) : mat.length < 2) && co0(id) && !KM.bo.includes(id)) KM.bo.push(id); doi = true; }
      KHOA_TAY.clear(); }   /* rà soát 2: món đã rời túi (dùng / bán / giao) thì chỉ quên; mua lại vẫn tự khóa */
    const B = CFG.kmBuild; const bat = manage && CFG.khoaBuild !== false;
    const trong = new Set(bat && B && B.seed === sk ? [...(B.plan || []).map((q) => q.item), ...(B.mua || [])] : []);
    if (bat) for (const id of safe(() => buildIdsGiu(), []) || []) trong.add(id);   /* rà soát 2026-12-09: đổi bộ không mở khóa món build của bộ kia */
    if (manage && CFG.khoaBo !== false) for (const id of boMon(nv).keys()) trong.add(id);   /* 7.2.10 (Huy): bỏ công tắc 7.2.7, món chỉ còn trong bộ đã lưu luôn khóa (game không chặn Nộp / Bán nhanh món đó) */
    if (bat && CFG.khoaMau !== false) for (const M of safe(() => mauMoiBo(ctxNow()), []) || []) for (const id of mauIdsGiu(M, true)) trong.add(id);   /* tm4-1400 (Huy): món build mẫu của cảnh giới hiện tại cũng khóa */   /* tm4-1115 (Huy): khóa mọi món đang nằm trong một bộ kinh mạch bất kỳ, rời mọi bộ thì mở (chỉ món mod khóa) */
    for (const id of [...KM.ids]) if (!trong.has(id)) { if (daoKhoa(id)) { KM.ids = KM.ids.filter((x) => x !== id); doi = true; } }   /* rời build / tắt công tắc: mở khóa món mod đã khóa */
    for (const id of trong) { if (dangKhoa.has(id) || KM.bo.includes(id) || !coDeDaoKhoa(id)) continue; if (daoKhoa(id)) { KM.ids.push(id); doi = true; } else { KM.loi = 'game không nhận khóa ' + id; break; } }
    KM.bo = KM.bo.filter((id) => trong.has(id) && !nvKhoa().has(id));   /* 7.2.10 (test 7.2.8): bạn khóa lại tay thì bỏ khỏi danh sách tự mở */   /* món rời build thì quên lựa chọn mở khóa của Huy */
    if (doi) saveCfg(); }
  BUILD_OWNER.every('loadouts-locks', 3000, () => { safe(boDongBo); safe(khoaBuild); });
  /* tm4-1400 (Huy): món nằm trong build có viền riêng: tím hồng #b83280 (khác 🧹 xám, 🧩 xanh lam, ⬆ xanh lá, 💊 cam, MTCN đỏ / vàng / tím / teal), nhãn 📌 góc dưới trái.
     Gồm: build mục tiêu (plan + món cần mua) và build mẫu cảnh giới hiện tại (không viền mọi món đang gắn ở các bộ cho đỡ rối, dù các món đó vẫn được khóa). Quét mọi ô .ui-item-tile trên trang (túi, kinh mạch, cửa hàng). Công tắc CFG.vienBuild. */
  function bvIds() { const m = new Map(); const r = runNow(); if (!r || !r.nhanVat) return m; const nv = r.nhanVat;
    for (const id of safe(() => buildIds(), []) || []) m.set(id, '🎯 build mục tiêu');
    if (CFG.kmMau !== false) for (const M of safe(() => mauMoiBo(ctxNow()), []) || []) for (const id of mauIdsGiu(M, true)) if (!m.has(id)) m.set(id, '📘 build mẫu ' + M.ten + ' · bộ ' + (M.bo + 1));
    return m; }
  function bvCss() { if (document.getElementById('htt-bv-css')) return; const st = document.createElement('style'); st.id = 'htt-bv-css';
    st.textContent = '[data-htt-build]{box-shadow:inset 0 0 0 3px #b83280 !important}[data-htt-build-rel]{position:relative}[data-htt-build]:not([data-htt-mua])::before{content:"📌";position:absolute;bottom:1px;left:1px;font-size:10px;line-height:13px;padding:0 2px;border-radius:3px;background:#b83280;color:#fff;z-index:6;pointer-events:none}[data-htt-build][data-htt-mua]{box-shadow:inset 0 0 0 3px #1e8e3e,0 0 0 2px #b83280 !important}';
    document.head.append(st); }
  const BV_O = '.ui-item-tile, .bnv-tui .bnv-o[data-tui]:not(.trong)';
  function bvQuet() { if (!BUILD_OWNER.canBuild()) return; const cu = document.querySelectorAll('[data-htt-build]'); if (!cu.length && !document.querySelector(BV_O)) return;   /* không có ô món nào trên màn: khỏi dựng danh sách build */ if (CFG.vienBuild === false) { for (const o of cu) { o.removeAttribute('data-htt-build'); o.removeAttribute('data-htt-build-rel'); } return; }
    const ids = bvIds(); const thay = new Set();
    if (ids.size) { bvCss(); for (const o of document.querySelectorAll(BV_O)) { if (o.closest('.htt-root,.htt-win,[data-htt-skip]')) continue; const id = safe(() => tileId(o), null); const ly = id && ids.get(id); if (!ly) continue; thay.add(o);
      if (o.getAttribute('data-htt-build') !== ly) { o.setAttribute('data-htt-build', ly); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-htt-build-rel', '1'); } } }
    for (const o of cu) if (!thay.has(o)) { o.removeAttribute('data-htt-build'); o.removeAttribute('data-htt-build-rel'); } }
  BUILD_OWNER.every('build-badge', 1500, () => safe(bvQuet));
  /* tm4-1400 (Huy: build tà ma phải tính ma niệm nạp và đốt của món). Theo code game 0.3.2 (character/path + trận):
     - Chiêu có chieu.nap / chieu.dot / chieu.ma_hoa: chính đạo KHÔNG dùng được ("Chưa nhập ma đạo"). Chiêu tà khác chính đạo dùng uy gốc.
     - Tà tu: mọi chiêu tà uy ×(1 + 0,03 × floor(ma niệm dùng được / 10)), ma niệm dùng được = min(ma niệm, trần); trần = 30 + 10 × cảnh giới + bản tâm.
     - Chiêu đốt: cần ma niệm ≥ dot, uy thêm ×(1 + 0,02 × dot), đốt mất dot ma niệm. Chiêu nạp: +nap ma niệm mỗi lần (phần vượt trần chỉ ×0,25); nạp 5 ma niệm bào 1 bản tâm.
     - Vượt trần: mất kiểm soát min(50%, 2% × phần vượt) mỗi lượt.
     Mod ước tính một trận ~3 vòng chiêu: đốt dùng được tỉ lệ a = min(1, (ma niệm + 3×nạp) / (3×đốt)); ma niệm trung bình trong trận quyết định hệ số chiêu tà; dư vượt trần thì trừ theo tỉ lệ mất kiểm soát. */
  const MA_VONG = 3;
  function maTrang(ctx, sapTa) { const nv = ctx.run.nhanVat; const ct = ctx.content; const path = safe(() => fn('character/path', 'pathOf')(nv), null) || nv.path || 'chinh';
    const M = Math.max(0, Number(nv.chiSo && nv.chiSo.tam_ma) || 0);
    const cap = safe(() => fn('character/path', 'controlCap')(nv, ct), null) ?? (30 + 10 * (nv.canhGioi || 0) + (Number(nv.chiSo && nv.chiSo.dao_tam) || 0));
    return { ta: path === 'ta', sapTa: !!sapTa, M, cap: Math.max(1, Number(cap) || 1), threshold: C('balance/path').DEMONIZE_AT }; }
  function uyMa(T, km) { const L = (km && km.chieu) || []; let N = 0, D = 0; for (const c of L) { N += Number(c.nap) || 0; D += Number(c.dot) || 0; }
    if (!T) return { uy: L.reduce((x, c) => x + (c.uyLuc || 0), 0), N, D, a: 1, mn: 0, mat: 0 };
    if (!T.ta) { let uy = 0; for (const c of L) uy += (c.nap || c.dot || c.maHoa) ? (T.sapTa ? (c.uyLuc || 0) : 0) : (c.uyLuc || 0); return { uy, N, D, a: T.sapTa ? 1 : 0, mn: 0, mat: 0, chinh: true }; }
    const nap1 = (m, n) => { const t = Math.max(0, Math.min(n, T.cap - m)); return t + (n - t) * 0.25; };
    const a = D > 0 ? Math.min(1, (T.M + MA_VONG * N) / (MA_VONG * D)) : 1;
    let m = T.M, tong = 0; for (let v = 0; v < MA_VONG; v++) { m = m + nap1(m, N) - a * D; m = Math.max(0, m); tong += m; }
    const mn = (T.M + tong) / (MA_VONG + 1); const he = 1 + 0.03 * Math.floor(Math.min(mn, T.cap) / 10);
    const mat = Math.min(0.5, Math.max(0, mn - T.cap) * 0.02);
    let uy = 0; for (const c of L) { const u = c.uyLuc || 0; if (!c.evil) { uy += u * (1 - mat); continue; } uy += u * he * (c.dot ? (1 + 0.02 * c.dot) * a : 1) * (1 - mat); }
    return { uy, N, D, a, mn, he, mat }; }
  function kmMay(ctx, opt = {}) {
    const K = C('character/kinh_mach'); const Lo = C('character/meridianLoadout'); const ct = ctx.content; const nv = ctx.run.nhanVat;
    if (!K.tinhKinhMach || !K.validPlacements) return null;
    const act0 = safe(() => Lo.activeLoadout(nv), 0) || 0;
    const board = opt.pathBoard ?? act0;
    const mt = opt.diDuong ? 'dulich' : mauHuong(nv, board).muc;
    const huong = huyHuongBo(ctx, board);   /* hướng đã chọn ở Build mẫu của bộ, không suy lại theo tông hay theo game */
    const risk = mt === 'dulich' ? huyLoHienTai(ctx, nv) : null;
    const maMode = huyMaMuc(ctx, board, mt);
    const maCombat = mt === 'chien' && huyMaDung(ctx, board) ? maMode : null;
    const estimator = mt === 'chien' && (!opt.routeSeed || (maCombat && !opt.templateIds)) ? huyChienKinhLo(ctx, maCombat) : null;
    const inputs = new WeakMap(), scores = new WeakMap();
    const tinh = n0 => {
      const km = safe(() => K.tinhKinhMach(n0, ct), null);
      if (km && estimator) inputs.set(km, { ...n0, kinhMach: { ...n0.kinhMach, manh:n0.kinhMach.manh.slice() } });
      return km;
    };
    const combat = km => {
      if (!km || !inputs.has(km)) return null;
      if (!scores.has(km)) scores.set(km, safe(() => estimator(inputs.get(km), km), null));
      return scores.get(km);
    };
    const theoKinhLo = !opt.routeSeed && !!combat(tinh(nv));
    const toanLuoi = theoKinhLo || mt === 'dulich';
    const quyChien = huong.k === 'quy' && mt === 'chien';
    const MA_T = safe(() => maTrang(ctx, huong.ta && !quyChien), null); const hopDuong = (km) => huong.biet ? (km.manh || []).reduce((n, m) => n + (m && m.thong ? huong.diem(huyMaManh(m)) : 0), 0) : 0; const kieu = opt.kieu || CFG.kmKieu || 'ky';
    const cheNghich = CFG.kmNghich === false ? 'cho' : (CFG.kmNghichCD || 'can');
    const cs = (km) => { const b = km.biDong || {}; return { 'Linh lực': km.linhLuc || 0, 'Tốc độ': b.toc_do || 0, 'Khí huyết': (b.khi_huyet || 0) * 100, 'Hộ thể': (b.ho_the || 0) * 100, 'Đột phá': (b.dot_pha || 0) * 100, 'Kháng tâm ma': (b.khang_tam_ma || 0) * 100, 'Liễm tức': b.an_tuc || 0, 'Uy lực chiêu': uyMa(MA_T, km).uy }; };
    const DV = { 'Khí huyết': '%', 'Hộ thể': '%', 'Đột phá': '%', 'Kháng tâm ma': '%' };
    const KHOA_MT = mt === 'dulich' ? ['Liễm tức', 'Linh lực', 'Khí huyết', 'Hộ thể'] : mt === 'dotpha' ? ['Đột phá', 'Kháng tâm ma', 'Linh lực'] : mt === 'bequan' ? ['Tốc độ', 'Linh lực', 'Uy lực chiêu'] : ['Uy lực chiêu', 'Linh lực', 'Tốc độ', 'Khí huyết', 'Hộ thể'];
    const chenh = (a2, b2) => { const A1 = cs(a2 || {}), B1 = cs(b2 || {}); let k0 = null, r0 = 0; for (const k of Object.keys(B1).filter((x) => KHOA_MT.includes(x))) { const r = (B1[k] - (A1[k] || 0)) / (Math.abs(B1[k]) + 1); if (r > r0) { r0 = r; k0 = k; } } return k0 ? k0.toLowerCase() + ' ' + num(B1[k0] - (A1[k0] || 0), 1) + (DV[k0] || '') + ' (~' + Math.round(r0 * 100) + '%)' : 'nhiều sức'; };
    const oKin = (km) => (km.manh || []).reduce((x, m) => x + (m && m.thong && Array.isArray(m.o) ? m.o.length : 0), 0);
    const diem = (km) => { if (!km) return -1e9; const b = km.biDong || {}; const uy = uyMa(MA_T, km).uy; const lap = oKin(km) * (mt === 'bequan' ? 2 : 3);
      const chienD = (km.linhLuc || 0) + (b.toc_do || 0) * 5 + uy / 10 + (b.khi_huyet || 0) * 60 + (b.ho_the || 0) * 60 - (km.diemNghich || 0) + lap;
      if (mt === 'dulich') return huyDiemLiem(ctx, nv, km, risk);
      if (mt === 'dotpha') return (b.dot_pha || 0) * 3000 + (b.khang_tam_ma || 0) * 400 + (b.tho || 0) * 200 + (km.linhLuc || 0) * 0.05 - (km.diemNghich || 0) * 5 + lap;
      if (mt === 'bequan') return (b.toc_do || 0) * 100000 + chienD;
      if (estimator) { const ch = combat(km); if (ch) return ch.diemMucTieu; }
      return (chienD + (quyChien ? huyQuySucBen(km, ct) : 0)) * (1 + 0.04 * hopDuong(km)); };
    /* Bám mẫu là ưu tiên lựa chọn. Chiến đấu giới hạn ưu tiên cho cả lưới, không cộng theo số món. */
    const diemThat = diem; const MAUk = mt !== 'dulich' && CFG.kmBamMau && CFG.kmMau !== false && !opt.that ? safe(() => mauCua(ctx), null) : null; const hsMau = Math.min(1, Number(CFG.kmBamMauHs) || 0.15);
    const soMau = (km) => MAUk ? new Set((km && km.manh || []).map(huyMaManh).filter((id) => id && mauUuTien(MAUk, id))).size : 0;
    const diemB = MAUk ? (km) => { const d = diemThat(km); return km ? d + Math.abs(d) * hsMau * (toanLuoi ? Number(soMau(km) > 0) : soMau(km)) : d; } : diemThat;
    const choMaNay = huyChoMa(ctx, board);
    const camMa = id => !choMaNay && laDoMa(ct, id);
    const rules = mt === 'chien' ? huyBuildDieuKien(ctx, huong.k, nv, tinh(nv)) : null;
    const conditions = rules && !choMaNay ? huyDkDuocDung(rules, camMa) : rules;
    const groups = huyDkNhom(conditions);
    const needed = groups.filter(group => !group.loi).map(group => new Set(group.ids || [])).filter(ids => ids.size);
    const cores = groups.filter(group => group.loi).map(group => ({ ...group, ids:new Set(group.ids) }));
    const coreItems = new Set(cores.flatMap(group => [...group.ids]));
    const rank = km => needed.length ? huyDkHang(km, needed) : 0;
    const coreRank = km => km ? cores.filter(group => huyDkHang(km, [group.ids]) &&
      (group.loi === true || group.loi(km))).length : 0;
    const directionRank = !maCombat || mauChonBo(board).startsWith('phai:');
    /* So số nhóm bắt buộc đang Thông trước, cùng hạng mới so điểm. Bản cũ nén điểm bằng atan nên ở điểm 1000 mọi cải thiện dưới ~3 điểm bị bỏ qua, điểm càng cao bỏ càng nhiều. */
    const diemChon = km => {
      const diem = diemB(km);
      const ch = theoKinhLo ? combat(km) : null;
      const lead = ch?.phapKhiChinh?.id || ch?.chuLuc?.id;
      const dungHuong = lead && huong.biet ? Number(huong.diem(lead) > 0) : 0;
      return km && (!theoKinhLo || ch) && Number.isFinite(diem)
        ? { hang: (coreRank(km) * (needed.length + 1) + rank(km)) * 2 + (directionRank ? dungHuong : 0),
          diem: diem * (!directionRank && dungHuong ? 1.04 : 1) }
        : { hang: -1, diem: -Infinity };
    };
    /* Sai số làm tròn không được tính là cải thiện, nếu không tự xếp sẽ đổi qua lại giữa hai cách ngang nhau. */
    const honHan = (a, b) => a.hang !== b.hang ? a.hang > b.hang :
      a.diem !== b.diem && (b.diem === -Infinity || a.diem - b.diem > 1e-9 * Math.max(1, Math.abs(a.diem), Math.abs(b.diem)));
    const buildPlan = () => { const B = CFG.kmBuild; if (CFG.kmTuDongBamBuild === false || !B || B.seed !== seedKey() || (!CFG.kmChot && B.cg !== (nv.canhGioi || 0)) || !Array.isArray(B.plan) || (B.maMode || 'can') !== maMode || (mt === 'dulich' || B.mt === 'dulich') && B.mt !== mt) return [];
      const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0), ...(nv.kinhMach.manh || []).map((q) => q.item)]); const da = new Set();
      return B.plan.filter((q) => { if (!q || !q.item || q.item === nv.natal?.item || !co.has(q.item) || camMa(q.item) || da.has(q.item)) return false; da.add(q.item); return true; }).map((q) => ({ ...q })); };
    // Xếp theo mẫu: chỉ giữ nguyên mảnh khóa và thử những món thuộc mẫu.
    // Không dùng lưới cũ làm phương án dự phòng khi mẫu thiếu hoặc không vừa.
    const giaiMau = async (tranhX = cheNghich === 'tranh', baoTien = () => {}, ms = 2000, pin = []) => {
      if (!Array.isArray(opt.templateIds) || !Array.isArray(pin) || typeof K.itemPlaceError !== 'function') return null;
      const sim = structuredClone(nv), grid = sim.kinhMach, old = grid.manh;
      const rot = [0, 1, 2, 3], boNghich = new Set(), moc = performance.now();
      // ms là thời gian tính thật. Nhường luồng để game vẽ thì không trừ vào đó, nếu không máy yếu bị cắt giữa chừng và chỉ gắn được một phần mẫu.
      // Chờ tối đa gấp năm lần, tính cả lúc nhường.
      let tinhMs = 0, slice = moc, chuMs = 0;
      const hetGio = () => tinhMs + performance.now() - slice >= ms || performance.now() - moc >= ms * 5;
      const nhuong = async () => {
        const t = performance.now();
        if (t - slice < 22) return;
        tinhMs += t - slice;
        if (t - chuMs > 250) { chuMs = t; baoTien('Đang thử mẫu · ' + (best?.plan.length || 0) + ' mảnh'); }
        await new Promise(resolve => setTimeout(resolve, 0));
        slice = performance.now();
      };
      const moi = new Set(), daNgo = new Set(grid.daLinhNgo || []);
      // Mỗi ID tối đa một lần trên một bộ. Không cộng thêm bản sao nếu túi đã tính món gắn.
      for (const q of old) sim.tuiDo[q.item] = Math.max(1, sim.tuiDo[q.item] || 0);
      grid.manh = []; grid.mastery = {};
      const cho = id => {
        const it = ct.items.get(id);
        return it && sim.tuiDo[id] >= 1 && id !== nv.natal?.item && K.laManh(it) && !camMa(id) &&
          !grid.manh.some(p => p.item === id) && !K.itemPlaceError(sim, it, id, -1);
      };
      for (const q of pin) {
        if (!q || !old.some(p => kmKhoaManh(p) === kmKhoaManh(q)) || !cho(q.item)) return null;
        const exact = K.validPlacements(sim, ct, q.item, rot).find(p => kmKhoaManh(p) === kmKhoaManh(q));
        if (!exact) return null;
        grid.manh.push(exact);
      }
      const fixed = grid.manh.slice(), ids = [...new Set(opt.templateIds)].filter(cho);
      for (const id of ids) if (!daNgo.has(id) && K.namLinhNgo(ct.items.get(id)) > 0) moi.add(id);
      let best = null;
      // Không vừa hết thì giữ món quan trọng trước (mẫu đã thử trận có trọng số), mẫu thường thì giữ được nhiều món nhất.
      const nang = list => list.reduce((t, p) => t + (opt.templateNang?.get(p.item) ?? 1), 0);
      const check = id => {
        const km = tinh(sim);
        if (!km || km.manh.length !== grid.manh.length || km.manh.some(m => !m.thong)) return null;
        if (tranhX && km.diemNghich > 0) { if (id) boNghich.add(id); return null; }
        return km;
      };
      const consider = () => {
        const sau = check();
        if (!sau) return;
        const d = diemChon(sau);
        if (d.hang < 0) return;
        const n = nang(grid.manh);
        // Lưới mồi Huyết tu cần đủ nhóm chiêu trước khi so trọng số món.
        if (!best || (opt.routeSeed && d.hang !== best.d.hang
          ? d.hang > best.d.hang : n > best.n || (n === best.n && honHan(d, best.d))))
          best = { plan: grid.manh.slice(), n, sau, d, moi, boNghich };
      };
      consider();
      let hat = opt.hat || 7;
      const xao = () => { hat = (Math.imul(hat, 1664525) + 1013904223) >>> 0; return hat / 2 ** 32; };
      const tron = list => list.map(x => [xao(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
      const oTrong = id => (ct.items.get(id).hinh || []).join('').replace(/\./g, '').length;
      // Đặt một món vào chỗ điểm cao nhất. ngau: lấy chỗ hợp lệ đầu tiên bốc trúng, để thoát thế kẹt mà không phải tính mọi chỗ.
      const dat = async (id, ngau) => {
        const moiCho = K.validPlacements(sim, ct, id, rot);
        let top = null;
        for (const p of ngau ? tron(moiCho) : moiCho) {
          if (hetGio()) return false;
          await nhuong();
          grid.manh.push(p);
          const km = check(id), d = km && diemChon(km);
          grid.manh.pop();
          if (!(d?.hang >= 0)) continue;
          if (!top || honHan(d, top.d)) top = { p, d };
          if (ngau) break;
        }
        if (!top) return false;
        grid.manh.push(top.p);
        return true;
      };
      // Đặt lần lượt. Món chưa nối được thử lại sau khi có cầu nối.
      const dien = async (list, tiLeNgau) => {
        for (let con = list, doi = true; con.length && doi && !hetGio();) {
          doi = false;
          const sau = [];
          for (const id of con) if (cho(id) && await dat(id, xao() < tiLeNgau)) doi = true; else sau.push(id);
          con = sau;
        }
        consider();
      };
      const thieu = () => ids.filter(id => !grid.manh.some(p => p.item === id));
      const boDut = () => {   // tháo cầu nối thì mảnh phía sau cũng phải tháo theo
        for (;;) {
          const km = tinh(sim), con = grid.manh.filter((p, i) => fixed.includes(p) || km?.manh[i]?.thong);
          if (con.length === grid.manh.length) return;
          grid.manh = con;
        }
      };
      /* Chỉ xếp lại từ đầu theo thứ tự khác thì mẫu 10, 11 món hay sót một món dù còn cách xếp đủ.
         Vì vậy sau mỗi lượt xếp, tháo vài mảnh rồi xếp lại với món đang thiếu đi trước, và giữ cách tốt hơn.
         Lượt đầu bắt đầu từ các món mẫu đang gắn sẵn, nên bấm lại không đề nghị cách kém hơn cách đang dùng. */
      const du = () => best && best.plan.length === fixed.length + ids.length;
      const duChinh = () => best && ids.every(id => (opt.templateNang?.get(id) ?? 1) < 1 || best.plan.some(p => p.item === id));
      // Đủ mẫu thì chỉ dùng thêm chút giờ để tìm chỗ điểm cao hơn. Còn thiếu món thêm thì nửa giờ, còn thiếu món chính thì hết giờ.
      const xong = () => {
        const t = tinhMs + performance.now() - slice;
        return hetGio() || du() && t >= ms / 8 || duChinh() && t >= ms / 2;
      };
      if (opt.routeSeed) await dien(ids, 1);
      const luot = ids.length > 2 ? 400 : ids.length;
      for (let i = 0; i < luot && !xong(); i++) {
        grid.manh = i ? fixed.slice() : fixed.concat(old.filter(p => ids.includes(p.item) && !fixed.some(q => q.item === p.item)));
        boDut();
        await dien(i === 0 ? thieu() : i === 1 ? ids.slice().sort((a, b) => oTrong(b) - oTrong(a)) : tron(ids), i > 1 ? .3 : 0);
        let cur = grid.manh, n = nang(cur), d = diemChon(tinh(sim));
        for (let j = 0; j < 30 && cur.length > fixed.length && !xong(); j++) {
          // Tháo những mảnh nằm gần nhau, để trống ra một khoảng liền.
          const doi = cur.filter(p => !fixed.includes(p)), goc = doi[Math.floor(xao() * doi.length)];
          const bo = doi.map(p => [Math.hypot(p.x - goc.x, p.y - goc.y) + 2 * xao(), p]).sort((x, y) => x[0] - y[0]).map(x => x[1]).slice(0, 1 + Math.floor(xao() * 3));
          grid.manh = cur;
          const truoc = thieu();
          grid.manh = cur.filter(p => !bo.includes(p));
          boDut();
          await dien([...tron(truoc), ...tron(thieu().filter(id => !truoc.includes(id)))], .3);
          const nMoi = nang(grid.manh), dMoi = diemChon(tinh(sim));
          if (nMoi > n || nMoi === n && (truoc.length || honHan(dMoi, d))) { cur = grid.manh; n = nMoi; d = dMoi; }
        }
      }
      if (best) for (const p of best.plan) boNghich.delete(p.item);
      return best;
    };
    const giaiCu = 'templateIds' in opt ? giaiMau : (tranhX, baoTien, ms = 2000, pin = [], gianHan = 1) => new Promise((xongP) => {
      // gianHan > 1: hết ms mà quá nửa là lúc nhường cho game vẽ (máy yếu) thì tính tiếp cho đủ nửa ms, chờ tối đa ms * gianHan.
      const batDau = performance.now(); let tinhMs = 0, slice = batDau;
      const hetHan = () => { const t = performance.now(), cho = t - batDau; return cho > ms && (tinhMs + t - slice > ms / 2 || cho > ms * gianHan); };
      const nhuong = () => { tinhMs += performance.now() - slice; setTimeout(buoc, 0); };
      const boNghich = new Set();
      const sim = structuredClone(nv); const daDat = sim.kinhMach.manh.map((p) => p.item);
      for (const id of daDat) sim.tuiDo[id] = Math.max(1, sim.tuiDo[id] || 0);   // mảnh đang gắn coi như về túi
      sim.kinhMach.manh = [];
      // tm3: game cho món mới gắn 50% lực; Huy chọn tính như đủ lực (biến moi chỉ để báo món cần lĩnh ngộ)
      const daNgo = new Set(sim.kinhMach.daLinhNgo || []); sim.kinhMach.mastery = {};   /* tm3 (Huy chọn): tính mọi món như đã đủ lực ("lâu dài thuần"), thống nhất với gợi ý mua và build; game vẫn cần thời gian lĩnh ngộ */
      const moi = new Set(); for (const id of Object.keys(sim.tuiDo)) if (!daNgo.has(id) && safe(() => K.laManh(ct.items.get(id)) && K.namLinhNgo(ct.items.get(id)) > 0, false)) { moi.add(id); }
      const ung = [...new Set([...Object.keys(sim.tuiDo).filter((id) => (sim.tuiDo[id] || 0) > 0 && safe(() => K.laManh(ct.items.get(id)), false)), ...daDat])]
        .filter((id) => id !== nv.natal?.item && !camMa(id))   /* tm3 (Huy): không gắn đồ ma đạo */
        .sort((x, y) => { const X = ct.items.get(x), Y = ct.items.get(y); return ((Y.loai === 'cong_phap') - (X.loai === 'cong_phap')) || ((Y.pham_cap || 0) - (X.pham_cap || 0)); });
      const seedLocks = new Set((opt.routeSeed || []).map(p => p.item));
      let seedEvaluations = 0;
      const seedBudget = opt.routeSeed ? 750 : Infinity;
      let best = diemChon(tinh(sim)); const ROT = [0, 1, 2, 3]; let i = 0, vong = 0, duLuot = false; const conLai = new Set(ung); const pinIds = new Set(pin.map((q) => q.item));
      const tryPiece = (id) => { let top = null; for (const p of safe(() => K.validPlacements(sim, ct, id, ROT), []) || []) { if (opt.routeSeed && (seedEvaluations++ >= seedBudget || hetHan())) break; sim.kinhMach.manh.push(p); const km = tinh(sim); sim.kinhMach.manh.pop();
        const m0 = km && km.manh[km.manh.length - 1]; if (!(m0 && m0.thong)) continue;   // như game: mảnh mới phải thông
        if (tranhX && (km.diemNghich || 0) > 0) { boNghich.add(id); continue; }
        const s0 = diemChon(km); if (s0.hang >= 0 && (!top || honHan(s0, top.s))) top = { p, s: s0 }; } return top; };
      const xong = () => { const sau = tinh(sim); const plan = sim.kinhMach.manh.map((p) => ({ ...p })); for (const p of plan) boNghich.delete(p.item); xongP({ plan, sau, moi, boNghich, duLuot }); };   /* duLuot: đã thử mọi món ít nhất một lượt trước khi hết giờ */
      // Nhanh: mỗi mảnh 1 lượt theo thứ tự ưu tiên · Kỹ: bắt đầu từ cách đang xếp (hoặc trống nếu tránh nghịch), thêm rồi thay từng mảnh
      const VONG = kieu === 'nhanh' && !pin.length ? 1 : 3;   // bám build: cho thêm vòng để món build chưa nối được có thể vào sau món lấp chỗ
      const buoc = () => { const t0 = slice = performance.now();
        while (performance.now() - t0 < 25) {
          {
            if (!sim._ky) { sim._ky = 1; sim._giuBuild = new Set(); sim.kinhMach.manh = pin.length ? [] : nv.kinhMach.manh.filter((p) => !camMa(p.item)).map((p) => ({ ...p }));   /* khi bám build, dựng trước các món build đang có */
              if (pin.length) { const choDat = pin.slice(); let tien = true; while (choDat.length && tien) { tien = false; for (let j = 0; j < choDat.length; j++) { const q = choDat[j]; const ps = safe(() => K.validPlacements(sim, ct, q.item, ROT), []) || []; const exact = ps.find((p) => p.x === q.x && p.y === q.y && p.xoay === q.xoay); const cand = exact ? [exact, ...ps.filter((p) => p !== exact)] : ps;
                    for (const p of cand) { sim.kinhMach.manh.push(p); const km = tinh(sim); const m0 = km && km.manh[km.manh.length - 1]; if (m0 && m0.thong && !(tranhX && (km.diemNghich || 0) > 0)) { sim._giuBuild.add(q.item); conLai.delete(q.item); tien = true; break; } sim.kinhMach.manh.pop(); }
                    if (sim._giuBuild.has(q.item)) choDat.splice(j--, 1); } } }
              if (tranhX) { let km0 = tinh(sim); let lan = 0; while (km0 && (km0.diemNghich || 0) > 0 && sim.kinhMach.manh.length && lan++ < 30) {   // tháo đúng món gây nghịch
                let tot = -1, tn = 1e9; for (let k = 0; k < sim.kinhMach.manh.length; k++) { if (seedLocks.has(sim.kinhMach.manh[k].item) || sim._giuBuild.has(sim.kinhMach.manh[k].item)) continue; const bo = sim.kinhMach.manh.splice(k, 1)[0]; const n2 = tinh(sim)?.diemNghich || 0; sim.kinhMach.manh.splice(k, 0, bo); if (n2 < tn) { tn = n2; tot = k; } }
                if (tot < 0) break; boNghich.add(sim.kinhMach.manh[tot].item); sim.kinhMach.manh.splice(tot, 1); km0 = tinh(sim); } }
              best = diemChon(tinh(sim)); for (const p of sim.kinhMach.manh) conLai.delete(p.item); vong = 0; return nhuong(); }
            if (vong >= VONG || seedEvaluations >= seedBudget || hetHan()) return xong();   // tối đa ~2 giây tính toán, chia lát ≤ 50 ms để màn hình không đơ
            const het = () => performance.now() - t0 > 50 || seedEvaluations >= seedBudget || hetHan();
            /* tm4-1115 (Huy: "Luôn tránh nghịch" để trống nhiều ô): trước chỉ thử 30 món phẩm cao nhất mỗi lượt; khi tránh nghịch, phần lớn món đó bị loại nên ô trống mãi dù túi còn món phẩm thấp hơn hợp ô.
               Giờ thử lần lượt MỌI món còn lại theo phẩm (mỗi đợt 30, tới khi hết giờ), món đã thử trong lượt không thử lại. */
            const dot30 = () => [...conLai].filter((id) => !sim._thu.has(id)).sort((x, y) => ((pinIds.has(y) - pinIds.has(x)) || (ct.items.get(y)?.pham_cap || 0) - (ct.items.get(x)?.pham_cap || 0))).slice(0, 30);
            if (!sim._st) { sim._doi = false; sim._thu = new Set(); sim._ds = dot30(); sim._st = 1; }
            if (sim._st === 1) { while (true) { while (sim._ds.length) { if (het()) break; const id = sim._ds.shift(); if (!conLai.has(id)) continue; sim._thu.add(id); const top = tryPiece(id); /* món build bị hoãn vì chưa nối được ở lượt ghim phải được đặt ngay khi có thể nối; không xét nó như món tùy chọn theo điểm */ if (top && (pinIds.has(id) || honHan(top.s, best))) { sim.kinhMach.manh.push(top.p); if (pinIds.has(id)) sim._giuBuild.add(id); best = top.s; conLai.delete(id); sim._doi = true; } }
                if (sim._ds.length || het()) break; sim._ds = dot30(); if (!sim._ds.length) break; }
              if (sim._ds.length || (het() && !hetHan() && dot30().length)) break; duLuot ||= !dot30().length; sim._st = 2; sim._k = sim.kinhMach.manh.length - 1; }
            if (sim._st === 2) { for (; sim._k >= 0; sim._k--) { if (het()) break; const k = Math.min(sim._k, sim.kinhMach.manh.length - 1); if (k < 0) break; if (seedLocks.has(sim.kinhMach.manh[k].item) || sim._giuBuild.has(sim.kinhMach.manh[k].item)) continue; const bo = sim.kinhMach.manh.splice(k, 1)[0]; const goc = diemChon(tinh(sim)); let tot = null;
                const ids = [bo.item, ...[...conLai].filter((id) => pinIds.has(id)), ...[...conLai].filter((id) => !pinIds.has(id)).slice(0, 14)]; for (const id of new Set(ids)) { const top = tryPiece(id); if (top && pinIds.has(id)) { tot = { ...top, id }; break; } if (top && (!tot || honHan(top.s, tot.s))) tot = { ...top, id }; }
                if (tot && (pinIds.has(tot.id) || honHan(tot.s, best)) && tot.id !== bo.item) { sim.kinhMach.manh.push(tot.p); if (pinIds.has(tot.id)) sim._giuBuild.add(tot.id); best = tot.s; conLai.delete(tot.id); conLai.add(bo.item); sim._doi = true; }
                else if (honHan(goc, best)) { best = goc; conLai.add(bo.item); sim._doi = true; }
                else sim.kinhMach.manh.splice(k, 0, bo); }
              if (sim._k >= 0 && !hetHan()) break; }
            if (sim._st === 2) { if (kieu === 'nhanh' || thaoMax() < 2) { sim._st = 0; vong = sim._doi ? vong + 1 : VONG; break; } sim._st = 3; { const L0 = sim.kinhMach.manh, ids = L0.map((p, k) => ({ p, k })).filter((x) => !seedLocks.has(x.p.item) && !sim._giuBuild.has(x.p.item)).map((x) => x.k); const gp = ids.map((k) => { sim.kinhMach.manh = L0.filter((_, j) => j !== k); return { k, con: diemChon(tinh(sim)) }; }); sim.kinhMach.manh = L0; sim._tt = gp.sort((a, b) => (b.con.hang - a.con.hang) || (b.con.diem - a.con.diem) || 0).map((x) => x.k); } sim._g = toHop(sim._tt.length, 2, thaoMax()); }   /* món góp ít xét trước; món build được ghim */
            /* tm3 (Huy: tháo nhiều món cùng lúc): cách Kỹ thêm pha tháo 2 món một lúc rồi lấp lại tham lam (2 món đó + mảnh còn lại phẩm cao), nhận nếu tổng tăng.
               Cách cũ chỉ đổi từng món một nên kẹt khi phải bỏ 2 món nhỏ mới đặt được 1 món lớn. */
            if (sim._st === 3) { const L = sim.kinhMach.manh; let nhan = false, conTH = true;
              while (true) { if (het()) break; const nx = sim._g.next(); if (nx.done) { conTH = false; break; } const boS = nx.value.map((i) => sim._tt[i]);
                const ra = boS.map((k) => L[k].item); sim.kinhMach.manh = L.filter((_, k) => !boS.includes(k)).map((q) => ({ ...q })); let cur = diemChon(tinh(sim)); const pool = new Set([...ra, ...[...conLai].filter((id) => pinIds.has(id)), ...[...conLai].filter((id) => !pinIds.has(id)).slice(0, 14)]);
                for (let lan = 0; lan < boS.length + 2 && pool.size; lan++) { let tt = null; for (const id of pool) { const top = tryPiece(id); if (top && pinIds.has(id)) { tt = { ...top, id }; break; } if (top && (!tt || honHan(top.s, tt.s))) tt = { ...top, id }; } if (!tt || (!pinIds.has(tt.id) && !honHan(tt.s, cur))) break; sim.kinhMach.manh.push(tt.p); cur = tt.s; pool.delete(tt.id); }
                const themBuild = sim.kinhMach.manh.some((q) => pinIds.has(q.item) && !sim._giuBuild.has(q.item)); if (honHan(cur, best) || themBuild) { best = cur; for (const q of sim.kinhMach.manh) if (pinIds.has(q.item)) sim._giuBuild.add(q.item); for (const id of ra) conLai.add(id); for (const q of sim.kinhMach.manh) conLai.delete(q.item); sim._doi = true; nhan = true; break; }
                sim.kinhMach.manh = L; }
              if (!nhan && conTH && !hetHan()) break; }
            sim._st = 0; vong = sim._doi ? vong + 1 : VONG; break; } }
        baoTien(sim.kinhMach.manh.length + ' mảnh · vòng ' + (vong + 1) + '/' + VONG); nhuong(); };
      nhuong();
    });
    const giai = !toanLuoi ? giaiCu : async (tranh = cheNghich === 'tranh', baoTien = () => {}, ms = 2000, pin = []) => {
      const isTemplate = Array.isArray(opt.templateIds), locks = isTemplate ? null : safe(nvKhoaTay, new Set());
      const fixed = isTemplate ? pin : nv.kinhMach.manh.filter(p => locks.has(p.item));
      // Thử thêm lưới xuất phát từ cách xếp cũ cho hai hướng cần so sức trụ.
      // Giữ mảnh khóa và dùng cùng cách chấm kinh lộ với các ứng viên khác.
      let seedPlan = null;
      // Thử trước bố cục đủ vòng Huyết tu bằng bộ xếp mẫu nhẹ.
      // Bộ chấm chiến đấu vẫn kiểm lại từng vị trí và so điểm với các lưới khác.
      if (isTemplate && mt === 'chien' && huong.k === 'ma_huyet' && ms >= 650) {
        const initial = kmMay(ctx, {...opt, routeSeed:fixed});
        seedPlan = (await initial?.giai(tranh, baoTien, Math.min(1200, ms / 2), fixed))?.plan;
      } else if (!maCombat && !isTemplate && ['kiem', 'ma_huyet'].includes(huong.k) && !pin.length && ms >= 650) {
        const initial = kmMay(ctx, {...opt, routeSeed:fixed});
        seedPlan = (await initial?.giai(tranh, () => {}, 450))?.plan;
      }
      const result = await huyGiaiLuoiChien({nv, ct, K, tinh, diemChon, honHan, camMa, pin:isTemplate ? [] : pin, fixed,
        templateIds:opt.templateIds, nhanh:kieu === 'nhanh', tranh, baoTien, ms, thao:thaoMax(), hat:opt.hat, hopHuong:mt === 'dulich' ? id => ct.items.get(id)?.bi_dong?.an_tuc || 0 : huong.diem, seedPlan,
        mauHuyet:isTemplate && mt === 'chien' && huong.k === 'ma_huyet', loi:coreItems, uuTienMa:maCombat && MA_T?.ta && maMode !== 'can' ? id => huyMaUuTienMon(ct.items.get(id), maMode, MA_T) : null});
      return result || (isTemplate ? null : {plan:nv.kinhMach.manh, sau:moc, giu:true, duLuot:false, moi:new Set(), boNghich:new Set()});
    };
    const nvMoc = structuredClone(nv); nvMoc.kinhMach.mastery = {}; const moc = tinh(nvMoc); const maGan = [...new Set((nv.kinhMach.manh || []).filter((p) => camMa(p.item)).map((p) => p.item))];
    /* chọn cách xếp như nút ✨ (Tự cân nhắc nghịch…). Đang gắn đồ ma đạo thì cách đang xếp không được giữ. ms: thời gian mỗi lần giải */
    const chon = async (tien, ms, pin = []) => { let R, giuNghich = null, duLuot = true;
      if (cheNghich === 'cho') R = await giai(false, tien(''), ms ? ms * 2 : undefined, pin, 3);
      else if (cheNghich === 'tranh') R = await giai(true, tien(''), ms ? ms * 2 : undefined, pin, 3);
      else { const A = await giai(true, tien(' (1/2)'), ms || 1000, pin, 3); const B = await giai(false, tien(' (2/2)'), ms || 1000, pin, 3); duLuot = A.duLuot && B.duLuot;
        const tot2 = toanLuoi || maGan.length || honHan(diemChon(B.sau), diemChon(moc)) ? B : { plan: [], sau: moc, moi: new Set(), boNghich: new Set(), giu: true };
        const nB = tot2.sau?.diemNghich || 0; const nA = A.sau?.diemNghich || 0;
        const rawA = diemB(A.sau), rawB = diemB(B.sau), raw2 = diemB(tot2.sau);
        if (groups.length && !pin.length && cheNghich !== 'tranh' &&
            (coreRank(A.sau) !== coreRank(tot2.sau) || rank(A.sau) !== rank(tot2.sau)))
          R = coreRank(A.sau) > coreRank(tot2.sau) || coreRank(A.sau) === coreRank(tot2.sau) && rank(A.sau) > rank(tot2.sau) ? A : tot2;
        else if (pin.length && !nB) R = B;
        else if (pin.length && !nA && rawA >= rawB - Math.abs(rawB) * 0.15 &&
            coreRank(A.sau) >= coreRank(B.sau) && rank(A.sau) >= rank(B.sau)) R = A;
        else if (pin.length) { R = B; giuNghich = { n: nB, mat: chenh(A.sau, B.sau) }; }
        else if (!nB) R = tot2.giu ? tot2 : (honHan(diemChon(tot2.sau), diemChon(A.sau)) ? tot2 : A);
        else if (!nA && rawA >= raw2 - Math.abs(raw2) * 0.15) R = A;
        else { R = tot2; giuNghich = { n: nB, mat: chenh(A.sau, tot2.sau) }; } }
      const tranhR = !giuNghich && cheNghich !== 'cho'; const dM = diemB(moc);
      const hetNghich = tranhR && (moc?.diemNghich || 0) > 0 && (R.sau?.diemNghich || 0) === 0 && R.plan.length > 0;
      const bamBuild = pin.length > 0 && pin.some((q) => R.plan.some((p) => p.item === q.item)) && kmLuoi(R.plan) !== kmLuoi(nv.kinhMach.manh);   /* so theo món và vị trí, không theo thứ tự trong mảng */
      const sauChon = diemChon(R.sau), mocChon = diemChon(moc);
      const boMa = maGan.filter(id => !R.plan.some(p => p.item === id));
      const viable = (boMa.length || sauChon.hang >= mocChon.hang) && sauChon.hang >= 0 &&
        (!groups.length || R.giu || huyDkGiuManh(conditions, huyDkTheoPlan(ctx, huong.k, R.plan)));
      const newScore = diemB(R.sau), gainCore = viable && (coreRank(R.sau) > coreRank(moc) || rank(R.sau) > rank(moc));
      const tot = viable && !R.giu && (gainCore || bamBuild || boMa.length > 0 || honHan(sauChon, mocChon) ||
        (hetNghich && (cheNghich === 'tranh' || newScore >= dM - Math.abs(dM) * 0.15)));
      if (!viable) R = { ...R, plan: nv.kinhMach.manh, sau: moc, d: diemB(moc), giu: true };
      return { R: { ...R, d: diemB(R.sau) }, gainCore, giuNghich, tranhR, hetNghich, tot, duLuot: duLuot && R.duLuot !== false, bamBuild, boMa: viable ? boMa : [] }; };
    const khacDuong = (id) => { if (!huong.biet || huong.diem(id)) return null; const tg = safe(() => ct.items.get(id)?.tag, []) || []; const p = [...(ct.schools?.values() || [])].find((x) => x.id !== 'school.' + huong.k && ((x.loc && x.loc.tag) || []).some((t) => tg.includes(t))); return p ? (p.ten || p.id) : null; };
    return { K, ct, nv, act0, mt, maMode, toanLuoi, kieu, cheNghich, tinh, cs, DV, honHan: (a, b) => honHan(diemChon(a), diemChon(b)), diem: diemB, diemThat, soMau, bamMau: !!MAUk, giai, moc, maGan, camMa, chon, buildPlan, khacDuong, tenDuong: huong.ten, combat:theoKinhLo ? combat : null };
  }
  /* Gắn đúng plan bằng nút tháo / gắn mảnh của game. Lỗi: trả chuỗi. Có mảnh không gắn được: trả { loi } */
  /* tm3-2000: áp cách xếp kinh mạch theo đúng hàm game (mã 0.3.2): datManh(piece) đặt (không được chồng), goManh(index) tháo 1 mảnh (chỉ báo "Túi đầy" khi món đó
     không còn bản nào trong túi và túi hết ô), doiManh(index, {x,y,xoay}) dời / xoay chính mảnh đó tại chỗ (không đụng túi), goHetManh() tháo hết (cần đủ ô trống).
     Không tháo hết nữa: giữ mảnh đã đúng, dời mảnh cùng món sang chỗ mới, đặt món mới vào chỗ trống TRƯỚC (đặt xong túi bớt một loại), rồi mới tháo món bị bỏ; lặp tới khi xong
     hoặc hết bước đi được. Mỗi bước kiểm bằng kiemTraDat của game. Không xong thì KM_LOI ghi lý do (lời game). */
  let KM_LOI = '';
  const kmKhoaManh = (p) => !p ? '' : p.item + '|' + p.x + '|' + p.y + '|' + (p.xoay || 0);
  const kmLuoi = (plan) => (plan || []).map(kmKhoaManh).sort().join(',');
  // Xem trước độc lập. Không lập lại kế hoạch, ghi cấu hình hay tự gắn.
  function kmMoiKhoa(ctx) {
    const nv = ctx.run.nhanVat;
    return JSON.stringify([seedKey(), boAct(nv), nv.kinhMach, boDs(nv), nv.tuiDo, nv.natal,
      muaKhoa(ctx), CFG.kmBuild, CFG.kmChot, ctx.run.viTri, ctx.run.nam, ctx.run.tongMon]);
  }
  async function kmMoiXem(ctx) {
    const nv = structuredClone(ctx.run.nhanVat);
    const act = boAct(nv), ds = boDs(nv);
    const bo = [act, ...ds.map((_, i) => i).filter(i => i !== act)].find(i =>
      mauHuong(nv, i).muc === 'chien' && (i === act ? nv.kinhMach.manh : ds[i].pieces || ds[i].manh || []).length);
    const keep = 'Chưa cần đổi · ';
    if (mauHuong(nv, act).muc !== 'chien') return keep + 'Hãy chọn mục tiêu Chiến đấu để so sánh.';
    if (bo === undefined) return keep + 'Chưa có bộ Chiến đấu đã xếp để làm mốc.';
    if (bo !== act) nv.kinhMach.manh = structuredClone(ds[bo].pieces || ds[bo].manh);
    const base = nv.kinhMach.manh;
    const M = kmMay({ ...ctx, run: { ...ctx.run, nhanVat: nv } }, { kieu: 'ky', that: true, pathBoard: bo });
    if (!M || M.mt !== 'chien') return keep + 'Thiếu hàm game.';
    const K = M.K, ct = ctx.content;
    const owned = id => nv.tuiDo[id] > 0 || base.some(p => p.item === id);
    const name = id => itemName(ctx, id);
    function score(plan, extra) {
      const s = structuredClone(nv), km = s.kinhMach;
      km.manh = [];
      for (const p of base) s.tuiDo[p.item] = Math.max(1, s.tuiDo[p.item] || 0);
      if (extra) s.tuiDo[extra] = 1;
      for (const q of plan) {
        const id = q.item, it = ct.items.get(id);
        if (!it || !(s.tuiDo[id] > 0) || id === s.natal?.item || km.manh.some(p => p.item === id) ||
            K.itemPlaceError(s, it, id, -1) || M.camMa(id)) return null;
        const exact = K.validPlacements(s, ct, id, [0, 1, 2, 3]).find(p => kmKhoaManh(p) === kmKhoaManh(q));
        if (!exact) return null;
        km.manh.push(exact);
        if (!base.some(p => p.item === id) && !(km.daLinhNgo || []).includes(id) && K.namLinhNgo(it) > 0) {
          km.mastery ||= {};
          km.mastery[id] ??= 0;
        }
      }
      const now = M.tinh(s);
      if (!now || now.manh.length !== plan.length || now.manh.some(p => !p.thong)) return null;
      const a = M.diemThat(now);
      km.mastery = {};
      const full = M.tinh(s);
      if (!full) return null;
      const b = M.diemThat(full);
      return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null;
    }
    const old = score(base);
    if (!old) return keep + 'Chưa xác minh được bộ làm mốc.';
    const { R, tot } = await M.chon(() => () => {}, 900);
    const plan = tot && !R.giu ? R.plan : base;
    const best = score(plan);
    if (!best) return keep + 'Chưa xác minh được cách đặt đồ sở hữu.';
    const fmt = pair => pair.map(x => num(x, 2)).join(' / ');
    const lines = ['Điểm mod Chiến đấu · ngay lúc gắn / đủ lực · chưa kiểm thắng trận',
      (act === bo ? '' : 'Bộ ' + (act + 1) + ' trống. ') + 'Mốc Bộ ' + (bo + 1) + ' · ' + fmt(old)];
    if (best[0] > old[0] && best[1] >= old[1]) {
      lines.push('Gắn ngay · đồ có sẵn tăng điểm · ' + fmt(best));
      const remove = base.filter(p => !plan.some(q => q.item === p.item));
      if (remove.length) lines.push('Tháo ' + remove.map(p => name(p.item)).join(', '));
      for (const p of plan) if (!base.some(q => kmKhoaManh(q) === kmKhoaManh(p)))
        lines.push((base.some(q => q.item === p.item) ? 'Dời ' : 'Gắn ') + name(p.item) + ' · x=' + p.x + ', y=' + p.y + ', xoay=' + (p.xoay || 0));
    } else lines.push(keep + 'Đồ có sẵn thử được · ' + fmt(best));
    const B = CFG.kmBuild;
    if (B && B.seed === seedKey() && B.mt === M.mt && Array.isArray(B.plan)) {
      // Chỉ xét một món thiếu để tránh gán lợi ích của cả bộ cho một món.
      const missing = B.plan.filter(p => !owned(p.item));
      if (missing.length === 1) {
        const id = missing[0].item, next = score(B.plan, id);
        if (next && next.every((v, i) => v > Math.max(old[i], best[i]))) {
          const p = huyDuongCuaBo(ctx, bo);
          const rules = huyBuildDieuKien(ctx, p, nv, M.tinh({ ...nv, kinhMach: { ...nv.kinhMach, manh: base } }));
          if (rules.ids?.includes(id) && !huyDkNguonChac(ctx, id))
            return [...lines, 'Nên kiếm tiếp · chưa xác minh có hàng cho ' + name(id) + '.'].join('\n');
          const n = nguonMon(ctx, id);
          const label = n && ({ du: 'tiệm dự đoán', sau: 'kệ tương lai dự đoán', thay: 'tiệm đã thấy, chưa xem lại',
            kho: 'bảo khố, kiểm lại điều kiện', dg: 'đấu giá, không chắc thắng' })[n.loai];
          if (label && Number.isFinite(n.gia) && /^linh thạch/.test(n.dv || '') &&
              Number.isFinite(nv.linhThach) && n.gia > nv.linhThach) {
            return [...lines, 'Chưa cần đổi · ' + name(id) + ' vượt số linh thạch hiện có theo giá nguồn.'].join('\n');
          }
          if (label) return [...lines, 'Nên kiếm tiếp · ' + name(id) + ' · cả kế hoạch ' + fmt(next) +
            ' · ' + label + ' · ' + n.ten + ' · kiểm lại giá và tồn kho trước khi mua.'].join('\n');
        }
      }
    }
    return [...lines, 'Nên kiếm tiếp · chưa đủ bằng chứng để khuyên mua.'].join('\n');
  }
  let KM_MOI = null;
  function kmMoiBox() {
    const box = el('div', 'white-space:pre-line;line-height:1.5');
    const out = el('div', '');
    out.setAttribute('data-htt-km-preview', '');
    const currentKey = () => safe(() => kmMoiKhoa(ctxNow()), null);
    const render = () => {
      const key = currentKey();
      if (KM_MOI && key === KM_MOI.key) out.textContent = KM_MOI.text;
    };
    const button = btn('So đồ có sẵn · chỉ xem', async () => {
      if (KM_MOI?.pending) return;
      const key = currentKey();
      if (!key) return;
      const request = { key, pending: true, text: 'Đang thử cách xếp…' };
      KM_MOI = request;
      render();
      try {
        const text = await kmMoiXem(ctxNow());
        request.text = key === currentKey() ? text : 'Trạng thái đã đổi, hãy thử lại.';
      } catch { request.text = 'Chưa đủ dữ liệu để so sánh.'; }
      finally {
        request.pending = false;
        // A periodic refresh may have replaced the original panel during the search.
        if (key === currentKey()) {
          for (const node of document.querySelectorAll('[data-htt-km-preview]')) node.textContent = request.text;
        } else if (out.isConnected) out.textContent = request.text;
      }
    }, 'nut-nho');
    render();
    box.append(button, out);
    return box;
  }
  function kmApDung(plan, { phucHoi = false, diDuong = false } = {}) { if (!BUILD_OWNER.canBuild() || !BUILD_OWNER.canAuto()) return 'Build hoặc tự săn đang do mod khác điều khiển.'; const K = C('character/kinh_mach'); const ctx = ctxNow(); const b2 = safe(() => K.banViec(ctx), null); if (b2) return b2;
    const path = ctx ? huyDuongCuaBo(ctx) : null;
    // Bộ đi đường do người chơi xác nhận dùng điều kiện Liễm tức như lúc xem trước.
    const rules = ctx && !phucHoi && !diDuong && mauHuong(ctx.run.nhanVat, boAct(ctx.run.nhanVat)).muc === 'chien' ? huyBuildDieuKien(ctx, path) : null;
    const current = rules && !huyChoMa(ctx) ? huyDkDuocDung(rules, id => laDoMa(ctx.content, id)) : rules;
    const pinned = new Set(huyDkGhim(current));
    if (huyDkNhom(current).some(g => g.active?.length) && !huyDkGiuManh(current, huyDkTheoPlan(ctx, path, plan)))
      return 'Giữ cách đang gắn vì cách mới sẽ làm mất mảnh bắt buộc đang Thông.';
    const g = G(); const ct = safe(() => ctxNow().content, null); const nvS = () => TT.game.state.run.nhanVat; const st = () => nvS().kinhMach.manh;
    const loiGame = () => safe(() => TT.game.state.error, null); const LOG = [];
    /* tm3-2030: game KHÔNG ném lỗi mà ghi vào state.error → xét thành công theo kết quả thật (số mảnh / vị trí), lỗi lấy từ state.error */
    const thu = (f, ok, ten) => { let e = null; try { f(); } catch (e1) { e = String((e1 && e1.message) || e1); } if (ok()) return null; e = e || String(loiGame() || 'game không làm (không rõ lý do)'); if (LOG.length < 12) LOG.push(ten + ': ' + e); return e; };
    const goI = (i) => { const it0 = (st()[i] || {}).item; if (pinned.has(it0)) return 'Giữ mảnh bắt buộc đang Thông'; if (daThuGo.has(it0)) return 'Túi đầy'; const n0 = st().length; const e = thu(() => (g.goManh || g.removePiece).call(g, i), () => st().length < n0, 'tháo ' + (safe(() => itemName(ctxNow(), it0), it0) || '#' + i)); if (e && /túi/i.test(e)) daThuGo.add(it0); return e; };
    const datP = (p) => { const n0 = st().length; const e = thu(() => (g.datManh || g.placePiece).call(g, { ...p }), () => st().length > n0, 'đặt ' + (safe(() => itemName(ctxNow(), p.item), p.item) || p.item)); if (!e) daThuGo.clear(); return e; };
    const doiI = (i, t) => {
      if (pinned.has(st()[i]?.item)) {
        const next = st().map((q, j) => j === i ? { ...q, x:t.x, y:t.y, xoay:t.xoay || 0 } : q);
        if (!huyDkGiuManh(current, huyDkTheoPlan(ctxNow(), path, next))) return 'Giữ mảnh bắt buộc đang Thông';
      }
      return thu(() => (g.doiManh || g.swapPiece).call(g, i, { x: t.x, y: t.y, xoay: t.xoay || 0 }), () => {
        const q = st()[i];
        return !!q && q.x === t.x && q.y === t.y && (q.xoay || 0) === (t.xoay || 0);
      }, 'dời #' + i);
    };
    const kt = (p, i) => (typeof K.kiemTraDat === 'function' && ct ? safe(() => K.kiemTraDat(nvS(), ct, p, i === undefined ? -1 : i), null) : null);
    const muon = new Map(plan.map((p) => [p.item, { item: p.item, x: p.x, y: p.y, xoay: p.xoay || 0 }])); const khoaMuon = new Set([...muon.values()].map(kmKhoaManh)); let loiCuoi = ''; let tuiDay = false; const daThuGo = new Set();
    const xong = () => st().length === muon.size && st().every((q) => khoaMuon.has(kmKhoaManh(q)));
    for (let lan = 0; lan < 2 && !xong(); lan++) { daThuGo.clear(); for (let buoc = 0; buoc < 80 && !xong(); buoc++) {   /* tm3-2100 (Huy): thử lại thêm 1 lần, vẫn không được thì trả lại như cũ */ let tien = false; const cur = st().map((q) => ({ ...q }));
      /* 1. món giữ lại mà sai chỗ: dời tại chỗ */
      for (let i = 0; i < cur.length && !tien; i++) { const t = muon.get(cur[i].item); if (!t || kmKhoaManh(cur[i]) === kmKhoaManh(t)) continue; if (kt(t, i)) continue; const e = doiI(i, t); if (!e) tien = true; else loiCuoi = e; }
      if (tien) continue;
      /* 2. món mới: đặt vào chỗ trống */
      for (const t of muon.values()) { if (tien) break; if (st().some((q) => q.item === t.item)) continue; const e0 = kt(t); if (e0) { loiCuoi = String(e0); continue; } const e = datP(t); if (!e) tien = true; else loiCuoi = e; }
      if (tien) continue;
      /* 3. tháo món bị bỏ (món chặn chỗ của món mới trước) */
      const bo = cur.map((q, i) => ({ q, i })).filter((x) => !muon.has(x.q.item));
      for (const x of bo) { const e = goI(x.i); if (!e) { tien = true; break; } if (/túi/i.test(e)) tuiDay = true; else loiCuoi = e; }
      if (tien) continue;
      /* 4. món giữ lại sai chỗ mà dời không được (vướng nhau): tháo ra để đặt lại */
      for (let i = 0; i < cur.length && !tien; i++) { const t = muon.get(cur[i].item); if (!t || kmKhoaManh(cur[i]) === kmKhoaManh(t)) continue; const e = goI(i); if (!e) tien = true; else if (/túi/i.test(e)) tuiDay = true; else loiCuoi = e; }
      if (tien) continue;
      /* 5. tm3-2015 (túi đầy, không tháo được): dời mảnh đang chặn sang chỗ hợp lệ khác (doiManh không đụng túi) để món mới có chỗ đặt */
      for (const t of muon.values()) { if (tien) break; if (st().some((q) => q.item === t.item) || !kt(t)) continue; const c2 = st().map((q) => ({ ...q }));
        const chan = c2.map((q, i) => i).filter((i) => !kt(t, i)).sort((a, b) => (muon.has(c2[a].item) ? 1 : 0) - (muon.has(c2[b].item) ? 1 : 0));
        for (const i of chan) { if (tien) break; const q0 = c2[i]; if (muon.has(q0.item) && kmKhoaManh(q0) === kmKhoaManh(muon.get(q0.item))) continue;
          const pos = (safe(() => K.validPlacements(nvS(), ct, q0.item, [0, 1, 2, 3], i), []) || []).filter((v) => v && typeof v.x === 'number').slice(0, 60);
          for (const v of pos) { const e = doiI(i, v); if (e) continue; if (!kt(t)) { const e2 = datP(t); if (!e2) { tien = true; break; } }
            doiI(i, q0); } } }
      if (!tien) break; } }
    CTX_RUN = null; DATA_VER++;
    if (xong()) { KM_LOI = ''; return null; }
    { const datHet = [...muon.values()].every((t) => st().some((q) => kmKhoaManh(q) === kmKhoaManh(t))); const du0 = st().filter((q) => !muon.has(q.item)).length;
      if (datHet) { KM_LOI = ''; if (du0) act('xếp kinh mạch: đủ mảnh mới, còn ' + du0 + ' mảnh cũ chưa tháo được (túi đầy) nên vẫn gắn ở chỗ trống'); return null; } }   /* đủ món mới, món cũ còn dư vẫn gắn ở chỗ khác: không hại */
    const thieu = [...muon.values()].filter((t) => !st().some((q) => kmKhoaManh(q) === kmKhoaManh(t))).length; const thua = st().filter((q) => !muon.has(q.item)).length;
    KM_LOI = 'còn ' + thieu + ' mảnh chưa đặt đúng' + (thua ? ', ' + thua + ' mảnh cũ chưa tháo được' : '') + (tuiDay ? ' vì TÚI ĐẦY: cần trống khoảng ' + Math.max(1, thua) + ' ô trong túi (kinh mạch cũng không còn chỗ để dời tạm)' + (() => { const sv0 = safe(() => G().shopView(), null); const ban = new Set(((sv0 && sv0.sells) || []).filter((y) => y && !y.lockedReason && (y.unitPrice || 0) > 0).map((y) => y.itemId)); const L = (safe(() => donTuiDeXuat(ctxNow()), []) || []).map((x) => ({ x, b: ban.has(x.id) })).sort((a, b) => b.b - a.b).slice(0, 5).map(({ x, b }) => x.it.ten + (x.n > 1 ? ' ×' + x.n : '') + (sv0 && sv0.sells ? (b ? ' (bán được ở đây)' : ' (tiệm này không thu)') : ''));   /* tm3-2130: ưu tiên món bán được ngay ở tiệm đang đứng */ return L.length ? '. Gợi ý bán / nộp: ' + L.join(', ') + ' (Túi đồ → 🧹)' : '. Bán / nộp bớt vài món'; })() + ', rồi mod xếp lại.' : (loiCuoi ? ' (game báo: ' + loiCuoi + ')' : '')) + (LOG.length ? ' · nhật ký: ' + LOG.slice(-6).join('; ') : '');   /* tm3-2045: lỗi gốc (túi đầy) trước, kèm món rác cụ thể */
    return { loi: Math.max(1, thieu) }; }
  /* Tự xếp kinh mạch tự động (CFG.kmTuDong): túi / kinh mạch / cảnh giới / tùy chọn đổi thì tính lại lúc rảnh; có cải thiện theo điểm đã chọn thì tự áp */
  /* Mốc "đã xử lý" của tự xếp (k) và tự lập build (bk), giữ riêng từng bộ trong cấu hình để F5 hoặc đổi bộ qua lại không làm mod xếp lại từ đầu.
     tay = dấu lúc người chơi tự áp / hoàn tác: còn đúng dấu này thì tự xếp đứng yên. Gán k = '' nghĩa là buộc xếp lại, kể cả khi đang giữ cách tay. */
  const kmMoc = (bo) => { const life = mauKiep(); const i = bo ?? boAct(runNow()?.nhanVat); const M = CFG.kmMoc; return life && M && M.life === life && M.bo && M.bo[i] || {}; };
  function kmMocDat(patch, bo) { const life = mauKiep(); if (!life) return; const i = bo ?? boAct(runNow()?.nhanVat); if (!CFG.kmMoc || CFG.kmMoc.life !== life) CFG.kmMoc = { life, bo: {} };
    const cu = CFG.kmMoc.bo[i] || {}; const moi = { ...cu, ...patch }; if (JSON.stringify(cu) === JSON.stringify(moi)) return; CFG.kmMoc.bo[i] = moi; saveCfg(); }
  const KM_TD = { dang: false, t: 0, lan: 0, thieu: 0,   /* thieu: số lần hết giờ mà chưa thử hết món */
    get k() { return kmMoc().k || ''; }, set k(v) { kmMocDat(v ? { k: v } : { k: '', tay: '', doi: 0 }); },
    get bk() { return kmMoc().bk || ''; }, set bk(v) { kmMocDat({ bk: v }); } };
  /* Chuỗi dài (cả túi) rút còn một mã ngắn để lưu. */
  const kmMa = (t) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  /* tm3 (Huy): món kinh mạch (túi + vừa tháo) không nằm trong cách xếp đang dùng sau lần tự xếp gần nhất, kèm lý do → viền xanh lam chấm (vdQuet) */
  const KM_LOAI = new Map();
  function kmGhiLoai(M, C0, apDung) { const R = C0.R; const ct = M.ct; const nv = M.nv; const K = M.K; KM_LOAI.clear();
    const cu = (nv.kinhMach.manh || []).map((p) => p.item); const dung = new Set(apDung && !R.giu ? R.plan.map((p) => p.item) : cu); const moi = [...dung].filter((id) => !cu.includes(id));
    const MTT = { chien: 'Chiến đấu', bequan: 'Bế quan', dotpha: 'Đột phá' }[M.mt] || M.mt;
    const ids = new Set([...cu, ...Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0 && safe(() => K.laManh(ct.items.get(id)), false))]);
    const boK = safe(() => boMonKhac(nv), new Set()) || new Set();   /* tm4-1115: món nằm trong bộ khác không phải món bị bỏ */
    for (const id of ids) { if (dung.has(id) || id === nv.natal?.item || boK.has(id)) continue; let ly;
      if (M.camMa(id)) ly = 'đồ ma đạo (ma khí): tự xếp không gắn';
      else if (R.boNghich && R.boNghich.has(id)) ly = 'gây nghịch kinh mạch';
      else { const k = M.khacDuong(id); ly = k ? 'thuộc đường ' + k + ', không phải đường ' + (M.tenDuong || 'đang tu') : 'không lọt cách xếp tốt nhất (mục tiêu ' + MTT + ')'; }
      if (cu.includes(id) && apDung) ly = 'bị tháo khỏi kinh mạch' + (moi.length ? ', thay bằng ' + moi.map((x) => itemName({ content: ct }, x)).join(', ') : '') + ' · ' + ly;
      KM_LOAI.set(id, ly); }
    VD.t = 0; safe(vdQuet); }
  /* Món kinh mạch đang có = túi + đang gắn: đổi chỗ trên lưới không làm danh sách này đổi. */
  const kmMonCo = (c) => { const K = C('character/kinh_mach'); const v = c.run.nhanVat; return [...new Set([...Object.keys(v.tuiDo || {}).filter((id) => v.tuiDo[id] > 0 && safe(() => K.laManh(c.content.items.get(id)), false)), ...(v.kinhMach.manh || []).map((q) => q.item)])].filter(Boolean).sort().join(','); };
  const kmTuyChon = (ctx) => [CFG.kmMau !== false, CFG.kmMuc, CFG.kmKieu, CFG.kmNghich, CFG.kmNghichCD, huyChoMa(),
    (CFG.kmCam || []).join('+'), CFG.kmThaoMax, CFG.kmBamMau, CFG.kmBamMauHs, ...huyMaMoc(ctx)].join(',');
  /* Điều kiện để tự xếp chạy lại, đúng như lời ghi ở công tắc: món mới, lên cảnh giới, đổi tùy chọn. Không gồm cách đang xếp, nên tự tay dời món trong game không bị mod xếp lại.
     Không gồm hướng tu: đổi hướng không được tự đổi đồ (xem huySauDoiHuong). */
  const kmDauCo = (c) => { const v = c.run.nhanVat; return [mauKiep(), boAct(v), kmMonCo(c), v.canhGioi + '.' + v.tieuCanhGioi, kmTuyChon(c)].join('|'); };
  const kmKhoaTuXep = (c) => kmMa([kmDauCo(c), !!CFG.kmTuDong, CFG.kmTuDongBamBuild !== false && CFG.kmBuild ? kmLuoi(CFG.kmBuild.plan) : ''].join('|'));
  const kmKhoaTuLap = (ctx) => {
    const nv = ctx.run.nhanVat;
    return kmMa([mauKiep(), boAct(nv), kmMonCo(ctx), nv.canhGioi, CFG.kmMuc, CFG.kmNghich, CFG.kmNghichCD, huyChoMa(), CFG.kmBamMau, CFG.kmBamMauHs, ...huyMaMoc(ctx)].join('|'));
  };
  function kmGhiMocTuDong(ctx) {
    if (!ctx) return;
    kmMocDat({ k: kmKhoaTuXep(ctx), bk: kmKhoaTuLap(ctx), tay: kmMa(kmDauCo(ctx)), doi: 0 });
  }
  const kmDangGiuTay = (ctx) => { const t = kmMoc().tay; return !!t && !!ctx && t === kmMa(kmDauCo(ctx)); };
  /* Dấu của một lần xem trước: đổi bất kỳ thứ nào ở đây thì phương án đã tính không còn dùng được. Khóa do mod tự đặt không tính. */
  function kmDauXem(ctx) {
    const nv = ctx?.run?.nhanVat; if (!nv) return null;
    const { mastery, wornYears, loadouts, ...luoi } = nv.kinhMach;
    return JSON.stringify([kmDauCo(ctx), CFG.kmMuc === 'dulich' ? ctx.run.viTri : null, huyHuongBo(ctx).khoa, { ...luoi, manh: kmLuoi(luoi.manh) }, nv.path, nv.chiSo, nv.thuongThe, nv.fire, nv.intent, nv.familiarSlots, nv.familiars, nv.natal?.item || '', [...nvKhoaTay()].sort()]);
  }
  /* Hoàn tác chỉ có nghĩa trên đúng kiếp, đúng bộ và khi lưới vẫn như lúc vừa áp. Bản ghi cũ không có dấu này thì không biết của bộ nào nên không dùng. */
  const kmDauHoanTac = (nv) => [mauKiep(), boAct(nv), nv.kinhMach.manh.map(kmKhoaManh).sort()];
  /* Mỗi bộ giữ bản hoàn tác riêng: tự xếp ở bộ này không làm mất lượt hoàn tác của bộ kia. */
  function kmGhiHoanTac(cuList) {
    const nv = runNow().nhanVat;
    CFG.kmHoanTac = { ...CFG.kmHoanTac, [boAct(nv)]: { luoi: cuList, dau: kmDauHoanTac(nv) } };
    delete CFG.kmCu;   /* bản ghi của 8.12.10, không dùng nữa */
    saveCfg();
  }
  function kmBanHoanTac() {
    const nv = runNow()?.nhanVat, ban = nv && CFG.kmHoanTac?.[boAct(nv)];
    return ban && JSON.stringify(ban.dau) === JSON.stringify(kmDauHoanTac(nv)) ? ban.luoi : null;
  }
  function kmTuDong(ctx) {
    if (!BUILD_OWNER.canBuild() || !BUILD_OWNER.canAuto() || KM_TD.dang || !ranhViec(ctx) || inTrip() || Date.now() - KM_TD.t < 15000) return;
    const K = C('character/kinh_mach'); if (!K.laManh || safe(() => K.banViec(ctx), 'x')) return;
    boDongBo();
    huyTheoDoiHuong(ctx);
    /* Hướng của bộ này đổi lúc bộ khác đang dùng: vừa chuyển sang thì giữ đồ, chờ người chơi bấm hoặc có món mới. */
    if (kmMoc().doi && !kmMoc().tay) { kmGhiMocTuDong(ctx); kmMocDat({ doi: 1 }); return; }
    const nv = ctx.run.nhanVat, kh = kmKhoaTuXep(ctx);
    /* Tự lập lại chỉ khi danh sách món hoặc mục tiêu đổi. */
    if (CFG.kmBuildTuDong && !huyBuildDaXoa(ctx)) { const bk = kmKhoaTuLap(ctx);
      if (bk !== KM_TD.bk) { const cu = JSON.stringify(CFG.kmBuild || null); KM_TD.dang = true; KM_TD.t = Date.now(); const dau0 = huyBuildDau(nv);
        muaCombo(ctx, { offers: [], wallet: 0, currency: 'cong_hien' }).then(() => { if (!BUILD_OWNER.canBuild() || huyBuildDau(runNow()?.nhanVat) !== dau0) return;   /* đổi bộ / kiếp giữa chừng: không đánh dấu đã lập, lần kiểm sau tính lại */
          KM_TD.bk = bk; const moi = JSON.stringify(CFG.kmBuild || null); if (moi !== cu) { MUA.combo = null; const B = CFG.kmBuild; const tin = 'Tự lập lại build mục tiêu' + (B ? ': ' + B.mua.map((id) => itemName(ctxNow() || ctx, id)).join(', ') : ''); act(tin); safe(() => feed('🎯 ' + tin)); DATA_VER++; } })
          .catch((er) => { note(er); if (huyBuildDau(runNow()?.nhanVat) === dau0) KM_TD.bk = bk; }).finally(() => { KM_TD.dang = false; KM_TD.t = 0; }); return; } }
    if (!CFG.kmTuDong || kh === KM_TD.k || kmDangGiuTay(ctx)) return;
    /* Khi tắt bám build mục tiêu, bỏ hẳn nhánh gắn build cũ; để bộ giải so mọi tổ hợp đồ đang có theo mục tiêu/chế độ đã chọn. */
    const M = safe(() => kmMay(ctx), null); if (!M) return; KM_TD.dang = true; KM_TD.t = Date.now(); const truoc = kmDauXem(ctx);
    const pinBuild = CFG.kmTuDongBamBuild !== false ? M.buildPlan() : []; M.chon(() => () => {}, 700 * 2 ** KM_TD.thieu, pinBuild).then((C0) => { KM_TD.dang = false;
      const c2 = ctxNow(); if (!BUILD_OWNER.canBuild() || !BUILD_OWNER.canAuto() || !CFG.kmTuDong || !c2 || !ranhViec(c2) || inTrip() || safe(() => K.banViec(c2), 'x')) return;   // đang bận / đã tắt: bỏ kết quả cũ
      if (kmKhoaTuXep(c2) !== kh || kmDauXem(c2) !== truoc || kmDangGiuTay(c2)) return;   // túi / bộ / khóa tay / mục tiêu / tùy chọn đổi trong lúc tính: bỏ kết quả cũ, lần kiểm sau tính lại
      if (!C0) return;
      /* Máy yếu hoặc túi quá nhiều món: chưa thử hết món thì chưa kết luận là không có cách hơn, lần sau tính lâu gấp đôi. */
      if (!C0.tot && !C0.duLuot && KM_TD.thieu < 3) { KM_TD.thieu++; return; }
      KM_TD.thieu = 0;
      if (!C0.tot) { KM_TD.k = kh; KM_TD.lan = 0; safe(() => kmGhiLoai(M, C0, false)); return; }
      const R = C0.R; const dM = M.diem(M.moc);
      const cuList = nv.kinhMach.manh.map((p) => ({ ...p })); const e = kmApDung(R.plan);
      if (typeof e === 'string') { act('tự xếp kinh mạch: ' + e); return; }
      /* Vừa đổi được lưới thì cho tính thêm vài lượt từ cách mới; hết lượt hoặc không đổi gì thì coi như xong với danh sách món này. */
      const doiLuoi = kmLuoi(runNow().nhanVat.kinhMach.manh) !== kmLuoi(cuList); if (e || !doiLuoi || ++KM_TD.lan >= 5) { KM_TD.k = kh; KM_TD.lan = 0; }
      if (e && e.loi) { const lo = KM_LOI; safe(() => kmApDung(cuList, { phucHoi: true })); KM_LOI = 'tự xếp hỏng ' + e.loi + ' mảnh' + (lo ? ' (' + lo + ')' : '') + ', đã trả lại như cũ'; act('tự xếp kinh mạch: ' + KM_LOI); return; }
      if (!doiLuoi) return;
      kmGhiHoanTac(cuList); KM_GIU.k = ''; safe(() => kmGhiLoai(M, C0, true));
      const A0 = M.cs(M.moc || {}), B0 = M.cs(R.sau || {}); const ds = Object.keys(B0).map((k) => [k, (B0[k] || 0) - (A0[k] || 0)]).filter(([, d]) => d >= 0.05).sort((x, y) => y[1] / (Math.abs(A0[y[0]]) + 1) - x[1] / (Math.abs(A0[x[0]]) + 1)).slice(0, 2).map(([k, d]) => k.toLowerCase() + ' +' + num(d, 1) + (M.DV[k] || ''));
      const tin = 'Tự xếp kinh mạch' + (C0.bamBuild ? ' theo build mục tiêu' : '') + (M.bamMau ? ' · có ưu tiên build mẫu' : '') + (ds.length ? ': ' + ds.join(', ') : '') + (C0.boMa.length ? ' · tháo đồ ma đạo ' + C0.boMa.map((id) => itemName(c2, id)).join(', ') : '') + (C0.hetNghich ? ' · hết nghịch' : '');
      act(tin); toast('🧘 ' + tin); safe(() => feed('🧘 ' + tin + ' (Hoàn tác ở mục Kinh mạch)')); DATA_VER++;
    }).catch((er) => { KM_TD.dang = false; note(er); });
  }
  // Tỉ lệ lộ ma khí theo game: __HTT_MA()
  safe(() => { window.__HTT_MA = () => { const c = ctxNow(); if (!c) return 'chưa vào kiếp'; const r = c.run; const sm = typeof r.flags?.mon_phai === 'string' ? r.flags.mon_phai : null;
    return { son_mon: sm && placeName(c, sm), ti_le_ve_son_mon: sm ? maRui(c, sm) : null, ti_le_noi_dang_dung: maRui(c, r.viTri), do_ma_gan_kinh_mach: maTrenNguoi(c).map((id) => itemName(c, id) + ' (' + maSchool(c.content.items.get(id)) + ')'), tong_ma: tongLaMa(c), choMa: !!CFG.choMa }; }; });
  // Dò dữ liệu món (tìm cách game đánh dấu đồ ma đạo): __HTT_DO('item.huyet_hoa_cham') hoặc __HTT_DO('Huyết Hỏa Châm')
  safe(() => { window.__HTT_DO = (q) => { const c = ctxNow(); if (!c) return 'chưa vào kiếp'; let it = c.content.items.get(q); if (!it) for (const x of c.content.items.values()) if (x.ten === q) { it = x; break; }
    if (!it) return 'không thấy món'; return { mon: JSON.parse(JSON.stringify(it)), laDoMa: laDoMa(c.content, it.id), phaiMa: safe(() => [...c.content.schools.values()].filter((x) => /ma|ta/.test(String(x.id))).map((x) => ({ id: x.id, ten: x.ten, tag: x.loc && x.loc.tag })), null) }; }; });
  // Dò hàm của game (để nối nút Nộp / Bán): __HTT_HAM('ban|nop|sell|quyen|tang') → tên hàm + dòng đầu mã
  safe(() => { window.__HTT_HAM = (q) => { const re = new RegExp(q || 'ban|nop|sell|quyen|tang|donate|cong', 'i'); const out = {}; let o = TT.game;
    while (o && o !== Object.prototype) { for (const n of Object.getOwnPropertyNames(o)) { if (!re.test(n) || out[n]) continue; const f = safe(() => TT.game[n], null); out[n] = typeof f === 'function' ? String(f).replace(/\s+/g, ' ').slice(0, 220) : typeof f; } o = Object.getPrototypeOf(o); }
    const core = {}; for (const m of Object.keys(TT.core || {})) { const ks = safe(() => Object.keys(TT.core[m]).filter((k) => re.test(k)), []); if (ks.length) core[m] = ks; } return { game: out, core }; }; });
