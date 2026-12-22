# V8: trạng thái Kinh mạch

Tài liệu này mô tả ai được phép đổi lưới, khi nào một kết quả đã tính hết hạn, và chỗ lưu của từng loại dữ liệu. Mã nằm ở `tools/htt_v8/them/30-kinh-mach.js`, `31-km-da-luu.js` và `31-km-view.js`.

## Ba thứ dễ nhầm

| Tên trong mod | Là gì | Có đổi lưới không |
|---|---|---|
| Build mẫu | Danh sách món tham khảo theo phái và cảnh giới, lấy từ repo | Không. Chỉ đổi lưới khi chọn Theo build mẫu rồi bấm Áp dụng |
| Build mục tiêu | Danh sách món cần kiếm mà mod lập cho riêng nhân vật, lưu theo từng bộ | Không. Tự xếp có thể ghim món của nó khi bật "bám build mục tiêu" |
| Tự xếp | Xếp các món đang có vào lưới | Có |

Tự xếp có hai chế độ do người chơi chọn:

- **Tốt nhất từ đồ đang có**: so mọi cách xếp theo mục tiêu đã chọn.
- **Theo build mẫu**: chỉ xếp món của mẫu đang có. Món thiếu hoặc không đặt vừa được ghi tên. Mod không chuyển sang chế độ kia và không lấp ô trống bằng món ngoài mẫu.

## Luồng xem trước và áp dụng

```mermaid
stateDiagram-v2
  [*] --> Nghi
  Nghi --> DangTinh: bấm Tính / Xếp theo mẫu
  DangTinh --> XemTruoc: tính xong, dấu không đổi
  DangTinh --> HetHan: dấu đổi trong lúc tính
  XemTruoc --> Nghi: Bỏ / Hủy (save không đổi)
  XemTruoc --> HetHan: dấu đổi trước khi bấm Áp dụng
  HetHan --> Nghi: vẽ lại và báo, không đụng lưới
  XemTruoc --> GiuTay: Áp dụng thành công
  XemTruoc --> Nghi: game từ chối, trả lưới như cũ
  GiuTay --> GiuTay: Hoàn tác thành công
  GiuTay --> TuXep: có món mới / lên cảnh giới / đổi tùy chọn / Cho tự xếp chạy lại
  Nghi --> TuXep: bật tự xếp và danh sách món đã đổi
  TuXep --> Nghi: áp cách tốt hơn, ghi Hoàn tác
```

**Dấu xem trước** (`kmDauXem`) gồm: kiếp, bộ, món đang có, cảnh giới, tùy chọn xếp, vị trí từng mảnh, trạng thái ô, hướng tu, bản mệnh và khóa do người chơi đặt. Đổi một trong số đó thì phương án đã tính không áp được nữa. Khóa do mod tự đặt và độ thuần thục tăng theo thời gian không nằm trong dấu.

**Mod tự đồng bộ** vẽ lại mục khi game đổi dữ liệu. Bản xem trước của cả hai chế độ được giữ qua lần vẽ lại (`KM_GIU` cho Tốt nhất, `MAU_GIU` cho Theo build mẫu) nếu dấu còn khớp. Dấu đã khác thì nút Áp dụng biến mất và mod báo cần tính lại.

## Quyền ưu tiên

1. Người chơi áp tay hoặc hoàn tác luôn thắng tự xếp. Mod ghi mốc "giữ tay" cho đúng bộ đó và mốc này còn sau F5.
2. Tự xếp chỉ chạy lại khi có món kinh mạch mới, lên cảnh giới, đổi tùy chọn xếp, hoặc bấm "Cho tự xếp chạy lại". Dời món trong màn hình của game không làm tự xếp chạy.
3. Tự lập build chạy ngầm bỏ kết quả nếu trong lúc tính đã đổi bộ, đổi kiếp, xóa hoặc thay build.

## Hướng tu: một lựa chọn cho mỗi bộ

Hướng tu (một trong 26 phái của game, một combo, hoặc Tự nhận) chỉ chọn ở **Build mẫu**. Tự xếp, Build mục tiêu, Theo build mẫu, Lộ trình, gợi ý hướng tu và đề xuất bán đều đọc cùng một hàm `huyHuongBo(ctx, bộ)` trong `them/29-huong-bo.js`. Ô "Đường tu" riêng ở Tự xếp đã bỏ; chỗ đó giờ là một dòng chỉ đọc kèm nút **Đổi hướng**.

| Chọn | Hướng dùng để chấm điểm |
|---|---|
| Một phái | Đúng phái đó, dù đang ở tông khác |
| Một combo của phái | Phái của combo, món lõi được cộng thêm |
| Một combo chung | Món lõi của combo đứng trước, món còn lại theo hướng Tự nhận |
| Tự nhận | Phái của tông. Tà tu ở tông không theo tà đạo thì theo phái tà chiếm nhiều ô nhất. Không xác định được thì chấm điểm chung và nói rõ |

