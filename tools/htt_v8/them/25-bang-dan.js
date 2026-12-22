// Bảng đan + viền 💊 ở tiệm + báo hết đan + Tự Săn dùng đan trong trận (bản Huy, port từ 5.0.3 tm3-1340). Bổ sung them/20-mua-dan.js.
// Đan chữa thương = healOf > 0 và dùng được (healTooWeak, itemUseBlockReason); đan hồi khí huyết = tran.khi_huyet (không bộc phát).
// Chỗ kiếm: tiệm đã thấy giá trong kiếp này (CFG.danGia, ghi khi mở màn mua) + lời "nghe nói" của game (world/lookup.itemSources).
// Móc: vá "đan: …" trong tools/htt_v8/dung.py (runChecks gọi danBao; trận dùng tuDanhCfg()).
CFG.dan = Object.assign({ canhBao: true, min: 2, tranDung: false, vien: true }, CFG.dan || {});
if (CFG.dan.minMau === undefined) CFG.dan.minMau = CFG.dan.min;   /* 8.3.5: min = đan chữa thương, minMau = đan hồi khí huyết (cấu hình cũ: lấy số cũ) */
const danPick = () => khoHam('character/heal_item', 'pickHealItem');
const danMauOf = (it) => { const t = it && it.tran; return it && t && it.loai === 'dan_duoc' && Number(t.khi_huyet) > 0 && !t.bao_phat && !t.thuong_the && !t.chieu && !t.khong_che && !t.bo_chay && !t.thuan ? Number(t.khi_huyet) : 0; };
const danLyMau = (ctx, it) => { const cg = ctx.run.nhanVat.canhGioi || 0; return it.canh_gioi !== undefined && cg > it.canh_gioi + 2 ? 'đan cảnh giới thấp: lượng hồi bị chặn theo cảnh giới của đan, hồi rất ít' : null; };
const danTaMau = (x) => 'hồi ~' + num(Math.round(x * 1000) / 10, 1) + '% khí huyết tối đa (trong trận)';
const danTaThuong = (h) => 'đỡ ' + h + ' bậc thương thế';
/* đan trong túi */
function danTui(ctx) { const nv = ctx.run.nhanVat; const ct = ctx.content; const T = { thuong: [], mau: [], nThuong: 0, nMau: 0 }; let a = 0, d = 0, m = 0;
  for (const [id, n] of Object.entries(nv.tuiDo || {})) { if (!(n > 0)) continue; const it = ct.items.get(id); if (!it) continue;
    const h = danHealOf(it); const mm = danMauOf(it); const lyT = h > 0 ? danLyThuong(ctx, it) : null; const lyM = mm > 0 ? danLyMau(ctx, it) : null;
    if (h > 0) T.thuong.push({ id, it, n, heal: h, ly: lyT });
    if (mm > 0) T.mau.push({ id, it, n, mau: mm, ly: lyM, kep: h > 0 });
    /* 8.3.5: viên vừa chữa thương vừa hồi khí huyết (hai tác dụng) dùng được cho cả hai việc nhưng chỉ đếm MỘT lần: ưu tiên lấp chỉ tiêu chữa thương, phần dư mới tính vào đan hồi khí huyết (không mua thừa, không đếm trùng) */
    if (h > 0 && mm > 0) { const okT = !lyT, okM = !lyM; if (okT && okM) d += n; else if (okT) a += n; else if (okM) m += n; }
    else if (h > 0) { if (!lyT) a += n; } else if (mm > 0) { if (!lyM) m += n; } }
  const giuT = Math.max(0, Math.floor(Number(CFG.dan.giu) || 0)); const dKep = Math.max(0, d - Math.max(0, giuT - a));
  T.nThuong = a + d; T.nMau = m + dKep; T.nKep = d; T.nMauRieng = m;
  const xep = (a, b) => (!!a.ly - !!b.ly) || ((b.heal || b.mau) - (a.heal || a.mau)) || ((a.it.gia || 0) - (b.it.gia || 0)); T.thuong.sort(xep); T.mau.sort(xep);
  T.chon = safe(() => { const P = danPick(); return P && Number(nv.thuongThe) > 0 ? P(nv, ct.items, CFG.san.anDan === 'lon' ? 'strongest' : 'cheapest', ctx.run.flags || {}) : null; }, null); return T; }
