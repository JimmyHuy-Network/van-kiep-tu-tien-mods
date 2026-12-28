// Mở bảng mod, đi tới một mục và soi giao diện: tràn, chữ mờ, nút chạm nhỏ. Dùng chung cho các test giao diện trên game thật.
const {settle, sleep} = require('./v8-game-fixture.cjs');

const phone = (width, height) => ({viewport:{width, height}, hasTouch:true, isMobile:true});
const fab = page => page.getByRole('button', {name:'Hỗ Trợ Tân Thủ', exact:true});
const group = (page, name) => page.locator('.htt-nav button').and(page.getByRole('button', {name, exact:true}));
const item = (page, name) => page.locator('.htt-muc-thanh button').and(page.getByRole('button', {name, exact:true}));
async function open(page) { if (!await page.locator('.htt-win').count()) await fab(page).click(); await page.locator('.htt-win .htt-root').waitFor(); await settle(page); }
async function go(page, g, i) { await group(page, g).dispatchEvent('click'); await settle(page); if (i) { await item(page, i).dispatchEvent('click'); await settle(page); } await sleep(150); }
const fold = (page, name) => page.locator('.htt-khung-dau').filter({hasText:name}).first();
const expanded = (page, name) => fold(page, name).getAttribute('aria-expanded');

// Phần tử thò ra ngoài khung mod theo chiều ngang, bỏ qua phần nằm trong vùng tự cuộn.
const overflow = page => page.evaluate(() => {
  const win = document.querySelector('.htt-win'), edge = win.getBoundingClientRect(), out = [];
  if (edge.left < 0 || edge.right > innerWidth + 0.5 || edge.top < 0 || edge.bottom > innerHeight + 0.5) out.push('cửa sổ mod ra ngoài màn hình');
  for (const e of win.querySelectorAll('*')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.right <= edge.right + 1 && r.left >= edge.left - 1) continue;
    let p = e.parentElement, scroll = false;
    while (p && p !== win) { if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX) && !p.matches('.htt-root,.htt-body')) { scroll = true; break; } p = p.parentElement; }
    if (!scroll) out.push(e.tagName + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 40));
  }
  return out.slice(0, 5);
});
// Chữ có tương phản dưới 4,5 so với nền thật phía sau. Bỏ nút đang tắt, lớp mờ và hình món do game vẽ.
const faint = page => page.evaluate(() => {
  const parse = s => { const m = s.match(/[\d.]+/g).map(Number); return s.startsWith('color(srgb') ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const root = document.querySelector('.htt-win'), out = new Map(), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement, text = n.data.trim();
    if (!/[\p{L}\p{N}]/u.test(text) || !e.getClientRects().length || e.closest('option,textarea,select,.htt-ic')) continue;
    const layers = []; let skip = false, image = false;
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (Number(s.opacity) < 1 || p.disabled) { skip = true; break; }
      if (/gradient/.test(s.backgroundImage)) { image = true; break; }
      const c = parse(s.backgroundColor); if (c[3]) layers.push(c); if (c[3] === 1) break;
      if (p === root) break;
    }
    if (skip || image) continue;
    const bg = layers.reverse().reduce((b, c) => over(c, b), [240, 233, 214, 1]), fg = over(parse(getComputedStyle(e).color), bg);
    const [x, y] = [lum(fg.slice(0, 3)), lum(bg.slice(0, 3))].sort((a, b) => b - a), ratio = (x + .05) / (y + .05);
    if (ratio < 4.5) out.set(getComputedStyle(e).color + ' ' + text.slice(0, 40), Math.round(ratio * 100) / 100);
  }
  return [...out].slice(0, 12);
});

// Nút thấp hơn 40 px. Nút giải thích tròn không tính vì vùng chạm rộng hơn hình vẽ.
const tiny = page => page.evaluate(() => [...document.querySelectorAll('.htt-win button:not(.htt-i)')].map(b => [b.getBoundingClientRect(), b]).filter(([r]) => r.width && r.height && r.height < 39.5)
  .slice(0, 6).map(([r, b]) => (b.textContent.trim() || b.title || b.getAttribute('aria-label') || '?').slice(0, 30) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)));

// Mở mọi khung đang đóng, kể cả khung nằm trong khung vừa mở.
const openAll = page => page.evaluate(async () => {
  for (let i = 0; i < 4; i++) {
    const heads = [...document.querySelectorAll('.htt-win .htt-khung-dau[aria-expanded="false"]')];
    if (!heads.length) return;
    for (const h of heads) h.click();
    await new Promise(done => setTimeout(done, 80));
  }
});

module.exports = {expanded, fab, faint, fold, go, group, item, open, openAll, overflow, phone, tiny};
