'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {tasks,fields}=require('../eval/work');
const {batches,check}=require('../eval/collect');
const db=require('../eval/database'),summary=require('../docs/data/summary.json');
const rank=require('../docs/ranking'),signals=require('../docs/signals.json');
const items=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
test('first 91 batches are distinct and compare the same balanced claims',()=>{
 const ids=new Set(),inputs=new Set();
 for(let i=0;i<=90;i++){
  const questions=tasks(i);
  assert.equal(questions.length,i?48:192);
  for(const [id,rows] of Map.groupBy(questions,x=>x.id)){
   assert(!ids.has(id));ids.add(id);
   const raw=rows.find(x=>x.mode==='direct'),special=rows.find(x=>x.mode===x.job);
   assert.equal(rows.length,3);assert(rows.every(x=>x.claim===raw.claim&&x.expected===raw.expected));
   const letter=raw.claim[8];
   const line=special.prompt.split('\n').find(s=>s.startsWith(letter+':'));
   assert.equal(line.endsWith(' Yes'),raw.expected==='Y');
   assert(!inputs.has(raw.prompt));inputs.add(raw.prompt);
  }
  for(const pair of Map.groupBy(questions.filter(x=>x.mode==='direct'),x=>x.id.slice(0,-2)).values()){
   assert.deepEqual(pair.map(x=>x.expected).sort(),['N','Y']);
  }
 }
});
test('boundaries, invalid values and browser parity',()=>{
 const fixtures={'quote-math':['1,401,401','1,401,402'],'stock-gap':['3,1,2','3,2,2'],'reply-deadline':['5,9,4','5,10,4'],'click-target':['1,4,25','1,4,26']};
 for(const [id,[yes,no]] of Object.entries(fixtures)){
  const check=require('../skills/'+id+'/scripts/check');
  const row=fields[id][0]+'\nA,'+yes+'\nB,'+no;
  assert.match(check(row),/Yes\nB:.* No$/);
  const ctx={};vm.runInNewContext(fs.readFileSync('docs/data/'+id+'.js','utf8').split('(()=>')[0],ctx);
  assert.equal(ctx.check(row),check(row));
  for(const invalid of [row+'\nA,'+yes,row+'\nC,0,,2',row+'\nC,-1,2,3'])assert.throws(()=>check(invalid));
 }
 assert.throws(()=>require('../skills/click-target/scripts/check')('id,clicks,impressions,target_pct\nA,0,0,12'));
});
test('verify archived data and refuse truncated or incompatible observations',()=>{
 const all=batches(),rows=db.records();
 assert.equal(summary.count,864+144*(all.length-1));
 assert.deepEqual(summary.results,db.summarize(rows));
 assert.equal(summary.results.filter(x=>x.mode!=='direct').length,27);
 const bad=structuredClone(all[0]);bad.runs[0].answers.pop();assert.throws(()=>check(bad));
 assert.throws(()=>check({...all[0],digest:'other'}));
 for(const job of summary.jobs){
  const details=require('../docs/data/'+job+'.json');
  assert.equal(details.length,rows.filter(x=>x.job===job&&x.model===summary.models[0]&&x.mode==='direct').length);
 }
});
test('metrics stay scoped to their sources and unknown downloads sort after known zeros',()=>{
 const pair=[{id:'x',repo:'a'},{id:'y',repo:'a'}];
 const data={repos:{a:{stars:42,activity:10,releaseDownloads:400}},skills:{x:{downloads:null},y:{downloads:0}}};
 const result=rank.sort(pair.map(item=>({item,score:0})),'downloads',data,summary);
 assert.equal(result[0].item.id,'y');assert.equal(rank.get(pair[0],data,summary).downloads,null);
 for(const item of items){
  assert.equal(signals.skills[item.id].source,item.repo+'/'+item.path);
  const m=rank.get(item,signals,summary);
  assert(Number.isInteger(m.stars)&&Number.isInteger(m.activity));
  if(!m.tested)assert.equal(m.best.length,0);
 }
});
