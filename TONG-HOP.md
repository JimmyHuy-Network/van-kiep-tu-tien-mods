# Tổng hợp dự án

> Cập nhật 18/12/2026, theo `main` ở bản V8 8.12.1. Số bản hiện hành: xem `versions.json`.

## 1. Tóm tắt một trang

| Mục | Hiện trạng |
|---|---|
| Sản phẩm | 6 mod JavaScript cho game web Vạn Kiếp Tu Tiên |
| Mod chính | Hỗ Trợ Tân Thủ bản Huy V8, bản **8.12.1** |
| Gốc | Hỗ Trợ Tân Thủ **4.13.0** của Mèo Lão Tổ, cộng 160 vá và 23 tệp thêm |
| Tuổi repo | Từ 08/12/2026 |
| Đang làm | Không có PR tính năng nào đang mở; 8.12.0 chờ xác nhận trong kiếp chơi thật |
| Sức khỏe mã | Cả 6 mod đạt kiểm cú pháp, `phat_hanh.py --kiem` trả `OK`, V8 dựng lại ra đúng từng byte |
| Rủi ro lớn nhất | Không có test tự động cho hành vi trong game; khung cứu hộ khi bản mới lỗi chưa dùng được |

---

## 2. Sáu mod

| Mod | id | Bản | Ngày | Đổi luật |
|---|---|---|---|---|
| Hỗ Trợ Tân Thủ V8 | `ho_tro_tan_thu_tm_v8` | 8.12.1 | 18/12 | Không |
| Hỗ Trợ Tân Thủ 7.x | `ho_tro_tan_thu_tm` | 7.2.6 | 10/12 | Không |
| Tự Lưu Save | `tu_luu_save` | 0.2.2 | 16/12 | Không |
| Chỉnh Boss Dị Bảo | `chinh_boss_di_bao` | 0.2.1 | 18/12 | **Có** |
| Điều Chỉnh Thu Hoạch | `dieu_chinh_thu_hoach` | 0.3.3 | 18/12 | **Có** |
| Ma Tu Chỉ Nam | `ma_tu_chi_nam` | 0.9.1 | 08/12 | Không |

"Đổi luật" nghĩa là game khóa Tỉ thí khi mod bật.

- **Hỗ Trợ Tân Thủ V8:** nhánh phát triển chính, xem mục 4.
- **Hỗ Trợ Tân Thủ 7.x:** nhánh cũ, dữ liệu build riêng. Các bản 7.2.7 đến 7.2.10 đã viết nhưng chưa vào `main`; nội dung được chuyển sang V8 8.2.0.
- **Tự Lưu Save:** xuất save `.vkt` theo chu kỳ vào IndexedDB. Có ghim bản, check point, mã kiếp và chơi lại seed.
- **Chỉnh Boss Dị Bảo:** nhân khí huyết và sát thương của 17 boss gắn với dị bảo, từ ×0,1 đến ×10.
- **Điều Chỉnh Thu Hoạch:** nhân tỉ lệ rơi, cống hiến, linh thạch, tu vi, tối đa ×10. Dùng `mod.patch` 8 hàm; từ 0.3.3 mỗi hàm có dấu mã nguồn (`expect`) lấy từ `/mod/patchable.json` của game 0.3.3.
- **Ma Tu Chỉ Nam:** xếp hạng 5 phái tà theo tư chất, gợi ý món và tông ma đạo.

Repo còn có tài liệu `huong-dan/di-bao-huong-dan-game-0.3.3.md`: cách lấy 34 dị bảo.

---

## 3. Kiến trúc và quy trình

### 3.1 Cây thư mục

```
mods/<id>/main.js, mod.yaml   nội dung gói cài
dist/<id>.zip                 gói có link cố định
data/build-mau.json           build mẫu cho 7.x (schema 1)
data/build-mauV2.json         build mẫu cho V8 (schema 2)
shared/cap-nhat.js            khối kiểm bản mới dùng chung
tools/htt_v8/goc/             bản gốc của Mèo, không sửa tay
tools/htt_v8/dung.py          số bản, danh sách vá, lệnh dựng V8
tools/htt_v8/them/*.js        23 tệp tính năng của Huy
tools/phat_hanh.py            đóng gói, ghi versions.json
versions.json                 số bản, ghi chú, sha256
.github/workflows/            tự tạo Release
```

### 3.2 Cách dựng V8

1. Đọc nguyên bản gốc `meo-4.13.0.js`.
2. Áp từng vá dạng (tên, chuỗi cũ, chuỗi mới, số lần phải gặp). Sai số lần thì dừng và báo tên vá.
3. Chèn các tệp `them/*.js` vào trong lõi, trước chỗ `return`.
4. Ghi ra `mods/ho_tro_tan_thu_tm_v8/main.js`. **Không sửa tay tệp này.**

Ưu điểm: lên bản gốc mới chỉ cần thay tệp gốc rồi sửa các vá bị báo lệch. Nhược điểm: 160 vá dựa trên chuỗi chính xác, nên bản gốc đổi nhiều thì phải sửa nhiều.

### 3.3 Phát hành một bản

```bash
# 1. sửa tools/htt_v8/, tăng VER trong dung.py (và version trong mod.yaml)
python tools/htt_v8/dung.py
# 2. đóng gói
python tools/phat_hanh.py --mod ho_tro_tan_thu_tm_v8 \
  --ghi-chu ho_tro_tan_thu_tm_v8="Ghi chú ngắn"
# 3. cài thử release/<Ten>-<ban>.zip trong game
# 4. đẩy lên
git add -A && git commit -m "..." && git push
```

GitHub Actions kiểm `versions.json` khớp mã, rồi tạo Release với tag `<id>-v<bản>`.

### 3.4 Cách người chơi nhận bản mới

Sau khi mở game, mod đọc `versions.json` nếu đã quá 6 giờ. Có bản mới thì hiện thẻ báo. Bấm Cập nhật thì mod tải file, so sha256, kiểm id, số bản và cú pháp, lưu bản cũ, rồi ghi bản mới vào kho mod của game. Mod không tự cài âm thầm.

---

## 4. Tính năng của V8

### 4.1 Các nhóm màn hình

| Nhóm | Mục |
|---|---|
| Bản thân | Nhân vật, Chép tình trạng, Kinh mạch, Pháp bảo, Ngự linh, Động phủ |
| Tu hành | Lộ trình, Tự Săn, Hộp tin, Luân Hồi, Hướng tu |
| Hành tẩu | Quanh đây, Bí cảnh, Tông môn, Quan hệ |
| Tài vật | Túi đồ, Tìm, Canh đồ, Dị bảo, Chế tạo |
| Thêm | Hướng dẫn, Cài đặt, Bảo vệ mắt, Ủng Hộ |

### 4.2 Phần Huy thêm, theo tệp

| Tệp | Việc |
|---|---|
| `10-tu-tong` | Tự Tông Vụ: nhận việc tông, tông giao, lọc việc theo trận, ma khí |
| `15-tu-san-moi` | Săn món, né trùm, bị đuổi thì về tông hoặc động phủ |
| `20-mua-dan` | Tự mua đan, mặc định tắt, có trần chi mỗi năm |
| `25-bang-dan` | Bảng đan, viền đan ở tiệm, báo sắp hết |
| `30-kinh-mach` | Bộ giải kinh mạch, tự xếp, khóa món, build mẫu, build mục tiêu |
| `30-mon-nen-kiem` | Món kinh mạch đang bán nên mua |
| `31-km-view` | Màn Kinh mạch |
| `32-tui-huy` | Đề xuất nộp / bán, viền ở cửa hàng |
| `33-do-nem` | Dò xem bỏ chạy sẽ ném món nào |
| `40-co-duyen` | Tự Cơ Duyên |
| `50`, `51`, `52` | Luân hồi: lọc thêm, chọn nhanh theo đường tu, dò nhanh |
| `60-dat-lai` | Đặt lại mọi cài đặt |
| `70-thong-ke` | Thống kê riêng từng chế độ |
| `80-nap-save` | Nạp save thì không tự chạy tiếp |
| `85-hai-ban` | Báo khi bật cả 7.x lẫn V8 |
| `86-he-lo-so` | Hé lộ khớp số thật, Biết trước kết quả |
| `87-hop-tin` | Hộp tin cập nhật nhanh, tự xóa tin hết đúng |
| `88-goi-y-tu` | Hướng tu: phái, tông, nơi đến hợp tư chất |
| `89-di-bao-cach-lay` | Cách lấy từng dị bảo |
| `90-chep-tinh-trang` | Chép tình trạng nhân vật để nhờ Claude phân tích |
| `92-van-tay` | Vân tay hàm game, báo khi game lên bản làm đổi hàm mod dùng |

