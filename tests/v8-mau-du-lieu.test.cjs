// node --test tests/v8-mau-du-lieu.test.cjs
// Dữ liệu mẫu đã thử trận trong data/build-mauV2.json: đủ phái, đủ cảnh giới, không lẫn đồ ma vào hướng chính đạo.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');

const data = JSON.parse(readFileSync(join(__dirname, '../data/build-mauV2.json'), 'utf8'));
const EVIL = ['ma', 'ma_huyet', 'thi', 'quy', 'doc', 'hop_hoan', 'am_phap'];   // school.*.duong === 'ta' trong game 0.3.4
const MOST = [4, 6, 8, 9, 10, 11];
const cells = Object.entries(data.tran).flatMap(([school, realms]) => Object.entries(realms).map(([realm, cell]) => ({school, realm:+realm, ...cell})));

test('26 hướng tu, mỗi hướng đủ sáu cảnh giới, có số đo', () => {
  assert.equal(Object.keys(data.tran).length, 26);
  assert.equal(cells.length, 26 * 6);
  for (const c of cells) {
    assert.equal(c.thang.length, 3);
    assert(c.tran > 0 && c.thang.every(x => x >= 0 && x <= 100), c.school + c.realm);
  }
});

test('Mỗi mẫu không trùng món, không quá số món chính của cảnh giới', () => {
  for (const c of cells) {
    const ids = c.mon.map(x => x[0]), main = c.mon.filter(x => !x[4]);
    assert.equal(new Set(ids).size, ids.length, c.school + c.realm);
    assert(main.length && main.length <= MOST[c.realm], c.school + c.realm);
  }
});

// Đồ ma gắn trong kinh mạch tỏa ma khí, ở tông chính đạo bị lộ thì bị trục xuất. Mod cũng không gắn đồ ma khi chưa bật cho phép.
test('Hướng chính đạo không có đồ ma đạo, kể cả món thay', () => {
  const found = cells.filter(c => !EVIL.includes(c.school)).flatMap(c =>
    c.mon.flatMap(([id,,, swap = []]) => [id, ...swap]).filter(id => data.it[id][4].includes('t')).map(id => c.school + c.realm + ' ' + id));
  assert.deepEqual(found, []);
});
