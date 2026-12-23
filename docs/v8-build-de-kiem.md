# Build mẫu đồ dễ kiếm cho Huyết tu và Ngự thú

Phạm vi: Huyết tu và Ngự thú ở Kết Đan, Nguyên Anh, Hóa Thần. Mẫu đầy đủ của V8 8.12.11 giữ nguyên, chỉ thêm phương án đồ dễ kiếm.

Mốc so sánh: V8 8.12.11, ZIP sha256 `c43e2a464f4fefdf136e13d5a07de0d914d79dccf194186621b0d87a56ada81e`, main `dd170a0f426b7bfb98fba9146e12eb45eda0703c`. Game 0.3.4b, `index-CC67sGJg.js`, sha256 `d6f5ea4a6df2de886bc7cafd77b00e9c61f9a981fba6a48db6ccbc80ebf549f0`.

Đối chiếu lại ngày 2026-12-23: sau lần đo, game được đăng lại hai lần mà vẫn ghi 0.3.4b, `index-DH7JpwDu.js` (sha256 `4922a6b8d1ba…`) rồi `index-Co9x-opf.js` (sha256 `11624b1f5c3a…`). Hai bản này chỉ khác dấu thời gian và tên tệp con. So với bản đã đo, 20 trong 10.731 hàm của game đổi, không hàm nào thuộc phần trận đánh. Đánh lại 204 lượt trên bản mới, đủ sáu ô và ba nhân vật, cả hai mẫu ở năm ô có mẫu dễ kiếm: 22.718 trận trùng từng trận với số gốc. Kệ tiệm đếm lại trùng cả 8 kiếp. Vì vậy các bảng dưới đây vẫn đúng cho bản mới.

## Kiểm tra từng trận trên V8 8.12.12

Chạy bốn lưới đầu của tập kiểm chứng trên bản game web, dùng hai mẫu đã commit. Mỗi cỡ chuồng có 240 trận chính cho mỗi mẫu và tám chuỗi không nghỉ. Đọc số theo thứ tự mẫu đầy đủ → đồ dễ kiếm.

| Ngự thú | Chuồng | Thắng % | Sống sau 10 trận % | Sống sau 20 trận % | Vắng / ít thú hơn / trận chung | Trận bị cắt đầy đủ → dễ kiếm |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kết Đan | 1 | 74,6 → 67,1 | 0,0 → 0,0 | 0,0 → 0,0 | 0 / 9 / 271 | 124 → 129 |
| Kết Đan | 5 | 94,6 → 86,2 | 37,5 → 25,0 | 25,0 → 0,0 | 0 / 10 / 300 | 66 → 99 |
| Nguyên Anh | 1 | 46,7 → 57,9 | 0,0 → 0,0 | 0,0 → 0,0 | 0 / 0 / 268 | 132 → 122 |
| Nguyên Anh | 5 | 75,0 → 74,2 | 25,0 → 0,0 | 0,0 → 0,0 | 0 / 278 / 278 | 106 → 116 |
| Hóa Thần | 1 | 46,2 → 25,0 | 0,0 → 0,0 | 0,0 → 0,0 | 0 / 34 / 258 | 138 → 142 |
| Hóa Thần | 5 | 74,2 → 48,3 | 0,0 → 0,0 | 0,0 → 0,0 | 0 / 1 / 263 | 128 → 133 |

Số trận vắng thú chỉ tính khi mẫu đầy đủ có thú trong cùng trận. Mẫu nhỏ này kiểm tra cách ghi và so từng trận. Số liệu lịch sử ở phần dưới vẫn là căn cứ chính cho tỷ lệ thắng và sức trụ.

## Phần 1. Cách đo, chốt trước khi dò món

Phần này được commit trước khi đo bất kỳ phương án dễ kiếm nào. Nếu sau đó có đổi, chỗ đổi và lý do ghi ở cuối phần.

### Vì sao không dùng lại nguyên phép đo của 8.12.11

Phép đo cũ (`HY.fight`) đặt cờ `batBuoc`. Trong game, cờ này là trận ép: linh thú không được ra trận và địch không được bỏ chạy. Đọc nội dung game 0.3.4b: 2.606 chỗ trong sự kiện dẫn tới trận đánh, chỉ 8 chỗ có cờ này (đoạt xá và nợ cũ của sư phụ). Vì vậy số cũ của Ngự thú, Khôi lỗi, Luyện thi, Quỷ tu là số của nhân vật đánh một mình, không phải sức của phái.

Phép đo mới đánh trận thường và sau mỗi trận gọi đúng các hàm game gọi (`tools/mo_phong_mau/tran-dai.js`). Phép đo cũ vẫn chạy lại để đối chiếu.

### Món dễ kiếm là gì

Đếm bằng chính hàm bày kệ của game (`shelfStock`) cho mọi nơi có tiệm cố định bán đồ kinh mạch: 226 cặp nơi và tiệm, 8 kiếp, 20 năm mỗi kiếp.

- Dễ kiếm: trung bình ít nhất 0,5 tiệm bán mỗi năm trên toàn bản đồ, hoặc bán sẵn quanh năm ở một tiệm cố định.
- Còn lại là khó kiếm: đấu giá, rơi hiếm, sự kiện một lần, chợ ngẫu nhiên, đồ riêng của tông, phẩm 6 và 7. Món mua được ở Chợ đêm thú cổ cũng tính là khó, vì chợ chỉ xuất hiện ngẫu nhiên.
- Công thức luyện chế không được tính là dễ, vì cần cả công thức lẫn nghề.

Mốc 0,5 trùng với luật của game: tiệm thường bán tới phẩm 5, phẩm 6 chỉ có ở kinh đô và Vạn Bảo với xác suất 5%, phẩm 7 không bán.

### Nhân vật, lưới, đối thủ

- Ba nhân vật của `nguoi-mon.js`: hợp hệ (đúng thể chất và linh căn), Phàm thể, lệch hệ (phàm thể sai hệ). Nhân vật dùng để đo khác nhân vật dùng để dò.
- Hợp hệ: 40 lưới kinh mạch. Phàm thể và lệch hệ: 20 lưới mỗi loại. Không lưới nào dùng lúc dò.
- Đối thủ thường và tinh anh cùng cảnh giới, chia hai nửa cố định như 8.12.11. Dò chỉ thấy nửa thứ nhất, bảng kết quả chỉ dùng nửa thứ hai.
- Hai mẫu được xếp trên cùng lưới, cùng số lượt xếp, cùng trọng số (`huyMauTranNang` của mod), gặp cùng đối thủ theo cùng thứ tự, cùng thế giới, cùng seed.
- Ngự thú đo hai cỡ chuồng: 1 thú, và 5 thú (bao nhiêu con vừa ngự lực thì ra trận). Cả hai mẫu dùng cùng một chuồng, thú ngang cảnh giới người, tư chất 2.

### Chuỗi trận

- Chuỗi chính: 30 trận liên tiếp, mỗi lưới 2 chuỗi. Ma niệm, đạo tâm, vết thương, thương tích của thú dồn từ trận này sang trận sau. Người chơi chỉ dưỡng thương khi bị thương nặng trở lên (thua nữa là chết) hoặc có thú phải rời đội. Ma niệm không giảm khi nghỉ, đúng như game.
- Chuỗi không nghỉ: 20 trận, mỗi lưới 2 chuỗi, đánh liền tới khi chết. Dùng để xem sống sót.
- Phép đo cũ: trận ép, đối thủ nửa thứ hai, mỗi lưới một lượt.

### Số báo cáo

- Thắng: hạ được địch hoặc địch tháo chạy. Báo thêm riêng số hạ được địch.
- Sống sót: tỷ lệ còn sống sau 10 và 20 trận của chuỗi không nghỉ.
- Duy trì tài nguyên: số năm dưỡng thương trên 10 trận. Huyết tu thêm tỷ lệ lượt vượt trần ma niệm, nguy cơ mất kiểm soát, số trận có tiêu huyết nguyên. Ngự thú thêm số thú ra trận, số thú còn đứng, số trận dùng được chiêu lệnh.
- Số món khó kiếm còn cần, tách món chính và món thêm.
- Khoảng tin cậy 95% của mức chênh: bootstrap theo cặp, lấy lại mẫu theo lưới, vì các trận trên cùng lưới không độc lập.

### Thay đổi sau lần chốt đầu

Hai điểm dưới đây thêm vào sau khi đo lại mẫu đầy đủ, trước khi dò và đo bất kỳ mẫu dễ kiếm nào. Cả hai làm luật khó đạt hơn.

- Huyết tu cần đủ sáu chức năng, thêm chiêu nổ chảy máu, vì mod kiểm đúng sáu chức năng này (`HUY_HUYET_NHOM`).
- Có món mà không dùng tới thì chưa phải giữ cơ chế. Mẫu đầy đủ Nguyên Anh có Tụ Huyết Hồ Lô nhưng chỉ tiêu huyết nguyên ở 1% số trận. Vì vậy mẫu dễ kiếm phải thật sự tiêu huyết nguyên ở ít nhất nửa số trận của chuỗi chính hợp hệ, giống mốc của chiêu lệnh bên Ngự thú.

## Phần 2. Luật chọn mẫu mặc định

Mẫu dễ kiếm chỉ thành mặc định của một ô khi đạt đủ:

