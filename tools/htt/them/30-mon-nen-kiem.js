// 🛒 Món nên kiếm (bản Huy 6.1.0). Mục trong Tu luyện → Kinh mạch, ngay dưới "✨ Tự xếp tốt nhất". Có công tắc riêng, mặc định bật.
// Chỉ tính khi bấm nút: thử trên BẢN SAO từng mảnh kinh mạch đang bán ở các tiệm đã khám phá (chỉ mục kệ hàng SHOP của Mèo),
// gắn vào kinh mạch đang xếp (vào chỗ trống, hoặc thay 1 mảnh), chấm bằng chính hàm game K.tinhKinhMach và hàm điểm của Tự xếp
// (diem / cs của VIEWS.km, truyền vào qua vá "món nên kiếm: móc vào Kinh mạch"). Không mua, không đổi gì trong game.
// Không dùng build mẫu: sức thật đã gồm huyệt, màu ô, sinh khắc vì đều do hàm game tính.
CFG.mk = Object.assign({ bat: true, nhieu: 3 }, CFG.mk || {});   /* nhieu: thử tổ hợp tối đa mấy món cùng lúc (1 = chỉ từng món) */
const MK = { k: '', kq: null, dang: false, loi: '' };
const MK_TOP = 5, MK_UNG = 150, MK_POOL = 8;

/* danh sách ứng viên: mảnh kinh mạch đang bán, gắn được ở cảnh giới này, chưa có trong túi / chưa gắn */
const mkUngVien = (ctx, K) => { const nv = ctx.run.nhanVat; const ct = ctx.content; const cg = Number(nv.canhGioi) || 0;
  const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => (nv.tuiDo[id] || 0) > 0), ...(nv.kinhMach?.manh || []).map((p) => p.item)]);
  const out = [];
  for (const [id, l] of SHOP.idx || []) { if (co.has(id) || id === nv.natal?.item) continue; const it = ct.items.get(id); if (!it) continue;
    if (!safe(() => K.laManh(it), false)) continue; { const c0 = safe(() => K.canhGioiDungManh(it), undefined); const c1 = c0 !== undefined && c0 !== null ? Number(c0) : it.canh_gioi; if (c1 !== undefined && Number(c1) > cg) continue; }
    if (!(l || []).some((x) => !x.dg)) continue;   /* chỉ ở đấu giá: không chắc mua được */
    out.push(it); }
  return out.sort((a, b) => (b.pham_cap || 0) - (a.pham_cap || 0) || (b.gia || 0) - (a.gia || 0)).slice(0, MK_UNG); };

/* thử 1 món trên bản sao: chỗ trống tốt nhất, hoặc thay 1 mảnh đang gắn. Trả { s, km, thay, manh } tốt nhất, hoặc null.
   nv0: nhân vật gốc để thử (mặc định nhân vật thật; tổ hợp nhiều món truyền bản sao đã gắn các món trước) */
const mkThu = async (ctx, H, id, han, nv0) => { const { K, ct, tinh, diem, tranh } = H; const nv = nv0 || H.nv;
  const sim = structuredClone(nv); sim.tuiDo[id] = Math.max(1, sim.tuiDo[id] || 0);
  sim.kinhMach.mastery = {};   /* game: thiếu id = đã thuần thục → tính sức lâu dài cho mọi mảnh (món mới gắn chỉ 50%) */
  const nghich0 = H.moc?.diemNghich || 0; let top = null; let t0 = performance.now();
  const thu = (thay) => { for (const p of safe(() => K.validPlacements(sim, ct, id, [0, 1, 2, 3]), []) || []) { sim.kinhMach.manh.push(p); const km = tinh(sim); sim.kinhMach.manh.pop();
      const m0 = km && km.manh && km.manh[km.manh.length - 1]; if (!(m0 && m0.thong)) continue;
      if (tranh && (km.diemNghich || 0) > nghich0) continue;
      const s = diem(km); if (!top || s > top.s) top = { s, km, thay, manh: [...sim.kinhMach.manh.map((x) => ({ ...x })), { ...p }] }; } };
  thu(null);
  const goc = sim.kinhMach.manh.slice();
  for (let k = 0; k < goc.length; k++) { if (performance.now() > han) break;
    sim.kinhMach.manh = goc.filter((_, j) => j !== k); thu(goc[k].item);
    if (performance.now() - t0 > 30) { await tick(); t0 = performance.now(); } }
  sim.kinhMach.manh = goc; return top; };

