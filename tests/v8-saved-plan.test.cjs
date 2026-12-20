const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const path = require('node:path');
const source = readFileSync(path.join(__dirname,'../tools/htt_v8/them/31-km-da-luu.js'),'utf8');

test('Build đã lưu khôi phục đúng bộ, kiếp và giá, không dùng cache cũ', () => {
  const b = {seed:'s',kiep:1,bo:1,mt:'chien',cg:2,mua:['b','a'],thuTu:['a','b'],plan:[{item:'b'},{item:'c'}]};
  const cfg = {kmMuc:'chien',kmBoAct:0,kmBuild:{...b,bo:0,mua:['other']},kmBuildBo:[null,b]};
  const nv = {canhGioi:2,kinhMach:{manh:[{item:'c'}]},tuiDo:{}};
  const ctx = {run:{kiep:1,nhanVat:nv},content:{items:new Map()}};
  let shop;
  const el = (_,style,text='')=>({children:[],get text(){return text+' '+this.children.map(c=>c.text).join(' ');},setAttribute(){},append(child){this.children.push(child);}});
  const {huyBuildDaLuu:load,huyBangDaLuu:render}=runInNewContext(source+';({huyBuildDaLuu,huyBangDaLuu})',{
    CFG:cfg, boAct:()=>1, seedKey:()=>'s', G:()=>({shopView:()=>shop}),
    safe:(fn,d)=>{try{return fn();}catch{return d;}}, S:{}, el, SO_TRON:['①','②'], num:String,
    nguonMon:()=>({loai:'thay',gia:999}),nguonTxt:n=>String(n.gia),
    huyMoNguon:()=>el('details','','Tra tất cả nguồn')
  });
  assert.equal(load(ctx).ds.map(x=>x.id).join(','),'a,b,c');
  const stale = {plan:b,reason:'lỗi',combo:{plan:b,ds:[{id:'b',dong:1}]}};
  const first = render(ctx,load(ctx,stale)).text;
  assert.match(first,/Bước ① a/);
  assert.match(first,/Tra tất cả nguồn/);
  assert.match(first,/✓ c/);
  assert.doesNotMatch(first,/999|100%|other/);
  nv.tuiDo.a=1;
  shop={offers:[{itemId:'b',unitPrice:72}]};
  const second=render(ctx,load(ctx)).text;
  assert.match(second,/✓ a/);
  assert.match(second,/Bước ① b/);
  assert.match(second,/72 linh thạch/);
  shop.offers[0].lockedReason='khóa';
  assert.doesNotMatch(render(ctx,load(ctx)).text,/72 linh thạch/);
  ctx.run.kiep=2;
  assert.equal(load(ctx),null);
  ctx.run.kiep=1;
  b.seed='other';
  assert.equal(load(ctx),null);
});

test('Đã đồng bộ thì không hồi sinh snapshot; bộ chưa đồng bộ vẫn đọc đúng snapshot', () => {
  const a = {seed:'s',kiep:1,bo:0,mua:['a']};
  const b = {seed:'s',kiep:1,bo:1,mua:['b']};
  const cfg = {kmBoAct:0,kmBuild:a,kmBuildBo:[a,b]};
  const ctx = {run:{kiep:1,nhanVat:{}},content:{items:new Map()}};
  let board = 0;
  const load = runInNewContext(source+';huyBuildDaLuu',{
    CFG:cfg, boAct:()=>board, seedKey:()=>'s', safe:(fn,d)=>{try{return fn();}catch{return d;}}
  });
  assert.equal(load(ctx).plan,a);
  cfg.kmBuild = null;
  assert.equal(load(ctx),null,'null của bộ đã đồng bộ là xóa có chủ ý');
  board = 1;
  assert.equal(load(ctx).plan,b);
  ctx.run.kiep = 2;
  assert.equal(load(ctx),null);
});

test('Xóa cả bản đang dùng và snapshot của đúng bộ, giữ bản bộ bên cạnh', () => {
  const a = {seed:'s',kiep:1,bo:0,mua:['a']};
  const b = {seed:'s',kiep:1,bo:1,mua:['b']};
  const cfg = {kmBoAct:0,kmBuild:a,kmBuildBo:[a,b]};
  const MUA = {manualBuild:{},combo:{},kq:new Map([['a',{}]])};
  const KM_TD = {k:'old',bk:'old'};
  let saved;
  const clear=runInNewContext(source+';huyXoaBuildDangDung',{
    CFG:cfg, MUA, KM_TD, DATA_VER:0, boDongBo(){}, boAct:()=>0, runNow:()=>({nhanVat:{}}),
    saveCfg(){saved=JSON.parse(JSON.stringify(cfg));}
  });
  clear();
  assert.equal(saved.kmBuild,null);
  assert.deepEqual(saved.kmBuildBo,[null,b]);
  assert.equal(MUA.manualBuild,null);
  assert.equal(MUA.kq.size,0);
  assert.deepEqual(KM_TD,{k:'',bk:''});
});
