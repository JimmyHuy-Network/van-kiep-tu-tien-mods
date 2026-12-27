# Hộ Đạo Build 0.1.0

Trong **Mods → Cài từ tệp**, chọn `Ho-Dao-Build-0.1.0.zip`, bật mod rồi tải lại game. Bấm **Hộ Đạo Build** ở cạnh phải để mở bảng. Chỉ số trước và sau nằm đầu bảng. Hai gói thử nhắm game 0.3.5j. Gói V8 tích hợp giữ số bản 8.12.12. Chọn bộ và hướng trước khi lập Build mục tiêu hoặc tính phương án xếp. Có thể xem trước, áp dụng, hủy và hoàn tác trong từng bộ.

Mod chạy độc lập. Nếu bật cùng V8 có hỗ trợ điều phối, Hộ Đạo Build quản lý Build và V8 vẫn chạy các phần khác. Mục Kinh mạch trong V8 chuyển sang bảng Hộ Đạo Build. Tắt Hộ Đạo Build rồi tải lại game để sử dụng lại Kinh mạch của V8. Hai bản lưu lựa chọn và lịch sử hoàn tác riêng. Hộ Đạo Build lưu danh sách canh và dấu xóa Build mục tiêu của mỗi bộ trong kiếp đang chơi. Hộ Đạo Build nhận biết bản V8 cũ đã nạp và yêu cầu cập nhật V8 hoặc tắt V8 trước khi sử dụng cùng. Khi chuyển mod, các khóa đã lưu trong game tiếp tục được coi là khóa có sẵn. Mod chỉ tự tháo các khóa do chính nó ghi nhận trong kiếp đó.

Độc lập mặc định tắt Tự xếp, tự lập lại Build và tự khóa. Mở bảng chỉ đọc trạng thái game và có thể lưu tùy chọn riêng của mod. **Tự Săn món này** chỉ bắt đầu từ nút của nguồn món có mục tiêu hợp lệ. Mỗi lượt tự động thuộc một mod. Nguồn mua hiện giá đã thấy, giá tính từ dữ liệu game hoặc giá ước tính tùy nguồn. Mục canh đồ bổ sung nguồn và sự kiện đã biết cho các món đã chọn.

## Mã nguồn và dữ liệu

| Phần | Nguồn dùng chung |
|---|---|
| Mẫu V2, nguồn và giá thật, mô phỏng kệ, bảo khố, đấu giá | `data/build-mauV2.json`, `30-kinh-mach.js`, API `encounter/shop`, `encounter/auction`, `progress/tong_mon` |
| Build mục tiêu, món có/thiếu, món nên kiếm, theo mẫu trực tiếp | `30-kinh-mach.js`, `30-mon-nen-kiem.js`, `31-km-da-luu.js` |
| Giải theo mục tiêu chiến đấu, bế quan, đột phá, xem trước, áp dụng và hoàn tác | `30-kinh-mach.js`, `31-km-view.js`, API `character/kinh_mach` và `character/meridianLoadout` |
| Bộ kinh mạch, khóa, món cần giữ khi bán, nộp hoặc ném | `30-kinh-mach.js`, `31-km-view.js`, `32-tui-huy.js`, `shared/build-ownership.js` |
| 26 hướng, điều kiện theo bộ, Ngự thú, phù/lệnh, buff, Huyết tu, ma niệm và liễm tức | Các mô-đun `29-*.js`, API hướng tu, thiết lập trận và nội tại chiến đấu của game |
| Tìm và canh, săn đúng món, đánh giá rủi ro | `15-tu-san-moi.js`, hàm nguồn và vòng săn của lõi V8, API `content/itemSources` và API săn của game |

`tools/ho_dao_build/dung.cjs` lấy cây phụ thuộc từ mã V8 đã dựng, chỉ xuất các khai báo mà các tính năng Build gọi tới. Điểm khởi động, lịch cập nhật, cấu hình và bảng ngoài nằm trong `tools/ho_dao_build/main.js`. Build không cần nạp JavaScript của V8 trong trình duyệt. Tích hợp giữa hai gói dùng `shared/build-ownership.js` để điều phối theo lần tải game.

## Dựng và kiểm tra

```sh
npm ci --ignore-scripts
npm run build:standalone
python tools/phat_hanh.py --mod ho_dao_build --mod ho_tro_tan_thu_tm_v8
npm run check:v8
npm run check:standalone
npm test
npm run test:build:live
```

