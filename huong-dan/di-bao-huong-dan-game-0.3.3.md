# Hướng dẫn lấy từng Dị bảo (bí bảo) — Vạn Kiếp Tu Tiên, game 0.3.3

> Soạn 2026-12-16 cho Huy, **đã đối chiếu với dữ liệu game đang chạy 0.3.3** (đọc trực tiếp `window.tuTien.content` và mã `core` trong tab game, không đổi save, không bấm gì trong game). Nền là dữ liệu wiki Vạn Kiếp Cẩm Nang (0.3.2, ở `/mnt/project-files/wiki-data/`) và mã engine 0.3.2; chỗ nào bản 0.3.3 khác thì đã sửa theo bản 0.3.3. Chỗ nào là suy luận của người soạn thì ghi **[suy luận]**; chỗ chưa kiểm được thì ghi **[chưa xác minh]**; chỗ đã đọc từ dữ liệu game 0.3.3 thì ghi **[đã kiểm 0.3.3]**.

## 0. Đọc trước: phạm vi và độ tin cậy

1. **"Bí bảo" không xuất hiện ở đâu trong dữ liệu game.** Khái niệm gần nhất, và là cái mod V8 có tab riêng, là **Dị bảo**: vật phẩm có nhãn `di_bao`, phẩm **Nghịch Thiên** (p8), tổng cộng **34 món trong 0.3.3** (wiki 0.3.2 có 32; 0.3.3 thêm **Đoạn Nhạc Bá Đao** và **Khai Thiên Kích**). File này viết cho 34 món đó. Nếu Huy muốn nói món khác (ví dụ vật phẩm "riêng bí cảnh" phẩm thấp hơn) thì báo lại để soạn bản khác.
2. **Phiên bản.** Game đang chạy là **0.3.3** (đọc từ `window.tuTien.gameVersion` ngày 2026-12-16). Mọi số dưới đây đúng với 0.3.3. Bản sau có thể lệch; khi game lên bản mới thì nên so lại bảng chiêu (mục 3) và danh sách sự kiện.
3. **Những gì đã kiểm trực tiếp trong dữ liệu 0.3.3:** danh sách 34 món và chỉ số chiêu; từng sự kiện nguồn (điều kiện, phép thử, trận đánh, chỗ thử xác suất); phần rơi của hai boss lõi Triều Khư; tám boss `roi_di_bao`; hai sự kiện NPC của Phụ Sơn Lão Nhân và Quan Kỳ Chân Quân; hằng số Vô Nhai Uyên; công thức phép thử chỉ số. **Chưa tự đánh thử trận nào** và chưa đo khí huyết/sát thương thật của boss, nên mọi lời khuyên cách đánh vẫn dựa vào tên chiêu, hệ, hạng địch và bảng uy áp, không phải số đo.
4. Cảnh giới trong dữ liệu địch (`c`) là **cảnh giới gốc**. Mã game có các tham số `ENEMY_REALM_UP_CHANCE`/`ENEMY_REALM_SPREAD` nên địch gặp thật có thể lệch một bậc **[chưa xác minh]**.
5. Thang cảnh giới số trong dữ liệu: 0 Phàm Nhân, 1 Luyện Khí, 2 Trúc Cơ, 3 Kết Đan, 4 Nguyên Anh, 5 Hóa Thần.

## 1. Bốn đường để có Dị bảo

| Đường | Số món | Cách lấy |
|---|---|---|
| A. Sự kiện gắn địa danh | 18 món ở 16 nơi (Kiếm Trạch và Tàn Phong mỗi nơi cho 2 món) | Tới đúng nơi, chờ sự kiện hiện, chọn đúng lựa chọn (đa số phải đánh một con boss; một số là phép thử chỉ số) |
| B. Sự kiện đặc biệt (trên biển / tộc Giao) | 3 | Phong Thiên Ấn, Thái Hư Chu, Thái Cổ Long Lân |
| C. Boss Hóa Thần Đại viên mãn rơi ngẫu nhiên | 32 món (34 trừ 2 món Triều Khư) | 2% × hệ số độ khó cho mỗi lần hạ một trong 8 boss |
| D. Thủ quan Vô Nhai Uyên từ tầng 40 | 32 món (như đường C) | 1,5% đến 5% mỗi lần hạ một thủ quan lần đầu |
| E. Hai boss lõi Triều Khư | 2 món | **Rơi chắc chắn** khi hạ Thủ Môn Hồn Khôi / Hải Thận Vương lần đầu trong kiếp **[đã kiểm 0.3.3]** |

13 món **không có sự kiện riêng**: 11 món Trung Châu chỉ lấy được qua đường C và D (rất hiếm); 2 món `rieng_bi_canh` là **Phong Môn Kim Tỏa** và **Trung Châu Thông Thiên Lục**, mang nhãn `chi_khai_bao` nên **bị loại khỏi bể rơi C/D** và **chỉ lấy được ở Triều Khư** (đường E, mục 6.1) **[đã kiểm 0.3.3]**.

### 1.1 Cơ chế đường A (đã đọc từ mã game, hằng số khớp 0.3.3)
- Một sự kiện là "nguồn dị bảo" khi có yêu cầu địa danh (`dia_danh`) và cờ `di_bao_xong_<món>`. Lấy xong món thì cờ này bật, **nguồn đó không hiện nữa trong kiếp này** (kiếp sau lại có).
- Mỗi nơi có nhịp **làm mới** (mod Mèo ghi 5 năm). Lần làm mới đầu tiên bạn ghé thì game ghi mốc `relicWaitSince`. Từ đó, **đủ 300 năm** (`RELIC_WAIT_GUARANTEE = 300`) thì lần làm mới sau chắc chắn đưa sự kiện vào nơi đó. Sau khi đã từng chơi sự kiện thì mốc tính lại từ hết hồi chiêu (120 năm hoặc 30 năm tùy sự kiện).
- Trước mốc 300 năm vẫn có thể hiện sớm: trọng số sự kiện nhân `1 + số năm đã chờ / 25` (`RELIC_WAIT_YEARS = 25`), thêm một nhánh xác suất `0,015 × (1 + chờ/25)` (`RELIC_WILD_CHANCE = 0,015`) chỉ áp dụng ở nơi không còn chỗ cho sự kiện ngẫu nhiên khác **[suy luận từ mã]**.
- **Hệ quả thực tế:** việc đầu tiên là **ghé mọi nơi trong danh sách càng sớm càng tốt** để bắt đầu đếm 300 năm. Tab Dị bảo của mod V8 hiện đúng trạng thái này (🟢 đủ điều kiện, ⏳ đang đếm, ⚪ chưa ghé, 🔒 chưa đủ cảnh giới).
- Hồi chiêu sự kiện: 120 năm (đa số). Ba sự kiện ngẫu nhiên ở mục 1.4 hồi 30 năm nhưng **không cho Dị bảo**.

### 1.2 Khi nào mới "trúng" món: thử xác suất **sau khi thắng / sau khi phép thử đạt** **[đã kiểm 0.3.3]**
Đây là điểm wiki không nói rõ và bản trước của file này ghi "chưa xác minh". Đã đọc hiệu ứng thật của từng sự kiện:
- Sự kiện có **trận đánh**: thắng trận (cờ `won`) rồi mới thử xác suất. Thua hoặc bỏ chạy thì không có lần thử. Xác suất là **7%** mỗi món.
- Sự kiện có **phép thử chỉ số** (Thần thức/Đạo tâm/Ngộ tính): chỉ nhánh **đạt hoàn toàn** (`success`) mới thử, xác suất **3%**. Nhánh đạt một phần (`partial`) chỉ gây thương và nhánh trượt (`failure`) gây thương nặng hơn và/hoặc tốn thời gian; cả hai **không** có lần thử ra món. **Ngoại lệ (đọc lại dữ liệu 2026-12-16): «Kiếm lành giữa đầm» ở Kiếm Trạch có nhánh `partial` cũng dẫn tới trận đánh Vạn Kiếm Oán Hồn (địch chiếm thế thượng phong) rồi thử 7%**, nên ở đó đạt một phần vẫn có lần thử.
- Hai dạng xác suất: `relic_chance` **nhân 2 khi bạn chưa từng có dị bảo nào ở BẤT KỲ kiếp nào** (`FIRST_RELIC_MULT = 2`, tức 14% / 6% cho món đầu tiên; **đo trong game 0.3.3: tính theo `meta.tienLo.relics`, tức danh sách dị bảo đã từng có qua các kiếp; có món trong túi hoặc cờ `di_bao_xong_…` ở kiếp này mà danh sách đó vẫn rỗng thì vẫn nhân đôi**) và `ngau_nhien` là xác suất **cố định**. Dữ liệu từng sự kiện ghi sẵn loại nào (bảng ở mục 4, 5).
- **Thắng boss nhưng không trúng 7% thì sự kiện coi như đã chơi** và vào hồi chiêu 120 năm (theo dữ liệu hồi chiêu của sự kiện, **[suy luận]** rằng hồi chiêu bắt đầu ngay khi sự kiện hiện chứ không chỉ khi nhận món); bạn không nhận món và cờ `di_bao_xong_…` không bật, nên lần sau sự kiện còn hiện lại. Nghĩa là mỗi lần sự kiện hiện chỉ cho 7% (hoặc 3%) cơ hội; hướng thực tế là cố gắng nhận ở cả 16 nơi và chờ lâu (thọ nguyên) chứ không "cày" một nơi.
- Kiếm Trạch và Tàn Phong có **hai lần thử độc lập** sau khi thắng (một cho món cũ, một cho món mới 0.3.3), mỗi lần 7%, và lần thử cho món chưa có mới chạy.

**Công thức phép thử chỉ số [đã kiểm 0.3.3, khớp hàm game `checkChance` ở một ca đối chiếu]:**
- Xác suất đạt = kẹp trong [0,05; 0,95] của `0,5 + (chỉ số hiệu dụng − độ khó) × 0,03`.
- Chỉ số hiệu dụng = chỉ số gốc (đạo tâm / thần thức / ngộ tính…) + `15 × đại cảnh giới` + `4 × tiểu cảnh giới` + thưởng khác.
- Độ khó `+N` = `10 + 15 × cấp nền của nơi + N`. Cấp nền: Tiên Vân Điện 2,7; Kiếm Trạch 2,3; Tuyền Phong 2,9; Đan Cốc 1,9; Kim Đao Điện 1,9; Hồn Tháp 2,4.
- Mỗi điểm chênh đổi 3% xác suất; hiệu dụng thấp hơn độ khó 15 điểm trở lên là chạm sàn 5%, cao hơn 15 điểm trở lên là chạm trần 95%.
- Ví dụ tính cho **nhân vật hiện tại của Huy** (kiếp 172, Nguyên Anh Đại viên mãn, hiệu dụng: đạo tâm 139,5, thần thức 103, ngộ tính 87; **số này chỉ đúng với nhân vật đó tại thời điểm đọc**): Đá ba mặt ≈ 92%, Bình Tuyền Phong ≈ 95%, Đan Cốc ≈ 60%, Kiếm lành (thần thức +65) ≈ 30% (đạt hoàn toàn), Nghìn chậu đồng (Kim Đao Điện) ≈ 5%, Kinh không tiếng (Hồn Tháp) ≈ 5%. Con số `5%` tức là chạm sàn: cần thêm thần thức/ngộ tính (đan, kinh mạch, tăng cảnh giới) trước khi thử. Tự tính lại cho nhân vật khác bằng công thức trên; đừng coi các % này là cố định.

