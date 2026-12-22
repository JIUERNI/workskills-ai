'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {calculate}=require('../docs/tools-core'),P=require('../docs/pairing'),rank=require('../docs/match');
const find=require('../skills/workskills-ai/scripts/find'),A=require('../docs/atlas');
const base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
const pool=[...base,...A.manuals(require('../docs/studio/methods')),...A.expand(require('../docs/data/atlas.json'),base)];
test('quick totals use integer cents, reject missing fields and handle crossover',()=>{
 const price=n=>calculate('packs',[n,12,120,8,1,11,20]);
 assert.equal(price(24).diff,-3600);
 assert.equal(price(25).diff,7300);
 assert.equal(price(25).a.extra,11);
 assert.equal(calculate('change',[3,'0.12','0.08']).diff,-12);
 for(const bad of ['',-1,0,'.',1.005,'2元',Infinity,'2e2',1000001])assert.throws(()=>calculate('change',[2,bad,5]));
 assert.throws(()=>calculate('packs',[25,12,120,'',1,11,20]));
 assert.throws(()=>calculate('packs',[1.5,1,2,3,4,5,6]));
});
test('calendar days are distinct from missed need dates',()=>{
 const delta=(...a)=>calculate('delivery',a);
 assert.equal(delta('2024-02-28','2024-03-01').days,2);
 assert.equal(delta('2026-12-31','2027-01-02','2027-01-03').late,-1);
 assert.equal(delta('2027-01-01','2026-12-31').late,null);
 assert.throws(()=>delta('2025-02-29','2025-03-02'));
});
test('spoken tasks, focused skill and offline directory agree',()=>{
 for(const [q,id,flow,tool] of [
  ['同一个客户录了两次，能找出来吗','validate-data','lead-clean'],
  ['按手机号合并重复的客户记录','validate-data','lead-clean'],
  ['上次每件10元，这次12元，涨了百分之几？','quote-audit','quote-shift','change'],
  ['回单把交期改到周五，帮我草拟回复','draft-response',undefined,'delivery'],
  ['The supplier changed the delivery date. Draft a reply','draft-response',undefined,'delivery'],
  ['Deduplicate contacts by email','validate-data','lead-clean'],
  ['供应商发票多了一行，和采购订单对不上','po-confirmation-check','po-match']
 ]){
  assert.equal(rank(pool,q)[0].item.id,id,q);
  assert.equal(P.rank(pool,q,{mode:'work'})[0]?.flow.id,flow,q);
  const result=find(['search',q,'--mode','work']);
  assert.equal(result.matches[0]?.id,id,q);
  assert.equal(result.workflows?.[0]?.id,flow,q);
  assert.equal(result.tool?.url.split('#')[1],tool,q);
 }
});
test('context, privacy and existing workflow filters take priority',()=>{
 for(const q of ['核对订单','回单交期变更','整箱 120 元包 12 件，买 25 件，算上运费哪家便宜','不要上传，比较两期报价','离线比价','我要怎么做？'])assert.deepEqual(P.rank(pool,q,{mode:'work'}),[],q);
 for(const q of ['客户重复下单','上次开会的报价单','查一下交期','按地区统计客户','订单支付失败'])assert.equal(rank.taskIntent(q),null,q);
 assert.deepEqual(P.rank(pool,'客户去重',{platform:'Dify'}),[]);
 assert.deepEqual(P.rank(pool,'客户去重',{mode:'life'}),[]);
 assert.equal(find(['search','整箱比价']).tool.url.endsWith('/tools/#packs'),true);
});
