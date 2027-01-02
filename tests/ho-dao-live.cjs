const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { browserFor, gameUrl, modId: v8 } = require('./v8-support.cjs');

const id = 'he_thong_ho_dao';
const autosave = 'tu_luu_save';

async function install(page, ids) {
  const button = name => page.getByRole('button', { name, exact: true });
  const response = await page.goto(gameUrl, { waitUntil: 'domcontentloaded' });
  assert(response.ok());
  assert.equal(new URL(page.url()).origin, new URL(gameUrl).origin);
  await button('Vào game').click();
  await page.getByText('Bỏ qua', { exact: true }).first().click();
  await page.getByText('Cấu hình', { exact: true }).last().click();
  assert.equal((await page.locator('body').innerText()).match(/Phiên bản (\d+\.\d+\.\d+[a-z]*)/i)?.[1], '0.3.7e');
  await page.getByRole('button', { name: /(?:^|\s)Mods(?:\s|$)/i }).first().click();
  for (const mod of ids) {
    const file = path.resolve(__dirname, '../dist', mod + '.zip');
    const manifest = readFileSync(path.resolve(__dirname, '../mods', mod, 'mod.yaml'), 'utf8');
    const name = manifest.match(/^name: (.+)/m)[1].trim();
    const version = manifest.match(/^version: (.+)/m)[1].trim();
    const buffer = readFileSync(file);
    console.log(mod, version, createHash('sha256').update(buffer).digest('hex'));
    await page.getByRole('button', { name: /Cài mod$/ }).click();
    const chooser = page.waitForEvent('filechooser');
    await button('Chọn tệp .zip / .js').click();
    await (await chooser).setFiles({ name: path.basename(file), mimeType: 'application/zip', buffer });
    await page.getByText('Cài ' + name + '?', { exact: true }).waitFor();
    await button('Cài').last().click();
    await page.getByText(name + version, { exact: true }).first().waitFor();
  }
  await button('Tải lại').last().click();
  await page.waitForFunction(ids => ids.every(id => window.tuTienMods?.some(m => m.id === id)), ids);
  const skip = page.getByText('Bỏ qua', { exact: true }).first();
  await skip.or(button('Khởi đầu')).first().waitFor();
  if (await skip.isVisible()) await skip.click();
  const consent = page.getByRole('checkbox', { name: /Tôi đồng ý/ });
  if (await consent.isVisible()) await consent.check();
  await button('Khởi đầu').click();
  await page.waitForFunction(() => !!window.game?.state?.run?.nhanVat);
}

