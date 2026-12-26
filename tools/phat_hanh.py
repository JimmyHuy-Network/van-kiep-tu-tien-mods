#!/usr/bin/env python3
"""Chuẩn bị phát hành mod Vạn Kiếp Tu Tiên.

Chạy từ thư mục gốc repo:  python tools/phat_hanh.py [--mod id] [--ghi-chu id="ghi chú"] [--kiem]

Việc tool làm, cho từng thư mục mods/<id>/:
  1. Đọc id / name / version trong mod.yaml, đối chiếu số bản ghi trong main.js (VER, BAN hoặc VER_GOC + BAN_TM).
  2. Chép khối kiểm bản mới (shared/cap-nhat.js) vào cuối main.js, giữ kiểu xuống dòng (CRLF / LF) của tệp.
  3. Đóng gói dist/<id>.zip (link cố định cho "Cài từ link" / "Kiểm bản mới" của game)
     và release/<Ten-Zip>-<version>.zip (tên có số bản, để đính vào GitHub Release; thư mục release/ không đưa lên git).
  4. Ghi versions.json: số bản, ngày, ghi chú, sha256 từng tệp (mod tự cập nhật đối chiếu sha256 này).
--kiem: đối chiếu mã nguồn, versions.json và ZIP trong dist, không ghi gì.
"""
import argparse, datetime, hashlib, json, re, sys, zipfile
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
MODS = GOC / 'mods'
CAU_HINH = json.loads((GOC / 'tools' / 'mods.json').read_text(encoding='utf-8'))
KHOI = (GOC / 'shared' / 'cap-nhat.js').read_text(encoding='utf-8').replace('\r\n', '\n')
MO, HET = '/*@CAP_NHAT', '/*@HET CAP_NHAT*/'
ZIP_TIME = (2026, 1, 1, 0, 0, 0)  # cố định để zip giống nhau khi nội dung giống nhau


def doc_yaml(text):
    lay = lambda k: ((re.search(r'^' + k + r':\s*(.+?)\s*$', text, re.M) or [None, ''])[1]).strip('"\'')
    return lay('id'), lay('name'), lay('version')


def ban_trong_js(js):
    m = re.search(r"const VER_GOC = '([^']+)'; const BAN_TM = '([^']+)'", js)
    if m:
        return m[1] + '-' + m[2]
    m = re.search(r"const (?:VER|BAN)\s*=\s*'([^']+)'", js)
    return m[1] if m else None


def gan_khoi(js, id_, ver, ten):
    eol = '\r\n' if '\r\n' in js else '\n'
    i = js.find(MO)
    if i >= 0:
        j = js.find(HET, i)
        if j < 0:
            sys.exit('main.js của ' + id_ + ' có ' + MO + ' mà thiếu ' + HET)
        js = js[:i] + js[j + len(HET):].lstrip('\r\n')
    js = js.rstrip('\r\n') + eol
    k = KHOI.replace("'__ID__'", json.dumps(id_)).replace("'__VER__'", json.dumps(ver)).replace("'__TEN__'", json.dumps(ten, ensure_ascii=False))
    return js + k.rstrip('\n').replace('\n', eol) + eol


