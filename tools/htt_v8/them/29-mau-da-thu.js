/* Mẫu đã thử trận: BUILD_MAU.tran[phái][cảnh giới 0..5] = { mon, thang, tran, game }.
   mon: [[id, vai, nhóm chức năng hoặc '', [món thay…]], …], món quan trọng đứng trước. Phần tử thứ năm bằng 1: món thêm khi còn ô trống.
   thang: tỉ lệ thắng % của ba nhân vật thử [hợp hệ, thường, lệch hệ] với đối thủ cùng cảnh giới; tran: số trận đo.
   Dùng cho mục tiêu Chiến đấu khi hướng là một phái. Bế quan, Đột phá và combo vẫn chọn theo điểm từng món như trước. */
const HUY_NHOM_TRAN = { khe: 'Mở Kết khế', an: 'Đặt ấn cho phù', tran: 'Hưởng lợi từ trận pháp', luat: 'Đặt giới ngôn' };
function huyNhomTran(k, nhom) { return k === 'ma_huyet' ? HUY_HUYET_NHOM[nhom]?.[0] || '' : HUY_NHOM_TRAN[nhom] || ''; }
function huyMauTran(p, muc, cg) { return muc === 'chien' && !p.combo && BUILD_MAU.tran?.[p.k]?.[cg] || null; }

/* Món chính luôn nằm trong danh sách để người chơi biết cần tìm gì. Chưa có món chính mà có món thay thì thêm món thay, ghi rõ là dùng tạm. */
function huyMauTranChon(ctx, bang, bo) {
  const ct = ctx.content, nv = ctx.run.nhanVat, K = C('character/kinh_mach');
  const gan = new Set(((bo === boAct(nv) ? nv.kinhMach?.manh : boDs(nv)[bo]?.pieces) || []).map(p => p.item));
  const co = id => gan.has(id) || nv.tuiDo?.[id] > 0;
  const mon = bang.mon.filter(([id]) => ct.items.has(id)), da = new Set(mon.map(([id]) => id)), out = [];
  for (const [id, vai, nhom, thay = [], them] of mon) {
    out.push({ id, vai, nhom, thay, ly: '', tran: true, them: !!them });
    if (co(id)) continue;
    const tam = thay.find(x => !da.has(x) && co(x) && ct.items.has(x) && (K.canhGioiDungManh(ct.items.get(x)) ?? 0) <= nv.canhGioi);
    if (tam) { da.add(tam); out.push({ id: tam, vai, nhom, thay: [], thayCho: id, ly: '', tran: true }); }
  }
  return out;
}
function huyMauTranKhoa(ctx, bang, bo) {
  return huyMauTranChon(ctx, bang, bo).filter(x => x.thayCho).map(x => x.id).join();
}

/* Trọng số khi ô không đủ cho cả bộ: món giữ chức năng của phái nặng nhất, rồi tới nửa đầu danh sách, món thêm nhẹ nhất. null = mẫu thường. */
function huyMauTranNang(ds, gd) {
  const L = ds.filter(x => x.gd === gd);
  if (!L.length || !L[0].tran) return null;
  return new Map(L.map((x, i) => [x.id, x.them ? 0.1 : x.nhom ? 4 : i < L.length / 2 ? 2 : 1]));
}

/* Dưới 60% ở một trong ba nhân vật thử thì không gọi là thắng ổn định. */
const HUY_ON_DINH = 60;
function huyMauTranTxt(bang) {
  const [hop, thuong, lech] = bang.thang, yeu = Math.min(...bang.thang) < HUY_ON_DINH;
  return { yeu, text: 'Bộ này đã thử ' + num(bang.tran) + ' trận với đối thủ cùng cảnh giới bằng hàm trận của game ' + bang.game + ': thắng ' + hop + '% khi hợp hệ và thể chất, ' + thuong + '% khi thể chất thường, ' + lech + '% khi lệch hệ.' +
    (yeu ? ' Chưa thắng ổn định: nên chọn đối thủ yếu hơn hoặc có thêm bùa, đan, đồng hành.' : '') + ' Đây là số mô phỏng với món đã lĩnh ngộ và mọi ô đã thông, không phải lời hứa cho trận của bạn.' };
}
