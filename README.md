# Mod Vạn Kiếp Tu Tiên của Huy

Sáu mod cho game **Vạn Kiếp Tu Tiên** (bản web; mã viết theo game 0.3.2; Hướng dẫn Dị bảo, Chỉnh Boss Dị Bảo, Điều Chỉnh Thu Hoạch, Tự Lưu Save và Hỗ Trợ Tân Thủ V8 đã đối chiếu và chạy thử trên game 0.3.3; chi tiết ở TONG-HOP mục 6.4). Mỗi mod nằm trong một thư mục `mods/<id>/` gồm `main.js` + `mod.yaml`, đúng như gói zip cài vào game.

| Mod | id | Làm gì | Đổi luật? |
|---|---|---|---|
| Hỗ Trợ Tân Thủ (bản Huy, 7.x) | `ho_tro_tan_thu_tm` | Nhánh 7.x riêng, bản cuối 7.2.6; dựng trên bản gốc 4.13.0 của Mèo Lão Tổ, thêm 🏯 Tự Tông Vụ, Tự Cơ Duyên, Kinh mạch nâng cao, 💊 Tự mua đan (mặc định tắt). Tính năng mới nay vào nhánh 8.x | Không |
| Hỗ Trợ Tân Thủ (bản Huy, 8.x) | `ho_tro_tan_thu_tm_v8` | Nhánh đang phát triển, ID riêng, dựng trên bản gốc 4.13.0. Xem mục [Tính năng nhánh 8.x](#tính-năng-nhánh-8x) | Không |
| Ma Tu Chỉ Nam | `ma_tu_chi_nam` | Gợi ý đường ma tu theo tư chất, tô viền món hợp ma tu | Không |
| Điều Chỉnh Thu Hoạch | `dieu_chinh_thu_hoach` | Nhân hệ số rơi đồ, cống hiến, linh thạch, tu vi (mặc định ×1). Từ 0.3.3: hợp game 0.3.3, khai dấu mã nguồn các hàm thay để game tự bỏ hàm nào đổi | **Có**: game khóa Tỉ thí khi mod bật |
| Kho Dị Bảo | `kho_di_bao` | Túc Kiếp Quy Nguyên Đan, chỉnh số ô mang bảo vật tại Bến Vong Xuyên và tùy chọn Thọ mệnh trường sinh | Có |
| Tự Lưu Save | `tu_luu_save` | Mỗi N năm tự lưu một bản save vào trình duyệt; Khôi phục / Tải về, 📌 ghim bản, nút nổi Checkpoint kéo thả, mã kiếp và chơi lại seed | Không |
| Boss & Rơi Dị Bảo | `chinh_boss_di_bao` | Chỉnh sức mạnh boss và tỉ lệ rơi Dị Bảo độc lập (0–100% hoặc nhân tỉ lệ gốc). [Cách dùng](docs/boss-va-roi-di-bao.md) | **Có**: game khóa Tỉ thí khi mod bật |

Số bản hiện tại của từng mod: xem [`versions.json`](versions.json) hoặc trang [Releases](../../releases).

**Bản thử Hệ Thống Hộ Đạo 0.1** có gói riêng để cài từ tệp. [Cách cài và kiểm thử](docs/he-thong-ho-dao.md).

**Chỉnh Chỉ Số Nhân Vật 0.1** cộng hoặc trừ năm chỉ số cơ bản theo từng kiếp. [Cách cài và sử dụng](docs/chinh-chi-so-nhan-vat.md).

## Tính năng nhánh 8.x

- **Tự động:** Tự Săn (săn món, né trùm, bị đuổi thì về tông môn / động phủ), Tự Tông Vụ, Tự Cơ Duyên. Mod tự dừng khi gặp điều kiện bạn đặt; tự bấm F5 thì Tự Săn dừng.
- **Kinh mạch:** tự xếp, hướng tu riêng cho từng bộ, khóa món, build mẫu theo phái / combo (mỗi phái mỗi cảnh giới một mẫu đã thử trận, [tỉ lệ thắng 26 hướng tu](docs/v8-mau-26-phai.md), [riêng Huyết tu](docs/v8-huyet-tu.md); Huyết tu và Ngự thú từ Kết Đan tới Hóa Thần chọn thêm được [mẫu đồ dễ kiếm](docs/v8-build-de-kiem.md)), bộ đi đường che ma khí, build mục tiêu kèm nơi mua và thứ tự mua.
- **Nguồn món cho build mục tiêu:** tiệm đã khám phá, kệ dự đoán, bảo khố tông của nhân vật, đấu giá (dự phòng, không chắc thắng).
- **Luân hồi:** chọn nhanh theo hướng tu, ⚡ dò nhanh tư chất rồi kiểm lại bằng kiếp thật.
- **Gợi ý:** 🧭 Hướng tu (phái, tông, nơi đến hợp tư chất), cách lấy từng Dị bảo, 🛒 Món nên kiếm.
- **Chẩn đoán Đột phá** (Tu hành → Lộ trình): đủ điều kiện xung kích chưa, đang thiếu gì, nên chuẩn bị gì trước. Chỉ đọc, không đưa tỉ lệ. [Quy tắc và bảng đối chiếu](docs/v8-chan-doan-dot-pha.md).
- **Hé lộ** hiệu quả của lựa chọn trong sự kiện; mức 🔮 Biết trước kết quả may rủi (mặc định tắt).
- **Khác:** 📋 Chép tình trạng nhân vật để dán nhờ AI phân tích, bảng đan, Tự mua đan (mặc định tắt), đề xuất nộp / bán, Hộp tin, sao lưu kiếp.

Mod không sửa chỉ số và không thêm bớt đồ, nhưng **có dùng số gieo (seed) của game** ở phần dò tư chất và 🔮 Biết trước. Hãy cân nhắc khi chơi Tỉ thí.

Lịch sử và tình trạng dự án: [TONG-HOP.md](TONG-HOP.md). Lỗi đang theo dõi của V8: [NOTES-V8-ISSUES.md](NOTES-V8-ISSUES.md). Cách lấy 34 Dị bảo: [huong-dan/di-bao-huong-dan-game-0.3.3.md](huong-dan/di-bao-huong-dan-game-0.3.3.md).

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
   | Kho Dị Bảo | `https://raw.githubusercontent.com/JimmyHuy-Network/van-kiep-tu-tien-mods/main/dist/kho_di_bao.zip` |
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

Quay về bản trước khi bản mới lỗi: mở F12 → Console, gõ `__VKCN.quayVe('<id>')` (ví dụ `__VKCN.quayVe('ma_tu_chi_nam')`), rồi F5. Hoặc cài lại zip bản cũ từ trang Releases (cách dễ hơn trên điện thoại). Với Hỗ Trợ Tân Thủ, nút **Về bản trước** trong khung cứu hộ 🐱! hiện chưa dùng được cho bản cập nhật qua thẻ báo. Kiểm tay ngay: `__VKCN.kiem()`.

Những gì mod gửi ra ngoài khi kiểm: chỉ là một lệnh tải `versions.json` (và tệp của bản mới khi bạn bấm Cập nhật) từ `raw.githubusercontent.com`. Hỗ Trợ Tân Thủ còn tải dữ liệu build mẫu từ cùng nơi khi dữ liệu đã cũ hơn 6 giờ; tắt ở Kinh mạch → Build mẫu → **Tự cập nhật build mẫu từ repo** (công tắc riêng, không chung với Kiểm bản mới). Không gửi save, tên nhân vật hay dữ liệu nào khác.

Bản game cho Windows (mod để trong thư mục mods của app) không nằm trong kho mod của trình duyệt: thẻ báo vẫn hiện, còn cập nhật thì tải zip mới ở Releases rồi thay tay.

## Cấu trúc repo

```
mods/<id>/main.js, mod.yaml   mã nguồn riêng từng mod, cũng là nội dung gói zip
dist/<id>.zip                 gói có link cố định (dùng cho "Cài từ link" / "Kiểm bản mới")
versions.json                 số bản, ghi chú, sha256 từng tệp (mod đọc tệp này để biết có bản mới)
data/                         build mẫu: build-mau.json (7.x), build-mauV2.json (8.x)
huong-dan/                    tài liệu chơi (Dị bảo)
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
