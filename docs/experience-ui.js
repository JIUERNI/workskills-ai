'use strict';
(()=>{
 const $=id=>document.getElementById(id),cn=document.documentElement.lang.startsWith('zh'),t=s=>s.split('|')[+cn]??s;
 const page=$('practice'),form=$('experienceForm'),params=new URL(location.href).searchParams;
 const fields=['cardTitle','equipment','situation','notes','criterion','credit'];
 let mode='work',card,example,practiceId;
 const drafts={};
 function setFields(values){fields.forEach((name,i)=>$(name).value=values[i]||'');invalidate()}
 function invalidate(){$('resultCard').hidden=true;card=null;$('formStatus').textContent=''}
 function sample(){
  const data=Exercises[example];
  setFields([t(data.title),t(data.tools),t(data.scene),data.steps.map(t).join('\n'),t(data.check),page?.querySelector('.sourceLink')?.href||'']);
  practiceId=example;
 }
 function copy(btn,text){
  if(!navigator.clipboard){window.prompt(t('Copy|复制'),text);return}
  navigator.clipboard.writeText(text).then(()=>{
   const label=btn.textContent;btn.textContent=t('Copied ✓|已复制 ✓');setTimeout(()=>btn.textContent=label,1800);
  }).catch(()=>window.prompt(t('Copy|复制'),text));
 }
 function select(modeName){
  mode=modeName;example=page?.dataset.id||(mode==='life'?'pack':'sheet');
  practiceId='personal';
  document.body.dataset.mode=mode;
  $('notes').placeholder=Exercises[example].steps.map(t).join('\n');
  document.querySelectorAll('header a').forEach(a=>{
   const u=new URL(a.href);if(u.origin===location.origin&&/(workskills-ai|community|workbench|experience)\/$/.test(u.pathname)){u.searchParams.set('mode',mode);a.href=u}
  });
 }
 if(page){
  select(page.dataset.kind);sample();
  const boxes=[...document.querySelectorAll('#practiceSteps input')];
  const last=practiceProgress()[example];
  if(last)boxes.forEach((b,i)=>b.checked=last.checks[i]);
  function showSteps(){
   const n=boxes.filter(x=>x.checked).length;
   $('progress').textContent=n===boxes.length?t('Done ✓|完成了 ✓'):n+' / '+boxes.length;
  };
  showSteps();
  $('practiceSteps').onchange=()=>{
   showSteps();
   const progress=practiceProgress();
   if(boxes.some(b=>b.checked))progress[example]={time:Date.now(),checks:boxes.map(b=>b.checked)};
   else delete progress[example];
   try{localStorage.setItem('workskills:practice-v1',JSON.stringify(progress))}
   catch{$('progress').textContent+=t(' · This tab only| · 仅本页有效')}
  };
  $('inviteFriend').onclick=e=>copy(e.currentTarget,document.querySelector('link[rel=canonical]').href);
  for(const outcome of ['worked','stuck']){
   const title='[Tried] '+example+' · '+outcome;
   const body='WS-TRIAL-1 · '+example+' / '+outcome+'\n\n'+t('Optional comments|我试过了，想补充几句')+'\n';
   $(outcome).href='https://github.com/JIUERNI/workskills-ai/issues/new?'+new URLSearchParams({title,body});
  }
  (async()=>{
   const rows=[];
   for(let i=1;i<=10;i++){
    const r=await fetch('https://api.github.com/repos/JIUERNI/workskills-ai/issues?state=all&per_page=100&page='+i,{credentials:'omit',signal:AbortSignal.timeout(7500)});
    if(!r.ok)throw Error();
    const batch=await r.json();rows.push(...batch);
    if(batch.length<100){
     const {total,worked}=Experience.feedback(rows,example);
     $('responseStats').textContent=total?(cn?total+' 个 GitHub 账号反馈，'+worked+' 个表示做到了。':worked+' of '+total+' GitHub accounts reported success.'):t('Be the first to leave public feedback.|还没有公开反馈。愿意告诉我们哪一步最有用吗？');
     return;
    }
   }
   throw Error();
  })().catch(()=>$('responseStats').textContent=t('Feedback counts unavailable.|暂时读不到反馈统计。'));
 }else{
  areaSwitch($('practiceStart'),(life,changed)=>{
   if(changed)drafts[mode]={values:fields.map(id=>$(id).value),practiceId};
   select(life?'life':'work');
   $('practiceStart').querySelector('img').src='../../studio/'+(life?'holiday':'companion')+'.svg';
   for(const el of document.querySelectorAll('#hub [data-kind]'))el.hidden=el.dataset.kind!==mode;
   setFields(drafts[mode]?.values||[]);practiceId=drafts[mode]?.practiceId||'personal';
  });
  if(params.get('from')==='saved'){
   try{
    const item=Notebook.clean(JSON.parse(sessionStorage.getItem('workskills:once-link')));
    sessionStorage.removeItem('workskills:once-link');
    if(item?.mode===mode){$('credit').value=item.url;$('cardTitle').value=item.label.slice(0,80)}
   }catch{}
  }
 }
 form.oninput=invalidate;
 $('fillExample').onclick=()=>{
  if(fields.some(id=>$(id).value)&&!confirm(t('Replace this draft with an example?|用示例覆盖当前草稿吗？')))return;
  sample();
 };
 form.onsubmit=e=>{
  e.preventDefault();invalidate();
  const parsed=Experience.extract($('notes').value);
  const credit=$('credit').value.trim(),source=credit&&Notebook.clean({url:credit,label:'post',mode});
  const error=(msg,id)=>{$('formStatus').textContent=t(msg);$(id).focus()};
  if(credit&&!source)return error('Use a supported public link.|请填写有效的贴吧、知乎、微软或苹果支持页链接。','credit');
  if(parsed.steps.length<2||parsed.steps.length>16)return error('Write 2–16 steps, one per line.|写 2 到 16 步，每行一步，试着把做法拆开。','notes');
  const title=$('cardTitle').value.trim()||parsed.steps[0].slice(0,46);
  const scene=parsed.scene||$('situation').value.trim()||title;
  const tools=parsed.tools||$('equipment').value.trim()||t('Choose based on your task.|根据实际任务准备。');
  const check=parsed.check||$('criterion').value.trim()||t('Compare the result with your goal. Record one thing to adjust next time.|对照最初目标检查结果，记下一处下次要调整的地方。');
  card={title,scene,tools,check,id:practiceId,steps:parsed.steps,url:source?.url};
  $('resultName').textContent=title;$('resultScene').textContent=scene;$('resultTools').textContent=t('Tools · |工具 · ')+tools;
  $('resultSteps').replaceChildren(...parsed.steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li}));
  $('resultCheck').textContent=t('Check · |验收 · ')+check;
  const link=$('resultCredit');link.hidden=!source;link.textContent=source?.url||'';if(source)link.href=source.url;
  $('installTip').textContent=t('Review the file, then save it under |检查文件内容后，把它放在技能目录下的 ')+'practice-'+card.id+'/SKILL.md'+t('.|。');
  $('resultCard').hidden=false;$('resultCard').scrollIntoView({block:'nearest'});
 };
 $('exportSkill').onclick=()=>{
  if(!card)return;
  const url=URL.createObjectURL(new Blob([Experience.markdown(card,cn)],{type:'text/markdown;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='SKILL.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 };
 $('copyCard').onclick=e=>{if(card)copy(e.currentTarget,[card.title,card.scene,card.tools,...card.steps.map((s,i)=>(i+1)+'. '+s),card.check,card.url||''].join('\n'))};
})();