// Disposable runs only. External updater requests and third-party assets are blocked.
for (const scenario of ['beginner', 'advanced', 'full']) {
  test('Hộ Đạo 0.3.7e · ' + scenario, { timeout: 210000 }, async t => {
    const browser = await browserFor(t);
    const context = await browser.newContext({ locale: 'vi-VN', serviceWorkers: 'block' });
    await context.route('**/*', route => new URL(route.request().url()).origin === new URL(gameUrl).origin
      ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(18000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const ids = scenario === 'advanced' ? [v8, autosave, id] : [id];
    await install(page, ids);
    await page.getByRole("button", {name: /Cấu hình/}).first().waitFor();
    const field = key => page.locator('[data-hd="' + key + '"]');
    const reload = async () => {
      await page.reload();
      await page.waitForFunction(ids => window.game?.state?.run?.nhanVat &&
        ids.every(id => window.tuTienMods?.some(m => m.id === id)), ids);
    };
    const snapshot = () => page.evaluate(id => {
      const r = game.state.run, nv = r.nhanVat;
      return { data: r.modData?.[id] || null, stat: nv.chiSo.ngo_tinh, bag: nv.tuiDo };
    }, id);
    if (scenario !== 'beginner') await page.evaluate(scenario => {
      const nv = game.state.run.nhanVat;
      if (scenario === 'advanced') {
        nv.canhGioi = 5;
        nv.kinhMach.trangThai.fill('thong');
      } else {
        nv.tuiDo = Object.fromEntries([...game.env.content.items.values()]
          .filter(i => !['cong_phap', 'phap_khi'].includes(i.loai)).slice(0, 100).map(i => [i.id, 1]));
      }
    }, scenario);
    const openPanel = async () => {
    await page.getByRole("button", {name: /Cấu hình/}).first().waitFor();
    if (scenario === 'advanced' && await page.getByText('Hỗ Trợ Tân Thủ', {exact:true}).first().isVisible())
      await page.keyboard.press('f');
    await page.keyboard.press('o');
    await page.getByRole('button', { name: /Mods/ }).first().click();
    await page.getByText('Hệ Thống Hộ Đạo0.1.0',{exact:true}).first().click();
    await page.getByRole('button',{name:/Mở Hệ Thống Hộ Đạo/}).first().click();
    };
    await openPanel();
    const before = await snapshot();
    assert.equal(before.data, null);
    assert.equal(await field('preset').inputValue(), '1');
    assert.equal(await field('relic').isChecked(), false);
    if (scenario === 'full') {
      assert.match(await field('reason').innerText(), /Túi đầy/);
      assert(await field('claim').isDisabled());
      assert.deepEqual(await snapshot(), before);
      assert.deepEqual(errors, []);
      return;
    }
    if (scenario === 'advanced') {
      await field('preset').selectOption('3');
      assert.match(await field('skip').innerText(), /Bỏ qua/);
    }
    const claim = async (base, stage, stat, qty) => {
      await field('claim').click(); console.log(scenario, stage, await field('status').innerText());
      assert.match(await field('status').innerText(), /Đã nhận/);
      const after = await snapshot();
      assert.equal(after.data.stage, stage);
      const gift = after.data.last;
      assert.equal(after.stat, base.stat + stat);
      assert.equal(after.bag[gift.id], (base.bag[gift.id] || 0) + qty);
      assert.deepEqual([gift.stat, gift.qty], [stat, qty]);
      return after;
    };
    const advanced = scenario === 'advanced';
    const starter = await claim(before, advanced ? 2 : 1, advanced ? 5 : 2, advanced ? 3 : 1);
    assert.equal(await field('claim').count(), 0);
    await field('stat').selectOption('4');
    await field('qty').selectOption('2');
    if (advanced) await field('direction').selectOption('kiem');
    await field('accept').click();
    const task = (await snapshot()).data.task;
    assert.deepEqual([task.gift.stat, task.gift.qty], [4,2]);
    await field('preset').selectOption('0');
    assert.match(await field('preview').innerText(), /Đã chốt.*\+4 .*×2/);
    if (!advanced) {
      assert(await field('claim').isDisabled());
      await page.evaluate(() => { game.state.run.nhanVat.canhGioi = 1; });
      await field('refresh').click();
    }
    const after = await claim(starter, advanced ? 3 : 2, 4, 2);
    assert.deepEqual(after.data.last, task.gift);
    if (advanced) assert.equal(after.data.path, 'kiem');
    assert.equal(await page.evaluate(async () => (await game.importSave(await game.exportSave())) || null), null);
    assert.deepEqual(await snapshot(), after);
    await reload();
    assert.deepEqual(await snapshot(), after);
    if (advanced) {
      await openPanel();
      await field('accept').click();
      const {target,gift} = (await snapshot()).data.task;
      assert(await field('claim').isDisabled());
      await page.evaluate(({id,x,y,rotation}) => {
        game.datManh({item:id,x,y,xoay:rotation});
        if (!game.state.run.nhanVat.kinhMach.manh.some(m => m.item === id))
          throw Error('Game rejected placement');
      }, target);
      await field('refresh').click();
      const final = await claim(await snapshot(),4,gift.stat,gift.qty);
      assert.deepEqual(final.data.last, gift);
      assert.equal(await field('claim').count(), 0);
    }
    await page.evaluate(() => game.newRun({difficulty:'normal', gioiTinh:'nam', seed:'ho-dao-test'}));
    const fresh = await snapshot();
    assert.equal(fresh.data, null);
    await reload();
    await openPanel();
    await claim(fresh,1,2,1);
    assert.deepEqual(errors, []);
  });
}
