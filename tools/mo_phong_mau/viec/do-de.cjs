// Dò mẫu chỉ gồm món dễ kiếm, chấm bằng chuỗi trận dài. Chỉ dùng người, lưới và nửa đối thủ của tập dò.
// Ngự thú: không tiệm cố định nào bán tâm pháp thú, nên cho phép đúng một tâm pháp thú mua ở Chợ đêm thú cổ (KHO_MOT).
// Biến môi trường: O ô cần dò, MS mili giây mỗi việc (mặc định 60000), SEED các hạt giống dò (mặc định 1), DAU tệp jsonl đã dò trước để dò tiếp,
//   DE tệp kệ tiệm (mặc định docs/v2-matrix/ke-tiem-0.3.4b.json).
const fn = async ({ k, r, ms, seed, de, khoMot, dau, max }) => {
  const { ct, K } = HY,
    O = OPT,
    { tr: TR } = O.split(k, r),
    sc = O.school(k),
    thu = !!O.KIND[k],
    ng = DAI.nguoi(k, r, 'do', 3),
    rnd = O.rngOf(104729 * seed + 977 * r + k.length),
    t0 = performance.now();
  const TA = ['ma', 'huyet', 'thi', 'quy', 'nghich', 'hop_hoan', 'doc'];
  const it = (id) => ct.items.get(id),
    duoc = (id) => {
      const i = it(id);
      return i && K.laManh(i) && O.cgOf(i) <= r && !i.thuoc && !i.di_bao && !(i.tag || []).includes('di_bao') && (sc.ta || (!O.doMa(i) && !(i.tag || []).some((t) => TA.includes(t))));
    };
  const mot = khoMot.filter(duoc),
    dir = (id) => sc.dir(it(id));
  // Món ngoài phái phải từ cảnh giới 2 trở lên: món thấp hơn không theo kịp đối thủ từ Kết Đan.
  const ds = de.filter((id) => duoc(id) && !mot.includes(id) && (dir(id) || O.cgOf(it(id)) >= 2));
  // Mỗi chức năng của phái phải có ít nhất một món.
  const must = Object.values(DAI.CHUC[k]).map((f) => [...mot, ...ds].filter((id) => f(it(id))));
  if (must.some((L) => !L.length)) return { k, r, loi: 'thiếu món cho cơ chế', must };
  const okMust = (ids) => must.every((L) => ids.some((id) => L.includes(id)));
  const hop = (ids) => ids.length <= max && okMust(ids) && ids.filter((id) => mot.includes(id)).length <= 1;
  const nhomCua = (id) => must.filter((L) => L.includes(id));
  const memo = new Map(),
    mac = new Map();
  let tranDa = 0;
  const wear = (ids, i, l, c) => {
    const key = i + '|' + l + '|' + c + '|' + ids.slice().sort().join();
    if (!mac.has(key)) {
      const mon = ids.map((id) => [id, '', nhomCua(id).length ? 'x' : '']);
      mac.set(key, DAI.dung(mon, ng[i].sp[l], 3, c).nv);
      if (mac.size > 600) mac.delete(mac.keys().next().value);
    }
    return mac.get(key);
  };
  // Khối b: ba người, mỗi người một chuỗi 12 trận. Khối 0..2 và 3..5 đổi lưới, đổi thế giới, đổi cỡ chuồng.
  // Có món mà không dùng tới thì chưa phải giữ cơ chế: số trận tiêu huyết nguyên (Huyết tu) hoặc dùng chiêu lệnh (Ngự thú) dưới 60% thì trừ điểm.
  const nB = 6,
    cat = Math.floor(TR.length / 3),
    PHAN = [0.5, 0.25, 0.25];
  const khoi = (ids, b) => {
    const key = ids.slice().sort().join() + '#' + b;
    if (memo.has(key)) return memo.get(key);
    let s = 0;
    for (let i = 0; i < 3; i++) {
      const foes = TR.slice((b % 3) * cat, ((b % 3) + 1) * cat),
        c = DAI.chuoi(wear(ids, i, (b + (b > 2)) % 3, thu ? (b % 2 ? 1 : 5) : 0), foes, 'do' + b, ['do' + b, 'dp' + b], true);
      let x = 0,
        dung = 0;
      for (const y of c.L) {
        x += 0.7 * (y.kq === 'T' || y.kq === 'c') + 0.15 * (1 + y.mau - y.dich);
        dung += thu ? y.soLenh > 0 : y.hnTieu > 0;
      }
      s += PHAN[i] * (x / c.L.length - 0.3 * Math.max(0, 0.6 - dung / c.L.length));
      tranDa += c.L.length;
    }
    memo.set(key, s);
    return s;
  };
  const du = (ids) => {
    let s = 0;
    for (let b = 0; b < nB; b++) s += khoi(ids, b);
    return s / nB;
  };
  const hon = (ids, cur) => {
    let a = 0,
      c = 0;
    for (let b = 0; b < nB; b++) {
      a += khoi(ids, b);
      c += khoi(cur, b);
      if (a < c - 0.08 / (b + 1)) return false;
    }
    return a > c + 1e-9;
  };
  const pick = (L) => L[Math.floor(rnd() * L.length)];
  const wt = new Map(ds.map((id) => [id, (dir(id) ? 2 : 1) * (O.cgOf(it(id)) >= 3 ? 1.5 : 1)]));
  for (const id of mot) wt.set(id, 1);
  const boc = (L) => {
    let t = L.reduce((s, id) => s + wt.get(id), 0) * rnd();
    for (const id of L) if ((t -= wt.get(id)) <= 0) return id;
    return L[L.length - 1];
  };
  const day = (ids) => {
    const out = ids.filter((id, i, a) => a.indexOf(id) === i && (wt.has(id) || mot.includes(id)));
    for (const L of must) if (!out.some((id) => L.includes(id))) out.push(boc(L));
    while (out.length > max) {
      const bo = out.filter((id) => !nhomCua(id).some((L) => out.filter((x) => L.includes(x)).length === 1));
      if (!bo.length) return null;
      out.splice(out.indexOf(pick(bo)), 1);
    }
    return hop(out) ? out : null;
  };
  let pool = dau.map(day).filter(Boolean);
  while (pool.length < 4) {
    const ids = day([]);
    while (ids.length < max - 2) {
      const x = boc(ds);
      if (!ids.includes(x)) ids.push(x);
    }
    pool.push(ids);
  }
  let S = pool.map(du),
    vong = 0,
    giai = 0;
  while (performance.now() - t0 < ms) {
    if (!giai && performance.now() - t0 > ms * 0.35) {
      giai = 1;
      const o = pool.map((x, i) => [S[i], x]).sort((a, b) => b[0] - a[0]);
      pool = o.slice(0, 1).map((x) => x[1]);
      S = o.slice(0, 1).map((x) => x[0]);
    }
    const q = vong++ % pool.length,
      cur = pool[q],
      m = rnd();
    let ids = cur.slice(),
      them = null;
    if (m < 0.3 && ids.length < max) them = boc(ds);
    else if (m < 0.9) {
      const bo = pick(ids),
        L = nhomCua(bo).filter((L) => !ids.some((x) => x !== bo && L.includes(x)));
      ids = ids.filter((x) => x !== bo);
      them = boc(L.length ? L[0] : ds);
    } else {
      const bo = pick(ids);
      ids = ids.filter((x) => x !== bo);
    }
    if (them) {
      if (ids.includes(them)) continue;
      if (mot.includes(them)) ids = ids.filter((x) => !mot.includes(x));
      ids.push(them);
    }
    if (!hop(ids)) continue;
    if (hon(ids, cur)) {
      pool[q] = ids;
      S[q] = du(ids);
      if (them) wt.set(them, Math.min(12, wt.get(them) * 2));
    } else if (them) wt.set(them, Math.max(0.15, wt.get(them) * 0.7));
    if (vong % 4 === 0) await new Promise((z) => setTimeout(z));
  }
  const o = pool.map((x, i) => ({ ids: x, s: +S[i].toFixed(4) })).sort((a, b) => b.s - a.s);
  return { k, r, seed, best: o[0].ids, s: o[0].s, vong, tran: tranDa, soMon: ds.length, wt: [...wt].sort((a, b) => b[1] - a[1]).slice(0, 40) };
};
const fs = require('node:fs'),
  path = require('node:path');
