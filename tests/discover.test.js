'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const run=require('../skills/workskills-ai/scripts/find');
const rank=require('../docs/match'),top=require('../docs/trends');
const catalog=require('../skills/workskills-ai/references/catalog.json');
const index=require('../skills/workskills-ai/references/terms.json');
const {build,candidates}=require('../skills/workskills-ai/scripts/postings');
const notebook=require('../docs/notebook');
test('the two spaces partition the catalog and keep results separate',()=>{
 const size=mode=>run(['index','--mode',mode]).total;
 assert.equal(size('work')+size('life'),catalog.length);
 assert.equal(catalog.length,new Set(catalog.map(x=>x[0])).size);
 for(const [q,id,mode] of [['会议纪要','meeting-actions','work'],['动漫','baoyu-comic','life'],['番茄炒蛋','cook-tomato-scrambled-eggs','life'],['旅行打包','pack-light','life'],['stock check','stock-gap','work']]){
  const a=run(['search',q,'--mode',mode]);assert.equal(a.matches[0].id,id);
  const b=run(['search',q,'--mode',mode==='life'?'work':'life']);assert(!b.matches.some(x=>x.id===id));
 }
 assert.throws(()=>run(['search','dinner','--mode','arbitrary']));
});
test('offline index agrees with full scan for common tasks',()=>{
 assert.deepEqual(JSON.parse(JSON.stringify(build(catalog))),index);
 const rows=catalog.map(([id,title,terms,group,repo,,,,,,kind],number)=>({number,id,title,terms,group,repo,atlas:kind==='indexed'||kind==='recipe'}));
 for(const q of ['动漫','旅行打包','客户回复时间','make a chart','库存 42 件','蛋糕','code review','resume','写会议纪要','data dashboard','illustration','zhihu','github/awesome-copilot','__proto__']){
  const match=list=>rank(list,q).map(h=>h.item.id);
  assert.deepEqual(match(candidates(rows,index,q)),match(rows),q);
 }
});
test('offline plan, compare and synthetic model scores respect budget',()=>{
 assert.deepEqual(run(['plan','检查数据，然后做看板']).steps.map(x=>x.choice.id),['validate-data','build-dashboard']);
 assert.equal(run(['compare','baoyu-comic','video-animatic']).matches.length,2);
 assert.equal(run(['search','查库存','--mb','0']).matches[0].model,null);
 const model=run(['search','查库存','--mb','700','--prefer','speed']).matches[0].model;
 assert(model.synthetic&&model.MB<=700);
 assert.throws(()=>run(['compare','one','two','three','four']));
});
test('weekly ranking omits unavailable, zero and duplicate repositories',()=>{
 const repos={a:{activity:2},b:{activity:7},c:{activity:0},d:{}};
 const list=top(['a','a','b','c','d','e'].map(repo=>({repo})),{repos});
 assert.deepEqual(list.map(x=>x.repo),['b','a']);assert.equal(list[1].items.length,2);
 assert.equal(run(['hot']).snapshot,require('../docs/signals.json').date);
});
test('personal index accepts canonical post links only and separates spaces',()=>{
 const row={url:'https://www.zhihu.com/question/123/answer/456?token=private#x',label:'行李 清单',mode:'life'};
 const list=notebook.validate([row,row,{...row,url:'https://tieba.baidu.com/p/123',mode:'work'}]);
 assert.equal(list.length,2);assert(!list[0].url.includes('private'));
 assert.equal(notebook.match(list,'行李 知乎','life').length,1);
 assert.equal(notebook.match(list,'贴吧','life').length,0);
 for(const url of ['javascript:alert(1)','https://www.zhihu.com.example.org/question/1','https://tieba.baidu.com/','https://user@tieba.baidu.com/p/1']){
  assert.throws(()=>notebook.validate([{...row,url}]));
 }
});
