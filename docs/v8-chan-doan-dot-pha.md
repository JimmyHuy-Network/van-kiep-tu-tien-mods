# V8: Chẩn đoán Đột phá

Khung này nằm ở Tu hành → Lộ trình, ngay dưới phần Mục tiêu. Nó trả lời ba câu: đã đủ điều kiện xung kích chưa, đang thiếu gì, nên chuẩn bị gì trước. Mod chỉ đọc: không tự bấm Đột phá, không ghi save, không đoán thành hay bại và không đưa tỉ lệ.

Mã nằm ở `tools/htt_v8/them/28-chan-doan-dot-pha.js`. Hàm `huyDpDoc(ctx)` trả về một bản kết quả. Khung chẩn đoán, dòng Đột phá trong Việc nên làm và mục Chép tình trạng đều vẽ từ bản đó nên luôn nói giống nhau.

## Ba phần của khung

| Phần | Gồm những gì | Đọc từ hàm nào của game |
|---|---|---|
| ① Điều kiện bắt buộc | Rảnh tay, tu vi và bậc, đường dẫn linh khí (chỉ Phàm Nhân), ngộ đạo (chỉ Nguyên Anh), chỗ đứng | `canDo('ev.dot_pha')`, `chuanBiDotPha().chan`, `trangThaiSom`, `isNoRoot`, `tinhKinhMach`, `chuanBiBeQuan().chan` |
| ② Yếu tố hỗ trợ | Từng dòng trong bảng cộng trừ của game, xếp thứ đang cản lên trước, và đan dùng được trong túi | `chuanBiDotPha().nguon`, `pillOptions` |
| ③ Chỉ phát sinh sau khi bấm | Số năm, biến cố, hộ pháp, tâm ma, hậu quả nếu hỏng | `namXungKich`, `rutBienCo`, `hoPhap`, `tamMaHieuDung`, `mucTamMa` |

Game chỉ báo lý do từ chối đầu tiên, còn khung liệt kê hết một lượt. Sau đó mod so ngược với câu trả lời của game. Nếu lệch thì theo game và ghi thêm dòng "Điều kiện khác".

Giữa ① và ② là việc cần làm: **Cần làm trước** (thiếu thì không bấm được, hoặc bấm là hết thọ), **Nên làm trước** (đang cản mà sửa được) và **Chuẩn bị thêm** (giúp thêm, không bắt buộc).

## Quy tắc

- Phần ② tính ở lúc có kết quả, không phải lúc bấm. Xung kích mất từ nửa năm tới 10 năm, trong thời gian đó vết thương lành dần và người đi cùng có thể đã từ biệt. Mod chép lượt chơi ra một bản tạm, cộng số năm đó rồi mới hỏi hàm của game.
- "Nhiều", "vừa", "ít" đổi từ con số của game: từ 10 điểm phần trăm, từ 4 điểm, và dưới mức đó.
- Kẹt bình cảnh vẫn là đủ điều kiện, vì game cho bấm. Khung ghi "Nên làm trước: phá bình cảnh".
- Đang mang chướng thì câu khuyên nói ngay ở đầu: tự phá thì được chọn một ngộ, qua ải bằng đan thì mất lượt đó. Mod không chọn thay người chơi.
- Nguyên Anh chưa ngộ đạo thì việc cần làm là lên Đại viên mãn, dù Hậu kỳ đã đủ bậc, vì ngộ đạo chỉ tới khi bế quan ở đó.
- Ôn dưỡng phẩm chất chỉ được gợi ý khi làm xong vẫn còn đủ thọ để xung kích.
- Hạ tâm ma: khung tách phần do nghiệp ra, chỉ nêu cách nào game đang cho làm, và số điểm bớt được lấy từ hàm của game. Còn nghiệp thì không khuyên nhờ sư phụ, vì sư phụ từ chối và trừ hảo cảm.
- Thọ nguyên: xung kích mất một lần số năm của cửa đó, hỏng thì hồi phục mất thêm tới ba lần. Thọ còn không quá một lần thì việc cần làm là kéo dài thọ. Không quá bốn lần thì khung nhắc là hỏng có thể không đủ thọ để hồi phục. Hơn bốn lần thì khung không nhắc.
- Phải đánh tâm ma mà Huyết độn có thể đốt lẹm vào phần thọ để hồi phục thì dòng Tâm ma nhắc riêng, kèm số năm lấy từ hàm của game lúc máu gần cạn. Số đó là mức cao nhất, giá thật hiện trong trận.
- Phần nào không đọc được thì khung ghi rõ là không đọc được và không tính phần đó. Không đọc được cả bảng của game thì kết luận là "Chưa kết luận được".
- Chỗ khác và người hộ pháp ở nơi khác chỉ được gợi ý khi đi mất không quá 3 năm.
- Kết quả của một save đã định sẵn: nạp lại rồi bấm y như cũ thì ra đúng kết quả cũ. Mod không đọc và không tiết lộ kết quả đó.

