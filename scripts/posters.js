const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const {chromium}=require('playwright'),data=require('../docs/experience-data');
const load=file=>'data:image/svg+xml;base64,'+fs.readFileSync('docs/'+file+'.svg').toString('base64');
async function render(){
 fs.mkdirSync('docs/share',{recursive:true});
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1200,height:630}});
 for(const lang of ['zh','en'])for(const [id,x] of Object.entries(data)){
  const cn=lang==='zh',t=s=>s.split('|')[+cn],life=x.mode==='life';
  const address='https://jiuerni.github.io/workskills-ai/'+lang+'/experience/'+id+'/';
  const qr=execFileSync(process.env.PYTHON||'python',['-c','import segno,sys;print(segno.make_qr(sys.argv[1],error="m").png_data_uri(scale=4))',address],{encoding:'utf8'}).trim();
  await page.setContent(`<!DOCTYPE html><html lang="${lang}"><meta charset=utf-8>
  <style>
   *{box-sizing:border-box}
   body{margin:0;color:#1e2041;font-family:"Segoe UI","Microsoft YaHei",sans-serif;--ink:${life?'#086d57':'#6140c8'};--paper:${life?'#e3f7ea':'#edeaff'};background:radial-gradient(ellipse at 91% 5%,#ffedcb 0,transparent 43%),var(--paper)}
   main{width:1200px;height:630px;padding:46px 50px;display:flex;gap:32px}
   section{width:765px;display:flex;flex-direction:column}
   header{display:flex;align-items:center;gap:13px;font-size:29px;font-weight:700;letter-spacing:-1px}
   header img{width:46px}i{font-style:normal;color:var(--ink)}
   header b{font-size:19px;background:#ffffffaa;border-radius:30px;padding:8px 18px;color:var(--ink);margin-left:12px;letter-spacing:0}
   h1{margin:26px 0 20px;font-weight:750;font-size:51px;letter-spacing:-1px;text-wrap:balance;line-height:1.23}
   .steps{background:#ffffffdf;padding:14px 26px;border-radius:25px;box-shadow:0 6px 26px #5045870a;display:flex;flex-direction:column;justify-content:space-evenly;flex:auto}
   p{margin:0;display:flex;align-items:center;gap:20px;line-height:1.56;font-size:24px;padding:11px 0}
   p+p{border-top:1px solid #dedeea}
   p b{border-radius:12px;font-size:20px;text-align:center;color:var(--ink);width:43px;flex:none;line-height:43px;background:var(--paper)}
   aside{display:flex;flex-direction:column;align-items:center;justify-content:space-between;width:305px}
   .cat{width:342px;margin-top:14px}.qr{background:#fff;padding:12px 25px 17px;border-radius:26px;text-align:center;font-weight:650;line-height:1.6;font-size:20px;width:283px;color:var(--ink)}
   .qr img{display:block;margin:0 auto 3px;image-rendering:pixelated}small{display:block;font-size:16px;color:#65647d;font-weight:450}
  </style>
  <main><section><header><img src="${load('mark')}"><span>WorkSkills <i>AI</i></span><b>${cn?life?'生活 · 三步练习':'办公 · 三步练习':life?'Life • 3 steps':'Work • 3 steps'}</b></header>
  <h1>${t(x.title)}</h1><div class="steps">${x.steps.map((s,i)=>`<p><b>0${i+1}</b>${t(s)}</p>`).join('')}</div></section>
  <aside><img class=cat src="${load('studio/'+(life?'holiday':'companion'))}"><div class=qr><img src="${qr}">${cn?'扫码试一遍，带走技能卡':'Scan to try & save'}<small>${cn?'免费 · 不用注册':'Free · No sign-up'}</small></div></aside></main></html>`);
  const valid=await page.evaluate(()=>{
   const box=document.querySelector('section'),title=document.querySelector('h1'),row=document.querySelector('.steps');
   for(let n=50;title.offsetHeight>102&&n>37;n--)title.style.fontSize=n+'px';
   for(let n=23;row.getBoundingClientRect().bottom>588&&n>=18;n--)for(const item of document.querySelectorAll('p'))item.style.fontSize=n+'px';
   return box.scrollHeight<=box.clientHeight+4&&document.querySelector('.qr').getBoundingClientRect().bottom<620;
  });
  if(!valid)throw Error('poster overflow '+lang+' '+id);
  await page.screenshot({path:'docs/share/'+lang+'-'+id+'.png'});
 }
 }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1});
