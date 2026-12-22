# Mô phỏng Build mẫu bằng hàm trận của game

Chạy trong trang game web thật, gọi thẳng `core/combat/setup`, `core/combat/autoCombat`, `core/character/kinh_mach`. Không chép công thức của game ra ngoài và không sửa luật. Mỗi lần chạy dùng hồ sơ trình duyệt sạch, không đọc save của người chơi.

| Tệp | Việc |
|---|---|
| `mo-phong.js` | Dựng nhân vật thử, xếp món, đánh một trận theo hạt giống thế giới và hạt giống trận |
| `nguoi-mon.js` | Ba nhân vật thử cho mỗi phái, danh sách món kiếm được, chia đối thủ thành nửa để dò và nửa để đo |
| `viec/do-bo.cjs` | Dò bộ món |
| `viec/mon-them.cjs` | Tìm món thêm khi nhân vật còn ô trống |
| `viec/truoc-sau.cjs` | Đo mẫu cũ và mẫu mới cùng nhân vật, đối thủ, thế giới và seed |
| `xuat-mon.cjs` | Xuất món và bảng nguồn món từ game |
| `gom-ket-qua.py` | Gom số đo thành `docs/v2-matrix/tran-0.3.4.json` |

```sh
cu=mod-truoc-khi-doi.zip
KS=ma_huyet MS=60000 node tools/mo_phong_mau/chay.cjs tools/mo_phong_mau/viec/do-bo.cjs $cu /tmp/do.jsonl
DO=/tmp/do.jsonl node tools/mo_phong_mau/chay.cjs tools/mo_phong_mau/viec/mon-them.cjs $cu /tmp/them.jsonl
python3 tools/mo_phong_mau/gom-ket-qua.py moi --do /tmp/do.jsonl --them /tmp/them.jsonl --ra /tmp/moi.json
MOI=/tmp/moi.json node tools/mo_phong_mau/chay.cjs tools/mo_phong_mau/viec/truoc-sau.cjs $cu /tmp/ts.jsonl
node tools/mo_phong_mau/xuat-mon.cjs $cu /tmp/mon.json
python3 tools/mo_phong_mau/gom-ket-qua.py bao-cao --do /tmp/do.jsonl --them /tmp/them.jsonl --truoc-sau /tmp/ts.jsonl --mon /tmp/mon.json --ra docs/v2-matrix/tran-0.3.4.json
python3 tools/htt_v8/gen_mau_tran.py /tmp/mon.json --ket-qua docs/v2-matrix/tran-0.3.4.json --ngay 2026-12-22
```

## Giới hạn

- Ba nhân vật thử: hợp hệ và thể chất, phàm thể, phàm thể lệch hệ. Mọi ô của cảnh giới đã thông, món đã lĩnh ngộ. Không có bản mệnh, đan, bùa buff hay đồng đội, trừ linh sủng của Ngự thú, Khôi lỗi, Thi, Quỷ và phù, trận bàn của Phù, Trận.
- Đối thủ thường và tinh anh cùng cảnh giới. Boss, dị bảo và món riêng của tông không nằm trong phép thử.
- Lượt của người chơi do máy đánh của game chọn, không phải người bấm.
- Nửa đối thủ để đo không bao giờ dùng lúc dò hay lúc quyết định thay mẫu.
