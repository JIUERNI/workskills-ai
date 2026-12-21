'use strict';
const Ranking=(()=>{
 const editorial={
  'pdf':'Review PDF text and layout together|能同时检查文字提取和排版',
  'supplier-quote-request':'Compare offers on equivalent terms|适合按相同条件比价',
  'build-dashboard':'Filter a report locally in HTML|适合做能筛选的 HTML 报告',
  'draft-response':'Draft a reply from confirmed facts|按已确认的事实起草回信',
  'humanizer':'Revise a draft while keeping your voice|润色时保留原有语气',
  'accessibility-engineering':'Includes keyboard navigation checks|涵盖键盘导航检查',
  'test-driven-development':'Makes expected behavior explicit before implementation|先用测试说清预期行为',
  'convert-excel-to-md':'Read multi-sheet workbooks in Markdown|适合把多张工作表整理成 Markdown',
  'data-visualization':'Choose a chart from the question you want to answer|从想回答的问题出发选图表'
 };
 function get(item,signals,db){
  const r=signals?.repos[item.repo],s=signals?.skills[item.id];
  const matches=db?.results.filter(x=>x.mode===item.id)||[];
  const best=matches.filter(x=>x.recommended).map(x=>x.model.replace('-Instruct','').replace(/-(\d)/,' $1'));
  return {activity:r?.activity??null,stars:r?.stars??item.stars??null,downloads:s?.downloads??null,repoDownloads:r?.releaseDownloads??null,updated:s?.updated||null,
   tested:!!matches.length,best,pick:editorial[item.id],rec:best.length?2:editorial[item.id]?1:0};
 }
 function reason(m,t){
  if(m.best.length)return t('Try with |推荐试用 · ')+m.best.join(' / ');
  if(m.pick)return t('Editor pick · |编辑推荐 · ')+t(m.pick);
  return m.tested?t('Tested · below the recommendation threshold|已测 · 暂未达到推荐条件'):t('Unrated · no model tests yet|暂未推荐 · 未实测');
 }
 function sort(hits,key,signals,db){
  if(key==='match')return hits;
  const scored=hits.map(h=>[h,get(h.item,signals,db)]);
  function value(m){return key==='updated'?(Date.parse(m.updated)||-1):m[key]??-1}
  return scored.sort(([a,x],[b,y])=>value(y)-value(x)||b.score-a.score||a.item.id.localeCompare(b.item.id)).map(([h])=>h);
 }
 return {get,sort,reason};
})();
if(typeof module!=='undefined')module.exports=Ranking;
