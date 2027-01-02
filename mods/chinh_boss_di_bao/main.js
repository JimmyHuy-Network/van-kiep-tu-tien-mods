// Chỉnh Boss Dị Bảo — mod riêng của Huy cho Vạn Kiếp Tu Tiên (đối chiếu mã game 0.3.3).
// Chỉnh sức mạnh boss (mặc định ×1) và tỉ lệ rơi Dị Bảo (tỉ lệ cố định hoặc hệ số), với hai công tắc độc lập.
// Cách làm: mod.patch bọc core/combat/setup · createEnemyUnit (hàm dựng đơn vị địch của game; buildEnemies, ải, bí cảnh đều đi qua đây).
//   • Khí huyết: nhân khiHuyet, khiHuyetToiDa, khiHuyetThapNhat của đơn vị vừa dựng.
//   • Sát thương: nhân uy của từng chiêu và spellPower, giống cách game tự chỉnh địch "gương" (dungDich).
//   • Chỉ áp cho đơn vị địch (không phải đồng minh / triệu hồi) có id thuộc danh sách boss dị bảo. Không đụng tỉ lệ rơi, phần thưởng, save.
//   • Danh sách boss đọc từ dữ liệu game; điều chỉnh rơi không đổi đồ thường, quà chắc chắn hay điều kiện mở khóa.
//   • 0.2.0: bảng tự biết bạn đang đứng ở đâu (run.viTri): boss gắn với chỗ này lên đầu, boss hợp địa hình xếp kế, boss khác thu gọn.
// Mod này ĐỔI LUẬT: game tự khóa Tỉ thí khi mod đang bật trong màn Mods. Không che giấu điều đó.
(function () {
  'use strict';
  const ID = 'chinh_boss_di_bao';
  const VER = '0.3.4';
  const TEN = 'Boss & Rơi Dị Bảo';
  let TT = null; let MOD = null;
  const LOI = [];
  const LS = 'mod:' + ID + ':cfg';
  const doc = () => { try { const v = JSON.parse(localStorage.getItem(LS) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
  const CU = doc();
  const daCoRoi = ['roi', 'roiBat'].some((key) => Object.prototype.hasOwnProperty.call(CU, key));
  const CFG = Object.assign({ bat: true, hp: 1, dmg: 1, rieng: {}, viTri: true, roiBat: true, roi: 3, roiMode: daCoRoi ? 'nhan' : 'co_dinh', roiPhanTram: 30 }, CU);
  if (CFG.roiMode !== 'nhan' && CFG.roiMode !== 'co_dinh') CFG.roiMode = daCoRoi ? 'nhan' : 'co_dinh';
  if (!CFG.rieng || typeof CFG.rieng !== 'object') CFG.rieng = {};
  const saveCfg = () => { try { localStorage.setItem(LS, JSON.stringify(CFG)); } catch (_) { /* bỏ qua */ } };
  const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { if (LOI.length < 30) LOI.push(String((e && e.message) || e).slice(0, 200)); return d; } };
  const HS_MIN = 0.1; const HS_MAX = 10;
  const kep = (v) => { v = Number(v); return isFinite(v) ? Math.max(HS_MIN, Math.min(HS_MAX, Math.round(v * 100) / 100)) : 1; };

  const kepRoi = (v) => { v = Number(v); return Number.isFinite(v) ? Math.max(1, Math.min(100, Math.round(v * 100) / 100)) : 3; };
  const heSoRoi = () => CFG.roiBat ? kepRoi(CFG.roi) : 1;
  const kepPhanTram = (v) => { v = Number(v); return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v * 10) / 10)) : 30; };
  const roiX = (p, k) => Math.min(1, p * k);
  const phanTramCoDinh = () => CFG.roiBat && CFG.roiMode === 'co_dinh' ? kepPhanTram(CFG.roiPhanTram) / 100 : null;
  const so = (n) => Math.round(Number(n) || 0).toLocaleString('vi-VN');
  const content = () => safe(() => TT.game.env.content, null) || safe(() => TT.game.readCtx().content, null);

  // ═════ 1. Danh sách boss dị bảo, đọc từ dữ liệu game ═════
  const NHOM = { ht: '🐉 Boss Hóa Thần Đại viên mãn (rơi dị bảo ngẫu nhiên)', tk: '🌊 Boss lõi Triều Khư (rơi chắc dị bảo)', sk: '📜 Boss sự kiện dị bảo (hạ boss để thử nhận món)' };
  const BOSS = { ds: [], ma: new Map(), ct: null };
  function quet() {
    const ct = content(); if (!ct || BOSS.ct === ct) return;
    const m = new Map();   // id → nhóm
    const dat = (id, nhom, uu) => { if (!id || !ct.enemies.has(id)) return; const cu = m.get(id); if (!cu || uu < cu.uu) m.set(id, { nhom, uu }); };
    for (const en of ct.enemies.values()) for (const r of en.roi || []) {
      if (!r || typeof r !== 'object') continue;
      if (r.roi_di_bao !== undefined) dat(en.id, 'ht', 0);
      const a = r.add_item; const iid = a && (typeof a === 'string' ? a : a.id);
      if (iid) { const it = ct.items.get(iid); if (it && Array.isArray(it.tag) && it.tag.includes('di_bao')) dat(en.id, 'tk', 1); }
    }
    const evs = new Map();   // id boss → [{ ev, dd: [dia_danh], noi: [loại nơi] }]
    for (const ev of ct.encounters.values()) { const s = JSON.stringify(ev); if (!/relic_chance|di_bao/.test(s)) continue;
      for (const id of new Set(s.match(/enemy\.[a-z0-9_]+/g) || [])) { dat(id, 'sk', 2); if (!evs.has(id)) evs.set(id, []); evs.get(id).push({ ev: ev.id, dd: [].concat((ev.requires && ev.requires.dia_danh) || []), noi: [].concat((ev.tags && ev.tags.noi) || []).filter((v) => typeof v === 'string') }); } }
    const rank = { ht: 0, tk: 1, sk: 2 };
    BOSS.ds = [...m.entries()].map(([id, v]) => ({ id, nhom: v.nhom, ten: ct.enemies.get(id).ten, cg: ct.enemies.get(id).canh_gioi, muc: ct.enemies.get(id).muc, dh: ct.enemies.get(id).dia_hinh || [], evs: evs.get(id) || [] }))
      .sort((a, b) => rank[a.nhom] - rank[b.nhom] || a.ten.localeCompare(b.ten, 'vi'));
    BOSS.ma = new Map(BOSS.ds.map((b) => [b.id, b])); BOSS.ct = ct; GOC.cache = new Map();
  }
  const rieng = (id) => { const r = CFG.rieng[id]; return r && typeof r === 'object' ? r : {}; };
  const hs = (id, k) => (CFG.bat ? kep(CFG[k]) * kep(rieng(id)[k] === undefined ? 1 : rieng(id)[k]) : 1);

  // ═════ 2. Thay hàm dựng địch bằng mod.patch (chỉ gọi được ở pha boot) ═════
  const PATCH = []; const TD = { lan: 0, theo: new Map() };
  const GOC = { tao: null, cache: new Map() };
  // Dấu mã nguồn đã đối chiếu với /mod/patchable.json của game 0.3.7c. Truyền vào mod.patch qua { expect }:
  // game lên bản mà hàm đổi thì game tự BỎ phần thay hàm này (kèm thông báo) thay vì để mod chạy sai.
  const DAU = {
    'core/combat/setup · createEnemyUnit': '5cdd7593',
    'core/kernel/effects · applyEffects': '7815aa4a',
    'core/kernel/effects · effectCondition': '63f4f908',
    'core/kernel/conditions · checkCondition': '9977b323',
    'core/tower/climb · towerRelicChance': 'a06f7e86',
  };
  function thay(path, name, f) { try { const expect = DAU[path + ' · ' + name]; MOD.patch(path, name, f, expect ? { expect } : undefined); PATCH.push({ ham: path + ' · ' + name, ok: true }); } catch (e) { PATCH.push({ ham: path + ' · ' + name, ok: false, loi: String((e && e.message) || e).slice(0, 200) }); } }
  // Nhân khí huyết / sát thương lên đơn vị địch vừa dựng. Chiêu sao chép ra mảng mới để không đụng dữ liệu dùng chung.
  function nhan(u, kh, kd) {
    if (kh !== 1) { for (const k of ['khiHuyet', 'khiHuyetToiDa', 'khiHuyetThapNhat']) if (typeof u[k] === 'number') u[k] = Math.max(1, Math.round(u[k] * kh)); }
    if (kd !== 1) { if (typeof u.spellPower === 'number') u.spellPower *= kd; if (Array.isArray(u.chieu)) u.chieu = u.chieu.map((c) => (c && typeof c.uy === 'number' ? { ...c, uy: c.uy * kd } : c)); }
    return u;
  }
  // 0.3.4: bảy sự kiện dùng điều kiện ngẫu nhiên chung để bật cờ phát Dị Bảo.
  // Chỉ sửa cờ đúng tên + đúng sự kiện + đúng tỉ lệ gốc. Không sửa dữ liệu gốc,
  // không gắn dữ liệu phụ vào pending effects hay save, không đổi thứ tự điều kiện.
  const ROI_SU_KIEN = new Map([
    ['ev.di_bao_kiem_dai', { duoc_bao: 0.07 }],
    ['ev.di_bao_tan_phong', { duoc_bao: 0.07, duoc_kich: 0.07 }],
    ['ev.di_bao_van_dan_trung', { duoc_bao: 0.07 }],
    ['ev.di_bao_dan_coc', { duoc_bao: 0.03 }],
    ['ev.di_bao_xich_trung', { duoc_bao: 0.07 }],
    ['ev.di_bao_van_son', { duoc_bao: 0.07 }],
    ['ev.di_bao_kim_dao_dien', { duoc_bao: 0.03 }],
  ]);
  const CO_DI_BAO = new Set(['duoc_bao', 'duoc_kich']);
  const DAU_CO = new WeakMap();
  const DANG_ROI_BOSS = new WeakSet();
  const laTiLe = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0 && n < 1;
  const chinhNgauNhien = (cond, p, tiLe) => cond && cond.ngau_nhien === p
    ? { ...cond, ngau_nhien: tiLe } : cond;
  function datPatchRoi() {
    // Game dùng luồng RNG riêng cho hiệu ứng roi_di_bao. Nhân đúng một lần sau
    // hệ số độ khó, rồi để chính game tung xúc xắc và chọn món như cũ.
    thay('core/kernel/effects', 'applyEffects', (goc) => function (effects, ctx) {
      const k = heSoRoi(), pCoDinh = phanTramCoDinh();
      if ((pCoDinh === null && k === 1) || !ctx || typeof ctx.rngFor !== 'function' || DANG_ROI_BOSS.has(ctx) ||
          !Array.isArray(effects) || !effects.some((a) => a && laTiLe(a.roi_di_bao))) return goc.apply(this, arguments);
      const rngFor = ctx.rngFor;
      const field = Object.getOwnPropertyDescriptor(ctx, 'rngFor');
      ctx.rngFor = function (key) {
        const rng = rngFor.call(this, key);
        if (key !== 'effect:' + (ctx.enc?.id ?? 'effect') + ':roi_di_bao' || !rng || typeof rng.chance !== 'function') return rng;
        return new Proxy(rng, {
          get(host, prop) {
            if (prop === 'chance') return (p) => host.chance(pCoDinh ?? roiX(p, k));
            const value = Reflect.get(host, prop, host);
            return typeof value === 'function' ? value.bind(host) : value;
          },
        });
      };
      DANG_ROI_BOSS.add(ctx);
      try { return goc.apply(this, arguments); } finally {
        DANG_ROI_BOSS.delete(ctx);
        if (field) Object.defineProperty(ctx, 'rngFor', field);
        else delete ctx.rngFor;
      }
    });
    // Đánh dấu trên bản sao điều kiện trả về, không sửa Effect (kể cả
    // hiệu ứng đã chờ từ trước khi thắng trận).
    thay('core/kernel/effects', 'effectCondition', (goc) => function (effect) {
      const cond = goc.apply(this, arguments);
      const f = effect?.flag;
      if ((phanTramCoDinh() === null && heSoRoi() === 1) || f?.pham_vi !== 'node' || !CO_DI_BAO.has(f.ten) ||
          !cond || typeof cond !== 'object' ||
          !('ngau_nhien' in cond || Array.isArray(cond.all) && cond.all.some((x) => x && 'ngau_nhien' in x))) return cond;
      const out = { ...cond };
      DAU_CO.set(out, f.ten);
      return out;
    });
    thay('core/kernel/conditions', 'checkCondition', (goc) => function (cond, ctx) {
      const k = heSoRoi(), pCoDinh = phanTramCoDinh();
      if ((pCoDinh === null && k === 1) || !cond || typeof cond !== 'object') return goc.apply(this, arguments);
      if (laTiLe(cond.relic_chance)) {
        if (pCoDinh === null) {
          // Chế độ nhân: game vẫn xét Bảo lục và áp cơ hội lần đầu như cũ.
          return goc.call(this, { ...cond, relic_chance: roiX(cond.relic_chance, k) }, ctx);
        }
        // 0.3.4: checkCondition duyệt theo thứ tự thuộc tính. Lượt
        // relic_chance vẫn lấy đúng một số từ đúng luồng 'cond', nhưng
        // so trực tiếp với tỉ lệ cuối đã chọn thay vì nhân bonus Bảo lục.
        for (const [key, value] of Object.entries(cond)) {
          if (key === 'relic_chance') {
            if (ctx.rngFor(ctx.enc ? 'cond:' + ctx.enc.id : 'cond').next() >= pCoDinh) return false;
          } else if (!goc.call(this, { [key]: value }, ctx)) return false;
        }
        return true;
      }
      const co = DAU_CO.get(cond);
      const p = co && ROI_SU_KIEN.get(ctx?.enc?.id)?.[co];
      if (!p) return goc.apply(this, arguments);
      const tiLe = pCoDinh ?? roiX(p, k);
      let next = chinhNgauNhien(cond, p, tiLe);
      if (Array.isArray(next.all)) next = { ...next, all: next.all.map((c) => chinhNgauNhien(c, p, tiLe)) };
      return goc.call(this, next, ctx);
    });
    // Chỉ hàm rơi Dị Bảo ở thủ quan Vô Nhai Uyên; tầng chưa đủ vẫn bằng 0.
    thay('core/tower/climb', 'towerRelicChance', (goc) => function () {
      const p = goc.apply(this, arguments), k = heSoRoi();
      return laTiLe(p) ? phanTramCoDinh() ?? roiX(p, k) : p;
    });
  }

  function datPatch() {
    // createEnemyUnit(def, content, req = {}, ally = false, build, peer = false) → đơn vị địch (chữ ký đã đối chiếu trên game 0.3.7c). ally = true: đồng minh / triệu hồi (không chỉnh).
    thay('core/combat/setup', 'createEnemyUnit', (goc) => { GOC.tao = goc; return function (e, n, t, i) {
      // Giữ linh lực đầy của đơn vị do game 0.3.7c khởi tạo.
      const u = goc.apply(this, arguments);
      if (!CFG.bat || i || !u || typeof u !== 'object') return u;
      const id = u.id; if (!id || !BOSS.ma.has(id)) return u;
      const kh = hs(id, 'hp'); const kd = hs(id, 'dmg'); if (kh === 1 && kd === 1) return u;
      TD.lan++; TD.theo.set(id, (TD.theo.get(id) || 0) + 1);
      return nhan(u, kh, kd);
    }; });
  }

  // chỉ số gốc ước tính của một boss (dựng bằng hàm gốc, ở cảnh giới ghi trong dữ liệu; địch gặp thật có thể lệch một bậc)
  function chiSoGoc(id) {
    if (GOC.cache.has(id)) return GOC.cache.get(id);
    const ct = content(); const dung = GOC.tao || safe(() => TT.core['combat/setup'].createEnemyUnit, null);
    const r = safe(() => { const u = dung(ct.enemies.get(id), ct, {}, false, 'cbd|do|' + id); return { hp: u.khiHuyetToiDa, dmg: Math.max(0, ...(u.chieu || []).map((c) => c.uy || 0)) }; }, null);
    GOC.cache.set(id, r); return r;
  }

  // ═════ Dò: __CBD_DO() trong F12, kết quả tự chép vào bộ nhớ tạm ═════
  window.__CBD_DO = () => { const out = { mod: VER, che_do_roi_di_bao: CFG.roiMode, ti_le_co_dinh: phanTramCoDinh(), he_so_roi_di_bao: heSoRoi(), game: safe(() => TT.gameVersion, null), cfg: CFG, patch: PATCH, boss: BOSS.ds.map((b) => b.nhom + ':' + b.id + ':' + b.cg + ':' + b.muc), da_ap: TD.lan, theo: [...TD.theo.entries()], loi: LOI.slice(-10) };
    const s = JSON.stringify(out, null, 1); safe(() => navigator.clipboard?.writeText(s)?.catch(e => {
      if (LOI.length < 30) LOI.push(String(e?.message || e).slice(0, 200));
    })); return out; };

  // ═════ Giao diện ═════
  const el = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const S = { card: 'border:1px solid #c9b48a;border-radius:8px;padding:8px 10px;background:rgba(255,250,240,.6);display:grid;gap:6px', h: 'font-weight:700;color:#5a2a1a;font-size:14px', sub: 'font-size:12px;color:#7a6a58', t: 'font-size:13px', do: 'font-size:13px;color:#b8322a', xanh: 'font-size:13px;color:#2f7a3a', vang: 'font-size:13px;color:#a06a00' };
  const btn = (t, f, on) => { const b = el('button', 'padding:3px 8px;border-radius:6px;border:1px solid #a8916a;background:' + (on ? '#e0c98f' : '#f3e6c8') + ';cursor:pointer;font-size:12px', t); b.onclick = f; return b; };
  const card = (title) => { const c = el('div', S.card); if (title) c.append(el('div', S.h, title)); return c; };
  const ln = (c, t, css) => c.append(el('div', css || S.t, t));
  const doi = (host) => { saveCfg(); render(host); };
  const nhap = (k, f) => { const i = el('input', 'width:62px;padding:2px 5px;font-size:max(16px,1em)'); i.type = 'number'; i.min = String(HS_MIN); i.max = String(HS_MAX); i.step = '0.1'; i.value = String(k); i.onchange = () => f(kep(i.value)); return i; };

  function hangChung(host, k, ten, ghiChu) {
    const c = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
    c.append(el('div', S.t + ';min-width:130px;font-weight:600', ten), el('span', S.t, '×'), nhap(CFG[k], (v) => { CFG[k] = v; doi(host); }));
    for (const v of [0.5, 0.75, 1, 1.5, 2, 3]) c.append(btn('×' + v, () => { CFG[k] = v; doi(host); }, Number(CFG[k]) === v));
    const w = el('div', 'display:grid;gap:2px'); w.append(c); if (ghiChu) w.append(el('div', S.sub, ghiChu)); return w;
  }
  const datRieng = (id, k, v) => { const r = Object.assign({}, rieng(id)); if (v === 1) delete r[k]; else r[k] = v; if (!Object.keys(r).length) delete CFG.rieng[id]; else CFG.rieng[id] = r; };

  // ═════ Vị trí người chơi (0.2.0): boss nào liên quan chỗ bạn đang đứng ═════
  // run.viTri = slot hiện tại; world.info(slot) = { ten, diaHinh }. Boss gắn "ở ngay đây" khi sự kiện dị bảo của nó đặt tại slot này
  // (requires.dia_danh → slot) hoặc đang có nút sự kiện đó ở slot này; "hợp địa hình" khi là boss rơi ngẫu nhiên và địa hình nơi này trùng dia_hinh của boss.
  const OPEN = new Map();   // id → true/false: người chơi tự mở / thu gọn một boss (ghi đè mặc định)
  const ctxNow = () => safe(() => TT.game.readCtx(), null);
  function viTri() {
    const ctx = ctxNow(); if (!ctx || !ctx.run || !ctx.world) return null;
    const sl = ctx.run.viTri; const info = safe(() => ctx.world.info(sl), null);
    return { ctx, sl, ten: (info && info.ten) || String(sl), dh: info && Array.isArray(info.diaHinh) ? info.diaHinh : [] };
  }
  const tenNoi = (ctx, sl) => safe(() => ctx.world.info(sl).ten, null) || String(sl);
  function slotDiaDanh(ctx) {
    if (BOSS.ddW === ctx.world && BOSS.dd) return BOSS.dd;
    const m = new Map(); for (const s of ctx.world.slots || []) if (s.dia_danh) m.set(s.dia_danh, s.id);
    BOSS.dd = m; BOSS.ddW = ctx.world; return m;
  }
  const namYears = (n) => (Math.round(n * 10) / 10 + '').replace('.', ',') + ' năm';
  // nơi cố định của boss: slot của dia_danh trong sự kiện + nút sự kiện đang có trên bản đồ (chưa hết hạn)
  function noiCoDinh(ctx, b) {
    const set = new Set(); const dd = slotDiaDanh(ctx);
    for (const e of b.evs) for (const d of e.dd) if (dd.has(d)) set.add(dd.get(d));
    const evIds = new Set(b.evs.map((e) => e.ev)); const nam = ctx.run.nam;
    for (const nd of Object.values(ctx.run.nodes || {})) { if (!nd || !nd.slot || !evIds.has(nd.encounter)) continue; if (typeof nd.hetHanNam === 'number' && nd.hetHanNam <= nam) continue; set.add(nd.slot); }
    return [...set];
  }
  function lienQuan(vt, b) {
    const noi = safe(() => noiCoDinh(vt.ctx, b), []);
    const yTravel = (sl) => (sl === vt.sl ? 0 : safe(() => TT.core['world/travel'].travelYears(vt.ctx, sl), null));
    const ds = noi.map((sl) => ({ sl, ten: tenNoi(vt.ctx, sl), y: yTravel(sl) }));
    const ys = ds.map((d) => d.y).filter((y) => typeof y === 'number');
    const gan = ys.length ? Math.min(...ys) : null;
    let hang = 'khac';
    if (noi.includes(vt.sl)) hang = 'day';
    else if (b.nhom === 'ht' && b.dh.some((d) => vt.dh.includes(d))) hang = 'dia';
    else if (!noi.length && b.evs.some((e) => e.noi.some((d) => vt.dh.includes(d)))) hang = 'dia';
    return { hang, ds, gan };
  }
  const khoaViTri = () => { const v = viTri(); if (!v) return ''; const nd = safe(() => Object.values(v.ctx.run.nodes || {}).filter((n) => n && n.slot && BOSS.ds.some((b) => b.evs.some((e) => e.ev === n.encounter))).map((n) => n.slot).sort().join(','), ''); return v.sl + '|' + nd; };

  function hangBoss(host, b, mo, tag) {
    const w = el('div', 'display:grid;gap:3px;padding:5px 0;border-top:1px dashed #d9c7a3');
    const kh = hs(b.id, 'hp'); const kd = hs(b.id, 'dmg');
    const ten = b.ten + (b.muc ? ' · ' + b.muc : '');
    if (!mo) {
      const tomTat = CFG.bat && (kh !== 1 || kd !== 1) ? '  ❤' + String(kh).replace('.', ',') + ' ⚔' + String(kd).replace('.', ',') : '';
      const t = el('button', 'text-align:left;background:none;border:0;padding:2px 0;cursor:pointer;font-size:13px;color:#3a2a1a', '▸ ' + b.ten + (tag ? ' · ' + tag : '') + tomTat);
      t.onclick = () => { OPEN.set(b.id, true); render(host); }; w.append(t); return w;
    }
    const t = el('div', S.t + ';font-weight:600;cursor:pointer', '▾ ' + ten + (tag ? ' · ' + tag : '')); t.onclick = () => { OPEN.set(b.id, false); render(host); }; w.append(t);
    const g = chiSoGoc(b.id);
    if (g) w.append(el('div', S.sub, 'Gốc ≈ khí huyết ' + so(g.hp) + ' · chiêu mạnh nhất ≈ ' + so(g.dmg) + (CFG.bat && (kh !== 1 || kd !== 1) ? '  →  khí huyết ' + so(g.hp * kh) + ' · chiêu ' + so(g.dmg * kd) : '')));
    const c = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
    const r = rieng(b.id);
    c.append(el('span', S.t, 'Khí huyết ×'), nhap(r.hp === undefined ? 1 : r.hp, (v) => { datRieng(b.id, 'hp', v); doi(host); }));
    c.append(el('span', S.t, 'Sát thương ×'), nhap(r.dmg === undefined ? 1 : r.dmg, (v) => { datRieng(b.id, 'dmg', v); doi(host); }));
    if (Object.keys(r).length) c.append(btn('↺', () => { delete CFG.rieng[b.id]; doi(host); }));
    w.append(c); return w;
  }

  function render(host) {
    host.replaceChildren(); safe(quet); HOST = host;
    const wrap = el('div', 'display:grid;gap:8px;padding:6px;max-width:600px;font-family:inherit'); host.append(wrap);
    const top = el('div', 'display:flex;gap:6px;align-items:center'); top.append(el('div', S.h + ';flex:1', '👹 ' + TEN + ' ' + VER), btn('⟳', () => { GOC.cache = new Map(); render(host); })); wrap.append(top);

    const c0 = card(null);
    const sw = el('label', 'display:flex;gap:8px;align-items:center;font-weight:700;font-size:14px;cursor:pointer'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!CFG.bat; cb.onchange = () => { CFG.bat = cb.checked; doi(host); };
    sw.append(cb, el('span', null, CFG.bat ? 'Bật chỉnh sức mạnh boss' : 'Đã tắt: boss giữ sức mạnh gốc')); c0.append(sw);
    c0.append(hangChung(host, 'hp', '❤ Khí huyết boss', 'Chung cho mọi boss dị bảo bên dưới. Hệ số cuối của từng boss = chung × riêng. Từ ×' + HS_MIN + ' đến ×' + HS_MAX + '.'));
    c0.append(hangChung(host, 'dmg', '⚔ Sát thương boss', 'Nhân uy mọi chiêu của boss (kể cả chiêu hồi máu / hộ thể tính theo sức chiêu), giống cách game tự chỉnh địch gương.'));
    c0.append(btn('↺ Về mặc định (×1 hết, xóa hệ số riêng)', () => { CFG.hp = 1; CFG.dmg = 1; CFG.rieng = {}; doi(host); }));
    wrap.append(c0);

    const cr = card('💎 Tỉ lệ rơi Dị Bảo');
    const sRoi = el('label', 'display:flex;gap:8px;align-items:center;font-weight:700;font-size:14px;cursor:pointer');
    const onRoi = el('input'); onRoi.type = 'checkbox'; onRoi.checked = !!CFG.roiBat;
    onRoi.onchange = () => { CFG.roiBat = onRoi.checked; doi(host); };
    sRoi.append(onRoi, el('span', S.t, 'Bật tăng tỉ lệ rơi (riêng với chỉnh boss)')); cr.append(sRoi);
    const cheDo = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
    cheDo.append(btn('Tỉ lệ cố định (%)', () => { CFG.roiMode = 'co_dinh'; doi(host); }, CFG.roiMode === 'co_dinh'),
      btn('Nhân tỉ lệ gốc (×)', () => { CFG.roiMode = 'nhan'; doi(host); }, CFG.roiMode === 'nhan'));
    cr.append(cheDo);
    const barRoi = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
    const fixed = CFG.roiMode === 'co_dinh';
    const current = fixed ? kepPhanTram(CFG.roiPhanTram) : kepRoi(CFG.roi);
    const oRoi = el('input', 'width:72px;font-size:16px');
    oRoi.type = 'number'; oRoi.min = fixed ? '0' : '1'; oRoi.max = '100'; oRoi.step = '0.1'; oRoi.value = String(current);
    oRoi.setAttribute('aria-label', fixed ? 'Tỉ lệ rơi Dị Bảo, phần trăm' : 'Hệ số rơi Dị Bảo');
    const setRoi = (v) => { if (fixed) CFG.roiPhanTram = kepPhanTram(v); else CFG.roi = kepRoi(v); doi(host); };
    oRoi.onchange = () => setRoi(oRoi.value);
    barRoi.append(el('span', S.t, fixed ? 'Tỉ lệ thực (%)' : 'Hệ số ×'), oRoi);
    for (const v of fixed ? [0, 10, 30, 50, 75, 100] : [1, 3, 5, 10, 50, 100]) {
      barRoi.append(btn(fixed ? v + '%' : '×' + v, () => setRoi(v), current === v));
    }
    cr.append(barRoi);
    if (fixed) ln(cr, CFG.roiBat ? 'Mỗi lượt gieo đủ điều kiện có đúng ' + current.toLocaleString('vi-VN') + '% cơ hội. Không nhân thêm độ khó hay bonus lần đầu.' : 'Đang tắt: dùng tỉ lệ gốc của game.', S.sub);
    else {
      const pct = (p) => (Math.round(1000 * roiX(p, heSoRoi())) / 10).toLocaleString('vi-VN') + '%';
      ln(cr, 'Ví dụ tỉ lệ gốc 2% → ' + pct(0.02) + '; 7% → ' + pct(0.07) + '. Vẫn áp dụng hệ số của game, tối đa 100%.', S.sub);
    }
    ln(cr, 'Áp dụng cho boss rơi Dị Bảo ngẫu nhiên, sự kiện có lượt gieo Dị Bảo và thủ quan Vô Nhai Uyên đủ tầng. Giữ nguyên điều kiện thắng, tầng, nguồn còn món và giới hạn lượt.', S.sub);
    ln(cr, '100% vẫn phải thỏa điều kiện nhận; 0% không xóa phần thưởng chắc chắn. Không nhân số món, không đổi đồ thường. Tắt để về tỉ lệ gốc.', S.sub);
    wrap.append(cr);

    if (!BOSS.ds.length) { const c = card(null); ln(c, 'Chưa đọc được danh sách boss: game chưa nạp dữ liệu. Bấm ⟳ hoặc tải lại trang.', S.do); wrap.append(c); }

    // đặt hàng loạt theo nhóm
    const cn = card('Đặt cả nhóm');
    for (const nh of ['ht', 'tk', 'sk']) {
      const ds = BOSS.ds.filter((b) => b.nhom === nh); if (!ds.length) continue;
      const bar = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center'); bar.append(el('span', S.t + ';min-width:100%;font-weight:600', NHOM[nh] + ' (' + ds.length + ')'));
      bar.append(el('span', S.sub, 'khí huyết:')); for (const v of [0.5, 1, 1.5, 2]) bar.append(btn('×' + v, () => { for (const b of ds) datRieng(b.id, 'hp', v); doi(host); }));
      bar.append(el('span', S.sub, 'sát thương:')); for (const v of [0.5, 1, 1.5, 2]) bar.append(btn('×' + v, () => { for (const b of ds) datRieng(b.id, 'dmg', v); doi(host); }));
      cn.append(bar);
    }
    if (BOSS.ds.length) wrap.append(cn);

    // danh sách boss: theo vị trí (mặc định) hoặc theo nhóm
    const vt = CFG.viTri ? viTri() : null;
    if (vt && BOSS.ds.length) {
      const lq = new Map(BOSS.ds.map((b) => [b.id, lienQuan(vt, b)]));
      const theo = (h) => BOSS.ds.filter((b) => lq.get(b.id).hang === h).sort((p, q) => { const a = lq.get(p.id).gan; const c = lq.get(q.id).gan; return (a === null ? 1e9 : a) - (c === null ? 1e9 : c) || p.ten.localeCompare(q.ten, 'vi'); });
      const nhan = (b) => { const l = lq.get(b.id); const n = l.ds.slice().sort((p, q) => (p.y === null ? 1e9 : p.y) - (q.y === null ? 1e9 : q.y))[0];
        if (l.hang === 'day') return '📍 ở ngay đây'; if (l.hang === 'dia') return '🌿 hợp địa hình nơi này' + (n ? ' · cũng ở ' + n.ten : '');
        return n ? n.ten + (typeof n.y === 'number' ? ' (đi mất ' + namYears(n.y) + ')' : '') : 'xuất hiện ngẫu nhiên / bí cảnh'; };
      const mo = (b, mac) => (OPEN.has(b.id) ? OPEN.get(b.id) : mac);
      const cv = card('📍 Bạn đang ở: ' + vt.ten);
      const day = theo('day'); const dia = theo('dia'); const khac = theo('khac');
      if (!day.length) ln(cv, 'Chỗ này không gắn boss dị bảo nào.', S.sub);
      for (const b of day) cv.append(hangBoss(host, b, mo(b, true), nhan(b)));
      wrap.append(cv);
      if (dia.length) { const c = card('🌿 Boss hợp địa hình nơi này (' + dia.length + ')'); ln(c, 'Boss rơi ngẫu nhiên có thể gặp khi đánh quái ở địa hình như chỗ bạn đứng.', S.sub); for (const b of dia) c.append(hangBoss(host, b, mo(b, false), nhan(b))); wrap.append(c); }
      if (khac.length) { const c = card('Boss khác (' + khac.length + ')'); for (const b of khac) c.append(hangBoss(host, b, mo(b, false), nhan(b))); wrap.append(c); }
    } else {
      for (const nh of ['ht', 'tk', 'sk']) {
        const ds = BOSS.ds.filter((b) => b.nhom === nh); if (!ds.length) continue;
        const c = card(NHOM[nh] + ' (' + ds.length + ')'); for (const b of ds) c.append(hangBoss(host, b, OPEN.has(b.id) ? OPEN.get(b.id) : true, '')); wrap.append(c);
      }
    }
    const cs = el('label', 'display:flex;gap:8px;align-items:center;font-size:13px;cursor:pointer'); const cb2 = el('input'); cb2.type = 'checkbox'; cb2.checked = !!CFG.viTri; cb2.onchange = () => { CFG.viTri = cb2.checked; OPEN.clear(); doi(host); };
    cs.append(cb2, el('span', null, 'Tự theo vị trí: boss ở chỗ bạn đứng lên đầu, boss khác thu gọn')); wrap.append(cs);
    wrap.append(el('div', 'display:flex;gap:6px', null)); const bm = wrap.lastChild;
    bm.append(btn('Mở hết', () => { for (const b of BOSS.ds) OPEN.set(b.id, true); render(host); }), btn('Thu gọn hết', () => { for (const b of BOSS.ds) OPEN.set(b.id, false); render(host); }));

    const c1 = card('📊 Tình trạng');
    const ok = PATCH.filter((p) => p.ok).length;
    if (!PATCH.length) ln(c1, 'Chưa thay được hàm nào: game chưa gọi pha boot của mod. Thử tải lại trang (F5).', S.do);
    else ln(c1, 'Đã nối ' + ok + '/' + PATCH.length + ' hàm của game.', ok === PATCH.length ? S.xanh : S.do);
    PATCH.filter((p) => !p.ok).forEach((p) => ln(c1, '✗ ' + p.ham + ': ' + p.loi, S.do));
    ln(c1, 'Từ lúc tải trang, mod đã chỉnh ' + TD.lan + ' lần dựng boss' + (TD.lan ? ' (' + [...TD.theo.entries()].map(([id, n]) => ((BOSS.ma.get(id) || {}).ten || id) + ' ' + n).join(', ') + ')' : '') + '.', S.t);
    ln(c1, 'Chỉ số "gốc" là ước tính khi dựng boss ở cảnh giới ghi trong dữ liệu; boss gặp thật có thể lệch một bậc cảnh giới nên số thật có thể khác. Hệ số vẫn nhân đúng lên số thật.', S.sub);
    ln(c1, 'Chỉnh boss áp mỗi lần dựng trận: sửa xong cần bắt đầu trận mới mới thấy khác (trận đang đánh giữ nguyên).', S.sub);
    ln(c1, '⚠ Mod đổi luật: Tỉ thí (đấu online) bị khóa khi mod đang bật trong màn Mods, kể cả khi công tắc ở trên tắt. Muốn vào Tỉ thí thì tắt mod trong Cấu hình → Mods rồi tải lại trang.', S.vang);
    if (LOI.length) ln(c1, 'Lỗi: ' + LOI.slice(-3).join(' | '), S.sub);
    wrap.append(c1);
    wrap.append(el('div', S.sub, 'Không chạy đúng? Mở F12 → Console, gõ __CBD_DO() rồi Enter; kết quả tự chép vào bộ nhớ tạm, dán gửi người làm mod.'));
    VITRI_KHOA = khoaViTri();
  }
  // bảng mở thì cứ 1,5 giây xem bạn có đổi chỗ không; đổi thì dựng lại (không dựng lại khi đang gõ vào ô nhập)
  let HOST = null; let VITRI_KHOA = ''; let HEN = 0;
  function theoDoi() {
    if (HEN) return;
    HEN = setInterval(() => { safe(() => {
      if (!HOST || !HOST.isConnected) { clearInterval(HEN); HEN = 0; return; }
      if (!CFG.viTri || document.hidden) return;
      const a = document.activeElement; if (a && HOST.contains(a) && a.tagName === 'INPUT' && a.type !== 'checkbox') return;
      const k = khoaViTri(); if (k && k !== VITRI_KHOA) render(HOST);
    }); }, 1500);
  }

  (window.tuTienMods || (window.tuTienMods = [])).push({
    id: ID, name: TEN, version: VER, apiVersion: 1,
    boot(tt, mod) { TT = tt; MOD = mod; datPatch(); datPatchRoi(); },
    ready(tt, mod) {
      TT = tt; const ui = (mod && mod.ui) || tt.ui;
      const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#f3e6c8" stroke="#a06a00" stroke-width="2"/><path d="M9 21l7-14 7 14M12 17h8" stroke="#5a2a1a" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>');
      safe(() => ui.addPanel({ id: ID + '_panel', title: TEN, icon, mount(host) { render(host); theoDoi(); } }));
      setTimeout(() => safe(quet), 800);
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
})("chinh_boss_di_bao", "0.3.4", "Boss & Rơi Dị Bảo");
/*@HET CAP_NHAT*/
