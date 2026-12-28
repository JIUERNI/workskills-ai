'use strict';
function createWorkflows(){
 const deep=Pairing.flows.find(f=>f.id===param.get('workflow'));
 let kind=deep?'flows':['flows','skills','guides'].includes(param.get('kind'))?param.get('kind'):'all';
 let mode=spaces.mode,filter='',cost='',agentFilter='',offset=0,last='',opened=false;
 const active=()=>kind==='flows',lang=()=>zh?'zh':'en';
 const types={all:'All|全部',skills:'Skills|技能',flows:'Workflows|工作流',guides:'Guides|指南'};
 function changeKind(next,reset=false){
  kind=next;bookmarksOnly=false;offset=0;
  if(reset){el('q').value='';group=-1;filter=cost=agentFilter=''}
  el('automatic').checked=el('ours').checked=false;
  const url=new URL(location.href);
  if(next==='all')url.searchParams.delete('kind');else url.searchParams.set('kind',next);
  for(const p of ['workflow','skill','customize','pair','agent'])url.searchParams.delete(p);
  if(reset){url.searchParams.delete('topic');url.searchParams.delete('pin')}
  url.searchParams.set('mode',spaces.mode);url.searchParams.set('lang',lang());url.hash=next==='all'&&reset?'toolDock':'browse';
  history.replaceState(null,'',url);draw();
  if(url.hash==='#toolDock')el('toolDock').scrollIntoView({block:'center'});else jump();
 }
 function agentLabel(id){return t(Pairing.agents[id][0])}
 const openAgents=()=>{el('customize').click();const section=el('agentChoices');section.scrollIntoView({block:'center'});section.querySelector('button').focus({preventScroll:true})};
 function prepare(){
  if(mode!==spaces.mode){mode=spaces.mode;filter=cost=agentFilter='';offset=0}
  if(agentFilter&&(!spaces.settings.agents.length||agentFilter!=='mine'&&!spaces.settings.agents.includes(agentFilter)))agentFilter='';
  const flows=active();
  el('backDesk').onclick=()=>changeKind('all',true);
  el('quickLink').hidden=spaces.life;
  el('quickLink').href='#toolDock';
  el('fieldTest').hidden=spaces.life;
  if(el('reviewLink')){el('reviewLink').hidden=spaces.life;el('reviewLink').href=lang()+'/review-board/';}
  el('fieldTest').href=lang()+'/field-test/';
  el('runPrice').hidden=spaces.life||!el('toolDock').querySelector('[data-group="0"]');
  el('runPrice').href=RunUI.root()+'price-check/';
  el('runBoard').href=RunUI.root()+'runs/'+(spaces.life?'?mode=life':'');
  for(const b of el('tabs').children){
   const n=Number(b.dataset.group);
   b.hidden=flows&&n>=0&&group!==n&&!Pairing.flows.some(f=>f.group===n);
  }
  el('browseLabel').textContent=t(spaces.life?(flows?'Life workflows|生活工作流':'Life & hobbies|生活灵感'):(flows?'Work workflows|办公工作流':'Work skills|办公技能'));
  for(const node of [document.querySelector('#browse .sorting'),document.querySelector('#browse .line'),el('saved'),el('compare')])node.hidden=flows;
  el('flowOptions').hidden=!flows;
  el('flowList').hidden=!flows;
  el('cards').hidden=flows;
  el('typeStrip').replaceChildren();
  for(const [value,label] of Object.entries(types)){
   const b=button(el('typeStrip'),label,()=>changeKind(value));
   b.dataset.kind=value;b.setAttribute('aria-pressed',kind===value);
  }
  const ids=spaces.settings.agents;
  const ag=el('agentShortcut');
  ag.textContent=ids.length?agentLabel(ids[0])+(ids.length===1?'':' +'+(ids.length-1))+' ▾':t('Choose agents|常用助手');
  ag.onclick=openAgents;
  el('heroFlows').textContent=t('Workflows|工作流');
  el('heroFlows').onclick=e=>{e.preventDefault();changeKind('flows',true)};
  if(!flows)return;
  function options(id,choices,value,fn){
   const select=el(id);select.replaceChildren();
   for(const [v,n] of choices){const o=tag(select,'option',t(n));o.value=v}
   select.value=value;select.onchange=()=>{fn(select.value);draw()};
  }
  options('flowPlatform',[['','All tools|全部平台'],...[...new Set(Pairing.flows.filter(spaces.own).map(f=>f.platform))].map(x=>[x,x])],filter,x=>filter=x);
  options('flowCost',[['','All requirements|全部条件'],...Object.entries(Pairing.costs)],cost,x=>cost=x);
  options('flowAgent',[['','All assistant roles|全部 Agent'],...(ids.length?[['mine','My agents|只看常用'],...ids.map(id=>[id,Pairing.agents[id][0]])]:[['setup','Choose agents…|去设置常用…']])],agentFilter,x=>{if(x==='setup'){el('flowAgent').value='';openAgents()}else agentFilter=x});
  el('flowHelp').textContent=t('Agent filters match the helper’s role. Run templates separately in their own tool.|按 Agent 适合帮忙的步骤筛选。工作流需另在对应平台运行。');
 }
 function rank(q,hits){
  const p=spaces.settings;
  const ids=active()&&agentFilter&&agentFilter!=='mine'?[agentFilter]:p.agents;
  const matches=Pairing.rank(spaces.pool(),q,{
   mode:spaces.mode,group,topics:p.topics,keywords:p.keywords,pins:spaces.pins(),
   agents:ids,only:active()&&!!agentFilter,hidden:q?[]:p.hidden,saved:p.learn?[...saved]:[],
   platform:active()?filter:'',cost:active()?cost:'',scores:Object.fromEntries(hits.map(h=>[h.item.id,h.score]))
  });
  if(!q&&!spaces.life){
   const picks=WorkProfile.picks(p.job);
   const order=r=>picks.includes(r.flow.id)?picks.indexOf(r.flow.id):Infinity;
   if(picks.length)matches.sort((a,b)=>order(a)-order(b));
  }
  return matches;
 }
 function drawFlows(q,hits){
  prepare();
  const direct=el('directTool');direct.replaceChildren();direct.hidden=true;
  const box=el('combo'),list=el('flowList');box.replaceChildren();list.replaceChildren();box.hidden=true;
  if(!active()&&(kind!=='all'||bookmarksOnly||el('automatic').checked||sort!=='match'&&!q))return 0;
  const action=q&&!spaces.life&&kind==='all'&&[-1,0,1].includes(group)&&!bookmarksOnly&&!el('automatic').checked?directAction(q):null;
  if(action){
   direct.hidden=false;
   const url=lang()+'/'+action.path;
   tag(direct,'a',t(action.label)+' →','button primary').href=url;
   if(action.sample)tag(direct,'a',t('Run 4 examples|试算 4 笔示例'),'sampleLink').href=url+'?demo=1';
   tag(direct,'span',t(action.note));
  }
  if(!active()&&el('ours').checked)return 0;
  const results=rank(q,hits);
  if(active()){
   el('count').textContent=results.length+(zh?' 个':'');
   el('more').hidden=true;
   for(const result of results)card(list,result,q);
   RunUI.refresh();
   if(!results.length){
    const empty=tag(list,'div','','empty');
    tag(empty,'h3',t('No matching workflows|没有符合条件的工作流'));
    button(empty,'Show all workflows|清空条件看全部',()=>changeKind('flows',true),'primary');
    if(q)button(empty,'Search skills too|也搜搜技能',()=>changeKind('all'));
   }
  }else if(results.length){
   const key=[q,spaces.mode,group,spaces.settings.job.role,spaces.settings.job.task].join('/');
   if(key!==last){offset=0;last=key}
   box.hidden=false;
   const r=results[offset%results.length],f=r.flow;
   const body=tag(box,'div','','pairText');
   tag(body,'small',t('Skill + Workflow|技能 + 工作流')+' · '+(r.agent?agentLabel(r.agent)+' + ':'')+f.platform+' · '+t(Pairing.costs[f.cost]));
   tag(body,'h3',t(f.title));
   if(q&&r.hit.length)tag(body,'small',t('Matched · |匹配依据 · ')+r.hit.slice(0,3).join(' / '));
   tag(body,'p',t(r.skill.title)+' → '+t(f.output));
   RunUI.badge(body,{flow:f.id,skill:r.skill.id});RunUI.refresh();
   const actions=tag(box,'div','','pairButtons');
   button(actions,'See steps|看组合步骤',()=>detail(r,q),'primary');
   if(results.length>1)button(actions,'Another|换一组',()=>{offset++;drawFlows(q,hits)},'link');
  }
  return results.length;
 }
 function card(list,r,q){
  const f=r.flow,card=tag(list,'article','','flowCard');
  const top=tag(card,'div','','flowMeta');
  tag(top,'b',f.platform);tag(top,'span',t(Pairing.costs[f.cost]));
  const title=tag(card,'h3'),a=tag(title,'a',t(f.title));a.href=share(f,r);
  a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();detail(r,q)}};
  tag(card,'p',t(f.output));tag(card,'div',(r.agent?agentLabel(r.agent)+' · ':'')+t('Pair with |搭配 ')+t(r.skill.title),'pairedSkill');
  RunUI.badge(card,{flow:f.id,skill:r.skill.id});
  const foot=tag(card,'div','','foot');
  tag(foot,'span',t(groups[f.group]));
  button(foot,'View steps →|看步骤 →',()=>detail(r,q),'link');
 }
 function share(f,state){
  const url=new URL(location.pathname,location.origin);
  url.search=new URLSearchParams({lang:lang(),mode:Atlas.space(f),kind:'flows',workflow:f.id});if(state){url.searchParams.set('pair',state.skill.id);url.searchParams.set('agent',state.agent||'')}url.hash='browse';return url.href;
 }
 function detail(r,q){
  const f=r.flow,body=openPanel(t(f.title));body.classList.add('flowDetail');
  const label=tag(body,'div','','flowMeta');tag(label,'b',f.platform);tag(label,'span',t(Pairing.costs[f.cost]));
  tag(body,'p',t(f.notes),'flowNotice');
  if(r.hit.length)tag(body,'small',t('Matched terms · |匹配词 · ')+r.hit.slice(0,4).join(' / '));
  const choice=tag(body,'div','','flowRoute');
  function selector(label,opts,current,apply){
   const row=tag(choice,'label',t(label)),s=tag(row,'select');
   for(const [id,title] of opts){const o=tag(s,'option',title);o.value=id}
   s.value=current;s.onchange=()=>apply(s.value);
  }
  const state={...r};
  const log=tag(body,'div');
  const plan=tag(body,'div');
  const tools=tag(body,'div','','actions');
  const agents=spaces.settings.agents;
  const ordered=[...new Set([...agents,...Object.keys(Pairing.agents)])];
  selector('Assistant|交给谁帮忙',[['',t('Any assistant|通用提示词')],...ordered.map(id=>[id,agentLabel(id)+(agents.includes(id)?' ★':'')])],r.agent||'',id=>{state.agent=id;render()});
  if(r.related.length>1)selector('Skill|搭配技能',r.related.map(x=>[x.id,t(x.title)]),r.skill.id,id=>{state.skill=r.related.find(x=>x.id===id);render()});
  function render(){
   plan.replaceChildren();tools.replaceChildren();log.replaceChildren();
   RunUI.mount(log,{flow:f.id,skill:state.skill.id,agent:state.agent});
   const first=tag(plan,'section');
   tag(first,'h3',t('1 · Prepare with |① 准备材料 · ')+t(state.skill.title));
   tag(first,'p',t(f.input));link(first,'Open skill ↗|查看搭配技能 ↗',guideURL(state.skill),'link');
   if(state.agent&&!Pairing.fits(state.agent,f))tag(first,'small',t('Outside the recommended role. Check this assistant’s capabilities first.|这个助手不在该步骤的建议名单里，请先确认它能处理这类材料。'));
   if(state.agent)tag(first,'p',agentLabel(state.agent)+' · '+t(Pairing.handoff(state.agent)));
   tag(plan,'h3',t('2 · Run in |② 打开平台 · ')+f.platform);
   tag(plan,'p',t(f.output));link(plan,'Template by '+f.author+' ↗|查看原模板 · '+f.author+' ↗',f.url,'link');
   if(f.file)link(plan,'Template file ↗|原始文件 ↗',f.file,'link');
   tag(plan,'h3',t('3 · Check the result|③ 先做一次小测试'));tag(plan,'p',t(f.check));
   const d=tag(plan,'details','','flowPrompt');
   tag(d,'summary',t('Preview assistant instructions|预览给助手的任务单')+' · '+t(Pairing.roles[f.role]));
   const text=Pairing.prompt(state,q,zh);tag(d,'pre',text);
   const copy=async(b,s)=>{try{await navigator.clipboard.writeText(s);b.textContent=t('Copied|已复制')}catch{window.prompt(t('Copy manually|请手动复制'),s)}};
   const b=button(tools,state.agent?'Copy for '+agentLabel(state.agent)+'|复制给 '+agentLabel(state.agent):'Copy task|复制任务单',()=>copy(b,text),'primary');
   const l=button(tools,'Copy link|复制链接',()=>copy(l,share(f,state)));
   tag(plan,'small',t('A suggested handoff, not an integration. Templates are reviewed from public materials and have not been run here. Check permissions before import.|助手只负责帮你准备和复核，不会自动连接平台。外部模板经资料核对，未在本站运行。导入前请检查权限。'));
  }
  render();
  if(typeof flowTrial==='function')flowTrial(body,f.id);
  panel.addEventListener('close',()=>{
   body.classList.remove('flowDetail');
   const u=new URL(location.href);for(const k of ['workflow','pair','agent'])u.searchParams.delete(k);history.replaceState(null,'',u)
  },{once:true});
 }
 function openLinked(){
  if(!deep||opened||!spaces.own(deep))return;
  const r=Pairing.rank(spaces.pool(),'',{agents:spaces.settings.agents}).find(x=>x.flow.id===deep.id);
  if(r){
   r.skill=r.related.find(s=>s.id===param.get('pair'))||r.skill;
   if(param.has('agent'))r.agent=Pairing.cleanAgents([param.get('agent')])[0]||'';
   opened=true;detail(r,'')
  }
 }
 return {draw:drawFlows,openLinked,active,kind:()=>kind,all:()=>changeKind('all')};
}
