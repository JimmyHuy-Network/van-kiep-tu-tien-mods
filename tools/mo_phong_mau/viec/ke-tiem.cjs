// Đếm món kinh mạch thật sự lên kệ tiệm cố định: gọi shelfStock của game cho mọi nơi có tiệm, nhiều kiếp (seed), nhiều năm.
// Tiệm ngẫu nhiên, hàng rong, đấu giá không tính. Món bán sẵn trong lựa chọn của tiệm cố định (có quanh năm) ghi riêng ở coDinh.
// Biến môi trường: SEED số kiếp (mặc định 8), NAM số năm mỗi kiếp (mặc định 20). Gom bằng gom-de-kiem.py ke.
const fn = async ({ h, soNam }) => {
  const g = game.readCtx(),
    ct = g.content,
    M = HY.mod('encounter/shop/market'),
    D = HY.mod('encounter/director');
  const ngau = (u) => /hang_rong|dau_gia|du_dan_su/.test(u.id) || !!u.limits?.hoi_chieu_nam || !!u.bien_co || !!u.treo_thuong;
  const tiem = [...ct.encounters.values()].filter((u) => u.kind === 'cua_hang' && !ngau(u)),
    noi = [...g.world.slots.values()].map((x) => x.id),
    o = (u, s) => {
      try {
        return D.matchesPlace(g, u, s);
      } catch {
        return false;
      }
    };
  const cap = [],
    soNoi = {},
    coDinh = {},
    loai = new Set(['cong_phap', 'phap_khi']);
  for (const u of tiem) {
    const ke = (u.ke_hang || []).some((k) => loai.has(k.loai)),
      mua = (u.choices || []).flatMap((c) =>
        (c.effects || [])
          .filter((f) => f.mua)
          .map((f) => ({ id: typeof f.mua === 'string' ? f.mua : f.mua.id, gia: f.mua.gia ?? null, can: c.requires || null })),
      );
    const L = mua.filter((x) => x.id && ct.items.get(x.id) && HY.K.laManh(ct.items.get(x.id)));
    if (!ke && !L.length) continue;
    const S = noi.filter((s) => o(u, s));
    soNoi[u.id] = [u.ten, S.length, u.requires || null];
    if (S.length) for (const x of L) (coDinh[x.id] ||= []).push([u.id, S.length, x.gia, x.can]);
    if (ke) for (const s of S) cap.push([s, u.id]);
  }
  const dem = {};
  for (let y = 0; y < soNam; y++) {
    const run = { ...g.run, seed: 'do-ke-' + h, nam: Math.floor(g.run.nam) + y + 0.01 },
      c = { ...g, run, readCache: new Map() };
    for (const [s, id] of cap)
      for (const x of M.shelfStock(c, id, s) || []) {
        const i = ct.items.get(x.itemId);
        if (!i || !HY.K.laManh(i)) continue;
        const d = (dem[x.itemId] ||= {});
        d[id] = (d[id] || 0) + 1;
      }
    await new Promise((z) => setTimeout(z));
  }
  return { h, soNam, cap: cap.length, noi: noi.length, soNoi, coDinh, dem };
};
module.exports = Array.from({ length: Number(process.env.SEED || 8) }, (_, h) => ({ name: 'ke' + h, arg: { h, soNam: Number(process.env.NAM || 20) }, fn }));
