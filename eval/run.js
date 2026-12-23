'use strict';
// Run a GGUF through a temporary, loopback-only llama.cpp server, or use an existing local endpoint.
const fs=require('node:fs'),path=require('node:path'),net=require('node:net');
const {spawn}=require('node:child_process');
const {createHash}=require('node:crypto');
const {parseArgs}=require('node:util');
const {setTimeout:sleep}=require('node:timers/promises');
const {tasks,summarize}=require('./tasks');
async function freePort(){
 const s=net.createServer();await new Promise((res,rej)=>s.once('error',rej).listen(0,'127.0.0.1',res));
 const port=s.address().port;await new Promise(resolve=>s.close(resolve));return port;
}
async function digest(file){
 const h=createHash('sha256');for await(const chunk of fs.createReadStream(file))h.update(chunk);return h.digest('hex');
}
async function run(options,pack){
 const all=pack?.rows||tasks(),version=pack?.version||'po-verdict-v1';
 const started=new Date().toISOString();
 const v=options||parseArgs({options:Object.fromEntries(['server','model','device','label','out','port','hardware','revision'].map(k=>[k,{type:'string'}]))}).values;
 if(!v.model||!v.out||(!v.server&&!v.port)||(v.server&&v.port))throw Error('Provide --model, --out and exactly one of --server (path to llama-server) or --port (existing loopback chat endpoint).');
 if(fs.existsSync(v.out))throw Error('Choose a fresh output filename.');
 const port=v.server?await freePort():Number(v.port);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('Bad port');
 const root='http://127.0.0.1:'+port;
 const name=v.label||path.basename(v.model),runtime=v.server?'llama.cpp':'loopback';
 const sha256=v.server?await digest(v.model):null;
 let child,failed;
 const rows=[];
 const localKey=v.server?require('node:crypto').randomUUID():null;
 try{
  if(v.server){
    child=spawn(path.resolve(v.server),['--offline','--host','127.0.0.1','--port',String(port),'--no-ui','--no-agent','-m',path.resolve(v.model),'-c','2048','-np','1','-t','4','--device',v.device||'none','-ngl',v.device?'99':'0','--alias',name],{stdio:['ignore','ignore','inherit'],windowsHide:true,env:{...process.env,LLAMA_API_KEY:localKey}});
    child.once('error',e=>{failed=e});
    for(let i=0;i<180;i++){
      if(failed||child.exitCode!==null)throw failed||Error('Runner exited before ready');
      const health=await fetch(root+'/health',{signal:AbortSignal.timeout(1800),redirect:'error'}).catch(()=>null);
      if(health?.ok)break;
      if(i===179)throw Error('Runner did not become ready');
      await sleep(500);
    }
  }
  async function ask(prompt){
    const payload={model:v.server?name:v.model,messages:[{role:'user',content:prompt}],temperature:0,seed:42,max_tokens:4,stream:false,
      ...(v.server?{grammar:pack?.choice?'root ::= "A" | "B"':'root ::= "Yes" | "No"',cache_prompt:false,chat_template_kwargs:{enable_thinking:false}}:{})};
    const start=performance.now();
    const response=await fetch(root+'/v1/chat/completions',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',...(localKey?{Authorization:'Bearer '+localKey}:{})},body:JSON.stringify(payload),signal:AbortSignal.timeout(60000)});
    if(!response.ok)throw Error('Inference returned '+response.status+' '+(await response.text()).slice(0,180));
    const data=await response.json(),ms=Math.round((performance.now()-start)*10)/10;
    const value=data.choices?.[0]?.message?.content?.trim()?.toUpperCase();
    return {answer:(pack?.choice?{A:'Y',B:'N'}:{YES:'Y',NO:'N'})[value]||'INVALID',ms,tokens:data.usage?.prompt_tokens??null};
  }
  await ask(pack?.choice?'Respond with A.':'Respond with Yes.');
  for(const {prompt,...item} of all){
    const result=await ask(prompt);rows.push({...item,...result});
    if(!pack&&rows.length%24===0)console.log(name,rows.length+'/'+all.length);
  }
  const stats=pack?null:Object.fromEntries(['direct','assisted'].map(mode=>[mode,summarize(rows.filter(x=>x.mode===mode))]));
  const output={version,model:name,sha256,runtime,runner:v.revision||null,device:v.device||'CPU or external',hardware:v.hardware||null,startedAt:started,completedAt:new Date().toISOString(),seed:42,temperature:0,constrained:Boolean(v.server),stats,rows};
  fs.writeFileSync(v.out,JSON.stringify(output,null,2)+'\n',{flag:'wx'});
  if(!pack)console.log(JSON.stringify(stats));
  return output;
 }finally{if(child&&child.exitCode===null)child.kill()}
}
module.exports=run;
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1});
