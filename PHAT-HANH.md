# Phát hành bản mới

**Hai nhánh Hỗ Trợ Tân Thủ phát hành độc lập.** Nguồn dựng 8.x nằm trong `tools/htt_v8/`; bản 7.x là mã độc lập trong `mods/ho_tro_tan_thu_tm/`. Mỗi bản có ID, dữ liệu build, lưu trữ cấu hình và gói riêng. Lệnh phát hành yêu cầu chỉ định `--mod <id>` nên đóng gói một bản không đụng đến bản kia.

Cần: Python 3 và git. Chạy mọi lệnh ở thư mục gốc repo.

## Các bước

1. **Sửa mã** trong `mods/<id>/main.js` (giữ kiểu xuống dòng sẵn có của tệp: Điều Chỉnh Thu Hoạch, Tự Lưu Save dùng CRLF; Ma Tu Chỉ Nam dùng LF).
   **Hộ Đạo Build** dùng chung nguồn Build với V8. Chạy `npm ci --ignore-scripts` rồi `npm run build:standalone` để dựng hai tệp JavaScript. Cách dùng và phạm vi ở [Hộ Đạo Build](docs/ho-dao-build.md).
   **Hỗ Trợ Tân Thủ 8.x không sửa tay `main.js`**: sửa `tools/htt_v8/dung.py` (số bản `VER`, danh sách vá) hoặc `tools/htt_v8/them/*.js`, rồi chạy `python tools/htt_v8/dung.py` trước bước 3. Tệp dựng ra là `mods/ho_tro_tan_thu_tm_v8/main.js` và dùng LF. Mã nguồn dựng V8 nằm riêng trong `tools/htt_v8/`; bản 7.x dùng tệp `mods/ho_tro_tan_thu_tm/main.js` độc lập.
2. **Tăng số bản** ở hai chỗ, phải khớp nhau (tool báo lỗi nếu lệch):
   - `mod.yaml` → `version:`
   - `main.js` → hằng số bản:

     | Mod | Hằng trong main.js | Ví dụ version trong mod.yaml |
     |---|---|---|
     | Hỗ Trợ Tân Thủ 7.x | `VER = '7.2.6'` trong `mods/ho_tro_tan_thu_tm/main.js` | `7.2.6` |
     | Hỗ Trợ Tân Thủ 8.x | `VER` trong `tools/htt_v8/dung.py` | Ví dụ `8.12.0` |
     | Ma Tu Chỉ Nam | `const VER = '0.9.1'` | `0.9.1` |
     | Điều Chỉnh Thu Hoạch | `const VER = '0.3.3'` | `0.3.3` |
     | Tự Lưu Save | `const BAN = '0.2.2'` | `0.2.2` |
     | Chỉnh Boss Dị Bảo | `const VER = '0.2.1'` | `0.2.1` |

   Mod so số bản theo từng cụm số (`5.0.0` → 5, 0, 0; bản cũ kiểu `4.6.3-tm4-1700` → 4, 6, 3, 4, 1700 nên 5.0.0 mới hơn), nên bản mới phải **lớn hơn** bản cũ, ví dụ `5.0.0` → `5.0.1` hoặc `5.1.0`, `0.9.1` → `0.10.0`. Không tăng số bản thì người chơi không được báo.