### 4.3 Dữ liệu build mẫu V2

Schema 2, ngày 10/12/2026, game 0.3.2: 17 phái, 36 combo, 703 món có số liệu, 736 món có ghi nguồn. Món đấu giá bổ trợ theo 5 giai đoạn: 5, 9, 16, 26, 33.

### 4.4 Lệnh dò trong Console (F12)

`__HTT_LOC`, `__HTT_THU`, `__HTT_TM`, `__HTT_DAN`, `__HTT_DG`, `__HTT_DO`, `__HTT_GIA`, `__HTT_GIATHAT`, `__HTT_HAM`, `__HTT_KE`, `__HTT_MA`, `__HTT_MUA`, `__HTT_NGUON`, `__HTT_TONG`, `__HTT_BAN`, `__HTT_NEM`, `__HTT_NHANH`, `__HTT_HOPTIN`, `__HTT_GOIY`, `__HTT_DIBAO`, `__HTT_TINHTRANG`, `__HTT_VANTAY`.

Cập nhật: `__VKCN.kiem()` để kiểm tay, `__VKCN.quayVe('<id>')` để về bản trước.

---

## 5. Build mục tiêu: tiêu chí hiện tại

Đọc từ mã 8.11.0; 8.12.0 không đổi công thức.

### 5.1 Món được xét

- Là mảnh kinh mạch, chưa có trong túi hoặc đang gắn.
- Gắn được ở cảnh giới hiện tại, không bị khóa mua. Thiếu tiền hoặc đầy túi không tính là khóa.
- Không phải đồ ma, trừ khi cho phép hoặc đang ở tông ma.
- Có nguồn, xét theo thứ tự: tiệm đã thấy, kệ dự đoán và bảo khố tông mình nếu tới kịp trong năm; rồi kệ các năm tới; cuối cùng là đấu giá.
- Tối đa 20 món. Tối đa 8 chỗ đầu dành cho món build mẫu (14 nếu bật Bám sát), còn lại theo sức rồi theo phẩm.

### 5.2 Công thức điểm

Mọi món được coi như đã đủ lực.

```
Chiến đấu = (linh lực + 5×tốc độ + uy lực/10 + 60×khí huyết
             + 60×hộ thể − điểm nghịch + 3×số ô kín)
            × (1 + 0,04 × số món đúng đường tu)

Bế quan   = 100000×tốc độ + điểm chiến đấu chưa nhân đường tu
            (mỗi ô kín tính 2)

Đột phá   = 3000×đột phá + 400×kháng tâm ma + 200×thọ
            + 0,05×linh lực − 5×điểm nghịch + 3×số ô kín
```

Bật "Bám sát build mẫu" (mặc định tắt) thì cộng thêm 5%, 15% hoặc 40% cho mỗi món mẫu đang gắn.

### 5.3 Chọn, giữ và xếp thứ tự mua

- Bộ giải chạy tối đa 5 giây, nhận build có điểm cao hơn cách đang gắn.
- Không ra build thì thử tối đa 10 món lẻ trong khoảng 6 giây.
- Thứ tự mua: điểm tăng thêm chia cho giá.
- Build lập lại khi lên đại cảnh giới, đổi mục tiêu, có build điểm cao hơn, hoặc món còn thiếu hết nguồn. Bật "Giữ chốt" thì đứng yên.

### 5.4 Điểm yếu

1. Giá không tham gia bước chọn build, chỉ tham gia thứ tự mua.
2. Điểm là trọng số đặt tay, chưa đối chiếu với tỉ lệ thắng thật.
3. Món mới chỉ có 50% lực, nên vừa thay xong có thể yếu hơn cũ.
4. Đấu giá được tính là có nguồn dù không chắc thắng.
5. Giới hạn 5 giây làm kết quả phụ thuộc tốc độ máy: điện thoại và PC có thể ra build khác nhau.
6. Bám sát 15% với 6 món là +90%, đủ để chọn build yếu hơn hẳn.

---

## 6. Đã làm, đang làm

### 6.1 Các giai đoạn

| Ngày | Giai đoạn | Kết quả |
|---|---|---|
| 08/12 | Lập repo | Đưa 4 mod lên, thêm kiểm bản mới |
| 09/12 | tm3, tm4 | Build mẫu từ repo, theo tư chất, theo mục tiêu; 3 bộ kinh mạch; khóa món |
| 09/12 | 5.0.x | Số bản riêng của Huy, chọn nhanh đường tu |
| 09/12 | 6.x | Dựng lại trên gốc 4.11.0, bỏ nhiều phần riêng, thêm Món nên kiếm |
| 09–10/12 | 7.0 đến 7.2.6 | Lên gốc 4.13.0, đưa lại các phần đã bỏ |
| 10–11/12 | 8.0 đến 8.1.13 | Tách V8 với id riêng, 36 combo, sửa tự xếp, rà toàn bộ |
| 12–15/12 | Nghỉ | Không có commit trên `main` |
| 16/12 | 8.2 đến 8.6 | Chuyển sửa từ 7.2.7–7.2.10, Hé lộ, Hộp tin, Hướng tu, Dị bảo |
| 17/12 | 8.7 đến 8.12 | Biết trước, Chép tình trạng, nguồn món, Dò nhanh, Tự Săn mới, kiểm lúc tới nơi, vân tay hàm game; mod Chỉnh Boss |

Danh sách đầy đủ ở Phụ lục A và B.

### 6.2 Quyết định đã chốt

- V8 và 7.x tách hẳn id, cấu hình, dữ liệu và gói phát hành.
- Không nhận cập nhật từ kênh của Mèo.
- Tự F5 thì Tự Săn dừng; chỉ khi mod tải lại mới chạy tiếp (Huy chọn 2b).
- Tự mua đan, Bám sát build mẫu, Biết trước và Tông giao vượt độ khó: mặc định tắt.
- Build mục tiêu tính "lâu dài thuần", coi mọi món đã đủ lực.
- Chưa vào tông thì không xét món bảo khố.
- Khi lấy ý từ Mèo 4.32 thì viết lại theo cấu trúc V8, không chép nguyên mã.

### 6.3 Bản 8.12.0

Gộp #69, #70, #72 thành một bản để người chơi chỉ bị báo một lần.

- **Kiểm lúc tới nơi:** bấm 📍 Đi tới ở một nguồn món, khi tới nơi mod kiểm lại món còn không. Hết hàng thì nhớ và lập lại build. Công tắc `kmKiemToiNoi`, mặc định bật.
- **Vân tay hàm game:** băm mã các hàm game mà mod dùng, lưu theo bản game. Game lên bản thì báo hàm đổi hoặc mất kèm tính năng liên quan. Chỉ chẩn đoán, không tự tắt tính năng.
- **Mô tả mod:** ghi rõ phần tải từ GitHub và dùng seed.

### 6.4 Kiểm trên game 0.3.3 (18/12/2026)

Huy yêu cầu kiểm mod hộ đạo V8, Tự Lưu Save và Chỉnh Boss Dị Bảo trên game 0.3.3 sau khi Điều Chỉnh Thu Hoạch bị game báo "đã sửa hàm". Làm trên cloud: tải mã game 0.3.3 (`index-*.js`, `/mod/patchable.json`), so với mã 0.3.2, rồi chạy game thật trong trình duyệt ẩn với đúng zip trong `dist/`. **Chưa kiểm trên máy Huy.**

