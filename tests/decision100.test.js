'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const bank=require('../docs/audit/decision100.json');
const {grade,summarize}=require('../docs/audit/decisions');
const runs=require('../docs/audit/decision-runs.json');
test('Decision 100 · retain all paired replies, false approvals and repeated scores',()=>{
 for(const [name,expected] of Object.entries({
  doubao:[[53,90],[52,54],15,42,37,32,4,6],
  deepseek:[[46,48],[54,51],62,54,50,39,4,7]
 })){
  const {direct:d,assisted:a,small,rounds}=summarize(bank,runs[name]);
  assert.deepEqual([d.correct,a.correct,d.unsafe,a.unsafe,d.changes,a.changes,small.direct.correct,small.assisted.correct],expected);
  for(const r of rounds)assert.equal(r.direct.correct+r.fixed.length-r.lost.length,r.assisted.correct);
  for(const arm of [a,d])assert.equal(arm.mean*2+arm.unsafe+arm.blocked,200);
 }
});
function price(n,v){
 const [pack,min,base,tier,rate,pct,free,fee,days]=v;
 let units=0;
 while(units<n||units<min)units+=pack;
 const goods=units*(units<tier?base:rate);
 const parts=[goods,Math.floor((goods*pct+50)/100),goods<free?fee:0];
 return {parts,total:parts.reduce((x,y)=>x+y),days};
}
const x=[12,61,871,120,803,13,96360,1599,6];
const y=[15,39,883,105,824,6,82800,1930,8];
const z=[11,55,887,110,839,9,99500,1350,5];
function manual(key,input){
 const [a,b,c,d,e,f,g,h]=input;
 if(key==='A'||key==='B'){
  const gap=Math.max(c+f-(a+d-b-e),0);
  const bill=Math.floor((gap+g-1)/g)*h;
  return [[gap],bill+(bill&&bill<5000?375:0)<=(key==='A'?5500:5200)];
 }
 if(key==='C'||key==='D'){
  const p=price(a,key==='C'?x:y);
  return [p.parts,p.total<=b];
 }
 if(key==='E'||key==='F'){
  const p=price(a,x),q=price(a,key==='E'?y:z);
  return [[p.total,q.total],p.days<=b&&(q.days>b||q.total>=p.total)];
 }
 if(key==='G'||key==='H'){
  const i=c-a*b,j=f-d*e;
  return [[i,j],Math.max(Math.abs(i),Math.abs(j))<=(key==='G'?8:5)&&Math.abs(i+j)<=(key==='G'?3:1)];
 }
 return [[e*f],e===a&&f===(d?c:b)&&Math.abs(g-e*f)<=(key==='I'?0:1)];
}
test('A1 uses the previous S1 with only one correct full-batch decision',()=>{
 const s=require('../eval/paired/input.json').stock[0];
 assert.deepEqual(bank.groups[0].rows[0].input,[...s.slice(1,4),...s.slice(6),...s.slice(4,6)]);
 const arms=Object.values(require('../eval/decision100/score')).flatMap(p=>p.rounds).flatMap(r=>[r.direct,r.assisted]);
 assert.equal(arms.length,8);
 assert.equal(arms.filter(a=>a.rows[0].pass).length,1);
});
test('Decision 100 · independent reference and evidence for every row',()=>{
 assert.deepEqual(require('../eval/decision100/build'),bank);
 assert.equal(bank.version,runs.version);
 const ids=new Set();
 for(const group of bank.groups){
  assert.equal(group.rows.length,10);
  assert.equal(group.rows.filter(r=>r.yes).length,5);
  for(const r of group.rows){
   ids.add(r.id);
   assert.deepEqual([r.proof,r.yes],manual(group.key,r.input),r.id);
  }
 }
 assert.equal(ids.size,100);
 for(const input of [bank,bank.small])assert.ok(input.assisted.startsWith(input.direct+'\n'));
});
test('Decision 100 · incomplete, duplicate and malformed replies cannot shift other decisions',()=>{
 const answer=bank.groups.map(g=>g.key+':'+g.rows.map(r=>Number(r.yes)).join('')).join('\n');
 assert.equal(grade(bank.groups,answer).correct,100);
 assert.equal(grade(bank.groups,answer.replaceAll(':','组：')).correct,100);
 for(const raw of ['',answer.slice(1),answer.slice(0,-1),answer+'\nA:1111111111',answer+'\nOK'])assert.throws(()=>grade(bank.groups,raw));
});
