/* Che ma khí khi đi đường, theo core/world/exposure và core/character/path của game 0.3.4:
   Ma khí = 100 × tỉ lệ ô là món tà (món đang Thông) + 0,5 × ma niệm nếu là tà tu. Liễm tức = tổng an_tuc của món đang Thông.
   Phần Ma khí vượt Liễm tức là phần lộ. Nơi thuộc chính đạo càng đông càng dễ nhận ra; thôn xóm và hoang dã khó hơn. */
function huyMaKhi(ctx, nv = ctx.run.nhanVat, km = null) {
  const P = C('character/path'), result = km || C('character/kinh_mach').tinhKinhMach(nv, ctx.content);
  const ma = P.demonAura(nv, ctx.content, result), an = P.concealment(result);
  return { ma, an, lo: Math.max(0, ma - an), oTa: P.gridPathInfo(result).share };
}
/* Nơi đã biết dễ lộ nhất với một lưới. Chỉ đọc, chạy khi người chơi bấm. */
function huyLoNoi(ctx, nv) {
  const E = C('world/exposure'), thu = { ...ctx, run: { ...ctx.run, nhanVat: nv } }, out = { day: E.detectChance(thu, ctx.run.viTri), nang: null, so: 0 };
  for (const slot of ctx.run.daKhamPha || []) {
    const p = safe(() => E.detectChance(thu, slot), 0) || 0;
    if (p > 0) { out.so++; if (!out.nang || p > out.nang.p) out.nang = { slot, p }; }
  }
  return out;
}
function huyLoTxt(ctx, nv) {
  const k = huyMaKhi(ctx, nv), pt = p => Math.round(p * 100) + '%';
  const dau = 'Ma khí ' + num(k.ma) + ' · Liễm tức ' + num(k.an);
  if (!k.lo) return { du: true, k, text: dau + ' · đã che kín, không nơi nào nhận ra.' };
  const n = huyLoNoi(ctx, nv);
  return { du: false, k, text: dau + ' · còn lộ ' + num(k.lo) + '. Ở đây ' + pt(n.day) + ' bị nhận ra mỗi lần xét' +
    (n.nang ? '; nơi đã biết dễ lộ nhất là ' + (safe(() => placeName(ctx, n.nang.slot), null) || 'một nơi chính đạo') + ' ' + pt(n.nang.p) + ' (' + n.so + ' nơi có thể lộ).' : '; chưa biết nơi nào có thể lộ.') };
}

function huySoO(it) { return (it.hinh || []).join('').replace(/\./g, '').length; }
/* Món có Liễm tức dùng được ở cảnh giới này, đáng ô nhất trước. */
function huyMonLiem(ctx) {
  const K = C('character/kinh_mach'), cg = ctx.run.nhanVat.canhGioi;
  return [...ctx.content.items.values()].filter(i => K.laManh(i) && i.bi_dong?.an_tuc > 0 && (K.canhGioiDungManh(i) ?? 0) <= cg)
    .map(i => ({ id: i.id, an: i.bi_dong.an_tuc, o: huySoO(i), ta: laDoMa(ctx.content, i.id), rieng: !!i.thuoc || (i.tag || []).includes('di_bao') }))
    .sort((a, b) => b.an / b.o - a.an / a.o || b.an - a.an);
}
/* Bộ đi đường lấy từ đồ đang có: đủ món Liễm tức trước, còn chỗ mới thêm món đánh của mẫu, miễn là ước tính vẫn che kín. */
function huyMauDiDuong(ctx, bo) {
  const nv = ctx.run.nhanVat, ct = ctx.content, M = mauCua(ctx, bo);
  if (!M) return null;
  const co = id => nv.tuiDo?.[id] > 0 || nv.kinhMach.manh.some(p => p.item === id);
  const cho = nv.kinhMach.trangThai.filter(x => x === 'thong').length, maNiem = (nv.path || 'chinh') === 'ta' ? Math.max(0, nv.chiSo?.tam_ma || 0) * 0.5 : 0;
  const ds = [], tong = { o: 0, ta: 0, an: 0 };
  const them = (id, vai, o, ta, an) => { ds.push({ id, vai, gd: M.gd }); tong.o += o; tong.ta += ta ? o : 0; tong.an += an; };
  for (const x of huyMonLiem(ctx)) if (co(x.id) && tong.o + x.o <= cho * 0.75) them(x.id, 'liem', x.o, x.ta, x.an);
  for (const x of M.ds) {
    const it = ct.items.get(x.id);
    if (x.gd !== M.gd || !it || !co(x.id) || ds.some(y => y.id === x.id)) continue;
    const o = huySoO(it), ta = laDoMa(ct, x.id);
    if (tong.o + o > cho * 0.9 || 100 * (tong.ta + (ta ? o : 0)) / (tong.o + o) + maNiem > tong.an) continue;
    them(x.id, x.vai, o, ta, 0);
  }
  return { bo: M.bo, k: M.k, gd: M.gd, muc: 'di_duong', ds, nang: new Map(ds.map(x => [x.id, x.vai === 'liem' ? 3 : 1])) };
}
function huyThuLuoi(ctx, plan) {
  const nv = structuredClone(ctx.run.nhanVat);
  for (const p of nv.kinhMach.manh) nv.tuiDo[p.item] = Math.max(1, nv.tuiDo[p.item] || 0);
  nv.kinhMach.manh = plan.map(p => ({ ...p }));
  return nv;
}

