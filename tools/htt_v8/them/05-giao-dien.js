/* ===== Khung giao diện chung của V8: mục đã dời, dòng đầu mục, khung thu gọn, màu, phím và focus =====
   goc gọi các hàm này lúc dựng màn nên ở đây chỉ khai báo hàm; bảng tra nằm trong hàm để không phụ thuộc thứ tự nạp. */

/* Mục đã gộp hoặc dời: chỗ cũ → [nhóm, mục, khung cần mở]. Cấu hình cũ, tin đã lưu và mọi nút Đi tới đều đi qua đây. */
function huyMucDoi() {
  return {
    'tl/mt': ['td', 'mt', ''],
    'tl/cp': ['tl', 'nv', 'tl_cp'],
    'tim/canh': ['tim', 'tk', 'tim_canh'],
    'them/mat': ['them', 'gt', 'gt_mat'],
  };
}
function huyMucMoi(g, k) { return huyMucDoi()[g + '/' + k] || [g, k, '']; }

let HUY_KHUNG_TOI = '';
/* Gọi ở đầu showGroup: đổi mục cũ đang lưu sang mục mới, nhớ khung cần mở sau khi vẽ xong. */
function huyNhomMoi(gk) {
  const [g, k, khung] = huyMucMoi(gk, CFG.sub['g_' + gk]);
  if (g === gk && k === CFG.sub['g_' + gk]) return gk;
  delete CFG.sub['g_' + gk];
  CFG.sub['g_' + g] = k;
  HUY_KHUNG_TOI = khung;
  return g;
}
function huyToiKhung(area) {
  const key = HUY_KHUNG_TOI; if (!key) return;
  const box = [...area.querySelectorAll('.htt-khung')].find((x) => x.dataset.khung === key); if (!box) return;
  HUY_KHUNG_TOI = '';
  const head = box.querySelector('.htt-khung-dau');
  if (head.getAttribute('aria-expanded') !== 'true') head.click();
  requestAnimationFrame(() => { if (box.isConnected) box.scrollIntoView({ block: 'nearest' }); });
}

/* Dòng đầu mỗi mục: mục này để làm gì, kèm nút giải thích nằm trong hàng (không đè lên nội dung). */
function huyMoTaMuc(k) {
  return {
    nv: 'Cảnh giới, thọ, thiên phú và chỉ số hiện có.',
    km: 'Xếp món đang có cho mạnh nhất, hoặc xếp theo build mẫu.',
    pb: 'Bản mệnh, dụng cụ và pháp khí trong túi.',
    nl: 'Chuồng linh thú và trứng đang có.',
    dp: 'Linh điền và linh dược sắp chín.',
    mt: 'Việc nên làm tiếp để lên cảnh giới.',
    gy: 'Hướng tu và tông môn hợp tư chất của bạn.',
    san: 'Mod săn yêu, làm tông vụ hoặc đi cơ duyên thay bạn.',
    hop: 'Tin cần xử lý trước, tin nhỏ ở dưới.',
    rr: 'Thử tư chất kiếp mới tới khi đúng ý.',
    qd: 'Sự kiện, tiệm và chỗ bế quan gần bạn.',
    bc: 'Bí cảnh đã biết: khi nào mở, vào được chưa.',
    tm: 'Tông môn của bạn và nơi đang tuyển đồ.',
    nm: 'Người quen, đạo lữ và kẻ thù đang ở đâu.',
    tui: 'Món nên giữ, món nên bán và bán nhanh theo bộ lọc.',
    tk: 'Tìm món, quái, nơi. Chạm ☆ ở món để canh.',
    db: 'Dị bảo ở đâu và khi nào lấy được.',
    ct: 'Chế được gì, thiếu gì, mua ở đâu.',
    hd: 'Cách dùng mod và cẩm nang cho người mới.',
    gt: 'Thông báo, cách chơi, giao diện và sao lưu.',
    uh: 'Mời trà người làm mod và người làm game.',
  }[k] || '';
}
function huyDauMuc(it, help) {
  const r = el('div'); r.className = 'htt-dau-muc';
  r.append(el('span', S.sub, huyMoTaMuc(it.k)));
  if (help) { const b = iTip(help); b.setAttribute('aria-label', 'Giải thích mục ' + it.ten); r.append(b); }
  return r;
}

