"""Sinh build mẫu cho mod Hỗ Trợ Tân Thủ từ dữ liệu wiki và tùy chọn cac_bo_do.xlsx.
Mod tải tệp này từ repo (data/build-mauV2.json), không cần ra bản mod mới.
Sau khi sửa tay hoặc sinh lại: chạy tool, đẩy lên main là xong (mod tự tải trong 6 giờ, hoặc bấm Tải lại).
Nhớ giữ: schema 2, giai đoạn 1..5, món dạng [id, vai]. Schema 1 vẫn được mod nhận để tương thích dữ liệu cũ.
'ung' = ứng viên rộng theo phái/giai đoạn, 'it' = {id: [hệ, điểm chiêu, % tu luyện, hộ thân, cờ k=kiếm b=thể t=tà, điểm đột phá]}; vai 'dp' = ứng viên mục tiêu Đột phá để mod chọn theo tư chất."""
import argparse, hashlib, json, re, unicodedata
from pathlib import Path
parser = argparse.ArgumentParser(description='Sinh ứng viên V2, không kiểm chứng thắng trận.')
parser.add_argument('wiki', type=Path)
parser.add_argument('output', nargs='?', default='data/build-mauV2.json')
parser.add_argument('date', nargs='?')
parser.add_argument('xlsx', nargs='?', type=Path)
parser.add_argument('--game', required=True, help='Phiên bản của dữ liệu wiki đã đối chiếu')
parser.add_argument('--require-shapes', action='store_true', help='Từ chối ứng viên thiếu hình trong catalog đầy đủ')
parser.add_argument('--places', type=Path, help='dia-danh.json cùng bản game để tra mã tông/gia tộc')
args = parser.parse_args()
if not re.fullmatch(r'\d+\.\d+\.\d+', args.game):
    parser.error('Cần phiên bản game dạng x.y.z')
W=args.wiki
if W.is_file():
    DATA=json.loads(W.read_text(encoding='utf-8'))
    if DATA.get('ver', {}).get('game', args.game) != args.game:
        parser.error('Phiên bản wiki khác --game')
    L=lambda n: DATA[n]
else:
    L=lambda n: json.load(open(W/f'{n}.json',encoding='utf-8'))
items=L('items'); tm=L('tm'); sets=L('sets')
byid={i['id']:i for i in items}
if len(byid)!=len(items):
    parser.error('ID vật phẩm trùng trong wiki')
byname={}
set_names={name for group in sets for name in group['mon']}
for i in items:
    if i['t'] not in set_names: continue
    if i['t'] in byname or i['l'] not in ('cong_phap','phap_khi'):
        parser.error(f"Món bộ không xác định duy nhất hoặc sai loại: {i['t']}")
    byname[i['t']]=i
if set_names-byname.keys():
    parser.error(f'Món bộ không có trong wiki: {sorted(set_names-byname.keys())}')
places={}
if args.places:
    for place in json.loads(args.places.read_bytes()):
        if place['loai'] not in ('tong_mon','gia_toc'): continue
        if place['id'] in places: parser.error('Trùng ID địa danh '+place['id'])
        places[place['id']]=place
    missing={i['th'] for i in items if i.get('th')}-places.keys()
    if missing: parser.error(f'Thiếu địa danh: {sorted(missing)}')

def src(i):
    out=[];ev=0
    if i.get('th'):
        place=places.get(i['th'])
        if not place: out.append('Chưa rõ nơi sở thuộc '+i['th'])
        elif place['loai']=='tong_mon': out.append('Bảo khố '+place['ten']+'; chưa xác nhận kệ')
        else: out.append('Gia tộc '+place['ten'])
    for x in i.get('s',[]):
        if x.startswith('Sự kiện') and re.search(r'đấu giá|dau gia',x,re.I): out.append(x.replace('Sự kiện: ','Đấu giá: '))
        elif x.startswith('Sự kiện'): ev+=1
        else: out.append(x.replace('Cửa hàng: ','Tiệm ').replace('Tông môn: ','Tông: '))
    if ev: out.append(f'sự kiện ({ev})')
    if 'rieng_bi_canh' in (i.get('tag') or []): out.append('chỉ trong bí cảnh')
    return '; '.join(dict.fromkeys(out))[:90]
