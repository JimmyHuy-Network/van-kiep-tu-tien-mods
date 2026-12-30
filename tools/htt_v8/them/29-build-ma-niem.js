const HUY_MA_MODE = { tang: 'Tăng', giam: 'Giảm', can: 'Cân bằng' };

function huyMaMode(bo) {
  const mode = CFG.kmMaBo?.[bo];
  return mode === 'tang' || mode === 'giam' ? mode : 'can';
}

function huyMaDung(ctx, bo) {
  return safe(() => C('character/path').pathOf(ctx.run.nhanVat), ctx.run.nhanVat.path) === 'ta' ||
    huyHuongBo(ctx, bo).ta;
}

function huyMaMuc(ctx, bo, mt) {
  return mt === 'chien' && huyMaDung(ctx, bo) ? huyMaMode(bo) : 'can';
}

function huyMaMoc(ctx) {
  const mode = huyMaMuc(ctx, boAct(ctx.run.nhanVat), CFG.kmMuc);
  return mode === 'can' ? [] : [mode];
}

function huyDatMaMode(ctx, bo, mode) {
  if (!BUILD_OWNER.canBuild() || !Object.hasOwn(HUY_MA_MODE, mode) || huyMaMode(bo) === mode) return;
  const active = bo === boAct(ctx.run.nhanVat);
  safe(boDongBo);
  CFG.kmMaBo = { ...CFG.kmMaBo, [bo]: mode };
  if (mauHuong(ctx.run.nhanVat, bo).muc === 'chien') {
    if (active) {
      huyXoaBuild();
      KM_GIU.k = '';
      mauBoGiu();
      kmGhiMocTuDong(ctx);
    } else if (CFG.kmBuildBo) CFG.kmBuildBo[bo] = null;
  }
  saveCfg();
}

function huyChonMaMode(ctx, board, again) {
  if (!huyMaDung(ctx, board)) return null;
  const box = hang('Ma niệm chiến đấu · Bộ ' + (board + 1),
    'Tăng hướng tới vùng Ma hóa và tránh vượt trần. Giảm ưu tiên chiêu đốt dùng được hoặc vòng chiêu ít nạp. Cân bằng ưu tiên duy trì sức chiến đấu qua nhiều lượt. Đổi chế độ rồi bấm Tự xếp để xem trước.',
    chonNut(Object.entries(HUY_MA_MODE), value => huyMaMode(board) === value, value => {
      huyDatMaMode(ctx, board, value);
      again();
    }));
  box.setAttribute('data-htt-ma-mode', String(board));
  return box;
}

// Các lượt sau khi ngã chỉ dùng để ước tính linh lực, không tính kích hoạt Ma hóa.
function huyMaDauTran(native, balance, ta) {
  const begin = ta.demon;
  if (!begin || !Number.isFinite(begin.value) || !(begin.cap > 0) ||
      typeof native.demonizedOn !== 'function' || !(balance.DEMONIZE_AT > 0)) return null;
  return {
    ta: begin.path === 'ta', start: begin.value, cap: begin.cap,
    threshold: balance.DEMONIZE_AT, ready: native.demonizedOn(begin),
    gain: 0, burn: 0, casts: 0, enhanced: 0, useful: 0, schools: new Set(),
    blocked: 0, rounds: 0, above: 0, level: 0, risk: 0, endRisk: 0, end: begin.value,
    erosion: balance.ERODE
  };
}

function huyMaDiem(mode, r) {
  if (!r?.ta || !r.rounds) return 1;
  const avg = r.level / r.rounds;
  const risk = (r.risk / r.rounds + (r.endRisk || 0)) / 2;
  const blocked = r.blocked / r.rounds;
  if (mode === 'tang') {
    const target = r.cap * r.threshold;
    const progress = Math.min(1, avg / target);
    const enhanced = Math.min(1, (r.useful ?? r.enhanced) / r.rounds);
    const missing = Math.max(0, Math.min(1, 1 - r.end / target));
    const falling = Math.max(0, (Math.min(r.start, target) - r.end) / target);
    return 1 + .10 * progress + .15 * r.above / r.rounds + .10 * enhanced -
      .16 * missing - .30 * falling - .48 * risk - .06 * blocked;
  }
  if (mode === 'giam') {
    const scale = Math.max(r.cap, r.start);
    const reduced = Math.max(-1, Math.min(1, (r.start - r.end) / scale));
    return 1 + .21 * reduced - .14 * Math.min(1, avg / scale) - .36 * risk - .10 * blocked;
  }
  const drift = Math.min(1, Math.abs(r.end - r.start) / r.cap);
  return 1 - .05 * drift - .28 * risk - .06 * blocked;
}

