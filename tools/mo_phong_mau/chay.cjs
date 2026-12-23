// node tools/mo_phong_mau/chay.cjs <tệp việc trong viec/> <mod.zip> <ra.jsonl>
// Mở game web thật bằng hồ sơ sạch, đặt hướng tu, tải lại trang rồi chạy từng việc trong trang. Kết quả ghi nối vào jsonl, việc đã xong thì bỏ qua.
// J: số trang song song (mặc định 3). Biến môi trường riêng của từng việc xem ở đầu tệp việc.
const fs = require('node:fs');
const path = require('node:path');
const { installedGame, reload, cfgKey, setCharacter } = require('../../tests/v8-game-fixture.cjs');

const [, , jobFile, zip, out] = process.argv;
const scripts = ['mo-phong.js', 'nguoi-mon.js', 'tran-dai.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8'));
const readLines = (file) =>
  fs.existsSync(file)
    ? fs
        .readFileSync(file, 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((l) => JSON.parse(l))
    : [];

(async () => {
  const jobs = require(path.resolve(jobFile)),
    J = Number(process.env.J || 3);
  const done = new Set(
    readLines(out)
      .filter((x) => !x.err)
      .map((x) => x.name),
  );
  const todo = jobs.filter((j) => !done.has(j.name));
  let i = 0;
  const inst = await installedGame(zip);
  try {
    await Promise.all(
      Array.from({ length: Math.min(J, todo.length) }, async () => {
        const { page, close } = await inst.boot({ viewport: { width: 500, height: 400 } });
        page.setDefaultTimeout(0);
        if (todo.some(j => !j.character)) await page.addInitScript((key) => {
          const c = sessionStorage.getItem('v8-test-cfg');
          if (c) {
            localStorage.setItem(key, c);
            sessionStorage.removeItem('v8-test-cfg');
          }
        }, cfgKey);
        while (i < todo.length) {
          const j = todo[i++],
            t = Date.now();
          try {
            const cfg = {
              mauRepo: false,
              kmMuc: 'chien',
              kmTuDong: false,
              kmBuildTuDong: false,
              khoaBuild: false,
              khoaBo: false,
              kmMoc: null,
              ...j.cfg,
            };
            if (j.character) {
              await setCharacter(page, { ...j.character, cfg });
            } else {
              await page.evaluate(([key, cfg]) => sessionStorage.setItem('v8-test-cfg', JSON.stringify({
                ...JSON.parse(localStorage.getItem(key) || '{}'),
                ...cfg,
              })), [cfgKey, cfg]);
              await reload(page);
            }
            await page.waitForFunction(() => !!window.__HTT_HUONG, null, { timeout: 30000 });
            for (const content of scripts) await page.addScriptTag({ content });
            const r = await page.evaluate(j.fn, j.arg);
            fs.appendFileSync(out, JSON.stringify({ name: j.name, ms: Date.now() - t, r }) + '\n');
          } catch (e) {
            fs.appendFileSync(out, JSON.stringify({ name: j.name, err: String(e).slice(0, 800) }) + '\n');
          }
        }
        await close();
      }),
    );
  } finally {
    inst.dispose();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
