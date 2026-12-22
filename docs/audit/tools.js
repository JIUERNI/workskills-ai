'use strict';
// Generated from skills/*/scripts/check.js
const AuditTools={"bid-review":(()=>{
const valid=(x,min=0,max=10000000)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
function check({demand,bids}){
 if(!Array.isArray(demand)||!Array.isArray(bids)||!demand.length||!bids.length||
    demand.length*bids.length>10000||demand.some(n=>!valid(n,1)))throw Error('Invalid demand or bids');
 const seen=new Set();
 for(const b of bids){
  if(!b||typeof b.id!=='string'||!/^[A-Za-z0-9_-]{1,32}$/.test(b.id)||seen.has(b.id)||
     !valid(b.pack,1)||!valid(b.min)||!valid(b.base)||!valid(b.tier,1)||!valid(b.rate)||
     !valid(b.taxBps,0,10000)||!valid(b.freeAt,0,Number.MAX_SAFE_INTEGER)||!valid(b.freight)||!valid(b.days))
   throw Error('Check IDs, integer amounts, tax and pack size');
  seen.add(b.id);
 }
 return demand.flatMap(need=>bids.map(b=>{
  const units=Math.ceil(Math.max(need,b.min)/b.pack)*b.pack;
  const goods=units*(units>=b.tier?b.rate:b.base);
  const tax=Number((BigInt(goods)*BigInt(b.taxBps)+5000n)/10000n);
  const freight=goods>=b.freeAt?0:b.freight;
  return {need,id:b.id,units,goods,tax,freight,total:goods+tax+freight,days:b.days};
 }));
}


return check})(),
"quote-math":(()=>{
function check(csv){
 const [head,...rows]=csv.replace(/^\uFEFF/,'').replace(/\r?\n$/,'').split(/\r?\n/);
 const names=head.split(','),seen=new Set();
 if(head!=='id,units,unit_cents,quoted_cents'||!rows.length)throw Error('Check column names and supply at least one row');
 return rows.map((s,i)=>{
   const [id,...values]=s.split(',');
   if(seen.has(id)||!/^[a-zA-Z0-9_-]{1,32}$/.test(id)||values.length!==3||values.some(n=>!/^\d{1,7}$/.test(n)))throw Error('Invalid or duplicate row '+(i+2));
   seen.add(id);
   const [a,b,c]=values.map(Number);
   function describe(){
     const total=a*b;return 'calculated cents '+total+', quoted cents '+c+', match '+(total===c?'Yes':'No')
   }
   return id+': '+describe();
 }).join('\n');
}

return check})(),
"stock-gap":(()=>{
function check(csv){
 const [head,...rows]=csv.replace(/^\uFEFF/,'').replace(/\r?\n$/,'').split(/\r?\n/);
 const names=head.split(','),seen=new Set();
 if(head!=='id,on_hand,reserved,demand'||!rows.length)throw Error('Check column names and supply at least one row');
 return rows.map((s,i)=>{
   const [id,...values]=s.split(',');
   if(seen.has(id)||!/^[a-zA-Z0-9_-]{1,32}$/.test(id)||values.length!==3||values.some(n=>!/^\d{1,7}$/.test(n)))throw Error('Invalid or duplicate row '+(i+2));
   seen.add(id);
   const [a,b,c]=values.map(Number);
   function describe(){
     if(b>a)throw Error('Reservations exceed stock');return 'available '+(a-b)+', demand '+c+', shortage '+Math.max(0,c-a+b)+', covered '+(a-b>=c?'Yes':'No')
   }
   return id+': '+describe();
 }).join('\n');
}

return check})()};
