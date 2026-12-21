'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {extract,markdown,feedback}=require('../docs/experience');
const {rank,update}=require('../scripts/discover-posts');
const run=require('../skills/workskills-ai/scripts/find');
const posts=require('../docs/data/posts.json');
const count=require('../docs/studio/start');
test('discovery drops tracking, junk and duplicates, publishes reviewed URLs only',()=>{
 const p={title:'出行行李清单和经验',url:'https://tieba.baidu.com/p/123?tracking=x'};
 const other={title:'Excel 公式教程',url:'https://zhuanlan.zhihu.com/p/123'};
 const junk=[{...p,url:'https://evil.test/p/11'},{...p,title:'出行清单 加群'},{...p,title:'求助 表格技巧'},{...p,title:'旅行日记'}];
 assert.deepEqual(rank(junk),[]);
 assert.equal(rank([p,p,other,...junk]).length,2);
 assert.deepEqual(update([p,other],[],'2026-01-01'),[]);
 const label='Trip planner|周末出行清单';
 assert.deepEqual(update([{...p,reviewed:true}],[],'2026-01-01'),[]);
 const list=update([{...p,reviewed:true,actionable:true,label},other],[],'2026-01-01');
 assert.deepEqual(list,[{topic:'pack',url:'https://tieba.baidu.com/p/123',label,date:'2026-01-01'}]);
 assert.deepEqual(rank([p],list),[]);
});
test('notes become editable steps, explicit checks and a single front matter block',()=>{
 const data=extract('工具：表格\n场景：周会\n第一步：核对数字。然后保存。最后检查。\n验收：数字一致');
 assert.deepEqual(data,{tools:'表格',scene:'周会',steps:['核对数字','保存','检查'],check:'数字一致'});
 const skill=markdown({...data,id:'sheet',title:'记录\n---\nname: new <link>',url:posts[0].url},true);
 assert.equal(skill.split('\n').filter(x=>x==='---').length,2);
 assert(skill.includes('name: practice-sheet'));assert(skill.includes(posts[0].url));
 assert.deepEqual(extract('Goal: Ship\n1. Count items\n2. Compare stock\nCheck: no gaps').steps,['Count items','Compare stock']);
});
test('public feedback separates practice topics and counts one latest vote per account',()=>{
 const row=(number,id,outcome)=>({number,title:'[Tried] '+id+' · '+outcome,user:{id:14,type:'User',login:'demo'},body:'WS-TRIAL-1 · '+id+' / '+outcome});
 const rows=[row(2,'pack','worked'),row(1,'pack','stuck'),row(3,'comic','stuck'),{...row(4,'pack','worked'),user:{id:23,type:'Bot',login:'bot'}}];
 assert.deepEqual(feedback(rows,'pack'),{total:1,worked:1});
 assert.deepEqual(feedback(rows,'comic'),{total:1,worked:0});
 assert.equal(count(rows),1);
});
test('Skill links to static practice pages and the independently indexed originals',()=>{
 const {practice}=run(['practice','--lang','zh']);
 assert.equal(practice.length,16);
 for(const p of practice){
  assert.equal(p.steps.length,3);assert.equal(p.relatedPosts.length,posts.filter(x=>x.topic===p.id).length);
  const html=require('node:fs').readFileSync('docs/zh/experience/'+p.id+'/index.html','utf8');
  for(const url of p.relatedPosts)assert(html.includes(url));
 }
 assert.deepEqual(run(['practice','简历','--mode','life']).practice,[]);
 assert.equal(run(['search','动漫']).practice[0].id,'comic');
});
test('daily caps survive reruns, balance sources and reject fake support links',()=>{
 const draft=(i,topic,url,title)=>({topic,url,title,reviewed:true,actionable:true,label:'Practice '+i+'|练习示例'+i});
 const rows=[
  ...Array.from({length:12},(_,i)=>draft(i,'sheet','https://tieba.baidu.com/p/'+(i+100),'Excel 下拉教程 '+i)),
  draft(38,'sheet','https://support.microsoft.com.bad.example/zh-cn/excel/test','Excel 操作教程'),
  draft(39,'comic','https://zhuanlan.zhihu.com/p/219','漫画教程加群'),
  draft(40,'sheet','https://support.microsoft.com/zh-cn/excel/example','Excel 下拉操作'),
  draft(41,'photos','https://support.apple.com/zh-cn/guide/iphone/iphc0fc668ab/ios','在手机上创建相簿'),
  draft(42,'photos','https://support.apple.com/zh-cn/guide/iphone/iphc0fc668ab/27/ios/27','在手机上创建相簿')
 ];
 const day='2026-12-22',a=update(rows,[],day);
 assert.equal(a.filter(x=>x.topic==='sheet').length,3);
 assert.equal(a.filter(x=>x.topic==='photos').length,1);
 assert(!a.some(x=>x.url.includes('bad.example')||x.topic==='comic'));
 assert.deepEqual(update(rows,a,day),a);
 const cases=Object.entries(require('../docs/experience-data')).flatMap(([topic,x],i)=>
  ['https://tieba.baidu.com/p/','https://zhuanlan.zhihu.com/p/','https://support.microsoft.com/zh-cn/excel/tests/','https://support.apple.com/zh-cn/'].map((prefix,j)=>{
   const n=1000+i*4+j;return draft(n,topic,prefix+n,x.terms+' 经验教程');
  }));
 const b=update(cases,[],day);
 assert.equal(b.length,24);
 assert.deepEqual(update(cases,b,day),b);
 for(const site of new Set(b.map(x=>new URL(x.url).hostname)))assert(b.filter(x=>new URL(x.url).hostname===site).length<=8);
});
test('every exercise has both linked poster files and feedback works on new topics',()=>{
 const fs=require('node:fs');
 const exercises=require('../docs/experience-data');
 for(const id of Object.keys(exercises)){
  const trial={number:27,title:'[Tried] '+id+' · worked',user:{id:99,type:'User',login:'tester'},body:'WS-TRIAL-1 · '+id+' / worked'};
  assert.equal(count([trial]),1);
  assert.equal(feedback([trial],id).worked,1);
  for(const lang of ['en','zh']){
   const image='share/'+lang+'-'+id+'.png',html=fs.readFileSync('docs/'+lang+'/experience/'+id+'/index.html','utf8');
   assert(html.includes('og:image" content="https://jiuerni.github.io/workskills-ai/'+image));
   assert(html.includes('href="/workskills-ai/'+image+'" download'));
   assert(fs.statSync('docs/'+image).size>5000);
  }
 }
 assert.equal(posts.length,new Set(posts.map(x=>x.url)).size);
 const topics=require('../scripts/source-topics');
 for(const post of posts.filter(p=>!Object.hasOwn(exercises,p.topic))){
  for(const lang of ['en','zh']){
   for(const path of ['experience','topics/'+post.topic])assert(fs.readFileSync('docs/'+lang+'/'+path+'/index.html','utf8').includes(post.url),post.url);
  }
 }
 assert(posts.every(p=>Object.hasOwn(topics,p.topic)&&p.label?.split('|').length===2&&!p.url.includes('?')));
});
