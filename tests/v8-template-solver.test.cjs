// node --test tests/v8-template-solver.test.cjs
// Test luồng chọn ứng viên với API giả lập, không dùng điểm giả để suy luận sức chiến đấu.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const src = readFileSync(join(__dirname, '../tools/htt_v8/them/30-kinh-mach.js'), 'utf8');
const start = src.indexOf('function kmMay(');
const end = src.indexOf('\n  }', start);
assert(start >= 0 && end > start);
const pos = (item, x) => ({item, x, y:0, xoay:0});

function fixture(templateIds) {
  const nv = {
    tuiDo:{a:3, b:1, bad:1, closed:1, evil:1, n:1, clash:1},
    natal:{item:'n'}, kinhMach:{manh:[pos('lock',0), pos('extra',1)]}
  };
  const content = {items:{get:id=>({id})}};
  const K = {
    laManh:()=>true, namLinhNgo:()=>1,
    itemPlaceError(s, it, id, index) {
      assert.equal(it.id,id);
      assert.equal(index,-1);
      return id === 'bad' ? 'Cảnh giới' : null;
    },
    validPlacements(s, ct, id, rot) {
      assert.equal(ct,content);
      assert.deepEqual([...rot],[0,1,2,3]);
      return [0,1,2].filter(x=>!s.kinhMach.manh.some(q=>q.x===x)).map(x=>pos(id,x));
    },
    tinhKinhMach(s) {
      const manh = s.kinhMach.manh.map(p=>({...p, thong:p.item!=='closed'}));
      return {manh, linhLuc:-manh.length, diemNghich:manh.some(p=>p.item==='clash') ? 1 : 0};
    }
  };
  const kmMay = runInNewContext(src.slice(start,end+4)+'\nkmMay', {
    structuredClone, performance, setTimeout, CFG:{}, C:()=>K,
    safe(f,d) { try { return f(); } catch { return d; } },
    huyHuongBo:() => ({k:'', ta:false, biet:false, diem:() => 0}), huyMaManh:m => m?.item?.id || m?.item, huyBuildDieuKien:()=>null, huyDkNhom:()=>[],
    huyChoMa:()=>false, laDoMa:(_,id)=>id==='evil', uyMa:()=>({uy:0}),
    kmKhoaManh:p=>[p.item,p.x,p.y,p.xoay].join('|')
  });
  const {giai} = kmMay({run:{nhanVat:nv},content},{templateIds,that:true,pathBoard:0});
  return {nv,giai};
}

test('Chỉ xếp món mẫu hợp lệ dù điểm âm, không tự thêm bản sao hoặc món cũ', async () => {
  const {nv,giai} = fixture(['a','a','b','bad','closed','evil','n','missing']);
  const old = structuredClone(nv);
  const result = await giai();
  assert.deepEqual(Array.from(result.plan,p=>p.item),['a','b']);
  assert.deepEqual(nv,old);
});

test('Giữ nguyên khóa ngoài mẫu, từ chối tọa độ khóa đã cũ', async () => {
  const {giai} = fixture(['a','b']);
  const result = await giai(false,()=>{},500,[pos('lock',0)]);
  assert.deepEqual(structuredClone(result.plan),[pos('lock',0),pos('a',1),pos('b',2)]);
  assert.equal(await giai(false,()=>{},500,[pos('lock',1)]),null);
});

test('Không thay bằng đồ ngoài mẫu nếu trống, thiếu, chưa thông hoặc phải tránh nghịch', async () => {
  for (const ids of [[],['missing'],['closed'],['clash']])
    assert.equal((await fixture(ids).giai(true)).plan.length,0);
  assert.equal((await fixture(['clash']).giai(false)).plan.length,1);
  assert.equal(await fixture(null).giai(),null);
});
