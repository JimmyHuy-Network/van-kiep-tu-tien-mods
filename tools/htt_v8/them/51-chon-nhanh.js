/* ===== 7.2.0: ⚡ Chọn nhanh theo hướng tu ở mục Luân hồi (port 5.0.3 rrNhanh). Cần BUILD_MAU (them/30-kinh-mach.js), RR_PHAI (50-luan-hoi.js).
   Chèn trước nhóm "Linh căn" của gốc bằng vá "luân hồi: chọn nhanh". ===== */
/* tm4-1500 (Huy: roll có mục chọn nhanh theo hướng tu). Chọn một hướng tu → mod tự điền hệ linh căn + thể chất (và tùy chọn tông khởi đầu) hợp nhất, người chơi vẫn chỉnh tay sau đó.
   - Hệ: đếm hệ của món tâm pháp + chiêu trong ứng viên build mẫu của phái (mọi cảnh giới, data/build-mauV2.json); lấy hệ chiếm ≥ 25% (tối đa 2), cách xét "Có ít nhất 1".
     Theo code game: ô kinh mạch mang màu hệ linh căn; mảnh đúng màu ×1,30, cùng gốc biến dị (Lôi, Phong → Mộc; Băng, Ám → Thủy) ×1,075, lệch ×0,85.
   - Thể chất: chấm theo dac_tinh thật của game: uy_luc_he của hệ phái dùng, kiem_uy_luc (kiếm tu), the_uy_luc + khí huyết/hộ thể (thể tu), doc_uy_luc (độc tu), dan_tran (đan/trận/phù), ép ô Băng/Ám khi phái dùng hệ đó, tốc độ tu luyện, phản phệ tà công (đường tà). Lấy mọi thể chất điểm ≥ 0,2 (cộng uy hệ chỉ tính khi hệ đó chiếm ≥ 15% món của phái).
   - Phẩm linh căn, tu vi/năm tối thiểu: từ 5.0.2 (xem dưới). */
