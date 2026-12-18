# Đối chứng Build mẫu V2 trên game 0.3.4

Đã tải HTTPS từ hai host được cấp. Bundle chính thức công bố 0.3.4. Trình chạy ghim SHA256 của bundle, nội dung và React. Wiki giữ nguyên SHA256 0.3.3. Các món và bộ cũ vẫn có trong cơ sở dữ liệu 0.3.4. Có tám món thêm trường instrument và 12 vật phẩm mới ngoài nhóm công pháp/pháp khí. Địa danh khớp byte bản cũ. Các bản vá từ máy chủ nội dung riêng nằm ngoài mốc kiểm.

Mỗi hàng có ba phương án. Mẫu ở 6b390b5 xếp theo thứ tự gốc, ứng viên dựng từ 0.3.4 xếp thuận, và ứng viên xếp theo thứ tự đảo với thứ tự thử vị trí đảo. Mỗi ID có một bản. Chỉ chấp nhận vị trí game cho phép và toàn bộ mảnh đã đặt nối thông. Mỗi lần tạo lưới Kiếm cốt Thiên Kim từ seed demo, đánh dấu ô thông tới vùng của cảnh giới. Giả định đã lĩnh ngộ, không đồ ngoài kinh mạch. Mốc Phàm Nhân dùng danh sách Luyện Khí nhưng vẫn kiểm cấp 0. Trận danh mục dùng địch dựng từ bản định nghĩa và giao chiến bắt buộc. Nhãn loại địch trong roles.json dựa trên chiêu gốc. Chúng có thể chồng lấp và không phản ánh toàn bộ trang bị ngẫu nhiên. Điều kiện và nhãn nguồn trong sources.json chỉ cho biết nguồn tiềm năng.

Mỗi phương án có ít nhất một mảnh được thử với toàn bộ ID địch cùng cấp, seed 1 và 2. Bản lưu ghi mảnh đã xếp, mảnh bỏ qua và lý do, thứ tự đối thủ, kết quả từng seed và số hiệp. W là thắng, L là thua, T là hết hiệp theo game, F là thoát và U là chưa phân loại hoặc trình mô phỏng hết lượt gọi. D trong bản 0.3.3 là ký hiệu cũ cho hết hiệp. Cột FIT xem được từ số mảnh đã xếp trên số ID duy nhất. Bản 0.3.4 chạy lại độc lập. Một số màn thực tế có cơ chế theo sự kiện, đối thủ đi cùng và trận pháp. Ca Hóa Thần riêng kiểm trận pháp của đối thủ.

## Tái hiện

Đặt các asset công khai ngoài repo. Tên asset nằm trong bảng dưới. WIKI là JSON lấy từ script vkData của wiki, PLACES là data/dia-danh.json. CONTENT33 là content-Bb81S7RL.json. CONTENT34 là content-BeOyKaoa.json.

| Tệp game 0.3.4 | SHA256 |
|---|---|
| index-Bsu_7BXK.js | 581c801d8d39f9b5cb6e95cd6deaa6bdb7e6706f555d17185812e0e393e4f7d8 |
| content-BeOyKaoa.json | 2aae82b85747796cffecc673f13e9afdcccc7e50724ee772c7f804a8fd865fdb |
| react-dnKALbU0.js | 3670321a3c86944504f864256fcdedf11f5d526eb37a3b0e1a724db2e28a8521 |

```sh
git show 6b390b5:data/build-mauV2.json >/tmp/old-v2.json
python tools/gen_candidate34.py "$CONTENT33" "$CONTENT34" "$WIKI" "$PLACES" /tmp/candidate34.json
python tools/matrix_v2.py "$GAME_JS" "$REACT_JS" "$CONTENT34" /tmp/old-v2.json /tmp/candidate34.json /tmp/matrix34-fresh
python tests/check_matrix.py /tmp/matrix34-fresh /tmp/old-v2.json /tmp/candidate34.json
python tools/pack_matrix.py /tmp/matrix34-fresh /tmp/checkpoints-0.3.4.jsonl.gz
python tools/select_v2.py /tmp/matrix34-fresh /tmp/old-v2.json /tmp/candidate34.json /tmp/selected.json
```

Chỉ tiếp tục từ thư mục checkpoint có cùng nguồn và đầu vào. Mỗi lần chạy có thể nhận danh sách cảnh giới ở cuối lệnh. Mô phỏng chỉ đánh giá mẫu và lõi combo, chưa duyệt tất cả biến thể lưới, hệ, tư chất, chủ/đệ ngoài lõi, cổ vật, đội hình hoặc mọi seed.

