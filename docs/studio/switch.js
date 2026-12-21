'use strict';
function areaSwitch(target,onSelect,forced){
 const cn=document.documentElement.lang.startsWith('zh'),wrap=document.createElement('div');
 wrap.className='areaSwitch';wrap.setAttribute('role','group');wrap.setAttribute('aria-label',cn?'切换分区':'Choose a space');
 let initial=forced||new URLSearchParams(location.search).get('mode');
 if(!initial){
  try{const p=JSON.parse(localStorage.getItem('workskills:home-v1'));initial=p?.start==='last'?p.last:p?.start}catch{}
 }
 const back=document.createElement('button');
 back.type='button';back.dataset.area='work';
 back.textContent=cn?'← 返回工作区':'← Back to work';
 back.onclick=()=>select('work',true);
 wrap.append(back);
 target.before(wrap);
 function select(mode,update){
  document.body.dataset.mode=mode;
  wrap.hidden=mode!=='life';
  if(update){
   const url=new URL(location.href);url.searchParams.set('mode',mode);
   url.searchParams.delete('task');url.searchParams.delete('job');history.replaceState(history.state,'',url);
  }
  for(const a of document.querySelectorAll('header a,.moreTasks a,.practiceLink,.library + .actions a[href*="/workbench/"]')){
   const url=new URL(a.href);if(url.origin!==location.origin||!/(workbench|community|join|experience|workskills-ai)\/$/.test(url.pathname))continue;
   url.searchParams.set('mode',mode);a.href=url;
  }
  onSelect(mode==='life',update);
 }
 select(initial==='life'?'life':'work',false);
}