def tl(i):
    for b in i.get('bd') or []:
        m=re.match(r'Tu luyện \+(\d+)%',b)
        if m: return int(m.group(1))
    return 0
def score(i):
    ch=i.get('ch')
    if not ch or not isinstance(ch,dict): return 0
    u=ch.get('uy') or 0
    if ch.get('d')=='Hồi phục': u*=0.55
    elif ch.get('d')!='Công': u*=0.8
    if 'aoe' in (i.get('fx') or []): u*=1.4
    u*=1+0.15*len(ch.get('fx') or [])
    return u/(1+0.25*(ch.get('hoi') or 0))
def defv(i):
    v=0
    for b in i.get('bd') or []:
        m=re.match(r'(Hộ thể|Khí huyết) \+(\d+)%',b)
        if m: v+=int(m.group(2))
    return v
def dpv(i):
    # 2026-12-09 (Huy: build mẫu theo mục tiêu tu): điểm Đột phá theo tỉ lệ điểm mục tiêu Đột phá của mod (đột phá ×3000, kháng tâm ma ×400)
    v=0
    for b in i.get('bd') or []:
        m=re.match(r'(Đột phá|Kháng tâm ma) \+([\d.]+)%',b)
        if m: v+=float(m.group(2))*(1 if m.group(1)=='Đột phá' else 400/3000)
    return round(v,2)
use=[i for i in items if i['l'] in ('cong_phap','phap_khi') and i['p']<8]
PH=['dan','am','kiem','khi','phu','tran','phat','ngu_thu','khoi_loi','the','ma','thi','doc','hop_hoan','quy','hoa_phap','loi_phap','bang_phap','am_sat']
STAGES={1:(0,1),2:(2,),3:(3,),4:(4,),5:(5,)}
def pick(pool,cs,key,n):
    c=[i for i in pool if i['c'] in cs and key(i)>0]; c.sort(key=lambda i:(-key(i),-i['p'])); return c[:n]
OUT={}; SRC={}; UNG={}; IT={}
TA={'ma','nghich','thi','quy','doc','hop_hoan'}   # = evilSchoolOf của game
for k in PH:
    pool=[i for i in use if k in (i.get('ph') or [])]
    if not pool: continue
    chung=pool+[i for i in use if not (i.get('ph') or []) and not set(i.get('tag') or [])&TA]
    st=[s for s in sets if any(k in (byname.get(m,{}).get('ph') or []) for m in s['mon'])]
    OUT[k]={}
    for cg,cs in STAGES.items():
        ds=[]
        for i in pick(pool,cs,tl,2): ds.append([i['id'],'tl'])
        for i in pick(pool,cs,score,3): ds.append([i['id'],'atk'])
        for i in pick(pool,cs,defv,1): ds.append([i['id'],'def'])
        for s in st:
            ms=[byname[m] for m in s['mon'] if m in byname]
            if any(m['c'] in cs for m in ms):
                for m in ms:
                    if m['c']<=max(cs): ds.append([m['id'],'bo:'+s['t']])   # 2026-12-09: món bộ cảnh giới cao hơn không gắn được (game: 'Cảnh giới chưa đủ')
        seen=set(); d2=[]
        for x in ds:
            if x[0] in seen: continue
            seen.add(x[0]); d2.append(x)
            i=byid[x[0]]; SRC[x[0]]=src(i)
        if d2: OUT[k][cg]=d2
        # 2026-12-09 (Huy: tính tư chất): ứng viên rộng hơn để mod chọn lại theo màu kinh mạch + thể chất của nhân vật
        u=[]
        for i in pick(pool,cs,tl,8): u.append([i['id'],'tl'])
        for i in pick(pool,cs,score,10): u.append([i['id'],'atk'])
        for i in pick(pool,cs,defv,4): u.append([i['id'],'def'])
        for i in pick(chung,cs,dpv,8): u.append([i['id'],'dp'])   # đột phá: món chung (không nhãn phái) + món của phái
        for x in d2:
            if x[1].startswith('bo:'): u.append(x)
        sn=set(); u2=[]
        for x in u:
            if (x[0],x[1]) in sn: continue
            sn.add((x[0],x[1])); u2.append(x)
            i=byid[x[0]]; SRC[x[0]]=src(i)
            IT[x[0]]=[i['h'],round(score(i),3),tl(i),defv(i),''.join(f for f,ok in (('k','kiem' in (i.get('tag') or [])),('b','the' in (i.get('tag') or []) or 'the' in (i.get('ph') or [])),('t',bool(set(i.get('tag') or [])&TA))) if ok),dpv(i)]
        UNG.setdefault(k,{})[cg]=u2

