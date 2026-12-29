# Quỷ tu (Luyện hồn) trong Hỗ Trợ Tân Thủ V8 và Hộ Đạo Build

Chọn **Quỷ tu** và **Chiến đấu** cho bộ kinh mạch đang dùng. Mục **Điều kiện vận hành** kiểm mảnh đã Thông, hồn đủ điều kiện ra sân, ngự lực và oán hồn. **Lộ trình → Cách chơi theo hướng tu** có phần thu hồn, nuôi hồn và lệnh chiến đấu. Hai mod dùng chung bộ lập mục tiêu, xếp đồ có sẵn và dữ liệu `tranQuy`. `tran.quy` giữ số liệu lịch sử cho các bản mod đã phát hành còn tải dữ liệu từ repo.

Các mốc dưới đây đối chiếu từ danh mục game chính thức 0.3.6c và các hàm `familiar/slots`, `familiar/grudge`, `familiar/growth`, `familiar/possess`, `combat/familiar`, `combat/familiarBattle`, `combat/demonBattle` và `progress/intentBranch`.

## Lõi và đường kiếm

| Cảnh giới | Tâm pháp Kết khế và mảnh vận hành | Nguồn và điều kiện |
| --- | --- | --- |
| Phàm Nhân | Dưỡng Hồn Quyết. Có thể Kết khế hồn đã có. Nhiếp Hồn Thuật và mảnh chứa bắt đầu ở Luyện Khí. Có thể bắt bằng Khốn trận ở Phàm Nhân. | Hồn phiên vô chủ ở hoang dã cho Dưỡng Hồn Quyết và Hồn Phiên Tàn nếu qua phép thử hoặc thắng trận. Hồn Phiên Tàn là nguyên liệu luyện chế Âm Hồn cấp Luyện Khí. Tỏa Hồn Hồ Lô là nguyên liệu luyện chế Oán Linh cấp Phàm Nhân, có ở Hồn cô dâu nếu đi tà đạo hoặc ở Chợ nô. |
| Luyện Khí | Luyện Hồn Quyết hoặc Dưỡng Hồn Quyết, Nhiếp Hồn Thuật, Dưỡng Hồn Mộc. Dưỡng Hồn Mộc chứa 15 oán hồn và hồi 4% khí huyết tối đa mỗi lượt cho hồn. | Chợ âm ở trấn/thành bán Luyện Hồn Quyết 610 linh thạch, Nhiếp Hồn Thuật và Dưỡng Hồn Mộc mỗi món 420. Dưỡng Quỷ Đệ Tử cũng có thể rơi chiêu và Mộc. |
| Trúc Cơ | Dưỡng Quỷ Kinh, Nhiếp Hồn Thuật, Tụ Hồn Bình. Bình chứa 25, giảm thêm 10 điểm phần trăm ngự lực và giảm 50% thời gian dưỡng thương. Thiêu Hồn Quyết chuyển khí huyết từ một ngự linh sang chủ. | Quỷ thành có Tụ Hồn Bình giá 1.500 linh thạch, Dưỡng Quỷ Kinh đổi 5 tuổi thọ, Thiêu Hồn Quyết khi thắng chủ thành. Dưỡng Quỷ Đệ Tử và Luyện Hồn Chân Truyền cũng có nguồn rơi tương ứng. |
| Kết Đan | Giữ bộ Trúc Cơ nếu đã có. Bách Quỷ Chân Kinh nâng tâm pháp. Quỷ Khốc Thuật hợp kích. Âm Ảnh Thúc Hồn tăng sát thương hồn trên sân. Bách Quỷ Phiên chứa 40. | Điện Quỷ Mẫu có Bách Quỷ Chân Kinh và các món hiếm sau khi thắng trận. Nhiếp Hồn Trưởng Lão cũng có thể rơi Bách Quỷ Phiên. |
| Nguyên Anh | U Minh Quỷ Điển, Táng Hồn Chung chứa 60. Mốc có thể mở nhánh Ngự ý cho hồn. | U Minh Quỷ Điển có ở Điện Quỷ Mẫu hoặc từ Nhiếp Hồn Trưởng Lão. Táng Hồn Chung có thể rơi từ U Minh Quỷ Mẫu hoặc Cửu U Quỷ Tốt, cũng có ở duyên Vương Lăng. |
| Hóa Thần | Hoàng Tuyền Quỷ Kinh. Vạn Hồn Phiên hoặc Vạn Quỷ Phiên chứa 80. Giữ Bình nếu đủ ô và cần giảm ngự lực hoặc dưỡng thương. | Hoàng Tuyền Quỷ Kinh có thể rơi từ Quỷ Vương hoặc Vạn Oán Quỷ. Hai phiên có thể rơi từ Bách Quỷ Hộ Pháp. Vạn Quỷ Phiên cũng có bí phương. |

