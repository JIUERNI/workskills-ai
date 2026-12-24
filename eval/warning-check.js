'use strict';
// Separate from the rotating daily benchmark. One question per unique five-row sheet.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {fields}=require('./work'),{local}=require('./collect'),models=require('./models.json');
const version='risk-check-v1';
const file=path.join(__dirname,'../docs/data/risk-check.json');
function tasks(){
 const out=[];
 for(const [job,[head,question]] of Object.entries(fields)){
  const check=require('../skills/'+job+'/scripts/check');
  for(let i=0;i<32;i++){
   const at=(i*3+1)%5,values=[],id='check-'+job+'-'+(i+1);
   let expected;
   for(let j=0;j<5;j++){
    const key='R'+(j+1),v=5*i+j;
    const yes=j===at?(i%4===1||i%4===2):((v*7+3)%9<4);
    const gap=1+v%5,d=yes?(i%3===1?gap:0):-gap;
    const n=12+(v*13)%91,p=137+v*11,ctr=2+(v*7)%16,base=8+v%15;
    const row={
     'quote-math':[n,p,n*p+(yes?0:(v%2?gap:-gap))],
     'stock-gap':[p+n,n,p-d],
     'reply-deadline':[p,p+n-d,n],
     'click-target':[base*ctr+d,100*base,ctr]
    }[job];
    values.push([key,...row].join(','));
    if(j===at)expected=yes?'Y':'N';
   }
   const csv=[head,...values].join('\n'),claim='For row R'+(at+1)+', '+question[0].toLowerCase()+question.slice(1);
   const arms={direct:csv,[job]:check(csv)};
   for(const mode of Object.keys(arms)){
    const prompt='Use the supplied records. Answer Yes or No.\n'+arms[mode]+'\n'+claim+'\nAnswer:';
    out.push({job,id,claim,mode,expected,prompt});
   }
  }
 }
 const rank=x=>crypto.createHash('sha256').update(x.id+'/'+x.mode).digest('hex');
 return out.sort((a,b)=>rank(a).localeCompare(rank(b),'en'));
}
const digest=rows=>crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
function verify(report,rows=tasks()){
 if(report.version!==version||report.digest!==digest(rows)||report.runs.length!==models.length)throw Error('Wrong test or incomplete runs');
 report.runs.forEach((r,i)=>{
  if(r.model!==models[i].name||r.sha!==models[i].sha||!Number.isFinite(Date.parse(r.completed))||r.answers.length!==rows.length||
   r.answers.some(([a,ms,n])=>!['Y','N','INVALID'].includes(a)||!Number.isFinite(ms)||ms<0||!Number.isInteger(n)||n<1||n>=2048))throw Error('Invalid model result');
 });
 return report;
}
async function collect(cache){
 if(fs.existsSync(file))throw Error('Already recorded. Keep the original run.');
 const rows=tasks(),runs=await local(cache,{rows,version});
 const report=verify({version,digest:digest(rows),runs},rows);
 fs.writeFileSync(file,JSON.stringify(report)+'\n',{flag:'wx'});
}
module.exports={tasks,verify,version};
if(require.main===module)collect(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
