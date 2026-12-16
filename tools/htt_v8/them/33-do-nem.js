/* 7.2.4: hàm dò CHỈ ĐỌC cho luật bỏ chạy ném đồ (autoFlee của gốc + vá 'bỏ chạy: giữ món bộ / build').
   window.__HTT_NEM(gia) → nếu phải ném đồ trị giá `gia` linh thạch (mặc định: cả túi) thì mod ném những món nào, món nào được giữ và vì sao.
   Cùng bộ lọc với autoFlee: bỏ món khóa / bộ kinh mạch / build, giá ≤ 0, phẩm ≥ 5, thuốc, lệnh bài; ném món rẻ trước. Không gọi hành động nào của game. */
function huyNemXem(gia) { const c = safe(() => G().readCtx(), null) || ctxNow(); if (!c) return { loi: 'chưa vào kiếp' }; const nv = c.run.nhanVat; const t = c.run.tran;
  const tui = (t && t.ta && t.ta.tui) || nv.tuiDo || {}; const khoa = new Set(nv.lockedItems || []); const bo = new Set(safe(() => [...boMon(nv).keys()], []) || []); const bd = new Set([...(safe(() => buildIdsGiu(), []) || []), ...(safe(() => [...huyGiuThem(c).keys()], []) || [])]);
  const locked = new Set([...khoa, ...bo, ...bd]); const giu = []; const L = [];
  for (const [id, n0] of Object.entries(tui)) { const n = Math.floor(Number(n0) || 0); if (n <= 0) continue; const it = c.content.items.get(id); if (!it) continue;
    const ly = khoa.has(id) ? 'đã khóa' : bo.has(id) ? 'thuộc bộ kinh mạch' : bd.has(id) ? 'thuộc build' : null; if (ly) { giu.push(it.ten + ' (' + ly + ')'); continue; }
    if (it.gia > 0 && (it.pham_cap ?? 2) < 5 && !it.thuoc && it.loai !== 'lenh_bai') L.push({ id, n, it }); }
  L.sort((p, q) => (huyNemSau(c, p.id) - huyNemSau(c, q.id)) || p.it.gia - q.it.gia); const can = Number(gia) > 0 ? Number(gia) : L.reduce((s, x) => s + x.n * x.it.gia, 0); let val = 0; const nem = [];
  for (const x of L) { if (val >= can) break; const k = Math.min(x.n, Math.ceil((can - val) / x.it.gia)); val += k * x.it.gia; nem.push(x.it.ten + ' ×' + k + (huyNemSau(c, x.id) ? ' (đồ cần giữ, ném sau cùng)' : '')); }
  const lo = nem.filter((s) => [...bo, ...bd].some((id) => s.startsWith((c.content.items.get(id) || {}).ten + ' ×')));
  return { ban: VER, trong_tran: !!t, gia_gia_dinh: can, se_nem: nem, du_tien: val >= can, giu_lai: giu, so_mon_bo: bo.size, so_mon_build: bd.size, LOI_nem_mon_bo_build: lo }; }
HUY_KHOI.push(() => { safe(() => { window.__HTT_NEM = (gia) => huyNemXem(gia); }); });
/* 1 = món "đồ đang cần" theo giuChac của gốc (chữa thương, vật theo kiếp, đan đột phá…): khi bỏ chạy ném sau mọi món khác */
function huyNemSau(c, id) { const vk = new Set(safe(() => TT.state().meta.vatTheoKiep, null) || []); return safe(() => (giuChac(c, id, vk) ? 1 : 0), 0) || 0; }
