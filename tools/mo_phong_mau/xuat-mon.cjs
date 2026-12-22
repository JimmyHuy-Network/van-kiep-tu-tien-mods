// node tools/mo_phong_mau/xuat-mon.cjs <mod.zip> <ra.json>
// Xuất món kinh mạch, bảng nguồn món (content/itemSources) và danh sách phái từ game đang chạy. Tệp ra là dữ liệu game, không đưa vào repo.
const fs = require('node:fs');
const { installedGame } = require('../../tests/v8-game-fixture.cjs');

(async () => {
  const G = await installedGame(process.argv[2]);
  const { page, close } = await G.boot();
  const r = await page.evaluate(() => {
    const f = (m, n) => {
      const [a, g] = __tuTienPatch['core/' + m];
      return g()[a.split(',').indexOf(n)];
    };
    const ct = game.env.content;
    const s = f('content/itemSources', 'itemSources')(ct);
    const K = f('character/kinh_mach', 'laManh'),
      cg = f('character/kinh_mach', 'canhGioiDungManh'),
      lo = f('character/kinh_mach', 'loaiManh');
    const nm = (x) => {
      const m = String(x).match(/(ev|enemy|item|recipe)\.[a-z0-9_]+/);
      if (!m) return x;
      const o = m[1] === 'ev' ? ct.encounters.get(m[0]) : m[1] === 'enemy' ? ct.enemies.get(m[0]) : ct.items.get(m[0]);
      return [x, o?.ten || ''];
    };
    return {
      items: [...ct.items.values()].filter((i) => K(i)).map((i) => ({ ...i, _cg: cg(i) ?? 0, _l: lo(i) })),
      src: Object.fromEntries([...s].map(([k, v]) => [k, v.map((z) => ({ ...z, ten: nm(z.from) }))])),
      schools: [...ct.schools.values()],
    };
  });
  fs.writeFileSync(process.argv[3], JSON.stringify(r));
  console.log(r.items.length + ' món');
  await close();
  G.dispose();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
