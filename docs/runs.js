'use strict';
// Public metrics are self-reports. Local histories stay separate.
const PairRuns=(()=>{
 const P=typeof module!=='undefined'?require('./pairing'):Pairing;
 const profiles=typeof module!=='undefined'?require('./work-profile'):WorkProfile;
 const native={id:'pack-price',title:'Compare delivered prices|整箱与单件比价',skills:['quote-units'],platform:'WorkSkills',group:0};
 const flows=[native,...P.flows];
 const key=r=>r.flow+'~'+r.skill;
 const safe=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 function clean(r){
  const f=flows.find(f=>f.id===r?.flow);
  if(!f||!f.skills.includes(r.skill)||typeof r.agent!=='string'||(r.agent!==''&&(f===native||!Object.hasOwn(P.agents,r.agent))))return null;
  if(!['worked','stuck'].includes(r.outcome)||!safe(r.seconds,604800)||!r.seconds)return null;
  if(!['CNY','USD'].includes(r.unit)||!(r.cents===null||safe(r.cents,999999999)))return null;
  return {flow:r.flow,skill:r.skill,agent:r.agent,outcome:r.outcome,seconds:r.seconds,unit:r.unit,cents:r.cents,...(profiles.valid(r.role)&&(f===native||Object.hasOwn(profiles.tasks,f.id))?{role:r.role}:{})};
 }
 function draft(r){
  const row=clean(r);if(!row)throw Error('Invalid record');
  const title='[Run] '+row.flow+' + '+row.skill+' · '+row.outcome;
  const body='WS-RUN-1 '+JSON.stringify(row);
  return {title,body,url:'https://github.com/JIUERNI/workskills-ai/issues/new?'+new URLSearchParams({title,body})};
 }
 function eligible(i){
  const u=i?.user;
  return !!u&&u.type==='User'&&Number.isSafeInteger(u.id)&&u.id>0&&typeof u.login==='string'&&!!u.login&&u.login.toLowerCase()!=='jiuerni'&&!i.pull_request&&i.state_reason!=='not_planned';
 }
 function parse(i){
  if(!eligible(i)||!Number.isSafeInteger(i.number)||i.number<1||typeof i.body!=='string'||!i.body.startsWith('WS-RUN-1 '))return null;
  const line=i.body.split(/\r?\n/,1)[0];if(line.length>500)return null;
  try{
   const r=clean(JSON.parse(line.slice(9)));
   if(!r||i.title!==draft(r).title||line.trim()!==draft(r).body)return null;
   return {...r,number:i.number};
  }catch{return null}
 }
 function accounts(issues){
  const users=new Set();
  for(const i of issues){
   if(!eligible(i))continue;
   const m=typeof i.title==='string'&&i.title.match(/^\[Tried\] (anime|stock|food|travel|other|sheet|resume|comic|pack|meeting|retro|handoff|photos|reading|dinner|moving|chores|speaking|gift|chart|slides) · (worked|stuck)$/);
   if(parse(i)||(m&&typeof i.body==='string'&&i.body.includes('WS-TRIAL-1 · '+m[1]+' / '+m[2])))users.add(i.user.id);
  }
  return users.size;
 }
 // Count distinct accounts by their latest voluntary role, and separate feedback days.
 function audience(issues){
  const users=new Map();
  for(const i of issues){
   const r=parse(i);if(!r?.role)continue;
   const user=users.get(i.user.id)||{number:0,days:new Set()};
   if(r.number>user.number){user.role=r.role;user.number=r.number}
   if(typeof i.created_at==='string'&&Number.isFinite(Date.parse(i.created_at)))user.days.add(new Date(i.created_at).toISOString().slice(0,10));
   users.set(i.user.id,user);
  }
  const counts=new Map();
  for(const {role,days} of users.values()){
   const row=counts.get(role)||{role,count:0,repeat:0};
   row.count++;if(days.size>1)row.repeat++;counts.set(role,row);
  }
  return [...counts.values()].sort((a,b)=>b.count-a.count);
 }
 function published(issues){
  const latest=new Map();
  for(const i of issues){
   const r=parse(i);if(!r)continue;
   const id=i.user.id+'~'+key(r);
   if(!latest.has(id)||latest.get(id).number<r.number)latest.set(id,r);
  }
  return Array.from(latest.values());
 }
 function median(list){
  if(!list.length)return null;
  const values=list.slice().sort((a,b)=>a-b),m=Math.floor(values.length/2);
  return (values[m]+values[values.length-1-m])/2;
 }
 function stats(rows){
  const n=rows.length,ok=rows.filter(r=>r.outcome==='worked').length;
  const costs=['CNY','USD'].map(unit=>{
   const paid=rows.filter(r=>r.unit===unit&&r.cents!==null).map(r=>r.cents);
   return {unit,n:paid.length,cents:median(paid)};
  }).filter(c=>c.n);
  return {n,ok,percent:n?Math.round(1000*ok/n)/10:null,seconds:median(rows.map(r=>r.seconds)),costs};
 }
 const storage='ws-pair-runs-v1';
 function history(){
  try{return JSON.parse(localStorage.getItem(storage)||'[]').filter(r=>clean(r)&&Number.isSafeInteger(r.at)).slice(0,500)}
  catch{return []}
 }
 function save(rows){localStorage.setItem(storage,JSON.stringify(rows.slice(0,500)))}
 async function issues(){
  const all=[];
  for(let page=1;page<=10;page++){
   const res=await fetch('https://api.github.com/repos/JIUERNI/workskills-ai/issues?state=all&per_page=100&page='+page,{credentials:'omit',signal:AbortSignal.timeout(8500)});
   if(!res.ok)throw Error('API');
   const items=await res.json();
   if(!Array.isArray(items))throw Error('Invalid response');
   all.push(...items);if(items.length<100)return all;
  }
  throw Error('Incomplete');
 }
 return {native,flows,key,clean,draft,eligible,parse,accounts,audience,published,stats,history,save,issues};
})();
if(typeof module!=='undefined')module.exports=PairRuns;
