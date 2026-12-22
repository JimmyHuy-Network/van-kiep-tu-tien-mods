"""Gom kết quả mô phỏng.

python3 tools/mo_phong_mau/gom-ket-qua.py moi --do do.jsonl --them them.jsonl [--de-kiem de.jsonl] --mon mon.json --ra moi.json
python3 tools/mo_phong_mau/gom-ket-qua.py bao-cao --do do.jsonl --them them.jsonl --de-kiem de.jsonl --truoc-sau ts.jsonl --mon mon.json --ra docs/v2-matrix/tran-0.3.4.json
python3 tools/mo_phong_mau/gom-ket-qua.py chi-so --truoc-sau ts-cs30.jsonl --cs 30 --ra docs/v2-matrix/chi-so-0.3.4.json

Nhiều tệp cùng loại cách nhau bằng dấu phẩy. Một ô dò nhiều lần thì lấy lần điểm dò cao nhất, không nhìn số đo cuối.
"""
import argparse
import json
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('viec', choices=['moi', 'bao-cao', 'chi-so'])
for name in ('do', 'them', 'de-kiem', 'truoc-sau'):
    parser.add_argument('--' + name, default='')
parser.add_argument('--mon', type=Path, help='Món xuất từ game, bắt buộc với moi và bao-cao')
parser.add_argument('--cs', type=int, help='Mỗi chỉ số của nhân vật thử khi đo bằng CS')
parser.add_argument('--ban', default='', help='Tên tệp mã game lúc đo')
parser.add_argument('--ra', type=Path, required=True)
args = parser.parse_args()


def rows(files):
    for name in filter(None, files.split(',')):
        for line in Path(name).read_text(encoding='utf-8').splitlines():
            found = json.loads(line).get('r')
            if found and not found.get('loi'):
                yield found


