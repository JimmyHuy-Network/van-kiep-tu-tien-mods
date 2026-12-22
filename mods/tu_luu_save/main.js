// Tự Lưu Save: cứ mỗi N năm trong game, xuất một bản save (.vkt, y như nút "Lưu tiến trình") vào bộ nhớ trình duyệt (IndexedDB).
// Giữ N bản gần nhất (xoay vòng), có bảng để tải về / khôi phục / xóa. Không ghi đè save chính, không đổi luật game
// (không dùng mod.patch / mod.modify → không khóa Tỉ thí).
(window.tuTienMods ??= []).push({
  id: 'tu_luu_save',
  ready(tt, mod) {
    const BAN = '0.2.5';
    const ID = 'tu_luu_save';
    const KCFG = 'mod:' + ID + ':cfg';
    const KMOC = 'mod:' + ID + ':moc';
    const MAC_DINH = { bat: true, chuKy: 1, giu: 20, giuCp: 5, nutCp: true, bao: true, taiVe: false };
    const CHU_KY = [1, 2, 5, 10, 20, 50, 100];

    // ---------- cấu hình (localStorage) ----------
    const docJ = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? d; } catch { return d; } };
    const ghiJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mod.log('không ghi được localStorage', e); } };
    const CFG = Object.assign({}, MAC_DINH, docJ(KCFG, {}));
    const luuCfg = () => ghiJ(KCFG, CFG);
    const MOC = docJ(KMOC, {}); // seed → mốc (floor(năm / chu kỳ)) đã lưu gần nhất

    // ---------- IndexedDB: 'meta' (danh sách nhẹ) + 'data' (chuỗi save) ----------
    // Kết nối hỏng (trình duyệt đóng, bị chặn, mở lỗi) thì bỏ để lần sau mở lại, không giữ một promise hỏng mãi.
    let dbP;
    const HAN_DB = 20000; // ms: IndexedDB không trả lời quá lâu thì coi là lỗi, để nút Lưu ngay không kẹt
    const coHan = (p, ms, ten) => {
      let h;
      return Promise.race([p, new Promise((_, loi) => { h = setTimeout(() => loi(new Error(ten + ' quá ' + Math.round(ms / 1000) + ' giây không xong')), ms); })])
        .finally(() => clearTimeout(h));
    };
    const db = () => dbP ??= coHan(new Promise((ok, loi) => {
      const r = indexedDB.open('mod:' + ID, 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('data')) d.createObjectStore('data');
      };
      r.onsuccess = () => {
        const d = r.result;
        d.onclose = () => { dbP = undefined; };
        d.onversionchange = () => { try { d.close(); } catch { /* */ } dbP = undefined; };
        ok(d);
      };
      r.onerror = () => loi(r.error);
      r.onblocked = () => mod.log('mở IndexedDB đang bị chặn, đợi…');
    }), HAN_DB, 'Mở IndexedDB').catch((e) => { dbP = undefined; throw e; });
    const yc = (r) => new Promise((ok, loi) => { r.onsuccess = () => ok(r.result); r.onerror = () => loi(r.error); });
    const tx = async (stores, mode, fn) => {
      const d = await db();
      let t;
      try { t = d.transaction(stores, mode); } catch (e) { dbP = undefined; throw e; } // kết nối đã đóng: lần sau mở lại
      const xong = new Promise((ok, loi) => { t.oncomplete = ok; t.onerror = () => loi(t.error); t.onabort = () => loi(t.error || new Error('giao dịch bị hủy')); });
      xong.catch(() => {}); // lỗi được ném ở dưới, tránh báo "unhandled"
      const kq = await fn(t);
      await coHan(xong, HAN_DB, 'Ghi IndexedDB');
      return kq;
    };
    const dsBan = () => tx(['meta'], 'readonly', (t) => yc(t.objectStore('meta').getAll()))
      .then((a) => a.sort((x, y) => y.luc - x.luc));
    const layData = (id) => tx(['data'], 'readonly', (t) => yc(t.objectStore('data').get(id)));
    const xoaBan = (ids) => tx(['meta', 'data'], 'readwrite', (t) => {
      for (const id of ids) { t.objectStore('meta').delete(id); t.objectStore('data').delete(id); }
    });
    const datGhim = (id, v) => tx(['meta'], 'readwrite', async (t) => {
      const st = t.objectStore('meta'); const m = await yc(st.get(id));
      if (m) { if (v) m.ghim = true; else delete m.ghim; st.put(m); }
    });

    // ---------- tiện ích ----------
    const G = () => tt.game;
    const S = () => tt.state();
    const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');
    const gio = (ms) => { const d = new Date(ms); const p = (x) => String(x).padStart(2, '0'); return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`; };
    // Tên cảnh giới như game ghi (core/kernel/realms.tenCanhGioi); lỗi thì ghi số
    const tenCG = (cg, tcg) => {
      if (typeof cg !== 'number') return '';
      try { const f = tt.core?.['kernel/realms']?.tenCanhGioi; if (f) return f(cg, tcg ?? 0); } catch { /* */ }
      return 'Cảnh giới ' + cg + (tcg ? '.' + tcg : '');
    };
    // Giải save "VKTT1." (base64 → 4 byte kiểm → XOR khóa → gói 0 thô / 1 LZ) để điền cảnh giới cho bản lưu từ bản mod cũ
    const KHOA = new TextEncoder().encode('van-kiep-tu-tien/save#1');
    function giaiSave(text) {
      const b = Uint8Array.from(atob(text.slice(6)), (c) => c.charCodeAt(0)).subarray(4);
      const x = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) x[i] = b[i] ^ KHOA[i % KHOA.length];
      let raw = x.subarray(1);
      if (x[0] === 1) {
        const o = []; let i = 0;
        while (i < raw.length) {
          const op = raw[i++];
          if (op === 0) { const n = raw[i++]; for (let k = 0; k < n; k++) o.push(raw[i++]); }
          else if (op === 1) { const d = raw[i++] | (raw[i++] << 8); const n = raw[i++]; const a = o.length - d; for (let k = 0; k < n; k++) o.push(o[a + k]); }
          else throw new Error('lz');
        }
        raw = Uint8Array.from(o);
      } else if (x[0] !== 0) throw new Error('pack');
      return JSON.parse(new TextDecoder().decode(raw));
    }
    let dangDien = false;
    async function dienCanhGioi(ds) {
      if (dangDien) return false;
      const thieu = ds.filter((m) => typeof m.cg !== 'number' && !m.cgLoi);
      if (!thieu.length) return false;
      dangDien = true;
      try {
        for (const m of thieu) {
          let nv;
          try { nv = giaiSave(await layData(m.id) || '')?.run?.nhanVat; } catch (e) { mod.log('giải save lỗi', m.id, e); }
          await tx(['meta'], 'readwrite', async (t) => {
            const st = t.objectStore('meta'); const c = await yc(st.get(m.id));
            if (!c) return;
            if (typeof nv?.canhGioi === 'number') { c.cg = nv.canhGioi; c.tcg = nv.tieuCanhGioi ?? 0; } else c.cgLoi = true;
            st.put(c);
          });
        }
      } finally { dangDien = false; }
      return true;
    }
    const toast = (s) => { try { tt.ui.toast(s); } catch { /* */ } };
    const DUOI = { tay: '-tay', truoc: '-truoc-khoi-phuc', cp: '-checkpoint' };
    const tenTep = (m) => `van-kiep-tu-tien-kiep${m.kiep}-nam${m.nam}${DUOI[m.loai] ?? '-tuluu'}.vkt`;
    const TEN_LOAI = { tu: 'tự động', tay: 'bấm tay', truoc: 'trước khôi phục', cp: 'check point' };

    // Kiếp đang chơi lưu được không (giống điều kiện exportSave có gói run)
    const lyDoKhongLuu = () => {
      const s = S(); const r = s?.run;
      if (!r) return 'chưa vào kiếp';
      if (r.ketThuc) return 'kiếp đã kết thúc';
      try { if (G().oneLifeActive) return 'kiếp Tuyệt Mệnh (game không cho nạp lại save)'; } catch { /* */ }
      return '';
    };
    const dangBan = () => { const r = S()?.run; return !!(r && r.tran); }; // đang đánh: đợi đánh xong mới lưu

    let dangGhi = 0; // 0 = rảnh, khác 0 = lúc bắt đầu ghi (ms)
    let veLai = () => {};
    let veCheckpointNoi = () => {};
    let datLaiCpNoi = () => {};
    // Đóng khung bảng mod (gắn khi bảng mở, gỡ khi bảng đóng). API mod không có hàm đóng khung nên bấm đúng nút "Đóng" ở đầu khung (không tìm thấy thì để bảng mở, không gửi phím lạ).
    let dongBang = () => false;
    // Kết quả lần lưu gần nhất, hiện ngay dưới nút Lưu ngay (toast của game xếp hàng tối đa 10 cái, mod khác báo nhiều thì toast này có thể bị đẩy mất)
    let trangThai = null; // { luc, loai, ok, chu }
    const datTT = (loai, ok, chu) => { trangThai = { luc: Date.now(), loai, ok, chu }; mod.log('[' + loai + '] ' + chu); veLai(); veCheckpointNoi(); };

    async function luu(loai) {
      const ly = lyDoKhongLuu();
      if (ly) {
        if (loai !== 'tu') { toast('Tự Lưu Save: không lưu được, ' + ly); datTT(loai, false, 'Không lưu được: ' + ly); }
        return null;
      }
      if (dangGhi && Date.now() - dangGhi < 2 * HAN_DB + 5000) {
        if (loai !== 'tu') { toast('Tự Lưu Save: đang lưu bản trước, bấm lại sau vài giây'); datTT(loai, false, 'Đang lưu bản trước, bấm lại sau vài giây'); }
        return null;
      }
      dangGhi = Date.now();
      if (loai !== 'tu') datTT(loai, null, 'Đang lưu…');
      try {
        const s = S(); const r = s.run;
        const text = G().exportSave();
        if (typeof text !== 'string' || !text.startsWith('VKTT')) throw new Error('exportSave trả về không phải save');
        const m = {
          id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          luc: Date.now(),
          loai, // 'tu' tự động · 'tay' bấm Lưu ngay · 'cp' check point · 'truoc' bản chụp trước khi khôi phục (chỉ bản ≤0.1.1 tạo)
          seed: r.seed,
          kiep: (s.meta?.kiep ?? 0) + 1,
          nam: Math.floor(r.nam),
          tuoi: Math.floor(r.nhanVat?.tuoi ?? 0),
          ten: r.nhanVat?.ten ?? '',
          size: text.length,
          cg: r.nhanVat?.canhGioi,
          tcg: r.nhanVat?.tieuCanhGioi ?? 0,
        };
        await tx(['meta', 'data'], 'readwrite', (t) => { t.objectStore('meta').put(m); t.objectStore('data').put(text, m.id); });
        await xoayVong();
        if (CFG.taiVe && loai === 'tu') taiTep(m, text);
        if (loai === 'cp') {
          toast(`Tự Lưu Save: đã đặt check point năm ${m.nam}`);
          datTT(loai, true, `Đã đặt check point năm ${m.nam} (${kb(m.size)})`);
        } else {
          if (CFG.bao || loai !== 'tu') toast(`Tự Lưu Save: đã lưu năm ${m.nam} (${kb(m.size)})`);
          datTT(loai, true, `Đã lưu năm ${m.nam} (${kb(m.size)}, ${TEN_LOAI[loai] || loai})`);
        }
        return m;
      } catch (e) {
        const chu = (e?.name === 'QuotaExceededError' ? 'trình duyệt hết chỗ, xóa bớt bản cũ — ' : '') + (e?.message || e);
        mod.log('lưu lỗi', e);
        toast('Tự Lưu Save: lưu lỗi — ' + chu);
        datTT(loai, false, 'Lưu lỗi: ' + chu);
        return null;
      } finally { dangGhi = 0; }
    }

    // Xoay vòng bản tự động và check point (mỗi loại một hạn mức), không đụng bản ghim; bản bấm tay và bản "trước khi khôi phục" giữ tới khi xóa tay
    async function xoayVong() {
      const tat = await dsBan();
      const bo = [];
      for (const [loai, n] of [['tu', CFG.giu], ['cp', CFG.giuCp]]) {
        const ds = tat.filter((m) => m.loai === loai && !m.ghim);
        const giu = Math.max(1, Number(n) || 1);
        if (ds.length > giu) bo.push(...ds.slice(giu).map((m) => m.id));
      }
      if (bo.length) await xoaBan(bo);
    }

    function taiTep(m, text) {
      const url = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
      const a = document.createElement('a');
      a.href = url; a.download = tenTep(m); a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 30000);
    }

    // ---------- mã kiếp: seed thuần hoặc seed + cấu hình + meta ----------
    const MA_KIEP_DAU = 'VKT-KIEP1';
    const MA_KIEP_MAX = 2 * 1024 * 1024;
    const maKiepHash = (s) => {
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    const maKiepB64 = (bytes) => {
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    };
    const maKiepUnB64 = (s) => {
      const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4));
      return Uint8Array.from(bin, (c) => c.charCodeAt(0));
    };
    const cloneJson = (v) => JSON.parse(JSON.stringify(v));
    function layMaKiep(mode) {
      const r = S()?.run;
      if (!r || r.seed === undefined || r.seed === null || (typeof r.seed !== 'string' && (typeof r.seed !== 'number' || !Number.isFinite(r.seed)))) {
        throw new Error('Không lấy được seed của kiếp hiện tại');
      }
      const payload = { v: 1, mode, seed: r.seed };
      if (mode === 'day_du') {
        const meta = S()?.meta;
        if (!meta || typeof meta !== 'object' || Array.isArray(meta)) throw new Error('Không lấy được meta hiện tại');
        payload.opts = { difficulty: r.difficulty || 'normal', gioiTinh: r.nhanVat?.gioiTinh || 'nam' };
        payload.meta = cloneJson(meta);
      }
      const json = JSON.stringify(payload);
      const b64 = maKiepB64(new TextEncoder().encode(json));
      const code = `${MA_KIEP_DAU}.${b64}.${maKiepHash(b64)}`;
      if (code.length > MA_KIEP_MAX) throw new Error('Mã quá dài để xử lý (giới hạn 2 MB)');
      return code;
    }
    function giaiMaKiep(text) {
      const code = String(text || '').trim();
      if (!code || code.length > MA_KIEP_MAX) throw new Error('Mã trống hoặc dài quá giới hạn 2 MB');
      const p = code.split('.');
      if (p.length !== 3 || p[0] !== MA_KIEP_DAU || !/^[A-Za-z0-9_-]+$/.test(p[1]) || !/^[0-9a-f]{8}$/i.test(p[2])) throw new Error('Sai định dạng mã kiếp hoặc phiên bản không hỗ trợ');
      if (maKiepHash(p[1]) !== p[2].toLowerCase()) throw new Error('Mã bị lỗi hoặc thiếu ký tự');
      let x;
      try { x = JSON.parse(new TextDecoder().decode(maKiepUnB64(p[1]))); } catch { throw new Error('Không đọc được dữ liệu trong mã'); }
      if (!x || x.v !== 1 || !['seed', 'day_du'].includes(x.mode) || (typeof x.seed !== 'string' && (typeof x.seed !== 'number' || !Number.isFinite(x.seed))) || (typeof x.seed === 'string' && (!x.seed || x.seed.length > 128))) throw new Error('Dữ liệu mã kiếp không hợp lệ');
      if (x.mode === 'day_du' && (!x.meta || typeof x.meta !== 'object' || Array.isArray(x.meta) || !x.opts || typeof x.opts.difficulty !== 'string' || typeof x.opts.gioiTinh !== 'string')) throw new Error('Mã đầy đủ thiếu meta hoặc cấu hình khởi đầu');
      return x;
    }
    async function chepVanBan(text, el) {
      try { await navigator.clipboard.writeText(text); return true; } catch { /* thử chép bằng textarea */ }
      try {
        el.focus(); el.select();
        return document.execCommand('copy');
      } catch { return false; }
    }
    async function napMaKiep(text) {
      const x = giaiMaKiep(text);
      const g = G();
      if (typeof g.newRun !== 'function') throw new Error('Bản game này không có API bắt đầu kiếp mới');
      if (typeof g.exportSave !== 'function' || typeof g.importSave !== 'function') throw new Error('Bản game này thiếu API sao lưu để có thể hoàn tác an toàn');
      const backup = g.exportSave();
      if (typeof backup !== 'string' || !backup.startsWith('VKTT')) throw new Error('Không tạo được bản dự phòng; chưa thay đổi tiến trình');
      const runCu = S()?.run;
      if (runCu && g.oneLifeActive) throw new Error('Kiếp Tuyệt Mệnh không hỗ trợ nạp/hoàn tác tiến trình');
      const opts = x.mode === 'day_du'
        ? { ...x.opts, seed: x.seed }
        : { difficulty: runCu?.difficulty || 'normal', gioiTinh: runCu?.nhanVat?.gioiTinh || 'nam', seed: x.seed };
      const metaCu = S()?.meta;
      let daDoiMeta = false;
      const hoanTac = () => {
        const loi = g.importSave(backup);
        if (loi) throw new Error('Tạo kiếp không đúng mã và không khôi phục được bản dự phòng: ' + loi);
      };
      try {
        if (x.mode === 'day_du') {
          const state = S();
          state.meta = cloneJson(x.meta);
          daDoiMeta = state.meta && JSON.stringify(state.meta) === JSON.stringify(x.meta);
          if (!daDoiMeta) throw new Error('Game không cho thay meta; chưa tạo kiếp mới');
        }
        g.newRun(opts);
        const rMoi = S()?.run;
        if (!rMoi || rMoi.seed !== x.seed) throw new Error('Game không tạo được đúng seed đã nhập');
        if (rMoi.difficulty !== opts.difficulty || rMoi.nhanVat?.gioiTinh !== opts.gioiTinh) throw new Error('Cấu hình khởi đầu không khớp mã');
      } catch (e) {
        try { hoanTac(); } catch (rollbackError) { throw rollbackError; }
        if (daDoiMeta && metaCu === undefined) { try { delete S().meta; } catch { /* bản dự phòng đã được nạp */ } }
        throw e;
      }
      if (hen) { clearTimeout(hen); hen = 0; }
      choLuu = false;
      MOC[x.seed] = 0; ghiJ(KMOC, MOC);
      toast(`Tự Lưu Save: đã bắt đầu kiếp mới với seed ${x.seed}`);
      veLai();
      return x;
    }

    // ---------- theo dõi năm ----------
    let choLuu = false;
    let hen = 0;
    function xet() {
      if (!CFG.bat) return;
      const r = S()?.run;
      if (!r || r.ketThuc || typeof r.nam !== 'number') return;
      const ck = Math.max(1, Number(CFG.chuKy) || 1);
      const moc = Math.floor(Math.floor(r.nam) / ck);
      const cu = MOC[r.seed];
      if (cu === undefined || moc < cu) { MOC[r.seed] = moc; ghiJ(KMOC, MOC); return; } // lần đầu thấy kiếp / vừa nạp save cũ: chỉ đặt mốc
      if (moc > cu) choLuu = true;
      if (!choLuu || dangBan()) return;
      if (hen) return; // đã hẹn (không dời hẹn, kẻo mod tự chạy đổi state liên tục làm hẹn trôi mãi)
      hen = setTimeout(async () => { // đợi thao tác (bế quan, di chuyển) ghi xong rồi mới xuất
        hen = 0;
        const r2 = S()?.run;
        if (!choLuu || !r2) return;
        if (dangBan()) return; // đang đánh: lần đổi state sau sẽ hẹn lại
        const m2 = Math.floor(Math.floor(r2.nam) / ck);
        if (m2 <= (MOC[r2.seed] ?? -Infinity)) { choLuu = false; return; }
        const kq = await luu('tu');
        if (kq) { MOC[r2.seed] = m2; ghiJ(KMOC, MOC); choLuu = false; }
      }, 1500);
    }
    tt.subscribe(() => { try { xet(); } catch (e) { mod.log('xet lỗi', e); } });
    xet();

    // ---------- khôi phục ----------
    async function khoiPhuc(m, hoi) {
      const ok = await tt.ui.confirm(hoi || {
        title: 'Khôi phục bản lưu',
        text: `Nạp bản kiếp ${m.kiep}, năm ${m.nam}${m.ten ? ' (' + m.ten + ')' : ''}, lưu lúc ${gio(m.luc)}?\n` +
          'Toàn bộ tiến trình hiện tại (kể cả điểm luân hồi, ký ức xuyên kiếp) sẽ bị thay bằng bản này. ' +
          'Mod không lưu lại tiến trình hiện tại: muốn giữ thì bấm Lưu ngay trước.',
        ok: 'Khôi phục',
      });
      if (!ok) return false;
      const text = await layData(m.id);
      if (!text) { toast('Tự Lưu Save: bản này mất dữ liệu'); return false; }
      const loi = G().importSave(text);
      if (loi) { toast('Tự Lưu Save: ' + loi); return false; }
      const r = S()?.run;
      if (r) { MOC[r.seed] = Math.floor(Math.floor(r.nam) / Math.max(1, Number(CFG.chuKy) || 1)); ghiJ(KMOC, MOC); }
      toast(`Tự Lưu Save: đã nạp năm ${m.nam}`);
      veLai();
      dongBang(); // nạp xong thì trả màn game ra cho người chơi; lỗi / hủy ở trên đã return nên bảng vẫn mở
      return true;
    }

    // ---------- check point ----------
    // Check point = một bản lưu loại 'cp' (giữ CFG.giuCp bản gần nhất). "Về check point" nạp bản check point MỚI NHẤT của kiếp đang chơi (cùng seed).
    const cpGanNhat = async () => {
      const seed = S()?.run?.seed; // không có kiếp (vd đã về màn chính) thì lấy check point mới nhất bất kỳ
      return (await dsBan()).find((m) => m.loai === 'cp' && (seed === undefined || m.seed === seed)) || null; // dsBan đã xếp mới nhất trước
    };
    async function veCheckPoint() {
      let m;
      try { m = await cpGanNhat(); } catch (e) { datTT('vecp', false, 'Không đọc được check point: ' + (e?.message || e)); return; }
      if (!m) { toast('Tự Lưu Save: kiếp này chưa có check point'); datTT('vecp', false, 'Kiếp này chưa có check point: bấm Đặt check point trước'); return; }
      const nam = Math.floor(S()?.run?.nam ?? m.nam);
      const ok = await khoiPhuc(m, {
        title: 'Về check point',
        text: `Nạp lại check point năm ${m.nam}${m.ten ? ' (' + m.ten + ')' : ''}, đặt lúc ${gio(m.luc)}?\n` +
          `Mọi thứ từ lúc đó tới giờ (đang năm ${nam}) sẽ mất, kể cả điểm luân hồi, ký ức xuyên kiếp. ` +
          'Muốn giữ tiến trình hiện tại thì bấm Lưu ngay hoặc Đặt check point trước.',
        ok: 'Về check point',
      });
      if (ok) datTT('vecp', true, `Đã về check point năm ${m.nam} (đặt lúc ${gio(m.luc)})`);
    }

    // ---------- nút Checkpoint nổi ----------
    // Chỉ hai nút hành động mới gọi luu/veCheckPoint như bảng chính.
    function ganCheckpointNoi() {
      const id = ID + '-checkpoint';
      const key = 'mod:' + ID + ':vitri-checkpoint';
      let viTri = docJ(key, null); // tỉ lệ vị trí trong vùng kéo được, độc lập kích thước màn hình
      const cu = document.getElementById(id);
      cu?.tlsHuy?.();
      cu?.remove();
      const box = document.createElement('div');
      box.id = id;
      box.hidden = true;
      const css = document.createElement('style');
      css.textContent = `
        #${id} { position:fixed; right:max(8px, env(safe-area-inset-right)); bottom:calc(74px + env(safe-area-inset-bottom)); z-index:14; color-scheme:dark; color:#fff7df; font:14px/1.4 system-ui,sans-serif }
        #${id} button { min-height:44px; border:1px solid #9b865d; border-radius:8px; padding:6px 10px; color:inherit; background:#332a1c; font:inherit; cursor:pointer }
        #${id} button:focus-visible { outline:2px solid #ffd385; outline-offset:2px }
        #${id} button:disabled { opacity:.6; cursor:default }
        #${id} > button { display:grid; place-items:center; width:44px; height:44px; padding:0; background:transparent; border:0; border-radius:50%; touch-action:none; user-select:none; cursor:grab }
        #${id} > button:active { cursor:grabbing }
        #${id} > button span { display:grid; place-items:center; width:30px; height:30px; border:1px solid #9b865d; border-radius:50%; box-sizing:border-box; background:#332a1c; box-shadow:0 2px 8px #0007; pointer-events:none }
        #${id}-panel { position:absolute; box-sizing:border-box; width:288px; overflow:auto; padding:10px; background:#211c14; border:1px solid #9b865d; border-radius:10px; box-shadow:0 4px 16px #0008 }
        #${id}-panel button { display:block; width:100%; margin:5px 0 0 }
        #${id}-panel p { margin:5px 0; overflow-wrap:anywhere }
        #${id}[hidden], #${id}-panel[hidden] { display:none }
      `;
      box.append(css);
      const safe = document.createElement('i');
      safe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      const nut = (chu, lam) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = chu;
        b.onclick = lam;
        return b;
      };
      const panel = document.createElement('section');
      panel.id = id + '-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Checkpoint');
      panel.tabIndex = -1;
      panel.hidden = true;
      const thongTin = document.createElement('p');
      thongTin.textContent = 'Đặt mốc ở trạng thái hiện tại hoặc nạp mốc mới nhất của kiếp này.';
      const ketQua = document.createElement('p');
      ketQua.setAttribute('role', 'status');
      let drag = null;
      let chanClick = false;
      const mo = nut('', (e) => {
        if (chanClick && e?.detail) { chanClick = false; return; }
        if (!panel.hidden) { dong(); return; }
        panel.hidden = false;
        mo.setAttribute('aria-expanded', 'true');
        document.addEventListener('pointerdown', ngoai);
        dongBo();
        (dat.disabled ? panel : dat).focus();
      });
      const icon = document.createElement('span');
      icon.textContent = '📍';
      icon.setAttribute('aria-hidden', 'true');
      mo.append(icon);
      mo.title = 'Checkpoint · giữ và kéo để đổi vị trí';
      mo.setAttribute('aria-label', 'Checkpoint');
      mo.setAttribute('aria-expanded', 'false');
      mo.setAttribute('aria-haspopup', 'dialog');
      mo.setAttribute('aria-controls', panel.id);
      function dong(traFocus = true) {
        panel.hidden = true;
        mo.setAttribute('aria-expanded', 'false');
        document.removeEventListener('pointerdown', ngoai);
        if (traFocus && !box.hidden) mo.focus();
      }
      let dangLam = false;
      async function lam(f, loai) {
        if (dangLam) return;
        dangLam = true;
        dongBo();
        try { await f(); }
        catch (e) { datTT(loai, false, 'Lỗi checkpoint: ' + (e?.message || e)); }
        finally { dangLam = false; dongBo(); }
      }
      const dat = nut('Đặt check point', () => lam(() => luu('cp'), 'cp'));
      const ve = nut('Về check point', () => {
        // Nhường lớp hiển thị và bàn phím cho xác nhận có sẵn của game.
        dong();
        return lam(veCheckPoint, 'vecp');
      });
      panel.append(thongTin, dat, ve, ketQua);
      box.append(panel, mo, safe);
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) {
          e.stopPropagation();
          dong();
        }
      });
      function ngoai(e) {
        if (!box.isConnected || !box.contains(e.target)) dong(false);
      }

      const vv = window.visualViewport;
      const kep = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));
      const tyLe = (n) => Number.isFinite(n) ? kep(n, 0, 1) : null;
      const kichThuoc = 44;
      function mien() {
        const co = typeof getComputedStyle === 'function' ? getComputedStyle(safe) : {};
        const canh = (b) => Math.max(8, parseFloat(co[b]) || 0);
        const x = vv?.offsetLeft ?? 0; const y = vv?.offsetTop ?? 0;
        return {
          l: x + canh('paddingLeft'), r: x + (vv?.width ?? window.innerWidth ?? 390) - canh('paddingRight'),
          t: y + canh('paddingTop'), b: y + (vv?.height ?? window.innerHeight ?? 844) - canh('paddingBottom'),
        };
      }
      function datViTri(x, y, m) {
        x = kep(x, m.l, m.r - kichThuoc); y = kep(y, m.t, m.b - kichThuoc);
        Object.assign(box.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
        return { x, y };
      }
      function veViTri() {
        if (box.hidden || !box.isConnected || drag?.moved) return;
        const m = mien();
        const fx = tyLe(viTri?.x), fy = tyLe(viTri?.y);
        const { x, y } = datViTri(fx === null ? m.r - kichThuoc : m.l + fx * (m.r - m.l - kichThuoc),
          fy === null ? m.b - kichThuoc - 66 : m.t + fy * (m.b - m.t - kichThuoc), m);
        if (!panel.hidden) {
          const w = Math.max(0, Math.min(288, m.r - m.l));
          panel.style.width = w + 'px';
          const gap = 6;
          const tren = y - m.t - gap, duoi = m.b - y - kichThuoc - gap;
          const moLen = tren >= Math.min(panel.scrollHeight + 2, 340) || tren >= duoi;
          const cao = Math.max(0, Math.min(340, moLen ? tren : duoi));
          panel.style.maxHeight = cao + 'px';
          panel.style.left = (kep(x + kichThuoc - w, m.l, m.r - w) - x) + 'px';
          panel.style.top = (moLen ? -gap - panel.offsetHeight : kichThuoc + gap) + 'px';
        }
      }
      mo.addEventListener('pointerdown', (e) => {
        if (drag || !e.isPrimary || e.button !== 0) return;
        const r = mo.getBoundingClientRect();
        chanClick = false;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false };
        mo.setPointerCapture(e.pointerId);
      });
      mo.addEventListener('pointermove', (e) => {
        if (e.pointerId !== drag?.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
        if (!drag.moved && !panel.hidden) dong(false);
        drag.moved = true;
        chanClick = true;
        datViTri(e.clientX - drag.dx, e.clientY - drag.dy, mien());
      });
      function ketThucKeo(e) {
        if (e.pointerId !== drag?.id) return;
        const { dx, dy, moved } = drag;
        drag = null;
        if (moved && e.type === 'pointerup') {
          const m = mien();
          const { x, y } = datViTri(e.clientX - dx, e.clientY - dy, m);
          viTri = { x: (x - m.l) / Math.max(1, m.r - m.l - kichThuoc), y: (y - m.t) / Math.max(1, m.b - m.t - kichThuoc) };
          ghiJ(key, viTri);
        }
        veViTri();
      }
      for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture']) mo.addEventListener(evt, ketThucKeo);
      window.addEventListener?.('resize', veViTri);
      vv?.addEventListener('resize', veViTri);
      vv?.addEventListener('scroll', veViTri);
      box.tlsHuy = () => {
        dong(false);
        window.removeEventListener?.('resize', veViTri);
        vv?.removeEventListener('resize', veViTri);
        vv?.removeEventListener('scroll', veViTri);
      };

      (document.body || document.documentElement).append(box);
      function dongBo() {
        if (!box.isConnected) return;
        const ly = lyDoKhongLuu();
        const ban = dangBan();
        // Tự Săn của mod khác vào trận rồi ra liên tục: bảng đang mở mà cứ ẩn theo trận thì không bấm kịp nút nào.
        const an = !CFG.nutCp || !!ly || (ban && panel.hidden);
        box.hidden = an;
        if (an && !panel.hidden) dong(false);
        ve.disabled = dangLam || !!ly;
        dat.disabled = ve.disabled || ban; // nạp mốc cũ thì không phụ thuộc trận đang đánh
        const ttCp = trangThai && ['cp', 'vecp'].includes(trangThai.loai) && Date.now() - trangThai.luc < 10 * 60000 ? trangThai.chu : '';
        if (ketQua.textContent !== ttCp) ketQua.textContent = ttCp;
        veViTri();
      }
      veCheckpointNoi = dongBo;
      datLaiCpNoi = () => { viTri = null; ghiJ(key, null); veViTri(); };
      tt.subscribe(dongBo);
      dongBo();
    }
    ganCheckpointNoi();

    // ---------- bảng ----------
    const o = mod.ui.addPanel({
      id: 'bang',
      title: 'Tự Lưu Save ' + BAN,
      mount(el) {
        // Mỗi widget của kit là một cổng React của game; xóa khỏi DOM mà không destroy() thì nó vẫn sống (rò rỉ, càng vẽ lại càng nặng).
        const kit0 = tt.ui.kit;
        let wg = [];
        const kit = new Proxy(kit0, { get: (o, k) => (typeof o[k] === 'function' ? (...a) => { const w = o[k](...a); if (w && typeof w.destroy === 'function') wg.push(w); return w; } : o[k]) });
        const huyWg = () => { const c = wg; wg = []; for (const w of c) { try { w.destroy(); } catch { /* */ } } };
        // Bảng mod nằm trong .hud-phai (z auto), cùng lớp với bảng giữa của game (.hud-giua-khung z 6, ví dụ bảng địa điểm).
        // Cửa sổ hẹp thì bảng giữa đè lên bảng mod, bấm chuột trúng bảng game chứ không trúng nút. Nâng riêng khung bảng này lên 10:
        // trên bảng giữa (6), dưới nút Mod (15), hộp xác nhận (.hud-man 20/60), menu chọn (.ui-popup 200) và toast của game.
        const khung = el.closest('.mod-panel');
        const khungCu = khung && { z: khung.style.zIndex, p: khung.style.position };
        if (khung) {
          khung.style.zIndex = '10';
          if (getComputedStyle(khung).position === 'static') khung.style.position = 'relative';
        }
        const hop = document.createElement('div');
        el.append(hop);
        let song = true;
        let luot = 0; // lần vẽ mới nhất; lần cũ đang đợi IndexedDB thì dừng, không vẽ chồng
        let maKiepPhamVi = 'seed';
        let maKiepNhap = '';
        const hang = (...kids) => { const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0'; d.append(...kids); return d; };
        const chu = (s, css) => { const d = document.createElement('div'); d.textContent = s; if (css) d.style.cssText = css; return d; };

        async function ve() {
          if (!song) return;
          const toi = ++luot;
          huyWg();
          hop.replaceChildren();
          const dongTT = (cac) => { // kết quả lần bấm gần nhất, chỉ hiện dưới đúng cụm nút đã bấm
            if (!trangThai || !cac.includes(trangThai.loai) || Date.now() - trangThai.luc >= 10 * 60000) return;
            const mau = trangThai.ok === true ? '#2f855a' : trangThai.ok === false ? '#c53030' : 'inherit';
            hop.append(chu(`${gio(trangThai.luc)} · ${trangThai.chu}`, `color:${mau};font-size:.9em;font-weight:600`));
          };
          hop.append(kit.section({ title: 'Mã kiếp' }));
          hop.append(chu('Lấy mã để bắt đầu lại từ đầu bằng seed đã chọn. Mã đầy đủ có thể dài vì chứa snapshot meta.', 'opacity:.75;font-size:.9em'));
          const loaiMa = document.createElement('select');
          loaiMa.style.cssText = 'max-width:100%;padding:6px;border:1px solid rgba(127,127,127,.45);border-radius:4px;background:inherit;color:inherit';
          loaiMa.innerHTML = '<option value="seed">Seed thuần · dùng meta hiện tại khi nạp</option><option value="day_du">Mã đầy đủ · seed + cấu hình + snapshot meta</option>';
          loaiMa.value = maKiepPhamVi;
          loaiMa.onchange = () => { maKiepPhamVi = loaiMa.value === 'day_du' ? 'day_du' : 'seed'; };
          hop.append(hang(loaiMa));
          const oMa = document.createElement('textarea');
          oMa.value = maKiepNhap;
          oMa.rows = 4;
          oMa.placeholder = 'Mã sẽ hiện ở đây; dán mã vào ô này để nạp';
          oMa.setAttribute('aria-label', 'Mã kiếp');
          oMa.style.cssText = 'box-sizing:border-box;width:100%;max-width:100%;resize:vertical;padding:7px;border:1px solid rgba(127,127,127,.45);border-radius:4px;background:inherit;color:inherit;font:12px monospace';
          oMa.oninput = () => { maKiepNhap = oMa.value; };
          hop.append(oMa);
          hop.append(hang(
            kit.button({ text: '🔁 Chơi lại seed này', kind: 'chinh', onClick: async () => {
              try {
                const code = layMaKiep('seed');
                maKiepNhap = code; oMa.value = code;
                const ok = await tt.ui.confirm({
                  title: 'Chơi lại kiếp bằng seed hiện tại?',
                  text: 'Kiếp hiện tại sẽ bị thay bằng một kiếp mới từ đầu với cùng seed, dùng meta và cấu hình khởi đầu hiện tại. Mod sẽ tạo bản dự phòng trước khi bắt đầu.',
                  ok: 'Chơi lại',
                });
                if (ok) await napMaKiep(code);
              } catch (e) { toast('Tự Lưu Save: ' + (e?.message || e)); }
            } }),
            kit.button({ text: 'Lấy mã & chép', kind: 'chinh', onClick: async () => {
              try {
                const code = layMaKiep(maKiepPhamVi);
                maKiepNhap = code; oMa.value = code;
                toast(await chepVanBan(code, oMa) ? 'Đã chép mã kiếp' : 'Mã đã hiện trong ô; hãy chép thủ công');
              } catch (e) { toast('Tự Lưu Save: ' + (e?.message || e)); }
            } }),
            kit.button({ text: 'Nạp mã · kiếp mới', onClick: async () => {
              try {
                const code = oMa.value || maKiepNhap;
                const x = giaiMaKiep(code);
                const ok = await tt.ui.confirm({
                  title: 'Bắt đầu kiếp mới theo mã?',
                  text: x.mode === 'day_du'
                    ? 'Kiếp hiện tại sẽ bị thay. Mã đầy đủ sẽ thay meta xuyên kiếp hiện tại bằng snapshot đã đóng gói; bản dự phòng sẽ được dùng để hoàn tác nếu game không tạo đúng kiếp.'
                    : 'Kiếp hiện tại sẽ bị thay. Mã seed thuần dùng meta và cấu hình khởi đầu hiện tại; bản dự phòng sẽ được dùng để hoàn tác nếu game không tạo đúng kiếp.',
                  ok: 'Bắt đầu kiếp mới',
                });
                if (!ok) return;
                await napMaKiep(code);
              } catch (e) { toast('Tự Lưu Save: ' + (e?.message || e)); }
            } }),
          ));
          hop.append(kit.section({ title: 'Check point' }));
          hop.append(hang(
            kit.button({ text: '📍 Đặt check point', kind: 'chinh', tip: 'Lưu trạng thái hiện tại làm điểm quay lại', onClick: () => { luu('cp').catch((e) => mod.log('Đặt check point lỗi', e)); } }),
            kit.button({ text: '↩ Về check point', tip: 'Nạp lại check point mới nhất của kiếp đang chơi', onClick: () => { veCheckPoint().catch((e) => mod.log('Về check point lỗi', e)); } }),
          ));
          dongTT(['cp', 'vecp']);
          const cpDong = chu('', 'opacity:.75;font-size:.9em');
          hop.append(cpDong);
          hop.append(hang(chu('Giữ check point gần nhất (không tính bản ghim)'), kit.input({
            type: 'number', value: CFG.giuCp, min: 1, max: 50,
            onChange: (v) => { CFG.giuCp = Math.max(1, Math.min(50, Math.floor(Number(v) || 1))); luuCfg(); },
            onEnter: () => xoayVong().then(ve),
          })));
          hop.append(kit.section({ title: 'Cài đặt' }));
          hop.append(hang(kit.checkbox({ label: 'Hiện nút Checkpoint nổi', checked: CFG.nutCp, onChange: (v) => { CFG.nutCp = v; luuCfg(); veCheckpointNoi(); } })));
          hop.append(hang(kit.button({ text: 'Đặt lại vị trí nút Checkpoint', onClick: datLaiCpNoi })));
          hop.append(hang(kit.checkbox({ label: 'Bật tự lưu', checked: CFG.bat, onChange: (v) => { CFG.bat = v; luuCfg(); xet(); } })));
          hop.append(hang(chu('Lưu mỗi'), kit.select({
            options: CHU_KY.map((n) => ({ value: String(n), label: n + ' năm' })), value: String(CFG.chuKy),
            onChange: (v) => { CFG.chuKy = Number(v); luuCfg(); for (const k in MOC) delete MOC[k]; ghiJ(KMOC, MOC); xet(); },
          })));
          hop.append(hang(chu('Giữ bản tự động gần nhất (không tính bản ghim)'), kit.input({
            type: 'number', value: CFG.giu, min: 1, max: 200,
            onChange: (v) => { const n = Math.max(1, Math.min(200, Math.floor(Number(v) || 1))); CFG.giu = n; luuCfg(); },
            onEnter: () => xoayVong().then(ve),
          })));
          hop.append(hang(kit.checkbox({ label: 'Báo khi tự lưu', checked: CFG.bao, onChange: (v) => { CFG.bao = v; luuCfg(); } })));
          hop.append(hang(kit.checkbox({ label: 'Đồng thời tải tệp .vkt về máy', hint: 'mỗi lần tự lưu, trình duyệt có thể hỏi cho phép tải nhiều tệp', checked: CFG.taiVe, onChange: (v) => { CFG.taiVe = v; luuCfg(); } })));
          const ly = lyDoKhongLuu();
          // Không khóa nút theo lúc vẽ bảng (bảng không vẽ lại khi kiếp đổi): bấm thì xét lại, không lưu được thì ghi lý do ngay dưới
          hop.append(hang(kit.button({ text: 'Lưu ngay', kind: 'chinh', onClick: () => { luu('tay').catch((e) => mod.log('Lưu ngay lỗi', e)); } })));
          dongTT(['tay', 'tu']);
          const r = S()?.run;
          if (ly) hop.append(chu('Không lưu được lúc này: ' + ly, 'opacity:.7;font-size:.9em'));
          else if (r) {
            const ck = Math.max(1, Number(CFG.chuKy) || 1);
            const ke = (Math.floor(Math.floor(r.nam) / ck) + 1) * ck;
            hop.append(chu(`Năm hiện tại ${Math.floor(r.nam)} · lần tự lưu kế: năm ${ke}${dangBan() ? ' (đợi đánh xong)' : ''}`, 'opacity:.75;font-size:.9em'));
          }

          let ds = [];
          try { ds = await dsBan(); } catch (e) { if (song && toi === luot) hop.append(chu('Không mở được IndexedDB: ' + (e?.message || e), 'color:#c53030')); return; }
          if (!song || toi !== luot) return;
          const cpMoi = ds.find((m) => m.loai === 'cp' && m.seed === S()?.run?.seed);
          cpDong.textContent = cpMoi ? `Check point gần nhất của kiếp này: năm ${cpMoi.nam} · ${gio(cpMoi.luc)}${cpMoi.ghim ? ' · 📌' : ''}` : 'Kiếp này chưa có check point.';
          const tong = ds.reduce((a, m) => a + (m.size || 0), 0);
          hop.append(kit.section({ title: `Bản đã lưu (${ds.length}, ${kb(tong)})` }));
          if (navigator.storage?.estimate) {
            navigator.storage.estimate().then((e) => { if (song && e?.quota) dung.textContent = `Trình duyệt cho phép ~${kb(e.quota)}, đang dùng ${kb(e.usage || 0)} (cả game).`; }).catch(() => {});
          }
          const dung = chu('', 'opacity:.7;font-size:.85em');
          hop.append(dung);
          if (!ds.length) { hop.append(kit.empty ? kit.empty({ text: 'Chưa có bản nào' }) : chu('Chưa có bản nào')); }
          const seedNay = r?.seed;
          ds.sort((a, b) => (b.ghim ? 1 : 0) - (a.ghim ? 1 : 0) || b.luc - a.luc); // bản ghim lên đầu
          dienCanhGioi(ds).then((co) => { if (co && song) ve(); }).catch((e) => mod.log('điền cảnh giới lỗi', e));
          for (const m of ds) {
            const cgTxt = tenCG(m.cg, m.tcg);
            const tt1 = `${m.ghim ? '📌 ' : ''}Kiếp ${m.kiep} · năm ${m.nam} · ${m.tuoi} tuổi${cgTxt ? ' · ' + cgTxt : ''}${m.ten ? ' · ' + m.ten : ''}`;
            const tt2 = `${TEN_LOAI[m.loai] || m.loai} · ${gio(m.luc)} · ${kb(m.size)}${m.seed !== seedNay ? ' · kiếp khác' : ''}`;
            const k = document.createElement('div');
            k.style.cssText = 'border-top:1px solid rgba(127,127,127,.25);padding:4px 0';
            k.append(chu(tt1, 'font-weight:600'), chu(tt2, 'opacity:.75;font-size:.85em'));
            k.append(hang(
              kit.button({ text: 'Tải về', kind: 'nho', onClick: async () => { const t = await layData(m.id); if (t) taiTep(m, t); else toast('Bản này mất dữ liệu'); } }),
              kit.button({ text: 'Khôi phục', kind: 'nho', onClick: () => khoiPhuc(m) }),
              kit.button({ text: m.ghim ? 'Bỏ ghim' : '📌 Ghim', kind: 'nho', tip: 'Bản ghim không bị xóa khi xoay vòng và không tính vào số bản giữ', onClick: async () => {
                await datGhim(m.id, !m.ghim); ve();
              } }),
              kit.button({ text: 'Xóa', kind: 'nho', onClick: async () => {
                if (await tt.ui.confirm({ title: 'Xóa bản lưu', text: `Xóa bản kiếp ${m.kiep} năm ${m.nam}${m.ghim ? ' (đang ghim)' : ''}?`, ok: 'Xóa' })) { await xoaBan([m.id]); ve(); }
              } }),
            ));
            hop.append(k);
          }
        }
        veLai = () => { ve().catch((e) => mod.log('vẽ lỗi', e)); };
        dongBang = () => {
          try {
            const nut = khung && khung.isConnected && khung.querySelector('.mod-panel-dau button.mod-nut-icon');
            if (nut) { nut.click(); return true; }
          } catch (e) { mod.log('đóng bảng lỗi', e); }
          return false;
        };
        veLai();
        return () => {
          song = false; veLai = () => {}; dongBang = () => false; huyWg();
          if (khung) { khung.style.zIndex = khungCu.z; khung.style.position = khungCu.p; }
        };
      },
    });
    void o;

    globalThis.__TLS_DO = async () => ({ ban: BAN, cfg: CFG, moc: MOC, ly: lyDoKhongLuu(), dangGhi, trangThai, cp: await cpGanNhat(), ds: await dsBan() });
    mod.log('Tự Lưu Save ' + BAN + ' sẵn sàng');
  },
});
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
})("tu_luu_save", "0.2.5", "Tự Lưu Save");
/*@HET CAP_NHAT*/
