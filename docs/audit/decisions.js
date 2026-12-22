'use strict';
const Decisions=(()=>{
 function grade(groups,raw){
  if(typeof raw!=='string'||raw.length>4096)throw Error('format');
  const parsed=new Map();
  for(const line of raw.trim().split(/\r?\n/)){
   const match=line.trim().match(/^([A-J])组?\s*[:：]\s*([01]{10})$/);
   if(!match||parsed.has(match[1]))throw Error('format');
   parsed.set(match[1],match[2]);
  }
  if(parsed.size!==groups.length||groups.some(g=>!parsed.has(g.key)))throw Error('coverage');
  const rows=groups.flatMap(g=>g.rows.map(({id,yes},i)=>{
   const answer=parsed.get(g.key)[i]==='1';
   return {id,answer,pass:answer===yes};
  }));
  const wrong=rows.filter(x=>!x.pass);
  return {rows,correct:rows.length-wrong.length,unsafe:wrong.filter(r=>r.answer).length,blocked:wrong.filter(r=>!r.answer).length};
 }
 function compare(groups,raw){
  const direct=grade(groups,raw.direct),assisted=grade(groups,raw.assisted);
  const fixed=[],lost=[];
  direct.rows.forEach((d,i)=>{
   if(d.pass!==assisted.rows[i].pass)(d.pass?lost:fixed).push(d.id);
  });
  return {direct,assisted,fixed,lost};
 }
 function summarize(bank,run){
  const rounds=run.rounds.map(r=>compare(bank.groups,r));
  if(rounds.length!==2)throw Error('rounds');
  const metrics=arm=>{
   const [a,b]=rounds.map(r=>r[arm]);
   return {correct:[a.correct,b.correct],mean:(a.correct+b.correct)/2,unsafe:a.unsafe+b.unsafe,blocked:a.blocked+b.blocked,
    both:a.rows.filter((v,i)=>v.pass&&b.rows[i].pass).length,
    changes:a.rows.filter((v,i)=>v.answer!==b.rows[i].answer).length};
  };
  return {rounds,direct:metrics('direct'),assisted:metrics('assisted'),small:compare(bank.groups.slice(0,1),run.small)};
 }
 return {grade,compare,summarize};
})();
if(typeof module!=='undefined')module.exports=Decisions;
