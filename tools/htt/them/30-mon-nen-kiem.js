// 🛒 Món nên kiếm (bản Huy 6.1.0). Mục trong Tu luyện → Kinh mạch, ngay dưới "✨ Tự xếp tốt nhất". Có công tắc riêng, mặc định bật.
// Chỉ tính khi bấm nút: thử trên BẢN SAO từng mảnh kinh mạch đang bán ở các tiệm đã khám phá (chỉ mục kệ hàng SHOP của Mèo),
// gắn vào kinh mạch đang xếp (vào chỗ trống, hoặc thay 1 mảnh), chấm bằng chính hàm game K.tinhKinhMach và hàm điểm của Tự xếp
// (diem / cs của VIEWS.km, truyền vào qua vá "món nên kiếm: móc vào Kinh mạch"). Không mua, không đổi gì trong game.
// Không dùng build mẫu: sức thật đã gồm huyệt, màu ô, sinh khắc vì đều do hàm game tính.
CFG.mk = Object.assign({ bat: true }, CFG.mk || {});
const MK = { k: '', kq: null, dang: false, loi: '' };
const MK_TOP = 5, MK_UNG = 150;

/* danh sách ứng viên: mảnh kinh mạch đang bán, gắn được ở cảnh giới này, chưa có trong túi / chưa gắn */
const mkUngVien = (ctx, K) => { const nv = ctx.run.nhanVat; const ct = ctx.content; const cg = Number(nv.canhGioi) || 0;
  const co = new Set([...Object.keys(nv.tuiDo || {}).filter((id) => (nv.tuiDo[id] || 0) > 0), ...(nv.kinhMach?.manh || []).map((p) => p.item)]);
  const out = [];
  for (const [id, l] of SHOP.idx || []) { if (co.has(id) || id === nv.natal?.item) continue; const it = ct.items.get(id); if (!it) continue;
    if (!safe(() => K.laManh(it), false)) continue; { const c0 = safe(() => K.canhGioiDungManh(it), undefined); const c1 = c0 !== undefined && c0 !== null ? Number(c0) : it.canh_gioi; if (c1 !== undefined && Number(c1) > cg) continue; }
    if (!(l || []).some((x) => !x.dg)) continue;   /* chỉ ở đấu giá: không chắc mua được */
    out.push(it); }
  return out.sort((a, b) => (b.pham_cap || 0) - (a.pham_cap || 0) || (b.gia || 0) - (a.gia || 0)).slice(0, MK_UNG); };

/* thử 1 món trên bản sao: chỗ trống tốt nhất, hoặc thay 1 mảnh đang gắn. Trả { s, km, thay } tốt nhất, hoặc null */
const mkThu = async (ctx, H, id, han) => { const { K, nv, ct, tinh, diem, tranh } = H; const it = ct.items.get(id);
  const sim = structuredClone(nv); sim.tuiDo[id] = Math.max(1, sim.tuiDo[id] || 0);
  sim.kinhMach.mastery = { ...(sim.kinhMach.mastery || {}) };
  delete sim.kinhMach.mastery[id];   /* game: thiếu id = đã thuần thục → tính sức lâu dài (mới gắn chỉ 50%) */
  const nghich0 = H.moc?.diemNghich || 0; let top = null; let t0 = performance.now();
  const thu = (thay) => { for (const p of safe(() => K.validPlacements(sim, ct, id, [0, 1, 2, 3]), []) || []) { sim.kinhMach.manh.push(p); const km = tinh(sim); sim.kinhMach.manh.pop();
      const m0 = km && km.manh && km.manh[km.manh.length - 1]; if (!(m0 && m0.thong)) continue;
      if (tranh && (km.diemNghich || 0) > nghich0) continue;
      const s = diem(km); if (!top || s > top.s) top = { s, km, thay }; } };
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
  kq.sort((a, b) => b.s - a.s); return { kq: kq.slice(0, MK_TOP), n: ung.length, het: performance.now() > han }; }

/* chỉ số đổi nhiều nhất (dùng cs của Tự xếp) */
const mkDoi = (H, km) => { const A = H.cs(H.moc || {}), B = H.cs(km || {}); const ds = [];
  for (const k of Object.keys(B)) { if (/nghịch/i.test(k)) continue; const d = (B[k] || 0) - (A[k] || 0); if (Math.abs(d) >= 0.05) ds.push([k, d]); }
  ds.sort((x, y) => ((y[1] > 0) - (x[1] > 0)) || (Math.abs(y[1]) / (Math.abs(A[y[0]]) + 1) - Math.abs(x[1]) / (Math.abs(A[x[0]]) + 1)));
  return ds.slice(0, 3).map(([k, d]) => k.toLowerCase() + ' ' + (d > 0 ? '+' : '') + num(d, 1) + (H.DV[k] || '')).join(' · '); };

