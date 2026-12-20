"""Summarize native peer benchmark checkpoints without counting incomplete fights as losses."""
import argparse
from collections import Counter
import gzip
import json
from pathlib import Path
import statistics

parser = argparse.ArgumentParser()
parser.add_argument("logs", nargs="+", type=Path)
parser.add_argument("--dest", type=Path, default=Path("docs/qa"))
args = parser.parse_args()
names = json.loads((args.dest / "v8-peer-schools.json").read_text())
expected_seeds = {17, 42, 71, 103, 211}
expected_foes = {
    "enemy.phong_loi_linh", "enemy.bat_hoa_cot", "enemy.huyet_ma_anh",
    "enemy.thai_nhac_hung", "enemy.thanh_nang_chan_quan",
}
unique, errors = {}, []
for path in args.logs:
    for line in path.read_text().splitlines():
        row = json.loads(line)
        if row.get("error"):
            errors.append(row)
            continue
        b = row["battle"]
        key = (row["key"], b["opponentId"], b["seed"])
        if row["key"] not in names or key[1] not in expected_foes or key[2] not in expected_seeds:
            raise ValueError(f"Outside planned matrix: {key}")
        assert b["realm"] == b["opponentRealm"] == 5
        assert row["sha"] == "5471027dfbde33ebd1fa2e0abcca6a89392a8f9b91d40ce33fcf907e7d45c038"
        assert row["gameVersion"] == "0.3.4"
        unique[key] = row
rows = list(unique.values())

def outcome(b):
    if b["reachedNativeLimit"]:
        return "native_limit"
    return b["result"]

def hp(b):
    start = b["opening"]["hp"]
    return 100 * b["ending"]["hp"] / start if start else 0

def foe_hp(b):
    start = sum(b["opening"]["foe"])
    return 100 * sum(b["ending"]["foe"]) / start if start else 0

def cell(bs):
    n = len(bs)
    if not n:
        return "—"
    s = Counter(outcome(b) for b in bs)
    return f"{s['thang']}/{n} ({s['thang']/n:.1%}) · {s['thua']} · {n-s['thang']-s['thua']}"

def metrics(bs):
    if not bs:
        return "—"
    return f"{statistics.median(b['round'] for b in bs):g} · {statistics.median(hp(b) for b in bs):.1f}% · {statistics.median(foe_hp(b) for b in bs):.1f}%"

def evidence(row):
    b = row["battle"]
    return b["verified"] is not None, bool(b["mechanics"] or b["auxUsed"]), bool(b["allies"])

out = ["# Đối chứng 26 phái Hóa Thần", "",
       f"Hoàn tất **{len(rows)}/650** cặp dự kiến (26 phái × 5 đối thủ × 5 seed). "
       f"Có dữ liệu cho {len({r['key'] for r in rows})}/26 phái. Lỗi fixture hoặc harness ghi riêng ({len(errors)} hàng).", "",
       "V8 8.12.9 từ `8ee2ce0c1bf5c5e4ea70bb3e863b400136d45438`. "
       "Cài ZIP qua Mods trên game chính thức bằng Chromium. "
       f"Game 0.3.4, bundle {', '.join(sorted({r['bundle'] for r in rows}))}.", "",
       "Nhân vật Hóa Thần tầng 0 đấu đối thủ Hóa Thần nguyên mẫu. Catalog của năm đối thủ không khai báo tầng nhỏ, nên dùng mặc định của engine. Giữ setup địch gốc, không tăng chỉ số hoặc đặt bắt buộc/ưu thế. "
       "Mỗi cặp giữ cùng nhân vật, lưới, địch và seed. Đội thử ưu tiên chiêu phái, dùng cơ chế riêng và đánh thường khi còn lượt. "
       "Đối chứng dùng cùng lưới và chỉ số với đòn chung, tắt hỗ trợ riêng. "
       "Hai nhánh đo khác biệt của lối đánh trong kèo thử. Cùng cấp không đảm bảo ngang chỉ số, phẩm và sức đồ.", "",
       "Fixture dùng Phàm thể, chỉ số cơ bản 20, đạo tâm 50, tâm ma 0, linh căn Thiên một hệ, lưới Thông theo mẫu gốc. "
       "Dùng đồ từ catalog, đặt đúng ô và kiểm từng mảnh Thông bằng engine. Món phòng thủ chung chiếm ô thật. Đồng hành cùng cảnh giới được kiểm quyền Kết khế, ngự lực và đội hình trước trận. Đây là fixture chiến đấu, chưa kiểm đường kiếm đồ hoặc nuôi đồng hành trong chiến dịch.", "",
       "Cột kết quả ghi thắng/tổng, thua, rồi số còn lại. Cột trung vị ghi hiệp, % HP nhân vật và % HP đối phương ở cuối. "
       "Giới hạn kỹ thuật 512 bước và mọi giới hạn engine được giữ riêng với thua. Nhật ký từng cặp ghi đội hình, cơ chế, hành động, máu và mã kết quả.", "",
       "| Đối thủ | Chiêu phái | Đối chứng | Trung vị đội thử |",
       "| --- | --- | --- | --- |"]
