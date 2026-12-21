'use strict';
const tasks=['anime','stock','food','travel','other'];
function countTesters(issues){
 const users=new Set();
 for(const row of issues){
  const match=row.title?.match(/^\[Tried\] (anime|stock|food|travel|other|sheet|resume|comic|pack|meeting|retro|handoff|photos|reading|dinner|moving|chores|speaking|gift|chart|slides) · (worked|stuck)$/);
  if(row.pull_request||!match||row.user?.type!=='User'||!Number.isSafeInteger(row.user.id)||!row.user.login||row.user.login.toLowerCase()==='jiuerni'||row.state_reason==='not_planned')continue;
  if(!row.body?.includes('WS-TRIAL-1')||!row.body.includes(match[1]+' / '+match[2]))continue;
  users.add(row.user.id);
 }
 return users.size;
}
if(typeof module!=='undefined')module.exports=countTesters;
else (()=>{
 const $=id=>document.getElementById(id),zh=document.documentElement.lang.startsWith('zh'),t=(a,b)=>zh?b:a;
 const repo='JIUERNI/workskills-ai',gh='https://github.com/'+repo;
 let mode=0;
 async function copy(el,value){
  try{await navigator.clipboard.writeText(value);const before=el.textContent;el.textContent=t('Copied','已复制');setTimeout(()=>el.textContent=before,1500)}
  catch{window.prompt(t('Copy','复制'),value)}
 }
 $('shareTool').onclick=()=>{
  const url=new URL(location.pathname,location.origin);
  if($('modes'))url.searchParams.set('mode',mode);else url.searchParams.set('mode',document.body.dataset.mode);
  copy($('shareTool'),url.href);
 };
 if($('tried')){
  const change=()=>{
   const task=tasks[$('tried').value],result=['worked','stuck'][$('outcome').selectedIndex];
   const title='[Tried] '+task+' · '+result;
   const body='WS-TRIAL-1 · '+task+' / '+result+'\n\n'+t('I tried this tool. My feedback (optional)','我已试用。具体反馈（选填）')+'\n';
   $('giveFeedback').href=gh+'/issues/new?'+new URLSearchParams({title,body});
  };
  const options=[...$('tried').options];
  const pre=tasks.indexOf(new URL(location.href).searchParams.get('task'));
  areaSwitch($('trials'),(life,changed)=>{
   const area=life?'life':'work';
   [...$('trials').children].forEach((a,i)=>a.hidden=(i===1)===life);
   for(const a of document.querySelectorAll('.toc a[data-area]'))a.hidden=a.dataset.area!==area;
   $('tried').replaceChildren(...options.filter((opt,i)=>i===4||(i===1)!==life));
   $('tried').value=String(!changed&&pre>=0?pre:life?0:1);
   change();
  },pre===1?'work':pre>=0&&pre<4?'life':null);
  $('tried').onchange=$('outcome').onchange=change;change();
  $('testerCount').textContent=t('Checking public feedback…','读取公开反馈中…');
  (async()=>{
   const rows=[];
   for(let page=1;page<=10;page++){
    const res=await fetch('https://api.github.com/repos/'+repo+'/issues?state=all&per_page=100&page='+page,{credentials:'omit',signal:AbortSignal.timeout(8500)});
    if(!res.ok)throw Error();
    const items=await res.json();rows.push(...items);
    if(items.length<100){
     $('testerCount').textContent=countTesters(rows)+t(' / 100 · distinct GitHub accounts reporting a trial',' / 100 · 主动反馈的不同 GitHub 账号');return;
    }
   }
   throw Error();
  })().catch(async()=>{
   try{
    const res=await fetch('../../data/trials.json',{cache:'no-cache',signal:AbortSignal.timeout(5000)});
    const x=await res.json();
    if(!res.ok||!Number.isSafeInteger(x.accounts)||x.accounts<0||!/^\d{4}-\d\d-\d\d$/.test(x.date))throw Error();
    $('testerCount').textContent=x.accounts+t(' / 100 · reporting GitHub accounts as of ',' / 100 · 已反馈的 GitHub 账号，统计截至 ')+x.date;
   }catch{$('testerCount').textContent=t('Count unavailable. Feedback is still open.','人数暂不可用，仍可反馈。')}
  });
  return;
 }
 const inputs=[
  [['Lead','主角','A clockmaker','钟表匠'],['Goal','目标','catch the last train','赶上末班车'],['Surprise','意外','time freezes','时间停止了'],['Ending','结局','a paper train arrives','一辆纸火车进站']],
  [['Name','名字','Mika','小满'],['Job','身份','Cloud courier','云端邮差'],['Signature prop','标志物','A brass bell','黄铜铃铛'],['Fear','害怕什么','Heights','高处']],
  [['Seconds','总秒数',30],['Shots','镜头数',6]],
  [['Series','番名','Sky Post','云上邮局'],['Episodes','总集数',12],['Watched','已看完',5],['Minutes each','每集分钟',24]]
 ];
 const drafts=inputs.map(fields=>fields.map(f=>f[zh?3:2]??f[2]));
 function render(){
  const a=[...$('inputSet').querySelectorAll('input')];
  drafts[mode]=a.map(n=>n.value);
  const [x,y,z,w]=a.map(n=>n.value.trim());
  let text;
  if(a.some(n=>!n.checkValidity()||!n.value.trim()))text=t('Complete each field. Use whole numbers.','请填完整，数字用整数。');
  else if(mode===0)text=t('1 · Wide. Introduce '+x+'.\n2 · Close. The goal is to '+y+'.\n3 · Cut. Suddenly, '+z+'.\n4 · Wide. '+w+'.','① 远景　'+x+'出场。\n② 近景　目标是'+y+'。\n③ 特写　突然，'+z+'。\n④ 全景　'+w+'。');
  else if(mode===1)text=t(x+' · '+y+'\nShow '+z+' in silhouette.\nOpening conflict: the job brings them face to face with '+w+'.',x+' · '+y+'\n外形　用'+z+'做辨识点。\n开场　为了完成任务，必须面对最怕的'+w+'。');
  else if(mode===2)text=+y>+x?t('Allow at least one second per shot.','每个镜头至少 1 秒。'):Array.from({length:+y},(_,i)=>'#'+(i+1)+'    '+Math.floor(i*x/y)+' – '+Math.floor((i+1)*x/y)+t(' s',' 秒')).join('\n');
  else text=+z>+y?t('Watched exceeds total.','已看集数超过总集数。'):x+' · '+Math.round(z/y*100)+'%\n'+(+y===+z?t('Finished!','追完了！'):t('Next episode '+(+z+1)+' · '+(y-z)*w+' min left','下一集看第 '+(+z+1)+' 集，还剩 '+(y-z)*w+' 分钟。'));
  $('preview').textContent=text;
 }
 function select(i){
  mode=i;
  for(const n of $('modes').children)n.setAttribute('aria-pressed',+n.dataset.mode===i);
  $('caption').textContent=[t('Outline four panels','写四格漫画脚本'),t('Create a character','写原创人设'),t('Divide shot time','分配镜头时间'),t('Track episodes','算追番进度')][i];
  $('inputSet').replaceChildren();
  inputs[i].forEach(([en,cn,sample],j)=>{
   const label=document.createElement('label'),input=document.createElement('input');
   label.textContent=t(en,cn);input.required=true;input.maxLength=72;
   if(typeof sample==='number'){input.type='number';input.min=i===3&&j===2?0:1;input.max=i===2&&j===1?120:10000}
   input.value=drafts[i][j];input.oninput=render;label.append(input);$('inputSet').append(label);
  });
  render();
 }
 for(const b of $('modes').children)b.onclick=()=>select(+b.dataset.mode);
 $('copyPlan').onclick=()=>copy($('copyPlan'),$('preview').textContent);
 $('savePlan').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('preview').textContent],{type:'text/plain'}));
  a.download='workskills-anime.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
 const initial=Number(new URL(location.href).searchParams.get('mode'));
 select([0,1,2,3].includes(initial)?initial:0);
})();
