# Xếp kinh mạch Chiến đấu trên game 0.3.6c

Hỗ Trợ Tân Thủ V8 và Hộ Đạo Build dùng chung bộ chấm lưới. Bản đối chứng là main `60773f71fa5649569f637dadb6404bcd67330a2b`, đã có thay đổi Quỷ tu của PR #112.

## Dữ liệu game và phần ước tính

- Game tính lưới hợp lệ, mảnh Thông, hệ số màu, huyệt, sinh khắc, lĩnh ngộ và kinh lộ. Game báo đường đi qua các công pháp đang Thông. Với pháp khí nối trực tiếp, kinh lộ có thể là ×1. Mỗi công pháp hợp hệ trên đường đóng góp +0,1 trong giới hạn của thể chất. Đường ngắn hơn không đồng nghĩa với hệ số cao hơn.
- Bộ chấm lấy bộ chiêu và chỉ số trận từ `combat/setup`. Pháp lực, nhục thân, sức chứa và hồi linh lực, giá và hồi chiêu đã tính theo trang bị, tâm pháp và thể chất. Hàm tính sát thương, khống chế, hộ thân, ma niệm, huyết nguyên và kiếm thế lấy từ các module chiến đấu của game. Kiếm thế có thể hưởng lợi từ nhiều kiếm vì game tính số nguồn kiếm riêng. Đội ngự linh lấy từ thiết lập ra trận của game. Bộ giải vẫn kiểm riêng điều kiện Kết khế, thu phục, chứa oán hồn và các mảnh chức năng của hướng tu.
- Điểm so lưới là ước tính sát thương trung bình nhân với sức trụ trước một mục tiêu chuẩn trong 16 lượt. Thứ tự chọn chiêu và quy đổi sức trụ là heuristic. Sát thương của đội, hiệu ứng có điều kiện, thay mục tiêu và quá trình hồi phục giữa các trận là những nguồn sai lệch so với thực chiến. Không dùng thuốc, phù hoặc tuổi thọ trong phép chấm. Chiêu tà được xét theo đạo hiện tại của nhân vật.
- Bộ giải dùng thời gian và số ứng viên giới hạn. Chế độ Kỹ thử lại mảnh ở tọa độ khác, tháo nhóm mảnh gần nhau rồi ghép lại và giữ lưới hợp lệ tốt nhất đã gặp. Ô trống và số pháp khí không tự cộng điểm. Món mẫu chỉ được ưu tiên theo tùy chọn. Ma Huyết thử thêm một lưới xuất phát từ bộ xếp trước đó và chấm lại bằng cùng điểm chiến đấu. AI native chạy trong bài kiểm, ngoài luồng xếp đồ. Xếp theo mẫu chỉ xét tập ứng viên của mẫu và giữ khóa. Bế quan và Đột phá tiếp tục dùng mục tiêu cũ. Bộ giải ưu tiên pháp khí chính hợp hướng đã chọn khi các điều kiện vận hành ngang nhau.

## Kiểm chứng

- `npm test` chạy cả hồi quy lưới nhỏ, khóa, bộ riêng và các kiểm tra Quỷ tu đã có.
- `npm run check:v8` và `npm run check:standalone` kiểm mã dựng lại và nội dung gói. Phép kiểm live dùng ZIP cài qua màn Mods với kiếp tổng hợp. `tests/v8-build-route-live.cjs` dùng cùng đối thủ, hồ sơ và seed cho hai bản.
- Nguồn live đã đọc là [game chính thức](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/), asset `index-LGi1v4X7.js`, SHA-256 `54cb6c418aac8d44063f68f043a6e2e00870af04030f36bc9838db5dc0c57872`. Một ca kiểm riêng dời Thanh Phong Kiếm từ đan điền trực tiếp sang qua Tầm Khoáng Tàng Chân Quyết, giữ nguyên hai món. Game trả kinh lộ ×1 → ×1,1 và uy lực native 31,07 → 39,30. Cả hai cấu hình thua sau hai lượt trước cùng đối thủ và seed; sát thương trung bình đạt 25,5 → 28,5.

### Đối chứng ZIP

Kiếp tổng hợp bắt đầu bằng cùng túi, lưới và một Thiết Kiếm khóa tay. Mỗi hàng chạy hai đối thủ ngang bậc với seed 7049 và 8039, rồi chạy lại đối thủ đầu với lượng máu gấp đôi và uy lực thấp hơn để kéo dài trận. Thắng tính theo `combatResult.thang`; địch tháo chạy được ghi riêng. Kết quả là một lần chạy, vì giới hạn thời gian có thể làm bộ giải thử số lượng lưới khác nhau.

| Hướng | Thắng cũ → mới | Trận kéo dài | Chỉ số khác |
| --- | --- | --- | --- |
| Kiếm, Luyện Khí | 3/3 → 2/3 | Bản cũ hạ địch ở lượt 11. Bản mới gây 94% máu rồi địch tháo chạy ở lượt 8. | Hai trận thường thắng sau 5 → 4 và 3 → 2 lượt. |
| Ngự thú, Trúc Cơ | 0/3 → 0/3 | Máu địch mất 1% → 20%. | Hai trận thường gây 9% → 48% và 64% → 91% máu. Hồi linh lực 12,6 → 20,1. Yêu thú và linh thú vẫn ra sân. |
| Ma Huyết, Nguyên Anh | 2/3 → 2/3 | Thắng sau 16 → 19 lượt, máu còn 47% → 26%. | Hồi linh lực 40,4 → 51,4. Bản mới giữ Thiết Kiếm khóa tại ô cũ, bản đối chứng giữ cờ khóa trong túi nhưng đã bỏ kiếm khỏi lưới. |

Phép kiểm native tách riêng xác nhận hai nguồn kiếm là Thiết Kiếm và Thanh Phong Kiếm nâng hệ số Kiếm thế từ 0,30 lên 0,40. Khi bỏ tâm pháp Kim Đao Mục Thú Kinh khỏi lưới Ngự thú đã thử, yêu thú Kết khế rời đội hình ra trận; linh thú vẫn ra sân.

Các luồng cài ZIP, xem trước, áp, giữ bộ bên cạnh và khóa tay đã được kiểm trong Chromium với viewport 390 × 844. Hộ Đạo Build còn kiểm thêm Lập Build mục tiêu và Xếp theo mẫu. Chưa đo Safari trên iPhone hoặc chuỗi nhiều trận có giữ thương tích giữa các trận.
