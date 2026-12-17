// 8.3.0 · Hé lộ trong sự kiện: số hiện ra khớp thực tế khi bật mod Điều Chỉnh Thu Hoạch, và hiện danh vọng theo phe.
// Các hàm này được gọi từ phanLoaiLC (vá trong dung.py). Dùng `function` để hoisting: phanLoaiLC có thể chạy trước khi tệp này chạy hết lúc khởi động.
// Không phụ thuộc mod khác: không có Điều Chỉnh Thu Hoạch, mod tắt, hoặc đọc lỗi → hệ số 1, Hé lộ giữ nguyên số gốc của game.
var HUY_HS;
// Hệ số lấy từ CẤU HÌNH THẬT của Điều Chỉnh Thu Hoạch (localStorage 'mod:dieu_chinh_thu_hoach:cfg', nó ghi mỗi lần đổi), đúng luật hs() của mod đó:
// bat tắt → 1; kẹp 0..10 (HS_MAX của nó). Chỉ đọc khi mod đó đang chạy (có trong window.tuTienMods).
function huyDocHs() {
  const r = {};
  try {
    if (!(window.tuTienMods || []).some((m) => m && m.id === 'dieu_chinh_thu_hoach')) return r;
    const c = JSON.parse(localStorage.getItem('mod:dieu_chinh_thu_hoach:cfg') || '{}') || {};
    if ('bat' in c && !c.bat) return r;
    for (const k of ['tv', 'lt', 'ch']) { const v = Number(c[k]); if (c[k] !== undefined && c[k] !== null && isFinite(v) && v !== 1) r[k] = Math.max(0, Math.min(10, v)); }
  } catch (_) { /* giữ 1 */ }
  return r;
}
function huyHs(k) { HUY_HS = HUY_HS || { t: 0, v: {} }; const now = Date.now(); if (now - HUY_HS.t > 500) { HUY_HS.t = now; HUY_HS.v = huyDocHs(); } return k in HUY_HS.v ? HUY_HS.v[k] : 1; }
// Cống hiến dạng {so, theo_canh_gioi:true}: game nhân thêm hệ số theo cấp bậc trong tông (đo: capBac 2/3/4 → ×2/×4/×8, còn lại ×1; không đổi theo cảnh giới).
// Lấy thẳng hàm của game (progress/tong_mon.heSoCongHien) để không chép bảng; đọc lỗi → 1 (số gốc trong sự kiện).
function huyHsCanh() {
  const v = Number(safe(() => C('progress/tong_mon').heSoCongHien(ctxNow()), 1));
  return isFinite(v) && v > 0 ? v : 1;
}
function huyNhanTxt(a, b) { return a === b ? '+' + a : '+' + a + ' → +' + b; }
function huyGhiChuHs() {
  const T = [['tv', 'tu vi'], ['lt', 'linh thạch'], ['ch', 'cống hiến']].filter((x) => huyHs(x[0]) !== 1).map((x) => x[1] + ' ×' + String(huyHs(x[0])).replace('.', ','));
  return 'Số sau mũi tên đã nhân hệ số của mod Điều Chỉnh Thu Hoạch (' + T.join(', ') + '); trước mũi tên là số gốc game ghi.';
}
// Danh vọng: game ghi dạng {phe: số} (đã thử: số cộng/trừ đúng bằng số trong sự kiện). Tên phe lấy từ bảng của game; 3 loại chung chung
// ('yeu_toc', 'nuoc', 'toc') game tự đổi thành tộc/nước ở nơi đó khi áp, nên chỉ ghi chung, không đoán tên cụ thể.
function huyTenDv(k) {
  if (k === 'yeu_toc') return 'yêu tộc';
  if (k === 'nuoc') return 'nước này';
  if (k === 'toc') return 'tộc nơi này';
  const t = safe(() => C('character/danh_vong').DANH_VONG, null);
  return (t && typeof t[k] === 'string' && t[k]) || String(k).replace(/_/g, ' ');
}
function huyDanhVong(dv, bai, inT, out) {
  if (!dv || !out) return;
  const hau = bai ? ' nếu bại' : inT ? ' nếu thắng' : '';
  const ghi = (n, ten) => { n = Number(n); if (!isFinite(n) || !n) return; out.push((n > 0 ? '+' : '−') + Math.abs(n) + ' danh vọng' + (ten ? ' ' + ten : '') + hau); };
  if (typeof dv === 'object' && !Array.isArray(dv)) { for (const [k, v] of Object.entries(dv)) ghi(v, huyTenDv(k)); } else ghi(Array.isArray(dv) ? dv[1] : dv, '');
}

