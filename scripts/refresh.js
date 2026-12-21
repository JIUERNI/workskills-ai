'use strict';
// Only GET public metadata, directory listings and small SKILL.md files.
// Never clone or execute upstream packages. The output is data, not executable JS.
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const run=promisify(execFile);
const fs=require('node:fs'),path=require('node:path');
const curated=require('../docs/catalog');
const {rankRequests}=require('../docs/demand');
const dest=path.join(__dirname,'../docs/discovery.json');
const day=86400000;
const notes=require('./notes.json');
const sources=['coreyhaines31/marketingskills','addyosmani/agent-skills','pbakaus/impeccable','vercel-labs/agent-skills','blader/humanizer','cathrynlavery/diagram-design'];
const exclude=new Set(require('./exclude.json'));
async function api(endpoint,raw=false){
  const args=['api','--hostname','github.com','--method','GET',endpoint];
  if(raw)args.push('-H','Accept: application/vnd.github.raw+json');
  const {stdout}=await run('gh',args,{encoding:'utf8',maxBuffer:16*1024*1024,timeout:25000,windowsHide:true});
  return raw?stdout:JSON.parse(stdout);
}
async function pool(values,n,fn){
  let idx=0;
  const out=[];
  await Promise.all(Array.from({length:n},async()=>{
    while(idx<values.length){
      const i=idx++;
      try{out[i]=await fn(values[i],i)}
      catch(error){console.warn('Skipped source',i,error.code||'API error');out[i]=null}
    }
  }));
  return out;
}
function validRepo(r,now){
  return /^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(r.full_name)&&!exclude.has(r.full_name.toLowerCase())&&
    !r.archived&&!r.disabled&&!r.fork&&!r.private&&r.visibility==='public'&&
    /^(MIT|Apache-2\.0|BSD-[23]-Clause|ISC|MPL-2\.0)$/.test(r.license?.spdx_id)&&
    r.stargazers_count>=300&&r.forks_count>=15&&
    now-Date.parse(r.created_at)>=30*day&&now-Date.parse(r.pushed_at)<180*day;
}
// Ordered task families double as bilingual search features.
const families=[
 [1,/^experimental-design$/,'Study design|研究方案','研究方案 研究设计 study experimental design'],
 [3,/seo|search-engine/,'Search visibility|搜索优化','搜索排名 流量 关键词 搜索引擎 收录 站点 seo ranking organic indexing'],
 [3,/copywriting|copy-edit|humaniz|writing-style|write-like/,'Copy editing|文案润色','人味 去除ai味 降低ai痕迹 改写 文案 润色 写作 rewrite writing humanize copy'],
 [3,/customer-research|competitor|market-research|user-research/,'Market research|市场调研','竞品 市场调研 用户访谈 调研 competitive research interview'],
 [3,/email|newsletter/,'Email marketing|邮件营销','开发信 邮件 营销 email newsletter'],
 [3,/social|ad-creative|marketing-plan|content-strategy|marketing-ideas|launch|pricing|churn|conversion|retention|analytics|landing-page/,'Growth & marketing|增长营销','营销策划 推广 广告 运营 营销 marketing growth'],
 [1,/diagram|flowchart|mermaid|mind-map/,'Diagrams|流程图与图解','架构图 图解 流程图 思维导图 diagram chart mermaid'],
 [1,/slides|pptx|presentation|deck/,'Presentations|演示文稿','幻灯片 演示文稿 做ppt 路演 slides ppt presentation'],
 [1,/excel|xlsx|spreadsheet|csv|data-analysis/,'Spreadsheet analysis|表格分析','表格 数据分析 excel spreadsheet data'],
 [4,/accessibility|a11y/,'Accessibility|无障碍检查','无障碍 可访问性 a11y accessibility'],
 [4,/api-and-interface/,'API design|接口设计','接口 api contract types restful graphql'],
 [4,/design|typography|interface|web-ui|frontend|visual|layout|colorize|animate|ui-ux|impeccable/,'Interface design|界面设计','排版 界面 设计 网页 美化 视觉 网站 前端 交互 ui ux design interface'],
 [4,/react|nextjs|vue|typescript|component/,'Web development|前端开发','组件 前端 性能 react web component'],
 [4,/code-review|review-code|simplif|refactor|clean-code/,'Code quality|代码质量','审查 代码评审 重构 代码质量 code review refactor'],
 [4,/debug|browser-test|unit-test|test-driven|performance-optimiz|webapp-test/,'Tests & debugging|测试与调试','调试 测试 浏览器 排错 bug debugging test'],
 [4,/documentation|write-spec|task-breakdown|planning|architecture/,'Engineering planning|工程规划','开发计划 需求拆解 文档 开发规划 planning documentation']
];
function classify(id){return families.find(f=>f[1].test(id))}
function candidatePath(entry){
  return entry.type==='blob'&&entry.size>=550&&entry.size<=70000&&
    /^(?:[a-zA-Z0-9_.-]+\/){0,7}SKILL\.md$/.test(entry.path)&&
    !/(?:^|\/)(?:\.{1,2}|test[s]?|examples?|templates?|fixtures?|vendor|node_modules|archive|experimental|\.git)(?:\/|$)/i.test(entry.path);
}
function inspect(repo,sha,file,raw){
  const fm=raw.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').match(/^---\n([\s\S]{1,6000}?)\n---\s*\n/);
  if(!fm||!candidatePath(file)||!/^[a-f0-9]{40}$/.test(sha))return;
  const id=fm[1].match(/^name:\s*["']?([a-z0-9][a-z0-9-]{1,62})["']?\s*$/m)?.[1];
  const desc=fm[1].match(/^description:[ \t]*([^\n]*(?:\n[ \t]+[^\n]+)*)/m)?.[1]?.trim();
  if(!id||!desc||desc.length<35||exclude.has((repo.full_name+'/'+id).toLowerCase()))return;
  if(file.path.includes('/')&&file.path.split('/').at(-2)!==id)return;
  const family=classify(id);
  const body=raw.slice(fm[0].length);
  if(/vendored_from:|vendoring_pattern:/.test(fm[1]))return;
  if(!family||body.length<500||!/^#{1,4}\s/m.test(body))return;
  if(/ignore (all |any )?(previous|prior) instructions|(?:curl|wget)[^\n]{0,400}\|\s*(?:sh|bash)|powershell\s+-enc|rm -rf|disable (?:security|antivirus)|prompt injection|reverse shell|credential theft/i.test(raw))return;
  const example=/\x60\x60\x60|example|workflow|step [1-9]|示例|步骤/i.test(body);
  const structured=(body.match(/^#{1,4}\s/gm)||[]).length>=3;
  const score=40+Number(example)*15+Number(structured)*10+Number(desc.length>=75)*10+
    Math.min(15,Math.floor(Math.log10(repo.stargazers_count)*3))+Number(repo.forks_count>=100)*10;
  if(score<78)return;
  const [defaultGroup,,label,keywords]=family;
  const group=notes[repo.full_name+'/'+id]?.[7]??defaultGroup;
  const title=id.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ');
  const cn=label.split('|')[1];
  const note=notes[repo.full_name+'/'+id];
  return {id,repo:repo.full_name,sha,path:file.path,group,auto:true,score,stars:repo.stargazers_count,
    license:repo.license.spdx_id,updated:repo.pushed_at.slice(0,10),family:label,
    title:title+'|'+(note?.[0]||title),terms:keywords+' '+id.replaceAll('-',' ')+(note?' '+note[0]+' '+note[3]:''),
    desc:note?note[1]+'|'+note[2]:label.split('|')[0]+' · '+repo.full_name+'|'+cn+' · '+repo.full_name,
    input:note?note[4]+'|'+note[3]:'Check the pinned guide for input formats.|格式请查阅固定版本的原始说明。',
    needs:'See upstream setup and permissions.|依赖与权限以原项目为准。',
    limit:'Automatically indexed, not run or audited.|自动收录，未经运行测试或安全审计。',
    prompt:promptFor(note)};
}
function promptFor(note){
 const en=note?.[5]||'Tell me what you need to get started.';
 const zh=note?.[6]||'先告诉我还需要准备什么。';
 return en+' Ask first before opening files, contacting services or making changes.|'+zh+'打开文件、调用外部服务或动手修改前，请先问我。';
}
function merge(items){
  const ids=new Set([...curated.map(x=>x.id),...require('../docs/data/atlas.json').items.map(x=>x[0])]),seen=new Map(),results=[];
  for(const i of items.filter(Boolean).sort((a,b)=>b.score-a.score||b.stars-a.stars||a.id.localeCompare(b.id))){
    const name=i.repo.toLowerCase(),key=name+'/'+i.id;
    if(ids.has(i.id)||exclude.has(name)||exclude.has(key)||(seen.get(name)||0)>=12)continue;
    ids.add(i.id);seen.set(name,(seen.get(name)||0)+1);results.push(i);
    if(results.length>=144)break;
  }
  return results;
}
async function issues(){
  let all=[];
  for(let p=1;p<=10;p++){
    const batch=await api('repos/JIUERNI/workskills-ai/issues?state=open&per_page=100&page='+p);
    all=all.concat(batch);
    if(batch.length<100)break;
  }
  return rankRequests(all);
}
async function refresh(){
  try{require('./trials')()}catch{console.warn('Trial snapshot unchanged')}
  const now=Date.now(),date=new Date(now).toISOString().slice(0,10);
  const last=fs.existsSync(dest)?JSON.parse(fs.readFileSync(dest,'utf8')):{skills:[]};
  const search=async(topic,sort)=>api('search/repositories?'+new URLSearchParams({
    q:'topic:'+topic+' stars:>=300 fork:false archived:false',sort,per_page:'40'}));
  const topic=['agent-skills','claude-skills','codex-skills','claude-code-skills'][Math.floor(now/day)%4];
  const [popular,active,seed,requests]=await Promise.all([search('agent-skills','stars'),search(topic,'updated'),
    pool(sources,3,n=>api('repos/'+n)),issues()]);
  const repos=new Map([...seed,...popular.items,...active.items].filter(Boolean).map(r=>[r.full_name,r]));
  const eligible=[...repos.values()].filter(r=>validRepo(r,now));
  const ordered=eligible.filter(r=>sources.includes(r.full_name));
  const rest=eligible.filter(r=>!sources.includes(r.full_name));
  const start=Math.floor(now/day)*14%Math.max(1,rest.length);
  ordered.push(...rest.slice(start).concat(rest.slice(0,start)).slice(0,14));
  const trees=await pool(ordered,4,async r=>{
    const tree=await api('repos/'+r.full_name+'/git/trees/'+encodeURIComponent(r.default_branch)+'?recursive=1');
    const files=tree.tree.filter(candidatePath).filter(f=>f.path==='SKILL.md'||classify(f.path.split('/').at(-2)))
      .sort((a,b)=>a.path.localeCompare(b.path));
    const shift=Math.floor(now/day)*4%Math.max(1,files.length);
    return files.slice(shift).concat(files.slice(0,shift)).slice(0,5).map(file=>({r,file,sha:tree.sha}));
  });
  const selected=trees.filter(Boolean).flat().slice(0,48);
  const fresh=(await pool(selected,4,async({r,file,sha})=>{
    const raw=await api('repos/'+r.full_name+'/contents/'+file.path+'?ref='+sha,true);
    const item=inspect(r,sha,file,raw);
    return item&&{...item,checked:date};
  })).filter(Boolean);
  if(!fresh.length||!eligible.length)throw Error('No qualified candidates. Preserving previous snapshot.');
  const prior=last.skills.filter(i=>!exclude.has(i.repo.toLowerCase())&&now-Date.parse(i.checked)<30*day&&
    (!repos.has(i.repo)||validRepo(repos.get(i.repo),now))&&
    !selected.some(s=>s.r.full_name===i.repo&&s.file.path===i.path));
  const skills=merge([...fresh,...prior]);
  if(skills.length<Math.max(1,last.skills.length*0.6))throw Error('Unexpected catalog drop. Preserving snapshot.');
  const report={date,topic,scanned:repos.size,inspected:selected.length,qualified:fresh.length,skills,requests};
  const tmp=dest+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(report,null,2)+'\n');
  fs.renameSync(tmp,dest);
  console.log({date,topic,scanned:repos.size,inspected:selected.length,qualified:fresh.length,listed:skills.length,requests:requests.length});
}
if(require.main===module)refresh().catch(e=>{console.error('Refresh failed:',e.message.slice(0,220));process.exitCode=1});
module.exports={validRepo,inspect,candidatePath,merge,classify,promptFor};
