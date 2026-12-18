"""Offline smoke test for 0.3.3 Kiếm samples.
Run python3 duel_v2.py GAME_JS REACT_JS CONTENT_JSON OLD_V2 NEW_V2.
Requires Python Playwright and Chromium. No downloads or persistent profile.
"""
import hashlib
import sys
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


def read(path, digest):
    data = Path(path).read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected SHA256 for {path}")
    return data.decode()


game = read(sys.argv[1], '28c55b44884a1208ff1e301bf1a3781100fb6f7f1325c8157abaaf743e06a8bb')
react = read(sys.argv[2], '3670321a3c86944504f864256fcdedf11f5d526eb37a3b0e1a724db2e28a8521')
content = read(sys.argv[3], '864c535935bf8d0bf8354a4532eefbcb1ffc997f8ce124bb33e94f2dc4dc1e19')
# Stop before UI bootstrap. Expose the unmodified combat and content functions.
game = game.split('W8t();VDr();')[0] + 'Object.assign(window,{Yg,yx,__,tvn,n2,se,cE,eCe});'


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


cores = [json.loads(Path(path).read_bytes())['mau']['kiem'] for path in sys.argv[4:6]]
if len(cores) != 2:
    raise ValueError('Pass old and new V2 JSON files')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(service_workers='block')
    page.route('**/*', handle)
    page.goto('https://offline.invalid/')
    print(page.evaluate("""async cores => {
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
      const foes = ['cuu_anh','cung_ky','quy_vuong','bat_hoa_cot','van_kiem_oan_hon',
        'tran_mon_thach_tuong','am_hoa_hon_vuong','co_vuong_ho_phap','thien_lai_chan_quan','tran_nhac_chan_quan'];
      function battle(p, opponents, count) {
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
        return {regen:ta.linhLucMoiLuot, power:ta.spellPower, battles:opponents.map(id=>{
          let wins=0, unresolved=0, max=0;
          for(let seed=1; seed<=count; seed++){
            const req={enemyId:'enemy.'+id,batBuoc:true};
            const enemy=n2(ta,c.enemies.get(req.enemyId),c,req);
            const t=yx(Yg(structuredClone(ta),enemy,req,seed),c);
            wins+=Number(t.thang);
            unresolved+=Number(t.ketQua.boChay||t.ketQua.enemyFled);
            max=Math.max(max,t.nHiep);
          }
          return {id,wins,unresolved,max};
        })};
      }
      const results=[];
      for (const stage of [1,2,3,4,5]) {
        nv.canhGioi=stage;
        nv.tuoi=stage===5 ? 500 : 25;
        nv.tuVi=stage===5 ? 8200 : 0;
        const opponents=stage===5 ? foes : [...c.enemies.values()]
          .filter(e=>e.canh_gioi===stage && e.id.startsWith('enemy.'))
          .map(e=>e.id.slice(6)).sort().slice(0,5);
        if(!opponents.length) throw Error('No opponents');
        for (const [version,core] of cores.entries()) {
          const items=core[stage].map(([id])=>id);
          nv.kinhMach=f.taoKinhMach(c.theChat.get(nv.theChat),nv.linhCan,se.fromSeed('demo'),c.linhCan.get('linh_can.thien'));
          const grid=f.khuonCua(c,nv);
          nv.kinhMach.trangThai=grid.vung.map(zone=>zone<=stage?'thong':'an');
          nv.tuiDo=Object.fromEntries(items.map(id=>[id,1]));
          nv.kinhMach.daLinhNgo=items;
          const plan=[];
          if(stage===5) {
            plan.push(...samples[version]);
            if(plan.map(x=>x.item).join()!==items.join()) throw Error('Unexpected stage 5 IDs');
          } else {
            // Greedy first connected fit, one copy each. Never force an invalid placement.
            for(const id of items) {
              for(const pos of f.validPlacements(nv,c,id,[0,1,2,3])) {
                nv.kinhMach.manh.push(pos);
                if(f.tinhKinhMach(nv,c).manh.every(m=>m.thong)){plan.push(pos);break}
                nv.kinhMach.manh.pop();
              }
            }
          }
          results.push({stage,version,plan,omitted:items.filter(id=>!plan.some(x=>x.item===id)),
            ...battle(plan,opponents,stage===5?20:5)});
        }
      }
      return results;
    }""", cores))
    browser.close()
