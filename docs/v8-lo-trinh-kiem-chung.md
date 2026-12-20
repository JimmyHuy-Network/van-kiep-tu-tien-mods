# Đối chiếu lộ trình V8 trên game 0.3.4

Danh mục công khai của [game](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/) tại lần kiểm tra dùng [content-D-M2sksM.json](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/assets/content-D-M2sksM.json), SHA-256 `6bc4bdf10390de04f419c1513f60fbb313cdaad4a2ef9de22d09abb793fcce0f`. Tên tệp có thể đổi sau khi triển khai. Khi chạy lại, lấy danh mục từ chính trang đang kiểm tra.

## Phạm vi của danh mục

Có 26 phái trong `/content/meta/schools.yaml`. Bảng dưới nhóm theo điều kiện cần đối chiếu. Việc có tên phái trong danh mục chỉ xác nhận cách phân loại. Chỉ các phép thử ghi rõ kết quả bên dưới đã được chạy trong lần đối chiếu này.

| Phái | Khóa sau tiền tố `school.` | Điều cần kiểm tra trước khi đánh giá |
|---|---|---|
| Kiếm, Thể | `kiem`, `the` | Loại vũ khí, nguồn uy và ý cảnh áp dụng cho từng chiêu |
| Phật, Nhạc, Đan, Khí | `phat`, `am`, `dan`, `khi` | Đọc từng hiệu ứng, mục tiêu, vật phẩm tiêu hao và thời gian hồi |
| Phù, Trận | `phu`, `tran` | Phù có thể dùng, trận bàn, khóa linh lực và trận nhãn |
| Ngự thú, Khôi lỗi, Thi, Quỷ | `ngu_thu`, `khoi_loi`, `thi`, `quy` | Tâm pháp thông đúng loại, ngự lực, đội hình thật |
| Ma, Hợp hoan, Huyết | `ma`, `hop_hoan`, `ma_huyet` | Phân biệt ma niệm với huyết nguyên, kiểm chiêu nạp và chiêu tiêu |
| Độc, Thích khách | `doc`, `am_sat` | Đối chiếu trạng thái địch, điều kiện kích hoạt và thứ tự ra tay |
| Nho | `nho` | Giới ngôn, chính khí và việc đối thủ có phạm luật |
| Hỏa, Lôi, Băng, Kim, Mộc, Thổ, Phong, Ám | `hoa_phap`, `loi_phap`, `bang_phap`, `kim_phap`, `moc_phap`, `tho_phap`, `phong_phap`, `am_phap` | Kiểm hệ của từng chiêu, hiệu ứng dị hỏa và mục tiêu thực tế |

Mảnh có hình trong danh mục mang một hoặc nhiều hệ trong tập `kim, moc, thuy, hoa, tho, loi, bang, phong, am, vo_sac`. Thủy và Vô sắc có mặt dù không có phái riêng tương ứng. Phân biệt Nhạc tu (`school.am`) với hệ Ám (`he: ["am"]`). Ngự trùng (`trung`) và linh thú (`linh_thu`) là loại đồng hành.

## Điều kiện chiến đấu

- **Ma và Hợp hoan.** Trên lưới thử, hàm `character/kinh_mach.tinhKinhMach` trả về Hồi Mâu Nhất Tiếu với `evil=hop_hoan`, `nap=3`, phí 1, hồi 1, `controlChance=0.7`. Danh mục có Băng Cơ Ngọc Cốt với `dot=10` và Phượng Cầu Hoàng Quyết với `dot=15`. Đây là tham số của chiêu. Để biết có dùng được ở lượt hiện tại phải xét `combat/demonBattle.demonBlock`, `previewDemonSkill`, ngưỡng khống ma và tài nguyên thực. Chưa đo xác suất khống chế sau kháng hay khả năng duy trì chuỗi chiêu.
- **Đồng hành.** `familiar/slots.openKinds` dựa vào tâm pháp đã thông. `petSlot` dành cho linh thú và được xét trước các mã trong `familiarSlots`. Cả hai cùng dùng ngân sách ngự lực và giới hạn mặc định năm vị trí. Kiểm `fieldFamiliars` để phân biệt ra sân và dự bị. Hồn nhập thi hợp lệ vẫn tốn ngự lực. `combat/familiar.noFamiliarFight` chặn khi yêu cầu trận có `batBuoc`.
- **Bản mệnh, ý cảnh và bộ.** Khi đối chiếu hai lưới cần giữ nguyên bản mệnh, văn đang hoạt động, ý cảnh và mốc bộ. Đối chiếu lần lượt `character/natalOutput.activeRunes`, `progress/intent.activeIntent`, `character/itemSet.activeSets`. Không cộng lại phần đã nằm trong chỉ số game trả về. Chưa đo riêng mức tăng từ từng cơ chế.
- **Khắc chế.** Quan hệ hệ giữa ô và mảnh, độ hợp dị hỏa với nhân vật và hiệu ứng lên địch là ba phép kiểm riêng. Không suy mức sát thương cuối từ màu ô hoặc tên phái. Ví dụ, một trận nhãn phòng hộ còn sống có thể đỡ đòn đơn nhắm người bày.

### Đối chứng bằng hàm chiến đấu

Chạy `node --test tests/v8-build-combat-live.cjs` trong môi trường có Playwright, Chromium và HTTPS hợp lệ. Lần chạy với ZIP 8.12.6 dùng các đơn vị thử có 1.000 khí huyết và 100 linh lực. Bài thử gọi trực tiếp hàm gốc, chưa đo tỉ lệ thắng của từng phái.