### 1.3 Đường C: boss rơi ngẫu nhiên
- Hiệu ứng `roi_di_bao` chỉ được phép gắn cho địch **Hóa Thần, tiểu cảnh giới Đại viên mãn, hạng boss** (mã kiểm tra dữ liệu có câu này). Dữ liệu liệt kê **8 boss** như vậy, mỗi con tỉ lệ nền **2%**: Hạt Hoàng Thủ Lăng, Ngũ Tổ Tàn Trận, Vạn Kiếm Oán Hồn, Hổ Hoàng Tàn Hồn, Giao Hoàng, Đoạn Thiên Chiến Hồn, Phụ Sơn Lão Nhân, Quan Kỳ Chân Quân.
- Tỉ lệ thật = 2% × hệ số độ khó cho "Bảo vật Nghịch Thiên": **Thuận Thiên 0,5 (1%) · Trung Đạo 1 (2%) · Nghịch Thiên 1,5 (3%) · Tuyệt Mệnh 1,5 (3%)**.
- Món rơi chọn ngẫu nhiên trong **các Dị bảo chưa có** (loại món mang nhãn `chi_khai_bao`; "chưa có" = chưa có cờ `di_bao_xong_…`, không nằm trong túi/kho thú), và **ưu tiên món bạn chưa từng có ở bất kỳ kiếp nào** nếu còn **[đã kiểm 0.3.3, đọc hàm `pickDiBao`]**. Nghĩa là bể rơi gồm **32 món** (34 trừ Phong Môn Kim Tỏa và Trung Châu Thông Thiên Lục), kể cả các món có địa danh.
- Sáu trong tám boss này cũng là boss của sự kiện đường A/B (xem từng món). Hai tán tu Hóa Thần có **sự kiện NPC riêng** (wiki 0.3.2 không ghi, dữ liệu 0.3.3 có) **[đã kiểm 0.3.3]**:
  - **Phụ Sơn Lão Nhân**: sự kiện «Lão gánh củi» (`ev.dc_lao_ganh_cui`), cần NPC `phu_son_lao_nhan` có mặt. Lựa chọn: «Chặn lão, đòi túi» (quan hệ NPC −10, vào cảnh `lo_mat`, được hiểu là dẫn tới trận đánh **[suy luận, chưa đọc cảnh này]**), «Gánh đỡ lão» (quan hệ +15, tu vi +2) hoặc «Vượt lên đi trước».
  - **Quan Kỳ Chân Quân**: sự kiện «Người ngồi xem» (`ev.dc_nguoi_ngoi_xem`), cần NPC `quan_ky_chan_quan` có mặt. Chưa đọc chi tiết lựa chọn.
  - Cả hai gắn nhãn cảnh giới [4, 5] (Nguyên Anh–Hóa Thần), tính chất kỳ vận + nguy hiểm, và `moi_run: 1` (**mỗi kiếp một lần**). Cách NPC xuất hiện trong thế giới **[chưa xác minh]**.
- Các món Trung Châu không có nguồn khác có gợi ý lời văn kiểu "kẻ mạnh nhất một cõi", "kẻ đứng đầu một cõi", khớp với việc chỉ rơi từ boss cấp này.

### 1.4 Ba sự kiện ngẫu nhiên có biến {bao}: **KHÔNG cho Dị bảo** (đính chính bản trước)
Bản trước của file này (dựa vào mô tả wiki) ghi ba sự kiện **Hộp ba khóa**, **Kéo đỉnh giữa hồ**, **Nhẫn trong hố sét** cho "một Dị bảo ngẫu nhiên". **Sai.** Đọc dữ liệu 0.3.3: biến `{bao}` của chúng là `{loại: pháp khí hoặc công pháp, cảnh giới [0,0], phẩm hiếm}`. Chạy thử bộ chọn biến cho kết quả toàn vật phẩm hiếm thường (phần lớn Tiên phẩm p4, có p5/p6), **không có dị bảo p8** **[đã kiểm 0.3.3]**. Ba sự kiện này hồi 30 năm, yêu cầu Nguyên Anh trở lên, phép thử chỉ số rất thấp (ngộ tính +4, khí vận +8, căn cốt/thần thức +8), nên chỉ là nguồn pháp khí/công pháp hiếm, không phải đường lấy Dị bảo.

### 1.5 Đường D: Vô Nhai Uyên
- Là một điểm trên biển (loại `vo_nhai_uyen`), hiện sau **250 năm** kể từ lúc bắt đầu kiếp (`TOWER_OPEN_AFTER_YEARS`), tin đồn bắt đầu sau 230 năm. Bậc xuất phát là **Nguyên Anh sơ kỳ**, bậc cuối **Hóa Thần Đại viên mãn**. Dữ liệu liệt kê 48 tầng; từ tầng 33 trở đi mỗi tầng địch mạnh thêm ×1,05 (`TOWER_BEYOND_GROWTH`).
- Cứ **4 tầng có một thủ quan** (tầng 4, 8, …, 40, 44, 48). Mỗi lần **hạ thủ quan một tầng lần đầu trong lượt leo đó** (tầng ≥ 40) thì thử một lần ra dị bảo với xác suất: tầng 40 = **1,5%**, 44 = 2%, 48 = 2,5%, mỗi 4 tầng cộng 0,5%, trần **5%** (đạt ở tầng 68). Công thức này **không** nhân hệ số độ khó. Hằng số `TOWER_RELIC_CHANCE 0,015`, `FROM_FLOOR 40`, `STEP 0,005`, `MAX 0,05` **[đã kiểm 0.3.3]**.
- Địch tầng 40 mạnh gấp **1,48×** địch cùng cấp, tầng 48 gấp **2,18×** (hệ số `mult` trong dữ liệu wiki 0.3.2; chưa đọc lại hệ số này ở 0.3.3).
- Món rơi chọn theo cùng bể ở mục 1.3 (32 món, không có 2 món Triều Khư). **[suy luận]** Đây là đường rất đắt (phải vượt các thủ quan Hóa Thần ở tầng 17 đến 48 với địch tầng 40+ mạnh gấp 1,5 đến 2,2 lần) nên chỉ nên coi là phần thưởng thêm khi đã mạnh.

## 2. Bảng sức mạnh tham chiếu (từ bảng uy áp cảnh giới của game)

Bảng `cb.press.m` của game cho hệ số sát thương theo chênh lệch cảnh giới (cả đại cảnh giới lẫn tiểu cảnh giới). Hướng đọc là **suy luận** (hàng = bên ra đòn, cột = bên chịu đòn; ô đường chéo = 1).

**Địch Hóa Thần Đại viên mãn (boss đường C và 6 sự kiện Hóa Thần):**

| Bạn là | Bạn đánh địch (×) | Địch đánh bạn (×) |
|---|---|---|
| Nguyên Anh Sơ kỳ | 0,28 | 3,64 |
| Nguyên Anh Đại viên mãn | 0,41 | 2,46 |
| Hóa Thần Sơ kỳ | 0,60 | 1,66 |
| Hóa Thần Trung kỳ | 0,71 | 1,40 |
| Hóa Thần Hậu kỳ | 0,84 | 1,18 |
| Hóa Thần Đại viên mãn | 1,00 | 1,00 |

**Địch Nguyên Anh Đại viên mãn:**

| Bạn là | Bạn đánh địch (×) | Địch đánh bạn (×) |
|---|---|---|
| Nguyên Anh Sơ kỳ | 0,68 | 1,48 |
| Nguyên Anh Trung kỳ | 0,77 | 1,30 |
| Nguyên Anh Hậu kỳ | 0,88 | 1,14 |
| Nguyên Anh Đại viên mãn | 1,00 | 1,00 |
| Hóa Thần Sơ kỳ | 1,48 | 0,67 |
| Hóa Thần Đại viên mãn | 2,46 | 0,41 |

Các hằng số khác dùng khi đọc phần cách đánh (đều từ `cb.json`): khắc hệ ×1,3, bị khắc ×0,7 (vòng Kim→Mộc→Thổ→Thủy→Hỏa→Kim); Lôi đánh Ám ×1,3; một trận tối đa 30 vòng; hạng **Đầu lĩnh (boss)** có khí huyết ×1,62, sức chiêu ×1,4, 3 hành động mỗi lượt, kháng hiệu ứng 10% **[suy luận ý nghĩa các trường `hp/piece/act/resist`]**; độ khó ảnh hưởng khí huyết và sát thương địch (Thuận Thiên ×0,7, Trung Đạo ×1, Nghịch Thiên ×1,25, Tuyệt Mệnh ×1,35).

**Mức nên có (suy luận từ bảng trên):**
- Boss **Hóa Thần Đại viên mãn**: nên là **Hóa Thần Hậu kỳ trở lên**. Dưới Hóa Thần bạn đánh chưa tới ba phần tư mức thường mà chịu từ 2,5 đến 3,6 lần. Ở Hóa Thần Sơ kỳ vẫn đánh được nhưng cần build rất mạnh và đan hồi phục.
- Boss **Nguyên Anh**: Nguyên Anh Hậu kỳ trở lên là đủ để hai bên cân nhau; Đại viên mãn thì chịu sát thương bình thường.
- Mức khí huyết cơ sở theo bảng `grow` của wiki (cột 4, hiểu là khí huyết **[suy luận]**): Hóa Thần Đại viên mãn khoảng 7.816, nhân hạng boss 1,62 cho khoảng 12.700 trước hệ số độ khó. Đây chỉ là bậc độ lớn để hình dung, không phải số đo.

## 3. Bảng tóm tắt 34 Dị bảo

