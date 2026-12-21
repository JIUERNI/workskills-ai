'use strict';
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {parseArgs}=require('node:util');
const {tasks,version,summarize}=require('./tasks');
const known=require('./models.json');
function validate(run){
 const cases=tasks();
 if(run.version!==version||run.rows?.length!==cases.length)throw Error('Incomplete or incompatible report');
 for(const [i,{prompt,...item}] of cases.entries()){
  const row=run.rows[i];
  if(Object.entries(item).some(([k,v])=>row[k]!==v)||!['Y','N','INVALID'].includes(row.answer)||
     !Number.isFinite(row.ms)||row.ms<0||!(row.tokens===null||Number.isSafeInteger(row.tokens)&&row.tokens>=0))
   throw Error('Bad row '+i);
 }
 return Object.fromEntries(['direct','assisted'].map(mode=>[mode,summarize(run.rows.filter(x=>x.mode===mode))]));
}
function main(){
 const {values:v}=parseArgs({options:{server:{type:'string'},model:{type:'string',multiple:true},device:{type:'string'},out:{type:'string'},hardware:{type:'string'},revision:{type:'string'}}});
 if(!v.server||!v.out||!v.model?.length)throw Error('Provide --server PATH --out NEW_DIRECTORY and one or more --model FILE');
 fs.mkdirSync(v.out);
 const runs=[];
 for(const [i,file] of v.model.entries()){
  const dest=path.join(v.out,'run-'+(i+1)+'.json');
  const args=['--server',v.server,'--model',file,'--out',dest];
  for(const key of ['device','revision','hardware'])if(v[key])args.push('--'+key,v[key]);
  execFileSync(process.execPath,[path.join(__dirname,'run.js'),...args],{stdio:'inherit',windowsHide:true});
  const run=JSON.parse(fs.readFileSync(dest,'utf8'));
  const ref=known.find(m=>m.sha===run.sha256);
  if(ref)run.model=ref.name;
  if(runs.some(x=>x.sha256===run.sha256))throw Error('Duplicate model weights');
  run.stats=validate(run);
  runs.push(run);
 }
 fs.writeFileSync(path.join(v.out,'comparison.json'),JSON.stringify({version,runs},null,2)+'\n',{flag:'wx'});
 const summary=runs.flatMap(r=>Object.entries(r.stats).map(([mode,s])=>({model:r.model,mode,...s})));
 console.table(summary);
}
if(require.main===module)main();
module.exports={validate};
