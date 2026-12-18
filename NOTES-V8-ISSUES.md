# V8 — Nhật ký issue và kiểm tra

Cập nhật: 2026-12-18  
Phạm vi: mod **Hỗ Trợ Tân Thủ V8**, bản 8.12.1 trên `main`.

## Tình trạng ở 8.12.0

Đã kiểm lại ngày 2026-12-17: `node --check` đạt cho cả 6 mod, `phat_hanh.py --kiem` trả `OK`, dựng lại V8 (160 vá, 23 tệp thêm) ra đúng từng byte. Chưa có kiểm thử tự động cho hành vi trong game.

### Đang mở

| # | Vấn đề | Tình trạng |
|---|---|---|
| A | Khung cứu hộ 🐱!: "Về bản trước" đọc kho `htt-cap-nhat`, còn bộ cập nhật lưu bản cũ ở kho `vkcn`; tự quay về khi khởi động lỗi không kích hoạt vì không ghi cờ `capnhat`; "Cập nhật bản mới" luôn báo lỗi vì `CN_URL` rỗng | Xác định bằng đọc mã, chưa sửa. Tạm dùng `__VKCN.quayVe('ho_tro_tan_thu_tm_v8')` hoặc cài lại zip |
| B | Build mục tiêu không xét giá ở bước chọn build, chỉ xét ở thứ tự mua; có thể ra build vượt túi tiền | Giới hạn thiết kế, chưa quyết |
| C | Điểm build tính khi đủ lực, món mới gắn chỉ có 50% lực nên ban đầu có thể yếu hơn | Chủ ý, cần hiện rõ hơn |
| D | Các ca chờ xác nhận trong game: issue 1–5 bên dưới, "Giáp mặt" ra 0 thắng, "+0 tu vi" khi game ghi "+5" | Cần save và nhật ký |

### 8.12.1: kiểm trên game 0.3.3

Không đổi tính năng. Chạy V8 trong game 0.3.3 (trình duyệt ẩn trên cloud, không phải máy Huy): nạp không lỗi, không cảnh báo ở Mods, ⚡ Dò nhanh 30/30 khớp, 🧬 vân tay 80/80 hàm còn, 📋 Chép tình trạng chạy. 14 hàm game V8 dùng có đổi mã giữa 0.3.2 và 0.3.3 nhưng tham số vẫn khớp cách gọi (danh sách và kết quả: TONG-HOP mục 6.4). Chưa kiểm các tính năng cần kiếp chơi dài.

### 8.12.0: đã kiểm và còn chờ xác nhận

Gộp #69, #70 và #72 vào một bản. Đã kiểm: mod cài và nạp được trong game 0.3.3 (bản web, màn đầu); 14 ca giả lập phần tới nơi và 7 ca phần vân tay đều đạt. Khi gộp đã sửa: báo sai hết hàng ở Tàng Kinh Các / bảo khố hoặc khi game thiếu hàm (nay báo "chưa kiểm được kệ"); báo oan mọi hàm đã đổi nếu ghi mốc lúc lõi game chưa nạp.

Chưa thử trong một kiếp chơi thật:

- [ ] Bấm 📍 ở một nguồn, đi tới nơi: toast ✅ kèm giá thật, hoặc ⚠ và build lập lại. Đủ ba loại: tiệm, đấu giá, bảo khố.
- [ ] Thẻ 🧬 ở Thêm → Cài đặt hiện đúng, giữ nguyên sau khi tải lại trang.
- [ ] Chạy được trên iPhone.

Tắt phần kiểm lúc tới nơi: `CFG.kmKiemToiNoi = false`.

### Thay đổi từ 8.3 đến 8.12

| Bản | Nội dung |
|---|---|
| 8.3.3 – 8.3.5 | Hé lộ khớp số thật; tự chọn theo ngưỡng thành; sửa chồng chéo tính năng |
| 8.4.0 | Nút bán trong 🔒 Luôn giữ; Hộp tin quét ngay, tự xóa tin hết đúng |
| 8.5.0 | 🧭 Hướng tu |
| 8.6.0 | Dị bảo: Cách lấy đọc từ dữ liệu game |
| 8.7.0 – 8.7.1 | 🔮 Biết trước (mặc định tắt); sửa dòng bị cắt |
| 8.8.0, 8.9.3 | 📋 Chép tình trạng; sửa hiển thị |
| 8.9.0 – 8.9.2 | Nguồn món cho build mục tiêu: nơi đã khám phá, bảo khố tông, đấu giá, giá và khóa thật, kệ các năm tới |
| 8.10.0 | ⚡ Dò nhanh ở Luân hồi |
| 8.11.0 | Tự Săn: săn món, né trùm, bị đuổi về tông / động phủ; tự F5 thì dừng |
| 8.12.0 | 📍 Đi tới nguồn món: kiểm lại lúc tới nơi; 🧬 vân tay hàm game; sửa mô tả mod |
| 8.12.1 | Kiểm trên game 0.3.3, khai `game_version` 0.3.3, không đổi tính năng |

