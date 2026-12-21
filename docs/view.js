'use strict';
const el=id=>document.getElementById(id);
const param=new URLSearchParams(location.search);
let zh=param.has('lang')?param.get('lang')==='zh':navigator.language.startsWith('zh');
let group=-1,signals=null,db=null;
const sortKeys={match:'Relevant|综合',activity:'Hot|最热',updated:'Latest|最新',downloads:'Downloads|下载量',stars:'Stars|Star 数',rec:'Recommended|推荐优先'};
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
const groups=['Trade & sourcing|采购外贸','Data & docs|数据文档','Support|客户服务','Marketing|营销销售','Design & dev|设计开发'];
const demo=()=>'order-check.html?lang='+(zh?'zh':'en');
const panel=el('panel');
const customIcons={
 'po-confirmation-check':'M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 14l3 3 5-6',
 'quote-audit':'M5 3h14v18l-3-2-4 2-4-2-3 2z M9 8h6M9 12h6M9 16h2',
 'supplier-quote-request':'M3 7h18l-5-5M21 17H3l5 5M3 7v4M21 17v-4',
 'pdf-review':'M13 3H5v18h14V9l-6-6v6h6M9 13h6M9 17h4',
 'draft-response':'M9 5 2 12l7 7v-4c6 0 10 1 13 5-1-8-4-11-13-11z'
};
const icons=[
'M4 4h16v16H4z M8 9h8M8 14l2 2 5-5',
'M3 21h18M6 17V9M12 17V3M18 17v-5',
'M4 4h16v13H9l-5 4z M8 9h8M8 12h5',
'M4 9h4l12-5v16L8 15H4z M8 9v6l2 6H7l-2-6','M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21'];
function tag(p,name,text='',cls=''){
  const n=document.createElement(name);n.textContent=text;n.className=cls;p.append(n);return n;
}
function button(p,s,fn,cls=''){
  const n=tag(p,'button',t(s),cls);n.onclick=fn;return n;
}
function link(p,s,href,cls='button'){
  const a=tag(p,'a',t(s),cls);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function source(item){return 'https://github.com/'+item.repo+'/blob/'+item.sha+'/'+item.path}
function guideURL(item){return (zh?'zh/':'en/')+'skills/'+item.id+'/'}
function author(item){return ownSkill(item)?t('WorkSkills AI|WorkSkills AI'):item.repo.split('/')[0]}
function openPanel(title){
  el('heading').textContent=title;
  const body=el('detail');body.replaceChildren();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;return body;
}
function show(item){
  const own=item.repo==='JIUERNI/order-check';
  const body=openPanel(t(item.title));
  link(body,author(item)+' / '+item.id+' ↗',source(item),'link');
  for(const [name,key] of [['Use for|适用需求','desc'],['Input|所需输入','input'],['Requirements|使用条件','needs'],['Limits|限制','limit']]){
    tag(body,'h3',t(name));tag(body,'p',t(item[key]));
  }
  tag(body,'div',t(item.repo==='JIUERNI/workskills-ai'?'Run the sample locally or download the script.|可以直接在本页的技能指南里试算，也可下载脚本，在电脑上运行。':own?'First-party tool. Open the sample in your browser or use the installed skill.|我们做的订单核对工具。你可以直接在网页上试用，或装好技能后交给 AI 助手。':'Third-party listing based on the linked documentation. Review the source, license and permissions before installation. We have not run this skill.|我们按作者的说明整理了这份介绍，还没运行过这个技能。安装前请查看源码、许可和所需权限。'),'warning');
  tag(body,'p',metadata(item)+' · '+Ranking.reason(metadataFor(item),t),'meta');
  const actions=tag(body,'div','','actions');
  link(actions,'Worked example ↗|看完整示例 ↗',guideURL(item));
  if(own){
    link(actions,'Try in browser ↗|在线试用 ↗',demo(),'button primary');
    link(actions,'Download skill|下载 Skill','https://github.com/JIUERNI/order-check/releases/latest/download/po-confirmation-check.zip');
  }
  link(actions,'Source guide ↗|原始说明 ↗',source(item));
  link(actions,'Project ↗|项目仓库 ↗','https://github.com/'+item.repo);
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
  button(body,'Clear selection|清空选择',()=>{chosen.clear();panel.close();draw()},'link');
}
function draw(){
  const q=el('q').value.trim();
  const humanCount=directoryMatches(q);
  const all=el('automatic').checked?catalog.filter(x=>x.auto):catalog;
  const ours=el('ours').checked;
  const scores=semanticResults(q);
  const combined=scores.length?Object.fromEntries(catalog.map(x=>[x.id,Math.max(...scores.map(s=>s[x.id]||0))])):null;
  const hits=Ranking.sort(rankSkills(all,q,group,ours,combined),sort,signals,db);
  for(const b of el('sorts').children)b.setAttribute('aria-pressed',b.dataset.sort===sort);
  renderPlan(q?planFor(all,q,group,ours,scores):[]);
  el('cards').replaceChildren();
  el('compare').textContent=t('Compare|对比')+' ('+chosen.size+'/3)';
  el('compare').disabled=!chosen.size;
  el('compare').className=chosen.size?'primary':'';
  el('count').textContent=hits.length+t(scores.length?' skills · AI matching| 个技能 · 语义匹配':' skills| 个技能');
  [...el('tabs').children].forEach((btn,i)=>{btn.className=i-1===group?'on':'';btn.setAttribute('aria-pressed',i-1===group)});
  for(const {item,matched,warning,similarity} of hits){
    const selected=chosen.has(item);
    const card=tag(el('cards'),'article','','g'+item.group+(selected?' selected':''));
    const row=tag(card,'div','','flex'),icon=tag(row,'span','','icon');
    icon.innerHTML='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+(customIcons[item.id]||icons[item.group])+'"/></svg>';
    const choose=button(row,selected?'✓ Selected|✓ 已选择':'+ Compare|＋ 对比',()=>{
      if(selected)chosen.delete(item);
      else if(chosen.size<3)chosen.add(item);
      else{compare();return}
      draw();
    },'choose');
    choose.setAttribute('aria-pressed',selected);
    const title=tag(card,'h3');
    const guide=tag(title,'a',t(item.title));guide.href=guideURL(item);
    const by=tag(card,'div','','by');
    tag(by,ownSkill(item)?'b':'span',author(item));by.append('  ·  '+t(groups[item.group]));
    tag(card,'p',t(item.desc));
    const m=metadataFor(item);
    const badge=tag(card,m.tested?'a':'div',Ranking.reason(m,t),'rating r'+m.rec);
    if(m.tested)badge.href=(zh?'zh/':'en/')+'results/?skill='+item.id;
    tag(card,'div',metadata(item),'meta stats');
    if(warning)tag(card,'div',t(warning),'caution');
    if(similarity>=.53)tag(card,'div',t('AI semantic match|AI 语义相关'),'hit');
    if(matched.length)tag(card,'div',t('Matched · |命中 · ')+matched.slice(0,4).join(' / '),'hit');
    const foot=tag(card,'div','','foot');
    button(foot,'Quick view|用法速览',()=>show(item),'link');
    link(foot,'Example →|看示例 →',guideURL(item),'link');
    if(item===catalog[0])link(foot,'Try now ↗|在线试用 ↗',demo(),'button primary');
    else if(ownSkill(item))link(foot,'Try now ↗|在线试算 ↗',guideURL(item)+'#try','button primary');
    else link(foot,'Source ↗|查看来源 ↗',source(item),'button');
  }
  if(!hits.length&&!humanCount){
    const box=tag(el('cards'),'div','','empty');
    tag(box,'h3',t('No matches yet|还没找到合适的技能'));
    tag(box,'p',t('Try a shorter task name or request a skill below.|试试更短的任务名称，或在下方提交需求。'));
    button(box,'Reset filters|重置筛选',()=>search(''));
  }
}
function search(s){sort='match';el('q').value=s;group=-1;el('ours').checked=false;el('automatic').checked=false;draw()}
function studioLink(task){
  try{sessionStorage.setItem('ws-once',JSON.stringify({time:Date.now(),task}))}catch{}
  location.assign((zh?'zh':'en')+'/workbench/');
}
function directoryMatches(q){
 const box=el('relatedMethods');box.replaceChildren();
 const methods=Planner.human(Methods,q).slice(0,4),jobs=Planner.jobs(q);
 if(jobs.length)button(box,'Match models & try this task →|匹配模型并现场试算 →',()=>studioLink(q),'primary');
 for(const m of methods){const a=tag(box,'a',t(m.title)+' →','button');a.href=(zh?'zh/':'en/')+'methods/'+m.id+'/'}
 box.hidden=!box.children.length;
 return methods.length;
}
function jump(){el('browse').scrollIntoView({block:'start'})}
function language(){
  document.documentElement.lang=zh?'zh-CN':'en';
  document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i));
  el('lang').textContent=t('中文|EN');
  ranks();el('matrixLink').href=el('database').href=(zh?'zh/':'en/')+'results/';
  const base=zh?'zh/':'en/';
  el('lab').href=base+'model-benchmark/';
  el('community').href=el('life').href=base+'community/';
  el('goStudio').href=el('enterStudio').href=base+'workbench/';
  el('publish').href=base+'community/#publish';
  if(el('guideLink'))el('guideLink').href=zh?'zh/':'en/';
  if(el('benchLink'))el('benchLink').href=(zh?'zh/':'en/')+'order-check-benchmark/';
  el('q').placeholder=t('Try inventory or packing|比如，查库存、整理行李或安排晚餐');
  el('q').setAttribute('aria-label',el('q').placeholder);
  el('examples').replaceChildren();tag(el('examples'),'span',t('Try|试试'));
  for(const q of ['Stock check|查库存','Pack for a trip|旅行打包','Plan dinner|安排晚餐','Meeting minutes|会议纪要']){
    button(el('examples'),q,()=>{search(t(q));find()});
  }
  info();board();el('tabs').replaceChildren();
  ['All skills|全部技能',...groups].forEach((name,i)=>button(el('tabs'),name,()=>{group=i-1;draw()}));
  draw();
}
function find(){
 const q=el('q').value.trim();
 if(Planner.jobs(q).length)studioLink(q);
 else{draw();jump()}
}
el('q').oninput=draw;el('q').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)find()};
el('go').onclick=find;
el('compare').onclick=compare;
for(const k of ['ours','automatic'])el(k).onchange=()=>{if(el(k).checked)el(k==='ours'?'automatic':'ours').checked=false;draw()};
el('lang').onclick=()=>{zh=!zh;language()};

