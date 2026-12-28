// So mẫu đầy đủ với mẫu khác trên chuỗi trận dài: cùng người, cùng lưới, cùng đối thủ theo cùng thứ tự, cùng thế giới, cùng seed.
// Cách đo và luật chọn ghi ở docs/v8-build-de-kiem.md. Mẫu đầy đủ phải trùng mẫu mà mod trong ZIP đưa ra, lệch thì dừng.
// Biến môi trường:
//   O     ô cần đo, ví dụ ma_huyet3,ngu_thu5 (mặc định cả sáu ô)
//   MAU   tệp {ô: {tên mẫu: mon}}; mon như trong data/build-mauV2.json. Bỏ trống thì chỉ đo mẫu đầy đủ.
//   DAY   0 thì không đo lại mẫu đầy đủ (đã có số ở tệp khác, cùng seed nên ghép cặp được)
//   NHOM  te (mặc định, tập kiểm chứng) hoặc do (tập dò)
//   LUOI  số lưới hợp,thường,lệch (mặc định 40,20,20); TU bắt đầu từ lưới thứ mấy (mặc định 0, dùng khi đo thêm)
//   CO    các phép đo: chinh, lien, cu (mặc định cả ba)
const fn = async ({ k, r, ten, tu, den, day, mau, nhom, co }) => {
  const { nguoi, dung, chuoi, thuTu } = DAI,
    foes = OPT.split(k, r)[nhom === 'do' ? 'tr' : 'te'],
    sps = nguoi(k, r, nhom, den).find((x) => x.ten === ten).sp.slice(tu),
    W = nhom === 'do' ? ['do1', 'do2', 'do3', 'do4'] : ['te1', 'te2', 'te3', 'te4'];
  const boMon = (L) => L.slice().sort().join(),
    cua = boMon(OPT.modTemplate([sps[0]], r, k)[0]);
  if (cua !== boMon(day.map((m) => m[0]))) throw Error('mẫu đầy đủ khác mẫu của mod trong ZIP: ' + cua);
  const gom = (c) => {
    const n = c.L.length,
      tb = (f) => +(c.L.reduce((a, x) => a + f(x), 0) / n).toFixed(4);
    return {
      s: c.L.map((x) => x.kq).join(''),
      chet: !!c.L[n - 1].chet,
      nam: +c.nam.toFixed(2),
      nghi: c.lanNghi,
      hiep: tb((x) => x.hiep),
      mau: tb((x) => x.mau),
      vuot: tb((x) => x.vuot),
      mk: tb((x) => x.matKiem),
      hn: tb((x) => +(x.hnTieu > 0)),
      dot: tb((x) => +(x.dot > 0)),
      ra: tb((x) => x.thuRa),
      thuRa: c.L.map((x) => x.thuRa),
      con: tb((x) => x.thuCon),
      lenh: tb((x) => +(x.soLenh > 0)),
      ma: Math.round(c.ma),
    };
  };
  const ra = [];
  for (const sp of sps)
    for (const thu of sp.kind ? [1, 5] : [0]) {
      const o = { luoi: sp.gridSeed, thu, doi: [], doiLien: [], theGioi: W, mau: {} };
      for (const j of [0, 1]) o.doi.push(thuTu(foes, 30, 'd' + sp.gridSeed + '-' + j).map((f) => foes.indexOf(f)));
      for (const j of [0, 1]) o.doiLien.push(thuTu(foes, 20, 'l' + sp.gridSeed + '-' + j).map((f) => foes.indexOf(f)));
      for (const [t, mon] of Object.entries(mau)) {
        const d = dung(mon, sp, 12, thu),
          x = (o.mau[t] = { xep: d.n, thieu: d.thieu, theo: d.theo });
        if (co.includes('chinh')) x.chinh = o.doi.map((L, j) => gom(chuoi(d.nv, L.map((i) => foes[i]), 'd' + sp.gridSeed + '-' + j, W, true)));
        if (co.includes('lien')) x.lien = o.doiLien.map((L, j) => gom(chuoi(d.nv, L.map((i) => foes[i]), 'l' + sp.gridSeed + '-' + j, W, false)));
        if (co.includes('cu') && thu !== 5) x.cu = OPT.chain(d.nv, foes, 'dote1', [W[0]]).L.map((y) => +y.win).join('');
        await new Promise((z) => setTimeout(z));
      }
      ra.push(o);
    }
  const nhomCua = (mon) => Object.keys(DAI.CHUC[k]).filter((n) => mon.some((m) => DAI.chucNang(k, m[0]).includes(n)));
  return { k, r, ten, foes, tenDich: Object.fromEntries(foes.map((f) => [f, HY.ct.enemies.get(f)?.ten])), nhom: Object.fromEntries(Object.entries(mau).map(([t, mon]) => [t, nhomCua(mon)])), ra };
};
const fs = require('node:fs'),
  path = require('node:path');
const day = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../data/build-mauV2.json'), 'utf8')).tran,
  khac = process.env.MAU ? JSON.parse(fs.readFileSync(process.env.MAU, 'utf8')) : {},
  o = (process.env.O || 'ma_huyet3,ma_huyet4,ma_huyet5,ngu_thu3,ngu_thu4,ngu_thu5').split(','),
  luoi = (process.env.LUOI || '40,20,20').split(',').map(Number),
  tu0 = Number(process.env.TU || 0),
  nhom = process.env.NHOM || 'te',
  co = (process.env.CO || 'chinh,lien,cu').split(','),
  MOI = 4;
module.exports = o.flatMap((x) => {
  const k = x.slice(0, -1),
    r = Number(x.slice(-1)),
    mau = { ...(process.env.DAY === '0' ? {} : { day: day[k][r].mon }), ...khac[x] };
  return ['hợp', 'thường', 'lệch'].flatMap((ten, i) =>
    Array.from({ length: Math.ceil((luoi[i] - tu0) / MOI) }, (_, j) => ({
      name: [x, ten, tu0 + j * MOI, nhom].join('-'),
      character: { realm: r },
      cfg: { kmMauKiep: null, kmBoRieng: true, kmMauLoai: { [k + ':' + r]: 'day' }, kmMauBo: { 0: 'phai:' + k } },
      arg: { k, r, ten, tu: tu0 + j * MOI, den: Math.min(luoi[i], tu0 + (j + 1) * MOI), day: day[k][r].mon, mau, nhom, co },
      fn,
    })),
  );
});
