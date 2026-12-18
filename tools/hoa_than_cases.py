"""Offline smoke test for the two specified 0.3.4 Kiếm cores only.
Run python3 hoa_than_cases.py GAME_JS REACT_JS CONTENT_JSON.
Requires Python Playwright and Chromium. No downloads or persistent profile.
"""
import hashlib
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def read(path, digest):
    data = Path(path).read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected SHA256 for {path}")
    return data.decode()


game = read(sys.argv[1], '581c801d8d39f9b5cb6e95cd6deaa6bdb7e6706f555d17185812e0e393e4f7d8')
react = read(sys.argv[2], '3670321a3c86944504f864256fcdedf11f5d526eb37a3b0e1a724db2e28a8521')
content = read(sys.argv[3], '2aae82b85747796cffecc673f13e9afdcccc7e50724ee772c7f804a8fd865fdb')
# Stop before UI bootstrap. Expose the unmodified combat and content functions.
game = game.split('Hoi();feo();')[0] + 'Object.assign(window,{Yg:Am,yx:OB,__:e_,tvn:AMn,n2:NO,se:ce,cE:yS,eCe:NPe,Tue});'


# Observe engine state only. All damage, actions, turn order and limits stay native.
for marker, observation in [
    ('function Ow(e,n){', 'window.end=e.ketThuc??"unresolved";'),
    ('function iW(e,n,', ''),
    ('return a&&Re(e,h("{ten} chắn trước', 'a&&window.blocks++;'),
    ('function XUe(e,n){', 'if(n.kind==="phong_ho")window.removed=e.hiep;'),
]:
    if game.count(marker) != 1:
        raise ValueError(marker)
    if marker.startswith('return'):
        game = game.replace(marker, observation + marker)
    else:
        game = game.replace(marker, marker + observation)
game = game.replace('iW(t,n);const o=Ow(t)', '(window.observe(t),iW(t,n));const o=Ow(t)')


def handle(route):
    path = route.request.url.split('/')[-1]
    if path == '':
        route.fulfill(content_type='text/html', body='<div id="hud"></div><script type=module src="game.js"></script>')
    elif path in ['react-dnKALbU0.js', 'game.js']:
        route.fulfill(content_type='application/javascript', body=game if path == 'game.js' else react)
    elif path == 'data':
        route.fulfill(content_type='application/json', body=content)
    else:
        route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(service_workers='block')
    page.route('**/*', handle)
    page.goto('https://offline.invalid/')
    result = page.evaluate("""async () => {
      const data = await (await fetch('/data')).json();
      const c = tvn(Object.fromEntries(Object.entries(data).filter(([k])=>k.startsWith('/content/'))));
      const km = __tuTienPatch['core/character/kinh_mach'];
      const f = Object.fromEntries(km[0].split(',').map((k,i)=>[k,km[1]()[i]]));
      const nv = {
        ten:'Test', linhCan:{pham:'thien',he:['kim']}, canhGioi:5, tieuCanhGioi:3,
        tuVi:8200, tuoi:500, thoNguyenThem:0, thuongThe:0, linhThach:0, drugUses:{},
        chiSo:{than_thuc:20,ngo_tinh:20,khi_van:20,than_phap:20,can_cot:20,tam_ma:0,dao_tam:50},
        familiars:[], petSlot:null, familiarSlots:[], rituals:[], theChat:'the_chat.kiem_cot', intentPoints:{}
      };
      nv.kinhMach = f.taoKinhMach(c.theChat.get(nv.theChat),nv.linhCan,se.fromSeed('demo'),c.linhCan.get('linh_can.thien'));
      nv.kinhMach.trangThai.fill('thong');
      const ids = ['vo_minh_kiem','tru_tien_kiem','tu_tieu_than_kiem','toai_tinh_kiem_dien','thai_huyen_kiem_kinh'];
      const samples = [
        [[0,0,9,1],[1,2,5,1],[2,3,8,1]],
        [[3,1,5,1],[0,0,9,1],[2,3,8,1],[4,0,3,2]]
      ].map(p=>p.map(([i,x,y,xoay])=>({item:'item.'+ids[i],x,y,xoay})));
      const foes = [...c.enemies.values()].filter(e=>e.canh_gioi===5 &&
        (e.he?.includes('phong') || e.tran_phap?.includes('item.tran_ban_van_nhac')
        || ['enemy.cuu_anh','enemy.am_hoa_hon_vuong','enemy.co_vuong_ho_phap','enemy.van_co_thu_vuong'].includes(e.id)));
      return samples.map(p=>{
        nv.kinhMach.manh=[];
        nv.tuiDo=Object.fromEntries(p.map(x=>[x.item,1]));
        nv.kinhMach.daLinhNgo=Object.keys(nv.tuiDo);
        for (const x of p) {
          const err=f.kiemTraDat(nv,c,x);
          if(err) throw Error(err);
          nv.kinhMach.manh.push(x);
        }
        if(!f.tinhKinhMach(nv,c).manh.every(m=>m.thong)) throw Error('Disconnected');
        const ta=__(nv,c);
        return foes.flatMap(spec=>Array.from({length:10},(_,index)=>{
          const seed=index+1, req={enemyId:spec.id,batBuoc:true};
          if(spec.tran_phap)req.enemyFormations=Tue({content:c},spec.tran_phap);
          const enemy=n2(ta,spec,c,req);
          window.blocks=0; window.removed=null; window.end=null;
          const state=Yg(structuredClone(ta),enemy,req,seed);
          const beforeOpening={hp:state.ta.khiHuyet,spirit:state.ta.linhLuc,
            speed:state.ta.toc,foeSpeed:state.dich[0].toc};
          const trace={};
          window.observe=t=>{
            if(![1,2,3,5,10,15,20,25,30].includes(t.hiep) || trace[t.hiep])return;
            trace[t.hiep]={hp:t.ta.khiHuyet,spirit:t.ta.linhLuc,boss:t.dich[0].khiHuyet,
              ward:t.dich.find(x=>x.id==='item.tran_ban_van_nhac')?.khiHuyet??null};
          };
          const t=yx(state,c);
          return {id:spec.id,seed,first:state.diTruoc,end:window.end,rounds:t.nHiep,
            blocks:window.blocks,removed:window.removed,beforeOpening,trace};
        }));
      });
    }""")
    browser.close()
print(json.dumps(result))