async function mkTinh(ctx, H, bao) {
  const ung = mkUngVien(ctx, H.K); const d0 = H.diem(H.moc); const han = performance.now() + 20000; const kq = [];
  for (let i = 0; i < ung.length; i++) { if (performance.now() > han) break; bao((i + 1) + '/' + ung.length + ' · ' + ung[i].ten); await tick();
    const top = await safe(() => mkThu(ctx, H, ung[i].id, han), Promise.resolve(null)); if (!top || !(top.s > d0 + 1e-6)) continue;
    kq.push({ id: ung[i].id, s: top.s, km: top.km, thay: top.thay, pct: (top.s - d0) / (Math.abs(d0) || 1) }); }
  kq.sort((a, b) => b.s - a.s);
  const bo = (Number(CFG.mk.nhieu) || 1) >= 2 && kq.length >= 2 ? await mkBo(ctx, H, kq.slice(0, MK_POOL), Math.min(3, Number(CFG.mk.nhieu) || 1), d0, han, bao) : null;
  return { kq: kq.slice(0, MK_TOP), bo, n: ung.length, het: performance.now() > han }; }

/* tổ hợp nhiều món: tham lam trên các món đơn tốt nhất. Mỗi bước gắn thêm món làm điểm tăng nhiều nhất trên bản sao đã gắn các món trước
   (vào chỗ trống hoặc thay 1 mảnh cũ, không thay món vừa chọn). Món đơn tốt nhưng chung chỗ với món khác sẽ tự bị loại vì không còn tăng. */
async function mkBo(ctx, H, pool, toiDa, d0, han, bao) {
  let cur = structuredClone(H.nv); cur.kinhMach.mastery = {}; let sc = d0; const chon = []; let km = null;
  for (let buoc = 0; buoc < toiDa; buoc++) { let tot = null;
    for (const x of pool) { if (performance.now() > han) break; if (chon.some((c) => c.id === x.id)) continue; bao('tổ hợp ' + (buoc + 1) + '/' + toiDa + ' · ' + itemName(ctx, x.id)); await tick();
      const top = await safe(() => mkThu(ctx, H, x.id, han, cur), Promise.resolve(null));
      if (!top || !(top.s > sc + 1e-6) || (top.thay && chon.some((c) => c.id === top.thay))) continue;
      if (!tot || top.s > tot.s) tot = { ...top, id: x.id }; }
    if (!tot) break;
    cur.tuiDo[tot.id] = Math.max(1, cur.tuiDo[tot.id] || 0); cur.kinhMach.manh = tot.manh;
    chon.push({ id: tot.id, thay: tot.thay }); sc = tot.s; km = tot.km; }
  if (chon.length < 2) return null;
  return { ids: chon.map((c) => c.id), thay: chon.map((c) => c.thay).filter(Boolean), s: sc, km, pct: (sc - d0) / (Math.abs(d0) || 1) }; }

/* chỉ số đổi nhiều nhất (dùng cs của Tự xếp) */
const mkDoi = (H, km) => { const A = H.cs(H.moc || {}), B = H.cs(km || {}); const ds = [];
  for (const k of Object.keys(B)) { if (/nghịch/i.test(k)) continue; const d = (B[k] || 0) - (A[k] || 0); if (Math.abs(d) >= 0.05) ds.push([k, d]); }
  ds.sort((x, y) => ((y[1] > 0) - (x[1] > 0)) || (Math.abs(y[1]) / (Math.abs(A[y[0]]) + 1) - Math.abs(x[1]) / (Math.abs(A[x[0]]) + 1)));
  return ds.slice(0, 3).map(([k, d]) => k.toLowerCase() + ' ' + (d > 0 ? '+' : '') + num(d, 1) + (H.DV[k] || '')).join(' · '); };

