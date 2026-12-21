'use strict';
function rankRequests(issues){
  const out=new Map();
  for(const i of issues){
    if(i.pull_request||i.state!=='open'||!Number.isSafeInteger(i.number)||i.number<1)continue;
    if(typeof i.title!=='string'||!/^\[request\]\s*\S/i.test(i.title))continue;
    const title=i.title.replace(/^\[request\]\s*/i,'').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,140);
    const votes=Math.max(0,Number(i.reactions?.['+1'])||0);
    out.set(i.number,{number:i.number,title,votes,comments:Math.max(0,Number(i.comments)||0)});
  }
  return [...out.values()].sort((a,b)=>b.votes-a.votes||b.comments-a.comments||b.number-a.number).slice(0,10);
}
if(typeof module!=='undefined')module.exports={rankRequests};
