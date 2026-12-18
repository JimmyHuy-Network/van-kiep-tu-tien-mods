"""Run with python3 tests/test_audit_v2.py."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from audit_v2 import audit, DEFAULT, compare_content


class Coverage(unittest.TestCase):
    def test_public_catalog_parity(self):
        item = dict(id='a', loai='phap_khi', hinh=['XX'], tag=['chi_khai_bao'],
                    thuoc='sect', chieu={'phi': 3})
        wiki = dict(id='a', l='phap_khi', hinh=['XX'], th='sect', ch={'phi': 3})
        path = '/content/items/test.yaml'
        self.assertEqual(compare_content({path: [item]}, {'a': wiki}), (1, {'a'}))
        for rows in ([], [item, item], [dict(item, hinh=['X'])], [dict(item, thuoc='other')],
                     [dict(item, tag=['other'])], [dict(item, chieu={'phi': 2})]):
            with self.assertRaises(ValueError):
                compare_content({path: rows}, {'a': wiki})

    def test_current_data(self):
        self.assertEqual(len(list(audit(json.loads(DEFAULT.read_bytes())))), 5)

    def test_sparse_generation_and_catalog(self):
        item = dict(id='abc', l='cong_phap', t='ABC', ph=['kiem'], h=[], p=1, c=1,
                    bd=['Tu luyện +5%'])
        with tempfile.TemporaryDirectory() as tmp:
            wiki, output = Path(tmp)/'wiki.json', Path(tmp)/'generated.json'
            wiki.write_text(json.dumps(dict(items=[item], tm={'list': []}, sets=[])))
            command = [sys.executable, ROOT/'tools/htt_v8/gen_build_mau.py', wiki, output,
                       '2026-01-01', '--game', '1.2.3']
            subprocess.run(command, check=True)
            raw = output.read_bytes()
            subprocess.run(command, check=True)
            self.assertEqual(raw, output.read_bytes())
        data = json.loads(raw)
        self.assertEqual(data['game'], '1.2.3')
        self.assertIn('SHA256', data['nguon'])
        rows = list(audit(data, {'abc': item}))
        self.assertEqual([r[2] for r in rows], [1, 0, 0, 0, 0])
        for catalog in [{}, {'abc': dict(item, c=None)}, {'abc': dict(item, c=2)},
                        {'abc': dict(item, l='other')}]:
            with self.assertRaises(ValueError):
                list(audit(data, catalog))
        data['mau']['kiem']['1'] *= 2
        with self.assertRaises(ValueError):
            list(audit(data))


if __name__ == '__main__':
    unittest.main()
