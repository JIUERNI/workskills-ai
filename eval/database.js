'use strict';
const fs=require('node:fs'),path=require('node:path');
const {batches,check}=require('./collect');
const po=require('./tasks'),{validate}=require('./compare'),{runs}=require('../docs/bench/models-v1.json');
const catalog=require('../docs/catalog');
const models=require('./models.json');
const short=s=>s.replace('-Instruct','').replace(/-(\d)/,' $1');
const dir=path.resolve(__dirname,'../docs/data');
const jobs=['po-confirmation-check','quote-math','stock-gap','reply-deadline','click-target'];
function records(){
 const prompts=po.tasks();
 const parts=[{version:po.version,date:runs[0].completedAt.slice(0,10),rows:prompts.map(r=>({...r,job:jobs[0],mode:r.mode==='direct'?'direct':jobs[0]})),runs:runs.map(r=>{
  validate(r);return {model:r.model,sha:r.sha256,completed:r.completedAt,answers:r.rows.map(a=>[a.answer,a.ms,a.tokens])};
 })}];
 for(const b of batches())parts.push({...b,rows:check(b)});
 const out=[],ids=new Set();
 for(const part of parts)for(const run of part.runs){
  if(!models.some(m=>m.name===run.model&&m.sha===run.sha))throw Error('Unknown model');
  part.rows.forEach(({job,id,mode,expected,claim,prompt},i)=>{
   const key=[job,id,mode,run.model].join('/');
   if(ids.has(key))throw Error('Duplicate '+key);
   ids.add(key);
   const [answer,ms,tokens]=run.answers[i];
   out.push({suite:part.version,date:part.date,completed:run.completed,job,id,mode,model:run.model,claim,prompt,expected,answer,ms,tokens});
  });
 }
 return out;
}
function summarize(rows){
 const groups=Map.groupBy(rows,x=>x.job+'/'+x.model);
 const results=[];
 for(const group of groups.values()){
  const {job,model}=group[0];
  const base=new Map(group.filter(x=>x.mode==='direct').map(x=>[x.id,x]));
  const modes=['direct',...(job===jobs[0]?[]:['row-brief']),job];
  for(const mode of modes){
   const cases=group.filter(x=>x.mode===mode);
   if(cases.length!==base.size||cases.some(x=>base.get(x.id)?.expected!==x.expected))throw Error('Incomplete pairing');
   const stats=po.summarize(cases);
   const gains=cases.filter(x=>x.answer===x.expected&&base.get(x.id).answer!==x.expected).length;
   const losses=cases.filter(x=>x.answer!==x.expected&&base.get(x.id).answer===x.expected).length;
   const recommended=mode!=='direct'&&stats.total>=16&&stats.correct/stats.total>=.75&&gains-losses>=2&&stats.invalid===0;
   results.push({job,model,mode,...stats,gains,losses,recommended});
  }
 }
 return results;
}
function build(){
 const rows=records(),results=summarize(rows);
 const skills=Object.fromEntries(catalog.filter(x=>jobs.includes(x.id)||x.id==='row-brief').map(x=>[x.id,{name:x.title,sha:x.sha,repo:x.repo}]));
 const info={jobs,skills,models:models.map(m=>m.name),count:rows.length,through:rows.map(x=>x.date).sort().at(-1),results};
 fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(info,null,2)+'\n');
 for(const [job,bucket] of Map.groupBy(rows,x=>x.job)){
  const questions=[];
  for(const [id,group] of Map.groupBy(bucket,x=>x.id)){
   const {claim,expected,date}=group[0];
   const prompts={},answers={};
   for(const x of group){prompts[x.mode]=x.prompt;(answers[x.model]??={})[x.mode]=x.answer}
   questions.push({id,date,claim,expected,prompts,answers});
  }
  fs.writeFileSync(path.join(dir,job+'.json'),JSON.stringify(questions.reverse())+'\n');
 }
 return info;
}
function exportDB(filename){
 const rows=records(),{DatabaseSync}=require('node:sqlite');
 if(fs.existsSync(filename))throw Error('Choose a new file');
 const db=new DatabaseSync(filename);
 try{
  db.exec(`BEGIN;
   CREATE TABLE models(model TEXT PRIMARY KEY,sha256 TEXT,repository TEXT,revision TEXT,runner TEXT,hardware TEXT,temperature INTEGER,seed INTEGER);
   CREATE TABLE skills(skill TEXT PRIMARY KEY,repository TEXT,revision TEXT,guide TEXT);
   CREATE TABLE trials(suite TEXT,day TEXT,completed TEXT,job TEXT,question TEXT,mode TEXT,model TEXT REFERENCES models(model),claim TEXT,prompt TEXT,expected TEXT,answer TEXT,ms REAL,input_tokens INTEGER,PRIMARY KEY(job,question,mode,model));
   CREATE VIEW outcomes AS SELECT t.*, t.answer=t.expected AS correct,b.answer AS raw_answer, (t.answer=t.expected)-(b.answer=b.expected) AS gain FROM trials t JOIN trials b ON t.job=b.job AND t.question=b.question AND t.model=b.model AND b.mode='direct';
   CREATE VIEW comparison AS SELECT job,mode,model,count(*) AS total,sum(correct) AS passed,sum(gain>0) AS improved,sum(gain<0) AS regressed,sum(answer='Y') AS yes_count FROM outcomes GROUP BY job,mode,model;`);
  const model=db.prepare('INSERT INTO models VALUES(?,?,?,?,?,?,?,?)');
  for(const m of models)model.run(m.name,m.sha,m.repo,m.rev,'llama.cpp b13566','RTX 3050 Laptop 4 GB',0,42);
  const skill=db.prepare('INSERT INTO skills VALUES(?,?,?,?)');
  for(const s of catalog.filter(x=>jobs.includes(x.id)||x.id==='row-brief'))skill.run(s.id,s.repo,s.sha,s.path);
  const stmt=db.prepare('INSERT INTO trials VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
  for(const x of rows)stmt.run(x.suite,x.date,x.completed,x.job,x.id,x.mode,x.model,x.claim,x.prompt,x.expected,x.answer,x.ms,x.tokens);
  require('./effects').writeSQL(db,rows);
  db.exec('COMMIT');
  console.log(db.prepare('SELECT count(*) AS decisions FROM outcomes').get());
 }finally{db.close()}
}
module.exports={build,records,summarize,exportDB,short};
if(require.main===module){if(process.argv[2])exportDB(process.argv[2]);else console.log(build().count)}
