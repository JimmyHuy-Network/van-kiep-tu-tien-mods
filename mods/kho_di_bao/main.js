(function () {
  'use strict';

  const ID = 'kho_di_bao';
  const VER = '0.2.8';
  const TITLE = 'Kho Dị Bảo';
  const SLOT_KEY = 'mod:' + ID + ':so-o';
  const CARRY = 'core/progress/relicCarry';
  const RUN = 'core/kernel/run';
  const RELICS = 'core/progress/relics';
  const EFFECTS = 'core/kernel/effects';
  const TIME = 'core/kernel/time';
  const CONTEXT = 'core/kernel/context';
  const CHARACTER = 'core/character/character';
  const UI = 'hud/screens/RelicCarrySelection';
  const LONG_LIFE = 'the_chat.truong_sinh';
  const LIFE_OPTION = 'tho_menh_truong_sinh';
  const LIFE_LABEL = 'Thọ mệnh trường sinh';
  const PILL_NAME = 'Túc Kiếp Quy Nguyên Đan';
  const PILL_HINT = 'Dùng từ Luyện Khí. Nâng các chỉ số gốc gồm Thần thức, Ngộ tính, Khí vận, Thân pháp, Căn cốt và Đạo tâm lên mức của kiếp liền trước nếu hiện thấp hơn. Đạo tâm cần có dữ liệu gốc đã lưu. Tiêu hao một viên.';
  const STATS = {
    than_thuc: 'Thần thức',
    ngo_tinh: 'Ngộ tính',
    khi_van: 'Khí vận',
    than_phap: 'Thân pháp',
    can_cot: 'Căn cốt',
  };

  // Danh mục của Kho. Món vongXuyenOnly tách khỏi
  // Bảo lục và bảng rơi gốc, ngay cả khi có trong túi. Món khác có thể khai báo
  // riêng ở đây và cơ chế riêng, không cần sửa nội dung game hoặc mod khác.
  const KHO = Object.freeze({
    bat_diet: Object.freeze({
      vongXuyenOnly: true,
      content: Object.freeze({
        id: 'item.kho_di_bao_bat_diet',
        ten: PILL_NAME,
        loai: 'dan_duoc',
        dung: [{ kho_di_bao_uong: true }],
        pham_cap: 8,
        tag: ['nghich_thien', 'chi_khai_bao'],
        goi_y: 'Theo hồn phách qua Bến Vong Xuyên. Dùng từ Luyện Khí.',
        mo_ta: 'Lấy một sợi tàn ấn chân linh của kiếp trước làm dẫn, phong vào đan thai. Qua Vong Xuyên, thân cũ đã tan mà căn cơ và Đạo tâm vẫn còn dấu. Chỉ khi linh khí nhập thể mới luyện hóa được đan lực.',
      }),
    }),
  });
  const BAT_DIET = KHO.bat_diet.content;
  const BEN_ONLY = new Set(Object.values(KHO).filter(m => m.vongXuyenOnly).map(m => m.content.id));
  const finite = (n) => typeof n === 'number' && Number.isFinite(n);
  // Đọc chỉ số gốc, không đọc effectiveStat có cộng kinh mạch. Game cho phép số lẻ,
  // có sàn 0 và không có trần. Snapshot cũ có thể thiếu trường này.
  const daoTamGoc = (chiSo) => {
    const value = chiSo?.dao_tam;
    return finite(value) && value >= 0 ? value : undefined;
  };
  const daoTamThieu = 'Đạo tâm không có dữ liệu gốc của kiếp trước.';
  const copyStats = (nv) => {
    const stats = {};
    for (const k of Object.keys(STATS)) {
      if (!finite(nv?.chiSo?.[k])) return null;
      stats[k] = nv.chiSo[k];
    }
    return stats;
  };
  const runKey = (run) => {
    if (!Number.isInteger(run?.kiep) || !finite(run.namBatDau) ||
      !['number', 'string'].includes(typeof run.seed) || typeof run.banDo !== 'string') return null;
    return JSON.stringify([run.kiep, run.seed, run.banDo, run.namBatDau]);
  };
  const prior = (meta) => {
    const p = meta?.modData?.[ID]?.prior;
    if (typeof p?.key !== 'string' || typeof p.map !== 'string' ||
      !Number.isInteger(p.kiep) || p.kiep !== meta?.kiep ||
      p.kiep !== meta.chuyenKiepTruoc?.kiep || !copyStats({ chiSo: p.stats })) return null;
    return p;
  };
  const capValue = (v) => Number.isInteger(v) && v >= 0 && v <= 20 ? v : null;
  let cap = null;
  let enabled = false;
  let nativeSlots;
  let tt;
  // Các hàm game mà mod phải thay được, kèm dấu mã nguồn lúc viết mod. So dấu chứ không so số bản: game từng
  // được đăng lại với hàm khác dưới cùng số 0.3.4b, còn bản mới không đụng các hàm này thì mod vẫn chạy đúng.
  const patched = [];
  let changed; // tên các hàm đã khác dấu; null là không đọc được bảng dấu của game
  let check;
  let startLongLife;

  // Mỗi cơ chế tự so đủ dấu của các hàm cần dùng. Chọn ở bến, cấp viên và uống
  // đi liền nhau nên chuỗi đan phải nghỉ nếu thiếu một khâu.
  async function fingerprints() {
    try {
      const res = await fetch('/mod/patchable.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      const { files } = await res.json();
      return files ?? null;
    } catch { return null; }
  }

  function changedFunctions(files, patches) {
    return files && patches.filter(p => !p.ok || files[p.path]?.[p.name]?.hash !== p.expect).map(p => p.name);
  }

  function registerLongLife(game, mod, patch, requested, lifePatches) {
    let active = false;
    let ageCheck;
    const lossAtStart = new WeakMap();
    const maxLifespan = player => game.core['character/character'].maxLifespan(player);

    // Hai bước thời gian đã kiểm dấu: lần đọc thọ nguyên đầu tiên là phép so tuổi
    // ngay sau khi tăng tuổi. Chỉ bỏ qua lần đọc đó, kể cả khi bước thời gian còn
    // chạy nhiều nhịp. Hiệu ứng thiêu đốt và mọi phép tính khác vẫn dùng thọ nguyên thật.
    const ageSteps = (next, applies) => function (ctx, years) {
      const steps = next.apply(this, arguments);
      const run = ctx.run;
      const player = run.nhanVat;
      if (!active || run.ketThuc || player.theChat !== LONG_LIFE ||
        !lossAtStart.has(ctx) || !applies(ctx, years)) return steps;
      let first = true;
      return {
        [Symbol.iterator]() { return this; },
        next(...args) {
          if (!first) return steps.next(...args);
          first = false;
          const previous = ageCheck;
          ageCheck = { ctx, player, ageBefore: player.tuoi };
          try { return steps.next(...args); }
          finally { ageCheck = previous; }
        },
        return(value) { return steps.return(value); },
        throw(error) { return steps.throw(error); },
      };
    };

    if (requested) {
      patch(CONTEXT, 'openCtx', next => function (env, run) {
        const session = next.apply(this, arguments);
        if (active) lossAtStart.set(session.ctx, run.nhanVat.lifespanLost ?? 0);
        return session;
      }, { expect: '144ffb4d' }, lifePatches);
      patch(CHARACTER, 'maxLifespan', next => function (player) {
        if (!ageCheck || ageCheck.player !== player) return next.apply(this, arguments);
        const { ctx, ageBefore } = ageCheck;
        ageCheck = undefined;
        const max = next.apply(this, arguments);
        if (!finite(max) || !finite(player.tuoi) || player.tuoi < max) return max;
        // Giao chiến và một số hành động trừ thọ trước khi cho thời gian trôi.
        // Giữ phép so gốc nếu khoản trừ trong chính hành động này làm cạn thọ.
        const totalLost = player.lifespanLost ?? 0;
        const lost = totalLost - lossAtStart.get(ctx);
        if (lost > 0) {
          if (ageBefore >= max || player.tuoi < max + lost) return max;
          lossAtStart.set(ctx, totalLost);
        }
        // Giá trị hữu hạn này chỉ đi vào phép so tọa hóa, không ghi vào nhân vật.
        return Number.MAX_VALUE;
      }, { expect: '3fe6fa4c' }, lifePatches);
      patch(TIME, 'passSpan', next => ageSteps(next, () => true), { expect: 'fd884696' }, lifePatches);
      patch(TIME, 'passTimeSteps', next => ageSteps(next, (ctx, years) =>
        years > 0 && ctx.run.realmTrip && ctx.pocketAging), { expect: 'b3785896' }, lifePatches);
    }

    return files => {
      const changedLife = changedFunctions(files, lifePatches);
      active = requested && changedLife?.length === 0;
      if (requested && !active) {
        mod.log(LIFE_LABEL + ' tạm nghỉ: ' + (changedLife ? 'khác dấu ở ' + changedLife.join(', ') :
          'không đọc được /mod/patchable.json') + '.');
        game.ui.toast(LIFE_LABEL + ' tạm nghỉ vì chưa xác nhận tương thích với bản game này.');
      }
      const run = game.state().run;
      if (active || !run || run.ketThuc || run.nhanVat.theChat !== LONG_LIFE) return;
      if (typeof game.core?.['character/character']?.maxLifespan === 'function' &&
        run.nhanVat.tuoi >= maxLifespan(run.nhanVat)) {
        game.ui.toast('Tuổi đã chạm hoặc vượt thọ nguyên tối đa. Khi thời gian trôi tiếp, nhân vật có thể tọa hóa theo thiên mệnh.');
      }
    };
  }

  function noCarvings(meta, content = tt?.content) {
    const f = tt?.core?.['progress/challenge']?.challengeOf;
    return !!(typeof f === 'function' && content ? f(meta, content)?.noCarvings : meta?.challenge?.noCarvings);
  }
  // Dấu đã uống nằm trong save của kiếp, cùng chỗ với chỉ số vừa nâng. Nạp save trước lúc uống
  // thì chỉ số lùi về mức cũ, nên viên trong save đó phải uống lại được.
  // applied là dấu của bản 0.1.0, bản đó cộng chỉ số ngay lúc sinh.
  const drunk = (run, key) => {
    const d = run?.modData?.[ID];
    return !!d && (d.consumed === key || d.applied === key);
  };
  const carryApi = () => tt.core['progress/relicCarry'];
  function totalSlots(meta) { return cap === null ? nativeSlots?.(meta) : cap; }
  function eligible(meta, content = tt?.content) {
    const p = prior(meta);
    return !!(enabled && p && !drunk(tt.state().run, p.key) && !noCarvings(meta, content) &&
      (totalSlots(meta) ?? 0) > 0 && content.items.has(BAT_DIET.id));
  }
  function selected(meta, content) {
    if (!eligible(meta, content)) return false;
    const api = carryApi();
    return api.relicCarryCandidates(meta, content).length <= totalSlots(meta) ||
      api.relicCarryChosen(meta, content).includes(BAT_DIET.id);
  }
  function setCap(value) {
    cap = capValue(value);
    try { localStorage.setItem(SLOT_KEY, JSON.stringify(cap)); } catch { /* phiên hiện tại */ }
  }
  function dose(run, meta) {
    const p = prior(meta);
    const d = run?.modData?.[ID]?.pill;
    if (!p || !d || d.source !== p.key || d.target !== runKey(run) || noCarvings(meta) ||
      run.kiep !== p.kiep + 1 || run.banDo !== p.map || run.fromCode || run.ketThuc ||
      run.difficulty === 'oneLife' || run.challenge?.noCarvings) return null;
    return p;
  }
  function blockDose(run, meta) {
    if (!enabled) return TITLE + ' đang tạm nghỉ. Giữ viên này tới khi mod chạy lại.';
    if (!(run?.nhanVat?.canhGioi >= 1)) return 'Cần đạt Luyện Khí mới dùng được ' + PILL_NAME + '.';
    if (!dose(run, meta)) return PILL_NAME + ' không thuộc kiếp này hoặc đã dùng.';
    if (!copyStats(run.nhanVat)) return 'Không đọc được đủ năm chỉ số gốc.';
    return '';
  }

  const holding = (run) => !!(run.nhanVat.tuiDo?.[BAT_DIET.id] || run.nhanVat.choCat?.[BAT_DIET.id]);
  // Tắt mod rồi vào tiếp thì game bỏ viên đan khỏi túi, còn dấu đã phát vẫn ở modData. Khi game báo mod này
  // vừa được thêm lại vào kiếp thì trả đúng viên đó. Mỗi lần nạp kiếp chỉ xét một lượt.
  let checked;
  function returnPill() {
    const report = tt.game.modReport;
    const { run, meta, saveLock } = tt.state();
    if (!enabled || !report || report === checked || !run || run.tran || saveLock) return;
    checked = report;
    if (report.added?.includes(ID) && dose(run, meta) && !holding(run)) {
      tt.game.modAction(ID, 'tra_dan');
      tt.ui.toast('Đã trả lại ' + PILL_NAME + ' vào túi.');
    }
  }

  function mountVongXuyen(Native) {
    const R = tt.React;
    const h = R.createElement;
    return function VongXuyenKho(props) {
      const [rev, redraw] = R.useState(0);
      const [, redrawGame] = R.useState(0);
      R.useEffect(() => tt.subscribe(() => redrawGame(i => i + 1)), []);
      const st = tt.state();
      const meta = st.meta;
      const p = prior(meta);
      const blocked = noCarvings(meta);
      const soO = Math.max(0, totalSlots(meta) ?? 0);
      const guides = carryApi().relicCarryGuides(meta, tt.content);
      const daoTam = daoTamGoc(p?.stats);
      const hint = blocked ? 'Đan không mang được khi bật Bỏ chân linh đã khắc.' :
        p && drunk(st.run, p.key) ? 'Đã dùng ' + PILL_NAME + ' của kiếp này.' :
        !p ? 'Chưa có chỉ số gốc kiếp trước. Kết thúc một kiếp khi mod đã bật để dùng.' :
        soO === 0 ? 'Không còn ô mang thường. Món tự theo hồn vẫn không chiếm ô.' :
        [...Object.entries(STATS).map(([k, label]) => label + ' ' + p.stats[k]),
          daoTam === undefined ? daoTamThieu : 'Đạo tâm ' + daoTam].join(' · ');
      const slotOptions = [h('option', { key: 'auto', value: 'auto' }, 'Theo game'),
        ...Array.from({ length: 21 }, (_, n) => h('option', { key: n, value: String(n) }, n + ' ô'))];
      const nativeOrGuides = soO > 0 ? h(Native, { ...props, key: rev + ':' + blocked }) :
        h('section', { className: 'ben-nhom', 'data-kdb-zero': '' },
          h('h2', null, 'Mang vào kiếp tới · 0 ô thường'),
          !blocked && guides.length > 0 && h('p', { className: 'hud-phu' }, 'Tự theo hồn, không chiếm ô: ' +
            guides.map(id => tt.content.items.get(id)?.ten ?? id).join(', ')));
      return h(R.Fragment, null, nativeOrGuides,
        h('section', { className: 'ben-nhom', 'data-kdb-ben': '' },
          h('h2', null, 'Kho Dị Bảo'),
          h('label', null, 'Số ô mang bất diệt ', h('select', {
            'aria-label': 'Số ô mang bất diệt',
            value: cap === null ? 'auto' : String(cap),
            onChange: (e) => { setCap(e.target.value === 'auto' ? null : Number(e.target.value)); redraw(i => i + 1); },
          }, ...slotOptions)),
          h('p', { className: 'hud-phu', 'data-kdb-preview': '' }, hint)));
    };
  }

  function register() {
    (window.tuTienMods ??= []).push({
      id: ID,
      name: TITLE,
      version: VER,
      apiVersion: 1,
      boot(game, mod) {
        tt = game;
        try { cap = capValue(JSON.parse(localStorage.getItem(SLOT_KEY))); } catch { cap = null; }
        // Khai viên đan trước, kể cả khi mod sẽ nghỉ: món không có trong nội dung thì game xóa khỏi túi lúc nạp save.
        mod.addContent({ 'kho_di_bao/items.yaml': Object.values(KHO).map(m => structuredClone(m.content)) });
        const icon = mod.assetUrl?.('tuc-kiep-quy-nguyen.svg');
        if (icon) game.assets?.set('item', BAT_DIET.id, icon);
        mod.addEffect('kho_di_bao_uong', () => {});
        mod.addAction('tra_dan', ctx => {
          if (enabled && dose(ctx.run, ctx.meta) && !holding(ctx.run)) ctx.run.nhanVat.tuiDo[BAT_DIET.id] = 1;
          return 'khong_tick';
        });
        // Điểm móc chính thức, vẫn chặn cả khi game bỏ phần thay useItem: lúc mod nghỉ thì viên đan không bị uống mất.
        // Bản game không có điểm móc này thì mod cũng nghỉ. Để lỗi dừng boot thì viên đan không được khai.
        try {
          mod.modify('itemUseBlock', ({ id }) => {
            if (id !== BAT_DIET.id) return undefined;
            const st = enabled ? tt.state() : {};
            return blockDose(st.run, st.meta);
          });
        } catch (e) {
          patched.push({ name: 'itemUseBlock', ok: false });
          mod.log('Không gắn được itemUseBlock: ' + e.message);
        }
        // Dòng cách dùng của đúng viên đan, món khác trả nguyên cho game. Không cần expect và không tính vào việc
        // cho mod nghỉ: game sửa hàm này thì cùng lắm mất dòng chữ.
        try {
          mod.patch('hud/ui/ItemCard', 'ItemDrugInfo', Native => function (props) {
            const h = tt.React.createElement;
            return props.it?.id === BAT_DIET.id
              ? h('p', { className: 'hud-phu', 'data-kdb-pill-hint': '' }, PILL_HINT)
              : h(Native, props);
          });
        } catch (e) { mod.log('Không hiện được cách dùng viên đan: ' + e.message); }
        const patch = (path, name, factory, { expect }, group = patched) => {
          const p = { path, name, expect, ok: false };
          group.push(p);
          try { mod.patch(path, name, factory, { expect }); p.ok = true; }
          catch (e) { mod.log('Không thay được ' + name + ': ' + e.message); }
        };
        patch(RELICS, 'allRelics', next => function (content) {
          return next.apply(this, arguments).filter(it => !BEN_ONLY.has(it.id));
        }, { expect: 'dd8c38e0' });
        patch(CARRY, 'relicCarrySlots', next => {
          nativeSlots = next;
          return function (meta) {
            return enabled ? totalSlots(meta) : next.apply(this, arguments);
          };
        }, { expect: 'a55ad07f' });
        // Only this list sees the custom candidate. The native UI renders its
        // ordinary item tile and uses the native click/keyboard selection.
        patch(CARRY, 'relicCarryCandidates', next => function (meta, content) {
          const native = next.apply(this, arguments);
          return eligible(meta, content) ? [...native, BAT_DIET.id] : native;
        }, { expect: 'a402bacf' });
        patch(CARRY, 'needsRelicCarrySelection', next => function (meta) {
          return enabled && totalSlots(meta) === 0 ? false : next.apply(this, arguments);
        }, { expect: 'fbf749b2' });
        patch(CARRY, 'relicCarryChosen', next => function (meta, content) {
          const chosen = next.apply(this, arguments);
          if (!enabled) return chosen;
          const slots = totalSlots(meta);
          const p = prior(meta);
          // 0.2.0 held the opt-in outside the native grid. Until a player
          // makes a new native selection, maintain that existing reservation.
          if (p?.selected && eligible(meta, content) && !chosen.includes(BAT_DIET.id)) {
            return [...chosen, BAT_DIET.id].slice(-slots);
          }
          return chosen.slice(0, slots);
        }, { expect: 'fd56608b' });
        patch(CARRY, 'selectRelicCarry', next => function (meta, content, ids) {
          const result = next.apply(this, arguments);
          const p = enabled && prior(meta);
          if (p) delete p.selected;
          return result;
        }, { expect: '9e7909b4' });
        patch(CARRY, 'migrateRelicCarry', next => function (meta, content) {
          // Native migration archives both lists, then deletes the pending list.
          // Keep the ferry selection, but never archive the transient pill.
          const chosen = meta.vatTheoKiep;
          const pending = meta.pendingImmortalItems;
          const hasChosen = chosen?.includes(BAT_DIET.id);
          const hasPending = pending?.includes(BAT_DIET.id);
          if (hasChosen) meta.vatTheoKiep = chosen.filter(id => id !== BAT_DIET.id);
          if (hasPending) meta.pendingImmortalItems = pending.filter(id => id !== BAT_DIET.id);
          try { return next.apply(this, arguments); }
          finally {
            if (hasChosen) meta.vatTheoKiep = chosen;
            if (hasPending && meta.pendingImmortalItems !== undefined) meta.pendingImmortalItems = pending;
          }
        }, { expect: '4c2fbdca' });
        patch(CARRY, 'prepareRelicCarry', next => function () {
          // Native handles every ordinary item; grant this one only inside
          // the same-lineage guard below rather than from the generic list.
          return next.apply(this, arguments).filter(id => id !== BAT_DIET.id);
        }, { expect: '7ddc75d3' });
        patch(RUN, 'endLife', next => function (meta, run, content) {
          const key = runKey(run);
          const stats = copyStats(run?.nhanVat);
          const daoTam = daoTamGoc(run?.nhanVat?.chiSo);
          if (stats && daoTam !== undefined) stats.dao_tam = daoTam;
          // Game 0.3.7b cũng lưu lịch sử sự kiện của kiếp vào meta.pastEvents.
          const result = next.apply(this, arguments);
          if (!enabled || !run?.ketThuc) return result;
          if (meta.vatTheoKiep?.includes(BAT_DIET.id)) {
            meta.vatTheoKiep = meta.vatTheoKiep.filter(id => id !== BAT_DIET.id);
          }
          const data = meta.modData ?? (meta.modData = {});
          if (key && stats && run.difficulty !== 'oneLife' && run.kiep === meta.kiep) {
            data[ID] = { prior: { key, kiep: run.kiep, map: run.banDo, stats } };
          } else delete data[ID];
          return result;
        }, { expect: 'fb97e645' });
        patch(UI, 'RelicCarrySelection', Native => {
          const Panel = mountVongXuyen(Native);
          return function (props) {
            return tt.React.createElement(enabled ? Panel : Native, props);
          };
        }, { expect: 'ce24db4d' });
        patch(RELICS, 'heldRelics', next => function () {
          return next.apply(this, arguments).filter(id => !BEN_ONLY.has(id));
        }, { expect: '31577060' });
        patch(CARRY, 'relicPool', next => function () {
          return next.apply(this, arguments).filter(id => !BEN_ONLY.has(id));
        }, { expect: 'ea00015c' });
        patch(RUN, 'createRun', next => function (env, realMeta) {
          // Game và bản dò V8 truyền bản sao meta. createRun sửa bản sao đó
          // khi sinh, nên đọc lựa chọn trước và chỉ ghi vào kiếp trả về.
          const p = enabled && env === tt.game.env ? prior(realMeta) : null;
          const used = !!p && drunk(tt.state().run, p.key);
          const carry = !used && p && selected(realMeta, env.content);
          const run = next.apply(this, arguments);
          if ((!used && !carry) || p.key !== prior(tt.state().meta)?.key ||
            run.kiep !== p.kiep + 1 || run.banDo !== p.map) return run;

          // Roll lại kiếp đã uống: kiếp thay thế không có viên mới, và mang dấu để lượt roll sau nữa cũng vậy.
          if (used) {
            (run.modData ??= {})[ID] = { consumed: p.key };
          } else if (!run.fromCode && run.difficulty !== 'oneLife' && !run.challenge?.noCarvings) {
            const target = runKey(run);
            if (target) {
              run.nhanVat.tuiDo[BAT_DIET.id] = 1;
              (run.modData ??= {})[ID] = { pill: { source: p.key, target } };
            }
          }
          return run;
        }, { expect: '0c970c3c' });
        patch(EFFECTS, 'useItem', next => function (ctx, id) {
          if (id !== BAT_DIET.id) return next.apply(this, arguments);
          // A throw inside mod.patch counts as a broken mod to the engine.
          // Ordinary gameplay refusals must not disable this or other hooks.
          const refuse = (message) => { if (!ctx.readOnly) tt.ui.toast(message); return 'khong_tick'; };
          const nv = ctx.run.nhanVat;
          const count = nv.tuiDo[id];
          if (ctx.readOnly || !(count > 0)) return refuse('Không có ' + PILL_NAME + ' có thể dùng.');
          const reason = blockDose(ctx.run, ctx.meta);
          if (reason) return refuse(reason);
          const reasonNative = tt.core?.['kernel/effects']?.itemUseBlockReason?.(
            ctx.run.nhanVat, ctx.content.items.get(id), ctx.run.flags, ctx.content);
          if (reasonNative) return refuse(reasonNative);
          const p = dose(ctx.run, ctx.meta);
          const base = copyStats(nv);
          const daoTam = nv.chiSo.dao_tam;
          const daoTamTruoc = daoTamGoc(p.stats);
          const result = next.apply(this, arguments);
          if ((nv.tuiDo[id] ?? 0) !== count - 1) return result;
          for (const k of Object.keys(STATS)) nv.chiSo[k] = Math.max(base[k], p.stats[k]);
          ctx.run.modData[ID] = { consumed: p.key };
          let notice = daoTamThieu;
          if (daoTamTruoc !== undefined) {
            if (!finite(daoTam)) {
              notice = 'Không đọc được Đạo tâm gốc của kiếp này.';
            } else if (daoTam < daoTamTruoc) {
              nv.chiSo.dao_tam = daoTamTruoc;
              notice = 'Đạo tâm gốc tăng từ ' + daoTam + ' lên ' + daoTamTruoc + '.';
            } else {
              notice = 'Giữ Đạo tâm gốc ở mức ' + daoTam + '.';
            }
          }
          tt.ui.toast('Đã dùng ' + PILL_NAME + '. ' + notice);
          return result;
        }, { expect: '9e9b3e92' });
        const lifePatches = [];
        const enableLongLife = registerLongLife(game, mod, patch, mod.options?.[LIFE_OPTION] === true, lifePatches);
        check = fingerprints().then(files => {
          changed = changedFunctions(files, patched);
          startLongLife = () => enableLongLife(files);
        });
      },
      ready(game, mod) {
        const start = () => {
          startLongLife();
          enabled = changed?.length === 0 && game.content.items.has(BAT_DIET.id);
          if (enabled) return returnPill();
          mod.log('Tạm nghỉ: ' + (!changed ? 'không đọc được /mod/patchable.json' :
            changed.length ? 'khác dấu ở ' + changed.join(', ') : 'game không nhận viên đan') + '.');
          const { run, meta } = game.state();
          const alive = run && !run.ketThuc;
          game.ui.toast(TITLE + ' tạm nghỉ: ' + (changed ? 'bản game này khác bản mod đã kiểm, chờ bản mod mới.' :
            'chưa kiểm được bản game này, tải lại trang để thử lại.') +
            (alive && holding(run) ? ' Viên đan trong túi vẫn được giữ.' :
              !alive && prior(meta) ? ' Muốn mang viên đan sang kiếp sau thì khoan luân hồi.' : ''));
        };
        // Game cũng đọc bảng dấu này trước khi dựng nội dung, nên tới đây gần như luôn có sẵn kết quả.
        if (changed === undefined) check.then(start); else start();
        game.subscribe(returnPill);
      },
    });
  }

  register();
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
})("kho_di_bao", "0.2.8", "Kho Dị Bảo");
/*@HET CAP_NHAT*/
