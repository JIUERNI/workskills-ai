'use strict';
(()=>{
 const zh=document.documentElement.lang.startsWith('zh');
 const questions=[...document.querySelectorAll('.question')];
 function filter(key){
  for(const q of questions)q.hidden=!!key&&!q.classList.contains(key);
  for(const b of document.querySelectorAll('[data-show]'))b.setAttribute('aria-pressed',b.dataset.show===key);
  document.querySelector('#num').textContent=questions.filter(x=>!x.hidden).length+(zh?' 题':' claims');
 }
 for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>filter(b.dataset.show);
 function reveal(){
  const q=questions.find(x=>'#'+x.id===location.hash);
  if(q){if(q.hidden)filter('');q.open=true;q.scrollIntoView()}
 }
 filter('');reveal();window.addEventListener('hashchange',reveal);
 const quiz=document.querySelector('#play'),score=document.querySelector('#score');
 quiz.onchange=()=>{
  score.textContent='';
  for(const a of quiz.querySelectorAll('fieldset a'))a.hidden=true;
 };
 quiz.onsubmit=e=>{
  e.preventDefault();
  let count=0;
  for(const field of quiz.querySelectorAll('fieldset')){
   const q=document.getElementById(field.dataset.quiz);
   const correct=field.querySelector(':checked').value===q.dataset.expected;
   count+=Number(correct);
   const link=field.querySelector('a');
   link.textContent=(correct?'✓ ':'× ')+(zh?'答案是'+(q.dataset.expected==='Y'?'改了':'没改')+'，看模型回答 →':'Answer '+(q.dataset.expected==='Y'?'Yes':'No')+' · See model answers →');
   link.hidden=false;
  }
  score.textContent=(zh?'你答对了 '+count+' / 3 题。点每道题下面的链接，看三个模型怎么答。':'You got '+count+' / 3. Follow the link below each question to see all three models’ answers.');
 };
 const result=document.querySelector('#own');
 const input=document.querySelector('#upload');
 input.onchange=async()=>{
  const f=input.files[0];if(!f)return;
  input.disabled=true;
  document.querySelectorAll('.mine').forEach(x=>x.remove());
  try{
   if(f.size>1000000)throw Error();
   const data=JSON.parse(await f.text());
   if(data.version!==result.dataset.version||!Array.isArray(data.rows)||data.rows.length!==96)throw Error();
   const byId=new Map(data.rows.map(x=>[x.id+'/'+x.mode,x.answer]));
   const scores=[0,0],pairs=[new Map(),new Map()];
   const rows=questions.map(q=>{
    const tr=document.createElement('tr');tr.className='mine';
    tr.insertCell().textContent=zh?'本机结果':'Local run';
    for(const [i,mode] of ['direct','assisted'].entries()){
     const id=q.dataset.key,answer=byId.get(id+'/'+mode);
     if(!['Y','N','INVALID'].includes(answer))throw Error();
     const correct=answer===q.dataset.expected,td=tr.insertCell();
     td.textContent=({Y:'Yes',N:'No',INVALID:'—'})[answer]+(correct?' ✓':' ×');
     td.className=correct?'right':'wrong';
     if(correct){
      scores[i]++;
      const group=id.slice(0,-2);
      pairs[i].set(group,(pairs[i].get(group)||0)+1);
     }
    }
    return tr;
   });
   rows.forEach((row,i)=>questions[i].querySelector('tbody').append(row));
   result.textContent=(zh?'直接读表 → 先核对。两问全对 ':'CSV → Checked. Orders ')+pairs.map(m=>[...m.values()].filter(n=>n===2).length+'/24').join(' → ')+(zh?'，单题答对 ':' · Claims ')+scores.map(n=>n+'/48').join(' → ');
  }catch{result.textContent=zh?'请选择 PO Verdict v1 生成的单份 run-1.json。':'Choose one complete PO Verdict v1 run file, such as run-1.json.'}
  finally{input.disabled=false;input.value=''}
 };
})();