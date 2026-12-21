# Chạy thử Đột phá trên bản sao

Công cụ Playwright chạy cục bộ trên Windows/PC. Nó nhập cùng một tệp save vào hai Chromium context tạm và bấm Xung kích đúng một lần trong mỗi context. iPhone không chạy trực tiếp công cụ npm này. Công cụ hỗ trợ game web chính thức **0.3.4** với bundle đã đối chiếu và các lần lên **Luyện Khí, Trúc Cơ, Kết Đan**.

## Cài và chạy

Cài Node.js LTS (22 trở lên) và chạy trong thư mục repo:

```powershell
npm ci
npx playwright install chromium
```

1. Trong game, mở màn **Xung kích** và chọn đúng đan, thiêu đốt hoặc trần phẩm muốn thử. Giữ nguyên màn đó. Nếu mở được **Lưu tiến trình → Lưu** mà vẫn giữ màn Xung kích, dùng tệp được game tải xuống. Bản web đã thử chặn mở Cấu hình khi Xung kích đang chờ. Trong trường hợp đó, mở **F12 → Console** ở chính tab game và chạy đoạn sau. Đoạn này dùng hàm xuất chính thức và chỉ tải tệp xuống máy.

   ```js
   {
     const save = await game.exportSave();
     const url = URL.createObjectURL(new Blob([save], { type: 'text/plain' }));
     const link = document.createElement('a');
     link.href = url;
     link.download = 'dot-pha-thu.vkt';
     link.click();
     setTimeout(() => URL.revokeObjectURL(url), 1000);
   }
   ```

   Giữ nguyên màn Xung kích cho tới khi quyết định có đột phá trong game thật.
2. Chạy bước kiểm tra. Dùng đường dẫn tệp vừa xuất:

   ```powershell
   npm run --silent dot-pha:thu -- "C:\SaveThu\dot-pha-thu.vkt"
   ```

3. So `cauHinh` trong kết quả với lựa chọn đã đặt. Chỉ tiếp tục khi đúng. Dùng cùng tệp và sao chép nguyên `maXacNhan`:

   ```powershell
   npm run --silent dot-pha:thu -- "C:\SaveThu\dot-pha-thu.vkt" --xac-nhan MA_VUA_NHAN
   ```

Tùy chọn `--timeout-ms` đặt thời hạn chờ cho mỗi bước, từ 10000 đến 120000 (mặc định 45000). `--help` hiện cú pháp. Tệp phải là save văn bản do game xuất, còn màn Xung kích chờ xác nhận và tối đa 16 MiB. Công cụ dừng nếu game không nhập được, dùng bundle khác, thiếu bước xác nhận, không đủ điều kiện hoặc hai bản đọc lựa chọn khác nhau. Nếu gặp tâm ma, lựa chọn chen ngang, kiếp kết thúc hay kết quả không nhận diện được, ca đó hiện `khong-xac-dinh`.

## Đọc kết quả và bảo vệ save

- `ketQua` ghi riêng A và B. Khi thành công, `pham` và `tenKetQua` lấy từ kết quả thực tế. Trường phẩm rỗng khi cảnh giới không có phẩm.
- `tuongThich: "khop"` nghĩa là hai lần chạy thử khớp trong điều kiện đã nhập. `"lech"` trả cả hai kết quả và thoát mã 3. Ca chưa được xác định hoặc lỗi đầu vào thoát mã 2.
- Game được tải từ host chính thức bằng HTTPS trước. Công cụ ngắt mạng của cả hai context trước khi đưa save vào game, không dùng profile trình duyệt đang chơi, không xuất save của bản thử và chỉ đọc tệp nguồn. Exit luôn kiểm checksum nguồn còn nguyên. Không đưa save vào repo, CI hay dịch vụ chia sẻ.
- Kết quả mô phỏng chỉ áp dụng cho bản save, phiên bản và lựa chọn đã đối chiếu. Khi thời gian, vị trí hoặc điều kiện đổi, hãy xuất bản mới nếu cần thử tiếp.