if args.viec == 'chi-so':
    found = {}
    for row in rows(args.truoc_sau):
        found.setdefault(row['k'], {})[str(row['r'])] = [round(100 * x['w'] / x['n']) for x in row['moi']]
    args.ra.write_text(json.dumps({'cs': args.cs, 'canhGioi': sorted({r for v in found.values() for r in v}), 'phai': dict(sorted(found.items()))}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    raise SystemExit

game = json.loads(args.mon.read_text(encoding='utf-8'))
EVIL_TAG = {'ma', 'nghich', 'thi', 'quy', 'doc', 'hop_hoan'}   # evilSchoolOf của game
evil = {i['id'] for i in game['items'] if set(i.get('tag') or []) & EVIL_TAG}
evil_school = {s['id'].removeprefix('school.') for s in game['schools'] if s.get('duong') == 'ta'}


def clean(school, ids):
    """Hướng chính đạo không dùng đồ ma đạo: gắn vào là tỏa ma khí."""
    return school in evil_school or not evil & set(ids)


search = {}
for row in rows(args.do):
    key = (row['k'], str(row['r']))
    if not clean(row['k'], row['best']):
        continue
    if key not in search or row['s'] > search[key]['s']:
        search[key] = row
tried = {}
for row in rows(args.them):
    key = (row['k'], str(row['r']))
    if key in search:
        tried[(*key, frozenset(row.get('moi', search[key]['best'])))] = [x[0] for x in row['them']]
easy = {}
for row in rows(args.de_kiem):
    key = (row['k'], str(row['r']))
    if key in search and set(row['moi']) == set(search[key]['best']) and clean(row['k'], row['de']):
        easy[key] = row
# Lúc dò bộ dễ kiếm không thua bộ đã chọn thì dùng luôn: ngang sức thì món dễ kiếm có ích hơn.
# Bỏ qua khi nó làm mất cơ chế riêng của phái. Huyết tu xếp theo vai của từng món nên giữ nguyên, món dễ kiếm chỉ làm phương án thay.
for key, row in easy.items():
    old, swap, now = search[key], row['thay'], set(row['de'])
    lost = any(set(group) & set(old['best']) and not set(group) & now for group in old['must'].values())
    if key[0] != 'ma_huyet' and row['kho'] and row['s'] >= row['sMoi'] and not lost:
        search[key] = {**old, 'best': [x for x in (swap.get(i, i) for i in old['best']) if x in now],
                       'drop': {swap.get(i, i): v for i, v in old['drop'].items()},
                       'alt': {swap.get(i, i): [[i, 0]] * (i in swap) + v for i, v in old['alt'].items()}}
        easy[key] = {**row, 'kho': [], 'thay': {}}


# Món thêm chỉ có nghĩa với đúng bộ chính lúc thử.
extra = {key: tried.get((*key, frozenset(row['best'])), []) for key, row in search.items()}


def ordered(row):
    return sorted(row['best'], key=lambda i: -row['drop'][i])


assert all(clean(key[0], extra[key]) for key in search), 'Món thêm có đồ ma đạo'
if args.viec == 'moi':
    out = {}
    for (school, realm), row in sorted(search.items()):
        out.setdefault(school, {})[realm] = {'moi': ordered(row), 'them': extra.get((school, realm), []), 'de': easy.get((school, realm), {}).get('de', [])}
    args.ra.write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
    print({k: len(v) for k, v in out.items()})
    raise SystemExit

realm_of = {i['id']: i['_cg'] for i in game['items']}
# Nhóm chức năng của Huyết tu theo thứ tự ưu tiên khi một món giữ nhiều vai, và món người chơi nêu tên làm phương án thay.
BLOOD = ['tran', 'no', 'dot', 'tieu', 'chong', 'nap']
ALSO = {'ma_huyet': {'chong': ['thu_huyet_tram', 'huyet_vu_thuat', 'huyet_anh_chi'], 'dot': ['cau_hon_toa', 'hoa_huyet_dai_phap', 'huyet_than_tai_tao'],
                     'no': ['huyet_bao_chi'], 'tran': ['duong_huyet_quyet']}}
measured = {(row['k'], str(row['r'])): row for row in rows(args.truoc_sau)}
schools = {}
for (school, realm), row in sorted(search.items()):
    test = measured.get((school, realm))
    if not test:
        continue
    group = {}
    for item in row['best']:
        for name in BLOOD if school == 'ma_huyet' else row['must']:
            if item in row['must'].get(name, []):
                group[item] = name
                break
    main = sorted(ordered(row), key=lambda i: i not in group)
    instead = {}
    for item in main:
        found = [other for other, change in row['alt'].get(item, []) if change >= -.13 and clean(school, [other])][:3]
        for other in ALSO.get(school, {}).get(group.get(item), []):
            other = 'item.' + other
            if other not in main and other not in found and int(realm) - 2 <= realm_of[other] <= int(realm):
                found.append(other)
        # Món khó kiếm luôn kèm một món thay dễ kiếm, dù yếu hơn nhiều.
        swap = easy.get((school, realm), {}).get('thay', {}).get(item)
        found = [x for x in found if x != swap][:3 if swap else 4] + ([swap] if swap and swap not in main else [])
        if found:
            instead[item] = found
    keep = ('w', 'n', 'hiep', 'hp', 'xep', 'tong', 'ly', 'dem')
    figures = {k: [{q: round(x[q], 1) if isinstance(x[q], float) else x[q] for q in keep} for x in test[k]] for k in ('cu', 'moi', 'de') if test.get(k)}
    has_old = any(x['tong'] for x in test['cu'])
    schools.setdefault(school, {})[realm] = {
        'mon': main, 'them': extra.get((school, realm), []), 'nhom': group, 'thay': instead,
        # Nhóm quyết định thay hay giữ dùng người và đối thủ lúc dò với seed mới. Số trong 'do' chỉ để báo cáo.
        'dung': not has_old or test['va']['moi'] > test['va']['cu'], 'quyetDinh': test['va'], 'doiThu': test['foes'], 'do': figures, 'cu': test['cuIds'],
        'khoKiem': {i: easy[school, realm]['thay'].get(i) for i in easy.get((school, realm), {}).get('kho', [])}, 'deKiem': easy.get((school, realm), {}).get('de', [])}
args.ra.write_text(json.dumps({'game': '0.3.4', 'ban': args.ban, 'phai': schools}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print({k: ' '.join(r + ('' if c['dung'] else ' (giữ mẫu cũ)') for r, c in v.items()) for k, v in schools.items()})
