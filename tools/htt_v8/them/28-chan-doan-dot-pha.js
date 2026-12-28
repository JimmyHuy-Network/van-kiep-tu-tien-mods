/* ===== Chẩn đoán Đột phá: đủ điều kiện chưa, đang thiếu gì, nên chuẩn bị gì trước =====
   Chỉ đọc: mọi phép tính chạy trên bản chép của lượt chơi (ctxNow), không đổi save và không mở màn Đột phá thay người chơi.
   Trọng tài là game: chuanBiDotPha().chan và canDo('ev.dot_pha'). Bảng dưới tách từng điều kiện để thấy hết một lượt, vì game chỉ báo lý do đầu tiên.
   Không đưa tỉ lệ và không đoán thành hay bại: game tính lại mọi thứ sau khi năm xung kích trôi qua, rồi mới tung kết quả. */

/* Kẹt bình cảnh theo đúng game: tu vi đã đầy ở bậc có ải mà chưa phá. nv.binhCanh là phần ĐÃ tích được, không phải dấu hiệu đang kẹt. */
function huyBinhCanh(nv) {
  const ket = fn('character/character', 'atBottleneck'), can = fn('character/character', 'binhCanhThreshold');
  return { ket: ket ? yen(() => !!ket(nv), null) : null, co: Number(nv.binhCanh) || 0, can: can ? Number(yen(() => can(nv), 0)) || 0 : 0 };
}
const huyKetBinh = (nv) => huyBinhCanh(nv).ket === true;
const huyTichBinh = (nv) => { const b = huyBinhCanh(nv); return b.can > 0 ? 'đã tích ' + num(Math.floor(b.co)) + '/' + num(Math.ceil(b.can)) : ''; };
/* Chướng đang mang: mã của game, '' (không mang) hoặc null (không đọc được). */
const huyChuong = (ctx) => { const hoi = fn('character/character', 'activeObstacle'); return hoi ? yen(() => hoi(ctx.run.nhanVat) || '', null) : null; };
/* Ở ải lớn game đặt cho nhân vật một chướng. Phá được chướng thì qua ải ngay và được chọn một ngộ.
   Qua ải bằng đan, bế quan hay cơ duyên thì chướng tan mà không có ngộ, lên cảnh giới mới khi còn chướng cũng vậy.
   Điều phải chọn nằm ở đầu câu, vì thẻ Việc nên làm chỉ hiện hai dòng. cho: phần Mục tiêu nằm phía nào. */
function huyCauChuong(ctx, cho) {
  const id = huyChuong(ctx); if (!id) return '';
  const ten = yen(() => ctx.content.obstacles.get('chuong.' + id).ten, '') || 'chướng';
  return 'Đang mang ' + ten + ': tự phá thì được chọn một ngộ, qua ải bằng đan thì mất lượt ngộ đó. Phá được là qua ải ngay, ngộ giữ tới hết kiếp, cách phá ở phần Mục tiêu ' + cho + '. Qua ải bằng bế quan hay cơ duyên, hoặc lên cảnh giới mới trước, cũng mất lượt';
}
/* Câu của thẻ Việc nên làm khi đang kẹt bình cảnh. gan: cơ duyên phá bình cảnh ở gần, nếu có. */
function huyCauKetBinh(ctx, gan) {
  const chuong = huyCauChuong(ctx, 'bên dưới'), tich = huyTichBinh(ctx.run.nhanVat);
  const cach = chuong ? '' : gan ? 'Hoặc dùng đan phá bình cảnh' : 'Tu vi đã đầy nhưng chưa phá bình cảnh. Dùng đan phá bình cảnh của cảnh giới này, hoặc gặp cơ duyên. Bế quan tiếp cũng tích được nhưng chậm';
  return [chuong, gan, cach, tich && 'Bình cảnh ' + tich].filter(Boolean).join('. ') + '.';
}

/* Xúc xắc giả: chỉ hỏi "có biến cố nào hợp chỗ này không". Dãy ngẫu nhiên thật của kiếp không bị đọc. */
const HUY_DP_XUC_XAC = { state: 0, next: () => 0.5, int: (a) => a, range: (a) => a, chance: () => false, pick: (ds) => ds[0],
  weighted: (ds, nang) => ds.find((x) => !nang || nang(x) > 0), shuffle: (ds) => [...ds] };

/* Yếu tố game đưa vào bảng tính, đặt lại tên cho dễ hiểu. Mã lạ (game mới, mod khác) thì dùng nguyên tên của game. */
const HUY_DP_TEN = {
  linh_can: 'Linh căn', dao_tam: 'Đạo tâm', tam_ma: 'Tâm ma', dao_tam_chan_linh: 'Đạo tâm chân linh', cong_phap: 'Món trên kinh mạch',
  vuot_tran: 'Ma niệm vượt trần khống ma', thuong_the: 'Thương thế', phan_phe: 'Điểm nghịch trên kinh mạch', hoa_doc: 'Hỏa độc', do_kho: 'Độ khó của kiếp',
  that_bai: 'Đạo cơ chấn tổn từ lần hỏng trước', can_co: 'Di chứng tẩu hỏa (không chữa được)',
};
/* Dòng cộng trừ của game không phải yếu tố để chuẩn bị: gốc, chạm trần, chạm đáy, và hộ pháp (xét lại sau khi bấm). */
const HUY_DP_BO = new Set(['goc', 'cap', 'floor', 'blocked', 'ho_phap']);
const huyDpNang = (gt) => (Math.abs(gt) >= 0.1 ? 3 : Math.abs(gt) >= 0.04 ? 2 : 1);
const huyDpChuNang = (n) => ['', 'ít', 'vừa', 'nhiều'][n] || '';
const huyDpCau = (s) => { s = String(s || '').trim(); return s && !/[.!?…]$/.test(s) ? s + '.' : s; };

/* Bậc thương thế còn lại sau `nam` năm. Lúc xung kích thời gian vẫn trôi nên vết thương vẫn lành dần. */
function huyDpThuongSau(nv, nam) {
  const lanh = fn('kernel/time', 'namLanhHet'); if (!lanh) return null;
  return yen(() => {
    const con = lanh(nv) - nam; if (con <= 1e-9) return 0;
    for (let b = 1; b < nv.thuongThe; b++) if (con <= lanh({ thuongThe: b }) + 1e-9) return b;
    return nv.thuongThe;
  }, null);
}

/* Người hộ pháp theo hàm của game: người, false (không có ai) hoặc null (không đọc được). */
const huyDpHoPhap = (ctx) => { const tim = fn('character/npc', 'hoPhap'); return tim ? yen(() => tim(ctx) || false, null) : null; };
/* Người đó có hết thọ trước năm `sau` không. Game chỉ xét tuổi thọ của mọi người ở các năm chia hết cho nhịp. */
function huyDpHetTuoi(n, sau) {
  const tho = fn('character/npc_items', 'npcLifespan'), nhip = Number(C('balance/encounter').BEAT_YEARS) || 0, moc = nhip > 0 ? Math.floor(sau / nhip + 1e-9) * nhip : sau;
  return !!tho && yen(() => moc > (n.namCapNhat ?? -Infinity) + 1e-9 && moc - n.namSinh >= tho(n), false);
}
/* Lượt chơi ở lúc game xét kết quả, nếu từ giờ tới đó không ai đổi kế hoạch: thêm `nam` năm, vết thương đã lành bớt,
   người đi cùng quá hạn thì từ biệt, người hộ pháp hết thọ thì không tính.
   Game chỉ cho từ biệt ở mỗi nhịp năm, nên cửa ngắn chưa qua nhịp nào thì người quá hạn vẫn còn.
   Lời mời trưởng lão hộ pháp bị game xóa ngay khi người đó tới, trước lúc tung kết quả, nên cũng không tính (đo trên 0.3.4b). */
function huyDpLucXet(ctx, nam, thuong) {
  const run = ctx.run, nv = run.nhanVat, sau = run.nam + nam, nhip = Number(C('balance/encounter').BEAT_YEARS) || 0;
  const quaNhip = !(nhip > 0 && Number.isFinite(run.nhipCuoi)) || sau - run.nhipCuoi >= nhip - 1e-6;
  const admin = run.admin && Object.fromEntries(Object.entries(run.admin).map(([k, a]) => [k, a && a.guardInvite ? { ...a, guardInvite: undefined } : a]));
  const ra = { ...ctx, run: { ...run, admin, nam: sau, nhanVat: { ...nv, tuoi: nv.tuoi + nam, thuongThe: thuong ?? nv.thuongThe }, companions: (run.companions || []).filter((c) => !quaNhip || c.den >= sau) } };
  for (let i = 0; i < 5; i++) { const ai = huyDpHoPhap(ra); if (!ai || !huyDpHetTuoi(ai, sau)) break; ra.run.npc = Object.fromEntries(Object.entries(ra.run.npc).filter(([, n]) => n !== ai)); }
  return ra;
}
/* Hook thời gian của game (index-Co9x-opf.js) chạy một lần trước các nhịp năm.
   Xung kích không phải tu luyện nên không cộng phần giảm nhờ hàn khí. */
