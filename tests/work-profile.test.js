'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('../docs/work-profile'),R=require('../docs/runs'),Atlas=require('../docs/atlas');
const catalog=require('../skills/workskills-ai/references/catalog.json');
test('work role and task choices point to real work-only flows and skills',()=>{
 for(const id of Object.keys(P.roles))for(const task of P.options(id)){
  const f=R.flows.find(x=>x.id===task);
  assert.equal(Atlas.space(f),'work');
  for(const skill of P.tasks[task][1].split(' ')){
   const item=catalog.find(x=>x[0]===skill);assert(item,skill);assert.equal(Atlas.space({group:item[3]}),'work');
  }
  assert.equal(P.picks({role:id,task})[0],task);
 }
 assert.deepEqual(P.picks({}),[]);
 assert.equal(P.clean({role:'service',task:'rfq'}).task,'');
 assert.deepEqual(P.picks({task:'sales-day'}),['sales-day']);
 assert.equal(P.clean({role:'constructor'}).role,'');
});
test('optional role field is restricted, account feedback is deduplicated by UTC date',()=>{
 const data={flow:'pack-price',skill:'quote-units',agent:'',seconds:25,unit:'CNY',cents:0,outcome:'worked'};
 const issue=(number,id,day,role)=>({number,user:{id,login:'tester',type:'User'},created_at:'2026-12-'+day+'T09:20:00Z',...R.draft({...data,role})});
 assert(!R.draft(data).body.includes('role'));
 assert(!R.draft({...data,role:'__proto__'}).body.includes('role'));
 const rows=[issue(3,10,14,'sourcing'),issue(4,11,16,'sourcing'),issue(1,10,12,'office'),issue(6,13,16,undefined),issue(7,11,16,'sourcing')];
 assert.deepEqual(R.audience(rows),[{role:'sourcing',count:2,repeat:1}]);
 assert.equal(R.accounts(rows),3);
 assert.equal(R.published(rows).length,3);
});