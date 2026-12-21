'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const router=require('../docs/studio/route'),methods=require('../docs/studio/methods'),posts=require('../docs/studio/community');
const {cases,prompts,report}=require('../eval/team');
const team=require('../docs/studio/team.json'),models=require('../eval/models.json');
const db=vm.runInNewContext(fs.readFileSync('docs/data/studio.js','utf8')+'\nStudioData');
test('bilingual work routes, combinations and conservative extraction',()=>{
 assert.deepEqual(router.jobs('查库存再复算报价合计，然后核对采购单'),['stock-gap','quote-math','po-confirmation-check']);
 assert.deepEqual(router.jobs('Reply time and CTR'),['reply-deadline','click-target']);
 assert.deepEqual(router.jobs('Travel packing'),[]);
 assert.deepEqual(router.infer('stock-gap','库存42件，预留9件，还能接34件吗？'),['42','9','34']);
 assert.deepEqual(router.infer('click-target','展示 1000 点击 29 目标 3%'),['29','1000','3']);
 assert.deepEqual(router.infer('reply-deadline','收到 100 分钟 回复 120 分钟 时限 20 分钟'),['100','120','20']);
 assert.deepEqual(router.infer('quote-math','数量12，单价850分，报价金额9600分'),['12','850','9600']);
 for(const q of ['库存100件预留12件','库存10，预留-2，需求3','库存30箱，需求3件，预留2件','库存1.5，需求2，预留1','库存100件预留约13件需求4件'])assert.equal(router.infer('stock-gap',q),undefined);
 assert.equal(router.infer('quote-math','数量12，单价850元，报价合计9600元'),undefined);
});
test('workbench starts empty and links to each task or its calculator',()=>{
 const sprite=fs.readFileSync('docs/studio/icons.svg','utf8');
 for(const lang of ['en','zh']){
  const html=fs.readFileSync('docs/'+lang+'/workbench/index.html','utf8');
  assert.match(html,/<div id="station" hidden>/);
  assert.match(html,/<details id="advanced">/);
  const entries=[...html.matchAll(/<(button|a) (data-job|href)="([^"]+)" data-kind="(\d)" class="example tone\d"( hidden)?>/g)];
  assert.equal(entries.length,12);
  assert.equal(entries.filter(m=>!m[5]).length,6);
  for(const kind of ['1','2'])assert.equal(entries.filter(m=>m[4]===kind).length,6);
  for(const [,tag,,target] of entries){
   if(tag==='button')assert(db.skills[target]);
   else assert(fs.existsSync('docs/'+lang+'/workbench/'+target+'index.html'));
  }
  const icons=[...html.matchAll(/icons\.svg#(i\d+)"/g)].map(m=>m[1]);
  assert.equal(new Set(icons).size,12);
  for(const id of icons)assert(sprite.includes('<symbol id="'+id+'"'));
 }
 assert.deepEqual(router.jobs('核对报价'),['quote-math']);
 assert.equal(router.human(methods,'算食材用量')[0].id,'scale-recipe');
});
test('model ranking follows constraints and never invents scores',()=>{
 assert.equal(router.options(db,'stock-gap',0,'speed').length,0);
 assert.equal(router.options(db,'pack-light',1200,'speed').length,0);
 assert.equal(router.options(db,'stock-gap',400,'accuracy')[0].model,models[1].name);
 for(const j of db.jobs){
  const candidates=router.options(db,j,1200,'accuracy');
  assert.equal(candidates.length,3);
  assert.equal(candidates[0].correct,Math.max(...candidates.map(x=>x.correct)));
  assert.equal(router.options(db,j,1200,'speed')[0].p50ms,Math.min(...candidates.map(x=>x.p50ms)));
  assert(candidates.every(x=>x.job===x.mode&&Number.isInteger(x.raw)));
 }
});
test('hand-off labels, model pins and both types of review error are reproducible',()=>{
 const rows=cases();
 assert.equal(rows.length,64);assert.equal(rows.filter(x=>x.expected==='Y').length,32);
 assert.deepEqual(team.details.map(({solver,reviewer,ms,...row})=>row),rows);
 assert.deepEqual(team.scores,report(team.details));
 assert.equal(team.scores.caught-team.scores.reversed,team.scores.reviewer-team.scores.solver);
 assert.equal(team.scores.agreed+team.scores.defer,rows.length);
 assert.deepEqual(team.models.map(m=>m.sha256),[models[2].sha,models[0].sha]);
 const a=prompts(rows),b=prompts(rows,team.details.map(x=>({answer:x.solver})));
 rows.forEach((r,i)=>{
  assert.equal(r.evidence.split('\n').find(s=>s.startsWith(r.id.at(-1)+':')).endsWith('Yes'),r.expected==='Y');
  assert(a[i].prompt.includes(r.evidence)&&!b[i].prompt.includes(r.evidence));
  assert(b[i].prompt.includes(r.csv));assert(b[i].prompt.includes('proposed answer is '+(team.details[i].solver==='Y'?'Yes':'No')));
 });
});
test('portable methods have both languages and distinct discoverable tasks',()=>{
 assert.equal(methods.length,new Set(methods.map(m=>m.id)).size);
 for(const m of methods){
  const text=fs.readFileSync('docs/portable/'+m.id+'/SKILL.md','utf8');
  assert(text.startsWith('---\nname: '+m.id+'\n'));
  for(const [i,lang] of ['en','zh'].entries()){
   const md=fs.readFileSync('docs/methods/'+lang+'/'+m.id+'.md','utf8');
   assert.equal(router.human(methods,m.title.split('|')[i])[0].id,m.id);
   for(const s of [...m.steps,m.example])assert(md.includes(s.split('|')[i])&&text.includes(s.split('|')[i]));
  }
 }
});
test('public community feed ignores closed posts, pull requests, bodies and arbitrary links',()=>{
 const item={number:1,user:{login:'someone'},title:'[Share] My method',comments:1,state:'open',reactions:{'+1':2},body:'not public on this page',html_url:'https://example.invalid'};
 const list=posts([item,item,{...item,number:2,state:'closed'},{...item,number:3,pull_request:{}},{...item,number:4,title:'[Request] unrelated'}]);
 assert.deepEqual(list,[{title:'My method',number:1,handle:'someone',votes:2,comments:1}]);
});
