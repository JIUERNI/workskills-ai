'use strict';
const ErrorStats=(()=>{
 const outcome=r=>r.old.length?(r.now.length?'neither':'fixed'):(r.now.length?'lost':'both');
 function measure(rows){
  const s={total:rows.length,fixed:0,lost:0,both:0,neither:0,before:0,after:0};
  for(const r of rows)s[outcome(r)]++;
  s.before=s.fixed+s.neither;s.after=s.lost+s.neither;
  return s;
 }
 function counts(rows){
  const map=new Map();
  for(const r of rows)for(const k of new Set([...r.old,...r.now])){
   const s=map.get(k)||{kind:k,before:0,after:0,removed:0,added:0};
   const old=r.old.includes(k),now=r.now.includes(k);
   s.before+=+old;s.after+=+now;s.removed+=+(old&&!now);s.added+=+(!old&&now);
   map.set(k,s);
  }
  return [...map.values()].sort((a,b)=>b.after-a.after||b.before-a.before||a.kind.localeCompare(b.kind));
 }
 // Call only on one suite/model/skill and a single task or the ten decision groups.
 function repeats(rows){
  const ids=new Map(),before=new Set(),after=new Set();
  for(const r of rows){
   if(!ids.has(r.id))ids.set(r.id,[]);
   ids.get(r.id).push(r);
  }
  for(const [id,group] of ids){
   if(group.length!==2||new Set(group.map(r=>r.round)).size!==2)continue;
   if(group.every(r=>r.old.length))before.add(id);
   if(group.every(r=>r.now.length))after.add(id);
  }
  return {before,after,questions:ids.size};
 }
 function validate(groups){
  if(!groups.length)throw Error('Empty index');
  const sets=new Set();
  for(const g of groups){
   const key=JSON.stringify([g.suite,g.model,g.job,g.skill]);
   if(sets.has(key)||!g.records.length)throw Error('Duplicate or empty group');
   sets.add(key);
   const seen=new Map();
   for(const r of g.records){
    if(!r.id||!r.date||!r.expected||!r.before||!r.after||![r.old,r.now].every(a=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(k=>typeof k==='string'&&k)))throw Error('Incomplete pair');
    const prev=seen.get(r.id)||new Map();
    if(prev.has(r.round)||![1,2].includes(r.round)||[...prev.values()].some(v=>v!==r.expected))throw Error('Mismatched rounds');
    prev.set(r.round,r.expected);seen.set(r.id,prev);
   }
   if([...seen.values()].some(rounds=>rounds.size!==(g.source==='web'?2:1)||!rounds.has(1)))throw Error('Missing round');
  }
 }
 function csv(group,rows){
  const escape=v=>{const s=String(v);return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'};
  const headers=['suite','date','model','task','skill','question','round','expected','direct','assisted','before_errors','after_errors','outcome'];
  return [headers.join(','),...rows.map(r=>[group.suite,r.date,group.model,r.job||group.job,group.skill,r.id,r.round,r.expected,r.before,r.after,r.old.join(';'),r.now.join(';'),outcome(r)].map(escape).join(','))].join('\r\n');
 }
 return {measure,outcome,counts,repeats,validate,csv};
})();
if(typeof module!=='undefined')module.exports=ErrorStats;
