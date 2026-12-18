"""Summarize only paired runnable layouts. All unmatched cells remain in the archive."""
from collections import Counter
import gzip
import json
import sys

with gzip.open(sys.argv[1], 'rt', encoding='utf-8') as archive:
    rows = [json.loads(line) for line in archive]
print('| Cấp | Ca | Địch | Có FIT cũ / thuận / đảo | Trận ghép cặp | Thắng cũ / thuận / đảo | Kèo mất / thêm trận thắng (thuận) |')
print('|---|---:|---:|---|---:|---|---|')
for stage in range(6):
    stage_rows = [r for r in rows if r['stage'] == stage]
    if not stage_rows:
        continue
    counts = [sum(bool(r['variants'][i]['plan']) for r in stage_rows) for i in range(3)]
    pairs = [r for r in stage_rows if all(v['plan'] for v in r['variants'])]
    stats = [Counter(''.join(r['variants'][i]['outcomes'] for r in pairs)) for i in range(3)]
    lost = gained = 0
    for r in pairs:
        a,b = [v['outcomes'] for v in r['variants'][:2]]
        lost += sum(x=='W' and y!='W' for x,y in zip(a,b))
        gained += sum(x!='W' and y=='W' for x,y in zip(a,b))
    print(f"| {stage} | {len(stage_rows)} | {len(stage_rows[0]['foes'])} | "
          f"{' / '.join(map(str,counts))} | {sum(stats[0].values())} | "
          f"{' / '.join(str(stat['W']) for stat in stats)} | {lost} / {gained} |")