function huyDpHoaDoc(nv, nam) {
  if (!Number.isFinite(nv.fireToxin) || nv.fireToxin < 0 || !nam) return null;
  const { FIRE_TOXIN_DECAY: giam, FIRE_TOXIN_DECAY_REALM: ds } = C('balance/fire');
  const he = Array.isArray(ds) && ds[Math.min(nv.canhGioi, ds.length - 1)];
  if (!Number.isFinite(giam) || giam < 0 || !Number.isFinite(he) || he <= 0) return null;
  return Math.max(0, Math.round((nv.fireToxin - giam / he * nam) * 100) / 100);
}
/* Phần cản lấn hết phần giúp: con số của game chạm đáy, đã tính thắng trận tâm ma. Chỉ hỏi "có chạm đáy không", không đưa con số ra ngoài. */
function huyDpChamDay(sau, roi) {
  const P = C('progress/dot_pha'), nv = sau.run.nhanVat, thang = !!roi.tamMa; if (!P.tiLeDotPha || !P.tuDotPha) return null;
  const c = thang ? { ...sau, run: { ...sau.run, nhanVat: { ...nv, chiSo: { ...nv.chiSo, tam_ma: Math.floor(nv.chiSo.tam_ma / 2) } } } } : sau;
  const day = (dan) => P.tiLeDotPha(c, { dan, thieuDot: 0 }, thang) <= 0;
  return yen(() => ({ khongDan: day([]), dungDan: day(P.tuDotPha(c, roi).dan) }), null);
}

/* Điều kiện bắt buộc, theo đúng thứ tự game xét. ok: true | false | null (không đọc được). */
function huyDpBatBuoc(ctx, dp, cho) {
  const run = ctx.run, nv = run.nhanVat, R = C('kernel/realms'), ds = [];
  const them = (ma, ten, ok, ly) => ds.push({ ma, ten, ok, ly: huyDpCau(ly) });
  const mu = 'Không đọc được điều này từ bản game đang chạy';
  const xem = !!run.active && run.active.id === 'ev.dot_pha' && !run.tran;
  const ban = run.tran ? 'Đang trong trận đánh' : run.active && !xem ? 'Đang dở một sự kiện' : run.realmTrip ? 'Đang ở trong bí cảnh' : '';
  them('ranh', 'Rảnh tay', !ban, ban || (xem ? 'Đang mở màn Xung kích của game' : 'Không dở sự kiện, trận đánh hay bí cảnh'));

  const can = yen(() => R.tuViCan(nv.canhGioi, nv.tieuCanhGioi), null), bac = realmName(nv.canhGioi, nv.tieuCanhGioi);
  const tv = num(Math.floor(nv.tuVi)) + (can ? '/' + num(can) : ''), som = dp ? dp.som : yen(() => fn('progress/dot_pha', 'trangThaiSom')(nv), null);
  if (typeof som !== 'number') them('tu_vi', 'Tu vi và bậc', null, mu);
  else if (nv.canhGioi === 0) them('tu_vi', 'Tu vi', som === 0, som === 0 ? 'Tu vi đã đầy (' + tv + ')' : 'Tu vi mới ' + tv + ', Phàm Nhân phải đầy mới xung kích được');
  else them('tu_vi', 'Tu vi và bậc', som < 3, ['Đang ở ' + bac + ', tu vi đã đầy (' + tv + ')', 'Đang ở ' + bac + ', tu vi chưa đầy (' + tv + ') nhưng game vẫn cho',
    'Đang ở ' + bac + ', bậc thấp nhất game cho xung kích', 'Đang ở ' + bac + ', phải từ Hậu kỳ trở lên'][som]);

  if (nv.canhGioi === 0) {
    const vo = yen(() => fn('character/linh_can', 'isNoRoot')(nv.linhCan.pham), null);
    const cp = !!run.flags.co_cong_phap || yen(() => !!fn('character/kinh_mach', 'tinhKinhMach')(nv, ctx.content).coCongPhapThong, null);
    them('dan_khi', 'Đường dẫn linh khí', vo === null || (vo && cp === null) ? null : !vo || cp, vo === null || (vo && cp === null) ? mu : !vo ? 'Có linh căn' : cp ? 'Không có linh căn nhưng đã vận hành được công pháp' : 'Không có linh căn, cũng chưa có công pháp nào nằm trên ô kinh mạch đã thông');
  }
  if (nv.canhGioi === 4) them('ngo_dao', 'Ngộ đạo', !!run.flags.ngo_dao, run.flags.ngo_dao ? 'Đã ngộ đạo, thấy được cửa Hóa Thần' : 'Chưa ngộ đạo nên chưa thấy được cửa Hóa Thần');
  them('cho', 'Chỗ đứng', cho ? !cho.chan : null, cho ? cho.chan || placeName(ctx, run.viTri) + ': ngồi tĩnh tâm được' : mu);
  return { ds, xem, som };
}

/* So điều kiện trên từng cách xếp giả lập. Nút Đột phá chỉ xét lượt chơi thật nên không gọi từ đây. */
function huyDpTomBuild(ctx, manh) {
  const sim = structuredClone(ctx.run.nhanVat);
  sim.kinhMach.manh = manh.map((m) => ({ ...m }));
  const thu = { ...ctx, run: { ...ctx.run, nhanVat: sim } };
  if (sim.canhGioi >= (C('kernel/realms').CANH_GIOI_MAX ?? 5)) return 'đã ở đỉnh nhân giới';
  const dp = yen(() => fn('progress/dot_pha', 'chuanBiDotPha')(thu, { dan: [], thieuDot: 0 }), null);
  const cho = yen(() => fn('progress/be_quan', 'chuanBiBeQuan')(thu, {}), null);
  const ds = huyDpBatBuoc(thu, dp, cho).ds;
  const thieu = ds.filter((x) => x.ok === false).map((x) => x.ten.toLowerCase());
  if (thieu.length) return 'cần kiểm tra ' + thieu.join(', ');
  if (dp?.chan) return dp.chan.replace(/[.!?]$/, '');
  if (!dp || ds.some((x) => x.ok === null)) return 'chưa đọc đủ điều kiện';
  return 'bảng tính không báo điều kiện chặn';
}

/* Yếu tố hỗ trợ: đang giúp hay đang cản, nặng tới đâu. Số lấy từ bảng của game, chỉ đổi ra chữ.
   dp ở đây là bảng game tính với vết thương lúc có kết quả, vì vết thương lành dần trong lúc xung kích. */
function huyDpHoTro(ctx, dp, thuongSau) {
  const nv = ctx.run.nhanVat, ds = [], phamThap = ' Phẩm chất nếu thành cũng thấp hơn một bậc';
  /* Từ Nguyên Anh trở lên game nhân cả bảng cho một hệ số khi còn sớm, nên mức cản theo bậc chứ không theo con số. */
  const nhan = nv.canhGioi >= 3, som = (gt) => (dp.som === 1 ? { ten: 'Tu vi chưa đầy', nang: nhan ? 2 : huyDpNang(gt), ly: 'Đầy tu vi ở Đại viên mãn thì hết bị trừ.' + phamThap } : { ten: 'Xung kích sớm từ Hậu kỳ', nang: 3, ly: 'Lên Đại viên mãn và đầy tu vi thì hết bị trừ.' + phamThap });
  for (const x of dp.nguon || []) {
    if (HUY_DP_BO.has(x.ma) || !Number.isFinite(x.gt) || !x.gt) continue;
    if ((x.ma === 'som' || x.ma === 'early') && dp.som >= 3) continue;
    const y = { ma: x.ma, ten: HUY_DP_TEN[x.ma] || x.ten || x.ma, giup: x.gt > 0, nang: huyDpNang(x.gt), ly: '' };
    if (x.ma === 'som' || x.ma === 'early') {
      y.ma = 'som';
      if (dp.chuaPhaAi) Object.assign(y, { ten: 'Chưa phá bình cảnh', ly: (huyTichBinh(nv) || 'chưa tích phần nào') + '.' + phamThap });
      else Object.assign(y, som(x.gt));
    } else if (x.ma === 'thuong_the') y.ly = thuongSau === null ? 'Không tính được có kịp lành hay không' : 'Chưa kịp lành trước lúc có kết quả';
    else if (x.ma === 'vuot_tran') y.ly = 'Hỏng thì hậu quả cũng nặng hơn một bậc';
    else if (x.ma === 'phan_phe') y.ly = 'Hỏng thì dễ rơi vào hậu quả nặng hơn';
    else if (x.ma === 'hoa_doc') y.ly = 'Mức cản tính theo hỏa độc còn lại sau thời gian xung kích';
    else if (x.ma === 'tam_ma' && dp.tamMa) y.ly = 'Thắng trận tâm ma thì phần cản này còn một nửa';
    ds.push(y);
  }
  /* Bảng đang chạm đáy thì hệ số đó thành 0 và game giấu dòng này đi, dù chưa đầy tu vi vẫn đang cản. */
  if (nhan && (dp.som === 1 || dp.som === 2) && !ds.some((x) => x.ma === 'som')) ds.push({ ma: 'som', giup: false, ...som() });
  if (Number(nv.thuongThe) > 0 && thuongSau === 0) ds.push({ ma: 'thuong_the', ten: HUY_DP_TEN.thuong_the, giup: false, nang: 0, ly: 'Kịp lành trong lúc xung kích nên không còn cản khi có kết quả. Màn của game vẫn trừ vì tính theo lúc bấm' });
  return ds.sort((a, b) => Number(a.giup) - Number(b.giup) || b.nang - a.nang);
}
function huyDpDan(ctx, dp) {
  const ten = (id) => itemName(ctx, id), it = (id) => (ctx.content.items.get(id) || {}).dot_pha || {};
  return {
    dung: (dp.pillOptions || []).filter((o) => !o.reason).map((o) => ({ id: o.id, ten: ten(o.id), epTM: it(o.id).tam_ma > 0,
      viec: [it(o.id).ti_le && !o.rateLost ? 'giúp ' + huyDpChuNang(huyDpNang(it(o.id).ti_le)) : '', it(o.id).tam_ma ? 'ép tâm ma' : '', it(o.id).pham ? 'nâng phẩm' : ''].filter(Boolean).join(', ') })),
    khong: (dp.pillOptions || []).filter((o) => o.reason).map((o) => ({ id: o.id, ten: ten(o.id), ly: o.reason })),
    toiDa: C('balance/breakthrough').SO_DAN_TOI_DA ?? 2,
  };
}

