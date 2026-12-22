// node --test tests/v8-hieu-nang-live.cjs   (V8_TEST_ZIP=... để thử một ZIP khác)
// Việc chạy ngầm của mod trên game web thật. Đếm số lần gọi hàm, không đo mili giây, nên kết quả không phụ thuộc máy nhanh hay chậm.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {openV8Panel} = require('./v8-support.cjs');
const {installedGame, reload, setCharacter, settle, sleep} = require('./v8-game-fixture.cjs');

let installed;
before(async () => { installed = await installedGame(); console.log('ZIP', installed.sha); }, {timeout:90000});
after(() => installed?.dispose());

const run = (name, body, timeout = 90000) => test(name, {timeout}, async () => {
  const {context, page, close} = await installed.boot();
  try { await body(page, context); assert.deepEqual(page.errors, []); }
  finally { await close(); }
});
const press = async (page, name) => { await page.getByRole('button', {name, exact:true}).first().dispatchEvent('click'); await settle(page); };

// Số lần từng hàm của mod được gọi trong lúc chạy body.
async function calls(page, context, names, body) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.startPreciseCoverage', {callCount:true, detailed:false});
  await cdp.send('Profiler.takePreciseCoverage');
  await body();
  const {result} = await cdp.send('Profiler.takePreciseCoverage');
  await cdp.send('Profiler.stopPreciseCoverage');
  await cdp.detach();
  const mod = result.filter(s => s.functions.some(f => f.functionName === 'danGhiGia') || /ho_tro_tan_thu_tm_v8/.test(s.url));
  const count = Object.fromEntries(names.map(n => [n, 0]));
  for (const s of mod) for (const f of s.functions) if (f.functionName in count) count[f.functionName] += f.ranges[0].count;
  return count;
}

