'use strict';
const stats=require('../docs/error-stats'),engine=require('../docs/warning-engine');
function summarize(groups){
 const rows=groups.map(g=>{
  const {source,suite,model,job,skill,title,name,sha}=g;
  const data=stats.measure(g.records);
  const yes=g.records.filter(r=>r.expected==='Y').length;
  const invalid=g.records.filter(r=>r.after==='INVALID'||r.before==='INVALID').length;
  return {source,suite,model,job,skill,title,name,sha:sha||null,...data,yes,invalid,
   issues:stats.counts(g.records).sort((a,b)=>b.before-a.before||b.after-a.after).slice(0,2)};
 });
 for(const model of ['doubao','deepseek']){
  const subset=groups.filter(x=>x.model===model&&x.source==='web');
  if(subset.length!==10)throw Error('Incomplete approval data');
  const records=subset.flatMap(g=>g.records);
  rows.push({model,source:'web',job:'approval',skill:'audit',suite:subset[0].suite,
   title:'Purchase approval|采购审批',name:'Calculation records|核算记录',...stats.measure(records),issues:stats.counts(records)});
 }
 for(const row of rows.filter(x=>x.source==='retest')){
  const training=groups.find(g=>g.source==='local'&&g.job===row.job&&g.model===row.model&&g.skill===row.job);
  const check=groups.find(g=>g.source==='retest'&&g.job===row.job&&g.model===row.model);
  if(!training||training.records.some(a=>check.records.some(b=>a.id===b.id)))throw Error('Missing or overlapping comparison');
 }
 const jobs=new Set(engine.topics.map(a=>a[0]).concat(['field-orders']));
 return rows.filter(r=>jobs.has(r.job)&&r.skill!=='row-brief');
}
module.exports=summarize;
