# Build mẫu theo trận thật cho 26 hướng tu (V8, game 0.3.4)

Mỗi mẫu được dò rồi đo bằng hàm trận của game (`tools/mo_phong_mau`, mã game `index-BzsjiWPh.js`). Mẫu cũ và mẫu mới đánh cùng nhân vật, đối thủ, thế giới và seed. Đối thủ lúc đo là nửa danh sách chưa dùng khi dò, gồm kẻ địch thường và tinh anh cùng cảnh giới, đánh liền nhau.

Mỗi ô ghi ba số: **hợp hệ và thể chất / phàm thể / phàm thể lệch hệ**, đơn vị % trận thắng. Dưới 60% ở một trong ba nhân vật thì ghi là chưa ổn định. Bộ dò chỉ xét một phần rất nhỏ các tổ hợp, nên không có căn cứ gọi mẫu nào là mạnh nhất.

## Mẫu mới thắng bao nhiêu

| Hướng tu | Phàm Nhân | Luyện Khí | Trúc Cơ | Kết Đan | Nguyên Anh | Hóa Thần |
|---|---|---|---|---|---|---|
| Kiếm tu | **92/87/80** | **99/95/96** | **93/77/96** | 86/50/80 | 72/51/58 | 42/20/38 |
| Thể tu | **97/97/90** | **100/99/99** | **100/79/97** | 76/40/75 | 61/37/84 | 52/17/73 |
| Phật tu | **100/93/87** | **99/95/98** | 97/41/92 | 81/21/66 | 89/28/79 | 81/23/76 |
| Nhạc tu | **92/88/78** | **99/95/99** | **93/74/97** | **77/63/87** | 44/32/75 | 44/24/60 |
| Đan tu | **93/85/88** | **100/97/100** | **96/85/97** | 70/40/66 | 91/56/91 | 52/45/52 |
| Khí tu | **83/88/76** | **98/96/99** | **96/77/99** | 60/49/90 | 75/29/75 | 67/41/64 |
| Phù tu | 66/64/49 | **98/98/98** | **97/90/85** | 69/46/77 | 79/43/90 | 19/3/29 |
| Trận tu | **70/72/77** | **99/96/99** | 80/56/81 | 64/45/63 | 69/37/76 | 52/22/44 |
| Ngự thú sư | **91/92/88** | **97/90/97** | **89/70/95** | 62/36/56 | 36/22/65 | 27/12/30 |
| Khôi lỗi sư | **85/79/62** | **99/96/98** | **99/82/99** | 61/10/58 | 58/35/76 | 38/8/49 |
| Ma tu | **93/88/79** | **100/98/99** | **94/83/96** | 73/45/83 | 79/46/83 | 36/13/42 |
| Thi tu | **82/65/62** | **100/97/98** | 97/48/68 | 80/34/61 | 43/25/53 | 38/20/41 |
| Quỷ tu | **66/78/72** | **97/96/99** | **70/71/94** | 52/41/64 | 62/40/79 | 35/8/45 |
| Độc tu | **68/70/64** | **97/96/97** | 88/49/92 | 68/37/76 | 68/39/75 | 45/15/73 |
| Hợp hoan | **74/74/62** | **99/96/99** | **95/79/97** | 54/26/77 | 36/12/62 | 34/11/74 |
| Hỏa tu | **88/81/76** | **99/93/99** | **97/70/98** | 82/48/87 | 89/39/85 | 84/38/83 |
| Lôi tu | **98/91/93** | **100/94/99** | **99/63/98** | 64/34/72 | 86/57/92 | 47/30/65 |
| Băng tu | **97/98/96** | **100/100/100** | **100/94/99** | **95/68/84** | 78/41/78 | 62/48/64 |
| Thích khách | **99/96/96** | **99/97/99** | **97/79/99** | 79/46/91 | 85/43/97 | 59/33/76 |
| Nho tu | **94/83/77** | **99/91/99** | 89/58/91 | 74/52/78 | 60/33/79 | 37/15/52 |
| Huyết tu | **94/88/84** | **99/98/99** | **100/95/100** | 85/58/79 | 91/40/81 | 50/17/61 |
| Kim tu | **99/95/90** | **100/96/100** | **100/80/98** | 90/54/83 | 76/35/85 | 68/18/55 |
| Mộc tu | **99/92/89** | **100/96/99** | **99/81/98** | **96/69/88** | 79/29/85 | 67/27/65 |
| Thổ tu | **99/95/91** | **100/97/100** | **99/87/99** | 84/55/79 | 94/51/90 | 70/26/46 |
| Phong tu | **100/99/98** | **100/99/100** | **100/97/99** | 87/59/88 | 66/30/74 | 59/23/53 |
| Ám tu | **85/84/90** | **99/98/100** | **98/72/96** | 86/52/77 | 75/35/69 | 70/26/64 |

In đậm là ổn định ở cả ba nhân vật. Số hướng tu ổn định theo cảnh giới: Phàm Nhân 25/26, Luyện Khí 26/26, Trúc Cơ 21/26, Kết Đan 3/26, Nguyên Anh 0/26, Hóa Thần 0/26.

## Chỉ số nhân vật ảnh hưởng thế nào

Bảng trên dùng nhân vật có 10 điểm mỗi chỉ số, bằng người mới vào game. Cùng mẫu mới, nâng cả năm chỉ số lên 30:

| Hướng tu | Kết Đan | Nguyên Anh | Hóa Thần |
|---|---|---|---|
| Kiếm tu | 92/61/92 | 87/48/67 | 48/23/65 |
| Thể tu | 85/43/84 | 72/36/77 | 64/25/77 |
| Phật tu | 88/25/72 | 84/38/87 | 82/22/84 |
| Nhạc tu | 85/65/89 | 71/43/85 | 48/27/56 |
| Đan tu | 80/60/74 | 93/67/92 | 65/38/55 |
| Khí tu | 67/54/91 | 84/28/88 | 72/49/68 |
| Phù tu | 80/55/85 | 82/55/88 | 23/9/31 |
| Trận tu | 71/52/74 | 77/51/85 | 53/24/58 |
| Ngự thú sư | 71/38/64 | 40/25/66 | 28/17/42 |
| Khôi lỗi sư | 68/33/52 | 60/35/81 | 41/10/53 |
| Ma tu | 75/54/87 | 83/53/88 | 39/10/43 |
| Thi tu | 85/41/68 | 53/27/68 | 40/23/46 |
| Quỷ tu | 57/43/77 | 75/54/88 | 38/12/48 |
| Độc tu | 73/48/82 | 73/46/70 | 48/20/67 |
| Hợp hoan | 65/34/80 | 40/26/62 | 43/11/71 |
| Hỏa tu | 90/53/93 | 92/48/90 | 88/40/86 |
| Lôi tu | 75/40/84 | 93/67/92 | 52/33/67 |
| Băng tu | 97/75/83 | 92/51/88 | 61/50/74 |
| Thích khách | 89/62/95 | 89/66/98 | 63/39/77 |
| Nho tu | 81/61/91 | 68/38/82 | 48/17/51 |
| Huyết tu | 83/69/82 | 93/44/92 | 65/24/70 |
| Kim tu | 97/61/89 | 90/50/86 | 92/19/39 |
| Mộc tu | 98/71/91 | 87/35/90 | 70/32/70 |
| Thổ tu | 92/59/89 | 96/59/94 | 75/30/52 |
| Phong tu | 92/61/92 | 75/33/78 | 64/23/55 |
| Ám tu | 94/57/85 | 88/39/80 | 76/29/70 |

## Trước và sau, từng cảnh giới

### Phàm Nhân

| Hướng tu | Mẫu cũ | Mẫu mới | Chỉ dùng đồ dễ kiếm | Trận mỗi mẫu | Mẫu mới thua chủ yếu vì |
|---|---|---|---|---|---|
| Kiếm tu | 35/54/48 | 92/87/80 | 88/87/78 | 408 | cạn linh lực (40), thua sát nút (13), thiếu sát thương (3) |
| Thể tu | 85/78/49 | 97/97/90 | như mẫu mới | 408 | thua sát nút (17), cạn linh lực (4), thiếu sát thương (1) |
| Phật tu | 76/49/17 | 100/93/87 | 100/96/90 | 408 | cạn linh lực (21), thua sát nút (4), thiếu sát thương (2) |
| Nhạc tu | 57/63/51 | 92/88/78 | như mẫu mới | 408 | cạn linh lực (22), thua sát nút (21), thiếu sát thương (14) |
| Đan tu | 0/0/0 | 93/85/88 | như mẫu mới | 408 | thua sát nút (18), thiếu sát thương (12), cạn linh lực (11) |
| Khí tu | 30/12/10 | 83/88/76 | như mẫu mới | 408 | thua sát nút (45), thiếu sát thương (19), cạn linh lực (4) |
| Phù tu | 22/27/24 | 66/64/49 | như mẫu mới | 408 | thua sát nút (107), cạn linh lực (29), thiếu sát thương (24) |
| Trận tu | 18/1/1 | 70/72/77 | như mẫu mới | 408 | thua sát nút (68), thiếu sát thương (30), cạn linh lực (11) |
| Ngự thú sư | 0/0/0 | 91/92/88 | 91/94/94 | 408 | cạn linh lực (26), thua sát nút (7), thiếu sát thương (3) |
| Khôi lỗi sư | 26/7/8 | 85/79/62 | 90/88/82 | 408 | cạn linh lực (39), thua sát nút (24), thiếu sát thương (24) |
| Ma tu | 67/49/44 | 93/88/79 | như mẫu mới | 408 | thua sát nút (30), cạn linh lực (22), thiếu sát thương (3) |
| Thi tu | 51/26/21 | 82/65/62 | như mẫu mới | 408 | thua sát nút (71), thiếu sát thương (40), hết hiệp (14) |
| Quỷ tu | 20/21/14 | 66/78/72 | 69/76/63 | 408 | thua sát nút (87), thiếu sát thương (26), gục trong 3 hiệp (1) |
| Độc tu | 18/26/22 | 68/70/64 | như mẫu mới | 408 | thua sát nút (94), thiếu sát thương (25), cạn linh lực (13) |
| Hợp hoan | 16/22/29 | 74/74/62 | 59/69/65 | 408 | thua sát nút (77), thiếu sát thương (35), cạn linh lực (8) |
| Hỏa tu | 64/34/29 | 88/81/76 | như mẫu mới | 408 | cạn linh lực (42), thua sát nút (19), thiếu sát thương (9) |
| Lôi tu | chưa có mẫu | 98/91/93 | như mẫu mới | 408 | thua sát nút (13), cạn linh lực (9), thiếu sát thương (3) |
| Băng tu | chưa có mẫu | 97/98/96 | như mẫu mới | 408 | hết hiệp (11), cạn linh lực (2) |
| Thích khách | 44/33/27 | 99/96/96 | như mẫu mới | 408 | thua sát nút (11), cạn linh lực (2) |
| Nho tu | chưa có mẫu | 94/83/77 | như mẫu mới | 408 | cạn linh lực (50), thua sát nút (7), thiếu sát thương (5) |
| Huyết tu | 76/49/45 | 94/88/84 | 94/87/81 | 408 | thua sát nút (31), thiếu sát thương (13), cạn linh lực (2) |
| Kim tu | chưa có mẫu | 99/95/90 | như mẫu mới | 408 | thua sát nút (13), thiếu sát thương (8) |
| Mộc tu | chưa có mẫu | 99/92/89 | như mẫu mới | 408 | thua sát nút (12), thiếu sát thương (9), cạn linh lực (3) |
| Thổ tu | chưa có mẫu | 99/95/91 | như mẫu mới | 408 | cạn linh lực (11), thua sát nút (6), thiếu sát thương (3) |
| Phong tu | chưa có mẫu | 100/99/98 | như mẫu mới | 408 | thua sát nút (2), cạn linh lực (2) |
| Ám tu | chưa có mẫu | 85/84/90 | như mẫu mới | 408 | cạn linh lực (29), thua sát nút (15), thiếu sát thương (12) |

### Luyện Khí

