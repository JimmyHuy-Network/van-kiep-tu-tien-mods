# Xếp kinh mạch Chiến đấu trên game 0.3.6c

Hỗ Trợ Tân Thủ V8 và Hộ Đạo Build dùng chung bộ chấm lưới. Bản đối chứng là main `60773f71fa5649569f637dadb6404bcd67330a2b`, đã có thay đổi Quỷ tu của PR #112.

## Dữ liệu game và phần ước tính

- Game tính lưới hợp lệ, mảnh Thông, hệ số màu, huyệt, sinh khắc, lĩnh ngộ và kinh lộ. Game báo đường đi qua các công pháp đang Thông. Với pháp khí nối trực tiếp, kinh lộ có thể là ×1. Mỗi công pháp hợp hệ trên đường đóng góp +0,1 trong giới hạn của thể chất. Đường ngắn hơn không đồng nghĩa với hệ số cao hơn.
- Bộ chấm lấy bộ chiêu và chỉ số trận từ `combat/setup`. Pháp lực, nhục thân, sức chứa và hồi linh lực, giá và hồi chiêu đã tính theo trang bị, tâm pháp và thể chất. Hàm tính sát thương, khống chế, hộ thân, ma niệm, huyết nguyên và kiếm thế lấy từ các module chiến đấu của game. Kiếm thế có thể hưởng lợi từ nhiều kiếm vì game tính số nguồn kiếm riêng. Đội ngự linh lấy từ thiết lập ra trận của game. Bộ giải vẫn kiểm riêng điều kiện Kết khế, thu phục, chứa oán hồn và các mảnh chức năng của hướng tu.
- Điểm so lưới cộng sát thương dự kiến trong các lượt nhân vật còn khả năng ra tay, tối đa 16 lượt trước một mục tiêu chuẩn. Ước tính xét lượt ra tay trước, hộ thuẫn, khống chế, hồi máu và tiêu hao huyết nguyên vào thời điểm xảy ra. Sát thương trung bình và thiếu linh lực vẫn báo trên lịch 16 lượt. Lịch dùng chiêu và sức trụ là heuristic. Sát thương của đội, hiệu ứng có điều kiện, thay mục tiêu và quá trình hồi phục giữa các trận là những nguồn sai lệch so với thực chiến. Không dùng thuốc, phù hoặc tuổi thọ trong phép chấm. Chiêu tà được xét theo đạo hiện tại của nhân vật.
- Bộ giải dùng thời gian và số ứng viên giới hạn. Chế độ Kỹ thử lại mảnh ở tọa độ khác, tháo nhóm mảnh gần nhau rồi ghép lại và giữ lưới hợp lệ tốt nhất đã gặp. Ô trống và số pháp khí không tự cộng điểm. Món mẫu chỉ được ưu tiên theo tùy chọn. Kiếm và Ma Huyết thử thêm lưới xuất phát từ bộ xếp cũ, giữ nguyên vị trí khóa tay và kiểm lại luật đặt mảnh, đường Thông. Khi có lưới xuất phát hợp lệ khác lưới đang dùng, bộ giải dùng ngân sách 420 ứng viên ở chế độ Nhanh và 960 ở chế độ Kỹ, với giới hạn thời gian để nhường luồng. AI native chạy trong bài kiểm, ngoài luồng xếp đồ. Xếp theo mẫu chỉ xét tập ứng viên của mẫu và giữ khóa. Bế quan và Đột phá tiếp tục dùng mục tiêu cũ. Bộ giải ưu tiên pháp khí chính hợp hướng đã chọn khi các điều kiện vận hành ngang nhau.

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

### Hai hướng đánh dài trên 0.3.6d

Bản đối chứng là head `7e3f0219515f4cc71ce2da9842b33e6fac8d447c` của PR #113. Chế độ `BUILD_ROUTE_LONG=1` xếp hai lần từ cùng lưới và túi đồ tổng hợp, kiểm tọa độ mảnh khóa tay và giữ nguyên bộ bên cạnh. Sau mỗi lần xếp, bộ test chạy ba trận gốc với seed 7049/8039 và hai đối thủ giữ riêng cùng cảnh giới với seed 10271/15733. Trận dài gấp đôi máu địch và giảm uy lực địch giống nhau cho cả hai ZIP. Hai lần xếp kiểm độ lặp của lựa chọn trên cùng điều kiện.

`combatResult.thang` chỉ đúng khi trạng thái trận là `thang`. `enemyFled` là kết quả riêng và giữ nguyên `thang=false`. Log tách hạ địch, địch bỏ chạy, người chơi bỏ chạy, thua, hết hiệp và trận chưa kết thúc. Phép kiểm giữ nguyên khả năng bỏ chạy của game.

| Hướng | Trận dài gốc ở head cũ → ứng viên | Trận dài giữ riêng |
| --- | --- | --- |
| Kiếm Luyện Khí | Ác Bá bỏ chạy ở lượt 8 sau khi mất 94% máu trong cả hai lần → hạ ở lượt 11 và còn 88% máu trong cả hai lần. Hai trận thường vẫn thắng, mỗi trận thêm một lượt. | Tam Bảo Âu Điểu bỏ chạy ở cả hai bản. Máu địch mất 79% → 67%, máu người chơi còn 48% → 97%. |
| Ma Huyết Nguyên Anh | Thua Âm Hỏa Thủ Ma ở lượt 17 trong cả hai lần đối chứng cuối → hạ ở lượt 17 và còn 25% máu trong cả hai lần. Kết quả ở head cũ dao động theo lần xếp. Một lượt chạy riêng của head cũ từng thắng trận này ở lượt 18 với 37% máu. | Cả hai bản thua Sát Tôn Đoạn Hồn. Máu địch mất 21% và 42% ở hai lần xếp cũ → 33% ở cả hai lần xếp mới. |

Ứng viên cho cùng lưới trong hai lần xếp của mỗi hướng, trên asset `index-BarCFdqf.js`. Head cũ cũng lặp đúng lưới Kiếm, còn hai lưới Ma Huyết khác nhau. Cả ba trận gốc và hai trận giữ riêng dùng cùng tiêu chí thắng native. Trận giữ riêng chưa cho thấy cải thiện về tỷ số thắng.

Lệnh kiểm từ thư mục repo. Dùng Cloud CA cho đường HTTPS được kiểm chứng trong môi trường Cloud.

```sh
route_base="$(mktemp)"
git show 7e3f021:dist/ho_tro_tan_thu_tm_v8.zip > "$route_base"
BUILD_ROUTE_LONG=1 BUILD_TEST_GAME_VERSION=0.3.6d BUILD_TEST_USE_HTTPS_PROXY=1 \
  PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium \
  BUILD_ROUTE_BASELINE_ZIP="$route_base" \
  V8_TEST_ZIP=dist/ho_tro_tan_thu_tm_v8.zip BUILD_TEST_ZIP=dist/ho_dao_build.zip \
  node --test tests/v8-build-route-live.cjs
```
