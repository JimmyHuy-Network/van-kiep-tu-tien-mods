// Chạy trong trang game thật (0.3.4). Dùng hàm chiến đấu của game, không tự viết công thức.
window.HY = (() => {
  const mod = (n) => {
    const [names, get] = __tuTienPatch['core/' + n],
      f = get();
    return Object.fromEntries(names.split(',').map((k, i) => [k, f[i]]));
  };
  const K = mod('character/kinh_mach'),
    S = mod('combat/setup'),
    A = mod('combat/autoCombat'),
    R = mod('combat/result'),
    P = mod('character/path'),
    B = mod('combat/blood');
  const ct = game.env.content;
  const lcg = (seed) => {
    let s = seed >>> 0;
    return {
      next() {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        return s / 2 ** 32;
      },
    };
  };
  const hash = (t) => {
    let h = 2166136261;
    for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return h;
  };
  // spec: {realm, body, he, pham, demon, dao, path, ids, tier}
  function person(spec) {
    const base = structuredClone(game.state.run.nhanVat);
    const nv = {
      ...base,
      canhGioi: spec.realm,
      tieuCanhGioi: spec.tier ?? 3,
      theChat: spec.body || 'the_chat.pham_the',
      linhCan: { pham: spec.pham || 'thien', he: spec.he || ['thuy'] },
      path: spec.path || 'ta',
      thuongThe: 0,
      tuiDo: {},
      natal: undefined,
      familiars: [],
      petSlot: null,
      familiarSlots: [],
      rituals: [],
      intentPoints: {},
      drugUses: {},
      chiSo: { than_thuc: 10, ngo_tinh: 10, khi_van: 10, than_phap: 10, can_cot: 10, ...spec.stats, tam_ma: spec.demon ?? 0, dao_tam: spec.dao ?? 3 },
    };
    delete nv.pathShift;
    delete nv.kieuTuSi;
    const r = lcg(spec.gridSeed ?? 42);
    const km = (nv.kinhMach = K.taoKinhMach(
      ct.theChat.get(nv.theChat),
      nv.linhCan,
      {
        int: (a, b) => a + Math.floor(r.next() * (b - a + 1)),
        pick: (a) => a[Math.floor(r.next() * a.length)],
        shuffle: (a) => {
          const x = a.slice();
          for (let i = x.length - 1; i > 0; i--) {
            const j = Math.floor(r.next() * (i + 1));
            [x[i], x[j]] = [x[j], x[i]];
          }
          return x;
        },
      },
      ct.linhCan.get('linh_can.' + nv.linhCan.pham),
    ));
    km.trangThai = K.khuonCua(ct, nv).vung.map((z) => (z >= 0 && z <= spec.realm ? 'thong' : 'an'));
    if (spec.color) for (let i = 0; i < km.mau.length; i++) if (km.mau[i] !== 'vo_sac') km.mau[i] = spec.color;
    return nv;
  }
  const calc = (nv) => K.tinhKinhMach(nv, ct);
  const value = (km) =>
    (km.linhLuc || 0) +
    km.chieu.reduce((s, c) => s + (c.uyLuc || 0), 0) / 10 +
    (km.biDong.toc_do || 0) * 5 +
    ((km.biDong.khi_huyet || 0) + (km.biDong.ho_the || 0)) * 60 -
    (km.diemNghich || 0);
  // Xếp mọi món trong ids: nhiều thứ tự, giữ cách có mọi món Thông và giá trị cao nhất. Có trọng số thì lượt chẵn xếp món nặng trước, lượt lẻ thứ tự ngẫu nhiên.
  function place(nv, ids, tries = 24, seed = 7, nang = null) {
    const w = (id) => nang?.get(id) ?? 1;
    const r = lcg(seed);
    let best = null;
    nv.tuiDo = Object.fromEntries(ids.map((id) => [id, 1]));
    nv.kinhMach.daLinhNgo = ids.slice();
    const size = (id) => (ct.items.get(id).hinh || []).join('').replace(/\./g, '').length;
    for (let t = 0; t < tries; t++) {
      // Gán sẵn một số ngẫu nhiên cho từng món rồi mới sắp. Gọi r.next() ngay trong hàm so sánh thì số lần so sánh đổi
      // khi trình duyệt tối ưu mã, nên cùng seed mà vài giây đầu của trang ra thứ tự khác.
      const so = new Map(ids.map((id) => [id, t ? r.next() : -size(id)]));
      const order = ids.slice().sort((a, b) => (nang && t % 2 === 0 ? w(b) - w(a) : 0) || so.get(a) - so.get(b));
      nv.kinhMach.manh = [];
      let ok = true,
        n = 0;
      for (const id of order) {
        let top = null;
        for (const p of K.validPlacements(nv, ct, id, [0, 1, 2, 3])) {
          nv.kinhMach.manh.push(p);
          const km = calc(nv);
          if (km.manh.every((m) => m.thong)) {
            const v = value(km) + r.next() * 0.01;
            if (!top || v > top.v) top = { v, p };
          }
          nv.kinhMach.manh.pop();
        }
        if (!top) {
          ok = false;
          continue;
        }
        nv.kinhMach.manh.push(top.p);
        n += w(id);
      }
      const v = value(calc(nv)) + n * 1e6;
      if (!best || v > best.v) best = { v, n: nv.kinhMach.manh.length, plan: nv.kinhMach.manh.slice(), ok };
    }
    nv.kinhMach.manh = best.plan;
    return best;
  }
  const Rng = Object.getPrototypeOf(game.readCtx().rngFor('x')).constructor;
  const mkRng = (t) => (Rng.fromSeed ? Rng.fromSeed(t) : new Rng(hash(t)));
  const BUILDS = new Map();
  let G0 = null;
  // world: hạt giống thế giới, quyết định đồ đối thủ mang. seed: hạt giống trận.
  function fight(nv, enemyId, seed, { world = 'w0', log = false, cache = true } = {}) {
    G0 ||= game.readCtx();
    const key = world + '|' + enemyId,
      me = structuredClone(nv);
    const ctx = { ...G0, run: { ...G0.run, seed: world, nhanVat: me, tran: undefined }, enc: undefined, rngFor: (k) => mkRng(seed + '|' + k) };
    const req = { enemyId, batBuoc: true };
    if (cache && BUILDS.has(key)) req.enemyBuilds = structuredClone(BUILDS.get(key));
    const t = S.batDauTran(ctx, req);
    if (cache && !BUILDS.has(key)) BUILDS.set(key, structuredClone(t.req.enemyBuilds || req.enemyBuilds || {}));
    S.giaoChien(t);
    let guard = 0;
    const st = { ess: 0 };
    while (!t.ketThuc && guard++ < 400) {
      A.aiLuotTa(t, ct);
      if (t.ta.bloodEssence > st.ess) st.ess = t.ta.bloodEssence;
    }
    const k = R.ketQuaTran(t),
      foe = t.dich.reduce((x, d) => [x[0] + Math.max(0, d.khiHuyet), x[1] + d.khiHuyetToiDa], [0, 0]);
    const re = t.ta.chieu.filter((c) => c.phi > 0).map((c) => c.phi);
    return {
      win: !!k.thang,
      end: t.ketThuc || 'cham',
      rounds: t.hiep,
      hp: Math.max(0, t.ta.khiHuyet) / t.ta.khiHuyetToiDa,
      foe: foe[1] ? foe[0] / foe[1] : 0,
      ll: t.ta.linhLuc / Math.max(1, t.ta.linhLucToiDa),
      can: re.length ? t.ta.linhLuc < Math.min(...re) : false,
      ess: st.ess,
      gained: t.ta.demon?.gained || 0,
      burned: t.ta.demon?.burned || 0,
      demon: t.ta.demon?.value,
      text: log ? t.nhatKy.map((x) => (typeof x === 'string' ? x : x.text || x.chu || JSON.stringify(x))) : undefined,
      t: log ? t : undefined,
    };
  }
  const foes = (realm, muc = ['thuong']) =>
    [...ct.enemies.values()]
      .filter((e) => e.canh_gioi === realm && muc.includes(e.muc || 'thuong') && !e.guong)
      .map((e) => e.id)
      .sort();
  function run(nv, ids, seeds) {
    let w = 0,
      n = 0,
      rounds = 0,
      hp = 0,
      g = 0,
      b = 0,
      lost = 0,
      ess = 0;
    const per = {};
    for (const id of ids)
      for (const s of seeds) {
        const r = fight(nv, id, 'hy' + s);
        n++;
        if (r.win) {
          w++;
          hp += r.hp;
        }
        rounds += r.rounds;
        g += r.gained;
        b += r.burned;
        ess += r.ess > 0;
        (per[id] ||= []).push(r.win ? 1 : 0);
      }
    return { win: w / n, w, n, rounds: rounds / n, hp: w ? hp / w : 0, gained: g / n, burned: b / n, essUse: ess / n, per };
  }
  const info = (nv) => {
    const km = calc(nv),
      g = P.gridPathInfo(km),
      u = S.taoBenTa(nv, ct);
    return {
      ll: km.linhLuc,
      llMax: km.linhLucToiDa,
      bd: km.biDong,
      nghich: km.diemNghich,
      share: g.share,
      school: g.school,
      path: g.path,
      cap: P.controlCap(nv, ct, km),
      over: P.overControlCap(nv, ct, km),
      aura: P.demonAura(nv, ct, km),
      conceal: P.concealment(km),
      spirit: u.linhLucToiDa,
      perTurn: u.linhLucMoiLuot,
      hpMax: u.khiHuyetToiDa,
      essCap: B.essenceCap(u),
      blood: B.bloodBranch(u),
      skills: u.chieu.map((c) => ({ id: c.id, ten: c.ten, phi: c.phi, hoi: c.hoi, uy: Math.round(c.uy), dang: c.dang, nap: c.nap, dot: c.dot })),
      cells: km.manh.reduce((s, m) => s + (m?.o?.length || 0), 0),
      open: nv.kinhMach.trangThai.filter((x) => x === 'thong').length,
    };
  };
  return { mod, K, S, A, R, P, B, ct, person, place, fight, run, foes, info, calc, value };
})();
