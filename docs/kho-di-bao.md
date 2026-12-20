# Kho Dị Bảo 0.1.0

## Dùng trong game

Cài mod rồi kết thúc một kiếp để ghi năm chỉ số gốc. Ở màn chuẩn bị kiếp kế, chọn **Vong Xuyên → Kiếp tới → Kho Dị Bảo**. Bất Diệt (Nghịch Thiên) nằm sẵn ở đây; không cần farm. Tích **Mang Bất Diệt**, rời bến và bấm **Luân hồi** như bình thường.

Bất Diệt dùng **một ô thường** và được dùng tại bến, không sinh bản sao trong túi. Với Thần thức, Ngộ tính, Khí vận, Thân pháp, Căn cốt, game giữ số lớn hơn giữa giá trị gốc của kiếp cũ và giá trị của kiếp mới. Không cộng dồn, không mang hiệu ứng trang bị, chỉ số cộng tạm, tu vi hay hành lý. Mỗi lần dùng phải chọn lại; tải lại trang ở bến cũng cần chọn lại. Nếu vừa cài khi kiếp trước đã kết thúc, mặc định không đoán lại chỉ số không có trong save.

**Số ô mang bất diệt** mặc định **Theo game** (1 ô thường, tăng theo nâng cấp); cũng có thể đặt 0–20. Đây là số ô dành cho bảo vật đủ điều kiện, không phải số bản sao. Các món tự theo hồn như Độ Hồn Linh không chiếm ô và vẫn theo kiếp nếu đặt 0. **Bỏ chân linh đã khắc** và **Kiếp Tuyệt Mệnh** tiếp tục theo quy tắc của game.

## Thêm vật phẩm

Thêm định nghĩa vào danh mục `KHO` trong `mods/kho_di_bao/main.js`, dùng ID bắt đầu `item.kho_di_bao_` và thêm cơ chế riêng nếu cần. Món dùng riêng ở Vong Xuyên đặt `vongXuyenOnly: true` để không thay yêu cầu sưu tầm của Bảo lục gốc. Với Nghịch Thiên, dùng `pham_cap: 8` và có trường `goi_y` theo trình kiểm tra game. Không thêm tag `di_bao` cho món không được phép rơi theo hệ thống gốc.

Snapshot chỉ ghi dữ liệu riêng của mod vào meta lúc game kết thúc kiếp. Mức nền chỉ được nâng qua hành động mod khi game phát `runStart` của kiếp kế cùng tuyến, không vá hàm dự đoán hay tải save; lựa chọn để trong phiên. Gói này kiểm chữ ký hook của game 0.3.4. Ở bản khác, mod không đăng ký thay đổi luật.