| Món | Hệ | Nguồn chính | Cảnh giới tối thiểu | Cách lấy |
|---|---|---|---|---|
| Nghịch Mệnh Đan | — | Sự kiện Mộ không đọng tuyết @ Vạn Đan Trủng | Nguyên Anh | Đánh Hạn Bạt |
| Càn Khôn Giới | — | Sự kiện Nhẫn trên ngón xương @ Lan Đài | Nguyên Anh | Đánh Cổ Chiến Khôi Lỗi |
| Phong Môn Kim Tỏa | Kim | Triều Khư: boss lõi, **rơi chắc chắn** | Kết Đan trở lên | Hạ Thủ Môn Hồn Khôi (Nguyên Anh) |
| Trung Châu Thông Thiên Lục | Vô sắc | Triều Khư: boss lõi, **rơi chắc chắn** | Hóa Thần | Hạ Hải Thận Vương (Hóa Thần) |
| Vạn Độc Hồ Lô | Mộc | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Liệu Nguyên Hỏa Kinh | Hỏa | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Hám Thiên Quyền Kinh | Thổ | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Ẩm Huyết Ma Bát | Hỏa | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Vạn Tái Hàn Tinh | Băng | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Bồ Đề Xá Lợi | Kim | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Vạn Linh Cốt Địch | Mộc | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Cửu Cung Trận Đồ | Thổ | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Thiên Môn Lôi Lục | Lôi | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Yêu Hoàng Huyết Kinh | Hỏa/Thổ/Kim | Sự kiện Cửa U Hồn Điện @ U Hồn Điện | Hóa Thần | Đánh Hạt Hoàng Thủ Lăng |
| Phong Thiên Ấn | Vô sắc | Sự kiện biển «Đêm Triều Khư» | Hóa Thần (lựa chọn cần Hóa Thần) | Đánh Ngũ Tổ Tàn Trận |
| Bất Chiết Kiếm | Kim | Sự kiện Kiếm lành giữa đầm @ Kiếm Trạch | Hóa Thần | Phép thử Thần thức +65 rồi đánh Vạn Kiếm Oán Hồn |
| **Đoạn Nhạc Bá Đao (mới 0.3.3)** | Vô sắc | Cùng sự kiện Kiếm lành giữa đầm @ Kiếm Trạch (lần thử thứ 2) | Hóa Thần | Như Bất Chiết Kiếm |
| Tam Sinh Thạch | Vô sắc | Sự kiện Đá ba mặt @ Tiên Vân Điện | Nguyên Anh; lựa chọn cần **từ kiếp thứ 3** | Phép thử Đạo tâm |
| Thái Hư Chu | — | Sự kiện biển «Thuyền đầu rồng» | Nguyên Anh (lựa chọn cần Nguyên Anh) | Phép thử Thần thức +100 |
| Cửu U Hoàng Hỏa | Hỏa | Sự kiện Lửa đen Yêu Phong Mộ @ Yêu Phong Mộ | Hóa Thần | Đánh Hổ Hoàng Tàn Hồn |
| Thái Cổ Long Lân | Thủy/Thổ | Sự kiện «Vảy rồng Giao tộc» (tộc Giao) | Hóa Thần; danh vọng tộc Giao > −60 | Đánh Giao Hoàng |
| Đoạn Thiên Chiến Kỳ | Kim/Hỏa | Sự kiện Chiến kỳ trên Kiếm Đài @ Kiếm Đài | Hóa Thần | Đánh Đoạn Thiên Chiến Hồn |
| Nghịch Lân Thuẫn | Thủy | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Thiên Diễn Đan | — | Chỉ rơi ngẫu nhiên (boss HT ĐVM / Vô Nhai Uyên) | Hóa Thần (để đánh boss) | Săn 8 boss |
| Cam Lộ Tịnh Bình | Thủy | Sự kiện Bình trên Tuyền Phong @ Tuyền Phong | Nguyên Anh | Phép thử Đạo tâm |
| Thần Nông Bách Thảo Kinh | Mộc | Sự kiện Mộ y gia Đan Cốc @ Đan Cốc | Nguyên Anh | Phép thử Ngộ tính |
| Hỗn Nguyên Đan Đỉnh | — | Sự kiện Lò lửa Xích Trủng @ Xích Trủng | Nguyên Anh | Đánh Âm Hỏa Hồn Vương |
| Tụ Linh Châu | Vô sắc | Sự kiện Gấu ngủ Vân Sơn @ Vân Sơn | Nguyên Anh | Đánh Thái Nhạc Hùng |
| Tụ Bảo Bồn | — | Sự kiện Nghìn chậu đồng @ Kim Đao Điện | Nguyên Anh | Phép thử Thần thức |
| Độ Hồn Linh | Kim | Sự kiện Chuông trong mộ băng @ Băng Hồn Trủng | Nguyên Anh | Đánh Vạn Oán Quỷ |
| Luân Hồi Chân Kinh | Vô sắc | Sự kiện Kinh không tiếng @ Hồn Tháp | Nguyên Anh | Phép thử Ngộ tính |
| Vạn Kiếp Hồn Đăng | Vô sắc | Sự kiện Đèn trong U Điện @ U Điện | Nguyên Anh | Đánh U Minh Quỷ Mẫu |
| Toái Thiên Kiếm | Kim | Sự kiện Kiếm gãy trên Tàn Phong @ Tàn Phong | Nguyên Anh (boss Hóa Thần) | Đánh Thái Cổ Lôi Linh |
| **Khai Thiên Kích (mới 0.3.3)** | Vô sắc | Cùng sự kiện Kiếm gãy trên Tàn Phong @ Tàn Phong (lần thử thứ 2) | Nguyên Anh (boss Hóa Thần) | Như Toái Thiên Kiếm |


## 4. Nhóm A: 18 món có địa danh ở 16 nơi (sự kiện + chờ 300 năm)

Thứ tự theo cảnh giới tối thiểu, dễ trước (hai món mới 0.3.3 nằm cuối nhóm, mục 20 và 21). Tọa độ là tọa độ điểm trên bản đồ game theo dữ liệu wiki.

### 1. Tam Sinh Thạch
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Vô sắc · giá gốc 10.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Hòn đá đứng ở bậc Thiên Môn, người xưa qua cửa đều khắc tên lên đó. Kẻ đã đi qua nhiều kiếp nhìn vào thấy bóng mình ba đời, lòng tự lặng, bình cảnh tự mỏng. Chỉ số khi gắn kinh mạch: Ngộ tính +3; Đột phá +5%; Kháng tâm ma +15%. Hình trên lưới kinh mạch: `X`.

**Nguồn và điều kiện.**
- **Sự kiện «Đá ba mặt»** (`ev.di_bao_tien_van_dien`). Địa điểm: Tiên Vân Điện (tọa độ 1187,645). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Nhìn thẳng vào ba mặt đá»; phép thử Đạo tâm ngưỡng +75. Chỉ khi phép thử **đạt hoàn toàn** mới thử nhận món: 3% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Không giao chiến (phép thử chỉ số).

**Cách đánh / lưu ý.** Phép thử **Đạo tâm ngưỡng +75**, không có trận đánh, nên điều kiện là chỉ số chứ không phải sức chiến. Tác dụng: ngộ tính +3, đột phá +5%, kháng tâm ma +15% (chiếm 1 ô). Rất có lợi cho đột phá Hóa Thần. Lựa chọn «Nhìn thẳng vào ba mặt đá» **chỉ hiện từ kiếp thứ 3 trở đi** (`kiep >= 3`). Đạt hoàn toàn thì 3%, không đạt thì chịu thương (một phần: thương 1; trượt: thương 2 và tốn nửa năm) **[đã kiểm 0.3.3]**.

### 2. Cam Lộ Tịnh Bình
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Thủy · giá gốc 7.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Bình ngọc trắng của một tiên cô thời Trung Châu, xưa hứng sương đỉnh núi tưới vườn thuốc. Nước rót ra không cạn; tưới lên linh điền, cây lên nhanh như được thêm mùa. Bình theo hồn chủ qua cầu, như sương về lại đỉnh núi. Mã hiệu ứng: heal. Chiêu «Cam Lộ Sái Tịnh» (Hồi phục, uy 0,75, hồi 3 lượt, phí 8 linh lực, phạm vi đơn thể). Hình trên lưới kinh mạch: `X / X`.

**Nguồn và điều kiện.**
- **Sự kiện «Bình trên Tuyền Phong»** (`ev.di_bao_tuyen_phong`). Địa điểm: Tuyền Phong (tọa độ 1117,657). Loại nơi: hoang dã. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Ngồi bên suối lắng nghe»; phép thử Đạo tâm ngưỡng +68. Chỉ khi phép thử **đạt hoàn toàn** mới thử nhận món: 3% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Không giao chiến (phép thử chỉ số).

**Cách đánh / lưu ý.** Phép thử **Đạo tâm ngưỡng +68**, không đánh. Pháp khí hồi phục (+ tưới linh điền nhanh hơn theo mô tả). Theo mô tả, bình đi theo hồn chủ qua kiếp.

### 3. Thần Nông Bách Thảo Kinh
*phẩm Nghịch Thiên (p8) · Công pháp · hệ Mộc · giá gốc 7.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Sách thuốc của y gia Trung Châu, chép hình trăm loài cỏ và nơi chúng mọc. Đất chìm, người chép chạy ra bờ nam, chôn sách theo mình. Tu theo kinh, khí huyết dồi như cây gặp mưa; đi hái thuốc, mắt tinh hơn người. Chỉ số khi gắn kinh mạch: Tu luyện +40%; Khí huyết +15%. Hình trên lưới kinh mạch: `X.X / XXX`.

**Nguồn và điều kiện.**
- **Sự kiện «Mộ y gia Đan Cốc»** (`ev.di_bao_dan_coc`). Địa điểm: Đan Cốc (tọa độ 1423,632). Loại nơi: hoang dã. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Đọc vòng cỏ như đọc sách»; phép thử Ngộ tính ngưỡng +45. Chỉ khi phép thử **đạt hoàn toàn** mới thử nhận món: 3% (xác suất cố định; đã kiểm 0.3.3). Không giao chiến (phép thử chỉ số).

**Cách đánh / lưu ý.** Phép thử **Ngộ tính ngưỡng +45**, không đánh (chỉ nhánh đạt hoàn toàn mới có 3%). Tu luyện +40%, khí huyết +15% khi gắn; hái thuốc tinh hơn.

### 4. Tụ Bảo Bồn
*phẩm Nghịch Thiên (p8) · Trữ vật · hệ — · giá gốc 8.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Chậu đồng của thương hội Trung Châu, lòng chậu khắc kín tên hàng và giá. Mang theo người đi chợ thì mua rẻ bán đắt, hàng giả hàng thật liếc qua là biết. Thêm 50 ô túi.

**Nguồn và điều kiện.**
- **Sự kiện «Nghìn chậu đồng»** (`ev.di_bao_kim_dao_dien`). Địa điểm: Kim Đao Điện (tọa độ 1574,609). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Dò từng chậu, chọn một»; phép thử Thần thức ngưỡng +100. Chỉ khi phép thử **đạt hoàn toàn** mới thử nhận món: 3% (xác suất cố định; đã kiểm 0.3.3). Không giao chiến (phép thử chỉ số). Trường cap=4 (wiki không giải nghĩa).

**Cách đánh / lưu ý.** Phép thử **Thần thức ngưỡng +100**, không đánh. Đạt một phần: thương 1 và mất linh thạch bậc 3; trượt: thương 2 và mất linh thạch bậc 5 **[đã kiểm 0.3.3]**. Trường `cap=4` trong wiki không thấy trong sự kiện **[không giải nghĩa được]**. Với nhân vật Nguyên Anh Đại viên mãn hiệu dụng thần thức ≈ 103 thì khả năng đạt chỉ ≈ 5% (mục 1.2), nên cần tăng thần thức trước. Thêm 50 ô túi, mua rẻ bán đắt.

### 5. Luân Hồi Chân Kinh
*phẩm Nghịch Thiên (p8) · Công pháp · hệ Vô sắc · giá gốc 5.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Kinh văn không chép trên giấy mà khắc vào chân linh. Bát canh Mạnh Bà xóa được tên họ, không xóa được nó. Chỉ số khi gắn kinh mạch: Tu luyện +50%; Ngộ tính +3. Hình trên lưới kinh mạch: `X.X / XXX`.

**Nguồn và điều kiện.**
- **Sự kiện «Kinh không tiếng»** (`ev.di_bao_hon_thap`). Địa điểm: Hồn Tháp (tọa độ 1317,692). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Ngồi đối diện, đọc khẩu hình»; phép thử Ngộ tính ngưỡng +70. Chỉ khi phép thử **đạt hoàn toàn** mới thử nhận món: 3% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Không giao chiến (phép thử chỉ số).

**Cách đánh / lưu ý.** Phép thử **Ngộ tính ngưỡng +70**, không đánh. Tu luyện +50%, ngộ tính +3 khi gắn; theo mô tả đi theo chân linh qua kiếp.

### 6. Nghịch Mệnh Đan
*phẩm Nghịch Thiên (p8) · Đan dược · hệ — · giá gốc 6.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Cướp ba trăm năm thọ nguyên từ tay trời, dược kháng cũng không ngăn được. Nhưng thứ bị cướp không chịu để yên trong lòng người dùng. Công dụng khi dùng: Thọ nguyên +300 năm; Tâm ma +5. Mã hiệu ứng: u.tho.

