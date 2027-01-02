// PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium THU_HOACH_HTTPS_PROXY=1 \
// THU_HOACH_BASELINE_ZIP=/path/to/0.3.4.zip node --test tests/thu-hoach-live.cjs
// THU_HOACH_CANDIDATE_ZIP overrides dist/dieu_chinh_thu_hoach.zip.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {browserFor, gameUrl} = require('./v8-support.cjs');
const {routeGame} = require('./game-http.cjs');
const {field, inLife, ready, THU_HOACH: id} = require('./tuong-thich-fixture.cjs');

const name = 'Điều Chỉnh Thu Hoạch';
const expectedByMod = {
  'core/kernel/effects · addStones': '626905a1',
  'core/progress/tong_mon · doiCongHien': 'aa65716c',
  'core/kernel/effects · addTuViAutoBreak': 'd7553339',
  'core/character/character · addTuVi': '45d9994d',
  'core/combat/loot · drawLoot': '031cf63f',
  'core/combat/loot · drawJackpot': '3925b813',
  'core/combat/loot · dropBeastCore': '75912938',
  'core/combat/loot · tableDropChances': 'b03320b5',
  'core/combat/loot · beastCoreChance': '30395288',
  'core/world/hunt · huntDrops': 'dad832a2',
};
// Game 0.3.7f giữ tên yêu cầu trong patchSeen, nhưng dùng dấu của hàm mới.
const renamed = {
  'core/progress/tong_mon · doiCongHien': 'core/progress/sect · changeContribution',
  'core/kernel/effects · addTuViAutoBreak': 'core/kernel/effects · addCultivationAutoBreak',
  'core/character/character · addTuVi': 'core/character/character · addCultivation',
};
const patchable = {};
const additionalDisplayHooks = ['core/combat/loot · beastCoreChance', 'core/world/hunt · huntDrops'];
const rejected = {
  'core/combat/loot · dropBeastCore': 'dfa44a8e',
  'core/combat/loot · tableDropChances': 'd12efb97',
};
const useProxy = process.env.THU_HOACH_HTTPS_PROXY === '1';
const button = (root, name) => root.getByRole('button', {name, exact:typeof name === 'string'});
async function activate(locator) {
  if (!useProxy) return locator.click();
  await locator.waitFor({state:'visible'});
  assert(await locator.isEnabled());
  await locator.dispatchEvent('click');
}

async function start(page) {
  const response = await page.goto(gameUrl, {waitUntil:'domcontentloaded', timeout:60000});
  assert(response?.ok());
  assert.equal(new URL(page.url()).origin, new URL(gameUrl).origin);
  const enter = button(page, 'Vào game');
  const skip = page.getByText('Bỏ qua', {exact:true}).first();
  await enter.or(skip).first().waitFor();
  if (await enter.isVisible()) await activate(enter);
  await activate(skip);
  const consent = page.getByRole('checkbox', {name:/Tôi đồng ý/});
  if (await consent.isVisible()) await consent.check();
  await activate(button(page, 'Khởi đầu'));
  await inLife(page);
  await ready(page, []);
  const tips = button(page, 'Tắt gợi ý');
  if (await tips.isVisible()) await activate(tips);
  await page.evaluate(async () => {
    const nv = game.state.run.nhanVat;
    Object.assign(nv, {canhGioi:1, tieuCanhGioi:1, tuVi:0, linhThach:777});
    const error = await game.importSave(await game.exportSave());
    if (error) throw new Error(error);
    await game.saveNow(game.state.run);
  });
}

async function openMods(page) {
  if (await button(page, 'Cài mod').isVisible()) return;
  const mods = button(page, /(?:^|\s)Mods(?:\s|$)/i).filter({visible:true}).first();
  if (!await mods.isVisible()) await page.keyboard.press('o');
  await activate(mods);
  await button(page, 'Cài mod').waitFor();
}

