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

Phần đồ dễ kiếm của Huyết tu và Ngự thú (`docs/v8-build-de-kiem.md`):

| Tệp | Việc |
|---|---|
| `tran-dai.js` | Chuỗi trận dài đúng luật game: trận thường nên linh thú được ra trận, ma niệm và vết thương dồn từ trận này sang trận sau |
| `viec/ke-tiem.cjs` | Đếm món trên kệ của mọi tiệm cố định bằng hàm bày kệ của game |
| `viec/do-de.cjs` | Dò mẫu chỉ gồm món dễ kiếm, giữ đủ cơ chế phái |
| `viec/hoan-de.cjs` | Bỏ món thừa, xếp thứ tự, tìm món thêm, món thay và món của mẫu đầy đủ nên dùng khi đang có |
| `viec/so-dai.cjs` | Đo mẫu đầy đủ và mẫu dễ kiếm trên cùng người, lưới, đối thủ, thế giới và seed |
| `gom-de-kiem.py` | Gom số đo, chấm luật chọn mặc định, viết bảng vào tài liệu |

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

```sh
gomDe=tools/mo_phong_mau/gom-de-kiem.py; ke=docs/v2-matrix/ke-tiem-0.3.4b.json; ra=docs/v2-matrix/de-kiem-0.3.4b.json
node $chay $viec/ke-tiem.cjs $cu /tmp/ke.jsonl && python3 $gomDe ke /tmp/ke.jsonl --ra $ke
SEED=1,2,3 MS=240000 node $chay $viec/do-de.cjs $cu /tmp/do1.jsonl
DAU=/tmp/do1.jsonl SEED=4,5 MS=200000 node $chay $viec/do-de.cjs $cu /tmp/do2.jsonl
DO=/tmp/do1.jsonl,/tmp/do2.jsonl node $chay $viec/hoan-de.cjs $cu /tmp/hoan.jsonl
python3 $gomDe mau /tmp/hoan.jsonl --ra /tmp/de.json
# Đo chính thức, hai mẫu trong cùng một trang.
MAU=/tmp/de.json node $chay $viec/so-dai.cjs $cu /tmp/so.jsonl
# Ô nào ước lượng đạt mà cận xấu chưa đạt thì đo thêm đúng một lần để đủ gấp đôi số lưới. Lần đo chính thức là hai ô này.
O=ngu_thu3,ngu_thu4 MAU=/tmp/de.json TU=40 LUOI=80,0,0 node $chay $viec/so-dai.cjs $cu /tmp/gap.jsonl
O=ngu_thu3,ngu_thu4 MAU=/tmp/de.json TU=20 LUOI=0,40,40 node $chay $viec/so-dai.cjs $cu /tmp/gap.jsonl
python3 $gomDe so /tmp/so.jsonl /tmp/gap.jsonl --mau /tmp/de.json --ra $ra
python3 tools/htt_v8/gen_mau_tran.py /tmp/mon.json --de-kiem $ra --ngay 2026-12-23
python3 $gomDe bang $ra --mon /tmp/mon.json --ra docs/v8-build-de-kiem.md
```

Muốn đo lại mẫu đang có trong dữ liệu mà không dò lại thì lấy `/tmp/de.json` từ `data/build-mauV2.json`, rồi chạy từ bước đo chính thức:

```sh
python3 -c "import json; t = json.load(open('data/build-mauV2.json'))['tran']; json.dump({k + r: {'de': o['de']['mon']} for k, v in t.items() for r, o in v.items() if o.get('de')}, open('/tmp/de.json', 'w'))"
```

## Luật chọn món

- Chỉ món gắn được và kiếm được ở cảnh giới đó. Không Dị Bảo, không món riêng của tông.
- Hướng chính đạo không có đồ ma đạo (`evilSchoolOf` của game): gắn vào là tỏa ma khí.
- Ít nhất nửa số món và nửa số chiêu đúng phái. Phái có cơ chế riêng thì phải giữ được cơ chế đó khi game có món.

## Giới hạn

- Ba nhân vật thử: hợp hệ và thể chất, phàm thể, phàm thể lệch hệ. Mỗi chỉ số 10 điểm (đổi bằng `CS` ở `truoc-sau.cjs`). Mọi ô của cảnh giới đã thông, món đã lĩnh ngộ. Không có bản mệnh, đan, bùa buff hay đồng đội, trừ phù và trận bàn của Phù, Trận.
- `HY.fight` là trận ép (`batBuoc`), game không cho linh thú ra trận ép. Vì vậy số trong `tran-0.3.4.json` của Ngự thú, Khôi lỗi, Thi, Quỷ chưa tính sức đồng hành. `tran-dai.js` đánh trận thường nên không bị chỗ này.
- Đối thủ thường và tinh anh cùng cảnh giới. Boss, dị bảo và món riêng của tông không nằm trong phép thử.
- Lượt của người chơi do máy đánh của game chọn, không phải người bấm.
- Nửa đối thủ để đo không bao giờ dùng lúc dò hay lúc quyết định thay mẫu.

### Đo lại bốn lưới kiểm chứng của Ngự thú

Lấy đúng món đã commit từ dữ liệu build. Mỗi ô đo nhân vật hợp hệ ở cả hai cỡ chuồng 1 và 5 thú. Dùng đường dẫn đầu ra mới khi đổi ZIP hoặc bản game.

```sh
python3 -c 'import json; d=json.load(open("data/build-mauV2.json"))["tran"]["ngu_thu"]; print(json.dumps({"ngu_thu"+str(g):{"de":d[str(g)]["de"]["mon"]} for g in (3,4,5)}))' > /tmp/v8-ngu-thu-de.json
J=1 O=ngu_thu3,ngu_thu4,ngu_thu5 MAU=/tmp/v8-ngu-thu-de.json NHOM=te TU=0 LUOI=4,0,0 CO=chinh,lien,cu \
  node tools/mo_phong_mau/chay.cjs tools/mo_phong_mau/viec/so-dai.cjs dist/ho_tro_tan_thu_tm_v8.zip /tmp/v8-ngu-thu.jsonl
python3 tools/mo_phong_mau/gom-de-kiem.py so /tmp/v8-ngu-thu.jsonl --mau /tmp/v8-ngu-thu-de.json --ra /tmp/v8-ngu-thu-tong.json
```

Mỗi chuỗi ghi số thú theo vị trí trong lịch đối thủ. Trận kết thúc vì nhân vật chết vẫn được so nếu cả hai mẫu đã chơi. Các trận sau đó được đếm riêng. Bốn lưới dùng để kiểm lại cách chấm, không đủ thay cho mẫu dùng để chọn mặc định.