const huyDpMucTM = (m) => ({ lau_la: 'lâu la', thuong: 'thường', tinh_anh: 'tinh anh', boss: 'đầu lĩnh' }[m] || String(m));
/* Tâm ma lúc xét. le: sức và mức khi không có ai hộ pháp, chỉ có khi khác. */
function huyDpTamMa(sau, roi) {
  if (!roi.tamMa) return null; const P = C('progress/dot_pha'), { ten, diem, muc } = roi.tamMa;
  const le = yen(() => P.tamMaHieuDung({ ...sau, run: { ...sau.run, npc: {}, companions: [] } }, { dan: [] }), null);
  return { ten, diem, muc, le: le > diem ? { diem: le, muc: yen(() => P.mucTamMa(le), muc) } : null };
}
/* Số năm thọ mà Huyết độn khỏi trận tâm ma có thể đốt: hỏi hàm của game lúc máu gần cạn và hai bên nhanh ngang nhau, là lúc đắt nhất. */
function huyDpHuyetDon(ctx, max) {
  const nv = ctx.run.nhanVat, ta = { khiHuyet: 1, khiHuyetToiDa: 1000, toc: 1, thoNguyenToiDa: max, escapeCostFactor: fn('character/tui_do', 'equippedVehicle')(nv, ctx.content)?.bo_chay };
  return fn('combat/actions', 'giaBoChay')({ ta, dich: [{ khiHuyet: 1, toc: 1, canhGioi: nv.canhGioi }] }).nam || null;
}
/* Thứ chỉ có sau khi bấm. co: 'chac' (luôn xảy ra) | 'co_the' | 'khong' (lúc này không) | 'khong_ro'. `sau` là lượt chơi ở lúc xét. */
function huyDpSau(ctx, dp, d, sau) {
  const run = ctx.run, nv = run.nhanVat, ds = []; const them = (ma, ten, co, ly) => ds.push({ ma, ten, co, ly: huyDpCau(ly) });
  const nam = d.nam, namChu = nam > 0 ? yrs(nam) : 'một khoảng thời gian';
  them('nam', 'Thời gian', nam > 0 ? 'chac' : 'khong_ro', nam > 0 ? 'Mất ' + namChu + ' rồi mới có kết quả. Hỏng thì mất thêm từ ' + yrs(nam) + ' tới ' + yrs(3 * nam) + ' hồi phục. Đan và linh thạch đã dùng không được trả lại'
    + (d.tho !== 'het' && d.thieuDot.some((x) => !x.kip) ? '. Đừng thiêu đốt ' + d.thieuDot.filter((x) => !x.kip).map((x) => num(x.nam)).join(' hay ') + ' năm thọ: game vẫn cho chọn, nhưng đốt xong sẽ hết thọ trước khi có kết quả' : '') : 'Không đọc được số năm xung kích');

  const cho = dp.cho || {}; let co = 'khong_ro', ly = 'Không đọc được danh sách biến cố của chỗ này';
  if (!(cho.quay > 0)) [co, ly] = ['khong', 'Chỗ này game không xét bị quấy'];
  else if (run.bienCo) [co, ly] = ['khong', 'Đang có một biến cố chờ xử lý nên game không thêm biến cố mới'];
  else if (d.thuongSau >= 3) [co, ly] = ['khong', 'Lúc xét vẫn còn trọng thương nên game không thêm biến cố'];
  else {
    const rut = fn('encounter/bien_co', 'rutBienCo'), hop = rut ? yen(() => !!rut({ ...sau, rngFor: () => HUY_DP_XUC_XAC }, 'be_quan', run.viTri), null) : null;
    if (hop === false) [co, ly] = ['khong', 'Tới lúc xét, chỗ này không có biến cố nào hợp cảnh giới của bạn'];
    else if (hop) [co, ly] = ['co_the', 'Có thể bị quấy giữa chừng (' + String(cho.doYen || 'không rõ độ yên').toLowerCase() + (cho.lyDoQuay && cho.lyDoQuay.length ? '; ' + cho.lyDoQuay.join(', ') : '') + '). Bị quấy thì khó hơn, và biến cố nổ ra ngay sau khi xung kích xong'];
  }
  them('bien_co', 'Biến cố', co, ly);

  const nay = huyDpHoPhap(ctx), den = d.nam ? huyDpHoPhap(sau) : null, namSau = num(Math.floor(run.nam + nam));
  if (nay === null || den === null) them('ho_phap', 'Hộ pháp', 'khong_ro', 'Không đọc được ai đang ở cùng chỗ');
  else if (den) them('ho_phap', 'Hộ pháp', 'co_the', (den === nay ? den.ten + ' đang ở cùng chỗ và hợp điều kiện' : 'Theo lịch đi lại của game thì ' + den.ten + ' có mặt lúc đó và hợp điều kiện') + '. Game xét lại sau ' + namChu + ': còn ở đây mới được tính');
  else if (nay) {
    const luc = run.nam + nam, cung = (run.companions || []).find((c) => run.npc[c.npc] === nay && c.den < luc), moi = Object.values(run.admin || {}).map((a) => a && a.guardInvite).some((m) => m && run.npc[m.npc] === nay);
    them('ho_phap', 'Hộ pháp', 'khong', huyDpHetTuoi(nay, luc) ? nay.ten + ' đang ở cùng chỗ, nhưng thọ nguyên của người đó không còn tới lúc có kết quả' : cung ? nay.ten + ' chỉ đi cùng tới năm ' + num(Math.floor(cung.den)) + ', mà tới năm ' + namSau + ' mới có kết quả, nên lúc đó đã từ biệt'
      : moi ? 'Lời mời hộ pháp của ' + nay.ten + ' không giúp được: ở bản 0.3.4b, game xóa lời mời trước khi tung kết quả, dù nhật ký vẫn ghi người đó tới'
      : nay.ten + ' đang ở cùng chỗ, nhưng theo lịch đi lại của game thì tới lúc có kết quả đã ở nơi khác');
  } else them('ho_phap', 'Hộ pháp', 'khong', 'Lúc này không ai ở cùng chỗ hợp điều kiện (bạn bè, đạo lữ, sư phụ, đồ đệ hoặc con cháu có cảnh giới gần bạn). Game xét lại sau ' + namChu);

  const ta = yen(() => fn('character/path', 'pathOf')(nv) === 'ta', false), tm = d.tamMa;
  if (tm) them('tam_ma', 'Tâm ma', 'chac', 'Phải tự tay đánh ' + (tm.ten || 'tâm ma') + ', mức ' + huyDpMucTM(tm.muc) + ' (sức ' + num(tm.diem) + '), bằng bộ kinh mạch đang mang'
    + (tm.le ? '. Con số này đã tính có người hộ pháp, không có thì sức ' + num(tm.le.diem) + ', mức ' + huyDpMucTM(tm.le.muc) : '') + (d.dan.dung.some((x) => x.epTM) ? '. Đan ép tâm ma chọn lúc bấm sẽ hạ thêm' : '')
    + '. Thắng mới tới lượt tung kết quả. Thua là hỏng và không có mức nhẹ. Bỏ chạy là hỏng nhẹ, nhưng tâm ma tăng và phải đốt thọ nguyên hoặc bỏ lại đồ, linh thạch'
    + (d.huyetDon ? '. Lúc đó thọ chỉ còn ' + yrs(d.thoCon - nam) + ', mà Huyết độn có thể đốt tới ' + yrs(d.huyetDon) + ' và game không nhắc là sẽ hết thọ. Muốn chạy thì ném linh thạch hoặc đồ' : ''));
  else them('tam_ma', 'Tâm ma', 'khong', d.len >= 4 && ta ? 'Tà tu không phải đánh tâm ma ở cửa này' : 'Cửa này chưa phải đánh tâm ma, từ Nguyên Anh trở lên mới có');

  const chet = d.len >= 4 || d.thuongSau > 0, binh = huyBinhCanh(nv);
  const nang = nv.canhGioi === 0 ? 'mất một nửa tu vi' : nv.tieuCanhGioi >= (C('kernel/realms').TIEU_MAX ?? 3) ? 'tụt về ' + realmName(nv.canhGioi, nv.tieuCanhGioi - 1) : 'tán hết tu vi bậc này';
  them('hau_qua', 'Nếu hỏng', 'co_the', 'Nhẹ thì hao tu vi. Nặng thì ' + nang + ', bị thương và tắc một đoạn kinh mạch' + (d.len >= 3 ? '. Tẩu hỏa thì mất hết tu vi, giảm căn cốt và để lại di chứng không chữa được' : '')
    + (chet ? '. Xấu nhất là có thể chết' + (d.len >= 4 ? '' : ' vì lúc đó vẫn còn thương thế') : '') + '. Đạo cơ chấn tổn làm lần sau khó hơn' + (binh.ket && binh.co > 0 ? ', phần bình cảnh đã tích cũng mất' : ''));
  return ds;
}