async function install(page, zip, version, replace = false) {
  const buffer = readFileSync(zip);
  console.log(name, version, createHash('sha256').update(buffer).digest('hex'));
  await openMods(page);
  await activate(button(page, 'Cài mod'));
  const chooser = page.waitForEvent('filechooser');
  await button(page, 'Chọn tệp .zip / .js').click();
  await (await chooser).setFiles({name:`${id}.zip`, mimeType:'application/zip', buffer});
  if (replace) {
    await page.locator('.mod-tai-lai').getByText(/^Đã đổi 1 mod, tải lại để có hiệu lực\.$/).waitFor();
  } else {
    const dialog = page.getByText(`Cài ${name}?`, {exact:true});
    await dialog.waitFor();
    await activate(button(page, 'Cài').last());
    await dialog.waitFor({state:'hidden'});
    await page.getByText(name + version, {exact:true}).first().waitFor();
  }
  await activate(button(page, 'Tải lại').last());
  try {
    await ready(page, [id]);
    await inLife(page);
  } catch (error) {
    const state = await page.locator('body').innerText().catch(() => '');
    throw new Error(`Không nạp lại được ${version}: ${state.slice(0, 800)}`, {cause:error});
  }
  assert.equal(await page.evaluate(id => tuTienMods.find(m => m.id === id).version, id), version);
  assert.equal(await page.evaluate(() => game.state.run.nhanVat.linhThach), 777);
}

const diagnostics = page => page.evaluate(id => ({
  version:tuTien.gameVersion,
  seen:JSON.parse(localStorage.getItem('tu-tien:mods.patchSeen'))?.[id],
  patch:__TLR_DO().patch,
}), id);

async function configure(page, version) {
  await openMods(page);
  await activate(page.getByText(name + version, {exact:true}).first());
  await activate(button(page, 'Mở Thu Hoạch').first());
  return {
    drop:page.getByText('🎁 Tỉ lệ rơi đồ', {exact:true}).locator('..'),
    cultivation:page.getByText('📈 Tu vi nhận được', {exact:true}).locator('..'),
  };
}