1. Hợp hệ, chuỗi chính: tỷ lệ thắng giảm không quá 10 điểm phần trăm so với mẫu đầy đủ. Số hạ được địch cũng phải giảm không quá 10 điểm. Ngự thú phải đạt ở cả hai cỡ chuồng.
2. Riêng Huyết tu, phép đo cũ cũng phải giảm không quá 10 điểm. Ngự thú không dùng phép đo cũ để quyết định, vì ở đó thú không ra trận.
3. Cận trên của khoảng tin cậy 95% cũng phải trong 10 điểm. Ước lượng đạt mà cận trên chưa đạt thì đo thêm một lần với gấp đôi số lưới, vẫn chưa đạt thì coi là không đạt.
4. Giữ cơ chế.
   - Huyết tu: có đủ món nâng trần huyết nguyên, chồng chảy máu, nổ chảy máu, nạp ma niệm, đốt ma niệm, tiêu huyết nguyên. Có tiêu huyết nguyên ở ít nhất nửa số trận. Tỷ lệ lượt vượt trần ma niệm không cao hơn mẫu đầy đủ quá 10 điểm.
   - Ngự thú: giữ số thú ra sân ở từng trận cả hai mẫu cùng chơi. Ghép cùng hồ sơ, seed, chỉ số trận và đối thủ. Phần bị cắt sau khi chết không tính là trận vắng thú. Cần có ít nhất một chiêu lệnh cho thú và chiêu đó được dùng ở ít nhất nửa số trận.
5. Số món chính khó kiếm phải ít hơn mẫu đầy đủ.
6. Hợp hệ phải giữ tỷ lệ sống sau 10 và 20 trận không nghỉ ở từng cỡ chuồng. Thiếu dữ liệu từng trận thì chưa đủ bằng chứng đổi sang đồ dễ kiếm.

Không đạt điều nào thì mẫu đầy đủ vẫn là mặc định, mẫu dễ kiếm là lựa chọn người chơi tự bấm, và bảng ghi rõ lý do. Phàm thể và lệch hệ không tham gia luật trên nhưng phải báo riêng, kể cả khi mẫu dễ kiếm thua.

### Đo lại lần hai, vì bước xếp lưới không lặp lại được

Sau khi đo xong cả sáu ô, mình đo lặp lại 4 lưới đầu của hai ô để kiểm chính phép đo. Trong 24 lượt có 16 lượt trùng từng trận, 8 lượt lệch.

Nguyên nhân nằm ở `HY.place`: bước này xáo thứ tự món bằng một hàm so sánh gọi thẳng số ngẫu nhiên. Số lần so sánh đổi khi trình duyệt tối ưu mã, nên cùng seed mà vài giây đầu của mỗi trang lại ra thứ tự khác. Lưới xếp ra vẫn hợp lệ và hai mẫu chịu như nhau, nhưng chạy lại thì không ra đúng con số cũ. Đã sửa bằng cách gán sẵn một số ngẫu nhiên cho từng món rồi mới sắp.

Chốt trước khi chạy lần hai:

- Đo lại cả sáu ô, hai mẫu trong cùng một trang, giữ nguyên lưới, đối thủ, thế giới, seed và luật ở trên. Mẫu dễ kiếm giữ nguyên, không dò lại.
- Lần hai là kết quả chính thức của mọi ô, kể cả khi xấu hơn hoặc đổi kết luận. Kết quả lần một vẫn ghi ở Phần 3 để so.
- Không có lần ba, trừ lượt gấp đôi số lưới theo điều 3, tính lại từ đầu cho lần hai.

## Phần 3. Kết quả trên tập kiểm chứng

### Đọc kết quả

Hai ô đạt luật, đồ dễ kiếm làm mặc định:

- **Huyết tu Nguyên Anh.** Hợp hệ ngang mẫu đầy đủ (92,9% so với 93,4%), Phàm thể hơn 20,2 điểm, lệch hệ hơn 7,6 điểm, không còn món khó kiếm nào. Mẫu dễ kiếm tiêu huyết nguyên ở 66,1% số trận, mẫu đầy đủ 0,4%. Đổi lại trận kéo dài hơn: 7,5 hiệp so với 4,2.
- **Huyết tu Hóa Thần.** Hợp hệ giảm 5,2 điểm, bớt cả sáu món khó kiếm, lượt vượt trần ma niệm từ 67,9% còn 9,7%. Kém rõ nhất trước 12 loại Chân Quân (thắng 26% còn 17%), 21 loại đối thủ còn lại thì 69% còn 66%. Cả hai mẫu đều chưa thắng ổn định ở cảnh giới này, nhất là Phàm thể (15,5% còn 13,5%).

Ba ô giữ mẫu đầy đủ, đồ dễ kiếm là lựa chọn tự bấm:

- **Ngự thú Kết Đan.** Hợp hệ giảm 7,2 điểm khi nuôi 1 thú, 5,3 điểm khi nuôi 5 thú. Kém bền hơn hẳn: nuôi 5 thú thì tỷ lệ sống sau 10 trận không nghỉ từ 47,5% còn 28,8%.
- **Ngự thú Nguyên Anh.** Chỉ xét tỷ lệ thắng thì ô này trong mốc 10 điểm: hơn 10,3 điểm khi nuôi 1 thú, giảm 4,5 điểm khi nuôi 5 thú. Ô trượt ở điều kiện đặt thêm trong Phần 2: nuôi 5 thú thì số hạ được địch giảm 8,8 điểm, cận xấu 11,1 điểm. Một phần trận thắng của mẫu dễ kiếm là địch bỏ chạy (19,7% số trận, mẫu đầy đủ 15,3%). Mẫu dễ kiếm cũng chỉ đủ ngự lực cho 4 thú theo bên, mẫu đầy đủ đưa được 5. Mới có một thú thì nên chọn đồ dễ kiếm.
- **Ngự thú Hóa Thần.** Tụt mạnh: hợp hệ giảm 17,6 điểm khi nuôi 1 thú, 24,8 điểm khi nuôi 5 thú, lệch hệ giảm 13,2 và 16,8 điểm. Mẫu dễ kiếm chỉ nên dùng tạm lúc chưa gom được đồ hiếm.

Huyết tu Kết Đan không có mẫu riêng, vì mẫu đầy đủ đã không có món khó kiếm nào.

Còn thiếu gì: mẫu dễ kiếm của Ngự thú ở cả ba cảnh giới vẫn cần một món khó, là tâm pháp mở Kết khế thú. Đếm 8 kiếp × 20 năm trên 226 cặp nơi và tiệm thì không tiệm cố định nào bán món này. Không có nó thì mod báo thiếu, không thay bằng món khác và không đổi hướng tu.

Độ chắc của số đo: Ngự thú Kết Đan và Nguyên Anh dùng 80 lưới hợp hệ, vì với 40 lưới đầu thì cận xấu còn vượt mốc nên phải đo thêm một lần theo điều 3. Các ô khác dùng 40 lưới. Sau khi sửa bước xếp lưới, đo lặp 48 lượt của bốn ô trong trang mới thì cả 48 lượt trùng từng trận.

<!-- bang -->

### Kết luận từng ô, nhân vật hợp hệ

Cột **Giảm không quá 10 điểm** chỉ xét tỷ lệ thắng ở hàng đó. Cột **Mặc định** xét đủ mọi điều kiện của Phần 2, chấm chung cho cả ô.

| Ô | Mẫu đầy đủ thắng % | Đồ dễ kiếm thắng % | Chênh, điểm phần trăm (khoảng tin cậy 95%) | Giảm không quá 10 điểm | Món chính khó kiếm | Mặc định |
| --- | --- | --- | --- | --- | --- | --- |
| Huyết tu Kết Đan | 85,6 | không cần |  |  | 0 | **Mẫu đầy đủ**, vốn đã dễ kiếm |
| Huyết tu Nguyên Anh | 93,4 | 92,9 | -0,5 (từ -1,7 tới +0,7) | đạt | 3 → 0 | **Đồ dễ kiếm** |
| Huyết tu Hóa Thần | 54,0 | 48,8 | -5,2 (từ -7,2 tới -3,3) | đạt | 6 → 0 | **Đồ dễ kiếm** |
| Ngự thú Kết Đan (1 thú) | 77,2 | 70,0 | -7,2 (từ -8,9 tới -5,5) | đạt | 4 → 1 | **Mẫu đầy đủ** |
| Ngự thú Kết Đan (5 thú) | 93,1 | 87,7 | -5,3 (từ -6,6 tới -4,1) | đạt | 4 → 1 | **Mẫu đầy đủ** |
| Ngự thú Nguyên Anh (1 thú) | 49,8 | 60,1 | +10,3 (từ +7,9 tới +12,8) | đạt | 8 → 1 | **Mẫu đầy đủ** |
| Ngự thú Nguyên Anh (5 thú) | 76,9 | 72,5 | -4,5 (từ -6,5 tới -2,5) | đạt | 8 → 1 | **Mẫu đầy đủ** |
| Ngự thú Hóa Thần (1 thú) | 43,6 | 26,0 | -17,6 (từ -20,0 tới -15,3) | không đạt | 11 → 1 | **Mẫu đầy đủ** |
| Ngự thú Hóa Thần (5 thú) | 70,6 | 45,8 | -24,8 (từ -27,6 tới -22,0) | không đạt | 11 → 1 | **Mẫu đầy đủ** |

### Lần đo đầu và lần đo chính thức

Lần đo đầu chạy trước khi sửa bước xếp lưới (Phần 2). Mọi kết luận trong tài liệu và trong mod lấy từ lần đo chính thức. Không ô nào đổi kết luận. Mức chênh tỷ lệ thắng giữa hai mẫu lệch nhiều nhất 5,0 điểm giữa hai lần đo.

Các cột mặc định trong bảng đo lặp dưới đây ghi lại quyết định cũ, trước khi xét sức trụ và kiểm từng trận.

