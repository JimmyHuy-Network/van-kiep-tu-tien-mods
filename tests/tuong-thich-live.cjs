// node --test tests/tuong-thich-live.cjs   (TT_ZIP_<id>=... để thử một ZIP khác của mod đó)
// Các mod đang phát hành chạy chung trên game web thật: tải lại, xuất/nhập save, bật/tắt, Checkpoint, luân hồi gốc và roll của V8.
// Hồ sơ mới, save dùng một lần. Không đọc save của người chơi.
const assert = require('node:assert/strict');
const {after, before, test} = require('node:test');
const {openV8Panel} = require('./v8-support.cjs');
const {BOSS, CHI_SO, HE, KHO, LUU, MA_TU, THU_HOACH, V8, batTat, caiNhieuMod, field, inLife, ready} = require('./tuong-thich-fixture.cjs');

const nam5 = [V8, KHO, LUU, HE, CHI_SO], dan = 'item.kho_di_bao_bat_diet', chiSo = ['than_thuc', 'ngo_tinh', 'khi_van', 'than_phap', 'can_cot'];
const kiepTruoc = {than_thuc:41, ngo_tinh:59, khi_van:20, than_phap:92, can_cot:37, dao_tam:76.25};
const nut = (page, name) => page.getByRole('button', {name, exact:true});

// Toàn bộ thứ người chơi có: kiếp, dữ liệu xuyên kiếp, chỉ số hiệu lực, lựa chọn của các mod và số bản lưu.
const chup = page => page.evaluate(async stats => {
  const mod = {};
  for (const k of Object.keys(localStorage)) if (/^mod:/.test(k) && !/:(noti|open|loi|dem|vt)\b/.test(k)) try { mod[k] = JSON.parse(localStorage.getItem(k)); } catch { mod[k] = localStorage.getItem(k); }
  // kmMoc là sổ "đã tính tới đâu" của Tự xếp và Tự lập build, đổi theo lúc mod chạy ngầm chứ không phải lựa chọn của người chơi.
  for (const v of Object.values(mod)) delete v?.kmMoc;
  const c = game.readCtx(), eff = Object.fromEntries(stats.map(s => [s, tuTien.core['character/stats'].effectiveStat(c.run.nhanVat, s, c.content)]));
  const luu = await window.__TLS_DO?.();
  return JSON.parse(JSON.stringify({run:game.state.run, meta:game.state.meta, eff, mod, luu:luu && {so:luu.ds.length, cp:luu.cp?.id}}));
}, chiSo);
const cat = (o, ...khoa) => { const x = structuredClone(o); for (const k of khoa) { const p = k.split('/'), cuoi = p.pop(); delete p.reduce((a, b) => a?.[b] ?? {}, x)[cuoi]; } return x; };
const luuLai = async page => { await page.evaluate(() => game.saveNow(game.state.run)); await page.waitForTimeout(400); };
const taiLai = async (page, ids = nam5) => { await page.reload({waitUntil:'domcontentloaded'}); await ready(page, ids); await inLife(page); await page.waitForTimeout(2500); };
const nhap = (page, tep) => page.evaluate(async s => (await game.importSave(s)) || null, tep);
const xuat = page => page.evaluate(() => game.exportSave());

