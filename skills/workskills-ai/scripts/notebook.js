'use strict';
// Personal bookmarks are data only. No requests to the bookmarked sites.
const Notebook=(()=>{
 function clean(row){
  if(!['work','life'].includes(row?.mode)||typeof row.url!=='string'||typeof row.label!=='string')return null;
  let u;try{u=new URL(row.url)}catch{return null}
  if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  const tieba=u.hostname==='tieba.baidu.com'&&/^\/p\/\d+\/?$/.test(u.pathname);
  const zhihu=(['zhihu.com','www.zhihu.com'].includes(u.hostname)&&/^\/(question\/\d+(\/answer\/\d+)?|answer\/\d+)\/?$/.test(u.pathname))||
   u.hostname==='zhuanlan.zhihu.com'&&/^\/p\/\d+\/?$/.test(u.pathname);
  const microsoft=u.hostname==='support.microsoft.com'&&/^\/(?:zh-cn|en-us)\/(?:excel|teams|powerpoint|word|office|onenote|todo|to-do|outlook)\/[a-z0-9/-]+$/i.test(u.pathname);
  const apple=u.hostname==='support.apple.com'&&/^\/(?:zh-cn|en-us)\/(?:\d+|guide\/[a-z0-9./-]+)\/?$/i.test(u.pathname);
  if(!tieba&&!zhihu&&!apple&&!microsoft)return null;
  if(u.hostname==='zhihu.com')u.hostname='www.zhihu.com';
  const label=row.label.replace(/[\s\u0000-\u001f\u202a-\u202e\u2066-\u2069]+/g,' ').trim();
  if(!label||label.length>100)return null;
  return {mode:row.mode,url:u.origin+u.pathname.replace(/\/$/,''),label,site:tieba?'Tieba':zhihu?'Zhihu':apple?'Apple':'Microsoft'};
 }
 function validate(list){
  if(!Array.isArray(list)||list.length>1000)throw Error('Expected up to 1000 saved links');
  const seen=new Map();
  for(const row of list){const item=clean(row);if(!item)throw Error('Invalid bookmark');seen.set(item.mode+item.url,item)}
  return [...seen.values()];
 }
 function match(rows,q,mode){
  const terms=q.normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(x=>(!mode||x.mode===mode)&&terms.every(w=>(x.label+' '+x.site+' '+(x.site==='Tieba'?'贴吧':x.site==='Zhihu'?'知乎':x.site==='Apple'?'苹果':'微软')).normalize('NFKC').toLowerCase().includes(w)));
 }
 return {validate,clean,match};
})();
if(typeof module!=='undefined')module.exports=Notebook;