/* Một kiểu khung thu gọn cho cả section và fold của gốc. */
function huyKhung({ key, title, sub, build, defOpen, ic, muc }) {
  const box = el('div', muc ? 'border-left:4px solid ' + MUC[muc] : ''); box.className = 'htt-khung'; box.dataset.khung = key.replace(/^f_/, '');
  const head = el('button'); head.type = 'button'; head.className = 'htt-khung-dau';
  const mui = el('span', null, '▸'); mui.className = 'htt-khung-mui'; mui.setAttribute('aria-hidden', 'true');
  const chu = el('span', 'flex:1 1 auto;min-width:0;display:grid'); chu.append(el('span', 'font-weight:700;' + F(13.5), title)); if (sub) chu.append(el('span', S.sub, sub));
  head.append(mui); if (ic) head.append(ic); head.append(chu);
  const body = el('div'); body.className = 'htt-khung-than';
  const isOpen = () => (key in OPEN ? !!OPEN[key] : !!defOpen);
  const draw = () => {
    const on = isOpen(); head.setAttribute('aria-expanded', String(on)); body.replaceChildren(); body.hidden = !on;
    if (on) { try { build(body); } catch (e) { note(e); body.append(huyBao('loi', 'Lỗi khi mở phần này: ' + (e.message || e))); } }
  };
  head.onclick = () => { OPEN[key] = !isOpen(); lsSet('open', OPEN); draw(); };
  box.append(head, body); draw(); return box;
}

/* Bốn trạng thái chung: trống, đang tính, lỗi, khóa. */
function huyBao(kieu, chu, ...nut) {
  const r = el('div'); r.className = 'htt-bao htt-bao-' + kieu; if (kieu === 'loi') r.setAttribute('role', 'alert');
  r.append(el('span', null, { trong: '○', dang: '⏳', loi: '⚠', khoa: '🔒' }[kieu]), el('span', 'flex:1 1 12em;min-width:0', chu), ...nut.filter(Boolean));
  return r;
}

/* Hàng có nhiều lựa chọn thì để lựa chọn xuống dòng riêng, canh trái. */
function huyHangCot(r, ctrl) { if (ctrl && ctrl.classList && ctrl.classList.contains('hud-cau-hinh-chon') && ctrl.children.length > 4) r.classList.add('htt-cot'); return r; }

/* Mũi tên, Home, End chạy trong thanh nhóm và thanh mục. */
function huyPhimThanh(bar) {
  bar.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step && e.key !== 'Home' && e.key !== 'End') return;
    const all = [...bar.querySelectorAll('button')]; const i = all.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); e.stopPropagation();
    all[e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + step + all.length) % all.length].focus();
  });
}