| Hướng tu | Mẫu cũ | Mẫu mới | Chỉ dùng đồ dễ kiếm | Trận mỗi mẫu | Mẫu mới thua chủ yếu vì |
|---|---|---|---|---|---|
| Kiếm tu | 98/84/99 | 99/95/96 | như mẫu mới | 1164 | cạn linh lực (22), thua sát nút (9), thiếu sát thương (3) |
| Thể tu | 99/98/96 | 100/99/99 | như mẫu mới | 1164 | thua sát nút (5), gục trong 3 hiệp (2) |
| Phật tu | 99/88/87 | 99/95/98 | như mẫu mới | 1164 | thua sát nút (21), cạn linh lực (4), thiếu sát thương (4) |
| Nhạc tu | 95/88/96 | 99/95/99 | như mẫu mới | 1164 | thua sát nút (19), gục trong 3 hiệp (5) |
| Đan tu | 87/58/97 | 100/97/100 | như mẫu mới | 1164 | cạn linh lực (6), thua sát nút (5), thiếu sát thương (1) |
| Khí tu | 85/43/87 | 98/96/99 | 98/93/96 | 1164 | thua sát nút (17), gục trong 3 hiệp (3), thiếu sát thương (2) |
| Phù tu | 88/70/96 | 98/98/98 | như mẫu mới | 1164 | thua sát nút (17), thiếu sát thương (4), gục trong 3 hiệp (3) |
| Trận tu | 91/29/93 | 99/96/99 | như mẫu mới | 1164 | thua sát nút (17), gục trong 3 hiệp (3), cạn linh lực (2) |
| Ngự thú sư | 67/27/84 | 97/90/97 | 97/89/99 | 1164 | thua sát nút (30), cạn linh lực (17), gục trong 3 hiệp (8) |
| Khôi lỗi sư | 86/33/92 | 99/96/98 | 100/97/100 | 1164 | thua sát nút (18), cạn linh lực (6), thiếu sát thương (2) |
| Ma tu | 94/53/90 | 100/98/99 | như mẫu mới | 1164 | thua sát nút (14) |
| Thi tu | 81/26/62 | 100/97/98 | như mẫu mới | 1164 | cạn linh lực (9), gục trong 3 hiệp (7), thua sát nút (4) |
| Quỷ tu | 68/22/72 | 97/96/99 | như mẫu mới | 1164 | thua sát nút (14), cạn linh lực (10), gục trong 3 hiệp (3) |
| Độc tu | 85/77/70 | 97/96/97 | như mẫu mới | 1164 | thua sát nút (21), cạn linh lực (11), gục trong 3 hiệp (3) |
| Hợp hoan | 42/35/75 | 99/96/99 | như mẫu mới | 1164 | thua sát nút (10), cạn linh lực (9), thiếu sát thương (4) |
| Hỏa tu | 79/30/70 | 99/93/99 | như mẫu mới | 1164 | thua sát nút (24), thiếu sát thương (9), hết hiệp (4) |
| Lôi tu | chưa có mẫu | 100/94/99 | như mẫu mới | 1164 | thua sát nút (17), gục trong 3 hiệp (6), thiếu sát thương (2) |
| Băng tu | chưa có mẫu | 100/100/100 | như mẫu mới | 1164 | không thua |
| Thích khách | 96/74/96 | 99/97/99 | như mẫu mới | 1164 | thua sát nút (13), gục trong 3 hiệp (4), thiếu sát thương (1) |
| Nho tu | chưa có mẫu | 99/91/99 | như mẫu mới | 1164 | cạn linh lực (23), gục trong 3 hiệp (9), thua sát nút (6) |
| Huyết tu | 96/51/86 | 99/98/99 | như mẫu mới | 1164 | thua sát nút (10), thiếu sát thương (2), gục trong 3 hiệp (1) |
| Kim tu | chưa có mẫu | 100/96/100 | như mẫu mới | 1164 | thua sát nút (11), gục trong 3 hiệp (3), thiếu sát thương (1) |
| Mộc tu | chưa có mẫu | 100/96/99 | như mẫu mới | 1164 | cạn linh lực (9), thua sát nút (6), gục trong 3 hiệp (2) |
| Thổ tu | chưa có mẫu | 100/97/100 | như mẫu mới | 1164 | thua sát nút (6), gục trong 3 hiệp (4), thiếu sát thương (1) |
| Phong tu | chưa có mẫu | 100/99/100 | như mẫu mới | 1164 | thua sát nút (2) |
| Ám tu | chưa có mẫu | 99/98/100 | như mẫu mới | 1164 | thua sát nút (6), thiếu sát thương (2), hết hiệp (1) |

### Trúc Cơ

| Hướng tu | Mẫu cũ | Mẫu mới | Chỉ dùng đồ dễ kiếm | Trận mỗi mẫu | Mẫu mới thua chủ yếu vì |
|---|---|---|---|---|---|
| Kiếm tu | 78/19/44 | 93/77/96 | như mẫu mới | 1032 | thua sát nút (70), cạn linh lực (29), gục trong 3 hiệp (12) |
| Thể tu | 94/29/92 | 100/79/97 | như mẫu mới | 1032 | thua sát nút (35), cạn linh lực (27), gục trong 3 hiệp (11) |
| Phật tu | 47/21/49 | 97/41/92 | như mẫu mới | 1032 | cạn linh lực (111), thua sát nút (79), gục trong 3 hiệp (31) |
| Nhạc tu | 4/0/9 | 93/74/97 | như mẫu mới | 1032 | gục trong 3 hiệp (73), thua sát nút (48), thiếu sát thương (3) |
| Đan tu | 72/10/74 | 96/85/97 | như mẫu mới | 1032 | thua sát nút (52), gục trong 3 hiệp (20), thiếu sát thương (6) |
| Khí tu | 29/3/35 | 96/77/99 | như mẫu mới | 1032 | thua sát nút (71), gục trong 3 hiệp (18), thiếu sát thương (7) |
| Phù tu | 79/43/88 | 97/90/85 | như mẫu mới | 1032 | cạn linh lực (61), thua sát nút (25), thiếu sát thương (5) |
| Trận tu | 19/3/35 | 80/56/81 | như mẫu mới | 1032 | thua sát nút (147), cạn linh lực (91), gục trong 3 hiệp (37) |
| Ngự thú sư | 10/0/19 | 89/70/95 | 95/70/98 | 1032 | thua sát nút (89), cạn linh lực (41), thiếu sát thương (19) |
| Khôi lỗi sư | 38/5/37 | 99/82/99 | 94/90/98 | 1032 | thua sát nút (40), gục trong 3 hiệp (19), cạn linh lực (6) |
| Ma tu | 19/1/59 | 94/83/96 | như mẫu mới | 1032 | thua sát nút (59), thiếu sát thương (18), gục trong 3 hiệp (17) |
| Thi tu | 36/6/56 | 97/48/68 | như mẫu mới | 1032 | cạn linh lực (113), thua sát nút (110), gục trong 3 hiệp (69) |
| Quỷ tu | 12/5/41 | 70/71/94 | 83/66/93 | 1032 | thua sát nút (165), gục trong 3 hiệp (28), thiếu sát thương (28) |
| Độc tu | 75/19/83 | 88/49/92 | như mẫu mới | 1032 | cạn linh lực (94), thua sát nút (89), gục trong 3 hiệp (38) |
| Hợp hoan | 12/3/32 | 95/79/97 | như mẫu mới | 1032 | thua sát nút (55), cạn linh lực (21), thiếu sát thương (14) |
| Hỏa tu | 28/0/32 | 97/70/98 | như mẫu mới | 1032 | thua sát nút (100), gục trong 3 hiệp (12), thiếu sát thương (9) |
| Lôi tu | chưa có mẫu | 99/63/98 | như mẫu mới | 1032 | cạn linh lực (98), thua sát nút (20), gục trong 3 hiệp (19) |
| Băng tu | chưa có mẫu | 100/94/99 | 99/83/98 | 1032 | thua sát nút (17), gục trong 3 hiệp (3), thiếu sát thương (3) |
| Thích khách | 56/20/78 | 97/79/99 | như mẫu mới | 1032 | gục trong 3 hiệp (42), thua sát nút (38), cạn linh lực (7) |
| Nho tu | chưa có mẫu | 89/58/91 | như mẫu mới | 1032 | cạn linh lực (133), thua sát nút (50), thiếu sát thương (20) |
| Huyết tu | 49/1/24 | 100/95/100 | 100/93/100 | 1032 | thua sát nút (11), thiếu sát thương (3), gục trong 3 hiệp (3) |
| Kim tu | chưa có mẫu | 100/80/98 | như mẫu mới | 1032 | thua sát nút (46), gục trong 3 hiệp (22), thiếu sát thương (8) |
| Mộc tu | chưa có mẫu | 99/81/98 | như mẫu mới | 1032 | thua sát nút (52), thiếu sát thương (12), gục trong 3 hiệp (9) |
| Thổ tu | chưa có mẫu | 99/87/99 | như mẫu mới | 1032 | thua sát nút (37), gục trong 3 hiệp (11), thiếu sát thương (4) |
| Phong tu | chưa có mẫu | 100/97/99 | như mẫu mới | 1032 | thua sát nút (9), gục trong 3 hiệp (4) |
| Ám tu | chưa có mẫu | 98/72/96 | như mẫu mới | 1032 | thua sát nút (92), gục trong 3 hiệp (18), thiếu sát thương (7) |

### Kết Đan

| Hướng tu | Mẫu cũ | Mẫu mới | Chỉ dùng đồ dễ kiếm | Trận mỗi mẫu | Mẫu mới thua chủ yếu vì |
|---|---|---|---|---|---|
| Kiếm tu | 38/3/46 | 86/50/80 | như mẫu mới | 1164 | gục trong 3 hiệp (178), thua sát nút (119), thiếu sát thương (18) |
| Thể tu | 57/30/66 | 76/40/75 | 81/38/75 | 1164 | gục trong 3 hiệp (175), thua sát nút (170), thiếu sát thương (39) |
| Phật tu | 59/7/45 | 81/21/66 | như mẫu mới | 1164 | thua sát nút (170), thiếu sát thương (153), gục trong 3 hiệp (96) |
| Nhạc tu | 29/3/40 | 77/63/87 | như mẫu mới | 1164 | thua sát nút (127), gục trong 3 hiệp (96), thiếu sát thương (43) |
| Đan tu | 20/4/33 | 70/40/66 | như mẫu mới | 1164 | gục trong 3 hiệp (207), cạn linh lực (156), thua sát nút (87) |
| Khí tu | 4/0/9 | 60/49/90 | như mẫu mới | 1164 | cạn linh lực (187), thiếu sát thương (84), thua sát nút (64) |
| Phù tu | 1/0/3 | 69/46/77 | như mẫu mới | 1164 | thua sát nút (182), gục trong 3 hiệp (102), cạn linh lực (70) |
| Trận tu | 34/6/46 | 64/45/63 | như mẫu mới | 1164 | thua sát nút (181), gục trong 3 hiệp (174), thiếu sát thương (122) |
| Ngự thú sư | 32/4/41 | 62/36/56 | 65/44/85 | 1164 | gục trong 3 hiệp (252), thua sát nút (142), cạn linh lực (129) |
| Khôi lỗi sư | 23/0/27 | 61/10/58 | 73/58/89 | 1164 | thua sát nút (229), gục trong 3 hiệp (192), thiếu sát thương (147) |
| Ma tu | 46/18/66 | 73/45/83 | như mẫu mới | 1164 | thua sát nút (174), gục trong 3 hiệp (139), thiếu sát thương (70) |
| Thi tu | 40/16/44 | 80/34/61 | như mẫu mới | 1164 | thua sát nút (183), gục trong 3 hiệp (148), thiếu sát thương (88) |
| Quỷ tu | 29/5/40 | 52/41/64 | như mẫu mới | 1164 | thua sát nút (213), gục trong 3 hiệp (179), thiếu sát thương (120) |
| Độc tu | 43/9/44 | 68/37/76 | như mẫu mới | 1164 | gục trong 3 hiệp (226), thua sát nút (178), thiếu sát thương (56) |
| Hợp hoan | 12/0/20 | 54/26/77 | như mẫu mới | 1164 | thua sát nút (240), gục trong 3 hiệp (235), thiếu sát thương (66) |
| Hỏa tu | 3/0/9 | 82/48/87 | như mẫu mới | 1164 | thua sát nút (147), gục trong 3 hiệp (138), thiếu sát thương (37) |
| Lôi tu | chưa có mẫu | 64/34/72 | 65/24/71 | 1164 | thua sát nút (218), gục trong 3 hiệp (178), thiếu sát thương (63) |
| Băng tu | chưa có mẫu | 95/68/84 | như mẫu mới | 1164 | thua sát nút (80), thiếu sát thương (69), gục trong 3 hiệp (38) |
| Thích khách | 42/13/45 | 79/46/91 | như mẫu mới | 1164 | thua sát nút (165), gục trong 3 hiệp (125), thiếu sát thương (33) |
| Nho tu | chưa có mẫu | 74/52/78 | như mẫu mới | 1164 | gục trong 3 hiệp (170), thua sát nút (146), thiếu sát thương (58) |
| Huyết tu | 55/15/61 | 85/58/79 | như mẫu mới | 1164 | gục trong 3 hiệp (118), thua sát nút (92), thiếu sát thương (75) |
| Kim tu | chưa có mẫu | 90/54/83 | 69/52/82 | 1164 | gục trong 3 hiệp (151), thua sát nút (75), thiếu sát thương (36) |
| Mộc tu | chưa có mẫu | 96/69/88 | như mẫu mới | 1164 | thua sát nút (96), gục trong 3 hiệp (60), thiếu sát thương (25) |
| Thổ tu | chưa có mẫu | 84/55/79 | như mẫu mới | 1164 | thua sát nút (153), gục trong 3 hiệp (115), thiếu sát thương (47) |
| Phong tu | chưa có mẫu | 87/59/88 | như mẫu mới | 1164 | thua sát nút (138), gục trong 3 hiệp (95), thiếu sát thương (24) |
| Ám tu | chưa có mẫu | 86/52/77 | như mẫu mới | 1164 | gục trong 3 hiệp (146), thua sát nút (107), cạn linh lực (58) |

### Nguyên Anh