/* Bộ kinh mạch khác giúp nhiều hơn bộ đang dùng (tính bằng hàm game trên bản chép). */
function huyDpBoKhac(ctx, dp) {
  const L = C('character/meridianLoadout'), CB = fn('progress/dot_pha', 'chuanBiDotPha'); if (!L.loadoutsOf || !L.previewLoadout || !L.activeLoadout) return null;
  const nv = ctx.run.nhanVat, tong = (x) => (x.nguon || []).reduce((s, y) => s + (HUY_DP_BO.has(y.ma) ? 0 : y.gt), 0) - ((x.tamMa && x.tamMa.diem) || 0) / 1000;
  let tot = null; const nay = tong(dp), dang = L.activeLoadout(nv);
  L.loadoutsOf(nv).forEach((b, i) => {
    if (i === dang || !b || !(b.pieces || []).length) return;
    const xem = yen(() => L.previewLoadout(nv, ctx.content, i), null); if (!xem || !xem.ok || (xem.skipped || []).length) return;
    const thu = yen(() => CB({ ...ctx, run: { ...ctx.run, nhanVat: { ...nv, kinhMach: { ...nv.kinhMach, manh: xem.pieces } } } }, { dan: [], thieuDot: 0 }), null);
    if (thu && tong(thu) > nay + 0.005 && (!tot || tong(thu) > tot.diem)) tot = { bo: i, diem: tong(thu) };
  });
  return tot;
}
/* Đi xa hơn chừng này năm chỉ để có chỗ hay người tốt hơn thì không đáng, nên không gợi ý. */
const HUY_DP_XA = 3;
/* Người có thể hộ pháp nhưng đang ở nơi khác, mà nơi đó ngồi xung kích được và người đó còn ở lại tới lúc có kết quả. */
function huyDpNguoiXa(ctx, nam) {
  const N = C('character/npc'), noi = fn('character/npc_place', 'npcLocation'), BQ = fn('progress/be_quan', 'chuanBiBeQuan'); if (!N.canGuard || !noi || !BQ) return [];
  const ra = new Map();
  for (const n of Object.values(ctx.run.npc || {})) {
    if (!n || !n.song || n.chuaGap || !yen(() => N.canGuard(n), false)) continue;
    const slot = yen(() => noi(ctx, n), null); if (!slot || slot === ctx.run.viTri || ra.has(slot)) continue;
    const y = travelY(ctx, slot); if (typeof y !== 'number' || y > HUY_DP_XA) continue;
    const toi = { ...ctx, run: { ...ctx.run, viTri: slot, nam: ctx.run.nam + y } }, ai = huyDpHoPhap(huyDpLucXet(toi, nam));
    if (ai && yen(() => !BQ(toi, {}).chan, false)) ra.set(slot, { slot, ten: ai.ten, y });
  }
  return [...ra.values()].sort((a, b) => a.y - b.y).slice(0, 2);
}
/* Chỗ xung kích tốt hơn chỗ đang đứng, chỉ tìm khi người chơi bấm. Chỉ xét nơi đã khám phá. */
function huyDpTimCho(ctx) {
  const CB = fn('progress/dot_pha', 'chuanBiDotPha'); if (!CB) return [];
  const xet = (slot) => yen(() => { const x = CB({ ...ctx, run: { ...ctx.run, viTri: slot } }, { dan: [], thieuDot: 0 });
    return { slot, chan: x.chan, linhKhi: x.cho.linhKhi.ten, doYen: x.cho.doYen, quay: x.cho.quay, diem: x.nguon.filter((y) => ['noi', 'noi_su_mon', 'linh_khi'].includes(y.ma)).reduce((s, y) => s + y.gt, 0) }; }, null);
  const nay = xet(ctx.run.viTri), ds = [];
  for (const slot of ctx.run.daKhamPha) {
    if (slot === ctx.run.viTri) continue; const y = travelY(ctx, slot); if (typeof y !== 'number' || y > HUY_DP_XA) continue;
    const x = xet(slot); if (!x || x.chan) continue;
    if (nay && !nay.chan && !(x.diem > nay.diem + 1e-9 || (x.diem > nay.diem - 1e-9 && x.quay < nay.quay - 1e-9))) continue;
    ds.push({ ...x, y });
  }
  return ds.sort((a, b) => b.diem - a.diem || a.quay - b.quay || a.y - b.y).slice(0, 3);
}

/* Chùa gần nhất trong các nơi đã khám phá: thành, trấn, thôn có Cổ tự, hoặc tông môn Phật có Thiền đường. */
function huyDpChua(ctx) {
  const la = fn('progress/heartDemon', 'atTemple'), run = { ...ctx.run }, thu = { ...ctx, run }; let gan = null; if (!la) return null;
  for (const slot of new Set([ctx.run.viTri, ...ctx.run.daKhamPha])) {
    run.viTri = slot; if (!yen(() => la(thu), false)) continue;
    const y = slot === ctx.run.viTri ? 0 : travelY(ctx, slot); if (typeof y === 'number' && y <= HUY_DP_XA && (!gan || y < gan.y)) gan = { slot, y };
  }
  if (gan) gan.ten = yen(() => ctx.content.encounters.get(ctx.world.info(gan.slot).diaDanh.loai === 'tong_mon' ? 'ev.tinh_tam_chua' : 'ev.co_tu_thien_duong').ten, 'chùa ở') + ' ' + placeName(ctx, gan.slot);
  return gan;
}
/* Các cách hạ tâm ma dùng được lúc này. Nút bấm theo cách đầu tiên cần đi đâu hoặc cần mở màn nào.
   Game giữ riêng phần tâm ma do nghiệp: đan và tĩnh tâm ở chùa không gỡ được phần đó, sư phụ thấy có nghiệp thì từ chối và trừ hảo cảm.
   Chỉ khổ tu sám hối ở chùa hoặc thắng Trảm tâm ma mới gỡ được. dan: tên các viên giảm tâm ma đang có trong túi. */
