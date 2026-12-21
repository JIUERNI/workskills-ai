'use strict';
// Input is transient search metadata, never post text. No requests to source sites.
const fs=require('node:fs'),path=require('node:path');
const topics=require('../docs/experience-data'),links=require('../docs/notebook');
const target=path.join(__dirname,'../docs/data/posts.json');
const pattern=/步骤|教程|方法|清单|技巧|过程|复盘|心得|经验|经历|实战|入门|零基础|实操|实例|避坑|练习|攻略/;
function rank(rows,seen=[]){
 if(!Array.isArray(rows)||rows.length>500)throw Error('Expected up to 500 search results');
 const best=new Map(),known=new Set(seen.map(x=>x.url));
 for(const r of rows){
  if(typeof r?.title!=='string'||!r.title.trim()||r.title.length>220)continue;
  const hint=typeof r.hint==='string'?r.hint.slice(0,30):'';
  const topic=Object.keys(topics).find(k=>topics[k].match.test(r.title+' '+hint));
  if(!topic||!pattern.test(r.title)||/加群|私聊|推广|付费|带货|抽奖|代写|代做|网盘|代投|求助|求推荐|招聘广告|破解版|优惠券|返利|接单|急求|代练/.test(r.title))continue;
  const post=links.clean({url:r.url,label:topic,mode:topics[topic].mode});
  if(!post||known.has(post.url))continue;
  const points=1+Number(/\d+|清单|实例|步骤|实战/.test(r.title))+Number(/复盘|心得|经验|经历|教程|攻略/.test(r.title));
  const item={topic,url:post.url,points};
  if((best.get(post.url)?.points||0)<points)best.set(post.url,item);
 }
 return [...best.values()].sort((a,b)=>b.points-a.points||a.url.localeCompare(b.url));
}
function update(rows,old,date){
 const approved=rank(rows.filter(r=>r?.reviewed===true),old);
 const fresh=[],counts=new Map();
 for(const {topic,url} of approved){
  const key=topic+new URL(url).hostname;
  if(counts.has(key)||fresh.length>=4)continue;
  counts.set(key,true);fresh.push({topic,url,date});
 }
 return [...fresh,...old];
}
if(require.main===module){
 const file=process.argv[2];
 if(!file)throw Error('Pass a local JSON array of search titles and URLs. Append --publish after review.');
 const rows=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 const old=fs.existsSync(target)?JSON.parse(fs.readFileSync(target,'utf8')):[];
 if(process.argv[3]!=='--publish')console.log(JSON.stringify(rank(rows,old),null,1));
 else{
  const next=update(rows,old,new Date().toISOString().slice(0,10));
  if(next.length>old.length)fs.writeFileSync(target,JSON.stringify(next,null,2)+'\n');
  console.log('Added',next.length-old.length,'total',next.length);
 }
}
module.exports={rank,update};
