/* ===== 8.10.0 (Huy 2026-12-17): ⚡ Dò nhanh ở Luân hồi =====
   Ý tưởng và cách tính lấy từ Hỗ Trợ Tân Thủ 4.32.0 của Mèo Lão Tổ (rrNhanh / rrNhanhSan); viết lại theo cấu trúc V8, không chép nguyên mã.
   Roll gốc tạo ĐỦ một kiếp bằng kernel/run.createRun cho mỗi lần thử (~15-20 lần/giây). Dò nhanh chỉ dựng lại phần cần để biết xuất thân, linh căn, thể chất
   bằng chính các hàm của game (kernel/rng.fromSeed, kernel/run.drawCountry / randomLinhCan, character/kinh_mach.chonTheChat, character/linh_can.rollElements)
   theo đúng thứ tự gieo của game, nên nhanh hơn nhiều lần. An toàn theo 3 lớp:
     1. Trước khi dùng: dựng 8 kiếp thật bằng createRun rồi so với bản dò nhanh (xuất thân, linh căn, hệ, thể chất); lệch thì thử vài hệ số mở khóa, vẫn lệch thì bỏ, roll như cũ.
     2. Mỗi kết quả đạt điều kiện cơ bản đều được dựng lại bằng createRun thật và so lại; chỉ kiếp thật mới được nhận (rrMatch đầy đủ, gồm tông / tu vi/năm của V8).
     3. Cứ 3000 lần lại dựng thử một kiếp thật để so; lệch thì dừng dò nhanh, về cách cũ ngay giữa chừng.
   Chỉ dùng cho điều kiện linh căn / hệ / thể chất (điều kiện tông, tu vi/năm cần kiếp thật nên được kiểm sau khi qua bước lọc nhanh).
   Công tắc: CFG.reroll.nhanh (mặc định bật). Số lần thử tự nâng: CFG.reroll.toiDaTu (mặc định bật). */
var HUY_L0T = [1, 1.5, 2, 2.5, 3];
var HUY_NH = { k: '', N: null, ve: 0 };
function huyRrTM() { const d = safe(() => rrOpts().difficulty, 'normal'); if (d === 'hardcore' || d === 'oneLife') return {};
  return safe(() => C('progress/luan_hoi').birthChoice(TT.state().meta || {}, TT.game.env.content), null) || {}; }
/* kiểm tra cơ bản giống rrMatch của gốc (phẩm linh căn, hệ, thể chất); điều kiện tông / tu vi/năm kiểm sau trên kiếp thật */
function huyRrKhopCoBan(nv) { const R0 = CFG.reroll; const lc = nv.linhCan || {}; const he = lc.he || [];
  if (R0.pham.length && !R0.pham.includes(lc.pham)) return false;
  if (R0.he.length) { const m = R0.heMode;
    if (m === 'du' && !R0.he.every((h) => he.includes(h))) return false;
    if (m === 'chi' && !(he.length && he.every((h) => R0.he.includes(h)))) return false;
    if (m === 'co' && !he.some((h) => R0.he.includes(h))) return false; }
  if (R0.tc.length && !R0.tc.includes(nv.theChat)) return false; return true; }
const huyRrCoThem = () => { const R0 = CFG.reroll; return !!((R0.tmCo || '') || Number(R0.tuMin) > 0); };
/* mô tả ngắn cho dòng nhật ký của kiếp dò nhanh (chưa có tu vi/năm, tông vì chưa dựng kiếp thật) */
function huyRrMoTaNhanh(ctx, y) { const d = safe(() => ctx.content.linhCan.get('linh_can.' + y.linhCan?.pham), null); const tc = safe(() => ctx.content.theChat.get(y.theChat), null);
  return (d?.ten || y.linhCan?.pham || '?') + ' (' + (y.linhCan?.he || []).map((h) => HE_TEN[h] || h).join('–') + ') · ' + (tc?.ten || y.theChat || '?'); }
