# Hệ Thống Hộ Đạo 0.1

Bản thử cho game web 0.3.4. Gói riêng nằm ở `dist/he_thong_ho_dao.zip`. Trong game, chọn **Mods → Cài mod → Chọn tệp .zip / .js**, xác nhận cài, rồi tải lại trang. Vào một kiếp để mở bảng Hệ Thống Hộ Đạo.

- Xem quà khởi đầu và bấm nhận khi muốn. Quà tăng chỉ số và cấp vật phẩm theo cảnh giới và túi đồ. Mỗi kiếp có một lượt nhận.
- **Nhập đạo** theo dõi mốc Luyện Khí. Kiếp đã qua mốc khi mở hệ thống sẽ chuyển sang bước kế tiếp mà không nhận thưởng cũ.
- **Chọn hướng tu** đưa ra gợi ý từ nhân vật và trang bị. Người chơi chọn hướng mình muốn.
- **Hoàn thiện build** kiểm tra một món phù hợp được xếp vào kinh mạch. Ưu tiên gợi ý từ túi đồ và giữ việc mua, nhận nguồn hoặc xếp món trong tay người chơi.
- Quà nhiệm vụ được chốt khi nhận nhiệm vụ. Đổi preset hoặc chỉnh giới hạn sau đó áp dụng cho phần thưởng chưa chốt.
- Dị Bảo mặc định tắt và điều chỉnh riêng. Bản này chưa có chuỗi nhiệm vụ boss hay Dị Bảo.

## Dựng và kiểm gói thử

```sh
python tools/phat_hanh.py --mod he_thong_ho_dao --ghi-chu 'he_thong_ho_dao=Bản thử Hệ Thống Hộ Đạo'
python tools/phat_hanh.py --kiem --mod he_thong_ho_dao
npm test
```

Chỉ dùng hồ sơ thử cho kiểm tra Playwright. Nhánh thử có gói ZIP để cài trực tiếp. Workflow phát hành của repo chạy trên `main`.
