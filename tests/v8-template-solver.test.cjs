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

// Đồng hồ giả: mỗi lần tính tốn `cost` ms, mỗi lần nhường cho game vẽ mất `wait` ms. Không phụ thuộc tốc độ máy chạy test.
function fixture(templateIds, {wait = 0, weights, cost = 0, cells = [0,1,2], best = false} = {}) {
  const nv = {
    tuiDo:{a:3, b:1, bad:1, closed:1, evil:1, n:1, clash:1},
    natal:{item:'n'}, kinhMach:{manh:[pos('lock',0), pos('extra',1)]}
  };
  const clock = {t:0, yields:0};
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
      return cells.filter(x=>!s.kinhMach.manh.some(q=>q.x===x)).map(x=>pos(id,x));
    },
    tinhKinhMach(s) {
      clock.t += cost;
      const manh = s.kinhMach.manh.map(p=>({...p, thong:p.item!=='closed'}));
      return {manh, linhLuc:-manh.length, diemNghich:manh.some(p=>p.item==='clash') ? 1 : 0};
    }
  };
  const kmMay = runInNewContext(src.slice(start,end+4)+'\nkmMay', {
    structuredClone, performance:{now:() => clock.t += 0.001}, setTimeout:f => { clock.yields++; clock.t += wait; setImmediate(f); }, CFG:{}, C:()=>K,
    safe(f,d) { try { return f(); } catch { return d; } },
    huyHuongBo:() => ({k:'', ta:false, biet:false, diem:() => 0}), huyMaManh:m => m?.item?.id || m?.item, huyBuildDieuKien:()=>null, huyDkNhom:()=>[],
    thaoMax:() => 1, huyChoMa:()=>false, laDoMa:(_,id)=>id==='evil', uyMa:()=>({uy:0}),
    kmKhoaManh:p=>[p.item,p.x,p.y,p.xoay].join('|')
  });
  const {giai} = kmMay({run:{nhanVat:nv},content}, best ? {that:true,pathBoard:0} : {templateIds,templateNang:weights,that:true,pathBoard:0});
  return {nv,giai,clock};
}

test('Chỉ xếp món mẫu hợp lệ dù điểm âm, không tự thêm bản sao hoặc món cũ', async () => {
  const {nv,giai} = fixture(['a','a','b','bad','closed','evil','n','missing']);
  const old = structuredClone(nv);
  const result = await giai();
  assert.deepEqual(Array.from(result.plan,p=>p.item),['a','b']);
  assert.deepEqual(nv,old);
});

test('Máy vẽ chậm: lúc nhường luồng không trừ vào thời gian tính, vẫn gắn đủ mẫu', async () => {
  const {nv,giai,clock} = fixture(['a','b','c'], {cost:12, wait:80});
  nv.tuiDo.c = 1;
  const result = await giai(false, () => {}, 250);
  assert.deepEqual(Array.from(result.plan, p => p.item).sort(), ['a','b','c']);
  assert(clock.yields > 2);
});

test('Tốt nhất từ đồ đang có: máy vẽ chậm vẫn được tính ít nhất nửa thời gian, máy nhanh không chạy lâu hơn', async () => {
  const run = async wait => {
    let slices = 0;
    const {nv,giai,clock} = fixture(null, {best:true, cost:3, wait});
    nv.tuiDo = Object.fromEntries(Array.from({length:60}, (_, i) => ['mon' + i, 1]));
    nv.kinhMach.manh = [];
    await giai(false, () => { slices++; }, 700, [], 3);
    return {slices, ms:clock.t};
  };
  const fast = await run(4), slow = await run(120), stuck = await run(1000);
  assert(fast.slices > 9 && fast.ms < 800, 'Bài toán phải đủ lớn để chạm giới hạn thời gian');
  assert(slow.slices >= fast.slices * 0.45, `máy vẽ chậm ${slow.slices} lát, máy nhanh ${fast.slices} lát`);
  assert(stuck.ms < 700 * 3 + 1100, 'Vẫn phải dừng khi chờ quá lâu');
});

test('Không đủ ô: giữ món có trọng số cao, bỏ món thêm', async () => {
  const {nv,giai} = fixture(['a','b','c'], {cells:[0,1], weights:new Map([['a',0.1],['b',4],['c',2]])});
  nv.tuiDo.c = 1;
  const result = await giai(false, () => {}, 300);
  assert.deepEqual(Array.from(result.plan, p => p.item).sort(), ['b','c']);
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