## Bản game đã đối chiếu

Ngày 23/12/2026 game đăng lại bản 0.3.4b: tệp chính đổi từ `index-CC67sGJg.js` sang `index-DH7JpwDu.js` mà số bản giữ nguyên. So từng hàm của hai tệp thì phần đột phá không đổi luật, chỉ lượt xét ngộ đạo chuyển sang dãy ngẫu nhiên riêng. 750 lượt dưới đây chạy trên cả hai bản và ra cùng một bảng.

## Vì sao không đưa tỉ lệ

Con số trên màn Xung kích của game tính ở lúc bấm, còn lúc tung kết quả thì game tính lại. Trong 389 lượt thử có tung kết quả, hai con số lệch nhau từ 5 điểm phần trăm trở lên ở 81 lượt. 176 lượt khác thua hoặc bỏ chạy tâm ma nên con số đó không được dùng tới.

V8 tính hỏa độc trên bản sao nhân vật. Game (gói `index-Co9x-opf.js`) trừ `FIRE_TOXIN_DECAY / FIRE_TOXIN_DECAY_REALM[cảnh giới hiện tại] × số năm xung kích` một lần, làm tròn hai chữ số và xóa hỏa độc khi hết. Chẳng hạn Trúc Cơ lên Kết Đan mất 2 năm, hỏa độc 4,5 còn 3,9 với mức giảm mặc định 0,3 mỗi năm. Khi thiếu dữ liệu, bảng báo chưa tính được hỏa độc. Khi thiếu thọ tối đa hoặc thời gian xung kích, bảng không gợi ý thiêu đốt thọ nguyên.

## Đối chiếu với Xung kích thật

Chromium, game 0.3.4b (`index-DH7JpwDu.js`), 750 nhân vật ngẫu nhiên trong ba thế giới. Mỗi lượt đọc chẩn đoán trước, rồi mới xung kích bằng đúng lệnh mà nút của game gửi đi. Nhân vật và hồ sơ trình duyệt đều dùng một lần.

| Chẩn đoán nói trước khi bấm | Số lượt | Đúng sau khi bấm |
|---|---|---|
| Chưa xung kích được: game từ chối | 161 | 161 |
| Đủ điều kiện hoặc còn sớm: game cho xung kích | 589 | 589 |
| Hết thọ trước khi có kết quả | 22 | 22 |
| Không nhắc gì về thọ: không hết thọ, kể cả khi hỏng | 549 | 549 |
| Mất đúng số năm đã báo mới tới lúc có kết quả hoặc gặp tâm ma | 565 | 565 |
| Thương thế còn lại lúc có kết quả | 148 | 148 |
| Không có biến cố | 462 | 462 |
| Có người hộ pháp lúc có kết quả | 72 | 72 |
| Không có người hộ pháp lúc có kết quả | 493 | 493 |
| Phải đánh tâm ma | 234 | 234 |
| Tâm ma đúng mức đã báo (khi không dùng đan ép) | 190 | 190 |
| Không phải đánh tâm ma | 331 | 331 |
| Phần cản lấn hết phần giúp: không thành | 95 | 95 |
| Hỏng mà không báo có thể chết: không chết | 136 | 136 |

Những câu chỉ nói "có thể": bị quấy thật ở 24/103 lượt, hỏng rồi chết thật ở 25/282 lượt, thọ sát nút rồi hết thọ thật ở 11/18 lượt.

| Cửa | Số lượt | Bị từ chối | Thành | Hỏng nhẹ | Tụt bậc | Tán tu vi | Tẩu hỏa | Chết | Hết thọ |
|---|---|---|---|---|---|---|---|---|---|
| Phàm Nhân lên Luyện Khí | 80 | 45 | 32 | 3 | 0 | 0 | 0 | 0 | 0 |
| Luyện Khí lên Trúc Cơ | 165 | 25 | 50 | 47 | 34 | 7 | 0 | 0 | 2 |
| Trúc Cơ lên Kết Đan | 151 | 27 | 43 | 31 | 18 | 4 | 23 | 0 | 5 |
| Kết Đan lên Nguyên Anh | 178 | 21 | 15 | 49 | 33 | 10 | 29 | 9 | 12 |
| Nguyên Anh lên Hóa Thần | 176 | 43 | 7 | 36 | 33 | 8 | 19 | 16 | 14 |

Đọc bảng cho đúng:

