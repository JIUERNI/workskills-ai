'use strict';
// Links and original task descriptions only. Each source is scoped to a revision or provider.
const Extensions=(()=>{
 const codex=typeof module!=='undefined'?require('./codex-picks'):CodexPicks;
 const platforms={deepseek:'DeepSeek',claudeCode:'Claude Code',claude:'Claude',codex:'Codex',chatgpt:'ChatGPT',gemini:'Gemini',copilot:'GitHub Copilot',openclaw:'OpenClaw',cursor:'Cursor',kimi:'Kimi',qwen:'Qwen Code',workbuddy:'WorkBuddy',trae:'TRAE',doubao:'Doubao|豆包',coze:'Coze|扣子'};
 const types={skill:'Skill|技能',plugin:'Plugin|插件',integration:'Integration|接入教程',guide:'Directory guide|平台指南'};
 const needs={
  oai:'Use Codex with plugins enabled. Check account and project access.|需要启用插件的 Codex，先检查账号与项目权限。',
  cpPlugin:'Requires GitHub Copilot with plugin support. Check tool permissions.|需要支持插件的 GitHub Copilot，先检查工具权限。',
  kimiProject:'From the Kimi Code project. Check local Kimi Code CLI access.|来自新版 Kimi Code 项目，需本机 Kimi Code CLI 权限。',
  wb:'Third-party prompt hook for WorkBuddy. It can read submitted prompts. Review data access first.|第三方插件可读取提交给 WorkBuddy 的提示词。先核对数据去向，避免输入敏感信息。',
  tr:'Community example for TRAE. Check project paths, requirements and licensing.|TRAE 社区项目技能，使用前检查项目路径、依赖与授权。',
  cz:'Coze Studio plugin definition. Configure the service and credentials in your deployment. Service costs may apply.|扣子开源版的插件配置，需要部署环境、对应服务及授权，可能收费。',
  dsh:'Requires the DeepSeek Harness (DSH) client and its tools. Not a web chat upload.|需 DeepSeek Harness（DSH）客户端及相应组件，网页版对话不能直接导入。',
  dsAuth:'Use the plugin in DeepSeek Harness (DSH). Check your organization’s permissions before signing in.|需 DeepSeek Harness（DSH）客户端及对应插件。连接前确认团队权限，非网页聊天插件。',
  api:'Requires another client and DeepSeek API credentials. API usage may cost extra.|需要对应客户端和 DeepSeek API 凭据，模型用量可能收费。不要把密钥粘到对话里。',
  cc:'Look up the plugin in Claude Code. Review file, command and account permissions.|在 Claude Code 插件目录查找原名，检查文件、命令和账号权限。',
  claude:'Check Skills support in your Claude client or Claude Code. File tools may require code execution.|需支持 Skills 的 Claude 客户端或 Claude Code。文件处理可能需要代码执行权限。',
  cowork:'Claude Cowork plugin. Check your plan and connected services.|适用于 Claude Cowork，需确认套餐和外部服务授权。',
  gemini:'Requires the Workspace extension in Gemini CLI and Google account access.|需 Gemini CLI 的 Workspace 扩展和谷歌账号授权。',
  claw:'Requires OpenClaw. Check the linked skill for local programs, credentials and service costs.|需 OpenClaw，按原文检查所需本地程序、账号和外部服务费用。',
  cp:'Community skill for an editor with GitHub Copilot Agent Skills support.|社区技能，需支持 GitHub Copilot Agent Skills 的编辑器。',
  cursor:'Check the plugin in Cursor and review its workspace access.|在 Cursor 核对插件和工作区访问权限。',
  kimi:'Legacy Kimi CLI was archived. Check migration to Kimi Code before use.|旧版 Kimi CLI 已归档，先核对迁移到 Kimi Code 的要求。',
  qwen:'Project-level example from the Qwen Code repository. Adapt paths and dependencies first.|Qwen Code 仓库内的项目技能示例，复用前检查工程路径和依赖。',
  app:'Search this name in the ChatGPT plugin directory. Availability and access depend on your account.|在 ChatGPT 插件目录搜索原名。可用性和连接权限以当前账号为准。',
  guide:'Provider documentation. Follow the instructions for your client and account.|官方使用说明，具体入口和权限以账号及客户端为准。'
 };
 const sources={
 "ds": [
  "deepseek-ai/deepseek-harness",
  "9e7a0955611d0ce6ad198b8b750cbb90ee1d120b"
 ],
 "da": [
  "deepseek-ai/awesome-deepseek-agent",
  "9546b8f5c3ed668ec12fce083e32c5b16f1523cb"
 ],
 "di": [
  "deepseek-ai/awesome-deepseek-integration",
  "172dc8b74a0d549f4bce9850f7fe6a25b37a5ac7"
 ],
 "cc": [
  "anthropics/claude-plugins-official",
  "c9308d8f85c0dd11919e9c9620743e5246980241"
 ],
 "as": [
  "anthropics/skills",
  "c82f95bc9d46711013adb11f692bcd915f559ce0"
 ],
 "kw": [
  "anthropics/knowledge-work-plugins",
  "cda82fc853026cda5cfac488ea6d931cf5c89859"
 ],
 "gw": [
  "gemini-cli-extensions/workspace",
  "089927ead01433f38c65c12cdcd2ed9a18165277"
 ],
 "oc": [
  "openclaw/openclaw",
  "061cd163157765f394b8c2c5233945057a177c7d"
 ],
 "cp": [
  "github/awesome-copilot",
  "162f673bfd07588d9b5ae48517b5327cbe93dc54"
 ],
 "cu": [
  "cursor/plugins",
  "559923e0c8236ab1ca43d0ccf56a634248053548"
 ],
 "ki": [
  "MoonshotAI/kimi-cli",
  "9ab1286b8fe4e6bcd116949a27ce5e0ac3389c82"
 ],
 "qw": [
  "QwenLM/qwen-code",
  "6d03f7a7465f70c2ac9cc2a5ff5f545256877c6e"
 ],
 "cz": [
  "coze-dev/coze-studio",
  "fefb05ff27be1da939612fbf9faf5db62583b8ae"
 ],
 "tr": [
  "boshi-xixixi/traeskill",
  "cf94e95da78f2a7808c694101d4ef576e6cb931f"
 ],
 "wb": [
  "EverMind-AI/SkillCorpus",
  "dcdc9bfbd03ddd50ef10d662eae309fa7cfae815"
 ]
};
 const list=[];
 function add(id,agents,type,requirement,name,headline,groups,terms,url){
  list.push({id,agents:agents.split(','),type,needs:needs[requirement],name,headline,groups:groups.split(' ').map(Number),terms,url});
 }
 function entry(key,id,agents,type,requirement,file,name,headline,groups,terms){
  const [repo,rev]=sources[key];
  add(key+'-'+id,agents,type,requirement,name,headline,groups,terms,'https://github.com/'+repo+'/blob/'+rev+'/'+file);
 }
 entry("ds","office","deepseek","skill","dsh","packages/skill/skill-office/assets/office/SKILL.md","Office","Check Office documents|检查 Word、PPT 和 Excel","1 6","文件 表格 转换 PDF office word excel ppt");
 entry("ds","dsh-docs","deepseek","skill","dsh","packages/preset/agent-preset/skills/dsh-doc/SKILL.md","DSH Docs","Look up DSH settings|查询 DSH 配置","15 4","帮助 配置 文档 设置");
 entry("ds","dsh-upgrade-plugin","deepseek","skill","dsh","packages/preset/agent-preset/skills/dsh-upgrade-plugin/SKILL.md","DSH Upgrade Plugin","Check plugin compatibility|排查插件升级兼容性","15 4","失效 故障 兼容 更新 upgrade");
 entry("ds","feishu","deepseek","plugin","dsAuth","packages/connector/feishu/skills/feishu/SKILL.md","Feishu","Organize Lark docs|整理飞书文档","1 12 9","飞书 日历 表格 feishu lark");
 entry("ds","tencent-meeting","deepseek","plugin","dsAuth","packages/connector/tencent-meeting/skills/tencent-meeting/SKILL.md","Tencent Meeting","Find meeting notes|查腾讯会议纪要","6 12","腾讯会议 会议纪要 转写 录音 meeting");
 entry("ds","wecom","deepseek","plugin","dsAuth","packages/connector/wecom/skills/wecom/SKILL.md","WeCom","Review WeCom tasks|查看企业微信待办","2 3 12","企业微信 企微 日程 待办 wecom");
 entry("ds","dingtalk","deepseek","plugin","dsAuth","packages/connector/dingtalk/skills/dingtalk/SKILL.md","DingTalk","Look up DingTalk work items|查询钉钉工作事项","0 12 2","钉钉 工作台 dingtalk");
 entry("da","cherry-studio","deepseek","integration","api","docs/cherry_studio.md","Cherry Studio","Connect a desktop assistant|接入桌面助手","1 6 13","客户端 桌面 cherry");
 entry("da","claude-code","deepseek","integration","api","docs/claude_code.md","Claude Code","Use DeepSeek in Claude Code|让 Claude Code 调用 DeepSeek","15 4","编程 代码 claudecode");
 entry("da","cline","deepseek","integration","api","docs/cline.md","Cline","Use DeepSeek in Cline|在 Cline 里用 DeepSeek","15 4","开发 编辑器 vscode");
 entry("di","immersive-translate","deepseek","integration","api","docs/immersive_translate/README_cn.md","Immersive Translate","Translate web pages|沉浸式翻译网页","14 6 13","翻译 网页 双语 translate");
 entry("cc","code-review","claudeCode","plugin","cc","plugins/code-review/.claude-plugin/plugin.json","Code Review","Review a pull request|审查代码改动","15 4","代码审查 代码评审 review pr");
 entry("cc","feature-dev","claudeCode","plugin","cc","plugins/feature-dev/.claude-plugin/plugin.json","Feature Dev","Plan a new feature|规划新功能开发","15 9","开发 编程 需求 功能 feature");
 entry("cc","frontend-design","claudeCode","plugin","cc","plugins/frontend-design/.claude-plugin/plugin.json","Frontend Design","Design a web interface|设计网页界面","4 15","前端 审美 网页 设计 frontend");
 entry("cc","code-simplifier","claudeCode","plugin","cc","plugins/code-simplifier/.claude-plugin/plugin.json","Code Simplifier","Simplify code|精简复杂代码","15 4","重构 简化 refactor");
 entry("cc","commit-commands","claudeCode","plugin","cc","plugins/commit-commands/.claude-plugin/plugin.json","Commit Commands","Prepare a Git commit|准备 Git 提交","15","git 提交 commit");
 entry("cc","skill-creator","claudeCode","plugin","cc","plugins/skill-creator/.claude-plugin/plugin.json","Skill Creator","Create and test skills|制作和评测技能","4 9 15","技能创建 评测 制作 skillcreator");
 entry("cc","claude-for-manufacturing","claudeCode","plugin","cc","plugins/claude-for-manufacturing/.claude-plugin/plugin.json","Claude for Manufacturing","Prepare supplier inquiries|准备供应商询价","0","采购 询价 比价 制造 供应商");
 entry("cc","pr-review-toolkit","claudeCode","plugin","cc","plugins/pr-review-toolkit/.claude-plugin/plugin.json","PR Review Toolkit","Inspect changes and tests|排查代码和测试遗漏","15 4","代码审查 测试 pr");
 entry("as","doc-coauthoring","claudeCode,claude","skill","claude","skills/doc-coauthoring/SKILL.md","Doc Coauthoring","Co-write a document|协作撰写文档","1 6 13","文档 写作 方案 writing");
 entry("as","webapp-testing","claudeCode,claude","skill","claude","skills/webapp-testing/SKILL.md","Webapp Testing","Test a local web app|测试本地网页","15 4","软件测试 测试 浏览器 playwright");
 entry("as","brand-guidelines","claudeCode,claude","skill","claude","skills/brand-guidelines/SKILL.md","Brand Guidelines","Apply Anthropic brand styles|参考 Anthropic 品牌样式","4 3","品牌 设计 样式");
 entry("as","xlsx","claudeCode,claude","skill","claude","skills/xlsx/SKILL.md","XLSX","Work with spreadsheets|处理 Excel 工作簿","1 11","表格 Excel xlsx");
 entry("as","pptx","claudeCode,claude","skill","claude","skills/pptx/SKILL.md","PPTX","Edit presentations|修改演示文稿","1 6","幻灯片 演示 ppt");
 entry("as","pdf","claudeCode,claude","skill","claude","skills/pdf/SKILL.md","PDF","Process PDF files|处理 PDF 文件","1 10","文档 pdf");
 entry("as","mcp-builder","claudeCode,claude","skill","claude","skills/mcp-builder/SKILL.md","MCP Builder","Build an MCP server|搭建 MCP 服务","15 4","mcp 接口");
 entry("as","skill-creator","claudeCode,claude","skill","claude","skills/skill-creator/SKILL.md","Skill Creator","Evaluate a new skill|评估自制技能","15 4","评测 测试 技能创建");
 entry("kw","customer-support","claude","plugin","cowork","customer-support/.claude-plugin/plugin.json","Customer Support","Sort support tickets|整理客服工单","2","客诉 工单 客服 邮件");
 entry("kw","sales","claude","plugin","cowork","sales/.claude-plugin/plugin.json","Sales","Prepare a sales call|准备销售会谈","3 0","销售 客户 营销");
 entry("kw","finance","claude","plugin","cowork","finance/.claude-plugin/plugin.json","Finance","Review finance reports|梳理财务报表","11 1","报表 财务 对账");
 entry("kw","legal","claude","plugin","cowork","legal/.claude-plugin/plugin.json","Legal","Organize contract review|整理合同审阅要点","10","合同 法务 审查");
 entry("kw","marketing","claude","plugin","cowork","marketing/.claude-plugin/plugin.json","Marketing","Draft campaign copy|起草营销文案","3 13","文案 内容 营销");
 entry("kw","product-management","claude","plugin","cowork","product-management/.claude-plugin/plugin.json","Product Management","Outline a product spec|梳理产品需求","9 12","产品 需求 prd");
 entry("kw","data","claude","plugin","cowork","data/.claude-plugin/plugin.json","Data","Explore a dataset|分析表格数据","1 11","数据分析 报表 sql");
 entry("kw","design","claude","plugin","cowork","design/.claude-plugin/plugin.json","Design","Review a design|评审设计稿","4 9","设计 用户研究");
 entry("gw","google-sheets","gemini","skill","gemini","skills/google-sheets/SKILL.md","Google Sheets","Work with Google Sheets|整理谷歌表格","1 11","表格 报表 sheets");
 entry("gw","google-docs","gemini","skill","gemini","skills/google-docs/SKILL.md","Google Docs","Edit shared documents|编辑协作文档","1 13","文档 写作 docs");
 entry("gw","gmail","gemini","skill","gemini","skills/gmail/SKILL.md","Gmail","Organize email|整理邮件","2 3 0","邮件 邮箱 gmail");
 entry("gw","google-calendar","gemini","skill","gemini","skills/google-calendar/SKILL.md","Google Calendar","Look up events|查询日程","6 12","日程 安排 日历 calendar");
 entry("gw","google-slides","gemini","skill","gemini","skills/google-slides/SKILL.md","Google Slides","Read slide contents|提取演示文稿内容","4 1","ppt 幻灯片 slides");
 entry("gw","google-chat","gemini","skill","gemini","skills/google-chat/SKILL.md","Google Chat","Find team messages|查团队消息","12 9","消息 沟通 团队 chat");
 entry("oc","summarize","openclaw","skill","claw","skills/summarize/SKILL.md","Summarize","Summarize a link|提炼链接内容","6 13","摘要 总结 文章");
 entry("oc","notion","openclaw","skill","claw","skills/notion/SKILL.md","Notion","Organize Notion pages|整理 Notion 页面","9 12","知识库 页面 notion");
 entry("oc","obsidian","openclaw","skill","claw","skills/obsidian/SKILL.md","Obsidian","Organize a notes vault|整理本地笔记","6 13","笔记 知识库 obsidian");
 entry("oc","github","openclaw","skill","claw","skills/github/SKILL.md","GitHub","Track issues and PRs|跟踪 GitHub 问题","15 4","代码 仓库 issue");
 entry("oc","whisper","openclaw","skill","claw","skills/openai-whisper/SKILL.md","Whisper","Transcribe audio locally|本地转写录音","14 6 12","录音 转写 会议纪要 whisper");
 entry("oc","trello","openclaw","skill","claw","skills/trello/SKILL.md","Trello","Organize a project board|整理项目看板","12 9","项目 看板 计划");
 entry("oc","diagram-maker","openclaw","skill","claw","skills/diagram-maker/SKILL.md","Diagram Maker","Create diagrams|制作示意图","1 4","流程图 图表 画图");
 entry("oc","nano-pdf","openclaw","skill","claw","skills/nano-pdf/SKILL.md","Nano PDF","Edit a PDF|修改 PDF","1 10","文档 编辑 pdf");
 entry("cp","create-readme","copilot","skill","cp","skills/create-readme/SKILL.md","Create README","Write a project README|编写项目说明","15 1","文档 readme");
 entry("cp","refactor-plan","copilot","skill","cp","skills/refactor-plan/SKILL.md","Refactor Plan","Plan a refactor|拆解重构计划","15 4","重构 开发");
 entry("cp","architecture-blueprint","copilot","skill","cp","skills/architecture-blueprint-generator/SKILL.md","Architecture Blueprint","Map a codebase|梳理项目架构","15 4","架构 蓝图 代码");
 entry("cp","ad-campaign-analyzer","copilot","skill","cp","skills/ad-campaign-analyzer/SKILL.md","Ad Campaign Analyzer","Evaluate an ad campaign|分析广告效果","3 11","投放 点击率 广告");
 entry("cp","markdown-to-word","copilot","skill","cp","skills/markdown-to-word-mermaid/SKILL.md","Markdown to Word","Convert Mermaid documents|把图文转成 Word","1 6","文档 word markdown mermaid");
 entry("cu","pr-review-canvas","cursor","plugin","cursor","pr-review-canvas/.cursor-plugin/plugin.json","PR Review Canvas","Review PRs visually|可视化审查代码","15 4","代码审查 pr");
 entry("cu","docs-canvas","cursor","plugin","cursor","docs-canvas/.cursor-plugin/plugin.json","Docs Canvas","Explore documentation|浏览项目文档","1 15","文档 docs");
 entry("cu","create-plugin","cursor","plugin","cursor","create-plugin/.cursor-plugin/plugin.json","Create Plugin","Scaffold a plugin|搭建插件骨架","15 4","开发插件 插件开发");
 entry("cu","continual-learning","cursor","plugin","cursor","continual-learning/.cursor-plugin/plugin.json","Continual Learning","Capture recurring preferences|记录常用偏好","4 15","记忆 学习");
 entry("cu","agent-compatibility","cursor","plugin","cursor","agent-compatibility/.cursor-plugin/plugin.json","Agent Compatibility","Check project compatibility|检查项目对助手的支持","15","兼容 检查");
 entry("ki","skill-creator","kimi","skill","kimi","src/kimi_cli/skills/skill-creator/SKILL.md","Skill Creator","Create a Kimi skill|编写 Kimi 技能","4 15","技能创建 创建技能 制作");
 entry("ki","kimi-cli-help","kimi","skill","kimi","src/kimi_cli/skills/kimi-cli-help/SKILL.md","Kimi CLI Help","Look up CLI usage|查询命令行用法","15 6","帮助 设置");
 entry("qw","structured-debugging","qwen","skill","qwen",".qwen/skills/structured-debugging/SKILL.md","Structured Debugging","Trace a bug|定位代码故障","15 4","调试 排错 debug");
 entry("qw","docs-update","qwen","skill","qwen",".qwen/skills/docs-update-from-diff/SKILL.md","Docs Update","Update docs from changes|根据改动更新文档","15 1","文档 更新");
 entry("qw","e2e-testing","qwen","skill","qwen",".qwen/skills/e2e-testing/SKILL.md","E2E Testing","Plan end-to-end tests|规划端到端测试","15 4","软件测试 测试");
 entry("wb","skillcorpus","workbuddy","plugin","wb","skillcorpus_plugin/plugin-workbuddy/README.md","SkillCorpus","Retrieve skills for a prompt|根据任务检索技能","6 9 15","推荐 技能 检索");
 entry("tr","pm-research","trae","skill","tr",".trae/Skills/01_PM_Research/SKILL.md","PM Research","Plan product research|竞品分析与访谈","9 3","调研 访谈 竞品 优先级");
 entry("tr","api-design","trae","skill","tr",".trae/Skills/02_Architect_APIDesign/SKILL.md","API Design","Design an API|设计 API 接口","15 4","接口 设计 api");
 entry("tr","brainstorming","trae","skill","tr",".trae/Skills/01_ProductManager_Brainstorming/SKILL.md","Brainstorming","Explore product ideas|梳理产品构想","9 4","头脑风暴 产品 需求");
 entry("cz","lark-sheets","coze","plugin","cz","backend/conf/plugin/pluginproduct/lark_sheet.yaml","Lark Sheets","Read Lark spreadsheets|读取飞书表格","1 11","飞书 表格 数据");
 entry("cz","lark-calendar","coze","plugin","cz","backend/conf/plugin/pluginproduct/lark_calendar.yaml","Lark Calendar","Check the team calendar|查看飞书日历","6 12","飞书 日程 日历");
 entry("cz","lark-wiki","coze","plugin","cz","backend/conf/plugin/pluginproduct/lark_wiki.yaml","Lark Wiki","Search Lark Wiki|检索飞书知识库","6 2","飞书 知识库 检索");
 entry("cz","lark-tasks","coze","plugin","cz","backend/conf/plugin/pluginproduct/lark_task.yaml","Lark Tasks","List team tasks|查看飞书任务","12 9","飞书 任务 待办");
 entry("cz","image-compression","coze","plugin","cz","backend/conf/plugin/pluginproduct/image_compression.yaml","Image Compression","Compress a public image|压缩公开图片","4 3","图片 压缩 图像");
 entry("cz","bocha-search","coze","plugin","cz","backend/conf/plugin/pluginproduct/bocha_search.yaml","Bocha Search","Search the web|博查网页搜索","3 6 13","搜索 检索 网页");
 add('chat-github','chatgpt','plugin','app','GitHub','Explore a repository|查看代码仓库','4 15','代码 仓库 审查 pr','https://chatgpt.com/plugins');
 add('chat-notion','chatgpt','plugin','app','Notion','Organize project notes|整理项目笔记','12 9 6','会议纪要 项目 知识库','https://chatgpt.com/plugins');
 add('chat-figma','chatgpt','plugin','app','Figma','Work with design files|查看设计稿','4 9','设计 原型 figma','https://chatgpt.com/plugins');
 add('chat-canva','chatgpt','plugin','app','Canva','Design a presentation|设计演示文稿','1 3 6','海报 设计 演示 ppt','https://chatgpt.com/plugins');
 add('wb-market','workbuddy','guide','guide','WorkBuddy','Find and import skills|搜索和导入技能','1 6 12','market 技能市场 上传','https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market');
 add('wb-plugin','workbuddy','guide','guide','WorkBuddy','Browse the plugin market|浏览插件市场','6 12','plugin 市场 扩展','https://www.workbuddy.cn/docs/workbuddy/Plugins');
 add('trae-skills','trae','guide','guide','TRAE IDE','Configure IDE skills|配置 IDE 技能','15 4','技能 开发 编辑器','https://docs.trae.cn/ide_skills');
 add('trae-plugins','trae','guide','guide','TRAE CLI','Locate plugins and connectors|查找插件与连接器','15 4','插件 连接器 扩展','https://docs.trae.cn/cli_plugins');
 add('doubao-plugins','doubao','guide','guide','Doubao','Develop an app plugin|了解豆包小程序插件开发','4 15 9','小程序 开发 插件','https://open.doubao.com/document/plugin-docs-center/getting-started/what-is-plugin');
 add('coze-plugins','coze','guide','guide','Coze','Find Coze plugins|认识扣子插件','9 15','工作流 插件 使用','https://docs.coze.cn/plugin');
 add('coze-node','coze','guide','guide','Coze','Add a plugin node|在工作流添加插件节点','9 15','节点 插件 工作流 workflow','https://docs.coze.cn/guides_plugin_node');
 for(const x of codex.list)list.push({...x,id:'cx-'+x.id,agents:['codex'],codexId:x.id});
 const registry=typeof module!=='undefined'?require('../references/extension-registry.json'):JSON.parse(document.getElementById('extensionData')?.textContent||'{}');
 const social=typeof module!=='undefined'?require('../references/social-picks.json'):JSON.parse(document.getElementById('socialData')?.textContent||'{"items":[]}');
 const curated=list.slice();
 for(const x of registry.items||[])add(x.id,x.agents,x.type,x.client,x.name,x.headline,x.groups,x.terms,x.url);
 for(const x of social.items)list.push({...x});
 for(const x of list){
  const check=registry.checks?.[x.id];
  x.audit=check||{state:'manual',license:x.license||null};
  x.billing=x.type==='guide'?'Check the provider’s current plans.|请到平台查看当前套餐。':x.agents.includes('deepseek')?'Check model usage and connected services.|核对模型用量和外部服务费用。':x.type==='plugin'?'Check plan limits and connected service charges.|核对助手套餐和外部服务费用。':'Check your model quota and any tool charges.|核对模型额度和工具费用。';
  if(x.audit.state==='archived'||x.audit.state==='missing'||x.audit.state==='changed')x.review=true;
 }
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s._，、？！-]/g,'');
 const aliases=[['claudeCode','claudecode'],['deepseek','deepseek'],['deepseek','深度求索'],['deepseek','dsh'],['copilot','githubcopilot'],['qwen','qwencode'],['qwen','通义千问'],['qwen','千问'],['doubao','豆包'],['coze','扣子'],...Object.keys(platforms).map(k=>[k,k.toLowerCase()])];
 function parse(q){
  const full=norm(q);
  const alias=full.includes('deepseek')?['deepseek','deepseek']:aliases.find(([,s])=>full.includes(s))||(/(?:^|[^a-z])ds(?:$|[^a-z]|plugins?|skills?)/i.test(q)?['deepseek','ds']:null);
  const type=/技能与插件|技能和插件|skills?andplugins?/.test(full)?'':/插件|plugins?/.test(full)?'plugin':/技能|skills?/.test(full)?'skill':/接入|integration|^deepseekapi$|^dsapi$/.test(full)?'integration':'';
  const key=(alias?full.replace(alias[1],''):full).replace(/^(?:api接入|api)$/i,type==='integration'?'':'api').replace(/接入教程|接入|integrations?|技能与插件|技能和插件|skills?andplugins?|插件|plugins?|技能|skills?|接入教程|教程|扩展|推荐|帮我|我想|有哪些|的/g,'');
  return {agent:alias?.[0],type,key};
 }
 function search(q){
  if(!q.trim())return list;
  const {agent,type,key}=parse(q);
  if(!key&&!agent&&!type&&!/扩展/.test(q))return [];
  const prior=new Set(!agent||agent==='codex'?codex.search(q).map(x=>x.id):[]);
  return list.filter(x=>{
   if(agent&&!x.agents.includes(agent)||type&&x.type!==type&&!(agent&&x.type==='guide'&&x.id.includes(type)&&!list.some(y=>y.type===type&&y.agents.includes(agent))))return false;
   if(!key||prior.has(x.codexId))return true;
   return [x.name,x.id,...x.headline.split('|'),...x.terms.split(' ')].some(v=>{
    const n=norm(v);
    return n===key||key.length>=2&&n.includes(key)||n.length>=3&&key.includes(n);
   });
  });
 }
 function recommend(prefs={},pool=list,limit=5){
  const {agents=[],topics=[],keywords=[]}=prefs;
  const rank=x=>(x.review?-30:0)+Number(x.type!=='guide')+Number(x.type!=='integration')+5*Number(x.groups.some(n=>topics.includes(n)))+
   10*Number(keywords.some(k=>[x.terms,x.headline,x.name].some(v=>norm(v).includes(norm(k)))));
  const rows=pool.filter(x=>!x.review&&x.audit.state!=='stale').sort((a,b)=>rank(b)-rank(a));
  const order=agents.length?agents:[...new Set(rows.map(x=>x.agents[0]))];
  const out=[];
  for(let i=0;i<limit;i++){
   let added=false;
   for(const a of order){
    const eligible=rows.filter(x=>x.agents.includes(a)&&!out.includes(x));
    const x=eligible.find(x=>agents.length||x.agents[0]===a)||eligible[0];
    if(x){out.push(x);added=true}
    if(out.length===limit)return out;
   }
   if(!added)break;
  }
  if(pool!==list)for(const x of rows)if(!out.includes(x)&&out.length<limit)out.push(x);
  return out;
 }
 return {platforms,types,list,curated,registry,social,search,recommend,parse};
})();
if(typeof module!=='undefined')module.exports=Extensions;