/* mọi đan dùng được ở cảnh giới này, nhớ theo kiếp + cảnh giới */
const DANV = { k: '', ds: null, ng: new Map() };
function danUngVien(ctx) { const nv = ctx.run.nhanVat; const k = seedKey() + '|' + (nv.canhGioi || 0) + '|' + (nv.tieuCanhGioi || 0); if (DANV.k === k && DANV.ds) return DANV.ds;
  const ds = { thuong: [], mau: [] };
  for (const it of ctx.content.items.values()) { if (!it || !it.id) continue; const h = danHealOf(it); const m = h > 0 ? 0 : danMauOf(it); if (!(h > 0) && !(m > 0)) continue;
    if (h > 0 && !danLyThuong(ctx, it)) ds.thuong.push({ id: it.id, it, heal: h }); else if (m > 0 && !danLyMau(ctx, it)) ds.mau.push({ id: it.id, it, mau: m }); }
  const gia = (x) => (typeof x.it.gia === 'number' ? x.it.gia : 1e12); ds.thuong.sort((a, b) => b.heal - a.heal || gia(a) - gia(b)); ds.mau.sort((a, b) => b.mau - a.mau || gia(a) - gia(b));
  DANV.k = k; DANV.ds = ds; DANV.ng = new Map(); return ds; }
/* giá đan đã thấy ở tiệm trong kiếp này (ghi khi màn mua đang mở) */
function danGhiGia() { if (!document.querySelector('.ui-trade')) return; const sv = safe(() => G().shopView(), null); if (!sv || !Array.isArray(sv.offers)) return; const ctx = ctxNow(); if (!ctx) return;
  let D = CFG.danGia; if (!D || D.seed !== seedKey()) D = CFG.danGia = { seed: seedKey(), ds: {} }; let doi = false; const dv = sv.currency === 'cong_hien' ? 'cống hiến' : 'linh thạch';
  for (const o of sv.offers) { if (!o || !(o.unitPrice > 0)) continue; const it = ctx.content.items.get(o.itemId); if (!it || !(danHealOf(it) > 0 || danMauOf(it) > 0)) continue;
    const cu = D.ds[o.itemId]; const sl = safe(() => (ctx.run.active && ctx.run.active.slot) || ctx.run.viTri, null) || null;   /* 8.2.0: nhớ nơi tiệm đứng để nút 📍 Đi tới */
    if (!cu || cu.gia !== o.unitPrice || cu.ten !== (sv.title || 'tiệm') || (sl && cu.slot !== sl)) { D.ds[o.itemId] = { gia: o.unitPrice, ten: sv.title || 'tiệm', dv, nam: Math.floor(ctx.run.nam || 0), slot: sl }; doi = true; } }
  if (doi) saveCfg(); }
const danShopGia = (id) => { const D = CFG.danGia; return D && D.seed === seedKey() ? D.ds[id] || null : null; };
function danNguon(ctx, id, max) { const out = []; const sg = danShopGia(id); if (sg) out.push('Đã thấy bán: ' + sg.ten + ' · ' + num(sg.gia) + ' ' + sg.dv + (sg.nam !== undefined ? ' (năm ' + sg.nam + ')' : ''));
  const kk = id + '|' + (ctx.run.viTri || '') + '|' + Math.floor(ctx.run.nam || 0); if (!DANV.ng.has(kk)) { const f = khoHam('world/lookup', 'itemSources'); DANV.ng.set(kk, f ? (safe(() => f(ctx, id), []) || []).map((x) => String((x && x.text) || '')).filter((t) => t && !/^Chưa ai nghe nói/.test(t)) : []); }
  for (const t of DANV.ng.get(kk)) { if (out.length >= (max || 3)) break; out.push(t); } return out; }
function danGoiY(ctx, loai) { const V = danUngVien(ctx)[loai] || []; const thg = Number(ctx.run.nhanVat.thuongThe) || 1;
  const co = V.map((x) => ({ x, sg: danShopGia(x.id) })).filter((y) => y.sg); const du = co.filter((y) => loai !== 'thuong' || y.x.heal >= thg).sort((a, b) => a.sg.gia - b.sg.gia);
  const y = du[0] || co[0]; if (y) return 'Mua ' + y.x.it.ten + ' ở ' + y.sg.ten + ' (' + num(y.sg.gia) + ' ' + y.sg.dv + ').';
  const x = V.find((z) => loai !== 'thuong' || z.heal >= thg) || V[0]; if (!x) return 'Chưa thấy đan nào hợp cảnh giới.'; const n = danNguon(ctx, x.id, 1);
  return 'Nên tìm ' + x.it.ten + (n.length ? ': ' + n[0] : '') + ' (xem Tu hành → Tự Săn → Đan dược).'; }