- **Chỉ Điều Chỉnh Thu Hoạch và Chỉnh Boss Dị Bảo dùng `mod.patch`**, nên chỉ hai mod này có thể bị game báo "đã sửa hàm". V8, 7.x, Ma Tu Chỉ Nam chỉ đọc hàm game qua `tt.core`, không bị cảnh báo đó.
- **V8:** so 100 hàm / hằng mà V8 gọi. 75 giống hệt, 14 hàm đổi (`chonTheChat`, `doHop`, `tinhKinhMach`, `timDich`, `taoRequest`, `tableDropChances`, `taoBenDich`, `taoBenTa`, `viewPlace`, `familiarPower`, `createRun`, `chuanBiDotPha`, `hangTong`, `sectOrder`), 11 mục không nằm trong bảng hàm thay được của game (phần lớn là hằng, chưa so mã được). Với 14 hàm đổi, thứ tự và số tham số vẫn khớp cách V8 gọi (đối chiếu `/mod/patchable.json`); thay đổi là thêm tính năng của game (siêu địch `overlord`, thể chất phẩm thế, rơi phẩm hiếm) hoặc tách hàm phụ (`sectOrder`, `hangTong`).
- **Chạy thật (V8 8.12.0 và 8.12.1):** mod nạp không lỗi, Mods không hiện cảnh báo; ⚡ Dò nhanh 30/30 kiếp khớp kiếp thật (`createRun`, `chonTheChat`); 🧬 vân tay đủ 80/80 hàm, không hàm nào mất; 📋 Chép tình trạng chạy (tốc độ tu, đột phá, kinh mạch bằng hàm game).
- **Tự Lưu Save:** không dùng `mod.patch`, chỉ dùng `exportSave` / `importSave` / `state` của game. Trên 0.3.3: `exportSave` trả chuỗi `VKTT1…`, `importSave` nạp lại không lỗi. Không đổi gì, giữ 0.2.2.
- **Chỉnh Boss Dị Bảo:** chữ ký `taoBenDich(def, content, req, ally, build, peer)` khớp cách mod gọi. Đặt ×2 thì khí huyết boss 32 606 → 65 212 và uy chiêu mạnh nhất 20 588 → 41 176. Thêm `expect` (0.2.1).
- **Chưa kiểm:** các tính năng V8 cần một kiếp chơi dài (Tự Săn, Tự Tông Vụ, nguồn món, đột phá thật); đánh trận thật với boss đã chỉnh; iPhone Safari.

---

## 7. Vấn đề đang tồn tại

Xem mục "Tình trạng ở 8.12.0" trong [NOTES-V8-ISSUES.md](NOTES-V8-ISSUES.md).

---

## 8. Việc còn dở

- [ ] Xác nhận 8.12.0 trong kiếp chơi thật (danh sách ở `NOTES-V8-ISSUES.md`).
- [ ] Sửa khung cứu hộ và tự quay về bản trước.
- [ ] Xác nhận các ca chờ trong `NOTES-V8-ISSUES.md` bằng save thật.
- [ ] Quyết định về 7.2.7–7.2.10: đã viết trên nhánh riêng, chưa vào `main`; nội dung đã chuyển sang V8 8.2.0.
- [ ] Theo dõi bản gốc mới: V8 dựng trên 4.13.0, Mèo đã tới 4.32.

---

## Phụ lục A. Ghi chú từng bản đã ghi trong versions.json

Lấy ghi chú cuối cùng của mỗi số bản. Có số bản chỉ tồn tại trên nhánh phát triển, không có Release riêng.

### ho_tro_tan_thu_tm_v8

- **8.0.0** (2026-12-10): 8.0.0: ID riêng, không cập nhật đè lên bản 7.x; build theo trường phái, đủ 33 bộ item và 12 combo chung
- **8.1.0** (2026-12-10): 8.1.0: Bổ sung dị bảo làm lựa chọn combo build theo trường phái và hướng tu.
- **8.1.1** (2026-12-11): Sửa lỗi cú pháp dữ liệu build mẫu, không tải được mod 8.1.0
- **8.1.2** (2026-12-11): Sửa tự xếp để giữ món build mục tiêu đã có trong túi qua các bước thêm và thay thế mảnh.
- **8.1.3** (2026-12-11): Sửa tự xếp giữ món build mục tiêu qua các bước thay thế; báo rõ khi có bám build mẫu.
- **8.1.4** (2026-12-11): Tắt bám build mục tiêu thì auto xếp tối ưu toàn bộ tổ hợp đồ có; giữ các món build khi bật.
- **8.1.11** (2026-12-11): Rà soát tương tác tùy chọn bám; bỏ ngưỡng cải thiện ẩn và khớp ngưỡng xử lý nghịch với mô tả.
- **8.1.12** (2026-12-11): Rà soát V8; sửa nhãn build mẫu ở cảnh giới cuối.
- **8.1.13** (2026-12-11): Rà soát tương tác V8; ngăn auto giành luồng và khóa mồ côi khi reset.
- **8.2.0** (2026-12-16): 8.2.0: khóa món không còn ghi nhầm khi nạp save cùng năm, mua và dò cả đan hồi khí huyết, lời mod ở ô đan, lý do khi bấm món khóa, nút Đi tới ở Nên tìm, báo khi bật cả 7.x lẫn V8.
- **8.3.3** (2026-12-16): Tự chọn: Tự Tông Vụ và Tự Cơ Duyên để ngưỡng may rủi của chúng quyết lựa chọn có kiểm tra (không bị luật 60% của Tự săn vượt qua); Hé lộ: cống hiến theo cấp bậc tông, tỉ lệ bại đúng, danh vọng theo phe
- **8.3.4** (2026-12-16): Tự chọn trong tông vụ / cơ duyên / Tự săn: lựa chọn may rủi chỉ khi tỉ lệ thành đạt ngưỡng (cả công tắc tự quyết, cả biến cố giữa đường); nhánh bại có hại nhẹ vẫn được chọn nếu đủ ngưỡng, bại nặng vẫn bỏ
- **8.3.5** (2026-12-16): Rà chồng chéo: Hé lộ tắt thì mọi auto chỉ dùng thứ game hiện; lợi lớn trước rút lui ở Tự Săn; Tự xếp không gắn lại đồ ma khi tông vụ bị chặn; giữ món build mẫu/yêu thích/đơn tông khi bán và ném; dừng khi đủ linh thạch áp cả tông vụ; bật cùng 7.x thì V8 dừng mọi tự động.
- **8.4.0** (2026-12-16): Bảng 💰 Bán: mỗi món trong 🔒 Luôn giữ có nút Bán (nhớ theo món, cảnh báo lý do, không mở khóa build/bộ). Hộp tin: quét ngay khi túi/thương thế/việc đổi, tin hết đúng tự xóa.
- **8.5.0** (2026-12-16): Mục mới 🧭 Hướng tu: gợi ý hướng tu, tông môn và nơi đến hợp tư chất (xác suất đậu tuyển tính bằng hàm của game).
- **8.6.0** (2026-12-16): Tab Dị bảo: thêm Cách lấy đọc từ dữ liệu game (phép thử theo chỉ số của bạn, trận đánh, tỉ lệ nhận món, món rơi chắc ở Triều Khư).
- **8.7.0** (2026-12-17): Hé lộ thêm mức 🔮 Biết trước (công tắc riêng, mặc định tắt): lựa chọn có kiểm tra hiện kết quả chắc chắn thành / một phần / bại tính từ số gieo của game; các tự động chọn chắc thành, bỏ chắc bại.
- **8.7.1** (2026-12-17): Sửa dòng Hé lộ dài bị cắt mất phần 🔮 Biết trước (nhất là trên điện thoại): 🔮 đứng đầu dòng, không bị cắt và không bị thu gọn thành ….
- **8.8.0** (2026-12-17): Thêm tab 📋 Chép tình trạng (nhóm Bản thân): chép tư chất, cảnh giới, kinh mạch, đồ, dị bảo và số liệu tính bằng hàm game thành một đoạn chữ để dán nhờ Claude phân tích. Chỉ đọc, không gửi đi đâu.
- **8.9.0** (2026-12-17): Build mục tiêu: tìm món ở mọi nơi đã khám phá, đấu giá (dự phòng), bảo khố tông của nhân vật, nguồn rơi/gặp trong game; chưa vào tông thì bỏ món bảo khố
- **8.9.1** (2026-12-17): Lý do không lập được build nói rõ các nguồn đã xét; bỏ gợi ý mở tiệm sai chỗ
- **8.9.2** (2026-12-17): Build mục tiêu tự tìm nguồn món theo cách Mèo 4.32: điều kiện mua thật, giá/khóa thật bằng viewShop, bảo khố ev.bao_kho, kệ các năm tới, đấu giá Thế cục
- **8.9.3** (2026-12-17): Chép tình trạng: sửa số ô kinh mạch của thể chất (không phải %), gọn hơn (chiêu uy lực cao nhất, mảnh một dòng), báo cảnh giới cao nhất.
- **8.10.0** (2026-12-17): ⚡ Dò nhanh ở Luân hồi: dựng lại linh căn/thể chất/xuất thân bằng hàm game, kiểm lại bằng kiếp thật (cách làm của Mèo Lão Tổ 4.32)
- **8.11.0** (2026-12-17): Tự Săn mới từ Mèo 4.32: săn món, né trùm, bị đuổi về tông, máu thấp đánh tới cùng, F5 tay thì dừng
- **8.12.0** (2026-12-17): Đi tới nguồn món: tới nơi thì kiểm lại món còn không, hết hàng thì lập lại build. Thêm thẻ vân tay hàm game, báo khi game lên bản làm đổi hàm mod dùng. Sửa mô tả mod: ghi rõ phần tải từ GitHub và dùng seed.
- **8.12.1** (2026-12-18): Kiểm trên game 0.3.3, không đổi tính năng: khai `game_version` 0.3.3, sửa mô tả mod (xem mục 6.4).