function rrNhanh(ctx, k, kemTong) { const R0 = CFG.reroll; const U = (BUILD_MAU.ung && BUILD_MAU.ung[k]) || null; const IT = BUILD_MAU.it || {}; const dem = {}; let n = 0;
  const ds = U ? Object.values(U).flat() : Object.values((BUILD_MAU.mau || {})[k] || {}).flat();
  for (const [id, vai] of ds) { if (vai !== 'tl' && vai !== 'atk' && !/^bo:/.test(vai)) continue; const hs = (IT[id] && IT[id][0]) || []; const hs2 = hs.filter((h) => h !== 'vo_sac'); if (!hs2.length) continue; for (const h of hs2) { dem[h] = (dem[h] || 0) + 1 / hs2.length; } n++; }
  const share = Object.fromEntries(Object.entries(dem).map(([h, v]) => [h, n ? v / n : 0]));
  let heChon = Object.entries(share).filter(([h, s]) => s >= 0.25 && HE_TEN[h]).sort((a2, b2) => b2[1] - a2[1]).slice(0, 2).map(([h]) => h);
  const heDp = !heChon.length; if (heDp) heChon = Object.entries(share).filter(([h]) => HE_TEN[h]).sort((a2, b2) => b2[1] - a2[1]).slice(0, 2).map(([h]) => h);   /* tm4-1630 (Huy: không bỏ trống): không hệ nào trội thì lấy 2 hệ nhiều nhất */
  const sc = safe(() => ctx.content.schools.get('school.' + k), null); const ta = sc ? sc.duong === 'ta' : ['ma', 'thi', 'quy', 'doc', 'hop_hoan'].includes(k);
  const goc = { loi: 'moc', phong: 'moc', bang: 'thuy', am: 'thuy' }; const sh = (h) => (share[h] || 0) + 0.5 * Object.entries(share).filter(([h2]) => h2 !== h && (goc[h2] || h2) === (goc[h] || h)).reduce((s, [, v]) => s + v, 0);
  const TC = [...ctx.content.theChat.values()].filter((x) => Number(x.ti_le) > 0); const diem = [];
  for (const x of TC) { const d = x.dac_tinh || {}; let s = 0; const ly = [];
    for (const [h, v] of Object.entries(d.uy_luc_he || {})) { const a = (share[h] || 0) >= 0.15 ? share[h] * v * 4 : 0; if (a > 0.01) { s += a; ly.push('chiêu ' + (HE_TEN[h] || h) + ' +' + Math.round(v * 100) + '%'); } }
    if (k === 'kiem' && d.kiem_uy_luc) { s += d.kiem_uy_luc * 4; ly.push('chiêu kiếm +' + Math.round(d.kiem_uy_luc * 100) + '%'); }
    if (k === 'the') { const a = (d.the_uy_luc || 0) * 4 + (d.khi_huyet || 0) + (d.ho_the || 0) * 2; if (a > 0) { s += a; ly.push('hợp thể tu'); } }
    if (k === 'doc' && d.doc_uy_luc) { s += d.doc_uy_luc * 3; ly.push('độc +' + Math.round(d.doc_uy_luc * 100) + '%'); }
    if (['dan', 'tran', 'phu'].includes(k) && d.dan_tran) { s += d.dan_tran * 0.6; ly.push('đan / trận +' + Math.round(d.dan_tran * 100) + '%'); }
    for (const [e, h] of [['ep_bang', 'bang'], ['ep_am', 'am']]) if (d[e] && sh(h) >= 0.15) { s += d[e] * sh(h) * 2; ly.push('ép ô ' + HE_TEN[h]); }
    if (d.toc_do) { s += d.toc_do * 0.5; ly.push('tu luyện ' + (d.toc_do > 0 ? '+' : '') + Math.round(d.toc_do * 100) + '%'); }
    if (ta && typeof d.phan_phe === 'number' && d.phan_phe !== 1) { s += (1 - d.phan_phe) * 0.3; ly.push('phản phệ tà công ×' + d.phan_phe); }
    if (s >= 0.2) diem.push({ id: x.id, ten: x.ten, s, ly }); }
  diem.sort((a2, b2) => b2.s - a2.s);
  /* tm4-1630 (Huy: không có thể chất hợp phái thì chọn cái mạnh nhất chung, đừng bỏ trống): chấm theo đặc tính dùng cho mọi hướng tu:
     tốc độ tu luyện ×1, hộ thể ×1, khí huyết ×0,3, kháng hiệu ứng ×0,3, trừ phản phệ tà công nếu là đường tà; lấy tối đa 3 thể chất điểm ≥ 0,1 (đạt khi ra một trong số đó). */
  const tcDp = !diem.length; if (tcDp) { for (const x of TC) { const d = x.dac_tinh || {}; let s = (d.toc_do || 0) + (d.ho_the || 0) + 0.3 * (d.khi_huyet || 0) + 0.3 * (d.khang_hieu_ung || 0); const ly = [];
      if (d.toc_do) ly.push('tu luyện ' + (d.toc_do > 0 ? '+' : '') + Math.round(d.toc_do * 100) + '%'); if (d.ho_the) ly.push('hộ thể +' + Math.round(d.ho_the * 100) + '%'); if (d.khi_huyet) ly.push('khí huyết ' + (d.khi_huyet > 0 ? '+' : '') + Math.round(d.khi_huyet * 100) + '%');
      if (ta && typeof d.phan_phe === 'number' && d.phan_phe !== 1) { s += (1 - d.phan_phe) * 0.3; ly.push('phản phệ tà công ×' + d.phan_phe); }
      if (s >= 0.1) diem.push({ id: x.id, ten: x.ten, s, ly }); }
    diem.sort((a2, b2) => b2.s - a2.s); diem.splice(3); }
  /* 5.0.2 (Huy: chọn cả phẩm linh căn, "cứ lấy tốt nhất, không cần quan tâm bao lâu, kể cả tu vi/năm", "kiểm ràng buộc tránh tổ hợp không thể có").
     Ràng buộc theo code game (character/linh_can.rollElements, thể chất YZ):
     - Linh căn có so_he [a,b] hệ ngũ hành; phẩm có he_bien_di thì thêm 1 hệ biến dị. Thiên (so_he [1,1], không biến dị) chỉ ra ĐÚNG 1 hệ ngũ hành → không bao giờ có Lôi/Băng/Phong/Ám.
       Biến dị (không so_he, có he_bien_di) chỉ ra 1 hệ biến dị → không bao giờ có hệ ngũ hành. Nên phẩm chỉ được chọn khi ra được ít nhất 1 hệ đã chọn (cách xét "Có ít nhất 1").
     - Phẩm có ti_le_nac bằng 0 ở mọi nấc thì không bao giờ ra → bỏ.
     - Thể chất bốc độc lập với linh căn (trọng số ti_le, xuất thân làm lệch) → không ràng buộc với hệ; thể chất ti_le = 0 không chọn.
     - Tu vi/năm tối thiểu: tính bằng hàm game (5 × tocDoTuLuyen) trên bản sao nhân vật, cho MỌI cặp phẩm × thể chất đã chọn, lấy cặp thấp nhất × 95% → luôn đạt được.
     5.0.3 (Huy): luôn lấy tổ hợp tốt nhất khả thi, không hạ mức, không giới hạn số lần thử (Thử tối đa = 0). */
  const LCd = lcList(ctx).filter((x) => (x.ti_le_nac || []).some((v) => Number(v) > 0) || Number(x.ti_le) > 0); const NGU0 = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
  const soHe = (x) => Array.isArray(x.so_he) ? x.so_he : Array.isArray(x.so) ? x.so : [0, 0]; const bdOf = (x) => x.he_bien_di || [];
  const raDuoc = (x) => !heChon.length || heChon.some((h) => NGU0.includes(h) ? soHe(x)[1] > 0 : bdOf(x).includes(h));
  const kN = heChon.filter((h) => NGU0.includes(h)).length;
  const tlNac = (x) => Number((x.ti_le_nac || [])[0] ?? x.ti_le ?? 0) || 0; const tongNac = LCd.reduce((t, x) => t + tlNac(x), 0) || 1;
  const pHe = (x) => { if (!heChon.length) return 1; const [r0, r1] = soHe(x); const so = Math.round((r0 + r1) / 2); const bd = bdOf(x);
    const pN = so <= 0 || !kN ? 0 : so >= 5 ? 1 : 1 - [...Array(so).keys()].reduce((t, q) => t * Math.max(0, 5 - kN - q) / (5 - q), 1);
    const kB = heChon.filter((h) => bd.includes(h)).length; const pB = bd.length ? kB / bd.length : 0; return 1 - (1 - pN) * (1 - pB); };
  const tocLc = (x) => Number(x.toc_do) || 0; const hopLc = LCd.filter(raDuoc).sort((p2, q2) => tocLc(q2) - tocLc(p2));
  const tot1 = hopLc.length ? tocLc(hopLc[0]) : 0;
  const lcTot = hopLc.filter((x) => tocLc(x) >= tot1 - 0.15 && tocLc(x) > 1);   /* Thiên ×1,3 và Biến dị ×1,2 (nếu hợp hệ) */
  const lcSong = hopLc.filter((x) => tocLc(x) >= 1);
  const tongTc = TC.reduce((t, x) => t + Number(x.ti_le), 0) || 1; const tlTcOf = (ds) => ds.reduce((t, x) => t + Number((TC.find((y) => y.id === x.id) || {}).ti_le || 0), 0) / tongTc;
  const pLcOf = (ds) => ds.reduce((t, x) => t + tlNac(x) / tongNac * pHe(x), 0);
  const lsTot = hopLc.filter((x) => tocLc(x) >= tot1 - 0.15); const tsTot = diem.slice(0, 1);
  let chon = lsTot.length ? { ls: lsTot, ts: tsTot, ten: 'tốt nhất', p: pLcOf(lsTot) * (tsTot.length ? tlTcOf(tsTot) : 1) } : null;
  if (!chon) chon = { ls: [], ts: [], ten: 'không có phẩm nào ra được hệ đã chọn', p: 0 };
  const phamChon = chon.ls.map((x) => x.id.slice(9)); diem.length = 0; diem.push(...chon.ts); const tlLc = pLcOf(chon.ls); const pTong = chon.p;
  let tuMin = 0; { const nv0 = safe(() => ctxNow().run.nhanVat, null) || safe(() => RR.mau.list[0], null); const vals = [];
    if (nv0) for (const x of chon.ls) for (const t of (chon.ts.length ? chon.ts : [null])) { const sao = safe(() => structuredClone(nv0), null); if (!sao) continue; delete sao.td; delete sao.__tvn; delete sao.tvn;
      const he0 = heChon.find((h) => NGU0.includes(h) ? soHe(x)[1] > 0 : bdOf(x).includes(h)); sao.linhCan = { ...(sao.linhCan || {}), pham: x.id.slice(9), he: he0 ? [he0] : ((sao.linhCan || {}).he || []) }; if (t) sao.theChat = t.id;
      const td = rrTd(sao); if (td) vals.push(5 * td); }
    if (vals.length) tuMin = Math.floor(Math.min(...vals) * 0.95 * 10) / 10; }
  R0.pham = phamChon; R0.he = heChon; R0.heMode = 'co'; R0.tc = diem.map((x) => x.id); R0.toiDa = 0; R0.tuMin = tuMin > 0 ? tuMin : 0;   /* 8.3.5: không để tuMin của lần chọn trước */
  if (kemTong) { R0.tmCo = 'co'; R0.tmPhai = RR_PHAI[k] ? [k] : []; R0.tmPhe = RR_PHAI[k] ? '' : (ta ? 'ma' : 'chinh'); R0.tmTen = []; }
  const ten = (sc && sc.ten) || (typeof MAU_TEN !== 'undefined' && MAU_TEN[k]) || k;
  R0.nhanh = { k, ten, he: heChon.map((h) => (HE_TEN[h] || h) + ' ' + Math.round(share[h] * 100) + '%'), tc: diem.map((x) => x.ten + ' (' + x.ly.join(', ') + ')'), tong: !!kemTong, n, heDp, tcDp, pham: chon.ls.map((x) => x.ten + ' ×' + x.toc_do), tlLc, pTong, tuMin, muc: chon.ten, tlTc: (() => { const tong = TC.reduce((t, x) => t + Number(x.ti_le), 0) || 1; return diem.reduce((t, x) => t + Number((TC.find((y) => y.id === x.id) || {}).ti_le || 0), 0) / tong; })() };
  saveCfg(); return R0.nhanh; }
