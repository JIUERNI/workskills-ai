'use strict';
const el=id=>document.getElementById(id);
const param=new URLSearchParams(location.search);
let zh=param.has('lang')?param.get('lang')==='zh':navigator.language.startsWith('zh');
let group=Atlas.topics.findIndex(x=>x[0]===param.get("topic")),signals=null,db=null;
const sortKeys={match:'Overview|综合',activity:'Hot|最热',updated:'Latest|最新',downloads:'Downloads|下载量',stars:'Stars|Star 数',rec:'Recommended|推荐优先'};
let sort=Object.hasOwn(sortKeys,param.get('sort'))?param.get('sort'):'match';
const ownSkill=item=>['JIUERNI/order-check','JIUERNI/workskills-ai'].includes(item.repo);
const metadataFor=item=>Ranking.get(item,signals,db);
const countLabel=n=>n==null?'—':n.toLocaleString('en');
function ranks(){
 el('sorts').replaceChildren();
 for(const [key,name] of Object.entries(sortKeys)){
  const node=button(el('sorts'),name,()=>{
   sort=key;const u=new URL(location.href);u.searchParams.set('sort',key);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);draw();
  });
  node.dataset.sort=key;
 }
}
const chosen=new Set(),t=s=>s.split('|')[zh?1:0]??s;
const groups=Atlas.topics.map(x=>x[1]);
let visibleCount=24,previous='',bookmarksOnly=false,atlasError=false;
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('workskills:saved')||'[]'))}catch{}
el('more').onclick=()=>{visibleCount+=24;draw()};
el('saved').onclick=()=>{
 bookmarksOnly=!bookmarksOnly;
 if(bookmarksOnly)search('');else draw();
};
function favorite(item){
 const on=saved.has(item.id);
 if(on)saved.delete(item.id);else saved.add(item.id);
 try{localStorage.setItem('workskills:saved',JSON.stringify([...saved]))}
 catch{el('toast').textContent=t('Saved only until reload.|仅在本页暂存。');setTimeout(()=>el('toast').textContent='',2200)}
 draw();
}
const demo=()=>'order-check.html?lang='+(zh?'zh':'en');
const panel=el('panel');
const customIcons=new Map(Object.entries({
 'baoyu-comic':10,'visual-novel':8,'video-animatic':6,'video-beat-board':4,
 'po-confirmation-check':4,'quote-audit':2,'stock-gap':0,'quote-math':2,'supplier-quote-request':8,
 'reply-deadline':6,'click-target':7,'pdf-review':4,'draft-response':8,'slides':7
}));
function iconSprite(id){
 return !spaces.life&&[0,1,2,3,4,6,7,8,9,10,12].includes(id)?'studio/desk-icons.svg#i'+id:'studio/icons.svg#i'+id;
}
const icons=[0,4,8,7,10,10,8,3,1,7,4,1,6,4,8,10,10,10,11,5,3];
function tag(p,name,text='',cls=''){
  const n=document.createElement(name);n.textContent=text;n.className=cls;p.append(n);return n;
}
function button(p,s,fn,cls=''){
  const n=tag(p,'button',t(s),cls);n.onclick=fn;return n;
}
function link(p,s,href,cls='button'){
  const a=tag(p,'a',t(s),cls);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function source(item){return item.manual?guideURL(item):Atlas.url(item)}
function guideURL(item){
 if(item.atlas)return '?lang='+(zh?'zh':'en')+'&skill='+encodeURIComponent(item.id);
 return (zh?'zh/':'en/')+(item.manual?'methods/':'skills/')+item.id+'/';
}
function author(item){return ownSkill(item)?t('WorkSkills AI|WorkSkills AI'):item.repo.split('/')[0]}
function openPanel(title){
  el('heading').textContent=title;
  const body=el('detail');body.replaceChildren();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;return body;
}
function show(item){
  if(item.manual){location.assign(guideURL(item));return}
  const own=item.repo==='JIUERNI/order-check';
  const body=openPanel(t(item.title));
  link(body,author(item)+' / '+item.id+' ↗',source(item),'link');
  for(const [name,key] of [['Use for|适用需求','desc'],['Input|所需输入','input'],['Requirements|使用条件','needs'],['Limits|限制','limit']]){
    tag(body,'h3',t(name));tag(body,'p',t(item[key]));
  }
  if(item.proof)tag(body,'p',t(item.proof),'meta');
  if(!item.food)tag(body,'div',t(item.repo==='JIUERNI/workskills-ai'?'Run the sample locally or download the script.|可以直接在本页的技能指南里试算，也可下载脚本，在电脑上运行。':own?'First-party tool. Open the sample in your browser or use the installed skill.|我们做的订单核对工具。你可以直接在网页上试用，或装好技能后交给 AI 助手。':'Third-party listing based on the linked documentation. Review the source, license and permissions before installation. We have not run this skill.|我们按作者的说明整理了这份介绍，还没运行过这个技能。安装前请查看源码、许可和所需权限。'),'warning');
  const rights=sourceRights(item);
  if(rights.url)link(body,rights.label,rights.url,'link');
  tag(body,'p',metadata(item)+' · '+Ranking.reason(metadataFor(item),t),'meta');
  const actions=tag(body,'div','','actions');
  if(!item.atlas)link(actions,'Worked example ↗|看完整示例 ↗',guideURL(item));
  if(item.atlas)button(actions,'Copy link|复制链接',async()=>{const url=new URL(guideURL(item),location.href).href;try{await navigator.clipboard.writeText(url);el('heading').textContent=t('Link copied|链接已复制')}catch{window.prompt(t('Link|链接'),url)}});
  if(own){
    link(actions,'Try in browser ↗|在线试用 ↗',demo(),'button primary');
    link(actions,'Download skill|下载 Skill','https://github.com/JIUERNI/order-check/releases/latest/download/po-confirmation-check.zip');
  }
  link(actions,'Source guide ↗|原始说明 ↗',source(item));
  link(actions,'Project ↗|项目仓库 ↗','https://github.com/'+item.repo);
  if(item.food){link(actions,'Scale recipe|换算人数',(zh?'zh':'en')+'/methods/scale-recipe/','button primary');return}
  tag(body,'h3',t('Prompt for an agent with this skill installed|装好技能后，可以这样问'));
  const text=tag(body,'textarea');text.setAttribute('aria-label',t('Prompt|调用指令'));text.readOnly=true;
  text.value=(el('q').value.trim()?t('I need help with this task. |我想做这件事。')+el('q').value.trim()+'\n':'')+t('Use |请用 ')+item.id+t('. |。')+t(item.prompt);
  const btn=button(body,'Copy prompt|复制提示词',async()=>{
    try{await navigator.clipboard.writeText(text.value);btn.textContent=t('Copied ✓|已复制 ✓')}
    catch{text.focus();text.select();btn.textContent=t('Select and copy manually|已选中，请手动复制')}
  },'primary');
}
function compare(){
  const body=openPanel(t('Compare skills|技能对比'));
  const list=[...chosen];
  const wrap=tag(body,'div','','scroll'),table=tag(wrap,'table');
  for(const [label,fn] of [
    ['Skill',s=>t(s.title)],['Publisher|来源',author],['Use for|适用需求',s=>t(s.desc)],['Input|所需输入',s=>t(s.input)],
    ['Requirements|使用条件',s=>t(s.needs)],['Limits|限制',s=>t(s.limit)],['GitHub',metadata],['Recommendation|推荐理由',s=>Ranking.reason(metadataFor(s),t)],['Actions|操作',null]]){
    const row=tag(table,'tr');tag(row,'th',t(label));
    for(const s of list){const cell=tag(row,'td');if(fn)cell.textContent=fn(s);else button(cell,'View prompt →|查看指令 →',()=>show(s),'link')}
  }
  if(list.length>1){
   tag(body,'h3',t('Use together|一起用'));
   const plan=tag(body,'textarea');plan.readOnly=true;plan.setAttribute('aria-label',t('Combined prompt|组合提示词'));
   plan.value=[t('Goal (fill in): |我的目标（请补充） '),
    ...list.map((s,i)=>(i+1)+'. '+t(s.title)+' ('+s.id+') · '+t(s.prompt)+'\n'+new URL(guideURL(s),location.href).href),
    t('Pass each result to the next step. Flag missing tools or inputs. Ask before any installation, upload or external action.|把每一步的结果交给下一步。缺工具或资料请指出。安装、上传或对外操作前先问我。')].join('\n');
   const copy=button(body,'Copy workflow|复制组合提示词',async()=>{
    try{await navigator.clipboard.writeText(plan.value);copy.textContent=t('Copied|已复制')}
    catch{plan.select();copy.textContent=t('Selected · Copy manually|已选中，请手动复制')}
   },'primary');
  }
  button(body,'Clear selection|清空选择',()=>{chosen.clear();panel.close();draw()},'link');
}
const spaces=createSpaces(),linkMatches=createBookmarks(spaces),discovery=setupDiscovery(),workflowUI=createWorkflows();
let practiceOffset=0;
function daily(){
 const list=spaces.practice(),entry=list[practiceOffset%list.length];
 const offset=entry.done>0&&entry.done<3;
 const base=zh?'zh/':'en/';
 el('suggestReason').textContent=offset?t('Continue · |接着做 · ')+entry.done+'/3':t(entry.score>0?'For you|为你挑选':'Try today|今日练习');
 el('suggestTask').textContent=t(entry.x.title);
 el('tryIt').textContent=t(offset?'Resume →|继续 →':'Try it →|试一试 →');
 el('continueTask').href=base+'experience/'+entry.id+'/';
 el('trialGoal').href=base+(spaces.life?'join/?mode='+spaces.mode:'price-check/');
}
el('shuffleTask').onclick=()=>{practiceOffset++;daily()};
window.addEventListener('pageshow',()=>{if(el('tryDaily'))daily();RunUI.refresh()});
window.addEventListener('storage',RunUI.refresh);
function cardSummary(card,m,item){
 const box=tag(card,'div','','briefStats');
 const metricNames={stars:'Repo ★|仓库 ★',activity:'Repo · 7 days|仓库活跃 · 7 天',downloads:'Skill ZIP|技能下载',updated:'File updated|文件更新'};
 const chosen=Object.hasOwn(metricNames,sort)?sort:'';
 const keys=[...new Set([chosen,'stars','activity','downloads','updated'])].filter(k=>k&&(m[k]!=null||k===chosen)).slice(0,3);
 if(!keys.length){box.remove();return}
 for(const k of keys){
  const cell=tag(box,'div','',chosen===k?'featured':'');
  tag(cell,'span',t(metricNames[k]));
  tag(cell,'strong',m[k]==null?t('No data|暂无数据'):k==='updated'?m[k]:countLabel(m[k]));
 }
 if(m.repoDownloads!=null||m.updated&&!keys.includes('updated')){
  const details=tag(card,'details','','statsMore');
  tag(details,'summary',t('More stats|更多数据'));
  tag(details,'div',metadata(item),'meta stats');
 }
}
function shortcutURL(x){
 const lang=zh?'zh':'en';
 if(x.path.startsWith('../?'))return '?lang='+lang+'&'+x.path.slice(4);
 return lang+'/'+x.path;
}
function renderShortcuts(){
 const dock=el('toolDock');dock.replaceChildren();
 if(spaces.life)return;
 const rows=Shortcuts.pick(spaces.settings,starters.work);
 const hero=tag(dock,'div','','checkEntry'),rest=tag(dock,'div','','toolRow');
 const symbols={booking:6,'issue-board':0,'lead-clean':4,'meeting-note':6,sheet:4,slides:7,resume:12,'po-match':0,rfq:2,'stock-abc':0,delivery:6,'quote-shift':4,csat:8,'draft-response':3,'reply-deadline':6,'ticket-triage':0};
 for(const [i,x] of rows.entries()){
  const a=tag(i?rest:hero,'a');a.href=shortcutURL(x);a.dataset.group=x.group;a.dataset.shortcut=x.id;
  a.dataset.toolRoute=x.path;
  const pic=symbols[x.id]??icons[x.group]??4;
  a.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><use href="'+iconSprite(pic)+'"/></svg>';
  const body=tag(a,'span');
  tag(body,'b',t(x.title));tag(body,'small',t(x.note));
  if(x.query)a.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey)return;
   e.preventDefault();search(t(x.query));find();
  };
 }
 if(rows[0]?.id==='po-match'){
  const demo=tag(hero,'a',t('Run 4 examples|试算 4 笔示例'));
  demo.dataset.toolRoute='purchase-check/?demo=1';demo.href=shortcutURL(rows[0])+'?demo=1';
 }
 const prefs=spaces.settings;
 const topics=[...new Set([...prefs.topics,...rows.map(x=>x.group)])];
 const hints={...prefs,topics,keywords:[...prefs.keywords,...prefs.quick.map(i=>t(starters.work[i][0]))]};
 const bar=el('cxBar');bar.replaceChildren();
 tag(bar,'b',t('Skills & plugins|技能与插件'));
 const root=(zh?'zh/':'en/')+'extensions/';
 const sel=tag(bar,'select');sel.setAttribute('aria-label',t('Switch assistant|切换助手'));
 sel.add(new Option(t(prefs.agents.length?'My assistants|常用助手':'All assistants|全部助手'),''));
 for(const [id,name] of Object.entries(Extensions.platforms))sel.add(new Option(t(name),id));
 const show=()=>{
  for(const a of bar.querySelectorAll('a'))a.remove();
  const agents=sel.value?[sel.value]:prefs.agents;
  for(const x of Extensions.recommend({...hints,agents},Extensions.list,4)){
   const agent=agents.find(id=>x.agents.includes(id))||x.agents[0];
   const a=tag(bar,'a');a.href=root+'#'+x.id;a.title=t(x.needs);
   tag(a,'small',t(Extensions.platforms[agent])+(agent==='deepseek'&&x.type!=='integration'?' DSH':'')+' · '+t(Extensions.types[x.type]));
   tag(a,'span',t(x.headline));
  }
  if(!sel.value)tag(bar,'a',t('Skill tests ↗|热门技能实测 ↗')).href=root+'?filter=tested#skill-tests';
  if(Extensions.social.items.some(x=>!sel.value||x.agents.includes(sel.value)))
   tag(bar,'a',t('Trending & picks ↗|热门与社区选录 ↗')).href=root+'?filter=social'+(sel.value?'&agent='+sel.value:'');
  tag(bar,'a',t(sel.value?'More →|查看更多 →':'View all →|查看全部 →')).href=root+(sel.value?'?agent='+sel.value:'');
 };
 sel.onchange=show;show();
}
el('quickLink').onclick=e=>{
 e.preventDefault();
 const body=openPanel(t('Quick tools and guides|快捷工具与指南'));
 tag(body,'p',t('Choose a task. Workflows open a template with its requirements.|选择任务即可打开。工作流会先展示模板和使用条件。'));
 const root=tag(body,'div','','allShortcuts');
 for(const group of new Set(Shortcuts.list.map(x=>x.group))){
  const section=tag(root,'details');section.open=group===Shortcuts.pick(spaces.settings,starters.work)[0].group;
  tag(section,'summary',t(groups[group]));
  for(const x of Shortcuts.list.filter(x=>x.group===group)){
   const a=tag(section,'a',t(x.title));a.href=shortcutURL(x);
   tag(a,'small',t(x.note));
  }
 }
};
function extensionMatches(q,kind){
 const box=el('cxMatches'),bar=el('cxBar');
 const work=!spaces.life&&!bookmarksOnly&&!el('automatic').checked&&!el('ours').checked;
 bar.hidden=!work||!!q||group!==-1||kind!=='all';
 box.replaceChildren();box.hidden=true;
 if(!q||!work||!['all','skills'].includes(kind))return 0;
 const matches=Extensions.search(q).filter(x=>(kind==='all'||x.type==='skill')&&(group===-1||x.groups.includes(group)));
 if(!matches.length)return 0;
 box.hidden=false;
 const base=(zh?'zh/':'en/')+'extensions/';
 const agent=Extensions.parse(q).agent;
 tag(box,'b',t('Extensions & guides|扩展与指南')+' · '+matches.length);
 for(const x of Extensions.recommend(spaces.settings,matches,5)){
  const name=agent||spaces.settings.agents.find(id=>x.agents.includes(id))||x.agents[0];
  tag(box,'a',t(Extensions.platforms[name])+' · '+t(x.headline)).href=base+'#'+x.id;
 }
 tag(box,'a',t('All results →|查看全部 →')).href=base+'?q='+encodeURIComponent(q)+(kind==='skills'?'&type=skill':'');
 return matches.length;
}
function draw(){
  const q=el('q').value.trim();
  el('profileStart').hidden=spaces.life||!el('profileStart').childElementCount||!!q||bookmarksOnly||workflowUI.active()||group!==-1||(!spaces.settings.job.role&&!spaces.settings.job.task&&spaces.settings.job.dismissed);
  el('tryDaily').hidden=el('showcase').hidden=!!q||bookmarksOnly||workflowUI.active();
  if(!q&&!bookmarksOnly&&!workflowUI.active())daily();
  const kind=workflowUI.kind(),flowOnly=workflowUI.active();
  el('toolDock').hidden=spaces.life||!!q||bookmarksOnly||kind!=='all'||group!==-1||el('automatic').checked;
  const picks=extensionMatches(q,kind);
  const warningLink=el('warningsLink');
  if(warningLink){
   warningLink.hidden=spaces.life||(!bookmarksOnly&&!!q&&typeof WarningEngine!=='undefined'&&!!WarningEngine.detect(q));warningLink.href=(zh?'zh/':'en/')+'warnings/';
   if(typeof WorkWarnings!=='undefined')WorkWarnings.home(q,spaces.settings.agents,zh,spaces.life||bookmarksOnly);
  }
  const effect=el('compareSetup'),job=EffectMatch.intent(q);
  const matchedFlow=q&&!job&&!spaces.life?Pairing.rank(spaces.pool(),q,{mode:'work'})[0]?.flow:null;
  effect.hidden=spaces.life||!q||(!job&&!matchedFlow)||bookmarksOnly;
  if(!effect.hidden){
   const params=new URLSearchParams(job?{task:job}:{flow:matchedFlow.id});
   if(EffectMatch.free(q))params.set('priority','free');
   effect.href=(zh?'zh/':'en/')+'results/?'+params+'#fx';
   effect.textContent=job?t(EffectMatch.tasks[job])+t(' · Compare accuracy, time and cost →| · 比成功率、耗时和费用 →'):t(matchedFlow.title)+t(' · Compare options →| · 查看组合与费用 →');
  }
  const humanCount=directoryMatches(q)+linkMatches(q);
  if(kind!=='all'){el('relatedMethods').hidden=true;el('linkResults').hidden=true}
  const key=[spaces.mode,kind,q,group,bookmarksOnly,sort,el('automatic').checked,el('ours').checked].join('|');
  if(key!==previous){visibleCount=24;previous=key}
  el('saved').setAttribute('aria-pressed',bookmarksOnly);
  const pool=spaces.pool(),savedCount=pool.filter(x=>saved.has(x.id)).length;
  el('saved').textContent=(bookmarksOnly?'♥ ':'♡ ')+t('Saved|收藏')+(savedCount?' '+savedCount:'');
  const personal=!q&&!bookmarksOnly&&sort==='match';
  const all=pool.filter(x=>(kind!=='guides'||x.food||x.manual)&&(kind!=='skills'||!x.food&&!x.manual)&&(!personal||!spaces.muted(x))&&(!bookmarksOnly||saved.has(x.id))&&(!el('automatic').checked||x.auto));
  const ours=el('ours').checked;
  const scores=semanticResults(q);
  const combined=scores.length?Object.fromEntries(catalog.map(x=>[x.id,Math.max(...scores.map(s=>s[x.id]||0))])):null;
  const hits=Ranking.sort(rankSkills(all,q,group,ours,combined),sort,signals,db);
  if(!q&&sort==='match'&&!bookmarksOnly){
   const seen=new Map();
   const priority=new Map(hits.map(({item})=>{
    const key=item.manual?'methods':item.repo;
    const n=seen.get(key)||0;seen.set(key,n+1);
    const m=metadataFor(item);
    return [item,2*m.rec+Number(m.tested)+Number(item.manual)+Number(ownSkill(item))+(m.activity>0 ? .25 : 0)-Math.floor(n/2)*2];
   }));
   hits.sort((a,b)=>priority.get(b.item)-priority.get(a.item));
  }
  const reasons=personal?spaces.personalize(hits):new Map();
  const cross=el('otherSpace');cross.replaceChildren();cross.hidden=true;
  if(q&&!bookmarksOnly){
   const outside=rankSkills(catalog.filter(x=>!spaces.own(x)),q);
   if(outside.length&&(!hits.length||outside[0].score>hits[0].score)){
    cross.hidden=false;
    button(cross,spaces.life?'Search Work instead →|切到办公查看结果 →':'See more results →|查看其他分区的结果 →',()=>{spaces.change(spaces.life?'work':'life',q);jump()},'primary');
   }
  }
  for(const b of el('sorts').children)b.setAttribute('aria-pressed',b.dataset.sort===sort);
  renderPlan(kind==='all'&&q&&splitTasks(q).length>1?planFor(all,q,group,ours,scores):[]);
  el('cards').replaceChildren();
  el('compare').textContent=t('Compare|对比')+' ('+chosen.size+'/3)';
  el('compare').disabled=!chosen.size;
  el('compare').className=chosen.size?'primary':'';
  const agents=hits.filter(h=>!h.item.food&&!h.item.manual).length;
  el('count').textContent=agents+t(' skills| 个技能')+(hits.length>agents?' · '+(hits.length-agents)+t(' guides| 份指南'):'');
  [...el('tabs').children].forEach(btn=>{const on=+btn.dataset.group===group;btn.className=on?'on':'';btn.setAttribute('aria-pressed',on)});
  const suggested=workflowUI.draw(q,hits);
  if(flowOnly){
   if(suggested)cross.hidden=true;
   return;
  }
  if(suggested){
   el('count').textContent+=' · '+suggested+t(' workflows| 个工作流');
   cross.hidden=true;
  }
  const byRepo=!q&&!bookmarksOnly&&['activity','stars'].includes(sort);
  const buckets=new Map();
  if(byRepo){
   for(const h of hits){
    const k=h.item.manual?h.item.id:h.item.repo;
    if(!buckets.has(k))buckets.set(k,[]);
    buckets.get(k).push(h);
   }
   el('count').textContent+=t(' · Grouped by repo| · 按仓库合并');
  }
  const shown=byRepo?[...buckets.values()].map(batch=>batch[0]):hits;
  el('more').hidden=shown.length<=visibleCount;
  for(const {item,matched,warning,similarity} of shown.slice(0,visibleCount)){
    const selected=chosen.has(item);
    const card=tag(el('cards'),'article','','g'+item.group+(selected?' selected':''));
    const row=tag(card,'div','','flex'),icon=tag(row,'span','','icon');
    const pic=customIcons.get(item.id)??icons[item.group]??4;
    icon.innerHTML='<svg aria-hidden="true" width="38" height="38"><use href="'+iconSprite(pic)+'"/></svg>';
    const tools=tag(row,'div','','quick');
    const fav=button(tools,saved.has(item.id)?'♥':'♡',()=>favorite(item),'heart');
    fav.setAttribute('aria-pressed',saved.has(item.id));fav.setAttribute('aria-label',t('Save |收藏 ')+t(item.title));
    const choose=button(tools,selected?'✓ Selected|✓ 已选择':'+ Compare|＋ 对比',()=>{
      if(selected)chosen.delete(item);
      else if(chosen.size<3)chosen.add(item);
      else{compare();return}
      draw();
    },'choose');
    choose.setAttribute('aria-pressed',selected);
    if(personal){
     const dismiss=button(tools,'−',()=>spaces.hide(item),'hideSuggestion');
     dismiss.title=t('Not interested|不感兴趣');dismiss.setAttribute('aria-label',dismiss.title+' · '+t(item.title));
    }
    const title=tag(card,'h3');
    const guide=tag(title,'a',t(item.title));guide.href=guideURL(item);
    if(item.atlas)guide.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();show(item)}};
    const by=tag(card,'div','','by');
    tag(by,ownSkill(item)?'b':'span',author(item));by.append('  ·  '+t(groups[item.group]));
    if(reasons.has(item.id))tag(card,'div',reasons.get(item.id),'forReason');
    if(item.atlas&&item.desc.endsWith(' · '+item.id)){
     const hints={
      'shot-sheet-qc':'Check a shot list for missing details before filming.|开拍前逐镜检查分镜表，找出漏填的镜头信息。',
      '3d-printing':'Explore a 3D printing workflow.|从模型到实物，了解打印前要做的准备。',
      'cinematic-shot-prompting':'Describe a shot using framing and camera movement.|把想象中的画面写成带景别、运镜的提示词。'
     };
     if(Object.hasOwn(hints,item.id))tag(card,'p',t(hints[item.id]));
     else tag(card,'p',zh?item.title.split('|')[0]:item.id,'sourceName');
    }else tag(card,'p',t(item.desc));
    if(item.manual){link(card,'Open →|打开 →',guideURL(item),'button');continue}
    const m=metadataFor(item);
    const badge=tag(card,m.tested?'a':'div',item.atlas?t(item.food?'Recipe · Chinese|中文菜谱':'SKILL.md · Not tested|SKILL.md · 未实测'):Ranking.reason(m,t),'rating r'+m.rec);
    if(m.tested)badge.href=(zh?'zh/':'en/')+'results/?skill='+item.id;
    const rights=sourceRights(item);
    if(rights.url)link(card,rights.label,rights.url,rights.conflict?'caution':'meta');
    cardSummary(card,m,item);
    const siblings=buckets.get(item.repo);
    if(siblings?.length>1){
     const more=button(card,'',()=>{
      const u=new URL(location.href);u.searchParams.delete('sort');history.replaceState(null,'',u);
      el('q').value=item.repo;sort='match';draw();jump();
     },'repoMore');
     more.textContent=item.repo.split('/')[1]+' · '+t('View all |查看全部 ')+siblings.length+t(' entries →| 项 →');
    }
    if(warning)tag(card,'div',t(warning),'caution');
    if(similarity>=.53)tag(card,'div',t('AI semantic match|AI 语义相关'),'hit');
    if(matched.length)tag(card,'div',t('Matched · |命中 · ')+matched.slice(0,4).join(' / '),'hit');
    const foot=tag(card,'div','','foot');
    button(foot,'Preview|预览',()=>show(item),'link');
    if(item.atlas){link(foot,item.food?'Read recipe ↗|看做法 ↗':'Open SKILL.md ↗|查看源码 ↗',source(item),'button');continue}
    link(foot,'Example|示例',guideURL(item),'link');
    if(item===catalog[0])link(foot,'Try now|试用',demo(),'button primary');
    else if(ownSkill(item))link(foot,'Try now|试用',guideURL(item)+'#try','button primary');
    else link(foot,'Source ↗|查看来源 ↗',source(item),'button');
  }
  if(picks){
   cross.hidden=true;
   el('count').textContent=(hits.length||suggested?el('count').textContent+' · ':'')+picks+t(' extensions & guides| 项扩展与指南');
  }
  if(!el('directTool').hidden){
   cross.hidden=true;
   el('count').textContent=t('1 tool|1 个工具')+(hits.length||suggested||picks?' · '+el('count').textContent:'');
  }
  if(!hits.length&&!suggested&&!picks&&el('directTool').hidden){
    const box=tag(el('cards'),'div','','empty');
    const others=q?rankSkills(pool,q):[];if(!cross.hidden&&!others.length){box.remove();return}
    if(others.length){
     tag(box,'h3',others.length+t(' matches outside these filters| 个结果在其他分类或筛选里'));
     button(box,'Show all matches →|查看全部结果 →',()=>{bookmarksOnly=false;workflowUI.all();search(q)},'primary');
    }else if(bookmarksOnly){
     tag(box,'p',t('Tap ♡ on a skill to keep it on this device.|点卡片上的 ♡，就能收藏到本机。'));
     button(box,'Browse|浏览全部',()=>{bookmarksOnly=false;search('')});
    }else if(!humanCount||kind!=='all'){
     tag(box,'h3',t('What did you need?|还想找什么？'));
     for(const term of spaces.terms().slice(0,3))button(box,term,()=>search(t(term)));
     link(box,'Request a skill ↗|告诉我们 ↗','https://github.com/JIUERNI/workskills-ai/issues/new?template=request.md');
    }else box.remove();
  }
}
function search(s){sort='match';el('q').value=s;group=-1;el('ours').checked=false;el('automatic').checked=false;draw()}
function studioLink(task){
  try{sessionStorage.setItem('ws-once',JSON.stringify({time:Date.now(),task}))}catch{}
  location.assign((zh?'zh':'en')+'/workbench/');
}
function directoryMatches(q){
 const box=el('relatedMethods');box.replaceChildren();
 const methods=Planner.human(Methods,q).filter(m=>(m.group==='工作')!==spaces.life).slice(0,4),jobs=spaces.life?[]:Planner.jobs(q);
 if(q.trim())for(const [id,x] of Object.entries(Exercises)){
  if(x.mode!==spaces.mode||!x.terms.split(' ').some(term=>q.toLowerCase().includes(term)))continue;
  const tile=tag(box,'a',t('Practice · |三步练习 · ')+t(x.title)+' →','button');
  tile.href=(zh?'zh/':'en/')+'experience/'+id+'/';
 }
 if(spaces.life&&Atlas.anime.test(q)){
  const a=tag(box,'a',t('Anime studio →|动漫工具箱 →'),'button primary');a.href=(zh?'zh':'en')+'/anime/'+(/追番|番剧|episode/i.test(q)?'?mode=3':/人设|角色/.test(q)?'?mode=1':/分镜/.test(q)?'?mode=2':'');
 }
 if(jobs.length)button(box,'Match models & try this task →|匹配模型并现场试算 →',()=>studioLink(q),'primary');
 for(const m of methods){const a=tag(box,'a',t(m.title)+' →','button');a.href=(zh?'zh/':'en/')+'methods/'+m.id+'/'}
 box.hidden=!box.children.length;
 return box.children.length;
}
function jump(){el('browse').scrollIntoView({block:'start'})}
function language(){
  document.documentElement.lang=zh?'zh-CN':'en';
  document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i));
  el('lang').textContent=t('中文|EN');
  ranks();el('matrixLink').href=el('database').href=(zh?'zh/':'en/')+'results/';
  const base=zh?'zh/':'en/';

  el('rightsLink').href=base+'rights/';
  renderShortcuts();
  el('joinLink').href=base+'join/';
  el('lab').href=base+'model-benchmark/';
  el('community').href=el('life').href=base+'community/';
  el('goStudio').href=el('enterStudio').href=base+'workbench/';
  el('publish').href=base+'community/#publish';
  if(el('guideLink'))el('guideLink').href=zh?'zh/':'en/';
  if(el('benchLink'))el('benchLink').href=(zh?'zh/':'en/')+'order-check-benchmark/';
  practiceOffset=0;spaces.refresh();discovery.greet();discovery.popular();info();board();draw();
}
function find(){
 const q=el('q').value.trim();
 if(el('waInline')?.hidden!==false&&el('compareSetup').hidden&&!directAction(q)&&el('cxMatches').hidden&&workflowUI.kind()==='all'&&!spaces.life&&Planner.jobs(q).length===1&&splitTasks(q).length===1&&!/工作流|流程|组合|自动|workflow/i.test(q))studioLink(q);
 else{draw();jump()}
}
el('q').oninput=draw;el('q').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)find()};
el('go').onclick=find;
el('compare').onclick=compare;
for(const k of ['ours','automatic'])el(k).onchange=()=>{if(el(k).checked)el(k==='ours'?'automatic':'ours').checked=false;draw()};
el('lang').onclick=()=>{zh=!zh;const u=new URL(location.href);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);language()};