| Hướng tu | Mẫu cũ | Mẫu mới | Chỉ dùng đồ dễ kiếm | Trận mỗi mẫu | Mẫu mới thua chủ yếu vì |
|---|---|---|---|---|---|
| Kiếm tu | 47/15/55 | 72/51/58 | như mẫu mới | 816 | gục trong 3 hiệp (145), cạn linh lực (78), thiếu sát thương (45) |
| Thể tu | 31/33/83 | 61/37/84 | như mẫu mới | 816 | thua sát nút (126), thiếu sát thương (93), gục trong 3 hiệp (68) |
| Phật tu | 48/5/48 | 89/28/79 | 66/26/62 | 816 | thua sát nút (110), gục trong 3 hiệp (100), thiếu sát thương (71) |
| Nhạc tu | 0/0/2 | 44/32/75 | như mẫu mới | 816 | gục trong 3 hiệp (209), thua sát nút (84), thiếu sát thương (76) |
| Đan tu | 50/14/58 | 91/56/91 | 60/35/74 | 816 | gục trong 3 hiệp (52), thua sát nút (43), thiếu sát thương (42) |
| Khí tu | 12/1/14 | 75/29/75 | như mẫu mới | 816 | thua sát nút (128), thiếu sát thương (85), cạn linh lực (74) |
| Phù tu | 0/0/2 | 79/43/90 | như mẫu mới | 816 | gục trong 3 hiệp (107), thua sát nút (73), thiếu sát thương (46) |
| Trận tu | 19/3/30 | 69/37/76 | như mẫu mới | 816 | thua sát nút (147), thiếu sát thương (110), gục trong 3 hiệp (55) |
| Ngự thú sư | 8/0/21 | 36/22/65 | 54/38/79 | 816 | thua sát nút (160), gục trong 3 hiệp (147), thiếu sát thương (114) |
| Khôi lỗi sư | 1/0/6 | 58/35/76 | 73/44/81 | 816 | thua sát nút (184), gục trong 3 hiệp (85), thiếu sát thương (75) |
| Ma tu | 33/6/43 | 79/46/83 | như mẫu mới | 816 | thua sát nút (106), gục trong 3 hiệp (75), thiếu sát thương (67) |
| Thi tu | 12/5/24 | 43/25/53 | 34/26/46 | 816 | thua sát nút (202), thiếu sát thương (145), gục trong 3 hiệp (131) |
| Quỷ tu | 21/3/31 | 62/40/79 | như mẫu mới | 816 | gục trong 3 hiệp (166), thua sát nút (127), thiếu sát thương (31) |
| Độc tu | 14/3/28 | 68/39/75 | như mẫu mới | 816 | thua sát nút (167), thiếu sát thương (105), gục trong 3 hiệp (49) |
| Hợp hoan | 3/0/5 | 36/12/62 | 26/21/62 | 816 | gục trong 3 hiệp (235), thua sát nút (133), thiếu sát thương (120) |
| Hỏa tu | 7/0/12 | 89/39/85 | 84/36/71 | 816 | gục trong 3 hiệp (126), thua sát nút (56), thiếu sát thương (47) |
| Lôi tu | chưa có mẫu | 86/57/92 | 82/41/85 | 816 | thua sát nút (87), gục trong 3 hiệp (67), thiếu sát thương (19) |
| Băng tu | chưa có mẫu | 78/41/78 | 45/21/48 | 816 | thua sát nút (138), thiếu sát thương (79), gục trong 3 hiệp (41) |
| Thích khách | 15/3/36 | 85/43/97 | như mẫu mới | 816 | thua sát nút (94), thiếu sát thương (48), gục trong 3 hiệp (33) |
| Nho tu | chưa có mẫu | 60/33/79 | như mẫu mới | 816 | gục trong 3 hiệp (181), thiếu sát thương (69), hết hiệp (52) |
| Huyết tu | 39/3/44 | 91/40/81 | 72/43/66 | 816 | gục trong 3 hiệp (115), thua sát nút (58), cạn linh lực (39) |
| Kim tu | chưa có mẫu | 76/35/85 | 76/21/50 | 816 | gục trong 3 hiệp (138), thua sát nút (81), thiếu sát thương (43) |
| Mộc tu | chưa có mẫu | 79/29/85 | như mẫu mới | 816 | thiếu sát thương (104), gục trong 3 hiệp (101), thua sát nút (83) |
| Thổ tu | chưa có mẫu | 94/51/90 | như mẫu mới | 816 | thua sát nút (82), thiếu sát thương (42), gục trong 3 hiệp (41) |
| Phong tu | chưa có mẫu | 66/30/74 | 67/33/68 | 816 | gục trong 3 hiệp (205), thua sát nút (128), thiếu sát thương (22) |
| Ám tu | chưa có mẫu | 75/35/69 | 59/12/56 | 816 | gục trong 3 hiệp (215), thua sát nút (89), thiếu sát thương (12) |

### Hóa Thần

| Hướng tu | Mẫu cũ | Mẫu mới | Chỉ dùng đồ dễ kiếm | Trận mỗi mẫu | Mẫu mới thua chủ yếu vì |
|---|---|---|---|---|---|
| Kiếm tu | 21/0/14 | 42/20/38 | 35/21/41 | 396 | cạn linh lực (93), thua sát nút (70), thiếu sát thương (60) |
| Thể tu | 12/4/36 | 52/17/73 | 26/6/44 | 396 | cạn linh lực (72), thiếu sát thương (65), thua sát nút (55) |
| Phật tu | 2/1/11 | 81/23/76 | 55/12/38 | 396 | thiếu sát thương (68), thua sát nút (41), gục trong 3 hiệp (27) |
| Nhạc tu | 6/0/14 | 44/24/60 | như mẫu mới | 396 | thiếu sát thương (103), thua sát nút (58), hết hiệp (42) |
| Đan tu | 14/1/5 | 52/45/52 | 36/15/39 | 396 | thiếu sát thương (78), cạn linh lực (69), thua sát nút (41) |
| Khí tu | 10/0/13 | 67/41/64 | 44/26/48 | 396 | thua sát nút (67), thiếu sát thương (64), hết hiệp (22) |
| Phù tu | 5/0/14 | 19/3/29 | như mẫu mới | 396 | gục trong 3 hiệp (212), thiếu sát thương (53), thua sát nút (42) |
| Trận tu | 2/1/7 | 52/22/44 | như mẫu mới | 396 | gục trong 3 hiệp (84), thua sát nút (77), thiếu sát thương (66) |
| Ngự thú sư | 3/0/5 | 27/12/30 | 35/11/35 | 396 | gục trong 3 hiệp (144), thua sát nút (71), thiếu sát thương (63) |
| Khôi lỗi sư | 5/0/9 | 38/8/49 | 45/6/45 | 396 | gục trong 3 hiệp (94), thiếu sát thương (89), thua sát nút (79) |
| Ma tu | 15/11/45 | 36/13/42 | 27/6/38 | 396 | gục trong 3 hiệp (156), thiếu sát thương (63), thua sát nút (44) |
| Thi tu | 4/0/14 | 38/20/41 | như mẫu mới | 396 | gục trong 3 hiệp (99), thua sát nút (85), thiếu sát thương (79) |
| Quỷ tu | 20/0/20 | 35/8/45 | 21/6/26 | 396 | gục trong 3 hiệp (144), thiếu sát thương (76), thua sát nút (61) |
| Độc tu | 26/0/27 | 45/15/73 | 33/14/35 | 396 | gục trong 3 hiệp (78), thiếu sát thương (61), thua sát nút (49) |
| Hợp hoan | 5/0/17 | 34/11/74 | 17/9/30 | 396 | thiếu sát thương (90), thua sát nút (72), cạn linh lực (41) |
| Hỏa tu | 17/0/17 | 84/38/83 | 47/24/50 | 396 | thua sát nút (63), thiếu sát thương (49), cạn linh lực (9) |
| Lôi tu | chưa có mẫu | 47/30/65 | 61/23/55 | 396 | gục trong 3 hiệp (107), thua sát nút (76), thiếu sát thương (25) |
| Băng tu | chưa có mẫu | 62/48/64 | 24/11/26 | 396 | hết hiệp (64), thiếu sát thương (56), thua sát nút (37) |
| Thích khách | 4/0/9 | 59/33/76 | 47/23/71 | 396 | thua sát nút (67), thiếu sát thương (55), gục trong 3 hiệp (50) |
| Nho tu | chưa có mẫu | 37/15/52 | như mẫu mới | 396 | thiếu sát thương (82), gục trong 3 hiệp (75), thua sát nút (71) |
| Huyết tu | 20/12/38 | 50/17/61 | 32/12/33 | 396 | gục trong 3 hiệp (78), thua sát nút (72), thiếu sát thương (68) |
| Kim tu | chưa có mẫu | 68/18/55 | 67/14/39 | 396 | thua sát nút (112), thiếu sát thương (59), gục trong 3 hiệp (38) |
| Mộc tu | chưa có mẫu | 67/27/65 | 30/9/33 | 396 | gục trong 3 hiệp (59), thiếu sát thương (48), thua sát nút (48) |
| Thổ tu | chưa có mẫu | 70/26/46 | 36/14/38 | 396 | thua sát nút (90), thiếu sát thương (76), gục trong 3 hiệp (23) |
| Phong tu | chưa có mẫu | 59/23/53 | 45/18/41 | 396 | gục trong 3 hiệp (115), thua sát nút (76), thiếu sát thương (16) |
| Ám tu | chưa có mẫu | 70/26/64 | 59/14/36 | 396 | thua sát nút (68), gục trong 3 hiệp (50), thiếu sát thương (43) |

## Món và vòng chiêu của từng hướng tu

Món đứng trước quan trọng hơn. "Khó kiếm" là món không tiệm thường nào bán và không kẻ địch thường nào hay rơi ở cảnh giới đó: chỉ có ở đấu giá, rơi hiếm, luyện chế hoặc sự kiện ngẫu nhiên. "Còn thiếu" là phần vòng chiêu chưa khép: chiêu mạnh thêm nhờ một trạng thái mà bộ không tạo ra, hoặc phái chưa có đủ chiêu đánh kiếm được ở cảnh giới đó.

### Kiếm tu

- **Phàm Nhân:** Hậu Thổ Thuẫn, Thú Miên Quyết, Trọng Nhạc Kiếm Pháp, Thiết Kiếm. Khó kiếm: Thú Miên Quyết (dùng tạm Dẫn Khí Quyết).
- **Luyện Khí:** Canh Kim Quyết, Quy Giáp Thuẫn, Thanh Đằng Công, Tịch Âm Y, Thanh Vân Kiếm Quyết, Thanh Phong Kiếm.
- **Trúc Cơ:** Băng Kính Hộ Thân Quyết, Thanh Sương Kiếm, Tuyết Bằng Kiếm, Thanh Phong Kiếm, Sương Nhận Ngưng Thần Kinh, Dạ Tức Quyết, Phá Trận Cổ, Thiết Kiếm. Thêm khi còn ô: Bách Thảo Dược Sừ.
- **Kết Đan:** Thu Thủy Kiếm Quyết, Thái Bạch Kiếm Tâm, Kim Lan Cà Sa, Thừa Ảnh Kiếm, Tam Dương Kinh, Tử Kim Bát Vu, Sương Nhận Ngưng Thần Kinh, Thiết Kiếm, Tịch Dạ Kiếm Quyết. Thêm khi còn ô: Hàm Thiền Ngọc, Tịch Hồn Kiếm.
- **Nguyên Anh:** Bát Bảo Kim Chung, Thu Mệnh Tâm Kinh, Thái Bạch Kiếm Tâm, Huyền Băng Bảo Kính, Thừa Ảnh Kiếm, Kim Thân Pháp Tướng, Minh Phủ Lệnh, Thiết Kiếm, Tử Kim Phi Kiếm, Tuyết Bằng Kiếm. Thêm khi còn ô: Thanh Sương Kiếm, Tháp Chủ Tàn Ấn.
- **Hóa Thần:** Phá Sơn Thần Quyền, Toái Tinh Kiếm Điển, Hỏa Loan Vũ Y, Kinh Hồng Tiên Kiếm, Huyền Minh Quy Bội, Thanh Vân Kiếm Quyết, Mặc Uyên Kinh, Thanh Vân Đoạn Phong, Trọng Nhạc Kiếm Pháp, Tuyết Bằng Kiếm, Cương Phong Kiếm. Thêm khi còn ô: Đoạn Thiên Kiếm Tuệ. Khó kiếm: Phá Sơn Thần Quyền (dùng tạm Phân Nhạc Kiếm Quyết), Toái Tinh Kiếm Điển (dùng tạm Huyền Vũ Chiến Giáp), Hỏa Loan Vũ Y (dùng tạm Dạ Hành Y), Huyền Minh Quy Bội (dùng tạm Kim Cương Luyện Thân), Thanh Vân Đoạn Phong, Cương Phong Kiếm.

### Thể tu

- **Phàm Nhân:** Hàn Lưu Quyết, Kim Chung Tráo, Khai Bi Quyền, Truy Phong Tiêu.
- **Luyện Khí:** Xích Nham Đoán Thể Quyết, Khai Bi Quyền, Xà Độc Tiêu, Kim Chung Tráo, Thanh Đằng Công, Đoạn Thiên Kiếm Tiêm. Thêm khi còn ô: Phong Ảnh Chưởng.
- **Trúc Cơ:** Thanh Tùng Châm Quyết, Bàn Thạch Hộ Thể Công, Thanh Đằng Công, Tuyết Bằng Kiếm, Phượng Quan Châu, Khai Bi Quyền, Xích Dương Công, Xích Nham Đoán Thể Quyết. Thêm khi còn ô: Thanh Hư Đạo Đăng.
- **Kết Đan:** Liệt Dương Luyện Thể, Hỗn Nguyên Luyện Thể Kinh, Lôi Mạch Luyện Thể, Cổ Thụ Quyền, Trấn Nhạc Quyền, Khu Yêu Tiên, Lôi Chấn Công, Phong Ảnh Chưởng, Bàn Thạch Hộ Thể Công. Thêm khi còn ô: Vô Ảnh Ngoa. Khó kiếm: Khu Yêu Tiên (dùng tạm Toái Thạch Quyền Sáo). Còn thiếu: Cổ Thụ Quyền cần hồi sinh lực mà bộ chưa có chiêu gây ra.
- **Nguyên Anh:** Cổ Thụ Quyền, Triều Tức Luyện Thân Kinh, Thu Mệnh Tâm Kinh, Liệt Dương Luyện Thể, Huyền Băng Bảo Kính, Bàn Căn Quyết, Long Tượng Bá Thể, Phong Ảnh Chưởng, Thổ Linh Kinh. Thêm khi còn ô: Bí Hí Trấn Bi, Khinh Thân Quyết, Hàng Ma Kim Xử. Còn thiếu: Cổ Thụ Quyền cần hồi sinh lực mà bộ chưa có chiêu gây ra.
- **Hóa Thần:** Thái Cổ Luyện Thân, Hỏa Loan Vũ Y, Huyền Vũ Chân Kinh, Cổ Thụ Quyền, Lôi Mạch Luyện Thể, Khai Thiên Quyền, Huyền Minh Quy Bội, Huyền Vũ Chiến Giáp, Phá Sơn Thần Quyền, Ngưu Bì Hộ Uyển. Thêm khi còn ô: Thái Sơn Áp Đỉnh. Khó kiếm: Thái Cổ Luyện Thân (dùng tạm Triều Tức Luyện Thân Kinh), Hỏa Loan Vũ Y (dùng tạm Phong Cốt Luyện Thể), Huyền Vũ Chân Kinh (dùng tạm Huyền Quy Đoán Thể), Khai Thiên Quyền (dùng tạm Xích Viêm Đao), Huyền Minh Quy Bội, Phá Sơn Thần Quyền. Còn thiếu: Cổ Thụ Quyền cần hồi sinh lực mà bộ chưa có chiêu gây ra.

### Phật tu

