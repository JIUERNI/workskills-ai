'use strict';
(()=>{
 const $=s=>document.getElementById(s),t=(en,cn)=>document.documentElement.lang.startsWith('zh')?cn:en;
 const selects=['job','model','skill'],cases=$('casesDB'),rows=[...document.querySelectorAll('.comparison')];
 const params=new URLSearchParams(location.search);
 function render(){
  const u=new URL(location.href);
  for(const k of selects)if($(k).value)u.searchParams.set(k,$(k).value);else u.searchParams.delete(k);
  history.replaceState(null,'',u);
  for(const row of rows)row.hidden=selects.some(k=>$(k).value&&$(k).value!==row.dataset[k]);
  const count=rows.filter(x=>!x.hidden).length;
  $('totalDB').textContent=count?count+t(' comparisons',' 组对照'):t('No results for this combination. Try another skill or reset.','还没测过这个组合。换一个技能，或重置筛选。');
 }
 for(const k of selects){
  const el=$(k);
  if([...el.options].some(o=>o.value===params.get(k)))el.value=params.get(k);
  el.onchange=render;
 }
 $('clear').onclick=()=>{for(const k of selects)$(k).value='';render()};
 $('shareDB').onclick=async e=>{
  const btn=e.currentTarget,old=btn.textContent;
  try{await navigator.clipboard.writeText(location.href);btn.textContent=t('Copied','已复制');setTimeout(()=>btn.textContent=old,1300)}
  catch{window.prompt(t('Copy URL','复制网址'),location.href)}
 };
 function add(p,tag,text){
  const el=document.createElement(tag);el.textContent=text;p.append(el);return el;
 }
 let seq=0;
 for(const row of rows)row.querySelector('button').onclick=async()=>{
  const {job,model,skill}=row.dataset,id=++seq,box=$('detailsDB');
  $('dbTitle').textContent=model+' · '+row.querySelector('h3').textContent.replace(' ↗','');
  box.textContent=t('Loading…','正在加载…');cases.showModal();cases.scrollTop=0;
  try{
   const data=await (await fetch('../../data/'+job+'.json')).json();
   if(id!==seq)return;
   box.replaceChildren();
   for(const q of data){
    const a=q.answers[model],before=a.direct,after=a[skill];
    const msg=v=>v==='Y'?'Yes':v==='N'?'No':'—';
    const d=add(box,'details','');d.className='question';
    const h=add(d,'summary',q.claim+' · '+msg(before)+' → '+msg(after));
    h.className=after===q.expected?'right':'wrong';
    add(d,'p',q.id+' · '+q.date+' · '+t('Correct answer ','正确答案 ')+msg(q.expected));
    for(const mode of ['direct',skill]){
     add(d,'b',(mode==='direct'?t('Raw input','原始输入'):mode)+' · '+msg(a[mode]));
     add(d,'pre',q.prompts[mode]);
    }
   }
  }catch{box.textContent=t('Could not load the answer file. Please retry.','暂时读不到答题记录，请重试。')}
 };
 render();
})();