'use strict';
(()=>{
 const $=id=>document.getElementById('fx'+id), E=EffectMatch;
 const zh=document.documentElement.lang.startsWith('zh'),t=s=>s.split('|')[+zh]||s.split('|')[0];
 const data=JSON.parse($('Data').textContent),params=new URLSearchParams(location.search);
 const job=$('Job'),agent=$('Agent'),priority=$('Priority'),query=$('Query'),box=$('Answer');
 const agents={...Object.fromEntries(Object.entries(Pairing.agents).map(([k,v])=>[k,t(v[0])]))};
 for(const x of data.rows)if(x.source==='local')agents[x.agent]=x.agent.replace('-Instruct','');
 const flows=Pairing.flows.filter(f=>Atlas.space(f)==='work');
 const element=(parent,tag,value='',cls='')=>{
  const el=document.createElement(tag);el.textContent=value;el.className=cls;parent.append(el);return el;
 };
 const link=(p,label,url)=>{const a=element(p,'a',t(label)+' →');a.href=url;return a};
 const text=(p,label)=>element(p,'p',t(label));
 const add=(sel,values)=>Object.entries(values).forEach(([key,title])=>sel.add(new Option(t(title),key)));
 const unit=(n,k)=>n===null?t('Unknown|未知'):Number(n.toFixed(2))+' '+k;
 const percent=(n,size)=>Math.round(n*1000/size)/10+'%';
 const name=x=>agents[x.agent]||x.agent;
 const workflow=x=>t(({raw:'Direct|直接问',calculate:'Calculate → ask|先核算再问',describe:'Format rows → ask|逐行整理再问',evidence:'Attach calculations → ask|附核算记录再问'})[x.workflow]);
 const task=id=>E.tasks[id]||flows.find(f=>f.id===id)?.title;
 const alt=(parent,id)=>{
  const web={approval:'../field-test/#decision100',bid:'../price-check/',restock:'../field-test/#audit',invoice:'../field-test/#audit'};
  const url=web[id]||(id==='po-confirmation-check'?'../../order-check.html?lang='+(zh?'zh':'en'):'../skills/'+id+'/#inputCSV');
  link(parent,web[id]&&id!=='bid'?'Check the example locally|本地复核样例':'Use local checker · no API fee|免费用本地核算工具',url);
 };
 add(job,E.tasks);add(job,Object.fromEntries(flows.map(f=>[f.id,f.title])));
 add(agent,{'':'All assistants|全部助手',...agents});
 function choose(id){if(Array.from(job.options).some(o=>o.value===id))job.value=id}
 choose(params.get('task')||params.get('flow')||params.get('job')||params.get('skill')||'stock-gap');
 if(Object.hasOwn(agents,params.get('agent')))agent.value=params.get('agent');
 if(['speed','free'].includes(params.get('priority')))priority.value=params.get('priority');
 for(const id of ['stock-gap','sales-day','approval','bid']){
  const b=element($('Short'),'button',t(task(id)));b.onclick=()=>{query.value='';agent.value='';choose(id);draw()};
 }
 function recommendFlow(f){
  const rows=PairRuns.history().filter(r=>r.flow===f.id&&(!agent.value||agent.value===r.agent));
  const score=Pairing.rank(data.skills,f.id,{agents:[agent.value],mode:'work'})[0];
  const canUse=agent.value&&Pairing.fits(agent.value,f);
  const selected=canUse?agent.value:Object.keys(Pairing.agents).find(id=>Pairing.fits(id,f));
  const skill=score?.skill||data.skills.find(s=>s.id===f.skills[0]);
  const top=element(box,'section','','fxLead');
  element(top,'small',t('Template suggestion · no automated score|模板建议 · 暂无自动实测成绩'));
  element(top,'h2',t(f.title));
  if(priority.value==='free'){
   text(top,'No verified zero-fee run of the full template. Inspect the example before connecting any service.|完整模板的费用尚未核实。先看样例，无需连接服务。');
  }else{
   if(agent.value&&!canUse)text(top,'Selected assistant has no matching role. An alternative is shown below.|所选助手没有匹配的角色，下方是备选。');
   text(top,agents[selected]+' + '+t(skill.title)+' → '+f.platform);
   text(top,f.output);text(top,f.notes);
   text(top,'Assistant prepares the inputs. Template compatibility and complete cost are unverified.|助手只负责准备输入。模板能否直接运行及完整费用还需确认。');
  }
  const url='../../?'+new URLSearchParams({lang:zh?'zh':'en',mode:'work',kind:'flows',workflow:f.id,pair:skill.id,agent:selected})+'#browse';
  link(top,'Open workflow and sample|打开工作流和样例',url);
  if(f.id==='sales-day'){sales(top);trial(f.id)}
  if(!rows.length)text(box,'No run history on this device. Record the outcome in the workflow after testing.|本机还没记录这项任务。试完可以在工作流里记录结果。');
  for(const group of groupBy(rows,r=>r.skill+'~'+r.agent)){
   const s=PairRuns.stats(group),r=group[0];
   element(box,'p',[t('Your reports|本机自报'),agents[r.agent]||t('Unspecified|未选助手'),r.skill,s.ok+'/'+s.n,s.seconds+' s',...s.costs.map(c=>c.unit+' '+c.cents/100+' (n='+c.n+')')].join(' · '));
  }
 }
 function sales(p){
  const label=element(p,'label',t('Free quick check · enter paid amounts, one per line, excluding refunds|免费试算 · 每行填一笔实收金额，不含退款'));
  const input=element(label,'textarea');input.rows=3;input.value='30\n70';input.maxLength=12000;
  const result=element(p,'output');
  input.oninput=()=>{
   const values=input.value.trim().split(/\r?\n/).map(x=>x.trim());
   if(values.some(x=>!/^\d{1,8}(?:\.\d{1,2})?$/.test(x))){result.textContent=t('Check the amounts|请检查金额格式');return}
   const total=values.reduce((s,x)=>s+Math.round(Number(x)*100),0);
   result.textContent=values.length+t(' orders · Total | 笔 · 合计 ')+(total/100).toFixed(2)+t(' · Average | · 客单价 ')+(Math.round(total/values.length)/100).toFixed(2);
  };input.oninput();
 }
 function groupBy(rows,key){
  const groups=new Map();
  for(const r of rows){const k=key(r);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
  return groups.values();
 }
 function displayMetrics(parent,x){
  const line=element(parent,'div','','fxMetrics');
  for(const [label,v] of [['Success|成功率',percent(x.passed,x.n)],['Median|耗时中位数',unit(x.medianMs,'ms')],['API charge|API 费',x.apiCost===0?'¥0':t('Unknown|未知')]]){
   const cell=element(line,'div');element(cell,'small',t(label));element(cell,'strong',v);
  }
 }
 function draw(change=true){
  const id=job.value;
  box.replaceChildren();$('Test').replaceChildren();
  if(change){
   const u=new URL(location.href);u.searchParams.delete('flow');u.searchParams.set('task',id);
   for(const [k,v] of [['agent',agent.value],['priority',priority.value]])v?u.searchParams.set(k,v):u.searchParams.delete(k);
   history.replaceState(null,'',u);
  }
  if(!E.tasks[id])return recommendFlow(flows.find(f=>f.id===id));
  const rows=E.order(data.rows,{job:id,agent:agent.value,priority:priority.value});
  const x=rows[0],lead=element(box,'section','','fxLead');
  if(x){
   const certain=x.n>=16&&x.passed/x.n>=.75&&!x.invalid&&(x.skill==='direct'||x.improved-x.regressed>=2);
   element(lead,'small',t(certain?'Best match in this sample|本组优先试':x.n<16?'Small sample · no winner yet|样本较少，暂不推荐':'Limited accuracy · verify manually|准确率有限，请人工复核')+' · '+x.last);
   element(lead,'h2',name(x)+' · '+workflow(x));
   displayMetrics(lead,x);
   element(lead,'p',x.passed+'/'+x.n+t(' correct| 次答对')+' · '+(x.source==='web'?t('Web replay|网页原答复评'):t('Local inference|本机推理'))+
    (x.skill==='direct'?'':t(' · vs direct, fixed | · 比直接问改对 ')+x.improved+t(', lost | 题，改错 ')+x.regressed+t(' questions| 题')));
   if(id==='approval')text(lead,'Two rounds of 100. Variation can be large. Do not approve real orders automatically.|同一批 100 题测了两轮，结果会波动。请勿用它自动审批真实订单。');
   if(priority.value==='speed'&&x.medianMs===null)text(lead,'Timing unavailable. Sorted by accuracy.|暂无计时，按成功率排列。');
  }else{
   element(lead,'h2',t('No verified match|没有符合条件的实测组合'));
   text(lead,'Try another assistant or use the local option below.|可以换个助手，或试试下面的本地方案。');
  }
  alt(lead,id);
  for(const r of rows){
   const line=element(box,'div','','fxRow'),first=element(line,'div');
   element(first,'b',name(r)+' · '+workflow(r));
   element(first,'small',r.skill+' · '+r.passed+'/'+r.n+' · '+unit(r.medianMs,'ms')+' · '+t('API charge |API 费 ')+(r.apiCost===0?'¥0':t('unknown|未知')));
   const meter=element(line,'div','','fxMeter');element(meter,'span').style.width=percent(r.passed,r.n);
   element(line,'b',percent(r.passed,r.n));
  }
  if(data.rows.some(r=>r.job===id&&r.source==='local'))trial(id);
 }
 function trial(id){
  const details=element($('Test'),'details');
  element(details,'summary',t('Try another assistant · automatic grading|换个助手实测 · 自动判分'));
  const isSales=id==='sales-day';
  let loaded=false;
  details.ontoggle=async()=>{
   if(!details.open||loaded)return;
   loaded=true;
   const status=text(details,'Loading examples…|加载样例中…');
   let cases;
   try{
    if(isSales){
     cases=[{id:'sales-v1',prompts:Object.fromEntries(['direct',...flows.find(x=>x.id===id).skills].map(k=>[k,E.salesPrompt(k)]))}];
    }else{
    const res=await fetch('../../data/'+id+'.json');
    if(!res.ok)throw Error();
    cases=(await res.json()).slice(0,4);
    }
   }catch{status.textContent=t('Could not load. Reopen to retry.|无法加载，请收起后重试。');loaded=false;return}
   status.textContent=t('Copy this synthetic test into a new chat. The timer includes switching apps. Only scores, time and charges stay on this device.|复制模拟题到新对话，计时包含切换窗口的时间。本机只记成绩、耗时、费用与组合。');
   if(isSales)text(details,'Use a new chat or a copy of the workflow with sending disabled. Each input row is a paid order in cents. For each batch return its ID, net sales, refunds and average, without a header. These are task prompts, not installed skills.|可在新对话中试，也可在关闭发送功能的工作流副本里试。每行是一笔订单，单位为分。按组输出编号、净销售额、退款、客单价，不要表头。这里用的是模拟任务提示，未安装原技能。');
   const field=(label,type)=>element(element(details,'label',t(label)),type);
   const client=field('Assistant|助手','select'),mode=field('Workflow|流程','select');
   add(client,agents);client.value=agent.value||'deepseek';
   const route=isSales?field('Where did you run this?|实际在哪里试？','select'):null;
   if(route)add(route,{chat:'Chat only|只在对话中',workflow:'My n8n workflow|我的 n8n 工作流'});
   for(const key of Object.keys(cases[0].prompts))if(isSales)mode.add(new Option(key==='direct'?t('Direct|直接问'):t(data.skills.find(s=>s.id===key).title)+' · '+key,key));else mode.add(new Option(workflow({workflow:key==='direct'?'raw':key==='row-brief'?'describe':'calculate'})+' · '+key,key));
   const prompt=field('Test prompt|模拟题','textarea');prompt.readOnly=true;prompt.rows=4;
   const copy=element(details,'button',t('Copy and start|复制并计时'));
   const raw=field(isSales?'Paste four CSV lines|粘贴四行 CSV':'Paste four answers in order|按顺序粘贴四个答案',isSales?'textarea':'input');raw.maxLength=200;raw.placeholder=isSales?'A,123,45,67':'Y N N Y';
   const cost=field('Actual extra charge · blank if unknown|本次额外支出，不知道就留空','input');cost.type='number';cost.min='0';cost.max='100000';cost.step='0.000001';
   const unit=field('Currency|币种','select');add(unit,{CNY:'CNY',USD:'USD'});
   const save=element(details,'button',t('Grade and save locally|判分并存到本机'));
   const out=element(details,'output'),summary=element(details,'div');
   const key='ws.effects.1.'+id+'.'+cases.map(c=>c.id).join('.');
   const history=()=>{
    try{
     return JSON.parse(localStorage.getItem(key)||'[]').filter(r=>Object.hasOwn(agents,r.agent)&&Object.hasOwn(cases[0].prompts,r.skill)&&['chat','workflow'].includes(r.route)&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=4&&Number.isFinite(r.ms)&&r.ms>=0&&['CNY','USD'].includes(r.unit)&&(r.micros===null||Number.isSafeInteger(r.micros)&&r.micros>=0)).slice(0,100);
    }catch{return []}
   };
   function report(){
    summary.replaceChildren();
    const rows=history();
    for(const imported of [true,false]){
     const best=E.personal(rows.filter(r=>!!r.imported===imported),agent.value,priority.value).find(r=>r.n>=2&&r.rate>=.75);
     if(!best)continue;
     element(summary,'strong',[t('Your sample pick|按本机记录优先试'),agents[best.agent],best.skill,best.route==='workflow'?'n8n':t('Chat|对话'),percent(best.rate,1)].join(' · '));
     text(summary,imported?'From imported runs on the same four cases. Charges and timing are as supplied.|同四题的导入记录，费用与耗时来自导入文件。':'Repeated on the same four cases. Based on your entries, including time spent switching apps.|同四题重复测试，依据本机填写的费用与含切换窗口的耗时。');
    }
    for(const group of groupBy(rows,r=>[r.agent,r.skill,r.route,!!r.imported].join('/'))){
     const first=group[0],costs=E.costs(group),right=group.reduce((s,r)=>s+r.correct,0);
     element(summary,'p',[t(first.imported?'Imported|已导入':'My attempts|我的试测'),agents[first.agent],first.route==='workflow'?'n8n':t('Chat|对话'),first.skill,right+'/'+(group.length*4),
       t('Avg time |平均用时 ')+(group.reduce((s,r)=>s+r.ms,0)/group.length/1000).toFixed(1)+'s',
       ...costs.map(c=>t('Total |合计 ')+c.unit+' '+c.total+' (n='+c.n+')'),
       t('Unknown charges × |费用未知 × ')+group.filter(r=>r.micros===null).length].join(' · '));
    }
    if(rows.length)element(summary,'button',t('Clear this test history|清除此组试测')).onclick=()=>{
     if(confirm(t('Delete this group on this device?|删除本机这组试测记录？'))){localStorage.removeItem(key);report();out.textContent=''}
    };
   }
   const batch=element(details,'details');
   element(batch,'summary',t('Grade a JSON file locally|批量导入并判分'));
   text(batch,'Use the current four cases and the same test ID. Enter time in ms, amount in the indicated currency or null if unknown. Use arbitrary unique run IDs. Exclude account details and credentials. Up to 100 recent results are kept per test.|请用当前四道题和相同的题组编号。耗时填毫秒，实付金额不明填 null。每次自取不同的记录编号，不填账号和密钥。每组保留最近 100 条，文件只在本机读取。');
   const spec={test:key,agents:Object.keys(agents),skills:Object.keys(cases[0].prompts),routes:isSales?['chat','workflow']:['chat'],sales:isSales,answers:cases.map(c=>c.expected)};
   const example=element(batch,'textarea');example.readOnly=true;example.rows=7;example.setAttribute('aria-label',t('JSON format|JSON 格式'));
   const updateExample=()=>{example.value=JSON.stringify({test:key,runs:[{runId:'CHANGE_ME',agent:client.value,skill:mode.value,route:route?.value||'chat',ms:null,unit:unit.value,amount:null,answer:''}]},null,2)};
   const pick=element(batch,'input');pick.type='file';pick.accept='.json,application/json';pick.setAttribute('aria-label',t('Select JSON|选择记录文件'));
   const notice=element(batch,'output');
   pick.onchange=async()=>{
    const file=pick.files[0];if(!file)return;
    try{
     if(file.size>120000)throw Error();
     const raw=await file.text(),prior=history(),fresh=E.importTrials(raw,spec,prior);
     localStorage.setItem(key,JSON.stringify([...fresh,...prior].slice(0,100)));report();
     notice.textContent=fresh.length+t(' runs graded| 条已判分');
    }catch{notice.textContent=t('No import. Check the test ID, duplicate IDs, units, time, answers and storage.|没有导入。请检查题组、重复编号、币种、耗时、答案格式和浏览器存储权限。')}
    pick.value='';
   };
   unit.onchange=updateExample;
   let start=null;
   if(route)route.onchange=()=>mode.onchange();
   client.onchange=mode.onchange=()=>{
    start=null;out.textContent='';cost.value=raw.value='';updateExample();
    prompt.value=isSales?cases[0].prompts[mode.value]:'Solve the four questions independently. Reply only with four space-separated Y or N tokens in order.\n\n'+cases.map((c,i)=>(i+1)+'. '+c.prompts[mode.value]).join('\n\n');
   };mode.onchange();report();
   copy.onclick=async()=>{
    raw.value='';start=performance.now();
    try{await navigator.clipboard.writeText(prompt.value);out.textContent=t('Copied. Timer started.|已复制，开始计时。')}
    catch{prompt.select();out.textContent=t('Copy the selection manually. Timer started.|请手动复制选中内容，已开始计时。')}
   };
   save.onclick=()=>{
    if(start===null){out.textContent=t('Start the timer first.|请先点复制并计时。');return}
    const correct=isSales?E.salesGrade(raw.value):E.grade(raw.value,cases.map(c=>c.expected));
    if(correct===null||!cost.reportValidity()){out.textContent=isSales?t('Check four CSV rows and the amount.|请检查四行 CSV 和费用。'):t('Check the four Y or N answers and the amount.|请检查四个 Y 或 N 及金额。');return}
    const r={agent:client.value,route:route?.value||'chat',skill:mode.value,correct,ms:Math.round(performance.now()-start),unit:unit.value,micros:cost.value===''?null:Math.round(cost.valueAsNumber*1e6)};
    try{localStorage.setItem(key,JSON.stringify([r,...history()].slice(0,100)));out.textContent=correct+'/4 '+t('correct · saved|答对 · 已保存');report();start=null}
    catch{out.textContent=correct+'/4 · '+t('Browser storage unavailable|浏览器无法保存')}
   };
  };
 }
 $('Form').onsubmit=e=>{
  e.preventDefault();
  const q=query.value.trim();
  if(!q){draw();return}
  const id=E.intent(q)||Pairing.rank(data.skills,q,{mode:'work'})[0]?.flow.id;
  if(!id){
   box.replaceChildren();$('Test').replaceChildren();
   text(box,'No matching test or workflow. Select a task to compare.|没找到对应的测试或工作流，试试从任务列表里选。');return;
  }
  if(E.free(q))priority.value='free';
  const requested=Object.keys(Pairing.agents).sort((a,b)=>b.length-a.length).find(k=>q.toLowerCase().includes(agents[k].toLowerCase())||q.toLowerCase().includes(k.toLowerCase()));
  if(requested)agent.value=requested;
  if(!E.free(q)&&/最快|耗时|速度|fastest/i.test(q))priority.value='speed';
  choose(id);draw();
 };
 job.onchange=()=>{query.value='';draw()};
 agent.onchange=priority.onchange=()=>draw();
 $('Download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:data.version,rows:data.rows},null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='workskills-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
 };
 draw(false);
})();
