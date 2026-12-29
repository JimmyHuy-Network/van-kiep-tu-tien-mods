/* Mẫu đã thử trận: BUILD_MAU.tran[phái][cảnh giới 0..5] = { mon, thang, tran, game }.
   mon: [[id, vai, nhóm chức năng hoặc '', [món thay…]], …], món quan trọng đứng trước. Phần tử thứ năm bằng 1: món thêm khi còn ô trống.
   thang: tỉ lệ thắng % của ba nhân vật thử [hợp hệ, thường, lệch hệ] với đối thủ cùng cảnh giới; tran: số trận đo.
   Dùng cho mục tiêu Chiến đấu khi hướng là một phái. Bế quan, Đột phá và combo vẫn chọn theo điểm từng món như trước.
   Ô nào có phương án đồ dễ kiếm thì thêm khóa de = { mon, macDinh, ly }. mon như trên, phần tử thứ sáu là món của mẫu đầy đủ
   nên dùng thế chỗ khi người chơi đang có. dai: số đo chuỗi trận dài của cả hai mẫu. Cách đo và luật chọn mặc định: docs/v8-build-de-kiem.md. */
const HUY_NHOM_TRAN = { khe: 'Mở Kết khế', lenh: 'Ra lệnh cho thú', an: 'Đặt ấn cho phù', tran: 'Hưởng lợi từ trận pháp', luat: 'Đặt giới ngôn' };
function huyNhomTran(k, nhom) { return k === 'quy' ? HUY_QUY_NHOM[nhom]?.[0] || ({hien:'Hiến khí huyết để hồi chủ', hop_kich:'Hợp kích', thuc:'Thúc hồn', liem:'Liễm tức'})[nhom] || '' : k === 'ma_huyet' ? HUY_HUYET_NHOM[nhom]?.[0] || '' : HUY_NHOM_TRAN[nhom] || ''; }
/* Luật chiêu lệnh của game: hợp kích gọi mọi con trên sân, kể cả khi món thuộc phái khôi lỗi. Lệnh thúc tăng sát thương cho con cùng loại, một con cũng bấm được,
   nhưng Tự chiến đấu của game chỉ dùng khi có từ hai con. */
const HUY_LENH_TRAN = { hop_kich: 'mọi thú trên sân cùng đánh', thuc: 'tăng sát thương cho thú trên sân, Tự chiến đấu chỉ dùng khi có từ 2 thú' };
function huyLenhTran(k, it) {
  if (k === 'quy') return ({hop_kich:'mọi ngự linh trên sân cùng đánh', thuc:'tăng sát thương hồn trên sân, Tự chiến đấu cần ít nhất 2 hồn', hien:'rút khí huyết một ngự linh trên sân để hồi cho chủ'})[it.chieu?.lenh] || '';
  return k === 'ngu_thu' ? HUY_LENH_TRAN[it.chieu?.lenh] || '' : '';
}

const HUY_MAU_LOAI = { day: 'Mẫu đầy đủ', de: 'Đồ dễ kiếm' };
function huyMauO(p, muc, cg) { return muc === 'chien' && !p.combo && (p.k === 'quy' ? BUILD_MAU.tranQuy?.[cg] : BUILD_MAU.tran?.[p.k]?.[cg]) || null; }
/* Cấu hình cũ chỉ có chuỗi, không ghi phái/cảnh giới nên không thể gán an toàn cho ô nào. */
function huyMauTuyChon() {
  const m = CFG.kmMauLoai;
  return m && typeof m === 'object' && !Array.isArray(m) ? m : {};
}
function huyMauLoai(p, muc, cg) {
  const o = huyMauO(p, muc, cg);
  const v = huyMauTuyChon()[p.k + ':' + cg];
  if (o?.tru) return v === 'day' ? 'day' : 'tru';
  if (!o?.de) return 'day';
  return v === 'day' || v === 'de' ? v : o.de.macDinh ? 'de' : 'day';
}
function huyMauTran(p, muc, cg) {
  const o = huyMauO(p, muc, cg), loai = huyMauLoai(p, muc, cg);
  if (loai === 'tru') return { ...o.tru, loai };
  if (loai === 'de') return { ...o.de, dai: o.dai, loai };
  return o;
}

