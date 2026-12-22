'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const suite=require('../eval/field/suite'),score=require('../docs/field/score');
const compare=require('../eval/field/compare');
const pack=require('../docs/field/cases.json'),summary=require('../docs/field/summary.json');
const cases=pack.cases.map(c=>({...c,rows:suite.rows.filter(q=>q.caseId===c.id)}));
const files=['llama','ort'].map(n=>require('../docs/field/'+n+'.json'));
const runs=files.flatMap(f=>score.read(f,pack));
test('100 distinct paired cases, 10 per area, flipped labels under the same prompt conditions',()=>{
 assert.equal(new Set(cases.map(c=>c.title)).size,100);
 assert.deepEqual(Object.values(Object.groupBy(cases,c=>c.topic.zh)).map(x=>x.length),Array(10).fill(10));
 assert.equal(new Set(suite.rows.map(q=>q.id)).size,400);
 assert.equal(new Set(suite.rows.map(q=>q.question)).size,200);
 for(const c of cases){
  assert(c.why.length>8);
  for(const mode of ['direct','checklist']){
   const pair=c.rows.filter(q=>q.mode===mode);
   assert.deepEqual(pair.map(q=>q.expected).sort(),['N','Y']);
   for(const q of pair){
    assert(q.prompt.endsWith(q.question));
    assert.equal(q.prompt.includes(suite.hint),mode==='checklist');
   }
  }
 }
});
test('versioned public artifacts contain 1600 results, reproducible scores and a blind question list',()=>{
 assert.equal(suite.digest,summary.digest);
 assert.equal(suite.keyDigest,summary.keyDigest);
 assert.deepEqual(pack.rows,suite.rows);
 assert.deepEqual(pack.cases,suite.cases.map(({id,title,topic,why})=>({id,title,topic,why})));
 assert.deepEqual(require('../docs/field/questions.json').rows,suite.blind);
 assert(suite.blind.every(x=>Object.keys(x).join(',')==='id,prompt'));
 assert.equal(runs.length,4);
 for(const [i,r] of runs.entries()){
  const s=score.compare(cases,r);
  assert.deepEqual(summary.stats[i],{runtime:r.runtime,model:r.model,...s});
  assert.equal(s.direct.total,200);assert.equal(s.checklist.complete,100);
  assert.equal(s.direct.correct+s.gains-s.losses,s.checklist.correct);
 }
 for(const [i,file] of files.entries())assert.equal(suite.hash(JSON.stringify(file)),summary.files[i][1]);
});
test('imports reject changed versions, duplicate or unknown IDs, fabricated timing and blank answers',()=>{
 const copy=structuredClone(files[1]),row=copy.runs[0].answers[0];
 for(const answers of [[],[row,row],[['unknown','Y',1,1]],[[row[0],'',1,1]],[[row[0],'Y',-1,2]],[[row[0],'N',0,0]]]){
  copy.runs[0].answers=answers;assert.throws(()=>score.read(copy,pack,true));
 }
 copy.runs[0].answers=[row];assert.throws(()=>score.read(copy,pack));
 const r=score.read(copy,pack,true)[0];
 const s=score.compare(cases,r);
 assert.equal(s.paired,0);assert.equal(s.direct.complete+s.checklist.complete,0);
 assert.equal(compare(r,runs[0]).stats.unpaired,399);
 copy.digest='mismatch';assert.throws(()=>score.read(copy,pack,true));
});
test('constant guesses cannot pass a pair and comparisons align IDs, not row order',()=>{
 const copy=structuredClone(files[1]);
 const data=copy.runs[0].answers;
 data.reverse();assert.equal(compare(runs[3],score.read(copy,pack)[0]).stats.same,400);
 data.forEach(x=>x[1]='Y');
 const s=score.compare(cases,score.read(copy,pack)[0]);
 assert.equal(s.direct.correct,100);assert.equal(s.direct.both,0);assert.equal(s.checklist.both,0);
 assert.equal(compare(runs[0],runs[3]).changes.filter(x=>x.mode==='direct').length,82);
});
test('the practice sheet imports as an example only and paired modes cover the same two questions',()=>{
 const demo=score.read(require('../docs/field/sample-response.json'),pack,true);
 assert.equal(demo.length,1);
 const result=score.compare(cases,demo[0]);
 assert.equal(result.direct.total,2);
 assert.equal(result.direct.correct,1);
 assert.equal(result.checklist.correct,2);
 assert.equal(result.paired,2);
 assert.equal(result.gains,1);
 assert.equal(demo[0].runtime,'Demo');
 for(const c of cases){
  const first=c.rows.filter(q=>q.mode==='direct');
  for(const q of first)assert(c.rows.some(x=>x.id===q.id.slice(0,-1)+'c'&&x.question===q.question&&x.expected===q.expected));
 }
});

test('Doubao web pilot is a partial capture with 12 matched IDs and no estimated timings',()=>{
 const [web]=score.read(require('../docs/field/doubao-pilot.json'),pack,true);
 assert.deepEqual(web.raw,web.answers.map(([,answer])=>({Y:'Yes',N:'No'})[answer]));
 assert(web.answers.every(([,answer,ms,tokens])=>ms===null&&tokens===null));
 assert(web.toolNoticeIds.every(id=>web.byId.has(id)));
 const subset=cases.filter(c=>['F001','F015','F090'].includes(c.id));
 assert.deepEqual([...web.byId.keys()].sort(),subset.flatMap(c=>c.rows.map(q=>q.id)).sort());
 const s=score.compare(cases,web);
 assert.deepEqual([s.direct.correct,s.checklist.correct,s.paired,s.gains,s.losses],[6,6,6,0,0]);
 for(const r of runs)assert.equal(compare(r,web).stats.unpaired,388);
 assert.deepEqual([web,...runs].map(r=>{
  const {direct:d,checklist:c}=score.compare(subset,r);
  return [d.correct,c.correct,d.both,c.both];
 }),[[6,6,3,3],[3,3,0,0],[3,3,0,0],[3,3,0,0],[3,4,0,1]]);
});
