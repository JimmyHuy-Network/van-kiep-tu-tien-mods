// node --test tests/v8-mau-de-kiem.test.cjs
// Mẫu đồ dễ kiếm: chọn loại mẫu, dùng món đang có trước, và phân biệt nguồn đã xác minh với nguồn dự đoán.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const read = name => readFileSync(join(__dirname, '../tools/htt_v8/them/', name), 'utf8');
function cut(name, from, to) {
  const source = read(name), start = source.indexOf(from), end = source.indexOf(to, start);
  assert(start >= 0 && end > start, `Không tìm được đoạn ${from} trong ${name}`);
  return source.slice(start, end);
}
const plain = value => JSON.parse(JSON.stringify(value));
const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };

/* Món giả: loai là phân loại mảnh, thu là loại đồng hành tâm pháp mở, cg là cảnh giới cần để gắn. */
const ITEMS = new Map(Object.entries({
  chieu:{}, khien:{}, gay:{}, hiem:{}, hiem_cao:{cg:5}, tam:{}, khac:{},
  khe_de:{loai:'tam_phap', thu:'thu'}, khe_hiem:{loai:'tam_phap', thu:'thu'}, khe_thay:{loai:'tam_phap', thu:'thu'},
  khe_quy:{loai:'tam_phap', thu:'hon'}, tam_phap:{loai:'tam_phap'},
}).map(([id, x]) => [id, {id, loai:x.loai || 'phap_khi', cg:x.cg || 0, ngu_linh:x.thu ? {loai:x.thu} : undefined}]));

function load({cfg = {}, cells = {}, bag = {}, placed = [], realm = 4} = {}) {
  const nv = {canhGioi:realm, tuiDo:bag, kinhMach:{manh:placed.map(item => ({item}))}};
  const api = runInNewContext(read('29-mau-da-thu.js') + '\n({huyMauO,huyMauLoai,huyMauTran,huyMauTranChon,huyMauTranKhoa,huyMauTranNang,huyLenhTran})', {
    CFG:cfg, BUILD_MAU:{tran:{ngu_thu:cells}}, HUY_HUYET_NHOM:{}, HUY_KHE:{},
    C:() => ({loaiManh:i => i.loai, canhGioiDungManh:i => i.cg}), boAct:() => 0, boDs:() => [],
  });
  return {...api, ctx:{run:{nhanVat:nv}, content:{items:ITEMS}}, p:{k:'ngu_thu'}};
}
const cell = (macDinh, de = [['chieu', 'atk', '', []]]) => ({mon:[['hiem', 'atk', '', []]], dai:{game:'thử'}, de:{mon:de, macDinh, ly:''}});

test('Chưa chọn thì theo mặc định của từng ô, đã chọn thì theo người chơi, ô không có đồ dễ kiếm luôn là mẫu đầy đủ', () => {
  const cells = {3:cell(true), 4:cell(false), 5:{mon:[['hiem', 'atk', '', []]]}};
  const ids = (cfg, realm) => { const m = load({cfg, cells}); return m.huyMauTran(m.p, 'chien', realm).mon.map(x => x[0]).join(); };
  assert.deepEqual([3, 4, 5].map(g => ids({}, g)), ['chieu', 'hiem', 'hiem']);
  assert.deepEqual([3, 4, 5].map(g => ids({kmMauLoai:'de'}, g)), ['chieu', 'chieu', 'hiem']);
  assert.deepEqual([3, 4, 5].map(g => ids({kmMauLoai:'day'}, g)), ['hiem', 'hiem', 'hiem']);
  assert.deepEqual([3, 4, 5].map(g => ids({kmMauLoai:'toString'}, g)), ['chieu', 'hiem', 'hiem'], 'cấu hình lạ thì bỏ qua');
  const m = load({cells});
  assert.equal(m.huyMauTran(m.p, 'bequan', 3), null, 'chỉ mục tiêu Chiến đấu có mẫu đã thử trận');
  assert.equal(m.huyMauTran({k:'ngu_thu', combo:{}}, 'chien', 3), null);
});

