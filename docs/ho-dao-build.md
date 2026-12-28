# Hộ Đạo Build

Trong **Mods → Cài từ tệp**, chọn gói ZIP Hộ Đạo Build, bật mod rồi tải lại game. Từ 0.1.1, chạm biểu tượng tròn **Hộ Đạo Build** ở cạnh trái để mở hoặc thu bảng. Kéo biểu tượng để đổi vị trí. Mod nhớ vị trí qua lần tải lại và điều chỉnh theo kích thước màn hình. Khi dùng bàn phím, đặt focus vào biểu tượng rồi nhấn Enter hoặc Space. Nhấn Escape trong bảng để thu bảng.

Chỉ số trước và sau nằm đầu bảng. Chọn bộ và hướng trước khi lập Build mục tiêu hoặc tính phương án xếp. Có thể xem trước, áp dụng, hủy và hoàn tác trong từng bộ.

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

## Phạm vi tích hợp

PR #105 tích hợp `main` tại `45e6f2a5e624d34eeeb79006326b5908c0e09063` và giữ các commit đầu của #98, #99 và #103 trong lịch sử. Các chốt thao tác chạm và chống áp dụng kết quả cũ từ #101/#102 cũng được giữ.

- V8 có Chẩn đoán Đột phá trong Lộ trình. Cả hai bảng Build dùng chung phần đọc điều kiện trên bản sao ở bước xem trước cách xếp Đột phá.
- Ngự thú Nguyên Anh và Hóa Thần mặc định dùng mẫu đầy đủ và có thể chọn đồ dễ kiếm. Huyết tu ở hai cảnh giới này mặc định dùng đồ dễ kiếm. Huyết tu Kết Đan dùng mẫu dự phòng của hướng phù hợp.
- Bảng Kinh mạch đặt kết quả trước/sau, Áp dụng và Hủy trong cùng luồng ở đầu bảng. Nguồn đồ và thông tin chi tiết nằm trong các khung thu gọn.

## Gói ứng viên trong PR #105

| Gói | SHA-256 |
|---|---|
| `dist/ho_dao_build.zip` | `d1c14e2f77832f71de05452a263c0f6bebfa0438731a85a277e957c53466264c` |
| `dist/ho_tro_tan_thu_tm_v8.zip` | `c8f4224872abd0fb85379a49f7d3f8a06c029560d146815665fe222867038472` |

[Coordinator checks](https://github.com/JimmyHuy-Network/van-kiep-tu-tien-mods/actions/workflows/coordinator-checks.yml?query=branch%3Afeat%2Fho-dao-build) chạy khi có pull request vào `main`. Các ca live dùng Chromium headless với hồ sơ mới và kiếp tổng hợp. Bản 8.12.12 dùng làm mốc nâng cấp là ZIP trong tag phát hành có SHA-256 `8d561cec8e705aaac3999eafcf6da1c722d78e7dad9fd32d131e7542f00217cf`.
