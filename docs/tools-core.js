'use strict';
function delivered(qty,pack,price,fee){
 for(const n of [qty,pack])if(!Number.isInteger(n)||n<1||n>1e6)throw Error('Invalid units');
 for(const n of [price,fee])if(!Number.isInteger(n)||n<0||n>1e8)throw Error('Invalid cents');
 if(!price)throw Error('Invalid price');
 const packs=Math.ceil(qty/pack),items=packs*pack;
 return {packs,items,extra:items-qty,total:packs*price+fee};
}
// Only integer cents enter the calculations. Reject partial or ambiguous amounts.
const QuickMath=(()=>{
 function number(s,amount=false,zero=false){
  const value=String(s).trim();
  if(!(amount?/^\d{1,7}(?:\.\d{1,2})?$/:/^\d{1,7}$/).test(value))throw Error('format');
  const [whole,fraction='']=value.split('.');
  const n=amount?Number(whole)*100+Number(fraction.padEnd(2,'0')):Number(whole);
  if(n<(zero?0:1)||n>(amount?1e8:1e6))throw Error('range');
  return n;
 }
 function date(s){
  if(!/^\d{4}-\d\d-\d\d$/.test(s)||s.startsWith('0000'))throw Error('date');
  const ms=Date.parse(s+'T00:00:00Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==s)throw Error('date');
  return ms/86400000;
 }
 function calculate(kind,fields){
  if(kind==='delivery'){
   const [before,after,need]=fields;
   const next=date(after);
   return {before,after,need,days:next-date(before),late:need?next-date(need):null};
  }
  const qty=number(fields[0]);
  if(kind==='change'){
   const old=number(fields[1],true),now=number(fields[2],true);
   return {qty,old,now,diff:(now-old)*qty,rate:100*(now-old)/old};
  }
  if(kind!=='packs')throw Error('tool');
  const supplier=i=>delivered(qty,number(fields[i]),number(fields[i+1],true),number(fields[i+2],true,true));
  const a=supplier(1),b=supplier(4);
  return {qty,a,b,diff:a.total-b.total};
 }
 return {calculate,delivered};
})();
if(typeof module!=='undefined')module.exports=QuickMath;
