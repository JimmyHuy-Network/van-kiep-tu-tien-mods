# Kho Dị Bảo

## Thọ mệnh trường sinh

Mở **Mods → Kho Dị Bảo → Thọ mệnh trường sinh**, rồi chọn **Tải lại**. Tùy chọn mặc định tắt và chỉ bảo vệ người mang **Trường Sinh thể** khỏi tọa hóa do tuổi tác.

Tuổi đời vẫn tăng khi bế quan, đi lại và tu luyện trong Tháp Thời Lậu. Thọ nguyên tối đa và các khoản tiêu hao vẫn theo luật gốc. Nhân vật vẫn có thể tử trận, gặp tử kiếp, chết khi đột phá thất bại hoặc thiêu đốt đến cạn thọ nguyên.

Tắt tùy chọn và tải lại để trở về luật gốc. Nếu tuổi đã chạm hoặc vượt thọ nguyên tối đa, mod sẽ cảnh báo khi vào game. Lần tiếp theo thời gian trôi, nhân vật có thể tọa hóa.

## Mang và dùng Túc Kiếp Quy Nguyên Đan

1. Kết thúc một kiếp đang bật mod để game ghi nhận sáu chỉ số gốc của kiếp đó, gồm cả Đạo tâm.
2. Vào **Bến Vong Xuyên → Kiếp tới → Mang vào kiếp tới**, chọn ô **Túc Kiếp Quy Nguyên Đan** như bảo vật khác. Món này chiếm một ô thường. Khi đủ ô, toàn bộ món đủ điều kiện được mang theo theo luật gốc; khi thiếu, chọn món mới ở lưới sẽ thay lựa chọn cũ nếu đã đầy.
3. Vào kiếp mới bằng Luân hồi gốc hoặc tính năng roll của V8. Bạn nhận một viên **Túc Kiếp Quy Nguyên Đan** (Nghịch Thiên) trong túi, không tự tăng chỉ số. Nếu dùng V8 để roll lại ngay đầu kiếp, hãy làm trước khi uống.
4. Từ **Luyện Khí**, vào **Túi đồ**, chọn viên rồi **Dùng**. Với Thần thức, Ngộ tính, Khí vận, Thân pháp, Căn cốt và Đạo tâm, đan lấy số gốc cao hơn giữa kiếp hiện tại và kiếp liền trước. Đạo tâm giữ phần thập phân và tuân theo giới hạn của game. Trang bị và hiệu ứng tạm không ảnh hưởng đến số ghi lại hoặc số dùng để so sánh.

Bản ghi cũ thiếu Đạo tâm vẫn dùng được cho năm chỉ số gốc đã lưu. Bến Vong Xuyên và thông báo khi uống sẽ báo thiếu dữ liệu Đạo tâm gốc. Cập nhật mod giữa một kiếp đã dùng đan không cấp thêm lượt uống.

Phàm Nhân không dùng được và không mất viên. Lượt roll V8 thay một kiếp sau khi đã uống không cấp lại viên và không chuyển chỉ số đã uống sang seed mới, dù roll thêm nhiều lượt. Mỗi kiếp uống một lần.

Dấu đã uống nằm trong save của kiếp, cùng chỗ với chỉ số vừa nâng. Vì vậy về Checkpoint hoặc nhập save trước lúc uống thì chỉ số lùi về mức cũ, viên đan có lại trong túi và uống lại được; đưa save sang máy khác cũng giữ đúng dấu này. Bản đầu của 0.2.1 lưu dấu trong trình duyệt, nên sau khi về Checkpoint thì mất chỉ số mà viên đan không uống lại được nữa. Nâng cấp từ 0.1.0 không sửa số đã được cấp; kiếp còn dấu của bản đó không được phát thêm viên.

Tắt mod rồi chọn **Bỏ nội dung mod và vào tiếp** thì game bỏ viên đan khỏi túi. Bật lại mod thì viên đó được trả vào túi nếu kiếp này chưa uống. Đưa save qua một máy không cài mod rồi nhập về cũng vậy.

**Số ô mang bất diệt** mặc định **Theo game** (1 ô thường, tăng theo nâng cấp), hoặc tùy chỉnh 0–20. Đây là số ô dành cho vật đủ điều kiện, không phải số bản sao. Độ Hồn Linh và các món tự theo hồn vẫn không chiếm ô. Túc Kiếp Quy Nguyên Đan không dùng được cùng **Bỏ chân linh đã khắc** hoặc **Kiếp Tuyệt Mệnh**, và không tự cấp ở chiến dịch mới hay khi nhập mã kiếp.

Đan giữ nguyên mã vật phẩm và biên nhận khi cập nhật từ 0.2.0. Lựa chọn bật cũ vẫn giữ chỗ trong giới hạn ô, cho đến khi chọn lại bằng lưới.

## Khi game đổi bản

Lúc khởi động, mod đối chiếu dấu mã nguồn trong `/mod/patchable.json` của bản game đang chạy. Chuỗi luân hồi, dị bảo và đan có bộ dấu riêng. Thọ mệnh trường sinh kiểm dấu của các hàm mở ngữ cảnh hành động, tính thời gian và tính thọ nguyên tối đa.

- Khi một bộ dấu khớp, tính năng tương ứng hoạt động kể cả khi số bản game đã đổi.
- Khi một bộ dấu khác hoặc bảng dấu không đọc được, tính năng cần bộ dấu đó tạm nghỉ và hiện thông báo. Tên hàm khác dấu nằm trong nhật ký ở màn **Mods**.

Trong lúc chuỗi đan tạm nghỉ, viên đan đang có vẫn nằm trong túi và chưa uống được. Số ô mang về theo luật gốc. Nếu muốn mang đan sang kiếp sau, hãy đợi chuỗi đan hoạt động lại rồi luân hồi.

Gói 0.2.2 phát hành ngày 2026-12-22 chỉ chạy khi số bản game đúng bằng 0.3.4. Trên 0.3.4b gói đó tự tắt mà không khai viên đan, nên game hỏi "Thiếu mod" rồi bỏ viên đan khỏi túi. Cài bản này đè lên thì viên đó được trả lại nếu kiếp đó chưa uống và chưa kết thúc.

## Thêm vật phẩm

Thêm định nghĩa vào danh mục `KHO` trong `mods/kho_di_bao/main.js` bằng ID `item.kho_di_bao_` và bổ sung cơ chế riêng nếu cần. Món tách khỏi Bảo lục gốc dùng `vongXuyenOnly: true`. Với Nghịch Thiên, đặt `pham_cap: 8` và `goi_y`; tránh tag `di_bao` nếu không muốn đưa vào nhóm rơi gốc. Không có bản sao các vật phẩm gốc được tạo bởi mod.

Khi game chuyển dị bảo sang Bảo lục, mod lọc viên đan khỏi cả danh sách đã chọn lẫn danh sách đồ chờ chuyển. Mod ghi các chỉ số gốc khi kết thúc kiếp. Tạo kiếp chỉ ghi biên nhận lên nhân vật trả về cho đúng dòng luân hồi, kể cả khi V8 thử seed trên bản sao. Điều kiện uống được kiểm cả trong giao diện lẫn đường dùng vật phẩm gốc.

