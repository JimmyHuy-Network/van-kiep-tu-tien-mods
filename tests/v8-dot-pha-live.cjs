// node --test tests/v8-dot-pha-live.cjs   (V8_TEST_ZIP=... để thử một ZIP khác, V8_DOT_PHA_N=250 để thử nhiều lượt ngẫu nhiên hơn ở mỗi thế giới)
// Chẩn đoán Đột phá trên game web thật bằng Chromium: so lời chẩn đoán trước khi bấm với điều xảy ra sau khi bấm Xung kích.
// Mọi lần xung kích chạy trên nhân vật dùng một lần, trong hồ sơ trình duyệt dùng một lần. Không có save hay tài khoản nào của người chơi.
const assert = require('node:assert/strict');
const {after, before, describe, test} = require('node:test');
const {cfgKey, installedGame, settle, sleep} = require('./v8-game-fixture.cjs');
const {faint, go, open, openAll, overflow, phone, tiny} = require('./v8-giao-dien-fixture.cjs');
const {changes, claims, compare, diagnoseThenAttempt, lab, lifeClaims, outcome, random, randomCase, shortLife} = require('./v8-dot-pha-fixture.cjs');

const each = Number(process.env.V8_DOT_PHA_N) || 80, worlds = [0.13, 0.42, 0.77], jobs = Number(process.env.V8_TEST_JOBS) || 3;
const names = ['Phàm Nhân lên Luyện Khí', 'Luyện Khí lên Trúc Cơ', 'Trúc Cơ lên Kết Đan', 'Kết Đan lên Nguyên Anh', 'Nguyên Anh lên Hóa Thần'];

const games = new Map(), gameIn = world => { if (!games.has(world)) games.set(world, installedGame(undefined, {world})); return games.get(world); };
before(async () => { console.log('ZIP', (await gameIn(0.42)).sha); }, {timeout:120000});
after(async () => { for (const game of games.values()) (await game).dispose(); });

const run = (name, body, {world = 0.42, options, cfg, timeout = 120000} = {}) => test(name, {timeout}, async () => {
  const {page, close} = await (await gameIn(world)).boot(options, cfg);
  try { await page.evaluate(`(${lab})()`); await body(page); assert.deepEqual(page.errors, []); }
  finally { await close(); }
});
const make = (page, c) => page.evaluate(c => __LAB.make(c), c);
const read = page => page.evaluate(() => __HTT_DOTPHA());
const attempt = (page, choice = {}, how = 'thang') => page.evaluate(([choice, how]) => __LAB.attempt(choice, how), [choice, how]);
const game = (page, choice = {}) => page.evaluate(choice => { const x = globalThis.game.chuanBiDotPha({dan:[], thieuDot:0, ...choice}); return {chan:x.chan || '', tiLe:x.tiLe, quay:x.cho.quay, tamMa:x.tamMa?.diem ?? 0}; }, choice);
const missing = d => d.batBuoc.filter(b => b.ok === false).map(b => b.ma);
const row = (d, ma) => d.sau.find(s => s.ma === ma);
const task = (d, ma) => d.chuanBi.find(v => v.ma === ma);
// Nhân vật chuẩn bị kỹ: đủ điều kiện, đạo tâm cao, không tâm ma, đã phá bình cảnh, chơi độ khó dễ.
const ready = {stats:{dao_tam:100, tam_ma:0, can_cot:90, than_thuc:90}, difficulty:'easy', cleared:1, grade:'thuong'};

// Mở Lộ trình của mod rồi bung khung Chẩn đoán Đột phá.
const frame = page => page.locator('.htt-win [data-khung="dotpha"]');
async function showFrame(page) {
  await open(page);
  await go(page, 'Tu hành', 'Lộ trình');
  const head = frame(page).locator('> .htt-khung-dau');
  await head.waitFor();
  if (await head.getAttribute('aria-expanded') !== 'true') await head.dispatchEvent('click');
  await settle(page);
}