const snapshot = page => page.evaluate(() => {
  // Dùng các hàm game đã nạp và ctx phụ từ save tổng hợp. Không ghi các lượt đo vào save.
  function core(path) {
    const [names, read] = __tuTienPatch[path];
    const values = read();
    return Object.fromEntries(names.split(',').map((key, i) => [key, values[i]]));
  }
  const loot = core('core/combat/loot');
  const character = core('core/character/character');
  const effects = core('core/kernel/effects');
  const hunt = core('core/world/hunt');
  const {cultivationNeeded} = core('core/kernel/realms');
  const source = game.readCtx();
  const {content} = source;
  const enemies = [...content.enemies.values()];
  // Cần quái còn ngân sách rút đồ sau khi game trừ giá trị đồ cố định và yêu đan.
  const beast = enemies.find(e => e.loai === 'yeu_thu' && loot.beastCoreChance(source, e) &&
    loot.tableDropChances(content, e).size > 2 && !e.roi?.some(r => r.if?.ngau_nhien));
  const enemy = enemies.find(e => !e.roi?.some(r => r.if?.ngau_nhien) && loot.tableDropChances(content, e).size > 2 && loot.jackpotLines(
    content, loot.enemyLootTable(content, e), e.canh_gioi, e.toc, undefined, e.ho_quai,
  ).length);
  if (!beast || !enemy) throw new Error('Thiếu dữ liệu quái tổng hợp phù hợp');
  function scenario(sample, beastSample = sample) {
    const calls = [];
    const ctx = {...source, run:structuredClone(source.run), meta:structuredClone(source.meta)};
    ctx.run.pity = {};
    ctx.rngFor = key => ({
      next() { return sample; },
      chance(p) { calls.push([key, p]); return (key.startsWith('hunt:') ? beastSample : sample) < p; },
      int(min) { return min; },
      pick(items) { return items[0]; },
      weighted(items) { return items[0]; },
    });
    const tally = {rare:0, kinds:new Set(), items:{}};
    return {ctx, calls, tally};
  }
  const coreChance = loot.beastCoreChance(source, beast);
  // 0.3.7f vẫn cho tra cứu món đã tắt nhưng loại giá của nó khỏi ngân sách.
  const disabled = new content.items.constructor(content.items);
  disabled.turnOff([coreChance.id]);
  const missing = new Map(content.items);
  missing.delete(coreChance.id);
  const offers = items => [...loot.tableDropChances({...content, items}, beast)];
  function coreDrop(def, rank, factor, sample, eligible = true) {
    const {ctx, calls} = scenario(sample);
    const coreId = coreChance.id;
    if (!eligible) {
      const items = new Map(content.items);
      items.delete(coreId);
      ctx.content = {...content, items};
    }
    const rngFor = ctx.rngFor;
    const before = ctx.run.nhanVat.tuiDo[coreId] || 0;
    loot.dropBeastCore(ctx, def, rank, factor);
    if (ctx.rngFor !== rngFor) throw new Error('Chưa trả lại luồng RNG gốc.');
    return {gained:(ctx.run.nhanVat.tuiDo[coreId] || 0) - before, calls};
  }
  function cultivation(auto, input, nearGate = false) {
    const {ctx} = scenario(0.99);
    const nv = ctx.run.nhanVat;
    if (nearGate) {
      Object.assign(nv, {canhGioi:2, tieuCanhGioi:1, tuVi:cultivationNeeded(2, 1) - 0.125, binhCanh:0});
    }
    const before = nv.tuVi;
    const extra = globalThis.__TLR_THEM?.tv || 0;
    // autoBreak bật để chạy nhánh bế quan có vòng xử lý trước khi gọi addTuVi.
    if (auto) ctx.autoBreak = ['item.invalid_test_pill'];
    (auto ? effects.addCultivationAutoBreak : character.addCultivation)(ctx, input);
    return {
      gained:nv.tuVi - before,
      gate:nv.binhCanh || 0,
      extra:(globalThis.__TLR_THEM?.tv || 0) - extra,
    };
  }

  const table = loot.enemyLootTable(content, enemy);
  const anchor = {cg:enemy.canh_gioi, toc:enemy.toc, he:enemy.he, family:enemy.ho_quai};
  const budget = loot.lootBudgetOf('thuong', anchor.cg);
  const settlement = scenario(0, 0.4);
  const coreBefore = settlement.ctx.run.nhanVat.tuiDo[coreChance.id] || 0;
  const lootTally = loot.grantFightLoot(settlement.ctx, beast, 'thuong');
  const coreGained = (settlement.ctx.run.nhanVat.tuiDo[coreChance.id] || 0) - coreBefore;
  const normal = scenario(0);
  const normalItems = loot.drawLoot(normal.ctx, table, anchor, budget, budget, normal.tally, 'loot:qa');
  const rare = scenario(0);
  const jackpot = loot.drawJackpot(rare.ctx, table, anchor, 'thuong', 1, rare.tally, 'loot:qa:jackpot');
  const capped = scenario(0);
  capped.tally.rare = 1;
  capped.tally.maxRare = 1;
  const cappedPrize = loot.drawJackpot(capped.ctx, table, anchor, 'thuong', 1, capped.tally, 'loot:qa:capped');
  return {
    enemy:enemy.id,
    beast:beast.id,
    disabled:{known:!!disabled.get(coreChance.id), off:disabled.isOff(coreChance.id),
      core:!!loot.beastCoreChance({...source, content:{...content, items:disabled}}, beast),
      table:offers(disabled), missing:offers(missing)},
    coreChance:coreChance.chance,
    huntCore:hunt.huntDrops(source, beast.id).find(row => row.id === coreChance.id)?.chance,
    table:[...loot.tableDropChances(content, enemy)].sort(([a], [b]) => a.localeCompare(b)),
    noTable:[...loot.tableDropChances(content, {...enemy, roi_bang:false})],
    normal:{items:normalItems, calls:normal.calls},
    rare:{item:jackpot, calls:rare.calls, count:rare.tally.rare},
    settlement:{gained:coreGained, rare:lootTally.rare, calls:settlement.calls.filter(
      ([key]) => key.startsWith('loot:') || key.startsWith('hunt:'),
    )},
    capped:{item:cappedPrize, calls:capped.calls},
    core:{
      normal:coreDrop(beast, 'thuong', 1, 0.4),
      boss:coreDrop(beast, 'boss', 1, 0.25),
      reduced:coreDrop(beast, 'boss', 0.3, 0.2),
      mirror:coreDrop({...beast, guong:true}, 'boss', 1, 0),
      ineligible:coreDrop({...beast, loai:'nhan_toc'}, 'boss', 1, 0),
      missingItem:coreDrop(beast, 'boss', 1, 0, false),
    },
    cultivation:{
      direct:cultivation(false, 0.25),
      auto:cultivation(true, 0.25),
      gate:cultivation(true, 0.25, true),
    },
  };
});

