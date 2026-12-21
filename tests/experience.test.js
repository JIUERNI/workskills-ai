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
 const list=update([{...p,reviewed:true},other],[],'2026-01-01');
 assert.deepEqual(list,[{topic:'pack',url:'https://tieba.baidu.com/p/123',date:'2026-01-01'}]);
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
 assert.equal(practice.length,4);
 for(const p of practice){
  assert.equal(p.steps.length,3);assert(p.relatedPosts.length);
  const html=require('node:fs').readFileSync('docs/zh/experience/'+p.id+'/index.html','utf8');
  for(const url of p.relatedPosts)assert(html.includes(url));
 }
 assert.deepEqual(run(['practice','简历','--mode','life']).practice,[]);
 assert.equal(run(['search','动漫']).practice[0].id,'comic');
});