/* báo khi bị thương mà hết đan, hoặc số viên dùng được dưới ngưỡng (gọi trong runChecks để thẻ báo sống đúng nhịp kiểm của gốc) */
function danBao(ctx) { if (CFG.dan.canhBao === false) return; const nv = ctx.run.nhanVat; const T = danTui(ctx); let min = Math.max(0, Math.floor(Number(CFG.dan.min) || 0)); if (CFG.dan.tuMua) min = Math.min(min, Math.max(0, Math.floor(Number(CFG.dan.giu) || 0))); let minM = Math.max(0, Math.floor(Number(CFG.dan.minMau) || 0)); if (CFG.dan.tuMua) minM = Math.min(minM, danGiuMau());   /* 8.3.5: tự mua chỉ mua tới 'giữ đủ' nên ngưỡng báo không vượt số đó */ const thg = Number(nv.thuongThe) || 0; const o = { open: ['td', 'san'] };
  if (thg > 0 && !T.nThuong) notify('tho', 'dan|thuong', 'Bị thương mà túi không có đan chữa dùng được', danGoiY(ctx, 'thuong'), Object.assign(o, { st: 'h' + thg }));
  else if (min && T.nThuong < min) notify('tho', 'dan|it', 'Sắp hết đan chữa thương', 'Còn ' + T.nThuong + ' viên dùng được (ngưỡng ' + min + '). ' + danGoiY(ctx, 'thuong'), Object.assign(o, { lv: 'vang', st: 'n' + T.nThuong }));
  if (CFG.dan.tranDung && minM && T.nMau < minM) notify('tho', 'dan|mau', 'Sắp hết đan hồi khí huyết', 'Còn ' + T.nMau + ' viên dùng được trong trận (ngưỡng ' + minM + '). ' + danGoiY(ctx, 'mau'), Object.assign(o, { lv: 'vang', st: 'm' + T.nMau })); }
/* trận do mod tự đánh: có cho dùng đan không (mặc định tắt). Chỉ đan hồi khí huyết / linh lực, không bộc phát */
const tuDanhCfg = () => (CFG.dan && CFG.dan.tranDung ? Object.assign({}, TU_DANH, { usePills: true, pillRules: { healBelow: 0.45, spiritBelow: 0.3, maxGrade: 0, burstOn: 'never' } }) : TU_DANH);
/* viền cam 💊 / ❤ trên ô đan dùng được ở màn mua (tab Đổi / Mua), dòng tóm tắt 1 dòng dưới bộ lọc. Ô nhận món bằng React fiber (memoizedProps.it), khớp tên với aria-label */
function danTileId(o) { const t = norm(o.getAttribute('aria-label') || ''); for (const k of Object.keys(o)) if (k.startsWith('__reactFiber$')) for (const f0 of [o[k], o[k] && o[k].alternate]) { let f = f0;
  for (let i = 0; f && i < 6; i++, f = f.return) { const it = f.memoizedProps && f.memoizedProps.it; if (it && typeof it === 'object' && typeof it.id === 'string') { if (!t || norm(it.ten || '') === t || norm(safe(() => ctxNow().content.items.get(it.id).ten, '') || '') === t) return it.id; break; } } } return null; }
function danCss() { if (document.getElementById('htt-dan-css')) return; const st = document.createElement('style'); st.id = 'htt-dan-css';
  st.textContent = '[data-htt-dan]{box-shadow:inset 0 0 0 3px #c05621 !important;position:relative}[data-htt-dan]::before{content:attr(data-htt-dan);position:absolute;bottom:1px;left:1px;font-size:10px;line-height:1.1;padding:0 3px;border-radius:4px;background:#c05621;color:#fff;z-index:2;pointer-events:none}'; document.head.append(st); }