let report=null,failed=false,requests=[],live=false;
let worker=null,ready=false,loading='',semanticError=false,timer,job=0,requested='',vectors=[];
function metadata(item){
  const m=metadataFor(item);
  return t('Repo ★ |仓库 ★ ')+countLabel(m.stars)+'   ·   '+t('7d activity |7 天活跃 ')+countLabel(m.activity)+'   ·   '+t('ZIP ↓ |技能下载 ')+countLabel(m.downloads)+'\n'+t('Updated |更新 ')+(m.updated||'—')+(m.repoDownloads==null?'':'   ·   '+t('Release ↓ |仓库本版下载 ')+countLabel(m.repoDownloads))+(item.license?'   ·   '+item.license:'');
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
    const issues=[];
    for(let page=1;page<=10;page++){
      const res=await fetch('https://api.github.com/repos/JIUERNI/workskills-ai/issues?state=open&per_page=100&page='+page,{credentials:'omit',signal:AbortSignal.timeout(8500)});
      if(!res.ok)throw Error('API');
      const rows=await res.json();issues.push(...rows);if(rows.length<100)break;
    }
    requests=rankRequests(issues);live=true;board();
  }catch{board()}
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
  info();board();draw();el('ai').disabled=false;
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
Promise.all(['signals.json','data/summary.json'].map(async file=>{
 try{const response=await fetch('./'+file,{cache:'no-cache'});return response.ok?await response.json():null}catch{return null}
})).then(values=>{[signals,db]=values;draw()});
