'use strict';
const fields={
  "quote-math": [
    "id,units,unit_cents,quoted_cents",
    "Does the quoted total match the unit price times the number of units?"
  ],
  "stock-gap": [
    "id,on_hand,reserved,demand",
    "Can available stock after reservations cover the new demand?"
  ],
  "reply-deadline": [
    "id,received_min,replied_min,limit_min",
    "Was the first reply on time (replied minus received minutes at most the limit)?"
  ],
  "click-target": [
    "id,clicks,impressions,target_pct",
    "Did the click-through rate reach the target percent (100 times clicks divided by impressions)?"
  ]
};
const brief=require('../skills/row-brief/scripts/check');
const version='work-v1';
function tasks(batch){
 if(!Number.isInteger(batch)||batch<0||batch>5000)throw Error('Unknown batch');
 const out=[];
 const noise=(n,m)=>parseInt(require('node:crypto').createHash('sha256').update(n).digest('hex').slice(0,8),16)%m;
 const start=batch===0?0:6+2*batch;
 for(const [job,[head,question]] of Object.entries(fields)){
  const check=require('../skills/'+job+'/scripts/check');
  for(let i=start;i<start+(batch?2:8);i++){
   const key=job+'-'+i,values=[],labels=[];
   const first=noise(job+Math.floor(i/2),2)===(i%2);
   const pos=noise(key+'p',4),other=(pos+1+noise(key+'b',3))%4;
   for(let j=0;j<4;j++){
    const rnd=(k,n)=>noise(key+'/'+j+k,n);
    const yes=j===pos?first:j===other?!first:!!rnd('ok',2);
    const gap=1+rnd('gap',6),d=yes?(rnd('eq',2)?0:gap):-gap;
    const a=rnd('a',50)+10,b=rnd('b',200)+20;
    const row={
     'quote-math':[a,b,a*b+(yes?0:(rnd('sign',2)?gap:-gap))],
     'stock-gap':[b+a,a,b-d],
     'reply-deadline':[b,b+a-d,a],
     'click-target':[a*10+d,1000,a]
    }[job];
    values.push(['ABCD'[j],...row].join(','));labels.push(yes);
   }
   const csv=[head,...values].join('\n');
   const modes={direct:csv,'row-brief':brief(csv),[job]:check(csv)};
   for(const [k,j] of [pos,other].entries()){
    const claim='For row '+('ABCD'[j])+', '+question[0].toLowerCase()+question.slice(1);
    const id=key+'-'+k;
    const order=Object.keys(modes),offset=(i+k)%3;
    for(const mode of order.slice(offset).concat(order.slice(0,offset))){
     const prompt='Use the supplied records. Answer Yes or No.\n'+modes[mode]+'\n'+claim+'\nAnswer:';
     out.push({job,id,claim,mode,expected:labels[j]?'Y':'N',prompt});
    }
   }
  }
 }
 return out;
}
module.exports={tasks,version,fields};