### ho_tro_tan_thu_tm

- **4.6.3-tm3-2200** (2026-12-08): Thêm kiểm bản mới từ GitHub (tắt được trong màn Mods). Tính năng giữ nguyên tm3-2145.
- **4.6.3-tm3-2215** (2026-12-08): Thu gọn phần Build ở cửa hàng: mặc định gập, mỗi món 1 dòng; chú giải chuyển vào mục Kinh mạch.
- **4.6.3-tm4-0945** (2026-12-09): Thêm tùy chọn Bám sát build mẫu (mục Kinh mạch, mặc định tắt): ưu tiên món build mẫu khi lập build và tự xếp.
- **4.6.3-tm4-1015** (2026-12-09): Build mẫu: bỏ món bộ chưa đủ cảnh giới và món riêng của tông khác.
- **4.6.3-tm4-1030** (2026-12-09): Build mẫu tự cập nhật từ repo (mỗi 6 giờ, có nút Tải lại); tải không được thì dùng bản nhúng.
- **4.6.3-tm4-1130** (2026-12-09): Hướng tu riêng từng bộ kinh mạch, tự khóa món trong các bộ, đề xuất bán bỏ qua món trong bộ; Luôn tránh nghịch thử hết món trong túi để lấp ô.
- **4.6.3-tm4-1145** (2026-12-09): Tùy chọn Tự xếp lặp: tự áp và tìm lại tới khi không còn cách tốt hơn.
- **4.6.3-tm4-1200** (2026-12-09): Sắp xếp lại giao diện Kinh mạch và Túi đồ: nút Tự xếp lên đầu, tùy chọn gom theo việc (Cách xếp, Build mục tiêu, Build mẫu), công tắc viền gom một chỗ. Không đổi hành vi và cài đặt.
- **4.6.3-tm4-1215** (2026-12-09): Bộ kinh mạch: hiện đủ 3 bộ, nhận biết bộ đã mở / chưa mở, chọn trước hướng tu cho bộ chưa mở, nút mở khóa bằng linh thạch.
- **4.6.3-tm4-1230** (2026-12-09): Chỉ số trước / sau: thêm bảng chỉ số cả 3 bộ kinh mạch, 3 cột cạnh nhau.
- **4.6.3-tm4-1245** (2026-12-09): Tự Tông Vụ ưu tiên đủ mọi loại tông giao: trấn thủ, giao đơn, nơi đặc trưng, chức đường; sửa độ khó việc tông giao.
- **4.6.3-tm4-1300** (2026-12-09): Lấy từ bản gốc 4.10: bán ở tiệm bằng nút Bán nhanh của game, Tự săn bế quan dưỡng thương / lịch luyện đầy, cất đồ chờ cất, dự kiến trận trên nút Giao chiến, chọn xuất thân, sửa lỗi Bản mệnh.
- **6.1.0** (2026-12-09): 6.1.0: thêm 🛒 Món nên kiếm trong Tu luyện → Kinh mạch: gợi ý mảnh kinh mạch đang bán nên mua (từng món, hoặc tổ hợp 2–3 món), chấm sức bằng hàm game. Gồm các sửa nút Bán nhanh của 6.0.2–6.0.3.
- **4.6.3-tm4-1315** (2026-12-09): Bế quan (dưỡng thương, lịch luyện đầy) không ăn vào hạn việc đang nhận và tông giao: tự rút ngắn, sát hạn thì không bế quan.
- **4.6.3-tm4-1330** (2026-12-09): Build mẫu chọn món theo tư chất (linh căn, thể chất): 2 tâm pháp, 3 chiêu, 1 hộ thân hợp màu ô kinh mạch và thể chất; công tắc "Build mẫu theo tư chất". Gồm cả bế quan theo hạn việc (tm4-1315).
- **4.6.3-tm4-1435** (2026-12-09): Build mẫu theo mục tiêu tu (Chiến đấu / Bế quan / Đột phá) và theo từng bộ kinh mạch. Món trong build có viền tím hồng 📌 (cả trên kệ Tàng Kinh Các / tiệm) và được tự khóa. Build tà tính ma niệm nạp / đốt của món.
- **4.6.3-tm4-1500** (2026-12-09): Sửa lỗi rà soát: giữ món build mọi bộ kinh mạch, không tự bỏ chạy giữa việc tông ma, không bán (nộp nhầm) ở Tàng Kinh Các.
- **4.6.3-tm4-1515** (2026-12-09): Sửa lỗi rà soát: giữ món build mọi bộ, không tự bỏ chạy việc tông ma, không nộp nhầm ở Tàng Kinh Các, trấn thủ/bế quan không vượt hạn việc và theo mốc game, tông giao không chọn lựa chọn tốn đồ, không gắn build có đồ ma ở tông chính.
- **4.6.3-tm4-1530** (2026-12-09): Sửa 7 lỗi rà soát (giữ món build mọi bộ, không tự bỏ chạy việc tông ma, không nộp nhầm ở Tàng Kinh Các, trấn thủ/bế quan theo hạn việc, tông giao không chọn lựa chọn tốn đồ, không gắn build có đồ ma ở tông chính); Tông giao được vượt độ khó mặc định tắt.
- **4.6.3-tm4-1545** (2026-12-09): Sửa 7 lỗi rà soát (giữ món build mọi bộ, không tự bỏ chạy việc tông ma, không nộp nhầm ở Tàng Kinh Các, trấn thủ/bế quan theo hạn việc, tông giao không chọn lựa chọn tốn đồ, không gắn build có đồ ma ở tông chính); Tông giao được vượt độ khó mặc định tắt; nút Đặt lại mọi cài đặt (Giao diện).
- **4.6.3-tm4-1600** (2026-12-09): Roll nhân vật: mục "Chọn nhanh theo đường tu" tự điền hệ linh căn và thể chất hợp với phái (tùy chọn kèm tông khởi đầu cùng phái). Gồm các sửa lỗi của tm4-1545.
- **4.6.3-tm4-1615** (2026-12-09): Rà soát lần 2: bế quan dưỡng thương ngắn hơn mốc game thì lấy mốc nhỏ nhất (nếu kịp hạn, đủ thọ); món mod khóa đã dùng/bán rồi mua lại vẫn tự khóa.
- **4.6.3-tm4-1630** (2026-12-09): Chọn nhanh theo đường tu: phái không có thể chất / hệ hợp riêng thì chọn loại mạnh chung (tu nhanh, bền) thay vì bỏ trống; hiện tỉ lệ gốc ra thể chất đã chọn.
- **4.6.3-tm4-1645** (2026-12-09): Sửa 2 lỗi báo từ iPhone: lỗi lúc nạp build mẫu (mauDung) và lỗi lặp ×38 khi mở Tự động > Luân hồi (giá xuất thân). Báo lỗi nay gửi cho Huy (issues trên repo).
- **4.6.3-tm4-1700** (2026-12-09): Lấy nốt từ bản gốc 4.10: Tìm mới (theo công dụng, Hợp tôi), Việc nên làm, Xếp hạng tu sĩ, trứng gọn + nút Ấp, chống kẹt Tự động, công tắc Hé lộ trên điện thoại.
- **5.0.0** (2026-12-09): Đổi sang số bản riêng: 5.0.0 (thay cho 4.6.3-tm4-1700). Nội dung giống tm4-1700.
- **5.0.1** (2026-12-09): Sửa "Chọn nhanh theo đường tu" không điền hệ / chọn sai thể chất khi máy còn giữ build mẫu cũ (thiếu dữ liệu tư chất): bỏ bản lưu cũ, tải lại từ repo, thiếu thì dùng bản nhúng.
- **5.0.3** (2026-12-09): Chọn nhanh đường tu luôn lấy tổ hợp tốt nhất, không giới hạn số lần thử (Thử tối đa 0 = không giới hạn); sắp lại mục Luân hồi: Chọn nhanh → Chạy roll → Yêu cầu chi tiết → Tỉ lệ & số lần thử → Kiếp mới → Nhật ký
- **6.0.0** (2026-12-09): 6.0.0: dựng lại trên bản gốc 4.11.0 của Mèo Lão Tổ (Tự xếp kinh mạch, bảng Bán, Bộ đồ, Xếp hạng mới của Mèo). Giữ 🏯 Tự Tông Vụ và 💊 Tự mua đan (mặc định tắt). Bỏ các phần riêng cũ (luân hồi nhanh, gợi ý mua, build mẫu, kinh mạch nâng cao, cơ duyên, đề xuất bán). Lần đầu chạy 6.0.0 sẽ xóa sạch cài đặt cũ của mod này (một lần).
- **6.0.1** (2026-12-09): 6.0.1: hiện lại mục 🏯 Tự Tông Vụ và 💊 Tự mua đan trong Tự động → Tự Săn (6.0.0 bị ẩn).
- **6.0.2** (2026-12-09): 6.0.2: sửa nút Bán nhanh (mod) ở Túi đồ bị nhân thành nhiều nút (khi bấm nút hoặc khi game vẽ lại túi).
- **6.0.3** (2026-12-09): Sửa khung Bán nhanh (mod) ở Túi đồ: biểu tượng phình to, nút lệch/đè nhau.
- **6.0.4** (2026-12-09): Khung Bán nhanh: 3 nút cùng cỡ, chữ căn, bỏ biểu tượng trống, mô tả không ngắt lạ.
- **6.1.1** (2026-12-09): Khung Bán nhanh (mod): 3 nút cùng cỡ, chữ căn, bỏ biểu tượng trống, mô tả không ngắt lạ.
- **7.0.0** (2026-12-10): 7.0.0: gốc Mèo 4.13.0 + Tự Tông Vụ, Tự cơ duyên, bảng đan, luân hồi (tu vi/năm, tông khởi đầu), đặt lại cài đặt, thống kê theo chế độ; lọc việc và chọn biến cố theo Hé lộ (tắt thì đi đường an toàn); nạp save không tự chạy tiếp; sửa Bán nhanh ở Tàng Kinh Các
- **7.1.0** (2026-12-10): 7.1.0: Kinh mạch nâng cao của Huy (tự xếp, bộ kinh mạch, khóa món, áp từng bước), Đề xuất nộp / bán và công tắc viền trong Túi đồ, Bán nhanh giữ món bộ / build và tắt sẵn ở kho tông môn, công tắc Dùng đồ ma đạo, công tắc chạy tiếp sau Chờ bạn, khung Bán nhanh giữ biểu tượng 🔒.
- **7.2.0** (2026-12-10): 7.2.0: ⚡ Chọn nhanh theo đường tu ở Luân hồi (điền hệ linh căn, thể chất, phẩm, tu vi/năm theo build mẫu), Tự mua đan chừa tiền cho build mục tiêu, bỏ chạy ném đồ giữ món bộ kinh mạch / build. Build mục tiêu, gợi ý mua, build mẫu đã có từ 7.1.
- **7.2.1** (2026-12-10): 7.2.1: Lập lại build mục tiêu lập ngay (không còn về Chưa lập), thanh cửa hàng ghi rõ món mạnh hơn nếu mua lẻ khi có build, Chọn nhanh báo rõ Thử tối đa = 0.
- **7.2.2** (2026-12-10): 7.2.2: Lập lại build mục tiêu tính ngay, không lập được thì giữ build cũ và báo lý do (trước bị xóa rồi kẹt Chưa lập khi không ở cửa hàng).
- **7.2.3** (2026-12-10): 7.2.3: Kinh mạch có dòng 🌱 Thuần thục (món đủ lực, đang lĩnh ngộ còn bao lâu, Viên mãn; chạm để xem từng món). Lập build ngoài cửa hàng tự thử từng món như trong tiệm, không còn báo khác nhau.
- **7.2.4** (2026-12-10): 7.2.4: hàm dò chỉ đọc __HTT_NEM (bỏ chạy ném đồ sẽ ném món nào, giữ món bộ / build); chữ báo thời gian lập build 5–12 giây.
- **7.2.5** (2026-12-10): 7.2.5: Kinh mạch có mục 🔒 Món đang khóa (vì sao mod giữ khóa: bộ đang dùng / bộ khác đã lưu / build / build mẫu); bỏ chạy ném đồ thì đan chữa thương, đan đột phá, vật theo kiếp ném sau cùng; hàm dò __HTT_NEM.
- **7.2.6** (2026-12-10): 7.2.6: nạp save cũ không còn làm mod bỏ khóa món bộ / build (tự khóa lại); hàm dò chỉ đọc __HTT_DAN cho Tự mua đan.

