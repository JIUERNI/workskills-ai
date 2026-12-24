'use strict';
const path=require('node:path'),fs=require('node:fs');
const score=require('../docs/field/score'),check=require('./warning-check');
const read=file=>JSON.parse(fs.readFileSync(path.join(__dirname,'../docs',file+'.json'),'utf8'));
const error=(value,key)=>value===key?[]:[value==='INVALID'?'invalid':value==='Y'?'falseYes':'falseNo'];
const sectors=['procurement','orders','warehouse','logistics','manufacturing','finance','ecommerce','support','marketing','project'];
function field(out){
 const pack=read('field/cases');
 for(const source of ['llama','ort','doubao-pilot','deepseek-pilot']){
  const pilot=source.endsWith('-pilot');
  for(const run of score.read(read('field/'+source),pack,pilot)){
   const model=pilot?source.split('-')[0]:run.model+(source==='ort'?' (ONNX INT8)':'');
   const groups=new Map();
   for(const [i,c] of pack.cases.entries()){
    const job='field-'+sectors[Math.floor(i/10)],title=c.topic.en+' · rules|'+c.topic.zh+' · 规则判断';
    const questions=pack.rows.filter(r=>r.caseId===c.id);
    for(const a of questions.filter(q=>q.mode==='direct')){
     const b=questions.find(q=>q.mode==='checklist'&&q.question===a.question&&q.expected===a.expected);
     if(!b)throw Error('Checklist pairing');
     const left=run.byId.get(a.id),right=run.byId.get(b.id);
     if(pilot&&!left&&!right)continue;
     if(!left||!right)throw Error('Unpaired field answer');
     if(!groups.has(job))groups.set(job,{source:'field',suite:pack.version,job,title,model,skill:'checklist',name:'Review checklist|复核提示词',records:[]});
     groups.get(job).records.push({date:run.completed.slice(0,10),id:c.id+'-'+a.id.slice(0,12),qid:a.id,round:1,expected:a.expected,before:left.answer,after:right.answer,
      old:error(left.answer,a.expected),now:error(right.answer,a.expected)});
    }
   }
   if([...groups.values()].reduce((n,g)=>n+g.records.length*2,0)!==run.byId.size)throw Error('Unexpected field coverage');
   out.push(...groups.values());
  }
 }
}
function fresh(db,out){
 const tasks=check.tasks(),report=check.verify(read('data/risk-check'),tasks);
 for(const run of report.runs){
  const pairs=new Map();
  tasks.forEach((x,i)=>{
   if(!pairs.has(x.id))pairs.set(x.id,{job:x.job,expected:x.expected});
   const row=pairs.get(x.id),arm=x.mode==='direct'?'before':'after';
   if(row.expected!==x.expected||row.job!==x.job||row[arm])throw Error('Bad retest pairing');
   row[arm]=run.answers[i][0];
   if(arm==='before')row.prompt=x.prompt;
   else row.withTool=x.prompt;
  });
  for(const job of Object.keys(require('./work').fields)){
   const records=[];
   for(const [id,row] of pairs){
    if(job!==row.job)continue;
    const {expected,before,after,prompt,withTool}=row;
    if(!before||!after)throw Error('Missing retest result');
    records.push({id,round:1,date:run.completed.slice(0,10),expected,before,after,old:error(before,expected),now:error(after,expected),prompt,withTool});
   }
   const ref=db.skills[job],[en,zh]=ref.name.split('|');
   out.push({source:'retest',suite:report.version,job,title:ref.name,model:run.model,skill:'retest-'+job,name:en+' · new sample|'+zh+' · 新题',sha:ref.sha,records});
  }
 }
}
module.exports={field,fresh};
