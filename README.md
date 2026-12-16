# Mod Vạn Kiếp Tu Tiên của Huy

Sáu mod cho game **Vạn Kiếp Tu Tiên** (bản web, thử với game 0.3.2). Mỗi mod nằm trong một thư mục `mods/<id>/` gồm `main.js` + `mod.yaml`, đúng như gói zip cài vào game.

| Mod | id | Làm gì | Đổi luật? |
|---|---|---|---|
| Hỗ Trợ Tân Thủ (bản Huy, 7.x — hiện 7.2.6) | `ho_tro_tan_thu_tm` | Nhánh 7.x riêng; bản gốc 4.11.0 của Mèo Lão Tổ gần như nguyên vẹn, thêm 🏯 Tự Tông Vụ và 💊 Tự mua đan chữa thương (mặc định tắt) | Không |
| Hỗ Trợ Tân Thủ (bản Huy, 8.x — hiện 8.2.0) | `ho_tro_tan_thu_tm_v8` | Nhánh 8.x riêng, có build theo trường phái/combo, gợi ý món đấu giá bổ trợ và ID riêng | Không |
| Ma Tu Chỉ Nam | `ma_tu_chi_nam` | Gợi ý đường ma tu theo tư chất, tô viền món hợp ma tu | Không |
| Điều Chỉnh Thu Hoạch | `dieu_chinh_thu_hoach` | Nhân hệ số rơi đồ, cống hiến, linh thạch, tu vi (mặc định ×1) | **Có**: game khóa Tỉ thí khi mod bật |
| Tự Lưu Save | `tu_luu_save` | Mỗi N năm tự lưu một bản save vào trình duyệt, có Khôi phục / Tải về | Không |
| Chỉnh Boss Dị Bảo | `chinh_boss_di_bao` | Nhân khí huyết và sát thương của 17 boss gắn với dị bảo, chung hoặc riêng từng boss (mặc định ×1) | **Có**: game khóa Tỉ thí khi mod bật |

Số bản hiện tại của từng mod: xem [`versions.json`](versions.json) hoặc trang [Releases](../../releases).

## Cài đặt

**Cách nên dùng: cài từ link** (game tự biết chỗ lấy bản mới).

1. Trong game mở **Cài đặt → Mods → Cài**, chọn **Cài từ link**.
2. Dán link của mod muốn cài:

   | Mod | Link |
   |---|---|
   | Hỗ Trợ Tân Thủ 7.x | `https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/dist/ho_tro_tan_thu_tm.zip` |
   | Hỗ Trợ Tân Thủ 8.x (ID riêng) | `https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/dist/ho_tro_tan_thu_tm_v8.zip` |
   | Ma Tu Chỉ Nam | `https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/dist/ma_tu_chi_nam.zip` |
   | Điều Chỉnh Thu Hoạch | `https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/dist/dieu_chinh_thu_hoach.zip` |
   | Tự Lưu Save | `https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/dist/tu_luu_save.zip` |
   | Chỉnh Boss Dị Bảo | `https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/dist/chinh_boss_di_bao.zip` |

3. Tải lại trang (F5).

Cách khác: tải tệp zip có số bản (ví dụ `Ma-Tu-Chi-Nam-0.9.1.zip`) ở trang [Releases](../../releases), rồi **Cài từ tệp**.

**Bản 7.x và 8.x tách độc lập về mã nguồn, ID, dữ liệu build, cấu hình lưu và gói phát hành.** Bản 7.x dùng ID `ho_tro_tan_thu_tm` cùng `data/build-mau.json`; bản 8.x dùng ID `ho_tro_tan_thu_tm_v8` cùng `data/build-mauV2.json`. Cài, cập nhật hoặc chỉnh build của bản này không sửa bản kia. Có thể giữ cả hai bản đã cài; chỉ bật một bản tại một thời điểm để tránh trùng chức năng.

## Cập nhật

Có hai đường, dùng đường nào cũng được:

