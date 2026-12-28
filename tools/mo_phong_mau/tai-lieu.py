"""Viết docs/v8-mau-26-phai.md từ số đo và dữ liệu món.

python3 tools/mo_phong_mau/tai-lieu.py /tmp/mon.json --ket-qua docs/v2-matrix/tran-0.3.4.json [--chi-so docs/v2-matrix/chi-so-0.3.4.json] --ra docs/v8-mau-26-phai.md
"""
import argparse
import json
from collections import Counter
from pathlib import Path

REALM = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần']
STABLE = 60
EASY = {'shelf', 'enemy', 'loot', 'encounter', 'recipe', 'forage', 'enemy_family'}
NAME = {'poison': 'độc', 'bleed': 'xuất huyết', 'burn': 'thiêu đốt', 'chill': 'hàn', 'sunder': 'phá giáp', 'decay': 'suy bại', 'shieldBreak': 'phá thuẫn', 'righteous': 'chính khí', 'afterimage': 'tàn ảnh',
        'regen': 'hồi sinh lực', 'loi_an': 'lôi ấn', 'hon_an': 'hồn ấn', 'huyet_an': 'huyết ấn', 'mi_an': 'mị ấn', 'phu': 'ấn phù'}

parser = argparse.ArgumentParser()
parser.add_argument('mon', type=Path)
parser.add_argument('--ket-qua', type=Path, required=True)
parser.add_argument('--chi-so', type=Path)
parser.add_argument('--ra', type=Path, required=True)
args = parser.parse_args()
game = json.loads(args.mon.read_text(encoding='utf-8'))
result = json.loads(args.ket_qua.read_text(encoding='utf-8'))
items = {i['id']: i for i in game['items']}
schools = {s['id'].removeprefix('school.'): s for s in game['schools']}
order = [k for k in schools if k in result['phai']]


def percent(cell):
    return [round(100 * x['w'] / x['n']) for x in cell]


def slash(cell):
    return '/'.join(map(str, percent(cell)))


def makes(item):
    """Trạng thái và ấn mà chiêu của món gây ra."""
    out = set()
    for e in (item.get('chieu') or {}).get('effects') or []:
        out.add(e.get('mark') if e['kind'] == 'mark' else e['kind'])
        if str(e.get('mark', '')).endswith('_phu'):
            out.add('phu')
    return out


def needs(item):
    """Trạng thái hoặc ấn mà chiêu cần có sẵn để mạnh thêm hoặc để nổ."""
    skill = item.get('chieu') or {}
    out = []
    if skill.get('consume'):
        out.append({skill['consume']['status']})
    when = (skill.get('bonusIf') or {}).get('when') or {}
    for key in ('targetStatus', 'targetMark', 'selfStatus'):
        if when.get(key):
            out.append({when[key]})
    for e in skill.get('effects') or []:
        if e['kind'] == 'detonate':
            out.append(set(e.get('kinds') or ['poison', 'bleed', 'burn']))
    return out


def reachable(item, realm):
    return item['_cg'] <= realm and not item.get('thuoc') and 'di_bao' not in (item.get('tag') or []) and \
        any(r['kind'] in EASY and (r.get('minCg') or 0) <= realm for r in game['src'].get(item['id']) or [])


def own(school, item):
    place = schools[school].get('loc') or {}
    # Huyết tu là ma tu dùng máu nên món ma chung cũng là của mình.
    tags = set(place.get('tag') or []) | ({'ma'} if school == 'ma_huyet' else set())
    return bool(set(item.get('tag') or []) & tags or set(item.get('he') or []) & set(place.get('he') or [])
                or not place and (item.get('ngu_linh') or {}).get('loai') in (schools[school].get('ngu_linh') or []))


def names(ids):
    return ', '.join(items[i]['ten'] for i in ids)


