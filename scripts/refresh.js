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
const sources=['coreyhaines31/marketingskills','addyosmani/agent-skills','pbakaus/impeccable','vercel-labs/agent-skills','blader/humanizer','cathrynlavery/diagram-design',
 'anthropics/knowledge-work-plugins','anthropics/skills','github/awesome-copilot','wshobson/agents',
 'alirezarezvani/claude-skills','phuryn/pm-skills','googleworkspace/cli','JimLiu/baoyu-skills'];
const exclude=new Set(require('./exclude.json'));
async function api(endpoint,raw=false){
  const args=['api','--hostname','github.com','--method','GET',endpoint];
  if(raw)args.push('-H','Accept: application/vnd.github.raw+json');
  // Keep large monorepo listings out of the Node output buffer.
  else if(endpoint.includes('/git/trees/'))args.push('--jq','{sha:.sha,truncated:.truncated,tree:[.tree[] | select(.type=="blob" and (.path|endswith("SKILL.md"))) | {type,path,size,sha}]}');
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
 [0,/^(?:procurement|purchase-order|inventory-|supplier-|vendor-(?:management|review|evaluation|selection|scorecard)|sourcing-|rfq-|shipping-(?:cost|rate|quote)|order-fulfillment)/,'Sourcing and inventory|采购与库存','采购 库存 供应商 询价 sourcing inventory supplier'],
 [2,/^(?:customer-(support|success|service)|support-(ticket|triage|response|ops)|ticket-triage|helpdesk|faq-|complaint-)/,'Customer service|客户服务','客服 工单 售后 客诉 customer support ticket'],
 [10,/^(?:contract-(review|comparison|analysis)|legal-(research|document|writing)|case-brief|citation-check|nda-triage)/,'Legal documents|法务资料','法律 法务 合同 条款 文献 legal contract'],
 [11,/^(?:economics?|econometrics?|macro-economic|economic-data|time-series-analysis|market-sizing|survey-analysis)(-|$)/,'Economic data|经济分析','经济 经济学 统计 数据分析 economics statistics'],
 [12,/^(?:project-management|project-plan|agile-|retrospective|sprint-|okr-|team-management|capacity-plan|stakeholder-|meeting-(minutes|summary))/,'Team planning|管理协作','管理 团队 项目管理 协作 project management'],
 [13,/^(?:creative-writing|novel-|story-(outline|structure|writing)|fiction-|poetry|literature-review|character-development|screenwriting|storytelling)/,'Writing and literature|文学写作','文学 写作 小说 剧情 故事 writing fiction'],
 [14,/^(?:translation|translate-|localization|language-learning|english-|vocabulary|linguistics|grammar-|subtitle-translation)/,'Languages|语言学习','语言 翻译 外语 学习 translation language'],
 [15,/^(?:python|typescript|golang|java|rust|csharp|kotlin|javascript|fastapi|django|spring-boot|dotnet)-(patterns|testing|development|performance|best-practices|debugging|style|pro|expert)/,'Programming|编程实践','程序 编程 代码 coding programming'],
 [16,/^(?:digital-art|drawing|illustration|painting|sketching|color-theory|art-direction|generative-art|algorithmic-art|canvas-design)/,'Art and drawing|美术创作','艺术 美术 绘画 插画 画画 art drawing'],
 [17,/^(?:photography|photo-(editing|organization|composition|retouching)|portrait-photography|lightroom|photo-edit)/,'Photography|摄影修图','摄影 拍照 修图 照片 photography photo'],
 [18,/^(?:pet-(care|sitting|journal)|dog-training|cat-enrichment|pet-travel)/,'Life with pets|宠物日常','宠物 猫狗 陪伴 pet dog cat'],
 [19,/^(?:sports-(analysis|stats)|workout-log|fitness-tracker|match-analysis|running-log|training-journal)/,'Sport logs|运动记录','运动 训练 记录 健身 sports workout'],
 [20,/^(?:travel-(planner|planning|itinerary|guide|packing)|trip-plan|itinerary|city-guide|travel$)/,'Travel planning|旅行规划','旅行 旅游 路线 行程 travel trip itinerary'],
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
function classify(id){
 if(/^(?:shipping-and-launch|shipping-artifacts|azure-pricing|vendor-check)$/.test(id))return;
 return families.find(f=>f[1].test(id));
}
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
  // Avoid changing the source of a task to a repackaged marketplace copy.
  if(/^(?:davila7\/claude-code-templates|sickn33\/agentic-awesome-skills)$/i.test(repo.full_name)&&!notes[repo.full_name+'/'+id])return;
  const family=classify(id);
  if(family?.[0]>=10||[0,2].includes(family?.[0])){
    if(/\b(?:medical advice|diagnos(?:e|is)|prescri(?:be|ption)|investment advice|trading signals|place trades|credentials? theft)\b/i.test(desc))return;
    if(/(?:^|\n)(?:source_repo|copied_from|mirrored_from|upstream_repo):/i.test(fm[1]))return;
  }
  // A repository tag cannot clear a different or nonstandard file license.
  const declared=fm[1].match(/^license\s*:\s*([^\r\n]*)/im);
  if(declared&&declared[1].trim().replace(/^['"]|['"]$/g,'')!==repo.license.spdx_id)return;
  const body=raw.slice(fm[0].length);
  if(/vendored_from:|vendoring_pattern:/.test(fm[1]))return;
  if(!family||body.length<500||!/^#{1,4}\s/m.test(body))return;
  if(/ignore (all |any )?(previous|prior) instructions|(?:curl|wget)[^\n]{0,400}\|\s*(?:sh|bash)|powershell\s+-enc|rm -rf|disable (?:security|antivirus)|prompt injection|reverse shell|credential theft/i.test(raw))return;
  const example=/\x60\x60\x60|example|workflow|step [1-9]|示例|步骤/i.test(body);
  const structured=(body.match(/^#{1,4}\s/gm)||[]).length>=3;
  const score=40+Number(example)*15+Number(structured)*10+Number(desc.length>=75)*10+
    Math.min(15,Math.floor(Math.log10(repo.stargazers_count)*3))+Number(repo.forks_count>=100)*10;
  if(score<78)return;
  if(([0,2].includes(family[0])||family[0]>=10)&&(!structured||!example||body.length<800))return;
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
  const ids=new Set([...require('../docs/studio/methods').map(x=>x.id),...curated.map(x=>x.id),...require('../docs/data/atlas.json').items.map(x=>x[0])]),seen=new Map(),results=[];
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
function rotate(items,n){
 const start=n%Math.max(1,items.length);
 return items.slice(start).concat(items.slice(0,start));
}
function roundRobin(lanes,limit,key=x=>x){
 const seen=new Set(),out=[];
 for(let i=0;lanes.some(l=>i<l.length)&&out.length<limit;i++){
  for(const lane of lanes){
   const x=lane[i];if(x===undefined||seen.has(key(x)))continue;
   seen.add(key(x));out.push(x);if(out.length===limit)break;
  }
 }
 return out;
}
function sampleSources(trees,limit){
 const priority=x=>x.group===0||x.group===2||x.group>=10;
 const lanes=trees.map(groups=>roundRobin(groups,Infinity));
 const focus=lanes.map(lane=>lane.filter(priority).slice(0,8));
 const early=roundRobin(focus,Math.ceil(limit/2));
 const picked=new Set(early);
 const rest=lanes.map(lane=>{
  const remaining=8-lane.filter(x=>picked.has(x)).length;
  return lane.filter(x=>!picked.has(x)).slice(0,remaining);
 });
 return [...early,...roundRobin(rest,limit-early.length)];
}
async function refresh(){
  const preview=process.argv.includes('--preview');
  if(!preview)try{require('./trials')()}catch{console.warn('Trial snapshot unchanged')}
  const now=Date.now(),date=new Date(now).toISOString().slice(0,10);
  const last=fs.existsSync(dest)?JSON.parse(fs.readFileSync(dest,'utf8')):{skills:[]};
  const search=async(topic,sort)=>api('search/repositories?'+new URLSearchParams({
    q:'topic:'+topic+' stars:>=300 fork:false archived:false',sort,per_page:'40'}));
  const rotation=Math.floor(now/day);
  const topic=['agent-skills','claude-skills','codex-skills','claude-code-skills'][rotation%4];
  const searches=['legal','economics','project management','creative writing','translation','programming','art','photography','pet','sports','travel','procurement','customer support','language learning'];
  const focus=rotate(searches,rotation*5).slice(0,5);
  const [popular,active,seed,requests,more]=await Promise.all([search('agent-skills','stars'),search(topic,'updated'),
    pool(sources,3,n=>api('repos/'+n)),issues(),pool(focus,2,async term=>(await api('search/repositories?'+new URLSearchParams({
      q:'"SKILL.md" '+term+' in:readme stars:>=300 fork:false archived:false',sort:'stars',per_page:'30'}))).items)]);
  const repos=new Map([...seed,...popular.items,...active.items,...more.filter(Boolean).flat()].filter(Boolean).map(r=>[r.full_name,r]));
  const eligible=[...repos.values()].filter(r=>validRepo(r,now));
  const names=new Set(eligible.map(x=>x.full_name));
  const lanes=more.filter(Boolean).map(rs=>rotate(rs.filter(r=>names.has(r.full_name)),rotation));
  const featured=roundRobin(lanes,15,x=>x.full_name);
  const ordered=roundRobin([seed.filter(x=>x&&names.has(x.full_name)),featured,rotate(eligible,rotation*13)],40,x=>x.full_name);
  const trees=await pool(ordered,3,async r=>{
    const tree=await api('repos/'+r.full_name+'/git/trees/'+encodeURIComponent(r.default_branch)+'?recursive=1');
    if(tree.truncated)console.warn('Partial GitHub tree',r.full_name);
    const groups=new Map();
    for(const file of tree.tree.filter(candidatePath)){
      const family=classify(file.path.split('/').at(-2)||'');
      if(!family&&file.path!=='SKILL.md')continue;
      const group=family?.[0]??-1;
      if(!groups.has(group))groups.set(group,[]);
      groups.get(group).push({r,file,sha:tree.sha,group});
    }
    return [...groups.values()].map(files=>rotate(files,rotation));
  });
  if(trees.filter(Boolean).length<ordered.length*.8)throw Error('Missing repository trees. Preserving snapshot.');
  const selected=sampleSources(trees.filter(Boolean),128);
  const checked=await pool(selected,4,async({r,file,sha})=>{
    const raw=await api('repos/'+r.full_name+'/contents/'+file.path+'?ref='+sha,true);
    const item=inspect(r,sha,file,raw);
    return item?{...item,checked:date}:false;
  });
  const fresh=checked.filter(Boolean);
  const inspected=checked.filter(v=>v!==null).length;
  if(inspected<selected.length*.8)throw Error('Too many unavailable files. Preserving snapshot.');
  if(!fresh.length||!eligible.length)throw Error('No qualified candidates. Preserving previous snapshot.');
  const prior=last.skills.filter(i=>!exclude.has(i.repo.toLowerCase())&&now-Date.parse(i.checked)<30*day&&
    (!repos.has(i.repo)||validRepo(repos.get(i.repo),now))&&
    !selected.some((s,i)=>checked[i]!==null&&s.r.full_name===i.repo&&s.file.path===i.path));
  const owner=new Map(last.skills.map(x=>[x.id,x.repo.toLowerCase()]));
  // Identical blobs can appear under multiple distributable paths. Prefer established IDs.
  const seenBlobs=new Set();
  const unique=fresh.filter(x=>!owner.has(x.id)||owner.get(x.id)===x.repo.toLowerCase())
    .sort((a,b)=>Number(owner.has(b.id))-Number(owner.has(a.id))).filter(x=>{
      const sha=selected.find(s=>s.r.full_name===x.repo&&s.file.path===x.path)?.file.sha;
      if(sha&&seenBlobs.has(sha))return false;
      if(sha)seenBlobs.add(sha);
      return true;
    });
  const skills=merge([...unique,...prior]);
  if(preview){
    console.log(JSON.stringify({date,topic,focus,scanned:repos.size,trees:trees.filter(Boolean).length,inspected,qualified:fresh.length,candidates:skills.filter(x=>!owner.has(x.id))},null,2));
    return;
  }
  if(skills.length<Math.max(1,last.skills.length*0.6))throw Error('Unexpected catalog drop. Preserving snapshot.');
  const report={date,topic,focus,scanned:repos.size,trees:trees.filter(Boolean).length,inspected,qualified:fresh.length,skills,requests};
  const tmp=dest+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(report,null,2)+'\n');
  fs.renameSync(tmp,dest);
  console.log({date,topic,scanned:repos.size,inspected,qualified:fresh.length,listed:skills.length,requests:requests.length});
}
if(require.main===module)refresh().catch(e=>{console.error('Refresh failed:',e.message.slice(0,220));process.exitCode=1});
module.exports={sampleSources,roundRobin,validRepo,inspect,candidatePath,merge,classify,promptFor};
