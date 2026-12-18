# Kiểm tra Build V8 ngày 18/12/2026

V8 8.12.1 khai báo game 0.3.3. [Wiki](https://wiki-myriad-fate.vuhaiquan2k1.workers.dev/?lang=vi) ghi 0.3.3 ngày 18/12. [Trang game](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/) qua trình đọc web chỉ hiện đang tải, Chromium bị chặn kết nối. Chưa xác minh phiên bản, bundle, catalog hay tương thích live.

## Mẫu V2

Chạy `python3 tools/audit_v2.py` trên schema 2, game 0.3.2 ngày 10/12/2026, SHA256 `95dbd188b77d80dd3dc73f08806bdbfeba33c80e3f71e16709b44b7afb77788c`. Mỗi cột ID đếm riêng từng giai đoạn, gộp các phái và bỏ trùng. Cột trống nguồn chỉ tính trong mẫu.

| Giai đoạn | Phái có mẫu | ID mẫu | Trống nguồn | ID ứng viên | Combo có lõi |
|---|---:|---:|---:|---:|---:|
| Luyện Khí |17|100|53|183|31|
| Trúc Cơ |17|90|23|171|31|
| Kết Đan |17|103|33|162|32|
| Nguyên Anh |17|81|44|98|35|
| Hóa Thần |17|52|48|66|36|

Đây là các giai đoạn của mod. Phàm Nhân dùng chung mẫu đầu theo mauGd, chưa xác nhận dùng được các món cấp 1. Generator chọn theo phái, cấp, uy chiêu, hồi chiêu, hiệu ứng, tu luyện, phòng thủ và bộ đồ. Có nhãn nguồn vẫn cần kiểm điều kiện mở, lịch, giá và số bản sao. Chưa xác nhận hình, xoay, màu ô, tư chất, phẩm và đường kiếm theo nhân vật. Giữ nguyên mẫu cũ. Mọi hàng đều có 0 trận, chưa có đối thủ hay seed, tỷ lệ thắng/hòa/thua chưa xác định.

Khi có dữ liệu wiki đã đối chiếu, dùng tệp JSON chứa items, tm, sets hoặc thư mục ba tệp. Bắt buộc truyền phiên bản nguồn qua --game để tránh tự gắn nhãn cũ. Tham số này do người chạy khai báo. Hash trong nguon tính trên JSON chuẩn hóa của ba phần đầu vào và riêng XLSX nếu có. Chạy ra tệp tạm trước khi xét thay dữ liệu.

```sh
python3 tools/htt_v8/gen_build_mau.py "$WIKI" /tmp/candidates.json "$DATE" --game "$GAME"
python3 tools/audit_v2.py /tmp/candidates.json --items "$ITEMS"
python3 -B tests/test_audit_v2.py
```

Kiểm catalog chỉ xét ID, loại và trần cấp của mẫu, ứng viên và lõi/thay thế combo, chưa kiểm danh sách đấu giá riêng. Để xét thay mẫu cần so cùng lưới, trạng thái và seed bằng luật game với đối thủ dồn sát thương, hồi phục, phòng thủ và khống chế. Ghi riêng kết liễu, thua, hòa theo luật hoặc chu kỳ đầy đủ đã chứng minh, và chưa hội tụ khi hết ngân sách. Giữ giới hạn chính thức.

## Build mục tiêu

Từ 31-km-view.js qua huyLapBuild, muaCombo, kmMay trong 30-kinh-mach.js. Túi và bộ đang gắn là nền. Xét thêm tiệm hiện tại, tiệm nhớ theo kiếp, kệ dự đoán, đấu giá và bảo khố có nguồn phù hợp. Dự đoán chưa đảm bảo mua được. Loại món đã có, sai loại, bị cấm hoặc vướng cảnh giới. Xếp giảm theo điểm thử đủ lực rồi phẩm, hòa giữ thứ tự nguồn. Đẩy tối đa 8 món mẫu lên trước (14 khi bám mẫu), lấy 20 rồi thêm món thiếu của kế hoạch trước.

Trên bản sao, giả định đã lĩnh ngộ và đủ lực. Bộ giải thử validPlacements bốn hướng, kiểm bằng tinhKinhMach, ưu tiên ghim và phẩm. Tìm ghép khoảng 5 giây, có nhánh thử lẻ. Điểm chọn có thể cộng bám mẫu, so với bộ đang gắn và kế hoạch trước. Không đảm bảo vượt bộ tốt nhất trong túi hay thắng kèo kéo dài. ID trùng không được xét như hai ứng viên mua độc lập.

Regression dùng hàm game giả lập kiểm đầu vào bộ giải. Điểm cũ từng đẩy món yếu lên và lý do loại cũ chặn món vừa đủ cấp. Kiểm cả thay đổi ô thông và màu, cùng trường hợp giữ điểm khi khóa đúng. Không thay thao tác trang bị.