- Bảng này kiểm lời chẩn đoán, không đo người chơi dễ hay khó đột phá. Nhân vật được cố ý dựng nhiều vết thương, tâm ma và thọ cạn hơn bình thường.
- 33 người hết thọ gồm 22 người khung báo là không sống tới lúc có kết quả và 11 người khung nhắc là thọ sát nút: 9 người hỏng rồi không kịp hồi phục, 2 người Huyết độn khỏi tâm ma.
- 0 lần sai trong n lượt chưa loại được khả năng sai thật tới khoảng 3/n. Với dòng hộ pháp (72 lượt) là khoảng 4%.
- Dòng "không nhắc gì về thọ" phần lớn là người còn cả trăm năm thọ, nên bảng dưới đây thử riêng người sắp cạn thọ.
- Người hộ pháp có thể đổi chỗ ngoài lịch, nên khung luôn ghi "Game xét lại". Chưa gặp ca nào như vậy trong lần chạy này.

Thêm 189 người còn từ nửa lần tới hai mươi lần số năm xung kích, cố ý cho hay thua hoặc Huyết độn khỏi tâm ma. Số lượt dưới đây không tính người bị game từ chối:

| Khung nói gì về thọ | Số lượt | Hết thọ trước khi có kết quả | Hết thọ lúc hồi phục | Không hết thọ |
|---|---|---|---|---|
| Không sống tới lúc có kết quả | 26 | 26 | 0 | 0 |
| Nếu hỏng thì có thể không đủ thọ để hồi phục | 34 | 6 | 15 | 13 |
| Đủ thọ, nhưng Huyết độn khỏi tâm ma thì có thể hết | 27 | 5 | 2 | 20 |
| Không nhắc gì | 58 | 0 | 0 | 58 |

Ba dòng đầu là những câu khung có nhắc. Người không được nhắc gì thì không ai hết thọ, kể cả khi hỏng.

## Điều đo được ở game 0.3.4b

- **Lời mời trưởng lão hộ pháp không có tác dụng.** Tông chủ mời thì màn Xung kích có cộng và nhật ký ghi người đó tới, nhưng game xóa lời mời trước khi tung kết quả. Khung nói rõ điều này.
- **Thiêu đốt thọ nguyên có thể làm hết thọ.** Game chỉ đòi đốt xong còn hơn 1 năm thọ, không tính số năm xung kích. Khung cảnh báo nấc nào đốt xong không sống tới lúc có kết quả.
- **Huyết độn khỏi tâm ma cũng có thể làm hết thọ.** Game đốt 3% thọ tối đa, máu dưới ba phần mười thì gấp đôi, dưới một phần mười thì gấp ba, độ khó cao thì đắt hơn nữa. Màn bỏ chạy ghi số năm phải đốt mà không ghi thọ còn lại, khác với nút Thiêu đốt trong trận. Đo ở Kết Đan thọ tối đa 550, độ khó thường: 17 năm lúc máu đầy, 50 năm lúc máu cạn. Người còn 21 năm thọ Huyết độn thì chết ngay trong trận, ném linh thạch để chạy thì sống.
- **Vết thương bị trừ theo lúc bấm.** Màn Xung kích vẫn trừ dù vết thương sẽ lành trước lúc có kết quả.
- **Mở màn Xung kích rồi bấm Thôi có ghi vào save.** Nhân vật, túi, linh thạch, năm và chỗ đứng giữ nguyên, nhưng game đếm thêm một lần mở sự kiện và đổi trạng thái ngẫu nhiên của sự kiện sau. Mở chẩn đoán của V8 thì save không đổi gì.
- **Chướng ở ải lớn.** Có bốn ải như vậy: Luyện Khí Đại viên mãn, và Hậu kỳ của Trúc Cơ, Kết Đan, Nguyên Anh. Tự phá chướng thì qua ải ngay và được chọn một ngộ. Qua ải bằng đan, cơ duyên hay bế quan, hoặc lên cảnh giới mới khi còn chướng, thì chướng tan mà không có ngộ.
- **Ngộ đạo chỉ tới trong lúc bế quan ở Nguyên Anh Đại viên mãn.** Không món nào hay sự kiện nào cho thẳng, Ngộ Đạo Trà chỉ giúp lúc xung kích. Thử mỗi nhóm 12 nhân vật, mỗi người bế quan ba lần: ở Hậu kỳ không ai ngộ đạo, ở Đại viên mãn 4 người, ở Đại viên mãn với ngộ tính cao 11 người.
- **Đan phá bình cảnh và đan chữa đạo cơ dùng được ngay trong túi**, không mất năm nào. Mỗi viên chữa đúng một vết.
- **Ôn dưỡng phẩm chất** mất 3 năm ở Trúc Cơ, 8 năm ở Kết Đan, 20 năm ở Nguyên Anh. Mỗi cảnh giới một lần, lên cảnh giới sau thì muộn.
- **Phần tâm ma do nghiệp chỉ gỡ được bằng khổ tu sám hối hoặc thắng Trảm tâm ma.** Nhân vật chính đạo toàn tâm ma do nghiệp thì uống đan, tĩnh tâm ở chùa hay nhờ sư phụ đều không bớt điểm nào, nhờ sư phụ còn mất 5 hảo cảm.

  | Cách | Ở đâu | Mất gì | Bớt bao nhiêu | Giới hạn |
  |---|---|---|---|---|
  | Đan, linh vật giảm tâm ma | Ngay trong túi, màn Bế quan không cho chọn | Viên đan | Theo từng viên, không chạm phần nghiệp | Dùng liền mấy viên cùng loại thì yếu dần: ba viên Tĩnh Phách Đan bớt 12, 7 rồi 4 điểm |
  | Sư phụ áp chế | Tông môn của mình, mục Thỉnh giáo sư phụ | Không mất gì | Một nửa phần không do nghiệp | Mỗi cảnh giới một lần, sư phụ phải hơn cảnh giới, mình không được dính nghiệp |
  | Tĩnh tâm | Cổ tự trong thành, trấn, thôn hoặc Thiền đường của tông môn Phật | 1 năm và linh thạch cúng dường | 15 điểm hoặc một phần tư, lấy số lớn hơn, không chạm phần nghiệp | Mười năm một lần |
  | Khổ tu sám hối | Như trên | 3 năm | 10 điểm hoặc ba phần mười phần nghiệp, lấy số lớn hơn | Phải có nghiệp |
  | Trảm tâm ma | Màn Bế quan, từ Nguyên Anh, tâm ma từ 20 | Thua thì tâm ma tăng, bị thương nặng | Thắng thì về 0, cả phần nghiệp | Hai mươi năm một lần |

