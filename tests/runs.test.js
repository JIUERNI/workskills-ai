'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const R=require('../docs/runs'),price=require('../docs/price-check'),count=require('../docs/studio/start');
const row={flow:'quote-shift',skill:'quote-audit',agent:'codex',seconds:50,unit:'CNY',cents:0,outcome:'worked'};
const issue=(number,id,overrides={})=>({number,user:{id,login:'tester',type:'User'},...R.draft({...row,...overrides})});
test('round-trip real run reports for every configured pairing without query, time stamp or raw data',()=>{
 for(const f of R.flows)for(const skill of f.skills){
  const i=issue(1,4,{flow:f.id,skill,agent:'',at:123,raw:'business data'});
  assert(!i.body.includes('business data'));assert(!i.body.includes('123'));
  assert.equal(R.parse(i).skill,skill);
 }
 assert.throws(()=>R.draft({...row,skill:'wrong'}));
 assert.throws(()=>R.draft({...row,agent:'__proto__'}));
 for(const seconds of [0,1.5,-8,604801,NaN,null])assert(!R.clean({...row,seconds}));
 for(const cents of [undefined,'',0.1,-1,Infinity])assert(!R.clean({...row,cents}));
});
test('deduplicate latest valid report per account and pair, count reporters across trial formats once',()=>{
 const old={user:{id:1,login:'guest',type:'User'},title:'[Tried] stock · worked',body:'WS-TRIAL-1 · stock / worked'};
 const rows=[issue(2,1,{agent:'claude',outcome:'stuck'}),issue(1,1),issue(3,1,{skill:'quote-units'}),issue(4,2),old];
 assert.equal(count(rows),2);assert.equal(R.published(rows).length,3);
 assert.equal(R.published(rows)[0].outcome,'stuck');
 assert.equal(R.published(rows)[0].agent,'claude');
 assert.equal(R.accounts([old]),1);assert.equal(R.published([old]).length,0);
});
test('discard malformed submissions, bots, rejected reports, PRs and project owner',()=>{
 for(const bad of [{user:{type:'Bot',id:1,login:'bot'}},{user:{type:'User',id:1,login:'JIUERNI'}},{state_reason:'not_planned'},{pull_request:{}},{body:'WS-RUN-1 {}'},{body:'WS-RUN-1 nope'},{title:'unrelated'}]){
  const i={...issue(1,1),...bad};assert.equal(count([i]),0);assert(!R.parse(i));
 }
});
test('include failures, calculate medians, keep currencies apart, skip missing cost but count zero',()=>{
 assert.deepEqual(R.stats([]),{n:0,ok:0,percent:null,seconds:null,costs:[]});
 const r=R.stats([row,{...row,outcome:'stuck',seconds:70,cents:21},{...row,seconds:10,unit:'USD',cents:23},{...row,cents:null,seconds:2000}]);
 assert.deepEqual(r,{n:4,ok:3,percent:75,seconds:60,costs:[{unit:'CNY',cents:10.5,n:2},{unit:'USD',cents:23,n:1}]});
});
test('compare whole packs including shipping using integer minor units',()=>{
 assert.deepEqual(price(25,12,12000,800),{packs:3,items:36,extra:11,total:36800});
 assert.equal(price(25,1,1100,2000).total,29500);assert.equal(price(24,12,1,0).total,2);
 for(const values of [[1,0,5,0],[1.5,1,2,0],[1,1,-1,0],[1,1,0,0],[2,3,55,-1]])assert.throws(()=>price(...values));
});