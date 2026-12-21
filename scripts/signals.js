'use strict';
const fs=require('node:fs'),path=require('node:path');
const {promisify}=require('node:util');
const exec=promisify(require('node:child_process').execFile);
const dest=path.resolve(__dirname,'../docs/signals.json');
async function gh(...args){
 const {stdout}=await exec('gh',['api',...args],{encoding:'utf8',maxBuffer:10*1024*1024,timeout:35000,windowsHide:true});
 return JSON.parse(stdout);
}
async function pool(items,fn){
 let p=0;await Promise.all(Array.from({length:4},async()=>{
  while(p<items.length){
   const i=p++;try{await fn(items[i])}catch(e){console.warn('No observation for',items[i].id||items[i],e.code)}
  }
 }));
}
async function signals(items){
 if(items.some(x=>!/^[-.\w]+\/[-.\w]+$/.test(x.repo)||!/^[-.\w/]*SKILL\.md$/.test(x.path)))throw Error('Invalid source');
 const prior=fs.existsSync(dest)?JSON.parse(fs.readFileSync(dest,'utf8')):{};
 const date=new Date().toISOString().slice(0,10);
 const since=new Date(Date.parse(date)-6*86400000).toISOString().slice(0,10);
 // Individual packages are linked to their release rather than the latest site snapshot.
 const packages=await gh('repos/JIUERNI/workskills-ai/releases/tags/v0.4.0');
 const extra=require('../docs/data/atlas.json').refs.map(x=>x.repo);
 const names=[...new Set([...items.map(x=>x.repo),...extra])].sort(),repos={},skills={};
 if(names.some(n=>!/^[-.\w]+\/[-.\w]+$/.test(n)))throw Error('Invalid repository');
 for(let i=0;i<names.length;i+=8){
  const group=names.slice(i,i+8);
  const query='query { '+group.map((n,j)=>'s'+j+':search(type:ISSUE,first:1,query:'+JSON.stringify('repo:'+n+' created:'+since+'..'+date)+'){issueCount} r'+j+':repository(owner:'+JSON.stringify(n.split('/')[0])+',name:'+JSON.stringify(n.split('/')[1])+'){stargazerCount latestRelease{tagName releaseAssets(first:100){totalCount nodes{name downloadCount}}}}').join(' ')+' }';
  const {data,errors}=await gh('graphql','-f','query='+query);
  if(errors||!data)throw Error('GitHub metadata unavailable');
  for(const [j,n] of group.entries()){
   const r=data['r'+j],rel=r.latestRelease,a=rel?.releaseAssets;
   const complete=a&&a.totalCount===a.nodes.length&&a.nodes.length>0;
   repos[n]={stars:r.stargazerCount,activity:data['s'+j].issueCount,release:rel?.tagName||null,releaseDownloads:complete?a.nodes.reduce((s,x)=>s+x.downloadCount,0):null};
   for(const item of items.filter(x=>x.repo===n)){
    const old=prior.skills?.[item.id];
    const match=n==='JIUERNI/workskills-ai'?packages.assets.find(x=>x.name===item.id+'.zip'):a?.nodes.find(x=>x.name===item.id+'.zip');
    skills[item.id]={source:n+'/'+item.path,downloads:match?.download_count??match?.downloadCount??null,updated:old?.source===n+'/'+item.path?old.updated:null,checked:old?.checked||null};
   }
  }
 }
 await pool(items.filter(x=>!skills[x.id].updated||skills[x.id].checked!==date),async item=>{
  const row=skills[item.id];
  const commits=await gh('repos/'+item.repo+'/commits?path='+encodeURIComponent(item.path)+'&per_page=1');
  if(commits[0]){row.updated=commits[0].commit.committer.date.slice(0,10);row.checked=date}
 });
 const fresh=Object.values(skills).filter(x=>x.checked===date).length;
 if(fresh<items.length*.85)throw Error('Too many missing GitHub file dates');
 const snapshot={date,since,repos,skills};
 fs.writeFileSync(dest+'.tmp',JSON.stringify(snapshot,null,2)+'\n');fs.renameSync(dest+'.tmp',dest);
 console.log({repos:names.length,files:fresh,packageCounts:Object.values(skills).filter(x=>x.downloads!==null).length,releaseCounts:Object.values(repos).filter(x=>x.releaseDownloads!==null).length});
}
if(require.main===module)signals([...require('../docs/catalog'),...require('../docs/discovery.json').skills]).catch(e=>{console.error(e.message.slice(0,220));process.exitCode=1});
module.exports=signals;