function huyGiongNv(y, nv) { return !!y && !!nv && y.xuatThan === nv.xuatThan && y.theChat === nv.theChat && y.linhCan.pham === nv.linhCan?.pham && (y.linhCan.he || []).join() === (nv.linhCan?.he || []).join(); }
/* dựng bản dò nhanh từ hàm của game; trả null nếu game thiếu hàm */
function huyRrNhanh0(opts0) { const kr = C('kernel/run'); const LC = C('character/linh_can'); const KM = C('character/kinh_mach'); const Rc = Object.values(C('kernel/rng') || {}).find((v) => v && typeof v.fromSeed === 'function');
  if (!kr || !LC || !KM || !Rc || !kr.xuatThanCoThe || !kr.startCandidates || !kr.drawCountry || !kr.randomLinhCan || !KM.chonTheChat || !LC.rollElements || !LC.linhCanDef) return null;
  const d = opts0.difficulty || 'normal'; const meta = TT.state().meta || {}; if (d === 'oneLife' || meta.challenge) return null;
  const env = TT.game.env; const ct = env.content; const mk = meta.moKhoa || {}; const lv = (id) => Number(mk[id]) || 0; const tm = meta.thienMenh || {}; const cung = d === 'hardcore';
  const NGU = Array.isArray(LC.FIVE_ELEMENTS) ? LC.FIVE_ELEMENTS : ['kim', 'moc', 'thuy', 'hoa', 'tho'];
  const p = cung ? {} : { nuoc: lv('mo_khoa.chon_nuoc') ? tm.nuoc : undefined, xuatThan: lv('mo_khoa.chon_xuat_than') ? tm.xuatThan : undefined, he: lv('mo_khoa.dinh_he') && tm.he && NGU.includes(tm.he) ? tm.he : undefined };
  const PX = kr.xuatThanCoThe(env, meta); if (!Array.isArray(PX) || !PX.length) return null;
  const map = new Map(); for (const a of PX) for (const s of new Set((kr.startCandidates(env, a, meta) || []).map((c) => env.world.info(c.id).quocGia ?? 'khac'))) map.set(s, [...(map.get(s) || []), a]);
  if (!map.size) return null;
  const b = p.xuatThan && PX.includes(p.xuatThan) ? p.xuatThan : undefined; const A = cung ? {} : huyRrTM();
  const ban = cung ? undefined : (tm.bannedConstitutions || []).filter((x) => x !== 'the_chat.pham_the').slice(0, lv('mo_khoa.loai_the_chat'));
  const ts = (a) => ct.origins.get('origin.' + a)?.trong_so ?? 1;
  /* nac = mức Mở Khóa "linh căn", hs = hệ số thể chất hợp hệ theo mức "dị thể": đúng như game dùng khi tạo kiếp */
  const doan = (seed, nac, hs) => { const c = Rc.fromSeed(seed); let v = b; if (!v) { const o = p.nuoc && map.has(p.nuoc) ? p.nuoc : kr.drawCountry(c, map.keys()); v = c.weighted(map.get(o), ts); }
    const k = ct.origins.get('origin.' + v); const u = Rc.fromSeed(seed + '|nv'); for (let i = 0; i < 6; i++) u.next();   /* 6 lần gieo chỉ số khởi đầu: không cần giá trị, chỉ cần đẩy dòng số */
    const N = p.he ?? (k && k.linh_can_he ? u.pick(k.linh_can_he) : undefined);
    const lc = A.spiritRoot ? LC.rollElements(u, LC.linhCanDef(ct, A.spiritRoot.grade), A.spiritRoot.element ?? N) : kr.randomLinhCan(u, ct, nac, N);
    const tc = A.constitution && ct.theChat.get(A.constitution) ? A.constitution : KM.chonTheChat(ct, v, u, hs, lc.he[0], ban).id;
    return { xuatThan: v, linhCan: lc, theChat: tc, seed }; };
  return { doan, nac: lv('mo_khoa.linh_can'), hs: HUY_L0T[Math.min(lv('mo_khoa.di_the'), HUY_L0T.length - 1)] }; }
