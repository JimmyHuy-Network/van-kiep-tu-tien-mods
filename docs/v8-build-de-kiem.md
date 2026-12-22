# Build mẫu đồ dễ kiếm cho Huyết tu và Ngự thú

Phạm vi: Huyết tu và Ngự thú ở Kết Đan, Nguyên Anh, Hóa Thần. Mẫu đầy đủ của V8 8.12.11 giữ nguyên, chỉ thêm phương án đồ dễ kiếm.

Mốc so sánh: V8 8.12.11, ZIP sha256 `c43e2a464f4fefdf136e13d5a07de0d914d79dccf194186621b0d87a56ada81e`, main `dd170a0f426b7bfb98fba9146e12eb45eda0703c`. Game 0.3.4b, `index-CC67sGJg.js`, sha256 `d6f5ea4a6df2de886bc7cafd77b00e9c61f9a981fba6a48db6ccbc80ebf549f0`.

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
   - Ngự thú: thú ra trận ở mọi trận mà mẫu đầy đủ đưa được thú ra, có ít nhất một chiêu lệnh cho thú và chiêu đó được dùng ở ít nhất nửa số trận.
5. Số món chính khó kiếm phải ít hơn mẫu đầy đủ.

Không đạt điều nào thì mẫu đầy đủ vẫn là mặc định, mẫu dễ kiếm là lựa chọn người chơi tự bấm, và bảng ghi rõ lý do. Phàm thể, lệch hệ và chuỗi không nghỉ không tham gia luật trên nhưng phải báo riêng, kể cả khi mẫu dễ kiếm thua.

### Đo lại lần hai, vì bước xếp lưới không lặp lại được

Sau khi đo xong cả sáu ô, mình đo lặp lại 4 lưới đầu của hai ô để kiểm chính phép đo. Trong 24 lượt có 16 lượt trùng từng trận, 8 lượt lệch.

Nguyên nhân nằm ở `HY.place`: bước này xáo thứ tự món bằng một hàm so sánh gọi thẳng số ngẫu nhiên. Số lần so sánh đổi khi trình duyệt tối ưu mã, nên cùng seed mà vài giây đầu của mỗi trang lại ra thứ tự khác. Lưới xếp ra vẫn hợp lệ và hai mẫu chịu như nhau, nhưng chạy lại thì không ra đúng con số cũ. Đã sửa bằng cách gán sẵn một số ngẫu nhiên cho từng món rồi mới sắp.

Chốt trước khi chạy lần hai:

- Đo lại cả sáu ô, hai mẫu trong cùng một trang, giữ nguyên lưới, đối thủ, thế giới, seed và luật ở trên. Mẫu dễ kiếm giữ nguyên, không dò lại.
- Lần hai là kết quả chính thức của mọi ô, kể cả khi xấu hơn hoặc đổi kết luận. Kết quả lần một vẫn ghi ở Phần 3 để so.
- Không có lần ba, trừ lượt gấp đôi số lưới theo điều 3, tính lại từ đầu cho lần hai.