| Ca thử | Kết quả quan sát |
|---|---|
| Thái Thượng Phù Kinh và Phong Quan Phù | Uy 100,27 lên 115,31, phí 5,5 xuống 3,9 |
| Trận phòng hộ Vạn Nhạc | Chuyển đòn đơn sang trận nhãn, khóa 10 linh lực, giới hạn 3 trận |
| Nho | 3 ô giới ngôn, luật cấm hồi phục áp lên phe địch, bên tà không đặt được luật đáp trả |
| Huyết | Đưa 500 máu hút tràn vào hàm chuyển đổi, huyết nguyên dừng ở 400 |

### Dị hỏa và hệ chiêu

Thử trực tiếp `core/character/fire.activeFire` và `buffSkillWithFire` trên nhân vật thử Thiên linh căn Hỏa, Kiếm cốt, có một dị hỏa đã luyện hóa bậc 1 trong túi. Chiêu công có uy gốc 100. Các số sau là uy trước khi gây sát thương.

| Dị hỏa | Thuần Hỏa | Thuần Ám | Hỏa và Ám | Vô sắc |
|---|---:|---:|---:|---:|
| Huyền Âm Hắc Hỏa | 100 | 106 | 106 | 103,6 |
| Địa Tâm Hỏa | 109,2 | 100 | 109,2 | 105,52 |
| Tam Muội Chân Hỏa | 113,8 | 100 | 113,8 | 108,28 |
| Thái Dương Chân Hỏa | 117,25 | 100 | 117,25 | 110,35 |
| Niết Bàn Phượng Hỏa | 117,25 | 100 | 117,25 | 110,35 |

Huyền Âm Hắc Hỏa mang hệ Ám. Hai chiêu có Ám nhận thêm 7,5 điểm phần trăm xuyên trong phép thử. Vô sắc nhận 60% phần tăng uy và không nhận xuyên. Hệ số đổi theo linh căn, thể chất và bậc dị hỏa.

Nguồn công khai của `item.huyen_am_hac_hoa` gồm sự kiện Khe núi hút gió tại sơn mạch hoặc rừng rậm hoang dã, cảnh giới 3–4, tối đa một lần mỗi kiếp. Có thể thắng Họa Bì Quỷ tinh anh hoặc thử thần thức với trần 60% và bước tranh cơ duyên. Nhiếp Hồn Trưởng Lão cũng có món này trong danh sách rơi quý. Trường `uu_tien=0.5` không xác nhận xác suất rơi 50%. Danh mục không xác nhận sự kiện đang hiện trên bản đồ hay tồn kho ở một tiệm cụ thể.

## Gợi ý được đưa vào Lộ trình

| Nhóm | Bước hiện trong mod | Điều kiện và phạm vi nguồn |
| --- | --- | --- |
| Kết khế, Ngự trùng, Linh thú | Gắn một tâm pháp đúng loại vào ô đã thông, rồi kiểm tra vị trí và ngự lực. Linh thú kiểm ô riêng. | Ngự thú có ca đối chứng vào trận. Ngự trùng, Khôi lỗi, Thi và Quỷ đối chiếu chung cơ chế ô, chưa chạy từng trận. Các lựa chọn món và nguồn nằm trong Build. |
| Phù, Trận, Nho, Huyết | Đặt ấn rồi kích bằng phù công, dựng trận đúng yêu cầu của chiêu, kiểm chính khí và luật, hoặc kiểm tài nguyên Huyết theo chiêu. | Đã kiểm các hàm hiệu ứng mô tả ở trên. Không suy thời lượng vòng chơi khi đánh trận đầy đủ. |
| Ma, Hợp hoan | Đọc chiêu đang hiệu lực và chặn ma niệm của game. Gợi ý chọn cặp nạp/đốt khi bộ thật sự dùng cơ chế đó. | Hồi Mâu Nhất Tiếu là ví dụ có nạp. Chưa đo hiệu quả chuỗi khống chế. Phần nguồn món tiếp tục ở màn Build. |
| Các hướng đánh trực tiếp | Xếp chiêu chủ lực Thông, rồi kiểm linh lực và khả năng thi triển. | Không áp một món hoặc ngưỡng riêng cho cả nhóm. Hướng có trong catalog mà V2 thiếu mẫu vẫn xem được hướng dẫn. |
| Dị hỏa | Nếu API đọc được chiêu và trạng thái luyện hóa, so theo hệ của chiêu công hoặc khống chế có uy cao. | Dùng catalog để mở tham khảo nguồn. Khe núi hút gió và bảng rơi quý của Nhiếp Hồn Trưởng Lão là cơ hội lấy, không phải hàng đang bán. |
| Bản mệnh, Ý cảnh, bộ | Báo bản mệnh đang hỏng, hiệu ứng Ý cảnh đang áp dụng, hoặc số món Thông còn thiếu để tới mốc bộ kế tiếp. | Chỉ hiện khi hàm game trả dữ liệu liên quan ở nhân vật hiện tại. Chưa kiểm riêng từng nhánh nâng văn, từng ngưỡng mở Ý cảnh hoặc đủ 48 combo trong UI. |
| Khắc chế | Đối chiếu theo trận và mục tiêu. | Chưa có gợi ý khắc chế cụ thể trên Lộ trình khi chưa biết đối thủ. |

`tests/v8-build-combat-live.cjs` kiểm rằng mọi phái trong catalog game xuất hiện trong bộ chọn, kiểm Dị hỏa bằng các chiêu mẫu, rồi mở đúng Lộ trình để kiểm nguồn Huyền Âm Hắc Hỏa. `tests/v8-build-path-live.cjs` kiểm Lộ trình Ngự thú, lối đánh Kiếm, đường dẫn từ Build và bố cục Chromium 390 × 844.
