'use strict';
function extractPosts(data){
 const out=new Map();
 for(const issue of data){
  if(issue.state!=='open'||issue.pull_request||!Number.isSafeInteger(issue.number)||issue.number<=0)continue;
  const title=String(issue.title||'').match(/^\[share\]\s*(.+)$/i)?.[1]?.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,110);
  const handle=issue.user?.login;
  if(!title||!/^[-\w]{1,45}$/.test(handle||''))continue;
  out.set(issue.number,{title,number:issue.number,handle,votes:Math.max(0,Number(issue.reactions?.['+1'])||0),comments:Math.max(0,Number(issue.comments)||0)});
 }
 return [...out.values()];
}
if(typeof module!=='undefined')module.exports=extractPosts;
else (async()=>{
 const $=id=>document.getElementById(id),cn=document.documentElement.lang.startsWith('zh'),gh='https://github.com/JIUERNI/workskills-ai/issues/';
 let life=false,refresh=()=>{};
 for(const b of document.querySelectorAll('[data-category]'))b.onclick=()=>{
  for(const n of document.querySelectorAll('[data-category]'))n.setAttribute('aria-pressed',n===b);
  for(const card of document.querySelectorAll('[data-group]'))card.hidden=(card.dataset.group==='工作')===life||!!b.dataset.category&&b.dataset.category!==card.dataset.group;
 };
 areaSwitch($('topic'),value=>{
  life=value;refresh();$('draft').dispatchEvent(new Event('input'));$('topic').hidden=!life;
  for(const b of $('topic').children)b.hidden=b.dataset.category==='工作';
  $('topic').firstElementChild.click();
  $('postTitle').placeholder=life?(cn?'我怎么只带一个背包出门':'How I pack a carry-on'):(cn?'开完会我做的三件事':'My post-meeting checklist');
 });
 let draft=null;
 $('draft').oninput=()=>{$('previewPost').hidden=true;draft=null};
 $('draft').onsubmit=e=>{
  e.preventDefault();
  const title=$('postTitle').value.trim(),body=$('bodyText').value.trim();
  if(!title||body.length<12){$('previewPost').hidden=false;$('saveDraft').disabled=$('publishBtn').disabled=true;$('previewText').textContent=cn?'请填写名称和至少 12 个字的说明。':'Add a title and at least 12 characters.';return}
  draft={title:'[Share] '+(life?'[Life] ':'[Work] ')+title,body:$('format').value+'\n\n'+body};
  $('previewText').textContent=draft.title+'\n\n'+draft.body;
  $('previewPost').hidden=false;$('saveDraft').disabled=$('publishBtn').disabled=false;
 };
 $('saveDraft').onclick=()=>{
  if(!draft)return;
  const url=URL.createObjectURL(new Blob(['# '+draft.title.slice(8)+'\n\n'+draft.body+'\n'],{type:'text/markdown'}));
  const link=document.createElement('a');link.href=url;link.download='my-method.md';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
 };
 $('publishBtn').onclick=()=>{if(draft)window.open(gh+'new?'+new URLSearchParams(draft),'_blank','noopener,noreferrer')};
 const box=$('feed');
 try{
  const res=await fetch('https://api.github.com/repos/JIUERNI/workskills-ai/issues?state=open&per_page=100&sort=created&direction=desc',{credentials:'omit',signal:AbortSignal.timeout(9000)});
  if(!res.ok)throw Error();
  const allPosts=extractPosts(await res.json());
  function draw(popular){
   const posts=allPosts.filter(x=>x.title.startsWith(life?'[Life] ':'[Work] '));
   $('latest').setAttribute('aria-pressed',!popular);$('popular').setAttribute('aria-pressed',popular);
   box.replaceChildren();
   if(!posts.length)box.textContent=cn?'这里还没有分区投稿。来分享第一个方法吧。':'No recent posts for this space. Share the first one.';
   for(const x of posts.sort((a,b)=>(popular?b.votes-a.votes:0)||b.number-a.number)){
    const row=document.createElement('div');row.className='entry';
    const title=document.createElement('a');title.href=gh+x.number;title.textContent=x.title.slice(7);
    const handle=document.createElement('a');handle.href='https://github.com/'+x.handle;handle.textContent='@'+x.handle+' ↗';
    const reaction=document.createElement('a');reaction.href=title.href;reaction.textContent='👍 '+x.votes+' · '+x.comments+(cn?' 条评论 ↗':' comments ↗');
    row.append(title,handle,reaction);box.append(row);
   }
  }
  refresh=()=>draw(false);
  $('latest').onclick=()=>draw(false);$('popular').onclick=()=>draw(true);draw(false);
 }catch{box.textContent=cn?'暂时无法读取 GitHub，请通过上面的链接查看讨论。':'GitHub is unavailable. Use the discussion link above.'}
})();
