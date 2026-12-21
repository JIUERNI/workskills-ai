'use strict';
function createBookmarks(spaces){
 const key='workskills:links-v1';
 let rows=[];
 try{rows=Notebook.validate(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 const current=q=>Notebook.match(rows,q,spaces.mode);
 function store(next){
  try{localStorage.setItem(key,JSON.stringify(next));rows=next;draw();return true}
  catch{return false}
 }
 function list(box,items,manage){
  for(const x of items){
   const row=tag(box,'div','','savedSource');
   tag(row,'small',x.site==='Tieba'?t('Tieba|贴吧'):x.site==='Zhihu'?t('Zhihu|知乎'):x.site);
   const a=link(row,'',x.url,'link');a.textContent=x.label+' ↗';
   button(row,'Make a skill|做成技能',()=>{
    try{
     sessionStorage.setItem('workskills:once-link',JSON.stringify(x));
     location.assign((zh?'zh/':'en/')+'experience/?mode='+spaces.mode+'&from=saved#builder');
    }catch{open();el('linkHint').textContent=t('Session storage is disabled.|浏览器未允许暂存链接。')}
   });
   if(manage)button(row,'Remove|移除',()=>{
    if(store(rows.filter(n=>n!==x)))manage();
    else el('linkHint').textContent=t('Unable to save.|浏览器没有允许保存。');
   });
  }
 }
 function open(){
  const body=openPanel(t(spaces.life?'Life bookmarks|生活收藏夹':'Work bookmarks|办公收藏夹'));
  tag(body,'p',t('Save a Zhihu, Tieba, Apple or Microsoft support link with your own search words. Only saved in this browser.|把想再看的贴吧、知乎原帖或微软、苹果帮助页放在这里，写几个自己记得住的词。仅保存在当前浏览器。'));
  const form=tag(body,'form','','bookmarkForm');
  const field=(label,type,placeholder,max)=>{
   const l=tag(form,'label',t(label)),input=tag(l,'input');input.type=type;input.required=true;input.placeholder=placeholder;input.maxLength=max;return input;
  };
  const url=field('Post link|原帖链接','url','https://…',1200);
  const label=field('My keywords|我的关键词','text',t(spaces.life?'Weekend packing|周末出游 行李清单':'Meeting notes|会议记录 跟进清单'),100);
  const save=tag(form,'button',t('Save link|保存链接'),'primary');save.type='submit';
  const hint=tag(form,'p');hint.id='linkHint';hint.setAttribute('role','status');
  form.onsubmit=e=>{
   e.preventDefault();
   const item=Notebook.clean({mode:spaces.mode,url:url.value,label:label.value});
   if(!item){hint.textContent=t('Use an HTTPS post, answer or article link and enter keywords.|请填写关键词，并使用贴吧帖子、知乎问题、回答或专栏文章的 HTTPS 链接。');return}
   const next=[item,...rows.filter(x=>x.mode!==item.mode||x.url!==item.url)];
   if(next.length>1000||!store(next)){hint.textContent=t('Check browser storage or the 1,000 link limit.|请检查本机存储权限或是否已满 1000 条。');return}
   open();el('linkHint').textContent=t('Saved. Search using your keywords.|存好了。在首页搜关键词就能找到。');
  };
  const items=current('');
  if(items.length){
   list(body,items,open);
   button(body,'Export these links for Skill ↓|导出本区索引给 Skill ↓',()=>{
    const href=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.download='workskills-'+spaces.mode+'.json';a.href=href;a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);
   });
  }
 }
 el('bookmarks').onclick=open;
 return q=>{
  const box=el('linkResults');box.replaceChildren();const hits=q?current(q):[];
  box.hidden=!hits.length;
  if(hits.length){tag(box,'h3',t('My bookmarks|我的原帖'));list(box,hits.slice(0,6))}
  return hits.length;
 };
}
