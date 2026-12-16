// 8.3.5 (đo trong game 2026-12-16): bật cả bản Huy 7.x (id ho_tro_tan_thu_tm) lẫn V8 thì KHÔNG giành nhau: cả hai cùng gốc Mèo, mod nạp sau thấy cờ window.__HTT_DANG_CHAY của mod nạp trước và nằm im.
// Bản nào đứng trên trong Cấu hình → Mods thì chạy (7.x đứng trên → V8 không chạy gì; V8 đứng trên → 7.x không chạy gì). Mã này chỉ chạy khi V8 là bản đang chạy, nên chỉ cần báo rõ cho người chơi biết (không dừng tính năng nào của V8).
// 8.2.0 từng coi đó là 'đang chạy cùng' và tắt khóa món của V8; 8.3.5 bỏ vì 7.x lúc đó không làm gì.
function haiBanKiem() { const co7 = !!(window.tuTienMods || []).some((m) => m && m.id === 'ho_tro_tan_thu_tm'); if (!co7) return;
  safe(() => notify('mod', 'hai-ban-7-8', 'Đang bật cả Hỗ Trợ Tân Thủ 7.x lẫn V8', 'Chỉ bản đứng trên trong Cấu hình → Mods chạy (hiện là V8); bản 7.x nằm im nên không giành nhau. Nên tắt bản không dùng cho gọn.', { lv: 'vang' })); }
HUY_KHOI.push(() => { setTimeout(() => safe(haiBanKiem), 4000); });