**Nguồn và điều kiện.**
- **Sự kiện «Mộ không đọng tuyết»** (`ev.di_bao_van_dan_trung`). Địa điểm: Vạn Đan Trủng (tọa độ 1499,339). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Đào mộ đoạt đan». Sau khi **thắng trận** mới thử nhận món: 7% (xác suất cố định; đã kiểm 0.3.3). Phải giao chiến với **Hạn Bạt**.

**Địch.**
- **Hạn Bạt** — Nguyên Anh · hệ Hỏa/Thổ · loại yêu thú · nhãn ta_vat · thưởng thắng 850 linh thạch · chiêu: Khô Huyết Trảo, Xích Địa Thiên Lý, Hạn Khí Phần Tâm, Thực Linh Quỷ Trảo. hệ nên mang để khắc địch (×1,3): Mộc, Thủy; hệ bị địch khắc (×0,7, nên tránh): Kim, Thủy.

**Cách đánh / lưu ý.** Đan dùng một lần: thọ nguyên +300 năm, tâm ma +5. Dùng khi sắp hết thọ và tâm ma còn thấp. Boss là Hạn Bạt (Nguyên Anh, hệ Hỏa+Thổ): mang đồ hệ Thủy hoặc Mộc, tránh hệ Kim (bị Hỏa khắc). Chiêu «Hạn Khí Phần Tâm» và «Thực Linh Quỷ Trảo» **[suy luận từ tên]** có thể tác động tâm/linh lực nên mang đan hồi linh lực.

### 7. Càn Khôn Giới
*phẩm Nghịch Thiên (p8) · Trữ vật · hệ — · giá gốc 8.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Chiếc nhẫn chứa cả một tiểu thế giới. Nó theo hồn qua cầu Nại Hà, nhưng đồ bên trong thì ở lại với kiếp cũ. Thêm 60 ô túi.

**Nguồn và điều kiện.**
- **Sự kiện «Nhẫn trên ngón xương»** (`ev.di_bao_lan_dai`). Địa điểm: Lan Đài (tọa độ 344,918). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Vượt qua khôi lỗi lấy nhẫn». Sau khi **thắng trận** mới thử nhận món: 7% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Phải giao chiến với **Cổ Chiến Khôi Lỗi**.

**Địch.**
- **Cổ Chiến Khôi Lỗi** — Hóa Thần · hệ Kim/Lôi · loại yêu thú · nhãn khoi_loi · thưởng thắng 1500 linh thạch · chiêu: Cổ Chiến Trảm, Phá Quân Kích, Liên Quân Trận, Đoạn Thiên Nhất Kích. hệ nên mang để khắc địch (×1,3): Hỏa; hệ bị địch khắc (×0,7, nên tránh): Mộc.

**Cách đánh / lưu ý.** Nhẫn trữ vật +60 ô túi; theo mô tả nó đi qua kiếp sau nhưng đồ bên trong ở lại kiếp cũ, nên dọn đồ ra trước khi chết. Boss Cổ Chiến Khôi Lỗi (Kim+Lôi, khôi lỗi): tìm hệ khắc Kim là Hỏa, mang đồ hồi phục vì chiêu «Liên Quân Trận»/«Đoạn Thiên Nhất Kích» **[suy luận từ tên]** là đòn dồn.

### 8. Hỗn Nguyên Đan Đỉnh
*phẩm Nghịch Thiên (p8) · Dụng cụ · hệ — · giá gốc 12.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Đỉnh ba chân của đan sư Trung Châu, từng luyện đan cho người sắp qua Thiên Môn. Cửa trời khép, chủ đỉnh giữ lửa tới chết. Lò này luyện được mọi phẩm, mẻ nào ra lò cũng dư một viên.

**Nguồn và điều kiện.**
- **Sự kiện «Lò lửa Xích Trủng»** (`ev.di_bao_xich_trung`). Địa điểm: Xích Trủng (tọa độ 665,203). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Nhấc đỉnh khỏi bệ». Sau khi **thắng trận** mới thử nhận món: 7% (xác suất cố định; đã kiểm 0.3.3). Phải giao chiến với **Âm Hỏa Hồn Vương**.

**Địch.**
- **Âm Hỏa Hồn Vương** — Hóa Thần · hệ Hỏa · loại yêu thú · nhãn ta_vat · thưởng thắng 2200 linh thạch · chiêu: Lân Hỏa, U Hỏa Hồ Đăng, Nhiếp Hồn, Âm Hỏa Phần Hải. hệ nên mang để khắc địch (×1,3): Thủy; hệ bị địch khắc (×0,7, nên tránh): Kim.

**Cách đánh / lưu ý.** Boss Âm Hỏa Hồn Vương (Hỏa, vật tà, 2.200 linh thạch): hệ khắc Thủy; chiêu «Nhiếp Hồn», «Âm Hỏa Phần Hải». Là lò luyện đan mọi phẩm, mẻ nào cũng dư một viên.

### 9. Tụ Linh Châu
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Vô sắc · giá gốc 9.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Hạt châu kết ở mắt một mạch linh khí, to bằng trứng ngỗng, cầm vào mát như sương sớm. Đeo bên mình thì linh lực dồi; ngồi bế quan cạnh nó, linh khí quanh chỗ ngồi đặc lên một bậc. Chỉ số khi gắn kinh mạch: Tu luyện +30%. Hình trên lưới kinh mạch: `.X. / XXX`.

**Nguồn và điều kiện.**
- **Sự kiện «Gấu ngủ Vân Sơn»** (`ev.di_bao_van_son`). Địa điểm: Vân Sơn (tọa độ 205,615). Loại nơi: hoang dã. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Lấy châu khỏi tay nó». Sau khi **thắng trận** mới thử nhận món: 7% (xác suất cố định; đã kiểm 0.3.3). Phải giao chiến với **Thái Nhạc Hùng**.

**Địch.**
- **Thái Nhạc Hùng** — Hóa Thần · hệ Thổ/Băng · loại yêu thú · nhãn — · thưởng thắng 1500 linh thạch · chiêu: Mãnh Phác, Hùng Chưởng Chấn Địa, Thiết Bì Hộ Thể, Yêu Huyết Tái Sinh. hệ nên mang để khắc địch (×1,3): Mộc; hệ bị địch khắc (×0,7, nên tránh): Thủy.

**Cách đánh / lưu ý.** Boss Thái Nhạc Hùng (Thổ+Băng, hạng boss, 1.500 linh thạch): chiêu «Thiết Bì Hộ Thể», «Yêu Huyết Tái Sinh» (tự hồi) nên cần sát thương dồn mạnh và phá hộ thể. Hệ khắc địch: Mộc (khắc Thổ); địch hệ Thổ khắc đồ hệ Thủy của bạn. Tụ Linh Châu: tu luyện +30% khi gắn, bế quan cạnh nó linh khí quanh chỗ ngồi đặc lên một bậc.

### 10. Độ Hồn Linh
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Kim · giá gốc 9.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Chuông đồng nhỏ, cán buộc dải vải trắng đã ngả vàng, tương truyền rơi từ tay người chèo đò bến Vong Xuyên. Lắc lên, hồn kẻ địch khựng lại. Chết mà còn giữ chuông, nó tự theo ngươi sang kiếp sau, không chiếm chỗ của bảo vật nào khác trên đò. Mã hiệu ứng: ctrl. Chiêu «Độ Hồn Nhiếp Phách» (Khống chế, uy 0,83, hồi 4 lượt, phí 12 linh lực, phạm vi đơn thể). Hình trên lưới kinh mạch: `X / X`.

**Nguồn và điều kiện.**
- **Sự kiện «Chuông trong mộ băng»** (`ev.di_bao_bang_hon_trung`). Địa điểm: Băng Hồn Trủng (tọa độ 308,473). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Gỡ chuông xuống». Sau khi **thắng trận** mới thử nhận món: 7% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Phải giao chiến với **Vạn Oán Quỷ**.

**Địch.**
- **Vạn Oán Quỷ** — Hóa Thần · hệ Thủy/Băng · loại yêu thú · nhãn ta_vat · thưởng thắng 1800 linh thạch · chiêu: Âm Phong, Quỷ Khốc, U Minh Dẫn Hồn. hệ nên mang để khắc địch (×1,3): Thổ; hệ bị địch khắc (×0,7, nên tránh): Hỏa.

**Cách đánh / lưu ý.** Boss Vạn Oán Quỷ (Thủy+Băng, vật tà, 1.800 linh thạch): chiêu «Quỷ Khốc», «U Minh Dẫn Hồn». Hệ khắc địch: Thổ. Dữ liệu ghi địch hệ Thủy+Băng nên bonus Lôi đánh Ám ×1,3 **không** áp dụng. Chuông khống chế hệ Kim, hồi 4; theo mô tả đi theo hồn qua kiếp.

### 11. Vạn Kiếp Hồn Đăng
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Vô sắc · giá gốc 5.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Đèn thắp bằng hồn hỏa của một tu sĩ kẹt lại khi Thiên Môn khép. Chủ chết, đèn không tắt; nó đi theo hồn qua cầu Nại Hà. Mã hiệu ứng: heal, st.regen. Chiêu «Hồn Đăng Chiếu Mệnh» (Hồi phục, uy 0,9, hồi 3 lượt, phí 8 linh lực, phạm vi đơn thể; hiệu ứng: Hồi xuân (2 lượt, ×0.3)). Hình trên lưới kinh mạch: `X / X`.

**Nguồn và điều kiện.**
- **Sự kiện «Đèn trong U Điện»** (`ev.di_bao_u_dien`). Địa điểm: U Điện (tọa độ 1530,494). Loại nơi: di tích. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Giật lấy ngọn đèn». Sau khi **thắng trận** mới thử nhận món: 7% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Phải giao chiến với **U Minh Quỷ Mẫu**.

**Địch.**
- **U Minh Quỷ Mẫu** — Nguyên Anh · hệ Thủy/Băng · loại yêu thú · nhãn ta_vat · thưởng thắng 700 linh thạch · chiêu: Âm Phong, U Minh Dẫn Hồn, Vạn Hồn Phệ, Thôn Hồn Bổ Thân. hệ nên mang để khắc địch (×1,3): Thổ; hệ bị địch khắc (×0,7, nên tránh): Hỏa.

**Cách đánh / lưu ý.** Boss U Minh Quỷ Mẫu (Thủy+Băng, vật tà, Nguyên Anh): chiêu «Vạn Hồn Phệ», «Thôn Hồn Bổ Thân». Hệ khắc địch: Thổ. Hồi phục + hồi xuân; theo mô tả đi theo hồn qua kiếp.

### 12. Toái Thiên Kiếm
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Kim · giá gốc 5.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Mảnh kiếm gãy năm xưa từng chém vào phong ấn Thiên Môn. Không theo ai qua kiếp, nhưng kiếp này cầm nó thì trời cũng phải tránh đường. Mã hiệu ứng: atk. Chiêu «Toái Thiên» (Công, **uy 1,2** ở 0.3.3, hồi 2 lượt, phí 14 linh lực, phạm vi đơn thể; wiki 0.3.2 ghi 1,57 nên **đã bị giảm**). Nội tại mới 0.3.3: khi đánh trúng mục tiêu mang dấu «kiếm mảnh» bằng vũ khí kiếm thì **kích nổ dấu đó** **[suy luận ý nghĩa từ trường `triggerMark`]**. Hình trên lưới kinh mạch: `XXXX`.

