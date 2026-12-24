'use strict';
module.exports=({page,T,L,lang})=>{
 const base='../../field/';
 const file=(name,label)=>`<a href="${base+name}" download>${T(label)} ↓</a>`;
 page(l=>l+'/field-test/',L('100 business scenarios across two local inference engines|100 个行业案例 · 跨平台对照评测'),
 L('Inspect 1,600 local judgments across 100 synthetic Chinese scenarios and compare paired responses with and without a checklist.|100 个中文模拟业务案例，每例只改一个条件。对照两种推理环境下的 1600 次判断，查改对、改错和漏判。'),
 `<div id="fieldLab">
 <a class="flBack" href="../results/">← ${T('All benchmarks|评测数据库')}</a>　<a class="flBack" href="../review-board/#cases">${T('Explore 400 paired decisions|看 400 组回答，哪些改对或改错了？')} →</a>
 <a class="flBack" href="../model-errors/">${T('AI error database|模型错误数据库')} →</a>
 <section class="flHero"><div><small>WORKSKILLS AI　/　FIELD 100　·　V1</small>
 <h1>${T('One detail changes. Does the answer?|只改一个条件，AI 会改答案吗？')}</h1>
 <p>${T('100 fictional business cases in Chinese. Two questions per case with opposite answers. Each runs with and without a checklist.|100 个模拟业务案例，每例两题，正确答案相反。每题都测直接回答和加复核清单两种方式。')}</p></div>
 <div class="flStat"><strong>1,600</strong><span>${T('local judgments|次本地判断')}</span><small>${T('3 models · 2 engines|3 个模型 · 2 种推理环境')}</small></div></section>
 <p>${T('Test responses are AI-generated and may be wrong. These independent tests use simulated data.|实测答卷由 AI 生成，可能出错。本站使用模拟数据独立测试。')}</p>
 <section class="flStart" id="start" aria-labelledby="startTitle">
 <div class="flStartHead"><h2 id="startTitle">${T('Try one case with your AI|第一次用？先测一组题')}</h2>
 <div class="flPaths"><a href="#decision100">${T('100 decisions|百笔采购复测')}</a><a href="#audit">${T('Check files|文件核算')}</a><a href="#paired">${T('Skill comparison|Skill 前后对比')}</a><a href="#skill-test">${T('First trial|首轮实测')}</a><a href="#doubao">${T('Doubao & DeepSeek|豆包和 DeepSeek')}</a><a href="#scores">${T('Results|看成绩')}</a><a href="#flImport">${T('Batch grading|批量判分')}</a><a href="#workbuddy">${T('WorkBuddy guide|WorkBuddy 教程')}</a></div></div>
 <ol class="flSteps">
 <li><b>${T('Copy the prompt|复制题目')}</b><span>${T('No download or account needed here.|不用下载文件，也不用注册。')}</span></li>
 <li><b>${T('Ask your AI|发给常用的 AI')}</b><span>${T('Start a new chat for each question.|每题都在同一个 AI 里新开对话。')}</span></li>
 <li><b>${T('Record its answer|回来选 AI 的回答')}</b><span>${T('Complete both to see the answer key.|两题都选完，就能看分数和原因。')}</span></li>
 </ol>
 <div id="flPractice" hidden>
 <div class="flPick">
 <label>${T('Case|选案例')} <select id="flExample"></select></label>
 <label>${T('Prompt|提问方式')} <select id="flMode"><option value="direct">${T('Direct|直接问')}</option><option value="checklist">${T('With checklist|加复核清单')}</option></select></label>
 </div>
 <small class="flNotice">${T('Highlight shows what changed. Switching cases clears this attempt.|标色的是两题的不同之处。切换问法可对比分数，换案例会清空本组记录。')}</small>
 <div id="flPair"></div><div id="flVerdict" role="status"></div>
 <div class="flTryEnd"><small>${T('The test uses Chinese prompts. Select Other if the reply contains anything beyond Yes or No. No answers are uploaded.|只接受单独的 Yes 或 No。多了说明或没按要求回答，就选「其他」。选择只留在本页。')}</small>
 <button id="flAgain" type="button">${T('Reset|重测')}</button><button id="flNext" type="button">${T('Next case|下一组')} →</button></div>
 </div>
 <p id="flLoading" role="status">${T('Loading the questions…|正在加载题目…')}</p>
 <noscript>${T('Enable JavaScript to try an example. The download section below works without it.|开启 JavaScript 即可试答，也可直接下载下方题本。')}</noscript>
 </section>
 ${require('./audit-page')(T)}
 ${require('./decision-page')(T)}
 ${require('./field-tasks')(T,file)}
 ${require('./field-pilot')(T,file)}
 <details id="flImport"><summary>${T('Batch grading · test your model or try a sample file|批量判分 · 测自己的模型，或先导入示例答卷')}</summary>
 <div class="flGuide">
 <p>${T('Just exploring? Download the example below, then select that same file under “Load answers”. A new result card will appear under Results.|想先看判分效果？下载「示例答卷」，点「导入答卷」选中刚才的文件，成绩区就会多出一张卡。')}</p>
 <div class="flLinks">${file('sample-response.json','Sample answers (4 items)|示例答卷（4 条）')}<label class="button">${T('Load answers|导入答卷')}<input id="flFile" type="file" accept=".json,application/json"></label><button id="flReset" hidden>${T('Clear import|清除导入')}</button></div>
 <p id="flStatus" role="status"></p><a id="flSeeScore" hidden href="#scores">${T('View imported score|查看导入成绩')} →</a>
 <h3>${T('Make your own answer sheet|怎么做自己的答卷？')}</h3>
 <div class="flLinks">${file('questions.json','Blind prompts|无答案题本')}${file('response-template.json','Blank answer sheet|空白答卷模板')}</div>
 <ol><li>${T('Download both JSON files. Send only the prompt from each row of the blind set in a fresh chat, keeping its id. There are 400 prompts across both modes.|下载上面两份 JSON。题本共 400 条，每条保留 id，只把 prompt 内容发给 AI。每题开新对话。')}</li>
 <li>${T('In the template, set runtime to the platform and model to the model version. Match by id. Enter Y for Yes, N for No, or INVALID for any other output. Delete rows you skipped.|在模板里把 runtime 改为平台名，model 改为模型和版本。按 id 找到对应行，第二项填 Y、N 或 INVALID，分别表示 Yes、No 或其他回答。删掉没测的行。')}</li>
 <li>${T('Keep the version and digest. Save as JSON, then load it above. Missing answers are excluded. Compare identical question IDs and coverage. Refresh clears the import.|保留 version 和 digest，保存为 JSON，再从上方导入。未测题不计分，比较时请用相同题号和覆盖范围。刷新会清除导入结果。')}</li></ol>
 <p>${T('Example row if the reply is No. The last two fields are latency in ms and input tokens. Leave both null if unknown.|假设收到 No，这一行可以这样填。最后两项是耗时毫秒数和输入词元数，不知道就保留 null。')}</p>
 <code>["62f10039813d-d", "N", null, null]</code>
 <p>${T('Grading stays in your browser. Load an answer sheet, not the questions, an answer key or a platform report.|在浏览器内判分。请导入答卷，题本、标准答案和平台报告都不能直接导入。')}</p>
 </div></details>
 <details id="workbuddy"><summary>${T('WorkBuddy · how to use the two ZIP files|WorkBuddy 开发者 · 两个评测包怎么用？')}</summary>
 <div class="flGuide">
 <p>${T('For a normal WorkBuddy chat, try the example above. These files are for developers who have uploaded a skill or expert.|只想试试 WorkBuddy 对话？用上面的两道题就行。以下步骤适合已经在开放平台上传技能或专家的开发者。')}</p>
 <div class="flLinks">${file('workbuddy-direct.zip','Direct ZIP|直接回答版 ZIP')}${file('workbuddy-checklist.zip','Checklist ZIP|复核清单版 ZIP')}<a href="https://open.workbuddy.cn/docs/evaluation" target="_blank" rel="noopener">${T('Official instructions|官方评测文档')} ↗</a></div>
 <ol><li>${T('Download both ZIPs. Each contains the same 200 questions. Only the second adds a review instruction. Keep the expected answers out of the chat.|下载两个 ZIP。每包都是同一组 200 题，第二包多一句复核提示。包内含标准答案，不要直接发给 AI。')}</li>
 <li>${T('In the open platform go to 批量评测 → 评测集管理 → 新建评测集. Upload the ZIPs separately and wait until each is usable.|在开放平台依次点「批量评测 → 评测集管理 → 新建评测集」。两个 ZIP 分别上传，等状态变成「可使用」。')}</li>
 <li>${T('Go to 评测管理 → 新建评测任务. Select the same asset and settings for both runs. Choose one dataset per run. Check your quota before starting.|进入「评测管理 → 新建评测任务」。选择同一个技能或专家，其他设置保持一致。每次选一个评测集，核对额度后分别启动。')}</li>
 <li>${T('Open 查看结果. Review failures and compare the two versions by case ID before the final -d or -c. For our grader, map the raw answers to the template with the full IDs.|点「查看结果」，重点看哪些题改对、哪些改错。题号最后的 -d 和 -c 分别代表直接问和加清单，前半段相同就是同一道题。要在本站判分，用完整题号把原始回答填入答卷模板。')}</li></ol>
 <p>${T('The import format has not been verified on WorkBuddy. If validation fails, check the latest official template. Platform scores may use different criteria.|这两个包还没有在 WorkBuddy 上实测导入。若校验失败，请对照平台最新模板。平台综合分与本站判分口径不同。')}</p></div></details>
 <div class="flHead" id="scores"><h2>${T('Compare results|实测对照')}</h2><label>${T('Task|业务方向')} <select id="flTopic"><option value="">${T('All 10 areas|全部 10 个方向')}</option></select></label></div>
 <p class="flNote">${T('Direct uses the question and answer format. Checklist adds a reminder to check units, dates and boundaries.|直接问只给题目和答题要求。加清单会多一句提示，提醒 AI 核对单位、时间和边界。')}</p>
 <div id="flScores" aria-live="polite"></div>
 <p class="flNote">${T('Both right counts cases where both answers are correct. Independent random guesses average 25% on this metric. Always saying Yes gets 50% of questions and zero complete cases. Fixed and lost compare the same question before and after adding the prompt checklist.|两题全对才算通过一例。独立随机猜测平均能通过 25% 的案例。一直答“是”能答对一半题，却通不过任何一例。改对和改错按加清单前后的同一道题计算。')}</p>
 <details><summary>${T('Conditions, limits and raw data|测试条件、局限和原始记录')}</summary>
 <p>${T('The same Chinese user messages were run once per setup. llama.cpp b13566 on RTX 3050 used constrained decoding. ONNX Runtime 1.22.1 on CPU compared two next-token scores. Weights, templates, decoding and hardware differ. This does not isolate engine speed or quality. The checklist is a prompt, not an executed workflow.|各配置逐题运行一次，使用相同的中文用户问题。llama.cpp b13566 用 RTX 3050 和限定输出，ONNX Runtime 1.22.1 用 CPU 比较两个候选词的分数。量化、模板、解码和硬件都可能影响差异。清单是提示词，未执行外部工作流。')}</p>
 <p>${T('Cases are original simulations with rule-checked labels. Results are specific to this test and have no industry expert certification. WorkBuddy is still untested.|题目为原创模拟情境，答案通过代码规则检查，尚未经过行业专家复核。结果只代表这组题。WorkBuddy 暂无本站实测。')}</p>
 <div class="flLinks">${file('cases.json','Cases & key|题目与答案')}${file('llama.json','llama.cpp')}${file('ort.json','ONNX Runtime')}${file('summary.json','Summary|统计明细')}<a href="https://github.com/JIUERNI/workskills-ai/tree/main/eval/field">${T('Method & code|方法与源码')} ↗</a></div></details>
 <div class="flHead"><h2>${T('Inspect cases|逐题复盘')} <span id="flCount"></span></h2>
 <select id="flRun" aria-label="${T('Inspect a configuration|查看配置')}"></select></div>
 <div class="flHead"><div id="flFilters"></div><input type="search" id="flQuery" aria-label="${T('Find a case|搜索案例')}" placeholder="${T('Case ID or Chinese keyword|输入编号或关键词')}"></div>
 <div id="flCases" aria-live="polite"></div><button id="flMore" hidden>${T('Show more|查看更多')}</button>
 <p id="flError" role="alert"></p></div>`,
 {'@type':'Dataset',name:'WorkSkills AI Field 100 v1',inLanguage:'zh-Hans',description:L('100 synthetic business cases with paired decisions|100 个成对判断的模拟业务案例')},
 '<link rel="stylesheet" href="/workskills-ai/field/lab.css?v=5"><script defer src="/workskills-ai/field/score.js"></script><script defer src="/workskills-ai/field/lab.js?v=7"></script><script defer src="/workskills-ai/field/task-score.js"></script><script defer src="/workskills-ai/field/task-lab.js"></script><link rel="stylesheet" href="/workskills-ai/audit/app.css"><script defer src="/workskills-ai/audit/tools.js"></script><script defer src="/workskills-ai/audit/core.js"></script><script defer src="/workskills-ai/audit/read.js"></script><script defer src="/workskills-ai/audit/prompts.js"></script><script defer src="/workskills-ai/audit/app.js"></script><script defer src="/workskills-ai/audit/decisions.js"></script><script defer src="/workskills-ai/audit/replay.js"></script>');
};
