'use strict';
const rank=require('./match'),planner=require('./route'),atlas=require('./atlas'),trends=require('./trends');
const data=require('../references/snapshot.json');
const {candidates}=require('./postings'),index=require('../references/terms.json'),notebook=require('./notebook');
const catalog=require('../references/catalog.json').map(([id,title,terms,group,repo,src,desc,input,needs,prompt,kind],number)=>({number,
 id,title,terms,group,repo,src,desc,input,needs,prompt,kind,auto:kind==='indexed',atlas:['indexed','recipe'].includes(kind),food:kind==='recipe',manual:kind==='method'
}));
const root='https://jiuerni.github.io/workskills-ai/';
function run(args){
 const [cmd,...parts]=args;
 const options={};
 for(let i=0;i<parts.length;){
  if(!parts[i].startsWith('--')){i++;continue}
  const [opt,value]=parts.splice(i,2);
  if(!['--lang','--mb','--prefer','--mode','--links','--agent','--platform','--cost'].includes(opt)||!value)throw Error('Expected --lang zh|en, --mb 0..1200, --prefer speed|accuracy');
  options[opt]=value;
 }
 const q=parts.join(' ').trim(),lang=options['--lang']||(/[\u3400-\u9fff]/.test(q)?'zh':'en'),mb=Number(options['--mb']??1200),prefer=options['--prefer']||'accuracy';
 if(!['zh','en'].includes(lang)||!Number.isInteger(mb)||mb<0||mb>1200||!['speed','accuracy'].includes(prefer))throw Error('Invalid language, size or preference');
 const mode=options['--mode'];
 if(mode&&!['work','life'].includes(mode))throw Error('Expected --mode work or life');
 const items=mode?catalog.filter(x=>atlas.space(x)===mode):catalog;
 const t=s=>s?.split('|')[+(lang==='zh')]||s?.split('|')[0],site=root+lang+'/';
 function details(x){
  const method=data.methods.find(m=>m.id===x.id);
  const topic=atlas.topics[x.group];
  const guide=x.manual?site+'methods/'+x.id+'/':x.atlas?root+'?lang='+lang+'&skill='+x.id:site+'skills/'+x.id+'/';
  const pair=planner.options(data,x.id,mb,prefer)[0];
  const output={id:x.id,name:t(x.title),kind:x.kind,description:t(x.desc),input:t(x.input||topic[2]),needs:t(x.needs)||t('Check requirements at source|请核实源文件中的依赖与权限'),prompt:t(x.prompt||topic[3]),guide,source:x.src,steps:method?.steps.map(t)};
  if(x.src&&!x.repo.startsWith('JIUERNI/')){
   const [,sha,file]=x.src.match(/\/blob\/([a-f0-9]{40})\/(.+)/)||[];
   if(sha){
    const rights=require('./source-rights')({...x,sha,path:decodeURIComponent(file)});
    output.rights={note:t(rights.label),url:rights.url};
   }
  }
  const refs=require('../references/posts.json').filter(post=>post.topic===topic[0]);
  if(refs.length)output.references=refs.map(post=>({label:t(post.label),url:post.url}));
  if(x.manual)output.skill=root+'portable/'+x.id+'/SKILL.md';
  if(data.results.some(r=>r.job===x.id)){
   output.check=site+'workbench/?job='+x.id;
   output.model=pair?{name:pair.model,MB:Math.ceil(pair.ref.size/1e6),raw:pair.raw,assisted:pair.correct,total:pair.total,recommended:pair.recommended,synthetic:true,through:data.through}:null;
  }
  return output;
 }
 const result={snapshot:data.date};
 if(mode!=='life'&&(cmd==='extensions'||cmd==='search'&&q)){
  const ext=require('./extensions'),agent=options['--agent'];
  if(agent&&!Object.hasOwn(ext.platforms,agent))throw Error('Unknown agent');
  const hits=ext.search(q).filter(x=>!agent||x.agents.includes(agent));
  if(hits.length||cmd==='extensions')result.extensions=hits.map(x=>({id:x.id,name:x.name,type:x.type,agents:x.agents,task:t(x.headline),needs:t(x.needs),sourceState:x.audit.state,checked:x.audit.checked||null,version:x.audit.version||null,license:x.audit.license,licenseScope:x.audit.scope||null,licenseUrl:x.audit.licenseUrl||x.licenseUrl||null,access:t(x.audit.access||x.billing),actualCost:null,...(x.social?{social:{...x.social,checked:x.social.checked||ext.social.checked}}:{}),guide:site+'extensions/#'+x.id,source:x.url}));
 }
 if(cmd==='extensions')return result;
 if(mode!=='life'&&(cmd==='codex'||(cmd==='search'&&q))){
  const picks=require('./codex-picks');
  const options=q?picks.search(q):picks.list;
  if(options.length||cmd==='codex')result.codex=options.map(x=>({id:x.id,name:x.name,type:x.type,task:t(x.headline),needs:t(x.needs),example:t(x.example),guide:site+'codex/#'+x.id,source:x.url,license:x.license,licenseUrl:x.licenseUrl,sourceOnly:x.sourceOnly}));
 }
 if(cmd==='codex')return result;
 const intent=rank.directAction(q);
 if(mode!=='life'&&intent&&['search','plan'].includes(cmd))result.tool={url:site+intent.path,reason:t(intent.label)};
 if(['workflows','search','plan'].includes(cmd)){
  const pair=require('./pairing'),agent=options['--agent'],platform=options['--platform'],cost=options['--cost'];
  if(agent&&!Object.hasOwn(pair.agents,agent))throw Error('Expected --agent '+Object.keys(pair.agents).join('|'));
  if(platform&&!pair.flows.some(f=>f.platform===platform))throw Error('Expected --platform n8n|Dify|Orange|Make|ComfyUI');
  if(cost&&!Object.hasOwn(pair.costs,cost))throw Error('Expected --cost local|demo|account|model');
  const scores=q?Object.fromEntries(rank(items,q).map(h=>[h.item.id,h.score])):{};
  const rows=pair.rank(items,q,{mode,agents:[agent],only:!!agent,platform,cost,scores});
  if(cmd==='workflows'||(q&&rows.length))result.workflows=rows.slice(0,cmd==='workflows'?rows.length:2).map(row=>{
   const {flow:f,skill}=row,guide=details(skill).guide;
   const steps=data.methods.find(m=>m.id===skill.id)?.steps;
   return {id:f.id,title:t(f.title),platform:f.platform,requirements:t(pair.costs[f.cost]),notes:t(f.notes),
    agent:agent&&t(pair.agents[agent][0]),skillId:skill.id,guide,input:t(f.input),output:t(f.output),check:t(f.check),
    source:f.url,file:f.file,url:root+'?lang='+lang+'&mode='+atlas.space(f)+'&kind=flows&workflow='+f.id+'#browse',
    prompt:q?pair.prompt({...row,skill:{...skill,steps}},q,lang==='zh'):undefined};
  });
  if(cmd==='workflows')return result;
 }
 if(options['--links']){
  const fs=require('node:fs'),path=options['--links'];
  const stat=fs.statSync(path);
  if(!stat.isFile()||!path.endsWith('.json')||stat.size>2000000)throw Error('Expected a local JSON bookmark export under 2 MB');
  const links=notebook.validate(JSON.parse(fs.readFileSync(path,'utf8')));
  result.bookmarks=notebook.match(links,q,mode).slice(0,10);
 }
 if(cmd==='practice'||cmd==='search'){
  const lessons=require('./experience-data'),posts=require('../references/posts.json');
  result.practice=Object.entries(lessons).filter(([id,x])=>(!mode||x.mode===mode)&&(!q||q===id||x.terms.split(' ').some(term=>q.toLowerCase().includes(term)))).map(([id,x])=>({
   id,title:t(x.title),scene:t(x.scene),tools:t(x.tools),steps:x.steps.map(t),check:t(x.check),url:site+'experience/'+id+'/',
   relatedPosts:posts.filter(p=>p.topic===id).map(p=>p.url)
  }));
  if(cmd==='practice')return result;
 }
 if(cmd==='index'){
  const groups=atlas.topics.map(([id,name],n)=>({id,name:t(name),entries:items.filter(x=>x.group===n).length})).filter(x=>x.entries);
  return {...result,total:items.length,groups};
 }
 if(cmd==='hot')return {...result,since:data.since,metric:'GitHub issues + pull requests (UTC, per repository)',projects:trends(items,data).slice(0,8).map(x=>({repo:x.repo,count:x.activity,skills:x.items.length,url:'https://github.com/'+x.repo}))};
 if(!q||!['plan','compare','search'].includes(cmd))throw Error('Use workflows [task], search <task>, plan <task>, compare <1–3 IDs>, or hot');
 if(cmd==='compare'){
  if(parts.length>3)throw Error('Maximum 3 IDs');
  result.matches=parts.map(id=>{const row=items.find(x=>x.id===id);return row?details(row):{id,missing:true}});
  return result;
 }
 if(mode!=='work'&&atlas.anime.test(q))result.studio=site+'anime/'+(/追番|episode/i.test(q)?'?mode=3':'');
 function find(phrase){
  const jobs=planner.jobs(phrase),hits=rank(candidates(items,index,phrase),phrase);
  const forced=rank.taskIntent(phrase)?[]:jobs.map(id=>items.find(s=>s.id===id)).filter(Boolean);
  return [...new Set([...forced,...hits.map(x=>x.item)])].slice(0,5).map(details);
 }
 if(cmd==='plan'){
  result.steps=rank.splitTasks(q).map(phrase=>({phrase,choice:find(phrase)[0]||null}));
 }else result.matches=find(q);
 return result;
}
if(require.main===module){
 try{console.log(JSON.stringify(run(process.argv.slice(2)),null,2))}
 catch(error){console.error(error.message);process.exitCode=1}
}
module.exports=run;
