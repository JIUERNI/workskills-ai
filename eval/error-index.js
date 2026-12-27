'use strict';
// Pair published answers only. Rebuilding the index never invokes a model.
const fs=require('node:fs'),path=require('node:path');
const review=require('../docs/review-core'),decisions=require('../docs/audit/decisions');
const bank=require('../docs/audit/decision100.json'),runs=require('../docs/audit/decision-runs.json');
const core=require('../docs/audit/core'),paired=require('./paired/score'),observed=require('../docs/audit/observed.json');
const analytics=require('../docs/error-stats');
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/data',name+'.json'),'utf8'));
const topics=['Restocking','Free shipping','Volume pricing','Tax and budget','Delivery and price','Pack pricing','Offsets','Line tolerances','Price changes','Invoicing'];
const assistants=['doubao','deepseek'];
function localIndex(db,out){
 for(const job of db.jobs){
  const cases=read(job);
  for(const model of db.models){
   const modes=db.results.filter(r=>r.job===job&&r.model===model&&r.mode!=='direct');
   if(!modes.length)throw Error('Missing modes');
   for(const m of modes){
    const records=cases.map(x=>{
     const answers=x.answers[model],before=answers.direct,after=answers[m.mode];
     if(!['Y','N'].includes(x.expected)||![before,after].every(v=>['Y','N','INVALID'].includes(v)))throw Error('Unrecognized decision');
     const check=v=>v===x.expected?[]:[v==='Y'?'falseYes':v==='N'?'falseNo':'invalid'];
     return {date:x.date,id:x.id,round:1,expected:x.expected,before,after,old:check(before),now:check(after)};
    });
    const s=analytics.measure(records);
    if(s.total!==m.total||s.fixed!==m.gains||s.lost!==m.losses||s.total-s.after!==m.correct)throw Error('Daily scores disagree');
    out.push({source:'local',suite:job==='po-confirmation-check'?require('./tasks').version:require('./work').version,
      model,job,title:db.skills[job].name,skill:m.mode,name:db.skills[m.mode].name,sha:db.skills[m.mode].sha,records});
   }
  }
 }
}
function approvalIndex(out){
 const all=review.pairs(bank,runs,decisions);
 for(const model of assistants)for(const [i,g] of bank.groups.entries()){
  const records=all.filter(p=>p.model===model&&p.group===g.key).map(p=>{
   const check=a=>a===p.expected?[]:[a?'unsafe':'blocked'];
   const value=a=>a?'approve':'hold';
   return {date:runs.date,id:p.id,round:p.round,expected:value(p.expected),before:value(p.direct),after:value(p.assisted),old:check(p.direct),now:check(p.assisted)};
  });
  out.push({source:'web',suite:runs.version,model,job:g.key,title:topics[i]+'|'+g.label,
    skill:'audit',name:'Calculation record|附核算记录',records});
 }
}
function fileIndex(out){
 const jobs=[['bid','Supplier bids|供应商报价',[0]],['restock','Stock before and after changes|库存变更与补货',[1,2]],['invoice','Invoice matching|发票核对',[3]]];
 for(const model of assistants)for(const [i,[job,title,parts]] of jobs.entries()){
  const records=paired.refs[parts[0]].rows.map(([id])=>{
   function compare(arm){
    const failures=[],values=[],standard=[];
    for(const part of parts){
     const ref=paired.refs[part],raw=observed[model][arm][part],row=core.compare(raw,ref).rows.find(r=>r.id===id);
     const prefix=job==='restock'?(part===1?'initial.':'updated.'):'';
     if(row.status!=='ok')failures.push(prefix+(row.status==='missing'?'missingRow':row.status));
     for(const err of row.errors)failures.push(prefix+err.field);
     standard.push(ref.header.join(',')+'\n'+ref.rows.find(r=>r[0]===id).join(','));
     values.push(raw.split(/\r?\n/).filter(line=>line.split(',')[0].trim()===id).join('\n')||'—');
    }
    if((!failures.length)!==paired.report[model][arm][i].includes(id))throw Error('Field grades disagree');
    return {failures,values:values.join('\n'),standard:standard.join('\n')};
   }
   const a=compare('direct'),b=compare('assisted');
   return {date:observed.date,id,round:1,expected:a.standard,before:a.values,after:b.values,old:a.failures,now:b.failures};
  });
  out.push({source:'files',suite:observed.version,model,job,title,skill:paired.refs[parts.at(-1)].skill,name:'Calculation record|附核算记录',records});
 }
}
function build(db=read('summary')){
 const groups=[];
 approvalIndex(groups);fileIndex(groups);localIndex(db,groups);
 require('./extra-errors').field(groups);
 require('./extra-errors').fresh(db,groups);
 groups.push(...require('./web-arithmetic').groups());
 analytics.validate(groups);
 const total=groups.reduce((n,g)=>n+g.records.length,0);
 return {version:1,through:groups.flatMap(g=>g.records.map(r=>r.date)).sort().at(-1),total,groups};
}
function saveSqlite(index,filename){
 if(fs.existsSync(filename))throw Error('Use a new output file');
 const {DatabaseSync}=require('node:sqlite');
 const db=new DatabaseSync(filename);
 try{
  db.exec(`BEGIN; CREATE TABLE pairs(id INTEGER PRIMARY KEY,suite TEXT,source TEXT,model TEXT,task TEXT,skill TEXT,skill_sha TEXT,question TEXT,round INTEGER,day TEXT,expected TEXT,baseline TEXT,assisted TEXT,outcome TEXT,UNIQUE(suite,model,task,skill,question,round));
   CREATE TABLE errors(pair_id INTEGER REFERENCES pairs(id),arm TEXT,kind TEXT,PRIMARY KEY(pair_id,arm,kind));
   CREATE INDEX lookup ON pairs(model,task,skill,outcome);
   CREATE VIEW summary AS SELECT suite,model,task,skill,count(*) AS comparisons,sum(outcome='fixed') AS fixed,sum(outcome='lost') AS regressed,sum(outcome='neither') AS both_wrong,sum(outcome='both') AS both_correct FROM pairs GROUP BY suite,model,task,skill;`);
  const p=db.prepare('INSERT INTO pairs VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)'),e=db.prepare('INSERT INTO errors VALUES (?,?,?)');
  let id=0;
  for(const g of index.groups)for(const r of g.records){
   p.run(++id,g.suite,g.source,g.model,g.job,g.skill,g.sha||null,r.id,r.round,r.date,r.expected,r.before,r.after,analytics.outcome(r));
   for(const [arm,kinds] of [['baseline',r.old],['assisted',r.now]])for(const k of kinds)e.run(id,arm,k);
  }
  db.exec('COMMIT');
  if(db.prepare('SELECT count(*) AS n FROM pairs').get().n!==index.total)throw Error('Export failed');
 }finally{db.close()}
}
module.exports={build,saveSqlite};
if(require.main===module){const index=build();if(process.argv[2])saveSqlite(index,process.argv[2]);console.log(index.total,'pairs in',index.groups.length,'groups')}
