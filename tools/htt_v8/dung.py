#!/usr/bin/env python3
"""Dựng mods/ho_tro_tan_thu_tm_v8/main.js = bản gốc của Mèo Lão Tổ (tools/htt_v8/goc/) + phần vá của Huy.

Chạy từ thư mục gốc repo:  python tools/htt_v8/dung.py
Sau đó chạy python tools/phat_hanh.py --mod ho_tro_tan_thu_tm_v8 (chỉ cập nhật gói và mục versions.json của V8).

Cách làm (để lên bản Mèo mới chỉ cần thay tệp gốc rồi chạy lại):
  1. Đọc tools/htt_v8/goc/meo-<GOC>.js (giữ nguyên, không sửa tay).
  2. Áp lần lượt từng VÁ: (tên, chuỗi cũ, chuỗi mới, số lần phải gặp). Chuỗi cũ không khớp đúng số lần → dừng, báo tên vá.
     Bản Mèo mới đổi chỗ đó thì sửa lại vá ấy cho khớp.
  3. Chèn các tệp tools/htt_v8/them/*.js (theo thứ tự tên) vào trong HTT_CORE, ngay trước `return { id: ID, ...`:
     chúng thấy mọi hàm của lõi (CFG, AUTO, safe, el, btn, VIEWS…). Mỗi tệp tự đăng ký việc chạy lúc khởi động
     bằng HUY_KHOI.push((tt, mod) => …).
"""
import json
import sys
from pathlib import Path

from giao_dien import CHU, VA as VA_GIAO_DIEN

GOC_VER = '4.13.0'
VER = '8.12.18'
ROOT = Path(__file__).resolve().parent.parent.parent
HTT = ROOT / 'tools' / 'htt_v8'
DICH = ROOT / 'mods' / 'ho_tro_tan_thu_tm_v8' / 'main.js'
ISSUES = 'github.com/JimmyHuy-Network/van-kiep-tu-tien-mods/issues'

DAU = ("// Hỗ Trợ Tân Thủ (bản Huy) " + VER + " · dựng bằng tools/htt_v8/dung.py từ bản gốc " + GOC_VER + " của Mèo Lão Tổ "
       "(Group Vạn Kiếp Tu Tiên) + phần vá của Huy. Đừng sửa tay tệp này: sửa tools/htt_v8/ rồi dựng lại.\n")

def _giua(dau, cuoi):
    """Lấy nguyên đoạn tệp gốc từ `dau` tới hết `cuoi` (để vá cả khối nhiều dòng mà khỏi chép lại)."""
    g = (HTT / 'goc' / ('meo-' + GOC_VER + '.js')).read_text(encoding='utf-8')
    i = g.index(dau)
    j = g.index(cuoi, i) + len(cuoi)
    return g[i:j]


