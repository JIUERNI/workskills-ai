'use strict';
const fs=require('fs'),path=require('path'),methods=require('../docs/studio/methods');
const team=require('../docs/studio/team.json'),{report}=require('../eval/team');
const gh='https://github.com/JIUERNI/workskills-ai';
const topics={工作:'Work',居家:'Home',学习:'Learning',旅行:'Travel',兴趣:'Hobbies',生活:'Life'};
const bundle=gh+'/releases/download/v0.5.0/everyday-skills.zip';
const colors=['#7255e0','#157e76','#b64e39','#2767ba'];
const svg=(i)=>{
 const paths=['M4 6h16v13H4z M9 6V3h6v3M4 11h16M9 11v2m6-2v2','M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6','M3 5l9 2 9-2v14l-9 2-9-2zM12 7v14','M3 17l6-9 4 5 3-4 6 9H3zM15 4h2'];
 return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${colors[i%4]}" stroke-linecap="round" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i%4]}"/></svg>`;
};
function assets(db,write){
 const sizes=[675710816,386404992,1117320736];
 const files=require('../eval/models.json').map((m,i)=>({...m,size:sizes[i]}));
 const meta={...db,files,fields:require('../eval/work').fields};
 const tools=Object.keys(meta.fields).map(id=>{
  const src=fs.readFileSync(path.join(__dirname,'../skills',id,'scripts/check.js'),'utf8');
  return JSON.stringify(id)+':'+src.slice(src.indexOf('function check('),src.indexOf('if(require.main')).trim();
 });
 write('data/studio.js',"'use strict';\nconst StudioData="+JSON.stringify(meta)+";\nconst StudioChecks={"+tools.join(',\n')+"};\n");
}
function pages({page,T,L,lang,action,share,site,esc}){
 const work=l=>l+'/workbench/',community=l=>l+'/community/',review=l=>l+'/review/',method=(l,id)=>l+'/methods/'+id+'/';
 const scripts=names=>names.map(n=>'<script defer src="/workskills-ai/'+n+'.js"></script>').join('');
 const pills=Object.keys(topics).map(g=>`<button type="button" data-category="${g}">${T(topics[g]+'|'+g)}</button>`).join('');
 const post=gh+'/issues/new?template=share.md';
 const head=(k,h,p)=>`<div class="kicker">${k}</div><h1>${T(h)}</h1><p class="introtext">${T(p)}</p>`;
 page(community,L('Skills for life and work · Community|生活与工作技能社区'),L('Swap practical routines, copy prompts for any assistant or share your own skill on GitHub.|从收拾行李到交接班，跟着步骤做，或把提示词交给 AI。分享你自己的方法，参与讨论。'),
 `${head('COMMUNITY &nbsp; / &nbsp; WORK + LIFE','How do you do it?|这件事，你有什么好办法？','Learn a routine, adapt it for an assistant or share your own. You can read all the guides without an account.|做晚饭、整理照片、接手一个项目。可以照着步骤做，也可以把方法交给你常用的 AI。')}
 <div class="actions"><a class="button primary" href="#publish">${T('Share a skill ↓|分享我的方法 ↓')}</a><a class="button" href="#posts">${T('Community posts ↓|看大家的投稿 ↓')}</a>${action(L('Find by task →|按需求匹配 →'),site+work(lang))}${action(L('12 agent skills ↓|下载 12 个智能体技能 ↓'),bundle,'link')}</div>
 <div class="flow" id="topic"><button data-category="" aria-pressed="true">${T('All guides|全部方法')}</button>${pills}</div>
 <div class="library">${methods.map((m,i)=>`<a href="${site+method(lang,m.id)}" data-group="${m.group}"><span>${svg(i)} ${T(topics[m.group]+'|'+m.group)} · WorkSkills</span><h3>${T(m.title)} ↗</h3><p>${T(m.desc)}</p></a>`).join('')}</div>
 <section class="reading" id="posts"><h2>${T('From the community|大家的投稿')}</h2><p>${T('Open GitHub posts, newest first. Click a title to comment or vote. These submissions are unreviewed. Review linked content before use.|这里展示 GitHub 上公开、未关闭的最新投稿，尚未经编辑审核。点标题去评论或点赞，使用前请自行核实。')}</p>
 <div class="actions"><button id="latest">${T('Latest|最新')}</button><button id="popular">${T('Most liked|最多赞')}</button>${action(L('All posts ↗|全部讨论 ↗'),gh+'/issues?q=is%3Aissue+is%3Aopen+%22%5BShare%5D%22+in%3Atitle','link')}</div><div id="feed" role="status">${T('Loading…|正在读取投稿…')}</div></section>
 <section class="reading" id="publish"><h2>${T('Pass along a skill|把你的方法写下来')}</h2><p>${T('Share a personal routine, an AI prompt or a link to a skill for any agent. Draft locally. Continue to GitHub to review and publish under your account. No private details or third-party material without permission.|可以是生活小窍门、一段提示词，或任意智能体的技能链接。草稿在这里写，去 GitHub 确认后再以你的账号公开发表。请删去私人信息，分享他人作品前先确认授权。')}</p>
 <form id="draft"><label>${T('Title|方法名称')}<input id="postTitle" required maxlength="65" placeholder="${T('How I pack a carry-on|我怎么只带一个背包出门')}"></label>
 <label>${T('Format|适用方式')}<select id="format">${['Personal routine|手动方法','Reusable prompt|通用提示词','Agent skill|智能体技能'].map(n=>'<option>'+T(n)+'</option>').join('')}</select></label>
 <label>${T('Steps, tools and a worked example|适合谁、具体步骤、例子和适用限制')}<textarea required id="bodyText" maxlength="500" minlength="12"></textarea></label>
 <div class="actions"><button class="primary">${T('Preview public draft|预览公开内容')}</button>${action(L('Open blank GitHub form ↗|直接用 GitHub 表单 ↗'),post,'link')}</div></form>
 <div id="previewPost" hidden><pre class="notice" id="previewText"></pre><div class="actions"><button id="saveDraft">${T('Save Markdown locally|保存 Markdown 到本机')}</button><button id="publishBtn" class="primary">${T('Continue to GitHub ↗|带到 GitHub 确认 ↗')}</button></div><p class="muted">${T('Opening GitHub sends the draft in the URL. It may appear in browser history. Only submit public content.|点击后草稿会通过网址传给 GitHub，并可能出现在浏览历史。只有在 GitHub 点击提交后才会公开。')}</p></div></section>`,
 {'@type':'CollectionPage'},scripts(['studio/community']));
 for(const m of methods){
  const simple=['scale-recipe','pack-light','chore-turns'].includes(m.id);
  const title=L(m.title),prompt=L(m.example)+'\n'+m.steps.map((s,i)=>(i+1)+'. '+L(s)).join('\n')+'\n'+L('Ask me for missing details. Leave all external actions to me.|缺少信息先问我，涉及外部操作请留给我确认。');
  page(l=>method(l,m.id),title+L(' · Steps and prompt|的做法和通用提示词'),L(m.desc)+' '+L(m.example),
  `${head('WORKSKILLS &nbsp; / &nbsp; '+T(topics[m.group]+'|'+m.group),m.title,m.desc)}
  <div class="actions">${action(L('All routines|生活与工作方法'),site+community(lang))}${share}${action(L('Get the agent pack ↓|下载智能体技能包 ↓'),bundle)}${action(L('Share your version ↗|分享你的版本 ↗'),site+community(lang)+'#publish','link')}</div>
  ${simple?`<section class="reading" id="practice" data-method="${m.id}"><h2>${T('Try it here|动手试一下')}</h2><div id="mini"></div></section>`:''}
  <div class="grid2"><section class="panel"><h2>${T('Try it yourself|跟着这三步做')}</h2><ol class="manual">${m.steps.map(s=>'<li>'+T(s)+'</li>').join('')}</ol>
  <h3>${T('A situation to try|举个例子')}</h3><p>${T(m.example)}</p></section>
  <section class="taskbox"><h2>${T('Try with your assistant|交给 AI 试试')}</h2><p class="portable" id="prompt">${esc(prompt)}</p>
  <div class="actions"><button data-copy="prompt">${T('Copy prompt|复制提示词')}</button>${action(L('Markdown ↓|下载方法卡 ↓'),'/workskills-ai/methods/'+lang+'/'+m.id+'.md','button dl')}</div></section></div>
  <p class="muted">${T('WorkSkills editorial guide. Use as plain text in any assistant that accepts prompts. No agent-specific integration or model score is implied.|由 WorkSkills 编写。可手动使用，或复制给支持文字输入的助手。没有测试特定智能体的安装兼容性或模型成绩。')}</p>`,
  {'@type':'WebPage'},scripts(simple?['studio/practice']:[]));
 }
 const sc=team.scores;
 page(review,L('Two-model review test on 64 exception cases|两个模型一起复核的 64 道边界题'),L('Compare specialist and reviewer decisions on order arithmetic, stock, deadlines and clicks.|比较报价、库存、客服和点击率题中的初判、改判和共同错误。'),
 `${head('MODEL LAB &nbsp; / &nbsp; 02','Does a second opinion help?|再让一个模型把关，会更准吗？','One model read the checker output. A second received its proposed answer and the raw table. We scored both against labels fixed before the run.|第一个模型读取核算结果。第二个模型拿到它的答案和原表，再做一次判断。出题时已确定答案，两个模型都看不到标准答案。')}
 <div class="numbersDB">${[[sc.solver+'/64','Initial correct|初判正确'],[sc.reviewer+'/64','Review correct|复核正确'],[sc.caught,'Mistakes fixed|改对'],[sc.reversed,'New mistakes|改错']].map(([v,s])=>`<div><strong>${v}</strong>${T(s)}</div>`).join('')}</div>
 <p class="introtext">${T('The models agreed on 47 answers and both missed 8 of them. Sending only the 17 disagreements to a person would leave those 8 errors in place.|两次判断有 47 题一致，其中 8 题一起答错。如果只把 17 道分歧题交给人看，这 8 处错误仍会漏掉。')}</p>
 <div class="actions">${action(L('Try your data →|用我的数据试试 →'),site+work(lang),'button primary')}${action(L('Full records ↓|查看完整记录 ↓'),'/workskills-ai/studio/team.json')}${share}</div>
 <section class="reading"><h2>${T('Inspect each handoff|逐题查看交接过程')}</h2><p>${T('Synthetic cases with equality, off-by-one differences and reordered rows. Qwen2.5 1.5B proposed answers and Qwen2.5 0.5B reviewed them. Fixed roles and model sizes limit generalization.|模拟数据包含刚好达标、相差一单位、行序变化等情况。Qwen2.5 1.5B 初判，Qwen2.5 0.5B 复核。两者角色固定，不能由此推断其他团队的表现。')}</p>
 ${[...Map.groupBy(team.details,x=>x.job)].map(([job,rows])=>{
 const stats=report(rows),s=require('../docs/catalog').find(x=>x.id===job);
 return `<h3 class="teamTitle">${T(s.title)} · ${stats.solver}/16 → ${stats.reviewer}/16</h3>${rows.map(x=>`<details class="question"><summary>${esc(x.claim)} · ${x.solver} → ${x.reviewer} ${x.reviewer===x.expected?'✓':'×'}</summary><p>${T('Expected|正确答案')} ${x.expected} · ${x.ms.join(' / ')} ms</p><pre>${esc(x.csv+'\n\n'+x.evidence)}</pre></details>`).join('')}`}).join('')}</section>`,
 {'@type':'WebPage'},scripts([]));
 page(work,L('Match an AI model and skills to your task|按需求匹配模型和技能，在线验证结果'),L('Describe a task, check CSVs locally and test a compatible small model with your own rows.|用一句话说出需求，匹配模型和技能。浏览器本地核对报价、订单、库存、客服时限和广告点击率。'),
 require('./workspace')(T),{'@type':'WebApplication','applicationCategory':'BusinessApplication'},scripts(['catalog','match','studio/route','studio/methods','bench/check-v0.1.0','data/studio','studio/local','studio/app']));
}
function cards(write){
 for(const m of methods){
  const split=(s,i)=>s.split('|')[i];
  const description=split(m.title,0)+'. '+split(m.desc,0)+' '+split(m.title,1)+'。'+split(m.desc,1);
  let text='---\nname: '+m.id+'\ndescription: '+JSON.stringify(description)+'\n---\n\n# '+split(m.title,0)+' · '+split(m.title,1)+'\n\n';
  text+='Use the language of the request. Ask only for missing information that affects the result. Adapt these steps to the user’s situation. Leave external actions for separate confirmation.\n\n';
  for(const i of [0,1]){
   text+='## '+(i?'步骤':'Steps')+'\n\n'+m.steps.map((s,j)=>(j+1)+'. '+split(s,i)).join('\n')+'\n\n'+(i?'示例请求':'Example request')+'\n\n'+split(m.example,i)+'\n\n';
  }
  write('portable/'+m.id+'/SKILL.md',text);
 }
 for(const m of methods)for(const [i,l] of ['en','zh'].entries()){
  const t=s=>s.split('|')[i];
  write('methods/'+l+'/'+m.id+'.md','# '+t(m.title)+'\n\n'+t(m.desc)+'\n\n'+m.steps.map((s,j)=>(j+1)+'. '+t(s)).join('\n')+'\n\n'+t(m.example)+'\n\nWorkSkills AI · https://jiuerni.github.io/workskills-ai/'+l+'/methods/'+m.id+'/');
 }
}
module.exports={assets,pages,cards};
