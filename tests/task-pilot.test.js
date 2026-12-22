'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const {tasks}=require('../eval/field/tasks/suite');
const key=require('../eval/field/tasks/key.json');
const {grade,pair}=require('../docs/field/task-score');
const capture=require('../docs/field/tasks/deepseek.json');
const review=require('../skills/bid-review/scripts/check');
test('the two web pilots use the same 12 prompts in the same order',()=>{
 const pack=require('../docs/field/cases.json'),score=require('../docs/field/score');
 const [ds]=score.read(require('../docs/field/deepseek-pilot.json'),pack,true);
 const [db]=score.read(require('../docs/field/doubao-pilot.json'),pack,true);
 assert.deepEqual([...ds.byId.keys()],[...db.byId.keys()]);
 assert.equal(ds.byId.size,12);
 assert.deepEqual(ds.raw,ds.answers.map(([,v])=>({Y:'Yes',N:'No'})[v]));
 const s=score.compare(pack.cases.map(c=>({...c,rows:pack.rows.filter(q=>q.caseId===c.id)})),ds);
 assert.deepEqual([s.direct.correct,s.checklist.correct,s.direct.both,s.checklist.both,s.gains,s.losses],[4,4,1,1,0,0]);
});
test('all five turns reproduce the exact prompts, inputs and partial credit',()=>{
 const replay=require('../docs/field/tasks/prompts.json');
 assert.equal(capture.version,replay.version);
 assert.deepEqual(tasks,replay.tasks);
 const stats=[];
 for(const task of tasks){
  const {direct,assisted}=capture.runs[task.id];
  assert.equal(task.turns.length,direct.length);assert.equal(direct.length,assisted.length);
  task.turns.forEach((q,i)=>{
   assert(q.assisted.startsWith(q.direct));
   assert.equal(q.assisted===q.direct,task.id==='chain'&&i===2);
   const p=pair(direct[i],assisted[i],key[task.id][i]);
   stats.push([p.a.valid?p.a.correct:null,p.b.correct,p.b.pass]);
  });
 }
 assert.deepEqual(stats,[[null,7,false],[null,4,false],[0,6,true],[6,6,true],[3,7,true]]);
 for(const [file,expected] of [['PO-814.xlsx','61d4077ffcfbc9f73478afa2530cc85e2e988b2706a37887a9e9681c9bf21e6f'],['INV-814.pdf','78c63f8852b0813d4c0b1a22c50b58bb68274b6f41a65e6818c535581cda6799']]){
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync('docs/field/tasks/'+file)).digest('hex'),expected);
 }
});
test('the grader distinguishes missing, malformed and incorrect responses',()=>{
 assert.equal(pair('', '1,2',[1,2]),null);
 assert.equal(grade('1,2,3',[1,2]).valid,false);
 assert.equal(grade('1,\n2',[1,2]).valid,false);
 assert.equal(grade('01,2',[1,2]).correct,1);
 assert.equal(pair('1,2,3','1,2',[1,2]).fixed,null);
 const s=pair('1,0','0, 2',[1,2]);assert.equal(s.fixed,1);assert.equal(s.lost,1);
});
test('whole packs, inclusive tiers, free shipping and rounding are applied per order',()=>{
 const bid={id:'X',pack:5,min:6,base:15,tier:10,rate:5,taxBps:100,freight:9,freeAt:50,days:5};
 assert.deepEqual(review({demand:[1],bids:[bid]})[0],{need:1,id:'X',units:10,goods:50,tax:1,freight:0,total:51,days:5});
 assert.throws(()=>review({demand:[5],bids:[bid,bid]}));
 for(const change of [{pack:0},{base:-1},{taxBps:1.25},{freeAt:null}])assert.throws(()=>review({demand:[1],bids:[{...bid,...change}]}));
 const offers=review(require('../docs/field/tasks/bids.json'));
 const expected=[];
 for(const need of [173,181]){
  const group=offers.filter(x=>x.need===need),ranked=group.filter(x=>x.days<=5).sort((a,b)=>a.total-b.total);
  expected.push(...group.map(x=>x.total),ranked[0].id,ranked[1].total-ranked[0].total);
 }
 assert.deepEqual(expected,key.bid[0]);
});
test('reconcile invoice signs and the downstream shipment independently',()=>{
 const delta=[392141-137*2863,485301-249*1949,266608-76*3508,808470-193*4189,340824-218*1563];
 assert.deepEqual(key.files[0].slice(5),[...delta,delta.reduce((a,b)=>a+b,0)+801914-94*8531]);
 const gaps=key.chain[1].filter((_,i)=>i%2);
 const packs=gaps.map((n,i)=>Math.ceil(n/[12,8,10][i]));
 const goods=packs.reduce((v,n,i)=>v+n*[1763,1397,2111][i],0);
 const freight=goods>0&&goods<3200?265:0;
 assert.deepEqual(key.chain[2],[...packs,goods,freight,goods+freight,goods+freight<=3400?'PASS':'HOLD']);
});

test('offline grading counts complete tasks and rejects incomplete pairs',()=>{
 const gradeCapture=require('../eval/field/tasks/grade');
 const report=gradeCapture(capture);
 assert.deepEqual(report.totals,{direct:0,assisted:1,tasks:3});
 assert.equal(report.results.files.steps[0].direct.correct,null);
 assert.equal(report.results.chain.steps[2].fixed,4);
 const blank=structuredClone(capture);blank.runs.chain.assisted[2]='';
 assert.throws(()=>gradeCapture(blank));
 assert.throws(()=>gradeCapture({...capture,version:'unknown'}));
});