function huyDpHaTamMa(ctx, d, dan) {
  const P = C('balance/path'), nv = ctx.run.nhanVat, tm = nv.chiSo.tam_ma, nghiep = Math.min(Number(nv.karmaDemon) || 0, tm), le = tm - nghiep, chua = huyDpChua(ctx);
  const hoi = (f, ...x) => (f ? yen(() => f(...x), null) : null), bot = (n, toiDa) => (n > 0 ? ' thì bớt ' + num(Math.min(n, toiDa)) : ''), kip = (nam, y) => !(d.thoCon - nam - y <= d.nam);
  const noiChua = chua ? ' tại ' + chua.ten + ' (' + diMat(chua.y) + ')' : ' ở chùa (quanh đây chưa khám phá được chùa nào)', namSam = P.PENANCE_YEARS ?? 3, samHoi = nghiep > 0 && kip(namSam, chua ? chua.y : 0);
  const cau = []; let nut = null; const di = (slot) => { if (!nut && slot !== ctx.run.viTri) nut = { kieu: 'di', slot }; };

  if (nghiep > 0) {
    cau.push((le > 0 ? 'Có ' + num(nghiep) + ' điểm' : 'Tâm ma này') + ' là do nghiệp, đan hay sư phụ không gỡ được');
    cau.push(samHoi ? 'Khổ tu sám hối ' + yrs(namSam) + bot(hoi(fn('progress/heartDemon', 'penanceAmount'), nghiep), tm) + ',' + noiChua : 'Thọ còn lại không đủ để khổ tu sám hối ' + yrs(namSam) + ' rồi mới xung kích');
    if (samHoi && chua) di(chua.slot);
  }
  if (le > 0) {
    const mo = (x) => (nghiep > 0 ? 'Phần còn lại thì ' + x[0].toLowerCase() + x.slice(1) : x), chan = fn('progress/heartDemon', 'masterSuppressBlock');
    const tong = ctx.run.flags.mon_phai, xa = tong === ctx.run.viTri ? 0 : tong ? travelY(ctx, tong) : null;
    const suPhu = !nghiep && chan && typeof xa === 'number' && xa <= HUY_DP_XA && kip(0, xa) && (hoi(fn('character/su_mon', 'nguoiSuMon'), ctx, tong, { vai: 'su_phu_cua_ta' }) || []).some((id) => yen(() => !chan(ctx, id), false));
    if (suPhu) { cau.push('Thỉnh giáo sư phụ ở tông môn (' + diMat(xa) + '), xin áp chế tâm ma' + bot(Math.ceil(le * (P.MASTER_SUPPRESS ?? 0.5)), le) + ', mỗi cảnh giới một lần'); di(tong); }
    if (dan.length) cau.push(mo('Trong túi có ' + dan.slice(0, 3).join(', ') + ', dùng ngay trong túi'));
    else if (!suPhu) {
      const o = chua && { ...ctx, run: { ...ctx.run, viTri: chua.slot } }, cam = fn('progress/heartDemon', 'templeCalmBlock');
      const gia = o && hoi(fn('progress/heartDemon', 'templeCost'), o), tinhTam = o && cam && kip(1, chua.y) && yen(() => !cam(o), false);
      cau.push(mo('Dùng đan giảm tâm ma') + (tinhTam ? ', hoặc ' + (gia > 0 ? 'cúng dường ' + num(gia) + ' linh thạch rồi ' : '') + 'tĩnh tâm một năm' + bot(hoi(fn('progress/heartDemon', 'templeCalmAmount'), le), le) + ',' + (samHoi ? ' cũng ở đó' : noiChua) : ''));
      nut = nut || { kieu: 'tim', q: 'giảm tâm ma' };
    }
  }
  const tram = fn('progress/heartDemon', 'slayDemonBlock');
  if (tram && yen(() => !tram(ctx), false)) { cau.push('Bế quan → Trảm tâm ma đang mở: thắng thì về 0, thua thì tăng thêm và bị thương nặng'); nut = nut || { kieu: 'be_quan' }; }
  return { cau, nut };
}

/* Việc nên làm, theo thứ tự: bắt buộc hoặc bấm là mất mạng ('phai'), đang cản mà sửa được ('nen'), giúp thêm ('them').
   viec là câu ngắn để ghép vào dòng kết luận, nên dòng kết luận và danh sách luôn nói cùng một thứ. */
