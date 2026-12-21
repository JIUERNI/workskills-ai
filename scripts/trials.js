'use strict';
// Store the aggregate only. No account names, issue contents or IDs in the snapshot.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const count=require('../docs/studio/start');
function refreshTrials(){
 const records=[];
 for(let i=1;i<=10;i++){
  const page=JSON.parse(execFileSync('gh',['api','repos/JIUERNI/workskills-ai/issues?state=all&per_page=100&page='+i],{encoding:'utf8',maxBuffer:16*1024*1024}));
  if(!Array.isArray(page))throw Error('Invalid response');
  records.push(...page);
  if(page.length<100){
   const result={date:new Date().toISOString().slice(0,10),accounts:count(records)};
   fs.writeFileSync(path.join(__dirname,'../docs/data/trials.json'),JSON.stringify(result)+'\n');
   console.log(result);return;
  }
 }
 throw Error('Incomplete issue history. Keeping previous count.');
}
if(require.main===module)refreshTrials();
module.exports=refreshTrials;
