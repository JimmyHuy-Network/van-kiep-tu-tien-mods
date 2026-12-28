// Cài hai ZIP trên game thật và ghi số đo cùng cấu hình ở 320/360/390px.
// V8_KM_BASELINE_ZIP=/path/to/main.zip V8_TEST_ZIP=/path/to/candidate.zip node --test tests/v8-km-scroll-live.cjs
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {mkdirSync} = require('node:fs');
const {installedGame, observeSave, saveWrites} = require('./v8-game-fixture.cjs');
const {tran} = require('../data/build-mauV2.json');
const path = require('node:path');
const evidence = process.env.V8_KM_EVIDENCE_DIR;
const {manifestField, zipPath} = require('./v8-support.cjs');
const fixture = {bag:tran.kiem[2].mon.slice(0,5).map(([id])=>id),grid:['item.thuong_lan_kiem'],explored:30,stones:5000,
  cfg:{nhom:'tl',sub:{g_tl:'km'},daChao:manifestField('version'),kmMauBo:{0:'phai:kiem'},kmTuDong:false,kmBuildTuDong:false,khoaBo:false,khoaBuild:false,mauRepo:false,tuDongBo:false,fabPos:{x:12,y:15}}};
const widths = [[320,568],[360,740],[390,844]];
const gameBoard = page => page.evaluate(() => structuredClone(game.state.run.nhanVat.kinhMach.manh));
async function run(file, label) {
  const installed = await installedGame(file, {character:fixture});
  const results = {};
  try {
    const {page,close,gameVersion} = await installed.boot({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try {
      console.log('launch',label,gameVersion,installed.sha);
      const fab = page.locator('.htt-fab');
      const root = page.locator('.htt-win .htt-root');
      const hold = root.getByRole('combobox',{name:'Chế độ Tự xếp'});
      await observeSave(page);
      await fab.press('Enter');
      await hold.waitFor();
      assert.equal(await saveWrites(page), 0, 'Mở mục không gọi saveNow');
      const beforeBoard = await gameBoard(page);
      const measure = async (kind, preview = false) => {
        results[kind] = [];
        for (const [width,height] of widths) {
          await page.setViewportSize({width,height});
          const result = await root.evaluate((el, preview) => {
            const body = el.closest('.htt-body'), win = el.closest('.htt-win');
            body.scrollTop = 0;
            const r = body.getBoundingClientRect(), stick = body.querySelector('.htt-muc-thanh').parentElement.getBoundingClientRect();
            const distance = name => {
              const target = [...el.querySelectorAll('button')].find(button => button.textContent.trim() === name)?.getBoundingClientRect();
              if (!target) throw Error('Không tìm thấy nút ' + name);
              return Math.max(0, Math.ceil(target.bottom - r.bottom), Math.ceil(stick.bottom - target.top));
            };
            const w = win.getBoundingClientRect();
            return {
              size:[innerWidth,innerHeight], height:body.scrollHeight, viewport:body.clientHeight,
              overflow:body.scrollWidth-body.clientWidth, inBounds:w.left >= 0 && w.right <= innerWidth+1,
              ...(preview ? {toApply:distance('✓ Áp dụng'), toCancel:distance('Hủy')} : {}),
            };
          },preview);
          assert.equal(result.size[0],width);
          assert(result.overflow <= 1 && result.inBounds,JSON.stringify(result));
          results[kind].push(result);
          console.log(label, kind, JSON.stringify(result));
          if (evidence && width === 390 && kind === 'overview') {
            const clip = await page.locator('.htt-win').boundingBox();
            await page.screenshot({path:path.join(evidence, label + '-390-overview.png'),clip,timeout:8000}).catch(e=>console.error(e.message.split('\n')[0]));
          }
        }
      };
      const tap = async button => {
        await button.evaluate(el=>el.scrollIntoView({block:'center'}));
        await button.tap({force:true});
      };
      await measure('overview');
      for (const mode of ['tot','mau']) {
        await root.evaluate(el=>el.closest('.htt-body').scrollTop=0);
        if (label==='before' || mode==='tot') await hold.selectOption(mode);
        const start = mode==='tot' ? root.locator('[data-htt-km-run-best]') : root.getByRole('button',{name:'Xếp theo mẫu',exact:true});
        const writesBefore = await saveWrites(page);
        await tap(start);
        const apply = root.getByRole('button',{name:'✓ Áp dụng',exact:true});
        try { await apply.waitFor({timeout:85000}); }
        catch (e) { console.error(label,mode,(await root.innerText()).slice(0,570)); throw e; }
        assert.deepEqual(await gameBoard(page),beforeBoard);
        assert.equal(await saveWrites(page), writesBefore, 'Xem trước không gọi saveNow');
        await measure(mode, true);
        await tap(apply);
        const undo = root.getByRole('button',{name:'↶ Hoàn tác lần xếp trước',exact:true});
        await undo.waitFor();
        assert.notDeepEqual(await gameBoard(page), beforeBoard);
        await tap(undo);
        await undo.waitFor({state:'hidden'});
        assert.deepEqual(await gameBoard(page), beforeBoard);
        console.log(label,mode,'applied and undone');
      }
      assert.deepEqual(page.errors,[]);
      return results;
    } finally { await close(); }
  } finally { installed.dispose(); }
}
test('Đo lối tới Áp dụng cùng fixture qua ZIP trên game thật', {timeout:600000}, async () => {
  assert(process.env.V8_KM_BASELINE_ZIP, 'Cần ZIP của main để đo trước và sau');
  if (evidence) mkdirSync(evidence, {recursive:true});
  const before = await run(process.env.V8_KM_BASELINE_ZIP, 'before');
  const after = await run(process.env.V8_TEST_ZIP || zipPath, 'after');
  for (const [index, [width]] of widths.entries()) {
    for (const key of ['overview','tot','mau']) {
      assert(after[key][index].height < before[key][index].height, width + 'px · ' + key + ': chiều cao');
      if (key !== 'overview') {
        assert(after[key][index].toApply <= before[key][index].toApply, width + 'px · ' + key + ': đường cuộn tới Áp dụng');
        assert(after[key][index].toCancel <= before[key][index].toCancel, width + 'px · ' + key + ': đường cuộn tới Hủy');
      }
    }
  }
});
