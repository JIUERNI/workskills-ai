'use strict';
function createSpaces(){
 const topics={
  work:[0,1,2,3,4,6,9],
  life:[5,7,8]
 };
 const starters={
  work:[['Resume|简历',6],['Meeting notes|会议纪要',6],['Stock check|查库存',0],['Slides|PPT',1],['Customer replies|客服回信',2],['CTR|点击率',3],['Code review|代码审查',4],['Product|产品',9],['Quote math|核对报价',0],['Dashboard|数据看板',1],
   ['Purchase order|采购单',0],['Supplier|供应商',0],['Excel|表格处理',1],['PDF|PDF',1],['Ticket triage|工单分级',2],['Reply time|回复时限',2],
   ['Copywriting|营销文案',3],['SEO|搜索优化',3],['UI|界面设计',4],['Testing|软件测试',4],['Review|项目复盘',6],['Handoff|交接班',6],
   ['Product requirements|产品需求',9],['Feature requests|功能需求',9],['A/B test|AB测试',9]],
  life:[['Anime|动漫',5],['Breakfast|早餐',8],['Packing|旅行打包',7],['Gifts|礼物',7],['Game|游戏',5],['Dessert|甜品',8],['Photos|整理照片',7],['Chores|家务',7],['Dinner|晚餐',8],['Storyboard|分镜',5],['Illustrator|插画',5],['Reading|读书',7],['Soup|汤粥',8],['Drinks|饮料',8]]
 };
 const key='workskills:home-v1';
 function defaults(){return {topics:[],quick:[],hot:true}}
 let prefs={start:'last',last:'work',work:defaults(),life:defaults()};
 try{
  const p=JSON.parse(localStorage.getItem(key));
  if(['work','life','last'].includes(p?.start))prefs.start=p.start;
  if(p?.last==='life')prefs.last='life';
  for(const id of ['work','life']){
   const v=p?.[id];if(!v)continue;
   const quick=[...new Set(Array.isArray(v.quick)?v.quick:[])].filter(i=>Number.isInteger(i)&&starters[id][i]).slice(0,5);
   const selected=topics[id].filter(n=>Array.isArray(v.topics)&&v.topics.includes(n));
   prefs[id]={topics:[...new Set([...selected,...quick.map(i=>starters[id][i][1])])],quick,hot:v.hot!==false};
  }
 }catch{}
 const forced=param.get('mode');
 let mode=group>=0?Atlas.space({group}):['work','life'].includes(forced)?forced:prefs.start==='last'?prefs.last:prefs.start;
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(prefs))}
  catch{el('toast').textContent=t('Saved for this visit only|这次访问中有效，浏览器未允许保存设置');setTimeout(()=>el('toast').textContent='',3500)}
 }
 const own=x=>Atlas.space(x)===mode;
 const pool=()=>catalog.filter(own);
 const choices=()=>prefs[mode].topics;
 const terms=()=>prefs[mode].quick.length?prefs[mode].quick.map(i=>starters[mode][i][0]):starters[mode].filter(([,n])=>!choices().length||choices().includes(n)).slice(0,5).map(x=>x[0]);
 function personalize(hits){
  const boost=new Map();
  for(const i of prefs[mode].quick){
   const [name,n]=starters[mode][i];
   const results=rankSkills(hits.map(h=>h.item).filter(x=>x.group===n),t(name));
   results.slice(0,4).forEach(({item},j)=>boost.set(item.id,Math.max(boost.get(item.id)||0,6-j)));
  }
  const score=item=>boost.get(item.id)||+choices().includes(item.group);
  hits.sort((a,b)=>score(b.item)-score(a.item));
 }
 function refresh(){
  const life=mode==='life';
  document.body.dataset.mode=mode;
  for(const id of ['work','life'])el(id+'Mode').setAttribute('aria-pressed',id===mode);
  el('welcomeLine').replaceChildren();
  const [a,b,c]=life?(zh?['今天想','玩点什么','？']:['What sounds ','fun',' today?']):(zh?['今天先','忙哪件事','？']:['What’s ','first',' today?']);
  el('welcomeLine').append(a);tag(el('welcomeLine'),'em',b);el('welcomeLine').append(c);
  el('invite').textContent=t(life?'Sketch a comic, pack a bag or find a new favorite dish.|画一页漫画，做道没试过的菜，给自己留点时间。':'From messy notes to a clear plan. Tell me what’s on your desk.|会议笔记还没整理？说说手头的事，一起找个省力的办法。');
  el('getSkill').setAttribute('aria-label',t('Get Skill|获取 Skill'));
  const interests=choices();
  if(interests.length){
   const names=interests.slice(0,2).map(i=>t(groups[i])).join(zh?'、':' & ');
   el('invite').textContent=zh?'把你喜欢的「'+names+'」放在了前面，看看有没有用得上的。':'Your picks in '+names+' come first. What would you like to try?';
  }
  const cat=document.querySelector('.companion');cat.src='studio/'+(life?'holiday':'companion')+'.svg';
  el('q').placeholder=t(life?'Try “plan a comic”|比如，想画个四格漫画':'Try “tidy my meeting notes”|比如，帮我整理会议纪要');
  el('q').setAttribute('aria-label',el('q').placeholder);
  el('browseLabel').textContent=t(life?'Life & hobbies|生活灵感':'Work skills|办公技能');
  el('examples').replaceChildren();tag(el('examples'),'span',t(prefs[mode].quick.length?'Pinned|常用':'Try|试试'));
  for(const term of terms())button(el('examples'),term,()=>{bookmarksOnly=false;search(t(term));find()});
  el('tabs').replaceChildren();
  for(const n of [-1,...topics[mode]]){
   const tab=button(el('tabs'),n<0?'All|全部':groups[n],()=>{group=n;draw()});
   tab.dataset.group=n;
  }
  document.querySelector('.rack').hidden=!prefs[mode].hot;
  el('showcase').classList.toggle('solo',!prefs[mode].hot);
  document.querySelector('main>details.directory').hidden=el('database').hidden=el('extraTools').hidden=life;
  el('makeCard').href=(zh?'zh/':'en/')+'experience/?mode='+mode;
  el('goStudio').href=(zh?'zh/':'en/')+'workbench/?mode='+mode;
  el('community').href=(zh?'zh/':'en/')+'community/?mode='+mode;
  el('life').href=el('community').href;el('publish').href=el('community').href+'#publish';
  el('goStudio').textContent=t(life?'Activities|生活工具':'Workbench|工作台');
  el('joinLink').href=(zh?'zh/':'en/')+'join/?mode='+mode;
 }
 function change(next,q='',remember=true){
  if(next===mode)return;
  mode=next;group=-1;bookmarksOnly=false;chosen.clear();sort='match';
  el('automatic').checked=el('ours').checked=false;el('q').value=q;
  if(remember){prefs.last=mode;persist()}
  const u=new URL(location.href);
  for(const k of ['topic','skill','sort'])u.searchParams.delete(k);
  u.searchParams.set('mode',mode);u.searchParams.set('lang',zh?'zh':'en');u.hash='';
  if(remember)history.replaceState(null,'',u);
  language();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.motion!=='off'){
   for(const selector of ['.discoverHero .lead','.companion','.showcase']){
    const node=document.querySelector(selector);
    node.animate?.([{opacity:.25,transform:'translateX('+(mode==='life'?1:-1)*(selector==='.companion'?36:14)+'px)'},{opacity:1,transform:'none'}],{duration:selector==='.companion'?400:260,easing:'ease-out'});
   }
  }
 }
 function customize(){
  const body=openPanel(t(mode==='life'?'Your life page|定制生活首页':'Your work page|定制办公首页'));
  const draft={...prefs[mode],topics:[...choices()],quick:[...prefs[mode].quick]};
  let start=prefs.start;
  function render(){
   body.replaceChildren();const form=tag(body,'div','','tune');
   function row(label,values,pressed,set,parent=form){
    const field=tag(parent,'fieldset');tag(field,'legend',t(label));
    const wrap=tag(field,'div');
    for(const [id,caption] of values){
     const b=button(wrap,caption,()=>{
      set(id);
      [...wrap.children].forEach((n,i)=>n.setAttribute('aria-pressed',pressed(values[i][0])));
     });
     b.setAttribute('aria-pressed',pressed(id));
    }
   }
   function toggle(list,id){if(list.includes(id))list.splice(list.indexOf(id),1);else list.push(id)}
   row('1 · Choose interests|① 先选大类（可多选）',topics[mode].map(n=>[n,groups[n]]),n=>draft.topics.includes(n),n=>{
    toggle(draft.topics,n);
    draft.quick=draft.quick.filter(i=>draft.topics.includes(starters[mode][i][1]));
    renderTasks();
   });
   const head=tag(form,'div','','taskHead');
   tag(head,'b',t('2 · Pin frequent tasks|② 再挑常用任务'));
   const total=tag(head,'span');total.setAttribute('role','status');
   const sub=tag(form,'div','','subTasks'),note=tag(form,'small');note.setAttribute('role','status');
   function count(){total.textContent=draft.quick.length+' / 5'}
   function renderTasks(){
    note.textContent='';count();sub.replaceChildren();
    if(!draft.topics.length)tag(sub,'p',t('Select a category above to see its tasks.|选好大类，这里就会出现对应的小项。'));
    for(const group of draft.topics){
     const items=starters[mode].flatMap(([name,g],i)=>g===group?[[i,name]]:[]);
     row(groups[group],items,i=>draft.quick.includes(i),i=>{
      if(draft.quick.length>=5&&!draft.quick.includes(i)){note.textContent=t('Unpin one first.|已经选了 5 个，先取消一个吧。');return}
      toggle(draft.quick,i);count();note.textContent='';
     },sub);
    }
   }
   renderTasks();
   row('Open on|每次打开先看',[['last','Last used|上次浏览'],['work','Work|办公'],['life','Life|生活']],id=>start===id,id=>start=id);
   const label=tag(form,'label'),show=tag(label,'input');show.type='checkbox';show.checked=draft.hot;
   label.append(t(' Show trending projects| 显示热门榜单'));
   tag(form,'p',t('Saved in this browser. Each space has its own interests and shortcuts.|只存在这台设备的浏览器里。办公和生活的兴趣、快捷入口各自保存。'));
   const actions=tag(form,'div','','actions');
   button(actions,'Reset this page|恢复本页默认',()=>{Object.assign(draft,defaults());start='last';render()});
   button(actions,'Save|保存设置',()=>{
    draft.hot=show.checked;prefs[mode]=draft;prefs.start=start;prefs.last=mode;persist();panel.close();
    language();
   },'primary').id='saveHome';
  }
  render();
 }
 el('customize').onclick=customize;
 for(const id of ['work','life'])el(id+'Mode').onclick=()=>change(id);
 return {refresh,change,personalize,pool,own,choices,terms,get mode(){return mode},get life(){return mode==='life'}};
}
