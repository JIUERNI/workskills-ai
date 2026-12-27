'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {build}=require('../eval/error-index'),s=require('../docs/error-stats');
const index=build(),published=require('../docs/data/model-errors.json');
const web=model=>index.groups.filter(g=>g.model===model&&g.source==='web').flatMap(g=>g.records);
test('published pairs reproduce the raw runs, including records with no errors',()=>{
 assert.deepEqual(index,published);
 const summary=require('../docs/data/summary.json');
 const local=summary.results.filter(x=>x.mode!=='direct').reduce((n,r)=>n+r.total,0);
 assert.equal(index.total,400+24+local+812+384+288);
 for(const g of index.groups){
  const m=s.measure(g.records);
  assert.equal(m.after-m.before,m.lost-m.fixed);
  for(const row of g.records){
   if(g.source!=='files'){
    assert.equal(!row.old.length,row.before===row.expected);
    assert.equal(!row.now.length,row.after===row.expected);
   }
  }
  for(const k of s.counts(g.records))assert.equal(k.before-k.removed+k.added,k.after);
 }
});
test('false approvals and false holds retain separate transitions',()=>{
 const a=s.counts(web('doubao')).find(x=>x.kind==='unsafe');
 assert.deepEqual(a,{kind:'unsafe',before:15,after:42,removed:8,added:35});
 const b=s.counts(web('deepseek')).find(x=>x.kind==='blocked');
 assert.deepEqual(b,{kind:'blocked',before:44,after:41,removed:22,added:19});
});
test('repeated errors use question identity, not matching counts',()=>{
 const rows=web('deepseek'),r=s.repeats(rows);
 assert.deepEqual([r.questions,r.before.size,r.after.size],[100,28,28]);
 assert.equal([...r.before].filter(id=>r.after.has(id)).length,13);
 assert.equal(s.repeats(rows.filter(x=>x.round===1)).after.size,0);
 assert.equal(r.before.has('B2'),true);assert.equal(r.after.has('B2'),false);
});
test('field mismatches do not inflate the count of failed questions',()=>{
 const g=index.groups.find(g=>g.model==='deepseek'&&g.job==='restock');
 assert.equal(g.records.length,4);assert.equal(s.measure(g.records).fixed,2);
 assert(g.records.find(r=>r.id==='S1').old.includes('updated.freight'));
 assert(s.counts(g.records).reduce((n,x)=>n+x.before,0)>s.measure(g.records).before);
});
test('reject duplicated IDs, missing rounds and changed references',()=>{
 const g=index.groups[0];
 assert.throws(()=>s.validate([g,g]));
 assert.throws(()=>s.validate([{...g,records:g.records.slice(1)}]));
 assert.throws(()=>s.validate([{...g,records:g.records.concat(g.records[0])}]));
 const bad=structuredClone(g);bad.records[0].expected='other';
 assert.throws(()=>s.validate([bad]));
});
test('CSV quotes multi-field rows and guards formula prefixes',()=>{
 const g=index.groups.find(g=>g.job==='invoice'),r=g.records[0];
 const csv=s.csv(g,[{...r,before:'=example,"quoted"'}]);
 assert(csv.includes('"\'=example,""quoted"""'));assert(csv.includes('paired-12-v1'));
});
