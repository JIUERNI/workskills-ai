'use strict';
// Compare two captures with the same question digest. Track both fixes and regressions per ID.
const fs=require('node:fs');
const pack=require('./suite'),score=require('../../docs/field/score');
function compare(a,b){
 const changes=[],stats={same:0,fixed:0,lost:0,changedInvalid:0,unpaired:0};
 for(const q of pack.rows){
  const left=a.byId.get(q.id),right=b.byId.get(q.id);
  if(!left||!right){stats.unpaired++;continue}
  const type=left.answer===right.answer?'same':left.answer===q.expected?'lost':right.answer===q.expected?'fixed':'changedInvalid';
  stats[type]++;
  if(type!=='same')changes.push({id:q.id,caseId:q.caseId,mode:q.mode,expected:q.expected,from:left.answer,to:right.answer,type});
 }
 const info=r=>({model:r.model,runtime:r.runtime,sha:r.sha,device:r.device,completed:r.completed,format:r.format,decoder:r.decoder});
 return {version:pack.version,digest:pack.digest,keyDigest:pack.keyDigest,before:info(a),after:info(b),stats,changes};
}
module.exports=compare;
if(require.main===module){
 const [left,i,right,j,out]=process.argv.slice(2);
 const load=(file,index)=>score.read(JSON.parse(fs.readFileSync(file,'utf8')),pack,true)[Number(index)];
 const report=compare(load(left,i),load(right,j));
 if(report.stats.unpaired===pack.rows.length)throw Error('No matched rows');
 fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
 console.log(report.stats);
}
