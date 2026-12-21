const {readFile, stat} = require('node:fs/promises');
const {createHash} = require('node:crypto');
const {parseArgs} = require('node:util');
const {chromium} = require('playwright');

const site = 'https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev';
const version = '0.3.4';
const asset = '/assets/index-CqShgQtB.js';
const assetHash = 'e91e2d01e3e0237c71955319b98dfcab9d9a8a045f710f7ba513809a6a4d04f3';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const plain = value => JSON.stringify(value);

class Stop extends Error {}
function requireKnown(ok, message) { if (!ok) throw new Stop(message); }

async function start(browser, timeout) {
  const context = await browser.newContext({locale:'vi-VN', serviceWorkers:'block'});
  context.setDefaultTimeout(timeout);
  await context.route('**/*', route =>
    new URL(route.request().url()).origin === site && route.request().method()==='GET'
      ? route.continue() : route.abort());
  await context.routeWebSocket('**/*', socket => socket.close());
  const page = await context.newPage();
  const bundle = page.waitForResponse(r => r.url()===site+asset, {timeout})
    .then(async r => r.ok() && hash(await r.body())===assetHash).catch(()=>false);
  const response = await page.goto(site, {waitUntil:'domcontentloaded',timeout});
  requireKnown(response?.ok() && new URL(page.url()).origin===site, 'Không mở được game chính thức.');
  requireKnown(await bundle, 'Bundle game chưa được hỗ trợ, dừng trước khi nhập save.');
  const enter = page.getByRole('button',{name:'Vào game',exact:true});
  const startLife = page.getByRole('button',{name:'Khởi đầu',exact:true});
  await enter.or(startLife).first().waitFor();
  if (await enter.isVisible()) await enter.click();
  const skip = page.getByText('Bỏ qua',{exact:true}).first();
  await skip.or(startLife).first().waitFor();
  if (await skip.isVisible()) await skip.click();
  await startLife.click();
  await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat);
  // The imported bytes only enter a fully offline disposable context.
  await context.route('**/*', route => route.abort());
  await context.setOffline(true);
  requireKnown(await page.evaluate(()=>navigator.onLine===false), 'Không xác nhận được context ngoại tuyến.');
  return page;
}

async function importCopy(page, save) {
  const ok = await page.evaluate(async bytes => {
    try { return !(await game.importSave(bytes)); } catch { return false; }
  }, save);
  requireKnown(ok, 'Game không nhập được tệp save.');
}

const popup = page => page.getByRole('dialog',{name:/^Xung kích /});
const action = page => popup(page).getByRole('button',{name:/^Xung kích \(\d+%\)$/});

const resultLine = /^(?:Đột phá (?:thành công|thất bại|hỏng)|Phá quan, thành )/i;
const interruptLine = /(?:Đang xung kích thì bên ngoài có động|khí tức rối loạn một nhịp|trong thức hải hiện lên)/i;
async function snapshot(page) {
  return page.evaluate(({pattern,interrupt})=>{
    const run=game.state.run, nv=run?.nhanVat;
    if (!run || !nv) return null;
    const result=new RegExp(pattern,'i');
    const interrupted=new RegExp(interrupt,'i');
    const text=document.body.innerText.split('\n').map(s=>s.trim());
    return {
      life:run.kiep, time:run.nam, realm:nv.canhGioi, stage:nv.tieuCanhGioi, location:run.viTri,
      age:nv.tuoi, cultivation:nv.tuVi, injury:nv.thuongThe,
      grades:nv.phamChat||{}, pending:run.active?.waiting?.kind || null, ended:!!run.ketThuc,
      lines:text.filter(s=>result.test(s)), interruptions:text.filter(s=>interrupted.test(s)),
    };
  }, {pattern:resultLine.source,interrupt:interruptLine.source});
}