function huyRrNhanh(b, ctx, R0, again) {
        { const ks = Object.keys(BUILD_MAU.mau || {}); const NH = R0.nhanh; const kem = !!(NH && NH.tong);
          const coTongPhai = k => Object.hasOwn(RR_PHAI, k);
          const boTongTuChonNhanh = () => {
            if (kem && R0.tmCo === 'co' && !R0.tmPhe && !(R0.tmTen || []).length &&
                (R0.tmPhai || []).length === 1 && R0.tmPhai[0] === NH.k) {
              R0.tmCo = '';
              R0.tmPhai = [];
            }
          };
          const g = nhom('⚡ Chọn nhanh theo hướng tu', chonNut(ks.map((k) => [k, safe(() => ctx.content.schools.get('school.' + k)?.ten, null) || MAU_TEN[k] || k]), (v) => !!NH && NH.k === v, (v) => { if (!coTongPhai(v)) boTongTuChonNhanh(); rrNhanh(ctx, v, kem && coTongPhai(v)); act('roll: chọn nhanh ' + v); again(); }),
            NH && coTongPhai(NH.k) ? batTat('Kèm tông khởi đầu cùng phái', () => kem, (v) => {
              if (v) rrNhanh(ctx, NH.k, true);
              else { boTongTuChonNhanh(); R0.nhanh = { ...NH, tong: false }; saveCfg(); }
              again();
            }, 'Bật để thêm điều kiện Phải có tông khởi đầu cùng phái.') : null,
            el('div', S.sub, NH ? 'Đã điền theo ' + NH.ten + ': hệ ' + (NH.he.join(', ') || 'chưa xác định được (thiếu dữ liệu build mẫu: vào Kinh mạch → 📘 Build mẫu bấm Tải lại, rồi chọn lại)') + (NH.heDp && NH.he.length ? ' (phái không dồn vào hệ nào, lấy 2 hệ nhiều nhất)' : '') + ' · thể chất ' + (NH.tc.length ? NH.tc.join('; ') : 'giữ trống') + (NH.tcDp ? ' (không thể chất nào cộng riêng cho phái này, lấy loại mạnh chung: tu nhanh, bền)' : '') + (typeof NH.tlTc === 'number' && NH.tc.length ? ' · tỉ lệ gốc ra một trong các thể chất này ~' + Math.round(NH.tlTc * 100) + '%' : '') + (NH.pham ? ' · linh căn ' + NH.pham.join(', ') + (typeof NH.tlLc === 'number' ? ' (ra đúng phẩm + hệ ~' + (NH.tlLc * 100 < 10 ? (NH.tlLc * 100).toFixed(1).replace('.', ',') : Math.round(NH.tlLc * 100)) + '%)' : '') : '') + (NH.muc ? ' · mức: ' + NH.muc : '') + (NH.tuMin ? ' · tu vi/năm ≥ ' + num(NH.tuMin, 1) + ' (95% mức thấp nhất của các cặp phẩm × thể chất đã chọn, theo chỉ số hiện tại)' : '') + (typeof NH.pTong === 'number' ? (() => { const p = NH.pTong; if (!(p > 0)) return ' · ⚠ không có tổ hợp nào ra được: chỉnh tay bên dưới'; return ' · cả hai cùng đạt ~' + (p * 100 < 0.01 ? (p * 100).toFixed(4).replace('.', ',') : p * 100 < 1 ? (p * 100).toFixed(2).replace('.', ',') : Math.round(p * 100)) + '% → trung bình ~' + num(Math.ceil(1 / Math.max(p, 1e-6))) + ' lần thử, chưa tính tu vi/năm (ước tính ở nấc linh căn thấp nhất, bấm Ước tính tỉ lệ để có số thật); Thử tối đa = 0 (không giới hạn, bấm Chạy roll lần nữa để dừng)'; })() : '') + (NH.tong ? ' · tông khởi đầu cùng phái' : '') + '. Có thể chỉnh tay ở Yêu cầu chi tiết để nới.'
              : 'Mod tự điền linh căn, thể chất và tu vi/năm hợp nhất với đường đó. Tổ hợp càng hiếm thì roll càng lâu.'),
            NH ? null : giaiThich('Chạm một hướng tu: mod điền hệ linh căn (theo hệ món trong build mẫu của phái, vì ô kinh mạch mang màu linh căn và mảnh đúng màu mạnh ×1,30) và thể chất có đặc tính hợp phái (cộng uy hệ, kiếm cốt, thiết cốt, ép ô, phản phệ tà công…). Chọn tổ hợp tốt nhất mà game ra được: phẩm linh căn tu nhanh nhất hợp hệ (Thiên / Biến dị), thể chất tốt nhất, tu vi/năm tối thiểu theo tổ hợp đó. Không giới hạn số lần thử, roll có thể rất lâu.'),
            NH ? el('div', S.sub + ';color:#a56a00', '⚠ Chọn nhanh đặt Thử tối đa = 0 (không giới hạn): roll chạy tới khi đạt, có thể rất lâu. Muốn giới hạn thì sửa ô Thử tối đa bên dưới.') : null);
          b.append(g); }
}