### tu_luu_save

- **0.1.1** (2026-12-08): Thêm kiểm bản mới từ GitHub (tắt được trong màn Mods). Tính năng giữ nguyên 0.1.0.
- **0.1.2** (2026-12-09): Khôi phục không còn tự lưu bản hiện tại trước khi nạp (muốn giữ thì bấm Lưu ngay).
- **0.1.4** (2026-12-09): Bản ghim lên đầu danh sách; mỗi bản lưu ghi thêm cảnh giới nhân vật (bản cũ tự điền).
- **0.1.3** (2026-12-09): Thêm nút 📌 Ghim: bản ghim không bị xóa khi xoay vòng và không tính vào số bản giữ.
- **0.1.5** (2026-12-10): Sửa nút Lưu ngay: không bỏ qua im lặng, không khóa nút theo lúc mở bảng, không kẹt khi IndexedDB treo; ghi kết quả ngay dưới nút.
- **0.1.6** (2026-12-10): Sửa nút Lưu ngay bị bảng giữa của game (bảng địa điểm) che ở cửa sổ hẹp; kết quả lưu hiện ngay dưới nút; không kẹt khi IndexedDB treo.
- **0.1.7** (2026-12-10): Thêm Check point: Đặt check point để lưu điểm quay lại, Về check point để nạp lại điểm mới nhất của kiếp.
- **0.2.1** (2026-12-11): Thêm nút chơi lại nhanh với seed hiện tại.
- **0.2.2** (2026-12-16): Khôi phục / Về check point xong thì tự đóng bảng Tự Lưu Save. Lỗi hoặc bấm hủy thì bảng giữ nguyên.

### chinh_boss_di_bao

- **0.2.0** (2026-12-17): 0.2.0: bảng tự biết bạn đứng ở đâu, boss ở chỗ này lên đầu, boss khác thu gọn.
- **0.2.1** (2026-12-18): Kiểm trên game 0.3.3: chữ ký `taoBenDich` khớp. Thêm dấu mã nguồn (`expect`) để game lên bản mà hàm đổi thì tự bỏ phần thay (xem mục 6.4).

### dieu_chinh_thu_hoach

- **0.3.2** (2026-12-08): Thêm kiểm bản mới từ GitHub (tắt được trong màn Mods). Tính năng giữ nguyên 0.3.1.
- **0.3.3** (2026-12-18): Hợp game 0.3.3. Game báo "đã sửa drawLoot, drawJackpot, tableDropChances": đối chiếu mã 0.3.2 với 0.3.3 thì chữ ký ba hàm không đổi (ctx, bảng, mốc địch, ngân sách / muc, scale, tally, khóa rng), game chỉ thêm dòng rơi phẩm hiếm (`pham_hiem`) và hệ số rơi yêu tài (`withBeastPartChance`), nên không cần đổi cách nhân. Thêm `expect` cho cả 8 hàm; `game_version` 0.3.3. Kiểm trong game 0.3.3 (trình duyệt ẩn, không phải máy Huy): bản 0.3.2 hiện ⚠, bản 0.3.3 hết ⚠, 8/8 hàm nối; ×3 rơi đồ thì số món rút 82 → 224, rơi hiếm 1 → 9, bảng tỉ lệ 0,51 → 0,88.

### ma_tu_chi_nam

- **0.9.1** (2026-12-08): Thêm kiểm bản mới từ GitHub (tắt được trong màn Mods). Tính năng giữ nguyên 0.9.0.