**Nguồn và điều kiện.**
- **Sự kiện «Kiếm gãy trên Tàn Phong»** (`ev.di_bao_tan_phong`). Địa điểm: Tàn Phong (tọa độ 1637,608). Loại nơi: hoang dã. Điều kiện cảnh giới: cần Nguyên Anh trở lên. Hồi chiêu 120 năm. Lựa chọn: «Gỡ kiếm khỏi tay xương». Không có phép thử chỉ số, vào thẳng trận với Thái Cổ Lôi Linh. Sau khi **thắng trận** thử hai lần độc lập, xác suất cố định: Toái Thiên Kiếm 7% và **Khai Thiên Kích** 7% (chỉ khi chưa có món đó) **[đã kiểm 0.3.3]**.

**Địch.**
- **Thái Cổ Lôi Linh** — Hóa Thần · hệ Lôi · loại yêu thú · nhãn — · thưởng thắng 1600 linh thạch · chiêu: Lôi Xà Tiên, Lôi Võng, Thiên Lôi Giáng. hệ Lôi nằm ngoài vòng Kim–Mộc–Thổ–Thủy–Hỏa, không có khắc/bị khắc theo vòng.

**Cách đánh / lưu ý.** Boss Thái Cổ Lôi Linh (hệ Lôi thuần, chiêu «Thiên Lôi Giáng», «Lôi Võng»): Lôi nằm ngoài vòng ngũ hành nên không có hệ khắc. Kiếm uy 1,2 ở 0.3.3 (đã bị chỉnh từ 1,57), hồi 2, phí 14. Theo mô tả **không** đi theo qua kiếp.

### 13. Yêu Hoàng Huyết Kinh
*phẩm Nghịch Thiên (p8) · Công pháp · hệ Hỏa/Thổ/Kim · giá gốc 9.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Kinh luyện huyết của Yêu Hoàng, chép bằng máu lên vách một tòa điện Trung Châu. Lửa nung máu, đất giữ thịt, kim đúc xương; người tu không hóa yêu, nhưng vết thương liền nhanh như yêu. Chỉ số khi gắn kinh mạch: Tu luyện +40%; Khí huyết +15%; Hộ thể +4%. Hình trên lưới kinh mạch: `A.. / ABB / .BC / ..C`.

**Nguồn và điều kiện.**
- **Sự kiện «Cửa U Hồn Điện»** (`ev.di_bao_u_hon_dien`). Địa điểm: U Hồn Điện (tọa độ 1110,626). Loại nơi: di tích. Điều kiện cảnh giới: cần Hóa Thần trở lên. Hồi chiêu 120 năm. Lựa chọn: «Đọc to lời bia, xin vào điện». Sau khi **thắng trận** mới thử nhận món: 7% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Phải giao chiến với **Hạt Hoàng Thủ Lăng**.

**Địch.**
- **Hạt Hoàng Thủ Lăng** — Hóa Thần · hệ Thổ/Mộc · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Độc Vĩ Châm, Phong Lăng Độc Vực, Hoàng Sa Phong Bạo, Sa Giáp Hộ Thân. hệ nên mang để khắc địch (×1,3): Kim, Mộc; hệ bị địch khắc (×0,7, nên tránh): Thổ, Thủy.

**Cách đánh / lưu ý.** Boss Hạt Hoàng Thủ Lăng (Thổ+Mộc, thú bảo vật, 4.500 linh thạch thưởng): đòn Độc Vĩ Châm, Phong Lăng Độc Vực → **mang đan giải độc / hồi máu**. Hệ khắc: Kim (khắc Mộc) và Mộc (khắc Thổ). Là boss Hóa Thần ĐVM nên cần Hóa Thần Hậu kỳ+.

### 14. Bất Chiết Kiếm
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Kim · giá gốc 9.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Kiếm của Đoạn Thiên Chiến rơi xuống đầm như mưa, thanh nào cũng gãy, riêng nó còn nguyên. Không sắc bằng Toái Thiên, nhưng chém bao nhiêu cũng không mẻ, ra chiêu nhẹ tay hơn. Mã hiệu ứng: atk. Chiêu «Bất Chiết Trảm» (Công, **uy 1,2** ở 0.3.3, hồi 2 lượt, phí 10 linh lực, phạm vi đơn thể; wiki 0.3.2 ghi 1,46 nên **đã bị giảm**). Nội tại mới 0.3.3: khi bị khống chế thì giữ được kiếm (`keepSword`) **[suy luận ý nghĩa]**. Hình trên lưới kinh mạch: `XXXX`.

**Nguồn và điều kiện.**
- **Sự kiện «Kiếm lành giữa đầm»** (`ev.di_bao_kiem_trach`). Địa điểm: Kiếm Trạch (tọa độ 1436,529). Loại nơi: hoang dã. Điều kiện cảnh giới: cần Hóa Thần trở lên. Hồi chiêu 120 năm. Lựa chọn: «Lần theo tiếng kiếm ngân»; phép thử Thần thức ngưỡng +65. Phép thử Thần thức (+65) có ba nhánh: **đạt hoàn toàn** thì đánh Vạn Kiếm Oán Hồn bình thường; **đạt một phần** vẫn đánh nhưng địch được lợi thế (`uu_the dich`); **trượt** thì chỉ chịu thương nặng 1 bậc, không đánh. Sau khi **thắng trận** thử hai lần độc lập: Bất Chiết Kiếm 7% («relic», nhân đôi nếu chưa có dị bảo nào) và **Đoạn Nhạc Bá Đao** 7% («relic», chỉ khi chưa có món đó) **[đã kiểm 0.3.3]**.

**Địch.**
- **Vạn Kiếm Oán Hồn** — Hóa Thần · hệ Kim/Băng · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Kiếm Khí Tung Hoành, Vạn Kiếm Quy Tông, Vạn Kiếm Táng Hồn, Oán Niệm Triền Thân. hệ nên mang để khắc địch (×1,3): Hỏa; hệ bị địch khắc (×0,7, nên tránh): Mộc.

**Cách đánh / lưu ý.** Phép thử Thần thức ngưỡng +65 (cả nhánh success lẫn partial vẫn dẫn tới trận đánh Vạn Kiếm Oán Hồn). Boss Vạn Kiếm Oán Hồn (Kim+Băng): Hỏa khắc Kim; Băng không nằm trong vòng ngũ hành. Chiêu «Vạn Kiếm Quy Tông», «Vạn Kiếm Táng Hồn» là đòn lớn nên giữ Bất khuất/hộ thể. Uy 1,2 hồi 2 phí 10 (0.3.3): kiếm cho build kiếm, rẻ linh lực. Boss Hóa Thần ĐVM.

### 15. Cửu U Hoàng Hỏa
*phẩm Nghịch Thiên (p8) · Dị hỏa · hệ Hỏa · giá gốc 15.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Lửa đen cháy trên xương Hổ Hoàng, kẻ theo Yêu Hoàng tới trận cuối Đoạn Thiên. Ba nghìn năm không tắt; lò có nó, luyện món gì cũng như thêm một bàn tay già.

**Nguồn và điều kiện.**
- **Sự kiện «Lửa đen Yêu Phong Mộ»** (`ev.di_bao_yeu_phong_mo`). Địa điểm: Yêu Phong Mộ (tọa độ 561,257). Loại nơi: di tích. Điều kiện cảnh giới: cần Hóa Thần trở lên. Hồi chiêu 120 năm. Lựa chọn: «Đoạt lửa trên xương». Sau khi **thắng trận** mới thử nhận món: 7% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Phải giao chiến với **Hổ Hoàng Tàn Hồn**.

**Địch.**
- **Hổ Hoàng Tàn Hồn** — Hóa Thần · hệ Hỏa/Kim · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Bạch Hổ Liệt Sát, Minh Hỏa Phần Hồn, Hổ Khiếu Sơn Lâm, Thôn Hồn Bổ Thân. hệ nên mang để khắc địch (×1,3): Hỏa, Thủy; hệ bị địch khắc (×0,7, nên tránh): Kim, Mộc.

**Cách đánh / lưu ý.** Boss Hổ Hoàng Tàn Hồn (Hỏa+Kim): chiêu «Minh Hỏa Phần Hồn», «Thôn Hồn Bổ Thân» (hút hồn/hồi máu **[suy luận]**) nên cần dồn sát thương nhanh. Hệ khắc địch: Thủy (khắc Hỏa); địch có hệ Hỏa nên đồ hệ Kim của bạn bị khắc ngược. Là dị hỏa luyện đan: luyện món gì cũng thêm một tay. Boss Hóa Thần ĐVM.

### 16. Đoạn Thiên Chiến Kỳ
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Kim/Hỏa · giá gốc 8.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Lá cờ liên quân nhân tộc cắm trên đài đá trong trận chém Yêu Hoàng, vải cháy xém mà chưa rách. Phất lên một lần, kim khí và lửa trút xuống cả hàng địch. Mã hiệu ứng: atk, aoe. Chiêu «Đoạn Thiên Lệnh» (Công, uy 0,9, hồi 3 lượt, phí 15 linh lực, phạm vi toàn trận). Hình trên lưới kinh mạch: `AB / A.`.

**Nguồn và điều kiện.**
- **Sự kiện «Chiến kỳ trên Kiếm Đài»** (`ev.di_bao_kiem_dai`). Địa điểm: Kiếm Đài (tọa độ 481,344). Loại nơi: di tích. Điều kiện cảnh giới: cần Hóa Thần trở lên. Hồi chiêu 120 năm. Lựa chọn: «Nhổ lá cờ lên». Sau khi **thắng trận** mới thử nhận món: 7% (xác suất cố định; đã kiểm 0.3.3). Phải giao chiến với **Đoạn Thiên Chiến Hồn**.

**Địch.**
- **Đoạn Thiên Chiến Hồn** — Hóa Thần · hệ Kim/Lôi · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Âm Sát Trảm, Chiến Kỳ Quyển Vân, Đoạn Thiên Nhất Kích, U Minh Trấn Hồn. hệ nên mang để khắc địch (×1,3): Hỏa; hệ bị địch khắc (×0,7, nên tránh): Mộc.

**Cách đánh / lưu ý.** Boss Đoạn Thiên Chiến Hồn (Kim+Lôi, 4.500 linh thạch): chiêu «Âm Sát Trảm», «U Minh Trấn Hồn». Hỏa khắc Kim. Uy 0,9 toàn trận, phí 15. Boss Hóa Thần ĐVM.

### 20. Đoạn Nhạc Bá Đao (MỚI 0.3.3)
*phẩm Nghịch Thiên (p8) · Pháp khí (vũ khí đao) · hệ Vô sắc · giá gốc 5.000 linh thạch · dùng từ Trúc Cơ (c=2) · hình `XXXX`* **[đã kiểm 0.3.3, chưa có trong wiki]**

**Tác dụng.** Chiêu «Đoạn Nhạc Trảm» (Công, uy 1,1, hồi 2 lượt, phí 12 linh lực). Nội tại: mỗi khi **bị đánh** thì tích đà (tối đa 4 tầng, mỗi tầng 12%), rồi xả ra thành sát thương hệ Vô sắc **[suy luận cách xả: theo trường `release`]**. Gợi ý trong game: «Dưới đầm vạn kiếm gãy, có một lưỡi không phải kiếm.»