# Build tổ hợp được biên soạn theo tag phái của dữ liệu game. Phần lõi lấy từ gợi ý
# chọn sẵn của cả hai nhánh; ứng viên còn lại là phương án thay thế theo đúng vai.
# Các set chính thức giữ nguyên nhãn bo:<tên bộ> để game/mod áp bonus set như bình thường.
COMBO_RULES=[{'id':'ma_hop_hoan','ten':'Ma + Hợp Hoan','phai':'ma','huong':'hop_hoan'}]
COMBOS={}
for rule in COMBO_RULES:
    k,h=rule['phai'],rule['huong']
    if k not in OUT or h not in OUT: continue
    stages={}
    for cg in STAGES:
        core=[]; alt=[]; seen=set()
        for src_k in (k,h):
            for x in OUT.get(src_k,{}).get(cg,[]):
                key=tuple(x)
                if key not in seen: seen.add(key); core.append(x)
        for src_k in (k,h):
            for x in UNG.get(src_k,{}).get(cg,[]):
                key=tuple(x)
                if key not in seen: seen.add(key); alt.append(x)
        if core or alt: stages[str(cg)]={'core':core,'alternatives':alt}
    COMBOS[rule['id']]={'id':rule['id'],'ten':rule['ten'],'phai':k,'huong':h,'giaiDoan':stages}

# Mỗi bộ trang bị chính thức cũng là một lựa chọn build riêng trong mod.
TEN_PHAI={'dan':'Đan tu','am':'Nhạc tu','kiem':'Kiếm tu','khi':'Khí tu','phu':'Phù tu','tran':'Trận tu','phat':'Phật tu','ngu_thu':'Ngự thú sư','khoi_loi':'Khôi lỗi sư','the':'Thể tu','ma':'Ma tu','thi':'Thi tu','doc':'Độc tu','hop_hoan':'Hợp Hoan','quy':'Quỷ tu','hoa_phap':'Hỏa tu','am_sat':'Thích khách'}
for k in OUT:
    for s in sets:
        ms=[byname[m] for m in s['mon'] if m in byname]
        if not any(k in (m.get('ph') or []) for m in ms): continue
        slug=unicodedata.normalize('NFKD',s['t']).encode('ascii','ignore').decode('ascii').lower()
        cid='set_'+k+'_'+re.sub(r'[^a-z0-9]+','_',slug).strip('_')
        stages={}
        for cg,cs in STAGES.items():
            core=[x for x in OUT.get(k,{}).get(cg,[]) if not x[1].startswith('bo:')]
            for m in ms:
                if m['c']<=max(cs): core.append([m['id'],'bo:'+s['t']])
            seen=set(); core2=[]
            for x in core:
                key=tuple(x)
                if key not in seen: seen.add(key); core2.append(x)
            alt=[x for x in UNG.get(k,{}).get(cg,[]) if tuple(x) not in seen]
            if core2 or alt: stages[str(cg)]={'core':core2,'alternatives':alt}
        if stages: COMBOS[cid]={'id':cid,'ten':TEN_PHAI.get(k,k)+' · '+s['t'],'phai':k,'huong':'','giaiDoan':stages}