Nguồn kỳ ngộ và nguồn rơi tùy lần chơi. Build mục tiêu dùng nguồn kiểm được trong game. Trong Build mẫu, mở nguồn dưới từng món để xem cả những cách tìm ngoài tiệm hoặc tông môn. Khi lưới ít ô, giữ một tâm pháp, chiêu thu phục và một mảnh chứa trước. Từ Kết Đan, Quỷ Khốc Thuật dùng được khi có một con trên sân. Ngự linh còn hoạt động và không bị khống chế cùng đánh với 35% uy chiêu mạnh nhất. Tự chiến đấu chỉ chọn Âm Ảnh Thúc Hồn khi có ít nhất hai hồn và chưa có hiệu ứng thúc. Thiêu Hồn Quyết tự dùng khi chủ dưới 40% máu và còn ngự linh có thể hiến. Nếu cần trụ nhiều trận, cân nhắc để hồn nghỉ sau khi hiến hoặc bị thương.

## Vận hành theo luật game

- **Thu phục** bằng đòn kết liễu của Nhiếp Hồn Thuật hoặc hạ địch khi Khốn trận đang dựng và có mảnh ngự hồn đã Thông. Đằng La Trận Bàn cấp Phàm Nhân dựng Khốn trận, chế từ Phôi Đào Mộc, Thanh Đằng Căn và 12 linh thạch theo Đằng La trận đồ. Cả hai cách bắt đều có xác suất. Mục tiêu phải thu phục được và ở cùng hoặc dưới cảnh giới. Boss, ảnh, mục tiêu thuộc NPC hoặc được đánh dấu cấm thu bị loại. Ngự linh đại cần còn chỗ, tính cả nghi thức. Giới hạn mặc định là một con mỗi trận. Game có thể dùng khuôn hồn thường cho địch đủ điều kiện. Nhiếp Hồn Đại Pháp là chiêu khống chế.
- **Thu oán hồn** sau khi thắng trận có địch đã bị hạ. Địch đã chuyển thành ngự linh qua thu phục không vào sổ oán hồn. Game lấy sức chứa cao nhất trong các mảnh chứa đang Thông. Hồn Phiên Tàn và các nguyên liệu luyện chế có tên tương tự không cấp sức chứa.
- **Nuôi, trị và tiến hóa** trong Ngự linh. Luyện oán hồn dùng oán hồn cấp cao trước, mỗi con cho 5% ngưỡng kinh nghiệm tiểu cảnh tương ứng và game tính theo cấp thấp hơn giữa hồn nuôi và oán hồn. Hồn ngừng luyện khi tới bình cảnh. Thức ăn đúng loại từ Phàm Nhân đến Hóa Thần lần lượt là Hồn Phách Tàn, Âm Phách Châu, Oán Hồn Tinh, Lệ Phách Tinh, U Minh Hồn Tinh và Cửu U Hồn Hạch. Thức ăn cũng có thể trị thương theo bậc. Các hồn trong danh mục 0.3.6c tiến hóa tại chỗ, giữ khuôn, lên một cảnh giới nếu đã tới bình cảnh và chủ ở cảnh giới cao hơn. Tỉ lệ gốc 85%, game tính thêm đặc tính và vật phụ trợ.
- **Ra trận và gọi lại** qua Kết khế và nút Ngự linh trong trận. Đội có tối đa 5 ô theo cân bằng mặc định, xét ngự lực `23 + floor(Thần thức / 4)` và thứ tự gắn. Những con hết điều kiện, thiếu ngự lực hoặc gặp trận mang cờ `batBuoc` có thể không vào sân. Tâm pháp hồn tốt nhất đang Thông giảm ngự lực theo bậc 0/0/10/20/30%, có thể cộng với Tụ Hồn Bình và thể chất như Âm Hồn. Lệnh gọi lại trong trận dành cho con đã thu về và có thể bị khóa khi bị phong hoặc thiếu điều kiện. Chiêu Hồn Linh là đòn công, còn Câu Hồn Trận Bàn tạo đơn vị tạm thời.
- **Vạn hồn và Phụ thể**. Ngự ý bắt đầu hiệu lực từ Kết Đan. Chọn nhánh hồn từ Nguyên Anh khi Ngự ý bậc 3 (700 điểm), chưa chọn nhánh và đội Kết khế đủ điều kiện hồn. Vạn hồn tăng 30% sức chứa và số oán hồn thu theo phép làm tròn của game, giảm 10% sát thương hồn gây ra. Một trận chỉ hạ một địch không được thêm oán hồn vì làm tròn. Hồn có thể nhập thi khôi đang cùng được Kết khế trước khi có nhánh Phụ thể. Nhánh Phụ thể cho hồn 80% máu và một đòn đánh ngay khi thoát xác lúc thi khôi ngã hẳn, hồn đứng riêng nhận thêm 10% sát thương. Quỷ Thần Phụ Thể là chiêu riêng.
- **Ma niệm và Liễm tức**. Tà tu dùng được ma niệm đến trần `30 + 10 × cảnh giới + đạo tâm hiệu dụng`. Mỗi 10 điểm ma niệm dùng được tăng 3% uy chiêu tà hoặc chiêu hồn của đồng hành. Chiêu đốt cần đủ ma niệm và tăng uy 2% mỗi điểm đốt. Phần nạp vượt trần chỉ tăng 25%. Chiêu có Ma hóa của Quỷ tu cần ít nhất 80% trần để đặt Hồn Ấn trong ba lượt lên địch trúng đòn còn sống. Vượt trần có thể mất kiểm soát 2% mỗi điểm, tối đa 50% mỗi lượt. Liễm tức trừ vào khí tức lộ ở đất đối đạo, không nâng trần. Lệ Quỷ Diện cho 10 Liễm tức cùng hộ thể và khí huyết. Khi đi chuỗi dài, xem lượng linh lực, ma niệm liên trận và thương thế trước khi đổi thêm một món công.

