'use strict';
// Truth comes from the independent fixture mutations. Evidence only uses the released checker.
const suite=require('../docs/bench/suite');
const checker=require('../docs/bench/check-v0.1.0');
const targets=['qty','unit_price','qty','delivery_date','missing','extra','unit','currency','sku','delivery_date'];
const names={qty:'quantity',unit_price:'unit price',delivery_date:'delivery date',unit:'unit of measure',currency:'currency',sku:'SKU'};
function claims(c){
 const field=targets[c.type];
 const line=c.po.split('\r\n')[1].split(',')[1];
 const phrase=id=>field==='missing'?'Line '+id+' is missing from the reply.':field==='extra'?'Line '+id+' was added in the reply.':'The '+names[field]+' changed on line '+id+'.';
 if(c.type>=10)return ['This pair must be rejected because it contains invalid input.','This pair can be compared without an input error.'];
 if(!c.expected.length)return ['All order lines agree, ignoring row order and numeric formatting.',phrase(line)];
 const ids=c.type===2?['020','040']:c.type===5?['099','010']:['020','030'];
 const hits=ids.filter(id=>c.expected.includes(id+'.'+field));
 if(hits.length!==1)throw Error('Invalid contrast '+c.id);
 return [phrase(hits[0]),phrase(ids.find(id=>id!==hits[0]))];
}
// Swap just the two line identifiers in the second "extra line" fixture.
// For all eight change scenarios, the same line claim now flips truth across variants.
function fixture(c){
 if(c.id!=='T06-02')return c;
 const swap=csv=>csv.replace(/,(010|099),/g,(_,id)=>id==='010'?',099,':',010,');
 return {...c,po:swap(c.po),reply:swap(c.reply),expected:['010.extra']};
}
function evidence(c){
 try{
   const rows=checker.compare(c.po,c.reply).rows.filter(r=>r.changes.length);
   return rows.length?'Changes by line (complete list): '+rows.map(r=>r.line+' = '+r.changes.join(', ')).join('; '):'Comparison completed. All order lines agree.';
 }catch(e){
   if(!/duplicate line|delivery_date YYYY-MM-DD/.test(e.message))throw e;
   return 'Comparison stopped. Invalid input: '+e.message;
 }
}
const version='po-verdict-v1';
const instructions='Does the evidence support the claim? Compare by original line ID. Ignore row order and numeric formatting. Reject duplicate IDs and impossible dates. Answer Yes for a true claim or No for a false claim.';
function tasks(){
 const out=[];
 for(const c of suite.cases.filter(c=>/-(01|02)$/.test(c.id)).map(fixture)){
  const pair=claims(c);
  const evidenceByMode={direct:'Purchase order:\n'+c.po+'Reply:\n'+c.reply,assisted:evidence(c)};
  for(const j of [0,1]){
   for(const mode of (c.type+j)%2?['direct','assisted']:['assisted','direct']){
     out.push({id:c.id+'-'+j,scenario:c.type,mode,claim:pair[j],expected:j?'N':'Y',prompt:instructions+'\n'+evidenceByMode[mode]+'\nClaim: '+pair[j]+'\nAnswer:'});
   }
  }
 }
 return out;
}
function summarize(rows){
 if(!rows.length)throw Error('No rows');
 const sorted=rows.map(x=>x.ms).sort((a,b)=>a-b),pct=n=>sorted[Math.ceil(n*sorted.length)-1];
 const paired=new Map();
 let correct=0,invalid=0,yes=0;
 for(const r of rows){
  const ok=r.answer===r.expected;
  correct+=Number(ok);yes+=Number(r.answer==='Y');invalid+=Number(!['Y','N'].includes(r.answer));
  const group=r.id.slice(0,-2);paired.set(group,(paired.get(group)||0)+Number(ok));
 }
 return {correct,total:rows.length,yes,invalid,pairs:[...paired.values()].filter(n=>n===2).length,pairTotal:paired.size,
   p50ms:pct(.5),p95ms:pct(.95),inputTokens:rows.every(r=>Number.isInteger(r.tokens))?rows.reduce((n,r)=>n+r.tokens,0):null};
}
module.exports={tasks,summarize,version,evidence};