# Lấy đủ bộ wiki, có thể bổ sung từ cac_bo_do.xlsx. Set đã có nhãn phái trong wiki giữ
# combo theo phái ở trên; set không có nhãn được thêm như combo chung để chọn tay.
set_rows={s['t']: [(n,byname[name]['id']) for n,name in enumerate(s['mon'])]
          for s in sets}
BO_DO_XLSX=args.xlsx
if BO_DO_XLSX:
    try:
        from openpyxl import load_workbook
    except ImportError as e:
        raise SystemExit('Cần openpyxl để đọc cac_bo_do.xlsx') from e
    wb=load_workbook(BO_DO_XLSX,read_only=True,data_only=True)
    if 'Chi tiết món' not in wb.sheetnames:
        raise SystemExit(f'{BO_DO_XLSX}: thiếu sheet "Chi tiết món"')
    ws=wb['Chi tiết món']
    headers=[c.value for c in next(ws.iter_rows(min_row=1,max_row=1))]
    col={name:i for i,name in enumerate(headers)}
    required=('Bộ','Món số','ID vật phẩm')
    if any(name not in col for name in required):
        raise SystemExit(f'{BO_DO_XLSX}: sheet "Chi tiết món" thiếu cột {required}')
    for row in ws.iter_rows(min_row=2,values_only=True):
        name=row[col['Bộ']]
        if not name: continue
        iid=row[col['ID vật phẩm']]
        if iid not in byid or byid[iid]['l'] not in ('cong_phap','phap_khi'):
            raise SystemExit(f'{BO_DO_XLSX}: món {iid} trong bộ {name} không có trong wiki item catalog')
        if name in {s['t'] for s in sets}:
            if byid[iid]['t'] not in next(s['mon'] for s in sets if s['t']==name):
                parser.error(f'Bộ {name} trong XLSX khác wiki: {iid}')
            continue
        order=row[col['Món số']]
        set_rows.setdefault(str(name),[]).append((int(order or 0),iid))
    wb.close()
have={c['ten'].split(' · ',1)[-1] for c in COMBOS.values() if c['id'].startswith('set_')}
for name,rows in set_rows.items():
    if name in have: continue
    slug=unicodedata.normalize('NFKD',name).encode('ascii','ignore').decode('ascii').lower()
    cid='set_chung_'+re.sub(r'[^a-z0-9]+','_',slug).strip('_')
    stages={}
    for cg,cs in STAGES.items():
        core=[]
        for _,iid in sorted(rows):
            item=byid[iid]
            if item.get('c',99)<=max(cs):
                core.append([iid,'bo:'+name])
                SRC[iid]=src(item)
                IT[iid]=[item['h'],round(score(item),3),tl(item),defv(item),''.join(f for f,ok in (('k','kiem' in (item.get('tag') or [])),('b','the' in (item.get('tag') or []) or 'the' in (item.get('ph') or [])),('t',bool(set(item.get('tag') or [])&TA))) if ok),dpv(item)]
        if core: stages[str(cg)]={'core':core,'alternatives':[]}
    if stages: COMBOS[cid]={'id':cid,'ten':'Combo chung · '+name,'phai':'*','huong':'','giaiDoan':stages}


# Dị bảo dùng được trong kinh mạch được gắn vào combo tương ứng. Chỉ chọn
# công pháp / pháp khí; đan dược, trữ vật, phương tiện, dị hỏa và đồ dùng khác
# không phải mảnh kinh mạch nên không đưa vào core của build.
def vai_di_bao(i):
    roles=[]
    if dpv(i)>0: roles.append('dp')
    if tl(i)>0: roles.append('tl')
    if score(i)>0: roles.append('atk')
    if defv(i)>0: roles.append('def')
    return roles