async function dongHet(page) {
  for (let i = 0; i < 5; i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(100); }
  const cuaSo = page.locator('.htt-win:visible').first();
  for (let i = 0; i < 3 && await cuaSo.isVisible(); i++) { await page.keyboard.press('f'); await page.waitForTimeout(300); }
}
async function moBang(page, id) {
  await dongHet(page);
  const the = page.getByText(field(id, 'name') + field(id, 'version'), {exact:true}).first();
  for (let i = 0; i < 3 && !await the.isVisible(); i++) {
    await page.keyboard.press('o');
    const mods = page.getByRole('button', {name:/Mods/}).first();
    await mods.waitFor({timeout:4000}).catch(() => {});
    if (await mods.isVisible()) { await mods.click(); await the.waitFor({timeout:4000}).catch(() => {}); }
  }
  await the.click();
  await page.getByRole('button', {name:'Mở ' + field(id, 'name')}).first().click();
}
const chet = async (page, stats = {}) => {
  await page.evaluate(stats => game.dev(ctx => {
    Object.assign(ctx.run.nhanVat.chiSo, stats);
    ctx.run.ketThuc = {lyDo:'het_tho', nam:ctx.run.nam}; ctx.run.active = undefined; ctx.run.tran = undefined;
  }), stats);
  await page.waitForFunction(() => !!game.state.run?.ketThuc);
};
async function moBen(page) {
  const ben = page.getByRole('dialog', {name:'Bến Vong Xuyên', exact:true});
  const cuoiKiep = nut(page, 'Luân hồi').filter({visible:true}).first(), vaoBen = page.locator('button.mo-dau-nut-ben');
  await cuoiKiep.or(vaoBen).first().waitFor();
  if (!await vaoBen.isVisible()) await cuoiKiep.click();
  await vaoBen.waitFor({state:'attached'});
  if (!await vaoBen.isEnabled()) await page.locator('.mo-dau-chan button', {hasText:'Bỏ qua'}).dispatchEvent('click');
  await vaoBen.click(); await ben.waitFor();
  return ben;
}
async function luanHoi(page, kiep) {
  await page.getByRole('dialog', {name:'Bến Vong Xuyên', exact:true}).getByRole('button', {name:'Rời bến', exact:true}).click();
  await page.locator('button.mo-dau-nut').filter({hasText:'Luân hồi'}).first().click();
  await page.waitForFunction(k => game.state.run?.kiep === k && !game.state.run.ketThuc, kiep, {timeout:40000});
  await page.locator('.mo-dau.chuyen').waitFor({state:'hidden', timeout:15000}).catch(() => {});
}
async function roll(page) {
  await openV8Panel(page);
  await nut(page, 'Tu hành').first().dispatchEvent('click');
  await page.locator('button[data-k=rr]').filter({visible:true}).first().dispatchEvent('click');
  const cu = await page.evaluate(() => game.state.run.seed), chay = page.getByRole('button', {name:/Chạy roll/}).first();
  await chay.dispatchEvent('click');
  await page.waitForFunction(s => game.state.run && !game.state.run.ketThuc && game.state.run.seed !== s, cu, {timeout:90000});
  await page.waitForTimeout(2500);
}
const uong = page => page.evaluate(id => game.useItem(id), dan);
// Vào kiếp mới thì Tự xếp của V8 còn đổi đồ ngầm, máy bận thì quá 15 giây chưa xong. Ca nào so kiếp mới trước và sau khi tải lại
// thì tắt nó trước. Cờ __HTT_RESET để V8 không ghi đè cấu hình cũ lúc trang đóng.
async function tatTuXep(page) {
  await page.evaluate(k => {
    globalThis.__HTT_RESET = true;
    localStorage.setItem(k, JSON.stringify({...JSON.parse(localStorage.getItem(k)), kmTuDong:false, kmBuildTuDong:false}));
  }, 'mod:' + V8 + ':cfg');
  await taiLai(page);
}
const checkpoint = page => ({nut:nut(page, 'Checkpoint'), bang:page.getByRole('dialog', {name:'Checkpoint', exact:true})});
async function datCheckpoint(page) {
  const cp = checkpoint(page);
  await dongHet(page); await cp.nut.click();
  await cp.bang.getByRole('button', {name:'Đặt check point'}).click();
  await cp.bang.getByText(/Đã đặt check point/).waitFor(); await cp.nut.click();
}
async function veCheckpoint(page) {
  const cp = checkpoint(page);
  if (!await cp.bang.isVisible()) await cp.nut.click();
  await cp.bang.getByRole('button', {name:'Về check point'}).click();
  await page.getByText(/Mọi thứ từ lúc đó tới giờ/).waitFor();
  // Tự săn phải chờ người chơi qua nhiều nhịp, không tự bấm Hủy.
  await page.waitForTimeout(1600);
  await page.getByRole('alertdialog').getByRole('button', {name:'Về check point', exact:true}).click();
  await page.getByText(/Mọi thứ từ lúc đó tới giờ/).waitFor({state:'hidden'});
  await page.waitForTimeout(2500);
}