/* Món chính luôn nằm trong danh sách để người chơi biết cần tìm gì. Chưa có món chính mà có món thay thì thêm món thay, ghi rõ là dùng tạm.
   Mẫu dễ kiếm: đang có món của mẫu đầy đủ hợp chỗ thì dùng món đó trước, khỏi tìm món dễ kiếm ở chỗ ấy nữa. */
function huyMauTranChon(ctx, bang, bo) {
  const ct = ctx.content, nv = ctx.run.nhanVat, K = C('character/kinh_mach');
  const gan = new Set(((bo === boAct(nv) ? nv.kinhMach?.manh : boDs(nv)[bo]?.pieces) || []).map(p => p.item));
  const co = id => gan.has(id) || nv.tuiDo?.[id] > 0;
  /* Tâm pháp mở Kết khế chỉ thay được bằng tâm pháp mở cùng loại. Thay bằng tâm pháp khác thì đồng hành phải rời trận. */
  const khe = id => K.loaiManh(ct.items.get(id)) === 'tam_phap' && ct.items.get(id).ngu_linh?.loai;
  const mon = bang.mon.filter(([id]) => ct.items.has(id)), da = new Set(mon.map(([id]) => id)), out = [];
  for (const [id, vai, nhom, thay = [], them, hon = []] of mon) {
    const tim = ds => ds.find(x => !da.has(x) && co(x) && ct.items.has(x) && (K.canhGioiDungManh(ct.items.get(x)) ?? 0) <= nv.canhGioi && (nhom !== 'khe' || khe(x) === khe(id)));
    const tot = tim(hon);
    if (tot) {
      da.add(tot);
      out.push({ id: tot, vai, nhom, thay: [], honCho: id, ly: '', tran: true });
      if (co(id)) out.push({ id, vai, nhom: '', thay: [], ly: '', tran: true, them: true });
      continue;
    }
    out.push({ id, vai, nhom, thay, ly: '', tran: true, them: !!them });
    if (co(id)) continue;
    const tam = tim(thay);
    if (tam) { da.add(tam); out.push({ id: tam, vai, nhom, thay: [], thayCho: id, ly: '', tran: true }); }
  }
  return out;
}
/* Phần khóa bộ nhớ đệm của mauCua: loại mẫu và món thế chỗ đổi thì phải lập lại danh sách. */
function huyMauTranKhoa(ctx, bang, bo) {
  return (bang.loai || '') + huyMauTranChon(ctx, bang, bo).filter(x => x.thayCho || x.honCho).map(x => x.id + (x.honCho ? '!' : '')).join();
}

/* Trọng số khi ô không đủ cho cả bộ: món giữ chức năng của phái nặng nhất, rồi tới nửa đầu danh sách, món thêm nhẹ nhất. null = mẫu thường. */
function huyMauTranNang(ds, gd) {
  const L = ds.filter(x => x.gd === gd);
  if (!L.length || !L[0].tran) return null;
  return new Map(L.map((x, i) => [x.id, x.them ? 0.1 : x.nhom ? 4 : i < L.length / 2 ? 2 : 1]));
}

/* Chọn loại mẫu cho cảnh giới gần nhất có nhiều phương án. */
function huyMauLoaiChon(M, veLai) {
  const cg = [M.gd, M.gd + 1].find(g => {
    const cell = huyMauO(M, M.muc, g);
    return cell?.de || cell?.tru;
  });
  if (cg === undefined) return null;
  const options = huyMauO(M, M.muc, cg).tru
    ? [['tru', 'Trụ qua chuỗi'], ['day', 'Tăng lệnh và kho hồn']]
    : Object.entries(HUY_MAU_LOAI);
  const box = el('div', 'display:grid;gap:4px');
  box.setAttribute('data-htt-loai-mau', '');
  box.append(el('strong', '', 'Loại mẫu' + (cg === M.gd ? '' : ' cho ' + MAU_GD[cg])), chonNut(options, v => huyMauLoai(M, M.muc, cg) === v, v => { CFG.kmMauLoai = { ...huyMauTuyChon(), [M.k + ':' + cg]: v }; saveCfg(); veLai(); }));
  return box;
}

