"""Gom số đo của Build đồ dễ kiếm.

python3 tools/mo_phong_mau/gom-de-kiem.py ke /tmp/ke.jsonl --ra docs/v2-matrix/ke-tiem-0.3.4b.json
    Gom kết quả viec/ke-tiem.cjs: trung bình mỗi năm bao nhiêu tiệm cố định bán món đó, và món bán sẵn quanh năm.
python3 tools/mo_phong_mau/gom-de-kiem.py mau /tmp/hoan.jsonl --ra /tmp/de.json
    Đổi kết quả viec/hoan-de.cjs thành mẫu cùng dạng với data/build-mauV2.json, để đưa cho viec/so-dai.cjs (biến MAU).
python3 tools/mo_phong_mau/gom-de-kiem.py so /tmp/day.jsonl /tmp/de.jsonl --mau /tmp/de.json --ra docs/v2-matrix/de-kiem-0.3.4b.json
    Gom kết quả viec/so-dai.cjs: so mẫu dễ kiếm với mẫu đầy đủ theo cặp cùng lưới, chấm luật chọn mặc định (docs/v8-build-de-kiem.md).
    --lan1 nhận tệp kết quả của một lần đo trước, để tài liệu ghi cả hai lần cạnh nhau.
python3 tools/mo_phong_mau/gom-de-kiem.py bang docs/v2-matrix/de-kiem-0.3.4b.json --mon /tmp/mon.json --ra docs/v8-build-de-kiem.md
    Viết lại các bảng kết quả trong tài liệu, giữa hai dấu <!-- bang --> và <!-- /bang -->. mon.json xuất bằng xuat-mon.cjs.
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


YEU = -0.07      # món thay làm điểm dò giảm quá mức này (khoảng 10 điểm tỷ lệ thắng) thì không ghi
THU_TU = ['khe', 'lenh', 'tran', 'no', 'dot', 'tieu', 'chong', 'nap']   # một món giữ nhiều chức năng thì ghi chức năng hiếm món nhất


def mau(args):
    out = {}
    for r in doc(args.vao).values():
        # Món của mẫu đầy đủ: không kém thì nên dùng ngay khi đang có, kém ít thì xếp chung với món thay.
        hon, tam = defaultdict(list), defaultdict(list)
        for h, (cho, d) in sorted(r['hon'].items(), key=lambda x: -x[1][1]):
            (hon if d >= 0 else tam)[cho].append((h, d))
        hon = defaultdict(list, {cho: [h for h, _ in xs] for cho, xs in hon.items()})
        da_dung = {h for xs in hon.values() for h in xs}   # mỗi món chỉ đứng ở một chỗ
        rows = []
        for i, vai, chuc in r['mon']:
            thay = dict(sorted([*r['thay'].get(i, []), *tam[i]], key=lambda x: -x[1]))
            thay = [x for x, d in thay.items() if d >= YEU and x not in da_dung][:5]
            rows.append([i, vai, next((n for n in THU_TU if n in chuc), ''), thay, 0, hon[i]] if hon[i] else [i, vai, next((n for n in THU_TU if n in chuc), ''), thay])
        rows += [[i, vai, '', [], 1] for i, vai in r['them']]
        out[f"{r['k']}{r['r']}"] = {'de': rows}
    args.ra.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print({k: len(v['de']) for k, v in out.items()})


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


def nguon_do(tiem, item_id):
    """Nguồn đo bằng hàm bày kệ của game (ke-tiem-0.3.4b.json). Rỗng khi món không phải đồ dễ kiếm."""
    ra = []
    muc, noi = tiem['ke'].get(item_id, [0, {}])
    if muc >= tiem['nguong']:
        # Vạn Bảo, Hắc thị… có vài id khác nhau cùng một tên.
        ten = Counter()
        for s, phan in noi.items():
            ten[tiem['tiem'][s][0]] += phan
        ra.append('Tiệm: ' + ', '.join(t for t, _ in ten.most_common(3)) + ' (cả bản đồ khoảng ' + f'{muc:.1f}'.replace('.', ',') + ' tiệm mỗi năm)')
    # Chợ của tộc yêu và tiệm riêng của đường tà có điều kiện vào: chỉ ghi khi không còn tiệm nào khác, và ghi rõ.
    san = tiem['coDinh'].get(item_id, [])
    mo = [x for x in san if not tiem['tiem'][x[0]][2]]
    if mo or (san and not ra):
        ra.append('Bán sẵn: ' + ', '.join(f"{tiem['tiem'][s][0]} ({n} nơi" + (f', {gia} linh thạch' if gia else '') + ('' if mo else ', có điều kiện vào') + ')' for s, n, gia, _ in (mo or san)[:2]))
    return '; '.join(ra)


def dem_thu(cap, phep, so_tran):
    """Hai mẫu dùng chung lịch đối thủ. Chỉ so phần cả hai đã chơi, kể cả trận chết."""
    vang = it_hon = chung = cat_day = cat_de = 0
    for day, de in cap:
        if len(day[phep]) != 2 or len(de[phep]) != 2:
            raise ValueError('thiếu chuỗi ' + phep)
        for a, b in zip(day[phep], de[phep]):
            for c in (a, b):
                n = len(c['s'])
                if not (0 < n <= so_tran) or (n < so_tran and not c['chet']):
                    raise ValueError('chuỗi thiếu trận không rõ lý do')
                if len(c.get('thuRa', [])) != n or any(type(x) is not int or x < 0 for x in c['thuRa']):
                    raise ValueError('cần đo lại thuRa từng trận bằng so-dai.cjs')
            cat_day += so_tran - len(a['s'])
            cat_de += so_tran - len(b['s'])
            chung += min(len(a['s']), len(b['s']))
            for x, y in zip(a['thuRa'], b['thuRa']):
                vang += x > 0 and y == 0
                it_hon += 0 < y < x
    return {'vang': vang, 'itHon': it_hon, 'chung': chung, 'catDay': cat_day, 'catDe': cat_de}


def so(args):
    tiem = json.loads((GOC / 'docs/v2-matrix/ke-tiem-0.3.4b.json').read_text(encoding='utf-8'))
    de = lambda i: i in tiem['coDinh'] or tiem['ke'].get(i, [0])[0] >= tiem['nguong']
    day = json.loads((GOC / 'data/build-mauV2.json').read_text(encoding='utf-8'))['tran']
    de_kiem = json.loads(args.mau.read_text(encoding='utf-8'))
    foes, ten_dich, nhom, o = {}, {}, {}, defaultdict(dict)
    for path in args.vao:
        for r in doc(path).values():
            cell = f"{r['k']}{r['r']}"
            ten_dich.update(r.get('tenDich') or {})
            nhom[cell] = (r.get('nhom') or {}).get(args.ten) or nhom.get(cell)
            if foes.setdefault(cell, r['foes']) != r['foes']:
                raise SystemExit('hai lần đo khác danh sách đối thủ: ' + cell)
            for g in r['ra']:
                lich = {'doi': g['doi']}
                if g['thu']:
                    lich.update(doiLien=g['doiLien'], theGioi=g['theGioi'])
                    for key, n in [('doi', CHINH), ('doiLien', 20)]:
                        if len(lich[key]) != 2 or any(len(ds) != n or any(not 0 <= i < len(r['foes']) for i in ds) for ds in lich[key]):
                            raise SystemExit('sai lịch đối thủ: ' + cell)
                at = o[cell, r['ten'], g['thu']].setdefault(g['luoi'], {**lich, 'mau': {}})
                if any(at[k] != v for k, v in lich.items()) or any(at['mau'].setdefault(t, m) != m for t, m in g['mau'].items()):
                    raise SystemExit(f"cùng lưới, cùng seed mà số khác nhau: {cell} {r['ten']} lưới {g['luoi']}")
    out = {'game': args.game, 'nguongGiam': NGUONG_GIAM, 'o': {}}
    for cell in sorted({k[0] for k in o}):
        ten = args.ten
        mon = {'day': day[cell[:-1]][cell[-1]]['mon'], ten: (de_kiem.get(cell) or {}).get(ten)}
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
                    if thu:
                        row['thuTran'] = {'chinh': dem_thu(cap, 'chinh', CHINH), 'lien': dem_thu(cap, 'lien', 20)}
                        row['thuVang'] = sum(d['vang'] for d in row['thuTran'].values())
                kq['so'].append(row)
        if mon[ten]:
            kq['xet'] = xet(cell, kq)
            kq['macDinh'] = all(x[1] for x in kq['xet'])
    dung = {x for kq in out['o'].values() for m in kq['mon'] or [] for x in [m[0], *m[3], *(m[5] if len(m) > 5 else [])]}
    out['nguon'] = {i: nguon_do(tiem, i) for i in sorted(dung) if nguon_do(tiem, i)}
    if args.lan1:
        # Lần đo trước, để so: [nhân vật, số thú, số lưới, thắng mẫu đầy đủ, thắng đồ dễ kiếm, chênh thắng, chênh hạ được địch]
        out['lan1'] = {c: {'macDinh': kq.get('macDinh'), 'so': [[r['he'], r['thu'], r['luoi'], r['day']['thang'], r['de']['thang'], r['chenh']['thang'], r['chenh']['ha']] for r in kq['so'] if 'de' in r]}
                       for c, kq in json.loads(args.lan1.read_text(encoding='utf-8'))['o'].items() if kq['xet']}
    args.ra.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for cell, kq in out['o'].items():
        print(cell, 'món chính khó kiếm', {t: len(v['chinh']) for t, v in kq['kho'].items()}, '' if not kq['xet'] else 'ĐẠT' if kq['macDinh'] else 'KHÔNG ĐẠT')
        for r in kq['so']:
            print(' ', r['he'], 'thú', r['thu'], 'đầy đủ', r['day']['thang'], *(['dễ kiếm', r['de']['thang'], 'chênh', r['chenh']] if 'de' in r else []))
        for dk, dat, txt, _ in kq['xet']:
            print('   ', '✓' if dat else '✗', dk, txt)


def xet(cell, kq):
    """Luật ở Phần 2 của docs/v8-build-de-kiem.md. Trả về [điều kiện, đạt, số đo, câu ngắn cho người chơi khi không đạt]."""
    huyet = cell.startswith('ma_huyet')
    hop = [r for r in kq['so'] if r['he'] == 'hợp']
    out = []
    if {r['thu'] for r in hop} != ({0} if huyet else {1, 5}):
        raise ValueError('thiếu cấu hình hợp hệ: ' + cell)
    for r in hop:
        chuong = f", chuồng {r['thu']} thú" if r['thu'] else ''
        khi = f" khi nuôi {r['thu']} thú" if r['thu'] else ''
        for khoa, ten in (('thang', 'Tỷ lệ thắng'), ('ha', 'Tỷ lệ hạ được địch')) + ((('cu', 'Tỷ lệ thắng, phép đo cũ'),) if huyet else ()):
            d, lo, hi = r['chenh'][khoa]
            dat = d >= -NGUONG_GIAM
            nho = ten[0].lower() + ten[1:] + khi
            out.append([f'{ten} hợp hệ{chuong}: giảm không quá {NGUONG_GIAM} điểm', dat, f'chênh {dau(d)}', f'{nho} giảm {so_vn(-d)} điểm'])
            # Ước lượng đã trượt thì khoảng tin cậy không cho người chơi biết thêm gì.
            out.append([f'{ten} hợp hệ{chuong}: cận xấu của khoảng tin cậy 95% trong {NGUONG_GIAM} điểm', lo >= -NGUONG_GIAM, f'từ {dau(lo)} tới {dau(hi)}',
                        f'{nho} giảm {so_vn(-d)} điểm, chưa chắc nằm trong {NGUONG_GIAM} điểm' if dat else ''])
        for n in (10, 20):
            a, b = (r[t][f'song{n}'] for t in ('day', 'de'))
            out.append([f'Sống sau {n} trận không nghỉ hợp hệ{chuong}: không giảm', b >= a,
                        f'{so_vn(a)}% → {so_vn(b)}%', f'tỷ lệ sống sau {n} trận không nghỉ{khi} giảm từ {so_vn(a)}% xuống {so_vn(b)}%'])
    thieu = [v for k, v in CHUC[cell[:-1]].items() if k not in kq['nhom']]
    out.append(['Đủ món cho từng chức năng của phái', not thieu, 'thiếu ' + ', '.join(thieu) if thieu else 'đủ ' + str(len(CHUC[cell[:-1]])), 'thiếu món ' + ', '.join(thieu)])
    if huyet:
        tieu = hop[0]['de']['tieuHuyet']
        out.append(['Tiêu huyết nguyên ở ít nhất nửa số trận', tieu >= 50, so_vn(tieu) + '%', f'chỉ tiêu huyết nguyên ở {so_vn(tieu)}% số trận'])
        a, b = hop[0]['day']['vuotTran'], hop[0]['de']['vuotTran']
        out.append(['Lượt vượt trần ma niệm không cao hơn mẫu đầy đủ quá 10 điểm', b - a <= 10, f'mẫu đầy đủ {so_vn(a)}%, đồ dễ kiếm {so_vn(b)}%', f'lượt vượt trần ma niệm cao hơn {so_vn(b - a)} điểm'])
    else:
        dem = [d for r in hop for d in r['thuTran'].values()]
        vang = sum(d['vang'] for d in dem)
        it_hon = sum(d['itHon'] for d in dem)
        lenh = [r['de']['lenh'] for r in hop]
        out.append(['Trong các trận cả hai cùng chơi, giữ số thú ra trận', not (vang or it_hon), f'{vang} trận vắng thú, {it_hon} trận ít thú hơn', f'{vang} trận vắng thú, {it_hon} trận ít thú hơn'])
        out.append(['Dùng chiêu lệnh cho thú ở ít nhất nửa số trận', min(lenh) >= 50, ', '.join(so_vn(x) + '%' for x in lenh), f'chỉ dùng chiêu lệnh ở {so_vn(min(lenh))}% số trận'])
    a, b = (len(kq['kho'][t]['chinh']) for t in kq['kho'])
    out.append(['Món chính khó kiếm ít hơn mẫu đầy đủ', b < a, f'{b} so với {a}', 'không bớt được món khó kiếm nào'])
    return out


O_TEN = {'ma_huyet': 'Huyết tu', 'ngu_thu': 'Ngự thú'}
REALM = {'3': 'Kết Đan', '4': 'Nguyên Anh', '5': 'Hóa Thần'}
HE_TEN = {'hợp': 'Hợp hệ', 'thường': 'Phàm thể', 'lệch': 'Lệch hệ'}
VAI = {'tl': 'Tâm pháp', 'atk': 'Chiêu chủ lực', 'def': 'Hộ thân'}
SUT = 10   # chênh từ mức này trở lên thì nêu riêng là tụt mạnh


def so_vn(x):
    return f'{x:.1f}'.replace('.', ',')


def dau(x):
    return ('+' if x > 0 else '') + so_vn(x)


def hang(cells):
    return '| ' + ' | '.join(str(c) for c in cells) + ' |'


def bang_md(dau_de, rows):
    return '\n'.join([hang(dau_de), hang(['---'] * len(dau_de)), *map(hang, rows)])


def bang(args):
    kq = json.loads(args.vao.read_text(encoding='utf-8'))
    src = json.loads((GOC / 'data/build-mauV2.json').read_text(encoding='utf-8'))['src']
    nguon = lambda i: kq['nguon'].get(i) or '**Khó kiếm.** ' + src[i]
    ten = {i['id']: i['ten'] for i in json.loads(args.mon.read_text(encoding='utf-8'))['items']}
    ke_ten = lambda ids: ', '.join(ten[i] for i in ids)
    o_ten = lambda c: O_TEN[c[:-1]] + ' ' + REALM[c[-1]]
    thu = lambda r: f" ({r['thu']} thú)" if r['thu'] else ''
    ra = []
    # Kết luận từng ô
    rows = []
    for cell, o in kq['o'].items():
        for r in (x for x in o['so'] if x['he'] == 'hợp'):
            dau_o = [o_ten(cell) + thu(r), so_vn(r['day']['thang'])]
            kho = [len(v['chinh']) for v in o['kho'].values()]
            if 'de' not in r:
                rows.append([*dau_o, 'chưa có' if kho[0] else 'không cần', '', '', f'{kho[0]}', '**Mẫu đầy đủ**' + ('' if kho[0] else ', vốn đã dễ kiếm')])
                continue
            d, lo, hi = r['chenh']['thang']
            rows.append([*dau_o, so_vn(r['de']['thang']), f'{dau(d)} (từ {dau(lo)} tới {dau(hi)})', 'đạt' if d >= -NGUONG_GIAM else 'không đạt', f'{kho[0]} → {kho[1]}', '**Đồ dễ kiếm**' if o['macDinh'] else '**Mẫu đầy đủ**'])
    ra += ['### Kết luận từng ô, nhân vật hợp hệ\n\nCột **Giảm không quá 10 điểm** chỉ xét tỷ lệ thắng ở hàng đó. Cột **Mặc định** xét đủ mọi điều kiện của Phần 2, chấm chung cho cả ô.',
           bang_md(['Ô', 'Mẫu đầy đủ thắng %', 'Đồ dễ kiếm thắng %', 'Chênh, điểm phần trăm (khoảng tin cậy 95%)', 'Giảm không quá 10 điểm', 'Món chính khó kiếm', 'Mặc định'], rows)]
    # Lần đo trước
    if kq.get('lan1'):
        rows, lech, doi = [], [], []
        ghi = lambda a, b, d: f'{so_vn(a)} → {so_vn(b)} ({dau(d[0])}; từ {dau(d[1])} tới {dau(d[2])})'
        loai = lambda dat: 'đồ dễ kiếm' if dat else 'mẫu đầy đủ'
        for cell, truoc in kq['lan1'].items():
            o = kq['o'][cell]
            if truoc['macDinh'] != o['macDinh']:
                doi.append(o_ten(cell))
            for he, so_thu, luoi, a, b, d, _ in truoc['so']:
                r = next(x for x in o['so'] if (x['he'], x['thu']) == (he, so_thu))
                lech.append(abs(r['chenh']['thang'][0] - d[0]))
                rows.append([o_ten(cell) + ', ' + HE_TEN[he].lower() + thu(r), f'{luoi}', ghi(a, b, d), f"{r['luoi']}", ghi(r['day']['thang'], r['de']['thang'], r['chenh']['thang']), loai(truoc['macDinh']), loai(o['macDinh'])])
        ra += ['### Lần đo đầu và lần đo chính thức\n\nLần đo đầu chạy trước khi sửa bước xếp lưới (Phần 2). Mọi kết luận trong tài liệu và trong mod lấy từ lần đo chính thức. '
               + (f"Ô đổi kết luận: {', '.join(doi)}. " if doi else 'Không ô nào đổi kết luận. ') + f'Mức chênh tỷ lệ thắng giữa hai mẫu lệch nhiều nhất {so_vn(max(lech))} điểm giữa hai lần đo.',
               bang_md(['Ô và nhân vật', 'Số lưới, lần đầu', 'Thắng % lần đầu', 'Số lưới, chính thức', 'Thắng % chính thức', 'Mặc định theo lần đầu', 'Mặc định chính thức'], rows)]
    # Từng nhân vật
    ra.append('### Số đo theo từng nhân vật\n\nMỗi ô ghi mẫu đầy đủ → đồ dễ kiếm.')
    for cell, o in kq['o'].items():
        huyet = cell.startswith('ma_huyet')
        cap = lambda r, k, dv='': so_vn(r['day'][k]) + (' → ' + so_vn(r['de'][k]) if 'de' in r else '') + dv
        rows = [[HE_TEN[r['he']] + thu(r), f"{r['tran']:,}".replace(',', '.'), cap(r, 'thang'), dau(r['chenh']['thang'][0]) if 'de' in r else '', cap(r, 'ha'), cap(r, 'cu') if 'cu' in r['day'] else '', cap(r, 'song10'), cap(r, 'song20'), cap(r, 'namNghi'),
                 *([cap(r, 'vuotTran'), cap(r, 'matKiem'), cap(r, 'tieuHuyet')] if huyet else [cap(r, 'thuRa'), cap(r, 'thuCon'), cap(r, 'lenh')])] for r in o['so']]
        ra += ['#### ' + o_ten(cell), bang_md(['Nhân vật', 'Số trận mỗi mẫu', 'Thắng %', 'Chênh', 'Hạ địch %', 'Phép đo cũ %', 'Sống sau 10 trận không nghỉ %', 'Sau 20 trận %', 'Năm dưỡng thương trên 10 trận',
                                               *(['Lượt vượt trần ma niệm %', 'Nguy cơ mất kiểm soát %', 'Trận có tiêu huyết nguyên %'] if huyet else ['Thú ra trận', 'Thú còn đứng cuối trận', 'Trận dùng chiêu lệnh %'])], rows)]
    # Món và nguồn
    ra.append('### Mẫu đồ dễ kiếm gồm gì, lấy ở đâu\n\nTần suất đếm bằng hàm bày kệ của game trên 226 cặp nơi và tiệm. Món ghi **Khó kiếm** không thường có ở tiệm cố định nào.')
    for cell, o in kq['o'].items():
        if not o['mon']:
            continue
        rows = [[ten[m[0]] + (' (thêm khi còn ô)' if len(m) > 4 and m[4] else ''), VAI[m[1]], CHUC[cell[:-1]].get(m[2], ''), nguon(m[0]), ke_ten(m[3]), ke_ten(m[5]) if len(m) > 5 else ''] for m in o['mon']]
        ra += ['#### ' + o_ten(cell), bang_md(['Món', 'Vai', 'Cơ chế', 'Nguồn đo được', 'Món thay', 'Đang có món này thì dùng thay'], rows)]
        ra.append('Món khó kiếm của mẫu đầy đủ: ' + (ke_ten(o['kho']['day']['chinh']) or 'không có') + (f" (thêm: {ke_ten(o['kho']['day']['them'])})" if o['kho']['day']['them'] else '') + '.')
    # Chỗ thua
    lan = [d[1] for o in kq['o'].values() for r in o['so'] for d in r.get('dich', [])]
    ra.append(f'### Chỗ mẫu đồ dễ kiếm thua mẫu đầy đủ\n\nTụt mạnh là giảm từ {SUT} điểm trở lên ở tỷ lệ thắng, hạ được địch hoặc sống sót. Đối thủ xếp theo mức tụt, tỷ lệ ghi mẫu đầy đủ → đồ dễ kiếm. '
              f'Mỗi hàng chỉ gặp một đối thủ từ {min(lan)} tới {max(lan)} lần, nên tỷ lệ của từng đối thủ dao động nhiều, chỉ dùng để biết chỗ yếu.')
    rows = []
    for cell, o in kq['o'].items():
        for r in o['so']:
            if 'de' not in r:
                continue
            thua = [f'{t} {a}% → {b}%' for t, _, a, b in r['dich'] if a - b >= SUT]
            song = round(r['de']['song10'] - r['day']['song10'], 1)
            tut = [ten for ten, d in (('thắng', r['chenh']['thang'][0]), ('hạ được địch', r['chenh']['ha'][0]), ('sống sau 10 trận', song)) if d <= -SUT]
            rows.append([o_ten(cell) + ', ' + HE_TEN[r['he']].lower() + thu(r), dau(r['chenh']['thang'][0]), dau(r['chenh']['ha'][0]), dau(song), f"{r['luoiKem']}/{r['luoi']}", f"**{', '.join(tut)}**" if tut else 'không',
                         '; '.join(thua[:4]) + (f'; và {len(thua) - 4} đối thủ khác' if len(thua) > 4 else '') or 'không đối thủ nào'])
    ra.append(bang_md(['Ô và nhân vật', 'Chênh thắng', 'Chênh hạ được địch', 'Chênh sống sau 10 trận không nghỉ', 'Số lưới thắng ít hơn', 'Tụt mạnh', 'Đối thủ tụt mạnh nhất'], rows))
    # Luật
    ra.append('### Chấm từng điều kiện của luật mặc định')
    for cell, o in kq['o'].items():
        if o['xet']:
            ra += ['#### ' + o_ten(cell), bang_md(['Điều kiện', 'Kết quả', 'Số đo'], [[dk, 'đạt' if dat else '**không đạt**', txt] for dk, dat, txt, _ in o['xet']])]
    mo, dong = '<!-- bang -->', '<!-- /bang -->'
    cu_md = args.ra.read_text(encoding='utf-8')
    truoc, giua, sau = cu_md.partition(mo)
    if not giua or dong not in sau:
        raise SystemExit(f'{args.ra} thiếu dấu {mo} và {dong}')
    args.ra.write_text(truoc + mo + '\n\n' + '\n\n'.join(ra) + '\n\n' + dong + sau.partition(dong)[2], encoding='utf-8')
    print('đã viết', len(ra), 'khối vào', args.ra)


parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sub = parser.add_subparsers(dest='viec', required=True)
p = sub.add_parser('ke')
p.add_argument('vao', type=Path)
p.add_argument('--game', default='0.3.4b index-CC67sGJg.js')
p.add_argument('--ra', type=Path, required=True)
p.set_defaults(ham=ke)
p = sub.add_parser('mau')
p.add_argument('vao', type=Path)
p.add_argument('--ra', type=Path, required=True)
p.set_defaults(ham=mau)
p = sub.add_parser('so')
p.add_argument('vao', type=Path, nargs='+')
p.add_argument('--mau', type=Path, required=True, help='Tệp MAU đã đưa cho so-dai.cjs')
p.add_argument('--ten', default='de', help='Tên mẫu dễ kiếm trong tệp MAU')
p.add_argument('--lan1', type=Path, help='Tệp kết quả của lần đo trước')
p.add_argument('--game', default='0.3.4b index-CC67sGJg.js')
p.add_argument('--ra', type=Path, required=True)
p.set_defaults(ham=so)
p = sub.add_parser('bang')
p.add_argument('vao', type=Path)
p.add_argument('--mon', type=Path, required=True, help='mon.json xuất bằng xuat-mon.cjs, chỉ để lấy tên món')
p.add_argument('--ra', type=Path, required=True)
p.set_defaults(ham=bang)
if __name__ == '__main__':
    args = parser.parse_args()
    args.ham(args)
