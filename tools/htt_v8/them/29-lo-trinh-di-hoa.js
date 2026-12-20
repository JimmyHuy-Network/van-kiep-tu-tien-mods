const HUY_HAC_HOA = 'item.huyen_am_hac_hoa';
function huySoDiHoa(he, fire, api) {
  if (!fire || !Array.isArray(he) || !he.length) return null;
  const hit = api.buffSkillWithFire({ he, dang: 'cong', uy: 100 }, fire);
  return { uy: Number(hit.uy) - 100, xuyen: Number(hit.pierce || 0) * 100 };
}
function huyNguonHacHoa(ctx) {
  const ct = ctx.content;
  const event = ct.encounters?.get('ev.di_hoa_huyen_am');
  const enemy = ct.enemies?.get('enemy.nhiep_hon_truong_lao');
  const has = (effects = []) => effects.some(e => e.add_item === HUY_HAC_HOA ||
    e.chance?.success?.some(x => x.add_item === HUY_HAC_HOA));
  const rows = [];
  if (event?.choices?.some(c => has(c.effects) || has(c.chance?.success)))
    rows.push('Cơ duyên ' + event.ten + ' · hoang dã núi/rừng · Kết Đan–Nguyên Anh.');
  if (enemy?.roi?.some(x => x.roi_quy === HUY_HAC_HOA))
    rows.push('Có thể rơi từ ' + enemy.ten + ' theo bảng rơi quý của game.');
  return rows;
}
function huyLoTrinhDiHoa(ctx) {
  const box = el('div', 'display:grid;gap:4px;min-width:0;overflow-wrap:anywhere');
  box.setAttribute('data-htt-flame-guide', '');
  box.append(el('strong', '', 'Dị hỏa'));
  const ct = ctx.content, nv = ctx.run.nhanVat, api = C('character/fire');
  const unit = safe(() => C('combat/setup').taoBenTa(nv, ct), null);
  const skill = (unit?.chieu || []).filter(s => s.id !== 'fire_fusion' && s.he?.length &&
    ['cong', 'khong_che'].includes(s.dang)).sort((a,b) => b.uy - a.uy)[0];
  if (!skill || !api.activeFire || !api.describeFire || !api.buffSkillWithFire) {
    box.append(el('div', S.sub, 'Chưa đọc được hệ của chiêu chủ lực để so Dị hỏa.'));
    return box;
  }
  const he = skill.he;
  const txt = result => !result?.uy ? 'không cộng uy chiêu này' :
    '+' + num(result.uy, 1) + '% uy' + (result.xuyen > 0 ? ' · +' + num(result.xuyen, 1) + ' điểm % xuyên' : '');
  box.append(el('div', S.sub, 'Chiêu uy cao đang xét · ' + (skill.ten || skill.id) + ' · ' +
    he.map(h => MAU_HE[h] || h).join(' / ')));
  const active = safe(() => api.activeFire(nv, ct), null);
  box.append(el('div', S.txt, active ? 'Đã luyện hóa · ' + active.item.ten + ' · ' +
    txt(huySoDiHoa(he, active, api)) : 'Chưa có Dị hỏa đang hiệu lực. Chỉ cầm trong túi chưa cộng uy từ Dị hỏa.'));
  const choices = [...ct.items.values()].filter(item => item.loai === 'di_hoa' && item.canh_gioi <= nv.canhGioi &&
    item.pham_cap < 8 && item.id !== active?.item.id)
    .map(item => ({item, result: safe(() => huySoDiHoa(he, api.describeFire(nv, ct, {
      id:item.id, tier:1, refined:true,
    }), api), null)})).filter(x => x.result?.uy > 0)
    .sort((a,b) => Number((nv.tuiDo?.[b.item.id] || 0) > 0) - Number((nv.tuiDo?.[a.item.id] || 0) > 0) ||
      b.result.uy - a.result.uy);
  for (const {item,result} of choices.slice(0,2)) {
    const detail = el('details', '');
    detail.append(el('summary', '', item.ten + ' · ' + (nv.tuiDo?.[item.id] > 0 ? 'có trong túi' : 'đúng cảnh giới') +
      ' · nếu luyện hóa bậc 1: ' + txt(result)));
    detail.addEventListener('toggle', () => {
      if (!detail.open || detail.children.length > 1) return;
      const sources = safe(() => nguonGameBox(ctx, item.id), null);
      if (sources) detail.append(sources);
    });
    box.append(detail);
  }
  const huyen = ct.items.get(HUY_HAC_HOA);
  if (huyen?.he?.includes('am') && huyen.kieu_di_hoa === 'soul' &&
      he.some(h => ['hoa','am','vo_sac'].includes(h))) {
    const detail = el('details', '');
    const trial = safe(() => huySoDiHoa(he, api.describeFire(nv, ct, {
      id:HUY_HAC_HOA, tier:1, refined:true,
    }), api), null);
    detail.append(el('summary', '', huyen.ten + ' · ' + (PHAM[huyen.pham_cap] || '') + ' · Ám'));
    detail.append(el('div', S.sub, 'Đốt hồn thêm xuyên cho chiêu công hoặc khống chế khớp Ám. Chiêu đa hệ có Ám vẫn khớp. Chiêu Vô sắc nhận một phần cộng uy, còn chiêu thuần Hỏa không nhận cộng uy từ ngọn lửa Ám nguyên bản.'));
    if (trial) detail.append(el('div', S.sub, 'Với chiêu đang xét, sau luyện hóa bậc 1 · ' + txt(trial) + '.'));
    for (const row of huyNguonHacHoa(ctx)) detail.append(el('div', S.sub, row));
    box.append(detail);
  }
  return box;
}
