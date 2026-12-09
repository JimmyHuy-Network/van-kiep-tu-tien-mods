"""Sinh build mẫu cho mod Hỗ Trợ Tân Thủ từ dữ liệu wiki. Mod tải tệp này từ repo (data/build-mau.json), không cần ra bản mod mới.
Sau khi sửa tay hoặc sinh lại: chạy tool, đẩy lên main là xong (mod tự tải trong 6 giờ, hoặc bấm Tải lại).
Nhớ giữ: schema 1, giai đoạn 1..5, món dạng [id, vai].
'ung' = ứng viên rộng theo phái/giai đoạn, 'it' = {id: [hệ, điểm chiêu, % tu luyện, hộ thân, cờ k=kiếm b=thể t=tà, điểm đột phá]}; vai 'dp' = ứng viên mục tiêu Đột phá để mod chọn theo tư chất."""
import json,re,sys
# Dùng: python tools/gen_build_mau.py <thư mục wiki-data/json> [data/build-mau.json] [ngày]
W=sys.argv[1]
L=lambda n: json.load(open(f'{W}/{n}.json'))
items=L('items'); tm=L('tm'); sets=L('sets')
byname={i['t']:i for i in items}
sects=tm['list']
def sect_of(i):
    if 'th' not in i: return None
    _,f,tg,n=i['th'].split(':'); ph=i.get('ph') or []
    for s in sects:
        if s['f']==f and s['tg']==tg and i['t'].startswith(' '.join(s['t'].split()[:2])): return s['t']
    c=[s for s in sects if s['f']==f and s['tg']==tg and s['ph'] in ph]
    return c[0]['t'] if len(c)==1 else 'tông ẩn?'
def src(i):
    out=[];ev=0
    s=sect_of(i)
    if s: out.append('Bảo khố '+s)
    for x in i.get('s',[]):
        if x.startswith('Sự kiện'): ev+=1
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
            i=next(j for j in items if j['id']==x[0]); SRC[x[0]]=src(i)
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
            i=next(j for j in items if j['id']==x[0]); SRC[x[0]]=src(i)
            IT[x[0]]=[i['h'],round(score(i),3),tl(i),defv(i),''.join(f for f,ok in (('k','kiem' in (i.get('tag') or [])),('b','the' in (i.get('tag') or []) or 'the' in (i.get('ph') or [])),('t',bool(set(i.get('tag') or [])&TA))) if ok),dpv(i)]
        UNG.setdefault(k,{})[cg]=u2
import datetime
ra=sys.argv[2] if len(sys.argv)>2 else 'data/build-mau.json'
ngay=sys.argv[3] if len(sys.argv)>3 else datetime.date.today().isoformat()
json.dump({'schema':1,'game':'0.3.2','ngay':ngay,'nguon':'Wiki Vạn Kiếp Cẩm Nang 0.3.2, sinh bằng tools/gen_build_mau.py; rà soát với code game 09/12/2026','mau':OUT,'src':SRC,'ung':UNG,'it':IT},open(ra,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(ra, {k:len(v) for k,v in OUT.items()})
