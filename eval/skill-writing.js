'use strict';
const fs=require('node:fs'),path=require('node:path');
const {sets,extra,rules}=require('./skill-choice');
const cases=[
 ['周五16点停止报名，名额20个。',[/周五/,/16/,/20/,/报名/]],
 ['订单满80元免运费，不满收6元。',[/80/,/6/,/免/,/运费|包邮/]],
 ['表单只接受PDF，文件上限12MB。',[/PDF/i,/12\s*MB/i,/只|仅/]],
 ['导出暂停，预计14点恢复，时间未确定。',[/导出/,/14/,/预计|可能|暂定|不确定|未确定/]],
 ['原价79元，活动价49元，仅限周三。',[/原价.{0,4}79/,/49/,/周三/,/仅|只/]],
 ['试用期7天，结束后不会自动扣费。',[/7/,/试用/,/结束后|到期后|期满后/,/自动/,/不.{0,4}扣费|无.{0,2}扣费/]]
];
const variants=['direct','speak-plainly','taste-copywriting'];
function pass(i,text){
 return typeof text==='string'&&text.trim().length>0&&[...text.trim()].length<=32&&!/[\r\n]/.test(text.trim())&&
  cases[i][1].every(re=>re.test(text))&&!/保证|绝对|百分之百|永久|立即抢购/.test(text);
}
async function main(){
 const [cache,binary,out]=process.argv.slice(2);
 if(!out||fs.existsSync(out))throw Error('Use model folder, binary and fresh output');
 const blocks=['',await rules(sets[1]),await rules(extra[1])];
 const rows=cases.flatMap(([s],i)=>[0,1,2].map(n=>{
  const j=(n+i)%3;
  return {i,j,prompt:(j?blocks[j]+'\n\n':'')+'把下面的事实写成一行中文网页提示，最多32个字符。保留全部条件和阿拉伯数字，不编造承诺。只输出提示正文。\n'+s};
 }));
 const [run]=await require('./kobold-choice')(cache,binary,rows,true);
 const results=rows.map(({i,j},k)=>({i,variant:variants[j],text:run.answers[k][0],ms:run.answers[k][1],ok:pass(i,run.answers[k][0])}));
 fs.writeFileSync(out,JSON.stringify({runtime:path.basename(binary)==='llama-server.exe'?'llama.cpp b13566':'KoboldCpp 1.127',model:run.model,sha:run.sha,completed:run.completed,results})+'\n',{flag:'wx'});
}
module.exports={cases,variants,pass};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
