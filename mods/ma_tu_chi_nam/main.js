// Ma Tu Chỉ Nam — mod riêng của Huy cho Vạn Kiếp Tu Tiên.
// Chỉ đọc và gợi ý: không sửa chỉ số, không thêm bớt đồ, không gửi dữ liệu đi.
// Mọi gợi ý tính từ dữ liệu game lúc chạy (content.schools, content.items, nhân vật). Wiki chỉ dùng để biết luật chung:
//   [wiki 0.0.2] thành tà tu khi >= 1/3 ô công pháp trên kinh mạch là món tà; 5 phái tà + món tà chung (thẻ nghịch);
//   ma khí lộ ở nơi đông người, cần đồ liễm tức; đổi đạo 5-60 năm theo cảnh giới.
(function () {
  'use strict';
  const ID = 'ma_tu_chi_nam';
  const VER = '0.9.1';
  let TT = null;
  const LOI = [];
  const LS = 'mod:' + ID + ':cfg';
  const CFG = Object.assign({ to: true, toMuc: 'phai', tongMa: null }, (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (_) { return {}; } })());
  const saveCfg = () => { try { localStorage.setItem(LS, JSON.stringify(CFG)); } catch (_) { /* bỏ qua */ } };
  const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { if (LOI.length < 30) LOI.push(String((e && e.message) || e).slice(0, 200)); return d; } };
  const C = (m) => safe(() => (TT && TT.core && TT.core[m]) || {}, {});
  const fn = (m, k) => { const f = C(m)[k]; return typeof f === 'function' ? f : null; };
  const H = (m, k) => { try { const M = C(m); if (typeof M[k] === 'function') return M[k]; const P = M.__modPrivate; if (P && typeof P[k] === 'function') return P[k];
    const V = globalThis.__tuTienPatch && globalThis.__tuTienPatch['core/' + m]; if (V && typeof V[0] === 'string') { const i = V[0].split(',').indexOf(k); if (i >= 0) { const f = V[1]()[i]; if (typeof f === 'function') return f; } } } catch (_) { /* bỏ qua */ } return null; };
  const ctxNow = () => safe(() => { const r = TT.state().run; if (!r || r.ketThuc) return null; return TT.game.readCtx(); }, null);
  const norm = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

  const PHAM = ['', 'Phàm', 'Hoàng', 'Huyền', 'Địa', 'Thiên', 'Tiên', 'Thần', 'Nghịch Thiên'];
  const HE_TEN = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám' };
  const LC_TEN = { thien: 'Thiên', dia: 'Địa', huyen: 'Huyền', hoang: 'Hoàng', pham: 'Phàm', tap: 'Tạp' };
  const STAT_TEN = { can_cot: 'Căn cốt', than_phap: 'Thân pháp', than_thuc: 'Thần thức', ngo_tinh: 'Ngộ tính', khi_van: 'Khí vận', dao_tam: 'Đạo tâm', tam_ma: 'Tâm ma' };
  const SRC_TEN = { enemy: 'Quái rơi', enemy_rare: 'Quái rơi (hiếm)', beast_clan: 'Tộc yêu rơi', enemy_family: 'Họ quái rơi', loot: 'Bảng rơi trận', loot_rare: 'Rơi hiếm sau trận', encounter: 'Sự kiện', encounter_rare: 'Sự kiện (hiếm)', shelf: 'Cửa hàng / Đấu giá', recipe: 'Luyện chế', sect_treasury: 'Bảo khố tông môn', forage: 'Hái lượm', special: 'Cơ duyên đặc biệt' };
  // [wiki 0.0.2] tên 11 món liễm tức; trong game còn dò thêm theo nhãn món
  const LIEM_TUC = ['Ám Sa Bào', 'Ẩn Ảnh Tâm Kinh', 'Ẩn Linh Châu', 'Bão Phác Quyết', 'Huyền Âm Sa Y', 'Quy Khư Tàng Tức Kinh', 'Tàng Khí Ngọc Bội', 'Tàng Khí Quyết', 'Tàng Phong Hoàn', 'Thiên Huyễn Diện Cụ', 'Tiềm Lân Quyết'];
  const LIEM_TUC_N = new Set(LIEM_TUC.map(norm));
  // [wiki 0.0.2] 5 phái tà. Dùng để nhận ra phái tà trong content.schools theo id hoặc tên
  const PHAI_TA_MAU = [/huyet/, /hon_?dao|quy|hon\b/, /doc_?co|doc\b|co_?trung/, /thi_?dao|thi\b|luyen_?thi/, /hop_?hoan/];
  const TAG_TA = /(^|[._])(ta|ma|nghich|ta_dao|ma_dao|ma_cong|ta_tu)($|[._])/;
  const KM_LOAI = new Set(['cong_phap', 'phap_khi']);

  const tagsOf = (it) => (Array.isArray(it && it.tag) ? it.tag : (it && it.tag ? [it.tag] : [])).map(String);
  const heOf = (it) => (Array.isArray(it && it.he) ? it.he : (it && it.he ? [it.he] : []));

  // ───── nhận ra phái tà và món tà từ dữ liệu game ─────
  function phaiTa(ct) {
    const all = safe(() => [...ct.schools.values()], []) || [];
    const mk = (s) => ({ id: s.id, ten: s.ten || s.id, tags: new Set(((s.loc && s.loc.tag) || s.tag || []).map(String)), def: s });
    const goc = all.filter((s) => s.duong === 'ta');   /* code game 0.3.2: school.duong 'chinh' | 'ta' */
    if (goc.length) return goc.map(mk);
    return all.filter((s) => {
      const k = norm((s.id || '') + ' ' + (s.ten || ''));
      if (s.path === 'ta' || s.duong === 'ta' || s.ta === true || s.phe === 'ta' || s.loai === 'ta') return true;
      if (/^(school\.)?(ma|quy|thi|doc|doc_co|hop_hoan|huyet|hon)(_dao)?$/.test(norm(s.id || ''))) return true;
      return PHAI_TA_MAU.some((re) => re.test(k.replace(/\s+/g, '_'))) || /(^|[._ ])ta(_dao)?($|[._ ])|ma_dao/.test(k);
    }).map((s) => ({ id: s.id, ten: s.ten || s.id, tags: new Set(((s.loc && s.loc.tag) || s.tag || []).map(String)), def: s }));
  }
  function moiPhai(ct) { return safe(() => [...ct.schools.values()], []) || []; }
  // code game 0.3.2 (core/character/evilSchool): món tà = nhãn ma | nghich | thi | quy | doc | hop_hoan (nghich tính là ma), hoặc ngự linh loại thi / hon
  const EVIL = ['ma', 'nghich', 'thi', 'quy', 'doc', 'hop_hoan'];
  const evilOf = (it) => { if (!it) return null; const f = H('character/evilSchool', 'evilSchoolOf'); if (f) return safe(() => f(it), null) || null;
    const tg = tagsOf(it); const t = EVIL.find((x) => x !== 'nghich' && tg.includes(x)) || (tg.includes('nghich') ? 'nghich' : null); if (t) return t; const l = it.ngu_linh && it.ngu_linh.loai; return l === 'thi' ? 'thi' : l === 'hon' ? 'quy' : null; };
  function laTa(it, PT) {
    if (!it) return false; if (evilOf(it)) return true; if (H('character/evilSchool', 'evilSchoolOf')) return false;
    if ([it.path, it.duong, it.phe, it.chinh_ta, it.chinhTa].some((v) => v === 'ta' || v === 'ma')) return true;
    const tg = tagsOf(it);
    if (tg.some((t) => PT.some((p) => p.tags.has(t)))) return true;
    return tg.some((t) => TAG_TA.test(t.replace(/^tag\./, '')));
  }
  // phái của món: theo nhãn phái (loc.tag); không khớp thì thử khóa tên phái (vd 'huyet') nằm trong nhãn món
  const khoaPhai = (p) => norm(String(p.id || '')).replace(/^school\./, '');
  function phaiCua(it, PT) { const ev = evilOf(it); if (ev) { const k = ev === 'nghich' ? 'ma' : ev; const p = PT.find((x) => khoaPhai(x) === k || x.id === 'school.' + k); if (p) return p; } const tg = tagsOf(it); return PT.find((x) => tg.some((t) => x.tags.has(t))) || PT.find((x) => { const k = khoaPhai(x); return k.length >= 2 && tg.some((t) => norm(t).replace(/^tag\./, '').split(/[._]/).includes(k)); }) || null; }
  const laLiemTuc = (it) => !!it && ((it.bi_dong && it.bi_dong.an_tuc > 0) || LIEM_TUC_N.has(norm(it.ten)) || tagsOf(it).some((t) => /liem_?tuc|an_?khi|tang_?khi|che_?khi/.test(t)));

  // ───── tư chất ─────
  function tuChat(ctx) {
    const nv = ctx.run.nhanVat; const ct = ctx.content;
    const lc = nv.linhCan || {}; const lcDef = safe(() => ct.linhCan.get('linh_can.' + lc.pham), null);
    const tcDef = safe(() => ct.theChat.get(nv.theChat), null);
    const eff = fn('character/stats', 'effectiveStat');
    const cs = {}; for (const k of Object.keys(STAT_TEN)) cs[k] = Number(eff ? safe(() => eff(nv, k, ct), (nv.chiSo || {})[k]) : (nv.chiSo || {})[k]) || 0;
    return { nv, he: lc.he || [], lcTen: (lcDef && lcDef.ten) || ((LC_TEN[lc.pham] || lc.pham || '?') + ' linh căn'), tocDo: lcDef && lcDef.toc_do, tcDef, phanPhe: tcDef && tcDef.dac_tinh && Number(tcDef.dac_tinh.phan_phe), cs, cg: nv.canhGioi | 0 };
  }

  // ───── đồ đang có ─────
  function doDangCo(ctx) {
    const nv = ctx.run.nhanVat; const tui = nv.tuiDo || {};
    const km = (nv.kinhMach && nv.kinhMach.manh) || [];
    const ids = new Set(Object.keys(tui).filter((id) => tui[id] > 0));
    const tren = new Set(km.map((m) => m && m.item).filter(Boolean));
    return { tui: ids, km: tren, all: new Set([...ids, ...tren]), manh: km };
  }

  // ───── tỉ lệ tà trên kinh mạch ─────
  function tiLeTa(ctx, PT) {
    const ct = ctx.content; const manh = (ctx.run.nhanVat.kinhMach && ctx.run.nhanVat.kinhMach.manh) || [];
    let cp = 0, ta = 0; const taIds = [];
    for (const m of manh) { const it = m && safe(() => ct.items.get(m.item), null); if (!it || it.loai !== 'cong_phap') continue; const n = Math.max(1, Number(m.o || m.cells || (m.shape && m.shape.length) || 1) || 1); cp += n; if (laTa(it, PT)) { ta += n; taIds.push(it.id); } }
    return { cp, ta, r: cp ? ta / cp : 0, taIds };
  }

  // ───── chấm điểm từng phái tà theo tư chất ─────
  function chamPhai(ctx, T, PT, co) {
    const ct = ctx.content; const items = safe(() => [...ct.items.values()], []) || [];
    const kq = [];
    for (const p of PT) {
      const mon = items.filter((it) => KM_LOAI.has(it.loai) && (tagsOf(it).some((t) => p.tags.has(t)) || (phaiCua(it, PT) || {}).id === p.id));
      const dg = mon.map((it) => {
        const he = heOf(it); const hop = !he.length || he.some((h) => T.he.includes(h));
        const c0 = Number(it.canh_gioi == null ? 0 : it.canh_gioi); const d = c0 - T.cg;
        const gan = d >= -1 && d <= 1; const co1 = co.all.has(it.id);
        let w = (Number(it.pham_cap) || 1) * (hop ? 1 : 0.35);
        if (gan) w *= 1.0; else if (d > 1) w *= 0.25; else w *= 0.1;
        if (co1) w *= 2;
        return { it, hop, gan, co: co1, d, w };
      }).sort((a, b) => b.w - a.w);
      const top = dg.slice(0, 8); const diem = top.reduce((s, x) => s + x.w, 0);
      const hopN = mon.filter((it) => { const he = heOf(it); return !he.length || he.some((h) => T.he.includes(h)); }).length;
      const ganHop = dg.filter((x) => x.hop && x.gan);
      // thể chất: dac_tinh có nhắc tới phái / nhãn phái thì cộng
      const dt = JSON.stringify((T.tcDef && T.tcDef.dac_tinh) || {}); const tcHop = [p.id, ...p.tags].some((t) => t && dt.includes(String(t).replace(/^(school|tag)\./, '')));
      kq.push({ p, mon, dg, diem: diem * (tcHop ? 1.25 : 1), hopN, ganHop, coN: dg.filter((x) => x.co).length, tcHop });
    }
    return kq.sort((a, b) => b.diem - a.diem);
  }
  // điểm đường chính (món không tà, hợp hệ, gần cảnh giới) để so
  function diemChinh(ctx, T, PT, co) {
    const items = safe(() => [...ctx.content.items.values()], []) || [];
    return items.filter((it) => KM_LOAI.has(it.loai) && !laTa(it, PT)).map((it) => { const he = heOf(it); const hop = !he.length || he.some((h) => T.he.includes(h)); const d = Number(it.canh_gioi || 0) - T.cg; let w = (Number(it.pham_cap) || 1) * (hop ? 1 : 0.35) * (d >= -1 && d <= 1 ? 1 : d > 1 ? 0.25 : 0.1); if (co.all.has(it.id)) w *= 2; return w; }).sort((a, b) => b - a).slice(0, 8).reduce((s, x) => s + x, 0);
  }

  const laTangKinh = s => s?.kind === 'special' && s.from === 'tang_kinh_cac';
  const nguonCongPhap = s => s?.kind === 'sect_treasury' || laTangKinh(s);
  let SRC = null, SRC_CT = null;
  const nguon = (ctx, id) => { if (SRC_CT !== ctx.content) { const f = fn('content/itemSources', 'itemSources'); SRC = f ? safe(() => f(ctx.content), null) : null; SRC_CT = ctx.content; }
    const l = (SRC && SRC.get && SRC.get(id)) || []; return [...new Set(l.map((s) => laTangKinh(s) ? 'Tàng Kinh Các' : SRC_TEN[s.kind] || s.kind).filter(Boolean))].slice(0, 3).join(', '); };
  const tenCG = (cg) => { const f = fn('kernel/realms', 'tenCanhGioi'); return (f && safe(() => f(cg, 0), null)) || ('Cảnh giới ' + cg); };





  // ───── Mua về có thật sự nâng cấp không: so với đồ đang có (túi + kinh mạch) ─────
  const LOAI_TEN = { cong_phap: 'công pháp', phap_khi: 'pháp khí' };
  const CS_BD = [['toc_do', 'tu luyện', 1], ['dot_pha', 'đột phá', 100], ['khang_tam_ma', 'kháng tâm ma', 100], ['an_tuc', 'an tức (che ma khí)', 1]];
  const fmtCS = (k, v) => { const c = CS_BD.find((x) => x[0] === k); return c[2] === 100 ? '+' + Math.round(v * 100) + '%' : '+' + v; };
  function nangCap(it, kieu, ct, co, PT, T) {
    if (!it || co.all.has(it.id)) return null;
    const own = [...co.all].map((id) => safe(() => ct.items.get(id), null)).filter((x) => x && x.loai === it.loai);
    const hopHe = (x) => { const he = heOf(x); return !he.length || he.some((h) => T.he.includes(h)); };
    if (kieu === 'muc') { const pi = phaiCua(it, PT); const cung = own.filter((x) => pi && (phaiCua(x, PT) || {}).id === pi.id);
      if (!cung.length) return 'chưa có ' + (LOAI_TEN[it.loai] || it.loai) + ' nào của ' + (pi ? pi.ten : 'phái này');
      const tot = cung.sort((a, b) => (b.pham_cap || 0) - (a.pham_cap || 0) || (b.canh_gioi || 0) - (a.canh_gioi || 0))[0];
      if ((it.pham_cap || 0) > (tot.pham_cap || 0)) return 'phẩm ' + (PHAM[it.pham_cap] || it.pham_cap) + ' > ' + (PHAM[tot.pham_cap] || tot.pham_cap) + ' của ' + tot.ten;
      if ((it.pham_cap || 0) === (tot.pham_cap || 0) && (it.canh_gioi || 0) > (tot.canh_gioi || 0)) return 'cùng phẩm nhưng cảnh giới cao hơn ' + tot.ten;
      return null; }
    const b = it.bi_dong || {}; const ly = [];
    for (const [k, ten] of CS_BD) { if (!(b[k] > 0)) continue; let m = 0, mt = null; for (const x of own) { const v = (x.bi_dong || {})[k] || 0; if (v > m) { m = v; mt = x; } }
      if (b[k] > m) ly.push(ten + ' ' + fmtCS(k, b[k]) + (mt ? ' (đang có ' + fmtCS(k, m) + ' ở ' + mt.ten + ')' : ' (chưa có món nào)')); }
    if (ly.length) return ly.join(', ');
    if (!CS_BD.some(([k]) => b[k] > 0) && hopHe(it)) { const tot = own.filter(hopHe).sort((a, c) => (c.pham_cap || 0) - (a.pham_cap || 0))[0];
      if (!tot) return 'chưa có ' + (LOAI_TEN[it.loai] || it.loai) + ' hợp hệ'; if ((it.pham_cap || 0) > (tot.pham_cap || 0)) return 'phẩm ' + (PHAM[it.pham_cap] || it.pham_cap) + ' > ' + (PHAM[tot.pham_cap] || tot.pham_cap) + ' của ' + tot.ten; }
    return null;
  }

  // ───── Tông môn ma đạo hợp tư chất (world/faction.sectInfo của game) ─────
  const TANG = { dai_tong_mon: ['Đại tông', 1.2], tong_mon: ['Tông môn', 1], mon_phai: ['Tiểu môn', 0.8] };
  function tongPhuHop(ctx, T, PT, kq) {
    const W = C('world/faction'); if (typeof W.sectInfo !== 'function') return null;
    const td = new Map(); for (const e of (ctx.run.theGioi && ctx.run.theGioi.dangDien) || []) if (e.id === 'world.tong_mon_tuyen_do' && e.slot) td.set(e.slot, e);
    const tY = fn('world/travel', 'travelYears'); const cur = ctx.run.tongMon && ctx.run.tongMon.slot; const out = [];
    const maxD = Math.max(1, ...kq.map((x) => x.diem));
    for (const sl of ctx.world.slots || []) {
      const inf = safe(() => (ctx.world.info(sl.id).diaDanh || {}).loai === 'tong_mon' ? W.sectInfo(ctx, sl.id) : null, null); const p = inf && inf.place; if (!p) continue;
      const ma = !!(inf.evil || p.chinh_ma === 'ma'); if (!ma && sl.id !== cur) continue; if (p.an && sl.id !== cur && !(ctx.run.daKhamPha || []).includes(sl.id)) continue;
      const key = norm(p.phai || ''); const ph = PT.find((x) => khoaPhai(x) === key || norm(x.id) === 'school.' + key || norm(x.id) === key) || null;
      const k = ph && kq.find((x) => x.p.id === ph.id); const he = p.he || []; const heHop = he.filter((h) => T.he.includes(h));
      const tg = TANG[p.tang] || [p.tang || '', 1];
      let diem = (k ? k.diem / maxD : 0.3) * 100 * (heHop.length ? 1.3 : 1) * tg[1];
      const y = tY ? safe(() => tY(ctx, sl.id), null) : null; const t = td.get(sl.id);
      out.push({ slot: sl.id, ten: p.ten, ma, phai: ph ? ph.ten : (p.phai || '?'), he, heHop, tang: tg[0], diem, y, tuyen: t, laHT: sl.id === cur, hang: k ? kq.indexOf(k) + 1 : null });
    }
    return out.sort((a, b) => b.diem - a.diem);
  }

  // ───── Tàng kinh các / bảo khố tông môn: gợi ý mua ─────
  // Danh sách món lấy từ nguồn rơi của game (content/itemSources, Tàng Kinh Các và bảo khố). Giá cống hiến: dùng nếu nguồn có ghi.
  const giaCH = (s) => { for (const k of ['congHien', 'cong_hien', 'cost', 'gia', 'price']) if (typeof (s && s[k]) === 'number') return s[k]; return null; };
  function tangKinh(ctx, T, PT, best, co) {
    nguon(ctx, ''); if (!SRC || !SRC.forEach) return null;
    const ct = ctx.content; const tv = safe(() => ctx.run.tongMon && ctx.run.tongMon.slot && TT.game.tongMonView && TT.game.tongMonView(), null);
    const khoa = [tv && tv.ten, ctx.run.tongMon && ctx.run.tongMon.slot, ctx.run.tongMon && ctx.run.tongMon.id].filter(Boolean).map((x) => norm(x));
    const out = []; let dungTong = 0;
    SRC.forEach((l, id) => { const ss = (l || []).filter(nguonCongPhap); if (!ss.length) return; const it = safe(() => ct.items.get(id), null); if (!it || it.loai !== 'cong_phap') return;
      const cuaTong = khoa.length && ss.some((s) => khoa.some((k) => norm(JSON.stringify(s)).includes(k))); if (cuaTong) dungTong++;
      out.push({ it, cuaTong, gia: ss.map(giaCH).find((x) => x != null) }); });
    const loc = dungTong ? out.filter((x) => x.cuaTong) : out;
    const cg = T.cg; const hopHe = (it) => { const he = heOf(it); return !he.length || he.some((h) => T.he.includes(h)); };
    const muc = [], bd = [];
    for (const x of loc) { if (co.all.has(x.it.id)) continue; const it = x.it; const c0 = Number(it.canh_gioi || 0); const ta = laTa(it, PT);
      const laPhai = ta && best && (phaiCua(it, PT) || {}).id === best.p.id;
      if (laPhai && hopHe(it) && c0 >= cg - 1) { muc.push({ ...x, why: 'đúng phái ' + best.p.ten + ', hợp hệ' }); continue; }
      if (c0 > cg) continue; const b = it.bi_dong || {};
      const loi = []; if (b.toc_do) loi.push('tu luyện +' + b.toc_do); if (b.dot_pha) loi.push('đột phá +' + Math.round(b.dot_pha * 100) + '%'); if (b.khang_tam_ma) loi.push('kháng tâm ma +' + Math.round(b.khang_tam_ma * 100) + '%'); if (b.an_tuc) loi.push('an tức +' + b.an_tuc);
      if (!loi.length && !(hopHe(it) && c0 >= cg - 1)) continue;
      const w = (Number(it.pham_cap) || 1) * (hopHe(it) ? 1 : 0.4) * (1 + (b.toc_do || 0) / 10 + (b.dot_pha || 0) * 5 + (b.khang_tam_ma || 0) * 3) * (c0 >= cg - 1 ? 1 : 0.5);
      bd.push({ ...x, w, why: (loi.length ? loi.join(', ') : 'công pháp hợp hệ quanh cảnh giới') + (ta ? ' · món tà phái khác' : '') }); }
    muc.sort((a, b) => (Number(a.it.canh_gioi) || 0) - (Number(b.it.canh_gioi) || 0) || (b.it.pham_cap || 0) - (a.it.pham_cap || 0));
    bd.sort((a, b) => b.w - a.w);
    return { tv, dungTong, tong: out.length, muc: muc.slice(0, 5), bd: bd.slice(0, 5), ch: Number(ctx.run.nhanVat.congHien) || 0 };
  }

  // ───── Tô nổi bật món hợp ma tu trong giao diện game ─────
  // Không sửa chữ của game: chỉ gắn thuộc tính data-mtcn lên phần tử chứa tên món, CSS vẽ viền + nhãn.
  const HL = { tk: null, best: null, map: new Map(), names: [], ver: 0, obs: null, raf: 0, ctxRun: null };
  const MUC_HL = { a: ['#b8322a', '★ '], sau: ['#b8322a', '🎯 '], bd: ['#c98a00', '🪜 '], b: ['#d0584f', ''], c: ['#7b3fa0', ''], lt: ['#2f7a8a', ''] };
  function capNhatHL(ctx, kq) {
    const ct = ctx.content; const PT = phaiTa(ct); const T = tuChat(ctx); const m = new Map(); const co = doDangCo(ctx);
    const best = kq && kq[0]; const bestP = best && best.p; const items = safe(() => [...ct.items.values()], []) || [];
    const dat = (it, muc, nhan) => { const k = norm(it.ten).trim(); const cu = m.get(k); if (!cu || RANK[cu.muc] < RANK[muc]) m.set(k, { muc, nhan, id: it.id }); };
    for (const it of items) {
      if (!it || !it.ten) continue;
      if (laLiemTuc(it)) { dat(it, 'lt', 'Liễm tức: che ma khí ở nơi đông người'); continue; }
      if (!laTa(it, PT)) continue;
      const p = phaiCua(it, PT);
      const he = heOf(it); const hop = !he.length || he.some((h) => T.he.includes(h)); const d = Number(it.canh_gioi || 0) - T.cg;
      if (bestP && p && p.id === bestP.id) {
        const nc = co.all.has(it.id) ? null : nangCap(it, 'muc', ct, co, PT, T);
        if (hop && d >= -1 && d <= 1) { if (co.tui.has(it.id) && !co.km.has(it.id)) dat(it, 'a', 'Đang có trong túi: đặt lên kinh mạch · ' + p.ten + ', hợp linh căn'); else if (nc) dat(it, 'a', 'Nên tìm ngay · ' + p.ten + ', hợp linh căn · nâng cấp: ' + nc); }
        else if (hop && d > 1) { if (nc) dat(it, 'sau', 'Mục tiêu cảnh giới sau · ' + p.ten + ', hợp linh căn · ' + nc); }
        else if (CFG.toMuc !== 'phai') dat(it, 'b', p.ten + ' (phái gợi ý) · ' + (hop ? 'cảnh giới đã thấp' : 'khác hệ linh căn'));
      } else if (CFG.toMuc !== 'phai') dat(it, 'c', 'Món tà' + (p ? ' · ' + p.ten : ' (tà chung)'));
    }
    const tk = bestP ? tangKinh(ctx, T, PT, best, co) : null; HL.tk = tk;
    if (tk) { for (const x of tk.bd) { const nc = nangCap(x.it, 'bd', ct, co, PT, T); if (nc) dat(x.it, 'bd', 'Bàn đạp tạm thời (Tàng kinh các) · hơn đồ hiện có: ' + nc); } for (const x of tk.muc) { const nc = nangCap(x.it, 'muc', ct, co, PT, T); if (nc) dat(x.it, 'a', 'Mục tiêu lâu dài (Tàng kinh các) · ' + x.why + ' · nâng cấp: ' + nc); } }
    if (T.cs.tam_ma >= 30) for (const it of items) { const b0 = it && it.bi_dong; if (b0 && b0.khang_tam_ma > 0 && Number(it.canh_gioi || 0) <= T.cg) { const nc = nangCap(it, 'bd', ct, co, PT, T); if (nc && /kháng tâm ma/.test(nc)) dat(it, 'bd', 'Tâm ma đang cao · ' + nc); } }
    HL.allTen = new Map(); HL.allId = new Map(); for (const it of items) if (it && it.ten) { HL.allTen.set(norm(it.ten).trim(), it); HL.allId.set(it.id, it); }
    HL.ctxT = T; HL.PT = PT; HL.bestK = best; HL.co = co;
    HL.ids = new Map([...m.values()].map((v) => [v.id, v]));
    HL.map = m; HL.names = [...m.keys()].filter((n) => n.length >= 4).sort((a, b) => b.length - a.length); HL.ver++; HL.ctxRun = ctx.run;
    if (CFG.to) { xoaHL(); quetHL(document.body); safe(quetTangKinh); }
  }
  function cssHL() { if (document.getElementById('mtcn-css')) return; const st = document.createElement('style'); st.id = 'mtcn-css';
    st.textContent = Object.entries(MUC_HL).map(([k, [c, sao]]) => '[data-mtcn="' + k + '"]{outline:2px ' + (k === 'sau' || k === 'b' ? 'dashed' : 'solid') + ' ' + c + ' !important;outline-offset:1px;border-radius:4px;' + (k === 'a' ? 'box-shadow:0 0 6px ' + c + ';' : '') + '}' + (sao ? '[data-mtcn="' + k + '"]::before{content:"' + sao + '";color:' + c + ';font-weight:700}' : '')).join('\n');
    st.textContent += '\n[data-mtcn-rel]{position:relative}\n' + Object.entries(MUC_HL).map(([k, [c, sao]]) => '[data-mtcn-o="' + k + '"]{outline:3px ' + (k === 'sau' || k === 'b' ? 'dashed' : 'solid') + ' ' + c + ' !important;outline-offset:-2px;' + (k === 'a' ? 'box-shadow:inset 0 0 10px ' + c + ',0 0 6px ' + c + ' !important;' : '') + '}[data-mtcn-o="' + k + '"]::after{content:"' + ((sao || '☯').trim()) + '";position:absolute;top:1px;left:1px;font-size:11px;line-height:14px;padding:0 2px;border-radius:3px;background:' + c + ';color:#fff;z-index:5;pointer-events:none}').join('\n');
    document.head.append(st); }
  const xoaHL = () => { for (const e of document.querySelectorAll('[data-mtcn],[data-mtcn-o]')) { e.removeAttribute('data-mtcn'); e.removeAttribute('data-mtcn-o'); e.removeAttribute('data-mtcn-rel'); if (e.getAttribute('data-mtcn-tip')) { e.removeAttribute('title'); e.removeAttribute('data-mtcn-tip'); } } };
  const boSo = (s) => s.replace(/\s*([x×]\s*\d+|\(\d+\)|\d+)\s*$/, '').trim();
  const RANK = { a: 6, sau: 5, bd: 4, b: 3, lt: 2, c: 1 };
  function danh(e, inf) { if (!e || e.closest('[data-mtcn-skip]')) return; const cu = e.getAttribute('data-mtcn'); if (cu && RANK[cu] >= RANK[inf.muc]) return;
    e.setAttribute('data-mtcn', inf.muc); if (!e.getAttribute('title') || e.getAttribute('data-mtcn-tip')) { e.setAttribute('title', '☯ ' + inf.nhan); e.setAttribute('data-mtcn-tip', '1'); } }
  // ô / thẻ chứa món: tổ tiên gần nhất có icon (img, svg, canvas, ảnh nền) mà chữ bên trong không dài hơn tên món quá nhiều
  const coIcon = (e) => !!(e.querySelector && e.querySelector('img,svg,canvas,picture,[style*="background-image"],[style*="background: url"],[style*="background:url"]')) || /url\(/.test(e.getAttribute && e.getAttribute('style') || '');
  function timO(p, dai) { let e = p, o = coIcon(p) ? p : null;
    for (let i = 0; i < 5; i++) { e = e.parentElement; if (!e || e === document.body || e.closest('[data-mtcn-skip]')) break; if (o) break; if ((e.textContent || '').trim().length > dai + 60) break; if (coIcon(e)) o = e; }
    return o; }
  function danhO(o, inf) { if (!o || o.closest('[data-mtcn-skip]')) return; const cu = o.getAttribute('data-mtcn-o'); if (cu && RANK[cu] >= RANK[inf.muc]) return;
    o.setAttribute('data-mtcn-o', inf.muc); if (safe(() => getComputedStyle(o).position, 'static') === 'static') o.setAttribute('data-mtcn-rel', '1');
    if (!o.getAttribute('title') || o.getAttribute('data-mtcn-tip')) { o.setAttribute('title', '☯ ' + inf.nhan); o.setAttribute('data-mtcn-tip', '1'); } }
  // tên món: có ô chứa icon thì viền cả ô, không thì viền chữ
  const danhTen = (p, inf, dai) => { const o = timO(p, dai); if (o) danhO(o, inf); else danh(p, inf); };
  function quetHL(root) {
    if (!CFG.to || !HL.map.size || !root) return; cssHL();
    const host = root.nodeType === 3 ? root.parentNode : root; if (!host || !host.ownerDocument || (host.closest && host.closest('[data-mtcn-skip]'))) return;
    const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); let n, dem = 0;
    while ((n = w.nextNode()) && dem < 20000) { dem++; const p = n.parentElement; if (!p || /^(OPTION|SELECT|TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName) || p.closest('[data-mtcn-skip]')) continue;
      const t = norm(n.data).trim(); if (t.length < 4) continue;
      const inf = HL.map.get(t) || HL.map.get(boSo(t)); if (inf) { danhTen(p, inf, t.length); continue; }
      if (t.length > 8 && t.length < 400 && p.closest('.lua-chon-hang,.lua-chon-nut,[role="dialog"],[role="tooltip"]')) { const k = HL.names.find((x) => t.includes(x)); if (k) danh(p, HL.map.get(k)); } }
    // chỗ chỉ có icon: nhận món qua alt, title, aria-label hoặc data-id / data-item
    const ds = host.querySelectorAll ? [host, ...host.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id],[data-mon],[data-key]')] : [];
    for (const e of ds.slice(0, 5000)) { if (!e.getAttribute || e.getAttribute('data-mtcn-tip') || e.closest('[data-mtcn-skip]')) continue;
      let inf = null;
      for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { const t = norm(v).trim(); inf = HL.map.get(t) || HL.map.get(boSo(t)) || HL.map.get(norm(v.split(/\n| [-·|] /)[0]).trim()); if (inf) break; } }
      if (!inf && HL.ids) for (const a of ['data-id', 'data-item', 'data-item-id', 'data-mon', 'data-key']) { const v = e.getAttribute(a); if (v && HL.ids.has(v)) { inf = HL.ids.get(v); break; } }
      if (!inf) continue;
      const tg = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? (e.parentElement || e) : e; danhO(tg, inf); } }

  // ───── Tàng Kinh Các thật trên màn hình: chấm đúng các món đang bày, đọc giá CH trên ô ─────
  const nhanMon = (e) => { for (const a of ['alt', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { const t = norm(v).trim(); const it = HL.allTen.get(t) || HL.allTen.get(boSo(t)) || HL.allTen.get(norm(v.split(/\n| [-·|] /)[0]).trim()); if (it) return it; } }
    for (const a of ['data-id', 'data-item', 'data-item-id', 'data-mon', 'data-key']) { const v = e.getAttribute(a); if (v && HL.allId.has(v)) return HL.allId.get(v); } return null; };
  const oCuaMon = (e) => { let o = /^(IMG|svg|CANVAS|PICTURE)$/i.test(e.tagName) ? e.parentElement : e; for (let i = 0; i < 4 && o && o.parentElement; i++) { if (/\d\s*CH\b/i.test(o.textContent || '')) return o; if ((o.parentElement.textContent || '').length > 40) break; o = o.parentElement; } return /^(IMG|svg)$/i.test(e.tagName) ? e.parentElement : e; };
  // code game 0.3.2: Tàng Kinh Các là một tiệm (game.shopView(): currency 'cong_hien', offers[{itemId, unitPrice, owned, lockedReason}], wallet);
  // ô món là .ui-item-tile có aria-label = tên món, giá nằm ở .ui-item-tile-footer
  function tuShop() {
    const v = safe(() => TT.game.shopView && TT.game.shopView(), null); if (!v || v.currency !== 'cong_hien' || !Array.isArray(v.offers) || !v.offers.length) return null;
    const ct = safe(() => TT.game.readCtx().content, null); if (!ct) return null;
    const tiles = new Map(); for (const t of document.querySelectorAll('.ui-trade .ui-item-tile[aria-label], .ui-item-grid .ui-item-tile[aria-label]')) { const k = norm(t.getAttribute('aria-label')).trim(); if (!tiles.has(k)) tiles.set(k, t); }
    const ds = []; for (const o of v.offers) { const it = safe(() => ct.items.get(o.itemId), null); if (!it) continue; const tile = tiles.get(norm(it.ten).trim()); if (!tile) continue; ds.push({ it, o: tile, gia: typeof o.unitPrice === 'number' ? o.unitPrice : null, khoa: o.lockedReason }); }
    return { ds, ch: Number(v.wallet) || 0, ten: v.title };
  }
  function quetTangKinh() {
    if (!HL.allTen || !HL.ctxT) return; const sv = tuShop(); if (sv && sv.ds.length) return chamKho(sv.ds, sv.ch);
    const tieuDe = [...document.querySelectorAll('h1,h2,h3,h4,div,span')].find((e) => e.childElementCount === 0 && norm(e.textContent).trim() === 'tang kinh cac' && !e.closest('[data-mtcn-skip]'));
    if (!tieuDe) return; let root = tieuDe; for (let i = 0; i < 8 && root.parentElement; i++) { root = root.parentElement; if (root.querySelectorAll('img,[style*="background-image"]').length >= 4) break; }
    const seen = new Set(); const ds = [];
    for (const e of root.querySelectorAll('img[alt],[title],[aria-label],[data-id],[data-item],[data-item-id],[data-mon],[data-key]')) { if (e.getAttribute('data-mtcn-tip') && e.tagName !== 'IMG') continue; const it = nhanMon(e); if (!it || seen.has(it.id)) continue; seen.add(it.id);
      const o = oCuaMon(e); const m = /([\d.,]+)\s*CH\b/i.exec(o.textContent || ''); ds.push({ it, o, gia: m ? Number(m[1].replace(/[.,]/g, '')) : null }); }
    if (!ds.length) return;
    const mh = /([\d.,]+)\s*CH\b/i.exec(root.textContent.slice(0, 200)); const ch = mh ? Number(mh[1].replace(/[.,]/g, '')) : (Number(safe(() => TT.state().run.nhanVat.congHien, 0)) || 0);
    return chamKho(ds, ch);
  }
  function chamKho(ds, ch) {
    const T = HL.ctxT; const PT = HL.PT; const best = HL.bestK; const co = HL.co || { all: new Set() };
    const taN = ds.filter((x) => laTa(x.it, PT)).length; const tongTen = safe(() => TT.game.tongMonView().ten, null);
    if (taN / ds.length >= 0.5 && tongTen && CFG.tongMa !== tongTen) { CFG.tongMa = tongTen; saveCfg(); }
    const hopHe = (it) => { const he = heOf(it); return !he.length || he.some((h) => T.he.includes(h)); };
    const muc = [], bd = [];
    for (const x of ds) { const it = x.it; if (co.all.has(it.id) || !['cong_phap', 'phap_khi'].includes(it.loai)) continue; const c0 = Number(it.canh_gioi || 0);
      if (best && (phaiCua(it, PT) || {}).id === best.p.id && hopHe(it) && c0 >= T.cg - 1) { muc.push({ ...x, w: (it.pham_cap || 1) * (c0 <= T.cg + 1 ? 2 : 1), why: 'đúng phái ' + best.p.ten + ', hợp hệ' }); continue; }
      if (c0 > T.cg) continue; const b = it.bi_dong || {}; const loi = []; if (b.toc_do) loi.push('tu luyện +' + b.toc_do); if (b.dot_pha) loi.push('đột phá +' + Math.round(b.dot_pha * 100) + '%'); if (b.khang_tam_ma) loi.push('kháng tâm ma +' + Math.round(b.khang_tam_ma * 100) + '%'); if (b.an_tuc) loi.push('an tức +' + b.an_tuc);
      const w = (Number(it.pham_cap) || 1) * (hopHe(it) ? 1 : 0.4) * (1 + (b.toc_do || 0) / 10 + (b.dot_pha || 0) * 5 + (b.khang_tam_ma || 0) * 3) * (c0 >= T.cg - 1 ? 1 : 0.5) * (x.gia != null && x.gia <= ch ? 1.3 : 1);
      if (loi.length || (hopHe(it) && c0 >= T.cg - 1)) bd.push({ ...x, w, why: (loi.length ? loi.join(', ') : 'hợp hệ, đúng cảnh giới') }); }
    const ctT = safe(() => TT.game.readCtx().content, null);
    for (const L of [muc, bd]) for (let i = L.length - 1; i >= 0; i--) { const nc = ctT && nangCap(L[i].it, L === muc ? 'muc' : 'bd', ctT, co, PT, T); if (nc) L[i].nc = nc; else L.splice(i, 1); }
    muc.sort((a, b) => b.w - a.w); bd.sort((a, b) => b.w - a.w);
    const giaTxt = (x) => (x.gia != null ? (x.gia <= ch ? ' · đủ CH' : ' · thiếu ' + (x.gia - ch) + ' CH') : '');
    for (const x of ds) for (const e of [x.o, ...x.o.querySelectorAll('[data-mtcn],[data-mtcn-o]')]) { e.removeAttribute('data-mtcn'); e.removeAttribute('data-mtcn-o'); if (e.getAttribute('data-mtcn-tip')) { e.removeAttribute('title'); e.removeAttribute('data-mtcn-tip'); } }
    for (const x of []) { x.o.removeAttribute('data-mtcn-o'); if (x.o.getAttribute('data-mtcn-tip')) { x.o.removeAttribute('title'); x.o.removeAttribute('data-mtcn-tip'); } }
    for (const x of muc.slice(0, 3)) danhO(x.o, { muc: Number(x.it.canh_gioi || 0) > T.cg + 1 ? 'sau' : 'a', nhan: 'Mục tiêu lâu dài · ' + x.it.ten + ' · ' + x.why + ' · nâng cấp: ' + x.nc + giaTxt(x) });
    for (const x of bd.slice(0, 3)) danhO(x.o, { muc: 'bd', nhan: 'Bàn đạp tạm thời · ' + x.it.ten + ' · hơn đồ hiện có: ' + x.nc + giaTxt(x) });
    HL.tkDom = { ten: tongTen, ch, n: ds.length, taN, muc: muc.slice(0, 3), bd: bd.slice(0, 3), luc: Date.now(), mau: ds.slice(0, 12).map((x) => ({ id: x.it.id, ten: x.it.ten, tag: x.it.tag, he: x.it.he, cg: x.it.canh_gioi, gia: x.gia, phai: safe(() => (phaiCua(x.it, PT) || {}).id, null), ta: laTa(x.it, PT) })) };
  }
  function batHL() {
    if (HL.obs || !window.MutationObserver) return; const q = new Set();
    HL.obs = new MutationObserver((ms) => { if (!CFG.to) return; for (const m of ms) { if (m.type === 'characterData') q.add(m.target); for (const x of m.addedNodes) q.add(x); }
      if (q.size && !HL.raf) HL.raf = requestAnimationFrame(() => { HL.raf = 0; const ds = [...q].filter((x) => x.isConnected); q.clear(); for (const x of ds) safe(() => quetHL(x)); safe(quetTangKinh); }); });
    HL.obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    // khi kiếp đổi (đồ, cảnh giới) thì tính lại phái gợi ý; tối đa 1 lần / 5 giây
    setInterval(() => safe(() => { if (!CFG.to) return; const r = safe(() => TT.state().run, null); if (!r || r === HL.ctxRun) return; const ctx = ctxNow(); if (!ctx) return;
      const PT = phaiTa(ctx.content); if (!PT.length) return; const T = tuChat(ctx); capNhatHL(ctx, chamPhai(ctx, T, PT, doDangCo(ctx))); }), 5000);
  }

  // ───── UI ─────
  const el = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const S = { card: 'border:1px solid #c9b48a;border-radius:8px;padding:8px 10px;background:rgba(255,250,240,.6);display:grid;gap:4px', h: 'font-weight:700;color:#5a2a1a;font-size:14px', sub: 'font-size:12px;color:#7a6a58', t: 'font-size:13px', do: 'font-size:13px;color:#b8322a', xanh: 'font-size:13px;color:#2f7a3a', vang: 'font-size:13px;color:#a06a00' };
  const btn = (t, f) => { const b = el('button', 'padding:4px 10px;border-radius:6px;border:1px solid #a8916a;background:#f3e6c8;cursor:pointer;font-size:13px', t); b.onclick = f; return b; };
  const card = (title) => { const c = el('div', S.card); if (title) c.append(el('div', S.h, title)); return c; };
  const ln = (c, t, css) => { c.append(el('div', css || S.t, t)); };
  const pct = (x) => Math.round(x * 100) + '%';

  function render(host) {
    host.replaceChildren();
    const wrap = el('div', 'display:grid;gap:8px;padding:6px;max-width:560px;font-family:inherit'); wrap.setAttribute('data-mtcn-skip', '1'); host.append(wrap);
    const top = el('div', 'display:flex;gap:6px;align-items:center'); top.append(el('div', S.h + ';flex:1', '☯ Ma Tu Chỉ Nam ' + VER), btn('⟳ Làm mới', () => render(host)), btn('🩺 Chẩn đoán', () => chanDoan(wrap))); wrap.append(top);
    const ctx = ctxNow(); if (!ctx) { wrap.append(el('div', S.sub, 'Vào kiếp rồi mở lại để xem lộ trình ma tu theo tư chất.')); return; }
    const ct = ctx.content; const PT = phaiTa(ct); const T = tuChat(ctx); const co = doDangCo(ctx); const nv = T.nv;

    // 1. Tư chất
    const c1 = card('🧬 Tư chất');
    ln(c1, 'Linh căn: ' + T.lcTen + ' · hệ ' + (T.he.map((h) => HE_TEN[h] || h).join(', ') || 'vô hệ') + (T.tocDo ? ' · tu luyện ×' + T.tocDo : ''));
    if (T.tcDef) ln(c1, 'Thể chất: ' + (T.tcDef.ten || nv.theChat) + (T.tcDef.mo_ta ? ' · ' + T.tcDef.mo_ta : ''));
    ln(c1, Object.keys(STAT_TEN).map((k) => STAT_TEN[k] + ' ' + Math.round(T.cs[k])).join(' · '), S.sub);
    const st = safe(() => { const f = fn('character/path', 'styleOf'); const id = f && f(nv); const s0 = id && moiPhai(ct).find((x) => x.id === id || x.id === 'school.' + id); return s0 ? s0.ten : id; }, null);
    ln(c1, 'Cảnh giới: ' + tenCG(T.cg) + ' · đường hiện tại: ' + ({ chinh: 'chính đạo', ta: 'tà / ma đạo' }[nv.path] || nv.path || 'chưa rõ') + (st ? ' · game xếp vào phái: ' + st : ''));
    wrap.append(c1);

    // 2. Nên đi ma tu không
    const c2 = card('⚖ Có nên đi ma tu?');
    if (!PT.length) { ln(c2, 'Không nhận ra phái tà nào trong dữ liệu game (content.schools). Bấm 🩺 Chẩn đoán, chép kết quả gửi người làm mod.', S.do); wrap.append(c2); return; }
    const kq = chamPhai(ctx, T, PT, co); const best = kq[0]; const dChinh = diemChinh(ctx, T, PT, co);
    if (T.phanPhe > 1) ln(c2, '⚠ Thể chất phản phệ ×' + T.phanPhe + ' với công pháp tà. Đi ma tu sẽ chịu thiệt nặng, cân nhắc kỹ.', S.do);
    const tiSo = dChinh ? best.diem / dChinh : 9;
    ln(c2, 'Điểm phái tà tốt nhất (' + best.p.ten + '): ' + best.diem.toFixed(1) + ' · đường chính: ' + dChinh.toFixed(1) + ' → ' + (tiSo >= 1.1 ? 'ma tu có lợi hơn với tư chất này.' : tiSo >= 0.85 ? 'hai đường ngang nhau, chọn theo đồ đang có.' : 'đường chính đang mạnh hơn; ma tu chỉ nên đi nếu muốn lối chơi tà.'), tiSo >= 1.1 ? S.xanh : tiSo >= 0.85 ? S.vang : S.t);
    ln(c2, 'Điểm = tổng 8 món kinh mạch tốt nhất: phẩm × hợp hệ linh căn × gần cảnh giới, món đã có ×2' + (best.tcHop ? ', thể chất nhắc tới phái ×1.25' : '') + '. Wiki không nói phái nào hợp chỉ số nào nên mod không đoán.', S.sub);
    wrap.append(c2);

    // 3. Xếp hạng phái
    const c3 = card('🩸 Xếp hạng phái tà cho nhân vật này');
    kq.forEach((x, i) => ln(c3, (i === 0 ? '👉 ' : (i + 1) + '. ') + x.p.ten + ' · điểm ' + x.diem.toFixed(1) + ' · ' + x.hopN + '/' + x.mon.length + ' món hợp hệ · ' + x.ganHop.length + ' món hợp hệ quanh cảnh giới · đang có ' + x.coN, i === 0 ? S.xanh : S.t));
    wrap.append(c3);
    HL.best = best.p.id;

    // 3c. Tông môn ma đạo hợp tư chất
    const tl0 = tongPhuHop(ctx, T, PT, kq); const c3c = card('🏯 Tông môn ma đạo hợp tư chất');
    if (!tl0) ln(c3c, 'Game không cho đọc thông tin tông môn (world/faction.sectInfo).', S.sub);
    else {
      const maL = tl0.filter((x) => x.ma); const ht = tl0.find((x) => x.laHT); const tot = maL[0];
      const mo = (x) => x.ten + ' · ' + x.tang + ' · phái ' + x.phai + (x.hang ? ' (hạng ' + x.hang + ' với bạn)' : '') + ' · hệ ' + (x.he.map((h) => HE_TEN[h] || h).join(', ') || '?') + (x.heHop.length ? ' ✓ trùng linh căn' : '') + ' · điểm ' + Math.round(x.diem) + (x.y != null ? ' · đi ' + (x.y < 0.05 ? 'tại đây' : x.y.toFixed(1) + ' năm') : '') + (x.tuyen ? ' · 🟢 đang tuyển tới năm ' + Math.floor(x.tuyen.denNam) : '');
      if (!maL.length) ln(c3c, 'Chưa thấy tông ma đạo nào trên bản đồ đã biết.', S.sub);
      maL.slice(0, 5).forEach((x, i) => ln(c3c, (i === 0 ? '👉 ' : (i + 1) + '. ') + mo(x) + (x.laHT ? ' · ← tông hiện tại' : ''), i === 0 ? S.xanh : x.laHT ? S.vang : S.t));
      if (ht && tot && tot !== ht) { const ch = Math.round((tot.diem - ht.diem) / Math.max(1, ht.diem) * 100); ln(c3c, 'So với tông hiện tại (' + ht.ten + ', điểm ' + Math.round(ht.diem) + '): ' + tot.ten + ' hơn ~' + ch + '%. ' + (ch < 20 ? 'Chênh ít, không đáng bỏ tông (bỏ tông có thể mất cống hiến, bậc; mod chưa kiểm luật này).' : 'Chênh nhiều, cân nhắc chuyển khi tới kỳ tuyển. Bỏ tông có thể mất cống hiến và bậc (mod chưa kiểm luật này).'), ch < 20 ? S.sub : S.vang); }
      else if (ht && tot === ht) ln(c3c, 'Tông hiện tại (' + ht.ten + ') đã là lựa chọn tốt nhất trong các tông đã biết.', S.xanh);
      ln(c3c, 'Điểm = điểm phái của tông với tư chất của bạn × hệ tông trùng linh căn (×1.3) × quy mô (Đại tông ×1.2, Tiểu môn ×0.8). Gia nhập: tới tông đúng kỳ tuyển (🟢); Phàm nhân / Luyện Khí thi vào. Kho Tàng Kinh Các của tông khác không đọc được từ dữ liệu, chỉ thấy khi đứng trong tông đó. Tông ẩn chưa khám phá không hiện.', S.sub);
    }
    wrap.append(c3c);
    const c3b = card('🖍 Tô nổi bật trong giao diện game');
    const r0 = el('div', 'display:flex;gap:6px;flex-wrap:wrap');
    const nut = (v, t) => btn((CFG.to && CFG.toMuc === v ? '● ' : '○ ') + t, () => { CFG.to = true; CFG.toMuc = v; saveCfg(); render(host); });
    r0.append(nut('tat_ca', 'Mọi đồ tà + liễm tức'), nut('phai', 'Chỉ phái ' + best.p.ten + ' + liễm tức'), btn((CFG.to ? '○' : '●') + ' Tắt', () => { CFG.to = false; saveCfg(); xoaHL(); render(host); }));
    c3b.append(r0);
    const leg = [['a', '★ Mua về là nâng cấp: nên tìm ngay / mục tiêu ở Tàng kinh các / món trong túi cần đặt lên kinh mạch (phái ' + best.p.ten + ', hợp hệ)'], ['sau', '🎯 Mục tiêu cảnh giới sau (nét đứt)'], ['bd', '🪜 Bàn đạp tạm thời, món kháng tâm ma khi tâm ma cao'], ['b', 'Phái ' + best.p.ten + ' nhưng khác hệ hoặc đã thấp (nét đứt)'], ['lt', 'Liễm tức'], ['c', 'Món tà phái khác (chỉ khi chọn "Mọi đồ tà")']];
    for (const [k, t] of leg) { const d = el('div', 'font-size:12px;padding:1px 6px;border-radius:4px;outline:2px ' + (k === 'sau' || k === 'b' ? 'dashed' : 'solid') + ' ' + MUC_HL[k][0] + ';margin:3px 2px', t); c3b.append(d); }
    ln(c3b, 'Món có icon thì viền cả ô kèm nhãn nhỏ ở góc (★ 🎯 🪜 ☯); chỗ chỉ có chữ thì viền chữ; chỗ chỉ có icon thì nhận món qua chú thích của icon. Áp dụng ở túi đồ, tiệm, Tàng kinh các, kinh mạch, rơi đồ, lựa chọn sự kiện. Chỉ viền món mua về thật sự hơn đồ đang có (túi + kinh mạch); rê chuột để xem hơn ở điểm nào. Phần game vẽ bằng canvas (bản đồ) thì không tô được.', S.sub);
    wrap.append(c3b);

    // 4. Lộ trình phái tốt nhất
    const c4 = card('🗺 Lộ trình ' + best.p.ten);
    const coRoi = best.dg.filter((x) => x.co);
    if (coRoi.length) ln(c4, 'Đã có: ' + coRoi.slice(0, 6).map((x) => x.it.ten).join(', ') + (coRoi.some((x) => !co.km.has(x.it.id)) ? ' · món trong túi đặt lên kinh mạch' : ''), S.xanh);
    const canTim = best.dg.filter((x) => !x.co && x.hop && x.d >= -1 && x.d <= 1).slice(0, 6);
    if (canTim.length) { ln(c4, '★ Nên tìm ngay (hợp hệ, quanh cảnh giới):'); for (const x of canTim) ln(c4, '• ' + x.it.ten + ' · ' + (PHAM[x.it.pham_cap] || x.it.pham_cap) + ' phẩm · ' + (x.it.loai === 'cong_phap' ? 'công pháp' : 'pháp khí') + ' · ' + tenCG(x.it.canh_gioi | 0).replace(/ Sơ kỳ$/, '') + (heOf(x.it).length ? ' · hệ ' + heOf(x.it).map((h) => HE_TEN[h] || h).join(',') : '') + ((() => { const n = nguon(ctx, x.it.id); return n ? ' · ' + n : ''; })()), S.sub); }
    const sau = best.dg.filter((x) => x.hop && x.d > 1).sort((a, b) => a.d - b.d || b.it.pham_cap - a.it.pham_cap).slice(0, 4);
    if (sau.length) ln(c4, '🎯 Mục tiêu cảnh giới sau: ' + sau.map((x) => x.it.ten + ' (' + tenCG(x.it.canh_gioi | 0).replace(/ Sơ kỳ$/, '') + ')').join(', '), S.sub);
    if (!coRoi.length && !canTim.length) ln(c4, 'Chưa thấy món hợp hệ quanh cảnh giới. Xem phái xếp thứ 2 hoặc chờ lên cảnh giới.', S.vang);
    wrap.append(c4);


    // 4b. Tàng kinh các
    const tk = tangKinh(ctx, T, PT, best, co); const c4b = card('📚 Tàng kinh các / bảo khố tông môn');
    if (!tk || !tk.tong) ln(c4b, 'Game không ghi món nào có nguồn Tàng Kinh Các hoặc bảo khố, hoặc chưa đọc được nguồn rơi.', S.sub);
    else {
      ln(c4b, (tk.tv ? 'Tông: ' + (tk.tv.ten || '?') + ' · ' : 'Chưa vào tông · ') + 'cống hiến đang có: ' + Math.round(tk.ch) + (tk.tv && !tk.dungTong ? ' · không tách được kho riêng của tông này, đang xét kho mọi tông' : ''), S.sub);
      const gl = (x) => x.it.ten + ' · ' + (PHAM[x.it.pham_cap] || x.it.pham_cap) + ' phẩm · ' + tenCG(x.it.canh_gioi | 0).replace(/ Sơ kỳ$/, '') + (x.gia != null ? ' · ' + x.gia + ' cống hiến' + (tk.ch < x.gia ? ' (thiếu ' + Math.round(x.gia - tk.ch) + ')' : ' (đủ)') : '') + ' · ' + x.why;
      if (tk.muc.length) { ln(c4b, '★ Mục tiêu lâu dài (giữ khi lên cảnh giới):', S.xanh); tk.muc.forEach((x) => ln(c4b, '• ' + gl(x), S.sub)); }
      if (tk.bd.length) { ln(c4b, '🪜 Bàn đạp tạm thời (dùng tới khi có món phái, rồi thay):', S.vang); tk.bd.forEach((x) => ln(c4b, '• ' + gl(x), S.sub)); }
      if (!tk.muc.length && !tk.bd.length) ln(c4b, 'Kho không có món đáng mua cho cảnh giới này.', S.sub);
      ln(c4b, 'Lưu ý: món bàn đạp không tà vẫn chiếm ô công pháp. Giữ ô tà từ 1/3 số ô đã thông trở lên nếu muốn giữ đường tà tu. Cần thêm cống hiến thì bật 🏯 Tự Tông Vụ ở mod Hỗ Trợ Tân Thủ (nhớ tắt "Dùng đồ ma đạo" hoặc cất đồ tà trước khi về núi). Mod chỉ gợi ý, không tự mua.', S.sub);
    }
    if (HL.tkDom) { const d = HL.tkDom; ln(c4b, 'Lần mở Tàng Kinh Các gần nhất (' + (d.ten || '?') + ', ' + d.ch + ' CH, ' + d.n + ' món nhận ra, ' + d.taN + ' món tà):', S.t);
      d.muc.forEach((x) => ln(c4b, '★ ' + x.it.ten + (x.gia != null ? ' · ' + x.gia + ' CH' : '') + ' · ' + x.nc, S.xanh)); d.bd.forEach((x) => ln(c4b, '🪜 ' + x.it.ten + (x.gia != null ? ' · ' + x.gia + ' CH' : '') + ' · ' + x.nc, S.vang));
      if (!d.muc.length && !d.bd.length) ln(c4b, 'Không món nào trong kho tốt hơn đồ bạn đang có, nên không viền món nào.', S.sub); }
    else ln(c4b, 'Mở Tàng Kinh Các trong game: mod sẽ chấm đúng các món đang bày và viền tối đa 3 ★ + 3 🪜.', S.sub);
    wrap.append(c4b);

    // 5. Kinh mạch: ngưỡng tà tu (code game: core/character/path)
    const km = safe(() => H('character/kinh_mach', 'tinhKinhMach')(nv, ct), null); const gp = km && safe(() => H('character/path', 'gridPathInfo')(km), null);
    const c5 = card('☯ Đạo cơ: ngưỡng tà tu 1/3 ô kinh mạch');
    if (gp) { const tenP = (k) => (PT.find((x) => khoaPhai(x) === k) || {}).ten || k;
      ln(c5, 'Ô tà / mọi ô đã thông: ' + pct(gp.share) + (gp.school ? ' · phái trội: ' + tenP(gp.school) : '') + ' · đạo cơ theo lưới: ' + (gp.path === 'ta' ? 'tà' : 'chính') + ' · hiện tại: ' + (nv.path === 'ta' ? 'tà tu' : 'chính đạo'), gp.share >= 1 / 3 ? S.xanh : S.vang);
      const yN = safe(() => H('character/path', 'pathShiftYears')(nv), null);
      if (gp.path !== (nv.path || 'chinh')) ln(c5, 'Đang chuyển đạo: ' + (Number(nv.pathShift) || 0).toFixed(1) + ' / ' + yN + ' năm (giữ lưới như vậy đủ số năm thì đổi đạo).', S.vang);
      else if (nv.path !== 'ta') ln(c5, 'Muốn thành tà tu: ô tà (tính cả công pháp lẫn pháp khí, chỉ ô đã thông) phải từ 1/3 trở lên, rồi giữ ' + (yN != null ? yN : '5 đến 60') + ' năm ở cảnh giới này. Đổi càng sớm càng nhanh (5, 5, 10, 20, 40, 60 năm theo cảnh giới).', S.sub);
      if (nv.path === 'ta') { const P = (k) => safe(() => H('character/path', k)(nv, ct, km), null); const dn = P('usableDemon'), cap = P('controlCap'), ov = P('overControlCap'), sp = P('pathSpeedFactor');
        ln(c5, 'Ma niệm dùng được ' + Math.round(dn || 0) + ' / trần khống chế ' + Math.round(cap || 0) + ' (30 + 10×cảnh giới + đạo tâm)' + (ov > 0 ? ' · vượt trần ' + Math.round(ov) + ': dễ mất khống chế' : '') + (sp ? ' · tu luyện ×' + sp.toFixed(2) : ''), ov > 0 ? S.do : S.xanh);
        ln(c5, 'Tà tu: tâm ma hóa ma niệm, cứ 10 ma niệm chiêu tà mạnh thêm 3%, tu luyện thêm ma niệm/400. Đạo tâm nâng trần khống chế.', S.sub); } }
    else { const tl = tiLeTa(ctx, PT); ln(c5, 'Ô công pháp tà: ' + tl.ta + '/' + tl.cp + ' = ' + pct(tl.r) + ' (không gọi được hàm game, đang ước lượng).', S.vang); }
    if (T.phanPhe > 1) ln(c5, 'Thể chất phản phệ ×' + T.phanPhe + ': chú ý điểm nghịch.', S.do);
    wrap.append(c5);

    // 6. Rủi ro
    const c6 = card('⚠ Rủi ro');
    const maTren = [...co.all].filter((id) => laTa(safe(() => ct.items.get(id), null), PT));
    const tv = safe(() => ctx.run.tongMon && ctx.run.tongMon.slot && TT.game.tongMonView && TT.game.tongMonView(), null);
    const EX = (k) => H('world/exposure', k); const aura = km ? safe(() => H('character/path', 'demonAura')(nv, ct, km), null) : null; const an = km ? (km.biDong && km.biDong.an_tuc) || 0 : 0;
    const homeSlot = ctx.run.tongMon && ctx.run.tongMon.slot; const tongMa = homeSlot ? !safe(() => EX('exposureSite')(ctx, homeSlot), null) : false;
    if (aura != null) ln(c6, 'Ma khí ' + Math.round(aura) + ' = 100 × tỉ lệ ô tà' + (nv.path === 'ta' ? ' + tâm ma × 0.5' : '') + ' · liễm tức (an tức trên kinh mạch) ' + Math.round(an) + ' → lộ khí ' + Math.max(0, Math.round(aura - an)) + '.', aura - an > 0 ? S.vang : S.xanh);
    const dc = EX('detectChance'); const pc = (sl) => (dc ? safe(() => dc(ctx, sl), null) : null);
    const here = pc(ctx.run.viTri); if (here != null) ln(c6, 'Tỉ lệ bị nhận ra khi tới chỗ đang đứng: ' + Math.round(here * 100) + '%.', here > 0 ? S.vang : S.sub);
    if (tv && homeSlot) { const h0 = pc(homeSlot); if (tongMa) ln(c6, tv.ten + ' không phải đất chính đạo: về núi không bị xét ma khí.', S.xanh);
      else ln(c6, (h0 > 0 ? '🚨 ' : '') + 'Về ' + tv.ten + ' (chính đạo): tỉ lệ bị trưởng lão nhìn thấu và trục xuất mỗi lần tới nơi ' + Math.round((h0 || 0) * 100) + '%.', h0 > 0 ? S.do : S.sub); }
    ln(c6, 'Theo code game: chỉ đồ đang gắn trên kinh mạch (ô đã thông) và tâm ma của tà tu sinh ma khí; đồ trong túi không tính. Xúc xắc ma khí tung khi tới một nơi do chính đạo giữ (tông chính đạo ×1, chùa ×1.2, kinh đô ×0.9, thành ×0.6, trấn ×0.3, thôn/hoang dã ×0.1), tối đa 80%, cao hơn cấp nơi đó thì giảm 10%/cảnh giới. Bị lộ thì 10 năm nơi đó còn nhớ.', S.sub);
    const ltAll = (safe(() => [...ct.items.values()], []) || []).filter(laLiemTuc); const ltCo = ltAll.filter((x) => co.all.has(x.id));
    if (aura != null && aura - an > 0) { const g = ltAll.filter((x) => !co.all.has(x.id) && Number(x.canh_gioi || 0) <= T.cg + 1).sort((a, b) => ((b.bi_dong || {}).an_tuc || 0) - ((a.bi_dong || {}).an_tuc || 0)).slice(0, 4);
      ln(c6, 'Món an tức (liễm tức): ' + (ltCo.length ? 'đang có ' + ltCo.map((x) => x.ten + ' +' + ((x.bi_dong || {}).an_tuc || '?')).join(', ') : 'chưa có') + (g.length ? ' · nên kiếm: ' + g.map((x) => x.ten + ' +' + ((x.bi_dong || {}).an_tuc || '?') + ((() => { const n = nguon(ctx, x.id); return n ? ' (' + n + ')' : ''; })())).join(', ') : ''), S.sub); }
    const tm = T.cs.tam_ma; const nghiep = Number(nv.karmaDemon) || 0;
    ln(c6, 'Tâm ma ' + Math.round(tm) + (nghiep ? ' (nghiệp ' + Math.round(nghiep) + ')' : '') + ' · đạo tâm ' + Math.round(T.cs.dao_tam) + (tm >= 30 ? ' · tâm ma cao làm dễ hỏng đột phá, ưu tiên món kháng tâm ma trước khi đột phá' : ''), tm >= 30 ? S.do : S.sub);
    ln(c6, 'Sự kiện "Chính đạo hội minh" phát Trừ Ma Lệnh [wiki]: khi đã là tà tu, tránh nơi đông tu sĩ chính đạo lúc chưa có liễm tức.', S.sub);
    wrap.append(c6);

    capNhatHL(ctx, kq);
    wrap.append(el('div', S.sub, 'Luật ngưỡng tà, ma khí, lộ khí, phái tà, tông ma đạo, Tàng Kinh Các đã đối chiếu với code game 0.3.2. Nhãn [wiki] lấy từ wiki.vktt.cloudram.dev (game 0.0.2), chưa kiểm.'));
    if (LOI.length) wrap.append(el('div', S.sub, 'Lỗi đọc dữ liệu: ' + LOI.slice(-3).join(' | ')));
  }

  // ───── Chẩn đoán: để người làm mod chỉnh cách nhận món tà ─────
  function chanDoan(wrap) {
    const ctx = ctxNow(); const ct = ctx && ctx.content; const out = { mod: VER, game: safe(() => TT.gameVersion, null), loi: LOI.slice(-10) };
    if (ct) {
      out.contentKeys = Object.keys(ct);
      out.schools = moiPhai(ct).map((s) => ({ id: s.id, ten: s.ten, keys: Object.keys(s), loc: s.loc, path: s.path }));
      const PT = phaiTa(ct); out.phaiTaNhanRa = PT.map((p) => p.id);
      const items = [...ct.items.values()];
      const tagDem = {}; for (const it of items) for (const t of tagsOf(it)) tagDem[t] = (tagDem[t] || 0) + 1; out.tags = tagDem;
      const mau = (re) => items.filter((it) => re.test(norm(it.ten))).slice(0, 3).map((it) => JSON.parse(JSON.stringify(it)));
      out.mauHuyet = mau(/huyet hoa cham|huyet ma nghich mach|tu la huyet kinh/); out.mauLiemTuc = mau(/an linh chau|tiem lan quyet/);
      out.soMonTa = items.filter((it) => laTa(it, PT)).length;
      out.pathExports = Object.keys(C('character/path')); out.coreModules = Object.keys(TT.core || {}).filter((k) => /path|school|ta|ma|sect|tong/i.test(k));
      const nv = ctx.run.nhanVat; out.nv = { path: nv.path, chiSo: nv.chiSo, linhCan: nv.linhCan, theChat: nv.theChat, karmaDemon: nv.karmaDemon, keys: Object.keys(nv), manh0: (nv.kinhMach && nv.kinhMach.manh || [])[0] };
      out.tangKinh = HL.tkDom ? { ten: HL.tkDom.ten, ch: HL.tkDom.ch, n: HL.tkDom.n, taN: HL.tkDom.taN, mau: HL.tkDom.mau } : 'chưa mở Tàng Kinh Các'; out.phaiGoiY = HL.bestK && HL.bestK.p.id;
      out.tongMon = safe(() => { const W = C('world/faction'); return (ctx.world.slots || []).map((sl) => safe(() => (ctx.world.info(sl.id).diaDanh || {}).loai === 'tong_mon' ? W.sectInfo(ctx, sl.id) : null, null)).filter(Boolean).slice(0, 12).map((i) => ({ evil: i.evil, place: i.place && { ten: i.place.ten, phai: i.place.phai, he: i.place.he, chinh_ma: i.place.chinh_ma, tang: i.place.tang } })); }, null);
      out.theChatDef = safe(() => ct.theChat.get(nv.theChat), null); out.tongMon = safe(() => ctx.run.tongMon, null);
    }
    const s = JSON.stringify(out, null, 1);
    safe(() => navigator.clipboard.writeText(s));
    const ta = el('textarea', 'width:100%;height:160px;font-size:11px'); ta.value = s; ta.readOnly = true;
    wrap.append(el('div', S.sub, 'Đã chép vào bộ nhớ tạm (nếu trình duyệt cho phép). Dán gửi người làm mod:'), ta);
  }

  (window.tuTienMods || (window.tuTienMods = [])).push({
    id: ID, name: 'Ma Tu Chỉ Nam', version: VER, apiVersion: 1,
    ready(tt, mod) {
      TT = tt; const ui = (mod && mod.ui) || tt.ui;
      const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2a0f12" stroke="#b8322a" stroke-width="2"/><path d="M16 4a12 12 0 0 1 0 24a6 6 0 0 1 0-12a6 6 0 0 0 0-12z" fill="#b8322a"/><circle cx="16" cy="10" r="2" fill="#b8322a"/><circle cx="16" cy="22" r="2" fill="#2a0f12"/></svg>');
      safe(() => ui.addPanel({ id: ID + '_panel', title: 'Ma Tu Chỉ Nam', icon, mount(host) { render(host); } }));
      safe(() => ui.addSlot('itemTooltip', { id: ID + '_tip', mount(host, t2, item) {
        const id = typeof item === 'string' ? item : (item && (item.id || item.item)); const ctx = ctxNow(); if (!ctx || !id) return;
        const it = safe(() => ctx.content.items.get(id), null); if (!it) return; const inf = HL.map.get(norm(it.ten).trim());
        if (!inf) { const PT = phaiTa(ctx.content); if (!laTa(it, PT)) return; }
        const c = (MUC_HL[inf ? inf.muc : 'c'] || MUC_HL.c)[0]; const d = el('div', 'font-size:12px;font-weight:700;color:' + c, '☯ ' + (inf ? inf.nhan : 'Món tà')); d.setAttribute('data-mtcn-skip', '1'); host.append(d); } }));
      setTimeout(() => safe(() => { const ctx = ctxNow(); if (ctx) { const PT = phaiTa(ctx.content); if (PT.length) capNhatHL(ctx, chamPhai(ctx, tuChat(ctx), PT, doDangCo(ctx))); } batHL(); }), 1500);
      window.__MTCN = () => { const c = ctxNow(); return c ? { phaiTa: phaiTa(c.content).map((p) => p.id), loi: LOI } : 'chưa vào kiếp'; };
    },
  });
})();
/*@CAP_NHAT v1 · Kiểm bản mới từ GitHub. Khối này do tools/phat_hanh.py chép từ shared/cap-nhat.js: sửa ở shared/ rồi chạy lại tool, đừng sửa tay trong main.js.*/
;(function (ID, VER, TEN) {
  'use strict';
  // Mỗi mod mang một bản khối này. Các bản cùng ghi danh vào window.__VKCN; sau vài giây, bản có số SNV cao nhất
  // đứng ra kiểm một lần cho mọi mod (đọc versions.json trên GitHub) và hiện MỘT thẻ báo chung.
  // Không tự cài âm thầm: chỉ cài khi người chơi bấm "Cập nhật". Tắt kiểm: màn Mods → mod → "Kiểm bản mới từ GitHub".
  const SNV = 1;
  const REPO = 'JimmyHuy-Network/van-kiep-tu-tien-mods';
  const NHANH = 'main';
  const R = window.__VKCN || (window.__VKCN = { mods: {}, impl: {} });
  R.mods[ID] = { ver: VER, ten: TEN };
  if (!R.impl[SNV]) R.impl[SNV] = taoBo;
  if (!R.hen) R.hen = setTimeout(() => { try { const v = Math.max(...Object.keys(R.impl).map(Number)); R.bo = R.impl[v](); } catch (e) { console.warn('[cap-nhat]', e); } }, 8000);

  function taoBo() {
    const RAW = 'https://raw.githubusercontent.com/' + REPO + '/' + NHANH + '/';
    const TRANG = 'https://github.com/' + REPO;
    const LS_CFG = 'vkcn:cfg', LS_LAN = 'vkcn:lan', LS_DESAU = 'vkcn:desau';
    const doc = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
    const ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
    const cfg = () => Object.assign({ gio: 6 }, doc(LS_CFG, {}));
    // Công tắc của từng mod nằm ở tùy chọn mod trong màn Mods (mod.yaml → options.kiem_ban_moi), game lưu ở 'tu-tien:mods'.
    const batCho = (id) => { const o = (doc('tu-tien:mods', {}).options || {})[id] || {}; return o.kiem_ban_moi !== false; };
    // So số bản theo từng cụm số: 4.6.3-tm3-2145 → [4,6,3,3,2145]; 0.10.0 > 0.9.0.
    const so = (v) => (String(v || '').match(/\d+/g) || []).map(Number);
    const hon = (a, b) => { const x = so(a), y = so(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
    let DS = null; // versions.json lần đọc gần nhất

    async function docDs() {
      const r = await fetch(RAW + 'versions.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('GitHub trả HTTP ' + r.status);
      DS = await r.json();
      return DS;
    }

    async function kiem(tay) {
      ghi(LS_LAN, Date.now());
      let ds;
      try { ds = await docDs(); } catch (e) { if (tay) the([], 'Không đọc được danh sách bản mới: ' + (e.message || e)); return []; }
      const desau = doc(LS_DESAU, {});
      const moi = [];
      for (const [id, m] of Object.entries(R.mods)) {
        const xa = ds.mods && ds.mods[id];
        if (!xa || !hon(xa.version, m.ver)) continue;
        if (!tay && (!batCho(id) || desau[id] === xa.version)) continue;
        moi.push({ id, cu: m.ver, ten: xa.ten || m.ten, xa });
      }
      if (moi.length || tay) the(moi, moi.length ? '' : 'Các mod đều đang ở bản mới nhất.');
      return moi;
    }

    // ── kho mod của game: IndexedDB 'tu-tien-mods', bảng 'mods' (khóa id). Không tạo kho nếu chưa có. ──
    const moKho = (ten, ban, nangCap) => new Promise((ok, no) => {
      const rq = ban ? indexedDB.open(ten, ban) : indexedDB.open(ten);
      let moiTao = false;
      rq.onupgradeneeded = () => { if (nangCap) nangCap(rq.result); else { moiTao = true; try { rq.transaction.abort(); } catch (e) { /* bỏ qua */ } } };
      rq.onsuccess = () => { if (moiTao) { rq.result.close(); no(new Error('chưa có kho ' + ten)); } else ok(rq.result); };
      rq.onerror = () => no(rq.error || new Error('không mở được kho ' + ten));
    });
    const lam = (db, bang, che, f) => new Promise((ok, no) => {
      const tx = db.transaction(bang, che); let kq; const q = f(tx.objectStore(bang));
      if (q) q.onsuccess = () => { kq = q.result; };
      tx.oncomplete = () => ok(kq); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error || new Error('giao dịch bị hủy'));
    });
    const khoGame = async () => { const db = await moKho('tu-tien-mods'); if (!db.objectStoreNames.contains('mods')) { db.close(); throw new Error('chưa có kho mod của game'); } return db; };
    const khoRieng = () => moKho('vkcn', 1, (db) => db.createObjectStore('truoc', { keyPath: 'id' }));
    const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

    async function capNhat(id) {
      const ds = DS || await docDs();
      const xa = ds.mods && ds.mods[id];
      if (!xa) throw new Error('không thấy ' + id + ' trong versions.json');
      const kho = await khoGame();
      let cu;
      try { cu = await lam(kho, 'mods', 'readonly', (s) => s.get(id)); } finally { kho.close(); }
      if (!cu) throw new Error('Mod này không nằm trong kho mod của game (chạy từ thư mục app hoặc userscript). Tải zip ở GitHub rồi thay tay.');
      // Tải từng file của bản mới, đối chiếu sha256 với versions.json (GitHub giữ bộ nhớ đệm ~5 phút: lệch thì thử lại sau).
      const files = {};
      for (const [duong, sha] of Object.entries(xa.files || {})) {
        const r = await fetch(RAW + 'mods/' + id + '/' + duong + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('Tải ' + duong + ' lỗi HTTP ' + r.status);
        const buf = await r.arrayBuffer();
        if (hex(await crypto.subtle.digest('SHA-256', buf)) !== sha) throw new Error('GitHub chưa đồng bộ xong ' + duong + ' (bộ nhớ đệm vài phút). Thử lại sau ít phút.');
        files[duong] = buf;
      }
      if (!files['main.js'] || !files['mod.yaml']) throw new Error('bản mới thiếu main.js hoặc mod.yaml');
      const yaml = new TextDecoder().decode(files['mod.yaml']);
      if (!new RegExp('^id:\\s*' + id + '\\s*$', 'm').test(yaml)) throw new Error('mod.yaml bản mới không đúng id ' + id);
      if (((yaml.match(/^version:\s*(.+?)\s*$/m) || [])[1] || '').replace(/^["']|["']$/g, '') !== xa.version) throw new Error('mod.yaml bản mới không khớp số bản ' + xa.version);
      try { new Function(new TextDecoder().decode(files['main.js'])); } // chỉ dịch thử, không chạy
      catch (e) { if (e instanceof SyntaxError) throw new Error('Bản mới lỗi cú pháp, giữ bản cũ: ' + e.message); }
      // Giữ bản đang cài để quay về được.
      const rieng = await khoRieng();
      try { await lam(rieng, 'truoc', 'readwrite', (s) => s.put(Object.assign({}, cu, { truocKhi: xa.version, luuLuc: Date.now() }))); } finally { rieng.close(); }
      // Ghi bản mới như game cài từ link: file chữ lưu ArrayBuffer; nguồn 'url' trỏ zip cố định để nút "Kiểm bản mới" của game cũng dùng được.
      const url = RAW + (xa.zip || ('dist/' + id + '.zip'));
      const ten = ((yaml.match(/^name:\s*(.+?)\s*$/m) || [])[1] || cu.name || id).replace(/^["']|["']$/g, '');
      const moi = Object.assign({}, cu, { name: ten, version: xa.version, files, source: 'url', url, label: url, updatedAt: Date.now() });
      const kho2 = await khoGame();
      try { await lam(kho2, 'mods', 'readwrite', (s) => s.put(moi)); } finally { kho2.close(); }
      try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'mod-changed', id }); } catch (e) { /* bỏ qua */ }
      return xa.version;
    }

    async function quayVe(id) {
      const rieng = await khoRieng();
      let cu;
      try { cu = await lam(rieng, 'truoc', 'readonly', (s) => s.get(id)); } finally { rieng.close(); }
      if (!cu) throw new Error('chưa có bản trước của ' + id);
      const rec = Object.assign({}, cu, { updatedAt: Date.now() }); delete rec.truocKhi; delete rec.luuLuc;
      const kho = await khoGame();
      try { await lam(kho, 'mods', 'readwrite', (s) => s.put(rec)); } finally { kho.close(); }
      try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'mod-changed', id }); } catch (e) { /* bỏ qua */ }
      return rec.version;
    }

    // ── thẻ báo (góc dưới trái) ──
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
    function nut(chu, f, chinh) {
      const b = el('button', 'margin:4px 6px 0 0;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:13px;border:1px solid ' + (chinh ? '#7a1f1a;background:#a8322a;color:#fff;font-weight:700' : '#8a7a5a;background:#f6efe0;color:#3a2e1e'), chu);
      b.onclick = f; return b;
    }
    function the(moi, thongBao) {
      const cu = document.getElementById('vkcn-the'); if (cu) cu.remove();
      const hop = el('div', 'position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:360px;background:#fbf6ea;color:#2b2418;border:1px solid #8a7a5a;border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.35);padding:10px 12px;font:13px/1.45 system-ui,sans-serif');
      hop.id = 'vkcn-the';
      hop.append(el('div', 'font-weight:700;margin-bottom:4px', moi.length ? '🔔 Có bản mod mới' : '🔔 Kiểm bản mod'));
      if (thongBao) hop.append(el('div', '', thongBao));
      for (const m of moi) {
        const dong = el('div', 'border-top:1px dashed #c8b98f;margin-top:6px;padding-top:6px');
        dong.append(el('div', 'font-weight:600', m.ten + ': ' + m.cu + ' → ' + m.xa.version));
        if (m.xa.ghiChu) dong.append(el('div', 'opacity:.85;white-space:pre-line', String(m.xa.ghiChu).slice(0, 400)));
        const kq = el('div', 'margin-top:2px;color:#7a1f1a');
        dong.append(
          nut('⬇ Cập nhật', async (ev) => {
            ev.target.disabled = true; kq.textContent = 'Đang tải…';
            try {
              const v = await capNhat(m.id);
              kq.textContent = 'Đã cài ' + v + '. Tải lại trang (F5) để chạy bản mới.';
              kq.append(' ', nut('Tải lại ngay', () => location.reload(), true));
            } catch (e) { kq.textContent = String((e && e.message) || e); ev.target.disabled = false; }
          }, true),
          nut('Để sau', () => { const d = doc(LS_DESAU, {}); d[m.id] = m.xa.version; ghi(LS_DESAU, d); dong.remove(); if (!hop.querySelector('button[data-c]')) hop.remove(); }),
          kq);
        dong.querySelector('button').dataset.c = '1';
        hop.append(dong);
      }
      const chan = el('div', 'margin-top:8px;font-size:12px;opacity:.8');
      const a = el('a', 'color:#7a4a1a', 'Xem trên GitHub'); a.href = TRANG + '/releases'; a.target = '_blank'; a.rel = 'noopener noreferrer';
      chan.append(a, el('span', '', ' · Tắt kiểm: màn Mods → mod → "Kiểm bản mới từ GitHub".'));
      hop.append(chan, nut('Đóng', () => hop.remove()));
      (document.body || document.documentElement).append(hop);
    }

    // ── lịch kiểm: lúc mở game (nếu đã quá N giờ từ lần trước), rồi mỗi 30 phút xem đã tới hạn chưa ──
    const toiHan = () => Date.now() - (Number(doc(LS_LAN, 0)) || 0) >= cfg().gio * 3600e3;
    const coModBat = () => Object.keys(R.mods).some(batCho);
    const thu = () => { if (coModBat() && toiHan()) kiem(false).catch((e) => console.warn('[cap-nhat]', e)); };
    thu();
    setInterval(thu, 30 * 60e3);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) thu(); });
    const api = { kiem: () => kiem(true), capNhat, quayVe, cfg: (o) => (o ? ghi(LS_CFG, Object.assign(cfg(), o)) : cfg()), mods: R.mods };
    Object.assign(R, api);
    return api;
  }
})("ma_tu_chi_nam", "0.9.1", "Ma Tu Chỉ Nam");
/*@HET CAP_NHAT*/