**Nguồn và điều kiện.** Cùng sự kiện «Kiếm lành giữa đầm» ở Kiếm Trạch với Bất Chiết Kiếm (mục 14): phép thử Thần thức +65, đánh Vạn Kiếm Oán Hồn, thắng thì thử **7% riêng** cho món này (chỉ khi chưa có). Nó đứng chung chuỗi sự kiện nên mỗi lần sự kiện hiện bạn có hai lần thử độc lập.

**Cách đánh / lưu ý.** Giống Bất Chiết Kiếm. Là đao tích đà khi bị đánh nên hợp build chịu đòn (khí huyết dày, hộ thể).

### 21. Khai Thiên Kích (MỚI 0.3.3)
*phẩm Nghịch Thiên (p8) · Pháp khí (vũ khí trọng binh) · hệ Vô sắc · giá gốc 5.000 linh thạch · dùng từ Trúc Cơ (c=2) · hình `XXXX`* **[đã kiểm 0.3.3, chưa có trong wiki]**

**Tác dụng.** Chiêu «Khai Thiên Phách» (Công, uy 1,45, hồi 3 lượt, phí 16 linh lực; phá giáp 60% trong 2 lượt, ×0,15). Nội tại: mỗi **đầu lượt** tích đà (tối đa 4 tầng, mỗi tầng 12%), xả ra thành sát thương hệ Vô sắc **[suy luận cách xả]**. Gợi ý trong game: «Ngọn núi cụt đầu kia không phải do sét đánh.»

**Nguồn và điều kiện.** Cùng sự kiện «Kiếm gãy trên Tàn Phong» với Toái Thiên Kiếm (mục 12): đánh Thái Cổ Lôi Linh (Hóa Thần, Lôi), thắng thì thử **7% riêng** cho món này (chỉ khi chưa có), xác suất cố định.

**Cách đánh / lưu ý.** Giống Toái Thiên Kiếm: hệ Lôi không có khắc/bị khắc theo vòng ngũ hành. Phá giáp nên hợp đánh boss có hộ thể.


## 5. Nhóm B: 3 món sự kiện đặc biệt

### 17. Phong Thiên Ấn
*phẩm Nghịch Thiên (p8) · Công pháp · hệ Vô sắc · giá gốc 8.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Ấn quyết năm tổ sư dùng để khép Thiên Môn, khắc trên mái điện Trung Châu dưới đáy biển. Ấn xuống một lần, linh lực đối phương như cửa bị niêm, nhất thời không xoay nổi. Mã hiệu ứng: ctrl. Chiêu «Ngũ Tổ Phong Thiên» (Khống chế, uy 1,02, hồi 3 lượt, phí 12 linh lực, phạm vi đơn thể). Hình trên lưới kinh mạch: `XX / XX / X.`.

**Nguồn và điều kiện.**
- **Sự kiện «Đêm Triều Khư»** (`ev.bien_trieu_khu`). Địa điểm: (không gắn địa danh). Loại nơi: trên biển/ngẫu nhiên. Điều kiện cảnh giới: sự kiện trên biển, cần cảnh giới ≥ Hóa Thần. Hồi chiêu 120 năm. Lựa chọn: «Xuống mái điện trước khi nước về». Xác suất ghi trong dữ liệu: «relic» 7% (nhân đôi nếu bạn chưa có dị bảo nào), áp dụng sau khi thắng trận theo cùng cấu trúc các sự kiện khác **[chưa đọc riêng hiệu ứng của sự kiện này]**. Phải giao chiến với **Ngũ Tổ Tàn Trận**.

**Địch.**
- **Ngũ Tổ Tàn Trận** — Hóa Thần · hệ Kim/Lôi · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Cổ Chiến Trảm, Ngũ Hành Phong Ấn, Ngũ Lôi Chính Pháp, Liên Quân Trận. hệ nên mang để khắc địch (×1,3): Hỏa; hệ bị địch khắc (×0,7, nên tránh): Mộc.

**Cách đánh / lưu ý.** Sự kiện biển, cần Hóa Thần (**lựa chọn «Xuống mái điện…» cần Hóa Thần trở lên**, `canh_gioi >= 5` **[đã kiểm 0.3.3]**). Boss Ngũ Tổ Tàn Trận (Kim+Lôi): chiêu «Ngũ Hành Phong Ấn» **[suy luận]** có thể phong chiêu nên mang đồ kháng khống chế/tịnh hóa. Hệ khắc: Hỏa (khắc Kim). Boss Hóa Thần ĐVM.

### 18. Thái Hư Chu
*phẩm Nghịch Thiên (p8) · Phương tiện · hệ — · giá gốc 12.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Thuyền đầu rồng chở người chạy khỏi Trung Châu lúc đất chìm, rồi mắc lại giữa biển. Thân gỗ không mục, rẽ sóng như đi trên đất bằng, đứng mũi thuyền nhìn tới tận chân trời.

**Nguồn và điều kiện.**
- **Sự kiện «Thuyền đầu rồng»** (`ev.bien_thuyen_rong`). Địa điểm: (không gắn địa danh). Loại nơi: trên biển/ngẫu nhiên. Điều kiện cảnh giới: sự kiện trên biển, cần cảnh giới ≥ Nguyên Anh. Hồi chiêu — năm. Lựa chọn: «Phi sang, ép thuyền nhận chủ»; phép thử Thần thức ngưỡng +100. Chỉ khi phép thử **đạt hoàn toàn** mới thử nhận món: 7% («relic», nhân đôi nếu bạn chưa có dị bảo nào; đã kiểm 0.3.3). Không giao chiến (phép thử chỉ số). Lựa chọn cần Nguyên Anh trở lên.

**Cách đánh / lưu ý.** Sự kiện biển, cần Nguyên Anh trở lên (lựa chọn «Phi sang, ép thuyền nhận chủ» cần `canh_gioi >= 4`), phép thử **Thần thức ngưỡng +100** (cao nhất trong nhóm), không đánh; chỉ nhánh đạt hoàn toàn mới thử 7%. Tác dụng: phương tiện đi biển.

### 19. Thái Cổ Long Lân
*phẩm Nghịch Thiên (p8) · Pháp khí · hệ Thủy/Thổ · giá gốc 12.000 linh thạch · dùng từ Trúc Cơ (c=2)*

**Tác dụng.** Vảy rồng rụng từ thời Trung Châu còn nổi, Giao tộc thờ làm thánh vật suốt ba nghìn năm. Đeo sát người, da cứng như đá ngầm, máu dày như nước triều. Chỉ số khi gắn kinh mạch: Khí huyết +25%; Hộ thể +8%. Hình trên lưới kinh mạch: `AB`.

**Nguồn và điều kiện.**
- **Sự kiện «Vảy rồng Giao tộc»** (`ev.di_bao_han_giao_linh`). Địa điểm: (không gắn địa danh). Loại nơi: hoang dã, sơn thủy; tộc giao. Điều kiện cảnh giới: cần Hóa Thần trở lên. Hồi chiêu 120 năm. Lựa chọn: «Xin khiêu chiến Giao Hoàng». Xác suất ghi trong dữ liệu: «relic» 7% (nhân đôi nếu bạn chưa có dị bảo nào), áp dụng sau khi thắng trận theo cùng cấu trúc các sự kiện khác **[chưa đọc riêng hiệu ứng của sự kiện này]**. Phải giao chiến với **Giao Hoàng**.

**Địch.**
- **Giao Hoàng** — Hóa Thần · hệ Thủy/Băng · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Hàn Triều Phúc Hải, Long Tức Phúc Hải, Giao Long Ngâm, Cổ Lân Hộ Thể. hệ nên mang để khắc địch (×1,3): Thổ; hệ bị địch khắc (×0,7, nên tránh): Hỏa.

**Cách đánh / lưu ý.** Sự kiện đặc biệt, chỉ hiện ở nơi hoang dã/sơn thủy có tộc Giao, cần Hóa Thần. Lựa chọn khiêu chiến Giao Hoàng cần **danh vọng tộc Giao > −60**; thua Giao Hoàng sẽ đặt cờ `lost_to_giao_hoang` và **sự kiện không hiện lại trong kiếp đó** **[đã kiểm 0.3.3]**. Boss Giao Hoàng (Thủy+Băng): chiêu «Hàn Triều Phúc Hải», «Long Tức Phúc Hải», «Cổ Lân Hộ Thể» (hộ thể nên cần phá giáp). Hệ khắc Thủy là Thổ. Giao Hoàng có hàng rào hộ thể **[suy luận từ tên chiêu]**: mang đồ phá giáp/phá thuẫn. Khí huyết +25%, hộ thể +8% khi gắn (hình 2 ô AB). Boss Hóa Thần ĐVM.


## 6. Nhóm C: 13 món không có sự kiện riêng (2 món Triều Khư + 11 món chỉ rơi ngẫu nhiên)

### 6.1 Triều Khư (đại bí cảnh dưới đáy biển) và hai món `rieng_bi_canh`
Dữ liệu bí cảnh: Triều Khư là **đại bí cảnh** mở ở "thế cục" (`open: the_cuc`), nhãn cơ duyên + nguy hiểm, hạn 40 ngày (vùng nông) / 55 ngày (vùng sâu), có 4 tầng khu: Bờ, Rìa (c2), Giữa (c3), Lõi (c4, sâu). Luật bí cảnh: **Áp chế tu vi** (trận trong khu bị ép xuống một tiểu cảnh giới), **Âm khí rút máu** (mỗi ngày 30% thương thế nặng thêm một bậc), nước dâng từ ngày 32 (vùng nông) / 47 (vùng sâu) làm ngập khu; hết hạn chưa ra thì thương thế +2 và mỗi món 50% trôi mất, hoặc kẹt 20–60 năm.
- Lõi là **«Điện Thiên Môn tàn»** (`ev.tk_loi`), có hai boss để đánh: **Thủ Môn Hồn Khôi** và **Hải Thận Vương**. Cửa còn "ba khe chưa đủ ấn": mục tiêu bí cảnh là **Ba mảnh ấn**: Mảnh ấn Thời Lậu (Tháp Thời Lậu, đánh Thời Lậu Thủ Khôi hoặc ngồi tháp 5/10/20 năm), Mảnh ấn Giao canh (Mộ đạo Giao canh), Mảnh ấn Lầu chuông (Lầu chuông đổ).
- Hai món khớp bối cảnh này: **Phong Môn Kim Tỏa** (ổ khóa vàng Thủ Môn Hồn Khôi nắm trong tay) và **Trung Châu Thông Thiên Lục** (thận khí Hải Thận Vương dựng thành "cánh cửa trời"). Cả hai mang nhãn `rieng_bi_canh` và gợi ý của game nói đúng cảnh này.
- **Rơi chắc chắn từ hai boss lõi [đã kiểm 0.3.3].** Bảng rơi (`roi`) của hai boss chứa lệnh nhận món **không có phép thử xác suất**:
  - **Thủ Môn Hồn Khôi** (Nguyên Anh, Kim, đầu lĩnh): cho **Phong Môn Kim Tỏa** nếu chưa có món (`not_flag di_bao_xong_phong_mon_kim_toa`) **và** bạn đạt cảnh giới ≥ 3 (Kết Đan). Dưới mức đó món "chìm vào cát" («báu vật Trung Châu không nhận chủ kẻ tu vi còn thấp»). Còn rơi 1.150 linh thạch, tu vi 4 và đồ `roi_quy`. Hạ Khôi còn đặt hiệu ứng thế giới `thien_mon 0,5`.
  - **Hải Thận Vương** (Hóa Thần, Thủy, đầu lĩnh): cho **Trung Châu Thông Thiên Lục** nếu chưa có món. Còn rơi 2.200 linh thạch, tu vi 5,5, Thần Lâu Châu, Hỏa Long Trượng.
  - Lựa chọn đánh hai boss nằm ở cảnh lõi `ev.tk_loi`: «Đánh Thủ Môn Hồn Khôi» và «Đánh Hải Thận Vương». Bảng rơi **không đòi đủ ba mảnh ấn** (điều kiện mở/vào lõi thì chưa đọc lại, **[chưa xác minh]** có cần ấn để tới được lõi hay không).
