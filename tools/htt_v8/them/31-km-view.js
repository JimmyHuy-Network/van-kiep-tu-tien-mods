/* ===== 7.1.0: màn Kinh mạch của mod (port từ 5.0.3, khối v_km). Thay VIEWS.km của gốc Mèo 4.13 (gốc 4.13 không có gì mới so với bản này,
   đã so từng chuỗi). Vá 'Kinh mạch: màn của Huy' trong dung.py gọi hàm này. ===== */
let HUY_KM_CACH_XEP = null;
/* Lời nhắn / việc cần làm ngay sau khi vẽ lại mục, vì vẽ lại thì dòng chữ cũ mất theo khung cũ. */
let HUY_KM_SAU_VE = null;
function huyKhungBuildRieng(a) {
  a.append(card('Hộ Đạo Build đang quản lý kinh mạch',
    'Build mẫu, build mục tiêu, tự xếp và khóa món được điều khiển ở Hộ Đạo Build.', 'lam'),
  row(btn('Mở Hộ Đạo Build', () => { WIN.close(); BUILD_OWNER.openOwner(); }, 'nut-chinh')));
}
function huyChoSuaBuild() {
  if (BUILD_OWNER.canBuild() && BUILD_OWNER.canAuto()) return true;
  toast('Build hoặc tự săn đang do mod khác điều khiển.');
  return false;
}
function huyKmView(a, ctx, again) {
      // Kinh mạch tự xếp: thử trên BẢN SAO nhân vật bằng chính hàm tính kinh mạch của game (tinhKinhMach), không đổi gì cho tới khi bấm Áp.
      const K = C('character/kinh_mach'); const L = C('character/meridianLoadout'); const ct = ctx.content; const nv = ctx.run.nhanVat;
      if (!K.tinhKinhMach || !K.validPlacements) { a.append(card('🔒 Phần này tạm tắt', 'Bản game này đổi hàm kinh mạch, mod chưa khớp.', 'vang')); return; }
      const view = el('div'); view.className = 'htt-km'; a.append(view);
      const ban = inTrip() ? 'Đang ở trong bí cảnh' : safe(() => K.banViec(ctx), null);
      safe(boDongBo);   /* tm4-1115: nạp mục tiêu, build của bộ đang dùng */
      safe(() => huyTheoDoiHuong(ctx));
      const slots = safe(() => L.loadoutsOf(nv), []) || []; const act0 = safe(() => L.activeLoadout(nv), 0) || 0;
      const TEN_BO = CFG.kmBoRieng !== false ? [0, 1, 2].map((i) => 'Bộ ' + (i + 1) + ' · ' + MT_TEN[boHuong(i).muc]) : ['Bộ 1 · Chiến đấu', 'Bộ 2 · Bế quan, đột phá', 'Bộ 3 · tự do'];
      const tinh = (n0) => safe(() => K.tinhKinhMach(n0, ct), null);
      // ── 🧘 Bế quan: thẻ đầu mục ──
      const bq = el('div', S.card + ';border-left:5px solid ' + MUC.xanh + ';display:grid;gap:4px');
      bq.append(el('div', 'font-weight:700;' + F(14), '🧘 Bế quan'));
      const b2 = slots[1] ? safe(() => L.previewLoadout(nv, ct, 1), null) : null; let mo = '';
      if (slots.length < 2) mo = 'Chưa có bộ 2: mở thêm ở bảng Kinh mạch của game (mod không tự mở).';
      else if (act0 === 1) mo = 'Đang dùng Bộ 2 · ' + MT_TEN[boHuong(1).muc] + '. Bấm để mở Bế quan.';
      else if (!b2 || !b2.ok || !(b2.pieces || []).length) mo = 'Bộ 2 chưa xếp mảnh: chọn Mục tiêu Bế quan bên dưới → Tính → Áp (khi đang ở bộ 2).';
      else { const n2 = structuredClone(nv); n2.kinhMach.manh = b2.pieces.map((p) => ({ ...p })); const k2 = tinh(n2) || {}; const bd = k2.biDong || {};
        mo = 'Đổi sang Bộ 2 (đột phá +' + num((bd.dot_pha || 0) * 100, 1) + '%, kháng tâm ma +' + num((bd.khang_tam_ma || 0) * 100, 1) + '%, linh lực ' + num(k2.linhLuc || 0, 1) + ') rồi mở Bế quan.'; }
      { const b1 = slots.length >= 2, b2ok = act0 === 1 || !!(b2 && b2.ok && (b2.pieces || []).length);
        const st = (ok, t) => el('div', S.txt + ';color:' + (ok ? MUC.xanh : 'var(--muc)'), (ok ? '✓ ' : '○ ') + t);
        bq.append(st(b1, '① Có bộ 2' + (b1 ? '' : ' · mở thêm ở bảng Kinh mạch của game')), st(b2ok, '② Bộ 2 đã xếp' + (b2ok ? '' : ' · chọn Bế quan ở ⚙ Cách xếp rồi bấm Tự xếp')), st(false, '③ Bế quan'), el('div', S.sub, mo)); }
      const coThe = slots.length > 1 && (act0 === 1 || (b2 && b2.ok && (b2.pieces || []).length));
      const nutBQ = btn('🧘 Bế quan với bộ 2', () => { if (!huyChoSuaBuild()) return; if (ban) { toast(ban + ': xong việc rồi bấm lại.'); return; } if (act0 !== 1) { const r0 = safe(() => G().switchLoadout(1), 'x'); if (typeof r0 === 'string') { toast(r0); return; } }
        CFG.bqDung = true; CFG.bqNam = ctx.run.nam; saveCfg(); act('bế quan bộ 2'); WIN.close();
        let n = 0; const thu = () => { if (safe(() => vienSang(['Bế quan']), false) || ++n > 10) return; setTimeout(thu, 250); }; setTimeout(thu, 300); }, 'nut-chinh');
      if (!coThe) { nutBQ.disabled = true; nutBQ.style.opacity = '.5'; } nutBQ.style.minHeight = '44px'; bq.append(nutBQ);
      if (act0 === 1) bq.append(row(btn('⚔ Đổi về Bộ 1 · Chiến đấu', () => { if (!huyChoSuaBuild()) return; if (ban) { toast(ban + ': đổi sau.'); return; } const r = safe(() => G().switchLoadout(0), 'x'); CFG.bqDung = false; saveCfg(); act('đổi bộ 1'); toast(typeof r === 'string' ? r : 'Đã đổi về Bộ 1.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-phu')));
      else if (slots.length > 1) bq.append(row(btn('Chỉ đổi sang Bộ 2', () => { if (!huyChoSuaBuild()) return; if (ban) { toast(ban + ': đổi sau.'); return; } const r = safe(() => G().switchLoadout(1), 'x'); act('đổi bộ 2'); toast(typeof r === 'string' ? r : 'Đã đổi sang Bộ 2.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-nho')));
      const fBq = fold('km_bq', '🧘 Bế quan · Bộ 2', act0 === 1 ? 'Đang dùng Bộ 2 ✓' : null, (b) => b.append(bq));
      const huongNay = huyHuongBo(ctx, act0);
      const mauHien = CFG.kmMau !== false ? safe(() => mauCua(ctx), null) : null;
      const fMau = fold('km_mau', '📘 Build mẫu và hướng tu', 'Danh sách món · nguồn kiếm', (b) => {
        const x = safe(() => mauPanel(ctx, again), null); b.append(x || huyBao('loi', 'Không dựng được bảng build mẫu.'));
        b.append(fold('km_mau_tc', '⚙ Tùy chọn build mẫu', 'Bám sát mẫu ' + (CFG.kmBamMau ? 'bật' : 'tắt') + ' · theo tư chất ' + (CFG.mauTuChat !== false ? 'bật' : 'tắt'), (b2) => {
          b2.append(batTat('Build mẫu theo tư chất (linh căn, thể chất)', () => CFG.mauTuChat !== false, (v) => { CFG.mauTuChat = v; MAU_C.k = ''; MUA.combo = null; KM_TD.bk = ''; }, 'Bật (mặc định): trong các món đáng chọn của phái, mod chọn lại 2 tâm pháp, 3 chiêu, 1 hộ thân hợp nhất với màu ô kinh mạch đã thông (do linh căn và thể chất quyết định) và với thể chất (cộng uy theo hệ, kiếm cốt, thiết cốt…). Tắt: dùng mẫu chung của phái.'));
          b2.append(batTat('Dùng build mẫu theo phái', () => CFG.kmMau !== false, (v) => { CFG.kmMau = v; MAU_C.k = ''; MUA.combo = null; KM_TD.bk = ''; }, 'Bật (mặc định): lấy build mẫu của phái (từ wiki cộng đồng 0.3.2) cho cảnh giới hiện tại và kế tiếp làm định hướng. Món mẫu mua được ở tiệm tới được sẽ được xét trước khi lập build mục tiêu và có dấu 📘 ở cửa hàng; mục "📘 Build mẫu" liệt kê món mục tiêu kể cả ở bảo khố tông. Tùy chọn này không tự cộng điểm; muốn ưu tiên món mẫu khi tính build / xếp đồ thì bật riêng “Bám sát build mẫu”. Tắt: bỏ build mẫu khỏi gợi ý và tính điểm.', () => again()), batTat('Tự cập nhật build mẫu từ repo', () => CFG.mauRepo !== false, (v) => { CFG.mauRepo = v; if (v) safe(() => mauTaiRepo(true)); }, 'Bật (mặc định): mod tải build mẫu mới nhất từ repo GitHub của mod (mỗi 6 giờ, hoặc bấm Tải lại ở mục Build mẫu), nên sửa build mẫu không cần cài bản mod mới. Tải không được hoặc tệp hỏng thì dùng bản đã lưu lần trước, không có nữa thì dùng bản nhúng trong mod. Tắt: chỉ dùng bản đang có.'), batTat('Bám sát build mẫu', () => !!CFG.kmBamMau, (v) => { CFG.kmBamMau = v; if (v && CFG.kmMau === false) CFG.kmMau = true; MAU_C.k = ''; huyXoaBuild(); }, 'Tắt (mặc định): mẫu dùng để định hướng và gợi ý. Bật: khi lập build mục tiêu hoặc Tự xếp, mod ưu tiên phương án có món mẫu. Với Chiến đấu, ưu tiên áp dụng một lần cho cả lưới. Bật hoặc tắt sẽ lập lại build mục tiêu.', () => again()));
          if (CFG.kmBamMau) b2.append(hang('Mức bám build mẫu', 'Chiến đấu cộng mức ưu tiên một lần nếu cách xếp có món mẫu. Bế quan và Đột phá tính theo số món mẫu. Điểm hiển thị không gồm ưu tiên này.', (() => { const sl = el('select', 'padding:4px 8px'); for (const [v, t] of [[0.05, 'Nhẹ · 5%'], [0.15, 'Vừa · 15%'], [0.4, 'Chặt · 40%']]) { const o = el('option', null, t); o.value = String(v); if (Math.abs((CFG.kmBamMauHs || 0.15) - v) < 1e-9) o.selected = true; sl.append(o); } sl.onchange = () => { CFG.kmBamMauHs = Number(sl.value) || 0.15; huyXoaBuild(); again(); }; return sl; })()));
        })); });
      if (KM_LOI) view.append(huyBao('loi', 'Xếp kinh mạch chưa xong: ' + KM_LOI));
      /* tm4-1115 (Huy): hướng tu riêng từng bộ + đổi bộ + đếm món trong bộ */
      let fBo = null;
      { const BM = boMon(nv); const soMon = (i) => [...BM.values()].filter((l) => l.includes(i + 1)).length;
        fBo = fold('km_bo', '🗂 Bộ kinh mạch', slots.length + '/3 bộ đã mở · ' + BM.size + ' món', (b) => {
          if (ID === 'ho_dao_build') b.append(batTat('Cho phép mod tự đổi khóa món', () => CFG.khoaTuDong === true, (v) => { CFG.khoaTuDong = v; saveCfg(); safe(khoaBuild); }, 'Chỉ bật khi muốn Hộ Đạo Build tự khóa đồ theo các tùy chọn bên dưới. Tắt sẽ trả lại những khóa do chính mod này đặt.'));
          b.append(batTat('Hướng tu riêng cho từng bộ', () => CFG.kmBoRieng !== false, (v) => { const cu = huyHuongBo(ctx, act0).khoa; if (!v) (CFG.kmMauBo ||= {}).chung ??= mauChonBo(act0); CFG.kmBoRieng = v; CFG.kmBoAct = null; const moi = huyHuongBo(ctx, act0).khoa; if (cu !== moi) huySauDoiHuong(ctx, act0, cu, moi); else safe(() => { KM_TD.k = ''; KM_TD.bk = ''; }); }, 'Bật (mặc định): mỗi bộ kinh mạch của game có Mục tiêu (Chiến đấu / Bế quan / Đột phá / Du hành), hướng tu và build mục tiêu riêng. Mod nhận ra bộ đang dùng (kể cả khi bạn đổi bộ ở bảng của game) và Tự xếp, lập build, gợi ý mua đều theo hướng của bộ đó; chỉ bộ đang dùng được tự xếp. Tắt: một hướng chung cho mọi bộ như bản cũ.', () => again()));
          b.append(batTat('Tự khóa món trong các bộ', () => CFG.khoaBo !== false, (v) => { CFG.khoaBo = v; safe(khoaBuild); }, 'Bật (mặc định): món nằm trong bất kỳ bộ kinh mạch nào được khóa bằng khóa của game để không bán / nộp / ném nhầm (kể cả Nộp nhanh của game). Món rời khỏi mọi bộ thì mod mở khóa, nhưng chỉ món do mod khóa; món bạn tự khóa giữ nguyên. Bạn tự mở khóa một món thì mod không khóa lại. Đề xuất nộp / bán của mod luôn bỏ qua món trong bộ, dù bật hay tắt.', () => again()));
          /* tm4-1215 (Huy): luôn hiện đủ 3 bộ; bộ chưa mở (game: kinhMach.loadouts.length) vẫn chọn trước được hướng tu, bộ mở kế tiếp có nút mở bằng linh thạch (TT.game.unlockLoadoutSlot) */
          const soBo = Number(safe(() => L.MERIDIAN_LOADOUT_SLOTS, 0)) || 3; const daMo = Math.max(1, slots.length); const giaMo = safe(() => L.nextLoadoutCost(nv), null);
          if (CFG.kmBoRieng !== false) for (let i = 0; i < soBo; i++) { const h = boHuong(i); const dang = i === act0; const khoa = i >= daMo;
            const c = el('div', S.card + ';display:grid;gap:4px' + (dang ? ';border-left:5px solid ' + MUC.xanh : '') + (khoa ? ';opacity:.85;border-style:dashed' : ''));
            c.append(el('div', 'font-weight:700;' + F(13), 'Bộ ' + (i + 1) + (dang ? ' · đang dùng ✓' : khoa ? ' · 🔒 chưa mở khóa' : ' · đã mở') + (khoa ? '' : ' · ' + soMon(i) + ' món')));
            if (khoa) c.append(el('div', S.sub, 'Chọn trước mục tiêu và hướng tu: mở khóa xong mod dùng ngay.'));
            if (dang) c.append(el('div', S.sub, 'Mục tiêu ' + MT_TEN[h.muc] + ' · đổi ở ⚙ Cách xếp.')); else c.append(hang('Mục tiêu', null, chonNut(Object.entries(MT_TEN), (v) => boHuong(i).muc === v, (v) => { boDatMuc(i, v); again(); })));
            c.append(huyDongHuong(ctx, i));
            if (khoa && i === daMo) { const lt = (nv.linhThach || 0); c.append(row(btn('🔓 Mở khóa Bộ ' + (i + 1) + (typeof giaMo === 'number' ? ' · ' + num(giaMo) + ' linh thạch' : ''), () => { if (!huyChoSuaBuild()) return; if (ban) { toast(ban + ': mở sau.'); return; } if (typeof giaMo === 'number' && lt < giaMo) { toast('Không đủ linh thạch (cần ' + num(giaMo) + ', có ' + num(lt) + ').'); return; } if (!window.confirm('Mở khóa Bộ ' + (i + 1) + (typeof giaMo === 'number' ? ' tốn ' + num(giaMo) + ' linh thạch' : '') + '?')) return; const r = safe(() => G().unlockLoadoutSlot(), 'x'); const n2 = (safe(() => L.loadoutsOf(runNow().nhanVat), []) || []).length; act('mở bộ ' + (i + 1)); toast(n2 > i ? 'Đã mở Bộ ' + (i + 1) + ' · ' + MT_TEN[boHuong(i).muc] + '.' : 'Chưa mở được' + (typeof r === 'string' ? ': ' + r : safe(() => TT.game.state.error, '') ? ': ' + TT.game.state.error : '') + '.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-nho'))); }
            else if (khoa) c.append(el('div', S.sub, 'Mở Bộ ' + (daMo + 1) + ' trước rồi mới mở được bộ này.'));
            if (!dang && !khoa) c.append(row(btn('Đổi sang Bộ ' + (i + 1), () => { if (!huyChoSuaBuild()) return; if (ban) { toast(ban + ': đổi sau.'); return; } const r = safe(() => G().switchLoadout(i), 'x'); const e2 = typeof r === 'string' ? r : safe(() => TT.game.state.error, null); if (CFG.bqDung && i !== 1) CFG.bqDung = false; safe(boDongBo); act('đổi bộ ' + (i + 1)); toast(boAct(runNow() && runNow().nhanVat) === i ? 'Đã đổi sang Bộ ' + (i + 1) + ' · ' + MT_TEN[boHuong(i).muc] + '.' : 'Chưa đổi được' + (e2 ? ': ' + e2 : '') + '.'); CTX_RUN = null; DATA_VER++; again(); }, 'nut-nho')));
            b.append(c); }
          if (CFG.kmBoRieng === false && slots.length < soBo) b.append(el('div', S.sub, 'Mới mở ' + slots.length + '/' + soBo + ' bộ. Mở thêm ở bảng Kinh mạch của game (tốn linh thạch).')); });
      }
      // ── chỉ số hiện tại ──
      const cs = (km) => { const b = km.biDong || {}; return { 'Linh lực': km.linhLuc || 0, 'Tốc độ': b.toc_do || 0, 'Khí huyết': (b.khi_huyet || 0) * 100, 'Hộ thể': (b.ho_the || 0) * 100, 'Đột phá': (b.dot_pha || 0) * 100, 'Kháng tâm ma': (b.khang_tam_ma || 0) * 100, 'Liễm tức': b.an_tuc || 0, 'Uy lực chiêu': uyMa(MA_T, km).uy, 'Điểm nghịch': km.diemNghich || 0 }; };
      const DV = { 'Khí huyết': '%', 'Hộ thể': '%', 'Đột phá': '%', 'Kháng tâm ma': '%' };
      // ── mục tiêu, cách tính ──
      const MT = MT_TEN;   // 4.3: tách Đột phá khỏi Bế quan
      const mt = MT[CFG.kmMuc] ? CFG.kmMuc : (act0 === 1 ? 'bequan' : 'chien');
      const MA_T = safe(() => maTrang(ctx, huongNay.ta), null); const kieu = CFG.kmKieu || 'ky';
      // Nghịch (đúng code game): mỗi lượt đánh có min(40%, 4% × điểm nghịch) bị phản phệ: lượt đó không sinh linh lực, mất 5% khí huyết.
      const cheNghich = CFG.kmNghich === false ? 'cho' : (CFG.kmNghichCD || 'can');   // can: tự cân nhắc (mặc định) · tranh: luôn tránh · cho: như game
      const KHOA_MT = mt === 'dulich' ? ['Liễm tức', 'Linh lực', 'Khí huyết'] : mt === 'dotpha' ? ['Đột phá', 'Kháng tâm ma', 'Linh lực'] : mt === 'bequan' ? ['Tốc độ', 'Linh lực', 'Uy lực chiêu'] : ['Uy lực chiêu', 'Linh lực', 'Tốc độ', 'Khí huyết', 'Hộ thể'];
      const chenh = (a2, b2) => { const A1 = cs(a2 || {}), B1 = cs(b2 || {}); let k0 = null, r0 = 0; for (const k of Object.keys(B1).filter((x) => KHOA_MT.includes(x))) { const r = (B1[k] - (A1[k] || 0)) / (Math.abs(B1[k]) + 1); if (r > r0) { r0 = r; k0 = k; } } return k0 ? k0.toLowerCase() + ' ' + num(B1[k0] - (A1[k0] || 0), 1) + (DV[k0] || '') + ' (~' + Math.round(r0 * 100) + '%)' : 'nhiều sức'; };
      const maControl = huyChonMaMode(ctx, act0, again);
      const KM_OUT = el('div', 'display:grid;gap:6px'); /* 4.4.3 */
      const fCach = fold('km_tc', '⚙ Cách xếp', (kieu === 'ky' ? 'Kỹ' : 'Nhanh') + ' · tự xếp ' + (CFG.kmTuDong ? 'bật' : 'tắt'), (body) => body.append(
        hang(CFG.kmBoRieng !== false ? 'Mục tiêu (Bộ ' + (act0 + 1) + ' đang dùng)' : 'Mục tiêu', 'Chiến đấu: linh lực, uy lực chiêu, khí huyết, hộ thể (đúng cách game tự đặt mảnh), ưu tiên món hợp hướng tu của bộ. Bế quan: dồn tốc độ tu luyện trước, ô còn lại lấp món chiến đấu. Đột phá: dồn đột phá và kháng tâm ma. Du hành: ưu tiên Liễm tức, linh lực và tự vệ. Mặc định theo bộ đang dùng.' + (CFG.kmBoRieng !== false ? ' Đổi ở đây chỉ đổi cho bộ đang dùng; bộ khác chỉnh ở mục 🗂 Bộ kinh mạch.' : ''),
          chonNut(Object.entries(MT_TEN), (v) => mt === v, (v) => { boDatMuc(act0, v); again(); })),
        huyDongHuong(ctx, act0),
        ...(maControl ? [maControl] : []),
        hang('Cách tính', 'Nhanh: xếp tham lam từng mảnh, nhanh nhưng dễ bỏ lỡ cách phối hợp tốt. Kỹ: thử thay mảnh và tháo nhiều mảnh hơn nên thường tìm được cách tốt hơn; bộ giải có giới hạn thời gian và không bảo đảm tìm ra tối ưu tuyệt đối. Cả hai xét sức của toàn bộ cách xếp hợp lệ theo mục tiêu, không chọn phẩm cấp cao nhất một cách riêng lẻ.', chonNut([['nhanh', 'Nhanh'], ['ky', 'Kỹ']], (v) => kieu === v, (v) => { CFG.kmKieu = v; saveCfg(); again(); })),
        hang('Món nghịch', 'Nghịch (theo code game): mỗi lượt đánh có 4% × điểm nghịch (tối đa 40%) bị phản phệ: lượt đó không sinh linh lực, mất 5% khí huyết. Tự cân nhắc (mặc định): bỏ nghịch nếu chỉ mất ít sức (≤ 15%), còn không thì giữ và nói rõ cái giá. Luôn tránh: không bao giờ đặt món gây nghịch. Cho phép: xếp như game.',
          chonNut([['can', 'Tự cân nhắc'], ['tranh', 'Luôn tránh'], ['cho', 'Cho phép']], (v) => cheNghich === v, (v) => { CFG.kmNghich = v !== 'cho'; CFG.kmNghichCD = v === 'cho' ? 'can' : v; saveCfg(); again(); })),
        hang('Tháo tối đa bao nhiêu món cùng lúc', 'Khi thử gắn món mới (gợi ý mua) hoặc xếp lại (Tự xếp cách Kỹ, lập build), mod được tháo tối đa chừng này món đang gắn một lúc rồi lấp lại. 1 = chỉ đổi từng món. Mặc định 2. Số càng lớn càng dễ tìm cách xếp tốt hơn nhưng tính lâu hơn (mỗi lần có giới hạn thời gian nên máy yếu có thể không xét hết). Cho phép 1–4.', soO(() => thaoMax(), (v) => { CFG.kmThaoMax = Math.round(v); KM_TD.k = ''; KM_TD.bk = ''; MUA.k = ''; MUA.combo = null; }, 1, 4, 1)),

        el('div', S.sub, '☯ Đồ ma đạo: ' + ((CFG.choMa || huyHuongTaDuocDung(ctx)) && !huyChoMa(ctx) ? 'tạm không gắn (Tự Tông Vụ / Cơ Duyên bị chặn vì ma khí ở tông chính đạo; bấm chạy Tự Săn thì dùng lại)' : tongLaMa(ctx) ? 'được dùng (đang ở tông ma đạo)' : huyHuongTaDuocDung(ctx) ? 'được dùng vì bộ này theo hướng tà' + (rrTm(ctx.run).co ? '. Tông của bạn không phải ma đạo: xem nguy cơ lộ ma khí trước khi về tông' : '') : CFG.choMa ? 'được dùng' : 'không gắn')),
        batTat('Dùng đồ ma đạo (ma khí)', () => !!CFG.choMa, (v) => { CFG.choMa = v; KM_TD.k = ''; saveCfg(); }, 'Mặc định: Tắt. ' + MA_TIP),
        nhom('Tự động', 
        batTat('Tự xếp khi có cách tốt hơn', () => !!CFG.kmTuDong, (v) => { CFG.kmTuDong = v; KM_TD.k = ''; }, 'Bật (mặc định): mỗi khi túi có mảnh mới, lên cảnh giới hoặc đổi tùy chọn ở đây, mod tự tính (cách Nhanh / Kỹ, mục tiêu, món nghịch như trên) và tự áp mọi cải thiện theo điểm của mục tiêu đã chọn, kể cả cải thiện nhỏ; tính như mọi món đã đủ lực (món mới gắn cần thời gian lĩnh ngộ). Chỉ chạy lúc rảnh (không trận, không sự kiện, không bí cảnh). Có báo ở Tin và nút Hoàn tác. Tắt tùy chọn này không tắt riêng chức năng Tự lập lại build khi có đồ mới.'),
        batTat('Tự xếp tự động bám theo build mục tiêu', () => CFG.kmTuDongBamBuild !== false, (v) => { CFG.kmTuDongBamBuild = v; KM_TD.k = ''; }, 'BẬT (mặc định): khi tự xếp tự động chạy, mod giữ các món thuộc build mục tiêu mà bạn đang có. Chỉ thêm món ngoài build vào ô còn trống; món ngoài build không thay món build đã giữ chỉ vì có chỉ số cao hơn. Luật đặt mảnh trong game và lựa chọn Món nghịch vẫn được tôn trọng. TẮT: bỏ ghim build mục tiêu, mod so các tổ hợp đồ đang có theo chỉ số của mục tiêu đã chọn. Nếu “Bám sát build mẫu” còn bật thì điểm ưu tiên mẫu vẫn được tính. Build mục tiêu, gợi ý mua và khóa món vẫn được giữ. Tùy chọn này không ảnh hưởng nút ✨ Tự xếp tốt nhất.'),
        batTat('Nút Tự xếp: tự áp và tìm lại tới khi hết cách tốt hơn', () => !!CFG.kmLap, (v) => { CFG.kmLap = v; }, 'Tắt (mặc định): bấm ✨ Tự xếp tốt nhất thì mod tính 1 lần rồi chờ bạn bấm Áp dụng. Bật: mod tự áp, rồi tính lại từ cách mới, lặp tới khi không còn cách nào tốt hơn (hoặc đủ số vòng bên dưới). Mỗi vòng chỉ áp khi điểm tăng; giới hạn số vòng để tránh chạy mãi. Hoàn tác trả về cách xếp trước vòng đầu. Áp hỏng (vd túi đầy) thì trả lại và dừng.', () => again()),
        CFG.kmLap ? hang('Số vòng tối đa', 'Mỗi vòng = 1 lần tính (Nhanh / Kỹ như trên) + áp. Mặc định 8.', soO(() => Math.round(Number(CFG.kmLapMax) || 8), (v) => { CFG.kmLapMax = Math.round(v); }, 1, 30, 1)) : null),
        ...(CFG.kmTuDong && kmDangGiuTay(ctx) ? [el('div', S.sub, (kmMoc().doi ? 'Bạn vừa đổi hướng, mod chưa đổi món nào. Bấm Tự xếp để xem trước cách xếp theo hướng mới.' : 'Tự xếp đang giữ cách bạn vừa chọn.') + ' Mod chỉ xếp lại khi có món mới, lên cảnh giới hoặc đổi tùy chọn.'),
          row(btn('Cho tự xếp chạy lại', () => { KM_TD.k = ''; KM_TD.t = 0; toast('Tự xếp sẽ tính lại khi rảnh.'); scheduleCheck(); again(); }, 'nut-phu'))] : [])));
      const manualReport = safe(() => huyBuildReport(ctx), null);
      const shownCombo = huyBuildDaLuu(ctx, manualReport);
      const fBuild = fold('km_build', '🎯 Build mục tiêu', shownCombo ? (CFG.kmChot ? 'Đã chốt' : 'Đã lập') : 'Chưa lập', (body) => {
        const trangThai = el('div', S.sub); trangThai.className = 'htt-km-empty'; trangThai.setAttribute('role', 'status');
        const nutLap = btn(shownCombo ? '🔄 Lập lại build mục tiêu' : '🎯 Lập build mục tiêu', async () => {
          const pending = huyLapBuild(again);
          veTrangThai();
          try { await pending; } finally { veTrangThai(); }
        }, 'nut-nho');
        const veTrangThai = () => {
          nutLap.setAttribute('aria-disabled', String(!!MUA.manualBusy));
          trangThai.textContent = MUA.manualBusy ? 'Đang lập build mục tiêu…' : '';
        };
        veTrangThai();
        body.append(row(nutLap,
          ...(shownCombo ? [btn('Xóa build mục tiêu', () => { huyXoaBuild(true); act('xóa build mục tiêu'); toast('Đã xóa build mục tiêu của bộ này. Mod chỉ lập lại khi có món mới, đổi mục tiêu hoặc bạn bấm Lập.'); again(); }, 'nut-phu')] : [])),
        trangThai,
        huyDongHuong(ctx, act0, 'Lập cho hướng'),
        ...(manualReport?.reason ? [el('div', S.sub, manualReport.reason)] : []),
        fold('km_build_dk', 'Điều kiện vận hành và mô phỏng', null, (b) => b.append(huyDkBox(ctx, huyDuongCuaBo(ctx), null, true), kmMoiBox())),
        ...(shownCombo ? [
          fold('km_build_mon', 'Món mục tiêu và nguồn kiếm', null, (b) => b.append(huyBangDaLuu(ctx, shownCombo))),
          fold('km_build_bang', 'So sánh chỉ số build mục tiêu', 'Mô phỏng khi có đủ món', (b) => {
            const cmp = huyKmSoBuildDaLuu(ctx, shownCombo);
            const model = kmMay(ctx);
            const goal = cmp && huyXemMucTieu(ctx, model, shownCombo.plan.plan, cmp);
            if (goal) b.append(goal);
            b.append(huyKmTruocSau(cmp?.before, cmp?.now, cmp?.units,
              'Giả định đã có đủ món của build. ' + huyKmGhiChuSo(cmp), cmp?.full),
              ...huyKmKinhLoDong(ctx, cmp).map(text => el('div', S.sub, text)));
          }),
        ] : []),
        fold('km_build_tc', 'Tùy chọn build mục tiêu', null, (b) => b.append(
        batTat('Giữ chốt build mục tiêu', () => !!CFG.kmChot, (v) => { CFG.kmChot = v; MUA.combo = null; KM_TD.bk = ''; }, 'Tắt (mặc định): build tự lập lại khi có build mới có điểm cao hơn, lên đại cảnh giới, đổi mục tiêu hoặc khi món còn thiếu hết nguồn. Bật: build đứng yên, mod chỉ cập nhật thông tin (món đã có ✓, nơi bán, giá, đường đi, thứ tự Mua①②…, khóa món). Món hết nguồn chỉ ghi "không còn tiệm nào tới kịp", không bị thay. Muốn đổi build thì tự bấm "Lập lại build mục tiêu". Việc tự xếp có ghim build hay tối ưu mọi món do tùy chọn "Tự xếp tự động bám theo build mục tiêu" quyết định.'),
        batTat('Tự lập lại build khi có đồ mới', () => !!CFG.kmBuildTuDong, (v) => { CFG.kmBuildTuDong = v; KM_TD.bk = ''; KM_TD.k = ''; }, 'Bật (mặc định): khi túi có món kinh mạch mới (nhặt, mua, nhận thưởng), lên cảnh giới hoặc đổi tùy chọn ở đây, mod tự lập lại build mục tiêu từ đồ đang có + món còn thiếu + hàng ở các cửa hàng đã mở, không cần bấm "Lập lại build". Build cũ được thay khi phương án mới có điểm cao hơn (lên đại cảnh giới / đổi mục tiêu thì lập mới). Tính năng này chạy độc lập, kể cả khi đã tắt tự xếp. Chỉ chạy lúc rảnh, mỗi lần tối đa ~5 giây.'),
        batTat('Tự khóa món trong build mục tiêu', () => CFG.khoaBuild !== false, (v) => { CFG.khoaBuild = v; safe(khoaBuild); }, 'Bật (mặc định): món thuộc build mục tiêu mà bạn đang có sẽ được khóa bằng khóa của game (biểu tượng khóa), nên không bị bán / nộp nhầm, kể cả nút Nộp nhanh của game. Món rời build thì mod mở khóa lại, nhưng chỉ những món do mod khóa; món bạn tự khóa giữ nguyên. Bạn tự mở khóa một món thì mod không khóa lại món đó. Tắt: mở khóa mọi món mod đã khóa.' + (CFG.khoaMod && CFG.khoaMod.ids && CFG.khoaMod.ids.length ? ' Đang khóa ' + CFG.khoaMod.ids.length + ' món.' : '') + (CFG.khoaMod && CFG.khoaMod.loi ? ' (Lỗi: ' + CFG.khoaMod.loi + ')' : '')),
        batTat('Tự khóa cả món build mẫu', () => CFG.khoaMau !== false, (v) => { CFG.khoaMau = v; saveCfg(); safe(khoaBuild); }, 'Bật (mặc định, cần bật Tự khóa món trong build mục tiêu): món build mẫu của cảnh giới hiện tại mà bạn đang có cũng được khóa. Món bạn tự mở khóa thì mod không khóa lại; món bạn tự khóa thì mod không mở.'),
        hang('Ngưỡng đáng mua (% mỗi 100 CH)', 'Bước mua nào tăng ít hơn mức này trên mỗi 100 CH / linh thạch thì ghi "dưới ngưỡng đáng mua". 0 = không xét.', soO(() => CFG.kmNguongMua || 0, (v) => { CFG.kmNguongMua = v; if (MUA.combo && MUA.combo.ds) for (const x of MUA.combo.ds) if (!x.co) x.khongDang = v > 0 && x.gia > 0 && (gopMon(x) * 100) / x.gia * 100 < v; safe(vdQuet); }, 0, 100, 0.1)),
        nhom('Tiệm chưa mở (dự đoán)', 
        batTat('Tính cả hàng tiệm chưa mở (dự đoán)', () => CFG.kmDuDoan !== false, (v) => { CFG.kmDuDoan = v; KE.k = ''; MUA.combo = null; KM_TD.bk = ''; }, 'Bật (mặc định): game bày hàng mỗi tiệm theo công thức cố định (kiếp, nơi, tiệm, năm), nên mod tính trước được kệ của các tiệm ở những nơi bạn đã đi qua và đưa món kinh mạch ở đó vào build mục tiêu, ghi "dự đoán năm X". Chỉ đúng trong năm đó; giá là ước; món cần Chân truyền / cấp bậc chỉ biết khi vào tiệm. Không gồm Tàng Kinh Các tông môn.' + (KE.loi ? ' (Lỗi: ' + KE.loi + ')' : '')),

        hang('Dự đoán: chỉ tiệm đi tới trong (năm)', '0 (mặc định) = chỉ tính tiệm đến kịp trước khi sang năm mới (kệ đổi mỗi năm, đến muộn hàng đã khác). Nhập số năm (vd 0.3) để chỉ tính tiệm gần hơn nữa. Tiệm bị chặn đường thì luôn bỏ.', soO(() => Number(CFG.kmDuDoanXa) || 0, (v) => { CFG.kmDuDoanXa = v; MUA.combo = null; KM_TD.bk = ''; }, 0, 1, 0.05))),
        el('div', S.sub, MUA.tt ? 'Cửa hàng lần gần nhất: đọc được ' + MUA.tt.o + ' ô, nhận ra ' + MUA.tt.nhan + ', ' + MUA.tt.mon + ' món kinh mạch chưa có, đã tính ' + MUA.tt.xong + ' · ' + MUA.tt.tot + ' món đáng lấy' + (MUA.tt.mo ? ' · ' + MUA.tt.mo + ' ô trùng hình nhiều món, bỏ qua' : '') + '.' : 'Chưa mở cửa hàng nào kể từ lúc tải game.'),
        (MUA.bo && MUA.bo.length) ? fold('km_muabo', '🛒 Món ở cửa hàng không được gợi ý (' + MUA.bo.length + ')', 'Phẩm cao trước · kèm lý do', (b2) => { for (const x of [...MUA.bo].sort((p2, q2) => q2.pc - p2.pc).slice(0, 25)) b2.append(el('div', S.sub, '• ' + x.ten + ': ' + x.ly)); }) : el('div', 'display:none'))));
      });
      /* tm4-1230 (Huy): bảng chỉ số cả 3 bộ, 3 cột cạnh nhau (gọn cho điện thoại). Bộ đang dùng = kinhMach.manh, bộ khác = mảnh đã lưu của bộ đó; tính bằng hàm game trên bản sao, lĩnh ngộ thật. */
      const bang3 = () => { const w = el('div', 'display:grid;gap:4px;margin-top:6px'); w.append(el('div', 'font-weight:700;' + F(13), '🗂 Chỉ số 3 bộ kinh mạch'));
        const soBo = Number(safe(() => L.MERIDIAN_LOADOUT_SLOTS, 0)) || 3; const daMo = Math.max(1, slots.length); const KQ3 = [];
        for (let i = 0; i < soBo; i++) { if (i >= daMo) { KQ3.push(null); continue; } const n3 = structuredClone(nv); if (i !== act0) n3.kinhMach.manh = ((slots[i] && (slots[i].pieces || slots[i].manh)) || []).filter((p) => p && (nv.tuiDo || {})[p.item] > 0).map((p) => ({ ...p }));
          const k3 = tinh(n3); KQ3.push(k3 ? { cs: cs(k3), so: n3.kinhMach.manh.length } : { cs: {}, so: n3.kinhMach.manh.length }); }
        const t = el('div', 'display:grid;grid-template-columns:minmax(0,1.3fr) repeat(' + soBo + ',minmax(0,1fr));gap:2px 6px;align-items:baseline;' + F(12));
        t.append(el('span', S.sub, ''));
        for (let i = 0; i < soBo; i++) t.append(el('span', 'text-align:right;font-weight:700;' + (i === act0 ? 'color:' + MUC.xanh : ''), 'Bộ ' + (i + 1) + (i === act0 ? ' ✓' : KQ3[i] ? '' : ' 🔒')));
        t.append(el('span', S.sub, 'Mục tiêu'));
        for (let i = 0; i < soBo; i++) t.append(el('span', S.sub + ';text-align:right', CFG.kmBoRieng !== false ? MT_TEN[boHuong(i).muc] : '·'));
        t.append(el('span', S.sub, 'Hướng tu'));
        for (let i = 0; i < soBo; i++) t.append(el('span', S.sub + ';text-align:right', huyHuongBo(ctx, i).ten || '·'));
        t.append(el('span', S.sub, 'Số mảnh'));
        for (let i = 0; i < soBo; i++) t.append(el('span', 'text-align:right', KQ3[i] ? String(KQ3[i].so) : '–'));
        const keys = Object.keys(cs({})); for (const k of keys) { const vals = KQ3.map((x) => x ? (x.cs[k] || 0) : null); if (vals.every((v) => !v)) continue;
          const tot = /nghịch/i.test(k) ? Math.min(...vals.filter((v) => v !== null)) : Math.max(...vals.filter((v) => v !== null)); const khac = new Set(vals.filter((v) => v !== null).map((v) => Math.round(v * 10))).size > 1;
          t.append(el('span', null, k)); for (const v of vals) t.append(el('span', 'text-align:right' + (v !== null && khac && Math.abs(v - tot) < 0.05 ? ';font-weight:700;color:' + MUC.xanh : ''), v === null ? '–' : num(v, 1) + (DV[k] || ''))); }
        w.append(t, el('div', S.sub, 'Xanh đậm = bộ cao nhất hàng đó (điểm nghịch: thấp nhất). Bộ khác tính theo mảnh đã lưu lúc rời bộ đó, món đã mất không tính.')); return w; };
      const fBang = fold('km_bang', '📊 Chỉ số trước / sau', 'Bảng so sánh đầy đủ', (body) => {
        body.append(KM_OUT);
        if (slots.length > 1 || CFG.kmBoRieng !== false) {
          const showBoards = (box) => { const stats = safe(bang3, null); if (stats) box.append(stats); };
          if (ID === 'ho_dao_build') body.append(fold('km_bang_bo', 'So sánh các bộ', '', showBoards));
          else showBoards(body);
        }
      });
      const oKin = (km) => (km.manh || []).reduce((x, m) => x + (m && m.thong && Array.isArray(m.o) ? m.o.length : 0), 0);   // số ô đã lấp bằng mảnh thông
      const out = KM_OUT; /* 4.4.3: tạo trước khi vẽ mục "Chỉ số trước / sau" */
      const moc = tinh(nv); const cu = cs(moc || {});
      const tongQuan = el('div', S.card); tongQuan.setAttribute('data-htt-km-overview', '');
      const dau = el('div'); dau.className = 'htt-km-overview-head';
      dau.append(el('strong', S.h, 'Đang dùng: ' + (CFG.kmBoRieng !== false ? 'Bộ ' + (act0 + 1) : TEN_BO[act0] || 'Bộ ' + (act0 + 1))), el('span', S.sub, 'Mục tiêu: ' + MT[mt]));
      const soChinh = el('dl'); soChinh.className = 'htt-km-stats';
      for (const k of KHOA_MT.slice(0, 3)) {
        const cell = el('div');
        const laTocDo = k === 'Tốc độ';
        cell.append(el('dt', S.sub, laTocDo ? 'Tu luyện' : k), el('dd', '', num(cu[k] * (laTocDo ? 100 : 1), 1) + (laTocDo ? '%' : DV[k] || '')));
        soChinh.append(cell);
      }
      tongQuan.append(dau, huyDongHuong(ctx, act0), soChinh);
      view.append(tongQuan);
      const veBang = (sau) => { const t = el('div', 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 6px;' + F(13));
        for (const k of Object.keys(cu)) { const x = cu[k], y = sau ? sau[k] : null; if (!x && !y) continue; const d = y === null ? 0 : y - x;
          t.append(el('span', null, k), el('span', 'text-align:right', num(x, 1) + (DV[k] || '')), el('span', 'text-align:right;font-weight:700;color:' + (y === null ? 'var(--muc-nhat)' : d > 0.05 ? MUC.xanh : d < -0.05 ? MUC.do : 'var(--muc-nhat)'), y === null ? '' : '→ ' + num(y, 1) + (DV[k] || ''))); }
        return t; };
      const KM_CU = 'Bộ, lưới, túi, khóa hoặc tùy chọn đã đổi nên bỏ kết quả cũ. Bấm Tự xếp để tính lại.';
      const say = el('div', S.sub); say.className = 'htt-km-empty'; say.setAttribute('role', 'status'); const veLai = (sau) => { HUY_KM_SAU_VE = sau; KM_GIU.k = ''; CTX_RUN = null; again(); }; const tom = el('div', 'display:grid;gap:4px'); tom.className = 'htt-km-empty'; tom.setAttribute('data-htt-km-best-result', ''); let KQ = null;
      // 4.2: kết quả tự xếp giữ lại khi mod vẽ lại mục (game đổi dữ liệu), đến khi kinh mạch thật đổi
      const kmKhoa = safe(() => kmDauXem(ctx), '');
      if (KM_GIU.k && KM_GIU.k === kmKhoa && KM_GIU.tom) { tom.replaceChildren(...KM_GIU.tom.childNodes); out.replaceChildren(...KM_GIU.out.childNodes); KQ = KM_GIU.KQ; KM_GIU.tom = tom; KM_GIU.out = out; }
      else { KM_GIU.k = ''; out.append(veBang(null)); }
      // Giải: chạy thuật toán (Nhanh / Kỹ) trên bản sao. tranhX = true: không đặt món làm phát sinh điểm nghịch.
      const M = kmMay(ctx);
      const goalNow = huyXemMucTieu(ctx, M);
      if (goalNow) tongQuan.append(goalNow);
      const giai = M.giai;   /* tm3: bộ giải chung với Tự xếp kinh mạch tự động */
      let tiepTuc = false;
      const runBtn = btn('✨ Tự xếp tốt nhất', async () => {
        CTX_RUN = null;
        if (ban) { say.textContent = ban + (document.querySelector('.ui-trade') ? ': đang mở tiệm, ra khỏi tiệm rồi bấm lại.' : ': chờ rảnh rồi tính.'); return; }
        if (KM_TD.dang) { say.textContent = 'Mod đang tính kinh mạch. Chờ vài giây rồi bấm lại.'; return; }
        const bangPhim = runBtn.matches(':focus-visible');
        runBtn.disabled = true; mauNhanh.disabled = true; tom.replaceChildren(); act('tính kinh mạch ' + mt + ' ' + kieu + ' ' + cheNghich);
        if (kmDauXem(ctxNow()) !== kmKhoa && !tiepTuc) { runBtn.disabled = false; mauNhanh.disabled = !coMau; veLai({ chay: true }); return; }   /* khung đang mở là của trạng thái cũ: vẽ lại rồi tính trên trạng thái mới */
        const tien = (pha) => (t) => { say.textContent = 'Đang tính' + pha + '… ' + t + ' (không đổi gì trong game)'; };
        let R; let giuNghich = null; let C0; let dauXem = '';
        KM_TD.dang = true;   /* tự xếp và lập build ngầm không chen vào lúc đang tính */
        try {
          if (CFG.kmLap) { await lapXep(); return; }   /* tm4-1145 (Huy): tự áp rồi tìm lại tới khi không còn cách tốt hơn */
          dauXem = kmKhoa; C0 = await M.chon(tien);
          CTX_RUN = null; if (kmDauXem(ctxNow()) !== dauXem) C0 = null;
        } catch (e) { note(e); say.textContent = 'Không tính được, thử lại.'; return; }
        finally { KM_TD.dang = false; runBtn.disabled = false; mauNhanh.disabled = !coMau; if (bangPhim && document.activeElement === document.body) runBtn.focus({ preventScroll: true }); }
        if (!C0) { veLai({ bao: KM_CU }); return; }
        R = C0.R; giuNghich = C0.giuNghich;
        const { plan, sau, moi, boNghich } = R; const tranhR = C0.tranhR;
        const hetNghich = C0.hetNghich;
        const tot = C0.tot;
        if (!tot && R.giu && !giuNghich) { out.replaceChildren(veBang(null)); runBtn.disabled = false; say.textContent = '✓ Chưa tìm được cách xếp tốt hơn.'; return; }
        if (!tot && giuNghich) { out.replaceChildren(veBang(null)); runBtn.disabled = false; tom.append(el('div', S.card + ';border-left:5px solid #c58a1a;display:grid;gap:4px'));
          tom.firstChild.append(el('div', 'font-weight:700;' + F(14), '✓ Cách đang xếp vẫn tốt nhất'), el('div', S.txt + ';color:#8a5a00', '⚠ Đang có ' + giuNghich.n + ' điểm nghịch: mỗi lượt đánh ' + Math.round(Math.min(0.4, 0.04 * giuNghich.n) * 100) + '% bị phản phệ (lượt đó không sinh linh lực, mất 5% khí huyết). Bỏ nghịch thì mất ' + giuNghich.mat + ', nên Mèo giữ nguyên. Muốn bỏ hẳn: ⚙ Cách xếp → Luôn tránh.'));
          say.textContent = ''; return; }
        const so = tot ? huyKmSoLuoi(ctx, M, plan) : null; const A0 = so ? so.before : cs(moc || {}), B0 = so ? so.now : A0; const ds = [];   /* số thật ngay sau khi gắn; số khi đủ lực ghi ở cột riêng */ for (const k of Object.keys(A0)) { if (/nghịch/i.test(k)) continue; const d = (B0[k] || 0) - (A0[k] || 0); if (Math.abs(d) >= 0.05) ds.push([k, d]); }
        ds.sort((x, y) => ((y[1] > 0) - (x[1] > 0)) || (Math.abs(y[1]) / (Math.abs(A0[y[0]]) + 1) - Math.abs(x[1]) / (Math.abs(A0[x[0]]) + 1)));   // tăng trước, giảm sau
        const oThem = oKin(sau || {}) - oKin(moc || {});
        KQ = { bo: TEN_BO[act0] || 'Bộ ' + (act0 + 1), ds: ds.slice(0, 3).map(([k, d]) => k.toLowerCase() + ' ' + (d > 0 ? '+' : '') + num(d, 1) + (DV[k] || '')), nghich: tranhR ? boNghich.size : 0, het: hetNghich };
        say.textContent = tot ? '' : 'Chưa tìm được cách xếp tốt hơn theo mục tiêu này.';
        out.replaceChildren(veBang(tot ? B0 : null));
        if (!tot) return;
        const the = el('div', S.card + ';border-left:4px solid ' + MUC.xanh); tom.append(the);
        const chiTiet = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:4px');
        const tieuDe = el('strong', '', 'Xem trước · ' + plan.length + ' mảnh');
        tieuDe.setAttribute('data-htt-km-preview-title', '');
        the.append(tieuDe,
          el('div', S.sub, '✨ ' + (KQ.ds.join(' · ') || 'giữ chỉ số') + (KQ.nghich ? ' · loại ' + KQ.nghich + ' món nghịch' : '') + (hetNghich ? ' · hết nghịch' : '') + (!M.combat && oThem > 0 ? ' · kín thêm ' + oThem + ' ô' : '')));
        const goal = huyXemMucTieu(ctx, M, plan, so);
        if (goal) the.append(goal);
        if (M.combat) the.append(...huyKmKinhLoDong(ctx, so).map(text => el('div', S.sub, text)));
        if (mt === 'dotpha') {
          const truoc = huyDpTomBuild(ctx, nv.kinhMach.manh), sau = huyDpTomBuild(ctx, plan);
          chiTiet.append(el('div', S.sub, 'Điều kiện đột phá · trước: ' + truoc + ' · sau khi xếp: ' + sau + '.'));
        }
        if (C0.gainCore) chiTiet.append(el('div', S.sub, 'Ưu tiên mở thêm điều kiện vận hành của hướng đã chọn.'));
        if (C0.boMa.length) {
          the.append(el('div', S.sub + ';color:#b8322a', '🚫 Tháo ' + C0.boMa.length + ' món ma đạo'));
          chiTiet.append(el('div', S.txt + ';color:#b8322a;font-weight:700', '🚫 Tháo đồ ma đạo: ' + C0.boMa.map((id) => itemName(ctx, id)).join(', ') + ' (mang ma khí về sơn môn dễ bị trục xuất).'));
        }
        const nS = sau?.diemNghich || 0;
        if (nS > 0) {
          the.append(el('div', S.sub + ';color:#8a5a00', '⚠ Còn ' + nS + ' điểm nghịch'));
          chiTiet.append(el('div', S.txt + ';color:#8a5a00', 'Mỗi lượt đánh ' + Math.round(Math.min(0.4, 0.04 * nS) * 100) + '% bị phản phệ (lượt đó không sinh linh lực, mất 5% khí huyết)' + (giuNghich ? '. Mod giữ lại vì bỏ nghịch thì mất ' + giuNghich.mat + '. Muốn bỏ hẳn: ⚙ Cách xếp → Luôn tránh.' : '.')));
        }
        if (plan.some((p) => moi.has(p.item))) chiTiet.append(el('div', S.sub, 'Mod chọn cách mạnh nhất khi mọi món đã đủ lực. Món gắn lần đầu chỉ có 50% lực nên lúc mới gắn có thể yếu hơn cách đang dùng.'));
        { const cu = new Set(nv.kinhMach.manh.map((p) => p.item)); const them = plan.filter((p) => !cu.has(p.item)); const thao = [...cu].filter((id) => !plan.some((p) => p.item === id));   // 4.2: chỉ hiện món đổi, có ảnh
          const hangMon = (lab, ids, mau) => { if (!ids.length) return; const r = el('div', 'display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center'); r.append(el('span', 'font-weight:700;color:' + mau + ';' + F(12.5), lab));
            for (const id of ids) { const m = el('span', 'display:inline-flex;align-items:center;gap:3px;' + F(12.5)); const ic = safe(() => icon(id, 20), null); if (ic) m.append(ic); m.append(document.createTextNode(itemName(ctx, id) + (moi.has(id) ? ' (mới)' : ''))); r.append(m); } out.append(r); };
          hangMon('＋ Gắn:', them.map((p) => p.item), '#2f7a3f'); hangMon('− Tháo:', thao, '#b8322a'); if (!them.length && !thao.length) out.append(el('div', S.sub, 'Chỉ xoay / dời vị trí ' + plan.length + ' mảnh.')); }
        const traFocus = () => the.closest('[data-htt-km-actions]')?.querySelector('[data-htt-km-run-best]')?.focus({ preventScroll: true });
        const nut = el('div');
        nut.className = 'htt-km-action-pair';
        nut.append(btn('✓ Áp dụng', () => { CTX_RUN = null; if (KM_TD.dang) { toast('Mod đang tính kinh mạch, thử lại sau vài giây.'); return; } traFocus(); if (kmDauXem(ctxNow()) !== dauXem) { veLai({ bao: KM_CU }); return; } KM_GIU.k = ''; apDung(plan, { tin: 'Xếp xong ' + KQ.bo + (KQ.ds.length ? ' · ' + KQ.ds.join(', ') : '') + (KQ.nghich ? ' · loại ' + KQ.nghich + ' món nghịch' : '') }); }, 'nut-chinh'), btn('Hủy', () => { traFocus(); KM_GIU.k = ''; KM_GIU.tom.replaceChildren(); KM_GIU.out.replaceChildren(veBang(null)); }, 'nut-phu'));
        the.append(nut,
          fold('km_xem_bang', 'Chỉ số trước / sau', null, (b) => b.append(huyKmTruocSau(so?.before, so?.now, DV, huyKmGhiChuSo(so), so?.full))),
          ...(chiTiet.childNodes.length ? [fold('km_xem_mon', 'Ghi chú và mô phỏng', null, (b) => b.append(chiTiet))] : []));
        Object.assign(KM_GIU, { k: kmKhoa, tom, out, KQ }); if (!tom.isConnected) again();
      }, 'nut-chinh');
      /* Áp một cách xếp do người chơi bấm (Tự xếp, theo mẫu, hoàn tác). Hỏng thì trả lại như cũ và giữ nguyên bản hoàn tác. Xong thì tự xếp đứng yên tới khi có món mới / đổi tùy chọn. */
      const apDung = (plan, { theoMau = false, diDuong = false, hoanTac = false, tin = '' } = {}) => { const b2 = safe(() => K.banViec(ctxNow()), null); if (b2) { toast(b2 + ': áp sau.'); return false; }
        const cuList = runNow().nhanVat.kinhMach.manh.map((p) => ({ ...p }));
        const e0 = kmApDung(plan, { phucHoi: hoanTac, diDuong }); if (typeof e0 === 'string' || (e0 && e0.loi)) { const lo = typeof e0 === 'string' ? e0 : e0.loi + ' mảnh không gắn được' + (KM_LOI ? ' (' + KM_LOI + ')' : ''); safe(() => kmApDung(cuList, { phucHoi: true })); KM_LOI = 'áp cách xếp mới hỏng: ' + lo + '. Đã trả lại như cũ.'; toast('⚠ ' + KM_LOI); act(KM_LOI); again(); return false; }   /* tm3-2000: hỏng thì hoàn tác, không ghi 'Xếp xong' */
        if (hoanTac) { delete CFG.kmHoanTac[boAct(runNow().nhanVat)]; saveCfg(); } else kmGhiHoanTac(cuList);
        act(hoanTac ? 'hoàn tác kinh mạch' : 'áp kinh mạch'); CTX_RUN = null; DATA_VER++; kmGhiMocTuDong(ctxNow());
        const t = tin || (hoanTac ? 'Đã hoàn tác về cách xếp trước.' : theoMau ? 'Đã xếp theo mẫu.' : 'Xếp xong.');
        toast('✓ ' + t); safe(() => feed('🧘 ' + t)); again(); return true; };
      /* tm4-1145 (Huy): Tự xếp lặp: tính → áp → tính lại từ cách mới, tới khi không còn cải thiện theo điểm (tối đa CFG.kmLapMax vòng, mặc định 8).
         Hoàn tác (CFG.kmHoanTac của bộ này) trả về cách xếp TRƯỚC vòng đầu. Áp hỏng ở vòng nào thì trả về cách trước vòng đó và dừng. */
      const lapXep = async () => { const cu0 = runNow().nhanVat.kinhMach.manh.map((p) => ({ ...p })); const boDau = boAct(runNow().nhanVat), kiepDau = mauKiep(); const maxV = Math.max(1, Math.min(30, Math.round(Number(CFG.kmLapMax) || 8))); let v = 0, d0 = null, dN = null, ly = '';
        const tien = (t) => (x) => { say.textContent = 'Vòng ' + (v + 1) + '/' + maxV + t + '… ' + x; };
        try { while (v < maxV) { const c = ctxNow(); if (!c) { ly = 'mất dữ liệu game'; break; } const b2 = safe(() => K.banViec(c), null); if (b2 || inTrip()) { ly = (b2 || 'đang ở bí cảnh') + ', dừng'; break; }
            if (mauKiep() !== kiepDau || boAct(c.run.nhanVat) !== boDau) { ly = 'bộ kinh mạch hoặc kiếp đã đổi, dừng'; break; }
            const M2 = kmMay(c); if (!M2) { ly = 'không tính được'; break; } if (d0 === null) d0 = M2.diemThat(M2.moc); const dau2 = kmDauXem(c);
            const C2 = await M2.chon(tien); const R2 = C2.R; CTX_RUN = null;
            if (kmDauXem(ctxNow()) !== dau2) { ly = 'bộ, túi, khóa hoặc tùy chọn đã đổi trong lúc tính, dừng'; break; }
            const ich = C2.gainCore || C2.boMa.length > 0 || C2.hetNghich || M2.honHan(R2.sau, M2.moc);
            if (!C2.tot || !ich) { ly = v ? 'không còn cách xếp nào tốt hơn' : 'cách đang xếp đã tốt nhất'; break; }
            const truoc = c.run.nhanVat.kinhMach.manh.map((p) => ({ ...p })); const e0 = kmApDung(R2.plan);
            if (typeof e0 === 'string' || (e0 && e0.loi)) { safe(() => kmApDung(truoc, { phucHoi: true })); ly = 'vòng ' + (v + 1) + ' áp hỏng (' + (typeof e0 === 'string' ? e0 : e0.loi + ' mảnh' + (KM_LOI ? ', ' + KM_LOI : '')) + '), đã trả về cách trước vòng đó'; break; }
            v++; CTX_RUN = null; DATA_VER++; const c3 = ctxNow(); dN = safe(() => { const M3 = kmMay(c3); return M3.diemThat(M3.moc); }, dN);
            await new Promise((r) => setTimeout(r, 50)); }
          if (v >= maxV) ly = 'đủ ' + maxV + ' vòng (tăng số vòng ở ⚙ Cách xếp nếu muốn tìm tiếp)';
        } catch (e) { note(e); ly = 'lỗi: ' + (e.message || e); }
        KM_GIU.k = '';
        if (v > 0) { if (mauKiep() === kiepDau && boAct(runNow().nhanVat) === boDau) { kmGhiHoanTac(cu0); kmGhiMocTuDong(ctxNow()); } const pc = d0 && dN !== null ? Math.round((dN - d0) / Math.max(1, Math.abs(d0)) * 1000) / 10 : null;
          const tin = 'Tự xếp lặp ' + v + ' vòng' + (pc !== null ? ' · ' + (pc >= 0 ? '+' : '') + pc + '% (tính như đủ lực)' : '') + ' · ' + ly; act(tin); toast('✓ ' + tin); safe(() => feed('🧘 ' + tin + ' (Hoàn tác ở mục Kinh mạch trả về trước vòng 1)')); again(); }
        else say.textContent = '✓ ' + ly.charAt(0).toUpperCase() + ly.slice(1) + '.'; };
      runBtn.setAttribute('data-htt-km-run-best', '');
      const keyCachXep = JSON.stringify([mauKiep(), act0]);
      let cachXep = HUY_KM_CACH_XEP?.key === keyCachXep ? HUY_KM_CACH_XEP.mode : 'tot';
      const modes = el('select', 'width:100%;min-height:44px');
      modes.setAttribute('aria-label', 'Chế độ Tự xếp');
      for (const [value, text] of [['tot', 'Tốt nhất từ đồ đang có'], ['mau', 'Theo build mẫu']]) {
        const option = el('option', '', text);
        option.value = value;
        modes.append(option);
      }
      modes.value = cachXep;
      const xepBox = el('div'); xepBox.setAttribute('data-htt-km-actions', '');
      const modeWrap = el('div'); modeWrap.className = 'htt-km-flow';
      let templatePanel = null;
      const coMau = !!mauHien && mauHien.gd === nv.canhGioi && mauCoUngVien(mauHien);
      const mauNhanh = btn('Xếp theo mẫu', () => {
        modes.value = 'mau';
        modes.onchange();
        if (cachXep !== 'mau') return;
        const nut = templatePanel?.querySelector('button:not(:disabled)');
        (nut || modes).focus({ preventScroll: true });
        nut?.click();
      }, 'nut-phu');
      mauNhanh.disabled = !coMau;
      if (!coMau) mauNhanh.title = 'Chưa có build mẫu ở cảnh giới hiện tại của bộ đang dùng.';
      const nutNhanh = el('div'); nutNhanh.className = 'htt-km-action-pair'; nutNhanh.append(runBtn, mauNhanh);
      function veCachXep() {
        if (cachXep === 'tot') {
          templatePanel = null;
          modeWrap.replaceChildren(
            ...(CFG.kmLap ? [el('div', S.sub, 'Tự xếp lặp đang bật: chế độ này sẽ tự áp. Tắt trong Cách xếp để xem trước.')] : []),
            nutNhanh, say, tom);
          return;
        }
        const live = ctxNow(), active = live?.run?.nhanVat;
        const template = CFG.kmMau !== false && live && active && boAct(active) === act0
          ? safe(() => mauCua(live, act0), null) : null;
        templatePanel = template ? mauBangXep(template, active.canhGioi, apDung) : null;
        const loaiMau = template && huyMauO(template, template.muc, template.gd)?.de && huyMauLoaiChon(template, () => { doiLoaiMau(); again(); });
        modeWrap.replaceChildren(...(loaiMau ? [loaiMau] : []), templatePanel || el('div', S.sub, CFG.kmMau === false ? 'Build mẫu đang tắt. Bật lại trong 📘 Build mẫu → Tùy chọn build mẫu.' : 'Bộ này chưa có hướng tu nên chưa có build mẫu. Bấm Đổi hướng ở trên để chọn.'));
      }
      modes.onchange = () => {
        if (runBtn.disabled || templatePanel?.getAttribute('aria-busy') === 'true') {
          modes.value = cachXep;
          return;
        }
        cachXep = modes.value;
        HUY_KM_CACH_XEP = {key:keyCachXep, mode:cachXep};
        // Bỏ bản xem trước cũ khi đổi chế độ, không dùng nút Áp dụng từ phương án trước.
        KM_GIU.k = '';
        mauBoGiu();
        tom.replaceChildren();
        say.textContent = '';
        out.replaceChildren(veBang(null));
        veCachXep();
      };
      veCachXep();
      if (HUY_KM_SAU_VE) { const v = HUY_KM_SAU_VE; HUY_KM_SAU_VE = null; if (v.bao) say.textContent = v.bao; if (v.chay && cachXep === 'tot') { tiepTuc = true; setTimeout(() => runBtn.click(), 0); } }
      xepBox.append(modes, modeWrap);
      view.append(xepBox);
      if (kmBanHoanTac()) xepBox.append(row(btn('↶ Hoàn tác lần xếp trước', () => {
        const luoi = kmBanHoanTac();
        if (!luoi) { toast('Bộ hoặc cách xếp đã đổi, không còn hoàn tác được từ đây.'); again(); return; }
        modes.focus({ preventScroll: true });
        KM_GIU.k = '';
        mauBoGiu();
        apDung(luoi, { hoanTac: true });
      }, 'nut-phu')));
      // Chỉ hiện khi có ma khí để che: đang là tà tu, hướng tà hoặc lưới có món tà.
      const lo = safe(() => huyMaKhi(ctx), null);
      const fDi = mt !== 'dulich' && lo && (lo.ma > 0 || huongNay.ta) ? fold('km_di', '🌑 Đi đường: che ma khí', lo.lo ? 'Còn lộ ' + num(lo.lo) + ' điểm ma khí' : 'Đã che kín', (b) => b.append(huyDiDuongBox(ctx, act0, apDung))) : null;
      if (ID === 'ho_dao_build') view.insertBefore(fBang, xepBox);
      view.append(fBo, fCach, fMau, fBuild, ...(ID === 'ho_dao_build' ? [] : [fBang]), fBq);
      if (ID === 'ho_dao_build' && M) {
        safe(() => huyMonNenKiem(view, ctx, { K, ct, nv, mt, MT, diem: M.diemThat, tinh, cs, DV, moc, ban, tranh: cheNghich === 'tranh' }));
      }
      if (fDi) view.append(fDi);
      safe(() => { const tt = huyThuanThuc(ctx); if (tt) view.append(tt); });
      safe(() => { const fk = huyKhoaFold(ctx, again); if (fk) view.append(fk); });
      view.append(giaiThich('Mod chỉ dùng mảnh đang có (túi + đang gắn), trừ món bản mệnh. “Tốt nhất” là cách có điểm cao nhất bộ giải tìm được trong giới hạn thời gian, theo mục tiêu và các tùy chọn bám / nghịch / ma đạo; không phải cam kết tối ưu toán học toàn cục. Một món phẩm cấp cao có thể bị bỏ nếu không lắp thông, không hợp hình ô, hoặc cách phối hợp khác cho tổng điểm cao hơn. Tính trên bản sao, bấm Áp mới đổi, đổi bằng đúng nút tháo / gắn mảnh của game.'));
    }

/* 7.2.2 (test 7.2.0 / 7.2.1: bấm Lập lại build ngoài cửa hàng → xóa build rồi kẹt "Chưa lập" vì không có hàng để ghép).
   Giờ tính build mới NGAY (hàng tiệm đang mở nếu có, không thì cửa hàng đã thấy + dự đoán), chỉ thay khi lập được; không lập được thì giữ build cũ và báo lý do. */
const huyBuildKey = ctx => JSON.stringify([boAct(ctx.run.nhanVat), muaKhoa(ctx)]);
function huyBuildReport(ctx) {
  const r = MUA.manualBuild;
  return r && ctx && r.plan === CFG.kmBuild && r.key === huyBuildKey(ctx) ? r : null;
}

async function huyLapBuild(again) {
  if (!BUILD_OWNER.canBuild()) return;
  const ownership = BUILD_OWNER.stamp();
  if (KM_TD.dang || MUA.dang || MUA.comboDang || MUA.manualBusy) {
    toast('🎯 Mod đang tính kinh mạch, đợi vài giây rồi bấm lại.');
    return;
  }
  const ctx = ctxNow();
  if (!ctx) return;
  const old = CFG.kmBuild;
  const key = huyBuildKey(ctx), dau = huyBuildDau(ctx.run.nhanVat);
  const sv = document.querySelector('.ui-trade') && MUA.sv || { offers: [], wallet: 0, currency: 'cong_hien' };
  act('lập lại build');
  toast('🎯 Đang lập lại build mục tiêu (thường 5–12 giây)…');
  KM_TD.dang = MUA.manualBusy = true;
  let result;
  try { result = await muaCombo(ctx, sv, true); }
  catch (error) { note(error); }
  finally { KM_TD.dang = MUA.manualBusy = false; KM_TD.t = Date.now(); }
  const now = ctxNow();
  if (BUILD_OWNER.stamp() !== ownership || !now || huyBuildKey(now) !== key || huyBuildDau(now.run.nhanVat) !== dau || CFG.kmBuild !== old) {
    toast('🎯 Đã bỏ kết quả vì bộ kinh mạch hoặc trạng thái đã đổi.');
    return;
  }
  if (result?.plan && result.ds.length) {
    CFG.kmBuild = result.plan;
    huyBuildXoaDat(now, null);
    MUA.manualBuild = { plan: result.plan, key, combo: result };
    MUA.combo = { ...result, key: comboKhoa(), seed: seedKey(), cg: now.run.nhanVat.canhGioi || 0 };
    KM_TD.bk = kmKhoaTuLap(now);   /* vừa lập tay xong thì không tự lập lại ngay; cách xếp đang giữ cũng không bị đổi vì đây là danh sách cần kiếm */
    saveCfg();
    toast('🎯 Đã lập build mục tiêu mới: ' + result.plan.mua.map(id => itemName(now, id)).join(', '));
  } else {
    const reason = result?.ly || 'Không tính được danh sách, hãy thử lại.';
    MUA.manualBuild = { plan: old, key, combo: null, reason };
    MUA.combo = null;
    toast('🎯 Chưa lập được build mới: ' + reason + (old ? ' · Giữ build cũ.' : ''));
  }
  DATA_VER++;
  safe(again);
}

/* 7.2.2 (Huy: "1 dòng nhỏ báo trạng thái thuần thục của các item"). Chỉ đọc, theo đúng hàm game (character/kinh_mach):
   masteryOf (chưa có = 1 = đủ lực), masteryTier (Sơ khuy / Nhập môn / Tiểu thành / Đại thành), isPerfectMastery (đủ lực + gắn ≥ 500 năm = Viên mãn ×1,1),
   namLinhNgo(món, ngộ tính) = số năm từ 0 tới đủ lực; mỗi năm đang gắn tăng 1/namLinhNgo. Ngộ tính = effectiveStat(nv, 'ngo_tinh'). Chạm dòng để xem từng món. */
function huyNgoTinh(nv, ct) { for (const m of Object.keys(TT.core || {})) { const f = safe(() => TT.core[m].effectiveStat, null); if (typeof f === 'function') { const v = safe(() => Number(f(nv, 'ngo_tinh', ct)), NaN); if (Number.isFinite(v)) return v; } } return null; }
function huyThuanThuc(ctx) { const K = C('character/kinh_mach'); if (!K || typeof K.masteryOf !== 'function') return null; const nv = ctx.run.nhanVat; const ct = ctx.content;
  const ids = [...new Set((nv.kinhMach.manh || []).map((q) => q.item))]; if (!ids.length) return null; const ngo = huyNgoTinh(nv, ct); const worn = nv.kinhMach.wornYears || {};
  const L = ids.map((id) => { const it = ct.items.get(id); const m = Math.min(1, Number(safe(() => K.masteryOf(nv, id), 1)) || 0); const vm = !!safe(() => K.isPerfectMastery(nv, id), false);
    const tier = safe(() => K.masteryTier(m), '') || ''; const nam = it ? Number(safe(() => K.namLinhNgo(it, ngo || 0), 0)) || 0 : 0; const con = m < 1 && nam > 0 ? (1 - m) * nam : 0;
    return { id, ten: (it && it.ten) || id, m, vm, tier, con, vmCon: m >= 1 && !vm ? Math.max(0, 500 - (Number(worn[id]) || 0)) : 0 }; });
  const dang = L.filter((x) => x.m < 1).sort((p, q) => q.con - p.con); const du = L.length - dang.length; const nVm = L.filter((x) => x.vm).length;
  const nam = (y) => (y < 10 ? num(y, 1) : num(Math.round(y))) + ' năm';
  const tom = du + '/' + L.length + ' món đủ lực' + (dang.length ? ' · ' + dang.length + ' đang lĩnh ngộ, lâu nhất còn ~' + nam(dang[0].con) : '') + (nVm ? ' · ' + nVm + ' Viên mãn' : '');
  return fold('km_thuan_thuc', '🌱 Thuần thục', tom, (b) => {
    const ds = [...dang, ...L.filter((x) => x.m >= 1).sort((p, q) => (p.vm - q.vm) || (p.vmCon - q.vmCon))];
    for (const x of ds) b.append(el('div', S.sub, x.ten + ' · ' + (x.m < 1 ? x.tier + ' ' + Math.floor(x.m * 100) + '% · lực ' + Math.round((0.5 + 0.5 * x.m) * 100) + '% · còn ~' + nam(x.con) + ' tới đủ lực' : x.vm ? 'Viên mãn (×1,1)' : 'đủ lực · Viên mãn sau ~' + nam(x.vmCon) + ' đang gắn')));
    b.append(el('div', S.sub, 'Chỉ tăng khi món đang gắn kinh mạch' + (ngo === null ? ' · chưa đọc được ngộ tính, số năm có thể dài hơn thật' : ' · đã tính ngộ tính ' + num(ngo, 1)) + '.'));
  });
}

/* 7.2.5 (Huy: "món bị loại khỏi xếp kinh mạch sao vẫn khóa"; dò trong game: 4 món gỡ ra đều còn trong bộ 2 đã lưu, 3 món thuộc build mục tiêu).
   Liệt kê món đang khóa kèm lý do mod giữ khóa, theo đúng các nguồn của khoaBuild: bộ đang dùng / bộ khác, build mục tiêu, build bộ khác, build mẫu. Chỉ đọc. */
function huyKhoaLy(ctx) { const nv = ctx.run.nhanVat; const sk = seedKey(); const act = safe(() => boAct(nv), 0) || 0; const KMk = CFG.khoaMod && CFG.khoaMod.seed === sk ? CFG.khoaMod : { ids: [] }; const mod = new Set(KMk.ids || []);
  const bo = safe(() => boMon(nv), new Map()) || new Map(); const B = CFG.kmBuild; const bd = new Set(B && B.seed === sk ? [...(B.plan || []).map((q) => q.item), ...(B.mua || [])] : []); const bdG = new Set(safe(() => buildIdsGiu(), []) || []);
  const mau = new Set(); if (CFG.khoaMau !== false) for (const M of safe(() => mauMoiBo(ctx), []) || []) for (const id of mauIdsGiu(M, true)) mau.add(id);
  return (nv.lockedItems || []).map((id) => { const ly = []; const l = bo.get(id) || [];
    if (l.includes(act + 1)) ly.push('đang gắn bộ ' + (act + 1)); const khac = l.filter((i) => i !== act + 1); if (khac.length) ly.push('nằm trong bộ ' + khac.join(', ') + ' đã lưu' + (CFG.khoaBo === false ? ' (Tự khóa món trong các bộ đang tắt, không tính)' : ''));
    if (bd.has(id)) ly.push('thuộc build mục tiêu'); else if (bdG.has(id)) ly.push('thuộc build của bộ khác'); if (mau.has(id)) ly.push('build mẫu cảnh giới này');
    return { id, ten: itemName(ctx, id), mod: mod.has(id), ly }; }); }
function huyKhoaFold(ctx, again) { const L = safe(() => huyKhoaLy(ctx), null); if (!L || !L.length) return null; const nMod = L.filter((x) => x.mod).length; const ngoaiKm = L.filter((x) => x.mod && !x.ly.some((y) => /^đang gắn/.test(y)));
  return fold('km_khoa', '🔒 Món đang khóa (' + L.length + ')', nMod + ' món mod tự khóa' + (ngoaiKm.length ? ' · ' + ngoaiKm.length + ' món không gắn mà vẫn giữ khóa' : ''), (b) => {
    b.append(el('div', S.sub, 'Mod chỉ mở khóa món do chính mod khóa, khi món không còn lý do khóa: không gắn ở bộ đang dùng, không nằm trong bộ đã lưu, không thuộc build mục tiêu / build mẫu. Công tắc ở 🗂 Bộ kinh mạch và 🎯 Build mục tiêu. Bấm vào một món đang khóa trong game cũng thấy lý do. Bạn tự mở khóa một món thì mod nhớ và không khóa lại.'));
    for (const x of L.sort((p, q) => (q.mod - p.mod) || p.ten.localeCompare(q.ten, 'vi'))) b.append(el('div', S.sub + ';padding:2px 0;border-top:1px solid var(--vien-hud,#cbbd9f)', x.ten + ' · ' + (x.mod ? (x.ly.length ? x.ly.join('; ') : 'mod khóa, sẽ mở ở lần quét tới') : 'game hoặc bạn khóa (mod không đụng)' + (x.ly.length ? ' · ' + x.ly.join('; ') : '')))); }); }
/* 7.2.10 (Huy): bấm vào một món đang khóa (thẻ món của game: túi, kinh mạch, kho) → hiện lý do khóa ngay dưới nút Mở khóa.
   Nút khóa của game: button[aria-pressed="true"] chữ "Mở khóa" (RQe). Món nhận theo tên: leo dần các khung cha tới khi gặp tên một món đang khóa (lấy tên dài nhất). */
function huyKhoaNhan() {
  // Chỉ nhận nút của từng món; “Mở khóa hết” thuộc tiêu đề kinh mạch.
  const nut = [...document.querySelectorAll('button[aria-pressed="true"]')].filter((b) =>
    (b.getAttribute('aria-label') || b.textContent || '').trim() === 'Mở khóa' &&
    !b.closest('.htt-root,.htt-win,[data-htt-skip]') &&
    b.closest('.hud-hanh-dong,[role="dialog"],.bnv-the-noi,.bnv-vat-modal'));
  const cu = [...document.querySelectorAll('[data-htt-khoaly]')]; if (!nut.length) { for (const e of cu) e.remove(); return; }
  const ctx = ctxNow(); if (!ctx || !ctx.run || !ctx.run.nhanVat) return; const L = safe(() => huyKhoaLy(ctx), []) || []; if (!L.length) return;
  const ten = L.map((x) => ({ x, t: norm(x.ten) })).filter((y) => y.t.length > 1).sort((a, b) => b.t.length - a.t.length); const giu = new Set();
  for (const b of nut) { let x = null; let p = b.parentElement; for (let i = 0; p && i < 8 && !x; i++, p = p.parentElement) { const tx = norm(p.textContent || ''); if (tx.length > 4000) break; const f = ten.find((y) => tx.includes(y.t)); if (f) x = f.x; }
    if (!x) continue; const t = x.mod ? '🔒 Hộ đạo khóa vì: ' + (x.ly.length ? x.ly.join('; ') : 'không còn lý do, sẽ mở ở lần quét tới') + '. Món nào hết lý do thì mod tự mở.' : '🔒 Bạn hoặc game khóa món này, Hộ đạo không đụng' + (x.ly.length ? ' (món cũng đang: ' + x.ly.join('; ') + ')' : '') + '.';
    const neo = b.closest('.hud-hanh-dong') || b.parentElement; let d = neo.nextElementSibling && neo.nextElementSibling.hasAttribute('data-htt-khoaly') ? neo.nextElementSibling : null;
    if (!d) { d = document.createElement('div'); d.setAttribute('data-htt-khoaly', '1'); d.style.cssText = 'flex:1 1 100%;width:100%;box-sizing:border-box;margin:4px 0;padding:4px 8px;border-radius:6px;border:1px solid #7a6a4a;color:#5b4a2a;background:rgba(255,248,230,.9);font-size:12.5px;line-height:1.4;white-space:normal'; neo.after(d); }
    if (d.textContent !== t) d.textContent = t; giu.add(d); }
  for (const e of cu) if (!giu.has(e)) e.remove(); }
BUILD_OWNER.every('lock-label', 700, () => safe(huyKhoaNhan));

function huyXemMucTieu(ctx, model, plan = null, so = null) {
  const box = el('div', 'display:grid;gap:3px');
  if (model.mt === 'dulich') {
    box.setAttribute('data-htt-liem-tuc', '');
    box.append(...huyLiemXem(ctx, plan).map(line => el('div', S.sub, line)));
    const K = model.K, nv = ctx.run.nhanVat;
    if (!plan && ![...Object.keys(nv.tuiDo || {}).filter(id => nv.tuiDo[id] > 0),
      ...nv.kinhMach.manh.map(p => p.item)].some(id => {
      const it = ctx.content.items.get(id);
      return it?.bi_dong?.an_tuc > 0 && K.laManh(it) && !model.camMa(id) &&
        (K.canhGioiDungManh(it) ?? 0) <= nv.canhGioi;
    })) box.append(el('div', S.sub, 'Chưa có món Liễm tức dùng được ở cảnh giới này.'));
    return box;
  }
  if (model.mt !== 'chien' || !huyMaDung(ctx, model.act0)) return null;
  box.setAttribute('data-htt-ma-preview', '');
  const current = so?.combatBefore?.ma ?? model.combat?.(model.tinh(ctx.run.nhanVat))?.ma;
  const mode = HUY_MA_MODE[model.maMode];
  box.append(el('div', S.sub, 'Ma niệm · ' + mode + ' · đang dùng · ' + huyMaDoan(current)));
  if (plan) {
    const now = huyMaDoan(so?.combatNow?.ma), full = huyMaDoan(so?.combatFull?.ma);
    box.append(el('div', S.sub, 'Vừa gắn · ' + now));
    if (full !== now) box.append(el('div', S.sub, 'Đủ lực · ' + full));
  }
  return box;
}
