"""Ghi mẫu đã thử trận vào data/build-mauV2.json (khóa 'tran') và bổ sung ứng viên cho các phái chưa có mẫu.

python3 tools/htt_v8/gen_mau_tran.py <mon.json> --ket-qua docs/v2-matrix/tran-0.3.4.json --ngay 2026-12-22
python3 tools/htt_v8/gen_mau_tran.py <mon.json> --de-kiem docs/v2-matrix/de-kiem-0.3.4b.json --ngay 2026-12-23

mon.json: xuất từ game đang chạy bằng tools/mo_phong_mau/xuat-mon.cjs ({items, src, schools}). Không đưa tệp này vào repo.
ket-qua: bộ món đã dò và số đo, theo phái rồi cảnh giới. Tệp dữ liệu cũ giữ nguyên mọi khóa khác, nên bản mod cũ vẫn đọc được:
giai đoạn trong 'mau' và 'ung' vẫn là 1..5, còn Phàm Nhân (0) chỉ nằm trong 'tran'.
de-kiem: phương án đồ dễ kiếm và số đo chuỗi trận dài. Chỉ thêm khóa 'de' và 'dai' vào ô có đo, mẫu đầy đủ giữ nguyên.
Chạy lại với --ket-qua thì hai khóa này mất, phải chạy tiếp với --de-kiem.
"""
import argparse
import json
from pathlib import Path

TA = {'ma', 'nghich', 'thi', 'quy', 'doc', 'hop_hoan'}   # evilSchoolOf của game
STAGES = {'1': (0, 1), '2': (2,), '3': (3,), '4': (4,), '5': (5,)}
REALM = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần']

parser = argparse.ArgumentParser()
parser.add_argument('mon', type=Path)
parser.add_argument('--ket-qua', type=Path)
parser.add_argument('--de-kiem', type=Path)
parser.add_argument('--ngay', required=True)
parser.add_argument('--data', type=Path, default=Path('data/build-mauV2.json'))
args = parser.parse_args()
game = json.loads(args.mon.read_text(encoding='utf-8'))
if not (args.ket_qua or args.de_kiem):
    parser.error('cần --ket-qua hoặc --de-kiem')
result = json.loads(args.ket_qua.read_text(encoding='utf-8')) if args.ket_qua else {'phai': {}}
data = json.loads(args.data.read_text(encoding='utf-8'))
items = {i['id']: i for i in game['items']}
schools = {s['id'].removeprefix('school.'): s for s in game['schools']}


def percent(item, key):
    return round(((item.get('bi_dong') or {}).get(key) or 0) * 100, 2)


def cultivation(item):
    return max(0, round(percent(item, 'toc_do')))


def defence(item):
    return max(0, round(percent(item, 'ho_the'))) + max(0, round(percent(item, 'khi_huyet')))


def breakthrough(item):
    return round(max(0, percent(item, 'dot_pha')) + max(0, percent(item, 'khang_tam_ma')) * 400 / 3000, 2)


def score(item):
    """Cùng công thức điểm chiêu với gen_build_mau.py, đọc từ dữ liệu game."""
    skill = item.get('chieu')
    if not skill:
        return 0
    power = skill.get('uy') or 0
    if skill.get('dang') == 'hoi_phuc':
        power *= .55
    elif (skill.get('dang') or 'cong') != 'cong':
        power *= .8
    power *= 1 + .15 * len(skill.get('effects') or [])
    return power / (1 + .25 * (skill.get('hoi') or 0))


def flags(item):
    tags = set(item.get('tag') or [])
    return ('k' if 'kiem' in tags else '') + ('b' if 'the' in tags else '') + ('t' if tags & TA else '')


