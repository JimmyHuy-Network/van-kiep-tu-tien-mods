# Build mẫu Huyết tu (V8, game 0.3.4)

Huyết tu có mẫu riêng, không còn dùng chung mẫu Ma tu. Mẫu Ma tu giữ nguyên, ai đang chọn Ma tu thì vẫn thấy mẫu cũ.

## Cách chọn món

Bộ dò gọi thẳng hàm trận của game đang chạy (`tools/mo_phong_mau`), kể cả `controlCap` cho trần khống ma và `loseControl` khi vượt trần. Mỗi cảnh giới phải có đủ các chức năng mà game có món ở cảnh giới đó, chỉ dùng món gắn được và kiếm được theo bảng `content/itemSources`, không dùng Dị Bảo hay món riêng của tông.

| Cảnh giới | Món chính (chức năng) | Thêm khi còn ô trống |
|---|---|---|
| Phàm Nhân | Thứ Huyết Trâm (chồng xuất huyết), Âm Cốt Kiếm (chồng xuất huyết), Thú Miên Quyết, Quy Giáp Thuẫn | không |
| Luyện Khí | Dưỡng Huyết Quyết (tăng trần huyết nguyên), Câu Hồn Tỏa (đốt ma niệm), Huyết Hỏa Châm (chồng xuất huyết), Huyết Bạo Chỉ (nổ xuất huyết), Quỷ Ảnh Bộ, Tịch Âm Y | không |
| Trúc Cơ | Huyết Sát Phiên (đốt ma niệm), Xích Huyết Thuẫn (tiêu huyết nguyên), Thực Huyết Liêm (chồng xuất huyết), Dưỡng Huyết Quyết (tăng trần huyết nguyên), Huyết Bạo Chỉ (nổ xuất huyết), Thứ Huyết Trâm (chồng xuất huyết), Bàn Thạch Hộ Thể Công, Bách Thú Linh Bài | Thủy Mộc Trường Thanh Kinh |
| Kết Đan | Huyết Thần Tái Tạo (đốt ma niệm), Huyết Mang Kinh (chồng xuất huyết), Xích Huyết Thuẫn (tiêu huyết nguyên), Huyết Hải Chân Kinh (tăng trần huyết nguyên), Huyết Nguyệt Liêm (nổ xuất huyết), Thứ Huyết Trâm (chồng xuất huyết), Tam Nguyên Quy Nhất Công, Thái Thượng Huyền Thủy Kinh, Độc Hạt Công | Minh Phủ Lệnh, Huyết Phược Chú |
| Nguyên Anh | Xích Luyện Ma Đao (chồng xuất huyết), Huyết Thần Tái Tạo (đốt ma niệm), Huyết Mang Kinh (chồng xuất huyết), Bất Diệt Huyết Kinh (tăng trần huyết nguyên), Huyết Nguyệt Liêm (nổ xuất huyết), Tụ Huyết Hồ Lô (tiêu huyết nguyên), Lưu Vân Quyết, Thần Tiêu Lôi Kinh, Thiên Công Hạp, Xích Hủy Tiên | Âm Ti Ấn, Bích Thiềm Bội, Vô Ảnh Ngoa, Thanh Đế Trường Xuân Kinh |
| Hóa Thần | Tu La Sát Kiếm (chồng xuất huyết), Huyết Thần Tái Tạo (đốt ma niệm), Huyết Tuyền Ma Bình (chồng xuất huyết), Huyết Hải Chân Kinh (tăng trần huyết nguyên), Bất Diệt Huyết Kinh (tăng trần huyết nguyên), Xích Huyết Thuẫn (tiêu huyết nguyên), Huyết Nguyệt Liêm (nổ xuất huyết), Thứ Huyết Trâm (chồng xuất huyết), Thái Cổ Yêu Đan, Kiến Mộc Thiên Kinh, Khai Vật Chân Kinh | Bỉ Ngạn Trâm, Cửu Phẩm Liên Đài, Cửu U Hàn Ma Kinh |

Phàm Nhân chưa có tâm pháp tăng trần, chiêu nổ và chiêu đốt. Luyện Khí chưa có món tiêu huyết nguyên. Một món có thể giữ hai chức năng, ví dụ Huyết Hỏa Châm vừa chồng xuất huyết vừa nạp ma niệm.

## Tỉ lệ thắng trước và sau

Trước là mẫu Ma tu cũ, vì trước đây Huyết tu dùng chung. Sau là mẫu mới. Hai bên cùng nhân vật, đối thủ, thế giới và seed. Đối thủ là nửa danh sách chưa dùng khi dò, đánh liền nhau nên ma niệm dồn từ trận này sang trận sau.