- **Phàm Nhân:** Thú Miên Quyết, Kim Chung Tráo, Lang Nha Chủy, Thiết Tích Trượng. Khó kiếm: Thú Miên Quyết (dùng tạm U Minh Quyết). Còn thiếu: phái mới có 2 chiêu đánh kiếm được (Kim Cương Chưởng, Thiết Tích Trượng).
- **Luyện Khí:** Kim Chung Tráo, Địa Tạng Tâm Kinh, Xích Viêm Ấn, Kim Cương Chưởng, Tịch Âm Y, Phạn Âm Mộc Ngư. Thêm khi còn ô: Thiết Tích Trượng.
- **Trúc Cơ:** Minh Tuyền Tĩnh Kinh, Kim Chung Tráo, Giao Cân Cung, Phục Hổ Quyền, Kim Cang Pháp Luân, Phạn Âm Mộc Ngư, Sư Tử Hống. Thêm khi còn ô: Hộ Thân Phù Sách, Tử Kim Bát Vu.
- **Kết Đan:** Bát Nhã Tâm Kinh, La Hán Kim Châu, Bí Hí Trấn Bi, Tử Kim Bát Vu, Kim Lan Cà Sa, Bất Động Minh Vương Kinh, Địa Tạng Tâm Kinh, Đại Bi Chú, Kim Chung Tráo.
- **Nguyên Anh:** Hàng Ma Kim Xử, La Hán Kim Châu, Đại Bi Chú, Kim Cương Luyện Thân, Bất Động Minh Vương Kinh, Liệt Dương Luyện Thể, Kim Chung Tráo, Dược Vương Mộc Tâm, Bát Nhã Tâm Kinh, Hương Hỏa Tâm Kinh. Thêm khi còn ô: Khí Linh Bảo Giám. Khó kiếm: Hàng Ma Kim Xử (dùng tạm Kim Thân Pháp Tướng), Kim Cương Luyện Thân (dùng tạm Kim Lan Cà Sa), Dược Vương Mộc Tâm (dùng tạm Minh Phủ Lệnh).
- **Hóa Thần:** Hàng Ma Kim Xử, La Hán Kim Châu, Đại Bi Chú, Dạ Hành Y, Như Lai Tạng Kinh, Huyền Minh Quy Bội, Kim Lan Cà Sa, Kim Cương Luyện Thân, Địa Tạng Tâm Kinh, Thiên Công Ngự Khí, Thiết Tích Trượng. Thêm khi còn ô: Thái Cổ Yêu Đan. Khó kiếm: Hàng Ma Kim Xử (dùng tạm Liệt Hổ Đao), Như Lai Tạng Kinh (dùng tạm Huyền Nham Chân Kinh), Huyền Minh Quy Bội (dùng tạm Huyền Hoàng Tạo Hóa Kinh).

### Nhạc tu

- **Phàm Nhân:** Kim Chung Tráo, Tàng Khí Ngọc Bội, Thanh Trúc Tiêu, Tùng Mộc Cầm.
- **Luyện Khí:** Ngũ Âm Tâm Quyết, Hàn Nguyệt Địch, Tụng Văn Quyết, Phá Trận Cổ, Thiết Phách Bản, Âm Hàn Quyết. Thêm khi còn ô: Huyền Thiết Hộ Uyển.
- **Trúc Cơ:** Quan Triều Kinh, Phá Trận Cổ, Hàn Nguyệt Địch, Huyết Lang Chủy, Lôi Hỏa Phá Tà Chưởng, Lưu Thủy Khúc, Phục Hổ Quyền, Thiết Phách Bản. Thêm khi còn ô: Minh Tuyền Tĩnh Kinh.
- **Kết Đan:** Ngưng Huyết Châu, Nhiếp Hồn Linh, Hư Ảnh Quyết, Lưu Vân Quyết, Tiêu Vĩ Cầm, Phong Nhập Tùng, Bình Sa Lạc Nhạn. Thêm khi còn ô: Vô Ảnh Ngoa, Huyền Băng Bảo Kính.
- **Nguyên Anh:** Lưu Vân Quyết, Bát Nhã Tâm Kinh, Huyền Băng Bảo Kính, Khô Mạch Chỉ, Thiết Huyền Tỳ Bà, Bát Bảo Kim Chung, Thiết Phách Bản, Phá Trận Cổ, Kim Thân Pháp Tướng.
- **Hóa Thần:** Thanh Đế Trường Xuân Kinh, Dạ Hành Y, Liệt Hổ Đao, Ngọc Dịch Quyết, Huyền Vũ Chiến Giáp, Phá Trận Cổ, Lưu Thủy Khúc, Tùng Mộc Cầm, Thiết Huyền Tỳ Bà. Thêm khi còn ô: Huyền Minh Quy Bội, Phong Nhập Tùng, Bỉ Ngạn Trâm.

### Đan tu

- **Phàm Nhân:** Truy Phong Tiêu, Bách Thảo Hồ Lô, Bích Thủy Hồi Xuân Thuật, Huyền Thủy Quyết. Thêm khi còn ô: Cốt Thứ. Còn thiếu: phái chưa có chiêu đánh nào kiếm được.
- **Luyện Khí:** Xuân Vũ Nhuận Mạch Quyết, Bách Thảo Hồ Lô, Hàn Thiết Đao, Mê Tung Bộ, Đằng La Thủ, Bích Thủy Hồi Xuân Thuật. Thêm khi còn ô: Huyền Thiết Hộ Uyển. Còn thiếu: phái mới có 2 chiêu đánh kiếm được (Đằng La Thủ, Phích Lịch Đan Lô).
- **Trúc Cơ:** Mê Tung Bộ, Bàn Thạch Hộ Thể Công, Phích Lịch Đan Lô, Tri Ngôn Thiên, Đoạn Trường Chỉ Pháp, Bách Thảo Hồ Lô, Trường Xuân Công, Dưỡng Thảo Quyết. Thêm khi còn ô: Huyền Quy Thuẫn.
- **Kết Đan:** Tử Kim Đan Lô, Liệt Dương Kiếm Điển, Vạn Dược Tâm Kinh, Nhiếp Hồn Linh, Thanh Nang Dược Kinh, Xuân Vũ Nhuận Mạch Quyết, Trường Xuân Công, Khô Mộc Phùng Xuân Quyết. Thêm khi còn ô: Ngưng Huyết Châu, Liệt Dương Thần Kích.
- **Nguyên Anh:** Thanh Đế Trường Xuân Kinh, Ngọc Dịch Quyết, Lưu Ly Tiên Đăng, Vô Ảnh Ngoa, Kim Lan Cà Sa, Lôi Viêm Bạo Chưởng, Lẫm Đông Quyết, Xuân Vũ Nhuận Mạch Quyết. Thêm khi còn ô: Thanh Nang Dược Kinh, Âm Ti Ấn. Khó kiếm: Thanh Đế Trường Xuân Kinh (dùng tạm Tam Dương Kinh), Ngọc Dịch Quyết (dùng tạm Chưởng Tâm Lôi), Lưu Ly Tiên Đăng (dùng tạm Bát Bảo Kim Chung).
- **Hóa Thần:** Khai Vật Chân Kinh, Kim Thuế Bảo Y, Cửu Chuyển Đan Kinh, Tam Muội Đan Hỏa, Hạc Lệ Tiêu, Linh Lung Trấn Nhạc Tháp, Thái Cổ Yêu Đan, Tử Kim Đan Lô, Ôn Lô Quyết, Thanh Nang Dược Kinh, Xuân Vũ Nhuận Mạch Quyết. Thêm khi còn ô: Huyền Minh Quy Bội, Toan Nghê Lư. Khó kiếm: Khai Vật Chân Kinh (dùng tạm Vạn Dược Tâm Kinh), Kim Thuế Bảo Y (dùng tạm Trường Xuân Công), Cửu Chuyển Đan Kinh (dùng tạm Thanh Đế Trường Xuân Kinh), Tam Muội Đan Hỏa (dùng tạm Liệt Ưng Cung), Hạc Lệ Tiêu, Thái Cổ Yêu Đan.

### Khí tu

- **Phàm Nhân:** Hậu Thổ Thuẫn, Tôi Hỏa Chùy, Bách Luyện Quyết, Thanh Tâm Ngọc. Còn thiếu: phái mới có 1 chiêu đánh kiếm được (Tôi Hỏa Chùy).
- **Luyện Khí:** Thanh Ngọc Trấn Chỉ, Tôi Hỏa Chùy, Thú Miên Quyết, Bách Luyện Quyết, Dung Kim Thủ, Dẫn Khí Quyết. Thêm khi còn ô: Quy Giáp Thuẫn. Khó kiếm: Thú Miên Quyết.
- **Trúc Cơ:** Hư Ảnh Quyết, Mê Tung Bộ, Tử Mẫu Phi Hoàn, Dung Kim Thủ, Lôi Âm Ấn, Hàn Sương Tỏa, Lôi Ngục Quyết, Địa Hỏa Ôn Lô Kinh.
- **Kết Đan:** Quy Hải Kinh, Băng Kính Hộ Thân Quyết, Bát Bảo Kim Chung, Kim Lan Cà Sa, Liệt Địa Quyền, Dung Kim Thủ, Khí Linh Bảo Giám, Toái Giáp Lôi Toa. Thêm khi còn ô: Giao Lân Giáp.
- **Nguyên Anh:** Bát Bảo Kim Chung, Kim Thân Pháp Tướng, Toái Phách Thứ, Khí Linh Bảo Giám, Lưu Vân Quyết, Thiên Diện Pháp Y, Trấn Nhạc Quyền, Địa Hỏa Ôn Lô Kinh, Dung Kim Thủ, Bát Nhã Tâm Kinh. Thêm khi còn ô: Ngũ Sắc Phong Đinh, Ô Kim Chiến Giáp.
- **Hóa Thần:** Liệt Hổ Đao, Khai Vật Chân Kinh, Huyền Nham Chân Kinh, Địa Hỏa Ôn Lô Kinh, Bàn Long Thuẫn, Phong Bích Quyết, Tử Thụ Tiên Y, Dung Kim Thủ. Thêm khi còn ô: Đại Địa Tái Vật Kinh, Huyền Minh Quy Bội, Thái Cổ Yêu Đan. Khó kiếm: Khai Vật Chân Kinh (dùng tạm Huyền Minh Chân Kinh), Bàn Long Thuẫn (dùng tạm Ngũ Sắc Phong Đinh).

### Phù tu

- **Phàm Nhân:** Lạc Hồn Ấn, Lôi Bì Quyết, Ngũ Lôi Ấn, Hàn Băng Ấn.
- **Luyện Khí:** Ngưng Thủy Phù Quyết, Minh Kính Chỉ Thủy Quyết, Kim Chung Tráo, Ngũ Lôi Ấn, Xích Viêm Ấn, Áp Sơn Phù Quyết.
- **Trúc Cơ:** Đào Mộc Phù Kiếm, Ngưng Thủy Phù Quyết, Chỉ Thủy Tâm Kinh, Đoạt Sinh Câu, Hộ Thân Phù Sách, Mộc Hỏa Thông Linh Quyết, Đồng Bì Thiết Cốt, Mê Tung Bộ. Thêm khi còn ô: Đồng Tâm Kết, Truy Hồn Tiêu.
- **Kết Đan:** Ngưng Thủy Phù Quyết, Đào Mộc Phù Kiếm, Tam Nguyên Quy Nhất Công, Lôi Ngục Quyết, Vô Ảnh Ngoa, Minh Kính Chỉ Thủy Quyết, Tịnh Uế Phù Bút, Chỉ Thủy Tâm Kinh, Xích Tước Phù Lục. Thêm khi còn ô: Huyền Băng Bảo Kính, Hàn Băng Ấn.
- **Nguyên Anh:** Ngưng Thủy Phù Quyết, Huyền Vũ Thuẫn, Lưu Vân Quyết, Hỏa Phượng Niết Bàn Kinh, Bát Bảo Kim Chung, Huyền Băng Bảo Kính, Minh Kính Chỉ Thủy Quyết, Xích Tước Phù Lục, Tam Nguyên Quy Nhất Công, Áp Sơn Phù Quyết. Thêm khi còn ô: Ngũ Sắc Phong Đinh, Minh Phủ Lệnh.
- **Hóa Thần:** Cửu Tiêu Ngự Lôi Quyết, Huyền Vũ Chiến Giáp, Thiên Sơn Tuyết Kinh, Liệt Ưng Cung, Ngũ Lôi Ấn, Chỉ Thủy Tâm Kinh, Vạn Phù Tề Phát, Xích Diễm Thần Châm, Tịnh Uế Phù Bút, Xích Tước Phù Lục.

### Trận tu

- **Phàm Nhân:** Khốn Thạch Trận Kỳ, Cốt Thứ, Thanh Mộc Quyết, Thủy Mạc Hộ Trận. Còn thiếu: phái mới có 1 chiêu đánh kiếm được (Khốn Thạch Trận Kỳ).
- **Luyện Khí:** Cửu Cung Trận Quyết, Khốn Thạch Trận Kỳ, Thạch Trung Tàng Kim Quyết, Hổ Cốt Đao, Thủy Mạc Hộ Trận, Thanh Phong Kiếm.
- **Trúc Cơ:** Lôi Ngục Quyết, Khốn Thạch Trận Kỳ, Cửu Cung Trận Quyết, Thạch Trung Tàng Kim Quyết, Xích Diễm Hồ Lô, Xích Tước Phù Lục, Vạn Dược Tâm Kinh, Phá Trận Cổ. Thêm khi còn ô: Lôi Âm Ấn, Truy Hồn Tiêu.
- **Kết Đan:** Phá Cấm Trận Bàn, Cửu Cung Trận Quyết, Thu Mệnh Tâm Kinh, Thanh Mộc Thuẫn, Trấn Nhạc Định Hồn Kinh, Liệt Địa Quyền, Triền Hồn Ti, Thạch Trung Tàng Kim Quyết, Thủy Mạc Hộ Trận. Thêm khi còn ô: Bảng Thủ Kim Bài.
- **Nguyên Anh:** Thiên La Lôi Trận, Khốn Thạch Trận Kỳ, Trấn Nhạc Định Hồn Kinh, Bát Bảo Kim Chung, Hộ Tâm Nội Giáp, Hỏa Thổ Đồng Nguyên Kinh, Kim Thân Pháp Tướng, Liệt Dương Luyện Thể, Thạch Trung Tàng Kim Quyết, Liệt Dương Thần Kích. Thêm khi còn ô: Triều Âm Bội.
- **Hóa Thần:** Khốn Thạch Trận Kỳ, Huyền Nham Chân Kinh, Liệt Hổ Đao, Hạo Hải Chân Kinh, Liệt Diễm Hộ Thân Quyết, Ngũ Sắc Phong Đinh, Lôi Quang Ngoa, Tử Thụ Tiên Y, Thạch Trung Tàng Kim Quyết. Thêm khi còn ô: Tuyết Phách Thuẫn, Viên Tâm Mộc Ngư.

