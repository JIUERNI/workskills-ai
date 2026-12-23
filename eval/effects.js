'use strict';
// One observation per question and arm. Never count a replay as a new model call.
const paired=require('./paired/score'), observed=require('../docs/audit/observed.json');
const decisions=require('../docs/audit/decisions'), bank=require('../docs/audit/decision100.json');
const runs=require('../docs/audit/decision-runs.json');
const localFlow=mode=>mode==='direct'?'raw':mode==='row-brief'?'describe':'calculate';
function trials(records){
 const all=records.map(r=>({
  suite:r.suite,job:r.job,caseId:r.id,agent:r.model,skill:r.mode,workflow:localFlow(r.mode),
  date:r.date,pass:r.answer===r.expected,invalid:r.answer==='INVALID',ms:r.ms,
  apiCost:0,currency:'CNY',source:'local'
 }));
 for(const agent of ['deepseek','doubao']){
  const base={agent,ms:null,apiCost:null,currency:null,source:'web'};
  const scoring=paired.score(observed[agent]);
  const rounds=decisions.summarize(bank,runs[agent]).rounds;
  for(const arm of ['direct','assisted']){
   const method=arm==='direct'?{skill:'direct',workflow:'raw'}:{skill:'audit',workflow:'evidence'};
   ['bid','restock','invoice'].forEach((job,i)=>{
    for(const row of paired.refs[[0,2,3][i]].rows){
     const caseId=row[0];
     all.push({...base,...method,job,caseId,date:observed.date,suite:observed.version,pass:scoring[arm][i].includes(caseId)});
    }
   });
   rounds.forEach((round,i)=>{
    for(const r of round[arm].rows)all.push({...base,...method,job:'approval',date:runs.date,
     suite:runs.version,caseId:(i+1)+'/'+r.id,pass:r.pass});
   });
  }
 }
 return all;
}
function summarize(rows){
 const result=[];
 for(const set of Map.groupBy(rows,r=>JSON.stringify([r.suite,r.job,r.agent])).values()){
  const baseline=new Map(set.filter(x=>x.skill==='direct').map(x=>[x.caseId,x.pass]));
  for(const part of Map.groupBy(set,r=>JSON.stringify([r.skill,r.workflow])).values()){
   const {suite,agent,skill,workflow,job,source}=part[0],n=part.length;
   if(!baseline.size||n!==baseline.size||new Set(part.map(x=>x.caseId)).size!==n||
     part.some(x=>!baseline.has(x.caseId)||typeof x.pass!=='boolean'||(x.ms!==null&&(!Number.isFinite(x.ms)||x.ms<0))))throw Error('Unpaired evidence');
   const timing=part.filter(r=>r.ms!==null).map(x=>x.ms).sort((a,b)=>a-b);
   const apiFree=part.every(r=>r.apiCost===0);
   const dates=part.map(r=>r.date).sort();
   result.push({suite,job,agent,skill,workflow,source,n,passed:part.filter(x=>x.pass).length,
    improved:part.filter(x=>x.pass&&!baseline.get(x.caseId)).length,
    regressed:part.filter(x=>!x.pass&&baseline.get(x.caseId)).length,
    invalid:part.filter(x=>x.invalid).length,
    medianMs:timing.length===n?(timing[Math.floor(n/2)]+timing[Math.floor((n-1)/2)])/2:null,
    apiCost:apiFree?0:null,first:dates[0],last:dates.at(-1)});
  }
 }
 return result;
}
function writeSQL(db,records){
 db.exec(`CREATE TABLE effect_trials(suite TEXT, task TEXT, question TEXT, assistant TEXT, skill TEXT, workflow TEXT, day TEXT, passed INTEGER, model_ms REAL, api_charge REAL, currency TEXT, source TEXT, PRIMARY KEY(suite,task,question,assistant,skill,workflow));`);
 const stmt=db.prepare('INSERT INTO effect_trials VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
 for(const x of trials(records))stmt.run(x.suite,x.job,x.caseId,x.agent,x.skill,x.workflow,x.date,+x.pass,x.ms,x.apiCost,x.currency,x.source);
}
module.exports={trials,summarize,writeSQL};