def source(item_id):
    """Nguồn dễ tới nhất theo bảng content/itemSources: tiệm, rồi kẻ địch rơi, rồi sự kiện. Kệ, phiên đấu giá và đồ rơi đều ngẫu nhiên."""
    rows = game['src'].get(item_id) or []
    if items.get(item_id, {}).get('thuoc'):
        return data['src'].get(item_id, '')

    def names(kinds, rare=(), only=lambda name: True):
        found = {}
        for row in rows:
            name = row['ten'][1] if isinstance(row['ten'], list) else ''
            if row['kind'] in kinds and name and '{' not in name and only(name):
                key = (row['kind'] in rare, row.get('minCg') or 0)
                if name not in found or key < found[name]:
                    found[name] = key
        best = min(found.values(), default=None)
        return best, sorted(n for n, k in found.items() if k == best)

    def where(realm):
        return ' (từ ' + REALM[realm] + ')' if realm else ''

    out = []
    for label, auction in (('Tiệm', False), ('Đấu giá', True)):
        best, shops = names({'shelf'}, only=lambda name: ('đấu giá' in name.lower()) == auction)
        if shops:
            out.append(label + ': ' + ', '.join(shops[:2]) + where(best[1]))
    best, foes = names({'enemy', 'loot', 'enemy_rare', 'loot_rare'}, {'enemy_rare', 'loot_rare'})
    if foes:
        out.append(('Rơi hiếm: ' if best[0] else 'Rơi: ') + (', '.join(foes) + ' (' + REALM[best[1]] + ')' if len(foes) < 4 else str(len(foes)) + ' loại kẻ địch ' + REALM[best[1]]))
    if not out:
        best, events = names({'encounter', 'encounter_rare'}, {'encounter_rare'})
        if events:
            out.append('Sự kiện: ' + ', '.join(events[:2]))
    if any(row['kind'] == 'recipe' for row in rows):
        out.append('Luyện được')
    return '; '.join(out)[:160]


def add_item(item_id):
    item = items[item_id]
    if item_id not in data['it']:
        data['it'][item_id] = [item.get('he') or [], round(score(item), 3), cultivation(item), defence(item), flags(item), breakthrough(item)]


def candidates(school):
    """Ứng viên cho phái chưa có trong bản V2: cùng cách chọn với gen_build_mau.py."""
    place = schools[school].get('loc') or {}
    tags, elements = set(place.get('tag') or []), set(place.get('he') or [])
    use = [i for i in items.values() if (i.get('pham_cap') or 0) < 8 and 'di_bao' not in (i.get('tag') or [])]
    own = [i for i in use if set(i.get('tag') or []) & tags or set(i.get('he') or []) & elements]
    evil = schools[school].get('duong') == 'ta'
    if not evil:
        own = [i for i in own if not set(i.get('tag') or []) & (TA | {'huyet'})]
    common = own + [i for i in use if not set(i.get('tag') or []) & (TA | {'huyet'}) and i not in own]
    mau, ung = {}, {}
    for stage, realms in STAGES.items():
        def pick(pool, key, n):
            found = [i for i in pool if i['_cg'] in realms and key(i) > 0]
            return sorted(found, key=lambda i: (-key(i), -(i.get('pham_cap') or 0), i['id']))[:n]
        main, wide = [], []
        for role, key, few, many in (('tl', cultivation, 2, 8), ('atk', score, 3, 10), ('def', defence, 1, 4)):
            main += [[i['id'], role] for i in pick(own, key, few) if all(i['id'] != x[0] for x in main)]
            wide += [[i['id'], role] for i in pick(own, key, many)]
        wide += [[i['id'], 'dp'] for i in pick(common, breakthrough, 8)]
        if main:
            mau[stage], ung[stage] = main, wide
    return mau, ung


for school in schools:
    if school in result['phai'] and (school not in data['mau'] or school in data.get('tranThem', [])):
        data['mau'][school], data['ung'][school] = candidates(school)
        data.setdefault('tranThem', [])
        if school not in data['tranThem']:
            data['tranThem'].append(school)
        for rows in data['ung'][school].values():
            for item_id, _ in rows:
                add_item(item_id)
                data['src'][item_id] = source(item_id) or data['src'].get(item_id, '')

if args.ket_qua:
    data['tran'] = {}
for school, realms in result['phai'].items():
    for realm, cell in realms.items():
        if not cell.get('dung'):
            continue
        rows = []
        for item_id in [*cell['mon'], *cell.get('them', [])]:
            item = items[item_id]
            role = 'tl' if item['_l'] == 'tam_phap' else 'atk' if (item.get('chieu') or {}).get('dang') in ('cong', 'khong_che') else 'def'
            others = cell.get('thay', {}).get(item_id, [])
            rows.append([item_id, role, cell.get('nhom', {}).get(item_id, ''), others, *([1] if item_id not in cell['mon'] else [])])
            for x in [item_id, *others]:
                add_item(x)
                data['src'][x] = source(x) or data['src'].get(x, '')
        after = cell['do']['moi']
        data['tran'].setdefault(school, {})[realm] = {'mon': rows, 'thang': [round(100 * x['w'] / x['n']) for x in after],
                                                      'tran': sum(x['n'] for x in after), 'game': result['game']}


