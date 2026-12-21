'use strict';
const Planner=(()=>{
 const rules={
  'stock-gap':/库存|够发货|预留(?:量|货|了?\s*\d)|够发|备货|缺货|缺口|补货|接单|现货|\bstock\b(?! market| price| trading)|inventory|on.hand|reserved stock|fulfi[l]+ (?:this |an? )?order/i,
  'quote-math':/核算报价|核对报价(?:金额)?|总价算对|算总价|报价对吗|报价.{0,12}(合计|总价|金额|复算|算错|小计|核对)|单价.{0,8}(数量|件)|报价核算|报价复算|复算.{0,8}报价|quote.{0,12}(total|math|amount)|unit.cents|quoted.cents|line total/i,
  'reply-deadline':/超时|响应时间|响应时限|回复时间|首次回复|回复.{0,8}(晚|迟|分钟|按时)|回复时限|首响|首次响应|\bsla\b|reply.{0,10}(time|late|deadline)|first response|replied.min/i,
  'click-target':/点击率|广告点击|点击.{0,8}(达标|目标)|\bctr\b|click.through|click.{0,8}target|impressions/i,
  'po-confirmation-check':/采购单|供应商.{0,4}回单|采购订单|回单|比对交期|订单核对|purchase order|\bpo\b|supplier confirmation/i
 };
 function jobs(text){
  const q=text.normalize('NFKC').toLowerCase();
  return Object.keys(rules).map(id=>({id,idx:q.search(rules[id])})).filter(x=>x.idx>=0).sort((a,b)=>a.idx-b.idx).map(x=>x.id);
 }
 function human(list,q){
  q=q.normalize('NFKC').trim().toLowerCase();
  if(!q)return [];
  return list.map(m=>({m,n:[...m.title.toLowerCase().split('|'),...m.terms.split(' '),m.id].filter(k=>q.includes(k)).reduce((n,k)=>n+k.length,0)})).filter(x=>x.n).sort((a,b)=>b.n-a.n).map(x=>x.m);
 }
 function options(db,job,cap,priority){
  if(!db||!job)return [];
  return db.results.filter(r=>r.job===job&&r.mode===job&&db.files.find(f=>f.name===r.model)?.size<=cap*1e6).map(r=>{
   const raw=db.results.find(x=>x.job===job&&x.model===r.model&&x.mode==='direct');
   return {...r,raw:raw.correct,ref:db.files.find(f=>f.name===r.model)};
  }).sort((a,b)=>priority==='speed'?a.p50ms-b.p50ms||b.correct-a.correct:b.correct-a.correct||a.p50ms-b.p50ms);
 }
 function infer(job,text){
  const q=text.normalize('NFKC').toLowerCase();
  const matches=q.match(/\d+/g);
  if(!matches||matches.length!==3||/\d\s*,\s*\d|[-−.+~]\d|万|千|百|余|大约|至少|最多|以上|以下|大概|约|不到|小于|多于|不超过|超过|about|under|over\b/.test(q))return;
  if(job==='stock-gap'&&/公斤|吨|箱|kg|pak|pallet|carton/.test(q))return;
  const aliases={
   'stock-gap':['库存|现货|stock|on hand','预留|锁定|reserved','需求|需要|要货|接单|新订单|订单|要|接|demand|order|need'],
   'quote-math':['件数|数量|units|qty','单价|unit.cents','报价合计|报价金额|合计|总价|quoted.cents'],
   'reply-deadline':['收到|接单|received','回复|首次响应|replied','时限|期限|limit'],
   'click-target':['点击量|点击数|点击|clicks','展示量|展示|曝光量|曝光|impressions','目标|指标|target']
  }[job];
  if(!aliases||job==='quote-math'&&(!/分|cents/.test(q)||/元|美元|dollar/.test(q))||job==='reply-deadline'&&!/分钟|min/.test(q))return;
  const values=aliases.map(s=>q.match(new RegExp('(?:'+s+')\\s*(?:是|为|有|了|需|[:=])?\\s*(\\d{1,7})(?!\\d)'))?.[1]);
  if(values.every(v=>v!==undefined)&&values.slice().sort().join(',')===matches.sort().join(','))return values;
 }
 return {jobs,human,options,infer};
})();
if(typeof module!=='undefined')module.exports=Planner;
