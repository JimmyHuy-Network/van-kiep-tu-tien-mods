# Kho Dị Bảo 0.2.1

## Mang và dùng Túc Kiếp Quy Nguyên Đan

1. Kết thúc một kiếp đang bật mod để game ghi nhận năm chỉ số gốc của kiếp đó.
2. Vào **Bến Vong Xuyên → Kiếp tới → Mang vào kiếp tới**, chọn ô **Túc Kiếp Quy Nguyên Đan** như bảo vật khác. Món này chiếm một ô thường. Khi đủ ô, toàn bộ món đủ điều kiện được mang theo theo luật gốc; khi thiếu, chọn món mới ở lưới sẽ thay lựa chọn cũ nếu đã đầy.
3. Vào kiếp mới bằng Luân hồi gốc hoặc tính năng roll của V8. Bạn nhận một viên **Túc Kiếp Quy Nguyên Đan** (Nghịch Thiên) trong túi, không tự tăng chỉ số. Nếu dùng V8 để roll lại ngay đầu kiếp, hãy làm trước khi uống.
4. Từ **Luyện Khí**, vào **Túi đồ**, chọn viên rồi **Dùng**. Mỗi chỉ số gốc trong Thần thức, Ngộ tính, Khí vận, Thân pháp và Căn cốt chỉ tăng nếu nó thấp hơn số của kiếp trước. Không cộng dồn, không tính trang bị hay hiệu ứng tạm.

Phàm Nhân không dùng được và không mất viên. Lượt roll V8 thay một kiếp sau khi đã uống không cấp lại viên và không chuyển chỉ số đã uống sang seed mới. Biên nhận chống dùng lại lưu trong trình duyệt: nhập lại save trước lúc uống trên cùng trình duyệt có thể còn hiện viên, nhưng không uống lại được. Biên nhận không đồng bộ sang trình duyệt hoặc máy khác; không có bảo đảm chống quay lại trên thiết bị khác. Nâng cấp từ 0.1.0 không sửa số đã được cấp và ghi nhận dấu dùng cũ nếu kiếp có dấu đó còn trong save đang mở.

**Số ô mang bất diệt** mặc định **Theo game** (1 ô thường, tăng theo nâng cấp), hoặc tùy chỉnh 0–20. Đây là số ô dành cho vật đủ điều kiện, không phải số bản sao. Độ Hồn Linh và các món tự theo hồn vẫn không chiếm ô. Túc Kiếp Quy Nguyên Đan không dùng được cùng **Bỏ chân linh đã khắc** hoặc **Kiếp Tuyệt Mệnh**, và không tự cấp ở chiến dịch mới hay khi nhập mã kiếp.

Đan giữ nguyên mã vật phẩm và biên nhận khi cập nhật từ 0.2.0. Lựa chọn bật cũ vẫn giữ chỗ trong giới hạn ô, cho đến khi chọn lại bằng lưới.

## Thêm vật phẩm

Thêm định nghĩa vào danh mục `KHO` trong `mods/kho_di_bao/main.js` bằng ID `item.kho_di_bao_` và bổ sung cơ chế riêng nếu cần. Món tách khỏi Bảo lục gốc dùng `vongXuyenOnly: true`. Với Nghịch Thiên, đặt `pham_cap: 8` và `goi_y`; tránh tag `di_bao` nếu không muốn đưa vào nhóm rơi gốc. Không có bản sao các vật phẩm gốc được tạo bởi mod.

Mod viết cho game 0.3.4. Chỉ ghi snapshot riêng khi kết thúc kiếp; việc tạo kiếp trên bản sao không thay save đang chơi. Điều kiện uống được kiểm cả trong giao diện lẫn đường dùng vật phẩm gốc.