### Ngự thú sư

- **Phàm Nhân:** Dưỡng Thú Quyết, Tụ Lý Tiễn, Quy Giáp Thuẫn, Thú Cốt Địch. Thêm khi còn ô: Thiết Kiếm. Khó kiếm: Dưỡng Thú Quyết (dùng tạm Bách Luyện Quyết), Thú Cốt Địch (dùng tạm U Minh Quyết). Còn thiếu: phái chưa có chiêu đánh nào kiếm được.
- **Luyện Khí:** Dưỡng Thú Quyết, Mê Tung Bộ, Phá Trận Cổ, Dưỡng Hạch Đăng, Ngự Thú Ấn, Ngự Thú Hoàn. Thêm khi còn ô: Lang Nha Chủy. Khó kiếm: Dưỡng Hạch Đăng (dùng tạm Xuân Vũ Nhuận Mạch Quyết), Dưỡng Thú Quyết (dùng tạm Tịch Âm Y), Ngự Thú Ấn (dùng tạm Đoạt Sinh Câu), Ngự Thú Hoàn. Còn thiếu: phái mới có 2 chiêu đánh kiếm được (Ngự Thú Ấn, Ngự Thú Hoàn).
- **Trúc Cơ:** Mục Yêu Kinh, Thanh Mộc Thuẫn, Tịch Hồn Kinh, Đoạt Sinh Câu, Đồng Bì Thiết Cốt, Ngự Thú Hoàn, Ngự Thú Ấn, Vạn Thú Tề Minh. Thêm khi còn ô: Linh Thú Đại. Khó kiếm: Mục Yêu Kinh (dùng tạm Hư Ảnh Quyết), Ngự Thú Hoàn (dùng tạm Băng Kính Hộ Thân Quyết), Ngự Thú Ấn (dùng tạm Phược Tiên Tác), Vạn Thú Tề Minh.
- **Kết Đan:** Dưỡng Thú Quyết, Thanh Nang Dược Kinh, Dược Vương Mộc Tâm, Liệt Dương Thần Kích, Lôi Giáp Quyết, Khu Yêu Tiên, Thú Cốt Địch, Vạn Yêu Phiên, Ngự Thú Ấn. Thêm khi còn ô: Xuân Thu Bút. Khó kiếm: Dược Vương Mộc Tâm (dùng tạm Hỏa Thổ Đồng Nguyên Kinh), Dưỡng Thú Quyết (dùng tạm Lưu Vân Quyết), Khu Yêu Tiên (dùng tạm Ngưng Huyết Châu), Thú Cốt Địch (dùng tạm Minh Phủ Lệnh), Ngự Thú Ấn.
- **Nguyên Anh:** Thú Hoàng Chân Kinh, Huyền Nham Chân Kinh, Liệt Hổ Đao, Liệt Diễm Hộ Thân Quyết, Tức Nhưỡng, Bách Thú Linh Bài, Khu Yêu Tiên, Thú Cốt Địch, Vạn Yêu Phiên, Ngự Thú Hoàn. Thêm khi còn ô: Dưỡng Thú Quyết. Khó kiếm: Huyền Nham Chân Kinh (dùng tạm Lưu Vân Quyết), Thú Hoàng Chân Kinh (dùng tạm Hỏa Phượng Niết Bàn Kinh), Liệt Hổ Đao (dùng tạm Bát Bảo Kim Chung), Liệt Diễm Hộ Thân Quyết (dùng tạm Liệt Dương Thần Kích), Bách Thú Linh Bài (dùng tạm Hỏa Thổ Đồng Nguyên Kinh), Khu Yêu Tiên (dùng tạm Ngưng Huyết Châu), Thú Cốt Địch, Ngự Thú Hoàn.
- **Hóa Thần:** Thú Hoàng Chân Kinh, Dưỡng Thú Quyết, Cao Sơn Lưu Thủy, Hạo Nhiên Chân Kinh, Hỗn Thiên Lăng, Yêu Hoàng Phiên, Xích Diễm Thần Châm, Phá Sơn Thần Quyền, Bách Thú Linh Bài, Ngự Thú Hoàn, Khốn Yêu Tác. Khó kiếm: Cao Sơn Lưu Thủy (dùng tạm Thanh Đế Trường Xuân Kinh), Hạo Nhiên Chân Kinh (dùng tạm Khô Hồn Chưởng), Thú Hoàng Chân Kinh (dùng tạm Thiên Cương Lôi Quyết), Hỗn Thiên Lăng (dùng tạm Lôi Quang Ngoa), Yêu Hoàng Phiên (dùng tạm Phong Bích Quyết), Phá Sơn Thần Quyền, Dưỡng Thú Quyết, Bách Thú Linh Bài, Ngự Thú Hoàn, Khốn Yêu Tác.

### Khôi lỗi sư

- **Phàm Nhân:** Thảo Khôi Quyết, Khôi Ti Thoa, Kim Chung Tráo, Thổ Nạp Pháp. Khó kiếm: Khôi Ti Thoa (dùng tạm Hàn Thiết Đao), Thảo Khôi Quyết (dùng tạm Canh Kim Quyết). Còn thiếu: phái mới có 1 chiêu đánh kiếm được (Khôi Ti Thoa).
- **Luyện Khí:** Xích Đồng Khôi Quyết, Hậu Thổ Thuẫn, Nhiếp Hạch Thuật, Thanh Tịnh Tâm Kinh, Truy Phong Tiêu, Khôi Ti Thoa. Thêm khi còn ô: Huyền Thiết Hộ Uyển. Khó kiếm: Xích Đồng Khôi Quyết (dùng tạm Xích Dương Công), Nhiếp Hạch Thuật (dùng tạm Hổ Cốt Đao), Khôi Ti Thoa (dùng tạm Bích Lân Độc Châm).
- **Trúc Cơ:** Huyền Ti Quyết, Bàn Thạch Hộ Thể Công, Mê Tung Bộ, Khôi Lỗi Bàn, Nhiếp Hạch Thuật, Phân Thần Khôi Ấn, Minh Kính Chỉ Thủy Quyết, Khôi Ti Thoa. Thêm khi còn ô: Hổ Cốt Đao, Khinh Thân Quyết. Khó kiếm: Khôi Lỗi Bàn (dùng tạm Thương Lan Kiếm), Nhiếp Hạch Thuật (dùng tạm Ngọc Lộ Bình), Phân Thần Khôi Ấn (dùng tạm Bão Phác Quyết), Huyền Ti Quyết, Khôi Ti Thoa (dùng tạm Chấn Địa Quyết).
- **Kết Đan:** Tạo Hóa Khôi Kinh, Huyền Ti Quyết, Huyền Băng Bảo Kính, Nhiếp Hạch Thuật, Bảng Thủ Kim Bài, Minh Phủ Lệnh, Ngân Ti Khiên Hoàn, Lôi Viêm Bạo Chưởng, Khôi Ti Thoa. Thêm khi còn ô: Tam Dương Kinh. Khó kiếm: Tạo Hóa Khôi Kinh (dùng tạm Lưu Vân Quyết), Nhiếp Hạch Thuật (dùng tạm Bát Bảo Kim Chung), Bảng Thủ Kim Bài (dùng tạm Tam Dương Kinh), Ngân Ti Khiên Hoàn (dùng tạm Ngưng Huyết Châu), Huyền Ti Quyết, Khôi Ti Thoa.
- **Nguyên Anh:** Tạo Hóa Khôi Kinh, Huyền Nham Chân Kinh, Bí Hí Trấn Bi, Tuyệt Mệnh Thứ, Dạ Hành Y, Ngân Ti Khiên Hoàn, Nhiếp Hạch Thuật, Thúc Khôi Chỉ, Khu Khôi Thuật, Vạn Cơ Nỗ. Thêm khi còn ô: Liệt Dương Luyện Thể. Khó kiếm: Huyền Nham Chân Kinh (dùng tạm Tam Dương Kinh), Dạ Hành Y (dùng tạm Hỏa Thổ Đồng Nguyên Kinh), Ngân Ti Khiên Hoàn (dùng tạm Bát Bảo Kim Chung), Tạo Hóa Khôi Kinh (dùng tạm Thiên Diện Pháp Y), Nhiếp Hạch Thuật (dùng tạm Tức Nhưỡng), Thúc Khôi Chỉ, Khu Khôi Thuật, Vạn Cơ Nỗ.
- **Hóa Thần:** Tạo Hóa Khôi Kinh, Độn Giáp Tàng Trận Kinh, Trường Sinh Chân Kinh, Tuyết Phách Thuẫn, Đoạt Phách Thủ, Âm Ti Ấn, Thiên La Khôi Võng, Thiên Công Hạp, Khôi Ti Thoa, Khôi Lỗi Nang, Ngân Ti Khiên Hoàn. Thêm khi còn ô: Dạ Hành Y. Khó kiếm: Trường Sinh Chân Kinh (dùng tạm Ngũ Sắc Phong Đinh), Tuyết Phách Thuẫn (dùng tạm Liệt Hổ Đao), Đoạt Phách Thủ (dùng tạm Thái Sơn Áp Đỉnh), Tạo Hóa Khôi Kinh (dùng tạm Thanh Đế Trường Xuân Kinh), Âm Ti Ấn (dùng tạm Lôi Quang Ngoa), Thiên La Khôi Võng, Thiên Công Hạp, Khôi Ti Thoa, Khôi Lỗi Nang, Ngân Ti Khiên Hoàn.

### Ma tu

- **Phàm Nhân:** Thị Huyết Quyết, Thứ Huyết Trâm, Lang Nha Chủy, Thiết Sa Chưởng.
- **Luyện Khí:** Toái Phách Chỉ, Dưỡng Huyết Quyết, Hậu Thổ Thuẫn, Thực Huyết Liêm, Thứ Huyết Trâm, Huyết Hỏa Châm. Thêm khi còn ô: Khinh Thân Quyết.
- **Trúc Cơ:** Huyết Triều Quyết, Xích Huyết Thuẫn, Huyết Diễm Ma Trảo, Thứ Huyết Trâm, Truy Hồn Tiêu, Phần Chướng Kinh, Phượng Quan Châu, Thanh Lôi Quyết.
- **Kết Đan:** Huyết Thần Tái Tạo, Liệt Dương Luyện Thể, Thiết Giáp Thi Công, Phệ Huyết Ma Đao, Huyết Trảo Công, Huyết Hỏa Châm, Huyết Nguyệt Liêm, Cửu U Ma Châu, Thứ Huyết Trâm. Thêm khi còn ô: Tu La Huyết Kinh.
- **Nguyên Anh:** Huyết Mang Kinh, Phệ Huyết Ma Đao, Lôi Mạch Luyện Thể, Thiết Giáp Thi Công, Nhiếp Hồn Đại Pháp, Lưu Vân Quyết, Huyết Thần Tái Tạo, Cửu U Ma Châu, Huyết Hỏa Châm. Thêm khi còn ô: Thần Tiêu Lôi Kinh, Tức Nhưỡng.
- **Hóa Thần:** Khai Vật Chân Kinh, Phi Cương Trảo, Huyết Tế Phiên, Huyết Mang Kinh, Huyết Hà Phiên, Thanh Đế Trường Xuân Kinh, Phệ Huyết Ma Đao, Xích Huyết Thuẫn, Thiên Ma Chân Kinh, Bất Diệt Huyết Kinh, Âm Sát Quyết. Thêm khi còn ô: Thiết Giáp Thi Công. Khó kiếm: Khai Vật Chân Kinh (dùng tạm Thiên Cương Lôi Quyết), Phi Cương Trảo (dùng tạm Thị Huyết Ma Thương), Huyết Tế Phiên (dùng tạm Huyết Thụ Ma Công), Thiên Ma Chân Kinh, Bất Diệt Huyết Kinh.

### Thi tu

- **Phàm Nhân:** Dưỡng Thi Quyết, Âm Hòe Côn, Hậu Thổ Thuẫn.
- **Luyện Khí:** Dưỡng Thi Quyết, Âm Thi Trảo, Thi Độc Âm Chưởng, Hậu Thổ Thuẫn, Thực Huyết Liêm, Thi Cốt Tiên. Thêm khi còn ô: Tụ Âm Bài.
- **Trúc Cơ:** Thi Sát Chân Kinh, Thất Tinh Quan Đinh, Địa Sát Đinh, Dưỡng Thi Quan, Âm Thi Trảo, Thi Cốt Tiên, Huyết Bạo Chỉ, Thi Nộ Chú. Thêm khi còn ô: Bão Phác Quyết, Vô Thường Thủ, Âm Hòe Côn. Còn thiếu: Huyết Bạo Chỉ cần xuất huyết mà bộ chưa có chiêu gây ra.
- **Kết Đan:** Cửu U Thi Kinh, Thi Vương Quyền, Huyết Sát Phiên, Thiết Giáp Thi Công, Xích Huyết Thuẫn, Kim Lũ Ngọc Y, Huyền Thiết Quyền Sáo, Ngưng Triều Kinh, Âm Thi Trảo. Thêm khi còn ô: Kim Cang Pháp Luân, Dưỡng Thi Quan.
- **Nguyên Anh:** Bất Hủ Thi Kinh, Cửu U Thi Kinh, Phi Cương Trảo, Kim Cương Luyện Thân, Nhiếp Hồn Đại Pháp, Hắc Sát Thi Giáp, Huyền Âm Thi Đỉnh, Thi Vương Cốt Trượng, Kim Giao Tiễn, Tụ Âm Bài. Thêm khi còn ô: Quy Chân Động Huyền Kinh, Âm Ti Ấn. Khó kiếm: Phi Cương Trảo (dùng tạm Toái Phách Thứ), Kim Cương Luyện Thân (dùng tạm Thu Mệnh Tâm Kinh), Bất Hủ Thi Kinh (dùng tạm Tam Nguyên Quy Nhất Công), Thi Vương Cốt Trượng.
- **Hóa Thần:** Luyện Thi Bí Lục, Huyền Minh Chân Kinh, Liệt Ưng Cung, Thiết Giáp Thi Công, Kim Lũ Ngọc Y, Huyền Nham Chân Kinh, Huyền Âm Thi Đỉnh, Xích Diễm Thần Châm, Thi Nộ Chú, Khu Thi Linh. Thêm khi còn ô: Thái Cổ Yêu Đan, Bất Hủ Thi Kinh.