function huyDpChuanBi(ctx, dp, d) {
  const nv = ctx.run.nhanVat, tui = nv.tuiDo || {}, ds = [], hang = (ma) => d.batBuoc.find((x) => x.ma === ma && x.ok === false), can = (ma) => d.hoTro.find((x) => x.ma === ma && !x.giup && x.nang > 0);
  const them = (nhom, ma, viec, ly, nut) => ds.push({ nhom, ma, viec, ly: huyDpCau(ly), nut: nut || null });
  const mon = (loc) => itemsBy(ctx, loc).map((it) => it.id), dung = (it, k) => (it.dung || []).find((x) => x && x[k] !== undefined)?.[k];
  const co = (ids) => ids.filter((id) => tui[id] > 0).map((id) => itemName(ctx, id)), tuiCo = (ds2) => 'Trong túi có ' + ds2.slice(0, 3).join(', ');
  const day = yen(() => nv.tuVi >= C('kernel/realms').tuViCan(nv.canhGioi, nv.tieuCanhGioi), false), dinhBac = nv.tieuCanhGioi >= (C('kernel/realms').TIEU_MAX ?? 3);

  if (hang('ranh')) them('phai', 'ranh', 'Làm xong việc đang dở', hang('ranh').ly);
  /* Ngộ đạo chỉ tới khi bế quan ở Đại viên mãn. Chưa ngộ đạo thì lên tới đó là bắt buộc, dù Hậu kỳ đã đủ bậc. */
  const bacThap = hang('tu_vi'), lenDinh = hang('ngo_dao') && !dinhBac;
  if (huyKetBinh(nv)) {
    const ids = mon((it) => dung(it, 'pha_binh_canh')?.canh_gioi === nv.canhGioi), sanCo = co(ids), chuong = huyCauChuong(ctx, 'phía trên');
    them(bacThap || lenDinh ? 'phai' : 'nen', 'binh_canh', 'Phá bình cảnh', chuong ? chuong + (sanCo.length ? '. ' + tuiCo(sanCo) : '')
      : (sanCo.length ? tuiCo(sanCo) + ', dùng ngay trong túi hoặc chọn lúc bế quan' : 'Dùng đan phá bình cảnh hoặc gặp cơ duyên') + '. Bế quan tiếp cũng tích được nhưng chậm', sanCo.length ? { kieu: 'be_quan' } : { kieu: 'mon', ids, q: 'phá bình cảnh' });
  }
  if (lenDinh) them('phai', 'tu_vi', 'Bế quan lên Đại viên mãn', 'Hậu kỳ là đủ bậc, nhưng ngộ đạo chỉ tới khi bế quan ở Đại viên mãn', { kieu: 'be_quan' });
  else if (bacThap) them('phai', 'tu_vi', nv.canhGioi === 0 ? 'Bế quan cho đầy tu vi' : 'Bế quan lên Hậu kỳ', nv.canhGioi === 0 ? '' : 'Hậu kỳ là đủ để bấm, nhưng nên chờ Đại viên mãn và đầy tu vi để không bị trừ', { kieu: 'be_quan' });
  if (hang('dan_khi')) them('phai', 'dan_khi', 'Gắn một công pháp lên ô kinh mạch đã thông', 'Không có linh căn thì phải nhờ công pháp dẫn khí', { kieu: 'tim', q: 'công pháp' });
  if (hang('ngo_dao')) them('phai', 'ngo_dao', 'Ngộ đạo khi bế quan ở Nguyên Anh Đại viên mãn', 'Chỉ những năm bế quan ở bậc này mới có cơ hội, ngộ tính cao thì dễ hơn. Không có đan hay món nào thay được, kể cả Ngộ Đạo Trà', { kieu: 'be_quan' });
  if (hang('cho')) them('phai', 'cho', 'Đổi chỗ xung kích', 'Chỗ đang đứng không ngồi tĩnh tâm được', { kieu: 'cho' });
  if (d.tho === 'het') them('phai', 'tho', 'Kéo dài thọ nguyên', 'Thọ còn ' + yrs(d.thoCon) + ', xung kích mất ' + yrs(d.nam) + ': hết thọ trước khi có kết quả', { kieu: 'tim', q: 'tăng thọ' });

  if (d.thuongSau > 0) them('nen', 'thuong', 'Dưỡng thương', 'Vết thương chưa kịp lành trong lúc xung kích. Hỏng khi còn thương thế thì có thể chết', { kieu: 'be_quan' });
  if (d.tho === 'sat') them('nen', 'tho', 'Kéo dài thọ nguyên', 'Thọ còn ' + yrs(d.thoCon) + '. Nếu hỏng, thời gian hồi phục có thể dài hơn thọ còn lại', { kieu: 'tim', q: 'tăng thọ' });
  if (!bacThap && !lenDinh && dp.som > 0) them('nen', 'tu_vi', dinhBac ? 'Bế quan cho đầy tu vi' : 'Lên Đại viên mãn và đầy tu vi', day && !dinhBac ? 'Tu vi bậc này đã đầy' : '', { kieu: 'be_quan' });
  if (can('vuot_tran')) them('nen', 'ma_niem', 'Ép ma niệm xuống dưới trần khống ma', 'Vào Bế quan và bật Trấn ma niệm', { kieu: 'be_quan' });
  if (can('phan_phe')) them('nen', 'nghich', 'Xếp lại kinh mạch cho hết điểm nghịch', '', { kieu: 'km' });
  if (can('that_bai')) { const ids = mon((it) => dung(it, 'heal_breakthrough_scar') === d.len), sanCo = co(ids), vet = Number(ctx.run.flags['dot_pha_that_bai.' + d.len]) || 0; them('nen', 'dao_co', 'Ôn dưỡng đạo cơ', (sanCo.length ? tuiCo(sanCo) + ', dùng ở túi đồ của game' : 'Dùng đan ôn dưỡng đạo cơ đúng cửa ' + d.ten) + (vet > 1 ? '. Đang có ' + num(vet) + ' vết, mỗi viên chữa một vết' : ''), sanCo.length ? null : { kieu: 'mon', ids, q: 'chữa vết thương đột phá' }); }
  if (can('hoa_doc')) { const ids = mon((it) => dung(it, 'giai_hoa_doc') !== undefined), sanCo = co(ids); them(can('hoa_doc').nang >= 2 ? 'nen' : 'them', 'hoa_doc', 'Giải hỏa độc', (sanCo.length ? tuiCo(sanCo) + '. ' : '') + 'Không giải thì hỏa độc cũng tự tan dần theo năm', sanCo.length ? null : { kieu: 'mon', ids, q: 'giải hỏa độc' }); }
  const elite = C('balance/breakthrough').TAM_MA_ELITE_AT ?? 15, manh = d.tamMa && d.tamMa.diem >= elite;
  if (manh || (can('tam_ma') && can('tam_ma').nang >= 2)) {
    const ha = huyDpHaTamMa(ctx, d, co(mon((it) => dung(it, 'tam_ma') < 0 && (it.canh_gioi ?? 0) <= d.len)));
    them('nen', 'tam_ma', 'Hạ tâm ma', [manh ? 'Sức tâm ma dưới ' + num(elite) + ' thì chỉ gặp bậc thường' : '', ...ha.cau].filter(Boolean).join('. '), ha.nut);
  }
  const choXau = ['noi', 'linh_khi'].map(can).filter(Boolean), choCan = choXau.some((x) => x.nang >= 2);
  if (!hang('cho') && (choXau.length || d.sau.some((x) => x.ma === 'bien_co' && x.co === 'co_the'))) them(choCan ? 'nen' : 'them', 'cho', 'Đổi chỗ xung kích', choXau.length ? 'Đang bị cản bởi ' + choXau.map((x) => x.ten[0].toLowerCase() + x.ten.slice(1)).join(', ') : 'Tìm nơi yên hơn để đỡ bị quấy', { kieu: 'cho' });

  if (d.dan.dung.length) them(d.canDan ? 'nen' : 'them', 'dan', 'Chọn đan ở màn Xung kích', (d.canDan ? 'Không dùng đan thì phần cản lấn hết phần giúp. Dùng được: ' : '') + d.dan.dung.map((x) => x.ten + (x.viec ? ' (' + x.viec + ')' : '')).join(', ') + '. Mỗi lần tối đa ' + d.dan.toiDa + ' loại, mod không tự dùng');
  else if (d.docDan) {
    const hop = fn('progress/dot_pha', 'breakthroughPillBlockReason'), ids = hop ? mon((it) => it.dot_pha && (it.dot_pha.ti_le || it.dot_pha.tam_ma) && !yen(() => hop(it, d.len), 'x')).sort((a, b) => (ctx.content.items.get(b).dot_pha.ti_le || 0) - (ctx.content.items.get(a).dot_pha.ti_le || 0)) : [];
    if (ids.length) them('them', 'dan', 'Kiếm đan đột phá hợp cửa ' + d.ten, ids.slice(0, 3).map((id) => itemName(ctx, id)).join(', ') + '. Trong túi chưa có viên nào dùng được', { kieu: 'mon', ids: ids.slice(0, 3), q: 'đột phá ' + d.ten });
  }
  const bo = yen(() => huyDpBoKhac(ctx, dp), null), giuChieu = dp.tamMa ? '. Cửa này đánh tâm ma bằng chính bộ đang mang, nên bộ đó phải đủ chiêu đánh' : '';
  if (bo) them('them', 'bo', 'Đổi sang Bộ ' + (bo.bo + 1) + ' trước khi bấm', 'Bộ này giúp đột phá nhiều hơn bộ đang dùng' + giuChieu, { kieu: 'km' });
  else if (Array.isArray(dp.nguon) && !d.hoTro.some((x) => x.ma === 'cong_phap' && x.nang === 3)) them('them', 'bo', 'Xếp một bộ kinh mạch cho đột phá', 'Kinh mạch đang góp ít cho đột phá. Nên chọn mục tiêu Đột phá ở bộ khác, vì đổi ở bộ đang dùng thì Tự xếp sẽ xếp lại cả bộ đó' + giuChieu, { kieu: 'km' });
  /* Ôn dưỡng mất từ 3 tới 20 năm tùy cảnh giới. Ôn dưỡng xong mà không còn đủ thọ để xung kích thì không gợi ý. */
  if (can('pham') && !(nv.nurturedRealms || []).includes(nv.canhGioi)) {
    const mat = (it) => Number(dung(it, 'duong_pham').nam) || 0, ids = mon((it) => dung(it, 'duong_pham')?.canh_gioi === nv.canhGioi && !(d.thoCon - mat(it) <= d.nam)), sanCo = co(ids);
    const ke = (ds2) => ds2.map((id) => itemName(ctx, id) + ' (mất ' + yrs(mat(ctx.content.items.get(id))) + ')').join(' hoặc ');
    if (ids.length) them(can('pham').nang >= 2 ? 'nen' : 'them', 'pham', 'Ôn dưỡng phẩm chất ' + tenCG(nv.canhGioi), (sanCo.length ? 'Trong túi có ' + ke(ids.filter((id) => tui[id] > 0)) : 'Dùng ' + ke(ids)) + ', mỗi cảnh giới chỉ được một lần. Lên ' + d.ten + ' rồi thì không nâng được phẩm này nữa',
      sanCo.length ? null : { kieu: 'mon', ids, q: 'nâng phẩm chất' });
  }
  if (dp.siteRent) them('them', 'thue', 'Mượn linh mạch ở đây', num(dp.siteRent.cost) + ' linh thạch, chọn ở màn Xung kích' + (dp.siteRent.affordable ? '' : '. Bạn chưa đủ linh thạch'));
  const tran = (dp.cho && dp.cho.formationOptions) || []; if (tran.length) them('them', 'tran', 'Bày trận bàn ở màn Xung kích', tran.slice(0, 3).map((id) => itemName(ctx, id)).join(', ') + '. Dùng một lần rồi vỡ');
  if (d.sau.some((x) => x.ma === 'ho_phap' && x.co === 'khong')) for (const x of yen(() => huyDpNguoiXa(ctx, d.nam), [])) them('them', 'ho_phap', 'Xung kích ở chỗ ' + x.ten, x.ten + ' đang ở ' + placeName(ctx, x.slot) + ' (' + diMat(x.y) + ') và hợp điều kiện hộ pháp', { kieu: 'di', slot: x.slot });
  if ((dp.capOptions || []).length) them('them', 'cau_pham', 'Cầu phẩm ở màn Xung kích', 'Tùy chọn: chịu chặn phẩm chất ở bậc bạn chọn thì dễ lên hơn một chút');
  const dot = d.thieuDot.filter((x) => x.kip); if (dot.length) them('them', 'thieu_dot', 'Thiêu đốt thọ nguyên ở màn Xung kích', 'Tùy chọn, mất hẳn ' + dot.map((x) => num(x.nam)).join(' hoặc ') + ' năm thọ' + (dot.length > 1 ? '. Nấc sau giúp nhiều hơn nhưng phẩm chất thấp hơn một bậc' : ''));
  them('them', 'sao_luu', 'Sao lưu kiếp', 'Nạp lại rồi bấm y như cũ thì vẫn ra đúng kết quả cũ. Chỉ khi chuẩn bị tốt hơn thì kết quả mới có thể khác', { kieu: 'sao_luu' });
  return ds;
}

