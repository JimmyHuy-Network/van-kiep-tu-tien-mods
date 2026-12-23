# Chỉnh Chỉ Số Nhân Vật 0.1.0

1. Trong game, mở **Cấu hình → Mods → Cài mod**. Dùng **Chọn tệp .zip / .js** để cài ZIP, rồi tải lại game.
2. Vào một kiếp đang chơi. Mở **Mods → Chỉnh Chỉ Số Nhân Vật → Mở Chỉnh Chỉ Số Nhân Vật**.
3. Nhập mức cộng hoặc trừ cho từng chỉ số, bật **Bật mức chỉnh cho kiếp này**, rồi bấm **Áp dụng**. Các ô nhận số nguyên từ −1000 đến +1000.
4. Bỏ dấu bật và bấm **Áp dụng** để tạm ngưng. **Về mặc định** xóa cấu hình của kiếp hiện tại. **Đọc lại chỉ số** lấy số mới từ game.

**Gốc** là số trên nhân vật. **Hiệu lực** là kết quả hàm tính của game sau kinh mạch, các bonus đi qua hàm đó và mức chỉnh. Mức giảm dừng ở 0, hoặc ở giá trị gốc của hàm nếu game đã cho giá trị âm. Quà của Hệ Thống Hộ Đạo vẫn cộng vào chỉ số gốc.

Cấu hình nằm trong trình duyệt, theo bản đồ, seed, số kiếp và năm bắt đầu. Bản sao của cùng một kiếp trong cùng trình duyệt dùng chung cấu hình. Khi sang kiếp mới, cấu hình bắt đầu ở mặc định.

| Chỉ số | Ví dụ nơi game đọc giá trị hiệu lực |
| --- | --- |
| Ngộ tính | Phép thử sự kiện, gồm **Kinh không tiếng** ở Hồn Tháp, và tốc độ tu luyện |
| Thần thức | Tầm nhìn và cảm nhận trong chiến đấu |
| Khí vận | Hệ số tìm kho báu và kiếm vật phẩm |
| Thân pháp | Thời gian di chuyển và tốc độ chiến đấu |
| Căn cốt | Máu tối đa và hệ số hồi máu |

Một số điều kiện riêng, ví dụ ngưỡng linh ngộ khi đột phá, đọc số gốc trực tiếp. Các chỉ số đã tính lúc mở trận sẽ được tính lại ở trận mới. Game xếp mod vào nhóm thay đổi luật và khóa Tỉ thí khi mod đang được nạp. Muốn mở lại Tỉ thí, hãy tắt mod trong danh sách **Mods** rồi tải lại game.

Mod không khóa theo số bản game. Dấu của hai hàm được thay (`openCtx`, `effectiveStat`) hiện khớp với game 0.3.4 và 0.3.4b. Khi game sửa một trong hai hàm này, chỉ số trở về số thật của game và bảng báo "Chưa xác nhận được hàm tính chỉ số trên bản game này". Mức chỉnh đã lưu vẫn còn, có bản mod hợp thì dùng tiếp.
