'use strict';
const Atlas=require('../docs/atlas');
const data=require('../docs/data/atlas.json');
const methods=require('../docs/studio/methods');
const intro=[
 'Compare supplier terms, quotes and order changes.|查库存、算报价、比对采购单。',
 'Go from files and tables to charts and reports.|处理表格、转换文件、制作图表和演示文稿。',
 'Turn a ticket into a timely response.|分派工单、检查时限、写回复。',
 'Plan campaigns, compare channels and measure results.|找选题、做推广、看转化。',
 'Design interfaces, build apps and test changes.|从界面设计到编程、测试和部署。',
 'Build a storyboard, a game prototype or a video.|从漫画分镜、游戏原型到视频剪辑。',
 'Prepare a résumé, plan a meeting or study for an exam.|改简历、做笔记、准备考试和会议。',
 'Pack a bag, split chores or organize your photos.|旅行打包、分家务、选礼物、整理照片。',
 'Choose a Chinese recipe and adjust servings.|选一道家常菜，查看食材、用量和步骤。',
 'Test an idea and plan your next release.|从想法验证、用户访谈到发布复盘。',
 "Organize clauses and cases with source references and open questions.|整理合同和案例，保留原文位置，把待确认的问题单列。",
 "Practice growth rates, indexes and group comparisons on sample data.|用模拟数据练习增长率、价格指数和分组比较。",
 "Assign owners, review decisions and spot project blockers.|安排分工、复盘决策，提前发现项目卡点。",
 "Explore dialogue, narrative voice and poetic imagery.|从人物对白到诗歌意象，边读边练。",
 "Practice listening, speaking, reading and writing with retests.|听说读写分开练，记录错因并复测。",
 "Find language-specific examples for debugging, testing and profiling.|按语言找示例，练习调试、测试和性能分析。",
 "Study line, color and composition with everyday objects.|用身边的小物件练习线条、色彩和构图。",
 "Try framing, portraits, night scenes and photo selection.|从手机构图到人像、夜景和选片。",
 "Organize care handoffs, walks, supplies and everyday observations.|记录猫狗日常，安排交接、散步和用品清单。",
 "Organize workout logs, game statistics and group sessions.|整理运动记录、比赛统计和约球安排。",
 "Plan stops, transfers and alternatives for rainy days.|排行程、算时间，准备雨天和交通备选方案。"
];
function publish({page,T,L,lang,site,esc,items}){
 const base=site+lang+'/';
 const rows=[...items,...Atlas.manuals(methods),...Atlas.expand(data,items)];
 const go=(href,title)=>'<a class="button" href="'+href+'">'+T(title)+'</a>';
 const js='<script src="/workskills-ai/studio/start.js" defer></script>';
 const invitation=go(base+'join/','Join the first 100 →|加入首批 100 人试用 →');
 const from=(topic)=>'<a class="button primary" href="'+site+'?lang='+lang+'&amp;topic='+topic+'#browse">'+T('Filter and compare →|筛选和对比 →')+'</a>';
 for(const [group,[slug,g]] of Atlas.topics.entries()){
  const originals=require('../docs/data/posts.json').filter(r=>r.topic===slug).map(r=>{
   const source=require('../docs/notebook').clean({...r,mode:Atlas.space({group})});
   if(!source||source.url!==r.url)throw Error('Invalid topic source');
   return '<li><a target="_blank" rel="noopener noreferrer nofollow" href="'+esc(source.url)+'">'+T(r.label)+' ↗</a> · '+source.site+'</li>';
  }).join('');
  const subset=rows.filter(x=>x.group===group);
  const links=subset.map(x=>{
   const url=x.atlas?site+'?lang='+lang+'&amp;skill='+x.id:base+(x.manual?'methods/':'skills/')+x.id+'/';
   return '<li><a href="'+url+'">'+T(x.title)+'</a> <small>'+esc(x.repo.split('/')[0])+'</small></li>';
  }).join('');
  page(l=>l+'/topics/'+slug+'/',L(g)+L(' · Skills and guides|技能与指南'),L(intro[group])+' '+L('Browse sources and related tasks.|查找可用方法和来源。'),
  `<div class="methodView"><a class="link" href="${base}join/">← ${T('All topics|全部分类')}</a>
  <h1>${T(g)}</h1><p>${T(intro[group])}</p><div class="actions">${from(slug)}${group===5?go(base+'anime/','Anime studio|动漫工具箱'):group===8?go(base+'methods/scale-recipe/','Scale recipes|换算食材'):invitation}</div>
  ${originals?'<section class="reading"><h2>'+T('Original sources|参考原文')+'</h2><ul>'+originals+'</ul></section>':''}
  <section class="reading"><h2>${subset.length} ${T('entries|个条目')}</h2><ul class="topicList">${links}</ul></section></div>`,{'@type':'CollectionPage'});
 }
 page(l=>l+'/anime/',L('Anime storyboard, character planner and episode tracker|动漫工具箱 · 四格漫画、分镜、角色设定和追番进度'),L('Outline an original character, plan four panels, time shots or track episodes. No sign-in.|做原创人设，写四格漫画，按秒排分镜，记录追番进度。免登录，本机处理。'),
 `<div class="methodView labStart"><a class="link" href="${base}topics/creative/">← ${T('Creative skills|创作游戏')}</a>
 <h1>${T('Anime studio|动漫工具箱')}</h1>
 <div class="flow" id="modes">${['Four panels|四格漫画','Character|角色设定','Shot timing|分镜计时','Episodes|追番进度'].map((x,i)=>'<button data-mode="'+i+'">'+T(x)+'</button>').join('')}</div>
 <section class="reading"><h2 id="caption"></h2><div id="inputSet" class="prefs"></div><pre id="preview" class="notice" role="status"></pre>
 <div class="actions"><button class="primary" id="copyPlan">${T('Copy|复制结果')}</button><button id="savePlan">${T('Save text|保存文本')}</button><button id="shareTool">${T('Copy tool link|分享工具')}</button></div>
 <p class="muted">${T('Local text templates. Links exclude your entries.|本机生成文字模板。分享链接不含输入内容。')}</p></section>
 <div class="actions">${go(site+'?lang='+lang+'&amp;skill=baoyu-comic','Comic skill|知识漫画技能')}${invitation}</div></div>`,{'@type':'WebApplication'},js);
 page(l=>l+'/join/',L('First 100 testers · Try a free skill|首批 100 人试用 · 选一个任务免费体验'),L('Check stock against a new order and tell us how it went.|新订单能不能按时交货？试着核算一次库存，告诉我们哪里还需要改。'),
 `<div class="methodView labStart"><h1>${T('Try one task|选一件事试试')}</h1>
 <p>${T('No sign-in to try. We’re looking for our first 100 testers.|免登录，免费用。招募首批 100 位体验者。')}</p>
 <div class="actions" id="joinPrice"><a class="button primary" href="../price-check/">${T('Compare two supplier quotes →|两家报价，算算哪家更省 →')}</a><a class="button" href="../runs/">${T('Combinations & results|组合实测与记录')}</a></div>
 <div class="actions" id="trials">${go(base+'anime/','Plan a comic|写四格漫画')}${go(base+'workbench/?job=stock-gap','Check stock|查库存')}${go(base+'methods/scale-recipe/','Scale a recipe|算食材')}${go(base+'methods/pack-light/','Pack a bag|行李清单')}</div><div class="actions">${go('https://github.com/JIUERNI/workskills-ai/releases/download/v0.6.0/workskills-offline.html','Download offline search ↓|离线技能库 ↓')}${go('https://github.com/JIUERNI/workskills-ai/releases/download/v0.6.0/workskills.csv','Download CSV ↓|下载表格 ↓')}</div>
 <a href="../experience/" class="button practiceLink">${T('Practice and make a skill →|试一张练习卡，做成自己的技能 →')}</a>
 <section class="reading" id="feedback"><h2>${T('How did it go?|用完觉得怎么样？')}</h2>
 <p id="testerCount" class="muted" role="status"></p>
 <div class="prefs"><label>${T('I tried|我试了')}<select id="tried">${['Anime studio|动漫工具箱','Stock check|查库存','Cooking|做饭','Travel|旅行','Other|其他'].map((v,i)=>'<option value="'+i+'"'+(i===1?' selected':'')+'>'+T(v)+'</option>').join('')}</select></label><label>${T('Result|结果')}<select id="outcome"><option>${T('Worked|有用')}</option><option>${T('Got stuck|没做成')}</option></select></label></div>
 <div class="actions"><a class="button primary" id="giveFeedback" target="_blank" rel="noreferrer">${T('Review on GitHub ↗|去 GitHub 确认 ↗')}</a><button id="shareTool">${T('Copy invite|复制邀请链接')}</button></div>
 <details class="directory"><summary>${T('Need this for a team?|想给团队定制？')}</summary><p>${T('Share a public example and your success criteria in a GitHub request. Leave out private data. No payment required.|在 GitHub 描述任务、公开样例和验收标准。请勿提交机密资料。暂不收费。')}</p>${go('https://github.com/JIUERNI/workskills-ai/issues/new?template=request.md','Request a workflow ↗|提交需求 ↗')}</details>
 <p class="muted">${T('Feedback needs GitHub. Only submit public information. Your username and reply will be visible.|反馈需登录 GitHub，提交后账号和内容公开。请勿填写隐私信息。')}</p></section>
 <section class="reading"><h2>${T('All topics|全部分类')}</h2><div class="toc">${Atlas.topics.map(([slug,name],i)=>'<a data-area="'+Atlas.space({group:i})+'" href="../topics/'+slug+'/"><b>'+T(name)+' →</b><p>'+T(intro[i])+'</p></a>').join('')}</div></section></div>`,{'@type':'CollectionPage'},require('./run-pages').assets+'<script defer src="/workskills-ai/studio/switch.js"></script>'+js.replace('start.js','start.js?v=14'));
}
module.exports=publish;
