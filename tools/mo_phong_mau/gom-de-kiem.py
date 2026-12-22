"""Gom số đo của Build đồ dễ kiếm.

python3 tools/mo_phong_mau/gom-de-kiem.py ke /tmp/ke.jsonl --ra docs/v2-matrix/ke-tiem-0.3.4b.json
    Gom kết quả viec/ke-tiem.cjs: trung bình mỗi năm bao nhiêu tiệm cố định bán món đó, và món bán sẵn quanh năm.
python3 tools/mo_phong_mau/gom-de-kiem.py so /tmp/day.jsonl /tmp/de.jsonl --mau /tmp/de.json --ra docs/v2-matrix/de-kiem-0.3.4b.json
    Gom kết quả viec/so-dai.cjs: so mẫu dễ kiếm với mẫu đầy đủ theo cặp cùng lưới, chấm luật chọn mặc định (docs/v8-build-de-kiem.md).
"""
import argparse
import json
import random
from collections import Counter, defaultdict
from pathlib import Path

GOC = Path(__file__).resolve().parents[2]
NGUONG = 0.5   # tiệm mỗi năm trên toàn bản đồ, xem docs/v8-build-de-kiem.md


def doc(path):
    rows = [json.loads(line) for line in Path(path).read_text(encoding='utf-8').splitlines() if line]
    bad = [r['name'] for r in rows if r.get('err')]
    if bad:
        raise SystemExit('còn việc lỗi, chạy lại: ' + ', '.join(bad))
    return {r['name']: r['r'] for r in rows}


def ke(args):
    rows = list(doc(args.vao).values())
    years = sum(r['soNam'] for r in rows)
    count = defaultdict(Counter)
    for r in rows:
        for item, shops in r['dem'].items():
            count[item].update(shops)
    first = rows[0]
    out = {
        'game': args.game,
        'luot': {'kiep': len(rows), 'nam': years, 'capNoiTiem': first['cap'], 'noi': first['noi']},
        'nguong': NGUONG,
        # id tiệm: [tên, số nơi có tiệm, điều kiện vào]
        'tiem': dict(sorted(first['soNoi'].items())),
        # món: [số tiệm bán mỗi năm, {tiệm: phần trăm số lần gặp}]
        'ke': {i: [round(sum(c.values()) / years, 2), {s: round(100 * n / sum(c.values())) for s, n in c.most_common(4)}] for i, c in sorted(count.items())},
        # món bán sẵn: [[tiệm, số nơi, giá ghi sẵn, điều kiện]]
        'coDinh': dict(sorted(first['coDinh'].items())),
    }
    head = json.dumps({k: v for k, v in out.items() if k not in ('ke', 'coDinh', 'tiem')}, ensure_ascii=False)[1:-1]
    parts = ['{' + head]
    for key in ('tiem', 'ke', 'coDinh'):
        parts.append(f'"{key}": {{\n' + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in out[key].items()) + '\n}')
    args.ra.write_text(',\n'.join(parts) + '}\n', encoding='utf-8')
    easy = [i for i, v in out['ke'].items() if v[0] >= NGUONG]
    print(len(out['ke']), 'món có lên kệ,', len(easy), 'món dễ kiếm theo kệ,', len(out['coDinh']), 'món bán sẵn')


CHINH = 30      # trận mỗi chuỗi chính
NGUONG_GIAM = 10   # điểm phần trăm được phép giảm
HE = ('hợp', 'thường', 'lệch')
CHUC = {
    'ma_huyet': {'tran': 'nâng trần huyết nguyên', 'chong': 'chồng chảy máu', 'no': 'nổ chảy máu', 'nap': 'nạp ma niệm', 'dot': 'đốt ma niệm', 'tieu': 'tiêu huyết nguyên'},
    'ngu_thu': {'khe': 'tâm pháp mở Kết khế thú', 'lenh': 'chiêu lệnh cho thú'},
}


def tb(xs):
    xs = list(xs)
    return sum(xs) / len(xs)


def thang(m):
    return tb(100 * (c['s'].count('T') + c['s'].count('c')) / CHINH for c in m['chinh'])


def ha(m):
    return tb(100 * c['s'].count('T') / CHINH for c in m['chinh'])


def cu(m):
    return 100 * m['cu'].count('1') / len(m['cu'])


def con_song(m, n):
    return tb(100 * (not (c['chet'] and len(c['s']) <= n)) for c in m['lien'])


def chenh(cap, ham):
    """Mức chênh của mẫu dễ kiếm so với mẫu đầy đủ và khoảng tin cậy 95%, lấy lại mẫu theo lưới."""
    d = [ham(b) - ham(a) for a, b in cap]
    rnd = random.Random(20261222)
    lan = sorted(tb(rnd.choices(d, k=len(d))) for _ in range(10000))
    return [round(x, 1) for x in (tb(d), lan[249], lan[9749])]


