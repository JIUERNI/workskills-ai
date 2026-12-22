'use strict';
const TaskScore=(()=>{
 function grade(raw,key){
  if(typeof raw!=='string'||!raw.trim())return null;
  const cells=raw.trim().split(',').map(s=>s.trim());
  const valid=cells.length===key.length&&!/[\r\n]/.test(raw.trim());
  const checks=key.map((v,i)=>valid&&cells[i]===String(v));
  return {valid,checks,cells,correct:checks.filter(Boolean).length,pass:checks.every(Boolean)};
 }
 function pair(before,after,key){
  const a=grade(before,key),b=grade(after,key);
  if(!a||!b)return null;
  if(!a.valid||!b.valid)return {a,b,fixed:null,lost:null};
  return {a,b,fixed:b.checks.filter((v,i)=>v&&!a.checks[i]).length,lost:a.checks.filter((v,i)=>v&&!b.checks[i]).length};
 }
 return {grade,pair};
})();
if(typeof module!=='undefined')module.exports=TaskScore;