Game 0.3.4 không còn cho biết phái của người chơi (`styleOf` chỉ trả "ma" cho mọi tà tu, "tan_tu" cho người chính đạo), nên mod không dùng hàm đó để suy hướng nữa.

Khi hướng của một bộ đổi, do người chơi chọn hoặc do Tự nhận đổi theo tông:

1. Bản xem trước của bộ đó hết hạn.
2. Build mục tiêu của hướng cũ được cất vào `kmBuildCat` và lấy ra lại nếu quay về đúng hướng cũ.
3. Tự xếp và tự lập build đứng yên. Không món nào bị đổi cho tới khi người chơi bấm Tự xếp, có món mới, hoặc lên cảnh giới.
4. Bộ khác, save khác và kiếp khác không đổi.

Cấu hình cũ có Đường tu riêng (`kmDuong`, `kmBoHuong[i].duong`) được dời một lần: bộ đã chọn ở Build mẫu giữ lựa chọn đó, bộ chưa chọn nhận Đường tu cũ.

## Khóa món

| Khóa | Tốt nhất từ đồ đang có | Theo build mẫu |
|---|---|---|
| Người chơi tự khóa trong game | Được phép thay. Khóa của game chỉ chặn bán và nộp | Giữ nguyên tại chỗ |
| Mod tự khóa (món trong bộ, build) | Được phép thay | Được phép thay |
| Món bắt buộc của hướng tu | Nhóm đang Thông không bị mất | Giữ nguyên tại chỗ |

## Hoàn tác

Mỗi bộ giữ một bản ghi cho lần áp gần nhất ở bộ đó, kèm kiếp và lưới ngay sau khi áp. Nút Hoàn tác chỉ hiện khi cả ba còn khớp; tự xếp ở Bộ 2 không làm mất hoàn tác của Bộ 1. Nếu game đang bận, lần bấm không có tác dụng và bản ghi vẫn còn. Bản ghi của phiên bản cũ không có dấu bộ nên không dùng.

## So sánh hai cách xếp

So theo thứ tự: số nhóm bắt buộc đang Thông, rồi điểm theo mục tiêu. Hai điểm lệch nhau dưới một phần tỉ được coi là bằng nhau để sai số làm tròn không làm mod xếp đi xếp lại. Vì vậy 1000 lên 1001 được nhận khi các điều kiện khác ngang nhau.

## Máy chậm hoặc túi nhiều món

Mỗi lần tính có giới hạn thời gian. Hết giờ mà chưa thử hết món thì tự xếp không kết luận là không còn cách hơn: lần kiểm sau tính lâu gấp đôi, tối đa ba lần, rồi mới đứng yên tới khi có món mới. Theo build mẫu và nút Tốt nhất không tính lúc nhường cho game vẽ vào giới hạn này quá nửa thời gian.

## Số Trước → Sau

- **Đang dùng**: lưới hiện tại, tính bằng hàm game với độ thuần thục thật.
- **Vừa gắn**: số thật ngay sau khi áp. Món mới gắn chưa thuần thục nên thường thấp.
- **Đủ lực**: số giả định khi mọi món đã thuần thục. Cột này chỉ hiện khi khác cột Vừa gắn.

## Chỗ lưu

Tất cả nằm trong cấu hình của mod ở localStorage, không ghi vào save.

| Khóa | Nội dung |
|---|---|
| `kmBuild`, `kmBuildBo[i]` | Build mục tiêu của bộ đang dùng và bản cất theo từng bộ |
| `kmBuildXoa` | Bộ và kiếp mà người chơi đã xóa build, để tự lập không tạo lại ngay |
| `kmMoc` | Theo kiếp và bộ: món đã xếp (`k`), món đã lập build (`bk`), mốc giữ tay (`tay`) |
| `kmMauBo` | Hướng tu từng bộ: `auto`, `phai:<phái>` hoặc `combo:<mã>`; `chung` khi mọi bộ dùng chung. `kmMauLuu` cất theo kiếp |
| `kmBuildCat` | Build mục tiêu của hướng vừa rời đi, theo từng bộ |
| `kmHoanTac` | Theo từng bộ: lưới trước lần áp gần nhất và dấu kiếp, bộ, lưới sau khi áp |

## Test

- `node --test tests/v8-km-state.test.cjs`: quy tắc ở trên, không cần game.
- `node --test tests/v8-km-state-live.cjs`: các luồng trên game web thật với nhân vật dùng một lần. `V8_TEST_ZIP` chọn ZIP, `V8_TEST_JOBS` chọn số ca chạy song song.
- `node --test tests/v8-huong-tu-live.cjs`: hướng tu của đủ 26 phái, combo, Tự nhận, đổi bộ, F5, save và kiếp khác trên game web thật.