## Phụ lục B. Commit trên main tới 8.11.0

| Commit | Thời gian | Nội dung |
|---|---|---|
| `918d235` | 09/12 01:01 | Đưa 4 mod lên repo, thêm kiểm bản mới từ GitHub |
| `f15172e` | 09/12 02:10 | Hỗ Trợ Tân Thủ tm3-2215: thu gọn phần Build ở cửa hàng (#1) |
| `2ed3cbb` | 09/12 09:28 | Tự Lưu Save 0.1.2: Khôi phục không tự lưu bản hiện tại (#2) |
| `e8b121d` | 09/12 09:40 | Hỗ Trợ Tân Thủ tm4-0945: tùy chọn bám sát build mẫu (#3) |
| `648d1d9` | 09/12 09:55 | Hỗ Trợ Tân Thủ tm4-1015: build mẫu bỏ món chưa đủ cảnh giới và món của tông khác (#4) |
| `591f74c` | 09/12 09:59 | Hỗ Trợ Tân Thủ tm4-1030: build mẫu tải từ repo (data/build-mau.json) (#5) |
| `7f0f879` | 09/12 10:10 | Hỗ Trợ Tân Thủ tm4-1130: hướng tu riêng từng bộ kinh mạch, tự khóa món trong bộ, sửa Luôn tránh nghịch (#6) |
| `6a27436` | 09/12 10:17 | Hỗ Trợ Tân Thủ tm4-1145: Tự xếp lặp tới khi không còn cách tốt hơn (#7) |
| `4a345fc` | 09/12 10:31 | Hỗ Trợ Tân Thủ tm4-1200: sắp xếp lại giao diện Kinh mạch và Túi đồ (#8) |
| `7e35270` | 09/12 10:40 | Hỗ Trợ Tân Thủ tm4-1215: nhận biết bộ kinh mạch đã mở, chọn hướng cho từng bộ (#9) |
| `8141228` | 09/12 11:03 | Hỗ Trợ Tân Thủ tm4-1230: bảng chỉ số cả 3 bộ kinh mạch (#10) |
| `2277f31` | 09/12 11:53 | Hỗ Trợ Tân Thủ tm4-1245: ưu tiên đủ mọi loại việc tông giao (#11) |
| `fdcda04` | 09/12 11:59 | Hỗ Trợ Tân Thủ: bán ở tiệm bằng nút Bán nhanh của game, sửa lỗi Bản mệnh (lấy từ bản gốc 4.9/4.10) |
| `9ae1190` | 09/12 12:00 | Hỗ Trợ Tân Thủ: Tự săn bế quan dưỡng thương, lịch luyện đầy, cất đồ chờ cất, ghé tiệm bán, bãi hồi lượt theo game, tránh thú hiền (lấy từ bản gốc 4.6.4–4.9) |
| `4199e63` | 09/12 12:01 | Hỗ Trợ Tân Thủ tm4-1300: dự kiến trận, ẩn tin tuyển đồ khi có tông, chọn xuất thân (lấy từ bản gốc 4.9/4.10); ra bản |
| `ed1fbdd` | 09/12 12:08 | Merge pull request #12 from JimmyHuy-Network/claude/project-thread-svnpla |
| `743f8aa` | 09/12 13:31 | Hỗ Trợ Tân Thủ 6.1.0: thêm 🛒 Món nên kiếm trong Tu luyện → Kinh mạch |
| `9c89534` | 09/12 13:36 | Hỗ Trợ Tân Thủ 6.1.0: lấy bản sửa 6.0.2 về, thêm tùy chọn thử nhiều món |
| `1cea6ac` | 09/12 13:40 | Hỗ Trợ Tân Thủ 6.1.0: lấy main (6.0.2 sửa nút Bán nhanh) về |
| `cd2aebd` | 09/12 13:51 | Hỗ Trợ Tân Thủ 6.1.0: lấy main (6.0.3 khung Bán nhanh) về |
| `cf31662` | 09/12 14:12 | Hỗ Trợ Tân Thủ tm4-1315: bế quan không ăn vào hạn việc đang nhận / tông giao |
| `0349f0b` | 09/12 14:24 | Merge pull request #14 from JimmyHuy-Network/claude/project-thread-svnpla |
| `7d3a8d8` | 09/12 14:25 | Hỗ Trợ Tân Thủ tm4-1330: build mẫu theo tư chất (linh căn, thể chất) (#13) |
| `541feb3` | 09/12 14:53 | Hỗ Trợ Tân Thủ tm4-1435: build mẫu theo mục tiêu tu + theo bộ, viền/khóa món build, build tà tính ma niệm (#15) |
| `4f0b1ba` | 09/12 15:00 | Hỗ Trợ Tân Thủ tm4-1500: sửa 3 lỗi rà soát (giữ món build mọi bộ, không tự bỏ chạy việc tông ma, không nộp nhầm ở Tàng Kinh Các) |
| `0d83bfb` | 09/12 15:02 | Hỗ Trợ Tân Thủ tm4-1515: sửa lỗi rà soát 4–7 (trấn thủ/bế quan theo hạn + mốc game, tông giao không chọn lựa chọn tốn đồ, không gắn build có đồ ma ở tông chính) |
| `41c7b6a` | 09/12 15:06 | Hỗ Trợ Tân Thủ tm4-1530: Tông giao được vượt độ khó mặc định tắt (Huy) |
| `09bf964` | 09/12 15:07 | Hỗ Trợ Tân Thủ tm4-1545: nút Đặt lại mọi cài đặt mod (giữ build, giá đã thấy, món đã khóa) |
| `6e3485e` | 09/12 15:08 | Merge pull request #17 from JimmyHuy-Network/claude/project-thread-euv9w2 |
| `1cb05f4` | 09/12 15:09 | Hỗ Trợ Tân Thủ tm4-1600: roll chọn nhanh tiêu chí theo đường tu (#16) |
| `3a2845b` | 09/12 15:10 | Hỗ Trợ Tân Thủ tm4-1615: rà soát lần 2 (bế quan dưỡng thương theo mốc nhỏ nhất, món mua lại vẫn tự khóa) |
| `3469576` | 09/12 15:22 | Merge pull request #18 from JimmyHuy-Network/claude/project-thread-euv9w2 |
| `bbee281` | 09/12 15:22 | Tự Lưu Save 0.1.3: ghim bản save (#19) |
| `e9777c1` | 09/12 15:29 | Tự Lưu Save 0.1.4: bản ghim lên đầu, thêm cảnh giới (#20) |
| `fa316b0` | 09/12 15:38 | Hỗ Trợ Tân Thủ tm4-1630: chọn nhanh đường tu không bỏ trống (#21) |
| `eccb9d2` | 09/12 15:44 | Hỗ Trợ Tân Thủ tm4-1645: sửa lỗi nạp build mẫu và lỗi mở mục Luân hồi |
| `57699b4` | 09/12 15:48 | Hỗ Trợ Tân Thủ tm4-1645: sửa lỗi nạp build mẫu, lỗi mở Luân hồi; báo lỗi trỏ về Huy (#22) |
| `e4ae3b9` | 09/12 15:48 | Hỗ Trợ Tân Thủ: watchdog chống kẹt Tự động, Xếp hạng tu sĩ (lấy từ bản gốc 4.9/4.10) |
| `dd2f3c6` | 09/12 15:51 | Hỗ Trợ Tân Thủ: Tìm mới, Việc nên làm, gọn trứng + nút Ấp, Hé lộ gọn hơn, công tắc Hé lộ trên điện thoại (lấy từ bản gốc 4.7–4.10, bỏ khóa mật khẩu / gói zip) |
| `ea2454d` | 09/12 15:51 | Merge main (tm4-1645) vào nhánh |
| `04f8d2a` | 09/12 15:52 | Hỗ Trợ Tân Thủ tm4-1700: ra bản |
| `0c4cccd` | 09/12 15:52 | Merge pull request #23 from JimmyHuy-Network/claude/project-thread-svnpla |
| `380cb07` | 09/12 15:56 | Hỗ Trợ Tân Thủ 5.0.0: đổi sang số bản riêng của Huy (thay 4.6.3-tm4-1700) |
| `d427f62` | 09/12 15:57 | Merge pull request #24 from JimmyHuy-Network/claude/project-thread-svnpla |
| `53466e5` | 09/12 16:07 | Hỗ Trợ Tân Thủ 5.0.1: sửa chọn nhanh đường tu khi máy giữ build mẫu cũ (#25) |
| `ee8973a` | 09/12 16:18 | Hỗ Trợ Tân Thủ 5.0.3: chọn nhanh tổ hợp tốt nhất, không giới hạn lần thử, sắp lại mục Luân hồi (#26) |
| `15e48e9` | 09/12 19:20 | Hỗ Trợ Tân Thủ 6.0.0: dựng lại trên bản gốc 4.11.0 của Mèo Lão Tổ |
| `45108aa` | 09/12 19:44 | Hỗ Trợ Tân Thủ 6.0.0: xóa sạch cài đặt cũ của mod một lần khi lên 6.x |
| `28abd35` | 09/12 19:47 | Merge pull request #27 from JimmyHuy-Network/claude/project-thread-ncg5pr |
| `2a7a6f6` | 09/12 20:19 | Hỗ Trợ Tân Thủ 6.0.1: hiện mục Tự Tông Vụ và Tự mua đan trong Tự động → Tự Săn |
| `06686ea` | 09/12 20:19 | Merge pull request #28 from JimmyHuy-Network/claude/htt-601-1796822304 |
| `5722bb9` | 09/12 20:29 | Hỗ Trợ Tân Thủ 6.0.2: nút Bán nhanh (mod) ở Túi đồ không bị nhân lên |
| `9d8c66d` | 09/12 20:34 | 6.0.2: nút Bán nhanh không nhân lên khi bấm (khung xác nhận chen giữa nút và túi) |
| `bbf047b` | 09/12 20:38 | Merge pull request #29 from JimmyHuy-Network/claude/htt-602-1796822911 |
| `2ce9553` | 09/12 20:48 | Hỗ Trợ Tân Thủ 6.0.3: khung Bán nhanh (mod) — cỡ biểu tượng, nút không đè nhau |
| `774d82e` | 09/12 20:51 | Merge pull request #31 from JimmyHuy-Network/claude/htt-603-ban-ui |
| `0855143` | 09/12 20:51 | Hỗ Trợ Tân Thủ 6.0.4: khung Bán nhanh — nút cùng cỡ, chữ căn, mô tả không ngắt lạ |
| `500a5c5` | 09/12 20:52 | 6.0.4: dựng lại đúng bản (main.js 6.0.4) |
| `7650032` | 09/12 20:52 | Merge pull request #30 from JimmyHuy-Network/claude/htt-610-mon-nen-kiem |
| `020eca6` | 09/12 20:52 | 6.0.4: bỏ biểu tượng trỏ tới symbol không có trong trang |
| `db36659` | 10/12 00:11 | Gộp main (6.1.0) + sửa khung Bán nhanh → 6.1.1 |
| `1ac5759` | 10/12 00:14 | Hỗ Trợ Tân Thủ 7.0.0 (đang làm): lên gốc Mèo 4.13.0 |
| `dc3ee37` | 10/12 00:17 | 7.0.0: port Tự Cơ Duyên và Luân hồi nâng cao (tu vi/năm tối thiểu, tông khởi đầu) từ 5.0.3 |
| `c277a87` | 10/12 00:19 | 7.0.0: port nút Đặt lại mọi cài đặt và thống kê riêng từng chế độ từ 5.0.3 |
| `9f31ab4` | 10/12 00:19 | Merge pull request #32 from JimmyHuy-Network/claude/htt-604-ban-ui |
| `79f6ff4` | 10/12 00:20 | 7.0.0: port bảng đan, viền 💊 ở tiệm, báo hết đan, dùng đan trong trận từ 5.0.3 |
| `ce3269a` | 10/12 00:21 | Hỗ Trợ Tân Thủ 7.0.0: nút Bán nhanh không chạy ở Tàng Kinh Các; đóng zip, ghi versions.json |
| `ebb33b9` | 10/12 00:27 | 7.0.0: nhãn lượt theo chế độ; nhật ký ghi rõ các lựa chọn khi Tông vụ / Cơ duyên dừng hỏi |
| `e1f5a5e` | 10/12 00:28 | 7.0.0: Tông vụ / Cơ duyên tự chọn lựa chọn an toàn khi gặp lựa chọn chưa rõ (Huy cho phép), ghi lý do vào nhật ký |
| `28a62dc` | 10/12 00:31 | HTT 7.0.0: tự chọn an toàn cho phép rút lui ở tông vụ, bỏ việc đã rút, tông giao không có lựa chọn đếm thì chờ năm sau |
| `96ff911` | 10/12 00:38 | HTT 7.0.0: việc đã rút lui bỏ bằng game.boViec, nhớ bền qua các lượt Chạy; bảng Điện nhiệm vụ không kẹt vì việc đã bỏ qua |
| `b14bb48` | 10/12 00:47 | HTT 7.0.0: lọc việc theo trận thật (cả quân kèm, mọi chặng) trước khi nhận; địch tháo chạy không phải thua; biến cố tự chọn lối an toàn |
| `ee26cff` | 10/12 00:49 | HTT 7.0.0: lọc việc và tự chọn dựa trên Hé lộ; Hé lộ tắt thì chỉ theo nhãn game và lối rút sạch |
| `0907179` | 10/12 00:55 | HTT 7.0.0: lọc việc xét mọi nhánh, chặng nối tiếp; địch tháo chạy = việc không xong; ngoại vụ theo màu cho phép; __HTT_LOC dò lọc việc |
| `39e4b2d` | 10/12 05:12 | HTT 7.0.0: gieo biến việc bằng resolveVars trước khi dựng trận, lùi về nhãn game khi Hé lộ không dựng được; nạp save thì mod dừng, không tự chạy tiếp |
| `5ec8951` | 10/12 08:17 | HTT 7.0.0: ghi bước hỏng khi dựng trận Hé lộ (__HTT_LOC loiDungTran) |
| `e99d3d2` | 10/12 08:20 | HTT 7.0.0: dự đoán trận Hé lộ dùng autoCombat.tocChien (hàm duKienTran gọi), không phải moPhongTran |
| `3d7d44f` | 10/12 08:24 | Merge remote-tracking branch 'origin/main' into claude/project-thread-pjx7s9 |
| `9476011` | 10/12 08:25 | Merge pull request #33 from JimmyHuy-Network/claude/project-thread-pjx7s9 |
| `0ea6d47` | 10/12 08:31 | Hộ đạo 7.1.0: kinh mạch nâng cao + Đề xuất nộp / bán (port 5.0.3) |
| `cd3fca4` | 10/12 08:33 | Hộ đạo 7.1.0: sửa 3 lỗi thread test báo |
| `10ff566` | 10/12 08:40 | Merge pull request #34 from JimmyHuy-Network/claude/project-thread-pjx7s9 |
| `f89b8bd` | 10/12 08:44 | Hộ đạo 7.2.0: Chọn nhanh luân hồi, đan chừa tiền build, bỏ chạy giữ món bộ / build (port 5.0.3) |
| `b4f84e6` | 10/12 08:50 | Merge pull request #35 from JimmyHuy-Network/claude/project-thread-pjx7s9 |
| `3dc5d2e` | 10/12 08:51 | Hộ đạo 7.2.1: sửa 3 góp ý test 7.2.0 |
| `cf843e8` | 10/12 08:56 | Hộ đạo 7.2.2: Lập lại build tính ngay, giữ build cũ khi không lập được |
| `8784f9d` | 10/12 09:00 | Merge pull request #36 from JimmyHuy-Network/claude/project-thread-pjx7s9 |
| `2594573` | 10/12 09:00 | Hộ đạo 7.2.3: dòng Thuần thục ở Kinh mạch, build ngoài tiệm thử từng món |
| `e8469d3` | 10/12 10:13 | Merge pull request #37 from JimmyHuy-Network/claude/project-thread-pjx7s9 |
| `3be90f0` | 10/12 10:13 | Hộ đạo: chữ toast Lập lại build ghi đúng thời gian (5–12 giây) |
| `c7a4bc8` | 10/12 10:56 | Hộ đạo 7.2.4: hàm dò chỉ đọc __HTT_NEM cho luật ném đồ khi bỏ chạy |
| `2a82704` | 10/12 11:07 | Hộ đạo 7.2.5 (đang làm): ném đồ cần giữ sau cùng, mục 🔒 Món đang khóa ở Kinh mạch |
| `376830f` | 10/12 11:08 | Hộ đạo 7.2.5: phát hành zip |
| `96a3cae` | 10/12 11:10 | Merge pull request #38 from JimmyHuy-Network/claude/project-thread-pjx7s9 |
| `2acdca5` | 10/12 11:11 | Hộ đạo 7.2.6: khóa lại món bộ / build sau khi nạp save cũ; hàm dò __HTT_DAN |
| `acf1804` | 10/12 11:13 | Tự Lưu Save 0.1.5: sửa nút Lưu ngay |
| `c0334c0` | 10/12 11:18 | Merge pull request #40 from JimmyHuy-Network/claude/project-thread-pjx7s9 |
| `a507747` | 10/12 15:14 | Tự Lưu Save 0.1.6: nâng khung bảng lên trên bảng giữa của game (z 10) |
| `e8af08f` | 10/12 15:14 | Merge remote-tracking branch 'origin/main' into claude/project-thread-6fx79t |
| `5616b54` | 10/12 16:36 | feat: tách build mod Hỗ Trợ Tân Thủ 8.0 |
| `4668c4d` | 10/12 16:52 | feat: thêm combo chung từ workbook bộ đồ |
| `0cdb6be` | 10/12 16:56 | docs: phân biệt rõ hai nhánh mod 7.x và 8.x |
| `7e0766b` | 10/12 16:57 | fix: giữ dữ liệu build cũ cho mod 7.x |
| `40056ee` | 10/12 17:14 | refactor: tách hoàn toàn quy trình mod 7.x và 8.x |
| `bad3280` | 10/12 17:28 | feat: thêm gợi ý vật phẩm đấu giá vào build V8 |
| `bc6d57f` | 10/12 17:40 | release: nâng Hỗ Trợ Tân Thủ V8 lên 8.0.1 |
| `c82ac57` | 10/12 17:40 | release: nâng Hỗ Trợ Tân Thủ V8 lên 8.1.0 |
| `44fb22a` | 10/12 18:20 | feat(v8): add relics to build combos |
| `86a9eeb` | 10/12 19:08 | Tự Lưu Save 0.1.7: nút Đặt check point / Về check point |
| `1e49f3f` | 10/12 21:21 | Merge pull request #41 from JimmyHuy-Network/claude/project-thread-r5p5ar |
| `8697b71` | 10/12 21:25 | Merge pull request #39 from JimmyHuy-Network/claude/project-thread-6fx79t |
| `3d61362` | 11/12 00:17 | Merge pull request #42 from JimmyHuy-Network/feat/htt-build-v8-separate-id |
| `59acc7b` | 11/12 00:38 | Merge pull request #43 from JimmyHuy-Network/feat/htt-build-v8-separate-id |
| `13e5a81` | 11/12 00:41 | Merge pull request #44 from JimmyHuy-Network/feat/htt-build-v8-separate-id |
| `4febeb3` | 11/12 07:58 | Merge remote-tracking branch 'origin/feat/htt-build-v8-separate-id' into feat/htt-build-v8-separate-id |
| `a0439b0` | 11/12 08:00 | Merge pull request #45 from JimmyHuy-Network/feat/htt-build-v8-separate-id |
| `595e540` | 11/12 08:31 | Fix Hỗ Trợ Tân Thủ V8 8.1.1 build data |
| `c1799e7` | 11/12 08:33 | Merge pull request #46 from JimmyHuy-Network/fix/htt-v8-8.1.1-build-data |
| `20a33e4` | 11/12 10:37 | Fix auto pinning of owned build items |
| `7fa6ae0` | 11/12 10:42 | Keep target items through optimizer swaps |
| `611d73e` | 11/12 10:44 | Clarify target build auto arrange status |
| `d933b21` | 11/12 10:49 | Disable target fallback when pinning is off |
| `8d20e34` | 11/12 11:10 | Audit build tracking and auto sort options |
| `c9b10a2` | 11/12 11:12 | Document V8 issues and validation status |
| `be29492` | 11/12 11:17 | Merge pull request #47 from JimmyHuy-Network/fix/htt-v8-8.1.1-build-data |
| `dbae27a` | 11/12 11:25 | Hỗ Trợ Tân Thủ V8 8.1.12: sửa build mẫu cảnh giới cuối |
| `f51680d` | 11/12 11:33 | V8: ngăn xung đột auto và khóa mồ côi khi reset |
| `9b40da5` | 11/12 11:35 | V8: xóa cờ Chờ bạn khi bắt đầu tự động |
| `a25b840` | 11/12 11:36 | Docs: note auto conflict detector limits |
| `8c7f4ae` | 11/12 11:41 | Merge pull request #48 from JimmyHuy-Network/audit/v8-all-features |
| `329e3b2` | 11/12 11:56 | Tự Lưu Save 0.2.1: thêm mã kiếp và chơi lại seed |
| `f2e2126` | 11/12 11:59 | Merge pull request #49 from JimmyHuy-Network/feat/tu-luu-save-ma-kiep |
| `4d24461` | 16/12 13:40 | Hỗ Trợ Tân Thủ V8 8.2.0: port các sửa khóa / đan / lý do khóa của 7.2.7–7.2.10 (#50) |
| `34029bd` | 16/12 15:55 | Hỗ Trợ Tân Thủ V8 8.3.3: Hé lộ khớp thực tế + tự chọn theo tỉ lệ thành (#51) |
| `a68bf4c` | 16/12 16:51 | Hỗ Trợ Tân Thủ V8 8.3.4: tự chọn theo ngưỡng thành, bại nhẹ vẫn chọn, giữ chốt bại nặng (#52) |
| `e12796f` | 16/12 17:51 | V8 8.3.5: sửa chồng chéo tính năng (#53) |
| `c6517ca` | 16/12 21:59 | Hỗ Trợ Tân Thủ V8 8.4.0: nút bán trong Luôn giữ, Hộp tin cập nhật nhanh (#55) |
| `bf537ed` | 16/12 22:13 | Hướng dẫn lấy 34 Dị bảo (game 0.3.3) (#54) |
| `eb8dfb7` | 16/12 22:17 | Hỗ Trợ Tân Thủ V8 8.5.0: 🧭 Hướng tu — gợi ý hướng tu, tông môn, vị trí hợp tư chất (#56) |
| `2aea263` | 16/12 22:38 | Hỗ Trợ Tân Thủ V8 8.6.0: tab Dị bảo có Cách lấy đọc từ dữ liệu game (#58) |
| `3b0e8e2` | 16/12 22:41 | Tự Lưu Save 0.2.2: khôi phục xong thì tự đóng bảng (#57) |
| `3043e28` | 17/12 08:21 | Chỉnh Boss Dị Bảo 0.2.0: mod mới chỉnh khí huyết và sát thương boss dị bảo, bảng tự theo vị trí (#59) |
| `5c40400` | 17/12 08:47 | Hỗ Trợ Tân Thủ V8 8.7.0: Hé lộ thêm mức 🔮 Biết trước kết quả may rủi (#60) |
| `df774ed` | 17/12 09:44 | Hỗ Trợ Tân Thủ V8 8.7.1: dòng Hé lộ không còn cắt mất 🔮 Biết trước (#61) |
| `a2a9768` | 17/12 10:36 | Hỗ Trợ Tân Thủ V8 8.8.0: tab Chép tình trạng nhân vật (#62) |
| `36a98cf` | 17/12 10:37 | Hỗ Trợ Tân Thủ V8 8.9.0: build mục tiêu tìm món ở mọi nơi đã khám phá, đấu giá dự phòng, bảo khố tông của nhân vật (#63) |
| `7672fbb` | 17/12 10:53 | Hỗ Trợ Tân Thủ V8 8.9.1: lý do không lập được build nói rõ nguồn đã xét (#64) |
| `b9f49d6` | 17/12 13:20 | Hỗ Trợ Tân Thủ V8 8.9.2: nguồn món theo cách Mèo 4.32 (#65) |
| `5c4577d` | 17/12 13:22 | Hỗ Trợ Tân Thủ V8 8.9.3: sửa hiển thị tab Chép tình trạng (#68) |
| `dae623b` | 17/12 13:37 | Hỗ Trợ Tân Thủ V8 8.10.0: ⚡ Dò nhanh ở Luân hồi (#66) |
| `86b4f4e` | 17/12 14:07 | Hỗ Trợ Tân Thủ V8 8.11.0: Tự Săn thêm săn món, né trùm, bị đuổi về tông / động phủ (#67) |
