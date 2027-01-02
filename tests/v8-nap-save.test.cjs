// node --test tests/v8-nap-save.test.cjs
// Nạp save khác hoặc về Checkpoint lúc V8 đang tự chạy: phải dừng trước nhịp kế tiếp, không chơi tiếp trên save vừa nạp.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const {scriptPath} = require('./v8-support.cjs');

const src = readFileSync(join(__dirname, '../tools/htt_v8/them/80-nap-save.js'), 'utf8');

function mod(run) {
  const w = {run, log:[], dung:0, AUTO:{on:true, choTay:false}, CFG:{sanDang:1, sanMoc:null}};
  const huyNapKiem = runInNewContext(src + '\nhuyNapKiem', {
    HUY_KHOI:[], AUTO:w.AUTO, CFG:w.CFG, Date, Math, Number, String, setInterval() {}, safe:f => f(), saveCfg() {}, autoBadge() {},
    runNow:() => w.run, alog:s => w.log.push(s), autoStop:s => { w.dung++; w.log.push(s); w.AUTO.on = false; w.AUTO.choTay = true; },
  });
  return {...w, w, kiem:huyNapKiem};
}
const kiep = (nam, seed = 'a') => ({seed, namBatDau:1000, kiep:1, nam});

test('Năm lùi hoặc sang kiếp khác thì dừng ngay ở nhịp đó và bỏ cờ chạy tiếp', () => {
  for (const [sau, chu] of [[kiep(1001), /năm 1003 → 1001/], [kiep(1003.5, 'b'), /kiếp khác/]]) {
    const m = mod(kiep(1002));
    assert.equal(m.kiem(), false); m.w.run = kiep(1003); assert.equal(m.kiem(), false);
    m.w.run = sau;
    assert.equal(m.kiem(), true); assert.equal(m.w.dung, 1);
    assert.equal(m.AUTO.on, false); assert.equal(m.AUTO.choTay, false); assert.equal(m.CFG.sanDang, 0); assert.match(m.log.at(-1), chu);
    assert.equal(m.kiem(), false, 'Chỉ dừng một lần');
  }
});

test('Đứng cùng năm, đi tới, hoặc mod đang nghỉ thì không dừng gì', () => {
  const m = mod(kiep(1002));
  for (const nam of [1002, 1002, 1002.2, 1010]) { m.w.run = kiep(nam); assert.equal(m.kiem(), false); }
  m.AUTO.on = false; m.CFG.sanDang = 0; m.w.run = kiep(1000);
  assert.equal(m.kiem(), false); assert.equal(m.w.dung, 0); assert.deepEqual(m.log, []);
});

test('Bản dựng kiểm save ở đầu mỗi nhịp, trước khi làm bước nào', () => {
  const s = readFileSync(scriptPath, 'utf8'), nhip = s.slice(s.indexOf('function autoTick() {'), s.indexOf('function autoStep() {'));
  assert(nhip.indexOf('huyNapKiem') > 0 && nhip.indexOf('huyNapKiem') < nhip.indexOf('autoStep()'));
});

for (const id of ['ho_tro_tan_thu_tm', 'ho_tro_tan_thu_tm_v8', 'ho_dao_build']) {
  test(id + ' chờ xác nhận nạp save cả khi không săn món', () => {
    const source = readFileSync(join(__dirname, '..', 'mods', id, 'main.js'), 'utf8');
    const start = Math.min(source.indexOf('const autoXacNhanGame ='), source.indexOf('function autoTick() {'));
    const body = source.slice(start, source.indexOf('function autoStep() {'));
    let textContent, scheduled, steps = 0;
    const AUTO = {on:true, wdN:0};
    const tick = runInNewContext(body + '\nautoTick', {
      AUTO, BUILD_OWNER:{ownsAuto:()=>true}, huyLaSan:()=>true, monSan:()=>null,
      huySanMonDungNeuDoiKiep:()=>false, huyNapKiem:()=>false, safe:f=>f(), yen:f=>f(),
      document:{querySelector:()=>({textContent})}, trackStat(){}, runNow:()=>null,
      autoStep(){ steps++; }, setTimeout(fn, ms){ scheduled = ms; },
    });
    for (textContent of ['Về check point', 'Khôi phục bản lưu']) {
      for (let i = 0; i < 30; i++) tick();
      assert.equal(scheduled, 500);
      assert.equal(steps, 0);
      assert.equal(AUTO.wdN, 0);
    }
    textContent = 'Xác nhận khác';
    tick();
    assert.equal(steps, 1);
  });
}
