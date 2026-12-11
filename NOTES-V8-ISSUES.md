# V8 — Nhật ký issue và kiểm tra

Cập nhật: 2026-12-11  
Phạm vi: mod **Hỗ Trợ Tân Thủ V8**, nhánh sửa PR #46, bản nguồn/phát hành 8.1.11.

File này ghi lại các lỗi người dùng đã báo trong phiên làm việc và các phát hiện khi rà toàn bộ tùy chọn Kinh Mạch. Trạng thái “đã sửa” nghĩa là đã sửa mã và qua kiểm tra tĩnh; chưa đồng nghĩa đã xác nhận trong game.

## Issue đã báo

| # | Báo cáo | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Bản 8.1.0 gặp lỗi biến khi chạy. | Đã cập nhật trong PR #46; cần xác nhận runtime | PR nâng bản lên 8.1.1 và dựng lại artifact. Thay đổi gốc ở commit `595e540` gồm chuẩn hóa cách ghi file sinh và cập nhật dữ liệu/build. Chưa có log lỗi hoặc bước tái hiện đủ để khẳng định chính xác dòng gây lỗi ban đầu. |
| 2 | Đã bật bám build nhưng bấm vào build vẫn còn món nằm trong túi. | Đã sửa một phần logic; ca trong ảnh chưa xác minh | Tách rõ build mẫu, build mục tiêu và tự xếp. Tự xếp tự động có thể ghim các món thuộc build mục tiêu mà người chơi đang có; món chưa sở hữu, không đặt hợp lệ theo hình ô, không thông hoặc bị giới hạn bởi luật game có thể vẫn ở túi. Chưa có save/inventory và log của đúng ca ảnh để xác định món cụ thể vì sao chưa gắn. |
| 3 | Sau khi bật auto trigger xếp, bố cục Kinh Mạch trông sai/không như mong muốn (ảnh 10:22). | Chưa xác minh runtime; kiểm tra mã đã thực hiện | Bộ giải dùng vị trí hợp lệ của game, chấm toàn bộ cách xếp theo mục tiêu và có thể tháo/thay nhiều mảnh. Bản PR sửa việc giữ món build trong các lượt thay thế, nhưng chưa tái hiện được ảnh bằng save để xác nhận kết quả trong game. |
| 4 | Tắt các tùy chọn bám nhưng auto vẫn không chọn món người chơi cho là mạnh nhất. | Đã sửa fallback và ngưỡng; còn giới hạn tìm kiếm | Khi tắt ghim mục tiêu, đường tự xếp không còn tự chuyển về build mục tiêu như fallback. Khi tắt cả bám mẫu, solver chấm theo mục tiêu đã chọn và sức thật của tổ hợp đồ hợp lệ. “Mạnh nhất” là điểm của cả bố cục, không phải phẩm cấp cao nhất của từng món riêng lẻ. Solver có giới hạn thời gian/ứng viên nên vẫn có thể bỏ lỡ phương án tốt hơn. |
| 5 | Màn hình hiện `Chuẩn bị · undefined (chưa gắn được tới khi lên cảnh giới)`. | Chưa xử lý / cần tái hiện | Chuỗi `undefined` xuất hiện trong ảnh đầu. Chưa tìm được ngữ cảnh dữ liệu chính xác để sửa an toàn; cần xác định trường chuẩn bị bị thiếu và các điều kiện cảnh giới liên quan. |

## Sửa tương tác tùy chọn trong PR #46

- **Ghim build mục tiêu** (`kmTuDongBamBuild`) chỉ áp dụng cho tự xếp tự động (`kmTuDong`). Tắt ghim thì không khóa món theo build mục tiêu; solver xét các tổ hợp đồ hiện có theo mục tiêu Kinh Mạch đã chọn.
- **Bám sát build mẫu** (`kmBamMau`) là ưu tiên điểm mềm. Nó chỉ có hiệu lực khi **Dùng build mẫu theo phái** (`kmMau`) đang bật. Tắt ghim build mục tiêu không tự tắt ưu tiên mẫu.
- **Tự lập lại build khi có đồ mới** (`kmBuildTuDong`) độc lập với **Tự xếp khi có cách tốt hơn** (`kmTuDong`). Tắt tự xếp không còn chặn việc tự lập lại build.
- Bỏ các ngưỡng ẩn khiến bỏ qua cải thiện nhỏ: ngưỡng 1% khi nhận build/món, ngưỡng 10% khi thay build cũ, lọc món đóng góp dưới 0,5% khỏi build và ngưỡng 0,1% khi tự xếp lặp. So sánh còn epsilon số học để tránh nhiễu dấu phẩy động.
- Chế độ **Tự cân nhắc nghịch** hiện khớp mô tả: có thể chọn tránh nghịch nếu mức mất điểm không quá 15%. Trước đó mã dùng 3% trong khi giao diện ghi 15%.
- Mô tả giao diện đã phân biệt điểm sức thật với điểm ưu tiên mẫu, và công khai giới hạn heuristic của bộ giải.

## Giới hạn còn lại / việc cần xác nhận

1. Bộ giải Kinh Mạch là heuristic có giới hạn thời gian; build mục tiêu cũng giới hạn số ứng viên. Không thể đảm bảo tối ưu toàn cục hoặc chắc chắn thử mọi tổ hợp.
2. Cần thử trên game với save có món build đang nằm trong túi và ghi lại: ID món, build mục tiêu, các tùy chọn bám, mục tiêu Chiến đấu/Bế quan/Đột phá, trạng thái nghịch/ma đạo, kết quả tự xếp và lỗi game nếu có.
3. Cần tái hiện riêng bố cục auto xếp trong ảnh 10:22 và kiểm tra các mảnh để trong túi có thật sự là món thuộc build mục tiêu, có vị trí đặt hợp lệ, và bộ giải có bị hết thời gian không.
4. Cần tìm nguồn trường `undefined` ở dòng “Chuẩn bị” bằng dữ liệu nhân vật trong đúng save.

## Kiểm tra đã chạy

- `node --check mods/ho_tro_tan_thu_tm_v8/main.js` — đạt.
- `python3 tools/phat_hanh.py --kiem` — `OK`.
- `git diff --check` — đạt.
- Kiểm tra tĩnh các tương tác bật/tắt ghim build, bám mẫu, tự lập build, tự xếp, ngưỡng cải thiện và ngưỡng nghịch — đạt.
- Chưa chạy trong game; các issue yêu cầu xác nhận runtime ở trên vẫn mở.

## Tham chiếu mã

- Thuật toán Kinh Mạch và tự xếp: [`tools/htt_v8/them/30-kinh-mach.js`](tools/htt_v8/them/30-kinh-mach.js)
- Tùy chọn và giao diện Kinh Mạch: [`tools/htt_v8/them/31-km-view.js`](tools/htt_v8/them/31-km-view.js)
- Sinh bản V8: [`tools/htt_v8/dung.py`](tools/htt_v8/dung.py)
- Artifact đã dựng: [`mods/ho_tro_tan_thu_tm_v8/main.js`](mods/ho_tro_tan_thu_tm_v8/main.js)
- PR: [#46](https://github.com/JimmyHuy-Network/van-kiep-tu-tien-mods/pull/46)
