# Tra nguồn và xem trước đột phá V8

Ứng viên 8.12.5 dựa trực tiếp trên main `ec04937`. PR #81 giữ mốc 8.12.4 và không thuộc nhánh này.

- **Kinh mạch → Build mục tiêu → Tra tất cả nguồn** mở riêng dưới từng món chưa có. Giữ nguồn khuyến nghị cũ. Chỉ tra khi mở, phân biệt kệ đang mở, kệ từng thấy, kệ dự đoán, bảo khố tông mình và đấu giá thường hoặc đại hội đã biết. Lượt tra không mua hay trả giá. Đường đi, kỳ, khóa và giá dự đoán có thể đổi. Mở lại để xem dữ liệu mới. Kệ năm sau chỉ gồm các năm tính được theo cài đặt, phiên ẩn và nguồn chưa khảo sát có thể thiếu. Giá đấu giá tách khởi điểm và ngân sách ước theo đối thủ.
- **Bật Hé lộ → Thêm → Hướng dẫn → Tỷ lệ và phẩm đột phá** lấy xem trước của game trên nhân vật và nơi đang đứng. Giả định chưa chọn đan, thiêu đốt, trận pháp bổ sung hay hạ trần phẩm trong màn game. Hiện lý do chặn nếu có. Khoảng phẩm và phân bố phẩm được hiểu theo điều kiện thành công. Nếu game không cấp dữ liệu phẩm thì báo chưa xác định. Không gieo trước kết quả.
- **Chép mã kiếp** chưa có nút mới. Hàm xuất mã game cần bản ghi kiếp đầy đủ. Mã chứa thông tin khởi tạo như địa điểm, xuất thân và độ khó, nhưng không chứa Thiên Mệnh hoặc toàn bộ tư chất đã chọn. Màn nhập chạy theo dữ liệu và trạng thái hồ sơ nhận. Chưa có round-trip chứng minh giữ kết quả roll trước khi vào trên các hồ sơ khác nhau.

## Kiểm thử

```sh
npm run check:v8
npm test
python -B tests/test_audit_v2.py
V8_TEST_SOURCES=1 V8_TEST_REPEAT=1 V8_TEST_CAMPAIGN=1 V8_TEST_ZIP="$PWD/dist/ho_tro_tan_thu_tm_v8.zip" npm run test:live
```

Luồng web dùng chiến dịch tổng hợp trong hồ sơ Chromium sạch. Nguồn tiệm trong phép thử là fixture, không xác nhận giá hoặc tồn kho thật. Không ghi save người chơi.
