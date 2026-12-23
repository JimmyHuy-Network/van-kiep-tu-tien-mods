// Hoàn thiện mẫu dễ kiếm sau khi dò (do-de.cjs), vẫn chỉ dùng tập dò:
// bỏ món thừa, tìm món thêm khi còn ô trống, đổi món nào có món thay tốt hơn, xếp thứ tự theo độ quan trọng, ghi món dễ kiếm khác thay được từng món,
// và món nào của mẫu đầy đủ mà người chơi đang có thì nên dùng thay món nào.
// Biến môi trường: DO các tệp jsonl của do-de.cjs (bắt buộc), O ô cần làm (mặc định mọi ô có trong DO), DE như do-de.cjs.
const fn = async ({ k, r, best, wt, de, khoMot, day }) => {
  const { ct, K } = HY,
    { SO, khoi, du, dem } = DAI.thuoc(k, r),
    sc = OPT.school(k),
    it = (id) => ct.items.get(id),
    chuc = (id) => DAI.chucNang(k, id),
    vai = (id) => (K.loaiManh(it(id)) === 'tam_phap' ? 'tl' : ['cong', 'khong_che'].includes(it(id).chieu?.dang) ? 'atk' : 'def'),
    nghi = () => new Promise((z) => setTimeout(z)),
    TA = ['ma', 'huyet', 'thi', 'quy', 'nghich', 'hop_hoan', 'doc'],
    CAN = Object.keys(DAI.CHUC[k]);
  const duoc = (id) => {
    const i = it(id);
    return i && K.laManh(i) && OPT.cgOf(i) <= r && !i.thuoc && !i.di_bao && !(i.tag || []).includes('di_bao') && (sc.ta || (!OPT.doMa(i) && !(i.tag || []).some((t) => TA.includes(t))));
  };
  const du6 = (bo) => CAN.every((n) => bo.some((id) => chuc(id).includes(n))),
    doi = (bo, a, b) => bo.map((x) => (x === a ? b : x));
  let bo = best.slice(),
    them = [],
    diem = du(bo);
  // Điểm mất đi khi bỏ từng món. Bỏ rồi thiếu một chức năng của phái thì tính là vô cực.
  const doQuan = async () => {
    const mat = new Map();
    for (const id of bo) {
      const con = bo.filter((x) => x !== id);
      mat.set(id, du6(con) ? diem - du(con, them) : Infinity);
      await nghi();
    }
    return mat;
  };
  // Bỏ món nào bỏ đi mà điểm không giảm, bắt đầu từ món vô ích nhất. Trả về độ quan trọng của các món còn lại.
  const tia = async () => {
    for (;;) {
      const mat = await doQuan(),
        [id, d] = [...mat].sort((a, b) => a[1] - b[1])[0];
      if (d > 0.002) return mat;
      bo = bo.filter((x) => x !== id);
      diem = du(bo, them);
    }
  };
  // 1. Bỏ món thừa.
  await tia();
  const goc = diem;
  // 2. Món thêm: chỉ lấp ô trống, nên chỉ nhận món làm điểm tăng.
  const uv = [...new Set([...day.filter((m) => m[4] && de.includes(m[0])).map((m) => m[0]), ...wt.map((x) => x[0])])].filter((id) => duoc(id) && !bo.includes(id) && !khoMot.includes(id));
  for (const id of uv.slice(0, 26)) {
    if (them.length >= 3) break;
    let a = 0,
      c = 0;
    for (let b = 0; b < SO; b++) {
      a += khoi(bo, b, [...them, id]);
      c += khoi(bo, b, them);
      if (a < c - 0.02) break;
    }
    if (a / SO > diem + 0.004) {
      them.push(id);
      diem = a / SO;
    }
    await nghi();
  }
  // 3. Món thay: cùng chức năng nếu món đó đang một mình giữ chức năng, không thì cùng vai. Chấm khi thế đúng món đó: nhanh hai khối, rồi đủ cho n món khá nhất.
  const giu = (id) => CAN.filter((n) => chuc(id).includes(n) && !bo.some((x) => x !== id && chuc(x).includes(n))),
    hopCho = (id, x) => giu(id).every((n) => chuc(x).includes(n)) && (giu(id).length || vai(x) === vai(id)),
    kho = [...khoMot, ...[...ct.items.values()].filter((i) => chuc(i.id).includes('khe')).map((i) => i.id)];
  const bangThay = async (n) => {
    const thay = {};
    for (const id of bo) {
      const loc = [];
      for (const x of [...new Set([...(giu(id).includes('khe') ? kho : []), ...de])]
        .filter((x) => duoc(x) && !bo.includes(x) && !them.includes(x) && hopCho(id, x))
        .sort((a, b) => sc.dir(it(b)) - sc.dir(it(a)) || chuc(b).length - chuc(a).length || OPT.cgOf(it(b)) - OPT.cgOf(it(a)) || it(b).pham_cap - it(a).pham_cap)
        .slice(0, 12)) {
        const m = doi(bo, id, x);
        loc.push([x, khoi(m, 0, them) + khoi(m, 1, them)]);
        await nghi();
      }
      thay[id] = [];
      for (const [x] of loc.sort((a, b) => b[1] - a[1]).slice(0, n)) {
        thay[id].push([x, +(du(doi(bo, id, x), them) - diem).toFixed(3)]);
        await nghi();
      }
      thay[id].sort((a, b) => b[1] - a[1]);
    }
    return thay;
  };
  // Món thay làm điểm tăng thì đổi luôn, cộng dồn từng món. Chỉ nhận món dễ kiếm, trừ tâm pháp thú vốn đã khó kiếm.
  const doiMon = [];
  for (const [id, x] of Object.entries(await bangThay(2))
    .flatMap(([id, L]) => L.map(([x, d]) => [id, x, d]))
    .filter((y) => y[2] > 0.004 && (de.includes(y[1]) || khoMot.includes(y[1])))
    .sort((a, b) => b[2] - a[2])) {
    if (!bo.includes(id) || bo.includes(x)) continue;
    const m = doi(bo, id, x),
      s = du6(m) ? du(m, them) : 0;
    if (s > diem + 0.004) {
      bo = m;
      diem = s;
      doiMon.push([id, x]);
    }
    await nghi();
  }
  // Đã có món thêm và đã đổi món thì có món thành thừa, nên bỏ món thừa thêm lần nữa.
  const mat = await tia(),
    quan = (id) => (mat.get(id) === Infinity ? 1 : mat.get(id));
  bo.sort((a, b) => (chuc(b).length > 0) - (chuc(a).length > 0) || quan(b) - quan(a));
  const thay = await bangThay(4);
  // 4. Món của mẫu đầy đủ không có trong mẫu này: người chơi đang có thì thế món nào lợi nhất. Chấm nhanh hai khối rồi chấm đủ ba chỗ khá nhất.
  const hon = {};
  for (const [h] of day.filter((m) => !bo.includes(m[0]) && !them.includes(m[0]))) {
    const loc = [];
    for (const id of bo) {
      if (!hopCho(id, h)) continue;
      const m = doi(bo, id, h);
      loc.push([id, khoi(m, 0, them) + khoi(m, 1, them)]);
      await nghi();
    }
    for (const [id] of loc.sort((a, b) => b[1] - a[1]).slice(0, 3)) {
      const d = +(du(doi(bo, id, h), them) - diem).toFixed(3);
      if (!hon[h] || d > hon[h][1]) hon[h] = [id, d];
      await nghi();
    }
  }
  return {
    k,
    r,
    mon: bo.map((id) => [id, vai(id), chuc(id)]),
    them: them.map((id) => [id, vai(id)]),
    quan: Object.fromEntries(bo.map((id) => [id, mat.get(id) === Infinity ? null : +mat.get(id).toFixed(3)])),
    thay,
    hon,
    doiMon,
    s: +goc.toFixed(4),
    sThem: +diem.toFixed(4),
    sDay: +du(day.filter((m) => !m[4]).map((m) => m[0]), day.filter((m) => m[4]).map((m) => m[0])).toFixed(4),
    tran: dem.tran,
  };
};
const fs = require('node:fs'),
  path = require('node:path');