# ───── VÁ ─────
VA = [
    ('Nguồn Tàng Kinh Các 1', 'SOURCE_LABEL[x.kind] || x.kind', 'nhanNguon(x)', 4),
    ('Nguồn Tàng Kinh Các 2', 'SOURCE_LABEL[s.kind] || s.kind', 'nhanNguon(s)', 1),
    ('Nguồn Tàng Kinh Các 3', 'SOURCE_LABEL[s3.kind] || s3.kind', 'nhanNguon(s3)', 1),
    ('Nguồn Tàng Kinh Các 4', 'const SOURCE_LABEL =', "const laTangKinh = s => s.kind === 'special' && s.from === 'tang_kinh_cac';\nconst nhanNguon = s => laTangKinh(s) ? 'Tàng Kinh Các' : SOURCE_LABEL[s.kind] || s.kind;\nconst SOURCE_LABEL =", 1),
    ('Nguồn Tàng Kinh Các 5', 'let kho = false, luyen = false;', 'let kho = false, tangKinh = false, luyen = false;', 1),
    ('Nguồn Tàng Kinh Các 6', "if (s.kind === 'sect_treasury') kho = true;", "if (laTangKinh(s)) tangKinh = true; else if (s.kind === 'sect_treasury') kho = true;", 1),
    ('Nguồn Tàng Kinh Các 7', "if (kho) out.push(line('🏯", "if (tangKinh) out.push(line('📚 Tàng Kinh Các'));\nif (kho) out.push(line('🏯", 1),
    ('Build: tên API kinh mạch của game 0.3.6e',
     _giua('const C = (m)', 'return CPX[m]; };'),
     """const HUY_MERIDIAN_EXPORTS = {
  banViec: 'copyWork', canhGioiDungManh: 'pieceRealm', kiemTraDat: 'placementProblem',
  laManh: 'isPiece', loaiManh: 'pieceKind', namLinhNgo: 'comprehendYears',
  tinhKinhMach: 'computeMeridianEffects', khuonCua: 'templateOf', taoKinhMach: 'createMeridians'
};
const C = (m) => { if (!TT || !TT.core) return {}; if (CPX[m]) return CPX[m];
  const meridians = m === 'character/kinh_mach' && !TT.core[m];
  const base = TT.core[m] || (meridians && TT.core['character/meridians']) || {};
  CPX[m] = new Proxy(base, { get(t, k) {
    const v = t[k]; if (v !== undefined || typeof k !== 'string' || k === 'then' || k.startsWith('__')) return v;
    const alias = meridians && HUY_MERIDIAN_EXPORTS[k]; return (alias && t[alias]) || doLai(k);
  } });
  return CPX[m];
};""", 1),
    ('lần đầu dùng: không đổi mục khi người chơi đã tự mở bảng', "CFG.daChao = VER; CFG.nhom = 'them'; CFG.sub['g_them'] = 'hd'; saveCfg(); if (!WIN.el) WIN.open(null); }), 2500);",
     "CFG.daChao = VER; if (WIN.el) { saveCfg(); return; } CFG.nhom = 'them'; CFG.sub['g_them'] = 'hd'; saveCfg(); WIN.open(null); }), 2500);", 1),
    ('đan: vùng đả thông theo hàm của game', "'với tới vùng bậc ' + reach(it, 'unlock_cell')", "huyVungDan(reach(it, 'unlock_cell'))", 1),
    ('đan: vùng chữa ô tổn theo hàm của game', "'với tới vùng bậc ' + reach(it, 'heal_cell')", "huyVungDan(reach(it, 'heal_cell'))", 1),
    # Lần đầu dùng mod, Hé lộ tự bật vài giây sau khi vào kiếp. Mở bảng sớm hơn thì nút 🔮 trên thanh tiêu đề vẫn ghi Tắt tới lần mở sau.
    ('Hé lộ: cho nơi khác vẽ lại nút tiêu đề', "};    ve3(); return hl; })(),", "};    WIN._ve3 = ve3; ve3(); return hl; })(),", 1),
    ('Hé lộ: tự bật lần đầu thì nút tiêu đề cũng đổi', "saveCfg(); cdChay('map', redrawMap); CTX_RUN = null; DATA_VER++; } };", "saveCfg(); cdChay('map', redrawMap); CTX_RUN = null; DATA_VER++; safe(() => WIN._ve3?.()); } };", 1),
    # Không đưa DOM của hướng cũ lên màn hình trong lúc đợi khung hình sau.
    ('lộ trình: đọc lại hướng ngay khi vào mục', """let entry = cache.get(key);
if (!keep && (!entry || entry.ver !== DATA_VER)) {""",
     """const pathEntry = key === 'td/mt' && !keep;
if (key !== 'td/mt') HUY_HUONG_TAM = null;
if (pathEntry) { ++DUNG.n; CTX_RUN = null; safe(boDongBo); }
let entry = pathEntry ? null : cache.get(key);
if (!keep && !pathEntry && cuMuc(entry)) {""", 1),
    # DATA_VER chỉ tăng ở lần kiểm sau, trễ vài giây khi máy bận. Mở mục trong khoảng đó thì thấy bản vẽ từ trước khi game đổi (vừa nhập tông mà vẫn hiện hướng cũ).
    ('mục đã vẽ chỉ dùng lại khi game chưa đổi', "const DUNG = { n: 0 };\n", "const DUNG = { n: 0 };\nconst BAN_RUN = { run: null, so: 0 }; const soBanRun = () => { const r = runNow(); if (r !== BAN_RUN.run) { BAN_RUN.run = r; BAN_RUN.so++; } return BAN_RUN.so; };\nconst cuMuc = (e) => !e || e.ver !== DATA_VER || e.so !== soBanRun();\n", 1),
    ('mục đã vẽ: dựng lại khi game đã đổi', "if (!entry || entry.ver !== DATA_VER || keep) {", "if (keep || cuMuc(entry)) {", 1),
    # Cửa sổ mod có thể bị dựng lại giữa lúc một việc dài đang tính: đóng rồi mở lại, xoay máy, tự chuyển Thành thạo khi lên Kết Đan.
    # Trước đây kết quả vẽ vào khung đã gỡ, nên báo "Đã lập build mục tiêu" mà bảng đang mở vẫn ghi "Chưa lập".
    ('việc tính xong vẽ vào cửa sổ đang mở', "const again = () => { if (CFG.nhom !== g.k", "const again = () => { const mo = area.isConnected ? [] : [...LIVE].filter((v) => v.root.isConnected); if (mo.length) { for (const v of mo) safe(() => v.redraw()); return; }\nif (CFG.nhom !== g.k", 1),
    ('mục đã vẽ: nhớ bản game lúc vẽ', "entry = { box, ver: DATA_VER }; cache.set(key, entry);", "entry = { box, ver: DATA_VER, so: soBanRun() }; cache.set(key, entry);", 2),
    ('lộ trình: cách chơi theo hướng tu', "goalBlock(a, ctx, dp, next, max);",
     "goalBlock(a, ctx, dp, next, max);\na.append(huyLoTrinhHuong(ctx));\nsafe(() => a.append(huyLoTrinhDiHoa(ctx)));", 1),
    # — danh tính: id riêng để chạy độc lập với bản của Mèo; số bản riêng của Huy —
    ('id ngoài', "const VA_ID = 'ho_tro_tan_thu_hd';\nconst VER_GOC = '" + GOC_VER + "';",
     "const VA_ID = 'ho_tro_tan_thu_tm_v8';\nconst VER = '" + VER + "'; const VER_GOC = VER; const GOC_MEO = '" + GOC_VER + "';", 1),
    ('id lõi', "const ID = 'ho_tro_tan_thu_hd';\nconst NAME = 'Hỗ Trợ Tân Thủ';\nconst NAME_FULL = 'Hỗ Trợ Tân Thủ 4.8';",
     "const ID = 'ho_tro_tan_thu_tm_v8';\nconst NAME = 'Hỗ Trợ Tân Thủ';\nconst NAME_FULL = 'Hỗ Trợ Tân Thủ (bản Huy V8) ' + ((INFO && INFO.goc) || '');", 1),
    # Huy 2026-12-09: lên 6.x thì xóa sạch cài đặt cũ của mod này MỘT lần (chỉ khóa localStorage 'mod:ho_tro_tan_thu_tm_v8:*';
    # không đụng mod khác, save game, sao lưu save, tùy chọn mod trong màn Mods của game). Cờ 'xoa6' ghi sau khi xóa nên bản sau không xóa lại.
    ('xóa cài đặt cũ khi lên 6.x', "const KHOA_DP = null;\n",
     "const KHOA_DP = null;\n"
     "(() => { try { const P = 'mod:' + VA_ID + ':'; if (localStorage.getItem(P + 'xoa6')) return; const ds = [];"
     " for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(P)) ds.push(k); }"
     " for (const k of ds) localStorage.removeItem(k); localStorage.setItem(P + 'xoa6', JSON.stringify({ ver: VER, t: Date.now(), n: ds.length }));"
     " if (ds.length) console.info('[Hỗ Trợ Tân Thủ ' + VER + '] đã xóa ' + ds.length + ' mục cài đặt cũ'); } catch (e) { /* bỏ qua */ } })();\n", 1),
    ('tên trong danh sách mod', "push({\nid: VA_ID, name: 'Hỗ Trợ Tân Thủ', version: VER_GOC",
     "push({\nid: VA_ID, name: 'Hỗ Trợ Tân Thủ (bản Huy)', version: VER_GOC", 1),
    ('không coi chính mình là mod khác', "m.id !== 'ho_tro_tan_thu_hd'", "!/^ho_tro_tan_thu_(hd|tm|tm_v8)$/.test(m.id)", 2),
    ('không coi chính mình là mod trợ lý khác', "!/^ho_tro_tan_thu_hd/.test(m.id", "!/^ho_tro_tan_thu_(hd|tm|tm_v8)/.test(m.id", 2),

    # — cập nhật: tắt kênh có chữ ký của Mèo (sẽ ghi đè bằng bản gốc); bản mới lấy từ repo của Huy (khối CAP_NHAT cuối tệp) —
    ('tắt URL cập nhật của Mèo', "const CN_URL = 'https://raw.githubusercontent.com/anhluanqn1992-star/vktt-mod/main/ho-tro-tan-thu';",
     "const CN_URL = '';   /* bản Huy: không nhận gói của bản gốc; bản mới lấy từ repo của Huy (khối CAP_NHAT cuối tệp) */", 1),
    ('tải gói gốc → báo dùng repo', "async function tai() {\n",
     "async function tai() {\nif (!CN_URL) throw new Error('Bản Huy cập nhật qua thẻ báo của repo GitHub (góc dưới trái). Hoặc tải zip ở github.com/JimmyHuy-Network/van-kiep-tu-tien-mods/releases');\n", 1),
    ('kiểm bản mới → repo', "async function kiemBanMoi(tay) {\nconst api = cnApi(); if (!api) return;",
     "async function kiemBanMoi(tay) {\nif (tay) { if (window.__VKCN && window.__VKCN.kiem) { safe(() => window.__VKCN.kiem()); toast('Đang kiểm bản mới trên GitHub · thẻ báo hiện ở góc dưới trái.'); } else toast('Chưa nạp xong khối kiểm bản mới, thử lại sau vài giây.'); }\nreturn;   /* bản Huy: phần dưới là kênh cập nhật của Mèo, không dùng */\nconst api = cnApi(); if (!api) return;", 1),

    # — báo lỗi trỏ về Huy (phần ghi công / ủng hộ Mèo giữ nguyên) —
    ('lỗi chưa rõ → Huy', "'Chưa rõ nguyên nhân, gửi báo lỗi giúp Mèo 🐱'", "'Chưa rõ nguyên nhân, gửi báo lỗi cho Huy 🐞 (" + ISSUES + ")'", 1),
    ('roll lệch → Huy', "báo Mèo giúp.'", "báo Huy giúp (" + ISSUES + ").'", 1),
    ('nút gửi báo lỗi → GitHub', "r1.append(nutTo('💬 Discord', () => moLink(DISCORD, 'Discord', 'Dán báo lỗi vào ô chat.'), true), nutTo('📘 FB', () => moLink(FB_GROUP, 'nhóm Facebook', 'Dán báo lỗi vào bài viết hoặc bình luận.'), true));",
     "r1.append(nutTo('🐞 GitHub (Huy)', () => moLink('https://" + ISSUES + "/new', 'GitHub của bản Huy', 'Dán báo lỗi vào ô nội dung.'), true));", 1),
    ('cứu hộ → GitHub', "'Đã chép. Dán vào Discord hoặc FB của group.'", "'Đã chép. Dán vào " + ISSUES + "'", 1),
    ('tiêu đề báo lỗi', "'🐞 Báo lỗi Hỗ Trợ Tân Thủ ' + VER_GOC + ' · game '", "'🐞 Báo lỗi Hỗ Trợ Tân Thủ (bản Huy) ' + VER_GOC + ' · gốc Mèo ' + GOC_MEO + ' · game '", 1),

    # — bỏ móc mở khóa dev của bản gốc (gõ 5 lần nút Thêm) —
    ('bỏ móc dev', "if (g.k === 'them') safe(devGo); ", "", 1),

    # — sửa lỗi bản gốc chưa sửa —
    # Tự săn dừng vì đã đủ số lần / thọ thì dừng hẳn, không vào "Chờ bạn" rồi tự chạy lại từ 0.
    ('dừng hẳn khi đủ số lần', "key !== 'thoMin';", "!['thoMin', 'toiDa', 'dungLT'].includes(key);", 1),
    # biDong.an_tuc là Liễm tức (số thô, vd 30), không phải phần trăm: trước bị ×100 / ×400 khi tính điểm.
    ('Liễm tức không ×100', "'An tức': (b.an_tuc || 0) * 100", "'Liễm tức': b.an_tuc || 0", 1),
    ('Liễm tức trong khóa mục tiêu', "['Đột phá', 'Kháng tâm ma', 'An tức', 'Linh lực']", "['Đột phá', 'Kháng tâm ma', 'Linh lực']", 1),
    ('Liễm tức không vào điểm Đột phá', " + (b.an_tuc || 0) * 400", "", 1),

    # — Tự Tông Vụ (them/10-tu-tong.js): móc vào bộ máy Tự săn —
    ('tông vụ: dừng hẳn khi hết việc / cần người quyết', "!['thoMin', 'toiDa', 'dungLT'].includes(key);",
     "!['thoMin', 'toiDa', 'dungLT', 'tmHet', 'tmHan', 'tmKet', 'tmKhong', 'tmTat', 'cdHet', 'cdBc'].includes(key);", 1),
    # 4.13: thẻ báo dừng gộp (san|dung, đếm ×n); chỉ đổi chữ "Tự săn" thành tên chế độ đang chạy.
    ('tông vụ: tên chế độ khi báo dừng', "if (!quiet) { { const LN = notiList();",
     "if (!quiet) { const tenCd = AUTO.mode === 'tong' ? 'Tự tông vụ' : AUTO.mode === 'cd' ? 'Tự cơ duyên' : 'Tự săn'; { const LN = notiList();", 1),
    ('tông vụ: tên chế độ trong thẻ dừng', "notify('san', 'san|dung', 'Tự săn đã dừng' + (nd > 1", "notify('san', 'san|dung', tenCd + ' đã dừng' + (nd > 1", 1),
    ('tông vụ: tên chế độ trong toast dừng', "toast('Tự săn dừng: ' + AUTO.why); } safe(autoSync);", "toast(tenCd + ' dừng: ' + AUTO.why); } safe(autoSync);", 1),
    ('tông vụ: autoStart nhận chế độ', "function autoStart(tiep) {\nconst r = runNow(); if (!r || r.ketThuc) { toast('Chưa vào kiếp.'); return; } AUTO.tamDung = false;\nif (!CFG.sanDang) { CFG.sanDang = 1; saveCfg(); }",
     "function autoStart(tiep, mode) {\nconst r = runNow(); if (!r || r.ketThuc) { toast('Chưa vào kiếp.'); return; } AUTO.tamDung = false; AUTO.choTay = false;\n"
     "if (mode) AUTO.mode = mode; else if (!tiep) AUTO.mode = 'san'; else if (!AUTO.mode) AUTO.mode = CFG.sanDang === 2 ? 'tong' : CFG.sanDang === 3 ? 'cd' : 'san';\n"
     "if ((AUTO.mode === 'tong' || AUTO.mode === 'cd') && !tiep) tongReset(r);\n"
     "if (AUTO.mode === 'cd' && !tiep) cdReset();\n"
     "{ const dang = AUTO.mode === 'tong' ? 2 : AUTO.mode === 'cd' ? 3 : 1; if (CFG.sanDang !== dang) { CFG.sanDang = dang; saveCfg(); } }", 1),
    ('tông vụ: nhật ký bắt đầu', "AUTO.vayOk = !!r.tran?.req?.siegeLock; alog('▶ Bắt đầu săn. Được đánh: ' + Object.keys(CFG.san.mau).filter((k) => CFG.san.mau[k]).map((k) => MUC_TEN[k]).join(', ') + '.');",
     "AUTO.vayOk = !!r.tran?.req?.siegeLock; AUTO.mayTran = null; alog((AUTO.mode === 'tong' ? '▶ Bắt đầu tông vụ. Trận được đánh: ' : AUTO.mode === 'cd' ? '▶ Bắt đầu đi cơ duyên. Trận được đánh: ' : '▶ Bắt đầu săn. Được đánh: ') + Object.keys(CFG.san.mau).filter((k) => CFG.san.mau[k]).map((k) => mucTen(k)).join(', ') + '.');", 1),
    # trận sinh ra từ lựa chọn may rủi mod vừa chọn (trong việc tông): game dự đoán thắng thì đánh luôn, trừ khi thua là tử trận
    ('tông vụ: trận từ lựa chọn may rủi', "if (!d.thang) { for (const i of yen(() => (r.tran.dich || []).flatMap((x) => [x.id, x.ma, x.goc, x.enemyId].filter(Boolean)), []) || []) AUTO.skipEnemy[i] = 1; alog(",
     "if ((AUTO.mode === 'tong' || AUTO.mode === 'cd') && CFG.tm.mayDanh && AUTO.mayTran && d.thang && ((Number(r.nam) || 0) - (AUTO.mayTran.nam || 0)) < 0.25) { const MT = AUTO.mayTran;\n"
     "if (!MT.xet) { MT.xet = true; const B = C('balance/combat'); const tuInj = Number(B.DEATH_INJURY_FROM ?? 2); const thg = Number(nv.thuongThe) || 0;\n"
     "const rl = yen(() => (r.tran.dich || []).filter((x) => !x.daNga && !x.chet).map((x) => Number(x.canhGioi) || 0), []) || [];\n"
     "const gap = safe(() => C('combat/result').deathByRealmGap(nv.canhGioi, rl), false);\n"
     "const khT = safe(() => r.tran.ta.khiHuyetToiDa, 0); const mmY = Number(CFG.san.mauMin ?? 50); const mauThap = !!(khT && mmY > 0 && (d.khiHuyetThapNhat || 0) / khT * 100 < mmY);\nMT.chet = mauThap ? 'máu dự đoán tụt dưới ' + mmY + '%' : thg >= tuInj - 1 ? 'đang bị thương (mức ' + thg + '), thua là dễ tử trận' : gap ? 'địch hơn mình từ ' + (B.DEATH_REALM_GAP ?? 2) + ' đại cảnh giới, thua là tử trận' : '';\n"
     "alog(MT.chet ? '🎲 Trận từ lựa chọn may rủi nhưng ' + MT.chet + ': theo luật thường (thua thì bỏ chạy).' : '🎲 Trận từ lựa chọn may rủi, game dự đoán thắng: đánh luôn, không bỏ chạy.'); }\n"
     "if (!MT.chet) { if (d.duocTocChien) { alog('⚔ Tốc chiến.'); g.tocChienTran(); return; }\n"
     "const AM = tuDanhMod(); if (!AM || typeof g.hanhDongTran !== 'function') return autoStop('Trận từ lựa chọn may rủi: game không cho tốc chiến và không tìm thấy ⚡ Tự của game. Mời đạo hữu tự đánh.');\n"
     "if (!r.tran.daGiaoChien) { AUTO.tdN = 0; g.hanhDongTran({ loai: 'giao_chien' }); return 400; }\n"
     "if (++AUTO.tdN > 400) return autoStop('Trận kéo quá dài, mời đạo hữu xem.');\n"
     "const a = safe(() => AM.nextAutomatedAction(r.tran, ctxNow().content, TU_DANH), null); if (a) safe(() => g.hanhDongTran(a)); return 350; } }\n"
     "if (!d.thang) { for (const i of yen(() => (r.tran.dich || []).flatMap((x) => [x.id, x.ma, x.goc, x.enemyId].filter(Boolean)), []) || []) { AUTO.skipEnemy[i] = 1; (AUTO.thuaTD = AUTO.thuaTD || {})[i] = 1; } alog(", 1),
    ('tông vụ: quên trận may rủi khi xong sự kiện', "AUTO.daDem = false; g.closeEncounter(); AUTO.hunting = false; AUTO.ht = null;",
     "AUTO.daDem = false; g.closeEncounter(); AUTO.hunting = false; AUTO.ht = null; AUTO.mayTran = null;", 1),
    ('tông vụ: sự kiện của việc tông', "const ch = ch0.filter((c) => !bad.includes(c));\n",
     "const ch = ch0.filter((c) => !bad.includes(c));\nif (AUTO.mode === 'tong') { const w = tongEncounter(v, ch, r, g); if (w !== undefined) return w; }\n"
     "if (AUTO.mode === 'cd') { const w = cdEncounter(v, ch, r, g); if (w !== undefined) return w; }\n", 1),
    # Truy đuổi: con game vừa báo thua thì không quay lại đánh (trước: bỏ chạy → bị đuổi → quay lại đánh đúng con đó);
    # tông vụ đang ở trong sơn môn thì làm tiếp việc trong tông.
    ('tông vụ: truy đuổi', "if (r.truyDuoi && typeof g.turnOnPursuer === 'function' && !yen(() => g.turnBackBlock(), 'x') && AUTO.danhTra !== r.nam) { AUTO.danhTra = r.nam; AUTO.danhTraT = Date.now(); alog('↩ Bị ' + (yen(() => r.truyDuoi.ten || r.truyDuoi.enemyId) || 'kẻ lạ') + ' đuổi: quay lại đánh trả.'); g.turnOnPursuer(); return 500; }\nif (r.truyDuoi) return autoStop('Đang bị truy đuổi sau khi bỏ chạy. Mời đạo hữu tự xử lý (đi xa, vào thành, hoặc đánh).');",
     "const tdTen = (td) => (td && td.ten) || safe(() => ctxNow().content.enemies.get(td.enemyId)?.ten, null) || 'kẻ lạ';\n"
     "const tdThua = (td) => { const T0 = AUTO.thuaTD || {}; return !!(td && (T0[td.enemyId] || (td.kem || []).some((k) => T0[k.enemyId]))); };\n"
     "if (r.truyDuoi && tdThua(r.truyDuoi) && AUTO.tdBao !== r.nam) { AUTO.tdBao = r.nam; alog('🏃 Bị ' + tdTen(r.truyDuoi) + ' đuổi: con này vừa bị game báo thua, không quay lại đánh.'); }\n"
     "const smTd = (typeof r.flags?.mon_phai === 'string' && r.flags.mon_phai) || r.tongMon?.slot; const trongTong = !!(r.truyDuoi && AUTO.mode === 'tong' && smTd && r.viTri === smTd);\n"
     "if (r.truyDuoi && !trongTong && !tdThua(r.truyDuoi) && typeof g.turnOnPursuer === 'function' && !yen(() => g.turnBackBlock(), 'x') && AUTO.danhTra !== r.nam) { AUTO.danhTra = r.nam; AUTO.danhTraT = Date.now(); alog('↩ Bị ' + tdTen(r.truyDuoi) + ' đuổi: quay lại đánh trả.'); g.turnOnPursuer(); return 500; }\n"
     "if (r.truyDuoi && !trongTong) return autoStop('Đang bị truy đuổi sau khi bỏ chạy. Mời đạo hữu tự xử lý (đi xa, vào thành, hoặc đánh).' + (AUTO.mode === 'tong' ? ' Tông vụ chỉ làm tiếp khi đang ở trong sơn môn.' : ''));\n"
     "if (trongTong && AUTO.tdTong !== Math.floor(r.nam * 4)) { AUTO.tdTong = Math.floor(r.nam * 4); alog('🏃 Đang bị truy đuổi nhưng ở trong sơn môn: làm tiếp việc trong tông, không đi nơi khác.'); }", 1),
    ('tông vụ: không đi bán giữa chừng', "if (CFG.san.banTiem && !BAN.on && (AUTO.baoTui", "if (AUTO.mode === 'san' && CFG.san.banTiem && !BAN.on && (AUTO.baoTui", 1),
    ('tông vụ: không săn, không tính số lần săn', "toast('⚠ Tu vi đã đầy: săn tiếp chỉ được linh thạch và đồ rơi.'); } }\n",
     "toast('⚠ Tu vi đã đầy: săn tiếp chỉ được linh thạch và đồ rơi.'); } }\nif ((AUTO.mode === 'tong' || AUTO.mode === 'cd') && Number(CFG.san.dungLT) > 0 && !BY.dungLT && (Number(nv.linhThach) || 0) >= Number(CFG.san.dungLT)) return autoStop('Đã có đủ ' + num(CFG.san.dungLT) + ' linh thạch.', false, 'dungLT');   /* 8.3.5: dừng khi đủ linh thạch áp cả tông vụ / cơ duyên */\nif (AUTO.mode === 'tong') return tongStep(r, nv, g);\nif (AUTO.mode === 'cd') return cdStep(r, nv, g);\n", 1),
    ('tông vụ: bế quan trấn thủ', "if (r.active) {\nconst v = g.encounterView(); if (!v) return autoStop('Sự kiện lạ, không đọc được.');",
     "if (r.active) {\nif (AUTO.mode === 'tong' && r.active.waiting && r.active.waiting.kind === 'be_quan') { const w = tmBeQuan(r, g); if (w !== undefined) return w; }\nconst v = g.encounterView(); if (!v) return autoStop('Sự kiện lạ, không đọc được.');", 1),
    ('tông vụ: chờ bạn mà còn truy đuổi', "if (r.active || r.tran || r.bienCo || r.truyDuoi || r.realmTrip) return; AUTO.choTay = false; autoStart(true);",
     "if (r.active || r.tran || r.bienCo || r.realmTrip) return; if (r.truyDuoi) { const sm0 = (typeof r.flags?.mon_phai === 'string' && r.flags.mon_phai) || r.tongMon?.slot; if (!(AUTO.mode === 'tong' && sm0 && r.viTri === sm0)) { const w = 'Chờ hết truy đuổi: đi xa, vào thành hoặc đánh, xong mod tự chạy tiếp' + (AUTO.mode === 'tong' ? ' (hoặc về tới sơn môn)' : '') + '.'; if (AUTO.why !== w) { AUTO.why = w; alog('⏸ ' + w); safe(autoBadge); } return; } } AUTO.choTay = false; autoStart(true);", 1),
    # Ở tông ma, bỏ chạy giữa việc của tông là tội: không tự chạy.
    ('tông vụ: không bỏ chạy giữa việc tông ma', "if (!t || CFG.san.chay !== 'tu' || !A.giaBoChay) return autoStop('Game dự đoán THUA trận này. Mời đạo hữu tự xử lý (nút Bỏ chạy trong trận).');\n",
     "if (!t || CFG.san.chay !== 'tu' || !A.giaBoChay) return autoStop('Game dự đoán THUA trận này. Mời đạo hữu tự xử lý (nút Bỏ chạy trong trận).');\n"
     "if (c && safe(() => tongLaMa(c), false) && safe(() => fn('world/bounty', 'viecDangLam')(c), null)) return autoStop(ld + ', nhưng đang làm việc của tông ma đạo: bỏ chạy giữa việc tông là tội. Mod không tự bỏ chạy, mời đạo hữu tự quyết (đánh tiếp hoặc chạy).', false, 'tmManh');\n", 1),
    # Bế quan (dưỡng thương, lịch luyện đầy…) không quá hạn việc đang nhận / tông giao; số năm khớp mốc game cho.
    ('bế quan theo hạn việc', "const yy = Math.min(y, Number(cb.namToiDa) || y); if (Number(cb.rentPerYear || 0) * yy > (Number(nv.linhThach) || 0)) { alog('🧘 Không đủ linh thạch thuê chỗ bế quan.'); return false; }\nconst ok = safe(() => { g.beQuan(); if (runNow().active?.id !== 'ev.be_quan') return false; g.choose(0); if (runNow().active?.waiting?.kind !== 'be_quan') return false; g.nhapDinh({ nam: yy, dan: [] }); if (runNow().active?.waiting?.kind === 'be_quan') safe(() => g.nhapDinh(null)); return true; }, false);",
     "{ const H = safe(bqHan, null); if (H && H.y < y) { if (H.y < 1 / 12) { if (AUTO.bqHanBao !== H.ten + '|' + Math.floor(runNow().nam * 12)) { AUTO.bqHanBao = H.ten + '|' + Math.floor(runNow().nam * 12); alog('🧘 Không bế quan (' + why + '): ' + H.ten + ' sắp hết hạn.'); } return false; }\n"
     "alog('🧘 Bế quan ngắn lại còn ' + yrs(H.y) + ' cho kịp hạn ' + H.ten + '.'); y = H.y; } }\n"
     "let yy = Math.min(y, Number(cb.namToiDa) || y);\n"
     "{ const moc = (Array.isArray(cb.moc) ? cb.moc : []).map(Number).filter((x) => x > 0).sort((a, b) => a - b); if (moc.length && !moc.some((x) => Math.abs(x - yy) < 1e-6)) {\n"
     "let m0 = moc.filter((x) => x <= yy + 1e-6).pop(); if (m0 === undefined) { const H2 = safe(bqHan, null); const m2 = moc.find((x) => x >= yy - 1e-6); if (m2 !== undefined && m2 <= (Number(cb.namToiDa) || Infinity) && (!H2 || m2 <= H2.y) && !(max && max - nv.tuoi - m2 < Math.max(Number(CFG.san.thoMin) || 0, 1))) m0 = m2; }\n"
     "if (m0 === undefined) { alog('🧘 Không bế quan (' + why + '): mốc ngắn nhất game cho (' + yrs(moc[0]) + ') dài hơn ' + yrs(yy) + ' được phép.'); return false; } yy = m0; } }\n"
     "if (Number(cb.rentPerYear || 0) * yy > (Number(nv.linhThach) || 0)) { alog('🧘 Không đủ linh thạch thuê chỗ bế quan.'); return false; }\n"
     "const ok = safe(() => { g.beQuan(); if (runNow().active?.id !== 'ev.be_quan') return false; g.choose(0); if (runNow().active?.waiting?.kind !== 'be_quan') return false; g.nhapDinh({ nam: yy, dan: [] }); if (runNow().active?.waiting?.kind === 'be_quan') { safe(() => g.nhapDinh(null)); return false; } return true; }, false);", 1),
    # Tab Tự động → Tự Săn chỉ hiện các mục có key trong danh sách parts (section() lúc này chỉ ghi lại, không vẽ). 6.0.0 quên bước này nên 2 mục không hiện.
    ('tông vụ: thêm mục vào tab Tự Săn', "parts: [['td', ['td_san', 'td_cd']], ['nk', ['td_nk'], '_gap']]", "parts: [['td', ['td_san', 'td_tm', 'td_cdh', 'td_dan', 'td_cd']], ['nk', ['td_nk'], '_gap']]", 1),
    ('tông vụ: mục trong tab Tự động', "}, true));\na.append(section('td_cd', '🛠 Nâng cao'", "}, true));\nhuyTongMuc(a, ctx, again);\nhuyCdMuc(a, ctx, again);\nhuyDanMuc(a, ctx);\na.append(section('td_cd', '🛠 Nâng cao'", 1),

    # (6.0.2 có 2 vá chống nhân nút Bán nhanh; từ gốc 4.13 Mèo đã tự gỡ nút/khung thừa trong ganNutBan nên bỏ.)

    # Khung "Bán nhanh (mod)" nằm trong Túi đồ của game, ngoài vùng có CSS .htt-ii của mod → svg biểu tượng (inkify) không có cỡ,
    # phình theo bề rộng (238px), làm khung trống lớn và nút Bán/Xem lọc/Đóng lệch, đè nhau (Huy báo, đo trong game 2026-12-09).
    # 6.0.4: biểu tượng trỏ tới symbol không có trong trang (sprite của mod chỉ nạp trong cửa sổ mod) thì bỏ hẳn; nút cùng cỡ 32px, chữ cạnh icon (inline-flex); dòng mô tả display:block để chữ và icon 🔒 chảy liền.
    ('khung Bán nhanh: cỡ biểu tượng', "safe(() => inkify(k)); b.parentNode.insertBefore(k, b.nextSibling); }",
     "safe(() => inkify(k)); for (const s of k.querySelectorAll('svg')) { const u = s.querySelector('use'); const id = u && (u.getAttribute('href') || '').replace(/^#/, ''); if (u && !document.getElementById(id)) { const em = Object.keys(EMO).find((q) => 'htt-i-' + EMO[q] === id); s.replaceWith(em || ''); continue; } s.setAttribute('width', '1.15em'); s.setAttribute('height', '1.15em'); s.style.cssText = 'width:1.15em;height:1.15em;flex:none;vertical-align:-.2em;display:inline-block'; }\n"
     "for (const r of k.children) { if (r.style.display === 'flex') { r.style.flexWrap = 'wrap'; r.style.alignItems = 'center'; for (const x of r.children) x.style.cssText += ';display:inline-flex;align-items:center;justify-content:center;gap:4px;box-sizing:border-box;width:auto;height:32px;min-height:32px;margin:0;padding:0 10px;line-height:1;flex:none;white-space:nowrap'; } else r.style.cssText += ';display:block;white-space:normal;line-height:1.45'; }\n"
     "b.parentNode.insertBefore(k, b.nextSibling); }", 1),

    # — 🛒 Món nên kiếm (them/30-mon-nen-kiem.js): mục dưới nút Tự xếp, dùng chính hàm điểm của Tự xếp —
    ('món nên kiếm: móc vào Kinh mạch', "a.append(runBtn, say, tom, tuyChon);\n",
     "a.append(runBtn, say, tom, tuyChon);\nsafe(() => huyMonNenKiem(a, ctx, { K, ct, nv, mt, MT, diem, tinh, cs, DV, moc, ban, tranh: cheNghich === 'tranh' }));\n", 1),

    # — Luân hồi nâng cao (them/50-luan-hoi.js): roll thêm tu vi/năm tối thiểu, tông môn khởi đầu; Thử tối đa 0 = không giới hạn —
    ('luân hồi: điều kiện thêm', "if (R0.tc.length && !R0.tc.includes(nv.theChat)) return false; return true; };",
     "if (R0.tc.length && !R0.tc.includes(nv.theChat)) return false;\n"
     "if (!rrTmMatch(nv.__tm || nv.tm)) return false; if (Number(R0.tuMin) > 0) { const tv = rrTv(nv); if (tv === null || tv < Number(R0.tuMin) - 1e-9) return false; } return true; };", 1),
    ('luân hồi: mô tả có tu vi/năm, tông', "return (d?.ten || nv.linhCan?.pham || '?') + ' (' + (nv.linhCan?.he || []).map((h) => HE_TEN[h] || h).join('–') + ') · ' + (tc?.ten || nv.theChat || '?'); };",
     "const td = rrTd(nv); return (d?.ten || nv.linhCan?.pham || '?') + ' (' + (nv.linhCan?.he || []).map((h) => HE_TEN[h] || h).join('–') + ') · ' + (tc?.ten || nv.theChat || '?')"
     " + (() => { const t = nv.__tvn || nv.tvn; return t && t.v !== null ? ' · tu luyện ' + num(t.v, 1) + ' tu vi/năm' : (td !== null ? ' · tốc độ ×' + num(td, 2) : ''); })()"
     " + (() => { const t = nv.__tm || nv.tm; return t ? (t.co ? ' · 🏯 ' + (t.ten || 'có tông') + (t.ma === true ? ' (tà/ma)' : t.phe === 'chinh' ? ' (chính)' : t.phe === 'trung_lap' ? ' (trung lập)' : ' (chưa rõ phe)') : ' · không tông') : ''; })(); };", 1),
    ('luân hồi: kiếp thử ghi tông, tu vi/năm', "const run = safe(() => kr.createRun(TT.game.env, structuredClone(TT.state().meta), { ...opts0, seed }), null); return run ?",
     "const run = safe(() => kr.createRun(TT.game.env, structuredClone(TT.state().meta), { ...opts0, seed }), null); if (run) safe(() => { run.nhanVat.__tm = rrTm(run); run.nhanVat.__tvn = rrTvn(run); }); return run ?", 1),
    ('luân hồi: thử tối đa 0 = không giới hạn', "const max = Math.max(1, Math.min(5000, Number(CFG.reroll.toiDa) || 200));",
     "const n0 = Number(CFG.reroll.toiDa); const max = n0 === 0 ? Infinity : Math.max(1, Math.floor(n0) || 200);", 1),
    ('luân hồi: ô thử tối đa nhận 0', "soO(() => R0.toiDa, (v) => { R0.toiDa = v; }, 1, 5000)", "soO(() => R0.toiDa, (v) => { R0.toiDa = v; }, 0, 1000000)", 1),
    ('luân hồi: chữ thử tối đa', "'Thử đủ số lần này mà chưa đạt thì dừng để bạn nới yêu cầu.'", "'Thử đủ số lần này mà chưa đạt thì dừng để bạn nới yêu cầu. 0 = không giới hạn: thử đến khi đạt hoặc bạn bấm dừng.'", 1),
    ('luân hồi: nới cả điều kiện thêm', "if (R0.he.length) { R0.he = []; saveCfg(); return 'bỏ yêu cầu hệ'; }\nreturn ''; };",
     "if (R0.he.length) { R0.he = []; saveCfg(); return 'bỏ yêu cầu hệ'; }\nreturn huyRrNoi(); };", 1),
    ('luân hồi: mẫu ước tính có tông, tu vi/năm', "if (x) list.push({ linhCan: x.nv.linhCan, theChat: x.nv.theChat });",
     "if (x) list.push({ linhCan: x.nv.linhCan, theChat: x.nv.theChat, td: rrTd(x.nv), tvn: x.nv.__tvn, tm: x.nv.__tm });", 1),
    # 7.2.0 (như 5.0.3): bỏ chạy ném đồ không ném món thuộc bộ kinh mạch / build, kể cả khi tắt tự khóa
    ('bỏ chạy: giữ món bộ / build', "const locked = new Set(nv.lockedItems || []); const items = Object.entries(t.ta.tui || {})",
     "const locked = new Set([...(nv.lockedItems || []), ...(safe(() => [...boMon(nv).keys()], []) || []), ...BUILD_OWNER.protectedIds(), ...(safe(() => [...huyGiuThem(c).keys()], []) || [])]); const items = Object.entries(t.ta.tui || {})", 1),   # 8.3.5: thêm build mẫu / yêu thích / đơn tông (huyGiuThem, them/32)
    # 7.2.5 (test 7.2.4: ném cả Sinh Cơ Đan, Hoàn Hồn Đan, Toái Bích Đan): món "đồ đang cần" (giuChac: chữa thương, vật theo kiếp, đan đột phá…) ném SAU CÙNG
    ('bỏ chạy: ném đồ cần giữ sau cùng', "x.it.loai !== 'lenh_bai').sort((p, q) => p.it.gia - q.it.gia);",
     "x.it.loai !== 'lenh_bai').sort((p, q) => (huyNemSau(c, p.id) - huyNemSau(c, q.id)) || p.it.gia - q.it.gia);", 1),
    # 7.2.0: ⚡ Chọn nhanh theo đường tu (them/51-chon-nhanh.js) trước nhóm Linh căn
    ('luân hồi: chọn nhanh', "b.append(nhom('Linh căn (chọn một hay nhiều)',", "safe(() => huyRrNhanh(b, ctx, R0, again));\nb.append(nhom('Linh căn (chọn một hay nhiều)',", 1),
    ('luân hồi: mục thêm sau Thể chất', "const est = btn(RR.mauBusy ? '⏳ Đang ước tính… '",
     "safe(() => huyRrMuc(b, ctx, R0, ML, pc, togg, rate, again));\nconst est = btn(RR.mauBusy ? '⏳ Đang ước tính… '", 1),
    # — 8.10.0 (Huy 2026-12-17): ⚡ Dò nhanh ở Luân hồi (them/52-do-nhanh.js; cách làm của Mèo Lão Tổ, 4.32): lọc nhanh bằng hàm game, chỉ nhận kiếp thật đã dựng lại —
    ('dò nhanh: rrMake nhận seed cho trước', "const rrMake = (kr, opts0) => { const seed = safe(() => kr.newRunSeed(), null) ?? Math.floor(Math.random() * 2 ** 31);",
     "const rrMake = (kr, opts0, s0) => { const seed = s0 ?? safe(() => kr.newRunSeed(), null) ?? Math.floor(Math.random() * 2 ** 31);", 1),
    ('dò nhanh: vòng roll', "while (RR.tried < max && !RR.stop) {\nfor (let k = 0; k < 6 && RR.tried < max; k++) {\n",
     "let HN = huyRrNhanhVao(kr, opts0, ctx, max); let maxE = HN ? HN.max : max; RR.max = maxE;\n"
     "while (RR.tried < maxE && !RR.stop) {\n"
     "if (HN) { const st = huyRrVongNhanh(kr, opts0, ctx, HN.N, maxE); if (st === 'cu') { HN = null; maxE = Math.min(maxE, Math.max(max, 20000)); RR.max = maxE; } }\n"
     "else for (let k = 0; k < 6 && RR.tried < maxE; k++) {\n", 1),
    ('dò nhanh: vẽ lại thưa khi chạy nhanh', "if (RR.found) break; safe(after); await tick();\n}\nRR.busy = false;",
     "if (RR.found) break; if (!HN || huyRrVe()) safe(after); await tick();\n}\nRR.tps = RR.tried / Math.max(0.05, (performance.now() - (RR.t0 || performance.now())) / 1000);\nRR.busy = false;", 1),
    ('dò nhanh: nhật ký ghi dò nhanh', "act('thử tư chất ' + RR.tried + ' lần' + (RR.found ? ', đạt' : ''));",
     "act('thử tư chất ' + RR.tried + ' lần' + (RR.nhanh ? ' (dò nhanh)' : '') + (RR.found ? ', đạt' : ''));", 1),
    ('dò nhanh: mẫu ước tính nhanh', "const opts0 = rrOpts(); const list = [];\nfor (let i = 0; i < 300; i++)",
     "const opts0 = rrOpts(); const list = [];\nif (huyRrDungNhanh()) { const okN = await huyRrMauNhanh(ctx, after, kr, opts0); if (okN) { RR.mauBusy = false; safe(after); return; } }\nfor (let i = 0; i < 300; i++)", 1),
    ('dò nhanh: nhãn tiến độ mẫu', "'⏳ Đang ước tính… ' + (RR.mau?.done || 0) + '/300'", "'⏳ Đang ước tính… ' + (RR.mau?.done || 0) + '/' + (RR.mau?.tong || 300)", 2),
    ('dò nhanh: nhãn nút ước tính', "'📊 Ước tính tỉ lệ (thử mẫu 300 kiếp)'", "'📊 Ước tính tỉ lệ (' + (huyRrDungNhanh() ? 'mẫu 3000 kiếp, dò nhanh' : 'thử mẫu 300 kiếp') + ')'", 1),
    ('luân hồi: (v) => togg(R0.he, v)', '(v) => togg(R0.he, v)', '(v) => { togg(R0.he, v); again(); }', 1),
    ("luân hồi: hang('Cách xét hệ',", "hang('Cách xét hệ',", "R0.he.length ? hang('Cách xét hệ',", 1),
    ('luân hồi: })), R0.he.length ? row(x', "})), R0.he.length ? row(xoa('he'))", "})) : null, R0.he.length ? row(xoa('he'))", 1),
    ('luân hồi: R0.toiDa = v; }, 0, 10000', 'R0.toiDa = v; }, 0, 1000000)', 'const doi = (Number(R0.toiDa) === 0) !== (v === 0); R0.toiDa = v; if (doi) again(); }, 0, 1000000)', 1),
    ('luân hồi: CFG.reroll.doKho = v; RR.', 'CFG.reroll.doKho = v; RR.mau = null; saveCfg();', 'CFG.reroll.doKho = v; RR.mau = null; saveCfg(); again();', 1),
    ("luân hồi: b.append(batTat('Chọn xuấ", "b.append(batTat('Chọn xuất thân kiếp sau'", "if (['hardcore', 'oneLife'].includes(rrOpts().difficulty)) { b.append(el('div', S.sub, 'Độ khó này không dùng Thiên Mệnh khi tạo kiếp.')); return; }\nif (Number(m.moKhoa?.['mo_khoa.chon_xuat_than']) > 0) b.append(batTat('Chọn xuất thân kiếp sau'", 1),
    ('luân hồi: if (CFG.reroll.xtChon) { ', 'if (CFG.reroll.xtChon) { const KQ', "if (CFG.reroll.xtChon || !(Number(m.moKhoa?.['mo_khoa.chon_xuat_than']) > 0)) { const KQ", 1),
    ('luân hồi: const coQ = !!(m.moKhoa |', 'const coQ = !!(m.moKhoa || {})[KQ];', 'const coQ = Number(m.moKhoa?.[KQ]) > 0;', 1),
    ("luân hồi: const XT = fn('progress/l", "const XT = fn('progress/luan_hoi', 'xuatThanDaMo');", "if (!coQ) { b.append(w); return; }\nconst XT = fn('progress/luan_hoi', 'xuatThanDaMo');", 1),
    ('dò nhanh: công tắc trong Luân hồi', "b.append(nhom('Thử', hang('Thử tối đa (lần)',", "safe(() => huyRrNhanhBat(b, again));\nb.append(nhom('Thử', hang('Thử tối đa (lần)',", 1),
    ('dò nhanh: hiện tốc độ', "res.append(el('div', S.sub, 'Lượt này: ' + RR.tried + ' lần · Tổng đã thử: ' + num(R0.tong) + ' lần'));",
     "res.append(el('div', S.sub, 'Lượt này: ' + RR.tried + ' lần · Tổng đã thử: ' + num(R0.tong) + ' lần' + (RR.nhanh ? ' · ⚡ dò nhanh ~' + num(Math.round(RR.tps || 0)) + ' lần/giây' : '') + (RR.max && RR.max !== Infinity && RR.busy ? ' · tối đa ' + num(RR.max) : '')));", 1),
    # 5.0.3 tm4-1645: xuất thân không có mục mua (mở sẵn) thì mk.get(...) là undefined → ném lỗi ×38 vào nhật ký lỗi mỗi lần vẽ.
    ('luân hồi: xuất thân mở sẵn không ném lỗi', "const gia = safe(() => mk.get(muaK).nac[0].gia, null);",
     "const q0 = mk && mk.get ? mk.get(muaK) : null; const gia = q0 && q0.nac && q0.nac[0] ? q0.nac[0].gia : null;", 1),

    # — ♻ Đặt lại mọi cài đặt (them/60-dat-lai.js) —
    ('đặt lại: saveCfg chờ tải lại', "const saveCfg = () => lsSet('cfg', CFG);", "const saveCfg = () => { if (globalThis.__HTT_RESET) return; lsSet('cfg', CFG); };", 1),
    ('đặt lại: nút ở mục Mã cài đặt', "}, false, 'Xuất · Nhập mã cài đặt'));", "safe(() => huyResetNut(b));\n}, false, 'Xuất · Nhập mã cài đặt · Đặt lại mọi cài đặt'));", 1),

    # — Thống kê riêng theo chế độ (them/70-thong-ke.js) —
    ('thống kê: thêm cống hiến, việc, phần DCTH', "const newStat = () => ({ thang: 0,", "const newStat = () => ({ ch: 0, viec: 0, t0: Date.now(), tlr0: tlrThem(), thang: 0,", 1),
    ('thống kê: đọc cống hiến, việc đang nhận', "const now = { tv: Number(nv.tuVi) || 0,", "const now = { ch: Number(nv.congHien) || 0, vn: (r.viecNhan || []).map((x) => x && x.id).filter(Boolean), tv: Number(nv.tuVi) || 0,", 1),
    ('thống kê: cộng cống hiến, đếm việc xong', "if (L) { if (now.tv > L.tv) S2.tuVi += now.tv - L.tv;",
     "if (L && Array.isArray(L.vn)) { const conV = new Set(now.vn); for (const id of L.vn) if (!conV.has(id)) S2.viec = (S2.viec || 0) + 1; }\n"
     "if (L) { S2.ch = (S2.ch || 0) + (now.ch - (L.ch ?? now.ch)); if (now.tv > L.tv) S2.tuVi += now.tv - L.tv;", 1),
    ('thống kê: bảng có cống hiến, việc, DCTH', "box.append(g3);\nconst list = (m) =>", "safe(() => huyStatThem(box, o, s2));\nbox.append(g3);\nconst list = (m) =>", 1),
    ('thống kê: bộ đếm riêng từng chế độ, Chạy lượt mới thì xóa', "if (!AUTO.st) AUTO.st = newStat(); AUTO.st.last = null;",
     "AUTO.stM = AUTO.stM || {}; if (!tiep || !AUTO.stM[AUTO.mode]) AUTO.stM[AUTO.mode] = newStat(); AUTO.st = AUTO.stM[AUTO.mode]; AUTO.st.last = null;", 1),
    ('thống kê: xóa nhật ký xóa cả bộ đếm chế độ', "AUTO.log = []; AUTO.st = AUTO.on ? newStat() : null;", "AUTO.log = []; AUTO.stM = {}; AUTO.st = AUTO.on ? newStat() : null; if (AUTO.st) AUTO.stM[AUTO.mode] = AUTO.st;", 1),

    # — Bảng đan, báo hết đan, dùng đan trong trận (them/25-bang-dan.js) —
    ('đan: báo hết đan trong nhịp kiểm', "NOTI_LIVE = new Set();\ntry {\nconst W = ['tim', 'canh'];", "NOTI_LIVE = new Set();\ntry {\nsafe(() => danBao(ctx));\nconst W = ['tim', 'canh'];", 1),
    ('đan: trận tự đánh dùng đan theo cài đặt', "AM.nextAutomatedAction(r.tran, ctxNow().content, TU_DANH)", "AM.nextAutomatedAction(r.tran, ctxNow().content, tuDanhCfg())", 2),

    # — lỗi đã biết (rà soát 2026-12-09, lỗi 3), gốc 4.13 vẫn còn: đang mở Tàng Kinh Các / bảo khố tông (shopView có offering, hoặc tiền là
    #   cống hiến) thì shopSellBulk của game là NỘP vào kho tông chứ không phải bán lấy linh thạch. Nút Bán nhanh của mod không được chạy ở đó.
    ('bán: không bán ở Tàng Kinh Các (= nộp)', "if (r.active && !safe(() => G().shopView(), null)) return 'đang mở một sự kiện, xong việc rồi bán'; return ''; };",
     "if (r.active && !safe(() => G().shopView(), null)) return 'đang mở một sự kiện, xong việc rồi bán';\n"
     "if (r.active) { const sv = safe(() => G().shopView(), null); if (sv && (sv.offering || (sv.currency && sv.currency !== 'linh_thach'))) return 'đang ở ' + (sv.title || 'kho tông môn') + ': ở đây bán là NỘP lấy cống hiến, ra tiệm thường rồi bán'; } return ''; };", 1),
    ('bán: chuyến bán không bán ở Tàng Kinh Các', "if (r.active) { if (r.active.done || r.active.waiting || !safe(() => g.shopView(), null)) return null; const F = banLoc(BAN.why === 'tay');",
     "if (r.active) { if (r.active.done || r.active.waiting || !safe(() => g.shopView(), null)) return null;\n"
     "{ const sv = safe(() => g.shopView(), null); if (sv && (sv.offering || (sv.currency && sv.currency !== 'linh_thach'))) { BAN.thu[r.viTri + '|' + r.active.id] = 1; alog('🏪 ' + (sv.title || 'Kho tông môn') + ' không phải tiệm (bán ở đây là nộp lấy cống hiến): bỏ qua.'); safe(() => g.leaveShop()); if (runNow().active) safe(() => g.closeEncounter()); return 500; } }\n"
     "const F = banLoc(BAN.why === 'tay');", 1),

    ('thống kê: nhãn lượt theo chế độ', "s2.lan + ' lượt săn · '", "s2.lan + ' lượt ' + (s2 === (AUTO.stM || {}).tong ? 'tông vụ' : s2 === (AUTO.stM || {}).cd ? 'cơ duyên' : 'săn') + ' · '", 1),

    # — chỗ cắm phần thêm của Huy —
    # — hiệu năng: xếp hạng thiên hạ chỉ tính ngầm khi dòng xếp hạng đang ở trên màn. Trước đây cứ mỗi 5 năm trong game là mod tính lại sức
    #   của mọi tu sĩ dù panel đóng, trong khi kết quả chỉ hiện ở mục Nhân vật. Số đã tính vẫn giữ (CFG.hangCl) nên dừng giữa chừng không mất công. —
    ('xếp hạng: chỉ tính ngầm khi đang xem', "const buoc = () => { if (HANG.nen && hangBan()) {",
     "const buoc = () => { if (HANG.nen && !hangXem()) { HANG.busy = false; return; } if (HANG.nen && hangBan()) {", 1),
    ('xếp hạng: nhịp ngầm', "const hangBan = () =>", "const hangXem = () => !!document.querySelector('.htt-root .htt-xh');\nconst hangBan = () =>", 1),
    ('xếp hạng: bỏ nhịp khi không xem', "if (HANG.busy || hangBan()) return; const c = ctxNow();", "if (HANG.busy || !hangXem() || hangBan()) return; const c = ctxNow();", 1),
    ('Hé lộ: chỉ quét khi game đổi DOM', "new MutationObserver(() => { if (HL_RAF) return; HL_RAF =", "new MutationObserver((ms) => { if (HL_RAF || !huyDomGame(ms)) return; HL_RAF =", 1),
    ('móc khởi động', "ready(tt, mod) {\nTT = tt; MOD = mod;\n",
     "ready(tt, mod) {\nTT = tt; MOD = mod;\nBUILD_OWNER.setOpen(() => moMuc(['tl', 'km']));\nBUILD_OWNER.protect(() => safe(() => huyBuildGiu(ctxNow()), new Set()));\nBUILD_OWNER.setShopScan(vdBuildQuet);\nsetTimeout(() => { for (const f of HUY_KHOI) safe(() => f(tt, mod)); }, 0);\n", 1),
    # 7.0.0 (test 2026-12-09): game.duKienTran có kết quả "địch tháo chạy" (thang = false, ketQua.enemyFled) = không thua:
    # game cho tốc chiến, tốc chiến buông tha và nhặt nửa chiến lợi phẩm. Bản gốc coi là thua → bỏ chạy / dừng nhầm.
    ('trận: địch tháo chạy không phải thua', "if (!d.thang) { for (const i of yen(",
     "if (!d.thang && !(d.ketQua && d.ketQua.enemyFled)) { for (const i of yen(", 1),
    ('trận: lời tốc chiến khi địch tháo chạy', "alog('⚔ Tốc chiến (game dự đoán thắng).'); g.tocChienTran(); return;",
     "alog(d.thang ? '⚔ Tốc chiến (game dự đoán thắng).' : '⚔ Tốc chiến (game dự đoán địch tháo chạy sau ' + (d.nHiep || '?') + ' hiệp: buông tha, nhặt nửa chiến lợi phẩm).'); g.tocChienTran(); return;", 1),
    # 7.0.0 (Huy: mod tự quyết): biến cố giữa đường ở Tự tông vụ / Tự cơ duyên mà không có lối rút sạch → tmAnToan chọn lựa chọn
    # không hại (kể cả lựa chọn may rủi mà thất bại không hại, vd "Độn thổ mà đi"), ghi lý do.
    ('biến cố: tự chọn an toàn', "return autoStop('Gặp biến cố \"' + clean(v.ten || v.id) + '\": lựa chọn nào cũng có hại hoặc chưa rõ. Xử lý xong mod tự săn tiếp.');",
     "if (AUTO.mode === 'tong' || AUTO.mode === 'cd') { const may = safe(() => { if (!AUTO.tm) tongReset(r); return tmMayRui(v, ch, { ten: v.ten || v.id }, g); }, undefined); if (may !== undefined) return may; }\n"
     "if ((AUTO.mode === 'tong' || AUTO.mode === 'cd') && CFG.tm.tuQuyet !== false) { const a = safe(() => tmAnToan(v, ch, true), null); const lk = 'bc|' + v.id + '|' + (a ? a.c.index : '');"
     " AUTO.lap = AUTO.lap || {}; if (a && (AUTO.lap[lk] = (AUTO.lap[lk] || 0) + 1) <= 4) { alog('🤖 Biến cố \"' + clean(v.ten || v.id) + '\": các lựa chọn ' + tmLietKe(ch) + ' → tự chọn \"' + clean(a.c.text) + '\" (' + a.why.replace('rút lui (bỏ việc này)', 'rút lui') + ').'); g.choose(a.c.index); return 600; }"
     " alog('✋ Biến cố \"' + clean(v.ten || v.id) + '\": các lựa chọn ' + tmLietKe(ch) + '.'); }\n"
     "return autoStop('Gặp biến cố \"' + clean(v.ten || v.id) + '\": lựa chọn nào cũng có hại hoặc chưa rõ. Xử lý xong mod tự săn tiếp.');", 1),
    # 7.0.0 (Huy 17:48Z: dùng Hé lộ làm dữ liệu chính; Hé lộ tắt thì đi đường an toàn): ở Tự tông vụ / Tự cơ duyên, biến cố giữa đường
    # chỉ dùng phân tích kết quả ẩn (chonHeLo) khi Hé lộ bật.
    # 8.3.5 (Huy: "nếu Hé lộ thấy lợi lớn thì chọn"; Huy đồng ý áp cả tông vụ / cơ duyên): Tự săn / tông vụ / cơ duyên, Hé lộ bật, sự kiện có lựa chọn lợi lớn thì chọn trước cả "rút lui an toàn". Không có lợi lớn thì rút lui như cũ.
    ('biến cố: lợi lớn trước rút lui', "if (CFG.san.gapBienCo !== 'dung') {\nconst lui = ch.find(",
     "if (CFG.heLo) { const k0 = safe(() => chonHeLo(v, (AUTO.mode === 'tong' || AUTO.mode === 'cd') ? ch.filter((c) => !c.chance) : ch), null); if (k0 && k0.d >= 40) { const lk0 = v.id + '|' + k0.c.index; AUTO.lap = AUTO.lap || {}; if ((AUTO.lap[lk0] = (AUTO.lap[lk0] || 0) + 1) <= 6) { alog('🔮 \"' + clean(v.ten || v.id) + '\": chọn \"' + clean(k0.c.text) + '\" (' + k0.why + ', Hé lộ thấy lợi lớn nên không rút lui).'); g.choose(k0.c.index); return 600; } } }\n"
     "if (CFG.san.gapBienCo !== 'dung') {\nconst lui = ch.find(", 1),
    ('biến cố: chonHeLo chỉ khi Hé lộ bật', "{ const k = chonHeLo(v, ch); if (k) {",
     "{ const k = CFG.heLo ? chonHeLo(v, (AUTO.mode === 'tong' || AUTO.mode === 'cd') ? ch.filter((c) => !c.chance) : ch) : null; if (k) {", 1),   # 8.3.5 (Huy): Hé lộ tắt thì Tự săn cũng không đọc kết quả ẩn (trước chỉ tông vụ / cơ duyên)   # 8.3.4: lựa chọn may rủi của biến cố giữa đường do tmMayRui / tmAnToan quyết theo nguongMay, không phải ngưỡng 60% của chonHeLo
    # 8.3.5 (Huy: "Bật" Hé lộ mặc định): mặc định bật ngay từ đầu (trước: tắt, rồi tự bật một lần sau ~8 giây nhờ heLoTheoKiep). Cấu hình đã lưu vẫn được tôn trọng: ai đã tắt tay thì giữ tắt.
    ('Hé lộ mặc định bật', "tuDongBo: true, heLo: false, heLoKieu: 'tu'", "tuDongBo: true, heLo: true, heLoKieu: 'tu'", 1),
    # 7.0.0 (test 2026-12-09): nạp save cũ rồi F5 thì mod tự chạy tiếp Tự tông vụ → bỏ chạy tiếp nếu save khác lúc mod chạy (them/80-nap-save.js).
    ('chạy tiếp sau F5: bỏ nếu đã nạp save', "if (cnBan() || r.realmTrip) { if (++n < 30) setTimeout(tiep, 10000); return; } autoStart(true);",
     "if (cnBan() || r.realmTrip) { if (++n < 30) setTimeout(tiep, 10000); return; } if (safe(() => huyNapSave(r), false)) return; autoStart(true);", 1),
    # cùng lỗi: vòng 3s "chờ tay xong thì chạy tiếp" cũng bỏ nếu save đã đổi
    ('chờ tay: bỏ nếu đã nạp save', "AUTO.choTay = false; autoStart(true); }), 3000);",
     "AUTO.choTay = false; if (safe(() => huyNapSave(r), false)) return; if (CFG.san.choTayTiep === false) { const w = 'Bạn đã xử xong. Bấm Chạy để mod làm tiếp.'; AUTO.why = w; alog('⏸ ' + w); if (CFG.sanDang) { CFG.sanDang = 0; saveCfg(); } safe(autoBadge); return; } autoStart(true); }), 3000);", 1),
    # 7.1.0 (thread test báo 2026-12-10): sau "⏸ Chờ bạn" gốc luôn tự chạy tiếp → thêm công tắc CFG.san.choTayTiep (mặc định như gốc: chạy tiếp)
    ('Chờ bạn: công tắc chạy tiếp', "batTat('Dừng khi túi đầy', () => !!CFG.san.dungTuiDay,",
     "batTat('Xử xong sự kiện \"Chờ bạn\" thì mod tự chạy tiếp', () => CFG.san.choTayTiep !== false, (v) => { CFG.san.choTayTiep = v; }, 'Mặc định Bật (như gốc): khi mod dừng vì sự kiện / trận cần bạn tự xử (nút hiện ⏸ Chờ bạn), bạn xử xong thì mod tự chạy tiếp. Tắt: mod đứng yên, bấm Chạy mới làm tiếp.'),\nbatTat('Dừng khi túi đầy', () => !!CFG.san.dungTuiDay,", 1),
    # 7.1.0 (thread test báo): nút "Bán nhanh N món" ở Túi đồ mod vẫn bật khi đang ở Tàng Kinh Các (chỉ chặn lúc bấm) → đánh dấu, huyBanKhoVe tắt sẵn + ghi lý do
    ("Bán nhanh: tắt sẵn ở kho tông môn", "nb.classList.add('htt-ban-muc'); nb.disabled = !tN || BAN.on || !b.loai.length;",
     "nb.classList.add('htt-ban-muc'); nb.disabled = !tN || BAN.on || !b.loai.length; nb.dataset.httBanTat = nb.disabled ? '1' : ''; safe(() => huyBanKhoVe(nb));", 1),
    # — 7.1.0: Kinh mạch nâng cao (them/30-kinh-mach.js, 31-km-view.js, port 5.0.3) —
    ('Kinh mạch: màn của Huy', "km(a, ctx, again) {\nconst K = C('character/kinh_mach'); const L = C('character/meridianLoadout');",
     "km(a, ctx, again) { if (!BUILD_OWNER.canBuild()) return huyKhungBuildRieng(a); if (CFG.kmHuy !== false) return huyKmView(a, ctx, again);\nconst K = C('character/kinh_mach'); const L = C('character/meridianLoadout');", 1),
    ('Kinh mạch: hướng theo bộ + tự xếp trong nhịp kiểm', "NOTI_LIVE = new Set();\ntry {\nsafe(() => danBao(ctx));",
     "NOTI_LIVE = new Set();\ntry {\nsafe(() => danBao(ctx));\nif (BUILD_OWNER.canBuild()) { safe(boDongBo); if (CFG.kmTuDong || CFG.kmBuildTuDong) safe(() => kmTuDong(ctx)); }", 1),
    ('Hộ Đạo Build: nhả lượt khi dừng tự động', "function autoStop(why, quiet, key) {\n",
     "function autoStop(why, quiet, key) {\nif (AUTO.huyetDon) { AUTO.huyetDon = null; CFG.sanDang = 0; saveCfg(); }\nBUILD_OWNER.releaseAuto();\n", 1),
    ('Hộ Đạo Build: một mod tự động mỗi lượt', "function autoStart(tiep, mode) {\n",
     "function autoStart(tiep, mode) {\nif (AUTO.huyetDon) { if (!tiep) toast('Hãy trả lời xác nhận huyết độn trước.'); return; }\nif (!BUILD_OWNER.canAuto()) { if (!tiep) toast('Hộ Đạo Build đang tự săn. Hãy dừng lượt đó trước.'); return; }\n", 1),
    ('Hộ Đạo Build: kiểm tra quyền mỗi nhịp tự động', "function autoTick() {\nif (!AUTO.on) return;",
     "function autoTick() {\nif (!AUTO.on) return;\nif (!BUILD_OWNER.ownsAuto()) return autoStop('Đã tắt lượt tự động.', true);\nconst prompt = autoXacNhanGame();\nif (prompt && ((huyLaSan() && monSan()) || /Về check point|Khôi phục bản lưu/.test(prompt.textContent))) { AUTO.timer = setTimeout(autoTick, 500); return; }", 1),
    ('Hộ Đạo Build: săn món nhường bảng xác nhận của game', 'function autoStep() {\n{ const p = yen(() => document.querySelector(\'.hud-man-hoi [role="alertdialog"], [role="alertdialog"].hud-xac-nhan\')); if (p) {',
     'const autoXacNhanGame = () => yen(() => document.querySelector(\'.hud-man-hoi [role="alertdialog"], [role="alertdialog"].hud-xac-nhan\'));\nfunction autoStep() {\n{ const p = autoXacNhanGame(); if (p) { if (huyLaSan() && monSan()) return 500;', 1),
    ('Hộ Đạo Build: giữ quyền khi chờ xác nhận huyết độn', "AUTO.on = false; clearTimeout(AUTO.timer); autoBadge();",
     "const before = runNow(); const pending = {}; AUTO.huyetDon = pending;\nAUTO.on = false; clearTimeout(AUTO.timer); autoBadge();", 1),
    ('Hộ Đạo Build: chỉ huyết độn trận đã xác nhận, luôn nhả quyền',
     _giua('if (w && WIN.el === w) w.style.display = \'flex\';\nif (ok) { try { G().hanhDongTran({ loai: \'bo_chay\', gia: \'huyet_don\' });', "safe(autoSync);\n});"),
     """if (AUTO.huyetDon !== pending || !BUILD_OWNER.ownsAuto()) return;
const current = runNow();
const sameBattle = before?.tran && current && current.seed === before.seed && current.kiep === before.kiep && current.tran === before.tran && !current.tran.ketThuc;
if (ok && sameBattle) { try { G().hanhDongTran({ loai: 'bo_chay', gia: 'huyet_don' }); if (AUTO.st) AUTO.st.chay++; alog('🩸 Đạo hữu chọn huyết độn: đốt ' + cost.nam + ' năm thọ để thoát.'); } catch (e) { note(e); } AUTO.why = 'Đã huyết độn thoát trận. Kiểm tra thương thế rồi bấm Bắt đầu lại.'; }
else AUTO.why = sameBattle ? 'Trận dự đoán thua, đạo hữu tự xử lý.' : 'Trận đã đổi, bỏ xác nhận huyết độn cũ.';
}).catch(note).finally(() => {
if (w && WIN.el === w) w.style.display = 'flex';
if (AUTO.huyetDon !== pending) return;
AUTO.huyetDon = null;
BUILD_OWNER.releaseAuto();
CFG.sanDang = 0;
saveCfg();
safe(autoSync);
});""", 1),
    ('Hộ Đạo Build: tạm dừng thao tác phụ trong lượt tự săn của mod khác', "if (CFG.tuThu || CFG.tuAn) safe(() => tuLamKhiRanh(ctx));",
     "if (BUILD_OWNER.canAuto() && (CFG.tuThu || CFG.tuAn)) safe(() => tuLamKhiRanh(ctx));", 1),
    ('Hộ Đạo Build: tạm dừng bán tự động trong lượt tự săn của mod khác', "function banStep() { const g = G();",
     "function banStep() { if (!BUILD_OWNER.canAuto()) return null; const g = G();", 1),
    ('Hộ Đạo Build: không bắt đầu bán giữa lượt tự săn của mod khác', "function banStart(why) { if (BAN.on) return;",
     "function banStart(why) { if (!BUILD_OWNER.canAuto()) { toast('Hộ Đạo Build đang tự săn. Hãy dừng lượt đó trước.'); return; } if (BAN.on) return;", 1),
    ('Hộ Đạo Build: không tự quay lại giữa lượt tự săn của mod khác', "if (r2 && !BAN.on && !AUTO.on && !r2.active && !r2.tran",
     "if (BUILD_OWNER.canAuto() && r2 && !BAN.on && !AUTO.on && !r2.active && !r2.tran", 1),
    ('Túi đồ: Đề xuất nộp / bán + viền của Huy', "a.append(nhomT('💰 Bán (giống Bán nhanh của game)'), banBang(ctx, dau));",
     "safe(() => huyTuiMuc(a, ctx));\na.append(nhomT('💰 Bán (giống Bán nhanh của game)'), banBang(ctx, dau));", 1),
    ('Bán nhanh: giữ món bộ kinh mạch / build', "if (vk && vk.has(id)) return 'vật theo kiếp'; const d = it.dung;",
     "if (vk && vk.has(id)) return 'vật theo kiếp'; { const hg = safe(() => huyGiu(ctx, id), ''); if (hg) return hg; } const d = it.dung;", 1),
    # — 8.4.0 (Huy): nút bán từng món trong "🔒 Luôn giữ" (them/32-tui-huy.js: huyKhongBan, huyChoBan, huyNutBanGiu) —
    ('bán: cho bán từng món (bỏ khóa mềm)', "for (const id of Object.keys(nv.tuiDo || {})) if (b.khoa[id] || giuChac(ctx, id, vk)) hold[id] = 1e9;",
     "for (const id of Object.keys(nv.tuiDo || {})) if (b.khoa[id] || (giuChac(ctx, id, vk) && !huyChoBan(ctx, id))) hold[id] = 1e9;", 1),
    ('bán: dòng lý do + nút trong Luôn giữ', "const ly = b.khoa[x.id] ? 'bạn đã khóa' : x.khoa ? giuChac(cx, x.id, vk) : 'bán ' + x.n + (x.it.gia ? ' · giá gốc ' + num(x.it.gia) : '');",
     "const choB = !x.khoa && b.cho && b.cho[x.id]; const ly = b.khoa[x.id] ? 'bạn đã khóa' : x.khoa ? huyLyGiu(cx, x.id, vk) : 'bán ' + x.n + (x.it.gia ? ' · giá gốc ' + num(x.it.gia) : '') + (choB ? ' · bạn cho bán (mod vốn giữ: ' + (safe(() => giuChac(cx, x.id, vk), '') || '?') + ')' : '');", 1),
    ('bán: nút Giữ lại / Bán', "if (b.khoa[x.id] || !x.khoa) r.append(btn(b.khoa[x.id] ? '🔓 Mở' : '🔒 Giữ', () => { if (b.khoa[x.id]) delete b.khoa[x.id]; else b.khoa[x.id] = 1; act('khóa bán ' + x.id); lai(); }, 'nut-nho')); return r; };",
     "if (b.khoa[x.id] || !x.khoa) r.append(btn(b.khoa[x.id] ? '🔓 Mở' : choB ? '↩ Giữ lại' : '🔒 Giữ', () => { if (b.khoa[x.id]) delete b.khoa[x.id]; else if (choB) delete b.cho[x.id]; else b.khoa[x.id] = 1; act('khóa bán ' + x.id); lai(); }, 'nut-nho')); else r.append(huyNutBanGiu(cx, x, b, lai)); return r; };", 1),
    # — 8.4.0 (Huy): Hộp tin cập nhật nhanh + tự xóa tin hết đúng (them/87-hop-tin.js) —
    ('hộp tin: dò thời gian quét', "const chayCheck = () => doCham('kiểm', () => chayCheck0());",
     "const chayCheck = () => { const t0 = performance.now(); try { return doCham('kiểm', () => chayCheck0()); } finally { huyTkGhi(performance.now() - t0); } };", 1),
    ('hộp tin: xóa tin vắng 2 lần quét (không xét nhóm thiếu dữ liệu)', "if (x.live && NOTI_LIVE && !NOTI_LIVE.has(x.k)) x.miss = (x.miss || 0) + 1;",
     "if (x.live && NOTI_LIVE && !NOTI_LIVE.has(x.k) && huyDemMiss(x)) x.miss = (x.miss || 0) + 1;", 1),
    ('hộp tin: ngưỡng vắng', "else if (x.live && x.miss >= 3) {", "else if (x.live && x.miss >= HUY_MISS) {", 1),
    ('hộp tin: điều kiện còn đúng', "for (const x of L) { if (/^co\\|[^|]+\\|/.test(x.k)) { x.gone = true; continue; }",
     "for (const x of L) { { const ly = safe(() => huyTinHet(x, nam), ''); if (ly) { HUY_TK.xoa++; HUY_TK.lyDo[ly] = (HUY_TK.lyDo[ly] || 0) + 1; x.gone = true; continue; } } if (/^co\\|[^|]+\\|/.test(x.k)) { x.gone = true; continue; }", 1),
    # — 8.3.0 · Hé lộ trong sự kiện: số khớp thực tế khi bật mod Điều Chỉnh Thu Hoạch + danh vọng (them/86-he-lo-so.js) —
    # Hệ số tu vi / linh thạch / cống hiến đọc từ cấu hình thật của mod đó (huyHs): không có mod hoặc tắt thì giữ nguyên số gốc.
    ('hé lộ: ô danh vọng', "const R = { loi: [], loiT: [], hai: [], danh: [], big: false,", "const R = { loi: [], loiT: [], hai: [], danh: [], dv: [], big: false,", 1),
    ('hé lộ: tu vi nhân hệ số', "(tdo > 0 ? '+' + num(Math.round(nam * 5 * tdo)) + ' tu vi' :",
     "(tdo > 0 ? huyNhanTxt(Math.round(nam * 5 * tdo), Math.round(nam * 5 * tdo * huyHs('tv'))) + ' tu vi' :", 1),
    ('hé lộ: năm tu luyện nhân hệ số (sự kiện)', "if (!bo) R.nam += y; }", "if (!bo) R.nam += y * huyHs('tv'); }", 1),
    ('hé lộ: năm tu luyện nhân hệ số (tu luyện)', "if (!bo) R.nam += x; if (x >= 2) R.big = true; } }", "if (!bo) R.nam += x * huyHs('tv'); if (x >= 2) R.big = true; } }", 1),
    ('hé lộ: linh thạch nhân hệ số', "else if (x > 0 && !bai) L2.push('+' + num(x) + ' linh thạch'); }",
     "else if (x > 0 && !bai) L2.push(huyNhanTxt(x, Math.round(x * huyHs('lt'))) + ' linh thạch'); }", 1),
    ('hé lộ: cống hiến nhân hệ số, danh vọng theo phe',
     "for (const [k, ten] of [['danh_vong', 'danh vọng'], ['cong_hien', 'cống hiến'], ['kinh_nghiem_nghe', 'kinh nghiệm kỹ nghệ']]) if (k in e && !bai) { const x = num(Array.isArray(e[k]) ? e[k][1] : e[k]); if (x > 0) L2.push('+' + x + ' ' + ten); }",
     "for (const [k, ten] of [['cong_hien', 'cống hiến'], ['kinh_nghiem_nghe', 'kinh nghiệm kỹ nghệ']]) if (k in e && !bai) { const x = num(Array.isArray(e[k]) ? e[k][1] : e[k]); if (x > 0) { if (k === 'cong_hien') { const y = x * (e.cong_hien && e.cong_hien.theo_canh_gioi ? huyHsCanh() : 1); L2.push(huyNhanTxt(y, Math.round(y * huyHs('ch'))) + ' ' + ten); } else L2.push('+' + x + ' ' + ten); } }\n"
     "if ('danh_vong' in e) huyDanhVong(e.danh_vong, bai, inT, R.dv);", 1),
    ('hé lộ: dòng danh vọng', "if (!dong.length) dong.push(['trong', '○ Không được gì đáng kể', 'rong']);",
     "{ const dvL = uniq(R.dv); if (dvL.length) dong.push(['dv', dvL.join(' · ')]); }\nif (!dong.length) dong.push(['trong', '○ Không được gì đáng kể', 'rong']);", 1),
    ('hé lộ: màu dòng danh vọng', "trong: ['#eeeae2', '#9a8f80', '#7d7262']", "trong: ['#eeeae2', '#9a8f80', '#7d7262'], dv: ['#e4e9f2', '#6b7fa8', '#46598a']", 1),
    ('hé lộ: chế độ gọn bỏ dòng danh vọng', "g ? (d[0] !== 'trong' && d[0] !== 'danh'", "g ? (d[0] !== 'trong' && d[0] !== 'dv' && d[0] !== 'danh'", 1),
    ('hé lộ: ghi chú hệ số trong bảng', "if (pl.nam > 0) box.append(el('div', S.sub, '⏳ tu vi ≈ '",
     "if (pl.dong.some((d) => / → \\+/.test(d[1]))) box.append(el('div', S.sub, huyGhiChuHs()));\nif (pl.nam > 0) box.append(el('div', S.sub, '⏳ tu vi ≈ '", 1),
    # — 8.3.1 · Hé lộ: kiểm tra ngẫu nhiên không có nhánh "partial" thì game xử "một phần" như BẠI (đo 157 lượt: bại thật 55%, Hé lộ cũ báo 34%) —
    ('hé lộ: không có nhánh partial thì ◐ dồn vào bại',
     "const mot = CK.partialChance ? CK.partialChance(ok) : 0; return { ok, mot, bai: Math.max(0, 1 - ok - mot) };",
     "const mot = CK.partialChance && 'partial' in m ? CK.partialChance(ok) : 0; return { ok, mot, bai: Math.max(0, 1 - ok - mot) };", 1),
    ('hé lộ: bảng ✅◐❌ chỉ hiện ◐ khi có nhánh một phần',
     "'✅ ' + Math.round(p.ok * 100) + '% · ◐ ' + Math.round(p.mot * 100) + '% · ❌ ' + Math.round(p.bai * 100) + '%'",
     "'✅ ' + Math.round(p.ok * 100) + '%' + (p.mot > 0 ? ' · ◐ ' + Math.round(p.mot * 100) + '%' : '') + ' · ❌ ' + Math.round(p.bai * 100) + '%'", 1),
    ('hé lộ: chú giải ⓘ chỉ hiện ◐ khi có nhánh một phần',
     "'✅ Thành ' + Math.round(p.ok * 100) + '% · ◐ Một phần ' + Math.round(p.mot * 100) + '% · ❌ Bại ' + Math.round(p.bai * 100) + '%\\n' + t",
     "'✅ Thành ' + Math.round(p.ok * 100) + '%' + (p.mot > 0 ? ' · ◐ Một phần ' + Math.round(p.mot * 100) + '%' : '') + ' · ❌ Bại ' + Math.round(p.bai * 100) + '%\\n' + t", 1),
    # — 8.3.2 · Tự chọn theo Hé lộ: `p >= 0.6` so object {ok,mot,bai} với số nên luôn sai → bỏ mọi lựa chọn có kiểm tra. Dùng p.ok (đã dồn ◐ vào bại khi không có nhánh partial) —
    ('tự chọn: chắc theo tỉ lệ thành của Hé lộ', "const chac = p === null || p >= 0.6;", "const chac = huyChac(c, p);", 1),
    # 8.3.4 (Huy): nhánh bại có hại nhưng tỉ lệ thành đạt ngưỡng thì vẫn được chọn (hại chắc chắn / bại nặng vẫn loại): huyHaiChac trong them/86
    ('tự chọn: nhánh bại có hại vẫn chọn khi đủ ngưỡng', "const hai = pl.dong.some((x) => x[0] === 'hai'); if (c.risk && c.risk.level && c.risk.level !== 'an_toan'", "const hai = huyHaiChac(v, c).hai; if (c.risk && c.risk.level && c.risk.level !== 'an_toan'", 1),
    # — 8.5.0 (Huy): 🧭 Hướng tu (them/88-goi-y-tu.js): mục mới ở nhóm Tu hành + nút tắt từ thẻ "Build hợp tư chất" —
    ('mục Hướng tu', "{ k: 'rr', ten: 'Luân Hồi', ic: 'i_rr', v: 'td', secs: ['td_rr'], help: 'td' } ] },",
     "{ k: 'rr', ten: 'Luân Hồi', ic: 'i_rr', v: 'td', secs: ['td_rr'], help: 'td' },\n{ k: 'gy', ten: 'Hướng tu', ic: 'i_tm', v: 'gyv', whole: true } ] },", 1),
    ('nút tắt tới Hướng tu', "if (!ownSect(ctx)) nav.append(go('th', 'tm', '→ Tông môn')); return nav; };",
     "nav.append(go('td', 'gy', '→ Hướng tu & tông hợp bạn')); if (!ownSect(ctx)) nav.append(go('th', 'tm', '→ Tông môn')); return nav; };", 1),
    # — 8.6.0 (Huy): Tab Dị bảo thêm "Cách lấy" đọc từ dữ liệu game (them/89-di-bao-cach-lay.js): lựa chọn, phép thử theo chỉ số thật, trận đánh, tỉ lệ nhận món, món rơi chắc; mục cuối đúng nội dung —
    ('dị bảo: khối Cách lấy trong mục từng món', "if (r.goi_y) b.append(el('div', S.sub, 'Gợi ý: ' + r.goi_y));",
     "if (r.goi_y) b.append(el('div', S.sub, 'Gợi ý: ' + r.goi_y));\nsafe(() => dblVe(b, ctx, r));", 1),
    ('dị bảo: tóm tắt món không có nơi', ": 'Rơi từ boss / ngẫu nhiên';", ": (safe(() => dblTomTat(ctx, r), '') || 'Rơi từ boss / ngẫu nhiên');", 1),
    ('dị bảo: món có nguồn riêng không báo "ngẫu nhiên"',
     "else b.append(el('div', S.txt, 'Không có nơi cố định: ra ngẫu nhiên qua sự kiện dị bảo (xem cuối danh sách).'));",
     "else if (!dblCo(ctx, r)) b.append(el('div', S.txt, 'Không có nơi cố định: chỉ rơi ngẫu nhiên khi hạ boss Hóa Thần Đại viên mãn hoặc thủ quan Vô Nhai Uyên (xem mục cuối danh sách).'));", 1),
    ('dị bảo: mục cuối (ba sự kiện {bao} không cho dị bảo → thay bằng nguồn thật)', _giua("a.append(section('db_rnd', 'Sự kiện dị bảo ngẫu nhiên', (b) => {", "}, false, 'Không có nơi cố định, ra theo địa hình và cảnh giới'));"),
     "safe(() => dblCuoi(a, ctx, rows));", 1),
    ('dị bảo: bỏ thẻ boss lặp ở từng món (đã gộp xuống mục cuối)', "if (bosses.length) for (const en of bosses.slice(0, 6)) {", "if (false) for (const en of bosses.slice(0, 6)) {", 1),
    ('dị bảo: số món trong giải thích', "Bảo vật đặc biệt (30 món), mỗi món", "Bảo vật đặc biệt (34 món ở game 0.3.3), mỗi món", 1),
    ('dị bảo: số món trong chú giải', "Đủ 30 dị bảo.", "Đủ 34 dị bảo (game 0.3.3).", 1),
    # — 8.7.0 (Huy 2026-12-17): 🔮 Biết trước kết quả kiểm tra (them/86-he-lo-so.js: huyBietTruoc). Công tắc CFG.heLoBiet (mặc định tắt), chỉ chạy khi Hé lộ bật —
    ('biết trước: công tắc mặc định tắt', "heLoKieu: 'tu', heLoMuc: 'du', sangMap: false,", "heLoKieu: 'tu', heLoMuc: 'du', heLoBiet: false, sangMap: false,", 1),
    ('biết trước: tiLeThat trả kết quả chắc chắn khi bật',
     "const mot = CK.partialChance && 'partial' in m ? CK.partialChance(ok) : 0; return { ok, mot, bai: Math.max(0, 1 - ok - mot) };",
     "const mot = CK.partialChance && 'partial' in m ? CK.partialChance(ok) : 0; return huyBietTruoc({ ok, mot, bai: Math.max(0, 1 - ok - mot) }, m, act0, CK.partialChance ? CK.partialChance(ok) : 0);", 1),
    ('biết trước: chú giải lựa chọn ghi kết quả chắc chắn',
     "if (p) box.append(el('div', 'font-weight:600' + (p.bai >= 0.3 ? ';color:#b8322a' : ''), '✅ ' + Math.round(p.ok * 100) + '%' + (p.mot > 0 ? ' · ◐ ' + Math.round(p.mot * 100) + '%' : '') + ' · ❌ ' + Math.round(p.bai * 100) + '%')); return box; };",
     "if (p) box.append(huyDongXs(p)); return box; };", 1),
    ('biết trước: dòng chữ dưới lựa chọn',
     "if (p && p.bai >= nB) L.push([p.bai >= 0.3 ? 'hai' : 'danh', 'bại ' + Math.round(p.bai * 100) + '%']); return L; };",
     "if (p && p.chac) L.unshift([p.chac === 'ok' ? 'loi' : p.chac === 'mot' ? 'danh' : 'hai', huyBietNgan(p)]); else if (p && p.bai >= nB) L.push([p.bai >= 0.3 ? 'hai' : 'danh', 'bại ' + Math.round(p.bai * 100) + '%']); return L; };", 1),
    # 8.7.1 (Huy 2026-12-17, iPhone: dòng Hé lộ dài bị cắt thành "🔮 …" mất đúng phần Biết trước): 🔮 đứng ĐẦU dòng, và dòng có 🔮 không cắt theo 2 dòng nữa
    ('biết trước: dòng chữ có 🔮 không bị cắt 2 dòng',
     "-webkit-line-clamp:2;overflow:hidden;cursor:pointer;font-weight:400;line-height:1.3;color:",
     "-webkit-line-clamp:' + (L.some((d) => /^🔮/.test(d[1])) ? 8 : 2) + ';overflow:hidden;cursor:pointer;font-weight:400;line-height:1.3;color:", 1),
    ('biết trước: dòng có 🔮 không bao giờ thu gọn thành "…"',
     "const quan = L.some((d) => d[0] === 'kc' || d[0] === 'hai' || d[0] === 'danhManh');",
     "const quan = L.some((d) => d[0] === 'kc' || d[0] === 'hai' || d[0] === 'danhManh' || /^🔮/.test(d[1]));", 1),
    ('biết trước: ⓘ luôn hiện khi có kết quả chắc chắn', "const dangLuuY = pT ? pT.bai >= 0.2 :", "const dangLuuY = pT ? (pT.bai >= 0.2 || !!pT.chac) :", 1),
    ('biết trước: ⓘ ghi kết quả chắc chắn', "const p = pT || tiLeThat(c); if (p) t = ", "const p00 = pT || tiLeThat(c); const p = p00 && p00.goc ? p00.goc : p00; if (p) t = (p00.chac ? '🔮 ' + huyBietTxt(p00) + ' (tỉ lệ gốc ở dưới)\\n' : '') + ", 1),
    ('biết trước: dòng gợi ý tự vẽ lại khi kết quả chắc chắn đổi',
     "const khoaHang = (h) => { const b = h.querySelector('button'); return b ? String(b.textContent || '').trim().slice(0, 60) : ''; };",
     "const khoaHang = (h) => { const b = h.querySelector('button'); return b ? String(b.textContent || '').trim().slice(0, 60) + huyBietSig() : ''; };", 1),
    ('biết trước: công tắc trong Cài đặt (nhóm Chơi, sau Mức hé lộ)',
     "pick('Mức hé lộ', 'heLoMuc', [['gon', 'Gọn'], ['du', 'Đủ']],",
     "batTat('🔮 Biết trước kết quả may rủi (cần bật Hé lộ)', () => !!CFG.heLoBiet, (v) => { CFG.heLoBiet = v; }, tip4('Lựa chọn có kiểm tra: tính ra kết quả CHẮC CHẮN (thành, một phần hay bại) từ số gieo kế tiếp của game (lưu trong save, không đổi nếu nạp lại), thay cho tỉ lệ %. Hiện 🔮 chắc thành / chắc một phần / chắc bại dưới lựa chọn; các tự động (săn, tông vụ, cơ duyên) chọn lựa chọn chắc thành và bỏ chắc bại/một phần. Chỉ cho chính kiểm tra của lựa chọn đó (kiểm tra ở cảnh sau, rơi đồ, trận thì không biết). Nhánh bại nặng vẫn không tự chọn. Hé lộ tắt thì mục này không có tác dụng.', 'biết trước kết quả.', 'chỉ hiện tỉ lệ %.', 'Tắt'), () => { CTX_RUN = null; DATA_VER++; safe(xoaHL); }),\n"
     "pick('Mức hé lộ', 'heLoMuc', [['gon', 'Gọn'], ['du', 'Đủ']],", 1),
    # — 8.8.0 (Huy 2026-12-17): 📋 Chép tình trạng nhân vật (them/90-chep-tinh-trang.js): tab mới ở nhóm Bản thân, ngay sau Nhân vật. Chỉ đọc, chép vào clipboard để dán cho Claude phân tích —
    ('mục Chép tình trạng', "{ k: 'km', ten: 'Kinh mạch', ic: 'x_swirl', v: 'km', whole: true },",
     "{ k: 'cp', ten: 'Chép tình trạng', ic: 'x_list', v: 'cpv', whole: true },\n{ k: 'km', ten: 'Kinh mạch', ic: 'x_swirl', v: 'km', whole: true },", 1),    # — 8.10.0 (Huy 2026-12-17): Tự Săn lấy từ Mèo 4.32: 🎯 săn món, 👹 né trùm, 🏠 bị đuổi thì về tông / động phủ, 🩸 máu thấp mà đoán thắng thì đánh tới cùng (them/15-tu-san-moi.js) —
    ('tự săn mới: mặc định', "dungDotPha: true, dungLT: 0 };\nfor (const k in SAN0)", "dungDotPha: true, dungLT: 0, neTrum: true, veNha: true, mauCach: 'danh' };\nfor (const k in SAN0)", 1),
    ('săn món: bỏ lượt tiếp tục nếu đã đổi kiếp', "function autoStart(tiep, mode) {",
     "function autoStart(tiep, mode) {\nif (tiep && CFG.sanDang === 1 && huySanMonDungNeuDoiKiep()) return;", 1),
    # Về Checkpoint lúc Tự săn đang chạy: vòng 1,5 giây của them/80-nap-save.js tới trễ, mod đã chơi thêm vài tháng trên save vừa nạp → so save trước mỗi nhịp.
    ('nạp save: kiểm trước mỗi nhịp tự động', "function autoTick() {\nif (!AUTO.on) return;", "function autoTick() {\nif (!AUTO.on) return;\nif (safe(huyNapKiem, false) || !AUTO.on) return;", 1),
    ('săn món: chặn trước nhịp tự động đầu tiên của kiếp khác', "function autoTick() {\nif (!AUTO.on) return;",
     "function autoTick() {\nif (!AUTO.on) return;\nif (huyLaSan() && huySanMonDungNeuDoiKiep()) return autoStop('Đã đổi kiếp. Dừng săn món.', true);", 1),
    ('nạp save: bấm Chạy thì lấy save đang mở làm mốc', "AUTO.on = true; AUTO.n = 0; AUTO.why = '';", "if (!BUILD_OWNER.claimAuto()) return; clearTimeout(AUTO.timer); if (!tiep) NAP.moc = null; AUTO.on = true; AUTO.n = 0; AUTO.why = '';", 1),
    ('tự săn mới: bắt đầu lượt mới xóa đếm bỏ chạy / bị đuổi', "if (!tiep) { AUTO.bypass = {}; AUTO.skipEnemy = {}; }", "if (!tiep) { AUTO.bypass = {}; AUTO.skipEnemy = {}; AUTO.chayN = 0; AUTO.duoi = null; AUTO.duoiN = 0; AUTO.veLai = null; }", 1),
    ('tự săn mới: thắng thì đếm lại số lần bỏ chạy', "AUTO.daDem = true; if (AUTO.st) { if (kq === 'thang') AUTO.st.thang++;", "AUTO.daDem = true; AUTO.mauLog = 0; if (kq === 'thang') AUTO.chayN = 0; if (AUTO.st) { if (kq === 'thang') AUTO.st.thang++;", 1),
    ('tự săn mới: né trùm trong trận', """const d = g.duKienTran();
if (!d) return autoStop('Không đọc được dự đoán trận.');
""", """if (huyLaSan() && neTrumXa() && !r.tran.daGiaoChien && (r.tran.dich || []).some((x) => x && x.overlord)) { for (const i of trumIds(r)) { AUTO.skipEnemy[i] = 1; (AUTO.thuaTD = AUTO.thuaTD || {})[i] = 1; } alog('👹 Gặp trùm: bỏ chạy, gạch con này (tắt ở Nâng cao › Né trùm).'); return autoFlee('Gặp trùm', true); }
const d = g.duKienTran();
if (!d) return autoStop('Không đọc được dự đoán trận.');
""", 1),
    ('tự săn mới: máu thấp mà đoán thắng thì đánh tới cùng, lần sau né', """alog('🩸 Game dự đoán thắng nhưng máu tụt dưới ' + mm + '%: rút lui cho an toàn.'); return CFG.san.chay === 'dung' ? autoStop('Trận này máu dự đoán tụt dưới ' + mm + '%.', false, 'mauMin') : autoFlee(); }""",
     """if (huyLaSan() && CFG.san.chay !== 'dung' && CFG.san.mauCach !== 'lui') { for (const i of trumIds(r)) AUTO.skipEnemy[i] = 1; if (!AUTO.mauLog) { AUTO.mauLog = 1; alog('🩸 Máu dự đoán tụt dưới ' + mm + '% nhưng game dự đoán thắng: đánh tới cùng, lần sau không chọn con này.'); } } else { alog('🩸 Game dự đoán thắng nhưng máu tụt dưới ' + mm + '%: rút lui cho an toàn.'); return CFG.san.chay === 'dung' ? autoStop('Trận này máu dự đoán tụt dưới ' + mm + '%.', false, 'mauMin') : autoFlee(); } }""", 1),
    ('tự săn mới: bỏ chạy khi gặp trùm chỉ dùng linh thạch (không ném đồ)', "function autoFlee(lyDo) {", "function autoFlee(lyDo, chiLT) {", 1),
    ('tự săn mới: chiLT không ném đồ', "if (greed !== 'none') {", "if (greed !== 'none' && !chiLT) {", 1),
    ('tự săn mới: chiLT dừng, không đốt thọ', "if (lyDo) return autoStop(lyDo + ': bỏ chạy cần đốt thọ (huyết độn), mod không làm. Mời đạo hữu tự đánh tay hoặc tự chọn.', false, 'khongToc');", "if (lyDo) return autoStop(lyDo + (chiLT ? ': không chắc thoát bằng linh thạch (giá thoát ' + num(cost.linhThach) + ', đang có ' + num(lt) + '; hoặc địch không nhận linh thạch). Mod không ném đồ, không đốt thọ. Mời đạo hữu tự đánh tay hoặc tự chọn.' : ': bỏ chạy cần đốt thọ (huyết độn), mod không làm. Mời đạo hữu tự đánh tay hoặc tự chọn.'), false, 'khongToc');", 1),
    ('tự săn mới: bỏ chạy 3 lần liền thì dừng', "const go = (nem, msg) => { if (AUTO.st) AUTO.st.chay++;", "const go = (nem, msg) => { if (huyChayLien()) return 0; if (AUTO.st) AUTO.st.chay++;", 1),
    # bị đuổi: kẻ đuổi trong màu cho phép mới quay lại đánh; quá 3 lần thì dừng; không đánh được thì về tông / động phủ chờ mất dấu rồi quay lại chỗ cũ
    ('tự săn mới: bị đuổi đếm lần', "const tdTen = (td) => (td && td.ten)", "if (r.truyDuoi && huyLaSan() && CFG.san.veNha !== false && huyDuoiQua(r)) return;\nconst tdTen = (td) => (td && td.ten)", 1),
    ('tự săn mới: chỉ quay lại đánh kẻ đuổi trong màu cho phép', "if (r.truyDuoi && !trongTong && !tdThua(r.truyDuoi) && typeof g.turnOnPursuer === 'function'", "if (r.truyDuoi && !trongTong && !tdThua(r.truyDuoi) && huyDanhTraDuoc(r) && typeof g.turnOnPursuer === 'function'", 1),
    ('tự săn mới: bị đuổi → về tông / động phủ', """if (r.truyDuoi && !trongTong) return autoStop('Đang bị truy đuổi sau khi bỏ chạy. Mời đạo hữu tự xử lý (đi xa, vào thành, hoặc đánh).' + (AUTO.mode === 'tong' ? ' Tông vụ chỉ làm tiếp khi đang ở trong sơn môn.' : ''));
""", """if (r.truyDuoi && !trongTong) { if (huyLaSan() && CFG.san.veNha !== false) { const w = huyXuDuoi(g, r); if (w) return w; } return autoStop('Đang bị truy đuổi sau khi bỏ chạy. Mời đạo hữu tự xử lý (đi xa, vào thành, hoặc đánh).' + (AUTO.mode === 'tong' ? ' Tông vụ chỉ làm tiếp khi đang ở trong sơn môn.' : '')); }
{ const w = huyVeLai(g, r); if (w) return w; }
""", 1),
    ('tự săn mới: bị đuổi bắt kịp giữa đường', """return autoStop('Bị đuổi bởi kẻ mạnh hơn (' + (f ? MUC_TEN[f.risk.level] : 'không rõ sức') + '): không đánh trả.""", """{ const w = huyThoatDuoi(v, ch); if (w) return w; }
return autoStop('Bị đuổi bởi kẻ mạnh hơn (' + (f ? MUC_TEN[f.risk.level] : 'không rõ sức') + '): không đánh trả.""", 1),
    ('tự săn mới: sự kiện kẻ đuổi bắt kịp', """Đi xa hoặc vào thành giúp mình, xong mod tự săn tiếp.'); }
""", """Đi xa hoặc vào thành giúp mình, xong mod tự săn tiếp.'); }
if (huyLaSan() && CFG.san.veNha !== false && safe(() => ctxNow().content.encounters.get(v.id)?.bien_co, null) === 'truy_duoi') {
const f = ch.filter((c) => c.risk && allowed(c.risk.level)).sort((p, q) => MUC_BAC[p.risk.level] - MUC_BAC[q.risk.level])[0];
if (f) { alog('⚔ Kẻ đuổi bắt kịp: đánh "' + clean(f.text) + '" (' + MUC_TEN[f.risk.level] + ').'); g.choose(f.index); return 600; }
{ const w = huyThoatDuoi(v, ch); if (w) return w; } }
""", 1),
    # săn món + né trùm khi chọn mục tiêu / bãi
    ('tự săn mới: lọc mục tiêu (trùm, loài rơi món)', "&& (CFG.san.capMode === 'san' || capOk(t.cg)));", "&& (CFG.san.capMode === 'san' || capOk(t.cg)) && huyHopSan(cx, t.id));", 1),
    ('tự săn mới: bãi đúng địa hình loài rơi món', "if (!inf || !inf.diaDanh || !inf.diaDanh.hoang_da) continue;", "if (!inf || !inf.diaDanh || !inf.diaDanh.hoang_da) continue; if (!monBai(ctx, slot)) continue;", 1),
    ('tự săn mới: hết bãi cho món', "if (!best) return autoStop('Đã săn cạn", "if (!best && monSan()) return autoStop('🎯 Quanh chỗ bắt đầu (' + vong.length + ' vùng) không còn bãi có loài rơi ' + itemName(ctx, monSan().id) + ' còn lượt. Nới Phạm vi săn, chờ hồi lượt hoặc bấm Thôi săn món.');\nif (!best) return autoStop('Đã săn cạn", 1),
    ('tự săn mới: đủ món thì dừng', "const block = g.targetHuntBlock();\nif (!block) {", "{ const m = monSan(); if (m && (Number((nv.tuiDo || {})[m.id]) || 0) >= m.so) { const cx = ctxNow(); const ten = cx ? itemName(cx, m.id) : m.id; CFG.san.mon = null; saveCfg(); return autoStop('🎯 Đã đủ ' + m.so + ' ' + ten + ' trong túi. Dừng săn món.'); } }\nconst block = g.targetHuntBlock();\nif (!block) {", 1),
    # giao diện
    ('săn món: Tìm mở cùng nơi săn', "const on = CFG.watch.includes(it.id);\nif (on) c.append(el('div', S.sub, 'Đang canh 🐾'));",
     "safe(() => noiSan(ctx, it.id, c, srcMap(ctx), true));\nconst on = CFG.watch.includes(it.id);\nif (on) c.append(el('div', S.sub, 'Đang canh 🐾'));", 1),
    ('săn món: Canh đồ có nút săn', "safe(() => noiSan(ctx, id, body, srcs));",
     "safe(() => noiSan(ctx, id, body, srcs, true));", 1),
    ('săn món: tránh hành tẩu phụ khi đang canh mục tiêu', "if (!conSan && !AUTO.baoTui",
     "if (!(huyLaSan() && monSan()) && !conSan && !AUTO.baoTui", 1),
    ('săn món: dừng tại chỗ khi menu không có mục tiêu hợp lệ', "AUTO.tired[r.viTri] = r.nam;\n}\nconst ctx = ctxNow();",
     "AUTO.tired[r.viTri] = r.nam;\n}\nif (huyLaSan() && monSan()) { const cx = ctxNow(); const m = monSan(); const q = cx ? huyMenuSan(cx, monDich(cx, m.id).ds, g) : null; return autoStop(q?.reason || 'Không còn mục tiêu tại đây qua bộ lọc an toàn. Dừng săn món, không tự đi bãi chưa xác nhận.', false, 'sanMon'); }\nconst ctx = ctxNow();", 1),
    ('tự săn mới: thẻ Săn món ở mục Săn yêu', "b.append(banDongSan());", "{ const mn = safe(() => monSanDong(ctx), null); if (mn) b.append(mn); }\nb.append(banDongSan());", 1),
    ('tự săn mới: công tắc Né trùm, Bị đuổi về nhà', "bt('🕊 Không đánh hạc & linh thú hiền', 'boHac',", """bt('👹 Né trùm', 'neTrum', 'Bật (mặc định): gặp trùm (boss thẻ viền đỏ, ra tay 4 bước mỗi lượt) thì mod không săn, đã vào trận thì bỏ chạy và gạch con đó. Tắt: đánh trùm như boss thường khi game dự đoán thắng. Chỉ áp cho Tự Săn.'),
bt('🏠 Bị đuổi thì về tông môn / động phủ', 'veNha', 'Theo game: bỏ chạy khỏi yêu thú thường thì không bị đuổi; chỉ tu sĩ, tinh anh, trùm mới bám theo, tối đa 3 năm game hoặc 3 lần đuổi kịp, vào thành KHÔNG cắt được đuổi, chỉ tông môn của mình hoặc nơi mình làm chủ (động phủ) là kẻ đuổi không tới. Bật (mặc định): kẻ đuổi trong mức Đánh tới màu thì quay lại đánh trả (game đoán thua vẫn chạy); trên mức thì về tông môn / động phủ gần nhất bế quan tới khi mất dấu, rồi quay lại chỗ cũ săn tiếp. Bị đuổi kịp giữa đường thì chọn cách thoát không giao chiến có tỉ lệ cao nhất. Bị đuổi quá 3 lần trong một lượt săn thì dừng báo lý do. Không về sư môn khi tới đó có nguy cơ bị lộ ma khí. Tắt, hoặc chưa có tông môn / động phủ: bị đuổi mà không đánh trả được thì dừng.'),
bt('🕊 Không đánh hạc & linh thú hiền', 'boHac',""", 1),
    # Huy chọn 2b: tự F5 thì Tự Săn dừng; chỉ chính mod tải lại mới chạy tiếp (them/15: huyModMo, huyMoLai)
    ('tự săn mới: tải lại tay thì không tự săn tiếp', "if (!CFG.sanDang || AUTO.on) return; const r = runNow(); if (!r || r.ketThuc) return; if (cnBan() || r.realmTrip) { if (++n < 30)",
     "if (!CFG.sanDang || AUTO.on) return; const r = runNow(); if (!r || r.ketThuc) return; if (CFG.sanDang === 1 && !huyModMo) { CFG.sanDang = 0; saveCfg(); toast('🗡 Đang săn dở · mở Tự Săn, bấm Chạy để săn tiếp'); act('tải lại tay: không tự săn tiếp'); return; } if (cnBan() || r.realmTrip) { if (++n < 30)", 1),
    ('tự săn mới: mod tự tải lại (hỏi mở lại game) thì săn tiếp', "Không thì bản mới tự áp dụng ở lần mở game sau.')) setTimeout(() => location.reload(), 300);", "Không thì bản mới tự áp dụng ở lần mở game sau.')) huyMoLai(300);", 1),
    ('tự săn mới: mod tự tải lại (Dùng ngay) thì săn tiếp', "act('dùng ngay ' + cho); setTimeout(() => location.reload(), 200);", "act('dùng ngay ' + cho); huyMoLai(200);", 1),
    ('tự săn mới: chữ ngưỡng máu', "thì mod rút lui. Mặc định 50%. Để 0 là tắt.", "thì mod xử theo lựa chọn phía trên (mặc định: đánh tới cùng, né con đó). Mặc định 50%. Để 0 là tắt.", 1),
    ('tự săn mới: máu thấp mà đoán thắng', "b.append(nhom('Máu', so(", """b.append(nhom('Máu', one('Máu tụt dưới ngưỡng mà game đoán thắng', 'mauCach', [['danh', 'Đánh tới cùng, né con đó'], ['lui', 'Rút lui']], 'Đánh tới cùng, né con đó (mặc định, theo Mèo 4.32): game đã đoán thắng nên mod đánh tiếp (bỏ chạy tốn linh thạch / đồ và dễ bị đuổi), nhưng lần sau không chọn con đó nữa. Rút lui: bỏ chạy như trước. Chỉ áp cho Tự Săn; Tự Tông Vụ / Cơ Duyên giữ luật riêng.'), so(""", 1),
    # — Chẩn đoán Đột phá (them/28-chan-doan-dot-pha.js): một nguồn cho mọi chỗ nói về đột phá, thay các dòng đoán tỉ lệ cũ —
    ('đột phá: tin đủ tu vi', "'Xem Dự đoán đột phá ở Mục tiêu trước khi xung kích. Nên lưu tiến trình trước.'",
     "'Xem đủ điều kiện chưa và nên chuẩn bị gì ở Tu hành → Lộ trình → Chẩn đoán Đột phá.'", 1),
    ('đột phá: việc nên làm', _giua("else if (need && nv.tuVi >= need && nv.tieuCanhGioi >= tmax && dp && typeof dp.tiLe === 'number') L.push({ k: 'dp'", "'mon'], sl: 1 });"),
     "else if (need && nv.tuVi >= need && (nv.tieuCanhGioi >= tmax || nv.canhGioi === 0)) { const T = huyDpTom(huyDpNay(ctx)); L.push({ k: 'dp', t: 'Đột phá lên ' + (next?.ten || 'cảnh giới mới'), x: T.tieuDe + '. ' + T.cau + ' Xem khung Chẩn đoán Đột phá bên dưới trước khi bấm.', muc: T.muc, tim: ['đột phá ' + (next?.ten || tenCG(nv.canhGioi + 1)), 'mon'], sl: 1 }); }", 1),
    ('đột phá: chi tiết việc nên làm', _giua("if (v.k === 'dp' && dp) {", "% (chưa tính đan).'); }"),
     "if (v.k === 'dp') { ds.push('✓ Lợi: lên ' + (next?.ten || 'cảnh giới mới') + (next && cur && next.thoNguyen > cur.thoNguyen ? ', thọ tối đa +' + num(next.thoNguyen - cur.thoNguyen) + ' năm' : '') + '.'); const hq = huyDpNay(ctx).sau.find((x) => x.ma === 'hau_qua'); if (hq) ds.push('⚠ Nếu hỏng: ' + hq.ly); }", 1),
    ('đột phá: nhắc sao lưu', "nhacSaoLuu('dp', 'Tỉ lệ ' + Math.round(dp.tiLe * 100) + '% · sao lưu trước cho chắc nhé', dp.tiLe < 0.6)", "nhacSaoLuu('dp', 'Nên sao lưu kiếp trước khi xung kích', true)", 1),
    ('đột phá: bỏ các dòng đoán tỉ lệ ở Mục tiêu', _giua("if (major && dp && !dinh) {\nif (dp.chan)", "cân nhắc thọ còn lại.' });\n}\n"), "", 1),
    ('đột phá: câu kết ở Mục tiêu', "major ? 'Đủ điều kiện. Vào Bế quan / Đột phá của game khi sẵn sàng.'", "major || nv.canhGioi === 0 ? 'Tu vi đã đầy. Xem khung Chẩn đoán Đột phá bên dưới trước khi xung kích.'", 1),
    ('đột phá: khung chẩn đoán', _giua("if (major && !dinh) box.append(el('div', S.sub + ';font-style:italic', 'Nên lưu tiến trình", "a.append(box);\n"),
     "a.append(box);\nsafe(() => { const k = huyDpKhung(ctx); if (k) a.append(k); });\n", 1),
    ('đột phá: bỏ hàm đoán tỉ lệ', _giua("const DEATH_RISK = {", "keep: KEEP, t, injured, risk }; };\n"), "", 1),
    ('đột phá: bỏ khung Dự đoán', _giua("const dd = duDoanDotPha(ctx, nv, dp);\n", "}, dd && dd.chet > 0 ? 'tim' : dd && dd.tau > 0.1 ? 'do' : null));\n"), "", 1),
    ('đột phá: thọ sắp cạn mà không đủ năm xung kích', "+ (top ? ': tìm đan tăng thọ hoặc cơ duyên (đã ở đỉnh, không còn đột phá để cộng thọ).' :",
     "+ (top ? ': tìm đan tăng thọ hoặc cơ duyên (đã ở đỉnh, không còn đột phá để cộng thọ).' : huyDpHetTho(ctx) ? ', không đủ cho số năm xung kích. Tìm đan tăng thọ trước rồi mới đột phá.' :", 1),
    ('đột phá: tin thọ sắp cạn', "'Dưới 10% thọ tối đa: ưu tiên đột phá (được cộng thọ) hoặc tìm đan tăng thọ.'",
     "'Dưới 10% thọ tối đa: đột phá để được cộng thọ nếu còn đủ năm xung kích, hoặc tìm đan tăng thọ.'", 1),
    ('đột phá: cẩm nang', "'Nút Đột phá sáng khi đầy tu vi và đang ở Đại viên mãn.'", "'Nút Đột phá sáng từ Hậu kỳ, nhưng nên chờ Đại viên mãn, đầy tu vi và phá xong bình cảnh: bấm sớm thì khó hơn và ra phẩm thấp hơn.'", 1),
    ('đột phá: giải thích mục Lộ trình', "tính theo đúng tình trạng nhân vật: tỉ lệ đột phá, tâm ma,", "tính theo đúng tình trạng nhân vật: đủ điều kiện đột phá chưa, thiếu gì, tâm ma,", 1),
    # nv.binhCanh là phần đã tích được, không phải dấu hiệu đang kẹt: kẹt mà chưa tích thì không báo, phá xong rồi vẫn báo.
    ('bình cảnh: việc nên làm', "if (Number(nv.binhCanh) > 0) { const bn =", "if (huyKetBinh(nv)) { const bn =", 1),
    ('bình cảnh: lời ở việc nên làm', "'Đang kẹt bình cảnh nên tu vi không lên. Dùng đan phá bình cảnh của cảnh giới này khi bế quan, hoặc chờ cơ duyên.'", "huyCauKetBinh(ctx)", 1),
    ('bình cảnh: lời khi có cơ duyên gần đây', "x: 'Gần đây có cơ duyên phá bình cảnh: ' + bn.ten + ' ở ' + placeName(ctx, bn.slot) + ' · đi ' + (bn.y > 0 ? yrs(bn.y) : 'tại chỗ') + '. Hoặc dùng đan phá bình cảnh khi bế quan.'",
     "x: huyCauKetBinh(ctx, 'Gần đây có cơ duyên phá bình cảnh: ' + bn.ten + ' ở ' + placeName(ctx, bn.slot) + ' · đi ' + (bn.y > 0 ? yrs(bn.y) : 'tại chỗ'))", 1),
    ('bình cảnh: tên chướng', "match(/Mang (.+?),/)", "match(/Mang (.+?)(?:,| thì )/)", 1),
    ('bình cảnh: dòng ở Mục tiêu', "if (Number(nv.binhCanh) > 0) { const pills =", "if (huyKetBinh(nv)) { const pills =", 1),
    ('bình cảnh: khung cẩm nang', "const bc = Number(nv.binhCanh) || 0;", "const bc = huyKetBinh(nv) ? 1 : 0;", 1),
    ('bình cảnh: lời trong khung', "'Kẹt bình cảnh thì tu vi không lên. Theo game: dùng đan phá bình cảnh khi bế quan (game tự hỏi), hoặc gặp cơ duyên làm bình cảnh lỏng đi hay vỡ tung.'",
     "'Tu vi đầy mà gặp ải là kẹt bình cảnh. Theo game: dùng đan phá bình cảnh (ngay trong túi hoặc khi bế quan), hoặc gặp cơ duyên làm bình cảnh lỏng đi hay vỡ tung. Bế quan tiếp cũng tích được vào phá ải nhưng chậm.'", 1),
    ('bình cảnh: Quanh đây', "if (Number(nv.binhCanh) > 0) sit.push(", "if (huyKetBinh(nv)) sit.push(", 1),
    ('bình cảnh: bảng Nhân vật', "['Bình cảnh', Number(nv.binhCanh) > 0 ? num(nv.binhCanh, 2) : null,", "['Bình cảnh', huyKetBinh(nv) ? 'đang kẹt, ' + huyTichBinh(nv) : null,", 1),
    # Vết thương có thể kịp lành trong lúc xung kích, nên chuyện đột phá khi bị thương để khung chẩn đoán nói.
    ('thương thế: việc nên làm', "Đánh hay đột phá lúc bị thương rất dễ mất mạng.'", "Đánh lúc bị thương rất dễ mất mạng.'", 1),
    ('thương thế: chi tiết việc nên làm', "', đánh hay đột phá lúc này dễ mất mạng.'", "', đánh lúc này dễ mất mạng.'", 1),
    ('thương thế: dòng ở Mục tiêu', "tu luyện chậm, đột phá dễ hỏng, thua trận dễ mất mạng.", "tu luyện chậm, thua trận dễ mất mạng.", 1),
    ('thương thế: mẹo ở Quanh đây', "Đừng đột phá lúc bị thương: thất bại có thể chết.'", "Muốn đột phá thì xem Tu hành → Lộ trình → Chẩn đoán Đột phá: vết thương không kịp lành mà hỏng thì có thể chết.'", 1),
    ('đột phá: mẹo thọ sắp cạn ở Quanh đây', "'Đột phá lên cảnh giới mới để được cộng thọ, hoặc tìm đan tăng thọ.'", "'Tìm đan tăng thọ, hoặc đột phá để được cộng thọ nếu còn đủ năm xung kích.'", 1),
    ('đột phá: cảnh báo thọ dưới 50 năm', "' Lo đột phá hoặc tìm đan / cơ duyên tăng thọ.'", "' Tìm đan / cơ duyên tăng thọ, hoặc đột phá nếu còn đủ năm xung kích.'", 1),
    ('đột phá: giải thích dòng Thọ còn', "Thọ còn ít thì ưu tiên đột phá hoặc tìm đan tăng thọ.", "Thọ còn ít thì tìm đan tăng thọ, hoặc đột phá nếu còn đủ năm xung kích.", 1),
    ('thương thế: tin đang trọng thương', "'Đánh hay đột phá lúc này rất dễ mất mạng: dưỡng thương hoặc dùng đan trị thương trước.'", "'Đánh lúc này rất dễ mất mạng: dưỡng thương hoặc dùng đan trị thương trước.'", 1),
    # Đầy tu vi mới là một điều kiện: Nguyên Anh còn cần ngộ đạo, chỗ đứng cũng có thể không cho ngồi.
    ('đột phá: nhật ký tự săn khi đầy tu vi', "'⚠ Tu vi đã đầy, đủ đột phá cảnh giới lớn. Săn tiếp chỉ được linh thạch, đồ rơi.'", "'⚠ Tu vi Đại viên mãn đã đầy. Săn tiếp chỉ được linh thạch, đồ rơi.'", 1),
    ('đột phá: tin của tự săn khi đầy tu vi', "'Đủ đột phá cảnh giới lớn. Tự săn vẫn chạy (chỉ được linh thạch, đồ rơi, khí vận); lo đột phá khi tiện.'",
     "'Xem đủ điều kiện chưa ở Tu hành → Lộ trình → Chẩn đoán Đột phá. Tự săn vẫn chạy (chỉ được linh thạch, đồ rơi, khí vận).'", 1),
    ('đột phá: giải thích nhắc sao lưu', "'Đột phá tỉ lệ thấp thì hiện 1 dòng nhỏ kèm nút 💾.", "'Tu vi đầy, sắp đột phá thì hiện 1 dòng nhỏ kèm nút 💾.", 1),
    ('đột phá: lời ở khung Sẹo', "'Đột phá thất bại có thể để lại sẹo. Dữ liệu game có các đan chữa sẹo dưới đây.'", "'Lần đột phá nào hỏng cũng để lại sẹo, game gọi là đạo cơ chấn tổn. Dữ liệu game có các đan chữa sẹo dưới đây.'", 1),
    # — 8.12.0 (Huy 2026-12-17): vân tay hàm game mod dùng, báo khi game đổi (them/92-van-tay.js; ý tưởng của Mèo Lão Tổ 4.32, không lấy kênh tắt từ xa) —
    ('vân tay: thẻ 🧬 trong Cài đặt', "box.append(bl); };", "box.append(bl); safe(() => { const vt = huyVtFold(fold); if (vt) box.append(vt); }); };", 1),
    ('vân tay: vào gói báo cáo', "gameHam: gameMethods(), core: surfaceNow()", "gameHam: gameMethods(), vanTay: safe(() => huyVtBao(), null), core: surfaceNow()", 1),
    ('vân tay: vào tệp báo lỗi', "'\\n\\n=== LỖI ĐÃ GHI ===\\n'", "'\\n\\n=== VÂN TAY HÀM GAME ===\\n' + safe(() => JSON.stringify(huyVtBao()), '') + '\\n\\n=== LỖI ĐÃ GHI ===\\n'", 1),
]