## Hóa Thần và ba giai đoạn trong trận

Chạy `python tools/hoa_than_cases.py "$GAME_JS" "$REACT_JS" "$CONTENT34"`. Lưu [210 trận mỗi mẫu](hoa-than-0.3.4.json) với 21 đối thủ và seed 1–10. Trường beforeOpening ghi HP, linh lực và tốc độ trước hành động mở trận. Trace ghi đầu lần xử lý từng hiệp, gồm hiệp 1–3 và các mốc dài hơn. Bộ thử này dùng hai cách xếp Kiếm đã định tọa độ, riêng với ma trận xếp tham lam.

- Cửu Anh, seed 1, làm HP giảm 9.241 xuống 8.779 trước lần xử lý hiệp 1 ở cả hai mẫu. Đến đầu hiệp 3 còn 8.317 ở mẫu cũ và 2.323 ở mẫu mới.
- Nhóm 10 địch Phong đi trước cho 18 → 31 thắng trên 100; số thua trong ba hiệp đầu 47 → 48. Vạn Cổ Thụ Vương có Bàn Căn Phược, cả hai mẫu 0/10. Các đối thủ Phong, mở trận, trói và thiêu đốt được kiểm bằng các đối thủ thực tế riêng, chưa xác minh một đối thủ hội đủ mọi hiệu ứng.
- Chu Thiên Chân Quân có trận nhãn Vạn Nhạc từ hàm dựng trận pháp. Seed 1 giữ HP boss ở 18.680 tới đầu hiệp 3. HP trận nhãn giảm từ 14.944 xuống 11.551 ở mẫu cũ và 9.076 ở mẫu mới. AI đánh thẳng mục tiêu phụ nên không ghi nhận chuyển sát thương phòng hộ ở lượt đó. Cả hai mẫu 0/10.
- Chung 57 → 83 thắng trên 210; số trận tới hiệp 10 là 12 → 2. Chưa đủ kết quả để kết luận mẫu mới tốt hơn khi đánh sát trần.

## Nguồn Build mục tiêu trong ZIP 8.12.1

ZIP phát hành trùng main.js của origin/main tại lúc đối chiếu, SHA256 `963a0b0bc74e4e5d83b9549675801823f4053d7f879ca378b25e92a9eb15eb68`. Xếp từ túi và đồ gắn, cộng ứng viên từ offer hiện tại, tiệm đã thấy cùng kiếp, kệ dự đoán, đấu giá và bảo khố. Khi chọn đường đi, sàng theo thời gian, kệ hết và khóa, thử tối đa bốn nguồn đầu trước khi xem kệ năm sau và đấu giá. Mẫu chỉ ưu tiên ID đã có trong tập ứng viên, tối đa 8 hoặc 14 khi bám mẫu. Sau đó lấy 20 và bổ sung món thiếu trong kế hoạch trước. Săn và đồ rơi có thể hiện ở tra cứu nguồn, không tự thêm vào tập mua. Giá và tồn kho cần xem đúng offer. Bản draft có kiểm thêm khóa lưới khi đọc cache và giao diện so bộ cho người mới. ZIP giữ hành vi cũ.

## Kết quả ghép cặp

Chỉ tính mẫu có FIT ở cả ba cách thử. Dữ liệu từng ca có trong hai bản lưu nén.

| Cấp | Ca | Địch | Có FIT cũ / thuận / đảo | Trận ghép cặp | Thắng cũ / thuận / đảo | Kèo mất / thêm trận thắng (thuận) |
|---|---:|---:|---|---:|---|---|
| 0 | 65 | 67 | 38 / 46 / 46 | 5092 | 1318 / 1369 / 1416 | 0 / 51 |
| 1 | 65 | 133 | 48 / 56 / 56 | 12768 | 8931 / 8931 / 8749 | 13 / 13 |
| 2 | 65 | 123 | 48 / 58 / 58 | 11808 | 7586 / 7772 / 6011 | 55 / 241 |
| 3 | 65 | 137 | 49 / 61 / 61 | 13426 | 6461 / 6730 / 5555 | 137 / 406 |
| 4 | 65 | 114 | 52 / 64 / 64 | 11856 | 3508 / 4049 / 3317 | 49 / 590 |
| 5 | 65 | 98 | 53 / 65 / 65 | 10388 | 1384 / 1585 / 1136 | 20 / 221 |