describe('V8 Chẩn đoán Đột phá trên game thật (Chromium)', {concurrency:jobs}, () => {
  run('Thiếu điều kiện nào thì nêu đúng điều đó và game cũng từ chối, sửa xong thì cả hai cùng cho', async page => {
    const {calm:[calm], blocked} = await page.evaluate(() => __LAB.places());
    for (const [name, c, want, fix] of [
      ['Phàm Nhân chưa đầy tu vi', {realm:0, full:.5}, ['tu_vi'], {full:1}],
      ['Không linh căn, không công pháp', {realm:0, root:'vo'}, ['dan_khi'], {root:'thien'}],
      ['Luyện Khí Trung kỳ', {realm:1, stage:1}, ['tu_vi'], {stage:2}],
      ['Kết Đan Sơ kỳ', {realm:3, stage:0}, ['tu_vi'], {stage:2}],
      ['Nguyên Anh chưa ngộ đạo', {realm:4, enlightened:false}, ['ngo_dao'], {enlightened:true}],
      ['Phàm Nhân đứng ở tử địa', {realm:0, slot:blocked[0]}, ['cho'], {slot:calm}],
      ['Trúc Cơ đứng ở nơi không ngồi được', {realm:2, slot:blocked[2]}, ['cho'], {slot:calm}],
      ['Thiếu cả bậc lẫn chỗ', {realm:2, stage:1, slot:blocked[2]}, ['tu_vi', 'cho'], {stage:3, slot:calm}],
      ['Thiếu ba thứ một lúc', {realm:4, stage:1, enlightened:false, after:'run.realmTrip = {realm:"thu", from:run.viTri, year:run.nam}'}, ['ranh', 'tu_vi', 'ngo_dao'], {stage:3, enlightened:true, after:''}],
    ]) {
      const start = await make(page, {slot:calm, ...c}), d = await read(page), x = await attempt(page);
      assert.deepEqual([d.ketLuan, missing(d)], ['thieu', want], name);
      for (const ma of want) assert.equal(task(d, ma)?.nhom, 'phai', name + ': có việc cần làm cho ' + ma);
      assert.equal(x.refused, true, name + ': game cũng từ chối');
      assert.deepEqual(x.after, start, name + ': bị từ chối thì nhân vật không đổi');

      await make(page, {slot:calm, ...c, ...fix});
      const d2 = await read(page), x2 = await attempt(page);
      assert.deepEqual([/^(du|som)$/.test(d2.ketLuan), missing(d2), x2.refused], [true, [], false], name + ': sửa xong thì xung kích được');
    }
    // Ở Hóa Thần nút Đột phá của game vẫn mở được, nhưng đó là "trùng kết" để đổi phẩm chất, không phải lên cảnh giới mới.
    await make(page, {realm:5});
    assert.equal((await read(page)).ketLuan, 'dinh');
    assert.match((await game(page)).chan, /đỉnh của nhân giới/);
  });

  run('Đang bận thì nói đang bận việc gì, mở sẵn màn Xung kích của game thì lời chẩn đoán vẫn như cũ', async page => {
    const {calm:[slot]} = await page.evaluate(() => __LAB.places());
    for (const [act, why] of [
      ['game.dotPha(); game.xungKich({dan:[], thieuDot:0})', 'Đang trong trận đánh.'],
      ['game.beQuan()', 'Đang dở một sự kiện.'],
      ['run.realmTrip = {realm:"thu", from:run.viTri, year:run.nam}', 'Đang ở trong bí cảnh.'],
    ]) {
      await make(page, {realm:3, slot, after:act});
      const d = await read(page), x = await attempt(page);
      assert.deepEqual([d.ketLuan, missing(d), d.batBuoc.find(b => b.ma === 'ranh').ly, task(d, 'ranh').nhom, x.refused], ['thieu', ['ranh'], why, 'phai', true]);
    }
    await make(page, {realm:3, slot});
    const before = await read(page);
    await page.evaluate(() => globalThis.game.dotPha());
    const during = await read(page), ranh = d => d.batBuoc.find(b => b.ma === 'ranh');
    assert.equal(ranh(during).ly, 'Đang mở màn Xung kích của game.');
    ranh(during).ly = ranh(before).ly;
    assert.deepEqual(during, before);
  });

  run('Cùng một lời chẩn đoán mà cửa nào cũng có ca thành và ca hỏng, bấm lại y như cũ thì ra đúng kết quả cũ', async page => {
    const {calm:[slot]} = await page.evaluate(() => __LAB.places());
    for (const realm of [0, 1, 2, 3, 4]) {
      const c = {...ready, realm, slot, ...(realm ? {} : {stats:{dao_tam:0}, difficulty:'hardcore'})}, found = {};
      let said = null;
      for (let rng = 0; rng < 60 && !(found.thành && found.hỏng); rng++) {
        await make(page, {...c, rng});
        const d = await read(page), x = await attempt(page);
        assert.deepEqual(d, said ||= d, names[realm] + ': lời chẩn đoán không được đổi theo kết quả sắp ra');
        assert.deepEqual(compare({c, how:'thang', chosen:[], d, x}).off, [], names[realm]);
        found[outcome(x) === 'thành' ? 'thành' : 'hỏng'] ??= {rng, x};
      }
      assert.ok(found.thành && found.hỏng, names[realm] + ': có đủ hai kết quả');
      // Lần này không đọc chẩn đoán. Kết quả y hệt nghĩa là đọc chẩn đoán không đổi gì, và đúng câu "nạp lại rồi bấm y như cũ thì vẫn ra kết quả cũ".
      for (const {rng, x} of Object.values(found)) { await make(page, {...c, rng}); assert.deepEqual(await attempt(page), x, names[realm] + ' bấm lại'); }
    }
    // "Chỉ khi chuẩn bị tốt hơn thì kết quả mới có thể khác": cùng một bản sao đang hỏng, dùng thêm đan thì thành.
    const c = {...ready, realm:1, slot, stats:{dao_tam:10}, bag:['item.truc_co_dan', 'item.thanh_tam_dan']}, dan = c.bag;
    let better = 0, worse = 0;
    for (let rng = 0; rng < 20; rng++) {
      await make(page, {...c, rng}); const plain = outcome(await attempt(page)) === 'thành';
      await make(page, {...c, rng}); const helped = outcome(await attempt(page, {dan})) === 'thành';
      if (helped && !plain) better++; else if (plain && !helped) worse++;
    }
    assert.ok(better > 0 && worse === 0, `dùng đan: ${better} ca hỏng thành ca thành, ${worse} ca ngược lại`);
  });

  run('Người hộ pháp: chỉ tính ai còn ở đó lúc có kết quả, đúng như game', async page => {
    const {calm:[slot]} = await page.evaluate(() => __LAB.places());
    const sect = await page.evaluate(() => {
      const ctx = globalThis.game.readCtx(), info = __LAB.mod('world/faction').sectInfo, {calm} = __LAB.places();
      return calm.find(id => info(ctx, id)?.home === id);
    });
    const invite = `const id = Object.keys(run.npc).find(i => run.npc[i].danhPhan === 'bang_huu'); run.npc[id].danhPhan = 'dong_mon'; run.companions = [];
      run.admin = {[run.viTri]:{role:'head', since:run.nam, guardInvite:{npc:id, until:run.nam + 1}, branches:[]}};`;
    for (const [name, c, says, why] of [
      ['Bạn đi cùng đủ lâu', {realm:3, slot, guard:'di_cung', until:9}, 'co_the', /đang ở cùng chỗ và hợp điều kiện/],
      ['Bạn hẹn đi cùng 5 năm, cửa Hóa Thần mất 10 năm', {realm:4, slot, guard:'di_cung'}, 'khong', /chỉ đi cùng tới năm \d.*lúc đó đã từ biệt/],
      ['Bạn hết thọ trước khi có kết quả', {realm:4, slot, guard:'di_cung', until:30, guardLeft:3}, 'khong', /thọ nguyên của người đó không còn tới lúc có kết quả/],
      ['Tông chủ mời trưởng lão hộ pháp', {realm:1, cleared:1, slot:sect, guard:'tai_cho', after:invite}, 'khong', /game xóa lời mời trước khi tung kết quả/],
    ]) {
      await make(page, {...c, rng:2, difficulty:'easy'});
      const d = await read(page), x = await attempt(page), hp = row(d, 'ho_phap');
      assert.ok(x.before.guard, name + ': lúc bấm, game thấy có người hộ pháp');
      assert.equal(hp.co, says, name);
      assert.match(hp.ly, why, name);
      assert.equal(x.seen.sources.some(([ma]) => ma === 'ho_phap'), says === 'co_the', name + ': lúc tung kết quả, game có cộng hộ pháp hay không');
      assert.deepEqual(compare({c, how:'thang', chosen:[], d, x}).off, [], name);
    }
  });

  run('Thọ nguyên: báo trước khi bấm là hết thọ, và nấc thiêu đốt nào đốt xong không sống tới lúc có kết quả', async page => {
    const {calm:[slot]} = await page.evaluate(() => __LAB.places());
    await make(page, {realm:3, slot, left:3});
    const d = await read(page), x = await attempt(page);
    assert.deepEqual([d.tho, task(d, 'tho').nhom, x.after.end, x.seen], ['het', 'phai', 'het_tho', null]);

    // Hỏng thì hồi phục mất tới ba lần số năm xung kích. Thọ hơn bốn lần số đó thì khung không nhắc, còn ít hơn thì nhắc.
    for (const [left, tho] of [[4 * d.nam + .1, 'du'], [2.5 * d.nam, 'sat']]) {
      const ends = [];
      for (let rng = 0; rng < 12; rng++) {
        await make(page, {realm:3, slot, left, rng, stats:{dao_tam:10, tam_ma:30, can_cot:30, than_thuc:30}});
        const now = await read(page), end = await attempt(page);
        assert.deepEqual([now.tho, task(now, 'tho')?.nhom], [tho, tho === 'sat' ? 'nen' : undefined]);
        assert.ok(end.seen, 'Thọ còn ' + left + ' năm thì vẫn sống tới lúc có kết quả');
        ends.push(end.after.end);
      }
      assert.equal(ends.includes('het_tho'), tho === 'sat', tho + ': ' + ends);
    }

    // Huyết độn khỏi tâm ma đốt thọ theo thọ tối đa: còn 21 năm, khung nói đủ thọ để xung kích, mà chạy kiểu đó là chết, ném linh thạch thì sống. Máu càng cạn càng tốn, đúng tới con số khung đã báo.
    const flee = async (left, how) => {
      await make(page, {realm:3, slot, left, rng:1, stats:{dao_tam:10, tam_ma:30, can_cot:30, than_thuc:30}});
      const now = await read(page), end = await attempt(page, {}, how);
      return {tho:now.tho, warned:now.huyetDon, says:row(now, 'tam_ma').ly, price:end.price.nam, end:end.after.end};
    };
    const blood = await flee(21, 'chay'), empty = await flee(70, 'kiet'), stones = await flee(21, 'nem'), rich = await flee(100, 'kiet');
    assert.deepEqual([blood.tho, blood.end, stones.end], ['du', 'het_tho', '']);
    assert.ok(blood.says.includes(`Lúc đó thọ chỉ còn 16 năm, mà Huyết độn có thể đốt tới ${blood.warned} năm`), blood.says);
    assert.ok(blood.price < blood.warned && empty.price === empty.warned && empty.warned === blood.warned, JSON.stringify([blood, empty]));
    assert.deepEqual([rich.warned, rich.price, rich.end], [undefined, empty.price, ''], 'Còn nhiều thọ thì không nhắc, và huyết độn lúc máu cạn vẫn sống');

    await make(page, {realm:4, slot, left:112, rng:3});
    const trap = await read(page), bad = trap.thieuDot.find(t => !t.kip);
    assert.equal(trap.tho, 'du', 'Không đốt thì vẫn đủ thọ');
    assert.ok(bad, 'Có nấc đốt xong không kịp');
    assert.ok(row(trap, 'nam').ly.includes('Đừng thiêu đốt ' + bad.nam + ' năm thọ'));
    assert.equal(task(trap, 'thieu_dot'), undefined, 'Không gợi ý nấc đó');
    const tier = await page.evaluate(nam => 1 + globalThis.game.chuanBiDotPha({dan:[], thieuDot:0}).thieuDot.findIndex(t => t.nam === nam), bad.nam);
    const burnt = await attempt(page, {thieuDot:tier});
    assert.deepEqual([burnt.refused, burnt.after.end, burnt.seen], [false, 'het_tho', null], 'Game cho đốt rồi hết thọ, chưa kịp tung kết quả');

    await make(page, {realm:4, slot, left:400, rng:3, difficulty:'easy'});
    const safe = await read(page);
    assert.ok(safe.thieuDot.length && safe.thieuDot.every(t => t.kip) && task(safe, 'thieu_dot'), 'Còn nhiều thọ thì nấc nào cũng kịp');
    assert.ok((await attempt(page, {thieuDot:safe.thieuDot.length})).seen, 'Đốt nấc cao nhất vẫn có kết quả');
  });

  run('Lời khuyên làm theo được: chỗ khác, bộ khác, nơi có người hộ pháp, đan trong túi', async page => {
    const {all, calm} = await page.evaluate(() => __LAB.places()), r = random(5);
    // Chỗ được gợi ý phải ngồi được, và theo con số của game thì không kém chỗ đang đứng.
    let places = 0;
    for (const realm of [1, 2, 3, 4]) for (let i = 0; i < 2; i++) {
      const c = {...ready, realm, slot:r.pick(calm)}, near = `run.daKhamPha = ${JSON.stringify(all.filter((_, k) => k % 3 === i % 3))};`;
      await make(page, {...c, after:near});
      const now = await game(page), {choTot} = await page.evaluate(() => __HTT_DOTPHA(true));
      for (const {slot} of choTot) {
        await make(page, {...c, slot, after:near}); places++;
        const there = await game(page);
        assert.equal(there.chan, '');
        assert.ok(there.tiLe > now.tiLe + 1e-9 || there.tiLe > now.tiLe - 1e-9 && there.quay < now.quay, `${slot} phải hơn ${c.slot}: ${JSON.stringify([now, there])}`);
      }
    }
    assert.ok(places > 5, 'Có đủ chỗ để thử: ' + places);

    // Gợi ý đổi bộ khi và chỉ khi con số của game tăng lên sau khi đổi. Thử bộ mang món giúp đột phá và bộ mang món không giúp.
    const seen = {true:0, false:0}, books = await page.evaluate(() => {
      const ds = [...globalThis.game.env.content.items.values()].filter(it => it.loai === 'cong_phap' && it.bi_dong && it.canh_gioi <= 2);
      return [...ds.filter(it => it.bi_dong.dot_pha).slice(0, 4), ...ds.filter(it => !it.bi_dong.dot_pha).slice(0, 4)].map(it => it.id);
    });
    for (const id of books) {
      const second = `const K = mod('character/kinh_mach'), km = nv.kinhMach, content = game.env.content; nv.tuiDo = {[${JSON.stringify(id)}]:1}; km.daLinhNgo = Object.keys(nv.tuiDo); km.trangThai.fill('thong'); km.mau.fill('vo_sac');
        const piece = K.validPlacements(nv, content, ${JSON.stringify(id)}, [0, 1, 2, 3]).find(p => { km.manh = [p]; return K.tinhKinhMach(nv, content).manh.every(m => m.thong); });
        km.manh = []; km.loadouts = [{pieces:[], used:true}, {pieces:piece ? [piece] : [], used:true}]; km.activeLoadout = 0;`;
      await make(page, {realm:2, slot:calm[0], after:second});
      const tip = /Bộ 2/.test(task(await read(page), 'bo')?.viec || ''), now = await game(page);
      await page.evaluate(() => globalThis.game.switchLoadout(1));
      assert.equal(tip, (await game(page)).tiLe > now.tiLe + .005, id); seen[tip]++;
    }
    assert.ok(seen.true && seen.false, 'Có cả món giúp và món không giúp: ' + JSON.stringify(seen));

    // Tới nơi đúng lúc thì game thấy đúng người đó hộ pháp.
    const friends = `for (const n of Object.values(run.npc)) if (n.song) { Object.assign(n, {danhPhan:'bang_huu', haoCam:80, canhGioi:nv.canhGioi, tieuCanhGioi:3, chuaGap:false}); n.namSinh = run.nam + 200 - mod('character/npc_items').npcLifespan(n); }`;
    let guards = 0;
    for (const realm of [2, 3, 4]) {
      const c = {...ready, realm, rng:1};
      await make(page, {...c, after:friends});
      const tip = task(await read(page), 'ho_phap'); if (!tip) continue;
      const years = await page.evaluate(id => globalThis.game.travelYears(id), tip.nut.slot);
      await make(page, {...c, slot:tip.nut.slot, after:friends + ` run.nam += ${years}; nv.tuoi += ${years};`});
      const d = await read(page), x = await attempt(page);
      assert.deepEqual([row(d, 'ho_phap').co, 'Xung kích ở chỗ ' + x.seen.guard], ['co_the', tip.viec]); guards++;
    }
    assert.ok(guards, 'Có gợi ý nơi có người hộ pháp để thử');

    // Đan báo dùng được thì game nhận và có tác dụng đúng như lời ghi, đan báo không dùng được thì game từ chối.
    const pills = await page.evaluate(() => [...globalThis.game.env.content.items.values()].filter(it => it.dot_pha).map(it => it.id));
    let useless = 0;
    for (const realm of [1, 2, 3, 4]) {
      const c = {...ready, realm, slot:calm[0], stats:{...ready.stats, tam_ma:20}, bag:pills};
      await make(page, c);
      const {dan} = await read(page), none = await game(page);
      assert.ok(dan.dung.length, names[realm] + ': có đan dùng được');
      for (const p of dan.dung) {
        const one = await game(page, {dan:[p.id]});
        if (/giúp/.test(p.viec)) assert.ok(one.tiLe > none.tiLe, p.id);
        if (/ép tâm ma/.test(p.viec) && none.tamMa) assert.ok(one.tamMa < none.tamMa, p.id);
      }
      for (const p of dan.khong) { assert.deepEqual(await game(page, {dan:[p.id]}), none, p.id + ': ' + p.ly); useless++; }
    }
    assert.ok(useless, 'Có cả đan không dùng được');
  });

  run('Bình cảnh: nói đúng đang mang chướng nào, tự phá thì được ngộ, qua ải cách khác thì mất lượt', async page => {
    const {calm:[slot]} = await page.evaluate(() => __LAB.places());
    const reach = "game.act(e => mod('character/character').addTuVi(e, 1));", lost = {stuck:false, obstacle:'', insight:'', insights:0};   // tu vi chạm ải thì game mới đặt chướng
    const part = x => ({stuck:x.stuck, obstacle:x.obstacle, insight:x.insight, insights:x.insights});
    const called = await page.evaluate(() => Object.fromEntries([...globalThis.game.env.content.obstacles].map(([id, o]) => [id.replace('chuong.', ''), o.ten])));
    for (const [realm, stage, pill] of [[1, 3, 'item.xung_quan_dan'], [2, 2, 'item.pha_chuong_dan'], [3, 2, 'item.toai_bich_dan'], [4, 2, 'item.thong_huyen_dan']]) {
      const c = {realm, stage, slot}, at = 'Ải ở cảnh giới ' + realm, effect = (e, times = 1) => reach + `game.act(e => mod('kernel/effects').applyEffects(${JSON.stringify(Array(times).fill(e))}, e));`;
      const start = await make(page, {...c, after:`nv.tuiDo = {'${pill}':9};` + reach}), name = called[start.obstacle];
      assert.ok(start.stuck && name, at + ': đang kẹt và mang chướng');
      assert.ok(task(await read(page), 'binh_canh').ly.startsWith(`Đang mang ${name}: tự phá thì được chọn một ngộ, qua ải bằng đan thì mất lượt ngộ đó.`), at);
      const pills = await page.evaluate(pill => { let x; do x = __LAB.use(pill); while (x.stuck && x.bag[pill]); return x; }, pill);
      assert.deepEqual([part(pills), pills.year], [lost, start.year], at + ': dùng đan ngay trong túi thì qua ải mà không có ngộ');
      assert.deepEqual(part(await make(page, {...c, after:effect({break_obstacle:start.obstacle})})), {...lost, obstacle:start.obstacle, insight:start.obstacle}, at + ': tự phá thì qua ải và chờ chọn ngộ');
      assert.deepEqual(part(await make(page, {...c, after:effect({co_duyen_binh_canh:1}, 9)})), lost, at + ': cơ duyên');
      assert.deepEqual(part(await make(page, {...c, after:reach + "game.act(e => mod('character/character').addTuVi(e, 1e9));"})), lost, at + ': bế quan tiếp');
    }
    // Lên cảnh giới mới khi còn mang chướng.
    let rng = 0, x;
    do { await make(page, {...ready, realm:1, slot, cleared:0, rng, after:reach}); x = await attempt(page); } while (outcome(x) !== 'thành' && ++rng < 40);
    assert.ok(x.before.obstacle && outcome(x) === 'thành', 'Tìm được ca thành');
    assert.deepEqual(part(x.after), lost, 'Đột phá thành thì chướng tan, không có ngộ');
    // Ải nhỏ không có chướng.
    assert.equal((await make(page, {realm:3, stage:1, slot, after:reach})).obstacle, '');
    assert.doesNotMatch(task(await read(page), 'binh_canh').ly, /chướng/);

    // Thẻ Việc nên làm nói cùng câu đó, và cách phá nằm ở phần Mục tiêu, phía trên khung chẩn đoán.
    const name = called[(await make(page, {realm:1, slot, after:reach})).obstacle];
    await showFrame(page);
    const text = await page.locator('.htt-win .htt-root').innerText(), said = `Đang mang ${name}`, spots = [text.indexOf(said + ': tự phá'), text.indexOf('Mục tiêu: lên'), text.indexOf(said, text.indexOf('Mục tiêu: lên')), text.indexOf('Chẩn đoán Đột phá: lên'), text.lastIndexOf(said + ': tự phá')];
    assert.deepEqual(spots, [...new Set(spots)].filter(i => i >= 0).sort((a, b) => a - b));
  });

  run('Ngộ đạo, phẩm chất, đạo cơ, tâm ma: làm theo lời khuyên thì ra đúng như lời ghi', async page => {
    const {calm:[slot]} = await page.evaluate(() => __LAB.places()), use = id => page.evaluate(id => __LAB.use(id), id), sit = (nam, more) => page.evaluate(([nam, more]) => __LAB.sit(nam, more), [nam, more]);
    // Ngộ đạo chỉ tới khi bế quan ở Đại viên mãn, ngộ tính cao thì dễ hơn, không món hay cơ duyên nào cho thẳng.
    const lives = async (stage, ngo_tinh) => {
      let got = 0;
      for (let rng = 0; rng < 12; rng++) {
        await make(page, {realm:4, stage, full:stage === 3 ? 1 : .01, enlightened:false, slot, rng, stats:{ngo_tinh}});
        for (let i = 0; i < 3; i++) assert.equal((await sit(10)).stage, stage);
        if (await page.evaluate(() => !!globalThis.game.state.run.flags.ngo_dao)) got++;
      }
      return got;
    };
    const early = await lives(2, 300), plain = await lives(3, 0), bright = await lives(3, 300);
    const seen = `Bế quan ba lần, số người ngộ đạo trên 12: Hậu kỳ ${early}, Đại viên mãn ${plain}, Đại viên mãn ngộ tính cao ${bright}`;
    console.log(seen);
    assert.ok(early === 0 && plain > 0 && bright > plain, seen);
    assert.deepEqual(await page.evaluate(() => { const {items, encounters} = globalThis.game.env.content; return [...items.values(), ...encounters.values()].filter(x => /"ngo_dao"/.test(JSON.stringify({...x, id:'', hien_khi:0}))).map(x => x.id); }), []);

    // Ôn dưỡng phẩm chất: đúng số năm, lên một bậc, mỗi cảnh giới một lần, lên cảnh giới sau thì muộn. Chỉ gợi ý khi ôn dưỡng xong còn đủ thọ để xung kích.
    for (const [realm, id, years] of [[2, 'item.co_co_dan', 3], [3, 'item.uan_dan_lo', 8], [4, 'item.uan_anh_lien', 20]]) {
      const c = {...ready, realm, slot, grade:'ha', after:`nv.tuiDo = {'${id}':3};`}, start = await make(page, c), d = await read(page);
      assert.ok(task(d, 'pham').ly.includes(`(mất ${years} năm)`), task(d, 'pham').ly);
      const once = await use(id);
      assert.deepEqual([once.year - start.year, start.grade, once.grade, once.bag[id], task(await read(page), 'pham')], [years, 'ha', 'trung', 2, undefined], id);
      assert.deepEqual(await use(id), once, id + ': lần hai không có tác dụng');
      const late = await make(page, {...c, realm:realm + 1});
      assert.deepEqual(await use(id), late, id + ': lên cảnh giới sau thì không nâng được nữa');
      for (const [left, enough] of [[years + d.nam, false], [years + d.nam + 1, true]]) {
        await make(page, {...c, left});
        const tip = !!task(await read(page), 'pham');
        await use(id);
        assert.deepEqual([tip, (await read(page)).tho !== 'het'], [enough, enough], `${id}, còn ${left} năm`);
      }
    }

    // Đạo cơ chấn tổn: mỗi viên chữa đúng một vết, không mất năm nào.
    for (const [realm, id] of [[1, 'item.on_co_dan'], [2, 'item.bo_khuyet_dan'], [3, 'item.hoan_nguyen_dan'], [4, 'item.bo_thien_dan']]) {
      const start = await make(page, {...ready, realm, slot, flags:{['dot_pha_that_bai.' + (realm + 1)]:2}, after:`nv.tuiDo = {'${id}':3};`});
      assert.match(task(await read(page), 'dao_co').ly, /Đang có 2 vết, mỗi viên chữa một vết/);
      const one = await use(id), still = !!task(await read(page), 'dao_co'), two = await use(id);
      assert.deepEqual([one.scar, still, two.scar, two.year, task(await read(page), 'dao_co')], [1, true, 0, start.year, undefined], id);
    }

    // Trảm tâm ma: báo đang mở khi và chỉ khi game cho. Thắng thì tâm ma về 0, thua thì tăng thêm và bị thương nặng.
    const open = {true:0, false:0};
    for (const realm of [2, 3, 4]) for (const tam_ma of [12, 30, 60]) {
      const c = {...ready, realm, slot, stats:{...ready.stats, tam_ma}};
      await make(page, c);
      const tip = task(await read(page), 'tam_ma'); if (!tip) continue;
      const says = /Trảm tâm ma đang mở/.test(tip.ly), allowed = await page.evaluate(() => { const s = globalThis.game.slayDemonStatus(); return !!s && !s.block; });
      assert.equal(says, allowed, `cảnh giới ${realm}, tâm ma ${tam_ma}`); open[says]++;
      if (!says) continue;
      for (const how of ['thang', 'thua']) {
        await make(page, c);
        // Ca thắng: hạ khí huyết tâm ma xuống 1, vì ở đây chỉ xét luật sau trận chứ không xét có đánh nổi hay không.
        const x = await page.evaluate(how => { globalThis.game.slayHeartDemon(); if (how === 'thang') globalThis.game.state.run.tran.dich[0].khiHuyet = 1; return {fight:__LAB.fight(how), ...__LAB.brief()}; }, how);
        assert.deepEqual([x.fight, how === 'thang' ? x.demon === 0 : x.demon > tam_ma && x.wound === 3], [how, true], `cảnh giới ${realm}, tâm ma ${tam_ma}`);
      }
    }
    assert.ok(open.true && open.false, 'Có cả lúc mở và lúc chưa mở: ' + JSON.stringify(open));

    // Tà tu: bật Trấn ma niệm lúc bế quan thì ma niệm giảm, không bật thì không.
    const heavy = {...ready, realm:3, slot, path:'ta', stats:{...ready.stats, dao_tam:20, tam_ma:90}};
    for (const suppress of [true, false]) {
      await make(page, heavy);
      assert.match(task(await read(page), 'ma_niem').ly, /bật Trấn ma niệm/);
      let x; for (let i = 0; i < 4; i++) x = await sit(10, {suppress});
      assert.equal(x.demon < 90, suppress);
    }
  });

  run('Hạ tâm ma: cách nào được khuyên thì làm theo bớt đúng số đã báo, cách nào không có tác dụng thì không khuyên', async page => {
    // Chùa gần nhất và một tông môn gần đó, tính bằng hàm của game. Nơi nào game coi là chùa thì trong đó cũng phải có Cổ tự hoặc Thiền đường để vào.
    const {slot, temple, sect, door, empty} = await page.evaluate(() => {
      const [slot] = __LAB.places().calm; globalThis.game.state.run.viTri = slot;
      const ctx = globalThis.game.readCtx(), {atTemple} = __LAB.mod('progress/heartDemon'), {travelYears} = __LAB.mod('world/travel'), near = ids => ids.sort((a, b) => travelYears(ctx, a) - travelYears(ctx, b))[0];
      const all = [...ctx.world.slots.values()].map(s => s.id).filter(id => id !== slot), temples = all.filter(id => atTemple({...ctx, run:{...ctx.run, viTri:id}})), door = id => globalThis.game.facilitiesAt(id).find(name => ['Cổ tự', 'Thiền đường'].includes(name));
      const temple = near(temples), sect = near(all.filter(id => ctx.world.info(id).diaDanh?.loai === 'tong_mon'));
      return {slot, temple, sect, door:door(temple) + ' ' + ctx.world.info(temple).ten, empty:temples.filter(id => !door(id))};
    });
    assert.deepEqual(empty, []);

    // Một nhân vật có tâm ma, trong đó karma điểm là do nghiệp. Đã khám phá chùa và tông môn; sư phụ hơn một cảnh giới, còn sống.
    const hero = (realm, demon, karma, at = slot, bag = []) => ({...ready, realm, slot:at, bag, stones:20000, stats:{...ready.stats, tam_ma:demon}, after:`nv.karmaDemon = ${karma}; run.daKhamPha = ${JSON.stringify([slot, temple, sect])}; run.flags.mon_phai = '${sect}';
      const id = Object.keys(run.npc).find(id => run.npc[id].song); Object.assign(run.npc[id], {danhPhan:'su_phu', theLuc:game.readCtx().world.info('${sect}').diaDanh.id, haoCam:60, canhGioi:nv.canhGioi + 1, tieuCanhGioi:2});`});
    const pill = 'item.tinh_phach_dan', effect = list => page.evaluate(list => { globalThis.game.act(e => __LAB.mod('kernel/effects').applyEffects(list, e)); return __LAB.brief(); }, list);
    const choice = text => page.evaluate(text => [...globalThis.game.env.content.encounters.get('ev.co_tu_thien_duong').choices].find(c => c.text.startsWith(text)).effects, text);
    const calm = await choice('Cúng dường, tĩnh tâm'), penance = await choice('Khổ tu sám hối');
    const master = () => page.evaluate(() => { const npc = () => globalThis.game.state.run.npc, id = Object.keys(npc()).find(id => npc()[id].danhPhan === 'su_phu'); globalThis.game.act(e => __LAB.mod('kernel/effects').applyEffects([{ap_che_tam_ma:id}], e)); return {...__LAB.brief(), liking:npc()[id].haoCam}; });
    const ways = {
      'đan':[/túi có Tĩnh Phách Đan, dùng ngay trong túi()/, slot, async () => page.evaluate(id => { try { return __LAB.use(id); } catch { return __LAB.brief(); } }, pill)],
      'tĩnh tâm':[/tĩnh tâm một năm thì bớt (\d+)/, temple, () => effect(calm)],
      'sám hối':[/Khổ tu sám hối 3 năm thì bớt (\d+)/, temple, () => effect(penance)],
      'sư phụ':[/xin áp chế tâm ma thì bớt (\d+)/, sect, master],
    }, told = {}, useless = {};
    for (const realm of [3, 4]) for (const [demon, karma] of [[31, 0], [30, 12], [12, 12], [60, 40], [18, 15]]) for (const bag of [[], [pill]]) {
      await make(page, hero(realm, demon, karma, slot, bag));
      const {ly, nut} = task(await read(page), 'tam_ma'), at = `cảnh giới ${realm}, tâm ma ${demon}, nghiệp ${karma}, ${bag.length ? 'có' : 'không có'} đan: ${ly}`;
      assert.equal(/là do nghiệp/.test(ly), karma > 0, at);
      assert.deepEqual([nut, karma === 0 || ly.includes(door)], [{kieu:'di', slot:karma ? temple : sect}, true], at);
      for (const [way, [says, place, act]] of Object.entries(ways)) {
        if (way === 'đan' && !bag.length) continue;
        const start = await make(page, hero(realm, demon, karma, place, bag)), end = await act(), drop = start.demon - end.demon, promise = ly.match(says);
        if (promise) { told[way] = (told[way] || 0) + 1; assert.ok(promise[1] ? drop === +promise[1] : drop > 0, `${way} bớt ${drop}, ${at}`); }
        if (drop <= 0) { useless[way] = (useless[way] || 0) + 1; assert.equal(promise, null, `${way} không có tác dụng mà vẫn khuyên, ${at}`); }
        if (way === 'sư phụ' && karma) assert.deepEqual([drop, end.liking], [0, 55], 'Có nghiệp thì sư phụ từ chối và trừ hảo cảm');
      }
    }
    assert.deepEqual([Object.keys(told).length, Object.keys(useless).sort()], [4, ['sám hối', 'sư phụ', 'tĩnh tâm', 'đan'].sort()], JSON.stringify({told, useless}));

    // Sư phụ chỉ giúp một lần ở mỗi cảnh giới, chùa mười năm một lần: dùng rồi thì thôi khuyên.
    await make(page, hero(3, 40, 0, sect)); await master();
    assert.doesNotMatch(task(await read(page), 'tam_ma').ly, /áp chế/);
    await make(page, hero(3, 60, 40, temple)); await effect(calm);
    const after = task(await read(page), 'tam_ma').ly;
    assert.match(after, /Khổ tu sám hối .*đang ở đây/); assert.doesNotMatch(after, /tĩnh tâm/);

    // Màn Bế quan của game không cho chọn đan giảm tâm ma và không có khổ tu sám hối, nên lời khuyên không chỉ tới đó.
    await make(page, hero(3, 30, 12, slot, [pill]));
    const screen = await page.evaluate(() => { globalThis.game.beQuan(); return new Promise(done => setTimeout(() => done(document.body.innerText), 600)); });
    assert.match(screen, /Nhập định/); assert.doesNotMatch(screen, /Tĩnh Phách Đan|sám hối/i);
  });

  run('Bấm bằng nút thật của game: kết quả khớp chẩn đoán và giống hệt khi thử bằng lệnh', async page => {
    const {calm:[slot]} = await page.evaluate(() => __LAB.places()), bag = ['item.truc_co_dan'];
    const press = name => page.getByRole('button', {name}).first().click();
    for (const [name, c, dan, want, how] of [
      ['Trúc Cơ thành, có dùng đan', {...ready, realm:1, slot, bag}, bag, 'thành', 'thang'],
      ['Trúc Cơ hỏng, không dùng đan', {...ready, realm:1, slot, stats:{dao_tam:10}}, [], 'hỏng', 'thang'],
      ['Nguyên Anh, bỏ chạy khỏi tâm ma', {...ready, realm:3, slot}, [], 'hỏng', 'chay'],
    ]) {
      let rng = 0, x;
      do { await make(page, {...c, rng}); x = await attempt(page, {dan}, how); } while ((outcome(x) === 'thành' ? 'thành' : 'hỏng') !== want && ++rng < 40);
      assert.ok(rng < 40, name + ': tìm được ca để bấm');

      await make(page, {...c, rng});
      const d = await read(page), box = page.getByRole('dialog', {name:/^Xung kích/});
      await page.evaluate(() => __LAB.begin());
      await press(/^Đột phá/);
      await box.waitFor();
      const pillSection = box.getByRole('button', {name:/^Đan phụ trợ/});
      if (dan.length && await pillSection.isVisible() && await pillSection.getAttribute('aria-expanded') === 'false') {
        await pillSection.click();
      }
      for (const p of dan) await box.getByText(d.dan.dung.find(o => o.id === p).ten).click();
      await box.getByRole('button', {name:/^Xung kích \(/}).click();
      if (await page.evaluate(() => __LAB.pressed())) for (const b of ['Bỏ chạy', /^Huyết độn/, 'Đốt thọ nguyên', 'Tiếp tục']) await press(b);
      await page.waitForFunction(() => __LAB.report().seen);
      const byHand = await page.evaluate(() => __LAB.report()), {end, price, ...byCommand} = x;
      assert.deepEqual(byHand, byCommand, name + (end ? ' (' + end + ')' : ''));
      assert.deepEqual(compare({c, how, chosen:dan, d, x:byHand}).off, [], name);
      await box.waitFor({state:'hidden'});
      const dismiss = page.getByRole('button', {name:'Tiếp tục', exact:true}).first();
      if (await dismiss.isVisible()) await dismiss.click();
    }
  }, {timeout:240000});

  for (const [device, options] of [['máy tính 1280×900', {}], ['điện thoại 390×844', phone(390, 844)], ['điện thoại 320×568', phone(320, 568)]])
    run('Khung chẩn đoán đọc được, đúng thứ tự, không đưa tỉ lệ: ' + device, async page => {
      const {calm:[slot]} = await page.evaluate(() => __LAB.places());
      for (const [ketLuan, c, title] of [
        ['thieu', {realm:4, stage:1, enlightened:false, slot, wound:2, stats:{tam_ma:45}}, 'Chưa xung kích được'],
        ['som', {realm:1, stage:2, slot, wound:3, toxin:4.2, bag:['item.truc_co_dan', 'item.thanh_tam_dan', 'item.ket_kim_dan'], guard:'di_cung'}, 'Xung kích được nhưng còn sớm'],
        ['du', {...ready, realm:3, slot, left:12, stones:90000, flags:{'dot_pha_that_bai.4':1}, bag:['item.duong_anh_dan', 'item.tran_hon_dan']}, 'Đủ điều kiện xung kích'],
      ]) {
        await make(page, c);
        await showFrame(page);
        await openAll(page);
        await frame(page).getByRole('button', {name:'Tìm chỗ quanh đây'}).first().click();
        await settle(page);
        const text = await frame(page).innerText(), d = await read(page), at = ketLuan + ' trên ' + device;
        if (c.toxin) assert.equal(d.hoTro.find(h => h.ma === 'hoa_doc')?.nang, 1, at + ' hỏa độc 4,2 còn 3,9');
        assert.equal(await frame(page).getAttribute('data-ket-luan'), ketLuan, at);
        assert.equal(d.ketLuan, ketLuan, at);
        assert.ok(text.includes(title), at);
        const body = text.slice(text.indexOf('①')).toLowerCase();   // bỏ dòng tóm tắt ở đầu khung
        const order = ['① điều kiện bắt buộc', 'cần làm trước', 'nên làm trước', 'chuẩn bị thêm', '② yếu tố hỗ trợ', '③ chỉ phát sinh sau khi bấm'].map(t => body.indexOf(t)).filter(i => i >= 0);
        assert.deepEqual(order, [...order].sort((a, b) => a - b), at + ': đúng thứ tự');
        assert.ok(order.length >= 5, at + ': đủ phần');
        const drawn = key => frame(page).locator(`[data-${key}]`).evaluateAll((els, key) => els.map(e => e.dataset[key]), key);
        assert.deepEqual((await drawn('ma')).filter(ma => !['giup', 'dan'].includes(ma)), [...d.batBuoc, ...d.hoTro.filter(x => !x.giup), ...d.sau].map(x => x.ma), at + ': đủ dòng, đúng thứ tự');
        assert.deepEqual((await drawn('viec')).sort(), d.chuanBi.map(x => x.ma).sort(), at + ': đủ việc');
        // Cả trang Lộ trình và đoạn Chép tình trạng không được nói tỉ lệ đột phá hay hứa thành bại.
        const page2 = await page.locator('.htt-win .htt-root').innerText(), copy = (await page.evaluate(() => __HTT_TINHTRANG(true))).split('\n').filter(l => /^(Đột phá lên|  Điều kiện bắt buộc|  Yếu tố hỗ trợ|  Chỉ phát sinh sau khi bấm)/.test(l)).join('\n');
        assert.ok(copy.includes(title), at + ': Chép tình trạng nói cùng kết luận');
        assert.doesNotMatch(text + copy, /%|chắc chắn thành|chắc thành|chắc bại|tỉ lệ thành/i, at);
        assert.doesNotMatch(page2, /tỉ lệ (thành|đột phá)|Dự đoán đột phá/i, at);
        assert.deepEqual([await overflow(page), await faint(page), options.isMobile ? await tiny(page) : []], [[], [], []], at);
      }
    }, {options});

  run('Mở chẩn đoán, xem hết rồi đóng: nhân vật, túi, tài nguyên và save không đổi', async page => {
    const snapshot = () => page.evaluate(() => JSON.parse(JSON.stringify({run:globalThis.game.state.run, meta:globalThis.game.state.meta,
      save:Object.fromEntries(Object.keys(localStorage).filter(k => /^tu-tien:(run|meta)/.test(k)).map(k => [k, localStorage.getItem(k)]))})));
    const {calm, blocked} = await page.evaluate(() => __LAB.places()), [slot] = calm;
    // Thử cả chỗ có thể bị quấy, vì ở đó chẩn đoán hỏi game về biến cố.
    let noisy;
    for (const id of calm) { await make(page, {...ready, realm:1, slot:id}); if (row(await read(page), 'bien_co').co === 'co_the') { noisy = id; break; } }
    assert.ok(noisy, 'Có chỗ có thể bị quấy để thử');
    for (const [name, c] of [
      ['đủ điều kiện, có đan, có thể bị quấy', {...ready, realm:1, slot:noisy, bag:['item.truc_co_dan', 'item.thanh_tam_dan']}],
      ['thiếu điều kiện, bị thương', {realm:4, stage:1, enlightened:false, slot:blocked[4], wound:2}],
      ['có tâm ma, có người hộ pháp', {realm:3, slot, stats:{tam_ma:30}, guard:'di_cung', until:9, bag:['item.tran_hon_dan']}],
    ]) {
      await make(page, c);
      await page.evaluate(() => globalThis.game.saveNow(globalThis.game.state.run));
      await sleep(800);
      const start = await snapshot(), said = await read(page);
      assert.ok(start.save['tu-tien:run'] && start.run.nhanVat.tuiDo, 'Bản chụp có save và túi đồ');

      const checkPanel = async phase => {
        const now = await snapshot();
        const events = ({run:{active, flags, history, rng, rngKeys}}) => ({active, flags, history, rng, rngKeys});
        assert.deepEqual(changes(events(start), events(now)), [], name + ': sự kiện và trạng thái ngẫu nhiên ' + phase);
        assert.deepEqual(changes(start, now), [], name + ': toàn bộ bản chụp ' + phase);
      };
      assert.ok(Number.isFinite(start.run.rng) && start.run.rngKeys && start.run.flags, 'Có dữ liệu ngẫu nhiên và cờ sự kiện');
      await showFrame(page);
      await openAll(page);
      await checkPanel('khi mở bảng V8');
      assert.equal(await page.getByRole('dialog', {name:/^Xung kích/}).count(), 0, 'V8 không mở hộp Xung kích');
      const search = frame(page).getByRole('button', {name:'Tìm chỗ quanh đây'});
      for (let i = 0; i < await search.count(); i++) await search.nth(i).click();
      await page.evaluate(() => { __HTT_DOTPHA(true); __HTT_TINHTRANG(true); });
      await settle(page);
      // Nút sang trang khác của mod chỉ được mở trang. Đổi mục tiêu của bộ đang dùng là Tự xếp sẽ xếp lại cả bộ đánh.
      const goals = () => page.evaluate(key => { const c = JSON.parse(localStorage.getItem(key)); return [c.kmMuc, c.kmBoHuong]; }, cfgKey), goal = await goals();
      for (const name of ['Mở Kinh mạch', 'Tìm']) {
        const button = frame(page).getByRole('button', {name, exact:true});
        if (await button.count()) { await button.first().click(); await settle(page); await showFrame(page); await openAll(page); }
      }
      assert.deepEqual(await goals(), goal, name + ': mục tiêu của các bộ kinh mạch giữ nguyên');
      await frame(page).locator('> .htt-khung-dau').click();
      await page.locator('.htt-win').getByRole('button', {name:/Đóng/}).first().click();
      await page.locator('.htt-win').waitFor({state:'hidden'});
      await sleep(2500);
      await checkPanel('sau khi đóng bảng V8');

      // Đối chứng riêng với hộp gốc. Mở rồi bấm Thôi có thể ghi bộ đếm hoặc trạng thái ngẫu nhiên của sự kiện.
      if (said.ketLuan === 'thieu') continue;
      await page.getByRole('button', {name:/^Đột phá/}).first().click();
      await page.getByRole('dialog', {name:/^Xung kích/}).getByRole('button', {name:'Thôi', exact:true}).click();
      await sleep(300);
      const end = await snapshot();
      assert.deepEqual([changes(start.run.nhanVat, end.run.nhanVat), end.run.nam, end.run.viTri], [[], start.run.nam, start.run.viTri], name + ': mở màn của game rồi Thôi');
      assert.deepEqual(await read(page), said, name + ': lời chẩn đoán vẫn như cũ');
    }
  // Tắt các tính năng tự ghi vào save trước khi V8 khởi động.
  }, {timeout:240000, cfg:{khoaBo:false, khoaBuild:false, kmTuDong:false, kmBuildTuDong:false}});
});

const rows = [], tight = [], few = Math.ceil(each / 4);
// Sinh n nhân vật, đọc chẩn đoán rồi xung kích thật từng người, cất vào into. Không lượt nào được có chỗ chẩn đoán nói sai.
async function sweep(page, seed, n, next, into) {
  const {calm, all} = await page.evaluate(() => __LAB.places()), r = random(seed), slots = [...Array(120)].map((_, i) => r.pick(i % 4 ? calm : all)), off = [];
  for (let i = 0; i < n; i++) {
    const x = await page.evaluate(diagnoseThenAttempt, next(r, slots, i)), k = compare(x);
    into.push(x);
    if (k.off.length) off.push({off:k.off, c:x.c, how:x.how, chosen:x.chosen});
  }
  assert.deepEqual(off, []);
}
describe('V8 Chẩn đoán Đột phá: nhân vật ngẫu nhiên, đọc chẩn đoán rồi xung kích thật', {concurrency:jobs}, () => {
  for (const world of worlds) run(`Thế giới ${world}: ${each} lượt không có chỗ nào chẩn đoán nói sai`, page => sweep(page, world * 1000, each, randomCase, rows), {world, timeout:60000 + each * 1500});
  for (const world of worlds) run(`Thế giới ${world}: ${few} người sắp cạn thọ, câu nào nói về thọ cũng đúng`, async page => {
    const years = await page.evaluate(() => [1, 2, 3, 4, 5].map(i => __LAB.mod('kernel/realms').canhGioi(i).namXungKich));
    await sweep(page, world * 1000 + 1, few, (r, slots, i) => shortLife(r, slots, 'tho' + i, years), tight);
  }, {world, timeout:60000 + few * 1500});
});

const print = lines => console.log(lines.map((l, i) => '| ' + l.join(' | ') + ' |' + (i ? '' : '\n|' + l.map(() => '---|').join(''))).join('\n'));
test('Bảng thọ nguyên: báo không sống tới lúc có kết quả thì đúng vậy, không nhắc gì thì không ai hết thọ', t => {
  if (tight.length < worlds.length * few) return t.skip('các lượt sắp cạn thọ chưa chạy đủ');
  const table = lifeClaims(tight), [none, slow, flee, quiet] = table;
  print([['Khung nói gì về thọ', 'Số lượt', 'Hết thọ trước khi có kết quả', 'Hết thọ lúc hồi phục', 'Không hết thọ'], ...table]);
  assert.ok(none[1] && none[2] === none[1] && quiet[1] && quiet[4] === quiet[1], 'Hai câu nói chắc');
  for (const [name, , before, during, alive] of [slow, flee]) assert.ok(before + during && alive, name + ': câu nói có thể thì phải có cả ca hết thọ và ca không');
});

test('Bảng đối chiếu: câu nào chẩn đoán nói chắc thì đều đúng, cửa nào cũng có ca bị từ chối, ca thành và ca hỏng', t => {
  if (rows.length < worlds.length * each) return t.skip('các lượt ngẫu nhiên chưa chạy đủ');
  const {sure, maybe, screen} = claims(rows);
  print([['Chẩn đoán nói trước khi bấm', 'Số lượt', 'Đúng sau khi bấm'], ...sure]);
  print([['Chẩn đoán nói có thể', 'Số lượt', 'Đã xảy ra'], ...maybe]);
  console.log(`Con số trên màn Xung kích lúc bấm lệch từ 5 điểm phần trăm so với con số game dùng lúc tung: ${screen.off}/${screen.rolled} lượt. ${screen.none} lượt khác thua hoặc bỏ chạy tâm ma nên game không tung.`);
  for (const [name, all, right] of sure) assert.ok(all > 0 && right === all, `${name}: ${right}/${all}`);

  const kinds = ['bị từ chối', 'thành', 'hỏng nhẹ', 'tụt bậc', 'tán tu vi', 'tẩu hỏa', 'chết', 'hết thọ'];
  const table = names.map((name, realm) => { const ds = rows.filter(x => x.d.len === realm + 1); return [name, ds.length, ...kinds.map(k => ds.filter(x => outcome(x.x) === k).length)]; });
  print([['Cửa', 'Số lượt', ...kinds], ...table]);
  for (const [name, , refused, success, ...failed] of table) assert.ok(refused && success && failed.some(Boolean), name);
});