| Ô và nhân vật | Số lưới, lần đầu | Thắng % lần đầu | Số lưới, chính thức | Thắng % chính thức | Mặc định theo lần đầu | Mặc định chính thức |
| --- | --- | --- | --- | --- | --- | --- |
| Huyết tu Nguyên Anh, hợp hệ | 40 | 93,4 → 93,0 (-0,4; từ -1,3 tới +0,5) | 40 | 93,4 → 92,9 (-0,5; từ -1,7 tới +0,7) | đồ dễ kiếm | đồ dễ kiếm |
| Huyết tu Nguyên Anh, phàm thể | 20 | 44,5 → 62,5 (+18,0; từ +13,8 tới +22,4) | 20 | 41,8 → 62,0 (+20,2; từ +15,7 tới +24,3) | đồ dễ kiếm | đồ dễ kiếm |
| Huyết tu Nguyên Anh, lệch hệ | 20 | 86,0 → 90,5 (+4,5; từ +1,5 tới +7,3) | 20 | 81,6 → 89,2 (+7,6; từ +4,8 tới +10,7) | đồ dễ kiếm | đồ dễ kiếm |
| Huyết tu Hóa Thần, hợp hệ | 80 | 56,2 → 48,0 (-8,2; từ -9,7 tới -6,6) | 40 | 54,0 → 48,8 (-5,2; từ -7,2 tới -3,3) | đồ dễ kiếm | đồ dễ kiếm |
| Huyết tu Hóa Thần, phàm thể | 40 | 15,5 → 12,7 (-2,8; từ -4,5 tới -1,0) | 20 | 15,5 → 13,5 (-2,0; từ -4,1 tới -0,1) | đồ dễ kiếm | đồ dễ kiếm |
| Huyết tu Hóa Thần, lệch hệ | 40 | 50,5 → 48,2 (-2,4; từ -5,0 tới +0,3) | 20 | 52,9 → 49,9 (-3,0; từ -6,8 tới +0,6) | đồ dễ kiếm | đồ dễ kiếm |
| Ngự thú Kết Đan, hợp hệ (1 thú) | 40 | 76,9 → 71,1 (-5,8; từ -7,6 tới -3,9) | 80 | 77,2 → 70,0 (-7,2; từ -8,9 tới -5,5) | đồ dễ kiếm | đồ dễ kiếm |
| Ngự thú Kết Đan, hợp hệ (5 thú) | 40 | 92,8 → 88,8 (-4,0; từ -5,5 tới -2,5) | 80 | 93,1 → 87,7 (-5,3; từ -6,6 tới -4,1) | đồ dễ kiếm | đồ dễ kiếm |
| Ngự thú Kết Đan, phàm thể (1 thú) | 20 | 35,3 → 32,3 (-3,0; từ -5,5 tới -0,6) | 40 | 37,5 → 31,8 (-5,7; từ -8,0 tới -3,4) | đồ dễ kiếm | đồ dễ kiếm |
| Ngự thú Kết Đan, phàm thể (5 thú) | 20 | 49,5 → 44,0 (-5,5; từ -7,8 tới -3,4) | 40 | 49,9 → 43,8 (-6,1; từ -9,0 tới -3,1) | đồ dễ kiếm | đồ dễ kiếm |
| Ngự thú Kết Đan, lệch hệ (1 thú) | 20 | 75,5 → 76,7 (+1,2; từ -2,4 tới +5,2) | 40 | 73,7 → 78,6 (+4,9; từ +2,2 tới +7,5) | đồ dễ kiếm | đồ dễ kiếm |
| Ngự thú Kết Đan, lệch hệ (5 thú) | 20 | 85,4 → 89,7 (+4,2; từ +1,6 tới +6,9) | 40 | 85,9 → 90,1 (+4,2; từ +1,8 tới +6,5) | đồ dễ kiếm | đồ dễ kiếm |
| Ngự thú Nguyên Anh, hợp hệ (1 thú) | 40 | 51,5 → 57,8 (+6,3; từ +2,8 tới +9,6) | 80 | 49,8 → 60,1 (+10,3; từ +7,9 tới +12,8) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Nguyên Anh, hợp hệ (5 thú) | 40 | 77,2 → 69,2 (-7,9; từ -10,9 tới -5,1) | 80 | 76,9 → 72,5 (-4,5; từ -6,5 tới -2,5) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Nguyên Anh, phàm thể (1 thú) | 20 | 33,2 → 43,2 (+9,9; từ +7,3 tới +12,4) | 40 | 31,3 → 41,5 (+10,3; từ +6,9 tới +13,7) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Nguyên Anh, phàm thể (5 thú) | 20 | 51,0 → 48,8 (-2,2; từ -6,8 tới +2,8) | 40 | 46,9 → 44,6 (-2,3; từ -6,0 tới +1,5) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Nguyên Anh, lệch hệ (1 thú) | 20 | 70,4 → 80,2 (+9,7; từ +5,2 tới +14,2) | 40 | 69,8 → 79,6 (+9,9; từ +6,7 tới +13,0) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Nguyên Anh, lệch hệ (5 thú) | 20 | 90,3 → 83,8 (-6,5; từ -10,4 tới -2,7) | 40 | 89,3 → 84,0 (-5,4; từ -7,8 tới -2,9) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Hóa Thần, hợp hệ (1 thú) | 40 | 45,6 → 27,0 (-18,6; từ -20,8 tới -16,5) | 40 | 43,6 → 26,0 (-17,6; từ -20,0 tới -15,3) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Hóa Thần, hợp hệ (5 thú) | 40 | 71,5 → 47,9 (-23,6; từ -26,3 tới -20,9) | 40 | 70,6 → 45,8 (-24,8; từ -27,6 tới -22,0) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Hóa Thần, phàm thể (1 thú) | 20 | 21,2 → 12,5 (-8,7; từ -11,4 tới -6,2) | 20 | 18,3 → 11,1 (-7,2; từ -9,2 tới -5,2) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Hóa Thần, phàm thể (5 thú) | 20 | 34,7 → 23,0 (-11,7; từ -15,3 tới -8,2) | 20 | 33,3 → 21,1 (-12,2; từ -16,3 tới -8,4) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Hóa Thần, lệch hệ (1 thú) | 20 | 58,4 → 48,2 (-10,2; từ -13,1 tới -7,5) | 20 | 60,2 → 46,9 (-13,2; từ -17,2 tới -9,6) | mẫu đầy đủ | mẫu đầy đủ |
| Ngự thú Hóa Thần, lệch hệ (5 thú) | 20 | 78,1 → 66,3 (-11,8; từ -15,3 tới -8,2) | 20 | 80,6 → 63,8 (-16,8; từ -20,4 tới -13,2) | mẫu đầy đủ | mẫu đầy đủ |

### Số đo theo từng nhân vật

Mỗi ô ghi mẫu đầy đủ → đồ dễ kiếm.

#### Huyết tu Kết Đan

| Nhân vật | Số trận mỗi mẫu | Thắng % | Chênh | Hạ địch % | Phép đo cũ % | Sống sau 10 trận không nghỉ % | Sau 20 trận % | Năm dưỡng thương trên 10 trận | Lượt vượt trần ma niệm % | Nguy cơ mất kiểm soát % | Trận có tiêu huyết nguyên % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hợp hệ | 2.400 | 85,6 |  | 69,6 | 80,7 | 38,8 | 12,5 | 5,8 | 76,0 | 18,9 | 94,1 |
| Phàm thể | 1.200 | 59,0 |  | 44,8 | 59,7 | 7,5 | 0,0 | 15,8 | 49,5 | 6,1 | 87,0 |
| Lệch hệ | 1.200 | 75,9 |  | 62,5 | 73,8 | 17,5 | 0,0 | 9,2 | 57,8 | 9,3 | 93,8 |

#### Huyết tu Nguyên Anh

| Nhân vật | Số trận mỗi mẫu | Thắng % | Chênh | Hạ địch % | Phép đo cũ % | Sống sau 10 trận không nghỉ % | Sau 20 trận % | Năm dưỡng thương trên 10 trận | Lượt vượt trần ma niệm % | Nguy cơ mất kiểm soát % | Trận có tiêu huyết nguyên % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hợp hệ | 2.400 | 93,4 → 92,9 | -0,5 | 76,6 → 71,9 | 95,1 → 93,2 | 63,8 → 65,0 | 22,5 → 26,2 | 3,0 → 3,3 | 75,0 → 78,4 | 13,7 → 17,9 | 0,4 → 66,1 |
| Phàm thể | 1.200 | 41,8 → 62,0 | +20,2 | 34,6 → 49,6 | 38,2 → 56,5 | 0,0 → 0,0 | 0,0 → 0,0 | 21,4 → 15,1 | 34,8 → 17,9 | 2,8 → 1,5 | 8,6 → 73,0 |
| Lệch hệ | 1.200 | 81,6 → 89,2 | +7,6 | 67,3 → 70,8 | 83,4 → 90,6 | 20,0 → 42,5 | 5,0 → 7,5 | 7,9 → 5,0 | 62,4 → 38,7 | 10,4 → 5,0 | 4,6 → 84,3 |

#### Huyết tu Hóa Thần

| Nhân vật | Số trận mỗi mẫu | Thắng % | Chênh | Hạ địch % | Phép đo cũ % | Sống sau 10 trận không nghỉ % | Sau 20 trận % | Năm dưỡng thương trên 10 trận | Lượt vượt trần ma niệm % | Nguy cơ mất kiểm soát % | Trận có tiêu huyết nguyên % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hợp hệ | 2.400 | 54,0 → 48,8 | -5,2 | 43,2 → 40,0 | 49,6 → 43,0 | 0,0 → 0,0 | 0,0 → 0,0 | 17,1 → 18,9 | 67,9 → 9,7 | 10,3 → 0,8 | 94,2 → 97,9 |
| Phàm thể | 1.200 | 15,5 → 13,5 | -2,0 | 14,3 → 12,1 | 14,2 → 12,6 | 0,0 → 0,0 | 0,0 → 0,0 | 30,2 → 31,0 | 24,4 → 1,3 | 1,5 → 0,0 | 59,8 → 69,5 |
| Lệch hệ | 1.200 | 52,9 → 49,9 | -3,0 | 44,2 → 41,7 | 45,5 → 41,2 | 0,0 → 0,0 | 0,0 → 0,0 | 17,5 → 18,5 | 55,8 → 7,3 | 6,9 → 0,6 | 85,6 → 92,7 |

