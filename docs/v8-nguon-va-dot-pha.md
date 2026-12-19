# Tra nguồn và xem trước đột phá V8

Ứng viên 8.12.5 đã tích hợp main `ec7b52c`, gồm bản sửa Luân hồi từ PR #81.

- **Kinh mạch → Build mục tiêu → Tra tất cả nguồn** mở riêng dưới từng món chưa có. Giữ nguồn khuyến nghị cũ. Chỉ tra khi mở, phân biệt kệ đang mở, kệ từng thấy, kệ dự đoán, bảo khố tông mình và đấu giá thường hoặc đại hội đã biết. Lượt tra không mua hay trả giá. Đường đi, kỳ, khóa và giá dự đoán có thể đổi. Mở lại để xem dữ liệu mới. Kệ năm sau chỉ gồm các năm tính được theo cài đặt, phiên ẩn và nguồn chưa khảo sát có thể thiếu. Giá đấu giá tách khởi điểm và ngân sách ước theo đối thủ.
- **Tài vật → Tìm / Canh đồ → Nơi săn** phân biệt quái trong menu Săn yêu tại chỗ, sự kiện đã biết và địa hình phù hợp chưa xác nhận. Ghi tên, quốc gia và ID địa điểm để phân biệt nơi trùng tên. Điểm hiện tại luôn hiện khoảng cách 0. Nút **Tự Săn món này** khởi động lượt săn sau khi đối chiếu menu và cài đặt an toàn. Nếu đang có sự kiện hoặc không còn mục tiêu hợp lệ tại chỗ, mod báo lý do và không tự đi tìm theo gợi ý địa hình. Đổi kiếp hủy mục tiêu cũ.
- **Bật Hé lộ → Thêm → Hướng dẫn → Tỷ lệ và phẩm đột phá** lấy xem trước của game trên nhân vật và nơi đang đứng. Giả định chưa chọn đan, thiêu đốt, trận pháp bổ sung hay hạ trần phẩm trong màn game. Hiện lý do chặn nếu có. Khoảng phẩm và phân bố phẩm được hiểu theo điều kiện thành công. Nếu game không cấp dữ liệu phẩm thì báo chưa xác định. Bản xem trước không cung cấp kết quả chắc chắn của lần bấm kế tiếp.
- **Chép mã kiếp** chưa có nút mới. Hàm xuất mã game cần bản ghi kiếp đầy đủ. Mã chứa thông tin khởi tạo như địa điểm, xuất thân và độ khó, nhưng không chứa Thiên Mệnh hoặc toàn bộ tư chất đã chọn. Màn nhập chạy theo dữ liệu và trạng thái hồ sơ nhận. Chưa có round-trip chứng minh giữ kết quả roll trước khi vào trên các hồ sơ khác nhau.

## Kiểm thử

```sh
npm run check:v8
npm test
python -B tests/test_audit_v2.py
V8_TEST_GAME_VERSION=0.3.4 V8_TEST_HUNT=1 V8_TEST_CAMPAIGN=1 V8_TEST_ZIP="$PWD/dist/ho_tro_tan_thu_tm_v8.zip" npm run test:live
V8_TEST_GAME_VERSION=0.3.4 V8_TEST_SOURCES=1 V8_TEST_REPEAT=1 V8_TEST_CAMPAIGN=1 V8_TEST_ZIP="$PWD/dist/ho_tro_tan_thu_tm_v8.zip" npm run test:live
```

Luồng web dùng chiến dịch tổng hợp trong hồ sơ Chromium sạch. Nguồn tiệm trong phép thử là fixture, không xác nhận giá hoặc tồn kho thật. Không ghi save người chơi.
