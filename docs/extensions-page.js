'use strict';
(()=>{
 const $=id=>document.getElementById(id),agent=$('extAgent'),type=$('extType'),q=$('cxQuery');
 const t=(en,cn)=>document.documentElement.lang.startsWith('zh')?cn:en;
 const params=new URLSearchParams(location.search);
 agent.value=params.get('agent')||'';type.value=params.get('type')||'';q.value=(params.get('q')||'').slice(0,120);
 function draw(update=true){
  const found=Extensions.search(q.value).filter(x=>(!agent.value||x.agents.includes(agent.value))&&(!type.value||type.value===x.type));
  const keys=new Set(found.map(x=>x.id));
  for(const x of Extensions.list)$(x.id).hidden=!keys.has(x.id);
  $('cxEmpty').hidden=!!keys.size;
  const count=k=>found.filter(x=>x.type===k).length;
  $('extCount').textContent=Object.keys(Extensions.types).map(k=>count(k)+' '+Extensions.types[k].split('|')[Number(document.documentElement.lang.startsWith('zh'))]).join(' · ');
  const u=new URL(location.href);
  if(update){
   u.hash='';
   for(const [k,val] of [['agent',agent.value],['type',type.value],['q',q.value]])val?u.searchParams.set(k,val):u.searchParams.delete(k);
   history.replaceState(null,'',u);
  }
  for(const a of document.querySelectorAll('header nav a'))if(a.pathname.endsWith('/extensions/')){a.search=u.search;a.hash=u.hash}
 }
 agent.onchange=type.onchange=q.oninput=()=>draw();
 $('extReset').onclick=()=>{agent.value=type.value=q.value='';draw()};
 for(const b of document.querySelectorAll('[data-anchor]'))b.onclick=async()=>{
  const url=new URL(location.pathname,location.origin);url.hash=b.dataset.anchor;
  try{await navigator.clipboard.writeText(url.href);b.textContent=t('Copied','已复制')}
  catch{window.prompt(t('Copy link','复制链接'),url.href)}
 };
 draw(false);
 const target=Extensions.list.find(x=>'#'+x.id===location.hash);
 if(target){
  if($(target.id).hidden){agent.value=type.value=q.value='';draw(false)}
  $(target.id).scrollIntoView({block:'center'});
 }
})();