def tom(ms):
    chinh = [c for m in ms for c in m['chinh']]
    out = {
        'thang': tb(map(thang, ms)), 'ha': tb(map(ha, ms)),
        'song10': tb(con_song(m, 10) for m in ms), 'song20': tb(con_song(m, 20) for m in ms),
        'namNghi': tb(10 * c['nam'] / CHINH for c in chinh), 'lanNghi': tb(10 * c['nghi'] / CHINH for c in chinh),
        'mauCuoi': tb(100 * c['mau'] for c in chinh), 'hiep': tb(c['hiep'] for c in chinh),
        'vuotTran': tb(100 * c['vuot'] for c in chinh), 'matKiem': tb(100 * c['mk'] for c in chinh),
        'tieuHuyet': tb(100 * c['hn'] for c in chinh), 'dotMa': tb(100 * c['dot'] for c in chinh),
        'thuRa': tb(c['ra'] for c in chinh), 'thuCon': tb(c['con'] for c in chinh), 'lenh': tb(100 * c['lenh'] for c in chinh),
        'thieu': tb(len(m['thieu']) for m in ms),
    }
    if all('cu' in m for m in ms):
        out['cu'] = tb(map(cu, ms))
    return {k: round(v, 1) for k, v in out.items()}


def dich_thua(luoi, foes, ten_dich, ten):
    """Tỷ lệ thắng theo từng đối thủ của chuỗi chính."""
    dem = defaultdict(lambda: [0, 0, 0])
    for g in luoi.values():
        for j, thu_tu in enumerate(g['doi']):
            for i, f in enumerate(thu_tu):
                d = dem[foes[f]]
                d[0] += 1
                for at, t in ((1, 'day'), (2, ten)):
                    d[at] += g['mau'][t]['chinh'][j]['s'][i:i + 1] in ('T', 'c')
    rows = [[ten_dich.get(f, f), n, round(100 * a / n), round(100 * b / n)] for f, (n, a, b) in dem.items()]
    return sorted(rows, key=lambda x: (x[3] - x[2], x[0]))


def so(args):
    tiem = json.loads((GOC / 'docs/v2-matrix/ke-tiem-0.3.4b.json').read_text(encoding='utf-8'))
    de = lambda i: i in tiem['coDinh'] or tiem['ke'].get(i, [0])[0] >= tiem['nguong']
    day = json.loads((GOC / 'data/build-mauV2.json').read_text(encoding='utf-8'))['tran']
    mau = json.loads(args.mau.read_text(encoding='utf-8'))
    foes, ten_dich, nhom, o = {}, {}, {}, defaultdict(dict)
    for path in args.vao:
        for r in doc(path).values():
            cell = f"{r['k']}{r['r']}"
            ten_dich.update(r.get('tenDich') or {})
            nhom[cell] = (r.get('nhom') or {}).get(args.ten) or nhom.get(cell)
            if foes.setdefault(cell, r['foes']) != r['foes']:
                raise SystemExit('hai lần đo khác danh sách đối thủ: ' + cell)
            for g in r['ra']:
                at = o[cell, r['ten'], g['thu']].setdefault(g['luoi'], {'doi': g['doi'], 'mau': {}})
                if at['doi'] != g['doi'] or any(at['mau'].setdefault(t, m) != m for t, m in g['mau'].items()):
                    raise SystemExit(f"cùng lưới, cùng seed mà số khác nhau: {cell} {r['ten']} lưới {g['luoi']}")
    out = {'game': args.game, 'nguongGiam': NGUONG_GIAM, 'o': {}}
    for cell in sorted({k[0] for k in o}):
        ten = args.ten
        mon = {'day': day[cell[:-1]][cell[-1]]['mon'], ten: (mau.get(cell) or {}).get(ten)}
        kq = out['o'][cell] = {'mon': mon[ten], 'nhom': nhom[cell], 'kho': {}, 'so': [], 'xet': []}
        for t, ds in mon.items():
            if ds:
                kq['kho'][t] = {'chinh': [m[0] for m in ds if not de(m[0]) and not (len(m) > 4 and m[4])], 'them': [m[0] for m in ds if not de(m[0]) and len(m) > 4 and m[4]]}
        for he in HE:
            for thu in (0, 1, 5):
                luoi = o.get((cell, he, thu))
                if not luoi:
                    continue
                cap = [(g['mau']['day'], g['mau'].get(ten)) for g in luoi.values()]
                row = {'he': he, 'thu': thu, 'luoi': len(cap), 'tran': 2 * CHINH * len(cap), 'day': tom([a for a, _ in cap])}
                if mon[ten]:
                    if not all(b for _, b in cap):
                        raise SystemExit(f'{cell} {he}: thiếu số đo của mẫu {ten}')
                    row.update(de=tom([b for _, b in cap]), chenh={'thang': chenh(cap, thang), 'ha': chenh(cap, ha)}, luoiKem=sum(thang(b) < thang(a) for a, b in cap), dich=dich_thua(luoi, foes[cell], ten_dich, ten))
                    if thu != 5:
                        row['chenh']['cu'] = chenh(cap, cu)
                    row['thuVang'] = sum(x['ra'] > 0 and y['ra'] < min(x['ra'], 1) - 1e-9 for a, b in cap for x, y in zip(a['chinh'], b['chinh']))
                kq['so'].append(row)
        if mon[ten]:
            kq['xet'] = xet(cell, kq)
            kq['macDinh'] = all(x[1] for x in kq['xet'])
    args.ra.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for cell, kq in out['o'].items():
        print(cell, 'món chính khó kiếm', {t: len(v['chinh']) for t, v in kq['kho'].items()}, '' if not kq['xet'] else 'ĐẠT' if kq['macDinh'] else 'KHÔNG ĐẠT')
        for r in kq['so']:
            print(' ', r['he'], 'thú', r['thu'], 'đầy đủ', r['day']['thang'], *(['dễ kiếm', r['de']['thang'], 'chênh', r['chenh']] if 'de' in r else []))
        for dk, dat, txt in kq['xet']:
            print('   ', '✓' if dat else '✗', dk, txt)


