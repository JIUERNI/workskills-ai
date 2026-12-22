'use strict';
const {summarize}=require('../../docs/audit/decisions');
const bank=require('./build');
const runs=require('../../docs/audit/decision-runs.json');
if(bank.version!==runs.version)throw Error('version');
const reports={};
for(const name of ['doubao','deepseek']){
 const r=reports[name]=summarize(bank,runs[name]);
 if(require.main===module)console.log(name,JSON.stringify({
  direct:r.direct,assisted:r.assisted,small:[r.small.direct.correct,r.small.assisted.correct],
  rounds:r.rounds.map(x=>[x.fixed.length,x.lost.length]),
  byTopic:[0,20,40,60,80].map(i=>['direct','assisted'].map(arm=>r.rounds.flatMap(t=>t[arm].rows.slice(i,i+20)).filter(v=>v.pass).length))
 },null,1));
}
module.exports=reports;
