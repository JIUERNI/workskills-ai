'use strict';
const Shortcuts=(()=>{
 const node=typeof module!=='undefined';
 const profile=node?require('./work-profile'):WorkProfile;
 const methods=node?require('./studio/methods'):Methods;
 const match=node?require('./match').directAction:directAction;
 const list=[],byId=new Map(),targets=new Map();
 function add(group,id,title,note,path,aliases=''){
  const item={group,id,title,note,path};
  list.push(item);byId.set(id,item);
  for(const key of (id+' '+aliases).trim().split(' '))targets.set(key,item);
 }
 const flow=(g,id)=>add(g,id,profile.tasks[id][0],'Workflow template|工作流模板','../?mode=work&kind=flows&workflow='+id+'#browse');
 const skill=(g,id,title,note,alias)=>add(g,id,title,note,'skills/'+(id==='sales-day'?'build-dashboard':id)+'/',alias);
 const guide=(g,id,title,note,alias)=>add(g,id,title,note,'experience/'+({'meeting-note':'meeting',handover:'handoff'}[id]||id)+'/',alias);
 const job=(g,id,slug,title,note)=>add(g,id,title,note,'workbench/?job='+slug,slug);
 add(0,'po-match','Check Excel orders|Excel 批量核对采购单','Check totals & shipping|本机查运费、金额和预算','purchase-check/','po-confirmation-check');
 add(0,'rfq','Compare quotes|整箱比价','Include shipping|算上运费，哪家省？','tools/#packs','supplier-quote-request quote-units');
 add(0,'quote-shift','Price change|报价涨幅','Cost difference|这批多花多少？','tools/#change','quote-math quote-audit');
 add(0,'delivery','Delivery dates|交期变更','Check delays|赶得上用货吗？','tools/#delivery','delivery-followup');
 job(0,'stock-abc','stock-gap','Check stock|查库存与补货','Check availability|算可用库存和缺口');
 guide(1,'sheet','Tidy a spreadsheet|表格下拉菜单','Add a dropdown|限定可填的选项','row-brief');
 guide(1,'slides','Outline slides|做 PPT 提纲','Explain in 3 slides|三页讲清方案');
 guide(1,'chart','Choose a chart|选数据图表','Start with a question|用图表回答问题','data-visualization');
 skill(1,'validate-data','Check data|检查数据','Spot inconsistencies|看校验示例');
 skill(1,'pdf','Process PDFs|处理 PDF','View an example|查看操作示例');
 skill(2,'draft-response','Draft a reply|起草客服回信','Review before sending|参考回复示例');
 job(2,'reply-deadline','reply-deadline','Reply deadline|算回复时限','Check due time|核对截止时间');
 skill(2,'ticket-triage','Sort tickets|工单分级','Prioritize requests|看分级示例');
 job(3,'click-target','click-target','Check click rate|算点击率','Compare with target|看投放是否达标');
 skill(3,'content-creation','Marketing copy|写营销文案','View an example|看文案示例');
 skill(3,'account-research','Research a client|研究客户','Prepare outreach|整理客户资料');
 const extension=(g,id,title,note,key,alias)=>add(g,id,title,note,'extensions/#'+key,alias);
 extension(4,'ui','Design a page|设计网页','Claude Code','cc-frontend-design','ui-design');
 extension(4,'code','Code review|代码审查','Claude Code','cc-code-review','open-code-review code-reviewer');
 extension(4,'testing','Test a site|测试网页','Claude Code','as-webapp-testing','test-driven-development');
 extension(4,'visual','Build a chart|做交互图表','Codex','cx-build-web-data-visualization');
 guide(6,'meeting-note','Meeting notes|整理会议纪要','Assign next steps|列出负责人和期限','meeting-actions');
 guide(6,'resume','Improve a résumé|修改简历','Describe a project|改写项目经历','review-resume');
 guide(6,'retro','Run a retro|项目复盘','Plan the next change|找出下次改进点','project-retro');
 guide(6,'handover','Hand off work|整理交接单','Prioritize tasks|先标紧急事项','handoff');
 skill(9,'sales-day','Sales reports|做销售报表','Dashboard example|查看看板示例','build-dashboard');
 extension(9,'prd','Product specs|整理产品需求','Claude Cowork','kw-product-management','create-prd product-strategy');
 extension(9,'research','Deep research|深度研究','Codex','cx-deep-research');
 extension(9,'design-review','Design review|设计评审','Claude Cowork','kw-design');
 extension(15,'docs','Write a README|项目说明','GitHub Copilot','cp-create-readme');
 extension(15,'refactor','Refactor code|规划重构','GitHub Copilot','cp-refactor-plan');
 extension(15,'debug','Trace a bug|排查故障','Qwen Code','qw-structured-debugging','systematic-debugging');
 for(const [g,id] of [[15,'typed-json'],[1,'compare-sets'],[1,'merge-books'],[1,'month-pivot'],[1,'csv-stack'],[1,'scatter-pick'],[3,'lead-clean'],[2,'booking'],[9,'issue-board'],[12,'hours']])flow(g,id);
 for(const m of methods){
  if(m.group!=='工作'||targets.has(m.id))continue;
  const id=({'support-followup':'csat','translation-pair':'translate-review'})[m.id]||m.id;
  add(m.category??6,id,m.title,'Step-by-step guide|分步指南','methods/'+m.id+'/',m.id);
 }
 const defaults=['meeting-note','sheet','slides','resume'];
 // Mix immediate local tools with templates instead of showing four setup flows.
 const roles={
  sourcing:['rfq','po-match','quote-shift','delivery'],
  ecommerce:['sales-day','stock-abc','click-target','lead-clean'],
  office:['compare-sets','sheet','merge-books','month-pivot'],
  service:['csat','draft-response','reply-deadline','ticket-triage'],
  teams:['meeting-note','owner-map','hours','retro'],
  engineering:['typed-json','code','debug','compare-sets']
 };
 function pick(settings,starters){
  const {job={},quick=[],keywords=[],topics=[],hidden=[]}=settings;
  const chosen=[],used=new Set();
  function push(x){
   if(!x||used.has(x.path)||hidden.includes(x.id))return;
   used.add(x.path);chosen.push(x);
  }
  const clean=profile.clean(job);
  const tasks=[...new Set([clean.task,...(roles[clean.role]||[]),...profile.picks(clean)].filter(Boolean))];
  if(clean.task)push(byId.get(clean.task));
  for(const n of quick){
   const row=starters[n];if(!row)continue;
   const [label,group,ids]=row;
   const specific=ids.split(' ').map(id=>targets.get(id)).find(Boolean);
   push(specific||{group,id:'pin-'+n,title:label,note:'Find resources|查看匹配资源',path:'../?mode=work&pin='+n+'#browse',query:label});
  }
  for(const word of keywords){
   const route=match(word);
   push(list.find(x=>x.path===route?.path)||list.find(x=>x.title.toLowerCase().split('|').some(s=>s.includes(word.toLowerCase()))));
  }
  if(!clean.task)push(byId.get(tasks[0]));
  const groups=[...new Set([...chosen.map(x=>x.group),...topics])];
  for(const n of topics)if(!chosen.some(x=>x.group===n))push(list.find(x=>x.group===n));
  for(const id of tasks)push(byId.get(id));
  for(const n of groups)for(const x of list)if(x.group===n)push(x);
  for(const id of defaults)push(byId.get(id));
  for(const x of list)if(x.group!==0)push(x);
  return chosen.slice(0,4);
 }
 return {pick,list};
})();
if(typeof module!=='undefined')module.exports=Shortcuts;
