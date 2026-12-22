'use strict';
const RunUI=(()=>{
 const R=PairRuns;
 const cn=()=>document.documentElement.lang.startsWith('zh');
 const tr=s=>s.split('|')[+cn()]||s.split('|')[0];
 const node=(p,type,value='',cls='')=>{
  const n=document.createElement(type);n.textContent=value;n.className=cls;p.append(n);return n;
 };
 const btn=(p,s,fn,cls='')=>{const b=node(p,'button',tr(s),cls);b.type='button';b.onclick=fn;return b};
 const link=(p,s,url)=>{const a=node(p,'a',tr(s),'bodylink');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const duration=n=>n<60?n+tr(' s| 秒'):Math.floor(n/60)+tr('m | 分 ')+(n%60?n%60+tr('s| 秒'):'');
 const amount=(n,u)=>u+' '+(n/100).toFixed(n%1?3:2);
 const root=()=>'/workskills-ai/'+(cn()?'zh':'en')+'/';
 const url=r=>r.flow===R.native.id?root()+'price-check/':'/workskills-ai/?'+new URLSearchParams({lang:cn()?'zh':'en',mode:Atlas.space(R.flows.find(f=>f.id===r.flow)),kind:'flows',workflow:r.flow,pair:r.skill,agent:r.agent})+'#browse';
 const costs=s=>s.costs.map(x=>amount(x.cents,x.unit)+' (n='+x.n+')').join(' · ')||'—';
 function summary(p,rows){
  const s=R.stats(rows);
  const box=node(p,'div','','runMetrics');
  const item=(title,value,desc)=>{
   const col=node(box,'div');node(col,'small',tr(title));node(col,'strong',value);node(col,'small',desc);
  };
  item('Success|成功率',s.n?s.percent+'%':'—',s.ok+' / '+s.n+tr(' worked| 次成功'));
  item('Median time|耗时中位数',s.n?duration(s.seconds):'—','n='+s.n);
  item('Median spend|费用中位数',costs(s),tr('Excludes unknown costs|未填费用不计入'));
  if(s.n&&s.n<5)node(p,'small',tr('Fewer than 5 reports. Treat as preliminary.|不足 5 条，仅供参考。'));
 }
 let publicData=null;
 function setPublic(rows){publicData=rows;refresh()}
 function refresh(){
  const local=R.history();
  for(const box of document.querySelectorAll('[data-run-key]')){
   const mine=local.filter(r=>R.key(r)===box.dataset.runKey);
   const shared=publicData&&publicData.filter(r=>R.key(r)===box.dataset.runKey);
   box.replaceChildren();
   if(box.classList.contains('runBadge')){
    const s=R.stats(shared?.length?shared:mine);
    if(s.n)node(box,'small',(shared?.length?tr('Public|公开反馈'):tr('This device|本机'))+' · '+s.ok+'/'+s.n+tr(' succeeded · | 成功 · ')+duration(s.seconds)+' · '+costs(s));
    continue;
   }
   node(box,'b',tr('Public reports|公开反馈')+(shared?.length?' · '+shared.length:''));
   if(shared?.length)summary(box,shared);
   else node(box,'small',tr(publicData===null?'Loading…|正在读取…':publicData===false?'Public data unavailable|暂时无法读取公开数据':'No reports yet|暂无数据'));
   if(mine.length){node(box,'b',tr('This device|本机记录'));summary(box,mine)}
   link(box,'All combinations & history ↗|查看各组合统计和我的记录 ↗',root()+'runs/'+(Atlas.space(R.flows.find(f=>f.id===box.dataset.runKey.split('~')[0]))==='life'?'?mode=life':''));
  }
 }
 function badge(p,r){
  node(p,'div','','runBadge').dataset.runKey=R.key(r);
 }
 function publish(p,row){
  const d=node(p,'details','','runShare');
  node(d,'summary',tr('Join the first 100 · preview a public report|参加首批 100 人试用 · 预览公开反馈'));
  node(d,'p',tr('Optional. GitHub will show your account and the fields below. Check the draft and submit there. Never add business data. Deleting a local record does not delete an issue.|自愿参加。GitHub 将公开你的账号和下列字段。请在 GitHub 确认后提交，勿添加业务数据。本机删除不影响已发布的反馈。'));
  let consent;
  const role=WorkProfile.get().role;
  if(role&&(row.flow===R.native.id||Object.hasOwn(WorkProfile.tasks,row.flow))){
   const label=node(d,'label','','runConfirm');
   consent=node(label,'input');consent.type='checkbox';
   label.append(tr(' Also share my current role · | 同时公开我的当前岗位 · ')+tr(WorkProfile.roles[role][0]));
  }
  const preview=node(d,'pre'),a=link(d,'Review on GitHub ↗|去 GitHub 确认 ↗','#');
  function update(){
   const draft=R.draft({...row,role:consent?.checked?role:undefined});
   preview.textContent=draft.body;a.href=draft.url;
  }
  if(consent)consent.onchange=update;
  update();
 }
 function mount(p,record,options={}){
  const meta={flow:record.flow,skill:record.skill,agent:record.agent||''};
  const section=node(p,'section','','runSection');
  const stats=node(section,'div','','runStats');stats.dataset.runKey=R.key(meta);
  refresh();
  const d=node(section,'details','','runInput');
  node(d,'summary',tr('Record a real attempt|记录实际使用结果'));
  d.open=!!options.open;
  const form=node(d,'form');form.autocomplete='off';form.method='dialog';
  node(form,'p',tr('Use your own task. Success means the result passed your check. Include failed attempts. Skip demos and tests.|仅记录自己的实际任务。通过验收才算成功，卡住也可以记。请勿记录演示或试算。'));
  const line=node(form,'div','','runFields');
  const label=s=>node(line,'label',tr(s));
  const outcome=node(label('Result|验收结果'),'select');outcome.name='outcome';outcome.required=true;
  for(const [v,s] of [['','Select…|请选择'],['worked','Passed|成功'],['stuck','Failed or stuck|失败或卡住']])outcome.add(new Option(tr(s),v));
  const num=(caption,name,min,max)=>{
   const x=node(label(caption),'input');x.name=name;x.type='number';x.min=min;x.max=max;x.inputMode='decimal';return x;
  };
  const seconds=num('Elapsed seconds|总耗时（秒）','seconds',1,604800);seconds.required=true;seconds.step=1;
  if(options.elapsed)seconds.value=options.elapsed;
  const cost=num('Extra cost|额外费用','cost',0,9999999.99);cost.step='.01';cost.placeholder=tr('Unknown|未知可留空');
  if(options.free)cost.value=0;
  const unit=node(label('Currency|币种'),'select');unit.name='unit';
  for(const id of cn()?['CNY','USD']:['USD','CNY'])unit.add(new Option(id,id));
  node(form,'small',tr('Include preparation through review. Enter direct tool or API fees only. Free = 0. Unknown = blank.|从准备到验收。费用只填本次工具或接口支出，免费填 0，未知留空。'));
  const timerKey='ws-timer:'+R.key(meta)+':'+meta.agent;
  let since=0;
  if(!options.elapsed){
   try{since=Number(sessionStorage.getItem(timerKey))||0}catch{}
   const timer=btn(form,'Start timer|开始计时',()=>{
    if(since){seconds.value=Math.max(1,Math.round((Date.now()-since)/1000));since=0}
    else since=Date.now();
    try{sessionStorage.setItem(timerKey,String(since))}catch{}
    update();
   },'runClock');
   function update(){
    timer.textContent=tr(since?'Stop and fill time|停止并填入耗时':'Start timer|开始计时');
    seconds.readOnly=!!since;
    if(since){seconds.value='';d.open=true}
   }
   update();
  }
  const consent=node(form,'label','','runConfirm'),check=node(consent,'input');check.type='checkbox';check.required=true;
  consent.append(tr(' I used this combination on a real task.| 我已在实际任务中使用这个组合。'));
  const save=node(form,'button',tr('Save on this device|保存到本机'),'primary');save.type='submit';
  const notice=node(form,'p');notice.setAttribute('role','status');
  form.onsubmit=e=>{
   e.preventDefault();
   if(since){notice.textContent=tr('Stop the timer first.|请先停止计时。');return}
   const row=R.clean({...meta,outcome:outcome.value,seconds:seconds.valueAsNumber,cents:cost.value===''?null:Math.round(cost.valueAsNumber*100),unit:unit.value});
   if(!row){notice.textContent=tr('Check your entries.|请检查填写的数字。');return}
   try{R.save([{...row,at:Date.now()},...R.history()])}
   catch{notice.textContent=tr('Storage unavailable. Nothing saved.|浏览器存储不可用，记录未保存。');return}
   form.replaceChildren();node(form,'b',tr('Saved locally. Nothing was sent.|已保存在本机，未上传。'));
   publish(form,row);
   link(form,'My history ↗|我的记录 ↗',root()+'runs/'+(Atlas.space(R.flows.find(f=>f.id===meta.flow))==='life'?'?mode=life':'')+'#mine');
   refresh();
  };
  return section;
 }
 async function load(){
  const el=document.getElementById('audience');
  try{
   const issues=await R.issues();
   el.textContent=R.accounts(issues)+tr(' / 100 reporting accounts| / 100 个反馈账号');
   const jobs=document.getElementById('runJobs');
   if(jobs&&new URLSearchParams(location.search).get('mode')!=='life'){
    jobs.hidden=false;
    const stats=R.audience(issues);
    if(!stats.length)node(jobs,'p',tr('No voluntary role reports yet.|还没有人自愿公开岗位。'));
    for(const x of stats)node(jobs,'p',tr(WorkProfile.roles[x.role][0])+' · '+x.count+tr(' accounts, returning on another day · | 个账号，跨日反馈 ')+x.repeat);
   }
   const rows=R.published(issues);setPublic(rows);return rows;
  }catch{el.textContent=tr('Count unavailable|人数暂不可用');setPublic(false);return false}
 }
 return {load,mount,refresh,setPublic,badge,summary,node,btn,link,root,url,tr,publish,duration,amount};
})();