// 8.3.2 · Tự chọn (chonHeLo): lựa chọn có kiểm tra chỉ được chọn khi tỉ lệ THÀNH ≥ 60% (ngưỡng cũ của bản gốc). Tỉ lệ lấy từ tiLeThat (giống Hé lộ).
// Không có kiểm tra → như cũ (chắc). Có kiểm tra mà không đọc được tỉ lệ → theo nhãn game: số % ≥ 60 hoặc "dễ" (≥70%); nhãn khác ("vừa sức", "khó", "phó mặc") coi là chưa chắc.
function huyChac(c, p) {
  if (!c || !c.chance) return true;
  if (p && typeof p.ok === 'number') return p.ok >= 0.6;
  const lab = String(c.chance); const n = parseFloat(lab.replace(',', '.'));
  if (/%/.test(lab) && isFinite(n)) return n >= 60;
  return /dễ/i.test(lab);
}

// 8.3.4 (Huy 2026-12-16): lựa chọn có kiểm tra mà NHÁNH BẠI có hại (vd +1 tâm ma, bị thương, mất linh thạch) nhưng tỉ lệ thành đạt ngưỡng thì vẫn được chọn
// (áp cho Tự săn, tông vụ, cơ duyên: chonHeLo, tmMayRui, tmAnToan). Hại ở nhánh thành / không điều kiện (chắc chắn xảy ra) vẫn loại.
// Chốt an toàn giữ lại (không do Huy chọn, Claude đặt): nhánh bại có hậu quả nặng thì vẫn bỏ: vi phạm luật / lộ tà phái / bị xét án / NPC chết / bị trục xuất /
// mang tiếng ác / kết cục đại chiến, triều đình, thế cục / mất thọ ≥ 20 năm hoặc đốt thọ / bị thương nặng (3).
const HUY_BAI_NANG = ['co_luat', 'lo_ta_phai', 'xet_an', 'npc_chet', 'npc_truc_xuat', 'tieng_ac', 'ket_thuc_the_cuc', 'ket_cuc_dai_chien', 'ket_cuc_trieu_dinh'];
function huyBaiNang(o) {
  const num = (v) => (typeof v === 'number' ? v : typeof v === 'object' && v ? Number(v.so ?? v.gia_tri ?? v.muc ?? NaN) : Number(v));
  let lyDo = '';
  const duyet = (list, bai) => { for (const e of list || []) { if (!e || typeof e !== 'object' || lyDo) continue;
    if (bai) { for (const k of HUY_BAI_NANG) if (k in e) { lyDo = k; break; }
      if (!lyDo && 'tho_nguyen' in e && num(e.tho_nguyen) <= -20) lyDo = 'mất ' + Math.abs(num(e.tho_nguyen)) + ' năm thọ';
      if (!lyDo && 'burn_lifespan' in e) lyDo = 'đốt thọ';
      if (!lyDo && 'injury' in e && num(e.injury) >= 3) lyDo = 'bị thương nặng'; }
    for (const k of ['success', 'partial', 'effects', 'then', 'else']) if (Array.isArray(e[k])) duyet(e[k], bai);
    if (Array.isArray(e.failure)) duyet(e.failure, true); } };
  if (o) { duyet(o.effects, false); duyet(o.success, false); duyet(o.partial, false); duyet(o.failure, true); }
  return lyDo;
}
function huyBoBai(o, ca) { if (Array.isArray(o)) return o.map((x) => huyBoBai(x, ca)); if (o && typeof o === 'object') { const r = {}; for (const [k, v] of Object.entries(o)) if (k !== 'failure' && !(ca && k === 'partial')) r[k] = huyBoBai(v, ca); return r; } return o; }   /* ca: bỏ cả nhánh partial (khi biết chắc thành) */
/* Trả { hai, bai }: hai = có hại KHÔNG chấp nhận được (hoặc không đọc được); bai = chữ mô tả hại ở nhánh bại được bỏ qua (để ghi nhật ký) */
function huyHaiChac(v, c) {
  const ct = safe(() => ctxNow().content, null); if (!ct) return { hai: true, bai: '' };
  const def = safe(() => ct.encounters.get(v.id), null); const defs = def ? (safe(() => choiceDefs(def), []) || []) : [];
  const sach = (x) => String(x || '').replace(/<[^>]*>/g, '').replace(/[\ue000-\uf8ff]/g, '').trim(); const vars = safe(() => TT.state().run.active?.vars, null) || {}; const cg = safe(() => runNow().nhanVat.canhGioi, 0) || 0;
  const d0 = defs.find((x) => x.re.test(sach(c.text))); const rl = c.risk && c.risk.level;
  const pl = safe(() => phanLoaiLC(ct, d0 ? d0.o : null, vars, cg, c.available, rl), null); if (!pl) return { hai: true, bai: '' };
  const hai = (p) => (p.dong || []).some((x) => x[0] === 'hai');
  if (c.chance && d0 && d0.o && huyBaiNang(d0.o)) return { hai: true, bai: '' };   /* bại nặng chặn dù phanLoaiLC không xếp là hại (vd phạm luật) */
  if (!hai(pl)) return { hai: false, bai: '' };
  if (!c.chance || !d0 || !d0.o) return { hai: true, bai: '' };
  /* 8.7.0: 🔮 biết trước chắc chắn thành → nhánh một phần và nhánh bại đều không xảy ra, bỏ cả hai khi xét hại (bại nặng ở trên vẫn chặn) */
  const sure = CFG.heLo && CFG.heLoBiet && (safe(() => huyTiLe(c), null) || {}).chac === 'ok';
  const pl2 = safe(() => phanLoaiLC(ct, huyBoBai(d0.o, sure), vars, cg, c.available, rl), null); if (!pl2 || hai(pl2)) return { hai: true, bai: '' };
  const tx = (pl.dong.find((x) => x[0] === 'hai') || [])[1]; return { hai: false, bai: sure ? '' : String(tx || 'có hại').replace(/^⚠️\s*/, '') };
}