// Kiếp 2, Luyện Khí: có đan của Kho Dị Bảo, đã nhận quà Hộ Đạo, Ngộ tính +10 và Căn cốt −2, V8 chọn hướng Kiếm tu cho Bộ 1.
async function nhanVatThu(page) {
  await chet(page, kiepTruoc);
  const ben = await moBen(page);
  await ben.locator('[data-kdb-ben]').getByRole('combobox', {name:'Số ô mang bất diệt'}).selectOption('4');
  await luanHoi(page, 2);
  await page.evaluate(async () => {
    const nv = game.state.run.nhanVat;
    Object.assign(nv, {canhGioi:1, tieuCanhGioi:2, linhThach:777, lockedItems:['item.thiet_kiem']});
    Object.assign(nv.tuiDo, {'item.canh_kim_quyet':1, 'item.thanh_phong_kiem':1, 'item.thiet_kiem':2, 'item.hoi_nguyen_tan':3});
    const loi = await game.importSave(await game.exportSave()); if (loi) throw Error(loi);
  });
  await moBang(page, HE); await page.locator('[data-hd="claim"]').click(); await page.getByText(/Đã nhận/).first().waitFor();
  await moBang(page, CHI_SO);
  await page.locator('[data-ccs="enabled"]').check();
  await page.locator('[data-ccs="ngo_tinh"]').fill('10'); await page.locator('[data-ccs="can_cot"]').fill('-2');
  await page.locator('[data-ccs="apply"]').click();
  await dongHet(page); await openV8Panel(page);
  await nut(page, 'Bản thân').first().dispatchEvent('click'); await nut(page, 'Kinh mạch').first().dispatchEvent('click');
  const khung = page.locator('[data-khung="km_mau"] > .htt-khung-dau').first();
  if (await khung.getAttribute('aria-expanded') === 'false') await khung.dispatchEvent('click');
  await page.locator('[data-htt-chon-huong]:visible').selectOption('phai:kiem');
  await page.waitForTimeout(1500); await dongHet(page);
}

let chinh, khongMod, tatCa;
before(async () => {
  [chinh, khongMod, tatCa] = await Promise.all([caiNhieuMod(nam5, nhanVatThu), caiNhieuMod([]), caiNhieuMod([...nam5, THU_HOACH, BOSS, MA_TU])]);
}, {timeout:240000});
after(() => { for (const x of [chinh, khongMod, tatCa]) x?.dispose(); });

const ca = (name, bo, body, timeout = 180000) => test(name, {timeout}, async () => {
  const {page, close} = await bo().boot();
  try {
    await page.waitForTimeout(2500); await body(page);
    assert.deepEqual(page.errors, []); assert.deepEqual(page.canhBao, []);
  } finally { await close(); }
});

ca('Cài chung 8 mod: game nhận đủ các hàm thay, không hai mod nào thay cùng một hàm', () => tatCa, async page => {
  const seen = await page.evaluate(() => JSON.parse(localStorage.getItem('tu-tien:mods.patchSeen')));
  assert.deepEqual(Object.keys(seen).sort(), [BOSS, CHI_SO, KHO, THU_HOACH].sort());
  const ham = Object.entries(seen).flatMap(([id, v]) => { assert.equal(v.warn, undefined, id); return Object.keys(v.hashes); });
  assert.equal(new Set(ham).size, ham.length, 'hàm bị thay hai lần: ' + ham.filter((h, i) => ham.indexOf(h) !== i));
  assert.deepEqual(await page.evaluate(() => [...__TLR_DO().patch, ...__CBD_DO().patch].filter(p => !p.ok)), []);
});

