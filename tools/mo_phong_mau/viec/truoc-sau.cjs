// Đo mẫu cũ và mẫu mới cùng người, cùng đối thủ, cùng thế giới, cùng seed. Người, thế giới, seed khác lúc dò; đối thủ là nửa chưa dùng khi dò.
// Mẫu cũ là mẫu của mod trong ZIP đưa vào chay.cjs, nên hãy đưa ZIP trước khi đổi dữ liệu.
// Biến môi trường: MOI tệp {phái: {cảnh giới: {moi: [id], them: [id], de: [id]}}} do gom-ket-qua.py ghi. RS chỉ đo các cảnh giới này.
// CS: đặt cả năm chỉ số của nhân vật thử bằng số này (mặc định 10, mức của người mới), để xem tỉ lệ thắng đổi bao nhiêu theo chỉ số. Khi đó chỉ đo mẫu mới.
const fn = async ({ k, r, moi, them, de, huong, cs }) => {
  const nangMoi = new Map([...moi.map((x, i) => [x, i < moi.length / 2 ? 4 : 2]), ...them.map((x) => [x, 0.1])]),
    moiHet = [...moi, ...them];
  const O = OPT,
    P = O.people(k, r),
    { tr: TR, te: TE } = O.split(k, r);
  if (cs) for (const sp of [...P.tr, ...P.te]) sp.stats = Object.fromEntries(['than_thuc', 'ngo_tinh', 'khi_van', 'than_phap', 'can_cot'].map((x) => [x, cs]));
  const daLay = new Map();
  const lay = (sp, ids) => {
    if (!daLay.has(sp)) daLay.set(sp, new Map());
    const M = daLay.get(sp);
    if (!M.has(ids)) M.set(ids, O.dress(ids, sp, 12, true, ids === moiHet ? nangMoi : null));
    return M.get(ids);
  };
  const one = (sp, ids, foes, W, tag) => {
    const d = lay(sp, ids),
      c = O.chain(d.nv, foes, tag, W),
      ly = {};
    let h = 0;
    for (const x of c.L) {
      h += x.rounds;
      const l = O.lyDo(x);
      if (l) ly[l] = (ly[l] || 0) + 1;
    }
    return {
      w: c.w,
      n: c.n,
      hp: c.w ? +(c.hp / c.w).toFixed(2) : 0,
      hiep: +(h / c.n).toFixed(1),
      ly,
      xep: d.n,
      tong: ids.length,
      dem: c.dem,
      wl: c.L.map((x) => +x.win).join(''),
    };
  };
  const out = { k, r, foes: { te: TE.length, tr: TR.length }, moi: null, cu: null, va: {} };
  const cuTe = O.modTemplate(P.te, r, huong),
    cuTr = O.modTemplate(P.tr, r, huong);
  out.cuIds = cuTe[0];
  const W = ['te1', 'te2', 'te3', 'te4'];
  for (const [ten, laId] of [
    ...(cs ? [] : [['cu', (i) => cuTe[i]]]),
    ['moi', () => moiHet],
    // Bộ dễ kiếm chỉ để báo cáo nên đo hai thế giới. Bằng bộ chính thì khỏi đo lại.
    ...(!cs && de.length && moi.some((x) => !de.includes(x)) ? [['de', () => de]] : []),
  ]) {
    out[ten] = P.te.map((sp, i) => {
      const R = [];
      for (const w of ten === 'de' ? W.slice(0, 2) : W) R.push(one(sp, laId(i), TE, [w], 'do' + w));
      return R.reduce((a, b) => ({
        ...b,
        w: a.w + b.w,
        n: a.n + b.n,
        hiep: (a.hiep * a.n + b.hiep * b.n) / (a.n + b.n),
        ly: Object.fromEntries([...new Set([...Object.keys(a.ly), ...Object.keys(b.ly)])].map((x) => [x, (a.ly[x] || 0) + (b.ly[x] || 0)])),
        wl: a.wl + b.wl,
      }));
    });
    await new Promise((z) => setTimeout(z));
  }
  if (cs) return out;
  // Nhóm quyết định thay hay giữ: người và đối thủ lúc dò, thế giới và seed mới.
  for (const [ten, laId] of [
    ['cu', (i) => cuTr[i]],
    ['moi', () => moiHet],
  ]) {
    let w = 0,
      n = 0;
    P.tr.forEach((sp, i) => {
      for (const x of ['va1', 'va2']) {
        const c = one(sp, laId(i), TR, [x], x);
        w += c.w;
        n += c.n;
      }
    });
    out.va[ten] = +(w / n).toFixed(3);
  }
  return out;
};
const M = JSON.parse(require('node:fs').readFileSync(process.env.MOI, 'utf8')),
  RS = (process.env.RS || '0,1,2,3,4,5').split(',');
module.exports = Object.entries(M).flatMap(([k, R]) =>
  Object.entries(R)
    .filter(([r]) => RS.includes(r))
    .map(([r, { moi, them = [], de = [] }]) => {
      // Trước đây Huyết tu dùng chung mẫu Ma tu.
      const huong = k === 'ma_huyet' ? 'ma' : k;
      return { name: k + r, cfg: { kmMauBo: { 0: 'phai:' + huong } }, arg: { k, r: +r, moi, them, de, huong, cs: Number(process.env.CS || 0) }, fn };
    }),
);
