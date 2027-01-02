// Điều Chỉnh Thu Hoạch — mod riêng của Huy cho Vạn Kiếp Tu Tiên.
// Nhân hệ số cho: tỉ lệ rơi đồ, cống hiến nhận được, linh thạch nhận được. Mặc định ×1, có công tắc tắt toàn bộ.
// Cách làm (đã đối chiếu mã game 0.3.3): dùng mod.patch, API thay hàm chính thức của game. Không sửa file save.
//   • Linh thạch / cống hiến: bọc hàm cộng của game, chỉ nhân khoản dương. Tiêu tiền, bán đồ, nộp đồ, quyên không bị nhân.
//   • Rơi đồ: bọc các hàm rơi đồ sau trận (rút thêm lần), cộng xác suất rơi riêng của quái (en.roi if.ngau_nhien) trong dữ liệu game, nhớ gốc để trả lại.
//   • Công tắc tắt hoặc ×1: mọi hàm chạy đúng bản gốc. Tắt mod trong màn Mods: game bỏ hẳn phần thay.
// Mod này ĐỔI LUẬT: game tự khóa Tỉ thí khi mod đang bật trong màn Mods. Không che giấu điều đó.
(function () {
  'use strict';
  const ID = 'dieu_chinh_thu_hoach';
  const VER = '0.3.5';
  let TT = null;
  const LOI = [];
  const LS = 'mod:' + ID + ':cfg';
  const CFG = Object.assign({ bat: true, roi: 1, ch: 1, lt: 1, tv: 1 }, (() => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (_) { return {}; } })());
  const saveCfg = () => { try { localStorage.setItem(LS, JSON.stringify(CFG)); } catch (_) { /* bỏ qua */ } };
  const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { if (LOI.length < 30) LOI.push(String((e && e.message) || e).slice(0, 200)); return d; } };
  const C = (m) => safe(() => (TT && TT.core && TT.core[m]) || {}, {});
  const fn = (m, k) => { const f = C(m)[k]; return typeof f === 'function' ? f : null; };
  const HS_MAX = 10;
  const hs = (k) => { const v = Number(CFG[k]); return CFG.bat && isFinite(v) ? Math.max(0, Math.min(HS_MAX, v)) : 1; };
  const num = (n) => Math.round(Number(n) || 0).toLocaleString('vi-VN');
  // state sống của game (ghi vào đây); TT.state() để đọc khi không có
  const runLive = () => safe(() => (TT.game && TT.game.state && TT.game.state.run) || TT.state().run, null);
  const content = () => safe(() => TT.game.env.content, null) || safe(() => TT.game.readCtx().content, null);

  // ═════ 1. Rơi riêng của quái: en.roi[] = { add_item | roi_quy, if: { ngau_nhien } } — game đọc lúc phát đồ (applyEffects) ═════
  const ROI = { goc: [], ct: null, hs: 1, enN: 0, khoa: 0 };
  function ghiP(o, k, k2) { const v = o[k]; if (typeof v !== 'number' || !(v > 0) || v >= 1) return false;
    const v2 = Math.min(1, v * k2); if (v2 === v) return false;
    try { o[k] = v2; } catch (_) { ROI.khoa++; return false; } if (o[k] !== v2) { ROI.khoa++; return false; }
    ROI.goc.push([o, k, v]); return true; }
  // Game ghi nhớ giá trị kỳ vọng của đồ rơi riêng trong ngân sách bảng thường.
  function xoaNganSachRoi() {
    if (ROI.goc.length) safe(() => C('combat/loot').fixedCache?.delete(ROI.ct));
  }
  function traRoi() {
    for (let i = ROI.goc.length - 1; i >= 0; i--) {
      const [o, k, v] = ROI.goc[i];
      safe(() => { o[k] = v; });
    }
    xoaNganSachRoi();
    ROI.goc = []; ROI.hs = 1; ROI.enN = 0; ROI.khoa = 0;
  }
  function apRoi() {
    const ct = content(); const k = hs('roi');
    if (ROI.ct === ct && ROI.hs === k) return;
    traRoi(); ROI.ct = ct; if (!ct) return;
    if (k !== 1) safe(() => { for (const en of ct.enemies.values()) { let dung = false; for (const r of en.roi || []) { if (!r || typeof r !== 'object' || (r.add_item === undefined && r.roi_quy === undefined)) continue;
      if (r.if && typeof r.if === 'object' && ghiP(r.if, 'ngau_nhien', k)) dung = true; } if (dung) ROI.enN++; } });
    xoaNganSachRoi();
    ROI.hs = k;
  }

  // ═════ 2. Thay hàm game bằng mod.patch (API chính thức, chỉ gọi được ở pha boot) ═════
  // Đọc từ mã game 0.3.3 (index-C1QnKXkp.js; 0.3.3 thêm dòng rơi phẩm hiếm pham_hiem và hệ số rơi yêu tài withBeastPartChance, chữ ký các hàm dưới đây không đổi):
  //   core/kernel/effects · addStones(ctx, n)        mọi khoản linh thạch qua hiệu ứng / thưởng / rơi trận / bổng lộc / việc treo thưởng. Bán đồ, đấu giá, rút tiền cộng thẳng nên không đi qua đây.
  //   core/progress/tong_mon · doiCongHien(ctx, n)   mọi khoản cống hiến qua hiệu ứng / tông vụ. Nộp đồ, quyên linh thạch cộng thẳng nên không đi qua đây.
  //   core/combat/loot · drawLoot / drawJackpot / dropBeastCore / tableDropChances   đồ rơi sau trận.
  // Game tự tính mod có mod.patch vào core/ là "mod đổi luật": Tỉ thí khóa khi mod đang bật trong màn Mods (kể cả khi công tắc trong mod tắt).
  const PATCH = []; let MOD = null;
  const lan = (e, key, p) => { if (p >= 1) return true; if (p <= 0) return false; const r = safe(() => e.rngFor('tlr:' + key), null); return r && typeof r.chance === 'function' ? !!r.chance(p) : Math.random() < p; };
  const soLan = (e, key, k) => Math.floor(k) + (lan(e, key, k - Math.floor(k)) ? 1 : 0);   // ×2,5 → 2 hoặc 3 lần
  // Dấu mã nguồn (hash) của từng hàm trong game 0.3.5o (tableDropChances: 0.3.7f), lấy từ /mod/patchable.json. Truyền vào mod.patch qua { expect }:
  // game lên bản mà hàm đổi thì game tự BỎ phần thay của hàm đó (kèm thông báo) thay vì để mod chạy sai trên hàm lạ.
  const DAU = {
    'core/kernel/effects · addStones': '626905a1', 'core/progress/tong_mon · doiCongHien': 'aa65716c',
    'core/kernel/effects · addTuViAutoBreak': 'd7553339', 'core/character/character · addTuVi': '45d9994d',
    'core/combat/loot · drawLoot': '031cf63f', 'core/combat/loot · drawJackpot': '3925b813',
    'core/combat/loot · dropBeastCore': '75912938', 'core/combat/loot · tableDropChances': 'b03320b5',
    'core/combat/loot · beastCoreChance': '30395288', 'core/world/hunt · huntDrops': 'dad832a2',
  };
  function thay(path, name, f) { try { const expect = DAU[path + ' · ' + name]; MOD.patch(path, name, f, expect ? { expect } : undefined); PATCH.push({ ham: path + ' · ' + name, ok: true }); } catch (e) { PATCH.push({ ham: path + ' · ' + name, ok: false, loi: String((e && e.message) || e).slice(0, 200) }); } }
  function datPatch() {
    // 0.3.7e đọc giá trực tiếp từ items.get, trước thay đổi liveDef của 0.3.7f.
    if (TT.gameVersion === '0.3.7e') DAU['core/combat/loot · tableDropChances'] = '8f6b79bc';
    thay('core/kernel/effects', 'addStones', (goc) => function (e, n) { const k = hs('lt'); if (typeof n === 'number' && n > 0 && k !== 1) { const m = Math.round(n * k); TD.them.lt += m - n; n = m; } return goc.call(this, e, n); });
    thay('core/progress/tong_mon', 'doiCongHien', (goc) => function (e, n) { const k = hs('ch'); if (typeof n === 'number' && n > 0 && k !== 1) { const m = Math.round(n * k); TD.them.ch += m - n; n = m; } return goc.call(this, e, n); });
    // Game 0.3.5o: cả hai hàm nhận (ctx, n). Bế quan gọi addTuViAutoBreak,
    // hàm này gọi addTuVi trực tiếp hoặc chia lượng cộng quanh các lần tự phá bình cảnh.
    // Nhân một lần trước khi chia; các lần addTuVi lồng bên trong giữ nguyên lượng game tính.
    let trongBQ = 0;
    thay('core/kernel/effects', 'addTuViAutoBreak', (goc) => function (e, n) { const k = hs('tv'); if (!Number.isFinite(n) || n <= 0 || k === 1 || !Number.isFinite(n * k)) return goc.apply(this, arguments);
      const m = n * k; TD.them.tv += m - n; trongBQ++; try { return goc.call(this, e, m); } finally { trongBQ--; } });
    thay('core/character/character', 'addTuVi', (goc) => function (e, n) { const k = hs('tv'); if (trongBQ || !Number.isFinite(n) || n <= 0 || k === 1 || !Number.isFinite(n * k)) return goc.apply(this, arguments);
      const m = n * k; TD.them.tv += m - n; return goc.call(this, e, m); });
    // drawLoot(ctx, bảng, mốc địch, ngân sách, còn lại, tally, khóa rng) → [{id, so}]: rút thêm lần (mỗi lần dùng luồng rng riêng)
    thay('core/combat/loot', 'drawLoot', (goc) => function (e, n, t, i, r, o, a) { const k = hs('roi'); if (k === 1) return goc.apply(this, arguments);
      const l = soLan(e, 'loot', k); const out = []; for (let j = 0; j < l; j++) { const x = goc.call(this, e, n, t, i, r, o, j ? a + ':tlr' + j : a); if (Array.isArray(x)) out.push(...x); } return out; });
    // drawJackpot(ctx, bảng, mốc địch, muc, scale, tally, khóa rng): scale (vị trí 5) nhân thẳng vào cơ hội rơi hiếm
    thay('core/combat/loot', 'drawJackpot', (goc) => function (e, n, t, i, r, o, a) { const k = hs('roi'); return goc.call(this, e, n, t, i, k === 1 ? r : r * k, o, a); });
    // Yêu đan: hàm gốc tự xét loại quái, phẩm, số chắc chắn và hệ số trận.
    // Chỉ tăng lượt xác suất lẻ của hàm gốc, giữ nguyên giới hạn số đan mỗi quái.
    thay('core/combat/loot', 'dropBeastCore', (goc) => function (ctx, def, rank, factor) {
      const k = hs('roi');
      if (k === 1) return goc.apply(this, arguments);
      if (k < 1) {
        if (lan(ctx, 'core', k)) return goc.apply(this, arguments);
        return;
      }
      const key = 'hunt:' + (ctx.enc?.slot ?? ctx.run.viTri);
      const rngFor = ctx.rngFor;
      try {
        ctx.rngFor = function (name) {
          const rng = rngFor.call(this, name);
          if (name !== key) return rng;
          ctx.rngFor = rngFor;
          return { chance: (p) => rng.chance(Math.min(1, p * k)) };
        };
        return goc.call(this, ctx, def, rank, factor);
      } finally {
        ctx.rngFor = rngFor;
      }
    });

    // Bảng gốc 0.3.7f dùng liveDef để bỏ yêu đan bị tắt khi trừ đồ riêng và giá trị kỳ vọng của yêu đan khỏi ngân sách.
    // Đây là ước tính cho drawLoot. Với hệ số lẻ, lượt thêm chỉ xảy ra theo phần lẻ.
    let contentGoc, contentBang, heSoBang;
    thay('core/combat/loot', 'tableDropChances', (goc) => function (data, enemy, rank) {
      // Giữ cache ngân sách chung với hàm phát đồ, cả khi Săn yêu dùng khóa cache riêng.
      const m = data === contentBang && contentBang !== contentGoc
        ? goc.call(this, contentGoc, enemy, rank)
        : goc.apply(this, arguments);
      const k = hs('roi');
      if (k === 1 || !(m instanceof Map)) return m;
      const n = Math.floor(k);
      const them = k - n;
      return new Map([...m].map(([id, p]) => [id, 1 - (1 - p) ** n * (1 - them * p)]));
    });
    // Danh sách Săn yêu lấy xác suất yêu đan từ hàm riêng.
    thay('core/combat/loot', 'beastCoreChance', (goc) => function () {
      const coHoi = goc.apply(this, arguments);
      const k = hs('roi');
      return k === 1 || !coHoi ? coHoi : { ...coHoi, chance: Math.min(1, coHoi.chance * k) };
    });

    // Game giữ bảng Săn yêu theo content. Đổi khóa cache khi hệ số đổi để
    // game tính lại từ các nguồn gốc, kể cả khi tắt rồi bật lại cùng một hệ số.
    thay('core/world/hunt', 'huntDrops', (goc) => function (ctx, enemyId) {
      const k = hs('roi');
      if (ctx.content !== contentGoc || k !== heSoBang) {
        contentGoc = ctx.content;
        heSoBang = k;
        contentBang = k === 1 ? contentGoc : Object.create(contentGoc);
      }
      if (k === 1) return goc.apply(this, arguments);
      safe(apRoi);
      return goc.call(this, { ...ctx, content: contentBang }, enemyId);
    });
  }
  const TD = { them: { lt: 0, ch: 0, tv: 0 } }; globalThis.__TLR_THEM = TD.them;   // 0.3.1: cho mod Hỗ Trợ Tân Thủ tách phần cộng thêm trong thống kê auto

  // ═════ Dò hàm / dữ liệu của game: __TLR_DO() trong F12, chép kết quả gửi người làm mod ═════
  window.__TLR_DO = (q) => { const re = new RegExp(q || 'loot|drop|roi|reward|thuong|linh_?thach|cong_?hien|gain|grant|give|add', 'i'); const out = { mod: VER, game: safe(() => TT.gameVersion, null), game_fn: {}, core: {}, contentMaps: [], loi: LOI.slice(-10) };
    let o = TT.game; while (o && o !== Object.prototype) { for (const n of Object.getOwnPropertyNames(o)) { if (!re.test(n) || out.game_fn[n]) continue; const f = safe(() => TT.game[n], null); out.game_fn[n] = typeof f === 'function' ? String(f).replace(/\s+/g, ' ').slice(0, 200) : typeof f; } o = Object.getPrototypeOf(o); }
    for (const m of Object.keys(TT.core || {})) { const ks = safe(() => Object.keys(TT.core[m]).filter((k) => re.test(k + ' ' + m)), []); if (ks.length) out.core[m] = { ham: ks, dongBang: safe(() => Object.isFrozen(TT.core[m]), null) }; }
    const ct = content(); if (ct) { out.contentMaps = Object.keys(ct).map((k) => k + ':' + (ct[k] && ct[k].size != null ? ct[k].size : typeof ct[k]));
      out.mauQuai = safe(() => { for (const en of ct.enemies.values()) if ((en.roi || []).length) return { id: en.id, roi: JSON.parse(JSON.stringify(en.roi)).slice(0, 4), dongBang: Object.isFrozen(en.roi[0] || {}) }; return null; }, null);
      out.bangRoi = Object.keys(ct).filter((k) => /loot|roi|drop/i.test(k)).map((k) => ({ k, mau: safe(() => JSON.stringify(ct[k].values ? [...ct[k].values()][0] : Object.values(ct[k])[0]).slice(0, 400), null) })); }
    const r = runLive(); out.nv = r && r.nhanVat ? { linhThach: r.nhanVat.linhThach, congHien: r.nhanVat.congHien, giongNhau: safe(() => TT.state().run === TT.game.state.run, null), keys: Object.keys(r.nhanVat) } : null;
    out.mods = safe(() => TT.state().run.mods || TT.state().meta.mods, null);
    out.patch = PATCH; out.roi = { enN: ROI.enN, khoa: ROI.khoa }; out.them = TD.them;
    const s = JSON.stringify(out, null, 1); safe(() => navigator.clipboard?.writeText(s)?.catch(e => {
      if (LOI.length < 30) LOI.push(String(e?.message || e).slice(0, 200));
    })); return out; };

  // ═════ Giao diện ═════
  const el = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const S = { card: 'border:1px solid #c9b48a;border-radius:8px;padding:8px 10px;background:rgba(255,250,240,.6);display:grid;gap:6px', h: 'font-weight:700;color:#5a2a1a;font-size:14px', sub: 'font-size:12px;color:#7a6a58', t: 'font-size:13px', do: 'font-size:13px;color:#b8322a', xanh: 'font-size:13px;color:#2f7a3a', vang: 'font-size:13px;color:#a06a00' };
  const btn = (t, f, on) => { const b = el('button', 'padding:4px 10px;border-radius:6px;border:1px solid #a8916a;background:' + (on ? '#e0c98f' : '#f3e6c8') + ';cursor:pointer;font-size:13px', t); b.onclick = f; return b; };
  const card = (title) => { const c = el('div', S.card); if (title) c.append(el('div', S.h, title)); return c; };
  const ln = (c, t, css) => c.append(el('div', css || S.t, t));
  const doi = (host) => { saveCfg(); safe(apRoi); render(host); };

  function hang(host, k, ten, ghiChu) {
    const c = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
    c.append(el('div', S.t + ';min-width:150px;font-weight:600', ten));
    const i = el('input', 'width:70px;padding:3px 6px;font-size:max(16px,1em)'); i.type = 'number'; i.min = '0'; i.max = String(HS_MAX); i.step = '0.1'; i.value = String(CFG[k]);
    i.onchange = () => { const v = Number(i.value); CFG[k] = isFinite(v) ? Math.max(0, Math.min(HS_MAX, Math.round(v * 100) / 100)) : 1; doi(host); };
    c.append(el('span', S.t, '×'), i); for (const v of [1, 1.5, 2, 3, 5]) c.append(btn('×' + v, () => { CFG[k] = v; doi(host); }, Number(CFG[k]) === v));
    const w = el('div', 'display:grid;gap:2px'); w.append(c); if (ghiChu) w.append(el('div', S.sub, ghiChu)); return w;
  }

  function render(host) {
    host.replaceChildren();
    const wrap = el('div', 'display:grid;gap:8px;padding:6px;max-width:560px;font-family:inherit'); host.append(wrap);
    const top = el('div', 'display:flex;gap:6px;align-items:center'); top.append(el('div', S.h + ';flex:1', '⚖ Điều Chỉnh Thu Hoạch ' + VER), btn('⟳', () => render(host))); wrap.append(top);

    const c0 = card(null);
    const sw = el('label', 'display:flex;gap:8px;align-items:center;font-weight:700;font-size:14px;cursor:pointer'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!CFG.bat; cb.onchange = () => { CFG.bat = cb.checked; doi(host); };
    sw.append(cb, el('span', null, CFG.bat ? 'Đang bật' : 'Đang tắt: game chạy đúng luật gốc')); c0.append(sw);
    c0.append(hang(host, 'roi', '🎁 Tỉ lệ rơi đồ', 'Đồ rơi sau trận: rút thêm lần theo hệ số (×2,5 = 2 hoặc 3 lần), cơ hội rơi hiếm và lượt xác suất của yêu đan cũng nhân, giữ giới hạn số đan mỗi quái. Rơi riêng của quái: nhân xác suất (tối đa 100%).'));
    c0.append(hang(host, 'ch', '🏯 Cống hiến nhận được', 'Mỗi lần cống hiến tăng thì cộng thêm phần (hệ số − 1). Tiêu cống hiến không bị ảnh hưởng.'));
    c0.append(hang(host, 'lt', '💰 Linh thạch nhận được', 'Mỗi lần linh thạch tăng thì cộng thêm phần (hệ số − 1). Tiêu linh thạch không bị ảnh hưởng.'));
    c0.append(hang(host, 'tv', '📈 Tu vi nhận được', 'Nhân mọi khoản tu vi: bế quan, sự kiện, đan dược, song tu. Dòng nhật ký "Tu vi +N" của game vẫn ghi số gốc; thanh tu vi tăng theo số đã nhân. Vướng bình cảnh thì phần dư vào tích lũy ải như luật game.'));
    c0.append(el('div', S.sub, 'Tiền bán đồ, đấu giá và cống hiến nộp đồ / quyên linh thạch không bị nhân (game cộng thẳng, không qua hàm mod bọc). Nhờ vậy không có vòng mua rẻ bán đắt in tiền.'));
    c0.append(btn('↺ Về mặc định (×1 hết)', () => { CFG.roi = 1; CFG.ch = 1; CFG.lt = 1; CFG.tv = 1; doi(host); }));
    wrap.append(c0);

    const c1 = card('📊 Tình trạng');
    const ok = PATCH.filter((x) => x.ok).length;
    if (!PATCH.length) ln(c1, 'Chưa thay được hàm nào: game chưa gọi pha boot của mod. Thử tải lại trang (F5).', S.do);
    else ln(c1, 'Đã nối ' + ok + '/' + PATCH.length + ' hàm của game.', ok === PATCH.length ? S.xanh : S.do);
    PATCH.filter((x) => !x.ok).forEach((x) => ln(c1, '✗ ' + x.ham + ': ' + x.loi, S.do));
    if (hs('roi') !== 1) ln(c1, 'Rơi riêng của quái: đã nhân ở ' + ROI.enN + ' loại quái' + (ROI.khoa ? ' · ' + ROI.khoa + ' chỗ game khóa không cho sửa' : '') + '.', S.sub);
    ln(c1, 'Từ lúc tải trang, mod đã cộng thêm: ' + (TD.them.lt >= 0 ? '+' : '') + num(TD.them.lt) + ' linh thạch, ' + (TD.them.ch >= 0 ? '+' : '') + num(TD.them.ch) + ' cống hiến, ' + (TD.them.tv >= 0 ? '+' : '') + num(TD.them.tv) + ' tu vi.', S.t);
    ln(c1, '⚠ Mod đổi luật: Tỉ thí (đấu online) bị khóa khi mod đang bật trong màn Mods, kể cả khi công tắc ở trên tắt. Muốn vào Tỉ thí thì tắt mod trong Cấu hình → Mods rồi tải lại trang.', S.vang);
    if (LOI.length) ln(c1, 'Lỗi: ' + LOI.slice(-3).join(' | '), S.sub);
    wrap.append(c1);
    wrap.append(el('div', S.sub, 'Không chạy được đúng? Mở F12 → Console, gõ __TLR_DO() rồi Enter. Kết quả tự chép vào bộ nhớ tạm, dán gửi người làm mod.'));
  }

  (window.tuTienMods || (window.tuTienMods = [])).push({
    id: ID, name: 'Điều Chỉnh Thu Hoạch', version: VER, apiVersion: 1,
    boot(tt, mod) { TT = tt; MOD = mod; datPatch(); },
    ready(tt, mod) {
      TT = tt; const ui = (mod && mod.ui) || tt.ui;
      const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#f3e6c8" stroke="#a06a00" stroke-width="2"/><path d="M16 7v18M9 11h14M9 11l-3 7h6zM23 11l-3 7h6z" stroke="#5a2a1a" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>');
      safe(() => ui.addPanel({ id: ID + '_panel', title: 'Thu Hoạch', icon, mount(host) { safe(apRoi); render(host); } }));
      setTimeout(() => safe(apRoi), 1000);
      setInterval(() => { if (!document.hidden) safe(apRoi); }, 1000);   // apRoi chỉ làm lại khi dữ liệu game hoặc hệ số đổi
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
})("dieu_chinh_thu_hoach", "0.3.5", "Điều Chỉnh Thu Hoạch");
/*@HET CAP_NHAT*/