def easy_source(item_id):
    """Tiệm đo bằng hàm bày kệ của game chính xác hơn bảng itemSources: thay phần tiệm, giữ phần đấu giá và rơi."""
    parts = [x for x in source(item_id).split('; ') if x]
    shop = easy['nguon'].get(item_id)
    if shop:
        parts = [shop, *(x for x in parts if not x.startswith(('Tiệm: ', 'Sự kiện: ')))]
    elif parts and parts[0].startswith('Tiệm: '):
        parts[0] = parts[0].replace('Tiệm', 'Hiếm gặp', 1)
    else:
        parts = ['Tiệm cố định không thường bán', *parts]
    return '; '.join(parts)[:200]


def reason(cell):
    """Vì sao mẫu này là mặc định, bằng số của nhân vật hợp hệ ở cỡ chuồng mà mẫu dễ kiếm kém nhất."""
    worst = min((x for x in cell['so'] if x['he'] == 'hợp'), key=lambda x: x['chenh']['thang'][0])
    pets = f" khi nuôi {worst['thu']} thú" if worst['thu'] else ''
    full, easy = (round(worst[k]['thang']) for k in ('day', 'de'))
    hard = [len(cell['kho'][k]['chinh']) for k in ('day', 'de')]
    if cell['macDinh']:
        text = f'Mặc định là đồ dễ kiếm: hợp hệ thắng {easy}%{pets}, mẫu đầy đủ {full}%, mà món chính khó kiếm từ {hard[0]} còn {hard[1]}.'
        return text
    frail = max((x for x in cell['so'] if x['he'] == 'hợp'), key=lambda x: x['day']['song10'] - x['de']['song10'])
    a, b = (frail[k]['song10'] for k in ('day', 'de'))
    if a - b >= 10 and frail['thu'] and -10 <= frail['chenh']['thang'][0] < 0:
        a, b, loss = (str(v).replace('.', ',') for v in (a, b, -frail['chenh']['thang'][0]))
        return (f"Mặc định là mẫu đầy đủ. Đồ dễ kiếm kém bền hơn: hợp hệ nuôi {frail['thu']} thú, "
                f"tỷ lệ sống sau 10 trận không nghỉ giảm từ {a}% còn {b}%, "
                f"dù tỷ lệ thắng chỉ giảm {loss} điểm phần trăm.")
    failed = [short for _, ok, _, short in cell['xet'] if not ok and short]
    # Đã trượt ngay ở tỷ lệ thắng thì chỉ nói điều đó, đủ mọi điều kiện xem trong tài liệu.
    failed = '; '.join([x for x in failed if x.startswith('tỷ lệ thắng')] or [x for x in failed if x.startswith('tỷ lệ hạ được địch')] or failed)
    return f'Mặc định là mẫu đầy đủ: hợp hệ thắng {full}%{pets}, đồ dễ kiếm {easy}%. Đồ dễ kiếm bớt món chính khó kiếm từ {hard[0]} còn {hard[1]} nhưng chưa đạt mốc: {failed}.'


if args.de_kiem:
    easy = json.loads(args.de_kiem.read_text(encoding='utf-8'))
    for name, cell in easy['o'].items():
        place = data['tran'][name[:-1]][name[-1]]
        place.pop('de', None)
        pets = [x['thu'] for x in cell['so'] if x['he'] == 'hợp']
        kinds = ['day', *(['de'] if cell['mon'] else [])]
        table = {k: [[round(next(x for x in cell['so'] if x['he'] == he and x['thu'] == n)[k]['thang']) for he in ('hợp', 'thường', 'lệch')] for n in pets] for k in kinds}
        place['dai'] = {'game': easy['game'].split()[0], 'tran': sum(x['tran'] for x in cell['so']), **({'thu': pets} if pets != [0] else {}), **table,
                        'kho': {k: cell['kho'][k]['chinh'] + cell['kho'][k]['them'] for k in kinds}}
        if cell['mon']:
            place['de'] = {'mon': cell['mon'], 'macDinh': cell['macDinh'], 'ly': reason(cell)}
            for item_id in {x for row in cell['mon'] for x in [row[0], *row[3], *(row[5] if len(row) > 5 else [])]}:
                add_item(item_id)
                data['src'][item_id] = easy_source(item_id)

data['ngay'] = args.ngay
for path, label in ((args.ket_qua, 'mẫu đã thử trận'), (args.de_kiem, 'mẫu đồ dễ kiếm')):
    if path:
        data['nguon'] = data['nguon'].split('; ' + label)[0] + f'; {label}: docs/v2-matrix/{path.name}, ghi bằng tools/htt_v8/gen_mau_tran.py'
args.data.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print({k: list(v) for k, v in data['tran'].items()})