#### Ngự thú Kết Đan

| Nhân vật | Số trận mỗi mẫu | Thắng % | Chênh | Hạ địch % | Phép đo cũ % | Sống sau 10 trận không nghỉ % | Sau 20 trận % | Năm dưỡng thương trên 10 trận | Thú ra trận | Thú còn đứng cuối trận | Trận dùng chiêu lệnh % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hợp hệ (1 thú) | 4.800 | 77,2 → 70,0 | -7,2 | 68,7 → 64,1 | 64,8 → 58,1 | 6,9 → 3,1 | 0,0 → 0,0 | 9,3 → 11,5 | 1,1 → 1,0 | 0,8 → 0,7 | 0,0 → 98,5 |
| Hợp hệ (5 thú) | 4.800 | 93,1 → 87,7 | -5,3 | 83,1 → 79,0 |  | 47,5 → 28,8 | 11,2 → 2,5 | 5,1 → 6,1 | 4,0 → 4,0 | 3,4 → 3,5 | 0,0 → 99,1 |
| Phàm thể (1 thú) | 2.400 | 37,5 → 31,8 | -5,7 | 31,1 → 26,4 | 28,9 → 24,2 | 0,0 → 0,0 | 0,0 → 0,0 | 22,6 → 24,6 | 1,1 → 1,0 | 0,6 → 0,6 | 0,0 → 94,1 |
| Phàm thể (5 thú) | 2.400 | 49,9 → 43,8 | -6,1 | 41,1 → 35,9 |  | 0,0 → 0,0 | 0,0 → 0,0 | 18,4 → 20,4 | 3,1 → 3,2 | 2,0 → 2,3 | 0,0 → 96,9 |
| Lệch hệ (1 thú) | 2.400 | 73,7 → 78,6 | +4,9 | 63,1 → 69,8 | 64,0 → 64,7 | 6,2 → 10,0 | 0,0 → 0,0 | 10,5 → 8,9 | 1,1 → 1,0 | 0,7 → 0,7 | 0,0 → 99,5 |
| Lệch hệ (5 thú) | 2.400 | 85,9 → 90,1 | +4,2 | 72,0 → 80,5 |  | 33,8 → 36,2 | 2,5 → 6,2 | 7,2 → 6,1 | 3,0 → 3,0 | 2,2 → 2,4 | 0,0 → 99,8 |

#### Ngự thú Nguyên Anh

| Nhân vật | Số trận mỗi mẫu | Thắng % | Chênh | Hạ địch % | Phép đo cũ % | Sống sau 10 trận không nghỉ % | Sau 20 trận % | Năm dưỡng thương trên 10 trận | Thú ra trận | Thú còn đứng cuối trận | Trận dùng chiêu lệnh % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hợp hệ (1 thú) | 4.800 | 49,8 → 60,1 | +10,3 | 40,8 → 45,2 | 37,4 → 50,1 | 0,6 → 2,5 | 0,0 → 0,0 | 18,5 → 16,0 | 1,0 → 1,1 | 0,7 → 0,4 | 0,0 → 95,1 |
| Hợp hệ (5 thú) | 4.800 | 76,9 → 72,5 | -4,5 | 61,6 → 52,8 |  | 8,8 → 6,2 | 0,0 → 0,0 | 9,4 → 13,0 | 5,0 → 4,0 | 4,2 → 2,1 | 0,0 → 98,8 |
| Phàm thể (1 thú) | 2.400 | 31,3 → 41,5 | +10,3 | 26,8 → 31,5 | 19,0 → 34,2 | 0,0 → 0,0 | 0,0 → 0,0 | 24,7 → 21,7 | 1,0 → 1,1 | 0,7 → 0,4 | 0,0 → 91,8 |
| Phàm thể (5 thú) | 2.400 | 46,9 → 44,6 | -2,3 | 37,5 → 32,0 |  | 0,0 → 0,0 | 0,0 → 0,0 | 19,4 → 21,0 | 4,0 → 3,0 | 2,8 → 1,1 | 0,0 → 96,2 |
| Lệch hệ (1 thú) | 2.400 | 69,8 → 79,6 | +9,9 | 55,3 → 55,8 | 52,8 → 69,7 | 6,2 → 23,8 | 0,0 → 2,5 | 11,3 → 9,5 | 1,0 → 1,1 | 0,8 → 0,4 | 0,0 → 99,8 |
| Lệch hệ (5 thú) | 2.400 | 89,3 → 84,0 | -5,4 | 70,0 → 58,0 |  | 38,8 → 28,8 | 15,0 → 1,2 | 4,5 → 9,8 | 4,0 → 3,0 | 3,5 → 1,4 | 0,0 → 99,9 |

#### Ngự thú Hóa Thần

| Nhân vật | Số trận mỗi mẫu | Thắng % | Chênh | Hạ địch % | Phép đo cũ % | Sống sau 10 trận không nghỉ % | Sau 20 trận % | Năm dưỡng thương trên 10 trận | Thú ra trận | Thú còn đứng cuối trận | Trận dùng chiêu lệnh % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hợp hệ (1 thú) | 2.400 | 43,6 → 26,0 | -17,6 | 40,1 → 25,1 | 18,2 → 13,3 | 0,0 → 0,0 | 0,0 → 0,0 | 20,3 → 26,4 | 1,2 → 1,0 | 0,9 → 0,4 | 0,0 → 97,2 |
| Hợp hệ (5 thú) | 2.400 | 70,6 → 45,8 | -24,8 | 61,8 → 39,7 |  | 1,2 → 0,0 | 0,0 → 0,0 | 11,3 → 19,9 | 5,0 → 5,0 | 4,5 → 3,1 | 0,0 → 98,9 |
| Phàm thể (1 thú) | 1.200 | 18,3 → 11,1 | -7,2 | 17,7 → 11,0 | 7,4 → 6,5 | 0,0 → 0,0 | 0,0 → 0,0 | 29,1 → 31,5 | 1,0 → 1,0 | 0,6 → 0,5 | 0,0 → 88,8 |
| Phàm thể (5 thú) | 1.200 | 33,3 → 21,1 | -12,2 | 29,6 → 20,0 |  | 0,0 → 0,0 | 0,0 → 0,0 | 23,8 → 28,0 | 4,1 → 4,0 | 3,1 → 2,4 | 0,0 → 94,1 |
| Lệch hệ (1 thú) | 1.200 | 60,2 → 46,9 | -13,2 | 53,6 → 41,3 | 27,0 → 26,7 | 0,0 → 0,0 | 0,0 → 0,0 | 14,7 → 19,5 | 1,1 → 1,0 | 0,9 → 0,4 | 0,0 → 99,3 |
| Lệch hệ (5 thú) | 1.200 | 80,6 → 63,8 | -16,8 | 69,1 → 51,6 |  | 10,0 → 2,5 | 0,0 → 0,0 | 7,5 → 14,0 | 4,0 → 4,0 | 3,7 → 2,2 | 0,0 → 99,8 |

### Mẫu đồ dễ kiếm gồm gì, lấy ở đâu

Tần suất đếm bằng hàm bày kệ của game trên 226 cặp nơi và tiệm. Món ghi **Khó kiếm** không thường có ở tiệm cố định nào.

#### Huyết tu Nguyên Anh

| Món | Vai | Cơ chế | Nguồn đo được | Món thay | Đang có món này thì dùng thay |
| --- | --- | --- | --- | --- | --- |
| Huyết Thần Tái Tạo | Hộ thân | đốt ma niệm | Tiệm: Phân hội Vạn Bảo, Hắc thị, Phường thị tu sĩ (cả bản đồ khoảng 0,6 tiệm mỗi năm) |  |  |
| Huyết Nguyệt Liêm | Chiêu chủ lực | nổ chảy máu | Tiệm: Phân hội Vạn Bảo, Hắc thị, Phường thị tu sĩ (cả bản đồ khoảng 0,9 tiệm mỗi năm) | Huyết Bạo Chỉ |  |
| Huyết Hải Chân Kinh | Tâm pháp | nâng trần huyết nguyên | Tiệm: Phân hội Vạn Bảo, Hắc thị, Thư viện (cả bản đồ khoảng 0,7 tiệm mỗi năm) |  |  |
| Xích Huyết Thuẫn | Hộ thân | tiêu huyết nguyên | Tiệm: Hắc thị, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 2,2 tiệm mỗi năm) |  |  |
| Huyết Mang Kinh | Chiêu chủ lực | chồng chảy máu | Tiệm: Phân hội Vạn Bảo, Hắc thị, Phường thị tu sĩ (cả bản đồ khoảng 0,6 tiệm mỗi năm) | Xích Luyện Ma Đao, Thực Huyết Liêm, Huyết Ảnh Chỉ, Huyết Hỏa Châm, Huyết Trảo Công |  |
| Thái Thượng Huyền Thủy Kinh | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Thư viện (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Dạ Ẩn Tâm Kinh, Chính Tâm Thành Ý Kinh, Huyết Hà Ma Kinh, Độ Kiếp Lôi Kinh |  |
| Bát Bảo Kim Chung | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Huyền Băng Bảo Kính, Bồ Đề Niệm Châu, Huyền Vũ Thuẫn, Hồi Âm Thuẫn, Tụ Huyết Hồ Lô | Bích Thiềm Bội |
| Lưu Vân Quyết | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 0,9 tiệm mỗi năm) | Liệt Dương Luyện Thể, Dạ Ẩn Tâm Kinh, Chính Tâm Thành Ý Kinh, Độ Kiếp Lôi Kinh |  |
| Minh Phủ Lệnh | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,3 tiệm mỗi năm) | Bồ Đề Niệm Châu, Hộ Tâm Nội Giáp, Cửu U Ma Châu, Tụ Huyết Hồ Lô, Thiên Công Hạp | Âm Ti Ấn |
| Thu Mệnh Tâm Kinh | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Chính Tâm Thành Ý Kinh, Dạ Ẩn Tâm Kinh, Liệt Dương Luyện Thể, Bát Nhã Tâm Kinh, Bất Diệt Huyết Kinh | Thần Tiêu Lôi Kinh, Thanh Đế Trường Xuân Kinh |
| Vô Ảnh Ngoa (thêm khi còn ô) | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,1 tiệm mỗi năm) |  |  |
| Hỏa Thổ Đồng Nguyên Kinh (thêm khi còn ô) | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 0,9 tiệm mỗi năm) |  |  |
| Vạn Độc Kim Thân (thêm khi còn ô) | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Hắc thị, Thư viện (cả bản đồ khoảng 0,6 tiệm mỗi năm) |  |  |

