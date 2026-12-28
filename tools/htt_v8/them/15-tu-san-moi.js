/* 8.10.0 (Huy 2026-12-17): Tự Săn lấy ba thứ từ Hỗ Trợ Tân Thủ 4.32.0 của Mèo Lão Tổ (viết lại theo cấu trúc V8, ghi công Mèo):
   1) 🎯 Săn món: chỉ đánh loài rơi đúng món đang cần, chỉ chạy tại chỗ có mục tiêu trong menu Săn yêu, đủ số trong túi thì dừng;
   2) 👹 Né trùm (boss thẻ viền đỏ) + 🏠 bị đuổi thì về tông môn / động phủ bế quan chờ mất dấu rồi quay lại chỗ cũ;
   3) 🩸 máu dự đoán tụt dưới ngưỡng mà game vẫn đoán thắng: đánh tới cùng và lần sau không chọn con đó (Mèo 4.32).
   Chỉ áp cho chế độ Tự Săn (AUTO.mode 'san'); Tự Tông Vụ / Tự Cơ Duyên giữ luật riêng. Phần "tự chạy tiếp sau khi mod tải lại" V8 đã có sẵn từ bản gốc 4.13 (CFG.sanDang + nhịp tiep()).
   Các vá nối vào autoStep nằm ở tools/htt_v8/dung.py (nhóm "tự săn mới"). */
const huyLaSan = () => (AUTO.mode || 'san') === 'san';
const neTrumXa = () => CFG.san.neTrum !== false;
const trumIds = (r) => yen(() => (r.tran.dich || []).flatMap((x) => [x.id, x.ma, x.goc, x.enemyId].filter(Boolean)), []) || [];

/* ── Tải lại trang: chỉ chính mod tải lại (Dùng ngay / Tải lại ngay sau khi cập nhật) mới tự săn tiếp; Huy tự F5 thì Tự Săn dừng (Huy chọn 2b, 2026-12-17; như Mèo 4.32).
   Cờ 'sanTiep' ghi lúc mod tải lại, hiệu lực 180 giây; chỉ áp cho Tự Săn (CFG.sanDang === 1), Tự Tông Vụ / Cơ Duyên vẫn chạy tiếp như trước. ── */
const huyModMo = (() => { const t0 = Number(lsGet('sanTiep', 0)) || 0; if (t0) lsSet('sanTiep', 0); return Date.now() - t0 < 180000; })();
const huyMoLai = (ms) => { lsSet('sanTiep', Date.now()); setTimeout(() => location.reload(), ms || 0); };
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('button') : null; if (b && /^Tải lại ngay$/.test((b.textContent || '').trim())) lsSet('sanTiep', Date.now()); }, true);

