// 8.2.0: bật cả bản Huy 7.x (id ho_tro_tan_thu_tm) lẫn V8 thì hai mod dùng chung tên window.__HTT_*, cùng khóa / mở khóa món và cùng tự xếp kinh mạch, giành nhau.
// Mod không tắt được mod khác, nên: báo đỏ rõ ràng (mỗi lần mở trang), và V8 tạm không đụng khóa món (khoaBuild) để không tranh với 7.x. Tắt một bản ở Cấu hình → Mods rồi F5.
function haiBanKiem() { const co7 = !!(window.tuTienMods || []).some((m) => m && m.id === 'ho_tro_tan_thu_tm'); if (co7 === HAI_BAN) return; HAI_BAN = co7;
  if (co7) { safe(() => act('phát hiện bản 7.x đang chạy cùng V8')); safe(() => notify('mod', 'hai-ban-7-8', 'Đang bật cả Hỗ Trợ Tân Thủ 7.x lẫn V8', 'Hai bản giành nhau khóa món, tự xếp kinh mạch và tự săn. Vào Cấu hình → Mods tắt một bản rồi tải lại trang. Trong lúc này V8 không tự khóa / mở khóa món.', { lv: 'do', vuot: true })); } }
HUY_KHOI.push(() => { setTimeout(() => safe(haiBanKiem), 4000); setInterval(() => safe(haiBanKiem), 10000); });