- Hai **món** này mang nhãn `chi_khai_bao` nên **không nằm trong bể rơi ngẫu nhiên của đường C/D** (mục 1.3); Triều Khư là nguồn duy nhất. (Bản trước của file này ghi nhãn đó cho boss; đúng là trên món.)
- Thủ Môn Hồn Khôi: Nguyên Anh, Kim, khôi lỗi. Hải Thận Vương: Hóa Thần, Thủy, thủy thú; chiêu «Vạn Tướng Huyễn Thân», «Hải Vụ Mê Chu» (khả năng gây rối/mê **[suy luận]**), «Yêu Huyết Tái Sinh».
- Có thêm sự kiện **Đêm Triều Khư** trên biển (cho Phong Thiên Ấn) để ra vào vùng này.

### 6.2 Mười một món chỉ rơi ngẫu nhiên từ đường C/D (gợi ý "kẻ đứng đầu một cõi")
Vạn Độc Hồ Lô, Liệu Nguyên Hỏa Kinh, Hám Thiên Quyền Kinh, Ẩm Huyết Ma Bát, Vạn Tái Hàn Tinh, Bồ Đề Xá Lợi, Vạn Linh Cốt Địch, Cửu Cung Trận Đồ, Thiên Môn Lôi Lục, Nghịch Lân Thuẫn, Thiên Diễn Đan. Chỉ có thể lấy qua đường C và D, mô tả chi tiết ở cuối mục 6.3. Mỗi lần hạ một trong 8 boss chỉ có 1% đến 3% rơi **một món bất kỳ trong bể 32 món chưa có**, nên xác suất ra một món cụ thể trong 11 món này rất thấp; thực tế chúng là phần thưởng may rủi, không có đường lấy chủ động.

### 6.3 Tám boss của đường C
Mỗi lần **hạ** một con thì thử 2% × hệ số độ khó. Với sáu boss gắn sự kiện địa danh thì số lần gặp bị chặn bởi hồi chiêu 120 năm và thọ nguyên của bạn. Hai tán tu chỉ gặp được mỗi kiếp một lần qua sự kiện NPC (mục 1.3).



- **Hạt Hoàng Thủ Lăng** — Hóa Thần · hệ Thổ/Mộc · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Độc Vĩ Châm, Phong Lăng Độc Vực, Hoàng Sa Phong Bạo, Sa Giáp Hộ Thân. hệ nên mang để khắc địch (×1,3): Kim, Mộc; hệ bị địch khắc (×0,7, nên tránh): Thổ, Thủy. Gặp ở sự kiện: Cửa U Hồn Điện.
- **Ngũ Tổ Tàn Trận** — Hóa Thần · hệ Kim/Lôi · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Cổ Chiến Trảm, Ngũ Hành Phong Ấn, Ngũ Lôi Chính Pháp, Liên Quân Trận. hệ nên mang để khắc địch (×1,3): Hỏa; hệ bị địch khắc (×0,7, nên tránh): Mộc. Gặp ở sự kiện: Đêm Triều Khư.
- **Vạn Kiếm Oán Hồn** — Hóa Thần · hệ Kim/Băng · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Kiếm Khí Tung Hoành, Vạn Kiếm Quy Tông, Vạn Kiếm Táng Hồn, Oán Niệm Triền Thân. hệ nên mang để khắc địch (×1,3): Hỏa; hệ bị địch khắc (×0,7, nên tránh): Mộc. Gặp ở sự kiện: Kiếm lành giữa đầm.
- **Hổ Hoàng Tàn Hồn** — Hóa Thần · hệ Hỏa/Kim · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Bạch Hổ Liệt Sát, Minh Hỏa Phần Hồn, Hổ Khiếu Sơn Lâm, Thôn Hồn Bổ Thân. hệ nên mang để khắc địch (×1,3): Hỏa, Thủy; hệ bị địch khắc (×0,7, nên tránh): Kim, Mộc. Gặp ở sự kiện: Lửa đen Yêu Phong Mộ.
- **Giao Hoàng** — Hóa Thần · hệ Thủy/Băng · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Hàn Triều Phúc Hải, Long Tức Phúc Hải, Giao Long Ngâm, Cổ Lân Hộ Thể. hệ nên mang để khắc địch (×1,3): Thổ; hệ bị địch khắc (×0,7, nên tránh): Hỏa. Gặp ở sự kiện: Vảy rồng Giao tộc.
- **Đoạn Thiên Chiến Hồn** — Hóa Thần · hệ Kim/Lôi · loại yêu thú · nhãn thu_bao · thưởng thắng 4500 linh thạch · chiêu: Âm Sát Trảm, Chiến Kỳ Quyển Vân, Đoạn Thiên Nhất Kích, U Minh Trấn Hồn. hệ nên mang để khắc địch (×1,3): Hỏa; hệ bị địch khắc (×0,7, nên tránh): Mộc. Gặp ở sự kiện: Chiến kỳ trên Kiếm Đài.
- **Phụ Sơn Lão Nhân** — Hóa Thần · hệ Thổ · loại tu sĩ · nhãn tan_tu_hoa_than · thưởng thắng 3000 linh thạch · chiêu: Pháp Tướng Thiên Địa, Lĩnh Vực Giáng Lâm, Thần Thức Trấn Áp, Đoạt Bảo Chỉ. hệ nên mang để khắc địch (×1,3): Mộc; hệ bị địch khắc (×0,7, nên tránh): Thủy. Gặp ở sự kiện NPC «Lão gánh củi» (mục 1.3), mỗi kiếp một lần.
- **Quan Kỳ Chân Quân** — Hóa Thần · hệ Thủy · loại tu sĩ · nhãn tan_tu_hoa_than · thưởng thắng 3000 linh thạch · chiêu: Nhất Tuyến Thiên, Lĩnh Vực Giáng Lâm, Thần Thức Trấn Áp, Pháp Tướng Thiên Địa. hệ nên mang để khắc địch (×1,3): Thổ; hệ bị địch khắc (×0,7, nên tránh): Hỏa. Gặp ở sự kiện NPC «Người ngồi xem» (mục 1.3), mỗi kiếp một lần.

**Mô tả và chiêu của 13 món Nhóm C** (11 món Trung Châu + 2 món `rieng_bi_canh`):