def dung():
    goc = (HTT / 'goc' / ('meo-' + GOC_VER + '.js')).read_text(encoding='utf-8')
    if '\r\n' in goc:
        sys.exit('tệp gốc có CRLF, dự kiến LF')
    s = goc
    loi = []
    for ten, cu, moi, n in VA + VA_GIAO_DIEN:
        c = s.count(cu)
        if c != n:
            loi.append(f'vá "{ten}": gặp {c} lần, cần {n}')
            continue
        s = s.replace(cu, moi)
    dau_san = "const SAN_MEMO = new Map(); const HIEM_EN = new Set();"
    cuoi_san = "function nodeHits(ctx) {"
    if s.count(dau_san) == s.count(cuoi_san) == 1:
        a, b = s.index(dau_san), s.index(cuoi_san)
        s = s[:a] + "function noiSan(ctx, id, body, srcs, interactive) { huyNoiSan(ctx, id, body, srcs, interactive); }\n" + s[b:]
    else:
        loi.append('không thấy khối nơi săn cũ')
    them = sorted((HTT / 'them').glob('*.js'))
    khoi = '\n'.join('/* ── them/' + p.name + ' ── */\n' + p.read_text(encoding='utf-8').replace('\r\n', '\n').rstrip('\n') for p in them)
    moc = "\nreturn {\nid: ID, name: NAME, version: VER, apiVersion: 1,\n"
    if s.count(moc) != 1:
        loi.append('không thấy chỗ chèn phần thêm (return { id: ID … })')
    else:
        s = s.replace(moc, '\n/* ───── phần thêm của Huy (tools/htt_v8/them) ───── */\nconst HUY_KHOI = [];\n' + khoi + '\n/* ───── hết phần thêm ───── */' + moc)
    dang_ky = "(window.tuTienMods || (window.tuTienMods = [])).push({"
    if s.count(dang_ky) != 1:
        loi.append('không thấy chỗ đăng ký mod để nối quyền Build')
    else:
        chu_so_huu = (ROOT / 'shared' / 'build-ownership.js').read_text(encoding='utf-8').rstrip('\n')
        s = s.replace(dang_ky, chu_so_huu + '\nconst BUILD_OWNER = vkBuildOwnership(VA_ID);\n' + dang_ky)
    for cu, moi in CHU:
        if cu not in s:
            loi.append(f'chữ "{cu}": không còn trong mã, bỏ khỏi CHU')
        s = s.replace(cu, moi)
    # build mẫu đi kèm mod lấy thẳng từ tệp dữ liệu, không giữ bản chép tay thứ hai trong mã
    cho_mau = '/*@BUILD_MAU*/null'
    if s.count(cho_mau) != 1:
        loi.append('không thấy chỗ đặt build mẫu đi kèm (' + cho_mau + ')')
    mau = json.loads((ROOT / 'data' / 'build-mauV2.json').read_text(encoding='utf-8'))
    s = s.replace(cho_mau, json.dumps(mau, ensure_ascii=False, separators=(',', ':')))
    if loi:
        print('\n'.join('✗ ' + x for x in loi))
        sys.exit(1)
    # giữ khối CAP_NHAT đang có ở cuối (tools/phat_hanh.py sẽ chép lại cho đúng bản)
    cu = DICH.read_text(encoding='utf-8') if DICH.exists() else ''
    i = cu.find('/*@CAP_NHAT')
    duoi = ('\n' + cu[i:].replace('\r\n', '\n')) if i >= 0 else ''
    with DICH.open('w', encoding='utf-8', newline='\n') as f:
        f.write(DAU + s.rstrip('\n') + '\n' + duoi.lstrip('\n'))
    print(f'Đã dựng {DICH.relative_to(ROOT)}: gốc Mèo {GOC_VER} + {len(VA) + len(VA_GIAO_DIEN)} vá + {len(them)} tệp thêm → bản {VER}')


if __name__ == '__main__':
    dung()
