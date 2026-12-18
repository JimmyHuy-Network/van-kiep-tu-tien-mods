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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', type=Path, nargs='?', default=DEFAULT)
    parser.add_argument('--items', type=Path)
    args = parser.parse_args()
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
    raw = args.file.read_bytes()
    data = json.loads(raw)
    print(data['game'], data['ngay'], 'SHA256', hashlib.sha256(raw).hexdigest())
    print('Giai đoạn | Phái có mẫu | ID mẫu | ID mẫu trống nguồn | ID ứng viên | Combo có lõi')
    for row in audit(data, catalog):
        print(*row, sep=' | ')
    print('Phàm Nhân dùng chung giai đoạn 1. Chưa xác minh đường kiếm, xếp ô hay thắng trận.')


if __name__ == '__main__':
    main()