Món khó kiếm của mẫu đầy đủ: Xích Luyện Ma Đao, Bất Diệt Huyết Kinh, Thần Tiêu Lôi Kinh (thêm: Âm Ti Ấn, Bích Thiềm Bội, Thanh Đế Trường Xuân Kinh).

#### Huyết tu Hóa Thần

| Món | Vai | Cơ chế | Nguồn đo được | Món thay | Đang có món này thì dùng thay |
| --- | --- | --- | --- | --- | --- |
| Huyết Thần Tái Tạo | Hộ thân | đốt ma niệm | Tiệm: Phân hội Vạn Bảo, Hắc thị, Phường thị tu sĩ (cả bản đồ khoảng 0,6 tiệm mỗi năm) | Huyết Giáp Ma Công, Huyết Sát Phiên, Hóa Huyết Đại Pháp |  |
| Huyết Hải Chân Kinh | Tâm pháp | nâng trần huyết nguyên | Tiệm: Phân hội Vạn Bảo, Hắc thị, Thư viện (cả bản đồ khoảng 0,7 tiệm mỗi năm) | Dưỡng Huyết Quyết |  |
| Xích Huyết Thuẫn | Hộ thân | tiêu huyết nguyên | Tiệm: Hắc thị, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 2,2 tiệm mỗi năm) | Tụ Huyết Hồ Lô |  |
| Huyết Nguyệt Liêm | Chiêu chủ lực | nổ chảy máu | Tiệm: Phân hội Vạn Bảo, Hắc thị, Phường thị tu sĩ (cả bản đồ khoảng 0,9 tiệm mỗi năm) |  |  |
| Huyết Hỏa Châm | Chiêu chủ lực | chồng chảy máu | Tiệm: Tiệm quan tài, Lò rèn, Hắc thị (cả bản đồ khoảng 3,4 tiệm mỗi năm) | Huyết Tuyền Ma Bình, Thực Huyết Liêm, Huyết Ảnh Chỉ, Huyết Mang Kinh, Huyết Trảo Công | Tu La Sát Kiếm |
| Thứ Huyết Trâm | Chiêu chủ lực | chồng chảy máu | Tiệm: Tiệm quan tài, Hắc thị, Lò rèn (cả bản đồ khoảng 3,1 tiệm mỗi năm) | Huyết Ảnh Chỉ, Huyết Mang Kinh, Huyết Phược Chú |  |
| Tam Dương Kinh | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Chính Tâm Thành Ý Kinh, Huyết Hà Ma Kinh, Đoạt Nguyên Ma Kinh, Dạ Ẩn Tâm Kinh |  |
| Liệt Dương Luyện Thể | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Thư viện (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Huyết Hà Ma Kinh, Chính Tâm Thành Ý Kinh, Hàn Đàm Kinh |  |
| Vô Ảnh Ngoa | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Huyết Mang Kinh, Thực Huyết Liêm, Huyết Trảo Công, Âm Cốt Kiếm |  |
| Thiên Diện Pháp Y | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Lò rèn, Phường thị tu sĩ (cả bản đồ khoảng 1,2 tiệm mỗi năm) | Bỉ Ngạn Trâm, Thái Cổ Yêu Đan, Bí Hí Trấn Bi, Hồi Âm Thuẫn, Bát Bảo Kim Chung |  |
| Bát Nhã Tâm Kinh | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Thư viện (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Chính Tâm Thành Ý Kinh, Hàn Đàm Kinh, Bất Diệt Huyết Kinh, Dạ Ẩn Tâm Kinh, Dưỡng Huyết Quyết | Kiến Mộc Thiên Kinh, Khai Vật Chân Kinh |
| Hỗn Nguyên Luyện Thể Kinh (thêm khi còn ô) | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 1,0 tiệm mỗi năm) |  |  |
| Phệ Huyết Ma Đao (thêm khi còn ô) | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Hắc thị, Phường thị tu sĩ (cả bản đồ khoảng 1,0 tiệm mỗi năm) |  |  |
| Long Tượng Bá Thể (thêm khi còn ô) | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 0,9 tiệm mỗi năm) |  |  |

Món khó kiếm của mẫu đầy đủ: Tu La Sát Kiếm, Huyết Tuyền Ma Bình, Bất Diệt Huyết Kinh, Thái Cổ Yêu Đan, Kiến Mộc Thiên Kinh, Khai Vật Chân Kinh (thêm: Bỉ Ngạn Trâm, Cửu Phẩm Liên Đài, Cửu U Hàn Ma Kinh).

#### Ngự thú Kết Đan

| Món | Vai | Cơ chế | Nguồn đo được | Món thay | Đang có món này thì dùng thay |
| --- | --- | --- | --- | --- | --- |
| Phục Thú Ấn Quyết | Hộ thân | chiêu lệnh cho thú | Tiệm: Thư viện, Phường thị tu sĩ, Phân hội Vạn Bảo (cả bản đồ khoảng 1,1 tiệm mỗi năm) |  |  |
| Dưỡng Thú Quyết | Tâm pháp | tâm pháp mở Kết khế thú | **Khó kiếm.** Tiệm cố định không thường bán; Sự kiện: Chợ đêm thú cổ | Bách Thú Thông Ngữ, Mục Yêu Kinh, Vạn Thú Quy Tông |  |
| Thanh Nang Dược Kinh | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Lăng Ba Ngự Phong Kinh, Độ Kiếp Lôi Kinh, Hàn Đàm Kinh, Lẫm Đông Quyết |  |
| Khu Khôi Thuật | Chiêu chủ lực |  | Bán sẵn: Lầu cơ quan (5 nơi) |  |  |
| Hư Ảnh Quyết | Tâm pháp |  | Tiệm: Phường thị tu sĩ, Thư viện, Phân hội Vạn Bảo (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Hàn Đàm Kinh, Chính Tâm Thành Ý Kinh, Hỏa Thổ Đồng Nguyên Kinh |  |
| Phá Giáp Toản | Chiêu chủ lực |  | Tiệm: Phường thị tu sĩ, Lò rèn, Phân hội Vạn Bảo (cả bản đồ khoảng 1,5 tiệm mỗi năm) | Khô Mạch Chỉ, Âm Triều Chưởng, Băng Phách Thần Châm, Ngự Thú Ấn, Kim Giao Tiễn |  |
| Triền Hồn Ti | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Liệt Dương Thần Kích, La Hán Kim Châu, Đảo Hải Chùy, Vạn Yêu Phiên, Bàn Sơn Ấn |  |
| Vô Ảnh Ngoa | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Khu Yêu Tiên, Băng Phách Thần Châm |  |
| Cổ Thụ Quyền (thêm khi còn ô) | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 1,0 tiệm mỗi năm) |  |  |

Món khó kiếm của mẫu đầy đủ: Dưỡng Thú Quyết, Dược Vương Mộc Tâm, Khu Yêu Tiên, Thú Cốt Địch.

#### Ngự thú Nguyên Anh

| Món | Vai | Cơ chế | Nguồn đo được | Món thay | Đang có món này thì dùng thay |
| --- | --- | --- | --- | --- | --- |
| Dưỡng Thú Quyết | Tâm pháp | tâm pháp mở Kết khế thú | **Khó kiếm.** Tiệm cố định không thường bán; Sự kiện: Chợ đêm thú cổ | Bách Thú Thông Ngữ, Vạn Thú Quy Tông |  |
| Phục Thú Ấn Quyết | Hộ thân | chiêu lệnh cho thú | Tiệm: Thư viện, Phường thị tu sĩ, Phân hội Vạn Bảo (cả bản đồ khoảng 1,1 tiệm mỗi năm) |  |  |
| Lưu Vân Quyết | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 0,9 tiệm mỗi năm) |  |  |
| Bát Bảo Kim Chung | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,1 tiệm mỗi năm) |  |  |
| Ngưng Huyết Châu | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Lò rèn, Phường thị tu sĩ (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Huyền Băng Bảo Kính, Khí Linh Bảo Giám |  |
| Liệt Dương Thần Kích | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,3 tiệm mỗi năm) | Khô Mạch Chỉ, Cổ Thụ Quyền |  |
| Ngự Thú Ấn | Chiêu chủ lực |  | Bán sẵn: Lều thuộc da (76 nơi, 360 linh thạch) | Cổ Thụ Quyền, Vạn Yêu Phiên, Băng Phách Thần Châm, Khu Yêu Tiên, Khô Mạch Chỉ |  |
| Khu Khôi Thuật | Chiêu chủ lực |  | Bán sẵn: Lầu cơ quan (5 nơi) |  |  |
| Hỏa Thổ Đồng Nguyên Kinh | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 0,9 tiệm mỗi năm) | Liệt Dương Luyện Thể, Dạ Ẩn Tâm Kinh |  |
| Lăng Hư Quyết | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Đoán Hỏa Chân Kinh, Bát Nhã Tâm Kinh, Hỏa Phượng Niết Bàn Kinh, Thú Hoàng Chân Kinh |  |
| Kim Lan Cà Sa (thêm khi còn ô) | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,2 tiệm mỗi năm) |  |  |

