// Tự Cơ Duyên (bản Huy, port từ 5.0.3 lên gốc Mèo 4.13). Chạy chung bộ máy Tự săn: AUTO.mode = 'cd' (CFG.sanDang 3).
// Đi làm cơ duyên đang có (sổ Hẹn của mod: cơ duyên đã biết, sắp tắt, dịp của game), tùy chọn cả dị bảo và bí cảnh.
// Chỉ nhận cơ duyên: có chỗ, đi kịp trước khi hết (còn dư 10%), việc ở nơi đó game không khóa. Không bấm rút lui trong sự kiện của cơ duyên (rút là mất).
// Trận, bỏ chạy, ăn đan, điều kiện dừng như Tự săn; lựa chọn may rủi theo ngưỡng của Tự Tông Vụ (them/10-tu-tong.js).
// Móc vào lõi bằng các vá "cơ duyên: …" trong tools/htt_v8/dung.py. Mục UI key 'td_cdh' (5.0.3 dùng 'td_cd' trùng mục 🛠 Nâng cao của gốc).
CFG.cd = Object.assign({ duongMax: 3, chuaBiet: false, luiKhiManh: false, diBao: false, biCanh: false }, CFG.cd || {});
const CD = { xong: {}, muc: null, dang: null, vao: {}, bo: {} };
function cdReset() { CD.xong = {}; CD.muc = null; CD.dang = null; CD.vao = {}; CD.bo = {}; }
const cdKey = (e) => e.key || ('n|' + e.slot + '|' + Math.round((e.hen || 0) * 10));
/* việc của cơ duyên ở một nơi: đọc bằng viewPlace của game trên bản sao kiếp (như mục Bí cảnh) */
function cdViec(ctx, e) { const vp = fn('encounter/director', 'viewPlace'); const run = safe(() => structuredClone(ctx.run), null); if (!vp || !run) return { hd: [], node: null };
  run.viTri = e.slot; run.oNoi = e.slot; const v = safe(() => vp({ ...ctx, run }), null); const hd = (v && v.hoatDong) || [];
  const evId = e.ev || (e.key && /^opportunity:/.test(e.key) ? e.key.split(':').slice(2).join(':') : null); const node = safe(() => ctx.run.nodes?.[e.slot]?.encounter, null) || null;
  let h = hd.find((x) => evId && (x.id === evId || String(x.id).startsWith(evId))) || hd.find((x) => node && x.id === node) || null;
  if (!h && e.loai2 === 'bc') h = hd.find((x) => /bi_?canh|realm|vao_?bi/i.test(String(x.id)) || /bí cảnh/i.test(String(x.ten || ''))) || null;   /* việc vào bí cảnh */
  return { hd, h, node: e.loai2 === 'bc' ? null : node, evId }; }
/* nguồn thêm (tm3, Huy): dị bảo đang mở / chờ sẵn / ghé là chắc có; bí cảnh đang mở, hợp cảnh giới, chưa vào kỳ này */
function cdNguonThem(ctx) { const nam = ctx.run.nam; const out = [];
  if (CFG.cd.diBao) for (const row of safe(() => buildRelics(ctx), []) || []) { if (row.have || row.held || row.taken) continue;
    for (const pl of row.places) if (['dang_mo', 'cho_san', 'chac'].includes(pl.st) && (pl.known || CFG.cd.chuaBiet)) out.push({ ten: 'Dị bảo ' + row.ten, slot: pl.slot, hen: pl.until || nam + 50, key: 'db|' + pl.enc + '|' + pl.slot, ev: pl.enc, loai: 'co_duyen', loai2: 'db', st: pl.st, biet: true }); }
  if (CFG.cd.biCanh) for (const x of safe(() => bcList(ctx), []) || []) { if (!x.open || x.entered || x.hop !== true) continue;
    out.push({ ten: 'Bí cảnh ' + (placeName(ctx, x.slot) || ''), slot: x.slot, hen: nam + (Number(x.years) > 0 ? Number(x.years) : 1), key: 'bc|' + x.slot + '|' + Math.floor(nam), loai: 'co_duyen', loai2: 'bc', biet: true }); }
  return out; }
