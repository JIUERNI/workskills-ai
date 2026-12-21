'use strict';
function areaSwitch(target,onSelect,forced){
 const cn=document.documentElement.lang.startsWith('zh'),wrap=document.createElement('div');
 wrap.className='areaSwitch';wrap.setAttribute('role','group');wrap.setAttribute('aria-label',cn?'切换分区':'Choose a space');
 let initial=forced||new URLSearchParams(location.search).get('mode');
 if(!initial){
  try{const p=JSON.parse(localStorage.getItem('workskills:home-v1'));initial=p?.start==='last'?p.last:p?.start}catch{}
 }
 for(const id of ['work','life']){
  const btn=document.createElement('button');btn.type='button';btn.dataset.area=id;
  btn.textContent=id==='life'?(cn?'生活':'Life'):(cn?'办公':'Work');
  btn.onclick=()=>select(id,true);wrap.append(btn);
 }
 target.before(wrap);
 function select(mode,update){
  document.body.dataset.mode=mode;
  for(const b of wrap.children)b.setAttribute('aria-pressed',b.dataset.area===mode);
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
