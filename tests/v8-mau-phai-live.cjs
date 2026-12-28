// node --test tests/v8-mau-phai-live.cjs   (PHAI=quy,phu để thử vài phái)
// Mẫu đã thử trận của từng phái trên game web thật: chọn hướng, đủ món trong túi, xem trước rồi áp dụng.
// Món chính phải Thông hết, đúng cảnh giới, không có dị bảo. Mỗi phái một hồ sơ trình duyệt sạch với kiếp thử.
// Ở đây luôn chọn Mẫu đầy đủ. Mẫu đồ dễ kiếm có test riêng: v8-mau-de-kiem-live.cjs.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {openV8Panel, openV8Fold} = require('./v8-support.cjs');
const {installedGame, setCharacter, settle} = require('./v8-game-fixture.cjs');

const data = JSON.parse(readFileSync(path.join(__dirname, '../data/build-mauV2.json'), 'utf8'));
const simulator = ['mo-phong.js', 'nguoi-mon.js'].map(f => readFileSync(path.join(__dirname, '../tools/mo_phong_mau', f), 'utf8'));
const schools = process.env.PHAI ? process.env.PHAI.split(',') : Object.keys(data.tran);
const TEN = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const button = (page, name) => page.getByRole('button', {name, exact:true}).first();
const press = async (page, name) => { await button(page, name).dispatchEvent('click'); await settle(page); };

test('Mỗi phái trong game có mẫu đã thử trận ở đủ sáu cảnh giới hoặc giữ mẫu cũ', async () => {
  const {page, close} = await installed.boot();
  try {
    const all = await page.evaluate(() => [...game.env.content.schools.keys()].map(k => k.slice(7)));
    assert.deepEqual(all.filter(k => !data.tran[k] && !data.mau[k]), []);
  } finally { await close(); }
});

describe('V8 mẫu đã thử trận của từng phái', {concurrency:Number(process.env.V8_TEST_JOBS) || 3}, () => {
  for (const school of schools) test(school, {timeout:420000}, async () => {
    const {page, close} = await installed.boot();
    try {
      for (const content of simulator) await page.addScriptTag({content});
      const people = await page.evaluate(k => [0, 1, 2, 3, 4, 5].map(r => { const p = OPT.people(k, r).tr[0]; return {...p, colors:HY.person(p).kinhMach.mau}; }), school);
      for (const [realm, {mon, thang, dai}] of Object.entries(data.tran[school])) {
        const who = people[realm], main = mon.filter(x => !x[4]).map(x => x[0]);
        await setCharacter(page, {realm:+realm, body:who.body, elements:who.he, open:'canh_gioi', colors:who.colors, path:who.path, stats:{tam_ma:who.path === 'ta' ? 20 : 0, dao_tam:3},
          bag:mon.map(x => x[0]), cfg:{kmTuDong:false, kmBuildTuDong:false, khoaBo:false, khoaBuild:false, mauRepo:false, choMa:who.path === 'ta', kmMauLoai:{[school + ':' + realm]:'day'}, kmMauBo:{0:'phai:' + school}}});
        const save = await page.evaluate(() => JSON.stringify(game.state.run));
        await openV8Panel(page); await press(page, 'Bản thân'); await press(page, 'Kinh mạch');
        const fold = page.locator('[data-khung="km_mau"]').first(), head = fold.locator('> .htt-khung-dau');
        if (await head.getAttribute('aria-expanded') === 'false') { await head.dispatchEvent('click'); await settle(page); }
        await openV8Fold(page, 'km_mau_mon');
        const text = await fold.innerText();
        assert.match(text, dai ? /mỗi chuỗi 30 trận liền/ : /Bộ này đã thử [\d.,]+ trận/, school + ' ' + TEN[realm]);
        assert.equal(/chưa thắng ổn định/i.test(text), Math.min(...dai ? dai.day.flat() : thang) < 60, 'Ghi rõ mẫu chưa thắng ổn định');
        await page.getByLabel('Chế độ Tự xếp').selectOption('mau'); await settle(page);
        // Bộ 10, 11 món đôi khi còn sót một món. Mod bảo bấm lại để thử cách khác, nên ở đây cũng làm như vậy, tối đa ba lần, và in ra số lần.
        for (let lan = 1; ; lan++) {
          await press(page, 'Xếp theo mẫu');
          await openV8Fold(page, 'km_xem_mon');
          await page.getByText(/^Món mẫu xếp Thông: /).first().waitFor({timeout:90000});
          const sot = await page.getByText(/^Chưa xếp Thông trong cách tìm được: /).allInnerTexts();
          const chinhSot = sot.length ? await page.evaluate(([ids, text]) => ids.map(id => game.env.content.items.get(id).ten).filter(ten => text.includes(ten)), [main, sot[0]]) : [];
          if (!chinhSot.length || lan === 3) break;
          console.log('Bấm lại', school, TEN[realm], 'lần', lan, 'còn sót', chinhSot.join(', '));
        }
        assert.equal(await page.evaluate(() => JSON.stringify(game.state.run)), save, 'Xem trước không sửa save');
        await press(page, '✓ Áp dụng');
        const got = await page.evaluate(() => {
          const core = (name, key) => { const [names, get] = __tuTienPatch['core/' + name]; return get()[names.split(',').indexOf(key)]; };
          const nv = game.state.run.nhanVat, content = game.env.content, on = core('character/kinh_mach', 'tinhKinhMach')(nv, content).manh.filter(m => m.thong).map(m => content.items.get(m.item.id || m.item));
          return {on:on.map(i => i.id), over:on.filter(i => (core('character/kinh_mach', 'canhGioiDungManh')(i) ?? 0) > nv.canhGioi).map(i => i.id), relics:on.filter(i => i.tag?.includes('di_bao')).map(i => i.id)};
        });
        assert.deepEqual(main.filter(id => !got.on.includes(id)), [], 'Món chính chưa Thông: ' + school + ' ' + TEN[realm]);
        assert.deepEqual([got.over, got.relics], [[], []]);
      }
      assert.deepEqual(page.errors, []);
    } finally { await close(); }
  });
});
