'use strict';
const {fields}=require('./work');
const jobs=['quote-math','stock-gap','reply-deadline'];
const labels=['报价','库存','首响'], extra=['实算总额（分）','可用库存','实际耗时'];
const version='web-arithmetic-v1';
function cases(batch,j){
 if(![1,2].includes(batch)||!jobs[j])throw Error('Unknown batch');
 let seed=31079+batch*713+j*9721;
 function rng(max){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*max)}
 const yes=Array.from({length:24},(_,i)=>i<12);
 for(let i=23;i;i--){const k=rng(i+1);[yes[k],yes[i]]=[yes[i],yes[k]]}
 const job=jobs[j],check=require('../skills/'+job+'/scripts/check');
 return yes.map((ok,i)=>{
  const gap=1+rng(6),delta=ok?rng(4):-gap;
  const qty=17+rng(270),price=109+rng(6000),reserve=120+rng(3900),stock=reserve+300+rng(5000),start=rng(1240),limit=15+rng(135);
  const v=[[qty,price,qty*price+(ok?0:(rng(2)?gap:-gap))],[stock,reserve,stock-reserve-delta],[start,start+limit-delta,limit]][j];
  const id='B'+batch+'ABC'[j]+(i+1);
  const line=check(fields[job][0]+'\n'+[id,...v].join(','));
  const part=line.match(/: (?:calculated cents|available|elapsed minutes) (\d+),/);
  if(!part||!line.endsWith(ok?' Yes':' No'))throw Error('Skill mismatch '+id);
  return {id,v,part:Number(part[1]),expected:ok?'Y':'N'};
 });
}
function prompt(batch,aid){
 const instructions=['数量,单价分,报价总分。数量×单价等于报价总分吗','现存,预留,需求。现存减预留够满足需求吗（相等也够）','收到分钟,回复分钟,时限。回复减收到是否不超过时限'];
 const order=batch===1?[0,1,2]:[2,1,0];
 return '模拟业务核对，第'+batch+'批。独立逐条判断，是写Y，否写N。只输出12行，每行按原顺序写组号和连续6个大写字母，中间一个空格。不要表格、解释或代码。每组中分号分隔6笔，逗号分隔字段。'+
 order.map(j=>'\n'+'ABC'[j]+labels[j]+'，'+instructions[j]+'？'+(aid?'最后一列是核算工具给出的'+extra[j]+'，用它判断。':'')+
 [0,1,2,3].map(g=>'\n'+'ABC'[j]+(g+1)+' '+cases(batch,j).slice(6*g,6*g+6).map(r=>(aid?[...r.v,r.part]:r.v).join(',')).join(';')).join('')).join('');
}
function read(s,b){
 const lines=s.split('\n'),order=b===1?'ABC':'CBA';
 if(lines.length!==12||lines.some((line,i)=>!/^([ABC][1-4]) [YN]{6}$/.test(line)||!line.startsWith(order[Math.floor(i/4)]+(i%4+1))))throw Error('Invalid answer sheet');
 return lines.sort().map(line=>line.slice(3)).join('');
}
function groups(data=require('./web-arithmetic.json')){
 if(data.version!==version||data.date!=='2026-12-27')throw Error('Unexpected run');
 return ['doubao','deepseek'].flatMap(model=>{
  const sheets=data.answers[model];if(sheets.length!==4)throw Error('Expected four responses');
  const [d1,a1,a2,d2]=sheets.map((s,i)=>read(s,i<2?1:2));
  return jobs.map((job,j)=>{
   const records=[1,2].flatMap(b=>cases(b,j).map(({id,expected,v,part},i)=>{
    const k=j*24+i,before=(b===1?d1:d2)[k],after=(b===1?a1:a2)[k];
    const errors=x=>x===expected?[]:[x==='Y'?'falseYes':'falseNo'];
    return {date:data.date,id,batch:b,v,part,round:1,expected,before,after,old:errors(before),now:errors(after)};
   }));
   const title=['Quote totals|报价总额','Stock after reservations|扣除预留后的库存','First reply time|客服首响时限'][j];
   const name=['Calculated total|附实算金额','Available units|附可用库存','Elapsed minutes|附实际耗时'][j];
   return {model,source:'batch',suite:version,job,title,skill:'partial-'+job,name,records};
  });
 });
}
module.exports={cases,prompt,jobs,version,groups};
if(require.main===module){
 if(process.argv[2]==='prompt')console.log(prompt(Number(process.argv[3]),process.argv[4]==='aided'));
 else for(const g of groups()){
  const m=require('../docs/error-stats').measure;
  console.log(g.model,g.job,[g.records.slice(0,24),g.records.slice(24),g.records].map(rows=>{const x=m(rows);return [x.before,x.after,x.fixed,x.lost]}));
 }
}
