"""Offline Chromium preview on verified 0.3.4 content. Pass GAME_JS REACT_JS CONTENT_JSON."""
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


game = read(sys.argv[1], '581c801d8d39f9b5cb6e95cd6deaa6bdb7e6706f555d17185812e0e393e4f7d8')
react = read(sys.argv[2], '3670321a3c86944504f864256fcdedf11f5d526eb37a3b0e1a724db2e28a8521')
content = read(sys.argv[3], '2aae82b85747796cffecc673f13e9afdcccc7e50724ee772c7f804a8fd865fdb')
game = game.split('Hoi();feo();Teo();NFt();iei();Ati();Cti();VZt();const Seo=')[0] + (
    'Object.assign(window,{Yg:Am,yx:OB,__:e_,tvn:AMn,n2:NO,se:ce});'
)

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


source = Path('mods/ho_tro_tan_thu_tm_v8/main.js').read_text()
preview = source[source.index('const kmKhoaManh ='):source.index('function kmApDung(')]
fixture = r"""
async preview => {
  const raw = await (await fetch('/data')).json();
  const ct = tvn(Object.fromEntries(Object.entries(raw).filter(([k]) => k.startsWith('/content/'))));
  const K = Object.fromEntries(Object.entries(TTP('core/character/kinh_mach')));
  const nv = {theChat:'the_chat.kiem_cot', linhCan:{pham:'thien',he:['kim']},
    canhGioi:5,tieuCanhGioi:3, tuiDo:{},linhThach:100000};
  const km = nv.kinhMach = K.taoKinhMach(ct.theChat.get(nv.theChat),nv.linhCan,se.fromSeed('demo'),ct.linhCan.get('linh_can.thien'));
  km.trangThai.fill('thong');
  const choices = [];
  for (const [id,it] of ct.items) {
    if (!K.laManh(it) || it.canh_gioi > 5) continue;
    nv.tuiDo[id] = 1;
    const pos = K.validPlacements(nv,ct,id,[0,1,2,3]).find(p => {
      km.manh = [p];
      const connected = K.tinhKinhMach(nv,ct).manh.every(m=>m.thong);
      km.manh = [];
      return connected;
    });
    if (pos) choices.push(pos);
    if (choices.length === 3) break;
  }
  const [a,b,c] = choices;
  if (!c) throw Error('Could not find three valid fixtures');
  delete nv.tuiDo[c.item];
  km.loadouts = [{pieces:[a]},{pieces:[]}];
  km.daLinhNgo = [a.item,b.item,c.item];
  const ctx = {run:{nhanVat:nv},content:ct};
  const CFG = {kmBuild:{seed:1,mt:'chien',plan:[c]}};
  const views = {purchase:30,moves:true};
  const scores = {[a.item]:10,[b.item]:20};
  const deps = {CFG,
    safe:(fn, fallback)=>{try{return fn()}catch{return fallback}},boAct:()=>1,boDs:n=>n.kinhMach.loadouts,mauHuong:()=>({muc:'chien'}),
    seedKey:()=>1,muaKhoa:()=>'',ctxNow:()=>ctx,num:String,itemName:(_,id)=>id,
    nguonMon:()=>({loai:'du',ten:'Tiệm thử'}),
    kmMay:()=>({K,mt:'chien',camMa:()=>false,chon:async()=>{await new Promise(resolve=>setTimeout(resolve,100));return {tot:views.moves,R:{plan:[b]}}},
      tinh:n=>({...K.tinhKinhMach(n,ct), fixtureId:n.kinhMach.manh[0].item}),diemThat:p=>scores[p.fixtureId]??views.purchase}),
    el:tag=>document.createElement(tag),
    btn:(title,click)=>Object.assign(document.createElement('button'),{textContent:title,onclick:click})
  };
  const build = new Function(...Object.keys(deps), preview+'; return kmMoiBox()');
  const draw=()=>build(...Object.values(deps));
  document.body.append(draw());
  window.redrawPreview=()=>document.body.replaceChildren(draw());
  window.fixture = {views, c:c.item, before:JSON.stringify(nv), unchanged:()=>JSON.stringify(nv)===window.fixture.before};
}
"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(service_workers='block')
    page.route('**/*', handle)
    page.goto('https://offline.invalid/')
    page.evaluate("() => {window.TTP=key=>{const [names,get]=__tuTienPatch[key];return Object.fromEntries(names.split(',').map((k,i)=>[k,get()[i]]))}}")
    page.evaluate(fixture, preview)
    button = page.get_by_role('button', name='So đồ có sẵn · chỉ xem')
    button.click()
    page.evaluate('redrawPreview()')
    page.get_by_text('tiệm dự đoán', exact=False).wait_for(timeout=3000)
    text = page.locator('body').inner_text()
    assert 'Bộ 2 trống. Mốc Bộ 1' in text and 'Gắn ngay' in text and 'còn hàng' not in text and '%' not in text, text
    page.evaluate('fixture.views.purchase=15')
    button.click()
    page.get_by_text('chưa đủ bằng chứng để khuyên mua', exact=False).wait_for(timeout=3000)
    assert page.evaluate('fixture.unchanged()')
    page.evaluate('fixture.views.moves=false')
    button.click()
    page.get_by_text('Chưa cần đổi', exact=False).wait_for(timeout=3000)
    print('PASS: Chromium preview, native placement, three UI cases, readonly fixture')
    browser.close()