- **Thẻ báo trong game (mod tự kiểm).** Vài giờ một lần (lúc mở game và khi quay lại tab), mod đọc `versions.json` trên repo này. Có bản mới thì góc dưới trái hiện thẻ "🔔 Có bản mod mới" với ghi chú thay đổi. Bấm **⬇ Cập nhật** thì mod tải bản mới, đối chiếu sha256, ghi vào kho mod của game, rồi bạn bấm **Tải lại ngay** (F5). Bấm **Để sau** thì không nhắc lại bản đó nữa. Mod **không tự cài âm thầm**.
- **Nút "Kiểm bản mới" của game.** Với mod cài từ link, mở màn Mods → bấm vào mod → **Kiểm bản mới**. Mod cài từ tệp mà đã bấm Cập nhật trên thẻ báo một lần cũng được chuyển sang dạng "cài từ link", nên nút này dùng được từ đó về sau.

Tắt tự kiểm cho từng mod: màn Mods → bấm vào mod → tắt **Kiểm bản mới từ GitHub**.

Quay về bản trước khi bản mới lỗi: mở F12 → Console, gõ `__VKCN.quayVe('<id>')` (ví dụ `__VKCN.quayVe('ma_tu_chi_nam')`), rồi F5. Hoặc cài lại zip bản cũ từ trang Releases. Kiểm tay ngay: `__VKCN.kiem()`.

Những gì mod gửi ra ngoài khi kiểm: chỉ là một lệnh tải `versions.json` (và tệp của bản mới khi bạn bấm Cập nhật) từ `raw.githubusercontent.com`. Không gửi save, tên nhân vật hay dữ liệu nào khác.

Bản game cho Windows (mod để trong thư mục mods của app) không nằm trong kho mod của trình duyệt: thẻ báo vẫn hiện, còn cập nhật thì tải zip mới ở Releases rồi thay tay.

## Cấu trúc repo

```
mods/<id>/main.js, mod.yaml   mã nguồn riêng từng mod, cũng là nội dung gói zip
dist/<id>.zip                 gói có link cố định (dùng cho "Cài từ link" / "Kiểm bản mới")
versions.json                 số bản, ghi chú, sha256 từng tệp (mod đọc tệp này để biết có bản mới)
shared/cap-nhat.js            mẫu khối kiểm bản; mỗi mod nhận bản sao riêng trong main.js
tools/phat_hanh.py            tool phát hành; bắt buộc --mod <id>, chỉ đóng gói/cập nhật mod đã chọn
tools/htt_v8/                 mã nguồn và công cụ chỉ dành cho bản Hỗ Trợ Tân Thủ 8.x
tools/mods.json               danh sách mod và tiền tố tên zip
.github/workflows/            tự tạo GitHub Release (tag <id>-v<version>) khi đẩy bản mới lên main
```

Hướng dẫn phát hành bản mới: [PHAT-HANH.md](PHAT-HANH.md). Nguồn V8 nằm riêng trong `tools/htt_v8/`; nguồn và gói V7 không được dựng từ cây này.

## Ghi công, bản quyền

- **Hỗ Trợ Tân Thủ** gốc là của **Mèo Lão Tổ · Group Vạn Kiếp Tu Tiên**. `mods/ho_tro_tan_thu_tm` là nhánh 7.x; `mods/ho_tro_tan_thu_tm_v8` là nhánh 8.x riêng, với ID và gói cài đặt độc lập. Cập nhật nhánh 8.x không thay thế hay ghi đè nhánh 7.x. Hai nhánh giữ ghi công tác giả gốc; cơ chế cập nhật có chữ ký của bản gốc được tắt (các bản riêng không nhận cập nhật của bản gốc).
- Game **Vạn Kiếp Tu Tiên** thuộc về tác giả game. Repo này không chứa mã game, dữ liệu game hay dữ liệu wiki, chỉ chứa mã mod.
- Repo không chứa save game hay dữ liệu cá nhân.
