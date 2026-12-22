# Mô phỏng Build mẫu bằng hàm trận của game

Chạy trong trang game web thật, gọi thẳng `core/combat/setup`, `core/combat/autoCombat`, `core/character/kinh_mach`. Không chép công thức của game ra ngoài và không sửa luật. Mỗi lần chạy dùng hồ sơ trình duyệt sạch, không đọc save của người chơi.

| Tệp | Việc |
|---|---|
| `mo-phong.js` | Dựng nhân vật thử, xếp món, đánh một trận theo hạt giống thế giới và hạt giống trận |
| `nguoi-mon.js` | Ba nhân vật thử cho mỗi phái, danh sách món kiếm được, chia đối thủ thành nửa để dò và nửa để đo |
| `viec/do-bo.cjs` | Dò bộ món |
| `viec/mon-them.cjs` | Tìm món thêm khi nhân vật còn ô trống |
| `viec/de-kiem.cjs` | Tìm món dễ kiếm thế chỗ món chỉ có ở đấu giá, rơi hiếm hoặc sự kiện ngẫu nhiên |
| `viec/truoc-sau.cjs` | Đo mẫu cũ và mẫu mới cùng nhân vật, đối thủ, thế giới và seed |
| `xuat-mon.cjs` | Xuất món và bảng nguồn món từ game |
| `gom-ket-qua.py` | Gom số đo thành `docs/v2-matrix/tran-0.3.4.json` |
| `tai-lieu.py` | Viết `docs/v8-mau-26-phai.md` từ số đo |

```sh
cu=mod-truoc-khi-doi.zip; chay=tools/mo_phong_mau/chay.cjs; viec=tools/mo_phong_mau/viec; ra=docs/v2-matrix/tran-0.3.4.json
node tools/mo_phong_mau/xuat-mon.cjs $cu /tmp/mon.json
KS=quy,phu MS=60000 node $chay $viec/do-bo.cjs $cu /tmp/do.jsonl
O=quy5,phu4 DAU=/tmp/do.jsonl SEED=2 MS=60000 node $chay $viec/do-bo.cjs $cu /tmp/do2.jsonl      # dò tiếp các ô còn yếu
DO=/tmp/do.jsonl,/tmp/do2.jsonl node $chay $viec/mon-them.cjs $cu /tmp/them.jsonl
gom() { python3 tools/mo_phong_mau/gom-ket-qua.py "$1" --do /tmp/do.jsonl,/tmp/do2.jsonl --them /tmp/them.jsonl --mon /tmp/mon.json "${@:2}"; }
gom moi --ra /tmp/moi.json
MOI=/tmp/moi.json node $chay $viec/de-kiem.cjs $cu /tmp/de.jsonl
gom moi --de-kiem /tmp/de.jsonl --ra /tmp/moi.json
MOI=/tmp/moi.json node $chay $viec/truoc-sau.cjs $cu /tmp/ts.jsonl
gom bao-cao --de-kiem /tmp/de.jsonl --truoc-sau /tmp/ts.jsonl --ra $ra
python3 tools/htt_v8/gen_mau_tran.py /tmp/mon.json --ket-qua $ra --ngay 2026-12-22
python3 tools/mo_phong_mau/tai-lieu.py /tmp/mon.json --ket-qua $ra --ra docs/v8-mau-26-phai.md
```

## Luật chọn món

- Chỉ món gắn được và kiếm được ở cảnh giới đó. Không Dị Bảo, không món riêng của tông.
- Hướng chính đạo không có đồ ma đạo (`evilSchoolOf` của game): gắn vào là tỏa ma khí.
- Ít nhất nửa số món và nửa số chiêu đúng phái. Phái có cơ chế riêng thì phải giữ được cơ chế đó khi game có món.

## Giới hạn

- Ba nhân vật thử: hợp hệ và thể chất, phàm thể, phàm thể lệch hệ. Mỗi chỉ số 10 điểm (đổi bằng `CS` ở `truoc-sau.cjs`). Mọi ô của cảnh giới đã thông, món đã lĩnh ngộ. Không có bản mệnh, đan, bùa buff hay đồng đội, trừ linh sủng của Ngự thú, Khôi lỗi, Thi, Quỷ và phù, trận bàn của Phù, Trận.
- Đối thủ thường và tinh anh cùng cảnh giới. Boss, dị bảo và món riêng của tông không nằm trong phép thử.
- Lượt của người chơi do máy đánh của game chọn, không phải người bấm.
- Nửa đối thủ để đo không bao giờ dùng lúc dò hay lúc quyết định thay mẫu.