- **Phong Môn Kim Tỏa** (*Pháp khí, hệ Kim, giá gốc 9.000*): Ổ khóa vàng trên cửa Điện Thiên Môn, năm tổ sư đúc để khóa lối lên trời. Khóa bật ra một tiếng, cả trận như cửa bị cài then, linh khí trên người đối thủ rơi vào tay người cầm khóa. Mã hiệu ứng: ctrl, aoe, st.steal, spirit. Chiêu «Kim Tỏa Phong Môn» (Khống chế, uy 0,6, hồi 3 lượt, phí 14 linh lực, phạm vi toàn trận; hiệu ứng: Đoạt linh (70%, 1 lượt)). Hình trên lưới kinh mạch: `X.X / XXX`. Lưu ý: Gợi ý của game: «Dưới đáy biển có một cánh cửa vẫn còn khóa, kẻ giữ cửa chưa từng rời bậc thềm.» Khớp với Thủ Môn Hồn Khôi canh Điện Thiên Môn tàn ở **Triều Khư** (xem mục 6.1, rơi chắc chắn khi hạ boss). Chiêu Đoạt linh toàn trận, uy 0,6, hồi 3.
- **Trung Châu Thông Thiên Lục** (*Công pháp, hệ Vô sắc, giá gốc 11.000*): Tâm pháp người Trung Châu chép lên lớp ngọc trai trong vỏ sò, giấu xuống biển trước khi đại lục chìm. Đọc tới cuối mới thấy người chép không dạy cách lên trời, chỉ ghi lại vì sao cửa trời phải khép. Chỉ số khi gắn kinh mạch: Tu luyện +45%; Đột phá +8%; Kháng tâm ma +6%. Hình trên lưới kinh mạch: `XXX / X.X / X..`. Lưu ý: Gợi ý của game: «Thận khí giữa đáy biển mấy nghìn năm vẫn dựng một hình, là cánh cửa trời.» Khớp với Hải Thận Vương ở lõi **Triều Khư** (xem mục 6.1, rơi chắc chắn khi hạ boss). Công pháp +45% tu luyện, +8% đột phá, +6% kháng tâm ma, gắn kinh mạch.
- **Vạn Độc Hồ Lô** (*Pháp khí, hệ Mộc, giá gốc 10.000*): Hồ lô của một độc sư Trung Châu, trong ruột nuôi trăm loài độc trùng sống sót qua ngày đất chìm. Mở nút, độc cũ trên người kẻ địch vỡ tung một lượt, rồi khí độc mới phủ lại cả hàng. Mã hiệu ứng: atk, aoe, st.detonate, st.poison. Chiêu «Bách Độc Tề Phát» (Công, uy 0,35, hồi 3 lượt, phí 13 linh lực, phạm vi toàn trận; hiệu ứng: Dẫn bạo (1 lượt, ×1), Độc (85%, 3 lượt, ×0.45)). Hình trên lưới kinh mạch: `X. / XX / .X`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Tác dụng: chiêu AOE độc, kích nổ độc cũ. Hợp build Độc (nhãn `doc`).
- **Liệu Nguyên Hỏa Kinh** (*Công pháp, hệ Hỏa, giá gốc 10.000*): Pháp quyết của hỏa tu Trung Châu, xưa thiêu cả đạo quân yêu thú dưới chân đài Đoạn Thiên. Lửa lan khắp hàng địch, đốt thủng hộ thuẫn; kẻ nào đang mang thương tích, lửa càng ăn sâu. Mã hiệu ứng: atk, aoe, st.burn, st.shieldBreak. Chiêu «Liệt Diễm Liệu Nguyên» (Công, uy 0,36, hồi 2 lượt, phí 13 linh lực, phạm vi toàn trận; hiệu ứng: Đốt (75%, 3 lượt, ×0.35), Phá thuẫn (60%, 2 lượt, ×0.4)). Hình trên lưới kinh mạch: `.X. / XXX / X..`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Công pháp hỏa AOE: đốt, phá thuẫn, ăn sâu hơn khi địch đang bị thương.
- **Hám Thiên Quyền Kinh** (*Công pháp, hệ Thổ, giá gốc 11.000*): Quyền phổ của một thể tu Trung Châu, người tay không đỡ Yêu Hoàng ba hiệp trong trận cuối. Khí huyết càng dày quyền càng nặng; một quyền đánh ra, giáp đối phương nứt toác, thân mình đứng như núi. Chỉ số khi gắn kinh mạch: Khí huyết +20%. Chiêu «Hám Thiên Nhất Quyền» (Công, uy 1,01, hồi 3 lượt, phí 13 linh lực, phạm vi đơn thể; hiệu ứng: Bất khuất (2 lượt, ×0.3), Phá giáp (75%, 3 lượt, ×0.15)). Hình trên lưới kinh mạch: `XX / XX`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Công pháp thể tu: uy 1,01 đơn thể, Bất khuất + Phá giáp, +20% khí huyết khi gắn.
- **Ẩm Huyết Ma Bát** (*Pháp khí, hệ Hỏa, giá gốc 10.000*): Bát sọ của một ma tu Trung Châu, uống máu tu sĩ mà sống qua ngày đất chìm. Cầm nó, máu mình cũng hao đi; vết thương nó mở không khép, thuốc không cầm nổi. Tà tu đốt ma niệm vào bát thì máu kẻ địch chảy ngược về chủ. Chỉ số khi gắn kinh mạch: Khí huyết -10%. Chiêu «Huyết Bát Thôn Sinh» (Công, uy 0,64, hồi 1 lượt, phí 13 linh lực, phạm vi đơn thể; hiệu ứng: Tuyệt hồi (75%, 3 lượt, ×0.3), Huyết (70%, 3 lượt, ×0.35)). Hình trên lưới kinh mạch: `XXX`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Pháp khí tà (nhãn `ma`): khí huyết −10% khi gắn, đổi lại Tuyệt hồi + Xuất huyết. **Cảnh báo ma khí:** đồ ma gắn kinh mạch tăng nguy cơ bị lộ ở tông chính đạo (xem `game-code-ma-dao.md`); chỉ nên gắn khi đi đường tà.
- **Vạn Tái Hàn Tinh** (*Pháp khí, hệ Băng, giá gốc 9.000*): Khối băng lấy từ đáy giếng sâu nhất Trung Châu, ba nghìn năm không tan dù đất đã chìm. Hàn khí tỏa ra không ngớt, kẻ đứng gần chậm tay dần rồi đông cứng tại chỗ. Mã hiệu ứng: atk, aoe, st.chill. Chiêu «Hàn Tinh Ngưng Sương» (Công, uy 0,69, hồi 0 lượt, phí 13 linh lực, phạm vi đơn thể; hiệu ứng: Hàn khí (85%, 3 lượt, ×0.15)). Hình trên lưới kinh mạch: `X / X`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Pháp khí băng: Hàn khí 85% làm chậm; hợp build khống chế.
- **Bồ Đề Xá Lợi** (*Pháp khí, hệ Kim, giá gốc 11.000*): Xá lợi của một cao tăng Trung Châu, người ngồi tụng kinh cho kẻ chết tới hơi thở cuối khi đất chìm. Kim quang tỏa ra che cả bên mình, gột độc, lửa, hàn khí trên người đồng đạo; ai đứng trong quang thì khó ngã. Mã hiệu ứng: guard, st.cleanse, st.endure. Chiêu «Xá Lợi Phổ Chiếu» (Thủ, uy 1,2, hồi 3 lượt, phí 12 linh lực, phạm vi cả phe; hiệu ứng: Tịnh hóa (1 lượt), Bất khuất (2 lượt, ×0.2)). Hình trên lưới kinh mạch: `.X. / XXX`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Pháp khí Kim hộ trợ: Tịnh hóa + Bất khuất cả phe, hợp đường Phật.
- **Vạn Linh Cốt Địch** (*Pháp khí, hệ Mộc, giá gốc 10.000*): Ống sáo xương của người chăn thú cho liên quân Trung Châu, thổi một tiếng thì muôn thú quanh núi kéo về. Con theo chủ nghe sáo thì vết thương liền dần, lao lên nhanh hơn một nhịp. Mã hiệu ứng: heal, st.regen, st.haste. Chiêu «Bách Linh Hô Ứng» (Hồi phục, uy 1, hồi 2 lượt, phí 10 linh lực, phạm vi cả phe; hiệu ứng: Hồi xuân (3 lượt, ×0.4), Ngự phong (1 lượt)). Hình trên lưới kinh mạch: `XXXX`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Hồi phục cả phe + tăng tốc, hợp build ngự thú / có đệ.
- **Cửu Cung Trận Đồ** (*Pháp khí, hệ Thổ, giá gốc 10.000*): Tấm lụa vẽ trận của trận sư Trung Châu, từng giăng quanh đài Đoạn Thiên giữ chân Yêu Hoàng. Trải ra, chín cung khóa cả hàng địch, giáp lỏng thuẫn tan, đòn nào đánh vào cũng ngấm sâu. Mã hiệu ứng: atk, aoe, st.sunder, st.shieldBreak. Chiêu «Cửu Cung Khốn Địa» (Công, uy 0,58, hồi 2 lượt, phí 13 linh lực, phạm vi toàn trận; hiệu ứng: Phá giáp (75%, 3 lượt, ×0.15), Phá thuẫn (75%, 2 lượt, ×0.5)). Hình trên lưới kinh mạch: `X.X / XXX`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Phá giáp + phá thuẫn toàn trận, hợp trận/phù.
- **Thiên Môn Lôi Lục** (*Công pháp, hệ Lôi, giá gốc 10.000*): Lôi pháp chép theo tiếng sấm đánh xuống Thiên Môn ngày cửa trời khép. Sét nhảy từ kẻ này sang kẻ khác, xé thuẫn, trói chân, để lại dấu sét chờ đòn sau nổ. Mã hiệu ứng: ctrl, aoe, st.shieldBreak, st.mark. Chiêu «Thiên Môn Liên Lôi» (Khống chế, uy 0,54, hồi 2 lượt, phí 13 linh lực, phạm vi đơn thể; hiệu ứng: Phá thuẫn (75%, 2 lượt, ×0.5), Ấn (75%, 3 lượt, ×0.3)). Hình trên lưới kinh mạch: `X.. / XX. / .XX`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Lôi pháp khống chế: phá thuẫn + Ấn, hợp build Lôi.
- **Nghịch Lân Thuẫn** (*Pháp khí, hệ Thủy, giá gốc 8.000*): Khiên đúc từ vảy ngược dưới cổ một con giao thời Trung Châu. Đòn đánh vào khiên dội lại thành nộ khí, hai lượt sau người cầm ra tay nặng hơn. Mã hiệu ứng: guard, st.empower. Chiêu «Nghịch Lân Hộ Thể» (Thủ, uy 1,25, hồi 3 lượt, phí 12 linh lực, phạm vi đơn thể; hiệu ứng: Cường (2 lượt, ×0.3)). Hình trên lưới kinh mạch: `XX / X.`. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Khiên thủy: thủ + cường hóa sau 2 lượt.
- **Thiên Diễn Đan** (*Đan dược, hệ —, giá gốc 9.000*): Hà Tiên Cô luyện cho người sắp qua Thiên Môn, chưa kịp phát thì cửa trời đã khép. Nuốt vào, ngộ tính và thần thức mở thêm một tầng, thọ thêm trăm năm. Dược kháng không cản, chỉ lòng hơi động. Công dụng khi dùng: Ngộ tính +6; Thần thức +6; Thọ nguyên +100 năm; Tâm ma +3. Mã hiệu ứng: cs.ngo_tinh, cs.than_thuc, u.tho. Lưu ý: Chỉ rơi ngẫu nhiên (đường C/D). Đan dùng một lần: ngộ tính +6, thần thức +6, thọ nguyên +100, tâm ma +3.

## 7. Đối chiếu mod V8 (tab Dị bảo)
- Từ V8 **8.6.0** tab Dị bảo có thêm khối **🎯 Cách lấy** cho từng món, đọc thẳng từ dữ liệu sự kiện của game (lựa chọn, điều kiện lựa chọn, phép thử với chỉ số hiện tại của nhân vật, trận đánh, tỉ lệ nhận món theo đúng luật ×2/không ×2, món rơi chắc ở Triều Khư) và mục cuối đúng nội dung (8 boss rơi ngẫu nhiên kèm nơi tìm, Vô Nhai Uyên, sự kiện không gắn địa danh). Mục ba sự kiện {bao} (Hộp ba khóa…) cũ ở cuối tab không cho dị bảo nên đã bỏ. Bản 8.5.0 trở về trước chỉ liệt kê nơi có sự kiện nguồn (hàm game `isRelicSource`, `relicTakenFlag`), ghi "Rơi từ boss / ngẫu nhiên" cho cả hai món Triều Khư và chép chữ "30 món".
- Nút **Đi lấy dị bảo** của V8 (mặc định Tắt, thử nghiệm) chỉ đi tới nơi đang mở/chờ sẵn/đủ 300 năm, và bỏ qua lần này nếu ghé mà sự kiện chưa hiện. Nó **không** đánh hộ và **không** đi các sự kiện biển/Giao tộc/Triều Khư.
- Gợi ý dùng: bật tab, ghé hết nơi ⚪ càng sớm càng tốt để mốc 300 năm bắt đầu chạy.

## 8. Những điểm còn chưa kiểm
Đã giải quyết ở 0.3.3: số phiên bản (0.3.3), chỗ áp dụng 7%/3% (mục 1.2), Triều Khư rơi chắc chắn (6.1), công thức phép thử (1.2), ba sự kiện ngẫu nhiên không cho dị bảo (1.4), chỗ gặp hai tán tu (1.3). Còn lại:
1. Cảnh `lo_mat` của Phụ Sơn Lão Nhân có đúng là trận đánh với họ không, và lựa chọn của «Người ngồi xem».
2. Cách NPC Phụ Sơn Lão Nhân và Quan Kỳ Chân Quân xuất hiện trong thế giới (điều kiện `requires.npc`).
3. Có cần điều kiện gì để vào được lõi Triều Khư (ba mảnh ấn là mục tiêu của bí cảnh, nhưng bảng rơi hai boss lõi không đòi).
4. Hiệu ứng thật của Đêm Triều Khư và Vảy rồng Giao tộc (chỉ đọc điều kiện lựa chọn).
5. Ý nghĩa chính xác của nội tại mới: `keepSword` (Bất Chiết), `triggerMark kiem_manh` (Toái Thiên), `momentum` (Đoạn Nhạc, Khai Thiên Kích).
6. Khí huyết và sát thương thật của các boss ở cảnh giới và độ khó của Huy (mới chỉ có hệ số), và hệ số `mult` tầng Vô Nhai Uyên ở 0.3.3.

## 9. Nguồn
- Dữ liệu game đang chạy 0.3.3, đọc ngày 2026-12-16 từ tab game: `window.tuTien.content` (`items`, `encounters`, `enemies`), module `core` (`progress/relics` `pickDiBao`, `balance/encounter`, `balance/tower`, kiểm tra chỉ số), `gameVersion`.
- `/mnt/project-files/wiki-data/json/` (wiki 0.3.2, 2026-12-08): `relic.json`, `items.json`, `en.json`, `ev.json`, `bc.json`, `vnu.json`, `cb.json` (khắc hệ, uy áp, hạng địch), `diff.json` (hệ số độ khó `relic`), `realms.json`, `grow.json`. Các chỗ wiki khác 0.3.3: Bất Chiết Kiếm uy 1,46 → 1,2, Toái Thiên Kiếm uy 1,57 → 1,2; wiki thiếu 2 món mới và hai sự kiện NPC.
- Mã engine game 0.3.2 (`index-3GImXjLC.js`): `relic_drop` (`roi_di_bao`, `relic_chance`, `FIRST_RELIC_MULT = 2`), `RELIC_WAIT_GUARANTEE = 300`, `RELIC_WAIT_YEARS = 25`, `RELIC_WILD_CHANCE = 0,015`, hàm Vô Nhai Uyên.
- Mod V8 `tools/htt_v8/goc/meo-4.13.0.js` (`buildRelics`, `relicPlace`).