Các mục từ đây trở xuống là nhật ký của 8.1.x và 8.2.0, giữ nguyên để tra cứu.

File này ghi lại các lỗi người dùng đã báo trong phiên làm việc và các phát hiện khi rà toàn bộ tùy chọn Kinh Mạch. Trạng thái “đã sửa” nghĩa là đã sửa mã và qua kiểm tra tĩnh; chưa đồng nghĩa đã xác nhận trong game.

## Issue đã báo

| # | Báo cáo | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Bản 8.1.0 gặp lỗi biến khi chạy. | PR #47 đã merge; cần xác nhận runtime | Các sửa tiếp theo và artifact 8.1.11 đã vào `main`. Chưa có log lỗi hoặc bước tái hiện đủ để khẳng định chính xác dòng gây lỗi ban đầu. |
| 2 | Đã bật bám build nhưng bấm vào build vẫn còn món nằm trong túi. | Đã sửa một phần logic; ca trong ảnh chưa xác minh | Tách rõ build mẫu, build mục tiêu và tự xếp. Tự xếp tự động có thể ghim các món thuộc build mục tiêu mà người chơi đang có; món chưa sở hữu, không đặt hợp lệ theo hình ô, không thông hoặc bị giới hạn bởi luật game có thể vẫn ở túi. Chưa có save/inventory và log của đúng ca ảnh để xác định món cụ thể vì sao chưa gắn. |
| 3 | Sau khi bật auto trigger xếp, bố cục Kinh Mạch trông sai/không như mong muốn (ảnh 10:22). | Chưa xác minh runtime; kiểm tra mã đã thực hiện | Bộ giải dùng vị trí hợp lệ của game, chấm toàn bộ cách xếp theo mục tiêu và có thể tháo/thay nhiều mảnh. PR #47 sửa việc giữ món build trong các lượt thay thế, nhưng chưa tái hiện được ảnh bằng save để xác nhận kết quả trong game. |
| 4 | Tắt các tùy chọn bám nhưng auto vẫn không chọn món người chơi cho là mạnh nhất. | Đã sửa fallback và ngưỡng; còn giới hạn tìm kiếm | Khi tắt ghim mục tiêu, đường tự xếp không còn tự chuyển về build mục tiêu như fallback. Khi tắt cả bám mẫu, solver chấm theo mục tiêu đã chọn và sức thật của tổ hợp đồ hợp lệ. “Mạnh nhất” là điểm của cả bố cục, không phải phẩm cấp cao nhất của từng món riêng lẻ. Solver có giới hạn thời gian/ứng viên nên vẫn có thể bỏ lỡ phương án tốt hơn. Các sửa này đã vào PR #47. |
| 5 | Màn hình hiện `Chuẩn bị · undefined (chưa gắn được tới khi lên cảnh giới)`. | Đã sửa trong 8.1.12; cần xác nhận runtime | Build mẫu đã lặp cảnh giới hiện tại và cảnh giới kế tiếp vô điều kiện. Ở cảnh giới cuối, chỉ số cấp kế tiếp không có trong `MAU_GD` (1–5), nên tiêu đề thành `undefined`. Cả bước lập dữ liệu lẫn bước vẽ giờ chỉ xét cấp có tên hợp lệ. |

## Rà soát toàn bộ tính năng V8

Đã rà các phần thêm và điểm móc vào lõi: Tự săn / Tự Tông Vụ / Tự Cơ Duyên, mua và gợi ý đan, Kinh Mạch và build mẫu, Túi đồ / bán-nộp / mô phỏng ném đồ, Luân Hồi / chọn nhanh, đặt lại cấu hình, thống kê và bảo vệ khi nạp save. Kiểm tra mã cho thấy các thao tác mua/bán/nộp có công tắc hoặc xác nhận ở UI; `__HTT_NEM` và `__HTT_DAN` là hàm dò chỉ đọc. Chưa chạy gameplay nên đây không phải xác nhận tất cả hành vi runtime.

Phát hiện có thể tái hiện bằng mã trong vòng rà soát này: cảnh giới cuối tạo nhãn cấp kế tiếp không tồn tại (`Chuẩn bị · undefined`). Đã chặn cấp ngoài bảng ở khâu tính và hiển thị build mẫu. Ngoài ra, `README.md` và `PHAT-HANH.md` ghi sai phiên bản hiện hành là 8.1.0; đã cập nhật thành 8.1.13.

