'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const run=require('./run'),known=require('./models.json'),work=require('./work');
const dir=path.resolve(__dirname,'../docs/data');
const hash=value=>crypto.createHash('sha256').update(value).digest('hex');
async function fingerprint(file){
 const h=crypto.createHash('sha256');
 for await(const piece of fs.createReadStream(file))h.update(piece);
 return h.digest('hex');
}
async function local(cache,pack){
 const server=path.resolve(cache,'runner/llama-server.exe');
 if(await fingerprint(server)!=='705addec1fa2396dcb40101ed5d460551258f602c0487874e82df142d97b1aed')throw Error('Use the verified local b13566 build');
 const runs=[];
 for(const ref of known){
  const model=[ref.file,'local-'+ref.file].map(s=>path.resolve(cache,s)).find(p=>fs.existsSync(p));
  if(!model||await fingerprint(model)!==ref.sha)throw Error('Check cached model '+ref.name);
  const out=path.join(cache,'work-'+crypto.randomUUID()+'.json');
  const r=await run({server,model,out,label:ref.name,revision:'b13566',device:'Vulkan1',hardware:'RTX 3050 Laptop 4 GB'},pack);
  if(r.sha256!==ref.sha)throw Error('Weights changed during run');
  runs.push({model:r.model,sha:r.sha256,completed:r.completedAt,answers:r.rows.map(x=>[x.answer,x.ms,x.tokens])});
  fs.unlinkSync(out);
  console.log(ref.name,pack.rows.length,'graded');
 }
 return runs;
}
function check(b){
 const rows=work.tasks(b.batch);
 if(b.version!==work.version||b.digest!==hash(JSON.stringify(rows))||b.runs.length!==known.length)throw Error('Incompatible prompts or models');
 for(const [i,r] of b.runs.entries()){
  if(r.model!==known[i].name||r.sha!==known[i].sha||!Number.isFinite(Date.parse(r.completed))||r.answers.length!==rows.length||
    r.answers.some(([a,m,t])=>!['Y','N','INVALID'].includes(a)||!Number.isFinite(m)||m<0||!Number.isInteger(t)||t<1||t>=2048))throw Error('Invalid run');
 }
 return rows;
}
function batches(){
 if(!fs.existsSync(dir))return [];
 return fs.readdirSync(dir).filter(x=>/^work-\d{4}-\d\d-\d\d\.json$/.test(x)).sort().map((file,i)=>{
  const b=JSON.parse(fs.readFileSync(path.join(dir,file)));
  if(b.batch!==i||file!=='work-'+b.date+'.json')throw Error('Batch gap or duplicate');
  check(b);return b;
 });
}
async function collect(cache){
 const date=new Date().toISOString().slice(0,10);
 const prior=batches(),batch=prior.length;
 if(prior.at(-1)?.date>=date){console.log('Already collected');return}
 const rows=work.tasks(batch),version=work.version;
 const b={version,date,batch,digest:hash(JSON.stringify(rows)),runs:await local(cache,{version,rows})};
 check(b);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'work-'+date+'.json'),JSON.stringify(b)+'\n',{flag:'wx'});
}
if(require.main===module)collect(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={local,batches,check};
