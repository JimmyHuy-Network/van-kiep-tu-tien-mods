;(function () {
  'use strict';

  const ID = 'ho_dao_build';
  const VER = '0.1.3';
  const NAME = 'Hộ Đạo Build';
  const V8 = 'ho_tro_tan_thu_tm_v8';
  const LAUNCH_SIZE = 44;
  /* @BUILD_OWNERSHIP */
  const mods = window.tuTienMods ||= [];
  if (mods.some((entry) => entry.id === ID)) return;
  const BUILD_OWNER = vkBuildOwnership(ID);

  mods.push({
    id: ID, name: NAME, version: VER, apiVersion: 1,
    ready(tt, mod) {
      start(tt, mod);
    },
  });

  function start(TT, MOD) {
    const prefix = 'mod:' + ID + ':';
    const lsGet = (key, fallback) => {
      try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
      catch { return fallback; }
    };
    const lsSet = (key, value) => {
      try { localStorage.setItem(prefix + key, JSON.stringify(value)); }
      catch { /* bộ nhớ đầy hoặc trình duyệt tắt lưu trữ */ }
    };
    const saved = lsGet('cfg', {});
    const CFG = {
      watch: [], sub: {}, tat: {}, heLo: false,
      kmTuDong: false, kmBuildTuDong: false, kmTuDongBamBuild: true,
      kmThaoMax: 2, kmDuDoan: true, kmDuDoanXa: 0, kmMau: true,
      kmBamMau: false, kmBoRieng: true, khoaTuDong: false,
      ...saved,
      sanDang: 0,
      mk: { bat: true, nhieu: 3, ...saved.mk },
      san: {
        mau: { an_toan: true, ngang_suc: false, hiem: false, tu_dia: false },
        capMode: 'san', boQua: {}, giuVung: true, vung: 3, toiDa: 20,
        chanDuong: 3, gapBienCo: 'an_toan', xuTri: 'tha', biVay: 'dung',
        dungThuong: true, dungTuiDay: true, thoMin: 20, mauMin: 50,
        mauCach: 'danh', chay: 'tu', neTrum: true, veNha: false, boHac: true,
        khongToc: 'bo_qua', dungDotPha: true, anDan: 'tat', catCho: false,
        llDay: 'dung', ht: {}, ...saved.san,
        banTiem: false,
      },
    };
    const saveCfg = () => lsSet('cfg', CFG);
    const note = (error) => { MOD.log?.(NAME + ' · ' + String(error?.message ?? error)); };
    const safe = (callback, fallback) => {
      try { return callback(); } catch (error) { note(error); return fallback; }
    };
    const act = () => {};
    const feed = () => {};
    const notify = () => {};
    const autoBadge = () => {
      const active = AUTO.on || AUTO.choTay || AUTO.choTrip;
      huntStatus.hidden = !active;
      launch.classList.toggle('dang-san', active);
      launch.title = active ? NAME + ' · đang săn món' : NAME;
      if (active) launch.setAttribute('aria-description', 'Đang săn món');
      else launch.removeAttribute('aria-description');
    };
    const autoSync = autoBadge;
    const toast = (message) => {
      if (message) {
        status.textContent = message;
        status.hidden = false;
      }
    };

    let SRC_WARM = false;
    const srcWarm = (after) => {
      if (SRC_WARM) return;
      SRC_WARM = true;
      ranh(() => {
        try {
          const ctx = ctxNow();
          if (ctx) srcMap(ctx);
          if (after) after();
        } finally { SRC_WARM = false; }
      }, 800);
    };

    const legacyV8 = () => mods.some((entry) => entry.id === V8) && !BUILD_OWNER.has(V8);
    const available = () => BUILD_OWNER.canBuild() && !legacyV8();
    const scheduleCheck = () => {
      if (!available() || document.hidden) return;
      const ctx = ctxNow();
      if (ctx) safe(() => kmTuDong(ctx));
    };
    const cnApi = () => null;
    const modTuDongKhac = () => mods.filter((entry) => /ho_tro_tan_thu_(tm|hd)$/.test(entry.id)).map((entry) => entry.name || entry.id);
    const vienSang = (labels) => {
      const button = [...document.querySelectorAll('button')].find((node) =>
        !node.closest('#' + ID + '_panel') && labels.includes(node.textContent.trim()) && node.getClientRects().length);
      if (!button) return false;
      button.scrollIntoView({ block: 'nearest' });
      button.focus();
      return true;
    };

    // No sale, sect task, or chance event is started by the targeted hunt.
    const banStart = () => 0;
    const banStep = () => 0;
    const tongStep = () => 0;
    const tongEncounter = () => undefined;
    const tmBeQuan = () => undefined;
    const cdStep = () => 0;
    const cdEncounter = () => undefined;
    const huyNapKiem = () => false;
    const khoaNhapTu7 = () => 0;
    const vdQuet = (...args) => vdBuildQuet(...args);
    const WIN = { el: null, close };
    const moMuc = ([group, tab]) => {
      if (group === 'td' && tab === 'mt') {
        OPEN.f_build_guide = true;
        lsSet('open', OPEN);
      }
      if (!WIN.el) open(); else render();
      if (group === 'td' && tab === 'mt') {
        content.querySelector('[data-khung="build_guide"]')?.scrollIntoView({ block: 'nearest' });
      }
    };

    /* @BUILD_CORE */

    const launch = el('button');
    launch.id = ID + '_open';
    launch.type = 'button';
    launch.title = NAME;
    launch.dataset.httSkip = '';
    launch.setAttribute('aria-label', NAME);
    launch.setAttribute('aria-controls', ID + '_panel');
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.setAttribute('aria-expanded', 'false');
    const launchIcon = el('span', null, '✦');
    launchIcon.setAttribute('aria-hidden', 'true');
    launch.append(launchIcon);

    const panel = el('dialog');
    panel.id = ID + '_panel';
    panel.dataset.httSkip = '';
    panel.setAttribute('aria-labelledby', ID + '_title');
    const title = el('h2', null, NAME);
    title.id = ID + '_title';
    title.tabIndex = -1;
    const header = el('header');
    header.append(title);
    const status = el('div', S.sub);
    status.setAttribute('role', 'status');
    status.hidden = true;
    const content = el('main');
    const huntStatus = el('div');
    huntStatus.hidden = true;
    huntStatus.append(btn('Dừng săn món', () => {
      AUTO.choTrip = false;
      autoStop('Đạo hữu bấm Dừng săn món.', true);
      autoBadge();
    }, 'nut-phu'));
    panel.append(header, status, huntStatus, content);
    bindTips(panel);

    const style = el('style', null, `
      ${HUY_KM_CSS}
      #ho_dao_build_open {
        --safe-top:env(safe-area-inset-top, 0px); --safe-right:env(safe-area-inset-right, 0px);
        --safe-bottom:env(safe-area-inset-bottom, 0px); --safe-left:env(safe-area-inset-left, 0px);
        position:fixed; top:0; left:0; z-index:990; display:grid; place-items:center; margin:0;
        box-sizing:border-box; width:${LAUNCH_SIZE}px; height:${LAUNCH_SIZE}px; padding:0; border:0;
        border-radius:50%; background:transparent; cursor:grab; touch-action:none;
        user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent;
      }
      #ho_dao_build_open.dang-keo { cursor:grabbing; }
      #ho_dao_build_open[aria-expanded=true] { z-index:1001; }
      #ho_dao_build_open:focus-visible { outline:2px solid var(--muc,#302719); outline-offset:1px; }
      #ho_dao_build_open > span {
        display:grid; place-items:center; box-sizing:border-box; width:32px; height:32px; border-radius:50%;
        border:1px solid #e5cc92; background:#3f503f; color:#fff2c9; font:20px/1 Georgia,serif;
        box-shadow:0 0 0 1px #2e372c, 0 2px 5px #0006; pointer-events:none;
      }
      #ho_dao_build_open[aria-expanded=true] > span { background:#576946; }
      #ho_dao_build_open.dang-san::after {
        content:''; position:absolute; top:5px; right:5px; width:8px; height:8px;
        border:1px solid #3f503f; border-radius:50%; background:#ffd47b; pointer-events:none;
      }
      #ho_dao_build_panel { position:fixed; inset:12px 0 auto; margin:0 auto; z-index:1000; width:min(680px, calc(100% - 20px)); max-width:none; max-height:calc(100% - 24px);
        padding:0; border:1px solid var(--vien-hud,#ad9a75); border-radius:14px;
        background:var(--giay,#f7eedb); color:var(--muc,#302719); box-shadow:0 12px 42px #0005;
        box-sizing:border-box; overflow:auto; overscroll-behavior:contain; }
      #ho_dao_build_panel > header { position:sticky; top:0; z-index:2; display:flex; gap:8px;
        justify-content:space-between; align-items:center; padding:8px 14px;
        border-bottom:1px solid var(--vien-hud,#c4b18d); background:var(--giay,#f7eedb); }
      #ho_dao_build_panel h2 { font-size:19px; margin:0; }
      #ho_dao_build_panel > main { padding:10px 14px 14px; display:grid; gap:8px; min-width:0; }
      #ho_dao_build_panel > div { margin:8px 14px; }
      #ho_dao_build_panel .htt-khung { border:1px solid var(--vien-hud,#c4b18d); border-radius:8px; min-width:0; }
      #ho_dao_build_panel .htt-khung-dau { width:100%; display:flex; align-items:center; gap:6px; min-height:44px;
        text-align:left; padding:6px 8px; border:0; background:transparent; color:inherit; cursor:pointer; }
      #ho_dao_build_panel .htt-khung-dau[aria-expanded=true] .htt-khung-mui { transform:rotate(90deg); }
      #ho_dao_build_panel .htt-khung-than:not([hidden]) { padding:8px; display:grid; gap:6px; }
      #ho_dao_build_panel .htt-nhom-t { font-weight:700; margin-top:5px; }
      #ho_dao_build_panel .htt-bao { display:flex; gap:5px; align-items:center; }
      #ho_dao_build_panel button { max-width:100%; white-space:normal !important; overflow-wrap:anywhere;
        min-height:32px; }
      #ho_dao_build_panel :is(select, input) { max-width:100%; }
      @media (max-width:480px) {
        #ho_dao_build_panel { max-height:calc(100% - 12px); width:calc(100% - 12px); }
        #ho_dao_build_panel > main { padding:8px; }
        #ho_dao_build_panel > header { padding:6px 8px; }
      }
    `);
    document.head.append(style);
    document.body.append(launch, panel);
    bindLauncher();
    BUILD_OWNER.setOpen(open);
    BUILD_OWNER.protect(() => available() ? safe(() => {
      const ctx = ctxNow();
      if (!ctx) return new Set();
      const protectedIds = huyBuildGiu(ctx);
      const boards = watchedBoards();
      for (const ids of Object.values(boards)) {
        for (const id of ids) protectedIds.add(id);
      }
      return protectedIds;
    }, new Set()) : new Set());
    BUILD_OWNER.setShopScan(() => { if (available()) safe(vdBuildQuet); });
    const guarded = (callback) => () => { if (available() && !document.hidden) safe(callback); };
    BUILD_OWNER.every('templates', 30 * 60e3, guarded(() => mauTaiRepo(false)), 4000);
    BUILD_OWNER.every('loadouts-locks', 3000, guarded(() => { boDongBo(); khoaBuild(); }));
    BUILD_OWNER.every('lock-label', 700, guarded(huyKhoaNhan));
    BUILD_OWNER.every('build-badge', 1500, guarded(bvQuet));
    BUILD_OWNER.every('source-arrival', 3000, guarded(huyNguonToiNoi));
    BUILD_OWNER.every('build-auto', 1500, guarded(scheduleCheck));
    BUILD_OWNER.every('build-hunt-wait', 1500, guarded(() => {
      if (AUTO.on || (!AUTO.choTay && !AUTO.choTrip)) return;
      if (huySanMonDungNeuDoiKiep() || !runNow() || runNow().ketThuc) {
        AUTO.choTay = AUTO.choTrip = false;
        autoBadge();
        return;
      }
      const ctx = ctxNow();
      if (!ctx || !ranhViec(ctx) || ctx.run.truyDuoi || !BUILD_OWNER.canAuto()) return;
      AUTO.choTrip = false;
      autoStart(true, 'san');
      autoBadge();
    }));
    setTimeout(guarded(vdBat), 2000);

    const template = lsGet('buildMau', null);
    if (template?.d && !mauHopLe(template.d) && !mauCuHon(template.d)) {
      mauDung(template.d, 'repo', template.t);
    }

    function bindLauncher() {
      const viewport = window.visualViewport;
      const key = 'launcher-position';
      const clamp = (value, max) => Math.min(Math.max(0, value), max);
      let saved = lsGet(key, null);
      let drag = null;
      let releasedAt = -Infinity;

      function bounds() {
        const style = getComputedStyle(launch);
        const inset = (edge) => Math.max(12, parseFloat(style.getPropertyValue('--safe-' + edge)) || 0);
        const left = inset('left');
        const top = inset('top');
        return {
          x: (viewport?.offsetLeft ?? 0) + left,
          y: (viewport?.offsetTop ?? 0) + top,
          width: Math.max(0, (viewport?.width ?? window.innerWidth) - left - inset('right') - LAUNCH_SIZE),
          height: Math.max(0, (viewport?.height ?? window.innerHeight) - top - inset('bottom') - LAUNCH_SIZE),
        };
      }

      function paint(x, y) {
        launch.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
      }

      function place() {
        const area = bounds();
        if (drag?.moved) {
          move(drag.clientX, drag.clientY, area);
          return;
        }
        paint(area.x + clamp(saved?.x ?? 0, 1) * area.width,
          area.y + (saved ? clamp(saved.y, 1) * area.height : Math.max(0, area.height - 62)));
      }

      function move(clientX, clientY, area) {
        const x = clamp(clientX - drag.offsetX - area.x, area.width);
        const y = clamp(clientY - drag.offsetY - area.y, area.height);
        paint(area.x + x, area.y + y);
        return { x: x / (area.width || 1), y: y / (area.height || 1) };
      }

      function track(event) {
        drag.clientX = event.clientX;
        drag.clientY = event.clientY;
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 8) drag.moved = true;
      }

      function toggle() {
        if (panel.open) close(); else open();
      }

      launch.addEventListener('pointerdown', (event) => {
        if (drag || !event.isPrimary || event.button !== 0) return;
        const rect = launch.getBoundingClientRect();
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
          offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top, moved: false };
        launch.setPointerCapture(event.pointerId);
      });
      launch.addEventListener('pointermove', (event) => {
        if (event.pointerId !== drag?.id) return;
        track(event);
        if (!drag.moved) return;
        launch.classList.add('dang-keo');
        move(event.clientX, event.clientY, bounds());
      });
      function finish(event) {
        if (event.pointerId !== drag?.id) return;
        const released = event.type === 'pointerup';
        if (released) track(event);
        const moved = drag.moved;
        if (released && moved) {
          saved = move(event.clientX, event.clientY, bounds());
          lsSet(key, saved);
        }
        drag = null;
        launch.classList.remove('dang-keo');
        if (moved) place();
        try {
          if (released && !moved) toggle();
        } finally {
          releasedAt = performance.now();
        }
      }
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        launch.addEventListener(event, finish);
      }
      launch.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.stopPropagation();
        if (event.repeat) {
          event.preventDefault();
          return;
        }
        releasedAt = -Infinity;
      });
      launch.addEventListener('click', (event) => {
        event.stopPropagation();
        // A compatibility click after a tap or drag can also have detail === 0 in WebKit.
        if (event.detail || event.pointerType || event.sourceCapabilities?.firesTouchEvents ||
            performance.now() - releasedAt < 500) return;
        toggle();
      });
      window.addEventListener('resize', place);
      window.addEventListener('orientationchange', place);
      window.addEventListener('keydown', closeOnEscape, true);
      viewport?.addEventListener('resize', place);
      viewport?.addEventListener('scroll', place);
      if (!Number.isFinite(saved?.x) || !Number.isFinite(saved?.y)) saved = null;
      place();
    }

    function watchedBoards() {
      return CFG.watchByLoadout?.life === mauKiep() ? CFG.watchByLoadout.boards : {};
    }

    function watchPanel(ctx) {
      const life = mauKiep();
      const board = boAct(ctx.run.nhanVat);
      const boardWatch = () => watchedBoards()[board] || [];
      return fold('build_watch', 'Tìm và canh đồ', 'Bộ ' + (board + 1) + ' · ' + boardWatch().length + ' món đang canh', (body) => {
        const field = el('input');
        field.type = 'search';
        field.placeholder = 'Tên hoặc ID món';
        field.setAttribute('aria-label', 'Tìm món để canh');
        const results = el('div', 'display:grid;gap:8px');
        const draw = () => {
          const query = norm(field.value);
          const ids = query ? [...ctx.content.items.values()]
            .filter((item) => norm(item.ten).includes(query) || item.id.includes(query))
            .slice(0, 12).map((item) => item.id) : boardWatch();
          results.replaceChildren();
          const current = ctxNow();
          CFG.watch = boardWatch();
          const hits = !query && current ? safe(() => nodeHits(current), []) : [];
          for (const id of ids) {
            const item = card(itemName(ctx, id), '');
            const on = boardWatch().includes(id);
            item.append(row(btn(on ? 'Thôi canh' : 'Canh món', () => {
              const nv = runNow()?.nhanVat;
              if (!nv || life !== mauKiep() || board !== boAct(nv)) { render(); return; }
              const list = boardWatch();
              CFG.watchByLoadout = {
                life, boards: { ...watchedBoards(), [board]: on ? list.filter((value) => value !== id) : [id, ...list].slice(0, 20) },
              };
              saveCfg();
              draw();
            })));
            item.append(huyMoNguon(id, 'watch'));
            for (const hit of hits.filter((entry) => entry.id === id)) {
              const detail = (hit.chac ? '' : 'Có thể · ') + hit.why + ' · ' + placeName(current, hit.slot);
              item.append(line(detail, goBtn(current, hit.slot)));
            }
            safe(() => huyNoiSan(ctx, id, item, srcMap(ctx), true));
            results.append(item);
          }
          if (!ids.length) results.append(el('p', S.sub, query ? 'Không tìm thấy món.' : 'Chưa có món đang canh.'));
        };
        field.oninput = draw;
        body.append(field, results);
        draw();
      });
    }

    function render() {
      if (!panel.open) return;
      content.replaceChildren();
      if (!available()) {
        content.append(card('Cần cập nhật V8', 'Hãy dùng gói V8 đi kèm hoặc tắt V8 trong Mods để sử dụng Hộ Đạo Build.', 'vang'));
        return;
      }
      const ctx = ctxNow();
      if (!ctx) {
        content.append(card('Chưa có nhân vật', 'Vào kiếp rồi mở lại bảng Build.', 'vang'));
        return;
      }

      safe(() => {
        if (Array.isArray(CFG.watch) && CFG.watch.length && !CFG.watchByLoadout) {
          CFG.watchByLoadout = { life: mauKiep(), boards: { [boAct(ctx.run.nhanVat)]: CFG.watch } };
          saveCfg();
        }
        OPEN.f_km_bang ??= true;
        huyKmView(content, ctx, render);
        content.append(fold('build_guide', 'Cách vận hành theo hướng tu', '', (body) => {
          body.append(huyLoTrinhHuong(ctx));
        }), watchPanel(ctx));
      });
    }

    function open() {
      const opening = !panel.open;
      if (opening) panel.show();
      WIN.el = panel;
      launch.setAttribute('aria-expanded', 'true');
      render();
      if (opening) title.focus({ preventScroll: true });
    }

    function closeOnEscape(event) {
      if (event.key !== 'Escape' || !panel.open) return;
      const path = event.composedPath();
      if (!path.includes(launch) && !path.includes(panel)) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }

    function close() {
      hideTip();
      panel.close();
      WIN.el = null;
      launch.setAttribute('aria-expanded', 'false');
      launch.focus({ preventScroll: true });
    }
  }
})();