## Đối chứng theo cảnh giới

Bảng đầu so mẫu đang phát hành ở `b0c61f7` với mẫu Luyện hồn trên 0.3.6b. Mỗi cảnh giới lấy 12 đối thủ ngang cảnh giới từ tập kiểm chứng giữ riêng, 2 seed và 3 hồ sơ (hợp hệ, Phàm thể, lệch hệ), tức 72 trận độc lập mỗi mẫu. Chuỗi trụ gồm 12 trận liên tiếp mỗi hồ sơ, giữ thương tích, ma niệm và hồn giữa các trận. Cho cả hai mẫu cùng năm hồn ngang cảnh giới, tư chất 2, kiểm hồn thực sự vào sân bằng trình chiến đấu gốc. Cùng seed và chỉ số nền, mảnh được xếp theo các điều kiện của lưới. Tự chiến đấu điều khiển chiêu. Hạ địch và địch tháo chạy đều tính thắng. Đòn thu phục tay, khả năng kiếm đủ năm hồn, và các nhánh Ngự ý cần kiểm riêng.

| Cảnh giới | Thắng trận lẻ cũ → mới | Thắng chuỗi cũ → mới | Hồn ra sân mỗi trận cũ → mới | Sức chứa mới | Thu phục mới trong trận lẻ | Oán hồn đã luyện trong chuỗi mới |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Phàm Nhân | 70/72, giữ bộ cũ | 33/36, giữ bộ cũ | 3 → 3 | 0 | 0 | 0 |
| Luyện Khí | 72 → 72/72 | 36 → 34/36 | 4 → 4 | 15 | 22 | 17 |
| Trúc Cơ | 72 → 69/72 | 36 → 36/36 | 3 → 5 | 25 | 15 | 22 |
| Kết Đan | 53 → 47/72 | 27 → 23/36 | 4 → 5 | 40 | 2 | 15 |


Phàm Nhân đã thử một bộ khác và giữ bộ cũ vì bộ thử chỉ thắng 67/72 và 26/36. Bài đo không dựng Khốn trận ở Phàm Nhân. Ở Luyện Khí và Trúc Cơ, mẫu mới mở được nuôi oán hồn và tăng số lượt thu phục trong thử nghiệm. Chuỗi Trúc Cơ thắng ngang mẫu cũ và cần nghỉ dưỡng lâu hơn trong ba hồ sơ cộng lại. Kết Đan gọi thêm một hồn, kích hoạt 234 lệnh trong 72 trận lẻ và thêm sức chứa 40. Tỉ lệ thắng thấp hơn và tổng thời gian dưỡng của ba chuỗi tăng từ 32,63 lên 47,45 năm. Mẫu dành ô cho chiêu thu phục, lệnh và kho hồn, có thể đổi sang đánh tay hoặc gắn bổ trợ nếu đang cần thắng một trận khó. Vì vậy mục tiêu của bảng là kiểm chứng chức năng và mức đánh đổi, chưa đủ để kết luận một mẫu trụ tốt nhất.

### Nguyên Anh trên 0.3.6c

Chạy cả ba bộ với cùng 12 đối thủ giữ riêng, hai seed cho mỗi đối thủ và ba hồ sơ. Đếm hồn thực sự hành động qua lời gọi thi triển chiêu gốc với tác nhân là hồn đồng minh. Số lượt hành động gồm đòn Hợp kích của hồn.

