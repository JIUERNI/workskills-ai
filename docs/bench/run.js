'use strict';
const cn=document.documentElement.lang.startsWith('zh'),L=s=>s.split('|')[cn?1:0],get=id=>document.getElementById(id);
function download(data,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
let last;
function render(scores,source){
 last=scores;
 get('result').textContent=source+' · '+scores.passed+' / '+scores.total+L(' exact matches| 题完全正确')+' · '+scores.answered+L(' answered| 题已作答');
 get('report').disabled=false;
 get('scores').replaceChildren();
 POTests.names.forEach((name,i)=>{
   const rows=scores.rows.filter(x=>x.type===i),pass=rows.filter(x=>x.pass).length;
   const details=document.createElement('details'),summary=document.createElement('summary');
   summary.textContent=L(name)+' · '+pass+' / '+rows.length;
   details.append(summary);
   const pre=document.createElement('pre');
   pre.textContent=rows.map(r=>r.id+'  '+(r.pass?'✓':'×')+'   '+L('Expected |预期 ')+JSON.stringify(r.expected)+'   '+L('Got |返回 ')+JSON.stringify(r.actual)).join('\n');
   details.append(pre);get('scores').append(details);
 });
}
get('rerun').onclick=()=>{get('error').textContent='';render(POTests.grade(POTests.predict(OrderCheck)),'Order Check 0.1.0')};
get('samples').onclick=()=>download(POTests.cases.map(({id,po,reply})=>({id,po,reply})),'workskills-po-1-inputs');
get('report').onclick=()=>download(last,'workskills-po-1-results');
get('grade').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 get('error').textContent='';e.target.value='';
 try{
   if(file.size>1000000)throw Error();
   render(POTests.grade(JSON.parse(await file.text())),L('Your file|你的结果'));
 }catch{get('error').textContent=L('Invalid submission. Use a JSON object under 1 MB with case IDs and arrays of field changes. Previous results are unchanged.|无法判分。请提供 1 MB 以内的 JSON 对象，用题号对应字段差异数组。原结果保持不变。')}
};
get('challenge').onsubmit=e=>{
 e.preventDefault();
 const guessed=[...new FormData(e.target).getAll('line')].sort().join(',');
 const ok=guessed==='10,20,30';
 get('answer').textContent=(ok?L('Correct! |答对了！'):L('Look at lines 10, 20 and 30. |请看第 10、20、30 行。'))+L('Line 10 loses $3,200, line 20 gains $3,200, and line 30 arrives seven days later. The subtotal hides all three changes.|第 10 行少了 3,200 美元，第 20 行多了 3,200 美元，第 30 行晚到 7 天。只对小计会漏掉这三处变化。');
 get('answer').hidden=false;
};