3. **Chạy tool**, kèm ghi chú ngắn hiện trên thẻ báo trong game. Tool yêu cầu chỉ định mod cần phát hành; ví dụ chỉ đóng gói V8 bằng `python tools/phat_hanh.py --mod ho_tro_tan_thu_tm_v8 --ghi-chu ho_tro_tan_thu_tm_v8="Sửa build mẫu V8"`. Nếu thật sự muốn phát hành nhiều mod, lặp `--mod <id>` cho từng mod:

   ```
   python tools/phat_hanh.py --mod ma_tu_chi_nam --ghi-chu ma_tu_chi_nam="Sửa tô viền ở Tàng Kinh Các."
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

- Sửa mẫu kiểm bản dùng chung `shared/cap-nhat.js` thì chỉ phát hành lại các mod được chủ ý cập nhật, bằng cách ghi rõ từng `--mod <id>`. Mặc định không phát hành kèm mod khác; chỉ tăng version của mod nào có nội dung thay đổi.
- Thêm mod mới: tạo `mods/<id>/` (id trùng tên thư mục), thêm tùy chọn `kiem_ban_moi` vào `mod.yaml` (chép từ mod khác), khai trong `tools/mods.json`, rồi chạy tool.
- Không đưa lên repo: tệp save `.vkt`, mã game (`index-*.js`), dữ liệu wiki thô, ảnh chụp màn hình có thông tin cá nhân. `.gitignore` đã chặn sẵn các tệp thường gặp.
- Nhiều nhánh cùng sửa V8: gộp từng PR một. PR sau kéo `main` về, đặt `VER` lớn hơn bản vừa phát hành, rồi chạy lại `dung.py` và `phat_hanh.py`. Xung đột ở `main.js`, `versions.json`, `dist/*.zip` thì dựng lại, không gỡ tay.
- Đổi số bản hoặc tính năng thì xem lại README, `NOTES-V8-ISSUES.md` và `TONG-HOP.md`. Số bản hiện hành lấy ở `versions.json`.
- **Game lên bản và hiện cảnh báo "Bản game mới đã sửa … mà mod này thay"** (màn Mods → Lỗi, cảnh báo): đó là game so dấu mã nguồn các hàm mod đã `mod.patch` với lần chạy trước. Việc cần làm: (1) tải mã game mới (`index-*.js`, và `/mod/patchable.json` ở cùng host: có `hash` và `params` từng hàm), (2) so từng hàm bị nêu với bản cũ: chữ ký, thứ tự tham số, kiểu trả về, (3) sửa mod nếu lệch, (4) cập nhật `DAU` (hash) và `game_version` trong mod, (5) **tăng số bản mod** (cảnh báo gắn với số bản mod: bản mới thì game ghi lại dấu mới và cảnh báo hết). Chỉ đổi `game_version` mà không tăng số bản thì cảnh báo vẫn còn. Mod nên truyền `{ expect: hash }` vào `mod.patch`: hash khác lúc chạy thì game tự bỏ phần thay hàm đó và báo, không để mod chạy sai.
- **Đừng khóa mod theo số bản game** (kiểu `if (game.gameVersion !== '0.3.4') return;`). Game lên 0.3.4b thì Kho Dị Bảo 0.2.2 và Chỉnh Chỉ Số 0.1.0 tự tắt dù mod vẫn hợp. Ngược lại, game từng đăng lại 0.3.4b với mã khác mà số bản giữ nguyên. Khóa theo dấu hàm bằng `expect`. Mod cần đủ nhiều hàm cùng lúc thì tự so thêm với `/mod/patchable.json` rồi nghỉ cả mod, xem `changedFunctions` trong `mods/kho_di_bao/main.js`. Mod có món nằm trong túi người chơi thì luôn khai món đó, kể cả lúc nghỉ: không khai thì game hỏi "Thiếu mod" rồi bỏ món đó khỏi túi.
- Workflow lỗi bước "Kiểm" nghĩa là quên chạy tool sau khi sửa: chạy lại bước 3 rồi đẩy tiếp.

## Build mẫu (không cần ra bản mod)

**Dữ liệu build tách theo phiên bản mod:** bản 7.x tiếp tục dùng `data/build-mau.json` (schema 1, giữ nguyên); bản 8.x dùng `data/build-mauV2.json` (schema 2, có trường phái và combo). Mỗi bản tải tệp riêng từ nhánh main, nên cập nhật build V8 không làm thay đổi build V7. V8 tải lại dữ liệu mỗi 6 giờ hoặc khi bấm "Tải lại build mẫu từ repo" ở mục Kinh mạch → Build mẫu; nếu tệp lỗi, mod dùng bản đã lưu hoặc bản nhúng.

- Sinh lại dữ liệu cho V8 từ wiki: `python tools/htt_v8/gen_build_mau.py <thư mục wiki-data/json> data/build-mauV2.json` (không ghi vào `data/build-mau.json` của V7).
- Định dạng V8: schema 2 giữ `mau` / `ung` / `it` và thêm `combos`, kèm danh sách `dauGia` theo cảnh giới. Combo vẫn phân biệt món lõi/thay thế với món đấu giá bổ trợ; món đấu giá chỉ hiển thị nguồn/trạng thái, không tự gắn hay mua. Mod vẫn nhận JSON schema 1 cũ.
- Sinh từ thư mục JSON tách hoặc tệp wiki gộp: `python tools/htt_v8/gen_build_mau.py <nguồn wiki> data/build-mauV2.json`.
- Để lấy đủ set chính thức từ workbook, cài `openpyxl` rồi thêm ngày và đường dẫn workbook ở tham số 3–4, ví dụ: `python tools/htt_v8/gen_build_mau.py <tệp wiki JSON> data/build-mauV2.json 2026-12-10 <cac_bo_do.xlsx>`. Set có dữ liệu trường phái trong wiki được xếp theo trường phái; set chưa rõ phái được đưa vào dưới dạng `Combo chung` để chọn tay.

## Hỗ Trợ Tân Thủ: lên bản gốc mới của Mèo Lão Tổ

Nhánh 8.x (bản gốc đang dùng: 4.13.0) dùng `mods/ho_tro_tan_thu_tm_v8/main.js`, được dựng từ bản gốc + phần vá của Huy. Quy trình này chỉ cập nhật nhánh 8.x; bản 7.x (`mods/ho_tro_tan_thu_tm`) có ID, version và gói riêng:

1. Tải gói gốc (`https://raw.githubusercontent.com/anhluanqn1992-star/vktt-mod/main/ho-tro-tan-thu`, là tệp zip không đuôi), lấy `main.js`, `mod.yaml` lưu vào `tools/htt_v8/goc/meo-<bản>.js` / `.yaml`.
2. Sửa `GOC_VER` và tăng `VER` trong `tools/htt_v8/dung.py`, chạy `python tools/htt_v8/dung.py`.
3. Vá nào báo "gặp 0 lần" là chỗ đó bản gốc đã đổi: mở tệp gốc, tìm đoạn tương ứng, sửa chuỗi cũ / mới của vá đó cho khớp.
4. Phần thêm (`tools/htt_v8/them/*.js`) được chèn trong lõi, ngay trước `return { id: ID, …`, nên dùng được mọi hàm của lõi.
5. Bản 8.x hiện có 160 vá và 23 tệp thêm. Một số tính năng của Mèo 4.32 đã được viết lại vào 8.x (nguồn món, ⚡ Dò nhanh, Tự Săn mới); khi lên gốc mới hơn, xem lại để không chạy trùng với bản có sẵn trong gốc.
