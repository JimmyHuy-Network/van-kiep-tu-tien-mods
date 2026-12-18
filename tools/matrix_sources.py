"""Index possible sources only. Conditions are partial, never proof of access or stock.

Usage: python3 tools/matrix_sources.py wiki.json content.json old.json new.json
The content input is a mapping from /content/... paths to parsed game records.
Each reference retains the record ID and selected constraints along its path.
"""
import json
import sys
from pathlib import Path


def core_ids(build):
    if build['schema'] != 2:
        raise ValueError('Expected schema 2')
    for stages in build['mau'].values():
        for rows in stages.values():
            for iid, role in rows:
                yield iid
    for key, combo in build['combos'].items():
        if key != combo['id']:
            raise ValueError(key)
        for stage in combo['giaiDoan'].values():
            for iid, role in stage.get('core', []):
                yield iid


def references(node, guards=()):
    if isinstance(node, list):
        for child in node:
            yield from references(child, guards)
    elif isinstance(node, dict):
        local = {k: node[k] for k in ('requires', 'if', 'limits', 'tags',
                 'canh_gioi', 'nguon', 'linh_thach', 'chu', 'gia') if k in node}
        if local:
            guards += (local,)
        for key, child in node.items():
            if key in ('roi_quy', 'add_item', 'ra', 'mua') and isinstance(child, str):
                yield child, key, guards
            elif key == 'mua' and isinstance(child, dict) and 'id' in child:
                yield child['id'], key, guards + ({'gia': child.get('gia')},)
            elif isinstance(child, (list, dict)):
                yield from references(child, guards)


def matrix(wiki, content, *builds):
    ids = sorted({iid for build in builds for iid in core_ids(build)})
    items = {i['id']: i for i in wiki['items']}
    result = {}
    for iid in ids:
        item = items.get(iid, {})
        result[iid] = dict(theoryOnly=True, wiki=item.get('s', []),
                           live=False, refs=[])
    for path, records in content.items():
        if not path.startswith('/content/') or not isinstance(records, list):
            continue
        for row in records:
            if not isinstance(row, dict):
                continue
            rid = row.get('id')
            if path.startswith('/content/items/'):
                if rid in result:
                    entry = result[rid]
                    entry.update(live=True, realm=row.get('canh_gioi'),
                                 kind=row.get('loai'), sect=row.get('thuoc'),
                                 tags=row.get('tag', []))
                continue
            for iid, action, guards in references(row):
                if iid in result:
                    ref = [rid or path, action, guards]
                    if ref not in result[iid]['refs']:
                        result[iid]['refs'].append(ref)
    return result


if __name__ == '__main__':
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    args = [json.loads(Path(path).read_text(encoding='utf-8')) for path in sys.argv[1:]]
    print(json.dumps(matrix(*args), ensure_ascii=False, separators=(',', ':')))
