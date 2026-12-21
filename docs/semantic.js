// Loads only when the visitor opts in. No external inference endpoint.
let encoder, corpus;
async function init(texts) {
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js');
  env.allowLocalModels=false;
  env.backends.onnx.wasm.numThreads=1;
  encoder=await pipeline('feature-extraction','Xenova/paraphrase-multilingual-MiniLM-L12-v2',{
    revision:'2c4055b12046f11709e9df2c122e59ffbdc2f900',device:'wasm',dtype:'q8',
    progress_callback:p=>{
      if(p.status==='progress'&&p.file.endsWith('.onnx'))postMessage({progress:Math.round(p.progress)});
    }
  });
  corpus=[];
  for(let i=0;i<texts.length;i+=6){
    const vector=await encoder(texts.slice(i,i+6),{pooling:'mean',normalize:true});
    corpus.push(...vector.tolist());
    postMessage({index:corpus.length,total:texts.length});
  }
  postMessage({ready:true});
}
let queue=Promise.resolve();
onmessage=({data})=>{
  queue=queue.then(async()=>{
    if(data.texts)return init(data.texts);
    const result=await encoder(data.parts,{pooling:'mean',normalize:true});
    const scores=result.tolist().map(vector=>corpus.map(v=>v.reduce((sum,x,i)=>sum+x*vector[i],0)));
    postMessage({id:data.id,scores});
  }).catch(e=>postMessage({error:e.message}));
};