def dong_zip(thu_muc, dich):
    dich.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(dich, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(thu_muc.iterdir()):
            if p.is_file():
                zi = zipfile.ZipInfo(p.name, ZIP_TIME)
                zi.compress_type = zipfile.ZIP_DEFLATED
                zi.external_attr = 0o644 << 16
                z.writestr(zi, p.read_bytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ghi-chu', action='append', default=[], help='id="ghi chú cho bản mới" (lặp lại được)')
    ap.add_argument('--kiem', action='store_true', help='chỉ kiểm, không ghi')
    ap.add_argument('--mod', action='append', default=[], help='chỉ đóng gói/kiểm các mod này; lặp lại được')
    a = ap.parse_args()
    if not a.kiem and not a.mod:
        ap.error('hãy chỉ định mod cần phát hành bằng --mod <id>; có thể lặp --mod nếu chủ ý phát hành nhiều mod')
    ghi_chu = {}
    for g in a.ghi_chu:
        k, _, v = g.partition('=')
        ghi_chu[k.strip()] = v.strip().strip('"')

    vp = GOC / 'versions.json'
    cu = json.loads(vp.read_text(encoding='utf-8')) if vp.exists() else {}
    chon = set(a.mod)
    id_hop_le = set(CAU_HINH['mods'])
    if chon - id_hop_le:
        ap.error('mod không có trong tools/mods.json: ' + ', '.join(sorted(chon - id_hop_le)))
    ds = {'schema': 1, 'repo': CAU_HINH['repo'], 'game': CAU_HINH.get('game', ''),
          'mods': dict(cu.get('mods') or {}) if chon else {}}
    loi = []
    for tm in sorted(p for p in MODS.iterdir() if p.is_dir() and (not chon or p.name in chon)):
        yaml = (tm / 'mod.yaml').read_text(encoding='utf-8')
        id_, ten, ver = doc_yaml(yaml)
        if id_ != tm.name:
            loi.append(f'{tm.name}: id trong mod.yaml là "{id_}", phải trùng tên thư mục')
            continue
        if id_ not in CAU_HINH['mods']:
            loi.append(f'{id_}: chưa khai trong tools/mods.json')
            continue
        js_p = tm / 'main.js'
        js = js_p.read_bytes().decode('utf-8')
        bj = ban_trong_js(js)
        if bj and bj != ver:
            loi.append(f'{id_}: mod.yaml ghi version {ver} nhưng main.js ghi {bj}')
        if 'kiem_ban_moi' not in yaml:
            loi.append(f'{id_}: mod.yaml thiếu tùy chọn kiem_ban_moi')
        moi_js = gan_khoi(js, id_, ver, ten)
        if moi_js != js:
            if a.kiem:
                loi.append(f'{id_}: khối kiểm bản mới trong main.js chưa đồng bộ (chạy tools/phat_hanh.py --mod {id_})')
            else:
                js_p.write_bytes(moi_js.encode('utf-8'))
        files = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(tm.iterdir()) if p.is_file()}
        c_cu = (cu.get('mods') or {}).get(id_, {})
        doi = c_cu.get('version') != ver or c_cu.get('files') != files
        ds['mods'][id_] = {
            'ten': ten,
            'version': ver,
            'ngay': datetime.date.today().isoformat() if doi or not c_cu.get('ngay') else c_cu['ngay'],
            'ghiChu': ghi_chu.get(id_, '' if c_cu.get('version') != ver else c_cu.get('ghiChu', '')),
            'zip': f'dist/{id_}.zip',
            'release': f"{CAU_HINH['mods'][id_]['zip']}-{ver}.zip",
            'tag': f'{id_}-v{ver}',
            'files': files,
        }
        if a.kiem:
            if c_cu.get('files') != files or c_cu.get('version') != ver:
                loi.append(f'{id_}: versions.json chưa khớp tệp trong mods/{id_} (chạy tools/phat_hanh.py --mod {id_})')
            zip_path = ds['mods'][id_]['zip']
            try:
                with zipfile.ZipFile(GOC / zip_path) as z:
                    zip_khop = sorted(z.namelist()) == sorted(files) and all(
                        hashlib.sha256(z.read(name)).hexdigest() == sha for name, sha in files.items()
                    )
            except (OSError, zipfile.BadZipFile):
                zip_khop = False
            if not zip_khop:
                loi.append(f'{id_}: {zip_path} chưa khớp tệp trong mods/{id_} (chạy tools/phat_hanh.py --mod {id_})')
        else:
            dong_zip(tm, GOC / 'dist' / f'{id_}.zip')
            dong_zip(tm, GOC / 'release' / ds['mods'][id_]['release'])
            if c_cu.get('version') == ver and c_cu.get('files') != files:
                print(f'⚠ {id_}: tệp đổi mà số bản vẫn {ver}. Nên tăng version trong mod.yaml (và main.js) để người chơi nhận được bản mới.')
            print(f'{id_:22} {ver:18} {"ĐỔI" if doi else "giữ"}  → release/{ds["mods"][id_]["release"]}')
    if loi:
        print('\n'.join('✗ ' + x for x in loi))
        sys.exit(1)
    if not a.kiem:
        vp.write_text(json.dumps(ds, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print('Đã ghi versions.json')
    else:
        print('OK')


if __name__ == '__main__':
    main()
