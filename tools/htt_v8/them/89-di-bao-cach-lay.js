// 8.6.0 · Tab Dị bảo: "Cách lấy" đọc từ dữ liệu THẬT của game (không chép bảng wiki), theo nhân vật hiện tại.
// Mỗi dị bảo hiện: lựa chọn nào trong sự kiện, điều kiện lựa chọn (đạt / chưa), phép thử chỉ số (chỉ số hiệu dụng, độ khó, tỉ lệ đạt),
// trận đánh (địch, cảnh giới), tỉ lệ nhận món sau khi thắng / đạt, và món rơi chắc (Triều Khư). Cuối tab: boss rơi ngẫu nhiên, Vô Nhai Uyên, sự kiện không gắn địa danh.
// Không trùng việc của phần có sẵn: nơi nào / đã ghé chưa / còn bao lâu tới mốc chờ vẫn do tab gốc lo; ở đây chỉ nói CÁCH lấy khi tới nơi.
// Cấu trúc đọc (đã xem trong game 0.3.3): choices[] → { text, requires, check:{chi_so, do_kho}, effects | success | partial | failure: [ ... ] };
// trong danh sách: {combat: enemyId, uu_the?}, {flag:{ten}, if:{… relic_chance | ngau_nhien …}}, {add_item: itemId, if: tênCờ | {node_flag: tênCờ}}, {goto_scene}.
// Món rơi chắc: enemy.roi có {add_item: id | {id}, if: điều kiện}. Boss rơi ngẫu nhiên: enemy.roi có {roi_di_bao: số}.
// Đo trong game 0.3.3 (kernel/conditions.checkCondition lặp 3000-4000 lần): {relic_chance: p} cho p×2 khi meta.tienLo.relics RỖNG (chưa từng có dị bảo ở KIẾP NÀO), không đổi khi chỉ có món trong túi / cờ kiếp này;
// {ngau_nhien: p} luôn p. Nên "nhân đôi" tính theo relicsOwned(meta), không theo túi đồ kiếp này.
const DBL = { ct: null, nguon: null, roiChac: null, boss: null, loi: '' };
const DBL_CS = { than_thuc: 'Thần thức', ngo_tinh: 'Ngộ tính', dao_tam: 'Đạo tâm', can_cot: 'Căn cốt', the_chat: 'Thể chất', khi_van: 'Khí vận', than_phap: 'Thân pháp', luc: 'Lực' };
function dblDau(ctx) { return safe(() => { const f = fn('progress/relics', 'relicsOwned'); return f ? (f(safe(() => TT.state().meta, null) || ctx.meta) || []).length === 0 : null; }, null); }
function dblNhan() { return Number(safe(() => C('balance/encounter').FIRST_RELIC_MULT, 2)) || 2; }
function dblSo(x) { return String(Math.round(x * 10) / 10).replace('.', ','); }
function dblPc(x) { const v = x * 100; return String(v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).replace('.', ',') + '%'; }
function dblIdItem(v) { return typeof v === 'string' ? v : v && typeof v === 'object' && typeof v.id === 'string' ? v.id : null; }
// đọc xác suất nhận món trong điều kiện của cờ: {relic_chance: p} (nhân đôi ở món dị bảo đầu tiên) hoặc {ngau_nhien: p} (cố định); có "won" thì chỉ thử sau khi thắng
function dblXacSuat(c) {
  let r = null; const w = (x) => { if (!x || typeof x !== 'object') return; if ('relic_chance' in x) r = { k: 'relic', p: Number(x.relic_chance) }; if ('ngau_nhien' in x && !r) r = { k: 'fix', p: Number(x.ngau_nhien) }; for (const v of Object.values(x)) if (v && typeof v === 'object') w(v); };
  w(c); return r ? { ...r, thang: JSON.stringify(c).includes('"won"') } : null;
}
function dblPhanTichSuKien(def, relics) {
  const out = []; const nm = (i) => (typeof i === 'string' ? i : (i && i.node_flag) || null);
  const ch = (c, cx, dep) => { const base = { text: c.text, req: c.requires, check: c.check || cx.check, combat: cx.combat, uu: cx.uu };
    for (const br of ['effects', 'success', 'partial', 'failure']) { const L = c[br]; if (!Array.isArray(L)) continue; let combat = base.combat; let uu = base.uu; const fl = {};
      for (const e of L) if (e && e.flag && e.flag.ten && e.if) { const r = dblXacSuat(e.if); if (r) fl[e.flag.ten] = r; }
      for (const e of L) { if (!e || typeof e !== 'object') continue; if ('combat' in e) { combat = e.combat; uu = e.uu_the || null; }
        if ('goto_scene' in e && dep < 4 && def.scenes && def.scenes[e.goto_scene]) for (const c2 of def.scenes[e.goto_scene].choices || []) ch(c2, { ...base, combat, uu }, dep + 1);
        if (typeof e.add_item === 'string' && relics.has(e.add_item)) out.push({ item: e.add_item, ev: def.id, evTen: def.ten, dd: [].concat(def.requires?.dia_danh || []), choice: c.text, req: c.requires, nhanh: br, check: br === 'effects' ? null : base.check, combat, uu, r: fl[nm(e.if)] || null }); } } };
  for (const c of def.choices || []) ch(c, {}, 0);
  const seen = new Set(); return out.filter((o) => { const k = o.item + '|' + o.choice + '|' + o.nhanh; if (seen.has(k)) return false; seen.add(k); return true; });
}
// món được trao và trận được mở ở bất kỳ tầng nào của một sự kiện
function dblTrongSuKien(root) {
  const mon = new Set(), tran = new Set();
  (function di(o) {
    if (Array.isArray(o)) { for (const v of o) if (v && typeof v === 'object') di(v); return; }
    for (const k in o) { const v = o[k]; if (v && typeof v === 'object') di(v); else if (k === 'add_item') mon.add(v); else if (k === 'combat') tran.add(v); }
  })(root);
  return { mon, tran };
}
// quét toàn bộ sự kiện + địch một lần cho mỗi bản nội dung game
function dblNap(ctx) {
  if (DBL.ct === ctx.content && DBL.nguon) return;
  const ct = ctx.content; const relics = new Set([...ct.items.values()].filter((i) => (i.tag || []).includes('di_bao')).map((i) => i.id));
  const nguon = new Map();
  const suKien = [...ct.encounters.values()].map((e) => ({ e, ...dblTrongSuKien(e) }));
  for (const { e, mon } of suKien) { if (![...mon].some((id) => relics.has(id))) continue;
    for (const o of safe(() => dblPhanTichSuKien(e, relics), []) || []) { if (!nguon.has(o.item)) nguon.set(o.item, []); nguon.get(o.item).push(o); } }
  const roiChac = new Map(); const boss = [];
  for (const [id, en] of ct.enemies) { const roi = Array.isArray(en.roi) ? en.roi : [];
    for (const e of roi) { if (e && e.roi_di_bao !== undefined) boss.push({ id, en, p: Number(e.roi_di_bao) });
      const it = e && dblIdItem(e.add_item); if (it && relics.has(it)) { if (!roiChac.has(it)) roiChac.set(it, []); roiChac.get(it).push({ enemy: id, en, dk: e.if || null }); } } }
  // sự kiện chứa trận đánh với địch rơi chắc (+ bí cảnh chứa sự kiện đó)
  const biCanh = [...(ct.realmTemplates ? ct.realmTemplates.values() : [])].map((t) => ({ ten: t.ten, s: JSON.stringify(t) }));
  for (const arr of roiChac.values()) for (const x of arr) { x.evs = [];
    for (const { e, tran } of suKien) if (tran.has(x.enemy)) { const bc = biCanh.filter((t) => t.s.includes('"' + e.id + '"')).map((t) => t.ten);
      x.evs.push({ id: e.id, ten: e.ten, bc }); } }
  DBL.ct = ct; DBL.nguon = nguon; DBL.roiChac = roiChac; DBL.boss = boss;
}
// dịch điều kiện đơn giản của game ra chữ; trả { chu, ok } (ok = null nếu không kiểm được)
function dblDichDk(ctx, dk) {
  if (!dk || typeof dk !== 'object') return [];
  const ok = (c) => safe(() => fn('kernel/conditions', 'checkCondition')(c, ctx), null);
  const out = [];
  for (const [k, v] of Object.entries(dk)) { const c = { [k]: v }; let chu = null;
    if (k === 'kiep' && typeof v === 'string') chu = 'từ kiếp thứ ' + String(v).replace(/^\s*>=\s*/, '') + ' (bạn đang ở kiếp ' + ctx.run.kiep + ')';
    else if (k === 'canh_gioi' && typeof v === 'string') { const m = /^\s*(>=|>|<=|<|==?)\s*(\d+)\s*$/.exec(v); chu = m ? 'cảnh giới ' + ({ '>=': 'từ ', '>': 'trên ', '<=': 'tới ', '<': 'dưới ' }[m[1]] || '') + realmName(Number(m[2]), 0).replace(/ Sơ kỳ$/, '') : 'cảnh giới ' + v; }
    else if (k === 'danh_vong' && typeof v === 'object') chu = 'danh vọng ' + Object.entries(v).map(([p, x]) => String(safe(() => huyTenDv(p), p)) + ' ' + String(x).replace('>', 'trên').replace('<', 'dưới')).join(', ');
    else if (k === 'not_flag' || k === 'flag') chu = (k === 'not_flag' ? 'chưa có' : 'đã có') + ' cờ ' + (Array.isArray(v) ? v.join(', ') : v);
    else chu = k + ' ' + (typeof v === 'object' ? JSON.stringify(v) : String(v));
    out.push({ chu, ok: ok(c) }); }
  return out;
}
function dblTinhNhan(ctx, g, ddSlot0) {
  // tỉ lệ đạt phép thử: dùng đúng hàm của game, độ khó "+N" tính theo cấp nền của nơi có sự kiện (kernel/checks.doKho đọc ctx.enc.slot)
  const K = C('kernel/checks'); const slot = (g.dd || []).map((d) => ddSlot0(ctx, d)).find(Boolean) || null;
  const enc = { id: g.ev, slot: slot || ctx.run.viTri, vars: {} }; const c2 = { ...ctx, enc };
  const r = { slot, theoNoiDung: !slot };
  r.hd = safe(() => K.chiSoHieuDung(c2, g.check), null); r.dk = safe(() => K.doKho(c2, g.check), null); r.ok = safe(() => K.checkChance(c2, g.check), null);
  r.mot = r.ok !== null && K.partialChance ? safe(() => K.partialChance(r.ok), 0) : 0; return r;
}
// gom các nhánh cùng (món, lựa chọn) thành một mục
function dblGom(ds) { const m = new Map(); for (const o of ds) { const k = o.ev + '|' + o.choice; if (!m.has(k)) m.set(k, { ev: o.ev, evTen: o.evTen, dd: o.dd, choice: o.choice, req: o.req, check: o.check, nh: {} }); const g = m.get(k); g.nh[o.nhanh] = o; if (o.check) g.check = o.check; } return [...m.values()]; }
function dblDong(ctx, g, coSan) {
  const dong = []; const nv = ctx.run.nhanVat; const cl = fn('kernel/realms', 'chienLuc');
  for (const x of dblDichDk(ctx, g.req)) dong.push((x.ok === true ? '✅ ' : x.ok === false ? '❌ ' : '• ') + 'Lựa chọn này cần ' + x.chu + (x.ok === false ? ' (chưa đủ)' : ''));
  let tn = null; let xs = 0; const dau = dblDau(ctx); const heNhan = dblNhan();
  if (g.check) { tn = dblTinhNhan(ctx, g, ddSlot);
    const cs = DBL_CS[g.check.chi_so] || g.check.chi_so;
    dong.push('🎲 Phép thử ' + cs + ': bạn ≈ ' + (tn.hd !== null ? dblSo(tn.hd) : '?') + ', độ khó ≈ ' + (tn.dk !== null ? dblSo(tn.dk) : '?') + (tn.ok !== null ? ' → đạt hoàn toàn ' + dblPc(tn.ok) + (g.nh.partial ? ', đạt một phần ' + dblPc(tn.mot) : '') : '') + (tn.theoNoiDung ? ' (sự kiện không gắn địa danh: độ khó tính theo nơi bạn đang đứng, có thể lệch)' : ''));
    if (tn.ok !== null && tn.ok <= 0.0501) dong.push('   ⚠ Chạm sàn 5%: cần thêm ' + cs + ' trước khi thử (mỗi điểm chênh đổi 3%).'); }
  const co = (b) => g.nh[b] || null;
  for (const [b, nhan, pb] of [['success', 'Đạt hoàn toàn', tn ? tn.ok : 1], ['partial', 'Đạt một phần', tn ? tn.mot : 0], ['effects', 'Chọn là vào', 1]]) { const o = co(b); if (!o) continue;
    const parts = [];
    if (o.combat) { const en = ctx.content.enemies.get(o.combat); if (en) { const t = realmName(en.canh_gioi || 0, en.tieu_canh_gioi || 0); const ratio = cl ? safe(() => cl(en.canh_gioi || 0, en.tieu_canh_gioi || 0) / cl(nv.canhGioi, nv.tieuCanhGioi), null) : null;
      parts.push('⚔ đánh ' + en.ten + ' (' + t + (ratio ? ', chiến lực cảnh giới ≈ ×' + String(Math.round(ratio * 100) / 100).replace('.', ',') + ' bạn' : '') + ')' + (o.uu === 'dich' ? ', địch chiếm thế thượng phong' : '')); } }
    if (o.r) { const nhanDoi = o.r.k === 'relic' && dau === true; const pt = Math.min(1, o.r.p * (nhanDoi ? heNhan : 1));
      parts.push((o.r.thang ? 'thắng thì ' : '') + 'thử nhận món ' + dblPc(pt) + (o.r.k !== 'relic' ? ' (cố định)' : nhanDoi ? ' (gốc ' + dblPc(o.r.p) + ', ×' + heNhan + ' vì bạn chưa từng có dị bảo nào ở bất kỳ kiếp nào)' : dau === false ? ' (đã từng có dị bảo ở một kiếp nào đó nên không nhân đôi)' : ' (nhân đôi nếu bạn chưa từng có dị bảo nào)')); xs += (pb || 0) * pt; }
    else parts.push('không thấy lượt thử nhận món (cấu trúc lạ)');
    if (parts.length) dong.push((b === 'effects' ? '→ ' : '→ ' + nhan + ': ') + parts.join('; ')); }
  if (g.check && !g.nh.partial) dong.push('   Đạt một phần hoặc trượt: không có lượt nhận món (chỉ chịu thương / tốn thời gian).');
  if (xs > 0) dong.push('📈 Mỗi lần sự kiện hiện, tối đa ≈ ' + dblPc(xs) + ' ra món (chưa tính thua trận).');
  return dong;
}
// các nguồn của một dị bảo (không kể rơi ngẫu nhiên): trả { su: [{tieuDe, dong}], chac: [{tieuDe, dong}] }
function dblNguon(ctx, itemId) {
  dblNap(ctx); const kq = { su: [], chac: [] };
  for (const g of dblGom(DBL.nguon.get(itemId) || [])) kq.su.push({ tieuDe: '«' + String(g.choice).replace(/<[^>]*>/g, '') + '» · ' + g.evTen, dong: dblDong(ctx, g), kieuNoi: g.dd.length ? 'dd' : 'khong' });
  for (const x of DBL.roiChac.get(itemId) || []) { const dk = dblDichDk(ctx, x.dk && x.dk.all ? Object.assign({}, ...x.dk.all) : x.dk); const cg = x.en.canh_gioi || 0;
    const dong = ['🎁 Rơi CHẮC khi hạ ' + x.en.ten + ' (' + realmName(cg, x.en.tieu_canh_gioi || 0) + '), không thử xác suất; chỉ nhận nếu chưa có món.'];
    for (const d of dk) if (d.chu && !/cờ di_bao_xong/.test(d.chu)) dong.push((d.ok === true ? '✅ ' : d.ok === false ? '❌ ' : '• ') + 'Điều kiện: ' + d.chu + (d.ok === false ? ' (chưa đủ, món sẽ không rơi)' : ''));
    for (const e of x.evs) dong.push('📍 Gặp ở «' + e.ten + '»' + (e.bc.length ? ' trong bí cảnh ' + e.bc.join(', ') : '') + '.');
    kq.chac.push({ tieuDe: 'Hạ ' + x.en.ten, dong }); }
  return kq;
}
function dblCo(ctx, r) { return safe(() => { const k = dblNguon(ctx, r.id); return k.su.length + k.chac.length > 0; }, false); }
function dblTomTat(ctx, r) { return safe(() => { const k = dblNguon(ctx, r.id); if (k.chac.length) return '🎁 Rơi chắc khi hạ boss lõi'; if (k.su.some((x) => x.kieuNoi === 'khong')) return '🌊 Sự kiện đặc biệt (không gắn địa danh)'; return ''; }, ''); }
// khối "Cách lấy" gắn vào mục từng dị bảo
function dblVe(b, ctx, r) {
  const k = dblNguon(ctx, r.id); if (!k.su.length && !k.chac.length) return;
  const owned = r.have || r.held;
  for (const x of k.chac.concat(k.su)) b.append(card('🎯 Cách lấy: ' + x.tieuDe, x.dong.join('\n'), owned ? null : 'lam'));
}
// thẻ từng boss rơi ngẫu nhiên: đang xuất hiện ở đâu / nơi gần nhất đúng địa hình (gộp từ mục từng món cũ của tab: trước đây lặp lại ở mọi món chỉ rơi ngẫu nhiên)
const DBL_DH = { son_mach: 'sơn mạch', rung_ram: 'rừng rậm', ho_nuoc: 'vùng sông hồ', hoang_mac: 'hoang mạc', hoang_nguyen: 'băng nguyên', yeu_vuc: 'yêu vực', di_tich: 'di tích', thanh_tri: 'thành trấn', hai_dao: 'hải đảo', son_mon: 'sơn môn' };
function dblTheBoss(ctx, x) {
  const en = x.en; const nv = ctx.run.nhanVat; const nam = ctx.run.nam; const du = (en.canh_gioi || 0) <= nv.canhGioi;
  const dh = (en.dia_hinh || []).map((k) => DBL_DH[k] || String(k).replace(/_/g, ' '));
  const cg = realmName(en.canh_gioi || 0, en.tieu_canh_gioi || 0) + (du ? ', bạn đã đủ cảnh giới.' : ', cao hơn bạn.');
  const coO = Object.values(ctx.run.nodes || {}).filter((nd) => nd && nd.slot && nd.encounter && JSON.stringify(nd.vars || {}).includes(x.id) && !(nd.hetHanNam !== undefined && nd.hetHanNam <= nam)).map((nd) => ({ sl: nd.slot, het: nd.hetHanNam, y: travelY(ctx, nd.slot) })).sort((p, q) => (p.y ?? 1e9) - (q.y ?? 1e9))[0];
  const tit = 'Boss: ' + en.ten + ' · ' + dblPc(x.p);
  if (coO) return [tit, 'Đang xuất hiện ở ' + placeName(ctx, coO.sl) + (coO.het !== undefined && coO.het !== null ? ', còn ' + yrs(coO.het - nam) + ' nữa biến mất' : '') + (coO.y !== null && coO.y !== undefined ? ', ' + diMat(coO.y) : '') + '.\n' + cg, du ? 'xanh' : 'vang', coO.sl];
  const gan = dh.length ? ctx.run.daKhamPha.filter((sl) => safe(() => ctx.world.info(sl).diaHinh.some((d) => (en.dia_hinh || []).includes(d)), false)).map((sl) => ({ sl, y: travelY(ctx, sl) })).filter((q) => q.y !== null && q.y !== undefined).sort((p, q) => p.y - q.y)[0] : null;
  return [tit, 'Chưa xuất hiện. Không có lịch cố định: gặp ngẫu nhiên khi đánh quái' + (dh.length ? ' ở ' + dh.join(', ') : ' qua sự kiện') + '.' + (gan ? '\nNơi gần nhất đúng địa hình: ' + placeName(ctx, gan.sl) + ', ' + diMat(gan.y) + '.' : dh.length ? '\nChưa khám phá nơi nào đúng địa hình.' : '') + '\n' + cg, du ? 'xanh' : 'vang', gan ? gan.sl : null];
}
// phần cuối tab: boss rơi ngẫu nhiên, Vô Nhai Uyên, sự kiện không gắn địa danh → danh sách thẻ [tiêu đề, nội dung, màu]
function dblCuoiThe(ctx, rows) {
  dblNap(ctx); const nam = ctx.run.nam; const the = [];
  const knob = safe(() => Number(C('balance/difficulty').DIFFICULTY.relic), NaN); const hs = isFinite(knob) ? knob : 1;
  const chua = rows.filter((x) => !(x.have || x.held) && !(DBL.roiChac.get(x.id) || []).length).length;
  the.push(['🐉 Rơi ngẫu nhiên từ boss Hóa Thần Đại viên mãn', DBL.boss.length + ' boss (liệt kê dưới). Mỗi lần hạ một con: tỉ lệ nền ' + dblPc(DBL.boss[0] ? DBL.boss[0].p : 0.02) + ' × hệ số "Bảo vật Nghịch Thiên" của chế độ khó (hiện ×' + String(hs).replace('.', ',') + ') rơi một dị bảo ngẫu nhiên trong bể chưa có: gồm mọi dị bảo bạn chưa có, kể cả món có địa danh, trừ hai món Triều Khư (hiện còn ' + chua + ' món; ưu tiên món chưa từng có ở kiếp nào).', 'tim', null]);
  safe(() => { const f = C('index').towerRelicChance; const K0 = C('balance/tower'); const tu = Number(K0.TOWER_RELIC_FROM_FLOOR) || 40;
    const bang = [tu, tu + 4, tu + 8, tu + 12, tu + 28].map((t) => 'tầng ' + t + ': ' + dblPc(f(t))).join(' · ');
    const mo = Number(K0.TOWER_OPEN_AFTER_YEARS) || 250; const tu0 = nam - (ctx.run.namBatDau ?? nam);
    the.push(['🗼 Vô Nhai Uyên (thủ quan từ tầng ' + tu + ')', 'Hạ thủ quan lần đầu mỗi tầng: ' + bang + '. Trần ' + dblPc(Number(K0.TOWER_RELIC_MAX) || 0.05) + '. Không nhân hệ số độ khó.\nHiện sau ' + mo + ' năm kể từ đầu kiếp (bạn đã tu ' + Math.floor(tu0) + ' năm' + (tu0 >= mo ? ', đã qua mốc' : ', còn ' + Math.ceil(mo - tu0) + ' năm') + ').', 'lam', null]); });
  const dacBiet = [...DBL.nguon.entries()].flatMap(([id, ds]) => dblGom(ds).filter((g) => !g.dd.length).map((g) => ({ id, g })));
  if (dacBiet.length) { const run = ctx.run;
    const tx = dacBiet.map(({ id, g }) => { const it = ctx.content.items.get(id); const node = Object.values(run.nodes || {}).find((n) => n && n.encounter === g.ev); const h = run.history?.[g.ev]; const def = ctx.content.encounters.get(g.ev); const lim = def?.limits?.hoi_chieu_nam || 0; const cd = h && lim ? Math.max(0, h.namCuoi + lim - nam) : 0;
      const xong = rows.find((x) => x.id === id);
      return '• ' + g.evTen + ' → ' + (it ? it.ten : id) + (xong && (xong.have || xong.held) ? ' (đã có)' : node ? ' · ĐANG MỞ trên bản đồ' : cd > 0 ? ' · hồi còn ' + yrs(cd) : '') + '\n   ' + dblDong(ctx, g).filter((l) => /^(✅|❌|•|🎲)/.test(l)).join('\n   '); }).join('\n');
    the.push(['🌊 Sự kiện đặc biệt (không gắn địa danh)', tx + '\nGặp khi đi biển hoặc ở nơi hợp tộc / địa hình; chi tiết từng món ở mục của món đó.', null, null]); }
  for (const x of DBL.boss) the.push(dblTheBoss(ctx, x));
  return the;
}
function dblCuoi(a, ctx, rows) {
  a.append(section('db_rnd', 'Rơi ngẫu nhiên và sự kiện không gắn địa danh', (b) => { for (const [t, x, m, sl] of dblCuoiThe(ctx, rows)) b.append(card(t, x, m, sl ? goBtn(ctx, sl) : null)); }, false, 'Boss rơi ngẫu nhiên (kèm nơi tìm), Vô Nhai Uyên, sự kiện đặc biệt'));
}
// dò: gõ __HTT_DIBAO() trong F12 → danh sách nguồn đọc được (để đối chiếu với game)
HUY_KHOI.push(() => { safe(() => { window.__HTT_DIBAO = (day) => { const ctx = ctxNow(); if (!ctx) return 'chưa vào kiếp'; dblNap(ctx);
  if (day) { const rows = safe(() => buildRelics(ctx), []) || []; return JSON.stringify({ mon: rows.map((r) => { const k = dblNguon(ctx, r.id); return [r.ten, (r.have || r.held) ? 'co' : '', k.chac.concat(k.su).map((x) => x.tieuDe + ' ⟫ ' + x.dong.join(' ⏎ '))]; }), cuoi: dblCuoiThe(ctx, rows).map((x) => x[0] + ' ⟫ ' + x[1] + (x[3] ? ' [nút ' + x[3] + ']' : '')) }); }
  return JSON.stringify({ su: [...DBL.nguon.entries()].map(([id, ds]) => [id.slice(5), ds.length, ds.map((o) => o.nhanh[0] + (o.r ? o.r.p : '-')).join(',')]), chac: [...DBL.roiChac.keys()].map((x) => x.slice(5)), boss: DBL.boss.length }); }; }); });
