// ♻ Đặt lại MỌI cài đặt mod (bản Huy, port từ 5.0.3 tm4-1545). Nút ở Cài đặt → 🔁 Mã cài đặt · chuyển máy.
// Ghi cài đặt chỉ còn các khóa dữ liệu cần giữ rồi tải lại trang; trong lúc chờ tải lại, saveCfg không ghi đè (vá "đặt lại: saveCfg chờ tải lại").
// Không đụng save game, sao lưu kiếp, mod khác, tùy chọn mod trong màn Mods của game.
const CFG_GIU = ['watch', 'winPos', 'fabPos', 'tsPos', 'daChao', 'tabs', 'tabsVer', 'thuTu', 'hang', 'hangCl', 'quanTam', 'banLog'];
function resetCfg() { const giu = {}; for (const k of CFG_GIU) if (CFG[k] !== undefined) giu[k] = CFG[k];
  if (CFG.san && CFG.san.boQua) giu.san = { boQua: CFG.san.boQua }; if (CFG.dan && CFG.dan.chi) giu.dan = { chi: CFG.dan.chi };
  /* Trạng thái sở hữu khóa nằm trong cấu hình, còn khóa thật nằm trong save: giữ sổ để khi nạp lại mod có thể đối soát/mở đúng khóa do mod đặt. */
  if (CFG.khoaMod) giu.khoaMod = CFG.khoaMod;
  globalThis.__HTT_RESET = true; try { localStorage.setItem(LS + 'cfg', JSON.stringify(giu)); } catch (_) { globalThis.__HTT_RESET = false; return false; }
  setTimeout(() => location.reload(), 300); return true; }
function huyResetNut(b) {
  b.append(row(btn('♻ Đặt lại MỌI cài đặt mod', async () => {
    if (!(await hoiChac('Đặt lại mọi cài đặt Hỗ Trợ Tân Thủ về mặc định?', 'Mọi công tắc, tùy chọn Tự săn / Tự Tông Vụ / Tự Cơ Duyên / Luân Hồi / Túi đồ / Giao diện về như mới cài. Tự động đang chạy sẽ dừng, trang tải lại.\nGIỮ nguyên: danh sách theo dõi, quan tâm, con "Không đánh", nhật ký bán, vị trí cửa sổ và nút, thứ tự mục, sổ nhận diện món do mod tự khóa để tránh sót khóa trong save. Save game không bị đụng.'))) return;
    safe(() => autoStop('Đã tắt để đặt lại cài đặt.', true)); act('đặt lại mọi cài đặt');
    if (!resetCfg()) toast('Không ghi được bộ nhớ trình duyệt, chưa đặt lại.'); else toast('Đã đặt lại, đang tải lại trang…');
  }, 'nut-phu')), el('div', S.sub, 'Đưa mọi cài đặt của mod về mặc định, giữ các danh sách bạn đã tạo. Khác với Nhập mã: không cần mã.'));
}
