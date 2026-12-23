// Chuỗi trận dài như lúc chơi thật. Nạp sau mo-phong.js và nguoi-mon.js.
// Khác HY.fight ở hai chỗ:
// - Trận thường. HY.fight ép trận (batBuoc), mà game cấm linh thú ra trận ép, nên HY.fight không đo được phái nuôi thú.
// - Sau mỗi trận gọi đúng các hàm game gọi: trả ma niệm, linh thú ngã, thời gian trôi, vết thương, hồi máu trong trận.
window.DAI = (() => {
  const { ct, S, A, R, B, K } = HY,
    mod = HY.mod;
  const TG = mod('kernel/time'),
    CF = mod('combat/familiar'),
    FS = mod('familiar/slots'),
    FM = mod('familiar/familiar'),
    FT = mod('familiar/template'),
    FG = mod('familiar/growth'),
    DB = mod('combat/demonBattle');
  const G0 = game.readCtx(),
    RUN0 = structuredClone(G0.run),
    Rng = Object.getPrototypeOf(G0.rngFor('x')).constructor;
  const ctxOf = (nv, world, seed) => ({
    ...G0,
    run: { ...structuredClone(RUN0), seed: world, nhanVat: nv, tran: undefined, log: [] },
    meta: structuredClone(G0.meta || {}),
    enc: undefined,
    noticeLines: undefined,
    transcript: undefined,
    readOnly: undefined,
    rngFor: (k) => Rng.fromSeed(seed + '|' + k),
  });

  // Người dò và người đo của nguoi-mon.js, mỗi người thêm nhiều lưới kinh mạch. Lưới dò và lưới đo không trùng nhau.
  const LUOI = { do: { hợp: [42, 501], thường: [5, 601], lệch: [9, 701] }, te: { hợp: [77, 1001], thường: [21, 2001], lệch: [33, 3001] } };
  function nguoi(k, r, nhom, soLuoi) {
    return OPT.people(k, r)[nhom === 'do' ? 'tr' : 'te'].map((sp) => {
      const [dau, tu] = LUOI[nhom][sp.ten],
        n = typeof soLuoi === 'number' ? soLuoi : soLuoi[sp.ten];
      return { ten: sp.ten, sp: Array.from({ length: n }, (_, i) => ({ ...sp, gridSeed: i ? tu + i - 1 : dau })) };
    });
  }

  // Chức năng của từng món theo cơ chế phái, cùng định nghĩa với mod (HUY_HUYET_NHOM, HUY_KHE).
  const huyet = (f) => (i) => (i.tag || []).some((t) => t === 'huyet' || t === 'ma') && !!f(i),
    thu = (f) => (i) => i.ngu_linh?.loai === 'thu' && !!f(i);
  const CHUC = {
    ma_huyet: {
      tran: huyet((i) => i.bi_dong_phai?.includes('huyet_nang')),
      chong: huyet((i) => i.chieu?.effects?.some((e) => e.kind === 'bleed')),
      no: huyet((i) => i.chieu?.consume?.status === 'bleed'),
      nap: huyet((i) => i.chieu?.nap > 0),
      dot: huyet((i) => i.chieu?.dot > 0),
      tieu: huyet((i) => i.chieu?.huyet_nguyen > 0 || i.net?.some((n) => n.base === 'essence')),
    },
    ngu_thu: { khe: thu((i) => K.loaiManh(i) === 'tam_phap'), lenh: thu((i) => i.chieu?.lenh) },
  };
  const chucNang = (k, id) => Object.keys(CHUC[k]).filter((n) => CHUC[k][n](ct.items.get(id)));

  // Trọng số khi ô không đủ cho cả bộ, giống huyMauTranNang trong mod: món giữ cơ chế 4, nửa đầu danh sách 2, còn lại 1, món thêm 0,1.
  const nangCua = (mon) => new Map(mon.map(([id, , nhom, , them], i) => [id, them ? 0.1 : nhom ? 4 : i < mon.length / 2 ? 2 : 1]));

  // Chuồng thú: n con ngang cảnh giới nhân vật, tư chất 2, lấy theo thứ tự cố định nên mẫu nào cũng dùng cùng một chuồng.
  // Con nào vừa ngự lực thì theo bên. Trả về số con theo bên và lý do con đầu tiên không theo được.
  function chuong(nv, kind, r, he, n) {
    const ctx = ctxOf(nv, 'chuong', '');
    let theo = 0,
      vi = null;
    for (let j = 0; j < n; j++) {
      ctx.rngFor = (k) => Rng.fromSeed('thu' + j + '|' + k);
      const tp = FT.pickFamiliarTemplate(ct, kind, r, { pick: (a) => a[j % a.length] }, he);
      if (!tp) return { theo, vi: 'không có khuôn' };
      const w = FS.equipFamiliar(ctx, FM.createFamiliar(ctx, { template: tp.id, kind, realm: r, stage: 1, aptitude: 2 }));
      if (w) vi ||= w;
      else theo++;
    }
    return { theo, vi };
  }

  // mon: [[id, vai, nhóm, thay, thêm], …] như trong data/build-mauV2.json. thu: số thú trong chuồng (0 là không nuôi).
  function dung(mon, sp, tries, thu) {
    const ids = mon.map((m) => m[0]),
      nv = HY.person({ ...sp, demon: sp.path === 'ta' ? sp.d0 * OPT.cap(sp) : 0 }),
      b = ids.length ? HY.place(nv, ids, tries, 7, nangCua(mon)) : { n: 0 };
    Object.assign(nv.tuiDo, OPT.bag(sp.k, sp.realm));
    const c = sp.kind && thu ? chuong(nv, sp.kind, sp.realm, sp.he, thu) : null,
      co = new Set(nv.kinhMach.manh.map((m) => m.item));
    return { nv, n: b.n, thieu: ids.filter((i) => !co.has(i)), theo: c ? c.theo : 0, vi: c ? c.vi : null };
  }

  const BUILDS = new Map();
  // Một trận thường. nv bị đổi thật theo kết quả.
  function tran(nv, enemyId, seed, world) {
    const ctx = ctxOf(nv, world, seed),
      key = world + '|' + enemyId,
      req = { enemyId };
    if (BUILDS.has(key)) req.enemyBuilds = structuredClone(BUILDS.get(key));
    const t = S.batDauTran(ctx, req);
    if (!BUILDS.has(key)) BUILDS.set(key, structuredClone(t.req.enemyBuilds || req.enemyBuilds || {}));
    S.giaoChien(t);
    const thuRa = t.dongMinh.filter((q) => q.familiarId).length,
      ma = t.ta.demon?.value ?? null,
      lenh = new Set(t.ta.chieu.filter((c) => c.lenh).map((c) => c.id));
    let guard = 0,
      hn = t.ta.bloodEssence || 0,
      hnMax = hn,
      hnTieu = 0,
      vuot = 0,
      matKiem = 0,
      luot = 0,
      soLenh = 0;
    while (!t.ketThuc && guard++ < 400) {
      const truoc = { ...t.ta.hoi };
      A.aiLuotTa(t, ct);
      luot++;
      const x = t.ta.bloodEssence || 0;
      hnMax = Math.max(hnMax, x);
      if (x < hn) hnTieu += hn - x;
      hn = x;
      if (t.ta.demon) {
        if (DB.overCap(t.ta.demon) > 0) vuot++;
        matKiem += DB.loseControlChance(t.ta.demon);
      }
      for (const id of lenh) if ((t.ta.hoi?.[id] || 0) > (truoc[id] || 0)) soLenh++;
    }
    const k = R.ketQuaTran(t, nv.canhGioi);
    // Thứ tự trong game: trả giá sau trận, linh thú, chết hay không, thời gian trôi, vết thương, hồi máu trong trận.
    R.payCombatCosts(ctx, k);
    if (!k.tuTran) {
      CF.applyFamiliarResult(ctx, k);
      TG.duongThuong(ctx, k.durationYears);
      for (const f of FM.familiarsOf(nv)) FG.healOverTime(ctx, f, k.durationYears);
      nv.thuongThe = Math.min(3, Math.max(nv.thuongThe, k.thuongThe ?? 0));
      R.healWoundAfterCombat(ctx, k);
    }
    return {
      kq: k.thang ? 'T' : k.enemyFled ? 'c' : k.boChay ? 'h' : 'x',
      hiep: t.hiep,
      mau: Math.max(0, t.ta.khiHuyet) / t.ta.khiHuyetToiDa,
      dich: t.dich.reduce((x, d) => x + Math.max(0, d.khiHuyet), 0) / Math.max(1, t.dich.reduce((x, d) => x + d.khiHuyetToiDa, 0)),
      chet: !!k.tuTran,
      thuong: nv.thuongThe,
      ma,
      tranMa: t.ta.demon?.cap ?? null,
      nap: t.ta.demon?.gained || 0,
      dot: t.ta.demon?.burned || 0,
      vuot: luot ? vuot / luot : 0,
      matKiem: luot ? matKiem / luot : 0,
      hnMax,
      hnTran: B.essenceCap(t.ta) || 0,
      hnTieu,
      thuRa,
      thuCon: t.dongMinh.filter((q) => q.familiarId && q.khiHuyet > 0).length,
      soLenh,
    };
  }

  // Dưỡng thương tới khi cả người và thú lành hẳn, theo số năm của game. Ma niệm không tự giảm theo thời gian nên giữ nguyên.
  function nghi(nv, theoBen) {
    let nam = TG.namLanhHet(nv);
    for (const f of FM.familiarsOf(nv)) nam = Math.max(nam, FG.injuryHealYears(nv, ct, f));
    nv.thuongThe = 0;
    delete nv.lanhThuong;
    for (const f of FM.familiarsOf(nv)) {
      FM.setFamiliarInjury(f, 0);
      if (theoBen.includes(f.id) && !(nv.familiarSlots || []).includes(f.id)) FS.equipFamiliar({ run: { nhanVat: nv }, content: ct }, f);
    }
    return nam;
  }

  // coNghi: đánh tiếp khi còn lành hoặc thương nhẹ; thương nặng trở lên (thua nữa là chết) hoặc có thú phải rời đội thì dưỡng thương rồi mới đánh.
  // Không coNghi: đánh liền tới hết danh sách hoặc tới khi chết.
  function chuoi(nv0, foes, seed, worlds, coNghi) {
    const nv = structuredClone(nv0),
      theoBen = (nv.familiarSlots || []).slice(),
      L = [];
    let nam = 0,
      lanNghi = 0;
    for (let i = 0; i < foes.length; i++) {
      const x = tran(nv, foes[i], seed + '|' + i, worlds[i % worlds.length]);
      x.foe = foes[i];
      L.push(x);
      if (x.chet) break;
      if (coNghi && (nv.thuongThe >= 2 || theoBen.some((id) => !(nv.familiarSlots || []).includes(id)))) {
        nam += nghi(nv, theoBen);
        lanNghi++;
      }
    }
    return { L, nam, lanNghi, daoTam: nv.chiSo.dao_tam, ma: nv.chiSo.tam_ma };
  }

  // Thứ tự đối thủ trong chuỗi: xáo bằng seed, hết danh sách thì xáo lại, nên các đối thủ gặp số lần gần bằng nhau.
  function thuTu(ds, n, seed) {
    const r = OPT.rngOf([...seed].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 11)),
      out = [];
    while (out.length < n) {
      const a = ds.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      out.push(...a);
    }
    return out.slice(0, n);
  }

  // Thước chấm lúc dò, chỉ dùng người, lưới và nửa đối thủ của tập dò. Khối b gồm ba người, mỗi người một chuỗi 12 trận.
  // Khối 0..2 và 3..5 đổi lưới, đổi thế giới, đổi cỡ chuồng. Điểm: thắng, máu còn lại, máu địch còn lại; hợp hệ nặng gấp đôi mỗi người kia.
  // Có món mà không dùng tới thì chưa phải giữ cơ chế: số trận tiêu huyết nguyên (Huyết tu) hoặc dùng chiêu lệnh (Ngự thú) dưới 60% thì trừ điểm.
  function thuoc(k, r) {
    const foes = OPT.split(k, r).tr,
      ng = nguoi(k, r, 'do', 3),
      nuoi = !!OPT.KIND[k],
      SO = 6,
      cat = Math.floor(foes.length / 3),
      PHAN = [0.5, 0.25, 0.25],
      nho = new Map(),
      mac = new Map(),
      dem = { tran: 0 };
    // bo: danh sách id, món quan trọng đứng trước; them: món thêm khi còn ô trống.
    const khoa = (bo, them) => bo.slice().sort().join() + '+' + them.slice().sort().join();
    const matDo = (bo, them, i, l, c) => {
      const key = [i, l, c, khoa(bo, them)].join('|');
      if (!mac.has(key)) {
        mac.set(key, dung([...bo.map((id) => [id, '', chucNang(k, id).length ? 'x' : '']), ...them.map((id) => [id, '', '', [], 1])], ng[i].sp[l], 3, c).nv);
        if (mac.size > 600) mac.delete(mac.keys().next().value);
      }
      return mac.get(key);
    };
    const khoi = (bo, b, them = []) => {
      const key = b + '#' + khoa(bo, them);
      if (nho.has(key)) return nho.get(key);
      let s = 0;
      for (let i = 0; i < 3; i++) {
        const nv = matDo(bo, them, i, (b + (b > 2)) % 3, nuoi ? (b % 2 ? 1 : 5) : 0),
          { L } = chuoi(nv, foes.slice((b % 3) * cat, ((b % 3) + 1) * cat), 'do' + b, ['do' + b, 'dp' + b], true);
        let x = 0,
          dung = 0;
        for (const y of L) {
          x += 0.7 * (y.kq === 'T' || y.kq === 'c') + 0.15 * (1 + y.mau - y.dich);
          dung += nuoi ? y.soLenh > 0 : y.hnTieu > 0;
        }
        s += PHAN[i] * (x / L.length - 0.3 * Math.max(0, 0.6 - dung / L.length));
        dem.tran += L.length;
      }
      nho.set(key, s);
      return s;
    };
    const du = (bo, them) => {
      let s = 0;
      for (let b = 0; b < SO; b++) s += khoi(bo, b, them);
      return s / SO;
    };
    return { SO, khoi, du, dem };
  }
  return { ctxOf, nguoi, CHUC, chucNang, thuoc, nangCua, chuong, dung, tran, nghi, chuoi, thuTu };
})();
