# Mod Vạn Kiếp Tu Tiên của Huy

Năm mod cho game **Vạn Kiếp Tu Tiên** (bản web, thử với game 0.3.2). Mỗi mod nằm trong một thư mục `mods/<id>/` gồm `main.js` + `mod.yaml`, đúng như gói zip cài vào game.

| Mod | id | Làm gì | Đổi luật? |
|---|---|---|---|
| Hỗ Trợ Tân Thủ (bản Huy, 7.x) | `ho_tro_tan_thu_tm` | Bản gốc 4.11.0 của Mèo Lão Tổ gần như nguyên vẹn, thêm 🏯 Tự Tông Vụ và 💊 Tự mua đan chữa thương (mặc định tắt) | Không |
| Hỗ Trợ Tân Thủ (bản Huy, 8.x) | `ho_tro_tan_thu_tm_v8` | Bản build theo trường phái/combo, ID riêng nên không cập nhật đè lên bản 7.x | Không |
| Ma Tu Chỉ Nam | `ma_tu_chi_nam` | Gợi ý đường ma tu theo tư chất, tô viền món hợp ma tu | Không |
| Điều Chỉnh Thu Hoạch | `dieu_chinh_thu_hoach` | Nhân hệ số rơi đồ, cống hiến, linh thạch, tu vi (mặc định ×1) | **Có**: game khóa Tỉ thí khi mod bật |
| Tự Lưu Save | `tu_luu_save` | Mỗi N năm tự lưu một bản save vào trình duyệt, có Khôi phục / Tải về | Không |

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

3. Tải lại trang (F5).

Cách khác: tải tệp zip có số bản (ví dụ `Ma-Tu-Chi-Nam-0.9.1.zip`) ở trang [Releases](../../releases), rồi **Cài từ tệp**.

Hỗ Trợ Tân Thủ 8.x có ID riêng nên không tự cập nhật đè lên 7.x. Chỉ bật một trong hai bản 7.x và 8.x cùng lúc.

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
mods/<id>/main.js, mod.yaml   mã nguồn, cũng là nội dung gói zip
dist/<id>.zip                 gói có link cố định (dùng cho "Cài từ link" / "Kiểm bản mới")
versions.json                 số bản, ghi chú, sha256 từng tệp (mod đọc tệp này để biết có bản mới)
shared/cap-nhat.js            khối kiểm bản mới dùng chung, tool chép vào cuối từng main.js
tools/phat_hanh.py            tool chuẩn bị phát hành (đồng bộ khối, đóng zip, ghi versions.json)
tools/mods.json               danh sách mod và tiền tố tên zip
.github/workflows/            tự tạo GitHub Release (tag <id>-v<version>) khi đẩy bản mới lên main
```

Hướng dẫn phát hành bản mới: [PHAT-HANH.md](PHAT-HANH.md).

## Ghi công, bản quyền

- **Hỗ Trợ Tân Thủ** gốc là của **Mèo Lão Tổ · Group Vạn Kiếp Tu Tiên**. Thư mục `mods/ho_tro_tan_thu_tm` là bản 7.x; `mods/ho_tro_tan_thu_tm_v8` là nhánh 8.x có ID riêng. Cả hai là bản riêng dựng từ bản gốc (từ 6.0.0: bản 4.11.0, xem `tools/htt/`), giữ nguyên ghi công tác giả gốc; cơ chế cập nhật có chữ ký của bản gốc được tắt (bản riêng không nhận cập nhật của bản gốc).
- Game **Vạn Kiếp Tu Tiên** thuộc về tác giả game. Repo này không chứa mã game, dữ liệu game hay dữ liệu wiki, chỉ chứa mã mod.
- Repo không chứa save game hay dữ liệu cá nhân.