const HUY_DI_GIU = { k: '', bang: null, apDung: null };
function huyDiDuongBox(ctx, bo, apDung) {
  const nv = ctx.run.nhanVat, box = el('div', 'display:grid;gap:4px'), lo = huyLoTxt(ctx, nv), M = huyMauDiDuong(ctx, bo);
  box.setAttribute('data-htt-di-duong', '');
  box.append(el('div', S.txt, (lo.du ? '✓ ' : '⚠ ') + 'Lưới đang gắn: ' + lo.text));
  const co = id => nv.tuiDo?.[id] > 0 || nv.kinhMach.manh.some(p => p.item === id);
  const liem = huyMonLiem(ctx), coAn = liem.filter(x => co(x.id)).reduce((t, x) => t + x.an, 0);
  const thieu = liem.filter(x => !co(x.id) && !x.rieng).slice(0, 4);
  box.append(el('div', S.sub, coAn ? 'Đồ đang có cho tối đa ' + num(coAn) + ' Liễm tức.' : 'Chưa có món nào tăng Liễm tức.'));
  if (!lo.du && thieu.length) box.append(el('div', S.sub, 'Nên tìm: ' + thieu.map(x => {
    const n = safe(() => nguonMon(ctx, x.id), null);
    return itemName(ctx, x.id) + ' +' + x.an + ' (' + x.o + ' ô' + (n ? ', ' + nguonTxt(n) : ', ' + huyNguonNgan(ctx, x.id)) + ')';
  }).join('; ') + '.'));
  if (!M?.ds.some(x => x.vai === 'liem')) return box;
  const nam = safe(() => C('character/path').pathShiftYears(nv), null);
  const cach = { lay: huyMauDiDuong, nut: 'Xem bộ đi đường', ten: 'Bộ đi đường', them: (live, plan) => {
    const thu = huyThuLuoi(live, plan), sau = huyLoTxt(live, thu), out = ['Sau khi đổi: ' + sau.text];
    if (sau.k.oTa < 1 / 3) out.push('Món tà còn ' + Math.round(sau.k.oTa * 100) + '% số ô, dưới 1/3. Đeo liền ' + (nam ? num(nam) + ' năm' : 'lâu') + ' thì đạo cơ chuyển sang chính đạo và mất hút máu, chiêu nạp, chiêu đốt. Tới nơi thì đổi lại bộ đánh.');
    return out;
  } };
  const k = JSON.stringify([mauKiep(), nv.canhGioi, M.bo, M.k, mauIdsXep(M)]);
  HUY_DI_GIU.apDung = apDung;
  if (HUY_DI_GIU.bang && HUY_DI_GIU.k === k) HUY_DI_GIU.bang.kiemLai();
  else { HUY_DI_GIU.k = k; HUY_DI_GIU.bang = mauXepPanel(M, nv.canhGioi, (...a) => HUY_DI_GIU.apDung(...a), cach); }
  box.append(el('div', S.sub, 'Nên để bộ đi đường ở một bộ kinh mạch riêng rồi đổi bộ trước khi vào thành.'), HUY_DI_GIU.bang);
  return box;
}
/* Nguồn món: chữ có sẵn trong build mẫu, không có thì tra bảng của game (content/itemSources, dựng lúc rảnh vì mất vài giây). */
function huyNguonNgan(ctx, id) {
  if (BUILD_MAU.src?.[id]) return BUILD_MAU.src[id];
  const S = srcReady(ctx);
  if (!S) { srcWarm(); return 'đang tra nguồn'; }
  const nhan = [...new Set((S.get(id) || []).map(z => SOURCE_LABEL[z.kind] || z.kind))].slice(0, 3);
  return nhan.length ? nhan.join(', ') : 'game không ghi nguồn';
}
