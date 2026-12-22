/* Phân biệt thay đổi DOM của game với thay đổi do chính mod vẽ. Các bộ theo dõi toàn trang chỉ cần chạy khi game đổi màn;
   nếu không, mỗi lần mod vẽ lại cửa sổ của mình lại kéo theo một lượt quét cả trang. */
const HUY_NUT_MOD = '[class^="htt-"],[class*=" htt-"],[id^="htt-"],[data-htt-chip],[data-htt-ly],[data-htt-danchip],[data-htt-dly],[data-htt-khoaly]';
/* Ô chữ game hiện khi rê chuột: gắn rồi gỡ ở mỗi món đi qua, không có gì cho mod đọc. */
const HUY_BO_QUA = HUY_NUT_MOD + ',.ui-hover-tip';
function huyKhongXet(node) {
  const e = node.nodeType === 1 ? node : node.parentElement;
  return !!e && !!e.closest(HUY_BO_QUA);
}
function huyDomGame(records) {
  for (const r of records) {
    if (huyKhongXet(r.target)) continue;
    for (const list of [r.addedNodes, r.removedNodes]) for (const n of list) {
      /* chữ rời đã gỡ ra không còn cha: coi là của game cho chắc */
      if (!huyKhongXet(n)) return true;
    }
  }
  return false;
}
/* Nhãn đứng riêng (Mua, Đổi, Nộp, Bán) ngoài cửa sổ mod. Đi theo nút chữ thay vì đọc textContent của mọi div trên trang. */
function huyNhanRieng(labels) {
  const found = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.data.length > 40 || !labels.has(n.data.trim().toLowerCase())) continue;
    const e = n.parentElement;
    if (e && e.childElementCount === 0 && e.matches('button,[role="tab"],a,div,span') && labels.has(e.textContent.trim().toLowerCase())
      && !e.closest('.htt-root,.htt-win,[data-htt-skip]') && !(WIN.el && WIN.el.contains(e))) found.push(e);
  }
  return found;
}
