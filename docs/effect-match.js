'use strict';
const EffectMatch=(()=>{
 const tasks={
  approval:'Purchase approvals|采购审批',bid:'Delivered price|整单比价',restock:'Replenishment|补货决策',invoice:'Invoice matching|发票对账',
  'po-confirmation-check':'Order confirmation|采购回单','quote-math':'Quote totals|报价复算','stock-gap':'Stock coverage|库存缺口',
  'reply-deadline':'First response|客服响应','click-target':'Click targets|点击率达标'
 };
 const patterns=[
  ['approval',/审批|批准|放行|approval/i],['bid',/供应商比价|比价|免邮|运费|整箱|最低价|compare (?:bids|supplier|prices)|delivered price/i],
  ['invoice',/发票|对账|invoice/i],['restock',/补货|replenish|restock/i],['po-confirmation-check',/回单|订单确认|采购订单|order confirmation/i],
  ['stock-gap',/缺货|库存|缺口|stock (?:gap|level|coverage)|inventory/i],
  ['reply-deadline',/客服.{0,7}(超时|回复时间|响应)|首响|首回|first (?:reply|response)|response time/i],
  ['click-target',/点击率|click.through|\bctr\b|click target/i],['quote-math',/报价|单价|quote (?:total|check)|unit price/i]
 ];
 function intent(q){
  const s=q.normalize('NFKC').trim();
  if(Object.hasOwn(tasks,s))return s;
  if(/翻译|海报|写文案|写邮件|translate|poster/i.test(s))return '';
  return patterns.find(([,re])=>re.test(s))?.[0]||'';
 }
 const free=q=>/免费|零成本|不花钱|不要付费|本地|不上传|离线|\bfree\b|offline|no upload/i.test(q);
 const order=(rows,{job,agent='',priority='quality'})=>{
  const pool=rows.filter(x=>x.job===job&&(!agent||agent===x.agent)&&(priority!=='free'||x.apiCost===0));
  const ratio=x=>x.passed/x.n;
  const fast=x=>x.medianMs??Infinity;
  return pool.sort((a,b)=>(priority==='speed'?fast(a)-fast(b):0)||ratio(b)-ratio(a)||
    (a.skill==='direct'?0:1)-(b.skill==='direct'?0:1)||fast(a)-fast(b));
 };
 function grade(raw,expected){
  if(!Array.isArray(expected)||!expected.length||expected.some(x=>!['Y','N'].includes(x)))throw Error('bad key');
  const tokens=raw.trim().toUpperCase().split(/[\s,，]+/);
  if(tokens.length!==expected.length||tokens.some(x=>!['Y','N','YES','NO'].includes(x)))return null;
  return tokens.reduce((n,x,i)=>n+Number(x[0]===expected[i]),0);
 }
 // Independent check keys for four batches. Input amounts and output use integer cents.
 const salesCases=[
  ['A',[[3000,0],[7000,0]],[10000,0,5000]],
  ['B',[[1300,1300],[4100,0],[5900,0]],[10000,1300,5000]],
  ['C',[[2300,300],[7400,200]],[9200,500,4600]],
  ['D',[[8500,8500],[625,625]],[0,9125,0]]
 ];
 function salesPrompt(mode){
  const instruction=mode==='direct'?'':mode==='build-dashboard'?
    'Group by batch. Calculate paid and refunded totals separately, then recompute the average from eligible order counts.':
    'Prepare a handoff: check net sales, refunds and order eligibility for each batch before reporting.';
  return ['Four independent batches. Integer cents. Each line is one order. Net = paid minus refund. Average = net divided by number of orders not fully refunded, or 0 if none. Return 4 CSV lines only, no header: batch,net,refund,average.',instruction,
   'batch,paid,refund',...salesCases.flatMap(([id,orders])=>orders.map(r=>[id,...r].join(',')))].join('\n');
 }
 function salesGrade(raw){
  const lines=raw.trim().split(/\r?\n/);
  if(lines.length!==4)return null;
  const seen=new Set();
  let pass=0;
  for(const line of lines){
   const [id,...fields]=line.split(',').map(s=>s.trim());
   const entry=salesCases.find(x=>x[0]===id);
   if(!entry||seen.has(id)||fields.length!==3||fields.some(x=>!/^\d{1,10}$/.test(x)))return null;
   seen.add(id);
   if(entry[2].every((n,i)=>n===Number(fields[i])))pass++;
  }
  return pass;
 }
 function importTrials(raw,config,prior){
  const batch=JSON.parse(raw);
  if(batch.test!==config.test||!Array.isArray(batch.runs)||!batch.runs.length||batch.runs.length>100)throw Error('test');
  const ids=new Set(prior.map(x=>x.runId));
  const ready=[];
  for(const x of batch.runs){
   if(typeof x.runId!=='string'||!/^[a-zA-Z0-9_-]{1,60}$/.test(x.runId)||ids.has(x.runId))throw Error('duplicate');
   ids.add(x.runId);
   if(!config.agents.includes(x.agent)||!config.skills.includes(x.skill)||!config.routes.includes(x.route)||
      !Number.isInteger(x.ms)||x.ms<1||x.ms>604800000||!['CNY','USD'].includes(x.unit)||
      !(x.amount===null||typeof x.amount==='number'&&Number.isFinite(x.amount)&&x.amount>=0&&x.amount<=100000&&Math.abs(x.amount*1e6-Math.round(x.amount*1e6))<0.0001)||
      typeof x.answer!=='string'||x.answer.length>200)throw Error('fields');
   const correct=config.sales?salesGrade(x.answer):grade(x.answer,config.answers);
   if(correct===null)throw Error('answer');
   ready.push({runId:x.runId,agent:x.agent,skill:x.skill,route:x.route,correct,ms:x.ms,unit:x.unit,micros:x.amount===null?null:Math.round(x.amount*1e6),imported:true});
  }
  return ready;
 }
 function personal(rows,agent,priority){
  const buckets=new Map();
  for(const r of rows){
   if(agent&&agent!==r.agent)continue;
   const id=[r.agent,r.skill,r.route,!!r.imported].join('/');
   if(!buckets.has(id))buckets.set(id,[]);
   buckets.get(id).push(r);
  }
  const out=[];
  for(const group of buckets.values()){
   const {agent,skill,route}=group[0];
   if(priority==='free'&&group.some(r=>r.micros!==0))continue;
   const n=group.length;
   const rate=group.reduce((s,r)=>s+r.correct,0)/(4*n);
   const time=group.reduce((s,r)=>s+r.ms,0)/n;
   out.push({agent,skill,route,rate,time,n,imported:!!group[0].imported,costs:costs(group)});
  }
  return out.sort((a,b)=>(priority==='speed'?a.time-b.time:0)||b.rate-a.rate||b.n-a.n||a.time-b.time);
 }
 function costs(rows){
  const result=[];
  for(const unit of ['CNY','USD']){
   const billed=rows.filter(r=>r.unit===unit&&Number.isSafeInteger(r.micros)&&r.micros>=0);
   if(billed.length)result.push({unit,n:billed.length,total:billed.reduce((n,r)=>n+r.micros,0)/1e6});
  }
  return result;
 }
 return {tasks,intent,order,free,grade,costs,personal,importTrials,salesGrade,salesPrompt};
})();
if(typeof module!=='undefined')module.exports=EffectMatch;