/* gọi từ VIEWS.km (vá dung.py), sau nút Tự xếp. H = { K, ct, nv, mt, MT, diem, tinh, cs, DV, moc, ban, cheNghich } */
function huyMonNenKiem(a, ctx, H) {
  a.append(fold('km_mua', '🛒 Món nên kiếm', CFG.mk.bat ? 'Mảnh kinh mạch đang bán, mua về thì mạnh thêm bao nhiêu (tính bằng hàm game)' : 'Đang tắt', (b) => {
    const trong = el('div', 'display:grid;gap:4px');
    b.append(batTat('Gợi ý món nên kiếm', () => !!CFG.mk.bat, (v) => { CFG.mk.bat = v; MK.k = ''; MK.kq = null; }, 'Mặc định: Bật. Thử trên bản sao từng mảnh kinh mạch (công pháp, pháp khí…) đang bán ở các tiệm bạn đã khám phá: gắn vào kinh mạch đang xếp (chỗ trống, hoặc thay 1 mảnh), chấm bằng đúng hàm của game như Tự xếp. Không mua, không đổi gì trong game.', () => { trong.replaceChildren(); huyMonNenKiemBody(trong, ctx, H); }), trong);
    huyMonNenKiemBody(trong, ctx, H);
  }));
}
function huyMonNenKiemBody(b, ctx, H) {
  if (!CFG.mk.bat) { b.append(el('div', S.sub, 'Đang tắt. Bật để mod gợi ý mảnh kinh mạch nên mua.')); return; }
  const nv = ctx.run.nhanVat; const mtTen = H.MT[H.mt] || H.mt;
  const khoa = safe(() => seedKey() + '|' + Math.floor(ctx.run.nam) + '|' + H.mt + '|' + JSON.stringify(nv.kinhMach.manh) + '|' + Object.keys(nv.tuiDo || {}).length, '');
  const say = el('div', S.sub); const out = el('div', 'display:grid;gap:5px');
  const ve = (R) => { out.replaceChildren(); if (!R) return;
    if (!R.kq.length) { out.append(el('div', S.txt, R.n ? '✓ Trong ' + R.n + ' mảnh đang bán ở các tiệm đã khám phá, chưa món nào làm kinh mạch mạnh hơn (mục tiêu ' + mtTen + ').' : 'Các tiệm đã khám phá chưa bán mảnh kinh mạch nào gắn được ở cảnh giới này. Đi thêm thành lớn, phường thị rồi xem lại.')); return; }
    const lt = Number(nv.linhThach) || 0; const smMa = !!(ctx.run.tongMon?.slot) && !safe(() => tongLaMa(ctx), false);
    for (const x of R.kq) { const it = ctx.content.items.get(x.id); if (!it) continue;
      const gia = Number(it.gia) || 0; const ghi = [];
      ghi.push('+' + Math.max(1, Math.round(x.pct * 100)) + '% điểm ' + mtTen.toLowerCase() + (mkDoi(H, x.km) ? ' · ' + mkDoi(H, x.km) : ''));
      ghi.push((x.thay ? 'thay ' + itemName(ctx, x.thay) : 'gắn vào chỗ trống') + ' · giá gốc ~' + num(gia) + ' linh thạch' + (gia > lt ? ' (đang có ' + num(lt) + ', chưa đủ)' : ''));
      if ((x.km?.diemNghich || 0) > (H.moc?.diemNghich || 0)) ghi.push('⚠ thêm ' + ((x.km.diemNghich || 0) - (H.moc?.diemNghich || 0)) + ' điểm nghịch (phản phệ khi đánh)');
      if (smMa && safe(() => maSchool(it), null)) ghi.push('⚠ đồ ma đạo: gắn vào thì tới nơi chính đạo (cả sơn môn mình) có thể bị lộ');
      const c = card(it.ten + ' · ' + (PHAM[it.pham_cap ?? 0] || '') + ' phẩm', ghi.join('\n'), gia > lt ? null : 'xanh', null, safe(() => icon(x.id, 28), null));
      const w = whereBuyNode(ctx, x.id, 2); if (w) c.append(w); out.append(c); }
    out.append(el('div', S.sub, 'Số trên tính lúc món đã lĩnh ngộ đủ (mới gắn chỉ ~50% lực). Mua xong bấm ✨ Tự xếp tốt nhất để xếp lại cả bộ, có khi còn mạnh hơn số ở đây.' + (R.het ? ' Tính quá lâu nên dừng sớm, chưa xét hết.' : ''))); };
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
  b.append(nut, say, out);
  if (MK.kq && MK.k === khoa) { say.textContent = 'Kết quả lần tính trước · mục tiêu ' + mtTen + '.'; ve(MK.kq); }
  else b.append(el('div', S.sub, 'Mục tiêu đang chọn: ' + mtTen + '. Chỉ xét mảnh bán ở tiệm đã khám phá (không tính đấu giá), gắn được ở cảnh giới này, chưa có trong túi.'));
}
