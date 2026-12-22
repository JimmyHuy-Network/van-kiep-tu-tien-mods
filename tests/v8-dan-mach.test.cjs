// Đan đả thông / chữa ô tổn phải ghi vùng theo hàm của game, không đọc nhầm số ô thành bậc vùng.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '..', 'tools/htt_v8/them/25-bang-dan.js'), 'utf8');
const names = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];
// Bảng bậc của game 0.3.4: bậc 1, 2, 3 ứng với cảnh giới 2, 4, 5, cộng phần nới của độ khó.
const load = (noi, kinhMach = {vungCuaBac: bac => Math.min(5, [2, 4, 5][Math.max(1, Math.min(3, bac)) - 1] + noi)}) =>
  vm.runInNewContext(source.slice(source.indexOf('function huyVungDan')) + ';huyVungDan', {
    C: ten => ({'kernel/realms': {CANH_GIOI: names.map(ten => ({ten}))}, 'character/kinh_mach': kinhMach})[ten],
    safe: (f, d) => { try { return f(); } catch { return d; } },
  });

test('Ghi đúng vùng cho cả hai dạng dữ liệu đan', () => {
  assert.equal(load(0)(1), 'chỉ tới vùng Trúc Cơ trở xuống');
  assert.equal(load(0)({so:1, bac:2}), 'chỉ tới vùng Nguyên Anh trở xuống');
  assert.equal(load(0)({so:1, bac:3}), 'dùng được ở mọi vùng');
  assert.equal(load(0)({so:1, chung:true}), 'dùng được ở mọi vùng');
});
test('Số ô nhiều không làm đan với xa hơn', () => assert.equal(load(0)(3), load(0)(1)));
test('Tính cả phần nới của độ khó', () => {
  assert.equal(load(1)(1), 'chỉ tới vùng Kết Đan trở xuống');
  assert.equal(load(1)({so:1, bac:2}), 'dùng được ở mọi vùng');
});
test('Game đổi hàm thì chỉ người chơi xem mô tả, không ghi bừa', () => assert.equal(load(0, {})(1), 'vùng với tới xem trong mô tả món'));
