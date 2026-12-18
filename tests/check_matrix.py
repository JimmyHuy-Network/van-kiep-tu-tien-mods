"""Check coverage and pairing of offline duel outputs, without inferring legality or wins."""
import argparse
import json
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def ids(data, key, stage):
    level = str(max(stage, 1))
    if key in data['mau']:
        rows = data['mau'][key].get(level, [])
    else:
        rows = data['combos'].get(key, {}).get('giaiDoan', {}).get(level, {}).get('core', [])
    return list(dict.fromkeys(row[0] for row in rows))


def check_variant(v, expected, count):
    require(v['ids'] == expected, 'wrong item order or duplicate IDs')
    plan, omitted = v['plan'], v['omitted']
    require(isinstance(plan, list) and isinstance(omitted, dict), 'invalid plan or omissions')
    placed = [p['item'] for p in plan]
    require(sorted(placed + list(omitted)) == sorted(expected), 'plan and omissions must partition IDs')
    require(all(isinstance(r, str) and r.strip() for r in omitted.values()), 'missing omission reason')
    for p in plan:
        require(all(type(p[k]) is int for k in ('x', 'y', 'xoay')) and p['xoay'] in range(4),
                f"invalid placement for {p['item']}")
    if not plan:
        require(isinstance(v.get('reason'), str) and v['reason'].strip(), 'empty plan without reason')
        count = 0
    outcomes, rounds = v['outcomes'], v['rounds']
    require(isinstance(outcomes, str) and len(outcomes) == count and set(outcomes) <= set('WLDUTF'),
            'invalid outcomes or incomplete run')
    require(isinstance(rounds, list) and len(rounds) == count and
            all(type(n) is int and n >= 0 for n in rounds), 'invalid rounds')


def check(directory, old, new):
    keys = set(new['mau']) | set(new['combos'])
    require(len(keys) == 65 and all(old[k].keys() <= new[k].keys() for k in ('mau', 'combos')),
            'expected 65 schools and combos covering the old catalog')
    files = {f'{s}-{k}.json' for s in range(6) for k in keys}
    actual = {p.name for p in directory.glob('*.json')}
    require(actual == files, f'file mismatch: {sorted(actual ^ files)[:5]}')
    for stage in range(6):
        foes = None
        for key in sorted(keys):
            path = directory / f'{stage}-{key}.json'
            label = path.name
            try:
                row = json.loads(path.read_text(encoding='utf-8'))
                require(row['stage'] == stage and row['key'] == key, 'wrong stage or key')
                if foes is None:
                    foes = row['foes']
                    require(isinstance(foes, list) and foes and
                            all(isinstance(x, str) and x for x in foes) and len(set(foes)) == len(foes),
                            'expected distinct enemy IDs')
                require(row['foes'] == foes and row['seeds'] == [1, 2], 'different foes or seeds')
                variants = row['variants']
                require(isinstance(variants, list) and len(variants) == 3, 'expected old, new, reverse')
                for name, variant, data in zip(('old', 'new', 'reverse'), variants, (old, new, new)):
                    label = f'{path.name}/{name}'
                    check_variant(variant, ids(data, key, stage), 2 * len(foes))
            except (ValueError, KeyError, TypeError) as exc:
                raise ValueError(f'{label}: {exc}') from exc
    return len(files)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('old_json', type=Path)
    parser.add_argument('new_json', type=Path)
    args = parser.parse_args()
    try:
        n = check(args.directory, *(json.loads(p.read_text(encoding='utf-8'))
                                    for p in (args.old_json, args.new_json)))
    except (OSError, ValueError, KeyError, TypeError) as exc:
        parser.error(str(exc))
    print(f'OK: {n} files, {3*n} variants')
