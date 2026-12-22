# V8: giao diện

Mã nằm ở `tools/htt_v8/giao_dien.py` (các vá lên bản gốc) và `tools/htt_v8/them/05-giao-dien.js` (hàm dùng chung). Các bảng riêng của V8 nằm trong những tệp còn lại của `them/`.

## Mục cũ nay ở đâu

| Trước đây | Bây giờ | Vì sao gộp |
|---|---|---|
| Tài vật → Tìm, Tài vật → Canh đồ | Tài vật → **Tìm và canh** | Tìm món rồi canh món là một việc liền nhau |
| Bản thân → Chép tình trạng | Bản thân → Nhân vật, khung cuối | Cùng đọc một bộ số liệu nhân vật |
| Thêm → Bảo vệ mắt | Thêm → Cài đặt → Giao diện | Là cài đặt hiển thị |
| Bản thân → Nhân vật → Build hợp tư chất | Tu hành → Hướng tu, khung cuối | Cùng trả lời câu "nên tu theo đường nào" |

Khi mở mod với cấu hình cũ, mục đang chọn được đổi sang chỗ mới và đúng khung được mở. Tin cũ trong Hộp tin cũng vậy. Bảng này có trong mod ở Thêm → Hướng dẫn → Mod có gì.

Không gộp, vì tên gần nhau nhưng việc khác nhau:

- **Build mẫu** (chọn mẫu để tham khảo), **Build mục tiêu** (món cần kiếm) và **Tự xếp** (đổi lưới).
- **Tìm và canh** (tìm một món bất kỳ) và **Dị bảo** (lịch xuất hiện của dị bảo).
- **Tự săn**, **Tự tông vụ** và **Tự cơ duyên**: mỗi cái là một chế độ tự chạy có luật dừng riêng.

## Quy ước

- Đầu mỗi mục là một câu nói mục này để làm gì. Nút chính nằm ngay dưới, chi tiết phụ nằm trong khung thu gọn.
- Khung thu gọn dùng `huyKhung`. Mỗi khung có khóa `data-khung`; test tìm khung bằng khóa này, không tìm bằng biểu tượng vì biểu tượng được thay bằng nét mực lúc vẽ.
- Trạng thái trống, bị khóa và lỗi dùng `huyBao`. Chọn một trong vài giá trị dùng `chonNut`, bật tắt dùng `batTat`.
- Nút chỉ viết hoa chữ đầu. Tên mục trong câu chỉ đường viết theo dạng "Nhóm → Mục → Khung".
- Chữ đạt tương phản 4,5:1 trên nền giấy. Trên màn cảm ứng, vùng chạm cao từ 40 px.

## Kiểm thử

`npm run test:giao-dien:live` cài ZIP vào game thật bằng Chromium và mở mọi mục, trước và sau khi mở hết khung, ở 1280×900, 390×844, 360×740 và 320×568. Ba cỡ sau là giả lập màn cảm ứng của Chromium, không phải Safari trên iPhone. Đặt `V8_TEST_ZIP` để thử một ZIP khác bản trong `dist/`.
