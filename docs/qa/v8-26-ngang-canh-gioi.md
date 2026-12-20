# Đối chứng 26 phái cùng cảnh giới

Kiểm trên game web 0.3.4, bằng Chromium và ZIP của commit phát hành V8 8.12.6 (`642c90a5aed464c7dd7ed519d0b05d0ff2817b1521bf4b365e1c3df2ba8bea69`). Kèo trước dùng địch dưới một cảnh giới để kiểm chiêu có chạy. Bài này dùng nguyên mẫu Hóa Thần có thật trong catalog, không nhân chỉ số quái Nguyên Anh.

**234 cặp** gồm 26 phái × 3 quái × seed 17, 42, 103. Mỗi cặp chạy hai trận engine trong trình duyệt, cùng seed, cùng đối thủ, cùng nhân vật và lưới. Đội thử chỉ dùng chiêu phái, trình tự cơ chế có hỗ trợ, không đánh thường hay Chân Nguyên Kích. Đối chứng giữ buff thụ động từ cùng lưới, chỉ dùng đòn thường và Chân Nguyên Kích nếu có; bỏ đệ Kết khế, phù công và trận bàn. Phép so đo cả gói lối đánh, không cô lập từng hiệu ứng riêng lẻ.

Fixture Hóa Thần tầng 0, Phàm thể, năm chỉ số cơ bản 20, đạo tâm 50, tâm ma ban đầu 0, không thương thế, tối đa ba mảnh Thông đặt bằng luật game. Mỗi cặp giữ nguyên kích thước ô và món. Giữa các phái, cùng trần số mảnh nhưng hình và phẩm thực tế có thể khác nhau. Bộ này ưu tiên món nhận diện cơ chế, thường chọn món cấp thấp; không đại diện build Hóa Thần hoàn chỉnh. Nhiều ca vào trận bất lợi rõ về máu và sát thương.

| Đối thủ | Đội thử thắng | Đối chứng thắng | Thi triển chiêu phái | Đối thủ ra trước |
| --- | ---: | ---: | ---: | ---: |
| Phong Lôi Linh | 0/78 | 0/78 | 77/78 | 78/78 |
| Bất Hóa Cốt | 0/78 | 0/78 | 76/78 | 0/78 |
| Thái Nhạc Hùng | 0/78 | 0/78 | 78/78 | 0/78 |

Cả hai phía thử đều thua 234/234. Không ghi nhận chạy, hòa hoặc hết giới hạn harness. Kết quả nền đã chạm đáy ở tỷ lệ thắng, nên không dùng để xếp hạng. Chỉ số sống sót, số hiệp, máu đầu/cuối và nhật ký nguồn sát thương lưu trong [JSONL theo cặp](v8-26-ngang-canh-gioi.jsonl). Biến động máu trong một hành động có thể gồm độc, hồi hoặc đệ đánh cùng lượt; dòng sát thương gốc cho biết chiêu hay hiệu ứng nào gây ra.

Mỗi ô dưới đây là **đội thử thắng / số seed · đối chứng thắng / số seed · khoảng hiệp đội thử sống tới**. Cột cuối đếm lượt có chiêu phái trong nhật ký.

