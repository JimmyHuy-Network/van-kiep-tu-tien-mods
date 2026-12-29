(function () {
  'use strict';

  const ID = 'chinh_chi_so_nhan_vat';
  const VER = '0.1.2';
  const TITLE = 'Chỉnh Chỉ Số Nhân Vật';
  const STORAGE = 'mod:' + ID + ':v1:';
  const LIMIT = 1000;
  const STATS = new Map([
    ['ngo_tinh', 'Ngộ tính'],
    ['than_thuc', 'Thần thức'],
    ['khi_van', 'Khí vận'],
    ['than_phap', 'Thân pháp'],
    ['can_cot', 'Căn cốt'],
  ]);
  const contexts = new WeakMap();
  const defaults = () => ({ enabled: false, delta: {} });
  const validDelta = value => Number.isInteger(value) && Math.abs(value) <= LIMIT;
  let tt;
  let cachedKey;
  let cachedConfig;
  let contextLife;
  let probe;

  function lifeKey(run) {
    if (!run?.nhanVat || run.ketThuc || !Number.isInteger(run.kiep)) return;
    if (typeof run.seed !== 'string' && !Number.isSafeInteger(run.seed)) return;
    if (typeof run.banDo !== 'string' || !Number.isFinite(run.namBatDau)) return;
    return STORAGE + JSON.stringify([run.banDo, run.seed, run.kiep, run.namBatDau]);
  }

  function config(key) {
    if (cachedKey === key && cachedConfig) return cachedConfig;
    let value = defaults();
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (typeof saved?.enabled === 'boolean') {
        value.enabled = saved.enabled;
        for (const stat of STATS.keys()) {
          const delta = saved.delta?.[stat];
          if (validDelta(delta)) value.delta[stat] = delta;
        }
      }
    } catch (_) {
      // Dữ liệu mod hỏng hoặc trình duyệt chặn lưu trữ: dùng mặc định.
    }
    cachedKey = key;
    cachedConfig = value;
    return value;
  }

  function activeLife() {
    const state = tt?.state();
    if (!state || state.saveLock || state.saveFailed) return;
    const key = lifeKey(state.run);
    return key && { run: state.run, key };
  }

  // Không khóa theo số bản game: game bỏ riêng hàm nào khác dấu expect. Thiếu một trong hai hàm thì mọi chỉ số
  // giữ nguyên như game tính, và readStats() báo ngay trên bảng.
  function registerPatches(mod) {
    // Game dùng bản sao của run khi xử lý hành động và đọc ngữ cảnh.
    // Chỉ đánh dấu đúng đối tượng nhân vật của ngữ cảnh đang chơi.
    mod.patch('core/kernel/context', 'openCtx', next => function (env, run, meta, trueRandom = false) {
      // Luồng hành động có thể yêu cầu RNG thật. Game vẫn sở hữu ctx, finish và close.
      const result = next.call(this, env, run, meta, trueRandom);
      const key = lifeKey(run);
      if (key && env === tt?.game?.env && result?.ctx?.run === run && key === activeLife()?.key) {
        contexts.set(run.nhanVat, key);
        contextLife = key;
      }
      return result;
    }, { expect: '144ffb4d' });

    mod.patch('core/character/stats', 'effectiveStat', next => function (character, stat, content, meridian) {
      // Tính cả kinh mạch (kể cả bản đã tính sẵn) bằng hàm gốc trước khi cộng mức chỉnh.
      const original = next.call(this, character, stat, content, meridian);
      if (!STATS.has(stat) || !Number.isFinite(original) || content !== tt?.game?.env?.content) return original;
      const life = activeLife();
      if (!life || life.key !== contextLife || (character !== life.run.nhanVat && contexts.get(character) !== life.key)) return original;
      if (probe?.character === character) probe.seen.add(stat);
      const settings = config(life.key);
      const delta = settings.enabled && settings.delta[stat];
      return delta ? Math.max(Math.min(original, 0), original + delta) : original;
    }, { expect: '31f61336' });
  }

  function readStats(life) {
    const ctx = tt.game.readCtx?.();
    const character = ctx?.run?.nhanVat;
    const effectiveStat = tt.core?.['character/stats']?.effectiveStat;
    if (!character || contexts.get(character) !== life.key || typeof effectiveStat !== 'function') return;
    probe = { character, seen: new Set() };
    try {
      const values = Array.from(STATS.keys(), stat => ({
        stat,
        base: character.chiSo?.[stat],
        effective: effectiveStat(character, stat, ctx.content),
      }));
      if (values.every(row => probe.seen.has(row.stat) && Number.isFinite(row.base) && Number.isFinite(row.effective))) {
        return values;
      }
    } finally {
      probe = undefined;
    }
  }

  function mount(host) {
    function draw(message = '') {
      host.replaceChildren();
      const add = (tag, key, label, parent = host) => {
        const element = document.createElement(tag);
        element.dataset.ccs = key;
        if (label) element.textContent = label;
        parent.append(element);
        return element;
      };
      const button = (key, label, click, parent) => {
        const element = add('button', key, label, parent);
        element.type = 'button';
        element.className = 'nut-chinh';
        element.onclick = click;
        return element;
      };

      add('h3', 'title', TITLE);
      const status = add('p', 'status', message);
      status.setAttribute('role', 'status');
      button('refresh', 'Đọc lại chỉ số', () => draw());
      const life = activeLife();
      if (!life) {
        status.textContent = 'Hãy vào một kiếp đang chơi có trạng thái lưu hợp lệ.';
        return;
      }
      let values;
      try { values = readStats(life); } catch (_) { /* khóa nếu API đổi */ }
      if (!values) {
        status.textContent = 'Chưa xác nhận được hàm tính chỉ số trên bản game này.';
        return;
      }

      const settings = config(life.key);
      const form = add('form', 'form');
      const toggle = add('label', 'toggle-label', '', form);
      toggle.style.display = 'block';
      const enabled = add('input', 'enabled', '', toggle);
      enabled.type = 'checkbox';
      enabled.checked = settings.enabled;
      toggle.append(' Bật mức chỉnh cho kiếp này');

      add('p', 'hint', 'Nhập số nguyên từ −1000 đến +1000. Cấu hình được lưu trong trình duyệt cho kiếp này.', form);
      const inputs = new Map();
      for (const { stat, base, effective } of values) {
        const row = add('div', stat + '-row', '', form);
        row.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0';
        const label = add('label', stat + '-label', STATS.get(stat), row);
        const input = add('input', stat, '', label);
        input.type = 'number';
        input.min = -LIMIT;
        input.max = LIMIT;
        input.step = 1;
        input.required = true;
        input.style.cssText = 'width:6em;margin-left:8px';
        input.value = settings.delta[stat] ?? 0;
        inputs.set(stat, input);
        const reading = add('span', stat + '-reading', '', row);
        reading.append('Gốc ');
        add('span', stat + '-base', String(base), reading);
        reading.append(' · Hiệu lực ');
        add('span', stat + '-effective', String(effective), reading);
      }

      function save(next) {
        if (activeLife()?.key !== life.key) {
          draw('Kiếp đang chơi đã thay đổi. Hãy nhập lại mức chỉnh.');
          return;
        }
        try {
          if (next) localStorage.setItem(life.key, JSON.stringify(next));
          else localStorage.removeItem(life.key);
        } catch (_) {
          status.textContent = 'Trình duyệt không lưu được cấu hình.';
          return;
        }
        cachedKey = life.key;
        cachedConfig = next ?? defaults();
        draw(next ? (next.enabled ? 'Đã áp dụng.' : 'Đã tắt mức chỉnh.') : 'Đã về mặc định.');
      }

      const actions = add('div', 'actions', '', form);
      actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
      button('apply', 'Áp dụng', null, actions).type = 'submit';
      button('reset', 'Về mặc định', () => save(null), actions);
      form.onsubmit = event => {
        event.preventDefault();
        const delta = Object.fromEntries(Array.from(inputs, ([stat, input]) => [stat, input.valueAsNumber]));
        if (Object.values(delta).every(validDelta)) save({ enabled: enabled.checked, delta });
      };
    }

    draw();
  }

  (window.tuTienMods ??= []).push({
    id: ID,
    name: TITLE,
    version: VER,
    apiVersion: 1,
    boot(game, mod) {
      registerPatches(mod);
      window.addEventListener('storage', event => {
        if (event.key === null || event.key === cachedKey) cachedKey = undefined;
      });
    },
    ready(game, mod) {
      tt = game;
      // Khởi tạo dấu ngữ cảnh khi tải lại một kiếp đang chơi.
      if (activeLife()) tt.game.read?.(() => {});
      mod.ui.addPanel({ id: ID + '_panel', title: TITLE, mount });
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
})("chinh_chi_so_nhan_vat", "0.1.2", "Chỉnh Chỉ Số Nhân Vật");
/*@HET CAP_NHAT*/