| Cảnh giới | Số trận mỗi mẫu | Hợp hệ, Huyền Vũ thể | Phàm thể | Phàm thể, lệch hệ | Ma niệm sau cùng (trước, sau) | Thua chủ yếu vì |
|---|---|---|---|---|---|---|
| Phàm Nhân | 408 | 72% → **94%** | 49% → **88%** | 45% → **84%** | 148/124/123, 124/122/124 | thua sát nút (31), thiếu sát thương (13), cạn linh lực (2) |
| Luyện Khí | 1164 | 92% → **99%** | 51% → **99%** | 91% → **99%** | 244/589/511, 50/40/47 | thua sát nút (8), thiếu sát thương (2), gục trong 3 hiệp (1) |
| Trúc Cơ | 1032 | 49% → **100%** | 6% → **74%** | 62% → **99%** | 260/175/196, 4/7/2 | cạn linh lực (50), thua sát nút (33), gục trong 3 hiệp (5) |
| Kết Đan | 1164 | 44% → **82%** | 8% → **58%** | 60% → **82%** | 217/262/141, 64/26/52 | gục trong 3 hiệp (113), thiếu sát thương (92), thua sát nút (80) |
| Nguyên Anh | 816 | 40% → **92%** | 7% → **34%** | 40% → **85%** | 346/208/439, 75/42/70 | gục trong 3 hiệp (84), cạn linh lực (78), thua sát nút (51) |
| Hóa Thần | 396 | 19% → **51%** | 12% → **20%** | 41% → **59%** | 62/9/8, 75/85/82 | gục trong 3 hiệp (85), thua sát nút (78), thiếu sát thương (54) |

Mẫu cũ có ít món hơn (5 tới 9 món, so với 4 tới 14), nên một phần chênh lệch đến từ việc dùng hết ô. Từ Kết Đan trở lên phần lớn món chỉ có ở đấu giá hoặc rơi hiếm, gom đủ sẽ lâu; thiếu món thì tỉ lệ thấp hơn bảng này.

Chưa thắng ổn định (dưới 60% ở ít nhất một nhân vật thử): Kết Đan, Nguyên Anh và Hóa Thần khi phàm thể; Hóa Thần cả khi hợp hệ. Mod ghi rõ câu này ngay trong Build mẫu. Phàm thể ở phép đo là người mới lên cảnh giới (sơ kỳ), còn đối thủ có cả tinh anh. Không có căn cứ để gọi mẫu nào là mạnh nhất: bộ dò chỉ xét một phần rất nhỏ các tổ hợp.

## Nhân vật Luyện Khí Đại viên mãn

Thiên linh căn Thủy, Huyền Vũ thể, 24 ô Thủy và 3 ô Vô sắc, bản tâm 3, trần khống ma 43. Đấu với 133 đối thủ Luyện Khí, mỗi đối thủ ba thế giới.

| Bộ | Ma niệm 13 | Ma niệm 40 | Ma niệm 62 | 133 trận liền, ma niệm cuối |
|---|---|---|---|---|
| Đồ đang có (Dưỡng Huyết Quyết, Âm Sát Quyết, Huyết Ảnh Chỉ, Thứ Huyết Trâm, Huyền Âm Sa Y) | 99% | 99% | 90% | thắng 111, ma niệm 476 |
| Mẫu Ma tu cũ, đủ món | 100% | 100% | 100% | thắng 129, ma niệm 373 |
| Mẫu Huyết tu mới, đủ món | 100% | 100% | 100% | thắng 133, ma niệm 43 |
| Mẫu mới, thiếu Câu Hồn Tỏa | 100% | 100% | 99% | |
| Mẫu mới, thiếu Huyết Bạo Chỉ | 100% | 100% | 100% | |
| Mẫu mới, dùng Huyết Ảnh Chỉ thay Huyết Hỏa Châm | 100% | 100% | 100% | |

Đánh lẻ từng trận thì ở Luyện Khí mẫu nào cũng gần như thắng hết, và mẫu Ma tu cũ còn kết thúc nhanh hơn (khoảng 3 hiệp so với 5). Khác biệt nằm ở ma niệm: mẫu cũ không có chiêu đốt nên càng đánh càng vượt trần, mẫu mới giữ quanh trần. Vượt cấp lên đấu Trúc Cơ thì cả hai đều chỉ thắng khoảng 10%, đừng thử.

## Đi đường

Mục "Đi đường: che ma khí" trong Kinh mạch hiện Ma khí (`demonAura`), Liễm tức (`concealment`) và xác suất bị nhận ra (`detectChance`) ở nơi đang đứng và ở nơi đã biết dễ lộ nhất. Thiếu thì liệt kê món cần tìm kèm nguồn. Có đủ thì "Xem bộ đi đường" dựng bộ che từ đồ đang có, cho xem trước rồi mới áp dụng.

Bộ che gần như không còn món tà. Đeo liền nhiều năm (Luyện Khí là 5 năm) thì đạo cơ chuyển sang chính đạo, mất hút máu và chiêu ma niệm. Vì vậy nên để ở một bộ kinh mạch riêng và đổi lại khi tới nơi. Mod nhắc điều này ở bản xem trước.

## Kiểm lại

`npm run test:huyet-tu:live` chạy trên game web thật: đủ chức năng từng cảnh giới, thiếu món, ma niệm 13/40/62, đủ và thiếu Liễm tức, cấu hình Ma tu cũ, 24 trận liền. Số đo gốc nằm ở `docs/v2-matrix/tran-0.3.4.json`.
