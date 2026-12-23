'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {tasks,sets,extra,grade}=require('../eval/skill-choice');
const {pass,variants,cases}=require('../eval/skill-writing');
const {score}=require('../scripts/skill-choice-page');
const report=require('../docs/data/skill-choice.json');
test('A constant position never passes both orders',()=>{
 for(const suite of [sets,extra]){
  const rows=tasks(suite.map(()=>''),suite);
  for(const [id] of suite)for(const guided of [true,false]){
   const fixed=grade(rows,rows.map(()=>['Y',1]),id,guided);
   assert.equal(fixed.correct,8);assert.equal(fixed.stable,0);
   assert.equal(grade(rows,rows.map(r=>[r.key,1]),id,guided).stable,8);
  }
 }
});
test('Cross-runtime results can be recomputed from the raw data',()=>{
 assert.deepEqual(score(report.reports),report.runs);
 assert.equal(report.reports.flatMap(r=>r.runs.flatMap(m=>m.answers)).length,960);
 assert.equal(report.pilot.runs.flatMap(m=>m.answers).length,288);
 const invalid=structuredClone(report.reports);invalid[0].runs[0].answers.pop();
 assert.throws(()=>score(invalid));
 assert.throws(()=>score(report.reports.slice(1)));
});
test('Short-copy results retain the end-of-trial condition',()=>{
 assert.ok(!pass(5,'试用期7天，不扣费。'));
 assert.ok(pass(5,'试用期7天，结束后不会自动扣费。'));
 assert.equal(report.generated.length,2);
 assert.equal(new Set(report.generated.map(g=>g.runtime)).size,2);
 for(const g of report.generated){
  assert.equal(g.results.length,cases.length*variants.length);
  assert.equal(new Set(g.results.map(x=>x.i+x.variant)).size,g.results.length);
  for(const x of g.results){
   assert.ok(x.ms>=0&&x.text&&variants.includes(x.variant));
   assert.equal(x.ok,pass(x.i,x.text));
  }
 }
});
