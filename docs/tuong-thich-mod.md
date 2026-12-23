# Các mod chạy chung (game 0.3.4b)

`npm run test:tuong-thich:live` cài các ZIP trong `dist/` vào một hồ sơ trình duyệt mới, chơi trên game web thật rồi so toàn bộ kiếp, dữ liệu xuyên kiếp, chỉ số hiệu lực và lựa chọn của từng mod trước và sau mỗi việc. Đặt `TT_ZIP_<id>=đường/dẫn.zip` để thử một ZIP khác.

## Đã thử

Năm mod V8, Kho Dị Bảo, Tự Lưu Save, Hệ Thống Hộ Đạo, Chỉnh Chỉ Số Nhân Vật cùng bật. Nhân vật ở kiếp 2, Luyện Khí, còn viên Túc Kiếp Quy Nguyên Đan, đã nhận quà Hộ Đạo, Ngộ tính +10, Căn cốt −2, V8 chọn Kiếm tu cho Bộ 1.

| Việc | Kết quả |
|---|---|
| Tải lại trang, xuất rồi nhập save | Giữ nguyên tất cả |
| Tắt từng mod trong năm mod, chơi tiếp, bật lại | Không mất gì. Tắt Chỉnh Chỉ Số thì về chỉ số thật |
| Về Checkpoint đặt trước lúc uống đan và nhận nhiệm vụ | Mọi thứ về đúng lúc đặt, đan uống lại được, mỗi kiếp một lần |
| Về Checkpoint lúc V8 đang Tự săn | Nạp xong thì V8 dừng, năm không chạy tiếp. Bấm tay thì phải dừng Tự săn trước, xem mục dưới |
| Luân hồi gốc | Có đúng một viên đan. Mức chỉnh chỉ số và lựa chọn cũ không lây sang kiếp mới |
| V8 tự luân hồi nhiều lượt | Mỗi kiếp thay thế có đúng một viên. Đã uống rồi roll thì không có thêm |
| Nhiệm vụ Hộ Đạo và Tự xếp | Tự xếp không gỡ mảnh đã gắn, V8 không bán hay ném mảnh nhiệm vụ |
| Đưa save sang máy không cài mod rồi về | Kiếp giữ nguyên, viên đan được trả lại |

Cài thêm Điều Chỉnh Thu Hoạch, Boss & Rơi Dị Bảo và Ma Tu Chỉ Nam (tám mod cùng lúc): game nhận đủ các hàm thay, không hai mod nào thay cùng một hàm. Tỉ lệ rơi Dị Bảo cố định 30% không bị hệ số ×10 của Thu Hoạch nhân thêm. Chưa thử tắt bật từng mod trong ba mod này.

Không thử Hỗ Trợ Tân Thủ 7.x cùng V8: hai bản chung gốc, cài cả hai thì chỉ bản nạp trước chạy.

## Dừng Tự săn trước khi về Checkpoint

Lúc Tự săn chạy, V8 tự bấm **Hủy** mọi hộp hỏi của game để không bị kẹt. Hộp "Về check point" của Tự Lưu Save cũng bị đóng theo: đo bốn lần với V8 8.12.11 và Tự Lưu Save 0.2.5, hộp chỉ mở được 0,2 tới 0,3 giây rồi V8 săn tiếp. Bấm **Dừng săn**, đánh xong trận đang dở (nút Checkpoint ẩn trong trận) rồi về Checkpoint thì bình thường.

Ca test ở bảng trên bấm nhanh hơn mức đó nên thường đạt, và có thể rớt lúc máy bận. Chỗ cần sửa nằm ở V8 (`autoStep`), chưa sửa.

## Đặt theo trình duyệt, không đi theo save

Mức chỉnh của Chỉnh Chỉ Số, cài đặt của V8, số ô mang của Kho Dị Bảo và danh sách bản lưu của Tự Lưu Save nằm trong trình duyệt. Đưa save sang máy khác thì phải đặt lại.

## Lỗi của game khi xoay điện thoại

Bản game 0.3.4 (mã `index-BzsjiWPh.js`) hiện "Thiên đạo rối loạn" khi đang trong kiếp mà bề ngang màn hình đi qua mốc 700 px, kể cả không cài mod nào. Điện thoại cỡ 390×844 xoay ngang là gặp. Màn 375×667 xoay ngang vẫn dưới 700 px nên không sao. Bấm **Tải lại** thì vào lại đúng kiếp đó. Vì vậy các test đổi cỡ màn hình trước khi vào kiếp.

Nguyên nhân nằm ở thanh gợi ý nhanh của game: số lần gọi hook của React đổi theo điều kiện màn hình (`!la("(max-width: 700px)") && !la("(orientation: landscape) …")`). Mod không sửa chỗ này.

Thử lại ngày 2026-12-23 trên 0.3.4b (mã `index-Co9x-opf.js`), không cài mod, Chromium giả điện thoại 390×844: xoay cả hai chiều đều không còn sập. Chưa thử trên iPhone thật.