test('Đang có món khó kiếm hợp chỗ thì dùng món đó trước, không bắt tìm thêm món dễ kiếm', () => {
  const de = [['chieu', 'atk', '', ['gay'], 0, ['hiem_cao', 'hiem']], ['khien', 'def', '', []]];
  const chon = opt => { const m = load(opt); return plain(m.huyMauTranChon(m.ctx, {mon:de}, 0)); };
  assert.deepEqual(chon({}).map(x => x.id), ['chieu', 'khien'], 'không có gì thì chỉ nêu món cần tìm');
  const co = chon({bag:{hiem:1}});
  assert.deepEqual(co.map(x => [x.id, x.honCho || '']), [['hiem', 'chieu'], ['khien', '']]);
  const caHai = chon({bag:{hiem:1}, placed:['chieu']});
  assert.deepEqual(caHai.map(x => [x.id, !!x.them]), [['hiem', false], ['chieu', true], ['khien', false]], 'món dễ kiếm đang có thành món thêm');
  assert.deepEqual(chon({bag:{hiem_cao:1}}).map(x => x.id), ['chieu', 'khien'], 'món cần cảnh giới cao hơn thì chưa dùng');
  assert.deepEqual(chon({bag:{hiem_cao:1}, realm:5}).map(x => x.id), ['hiem_cao', 'khien']);
  assert.deepEqual(chon({bag:{gay:1}}).map(x => [x.id, x.thayCho || '']), [['chieu', ''], ['gay', 'chieu'], ['khien', '']]);
});

test('Tâm pháp mở Kết khế chỉ được thay bằng tâm pháp mở cùng loại đồng hành', () => {
  const de = [['khe_de', 'tl', 'khe', ['tam_phap', 'khe_quy', 'khe_thay'], 0, ['khe_hiem']]];
  const chon = bag => { const m = load({bag}); return plain(m.huyMauTranChon(m.ctx, {mon:de}, 0)).map(x => x.id); };
  assert.deepEqual(chon({tam_phap:1, khe_quy:1}), ['khe_de'], 'tâm pháp khác loại không giữ được thú nên không gợi ý');
  assert.deepEqual(chon({tam_phap:1, khe_thay:1}), ['khe_de', 'khe_thay']);
  assert.deepEqual(chon({khe_hiem:1}), ['khe_hiem']);
});

test('Chiêu lệnh ghi rõ tác dụng và khi nào Tự chiến đấu mới dùng, chỉ với Ngự thú', () => {
  const m = load(), lenh = (k, lenh) => m.huyLenhTran(k, {chieu:lenh && {lenh}});
  assert.match(lenh('ngu_thu', 'hop_kich'), /mọi thú trên sân/);
  assert.match(lenh('ngu_thu', 'thuc'), /tăng sát thương.*Tự chiến đấu chỉ dùng khi có từ 2 thú/);
  assert.deepEqual([lenh('ngu_thu', 'hien'), lenh('ngu_thu'), lenh('khoi_loi', 'thuc'), m.huyLenhTran('ngu_thu', {})], ['', '', '', '']);
});

test('Đổi loại mẫu hoặc có thêm món thế chỗ thì phải lập lại danh sách', () => {
  const cells = {4:cell(true, [['chieu', 'atk', '', ['gay'], 0, ['hiem']]])};
  const khoa = (cfg, bag) => { const m = load({cfg, cells, bag}); return m.huyMauTranKhoa(m.ctx, m.huyMauTran(m.p, 'chien', 4), 0); };
  const ds = [khoa({}, {}), khoa({}, {gay:1}), khoa({}, {hiem:1}), khoa({kmMauLoai:'day'}, {})];
  assert.equal(new Set(ds).size, 4, ds.join(' / '));
});

