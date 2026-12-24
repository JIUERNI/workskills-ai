'use strict';
const ReviewCore=(()=>{
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
 function quantities(s){
  // Track repeated amounts and preserve order for detecting possible swaps.
  const text=normalize(s).replace(/(\d),(?=\d{3}(?:\D|$))/g,'$1');
  const values=text.match(/(?:[¥$€]\s*)?[+−-]?\d+(?:\.\d+)?(?:\s*(?:%|天|元|万元|亿元|小时|分钟|件|箱|kg\b|days?\b|hours?\b|mb\b|gb\b))?/gu)||[];
  return values.map(x=>x.replace(/\s/g,'').replace('−','-'));
 }
 function subtract(a,b){
  const available=new Map();
  for(const x of b)available.set(x,(available.get(x)||0)+1);
  return a.filter(x=>{
   if(!available.get(x))return true;
   available.set(x,available.get(x)-1);return false;
  });
 }
 const limits=[
  /不(?:会)?自动(?:续费|扣款|扣费)|不自动续订|no auto(?:matic)? (?:renewal|charge)|will not (?:be )?(?:automatically )?(?:renew|charge)(?:d)?(?: automatically)?/i,
  /(?:到期|期满|结束)后?|at (?:the end|expiry)|after (?:the )?trial/i,
  /仅限|只限|仅可|只能|只接受|\bonly\b/i,
  /不得|禁止|不允许|不可|must not|do not/i,
  /至多|最多|上限|不超过|at most|up to|no more than/i,
  /至少|最低|不少于|at least|no less than/i,
  /暂定|可能|预计|未确定|\b(?:may|might|expected|tentative)\b/i
 ];
 function inspect(source,answer,required=''){
  const a=normalize(source),b=normalize(answer);
  if(!a||!b)throw Error('empty');
  const before=quantities(a),after=quantities(b);
  const constraints=limits.map(x=>a.match(x)?.[0]).filter((v,i)=>v&&!limits[i].test(b));
  const terms=[...new Set(required.split(/[\n,，;；]/).map(x=>x.trim()).filter(Boolean))];
  const missing=subtract(before,after),added=subtract(after,before);
  const flags={
   missing,added,order:!missing.length&&!added.length&&before.some((x,i)=>x!==after[i])?[before.join(' · ')+' → '+after.join(' · ')]:[],
   condition:constraints,required:terms.filter(x=>!b.includes(normalize(x)))
  };
  const critical=/预算|合同|审批|付款|转账|删除|授权|隐私|payroll|approval|budget|contract|payment|privacy/i.test(a);
  const count=Object.values(flags).flat().length;
  return {flags,count,level:critical||flags.missing.length||flags.added.length||flags.order.length?'panel':count?'second':'self'};
 }
 function pairs(bank,runs,decisions){
  if(!bank.version||bank.version!==runs.version)throw Error('version');
  const rows=[];
  for(const model of ['doubao','deepseek']){
   const report=decisions.summarize(bank,runs[model]);
   report.rounds.forEach(({direct,assisted},round)=>{
    let i=0;
    for(const g of bank.groups)for(const r of g.rows){
     const d=direct.rows[i],a=assisted.rows[i++];
     if(d.id!==r.id||a.id!==r.id||typeof r.yes!=='boolean')throw Error('alignment');
     const status=d.pass?(a.pass?'both':'lost'):(a.pass?'fixed':'neither');
     rows.push({model,round:round+1,group:g.key,id:r.id,direct:d.answer,assisted:a.answer,expected:r.yes,status});
    }
   });
  }
  return rows;
 }
 function stats(rows){
  const result={both:0,lost:0,fixed:0,neither:0,total:rows.length};
  for(const r of rows)result[r.status]++;
  result.before=result.both+result.lost;
  result.after=result.both+result.fixed;
  return result;
 }
 // Store only bounded category IDs and an explicit human decision.
 const keys={model:['deepseek','doubao','chatgpt','claude','qwen','other'],skill:['none','writing','math','list','other'],issue:['number','limit','fact','other','ok'],verdict:['fixed','lost','neither','both','unpaired']};
 function record(input){
  const item={};
  for(const [k,allowed] of Object.entries(keys)){
   if(!allowed.includes(input[k]))throw Error('invalid record');
   item[k]=input[k];
  }
  if(!Number.isFinite(input.time)||input.time<=0||input.time>8640000000000000)throw Error('date');
  item.time=input.time;
  return item;
 }
 return {inspect,pairs,stats,record,keys};
})();
if(typeof module!=='undefined')module.exports=ReviewCore;
