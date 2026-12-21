'use strict';
function topProjects(items,signals){
 if(!signals?.repos)return [];
 const groups=new Map();
 for(const item of items){
  if(item.manual||item.food)continue;
  const {activity,stars}=signals.repos[item.repo]||{};
  if(!Number.isSafeInteger(activity)||activity<=0)continue;
  if(!groups.has(item.repo))groups.set(item.repo,{repo:item.repo,activity,stars,items:[]});
  groups.get(item.repo).items.push(item);
 }
 return [...groups.values()].sort((a,b)=>b.activity-a.activity||b.stars-a.stars||a.repo.localeCompare(b.repo));
}
if(typeof module!=='undefined')module.exports=topProjects;
