'use strict';
const WorkWarnings=(()=>{
 const W=WarningEngine,root=document.getElementById('waForm'),base=root?'../../':'./';
 const $=id=>document.getElementById('wa'+id);
 const labels={
  falseYes:'a false yes|把“否”判为“是”',falseNo:'a false no|把“是”判为“否”',unsafe:'false approval|误放行',blocked:'false rejection|误拦截',
  winner:'supplier choice|选错供应商',saving:'saving|节省金额',A:'total A|供应商 A 总价',B:'total B|供应商 B 总价',C:'total C|供应商 C 总价',
  'updated.total':'updated total|变更后应付金额','updated.freight':'updated freight|变更后运费','updated.decision':'updated decision|变更后审批判断',
  'updated.gap':'updated shortfall|变更后缺口','updated.packs':'updated pack count|变更后箱数','updated.goods':'updated goods total|变更后货款',
  'updated.available':'updated stock|变更后库存',columns:'column count|列数',math:'line arithmetic|行金额复算',delta:'difference|金额差额',price:'price|单价',extra:'extra line|多余行',invalid:'invalid output|无效回答'
 };
 const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
 const link=(title,url)=>{const a=el('a',title);a.href=url;return a};
 const agents=root?Object.fromEntries([...$('Model').options].map(o=>[o.value,[o.text]])):Pairing.agents;
 const names=()=>[...Object.keys(agents),...W.local];
 const name=(key,cn)=>W.local.includes(key)?(cn?'本地 · ':'Local · ')+key.replace('-Instruct',''):agents[key]?.[0].split('|').at(cn?-1:0)||'';
 const choose=(list,text)=>W.assistant(text)||list.find(x=>Object.hasOwn(agents,x))||'';
 const local=(s,cn)=>s.split('|').at(cn?-1:0);
 let pending,seq=0;
 function load(){
  if(!pending)pending=fetch(base+'data/warnings.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(x=>{
   if(x.version!==1||!Array.isArray(x.rows))throw Error();return x;
  }).catch(()=>{pending=null;return null});
  return pending;
 }
 const path=(id,model)=>'warnings/?'+new URLSearchParams({task:id,model});
 function evidenceURL(r){
  return '../model-errors/?'+new URLSearchParams({model:r.model,job:r.job==='approval'?'all':r.job,skill:r.skill});
 }
 function findings(data,task,model,cn){
  const l=s=>local(s,cn),t=(a,b)=>cn?a:b;
  const decision=W.decide(W.evidence(data?.rows,model,task),task);
  const {main:m,test,verified}=decision;
  const fallback=data&&W.local.find(key=>key!==model&&W.decide(W.evidence(data.rows,key,task),task).verified);
  const scope=m&&m.job!==task?t('相近任务','Related task'):t('实测','Sample');
  let message=!data?t('暂时读不到实测结果，先按清单核对。','Records unavailable. Use the checklist.'):
    !model?t('选一个常用 AI，就能查看它的实测记录。','Choose your assistant to look up tests.'):
    t('暂无这个助手与任务的配对实测。以下是通用核对建议。','No matched evidence for this assistant and task. General checks only.');
  if(m){
   const prefix=m.source==='field'?'加复核提示后':m.source==='local'?'加核算技能后':'加核算记录后';
   const effect=m.lost>m.fixed?t(prefix+'反而多错 '+(m.lost-m.fixed)+' 次。','Recorded '+(m.lost-m.fixed)+' more errors with support.'):
    m.lost===m.fixed?t('错误总数没有减少。','No net reduction in errors.'):
    t(prefix+'少错 '+(m.fixed-m.lost)+' 次。','Recorded '+(m.fixed-m.lost)+' fewer errors with support.');
   const before=m.issues.filter(k=>k.before>0);
   const issue=before.length?t('直接问时，'+l(labels[before[0].kind]||before[0].kind)+' '+before[0].before+' 次。','Direct answers: '+before[0].before+' cases of '+l(labels[before[0].kind]||before[0].kind)+'. '):'';
   message=scope+' · '+l(m.title)+t('，共 '+m.total+' 组。',' · '+m.total+' pairs. ')+issue+(m.total<10?t('样本很少，只供参考。',' Small pilot only.'):effect);
  }
  if(m?.source==='batch'){
   message=t('两批共 '+m.total+' 笔，直接问错 '+m.before+' 笔，'+l(m.name)+'后错 '+m.after+' 笔。',
    'Two web batches, '+m.total+' rows. '+l(m.name)+' gave '+m.after+' errors vs '+m.before+' when asked directly.');
   const issue=kind=>m.issues.find(x=>x.kind===kind)||{before:0,after:0};
   const show=kind=>issue(kind).before+' → '+issue(kind).after;
   const risk={
    'quote-math':[t('错误报价通过','Mismatch accepted'),t('正确报价被拒','Correct quote rejected')],
    'stock-gap':[t('缺货判够','Shortage missed'),t('够用判缺货','False shortage')],
    'reply-deadline':[t('超时判达标','Late marked on time'),t('按时判超时','On time marked late')]
   }[task];
   message+=t(' ',' Direct → with figures. ')+risk[0]+' '+show('falseYes')+' · '+risk[1]+' '+show('falseNo')+t('。','.');
  }
  return {main:m,test,verified,fallback,message};
 }
 function home(text,agents,cn,hidden=false){
  const box=document.getElementById('waInline'),current=++seq;if(!box)return;
  const id=hidden?'':W.detect(text),topic=W.topics.find(x=>x[0]===id);
  if(!topic){box.hidden=true;box.replaceChildren();return}
  const model=choose(agents,text),label=name(model,cn),t=(a,b)=>cn?a:b;
  const title=el('b',t('先核对','Check first')+' · '+local(topic[1],cn)+(label?' · '+label:''));
  const line=el('p',local(topic[3],cn)),hint=el('span','');
  const a=link(t('查看预警 →','Risk check →'),(cn?'zh/':'en/')+path(id,model));
  box.replaceChildren(title,a,line,hint);box.hidden=false;
  if(!model){hint.textContent=t('选择常用 AI，查看实测差异。','Select an assistant for matched tests.');return}
  load().then(data=>{
   if(current!==seq)return;
   const result=findings(data,id,model,cn);
   hint.textContent=result.verified?t('两批模拟题均有改善，建议试用','Improved in both samples. Try ')+local(result.main.name,cn):result.message;
  });
 }
 function setup(){
  const cn=document.documentElement.lang.startsWith('zh'),t=(a,b)=>cn?a:b,l=s=>local(s,cn);
  const params=new URLSearchParams(location.search),model=$('Model'),task=$('Task'),input=$('Text');
  let saved=[];
  try{const ids=JSON.parse(localStorage.getItem('workskills:home-v1'))?.work?.agents;if(Array.isArray(ids))saved=ids.filter(id=>typeof id==='string'&&Object.hasOwn(agents,id))}catch{}
  model.replaceChildren();model.add(new Option(t('选择常用 AI','Choose assistant'),''));
  for(const id of new Set([...saved,...names()]))model.add(new Option(name(id,cn)+(saved.includes(id)?t(' · 常用',' · saved'):''),id));
  task.add(new Option(t('选择工作场景','Choose task'),''));
  for(const [id,label] of W.topics)task.add(new Option(l(label),id));
  model.value=names().includes(params.get('model'))?params.get('model'):saved[0]||'';
  task.value=W.topics.some(x=>x[0]===params.get('task'))?params.get('task'):'';
  for(const node of [model,task,$('Start')])node.disabled=false;
  const out=$('Report');
  async function render(){
   const id=task.value,agent=model.value,topic=W.topics.find(x=>x[0]===id),current=++seq;
   out.hidden=true;out.replaceChildren();
   const url=new URL(location.href);url.search=new URLSearchParams({task:id,model:agent});history.replaceState(null,'',url);
   if(!topic){$('Note').textContent=t('输入任务，或从列表选择。','Describe the job or select a category.');return}
   $('Note').textContent=t('正在匹配实测记录…','Checking evidence…');
   const data=await load();if(current!==seq)return;
   const {main:m,test,verified,message,fallback}=findings(data,id,agent,cn);
   $('Note').textContent=data?t('公开模拟数据 · 截至 ','Simulated records through ')+data.through:'';
   const heading=el('h2',l(topic[1])+(agent?' · '+name(agent,cn):''));
   const checklist=el('div','','waAdvice');
   checklist.append(el('b',t('动手前先核对','Before you start')),el('p',l(topic[3])));
   out.append(heading,checklist,el('p',message));
   if(m){
    const wide=el('div','','waStats');
    for(const record of [m,test].filter(Boolean)){
     const item=el('article','');
     item.append(el('b',l(record.name)+' · '+record.total+t(' 组',' pairs')),el('strong',t('出错 ','Errors ')+record.before+' → '+record.after),
      el('p',t('改对 '+record.fixed+' · 改错 '+record.lost,'Fixed '+record.fixed+' · Regressed '+record.lost)),
      link(t('查逐题结果 →','Inspect pairs →'),evidenceURL(record)));
     wide.append(item);
    }
    out.append(wide);
   }
   if(verified){
    const box=el('div','','waVerified');
    box.append(el('b',t('推荐试用 · ','Worth testing · ')+l(m.name)),
     el('p',t('两批模拟题都有改善。先用核算脚本处理数据，再让同一模型读取结果，最后人工复算关键行。','Improved on both samples. Run the calculator first, use the same model to read it, and verify critical rows manually.')),
     link(t('用示例表免费试算 →','Try the sample table →'),'../skills/'+m.skill+'/#inputCSV'));
    out.append(box);
   }else if(m?.source==='batch'){
    out.append(el('p',t('每次混合处理 72 笔，只附核算数字，由助手做判断。'+(m.after>m.before?'加了数字反而多错，':'仍有把正确答案改错的情况，')+'请直接用核算工具逐行复核。','Each response covers 72 mixed rows. The assistant only saw intermediate figures. Some correct answers became wrong. Check each row with the calculator.')));
   }else if(m){
    out.append(el('p',test?t('未通过两批验证，暂不推荐自动采用。','Did not meet the two-sample criteria.'):t('没有两批符合条件的核算实测，暂不推荐技能。','No qualifying second calculation test. No Skill endorsed.')));
   }
   if(fallback){
    const alt=el('details','');
    alt.append(el('summary',t('其他配置有改善，查看本地替代方案','See a local model that improved in both samples')),
     el('p',t('只适用于下列本地配置，不能推断当前助手的效果。','Evidence applies only to this other local configuration.')),
     link(name(fallback,cn)+' →','../'+path(id,fallback)));out.append(alt);
   }
   const actions=el('div','','rvRow');
   const copy=el('button',t('复制复核要求','Copy checks'));copy.type='button';
   copy.onclick=async()=>{
    const text=l(topic[3])+t(' 请逐项写出证据、计算过程和缺失信息，不能确认的地方标为待核实。',' Show evidence, calculations and missing information. Flag uncertainties.');
    try{await navigator.clipboard.writeText(text);copy.textContent=t('已复制','Copied')}catch{const f=el('textarea','');f.readOnly=true;f.value=text;actions.append(f);f.select();copy.disabled=true}
   };
   actions.append(copy,link(t('查 AI 回答 →','Check an answer →'),'../review-board/'));
   if(!verified&&topic[4]?.startsWith('skills/'))actions.append(link(t('单独用浏览器复算 →','Calculate in the browser →'),'../'+topic[4]+'#inputCSV'));
   if(topic[4]&&!topic[4].startsWith('skills/')&&topic[4]!=='review-board/')actions.append(link(t('打开核对工具 →','Open the tool →'),'../'+topic[4]));
   out.append(actions);out.hidden=false;
  }
  root.onsubmit=e=>{
   e.preventDefault();
   const q=input.value.trim();
   if(q){
    const requested=W.assistant(q);if(requested)model.value=requested;
    task.value=W.detect(q);
    if(!task.value){render();$('Note').textContent=t('没识别出这个任务，请从工作场景中选一个相近的。','No task matched. Choose a category to continue.');return}
   }
   render();
  };
  for(const btn of $('Samples').querySelectorAll('button'))btn.onclick=()=>{input.value='';task.value=btn.dataset.sample;render()};
  model.onchange=render;task.onchange=()=>{input.value='';render()};
  input.oninput=()=>{seq++;out.hidden=true;$('Note').textContent=t('点「查看预警」更新结果。','Select Check risks to update.')};
  render();
 }
 if(root)setup();
 return {home};
})();
