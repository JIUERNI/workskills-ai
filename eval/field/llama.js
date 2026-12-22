'use strict';
// The inference backend only receives the blind list. Answer keys stay in the scorer.
const fs=require('node:fs'),path=require('node:path');
const {version,digest,blind}=require('./suite');
const {local}=require('../collect');
async function main(){
 const [cache,out]=process.argv.slice(2);
 if(!cache||!out||fs.existsSync(out))throw Error('Pass the verified model directory and a fresh output path');
 const started=new Date().toISOString();
 const runs=await local(path.resolve(cache),{version,rows:blind});
 const result=runs.map(r=>({runtime:'llama.cpp b13566',device:'Vulkan · RTX 3050 Laptop',format:r.model.includes('1.5B')?'GGUF Q4_K_M':'GGUF Q8_0',model:r.model,sha:r.sha,completed:r.completed,decoder:'grammar',answers:r.answers.map(([a,ms,tokens],i)=>[blind[i].id,a,ms,tokens])}));
 fs.writeFileSync(out,JSON.stringify({version,digest,started,runs:result})+'\n',{flag:'wx'});
}
main().catch(e=>{console.error(e);process.exitCode=1});