/* Kết quả là dữ liệu thuần, cùng một nguồn cho khung chẩn đoán, dòng Mục tiêu, Việc nên làm và Chép tình trạng. */
function huyDpDoc(ctx) {
  const run = ctx.run, nv = run.nhanVat, R = C('kernel/realms');
  const d = { len: nv.canhGioi + 1, ten: '', ketLuan: 'khong_ro', lanHet: false, canDan: false, batBuoc: [], hoTro: [], dan: { dung: [], khong: [], toiDa: 2 }, thieuDot: [], sau: [], chuanBi: [], khongDoc: [] };
  if (nv.canhGioi >= (R.CANH_GIOI_MAX ?? 5)) { d.ketLuan = 'dinh'; return d; }
  d.ten = tenCG(d.len);
  const doc = (ten, f) => { const v = yen(f, null); if (v === null || v === undefined) d.khongDoc.push(ten); return v ?? null; };
  const dp = doc('bảng xung kích của game', () => fn('progress/dot_pha', 'chuanBiDotPha')(ctx, { dan: [], thieuDot: 0 }));
  const cho = doc('chỗ đang đứng', () => fn('progress/be_quan', 'chuanBiBeQuan')(ctx, {}));
  const bb = huyDpBatBuoc(ctx, dp, cho); d.batBuoc = bb.ds; d.som = bb.som;
  for (const x of d.batBuoc) if (x.ok === null && x.ma !== 'cho') d.khongDoc.push(x.ten.toLowerCase());
  if (huyBinhCanh(nv).ket === null) d.khongDoc.push('bình cảnh');
  else if (huyKetBinh(nv) && huyChuong(ctx) === null) d.khongDoc.push('chướng đang mang');
  const mo = bb.xem ? true : doc('nút Đột phá của game', () => !!G().canDo('ev.dot_pha'));

  /* Đối chiếu với game. Lệch thì theo game và nói rõ. */
  const sai = d.batBuoc.filter((x) => x.ok === false), khac = (ly) => d.batBuoc.push({ ma: 'khac', ten: 'Điều kiện khác', ok: false, ly: huyDpCau(ly) });
  if (dp && dp.chan && !sai.some((x) => x.ma !== 'ranh')) khac(dp.chan);
  else if (dp && !dp.chan && mo) for (const x of sai) { x.ok = null; x.ly += ' Nhưng game báo không chặn vì điều này.'; }
  else if (dp && !dp.chan && mo === false && !sai.length) khac(yen(() => G().cantDoReason('ev.dot_pha'), '') || 'Game chưa cho mở màn Đột phá ở đây');
  if (dp && mo !== null) d.ketLuan = dp.chan || !mo ? 'thieu' : dp.som > 0 ? 'som' : 'du';
  if (!dp) return d;

  const nam = yen(() => R.canhGioi(d.len).namXungKich, null);
  d.nam = Number.isFinite(nam) && nam > 0 ? nam : 0;
  if (!d.nam) d.khongDoc.push('số năm xung kích');
  d.thuongSau = Number(nv.thuongThe) > 0 ? huyDpThuongSau(nv, d.nam) : 0; if (d.thuongSau === null) d.khongDoc.push('thời gian lành vết thương');
  const max = doc('thọ tối đa', () => {
    const tho = fn('character/character', 'thoNguyenToiDa')(nv);
    return Number.isFinite(tho) && tho > 0 ? tho : null;
  });
  if (!Number.isFinite(nv.tuoi)) d.khongDoc.push('tuổi hiện tại');
  if (max !== null && d.nam && Number.isFinite(nv.tuoi)) { d.thoCon = max - nv.tuoi; d.tho = d.thoCon <= d.nam ? 'het' : d.thoCon <= 4 * d.nam ? 'sat' : 'du'; }
  /* Game cho chọn thiêu đốt miễn là đốt xong còn hơn 1 năm thọ, không nhìn tới số năm xung kích. kip: đốt xong vẫn sống tới lúc có kết quả. */
  if (d.tho && Array.isArray(dp.thieuDot)) d.thieuDot = dp.thieuDot
    .filter((x) => x?.duoc && Number.isFinite(x.nam) && x.nam > 0)
    .map((x) => ({ nam: x.nam, kip: d.thoCon - x.nam > d.nam }));
  /* Bảng của game tính ở lúc xét kết quả. Không tính được thì dùng bảng lúc này và nói rõ là không đọc được. */
  const sau = huyDpLucXet(ctx, d.nam, d.thuongSau);
  const coDoc = nv.fireToxin != null && nv.fireToxin !== 0;
  const docSau = coDoc ? yen(() => huyDpHoaDoc(nv, d.nam), null) : 0;
  if (docSau) sau.run.nhanVat.fireToxin = docSau;
  else if (coDoc && docSau === 0) delete sau.run.nhanVat.fireToxin;
  const roi = doc('bảng xung kích ở lúc có kết quả', () => fn('progress/dot_pha', 'chuanBiDotPha')(sau, { dan: [], thieuDot: 0 })) || dp;
  if (roi === dp && d.thuongSau !== nv.thuongThe) d.thuongSau = null;
  const muDoc = docSau === null || (coDoc && roi === dp) ||
    (!coDoc && Array.isArray(roi.nguon) && roi.nguon.some(x => x?.ma === 'hoa_doc' && x.gt));
  if (muDoc) d.khongDoc.push('hỏa độc sau xung kích');
  if (!Array.isArray(roi.nguon) || roi.nguon.some(x => !x)) d.khongDoc.push('yếu tố hỗ trợ');
  d.docDan = Array.isArray(dp.pillOptions) && dp.pillOptions.every((o) => typeof o?.id === 'string' && o.id);
  if (d.docDan) d.dan = huyDpDan(ctx, dp);
  else d.khongDoc.push('đan dùng được');
  const nguon = Array.isArray(roi.nguon) ? roi.nguon.filter(x => x && !(muDoc && x.ma === 'hoa_doc')) : [];
  d.hoTro = huyDpHoTro(ctx, { ...roi, nguon }, d.thuongSau); d.tamMa = huyDpTamMa(sau, roi);
  /* Chỉ nhắc khi đốt xong có thể không còn đủ thọ để hồi phục (tới ba lần số năm xung kích). */
  if (d.tamMa && d.tho && d.tho !== 'het') { const dot = doc('số năm thọ Huyết độn đốt', () => huyDpHuyetDon(ctx, max)); if (dot !== null && d.thoCon - dot <= 4 * d.nam) d.huyetDon = dot; }
  const day = muDoc || !d.docDan ? null : huyDpChamDay(sau, roi); if (!day) d.khongDoc.push('phần cản có lấn hết phần giúp không');
  d.lanHet = !!(day && day.dungDan); d.canDan = !!(day && day.khongDan && !day.dungDan);
  d.sau = huyDpSau(ctx, dp, d, sau);
  for (const x of d.sau) if (x.co === 'khong_ro' && x.ma !== 'nam') d.khongDoc.push(x.ten.toLowerCase());
  d.chuanBi = huyDpChuanBi(ctx, dp, d);
  return d;
}
/* Lộ trình vẽ ba chỗ từ cùng một lần đọc. ctx đổi khi lượt chơi đổi nên không giữ kết quả cũ. */
const HUY_DP_NHO = { ctx: null, d: null };
/* Thọ sắp cạn thì đột phá để được cộng thọ, nhưng chỉ khi thọ còn đủ cho số năm xung kích. */
const huyDpHetTho = (ctx) => yen(() => huyDpNay(ctx).tho === 'het', false);
const huyDpNay = (ctx) => { if (HUY_DP_NHO.ctx !== ctx) { HUY_DP_NHO.d = huyDpDoc(ctx); HUY_DP_NHO.ctx = ctx; } return HUY_DP_NHO.d; };

/* Một câu trả lời cho ba câu hỏi. Dùng chung để mọi màn nói giống nhau. Phần nào không đọc được thì câu này nói luôn, không lặng lẽ bỏ qua. */
function huyDpTom(d) {
  const t = huyDpKetLuan(d);
  return d.khongDoc.length && d.ketLuan !== 'khong_ro' ? { ...t, cau: t.cau + ' Không đọc được ' + d.khongDoc.join(', ') + ' từ bản game đang chạy, nên chưa tính phần đó.', muc: t.muc === 'xanh' ? 'lam' : t.muc } : t;
}
function huyDpKetLuan(d) {
  const ghep = (nhom) => { const ds = d.chuanBi.filter((x) => x.nhom === nhom).map((x) => x.viec[0].toLowerCase() + x.viec.slice(1)); return ds.slice(0, 3).join(', ') + (ds.length > 3 ? ' và ' + (ds.length - 3) + ' việc nữa' : ''); };
  if (d.ketLuan === 'dinh') return { tieuDe: 'Đã ở đỉnh nhân giới', cau: 'Bản game hiện tại chưa mở cảnh giới cao hơn.', muc: 'xanh' };
  if (d.ketLuan === 'khong_ro') return { tieuDe: 'Chưa kết luận được', cau: 'Không đọc được ' + (d.khongDoc.join(', ') || 'điều kiện') + ' từ bản game đang chạy.', muc: 'lam' };
  const phai = ghep('phai'), nen = ghep('nen');
  if (d.ketLuan === 'thieu') return { tieuDe: 'Chưa xung kích được', cau: phai ? 'Cần: ' + phai + '.' : d.batBuoc.filter((x) => x.ok === false).map((x) => x.ly).join(' '), muc: 'do' };
  const dau = d.ketLuan === 'som' ? 'Xung kích được nhưng còn sớm' : 'Đủ điều kiện xung kích';
  if (d.tho === 'het') return { tieuDe: dau, cau: 'Đừng bấm lúc này: thọ còn ' + yrs(d.thoCon) + ', xung kích mất ' + yrs(d.nam) + '.', muc: 'tim' };
  if (d.lanHet) return { tieuDe: dau, cau: 'Chưa nên bấm: theo bảng của game, phần cản đang lấn hết phần giúp' + (d.dan.dung.length ? ', kể cả khi dùng đan trong túi.' : '.') + (nen ? ' Nên làm trước: ' + nen + '.' : ''), muc: 'do' };
  const conCan = d.hoTro.filter((x) => !x.giup && x.nang >= 2).map((x) => x.ten[0].toLowerCase() + x.ten.slice(1));
  return { tieuDe: dau, cau: nen ? 'Nên làm trước: ' + nen + '.' : conCan.length ? 'Phần sửa được đã ổn, còn bị cản bởi ' + conCan.join(', ') + '.' : d.khongDoc.length ? 'Chưa đánh giá được đầy đủ các yếu tố cản.' : 'Không thấy yếu tố nào cản đáng kể.', muc: nen || d.ketLuan === 'som' ? 'vang' : 'xanh' };
}

