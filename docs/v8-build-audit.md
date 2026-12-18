# Kiểm tra Build V8 ngày 18/12/2026

Bản kiểm tra sau đây dùng mốc 0.3.3. Xem [ma trận 0.3.4](v2-matrix/README.md) cho dữ liệu mới nhất.
[Game](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/) và [wiki](https://wiki-myriad-fate.vuhaiquan2k1.workers.dev/?lang=vi) đều trả HTTP 200 qua TLS. Game hiện 0.3.3 trong Cấu hình và khai báo cùng bản trong bundle. Wiki ghi 0.3.3. Mốc này chỉ bao gồm dữ liệu đóng gói. Yêu cầu nền của game tới máy chủ nội dung riêng báo `net::ERR_TUNNEL_CONNECTION_FAILED`. Chưa đối chiếu các bản vá động.

| Dữ liệu | SHA256 |
|---|---|
| /assets/index-C1QnKXkp.js | 28c55b44884a1208ff1e301bf1a3781100fb6f7f1325c8157abaaf743e06a8bb |
| /assets/content-Bb81S7RL.json | 864c535935bf8d0bf8354a4532eefbcb1ffc997f8ce124bb33e94f2dc4dc1e19 |
| /data/dia-danh.json | 1348b3b6ed38f25b976b2dd3d9323fa09365c49244d67da162d27cdfa239a532 |
| Wiki HTML tiếng Việt | 8a08fbc82ae86cc315ab2e3fb79bb03779856b5db5da0ecf0221ba61c5551ab8 |
| V2 mới | 7a270a25868bac9288701f28e552fb436aa086feea1f513076b1b556d0df7fad |

## Mẫu V2

So với V2 0.3.2 tại 6b390b5. Mỗi hàng gộp 17 phái, đếm ID riêng từng giai đoạn. Cột thêm/bỏ chỉ xét tập ID mẫu. Giữ schema 2 và 36 mã combo cũ, thêm 12 combo. Đây là **ứng viên lý thuyết** theo cấp và vai trò. Không coi cả danh sách là một bộ mặc được hay đã có nguồn tại cấp đó.

| Giai đoạn | ID mẫu cũ → mới | Thêm / bỏ | Trống nguồn mới | ID ứng viên | Combo có lõi |
|---|---:|---:|---:|---:|---:|
| Luyện Khí |100 → 103|3 / 0|33|187|39|
| Trúc Cơ |90 → 95|8 / 3|11|177|41|
| Kết Đan |103 → 110|9 / 2|19|173|44|
| Nguyên Anh |81 → 87|6 / 0|6|106|47|
| Hóa Thần |52 → 58|8 / 2|3|73|48|

Đối chiếu 1.100 công pháp và pháp khí theo ID, tên, loại, phẩm, cảnh giới, hệ, hình, giá cơ sở, mã sở thuộc, uy, phí và hồi chiêu. Wiki thiếu cờ chi_khai_bao của 30 món, trong đó 12 có trong it. Audit in các ID đó để kiểm nguồn đặc biệt. 238 món có mã sở thuộc khớp 100 địa danh (198 món tông môn, 40 gia tộc). Chưa xác nhận tồn kho, ngày mở, giá thực, đường lấy đủ bản sao hay quyền mua. Vai trò trùng ID không cấp thêm bản sao. Phàm Nhân dùng chung giai đoạn 1, vẫn cần lọc cấp. Chưa kiểm toàn bộ hiệu ứng, phần đấu giá riêng hoặc mọi lưới.

Trích phần JSON của script#vkData trong HTML wiki ra tệp ngoài repo. CONTENT và PLACES lần lượt trỏ đến JSON nội dung và địa danh ở bảng trên. Không lưu bundle, bản sao wiki hay dữ liệu người chơi vào git.

```sh
python3 tools/htt_v8/gen_build_mau.py "$WIKI" /tmp/candidates.json 2026-12-18 --game 0.3.3 --require-shapes --places "$PLACES"
python3 tools/audit_v2.py /tmp/candidates.json --items "$WIKI" --content "$CONTENT"
cmp /tmp/candidates.json data/build-mauV2.json
python3 -B tests/test_audit_v2.py
```

## Đối chứng Kiếm tu

Dùng Python Playwright, Chromium và ba asset cục bộ đã kiểm SHA256. Tách điểm khởi chạy giao diện để gọi hàm game, giữ nguyên xử lý trận. Không dùng save. Ví dụ từ thư mục gốc, với ASSETS chứa ba tệp tải từ /assets/ của game.

```sh
git show 6b390b5:data/build-mauV2.json > /tmp/old-v2.json
python3 tools/duel_v2.py "$ASSETS/index-C1QnKXkp.js" "$ASSETS/react-dnKALbU0.js" "$ASSETS/content-Bb81S7RL.json" /tmp/old-v2.json data/build-mauV2.json
```

Bốn cấp đầu dùng nhân vật giả định tuổi 25, tu vi 0, tiểu cảnh giới 3, mọi ô đến vùng tương ứng đều thông. Chọn vị trí hợp lệ đầu tiên giữ kết nối theo thứ tự JSON, thử bốn hướng. Bỏ món nếu không tìm thấy chỗ ở bước đó. Mỗi cấp lấy năm ID địch đầu theo thứ tự chữ cái cùng cảnh giới, seed 1–5. Các trận ngắn này kiểm tra trình chạy, chưa đủ đại diện. Cột mảnh là số gắn được trên số trong mẫu.

| Cấp | Mảnh cũ → mới | Hồi linh lực cũ → mới | Thắng cũ → mới trên 25 |
|---|---|---|---|
| Luyện Khí |6/7 → 6/7|3,3 → 3,3|22 → 22|
| Trúc Cơ |5/5 → 5/5|11,9 → 11,9|25 → 25|
| Kết Đan |7/7 → 7/8|30 → 30|25 → 25|
| Nguyên Anh |2/10 → 6/12|10 → 22,3|0 → 10|

### Hóa Thần

Chỉ lấy danh sách mau.kiem.5, mỗi ID một bản. Nhân vật giả định có Kiếm cốt, Thiên Kim, cấp 5/3, mọi ô thông, lưới tạo với seed demo, năm chỉ số gốc đều 20, tuổi 500, không thương thế, không bản mệnh, linh thú, dị hỏa, vật phẩm tiêu hao hay mod. Các mảnh đều đủ lực. Kiểm từng lần đặt và kết nối bằng hàm game.

| Mẫu theo thứ tự JSON | (x,y,xoay) từ 0 | Hồi linh lực | Thắng / 200 | Hiệp dài nhất |
|---|---|---:|---:|---:|
| 6b390b5 | (0,9,1) (2,5,1) (3,8,1) | 16 | 26 | 10 |
| 0.3.3 | (1,5,1) (0,9,1) (3,8,1) (0,3,2) | 37,9 | 40 | 15 |

Mỗi đối thủ dùng lại seed 1–20, giao chiến bắt buộc. Chỉ tính thang của game. Bất Hóa Cốt và Trấn Môn Thạch Tướng lần lượt cho 10 và 16 trận thắng cũ, 20 và 20 trận thắng mới. Tám kèo còn lại đều 0 thắng. Giữ luật hết hiệp, không cộng điểm hòa hay thoát, không suy rộng thành tối ưu. Mẫu mới có thêm một món, chưa so cùng chi phí. Nguồn rơi của nhiều kiếm phụ thuộc chính đối thủ mạnh. Chưa chứng minh tự kiếm đủ đồ, thắng trận dài sát trần hay cải thiện trên mọi phái.

## Build mục tiêu

Từ 31-km-view.js qua huyLapBuild, muaCombo, kmMay trong 30-kinh-mach.js. Túi và bộ đang gắn là nền. Xét thêm tiệm hiện tại, tiệm nhớ theo kiếp, kệ dự đoán, đấu giá và bảo khố có nguồn phù hợp. Dự đoán chưa đảm bảo mua được. Loại món đã có, sai loại, bị cấm hoặc vướng cảnh giới. Xếp giảm theo điểm thử đủ lực rồi phẩm, hòa giữ thứ tự nguồn. Đẩy tối đa 8 món mẫu lên trước (14 khi bám mẫu), lấy 20 rồi thêm món thiếu của kế hoạch trước.

Trên bản sao, giả định đã lĩnh ngộ và đủ lực. Bộ giải thử validPlacements bốn hướng, kiểm bằng tinhKinhMach, ưu tiên ghim và phẩm. Tìm ghép khoảng 5 giây, có nhánh thử lẻ. Điểm chọn có thể cộng bám mẫu, so với bộ đang gắn và kế hoạch trước. Không đảm bảo vượt bộ tốt nhất trong túi hay thắng kèo kéo dài. ID trùng không được xét như hai ứng viên mua độc lập.

Regression dùng hàm game giả lập kiểm đầu vào bộ giải. Điểm cũ từng đẩy món yếu lên và lý do loại cũ chặn món vừa đủ cấp. Kiểm cả thay đổi ô thông và màu, cùng trường hợp giữ điểm khi khóa đúng. Không thay thao tác trang bị.

Khi muaCombo chạy, d0T = M.diemThat(M.tinh(nvF)), với nvF là bản sao nhân vật đang dùng có mastery rỗng. gain = (gopT(B.plan) − d0T) / max(1, |d0T|). Điểm hiển thị loại thưởng bám mẫu. Chốt cùng seed giữ plan và bỏ tìm lại kể cả khi đổi mục tiêu. Giao diện đọc MUA.combo, nên cần phân biệt kết quả đã lưu với lần tính mới. Khóa combo gồm khóa xét mua và ID hàng, không chứa giá hay số lượng từng món.

Trong 31-km-view.js, “góp” hiển thị dong, phần tăng từng bước chia cùng mẫu số. Trước bước đầu, mod lấy điểm cao hơn giữa nền và phần kế hoạch đã sở hữu. Vì vậy tổng các bước có thể thiếu phần tăng do xếp lại đồ sẵn có. gopMon dùng cho ngưỡng mua có thể thay bằng điểm mất khi bỏ món, khác với dòng “góp”. Điểm này không dự báo tỷ lệ thắng.