test('Món của loại mẫu kia vẫn được giữ khi bán hoặc nộp', () => {
  const giu = runInNewContext(cut('30-kinh-mach.js', 'const mauIdsGiu =', 'const mauNhan =') + '\nmauIdsGiu', {});
  const M = {gd:4, ds:[{id:'a', gd:4}, {id:'b', gd:5}], map:new Map([['a', 0], ['b', 0]]), giu:new Map([['c', 4], ['d', 5]])};
  assert.deepEqual(plain(giu(M)), ['a', 'b', 'c', 'd']);
  assert.deepEqual(plain(giu(M, true)), ['a', 'c']);
});

test('Nguồn: chỉ kệ đang mở, bảo khố đủ bậc và tự luyện đủ nguyên liệu mới là đã xác minh', () => {
  const nguon = (id, {sv = null, tong = null, mua = null, tui = {}, thuoc = []} = {}) => {
    const api = runInNewContext(cut('29-build-hien-thi.js', 'function huyDkNguonChac(', 'function huyDkBox(') + '\n({huyNguonXep})', {
      safe, daHet:() => false, G:() => ({shopView:() => null}), tongNguon:() => tong, nguonMon:() => mua, nguonTxt:n => n.ten, itemName:(_, x) => x.toUpperCase(),
    });
    const donPhuong = new Map([['cong_thuc', {id:'cong_thuc', ten:'Bí phương thử', ra:'chieu', chu:[{id:'sat', so:3}, {id:'moc', so:1}]}]]);
    return plain(api.huyNguonXep({run:{nhanVat:{tuiDo:tui, donPhuong:thuoc}}, content:{donPhuong}}, id, sv));
  };
  const ke = offer => ({title:'Tiệm thử', offers:[{itemId:'chieu', ...offer}]});
  assert.equal(nguon('chieu', {sv:ke({})}).hang, 0);
  assert.match(nguon('chieu', {sv:ke({})}).txt, /^✓ Nguồn đã xác minh · Kệ đang mở/);
  assert.equal(nguon('chieu', {sv:ke({fake:true})}), null, 'hàng giả không phải nguồn');
  assert.equal(nguon('chieu', {sv:ke({lockedReason:'Hết hàng.'})}), null, 'hết hàng không phải nguồn');
  const thieuTien = nguon('chieu', {sv:ke({lockedReason:'Không đủ linh thạch.', lockCode:'short_funds'})});
  assert.equal(thieuTien.hang, 1);
  assert.match(thieuTien.txt, /^🛒 Có trên kệ đang mở, chưa mua được · Tiệm thử · Không đủ linh thạch/);
  assert.deepEqual(['thay', 'du', 'sau', 'dg'].map(loai => { const n = nguon('chieu', {mua:{loai, ten:'X'}}); return [n.hang, /đã xác minh/.test(n.txt)]; }),
    [[1, false], [2, false], [2, false], [3, false]]);
  assert.match(nguon('chieu', {mua:{loai:'du', ten:'X'}}).txt, /chỉ dự đoán/);
  const tong = du => nguon('chieu', {tong:{kip:du, slot:'s', ten:'Bảo khố', tong:{du}}});
  assert.equal(tong(true).hang, 0);
  assert.equal(tong(false), null, 'bảo khố chưa đủ bậc không phải nguồn lấy được');
  const thieu = nguon('chieu', {thuoc:['cong_thuc'], tui:{sat:1, moc:1}});
  assert.equal(thieu.hang, 4);
  assert.match(thieu.txt, /còn thiếu SAT ×2$/);
  const du = nguon('chieu', {thuoc:['cong_thuc'], tui:{sat:3, moc:1}});
  assert.equal(du.hang, 0);
  assert.match(du.txt, /^✓ Nguồn đã xác minh · Tự luyện, đã thuộc Bí phương thử, đủ nguyên liệu chính, luyện vẫn có thể hỏng$/);
  assert.equal(nguon('khien', {thuoc:['cong_thuc'], tui:{sat:3, moc:1}}), null, 'không có nguồn thì không bịa');
});
