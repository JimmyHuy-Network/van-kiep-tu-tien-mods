let HUY_HUONG_XEM = null;
let HUY_HUONG_TAM = null;
const HUY_HUONG_BUOC = {
  phu: 'Gắn chiêu đặt ấn đang Thông, chuẩn bị phù công kích được ấn, rồi dùng phù khi ấn còn trên địch.',
  tran: 'Chuẩn bị trận bàn đúng loại hoặc đủ số trận mà chiêu yêu cầu. Dựng trận trước khi dùng chiêu hưởng lợi.',
  nho: 'Gắn chiêu giới ngôn đang Thông, kiểm tra chính khí rồi đặt giới ngôn. Đối phương phải phạm luật để hiệu ứng phát huy.',
  ma_huyet: 'Kiểm tra nhánh Huyết, huyết nguyên và khí huyết. Chọn chiêu phù hợp với tài nguyên và trạng thái trên địch.',
  linh_thu: 'Mở Ngự linh và gắn Linh thú vào ô riêng. Kiểm tra ngự lực chung và giới hạn trận.',
};
function huyTenHuong(ctx, path) {
  const key = String(path || '').replace(/^school\./, '');
  return ctx.content.schools?.get('school.' + key)?.ten ||
    ({trung:'Ngự trùng',linh_thu:'Linh thú ô riêng'})[key] || key;
}
function huyLoTrinhHuong(ctx) {
  const box = el('div', 'display:grid;gap:6px;min-width:0;overflow-wrap:anywhere');
  box.setAttribute('data-htt-path-guide', '');
  box.append(el('strong', '', 'Cách chơi theo hướng tu'));
  const select = el('select', 'width:100%;max-width:100%;min-height:36px');
  select.setAttribute('aria-label', 'Hướng tu để xem');
  const paths = [...new Set(huyDkThemPhai(ctx))];
  const huong = huyHuongBo(ctx), current = huong.k;
  for (const key of ['', ...paths]) {
    const option = el('option', '', key ? huyTenHuong(ctx, key) : 'Theo bộ đang dùng');
    option.value = key;
    select.append(option);
  }
  box.setAttribute('data-htt-current-path', current);
  const board = boAct(ctx.run.nhanVat);
  const hint = String(HUY_HUONG_XEM?.life === seedKey() && HUY_HUONG_XEM.board === board ? HUY_HUONG_XEM.path : '').replace(/^school\./, '');
  HUY_HUONG_XEM = null;
  const scopeKey = JSON.stringify([mauKiep(),board,huong.khoa]);
  const preview = HUY_HUONG_TAM?.scopeKey === scopeKey ? HUY_HUONG_TAM.value : null;
  select.value = paths.includes(hint) ? hint : preview !== null ? preview : paths.includes(current) ? current : '';
  if (paths.includes(hint)) HUY_HUONG_TAM = {scopeKey,value:hint};
  const body = el('div', 'display:grid;gap:4px;min-width:0');
  const draw = () => {
    const key = select.value || current;
    const activeName = huong.ten || 'chưa xác định';
    const note = 'Bộ ' + (board + 1) + ' đang dùng · ' + activeName;
    const scope = key === current ? note : note + '. Đang xem thử ' + huyTenHuong(ctx, key) + ', không đổi Build.';
    const state = huyBuildDieuKien(ctx, key);
    body.replaceChildren(el('div', S.txt, state.text));
    if (state.ready === false) body.append(el('div', S.sub, 'Còn thiếu điều kiện vận hành.'));
    for (const text of state.external || []) body.append(el('div', S.sub, text));
    let next = HUY_HUONG_BUOC[key];
    if (key === 'ma' || key === 'hop_hoan') {
      const demon = safe(() => huyLoTrinhMa(ctx, key), null);
      if (demon) {
        body.replaceChildren(...demon.rows.map(text => el('div', S.txt, text)));
        next = demon.next;
      }
    }
    if (key === 'quy') {
      const guide = huyLoTrinhQuy(ctx, state);
      body.append(guide.body);
      next = guide.next;
    } else if (HUY_KHE[key]) {
      next = state.ok ? 'Mở Ngự linh → Kết khế, chọn đồng hành đúng loại và kiểm tra ngự lực trước khi vào trận.' :
        state.owned?.length ? 'Gắn một tâm pháp đúng loại vào ô đã thông. Sau đó mở Ngự linh → Kết khế.' :
          'Xem các tâm pháp đúng loại trong Build mẫu hoặc nguồn ở Build mục tiêu. Gắn Thông trước khi Kết khế.';
      body.append(el('div', S.sub, 'Trận bắt buộc có thể giới hạn đồng hành.'));
    }
    if (!next) next = state.known ? 'Xếp chiêu chủ lực đã Thông, rồi kiểm linh lực và khả năng dùng chiêu trong trận.' :
      'Dùng mẫu đồ để tham khảo và đối chiếu hiệu ứng hiển thị trong game.';
    body.prepend(el('div', S.sub, scope));
    body.append(el('div', S.txt, 'Bước tiếp theo · ' + next));
  };
  select.onchange = () => { HUY_HUONG_TAM = {scopeKey,value:select.value}; draw(); };
  box.append(huyDongHuong(ctx, board, 'Bộ ' + (board + 1) + ' đang theo'), select, body);
  const support = safe(() => huyLoTrinhBoTro(ctx), null);
  if (support) box.append(support);
  draw();
  return box;
}

