'use strict';
(()=>{
 const base=new URL('.',document.currentScript.src);
 const $=id=>document.getElementById('dc'+id);
 const t=(zh,en)=>document.documentElement.lang.startsWith('zh')?zh:en;
 let bank,runs,graded,busy=false;
 const small=()=>$('Round').value==='small';
 const groups=()=>small()?bank.groups.slice(0,1):bank.groups;
 function show(){
  const box=$('Info');
  box.replaceChildren();
  if(!$('Case').value||!graded)return;
  const index=Number($('Case').value);
  const g=groups()[Math.floor(index/10)],item=g.rows[index%10],seen=graded.rows[index];
  const decision=b=>b?t('通过','Approve'):t('暂缓','Hold');
  const title=document.createElement('b');
  title.textContent=item.id+' · AI '+decision(seen.answer)+' → '+t('核算结果 ','Expected ')+decision(item.yes);
  title.className=seen.pass?'auOk':'auBad';
  box.append(title);
  for(const line of [item.why,t('输入 ','Input ')+item.input.join(', '),g.rule]){
   const p=document.createElement('p');p.textContent=line;box.append(p);
  }
 }
 function filter(){
  $('Case').replaceChildren();
  const key=$('Filter').value;
  if(graded)graded.rows.forEach(({id,answer,pass},i)=>{
   if(key!=='all'&&(pass||(key==='unsafe'&&!answer)||(key==='blocked'&&answer)))return;
   $('Case').add(new Option(id+' · '+groups()[Math.floor(i/10)].label,String(i)));
  });
  $('Case').disabled=!$('Case').length;
  show();
  if(graded&&$('Case').disabled)$('Info').textContent=t('没有这类错误。','No matching errors.');
 }
 function grade(){
  graded=null;
  try{
   graded=Decisions.grade(groups(),$('Raw').value);
   $('Status').textContent=t('答对 ','Correct ')+graded.correct+'/'+graded.rows.length+' · '+t('误放行 ','Wrong approvals ')+graded.unsafe+' · '+t('误拦截 ','Wrong holds ')+graded.blocked;
  }catch{
   $('Status').textContent=t('请按题目格式粘贴，每组一行，冒号后恰好 10 位 0 或 1。','Paste one row per group, a colon and exactly ten binary digits.');
  }
  filter();
 }
 function fill(){
  if(!runs)return;
  const data=runs[$('Model').value];
  $('Raw').value=(small()?data.small:data.rounds[Number($('Round').value)])[$('Arm').value];
  $('Copy').textContent=t('复制题目','Copy Chinese prompt');
  grade();
 }
 $('Copy').disabled=$('Raw').disabled=true;
 $('Try').ontoggle=async()=>{
  if(!$('Try').open||busy||runs)return;
  busy=true;
  try{
   const fetchData=async name=>{
    const r=await fetch(new URL(name,base));
    if(!r.ok)throw Error('load');
    return r.json();
   };
   const [data,answers]=await Promise.all(['decision100.json','decision-runs.json'].map(fetchData));
   if(data.version!==answers.version)throw Error('version');
   bank=data;runs=answers;fill();
   $('Copy').disabled=$('Raw').disabled=false;
  }catch{
   runs=null;
   $('Status').textContent=t('加载失败，请关闭后重新展开。','Close and reopen to retry.');
  }finally{busy=false}
 };
 for(const name of ['Arm','Round','Model'])$(name).onchange=fill;
 $('Filter').onchange=filter;
 $('Case').onchange=show;
 $('Raw').oninput=grade;
 $('Copy').onclick=async()=>{
  const prompt=(small()?bank.small:bank)[$('Arm').value];
  try{await navigator.clipboard.writeText(prompt);$('Copy').textContent=t('已复制','Copied')}
  catch{window.prompt(t('手动复制题目','Copy manually'),prompt)}
 };
})();