ca('Ma Tu nhận nguồn Tàng Kinh Các và trần ma niệm khi bật chung', () => tatCa, async page => {
  const cap = await page.evaluate(() => {
    game.dev(({run}) => { run.nhanVat.path = 'ta'; run.nhanVat.chiSo.tam_ma = 18; });
    const {run, content} = game.readCtx();
    const km = tuTien.core['character/meridians'].computeMeridianEffects(run.nhanVat, content);
    return Math.round(tuTien.core['character/path'].controlCap(run.nhanVat, content, km));
  });
  await moBang(page, MA_TU);
  await page.getByText(/cống hiến đang có:/).first().waitFor();
  await page.getByText('trần khống chế ' + cap + ' (').first().waitFor();
  assert((await page.evaluate(() => __MTCN().phaiTa)).length > 0);
});

ca('Trường Sinh thể và Chỉnh Chỉ Số cùng bọc openCtx', () => chinh, async page => {
  await page.evaluate(id => {
    const key = 'tu-tien:mods', config = JSON.parse(localStorage.getItem(key));
    config.options ??= {};
    config.options[id] = {...config.options[id], tho_menh_truong_sinh:true};
    localStorage.setItem(key, JSON.stringify(config));
  }, KHO);
  await taiLai(page);
  const result = await page.evaluate(ids => {
    const seen = JSON.parse(localStorage.getItem('tu-tien:mods.patchSeen'));
    const hashes = ids.map(id => seen[id].hashes['core/kernel/context · openCtx']);
    const run = structuredClone(game.state.run), nv = run.nhanVat;
    nv.theChat = 'the_chat.truong_sinh';
    const core = (path, method) => {
      const [names, get] = __tuTienPatch['core/' + path];
      return get()[names.split(',').indexOf(method)];
    };
    const max = core('character/character', 'maxLifespan')(nv);
    nv.tuoi = max - 0.25;
    const session = core('kernel/context', 'openCtx')(game.env, run, structuredClone(game.state.meta));
    try {
      const stat = core('character/stats', 'effectiveStat');
      const delta = stat(nv, 'ngo_tinh', game.env.content) - stat(structuredClone(nv), 'ngo_tinh', game.env.content);
      for (const step of core('kernel/time', 'passSpan')(session.ctx, 0.5)) { /* chạy hết bước thời gian */ }
      return {hashes, delta, aged:nv.tuoi >= max, ended:!!run.ketThuc};
    } finally { session.close(); }
  }, [KHO, CHI_SO]);
  assert.deepEqual(result, {hashes:['144ffb4d','144ffb4d'], delta:10, aged:true, ended:false});
});

ca('Tỉ lệ rơi Dị Bảo cố định không bị Thu Hoạch ×10 nhân thêm', () => tatCa, async page => {
  await page.evaluate(id => localStorage.setItem('mod:' + id + ':cfg', JSON.stringify({bat:true, roi:10, ch:1, lt:1, tv:1})), THU_HOACH);
  await taiLai(page, tatCa.ids);
  assert.equal(await page.evaluate(() => __CBD_DO().ti_le_co_dinh), 0.3, 'mặc định của Boss & Rơi Dị Bảo');
  const roi = await page.evaluate(() => {
    const {applyEffects} = tuTien.core['kernel/effects']; let hoi = [];
    const ctx = game.readCtx(), goc = ctx.rngFor.bind(ctx);
    ctx.rngFor = key => { const r = goc(key); return /roi_di_bao/.test(key) ? new Proxy(r, {get:(h, p) => p === 'chance' ? x => { hoi.push(x); return false; } : typeof h[p] === 'function' ? h[p].bind(h) : h[p]}) : r; };
    applyEffects([{roi_di_bao:0.02}], ctx); return hoi;
  });
  assert.deepEqual(roi, [0.3]);
});

