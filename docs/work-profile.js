'use strict';
// Preferences describe the user's chosen task, not a prediction of their occupation.
const WorkProfile=(()=>{
 const roles={
  sourcing:['Procurement & trade|采购外贸','rfq po-match quote-shift stock-abc translate-review'],
  ecommerce:['E-commerce|电商运营','sales-day stock-abc lead-clean csv-stack'],
  office:['Admin & finance|行政财务','compare-sets merge-books po-match month-pivot hours'],
  service:['Customer service|客户服务','csat booking issue-board lead-clean'],
  teams:['Project management|项目管理','meeting-note hours issue-board'],
  engineering:['Development & data|开发与数据','typed-json csv-stack scatter-pick compare-sets'],
  other:['Other|其他','']
 };
 const tasks={
  rfq:['Compare suppliers|供应商比价','procurement supplier-quote-request vendor-evaluation'],
  'po-match':['Check orders|核对采购单','po-confirmation-check invoice-builder'],
  'quote-shift':['Check price changes|核对调价','quote-audit quote-math quote-units'],
  'stock-abc':['Plan replenishment|算库存与补货','stock-gap inventory-demand-planning inventory-planner'],
  'translate-review':['Review translations|翻译与校对','translation-pair baoyu-translate'],
  'sales-day':['Prepare a daily sales report|做销售日报','build-dashboard stakeholder-update'],
  'lead-clean':['Deduplicate leads|客户名单去重','validate-data account-research'],
  'csv-stack':['Combine CSV exports|合并导出数据','data-quality-auditor validate-data'],
  'compare-sets':['Compare two tables|找两张表的差异','validate-data data-quality-auditor'],
  'merge-books':['Merge spreadsheets|合并工作簿','row-brief validate-data'],
  'month-pivot':['Summarize monthly data|做月度汇总','build-dashboard econ-series'],
  hours:['Total project hours|汇总工时','capacity-board weekly-review'],
  csat:['Follow up on tickets|工单回访','support-followup support-pattern'],
  booking:['Check appointments|检查重复预约','ticket-triage customer-start'],
  'issue-board':['Track issues|跟进问题','analyze-feature-requests support-repro'],
  'meeting-note':['Organize meeting notes|整理会议纪要','meeting-actions transcribe'],
  'typed-json':['Validate API data|检查接口字段','api-and-interface-design validate-data'],
  'scatter-pick':['Locate outliers|定位异常值','exploratory-data-analysis validate-data']
 };
 const valid=id=>typeof id==='string'&&Object.hasOwn(roles,id);
 const options=id=>valid(id)&&roles[id][1]?roles[id][1].split(' '):Object.keys(tasks);
 function clean(v){
  const role=valid(v?.role)?v.role:'';
  const task=options(role).includes(v?.task)?v.task:'';
  return {role,task,dismissed:!!(role||task||v?.dismissed===true)};
 }
 function picks(v){
  const {role,task}=clean(v);
  if(!task&&(!role||role==='other'))return [];
  return [...new Set([task,...(role&&role!=='other'?options(role).slice(0,4):[])].filter(Boolean))];
 }
 function get(){
  try{return clean(JSON.parse(localStorage.getItem('workskills:home-v1'))?.work?.job)}
  catch{return clean()}
 }
 return {roles,tasks,valid,options,clean,picks,get};
})();
if(typeof module!=='undefined')module.exports=WorkProfile;