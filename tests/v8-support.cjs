const { readFileSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const modId = 'ho_tro_tan_thu_tm_v8';
const gameUrl = 'https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/';
const modRoot = path.join(__dirname, '..', 'mods', modId);
const scriptPath = path.join(modRoot, 'main.js');
const zipPath = path.join(__dirname, '..', 'dist', `${modId}.zip`);
const manifest = readFileSync(path.join(modRoot, 'mod.yaml'), 'utf8');

function manifestField(name) {
  const match = manifest.match(new RegExp(`^${name}:[ \\t]*([^\\r\\n]+)$`, 'm'));
  if (!match) throw new Error(`Thiếu ${name} trong manifest V8`);
  return match[1].trim().replace(/^["']|["']$/g, '');
}

async function browserFor(t) {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
  });
  t.after(() => browser.close());
  return browser;
}

async function openV8Panel(page) {
  const menu = page.getByRole('button', { name: 'Tu hành', exact: true });
  if (await menu.isVisible()) return;
  const launcher = page.getByRole('button', { name: 'Hỗ Trợ Tân Thủ', exact: true });
  await launcher.waitFor({ timeout: 15000 });
  if (!await menu.isVisible()) await launcher.click({ force: true, timeout: 20000 });
  await menu.waitFor({ timeout: 15000 });
}

async function openV8Fold(page, key) {
  const header = page.locator(`.htt-win [data-khung="${key}"] > .htt-khung-dau`).first();
  await header.waitFor();
  if (await header.getAttribute('aria-expanded') === 'false') await header.dispatchEvent('click');
}

module.exports = { openV8Panel, openV8Fold, browserFor, gameUrl, manifestField, modId, scriptPath, zipPath };