test('game thật: cài và nâng Thu Hoạch, đối chiếu fingerprint và luật rơi trên save thử', {timeout:240000}, async t => {
  const browser = await browserFor(t);
  const context = await browser.newContext({locale:'vi-VN', viewport:{width:1280,height:900}, serviceWorkers:'block'});
  await routeGame(context, {useProxy});
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  await page.addInitScript(() => { Math.random = () => 0.42; });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  const live = await page.evaluate(async () => {
    const response = await fetch('/mod/patchable.json');
    if (!response.ok) throw new Error('Không tải được dấu hàm: HTTP ' + response.status);
    return response.json();
  });
  assert.equal(live.v, '0.3.7f');
  for (const [hook, expected] of Object.entries(expectedByMod)) {
    const [module, method] = (renamed[hook] || hook).split(' · ');
    const {hash, was} = live.files[module][method];
    assert(hash === expected || was === expected, hook);
    patchable[hook] = hash;
  }
  console.log('Game', live.v, patchable);
  const vanilla = await snapshot(page);

  const publishedZip = process.env.THU_HOACH_BASELINE_ZIP;
  if (publishedZip) {
    await install(page, publishedZip, '0.3.4');
    const actual = await diagnostics(page);
    assert.equal(actual.version, live.v);
    const passed = Object.fromEntries(Object.entries(patchable).filter(([hook]) => !rejected[hook] &&
      !additionalDisplayHooks.includes(hook)));
    assert.deepEqual(actual.seen?.hashes, passed);
    await openMods(page);
    await activate(page.getByText(name + '0.3.4', {exact:true}).first());
    const lines = await page.locator('.mod-log div').allTextContents();
    for (const [hook, previous] of Object.entries(rejected)) {
      assert(lines.includes(`Bỏ thay ${hook}: dấu mã nguồn đã đổi (${previous} → ${patchable[hook]})`), lines.join('\n'));
    }
    console.log('0.3.4', lines.filter(line => line.startsWith('Bỏ thay ')));
  }
  if (process.env.THU_HOACH_BASELINE_ONLY === '1') {
    assert(publishedZip, 'Cần THU_HOACH_BASELINE_ZIP để tái hiện.');
    return;
  }

  const candidate = process.env.THU_HOACH_CANDIDATE_ZIP || path.join(__dirname, '../dist', id + '.zip');
  await install(page, candidate, field(id, 'version'), !!publishedZip);
  const actual = await diagnostics(page);
  assert.equal(actual.version, live.v);
  assert.deepEqual(actual.patch.map(p => p.ham).sort(), Object.keys(patchable).sort());
  assert(actual.patch.every(p => p.ok), JSON.stringify(actual.patch));
  assert.deepEqual(actual.seen.hashes, patchable);
  assert.equal(actual.seen.warn, undefined);
  assert.deepEqual(await snapshot(page), vanilla, '×1 khớp game gốc theo kết quả và thứ tự RNG');

  const config = await configure(page, field(id, 'version'));
  await activate(button(config.drop, '×2'));
  await activate(button(config.cultivation, '×2'));
  const double = await snapshot(page);

  assert.deepEqual(double.table.map(([id]) => id), vanilla.table.map(([id]) => id));
  for (const [i, [id, p]] of vanilla.table.entries()) assert(Math.abs(double.table[i][1] - (1 - (1 - p)**2)) < 1e-12, id);
  assert.deepEqual(double.noTable, []);
  for (const {disabled} of [vanilla, double]) {
    assert.deepEqual([disabled.known, disabled.off, disabled.core], [true, true, false]);
    assert(disabled.table.length > 0);
    assert.deepEqual(disabled.table, disabled.missing);
  }
  assert.deepEqual(double.normal.items, [...vanilla.normal.items, ...vanilla.normal.items]);
  assert.deepEqual(double.normal.calls, [
    ...vanilla.normal.calls,
    ...vanilla.normal.calls.map(([key, p]) => [key.replace('loot:qa', 'loot:qa:tlr1'), p]),
  ]);
  assert(vanilla.rare.calls[0][1] > 0);
  assert.equal(double.rare.calls[0][1], vanilla.rare.calls[0][1] * 2);
  assert.equal(double.rare.count, 1);
  assert.deepEqual(double.capped, vanilla.capped);
  assert.equal(vanilla.coreChance, 0.3);
  assert.equal(vanilla.huntCore, 0.3);
  assert.equal(double.coreChance, 0.6);
  assert.equal(double.huntCore, 0.6, 'Danh sách Săn yêu đọc cơ hội mới trong cùng phiên');
  assert.equal(vanilla.core.normal.gained, 0);
  assert.equal(double.core.normal.gained, 1);
  assert.equal(double.core.boss.gained, 2);
  assert.equal(double.core.reduced.gained, 1);
  assert.equal(double.core.normal.calls.length, 1);
  assert.equal(double.core.normal.calls[0][1], 0.6);
  assert.equal(double.core.boss.calls.length, 1);
  assert.equal(double.core.boss.calls[0][1], 1);
  assert.equal(vanilla.settlement.gained, 0);
  assert.equal(double.settlement.gained, 1);
  const baselineJackpot = vanilla.settlement.calls.find(([key]) => key.endsWith(':ngon'));
  const doubleJackpot = double.settlement.calls.find(([key]) => key.endsWith(':ngon'));
  assert(baselineJackpot && doubleJackpot);
  assert.equal(doubleJackpot[1], 2 * baselineJackpot[1], 'Chốt trận nhân jackpot đúng một lần');
  const bonusRolls = double.settlement.calls.filter(([key]) => key.endsWith(':tlr1'));
  assert(bonusRolls.length > 0, 'Chốt trận dùng lượt rút đồ thứ hai');
  assert(!double.settlement.calls.some(([key]) => /:tlr[2-9]/.test(key)));
  assert.equal(double.settlement.rare, vanilla.settlement.rare);
  for (const kind of ['mirror', 'ineligible', 'missingItem']) {
    assert.deepEqual(double.core[kind], {gained:0, calls:[]});
  }

  for (const kind of ['direct', 'auto']) {
    assert(vanilla.cultivation[kind].gained > 0);
    assert.equal(double.cultivation[kind].gained, vanilla.cultivation[kind].gained * 2);
    assert(Math.abs(double.cultivation[kind].extra - 0.25) < 1e-12);
  }
  assert.equal(vanilla.cultivation.gate.gained, 0.125);
  assert.equal(double.cultivation.gate.gained, 0.125);
  assert(vanilla.cultivation.gate.gate > 0);
  assert(Math.abs(double.cultivation.gate.gate - vanilla.cultivation.gate.gate * 3) < 1e-12);
  assert(Math.abs(double.cultivation.gate.extra - 0.25) < 1e-12);
  await activate(button(config.drop, '×1'));
  assert.equal((await snapshot(page)).huntCore, 0.3, 'Đổi lại ×1 làm mới danh sách Săn yêu');
  await activate(button(config.drop, '×2'));
  assert.equal((await snapshot(page)).huntCore, 0.6, 'Bật lại ×2 trong cùng phiên');
  assert.deepEqual(errors, []);
  console.log({
    connectedHooks:Object.keys(actual.seen.hashes).length,
    enemy:double.enemy,
    huntCore:[vanilla.huntCore, double.huntCore],
    tableExample:[vanilla.table[0], double.table[0]],
    coreGranted:[vanilla.settlement.gained, double.settlement.gained],
    drawItems:[vanilla.normal.items.length, double.normal.items.length],
    jackpot:[baselineJackpot[1], doubleJackpot[1]],
    cultivation:[vanilla.cultivation, double.cultivation],
  });
});
