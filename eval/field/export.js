'use strict';
const {dir,version,digest,keyDigest,blind,rows,cases,hint,hash}=require('./suite');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scorer=require('../../docs/field/score');
const write=(name,obj)=>fs.writeFileSync(path.join(dir,name),JSON.stringify(obj)+'\n');
function build(){
 assert.equal(new Set(cases.map(c=>c.title)).size,100);
 assert.equal(new Set(rows.map(r=>r.id)).size,400);
 assert.equal(new Set(rows.map(r=>r.question)).size,200);
 const groups=Object.values(Object.groupBy(cases,c=>c.topic.zh));
 assert.equal(groups.length,10);
 assert(groups.every(g=>g.length===10));
 const pack={version,digest,keyDigest,hint,rows,cases:cases.map(({id,topic,title,why})=>({id,topic,title,why}))};
 // The original captures predate export. Freeze both prompts and labels for this edition.
 assert.equal(keyDigest,'5d1ca7728fa6d23d69dd19649651fef803d2a851897823de2b65381c240df21a','Version the case key before changing labels');
 const configs=['llama','ort'].map(name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8')));
 const runs=configs.flatMap(cfg=>scorer.read(cfg,pack));
 const models=require('../models.json');
 assert.equal(runs.length,4);
 const grouped=pack.cases.map(c=>({...c,rows:rows.filter(r=>r.caseId===c.id)}));
 const stats=runs.map((r,i)=>{
  assert.equal(r.sha,i===3?'41834041ab1b29eff9fc592f1a29a1844133aea35832ea9fa91682be13016100':models[i].sha);
  assert.equal(r.model,models[i%3].name);
  assert.equal(r.runtime,i===3?'ONNX Runtime 1.22.1':'llama.cpp b13566');
  assert(Number.isFinite(Date.parse(r.completed)));
  return {runtime:r.runtime,model:r.model,...scorer.compare(grouped,r)};
 });
 write('cases.json',pack);
 write('questions.json',{version,digest,rows:blind});
 write('response-template.json',{version,digest,runs:[{runtime:'Your platform',model:'Model and version',device:'unknown',format:'chat',decoder:'free text',answers:blind.map(q=>[q.id,'',null,null])}]});
 // A deliberately mixed, fictional answer sheet for practicing the local importer.
 const demo=rows.filter(r=>r.caseId==='F001').map(r=>[r.id,r.mode==='direct'?'Y':r.expected,null,null]);
 write('sample-response.json',{version,digest,runs:[{runtime:'Demo',model:'示例答卷 / Example',device:'example',format:'chat',decoder:'example',answers:demo}]});
 write('summary.json',{version,digest,keyDigest,stats,files:configs.map((obj,i)=>[i?'ort':'llama',hash(JSON.stringify(obj))])});
 return stats;
}
if(require.main===module)console.table(build().map(x=>[x.model,x.direct.correct,x.checklist.correct,x.direct.both,x.checklist.both,x.gains,x.losses]));
module.exports=build;
