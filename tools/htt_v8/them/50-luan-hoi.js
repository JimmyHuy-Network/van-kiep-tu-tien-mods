// Luân hồi nâng cao (bản Huy, port từ 5.0.3 lên gốc Mèo 4.13): roll thêm điều kiện tu vi/năm tối thiểu và tông môn khởi đầu.
// Móc vào lõi bằng các vá "luân hồi: …" trong tools/htt_v8/dung.py (rrMatch, rrDesc, rrMake, rrNoi, rerollSample, mục Luân Hồi).
// ⚡ Chọn nhanh theo hướng tu: them/51-chon-nhanh.js (7.2.0).
/* tốc độ tu luyện lúc vào kiếp, đúng hàm game character/character.tocDoTuLuyen (linh căn, thể chất, ngộ tính…). Mẫu ước tính đã tính sẵn ở .td */
var rrTd = (nv) => { if (nv && typeof nv.td === 'number') return nv.td; const f = fn('character/character', 'tocDoTuLuyen'); if (!f) return null; const ct = safe(() => TT.game.env.content, null) || safe(() => ctxNow().content, null); const v = safe(() => Number(f(nv, ct)), null); return Number.isFinite(v) ? v : null; };
/* tông môn lúc vào kiếp: theo mã game, kiếp mới vào tông thì ghi run.flags.mon_phai = slot sơn môn (run.tongMon chưa có lúc tạo kiếp).
   Tên / phái / chính-tà đọc bằng world/faction.sectInfo trên bản đồ hiện tại: chỉ đọc được khi kiếp thử cùng bản đồ với kiếp đang chơi */