const goc = path.join(__dirname, '../../..'),
  ke = JSON.parse(fs.readFileSync(process.env.DE || path.join(goc, 'docs/v2-matrix/ke-tiem-0.3.4b.json'), 'utf8')),
  de = [...new Set([...Object.keys(ke.ke).filter((i) => ke.ke[i][0] >= ke.nguong), ...Object.keys(ke.coDinh)])],
  day = JSON.parse(fs.readFileSync(path.join(goc, 'data/build-mauV2.json'), 'utf8')).tran,
  KHO_MOT = { ngu_thu: ['item.duong_thu_quyet', 'item.bach_thu_thong_ngu', 'item.muc_yeu_kinh'] },
  top = {};
for (const f of process.env.DO.split(','))
  for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) {
    const x = JSON.parse(l).r;
    if (!x?.best) continue;
    const o = (top[x.k + x.r] ||= { ...x, wt: [] });
    o.wt.push(...x.wt);
    if (x.s > o.s) Object.assign(o, x, { wt: o.wt });
  }
module.exports = (process.env.O?.split(',') || Object.keys(top)).map((x) => {
  const { k, r, best, wt } = top[x];
  return { name: x, cfg: { kmMauBo: { 0: 'phai:' + k } }, arg: { k, r, best, wt: wt.sort((a, b) => b[1] - a[1]), de, khoMot: KHO_MOT[k] || [], day: day[k][r].mon }, fn };
});