Tổng 224.086 trận, gồm 93.906 thắng, 129.309 thua và 871 hết hiệp. Không ghi nhận thoát hay chưa phân loại ở ma trận này. 988/1.170 phương án có ít nhất một mảnh đặt được. Bao phủ 46 boss trong catalog gốc, 171 địch có chiêu công uy từ 2, 397 có chiêu khống chế và 95 có hồi phục hoặc hồi sinh. Hai seed cho mỗi đối thủ là phép đối chứng hữu hạn.

Chọn 11 ô mẫu phái có thêm trận thắng mà giữ mọi trận thắng cũ trong cách xếp thuận. Giữ mẫu phái cũ ở 15 ô khác và giữ lõi cũ ở 20 ô combo có hồi quy. [Quyết định từng ô](selection-0.3.4.txt) dùng chính thứ tự xếp đã thử. Phương án đảo giúp đo độ nhạy với cách xếp. Mức tăng của từng trường hợp chỉ áp dụng cho kèo và bố trí thử.

## ZIP thử và kiểm giao diện V8

Đã dựng ZIP riêng từ `01260ec` bằng hai tệp `main.js` và `mod.yaml` tại commit đó. SHA256 `ad5aa5d1e3069a85c5f0889b4c6d0517603507653cfa91d3a9a8f2bcd4dea85d`. Playwright Chromium hồ sơ sạch nhập ZIP qua Mods trên game chính thức 0.3.4, bấm Tải lại và thấy ID V8 đăng ký. Manifest trong ZIP vẫn khai 0.3.3. Kết quả đăng ký không xác minh mọi tính năng tương thích 0.3.4.

Ba tình huống xem trước chạy trong Chromium ngoại tuyến. Test gọi giao diện nút thật của mod, dùng bundle và catalog 0.3.4 để kiểm vị trí và kết nối mảnh. Điểm, kệ dự đoán và lời giải sở hữu là fixture tổng hợp để kiểm hành vi hiển thị. Đạt kiểm tra dùng Bộ 1 làm mốc khi Bộ 2 trống, phân biệt kệ dự đoán, loại gợi ý mua kém đồ sở hữu và giữ nguyên nhân vật thử. Chưa kiểm đường mở màn Build mục tiêu và bấm nút trong một phiên chiến dịch live.

```sh
mkdir -p /tmp/v8-01260ec
git archive 01260ec mods/ho_tro_tan_thu_tm_v8 | tar -x -C /tmp/v8-01260ec
(cd /tmp/v8-01260ec/mods/ho_tro_tan_thu_tm_v8 && zip -X -q ../../V8-test.zip main.js mod.yaml)
V8_TEST_GAME_VERSION=0.3.4 V8_TEST_ZIP=/tmp/v8-01260ec/V8-test.zip npm run test:live
python tests/v8-preview-034.py "$GAME_JS" "$REACT_JS" "$CONTENT34"
```

## Kiểm chiến dịch live trên ứng viên 8.12.2

Trên web chính thức 0.3.4, nút Khởi đầu tự chuyển vào chiến dịch sau phần giới thiệu. Playwright dùng hồ sơ sạch, tạo Bộ 1 có một mảnh đã kiểm vị trí bằng hàm game và đặt Bộ 2 trống làm bộ đang dùng. Trong màn mod, chọn Chiến đấu, mở Build mục tiêu và bấm So đồ có sẵn. Bản thử đầu tính đúng mốc nhưng kết quả biến mất khi panel vẽ lại. Bản sửa giữ kết quả qua lần vẽ lại với cùng trạng thái. Trên ứng viên cuối, panel hiển thị “Bộ 2 trống. Mốc Bộ 1 · 263,61 / 263,61” và “Chưa cần đổi”.

```sh
V8_TEST_CAMPAIGN=1 V8_TEST_ZIP="$PWD/dist/ho_tro_tan_thu_tm_v8.zip" npm run test:live
```

## Kiểm hồi quy Lập lại build mục tiêu

Chạy trên game chính thức với Chromium sạch. Test tạo chiến dịch tổng hợp, dùng nguồn tiệm đã thấy giả lập cho Vô Minh Kiếm và không mua đồ. ZIP 8.12.2 hiện thông báo đã lập nhưng không có danh sách. Test cho bản sửa bấm Lập build mục tiêu, bấm Lập lại build mục tiêu, chờ mốc thời gian mới rồi mở lại Kinh mạch để kiểm vẫn thấy chi tiết và dòng món.

```sh
V8_TEST_REPEAT=1 V8_TEST_CAMPAIGN=1 V8_TEST_ZIP="$PWD/dist/ho_tro_tan_thu_tm_v8.zip" npm run test:live
```