/* Vẽ lại một mục không được làm rơi focus của người dùng bàn phím. */
function huyDauFocus(e) { return e.tagName + '|' + (e.getAttribute('aria-label') || e.placeholder || e.textContent || '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 40); }
function huyNhoFocus(area) {
  const e = document.activeElement; if (!e || e === area || !area.contains(e)) return null;
  const k = huyDauFocus(e); const same = [...area.querySelectorAll(e.tagName)].filter((x) => huyDauFocus(x) === k);
  return { tag: e.tagName, k, i: same.indexOf(e), all: [...area.querySelectorAll('button,input,select,textarea')].indexOf(e) };
}
function huyTraFocus(area, f) {
  if (!f || area.contains(document.activeElement)) return;
  const same = [...area.querySelectorAll(f.tag)].filter((x) => huyDauFocus(x) === f.k);
  const e = same[f.i] || same[0] || [...area.querySelectorAll('button,input,select,textarea')][f.all];
  if (e && !e.disabled) e.focus({ preventScroll: true });
}
/* Focus đang ở trong cửa sổ mod do bàn phím: Esc đóng được dù chuột ở ngoài. */
function huyFocusTrong() { const e = document.activeElement; return !!(e && WIN.el && WIN.el.contains(e) && safe(() => e.matches(':focus-visible'), false)); }
function huyDongBangPhim() { WIN.close(); if (FAB) FAB.focus({ preventScroll: true }); }

/* Quan hệ của game có mã chưa có tên Việt trong bảng của gốc. */
function huyTenQuanHe(k) {
  return { mother: 'Mẹ', father: 'Cha', parent: 'Cha mẹ', sibling: 'Anh chị em', brother: 'Anh em trai', sister: 'Chị em gái', child: 'Con cái', spouse: 'Đạo lữ', grandparent: 'Ông bà', relative: 'Họ hàng',
    me: 'Mẹ', cha: 'Cha', anh_chi_em: 'Anh chị em', huynh_de: 'Huynh đệ', ong_ba: 'Ông bà', nguoi_than: 'Người thân' }[String(k)] || String(k || 'Khác').replace(/_/g, ' ');
}

/* Biểu tượng nét mực cho các emoji màu còn sót, và dấu có / không. */
function huyEmo() {
  return { '💊': 'h_dan', '🧭': 'i_qd', '🧘': 'x_lotus', '🧩': 'h_manh', '🗂': 'x_list', '📘': 'i_cn', '📚': 'i_cn', '🧹': 'h_choi', '⭐': 'h_sao', '🌟': 'h_sao', '🏆': 'h_cup', '⚡': 'h_set', '🔄': 'i_rr', '🐞': 'h_bo',
    '🐱': 'i_nl', '🩸': 'h_giot', '💧': 'h_giot', '⏹': 'h_dung', '⏸': 'h_cho', '▶': 'h_chay', '✋': 'x_warn', '🛒': 'x_shop', '🧬': 'x_swirl', '🛠': 'x_ham', '🔧': 'x_ham', '⬇': 'h_xuong', '⬆': 'h_len', '📊': 'x_up', '☯': 'tl', '📌': 'x_pin',
    '🏔': 'gh', '🌾': 'x_leaf', '🌱': 'x_leaf', '🥚': 'h_trung', '🛡': 'h_khien', '🌑': 'h_trang', '👥': 'i_nm', '👪': 'i_nm', '🔥': 'h_lua', '⚗': 'i_ct', '☕': 'i_ct', '💬': 'h_loi', '💡': 'h_den', '❗': 'x_warn', '📝': 'x_list', '🔔': 'i_hop',
    '👹': 'x_skull', '🎮': 'x_phone', '🕘': 'x_hour', '🔁': 'i_rr', '📿': 'x_swirl', '🧾': 'x_list', '🪙': 'x_ban', '⛔': 'x_lock', '🔌': 'h_set', '🚫': 'x_warn', '🏷': 'x_ban' };
}
function huyInk() {
  const net = 'filter="url(#htt-ink)" fill="none" stroke="var(--htt-muc,#2b2b2b)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const son = 'var(--htt-son,#a8322a)';
  const ve = (id, d, cham) => '<symbol id="htt-i-' + id + '" viewBox="0 0 32 32"><g ' + net + '><path d="' + d + '"/></g>' + (cham || '') + '</symbol>';
  const dot = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 1.8) + '" fill="' + son + '"/>';
  return ve('h_dan', 'M8.5 17.5 L17.5 8.5 A5 5 0 0 1 24.5 15.5 L15.5 24.5 A5 5 0 0 1 8.5 17.5Z M13 13 L20 20', dot(20.5, 12.5))
    + ve('h_manh', 'M6 12 H12 A3 3 0 1 1 17 12 H23 V18 A3 3 0 1 1 23 23 V27 H6Z', dot(14.5, 20))
    + ve('h_choi', 'M25 5 L16 14 M12 13 L19 20 M12 13 Q7 15 5 24 L9 27 Q17 26 19 20 M9 21 L12 24', dot(16, 14))
    + ve('h_sao', 'M16 5 L19.4 12.2 L27 13.2 L21.4 18.6 L22.8 26.4 L16 22.6 L9.2 26.4 L10.6 18.6 L5 13.2 L12.6 12.2Z', dot(16, 16.5))
    + ve('h_cup', 'M10 6 H22 V13 A6 6 0 0 1 10 13Z M10 8 H6 Q6 14 11 15 M22 8 H26 Q26 14 21 15 M16 19 V24 M11 26 H21', dot(16, 12))
    + ve('h_set', 'M18 4 L8 18 H15 L13 28 L24 13 H17Z', dot(16, 16, 1.4))
    + ve('h_bo', 'M16 10 A6 7 0 0 1 22 17 V20 A6 7 0 0 1 10 20 V17 A6 7 0 0 1 16 10Z M10 18 H5 M27 18 H22 M11 23 L7 27 M21 23 L25 27 M11 13 L8 9 M21 13 L24 9 M16 12 V26', dot(16, 8, 2))
    + ve('h_giot', 'M16 5 Q24 15 24 20 A8 8 0 0 1 8 20 Q8 15 16 5Z', dot(16, 20, 2.2))
    + ve('h_dung', 'M8 8 H24 V24 H8Z', dot(16, 16, 2.4)) + ve('h_cho', 'M11 7 V25 M21 7 V25') + ve('h_chay', 'M10 6 L25 16 L10 26Z', dot(15, 16, 2))
    + ve('h_xuong', 'M16 5 V21 M9 15 L16 22 L23 15 M7 27 H25') + ve('h_len', 'M16 23 V7 M9 13 L16 6 L23 13 M7 27 H25')
    + ve('h_trung', 'M16 5 Q24 12 24 19 A8 8 0 0 1 8 19 Q8 12 16 5Z M12 17 L15 14 L18 18 L21 15', dot(16, 22))
    + ve('h_khien', 'M16 4 L26 8 V15 Q26 23 16 28 Q6 23 6 15 V8Z', dot(16, 15, 2.2)) + ve('h_trang', 'M21 5 A11 11 0 1 0 27 20 A9 9 0 0 1 21 5Z', dot(15, 18))
    + ve('h_lua', 'M16 4 Q18 10 22 14 Q26 19 22 24 Q19 28 16 28 Q12 28 9.5 24.5 Q6 19 11 13 Q12 17 14 17 Q17 13 16 4Z', dot(16, 23, 2.2))
    + ve('h_loi', 'M5 7 H27 V22 H15 L9 27 V22 H5Z M10 12 H22 M10 17 H17', dot(21, 17)) + ve('h_den', 'M12 21 Q8 17 8 13 A8 8 0 0 1 24 13 Q24 17 20 21 V24 H12Z M13 28 H19', dot(16, 13, 2.2));
}

/* Bảng chữ thường của cả mod: tương phản, nút, khoảng cách, chạm, focus. */
const HUY_KM_CSS =
  '.htt-km,.htt-km-flow,.htt-km [data-htt-km-actions]{display:grid;grid-template-columns:minmax(0,1fr);gap:5px;min-width:0;overflow-wrap:anywhere}'
  + '.htt-km-overview-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 10px}'
  + '.htt-km [data-htt-km-overview] [data-htt-huong]{align-items:center}'
  + '.htt-km-stats,.htt-km-action-pair{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:0}'
  + '.htt-km-stats>div{border-top:1px solid var(--vien-hud);padding-top:3px}.htt-km-stats dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums}'
  + '.htt-km-action-pair{grid-template-columns:repeat(2,minmax(0,1fr))}.htt-root .htt-km [data-htt-km-actions] :is(.nut-chinh,.nut-phu){min-height:44px}'
  + '.htt-root .htt-km :is(button,select){max-width:100%}.htt-root .htt-km button{white-space:normal!important}.htt-km .htt-km-empty:empty{display:none!important}'
  + '.htt-km [data-htt-km-before-after]>div{min-width:0}.htt-km [data-htt-km-before-after]>div>span,.htt-km [data-htt-km-before-after]>div>strong{min-width:0}'
  + '@media (pointer:coarse){.htt-km summary{min-height:44px;align-content:center}.htt-root .htt-km .htt-khung-dau{min-height:44px}}';

function huyCss() {
  return '.htt-win button,.htt-win select,.htt-nav button{font-family:inherit}'
    + '.htt-dau-muc{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:24px;padding-top:2px}'
    + '.htt-khung{border:1px solid var(--vien-hud,#cbbd9f);border-radius:6px;background:var(--nen-hud,#efe6d2);min-width:0}.htt-khung .htt-khung{background:transparent}'
    + '.htt-root button.htt-khung-dau{display:flex;gap:9px;align-items:center;width:100%;min-height:42px;padding:7px 10px;background:none;border:0;border-radius:6px;cursor:pointer;text-align:left;color:var(--muc,#2b2b2b);touch-action:manipulation}'
    + '.htt-khung-mui{flex:0 0 12px;text-align:center;color:var(--chu-do,#7a1f1a);font-size:12px;transition:transform .12s}[aria-expanded="true"]>.htt-khung-mui{transform:rotate(90deg)}'
    + '.htt-khung-than{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;padding:2px 10px 10px;min-width:0}.htt-khung-than[hidden]{display:none}'
    + '.htt-root .htt-bao{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;padding:8px 10px;border:1px dashed var(--vien-muc,#6b5a45);border-radius:6px;color:var(--muc-nhat,#6b6558);line-height:1.45;font-size:calc(12.5px * var(--co-chu,1))}.htt-root .htt-bao-loi{border-style:solid;border-color:#a8321c;color:#a8321c}'
    + '.htt-root .hud-cau-hinh-nhom{border:0;margin:0;padding:0;background:none;display:grid;grid-template-columns:minmax(0,1fr);gap:4px}.htt-root .hud-cau-hinh-hang{border:0;margin:2px 0}'
    + '.htt-root .hud-cau-hinh-hang.htt-cot{display:flex;flex-direction:column;align-items:stretch;gap:4px}.htt-root .hud-cau-hinh-hang.htt-cot>span{flex:0 0 auto}.htt-root .htt-cot>.hud-cau-hinh-chon{justify-content:flex-start;margin-left:0}'
    + '.htt-root .hud-cau-hinh-hang{justify-content:space-between}.htt-root .hud-cau-hinh-hang>.hud-cau-hinh-chon{margin-left:0;justify-content:flex-start;flex:0 1 auto}'
    + '@media (pointer:coarse),(max-width:600px){.htt-win .htt-ten-mod{white-space:normal!important;font-size:12.5px!important;line-height:1.2}}@media (max-width:380px){.htt-win .htt-ten-mod{font-size:0!important}}'
    + '@media (max-width:340px){.htt-muc-thanh button{flex:1 1 0!important;min-width:0!important;padding-left:1px!important;padding-right:1px!important;font-size:10.5px!important}.htt-win .htt-nav .htt-nl{display:inline!important;font-size:11px!important}}'
    + '.htt-root button.nut-chinh,.htt-root button.nut-phu:not(.htt-gat),.htt-root button.nut-nho,.htt-root .hud-cau-hinh-chon button{border-radius:6px}.htt-root button.nut-chinh{letter-spacing:.01em}'
    + '.htt-win button:focus-visible,.htt-win select:focus-visible,.htt-win input:focus-visible,.htt-win textarea:focus-visible,.htt-fab:focus-visible{outline:2px solid var(--chu-do,#7a1f1a)!important;outline-offset:2px}.htt-nav button:focus-visible,.htt-muc-thanh button:focus-visible{outline-offset:-3px}'
    + '.htt-root button.htt-i{position:relative;flex:0 0 auto}.htt-root button.htt-i::before{content:"";position:absolute;inset:-9px}'
    + '@media (pointer:coarse){.htt-root button.htt-them{min-height:40px!important}.htt-root button.nut-phu,.htt-root button.nut-nho,.htt-root button.htt-gat,.htt-root .hud-cau-hinh-chon button,.htt-root select,.htt-root input:not([type=checkbox]):not([type=radio]){min-height:40px!important}.htt-root button.nut-chinh{min-height:44px!important}.htt-root button.htt-khung-dau{min-height:46px}.htt-root button.htt-i{width:22px;height:22px}.htt-root button.htt-i::before{inset:-11px}.htt-win>div:first-child button{min-height:40px!important;min-width:40px}}'
    + '@media (prefers-reduced-motion:reduce){.htt-khung-mui{transition:none}}'
    + HUY_KM_CSS
    // Góc trang trí của bảng game nhô ra 4px, tạo vùng cuộn ngang khi mở Kinh mạch.
    + '.mod-panel:has(>.mod-mount>.htt-root .htt-km)::before{inset-inline:0}';
}

/* Tóm tắt ngay trên khung để khỏi mở ra mới biết đang đặt gì. */
function huySanTom() {
  const s = CFG.san; const h = Object.values(s.ht || {}).some(Boolean) && s.ht.bat;
  return (s.soVung ?? 8) + ' vùng · đánh ' + (s.mau.ngang_suc ? 'Xanh và Vàng' : 'chỉ Xanh') + ' · hành tẩu ' + (h ? 'bật' : 'tắt') + ' · túi đầy ' + (s.banTiem ? 'thì tự bán' : 'không tự bán');
}
/* Khung có câu tóm tắt đổi theo lúc người dùng bấm lựa chọn bên trong. */
function huyKhungTom(key, title, tom, inner) {
  const box = huyKhung({ key: 'f_' + key, title, sub: tom(), build: (b) => b.append(inner) });
  const sub = box.querySelector('.htt-khung-dau>span:last-child>span:last-child');
  for (const ev of ['click', 'change']) inner.addEventListener(ev, () => setTimeout(() => { sub.textContent = tom(); }, 0));
  return box;
}
function huyBanKhung(bang) {
  return huyKhungTom('tui_loc', '💰 Bộ lọc bán nhanh', () => { const b = banCfg();
    return ((b.loai || []).map((k) => (BAN_LOAI.find((x) => x[0] === k) || [0, k])[1]).join(', ') || 'chưa chọn loại') + ' · tới phẩm ' + (PHAM[Number(b.pham) || 4] || '?') + (b.giu ? ' · giữ lại mỗi thứ ' + b.giu : ''); }, bang);
}
function huyRrKhung(b, ctx, R0) {
  const inner = el('div', 'display:grid;grid-template-columns:minmax(0,1fr);gap:8px');
  const ten = (ids, f) => (ids || []).map((id) => safe(() => f(id), null) || id);
  b.append(huyKhungTom('rr_ct', '🎯 Yêu cầu chi tiết', () => {
    const L = [...ten(R0.pham, (id) => ctx.content.linhCan.get('linh_can.' + id).ten), ...ten(R0.he, (h) => 'hệ ' + (HE_TEN[h] || h)), ...ten(R0.tc, (id) => ctx.content.theChat.get(id).ten)];
    if (Number(R0.tuMin) > 0) L.push('từ ' + num(R0.tuMin, 1) + ' tu vi/năm'); if (R0.tmCo) L.push(R0.tmCo === 'co' ? 'có tông môn' : 'không tông môn');
    return L.length ? L.slice(0, 6).join(', ') + (L.length > 6 ? ' và ' + (L.length - 6) + ' yêu cầu nữa' : '') : 'Chưa chọn gì: kiếp nào cũng tính là đạt';
  }, inner));
  return inner;
}
/* Danh sách đang canh nằm dưới ô tìm, tự vẽ lại khi chạm sao mà không đụng ô tìm. */
let HUY_CANH_VE = null;
function huyKhungCanh(a) {
  const hop = el('div'); a.append(hop);
  const ve = () => {
    const ctx = ctxNow(), n = CFG.watch.length; if (!ctx) return;
    hop.replaceChildren(section('tim_canh', '👁 Đang canh (' + n + ')', (b) => { const thieu = missing('do'); if (thieu.length) b.append(huyBao('khoa', 'Bản game này thiếu ' + thieu.join(', ') + ' nên tạm tắt phần canh.')); else VIEWS.canh(b, ctx, ve); }, n > 0, 'Báo trước đấu giá, quái và sự kiện mang món'));
  };
  HUY_CANH_VE = () => { if (hop.isConnected) ve(); };
  ve();
}
/* Mở đúng nút Bế quan của game; mod không tự bế quan ở đây. */
function huyNutBeQuan() {
  return btn('🧘 Mở Bế quan', () => {
    act('việc nên làm: mở bế quan'); WIN.close();
    const b = [...document.querySelectorAll('button')].find((x) => !x.closest('.htt-win') && x.getClientRects().length && /^bế quan/i.test((x.getAttribute('aria-label') || x.textContent || '').trim()));
    if (b && !b.disabled) b.click(); else toast('Chỗ này chưa bế quan được. Đi tới nơi có phòng trọ hoặc linh khí rồi thử lại.');
  }, 'nut-chinh');
}
function huyMucCuBang() {
  const g = el('div', 'display:grid;gap:3px'); g.append(nhomT('Mục cũ nay ở đâu'));
  for (const [cu, moi, o] of [['Chép tình trạng', 'Bản thân → Nhân vật, khung cuối', ['tl', 'cp']], ['Canh đồ', 'Tài vật → Tìm và canh', ['tim', 'canh']], ['Bảo vệ mắt', 'Thêm → Cài đặt → Giao diện', ['them', 'mat']], ['Build hợp tư chất', 'Tu hành → Hướng tu', ['td', 'gy']]])
    g.append(line(cu + ': ' + moi, btn('📍 Đi tới', () => { for (const l of [...LIVE]) safe(() => l.open && l.open(...o)); }, 'nut-nho')));
  return g;
}
