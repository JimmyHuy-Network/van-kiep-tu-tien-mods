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

// Mọi danh sách món: mẫu đầy đủ, và phương án đồ dễ kiếm nếu ô có. Mỗi hàng: [id, vai, nhóm, món thay, thêm, món của mẫu đầy đủ nên dùng khi đang có].
const lists = cells.flatMap(c => [[c.school + c.realm, c, c.mon], ...c.de ? [[c.school + c.realm + ' đồ dễ kiếm', c, c.de.mon]] : []]);

test('Mỗi mẫu không trùng món, không quá số món chính của cảnh giới', () => {
  for (const [name, c, mon] of lists) {
    const ids = mon.map(x => x[0]), main = mon.filter(x => !x[4]);
    assert.equal(new Set(ids).size, ids.length, name);
    assert(main.length && main.length <= MOST[c.realm], name);
  }
});

// Đồ ma gắn trong kinh mạch tỏa ma khí, ở tông chính đạo bị lộ thì bị trục xuất. Mod cũng không gắn đồ ma khi chưa bật cho phép.
test('Hướng chính đạo không có đồ ma đạo, kể cả món thay', () => {
  const found = lists.filter(([, c]) => !EVIL.includes(c.school)).flatMap(([name,, mon]) =>
    mon.flatMap(([id,,, swap = [],, own = []]) => [id, ...swap, ...own]).filter(id => data.it[id][4].includes('t')).map(id => name + ' ' + id));
  assert.deepEqual(found, []);
});

// Luật chọn mặc định ở docs/v8-build-de-kiem.md. Test này chỉ soát lại dữ liệu đã ghi, không đo lại.
test('Đồ dễ kiếm chỉ là mặc định khi hợp hệ giảm không quá 10 điểm và bớt món khó kiếm', () => {
  const so = JSON.parse(readFileSync(join(__dirname, '../docs/v2-matrix/de-kiem-0.3.4b.json'), 'utf8')).o;
  const easy = cells.filter(c => c.de);
  assert(easy.length);
  assert.deepEqual(cells.filter(c => c.dai).map(c => c.school + c.realm).sort(), Object.keys(so).sort());
  for (const c of easy) {
    const name = c.school + c.realm, o = so[name], hop = o.so.filter(x => x.he === 'hợp'), {day, de} = c.dai;
    assert.deepEqual(c.de.mon, o.mon, name);
    assert.equal(c.de.macDinh, o.xet.every(x => x[1]), name);
    assert.deepEqual([day.length, de.length], [hop.length, hop.length], name);
    assert(c.dai.kho.de.length <= c.dai.kho.day.length && c.dai.kho.de.every(id => c.de.mon.some(x => x[0] === id)), name);
    if (c.de.macDinh) assert(hop.every(x => x.day.thang - x.de.thang <= 10) && o.kho.de.chinh.length < o.kho.day.chinh.length, name);
    assert(c.de.ly.startsWith(c.de.macDinh ? 'Mặc định là đồ dễ kiếm' : 'Mặc định là mẫu đầy đủ'), name);
    if (c.de.macDinh) assert(hop.every(x => x.de.song10 >= x.day.song10), name);
  }
  assert.deepEqual(easy.filter(c => c.de.macDinh).map(c => c.school + c.realm).sort(), ['ma_huyet4', 'ma_huyet5']);
  assert.deepEqual(easy.filter(c => c.school === 'ngu_thu').map(c => c.realm).sort(), [3, 4, 5]);
});
