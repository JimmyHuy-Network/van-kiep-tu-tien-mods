// Dò bộ món cho một phái ở một cảnh giới bằng hàm trận của game. Nhóm dò (người, đối thủ, thế giới) tách khỏi nhóm đo.
window.OPT = (() => {
  const { ct, K, S } = HY,
    mod = HY.mod;
  const cgOf = (i) => K.canhGioiDungManh(i) ?? 0;
  const rngOf = (s) => {
    let x = s >>> 0;
    return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  };
  // Đồ ma đạo theo mã game: gắn vào là tỏa ma khí, ở tông chính đạo bị lộ thì bị trục xuất. Mẫu của hướng chính đạo không được có.
  const doMa = (i) => !!mod('character/evilSchool').evilSchoolOf(i);
  const src = mod('content/itemSources').itemSources(ct);
  const OK = new Set(['shelf', 'enemy', 'loot', 'encounter', 'recipe', 'forage', 'enemy_family']);
  const BODY = {
    kiem: 'kiem_cot',
    the: 'thiet_cot',
    phat: 'phat_cot',
    dan: 'bach_thao',
    doc: 'van_doc',
    hoa_phap: 'liet_duong',
    loi_phap: 'tu_loi',
    bang_phap: 'nhuoc_thuy',
    kim_phap: 'canh_kim',
    moc_phap: 'truong_sinh',
    tho_phap: 'hau_tho',
    phong_phap: 'thanh_phong',
    am_phap: 'cuu_u',
    ngu_thu: 'thu_tam',
    ma_huyet: 'huyen_vu',
    ma: 'hoang_co',
    thi: 'hoang_co',
    quy: 'cuu_u',
  };
  const KIND = { ngu_thu: 'thu', khoi_loi: 'khoi_loi', thi: 'thi', quy: 'hon' };
  const MAX = [4, 6, 8, 9, 10, 11];
  const HUYET = {
    tran: (i) => i.bi_dong_phai?.includes('huyet_nang'),
    chong: (i) => i.chieu?.effects?.some((e) => e.kind === 'bleed'),
    no: (i) => i.chieu?.consume?.status === 'bleed',
    nap: (i) => i.chieu?.nap > 0,
    dot: (i) => i.chieu?.dot > 0,
    tieu: (i) => i.chieu?.huyet_nguyen > 0 || i.net?.some((n) => n.base === 'essence'),
  };
  function school(k) {
    const p = ct.schools.get('school.' + k),
      tag = new Set(p.loc?.tag || []),
      he = new Set(p.loc?.he || []),
      linh = new Set(p.loc ? [] : p.ngu_linh || []);
    const dir = (i) =>
      (k === 'ma_huyet' && (i.tag || []).includes('ma')) ||
      (i.tag || []).some((t) => tag.has(t)) ||
      (i.he || []).some((h) => he.has(h)) ||
      linh.has(i.ngu_linh?.loai);
    return { k, ta: p.duong === 'ta', dir, he: [...he] };
  }
  const kiem = (id, r) => (src.get(id) || []).some((z) => OK.has(z.kind) && (z.minCg ?? 0) <= r);
  // Dễ kiếm: tiệm thường có bán, hoặc kẻ địch thường hay rơi, ở cảnh giới này trở xuống. Đấu giá, rơi hiếm, luyện chế và sự kiện ngẫu nhiên không tính.
  const DE = new Set(['shelf', 'enemy', 'loot', 'forage', 'enemy_family']);
  const deKiem = (id, r) =>
    (src.get(id) || []).some((z) => DE.has(z.kind) && (z.minCg ?? 0) <= r && !(z.kind === 'shelf' && ct.encounters.get(z.from)?.dau_gia));
  function pool(k, r, cu = []) {
    const sc = school(k),
      all = [...ct.items.values()].filter(
        (i) => K.laManh(i) && cgOf(i) <= r && !i.thuoc && !(i.di_bao || i.tag?.includes('di_bao')) && kiem(i.id, r) && (sc.ta || !doMa(i)),
      );
    const old = new Set(cu),
      on = new Set(all.filter((i) => sc.dir(i) || old.has(i.id)).map((i) => i.id));
    const laTa = (i) => (i.tag || []).some((t) => ['ma', 'huyet', 'thi', 'quy', 'nghich', 'hop_hoan'].includes(t));
    const use = all.filter((i) => on.has(i.id) || (cgOf(i) >= r - 1 && (sc.ta || !laTa(i))));
    const must = {};
    const them = (n, f) => {
      const L = use.filter(f).map((i) => i.id);
      if (L.length) must[n] = L;
    };
    if (k === 'ma_huyet') for (const [n, f] of Object.entries(HUYET)) them(n, (i) => (i.tag || []).some((t) => t === 'huyet' || t === 'ma') && f(i));
    if (KIND[k]) them('khe', (i) => i.ngu_linh?.loai === KIND[k] && K.loaiManh(i) === 'tam_phap');
    if (k === 'phu') them('an', (i) => i.chieu?.effects?.some((e) => e.kind === 'mark' && e.mark));
    if (k === 'tran')
      them('tran', (i) => {
        const b = i.chieu?.bonusIf;
        return b?.when?.ownFormation || b?.when?.ownFormations || b?.per === 'formations';
      });
    if (k === 'nho') them('luat', (i) => i.chieu?.van_ngon?.luat);
    return { sc, ids: use.map((i) => i.id), on, must, hiem: all.length };
  }
  const mainHe = (k) => {
    const n = {},
      sc = school(k);
    for (const i of ct.items.values())
      if (K.laManh(i) && !i.thuoc && sc.dir(i)) for (const h of i.he || []) if (h !== 'vo_sac') n[h] = (n[h] || 0) + 1;
    const goc = { loi: 'moc', phong: 'moc', bang: 'thuy', am: 'thuy' };
    const L = Object.entries(n)
      .sort((a, b) => b[1] - a[1])
      .map((x) => x[0]);
    return [L[0] || 'kim', L.find((h) => h !== L[0]) || 'thuy'];
  };
  function people(k, r) {
    const [a, b] = mainHe(k),
      ta = school(k).ta,
      body = 'the_chat.' + (BODY[k] || 'pham_the'),
      lech = ['kim', 'moc', 'thuy', 'hoa', 'tho'].filter((h) => h !== a && h !== b),
      P = { realm: r, path: ta ? 'ta' : 'chinh', kind: KIND[k], k };
    return {
      tr: [
        { ...P, ten: 'hợp', tier: 3, body, he: [a], dao: 3, d0: 0.5, gridSeed: 42 },
        { ...P, ten: 'thường', tier: 1, body: 'the_chat.pham_the', he: [a, b], dao: 5, d0: 0.9, gridSeed: 5 },
        { ...P, ten: 'lệch', tier: 2, body: 'the_chat.pham_the', he: [lech[0]], dao: 0, d0: 0, gridSeed: 9 },
      ],
      // Chỉ để kiểm bộ món có vừa lưới khác không, không đánh trận. Lưới Phàm Nhân, Luyện Khí nhỏ nên bộ vừa ba lưới dò vẫn hay không vừa lưới khác.
      vua: r > 1 ? [] : [101, 102, 103, 104].map((gridSeed, i) => ({ ...P, tier: 2, body: i % 2 ? 'the_chat.pham_the' : body, he: [i < 2 ? a : lech[i]], dao: 3, d0: 0, gridSeed })),
      te: [
        { ...P, ten: 'hợp', tier: 2, body, he: [a], dao: 3, d0: 0.3, gridSeed: 77 },
        { ...P, ten: 'thường', tier: 0, body: 'the_chat.pham_the', he: [b], dao: 4, d0: 0.9, gridSeed: 21 },
        { ...P, ten: 'lệch', tier: 3, body: 'the_chat.pham_the', he: [lech[1]], dao: 2, d0: 0.5, gridSeed: 33 },
      ],
    };
  }
  // Chia đối thủ cùng cảnh giới làm hai nửa cố định theo (phái, cảnh giới): tr để dò, te chỉ để đo. rnd là bộ số ngẫu nhiên dùng tiếp sau khi chia.
  function split(k, r) {
    const rnd = rngOf(9000 + 37 * r + [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)),
      all = HY.foes(r, ['thuong', 'tinh_anh']);
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    const n = Math.min(36, Math.floor(all.length / 2));
    return { tr: all.slice(0, n), te: all.slice(n), rnd };
  }
  // Mẫu mà mod trong ZIP đang chạy chọn cho từng người, chỉ giữ món kinh mạch gắn được ở cảnh giới đó.
  function modTemplate(L, r, huong) {
    const real = game.state.run.nhanVat,
      out = [];
    try {
      for (const sp of L) {
        game.state.run.nhanVat = HY.person({ ...sp, demon: 0 });
        const m = __HTT_HUONG(),
          khoa = m.bo[0].khoa.split('|')[0];
        if (khoa !== huong) throw Error('hướng ' + m.bo[0].khoa);
        const ids = new Set(m.mau.filter((x) => x[2] === r || (!r && x[2] === 1)).map((x) => x[0]));
        out.push(
          [...ids].filter((id) => {
            const i = ct.items.get(id);
            return i && K.laManh(i) && cgOf(i) <= r;
          }),
        );
      }
    } finally {
      game.state.run.nhanVat = real;
    }
    return out;
  }
  const cap = (sp) => 30 + 10 * sp.realm + sp.dao;
  const BAG = new Map();
  // Phù tu cần phù công trong túi, Trận tu cần trận bàn. Cả mẫu cũ và mới đều được phát như nhau.
  function bag(k, r) {
    const key = k + r;
    if (!BAG.has(key)) {
      const all = [...ct.items.values()],
        top = (f) =>
          all
            .filter((i) => f(i) && (i.canh_gioi ?? 0) <= r && !i.thuoc && !(i.tag || []).includes('di_bao'))
            .sort((a, b) => (b.canh_gioi ?? 0) - (a.canh_gioi ?? 0) || (a.id < b.id ? -1 : 1));
      const o = {};
      if (k === 'phu')
        for (const i of top((i) => i.loai === 'phu_luc' && i.tran?.chieu && (i.tran.chieu.dang ?? 'cong') === 'cong').slice(0, 3)) o[i.id] = 3;
      if (k === 'tran') for (const i of top((i) => i.loai === 'tran_ban' && i.tran_phap?.kieu).slice(0, 2)) o[i.id] = 1;
      BAG.set(key, o);
    }
    return BAG.get(key);
  }
  const F = mod('familiar/familiar'),
    FS = mod('familiar/slots'),
    FT = mod('familiar/template');
  function pet(nv, kind, r, he) {
    const g = game.readCtx(),
      fam = structuredClone(nv),
      ctx = { ...g, run: { ...g.run, nhanVat: nv }, meta: structuredClone(g.meta || {}), rngFor: () => HYRNG('pet' + kind + r) };
    try {
      const tp = FT.pickFamiliarTemplate(ct, kind, r, { pick: (a) => a[0] }, he);
      if (!tp) return 'không có khuôn';
      const f = F.createFamiliar(ctx, { template: tp.id, kind, realm: r, stage: 1, aptitude: 2 });
      const why = FS.equipFamiliar({ run: { nhanVat: nv }, content: ct }, f);
      return why || null;
    } catch (e) {
      return String(e).slice(0, 120);
    }
  }
  const HYRNG = (t) => {
    const R0 = Object.getPrototypeOf(game.readCtx().rngFor('x')).constructor;
    return R0.fromSeed(t);
  };
  // Dựng người và xếp món. Trả về null khi không xếp đủ mà partial tắt.
  function dress(ids, sp, tries, partial, nang = null) {
    const nv = HY.person({ ...sp, demon: sp.path === 'ta' ? sp.d0 * cap(sp) : 0 });
    const b = ids.length ? HY.place(nv, ids, tries, 7, nang) : { n: 0 };
    if (b.n < ids.length && !partial) return null;
    Object.assign(nv.tuiDo, bag(sp.k, sp.realm));
    let why;
    if (sp.kind) why = pet(nv, sp.kind, sp.realm, sp.he);
    return { nv, n: b.n, why };
  }
  function chain(nv0, foes, seed, worlds) {
    const nv = structuredClone(nv0);
    let w = 0,
      hp = 0,
      n = 0;
    const L = [];
    for (const f of foes) {
      const x = HY.fight(nv, f, seed + n, { world: worlds[n % worlds.length] });
      n++;
      if (x.win) {
        w++;
        hp += x.hp;
      }
      if (nv.path === 'ta' && typeof x.demon === 'number') nv.chiSo.tam_ma = x.demon;
      L.push(x);
    }
    return { w, n, hp, L, dem: nv.chiSo.tam_ma };
  }
  const lyDo = (x) =>
    x.win
      ? null
      : x.end === 'het_hiep' || x.rounds >= 28
        ? 'hết hiệp'
        : x.rounds <= 3
          ? 'gục trong 3 hiệp'
          : x.can
            ? 'cạn linh lực'
            : x.foe > 0.6
              ? 'thiếu sát thương'
              : 'thua sát nút';
  const score = (c) => (c.w + 0.08 * c.hp) / c.n;
  return { split, modTemplate, school, pool, people, dress, chain, score, rngOf, cap, lyDo, mainHe, bag, MAX, cgOf, kiem, deKiem, doMa, src, KIND };
})();
