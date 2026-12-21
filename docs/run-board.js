'use strict';
(()=>{
 const R=PairRuns,{tr,node,btn,link,summary,amount,duration,publish,url,load}=RunUI,$=id=>document.getElementById(id);
 const mode=new URLSearchParams(location.search).get('mode')==='life'?'life':'work';
 const names=new Map([...$('skillNames').options].map(x=>[x.value,x.text]));
 const filter=$('agentRuns'),box=$('runRows');
 const agent=id=>id?tr(Pairing.agents[id][0]):tr('No agent specified|未指定助手');
 filter.add(new Option(tr('All assistants|全部助手'),'*'));
 for(const id of ['',...Object.keys(Pairing.agents)])filter.add(new Option(agent(id),id));
 let mine=location.hash==='#mine',shared=null;
 $('tryPrice').hidden=mode!=='work';
 $('runBrowse').href=$('runBrowse').href.replace('mode=work','mode='+mode);
 function render(){
  $('communityRuns').setAttribute('aria-pressed',!mine);$('privateRuns').setAttribute('aria-pressed',mine);
  box.replaceChildren();
  if(!mine&&!shared){
   node(box,'p',tr(shared===null?'Reading GitHub reports…|正在读取 GitHub 反馈…':'Public data unavailable. You can still view this device.|暂时无法读取公开数据，仍可查看本机记录。'));
   return;
  }
  const groups=new Map();
  const local=R.history();
  for(const r of mine?local:shared){
   const f=R.flows.find(x=>x.id===r.flow);
   if(Atlas.space(f)!==mode||filter.value!=='*'&&filter.value!==r.agent)continue;
   if(!groups.has(R.key(r)))groups.set(R.key(r),{f,rows:[]});
   groups.get(R.key(r)).rows.push(r);
  }
  if(!groups.size){
   const empty=node(box,'div','','runEmpty');
   node(empty,'h2',tr(filter.value!=='*'?'No matching records|没有符合条件的记录':mine?'No local records yet|本机还没有记录':'No public reports yet|暂无公开反馈'));
   node(empty,'p',tr('Open a workflow and select “Record a real attempt”. Save your result after checking the output.|打开工作流，点“记录实际使用结果”。核对输出后，即可保存结果。'));
  }
  for(const {f,rows} of groups.values()){
   const card=node(box,'section','','reading');
   const r=rows[0];
   node(card,'small',f.platform+' · '+(names.get(r.skill)||r.skill));node(card,'h2',tr(f.title));
   summary(card,rows);link(card,'Open combination ↗|打开组合 ↗',url({...r,agent:filter.value==='*'?'':filter.value}));
   const list=node(card,'details');node(list,'summary',tr('Records · |查看记录 · ')+rows.length);
   for(const x of rows){
    const row=node(list,'div','','runRow');
    node(row,'div',[agent(x.agent),tr(x.outcome==='worked'?'Passed|成功':'Failed|未成功'),duration(x.seconds),x.cents===null?'—':amount(x.cents,x.unit)].join(' · '));
    if(!mine)link(row,'GitHub #'+x.number+' ↗','https://github.com/JIUERNI/workskills-ai/issues/'+x.number);
    else{
     node(row,'small',new Date(x.at).toLocaleString());
     btn(row,'Delete locally|本机删除',()=>{
      if(!confirm(tr('Delete this local record?|删除这条本机记录？')))return;
      try{const entries=R.history(),i=entries.findIndex(y=>y.at===x.at&&R.key(y)===R.key(x));if(i>=0)entries.splice(i,1);R.save(entries);render()}
      catch{alert(tr('Unable to delete.|删除失败。'))}
     });
     publish(row,x);
    }
   }
  }
 }
 function tab(local){mine=local;history.replaceState(null,'',location.pathname+location.search+(local?'#mine':''));render()}
 $('communityRuns').onclick=()=>tab(false);$('privateRuns').onclick=()=>tab(true);
 filter.onchange=render;window.addEventListener('storage',render);window.addEventListener('pageshow',render);
 render();load().then(rows=>{shared=rows;if(!mine)render()});
})();
