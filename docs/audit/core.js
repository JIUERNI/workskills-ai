'use strict';
const WorkAudit=(()=>{
 const tools=typeof module==='undefined'?AuditTools:Object.fromEntries(['bid-review','quote-math','stock-gap'].map(s=>[s,require('../../skills/'+s+'/scripts/check')]));
 const csv=(header,rows)=>[header,...rows.map(row=>row.join(','))].join('\n');
 const ids=x=>x.sort().join('+')||'NONE';
 const result=(skill,header,rows,evidence)=>({skill,header,rows,evidence,text:rows.map(r=>r.join(',')).join('\n')});
 const unsigned=n=>Number.isSafeInteger(n)&&n>=0&&n<=9999999;
 const validID=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,32}$/.test(s);
 function checkRows(rows,test){
  if(!Array.isArray(rows)||!rows.length||rows.length>500||rows.some(r=>!Array.isArray(r)||!validID(r[0])||!test(r))||new Set(rows.map(r=>r[0])).size!==rows.length)throw Error('rows');
 }
 function bids(input){
  const {demand,bids,deadlines}=input;
  if(!Array.isArray(demand)||demand.length>100||!Array.isArray(bids)||bids.length>25||new Set(demand).size!==demand.length||
    !Array.isArray(deadlines)||deadlines.length!==demand.length||!deadlines.every(unsigned))throw Error('deadlines');
  const allowed=['id','pack','min','base','tier','rate','taxBps','freeAt','freight','days'];
  if(Object.keys(input).some(k=>!['demand','bids','deadlines'].includes(k))||
    bids.some(b=>!b||Object.keys(b).some(k=>!allowed.includes(k))||b.id==='NONE'))throw Error('fields');
  const lines=tools['bid-review'](input);
  return result('bid-review',['ID',...bids.map(b=>b.id),'winner','saving'],demand.map((n,i)=>{
   const group=lines.filter(x=>x.need===n);
   const rank=group.filter(x=>x.days<=deadlines[i]).sort((a,b)=>a.total-b.total);
   const win=rank.filter(x=>x.total===rank[0].total).map(x=>x.id);
   return ['P'+(i+1),...group.map(x=>x.total),ids(win),rank.length>=2?rank[1].total-rank[0].total:'NA'];
  }),lines);
 }
 function files(order,invoice,changes=[]){
  checkRows(order,r=>r.length===4&&unsigned(r[1])&&unsigned(r[2])&&validID(r[3]));
  checkRows(invoice,r=>r.length===4&&r.slice(1).every(unsigned));
  const po=new Map(order.map(r=>[r[0],r.slice()]));
  const inv=new Map(invoice.map(r=>[r[0],r]));
  const groups=[...new Set(order.map(r=>r[3]))].sort();
  if(changes.length){
   checkRows(changes,r=>r.length===2&&unsigned(r[1])&&po.has(r[0]));
   for(const [id,unit] of changes)po.get(id)[2]=unit;
  }
  const batchOf=id=>{
   if(po.has(id))return po.get(id)[3];
   if(groups.length===1)return groups[0];
   const matches=groups.filter(g=>id.startsWith(g));
   if(matches.length!==1)throw Error('batch');
   return matches[0];
  };
  const math=tools['quote-math'](csv('id,units,unit_cents,quoted_cents',invoice)).split('\n');
  const proof=invoice.map(([id,n,p,total],i)=>{
   const calc=Number(math[i].match(/calculated cents (\d+)/)[1]);
   return {id,batch:batchOf(id),calc,delta:total-calc};
  });
  return result('quote-math',['ID','missing','extra','quantity','price','math','delta'],groups.map(g=>{
   const lines=proof.filter(x=>x.batch===g);
   const shared=lines.filter(r=>po.has(r.id)).map(r=>r.id);
   const diff=i=>ids(shared.filter(id=>po.get(id)[i]!==inv.get(id)[i]));
   return [g,ids(order.filter(r=>r[3]===g&&!inv.has(r[0])).map(r=>r[0])),ids(lines.filter(r=>!po.has(r.id)).map(r=>r.id)),diff(1),diff(2),ids(lines.filter(r=>r.delta).map(r=>r.id)),safeSum(lines)];
  }),proof);
 }
 function safeSum(lines){
  const value=lines.reduce((s,r)=>s+BigInt(r.delta),0n);
  if(!Number.isSafeInteger(Number(value)))throw Error('range');
  return Number(value);
 }
 function stock(rows,update=true){
  checkRows(rows,r=>r.length===9&&r.slice(1,6).every(unsigned)&&r[1]>=r[2]&&r[4]>0&&r.slice(6).every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=9999999));
  const now=rows.map(([id,a,b,c,p,u,x,y,z])=>update?[id,a+x,b+y,c+z]:[id,a,b,c]);
  const proof=tools['stock-gap'](csv('id,on_hand,reserved,demand',now)).split('\n');
  return result('stock-gap',update?['ID','available','gap','packs','goods','freight','total','decision']:['ID','available','gap'],proof.map((s,i)=>{
   const [,a,gap]=s.match(/available (\d+).*shortage (\d+)/).map(Number);
   const [id,,,,pack,price]=rows[i];
   if(!update)return [id,a,gap];
   const count=Math.ceil(gap/pack),goods=count*price,fee=count&&goods<5000?375:0;
   return [id,a,gap,count,goods,fee,goods+fee,goods+fee<=5500?'PASS':'HOLD'];
  }),proof);
 }
 function compare(raw,ref){
  if(typeof raw!=='string'||!raw.trim())return null;
  if(raw.length>120000)throw Error('length');
  const lines=raw.trim().split(/\r?\n/).map(s=>s.split(',').map(x=>x.trim()));
  const byId=new Map();
  for(const line of lines){
   if(!byId.has(line[0]))byId.set(line[0],[]);
   byId.get(line[0]).push(line);
  }
  const valid=new Set(ref.rows.map(r=>r[0]));
  const unexpected=lines.filter(r=>!valid.has(r[0])).map(r=>r[0]);
  const rows=ref.rows.map(row=>{
   const hits=byId.get(row[0])||[],answer=hits[0]||[];
   const status=!hits.length?'missing':hits.length>1?'duplicate':answer.length!==row.length?'columns':'ok';
   const errors=status==='ok'?row.flatMap((v,i)=>String(v)===answer[i]?[]:[{index:i,field:ref.header[i],expected:v,actual:answer[i]}]):[];
   return {id:row[0],pass:status==='ok'&&!errors.length,status,errors};
  });
  return {rows,unexpected,pass:!unexpected.length&&rows.every(x=>x.pass)};
 }
 return {bids,files,stock,compare};
})();
if(typeof module!=='undefined')module.exports=WorkAudit;
