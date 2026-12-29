const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { readFileSync } = require('node:fs');
const { browserFor, gameUrl } = require('./v8-support.cjs');
const { routeGame } = require('./game-http.cjs');

const id = 'chinh_chi_so_nhan_vat';
const title = 'Chỉnh Chỉ Số Nhân Vật';
const stats = ['ngo_tinh', 'than_thuc', 'khi_van', 'than_phap', 'can_cot'];
const offsets = [7, -2, 4, -2, 3];
const companions = process.env.VKTT_LIVE_COMPAT === '1';
const modsToInstall = companions ? [
  ['ho_tro_tan_thu_tm_v8', 'Hỗ Trợ Tân Thủ (bản Huy V8)'],
  ['ho_dao_build', 'Hộ Đạo Build'],
  ['tu_luu_save', 'Tự Lưu Save'],
  ['he_thong_ho_dao', 'Hệ Thống Hộ Đạo'],
  [id, title],
] : [[id, title]];

test('Chỉnh Chỉ Số Nhân Vật · ZIP trên web chính thức', { timeout: 300000 }, async t => {
  const browser = await browserFor(t);
  const context = await browser.newContext({
    locale: 'vi-VN',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await routeGame(context);
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const button = name => page.getByRole('button', { name, exact: true });
  const field = name => page.locator('[data-ccs="' + name + '"]');
  const mods = () => page.getByRole('button', { name: /(?:^|\s)Mods(?:\s|$)/i }).first();
  const versions = new Map();
  const loaded = () => page.waitForFunction(mods => mods.every(([id, version]) =>
    window.tuTienMods?.some(mod => mod.id === id && mod.version === version)), [...versions], { timeout: 60000 });
  const hasRun = () => page.waitForFunction(() => !!window.game?.state?.run?.nhanVat, null, { timeout: 60000 });
  const response = await page.goto(gameUrl, { waitUntil: 'domcontentloaded' });
  assert(response.ok());
  assert.equal(new URL(page.url()).origin, new URL(gameUrl).origin);
  await button('Vào game').click();
  await page.getByText('Bỏ qua', { exact: true }).first().click();
  await page.getByText('Cấu hình', { exact: true }).last().click();
  await mods().click();
  const cardNames = new Map();
  for (const [mod, name] of modsToInstall) {
    const manifest = readFileSync(path.resolve(__dirname, '../mods', mod, 'mod.yaml'), 'utf8');
    const version = manifest.match(/^version: (.+)/m)[1].trim().replace(/^["']|["']$/g, '');
    versions.set(mod, version);
    cardNames.set(mod, name + version);
    await page.getByRole('button', { name: /Cài mod$/ }).click();
    const chooser = page.waitForEvent('filechooser');
    await button('Chọn tệp .zip / .js').click();
    await (await chooser).setFiles(path.resolve(__dirname, '../dist', mod + '.zip'));
    await page.getByText('Cài ' + name + '?', { exact: true }).waitFor();
    await button('Cài').last().click();
    await page.getByText(name + version, { exact: true }).first().waitFor();
  }
  await button('Tải lại').last().click();
  await loaded();
  const skip = page.getByText('Bỏ qua', { exact: true }).first();
  await skip.or(button('Khởi đầu')).first().waitFor();
  if (await skip.isVisible()) await skip.click();
  const consent = page.getByRole('checkbox', { name: /Tôi đồng ý/ });
  if (await consent.isVisible()) await consent.check();
  await button('Khởi đầu').click();
  await hasRun();

  async function openModPanel(mod = id, name = title) {
    await page.getByRole('button', { name: /Cấu hình/ }).first().waitFor();
    if (companions && await page.getByText('Hỗ Trợ Tân Thủ', { exact: true }).first().isVisible()) {
      await page.keyboard.press('f');
    }
    await page.keyboard.press('o');
    await mods().click();
    await page.getByText(cardNames.get(mod), { exact: true }).first().click();
    await page.getByRole('button', { name: 'Mở ' + name }).first().click();
  }
  async function openPanel() {
    await openModPanel();
    if (!await field('apply').count()) assert.fail(await field('status').innerText());
  }

  const apply = (enabled, deltas = {}) => field('form').evaluate((form, { enabled, deltas }) => {
    form.querySelector('[data-ccs="enabled"]').checked = enabled;
    for (const [key, delta] of Object.entries(deltas)) form.querySelector(`[data-ccs="${key}"]`).value = delta;
    form.requestSubmit(form.querySelector('[data-ccs="apply"]'));
  }, { enabled, deltas });

  const snapshot = () => page.evaluate(keys => {
    const ctx = game.readCtx();
    const nv = ctx.run.nhanVat;
    const { effectiveStat } = tuTien.core['character/stats'];
    const outsider = structuredClone(nv);
    const check = tuTien.src['core/kernel/checks'].chiSoHieuDung;
    const read = c => keys.map(key => effectiveStat(c.run.nhanVat, key, c.content));
    return {
      base: keys.map(key => nv.chiSo[key]),
      effective: keys.map(key => effectiveStat(nv, key, ctx.content)),
      outside: keys.map(key => effectiveStat(outsider, key, ctx.content)),
      checks: keys.map(key => check(ctx, { chi_so: key, do_kho: 20 })),
      read: game.read(read),
      live: read(game.readCtx({ live: true })),
    };
  }, stats);

  const readings = async () => Promise.all(stats.map(async key =>
    Number(await field(key + '-effective').innerText())));
  const reload = async () => {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await loaded();
    await hasRun();
    await openPanel();
  };
  await openPanel();
  const baseline = await snapshot();
  const expected = baseline.effective.map((value, index) => Math.max(Math.min(value, 0), value + offsets[index]));
  await apply(true);
  assert.deepEqual(await snapshot(), baseline, 'bật mức chỉnh 0 giữ cách tính mặc định');
  await apply(true, Object.fromEntries(stats.map((key, index) => [key, offsets[index]])));
  assert.equal(await field('status').innerText(), 'Đã áp dụng.');
  assert.deepEqual(await readings(), expected);
  const edited = await snapshot();
  assert.deepEqual(edited.base, baseline.base);
  assert.deepEqual(edited.effective, expected);
  assert.deepEqual(edited.read, expected);
  assert.deepEqual(edited.live, expected);
  assert.deepEqual(edited.outside, baseline.outside);
  assert.deepEqual(edited.checks, baseline.checks.map((value, index) => value + expected[index] - baseline.effective[index]));
  console.log('Web', await page.evaluate(() => tuTien.gameVersion), 'effective', baseline.effective, '→', edited.effective);

  await reload();
  assert.deepEqual(await readings(), expected);
  assert.deepEqual(await snapshot(), edited);
  await apply(false);
  assert.deepEqual(await snapshot(), baseline);
  await apply(true);
  assert.deepEqual(await snapshot(), edited);
  await field('reset').click();
  assert.deepEqual(await snapshot(), baseline);
  assert.equal(await field('enabled').isChecked(), false);
  for (const key of stats) assert.equal(await field(key).inputValue(), '0');

  if (companions) {
    await apply(true, { ngo_tinh: 7 });
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await openModPanel('he_thong_ho_dao', 'Hệ Thống Hộ Đạo');
    await page.locator('[data-hd=claim]').click();
    assert.match(await page.locator('[data-hd=status]').innerText(), /Đã nhận/);
    const reward = await snapshot();
    assert.equal(reward.base[0], baseline.base[0] + 2);
    assert.equal(reward.effective[0], baseline.effective[0] + 2 + 7);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await openPanel();
    await field('reset').click();
    assert.equal((await snapshot()).effective[0], baseline.effective[0] + 2);
    console.log('Hệ Thống Hộ Đạo +2 retained after mod reset, with V8 loaded');
  }

  console.log('Run key fields', await page.evaluate(() => {
    const { banDo, seed, kiep, namBatDau } = game.state.run;
    return [typeof banDo, typeof seed, typeof kiep, typeof namBatDau];
  }));

  // Put this disposable character at the official encounter fixture.
  // Do not change stats, realm, RNG, event definitions, or loot during setup.
  const eventId = 'ev.di_bao_hon_thap';
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.evaluate(eventId => {
    const slot = game.env.world.slots.find(entry => entry.dia_danh === 'azgaar:marker:39');
    game.act(ctx => {
      ctx.run.viTri = slot.id;
      return 'khong_tick';
    });
    game.doAction(eventId);
  }, eventId);
  const choice = page.getByRole('button', { name: /Ngồi đối diện, đọc khẩu hình/ });
  await choice.waitFor();
  const eventCheck = () => page.evaluate(eventId => {
    const ctx = game.readCtx();
    const { checkChance, rollCheck } = tuTien.src['core/kernel/checks'];
    const choice = ctx.content.encounters.get(eventId).choices[0];
    const branch = rollCheck(ctx, choice.check);
    // Read the outcome text from the game: its wording changes between deployments.
    return { check: choice.check, chance: checkChance(ctx, choice.check), branch, log: choice[branch].find(effect => effect.log).log };
  }, eventId);
  const unmodified = await eventCheck();
  assert.deepEqual(unmodified.check, { chi_so: 'ngo_tinh', do_kho: '+70' });
  assert.equal(unmodified.chance, 0.05);
  await openPanel();
  await apply(true, { ngo_tinh: 1000 });
  const adjusted = await eventCheck();
  assert.equal(adjusted.chance, 0.95);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await choice.click();
  await page.getByText(adjusted.log).first().waitFor();
  console.log('Hồn Tháp', unmodified.chance, '→', adjusted.chance,
    'official UI resolved', adjusted.branch, '(cloned context base prediction:', unmodified.branch + ')');

  assert.deepEqual(errors, []);
});
