'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inspect,pairs,stats,record}=require('../docs/review-core');
const decisions=require('../docs/audit/decisions'),bank=require('../docs/audit/decision100.json'),runs=require('../docs/audit/decision-runs.json');
test('detects removed conditions while allowing equivalent wording',()=>{
 const s='试用期7天，结束后不会自动扣费。';
 assert.equal(inspect(s,'试用7天，不扣费。').flags.condition.length,2);
 assert.equal(inspect(s,'试用７天，到期不自动扣费。').count,0);
 assert.equal(inspect('Only 10 days','10 days').level,'second');
 assert.throws(()=>inspect(' ','abc'));
 assert.equal(inspect('审批通过','审批通过').level,'panel');
});
test('tracks repeated amounts, units, order, and exact requested phrases',()=>{
 const x=inspect('原价79元，活动价49元','原价49元，活动价79元');
 assert.equal(x.level,'panel');assert.equal(x.flags.order.length,1);
 assert.deepEqual(inspect('7天','17天').flags.missing,['7天']);
 assert.deepEqual(inspect('1,200元','1200万元').flags.added,['1200万元']);
 assert.equal(inspect('10元及10元','10元').flags.missing.length,1);
 assert.equal(inspect('A','B','A，C,C').flags.required.length,2);
 assert.equal(inspect('May cost 20%','Cost 20%').flags.condition.length,1);
});
test('each decision represents one question in one round for one model',()=>{
 const all=pairs(bank,runs,decisions);
 assert.equal(new Set(all.map(x=>[x.model,x.round,x.id].join(':'))).size,400);
 assert.deepEqual(stats(all.filter(x=>x.model==='doubao')),{both:85,neither:36,lost:58,fixed:21,before:143,after:106,total:200});
 const ds=stats(all.filter(x=>x.model==='deepseek'));
 assert.deepEqual([ds.fixed,ds.lost,ds.before,ds.after],[47,36,94,105]);
 for(const g of bank.groups)for(const model of ['deepseek','doubao'])for(const round of [1,2]){
  const subset=all.filter(x=>x.group===g.key&&x.model===model&&x.round===round),s=stats(subset);
  assert.equal(s.total,10);assert.equal(s.after-s.before,s.fixed-s.lost);
  assert.equal(s.before,subset.filter(x=>x.direct===x.expected).length);
  assert.equal(s.after,subset.filter(x=>x.assisted===x.expected).length);
 }
 assert.throws(()=>pairs(bank,{...runs,version:'x'},decisions));
});
test('personal log keeps only enumerated fields and time',()=>{
 const row={model:'deepseek',skill:'writing',verdict:'fixed',issue:'limit',time:1234};
 assert.deepEqual(record({...row,text:'do not save',prompt:'no'}),row);
 assert.throws(()=>record({...row,model:'=cmd'}));
 assert.throws(()=>record({...row,verdict:'untested'}));
});
test('all daily model and skill rows reconcile with the corresponding baseline',()=>{
 const data=require('../docs/data/summary.json');
 for(const row of data.results){
  const base=data.results.find(x=>x.job===row.job&&x.model===row.model&&x.mode==='direct');
  assert.equal(row.total,base.total);
  assert.equal(row.correct,base.correct+row.gains-row.losses);
 }
});