def loops(school, realm, cell):
    """Vòng chiêu: chiêu chờ trạng thái mà bộ không tạo ra, và phái chưa có chiêu nào kiếm được."""
    used = [items[i] for i in cell['mon']]
    made = set().union(*[makes(i) for i in used]) if used else set()
    out = []
    for item in used:
        for want in needs(item):
            if not want & made:
                out.append(item['ten'] + ' cần ' + ' hoặc '.join(sorted(NAME.get(w, w) for w in want)) + ' mà bộ chưa có chiêu gây ra')
    pool = [i for i in items.values() if i.get('chieu') and own(school, i) and reachable(i, int(realm))]
    attack = [i for i in pool if (i['chieu'].get('dang') or 'cong') in ('cong', 'khong_che')]
    if not attack:
        out.append('phái chưa có chiêu đánh nào kiếm được')
    elif len(attack) < 3:
        out.append('phái mới có ' + str(len(attack)) + ' chiêu đánh kiếm được (' + ', '.join(i['ten'] for i in attack) + ')')
    return out


out = ['# Build mẫu theo trận thật cho 26 hướng tu (V8, game ' + result['game'] + ')', '',
       'Mỗi mẫu được dò rồi đo bằng hàm trận của game (`tools/mo_phong_mau`, mã game `' + result['ban'] + '`). Mẫu cũ và mẫu mới đánh cùng nhân vật, đối thủ, thế giới và seed. '
       'Đối thủ lúc đo là nửa danh sách chưa dùng khi dò, gồm kẻ địch thường và tinh anh cùng cảnh giới, đánh liền nhau.', '',
       'Mỗi ô ghi ba số: **hợp hệ và thể chất / phàm thể / phàm thể lệch hệ**, đơn vị % trận thắng. Dưới ' + str(STABLE) + '% ở một trong ba nhân vật thì ghi là chưa ổn định. '
       'Bộ dò chỉ xét một phần rất nhỏ các tổ hợp, nên không có căn cứ gọi mẫu nào là mạnh nhất.', '', '## Mẫu mới thắng bao nhiêu', '',
       '| Hướng tu | ' + ' | '.join(REALM) + ' |', '|---|' + '---|' * 6]
stable, weak, kept = Counter(), [], []
for school in order:
    cells = []
    for realm in map(str, range(6)):
        cell = result['phai'][school].get(realm)
        if not cell:
            cells.append('chưa đo')
            continue
        use = cell['do']['moi' if cell['dung'] else 'cu']
        ok = min(percent(use)) >= STABLE
        stable[realm] += ok
        cells.append(('**' + slash(use) + '**' if ok else slash(use)) + ('' if cell['dung'] else ' (mẫu cũ)'))
        if not cell['dung']:
            kept.append(schools[school]['ten'] + ' ' + REALM[int(realm)])
    out.append('| ' + schools[school]['ten'] + ' | ' + ' | '.join(cells) + ' |')
out += ['', 'In đậm là ổn định ở cả ba nhân vật. Số hướng tu ổn định theo cảnh giới: ' + ', '.join(REALM[int(r)] + ' ' + str(stable[r]) + '/' + str(len(order)) for r in map(str, range(6))) + '.']
if kept:
    out += ['', 'Giữ mẫu cũ vì mẫu mới không hơn ở phép thử quyết định: ' + ', '.join(kept) + '.']
if args.chi_so:
    more = json.loads(args.chi_so.read_text(encoding='utf-8'))
    out += ['', '## Chỉ số nhân vật ảnh hưởng thế nào', '', 'Bảng trên dùng nhân vật có 10 điểm mỗi chỉ số, bằng người mới vào game. Cùng mẫu mới, nâng cả năm chỉ số lên ' + str(more['cs']) + ':', '',
            '| Hướng tu | ' + ' | '.join(REALM[int(r)] for r in more['canhGioi']) + ' |', '|---|' + '---|' * len(more['canhGioi'])]
    for school in order:
        out.append('| ' + schools[school]['ten'] + ' | ' + ' | '.join('/'.join(map(str, more['phai'][school][r])) if r in more['phai'].get(school, {}) else 'chưa đo' for r in more['canhGioi']) + ' |')
out += ['', '## Trước và sau, từng cảnh giới', '']
for realm in map(str, range(6)):
    out += ['### ' + REALM[int(realm)], '', '| Hướng tu | Mẫu cũ | Mẫu mới | Chỉ dùng đồ dễ kiếm | Trận mỗi mẫu | Mẫu mới thua chủ yếu vì |', '|---|---|---|---|---|---|']
    for school in order:
        cell = result['phai'][school].get(realm)
        if not cell:
            continue
        old, new = cell['do']['cu'], cell['do']['moi']
        why = Counter()
        for x in new:
            why.update(x['ly'])
        has_old = any(x['tong'] for x in old)
        out.append('| ' + schools[school]['ten'] + ' | ' + (slash(old) if has_old else 'chưa có mẫu') + ' | ' + slash(new) + ' | ' + (slash(cell['do']['de']) if cell['do'].get('de') else 'như mẫu mới') + ' | ' + str(sum(x['n'] for x in new)) + ' | ' +
                   (', '.join(k + ' (' + str(v) + ')' for k, v in why.most_common(3)) or 'không thua') + ' |')
    out.append('')
