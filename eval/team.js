'use strict';
// Each specialist reads a checker output. A separate reviewer receives the proposal and raw CSV.
// Cases deliberately exercise boundaries, near misses, mixed row order and decoys.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const run=require('./run'),refs=require('./models.json'),{fields}=require('./work');
const version='review-v1',roles=[refs[2],refs[0]];
const decode=v=>v==='Y'?'Yes':v==='N'?'No':'Invalid';
function cases(){
 const list=[];
 for(const [job,[head,q]] of Object.entries(fields)){
  const checker=require('../skills/'+job+'/scripts/check');
  for(let i=0;i<8;i++){
   const rows=[],truth={};
   for(let j=0;j<4;j++){
    const id='ABCD'[j],n=i*4+j,above=(j+i)%2===0,gap=above?(i%2?1:0):-1;
    const a=[0,1,32,49,999,1501,30000,95000][i]+j,b=11+n,target=1+(n*7)%75;
    const inputs={
     'stock-gap':[a+b,b,a-gap],
     'quote-math':[a,b,a*b+(above?0:(a===0||i%2?1:-1))],
     'reply-deadline':[500+n,500+n+a-gap,a],
     'click-target':[10*target+gap,1000,target]
    };
    rows.push([id,...inputs[job]].join(','));truth[id]=above?'Y':'N';
   }
   if(i%3)rows.reverse();
   const csv=[head,...rows].join('\n'),evidence=checker(csv);
   for(const id of i%4<2?['A','B']:['D','C']){
    const claim='For row '+id+', '+q[0].toLowerCase()+q.slice(1);
    list.push({job,id:job+'-'+i+'-'+id,csv,evidence,claim,expected:truth[id]});
   }
  }
 }
 return list;
}
function prompts(rows,proposals){
 return rows.map(({csv,evidence,claim,id},i)=>({id,prompt:proposals?
  'You review a previous decision. Recompute using the CSV. The proposed answer is '+decode(proposals[i].answer)+'. Give your final answer Yes or No to the original question.\n'+csv+'\n'+claim+'\nAnswer:':
  'Use the supplied records. Answer Yes or No.\n'+evidence+'\n'+claim+'\nAnswer:'}));
}
function report(rows){
 const correct=(x,k)=>x[k]===x.expected;
 const clear=rows.filter(x=>x.solver===x.reviewer&&['Y','N'].includes(x.solver));
 return {n:rows.length,solver:rows.filter(x=>correct(x,'solver')).length,reviewer:rows.filter(x=>correct(x,'reviewer')).length,
  agreed:clear.length,wrongAgreement:clear.filter(x=>!correct(x,'solver')).length,defer:rows.length-clear.length,
  caught:rows.filter(x=>!correct(x,'solver')&&correct(x,'reviewer')).length,reversed:rows.filter(x=>correct(x,'solver')&&!correct(x,'reviewer')).length};
}
async function collect(cache,out){
 const rows=cases(),runs=[];
 for(const role of roles){
  const file=[role.file,'local-'+role.file].map(f=>path.join(cache,f)).find(f=>fs.existsSync(f));
  if(!file)throw Error('Missing GGUF');
  const temp=path.join(cache,crypto.randomUUID()+'.json');
  const r=await run({server:path.join(cache,'runner/llama-server.exe'),model:file,label:role.name,out:temp,device:'Vulkan1',revision:'b13566',hardware:'RTX 3050 Laptop 4 GB'},{version,rows:prompts(rows,runs[0]?.rows)});
  fs.unlinkSync(temp);
  if(r.sha256!==role.sha||r.rows.length!==rows.length)throw Error('Model or row mismatch');
  runs.push(r);console.log(r.model,r.rows.length);
 }
 const details=rows.map((x,i)=>({...x,solver:runs[0].rows[i].answer,reviewer:runs[1].rows[i].answer,ms:runs.map(r=>r.rows[i].ms)}));
 const result={version,models:runs.map(({rows,stats,...meta})=>meta),scores:report(details),details};
 fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(result.scores);
}
if(require.main===module)collect(...process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={cases,prompts,report};