// 8.3.5 (Huy 2026-12-16: "Hé lộ tắt thì mọi auto chỉ dùng thứ game hiện cho người chơi thấy"): Hé lộ tắt → tỉ lệ thành chỉ lấy từ NHÃN game hiện trên lựa chọn
// (số % thì lấy số đó; "dễ" tính 70% như huyChac; nhãn khác như "vừa sức", "khó", "phó mặc" không đọc được → null, tức là không chọn).
// Hé lộ bật → tỉ lệ chính xác từ hàm game (tiLeThat) như cũ.
function huyTiLeNhan(c) {
  const lab = String((c && c.chance) || ''); const n = parseFloat(lab.replace(',', '.'));
  if (/%/.test(lab) && isFinite(n)) { const ok = Math.max(0, Math.min(1, n / 100)); return { ok, mot: 0, bai: 1 - ok, nhan: true }; }
  if (/dễ/i.test(lab)) return { ok: 0.7, mot: 0, bai: 0.3, nhan: true };
  return null;
}
function huyTiLe(c) { return CFG.heLo ? (typeof EV_API.tiLeThat === 'function' ? safe(() => EV_API.tiLeThat(c), null) : null) : huyTiLeNhan(c); }

// 8.7.0 · 🔮 Biết trước (Huy 2026-12-17): với lựa chọn có KIỂM TRA, tính ra kết quả CHẮC CHẮN (thành / một phần / bại) ở thời điểm hiện tại.
// Theo mã game (kernel/checks.rollCheck): kết quả = số gieo `ctx.rngFor('check:' + idSựKiện).next()` so với tỉ lệ thành t (và t + partialChance(t)).
// rngFor là dòng ngẫu nhiên BỀN theo khóa, trạng thái nằm trong save (run.rngKeys): số gieo sắp tới không phụ thuộc lựa chọn hay chỉ số, chỉ phụ thuộc
// trạng thái dòng đó; nạp lại save không đổi. Đọc trên bản sao ctx (TT.game.readCtx) nên không đổi gì trong game. Đã đo trong game: 7/7 đúng.
// Chỉ có hiệu lực khi Hé lộ bật VÀ công tắc CFG.heLoBiet bật. Chỉ dự đoán lần gieo của chính kiểm tra ở lựa chọn này (kiểm tra lồng ở cảnh sau, rơi đồ, trận: không).
// Trả về cùng dạng tiLeThat: { ok, mot, bai } thành 1/0/0, 0/1/0 hoặc 0/0/1 + { chac: 'ok'|'mot'|'bai', i, goc: tỉ lệ gốc } để mọi chỗ dùng tỉ lệ (tự chọn, tmMayRui, tmAnToan) tự đúng.
var HUY_BT = { t: 0, a: null, m: new Map() };
function huyBietTruoc(p0, m, act0, win) {
  if (!p0 || !m || !CFG.heLo || !CFG.heLoBiet || !act0 || !act0.id || !HUY_BT) return p0;
  const now = Date.now(); if (now - HUY_BT.t > 200 || HUY_BT.a !== act0) { HUY_BT.t = now; HUY_BT.a = act0; HUY_BT.m = new Map(); }
  if (HUY_BT.m.has(m)) return HUY_BT.m.get(m);
  const kq = safe(() => {
    const cx = TT.game.readCtx(); if (!cx || typeof cx.rngFor !== 'function') return null;
    const CK = C('kernel/checks'); const ok = CK.checkChance({ ...cx, enc: act0 }, m.check); if (typeof ok !== 'number' || !isFinite(ok)) return null;
    const i = cx.rngFor('check:' + act0.id).next(); if (typeof i !== 'number' || !isFinite(i)) return null;
    const w = typeof win === 'number' ? win : (CK.partialChance ? CK.partialChance(ok) : 0);
    const chac = i < ok ? 'ok' : i < ok + w ? ('partial' in m ? 'mot' : 'bai') : 'bai';   /* không có nhánh partial → game xử "một phần" như bại (8.3.1) */
    return { ok: chac === 'ok' ? 1 : 0, mot: chac === 'mot' ? 1 : 0, bai: chac === 'bai' ? 1 : 0, chac, i, goc: p0 };
  }, null);
  const r = kq || p0; HUY_BT.m.set(m, r); return r;
}
function huyBietTxt(p) { return p.chac === 'ok' ? 'Biết trước: chắc chắn thành' : p.chac === 'mot' ? 'Biết trước: chắc chắn chỉ thành một phần' : 'Biết trước: chắc chắn bại'; }
function huyBietNgan(p) { return p.chac === 'ok' ? '🔮 chắc thành' : p.chac === 'mot' ? '🔮 chắc một phần' : '🔮 chắc bại'; }
function huyDongXs(p) {   /* dòng tỉ lệ trong chú giải lựa chọn: có biết trước thì ghi kết quả chắc chắn + tỉ lệ gốc */
  const q = p.goc || p; const so = '✅ ' + Math.round(q.ok * 100) + '%' + (q.mot > 0 ? ' · ◐ ' + Math.round(q.mot * 100) + '%' : '') + ' · ❌ ' + Math.round(q.bai * 100) + '%';
  if (!p.chac) return el('div', 'font-weight:600' + (p.bai >= 0.3 ? ';color:#b8322a' : ''), so);
  return el('div', 'font-weight:700;color:' + (p.chac === 'ok' ? '#2f7a3a' : p.chac === 'mot' ? '#c46a16' : '#b8322a'), '🔮 ' + huyBietTxt(p).replace('Biết trước: ', 'Chắc chắn: ').replace('chắc chắn ', '') + ' · tỉ lệ gốc ' + so);
}
/* Chữ ký các kết quả chắc chắn của sự kiện đang mở: đổi thì dòng 🔮 dưới lựa chọn được vẽ lại (vd chỉ số đổi giữa sự kiện làm ngưỡng vượt số gieo mà nhãn game không đổi). */
function huyBietSig() {
  if (!CFG.heLo || !CFG.heLoBiet) return '';
  return safe(() => { const ev = TT.game.encounterView(); if (!ev || !Array.isArray(ev.choices)) return ''; return '|' + ev.choices.map((c) => { if (!c.chance) return '-'; const p = EV_API.tiLeThat(c); return p && p.chac ? p.chac[0] : '?'; }).join(''); }, '');
}
