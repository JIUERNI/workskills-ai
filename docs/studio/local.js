'use strict';
// Only fetch versioned public files, never send user input to a model service.
const LocalEngine=(()=>{
 const root='https://cdn.jsdelivr.net/npm/@wllama/wllama@2.3.5/esm/';
 async function verified(blob,expected){
  const buf=await blob.arrayBuffer();
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),n=>n.toString(16).padStart(2,'0')).join('');
  if(actual!==expected)throw Error('checksum');
  return blob;
 }
 async function load(url,type,hash,signal){
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal});
  if(!response.ok)throw Error('download');
  const blob=await response.blob();
  await verified(blob,hash);
  return URL.createObjectURL(blob.slice(0,blob.size,type));
 }
 function weightURL(ref){
  return 'https://huggingface.co/'+ref.repo+'/resolve/'+ref.rev+'/'+ref.file+'?download=true';
 }
 async function predict(ref,file,prompts,progress,signal){
  if(!crypto.subtle||!window.WebAssembly||!window.Worker)throw Error('unsupported');
  if(!file){
   progress('download');
   const response=await fetch(weightURL(ref),{credentials:'omit',referrerPolicy:'no-referrer',signal});
   if(!response.ok)throw Error('download');
   const reader=response.body.getReader(),chunks=[];
   let size=0,percent=-1;
   for(;;){
    const {value,done}=await reader.read();if(done)break;
    size+=value.length;
    if(size>ref.size){await reader.cancel();throw Error('checksum')}
    chunks.push(value);
    const pct=Math.floor(size*100/ref.size);
    if(pct!==percent){progress(pct+'%');percent=pct}
   }
   file=new Blob(chunks);chunks.length=0;
  }
  if(file.size!==ref.size)throw Error('checksum');
  progress('verify');await verified(file,ref.sha);
  let js,wasm,engine;
  try{
   signal.throwIfAborted();progress('prepare');
   js=await load(root+'index.min.js','text/javascript','61a88f1adb86a9d3ac52ecd3b5a58112dc79f9709fe24456e8ffe03c33f7f8dd',signal);
   wasm=await load(root+'single-thread/wllama.wasm','application/wasm','6e7f8b4459ec30f30a8c5b0f6f4fa6fe2bbf313289b021f6c1d670bde0d38c85',signal);
   const {Wllama}=await import(js);
   const noop=()=>{};
   engine=new Wllama({'single-thread/wllama.wasm':wasm},{logger:{log:noop,debug:noop,error:noop,warn:noop}});
   await engine.loadModel([file],{n_ctx:2048,n_batch:128,n_threads:1,seed:42});
   const answers=[];
   for(const [i,prompt] of prompts.entries()){
    signal.throwIfAborted();progress(i);
    const text=await engine.createChatCompletion([{role:'user',content:prompt}],{nPredict:1,useCache:false,sampling:{temp:0,grammar:'root ::= "Yes" | "No"'},abortSignal:signal});
    answers.push(({YES:'Y',NO:'N'})[text.trim().toUpperCase()]||'INVALID');
   }
   return answers;
  }finally{
   if(engine)await engine.exit().catch(()=>{});
   if(js)URL.revokeObjectURL(js);if(wasm)URL.revokeObjectURL(wasm);
  }
 }
 return {predict,weightURL};
})();
