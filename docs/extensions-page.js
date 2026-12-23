'use strict';
(()=>{
 const $=id=>document.getElementById(id),agent=$('extAgent'),type=$('extType'),q=$('cxQuery');
 const t=(en,cn)=>document.documentElement.lang.startsWith('zh')?cn:en;
 const filter=$('extFilter');
 const trendButtons=document.querySelectorAll('.trendTabs button');
 for(const tab of trendButtons)tab.onclick=()=>{
  for(const b of trendButtons){
   b.setAttribute('aria-pressed',String(b===tab));
   $(b.getAttribute('aria-controls')).hidden=b!==tab;
  }
 };
 const ledgerKey=x=>'ws.ext.usage.1.'+x.id+'@'+(x.url.match(/\/[a-f0-9]{40}/)?.[0]||x.url);
 function historyFor(x){
  try{
   const rows=JSON.parse(localStorage.getItem(ledgerKey(x))||'[]');
   return rows.filter(r=>r&&x.agents.includes(r.agent)&&typeof r.ok==='boolean'&&Number.isSafeInteger(r.time)&&r.time>0&&r.time<=8640000000000000&&['USD','CNY'].includes(r.unit)&&(r.amount===null||Number.isSafeInteger(r.amount)&&r.amount>=0&&r.amount<=1e12));
  }catch{return []}
 }
 const money=(unit,n)=>unit+' '+(n/1e6).toFixed(6).replace(/0{0,4}$/,'');
 function updateLedger(x,open=false){
  const box=$(x.id).querySelector('details.extLedger');
  if(!box)return;
  const rows=historyFor(x),title=box.querySelector('small'),panel=box.querySelector('[data-panel]');
  const totals=[];
  for(const unit of ['CNY','USD']){
   const billed=rows.filter(r=>r.unit===unit&&r.amount!==null);
   if(billed.length)totals.push(money(unit,billed.reduce((n,r)=>n+r.amount,0)));
  }
  const unknown=rows.filter(r=>r.amount===null).length;
  if(unknown)totals.push(unknown+t(' unknown',' 次费用未知'));
  title.textContent=rows.length?[rows.filter(r=>r.ok).length+'/'+rows.length+t(' worked',' 次成功'),...totals].join(' · '):t('No records','暂无记录');
  if(!open){box.ontoggle=()=>{if(box.open)updateLedger(x,true)};return}
  panel.innerHTML=`<p>${t('Log a completed attempt on this version. Use the extra charge shown on your bill. Leave blank if unknown.','试过这个版本再记。填账单上的单次额外支出，没花钱填 0，不清楚留空。')}</p>
  <form><select name="client" aria-label="${t('Client','助手')}"></select>
  <select name="outcome" required aria-label="${t('Result','试用结果')}"><option value="">${t('Result','试用结果')}</option><option value="yes">${t('Worked','成功')}</option><option value="no">${t('Failed','失败')}</option></select>
  <input name="bill" type="number" min="0" max="1000000" step="0.000001" inputmode="decimal" placeholder="${t('Charge (optional)','金额（选填）')}" aria-label="${t('Charge','额外支出')}">
  <select name="unit" aria-label="${t('Currency','币种')}"><option>CNY</option><option>USD</option></select><button>${t('Save locally','存到本机')}</button></form><output role="status"></output><ol></ol>`;
  const form=panel.querySelector('form');
  for(const id of x.agents)form.elements.client.add(new Option(t(...Extensions.platforms[id].split('|').concat(Extensions.platforms[id].split('|')[0])),id));
  if(x.agents.includes(agent.value))form.elements.client.value=agent.value;
  function save(next){
   try{
    if(next.length)localStorage.setItem(ledgerKey(x),JSON.stringify(next));else localStorage.removeItem(ledgerKey(x));
   }catch{panel.querySelector('output').textContent=t('Browser storage unavailable. Not saved.','浏览器无法存储，未保存。');return}
   updateLedger(x,true);draw(false);
  }
  form.onsubmit=e=>{
   e.preventDefault();
   const data=new FormData(form),v=data.get('bill');
   save([{agent:data.get('client'),ok:data.get('outcome')==='yes',time:Date.now(),unit:data.get('unit'),amount:v===''?null:Math.round(Number(v)*1e6)},...historyFor(x)]);
  };
  rows.forEach((r,i)=>{
   const li=document.createElement('li'),del=document.createElement('button');
   li.textContent=[new Date(r.time).toLocaleDateString(),Extensions.platforms[r.agent].split('|')[0],r.ok?t('Worked','成功'):t('Failed','失败'),r.amount===null?t('Unknown','费用未知'):money(r.unit,r.amount)].join(' · ')+' ';
   del.type='button';del.textContent=t('Delete','删除');del.onclick=()=>save(historyFor(x).filter(row=>row.time!==r.time));
   li.append(del);panel.querySelector('ol').append(li);
  });
 }
 const pass=x=>({all:()=>true,social:()=>!!x.social,domestic:()=>$(x.id).hasAttribute('data-domestic'),tested:()=>$(x.id).hasAttribute('data-tested'),added:()=>x.id.startsWith('auto-')&&x.audit.state==='ok',watch:()=>!!x.audit.checked,license:()=>!!x.audit.license,review:()=>x.review||x.audit.state==='stale',mine:()=>historyFor(x).length>0}[filter.value]?.()??true);
 for(const x of Extensions.list)updateLedger(x);
 const params=new URLSearchParams(location.search);
 if([...filter.options].some(o=>o.value===params.get('filter')))filter.value=params.get('filter');
 agent.value=params.get('agent')||'';type.value=params.get('type')||'';q.value=(params.get('q')||'').slice(0,120);
 function draw(update=true){
  const found=Extensions.search(q.value).filter(x=>pass(x)&&(!agent.value||x.agents.includes(agent.value))&&(!type.value||type.value===x.type));
  const keys=new Set(found.map(x=>x.id));
  for(const x of Extensions.list)$(x.id).hidden=!keys.has(x.id);
  $('skill-tests').hidden=filter.value!=='tested'||!!(q.value||agent.value||type.value);
  $('community').hidden=!!(q.value||agent.value||type.value||!['all','social'].includes(filter.value));
  $('socialButton').setAttribute('aria-pressed',String(filter.value==='social'));
  $('cxEmpty').hidden=!!keys.size;
  const count=k=>found.filter(x=>x.type===k).length;
  $('extCount').textContent=Object.keys(Extensions.types).map(k=>count(k)+' '+Extensions.types[k].split('|')[Number(document.documentElement.lang.startsWith('zh'))]).join(' · ');
  const u=new URL(location.href);
  if(update){
   u.hash='';
   for(const [k,val] of [['filter',filter.value==='all'?'':filter.value],['agent',agent.value],['type',type.value],['q',q.value]])val?u.searchParams.set(k,val):u.searchParams.delete(k);
   history.replaceState(null,'',u);
  }
  for(const a of document.querySelectorAll('header nav a'))if(a.pathname.endsWith('/extensions/')){a.search=u.search;a.hash=u.hash}
 }
 $('socialButton').onclick=()=>{filter.value=filter.value==='social'?'all':'social';draw()};
 filter.onchange=agent.onchange=type.onchange=q.oninput=()=>draw();
 $('extReset').onclick=()=>{filter.value='all';agent.value=type.value=q.value='';draw()};
 for(const b of document.querySelectorAll('[data-anchor]'))b.onclick=async()=>{
  const url=new URL(location.pathname,location.origin);url.hash=b.dataset.anchor;
  try{await navigator.clipboard.writeText(url.href);b.textContent=t('Copied','已复制')}
  catch{window.prompt(t('Copy link','复制链接'),url.href)}
 };
 if(/^#(?:skill-tests|score-)/.test(location.hash))filter.value='tested';
 draw(false);
 const section=$(location.hash.slice(1));
 if(section?.classList.contains('choiceScore'))section.open=true;
 if(section?.closest('#skill-tests')||section?.id==='extCount')section.scrollIntoView();
 window.addEventListener('hashchange',()=>{
  const anchor=$(location.hash.slice(1));
  if(anchor?.classList.contains('choiceScore')){
   anchor.open=true;
   anchor.scrollIntoView();
  }
 });
 const target=Extensions.list.find(x=>'#'+x.id===location.hash);
 if(target){
  if($(target.id).hidden){filter.value="all";agent.value=type.value=q.value='';draw(false)}
  $(target.id).scrollIntoView({block:'center'});
 }
})();