function huyMaDoan(r) {
  if (!r) return 'Chưa đọc được vòng chiêu và ngưỡng Ma hóa bằng hàm game.';
  const now = 'Ma niệm ' + num(r.start, 1) + '/' + num(r.cap, 1) + ' (' + Math.round(100 * r.start / r.cap) +
    '%) · ngưỡng Ma hóa ' + num(r.cap * r.threshold, 1) + ' (' + Math.round(100 * r.threshold) + '%).';
  if (!r.ta) return 'Game · ' + now + ' Nhân vật cần nhập tà đạo để nạp, đốt hoặc Ma hóa.';
  const names = { ma: 'Huyết', thi: 'Thi', quy: 'Quỷ', doc: 'Độc', hop_hoan: 'Hợp Hoan', curse: 'Chú' };
  const status = r.enhanced ? r.enhanced + ' chiêu đủ ngưỡng Ma hóa' + (r.schools.size ? ' (' + [...r.schools].map(school => names[school] || school).join(', ') + ')' : '') :
    r.casts ? 'chưa có chiêu Ma hóa phát động' : 'chưa dùng được chiêu có Ma hóa';
  const erosion = r.gain > r.burn && r.erosion > 0
    ? ' Nạp ròng sau trận có thể hao bản tâm, tùy kháng tâm ma và kết quả trận.' : '';
  return 'Game · ' + now + (r.ready ? ' Đang đủ ngưỡng.' : '') +
    ' Ước tính trận mẫu không Cấm tà · ' + r.rounds + ' lượt còn trụ · nạp +' + num(r.gain, 1) + ' / đốt −' + num(r.burn, 1) +
    ' → ' + num(r.end, 1) + ' · ' + status +
    (r.blocked ? ' · ' + r.blocked + ' lượt thiếu ma niệm cho chiêu đốt' : '') +
    (r.risk ? ' · mất kiểm soát trung bình ~' + Math.round(100 * r.risk / Math.max(1, r.rounds)) + '%/lượt' : '') + '.' +
    erosion;
}

// Ứng viên hiện có để thử kèm mẫu đã biên soạn, kể cả mảnh có nhiều chiêu.
function huyMonChieuMa(ctx, bo, realm) {
  const nv = ctx.run.nhanVat, K = C('character/kinh_mach');
  const owned = [...new Set([...Object.keys(nv.tuiDo || {}).filter(id => nv.tuiDo[id] > 0),
    ...(nv.kinhMach.manh || []).map(p => p.item)])];
  const mayUse = huyChoMa(ctx, bo);
  return owned.filter(id => {
    const it = ctx.content.items.get(id), chi = it?.chieu;
    return it && K.laManh(it) && (K.canhGioiDungManh(it) ?? 0) <= realm &&
      (mayUse || !laDoMa(ctx.content, id)) &&
      [chi, ...(Array.isArray(it.chieus) ? it.chieus : [])].some(c => c?.nap || c?.dot || c?.ma_hoa);
  });
}

// Danh sách món chưa có lưới để chạy trận. Ưu tiên nhẹ theo thông số nạp/đốt của món.
function huyMaDiemMau(MA, r) {
  const { T, mode, threshold } = MA;
  if (!T.ta || !threshold || mode === 'can') return 1;
  const drift = (r.N - r.D * r.a) / T.cap;
  if (mode === 'giam') return 1 - .18 * Math.max(-1, Math.min(1, drift)) - .08 * (1 - r.a);
  const target = (T.cap * threshold - T.M) / T.cap;
  return 1 + .12 * Math.max(-1, Math.min(drift, target + .04)) - .3 * r.mat;
}

// Ưu tiên thử chiêu nạp khi chưa đủ ngưỡng và chiêu đốt khi đủ. Điểm toàn lưới mới quyết định.
function huyMaUuTienMon(it, mode, state) {
  const moves = [it?.chieu, ...(Array.isArray(it?.chieus) ? it.chieus : [])];
  const needCharge = mode === 'tang' && state.M < state.cap * (state.threshold || 1);
  return moves.reduce((best, c) => {
    if (!c) return best;
    const burn = c.dot || 0, charge = c.nap || 0;
    const weight = needCharge ? charge * 3 + burn / 4 : burn + (mode === 'tang' ? charge / 4 : 0);
    return Math.max(best, weight + (c.ma_hoa ? 2 : 0));
  }, 0);
}
