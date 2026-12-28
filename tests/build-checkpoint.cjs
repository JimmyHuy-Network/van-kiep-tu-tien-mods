const assert = require('node:assert/strict');

const warning = (page) => page.getByText(/Mọi thứ từ lúc đó tới giờ/);
const dialog = (page) => page.getByRole('alertdialog').filter({has: warning(page)});

async function prepareCheckpoint(page, activate) {
  const launcher = page.getByRole('button', {name:'Checkpoint', exact:true});
  const panel = page.getByRole('dialog', {name:'Checkpoint', exact:true});
  await activate(launcher);
  await activate(panel.getByRole('button', {name:'Đặt check point', exact:true}));
  await panel.getByRole('status').getByText(/Đã đặt check point/).waitFor();
  await activate(launcher);
  await panel.waitFor({state:'hidden'});

  await page.evaluate(() => {
    const game = window.game;
    const targetedHunt = game.targetedHunt;
    const importSave = game.importSave;
    const saveNow = game.saveNow;
    const schedule = window.setTimeout;
    const state = window.buildCheckpoint = { ticks:0, imports:0, writes:0 };
    const read = () => JSON.stringify({run:game.state.run, meta:game.state.meta});
    const prompt = () => [...document.querySelectorAll('[role="alertdialog"]')]
      .find(node => node.textContent.includes('Mọi thứ từ lúc đó tới giờ') && node.getClientRects().length);
    const watch = new MutationObserver(() => {
      if (!prompt() || state.openedAt !== undefined) return;
      state.openedAt = performance.now();
      state.before = read();
      state.writes = 0;
      watch.disconnect();
    });
    game.importSave = function (...args) {
      state.imports++;
      return importSave.apply(this, args);
    };
    game.saveNow = function (...args) {
      if (prompt()) state.writes++;
      return saveNow.apply(this, args);
    };
    window.setTimeout = function (callback, delay, ...args) {
      if (typeof callback !== 'function' || callback.name !== 'autoTick') {
        return schedule.call(this, callback, delay, ...args);
      }
      return schedule.call(this, (...values) => {
        if (prompt()) state.ticks++;
        callback(...values);
      }, delay, ...args);
    };

    game.targetedHunt = function (...args) {
      if (state.armed) return targetedHunt.apply(this, args);
      state.armed = true;
      // Open the real Checkpoint menu before combat and request restoration
      // immediately after the first real hunt, before its next scheduled tick.
      const box = document.getElementById('tu_luu_save-checkpoint');
      const open = box.querySelector('button[aria-label="Checkpoint"]');
      if (open.getAttribute('aria-expanded') === 'false') open.click();
      const restore = [...box.querySelectorAll('button')].find(node => node.textContent === 'Về check point');
      watch.observe(document.body, {subtree:true, childList:true});
      const result = targetedHunt.apply(this, args);
      restore.click();
      return result;
    };
    state.read = () => ({
      elapsed:performance.now() - state.openedAt, ticks:state.ticks,
      imports:state.imports, writes:state.writes, sameSave:state.before === read(),
      owner:globalThis[Symbol.for('vktt.build-ownership.v1')].auto,
    });
  });
}

async function assertCheckpointHeld(page) {
  await dialog(page).waitFor({timeout:15000});
  await page.waitForFunction(() => {
    const state = window.buildCheckpoint.read();
    return state.ticks >= 2 && state.elapsed >= 1050;
  }, null, {timeout:10000});
  assert(await warning(page).isVisible(), 'Xác nhận checkpoint vẫn mở sau các nhịp săn');
  const result = await page.evaluate(() => window.buildCheckpoint.read());
  assert.equal(result.owner, 'ho_dao_build');
  assert.equal(result.imports, 0, 'Chưa xác nhận thì không được nạp checkpoint');
  assert.equal(result.writes, 0, 'Không ghi save trong khi đang giữ hộp xác nhận');
  assert(result.sameSave, 'Run và meta giữ nguyên trong khi đang giữ hộp xác nhận');
  console.log('Checkpoint · giữ ' + Math.round(result.elapsed) + 'ms qua ' + result.ticks + ' nhịp săn, save giữ nguyên');
}

async function cancelCheckpoint(page, activate) {
  const prompt = dialog(page);
  if (await prompt.isVisible()) {
    await activate(prompt.getByRole('button', {name:/^(Hủy|Thôi|Không)$/}));
    await prompt.waitFor({state:'hidden'});
  }
  assert.equal(await page.evaluate(() => window.buildCheckpoint.imports), 0);
}

module.exports = {prepareCheckpoint, assertCheckpointHeld, cancelCheckpoint};