/* ── vẽ ── */
function huyDpNut(ctx, n) {
  if (!n) return null;
  if (n.kieu === 'be_quan') return huyNutBeQuan();
  if (n.kieu === 'tim') return btn('🔍 Tìm', () => { act('đột phá: tìm ' + n.q); timToi(n.q, 'mon'); }, 'nut-nho');
  if (n.kieu === 'di') return goBtn(ctx, n.slot);
  /* Chỉ mở trang. Không đặt sẵn mục tiêu Đột phá: đó là mục tiêu của bộ đang dùng, đặt vào là Tự xếp tháo cả bộ đánh ra xếp lại. */
  if (n.kieu === 'km') return btn('Mở Kinh mạch', () => { act('đột phá: mở kinh mạch'); for (const l of [...LIVE]) safe(() => l.open && l.open('tl', 'km')); }, 'nut-nho');
  if (n.kieu === 'sao_luu') return btn('💾 Sao lưu', async () => { const ok = await saoLuu('tay'); toast(ok ? 'Đã sao lưu kiếp · khôi phục ở Thêm → Cài đặt → Sao lưu kiếp' : 'Chưa sao lưu được.'); }, 'nut-nho');
  return null;
}
function huyDpViec(b, ctx, x) {
  const r = el('div', 'display:grid;gap:3px;min-width:0'); r.dataset.viec = x.ma;
  const chu = el('div', S.txt + ';flex:1 1 12em;min-width:0'); chu.append(el('b', null, x.viec)); if (x.ly) chu.append('. ' + x.ly);
  const nut = x.nut && x.nut.kieu === 'mon' ? btn('🔍 Tìm', () => { act('đột phá: tìm ' + x.nut.q); timToi(x.nut.q, 'mon'); }, 'nut-nho') : huyDpNut(ctx, x.nut);
  const hang = row(chu, nut); r.append(hang); b.append(r);
  if (x.nut && x.nut.kieu === 'mon') for (const id of x.nut.ids.slice(0, 3)) { const w = whereBuyNode(ctx, id, 1); if (w) { w.style.paddingLeft = '14px'; r.append(el('div', S.sub + ';padding-left:14px', itemName(ctx, id) + ' đang bán ở:'), w); } }
  if (x.nut && x.nut.kieu === 'cho') {
    const kq = el('div', 'display:grid;gap:3px'); r.append(kq);
    hang.append(btn('Tìm chỗ quanh đây', () => {
      act('đột phá: tìm chỗ'); const ds = huyDpTimCho(ctx);
      kq.replaceChildren(...(ds.length ? ds.map((c) => line(placeName(ctx, c.slot) + ' · linh khí ' + String(c.linhKhi).toLowerCase() + ' · ' + String(c.doYen).toLowerCase() + ' · ' + diMat(c.y), goBtn(ctx, c.slot)))
        : [huyBao('trong', 'Trong các nơi đã khám phá cách dưới ' + HUY_DP_XA + ' năm đường, không có chỗ nào tốt hơn.')]));
    }, 'nut-nho'));
  }
}
/* Thứ tự theo câu hỏi của người chơi: đủ điều kiện chưa, cần làm gì trước, rồi mới tới vì sao. */
function huyDpVe(b, ctx, d) {
  const tt = (ok) => (ok === true ? ['✓', MUC.xanh] : ok === false ? ['✗', MUC.do] : ['?', MUC.lam]), hoa = (s) => s && s[0].toUpperCase() + s.slice(1);
  const dong = (dau, mau, ten, chu, ma) => { const r = el('div', S.txt + ';display:grid;grid-template-columns:1.3em minmax(0,1fr)'); if (ma) r.dataset.ma = ma; const x = el('span'); x.append(el('b', null, ten), chu ? (ten ? ' · ' : '') + chu : ''); r.append(el('span', 'font-weight:700;color:' + mau, dau), x); b.append(r); };
  b.append(nhomT('① Điều kiện bắt buộc'));
  for (const x of d.batBuoc) { const [dau, mau] = tt(x.ok); dong(dau, mau, x.ten, x.ly, x.ma); }

  const viec = (nhom) => d.chuanBi.filter((x) => x.nhom === nhom), them = viec('them');
  for (const [nhom, ten] of [['phai', 'Cần làm trước'], ['nen', 'Nên làm trước']]) if (viec(nhom).length) { b.append(nhomT(ten)); for (const x of viec(nhom)) huyDpViec(b, ctx, x); }
  if (them.length) b.append(huyKhung({ key: 'f_dotpha_them', title: 'Chuẩn bị thêm', sub: them.map((x) => x.viec).slice(0, 2).join(' · '), defOpen: them.length === d.chuanBi.length, build: (c) => { for (const x of them) huyDpViec(c, ctx, x); } }));
  if (!d.sau.length) return;

  b.append(nhomT('② Yếu tố hỗ trợ, nếu bấm lúc này'));
  for (const x of d.hoTro.filter((y) => !y.giup)) dong(x.nang ? '−' : '·', x.nang ? MUC.do : MUC.lam, x.ten, x.nang ? 'cản ' + huyDpChuNang(x.nang) + (x.ly ? '. ' + huyDpCau(hoa(x.ly)) : '') : huyDpCau(x.ly), x.ma);
  const giup = d.hoTro.filter((y) => y.giup); if (giup.length) dong('+', MUC.xanh, '', giup.map((x) => x.ten + ' (giúp ' + huyDpChuNang(x.nang) + ')').join(' · '), 'giup');
  const mu = (x) => d.khongDoc.includes(x), chuaDoc = 'không đọc được từ bản game đang chạy';
  if (!d.hoTro.length) b.append(el('div', S.sub, mu('yếu tố hỗ trợ') || mu('hỏa độc sau xung kích') ? 'Yếu tố hỗ trợ: ' + chuaDoc + '.' : 'Lúc này game không tính thêm yếu tố nào.'));
  dong(d.dan.dung.length ? '+' : mu('đan dùng được') ? '?' : '·', d.dan.dung.length ? MUC.xanh : MUC.lam, 'Đan trong túi', d.dan.dung.length ? d.dan.dung.map((x) => x.ten).join(', ') : mu('đan dùng được') ? chuaDoc : 'chưa có viên nào dùng được cho cửa này', 'dan');
  if (d.dan.khong.length) b.append(el('div', S.sub, 'Không dùng được: ' + d.dan.khong.map((x) => x.ten + ' (' + String(x.ly).toLowerCase() + ')').join(', ') + '.'));

  b.append(nhomT('③ Chỉ phát sinh sau khi bấm'));
  for (const x of d.sau) dong({ chac: '●', co_the: '△', khong: '○', khong_ro: '?' }[x.co], x.ma === 'ho_phap' ? (x.co === 'co_the' ? MUC.xanh : MUC.lam) : { chac: MUC.do, co_the: MUC.vang, khong: MUC.xanh, khong_ro: MUC.lam }[x.co], x.ten, x.ly, x.ma);
  b.append(el('div', S.sub, 'Mod chỉ đọc, không tự bấm, không đoán thành hay bại và không đưa tỉ lệ, vì game còn xét lại nhiều thứ sau khi bấm.'));
}
function huyDpKhung(ctx) {
  const d = huyDpNay(ctx); if (d.ketLuan === 'dinh') return null;
  const t = huyDpTom(d), box = huyKhung({ key: 'f_dotpha', title: '📈 Chẩn đoán Đột phá: lên ' + d.ten, sub: t.tieuDe + '. ' + t.cau, muc: t.muc, defOpen: typeof d.som === 'number' && d.som <= (ctx.run.nhanVat.canhGioi === 0 ? 0 : 1), build: (b) => huyDpVe(b, ctx, d) });
  box.dataset.ketLuan = d.ketLuan; return box;
}
/* Cho Chép tình trạng: vài dòng chữ, cùng nội dung với khung. */
function huyDpChu(ctx) {
  const d = huyDpNay(ctx), t = huyDpTom(d); if (d.ketLuan === 'dinh') return ['Đột phá: ' + t.tieuDe.toLowerCase() + '. ' + t.cau];
  const noi = (ds, f) => ds.map(f).join(' · '), L = ['Đột phá lên ' + d.ten + ' (mod đọc điều kiện từ game, không dự đoán kết quả): ' + t.tieuDe + '. ' + t.cau];
  L.push('  Điều kiện bắt buộc: ' + noi(d.batBuoc, (x) => (x.ok ? '✓ ' : x.ok === false ? '✗ ' : '? ') + x.ten + ' (' + x.ly.replace(/\.$/, '') + ')'));
  if (d.hoTro.length) L.push('  Yếu tố hỗ trợ: ' + noi(d.hoTro, (x) => x.ten + ' ' + (x.nang ? (x.giup ? 'giúp ' : 'cản ') + huyDpChuNang(x.nang) : 'kịp lành trước khi có kết quả')) + (d.dan.dung.length ? ' · đan dùng được: ' + d.dan.dung.map((x) => x.ten).join(', ') : d.khongDoc.includes('đan dùng được') ? '' : ' · chưa có đan dùng được'));
  if (d.sau.length) L.push('  Chỉ phát sinh sau khi bấm: ' + noi(d.sau.filter((x) => x.co !== 'khong'), (x) => x.ten + ': ' + x.ly.replace(/\.$/, '')));
  return L;
}
/* Dò trong console và test: đọc lại từ đầu, không vẽ và không đổi gì. */
window.__HTT_DOTPHA = (cho) => { CTX_RUN = null; const ctx = ctxNow(); if (!ctx) return null; const d = huyDpDoc(ctx); return JSON.parse(JSON.stringify(cho ? { ...d, choTot: huyDpTimCho(ctx) } : d)); };