for foe in sorted(expected_foes):
    subset=[r for r in rows if r["battle"]["opponentId"] == foe]
    out.append(f"| {subset[0]['battle']['opponent'] if subset else foe} | {cell([r['battle'] for r in subset])} | "
               f"{cell([r['control'] for r in subset])} | {metrics([r['battle'] for r in subset])} |")
wins = [r for r in rows if outcome(r["battle"])=="thang"]
baseline_wins = sum(outcome(r["control"])=="thang" for r in rows)
if rows:
    hpdiff = statistics.median(foe_hp(r["control"])-foe_hp(r["battle"]) for r in rows)
    out += ["", f"Đội thử thắng {len(wins)}/{len(rows)}, đối chứng thắng {baseline_wins}/{len(rows)}. "
             f"Chênh lệch HP địch cuối trận theo cặp có trung vị {hpdiff:+.1f} điểm phần trăm theo hướng lợi cho đội thử khi số dương.", "",
             "| Phái thắng | Kèo | Seed | Hiệp | HP còn |", "| --- | --- | ---: | ---: | ---: |"]
    for r in wins:
        b=r["battle"]
        out.append(f"| {names[r['key']]} | {b['opponent']} | {b['seed']} | {b['round']} | {hp(b):.1f}% |")
out += ["", "| Phái | Kèo/seed | Chiêu phái | Đối chứng | Trung vị đội thử | Có chiêu / cơ chế phụ / đồng hành |",
        "| --- | --- | --- | --- | --- | --- |"]
for key,name in names.items():
    subset=[r for r in rows if r["key"] == key]
    by_foe=len({r["battle"]["opponentId"] for r in subset})
    ev=[sum(evidence(r)[i] for r in subset) for i in range(3)]
    out.append(f"| {name} | {by_foe}/{len(subset)} | {cell([r['battle'] for r in subset])} | "
               f"{cell([r['control'] for r in subset])} | {metrics([r['battle'] for r in subset])} | {' / '.join(map(str,ev))} |")
out += ["", "## Cơ chế trong nhật ký", "",
        "| Phái | Quan sát native | Số ca |", "| --- | --- | ---: |"]
checks = [
    ("phu", "Tiêu thụ ấn", lambda b, logs: any("tiêu thụ ấn" in v for v in b["mechanics"])),
    ("tran", "Chiêu Tứ Kiếm Tru Tiên sau khi bày trận", lambda b, logs: bool(b["auxUsed"]) and any(": Tứ Kiếm Tru Tiên" in v for v in logs)),
    ("nho", "Giới ngôn có trong trạng thái trận", lambda b, logs: any("Giới ngôn" in v for v in b["mechanics"])),
    ("ma", "Thực nhận ma niệm", lambda b, logs: any("ma niệm +" in v for v in logs)),
    ("ma_huyet", "Chiêu có phí huyết nguyên", lambda b, logs: any("huyết nguyên" in v for v in logs)),
    ("hop_hoan", "Thi triển chiêu đốt ma niệm", lambda b, logs: any("chiêu đốt" in v for v in b["mechanics"])),
]
for key, description, check in checks:
    cases = [r["battle"] for r in rows if r["key"]==key]
    count = sum(check(b,[line for a in b["logActions"] for line in a["log"]]) for b in cases)
    out.append(f"| {names[key]} | {description} | {count}/{len(cases)} |")
for key in ["ngu_thu","khoi_loi","thi","quy"]:
    cases = [r["battle"] for r in rows if r["key"]==key]
    active = sum(any(line.startswith(name+": ") for _,name in b["allies"]
                     for a in b["logActions"] for line in a["log"]) for b in cases)
    deployed = sum(bool(b["allies"]) for b in cases)
    out.append(f"| {names[key]} | Ra sân {deployed}/{len(cases)}. Nhật ký có hành động do đồng hành thực hiện | {active}/{len(cases)} |")
out += ["", "Đồng hành có trong đội hình không tự chứng minh đã hành động. Đọc nhật ký action khi đánh giá từng cơ chế. "
        "Đòn thường có thể kết liễu ở đội thử. Lối đánh và lưới thử có giới hạn, không dùng mẫu này để xếp hạng toàn game.", "",
        "[Nhật ký JSONL nén](v8-8.12.9-peer.jsonl.gz)", "",
        "## Tái lập", "",
        "Chạy `node --test tests/v8-26-peer-live.cjs` trên Chromium có TLS hợp lệ. "
        "Dùng `V8_26_KEYS` chia nhóm và `V8_26_COMBAT_OUT` đặt một đường dẫn checkpoint riêng cho từng nhóm. "
        "Cùng ZIP, bundle và checkpoint thì harness bỏ qua cặp đã có. "
        "Chạy `python tests/v8-26-peer-report.py <các checkpoint JSONL>` để tổng hợp.", ""]
(args.dest / "v8-8.12.9-peer.md").write_text("\n".join(out),encoding="utf-8")
payload = "".join(json.dumps(row,ensure_ascii=False,separators=(",",":")) + "\n" for row in rows + errors)
(args.dest / "v8-8.12.9-peer.jsonl.gz").write_bytes(gzip.compress(payload.encode(),mtime=0))