### Quỷ tu

Các hàng dưới đây là mẫu lịch sử của game 0.3.4 với Quỷ tu đánh một mình. Xem [Luyện hồn trong game 0.3.6c](build-quy-tu.md) để tìm mẫu hiện hành và điều kiện cho hồn ra trận.

- **Phàm Nhân:** Dưỡng Hồn Quyết, Thứ Huyết Trâm, Quỷ Ảnh Bộ, Thú Miên Quyết. Khó kiếm: Thú Miên Quyết.
- **Luyện Khí:** Luyện Hồn Quyết, Hàn Phách Chú, Quỷ Ảnh Bộ, Âm Hồn Châm, Cầm Long Thủ, Nhiếp Hồn Thuật.
- **Trúc Cơ:** Dưỡng Hồn Quyết, Lôi Ngục Quyết, Quỷ Ảnh Bộ, Thú Vương Đồng Hoàn, Địa Hỏa Ôn Lô Kinh, Thanh Sương Kiếm, Khốc Tang Bổng, Chiêu Hồn Linh. Khó kiếm: Thú Vương Đồng Hoàn (dùng tạm Dưỡng Hồn Mộc).
- **Kết Đan:** Dưỡng Quỷ Kinh, Hồng Phấn Khô Lâu, Toái Phách Chỉ, Lăng Ba Ngự Phong Kinh, Kim Giao Tiễn, Thôn Phách Công, Âm Hồn Châm, Quỷ Ảnh Bộ, Minh Phủ Lệnh. Thêm khi còn ô: Phán Quan Bút.
- **Nguyên Anh:** Dưỡng Quỷ Kinh, Toái Phách Thứ, Nhiếp Hồn Đại Pháp, Lăng Ba Ngự Phong Kinh, Cổ Thụ Quyền, Quỷ Khốc Thuật, Minh Phủ Lệnh, Phong Đô Chân Kinh, Tam Nguyên Quy Nhất Công. Thêm khi còn ô: Vô Ảnh Ngoa, Thực Hồn Quyết. Còn thiếu: Cổ Thụ Quyền cần hồi sinh lực mà bộ chưa có chiêu gây ra.
- **Hóa Thần:** Hoàng Tuyền Quỷ Kinh, Dưỡng Hồn Quyết, Dưỡng Quỷ Kinh, Huyết Tuyền Ma Bình, Huyền Vũ Chân Kinh, Huyền Minh Chân Kinh, Nhiếp Hồn Đại Pháp, Hàn Ngục Băng Quan, Nhiếp Hồn Thuật, Khốn Hồn Chú, Bách Quỷ Phiên. Thêm khi còn ô: Âm Hồn Châm. Khó kiếm: Huyết Tuyền Ma Bình (dùng tạm Phán Quan Bút), Huyền Vũ Chân Kinh, Hàn Ngục Băng Quan (dùng tạm Ngũ Sắc Phong Đinh), Hoàng Tuyền Quỷ Kinh.

### Độc tu

- **Phàm Nhân:** Thứ Huyết Trâm, Tàng Khí Ngọc Bội, Độc Bì Công, Triền Xà Thủ.
- **Luyện Khí:** Độc Bì Công, Độc Diễm Lô, Luyện Độc Quyết, Thanh Phong Kiếm, Huyết Ảnh Chỉ, Hàm Độc Châu. Thêm khi còn ô: Triền Thủy Thủ.
- **Trúc Cơ:** Thủy Hỏa Tương Tế Kinh, Ngô Công Câu, Độc Hạt Công, Thôn Phách Công, Bích Lân Độc Châm, Thanh Xà Châm, Hàm Độc Châu.
- **Kết Đan:** Tam Dương Kinh, Vạn Cổ Phiên, Huyết Ảnh Đao, Thiết Giáp Thi Công, Quy Hải Kinh, Độc Hạt Công, Hắc Sa Độc Chưởng, Bách Quỷ Phiên, Phệ Tâm Độc Chỉ. Thêm khi còn ô: Nhẫn Tàn Hồn.
- **Nguyên Anh:** Khô Mạch Chỉ, Vạn Cổ Phiên, Lăng Ba Ngự Phong Kinh, Lưu Vân Quyết, Ô Kim Chiến Giáp, Hộ Tâm Nội Giáp, Hàm Độc Châu, Bách Cổ Phệ Thân, Thiềm Tô Công. Thêm khi còn ô: Bích Thiềm Bội, Hủ Thủy Chưởng, Thanh Xà Châm.
- **Hóa Thần:** Hóa Cốt Thần Chưởng, Phần Độc Chân Kinh, Thiên Cương Lôi Quyết, Bích Thiềm Bội, Trường Sinh Mộc Giáp Quyết, Luyện Độc Quyết, Cửu Độc Thiên La, Hỗn Thiên Lăng, Ngự Cổ Địch. Thêm khi còn ô: Hàm Độc Châu. Khó kiếm: Hóa Cốt Thần Chưởng (dùng tạm Khô Hồn Chưởng), Phần Độc Chân Kinh (dùng tạm Huyền Vũ Chiến Giáp), Trường Sinh Mộc Giáp Quyết (dùng tạm Ngũ Sắc Phong Đinh), Cửu Độc Thiên La (dùng tạm Vạn Độc Kim Thân), Hỗn Thiên Lăng.

### Hợp hoan

- **Phàm Nhân:** Thứ Huyết Trâm, Phi Thoa Thuật, Dưỡng Thú Quyết, Long Phượng Hồng Chúc. Khó kiếm: Dưỡng Thú Quyết (dùng tạm Dưỡng Thảo Quyết).
- **Luyện Khí:** Thất Thải Hồng Lăng, Tình Hỏa Kinh, Phi Thoa Thuật, Phiêu Phong Bộ, Thái Hoa Quyết, Thanh Trúc Tiêu.
- **Trúc Cơ:** Băng Cơ Ngọc Cốt, Phi Thoa Thuật, Lạc Anh Châm, Mê Tung Bộ, Địa Tạng Tâm Kinh, Uyên Ương Bội, Mê Hồn Hương Quyết, Hợp Hoan Hương Nang. Thêm khi còn ô: U Hồn Ngọc.
- **Kết Đan:** Lôi Viêm Bạo Chưởng, Thủy Mộc Trường Thanh Kinh, Cửu Tiêu Bằng Kiếm, Ngưng Triều Kinh, Phi Thoa Thuật, Âm Dương Giao Thái Kinh, Mê Tình Kính, Nghê Thường Mị Vũ. Thêm khi còn ô: Toái Phách Thứ.
- **Nguyên Anh:** Phệ Huyết Ma Đao, Huyền Hoàng Tạo Hóa Kinh, Tàng Kiều Quyết, Bất Động Minh Vương Kinh, Mê Tình Kính, Nguyệt Hoa Luyện Hình, Tình Hỏa Kinh, Tháp Chủ Tàn Ấn, Thái Hoa Quyết, Giao Bôi Ngọc Trản. Thêm khi còn ô: Vạn Cổ Phiên, Hợp Hoan Tâm Kinh. Khó kiếm: Huyền Hoàng Tạo Hóa Kinh (dùng tạm Tiềm Lôi Kinh), Tháp Chủ Tàn Ấn (dùng tạm Minh Phủ Lệnh).
- **Hóa Thần:** Xích Luyện Ma Đao, Vạn Hoa Quy Nguyên Kinh, Hỏa Loan Vũ Y, Hồng Loan Thiên Ti, Phi Thoa Thuật, Phong Nguyệt Quyết, Thu Thủy Ngọc Trâm, Đoạn Hồn Đao, Bất Hủ Thi Kinh, Hồng Phấn Khô Lâu. Thêm khi còn ô: Hồi Mâu Thuật. Khó kiếm: Xích Luyện Ma Đao (dùng tạm Xích Diễm Thần Châm), Vạn Hoa Quy Nguyên Kinh (dùng tạm Huyền Quy Đoán Thể), Hỏa Loan Vũ Y (dùng tạm Nhược Thủy Huyền Kinh), Đoạn Hồn Đao (dùng tạm Phong Bích Quyết), Bất Hủ Thi Kinh. Còn thiếu: Thu Thủy Ngọc Trâm cần mị ấn mà bộ chưa có chiêu gây ra.

### Hỏa tu

- **Phàm Nhân:** Xích Viêm Ấn, Quy Giáp Thuẫn, Ôn Lô Quyết. Thêm khi còn ô: Hỏa Dược Đồng.
- **Luyện Khí:** Xích Nham Đoán Thể Quyết, Thanh Đằng Công, Mê Tung Bộ, Huyết Phách Bội, Liệt Diễm Chưởng, Hồ Vĩ Phất.
- **Trúc Cơ:** Xích Diễm Hồ Lô, Huyền Quy Thuẫn, Huyết Phách Bội, Lôi Hỏa Phá Tà Chưởng, Xích Dương Công, Tôi Hỏa Chùy, Ôn Lô Quyết, Liệt Hỏa Đoán Cốt.
- **Kết Đan:** Liệt Dương Kiếm Điển, Tam Dương Kinh, Liệt Dương Luyện Thể, Tử Kim Đan Lô, Hỏa Thổ Đồng Nguyên Kinh, Lôi Viêm Bạo Chưởng, Băng Phách Thần Châm, Huyết Phách Bội, Liệt Hỏa Đao. Còn thiếu: Băng Phách Thần Châm cần hàn mà bộ chưa có chiêu gây ra.
- **Nguyên Anh:** Cửu Dương Chân Kinh, Lưu Ly Tiên Đăng, Ngưng Huyết Châu, Ly Hỏa Chân Lục, Hỏa Phượng Niết Bàn Kinh, Liệt Dương Thần Kích, Xích Diễm Hồ Lô, Xích Tước Phù Lục, Cửu Thiên Liên Lôi, Thảo Tặc Hịch. Thêm khi còn ô: Lôi Hỏa Phá Tà Chưởng. Khó kiếm: Cửu Dương Chân Kinh (dùng tạm Địa Hỏa Ôn Lô Kinh), Lưu Ly Tiên Đăng (dùng tạm Lôi Viêm Bạo Chưởng), Ly Hỏa Chân Lục (dùng tạm Tam Dương Kinh), Cửu Thiên Liên Lôi.
- **Hóa Thần:** Hỏa Lân Trượng, Hỗn Thiên Lăng, Hỏa Loan Vũ Y, Chúc Dung Hỏa Điển, Cửu Dương Chân Kinh, Thái Cổ Yêu Đan, Tam Dương Kinh, Hỏa Thổ Đồng Nguyên Kinh, Liệt Diễm Chưởng, Hỏa Vân Kiếm Pháp, Ôn Lô Quyết. Thêm khi còn ô: Ngũ Sắc Phong Đinh, Phù Tang Thần Mộc, Hỏa Dược Đồng. Khó kiếm: Hỏa Lân Trượng (dùng tạm Xích Diễm Thần Châm), Hỗn Thiên Lăng (dùng tạm Xích Viêm Đao), Hỏa Loan Vũ Y (dùng tạm Hỏa Phượng Niết Bàn Kinh), Chúc Dung Hỏa Điển, Cửu Dương Chân Kinh, Thái Cổ Yêu Đan.

### Lôi tu

- **Phàm Nhân:** Quy Giáp Thuẫn, Huyền Thủy Quyết, Ngũ Lôi Ấn, Bôn Lôi Chùy.
- **Luyện Khí:** Lôi Hỏa Phá Tà Chưởng, Huyền Thủy Quyết, Mê Tung Bộ, Đằng Bài, Kinh Trập Quyết, Ngũ Lôi Ấn.
- **Trúc Cơ:** Lôi Tôi Cốt Pháp, Toái Giáp Lôi Toa, Tỏa Long Thủ, Đoạt Sinh Câu, Lôi Giáp Quyết, Lôi Hỏa Phá Tà Chưởng, Bôn Lôi Chùy. Thêm khi còn ô: Tán Lôi Thủ, Ngũ Lôi Ấn.
- **Kết Đan:** Lôi Viêm Bạo Chưởng, Lôi Đình Lệnh, Tiềm Lôi Kinh, Lôi Ngục Quyết, Hàn Sương Tỏa, Lôi Mạch Luyện Thể, Lôi Tôi Cốt Pháp, Bích Ba Linh Tán, Hàm Thiền Ngọc. Khó kiếm: Hàm Thiền Ngọc.
- **Nguyên Anh:** Lôi Quang Ngoa, Ngưng Huyết Châu, Ly Hỏa Chân Lục, Tiềm Lôi Kinh, Oanh Thiên Lôi Chùy, Lôi Chấn Công, Vô Ảnh Ngoa, Lôi Mạch Luyện Thể, Lôi Hỏa Phá Tà Chưởng, Thanh Lôi Quyết. Thêm khi còn ô: Ngũ Lôi Ấn. Khó kiếm: Lôi Quang Ngoa (dùng tạm Huyền Băng Bảo Kính), Ly Hỏa Chân Lục (dùng tạm Dẫn Lôi Quyết), Oanh Thiên Lôi Chùy (dùng tạm Toái Phách Thứ).
- **Hóa Thần:** Cửu Long Hỏa Tráo, Cửu Dương Chân Kinh, Lôi Quang Ngoa, Lôi Mạch Luyện Thể, Thần Tiêu Lôi Kinh, Lôi Bì Quyết, Lôi Tôi Cốt Pháp, Phá Nhạc Chùy, Cửu Thiên Liên Lôi, Bôn Lôi Chùy, Tán Lôi Thủ. Khó kiếm: Cửu Long Hỏa Tráo (dùng tạm Xích Viêm Đao), Cửu Dương Chân Kinh (dùng tạm Dạ Hành Y), Phá Nhạc Chùy (dùng tạm Liệt Diễm Hộ Thân Quyết).