/* hiệu chỉnh: 8 kiếp thật phải khớp hoàn toàn với bản dò nhanh; trả { doan(seed) } hoặc null */
function huyRrNhanhSan(kr, opts0) { if (CFG.reroll.nhanh === false) return null;
  const meta = TT.state().meta || {}; const k = JSON.stringify([opts0, meta.moKhoa || {}, meta.thienMenh || {}, !!meta.challenge, TT.game.env.content.theChat && TT.game.env.content.theChat.size]);
  if (HUY_NH.k === k && HUY_NH.N) return HUY_NH.N;
  const N0 = safe(() => huyRrNhanh0(opts0), null); if (!N0) { act('dò nhanh: game thiếu hàm, dùng cách cũ'); return null; }
  const mau = []; while (mau.length < 8) { const x = rrMake(kr, opts0); if (!x) return null; mau.push(x); }
  const NAC = [N0.nac, 0, 1, 2, 3, 4, 5, 6].filter((v, i, a) => a.indexOf(v) === i); const HS = [N0.hs, ...HUY_L0T.filter((v) => v !== N0.hs)];
  for (const nac of NAC) for (const hs of HS) if (mau.every((x) => safe(() => huyGiongNv(N0.doan(x.seed, nac, hs), x.nv), false))) {
    const N = { doan: (s) => N0.doan(s, nac, hs) }; HUY_NH = { k, N, ve: 0 }; return N; }
  act('dò nhanh lệch game, dùng cách cũ'); return null; }
/* vào vòng roll: trả { N, max } hoặc null (→ roll như cũ). max: số lần thử tối đa đã tính tự nâng (chỉ khi Thử tối đa > 0 và Tự đủ số lần bật) */
function huyRrNhanhVao(kr, opts0, ctx, max) { RR.nhanh = false; RR.tps = 0; RR.t0 = performance.now(); RR.max = max;
  const N = safe(() => huyRrNhanhSan(kr, opts0), null); if (!N) return null; RR.nhanh = true;
  let m = max;
  if (Number.isFinite(max) && CFG.reroll.toiDaTu !== false) { let hit = 0; const n = 2000; for (let i = 0; i < n; i++) { const y = safe(() => N.doan(safe(() => kr.newRunSeed(), null) ?? ('m' + i + Math.random())), null); if (y && huyRrKhopCoBan(y)) hit++; }
    m = hit > 0 ? Math.max(max, Math.min(1000000, Math.ceil(5 / (hit / n)))) : Math.max(max, 200000); }
  RR.max = m; return { N, max: m }; }
/* một lát ≤ 14ms. Trả 'tiep' (còn chạy), 'xong' (đã tìm thấy), 'cu' (dò nhanh lệch → chuyển về cách cũ) */
function huyRrVongNhanh(kr, opts0, ctx, N, max) { const t1 = performance.now();
  const ghi = (nv, ok, nhanh) => { RR.log.unshift({ n: CFG.reroll.tong, t: nhanh ? huyRrMoTaNhanh(ctx, nv) : rrDesc(ctx, nv), ok }); if (RR.log.length > 40) RR.log.pop(); };
  while (performance.now() - t1 < 14 && RR.tried < max && !RR.stop) {
    const seed = safe(() => kr.newRunSeed(), null) ?? ('k' + Math.random().toString(36).slice(2)); const y = safe(() => N.doan(seed), null);
    if (!y) { RR.nhanh = false; act('dò nhanh lỗi, dùng cách cũ'); return 'cu'; }
    RR.tried++; CFG.reroll.tong++; const co = huyRrKhopCoBan(y); if (RR.tried % 500 === 0) ghi(y, false, true);
    if (co || RR.tried % 3000 === 0) { const x = rrMake(kr, opts0, seed);
      if (!x || !huyGiongNv(y, x.nv)) { RR.nhanh = false; act('dò nhanh lệch game lúc chạy, dùng cách cũ'); if (x) { const ok = rrMatch(x.nv); ghi(x.nv, ok); if (ok) { RR.found = { ...x, def: ctx.content.linhCan.get('linh_can.' + x.nv.linhCan?.pham) }; return 'xong'; } } return 'cu'; }
      if (co && rrMatch(x.nv)) { ghi(x.nv, true); RR.found = { ...x, def: ctx.content.linhCan.get('linh_can.' + x.nv.linhCan?.pham) }; return 'xong'; } } }
  RR.tps = RR.tried / Math.max(0.05, (performance.now() - (RR.t0 || t1)) / 1000); return 'tiep'; }
