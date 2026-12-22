'use strict';
// Editorial links only. Keep extension packs separate from the automatic SKILL.md feed.
const CodexPicks=(()=>{
 const plugins='84267b5457bcc380c35113b68caf6599099c31b5';
 const list=[];
 function add(id,name,groups,headline,summary,needs,example,terms,repo,rev,dir){
  const type=repo?'skill':'plugin';
  repo=repo||'openai/plugins';
  dir=dir??'plugins/'+id;
  const url='https://github.com/'+repo+'/tree/'+(rev||plugins)+(dir?'/'+dir:'');
  list.push({id,name,type,groups,headline,summary,needs,example,terms,repo,url});
 }
 add('humanizer-zh','Humanizer-ZH',[1,3,6,13,14],
  'Natural Chinese|中文去 AI 味','Edit stiff copy while keeping numbers and your own tone.|删掉套话，让邮件、报告读起来像你自己写的。','Text only. Give it a sample of your writing if you have one.|只需原稿。附上自己写过的一段话，方便对照语气。',
  'Use $humanizer-zh to edit this Chinese email. Keep the prices, dates and my tone. Return the email only.|用 $humanizer-zh 改这封邮件。保留报价、日期和我的语气，只给我改好的正文。',
  '去AI化 去AI味 降低AI味 去除AI痕迹 人味 口语化 人性化 中文润色 文风 改稿 润色邮件 自然表达 humanize rewrite editing tone',
  'syw2039/humanizer-zh','72d73f9c8132817e21f66369de6925a659f9a6a6','');
 add('planning-with-files','Planning with Files',[9,12,15],
  'Resume a long task|长任务接着做','Track plans, findings and completed work in three files.|分开记计划、发现和进度，隔几天也能接着做。','Writes local files. Automatic reminders need separate setup.|会在项目里写文件。自动提醒需要另行配置。',
  'Use $planning-with-files to track the redesign. Check the current state, then record each milestone and the tests that passed.|用 $planning-with-files 跟进这次改版。先看项目现状，再按阶段记录改动和已通过的测试。',
  '长线输出 长线任务 长期任务 长任务 长线 长期项目 长程规划 断点续做 上下文恢复 多轮 持续开发 任务规划 跨会话 plan project resume long running tasks',
  'OthmanAdi/planning-with-files','c4f7d19c38c5459c7e37c4ac66399a403963338a','.codex/skills/planning-with-files');
 add('writing-workbench','Writing Workbench',[1,6,13],
  'Write across chapters|分章写长文','Keep source notes, chapters and consistency checks together.|把素材分给各章，续写时能回查出处和前文。','Uses a project folder. The optional setup script uses Python.|需要项目文件夹。自动建目录用到 Python。',
  'Use $writing-workbench to organize my sources for a five-chapter report. Map sources to chapters and flag missing evidence.|用 $writing-workbench 把现有材料整理成五章报告。列清楚每章用哪些材料，哪里还缺证据。',
  '长线输出 长文输出 长文写作 续写 长篇 长文档 长报告 写作工作台 分章节 书稿 长篇写作 多章节 long form writing chapters report',
  'Vertin2000/writing-workbench','99ec496f8d99e947af21aef600a6039996f8967f','writing-workbench');
 add('superpowers','Superpowers',[4,15],
  'Debug with evidence|定位程序故障','Reproduce a bug and test the fix against the failing case.|先复现问题，找出原因，再用同一案例验证修复。','Works with local code. Run tests in a safe project copy.|需要项目代码和测试环境。建议先在副本上试。',
  'Use Superpowers to reproduce the broken filter and identify the cause. Add a regression test before fixing it.|用 Superpowers 复现筛选按钮失灵的问题，先找原因、写回归测试，再修复。',
  '调试 排错 排查 修复bug 测试驱动 开发流程 代码审查 tdd debugging fix bug test');
 add('product-design','Product Design',[4,9],
  'Review a screen|检查界面好不好用','Find where a new visitor could get stuck on a page.|从新用户的视角看截图，找出下一步最难找的地方。','A screenshot is enough to start. Design services are optional.|一张截图就能开始。外部设计平台按需连接。',
  'Use Product Design to review this screenshot. Where might a first-time user hesitate? Suggest three changes in order of impact.|用 Product Design 看这张截图。第一次来的用户可能在哪儿犹豫？按影响大小给三条修改建议。',
  'UI设计 界面优化 网站美化 页面设计 界面设计 易用性 设计评审 用户体验 ux ui audit usability');
 add('build-web-apps','Build Web Apps',[4,9,15],
  'Build a web page|搭网页原型','Turn a brief into a responsive page and check its interactions.|按需求做一个能点的页面，检查电脑和手机上的操作。','Local prototypes need no paid backend. Hosting and services vary.|做本地原型无需付费后端。托管、支付等服务可能收费。',
  'Use Build Web Apps to prototype an order list with filters and a useful empty state. Use sample data locally.|用 Build Web Apps 做个订单列表原型，带筛选和无结果提示。先用本地示例数据。',
  '做网站 开发网页 建站 前端 原型 网页开发 web app website frontend react prototype');
 add('data-analytics','Data Analytics',[1,9,11],
  'Check a dataset|查数据异常','Look for missing values, duplicates and inconsistent metrics.|做报表之前，先找重复记录、空值和口径不一致的指标。','Start with a redacted file. External data connections require permission.|用脱敏文件就能开始。连接外部数据源需要授权。',
  'Use Data Analytics to inspect this table. List the row numbers of duplicates and missing values. Leave the original untouched.|用 Data Analytics 检查这份表，列出重复、缺失数据的行号，保留原表。',
  '数据分析 报表 数据质量 表格检查 清洗数据 查重 excel csv analytics data quality');
 add('build-web-data-visualization','Build Web Data Visualization',[1,4,9],
  'Make an interactive chart|做交互图表','Choose a chart and test whether it stays readable on a phone.|从一张表开始，做出手机上也看得清的趋势图。','Use local data and a browser. No dashboard account needed for a prototype.|本地数据和浏览器即可试做原型。',
  'Use Build Web Data Visualization to chart weekly orders. Mark missing weeks and test at a 375 px width.|用 Build Web Data Visualization 画每周订单趋势，标出数据缺失的周，并检查 375 像素宽的手机布局。',
  '数据可视化 看板 仪表盘 趋势图 交互图表 甘特图 chart visualization dashboard');
 add('memory','Codex Memory',[9,12,15],
  'Hand off a session|换对话继续做','Leave a short handoff with verified results and the next step.|把做到了哪一步、验证过什么、下一步做什么写成一页交接。','Updates handoff.md in the working folder. Review it before sharing.|会更新工作目录的 handoff.md。分享前检查内容。',
  'Use $memory to save verified progress, unresolved questions and where to resume. Omit all private data.|用 $memory 保存已验证的进度、待确认的问题和下一步，从交接文档中排除隐私数据。',
  '交接 断点续做 跨会话 长期记忆 对话记忆 上下文恢复 长线任务 session resume handoff',
  'lwp659/codex-memory-skill','2a5d6ec068e71fc4fd23043683739d3e58868430','memory');
 add('execplans','ExecPlans',[9,12,15],
  'Plan a complex change|拆解复杂改版','Record decisions, milestones and a check for each step.|把改版拆成几步，每步写明怎么验收，保留选方案的理由。','Writes a plan to disk. Specify a path if the location matters.|会在本地写计划文件，可以指定保存位置。',
  'Use $execplans to plan a search migration. Define success and a rollback point for each milestone. Plan only.|用 $execplans 给搜索功能迁移做计划。每步写清验收条件和回退点，先不改代码。',
  '执行计划 长线项目 项目管理 项目规划 任务拆解 开发计划 milestone migration execution plan',
  'friel-openai/plans.md','4b657bfd5c0a5f6f4658d781d1e2c8615093099c','.codex/skills/execplans');
 add('quill','Quill',[1,6,13],
  'Develop an argument|理清文章主线','Shape scattered notes into a nonfiction outline with evidence.|把零散笔记变成有论点、有证据的文章提纲。','For nonfiction. The project specifies a noncommercial license (CC BY-NC-SA 4.0).|适合非虚构写作。原项目标注非商业许可 CC BY-NC-SA 4.0。',
  'Use $quill to find the central argument in these notes. Match each claim with evidence and flag gaps.|用 $quill 从我的笔记里提炼一个中心论点，给每条主张配上依据，缺的地方标出来。',
  '结构化写作 长文写作 文章大纲 文章提纲 论据 写文章 论文写作 非虚构 nonfiction outline thesis',
  'cgartlab/quill','856d0e6f8d8a7af1672cdc4281f62bb20e1e4df9','');
 const norm=s=>s.toLowerCase().replace(/[\s_.，。！？、-]/g,'');
 function search(q){
  const word=norm(q),type=/插件|plugins?/.test(word)?'plugin':/技能|skills?/.test(word)?'skill':'';
  const key=word.replace(/codex|插件|plugins?|技能|skills?|增强|推荐|帮我|我想|我需要|有哪些/g,'');
  if(!key&&!/codex|插件|plugins?/.test(word))return [];
  const exact=list.find(x=>norm(x.name)===word||norm(x.id)===word);
  if(exact&&(!type||type===exact.type))return [exact];
  return list.filter(x=>{
   if(type&&x.type!==type)return false;
   if(!key)return true;
   if(key===norm(x.id)||key===norm(x.name))return true;
   return [...x.terms.split(' '),x.name,x.id,...x.headline.split('|')].some(s=>{
    const tag=norm(s);
    return tag===key||(key.length>=2&&tag.includes(key))||(tag.length>=3&&key.includes(tag));
   });
  });
 }
 return {list,search};
})();
if(typeof module!=='undefined')module.exports=CodexPicks;
