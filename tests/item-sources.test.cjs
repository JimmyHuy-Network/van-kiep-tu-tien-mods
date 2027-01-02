const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const source = id => readFileSync(join(__dirname, '..', 'mods', id, 'main.js'), 'utf8');
const library = {kind:'special', from:'tang_kinh_cac'};
const special = {kind:'special', from:'son_trang:qa'};
const treasury = {kind:'sect_treasury', from:'bao_kho_ngu_linh'};

test('Ma Tu nhận công pháp Tàng Kinh Các, giữ nguồn bảo khố, loại cơ duyên khác', () => {
  const sources = new Map([['a',[library]], ['b',[treasury]], ['c',[special]], ['d',[library]]]);
  const items = new Map([...sources.keys()].map(id => [id, {id, loai:id === 'd' ? 'phap_khi' : 'cong_phap'}]));
  const ctx = {content:{items}, run:{nhanVat:{}}};
  const code = source('ma_tu_chi_nam').replace('TT = tt;', 'TT = tt; window.api = {tangKinh, nguon};');
  const window = {};
  runInNewContext(code, {window, setTimeout() {}});
  window.tuTienMods[0].ready({core:{'content/itemSources':{itemSources:()=>sources}}}, {ui:{addPanel(){}, addSlot(){}}});
  const result = window.api.tangKinh(ctx, {cg:0, he:[]}, [], null, {all:new Set()});
  assert.deepEqual(Array.from(result.bd, row => row.it.id), ['a','b']);
  assert.equal(window.api.nguon(ctx,'a'), 'Tàng Kinh Các');
  assert.equal(window.api.nguon(ctx,'c'), 'Cơ duyên đặc biệt');
});

for (const id of ['ho_tro_tan_thu_tm','ho_tro_tan_thu_tm_v8','ho_dao_build']) {
  test(id + ' phân biệt Tàng Kinh Các với cơ duyên khác', () => {
    const code = source(id);
    const start = code.indexOf('const laTangKinh =');
    assert(start >= 0);
    const end = code.indexOf('};', code.indexOf('const SOURCE_LABEL =', start));
    const label = runInNewContext(code.slice(start, end + 2) + '\nnhanNguon');
    assert.equal(label(library), 'Tàng Kinh Các');
    assert.equal(label(special), 'Cơ duyên đặc biệt');
    assert.equal(label(treasury), 'Bảo khố tông môn');
  });
}