DI_BAO=[i for i in items if 'di_bao' in (i.get('tag') or []) and i.get('l') in ('cong_phap','phap_khi') and vai_di_bao(i)]
for combo in COMBOS.values():
    phai_combo={x for x in (combo.get('phai'),combo.get('huong')) if x and x!='*'}
    for cg,cs in STAGES.items():
        for i in DI_BAO:
            if i.get('c') is not None and i['c']>max(cs): continue
            phai_item=set(i.get('ph') or [])
            if phai_item and (combo.get('phai')=='*' or not (phai_item & phai_combo)): continue
            st=combo['giaiDoan'].setdefault(str(cg),{'core':[],'alternatives':[]})
            db=st.setdefault('diBao',[])
            for vai in vai_di_bao(i):
                pair=[i['id'],vai]
                if pair not in db: db.append(pair)
            SRC[i['id']]=src(i)
            IT[i['id']]=[i.get('h') or [],round(score(i),3),tl(i),defv(i),''.join(f for f,ok in (('k','kiem' in (i.get('tag') or [])),('b','the' in (i.get('tag') or []) or 'the' in (i.get('ph') or [])),('t',bool(set(i.get('tag') or [])&TA))) if ok),dpv(i)]

# Các món có nguồn đấu giá được gắn như vật phẩm bổ trợ theo cảnh giới,
# không trộn vào core/alternatives vì phần lớn không phải đồ gắn kinh mạch.
TEN_NHOM_DAU_GIA={'dan_duoc':'Đan dược / linh vật','don_phuong':'Đan phương / trận đồ','nguyen_lieu':'Nguyên liệu','phuong_tien':'Phương tiện'}
DS_DAU_GIA=[i for i in items if i.get('l') in TEN_NHOM_DAU_GIA and any(re.search(r'đấu giá|dau gia',x,re.I) for x in (i.get('s') or []))]
DAU_GIA={}
for cg,cs in STAGES.items():
    ds=[]
    for i in DS_DAU_GIA:
        if i.get('c') is not None and i['c']>max(cs): continue
        phai=i.get('ph') or []
        ds.append([i['id'],TEN_NHOM_DAU_GIA[i['l']],phai[0] if len(phai)==1 else '*'])
        SRC[i['id']]=src(i)
    if ds: DAU_GIA[str(cg)]=ds
for combo in COMBOS.values():
    for cg,ds in DAU_GIA.items():
        phai=combo.get('phai') or '*'
        extra=[[iid,nhom] for iid,nhom,ip in ds if ip=='*' or phai==ip]
        if extra:
            st=combo['giaiDoan'].setdefault(cg,{'core':[],'alternatives':[]})
            st['dauGia']=extra

import datetime
ra=args.output
ngay=args.date or datetime.date.today().isoformat()
payload=json.dumps([items,tm,sets],ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
nguon=f'Wiki Vạn Kiếp Cẩm Nang {args.game}, items/tm/sets SHA256 {hashlib.sha256(payload).hexdigest()}; sinh bằng tools/htt_v8/gen_build_mau.py'
if BO_DO_XLSX: nguon+='; bộ item SHA256 '+hashlib.sha256(BO_DO_XLSX.read_bytes()).hexdigest()
if args.places: nguon+='; dia-danh SHA256 '+hashlib.sha256(args.places.read_bytes()).hexdigest()
if args.require_shapes:
    for iid in IT:
        shape=byid[iid].get('hinh')
        if not shape or not any(cell!='.' for row in shape for cell in row):
            parser.error(f'Món thiếu hình kinh mạch: {iid}')
json.dump({'schema':2,'game':args.game,'ngay':ngay,'nguon':nguon,'mau':OUT,'src':SRC,'ung':UNG,'it':IT,'combos':COMBOS,'dauGia':DAU_GIA},open(ra,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(ra, {k:len(v) for k,v in OUT.items()}, 'combos', list(COMBOS))
