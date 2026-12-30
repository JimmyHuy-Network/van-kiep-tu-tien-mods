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
  const el = (tag,style,text='')=>({tag,children:[],get childNodes(){return this.children;},get text(){return text+' '+this.children.map(c=>c.text).join(' ');},setAttribute(){},append(...children){this.children.push(...children);}});
  const {huyBuildDaLuu:load,huyBangDaLuu:render,huyKmSoBuildDaLuu:compare,huyKmTruocSau:stats}=runInNewContext(source+';({huyBuildDaLuu,huyBangDaLuu,huyKmSoBuildDaLuu,huyKmTruocSau})',{
    structuredClone, kmMay:()=>({
      tinh:n=>({'Linh lực':n.kinhMach.manh[0]?.item==='b'?10:5,'Hộ thể':3}),
      cs:k=>k,DV:{'Hộ thể':'%'}
    }),
    CFG:cfg, boAct:()=>1, huyMaMuc:()=> 'can', seedKey:()=>'s', G:()=>({shopView:()=>shop}),
    safe:(fn,d)=>{try{return fn();}catch{return d;}}, S:{}, el, SO_TRON:['①','②'], num:String,
    nguonMon:()=>({loai:'thay',gia:999}),nguonTxt:n=>String(n.gia),
    huyMoNguon:()=>el('details','','Tra tất cả nguồn'), MUC:{}, huyNgoTinh:()=>0,
  });
  assert.equal(load(ctx).ds.map(x=>x.id).join(','),'a,b,c');
  const stale = {plan:b,reason:'lỗi',combo:{plan:b,ds:[{id:'b',dong:1}]}};
  const panel = render(ctx,load(ctx,stale));
  const first = panel.text;
  assert.match(panel.children.find(x=>x.tag==='details').text,/Đã có 1 món/);
  assert.equal(compare(ctx,load(ctx)), null, 'Không mô phỏng ID đã không còn trong game');
  ctx.content.items.set('b',{ten:'b'});
  ctx.content.items.set('c',{ten:'c'});
  const prev = structuredClone(nv);
  const cmp = compare(ctx,load(ctx));
  assert.equal(cmp.before['Linh lực'],5);
  assert.equal(cmp.now['Linh lực'],10);
  assert.deepEqual(nv,prev,'Chỉ mô phỏng trên bản sao');
  const comparison = stats(cmp.before,cmp.now,cmp.units,'ghi chú',cmp.full).text;
  assert.match(comparison,/Chỉ số Trước → Sau.*Đang dùng.*Vừa gắn.*Linh lực.*5.*→ 10/);
  assert.doesNotMatch(comparison,/Đủ lực/,'Không có số giả định thì không thêm cột');
  assert.doesNotMatch(comparison,/Hộ thể/);
  nv.canhGioi=3;
  assert.equal(compare(ctx,load(ctx)),null);
  nv.canhGioi=2;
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

test('Xóa Build riêng từng bộ và giữ dấu xóa qua lần tải lại', () => {
  const nv = { active:0, kinhMach:{manh:[]} };
  const ctx = {run:{kiep:1, nhanVat:nv},content:{items:new Map()}};
  const a = {seed:'s',kiep:1,bo:0,plan:[{item:'a'}]};
  const b = {seed:'s',kiep:1,bo:1,plan:[{item:'b'}]};
  const cfg = {kmBoAct:0,kmBuild:a,kmBuildBo:{0:a,1:b}};
  const boot = current => runInNewContext(source+';({huyXoaBuild,huyBuildDaXoa,huyBuildDaLuu})',{
    CFG:current, BUILD_OWNER:{canBuild:()=>true}, ctxNow:()=>ctx, boAct:()=>nv.active,
    boDongBo:()=>{}, safe:(callback,fallback)=>{try{return callback();}catch{return fallback;}}, MUA:{kq:new Map()}, KM_TD:{},
    DATA_VER:0, saveCfg:()=>{}, seedKey:()=>'s',
    kmKhoaTuLap:arg=>[arg.run.kiep,nv.active,arg.run.nhanVat.newItems || ''].join('|'),
  });
  const first = boot(cfg);
  first.huyXoaBuild(true);
  assert.equal(cfg.kmBuildBo[0],null);
  assert.equal(first.huyBuildDaXoa(ctx),true);

  nv.active = 1;
  assert.equal(first.huyBuildDaLuu(ctx).plan,b);
  cfg.kmBoAct = 1;
  cfg.kmBuild = b;
  assert.equal(first.huyBuildDaXoa(ctx),false);

  const restored = JSON.parse(JSON.stringify(cfg));
  nv.active = 0;
  const afterReload = boot(restored);
  assert.equal(afterReload.huyBuildDaLuu(ctx),null);
  restored.kmBoAct = 0;
  restored.kmBuild = null;
  assert.equal(afterReload.huyBuildDaXoa(ctx),true);
  nv.newItems = 'new';
  assert.equal(afterReload.huyBuildDaXoa(ctx),false);
  assert.equal(restored.kmBuildBo[1].plan[0].item,'b');
});
