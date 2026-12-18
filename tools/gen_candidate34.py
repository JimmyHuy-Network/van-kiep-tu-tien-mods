import hashlib,json,subprocess,sys
from pathlib import Path

from matrix_sources import references
def load(p):return json.loads(Path(p).read_bytes())
old,live=map(load,sys.argv[1:3])
wiki=load(sys.argv[3])
def records(d):
    return {i['id']:i for k,v in d.items() if k.startswith('/content/items/') and isinstance(v,list) for i in v}
a,b=map(records,(old,live))
assert all({k:v for k,v in b[i].items() if k!='instrument'}==a[i] for i in a)
assert not any(b[i].get('loai') in ('phap_khi','cong_phap') or 'mon' in b[i] for i in b.keys()-a.keys())
subprocess.run(['python3','tools/htt_v8/gen_build_mau.py',sys.argv[3],sys.argv[5],'2026-12-18','--game','0.3.3','--places',sys.argv[4],'--require-shapes'],check=True,stdout=subprocess.DEVNULL)
d=load(sys.argv[5])
assert set(d['it'])<=b.keys()
def refs(data):
    r={k:[] for k in d['src']}
    for path,rows in data.items():
        if path.startswith('/content/') and not path.startswith('/content/items/') and isinstance(rows,list):
            for row in rows:
                if isinstance(row,dict):
                    for iid,action,guards in references(row):
                        if iid in r:r[iid].append([row.get('id'),action,guards])
    return r
r,s=refs(old),refs(live)
changed=[i for i in r if r[i]!=s[i]]
print('changed',len(changed),changed[:12])
d['game']='0.3.4'
d['nguon']='Ứng viên 0.3.4, content SHA256 '+hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest()+'; dữ liệu tham khảo và nhãn nguồn từ '+d['nguon']+'; chưa xác nhận khả năng kiếm món'
Path(sys.argv[5]).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
