"""Gom kết quả mô phỏng.

python3 tools/mo_phong_mau/gom-ket-qua.py moi --do do.jsonl --them them.jsonl --ra moi.json
python3 tools/mo_phong_mau/gom-ket-qua.py bao-cao --do do.jsonl --them them.jsonl --truoc-sau ts.jsonl --mon mon.json --ra docs/v2-matrix/tran-0.3.4.json

Nhiều tệp cùng loại cách nhau bằng dấu phẩy. Một ô dò nhiều lần thì lấy lần điểm dò cao nhất, không nhìn số đo cuối.
"""
import argparse
import json
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('viec', choices=['moi', 'bao-cao'])
for name in ('do', 'them', 'truoc-sau'):
    parser.add_argument('--' + name, default='')
parser.add_argument('--mon', type=Path)
parser.add_argument('--ban', default='', help='Tên tệp mã game lúc đo')
parser.add_argument('--ra', type=Path, required=True)
args = parser.parse_args()


def rows(files):
    for name in filter(None, files.split(',')):
        for line in Path(name).read_text(encoding='utf-8').splitlines():
            found = json.loads(line).get('r')
            if found and not found.get('loi'):
                yield found


search = {}
for row in rows(args.do):
    key = (row['k'], str(row['r']))
    if key not in search or row['s'] > search[key]['s']:
        search[key] = row
extra = {}
for row in rows(args.them):
    key = (row['k'], str(row['r']))
    # Món thêm chỉ có nghĩa với đúng bộ chính lúc thử.
    if key in search and set(row.get('moi', search[key]['best'])) == set(search[key]['best']):
        extra[key] = [x[0] for x in row['them']]


def ordered(row):
    return sorted(row['best'], key=lambda i: -row['drop'][i])


if args.viec == 'moi':
    out = {}
    for (school, realm), row in sorted(search.items()):
        out.setdefault(school, {})[realm] = {'moi': ordered(row), 'them': extra.get((school, realm), [])}
    args.ra.write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
    print({k: len(v) for k, v in out.items()})
    raise SystemExit

realm_of = {i['id']: i['_cg'] for i in json.loads(args.mon.read_text(encoding='utf-8'))['items']}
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
        found = [other for other, change in row['alt'].get(item, []) if change >= -.13][:3]
        for other in ALSO.get(school, {}).get(group.get(item), []):
            other = 'item.' + other
            if other not in main and other not in found and int(realm) - 2 <= realm_of[other] <= int(realm):
                found.append(other)
        if found:
            instead[item] = found[:4]
    keep = ('w', 'n', 'hiep', 'hp', 'xep', 'tong', 'ly', 'dem')
    figures = {k: [{q: round(x[q], 1) if isinstance(x[q], float) else x[q] for q in keep} for x in test[k]] for k in ('cu', 'moi')}
    has_old = any(x['tong'] for x in test['cu'])
    schools.setdefault(school, {})[realm] = {
        'mon': main, 'them': extra.get((school, realm), []), 'nhom': group, 'thay': instead,
        # Nhóm quyết định thay hay giữ dùng người và đối thủ lúc dò với seed mới. Số trong 'do' chỉ để báo cáo.
        'dung': not has_old or test['va']['moi'] > test['va']['cu'], 'quyetDinh': test['va'], 'doiThu': test['foes'], 'do': figures, 'cu': test['cuIds']}
args.ra.write_text(json.dumps({'game': '0.3.4', 'ban': args.ban, 'phai': schools}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print({k: ' '.join(r + ('' if c['dung'] else ' (giữ mẫu cũ)') for r, c in v.items()) for k, v in schools.items()})
