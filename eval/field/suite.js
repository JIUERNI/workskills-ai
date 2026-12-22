'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const cases=require('./cases');
const version='field-100-v1',hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const hint='复核步骤：先确定判断对象和适用条件，再核对数量、单位、时点与边界。不要把“至少”和“超过”混用。';
const rows=[];
for(const c of cases){
 for(const [key,value] of [['Y',c.yes],['N',c.no]]){
  const question=c.prompt.replace('@',String(value));
  const qid=hash(version+question).slice(0,12);
  for(const mode of ['direct','checklist']){
   const prompt='仅按题目给出的规则判断。'+(mode==='checklist'?hint:'')+'正确或符合请回答 Yes，否则回答 No。只输出 Yes 或 No。\n'+question;
   rows.push({id:qid+'-'+mode[0],caseId:c.id,mode,expected:key,question,prompt});
  }
 }
}
rows.sort((a,b)=>Buffer.compare(Buffer.from(hash(a.id)),Buffer.from(hash(b.id))));
const blind=rows.map(({id,prompt})=>({id,prompt}));
const digest=hash(JSON.stringify(blind));
const keyDigest=hash(JSON.stringify(rows));
const dir=path.resolve(__dirname,'../../docs/field');
if(require.main===module){
 const out=process.argv[2];if(!out)throw Error('Supply new output path');
 fs.writeFileSync(out,JSON.stringify({version,digest,rows:blind}),{flag:'wx'});
}
module.exports={version,hint,rows,blind,cases,dir,hash,digest,keyDigest};