function cdDanhSach(ctx) { const nam = ctx.run.nam; const out = [];
  for (const e of [...(safe(() => buildHen(ctx), []) || []), ...(safe(() => cdNguonThem(ctx), []) || [])]) { if (e.loai !== 'co_duyen' || !e.slot || (!e.biet && !CFG.cd.chuaBiet)) continue; const k = cdKey(e); if (CD.xong[k] || CD.bo[k]) continue;
    const y = travelY(ctx, e.slot); const con = e.hen - nam; let ly = null;
    if (y === null) ly = 'không có đường tới'; else if (y > Number(CFG.cd.duongMax || 3)) ly = 'xa quá ' + CFG.cd.duongMax + ' năm đường'; else if (y > con * 0.9) ly = 'đi không kịp (đường ' + yrs(y) + ', còn ' + yrs(con) + ')';
    const vc = ly ? null : cdViec(ctx, e); if (vc && !vc.h && !vc.node && !(e.loai2 === 'db' && e.st === 'chac') && !(e.loai2 === 'bc')) ly = 'chưa thấy việc để làm ở nơi đó';
    if (!ly && e.loai2 === 'bc' && Number(ctx.run.nhanVat.thuongThe) > 0) ly = 'đang bị thương: không vào bí cảnh';
    if (vc && vc.h && vc.h.lockedReason) ly = 'game khóa: ' + vc.h.lockedReason;
    out.push({ e, k, y, con, ly, vc }); }
  return out.sort((p, q) => (!!p.ly - !!q.ly) || (p.y - q.y) || (p.con - q.con)); }
function cdStep(r, nv, g) { const ctx = ctxNow(); if (!ctx) return autoStop('Không đọc được bản đồ.');
  if (CD.dang) { CD.xong[CD.dang] = r.nam; if (AUTO.st) AUTO.st.viec = (AUTO.st.viec || 0) + 1; alog('✓ Xong cơ duyên "' + (CD.muc ? CD.muc.e.ten : '') + '".'); CD.dang = null; CD.muc = null; }
  if (CD.muc && (CD.xong[CD.muc.k] || CD.muc.e.hen <= r.nam)) CD.muc = null;
  if (!CD.muc) { const L = cdDanhSach(ctx).filter((x) => !x.ly); if (!L.length) return autoStop('Hết cơ duyên đi kịp và làm được. Xem danh sách ở mục Tự cơ duyên (có lý do từng cái bị bỏ).', false, 'cdHet'); CD.muc = L[0];
    alog('🌟 Nhắm cơ duyên "' + L[0].e.ten + '" ở ' + placeName(ctx, L[0].e.slot) + ' (' + yrs(L[0].y) + ' đường, còn ' + yrs(L[0].con) + ').'); }
  const M = CD.muc; const e = M.e; const ten = e.ten;
  if (r.viTri !== e.slot) { const y = travelY(ctx, e.slot); if (y === null || y > e.hen - r.nam) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ "' + ten + '": không còn kịp.'); return 300; }
    const blk = safe(() => g.travelBlockReason(e.slot), null); if (blk) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ "' + ten + '": ' + blk + '.'); return 300; }
    const sl = safe(() => (typeof r.flags.mon_phai === 'string' ? r.flags.mon_phai : r.tongMon && r.tongMon.slot), null); if (sl === e.slot) { const p = maChanSonMon(ctx, e.slot); if (p) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ "' + ten + '": ở sơn môn mà có ' + maPct(p) + ' bị nhìn thấu ma khí (trục xuất).'); return 300; } }   /* tm3: tỉ lệ thật của game */
    alog('🚶 Đi tới ' + placeName(ctx, e.slot) + ' làm "' + ten + '" (' + yrs(y) + ').'); g.travelTo(e.slot); return 700; }
  CD.vao[M.k] = (CD.vao[M.k] || 0) + 1; if (CD.vao[M.k] > 3) { CD.bo[M.k] = 1; CD.muc = null; alog('⚠ "' + ten + '": vào 3 lần không xong, bỏ qua.'); return 300; }
  const vc = cdViec(ctx, e); if (r.oNoi !== r.viTri) safe(() => g.reopenPlace());
  if (e.loai2 === 'bc' && Number(nv.thuongThe) > 0) { CD.bo[M.k] = 1; CD.muc = null; alog('↷ Bỏ ' + ten + ': đang bị thương.'); return 300; }
  if (e.loai2 === 'bc' && vc.h) { CD.xong[M.k] = r.nam; CD.muc = null; AUTO.choTrip = true; alog('🌀 Vào ' + ten + ': trong bí cảnh mod nghỉ, ra là đi cơ duyên tiếp.'); g.chooseActivity(vc.h.id); return 900; }
  if (vc.h && typeof g.chooseActivity === 'function') { CD.dang = M.k; alog('🌟 ' + ten + ': ' + tmClean(vc.h.ten || vc.h.id) + '.'); g.chooseActivity(vc.h.id); return 700; }
  if (vc.node && typeof g.enterNode === 'function') { CD.dang = M.k; alog('🌟 Vào "' + ten + '".'); g.enterNode(e.slot); return 700; }
  if (e.loai2 === 'bc') { CD.bo[M.k] = 1; CD.muc = null; return autoStop('Tới ' + ten + ' nhưng mod không nhận ra nút vào bí cảnh. Đạo hữu tự vào (mod nghỉ trong bí cảnh, ra là đi tiếp), hoặc bấm Chạy lại để đi cơ duyên khác.', false, 'cdBc'); }
  CD.bo[M.k] = 1; CD.muc = null; alog('↷ Tới nơi nhưng không thấy "' + ten + '"' + (e.loai2 === 'db' ? ' (dị bảo chưa hiện lần ghé này)' : ' (có thể đã hết hoặc người khác lấy trước)') + '.'); return 300; }
/* sự kiện của cơ duyên: lựa chọn có lợi (Hé lộ) > may rủi đủ ngưỡng > trận trong màu cho phép > dừng hỏi. Không bấm rút lui */
function cdEncounter(v, ch, r, g) { if (!CD.dang) return undefined; const ten = (CD.muc && CD.muc.e.ten) || tmClean(v.ten || v.id);
  /* 8.3.3: lựa chọn có kiểm tra (may rủi) do tmMayRui quyết theo ngưỡng CFG.tm.nguongMay; chonHeLo (ngưỡng 60% của Tự săn) không chọn thêm để khỏi vượt ngưỡng đó. */
  const k = CFG.heLo ? chonHeLo(v, ch.filter((c) => !c.thoat && !c.chance)) : null; if (k) { const lk = 'cd|' + v.id + '|' + k.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 6) { alog('🔮 ' + ten + ': chọn "' + tmClean(k.c.text) + '" (' + k.why + ').'); g.choose(k.c.index); return 600; } }
  if (!AUTO.tm) tongReset(r); const may = tmMayRui(v, ch, { ten }, g); if (may !== undefined) return may;
  const fight = ch.filter((c) => c.risk && allowed(c.risk.level)).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];
  if (fight) { alog('⚔ ' + ten + ': ' + tmClean(fight.text) + ' (' + mucTen(fight.risk.level) + ').'); g.choose(fight.index); return 600; }
  if (ch.length && ch.every((c) => c.thoat || c.risk)) { const lui = ch.find((c) => c.thoat && !c.risk && !(c.vat || []).length && !c.xacNhan); if (lui && CFG.cd.luiKhiManh) { alog('↩ ' + ten + ': địch ngoài màu cho phép, rút lui (mất cơ duyên này).'); CD.bo[CD.dang] = 1; g.choose(lui.index); return 600; } }
  if (CFG.tm.tuQuyet !== false) { const a = tmAnToan(v, ch, false); const lk = 'tq|' + v.id + '|' + (a ? a.c.index : ''); AUTO.lap = AUTO.lap || {};
    if (a && (AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 4) { alog('🤖 ' + ten + ': các lựa chọn ' + tmLietKe(ch) + ' → tự chọn "' + tmClean(a.c.text) + '" (' + a.why + ').'); g.choose(a.c.index); return 600; } }
  alog('✋ Cơ duyên "' + ten + '" có các lựa chọn: ' + tmLietKe(ch) + '. Mod không tự chọn vì chưa biết lựa chọn nào có lợi.'); return tmDung('Cơ duyên "' + ten + '": lựa chọn chưa rõ lợi hại' + (AUTO.tm && AUTO.tm.mayLyDo ? ' (' + AUTO.tm.mayLyDo + ')' : '') + '. Mời đạo hữu tự chọn, xong mod làm tiếp.'); }
