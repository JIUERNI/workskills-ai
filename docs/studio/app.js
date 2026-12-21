'use strict';
(()=>{
 const cn=document.documentElement.lang.startsWith('zh'),t=s=>s.split('|')[+cn]??s.split('|')[0],$=id=>document.getElementById(id);
 const db=StudioData,po='po-confirmation-check';
 const choices={
  'stock-gap':['Inventory|库存够吗','Stock|库存','Reserved|预留','Demand|需求',[42,9,34],'Check inventory|库存够不够'],
  'quote-math':['Quote|报价对吗','Units|件数','Unit (cents)|单价（分）','Total (cents)|合计（分）',[12,850,9600],'Check a quote total|复算报价合计'],
  'reply-deadline':['Response time|客服超时','Received (min)|收到（分）','Replied (min)|回复（分）','Limit (min)|时限（分）',[625,655,30],'Check reply deadlines|工单回复超时了吗'],
  'click-target':['CTR|广告达标','Clicks|点击','Impressions|展示','Target (%)|目标（%）',[29,1000,3],'Check click-through rate|广告点击率达标了吗'],
  [po]:['Order|采购回单',null,null,null,null,'Compare a purchase order with a reply|核对采购单和供应商回单']
 };
 const orderHead='po,line,sku,qty,unit,unit_price,currency,delivery_date\n';
 const demo=orderHead+'PO100,010,A,120,EA,8,USD,2027-04-01\nPO100,020,B,20,EA,4,USD,2027-04-01';
 const params=new URLSearchParams(location.search);
 let active='',route=[],custom=null,source='',last=null,seq=0,controller=null,feed=[],userTask=false;
 const add=(parent,tag,text,cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
 function link(p,text,url){const a=add(p,'a',text,'button');a.href=url;return a}
 const fname=r=>r.model.replace('-Instruct','');
 const field=id=>$('n'+id);
 function clearRun(){
  seq++;last=null;$('out').replaceChildren();$('saveResult').disabled=true;
  $('infer').disabled=true;$('verdict').replaceChildren();controller?.abort();
 }
 function reset(example=false){
  clearRun();
  const def=choices[active],isPO=active===po,blank=userTask&&!example&&!custom;
  $('values').replaceChildren();$('inputName').textContent=t(isPO?'Compare two CSVs|对照两份 CSV':'Try your numbers|换成你的数字');
  $('second').hidden=!isPO;$('bulk').open=isPO;
  $('csvLabel').textContent=t(isPO?'Purchase order|采购单':'Keep the header. Use integer values and unique row IDs.|保留表头。每行用不同的英文或数字编号，数值填非负整数。');
  $('chooseRaw').value='';$('chooseReply').value='';
  if(isPO){$('raw').value=blank?orderHead:demo;$('reply').value=blank?orderHead:demo.replace(',120,',',100,').replace('20,EA,4','20,EA,5')}
  else{
   const nums=blank?['','','']:custom||def[4];
   nums.forEach((v,i)=>{
    const l=add($('values'),'label',t(def[i+1])),el=add(l,'input','');el.id='n'+i;
    el.inputMode='numeric';el.value=v;el.maxLength=7;el.autocomplete='off';
    el.oninput=()=>{writeFields();$('bulk').open=false;source='own';hint();clearRun()};
   });
   writeFields();
  }
  source=blank?'blank':custom?'match':'example';hint();if(!blank)compute();
 }
 function writeFields(){$('raw').value=db.fields[active][0]+'\nA,'+[0,1,2].map(i=>field(i).value.trim()).join(',')}
 function hint(){
  const note=source==='blank'?'Please enter your data or restore the example. No calculation yet.|还没拿到完整数据。请填入数字或选择恢复示例。':source==='example'?'Example data|示例数据':source==='match'?'From your description. Check the fields.|从描述提取，请核对字段。':source==='bulk'?'Using pasted CSV|正在使用 CSV':'Your input|你的输入';
  const unit=active==='quote-math'?' · Prices in cents| · 金额统一填分':active==='reply-deadline'?' · Minutes from the same starting point| · 收到和回复时间从同一时刻起算，单位为分钟':active==='click-target'?' · Integer percent| · 填整数百分比':'';
  $('dataHint').textContent=t(note)+t(unit);
 }
 function pasted(){
  source='bulk';hint();clearRun();
  if(active!==po)for(const i of [0,1,2])field(i).value='';
  $('inputName').textContent=t('Check your CSV|核对 CSV');
 }
 for(const [input,file] of [['raw','chooseRaw'],['reply','chooseReply']]){
  $(input).oninput=pasted;
  $(file).onchange=async()=>{
   const f=$(file).files[0];if(!f)return;
   pasted();const mark=seq;
   $(input).value='';
   try{if(f.size>50000)throw Error();const value=await f.text();if(mark===seq)$(input).value=value}
   catch{$('out').textContent=t('Choose a UTF-8 CSV under 50 KB.|请选取 50 KB 以内的 UTF-8 CSV。')}
  };
 }
 function numeric(row){
  const [id,...nums]=row.split(','),[a,b,c]=nums.map(Number);
  let yes,detail;
  if(active==='stock-gap'){
   yes=a-b>=c;detail=a+' − '+b+' = '+(a-b)+t(' available · | 件可用 · ')+(yes?t('Spare |余 ')+(a-b-c):t('Short |缺 ')+(c-a+b));
  }else if(active==='quote-math'){
   yes=a*b===c;detail=a+' × '+b+' = '+a*b+t(' cents · Quoted | 分 · 报价 ')+c+t(' · Difference | · 相差 ')+Math.abs(a*b-c)+t(' cents| 分');
  }else if(active==='reply-deadline'){
   yes=b-a<=c;detail=b+' − '+a+' = '+(b-a)+t(' min · Limit | 分钟 · 时限 ')+c+t(' min| 分钟');
  }else{
   yes=a*100>=c*b;detail=a+' ÷ '+b+' ≈ '+Number((a*100/b).toFixed(5))+'%'+t(' · Target | · 目标 ')+c+'%';
  }
  return {id,yes,detail};
 }
 function compute(){
  clearRun();
  const raw=$('raw').value.trim().replace(/\r\n/g,'\n'),reply=$('reply').value.trim(),box=$('out');
  try{
   let rows,claim,expected,rawText,checked,description;
   if(active===po){
    const r=OrderCheck.compare(raw,reply);
    rows=r.rows.map(x=>({id:x.line,yes:!x.changes.length,detail:x.changes.map(k=>OrderCheck.labels[k][+cn]+(x.from&&x.to?' '+x.from[k]+' → '+x.to[k]:'')).join(' · ')||t('Matches|一致')}));
    description=r.flagged+t(' changed lines| 行有变化');
    const first=r.rows[0];expected=first.changes.length?'Y':'N';
    claim='Does the first order line differ from the supplier reply, ignoring numeric formatting?';
    const pair=[first.from,first.to].map(x=>x?['sku','qty','unit','unit_price','currency','delivery_date'].map(k=>k+'='+x[k]).join(', '):'missing');
    rawText='Order: '+pair[0]+'\nReply: '+pair[1];checked='Changed fields: '+(first.changes.join(', ')||'none');
   }else{
    StudioChecks[active](raw);
    const lines=raw.split('\n').slice(1);
    rows=lines.map(numeric);
    const ok=rows.filter(x=>x.yes).length;
    description=ok+' / '+rows.length+' '+t(({'quote-math':'matching totals|行金额一致','stock-gap':'covered|行库存足够','click-target':'on target|行达标','reply-deadline':'on time|行按时'})[active]);
    const [h,q]=db.fields[active];
    rawText=h+'\nA,'+lines[0].split(',').slice(1).join(',');
    checked=StudioChecks[active](rawText);
    claim='For row A, '+q[0].toLowerCase()+q.slice(1);
    expected=rows[0].yes?'Y':'N';
   }
   add(box,'strong',description);
   for(const x of rows.slice(0,30))add(box,'div',(x.yes?'✓ ':'! ')+x.id+' · '+x.detail,x.yes?'right':'wrong');
   if(rows.length>30)add(box,'p',t('Showing 30 rows. Save to see all.|只展示前 30 行，保存结果可看全部。'));
   const prompts=[rawText,checked].map(x=>'Use the supplied records. Answer Yes or No.\n'+x+'\n'+claim+'\nAnswer:');
   last={rows,expected,prompts,claim,source};$('saveResult').disabled=false;
   $('infer').disabled=!!controller;
  }catch(e){
   add(box,'p',t('Check the input. |请核对输入。')+e.message,'wrong');
  }
 }
 $('saveResult').onclick=()=>{
  if(!last)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify({job:active,calculation:last.rows,source:last.source,localModel:last.live||null},null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.download=active+'-local.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
 };
 $('compute').onclick=compute;$('resetData').onclick=()=>{custom=null;reset(true)};
 function picked(){
  const ref=db.files.find(x=>x.name===$('pick').value);if(!ref)return;
  $('weightsLink').href=LocalEngine.weightURL(ref);
  const mb=Math.ceil(ref.size/1e6);
  $('downloadHint').textContent=ref.file+' · '+mb+' MB. '+t('If no file is chosen, starting will download the weights from Hugging Face. The runtime loads from jsDelivr (~2.3 MB). Both are hash-checked. Model inputs never leave your device. Reloading may download again.|未选文件时，启动会从 Hugging Face 下载模型。运行库来自 jsDelivr（约 2.3 MB）。两者都校验文件摘要，模型输入只在本机处理。重新载入可能再次下载。');
  $('infer').textContent=$('weights').files.length?t('Run with my file|用本机文件运行'):t('Download & run · |下载并运行 · ')+mb+' MB';
 }
 function advice(){
  const cap=Number($('cap').value),opts=Planner.options(db,active,cap,$('priority').value),top=opts[0],box=$('advice');
  $('pick').replaceChildren();box.replaceChildren();$('live').hidden=!top;
  if(!top){add(box,'h3',t('Local checks only|只运行本地脚本'));add(box,'p',t('No model needed. You can still check every row.|无须下载模型，仍能逐行核算。'));return}
  add(box,'p',t(top.recommended?'Suggested pairing|达到试用推荐条件':'Best available here · below threshold|当前排序第一 · 未达到推荐条件'));
  add(box,'h3',fname(top));
  for(const [label,count] of [['Raw data|读原表',top.raw],['With skill|用技能',top.correct]]){
   const lane=add(box,'div','','metric');
   add(lane,'span',t(label));const track=add(lane,'div','');add(track,'i','').style.width=count*100/top.total+'%';add(lane,'b',count+'/'+top.total);
  }
  add(box,'p',Math.ceil(top.ref.size/1e6)+' MB · '+top.p50ms+' ms · '+t('Change |净变化 ')+(top.correct>top.raw?'+':'')+(top.correct-top.raw)+t(' answers| 题'));
  for(const r of opts)$('pick').append(new Option(fname(r)+' · '+r.correct+'/'+r.total,r.model));
  $('weights').value='';picked();
 }
 function activate(job){
  active=job;
  $('station').hidden=false;
  $('jobName').textContent=t(db.skills[job].name);
  $('guide').href='../skills/'+job+'/';
  $('evidence').href='../results/?job='+job;
  for(const b of $('pathway').children)b.setAttribute('aria-pressed',b.dataset.job===job);
  custom=Planner.infer(job,$('task').value);
  advice();reset();
 }
 function routeTask(initial){
  const q=$('task').value.trim(),box=$('alternatives');
  userTask=!initial&&!!q;clearRun();box.replaceChildren();$('pathway').replaceChildren();
  route=initial?[initial]:Planner.jobs(q);
  const methods=Planner.human(Methods,q).slice(0,3);
  const steps=planFor([...catalog,...feed],q,-1,false).filter(s=>s.item&&!route.includes(s.item.id));
  $('station').hidden=$('live').hidden=!route.length;active='';
  if(!route.length){
   add(box,'h2',t(methods.length?'Methods to try|可以试试这些方法':steps.length?'Skills to explore|可以先试试这些技能':'No tested match yet|还没有找到合适的实测方案'));
   add(box,'p',t('We have no benchmark for this task yet. Try the examples or suggest a method.|我们还没有这个任务的模型实测成绩。可以先照着示例做，或分享你的方法。'));
  }
  const links=add(box,'div','','flow');
  for(const m of methods)link(links,t(m.title)+' ↗','../methods/'+m.id+'/');
  for(const s of steps)link(links,t(s.item.title)+t(' · guide| · 指南'),'../skills/'+s.item.id+'/');
  if(!route.length){
   link(links,t('Share a method →|分享方法 →'),'../community/#publish');return;
  }
  if(route.length>1)for(const [i,id] of route.entries()){
   const b=add($('pathway'),'button',(i+1)+' · '+t(db.skills[id].name));b.dataset.job=id;b.onclick=()=>activate(id);
  }
  if(/xlsx|excel|pdf|扫描|图片|screenshot/i.test(q))add(box,'p',t('Convert your source to the required CSV columns or enter the numbers below first.|试算只读指定格式的 CSV，请先转换文件，或在下方填入数字。'),'wrong');
  activate(route[0]);
 }
 $('ask').onsubmit=e=>{e.preventDefault();routeTask()};
 for(const [id,def] of Object.entries(choices)){
  const btn=add($('starters'),'button',t(def[0]));btn.onclick=()=>{$('task').value=t(def[5]);routeTask(id)};
 }
 for(const key of ['priority','cap'])$(key).onchange=()=>{controller?.abort();$('verdict').replaceChildren();advice()};
 $('weights').onchange=picked;
 $('pick').onchange=()=>{$('weights').value='';$('verdict').replaceChildren();picked()};
 $('shareCase').onclick=async()=>{
  const url=new URL(location.pathname,location.origin);
  if(active)url.searchParams.set('job',active);
  try{await navigator.clipboard.writeText(url.href);$('shareCase').textContent=t('Example link copied|已复制示例链接')}catch{window.prompt(t('Copy example|复制示例链接'),url.href)}
  setTimeout(()=>$('shareCase').textContent=t('Copy example link|复制示例链接'),1600);
 };
 $('stop').onclick=()=>{controller?.abort();$('verdict').textContent=t('Stopping…|正在停止…')};
 $('infer').onclick=async()=>{
  if(!last||controller)return;
  const ref=db.files.find(x=>x.name===$('pick').value),v=$('verdict'),mark=seq,target=last;
  controller=new AbortController();
  const signal=controller.signal;
  $('stop').hidden=false;$('pick').disabled=$('weights').disabled=$('infer').disabled=true;
  const progress=k=>{if(mark===seq&&!signal.aborted)v.textContent=typeof k==='string'&&k.endsWith('%')?t('Downloading model |正在下载模型 ')+k:t(({download:'Downloading weights…|正在下载模型…',verify:'Checking model…|正在校验模型…',prepare:'Loading runtime…|正在加载运行库…',0:'Reading the raw row…|模型正在读原始行…',1:'Reading the calculation…|模型正在读试算结果…'})[k])};
  try{
   const values=await LocalEngine.predict(ref,$('weights').files[0],target.prompts,progress,signal);
   if(mark!==seq||signal.aborted)throw Error();
   v.replaceChildren();
   target.live={model:ref.name,answers:values,expected:target.expected,claim:target.claim};
   add(v,'strong',ref.name+' · '+t('Live browser run|本次浏览器实测'));
   add(v,'p',target.claim+' · '+t('Script answer |脚本答案 ')+(target.expected==='Y'?'Yes':'No'));
   values.forEach((val,i)=>add(v,'div',t(i?'With skill · |读核算结果 · ':'Raw · |读原始行 · ')+({Y:'Yes',N:'No',INVALID:'—'})[val]+(val===target.expected?' ✓':' ×'),val===target.expected?'right':'wrong'));
   add(v,'p',t('One row, normalized ID, one-token response. Different runtime from the benchmark. Keep the calculation for verification.|仅核对首行，编号归一化，限一个输出词元。运行环境与历史评测不同，请保留计算依据。'),'muted');
  }catch(e){
   if(mark===seq)v.textContent=t(signal.aborted?'Stopped.|已停止。':e.message==='checksum'?'File mismatch. Check the version and size.|文件不匹配，请核对模型版本和大小。':'Model unavailable. Try the exact GGUF file or a smaller model. The calculation is unchanged.|模型暂时无法运行。请检查网络、可用内存，或选择对应的本地文件。脚本结果仍可用。');
  }finally{controller=null;$('stop').hidden=true;$('pick').disabled=$('weights').disabled=false;$('infer').disabled=!last}
 };
 async function start(){
  let handoff='';
  try{const item=JSON.parse(sessionStorage.getItem('ws-once'));sessionStorage.removeItem('ws-once');if(item&&Date.now()-item.time<60000)handoff=item.task}catch{}
  const preset=Object.hasOwn(choices,params.get('job'))?params.get('job'):'stock-gap';
  $('task').value=handoff||t(choices[preset][5]);
  routeTask(handoff?null:preset);
  try{const r=await fetch('../../discovery.json');feed=(await r.json()).skills;if(handoff&&!active&&$('task').value===handoff)routeTask()}catch{}
 }
 start();
})();