| Mẫu | Thắng trận lẻ | Thắng chuỗi | Trận lẻ có hồn hành động | Hành động của hồn trong trận lẻ | Thời gian nghỉ trong ba chuỗi | Oán hồn đã luyện trong chuỗi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cũ | 58/72 | 31/36 | 71/72 | 1.341 | 20,05 năm | 0 |
| Ứng viên đầu | 33/72 | 17/36 | 70/72 | 2.593 | 69,87 năm | 14 |
| Mẫu điều chỉnh | 55/72 | 31/36 | 71/72 | 2.129 | 21,95 năm | 25 |

Mẫu điều chỉnh giữ Kết khế, Nhiếp Hồn Thuật, Tụ Hồn Bình và Quỷ Khốc Thuật. Các ô còn lại ưu tiên lại Toái Phách Thứ, Nhiếp Hồn Đại Pháp, Lăng Ba Ngự Phong Kinh, Minh Phủ Lệnh và Phong Đô Chân Kinh. Thiêu Hồn Quyết và Táng Hồn Chung dùng khi còn ô. Số hồn vào sân là 4, 5 và 5 tương ứng. Mẫu điều chỉnh bắt được hai hồn trong lượt thử trận lẻ và không vượt trần ma niệm trong phép đo này. Số trận lẻ thắng giảm ba trận, còn thắng chuỗi bằng mẫu cũ.

### Hóa Thần

**Trụ qua chuỗi** là mặc định. Giữ mẫu cũ có Kết khế, Nhiếp Hồn Thuật và Bách Quỷ Phiên. **Tăng lệnh và kho hồn** có Tụ Hồn Bình, Quỷ Khốc Thuật và lựa chọn Vạn Hồn Phiên hoặc Vạn Quỷ Phiên. Thiêu Hồn Quyết, Âm Ảnh Thúc Hồn và Liễm tức là món thêm khi còn chỗ.

Trong phép đo 0.3.6b cùng 8 đối thủ, hai seed và ba hồ sơ, mẫu Trụ thắng 36/48 trận lẻ và 20/24 trận chuỗi. Mẫu Tăng lệnh thắng 34/48 và 11/24. Cả hai đều đưa 5 hồn ra sân. Mẫu Tăng lệnh dùng 127 lệnh trong trận lẻ và luyện 6 oán hồn trong chuỗi. Mẫu Trụ luyện 8 oán hồn và cần 18,70 năm nghỉ cộng, so với 48,37 năm ở mẫu Tăng lệnh. Đây là lý do chọn mặc định Trụ cho đánh liên tiếp. Các vật phẩm và cơ chế Luyện hồn liên quan trong danh mục 0.3.6c khớp bản đã dùng cho phép đo 0.3.6b.

## Kiểm cơ chế riêng trên 0.3.6c

Trong hồ sơ tổng hợp Luyện Khí, game cho Âm Hồn Kết khế và ra sân. Nhật ký ghi Chân Nguyên Kích và Quyền cước của hồn gây sát thương. Trận thắng Oán Linh thu 1 oán hồn vào Dưỡng Hồn Mộc (1/15). Dùng Luyện oán hồn đưa kho về 0 và tăng 0,3 EXP cho Âm Hồn. Cùng đối thủ và seed, bỏ Dưỡng Hồn Mộc thì vẫn thắng và thu 0 oán hồn. Khi tâm pháp đặt hợp lệ nhưng chưa Thông, game từ chối Kết khế và đưa 0 hồn vào trận. Cờ trận bắt buộc cũng chặn đội.

Xem trước thu phục nhận Oán Linh hợp lệ và từ chối địch trên cảnh giới, boss hoặc mục tiêu được đánh dấu cấm thu. Phép kiểm này xác nhận cửa điều kiện. Số ngự linh thực nhận qua đòn kết liễu được đo riêng trong các mẫu đối chứng ở trên.

Phép kiểm gắn mảnh gốc cho cả sáu cảnh giới đã Thông lần lượt 1, 3, 3, 3, 3, 3 mảnh lõi. Cả sáu có Kết khế hồn. Từ Luyện Khí, bộ chiêu có Nhiếp Hồn Thuật. Sức chứa theo từng bộ kiểm lần lượt là 0, 15, 25, 40, 60, 80. Với cùng thể chất Âm Hồn, mức giảm ngự lực quan sát được là 30%, 40%, 60%, 50%, 50%, 50%. Dòng Trúc Cơ gồm 10 điểm phần trăm từ Tụ Hồn Bình. Đây là mức của các bộ lõi đã gắn trong phép kiểm, người chơi có thể mang tâm pháp thấp hơn hoặc dùng thể chất khác.

Ở Trúc Cơ với Đạo tâm hiệu dụng 4, hàm game trả trần ma niệm 54. Gọi Âm Hồn Châm nạp 3 rồi Toái Hồn Đinh đốt 12 đưa ma niệm từ 25 lên 28 rồi về 16. Khi gắn thêm Lệ Quỷ Diện, Liễm tức tăng từ 0 lên 10 và trần vẫn là 54.