Không phát hiện thêm lỗi đủ căn cứ để khẳng định chỉ từ rà soát tĩnh. Các tính năng phụ thuộc API và dữ liệu game vẫn cần kiểm tra trong game/save thực tế; xem các mục chờ xác nhận bên dưới.

## Rà soát tương tác giữa tính năng

- **Tự Săn / Tự Tông Vụ / Tự Cơ Duyên với auto của mod khác:** ba chế độ dùng chung bộ máy hành động. Nút Tự Săn đã cảnh báo khi có mod tự động khác, nhưng nút Tông Vụ và Cơ Duyên trước đây gọi thẳng `autoStart`, có thể giành lượt game. Đã cho hai nút dùng chung bước kiểm tra/xác nhận như Tự Săn.
- **Đặt lại cài đặt với tự khóa build:** khóa thật nằm trong save, còn danh sách nhận diện khóa do mod đặt (`CFG.khoaMod`) nằm trong cấu hình. Reset trước đây xóa danh sách nhận diện nhưng để khóa trong save, khiến mod mất dấu và không thể tự mở đúng khóa cũ. Reset giờ giữ riêng sổ này để `khoaBuild` đối soát sau khi tải lại; hộp xác nhận cũng nói rõ.
- **Kinh Mạch / build mục tiêu / build mẫu / khóa / bán-nộp / ném đồ:** dùng chung danh sách giữ món, các luồng đã được nối qua `buildIdsGiu`, `huyGiu` và `khoaBuild`; chưa thấy đường nào cho phép nút bán/nộp của mod cố ý bỏ qua khóa game.
- **Tự mua đan và build mục tiêu:** ngân sách mua đan trừ khoản build mục tiêu của tiệm hiện tại khi có dữ liệu combo tương ứng; đây là tương tác chủ ý. Cần gameplay xác nhận nếu cùng lúc mua ở tiệm có nhiều trang hàng hoặc giá thay đổi.
- **Tự động đổi chế độ trong cùng V8:** Tông Vụ và Cơ Duyên dùng chung `AUTO`; khi chuyển chế độ, lượt cũ được dừng trước khi khởi động lượt mới. Nhật ký/bộ đếm được tách theo chế độ.
- **Chạy chế độ mới sau trạng thái “Chờ bạn”:** đường khởi động chung trước đây không xóa cờ `AUTO.choTay` nếu bắt đầu từ một tab chế độ khác, khiến trạng thái chờ cũ đi theo lượt mới. Hàm `autoStart` giờ xóa cờ này khi bắt đầu; đường tiếp tục sau sự kiện vẫn hoạt động vì cũng gọi `autoStart` sau khi người chơi xử lý xong.

Các sửa tương tác được gộp vào bản 8.1.13 của PR #48. Rà soát tĩnh không thể xác nhận hai cửa sổ/tab game cùng mở, trạng thái shop đổi giữa các tick, hay game thay API; các ca này vẫn cần kiểm tra thực tế.

Giới hạn phát hiện auto ngoài: mod dò theo tên/ID từ `window.tuTienMods`, không có API chung để biết chắc mod khác đang chạy automation ngay lúc đó. Một mod đặt tên/ID khác quy ước có thể không hiện cảnh báo; nếu chạy song song, cần tắt automation của mod kia bằng tay.

## Sửa tương tác tùy chọn trong PR #47

- **Ghim build mục tiêu** (`kmTuDongBamBuild`) chỉ áp dụng cho tự xếp tự động (`kmTuDong`). Tắt ghim thì không khóa món theo build mục tiêu; solver xét các tổ hợp đồ hiện có theo mục tiêu Kinh Mạch đã chọn.
- **Bám sát build mẫu** (`kmBamMau`) là ưu tiên điểm mềm. Nó chỉ có hiệu lực khi **Dùng build mẫu theo phái** (`kmMau`) đang bật. Tắt ghim build mục tiêu không tự tắt ưu tiên mẫu.
- **Tự lập lại build khi có đồ mới** (`kmBuildTuDong`) độc lập với **Tự xếp khi có cách tốt hơn** (`kmTuDong`). Tắt tự xếp không còn chặn việc tự lập lại build.
- Bỏ các ngưỡng ẩn khiến bỏ qua cải thiện nhỏ: ngưỡng 1% khi nhận build/món, ngưỡng 10% khi thay build cũ, lọc món đóng góp dưới 0,5% khỏi build và ngưỡng 0,1% khi tự xếp lặp. So sánh còn epsilon số học để tránh nhiễu dấu phẩy động.
- Chế độ **Tự cân nhắc nghịch** hiện khớp mô tả: có thể chọn tránh nghịch nếu mức mất điểm không quá 15%. Trước đó mã dùng 3% trong khi giao diện ghi 15%.
- Mô tả giao diện đã phân biệt điểm sức thật với điểm ưu tiên mẫu, và công khai giới hạn heuristic của bộ giải.