- **Ở Hóa Thần, nút Đột phá là trùng kết.** Nút đó đổi phẩm chất chứ không lên cảnh giới mới, nên khung không hiện.

## Chỗ cũ của V8 đã thay

| Trước đây | Bây giờ |
|---|---|
| Khung Dự đoán đột phá, dòng tỉ lệ ở Việc nên làm, Mục tiêu, nhắc sao lưu và Chép tình trạng, đều dựa vào con số lúc bấm | Chẩn đoán, không có tỉ lệ |
| "Kẹt bình cảnh" khi `nv.binhCanh` lớn hơn 0. Số đó là phần đã tích được, nên kẹt mà chưa tích thì không báo, còn phá xong vẫn báo | Hỏi `atBottleneck` của game và ghi đã tích bao nhiêu |
| Nút mở Kinh mạch đặt luôn mục tiêu Đột phá cho bộ đang dùng, nên Tự xếp xếp lại cả bộ đánh | Nút chỉ mở trang |
| Các câu nhắc chung như "bị thương thì đừng đột phá", "thọ cạn thì ưu tiên đột phá" | Nói theo đúng điều kiện mà khung dùng |
| Khuyên dùng đan phá bình cảnh mà không nhắc tới chướng đang mang, và nói đan chỉ dùng khi bế quan | Nói rõ dùng đan thì mất lượt ngộ, và đan dùng được ngay trong túi |

Để nguyên: dòng so hai cách xếp "Tỉ lệ đột phá a% → b%" ở trang Kinh mạch (con số của game, chỉ để so hai bộ), tỉ lệ gốc của từng cảnh giới trong phần Cho người mới, và phần trăm ghi trên từng viên đan.

## Chưa kiểm

- Safari trên iPhone. Cỡ 390×844 và 320×568 là giả lập màn cảm ứng của Chromium.
- Save thật của người chơi, và mod khác có đổi công thức đột phá.
- Thắng tâm ma bằng nút bấm trong trận. Ca thắng được đánh bằng đúng các lệnh mà nút gửi đi; bỏ chạy thì đã thử bằng nút thật.
- Trùng kết phẩm chất.

## Kiểm thử

- `npm test` có `tests/v8-dot-pha.test.cjs`: chạy module với một game giả, gồm các ca không đọc được hàm.
- `npm run test:dot-pha:live` chạy trên game thật: từng điều kiện, hộ pháp, thọ nguyên, bình cảnh và chướng, từng lời khuyên, bấm bằng nút thật, giao diện ở ba cỡ màn, mở rồi đóng không đổi save, và phần ngẫu nhiên.
- `V8_DOT_PHA_N=250 npm run test:dot-pha:live` in lại hai bảng ở trên. Dãy ngẫu nhiên cố định nên chạy lại ra đúng những nhân vật đó, miễn là game chưa đổi bản.
- Trong console của game, `__HTT_DOTPHA()` trả về bản chẩn đoán của nhân vật đang chơi, không đổi gì.

Khi game đổi bản, chạy lại lệnh live trước. Thẻ vân tay hàm trong Cài đặt liệt kê những hàm mà chẩn đoán dùng và báo hàm nào đã đổi.