| Phái | Phong Lôi Linh | Bất Hóa Cốt | Thái Nhạc Hùng | Chiêu phái |
| --- | --- | --- | --- | --- |
| Kiếm tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 9/9 |
| Thể tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–5 | 0/3 · 0/3 · 5–6 | 9/9 |
| Phật tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 4–7 | 9/9 |
| Nhạc tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 8/9 |
| Đan tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 9/9 |
| Khí tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 9/9 |
| Phù tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–5 | 9/9 |
| Trận tu | 0/3 · 0/3 · 3–5 | 0/3 · 0/3 · 4–5 | 0/3 · 0/3 · 4–9 | 9/9 |
| Ngự thú sư | 0/3 · 0/3 · 3–4 | 0/3 · 0/3 · 5–5 | 0/3 · 0/3 · 6–6 | 9/9 |
| Khôi lỗi sư | 0/3 · 0/3 · 3–4 | 0/3 · 0/3 · 4–5 | 0/3 · 0/3 · 5–6 | 9/9 |
| Ma tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 4–6 | 8/9 |
| Thi tu | 0/3 · 0/3 · 3–4 | 0/3 · 0/3 · 5–5 | 0/3 · 0/3 · 6–7 | 9/9 |
| Quỷ tu | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 0/3 · 0/3 · 5–8 | 9/9 |
| Độc tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–8 | 9/9 |
| Hợp hoan | 0/3 · 0/3 · 2–7 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 9/9 |
| Hỏa tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–5 | 9/9 |
| Lôi tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–5 | 0/3 · 0/3 · 5–6 | 9/9 |
| Băng tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 9/9 |
| Thích khách | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 5–6 | 9/9 |
| Nho tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 4–6 | 9/9 |
| Huyết tu | 0/3 · 0/3 · 2–3 | 0/3 · 0/3 · 3–3 | 0/3 · 0/3 · 3–5 | 9/9 |
| Kim tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 4–6 | 8/9 |
| Mộc tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 4–6 | 9/9 |
| Thổ tu | 0/3 · 0/3 · 2–4 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 4–7 | 9/9 |
| Phong tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–5 | 0/3 · 0/3 · 5–6 | 9/9 |
| Ám tu | 0/3 · 0/3 · 2–5 | 0/3 · 0/3 · 4–4 | 0/3 · 0/3 · 4–6 | 9/9 |

Phù có ca tiêu thụ ấn, Nho đặt giới ngôn, Trận triển khai trận bàn. Đệ Kết khế được đếm từ đội hình thật mà engine tạo. Có mặt, đặt luật hay thi triển không tự chứng minh đệ đánh trúng, giới ngôn bị phạm hoặc một cơ chế làm đổi kết quả. Đọc nhật ký từng ca trước khi kết luận.

## Tái lập

Checkout commit phát hành để lấy ZIP hoặc dùng ZIP có đúng SHA-256 ở trên. Truyền đường dẫn qua `V8_TEST_ZIP`. Chromium phải mở được HTTPS game chính thức với kiểm tra TLS bình thường. Seed mặc định 17, 42, 103. Có thể chia `V8_26_KEYS` theo nhóm và đặt đường dẫn ghi độc lập để tiếp tục theo ca.

```sh
V8_TEST_ZIP=/path/to/v8-8.12.6.zip \
V8_PEER_FOES=enemy.phong_loi_linh,enemy.bat_hoa_cot,enemy.thai_nhac_hung \
V8_26_COMBAT_OUT=/tmp/v8-peer.jsonl node --test tests/v8-26-peer-live.cjs
```

Game khởi tạo trận qua engine trong trang. Bài này chưa bao phủ luồng khởi chiến từ menu, nhận chiến lợi phẩm, nhiều cấu hình đồ, phản ứng chiến thuật linh hoạt hoặc một trận người chơi điều khiển tay.

## Lượt bổ sung với trang bị hợp cảnh giới

Thử lại 26 phái với Thái Nhạc Hùng, seed 42. Giữ nguyên chỉ số, luật và đối chứng. Lần này ưu tiên mảnh đúng hướng có yêu cầu cảnh giới cao hơn, tìm chỗ hợp lệ cho tối đa tám mảnh Thông. Món chuyên dụng cho cơ chế vẫn được ưu tiên. Số mảnh và phẩm có thể khác nhau do lưới và catalog.

| Nhóm | Thắng | Hiệp kết thúc (trung vị) | Mức hụt máu địch cuối trận cao nhất |
| --- | ---: | ---: | ---: |
| Dùng chiêu phái | 0/26 | 6 | 47.6% |
| Đối chứng | 0/26 | 6 | 18.1% |

Mức hụt máu cuối trận là máu địch đầu trừ máu cuối, đã gồm hồi máu. Đối thủ và ngân sách thử này vẫn chưa cho đủ trận thắng để phân biệt 26 phái. Lặp lệnh trên với `V8_PEER_KIT=realm V8_PEER_FOES=enemy.thai_nhac_hung V8_PEER_SEEDS=42`. [Nhật ký 26 cặp bổ sung](v8-26-ngang-canh-gioi-bo-sung.jsonl)
