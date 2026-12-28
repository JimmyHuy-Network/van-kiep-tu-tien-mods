"""python3 -m unittest discover -s tools/mo_phong_mau"""
import json
import runpy
import unittest
from pathlib import Path

HERE = Path(__file__).parent
gom = runpy.run_path(str(HERE / 'gom-de-kiem.py'))


def chuoi(thu, chet=False):
    return {'s': 'T' * len(thu), 'chet': chet, 'thuRa': thu}


class Gate(unittest.TestCase):
    def dem(self, a, b):
        them = chuoi([1, 1])
        return gom['dem_thu']([({'chinh': [a, them]}, {'chinh': [b, them]})], 'chinh', 2)

    def test_cung_trung_binh(self):
        self.assertEqual(self.dem(chuoi([1, 1]), chuoi([0, 2]))['vang'], 1)
        self.assertEqual(self.dem(chuoi([2, 2]), chuoi([1, 3]))['itHon'], 1)

    def test_chet_som(self):
        self.assertEqual(self.dem(chuoi([1, 1]), chuoi([1], True)),
                         {'vang': 0, 'itHon': 0, 'chung': 3, 'catDay': 0, 'catDe': 1})
        self.assertEqual(self.dem(chuoi([1], True), chuoi([0, 0])),
                         {'vang': 1, 'itHon': 0, 'chung': 3, 'catDay': 1, 'catDe': 0})

    def test_thieu_du_lieu(self):
        with self.assertRaises(ValueError):
            self.dem(chuoi([1, 1]), {'s': 'TT', 'ra': 1})
        with self.assertRaises(ValueError):
            self.dem(chuoi([1, 1]), chuoi([1]))

    def test_suc_tru(self):
        o = json.loads((HERE / '../../docs/v2-matrix/de-kiem-0.3.4b.json').read_text())['o']
        for cell in ('ma_huyet4', 'ma_huyet5'):
            self.assertTrue(all(x[1] for x in gom['xet'](cell, o[cell])))
        kq = o['ngu_thu3']
        for row in kq['so']:
            row['thuTran'] = {'chinh': {'vang': 0, 'itHon': 0}, 'lien': {'vang': 0, 'itHon': 0}}
        self.assertTrue(any('10 trận' in x[0] and '5 thú' in x[0] and not x[1]
                            for x in gom['xet']('ngu_thu3', kq)))
