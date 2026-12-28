'use strict';
// Save stable identifiers only. Names, links and access notes come from the live catalog.
const DeskLayout=(()=>{
 const themes={blue:'Ice blue|冰蓝',mint:'Mint|薄荷',peach:'Apricot|杏橙',lilac:'Lilac|藤紫'};
 function clean(value){
  const theme=typeof value?.theme==='string'&&Object.hasOwn(themes,value.theme)?value.theme:'blue';
  const auto=value?.auto!==false;
  const items=Array.isArray(value?.items)?value.items.filter(k=>typeof k==='string'&&/^(skill|tool):[\w.-]+$/.test(k)&&(!auto||k.startsWith('skill:'))):[];
  return {theme,auto,items:[...new Set(items)]};
 }
 function keys(layout,recommended){
  return layout.auto?[...layout.items,...recommended]:[...layout.items];
 }
 function move(layout,recommended,from,to){
  const items=keys(layout,recommended),i=items.indexOf(from),j=items.indexOf(to);
  if(i<0||j<0||i===j)return layout;
  items.splice(i,1);items.splice(j,0,from);
  return {...layout,auto:false,items};
 }
 function toggle(layout,recommended,key,alias){
  // Promote an existing shortcut in place when its skill is pinned.
  if(alias&&layout.items.includes(alias)&&!layout.items.includes(key)){
   return {...layout,items:layout.items.map(k=>k===alias?key:k)};
  }
  const manual=key.startsWith('tool:')&&layout.auto;
  const items=manual?keys(layout,recommended):layout.items;
  return {...layout,auto:layout.auto&&!manual,items:items.includes(key)?items.filter(i=>i!==key):[...items,key]};
 }
 function restore(layout){return {...layout,auto:true,items:layout.items.filter(k=>k.startsWith('skill:'))}}
 return {themes,clean,keys,move,toggle,restore};
})();
if(typeof module!=='undefined')module.exports=DeskLayout;

