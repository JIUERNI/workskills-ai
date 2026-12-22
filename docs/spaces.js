'use strict';
// Positions are persisted in home-v1. Append new topics to each list.
const starters={
 work:[
  ['Resume|简历',6,'review-resume'],
  ['Meeting notes|会议纪要',6,'meeting-actions meeting-minutes summarize-meeting'],
  ['Stock check|查库存',0,'stock-gap'],
  ['Slides|PPT',1,'slides baoyu-slide-deck gws-slides'],
  ['Customer replies|客服回信',2,'draft-response'],
  ['CTR|点击率',3,'click-target'],
  ['Code review|代码审查',4,'open-code-review code-reviewer'],
  ['Product|产品',9,'product-strategy product-vision'],
  ['Quote math|核对报价',0,'quote-math quote-audit'],
  ['Dashboard|数据看板',1,'build-dashboard kpi-dashboard-design'],
  ['Purchase order|采购单',0,'po-confirmation-check'],
  ['Supplier|供应商',0,'vendor-management supplier-quote-request'],
  ['Excel|表格处理',1,'row-brief gws-sheets convert-excel-to-md'],
  ['PDF|PDF',1,'pdf convert-pdf-to-md'],
  ['Ticket triage|工单分级',2,'ticket-triage'],
  ['Reply time|回复时限',2,'reply-deadline'],
  ['Copywriting|营销文案',3,'content-creation copywriting'],
  ['SEO|搜索优化',3,'seo-suite ai-seo'],
  ['UI|界面设计',4,'ui-design penpot-uiux-design'],
  ['Testing|软件测试',4,'test-driven-development api-test-suite-builder'],
  ['Review|项目复盘',6,'project-retro postmortem'],
  ['Handoff|交接班',6,'handoff'],
  ['Product requirements|产品需求',9,'create-prd prd'],
  ['Feature requests|功能需求',9,'analyze-feature-requests'],
  ['A/B test|AB测试',9,'ab-test-analysis'],
  ['Charts|图表',1,'data-visualization scientific-visualization'],
  ['Interview|面试',6,'interview-system-designer technical-job-search'],
  ['Translation|翻译',1,'baoyu-translate i18n-localization'],
  ['Writing|写作',1,'khazix-writer beautiful-article'],
  ['Email|邮件',3,'emails nitrosend-shopify-email-marketing'],
  ['Compare offers|询价比价',0,'supplier-quote-request'],
  ['Shipping costs|到门成本',0,'landed-cost'],
  ['Packing list|装箱单',0,'invoice-builder'],
  ['Commercial invoice|商业发票',0,'invoice-builder'],
  ['WhatsApp|询盘整理',0,'whatsapp-rfq'],
  ['Bid review|标书审查',0,'ark-bid-review'],
  ['RFP response|投标应答',0,'rfp-responder'],
  ['Sourcing strategy|采购优化',0,'procurement-optimizer'],
  ['Delivery follow-up|催交货',0,'delivery-followup'],
  ['Sample check|样品验收',0,'sample-check'],
  ['Transcription|录音转写',1,'transcribe'],
  ['Flowcharts|流程图',1,'diagram-design draw-io-diagram-generator'],
  ['Data checks|数据校验',1,'validate-data data-quality-auditor'],
  ['Statistics|统计分析',1,'statistical-analyst'],
  ['SQL|SQL',1,'sql-database-assistant sql-optimization-patterns'],
  ['Word export|转为Word',1,'md-to-docx markdown-to-word-mermaid'],
  ['Markdown|Markdown',1,'baoyu-format-markdown md-review'],
  ['Image compression|图片压缩',1,'baoyu-compress-image'],
  ['Budget review|预算差异',1,'excel-variance-analyzer'],
  ['Research summary|调研摘要',1,'research-summarizer'],
  ['Caption review|字幕校对',1,'caption-qa'],
  ['Slide review|检查PPT',1,'pptx-quality-gates'],
  ['Email drafts|商务邮件',2,'email-drafter'],
  ['Support desk|客服助手',2,'persona-customer-support'],
  ['Support operations|客服运营',2,'support-ops'],
  ['Customer experience|客户体验',2,'chief-customer-officer-advisor'],
  ['Onboarding|客户入门',2,'customer-start'],
  ['Customer success|客户成功',2,'customer-success-manager'],
  ['Complaint handling|投诉处理',2,'complaint-reply'],
  ['Escalation|升级工单',2,'support-escalate'],
  ['FAQ|常见问题',2,'faq-card'],
  ['Follow-up|售后回访',2,'support-followup'],
  ['Copy editing|文案润色',3,'humanizer copy-editing'],
  ['Market research|市场调研',3,'market-research-reports market-sizing'],
  ['Customer research|客户调研',3,'account-research customer-research'],
  ['Competitors|竞品分析',3,'competitor-profiling competitive-battlecard'],
  ['Ads|广告创意',3,'ad-creative'],
  ['Pricing|定价策略',3,'pricing pricing-strategy'],
  ['Retention|用户流失',3,'churn-prevention'],
  ['Social media|社交媒体',3,'social'],
  ['WeChat|公众号',3,'baoyu-wechat-summary baoyu-post-to-wechat'],
  ['Amazon|亚马逊商品',3,'amazon-listing-optimization'],
  ['Content plan|内容选题',3,'content-strategy'],
  ['Influencers|达人合作',3,'influencer-marketing'],
  ['Conversion|转化追踪',3,'conversion-tracking'],
  ['Community|社群营销',3,'community-marketing'],
  ['Attribution|归因分析',3,'attribution'],
  ['Lead magnets|获客资料',3,'lead-magnets'],
  ['Debugging|调试排错',4,'systematic-debugging'],
  ['Performance|性能优化',4,'performance-optimization'],
  ['Accessibility|无障碍',4,'accessibility-engineering accessibility-review'],
  ['Frontend|前端开发',4,'frontend-ui-engineering senior-frontend'],
  ['API design|接口设计',4,'api-and-interface-design api-design-principles'],
  ['Design critique|设计评审',4,'design-critique'],
  ['Design handoff|设计交付',4,'design-handoff'],
  ['Database design|数据库设计',4,'postgresql-table-design database-designer'],
  ['Next.js|Next.js',4,'nextjs-app-router-patterns'],
  ['Apple design|苹果应用设计',4,'apple-design apple-hig-expert'],
  ['Cover image|封面设计',4,'baoyu-cover-image'],
  ['React|React',4,'react-container-presentation-component react19-concurrent-patterns'],
  ['Cloud costs|云成本',4,'aws-cost-optimize'],
  ['Terraform|基础设施',4,'terraform-module-library'],
  ['Job search|求职',6,'technical-job-search'],
  ['Exam prep|备考',6,'exam-ready'],
  ['Weekly report|周报',6,'weekly-review'],
  ['Calendar|日程安排',6,'gws-calendar-agenda'],
  ['Deep work|专注工作',6,'deep-work'],
  ['Task list|待办清单',6,'gws-tasks gws-workflow-email-to-task'],
  ['Knowledge base|知识库',6,'wiki kb-retriever'],
  ['Close reading|深度阅读',6,'deepread'],
  ['Team updates|团队沟通',6,'team-communications internal-comms'],
  ['Project plan|项目计划',6,'writing-plans create-implementation-plan'],
  ['Decision log|决策记录',6,'decision-logger'],
  ['Workshops|工作坊',6,'workshop-create'],
  ['Mentoring|带新人',6,'mentoring-juniors'],
  ['Sprint|迭代计划',6,'sprint-plan'],
  ['User personas|用户画像',9,'user-personas'],
  ['Journey map|用户旅程',9,'customer-journey-map'],
  ['Surveys|问卷设计',9,'survey-design'],
  ['User interviews|用户访谈',9,'interview-script'],
  ['User stories|用户故事',9,'user-stories'],
  ['Segmentation|用户分群',9,'user-segmentation'],
  ['Prioritization|功能排序',9,'prioritize-features prioritization-frameworks'],
  ['Roadmap|产品路线图',9,'outcome-roadmap'],
  ['Product name|产品起名',9,'product-name'],
  ['Release notes|更新日志',9,'release-notes'],
  ['Metrics|指标看板',9,'metrics-dashboard'],
  ['Cohorts|同期群分析',9,'cohort-analysis'],
  ['Sentiment|情感分析',9,'sentiment-analysis'],
  ['Business model|商业模式',9,'business-model lean-canvas'],
  ['OKRs|目标拆解',9,'brainstorm-okrs'],
  ['Launch risks|上线风险',9,'pre-mortem'],
  ['Product positioning|产品定位',9,'positioning-ideas']
 ],
 life:[
  ['Anime|动漫',5,'baoyu-comic video-animatic visual-novel'],
  ['Breakfast|早餐',8,/\/breakfast\//],
  ['Packing|旅行打包',7,'pack-light'],
  ['Gifts|礼物',7,'gift-ideas'],
  ['Game|游戏',5,'game-docs game-loop game-jam'],
  ['Dessert|甜品',8,/\/dessert\//],
  ['Photos|整理照片',7,'photo-sort'],
  ['Chores|家务',7,'chore-turns'],
  ['Dinner|晚餐',8,/\/meat_dish\//],
  ['Storyboard|分镜',5,'video-beat-board shot-sheet-qc video-animatic'],
  ['Illustrator|插画',5,'baoyu-article-illustrator baoyu-image-gen'],
  ['Reading|读书',7,'read-recall'],
  ['Soup|汤粥',8,/\/soup\//],
  ['Drinks|饮料',8,/\/drink\//],
  ['Speaking|口语',7,'language-practice'],
  ['Moving|搬家',7,'move-boxes'],
  ['Video|视频',5,'video-director rea-video'],
  ['Music|音效',5,'sound-studio audio-design'],
  ['Chicken|鸡肉',8,/鸡翅|鸡腿|鸡丁|鸡肉|滑鸡|烧鸡|焖鸡|黄油鸡|口水鸡|鸡丝/],
  ['AI art|AI绘画',5,'baoyu-image-gen generate-image gpt-image-2'],
  ['Animation|角色动画',5,'unity-animation godot-animation'],
  ['Interactive fiction|互动剧情',5,'visual-novel dialogue-systems'],
  ['Camera|镜头设计',5,'cinematic-shot-prompting camera-systems'],
  ['Video editing|剪辑',5,'video-conform rea-video'],
  ['Social graphics|小红书配图',5,'baoyu-xhs-images'],
  ['3D printing|3D打印',5,'3d-printing'],
  ['Level design|关卡设计',5,'level-design'],
  ['Card game|卡牌游戏',5,'card-game'],
  ['RPG|角色扮演',5,'rpg'],
  ['Puzzle|解谜游戏',5,'puzzle'],
  ['Game art|游戏美术',5,'create-game-assets game-visuals'],
  ['Game UI|游戏界面',5,'game-ui-ux'],
  ['Unity|Unity',5,'unity-physics unity-csharp-scripting'],
  ['Godot|Godot',5,'godot-nodes-scenes godot-gdscript'],
  ['Roblox|Roblox',5,'roblox-studio-workflow'],
  ['Unreal|虚幻引擎',5,'unreal-blueprints'],
  ['Steam|游戏上架',5,'steam-publish itch-publish'],
  ['Meal plan|一周食谱',7,'weekly-menu'],
  ['Servings|食材用量',7,'scale-recipe'],
  ['Weekend trip|周末出游',7,'day-trip'],
  ['Declutter|衣柜整理',7,'closet-sort'],
  ['Shopping list|购物清单',7,'shopping-list'],
  ['Party|朋友聚会',7,'party-plan'],
  ['Hobby practice|练琴',7,'music-practice'],
  ['Travel journal|旅行手账',7,'travel-journal'],
  ['Plant care|绿植记录',7,'plant-log'],
  ['Movie night|挑电影',7,'movie-night'],
  ['Staples|主食',8,/\/staple\//],
  ['Vegetables|素菜',8,/\/vegetable_dish\//],
  ['Seafood|海鲜',8,/\/aquatic\//],
  ['Sauces|酱料',8,/\/condiment\//],
  ['Quick meals|快手菜',8,/\/semi-finished\//],
  ['Tofu|豆腐',8,/豆腐/],
  ['Eggs|鸡蛋',8,/鸡蛋|蒸蛋|炒蛋|蛋羹|滑蛋/],
  ['Beef|牛肉',8,/牛肉|牛腩|牛柳|肥牛/],
  ['Pork ribs|排骨',8,/排骨/],
  ['Noodles|面条',8,/面条|面$|面加蛋/],
  ['Potatoes|土豆',8,/土豆/],
  ['Air fryer|空气炸锅',8,/空气炸锅/],
  ['Rice cooker|电饭煲',8,/电饭煲/],
  ['Microwave|微波炉',8,/微波/],
  ['Shrimp|虾',8,/虾/],
  ['Salads|凉拌菜',8,/凉拌/],
  ['Rice|米饭',8,/饭$/],
  ['Cakes|蛋糕',8,/蛋糕/]
 ],
};
starters.work.push(
 ["Python|Python",15,"python-design-patterns python-type-safety"],
 ["Java|Java",15,"java-development java-debugging"],
 ["Rust|Rust",15,"rust-async-patterns"],
 ["Kotlin|Kotlin",15,"kotlin-springboot"],
 ["JavaScript|JavaScript",15,"javascript-testing-patterns"],
 ["TypeScript|TypeScript",15,"typescript-advanced-types"],
 ["Go concurrency|Go 并发",15,"go-concurrency-patterns"],
 ["C# async|C# 异步",15,"csharp-async"],
 ["Spring Boot|Spring Boot",15,"spring-boot-testing java-springboot"],
 ["Node.js|Node.js",15,"nodejs-backend-patterns"],
 ["FastAPI|FastAPI",15,"fastapi-templates"],
 ["Python tests|Python 测试",15,"python-testing-patterns"],
 ["Packaging|Python 打包",15,"python-packaging"],
 ["Git branches|Git 分支",15,"git-advanced-workflows git-worktree-manager"],
 ["GitHub Actions|自动构建",15,"github-actions-templates"],
 ["Docker|Docker",15,"docker-development"],
 ["Bash|Bash",15,"bash-defensive-patterns"],
 [".NET|.NET",15,"dotnet-best-practices"],
 ["Python speed|Python 性能",15,"python-performance-optimization"]
);
// Preserve the positions of older saved shortcuts. Append new ones in publication order.
const guideTasks=typeof module!=='undefined'?require('./studio/methods'):Methods;
for(const m of guideTasks){
 if(!Number.isInteger(m.category))continue;
 const list=starters[m.group==='工作'?'work':'life'];
 if(!list.some(([,group,ids])=>group===m.category&&ids===m.id))list.push([m.title,m.category,m.id]);
}
function indexTasks(items){
 const byId=new Map(items.map(item=>[item.id,item]));
 for(const item of items)item.taskNames=[];
 for(const [name,group,targets] of [...starters.work,...starters.life]){
  const selected=group===8?items.filter(x=>x.food&&targets.test(x.path+' '+x.title.split('|')[1])):targets.split(' ').map(id=>byId.get(id));
  for(const item of selected){
   if(item?.group===group)item.taskNames.push(...name.toLowerCase().split('|'));
  }
 }
}
function shouldWelcome(params,hash,known){
 // A shared result or explicit directory view takes priority over onboarding.
 return !known&&!hash&&!['skill','workflow','kind','topic','sort','pair','agent','customize'].some(k=>params.has(k));
}
if(typeof module!=='undefined')module.exports={starters,indexTasks,shouldWelcome};
function createSpaces(){
 const topics={
  work:[0,1,2,3,4,6,9,10,11,12,13,14,15],
  life:[5,7,8,16,17,18,19,20]
 };
 const pinLimit=10;
 const key='workskills:home-v1',welcomeKey='workskills:welcome-v1';
 let hasHome=false;
 function welcomeSeen(mark=false){
  for(const storage of ['localStorage','sessionStorage']){
   try{
    if(mark){window[storage].setItem(welcomeKey,'1');return true}
    if(window[storage].getItem(welcomeKey)==='1')return true;
   }catch{}
  }
  return false;
 }
 function defaults(){return {job:WorkProfile.clean(),agents:[],topics:[],quick:[],hot:true,format:'all',learn:true,hidden:[],keywords:[]}}
 let prefs={start:'work',last:'work',work:defaults(),life:defaults()};
 try{
  const p=JSON.parse(localStorage.getItem(key));
  hasHome=!!(p?.work||p?.life);
  if(['work','life','last'].includes(p?.start))prefs.start=p.start;
  if(p?.last==='life')prefs.last='life';
  for(const id of ['work','life']){
   const v=p?.[id];if(!v)continue;
   const quick=[...new Set(Array.isArray(v.quick)?v.quick:[])].filter(i=>Number.isInteger(i)&&starters[id][i]).slice(0,pinLimit);
   const selected=topics[id].filter(n=>Array.isArray(v.topics)&&v.topics.includes(n));
   prefs[id]={job:WorkProfile.clean(id==='work'?v.job:null),agents:Pairing.cleanAgents(v.agents),topics:[...new Set([...selected,...quick.map(i=>starters[id][i][1])])],quick,keywords:Array.isArray(v.keywords)?v.keywords.filter(x=>typeof x==='string'&&x.length>0&&x.length<=24&&!x.includes('|')).slice(0,3):[],hot:v.hot!==false,learn:v.learn!==false,format:['all','ready','agent','tested'].includes(v.format)?v.format:'all',hidden:Array.isArray(v.hidden)?v.hidden.filter(id=>typeof id==='string').slice(-300):[]};
  }
 }catch{}
 const forced=param.get('mode');
 let mode=group>=0?Atlas.space({group}):['work','life'].includes(forced)?forced:prefs.start==='last'?prefs.last:prefs.start;
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(prefs))}
  catch{el('toast').textContent=t('Saved for this visit only|这次访问中有效，浏览器未允许保存设置');setTimeout(()=>el('toast').textContent='',3500)}
 }
 const own=x=>Atlas.space(x)===mode;
 const pool=()=>catalog.filter(own);
 const choices=()=>prefs[mode].topics;
 const terms=()=>{
  if(prefs[mode].quick.length)return prefs[mode].quick.map(i=>starters[mode][i][0]);
  if(mode==='work'&&!choices().length){
   const jobs=WorkProfile.picks(prefs.work.job);
   if(jobs.length)return jobs.map(id=>WorkProfile.tasks[id][0]);
   return [1,12,3,0,4].map(i=>starters.work[i][0]);
  }
  return starters[mode].filter(([,n])=>!choices().length||choices().includes(n)).slice(0,5).map(x=>x[0]);
 };
 const muted=item=>prefs[mode].hidden.includes(item.id);
 function hide(item){
  const setting=prefs[mode];setting.hidden=[...new Set([...setting.hidden,item.id])].slice(-300);
  persist();chosen.delete(item);draw();
  const toast=el('toast');toast.textContent=t('Hidden from suggestions |已从推荐中隐藏 ');
  button(toast,'Undo|撤销',()=>{setting.hidden=setting.hidden.filter(id=>id!==item.id);persist();toast.replaceChildren();draw()},'undo');
  clearTimeout(hide.timer);hide.timer=setTimeout(()=>toast.replaceChildren(),5500);
 }
 const savedItems=()=>prefs[mode].learn?pool().filter(x=>saved.has(x.id)&&!muted(x)):[];
 function personalize(hits){
  const settings=prefs[mode],stars=savedItems(),favGroups=new Set(stars.map(x=>x.group)),boost=new Map();
  const reasons=new Map();
  function offer(item,score,why){
   if((boost.get(item.id)||0)>=score)return;
   boost.set(item.id,score);reasons.set(item.id,why);
  }
  if(mode==='work')WorkProfile.picks(settings.job).forEach((id,i)=>{
   const [name,skills]=WorkProfile.tasks[id];
   skills.split(' ').forEach((skill,j)=>{
    const hit=hits.find(h=>h.item.id===skill);
    if(hit)offer(hit.item,(id===settings.job.task?26:9-i)-j,t('Your work · |岗位推荐 · ')+t(name));
   });
  });
  for(const word of settings.keywords){
   const results=rankSkills(hits.map(h=>h.item),word);
   results.slice(0,8).forEach(({item},j)=>offer(item,18-j,t('Your keyword · |你关注的 · ')+word));
  }
  for(const i of settings.quick){
   const [name,n]=starters[mode][i];
   const named=hits.filter(h=>h.item.group===n&&h.item.taskNames?.includes(t(name).toLowerCase()));
   const results=named.length?named:rankSkills(hits.map(h=>h.item).filter(x=>x.group===n),t(name));
   results.slice(0,4).forEach(({item},j)=>offer(item,12-j,t('Pinned · |常用 · ')+t(name)));
  }
  for(const {item} of hits){
   if(choices().includes(item.group))offer(item,4,t('Interest · |兴趣 · ')+t(groups[item.group]));
   if(favGroups.has(item.group)&&!saved.has(item.id)){
    const near=stars.some(x=>x.group===item.group&&x.repo===item.repo);
    offer(item,near?7:5,t('Similar to your saves · |和收藏相似 · ')+t(groups[item.group]));
   }
   if(settings.learn&&saved.has(item.id))offer(item,8,t('Saved by you|你收藏过'));
   const ready=item.manual||item.food||ownSkill(item);
   const match=settings.format==='agent'?!item.manual&&!item.food:settings.format==='ready'?ready:settings.format==='tested'?metadataFor(item).tested:false;
   if(match){
    const why=t({ready:'Ready to try|可以直接试',tested:'Model tested|有模型实测',agent:'Agent skill|智能体技能'}[settings.format]);
    offer(item,10+(boost.get(item.id)||0),why+(reasons.has(item.id)?' · '+reasons.get(item.id):''));
   }
  }
  hits.sort((a,b)=>(boost.get(b.item.id)||0)-(boost.get(a.item.id)||0));
  return reasons;
 }
 function practice(){
  const lessonGroups={pack:7,comic:5,sheet:1,resume:6,meeting:6,retro:6,handoff:6,photos:7,reading:7,dinner:8,moving:7,chores:7,speaking:7,gift:7,chart:1,slides:1};
  const stars=savedItems(),pinned=prefs[mode].quick.map(i=>starters[mode][i][0].toLowerCase().split('|'));
  const list=Object.entries(Exercises).filter(([,x])=>x.mode===mode);
  const progress=practiceProgress();
  const ranked=list.map(([id,x])=>{
   const p=progress[id],words=x.terms.toLowerCase().split(' ');
   const quick=pinned.findIndex(names=>names.some(n=>words.includes(n)));
   const related=stars.some(s=>words.some(w=>s.terms.toLowerCase().split(' ').includes(w)));
   const done=p?.checks?.filter(Boolean).length||0;
   const custom=prefs[mode].keywords.some(w=>x.match.test(w)||words.some(key=>w.toLowerCase().includes(key)));
   const score=done===3?-50:done?100:custom?45:quick>=0?30-quick:related?12:choices().includes(lessonGroups[id])?6:0;
   return {id,x,done,score,time:p?.time||0};
  }).sort((a,b)=>b.score-a.score||b.time-a.time);
  return ranked;
 }
 function refresh(){
  const life=mode==='life';
  if(document.body.dataset.mode)document.body.classList.add('canSwitch');
  document.body.dataset.mode=mode;
  el('workMode').hidden=!life;
  el('heroFlows').hidden=life;
  el('welcomeLine').replaceChildren();
  const [a,b,c]=life?(zh?['今天想','玩点什么','？']:['What sounds ','fun',' today?']):(zh?['今天先','忙哪件事','？']:['What’s ','first',' today?']);
  el('welcomeLine').append(a);tag(el('welcomeLine'),'em',b);el('welcomeLine').append(c);
  el('invite').textContent=t(life?'Sketch a comic, pack a bag or find a new favorite dish.|画一页漫画，做道没试过的菜，给自己留点时间。':'Check an order, compare quotes or find a skill for your next task.|说说你的任务，或直接用工具。');
  el('getSkill').setAttribute('aria-label',t('Get Skill|获取 Skill'));
  const interests=choices();
  if(interests.length){
   const names=interests.slice(0,2).map(i=>t(groups[i])).join(zh?'、':' & ');
   el('invite').textContent=zh?'把你喜欢的「'+names+'」放在了前面，看看有没有用得上的。':'Your picks in '+names+' come first. What would you like to try?';
  }
  const entry=el('profileStart'),job=prefs.work.job;
  if(!life&&job.task)el('invite').textContent=zh?'把「'+t(WorkProfile.tasks[job.task][0])+'」放在前面了。今天还想做什么？':t(WorkProfile.tasks[job.task][0])+' comes first. What else can we help with?';
  entry.replaceChildren();
  if(!life){
   if(job.task||job.role){
    const label=job.task?WorkProfile.tasks[job.task][0]:WorkProfile.roles[job.role][0];
    tag(entry,'b',t('My work · |我的工作 · ')+t(label));
    button(entry,'Edit|修改',profile,'link');
   }else if(!job.dismissed){
    button(entry,'What takes the most time? Get job-specific picks →|哪件事最费时间？按岗位找工具 →',profile,'link');
    button(entry,'Skip|跳过',()=>{job.dismissed=true;persist();entry.hidden=true},'link');
   }
  }
  const cat=document.querySelector('.companion');cat.src='studio/'+(life?'holiday':'companion')+'.svg';
  el('q').placeholder=t(life?'Try “plan a comic”|比如，想画个四格漫画':'Try “organize my meeting notes”|比如，帮我整理会议纪要');
  el('q').setAttribute('aria-label',el('q').placeholder);
  el('browseLabel').textContent=t(life?'Life & hobbies|生活灵感':'Work skills|办公技能');
  el('examples').replaceChildren();tag(el('examples'),'span',t(prefs[mode].quick.length?'Pinned|常用':'Try|试试'));
  for(const word of prefs[mode].keywords)button(el('examples'),word,()=>{bookmarksOnly=false;search(word);jump()},'myTerm');
  for(const term of terms().slice(0,prefs[mode].quick.length?pinLimit:5-prefs[mode].keywords.length)){
   const job=!life&&WorkProfile.picks(prefs.work.job).find(id=>WorkProfile.tasks[id][0]===term);
   const tool=job&&Shortcuts.list.find(x=>x.id===job);
   button(el('examples'),term,()=>{if(tool){location.assign(shortcutURL(tool));return}bookmarksOnly=false;search(t(term));find()});
  }
  el('heroFlows').href='?mode='+mode+'&lang='+(zh?'zh':'en')+'&kind=flows#browse';
  el('tabs').replaceChildren();
  for(const n of [-1,...topics[mode]]){
   const tab=button(el('tabs'),n<0?'All|全部':groups[n],()=>{group=n;draw()});
   tab.dataset.group=n;
  }
  document.querySelector('.rack').hidden=!prefs[mode].hot;
  el('showcase').classList.toggle('solo',!prefs[mode].hot);
  document.querySelector('main>details.directory').hidden=el('database').hidden=el('extraTools').hidden=life;
  el('makeCard').href=(zh?'zh/':'en/')+'experience/?mode='+mode;
  el('goStudio').href=(zh?'zh/':'en/')+'workbench/?mode='+mode;
  el('community').href=(zh?'zh/':'en/')+'community/?mode='+mode;
  el('life').href=el('community').href;el('publish').href=el('community').href+'#publish';
  el('goStudio').textContent=t(life?'Activities|生活工具':'Workbench|工作台');
  el('joinLink').href=(zh?'zh/':'en/')+'join/?mode='+mode;
 }
 function change(next,q='',remember=true){
  if(next===mode)return;
  mode=next;group=-1;bookmarksOnly=false;chosen.clear();sort='match';
  el('automatic').checked=el('ours').checked=false;el('q').value=q;
  if(remember){prefs.last=mode;persist()}
  const u=new URL(location.href);
  for(const k of ['topic','skill','sort'])u.searchParams.delete(k);
  u.searchParams.set('mode',mode);u.searchParams.set('lang',zh?'zh':'en');u.hash='';
  if(remember)history.replaceState(null,'',u);
  language();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.motion!=='off'){
   for(const selector of ['.discoverHero .lead','.companion','.showcase']){
    const node=document.querySelector(selector);
    node.animate?.([{opacity:.25,transform:'translateX('+(mode==='life'?1:-1)*(selector==='.companion'?36:14)+'px)'},{opacity:1,transform:'none'}],{duration:selector==='.companion'?400:260,easing:'ease-out'});
   }
  }
 }
 function profile(custom,start){
  const prev=el('detail').querySelector('#editJob')?{content:[...el('detail').childNodes],title:el('heading').textContent}:null;
  const body=openPanel(t('Recommendations for your work|按岗位找工具'));
  const form=tag(body,'div','','tune');
  const prefsDraft=prev?custom:prefs.work;
  let {role,task}=prefsDraft.job;
  const agents=[...prefsDraft.agents];
  tag(form,'p',t('All optional. Saved in this browser only. No account connection.|都可以跳过。仅保存在当前浏览器，不连接账号。'));
  function choices(label,id,values,selected,change,multi=false){
   const field=tag(form,'fieldset','',multi?'multi':'');field.id=id;
   tag(field,'legend',t(label));const wrap=tag(field,'div');
   const update=()=>{for(const b of wrap.children)b.setAttribute('aria-pressed',selected(b.dataset.choice))};
   function fill(){
    wrap.replaceChildren();
    for(const [key,name] of values()){
     const b=button(wrap,name,()=>{change(key);update()});b.dataset.choice=key;
    }
    update();
   }
   fill();return fill;
  }
  choices('1 · What do you do?|① 你从事什么工作？','jobRoles',()=>Object.entries(WorkProfile.roles).map(([k,[v]])=>[k,v]),id=>role===id,id=>{
   role=role===id?'':id;if(!WorkProfile.options(role).includes(task))task='';fillTasks();
  });
  const fillTasks=choices('2 · What takes the most time?|② 哪件事最费时间？','jobTasks',()=>WorkProfile.options(role).map(k=>[k,WorkProfile.tasks[k][0]]),id=>task===id,id=>{task=task===id?'':id});
  choices('3 · Which assistants do you use?|③ 常用哪些 AI 工具？（可多选）','jobAgents',()=>Object.entries(Pairing.agents).map(([k,[v]])=>[k,v]),id=>agents.includes(id),id=>{if(agents.includes(id))agents.splice(agents.indexOf(id),1);else agents.push(id)},true);
  const actions=tag(form,'div','','actions');
  button(actions,'Cancel|取消',()=>{
   if(prev){body.replaceChildren(...prev.content);el('heading').textContent=prev.title}
   else panel.close();
  });
  button(actions,prev?'Save all & view|保存全部并查看':'Show recommendations|查看推荐',()=>{
   if(prev){prefs.work=custom;prefs.start=start}
   prefs.work.job=WorkProfile.clean({role,task,dismissed:true});prefs.work.agents=agents;
   if(!el('q').value.trim()&&group===-1&&!workflowUI.active()&&workflowUI.kind()==='all'){
    sort='match';bookmarksOnly=false;el('ours').checked=el('automatic').checked=false;
   }
   persist();panel.close();language();
   if(!el('q').value.trim()&&group===-1)el('toolDock').scrollIntoView({block:'center'});
  },'primary').id='saveJob';
 }
 function welcome(){
  if(!panel.open&&shouldWelcome(param,location.hash,hasHome||saved.size>0||welcomeSeen()))customize(true);
 }
 function customize(first=false){
  const title=mode==='life'?'Your life page|定制生活首页':'Your work page|定制办公首页';
  const body=openPanel(t(first?'Make this homepage yours|先定制你的首页':title));
  // Remember the prompt separately. Skipping, Esc and × must not save the draft.
  welcomeSeen(true);
  const draft={...prefs[mode],agents:[...prefs[mode].agents],topics:[...choices()],quick:[...prefs[mode].quick],hidden:[...prefs[mode].hidden]};
  let start=prefs.start;
  function render(){
   body.replaceChildren();const form=tag(body,'div','',first?'tune welcomeHome':'tune');
   if(first)tag(form,'p',t('Pick your interests. Change them later in Customize.|选你常做的事，随时可以改。'),'welcomeIntro');
   if(first&&mode==='work'){
    const field=tag(form,'label',t('Your role (optional)|职业（选填）'),'welcomeRole');
    const role=tag(field,'select');role.id='welcomeRole';
    role.add(new Option(t('Choose a role|选择职业'),''));
    for(const [id,[name]] of Object.entries(WorkProfile.roles))role.add(new Option(t(name),id));
    role.value=draft.job.role;
    role.onchange=()=>{draft.job=WorkProfile.clean({role:role.value})};
   }
   if(!first&&mode==='work')button(form,'Work preferences →|岗位与耗时任务 →',()=>{
    if(!describe()){keywords.focus();return}
    draft.keywords=parsed();draft.hot=show.checked;
    profile(draft,start);
   },'link').id='editJob';
   function row(label,values,pressed,set,parent=form,kind=''){
    const field=tag(parent,'fieldset','',kind);tag(field,'legend',t(label));
    const wrap=tag(field,'div');
    for(const [id,caption] of values){
     const b=button(wrap,caption,()=>{
      set(id);
      [...wrap.children].forEach((n,i)=>n.setAttribute('aria-pressed',pressed(values[i][0])));
     });
     b.setAttribute('aria-pressed',pressed(id));
    }
    return field;
   }
   function toggle(list,id){if(list.includes(id))list.splice(list.indexOf(id),1);else list.push(id)}
   row('1 · Choose interests|① 先选大类（可多选）',topics[mode].map(n=>[n,groups[n]]),n=>draft.topics.includes(n),n=>{
    toggle(draft.topics,n);
    draft.quick=draft.quick.filter(i=>draft.topics.includes(starters[mode][i][1]));
    renderTasks();
   },form,'multi');
   const head=tag(form,'div','','taskHead');
   tag(head,'b',t('2 · Pin frequent tasks|② 再挑常用任务'));
   const total=tag(head,'span');total.setAttribute('role','status');
   const sub=tag(form,'div','','subTasks'),note=tag(form,'small');note.setAttribute('role','status');
   function count(){total.textContent=draft.quick.length+' / '+pinLimit}
   function renderTasks(){
    note.textContent='';count();sub.replaceChildren();
    if(first)head.hidden=sub.hidden=!draft.topics.length;
    if(!draft.topics.length)tag(sub,'p',t('Select a category above to see its tasks.|选好大类，这里就会出现对应的小项。'));
    for(const group of draft.topics){
     const items=starters[mode].flatMap(([name,g],i)=>g===group?[[i,name]]:[]);
     row(groups[group].split('|').map(n=>n+' · '+items.length).join('|'),items,i=>draft.quick.includes(i),i=>{
      if(draft.quick.length>=pinLimit&&!draft.quick.includes(i)){note.textContent=t('Unpin one first.|已经选了 10 个，先取消一个吧。');return}
      toggle(draft.quick,i);count();note.textContent='';
     },sub,'multi');
    }
   }
   renderTasks();
   const options=first?tag(form,'details','','welcomeOptions'):form;
   if(first)tag(options,'summary',t('AI assistants and more preferences|常用 AI 助手和更多偏好'));
   row('3 · What would you prefer?|③ 你更想看到什么？',[['all','A mix|都看看'],['ready','Ready to try|直接能用'],['agent','Agent skills|AI 技能'],['tested','Model tested|有模型实测']],id=>draft.format===id,id=>{draft.format=id;describeFormat()},options,'formatOptions');
   const hint=tag(options,'p','','formatHint');hint.setAttribute('role','status');
   function describeFormat(){
    const labels={all:'Mix skills and guides|技能和指南都推荐',ready:'Show tools and guides first|优先看工具和操作指南',agent:'Show AI skills first|优先看 AI 技能',tested:'Show skills with model results first|优先看有实测结果的技能'};
    const none=draft.format==='tested'&&db&&!pool().some(x=>metadataFor(x).tested);
    hint.textContent=none?t('No model results here yet. Showing a mix for now.|这里暂时没有实测结果，先为你综合推荐。'):t(labels[draft.format])+t(' · Applies to the default sort| · 在综合排序中生效');
   }
   describeFormat();
   row('4 · Assistants you use|④ 常用 Agent（可多选）',Object.entries(Pairing.agents).map(([id,[name]])=>[id,name]),id=>draft.agents.includes(id),id=>toggle(draft.agents,id),options,'multi').id='agentChoices';
   tag(options,'p',t('Choose your favorites in order. We suggest matching tasks. This does not connect your accounts.|先选最常用的助手。只影响组合推荐，不连接账号。'),'formatHint');
   const labelWords=tag(options,'label',t('Topics I follow · up to three|我还想看（选填，最多三个关键词）'),'wordLabel');
   const keywords=tag(labelWords,'input');keywords.type='text';keywords.id='myKeywords';keywords.maxLength=90;keywords.autocomplete='off';
   keywords.placeholder=t(mode==='work'?'Excel, translation, PDF|例如 Excel、翻译、周报':'Photos, anime, dinner|例如 动漫、旅行、番茄炒蛋');
   keywords.value=draft.keywords.join(zh?'、':', ');
   const wordHelp=tag(options,'small');wordHelp.setAttribute('role','status');
   function parsed(){return [...new Set(keywords.value.split(/[，、,；;\n]/).map(x=>x.trim()).filter(Boolean))]}
   function describe(){
    const words=parsed();
    if(words.length>3||words.some(x=>x.length>24||x.includes('|'))){
     wordHelp.textContent=t('Use up to three 24-character terms. No vertical bar.|最多 3 个关键词，每个不超过 24 字，不含竖线。');return false;
    }
    wordHelp.textContent=words.map(word=>word+' · '+rankSkills(pool(),word).length+t(' matches| 项')).join('　');
    return true;
   }
   keywords.oninput=describe;describe();
   const learnLabel=tag(options,'label','','learnChoice'),learn=tag(learnLabel,'input');learn.type='checkbox';learn.checked=draft.learn;
   learn.onchange=()=>draft.learn=learn.checked;
   learnLabel.append(t(' Suggest more like my saves| 根据我的收藏推荐相似内容'));
   if(draft.hidden.length){
    const restore=button(options,'',()=>{draft.hidden=[];restore.remove()},'link restoreHidden');
    restore.textContent=t('Restore hidden items · |恢复已隐藏的内容 · ')+draft.hidden.length;
   }
   const display=tag(options,'details');
   tag(display,'summary',t('Startup preferences|启动偏好'));
   row('Open on|每次打开先看',[['last','Last used|上次浏览'],['work','Work|办公'],['life','Life|生活']],id=>start===id,id=>start=id,display);
   const label=tag(options,'label'),show=tag(label,'input');show.type='checkbox';show.checked=draft.hot;
   label.append(t(' Show trending projects| 显示热门榜单'));
   tag(form,'p',t(first?'Saved only in this browser. Edit later under Customize.|仅保存在此浏览器，可在「定制首页」修改。':'Your preferences stay in this browser.|偏好只保存在当前浏览器。'));
   const actions=tag(form,'div','','actions');
   if(first)button(actions,'Skip for now|先跳过',()=>panel.close(),'link').id='skipWelcome';
   else button(actions,'Reset this page|恢复本页默认',()=>{Object.assign(draft,defaults());start='work';render()});
   button(actions,first?'Show my homepage|进入我的首页':'Save|保存设置',()=>{
    if(!describe()){if(first)options.open=true;keywords.focus();return}
    draft.keywords=parsed();draft.hot=show.checked;prefs[mode]=draft;prefs.start=start;prefs.last=mode;persist();panel.close();
    if(!workflowUI.active()&&!el('q').value.trim()){bookmarksOnly=false;search('')}
    const url=new URL(location.href);
    for(const k of ['topic','skill','sort'])url.searchParams.delete(k);
    url.searchParams.set('mode',mode);history.replaceState(null,'',url);
    language();
   },'primary').id='saveHome';
  }
  render();
 }
 el('customize').onclick=()=>customize();
 for(const id of ['work','life'])el(id+'Mode').onclick=()=>{
  el('extraTools').open=false;change(id);
  el('q').focus({preventScroll:true});window.scrollTo(0,0);
 };
 const pins=()=>prefs[mode].quick.flatMap(i=>{const v=starters[mode][i][2];return typeof v==='string'?v.split(' '):[]});
 return {pins,welcome,get settings(){return prefs[mode]},refresh,change,personalize,muted,hide,practice,pool,own,choices,terms,get mode(){return mode},get life(){return mode==='life'}};
}
