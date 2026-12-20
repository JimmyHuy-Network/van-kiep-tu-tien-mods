// node --test tests/v8-build-order.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

function extract(file, name) {
  const src = readFileSync(join(__dirname, '../tools/htt_v8/them', file),'utf8');
  const a = src.indexOf('function '+name+'(');
  const b = src.indexOf('\n'+(name==='kmMay'?'  ':'')+'}',a);
  assert(a>=0 && b>a);
  return src.slice(a,src.indexOf('}',b)+1);
}

function model(extra, groups, { base = 1e6, swap = false } = {}) {
  const ids = swap ? ['core','old','extra'] : ['core','extra'];
  const nv = {tuiDo:Object.fromEntries(ids.map(id=>[id,1])),
    kinhMach:{manh:(swap ? ['core','old'] : ['core']).map(item=>({item}))}};
  const items = new Map(ids.map(id=>[id,{}]));
  const K = {
    laManh:()=>true, namLinhNgo:()=>0,
    validPlacements:(s,c,item)=>s.kinhMach.manh.length>=2 || s.kinhMach.manh.some(p=>p.item===item) ? [] : [{item}],
    tinhKinhMach(s) {
      const manh = s.kinhMach.manh.map(p=>({...p,thong:true}));
      return {manh,linhLuc:manh.reduce((sum,p)=>sum+(p.item==='core'?base:p.item==='old'?0:extra),0)};
    }
  };
  const kmMay = runInNewContext(extract('29-build-hien-thi.js','huyDkHang')+'\n'+
    extract('30-kinh-mach.js','kmMay')+'\nkmMay', {
    structuredClone, performance, setTimeout, thaoMax:()=>1, CFG:{}, C:()=>K,
    safe(f,d) { try { return f(); } catch { return d; } },
    huyDuongCuaBo:()=>'', huyBuildDieuKien:()=>null,
    huyDkNhom:()=>groups.map(id=>({ids:[id]})),
    huyDkGiuManh:()=>true, huyDkTheoPlan:()=>null,
    huyChoMa:()=>false, laDoMa:()=>false, uyMa:()=>({uy:0})
  });
  return kmMay({run:{nhanVat:nv},content:{items}},{kieu:swap?'ky':'nhanh'});
}

for (const extra of [100,1e-7,0,-100]) {
  test('Giữ hạng ở điểm nền lớn, chênh '+extra, async () => {
    const m = model(extra,['core']);
    const {R,tot} = await m.chon(()=>()=>{},500);
    assert.equal(tot,extra>0);
    assert.equal(R.d,1e6+Math.max(0,extra));
    assert.equal(m.soSanh(R.sau,m.moc)>0,extra>0);
  });
}

test('Đủ thêm nhóm ưu tiên trước điểm, giữ điểm báo cáo là số', async () => {
  const m = model(-500000,['core','extra']);
  const {R,tot,gainCore} = await m.chon(()=>()=>{},500);
  assert.ok(tot && gainCore);
  assert.equal(R.d,500000);
  assert.ok(m.soSanh(R.sau,m.moc)>0);
  assert.ok(m.soSanh(m.moc,R.sau)<0);
});

test('Loại ứng viên có điểm không hữu hạn dù mở thêm nhóm bắt buộc', async () => {
  for (const invalid of [NaN, Infinity, -Infinity]) {
    const m = model(invalid,['core','extra']);
    const {R,tot} = await m.chon(()=>()=>{},500);
    assert.equal(tot,false);
    assert.equal(R.d,1e6);
  }
});

test('Cùng hạng: thay mảnh để nhận nâng cấp 1000 → 1001', async () => {
  const m = model(1,['core'],{base:1000,swap:true});
  const {R,tot} = await m.chon(()=>()=>{},500);
  assert.equal(tot,true);
  assert.equal(R.d,1001);
  assert.equal(R.plan.map(p=>p.item).sort().join(','),'core,extra');
});