ca('Tải lại trang, xuất rồi nhập: đồ, chỉ số, lựa chọn và trạng thái mod giữ nguyên', () => chinh, async page => {
  const dau = await chup(page);
  assert.equal(dau.run.nhanVat.tuiDo[dan], 1); assert.equal(dau.run.modData[HE].stage, 2);
  assert.equal(dau.eff.ngo_tinh, dau.run.nhanVat.chiSo.ngo_tinh + 10);
  assert.equal(dau.mod['mod:' + V8 + ':cfg'].kmMauBo['0'], 'phai:kiem');
  await luuLai(page); await taiLai(page);
  assert.deepEqual(await chup(page), dau);
  assert.equal(await nhap(page, await xuat(page)), null); await page.waitForTimeout(2500);
  assert.deepEqual(await chup(page), dau);
});

for (const id of nam5.filter(x => x !== KHO)) ca('Tắt ' + field(id, 'name') + ', chơi tiếp rồi bật lại: không mất gì', () => chinh, async page => {
  const dau = await chup(page); await luuLai(page);
  await batTat(page, {[id]:false}, nam5.filter(x => x !== id)); await page.waitForTimeout(2000);
  const tat = await chup(page);
  assert.deepEqual(tat.run, dau.run); assert.deepEqual(tat.meta, dau.meta); assert.deepEqual(tat.mod, dau.mod);
  if (id === CHI_SO) assert.equal(tat.eff.ngo_tinh, dau.run.nhanVat.chiSo.ngo_tinh, 'tắt mod thì về chỉ số thật'); else assert.deepEqual(tat.eff, dau.eff);
  await page.evaluate(() => game.act(c => { c.run.nhanVat.linhThach += 1; return 'khong_tick'; })); await luuLai(page);
  await batTat(page, {[id]:true}, nam5); await page.waitForTimeout(2500);
  const lai = await chup(page);
  assert.equal(lai.run.nhanVat.linhThach, 778); assert.deepEqual(cat(lai, 'run/nhanVat/linhThach'), cat(dau, 'run/nhanVat/linhThach'));
});

ca('Tắt Kho Dị Bảo, bỏ phần của mod rồi bật lại: trả đúng viên đan; đã uống thì không phát thêm', () => chinh, async page => {
  const dau = await chup(page), tatKho = async () => {
    await luuLai(page);
    await page.evaluate(id => { const k = 'tu-tien:mods', o = JSON.parse(localStorage.getItem(k)); o.enabled[id] = false; localStorage.setItem(k, JSON.stringify(o)); }, KHO);
    await page.reload({waitUntil:'domcontentloaded'}); await page.getByRole('button', {name:/^Bỏ .*mod.* vào tiếp$/}).click();
    await ready(page, nam5.filter(x => x !== KHO)); await inLife(page); await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(id => game.state.run.nhanVat.tuiDo[id], dan), undefined, 'game bỏ món của mod vắng mặt');
    await luuLai(page); await batTat(page, {[KHO]:true}, nam5); await page.waitForTimeout(2000);
  };
  await tatKho();
  assert.deepEqual(await chup(page), dau);
  await uong(page); await tatKho();
  const sau = await chup(page);
  assert.equal(sau.run.nhanVat.tuiDo[dan], undefined); assert.equal(sau.run.nhanVat.chiSo.ngo_tinh, 59);
});

