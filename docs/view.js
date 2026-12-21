'use strict';
const el=id=>document.getElementById(id);
const param=new URLSearchParams(location.search);
let zh=param.has('lang')?param.get('lang')==='zh':navigator.language.startsWith('zh');
let group=-1;
const chosen=new Set(),t=s=>s.split('|')[zh?1:0]??s;
const groups=['Trade & sourcing|采购外贸','Data & docs|数据文档','Support|客户服务','Marketing & sales|营销销售'];
const demo=()=>'order-check.html?lang='+(zh?'zh':'en');
const panel=el('panel');
const icons=[
'M4 4h16v16H4z M8 9h8M8 14l2 2 5-5',
'M3 21h18M6 17V9M12 17V3M18 17v-5',
'M4 4h16v13H9l-5 4z M8 9h8M8 12h5',
'M4 9h4l12-5v16L8 15H4z M8 9v6l2 6H7l-2-6'];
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
function author(item){return item.repo==='JIUERNI/order-check'?t('In-house · JIUERNI|自研 · JIUERNI'):item.repo.split('/')[0]}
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
  tag(body,'div',t(own?'First-party tool. Open the sample in your browser or use the installed skill.|自研工具。可直接试用网页版，也可通过已安装的 Skill 调用。':'Third-party listing based on the linked documentation. Review the source, license and permissions before installation. We have not run this skill.|第三方条目依据原作者的说明整理，本站未运行该技能。安装前请查阅源码、许可和权限要求。'),'warning');
  const actions=tag(body,'div','','actions');
  if(own){
    link(actions,'Try in browser ↗|在线试用 ↗',demo(),'button primary');
    link(actions,'Download skill|下载 Skill','https://github.com/JIUERNI/order-check/releases/latest/download/po-confirmation-check.zip');
  }
  link(actions,'Source guide ↗|原始说明 ↗',source(item));
  link(actions,'Project ↗|项目仓库 ↗','https://github.com/'+item.repo);
  tag(body,'h3',t('Prompt for an agent with this skill installed|复制到已安装该 Skill 的智能体'));
  const text=tag(body,'textarea');text.setAttribute('aria-label',t('Prompt|调用指令'));text.readOnly=true;
  text.value=t('Use the skill |请使用技能 ')+item.id+t('. |。')+t(item.prompt);
  const btn=button(body,'Copy prompt|复制调用指令',async()=>{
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
    ['Requirements|使用条件',s=>t(s.needs)],['Limits|限制',s=>t(s.limit)],['Actions|操作',null]]){
    const row=tag(table,'tr');tag(row,'th',t(label));
    for(const s of list){const cell=tag(row,'td');if(fn)cell.textContent=fn(s);else button(cell,'View prompt →|查看指令 →',()=>show(s),'link')}
  }
  button(body,'Clear selection|清空选择',()=>{chosen.clear();panel.close();draw()},'link');
}
function draw(){
  const q=el('q').value.trim();
  const hits=rankSkills(catalog,q,group,el('ours').checked);
  el('cards').replaceChildren();
  el('compare').textContent=t('Compare|对比')+' ('+chosen.size+'/3)';
  el('compare').disabled=!chosen.size;
  el('compare').className=chosen.size?'primary':'';
  el('count').textContent=hits.length+t(' skills · Local keyword matching| 个技能 · 本地关键词匹配');
  [...el('tabs').children].forEach((btn,i)=>{btn.className=i-1===group?'on':'';btn.setAttribute('aria-pressed',i-1===group)});
  for(const {item,matched} of hits){
    const selected=chosen.has(item);
    const card=tag(el('cards'),'article','','g'+item.group+(selected?' selected':''));
    const row=tag(card,'div','','flex'),icon=tag(row,'span','','icon');
    icon.innerHTML='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+icons[item.group]+'"/></svg>';
    const choose=button(row,selected?'✓ Selected|✓ 已选择':'+ Compare|＋ 对比',()=>{
      if(selected)chosen.delete(item);
      else if(chosen.size<3)chosen.add(item);
      else{compare();return}
      draw();
    },'choose');
    choose.setAttribute('aria-pressed',selected);
    tag(card,'h3',t(item.title));
    const by=tag(card,'div','','by');
    tag(by,item===catalog[0]?'b':'span',author(item));by.append('  ·  '+t(groups[item.group]));
    tag(card,'p',t(item.desc));
    if(matched.length)tag(card,'div',t('Matched · |命中 · ')+matched.slice(0,4).join(' / '),'hit');
    const foot=tag(card,'div','','foot');
    button(foot,'Details & prompt →|详情与指令 →',()=>show(item),'link');
    if(item===catalog[0])link(foot,'Try now ↗|在线试用 ↗',demo(),'button primary');
    else link(foot,'Source ↗|查看来源 ↗',source(item),'button');
  }
  if(!hits.length){
    const box=tag(el('cards'),'div','','empty');
    tag(box,'h3',t('No matches yet|暂时没有匹配的 Skill'));
    tag(box,'p',t('Try a shorter task name or request a skill below.|试试更短的任务名称，或在下方提交需求。'));
    button(box,'Reset filters|重置筛选',()=>search(''));
  }
}
function search(s){el('q').value=s;group=-1;el('ours').checked=false;draw()}
function jump(){el('browse').scrollIntoView({block:'start'})}
function language(){
  document.documentElement.lang=zh?'zh-CN':'en';
  document.querySelectorAll('[data-i]').forEach(n=>n.textContent=t(n.dataset.i));
  el('lang').textContent=t('中文|EN');
  el('try').href=demo();
  el('q').placeholder=t('Compare quotes|比如，帮我比较供应商报价');
  el('q').setAttribute('aria-label',el('q').placeholder);
  el('examples').replaceChildren();tag(el('examples'),'span',t('Try|试试'));
  for(const q of ['Check a PO|核对采购单','Review an Excel quote|审查报价表','Build a dashboard|制作数据看板']){
    button(el('examples'),q,()=>{search(t(q));jump()});
  }
  el('tabs').replaceChildren();
  ['All skills|全部技能',...groups].forEach((name,i)=>button(el('tabs'),name,()=>{group=i-1;draw()}));
  draw();
}
el('q').oninput=draw;el('q').onkeydown=e=>{if(e.key==='Enter')jump()};
el('go').onclick=()=>{draw();jump()};
el('compare').onclick=compare;
el('ours').onchange=draw;
el('lang').onclick=()=>{zh=!zh;language()};
language();
