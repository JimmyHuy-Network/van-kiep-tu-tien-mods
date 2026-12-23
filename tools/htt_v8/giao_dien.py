"""Vá giao diện V8 (dung.py nạp sau các vá chức năng). Hàm dùng chung nằm ở them/05-giao-dien.js."""

VA = [
    # ── Danh sách mục: gộp ba mục làm cùng việc, giữ khóa nhóm để cấu hình cũ còn dùng được ──
    ('giao diện: Chép tình trạng nằm trong Nhân vật',
     "{ k: 'nv', ten: 'Nhân vật', ic: 'i_nv', v: 'tq', secs: ['tq_khien', 'tq_cg', 'tq_tp', 'tq_cs', 'tq_an'], help: 'tq' },\n{ k: 'cp', ten: 'Chép tình trạng', ic: 'x_list', v: 'cpv', whole: true },",
     "{ k: 'nv', ten: 'Nhân vật', ic: 'i_nv', parts: [['tq', ['tq_khien', 'tq_cg', 'tq_tp', 'tq_cs', 'tq_an']], ['cpk', null, null, null, true]], help: 'tq' },", 1),
    ('giao diện: Canh đồ nằm trong Tìm',
     "{ k: 'tk', ten: 'Tìm', ic: 'i_tra', v: 'timc', whole: true },\n{ k: 'canh', ten: 'Canh đồ', ic: 'i_canh', v: 'do', sec: '_main', help: 'do' },",
     "{ k: 'tk', ten: 'Tìm và canh', ic: 'i_tra', v: 'canhk', whole: true, help: 'do' },", 1),
    ('giao diện: Bảo vệ mắt nằm trong Cài đặt', "{ k: 'mat', ten: 'Bảo vệ mắt', ic: 'i_kinh', v: 'mat', whole: true },\n", "", 1),
    ('giao diện: khung Bảo vệ mắt', "nhom('Giao diện',\nfold('gt_gd',",
     "nhom('Giao diện',\nfold('gt_mat', '👓 Bảo vệ mắt', 'Chế độ đêm · lọc ánh sáng xanh', (body) => VIEWS.mat(body)),\nfold('gt_gd',", 1),
    ('giao diện: mục cũ của thẻ cũ', "do: ['tim', 'canh'], ct: ['tim', 'ct'], dh: ['tim', 'canh']", "do: ['tim', 'tk'], ct: ['tim', 'ct'], dh: ['tim', 'tk']", 1),
    # khóa cũ phải còn tới lúc mở để biết cần mở khung nào
    ('giao diện: giữ mục cũ tới lúc mở', "const ik = CFG.sub['g_' + g.k]; if (ik && !g.items.some((i) => i.k === ik)) delete CFG.sub['g_' + g.k]; }",
     "const ik = CFG.sub['g_' + g.k]; if (ik && !g.items.some((i) => i.k === ik) && !huyMucDoi()[g.k + '/' + ik]) delete CFG.sub['g_' + g.k]; }", 1),
    ('giao diện: mở mục cũ thì tới mục mới', "const showGroup = (gk, fromUser) => {\n", "const showGroup = (gk, fromUser) => {\ngk = huyNhomMoi(gk);\n", 1),
    ('giao diện: tin trỏ mục cũ được tính đã xem', "if (!x.seen && x.open && x.open[0] === gk && x.open[1] === ik) {", "if (!x.seen && x.open && huyMucMoi(...x.open).slice(0, 2).join('/') === gk + '/' + ik) {", 1),
    ('giao diện: chấm báo ở mục mới', "if (x.open) { s0.add(x.open[0]); s0.add(x.open[0] + '/' + x.open[1]); }", "if (x.open) { const [g, k] = huyMucMoi(...x.open); s0.add(g); s0.add(g + '/' + k); }", 1),
    ('giao diện: tên mục trong nút của tin', "bs.push(btn('Mở ' + ((GROUPS.find((g) => g.k === x.open[0])?.items || []).find((i) => i.k === x.open[1])?.ten || 'mục')",
     "bs.push(btn('Mở ' + ((GROUPS.find((g) => g.k === huyMucMoi(...x.open)[0])?.items || []).find((i) => i.k === huyMucMoi(...x.open)[1])?.ten || 'mục')", 1),
    # Cài đặt có cả bảo vệ mắt nên phải mở được khi chưa vào kiếp
    ('giao diện: Cài đặt mở được khi chưa vào kiếp', "if (!ctx && !['gt', 'gd', 'uh', 'mat'].includes(it.v)) { box.append(card(null, 'Hãy vào kiếp chơi rồi mở lại. Mod tự nhận kiếp mới, file save vừa nạp hay trang vừa tải lại.')); return; }",
     "if (!ctx && !['gt', 'gd', 'uh', 'mat'].includes(it.v || it.k)) { box.append(huyBao('trong', 'Hãy vào kiếp chơi rồi mở lại. Mod tự nhận kiếp mới, file save vừa nạp hay trang vừa tải lại.')); return; }", 1),

    # ── Khung chung ──
    ('giao diện: section dùng khung chung',
     "const wrap = el('div', S.card + ';padding:0;gap:0');\nconst head = el('button', 'display:flex;gap:8px;align-items:center;width:100%;padding:8px 10px;",
     "return huyKhung({ key, title, sub, build, defOpen, ic });\nconst wrap = el('div', S.card + ';padding:0;gap:0');\nconst head = el('button', 'display:flex;gap:8px;align-items:center;width:100%;padding:8px 10px;", 1),
    ('giao diện: fold dùng khung chung', "const fold = (key, title, sub, build, muc) => { const w =", "const fold = (key, title, sub, build, muc) => huyKhung({ key: 'f_' + key, title, sub, build, muc });\nconst foldGoc = (key, title, sub, build, muc) => { const w =", 1),
    ('giao diện: nút giải thích nằm trong hàng đầu mục',
     "else if (HELP[it.help || it.v]) { const hb = helpBtn(HELP[it.help || it.v]); hb.style.cssText += ';position:absolute;right:2px;top:-2px'; const hw = el('div', 'position:relative;height:0'); hw.append(hb); box.append(hw); }",
     "else box.append(huyDauMuc(it, HELP[it.help || it.v]));", 1),
    ('giao diện: bỏ câu phụ trùng dòng đầu mục', "if (it1.sub) box.append(el('div', S.sub, it1.sub)); try", "try", 1),
    ('giao diện: thẻ chỉ thu gọn khi thật dài', "if (t.scrollHeight <= lh * 3.5) return;", "if (t.scrollHeight <= lh * 5.5) return;", 1),
    ('giao diện: nút Xem thêm của thẻ', "'all:unset;cursor:pointer;justify-self:start;padding:2px 0;color:var(--muc-nhat);' + F(12)); nut.type = 'button';", "'all:unset;cursor:pointer;justify-self:start;padding:2px 0;color:var(--muc);' + F(12)); nut.type = 'button'; nut.className = 'htt-them';", 1),
    ('giao diện: hàng nhiều lựa chọn', "r.append(t); if (ctrl) r.append(ctrl); return r; };\nconst nhomT", "r.append(t); if (ctrl) r.append(ctrl); return huyHangCot(r, ctrl); };\nconst nhomT", 1),
    ('giao diện: CSS chung', "document.head.append(st);\nsetTimeout(() => safe(() => chuanChuBat()), 0);", "st.textContent += huyCss();\ndocument.head.append(st);\nsetTimeout(() => safe(() => chuanChuBat()), 0);", 1),
    ('giao diện: thêm biểu tượng', "+ '</defs></svg>';", "+ huyInk() + '</defs></svg>';", 1),
    ('giao diện: thay emoji còn sót', "const EDOT = {", "Object.assign(EMO, huyEmo());\nconst EDOT = {", 1),
    ('giao diện: dấu có và không', "'⚪': '#cfc4aa' };", "'⚪': '#cfc4aa' };\nconst ECHU = { '✅': ['✓', '#2c6b3a'], '❌': ['✕', '#a8321c'] };", 1),
    ('giao diện: tìm dấu có và không', "[...Object.keys(EMO), ...Object.keys(EDOT)]", "[...Object.keys(EMO), ...Object.keys(EDOT), ...Object.keys(ECHU)]", 1),
    ('giao diện: vẽ dấu có và không', "s2.style.background = EDOT[k]; f.append(s2); }", "s2.style.background = EDOT[k]; f.append(s2); }\nelse if (ECHU[k]) f.append(el('span', 'font-weight:700;color:' + ECHU[k][1], ECHU[k][0]));", 1),
    ('giao diện: biểu tượng ở thanh tiêu đề', "head.append(zo, x);", "head.children[1].classList.add('htt-ten-mod'); head.append(zo, x); safe(() => inkWatch(head));", 1),
    ('giao diện: màu chữ đủ tương phản', "const MUC = { xanh: '#3d8a4a', vang: '#c9a032', do: '#c4472c', tim: '#6a1b7a', lam: '#4a6f8a' };", "const MUC = { xanh: '#2c6b3a', vang: '#80590a', do: '#a8321c', tim: '#6a1b7a', lam: '#3b5f7c' };", 1),
    ('giao diện: màu mức hiểm', "const MUC_MAU = { an_toan: '#3d8a4a', ngang_suc: '#c9a032', hiem: '#c4472c', tu_dia: '#6a1b7a' };", "const MUC_MAU = { an_toan: '#2c6b3a', ngang_suc: '#80590a', hiem: '#a8321c', tu_dia: '#6a1b7a' };", 1),
    ('giao diện: màu chữ của hệ', "const HE_MAU = { kim: '#c9a227', moc: '#2f7a3a', thuy: '#3a7bd5', hoa: '#c0392b', tho: '#a9772f', loi: '#8a4fc0', bang: '#4aa3c7', phong: '#2f8f6b', am: '#6a5a8a', duong: '#d08a2a' };",
     "const HE_MAU = { kim: '#7a5c06', moc: '#2c6b3a', thuy: '#2459a8', hoa: '#a8321c', tho: '#7f5518', loi: '#7a3fb0', bang: '#1d6a88', phong: '#1c6b50', am: '#5d4e7c', duong: '#8a5510' };", 1),

    ('giao diện: màu tên cảnh giới', "const REALM_MAU = ['#6d6154', '#3f7d3a',", "const REALM_MAU = ['#6d6154', '#2f6b2b',", 1),
    ('giao diện: cảnh giới chưa tới vẫn đọc được', "col(d, REALM_NGAN[i], qua || toi ? m : '#a99b86')", "col(d, REALM_NGAN[i], qua || toi ? m : 'var(--muc-nhat)')", 1),
    ('giao diện: đỉnh cảnh giới vẫn đọc được', "'Chí Tôn', dinh ? '#b07d16' : '#a99b86')", "'Chí Tôn', dinh ? '#80590a' : 'var(--muc-nhat)')", 1),
    ('giao diện: lý do việc nên làm', "(() => { const x = el('div', S.sub + ';display:-webkit-box;", "(() => { const x = el('div', S.txt + ';display:-webkit-box;", 1),

    # ── Bàn phím và focus ──
    ('giao diện: thanh mục', "pin.append(itemsBar);", "itemsBar.className = 'htt-muc-thanh'; itemsBar.setAttribute('role', 'group'); itemsBar.setAttribute('aria-label', 'Mục trong nhóm'); huyPhimThanh(itemsBar); pin.append(itemsBar);", 1),
    ('giao diện: phím ở thanh nhóm', "nav.setAttribute('aria-label', 'Nhóm chức năng');", "nav.setAttribute('aria-label', 'Nhóm chức năng'); huyPhimThanh(nav);", 1),
    ('giao diện: mục đang mở', "for (const c of itemsBar.children) { const on = c.dataset.k === it.k; c.style.color", "for (const c of itemsBar.children) { const on = c.dataset.k === it.k; c.setAttribute('aria-current', on ? 'page' : 'false'); c.style.color", 1),
    ('giao diện: giữ focus khi vẽ lại', "area.replaceChildren(entry.box);\nif (sb)", "const giuF = huyNhoFocus(area);\narea.replaceChildren(entry.box);\nhuyTraFocus(area, giuF);\nif (sb)", 1),
    ('Kinh mạch: giữ vị trí đã lưu qua lần dựng đầu',
     "const showItem = (g, it, keep) => {",
     "const showItem = (g, it, keep, viTriDaLuu) => {", 1),
    ('Kinh mạch: chưa cuộn khi mục còn đang dựng',
     "if (sb) sb.scrollTop = CFG.cuon[key] || 0;\nconst hen = ++DUNG.n; requestAnimationFrame(() => setTimeout(() => { if (hen !== DUNG.n || CFG.nhom !== g.k || CFG.sub['g_' + g.k] !== it.k) return; showItem(g, it, true); }, 0));",
     """// Khung tạm có thể quá ngắn để cuộn tới vị trí đã lưu.
const viTriKinhMach = key === 'tl/km' && CFG.kmHuy !== false ? (CFG.cuon[key] || 0) : undefined;
if (sb && viTriKinhMach === undefined) sb.scrollTop = CFG.cuon[key] || 0;
const hen = ++DUNG.n; requestAnimationFrame(() => setTimeout(() => { if (hen !== DUNG.n || CFG.nhom !== g.k || CFG.sub['g_' + g.k] !== it.k) return; showItem(g, it, true, viTriKinhMach); }, 0));""", 1),
    ('Kinh mạch: khôi phục vị trí sau khi gắn nội dung',
     "if (sb) sb.scrollTop = keep ? top : (CFG.cuon[key] || 0);",
     """const khungCuon = sb || (viTriDaLuu === undefined ? null : sbox());
if (khungCuon) khungCuon.scrollTop = viTriDaLuu ?? (keep ? top : (CFG.cuon[key] || 0));""", 1),
    ('giao diện: tới khung cần mở', "if (it.k !== 'hop') notiSeenAt(g.k, it.k);\n};\nconst showGroup", "if (it.k !== 'hop') notiSeenAt(g.k, it.k);\nhuyToiKhung(area); HUY_KHUNG_TOI = '';\n};\nconst showGroup", 1),
    ('giao diện: phím khi focus trong cửa sổ', "if (!WIN.el || e.ctrlKey || e.metaKey || e.altKey || !safe(() => WIN.el.matches(':hover'), false)) return;\nconst t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return; const k = e.key.toLowerCase();",
     "if (!WIN.el || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); const chuot = safe(() => WIN.el.matches(':hover'), false); const trong = huyFocusTrong();\nif (!chuot && !(trong && k === 'escape')) return;\nconst t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;", 1),
    ('giao diện: Esc trả focus về nút nổi', "if (k === 'escape') { e.preventDefault(); e.stopPropagation(); WIN.close(); return; }", "if (k === 'escape') { e.preventDefault(); e.stopPropagation(); if (TIP) { hideTip(); return; } if (trong) huyDongBangPhim(); else WIN.close(); return; }", 1),
    ('giao diện: mở bằng phím thì focus vào cửa sổ', "act('phím tắt'); safe(() => WIN.toggle());", "act('phím tắt'); safe(() => WIN.toggle()); if (WIN.el) WIN.el.focus({ preventScroll: true });", 1),
    ('giao diện: nút nổi bấm được bằng phím, không nhận click nối đuôi pointerup',
     "b.addEventListener('pointerup', up);",
     """// Pointerup xử lý chạm/chuột và kéo. Một click tương thích có thể thiếu pointerType
// và có detail = 0, nên không dùng riêng detail để nhận bàn phím.
let nutVuaTha = -Infinity;
b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') nutVuaTha = -Infinity; });
b.addEventListener('click', (e) => {
  if (e.detail || e.pointerType || e.sourceCapabilities?.firesTouchEvents || performance.now() - nutVuaTha < 500) return;
  WIN.toggle(); if (WIN.el) WIN.el.focus({ preventScroll: true });
});
b.className = 'htt-fab';
b.addEventListener('pointerup', () => {
  if (!st) return;
  // Đo sau khi vẽ khung: máy chậm vẫn phải bỏ được click theo sau thao tác chạm.
  try { up(); } finally { nutVuaTha = performance.now(); }
});""", 1),
    ('giao diện: tên cửa sổ', "box.className = 'htt-win';\nconst place", "box.className = 'htt-win'; box.tabIndex = -1; box.style.outline = 'none'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', NAME);\nconst place", 1),

    # ── Nhân vật, Tìm và canh ──
    ('giao diện: màn Canh đồ gộp', "timc() { /* ô Tìm chung được gắn ở showItem (giữ 1 ô qua các lần vẽ lại) */ },",
     "timc() { /* ô Tìm chung được gắn ở showItem (giữ 1 ô qua các lần vẽ lại) */ },\ncanhk: huyKhungCanh,\ncpk(a, ctx, again) { a.append(section('tl_cp', '📋 Chép tình trạng cho Claude', (b) => VIEWS.cpv(b, ctx, again), false, 'Chép chỉ số, đồ và kinh mạch để dán vào chat')); },", 1),
    ('giao diện: lời khi chưa canh', "'Chưa canh món nào · vào mục 🔍 Tìm, chạm ☆ ở món muốn canh. Mèo báo trước kỳ đấu giá ' + HORIZON + ' năm, báo khi quái / sự kiện mang món xuất hiện 🐾'), row(btn('🔍 Sang mục Tìm', () => { for (const l of [...LIVE]) safe(() => l.open && l.open('tim', 'tk')); }, 'nut-nho'))); return; }",
     "'Chưa canh món nào. Tìm món ở ô phía trên rồi chạm ☆. Mod báo trước kỳ đấu giá ' + HORIZON + ' năm và báo khi quái hay sự kiện mang món đó xuất hiện.')); return; }", 1),
    ('giao diện: bỏ tiêu đề trùng ở Đang canh', "a.append(el('div', S.h, 'Đang canh (' + CFG.watch.length + ')'));\nconst prog", "const prog", 1),
    ('giao diện: chạm sao thì danh sách canh đổi ngay', "slice(0, 20); saveCfg(); AUC.sig = '';", "slice(0, 20); saveCfg(); AUC.sig = ''; safe(() => HUY_CANH_VE && HUY_CANH_VE());", 1),
    ('giao diện: sao canh món', "'Đang canh (Canh đồ)'", "'Đang canh'", 1),

    # ── Tự săn: nút chạy và trạng thái lên đầu, mọi tùy chọn vào Cài đặt săn ──
    ('giao diện: Tự săn gom Hành tẩu', "{ const H1 = CFG.san.ht = CFG.san.ht || {};", "let hanhTau = null;\n{ const H1 = CFG.san.ht = CFG.san.ht || {};", 1),
    ('giao diện: Tự săn gom chip Hành tẩu', "b.append(chip); }\n{ const one", "hanhTau = chip; }\n{ const one", 1),
    ('giao diện: Tự săn gom tùy chọn', "b.append(banDongSan());\nb.append(fold('td_cdg', '⚙ Cài đặt săn', 'Phạm vi · đan · dừng khi', (cd) => { cd.append(\n",
     "b.append(fold('td_cdg', '⚙ Cài đặt săn', huySanTom(), (cd) => { cd.append(hanhTau, banDongSan(),\n", 1),

    # ── Luân hồi: chọn nhanh ở trên, yêu cầu từng món vào một khung ──
    ('giao diện: Luân hồi mở khung yêu cầu', "safe(() => huyRrNhanh(b, ctx, R0, again));\nb.append(nhom('Linh căn (chọn một hay nhiều)'", "safe(() => huyRrNhanh(b, ctx, R0, again));\nconst bNgoai = b; b = huyRrKhung(bNgoai, ctx, R0);\nb.append(nhom('Linh căn (chọn một hay nhiều)'", 1),
    ('giao diện: Luân hồi đóng khung yêu cầu', "safe(() => huyRrMuc(b, ctx, R0, ML, pc, togg, rate, again));", "safe(() => huyRrMuc(b, ctx, R0, ML, pc, togg, rate, again));\nb = bNgoai;", 1),

    ('giao diện: Luân hồi nói thẳng các bước',
     "b.append(giaiThich('① Vào kiếp mới, chưa đi hay làm gì · ② chọn linh căn, hệ, thể chất bên dưới · ③ bấm CHẠY ROLL. Thử bao nhiêu lần cũng không tốn gì, vào kiếp thì kiếp chỉ +1.'));",
     "b.append(el('div', S.txt, 'Vào kiếp mới, chưa đi đâu. Chọn một hướng tu ở dưới rồi bấm Chạy roll. Thử bao nhiêu lần cũng không tốn gì, vào kiếp chỉ tính +1.'));", 1),

    # ── Túi đồ: bộ lọc nằm ngay dưới nút bán ──
    ('giao diện: Túi đồ câu dẫn', "' loại đồ · nút Bán dùng bộ lọc ở bảng 💰 Bán bên dưới, giống Bán nhanh của game.'));", "' loại đồ trong túi.'), huyBanKhung(banBang(ctx, dau)));", 1),
    ('giao diện: Túi đồ bỏ bảng ở cuối', "a.append(nhomT('💰 Bán (giống Bán nhanh của game)'), banBang(ctx, dau));\n", "", 1),
    ('giao diện: Xem lọc mở đúng khung', "act('xem lọc bán'); moMuc(['tim', 'tui']);", "act('xem lọc bán'); HUY_KHUNG_TOI = 'tui_loc'; moMuc(['tim', 'tui']);", 1),
    ('giao diện: Sửa lọc mở đúng khung', "act('sửa lọc bán'); for", "act('sửa lọc bán'); HUY_KHUNG_TOI = 'tui_loc'; for", 1),
    ('giao diện: Ngự linh bỏ khung trứng lặp', "if (eggs.length) a.append(fold('nl_trung_tui',", "if (eggs.length && !a.querySelector('[data-khung=\"nl_trung\"]')) a.append(fold('nl_trung_tui',", 1),

    # ── Lộ trình ──
    ('giao diện: Lộ trình có nút Bế quan', "if (v.tim) nut.append(btn('🔍 Tìm', () => { act('việc nên làm: tìm '", "if (v.k === 'tv') nut.append(huyNutBeQuan());\nif (v.tim) nut.append(btn('🔍 Tìm', () => { act('việc nên làm: tìm '", 1),
    ('giao diện: tiêu đề việc nên làm', "'🎯 VIỆC NÊN LÀM TIẾP'", "'🎯 Việc nên làm tiếp'", 1),
    ('giao diện: Build hợp tư chất chuyển sang Hướng tu', "if (it.k === 'mt' && ctx && ctx.run) safe(() => { const bc = buildCard(ctx); if (!bc) return;", "if (false) safe(() => { const bc = buildCard(ctx); if (!bc) return;", 1),
    ('giao diện: Build hợp tư chất thu gọn', "không phải luật. Tu sao hợp bạn là được 🐾'));\n}, true);", "không phải luật. Tu sao hợp bạn là được 🐾'));\n}, false, 'Công pháp hợp hệ và tông đang mở tuyển');", 1),

    # ── Cài đặt ──
    ('giao diện: thẻ phiên bản phẳng', "const box = el('div', 'margin:0 0 10px;padding:8px 10px;border:1.5px solid #7a1f1a;border-radius:10px;background:var(--giay,#f3ead6)');\nconst ve = () => { box.textContent = ''; const g = CNV.moi;",
     "const box = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin:0 0 4px');\nconst ve = () => { box.textContent = ''; const g = CNV.moi;", 1),
    ('giao diện: dòng phiên bản', "flex-wrap:wrap;padding-right:24px'); h1.append(el('span', 'font-weight:700;color:#7a1f1a;' + F(13), '📦 ' + VER)", "flex-wrap:wrap'); h1.append(el('span', 'font-weight:700;color:#7a1f1a;' + F(13.5), 'Bản ' + VER)", 1),
    ('giao diện: Có gì mới của bản này', "const MOI_BAN_44 = [", """const MOI_BAN_44 = [
'👁 Canh đồ nằm chung mục Tài vật → Tìm và canh',
'📋 Chép tình trạng nằm cuối mục Bản thân → Nhân vật',
'👓 Bảo vệ mắt nằm trong Thêm → Cài đặt → Giao diện',
'🧬 Build hợp tư chất nằm cuối mục Tu hành → Hướng tu',
'🧘 Kinh mạch: cách bạn áp tay không bị tự xếp đè, mỗi bộ có Hoàn tác riêng',
'⚡ Đóng bảng hoặc đứng trong tiệm thì mod chạy ít việc hơn'];
const MOI_BAN_GOC = [""", 1),
    ('giao diện: tiêu đề Báo lỗi cùng cỡ', "bl.style.marginTop = '6px'; safe(() => { const t = bl.firstChild.children[1].firstChild; t.style.cssText += ';' + F(16); });\n", "", 1),
    ('giao diện: nút kiểm bản mới', "const kb = btn('🔄', ", "const kb = btn('Kiểm bản mới', ", 1),

    # ── Chữ thường cho nút chạy và dừng ──
    ('giao diện: nút dừng săn', "'⏹ DỪNG SĂN'", "'⏹ Dừng săn'", 1),
    ('giao diện: nút chạy săn', "'▶ CHẠY TỰ SĂN'", "'▶ Chạy tự săn'", 1),
    ('giao diện: nút đang roll', "'⏳ ĐANG ROLL… '", "'⏳ Đang roll… '", 1),
    ('giao diện: nút chạy roll', "'🎲 CHẠY ROLL'", "'🎲 Chạy roll'", 1),

    # ── Quan hệ ──
    ('giao diện: tên quan hệ', "const lab = (DANH_PHAN.find((d) => d[0] === n.danhPhan) || [0, n.danhPhan])[1];", "const lab = (DANH_PHAN.find((d) => d[0] === n.danhPhan) || [0, huyTenQuanHe(n.danhPhan)])[1];", 2),
    ('giao diện: tên nhóm quan hệ', ".some((d) => d[0] === k)).map((k) => [k, k]), [['_all', 'Tất cả']]);", ".some((d) => d[0] === k)).map((k) => [k, huyTenQuanHe(k)]), [['_all', 'Tất cả']]);", 1),

    # ── Đường dẫn trong lời hướng dẫn: gốc còn dùng tên nhóm đời cũ ──
    ('chỉ đường: 5 nhóm (bắt đầu nhanh)', "'Tu luyện · Tự động · Tìm đồ · Hồng Trần · Thêm. Chạm đúp thanh tiêu đề để đưa khung về giữa. Chạm nhóm, rồi chạm mục ở hàng trên.",
     "'Bản thân · Tu hành · Hành tẩu · Tài vật · Thêm. Chạm nhóm, rồi chạm mục ở hàng trên. Chạm đúp thanh tiêu đề để đưa khung về giữa.", 1),
    ('chỉ đường: Lộ trình', "'Tu luyện → Lộ trình: việc nên làm tiếp, có lý do và nút đi luôn.'", "'Tu hành → Lộ trình: việc nên làm tiếp, có lý do và nút đi luôn.'", 1),
    ('chỉ đường: danh sách chức năng',
     "const CO = [['tl', 'mt', 'Việc nên làm tiếp, có lý do'], ['tl', 'nv', 'Chỉ số, thọ, linh căn, thể chất'],", "const CO = [['td', 'mt', 'Việc nên làm tiếp, có lý do'], ['td', 'gy', 'Hướng tu, tông môn hợp tư chất'], ['tl', 'nv', 'Chỉ số, thọ, linh căn, thể chất'],", 1),
    ('chỉ đường: danh sách chức năng, Tìm và canh', "['tim', 'tk', 'Tìm món, quái, nơi, tông môn, sự kiện'], ['tim', 'canh', 'Canh món: báo đấu giá, quái mang món'],", "['tim', 'tui', 'Món nên bán, bán nhanh theo bộ lọc'], ['tim', 'tk', 'Tìm món, quái, nơi; canh món báo đấu giá'],", 1),
    ('chỉ đường: danh sách chức năng, mục cũ', "['them', 'mat', 'Giảm sáng, lọc ánh sáng xanh ban đêm']];", "['them', 'gt', 'Thông báo, giao diện, bảo vệ mắt, sao lưu']];", 1),
    ('chỉ đường: bảng mục đã dời', "}, false, 'Danh sách chức năng · Đi tới'));", "b.append(huyMucCuBang());\n}, false, 'Danh sách chức năng · mục cũ nay ở đâu'));", 1),
    ('chỉ đường: 5 nhóm (cách dùng)',
     "'Tu luyện (Lộ trình, nhân vật, kinh mạch, động phủ, pháp bảo, ngự linh) · Tự động (Hộp tin, Tự săn + nhật ký, Luân Hồi) · Tìm đồ (Canh đồ, Dị bảo, 🔍 Tìm: ô tìm to cho món, quái, đơn phương, nơi, tông môn, sự kiện, Chế tạo) · Hồng Trần (Quanh đây, Bí cảnh, Quan hệ, Tông môn) · Thêm (Cài đặt, Bảo vệ mắt, Hướng dẫn, Ủng Hộ).'",
     "'Bản thân (nhân vật, kinh mạch, pháp bảo, ngự linh, động phủ) · Tu hành (Lộ trình, Hướng tu, Tự săn và nhật ký, Hộp tin, Luân hồi) · Hành tẩu (Quanh đây, Bí cảnh, Tông môn, Quan hệ) · Tài vật (Túi đồ, Tìm và canh, Dị bảo, Chế tạo) · Thêm (Hướng dẫn, Cài đặt, Ủng hộ).'", 1),
    ('chỉ đường: khi lỗi', "Cài đặt → Sao lưu → 📦 Báo lỗi, gửi file vào nhóm hoặc Discord.", "Thêm → Cài đặt → Báo lỗi & góp ý: mod chép sẵn, bạn chỉ việc dán.", 1),
    ('chỉ đường: thẻ lỗi', "Báo lỗi: Thêm → Cài đặt → 🐞 Gửi Discord", "Báo lỗi: Thêm → Cài đặt → Báo lỗi & góp ý", 3),
    ('chỉ đường: canh đan', "Canh ở thẻ Tìm đồ.", "Canh ở Tài vật → Tìm và canh.", 1),
    ('chỉ đường: lọc bán', "ở Tìm đồ › Túi đồ", "ở Tài vật → Túi đồ", 2),
    ('chỉ đường: bình cảnh', "Xem Tu luyện → Mục tiêu → Bình cảnh", "Xem Tu hành → Lộ trình", 1),
    ('chỉ đường: cẩm nang tư chất', "Xem ngay Linh căn và Thể chất ở Tổng quan.", "Xem ngay Linh căn và Thể chất ở Bản thân → Nhân vật.", 1),
    ('chỉ đường: cẩm nang đấu giá', "(canh trước ở nhóm Tìm)", "(canh trước ở Tài vật → Tìm và canh)", 1),
    ('chỉ đường: canh món chế tạo', "Canh món ở thẻ Tìm đồ để được báo.", "Canh món ở Tài vật → Tìm và canh để được báo.", 1),
    ('chỉ đường: săn tự động', "Muốn săn tự động: Tự động →", "Muốn săn tự động: Tu hành →", 1),
    ('chỉ đường: công pháp hợp hệ', "trong túi — xem mục Tìm.'", "trong túi. Tìm ở Tài vật → Tìm và canh.'", 1),
    ('chỉ đường: theo dõi bộ', "món còn thiếu vào Canh đồ, Mèo báo khi", "món còn thiếu vào danh sách canh, mod báo khi", 1),
    ('chỉ đường: gợi ý theo dõi bộ', "đưa món còn thiếu vào Canh đồ'", "đưa món còn thiếu vào danh sách canh'", 1),
    ('chỉ đường: tông môn', "Xem thẻ Lịch → Tông môn để biết", "Xem Hành tẩu → Tông môn để biết", 1),
    ('chỉ đường: công tắc Build hợp tư chất', "tip4('Trong mục Nhân vật: gợi ý công pháp, kinh mạch, tông môn hợp linh căn + thể chất của bạn.'", "tip4('Ở Tu hành → Hướng tu: gợi ý công pháp, kinh mạch, tông môn hợp linh căn và thể chất của bạn.'", 1),
]

# Thay trên tệp đã ghép xong: tên mục viết thường thống nhất ở mọi câu, chữ xanh đủ tương phản.
CHU = [
    # hai màu chữ cũ nhạt hơn mức 4,5:1 trên nền giấy
    ('#2f7a3a', '#2c6b3a'), ('#7d776d', '#6b6459'),
    ('Tự Săn', 'Tự săn'), ('Tự Tông Vụ', 'Tự tông vụ'), ('Tự Cơ Duyên', 'Tự cơ duyên'), ('Luân Hồi', 'Luân hồi'), ('Ủng Hộ', 'Ủng hộ'),
    ('⏹ DỪNG TÔNG VỤ', '⏹ Dừng tông vụ'), ('▶ CHẠY TỰ TÔNG VỤ', '▶ Chạy tự tông vụ'), ('⏹ DỪNG CƠ DUYÊN', '⏹ Dừng cơ duyên'), ('▶ CHẠY TỰ CƠ DUYÊN', '▶ Chạy tự cơ duyên'),
    ('Hồng Trần → Bí cảnh', 'Hành tẩu → Bí cảnh'),
]
