// Món thêm khi còn ô trống: thử từng món với người nhiều ô nhất, giữ món làm điểm tăng. Chỉ dùng nhóm người và đối thủ lúc dò.
// Biến môi trường: DO tệp jsonl của do-bo.cjs (nhiều tệp cách nhau bằng dấu phẩy), MS mili giây mỗi ô.
const fn = async ({ k, r, moi, uv, ms }) => {
  const O = OPT,
    { ct } = HY,
    P = O.people(k, r),
    { tr: TR } = O.split(k, r),
    t0 = performance.now();
  // Bộ chính mạnh rồi thì đối thủ cao hơn một cảnh giới mới cho thấy khác biệt.
  const cao = r < 5 ? HY.foes(r + 1, ['thuong']) : [],
    UP = cao.filter((_, i) => i % Math.max(1, Math.ceil(cao.length / 24)) === 0);
  const nang = (ids) => new Map(ids.map((x, i) => [x, i < moi.length ? 4 : 0.5]));
  // Người đủ ô: hợp thể chất. Người thứ hai: phàm thể, để biết món thêm không làm hỏng bộ chính.
  const sps = [P.tr[0], P.tr[1]],
    W = ['th1', 'th2', 'th3'];
  const cham = (ids) => {
    let s = 0,
      day = 0;
    for (const [i, sp] of sps.entries()) {
      const d = O.dress(ids, sp, 6, true, nang(ids));
      if (i === 0) day = d.n;
      const a = O.score(O.chain(d.nv, TR, 'them', W));
      const b = UP.length ? O.chain(d.nv, UP, 'themu', W) : null;
      s += a + (b ? (0.5 * b.w) / b.n : 0);
    }
    return { s: s / sps.length, day };
  };
  let cur = moi.slice(),
    base = cham(cur);
  const goc = base.s,
    them = [];
  const po = O.pool(k, r, []),
    U = [
      ...new Set([
        ...uv,
        ...po.ids
          .filter((i) => po.on.has(i))
          .sort((a, b) => O.cgOf(ct.items.get(b)) - O.cgOf(ct.items.get(a)))
          .slice(0, 14),
      ]),
    ].filter((x) => !moi.includes(x) && ct.items.has(x));
  // Lọc nhanh bằng một người, một thế giới; ba món cao nhất mới chấm đủ.
  const loc = (ids) => {
    const d = O.dress(ids, sps[0], 4, true, nang(ids));
    if (d.n < ids.length) return -1;
    return O.score(O.chain(d.nv, TR, 'loc', ['th1'])) + (UP.length ? (0.5 * O.chain(d.nv, UP, 'locu', ['th1']).w) / UP.length : 0);
  };
  let L = U;
  for (let v = 0; v < 6 && performance.now() - t0 < ms; v++) {
    const thu = [];
    for (const x of L) {
      if (cur.includes(x)) continue;
      const s = loc([...cur, x]);
      if (s >= 0) thu.push([x, s]);
      await new Promise((z) => setTimeout(z));
    }
    thu.sort((a, b) => b[1] - a[1]);
    L = thu.slice(0, 16).map((x) => x[0]);
    let top = null;
    for (const [x] of thu.slice(0, 3)) {
      const ids = [...cur, x],
        c = cham(ids);
      if (c.day === ids.length && c.s > base.s + 0.012 && (!top || c.s > top.c.s)) top = { x, c, ids };
      await new Promise((z) => setTimeout(z));
    }
    if (!top) break;
    them.push([top.x, +(top.c.s - base.s).toFixed(3)]);
    cur = top.ids;
    base = top.c;
  }
  return { k, r, moi, goc: +goc.toFixed(3), sau: +base.s.toFixed(3), them, uv: U.length, ms: Math.round(performance.now() - t0) };
};
const fs = require('node:fs'),
  J = process.env.DO.split(',')
    .flatMap((f) =>
      fs
        .readFileSync(f, 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((l) => JSON.parse(l)),
    )
    .filter((d) => d.r && !d.r.loi);
module.exports = J.map((d) => {
  const r = d.r,
    uv = [
      ...new Set([
        ...Object.values(r.alt).flatMap((L) =>
          L.filter((x) => x[1] > -0.1)
            .slice(0, 3)
            .map((x) => x[0]),
        ),
        ...(r.second?.ids || []),
      ]),
    ];
  return {
    name: r.k + r.r,
    cfg: { kmMauBo: { 0: 'phai:' + r.k } },
    arg: { k: r.k, r: r.r, moi: Object.keys(r.drop).sort((a, b) => r.drop[b] - r.drop[a]), uv, ms: Number(process.env.MS || 60000) },
    fn,
  };
});
