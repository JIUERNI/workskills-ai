'use strict';
function setupDiscovery(){
 let expanded=false,pick=0;
 let features=[];
 const picks=[
  ['anime/','A paper train at midnight|如果末班车是纸做的呢？','A clockmaker is late. Time freezes. How would you end this four-panel comic?|钟表匠没赶上车，时间却突然停了。换个结局，写下你的四格漫画。','Write the ending →|我来写结局 →','train',5,10],
  ['methods/scale-recipe/','Two more for dinner?|今晚多来两位朋友','A recipe for four, a table for six. See what to add.|四人份的蛋糕，六个人一起吃。改一下人数，看看还得加多少面粉。','Scale a recipe →|算算用量 →','dinner',8,1],
  ['methods/pack-light/','One bag for the weekend|周末，只背一个包出门','Got the charger? Tick off your essentials before you zip up.|衣服塞好了，充电线还在床头吗？拉上拉链前，再对一次清单。','Check my bag →|看看少带了什么 →','trip',7,3],
  ['methods/meeting-actions/','Who’s doing what by Friday?|周五之前，谁来跟进？','“Let’s circle back” is easy to forget. Give each action an owner and a date.|会上说了好几个“回头跟进”。趁还记得，写清楚谁来做、哪天交。','Tidy my notes →|整理会议纪要 →','notes',6,8],
  ['workbench/?job=stock-gap','Can we ship all 34?|这笔订单，接得下吗？','42 in stock, 9 on hold. Check before you reply.|仓库还有 42 件，别人预订了 9 件。客户现在要 34 件，先算清再回消息。','Check stock →|算算库存 →','stock',0,0],
  ['skills/build-dashboard/','A story in a spreadsheet|表格里藏着什么趋势？','Start with one question. Pick the chart that answers it.|汇报不用把整张表都贴上去。选一个最想说清楚的问题，试着画成图。','Plan a chart →|看看怎么做 →','trip',1,4],
  ['skills/draft-response/','A reply worth sending|这封回信，怎么开头？','A customer is waiting. Explain what you know and what you’ll check next.|客户又来问进度了。把已确认的事说清楚，再给个下次回复的时间。','Draft a reply →|看看回信示例 →','dinner',2,8],
  ['workbench/?job=click-target','How did that ad do?|这组广告达标了吗？','Enter clicks and impressions to check your target.|填入展示和点击次数，看看离目标还有多远。','Check the numbers →|算算点击率 →','stock',3,7],
  ['?skill=impeccable','Make room to breathe|页面看着有点挤？','Try a small change to color, type or spacing.|先挑一个按钮，看看字号、对比度和留白能怎么改。','Explore the skill →|看看界面打磨 →','notes',4,10],
  ['?skill=analyze-feature-requests','What do users ask for?|大家最想要什么功能？','Group repeated requests before planning the next release.|把散落在反馈里的相似需求归在一起，再决定下个版本做什么。','Organize feedback →|整理需求 →','trip',9,9]
 ];
 function feature(){
  const [slug,title,desc,action,art,n,icon]=features[pick];
  const box=el('postcard');box.replaceChildren();
  const a=tag(box,'a','','editorial '+art);a.href=slug.startsWith('?')?slug+'&lang='+(zh?'zh':'en'):(zh?'zh/':'en/')+slug;
  const copy=tag(a,'div');tag(copy,'h3',t(title));tag(copy,'p',t(desc));tag(copy,'b',t(action));
  if(art==='train'){const img=tag(a,'img');img.alt='';img.src='studio/train.svg'}
  else a.insertAdjacentHTML('beforeend','<svg class="tileImage" aria-hidden="true" viewBox="0 0 64 64"><use href="studio/icons.svg#i'+icon+'"/></svg>');
  const dots=tag(box,'div','','dots');dots.setAttribute('aria-hidden','true');
  features.forEach((_,i)=>tag(dots,'i','',i===pick?'current':''));
 }
 el('prevPick').onclick=()=>{pick=(pick+features.length-1)%features.length;feature()};
 el('nextPick').onclick=()=>{pick=(pick+1)%features.length;feature()};
 el('toggleTrends').onclick=()=>{expanded=!expanded;popular()};
 const captions={
  'sickn33/agentic-awesome-skills':['From email campaigns to link previews|检查营销邮件和分享卡片',8],
  'github/awesome-copilot':['Diagrams, spreadsheets and code reviews|画流程图、转表格、审代码',4],
  'pbakaus/impeccable':['Polish spacing, type and color|帮网页调配色、字距和留白',10],
  'alibaba/open-code-review':['Review changes before merging|合并前多看一眼代码',4],
  'nextlevelbuilder/ui-ux-pro-max-skill':['Design a slide deck|做一套好看的演示文稿',7],
  'coreyhaines31/marketingskills':['From copy to a launch plan|从落地页文案到推广方案',9],
  'anthropics/claude-plugins-official':['Compare supplier quotes|看清几家供应商的报价',2]
 };
 const hobbies={
  'github/awesome-copilot':['Make a print or a game|试试 3D 打印，做个小游戏',10],
  'wshobson/agents':['Review a storyboard|检查分镜表有没有漏镜头',4],
  'gamedev-skills/awesome-gamedev-agent-skills':['Make your first game|从角色对白到游戏关卡',8],
  'alirezarezvani/claude-skills':['Write a storyboard|把故事拆成一个个镜头',6],
  'JimLiu/baoyu-skills':['Draw a comic|把有趣的知识画成漫画',10]
 };
 function popular(){
  const box=el('projects');box.replaceChildren();
  const projects=topProjects(spaces.pool(),signals);
  const stale=signals&&Date.now()-Date.parse(signals.date)>8*86400000;
  el('trendHeading').textContent=t(stale?'Past week|往期热门':'Hot this week|本周热门');
  el('toggleTrends').hidden=projects.length<=3;
  el('toggleTrends').textContent=t(expanded?'Less ↑|收起 ↑':'More →|展开榜单 →');
  el('toggleTrends').setAttribute('aria-expanded',expanded);
  el('period').textContent=signals?signals.since.slice(5).replace('-','.')+' – '+signals.date.slice(5).replace('-','.'):'';
  el('trendNote').textContent=t('GitHub · New issues + pull requests in 7 days (UTC)|按 GitHub 项目近 7 天新增的 Issue 和 PR 数排名（UTC）');
  if(!projects.length){box.textContent=t('No data yet. Browse all skills below.|暂时没有榜单数据，来下面逛逛吧。');return}
  if(stale)el('trendNote').textContent+=t(' · As of | · 截至 ')+signals.date;
  for(const [index,project] of projects.slice(0,expanded?10:3).entries()){
   const row=button(box,'',()=>{bookmarksOnly=false;search(project.repo);jump()},'trendRow');
   const [caption,img]=(spaces.life?hobbies:captions)[project.repo]||[project.items[0].title,icons[project.items[0].group]||4];
   tag(row,'span',String(index+1).padStart(2,'0'),'pos');
   row.insertAdjacentHTML('beforeend','<svg aria-hidden="true" width="35" height="35"><use href="studio/icons.svg#i'+img+'"/></svg>');
   const copy=tag(row,'span','','trendCopy');
   tag(copy,'b',t(caption));tag(copy,'span',project.repo.split('/')[1],'caption');
   const num=tag(row,'em',project.activity.toLocaleString());num.title=t('New issues and PRs|新增 Issue 和 PR');
   tag(row,'span','›','arrow');
  }
 }
 function greet(){
  const h=new Date().getHours();
  el('timeIcon').textContent=h<6||h>=18?'☾':'☀';
  el('hello').textContent=t(h<6?'Still up? Take it easy.|夜深了，也记得休息呀。':h<12?'Good morning!|早上好，慢慢来。':h<18?'Good afternoon!|下午好，歇口气吧。':'Good evening!|晚上好，辛苦啦。');
  el('prevPick').setAttribute('aria-label',t('Previous pick|上一条推荐'));
  el('nextPick').setAttribute('aria-label',t('Next pick|下一条推荐'));
  const selected=spaces.choices();
  features=picks.filter(p=>spaces.own({group:p[5]})).sort((a,b)=>+selected.includes(b[5])-+selected.includes(a[5]));
  expanded=false;pick=0;
  el('chosenTitle').textContent=t(selected.length?'For you|为你推荐':'Editor’s pick|编辑推荐');
  if(spaces.life)el('hello').textContent=t(h<6?'A quiet moment before bed.|夜深了，记得早点休息。':h<12?'Have a lovely morning!|早呀，今天也要好好吃饭。':h<18?'Time for a little break.|下午好，给自己放个小假。':'Good evening. Time to unwind.|晚上好，该放松一下啦。');
  feature();
 }
 el('getSkill').onclick=()=>{
  const body=openPanel(t('Take WorkSkills with you|把技能库带进你的 AI 助手'));
  tag(body,'p',t('Search and compare skills, find guides and check model scores offline. Requires Node.js 18 or later.|以后直接问助手“有哪些技能能帮我改简历？”就行。离线查询需要 Node.js 18 或更高版本。'));
  const actions=tag(body,'div','','actions');
  link(actions,'Download Skill ↓|下载 Skill 压缩包 ↓','https://github.com/JIUERNI/workskills-ai/releases/download/v0.11.0/workskills-ai.zip','button primary');
  link(actions,'View source ↗|查看源文件 ↗','https://github.com/JIUERNI/workskills-ai/tree/main/skills/workskills-ai','button');
  tag(body,'h3',t('Install the folder|安装方法'));
  tag(body,'p',t('Unzip the workskills-ai folder into your agent’s skills directory. For Codex use ~/.codex/skills/. Start a new session.|解压后，把整个 workskills-ai 文件夹放进助手的技能目录。Codex 用户放到 ~/.codex/skills/，然后新开会话。'));
  const cmd=spaces.life?t('$workskills-ai Find two skills for storyboarding and explain how to combine them.|$workskills-ai 帮我找两个做动漫分镜的技能，告诉我怎么搭配。'):t('$workskills-ai Find a tool to check stock and compare model scores.|$workskills-ai 帮我查库存，看看哪个模型做过实测。');
  tag(body,'pre',cmd,'installExample');
  const copy=button(body,'Copy example|复制示例',async()=>{
   try{await navigator.clipboard.writeText(cmd);copy.textContent=t('Copied|已复制')}
   catch{window.prompt(t('Copy|复制'),cmd)}
  });
  tag(body,'p',t('The download contains an index. Other skills are installed separately.|下载包内含目录，第三方技能需要另行安装。'),'infoSmall');
 };
 return {greet,popular};
}