/* Số đo chuỗi trận dài của ô đang xem: mỗi hàng một nhân vật thử, mỗi cột một mẫu, Ngự thú tách theo số thú đang nuôi. */
function huyMauDaiBox(ctx, M) {
  const { dai } = M.tran, o = huyMauO(M, M.muc, M.gd), loai = huyMauLoai(M, M.muc, M.gd), box = el('div', 'display:grid;gap:4px');
  const cot = Object.keys(HUY_MAU_LOAI).filter(k => dai[k]).flatMap(k => dai[k].map((so, i) => ({ k, so, ten: HUY_MAU_LOAI[k] + (dai.thu ? ', ' + dai.thu[i] + ' thú' : '') })));
  const grid = el('div', 'display:grid;grid-template-columns:minmax(0,1.3fr) repeat(' + cot.length + ',minmax(0,1fr));gap:3px 8px;align-items:end');
  grid.setAttribute('data-htt-so-do', '');
  const o1 = (x, t) => el('span', S.sub + ';text-align:right' + (x.k === loai && dai.de ? ';font-weight:700' : ''), t);
  grid.append(el('span', S.sub, 'Tỉ lệ thắng'), ...cot.map(x => o1(x, x.ten)));
  ['Hợp hệ và thể chất, Hậu kỳ', 'Phàm thể, Sơ kỳ', 'Lệch hệ, Đại viên mãn'].forEach((ten, i) => grid.append(el('span', S.sub, ten), ...cot.map(x => o1(x, x.so[i] + '%'))));
  const kho = dai.kho[loai].map(id => itemName(ctx, id)), yeu = Math.min(...dai[loai].flat()) < HUY_ON_DINH;
  box.append(...(o.de ? [el('div', S.sub, o.de.ly)] : []), grid,
    ...(yeu ? [el('div', S.sub, '⚠ Mẫu này chưa thắng ổn định' + HUY_YEU_KHUYEN)] : []),
    el('div', S.sub, kho.length ? 'Món khó kiếm trong mẫu này (đấu giá, rơi hiếm hoặc sự kiện): ' + kho.join(', ') + '.' : 'Mẫu này không cần món khó kiếm: món nào cũng thường có ở tiệm cố định.'),
    el('div', S.sub, 'Đo ' + num(dai.tran) + ' trận mỗi mẫu bằng hàm trận của game ' + dai.game + ', mỗi chuỗi 30 trận liền với đối thủ cùng cảnh giới, món đã lĩnh ngộ và mọi ô đã thông. ' + (dai.thu ? 'Số thú là số đang nuôi, theo bên được mấy con còn tùy ngự lực. ' : '') + 'Đây là số mô phỏng, không phải lời hứa cho trận của bạn.'));
  return box;
}

/* Dưới 60% ở một trong ba nhân vật thử thì không gọi là thắng ổn định. */
const HUY_ON_DINH = 60, HUY_YEU_KHUYEN = ': nên chọn đối thủ yếu hơn hoặc có thêm bùa, đan, đồng hành.';
function huyMauTranTxt(bang, k) {
  if (k === 'quy' && bang.loai === 'tru') return {yeu:false, text:'Mẫu Trụ qua chuỗi giữ tâm pháp hồn, Nhiếp Hồn Thuật và Bách Quỷ Phiên. Mẫu Tăng lệnh và kho hồn có thêm hợp kích và lựa chọn phiên chứa lớn hơn.'};
  if (k === 'quy' && !Array.isArray(bang.thang)) return {yeu:false, text:'Mẫu Luyện hồn theo dữ liệu game ' + bang.game + '. Kiểm Kết khế, chiêu thu phục và sức chứa oán hồn trong Điều kiện vận hành.'};
  const [hop, thuong, lech] = bang.thang, yeu = Math.min(...bang.thang) < HUY_ON_DINH;
  return { yeu, text: 'Bộ này đã thử ' + num(bang.tran) + ' trận với đối thủ cùng cảnh giới bằng hàm trận của game ' + bang.game + ': thắng ' + hop + '% khi hợp hệ và thể chất, ' + thuong + '% khi thể chất thường, ' + lech + '% khi lệch hệ.' +
    (yeu ? ' Chưa thắng ổn định' + HUY_YEU_KHUYEN : '') +
    (Object.hasOwn(HUY_KHE, k) ? ' Số này đo khi đồng hành Kết khế không ra trận nên chưa tính sức của chúng.' : '') + ' Đây là số mô phỏng với món đã lĩnh ngộ và mọi ô đã thông, không phải lời hứa cho trận của bạn.' };
}