/* Dấu của màn tiệm: tab, từng ô, túi, ví, thương thế, cài đặt đan và nhãn mod đang vẽ. Dấu không đổi thì khỏi hỏi lại kệ hàng của game. */
let DAN_DAU = '';
function danDau(d) {
  const r = runNow(), nv = r?.nhanVat; if (!nv) return '';
  const tiles = [...d.querySelectorAll('.ui-item-tile')].map((o) => o.getAttribute('aria-label') + (o.getAttribute('aria-pressed') === 'true' ? '*' : ''));
  return JSON.stringify([seedKey(), r.nam, r.viTri, r.active?.id, d.querySelector('[role="tab"][aria-selected="true"]')?.textContent, tiles, nv.tuiDo, nv.linhThach, nv.congHien,
    nv.thuongThe, nv.canhGioi, nv.tieuCanhGioi, CFG.dan, d.querySelectorAll('[data-htt-dan]').length, d.querySelectorAll('[data-htt-danchip],[data-htt-dly]').length, !!d.querySelector('.ui-trade-detail-info')]);
}
function danQuet() {
  const d = document.querySelector('.ui-trade');
  if (d && DAN_DAU && danDau(d) === DAN_DAU) return;
  danQuetLai();
  DAN_DAU = d && d.isConnected ? danDau(d) : '';
}
function danQuetLai() { safe(danGhiGia); const xoa = () => { for (const e of document.querySelectorAll('[data-htt-dan]')) e.removeAttribute('data-htt-dan'); for (const c of document.querySelectorAll('[data-htt-danchip],[data-htt-dly]')) c.remove(); };
  const d = document.querySelector('.ui-trade'); if (!d || CFG.dan.vien === false) { xoa(); return; } const ctx = ctxNow(); if (!ctx) return;
  const tab = d.querySelector('[role="tab"][aria-selected="true"]'); const lb = tab ? norm(tab.textContent || '') : ''; if (!/^(doi|mua)/.test(lb)) { xoa(); return; }
  danCss(); const ct = ctx.content; const T = danTui(ctx); let n = 0; const moTa = new Map();   /* 7.2.8 (test 7.2.7): lời mod khi chạm ô đan, như 5.0.3 */
  const sv = safe(() => G().shopView(), null); const offers = new Map(((sv && sv.offers) || []).map((x) => [x.itemId, x])); const dv = sv && sv.currency === 'cong_hien' ? 'CH' : 'LT';
  for (const o of d.querySelectorAll('.ui-item-tile')) { const id = danTileId(o); const it = id && ct.items.get(id); const h = it ? danHealOf(it) : 0; const mm = it && !(h > 0) ? danMauOf(it) : 0;
    const ly = h > 0 ? danLyThuong(ctx, it) : mm > 0 ? danLyMau(ctx, it) : 'x'; const v = !ly ? (h > 0 ? '💊' + h : '❤' + Math.round(mm * 100) + '%') : null;
    if (v) { n++; if (o.getAttribute('data-htt-dan') !== v) o.setAttribute('data-htt-dan', v); } else if (o.hasAttribute('data-htt-dan')) o.removeAttribute('data-htt-dan');
    if (it && (h > 0 || mm > 0)) { const of = offers.get(id); const co = (ctx.run.nhanVat.tuiDo || {})[id] || 0; const thg = Number(ctx.run.nhanVat.thuongThe) || 0;
      const t = (h > 0 ? '💊 Đan chữa thương: ' + danTaThuong(h) : '❤ Đan hồi khí huyết: ' + danTaMau(mm)) + (ly ? '\n✗ Không đáng mua: ' + ly : '\n✓ Dùng được ở cảnh giới này') + (of && of.unitPrice !== undefined ? ' · giá ' + num(of.unitPrice) + ' ' + dv : '') + ' · trong túi đang có ' + co
        + (h > 0 && !ly && thg > h ? '\n(đang thương mức ' + thg + ': một viên chưa lành hẳn)' : '') + (mm > 0 && !CFG.dan.tranDung ? '\nLưu ý: Tự Săn của Hộ đạo đang tắt dùng đan trong trận (bật ở 💊 Đan dược → ⚙ Cài đặt đan).' : '') + (mm > 0 && !ly && CFG.dan.tuMua && !CFG.dan.tranDung ? '\nTự mua chỉ mua đan hồi khí huyết khi bật dùng đan trong trận.' : '');
      moTa.set(id, { t, c: ly ? '#7a6a4a' : '#c05621' }); } }
  { const sel = d.querySelector('.ui-item-tile[aria-pressed="true"]'); const info = d.querySelector('.ui-trade-detail-info'); const x0 = sel && info ? moTa.get(danTileId(sel)) : null;
    const cu = d.querySelector('[data-htt-dly]'); if (cu && (!x0 || cu.textContent !== x0.t || cu.parentElement !== info)) cu.remove();
    if (x0 && !d.querySelector('[data-htt-dly]')) { const e = el('div', 'white-space:pre-line;margin-top:6px;padding:6px 8px;border-radius:6px;border:1px solid ' + x0.c + ';color:' + x0.c + ';font-size:12.5px;line-height:1.4', x0.t); e.setAttribute('data-htt-dly', '1'); info.append(e); } }
  const loc = d.querySelector('.ui-trade-filters'); let chip = d.querySelector('[data-htt-danchip]');
  if (!loc || !n) { if (chip) chip.remove(); return; }
  if (!chip) { chip = el('div', 'flex:1 1 100%;width:100%;font-size:12px;line-height:1.35;color:#9c4215;padding:2px 2px 0'); chip.setAttribute('data-htt-danchip', '1'); loc.append(chip); }
  const tx = '💊 ' + n + ' đan dùng được · túi ' + T.nThuong + ' thương' + (T.mau.length ? ', ' + T.nMau + ' máu' : ''); if (chip.textContent !== tx) chip.textContent = tx; }