ca('Về Checkpoint đặt trước lúc uống đan: mọi thứ về đúng lúc đặt và đan uống lại được, một kiếp một lần', () => chinh, async page => {
  await datCheckpoint(page);
  const dau = await chup(page);
  await uong(page);
  assert.deepEqual(await page.evaluate(ks => ks.map(k => game.state.run.nhanVat.chiSo[k]), chiSo), chiSo.map(k => kiepTruoc[k]));
  await page.evaluate(() => game.act(c => { c.run.nhanVat.linhThach = 5; delete c.run.nhanVat.tuiDo['item.thanh_phong_kiem']; return 'khong_tick'; }));
  await moBang(page, HE); await page.locator('[data-hd="accept"]').click(); await dongHet(page);
  assert.notDeepEqual((await chup(page)).run, dau.run);
  await veCheckpoint(page);
  const ve = await chup(page);
  assert.deepEqual(ve.run, dau.run); assert.deepEqual(ve.meta, dau.meta); assert.deepEqual(ve.eff, dau.eff); assert.deepEqual(ve.luu, dau.luu);
  await uong(page);
  const lai = await chup(page);
  assert.deepEqual(chiSo.map(k => lai.run.nhanVat.chiSo[k]), chiSo.map(k => kiepTruoc[k])); assert.equal(lai.run.nhanVat.tuiDo[dan], undefined);
  await page.evaluate(id => game.act(c => { c.run.nhanVat.tuiDo[id] = 1; c.run.nhanVat.chiSo.ngo_tinh = 12; return 'khong_tick'; }), dan);
  await uong(page);
  assert.equal(await page.evaluate(() => game.state.run.nhanVat.chiSo.ngo_tinh), 12, 'viên thứ hai trong cùng kiếp không có tác dụng');
});

ca('Về Checkpoint lúc Tự săn đang chạy: V8 dừng, không chơi tiếp trên save vừa nạp', () => chinh, async page => {
  // Đủ khỏe và đã đi qua vài nơi thì Tự săn mới có con để đánh.
  await page.evaluate(async () => {
    const run = game.state.run, slots = game.readCtx().world.slots;
    Object.assign(run.nhanVat.chiSo, {can_cot:400, than_phap:300, than_thuc:300});
    const xa = s => { try { return game.travelYears(s.id); } catch { return null; } };
    const gan = [...(slots.values ? slots.values() : slots)].map(s => [s.id, xa(s)]).filter(x => x[1] != null).sort((a, b) => a[1] - b[1]).slice(0, 30).map(x => x[0]);
    run.daKhamPha = [...new Set([...run.daKhamPha, ...gan])];
    const loi = await game.importSave(await game.exportSave()); if (loi) throw Error(loi);
  });
  await page.waitForTimeout(1500);
  await datCheckpoint(page);
  const dau = await chup(page);
  await openV8Panel(page); await nut(page, 'Tu hành').first().dispatchEvent('click'); await nut(page, 'Tự săn').first().dispatchEvent('click');
  await page.getByRole('button', {name:/Chạy tự săn/i}).first().dispatchEvent('click');
  await page.waitForFunction(nam => game.state.run.nam > nam + 0.4, dau.run.nam, {timeout:60000});
  await dongHet(page); await veCheckpoint(page);
  await page.waitForTimeout(6000);
  const ve = await chup(page);
  assert.equal(ve.run.nam, dau.run.nam, 'năm không chạy tiếp'); assert.deepEqual(ve.run.nhanVat, dau.run.nhanVat);
});

ca('Luân hồi gốc: kiếp mới có một viên đan, chỉ số gốc kiếp trước không tính phần của Chỉnh Chỉ Số, lựa chọn cũ không lây', () => chinh, async page => {
  await tatTuXep(page);
  const cu = await chup(page);
  await chet(page); await moBen(page); await luanHoi(page, 3); await page.waitForTimeout(3000);
  const moi = await chup(page);
  assert.equal(moi.run.nhanVat.tuiDo[dan], 1); assert.equal(moi.run.modData[HE], undefined);
  assert.deepEqual(moi.meta.modData[KHO].prior.stats, Object.fromEntries([...chiSo, 'dao_tam'].map(k => [k, cu.run.nhanVat.chiSo[k]])));
  assert.deepEqual(moi.eff, Object.fromEntries(chiSo.map(k => [k, moi.run.nhanVat.chiSo[k]])));
  assert.deepEqual(moi.mod['mod:' + V8 + ':cfg'].kmMauBo, {});
  await luuLai(page); await taiLai(page);
  assert.deepEqual(await chup(page), moi);
});