/* gọi từ VIEWS.km (vá dung.py), sau nút Tự xếp. H = { K, ct, nv, mt, MT, diem, tinh, cs, DV, moc, ban, cheNghich } */
function huyMonNenKiem(a, ctx, H0) {
  /* so cho công bằng về lâu dài: cả mảnh đang gắn lẫn món mới đều tính lúc đã thuần thục (game: mastery thiếu id = đủ).
     Không thì món mới (100%) được lợi so với món đang gắn còn dở (vd 60%), gợi ý thay nhầm. */
  const nvDu = structuredClone(H0.nv); nvDu.kinhMach.mastery = {}; const mocDu = H0.tinh(nvDu) || H0.moc;
  const H = { ...H0, nv: nvDu, moc: mocDu };
  a.append(fold('km_mua', '🛒 Món nên kiếm', CFG.mk.bat ? 'Mảnh kinh mạch đang bán, mua về thì mạnh thêm bao nhiêu (tính bằng hàm game)' : 'Đang tắt', (b) => {
    const trong = el('div', 'display:grid;gap:4px');
    b.append(batTat('Gợi ý món nên kiếm', () => !!CFG.mk.bat, (v) => { CFG.mk.bat = v; MK.k = ''; MK.kq = null; }, 'Mặc định: Bật. Thử trên bản sao từng mảnh kinh mạch (công pháp, pháp khí…) đang bán ở các tiệm bạn đã khám phá: gắn vào kinh mạch đang xếp (chỗ trống, hoặc thay 1 mảnh), chấm bằng đúng hàm của game như Tự xếp. Không mua, không đổi gì trong game.', () => { trong.replaceChildren(); huyMonNenKiemBody(trong, ctx, H); }), trong);
    huyMonNenKiemBody(trong, ctx, H);
  }));
}
function huyMonNenKiemBody(b, ctx, H) {
  if (!CFG.mk.bat) { b.append(el('div', S.sub, 'Đang tắt. Bật để mod gợi ý mảnh kinh mạch nên mua.')); return; }
  const nv = ctx.run.nhanVat; const mtTen = H.MT[H.mt] || H.mt;
  const khoa = safe(() => seedKey() + '|' + Math.floor(ctx.run.nam) + '|' + H.mt + '|' + CFG.mk.nhieu + '|' + JSON.stringify(nv.kinhMach.manh) + '|' + Object.keys(nv.tuiDo || {}).length, '');
  const say = el('div', S.sub); const out = el('div', 'display:grid;gap:5px');
  const ve = (R) => { out.replaceChildren(); if (!R) return;
    if (!R.kq.length) { out.append(el('div', S.txt, R.n ? '✓ Trong ' + R.n + ' mảnh đang bán ở các tiệm đã khám phá, chưa món nào làm kinh mạch mạnh hơn (mục tiêu ' + mtTen + ').' : 'Các tiệm đã khám phá chưa bán mảnh kinh mạch nào gắn được ở cảnh giới này. Đi thêm thành lớn, phường thị rồi xem lại.')); return; }
    const lt = Number(nv.linhThach) || 0; const smMa = !!(ctx.run.tongMon?.slot) && !safe(() => tongLaMa(ctx), false);
    if (R.bo) { const B = R.bo; const tong = B.ids.reduce((x, id) => x + (Number(ctx.content.items.get(id)?.gia) || 0), 0); const dau = R.kq[0];
      const ghi = ['+' + Math.max(1, Math.round(B.pct * 100)) + '% điểm ' + mtTen.toLowerCase() + (dau ? ' (món tốt nhất một mình: +' + Math.max(1, Math.round(dau.pct * 100)) + '%)' : '') + (mkDoi(H, B.km) ? ' · ' + mkDoi(H, B.km) : ''),
        (B.thay.length ? 'thay ' + B.thay.map((id) => itemName(ctx, id)).join(', ') + ' · ' : '') + 'tổng giá gốc ~' + num(tong) + ' linh thạch' + (tong > lt ? ' (đang có ' + num(lt) + ', chưa đủ)' : '')];
      if ((B.km?.diemNghich || 0) > (H.moc?.diemNghich || 0)) ghi.push('⚠ thêm ' + ((B.km.diemNghich || 0) - (H.moc?.diemNghich || 0)) + ' điểm nghịch (phản phệ khi đánh)');
      if (smMa && B.ids.some((id) => safe(() => maSchool(ctx.content.items.get(id)), null))) ghi.push('⚠ có đồ ma đạo: gắn vào thì tới nơi chính đạo (cả sơn môn mình) có thể bị lộ');
      const c = card('🧩 Mua cả ' + B.ids.length + ' món: ' + B.ids.map((id) => itemName(ctx, id)).join(' + '), ghi.join('\n'), tong > lt ? null : 'xanh');
      for (const id of B.ids) { const w = whereBuyNode(ctx, id, 1); if (w) c.append(w); } out.append(c, el('div', S.sub + ';font-weight:700;margin-top:2px', 'Từng món riêng:')); }
    for (const x of R.kq) { const it = ctx.content.items.get(x.id); if (!it) continue;
      const gia = Number(it.gia) || 0; const ghi = [];
      ghi.push('+' + Math.max(1, Math.round(x.pct * 100)) + '% điểm ' + mtTen.toLowerCase() + (mkDoi(H, x.km) ? ' · ' + mkDoi(H, x.km) : ''));
      ghi.push((x.thay ? 'thay ' + itemName(ctx, x.thay) : 'gắn vào chỗ trống') + ' · giá gốc ~' + num(gia) + ' linh thạch' + (gia > lt ? ' (đang có ' + num(lt) + ', chưa đủ)' : ''));
      if ((x.km?.diemNghich || 0) > (H.moc?.diemNghich || 0)) ghi.push('⚠ thêm ' + ((x.km.diemNghich || 0) - (H.moc?.diemNghich || 0)) + ' điểm nghịch (phản phệ khi đánh)');
      if (smMa && safe(() => maSchool(it), null)) ghi.push('⚠ đồ ma đạo: gắn vào thì tới nơi chính đạo (cả sơn môn mình) có thể bị lộ');
      const c = card(it.ten + ' · ' + (PHAM[it.pham_cap ?? 0] || '') + ' phẩm', ghi.join('\n'), gia > lt ? null : 'xanh', null, safe(() => icon(x.id, 28), null));
      const w = whereBuyNode(ctx, x.id, 2); if (w) c.append(w); out.append(c); }
    out.append(el('div', S.sub, 'Số trên so lúc mọi mảnh (cũ lẫn mới) đã thuần thục: món mới gắn chỉ ~50% lực, lên đủ sau vài năm nằm trên kinh mạch. Mua xong bấm ✨ Tự xếp tốt nhất để xếp lại cả bộ, có khi còn mạnh hơn số ở đây.' + (R.het ? ' Tính quá lâu nên dừng sớm, chưa xét hết.' : ''))); };
  const nut = btn('🔍 Tìm món nên kiếm', async () => {
    if (MK.dang) return; if (H.ban) { say.textContent = H.ban + ': chờ rảnh rồi tính.'; return; }
    MK.dang = true; nut.disabled = true; act('món nên kiếm ' + H.mt);
    try {
      if (!SHOP.idx || SHOP.key !== seedKey() + '|' + Math.floor(ctx.run.nam)) { say.textContent = '⏳ Đang dò kệ các tiệm đã khám phá…'; await new Promise((r) => { buildShopIndex(ctx, r); setTimeout(r, 15000); }); }
      if (!SHOP.idx) { say.textContent = 'Chưa dò được kệ hàng, thử lại sau.'; return; }
      const R = await mkTinh(ctx, H, (t) => { say.textContent = 'Đang thử ' + t + ' (không đổi gì trong game)'; });
      MK.k = khoa; MK.kq = R; say.textContent = 'Đã thử ' + R.n + ' mảnh đang bán · mục tiêu ' + mtTen + ' (đổi ở ⚙ Tùy chọn của Tự xếp).'; ve(R);
    } catch (e) { note(e); say.textContent = 'Không tính được: ' + (e.message || e); }
    finally { MK.dang = false; nut.disabled = false; } }, 'nut-phu');
  nut.style.cssText += ';display:block;width:100%;min-height:40px';
  b.append(hang('Thử nhiều món', 'Từng món: mỗi món thử riêng. 2 / 3 món: thêm một gợi ý mua cùng lúc 2–3 món (lấy trong ' + MK_POOL + ' món đơn tốt nhất, gắn dần từng món trên bản sao, món nào chung chỗ với món đã chọn mà không còn tăng thì bỏ). Mặc định: 3 món.', chonNut([[1, 'Từng món'], [2, '2 món'], [3, '3 món']], (v) => (Number(CFG.mk.nhieu) || 1) === v, (v) => { CFG.mk.nhieu = v; saveCfg(); MK.k = ''; MK.kq = null; b.replaceChildren(); huyMonNenKiemBody(b, ctx, H); })), nut, say, out);
  if (MK.kq && MK.k === khoa) { say.textContent = 'Kết quả lần tính trước · mục tiêu ' + mtTen + '.'; ve(MK.kq); }
  else b.append(el('div', S.sub, 'Mục tiêu đang chọn: ' + mtTen + '. Chỉ xét mảnh bán ở tiệm đã khám phá (không tính đấu giá), gắn được ở cảnh giới này, chưa có trong túi.'));
}
