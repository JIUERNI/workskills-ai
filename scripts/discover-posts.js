'use strict';
// Search metadata is temporary. Publish only editorial labels and canonical links.
const fs=require('node:fs'),path=require('node:path');
const topics=require('./source-topics'),links=require('../docs/notebook');
const target=path.join(__dirname,'../docs/data/posts.json');
const pattern=/步骤|教程|方法|清单|技巧|过程|复盘|心得|经验|经历|实战|入门|零基础|实操|实例|避坑|练习|攻略|\d+步/;
const ads=/加群|私聊|推广|付费|带货|抽奖|代写|代做|网盘|代投|求助|求推荐|招聘广告|破解版|优惠券|返利|接单|急求|代练|培训班|智商税|副业|日赚|变现|带你赚|折扣|测评|好物|种草|加微|团购|招生|加盟/;
const limits={day:24,site:8,topic:3,pair:2};
const day=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
const labelOK=s=>typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9 ,'’–-]{3,54}\|[\u3400-\u9fffa-zA-Z0-9，、 ·]{4,32}$/.test(s)&&!ads.test(s);
function siteOf(url){return links.clean({url,mode:'work',label:'link'})?.site}
function identity(url){
 const site=siteOf(url),p=new URL(url).pathname;
 if(site==='Apple'&&p.includes('/guide/'))return 'apple:'+p.split('/')[4];
 if(site==='Zhihu'&&p.includes('/answer/'))return 'answer:'+p.split('/').pop();
 return url;
}
function rank(rows,seen=[]){
 if(!Array.isArray(rows)||rows.length>500)throw Error('Expected up to 500 search results');
 const best=new Map(),known=new Set(seen.map(x=>identity(x.url)));
 for(const r of rows){
  if(typeof r?.title!=='string'||!r.title.trim()||r.title.length>220||ads.test(r.title))continue;
  const post=links.clean({url:r.url,label:'link',mode:'work'});
  if(!post||known.has(identity(post.url)))continue;
  const official=['Apple','Microsoft'].includes(post.site);
  const hint=typeof r.hint==='string'?r.hint.slice(0,36):'';
  const text=r.title+' '+hint;
  const keys=Object.keys(topics).filter(k=>topics[k].match.test(text));
  const topic=r.topic?keys.find(k=>k===r.topic):keys[0];
  if(/处方|用药|确诊|治疗|减肥药|跟单|荐股|稳赚|保本|诉讼代理|保证胜诉|法律意见/.test(text))continue;
  if(!topic||(!official&&!pattern.test(r.title)))continue;
  if(!official&&!Object.values(topics).some(x=>x.match.test(r.title)))continue;
  const points=1+Number(/\d+|清单|实例|步骤|实战/.test(r.title))+Number(/复盘|心得|经验|经历|教程|攻略/.test(r.title))+Number(official)+Number(topics[topic].match.test(r.title));
  const item={topic,url:post.url,points,site:post.site};
  if((best.get(post.url)?.points||0)<points)best.set(post.url,item);
 }
 return [...best.values()].sort((a,b)=>b.points-a.points||a.url.localeCompare(b.url));
}
function update(rows,old,date){
 const checked=rows.filter(r=>r?.reviewed===true&&r.actionable===true&&labelOK(r.label));
 const approved=rank(checked,old),fresh=[];
 const labels=new Set(old.map(x=>normalize(x.label.split('|')[1]))),urls=new Set(old.map(x=>identity(x.url)));
 const today=old.filter(r=>r.date===date).map(r=>({...r,site:siteOf(r.url)}));
 const counts=Object.fromEntries(Object.keys(topics).map(t=>[t,old.filter(r=>r.topic===t).length]));
 const ordered=approved.sort((a,b)=>counts[a.topic]-counts[b.topic]||b.points-a.points);
 // First give each topic one slot, then fill any remaining room.
 for(let round=1;round<=limits.topic;round++)for(const {topic,url,site} of ordered){
  if(today.length>=limits.day)break;
  if(urls.has(identity(url))||today.filter(r=>r.topic===topic).length>=round||
    today.filter(r=>r.site===site).length>=limits.site||
    today.filter(r=>r.topic===topic&&r.site===site).length>=limits.pair)continue;
  const row=checked.find(r=>links.clean({url:r.url,label:'x',mode:'work'})?.url===url&&rank([r])[0]?.topic===topic);
  const label=row.label,key=normalize(label.split('|')[1]);
  if(labels.has(key))continue;
  labels.add(key);urls.add(identity(url));fresh.push({topic,url,date,label});today.push({topic,site});
 }
 return [...fresh,...old];
}
if(require.main===module){
 const file=process.argv[2];
 const old=JSON.parse(fs.readFileSync(target,'utf8'));
 if(file==='--queue'){
  const today=day();
  const queue=Object.entries(topics).map(([id,x],i)=>{
   const recent=old.filter(r=>r.topic===id&&Date.parse(today)-Date.parse(r.date)<7*86400000);
   return {id,mode:x.mode,week:recent.length,terms:x.terms,rotation:(i+Math.floor(Date.parse(today)/86400000))%Object.keys(topics).length};
  }).sort((a,b)=>a.week-b.week||a.rotation-b.rotation);
  console.log(JSON.stringify(queue,null,1));
 }else{
  if(!file)throw Error('Expected --queue or a local search result JSON file');
  const rows=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  const candidates=rank(rows,old);
  if(process.argv[3]!=='--publish')console.log(JSON.stringify(candidates,null,1));
  else{
   const next=update(rows,old,day());
   if(next.length>old.length){fs.writeFileSync(target+'.tmp',JSON.stringify(next,null,2)+'\n');fs.renameSync(target+'.tmp',target)}
   console.log({checked:rows.length,shortlist:candidates.length,added:next.length-old.length,total:next.length});
  }
 }
}
module.exports={rank,update,limits};