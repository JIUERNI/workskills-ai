'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const Atlas=require('../docs/atlas'),rank=require('../docs/match'),data=require('../docs/data/atlas.json');
const count=require('../docs/studio/start'),base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
const extra=Atlas.expand(data,base);
const all=[...base,...extra,...Atlas.manuals(require('../docs/studio/methods'))];
test('skill count excludes life guides and all links are distinct',()=>{
 const skills=all.filter(x=>!x.food&&!x.manual);
 assert(skills.length>=1000);
 assert.equal(new Set(all.map(x=>x.id)).size,all.length);
 assert.equal(new Set(skills.map(x=>x.repo+'/'+x.path)).size,skills.length);
 assert.equal(new Set(data.items.map(x=>x[7])).size,data.items.length);
 assert.equal(extra.length,data.items.length+data.cooking.length);
 for(const x of skills)assert.match(Atlas.url(x),/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/blob\/[a-f0-9]{40}\/.*SKILL\.md$/);
 for(const [id,zh,k,path,h,e,len,sig] of data.items){
  assert(h>=2&&e>=4&&len>=800&&sig.length===24,id);
  assert(!data.refs[k].archived&&data.refs[k].stars>=300);
  assert(/^[a-z0-9-]+$/.test(id)&&zh&&path.endsWith('SKILL.md'));
 }
 for(const s of extra){
  for(const key of ['title','input','desc','prompt','needs','limit'])assert.equal(s[key].split('|').length,2,s.id);
  assert(!s.desc.includes('undefined'));
 }
 for(const [i,[name]] of Atlas.topics.entries()){
  assert(all.some(x=>x.group===i));
  for(const l of ['zh','en'])assert(fs.existsSync('docs/'+l+'/topics/'+name+'/index.html'));
 }
});
test('anime works inside the design filter and cooking is marked separately',()=>{
 for(const q of ['动漫','二次元','anime','manga','我想做动漫分镜'])assert(rank(all,q,4).some(x=>x.item.id==='baoyu-comic'));
 assert.equal(rank(all,'动漫',0).length,0);
 assert.equal(rank(all,'番茄炒蛋')[0].item.title.split('|')[1],'西红柿炒鸡蛋');
 assert(rank(all,'早餐',7).every(x=>x.item.food));
 assert(rank(all,'简历').some(x=>x.item.id==='review-resume'));
 assert(rank(all,'旅行打包').some(x=>x.item.id==='pack-light'));
});
test('trial feedback counts accounts only once, skips authors, bots, PRs, malformed or rejected reports',()=>{
 const a={title:'[Tried] anime · worked',body:'WS-TRIAL-1 · anime / worked',user:{id:7,login:'example',type:'User'}};
 assert.equal(count([]),0);
 const more=[{pull_request:{}},{state_reason:'not_planned'},{body:'test'},{user:{id:8,login:'a',type:'Bot'}},{user:{id:9,type:'User',login:'JIUERNI'}}];
 assert.equal(count([a,a,...more.map(x=>({...a,...x}))]),1);
 assert.equal(count([a,{...a,user:{...a.user,id:10,login:'another'}}]),2);
});
