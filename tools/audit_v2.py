"""Read-only V8 coverage audit. Optional --items accepts wiki items.json or {items: [...]}.
Counts are distinct IDs within a stage. A source label never proves availability.
"""
import argparse
import hashlib
import json
from pathlib import Path

DEFAULT = Path(__file__).resolve().parents[1] / 'data/build-mauV2.json'
STAGES = ('Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần')


def audit(data, catalog=None):
    if data['schema'] != 2 or not data['mau'] or data['mau'].keys() != data['ung'].keys():
        raise ValueError('Expected schema 2 and matching mau/ung schools')
    for section in ('mau', 'ung'):
        for school, stages in data[section].items():
            if not set(stages) <= set('12345'):
                raise ValueError(f'Invalid stage in {section}/{school}')
    for stage, name in enumerate(STAGES, 1):
        key = str(stage)
        samples, candidates, pieces = set(), set(), set()
        schools = cores = 0
        for school, stages in data['mau'].items():
            sample = [iid for iid, role in stages.get(key, [])]
            pool = {iid for iid, role in data['ung'][school].get(key, [])}
            if len(sample) != len(set(sample)) or not set(sample) <= pool:
                raise ValueError(f'{school}/{key}: repeated sample or missing candidate')
            schools += bool(sample)
            samples.update(sample)
            candidates.update(pool)
        for combo in data['combos'].values():
            layout = combo['giaiDoan'].get(key, {})
            cores += bool(layout.get('core'))
            for group in ('core', 'alternatives'):
                pieces.update(iid for iid, role in layout.get(group, []))
        for iid in sorted(candidates | pieces):
            if not isinstance(data['it'].get(iid), list) or not isinstance(data['src'].get(iid), str):
                raise ValueError(f'{name}/{iid}: missing it or src entry')
            if catalog is not None:
                item = catalog.get(iid)
                if not item or item['l'] not in ('cong_phap', 'phap_khi') or type(item.get('c')) is not int or not 0 <= item['c'] <= stage:
                    raise ValueError(f'{name}/{iid}: unknown, wrong type or above stage')
        blank = sum(not data['src'][iid].strip() for iid in samples)
        yield name, schools, len(samples), blank, len(candidates), cores


def compare_content(content, catalog):
    kinds = {'cong_phap', 'phap_khi'}
    rows = [i for path, group in content.items() if path.startswith('/content/items/')
            and isinstance(group, list) for i in group if i.get('loai') in kinds]
    ids = {i['id'] for i in rows}
    if not ids or len(rows) != len(ids) or ids != {k for k, v in catalog.items() if v['l'] in kinds}:
        raise ValueError('Empty, duplicate or mismatched equipment IDs')
    fields = {'ten': 't', 'loai': 'l', 'pham_cap': 'p', 'canh_gioi': 'c',
              'he': 'h', 'hinh': 'hinh', 'gia': 'g', 'thuoc': 'th'}
    omitted = set()
    for item in rows:
        iid = item['id']
        wiki = catalog[iid]
        for key, short in fields.items():
            if item.get(key) != wiki.get(short):
                raise ValueError(f'{iid}: mismatch {key}')
        for key in ('uy', 'hoi', 'phi'):
            if (item.get('chieu') or {}).get(key) != (wiki.get('ch') or {}).get(key):
                raise ValueError(f'{iid}: mismatch chieu.{key}')
        tags = set(item.get('tag') or [])
        other = set(wiki.get('tag') or [])
        if tags != other:
            if tags - other != {'chi_khai_bao'} or other - tags:
                raise ValueError(f'{iid}: mismatch tag')
            omitted.add(iid)
    return len(rows), omitted


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', type=Path, nargs='?', default=DEFAULT)
    parser.add_argument('--items', type=Path)
    parser.add_argument('--content', type=Path, help='Public game content JSON to compare with --items')
    args = parser.parse_args()
    if args.content and not args.items:
        parser.error('--content requires --items')
    catalog = None
    if args.items:
        raw = args.items.read_bytes()
        items = json.loads(raw)
        if isinstance(items, dict):
            items = items['items']
        catalog = {item['id']: item for item in items}
        if len(catalog) != len(items):
            raise ValueError('Duplicate catalog ID')
        print('items SHA256', hashlib.sha256(raw).hexdigest())
    if args.content:
        raw = args.content.read_bytes()
        count, omitted = compare_content(json.loads(raw), catalog)
        print('content SHA256', hashlib.sha256(raw).hexdigest())
        print(count, 'equipment IDs checked, wiki missing chi_khai_bao:', len(omitted))
    raw = args.file.read_bytes()
    data = json.loads(raw)
    if args.content:
        print('chi_khai_bao in V2 (verify special source):', *sorted(omitted.intersection(data['it'])))
    print(data['game'], data['ngay'], 'SHA256', hashlib.sha256(raw).hexdigest())
    print('Giai đoạn | Phái có mẫu | ID mẫu | ID mẫu trống nguồn | ID ứng viên | Combo có lõi')
    for row in audit(data, catalog):
        print(*row, sep=' | ')
    print('Phàm Nhân dùng chung giai đoạn 1. Chưa xác minh đường kiếm, xếp ô hay thắng trận.')


if __name__ == '__main__':
    main()
