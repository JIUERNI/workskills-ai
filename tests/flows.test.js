'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('../docs/pairing'),calc=require('../docs/flow-trials'),find=require('../skills/workskills-ai/scripts/find');
const A=require('../docs/atlas'),base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills],pool=[...base,...A.manuals(require('../docs/studio/methods')),...A.expand(require('../docs/data/atlas.json'),base)];
test('30 distinct attributed bilingual workflow references and same-space skill pairs',()=>{
 assert.deepEqual(['work','life'].map(mode=>P.rank(pool,'',{mode}).length),[18,12]);
 assert.equal(new Set(P.flows.map(x=>x.id)).size,30);
 assert.equal(new Set(P.flows.map(x=>x.file||x.url)).size,30);
 for(const f of P.flows){
  assert(f.author&&f.terms&&P.roles[f.role]&&P.costs[f.cost]);
  for(const link of [f.url,f.file].filter(Boolean)){
   assert.equal(new URL(link).protocol,'https:');
   assert(['n8n.io','community.n8n.io','github.com','orangedatamining.com','docs.comfy.org','www.make.com'].includes(new URL(link).hostname));
  }
  for(const key of ['title','input','output','check','notes'])assert.match(f[key],/^.+\|.+$/);
  for(const id of f.skills)assert.equal(A.space(pool.find(x=>x.id===id)),A.space(f));
  for(const lang of [true,false])assert.doesNotMatch(P.prompt(P.rank(pool,f.id)[0],'',lang),/undefined|\|/);
 }
});
test('match the task before assistant preference or generic skill popularity',()=>{
 for(const [task,id] of Object.entries({'核对供应商报价':'quote-shift','客户名单去重':'lead-clean','跑步记录':'run-history','旅行规划':'trip-calendar','照片修图':'photo-repair','一周晚餐':'weekly-food','sales brief':'sales-day','合并Excel':'merge-books','宠物喂食':'pet-tasks','翻译审校':'translate-review','供应商询价':'rfq','查库存':'stock-abc'}))assert.equal(P.rank(pool,task)[0]?.flow.id,id,task);
 assert.deepEqual(P.rank(pool,'写一份简历',{scores:{'validate-data':90}}),[]);
 assert.equal(P.rank(pool,'跑步',{mode:'work'}).length,0);
 assert.equal(P.rank(pool,'客户名单',{hidden:['validate-data']})[0].skill.id,'account-research');
 assert.equal(P.rank(pool,'',{pins:['run-splits']})[0].flow.id,'run-history');
});
test('assistant roles, cost and platform constraints',()=>{
 assert.equal(Object.keys(P.agents).length,15);
 assert.ok(P.fits('workbuddy',{role:'data'}));
 assert.deepEqual(P.cleanAgents(['codex','__proto__','codex',5,'claude']),['codex','claude']);
 const rows=P.rank(pool,'有哪些免费的工作流？',{agents:['codex'],only:true,platform:'n8n'});
 assert(rows.length>0&&rows.every(r=>r.agent==='codex'&&r.flow.platform==='n8n'&&r.flow.cost==='local'));
 assert.match(P.prompt(rows[0],'',true),/只读/);
 assert.equal(P.rank(pool,'修照片',{agents:['codex'],only:true}).length,0);
 assert.equal(P.rank(pool,'修照片',{agents:['codex','chatgpt'],only:true})[0].agent,'chatgpt');
 assert.equal(P.rank(pool,'',{mode:'life',platform:'Make'}).length,3);
});
test('local trials reproduce stated examples',()=>{
 assert.equal(Object.keys(calc).length,6);
 for(const [key,[,input,fn]] of Object.entries(calc)){
  assert(P.flows.some(x=>x.id===key));
  assert.equal(fn(input)[0],{'sales-day':50,'stock-abc':80,'quote-shift':20,'run-history':6,'print-size':'1800 × 1200',hours:75}[key]);
 }
});
test('portable Skill mirrors the directory and returns handoff drafts',()=>{
 assert.equal(find(['workflows']).workflows.length,30);
 assert.equal(find(['workflows','--mode','life']).workflows.length,12);
 const flow=find(['workflows','核对供应商报价','--agent','codex','--cost','local']).workflows[0];
 assert.equal(flow.id,'quote-shift');assert.match(flow.prompt,/Codex/);assert.match(flow.url,/workflow=quote-shift/);
 assert.equal(find(['plan','跑步记录']).workflows[0].id,'run-history');
 assert.throws(()=>find(['workflows','--agent','unknown']),/Expected --agent/);
});