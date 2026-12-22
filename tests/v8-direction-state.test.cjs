// Standalone, no browser or real saves: node --test tests/v8-direction-state.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const read = name => readFileSync(join(__dirname,'../tools/htt_v8/them/',name),'utf8');
function cut(name, from, to) {
  const source = read(name), start = source.indexOf(from), end = source.indexOf(to, start);
  assert(start>=0 && end>start, `Không tìm được đoạn ${from} trong ${name}`);
  return source.slice(start,end);
}
const code = cut('29-huong-bo.js','function huyKhoaBo(','/* Phái tà chiếm nhiều ô') +
  cut('30-kinh-mach.js','function mauKiep(','/* tm4-1330');

function load(CFG, run) {
  return runInNewContext(code+'\nmauChonBo', {
    CFG, runNow:()=>run, boAct:()=>0,
    seedKey:()=>String(run.seed)+'|'+String(run.namBatDau),
    saveCfg(){}
  });
}

test('Dời Đường tu cũ vào Build mẫu một lần, tách từng bộ và khôi phục sau đổi kiếp, tải lại',()=>{
  const run = {seed:42, namBatDau:1000, kiep:1, nhanVat:{}};
  const cfg = {kmDuong:'school.kiem', kmBoAct:0,
    kmBoHuong:[{duong:'school.kiem',muc:'chien'},{duong:'school.the',muc:'bequan'},{duong:null,muc:'dotpha'}],
    kmMauBo:{0:'phai:ngu_thu'}};
  const first = load(cfg,run);
  // Bộ 1 đã chọn ở Build mẫu nên giữ; Bộ 2 chỉ có Đường tu cũ nên lấy Đường tu; Bộ 3 chưa chọn gì.
  assert.deepEqual([0,1,2].map(first),['phai:ngu_thu','phai:the','auto']);
  assert.equal('kmDuong' in cfg,false);
  assert.deepEqual(cfg.kmBoHuong.map(h=>[h.muc,'duong' in h]),[['chien',false],['bequan',false],['dotpha',false]]);
  run.kiep++;
  assert.deepEqual([0,1].map(first),['auto','auto']);
  cfg.kmMauBo[0]='phai:the';
  const restored = JSON.parse(JSON.stringify(cfg));
  const again = load(restored,run);
  assert.equal(again(0),'phai:the');
  run.kiep--;
  assert.deepEqual([0,1].map(again),['phai:ngu_thu','phai:the']);
  run.kiep++;
  assert.equal(again(0),'phai:the');
  run.seed=43;
  assert.equal(again(0),'auto');
});

test('Cấu hình kmMauPhai rất cũ vẫn là lựa chọn của Build mẫu',()=>{
  const cfg = {kmMauPhai:'kiem', kmDuong:'school.the', kmBoAct:1, kmBoHuong:[{muc:'chien'},{muc:'bequan'}]};
  const run = {seed:1, namBatDau:1, kiep:1, nhanVat:{}};
  assert.deepEqual([0,1].map(load(cfg,run)),['phai:kiem','phai:kiem']);
  assert.equal(cfg.kmMauPhai,null);
});

test('Hướng dùng chung mọi bộ, chưa có kiếp thì chưa nhận, lịch sử kiếp của bản cũ vẫn đọc được',()=>{
  const cfg={kmBoRieng:false,kmDuong:'school.am',kmBoAct:1,kmMauBo:{1:'combo:fixture'}};
  const run={};
  const read=load(cfg,run);
  assert.equal(read(1),'auto');
  assert.equal(cfg.kmMauKiep,undefined);
  Object.assign(run,{seed:0,namBatDau:1000,kiep:1,nhanVat:{}});
  // Bộ đang dùng đã chọn combo nên combo thành hướng chung, thắng Đường tu cũ.
  assert.deepEqual([0,1,2].map(read),['combo:fixture','combo:fixture','combo:fixture']);
  run.namBatDau++;
  assert.equal(read(1),'auto');
  run.namBatDau--;
  assert.equal(read(0),'combo:fixture');

  const old={kmBoAct:0,kmMauKiep:'["9|9",1]',kmMauBo:{},kmBoHuong:[],
    kmMauLuu:{'["5|5",1]':{mau:{1:'phai:kiem'},shared:'school.phu',directions:['school.phu','school.the']}}};
  const life={seed:5,namBatDau:5,kiep:1,nhanVat:{}};
  assert.deepEqual([0,1].map(load(old,life)),['phai:phu','phai:kiem']);
});