## Giới hạn còn lại / việc cần xác nhận

1. Bộ giải Kinh Mạch là heuristic có giới hạn thời gian; build mục tiêu cũng giới hạn số ứng viên. Không thể đảm bảo tối ưu toàn cục hoặc chắc chắn thử mọi tổ hợp.
2. Cần thử trên game với save có món build đang nằm trong túi và ghi lại: ID món, build mục tiêu, các tùy chọn bám, mục tiêu Chiến đấu/Bế quan/Đột phá, trạng thái nghịch/ma đạo, kết quả tự xếp và lỗi game nếu có.
3. Cần tái hiện riêng bố cục auto xếp trong ảnh 10:22 và kiểm tra các mảnh để trong túi có thật sự là món thuộc build mục tiêu, có vị trí đặt hợp lệ, và bộ giải có bị hết thời gian không.
4. Cần tìm nguồn trường `undefined` ở dòng “Chuẩn bị” bằng dữ liệu nhân vật trong đúng save.

## Kiểm tra đã chạy

- `node --check mods/ho_tro_tan_thu_tm_v8/main.js` — đạt.
- `python3 tools/phat_hanh.py --kiem` — `OK`.
- `git diff --check` — đạt.
- Kiểm tra tĩnh các tương tác bật/tắt ghim build, bám mẫu, tự lập build, tự xếp, ngưỡng cải thiện và ngưỡng nghịch — đạt.
- Chưa chạy trong game; các issue yêu cầu xác nhận runtime ở trên vẫn mở.
- Đã dựng lại V8 từ 78 vá và 14 module bổ sung; artifact tái lập được.

## Tham chiếu mã

- Thuật toán Kinh Mạch và tự xếp: [`tools/htt_v8/them/30-kinh-mach.js`](tools/htt_v8/them/30-kinh-mach.js)
- Tùy chọn và giao diện Kinh Mạch: [`tools/htt_v8/them/31-km-view.js`](tools/htt_v8/them/31-km-view.js)
- Sinh bản V8: [`tools/htt_v8/dung.py`](tools/htt_v8/dung.py)
- Artifact đã dựng: [`mods/ho_tro_tan_thu_tm_v8/main.js`](mods/ho_tro_tan_thu_tm_v8/main.js)
- PR: [#46](https://github.com/JimmyHuy-Network/van-kiep-tu-tien-mods/pull/46)

## 8.2.0 — port các sửa của 7.2.7–7.2.10 (2026-12-16)

Nguồn: nhánh `claude/project-thread-pjx7s9` (7.2.7–7.2.10, chưa vào main). Chưa xác nhận trong game: xem mục "Cần test" ở mô tả PR.

| Lỗi | Trên V8 8.1.13 | Sửa ở 8.2.0 |
|---|---|---|
| Nạp save cùng năm: khóa mod đặt mất, bị ghi nhầm vào `khoaMod.bo` (7.2.8) | còn (`30-kinh-mach.js` vòng `KM.ids` chỉ bắt năm lùi) | bọc `toggleItemLock` / `setLoadoutItemsLocked`, chỉ coi "bạn tự mở" khi qua nút của game; `KM.v = 3` |
| Tự mua không mua đan hồi khí huyết, hàm dò thiếu, ô đan không có lời mod (7.2.9) | còn | `danLoc`, `__HTT_DAN` có `dan_mau_o_tiem`, lời `data-htt-dly` |
| Bấm món khóa không thấy lý do (7.2.10) | chưa có | `huyKhoaNhan` |
| Nút 📍 Đi tới ở 💊 Nên tìm | chưa có | dùng `goBtn` (theo cài đặt Khi bấm Đi tới), tiệm đã thấy ghi thêm `slot` |
| Bật cả 7.x lẫn V8 | không báo | báo đỏ + V8 tạm không đụng khóa (`85-hai-ban.js`) |
| Chuyển 7.x sang V8: khóa của 7.x không ai mở | khóa nằm trong save, V8 coi là của người chơi | lần đầu mỗi kiếp nhận khóa từ cấu hình 7.x (chỉ đọc) |

Công tắc `khoaBo` ("Tự khóa món trong các bộ") giữ nguyên: 7.2.10 chỉ bỏ công tắc `khoaBoKhac` của 7.2.7, không bỏ `khoaBo`.

Chưa tái hiện, chưa sửa (V8 dùng chung mã gốc với 7.x): "Giáp mặt" ra 0 thắng (cần nhật ký mod + 6 dòng cuối nhật ký game của trận), "+0 tu vi" khi game ghi "+5" (cần xem thanh tu vi có đầy bình cảnh không; `trackStat` chỉ cộng khi `nv.tuVi` tăng giữa hai lần đọc).
