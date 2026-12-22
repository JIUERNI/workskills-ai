'use strict';
(()=>{
 const tabs=document.querySelectorAll('#cxPage button[data-kind]');
 const cards=document.querySelectorAll('#cxPage article');
 function set(kind){
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.kind===kind));
  for(const card of cards)card.hidden=kind!=='all'&&card.dataset.type!==kind;
 }
 for(const tab of tabs)tab.onclick=()=>{
  history.replaceState(null,'',location.pathname+location.search);
  set(tab.dataset.kind);
 };
 window.addEventListener('hashchange',()=>set('all'));
})();
