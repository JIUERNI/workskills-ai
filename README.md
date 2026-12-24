# WorkSkills AI

按工作任务找 AI 技能，搭配工作流，用样例验证结果。

[**AI 出错预警**](https://jiuerni.github.io/workskills-ai/zh/warnings/) · [English](https://jiuerni.github.io/workskills-ai/en/warnings/) · [本机库存核对示例](https://jiuerni.github.io/workskills-ai/zh/warnings/?task=stock-gap&model=Qwen2.5-1.5B-Instruct)

在首页搜索任务，按已选助手查看容易出错的步骤。指定助手优先于首页偏好。无精确实测时只显示检查建议或明确标注相近任务。网页版通义千问与不同本地权重分别统计。

推荐试用须同时通过日常表格集和另制的五行表格集。后者在 4 个任务各用 32 张不同表，正反判断各半，每张只问一题。核算脚本将原表转换成中间记录，模型只读结果。每套至少 24 对、两种预期各不少于 10 题，使用技能后正确率至少 75%，净改对至少 2 题，改错不超过全部样本的 15%，没有无效答案。这是模拟数据上的产品筛选规则，不能保证实际表现。见 [生成与校验](eval/warning-check.js) 和 [原始判断](docs/data/risk-check.json)。构建只复算已有记录。

[**模型错误数据库**](https://jiuerni.github.io/workskills-ai/zh/model-errors/) · [下载逐题 JSON](docs/data/model-errors.json) · [English](https://jiuerni.github.io/workskills-ai/en/model-errors/)

查看同一题使用技能前后出现的具体错误、反复答错的题和原始依据。每次站点构建都会用已有公开记录重新生成索引。运行 `node eval/error-index.js output.sqlite` 导出到新文件。查询 `summary` 查看各组结果，按 `errors.pair_id = pairs.id` 关联具体错误。一个对照组可涉及多个字段，统计题数时应按题号和模型、方法、轮次去重。

[**审查 AI 回答**](https://jiuerni.github.io/workskills-ai/zh/review-board/) · [查看 400 组对照结果](https://jiuerni.github.io/workskills-ai/zh/review-board/#cases) · [English](https://jiuerni.github.io/workskills-ai/en/review-board/)

粘贴原始要求和一到两版回答，在浏览器内核对数字、限制条件和必留词句。需要独立意见时可复制脱敏后的材料，另开对话复核。仅在你选择保存后记录分类和判断，不上传原文。

[**按助手找技能与插件**](https://jiuerni.github.io/workskills-ai/zh/extensions/) · [**找技能**](https://jiuerni.github.io/workskills-ai/?lang=zh&mode=work) · [**浏览工作流**](https://jiuerni.github.io/workskills-ai/?lang=zh&mode=work&kind=flows#browse) · [**下载离线 Skill**](https://jiuerni.github.io/workskills-ai/workskills-ai.zip) · [**版权与纠错**](https://jiuerni.github.io/workskills-ai/zh/rights/)

[**Codex 技能和插件**](https://jiuerni.github.io/workskills-ai/zh/codex/) · [中文去 AI 味](https://jiuerni.github.io/workskills-ai/zh/codex/#humanizer-zh) · [分章写长文](https://jiuerni.github.io/workskills-ai/zh/codex/#writing-workbench) · [长任务接续](https://jiuerni.github.io/workskills-ai/zh/codex/#planning-with-files) · [English](https://jiuerni.github.io/workskills-ai/en/codex/)

[独立判断](https://jiuerni.github.io/workskills-ai/zh/codex/#first-principles-thinking) · [找反例](https://jiuerni.github.io/workskills-ai/zh/codex/#devils-advocate) · [深度调研](https://jiuerni.github.io/workskills-ai/zh/codex/#deep-research) · [视觉设计](https://jiuerni.github.io/workskills-ai/zh/codex/#frontend-design) · [交付复查](https://jiuerni.github.io/workskills-ai/zh/codex/#verification-before-completion)

Codex 专区提供自写介绍、示例和原项目链接。第三方技能与插件的许可各不相同，商用或分发前请查看对应版本的授权条款。

[**快捷工具中心**](https://jiuerni.github.io/workskills-ai/zh/tools/) · [算涨幅](https://jiuerni.github.io/workskills-ai/zh/tools/#change) · [核对交期，起草回复](https://jiuerni.github.io/workskills-ai/zh/tools/#delivery) · [Quick tools](https://jiuerni.github.io/workskills-ai/en/tools/)

[**Excel 批量核对采购单**](https://jiuerni.github.io/workskills-ai/zh/purchase-check/) · [下载示例模板](docs/purchase/template.xlsx) · [English](https://jiuerni.github.io/workskills-ai/en/purchase-check/)

每行一单，按箱价、免邮门槛、固定运费和预算复算。可按原行号下载差异和待补充清单。文件仅在浏览器中处理。

### 100 笔采购，重测两轮还答得对吗？

[核对豆包与 DeepSeek 的两轮判断](https://jiuerni.github.io/workskills-ai/zh/field-test/#decision100) · [查看复现方法](eval/decision100/README.md)

每轮同一批 100 道模拟审批题，直接问与附加本地 Skill 计算记录各测一次。可筛选误放行、误拦截，逐笔查看原始数字和理由。只考核最终判断。

### AI 帮你算完，怎么检查？

[选文件自动复算](https://jiuerni.github.io/workskills-ai/zh/field-test/#audit) · [豆包和 DeepSeek 同题对照](https://jiuerni.github.io/workskills-ai/zh/field-test/#paired) · [复现方法](eval/paired/README.md)

试试补货、比价或对账，选一份实测原答，或粘贴按题目格式生成的 AI 回答。核算在浏览器内完成。模板、题目、原答均可下载。

### 同一道题，只改一个条件，AI 会改答案吗？

[新手试一组](https://jiuerni.github.io/workskills-ai/zh/field-test/#start) · [批量判分教程](https://jiuerni.github.io/workskills-ai/zh/field-test/#flImport) · [WorkBuddy 导入步骤](https://jiuerni.github.io/workskills-ai/zh/field-test/#workbuddy)

复制一道题，发给常用的 AI，回来选 Yes、No 或其他。第二题请另开对话。两道都选完，就能看到答案和判断依据。切换「加复核清单」可再测同一组。

[行业百题实测](https://jiuerni.github.io/workskills-ai/zh/field-test/) · [Field 100](https://jiuerni.github.io/workskills-ai/en/field-test/) · [下载无答案题本](docs/field/questions.json) · [复测方法](eval/field/README.md)

100 个中文模拟案例，覆盖 10 个业务方向。每例两题，正确答案相反。3 个小模型、2 种本地推理环境、4 套配置，共 1,600 次判断。可查看加清单后改对、改错的题目，并在浏览器本地对自己的结果判分。[豆包与 DeepSeek 同题抽测](https://jiuerni.github.io/workskills-ai/zh/field-test/#doubao)另列 3 个案例各 12 次回答。[Skill 前后对比](https://jiuerni.github.io/workskills-ai/zh/field-test/#skill-test)包含整单比价、Excel 与 PDF 对账和三轮补货，可复制题目、下载模拟附件并在本地判分。

### 要买 25 件，哪家更省？

A 每箱 12 件，整箱 120 元，运费 8 元。B 每件 11 元，运费 20 元。

[**免费比价，看看答案 →**](https://jiuerni.github.io/workskills-ai/zh/price-check/#example) · [查看组合实测](https://jiuerni.github.io/workskills-ai/zh/runs/) · [用你的报价算一次](https://jiuerni.github.io/workskills-ai/zh/price-check/)

免登录，报价在浏览器内计算。实际使用后可以记录验收结果、耗时与工具费用。个人记录保存在本机，选择在 GitHub 提交反馈才会公开。首批 100 人试用按不同反馈账号统计。

[Try the free supplier quote calculator](https://jiuerni.github.io/workskills-ai/en/price-check/) · [Compare reported success, time and costs](https://jiuerni.github.io/workskills-ai/en/runs/)

Find AI skills and workflows for work. [Explore workflows](https://jiuerni.github.io/workskills-ai/?lang=en&mode=work&kind=flows#browse), choose your preferred assistant and check a sample result. Templates run separately and may require credentials or paid services.

### 按专业查找

[法务资料](https://jiuerni.github.io/workskills-ai/zh/topics/law/) · [经济分析](https://jiuerni.github.io/workskills-ai/zh/topics/economics/) · [管理协作](https://jiuerni.github.io/workskills-ai/zh/topics/management/) · [文学写作](https://jiuerni.github.io/workskills-ai/zh/topics/literature/) · [语言学习](https://jiuerni.github.io/workskills-ai/zh/topics/languages/) · [编程实践](https://jiuerni.github.io/workskills-ai/zh/topics/coding/)

自制方法卡可以直接阅读或下载 SKILL.md。第三方技能只索引原始文件，使用前请检查其权限与依赖。法务和经济示例用于材料整理与练习。

### 你能把一段项目经历，写成一句让人看懂的简历吗？

[![简历三步练习，扫码直接试用](docs/share/zh-resume.png)](https://jiuerni.github.io/workskills-ai/zh/experience/resume/)

[免费试一张卡](https://jiuerni.github.io/workskills-ai/zh/experience/resume/) · [16 个三步练习](https://jiuerni.github.io/workskills-ai/zh/experience/) · [下载中英文扫码卡](https://github.com/JIUERNI/workskills-ai/releases/download/v0.9.0/workskills-cards.zip) · [用你的经验生成 SKILL.md](https://jiuerni.github.io/workskills-ai/zh/experience/#builder)

**Try one of 16 free exercises.** [Write a résumé bullet](https://jiuerni.github.io/workskills-ai/en/experience/resume/) · [Turn meeting notes into actions](https://jiuerni.github.io/workskills-ai/en/experience/meeting/)

[做个表格下拉框](https://jiuerni.github.io/workskills-ai/zh/experience/sheet/) · [把项目写进简历](https://jiuerni.github.io/workskills-ai/zh/experience/resume/) · [整理会议纪要](https://jiuerni.github.io/workskills-ai/zh/experience/meeting/)

选一个练习，跟着做三步，把自己的经验整理成技能卡。练习由本站编写，原帖链接供独立查阅。导出前请确认内容来自你自己或已获授权。练习链接不包含你的笔记。欢迎在练习后点「做到了」或「卡住了」，到 GitHub 确认反馈。

[Make a skill from your notes](https://jiuerni.github.io/workskills-ai/en/experience/). Try an original exercise, customize the checklist and download a local SKILL.md. No account is needed to practice. Public feedback requires GitHub.

用「定制首页」选大类、常用任务、内容偏好和三个自定义关键词。点击技能卡的减号可从综合推荐中隐藏该项，随时可以撤销。未完成的练习会出现在首页，进度只保存在本机。用「我的原帖」收藏贴吧、知乎原文链接，写下自己的关键词。偏好和收藏仅保存在当前浏览器，本站不抓取原文。榜单按来源仓库 7 个 UTC 自然日新增的 Issue 和 PR 数排序。

Unzip the `workskills-ai` folder into your assistant’s skills directory (for Codex, `~/.codex/skills/`) and start a new session. The [Skill](skills/workskills-ai/SKILL.md) uses Node.js 18+ to look up the bundled snapshot offline. Third-party tools require separate setup. Export a personal link index from **My links** to search it alongside the directory.

```sh
node scripts/find.js practice 简历 --lang zh
node scripts/find.js index --lang zh
node scripts/find.js search "查库存" --mode work --mb 700
node scripts/find.js search "报价" --mode work --links workskills-work.json
```

Run these commands from the extracted folder. The last example requires your own bookmark export.

[**试用一个工具**](https://jiuerni.github.io/workskills-ai/zh/join/) · [**Try a free tool**](https://jiuerni.github.io/workskills-ai/en/join/) · [**离线版 / Offline search**](https://github.com/JIUERNI/workskills-ai/releases/download/v0.6.0/workskills-offline.html) · [**CSV**](https://github.com/JIUERNI/workskills-ai/releases/download/v0.6.0/workskills.csv)

找首批 **100 位试用者**。用一分钟[核算库存](https://jiuerni.github.io/workskills-ai/zh/workbench/?job=stock-gap)。工具免登录。[告诉我们哪里卡住了](https://jiuerni.github.io/workskills-ai/zh/join/#feedback)，或者[提一个还搜不到的需求](https://github.com/JIUERNI/workskills-ai/issues/new?template=request.md)。

[Check stock](https://jiuerni.github.io/workskills-ai/en/workbench/?job=stock-gap) or [try a task](https://jiuerni.github.io/workskills-ai/en/join/) and tell us what you were missing. No account needed to try. Feedback is public on GitHub.

[**Find a method**](https://jiuerni.github.io/workskills-ai/en/workbench/) · [**中文工作台**](https://jiuerni.github.io/workskills-ai/zh/workbench/) · [**Community**](https://jiuerni.github.io/workskills-ai/en/community/) · [**技能社区**](https://jiuerni.github.io/workskills-ai/zh/community/)

也可以[分享自己的方法](https://jiuerni.github.io/workskills-ai/zh/community/#publish)，从一个例子讲起。

### One method, three ways to use it

1. Follow a three-step guide or save its Markdown card.
2. Copy the worked prompt to an assistant and adapt the example.
3. [Download 155 bilingual SKILL.md folders](https://github.com/JIUERNI/workskills-ai/releases/download/v0.10.0/everyday-skills.zip) for agents that support the format. Review the contents and follow your agent's installation instructions. Platform-specific installation has not been tested across all agents.

[Share your own approach](https://jiuerni.github.io/workskills-ai/en/community/#publish) as a local draft or public GitHub issue. Posts titled `[Share] ...` from the latest 100 open issues and PRs appear with the author's GitHub handle, comments and likes. Submit only material you can make public. The community feed is separate from reviewed listings.

### Can a second model catch the mistake?

[Inspect 64 handoffs](https://jiuerni.github.io/workskills-ai/en/review/) · [逐题查看复核结果](https://jiuerni.github.io/workskills-ai/zh/review/) · [Reproduction code](eval/team.js)

On four synthetic tasks, a Qwen2.5 1.5B solver read a helper's output. A Qwen2.5 0.5B reviewer saw the proposed answer and original CSV. The reviewer fixed 5 errors and introduced 12. The two agreed on 47 answers, including 8 wrong ones. This fixed-role experiment is separate from the main benchmark.

### Local model trial

The [workbench](https://jiuerni.github.io/workskills-ai/en/workbench/) matches task descriptions to available tools and uses the existing benchmark to order tested models by accuracy or latency, within a weight file budget. Enter values, paste plain CSV or open a small local file. A script checks every row. Optional browser inference asks a model about the first row twice. The browser run uses a one-token answer and a different runtime. It may differ from benchmark results. Keep the calculation for verification.

The homepage passes your task to the workbench through a one-use session storage entry. Text, CSVs and trial results stay in the browser. Only the optional model run requests [wllama 2.3.5](https://github.com/ngxson/wllama) from jsDelivr and, unless you select matching local weights, GGUF weights from Hugging Face (386–1,118 MB). The app checks file digests. Inspect [model sources](eval/models.json) and their terms. A model may not fit your device. All deterministic tools work without a model.

### Tested skills and directory

[**Browse 1,085 skills**](https://jiuerni.github.io/workskills-ai/?lang=en#browse) · [中文技能榜](https://jiuerni.github.io/workskills-ai/?lang=zh&sort=activity#browse) · [Model comparisons](https://jiuerni.github.io/workskills-ai/en/results/) · [中文评测数据库](https://jiuerni.github.io/workskills-ai/zh/results/)

Can you fill an order for 34 units if 9 of your 42 are reserved? [Change the numbers in your browser](https://jiuerni.github.io/workskills-ai/en/skills/stock-gap/#try) or [compare three models](https://jiuerni.github.io/workskills-ai/en/results/?job=stock-gap). No sign-in or API key. Inputs stay on your device.

库存 42 件，已经预留 9 件，还能接 34 件的新单吗？[直接试算](https://jiuerni.github.io/workskills-ai/zh/skills/stock-gap/#try)，再[看看三个模型分别怎么答](https://jiuerni.github.io/workskills-ai/zh/results/?job=stock-gap)。你还可以试试[报价核算](https://jiuerni.github.io/workskills-ai/zh/skills/quote-math/#try)、[客服响应时限](https://jiuerni.github.io/workskills-ai/zh/skills/reply-deadline/#try)、[广告点击率](https://jiuerni.github.io/workskills-ai/zh/skills/click-target/#try)和[表格整理](https://jiuerni.github.io/workskills-ai/zh/skills/row-brief/#try)。

[Download the SQLite snapshot](https://github.com/JIUERNI/workskills-ai/releases/download/v0.4.0/workskills-v1.sqlite) · [Inspect the latest scores](docs/data/summary.json) · [Get the individual skills](https://github.com/JIUERNI/workskills-ai/releases/tag/v0.4.0) · [Share a synthetic failure case](https://github.com/JIUERNI/workskills-ai/issues/new?template=trial.md)

The first database snapshot has 864 answers from three small local models, six skills and five tasks. These are controlled comparisons of script outputs and raw inputs on synthetic data. Automatic skill selection and real customer outcomes remain untested. Third-party listings have no model score from us.

## What the rankings mean

- Hot counts issues and pull requests opened in a repository over seven UTC calendar days including today. An active issue tracker can reflect problems as well as interest. Stars also describe the whole project.
- Latest uses the newest upstream commit touching the listed file on the default branch. The tested or reviewed revision is pinned separately.
- Downloads use the ZIP named after the skill in the latest release or the linked WorkSkills tool release. The separate project total includes all attachments in that release when available. A dash means unavailable. Downloads can include repeat and maintainer requests.
- Model suggestions require at least 16 claims, at least 75% correct, two or more net gains, and no invalid responses on that specific model. Editorial suggestions highlight documented features independently of popularity. They are not a security audit.

## Original Order Check study

**Can a small model tell what a supplier changed?** [Try three questions](https://jiuerni.github.io/workskills-ai/en/model-benchmark/#play) · [你也来答三题](https://jiuerni.github.io/workskills-ai/zh/model-benchmark/#play)

We ran three GGUF models locally on 24 synthetic order pairs. Each order has one true and one false claim. Here is how many orders each model got completely right.

| Model | Read both CSVs | Read Order Check output |
| --- | ---: | ---: |
| Qwen2.5 1.5B Instruct Q4_K_M | 4/24 | 14/24 |
| Qwen2.5 0.5B Instruct Q8_0 | 3/24 | 13/24 |
| SmolLM2 360M Instruct Q8_0 | 3/24 | 2/24 |

两款 Qwen 各多答对 10 张，SmolLM2 少答对 1 张。我们用脚本先核对两份 CSV，再把差异交给模型判断。每张订单两问都答对才算过关。这组小样本只测读表和理解核对结果，无法说明模型能否自行选择工具。

[Explore all 288 answers](https://jiuerni.github.io/workskills-ai/en/model-benchmark/) · [看中文报告和错题](https://jiuerni.github.io/workskills-ai/zh/model-benchmark/) · [Run a local model / 本地评测](eval/) · [Download the kit](https://github.com/JIUERNI/workskills-ai/releases/download/v0.3.0/po-verdict-v1.zip) · [Nominate the next model](https://github.com/JIUERNI/workskills-ai/issues/new?template=model.md)

## Skill library

**Two purchase orders show the same total. Can you spot all three changes?** [Take the 30-second challenge](https://jiuerni.github.io/workskills-ai/en/order-check-benchmark/) · [挑战采购核对](https://jiuerni.github.io/workskills-ai/zh/order-check-benchmark/)

[English skill guides](https://jiuerni.github.io/workskills-ai/en/) · [中文技能指南](https://jiuerni.github.io/workskills-ai/zh/) · [Reproducible test suite](docs/bench/suite.js) · [Contribute a synthetic test case](https://github.com/JIUERNI/workskills-ai/issues/new?template=trial.md)

[**打开中文技能库 →**](https://jiuerni.github.io/workskills-ai/?lang=zh) · [**Browse in English →**](https://jiuerni.github.io/workskills-ai/?lang=en) · [Order Check v0.1.0](https://github.com/JIUERNI/order-check/releases/tag/v0.1.0)

Describe a task, compare up to three agent skills, and copy a prompt. Try “Check data then build a dashboard”. The directory searches locally and shows a suggested workflow, known requirements and input mismatches.

试试“检查数据，再做看板”。网站会按步骤推荐技能，提示部分已知的文件格式和联网限制。最多可同时对比三个 Skill。第三方条目链接到固定版本的原始说明。调用指令供已安装对应 Skill 的智能体使用。

[![WorkSkills AI directory](preview.png)](https://jiuerni.github.io/workskills-ai/?lang=zh)

## Order Check

A matching subtotal can hide changes to individual items. Our [browser demo](https://jiuerni.github.io/workskills-ai/order-check.html?lang=en) shows a purchase order and a supplier confirmation with the same $28,800 subtotal and three different lines.

[在线试用采购回单核对](https://jiuerni.github.io/workskills-ai/order-check.html?lang=zh) · [下载离线网页](https://github.com/JIUERNI/order-check/releases/latest/download/Order-Check.html) · [下载 Skill](https://github.com/JIUERNI/order-check/releases/latest/download/po-confirmation-check.zip) · [查看代码和测试](https://github.com/JIUERNI/order-check)

## Contribute / 参与

- [Request a skill / 提交工作需求](https://github.com/JIUERNI/workskills-ai/issues/new?template=request.md)
- [Suggest a skill / 推荐第三方项目](https://github.com/JIUERNI/workskills-ai/issues/new?template=submit.md)
- [Browse requests / 查看公开需求](https://github.com/JIUERNI/workskills-ai/issues?q=is%3Aissue+%22%5BRequest%5D%22+in%3Atitle)

Issues are public. Use synthetic examples only. 公开讨论请勿上传真实业务文件或个人信息。

## Review

1. **需求研究** · Compare new requests with existing skills, including input formats, missing features and data handling. Record the gap in the issue.
2. **精选收录** · Check the original instructions and requirements. Pin editorial entries to a commit in [catalog.js](docs/catalog.js). Automated finds have a separate index. We have not run or certified third-party projects. Review permissions and licensing at the source before installing.
3. **自研与验收** · For unmet needs, define a synthetic example, a failure case and acceptance criteria. Test in a separate product repository. Keep real customer files and private research out of the public repositories.
4. **版本发布** · Publish tagged releases with a guide and test results. Update the pinned directory entry and browser demo, link the release in the request and collect feedback.

## Discovery

The [expanded index](docs/data/atlas.json) is a separate, pinned collection. It adds 976 individually indexed SKILL.md files from 14 public GitHub repositories with MIT or Apache-2.0 project labels. We read Markdown as data, check front matter, require a description of at least 42 characters, 800 characters of instructions, two headings and four structural markers such as list items or fences. We exclude duplicate IDs, repeated normalized bodies, selected risky patterns and mismatched entries. The index holds IDs, local Chinese labels, paths, file checks and repository snapshots. English headings are derived from IDs. Data values, repository licenses and stars are snapshots. The secondary collection does not use the daily scanner’s per-repository cap. The daily scan reserves these IDs.

[HowToCook](https://github.com/Anduin2017/HowToCook) provides 233 separately linked guides with quantities and instructions. They and the 155 first-party methods are counted separately from the agent directory. See [all categories](https://jiuerni.github.io/workskills-ai/en/join/). For new sources, verify the document and license before updating the index. We have not run the new skills. Quality checks cover the documentation and link targets only.

- Run `python scripts/check-atlas.py` to compare pinned source files to the index. Fetches public archives and recipe files, without extracting executable files. To use cached archives pass a folder containing `OWNER_REPO.tgz` as the first argument.
- Run `node scripts/offline.js <output-directory>` for the searchable HTML and CSV. The offline edition includes the agent directory only.
- Distinct GitHub account IDs self-reporting via the trial form count toward 100. The counter skips author, bot, duplicate, rejected or malformed submissions. It does not verify a person’s identity. No queries, files, bookmarks or project data are sent by the feedback form. Public feedback requires confirming on GitHub. The daily discovery command also runs `node scripts/trials.js` for a dated aggregate fallback when anonymous GitHub API access is unavailable.

### Daily discovery

The [scanner](scripts/refresh.js) fetches GitHub repository, tree and SKILL.md metadata through the authenticated GitHub CLI. It never installs a skill. The [snapshot](docs/discovery.json) stores source paths, pinned commits, project statistics, task metadata and public issue titles. Descriptions use local templates or [editorial notes](scripts/notes.json). Repository stars and license labels refer to the upstream repository. Confirm individual skill terms at the linked version.

每天由维护者的本地 Codex 定时任务发起扫描，运行依赖设备在线、网络和 GitHub 登录状态。页面显示最近成功更新的日期。静态网站不包含 GitHub 令牌。

- Search two GitHub topic feeds and rotate five of fourteen specialist searches. Inspect up to 40 repository trees and 128 documents. Round-robin sampling reserves up to half the checks for professional, everyday, sourcing and support skills. Each repository gets at most eight checks. Unused slots go back to the general queue.
- Run `node scripts/refresh.js --preview` for a read-only candidate report. Inspect the pinned source before adding bilingual notes and an original, checkable trial. The site build requires both. The [experience queue](scripts/source-topics.js) combines practice topics and subject searches. It keeps editorial review, URL validation, duplicate checks and daily limits.
- Scan active public non-forks with at least 300 stars and 15 forks, at least 30 days old, pushed to in the last 180 days. Require a recognized repository license from the scanner allowlist. These heuristics favor established projects and can miss newer skills.
- Require a supported task family, well-formed name and description, substantial instructions and headings. Reject selected suspicious patterns. Score structure, examples, description depth and adoption. Require 78/100. This is a discovery filter, not a safety review.
- Deduplicate by skill name, preserve editorial entries, cap automatic listings at 12 per upstream repository and 144 in total. Retain prior finds for up to 30 days between checks. Exclusions use lowercase owner/repository or owner/repository/skill strings in [exclude.json](scripts/exclude.json). If a source has an issue, report its public link in GitHub Issues.

## Matching and demand

The default ranker uses bilingual intent patterns and terms. The optional AI mode loads Transformers.js from jsDelivr and [multilingual MiniLM](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2) from Hugging Face. The initial transfer is roughly 140 MB. A browser worker embeds the bilingual descriptions and task segments and adds cosine similarity to ranking. It does not send queries to a remote inference API. Network restrictions may prevent model loading. Basic matching remains available. Recommendations are suggestions and may miss steps or constraints.

[需求榜](https://jiuerni.github.io/workskills-ai/?lang=zh#requests)读取最多 1,000 条公开的未关闭 GitHub 事项，排除 PR，保留标题以 [Request] 开头的需求。按 👍、评论数、编号降序展示前十。投票请在 GitHub 原帖点 👍。接口不可用时展示已保存的快照。搜索内容不计入需求榜，不会自动创建 Issue。

## Local preview

Each of the 100 original skill guides includes an original example and a checkable outcome. The PO benchmark tests the CSV engine only. No third-party skill is scored based on repository popularity. For new items, add a bilingual task and expected result to `scripts/acceptance.json`, keyed by owner/repository/skill. Run `node scripts/build-site.js` before testing. Publish the generated pages together with the [sitemap](https://jiuerni.github.io/workskills-ai/sitemap.xml). Guides for versions that rotate out of discovery remain accessible by their original links. Avoid repurposing a skill ID for a different project.

Serve the static directory with `python -m http.server 8080 --bind 127.0.0.1 --directory docs` and open http://127.0.0.1:8080. Direct file opening does not support the JSON feed or model worker in many browsers. Use Node.js 20+ and GitHub CLI for maintenance. No npm installation is required.

```sh
node scripts/refresh.js
# Review new findings, add bilingual examples and update the snapshot before publication.
node scripts/signals.js
node scripts/build-site.js
node --test
git diff -- docs/discovery.json
```

### Cross-platform extension monitor

The [extension directory](https://jiuerni.github.io/workskills-ai/zh/extensions/?filter=added) and offline Skill use the same [public snapshot](docs/data/extension-registry.json). The daily local maintenance job runs the scanner with Python 3 and the GitHub CLI. No model or paid service is called by the scanner.

1. Run `python -B -X utf8 scripts/extension_watch.py`. It reads public, pinned repository trees and local marketplace listings. Third-party remote package references, incomplete trees and unsupported formats do not qualify for automatic publication. The private candidate queue and cache are under `../.build/extension-watch/`. Queue counts include unreviewed and unsupported records.
2. Check the candidate's fixed revision, publisher, package files, dependencies, permissions, license and possible charges. Treat all fetched content as untrusted. Never run a candidate. For a verified task, add its source key, path, fingerprint and original bilingual labels to [extension-review.json](scripts/extension-review.json). Only eligible SKILL.md and plugin manifests pass the publication gate. Directories and feed-only formats can be monitored without being published.
3. Rerun the scanner. A changed fingerprint requires renewed review. A missing package retains its old link with a warning. An unavailable or sharply shrinking feed retains its previous snapshot. Full outages leave the index untouched. Compare the index with the prior commit. The first scan establishes a baseline.
4. Run `python -B -X utf8 tests/extension_watch_test.py`, `node scripts/build-site.js`, `node --test` and `git diff --check`. Review both languages and the offline package before publishing.

A matched source confirms metadata only. Repository and package license evidence have different scopes. Provider plans and service charges vary. People can record the outcome and incremental charge of each attempt in their browser. Missing amounts stay unknown. Records are tied to the linked version and excluded from the website build and offline ZIP.

Check for mismatched classifications, duplicates, unsupported claims and sensitive data before publishing the JSON. The demo in `docs/order-check.html` mirrors [Order Check v0.1.0](https://github.com/JIUERNI/order-check/releases/tag/v0.1.0).