var RR_PHAI = { dan: 'đan', am: 'nhạc', kiem: 'kiếm', khi: 'khí', phu: 'phù', tran: 'trận', phat: 'phật', ngu_thu: 'ngự thú', khoi_loi: 'khôi lỗi', the: 'thể', ma: 'ma', thi: 'thi', doc: 'độc cổ', hop_hoan: 'hợp hoan', quy: 'quỷ', nho: 'nho' };
var rrTm = (run) => {
  const tm = run?.tongMon;
  const slot = tm?.slot || (typeof run?.flags?.mon_phai === 'string' ? run.flags.mon_phai : null);
  if (!slot) return { co: false };
  const out = { co: true, slot, ten: tm?.ten || null, phai: null, ma: null, phe: null };
  const ctx = ctxNow();
  if (!ctx || (run.banDo != null && ctx.run?.banDo != null && run.banDo !== ctx.run.banDo)) return out;
  const place = safe(() => C('world/faction').sectInfo({ ...ctx, run }, slot)?.place, null)
    || safe(() => ctx.world.info(slot).diaDanh, null);
  if (!place || place.loai !== 'tong_mon') return out;
  out.ten = place.ten || out.ten;
  out.phai = place.phai || null;
  out.phe = ['chinh', 'ma', 'ta', 'trung_lap'].includes(place.chinh_ma) ? place.chinh_ma : null;
  out.ma = out.phe === null ? null : ['ma', 'ta'].includes(out.phe);
  return out;
};
// A catalogue row can rule out a faction/sect/school combination for this map.
const rrTongCatalog = new WeakMap();
function rrTongRows(ctx) {
  const world = ctx?.world;
  if (!world || !Array.isArray(world.slots)) return null;
  if (!rrTongCatalog.has(world)) {
    const rows = world.slots.map(slot => safe(() => world.info(slot.id).diaDanh, null))
      .filter(place => place?.loai === 'tong_mon');
    rrTongCatalog.set(world, rows.length ? rows : null);
  }
  return rrTongCatalog.get(world);
}
function rrTongOptions(ctx, settings) {
  const rows = rrTongRows(ctx);
  if (!rows) return { phai: null, ten: null };
  const byPhe = rows.filter(p => settings.tmPhe === 'chinh' ? p.chinh_ma === 'chinh'
    : settings.tmPhe === 'ma' ? ['ta', 'ma'].includes(p.chinh_ma) : true);
  const phai = new Set(byPhe.map(p => p.phai));
  const active = (settings.tmPhai || []).filter(k => phai.has(k));
  const ten = new Set(byPhe.filter(p => !active.length || active.includes(p.phai)).map(p => p.ten));
  return { phai, ten };
}
var rrTmMatch = (tm) => {
  const R0 = CFG.reroll;
  const co = R0.tmCo || '';
  if (!co) return true;
  if (co === 'khong') return tm?.co === false;
  if (!tm?.co) return false;
  if (R0.tmPhe === 'ma' && tm.ma !== true) return false;
  if (R0.tmPhe === 'chinh' && tm.phe !== 'chinh') return false;
  const options = (R0.tmPhai?.length || R0.tmTen?.length) ? rrTongOptions(ctxNow(), R0) : {};
  const phai = (R0.tmPhai || []).filter(key => Object.hasOwn(RR_PHAI, key) && (!options.phai || options.phai.has(key)));
  if (phai.length && !phai.includes(tm.phai)) return false;
  const ten = (R0.tmTen || []).filter(name => !options.ten || options.ten.has(name));
  if (ten.length && !ten.includes(tm.ten)) return false;
  return true;
};
/* Huy: coi linh khí, phòng trọ nơi ở = ×1 → tu vi/năm = 5 × tocDoTuLuyen */
var rrTvn = (run) => { const td = rrTd(run.nhanVat); return { v: td !== null ? 5 * td : null, td, noi: false }; };
var rrTv = (nv) => { const t = nv && (nv.__tvn || nv.tvn); return t && Number.isFinite(t.v) ? t.v : null; };
/* nới yêu cầu (sau các bước của gốc): bỏ dần điều kiện tông / tu vi */
function huyRrNoi() { const R0 = CFG.reroll;
if (R0.tmCo === 'co') {
if ((R0.tmTen || []).length) { R0.tmTen = []; saveCfg(); return 'bỏ yêu cầu tên tông'; }
if ((R0.tmPhai || []).some(key => Object.hasOwn(RR_PHAI, key))) { R0.tmPhai = []; saveCfg(); return 'bỏ yêu cầu phái của tông'; }
if (R0.tmPhe) { R0.tmPhe = ''; saveCfg(); return 'bỏ yêu cầu chính / ma của tông'; }
}
if (Number(R0.tuMin) > 0) { R0.tuMin = 0; saveCfg(); return 'bỏ yêu cầu tốc độ tu luyện'; }
if (R0.tmCo) { R0.tmCo = ''; saveCfg(); return 'bỏ yêu cầu có / không tông môn'; }
return ''; }
/* mục thêm trong Luân Hồi (gọi từ VIEWS.td, ngay sau Thể chất): Tu luyện tối thiểu + Tông môn khởi đầu */
function huyRrMuc(b, ctx, R0, ML, pc, togg, rate, again) {
{ const f0 = fn('character/character', 'tocDoTuLuyen'); const tds = ML ? ML.map((x) => rrTv(x)).filter((v) => typeof v === 'number').sort((p, q) => p - q) : []; const chuaNoi = ML ? ML.filter((x) => x.tvn && !x.tvn.noi).length : 0;
const mauNhanh = !!(ML && RR.mau && RR.mau.nhanh); const phanVi = mauNhanh ? 'Mẫu ⚡ dò nhanh không đo tu vi/năm và tông (chỉ có linh căn, hệ, thể chất). Bấm 🔬 Đo chậm để đo trên 300 kiếp thật.' : tds.length ? 'Mẫu ' + tds.length + ' kiếp (tu vi/năm): thấp nhất ' + num(tds[0], 1) + ' · giữa ' + num(tds[Math.floor(tds.length / 2)], 1) + ' · top 10% từ ' + num(tds[Math.floor(tds.length * 0.9)], 1) + ' · cao nhất ' + num(tds[tds.length - 1], 1) + '.' : 'Bấm Ước tính tỉ lệ để xem tốc độ tu luyện thường gặp.';
if (mauNhanh) b.append(row(btn('🔬 Đo chậm 300 kiếp (có tu vi/năm, tông)', () => { if (RR.mauBusy) return; RR.mauCham = true; rerollSample(ctx, () => { if (!RR.mauBusy) { RR.mauCham = false; again(); } }); }, 'nut-phu')));
b.append(nhom('Tu luyện (tu vi/năm)', f0 ? hang('Tối thiểu (tu vi/năm)', 'Tu vi/năm lúc vừa vào kiếp, coi linh khí và phòng trọ nơi ở đều ×1: gốc 5 × tốc độ sau nén (linh căn, ngộ tính, thể chất… như bảng giải thích của game). Số trên bảng Nhân vật còn nhân thêm hệ số nơi đang đứng. Đạt khi ≥ số này. 0 hoặc để trống: không xét.', soO(() => Number(R0.tuMin) || 0, (v) => { R0.tuMin = v; safe(rate); }, 0, 10000, 0.1)) : el('div', S.sub, 'Bản game này thiếu hàm tốc độ tu luyện, mục này tạm tắt.'), el('div', S.sub, phanVi))); }
{ const tms = ML ? ML.map((x) => x.tm).filter(Boolean) : []; const coTm = tms.filter((t) => t.co); const biet = coTm.filter((t) => t.phe !== null || t.phai);
const choices = R0.tmCo === 'co' ? rrTongOptions(ctx, R0) : {};
const tenThay = [...new Set([...coTm.map(t => t.ten), ...(R0.tmTen || [])].filter(t => t && (!choices.ten || choices.ten.has(t))))].sort((p, q) => p.localeCompare(q, 'vi'));
const g0 = nhom('Tông môn khởi đầu', hang('Điều kiện', 'Tông môn nhân vật thuộc về ngay lúc vào kiếp (do xuất thân, vd đệ tử ngoại môn). Không xét: tông nào hay không có tông đều được.', chonNut([['', 'Không xét'], ['co', 'Phải có'], ['khong', 'Phải không có']], (v) => (R0.tmCo || '') === v, (v) => { R0.tmCo = v; if (v && RR.mau?.nhanh) RR.mau = null; saveCfg(); again(); })));
if (R0.tmCo === 'co') { g0.append(hang('Chính / ma', 'Phe của tông khởi đầu theo dữ liệu thế lực của game.', chonNut([['', 'Bất kỳ'], ['chinh', 'Chính đạo'], ['ma', 'Ma đạo']], (v) => (R0.tmPhe || '') === v, (v) => { R0.tmPhe = v; saveCfg(); again(); })));
R0.tmPhai = R0.tmPhai || []; g0.append(nhom('Phái của tông (chọn một hay nhiều)', chonNut(Object.entries(RR_PHAI).filter(([k]) => !choices.phai || choices.phai.has(k)).map(([k, t]) => [k, t + pc((m) => m.tm && m.tm.phai === k)]), (v) => R0.tmPhai.includes(v), (v) => { togg(R0.tmPhai, v); again(); })));
if (tenThay.length) { R0.tmTen = R0.tmTen || []; g0.append(nhom('Tên tông (từ mẫu ước tính)', chonNut(tenThay.map((t) => [t, t + pc((m) => m.tm && m.tm.ten === t)]), (v) => R0.tmTen.includes(v), (v) => togg(R0.tmTen, v)))); } }
g0.append(el('div', S.sub, !ML ? 'Bấm Ước tính tỉ lệ để xem bao nhiêu kiếp có tông lúc vào và tông nào.' : 'Mẫu ' + tms.length + ' kiếp: ' + coTm.length + ' có tông lúc vào' + (coTm.length ? ', đọc được chính/ma hoặc phái ở ' + biet.length + '.' + (biet.length < coTm.length ? ' Kiếp thử khác bản đồ với kiếp đang chơi thì mod không đọc được tên, phái, chính/ma của tông: điều kiện phái / phe khi đó sẽ không đạt.' : '') : '.')));
b.append(g0); }
}
