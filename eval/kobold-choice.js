'use strict';
// Local generation only. Use a dedicated throwaway key, no tools or external inference endpoints.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net');
const {spawn,execFileSync}=require('node:child_process');
const {randomUUID,createHash}=require('node:crypto');
const {setTimeout:delay}=require('node:timers/promises');
async function check(file,expected){
 const h=createHash('sha256');
 for await(const b of fs.createReadStream(file))h.update(b);
 if(h.digest('hex')!==expected)throw Error('Unexpected binary or model');
}
async function freePort(){
 const s=net.createServer();
 await new Promise((ok,fail)=>s.once('error',fail).listen(0,'127.0.0.1',ok));
 const port=s.address().port;
 await new Promise(resolve=>s.close(resolve));
 return port;
}
module.exports=async(cache,binary,rows,writing=false)=>{
 const llama=writing&&path.basename(binary)==='llama-server.exe';
 await check(binary,llama?'705addec1fa2396dcb40101ed5d460551258f602c0487874e82df142d97b1aed':'9171e56a8df658df5cb77fe49a9df3a9d400cd6ff79cea001cea1145d67d7ca8');
 const runs=[];
 for(const {name:model,file,sha} of require('./models.json')){
  if(writing&&model!=='Qwen2.5-1.5B-Instruct')continue;
  const weights=[file,'local-'+file].map(f=>path.resolve(cache,f)).find(f=>fs.existsSync(f));
  await check(weights,sha);
  const port=await freePort(),root='http://127.0.0.1:'+port,key=randomUUID(),headers={'Content-Type':'application/json',Authorization:'Bearer '+key};
  const child=spawn(path.resolve(binary),llama?['--offline','--no-ui','--no-agent','--host','127.0.0.1','--port',String(port),'-m',weights,'-c','2048','-np','1','-t','4','--device','Vulkan1','-ngl','99','--alias',model]:['--host','127.0.0.1','--port',String(port),'--password',key,'--skiplauncher','--quiet','--jinja','--usevulkan','1','--gpulayers','99','--threads','4','--contextsize','2048','--model',weights],{env:llama?{...process.env,LLAMA_API_KEY:key}:process.env,windowsHide:true,stdio:['ignore','ignore','ignore'],cwd:path.dirname(path.resolve(binary))});
  try{
   for(let i=0;i<=100;i++){
    if(child.exitCode!==null||i===100)throw Error('KoboldCpp failed to start');
    const r=await fetch(root+'/v1/models',{headers,redirect:'error',signal:AbortSignal.timeout(1600)}).catch(()=>null);
    if(r?.ok)break;
    await delay(500);
   }
   const answers=[];
   for(const {prompt} of [{prompt:'Respond with A.'},...rows]){
    const body=JSON.stringify({model,messages:[{role:'user',content:prompt}],temperature:0,seed:42,max_tokens:writing?96:4,stream:false,...(writing?{}:{grammar:'root ::= "A" | "B"'})});
    const start=performance.now();
    const res=await fetch(root+'/v1/chat/completions',{method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(30000),body});
    if(!res.ok)throw Error('KoboldCpp '+res.status);
    const data=await res.json(),ms=Math.round((performance.now()-start)*10)/10;
    const value=data.choices?.[0]?.message?.content?.trim();
    answers.push([writing?value:value==='A'?'Y':value==='B'?'N':'INVALID',ms,data.usage?.prompt_tokens??null]);
   }
   answers.shift();
   runs.push({model,sha,completed:new Date().toISOString(),answers});
   console.log(model,answers.length,'invalid',answers.filter(a=>a[0]==='INVALID').length);
  }finally{
   if(child.exitCode===null){
    try{execFileSync('taskkill.exe',['/pid',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'})}catch{child.kill()}
   }
  }
 }
 return runs;
};