/* ── 🎯 Săn món ── */
const MON_D = { k: '', ct: null, ds: null, dh: null, hiem: false };
const monSan = () => { const m = CFG.san.mon; return BUILD_OWNER.canBuild() && m && m.id && m.seed === seedKey() ? m : null; };
/* loài rơi món: rơi riêng (roi.add_item) hoặc xác suất rơi/trận ≥ 5%; không loài nào đạt thì lấy mọi loài có rơi và ghi "hiếm" */
function monDich(ctx, id) {
  if (MON_D.k === id && MON_D.ct === ctx.content && MON_D.ds) return MON_D;
  const tdc = fn('combat/loot', 'tableDropChances'); const L = [];
  for (const en of ctx.content.enemies.values()) {
    const rieng = (en.roi || []).some((r) => r && r.add_item === id);
    const p = tdc ? Number(safe(() => tdc(ctx.content, en).get(id), 0)) || 0 : 0;
    if (rieng || p > 0) L.push({ en, p: rieng ? 1 : p });
  }
  const chac = L.filter((x) => x.p >= 0.05); const hiem = !chac.length && L.length > 0; const ds = new Set(); const dh = new Set();
  for (const x of chac.length ? chac : L) { ds.add(x.en.id); for (const d of x.en.dia_hinh || []) dh.add(d); }
  Object.assign(MON_D, { k: id, ct: ctx.content, ds, dh, hiem }); return MON_D;
}
/* bãi này có đúng địa hình của loài rơi món không (loài không ghi địa hình thì bãi nào cũng được) */
function monBai(ctx, slot) {
  const m = monSan(); if (!m) return true; const D = monDich(ctx, m.id); if (!D.dh.size) return true;
  return !!safe(() => ctx.world.info(slot).diaHinh.some((d) => D.dh.has(d)), false);
}
/* một mục tiêu săn (huntTargets) có hợp không: không phải trùm (khi bật Né trùm) và, đang săn món, là loài rơi món đó */
function huyHopSan(cx, enId) {
  if (neTrumXa() && safe(() => cx.content.enemies.get(enId)?.overlord, false)) return false;
  const m = monSan(); if (!m) return true; const D = monDich(cx, m.id); return D.ds.has(enId);
}
function monDat(ctx, id, so) { CFG.san.mon = { seed: seedKey(), id, so }; saveCfg(); act('săn món ' + id); return monDich(ctx, id).ds.size; }
// Săn yêu's public menu only proves availability at the current slot and moment.
function huyMenuSan(ctx, ids, game = G()) {
  if (!ctx?.run) return { reason: 'Chưa có kiếp đang chơi.', targets: [] };
  const block = safe(() => game.targetHuntBlock(), 'Không đọc được điều kiện Săn yêu.');
  if (block) return { reason: String(block), targets: [] };
  const all = safe(() => game.huntTargets(), null);
  if (!Array.isArray(all)) return { reason: 'Không đọc được danh sách Săn yêu.', targets: [] };
  const targets = all.filter(target => ids.has(target.id));
  return { targets, reason: targets.length ? '' : 'Menu Săn yêu tại đây chưa có quái rơi món này lúc này.' };
}
function huyTenBaiSan(ctx, slot) {
  const country = safe(() => tenQuoc(ctx, slot), '');
  return [placeName(ctx, slot), country, String(slot)].filter(Boolean).join(' · ');
}
function huyNoiSan(ctx, id, body, srcs, interactive) {
  ctx = ctxNow();
  if (!ctx) return;
  const rows = srcs.get(id) || [];
  const ids = new Set(rows.filter(x => x.kind === 'enemy' || x.kind === 'enemy_rare')
    .map(x => String(x.from || '').match(/enemy\.[a-z0-9_]+/)?.[0]).filter(Boolean));
  if (!ids.size) return;
  if (interactive) huyNutSanMon(id, body);
  else body.append(el('div', S.sub + ';font-weight:700', '⚔️ Nơi săn (quái rơi món):'));
  const current = ctx.run.viTri, menu = huyMenuSan(ctx, ids);
  const shown = new Set(menu.targets.map(x => x.id));
  for (const t of menu.targets) body.append(el('div', S.txt,
    t.ten + ' · ' + huyTenBaiSan(ctx, current) + ' · đang ở đây (0) · có trong menu Săn yêu hiện tại'));
  if (menu.reason) body.append(el('div', S.sub, huyTenBaiSan(ctx, current) + ' · ' + menu.reason));
  const seen = new Set();
  for (const node of Object.values(ctx.run.nodes || {})) {
    if (!node?.slot || (node.hetHanNam != null && node.hetHanNam <= ctx.run.nam) ||
        !ctx.run.daKhamPha.includes(node.slot)) continue;
    for (const enemyId of new Set(Object.values(node.vars || {}).filter(value => ids.has(value)))) {
      const key = enemyId + '|' + node.slot + '|' + node.encounter;
      if (seen.has(key)) continue;
      seen.add(key);
      const name = ctx.content.enemies.get(enemyId)?.ten || enemyId;
      const event = ctx.content.encounters.get(node.encounter)?.ten;
      body.append(el('div', S.txt, name + ' · ' + huyTenBaiSan(ctx, node.slot) +
        ' · ghi trong sự kiện đã biết' + (event ? ' ' + event : '') +
        (node.hetHanNam != null ? ' · hết hạn năm ' + num(node.hetHanNam, 2) : '') + ' · chưa xác nhận qua Săn yêu'));
    }
  }
  for (const id of [...ids].slice(0, 8)) {
    const en = ctx.content.enemies.get(id);
    if (!en || shown.has(id)) continue;
    const terrain = en.dia_hinh || [];
    const slots = ctx.run.daKhamPha.filter(slot =>
      terrain.length && safe(() => ctx.world.info(slot).diaHinh.some(d => terrain.includes(d)), false));
    const candidates = slots.map(slot => ({ slot, y: slot === current ? 0 : travelBetween(ctx, current, slot) }))
      .filter(x => x.y != null).sort((a, b) => a.y - b.y).slice(0, 2);
    if (candidates.length) for (const x of candidates) body.append(line(
      en.ten + ' · ' + huyTenBaiSan(ctx, x.slot) + ' · ' + (x.y === 0 ? 'đang ở đây (0)' : diMat(x.y)) +
      ' · vùng hợp địa hình, chưa xác nhận có quái', x.slot === current ? null : goBtn(ctx, x.slot)));
    else body.append(el('div', S.sub, en.ten + ' · chưa xác định được nơi gặp' +
      (terrain.length ? ' · cần địa hình ' + terrain.join(', ') : ' · có thể phụ thuộc sự kiện hoặc kỳ')));
  }
  if (ids.size > 8) body.append(el('div', S.sub, 'Hiện tối đa 8 loài để tham khảo, cùng mọi lựa chọn khớp trong menu tại chỗ.'));
}

