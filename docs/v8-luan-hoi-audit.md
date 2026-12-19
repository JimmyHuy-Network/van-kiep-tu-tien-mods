# Kiểm tra Luân hồi V8 trên web game 0.3.4

Mốc kiểm xuất phát là ZIP V8 8.12.3 tại tag `ho_tro_tan_thu_tm_v8-v8.12.3`, commit `ec04937`. SHA256 ZIP là `7631a68040ba15018b40bbf26e36836dc1fd40f0dcca281c2e49802b7e66148b`. UI game chính thức báo 0.3.4, bundle `index-1q4D0L9m.js`. Các lượt dùng hồ sơ Playwright mới và chiến dịch tạo mới.

## Hành vi kiểm tra

Bến Vong Xuyên trên hồ sơ mới hiện Nhập mã kiếp, Áp dụng và Rời bến. Game báo kiếp vào bằng mã không có thưởng Ngẫu nhiên. Màn Luân Hồi của mod ở Tu hành có các bộ lọc linh căn, hệ, thể chất, tu vi/năm tối thiểu và tông môn khởi đầu. Chọn nhanh theo đường tu điền một bộ điều kiện và đặt Thử tối đa về 0. Tỉ lệ là ước lượng mẫu. Dò nhanh có kiểm so khớp với hàm tạo kiếp và dùng mẫu chậm khi cần số liệu tông hoặc tốc độ tu luyện. Con số tu vi/năm giả định hệ số nơi ở bằng 1.

Mặc định bấm CHẠY ROLL có thể vào ngay kiếp đạt. Tắt Đạt yêu cầu thì tự vào kiếp để thử trước, xem tư chất, rồi chọn Vào kiếp này hoặc Roll tiếp. Vào kiếp thay chiến dịch còn mới bằng kết quả đã chọn theo cơ chế game. Đã xác nhận cảnh báo và không có nút CHẠY ROLL khi tiến thời gian của chiến dịch thử. Kiểm thử không mua Thiên Mệnh, tiêu điểm luân hồi hoặc thay đổi save người dùng.

## Tông môn

Bản 8.12.3 chấp nhận Vạn Đạo Kiếm Phái dưới lọc Chính đạo dù bản ghi địa danh của game là trung lập. Bản sửa dùng ba nhóm phân biệt gồm chính, tà/ma và trung lập. Các tên tông và phái đi theo địa danh. Không suy phe từ tên. Khi thiếu dữ liệu về phe, không kết luận đạt lọc Chính/Ma. Nguồn tông khởi đầu khác quốc gia và xuất thân của nhân vật.

Bảng Hướng tu riêng dùng điểm hợp do mod tính và `checkChance` của game cho bối cảnh giả định khi xét tuyển. Nó không xác nhận tông đã mở tuyển, điều kiện của lựa chọn gia nhập cụ thể hay kết quả xin vào tông. Không chạy test tuyển sinh trong kiểm tra này.

## Tái hiện

```sh
npm run check:v8
npm test
V8_TEST_ZIP="$PWD/dist/ho_tro_tan_thu_tm_v8.zip" node --test tests/v8-rebirth-live.cjs
```

Test live kiểm nhánh vào kiếp mặc định, nhánh duyệt tay, ba lựa chọn tông chính, tà/ma và không có tông. Kiểm các nút ẩn và khôi phục khi đổi hệ, dò nhanh, điều kiện có tông và phe. Mỗi ca so linh căn, hệ, thể chất và tên tông hiển thị với nhân vật thật ngay sau khi vào.
