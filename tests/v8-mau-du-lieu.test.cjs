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

test('Mẫu Quỷ tu mới có lõi đúng chức năng theo cảnh giới', () => {
  assert.deepEqual(Object.keys(data.tranQuy).map(Number), [0, 1, 2, 3, 4, 5]);
  for (const [stage, cell] of Object.entries(data.tranQuy)) {
    const realm = +stage;
    assert(cell.quy && cell.game === '0.3.6c');
    const ids = cell.mon.map(row => row[0]);
    const roles = new Map(cell.mon.map(([id,, role]) => [id, role]));
    const groups = new Set(roles.values());
    assert.equal(ids.length, new Set(ids).size);
    assert(cell.mon.filter(row => !row[4]).length <= MOST[realm]);
    assert(groups.has('khe'));
    assert.equal(roles.get('item.nhiep_hon_thuat'), realm > 0 ? 'bat' : undefined);
    assert.equal(groups.has('chua'), realm > 0);
    assert.equal(groups.has('hien'), realm > 1);
    assert.equal(groups.has('liem'), realm > 1);
    assert.equal(groups.has('hop_kich'), realm > 2);
    assert.equal(groups.has('thuc'), realm > 2);
    for (const [id,,, alternatives = [],, upgrades = []] of cell.mon) {
      for (const item of [id, ...alternatives, ...upgrades]) assert(data.it[item], item);
    }
  }
  assert.deepEqual(data.tranQuy[5].tru.mon, data.tran.quy[5].mon);
  assert.match(data.src['item.nhiep_hon_thuat'], /Chợ âm/);
  assert.match(data.src['item.thieu_hon_quyet'], /Quỷ thành/);
  assert.match(data.src['item.am_anh_thuc_hon'], /Điện Quỷ Mẫu/);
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

test('Bộ xếp Quỷ tu kiểm thu phục và chứa oán hồn thành hai chức năng riêng', () => {
  const {runInNewContext} = require('node:vm');
  const source = readFileSync(join(__dirname, '../tools/htt_v8/them/29-mau-quy.js'), 'utf8');
  const item = (id, realm, fields = {}) => ({id, realm, ngu_linh:{loai:'hon'}, ...fields});
  const opener = item('khe', 0, {role:'tam_phap'});
  const capture = item('bat', 1, {chieu:{bat:true}});
  const jar = item('chua', 1, {ngu_linh:{loai:'hon', chua_hon:15}});
  const future = item('sau', 3, {ngu_linh:{loai:'hon', chua_hon:40}});
  const control = item('khong_che', 1, {chieu:{effects:[{kind:'stun'}]}});
  const items = new Map([opener, capture, jar, future, control].map(i => [i.id,i]));
  const K = {loaiManh:i=>i.role, laManh:()=>true, canhGioiDungManh:i=>i.realm};
  const check = runInNewContext(source + '\nhuyKiemQuy', {C:()=>K, huyMaManh:p=>p.item.id});
  const nv = {canhGioi:1, tuiDo:{bat:1}};
  const ctx = {content:{items}, run:{nhanVat:nv}};
  const report = check(ctx, nv, {manh:[
    {item:opener, thong:true}, {item:capture, thong:false}, {item:jar, thong:true},
  ]});
  assert.deepEqual(Array.from(report.ids), ['khe','bat','chua']);
  assert.deepEqual(Array.from(report.active), ['khe','chua']);
  assert.deepEqual(Array.from(report.missing, group=>group.nhom), ['bat']);
  assert.deepEqual(Array.from(report.owned), ['bat']);
});