function huyLoTrinhMa(ctx, key) {
  const nv = ctx.run.nhanVat;
  const unit = C('combat/setup').taoBenTa?.(nv, ctx.content);
  const api = C('combat/demonBattle');
  if (!unit?.demon || !api.demonBlock) return null;
  const skills = (unit.chieu || []).filter(s => s.evil === key ||
    (key === 'ma' && s.evil === 'nghich' && (s.nap || s.dot || s.maHoa)));
  if (!skills.length) return {
    rows: ['Chưa có chiêu ' + (key === 'ma' ? 'Ma' : 'Hợp hoan') + ' đang hiệu lực trong bộ này.'],
    next: 'Xem Build mẫu để chọn chiêu đúng hướng và gắn Thông. Chưa xác minh còn yêu cầu riêng nào khác.',
  };
  const gated = skills.filter(s => s.nap || s.dot || s.maHoa);
  const rows = [];
  if (gated.length) {
    const rowsBlocked = [...new Set(gated.map(s => api.demonBlock({ta:unit}, s)).filter(Boolean).map(String))];
    rows.push('Chiêu nạp/đốt phụ thuộc ma niệm. ' + (rowsBlocked.length ? rowsBlocked.join(' · ') :
      'Chiêu đang qua kiểm tra ma niệm lúc vào trận.'));
    if (unit.demon.path === 'ta') rows.push('Ma niệm lúc vào trận · ' + num(unit.demon.value, 1) + '/' + num(unit.demon.cap, 1) + '.');
  }
  if (gated.length !== skills.length) rows.push('Có chiêu của hướng này không cần nạp/đốt ma niệm.');
  const next = gated.length ? 'Nếu chơi vòng nạp/đốt, chọn chiêu nạp cùng chiêu đốt và kiểm trần ma niệm. Chọn chiêu đang dùng được khi chưa đủ tài nguyên.' :
    'So chiêu đang dùng, linh lực và hiệu ứng khống chế. Chưa xác minh điều kiện riêng khác.';
  return {rows, next};
}

function huyLoTrinhBoTro(ctx) {
  const nv = ctx.run.nhanVat, ct = ctx.content, rows = [];
  const damaged = nv.natal && safe(() => C('character/natalStats').isNatalDamaged(nv), false);
  if (damaged) rows.push('Bản mệnh · ' + itemName(ctx, nv.natal.item) + ' đang tổn thương. Kiểm tra Pháp bảo để sửa trước khi dựa vào nó trong trận.');
  const intent = safe(() => C('progress/intent').activeIntent(nv), null);
  if (intent) {
    const api = C('progress/intent');
    const effect = safe(() => api.intentBuffText(intent.key, intent.tier), '');
    if (effect) rows.push('Ý cảnh đang hiệu lực · ' + api.intentName(intent.key) + ' · ' + effect);
  }
  const km = safe(() => C('character/kinh_mach').tinhKinhMach(nv, ct), null);
  const pieces = (km?.manh || []).filter(m => m.thong)
    .map(m => ({...m, item: ct.items.get(m.item?.id || m.item)})).filter(m => m.item);
  const progress = safe(() => C('character/itemSet').setProgress(pieces, ct), []);
  for (const {setId,count} of progress.slice(0,3)) {
    const set = ct.itemSets.get(setId);
    const next = Object.keys(set?.bac || {}).map(Number).filter(n => n > count).sort((a,b) => a-b)[0];
    if (next) rows.push('Bộ ' + (set.ten || setId) + ' · ' + count + ' món Thông. Thông thêm ' +
      (next - count) + ' món khác trong bộ để tới mốc ' + next + '.');
  }
  if (!rows.length) return null;
  const section = el('details', 'min-width:0');
  section.append(el('summary', '', 'Yếu tố bổ trợ đang liên quan'));
  for (const row of rows) section.append(el('div', S.sub, row));
  return section;
}