/* vẽ lại tối đa ~3 lần/giây khi chạy nhanh (mỗi lát chỉ 14ms) */
function huyRrVe() { const t = performance.now(); if (t - HUY_NH.ve < 300) return false; HUY_NH.ve = t; return true; }
/* mẫu ước tính: 3000 kiếp bằng dò nhanh khi không cần tu vi/tông; ngược lại trả false để dùng mẫu chậm 300 kiếp của gốc */
function huyRrDungNhanh() { return CFG.reroll.nhanh !== false && !RR.mauCham && !huyRrCoThem(); }
async function huyRrMauNhanh(ctx, after, kr, opts0) { const N = safe(() => huyRrNhanhSan(kr, opts0), null); if (!N) return false;
  const tong = 3000; const list = []; let t1 = performance.now();
  while (list.length < tong) { const y = safe(() => N.doan(safe(() => kr.newRunSeed(), null) ?? ('s' + list.length + Math.random())), null); if (!y) break; list.push({ linhCan: y.linhCan, theChat: y.theChat, xuatThan: y.xuatThan });
    if (performance.now() - t1 > 14) { RR.mau = { list: list.slice(), done: list.length, tong, nhanh: true }; safe(after); await tick(); t1 = performance.now(); } }
  if (list.length < tong) { RR.mau = null; return false; }
  RR.mau = { list, done: list.length, tong, nhanh: true }; act('ước tính tư chất ' + list.length + ' (dò nhanh)'); return true; }
/* công tắc trong Luân hồi, ngay trên nhóm Thử */
function huyRrNhanhBat(b, again) {
  b.append(batTat('⚡ Dò nhanh', () => CFG.reroll.nhanh !== false, (v) => { CFG.reroll.nhanh = v; RR.mau = null; saveCfg(); },
    'Bật (mặc định): mod tự dựng lại phần xuất thân, linh căn, thể chất bằng đúng các hàm của game để thử nhanh hơn nhiều lần (cách làm của Mèo Lão Tổ, 4.32). Trước khi dùng, mod so thử 8 kiếp thật; lệch là tự về cách cũ. Mỗi kết quả đạt đều được tạo lại bằng kiếp thật để chắc chắn. Điều kiện tông / tu vi/năm kiểm trên kiếp thật sau khi qua bước lọc nhanh. Tắt: mỗi lần thử tạo đủ cả kiếp (~15-20 lần/giây).', again));
  if (CFG.reroll.nhanh === false || Number(CFG.reroll.toiDa) === 0) return;
  b.append(batTat('Tự đủ số lần (khi dò nhanh)', () => CFG.reroll.toiDaTu !== false, (v) => { CFG.reroll.toiDaTu = v; saveCfg(); },
    'Bật (mặc định): khi dò nhanh được, số lần thử tự nâng theo tỉ lệ của phần linh căn / hệ / thể chất (khoảng 5 lần trung bình, đạt ~99%), không dưới Thử tối đa. Điều kiện tông / tu vi/năm không nằm trong phép tính này: chỉ gắt thì đặt Thử tối đa 0 (không giới hạn). Tắt: dừng đúng Thử tối đa.', again)); }
/* Dò: __HTT_NHANH(n) so n kiếp thật (createRun) với bản dò nhanh trên CÙNG hạt giống: xuất thân, linh căn, hệ, thể chất phải giống hệt. Trả { n, khop, lech, vd, msThat, msNhanh }. */
safe(() => { window.__HTT_NHANH = async (n) => { n = Math.max(1, Math.min(2000, Number(n) || 200)); const kr = C('kernel/run'); const opts0 = rrOpts(); HUY_NH = { k: '', N: null, ve: 0 };
  const N = huyRrNhanhSan(kr, opts0); if (!N) return 'dò nhanh không dùng được (xem nhật ký)'; const o = { n, khop: 0, lech: 0, vd: [], msThat: 0, msNhanh: 0 };
  for (let i = 0; i < n; i++) { const t1 = performance.now(); const x = rrMake(kr, opts0); const t2 = performance.now(); const y = x ? safe(() => N.doan(x.seed), null) : null; const t3 = performance.now(); o.msThat += t2 - t1; o.msNhanh += t3 - t2;
    if (!x) continue; if (huyGiongNv(y, x.nv)) o.khop++; else { o.lech++; if (o.vd.length < 3) o.vd.push({ seed: x.seed, that: [x.nv.xuatThan, x.nv.theChat, x.nv.linhCan?.pham, (x.nv.linhCan?.he || []).join('+')], nhanh: y && [y.xuatThan, y.theChat, y.linhCan?.pham, (y.linhCan?.he || []).join('+')] }); }
    if (i % 20 === 19) await tick(); }
  o.msThat = Math.round(o.msThat); o.msNhanh = Math.round(o.msNhanh * 10) / 10; return o; }; });