async function prepare(page) {
  const base = await snapshot(page);
  requireKnown(base?.pending==='dot_pha' && !base.ended && await action(page).count()===1,
    'Save phải được xuất ngay tại màn Xung kích đang chờ xác nhận.');
  requireKnown(Number.isInteger(base.realm) && base.realm>=0 && base.realm<=2,
    'Bản thử hỗ trợ Luyện Khí, Trúc Cơ và Kết Đan. Dừng trước nhánh có thể cần xử lý tâm ma.');
  requireKnown(await action(page).isVisible() && await action(page).isEnabled(),
    'Nhân vật chưa đủ điều kiện xung kích.');
  const config = await popup(page).evaluate(dialog=>{
    const summary = dialog.innerText.split('\n').map(x=>x.trim()).filter(x=>
      /^(Xung kích |Tỉ lệ thành công|Tỷ lệ thành công|Nếu bị quấy|Phẩm chất nếu thành|Thiêu đốt thọ nguyên|Cầu phẩm|Trúc Cơ Đan)/i.test(x));
    const controls = [...dialog.querySelectorAll('input,select,[aria-haspopup="listbox"],[role="checkbox"],[role="radio"],[aria-pressed]')]
      .filter(el=>el.getClientRects().length).map(el=>{
        const label=el.labels?.[0]?.innerText || el.closest('label')?.innerText ||
          el.getAttribute('aria-label') || el.innerText || '';
        const group=el.closest('fieldset')?.querySelector('legend')?.innerText.trim() || null;
        const choice=el.tagName==='SELECT' ? el.selectedOptions[0]?.textContent :
          el.getAttribute('aria-haspopup')==='listbox' ? el.querySelector('.ui-select-label')?.textContent : null;
        return {group,label:label.trim().replace(/\s+/g,' '),value:choice?.trim()||null,
          selected:typeof el.checked==='boolean' ? el.checked :
            (el.getAttribute('aria-checked') || el.getAttribute('aria-pressed'))==='true',
          disabled:!!el.disabled};
      });
    return {summary, controls};
  });
  requireKnown(config.summary.some(line=>/tỉ lệ thành công|tỷ lệ thành công/i.test(line)),
    'Không xác minh được màn và lựa chọn xung kích đã nhập.');
  requireKnown(!(await popup(page).innerText()).split('\n').some(line=>/^Tâm ma\s*:/i.test(line)),
    'Lần thử cần xử lý tâm ma. Dừng trước khi bấm.');
  return {base,config};
}

function resultOf(before, after) {
  requireKnown(after && !after.pending && !after.ended && after.life===before.life &&
    Number.isFinite(after.time) && after.time>before.time,
  'Lần thử bị gián đoạn, kiếp kết thúc hoặc cần lựa chọn. Không xác định kết quả.');
  requireKnown(!(after.interruptions||[]).some(line=>!(before.interruptions||[]).includes(line)),
    'Xung kích có biến cố chen ngang. Không xác định kết quả từ ca này.');
  const older = new Set(before.lines);
  const lines = after.lines.filter(line=>!older.has(line));
  const success = after.realm===before.realm+1 && lines.some(line=>/^(Đột phá thành công|Phá quan, thành )/i.test(line));
  const failure = after.realm<=before.realm && lines.some(line=>/^Đột phá (thất bại|hỏng)/i.test(line));
  requireKnown(success || failure, 'Không nhận diện được kết quả mới của lần xung kích.');
  const grade = after.grades[after.realm];
  const gradeId = success && typeof grade==='string' && /^[a-z][a-z0-9_.-]{0,35}$/.test(grade) ? grade : null;
  // Only read the achievement line. The conditional grade range is never a result.
  const achieved = success ? lines.map(line=>
    /^(?:Đột phá thành công! Bước vào |Phá quan, thành )((?:Luyện Khí|Trúc Cơ|Kết Đan)[\p{L}\p{M}\d ,()\-–]{0,100})(?=\.|$)/iu.exec(line)?.[1]?.trim()
  ).find(Boolean) : null;
  requireKnown(!success || (achieved && (after.realm===1 || gradeId)),
    'Đã đổi cảnh giới nhưng chưa đọc được phẩm hoặc tên phẩm thực tế.');
  return {ketQua:success?'thanh':'bai',canhGioi:after.realm,tang:after.stage,
    pham:gradeId,tenKetQua:achieved||null,namSau:after.time,namDaQua:Number((after.time-before.time).toFixed(6)),
    thuongThe:after.injury,tuVi:after.cultivation};
}

