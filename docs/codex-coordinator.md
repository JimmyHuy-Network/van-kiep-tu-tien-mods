# Vận hành Codex Coordinator

GitHub là nguồn chính. Tác vụ cloud làm việc với checkout riêng, không cần bật Jimmy_PC. NAS chỉ là nơi backup hoặc lưu artifact tùy chọn. Không dùng chung một working tree cho nhiều tác vụ ghi.

1. Chọn repo `JimmyHuy-Network/van-kiep-tu-tien-mods` và nhánh chứa cấu hình này ở môi trường cloud. Ghi lại SHA đã checkout. Nếu chạy local, mở checkout tin cậy trong Codex CLI hoặc desktop.
2. Giao một yêu cầu với mục tiêu và điều kiện nghiệm thu. Coordinator cho Research khảo sát, Dev sửa phạm vi riêng, QA kiểm thử và Review đối chiếu diff rồi tổng hợp. Không cần giao từng vai trò thủ công.
3. Chỉ khi phạm vi cho phép draft PR: dùng nhánh riêng, kiểm tra các trigger trong `.github/workflows/` và ghi kết quả test. Không merge, không chạy workflow Phát hành, không tăng version cho bài thử Coordinator.

Các vai trò ở `.codex/agents/` theo [tài liệu subagents của Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents). Custom roles phải được xác nhận trên client thực dùng, đặc biệt là Codex Cloud. Nếu chỉ có các agent mặc định, có thể giao cùng phạm vi cho chúng và báo rõ. Nếu không có công cụ phân vai, không tuyên bố đã nghiệm thu.

## Bài thử điều phối, chỉ đọc

> Đóng vai Coordinator cho repo này. Chạy hai subagents độc lập: Research xác định nguồn dựng V8; QA xác định cách kiểm V8. Chờ cả hai và trả SHA, tên hoặc ID từng agent thực chạy, kết quả và tệp dẫn chứng. Không chỉnh file, không truy cập save thật, không dùng Computer Use, không push hay phát hành.

Đạt khi có bằng chứng hai agent thực thi, xác định đúng nguồn V8 và phân biệt phần đã chạy với phần chưa chạy. Bài thử chỉ đọc không xác nhận quyền push; kiểm tra vòng lặp đến draft PR trên nhánh riêng, không merge.

## Kiểm thử V8

Xem [quy trình dựng và phát hành](../PHAT-HANH.md). Kiểm build bằng `python3 tools/htt_v8/dung.py` trong checkout dùng riêng, so sánh output đã sinh, rồi chạy `python3 tools/phat_hanh.py --kiem`. Không gọi lệnh đóng gói/phát hành để kiểm Coordinator. Khi dùng Playwright, chạy trong browser context trống và ghi SHA, phiên bản, kết quả. Mốc tham chiếu V8 8.12.1 / game 0.3.3 đến từ [PR #75](https://github.com/JimmyHuy-Network/van-kiep-tu-tien-mods/pull/75), không thay cho kiểm thử hiện tại. Chromium không phải kiểm thử iPhone Safari thật.

Bộ kiểm thử trên máy mới (Python 3.12 và Node.js 24):

```sh
npm ci --ignore-scripts
npm run check:v8
npx playwright install --with-deps chromium
npm test
```

CI chỉ chạy fixture offline với quyền đọc; không chạy test website game trực tiếp trên pull request.

`npm run test:live` là bước tùy chọn: mở game công khai bằng context mới,
kiểm tra phiên bản game xuất hiện đúng, cài ZIP V8 từ repo và kiểm tra mod
xuất hiện trong danh sách. Không nhập tài khoản hay save. Nếu website, chứng
chỉ TLS, phiên bản hoặc giao diện không đúng, coi là chưa kiểm chứng chứ
không bỏ qua để tính đạt. Bước này không thay thế test gameplay.

Có thể đặt `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` khi máy đã có Chromium
tương thích; mặc định dùng bản do Playwright cài.
