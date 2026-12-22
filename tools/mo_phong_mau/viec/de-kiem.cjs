// Bộ dễ kiếm: món nào của mẫu chỉ có ở đấu giá, rơi hiếm hoặc sự kiện ngẫu nhiên thì tìm món bán ở tiệm thường hay kẻ địch thường hay rơi để thế chỗ.
// Chỉ dùng nhóm người và đối thủ lúc dò. Biến môi trường: MOI tệp do gom-ket-qua.py moi ghi, MS mili giây mỗi ô.
const fn = async ({ k, r, moi, ms }) => {
  const O = OPT,
    { ct } = HY,
    P = O.people(k, r),
    { tr: TR } = O.split(k, r),
    po = O.pool(k, r, moi),
    t0 = performance.now(),
    W = ['tr1', 'tr2', 'tr3'];
  const skill = (id) => !!ct.items.get(id).chieu;
  const kho = moi.filter((id) => !O.deKiem(id, r));
  if (!kho.length) return { k, r, moi, kho, de: moi, thay: {} };
  const cham = (ids, n, thieu) => {
    let s = 0;
    const L = n < 3 ? [P.tr[0]] : P.tr;
    for (const sp of L) {
      const d = O.dress(ids, sp, thieu ? 6 : 2, thieu);
      if (!d) return -1;
      s += O.score(O.chain(d.nv, TR.slice(0, n * 12), 'd0', W));
    }
    return s / L.length;
  };
  const de = po.ids.filter((id) => O.deKiem(id, r) && !moi.includes(id)),
    thay = {};
  let cur = moi.filter((id) => !kho.includes(id)),
    base = cur.length ? cham(cur, 3) : 0;
  for (const id of kho) {
    if (performance.now() - t0 > ms) break;
    // Món giữ cơ chế riêng của phái thì phải thay bằng món cùng cơ chế, nếu cảnh giới này có.
    const nhom = Object.values(po.must).filter((L) => L.includes(id) && !cur.some((x) => L.includes(x)));
    const hop = nhom.length ? de.filter((x) => nhom[0].includes(x)) : [];
    const uv = (hop.length ? hop : de)
      .filter((x) => !cur.includes(x))
      .sort((a, b) => (skill(b) === skill(id)) - (skill(a) === skill(id)) || po.on.has(b) - po.on.has(a) || O.cgOf(ct.items.get(b)) - O.cgOf(ct.items.get(a)))
      .slice(0, 28);
    const loc = [];
    for (const x of uv) {
      const s = cham([...cur, x], 1);
      if (s >= 0) loc.push([x, s]);
      await new Promise((z) => setTimeout(z));
    }
    let top = null;
    for (const [x] of loc.sort((a, b) => b[1] - a[1]).slice(0, 4)) {
      const s = cham([...cur, x], 3);
      if (s >= 0 && (!top || s > top.s)) top = { x, s };
      await new Promise((z) => setTimeout(z));
    }
    if (top && (hop.length || top.s > base)) {
      thay[id] = top.x;
      cur = [...cur, top.x];
      base = top.s;
    }
  }
  return { k, r, moi, kho, de: cur, thay, s: +base.toFixed(3), sMoi: +cham(moi, 3, true).toFixed(3), ms: Math.round(performance.now() - t0) };
};
const M = JSON.parse(require('node:fs').readFileSync(process.env.MOI, 'utf8'));
module.exports = Object.entries(M).flatMap(([k, R]) =>
  Object.entries(R).map(([r, { moi }]) => ({ name: k + r, cfg: { kmMauBo: { 0: 'phai:' + k } }, arg: { k, r: +r, moi, ms: Number(process.env.MS || 40000) }, fn })),
);