function createDesktop(){
 const storageKey='workskills:desktop-v1',dock=el('toolDock'),editor=el('deskEditor');
 const pinIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h10l-2 3v5l3 4H8l3-4V6L9 3Z" transform="translate(-2 0)"/><path d="M12 15v6"/></svg>';
 const symbols={booking:6,'issue-board':0,'lead-clean':4,'meeting-note':6,sheet:4,slides:7,resume:12,'po-match':0,rfq:2,'stock-abc':0,delivery:6,'quote-shift':4,csat:8,'draft-response':2,'reply-deadline':6,'ticket-triage':0};
 let layout=read(),draft,notice,dragKey,ready=false;
 const entries=new Map(),aliases=new Map();
 function read(){
  try{return DeskLayout.clean(JSON.parse(localStorage.getItem(storageKey)))}
  catch{return DeskLayout.clean()}
 }
 function palette(theme){document.body.dataset.palette=theme}
 function persist(next){
  layout=DeskLayout.clean(next);
  try{localStorage.setItem(storageKey,JSON.stringify(layout));return true}
  catch{return false}
 }
 function notify(text,ok){
  clearTimeout(notice);const toast=el('toast');
  toast.textContent=ok?text:t('Only saved until you reload this page.|浏览器没能保存，刷新后会还原。');
  notice=setTimeout(()=>toast.replaceChildren(),3200);
 }
 const toolKey=x=>'tool:'+x.id,skillKey=x=>'skill:'+x.id;
 function rebuild(){
  entries.clear();aliases.clear();
  for(const x of Shortcuts.list)entries.set(toolKey(x),x);
  // A saved task may route to a search even after preferences change.
  for(const [i,[title,group]] of starters.work.entries()){
   entries.set('tool:pin-'+i,{id:'pin-'+i,title,group,note:'Search skills|查找相关技能',path:'../?mode=work&pin='+i+'#browse',query:title});
  }
  const destinations=new Map(Shortcuts.list.map(x=>[shortcutURL(x),toolKey(x)]));
  for(const x of catalog){
   if(Atlas.space(x)!=='work')continue;
   const key=skillKey(x),tool=destinations.get(guideURL(x));
   entries.set(key,x);
   if(tool){aliases.set(key,tool);aliases.set(tool,key)}
  }
 }
 function recommended(state){
  if(!state.auto)return [];
  return Shortcuts.pick(spaces.settings,starters.work).map(toolKey).filter(key=>!state.items.includes(aliases.get(key)));
 }
 const visible=state=>DeskLayout.keys(state,recommended(state)).filter(k=>entries.has(k));
 const toggle=(state,key)=>DeskLayout.toggle(state,recommended(state),key,aliases.get(key));
 function icon(parent,key){
  const x=entries.get(key);
  const id=(key.startsWith('skill:')?customIcons.get(x.id):symbols[x.id])??icons[x.group]??4;
  parent.insertAdjacentHTML('beforeend','<svg class="deskIcon" viewBox="0 0 64 64" aria-hidden="true"><use href="'+iconSprite(id)+'"/></svg>');
 }
 function render(){
  dock.replaceChildren();palette(layout.theme);
  if(spaces.life)return;
  const keys=visible(layout);
  el('runPrice').hidden=!keys.some(k=>entries.get(k).group===0);
  const row=tag(dock,'div','','toolRow');
  for(const key of keys){
   const x=entries.get(key),skill=key.startsWith('skill:');
   const box=tag(row,'div','','deskTile');box.dataset.key=key;
   const a=tag(box,'a');a.dataset.group=x.group;a.dataset.shortcut=x.id;
   a.href=skill?guideURL(x):shortcutURL(x);
   if(skill){
    box.classList.add('pinned');
    if(x.atlas)a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();show(x)}};
   }else{
    a.dataset.toolRoute=x.path;
    if(x.query)a.onclick=e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey)return;
     e.preventDefault();search(t(x.query));find();
    };
   }
   icon(a,key);const body=tag(a,'span');
   tag(body,'b',t(x.title));
   const note=tag(body,'small',skill?t(groups[x.group]):t(x.note));
   if(skill)note.insertAdjacentHTML('afterbegin',pinIcon);
   if(x.id==='po-match'&&!skill){
    const demo=tag(box,'a',t('Try 4 examples|试算 4 笔示例'),'deskDemo');
    demo.dataset.toolRoute='purchase-check/?demo=1';demo.href=shortcutURL(x)+'?demo=1';
   }
   box.draggable=true;
   box.ondragstart=e=>{
    dragKey=key;e.dataTransfer.setData('text/plain',t(x.title));e.dataTransfer.effectAllowed='move';
    box.classList.add('moving');
   };
   a.draggable=false;
   box.ondragover=e=>{if(dragKey){e.preventDefault();box.classList.toggle('target',dragKey!==key)}};
   box.ondragleave=()=>box.classList.remove('target');
   box.ondragend=clearDrag;
   box.ondrop=e=>{
    if(!dragKey)return;
    e.preventDefault();const next=DeskLayout.move(layout,recommended(layout),dragKey,key);clearDrag();
    if(next!==layout){notify(t('Order saved|已调整顺序'),persist(next));render()}
   };
  }
  if(!keys.length)button(row,'+ Add a tool or skill|＋ 添加工具或技能',edit,'deskEmpty');
 }
 function clearDrag(){
  dragKey=null;
  for(const n of dock.querySelectorAll('.moving,.target'))n.classList.remove('moving','target');
 }
 function pinLabel(b,item,full){
  const pinned=layout.items.includes(skillKey(item));
  const label=t(pinned?'Unpin from desktop|取消固定':'Pin to desktop|固定到桌面');
  b.title=label;b.setAttribute('aria-label',label+' '+t(item.title));b.setAttribute('aria-pressed',pinned);
  b.innerHTML=pinIcon;tag(b,'span',full?label:t(pinned?'Pinned|已固定':'Pin|固定'));
 }
 function pinButton(parent,item,full=false){
  if(spaces.life)return;
  const b=button(parent,'',()=>{
   const ok=persist(toggle(layout,skillKey(item)));
   syncPins();render();
   const text=t(layout.items.includes(skillKey(item))?'Pinned to desktop|已固定到桌面':'Removed from desktop|已从桌面移除');
   if(full){
    let status=parent.querySelector('.deskStatus');
    if(!status){status=tag(parent,'small','','deskStatus');status.setAttribute('role','status')}
    status.textContent=ok?text:t('Only saved for this visit|仅本次有效');
   }else{
    notify(text,ok);
    if(dock.hidden&&layout.items.includes(skillKey(item)))button(el('toast'),'View desktop|查看桌面',()=>{el('toast').replaceChildren();el('backDesk').click()},'undo');
   }
  },'deskPin');
  b.dataset.pin=item.id;b.dataset.full=String(full);pinLabel(b,item,full);
 }
 function syncPins(){
  for(const b of document.querySelectorAll('.deskPin')){
   const x=entries.get('skill:'+b.dataset.pin);if(x)pinLabel(b,x,b.dataset.full==='true');
  }
 }

 // The editor works on a draft. A theme can be previewed before saving.
 let pane,list,refresh;
 function edit(){
  draft=DeskLayout.clean(layout);
  editor.replaceChildren();
  const head=tag(editor,'div','','deskHead');
  tag(head,'h2',t('Edit desktop|编辑桌面')).id='deskTitle';
  button(head,'×',()=>editor.close(),'deskClose').setAttribute('aria-label',t('Close|关闭'));
  pane=tag(editor,'div','','deskPane');
  const foot=tag(editor,'div','','deskFoot');
  tag(foot,'small',t('Saved in this browser only|只保存在当前浏览器'));
  button(foot,'Cancel|取消',()=>editor.close(),'deskCancel');
  button(foot,'Save|保存',()=>{
   const ok=persist(draft);
   editor.close();render();syncPins();
   notify(t('Desktop saved|桌面已保存'),ok);
  },'primary');
  arrange();editor.showModal();
 }
 function arrange(){
  refresh=arrange;pane.replaceChildren();
  tag(pane,'h3',t('Theme|主题'));
  const swatches=tag(pane,'div','','swatches');
  for(const [id,label] of Object.entries(DeskLayout.themes)){
   const b=button(swatches,label,()=>{
    draft.theme=id;palette(id);
    for(const other of swatches.children)other.setAttribute('aria-pressed',other===b);
   });
   b.dataset.color=id;b.setAttribute('aria-pressed',draft.theme===id);
  }
  const line=tag(pane,'div','','deskLine');
  tag(line,'h3',t('Shortcuts|快捷方式'));
  const reset=button(line,'Restore suggestions|恢复推荐',()=>{
   draft=DeskLayout.restore(draft);rows();
  },'link');
  reset.title=t('Use suggested tools and keep pinned skills|按偏好推荐工具，保留固定的技能');
  const add=tag(pane,'div','','deskAdd');
  button(add,'+ Add tools|＋ 添加工具',()=>pick(false));
  button(add,'+ Pin skills|＋ 固定技能',()=>pick(true));
  const hint=tag(pane,'small','','deskHint');
  list=tag(pane,'div','','deskRows');
  function rows(focus,index){
   hint.textContent=t(draft.auto?'Suggested tools · Drag to reorder|工具按偏好推荐。拖动左侧圆点调整顺序。':'Custom order · Restore suggestions to follow preferences|已手动排列。恢复推荐会保留固定的技能。');
   const keys=visible(draft),scroll=list.scrollTop;
   list.replaceChildren();
   if(!keys.length)tag(list,'p',t('Add a tool or pin a skill above.|从上面选几个常用的工具或技能吧。'));
   keys.forEach((key,i)=>{
    const row=tag(list,'div','','deskRow'),title=t(entries.get(key).title);
    row.dataset.key=key;
    const handle=tag(row,'span','⠿','grip');handle.setAttribute('aria-hidden','true');
    const move=(target,selector)=>{
     if(!target||target===key)return;
     draft=DeskLayout.move(draft,recommended(draft),key,target);
     rows(selector,keys.indexOf(target));
    };
    bindGrip(handle,row,move);
    icon(row,key);
    const label=tag(row,'span',title,'deskLabel');label.title=title;
    if(key.startsWith('skill:'))label.insertAdjacentHTML('afterbegin',pinIcon);
    function control(glyph,name,action,cls){
     const b=button(row,glyph,action,cls);b.title=t(name);
     b.setAttribute('aria-label',b.title+' '+title);return b;
    }
    control('↑','Move up|上移',()=>move(keys[i-1],'.up'),'up').disabled=i===0;
    control('↓','Move down|下移',()=>move(keys[i+1],'.down'),'down').disabled=i===keys.length-1;
    control('×','Remove|移除',()=>{draft=toggle(draft,key);rows('.remove',Math.min(i,keys.length-2))},'remove');
   });
   list.scrollTop=scroll;
   if(focus){
    const target=list.children[index];
    (target?.querySelector(focus+':enabled')||target?.querySelector('button:enabled')||add.firstChild).focus();
   }
  }
  rows();
 }
 function bindGrip(handle,row,move){
  handle.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   handle.setPointerCapture(e.pointerId);row.classList.add('moving');
   let target;
   function track(event){
    target?.classList.remove('target');
    const rect=list.getBoundingClientRect();
    if(event.clientY<rect.top+22)list.scrollTop-=18;
    if(event.clientY>rect.bottom-22)list.scrollTop+=18;
    const under=document.elementFromPoint(event.clientX,event.clientY)?.closest('.deskRow');
    target=under!==row?under:null;
    target?.classList.add('target');
   }
   handle.onpointermove=track;
   handle.onpointerup=e=>{track(e);move(target?.dataset.key)};
   handle.onlostpointercapture=()=>{
    target?.classList.remove('target');row.classList.remove('moving');
    handle.onpointermove=handle.onpointerup=null;
   };
  };
 }
 function pick(skill){
  pane.replaceChildren();
  const line=tag(pane,'div','','deskLine');
  tag(line,'h3',t(skill?'Pin skills|固定技能':'Add tools|添加工具'));
  button(line,'← Back to order|← 返回排序',()=>{arrange();pane.querySelector('.deskAdd button').focus()},'link');
  const input=tag(pane,'input');input.type='search';
  input.placeholder=t(skill?'Search skills · Favorites first|搜索技能，收藏的排在前面':'Search tools|搜索工具');
  input.setAttribute('aria-label',input.placeholder);
  const results=tag(pane,'div','','deskRows picker');
  const prefix=skill?'skill:':'tool:';
  refresh=()=>{
   const terms=input.value.toLowerCase().trim().split(/\s+/);
   const matches=[...entries].filter(([k,x])=>{
    if(!k.startsWith(prefix)||(!skill&&x.query))return false;
    const text=[x.title,x.note,x.desc,x.id,groups[x.group],x.tags].join(' ').toLowerCase();
    return terms.every(term=>text.includes(term));
   });
   if(skill)matches.sort((a,b)=>Number(saved.has(b[1].id))-Number(saved.has(a[1].id)));
   results.replaceChildren();results.scrollTop=0;
   if(!matches.length)tag(results,'p',t(skill&&!ready?'Loading skills…|正在加载技能…':'No matches. Try a shorter name.|没找到，换个短一点的词试试。'));
   let index=0;
   function more(){
    results.querySelector('.deskMore')?.remove();
    for(const [key,x] of matches.slice(index,index+30)){
     const row=tag(results,'div','','deskRow');
     icon(row,key);
     const label=tag(row,'span',t(x.title),'deskLabel');
     tag(label,'small',(skill&&saved.has(x.id)?'♥ ':'')+(skill?t(groups[x.group]):t(x.note)));
     const action=button(row,'',()=>{
      draft=toggle(draft,key);update();
     });
     function update(){
      const on=DeskLayout.keys(draft,recommended(draft)).includes(key);
      action.disabled=!skill&&draft.items.includes(aliases.get(key));
      if(action.disabled){
       action.textContent=t('✓ Pinned|✓ 已固定');action.setAttribute('aria-label',action.textContent+' '+t(x.title));return;
      }
      action.textContent=t(on?'✓ Added|✓ 已添加':skill?'Pin|固定':'Add|添加');
      action.setAttribute('aria-pressed',on);
      action.setAttribute('aria-label',t(on?'Remove|移除':skill?'Pin|固定':'Add|添加')+' '+t(x.title));
     }
     update();
    }
    index+=30;
    if(index<matches.length)button(results,'More|查看更多',more,'deskMore');
   }
   more();
  };
  input.oninput=refresh;refresh();input.focus();
 }
 editor.onclose=()=>{palette(layout.theme);refresh=null};
 el('editDesk').onclick=edit;
 window.addEventListener('storage',event=>{
  if(event.key===storageKey||event.key===null){
   layout=read();if(editor.open)editor.close();render();syncPins();
  }
 });
 rebuild();palette(layout.theme);
 return {render,pinButton,loaded(){ready=true;rebuild();render();if(editor.open)refresh()}};
}