/* ── mục 🌟 Tự Cơ Duyên trong tab Tự động → Tự Săn ── */
function huyCdMuc(a, ctx, again) {
const kem = (row, ngan) => { const w = el('div', 'display:grid;gap:0'); w.append(row, el('div', S.sub + ';margin:-1px 0 5px 2px', ngan)); return w; };
a.append(section('td_cdh', '🌟 Tự Cơ Duyên', (b) => {
  const dang = AUTO.on && AUTO.mode === 'cd'; const cho = AUTO.choTay && !AUTO.on && AUTO.mode === 'cd';
  const st = el('div', S.card + ';border-left:4px solid ' + (dang ? MUC.xanh : 'var(--vien-muc)'));
  st.append(el('div', 'font-weight:700;' + F(14) + ';color:' + (dang ? MUC.xanh : 'var(--muc)'), dang ? '● Đang đi cơ duyên' + (CD.muc ? ': ' + CD.muc.e.ten : '') : '○ Đang nghỉ'),
    el('div', S.sub, dang ? 'Mod đi tới cơ duyên gần nhất còn kịp, làm theo luật Tự săn. Bấm Dừng bất cứ lúc nào.' : (AUTO.mode === 'cd' && AUTO.why ? 'Lần cuối: ' + AUTO.why : 'Bấm Chạy: mod lần lượt đi làm các cơ duyên đi kịp, gần trước.')));
  const big = dang || cho ? btn(cho ? '⏸ Chờ bạn · Dừng' : '⏹ DỪNG CƠ DUYÊN', () => { autoStop('Đạo hữu bấm Dừng.', true); again(); }, 'nut-chinh')
    : btn('▶ CHẠY TỰ CƠ DUYÊN', () => { void huyAutoStart('cd', again); }, 'nut-chinh');
  big.style.cssText += ';width:100%;min-height:48px;' + F(17); st.prepend(big);
  { const sb = safe(() => huyStatBox(ctx, 'cd'), null); if (sb) st.append(sb); }
  if (AUTO.mode === 'cd') for (const e of (AUTO.log || []).slice(0, 3)) { const t = String(e.t || ''); st.append(el('div', S.sub + (/^(⏹|💀|⚠|✋)|Lỗi|lỗi/.test(t) ? ';color:#b8322a' : ''), t.slice(0, 90))); }
  b.append(st);
  const L = safe(() => cdDanhSach(ctx), []) || [];
  b.append(fold('cd_ds', '📜 Cơ duyên (' + L.filter((x) => !x.ly).length + ' làm được / ' + L.length + ')', 'Gần trước · bị bỏ thì ghi lý do', (b2) => {
    if (!L.length) { b2.append(el('div', S.sub, 'Chưa có cơ duyên nào trong sổ Hẹn' + (CFG.cd.chuaBiet ? '.' : ' (đang chỉ tính cơ duyên đã biết).'))); return; }
    for (const x of L.slice(0, 20)) b2.append(line((x.ly ? '✗ ' : '✓ ') + x.e.ten + ' · ' + placeName(ctx, x.e.slot) + (x.y !== null ? ' · ' + yrs(x.y) + ' đường' : '') + ' · còn ' + yrs(x.con) + (x.ly ? ' · ' + x.ly : ''), x.ly ? null : goBtn(ctx, x.e.slot), x.ly ? 'var(--muc-nhat)' : null)); }));
  b.append(fold('cd_tc', '⚙ Tùy chọn cơ duyên', 'Đường tối đa ' + CFG.cd.duongMax + ' năm', (b2) => b2.append(
    kem(hang('Đường đi tối đa (năm)', 'Cơ duyên xa hơn chừng này năm đường thì bỏ qua.', soO(() => CFG.cd.duongMax, (v) => { CFG.cd.duongMax = v; }, 0.1, 50, 0.1)), 'Mặc định 3. Xa hơn thì bỏ qua.'),
    kem(batTat('Cả cơ duyên game chưa báo', () => !!CFG.cd.chuaBiet, (v) => { CFG.cd.chuaBiet = v; }, 'Bật: cả nơi Hé lộ thấy có sự kiện sắp hết (cần bật Hé lộ).'), 'Mặc định: Tắt (chỉ đi cơ duyên game đã báo).'),
    kem(batTat('Đi lấy dị bảo', () => !!CFG.cd.diBao, (v) => { CFG.cd.diBao = v; }, 'Đi tới dị bảo chưa có đang mở trên bản đồ, đang chờ sẵn ở nơi đó, hoặc đã đủ năm chờ, theo mục Dị bảo của mod. Ghé mà chưa hiện thì bỏ qua lần này.'), 'Mặc định: Tắt. Thử nghiệm.'),
    kem(batTat('Vào bí cảnh', () => !!CFG.cd.biCanh, (v) => { CFG.cd.biCanh = v; }, 'Đi vào bí cảnh đang mở, đúng cảnh giới cho vào, chưa vào kỳ này. Không vào khi đang bị thương. Trong bí cảnh mod KHÔNG tự đi: bạn tự làm, ra khỏi bí cảnh là mod đi tiếp. Nên sao lưu trước.'), 'Mặc định: Tắt. Trong bí cảnh bạn tự đi.'),
    kem(batTat('Địch ngoài màu được đánh: rút lui', () => !!CFG.cd.luiKhiManh, (v) => { CFG.cd.luiKhiManh = v; }, 'Cơ duyên buộc đánh địch ngoài màu cho phép. Tắt: dừng hỏi bạn. Bật: rút lui (mất cơ duyên đó) rồi đi cái kế tiếp.'), 'Mặc định: Tắt (dừng hỏi bạn).'),
    el('div', S.sub, 'Trận, màu địch, bỏ chạy, ăn đan: theo cài đặt Tự săn. Lựa chọn may rủi: theo ngưỡng của Tự Tông Vụ. Không tới sơn môn khi game báo có nguy cơ lộ ma khí.'))));
}, false, AUTO.on && AUTO.mode === 'cd' ? '● đang đi' : 'Đi làm cơ duyên còn kịp'));
}