out += ['## Món và vòng chiêu của từng hướng tu', '', 'Món đứng trước quan trọng hơn. "Khó kiếm" là món không tiệm thường nào bán và không kẻ địch thường nào hay rơi ở cảnh giới đó: chỉ có ở đấu giá, rơi hiếm, luyện chế hoặc sự kiện ngẫu nhiên. "Còn thiếu" là phần vòng chiêu chưa khép: chiêu mạnh thêm nhờ một trạng thái mà bộ không tạo ra, hoặc phái chưa có đủ chiêu đánh kiếm được ở cảnh giới đó.', '']
for school in order:
    out += ['### ' + schools[school]['ten'], '']
    for realm in map(str, range(6)):
        cell = result['phai'][school].get(realm)
        if not cell:
            continue
        line = '- **' + REALM[int(realm)] + ':** ' + names(cell['mon'])
        if cell.get('them'):
            line += '. Thêm khi còn ô: ' + names(cell['them'])
        if cell.get('khoKiem'):
            line += '. Khó kiếm: ' + ', '.join(items[i]['ten'] + (' (dùng tạm ' + items[swap]['ten'] + ')' if swap else '') for i, swap in cell['khoKiem'].items())
        missing = loops(school, realm, cell)
        if missing:
            line += '. Còn thiếu: ' + '; '.join(missing)
        out.append(line + '.')
    out.append('')
out += ['## Giới hạn', '',
        '- Mọi ô của cảnh giới đã thông, món đã lĩnh ngộ, không có bản mệnh, đan, bùa buff hay đồng đội. Riêng Phù tu có phù trong túi, Trận tu có trận bàn.',
        '- Đây là trận ép (`batBuoc`), và game không cho linh thú ra trận ép. Vì vậy số của Ngự thú, Khôi lỗi, Thi tu và Quỷ tu là số của nhân vật đánh một mình, chưa tính sức đồng hành. Ngự thú và Huyết tu từ Kết Đan tới Hóa Thần đã đo lại bằng trận thường ở `docs/v8-build-de-kiem.md`.',
        '- Ba nhân vật không chỉ khác thể chất: lúc đo, hợp hệ ở Hậu kỳ, phàm thể ở Sơ kỳ, phàm thể lệch hệ ở Đại viên mãn. Vì vậy đừng so ba số với nhau để kết luận về thể chất, chỉ so cùng một nhân vật giữa các mẫu.',
        '- Không gồm boss, Dị Bảo và món riêng của tông.', '- Hướng chính đạo không có đồ ma đạo, vì gắn vào là tỏa ma khí.',
        '- Mỗi ô đo 132 tới 388 trận một nhân vật, nên chênh nhau dưới khoảng 5 điểm thì coi như ngang.', '- Lượt đánh do máy đánh của game chọn. Người bấm giỏi có thể thắng nhiều hơn.',
        '- Cách xếp lưới cũng làm đổi kết quả. Thử ngày 2026-12-22 từ Kết Đan tới Hóa Thần, 78 ô, 3 nhân vật mỗi ô: nút Xếp theo mẫu trong mod thắng ngang cách xếp dùng để đo khi tính trung bình (chênh dưới 3 điểm ở mỗi cảnh giới), nhưng 40 trên 234 trường hợp riêng lẻ chênh hơn 10 điểm, có ô kém 29, có ô hơn 23.',
        '- Bảng nguồn món nói món có thể bán hoặc rơi ở đâu, không hứa tiệm gần bạn đang có.', '',
        'Số đo gốc: `docs/v2-matrix/' + args.ket_qua.name + '`. Kiểm trên game web thật: `npm run test:mau-phai:live`.']
args.ra.write_text('\n'.join(out) + '\n', encoding='utf-8')
print(dict(stable), 'giữ cũ', len(kept))