HUY_KHOI.push(() => { setInterval(() => safe(danQuet), 1500); });
/* bảng đan trong mục 💊 (gọi cuối huyDanMuc) */
function huyDanBang(b, ctx) { if (!ctx || !ctx.run) return; const nv = ctx.run.nhanVat; const T = danTui(ctx); const thg = Number(nv.thuongThe) || 0;
  b.append(fold('tui_dan', '💊 Đan trong túi · nên tìm (' + T.nThuong + ' viên chữa thương' + (T.mau.length ? ', ' + T.nMau + ' viên hồi khí huyết' : '') + ')', thg > 0 ? 'Đang thương mức ' + thg + (T.chon ? ' · nút Chữa sẽ dùng ' + itemName(ctx, T.chon.id) : ' · túi không có đan chữa dùng được') : 'Chỗ kiếm · viền cam ở tiệm', (b2) => {
    const hang2 = (x, ta, phu, go) => { const r = el('div', 'display:flex;gap:6px;align-items:center;padding:3px 0;border-top:1px solid var(--vien-hud,#cbbd9f)'); const ic = safe(() => icon(x.id, 26), null); if (ic) r.append(ic);
      const t = el('div', 'flex:1;min-width:0;display:grid'); t.append(el('span', F(13) + (x.ly ? ';color:var(--muc-nhat);text-decoration:line-through' : ''), x.it.ten + (x.n ? ' ×' + x.n : '') + ' · ' + (PHAM[x.it.pham_cap] || '') + ' · ' + ta)); for (const p of phu) if (p) t.append(el('span', S.sub, p)); r.append(t); if (go) r.append(go); return r; };
    b2.append(el('div', 'font-weight:700;' + F(13), 'Trong túi'));
    if (!T.thuong.length && !T.mau.length) b2.append(el('div', S.sub, 'Không có đan chữa thương hay hồi khí huyết.'));
    for (const x of T.thuong) b2.append(hang2(x, danTaThuong(x.heal), [x.ly ? '✗ ' + x.ly : null, T.chon && T.chon.id === x.id ? '→ nút Chữa / Tự Săn sẽ dùng viên này' : null]));
    for (const x of T.mau) b2.append(hang2(x, danTaMau(x.mau), [x.ly ? '✗ ' + x.ly : null, x.kep ? 'đã tính ở đan chữa thương; chỉ phần dư mới tính vào đan hồi khí huyết' : null]));
    const V = danUngVien(ctx); const coT = new Set(Object.keys(nv.tuiDo || {}).filter((k) => nv.tuiDo[k] > 0));
    b2.append(el('div', 'font-weight:700;margin-top:6px;' + F(13), 'Nên tìm (dùng được ở cảnh giới này, mạnh trước)'));
    b2.append(el('div', S.sub, 'Chỗ kiếm: tiệm đã thấy bán trong kiếp này + lời "nghe nói" của game (tiệm gần, quái hay mang, chỗ mọc). Tiệm đổi hàng theo năm nên có thể đã hết. Nút 📍 Đi tới hiện khi mod đã thấy tiệm bán món đó (theo cài đặt Khi bấm Đi tới: ghim bản đồ hoặc đi luôn).'));
    const nhom2 = (L, ta, k) => { const ds = L.filter((x) => !coT.has(x.id)).slice(0, k); if (!ds.length) { b2.append(el('div', S.sub, 'Không có thêm món nào.')); return; } for (const x of ds) { const ng = danNguon(ctx, x.id, 3); const sg = danShopGia(x.id); const go = sg && sg.slot && sg.slot !== ctx.run.viTri ? safe(() => goBtn(ctx, sg.slot), null) : null; b2.append(hang2(x, ta(x), [x.it.gia ? 'giá gốc ' + num(x.it.gia) : null, ...(ng.length ? ng : ['Chưa nghe nói chỗ nào bán quanh đây.'])], go)); } };
    b2.append(el('div', S.sub + ';font-weight:700', '💊 Chữa thương')); nhom2(V.thuong, (x) => danTaThuong(x.heal), 6);
    b2.append(el('div', S.sub + ';font-weight:700', '❤ Hồi khí huyết trong trận')); nhom2(V.mau, (x) => danTaMau(x.mau), 4); }));
  b.append(fold('tui_dan_tc', '⚙ Cài đặt đan', 'Báo hết đan · dùng đan trong trận · viền ở tiệm', (b2) => {
    b2.append(batTat('Báo khi bị thương mà hết đan, hoặc sắp hết', () => CFG.dan.canhBao !== false, (v) => { CFG.dan.canhBao = v; }, 'Mặc định: Bật. Báo trong Hộp tin, kèm chỗ mua mod biết.'));
    b2.append(hang('Sắp hết đan chữa thương khi còn dưới (viên)', 'Mặc định 2. 0 = chỉ báo khi bị thương mà hết.', soO(() => Number(CFG.dan.min ?? 2), (v) => { CFG.dan.min = Math.max(0, Math.min(99, Math.floor(v) || 0)); }, 0, 99)));
    b2.append(hang('Sắp hết đan hồi khí huyết khi còn dưới (viên)', 'Mặc định 2 (cấu hình cũ: lấy số cũ của đan chữa thương). Chỉ báo khi bật dùng đan trong trận. 0 = không báo.', soO(() => Number(CFG.dan.minMau ?? 2), (v) => { CFG.dan.minMau = Math.max(0, Math.min(99, Math.floor(v) || 0)); }, 0, 99)));
    b2.append(batTat('Tự Săn: cho dùng đan hồi khí huyết / linh lực trong trận', () => !!CFG.dan.tranDung, (v) => { CFG.dan.tranDung = v; }, 'Mặc định: Tắt. Bật thì trận do mod tự đánh sẽ uống đan khi khí huyết dưới 45%, linh lực dưới 30%; không dùng đan bộc phát. Đan đã uống là mất.'));
    b2.append(batTat('Viền cam 💊 / ❤ ở tiệm', () => CFG.dan.vien !== false, (v) => { CFG.dan.vien = v; safe(danQuet); }, 'Mặc định: Bật. Ở tab Đổi / Mua: ô đan dùng được có viền cam và nhãn 💊 (bậc thương đỡ được) hoặc ❤ (% khí huyết hồi), kèm 1 dòng tóm tắt dưới bộ lọc.')); }));
}
/* Vùng kinh mạch mà đan đả thông / chữa ô tổn với tới. Dữ liệu ghi số ô (1) hoặc {so, bac}, còn vùng thật do game tính theo bậc và độ khó,
   nên hỏi thẳng hàm của game. */
function huyVungDan(dung) {
  if (dung?.chung === true) return 'dùng được ở mọi vùng';
  const canh = C('kernel/realms')?.CANH_GIOI || [];
  const cao = safe(() => C('character/kinh_mach').vungCuaBac(Number(dung?.bac ?? 1)), -1);
  if (!canh[cao]) return 'vùng với tới xem trong mô tả món';
  return cao >= canh.length - 1 ? 'dùng được ở mọi vùng' : 'chỉ tới vùng ' + canh[cao].ten + ' trở xuống';
}