def xet(cell, kq):
    """Luật ở Phần 2 của docs/v8-build-de-kiem.md. Trả về [điều kiện, đạt, số đo]."""
    huyet = cell.startswith('ma_huyet')
    hop = [r for r in kq['so'] if r['he'] == 'hợp']
    out = []
    for r in hop:
        chuong = f", chuồng {r['thu']} thú" if r['thu'] else ''
        for khoa, ten in (('thang', 'Tỷ lệ thắng'), ('ha', 'Tỷ lệ hạ được địch')) + ((('cu', 'Tỷ lệ thắng, phép đo cũ'),) if huyet else ()):
            d, lo, hi = r['chenh'][khoa]
            out.append([f'{ten} hợp hệ{chuong}: giảm không quá {NGUONG_GIAM} điểm', d >= -NGUONG_GIAM, f'chênh {d:+}'])
            out.append([f'{ten} hợp hệ{chuong}: cận xấu của khoảng tin cậy 95% trong {NGUONG_GIAM} điểm', lo >= -NGUONG_GIAM, f'từ {lo:+} tới {hi:+}'])
    thieu = [v for k, v in CHUC[cell[:-1]].items() if k not in kq['nhom']]
    out.append(['Đủ món cho từng chức năng của phái', not thieu, 'thiếu ' + ', '.join(thieu) if thieu else 'đủ ' + str(len(CHUC[cell[:-1]]))])
    if huyet:
        out.append(['Tiêu huyết nguyên ở ít nhất nửa số trận', hop[0]['de']['tieuHuyet'] >= 50, f"{hop[0]['de']['tieuHuyet']}%"])
        a, b = hop[0]['day']['vuotTran'], hop[0]['de']['vuotTran']
        out.append(['Lượt vượt trần ma niệm không cao hơn mẫu đầy đủ quá 10 điểm', b - a <= 10, f'{a}% và {b}%'])
    else:
        out.append(['Thú ra trận ở mọi trận mà mẫu đầy đủ đưa được thú ra', not sum(r['thuVang'] for r in hop), f"{sum(r['thuVang'] for r in hop)} chuỗi vắng thú"])
        out.append(['Dùng chiêu lệnh cho thú ở ít nhất nửa số trận', all(r['de']['lenh'] >= 50 for r in hop), ', '.join(f"{r['de']['lenh']}%" for r in hop)])
    a, b = (len(kq['kho'][t]['chinh']) for t in kq['kho'])
    out.append(['Món chính khó kiếm ít hơn mẫu đầy đủ', b < a, f'{b} so với {a}'])
    return out


parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sub = parser.add_subparsers(dest='viec', required=True)
p = sub.add_parser('ke')
p.add_argument('vao', type=Path)
p.add_argument('--game', default='0.3.4b index-CC67sGJg.js')
p.add_argument('--ra', type=Path, required=True)
p.set_defaults(ham=ke)
p = sub.add_parser('so')
p.add_argument('vao', type=Path, nargs='+')
p.add_argument('--mau', type=Path, required=True, help='Tệp MAU đã đưa cho so-dai.cjs')
p.add_argument('--ten', default='de', help='Tên mẫu dễ kiếm trong tệp MAU')
p.add_argument('--game', default='0.3.4b index-CC67sGJg.js')
p.add_argument('--ra', type=Path, required=True)
p.set_defaults(ham=so)
args = parser.parse_args()
args.ham(args)
