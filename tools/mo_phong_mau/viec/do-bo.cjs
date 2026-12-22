// Dò bộ món cho từng phái ở từng cảnh giới. Biến môi trường: KS phái, RS cảnh giới, MS mili giây dò mỗi ô, SEED hạt giống dò.
// O danh sách ô viết liền, ví dụ quy5,ngu_thu0 (thay cho KS và RS). DAU tệp kết quả dò trước: dò tiếp từ hai bộ tốt nhất của lần đó.
// Kết quả: best bộ tốt nhất, second bộ nhì, drop điểm mất khi bỏ từng món, alt món thay, must nhóm món giữ cơ chế riêng của phái.
const fn = async ({ k, r, ms, seed, dau }) => {
  const O = OPT,
    { ct } = HY,
    P = O.people(k, r),
    { tr: TR, rnd: chia } = O.split(k, r),
    rnd = seed ? O.rngOf(Math.floor(chia() * 2 ** 31) + seed) : chia;
  const cuTr = O.modTemplate(P.tr, r, k),
    po = O.pool(k, r, cuTr.flat()),
    inPool = new Set(po.ids),
    max = O.MAX[r],
    W = ['tr1', 'tr2', 'tr3'];
  const skill = (id) => !!ct.items.get(id).chieu,
    on = (id) => po.on.has(id),
    pick = (L) => L[Math.floor(rnd() * L.length)];
  const must = Object.values(po.must),
    okMust = (ids) => must.every((L) => ids.some((id) => L.includes(id)));
  // Ít nhất nửa số món và nửa số chiêu đúng phái. Phái chưa có đủ chiêu ở cảnh giới này (Ngự thú Phàm Nhân không có chiêu nào) thì dùng hết chiêu đang có là đủ.
  const chieuPhai = [...po.on].filter(skill).length;
  const nOnMin = (ids) => {
    const s = ids.filter(skill);
    return ids.filter(on).length >= Math.min(po.on.size, Math.ceil(ids.length * 0.5)) && s.filter(on).length >= Math.min(chieuPhai, s.length / 2);
  };
  const memoD = new Map(),
    memoE = new Map();
  let evals = 0,
    fights = 0;
  const wear = (ids) => {
    const key = ids.slice().sort().join();
    if (!memoD.has(key)) {
      const L = [];
      for (const sp of P.tr) {
        const d = O.dress(ids, sp, 2);
        if (!d) {
          memoD.set(key, null);
          return null;
        }
        L.push(d.nv);
      }
      if (P.vua.some((sp) => !O.dress(ids, sp, 2))) {
        memoD.set(key, null);
        return null;
      }
      memoD.set(key, L);
      if (memoD.size > 400) memoD.delete(memoD.keys().next().value);
    }
    return memoD.get(key);
  };
  // khối b: 12 đối thủ
  const block = (ids, b) => {
    const key = ids.slice().sort().join() + '#' + b;
    if (memoE.has(key)) return memoE.get(key);
    const L = wear(ids);
    if (!L) return -1;
    let s = 0;
    for (const nv of L) {
      const c = O.chain(nv, TR.slice(b * 12, b * 12 + 12), 'd' + b, W);
      s += O.score(c);
      fights += 12;
    }
    s /= L.length;
    memoE.set(key, s);
    evals++;
    return s;
  };
  const nB = Math.max(1, Math.floor(TR.length / 12)),
    full = (ids) => {
      let s = 0;
      for (let b = 0; b < nB; b++) {
        const x = block(ids, b);
        if (x < 0) return -1;
        s += x;
      }
      return s / nB;
    };
  const better = (ids, cur) => {
    let a = 0,
      c = 0;
    for (let b = 0; b < nB; b++) {
      const x = block(ids, b);
      if (x < 0) return false;
      a += x;
      c += block(cur, b);
      if (a < c - 0.09 / (b + 1)) return false;
    }
    return a > c + 1e-9;
  };
  const start = () => {
    let ids = [];
    for (const L of must) if (!ids.some((id) => L.includes(id))) ids.push(pick(L));
    return ids;
  };
  const legal = (ids) => ids.length && ids.length <= max && okMust(ids) && nOnMin(ids);
  const wt = new Map(po.ids.map((id) => [id, on(id) ? 2 : 1]));
  const weighted = (L) => {
    let t = L.reduce((s, id) => s + wt.get(id), 0) * rnd();
    for (const id of L) if ((t -= wt.get(id)) <= 0) return id;
    return L[L.length - 1];
  };
  const t0 = performance.now(),
    pool = [],
    ON = po.ids.filter(on),
    OFF = po.ids.filter((id) => !on(id));
  const cu0 = cuTr[0].filter((id) => inPool.has(id)).slice(0, max);
  // Bộ dò trước có món giờ không còn được xét thì bỏ riêng món đó.
  for (const x of [...dau.map((x) => x.filter((id) => inPool.has(id))), [...new Set([...start(), ...cu0])].slice(0, max)]) if (legal(x) && wear(x)) pool.push(x);
  for (let t = 0; t < 40 && pool.length < 4; t++) {
    let ids = start();
    for (let j = 0; j < 14 && ids.length < Math.min(max, 5); j++) {
      const x = pick(rnd() < 0.8 && ON.length ? ON : OFF.length ? OFF : ON);
      if (!ids.includes(x)) {
        const y = [...ids, x];
        if (wear(y)) ids = y;
      }
    }
    if (legal(ids) && wear(ids)) pool.push(ids);
  }
  if (!pool.length) return { k, r, loi: 'không dựng được bộ hợp lệ', must: po.must, on: ON.length };
  let round = 0,
    stage = 0;
  const S = pool.map(full);
  while (performance.now() - t0 < ms) {
    if (!stage && performance.now() - t0 > ms * 0.45) {
      stage = 1;
      const o = pool
        .map((x, i) => [S[i], x])
        .sort((a, b) => b[0] - a[0])
        .slice(0, 2);
      pool.length = 0;
      S.length = 0;
      for (const [s, x] of o) {
        pool.push(x);
        S.push(s);
      }
    }
    const q = round++ % pool.length,
      cur = pool[q];
    let ids = cur.slice();
    const m = rnd();
    let add = null,
      out = null;
    if (m < 0.35 && ids.length < max) {
      add = weighted(rnd() < 0.6 ? ON : po.ids);
    } else if (m < 0.85) {
      out = pick(ids);
      add = weighted(rnd() < 0.6 ? ON : po.ids);
      const L = must.filter((L) => L.includes(out) && !ids.some((x) => x !== out && L.includes(x)));
      if (L.length) add = pick(L[0]);
    } else if (m < 0.93) out = pick(ids);
    else {
      out = pick(ids);
      const o2 = pick(ids);
      ids = ids.filter((x) => x !== o2);
      add = weighted(ON);
      const a2 = weighted(po.ids);
      if (!ids.includes(a2)) ids.push(a2);
    }
    if (out) ids = ids.filter((x) => x !== out);
    if (add && !ids.includes(add)) ids.push(add);
    if (!legal(ids)) continue;
    const okk = better(ids, cur);
    if (okk) {
      pool[q] = ids;
      S[q] = full(ids);
      if (add) wt.set(add, Math.min(12, wt.get(add) * 2));
    } else if (add) wt.set(add, Math.max(0.2, wt.get(add) * 0.75));
    if (round % 6 === 0) await new Promise((z) => setTimeout(z));
  }
  const o = pool.map((x, i) => ({ ids: x, s: +full(x).toFixed(4) })).sort((a, b) => b.s - a.s),
    best = o[0].ids,
    bs = o[0].s;
  // thứ tự quan trọng: bỏ từng món
  const drop = Object.fromEntries(
    best.map((id) => {
      const x = best.filter((y) => y !== id);
      return [id, x.length && wear(x) ? +(bs - full(x)).toFixed(3) : 9];
    }),
  );
  // món thay cho từng ô: xét món cùng vai có trọng số cao
  const alt = {};
  const tA = performance.now();
  for (const id of best) {
    const L = must.filter((L) => L.includes(id)),
      c = (L.length ? L.flat() : po.ids.filter((x) => skill(x) === skill(id) && on(x) === on(id)))
        .filter((x, i, a) => !best.includes(x) && a.indexOf(x) === i)
        .sort((a, b) => wt.get(b) - wt.get(a) || O.cgOf(ct.items.get(b)) - O.cgOf(ct.items.get(a)))
        .slice(0, 10),
      R = [];
    for (const x of c) {
      if (performance.now() - tA > ms * 0.35) break;
      const ids = [...best.filter((y) => y !== id), x];
      if (!okMust(ids)) continue;
      const v = block(ids, 0);
      if (v >= 0) R.push([x, +(v - block(best, 0)).toFixed(3)]);
    }
    alt[id] = R.sort((a, b) => b[1] - a[1]).slice(0, 5);
    await new Promise((z) => setTimeout(z));
  }
  return { k, r, s: bs, best, second: o[1], drop, alt, must: po.must, on: ON.length, pool: po.ids.length, evals, fights, nTR: TR.length, cu: cuTr };
};
const MS = Number(process.env.MS || 60000),
  SEED = Number(process.env.SEED || 0),
  KS = (process.env.KS || 'ma_huyet').split(','),
  RS = (process.env.RS || '5,4,3,2,1,0').split(',').map(Number);
const cells = process.env.O ? process.env.O.split(',').map((x) => [x.slice(0, -1), Number(x.slice(-1))]) : KS.flatMap((k) => RS.map((r) => [k, r]));
const truoc = {};
if (process.env.DAU)
  for (const line of require('node:fs').readFileSync(process.env.DAU, 'utf8').split('\n').filter(Boolean)) {
    const row = JSON.parse(line).r;
    if (row?.best) (truoc[row.k + row.r] ||= []).push([row.s, row.best], ...(row.second ? [[row.second.s, row.second.ids]] : []));
  }
module.exports = cells.map(([k, r]) => ({
  name: k + r,
  cfg: { kmMauBo: { 0: 'phai:' + k } },
  arg: {
    k,
    r,
    ms: r ? MS : MS * 0.5,
    seed: SEED,
    dau: (truoc[k + r] || [])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 2)
      .map((x) => x[1]),
  },
  fn,
}));