// Đặt nhân vật ở nơi đã đi qua có tiệm (thử tiệm bày nhiều món kinh mạch trước, vì mod chỉ tính giá trị cho loại món đó), rồi vào tiệm bằng đúng nút của game.
async function enterShop(page) {
  const shops = await page.evaluate(() => {
    const core = key => { const [names, get] = __tuTienPatch['core/' + key], fns = get(); return Object.fromEntries(names.split(',').map((n, i) => [n, fns[i]])); };
    const ctx = game.readCtx(), {placeActivities} = core('encounter/director'), {shelfStock} = core('encounter/shop/market'), {laManh} = core('character/kinh_mach'), out = [];
    for (const slot of ctx.run.daKhamPha) for (const {id, lockedReason} of placeActivities(ctx, slot) || []) {
      const def = ctx.content.encounters.get(id);
      if (!lockedReason && def?.kind === 'cua_hang' && !def.dau_gia) out.push({slot, name:def.ten, size:shelfStock(ctx, id, slot).filter(x => laManh(ctx.content.items.get(x.itemId))).length});
    }
    return out.filter(x => x.size > 1).sort((a, b) => b.size - a.size).slice(0, 5);
  });
  const seen = [];   // tiệm nào không vào được thì ghi lại rồi thử tiệm kế
  for (const shop of shops) {
    await page.evaluate(slot => { game.state.run.viTri = slot; return game.saveNow(game.state.run); }, shop.slot);
    await reload(page);
    const visible = locator => locator.waitFor({timeout:6000}).then(() => true, () => false);
    const enter = page.getByRole('button', {name:/^Vào /}).first(), door = page.getByRole('button', {name:shop.name, exact:true}).first();
    if (!await visible(enter)) { seen.push(shop.name + ': ' + (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(130, 430)); continue; }
    await enter.click();
    if (!await visible(door)) { seen.push(shop.name + ': không thấy cửa tiệm'); continue; }
    await door.click();
    await page.locator('.ui-trade .ui-item-tile').first().waitFor();
    if (seen.length) console.log('Tiệm bỏ qua:', seen.join(' | '));
    return;
  }
  assert.fail('Không vào được tiệm nào: ' + seen.join(' | '));
}
// Ô nằm khuất thì trình duyệt cuộn tới, và game đóng khung chú thích khi cuộn: rê ra rồi rê lại cho tới khi khung hiện.
async function hoverTile(page, i) {
  for (let t = 0; t < 8; t++) {
    await page.locator('.ui-trade .ui-item-tile').nth(i).hover();
    if (await page.locator('.ui-hover-tip').waitFor({timeout:2500}).then(() => true, () => false)) return;
    await page.mouse.move(2, 2);
  }
  assert.fail('Rê chuột vào ô ' + i + ' mà game không hiện chú thích');
}
const shopTab = async (page, name) => { await page.locator('.ui-trade [role="tab"]').filter({hasText:name}).first().click(); await sleep(1500); };

describe('V8 việc chạy ngầm trên game thật', {concurrency:Number(process.env.V8_TEST_JOBS) || 3}, () => {
  run('Không mở mục Nhân vật thì không tính xếp hạng thiên hạ', async (page, context) => {
    // Nhịp 30 giây của phần xếp hạng rút còn 0,2 giây để khỏi chờ.
    await page.addInitScript(() => { const goc = window.setInterval; window.setInterval = (f, ms, ...a) => goc(f, ms === 30000 ? 200 : ms, ...a); });
    await setCharacter(page, {bag:['item.thiet_kiem']});
    await sleep(3500);   // mod không tính trong 3 giây sau lần chạm cuối
    const count = await calls(page, context, ['clNpc', 'hangTinh'], async () => {
      for (let i = 0; i < 3; i++) { await page.evaluate(() => { game.state.run.nam += 5; }); await sleep(700); }
    });
    assert.deepEqual(count, {clNpc:0, hangTinh:0});

    await openV8Panel(page);
    await press(page, 'Bản thân');
    await press(page, 'Nhân vật');
    const rank = page.locator('.htt-xh');
    await rank.click();
    await page.waitForFunction(() => /Hạng [\d.]+\/[\d.]+/.test(document.querySelector('.htt-xh')?.textContent || ''), null, {timeout:30000});
  });

  run('Đứng yên trong tiệm thì không đọc lại kệ hàng; đổi tab vẫn vẽ lại nhãn', async (page, context) => {
    await setCharacter(page, {bag:['item.thiet_kiem', 'item.thanh_phong_kiem', 'item.canh_kim_quyet', 'item.thanh_van_kiem_quyet'], stones:99999, explored:60});
    await enterShop(page);
    // Lúc mới vào, mod còn thử giá trị từng món trên kệ rồi lập build mục tiêu; đó là việc có ích, chờ xong mới đếm.
    await page.waitForFunction(() => { const mua = __HTT_MUA(); return !mua.dang_tinh && !mua.hang_doi && mua.da_tinh; }, null, {timeout:40000, polling:500});
    await sleep(1500);
    const count = await calls(page, context, ['danGhiGia', 'danQuetLai', 'vdQuet'], () => sleep(4000));
    assert.deepEqual(count, {danGhiGia:0, danQuetLai:0, vdQuet:0});

    const hover = await calls(page, context, ['vdQuet'], async () => {
      for (let i = 0; i < 4; i++) { await hoverTile(page, i); await sleep(500); }
      await page.mouse.move(2, 2); await sleep(900);
    });
    assert.deepEqual(hover, {vdQuet:0}, 'Rê chuột qua món không làm mod đọc lại kệ');

    const mark = '.ui-trade [data-htt-don], .ui-trade [data-htt-loai], .ui-trade [data-htt-build]';
    const marks = want => page.waitForFunction(([css, n]) => { const c = document.querySelectorAll(css).length; return (n ? c === n : c > 0) && c; }, [mark, want], {timeout:15000}).then(h => h.jsonValue());
    await shopTab(page, 'Bán');
    const first = await marks();
    await shopTab(page, 'Mua');
    await shopTab(page, 'Bán');
    await marks(first);   // quay lại tab Bán vẫn đủ nhãn
  }, 180000);
});
