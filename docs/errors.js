'use strict';
(()=>{
 const $=id=>document.getElementById('err'+id),zh=document.documentElement.lang.startsWith('zh');
 const t=(cn,en)=>zh?cn:en,local=text=>text.split('|')[+zh]||text.split('|')[0];
 const make=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
 const modelName=m=>m==='doubao'?t('豆包 · 网页版','Doubao · web'):m==='deepseek'?t('DeepSeek · 网页版','DeepSeek · web'):m.replace('-Instruct','');
 const terms={unsafe:'False approval|误放行',blocked:'False rejection|误拦截',falseYes:'False yes|应答否却答是',falseNo:'False no|应答是却答否',invalid:'Invalid answer|无效回答',
  A:'Total A|供应商 A 总价',B:'Total B|供应商 B 总价',C:'Total C|供应商 C 总价',winner:'Supplier choice|供应商选择',saving:'Saving|节省金额',
  available:'Available units|可用库存',gap:'Shortfall|缺口',goods:'Goods|货款',total:'Total|应付总额',packs:'Pack count|箱数',freight:'Freight|运费',decision:'Decision|审批判断',
  columns:'Column count|列数',duplicate:'Duplicate ID|重复行',missingRow:'Missing row|漏行',math:'Line arithmetic|行金额复算',delta:'Difference|金额差额',quantity:'Quantity|数量',price:'Unit price|单价',missing:'Missing items|漏列项目',extra:'Extra items|多列项目'};
 function kind(id){
  const [p,f]=id.split('.');
  return (f?p==='initial'?t('变更前 · ','Initial · '):t('变更后 · ','Updated · '):'')+local(terms[f||p]||id);
 }
 const labels={errors:t('任一版出错','Any error'),lost:t('改错','Regressed'),fixed:t('改对','Fixed'),neither:t('两版都错','Both wrong'),both:t('两版都对','Both right'),repeat:t('加技能后两轮都错','Wrong twice with Skill'),persistent:t('两版各测两轮都错','Wrong in all four'),all:t('全部对照','All pairs')};
 const answers={approve:t('通过','Approve'),hold:t('暂缓','Hold'),Y:t('是','Yes'),N:t('否','No'),INVALID:t('无效回答','Invalid answer')};
 const query=new URLSearchParams(location.search);
 let groups,selection,rows,repeat,shown,limit;
 function options(id,entries,val){
  const select=$(id);select.replaceChildren(...entries.map(([k,n])=>new Option(n,k)));
  if(entries.some(([k])=>k===val))select.value=val;
 }
 function setTasks(job,skill){
  const list=groups.filter(g=>g.model===$('Model').value),tasks=new Map();
  if(list.some(g=>g.source==='web'))tasks.set('all',t('采购审批 · 全部 100 题','All 100 approvals'));
  for(const g of list)tasks.set(g.job,local(g.title));
  options('Job',[...tasks],job);setSkills(skill);
 }
 function setSkills(skill){
  const choices=available();
  options('Skill',[...new Map(choices.map(g=>[g.skill,local(g.name)]))],skill||choices.find(g=>g.skill===g.job)?.skill);
  $('Skill').disabled=$('Skill').options.length===1;
  display();
 }
 function available(){
  return groups.filter(g=>g.model===$('Model').value&&($('Job').value==='all'?g.source==='web':g.job===$('Job').value));
 }
 function display(){
  const selected=available().filter(g=>g.skill===$('Skill').value);
  selection=selected[0];rows=selected.flatMap(g=>g.records.map(r=>({...r,job:g.job,title:g.title})));
  const web=selection.source==='web',files=selection.source==='files',s=ErrorStats.measure(rows);
  const delta=s.after-s.before;
  const batch=selection.source==='batch';
  $('Headline').textContent=delta===0?t('错误次数不变','Same number of errors'):delta>0?t('加技能后，多错了 '+delta+' 次','With Skill: '+delta+' more errors'):t('加技能后，少错了 '+(-delta)+' 次','With Skill: '+(-delta)+' fewer errors');
  $('Headline').className=delta>0?'more':delta<0?'less':'';
  if(selection.source==='field')$('Headline').textContent=$('Headline').textContent.replace('加技能','加提示').replace('With Skill','With checklist');
  if(batch)$('Headline').textContent=$('Headline').textContent.replace('加技能','附核算数字').replace('With Skill','With figures');
  $('Size').textContent=t('同题对照 '+s.total+' 组',s.total+' matched pairs');
  $('Bars').replaceChildren();
  for(const [label,n] of [[t('直接问','Direct'),s.before],[batch?t('附数字','Figures'):t('加技能','With Skill'),s.after]]){
   const line=make('div','','errBar'),track=make('div',''),fill=make('i','');
   fill.style.width=(100*n/s.total)+'%';track.append(fill);
   line.append(make('span',label),track,make('b',t('错 '+n+' / '+s.total,n+' / '+s.total+' wrong')));$('Bars').append(line);
  }
  $('Bridge').replaceChildren();
  const outcomes=['fixed','lost','neither','both'];
  for(const id of outcomes){
   const b=make('button',labels[id]+' '+s[id],id);b.onclick=()=>jump(id,'');$('Bridge').append(b);
  }
  repeat=ErrorStats.repeats(rows);
  const common=[...repeat.before].filter(id=>repeat.after.has(id)).length;
  if(web){
   $('Repeat').textContent=t('每题测两轮。'+repeat.questions+' 道题中，两轮都错的题从 '+repeat.before.size+' 道变为 '+repeat.after.size+' 道，其中 '+common+' 道在两种问法下都连续答错。',repeat.questions+' questions, two rounds each. Wrong in both rounds: '+repeat.before.size+' direct, '+repeat.after.size+' with Skill. '+common+' wrong in all four attempts.');
  }else $('Repeat').textContent=files?t('仅 4 道多字段题，任一字段有误就算该题答错。','Only four tasks. One incorrect field fails the entire task.'):t('本地模型模拟题。不同技能共用同题的直接回答，不合并计算。','Local simulation. Skills share the same baseline. Do not add the comparisons together.');
  if(batch){
   const scores=[1,2].map(b=>{
    const m=ErrorStats.measure(rows.filter(r=>r.batch===b));
    return t('第 '+b+' 批错 ','Batch '+b+' errors ')+m.before+' → '+m.after;
   });
   $('Repeat').textContent=scores.join(' · ')+t('。每批该任务 24 笔，混在 72 笔中一次回答。仅提供中间值，最终判断由助手给出。',' · 24 of 72 mixed rows per batch. The assistant made the decision using intermediate values.');
  }
  $('Alt').replaceChildren();
  if(selection.source==='field')$('Repeat').textContent=t('仅测试一句复核提示，未执行外部技能。成对的两题只改一个条件，答案相反。','A checklist prompt only. No external Skill was run. Paired variants change one condition and have opposite answers.');
  if(selection.source==='retest')$('Repeat').textContent=t('独立复测的 32 张新表，每张仅问一题。技能先生成核算结果，再由模型回答。','32 additional five-row sheets, one question per sheet. The model reads the calculated result.');
  if(web){
   if(common){
    const btn=make('button',t('查这 '+common+' 道反复答错的题 →','Inspect '+common+' repeated failures →'));
    btn.onclick=()=>jump('persistent','');$('Alt').append(btn);
   }
   $('Repeat').append(make('span',t(' 网页版内置工具和版本可能变化。',' Web tools and model versions may vary.')));
  }
  for(const other of available().filter(g=>g.skill!==selection.skill)){
   const a=ErrorStats.measure(other.records);
   const button=make('button',local(other.name)+t(' · 错 '+a.after+'/'+a.total+'，切换查看 →',' · '+a.after+'/'+a.total+' wrong. Compare →'));
   button.onclick=()=>{$('Skill').value=other.skill;display()};$('Alt').append(button);
  }
  $('Explain').textContent=files?t('一题可能错多处。每行单独统计对应字段，点击查看原始差异。','A task may have several wrong fields. Select a field to see its mismatches.'):t('按错误出现次数统计。点击一行查看涉及这类错误的题。','Counts of observed errors. Choose a row to inspect examples.');
  const kinds=ErrorStats.counts(rows);
  $('Kinds').replaceChildren();
  const head=make('div','','errKind');
  for(const k of [t('错误','Error'),t('直接问','Direct'),batch?t('附数字','Figures'):t('加技能','Skill'),t('消除','Removed'),t('新增','New')])head.append(make('span',k));
  $('Kinds').append(head);
  const risk=batch&&{
   'quote-math':[t('错误报价通过','Mismatch accepted'),t('正确报价被拒','Correct quote rejected')],
   'stock-gap':[t('缺货判够','Shortage missed'),t('够用判缺货','False shortage')],
   'reply-deadline':[t('超时判达标','Late marked on time'),t('按时判超时','On time marked late')]
  }[selection.job];
  const describe=id=>risk?risk[+(id==='falseNo')]:kind(id);
  for(const k of kinds){
   const b=make('button','','errKind');
   b.append(make('strong',describe(k.kind)),make('span',k.before),make('span',k.after),make('span',k.removed,'less'),make('span',k.added,'more'));
   b.onclick=()=>jump('errors',k.kind);$('Kinds').append(b);
  }
  if(!kinds.length)$('Kinds').append(make('p',t('这一组没有观察到错误。','No errors observed in this sample.')));
  options('Kind',[['',t('全部类型','All types')],...kinds.map(x=>[x.kind,describe(x.kind)])]);
  options('Outcome',['errors',...outcomes,...web?['repeat','persistent']:[],'all'].map(id=>[id,labels[id]]));
  filter();
 }
 function jump(status,k){
  $('Outcome').value=status;$('Kind').value=k;filter();$('List').scrollIntoView({block:'start'});$('Outcome').focus({preventScroll:true});
 }
 function filter(){
  const type=$('Kind').value,status=$('Outcome').value;
  shown=rows.filter(r=>{
   if(type&&![...r.old,...r.now].includes(type))return false;
   if(status==='repeat')return repeat.after.has(r.id);
   if(status==='persistent')return repeat.before.has(r.id)&&repeat.after.has(r.id);
   if(status==='errors')return r.old.length+r.now.length>0;
   return status==='all'||ErrorStats.outcome(r)===status;
  });
  if(status==='persistent'||status==='repeat')shown.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true})||a.round-b.round);
  const url=new URL(location.href);
  for(const id of ['Model','Job','Skill','Outcome','Kind'])url.searchParams.set(id.toLowerCase(),$(id).value);
  history.replaceState(null,'',url);
  limit=8;paint();
 }
 function paint(){
  $('Count').textContent=t(shown.length+' 组对照，涉及 '+new Set(shown.map(r=>r.id)).size+' 道题',shown.length+' pairs across '+new Set(shown.map(r=>r.id)).size+' questions');
  $('Rows').replaceChildren();$('Export').disabled=!shown.length;
  for(const r of shown.slice(0,limit)){
   const item=make('details',''),status=ErrorStats.outcome(r);
   const round=selection.source==='web'?t('第 '+r.round+' 轮','Round '+r.round):r.date;
   const sum=make('summary',r.id+' · '+local(r.title)+' · '+round);
   sum.append(make('span',labels[status],status));item.append(sum);
   for(const [label,value,errors] of [[t('直接问','Direct'),r.before,r.old],[selection.source==='batch'?t('附数字','Figures'):t('加技能','With Skill'),r.after,r.now],[t('标准答案','Reference'),r.expected,null]]){
    const line=make('div','','errAnswer');
    line.append(make('b',label),make('code',answers[value]||value));
    if(errors)line.append(make('span',errors.length?errors.map(kind).join(' / '):t('正确','Correct'),errors.length?'more':'less'));
    item.append(line);
   }
   item.append(make('p',r.date+' · '+selection.suite+' · '+selection.skill));
   const source=selection.source;
   if(source!=='files'){
    const box=make('div','');item.append(box);
    const job=r.job;
    item.addEventListener('toggle',async()=>{
     if(!item.open||box.childElementCount)return;
     box.textContent=t('读取题面中…','Loading…');
     try{
      if(source==='batch'){
       const [a,b,c]=r.v;
       const [question,equation]={
        'quote-math':[t('数量 × 单价是否等于报价总额（分）？','Does quantity × unit price match the quote in cents?'),a+' × '+b+' = '+r.part+'  ·  '+r.part+' = '+c],
        'stock-gap':[t('现存扣除预留，是否够用？','Does stock minus reservations cover demand?'),a+' − '+b+' = '+r.part+'  ·  '+r.part+' ≥ '+c],
        'reply-deadline':[t('回复时间减收到时间，是否在时限内（分钟）？','Is the first reply within the time limit in minutes?'),b+' − '+a+' = '+r.part+'  ·  '+r.part+' ≤ '+c]
       }[job];
       box.replaceChildren(make('b',question),make('p',equation+' ?  '+answers[r.expected]));return;
      }
      if(source==='field'){
       const pack=await get('field/cases'),q=pack.rows.find(x=>x.id===r.qid),c=pack.cases.find(x=>x.id===q.caseId);
       if(q.expected!==r.expected||pack.version!==selectionVersion)throw Error();
       box.replaceChildren(make('b',c.title),make('p',q.question),make('p',c.why),make('p',pack.hint));return;
      }
      if(source==='retest'){
       box.replaceChildren(make('pre',r.prompt),make('pre',r.withTool));return;
      }
      const data=await get(source==='local'?'data/'+job:'audit/decision100');
      if(source==='web'){
       const g=data.groups.find(x=>x.key===job),q=g.rows.find(x=>x.id===r.id);
       if(data.version!==selectionVersion||q.yes!==(r.expected==='approve'))throw Error();
       box.replaceChildren(make('b',q.why),make('p',g.rule),make('code',q.input.join(', ')));
      }else{
       const q=data.find(x=>x.id===r.id);
       if(q.expected!==r.expected||q.date!==r.date)throw Error();
       box.replaceChildren(make('b',q.claim),make('pre',q.prompts.direct),make('pre',q.prompts[skill]));
      }
     }catch{box.textContent=t('题面读取失败，重新展开可重试。','Could not load evidence. Close and reopen to retry.')}
    });
    const selectionVersion=selection.suite,skill=selection.skill;
   }else{
    const a=make('a',t('查看文件核对方法 →','See file checks →'));a.href='../field-test/#audit';item.append(a);
   }
   $('Rows').append(item);
  }
  $('More').hidden=limit>=shown.length;
 }
 const cache=new Map();
 async function get(name){
  if(!cache.has(name))cache.set(name,fetch('../../'+name+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{cache.delete(name);throw e}));
  return cache.get(name);
 }
 async function start(){
  const index=await get('data/model-errors');
  if(index.version!==1)throw Error('version');
  groups=index.groups;ErrorStats.validate(groups);
  const keys=new Set(groups.map(g=>g.model));
  options('Model',[...keys].map(m=>[m,modelName(m)]),query.get('model'));
  $('Model').onchange=()=>setTasks($('Job').value,$('Skill').value);
  $('Job').onchange=()=>setSkills();
  $('Skill').onchange=display;
  $('Kind').onchange=$('Outcome').onchange=filter;
  $('More').onclick=()=>{const expanded=[...$('Rows').children].map(d=>d.open);
   limit+=8;paint();
   expanded.forEach((open,i)=>{if(open)$('Rows').children[i].open=true})};
  $('Export').onclick=()=>{
   const a=make('a','');a.href=URL.createObjectURL(new Blob(['\ufeff',ErrorStats.csv(selection,shown)],{type:'text/csv;charset=utf-8'}));
   a.download='workskills-'+selection.model+'-'+$('Job').value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  setTasks(query.get('job'),query.get('skill'));
  for(const id of ['Outcome','Kind']){
   const value=query.get(id.toLowerCase());
   if([...$(id).options].some(o=>o.value===value))$(id).value=value;
  }
  filter();$('Loading').hidden=true;$('Ready').hidden=false;
  if(location.hash==='#errReady')$('Ready').scrollIntoView({block:'start'});
 }
 start().catch(()=>{$('Loading').textContent=t('暂时无法读取完整记录，请刷新重试。','Incomplete data. Please refresh to retry.')});
})();
