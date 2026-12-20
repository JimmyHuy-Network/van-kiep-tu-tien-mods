# Điều kiện vận hành Build mẫu V2 và Build mục tiêu V8

Hai bảng dùng cùng hướng của bộ đang xem. Mở **Tu hành → Lộ trình** để đọc cơ chế và bước tiếp theo. Hai bảng Build giữ cảnh báo ngắn, món và nguồn. Chọn hướng hoặc combo trong **Build mẫu**. Build mục tiêu đọc lựa chọn của bộ đang dùng. Dữ liệu V2 giữ nguyên. Hướng có trong game nhưng thiếu mẫu V2 chỉ hiện phần kiểm điều kiện và dùng điểm chung.

| Hướng | Điều kiện trong phần kiểm |
| --- | --- |
| Ngự thú, Ngự trùng, Khôi lỗi, Thi, Quỷ | Tâm pháp có loại ngự linh tương ứng phải được game tính **Thông**. Đồng hành còn phải hợp lệ, ở ô và đủ ngự lực để ra sân. Một số trận bắt buộc loại đồng hành. |
| Linh thú ô riêng | Ô riêng có thể dùng khi không có tâm pháp Kết khế. Vẫn tính giới hạn và ngự lực đội hình. |
| Phù | Vòng đặt ấn cần chiêu có ấn tương ứng và phù công kích được ấn đó. Cần đặt trúng khi ấn còn hiệu lực. |
| Trận | Kiểm chiêu có điều kiện hưởng lợi từ trận đang dựng. Báo loại hoặc số trận cần và trận bàn có trong túi. |
| Nho | Kiểm chiêu giới ngôn và chặn theo chính khí. Cần đối phương phạm luật mới có hiệu lực. |
| Huyết | Kiểm chiêu huyết nguyên, huyết tế hoặc tiêu hao trạng thái. Cảnh báo nhánh Huyết, tài nguyên và điều kiện trong trận. |
| Kiếm, Thể, Phật, Âm, Đan, Khí, Độc, Thích khách và pháp hệ | Cách xếp đánh trực tiếp không thêm một mảnh bắt buộc chung. Ngự trùng là lựa chọn riêng nếu muốn dùng đồng hành loại trùng. |
| Ma, Hợp hoan | Lộ trình báo chặn ma niệm theo chiêu hiện có. Điểm chung khi chưa xác minh điều kiện riêng khác. |

Món đúng loại trong túi và nguồn đang đối chiếu được đứng trước gợi ý chưa xác minh. Kệ cũ, kệ dự đoán và đấu giá dự đoán xuất hiện dưới **Cách kiếm**, chưa đủ để đưa món bắt buộc vào kế hoạch mua. Tự xếp bỏ phương án làm mất mảnh bắt buộc đang Thông, kể cả khi điểm cao hơn. Điểm hiển thị vẫn là điểm mod.

## Kiểm thử

```sh
npm run check:v8
npm test
python -B tests/test_audit_v2.py
node --test tests/v8-build-path-live.cjs
```

Ca Playwright dùng game chính thức và chiến dịch tổng hợp Chromium. Kiểm điều kiện mảnh của bộ và đội hình được phép ra sân cần tách riêng khỏi mô phỏng thắng trận.

## Danh sách Build mục tiêu

Danh sách lấy món từ kế hoạch còn lưu của bộ và kiếp hiện tại. Khi đổi bộ, tải lại hoặc Lập lại không tìm được cách mới, mod đọc lại túi và nguồn thay vì giữ kết quả tính ở bộ cũ. Giá tại kệ đang mở được đọc lại. Dấu “đã thấy” chỉ là lịch sử và không dùng giá cũ làm giá mua đề xuất. **Tra tất cả nguồn** vẫn cho xem dữ liệu tham khảo. Khi đã có đủ món, danh sách đánh dấu đã có để người chơi biết còn cần xếp món nào.

```sh
node --test tests/v8-build-combat-live.cjs
V8_TEST_CAMPAIGN=1 V8_TEST_REPEAT=1 V8_TEST_RESTORE=1 V8_TEST_ZIP="$PWD/dist/ho_tro_tan_thu_tm_v8.zip" npm run test:live
```

Đối chứng Ngự thú giữ cả Linh thú ô riêng và Bách Thú Linh Bài ở cùng vị trí. So bốn trạng thái gồm không gắn, đúng tâm pháp Thông, sai loại và đúng loại chưa Thông. Test đọc cả quyết định Kết khế và danh sách đồng hành trong trận do game tạo. Test Phù, Trận, Nho và Huyết chạy các hàm hiệu ứng gốc trên trận tổng hợp.

Để đối chiếu danh sách với bản phát hành trước, lấy ZIP V8 8.12.5 từ commit `9921b50` và chạy lệnh trên với `V8_TEST_MOD_VERSION=8.12.5 V8_TEST_RESTORE=baseline` cùng `V8_TEST_ZIP` trỏ tới ZIP đó.

Xem thêm [bảng đối chiếu Lộ trình và Dị hỏa](v8-lo-trinh-kiem-chung.md).
