'use strict';
// Editorial links only. Keep extension packs separate from the automatic SKILL.md feed.
const CodexPicks=(()=>{
 const plugins='84267b5457bcc380c35113b68caf6599099c31b5';
 const list=[];
 // Only attach a license where the pinned revision explicitly supplies one.
 const mit=new Set(['humanizer-zh','planning-with-files','memory','first-principles-thinking','devils-advocate','deep-research','codex-research','systematic-debugging','verification-before-completion','superpowers']);
 const apache=new Set(['writing-workbench','frontend-design']);
 function add(id,name,groups,headline,summary,needs,example,terms,repo,rev,dir){
  const type=repo?'skill':'plugin';
  repo=repo||'openai/plugins';
  dir=dir??'plugins/'+id;
  const url='https://github.com/'+repo+'/tree/'+(rev||plugins)+(dir?'/'+dir:'');
  const license=mit.has(id)?'MIT':apache.has(id)?'Apache-2.0':id==='quill'?'CC BY-NC-SA 4.0':null;
  const file=id==='frontend-design'?dir+'/LICENSE.txt':id==='superpowers'?dir+'/LICENSE':'LICENSE';
  const licenseUrl=license?'https://github.com/'+repo+'/blob/'+(rev||plugins)+'/'+file:null;
  const sourceOnly=type==='skill'&&(!license||id==='quill');
  list.push({id,name,type,groups,headline,summary,needs,example,terms,repo,url,license,licenseUrl,sourceOnly});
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
 add('first-principles-thinking','First Principles Thinking',[9,12,15],
  'Question an assumption|独立判断，拆开假设','Separate real constraints from habit before choosing a technical approach.|先分清哪些是硬条件，哪些只是习惯，再决定方案。','Use a decision with concrete constraints. No extra service required.|提供要做的决定和已知限制，不需要另接服务。',
  'Use $first-principles-thinking to check whether our directory needs a database. Separate facts from assumptions and propose a cheap test.|用 $first-principles-thinking 判断技能库是否需要数据库。把事实和猜测分开，给出成本最低的验证办法。',
  '独立思考 独立判断 第一性原理 假设检验 质疑假设 拆解问题 技术选型 批判性思维 first principles critical thinking assumptions',
  'swapnildahiphale/first-principles-thinking-skill','d36a0d4eaac9a2cc734fbd4b0a21ca6bd226bd8e','skills/first-principles-thinking');
 add('devils-advocate','Devil’s Advocate',[9,12,15],
  'Challenge a proposal|给方案找反例','Build the strongest objection, then say what would change the verdict.|找出最可能推翻方案的反例，再说什么证据会让你改判。','Works from a proposal and goal. No extra service required.|只需要目标和方案。反对理由站不住时，保留原判断。',
  'Use $devils-advocate to challenge your own last recommendation. Give the strongest objection, a fair alternative and evidence that would change your mind.|用 $devils-advocate 反驳你刚才的建议。给出最强反例、能达到相同目标的替代方案，以及让你改判的证据。',
  '自我反驳 找反例 提反对意见 挑毛病 反方 挑战观点 唱反调 反驳我 反驳自己 独立思考 批判性思维 质疑方案 devil advocate counterargument challenge critique',
  'wtfzambo/devils-advocate','b1ad242a7fdcf58c1521a23be9fd2d68a5165e9d','skills/devils-advocate');
 add('deep-research','Deep Research',[1,3,9,11,12],
  'Investigate a market|深度调研市场','Compare independent sources and explain where they disagree.|对照不同来源的说法，标出冲突、时间和缺少的证据。','Web access required. The original saves reports locally by default. Account integrations are optional.|需要联网。原版默认在本机保存调研记录，外部账号可选。',
  'Use $deep-research to compare three competing products using public sources only. Link to pricing and flag unsupported claims. Do not archive this brief.|用 $deep-research 只查公开资料，对比三个竞品。附上定价原文链接，标出无法证实的说法，不另存档。',
  '深度研究 深度调研 竞品调研 市场研究 市场调研 竞品分析 交叉验证 信息核实 查证 多源研究 deep research competitor market evidence',
  'coreyhaines31/makerskills','d1ca17e61d017b2c68570e7b5261546efcda88d2','skills/deep-research');
 add('codex-research','Codex Research',[1,6,11],
  'Check a paper’s evidence|核查论文原文','Check which conclusions the original figures and sample actually support.|回到论文里的原始图表和样本，核对结论说到了哪一步。','Start with public papers or your own copies. Some full texts require access.|可用开放论文或已有全文。部分数据库和全文需要权限。',
  'Use $codex-research to check the central claim against the original paper. Identify the relevant figure, sample size and one limitation.|用 $codex-research 核对这条结论。指出原文图表、样本量和一个不能外推的条件。无法读到全文时请说明。',
  '深度研究 论文核查 文献综述 研究证据 学术研究 论文评读 文献检索 学术调研 核对引用 literature paper academic citation',
  'LIU-31415/codex-research','f01289b8b11ae2370d1f666e0bc8fb6c64a739c3','');
 add('frontend-design','Frontend Design',[4,9,15],
  'Give a page a visual identity|让页面有自己的风格','Choose type, color and spacing around the main task on the page.|从用户最常做的事出发，调整字体、配色和留白，让重点一眼可见。','Start with a brief or screenshot. Check the rights to any fonts or assets you add.|有需求或截图就能开始。另加的字体、图片需核对授权。',
  'Use $frontend-design to propose two visual directions for this homepage. Keep the brand and prioritize the search box on mobile.|用 $frontend-design 给这个首页做两套视觉方案。保留品牌色，让手机用户一眼找到搜索框。',
  '审美设计 提升审美 美化页面 字体 排版 配色 前端设计 视觉设计 界面美化 网页设计 ui aesthetics layout typography',
  'anthropics/skills','c82f95bc9d46711013adb11f692bcd915f559ce0','skills/frontend-design');
 add('systematic-debugging','Systematic Debugging',[4,15],
  'Trace the cause of a bug|出错后先找原因','Reproduce the issue and isolate what caused it before changing code.|先复现故障，找出是哪一步出错，再做最小修改。','Use a test environment. One optional helper requires Bash and runs project tests.|用测试环境复现。可选的 Bash 脚本会运行项目测试。',
  'Use $systematic-debugging to reproduce a filter that stops responding on mobile. Identify the cause and verify the smallest fix.|用 $systematic-debugging 复现手机端筛选点不动的问题。找出原因，修复后用同样操作复查。',
  '主动纠错 排除故障 根因分析 诊断程序 程序调试 修复错误 排查bug debug root cause troubleshooting',
  'obra/superpowers','522986dabe61efd8bee711a6ffe30df679cf6195','skills/systematic-debugging');
 add('verification-before-completion','Verification Before Completion',[4,9,15],
  'Verify before reporting success|交付前主动复查','Check the latest changes against acceptance criteria and report what remains unverified.|按验收要求重跑关键检查，把已通过、失败和未验证的部分分开。','Needs a reproducible check. No background monitoring.|需要能复现的检查步骤。只在任务中核验，不在后台监控。',
  'Use $verification-before-completion to check search, filters and downloads against the latest build. Report failed and untested cases separately.|用 $verification-before-completion 在最新版上检查搜索、筛选和下载。把失败和没测到的项目分别列出。',
  '主动纠错 自检 自查 交付前复查 交付验收 防止误报 主动检查 回归验证 verification before completion acceptance checks self review',
  'obra/superpowers','522986dabe61efd8bee711a6ffe30df679cf6195','skills/verification-before-completion');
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
  'Plan a complex change|拆解复杂改版','Record decisions, milestones and a check for each step.|把改版拆成几步，每步写明怎么验收，保留选方案的理由。','No license found at this revision. Ask the author before copying or distributing.|该版本未找到明确许可证。复制、改编或分发前先联系作者。',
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
