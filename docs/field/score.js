'use strict';
// Field-100: grade opposite outcomes together and distinguish unanswered items from bad answers.
const FieldScore=(()=>{
 function read(report,pack,partial=false){
  if(report?.version!==pack.version||report.digest!==pack.digest||!Array.isArray(report.runs)||!report.runs.length||report.runs.length>12)throw Error('version');
  const valid=new Set(pack.rows.map(x=>x.id));
  return report.runs.map(run=>{
   const details=['model','runtime','format','device','decoder'];
   if(details.some(k=>typeof run[k]!=='string'||!run[k].trim()||run[k].length>100))throw Error('metadata');
   if(!Array.isArray(run.answers)||!run.answers.length||run.answers.length>valid.size||(!partial&&run.answers.length!==valid.size))throw Error('length');
   const byId=new Map();
   for(const row of run.answers){
    if(!Array.isArray(row)||row.length!==4)throw Error('row');
    const [id,answer,ms,tokens]=row;
    if(!valid.has(id)||byId.has(id)||!['Y','N','INVALID'].includes(answer)||
      (!(partial&&ms===null)&&(!Number.isFinite(ms)||ms<0))||
      (!(partial&&tokens===null)&&(!Number.isInteger(tokens)||tokens<1)))throw Error('answer');
    byId.set(id,{answer,ms,tokens});
   }
   return {...run,byId};
  });
 }
 function compare(cases,run){
  const get=q=>run.byId.get(q.id);
  const tally=mode=>{
   let total=0,correct=0,both=0,complete=0,invalid=0,fp=0,fn=0;
   const ms=[];
   for(const c of cases){
    const pair=c.rows.filter(q=>q.mode===mode),seen=pair.filter(get);
    if(seen.length===2){
     complete++;
     if(seen.every(q=>get(q).answer===q.expected))both++;
    }
    for(const q of seen){
     total++;
     const value=get(q);
     if(value.answer===q.expected)correct++;
     else if(value.answer==='INVALID')invalid++;
     else if(value.answer==='Y')fp++;
     else fn++;
     if(Number.isFinite(value.ms))ms.push(value.ms);
    }
   }
   ms.sort((a,b)=>a-b);
   const mid=Math.floor(ms.length/2);
   return {total,correct,both,complete,invalid,fp,fn,median:ms.length?(ms[mid]+ms[ms.length-1-mid])/2:null};
  };
  let gains=0,losses=0,paired=0;
  for(const c of cases)for(const q of c.rows.filter(x=>x.mode==='direct')){
   const mate=c.rows.find(x=>x.mode==='checklist'&&x.expected===q.expected);
   if(!get(q)||!get(mate))continue;
   const a=get(q).answer===q.expected,b=get(mate).answer===q.expected;
   paired++;if(a&&!b)losses++;if(!a&&b)gains++;
  }
  return {direct:tally('direct'),checklist:tally('checklist'),gains,losses,paired};
 }
 return {read,compare};
})();
if(typeof module!=='undefined')module.exports=FieldScore;