function huySanMonChan(ctx, id) {
  if (!BUILD_OWNER.canBuild()) return 'Mở Hộ Đạo Build để tự săn món.';
  if (!BUILD_OWNER.canAuto()) return 'Mod khác đang chạy tự động. Hãy dừng lượt đó trước.';
  const r = ctx?.run;
  if (!r || r.ketThuc) return 'Chưa có kiếp đang chơi.';
  if (AUTO.on || AUTO.choTay || AUTO.choTrip) return 'Có lượt tự động đang chạy hoặc đang chờ. Dừng lượt đó trước.';
  if (r.active || r.tran || r.bienCo || r.realmTrip || r.truyDuoi)
    return 'Đang có sự kiện, trận, bí cảnh hoặc truy đuổi. Xử lý xong rồi thử lại.';
  if (!Object.values(CFG.san.mau || {}).some(Boolean)) return 'Chưa chọn màu an toàn được phép đánh.';
  const ids = monDich(ctx, id).ds;
  if (!ids.size) return 'Không xác định được loài quái rơi món này.';
  const menu = huyMenuSan(ctx, ids);
  if (menu.reason) return menu.reason;
  if (!menu.targets.some(t => allowed(safe(() => G().huntRisk(t.id, !!CFG.san.dauDan)?.level, null)) &&
      !(CFG.san.boQua || {})[t.id] && huyHopSan(ctx, t.id)))
    return 'Quái trong menu chưa qua cài đặt an toàn của bạn.';
  return '';
}
let HUY_SAN_MON_START = false;
async function huyChaySanMon(id, sk) {
  if (HUY_SAN_MON_START) return;
  const check = () => {
    if (seedKey() !== sk) { toast('Đã đổi kiếp. Hãy chọn lại món cần săn.'); return null; }
    const c = ctxNow(), reason = huySanMonChan(c, id);
    if (reason) { toast('Chưa chạy Tự Săn · ' + reason); return null; }
    return c;
  };
  if (!check()) return;
  HUY_SAN_MON_START = true;
  try {
    await huyAutoStart('san', autoSync, () => {
      const c = check();
      if (!c) return false;
      const co = Number((c.run.nhanVat.tuiDo || {})[id]) || 0;
      monDat(c, id, co + 1);
      return true;
    });
  } finally { HUY_SAN_MON_START = false; }
}
function huySanMonDungNeuDoiKiep() {
  if (!BUILD_OWNER.canBuild()) return false;
  const target = CFG.san.mon;
  if (!target?.seed || target.seed === seedKey()) return false;
  CFG.san.mon = null;
  if (CFG.sanDang === 1) CFG.sanDang = 0;
  AUTO.choTay = AUTO.choTrip = false;
  saveCfg();
  return true;
}
/* Cùng nút cho Tìm đồ và Canh đồ. Chỉ chạy khi người chơi bấm rõ ràng. */
function huyNutSanMon(id, body) {
  if (!BUILD_OWNER.canBuild()) {
    body.append(btn('Mở Hộ Đạo Build để tự săn món', () => { WIN.close(); BUILD_OWNER.openOwner(); }, 'nut-nho'));
    return true;
  }
  const hd = el('div', 'display:flex;gap:6px;align-items:center;flex-wrap:wrap');
  hd.append(el('span', S.sub + ';font-weight:700;flex:1 1 auto', '⚔️ Nơi săn (quái rơi món):'));
  const sk = seedKey();
  const selected = monSan()?.id === id;
  const running = selected && AUTO.on && huyLaSan();
  const waiting = selected && !running && (AUTO.choTay || AUTO.choTrip);
  const bt = btn(running ? '⏹ Dừng săn món này' : waiting ? '⏸ Hủy chờ săn món' : '🗡 Tự Săn món này', async () => {
    if (seedKey() !== sk) { toast('Đã đổi kiếp. Hãy mở lại nguồn món.'); return; }
    if (monSan()?.id === id && huyLaSan() && (AUTO.on || AUTO.choTay || AUTO.choTrip)) {
      AUTO.choTrip = false;
      autoStop('Đạo hữu bấm Dừng săn món.', true);
    } else await huyChaySanMon(id, sk);
    safe(autoSync);
  }, 'nut-nho');
  hd.append(bt);
  if (running || waiting || (selected && AUTO.why)) {
    hd.append(el('div', S.sub, running ? 'Đang săn' : (waiting ? 'Đang chờ · ' : 'Đã dừng · ') + (AUTO.why || 'chờ xử lý trong game')));
  } else if (selected) hd.append(el('div', S.sub, 'Đã chọn món · chưa chạy'));
  body.append(hd);
  return true;
}
/* thẻ "🎯 Săn món" ở đầu mục Săn yêu khi đang săn món */
function monSanDong(ctx) {
  const m = monSan(); if (!m) return null; const co = Number((ctx.run.nhanVat.tuiDo || {})[m.id]) || 0; const D = monDich(ctx, m.id);
  const w = el('div', S.card + ';border-left:4px solid ' + MUC.vang + ';display:grid;gap:4px');
  w.append(el('div', 'font-weight:700;' + F(13), '🎯 Săn món: ' + itemName(ctx, m.id) + ' · túi có ' + co + '/' + m.so));
  w.append(el('div', S.sub, D.ds.size ? 'Chỉ đánh ' + D.ds.size + ' loài rơi món này' + (D.hiem ? ' (đều rất hiếm, có thể săn lâu)' : ' (rơi riêng hoặc từ 5%/trận)') + '. Chỉ săn nếu có trong menu tại chỗ. Đủ số thì tự dừng.' : 'Không xác định được loài quái rơi món này.'));
  const so = chonNut([[co + 1, '+1'], [co + 3, '+3'], [co + 5, '+5']], (k) => m.so === k, (k) => { m.so = k; saveCfg(); });
  w.append(hang('Săn tới khi túi có', 'Túi có đủ số món này thì Tự Săn tự dừng và báo. +1, +3, +5 là tính thêm từ số đang có.', so), row(btn('Thôi săn món', () => { CFG.san.mon = null; saveCfg(); act('thôi săn món'); w.remove(); safe(autoSync); }, 'nut-nho')));
  return w;
}

