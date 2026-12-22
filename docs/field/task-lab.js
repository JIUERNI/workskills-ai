'use strict';
(()=>{
 const root=document.getElementById('skill-test');
 if(!root)return;
 const {tasks,keys}=JSON.parse(document.getElementById('ftData').textContent);
 const zh=document.documentElement.lang.startsWith('zh'),t=(cn,en)=>zh?cn:en;
 for(const box of root.querySelectorAll('[data-task]')){
  const id=box.dataset.task,task=tasks.find(x=>x.id===id);
  const parts=[...box.querySelectorAll('.ftStep')];
  parts.forEach((part,i)=>{
   const key=keys[id][i],out=part.querySelector('output');
   const [a,b]=part.querySelectorAll('textarea');
   const describe=r=>!r.valid?t('格式不符，应有 '+key.length+' 项','Expected '+key.length+' fields'):
    r.correct+'/'+key.length+(r.pass?' ✓':t('，错在第 ', ' · Missed #')+r.checks.flatMap((v,k)=>v?[]:[k+1]).join(', ')+t(' 项',''));
   function draw(){
    const left=TaskScore.grade(a.value,key),right=TaskScore.grade(b.value,key);
    const pair=TaskScore.pair(a.value,b.value,key);
    const summary=[];
    if(left)summary.push('A '+describe(left));
    if(right)summary.push('B '+describe(right));
    if(pair&&left.valid&&right.valid)summary.push(t('改对 '+pair.fixed+' 项，改错 '+pair.lost+' 项',pair.fixed+' fixed, '+pair.lost+' lost'));
    out.textContent=summary.join(' · ');
   }
   a.oninput=b.oninput=draw;
   for(const btn of part.querySelectorAll('button')){
    const original=btn.textContent;
    btn.onclick=async()=>{
     const prompt=task.turns[i][btn.dataset.copyMode];
     try{
      await navigator.clipboard.writeText(prompt);
      btn.textContent=t('已复制 ✓','Copied ✓');setTimeout(()=>{btn.textContent=original},1600);
     }catch{window.prompt(t('请复制完整题目','Copy the full prompt'),prompt)}
    };
   }
  });
 }
})();
