// V8_KM_BASELINE_ZIP=/path/to/main.zip node --test tests/v8-km-preview-position-live.cjs
// V8_KM_VIEWPORT=desktop chọn 1280×900. Mặc định đo Chromium cảm ứng 390×844.
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {installedGame} = require('./v8-game-fixture.cjs');
const {zipPath} = require('./v8-support.cjs');
const {tran} = require('../data/build-mauV2.json');

const fixture = {
  bag:tran.kiem[2].mon.slice(0, 5).map(([id]) => id),
  grid:['item.thiet_kiem'],
  cfg:{
    nhom:'tl', sub:{g_tl:'km'}, daChao:'8.12.12', fabPos:{x:12,y:15},
    kmMauBo:{0:'phai:kiem'}, kmKieu:'nhanh', kmTuDong:false, kmBuildTuDong:false,
    khoaBo:false, khoaBuild:false, mauRepo:false, tuDongBo:false,
  },
};

function measure(root) {
  return root.evaluate(el => {
    const pane = el.closest('.htt-body, .mod-panel');
    const box = pane.getBoundingClientRect();
    const tabs = el.querySelector('.htt-muc-thanh').parentElement.getBoundingClientRect();
    const nav = (el.closest('.htt-win') || el).querySelector('.htt-nav')?.getBoundingClientRect();
    const top = Math.max(0, box.top + pane.clientTop, tabs.bottom);
    const bottom = Math.min(innerHeight, box.top + pane.clientTop + pane.clientHeight);
    const describe = name => {
      const button = [...el.querySelectorAll('button')].find(node => node.textContent.trim() === name);
      if (!button) return null;
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
      const bottomBar = nav && nav.right > rect.left && nav.left < rect.right && nav.top >= top
        ? Math.min(bottom, nav.top) : bottom;
      return {
        visible:rect.height > 0 && rect.top >= top - 1 && rect.bottom <= bottomBar + 1,
        hit:button.contains(document.elementFromPoint(x,y)),
        toFull:Math.max(0, Math.ceil(rect.bottom - bottomBar), Math.ceil(top - rect.top)),
      };
    };
    return {
      scrollTop:pane.scrollTop, maxScroll:pane.scrollHeight - pane.clientHeight,
      overflow:pane.scrollWidth - pane.clientWidth, apply:describe('✓ Áp dụng'), cancel:describe('Hủy'),
    };
  });
}

async function openHost(page, host) {
  if (host === 'fab') {
    await page.locator('.htt-fab').focus();
    await page.keyboard.press('Enter');
    return page.locator('.htt-win .htt-root');
  }
  await page.keyboard.press('o');
  await page.getByRole('button',{name:/(?:^|\s)Mods(?:\s|$)/i}).first().dispatchEvent('click');
  await page.getByText('Hỗ Trợ Tân Thủ (bản Huy V8)8.12.12',{exact:true}).first().dispatchEvent('click');
  await page.getByRole('button',{name:'Mở Hộ Đạo',exact:true}).dispatchEvent('click');
  return page.getByRole('dialog',{name:'Hộ Đạo',exact:true}).locator('.htt-root');
}

async function tapStart(page, root, locator, mobile) {
  const target = () => locator.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    return {x,y,hit:node.contains(document.elementFromPoint(x,y))};
  });
  let hit = await target();
  if (!hit.hit) {
    await locator.evaluate(node => node.scrollIntoView({block:'center'}));
    hit = await target();
  }
  assert(hit.hit, 'Nút tính phải nhận được chạm');
  const trigger = await measure(root);
  if (mobile) await page.touchscreen.tap(hit.x, hit.y);
  else await page.mouse.click(hit.x, hit.y);
  return trigger;
}

async function run(file, variant, mobile) {
  const installed = await installedGame(file,{character:fixture});
  const results = {};
  try {
    const viewport = mobile ? {width:390,height:844} : {width:1280,height:900};
    const {page,close,gameVersion} = await installed.boot({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    try {
      const snapshot = () => page.evaluate(() => JSON.stringify(game.state.run));
      for (const host of ['fab','native']) {
        const root = await openHost(page, host);
        const mode = root.getByRole('combobox',{name:'Chế độ Tự xếp'});
        await mode.waitFor();
        for (const kind of ['tot','mau']) {
          if (kind === 'tot' || variant === 'before') await mode.selectOption(kind);
          const apply = root.getByRole('button',{name:'✓ Áp dụng',exact:true});
          const cancel = root.getByRole('button',{name:'Hủy',exact:true});
          const unchanged = root.getByText(/Cách đang xếp (?:đã|vẫn) tốt nhất/).first();
          const start = kind === 'tot' ? root.locator('[data-htt-km-run-best]') : root.getByRole('button',{name:'Xếp theo mẫu',exact:true});
          const state = await snapshot();
          const trigger = await tapStart(page, root, start, mobile);
          await apply.or(unchanged).first().waitFor({timeout:85000,state:'attached'});
          // Đọc vị trí thật ngay khi có kết quả, trước mọi thao tác cuộn hoặc Hủy.
          const preview = await measure(root);
          assert.equal(await snapshot(),state,'Xem trước giữ nguyên save thử');
          results[host + '/' + kind] = preview;
          console.log(JSON.stringify({variant,gameVersion,zip:installed.sha,viewport,host,kind,trigger,preview}));
          if (preview.apply) {
            assert(preview.cancel);
            await cancel.dispatchEvent('click');
            await apply.waitFor({state:'hidden'});
          } else assert(await unchanged.isVisible(),'Bộ giải báo đã tốt nhất khi không có nút Áp dụng');
          assert.equal(await snapshot(),state,'Hủy giữ nguyên save thử');
        }
        const closeButton = host === 'fab'
          ? page.locator('.htt-win').getByRole('button',{name:'Đóng mod',exact:true})
          : page.getByRole('dialog',{name:'Hộ Đạo',exact:true}).getByRole('button',{name:'Đóng',exact:true});
        await closeButton.dispatchEvent('click');
        await root.waitFor({state:'hidden'});
      }
      assert.deepEqual(page.errors,[]);
      return results;
    } finally { await close(); }
  } finally { installed.dispose(); }
}

test('Vị trí Áp dụng và Hủy ngay sau xem trước trên hai host', {timeout:480000}, async () => {
  const baseline = process.env.V8_KM_BASELINE_ZIP;
  assert(baseline,'Cần ZIP baseline từ main');
  const mobile = process.env.V8_KM_VIEWPORT !== 'desktop';
  const before = await run(baseline,'before',mobile);
  const after = await run(process.env.V8_TEST_ZIP || zipPath,'after',mobile);
  for (const key of Object.keys(after)) {
    assert(after[key].overflow <= 1,key + ' · tràn ngang');
    for (const button of ['apply','cancel']) {
      const previous = before[key][button], current = after[key][button];
      if (previous && current) assert(current.toFull <= previous.toFull,key + ' · ' + button);
      if (current?.visible) assert(current.hit,key + ' · tâm nút bị che');
    }
  }
});