Playwright cài hai ZIP qua Mods trong một ngữ cảnh trình duyệt mới và dùng nhân vật kiểm thử. Có thể đặt `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` khi dùng Chromium có sẵn. Trong Cloud dùng `BUILD_TEST_USE_HTTPS_PROXY=1` nếu trình duyệt cần chuyển các yêu cầu qua proxy được cấu hình. Kích thước màn hình mobile là giả lập.

## Tương thích các PR đang mở

Mốc `main` là `7c72930d2816de9ef67bb5c79c9490967ffd9026`, có #101 và #102. Sau khi #98 được nhập riêng, đối chiếu các chẩn đoán đột phá mới và quyết định phần nào thuộc bảng Build. Sau #99, dựng lại cả hai gói từ cùng dữ liệu mẫu rồi chạy các ca Ngự thú và Huyết tu. Sau #103, đối chiếu thứ tự hiển thị preview và thao tác mobile rồi chạy lại bộ kiểm thử qua Mods. #104 cập nhật Kho Dị Bảo trên nhánh riêng.

## Gói kiểm thử

| Gói | SHA-256 |
|---|---|
| `dist/ho_dao_build.zip` | `ad6339f6b5e0f7d3f02693850d0004d9d9adb0fbea3cb015a88c269a7db82028` |
| `dist/ho_tro_tan_thu_tm_v8.zip` | `8f9ce7be831f4fc78bc520da6cdec3647183206465a07673357576dd8574a4c9` |

[Coordinator checks](https://github.com/JimmyHuy-Network/van-kiep-tu-tien-mods/actions/workflows/coordinator-checks.yml?query=branch%3Afeat%2Fho-dao-build) chạy khi có pull request vào `main`. Kết quả cục bộ gồm 78 ca trong bộ kiểm thử và ca khởi động độc lập qua `ready`. Hai lệnh kiểm bản dựng, nội dung ZIP và checksum đều đạt.

### Kết quả live đã xác nhận

- Game 0.3.5j, Chromium 390 × 844. Hộ Đạo Build chạy riêng qua Mods, vào kiếp thử, xem nguồn và giá fixture, lập lại mục tiêu, canh món, xem trước / hủy / áp / hoàn tác, đổi bộ và hướng, thử tự xếp và quyền tự khóa. Ca đạt với SHA Build trong bảng.
- Game 0.3.5k, Chromium desktop. Cài Build trước rồi V8 với cặp ZIP trong bảng. Ca đã qua chuyển quyền, tải lại, tắt Build để kiểm Kinh mạch và Tự xếp của V8 chạy riêng, rồi bật Build lại. Không ghi nhận `pageerror` hoặc lỗi khóa trong ca này.
- Game 0.3.5k, Chromium desktop. Cài V8 trước rồi Build. Ca đã xác nhận mục tiêu và món canh A/B khác nhau, món thuộc Build được giữ khi V8 lọc dọn, bán, nộp và ném đồ, xóa mục tiêu rồi đổi bộ, một lần Áp dụng với một lượt đặt mảnh và hoàn tác. Lượt đầu xác nhận các thao tác đó rồi hết thời gian. Lượt tập trung `BUILD_TEST_FOCUS_PERSISTENCE=1` đã qua F5, tắt rồi bật lại V8 trong Mods. Sau mỗi lần, món canh vẫn hiện và Build mục tiêu đã xóa vẫn vắng mặt. Lượt tập trung không ghi nhận `pageerror` hoặc lỗi khóa.

### Tự săn món và xác nhận checkpoint

Game 0.3.5l, Chromium headless, kiếp tổng hợp qua Mods. Dùng hai ZIP trong bảng và Tự Lưu Save 0.2.5 với SHA-256 `cff50cccf848f719ebdd5dec4522f33745bb8a502831251c9245ffd607facefd`.

- Bấm Tự Săn món này một lần cho Hồ Bì. Game nhận đúng một lệnh săn mục tiêu hợp lệ. Build giữ quyền trong lượt săn và nhả quyền khi dừng. V8 không chạy tự săn.
- Mở xác nhận khôi phục checkpoint thật trong khi đang săn. Hộp vẫn mở sau 1.344 ms và hai nhịp săn. Run và meta giữ nguyên, không ghi save hoặc nạp checkpoint. Sau khi dừng săn, kiểm thử bấm Hủy. Không có `pageerror` hay lỗi khóa.

```sh
BUILD_TEST_GAME_VERSION=0.3.5l BUILD_TEST_FOCUS_HUNT=1 BUILD_TEST_HUNT_CHECKPOINT=1 \
  node --test --test-name-pattern='Một lượt săn Hồ Bì' tests/build-live.cjs
```
