# Phát hành bản mới

Cần: Python 3 và git. Chạy mọi lệnh ở thư mục gốc repo.

## Các bước

1. **Sửa mã** trong `mods/<id>/main.js` (giữ kiểu xuống dòng sẵn có của tệp: Hỗ Trợ Tân Thủ, Điều Chỉnh Thu Hoạch, Tự Lưu Save dùng CRLF; Ma Tu Chỉ Nam dùng LF).
2. **Tăng số bản** ở hai chỗ, phải khớp nhau (tool báo lỗi nếu lệch):
   - `mod.yaml` → `version:`
   - `main.js` → hằng số bản:

     | Mod | Hằng trong main.js | Ví dụ version trong mod.yaml |
     |---|---|---|
     | Hỗ Trợ Tân Thủ (bản Huy) | `const VER = '5.0.0'` | `5.0.0` |
     | Ma Tu Chỉ Nam | `const VER = '0.9.1'` | `0.9.1` |
     | Điều Chỉnh Thu Hoạch | `const VER = '0.3.2'` | `0.3.2` |
     | Tự Lưu Save | `const BAN = '0.1.1'` | `0.1.1` |

   Mod so số bản theo từng cụm số (`5.0.0` → 5, 0, 0; bản cũ kiểu `4.6.3-tm4-1700` → 4, 6, 3, 4, 1700 nên 5.0.0 mới hơn), nên bản mới phải **lớn hơn** bản cũ, ví dụ `5.0.0` → `5.0.1` hoặc `5.1.0`, `0.9.1` → `0.10.0`. Không tăng số bản thì người chơi không được báo.
3. **Chạy tool**, kèm ghi chú ngắn hiện trên thẻ báo trong game:

   ```
   python tools/phat_hanh.py --ghi-chu ma_tu_chi_nam="Sửa tô viền ở Tàng Kinh Các."
   ```

   Tool chép khối kiểm bản mới vào cuối `main.js`, đóng `dist/<id>.zip` và `release/<Ten-Zip>-<version>.zip` (tên có số bản, ví dụ `Ma-Tu-Chi-Nam-0.10.0.zip`), rồi ghi `versions.json` (số bản, ngày, ghi chú, sha256).
4. **Thử trong game trước khi đẩy**: cài `release/<Ten-Zip>-<version>.zip` bằng **Cài từ tệp**, F5, xem mod chạy.
5. **Đẩy lên GitHub**:

   ```
   git add -A
   git commit -m "Ma Tu Chỉ Nam 0.10.0: sửa tô viền ở Tàng Kinh Các"
   git push
   ```

   GitHub Actions (workflow "Phát hành") kiểm `versions.json` khớp mã nguồn, rồi tạo Release tag `<id>-v<version>` đính kèm zip có số bản. Người chơi thấy thẻ báo trong vài giờ (GitHub giữ bộ nhớ đệm tệp raw khoảng 5 phút).

## Lưu ý

- Sửa khối kiểm bản mới thì sửa `shared/cap-nhat.js`, tăng `SNV` nếu đổi cách làm, rồi chạy lại tool cho mọi mod (tăng số bản các mod để người chơi nhận được).
- Thêm mod mới: tạo `mods/<id>/` (id trùng tên thư mục), thêm tùy chọn `kiem_ban_moi` vào `mod.yaml` (chép từ mod khác), khai trong `tools/mods.json`, rồi chạy tool.
- Không đưa lên repo: tệp save `.vkt`, mã game (`index-*.js`), dữ liệu wiki thô, ảnh chụp màn hình có thông tin cá nhân. `.gitignore` đã chặn sẵn các tệp thường gặp.
- Workflow lỗi bước "Kiểm" nghĩa là quên chạy tool sau khi sửa: chạy lại bước 3 rồi đẩy tiếp.

## Build mẫu (không cần ra bản mod)

Hỗ Trợ Tân Thủ (từ tm4-1030) tải `data/build-mau.json` từ nhánh main mỗi 6 giờ, hoặc khi bấm "Tải lại build mẫu từ repo" ở mục Kinh mạch → Build mẫu. Sửa tệp này rồi đẩy lên main là người chơi nhận được, không cần tăng số bản mod. Tệp sai định dạng thì mod bỏ qua và dùng bản đã lưu hoặc bản nhúng.

- Sinh lại từ wiki: `python tools/gen_build_mau.py <thư mục wiki-data/json> data/build-mau.json`
- Định dạng: `{"schema":1,"ngay":"YYYY-MM-DD","mau":{"<phái>":{"1".."5":[["item.x","tl|atk|def|bo:<tên bộ>"],...]}},"src":{"item.x":"nguồn"}}`
