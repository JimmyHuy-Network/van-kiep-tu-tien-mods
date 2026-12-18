# Boss & Rơi Dị Bảo 0.3.1

Bản này thay **Chỉnh Boss Dị Bảo** và giữ ID `chinh_boss_di_bao`, nên cấu hình khí huyết và sát thương cũ vẫn được giữ. Bản web được đối chiếu với Vạn Kiếp Tu Tiên **0.3.4**.

1. Mở **Mods → Cài từ tệp**, chọn `Chinh-Boss-Di-Bao-0.3.1.zip` rồi tải lại game.
2. Mở bảng **Boss & Rơi Dị Bảo → Tỉ lệ rơi Dị Bảo**.
3. Chọn **Tỉ lệ cố định (%)** và nhập mức bạn muốn (0–100%). Bản mới mặc định **30%**, cấu hình đã lưu từ 0.3.0 giữ chế độ **Nhân tỉ lệ gốc (×)** và hệ số cũ cho đến khi bạn đổi.
4. Nếu chỉ muốn đổi tỉ lệ rơi, có thể tắt **Chỉnh sức mạnh boss**. Công tắc tỉ lệ rơi độc lập; tắt nó để dùng tỉ lệ nguyên bản.

- **Tỉ lệ cố định:** 35% nghĩa là 35% ở mỗi lượt gieo hợp lệ, không nhân thêm hệ số độ khó hoặc bonus Bảo lục. 100% nghĩa là lượt gieo hợp lệ thành công. Vẫn phải thắng nếu game đòi thắng, đến đúng tầng nếu chơi Vô Nhai Uyên, và còn món đủ điều kiện trong nguồn. 0% không xóa quà nhận chắc.
- **Nhân tỉ lệ gốc:** nhân tỉ lệ của game, tối đa 100%. Độ khó và bonus Bảo lục được áp dụng ở những nguồn vốn có chúng.

| Nguồn trên 0.3.4 | Gốc | Chọn 35% cố định | Chọn ×3 |
| --- | ---: | ---: | ---: |
| Boss thủ bảo ngẫu nhiên, độ khó Thường | 2% | 35% | 6% |
| Lan Đài, khi chưa có Dị Bảo trong Bảo lục | 14% | 35% | 42% |
| Hạn Bạt ở Vạn Đan Trủng, sau khi thắng | 7% | 35% | 21% |
| Thủ quan Vô Nhai Uyên tầng 40 | 1,5% | 35% | 4,5% |

## Phạm vi 0.3.4

Đã đối chiếu dữ liệu và mã game: 34 vật phẩm gắn thẻ Dị Bảo; 8 định nghĩa boss gọi `roi_di_bao`; 15 điều kiện `relic_chance`; 8 lượt gieo `ngau_nhien` phát Dị Bảo qua cờ thưởng ở 7 sự kiện; và hàm tỉ lệ ở Vô Nhai Uyên. Mỗi tầng, trận hoặc lượt gieo vẫn do game quyết định có đủ điều kiện hay không. Hai phần thưởng cố định ở Triều Khư giữ nguyên điều kiện nhận; không đổi điều kiện mở sự kiện, kiểm tra chỉ số, vật phẩm thường, số món hay file lưu.

Mod vẫn khóa Tỉ Thí khi được bật trong màn Mods. Phiên bản game khác có thể vô hiệu hóa hàm có dấu mã không khớp; kiểm tra **Mods → Lỗi** nếu thấy không áp dụng. Không mặc định suy rộng kết quả kiểm tra trên web sang iPhone/Safari.

## Kiểm thử

Chạy `npm test`, `npm run check:v8` và `python tools/phat_hanh.py --kiem` từ gốc repo. Bộ kiểm thử riêng cho mod chạy ở `tests/relic-drop-local.test.cjs`.
