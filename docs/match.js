'use strict';
function rankSkills(items,query,group=-1,own=false){
  const q=query.normalize('NFKC').toLowerCase().trim();
  const words=new Set(q.match(/[a-z0-9]+/g)||[]);
  const hits=[];
  for(const item of items){
    if(group!==-1&&item.group!==group || own&&item.repo!=='JIUERNI/order-check')continue;
    const tags=new Set((item.terms+' '+item.title.split('|')[0]+' '+item.id.replaceAll('-',' ')+' '+item.repo.split('/')[0]).toLowerCase().split(/\s+/));
    const matched=[...tags].filter(k=>k&&(/[\u3400-\u9fff]/.test(k)?q.includes(k):words.has(k)));
    let score=matched.reduce((n,k)=>n+Math.min(5,k.length),0);
    if(q&&(item.id.includes(q)||item.title.toLowerCase().includes(q)||item.repo.toLowerCase().includes(q)))score+=15;
    if(!q||score)hits.push({item,score,matched});
  }
  return hits.sort((a,b)=>b.score-a.score);
}
if(typeof module!=='undefined')module.exports=rankSkills;
