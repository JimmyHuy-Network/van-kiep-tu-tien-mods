// Opt-in: node --test tests/dot-pha-cli-live.cjs
// Only disposable synthetic saves from the official game. Never takes a user file.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const {mkdtemp,writeFile,readFile,rm,readdir}=require('node:fs/promises');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {gameUrl,browserFor}=require('./v8-support.cjs');

const realm=process.env.DOT_PHA_KET_DAN==='1'?2:1;
const digest=data=>createHash('sha256').update(data).digest('hex');

async function fixtures(t){
  const browser=await browserFor(t);
  async function clean() {
    const context=await browser.newContext({locale:'vi-VN',viewport:{width:960,height:870}});
    await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(gameUrl).origin?r.continue():r.abort());
    const page=await context.newPage();
    assert((await page.goto(gameUrl,{waitUntil:'domcontentloaded',timeout:45000})).ok());
    const enter=page.getByRole('button',{name:'Vào game',exact:true});
    const start=page.getByRole('button',{name:'Khởi đầu',exact:true});
    await enter.or(start).first().waitFor({timeout:35000});
    if(await enter.isVisible()) await enter.click();
    const skip=page.getByText('Bỏ qua',{exact:true}).first();
    await skip.or(start).first().waitFor({timeout:35000});
    if(await skip.isVisible()) await skip.click();
    await start.click({timeout:20000});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:30000});
    return {page,context};
  }
  const {page,context}=await clean();
  try{
    const blocked=await page.evaluate(()=>{
      const nv=game.state.run.nhanVat;
      nv.ten='SyntheticCanary007';
      nv.canhGioi=1;
      nv.tieuCanhGioi=0;
      nv.tuVi=0;
      return game.exportSave();
    });
    await page.evaluate(realm=>{
      const nv=game.state.run.nhanVat;
      nv.canhGioi=realm;
      if(realm===2) nv.phamChat={2:'thuong'};
      nv.tieuCanhGioi=3;
      nv.tuVi=100000;
      nv.thuongThe=0;
      Object.assign(nv.chiSo,{ngo_tinh:70,dao_tam:95,can_cot:60,tam_ma:0});
      game.dotPha();
    },realm);
    await page.getByRole('button',{name:/^Xung kích \(/}).first().waitFor({timeout:15000});
    const ready=await page.evaluate(()=>game.exportSave());
    for (const s of [blocked,ready]) assert(typeof s==='string' && s.length>100);
    assert(digest(ready)!==digest(blocked));
    return {blocked,ready};
  } finally {
    await context.close();
    await browser.close();
  }
}

test('Đột phá: kiểm tra save thử ở tiến trình npm riêng', {timeout:600000},async t=>{
  const dir=await mkdtemp(join(tmpdir(),'dp-cli-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const file=join(dir,'thử đột phá.txt');
  const {blocked,ready}=await fixtures(t);
  console.log('Native exports ready');
  async function run(label,save,...args){
    await writeFile(file,save,{mode:0o600});
    let code=0,stdout,stderr;
    try{
      ({stdout,stderr}=await promisify(execFile)('npm',
        ['run','--silent','dot-pha:thu','--',file,...args],
        {cwd:join(__dirname,'..'),timeout:150000,encoding:'utf8'}));
    }catch(err){
      if(!Number.isInteger(err.code)) throw Error('Không chạy được npm hoặc quá thời gian kiểm thử');
      ({code,stdout,stderr}=err);
    }
    // Avoid exposing the file or native payload even on assertion failures.
    assert(digest(await readFile(file))===digest(save),'Save đầu vào đã thay đổi');
    assert((await readdir(dir)).length===1,'Có tệp mới cạnh save');
    const output=stdout+stderr;
    for(const secret of [file,dir,save.slice(0,80),save.slice(-80),'SyntheticCanary007'])
      assert(!output.includes(secret),'Đầu ra chứa dữ liệu riêng');
    let data;
    try { data=JSON.parse(stdout.trim()||stderr); }
    catch { throw Error(label+' không trả về JSON (exit '+code+', stdout='+stdout.length+', stderr='+stderr.length+')'); }
    console.log(label,code,data.trangThai,data.lyDo||data.tuongThich||'');
    return {code,data};
  }
  async function stopped(label,save,...args){
    const {code,data}=await run(label,save,...args);
    assert.equal(code,2);
    assert.equal(data.trangThai,'dung');
    const reason={
      'wrong confirmation': /Mã xác nhận không khớp/,
      'not ready': /màn Xung kích/,
      'invalid input': /không nhập được/,
      'short timeout': /thời hạn/
    };
    assert.match(data.lyDo,reason[label]);
    assert(!('ketQua' in data || 'maXacNhan' in data));
  }
  const probe=await run('preview',ready);
  assert.equal(probe.code,0);
  assert.equal(probe.data.trangThai,'kiem-tra');
  assert.equal(probe.data.phienBan,'0.3.4');
  assert(probe.data.cauHinh.summary.some(line=>/t[ỉỷ] lệ thành công/i.test(line)));
  assert(!('ketQua' in probe.data));
  const token=probe.data.maXacNhan;
  assert(typeof token==='string' && /^[a-f0-9]{64}$/.test(token));
  const other=(token[0]==='a'?'b':'a')+token.slice(1);
  await stopped('wrong confirmation',ready,'--xac-nhan',other);
  const result=await run('confirmed',ready,'--xac-nhan',token);
  assert.equal(result.data.trangThai,'ket-qua-chay-thu');
  assert(['khop','lech'].includes(result.data.tuongThich));
  assert.equal(result.code,result.data.tuongThich==='khop'?0:3);
  assert(Array.isArray(result.data.ketQua) && result.data.ketQua.length===2);
  const [first,second]=result.data.ketQua;
  assert.equal(result.data.tuongThich,JSON.stringify(first)===JSON.stringify(second)?'khop':'lech');
  for(const trial of result.data.ketQua){
    assert(trial.namDaQua>0);
    if(trial.ketQua==='thanh'){
      assert.equal(trial.canhGioi,realm+1);
      assert.match(trial.tenKetQua,realm===1?/Trúc Cơ/:/Kết Đan/);
      assert(typeof trial.pham==='string' && trial.pham.length>0);
    }else{
      assert.equal(trial.ketQua,'bai');
      assert.equal(trial.tenKetQua,null);
      assert.equal(trial.pham,null);
    }
  }
  // Reuse the path with a different native export. No earlier state may leak into it.
  await stopped('not ready',blocked);
  await stopped('invalid input','SyntheticCanary007-invalid-save');
  await stopped('short timeout',ready,'--timeout-ms','1');
});
