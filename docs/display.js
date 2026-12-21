'use strict';
(()=>{
 const root=document.documentElement,key='workskills:reading';
 const defaults={size:'100',theme:'day',spacing:'normal',motion:'auto'};
 function read(){
  const state={...defaults};
  try{
   const d=JSON.parse(localStorage.getItem(key));
   for(const [k,v] of Object.entries({size:['90','100','115','130'],theme:['day','paper','night','system'],spacing:['normal','loose'],motion:['auto','off']})){
    if(v.includes(d?.[k]))state[k]=d[k];
   }
  }catch{}
  return state;
 }
 let state=read();
 const media=matchMedia('(prefers-color-scheme: dark)');
 function apply(){
  root.style.fontSize=state.size+'%';
  root.dataset.theme=state.theme==='system'?(media.matches?'night':'day'):state.theme;
  root.dataset.spacing=state.spacing;root.dataset.motion=state.motion;
  root.dataset.scale=state.size;
 }
 apply();media.addEventListener('change',apply);
 function init(){
  const nav=document.querySelector('header nav');
  if(!nav)return;
  const icon='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2h4l.7 2.7 2 .9 2.5-1.4 2 3.5-2 1.9v4.8l2 1.9-2 3.5-2.5-1.4-2 .9L14 22h-4l-.7-2.7-2-.9-2.5 1.4-2-3.5 2-1.9V9.6l-2-1.9 2-3.5 2.5 1.4 2-.9z"/><circle cx="12" cy="12" r="3.4"/></svg>';
  const open=document.createElement('button'),dlg=document.createElement('dialog');
  open.id='settings';open.type='button';open.innerHTML=icon+'<span></span>';open.setAttribute('aria-haspopup','dialog');
  dlg.id='reading';dlg.setAttribute('aria-labelledby','readTitle');nav.append(open);document.body.append(dlg);
  const t=x=>x.split('|')[+root.lang.startsWith('zh')];
  function title(){
   open.title=t('Display settings|显示设置');
   open.setAttribute('aria-label',open.title);open.lastElementChild.textContent=t('Settings|设置');
  }
  title();new MutationObserver(title).observe(root,{attributes:true,attributeFilter:['lang']});
  const field=(name,label,values)=>'<fieldset><legend>'+t(label)+'</legend><div>'+values.map(([v,l])=>'<label><input type="radio" name="'+name+'" value="'+v+'"><span>'+t(l)+'</span></label>').join('')+'</div></fieldset>';
  function render(){
   dlg.innerHTML='<div class="flex"><h2 id="readTitle">'+t('Display settings|显示设置')+'</h2><button class="closePrefs" aria-label="'+t('Close|关闭')+'">×</button></div>'+
    field('size','Text size|字体大小',[['90','Small|小'],['100','Default|标准'],['115','Large|大'],['130','Larger|特大']])+
    field('theme','Theme|页面配色',[['day','Light|明亮'],['paper','Paper|暖纸'],['night','Dark|深色'],['system','Auto|随系统']])+
    field('spacing','Line spacing|正文行距',[['normal','Default|标准'],['loose','Roomy|宽松']])+
    field('motion','Motion|动效',[['auto','Default|跟随系统'],['off','Reduce|减少动效']])+
    '<p id="readPreview">'+t('A quiet moment to learn something new. 123|今天也给好奇心留点时间。Aa 123')+'</p><div class="flex"><button class="link" id="restorePrefs">'+t('Reset|恢复默认')+'</button><button class="primary" id="donePrefs">'+t('Done|完成')+'</button></div><small role="status" id="prefsStatus"></small>';
   for(const n of dlg.querySelectorAll('input'))n.checked=n.value===state[n.name];
   dlg.querySelector('.closePrefs').onclick=dlg.querySelector('#donePrefs').onclick=()=>dlg.close();
   dlg.querySelector('#restorePrefs').onclick=()=>{state={...defaults};render();save()};
  }
  function save(){
   apply();
   try{localStorage.setItem(key,JSON.stringify(state));dlg.querySelector('small').textContent=t('Saved in this browser|已保存在当前浏览器')}
   catch{dlg.querySelector('small').textContent=t('Changes apply to this page only.|当前仅本页生效。')}
  }
  dlg.onchange=e=>{state[e.target.name]=e.target.value;save()};
  open.onclick=()=>{render();dlg.showModal()};
  window.addEventListener('storage',e=>{if(e.key===key){state=read();apply();if(dlg.open)render()}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();