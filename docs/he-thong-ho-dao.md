# Hệ Thống Hộ Đạo 0.1

Bản thử cho game web 0.3.4. Gói riêng nằm ở `dist/he_thong_ho_dao.zip`. Trong game, chọn **Mods → Cài mod → Chọn tệp .zip / .js**, xác nhận cài, rồi tải lại trang. Vào một kiếp, rồi chọn **Mods → Hệ Thống Hộ Đạo → Mở Hệ Thống Hộ Đạo**.

- Xem quà khởi đầu và bấm nhận khi muốn. Quà tăng chỉ số và cấp vật phẩm theo cảnh giới và túi đồ. Mỗi kiếp có một lượt nhận.
- **Nhập đạo** theo dõi mốc Luyện Khí. Kiếp đã qua mốc khi mở hệ thống sẽ chuyển sang bước kế tiếp mà không nhận thưởng cũ.
- **Chọn hướng tu** đưa ra gợi ý từ nhân vật và trang bị. Người chơi chọn hướng mình muốn.
- **Hoàn thiện build** kiểm tra một món phù hợp được xếp vào kinh mạch. Bản này tìm mảnh trong túi và gợi ý cách xếp trên bộ đang dùng. Nếu mảnh đã chốt bị bán, cần tìm lại đúng mảnh để tiếp tục. Người chơi tự kiếm và xếp món.
- Quà nhiệm vụ được chốt khi nhận nhiệm vụ. Đổi preset hoặc chỉnh giới hạn sau đó áp dụng cho phần thưởng chưa chốt.
- Preset **Nhẹ**, **Chuẩn** (mặc định), **Bá đạo**, **Nghịch thiên** lần lượt cấp 1, 2, 3 và 5 Ngộ tính. Số bản cùng món lần lượt là 1, 1, 2 và 3. Trần phẩm lần lượt là Phàm, Hoàng, Huyền và Địa. Có thể điều chỉnh độc lập ba thông số.
- Dị Bảo mặc định tắt và điều chỉnh riêng. Bản này chưa có chuỗi nhiệm vụ boss hay Dị Bảo.

## Dựng và kiểm gói thử

```sh
python tools/phat_hanh.py --mod he_thong_ho_dao --ghi-chu 'he_thong_ho_dao=Bản thử Hệ Thống Hộ Đạo'
python tools/phat_hanh.py --kiem --mod he_thong_ho_dao
npm test
npm run test:ho-dao:live
```

Chỉ dùng hồ sơ thử cho kiểm tra Playwright. Bộ kiểm cần Chromium và truy cập website game chính thức qua TLS.

Dấu nhận thưởng nằm cùng vật phẩm và chỉ số trong bản lưu của kiếp. Tải bản lưu đã nhận sẽ giữ dấu đó. Nhập bản lưu có từ trước lượt nhận sẽ quay lại cả phần thưởng lẫn tiến độ. Game chưa cung cấp mã định danh riêng để khóa các bản lưu cũ xuyên hồ sơ. Nhánh thử có gói ZIP để cài trực tiếp. Workflow phát hành của repo chạy trên `main`.
