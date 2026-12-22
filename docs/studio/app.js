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
  $('values').replaceChildren();
  $('second').hidden=!isPO;$('bulk').open=isPO;
  $('csvLabel').textContent=t(isPO?'Purchase order|采购单':'Keep the header. Use integer values and unique row IDs.|保留表头。每行用不同的英文或数字编号，数值填非负整数。');
  $('chooseRaw').value='';$('chooseReply').value='';
  if(isPO){$('raw').value=blank?orderHead:demo;$('reply').value=blank?orderHead:demo.replace(',120,',',100,').replace('20,EA,4','20,EA,5')}
  else{
   const nums=blank?['','','']:custom||def[4];
   nums.forEach((v,i)=>{
    const l=add($('values'),'label',t(def[i+1])),el=add(l,'input','');el.id='n'+i;
    el.inputMode='numeric';el.value=v;el.maxLength=7;el.autocomplete='off';
    el.onfocus=()=>{if(source==='example')el.select()};
    el.oninput=()=>{
     writeFields();$('bulk').open=false;source='own';hint();
     if([0,1,2].every(n=>field(n).value.trim()))compute();
     else clearRun();
    };
   });
   writeFields();
  }
  source=blank?'blank':custom?'match':'example';hint();if(!blank)compute();
 }
 function writeFields(){$('raw').value=db.fields[active][0]+'\nA,'+[0,1,2].map(i=>field(i).value.trim()).join(',')}
 function hint(){
  const note=source==='blank'?'Enter values below.|填入数据即可。':source==='example'?'Sample · Edit to recalculate|示例数据，改数字就能算。':source==='match'?'Check the numbers we found.|已提取数字，请核对。':source==='bulk'?'Using CSV|已切换到表格': 'Auto-calculated|填好自动算。';
  const unit=active==='quote-math'?' · Prices in cents| · 金额统一填分':active==='reply-deadline'?' · Minutes from the same starting point| · 收到和回复时间从同一时刻起算，单位为分钟':active==='click-target'?' · Integer percent| · 填整数百分比':'';
  $('dataHint').textContent=active===po?t(source==='example'?'Sample · Replace both tables.|示例数据，请替换两份表格。':'Paste both tables below.|请填入两份表格。'):t(note)+t(unit);
  $('resetData').disabled=source==='example';
  $('compute').hidden=active!==po&&source!=='bulk';
 }
 function pasted(){
  source='bulk';hint();clearRun();
  if(active!==po)for(const i of [0,1,2])field(i).value='';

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
   const single=rows.length===1&&active!==po,ok=rows.every(x=>x.yes);
   if(single){
    const outcome={
     'stock-gap':['Not enough stock|库存不够','Enough stock|库存充足'],
     'quote-math':['Totals differ|报价合计有误','Totals match|报价合计正确'],
     'click-target':['Below target|点击率未达标','On target|点击率达标'],
     'reply-deadline':['Late reply|回复超时','Replied on time|按时回复']
    };
    description=t(outcome[active][+ok]);
    if(active==='stock-gap'){
     const [,a,b,c]=raw.split('\n')[1].split(',').map(Number),delta=a-b-c;
     description+=delta===0?t(' · Exact fit|，刚好够用'):t(ok?' · Spare |，剩余 ':' · Short |，还缺 ')+Math.abs(delta)+t(' units| 件');
     rows[0].detail=a+' − '+b+' = '+(a-b)+t(' available · Requested | 件可用，订单需要 ')+c+t(' units| 件');
    }
   }
   box.dataset.state=ok?'good':'warn';
   add(box,'strong',(source==='example'?t('Example · |示例 · '):'')+description);
   for(const x of rows.slice(0,30))add(box,'div',(single&&source!=='bulk'?'':(x.yes?'✓ ':'! ')+x.id+' · ')+x.detail,x.yes?'right':'wrong');
   if(rows.length>30)add(box,'p',t('Showing 30 rows. Save to see all.|只展示前 30 行，保存结果可看全部。'));
   const prompts=[rawText,checked].map(x=>'Use the supplied records. Answer Yes or No.\n'+x+'\n'+claim+'\nAnswer:');
   last={rows,expected,prompts,claim,source};$('saveResult').disabled=false;
   $('infer').disabled=!!controller;
  }catch(e){
   box.dataset.state='warn';
   add(box,'p',active!==po&&source!=='bulk'?t('Fill in all three fields with non-negative integers. Check the units.|请填满三项，使用非负整数，注意单位。')+(active==='click-target'?t(' Impressions must exceed zero.|展示次数必须大于零。'):''):t('Check the input. |请核对输入。')+e.message,'wrong');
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
  $('modelHint').textContent=top?fname(top)+' · '+t('Optional download|可选下载')+' '+Math.ceil(top.ref.size/1e6)+' MB':t('Off|已关闭');
  if(!top){add(box,'h3',t('Local checks only|只运行本地脚本'));add(box,'p',t('No model needed. You can still check every row.|无须下载模型，仍能逐行核算。'));return}
  add(box,'p',t(top.recommended?'Recommended|推荐搭配':'Top result · below threshold|得分最高，未达推荐标准'));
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
  $('advanced').open=false;
  $('jobName').textContent=t(({'stock-gap':'Check stock|查库存','quote-math':'Verify a quote|核对报价','click-target':'Check CTR|算点击率','reply-deadline':'Check reply time|查回复时限',[po]:'Compare orders|比对采购单'})[job]);
  $('trialLink').href='../join/?task='+(job==='stock-gap'?'stock':'other')+'#feedback';
  $('guide').href='../skills/'+job+'/';
  $('evidence').href='../results/?job='+job;
  for(const b of $('pathway').children)b.setAttribute('aria-pressed',b.dataset.job===job);
  custom=Planner.infer(job,$('task').value);
  advice();reset();
 }
 function routeTask(initial){
  const q=$('task').value.trim(),box=$('alternatives');
  showResults(true);
  userTask=!initial&&!!q;clearRun();box.replaceChildren();$('pathway').replaceChildren();
  const direct=!life&&!initial&&taskIntent(q)?.tool;
  route=life||direct?[]:initial?[initial]:Planner.jobs(q);
  const methods=Planner.human(Methods,q).filter(m=>(m.group==='工作')!==life).slice(0,3);
  const pool=[...catalog,...feed].filter(x=>(Atlas.space(x)==='life')===life);
  const steps=(splitTasks(q).length>1?planFor(pool,q,-1,false):q?rankSkills(pool,q).slice(0,3):[]).filter(s=>s.item&&!route.includes(s.item.id));
  $('station').hidden=$('live').hidden=!route.length;active='';
  if(direct){
   add(box,'h2',t('Quick tools|快捷工具'));
   const labels={packs:'Compare totals →|算到手价 →',change:'Check price changes →|算涨幅与差额 →',delivery:'Check dates and draft a reply →|核对交期并拟回复 →'};
   link(box,t(labels[direct]),'../tools/#'+direct).classList.add('primary');
  }else if(!route.length){
   add(box,'h2',t(life&&Atlas.anime.test(q)?'Anime tools|动漫工具':methods.length?'Try this|试试这些':steps.length?'Related skills|相关技能':'No tested match yet|还没有找到合适的实测方案'));
   add(box,'p',t(methods.length||steps.length?'Pick one to start.|点开就能用。':life?'Try packing.|试试“打包”。':'Try checking stock.|试试“查库存”。'));
  }
  if(route.length&&(methods.length||steps.length))add(box,'h3',t('Related guides|相关方法'));
  const links=add(box,'div','','flow');
  if(life&&Atlas.anime.test(q))link(links,t('Open anime studio →|打开动漫工具箱 →'),'../anime/').classList.add('primary');
  for(const m of methods)link(links,t(m.title)+' ↗','../methods/'+m.id+'/');
  for(const {item} of steps)link(links,t(item.title),item.atlas?'../../?lang='+(cn?'zh':'en')+'&skill='+item.id:'../skills/'+item.id+'/');
  if(!route.length){
   if(!links.children.length)link(links,t('Explore all guides →|浏览全部方法 →'),'../community/?mode='+(life?'life':'work'));return;
  }
  if(route.length>1)for(const [i,id] of route.entries()){
   const b=add($('pathway'),'button',(i+1)+' · '+t(db.skills[id].name));b.dataset.job=id;b.onclick=()=>activate(id);
  }
  if(/xlsx|excel|pdf|扫描|图片|screenshot/i.test(q))add(box,'p',t('Convert your source to the required CSV columns or enter the numbers below first.|试算只读指定格式的 CSV，请先转换文件，或在下方填入数字。'),'wrong');
  activate(route[0]);
 }
 function showResults(on){
  $('desk').classList.toggle('hasResult',on);
  document.querySelector('.areaSwitch').hidden=on;
  $('start').hidden=$('welcome').hidden=on;
  $('back').hidden=!on;
  if(!on){
   clearRun();active='';$('station').hidden=true;
   $('alternatives').replaceChildren();$('pathway').replaceChildren();
   $('task').value='';
  }
 }
 function openTask(id){
  if(!id&&!$('task').value.trim())return;
  if($('back').hidden)history.pushState({workspace:true},'',location.pathname);
  else if(location.search)history.replaceState(null,'',location.pathname);
  currentRequest={text:$('task').value,id};
  routeTask(id);
  window.scrollTo({top:0,behavior:'instant'});
  $('task').blur();
  const heading=active?$('jobName'):$('alternatives').querySelector('h2');
  heading.tabIndex=-1;heading.focus({preventScroll:true});
 }
 $('back').onclick=()=>{
  if(history.state?.workspace)history.back();
  else{history.replaceState(null,'',location.pathname);showResults(false);$('task').focus()}
 };
 let currentRequest;
 window.addEventListener('popstate',e=>{
  if(e.state?.workspace&&currentRequest){
   $('task').value=currentRequest.text;routeTask(currentRequest.id);
  }else{showResults(false);$('task').focus()}
 });
 $('ask').onsubmit=e=>{e.preventDefault();openTask()};
 for(const btn of $('starters').querySelectorAll('[data-job]')){
  btn.onclick=()=>{const id=btn.dataset.job;$('task').value=t(choices[id][5]);openTask(id)};
 }
 let life=false;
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
  const compact=matchMedia('(max-width:580px)'),example=$('task').placeholder;
  const resize=()=>$('task').placeholder=life?t('Try “packing”|比如，周末旅行带什么？'):compact.matches?t('Try “check stock”|输入问题，如查库存'):example;
  compact.addEventListener('change',resize);resize();
  const preset=Object.hasOwn(choices,params.get('job'))?params.get('job'):null;
  areaSwitch($('welcome'),(value,changed)=>{
   life=value;
   $('deskTools').hidden=life;
   $('welcome').querySelector('h1').textContent=t(life?'A moment for yourself|给自己留点时间吧':'What’s on your desk?|手头哪件事需要帮忙？');
   document.querySelector('.moreTasks a').hidden=!life;
   for(const b of $('starters').children)b.hidden=(b.dataset.kind==='2')!==life;
   if(changed)showResults(false);
   resize();
  },handoff||preset?'work':null);
  if(handoff||preset){
   $('task').value=handoff||t(choices[preset][5]);
   routeTask(handoff?null:preset);
  }else showResults(false);
  const [feedData,extra]=await Promise.all(['discovery.json','data/atlas.json'].map(f=>fetch('../../'+f).then(r=>r.json()).catch(()=>null)));
  feed=feedData?.skills||[];
  if(extra)feed.push(...Atlas.expand(extra,[...catalog,...feed]));
  if(!active&&!$('back').hidden&&$('task').value===(currentRequest?.text||handoff))routeTask();
 }
 start();
})();