/* ── 🏠 Bị đuổi ── */
/* nơi về tránh: sơn môn (trừ khi tới đó có nguy cơ bị lộ ma khí, dùng đúng hàm của Tự Tông Vụ) và nơi mình làm chủ (động phủ); chọn nơi gần nhất */
function huyNhaAnToan(ctx) {
  const run = ctx.run; const L = [];
  if (run.tongMon && run.tongMon.slot != null) {
    const sl = run.tongMon.slot; const p = safe(() => maChanSonMon(ctx, sl), 0);
    if (p) { if (AUTO.mkBao !== sl) { AUTO.mkBao = sl; alog('☯ Không về sư môn ' + placeName(ctx, sl) + ': ma khí đang lộ, tới đó có ' + maPct(p) + ' bị trục xuất.'); } } else L.push(sl);
  }
  for (const [k, v] of Object.entries(run.noiChon || {})) if (v && v.chuNhan === 'nguoi_choi') L.push(isNaN(+k) ? k : +k);
  let best = null;
  for (const x of L) { const y = x === run.viTri ? 0 : travelY(ctx, x); if (y === null || y === undefined) continue; if (!best || y < best.y) best = { slot: x, y }; }
  return best;
}
/* kẻ đuổi (r.truyDuoi) có đáng quay lại đánh trả không: trong màu cho phép (hoặc chưa rõ màu) thì có; trên mức thì thôi, về nhà */
function huyDanhTraDuoc(r) {
  if (!huyLaSan() || CFG.san.veNha === false) return true; const T = r.truyDuoi;
  const lv = yen(() => G().huntRisk(T.enemyId, T.muc === 'tinh_anh')?.level, null); return !lv || allowed(lv);
}
/* đếm số lần bị đuổi trong một lượt săn; quá 3 thì dừng (đang chọc phải tinh anh / tu sĩ quá sức). Trả true nếu đã dừng. */
function huyDuoiQua(r) {
  const T = r.truyDuoi; const k = String(T.enemyId || T.ten || '') + '|' + T.den; if (AUTO.duoi && AUTO.duoi.k === k) return false;
  const ten = String(T.ten || T.enemyId || 'kẻ lạ').replace(/[\ue000-\uf8ff]/g, ''); AUTO.duoiN = (AUTO.duoiN || 0) + 1; AUTO.duoi = { k };
  if (AUTO.duoiN > 3) { autoStop('Bị đuổi lần thứ ' + AUTO.duoiN + ' trong lượt săn này (lần này: ' + ten + '). Đang chọc phải tinh anh / tu sĩ quá sức: nên hạ "Đánh tới màu" hoặc đổi vùng rồi bấm Bắt đầu lại.', false, 'duoiLap'); return true; }
  alog('↩ Bị ' + ten + ' đuổi theo (game: tối đa ' + yrs(Math.max(0, T.den - r.nam)) + ' nữa thì mất dấu).'); return false;
}
/* bị đuổi mà không đánh trả: về tông môn / động phủ gần nhất; tới nơi thì bế quan tới lúc kẻ đuổi mất dấu; mất dấu thì AUTO.veLai đưa về chỗ cũ */
function huyXuDuoi(g, r) {
  const T = r.truyDuoi; const ten = String(T.ten || T.enemyId || 'kẻ lạ').replace(/[\ue000-\uf8ff]/g, '');
  const lv = yen(() => g.huntRisk(T.enemyId, T.muc === 'tinh_anh')?.level, null);
  const ctx = ctxNow(); const nha = ctx ? huyNhaAnToan(ctx) : null;
  if (nha) { const tenN = safe(() => placeName(ctx, nha.slot), 'nhà');
    if (nha.slot === r.viTri || nha.y === 0) { const y = Math.max(1 / 12, (Number(T.den) || r.nam) - r.nam + 0.02);
      if (beQuanTho(y, 'chờ kẻ đuổi mất dấu')) { alog('🏠 Ở ' + tenN + ' bế quan ' + yrs(y) + ' chờ ' + ten + ' mất dấu, xong quay lại săn tiếp.'); return 800; }
      autoStop('Bị ' + ten + ' đuổi, đã về ' + tenN + ' nhưng không bế quan chờ được (lý do ở dòng 🧘 / ⏳ ngay trên: thọ, hạn tông giao hoặc game chặn). Mời đạo hữu tự xử lý.', false, 'duoi'); return 1; }
    if (!safe(() => g.travelBlockReason(nha.slot), null)) { AUTO.veLai = AUTO.veLai || r.viTri;
      alog('🏠 Bị ' + ten + ' đuổi' + (lv ? ' (' + MUC_TEN[lv].split(' · ')[0] + ', trên mức)' : '') + ': về ' + tenN + ' (' + yrs(nha.y) + ') tránh, kẻ đuổi không vào được.'); g.travelTo(nha.slot); return 700; } }
  autoStop('Đang bị ' + ten + ' truy đuổi' + (lv ? ' (' + MUC_TEN[lv].split(' · ')[0] + ', trên mức đánh)' : '') + (CFG.san.veNha === false ? '. "Bị đuổi thì về tông môn / động phủ" đang Tắt' : ctx && ctx.run.tongMon && AUTO.mkBao === ctx.run.tongMon.slot ? '. Không về sư môn vì ma khí đang lộ (dễ bị trục xuất), chưa có động phủ để về tránh' : '. Chưa có tông môn hay động phủ để về tránh') + '. Mời đạo hữu tự xử lý (đánh, hoặc chờ ~' + yrs(Math.max(0, T.den - r.nam)) + ' cho mất dấu; vào thành không cắt được đuổi).', false, 'duoi'); return 1;
}
/* mất dấu rồi: quay lại chỗ đang săn */
function huyVeLai(g, r) {
  if (!huyLaSan() || r.truyDuoi || AUTO.veLai == null) return 0; const s0 = AUTO.veLai; AUTO.veLai = null; const cx = ctxNow();
  if (cx && s0 !== r.viTri && !safe(() => g.travelBlockReason(s0), null)) { alog('↩ Kẻ đuổi đã mất dấu: quay lại ' + placeName(cx, s0) + ' săn tiếp.'); g.travelTo(s0); return 700; } return 0;
}
/* kẻ đuổi bắt kịp giữa đường (sự kiện truy_duoi) mà không có lựa chọn đánh trong màu: chọn cách thoát không giao chiến, tỉ lệ cao nhất */
function huyThoatDuoi(v, ch) {
  if (!huyLaSan() || CFG.san.veNha === false) return 0;
  const L = ch.filter((c) => !c.risk && !c.xacNhan && !(c.vat || []).length && !c.canhBao).map((c) => { const p = c.check || c.chance ? safe(() => huyTiLe(c), null) : null; return { c, p: p && typeof p.ok === 'number' ? p.ok : (c.check || c.chance ? 0.5 : 1) }; }).sort((a, b) => b.p - a.p);
  const x = L[0]; if (!x) return 0; if (huyChayLien()) return 1;
  alog('🏃 Kẻ đuổi trên mức: chọn "' + String(x.c.text).replace(/[\ue000-\uf8ff]/g, '') + '"' + (x.p < 1 ? ' (~' + Math.round(x.p * 100) + '% thoát)' : '') + '.'); G().choose(x.c.index); return 600;
}
/* bỏ chạy / né 3 lần liền mà chưa thắng trận nào thì dừng (chỉ Tự Săn); thắng một trận thì đếm lại */
function huyChayLien() {
  if (!huyLaSan()) return false; AUTO.chayN = (AUTO.chayN || 0) + 1; if (AUTO.chayN <= 3) return false; AUTO.chayN = 0;
  autoStop('Đã bỏ chạy / né 3 lần liền mà chưa thắng trận nào: quái quanh đây mạnh hơn sức. Nên hạ "Đánh tới màu" hoặc đổi vùng rồi bấm Bắt đầu lại.', false, 'chayLien'); return true;
}
