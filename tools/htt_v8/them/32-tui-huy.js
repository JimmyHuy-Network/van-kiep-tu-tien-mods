/* ===== 7.1.0: mục của Huy trong Túi đồ (port 5.0.3 v_tui): 🧹 Đề xuất nộp / bán, 🖍 Viền ở cửa hàng.
   Nút "Bán ở tiệm gần nhất theo danh sách" của 5.0.3 bỏ: gốc 4.13 bán theo bộ lọc (bảng 💰 Bán), món bộ / build được giữ qua giuChac. ===== */
function huyTuiMuc(a, ctx) {
      /* tm3 (Huy): đồ không cần cho hướng tu hiện tại → đề xuất Nộp (Tàng Kinh Các) / Bán. Không đụng: đồ gắn kinh mạch, bản mệnh, khóa, đang canh, đan dược, liệu linh thú, món đúng hướng tu */
      safe(() => { const DS = donTuiDeXuat(ctx, { tatCa: true }); a.append(fold('tui_don', '🧹 Đề xuất nộp / bán (' + DS.length + ')', 'Món không cần cho hướng tu ' + (DS.duong || 'hiện tại') + ' · bỏ chọn được từng món', (b) => {
        if (!DS.length) { b.append(el('div', S.sub, 'Không có món nào nên bỏ.')); return; } CFG.donBo = CFG.donBo || {};
        for (const x of DS) { const r0 = el('label', 'display:flex;gap:6px;align-items:center;padding:3px 0;border-top:1px solid var(--vien-hud,#cbbd9f);cursor:pointer'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = !CFG.donBo[x.id]; cb.onchange = () => { if (cb.checked) delete CFG.donBo[x.id]; else CFG.donBo[x.id] = 1; saveCfg(); VD.t = 0; safe(vdQuet); };
          r0.append(cb); const ic = safe(() => icon(x.id, 24), null); if (ic) r0.append(ic); const t = el('div', 'flex:1;min-width:0;display:grid'); t.append(el('span', F(13), x.it.ten + ' ×' + x.n), el('span', S.sub, x.ly + (x.it.gia ? ' · giá gốc ' + num(x.it.gia) : ''))); r0.append(t); b.append(r0); }
        b.append(el('div', S.sub, 'Bỏ chọn món nào thì mod nhớ, không đề xuất nữa.'));
        /* tm3: nối đúng hàm game: G().shopView().sells (giá, khóa, số tối đa) + G().shopSell(id, số). Ở Tàng Kinh Các sơn môn, "bán" của game chính là Nộp vào bảo khố lấy cống hiến (có hạn mức mỗi năm). */
        const sv = safe(() => G().shopView(), null);
        if (!sv || typeof G().shopSell !== 'function') { b.append(el('div', S.sub, 'Muốn nộp: mở Tàng Kinh Các (sơn môn). Muốn bán: tới tiệm, mở màn Bán của tiệm rồi mở lại mục này để có nút bán đúng các món đã chọn (hoặc dùng nút Bán nhanh ở đầu mục). Công pháp để dành nộp nên không bán ở tiệm.'));
          return; }
        const nop = !!sv.offering; const dv = sv.currency === 'cong_hien' ? 'CH' : 'linh thạch'; const sells = new Map((sv.sells || []).map((x) => [x.itemId, x]));
        const L = DS.filter((x) => !CFG.donBo[x.id]).map((x) => ({ x, s: sells.get(x.id) })); const duoc = L.filter((o) => o.s && !o.s.lockedReason && o.s.count > 0); const khong = L.filter((o) => !o.s || o.s.lockedReason);
        const uoc = duoc.reduce((t, o) => t + (o.s.unitPrice || 0) * Math.min(o.s.count, o.s.maxQty || o.s.count), 0);
        b.append(el('div', S.sub, 'Đang ở ' + (sv.title || 'cửa hàng') + ': ' + duoc.length + ' món ' + (nop ? 'nộp' : 'bán') + ' được, ước ~' + num(uoc) + ' ' + dv + (khong.length ? ' · ' + khong.length + ' món nơi này không thu' : '') + (sv.offering && sv.offering.cap ? ' · bảo khố năm nay đã nhận ' + num(sv.offering.offered || 0) + '/' + num(sv.offering.cap) + ' CH' : '')));
        if (duoc.length) b.append(btn((nop ? '📥 Nộp ' : '💰 Bán ') + duoc.length + ' món đã chọn', async () => {
          const ds = duoc.map((o) => o.x.it.ten + ' ×' + Math.min(o.s.count, o.s.maxQty || o.s.count) + ' (~' + num((o.s.unitPrice || 0) * Math.min(o.s.count, o.s.maxQty || o.s.count)) + ' ' + dv + ')').join('\n');
          if (!(await hoiChac((nop ? 'Nộp ' : 'Bán ') + duoc.length + ' món ở ' + (sv.title || 'đây') + '?', ds + '\nKhông hoàn tác được. Món đang gắn kinh mạch, đã khóa, bản mệnh, đan dược không có trong danh sách.'))) return;
          let n = 0, thu = 0; const loi = [];
          for (const o of duoc) { const v2 = safe(() => G().shopView(), null); const s2 = v2 && (v2.sells || []).find((y) => y.itemId === o.x.id); const protectedItem = BUILD_OWNER.protectedIds().has(o.x.id); if (protectedItem || !s2 || s2.lockedReason || !(s2.count > 0)) { loi.push(o.x.it.ten + (protectedItem ? ': thuộc Build' : s2 && s2.lockedReason ? ': ' + s2.lockedReason : '')); continue; }
            const q = Math.min(s2.count, s2.maxQty || s2.count); const truoc = safe(() => ctxNow().run.nhanVat.tuiDo[o.x.id] || 0, 0);
            try { G().shopSell(o.x.id, q); } catch (e) { loi.push(o.x.it.ten + ': ' + (e && e.message || e)); continue; }
            const sau = safe(() => ctxNow().run.nhanVat.tuiDo[o.x.id] || 0, 0); if (sau < truoc) { n++; thu += (s2.unitPrice || 0) * (truoc - sau); } else loi.push(o.x.it.ten); }
          act((nop ? 'nộp ' : 'bán ') + n + ' món'); toast((nop ? 'Đã nộp ' : 'Đã bán ') + n + ' món, ~' + num(thu) + ' ' + dv + (loi.length ? '. Không ' + (nop ? 'nộp' : 'bán') + ' được: ' + loi.join('; ') : '.')); VD.t = 0; safe(vdQuet); WIN.close(); }, 'nut-chinh')); })); });
      a.append(fold('tui_vien', '🖍 Viền ở cửa hàng', 'Bật / tắt từng loại viền mod vẽ lên ô món', (b) => b.append(
        batTat('Viền món đáng mua (⬆ / Mua①②)', () => CFG.vienMua !== false, (v) => { CFG.vienMua = v; safe(vdQuet); }, 'Bật (mặc định): ở tab Đổi / Mua, mod thử từng món kinh mạch bạn chưa có (gắn vào chỗ trống hoặc tháo 1–2 món, tính như đã đủ lực) rồi lập build mục tiêu. Có build thì chỉ món thuộc build được nhãn Mua①②… theo thứ tự nên mua, món đã có hiện ✓; chưa có build thì món mạnh hơn ≥ 1% có viền xanh lá ⬆x%. Chạm một ô (điện thoại) hoặc bấm (PC) để xem lý do ở khung chi tiết của game.'),
        batTat('Viền món trong build (📌 tím hồng)', () => CFG.vienBuild !== false, (v) => { CFG.vienBuild = v; saveCfg(); safe(bvQuet); }, 'Bật (mặc định): món thuộc build mục tiêu hoặc build mẫu của cảnh giới hiện tại có viền tím hồng và nhãn 📌 góc dưới trái, ở túi đồ, kinh mạch, cửa hàng.'),
        batTat('Viền món bị tự xếp bỏ ra (🧩)', () => CFG.vienLoai !== false, (v) => { CFG.vienLoai = v; safe(vdQuet); }, 'Bật (mặc định): món kinh mạch không nằm trong cách xếp sau lần tự xếp gần nhất có viền xanh lam chấm và nhãn 🧩 ở túi đồ, tiệm…; rê chuột / giữ ngón tay xem lý do (bị thay bằng món nào, ma khí, khác hướng tu, gây nghịch). Món vừa bị bỏ ra vừa nên bán thì hiện viền xám 🧹, chú thích ghi cả hai lý do.'),
        batTat('Viền món nên nộp / bán (🧹)', () => CFG.vienDon !== false, (v) => { CFG.vienDon = v; VD.t = 0; safe(vdQuet); }, 'Bật (mặc định): ở màn có nút / tab Nộp hoặc Bán, các món trong danh sách này (đang được chọn) có viền xám nét đứt và nhãn 🧹; rê chuột / giữ ngón tay để xem lý do. Màu khác hẳn viền của Ma Tu Chỉ Nam.'),
        batTat('Viền đan dùng được (💊 / ❤)', () => CFG.dan.vien !== false, (v) => { CFG.dan.vien = v; safe(vdQuet); }, 'Bật (mặc định): viền cam đan chữa thương / hồi khí huyết dùng được ở cảnh giới này trong cửa hàng. Nhãn 💊n = đỡ n bậc thương, ❤x% = hồi x% khí huyết. Chạm 1 ô để xem lý do.'),
        el('div', S.sub, 'Chú giải: xanh lá ⬆x% / Mua①② = đáng mua · xanh lam chấm 🧩 = tự xếp bỏ ra · xám nét đứt 🧹 = nên nộp / bán · cam 💊 = đan dùng được. Không trùng màu Ma Tu Chỉ Nam.'))));
}
/* giữ món thuộc bộ kinh mạch / build khi bán nhanh (gốc giuChac) */
/* 8.3.5 (rà chồng chéo): ba nơi giữ món (đề xuất nộp/bán, bán nhanh / Tự Săn bán, bỏ chạy ném đồ) trước dùng ba danh sách khác nhau; giờ cùng gồm: bộ kinh mạch, build mục tiêu, build mẫu (theo "Tự khóa cả món build mẫu"),
   yêu thích, đơn tông đang cần, đan hồi khí huyết khi bật dùng đan trong trận. Giữ kể cả khi khóa tự động tắt hoặc chưa kịp khóa. */
function huyGiuThem(ctx) { const nv = ctx.run.nhanVat; const o = new Map();
  if (BUILD_OWNER.canBuild() && CFG.khoaMau !== false) for (const M of safe(() => mauMoiBo(ctx), []) || []) for (const id of safe(() => [...M.map.keys()], []) || []) if (!o.has(id)) o.set(id, 'thuộc build mẫu');
  for (const id of nv.favoriteItems || nv.yeuThich || []) if (!o.has(id)) o.set(id, 'món yêu thích');
  const dh = safe(() => (ctx.run.tongMon && ctx.run.tongMon.slot ? fn('progress/tong_mon', 'sectOrder')(ctx) : null), null); if (dh && dh.id && !o.has(dh.id)) o.set(dh.id, 'đơn của tông đang cần');
  // Mảnh mà nhiệm vụ của mod Hệ Thống Hộ Đạo đã chốt: mất mảnh là nhiệm vụ đứng lại.
  const hd = ctx.run.modData?.he_thong_ho_dao?.task?.target?.id; if (hd && !o.has(hd)) o.set(hd, 'nhiệm vụ Hộ Đạo đang cần');
  return o; }
function huyGiu(ctx, id) { const nv = ctx.run.nhanVat; if (safe(() => boMon(nv).has(id), false)) return 'thuộc bộ kinh mạch'; if (BUILD_OWNER.canBuild() ? safe(() => buildIdsGiu().includes(id), false) : BUILD_OWNER.protectedIds().has(id)) return 'thuộc build kinh mạch';
  const th = safe(() => huyGiuThem(ctx).get(id), '') || ''; if (th) return th;
  if (CFG.dan && CFG.dan.tranDung && safe(() => { const it = ctx.content.items.get(id); return !!it && danMauOf(it) > 0 && !danLyMau(ctx, it); }, false)) return 'đan hồi khí huyết (dùng trong trận)';
  return ''; }
/* 7.1.0: nút "💰 Bán nhanh" trong Túi đồ mod: ở kho tông môn (Tàng Kinh Các, tiền cống hiến) bán = NỘP → tắt sẵn, ghi lý do dưới nút.
   Gốc chỉ chặn trong banKhong() lúc bấm nên nút bật mà không làm gì. Quét lại mỗi 1,5s vì người chơi có thể ra / vào kho khi bảng đang mở. */
function huyBanKho() { const r = runNow(); if (!r || !r.active) return ''; const sv = safe(() => G().shopView(), null);
  return sv && (sv.offering || (sv.currency && sv.currency !== 'linh_thach')) ? 'Đang ở ' + (sv.title || 'kho tông môn') + ': bán ở đây là NỘP lấy cống hiến. Ra tiệm thường rồi bán.' : ''; }
function huyBanKhoVe(nb) { if (!nb || !nb.isConnected) return; const ly = huyBanKho(); const hang = nb.parentElement; const cu = hang && hang.nextElementSibling && hang.nextElementSibling.classList.contains('htt-ban-kho') ? hang.nextElementSibling : null;
  if (ly) { nb.disabled = true; nb.title = ly; if (cu) { if (cu.textContent !== '🔒 ' + ly) cu.textContent = '🔒 ' + ly; } else if (hang) { const d = el('div', S.sub + ';color:#a8322a', '🔒 ' + ly); d.className = 'htt-ban-kho'; hang.after(d); } return; }
  if (cu) cu.remove(); if (nb.title && /NỘP/.test(nb.title)) nb.removeAttribute('title'); nb.disabled = nb.dataset.httBanTat === '1' || BAN.on; }
HUY_KHOI.push(() => { setInterval(() => safe(() => { for (const nb of document.querySelectorAll('[data-htt-ban-tat]')) safe(() => huyBanKhoVe(nb)); }), 1500); });
/* 8.4.0 (Huy): nút bán từng món trong mục "🔒 Luôn giữ" của bảng 💰 Bán.
   Nhớ theo món ở CFG.ban.cho[id]; banLoc (gốc) bỏ khóa mềm cho món đó, mọi nơi bán theo bộ lọc (Bán nhanh, Tự Săn) bán nó như món thường.
   KHÔNG mở khóa hộ: món đang khóa trong game, thuộc bộ kinh mạch, build mục tiêu, build mẫu thì không có nút bán (ghi lý do + chỗ gỡ). */
function huyKhongBan(ctx, id) { const nv = ctx.run.nhanVat;
  if (safe(() => boMon(nv).has(id), false)) return 'thuộc bộ kinh mạch · gỡ khỏi bộ nếu muốn bán (mod không tự mở khóa)';
  if (BUILD_OWNER.canBuild() ? safe(() => buildIdsGiu().includes(id), false) : BUILD_OWNER.protectedIds().has(id)) return 'thuộc build kinh mạch · bỏ khỏi build nếu muốn bán';
  if (CFG.khoaMau !== false && safe(() => huyGiuThem(ctx).get(id), '') === 'thuộc build mẫu') return 'thuộc build mẫu · tắt "Tự khóa cả món build mẫu" hoặc đổi build mẫu nếu muốn bán';
  if ((nv.lockedItems || []).includes(id)) return 'đang khóa trong game · mở khóa ở ô món rồi quay lại (mod không tự mở khóa)';
  return ''; }
/* món đang được "cho bán" mà thật sự bán được (không vướng khóa cứng) */
function huyChoBan(ctx, id) { const c = CFG.ban && CFG.ban.cho; if (!c || !c[id]) return false; return !safe(() => huyKhongBan(ctx, id), 'loi'); }
const HUY_MEM_LY = 'mảnh kinh mạch hợp cảnh giới';
/* dòng lý do giữ hiển thị ở mục Luôn giữ (kèm lý do cứng nếu có) */
function huyLyGiu(ctx, id, vk) { const ly = safe(() => giuChac(ctx, id, vk), '') || ''; const k = safe(() => huyKhongBan(ctx, id), ''); return k ? (ly && !/^thuộc (bộ|build)/.test(ly) ? ly + ' · ' : '') + '🚫 ' + k : ly; }
/* nút ở mỗi dòng "Luôn giữ" không phải do bạn khóa tay (💰 Bán / ⚠ Bán…); trả null nếu không có nút */
function huyNutBanGiu(cx, x, b, lai) { const id = x.id; const vk = new Set(safe(() => TT.state().meta.vatTheoKiep, null) || []);
  if (safe(() => huyKhongBan(cx, id), '')) { const n = btn('🚫', () => toast('Không bán được: ' + huyKhongBan(cx, id) + '.'), 'nut-nho'); n.title = huyKhongBan(cx, id); return n; }
  const ly = safe(() => giuChac(cx, id, vk), '') || '';
  const nhe = ly === HUY_MEM_LY;
  return btn(nhe ? '💰 Bán' : '⚠ Bán…', async () => {
    if (!nhe) { const dv = ly === 'đồ chữa thương' ? 'Đồ chữa thương: hết thì bị thương không có thuốc.' : ly === 'vật theo kiếp' ? 'Vật theo kiếp: giữ qua các kiếp, bán là mất.' : ly === 'đang canh' ? 'Bạn đang canh món này (🔭).' : 'Mod đang giữ vì: ' + (ly || 'không rõ') + '.';
      if (!(await hoiChac('Cho bán ' + x.it.ten + '?', dv + '\nBấm đồng ý thì món này vào danh sách bán (Bán nhanh và Tự Săn cũng bán nó) cho tới khi bạn bấm Giữ lại. Mod không mở khóa nào của game.'))) return; }
    CFG.ban = CFG.ban || {}; CFG.ban.cho = CFG.ban.cho || {}; CFG.ban.cho[id] = 1; if (CFG.ban.khoa) delete CFG.ban.khoa[id]; act('cho bán ' + id); toast('Đã chuyển ' + x.it.ten + ' sang danh sách bán (nhớ theo món). Bấm ↩ Giữ lại ở dòng đó để hoàn lại.'); lai(); }, 'nut-nho'); }
/* dò: __HTT_BAN() → các món đang giữ (hold) và món cho bán theo bộ lọc bán hiện tại (gọi lại đúng banLoc mà Bán nhanh / Tự Săn dùng) */
HUY_KHOI.push(() => { safe(() => { window.__HTT_BAN = () => { const cx = ctxNow(); if (!cx) return 'chưa vào kiếp'; const F = banLoc(true); const ten = (id) => safe(() => cx.content.items.get(id).ten, id);
  const hold = Object.keys(F.hold).map((id) => ten(id)); const cho = Object.keys((CFG.ban && CFG.ban.cho) || {}).map((id) => ten(id) + (F.hold[id] ? ' (vẫn giữ: ' + (safe(() => huyKhongBan(cx, id), '') || 'khóa bạn đặt') + ')' : ' (bán được)'));
  const xem = banXem(cx, F).filter((x) => x.n > 0).map((x) => ten(x.id) + '×' + x.n); const pv = safe(() => TT.game.previewBulkSell(F), null);
  return { hold, cho, xem, preview: pv && { totalQty: pv.totalQty, rows: pv.rows ? pv.rows.map((r) => (r.itemId ? ten(r.itemId) : r.ten || '?') + '×' + (r.qty || r.count)) : undefined, keys: Object.keys(pv) } }; }; }); });