ca('V8 roll: mỗi kiếp thay thế có đúng một viên; đã uống rồi roll thì không có thêm', () => chinh, async page => {
  for (let i = 0; i < 2; i++) {
    await roll(page);
    const s = await chup(page);
    assert.equal(s.run.kiep, 2); assert.equal(s.run.nhanVat.tuiDo[dan], 1); assert.equal(s.run.modData[HE], undefined);
    assert.deepEqual(s.eff, Object.fromEntries(chiSo.map(k => [k, s.run.nhanVat.chiSo[k]])));
    assert.deepEqual(s.meta.modData[KHO].prior.stats, kiepTruoc);
  }
  await page.evaluate(() => game.act(c => { c.run.nhanVat.canhGioi = 1; return 'khong_tick'; }));
  await uong(page);
  assert.equal(await page.evaluate(() => game.state.run.nhanVat.chiSo.ngo_tinh), 59);
  for (let i = 0; i < 2; i++) { await roll(page); assert.equal(await page.evaluate(id => game.state.run.nhanVat.tuiDo[id], dan), undefined); }
}, 300000);

ca('Nhiệm vụ Hộ Đạo: Tự xếp không gỡ mảnh đã gắn, V8 không bán hay ném mảnh nhiệm vụ', () => chinh, async page => {
  const o = k => page.locator('[data-hd="' + k + '"]');
  await moBang(page, HE);
  await o('direction').selectOption('kiem'); await o('accept').click(); await o('claim').click(); await o('accept').click();
  const dich = await page.evaluate(id => game.state.run.modData[id].task.target, HE);
  await page.waitForTimeout(3000);
  const {ten, nem} = await page.evaluate(id => ({ten:tuTien.content.items.get(id).ten, nem:__HTT_NEM()}), dich.id);
  assert(nem.giu_lai.some(x => x.startsWith(ten + ' (')), JSON.stringify(nem)); assert(!nem.se_nem.some(x => x.startsWith(ten)), JSON.stringify(nem));
  await page.evaluate(t => game.datManh({item:t.id, x:t.x, y:t.y, xoay:t.rotation}), dich);
  await page.waitForTimeout(6000);
  assert(await page.evaluate(id => game.state.run.nhanVat.kinhMach.manh.some(m => m.item === id), dich.id));
  await o('refresh').click(); await o('claim').click();
  assert.equal(await page.evaluate(id => game.state.run.modData[id].stage, HE), 4);
});

test('Đưa save sang máy khác rồi về: kiếp giữ nguyên; máy không có mod thì về lại vẫn đủ đan', {timeout:180000}, async () => {
  const a = await chinh.boot(), b = await khongMod.boot();
  try {
    await a.page.waitForTimeout(2500);
    const dau = await chup(a.page);
    assert.equal(await nhap(b.page, await xuat(a.page)), null); await b.page.waitForTimeout(1500);
    const la = await b.page.evaluate(() => JSON.parse(JSON.stringify(game.state.run)));
    assert.deepEqual(cat(la, 'mods', 'nhanVat/tuiDo/' + dan), cat(dau.run, 'mods', 'nhanVat/tuiDo/' + dan));
    await b.page.evaluate(() => game.act(c => { c.run.nhanVat.linhThach += 1; return 'khong_tick'; }));
    assert.equal(await nhap(a.page, await xuat(b.page)), null); await a.page.waitForTimeout(2500);
    const ve = await chup(a.page);
    assert.equal(ve.run.nhanVat.linhThach, 778); assert.equal(ve.run.nhanVat.tuiDo[dan], 1); assert.deepEqual(ve.eff, dau.eff);
    assert.deepEqual(cat(ve.run, 'nhanVat/linhThach'), cat(dau.run, 'nhanVat/linhThach'));
    assert.deepEqual([...a.page.errors, ...b.page.errors], []);
  } finally { await a.close(); await b.close(); }
});
