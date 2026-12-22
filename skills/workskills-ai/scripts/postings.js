'use strict';
const rank=require('./match');
const parts=s=>s.normalize('NFKC').toLowerCase().match(/[a-z0-9]+|[\u3400-\u9fff]+/g)||[];
function keys(s){
 const out=new Set();
 for(const word of parts(s)){
  out.add(word);
  for(let i=1;i<word.length;i++)out.add(word.slice(i-1,i+1));
 }
 return out;
}
function build(rows){
 const index=Object.create(null);
 rows.forEach(([id,title,terms,,repo],i)=>{
  for(const key of keys([id,title,terms,repo].join(' ')))(index[key]??=[]).push(i);
 });
 return index;
}
function candidates(rows,index,phrase){
 const words=parts(phrase);
 if(rank.subjectFor(phrase)!==undefined||!words.length||words.some(w=>w.length===1)||/アニメ|漫画|动漫|二次元|日漫|漫剧|国漫|番剧|anime|manga|comic|donghua/i.test(phrase))return rows;
 const ids=new Set();
 for(const key of keys(phrase))if(Object.hasOwn(index,key))for(const i of index[key])ids.add(i);
 // Shortcuts such as inventory calculations also match free-form intent rules.
 const task=rank.taskIntent(phrase);
 return rows.filter(x=>x.id===task?.skill||x.id===task?.alternate||ids.has(x.number)||Object.hasOwn(rank.intents,x.id));
}
module.exports={build,candidates};
