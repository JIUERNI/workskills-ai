'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {tasks,summarize,version}=require('../eval/tasks');
const {validate}=require('../eval/compare');
const reports=require('../docs/bench/models-v1.json');
const known=require('../eval/models.json');
const data=tasks();
test('two modes per claim, no labels in input, all scenarios balanced',()=>{
 assert.equal(data.length,96);
 const ids=new Set(data.map(r=>r.id));assert.equal(ids.size,48);
 for(const id of ids){
  const group=data.filter(x=>x.id===id);
  assert.deepEqual(group.map(r=>r.mode).sort(),['assisted','direct']);
  assert.equal(group[0].claim,group[1].claim);
  for(const q of group){
   assert(!q.prompt.includes(q.id));assert(q.prompt.endsWith(q.claim+'\nAnswer:'));
   assert.equal(q.prompt.includes('Purchase order:'),q.mode==='direct');
  }
 }
 for(let i=0;i<12;i++){
  const a=data.filter(x=>x.mode==='direct'&&x.scenario===i);
  assert.deepEqual(a.map(x=>x.expected),['Y','N','Y','N']);
  if(i>=2&&i<=9){assert.equal(a[0].claim,a[3].claim);assert.equal(a[1].claim,a[2].claim)}
 }
});
test('assisted line evidence agrees with field claims for both variants',()=>{
 for(const q of data.filter(x=>x.mode==='assisted'&&x.scenario>=2&&x.scenario<10)){
  const id=q.claim.match(/\d{3}/)[0];
  assert.equal(q.prompt.split('\n')[1].includes(id+' = '),q.expected==='Y');
 }
});
test('constant answers score 50 percent but no complete orders',()=>{
 const sample=data.filter(x=>x.mode==='direct').map(x=>({...x,answer:'N',ms:4}));
 const s=summarize(sample);
 assert.deepEqual([s.correct,s.total,s.pairs,s.pairTotal,s.yes,s.p50ms],[24,48,0,24,0,4]);
 assert.equal(summarize(sample.map(x=>({...x,answer:'INVALID'}))).invalid,48);
});
test('recompute every published metric and pin model digests',()=>{
 assert.equal(reports.version,version);assert.equal(reports.runs.length,3);
 for(const run of reports.runs){
  assert.equal(known.find(m=>m.name===run.model).sha,run.sha256);
  assert.deepEqual(validate(run),run.stats);
  assert.equal(run.constrained,true);
  assert.equal(run.runtime,'llama.cpp');
 }
 const bad=structuredClone(reports.runs[0]);bad.rows[1]=bad.rows[0];
 assert.throws(()=>validate(bad));bad.rows.pop();assert.throws(()=>validate(bad));
});
test('each discovery prompt is task-specific and survives the next refresh',()=>{
 const {skills}=require('../docs/discovery.json'),notes=require('../scripts/notes.json');
 const {promptFor}=require('../scripts/refresh');
 assert.equal(new Set(skills.map(x=>x.prompt)).size,skills.length);
 for(const x of skills)assert.equal(x.prompt,promptFor(notes[x.repo+'/'+x.id]));
});
