'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const run=require('../eval/web-arithmetic'),source=require('../eval/web-arithmetic.json');
const stats=require('../docs/error-stats'),engine=require('../docs/warning-engine');
const groups=run.groups();
test('the four sent prompts remain reproducible in crossover order',()=>{
 const hashes=[
  '5773e22f6e19b4e2dc837548c49e7b7d73a66b1e96a6e068da18dd924f4850f5',
  '810ecaf69c3d924f3d7d67c7ef2d67dfb7b6b1adbe899604d47ac5b46ec34c48',
  '7190a6d1c32162a2aaff551dd3e135ebcddecd3a6f0407c7c380da7ab7db4aa4',
  'b574db9b25b3e9d99f387af0585330dc479f8d654b00c5bb258106e461a02dcc'
 ];
 hashes.forEach((hash,i)=>assert.equal(createHash('sha256').update(run.prompt(i<2?1:2,i===1||i===2)).digest('hex'),hash));
});
test('144 different inputs per assistant, balanced and independently recalculated',()=>{
 for(const model of ['doubao','deepseek']){
  const seen=new Set();
  for(const g of groups.filter(x=>x.model===model)){
   for(const batch of [1,2]){
    const rows=g.records.filter(r=>r.batch===batch);
    assert.equal(rows.length,24);
    assert.equal(rows.filter(r=>r.expected==='Y').length,12);
    for(const r of rows){
     const [a,b,c]=r.v;
     const [part,ok]={'quote-math':[a*b,a*b===c],'stock-gap':[a-b,a>=b+c],'reply-deadline':[b-a,b<=a+c]}[g.job];
     assert.equal(part,r.part);
     assert.equal(r.expected,ok?'Y':'N');
     seen.add(r.v.join(','));
    }
   }
  }
  assert.equal(seen.size,144);
 }
});
test('each standalone calculator also handles a complete 48-row CSV',()=>{
 const {fields}=require('../eval/work');
 for(const g of groups.filter(g=>g.model==='doubao')){
  const check=require('../skills/'+g.job+'/scripts/check');
  const csv=[fields[g.job][0],...g.records.map(r=>[r.id,...r.v].join(','))].join('\n');
  const lines=check(csv).split('\n');
  assert.equal(lines.length,48);
  for(const [i,row] of g.records.entries()){
   assert(lines[i].startsWith(row.id+': '));
   assert(lines[i].endsWith(row.expected==='Y'?' Yes':' No'));
  }
 }
});
test('both batches retain fixes and regressions, never an automatic endorsement',()=>{
 const rows=require('../docs/data/warnings.json').rows;
 const expected=[
  [[12,6,10,4],[7,5,6,4]],[[12,13,9,10],[10,20,0,10]],[[11,6,6,1],[12,12,7,7]],
  [[12,8,8,4],[9,9,2,2]],[[12,11,7,6],[12,11,4,3]],[[14,18,3,7],[13,15,3,5]]
 ];
 assert.equal(groups.length,expected.length);
 groups.forEach((g,i)=>{
  const decision=engine.decide(engine.evidence(rows,g.model,g.job),g.job);
  assert.equal(decision.main.suite,run.version);
  assert.equal(decision.verified,false);
  assert.deepEqual([1,2].map(b=>{
   const s=stats.measure(g.records.filter(r=>r.batch===b));
   return [s.before,s.after,s.fixed,s.lost];
  }),expected[i]);
 });
 assert.deepEqual(stats.counts(groups[0].records).find(k=>k.kind==='falseYes'),{kind:'falseYes',before:6,after:7,removed:6,added:7});
});
test('missing, reordered and malformed answers fail closed',()=>{
 for(const invalid of ['','A2 YYYYYY','A1 YYYXYY']){
  const data=structuredClone(source);
  data.answers.doubao[0]=data.answers.doubao[0].replace('A1 NNNNNN',invalid);
  assert.throws(()=>run.groups(data),/Invalid answer/);
 }
});