let report=null,failed=false,requests=[],live=false;
let worker=null,ready=false,loading='',semanticError=false,timer,job=0,requested='',vectors=[];
function metadata(item){
  const m=metadataFor(item);
  return t('Repo ★ |仓库 ★ ')+countLabel(m.stars)+'   ·   '+t('7d activity |7 天活跃 ')+countLabel(m.activity)+'   ·   '+t('ZIP ↓ |技能下载 ')+countLabel(m.downloads)+'\n'+t('Updated |更新 ')+(m.updated||'—')+(m.repoDownloads==null?'':'   ·   '+t('Release ↓ |仓库本版下载 ')+countLabel(m.repoDownloads));
}
function info(){
  el('ai').textContent=t(worker?'Disable AI matching|关闭 AI 匹配':'✦ Match by meaning|✦ 按意思找');
  el('aiInfo').textContent=semanticError?t('Model unavailable. Local rules are active. Retry to reconnect.|模型加载失败，已回退本地规则，可重试。'):
    ready?t('Multilingual model ready · Local inference|多语言模型已就绪 · 浏览器本地推理'):
    worker?loading:t('Local search · Optional model download ≈ 140 MB|搜索在本机完成，开启后首次下载约 140 MB');
  el('sync').replaceChildren();
  if(report){
    tag(el('sync'),'span',t('Updated |更新于 ')+report.date);
    link(el('sync'),'Selection criteria ↗|收录标准 ↗','https://github.com/JIUERNI/workskills-ai#discovery','link');
    if(atlasError)tag(el('sync'),'span',t('Some sources unavailable. Reload to retry.|扩展库加载失败，请刷新。'));
  }else el('sync').textContent=t(failed?'Discovery unavailable · curated list only|自动目录暂不可用，当前仅显示精选技能':'Loading the GitHub directory…|正在加载 GitHub 目录…');
}
function renderPlan(steps){
  const box=el('plan');box.replaceChildren();box.hidden=!steps.some(s=>s.item);
  if(box.hidden)return;
  const title=tag(box,'div','','flex');
  tag(title,'h3',t(steps.length>1?'Suggested workflow|可以分这几步做':'Try this skill|可以先试试这个'));
  if(steps.filter(s=>s.item).length>1)button(title,'Compare steps|对比这些技能',()=>{
    chosen.clear();for(const s of steps)if(s.item)chosen.add(s.item);draw();compare();
  },'link');
  for(const [i,s] of steps.entries()){
    const row=tag(box,'div','','step');
    tag(row,'b',String(i+1));
    if(!s.item){tag(row,'span',s.piece+' · '+t('No clear match|暂无明确匹配'));continue}
    const block=tag(row,'div');
    if(steps.length>1)tag(block,'span',s.piece+' → ');
    button(block,t(s.item.title)+' ↗',()=>show(s.item),'link');
    tag(block,'p',t(s.item.desc));
    if(s.warning)tag(block,'div',t(s.warning),'caution');
    else tag(block,'small',t('Needs · |使用条件 · ')+t(s.item.needs));
  }
}
function board(){
  const box=el('board');box.replaceChildren();
  if(!requests.length)tag(box,'div',t(live||report?'No open requests yet. What takes up your time?|还没有人提需求。哪件事最占你的时间？':'No request data available yet.|暂时无法读取需求数据。'),'noItems');
  for(const [i,row] of requests.entries()){
    const a=link(box,'','https://github.com/JIUERNI/workskills-ai/issues/'+row.number,'request');
    tag(a,'b',String(i+1).padStart(2,'0'));tag(a,'span',row.title);
    tag(a,'span','👍 '+row.votes+'  ·  '+row.comments+t(' comments ↗| 条评论 ↗'));
  }
  el('boardTime').textContent=live?t('Live GitHub data · refreshed on load|来自 GitHub · 打开页面时更新'):
    report?t('Saved snapshot · |最近快照 · ')+report.date:'';
}
async function updateBoard(){
  try{
    const issues=await PairRuns.issues();
    RunUI.setPublic(PairRuns.published(issues));
    requests=rankRequests(issues);live=true;board();
  }catch{RunUI.setPublic(false);board()}
}
async function loadCatalog(){
  try{
    const res=await fetch('./discovery.json',{cache:'no-cache',signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw Error('Unavailable');
    const data=await res.json();
    if(!Array.isArray(data.skills)||!data.skills.every(x=>x.auto&&/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(x.repo)&&/^[a-f0-9]{40}$/.test(x.sha)))throw Error('Invalid snapshot');
    report=data;catalog.push(...report.skills);
    if(!live)requests=report.requests;
  }catch{failed=true}
  catalog.push(...Atlas.manuals(Methods));
  try{
    const res=await fetch('data/atlas.json',{signal:AbortSignal.timeout(15000)});
    if(!res.ok)throw Error();
    catalog.push(...Atlas.expand(await res.json(),catalog));
  }catch{atlasError=true}
  indexTasks(catalog);
  const item=catalog.find(x=>x.id===param.get('skill'));
  if(item?.atlas){if(!spaces.own(item))spaces.change(Atlas.space(item),'',false);show(item)}
  if(!spaces.life&&/^\d+$/.test(param.get('pin'))&&starters.work[param.get('pin')]&&!el('q').value){
   search(t(starters.work[param.get('pin')][0]));jump();
  }
  discovery.popular();info();board();draw();workflowUI.openLinked();el('ai').disabled=false;
}
function semanticResults(q){
  if(!ready)return [];
  if(q!==requested){
    requested=q;vectors=[];clearTimeout(timer);const id=++job;
    if(splitTasks(q).length)timer=setTimeout(()=>worker?.postMessage({id,parts:splitTasks(q)}),300);
  }
  return vectors;
}
let timeout;
function stopModel(error=false){
  clearTimeout(timer);clearTimeout(timeout);job++;
  worker?.terminate();worker=null;ready=false;requested='';vectors=[];
  semanticError=error;info();draw();
}
el('ai').onclick=()=>{
  if(worker){stopModel();return}
  semanticError=false;
  loading=t('Loading local model…|正在加载本地模型…');
  try{
    worker=new Worker('semantic.js',{type:'module'});
    timeout=setTimeout(()=>stopModel(true),240000);
    worker.onerror=()=>stopModel(true);
    worker.onmessage=({data})=>{
      if(data.error){stopModel(true);return}
      if(data.progress!==undefined)loading=t('Model download |下载模型 ')+data.progress+'%';
      if(data.index)loading=t('Indexing |构建索引 ')+data.index+' / '+data.total;
      if(data.ready){ready=true;clearTimeout(timeout);draw()}
      if(data.id===job&&data.scores){
        vectors=data.scores.map(scores=>Object.fromEntries(catalog.map((s,i)=>[s.id,Math.max(scores[2*i],scores[2*i+1])])));
        draw();
      }
      info();
    };
    worker.postMessage({texts:catalog.flatMap(s=>[0,1].map(i=>s.title.split('|')[i]+'. '+s.desc.split('|')[i]))});
    info();
  }catch{stopModel(true)}
};
el('ai').disabled=true;
language();loadCatalog();updateBoard();
if(param.get('customize')==='1'){
 const url=new URL(location.href);
 url.searchParams.delete('customize');history.replaceState(null,'',url);
 el('customize').click();
}else spaces.welcome();
Promise.all(['signals.json','data/summary.json'].map(async file=>{
 try{const response=await fetch('./'+file,{cache:'no-cache'});return response.ok?await response.json():null}catch{return null}
})).then(values=>{[signals,db]=values;discovery.popular();draw()});