### Băng tu

- **Phàm Nhân:** Phong Ảnh Chưởng, Huyền Thủy Quyết, Quy Giáp Thuẫn, Bích Thủy Hồi Xuân Thuật.
- **Luyện Khí:** Quy Giáp Thuẫn, Xuân Vũ Nhuận Mạch Quyết, Bích Lạc Kinh, Bích Lân Độc Châm, Bích Thủy Hồi Xuân Thuật, Tụ Lý Tiễn. Thêm khi còn ô: Lạc Tuyết Kiếm Quyết, Huyền Thủy Châu.
- **Trúc Cơ:** Vạn Dược Tâm Kinh, Xuân Thu Bút, Tuyết Bằng Kiếm, Chuyển Luân Thuẫn, Triền Thủy Thủ, Huyền Thủy Châu, Thủy Mạc Hộ Trận, Tiềm Lân Quyết. Thêm khi còn ô: Bắc Minh Hàn Thương, Hàn Động Băng Tâm. Khó kiếm: Chuyển Luân Thuẫn (dùng tạm Thu Thủy Kiếm Quyết).
- **Kết Đan:** Phượng Quan Châu, Hàn Sương Tỏa, Lăng Ba Ngự Phong Kinh, Băng Kính Hộ Thân Quyết, Thu Thủy Kiếm Quyết, Giao Lân Giáp, Xuân Thu Bút, Lẫm Đông Quyết, Huyền Băng Bảo Kính. Thêm khi còn ô: Đảo Hải Chùy.
- **Nguyên Anh:** Định Hải Châu, Thái Thanh Tiên Kinh, Huyền Vũ Chiến Giáp, Khốn Yêu Tác, Chính Khí Trường Hồng, Hàn Băng Chưởng, Thiên Sơn Tuyết Kinh, Dược Vương Mộc Tâm, Lạc Tuyết Kiếm Quyết, Hồi Lan Phiên. Thêm khi còn ô: Triều Tức Luyện Thân Kinh, Hàn Động Băng Tâm. Khó kiếm: Định Hải Châu (dùng tạm Đảo Hải Chùy), Thái Thanh Tiên Kinh (dùng tạm Triều Tức Luyện Thân Kinh), Huyền Vũ Chiến Giáp (dùng tạm Lẫm Đông Quyết), Khốn Yêu Tác (dùng tạm Huyền Băng Bảo Kính), Chính Khí Trường Hồng, Thiên Sơn Tuyết Kinh, Dược Vương Mộc Tâm, Hồi Lan Phiên. Còn thiếu: Chính Khí Trường Hồng cần chính khí mà bộ chưa có chiêu gây ra.
- **Hóa Thần:** Hạo Hải Chân Kinh, Lăng Ba Ngự Phong Kinh, Tử Sa Độc Châm, Ly Long Giáp, Huyền Vũ Chân Kinh, Băng Kính Hộ Thân Quyết, Dạ Hành Y, Trấn Hải Ấn Tâm, Sương Nhận Ngưng Thần Kinh, Huyền Minh Quy Bội, Thanh Tâm Ngọc. Thêm khi còn ô: Long Huyết Thương. Khó kiếm: Tử Sa Độc Châm (dùng tạm Ngọc Dịch Quyết), Ly Long Giáp (dùng tạm Huyền Băng Bảo Kính), Huyền Vũ Chân Kinh (dùng tạm Triều Tức Luyện Thân Kinh), Trấn Hải Ấn Tâm, Huyền Minh Quy Bội.

### Thích khách

- **Phàm Nhân:** Quy Giáp Thuẫn, Âm Hàn Quyết, Phong Hầu Thứ, Tụ Lý Tiễn. Còn thiếu: phái mới có 2 chiêu đánh kiếm được (Phong Hầu Thứ, Tụ Lý Tiễn).
- **Luyện Khí:** Kim Chung Tráo, Phong Hầu Thứ, Truy Hồn Tiêu, Lược Ảnh Quyết, Huyền Âm Sa Y, Yêu Bì Giáp. Thêm khi còn ô: Tụ Lý Tiễn.
- **Trúc Cơ:** Lược Ảnh Quyết, Hư Ảnh Quyết, Truy Hồn Tiêu, Phong Hầu Thứ, Khốn Hồn Phiên, Đoạn Hầu Chủy, Phục Hổ Quyền, Toái Giáp Lôi Toa. Thêm khi còn ô: Chuyển Luân Thuẫn, Hàm Thiền Ngọc.
- **Kết Đan:** Vô Ảnh Ngoa, Thu Mệnh Tâm Kinh, Băng Phách Thần Châm, Hư Ảnh Quyết, Triều Tức Luyện Thân Kinh, Khí Linh Bảo Giám, Đoạn Hầu Chủy, Tử Kim Phi Kiếm. Thêm khi còn ô: U Ảnh Mạc, Triền Hồn Ti. Còn thiếu: Băng Phách Thần Châm cần hàn mà bộ chưa có chiêu gây ra.
- **Nguyên Anh:** Thu Mệnh Tâm Kinh, Lược Ảnh Quyết, Phong Hầu Thứ, Huyền Vũ Chiến Giáp, Hư Ảnh Quyết, Truy Hồn Tiêu, Vô Ảnh Ngoa, Huyền Hoàng Chưởng, Tuyệt Mệnh Thứ. Thêm khi còn ô: Ngũ Sắc Phong Đinh, Dạ Hành Y.
- **Hóa Thần:** Cùng Kỳ Đao, Hư Ảnh Quyết, Khai Vật Chân Kinh, Tuyệt Mệnh Thứ, Trấn Hải Ấn Tâm, Dạ Hành Y, Phong Hầu Thứ, Thu Mệnh Tâm Kinh, Tụ Lý Tiễn, Độn Giáp Tàng Trận Kinh, Khốn Tiên Thằng. Khó kiếm: Cùng Kỳ Đao (dùng tạm Liệt Hổ Đao), Khai Vật Chân Kinh (dùng tạm Kim Cương Luyện Thân), Trấn Hải Ấn Tâm (dùng tạm Hạo Hải Chân Kinh), Khốn Tiên Thằng.

### Nho tu

- **Phàm Nhân:** Khai Mông Thư, Tàng Khí Quyết, Đằng Bài, Thanh Trúc Giới Xích. Còn thiếu: phái mới có 2 chiêu đánh kiếm được (Khai Mông Thư, Thanh Trúc Giới Xích).
- **Luyện Khí:** Khai Mông Thư, Thanh Ngọc Trấn Chỉ, Dưỡng Khí Thiên, Liệt Hỏa Đao, Thạch Cốt Quyết, Thanh Trúc Giới Xích. Còn thiếu: phái mới có 2 chiêu đánh kiếm được (Khai Mông Thư, Thanh Trúc Giới Xích).
- **Trúc Cơ:** Khai Mông Thư, Ngưng Triều Kinh, Tụng Văn Quyết, Thanh Ngọc Trấn Chỉ, Dưỡng Khí Thiên, Quân Tử Kiếm, Xuân Thu Bút. Thêm khi còn ô: Huyết Phách Bội.
- **Kết Đan:** Khai Mông Thư, Thanh Thiên Quan Ấn, Thanh Mộc Thuẫn, Liệt Dương Thần Kích, Tam Dương Kinh, Quy Hải Kinh, Xuân Thu Bút, Chính Tâm Thành Ý Kinh. Thêm khi còn ô: Quân Tử Kiếm.
- **Nguyên Anh:** Văn Tâm Nghiên, Bát Bảo Kim Chung, Huyền Băng Bảo Kính, Ngưng Huyết Châu, Độ Kiếp Lôi Kinh, Tam Nguyên Quy Nhất Công, Tri Ngôn Thiên, Chính Tâm Thành Ý Kinh, Nhân Nghĩa Quyết, Triều Âm Bội. Thêm khi còn ô: Thanh Trúc Giới Xích.
- **Hóa Thần:** Khai Mông Thư, Thanh Thiên Quan Ấn, Thanh Đế Trường Xuân Kinh, Dạ Hành Y, Xích Diễm Thần Châm, Thanh Trúc Giới Xích, Tri Ngôn Thiên, Quân Tử Kiếm, Xuân Thu Bút. Thêm khi còn ô: Tụng Văn Quyết, Huyền Minh Quy Bội, Trấn Hải Ấn Tâm, Dưỡng Khí Thiên.

### Huyết tu

- **Phàm Nhân:** Thứ Huyết Trâm, Âm Cốt Kiếm, Thú Miên Quyết, Quy Giáp Thuẫn. Khó kiếm: Thú Miên Quyết (dùng tạm Huyền Thủy Quyết).
- **Luyện Khí:** Dưỡng Huyết Quyết, Câu Hồn Tỏa, Huyết Hỏa Châm, Huyết Bạo Chỉ, Quỷ Ảnh Bộ, Tịch Âm Y.
- **Trúc Cơ:** Huyết Sát Phiên, Xích Huyết Thuẫn, Thực Huyết Liêm, Dưỡng Huyết Quyết, Huyết Bạo Chỉ, Thứ Huyết Trâm, Bàn Thạch Hộ Thể Công, Bách Thú Linh Bài. Thêm khi còn ô: Thủy Mộc Trường Thanh Kinh. Khó kiếm: Bách Thú Linh Bài (dùng tạm Phi Sa Giản Kim Kinh).
- **Kết Đan:** Huyết Thần Tái Tạo, Huyết Mang Kinh, Xích Huyết Thuẫn, Huyết Hải Chân Kinh, Huyết Nguyệt Liêm, Thứ Huyết Trâm, Tam Nguyên Quy Nhất Công, Thái Thượng Huyền Thủy Kinh, Độc Hạt Công. Thêm khi còn ô: Minh Phủ Lệnh, Huyết Phược Chú.
- **Nguyên Anh:** Xích Luyện Ma Đao, Huyết Thần Tái Tạo, Huyết Mang Kinh, Bất Diệt Huyết Kinh, Huyết Nguyệt Liêm, Tụ Huyết Hồ Lô, Lưu Vân Quyết, Thần Tiêu Lôi Kinh, Thiên Công Hạp, Xích Hủy Tiên. Thêm khi còn ô: Âm Ti Ấn, Bích Thiềm Bội, Vô Ảnh Ngoa, Thanh Đế Trường Xuân Kinh. Khó kiếm: Xích Luyện Ma Đao (dùng tạm Thực Huyết Liêm), Thần Tiêu Lôi Kinh (dùng tạm Tam Dương Kinh), Bất Diệt Huyết Kinh (dùng tạm Huyết Hải Chân Kinh), Thiên Công Hạp (dùng tạm Thái Thượng Huyền Thủy Kinh).
- **Hóa Thần:** Tu La Sát Kiếm, Huyết Thần Tái Tạo, Huyết Tuyền Ma Bình, Huyết Hải Chân Kinh, Bất Diệt Huyết Kinh, Xích Huyết Thuẫn, Huyết Nguyệt Liêm, Thứ Huyết Trâm, Thái Cổ Yêu Đan, Kiến Mộc Thiên Kinh, Khai Vật Chân Kinh. Thêm khi còn ô: Bỉ Ngạn Trâm, Cửu Phẩm Liên Đài, Cửu U Hàn Ma Kinh. Khó kiếm: Tu La Sát Kiếm (dùng tạm Thực Huyết Liêm), Thái Cổ Yêu Đan (dùng tạm Thái Thanh Tiên Kinh), Kiến Mộc Thiên Kinh (dùng tạm Dạ Hành Y), Huyết Tuyền Ma Bình (dùng tạm Thị Huyết Ma Thương), Khai Vật Chân Kinh, Bất Diệt Huyết Kinh.

### Kim tu

- **Phàm Nhân:** Âm Hàn Quyết, Kim Chung Tráo, Phong Ảnh Chưởng, Lang Nha Chủy. Thêm khi còn ô: Tụ Linh Bội.
- **Luyện Khí:** Thạch Trung Tàng Kim Quyết, Huyền Quy Thuẫn, Huyền Thiết Hộ Uyển, Tụ Lý Tiễn, Huyết Lang Chủy, Phục Hổ Quyền.
- **Trúc Cơ:** Huyền Thiết Hộ Uyển, Thu Thủy Kiếm Quyết, Tụng Văn Quyết, Huyết Lang Chủy, Thanh Phong Kiếm, Sương Nhận Ngưng Thần Kinh, Thạch Trung Tàng Kim Quyết, Hộ Tâm Kính. Thêm khi còn ô: Đoạn Thiên Kiếm Tiêm, Thiết Diệp Giáp.
- **Kết Đan:** Thu Mệnh Tâm Kinh, Hộ Thân Phù Sách, Thu Thủy Kiếm Quyết, Chuyển Luân Thuẫn, Thanh Vân Kiếm Quyết, Phục Hổ Quyền, Tử Kim Bát Vu, Thiên Chùy Quyết, Khôi Ti Thoa. Thêm khi còn ô: Kim Chung Tráo. Khó kiếm: Chuyển Luân Thuẫn (dùng tạm Bát Bảo Kim Chung), Khôi Ti Thoa (dùng tạm Huyền Thiết Hộ Uyển).
- **Nguyên Anh:** Quy Chân Động Huyền Kinh, Tức Nhưỡng, Thái Bạch Kiếm Tâm, Hồi Âm Thuẫn, Ẩn Ảnh Tâm Kinh, Kinh Hồng Tiên Kiếm, Thập Phương Kim Tỏa, Phá Nhạc Chùy, Thanh Sương Kiếm, Tử Kim Bát Vu. Thêm khi còn ô: Đoạn Thiên Kiếm Tiêm, Huyết Lang Chủy. Khó kiếm: Quy Chân Động Huyền Kinh (dùng tạm Hộ Tâm Nội Giáp), Kinh Hồng Tiên Kiếm (dùng tạm Thông Tý Kim Côn), Thập Phương Kim Tỏa (dùng tạm Đoạn Hầu Chủy), Phá Nhạc Chùy.
- **Hóa Thần:** Tam Nguyên Quy Nhất Công, Thái Thanh Tiên Kinh, Liệt Hổ Đao, Kim Cương Luyện Thân, Hùng Tâm Kính, Hồi Âm Thuẫn, Bát Bảo Kim Chung, Hộ Tâm Nội Giáp, Kim Lan Cà Sa, Hổ Cốt Đao, Khai Sơn Đao. Thêm khi còn ô: Ô Kim Chiến Giáp, Bảng Thủ Kim Bài. Khó kiếm: Hùng Tâm Kính.

