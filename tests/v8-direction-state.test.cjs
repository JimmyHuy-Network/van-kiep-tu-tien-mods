// Standalone, no browser or real saves: node --test tests/v8-direction-state.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const source = readFileSync(join(__dirname,'../tools/htt_v8/them/30-kinh-mach.js'),'utf8');
const start = source.indexOf('function mauKiep(');
const end = source.indexOf('function mauPhai(',start);
assert(start>=0 && end>start,'Không tìm được hàm đọc hướng của bộ');

function load(CFG, run) {
  return runInNewContext(source.slice(start,end)+'\nmauChonBo', {
    CFG, runNow:()=>run,
    seedKey:()=>String(run.seed)+'|'+String(run.namBatDau),
    saveCfg(){}
  });
}

test('Giữ hướng cũ một lần, tách từng bộ và khôi phục sau đổi kiếp, tải lại',()=>{
  const run = {seed:42, namBatDau:1000, kiep:1, nhanVat:{}};
  const cfg = {kmDuong:'school.kiem', kmBoAct:0, kmMauPhai:'kiem',
    kmBoHuong:[{duong:'school.kiem',muc:'chien'},{duong:'school.the',muc:'bequan'}],
    kmMauBo:{0:'phai:ngu_thu'}};
  const first = load(cfg,run);
  assert.equal(first(0),'phai:ngu_thu');
  assert.equal(first(1),'phai:kiem');
  assert.equal(cfg.kmMauPhai,null);
  run.kiep++;
  assert.equal(first(0),'auto');
  assert.equal(first(1),'auto');
  assert.equal(cfg.kmDuong,null);
  assert.equal(cfg.kmBoHuong[1].duong,null);
  assert.equal(cfg.kmBoHuong[1].muc,'bequan');
  cfg.kmMauBo[0]='phai:the';
  const restored = JSON.parse(JSON.stringify(cfg));
  const read = load(restored,run);
  assert.equal(read(0),'phai:the');
  run.kiep--;
  assert.equal(read(0),'phai:ngu_thu');
  assert.equal(read(1),'phai:kiem');
  assert.equal(restored.kmDuong,'school.kiem');
  assert.equal(restored.kmBoHuong[1].duong,'school.the');
  run.kiep++;
  assert.equal(read(0),'phai:the');
  run.seed=43;
  assert.equal(read(0),'auto');
});

test('Không nhận cấu hình cũ khi chưa có kiếp, giữ hướng chung khi quay lại',()=>{
  const cfg={kmBoRieng:false,kmDuong:'school.am',kmMauBo:{1:'combo:fixture'}};
  const run={};
  const read=load(cfg,run);
  assert.equal(read(1),'auto');
  assert.equal(cfg.kmMauKiep,undefined);
  Object.assign(run,{seed:0,namBatDau:1000,kiep:1,nhanVat:{}});
  assert.equal(read(1),'combo:fixture');
  run.namBatDau++;
  assert.equal(read(1),'auto');
  assert.equal(cfg.kmDuong,null);
  run.namBatDau--;
  assert.equal(read(1),'combo:fixture');
  assert.equal(cfg.kmDuong,'school.am');
});
