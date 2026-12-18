"""Retain the old school sample where the candidate loses any paired win or gains none."""
import json
import sys
from pathlib import Path

rows, old, new, output = map(Path, sys.argv[1:])
old, new = [json.loads(p.read_bytes()) for p in (old,new)]
for school, stages in new['mau'].items():
    for level, proposed in stages.items():
        previous = old['mau'][school].get(level, [])
        if previous == proposed:
            continue
        comparisons = [json.loads((rows / f'{stage}-{school}.json').read_bytes())
                       for stage in ([0,1] if level == '1' else [level])]
        improved = False
        regressed = False
        for row in comparisons:
            a, b = row['variants'][:2]
            x, y = a['outcomes'], b['outcomes']
            lost = sum(i == 'W' and j != 'W' for i,j in zip(x,y))
            gained = sum(i != 'W' and j == 'W' for i,j in zip(x,y))
            regressed |= bool(lost or (x and not y))
            improved |= bool(gained or (not x and 'W' in y))
        if improved and not regressed:
            print(school, level, 'candidate')
            continue
        stages[level] = previous
        pool = new['ung'][school][level]
        for item, role in previous:
            if item not in new['it']:
                new['it'][item] = old['it'][item]
                new['src'][item] = old['src'][item]
            if not any(x[0] == item for x in pool):
                pool.append([item, role])
        print(school, level, 'baseline')
for key in old['combos']:
    before = old['combos'][key]['giaiDoan']
    after = new['combos'][key]['giaiDoan']
    for level, previous in before.items():
        if not previous.get('core'):
            continue
        target = after.setdefault(level, {'core': [], 'alternatives': []})
        for stage in ([0,1] if level == '1' else [level]):
            row = json.loads((rows / f'{stage}-{key}.json').read_bytes())
            x,y = [v['outcomes'] for v in row['variants'][:2]]
            if x and (not y or any(a=='W' and b!='W' for a,b in zip(x,y))):
                target['core'] = previous['core']
                print(key, level, 'baseline core')
                break
new['nguon'] += '; giữ mẫu cũ khi đối chứng giao chiến chưa đủ cải thiện theo tools/select_v2.py'
output.write_text(json.dumps(new, ensure_ascii=False, separators=(',',':')))
