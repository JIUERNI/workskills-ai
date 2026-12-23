'use strict';
const watch=require('../docs/data/community-watch.json');
const day=86400000;
const ext=require('../docs/extensions');
function rankings(data){
 const unique=new Map();
 for(const p of data.posts){
  if(!data.repos[p.repo.toLowerCase()])continue;
  if(!unique.has(p.url))unique.set(p.url,{...p,repos:[]});
  unique.get(p.url).repos.push(p.repo);
 }
 const posts=[...unique.values()];
 const videos=posts.filter(p=>p.kind==='demo'||p.kind==='recommendation')
  .sort((a,b)=>b.date.localeCompare(a.date)||(b.views||0)-(a.views||0));
 const talks=posts.filter(p=>Date.parse(data.date)-Date.parse(p.date)<=30*day&&p.kind!=='author'&&p.kind!=='demo')
  .filter(p=>p.replies>0||p.votes>0||new Set(posts.filter(x=>x.repo.toLowerCase()===p.repo.toLowerCase()&&Date.parse(data.date)-Date.parse(x.date)<=30*day).map(x=>x.url)).size>1)
  .sort((a,b)=>(b.replies||0)-(a.replies||0)||(b.votes||0)-(a.votes||0)||b.date.localeCompare(a.date));
 const group=n=>Object.values(data.repos).filter(x=>x.gain>0&&x.days===n).sort((a,b)=>b.gain-a.gain);
 const growth=group(7).length>=3?group(7):group(1);
 return {videos,talks,growth};
}
function render({L,T,esc}){
 const {videos,talks,growth}=rankings(watch);
 const link=(url,title)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`;
 const row=(title,source,value,skill)=>`<li><div><b>${skill?'<a href="#'+skill.id+'">'+esc(title)+'</a>':esc(title)}</b><small>${source}</small></div><strong>${esc(value)}</strong></li>`;
 const post=p=>{
  const matches=ext.list.filter(x=>x.social&&!x.review&&p.repos.some(r=>x.url.toLowerCase().startsWith('https://github.com/'+r.toLowerCase()+'/')));
  const exact=matches.find(x=>x.social.url===p.url);
  const skill=p.repos.length===1?exact:null;
  const labels=p.repos.map(r=>r.endsWith('/skills')?r:r.split('/')[1]);
  const title=skill?L(skill.headline):labels.length>1?labels.length+L(' featured projects| 个相关项目'):labels[0];
  const detail=p.repos.length>1?'<small>'+labels.map(x=>esc(x)).join(' · ')+'</small>':'';
  const metric=p.views!=null?p.views.toLocaleString('en-US')+T(' views| 播放'):p.replies!=null?p.replies+T(' replies| 回复'):p.votes!=null?p.votes+T(' votes| 票'):T('View post|看原帖');
  return row(title,link(p.url,L(p.platform)+' · '+p.date)+detail,metric,skill);
 };
 const repo=x=>row(x.repo,link('https://github.com/'+x.repo,T('View project|查看项目')),'+'+x.gain.toLocaleString('en-US')+' ★',ext.list.find(s=>s.social&&s.url.toLowerCase().startsWith('https://github.com/'+x.repo.toLowerCase()+'/')));
 const sets=[
  ['Creator picks|博主推荐',videos.map(post),'Newest first. Views apply to the whole video.|新帖在前，播放量按整条视频计算。'],
  ['Discussion|社区讨论',talks.map(post),'Past 30 days. Replies first, then votes. Counts are for the entire thread.|近 30 天，先看回复，再看投票。数字属于整篇帖子。'],
  ['GitHub growth|GitHub 增长',growth.map(repo),growth.length?
   'Net star change between snapshots '+growth[0].days+' day(s) apart. Only tracked repositories.|相隔 '+growth[0].days+' 天的两次快照之间净增的 Star，仅统计已收录仓库。':'Collecting comparable snapshots.|正在积累可比较的快照。']
 ];
 const buttons=sets.map(([name],i)=>`<button type="button" aria-controls="watch${i}" aria-pressed="${!i}">${T(name)}</button>`).join('');
 const groups=sets.map(([,rows,tip],i)=>`<div id="watch${i}" ${i?'hidden':''}><ol>${rows.slice(0,5).join('')}</ol>
 ${!rows.length?'<small>'+T('No comparable data yet.|暂时没有足够的数据。')+'</small>':''}
 <small>${T(tip)}</small></div>`).join('');
 return `<section id="community" class="trendPanel"><div class="trendTitle"><b>${T('What’s trending|大家在看什么')}</b><a href="../../data/community-watch.json">${watch.date} UTC ↗</a></div>
 <div class="trendTabs">${buttons}</div>${groups}</section>`;
}
module.exports={render,rankings,watch};