const goc = path.join(__dirname, '../../..'),
  ke = JSON.parse(fs.readFileSync(process.env.DE || path.join(goc, 'docs/v2-matrix/ke-tiem-0.3.4b.json'), 'utf8')),
  de = [...new Set([...Object.keys(ke.ke).filter((i) => ke.ke[i][0] >= ke.nguong), ...Object.keys(ke.coDinh)])],
  day = JSON.parse(fs.readFileSync(path.join(goc, 'data/build-mauV2.json'), 'utf8')).tran,
  cu = JSON.parse(fs.readFileSync(path.join(goc, 'docs/v2-matrix/tran-0.3.4.json'), 'utf8'));
const KHO_MOT = { ngu_thu: ['item.duong_thu_quyet', 'item.bach_thu_thong_ngu', 'item.muc_yeu_kinh'] },
  MAX = [4, 6, 8, 9, 10, 11],
  truoc = {};
for (const f of (process.env.DAU || '').split(',').filter(Boolean))
  for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) {
    const x = JSON.parse(l).r;
    if (x?.best) (truoc[x.k + x.r] ||= []).push([x.s, x.best]);
  }
// Mẫu đầy đủ với mỗi món chính khó kiếm đổi sang món thay dễ kiếm đầu tiên của nó.
const doi = (mon) => {
  const ra = [];
  for (const [id, , , thay = [], them] of mon) if (!them) ra.push([id, ...thay].find((x) => de.includes(x) && !ra.includes(x)));
  return ra.filter(Boolean);
};
const o = (process.env.O || 'ma_huyet4,ma_huyet5,ngu_thu3,ngu_thu4,ngu_thu5').split(',');
module.exports = (process.env.SEED || '1').split(',').flatMap((seed) =>
  o.map((x) => {
    const k = x.slice(0, -1),
      r = Number(x.slice(-1)),
      xep = (truoc[x] || []).sort((a, b) => b[0] - a[0]).map((y) => y[1]);
    return {
      name: x + '-' + seed,
      cfg: { kmMauBo: { 0: 'phai:' + k } },
      arg: {
        k,
        r,
        seed: Number(seed),
        ms: Number(process.env.MS || 60000),
        de,
        khoMot: KHO_MOT[k] || [],
        max: MAX[r],
        dau: xep.length ? xep.slice(0, 3) : [doi(day[k][r].mon), day[k][r].mon.map((m) => m[0]), cu.phai[k][r].deKiem || []].filter((L) => L.length),
      },
      fn,
    };
  }),
);
