'use strict';
// Re-grade a capture without making any network calls.
const fs=require('node:fs'),assert=require('node:assert/strict');
const key=require('./key.json');
const {pair}=require('../../../docs/field/task-score');
const frozen=require('../../../docs/field/tasks/prompts.json');
function grade(capture){
 assert.equal(capture.version,frozen.version,'Version mismatch');
 assert.deepEqual(Object.keys(capture.runs).sort(),Object.keys(key).sort(),'Check task IDs');
 const totals={direct:0,assisted:0,tasks:0},results={};
 for(const {id,turns} of frozen.tasks){
  const {direct,assisted}=capture.runs[id];
  for(const v of [direct,assisted]){
   assert(Array.isArray(v)&&v.length===turns.length&&v.every(x=>typeof x==='string'&&x.trim()),id+' needs one nonempty reply per turn and arm');
  }
  const steps=key[id].map((expected,i)=>{
   const {a,b,fixed,lost}=pair(direct[i],assisted[i],expected);
   const outcome=r=>({valid:r.valid,fields:r.cells.length,correct:r.valid?r.correct:null,pass:r.pass});
   return {expectedFields:expected.length,direct:outcome(a),assisted:outcome(b),fixed,lost};
  });
  totals.tasks++;
  results[id]={steps};
  for(const arm of ['direct','assisted']){
   const pass=steps.every(step=>step[arm].pass);
   results[id][arm]=pass;
   if(pass)totals[arm]++;
  }
 }
 return {version:frozen.version,totals,results};
}
if(require.main===module){
 const capture=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):require('../../../docs/field/tasks/deepseek.json');
 console.log(JSON.stringify(grade(capture),null,2));
}
module.exports=grade;