async function clickOnce(page, prepared, timeout) {
  requireKnown(plain(await prepare(page))===plain(prepared), 'Trạng thái hoặc lựa chọn đã đổi trước khi bấm.');
  await action(page).click();
  const before = prepared.base;
  await page.waitForFunction(({year,life,lines,pattern})=>{
    const r=game.state.run;
    if (!r || r.kiep!==life || r.ketThuc) return true;
    if (!(r.nam>year)) return false;
    if (r.active?.waiting) return true;
    const result=new RegExp(pattern,'i');
    return document.body.innerText.split('\n').map(s=>s.trim())
      .some(line=>result.test(line) && !lines.includes(line));
  },{year:before.time,life:before.life,lines:before.lines,pattern:resultLine.source},{timeout});
  return resultOf(before,await snapshot(page));
}

async function main() {
  let args;
  try {
    args = parseArgs({allowPositionals:true,options:{
      'xac-nhan':{type:'string'},'timeout-ms':{type:'string',default:'45000'},help:{type:'boolean'}
    }});
  } catch { throw new Stop('Tham số không hợp lệ. Xem --help.'); }
  if (args.values.help) {
    console.log('npm run --silent dot-pha:thu -- <save đã xuất> [--xac-nhan <mã>] [--timeout-ms <10000–120000>]');
    return;
  }
  const [file] = args.positionals, timeout=Number(args.values['timeout-ms']);
  const confirmation=args.values['xac-nhan'];
  requireKnown(args.positionals.length===1 && Number.isInteger(timeout) && timeout>=10000 && timeout<=120000 &&
    (confirmation===undefined || /^[a-f0-9]{64}$/.test(confirmation)),
  'Cần một tệp save, mã xác nhận hợp lệ nếu có và thời hạn từ 10000 đến 120000 ms.');
  let original;
  try {
    const meta=await stat(file);
    requireKnown(meta.isFile() && meta.size>0 && meta.size<=16*1024*1024, 'Tệp save phải từ 1 byte tới 16 MiB.');
    original=await readFile(file);
    requireKnown(original.length>0 && original.length<=16*1024*1024, 'Tệp save phải từ 1 byte tới 16 MiB.');
  } catch(error) { if(error instanceof Stop) throw error; throw new Stop('Không đọc được tệp save.'); }
  const checksum=hash(original);
  const save=original.toString('utf8');
  let browser, output;
  try {
    browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
    const pages=await Promise.all([start(browser,timeout),start(browser,timeout)]);
    await Promise.all(pages.map(page=>importCopy(page,save)));
    const checks=await Promise.all(pages.map(prepare));
    requireKnown(plain(checks[0])===plain(checks[1]), 'Hai bản nhập không khớp kiếp, trạng thái hoặc lựa chọn.');
    const code=hash(plain([checksum,assetHash,checks[0]]));
    if (!confirmation) {
      output={trangThai:'kiem-tra',phienBan:version,cauHinh:checks[0].config,maXacNhan:code};
    } else {
      requireKnown(code===confirmation, 'Mã xác nhận không khớp tệp, phiên bản hoặc lựa chọn. Chạy lại bước kiểm tra.');
      // Run A first. B must still pass the complete preflight before it can act.
      const values=[];
      for (const [i,page] of pages.entries()) {
        try { values.push(await clickOnce(page,checks[i],timeout)); }
        catch (error) {
          values.push({ketQua:'khong-xac-dinh',
            lyDo:error instanceof Stop ? error.message : 'Không đọc được kết quả hoặc hết thời hạn.'});
        }
      }
      const complete=values.every(result=>result.ketQua!=='khong-xac-dinh');
      const matched=complete && plain(values[0])===plain(values[1]);
      output={trangThai:'ket-qua-chay-thu',nhan:'Kết quả chạy thử',phienBan:version,
        tuongThich:complete ? (matched?'khop':'lech') : 'chua-xac-dinh',ketQua:values};
      if (!matched) process.exitCode=complete?3:2;
    }
  } finally {
    try {
      await browser?.close();
    } finally {
      const same=await readFile(file).then(bytes=>hash(bytes)===checksum,()=>false);
      requireKnown(same, 'Tệp nguồn đã đổi hoặc không còn đọc được. Không trả kết quả.');
    }
  }
  console.log(plain(output));
}

if (require.main===module) main().catch(error=>{
  process.exitCode=2;
  console.error(plain({trangThai:'dung',lyDo:error instanceof Stop?error.message:
    'Không tải được game hoặc hết thời hạn kiểm tra. Kiểm tra Chromium, mạng và phiên bản.'}));
});
module.exports={resultOf};
