'use strict';
(()=>{
 const $=id=>document.getElementById('fl'+id),zh=document.documentElement.lang.startsWith('zh'),t=(cn,en)=>zh?cn:en;
 const node=(parent,tag,text='',cls='')=>{
  const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
 };
 const option=(select,value,text)=>{node(select,'option',text).value=value};
 const label=r=>r.model.replace('-Instruct','')+' · '+r.runtime.split(' ')[0];
 const word=x=>({Y:'Yes',N:'No',INVALID:t('无效','Invalid')})[x]||'—';
 const ratio=(a,b)=>b?Math.round(1000*a/b)/10+'%':'—';
 const modes=['direct','checklist'];
 const filters={all:t('全部','All'),losses:t('改错','Lost'),gains:t('改对','Fixed'),fail:t('两次都错','Still wrong'),diff:t('环境分歧','Disagreement')};
 let selected='all',limit=8;
 function guide(cases){
  const pick=$('Example'),mode=$('Mode'),pair=$('Pair'),verdict=$('Verdict');
  for(const c of cases)option(pick,c.id,c.id+' · '+c.title);
  // Keep both attempts for the current case only. Highlight the changed value
  // on screen without altering the exact evaluation prompt that gets copied.
  const attempts=new Map();
  function questionText(card,question,other){
   let first=0,last=0;
   const n=Math.min(question.length,other.length);
   while(first<n&&question[first]===other[first])first++;
   while(last<n-first&&question.at(-last-1)===other.at(-last-1))last++;
   while(first>0&&/[0-9.:]/.test(question[first-1]))first--;
   while(last>0&&/[0-9.:]/.test(question[question.length-last]))last--;
   if(first===n-last){first=Math.max(0,first-1);last=Math.max(0,last-1)}
   const p=node(card,'p',question.slice(0,first));
   node(p,'mark',question.slice(first,question.length-last));
   p.append(question.slice(question.length-last));
  }
  function render(){
   const c=cases.find(item=>item.id===pick.value);
   const questions=c.rows.filter(q=>q.mode===mode.value).sort((a,b)=>a.id.localeCompare(b.id));
   if(!attempts.has(mode.value))attempts.set(mode.value,new Map());
   const answers=attempts.get(mode.value);
   pair.replaceChildren();verdict.replaceChildren();
   function check(){
    verdict.replaceChildren();
    if(answers.size!==2){
     const left=questions.findIndex(q=>!answers.has(q.id))+1;
     node(verdict,'span',t('再把第 '+left+' 题发到新对话，选完就能看答案。','Ask question '+left+' in a fresh chat to finish.'));
     return;
    }
    const correct=questions.filter(q=>answers.get(q.id)===q.expected).length;
    node(verdict,'strong',t('答对 '+correct+'/2 题 · '+(correct===2?'本例通过':'本例未通过'),correct+'/2 correct · '+(correct===2?'Case passed':'Case not passed')));
    questions.forEach((q,i)=>{
     const value=answers.get(q.id),ok=value===q.expected;
     node(verdict,'span',(ok?'✓ ':'✕ ')+t('第 '+(i+1)+' 题 · 记录 ','Q'+(i+1)+' · Recorded ')+word(value)+t('，正确答案 ', ', expected ')+word(q.expected),ok?'flPass':'flFail');
    });
    node(verdict,'p',t('判断依据　','Rule · ')+c.why);
    if(c.id==='F001')node(verdict,'p',t('买 24 件，甲 248 元、乙 284 元，甲更便宜。买 25 件，甲要买三箱，共 368 元，乙只要 295 元。','24 units cost 248 from A or 284 from B. At 25 units A needs three packs costing 368, while B costs 295.'));
    if(attempts.get('direct')?.size===2&&attempts.get('checklist')?.size===2){
     const points=m=>c.rows.filter(q=>q.mode===m&&attempts.get(m).get(q.id)===q.expected).length;
     node(verdict,'b',t('本组对照　直接问 ','This case · Direct ')+points('direct')+'/2　'+t('加清单 ','Checklist ')+points('checklist')+'/2');
    }else node(verdict,'small',t('想看提示有没有用？保持同一模型，切换上方提问方式再测一轮。','Try the other prompt style with the same model to check whether the reminder helps.'));
   }
   questions.forEach((q,i)=>{
    const card=node(pair,'section','','flQuestion');
    const top=node(card,'div','','flStartHead');
    node(top,'b',t('第 '+(i+1)+' 题','Question '+(i+1)));
    const copy=node(top,'button',t('复制第 '+(i+1)+' 题','Copy prompt '+(i+1)),'primary');
    copy.type='button';
    copy.onclick=async()=>{
     try{
      await navigator.clipboard.writeText(q.prompt);
      copy.textContent=t('已复制 ✓','Copied ✓');
      card.querySelector('.flTip').textContent=t('粘贴到新对话，发送后回来选答案。','Paste in a new chat, then record the response.');
     }catch{window.prompt(t('请手动复制完整题目','Copy the entire prompt'),q.prompt)}
    };
    questionText(card,q.question,questions[1-i].question);
    node(card,'small',t('复制时会附上答题要求。','Includes answer instructions in Chinese.'),'flTip');
    const group=node(card,'div','','flChoices');
    group.setAttribute('role','group');group.setAttribute('aria-label',t('第 '+(i+1)+' 题 AI 的回答','AI response to question '+(i+1)));
    node(group,'span',t('AI 回答','AI said'));
    for(const value of ['Y','N','INVALID']){
     const choice=node(group,'button',value==='INVALID'?t('其他','Other'):word(value));
     choice.type='button';choice.setAttribute('aria-pressed',answers.get(q.id)===value);
     choice.onclick=()=>{
      answers.set(q.id,value);
      for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',b===choice);
      check();
     };
    }
   });
   if(answers.size)check();
  }
  pick.onchange=()=>{attempts.clear();render()};
  mode.onchange=render;
  for(const button of document.querySelectorAll('[data-pilot-case]')){
   button.hidden=false;
   button.onclick=()=>{
    if(pick.value!==button.dataset.pilotCase){
     pick.value=button.dataset.pilotCase;pick.onchange();
    }
    pick.focus({preventScroll:true});
    pick.scrollIntoView({block:'center'});
   };
  }
  $('Again').onclick=()=>{attempts.delete(mode.value);render()};
  $('Next').onclick=()=>{
   pick.selectedIndex=(pick.selectedIndex+1)%cases.length;
   attempts.clear();render();pick.focus({preventScroll:true});pick.scrollIntoView({block:'center'});
  };
  render();$('Practice').hidden=false;$('Loading').hidden=true;
 }
 function openGuide(){
  const id=location.hash.slice(1);
  if(!['decision100','audit','paired','skill-test','doubao','workbuddy','flImport','scores','start'].includes(id))return;
  const target=document.getElementById(id);
  if(target.tagName==='DETAILS')target.open=true;
  target.scrollIntoView({block:'start'});
 }
 window.addEventListener('hashchange',openGuide);
 for(const a of document.querySelectorAll('.flPaths a'))a.onclick=()=>{if(a.hash===location.hash)openGuide()};
 async function start(){
  const [pack,llama,ort]=await Promise.all(['cases','llama','ort'].map(async n=>{
   const res=await fetch('../../field/'+n+'.json');if(!res.ok)throw Error('load');return res.json();
  }));
  const original=[...FieldScore.read(llama,pack),...FieldScore.read(ort,pack)];
  let runs=original;
  const cases=pack.cases.map(c=>({...c,rows:pack.rows.filter(q=>q.caseId===c.id)}));
  guide(cases);
  for(const c of cases.filter((c,i)=>!i||c.topic.zh!==pack.cases[i-1].topic.zh))option($('Topic'),c.topic.zh,zh?c.topic.zh:c.topic.en);
  const filtered=()=>cases.filter(c=>!$('Topic').value||c.topic.zh===$('Topic').value);
  function drawScores(){
   const parent=$('Scores');parent.replaceChildren();
   const scope=filtered();
   for(const [i,r] of runs.entries()){
    const s=FieldScore.compare(scope,r);
    const box=node(parent,'section','','flScore');
    node(box,'strong',(i>=original.length?t('本机导入 · ','Imported · '):'')+label(r));
    node(box,'small',r.format+' · '+r.device.replace('RTX 3050 Laptop','RTX 3050'));
    for(const m of modes){
     const stat=s[m],line=node(box,'div','','flLine');
     node(line,'span',m==='direct'?t('直接','Direct'):t('加清单','Checklist'));
     node(line,'b',ratio(stat.correct,stat.total));
     node(line,'small',stat.correct+'/'+stat.total);
     const bar=node(box,'div','','flBar '+m);
     node(bar,'i').style.width=(stat.total?100*stat.correct/stat.total:0)+'%';
     node(box,'small',t('两题全对 ','Both right ')+stat.both+'/'+stat.complete+t(' 例',''));
    }
    const delta=node(box,'div','','flDelta');
    node(delta,'b',t('改对 ','Fixed ')+s.gains);node(delta,'b',t('改错 ','Lost ')+s.losses);
    const more=node(box,'details');node(more,'summary',t('误判与耗时','Errors & timing'));
    node(more,'small',t('可对照 ','Matched ')+s.paired+'/'+(scope.length*2));
    for(const m of modes){
     const v=s[m];
     node(more,'small',(m==='direct'?t('直接','Direct'):t('加清单','Checklist'))+' · '+t('错答是 ','False yes ')+v.fp+t('，错答否 ', ', false no ')+v.fn+t('，无效 ', ', invalid ')+v.invalid+' · P50 '+(v.median===null?'—':v.median.toFixed(1)+' ms'));
    }
   }
  }
  const answer=(r,q)=>r.byId.get(q.id)?.answer;
  function matches(c,r){
   const direct=c.rows.filter(q=>q.mode==='direct');
   if(selected==='all')return true;
   if(selected==='diff')return c.rows.some(q=>answer(original[0],q)!==answer(original[3],q));
   return direct.some(q=>{
    const a=answer(r,q),b=answer(r,c.rows.find(y=>y.mode==='checklist'&&y.expected===q.expected));
    if(!a||!b)return false;
    if(selected==='fail')return a!==q.expected&&b!==q.expected;
    return selected==='gains'?a!==q.expected&&b===q.expected:a===q.expected&&b!==q.expected;
   });
  }
  function drawCases(reset=true){
   if(reset)limit=8;
   const r=runs[Number($('Run').value)],query=$('Query').value.trim().toLowerCase();
   const items=filtered().filter(c=>matches(c,r)&&[c.id,c.title,c.why,c.topic.zh,c.topic.en,...c.rows.map(q=>q.question)].join(' ').toLowerCase().includes(query));
   $('Count').textContent=items.length+t(' 例',' cases');
   $('More').hidden=items.length<=limit;
   const list=$('Cases');list.replaceChildren();
   for(const b of $('Filters').children)b.setAttribute('aria-pressed',selected===b.dataset.key);
   const diff=selected==='diff';$('Run').disabled=diff;
   if(diff)node(list,'p',t('固定比较 Qwen2.5 0.5B 在 llama.cpp 与 ONNX 上的回答。相同问题出现不同答案，不代表差异仅由运行环境造成。','Same Qwen2.5 0.5B question, different answers across the two configurations.'));
   if(!items.length)node(list,'p',t('没有符合条件的案例，试试更换筛选。','No matching cases. Try another filter.'));
   for(const c of items.slice(0,limit)){
    const item=node(list,'details','','flCase');
    const head=node(item,'summary');
    node(head,'small',c.id+' · '+(zh?c.topic.zh:c.topic.en));node(head,'b',c.title);
    if(!diff){
     const s=FieldScore.compare([c],r);
     node(head,'span',[s.direct,s.checklist].map(x=>x.total===2?x.correct+'/2':'—').join(' → '));
    }
    for(const q of c.rows.filter(x=>x.mode==='direct')){
     const block=node(item,'section');
     node(block,'p',q.question);
     node(block,'b',t('答案 ','Expected ')+word(q.expected));
     for(const row of c.rows.filter(x=>x.expected===q.expected).sort((a,b)=>modes.indexOf(a.mode)-modes.indexOf(b.mode))){
      const line=node(block,'div','','flAnswer');
      node(line,'small',row.mode==='direct'?t('直接','Direct'):t('加清单','Checklist'));
      for(const run of diff?[original[0],original[3]]:[r]){
       const a=answer(run,row);
       node(line,'span',(diff?run.runtime.split(' ')[0]+' ':'')+word(a)+(a?(a===row.expected?' ✓':' ✕'):''),!a?'':a===row.expected?'flPass':'flFail');
      }
      const button=node(line,'button',t('复制题目','Copy prompt'));
      button.onclick=async()=>{try{await navigator.clipboard.writeText(row.prompt);button.textContent=t('已复制','Copied')}catch{window.prompt(t('复制题目','Copy prompt'),row.prompt)}};
     }
    }
    node(item,'p',t('判断依据　','Rule · ')+c.why,'flRule');
   }
  }
  function refresh(index=0){
   $('Run').replaceChildren();
   runs.forEach((r,i)=>option($('Run'),i,(i>=original.length?t('导入 · ','Imported · '):'')+label(r)));
   $('Run').value=String(index);selected='all';$('Reset').hidden=runs===original;
   drawScores();drawCases();
  }
  for(const [key,value] of Object.entries(filters)){
   const b=node($('Filters'),'button',value);b.dataset.key=key;b.onclick=()=>{selected=key;drawCases()};
  }
  $('Topic').onchange=()=>{drawScores();drawCases()};
  $('Query').oninput=$('Run').onchange=()=>drawCases();
  $('More').onclick=()=>{limit+=12;drawCases(false)};
  $('File').onchange=async()=>{
   const file=$('File').files[0];if(!file)return;
   try{
    if(file.size>2e6)throw Error('size');
    const added=FieldScore.read(JSON.parse(await file.text()),pack,true);
    runs=original.concat(added);
    $('SeeScore').hidden=false;
    $('Status').textContent=t('已导入 '+added.length+' 份答卷。请看成绩区标有「本机导入」的卡片，未测题不计分。','Imported '+added.length+' run(s). Look for the Imported card in Results.');
    $('Topic').value=$('Query').value='';refresh(original.length);
   }catch{$('Status').textContent=t('导入失败。请检查题库版本、重复题号、答案格式和文件大小（上限 2 MB）。','Check the version, IDs, answers and file size (2 MB limit).')}
   $('File').value='';
  };
  $('Reset').onclick=()=>{$('SeeScore').hidden=true;runs=original;$('Status').textContent='';refresh()};
  refresh();openGuide();
 }
 start().catch(()=>{$('Loading').hidden=true;$('Error').textContent=t('评测记录加载失败，请刷新重试。','Could not load results. Please refresh.')});
})();
