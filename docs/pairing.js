'use strict';
// Static, explainable matching. Nothing here calls an agent or activates a template.
const Pairing=(()=>{
 const classify=typeof module!=='undefined'?require('./match').taskIntent:taskIntent;
 const flows=typeof module!=='undefined'?require('./workflows'):FlowCatalog;
 const atlas=typeof module!=='undefined'?require('./atlas'):Atlas;
 // Suggested assistant roles for the manual step, not claims of native workflow support.
 const agents={
  chatgpt:['ChatGPT','text data visual'],claude:['Claude','text data visual'],codex:['Codex','code data'],
  claudeCode:['Claude Code','code data'],cursor:['Cursor','code data'],gemini:['Gemini','text data visual'],
  copilot:['Copilot','text data'],openclaw:['OpenClaw','code data'],deepseek:['DeepSeek','text code'],
  doubao:['Doubao|豆包','text visual'],kimi:['Kimi','text data'],qwen:['Qwen|通义千问','text code'],
  workbuddy:['WorkBuddy','text data'],trae:['Trae','code data'],coze:['Coze|扣子','text data']
 };
 const costs={local:'Local option|可本地处理',demo:'Demo first|先用样例',account:'Account or key|需账号或密钥',model:'Model may cost extra|模型可能收费'};
 const roles={code:'Code and configuration|代码与配置',data:'Tables and data|表格与数据',visual:'Image review|看图与构图',text:'Text and planning|文字与规划'};
 const cleanAgents=ids=>Array.isArray(ids)?[...new Set(ids)].filter(id=>typeof id==='string'&&Object.hasOwn(agents,id)):[];
 const fits=(id,f)=>Object.hasOwn(agents,id)&&agents[id][1].split(' ').includes(f.role);
 const normalize=s=>s.normalize('NFKC').toLowerCase().trim();
 function matches(phrase,word){
  return /[\u3400-\u9fff]/.test(word)?phrase.includes(word):phrase.split(/[^a-z0-9-]+/).includes(word);
 }
 // Conservative subset for a request that explicitly rules out uploads.
 const offline=new Set(['lead-clean','merge-books','scatter-pick','photo-repair','color-sketch','scene-draft']);
 const aliases={供应商报价:'quote-shift',报价单:'quote-shift',报价对比:'quote-shift',公众号阅读:'reading-feed',旅行计划:'trip-calendar',旅行安排:'trip-calendar',周末旅行:'trip-calendar',销售报表:'sales-day',客户去重:'lead-clean',邮件预订:'trip-inbox',菜谱:'weekly-food',健身打卡:'run-history',运动打卡:'run-history',文字生成图片:'scene-draft',英文翻译:'translate-review',核对订单:'po-match',对比报价:'rfq',比对报价:'rfq',采购比价:'rfq'};
 function rank(items,query,options={}){
  const {mode,group=-1,topics=[],keywords=[],pins=[],hidden=[],saved=[],scores={},platform='',cost='',only=false}=options;
  const ids=cleanAgents(options.agents),pool=new Map(items.map(x=>[x.id,x]));
  const raw=normalize(query).replace(/workflows?|工作流|自动化/g,' ').trim();
  const task=mode==='life'?null:classify(raw);
  const local=/本地|离线|不联网|不上传|不要上传|不能上传|禁止上传|不可上传|offline|local only|no (?:uploads?|cloud|network)|without uploading/.test(raw);
  const free=/免费|零成本|不要付费|free/.test(raw);
  const q=raw.replace(/有什么|有没有|有哪些|推荐|给我|帮我|想要|免费的?|离线的?|本地的?|不能上传|不上传|零成本|不要付费|\b(?:free|offline|local only|show me|any)\b|[?？]/g,' ').trim();
  const out=[];
  for(const f of flows){
   const area=atlas.space(f);
   if(mode&&area!==mode||group!==-1&&group!==f.group||platform&&f.platform!==platform||cost&&f.cost!==cost)continue;
   if(local&&!offline.has(f.id))continue;
   if(task&&f.id!==task.flow)continue;
   if(!task&&f.id==='po-match'&&/回单|交期/.test(q)&&!/发票|invoice/.test(q))continue;
   const agent=ids.find(id=>fits(id,f));
   if(only&&!agent)continue;
   const terms=[...new Set(f.terms.split(' ').concat(f.platform.toLowerCase(),f.id))];
   const hit=terms.filter(w=>matches(q,w));
   if(task)hit.unshift(task.reason.split('|')[Number(/[\u3400-\u9fff]/.test(q))]);
   let intent=hit.reduce((n,w)=>n+Math.min(11,2+w.length),0);
   if(q&&f.title.toLowerCase().split('|').some(n=>n===q))intent+=32;
   if(q&&q.length>=2&&f.title.toLowerCase().split('|').some(n=>n.includes(q)))intent+=6;
   if(q&&Object.entries(aliases).some(([a,id])=>id===f.id&&q.includes(a)))intent+=16;
   const pinned=f.skills.some(id=>pins.includes(id))||[...keywords].some(kw=>terms.some(w=>matches(normalize(kw),w)));
   const related=f.skills.map(id=>pool.get(id)).filter(x=>x&&!hidden.includes(x.id));
   if(!related.length)continue;
   function affinity(x){
    const exact=x.title.toLowerCase().split('|').includes(q)||x.id===q;
    const weight=Number(scores[x.id]||0);
    return (task?.skill===x.id?20:0)+(q&&exact?24:0)+(q&&weight>=5?Math.min(11,weight*.65):0)+(saved.includes(x.id)?3:0)+(pins.includes(x.id)?4:0);
   }
   const skill=related.slice().sort((a,b)=>affinity(b)-affinity(a))[0];
   const focus=affinity(skill);
   if(q&&!intent&&!related.some(x=>x.title.toLowerCase().split('|').includes(q)||x.id===q))continue;
   const external=f.cost==='account'||f.cost==='model';
   if((local||free)&&f.cost!=='local')continue;
   const score=intent*4+focus+(pinned?5:0)+(topics.includes(f.group)?3:0)+(agent?4:0)+(external?0:1);
   out.push({flow:f,agent,skill,score,hit,related,pinned});
  }
  return out.sort((a,b)=>b.score-a.score);
 }
 const instructions={
  data:'List required columns and units, check totals and flag missing rows.|列必填列与单位，复算合计并标记缺失行。',
  code:'Map the fields, give a minimal test input and show expected errors. Do not run code.|列出字段映射、最小测试输入和预期报错，不执行代码。',
  visual:'Use the image description to check framing, proportions and areas to preserve.|按画面描述检查构图、比例和必须保留的区域。',
  text:'Turn the request into a short checklist. Mark anything that needs confirmation.|把需求写成简短清单，单列待确认的项目。'
 };
 function handoff(id){
  if(['codex','claudeCode','cursor','trae'].includes(id))return 'Work read-only. Show an example of the input and expected output side by side. Flag any dependencies.|只读检查。并排列出输入、预期输出样例和缺少的依赖。';
  if(['openclaw','coze'].includes(id))return 'Describe the trigger, fields and permissions. Stop before connecting or activating anything.|列出触发条件、字段和权限，停在连接账号或启用流程之前。';
  if(['deepseek','qwen'].includes(id))return 'Give a structured sample followed by a counterexample to test the rules.|先给结构化样例，再给一个反例检查规则。';
  return 'Give a copyable draft first. Separate assumptions from confirmed details.|先给一份可复制的草稿，分开列出已确认的信息和假设。';
 }
 function prompt(result,q,zh){
  const {flow:f,skill,agent}=result,t=s=>s.split('|')[+zh]||s;
  const label=agent?t(agents[agent][0]):t('Assistant|AI 助手');
  const task=q.trim()||t(f.title);
  return [zh?label+'，请帮我准备「'+t(f.title)+'」所需的材料。':label+', help prepare inputs for '+t(f.title)+'.',
   t('My task · |我的任务 · ')+task,t('Reference skill · |参考技能 · ')+t(skill.title),
   ...(skill.steps?skill.steps.map((s,i)=>(i+1)+'. '+t(s)):[t(skill.desc)]),
   t('Prepare · |准备 · ')+t(f.input),t(instructions[f.role]),t(handoff(agent)),
   f.platform+' → '+t(f.output),t('Check · |核验 · ')+t(f.check),t(f.notes),
   t('Use synthetic examples unless I give redacted inputs. Do not contact services, send anything, write files or claim the workflow ran.|没给脱敏数据时请用模拟样例。不要联网、发送消息、写入文件或声称工作流已经执行。')].join('\n');
 }
 return {flows,agents,roles,costs,cleanAgents,fits,rank,prompt,handoff};
})();
if(typeof module!=='undefined')module.exports=Pairing;
