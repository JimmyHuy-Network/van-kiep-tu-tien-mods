"""Pack completed checkpoint rows in deterministic order and report coverage."""
import argparse
from collections import Counter
import gzip
import json
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('checkpoints', type=Path)
parser.add_argument('archive', type=Path)
args = parser.parse_args()
rows = [json.loads(path.read_bytes()) for path in sorted(args.checkpoints.glob('*.json'))]
payload = ''.join(json.dumps(row, ensure_ascii=False, separators=(',', ':'))+'\n' for row in rows)
args.archive.write_bytes(gzip.compress(payload.encode(), mtime=0))
for stage in range(6):
    cells = [row for row in rows if row['stage'] == stage]
    if not cells:
        continue
    print(stage, len(cells), len(cells[0]['foes']),
          [(sum(bool(row['variants'][i]['plan']) for row in cells),
            dict(Counter(''.join(row['variants'][i]['outcomes'] for row in cells))))
           for i in range(3)])
