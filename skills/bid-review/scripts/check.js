'use strict';
const fs=require('node:fs');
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
module.exports=check;
if(require.main===module)console.log(JSON.stringify(check(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
