'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const catalog=require('../docs/catalog');
const rank=require('../docs/match');
test('all entries unique, pinned, bilingual',()=>{
  assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length);
  for(const s of catalog){
    assert.match(s.sha,/^[a-f0-9]{40}$/);
    assert.ok(s.path.endsWith('/SKILL.md'));
    for(const k of ['title','desc','input','needs','limit','prompt'])assert.equal(s[k].split('|').length,2,s.id+' '+k);
  }
});
for(const [q,id] of [
  ['帮我核对采购订单和回单','po-confirmation-check'],['check a PO','po-confirmation-check'],
  ['比较供应商报价','supplier-quote-request'],['compare supplier quotes','supplier-quote-request'],
  ['审查报价表','quote-audit'],['review an excel quote','quote-audit'],
  ['制作数据看板','build-dashboard'],['build a dashboard','build-dashboard'],
  ['整理会议录音转文字','transcribe'],['亚马逊商品文案','amazon-listing-optimization'],
  ['客服回复','draft-response'],['PDF','pdf']
])test(q,()=>assert.equal(rank(catalog,q)[0]?.item.id,id));
test('filters and no match',()=>{
  assert.equal(rank(catalog,'',-1,true).length,1);
  assert.equal(rank(catalog,'',1,true).length,0);
  assert.equal(rank(catalog,'pizza delivery pizza baking skills xyz').some(x=>x.item.id==='pdf'),false);
  assert.equal(rank(catalog,'xyzzzzz').length,0);
});