Món khó kiếm của mẫu đầy đủ: Thú Hoàng Chân Kinh, Huyền Nham Chân Kinh, Liệt Hổ Đao, Liệt Diễm Hộ Thân Quyết, Bách Thú Linh Bài, Khu Yêu Tiên, Thú Cốt Địch, Ngự Thú Hoàn (thêm: Dưỡng Thú Quyết).

#### Ngự thú Hóa Thần

| Món | Vai | Cơ chế | Nguồn đo được | Món thay | Đang có món này thì dùng thay |
| --- | --- | --- | --- | --- | --- |
| Mục Yêu Kinh | Tâm pháp | tâm pháp mở Kết khế thú | **Khó kiếm.** Tiệm cố định không thường bán; Sự kiện: Chợ đêm thú cổ | Vạn Thú Quy Tông, Bách Thú Thông Ngữ, Thú Hoàng Chân Kinh |  |
| Phục Thú Ấn Quyết | Hộ thân | chiêu lệnh cho thú | Tiệm: Thư viện, Phường thị tu sĩ, Phân hội Vạn Bảo (cả bản đồ khoảng 1,1 tiệm mỗi năm) |  |  |
| Khu Khôi Thuật | Chiêu chủ lực |  | Bán sẵn: Lầu cơ quan (5 nơi) |  |  |
| Thu Mệnh Tâm Kinh | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Thư viện, Phường thị tu sĩ (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Hỏa Thổ Đồng Nguyên Kinh, Cao Sơn Lưu Thủy, Lăng Ba Ngự Phong Kinh, Bát Nhã Tâm Kinh, Đoán Hỏa Chân Kinh |  |
| Hộ Tâm Nội Giáp | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Kim Lan Cà Sa, Khí Linh Bảo Giám, Long Tượng Bá Thể, Bách Thú Linh Bài, Kim Lân Hải Bàn |  |
| Bát Bảo Kim Chung | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Khí Linh Bảo Giám, Hồi Âm Thuẫn, Long Tượng Bá Thể, Huyền Vũ Thuẫn |  |
| Hư Ảnh Quyết | Tâm pháp |  | Tiệm: Phường thị tu sĩ, Thư viện, Phân hội Vạn Bảo (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Lẫm Đông Quyết, Hỗn Nguyên Luyện Thể Kinh, Bát Nhã Tâm Kinh, Hàn Đàm Kinh |  |
| La Hán Kim Châu | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Lò rèn, Phường thị tu sĩ (cả bản đồ khoảng 1,0 tiệm mỗi năm) | Khốn Yêu Tác, Phá Sơn Thần Quyền, Vạn Yêu Phiên, Đảo Hải Chùy, Bàn Sơn Ấn |  |
| Thông Tý Kim Côn | Chiêu chủ lực |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,2 tiệm mỗi năm) | Cổ Thụ Quyền, Hỗn Thiên Lăng, Ngự Thú Hoàn, Xích Diễm Thần Châm, Băng Phách Thần Châm |  |
| Liệt Dương Luyện Thể | Tâm pháp |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Thư viện (cả bản đồ khoảng 1,1 tiệm mỗi năm) | Hỏa Phượng Niết Bàn Kinh, Bát Nhã Tâm Kinh, Hỗn Nguyên Luyện Thể Kinh, Hạo Nhiên Chân Kinh, Chính Tâm Thành Ý Kinh |  |
| Huyền Băng Bảo Kính (thêm khi còn ô) | Hộ thân |  | Tiệm: Phân hội Vạn Bảo, Phường thị tu sĩ, Lò rèn (cả bản đồ khoảng 1,2 tiệm mỗi năm) |  |  |

Món khó kiếm của mẫu đầy đủ: Thú Hoàng Chân Kinh, Dưỡng Thú Quyết, Cao Sơn Lưu Thủy, Hạo Nhiên Chân Kinh, Hỗn Thiên Lăng, Yêu Hoàng Phiên, Xích Diễm Thần Châm, Phá Sơn Thần Quyền, Bách Thú Linh Bài, Ngự Thú Hoàn, Khốn Yêu Tác.

### Chỗ mẫu đồ dễ kiếm thua mẫu đầy đủ

Tụt mạnh là giảm từ 10 điểm trở lên ở tỷ lệ thắng, hạ được địch hoặc sống sót. Đối thủ xếp theo mức tụt, tỷ lệ ghi mẫu đầy đủ → đồ dễ kiếm. Mỗi hàng chỉ gặp một đối thủ từ 10 tới 85 lần, nên tỷ lệ của từng đối thủ dao động nhiều, chỉ dùng để biết chỗ yếu.

| Ô và nhân vật | Chênh thắng | Chênh hạ được địch | Chênh sống sau 10 trận không nghỉ | Số lưới thắng ít hơn | Tụt mạnh | Đối thủ tụt mạnh nhất |
| --- | --- | --- | --- | --- | --- | --- |
| Huyết tu Nguyên Anh, hợp hệ | -0,5 | -4,7 | +1,2 | 20/40 | không | U Minh Quỷ Mẫu 93% → 77%; Ám Tôn Hắc Uyên 94% → 79% |
| Huyết tu Nguyên Anh, phàm thể | +20,2 | +15,0 | 0,0 | 0/20 | không | không đối thủ nào |
| Huyết tu Nguyên Anh, lệch hệ | +7,6 | +3,5 | +22,5 | 1/20 | không | không đối thủ nào |
| Huyết tu Hóa Thần, hợp hệ | -5,2 | -3,2 | 0,0 | 31/40 | không | Thiên Công Chân Quân 68% → 48%; Chính Khí Chân Quân 33% → 17%; Xích Hà Chân Quân 22% → 6%; Dẫn Lôi Trụ Linh 77% → 62%; và 5 đối thủ khác |
| Huyết tu Hóa Thần, phàm thể | -2,0 | -2,2 | 0,0 | 12/20 | không | Cửu Dực Thiên Ngô 24% → 9%; Thiên Huyễn Hồ 57% → 43%; Đào Ngột Dư Duệ 45% → 33% |
| Huyết tu Hóa Thần, lệch hệ | -3,0 | -2,5 | 0,0 | 11/20 | không | Thiên Công Chân Quân 39% → 19%; Dẫn Lôi Trụ Linh 81% → 64%; Xích Hà Chân Quân 25% → 8%; Bích Lân Mãng 92% → 76%; và 3 đối thủ khác |
| Ngự thú Kết Đan, hợp hệ (1 thú) | -7,2 | -4,6 | -3,8 | 67/80 | không | Huyết Sát Chân Truyền 67% → 35%; Thiết Giáp Âm Binh 96% → 66%; Kim Giác Tê 80% → 53%; Mộc Sư Lâm Chướng 51% → 24%; và 22 đối thủ khác |
| Ngự thú Kết Đan, hợp hệ (5 thú) | -5,3 | -4,2 | -18,7 | 63/80 | **sống sau 10 trận** | Kim Đạo Võ Tăng 79% → 42%; Phù Sư Thiên Lôi 65% → 37%; Thủ Lũy Tướng 81% → 60%; Băng Sư Huyền Minh 87% → 67%; và 18 đối thủ khác |
| Ngự thú Kết Đan, phàm thể (1 thú) | -5,7 | -4,7 | 0,0 | 31/40 | không | Kiếm Linh 91% → 50%; Đồng Hạc Khôi 50% → 17%; Quỷ Đầu Chương 75% → 43%; Hàn Nguyệt Phách 72% → 41%; và 25 đối thủ khác |
| Ngự thú Kết Đan, phàm thể (5 thú) | -6,1 | -5,2 | 0,0 | 29/40 | không | Họa Bì Quỷ 97% → 66%; Kim Giác Tê 61% → 30%; Truy Phong Ưng 87% → 57%; Đồng Hạc Khôi 50% → 22%; và 26 đối thủ khác |
| Ngự thú Kết Đan, lệch hệ (1 thú) | +4,9 | +6,6 | +3,8 | 6/40 | không | Ngọc Tủy Tinh 76% → 60%; Thiết Phiến Thư Sinh 82% → 68%; Hàn Nguyệt Phách 92% → 79%; Cương Thi Tướng 52% → 41%; và 2 đối thủ khác |
| Ngự thú Kết Đan, lệch hệ (5 thú) | +4,2 | +8,4 | +2,4 | 8/40 | không | Chân truyền Kết Đan 95% → 81%; Kim Giác Tê 83% → 70%; Ngọc Tủy Tinh 84% → 72% |
| Ngự thú Nguyên Anh, hợp hệ (1 thú) | +10,3 | +4,4 | +1,9 | 14/80 | không | không đối thủ nào |
| Ngự thú Nguyên Anh, hợp hệ (5 thú) | -4,5 | -8,8 | -2,6 | 50/80 | không | Ly Long 73% → 44%; Ngũ Độc Trưởng Lão 71% → 43%; Trấn Uyên Giao 94% → 70%; Phù Tôn Cửu Tiêu 83% → 66%; và 10 đối thủ khác |
| Ngự thú Nguyên Anh, phàm thể (1 thú) | +10,3 | +4,7 | 0,0 | 7/40 | không | không đối thủ nào |
| Ngự thú Nguyên Anh, phàm thể (5 thú) | -2,3 | -5,5 | 0,0 | 20/40 | không | Băng Tôn Vạn Tái 79% → 52%; Thanh Loan 57% → 31%; Phong Tôn Quyển Vân 22% → 0%; Âm Hòe Thụ Ma 73% → 52%; và 12 đối thủ khác |
| Ngự thú Nguyên Anh, lệch hệ (1 thú) | +9,9 | +0,5 | +17,6 | 6/40 | không | Mộc Tôn Cổ Thụ 91% → 78%; Ly Long 67% → 57% |
| Ngự thú Nguyên Anh, lệch hệ (5 thú) | -5,4 | -12,0 | -10,0 | 33/40 | **hạ được địch, sống sau 10 trận** | Huyết Tôn Phệ Hải 68% → 29%; Ly Long 88% → 60%; Bối Sơn Quy 77% → 51%; Hợp Hoan Lão Quái 65% → 43%; và 12 đối thủ khác |
| Ngự thú Hóa Thần, hợp hệ (1 thú) | -17,6 | -15,0 | 0,0 | 40/40 | **thắng, hạ được địch** | Cổ Chiến Khôi Tướng 60% → 15%; Dẫn Lôi Trụ Linh 53% → 24%; Chu Thiên Chân Quân 30% → 3%; Cửu Dực Thiên Ngô 60% → 33%; và 21 đối thủ khác |
| Ngự thú Hóa Thần, hợp hệ (5 thú) | -24,8 | -22,1 | -1,2 | 40/40 | **thắng, hạ được địch** | Kiếm Tâm Chân Quân 68% → 4%; Canh Kim Chân Quân 58% → 11%; Thiên Mị Hộ Pháp 68% → 22%; Cổ Vương Hộ Pháp 55% → 10%; và 22 đối thủ khác |
| Ngự thú Hóa Thần, phàm thể (1 thú) | -7,2 | -6,7 | 0,0 | 17/20 | không | Cổ Chiến Khôi Tướng 38% → 11%; Đào Ngột Dư Duệ 53% → 26%; Bạch Mi Viên Tôn 61% → 39%; Dẫn Lôi Trụ Linh 24% → 3%; và 8 đối thủ khác |
| Ngự thú Hóa Thần, phàm thể (5 thú) | -12,2 | -9,6 | 0,0 | 18/20 | **thắng** | Chu Thiên Chân Quân 37% → 8%; Liệt Không Ưng 61% → 36%; Thiên Mị Hộ Pháp 24% → 0%; Thôn Sa Cự Trùng 43% → 20%; và 18 đối thủ khác |
| Ngự thú Hóa Thần, lệch hệ (1 thú) | -13,2 | -12,2 | 0,0 | 20/20 | **thắng, hạ được địch** | Cổ Chiến Khôi Tướng 94% → 52%; Kiếm Tâm Chân Quân 47% → 5%; Canh Kim Chân Quân 58% → 18%; Thi Vương Hộ Pháp 37% → 3%; và 13 đối thủ khác |
| Ngự thú Hóa Thần, lệch hệ (5 thú) | -16,8 | -17,5 | -7,5 | 20/20 | **thắng, hạ được địch** | Kiếm Tâm Chân Quân 89% → 29%; Huyền Hoàng Chân Quân 68% → 27%; Tốn Phong Chân Quân 62% → 21%; Thi Vương Hộ Pháp 71% → 32%; và 15 đối thủ khác |

### Chấm từng điều kiện của luật mặc định

Chấm lại từ số đo cũ. Số thú trung bình của một chuỗi không chứng minh từng trận đều có thú. Cấu hình lưu theo từng cặp hướng tu và cảnh giới. Lựa chọn cũ thiếu địa chỉ cặp nên dùng mặc định cho tới khi người chơi chọn lại.

#### Huyết tu Nguyên Anh

| Điều kiện | Kết quả | Số đo |
| --- | --- | --- |
| Tỷ lệ thắng hợp hệ: giảm không quá 10 điểm | đạt | chênh -0,5 |
| Tỷ lệ thắng hợp hệ: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -1,7 tới +0,7 |
| Tỷ lệ hạ được địch hợp hệ: giảm không quá 10 điểm | đạt | chênh -4,7 |
| Tỷ lệ hạ được địch hợp hệ: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -6,8 tới -2,4 |
| Tỷ lệ thắng, phép đo cũ hợp hệ: giảm không quá 10 điểm | đạt | chênh -2,0 |
| Tỷ lệ thắng, phép đo cũ hợp hệ: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -3,0 tới -0,9 |
| Đủ món cho từng chức năng của phái | đạt | đủ 6 |
| Tiêu huyết nguyên ở ít nhất nửa số trận | đạt | 66,1% |
| Lượt vượt trần ma niệm không cao hơn mẫu đầy đủ quá 10 điểm | đạt | mẫu đầy đủ 75,0%, đồ dễ kiếm 78,4% |
| Món chính khó kiếm ít hơn mẫu đầy đủ | đạt | 0 so với 3 |
| Sống sau 10 trận không nghỉ hợp hệ: không giảm | đạt | 63,8% → 65,0% |
| Sống sau 20 trận không nghỉ hợp hệ: không giảm | đạt | 22,5% → 26,2% |

#### Huyết tu Hóa Thần

| Điều kiện | Kết quả | Số đo |
| --- | --- | --- |
| Tỷ lệ thắng hợp hệ: giảm không quá 10 điểm | đạt | chênh -5,2 |
| Tỷ lệ thắng hợp hệ: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -7,2 tới -3,3 |
| Tỷ lệ hạ được địch hợp hệ: giảm không quá 10 điểm | đạt | chênh -3,2 |
| Tỷ lệ hạ được địch hợp hệ: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -5,0 tới -1,4 |
| Tỷ lệ thắng, phép đo cũ hợp hệ: giảm không quá 10 điểm | đạt | chênh -6,6 |
| Tỷ lệ thắng, phép đo cũ hợp hệ: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -8,8 tới -4,4 |
| Đủ món cho từng chức năng của phái | đạt | đủ 6 |
| Tiêu huyết nguyên ở ít nhất nửa số trận | đạt | 97,9% |
| Lượt vượt trần ma niệm không cao hơn mẫu đầy đủ quá 10 điểm | đạt | mẫu đầy đủ 67,9%, đồ dễ kiếm 9,7% |
| Món chính khó kiếm ít hơn mẫu đầy đủ | đạt | 0 so với 6 |
| Sống sau 10 trận không nghỉ hợp hệ: không giảm | đạt | 0,0% → 0,0% |
| Sống sau 20 trận không nghỉ hợp hệ: không giảm | đạt | 0,0% → 0,0% |

#### Ngự thú Kết Đan

| Điều kiện | Kết quả | Số đo |
| --- | --- | --- |
| Tỷ lệ thắng hợp hệ, chuồng 1 thú: giảm không quá 10 điểm | đạt | chênh -7,2 |
| Tỷ lệ thắng hợp hệ, chuồng 1 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -8,9 tới -5,5 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 1 thú: giảm không quá 10 điểm | đạt | chênh -4,6 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 1 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -6,5 tới -2,7 |
| Tỷ lệ thắng hợp hệ, chuồng 5 thú: giảm không quá 10 điểm | đạt | chênh -5,3 |
| Tỷ lệ thắng hợp hệ, chuồng 5 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -6,6 tới -4,1 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 5 thú: giảm không quá 10 điểm | đạt | chênh -4,2 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 5 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -6,0 tới -2,4 |
| Đủ món cho từng chức năng của phái | đạt | đủ 2 |
| Có thú từng trận chung khi mẫu đầy đủ có thú | chưa xác minh | Thiếu số từng trận trong dữ liệu cũ |
| Dùng chiêu lệnh cho thú ở ít nhất nửa số trận | đạt | 98,5%, 99,1% |
| Món chính khó kiếm ít hơn mẫu đầy đủ | đạt | 1 so với 4 |
| Sống sau 10 trận không nghỉ hợp hệ, chuồng 1 thú: không giảm | không đạt | 6,9% → 3,1% |
| Sống sau 20 trận không nghỉ hợp hệ, chuồng 1 thú: không giảm | đạt | 0,0% → 0,0% |
| Sống sau 10 trận không nghỉ hợp hệ, chuồng 5 thú: không giảm | không đạt | 47,5% → 28,8% |
| Sống sau 20 trận không nghỉ hợp hệ, chuồng 5 thú: không giảm | không đạt | 11,2% → 2,5% |

#### Ngự thú Nguyên Anh

| Điều kiện | Kết quả | Số đo |
| --- | --- | --- |
| Tỷ lệ thắng hợp hệ, chuồng 1 thú: giảm không quá 10 điểm | đạt | chênh +10,3 |
| Tỷ lệ thắng hợp hệ, chuồng 1 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ +7,9 tới +12,8 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 1 thú: giảm không quá 10 điểm | đạt | chênh +4,4 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 1 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ +2,4 tới +6,3 |
| Tỷ lệ thắng hợp hệ, chuồng 5 thú: giảm không quá 10 điểm | đạt | chênh -4,5 |
| Tỷ lệ thắng hợp hệ, chuồng 5 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | đạt | từ -6,5 tới -2,5 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 5 thú: giảm không quá 10 điểm | đạt | chênh -8,8 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 5 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | **không đạt** | từ -11,1 tới -6,6 |
| Đủ món cho từng chức năng của phái | đạt | đủ 2 |
| Có thú từng trận chung khi mẫu đầy đủ có thú | chưa xác minh | Thiếu số từng trận trong dữ liệu cũ |
| Dùng chiêu lệnh cho thú ở ít nhất nửa số trận | đạt | 95,1%, 98,8% |
| Món chính khó kiếm ít hơn mẫu đầy đủ | đạt | 1 so với 8 |
| Sống sau 10 trận không nghỉ hợp hệ, chuồng 1 thú: không giảm | đạt | 0,6% → 2,5% |
| Sống sau 20 trận không nghỉ hợp hệ, chuồng 1 thú: không giảm | đạt | 0,0% → 0,0% |
| Sống sau 10 trận không nghỉ hợp hệ, chuồng 5 thú: không giảm | không đạt | 8,8% → 6,2% |
| Sống sau 20 trận không nghỉ hợp hệ, chuồng 5 thú: không giảm | đạt | 0,0% → 0,0% |

#### Ngự thú Hóa Thần

| Điều kiện | Kết quả | Số đo |
| --- | --- | --- |
| Tỷ lệ thắng hợp hệ, chuồng 1 thú: giảm không quá 10 điểm | **không đạt** | chênh -17,6 |
| Tỷ lệ thắng hợp hệ, chuồng 1 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | **không đạt** | từ -20,0 tới -15,3 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 1 thú: giảm không quá 10 điểm | **không đạt** | chênh -15,0 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 1 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | **không đạt** | từ -17,2 tới -12,9 |
| Tỷ lệ thắng hợp hệ, chuồng 5 thú: giảm không quá 10 điểm | **không đạt** | chênh -24,8 |
| Tỷ lệ thắng hợp hệ, chuồng 5 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | **không đạt** | từ -27,6 tới -22,0 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 5 thú: giảm không quá 10 điểm | **không đạt** | chênh -22,1 |
| Tỷ lệ hạ được địch hợp hệ, chuồng 5 thú: cận xấu của khoảng tin cậy 95% trong 10 điểm | **không đạt** | từ -24,2 tới -20,0 |
| Đủ món cho từng chức năng của phái | đạt | đủ 2 |
| Có thú từng trận chung khi mẫu đầy đủ có thú | chưa xác minh | Thiếu số từng trận trong dữ liệu cũ |
| Dùng chiêu lệnh cho thú ở ít nhất nửa số trận | đạt | 97,2%, 98,9% |
| Món chính khó kiếm ít hơn mẫu đầy đủ | đạt | 1 so với 11 |
| Sống sau 10 trận không nghỉ hợp hệ, chuồng 1 thú: không giảm | đạt | 0,0% → 0,0% |
| Sống sau 20 trận không nghỉ hợp hệ, chuồng 1 thú: không giảm | đạt | 0,0% → 0,0% |
| Sống sau 10 trận không nghỉ hợp hệ, chuồng 5 thú: không giảm | không đạt | 1,2% → 0,0% |
| Sống sau 20 trận không nghỉ hợp hệ, chuồng 5 thú: không giảm | đạt | 0,0% → 0,0% |

<!-- /bang -->

### Hai chiêu lệnh trong mẫu Ngự thú

- **Khu Khôi Thuật** là món của phái khôi lỗi, nhưng lệnh hợp kích của nó gọi mọi đồng hành đang đứng trên sân, kể cả linh thú, và dùng được khi chỉ có một thú. Món bán sẵn quanh năm ở Lầu cơ quan (5 nơi). Đã vào tiệm này bằng nút của game với nhân vật chính đạo ở Kết Đan: món có trên kệ, giá 1.164 linh thạch, không bị khóa.
- **Phục Thú Ấn Quyết** là lệnh thúc: thú trên sân tăng 15% sát thương trong 3 lượt. Có một thú trên sân là người chơi bấm được, nhưng Tự chiến đấu của game chỉ dùng khi có từ hai thú. Phép đo cũng đánh theo cách đó, nên số đo ở cỡ chuồng một thú chưa có phần lợi của chiêu này.

### Giới hạn của số đo

- Mẫu dễ kiếm được dò bằng phép đo mới. Mẫu đầy đủ giữ nguyên bản 8.12.11, dò bằng phép đo cũ, nơi linh thú không ra trận. Vì vậy mẫu dễ kiếm có lợi thế. Kết quả chỉ cho biết mẫu dễ kiếm so với mẫu 8.12.11, không cho biết đồ dễ kiếm mạnh hơn đồ hiếm: dò lại bằng phép đo mới thì mẫu đầy đủ có thể mạnh hơn.
- Mỗi ô chỉ đưa một mẫu dễ kiếm sang tập kiểm chứng, nên không có chuyện thử nhiều mẫu rồi chọn mẫu ăn may.
- Khoảng tin cậy chỉ tính dao động giữa các lưới và các trận. Cách xếp món lên lưới cũng đổi kết quả: chỉ đổi cách xáo thứ tự giữa hai lần đo mà mức chênh đã đổi tới 5 điểm ở một hàng. Nút Xếp theo mẫu trong mod có bộ xếp riêng, nên lưới của bạn cũng có thể cho kết quả khác chừng đó.
- Mẫu dễ kiếm được dò khi bước xáo thứ tự còn chưa sửa. Lúc dò chỉ cần so các mẫu với nhau, còn số đo ở trên đều lấy sau khi sửa. Lúc hoàn thiện, công cụ được thêm một bước bỏ món thừa trước khi làm Ngự thú Hóa Thần. Bốn mẫu kia không có món nào như vậy nên không đổi.
- Ba nhân vật không chỉ khác thể chất. Bộ thử của 8.12.11, giữ nguyên ở đây, đặt hợp hệ ở Hậu kỳ, Phàm thể ở Sơ kỳ, lệch hệ ở Đại viên mãn; Huyết tu vào chuỗi với ma niệm bằng 30%, 90%, 50% trần. Phàm thể thắng ít một phần vì thấp tiểu cảnh giới. Chỉ nên so hai mẫu trong cùng một hàng, đừng so các hàng với nhau để kết luận về thể chất.
- Lượt của người chơi do máy đánh của game chọn. Không có đan, bùa, bản mệnh hay đồng đội. Món đã lĩnh ngộ, mọi ô của cảnh giới đã thông.
- Ma niệm không được giải giữa các trận. Chơi thật có đan và chỗ giải ma niệm nên nhẹ hơn. Tự chiến đấu của game còn có ô **Không nạp ma niệm vượt Trần khống ma**, phép đo không bật ô này và chưa đo khi bật. Cả hai mẫu chịu như nhau.
- Thú ngang cảnh giới người, tư chất 2, chọn theo thứ tự cố định. Thú tốt hơn hoặc kém hơn thì tỷ lệ thắng của cả hai mẫu đều đổi.
- Cỡ chuồng là số thú đang nuôi lúc bắt đầu chuỗi. Theo bên được mấy con còn tùy ngự lực, xem cột Thú ra trận. Ngự Thú Ấn và Khốn Yêu Tác bắt được thêm thú trong trận, đúng như game, nên cột Thú ra trận có thể hơn một ở cỡ chuồng một thú.
- 0,5 tiệm mỗi năm là số của cả bản đồ. Dễ kiếm nghĩa là có tiệm bán để đi tới, không phải tiệm nào gần chỗ bạn cũng có.
- Món thay và món của mẫu đầy đủ nên dùng khi đang có được chấm từng món một trên tập dò, chưa đo trên tập kiểm chứng và chưa đo khi thay nhiều món cùng lúc.
- Không gồm boss, Dị Bảo và món riêng của tông.

## Phần 4. Trong mod

- Kinh mạch → Build mẫu và hướng tu, và Tự xếp → Theo build mẫu: có nút chọn **Mẫu đầy đủ** hoặc **Đồ dễ kiếm** ở các ô có đo. Chưa bấm thì mỗi ô theo cột Mặc định ở trên. Lựa chọn lưu ở `CFG.kmMauLoai` (`day` hoặc `de`). Đổi loại mẫu chỉ đổi danh sách gợi ý, không đổi đồ đang gắn hay hướng tu.
- Đang có món của mẫu đầy đủ mà không kém món dễ kiếm ở chỗ đó thì mẫu dễ kiếm dùng luôn món đang có, khỏi bắt tìm thêm. Tâm pháp mở Kết khế chỉ được thay bằng tâm pháp mở cùng loại thú.
- Món còn thiếu ghi một trong các nguồn sau, chắc hơn đứng trước:
  - **✓ Nguồn đã xác minh**: kệ đang mở còn hàng và mua được, bảo khố tông đủ bậc, hoặc đã thuộc bí phương và đủ nguyên liệu chính (luyện vẫn có thể hỏng).
  - 🛒 Có trên kệ đang mở mà chưa mua được (thiếu tiền, túi đầy), hoặc kệ đã thấy trong năm nay mà chưa rõ còn hàng.
  - 🔮 Nguồn chỉ dự đoán: kệ tính trước bằng hàm của game, chưa tới xem.
  - 🔨 Đấu giá, không chắc thắng.
  - Chưa dò thấy nơi đang bán: chỉ ghi nguồn thường gặp, lấy từ số đo ở trên.
- Build mục tiêu dùng cùng cách ghi: đã xác minh, dự đoán, đấu giá, hoặc chưa xác minh.
- Món của cả hai loại mẫu đều được giữ khi bán hoặc nộp, để đổi loại mẫu không mất đồ.