### Mộc tu

- **Phàm Nhân:** Khai Mông Thư, Đằng Bài, Âm Hàn Quyết, Bích Thủy Hồi Xuân Thuật.
- **Luyện Khí:** Trường Xuân Công, Đằng Bài, Hàn Băng Chưởng, Tụ Lý Tiễn, Thanh Trúc Giới Xích, Thanh Đằng Công. Thêm khi còn ô: Giao Cân Cung.
- **Trúc Cơ:** Thủy Mộc Trường Thanh Kinh, Thanh Tùng Châm Quyết, Thanh Đằng Công, Phá Trận Cổ, Hàn Băng Chưởng, Khô Mộc Phùng Xuân Quyết, Trường Xuân Công, Dưỡng Thảo Quyết. Thêm khi còn ô: Đồng Tâm Kết.
- **Kết Đan:** Thanh Mộc Thuẫn, Xích Diễm Hồ Lô, Đoạn Trường Chỉ Pháp, Tam Dương Kinh, Thanh Nang Dược Kinh, Dạ Tức Quyết, Thanh Trúc Giới Xích, Vạn Dược Tâm Kinh, Dưỡng Thảo Quyết. Thêm khi còn ô: Ngưng Huyết Châu, Đằng Bài, Bồ Đề Niệm Châu, Phược Tiên Tác.
- **Nguyên Anh:** Thiên Đằng Tỏa Long Quyết, Lẫm Đông Quyết, Thanh Mộc Thuẫn, Vạn Dược Tâm Kinh, Triều Tức Luyện Thân Kinh, Ngũ Sắc Phong Đinh, Cổ Thụ Quyền, Trường Xuân Công, Lưu Vân Quyết, Độ Kiếp Lôi Kinh.
- **Hóa Thần:** Trường Sinh Chân Kinh, Trường Sinh Mộc Giáp Quyết, Canh Kim Chân Kinh, Thanh Mộc Thần Thương, Xích Viêm Đao, Thanh Mộc Thuẫn, Khai Vật Chân Kinh, Trường Thanh Quyết, Vạn Thú Quy Tông, Ngũ Cầm Hí. Thêm khi còn ô: Tử Sa Độc Châm, Huyền Minh Quy Bội, Bách Cổ Sào. Khó kiếm: Trường Sinh Chân Kinh (dùng tạm Thanh Đế Trường Xuân Kinh), Trường Sinh Mộc Giáp Quyết (dùng tạm Tử Trúc Kiếm Kinh), Canh Kim Chân Kinh (dùng tạm Thủy Mộc Trường Thanh Kinh), Thanh Mộc Thần Thương (dùng tạm Kiến Mộc Chi), Khai Vật Chân Kinh, Vạn Thú Quy Tông. Còn thiếu: Xích Viêm Đao cần thiêu đốt mà bộ chưa có chiêu gây ra.

### Thổ tu

- **Phàm Nhân:** Hậu Thổ Thuẫn, Thạch Cốt Quyết, Khai Bi Quyền, Khai Sơn Đao.
- **Luyện Khí:** Thạch Trung Tàng Kim Quyết, Thanh Ngọc Trấn Chỉ, Bàn Thạch Hộ Thể Công, Trọng Nhạc Kiếm Pháp, Khai Bi Quyền, Địa Sát Đinh.
- **Trúc Cơ:** Địa Hỏa Ôn Lô Kinh, Thanh Ngọc Trấn Chỉ, Thanh Mộc Thuẫn, Khai Bi Quyền, Áp Sơn Phù Quyết, Thanh Vân Kiếm Quyết, Thạch Trung Tàng Kim Quyết, Bàn Thạch Hộ Thể Công. Còn thiếu: Áp Sơn Phù Quyết cần ấn phù mà bộ chưa có chiêu gây ra.
- **Kết Đan:** Bí Hí Trấn Bi, Thanh Ngọc Trấn Chỉ, Liệt Địa Quyền, Hỏa Thổ Đồng Nguyên Kinh, Tử Kim Bát Vu, Địa Hỏa Ôn Lô Kinh, Toái Thạch Quyền Sáo, Thạch Trung Tàng Kim Quyết, Trấn Nhạc Định Hồn Kinh. Thêm khi còn ô: Toái Thạch Châu.
- **Nguyên Anh:** Bí Hí Trấn Bi, Lưu Vân Quyết, Liệt Dương Kiếm Điển, Man Hoang Cốt Mâu, Hỏa Thổ Đồng Nguyên Kinh, Tam Dương Kinh, Hậu Thổ Quyết, Hộ Tâm Nội Giáp, Thạch Trung Tàng Kim Quyết, Tức Nhưỡng. Thêm khi còn ô: Chấn Địa Quyết. Còn thiếu: Man Hoang Cốt Mâu cần phá giáp mà bộ chưa có chiêu gây ra.
- **Hóa Thần:** Đại Địa Tái Vật Kinh, Tam Muội Đan Hỏa, Thái Cổ Yêu Đan, Cửu Long Hỏa Tráo, Tử Thụ Tiên Y, Hỏa Thổ Đồng Nguyên Kinh, Dạ Hành Y, Thái Hòa Văn Điển, Khôi Lỗi Nang, Địa Sát Đinh, Thái Sơn Áp Đỉnh. Thêm khi còn ô: Tức Nhưỡng, Hùng Tâm Kính, Viên Tâm Mộc Ngư. Khó kiếm: Đại Địa Tái Vật Kinh (dùng tạm Ngũ Nhạc Luyện Thân Kinh), Tam Muội Đan Hỏa (dùng tạm Bí Hí Trấn Bi), Thái Cổ Yêu Đan (dùng tạm Trấn Nhạc Định Hồn Kinh), Cửu Long Hỏa Tráo (dùng tạm Tức Nhưỡng), Thái Hòa Văn Điển, Khôi Lỗi Nang.

### Phong tu

- **Phàm Nhân:** Truy Phong Tiêu, Hàn Lưu Quyết, Phiêu Phong Bộ, Bích Thủy Hồi Xuân Thuật. Thêm khi còn ô: U Minh Đinh.
- **Luyện Khí:** Phiêu Phong Bộ, Mê Tung Bộ, Vô Ngại Phong Quyết, Truy Phong Tiêu, Phong Hỏa Phiến, Huyền Thủy Quyết. Thêm khi còn ô: Tịch Âm Y.
- **Trúc Cơ:** Phong Hỏa Phiến, Mê Tung Bộ, Khinh Thân Quyết, Vô Ngại Phong Quyết, Phong Ảnh Chưởng, Truy Phong Tiêu, Phong Lôi Kích. Thêm khi còn ô: Phiêu Nhứ Bộ, Tùy Phong Quyết, Lôi Hỏa Phá Tà Chưởng.
- **Kết Đan:** Phiêu Phong Bộ, Phong Cốt Luyện Thể, Hồi Âm Thuẫn, Lưu Vân Quyết, Vô Ảnh Ngoa, Liệt Dương Luyện Thể, Phi Lân Tiêu, Lăng Ba Ngự Phong Kinh, Bạch Hạc Vũ Y.
- **Nguyên Anh:** Thanh Minh Phong Kinh, Liệu Nguyên Phiến, Lưu Vân Quyết, Lưu Vân Phi Kiếm, Phiêu Nhứ Bộ, Lăng Hư Quyết, Vạn Thú Quy Tông, Lược Ảnh Quyết, Dược Vương Mộc Tâm, Kim Giao Tiễn. Thêm khi còn ô: Phong Ảnh Chưởng. Khó kiếm: Thanh Minh Phong Kinh (dùng tạm Hỏa Thổ Đồng Nguyên Kinh), Liệu Nguyên Phiến (dùng tạm Vô Ảnh Ngoa), Vạn Thú Quy Tông (dùng tạm Khinh Thân Quyết), Dược Vương Mộc Tâm.
- **Hóa Thần:** Liệt Ưng Cung, Tiêu Dao Phong Kinh, Ly Hỏa Chân Lục, Thanh Minh Phong Kinh, Lưu Vân Phi Kiếm, Kinh Lôi Đao, Phong Ảnh Chưởng, Tùy Phong Quyết, Truy Phong Tiêu, Bạch Hạc Vũ Y, Phiêu Nhứ Bộ. Thêm khi còn ô: Hỗn Thiên Lăng, Phi Liêm Phong Y. Khó kiếm: Tiêu Dao Phong Kinh (dùng tạm Mặc Uyên Kinh), Kinh Lôi Đao (dùng tạm Khô Hồn Chưởng).

### Ám tu

- **Phàm Nhân:** U Minh Quyết, Đằng Bài, Tịch Hồn Kiếm, Lạc Hồn Ấn.
- **Luyện Khí:** Kim Chung Tráo, Đoạt Sinh Câu, Tịch Hồn Kinh, Âm Hàn Quyết, Bách Thảo Hồ Lô, Ám Ảnh Tỏa. Thêm khi còn ô: Tịch Âm Y, Phiêu Phong Bộ. Còn thiếu: Ám Ảnh Tỏa cần tàn ảnh mà bộ chưa có chiêu gây ra.
- **Trúc Cơ:** Huyền Thiết Hộ Uyển, Đoạt Sinh Câu, Hư Ảnh Quyết, Phá Giáp Toản, Dạ Tức Quyết, Tịch Dạ Kiếm Quyết, Tịch Âm Y, Tịch Hồn Kinh.
- **Kết Đan:** Thu Thủy Kiếm Quyết, Khô Mạch Chỉ, Toái Phách Thứ, Minh Phủ Lệnh, Thực Độc Tâm Kinh, Khốn Hồn Phiên, Dạ Tức Quyết, Khí Linh Bảo Giám, U Minh Quyết. Thêm khi còn ô: Nhẫn Tàn Hồn, U Hồn Ngọc.
- **Nguyên Anh:** Mặc Uyên Kinh, U Tung Tâm Kinh, Khô Hồn Chưởng, Đoạn Hồn Đao, Tịch Minh Phiên, Liệt Dương Luyện Thể, Tịch Âm Y, U Hồn Ngọc, Toái Phách Thứ, Cổ Huyết Phản Bộ. Thêm khi còn ô: Khốn Hồn Phiên. Khó kiếm: Mặc Uyên Kinh (dùng tạm Lưu Vân Quyết), U Tung Tâm Kinh (dùng tạm Lăng Hư Quyết), Khô Hồn Chưởng (dùng tạm Ngũ Sắc Phong Đinh), Đoạn Hồn Đao, Tịch Minh Phiên.
- **Hóa Thần:** Vô Ảnh Sát Kinh, Tuyết Phách Thuẫn, Cửu Chuyển Đan Kinh, Hạo Hải Chân Kinh, Bích Thiềm Bội, Minh Hà Chung, U Ảnh Mạc, Tịch Âm Y, Minh Phủ Lệnh, Dạ Ẩn Tâm Kinh, Toái Phách Thứ. Thêm khi còn ô: Hư Ảnh Quyết. Khó kiếm: Vô Ảnh Sát Kinh (dùng tạm Khô Hồn Chưởng), Tuyết Phách Thuẫn (dùng tạm Lôi Quang Ngoa), Cửu Chuyển Đan Kinh (dùng tạm Kim Tằm Tâm Kinh), Minh Hà Chung.

## Giới hạn

- Mọi ô của cảnh giới đã thông, món đã lĩnh ngộ, không có bản mệnh, đan, bùa buff hay đồng đội. Riêng Phù tu có phù trong túi, Trận tu có trận bàn.
- Đây là trận ép (`batBuoc`), và game không cho linh thú ra trận ép. Vì vậy số của Ngự thú, Khôi lỗi, Thi tu và Quỷ tu là số của nhân vật đánh một mình, chưa tính sức đồng hành. Ngự thú và Huyết tu từ Kết Đan tới Hóa Thần đã đo lại bằng trận thường ở `docs/v8-build-de-kiem.md`.
- Ba nhân vật không chỉ khác thể chất: lúc đo, hợp hệ ở Hậu kỳ, phàm thể ở Sơ kỳ, phàm thể lệch hệ ở Đại viên mãn. Vì vậy đừng so ba số với nhau để kết luận về thể chất, chỉ so cùng một nhân vật giữa các mẫu.
- Không gồm boss, Dị Bảo và món riêng của tông.
- Hướng chính đạo không có đồ ma đạo, vì gắn vào là tỏa ma khí.
- Mỗi ô đo 132 tới 388 trận một nhân vật, nên chênh nhau dưới khoảng 5 điểm thì coi như ngang.
- Lượt đánh do máy đánh của game chọn. Người bấm giỏi có thể thắng nhiều hơn.
- Cách xếp lưới cũng làm đổi kết quả. Thử ngày 2026-12-22 từ Kết Đan tới Hóa Thần, 78 ô, 3 nhân vật mỗi ô: nút Xếp theo mẫu trong mod thắng ngang cách xếp dùng để đo khi tính trung bình (chênh dưới 3 điểm ở mỗi cảnh giới), nhưng 40 trên 234 trường hợp riêng lẻ chênh hơn 10 điểm, có ô kém 29, có ô hơn 23.
- Bảng nguồn món nói món có thể bán hoặc rơi ở đâu, không hứa tiệm gần bạn đang có.

Số đo gốc: `docs/v2-matrix/tran-0.3.4.json`. Kiểm trên game web thật: `npm run test:mau-phai:live`.
