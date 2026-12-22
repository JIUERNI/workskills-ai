'use strict';
(()=>{
 const tabs=document.querySelectorAll('#cxPage button[data-kind]');
 const cards=document.querySelectorAll('#cxPage article');
 const input=document.getElementById('cxQuery');
 let kind='all';
 function set(next){
  kind=next;
  const q=input.value.trim();
  const matching=q?new Set(CodexPicks.search(q).map(x=>x.id)):null;
  let count=0;
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.kind===kind));
  for(const card of cards){
   card.hidden=(kind!=='all'&&card.dataset.type!==kind)||!!(matching&&!matching.has(card.id));
   if(!card.hidden)count++;
  }
  document.getElementById('cxEmpty').hidden=count>0;
 }
 for(const tab of tabs)tab.onclick=()=>{
  history.replaceState(null,'',location.pathname+location.search);
  set(tab.dataset.kind);
 };
 input.oninput=()=>{
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  set(kind);
 };
 window.addEventListener('hashchange',()=>{
  input.value='';set('all');
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
 });
})();
