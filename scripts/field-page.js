'use strict';
module.exports=({page,T,L,lang})=>{
 const base='../../field/';
 const file=(name,label)=>`<a href="${base+name}" download>${T(label)} ↓</a>`;
 page(l=>l+'/field-test/',L('100 business scenarios across two local inference engines|100 个行业案例 · 跨平台对照评测'),
 L('Inspect 1,600 local judgments across 100 synthetic Chinese scenarios and compare paired responses with and without a checklist.|100 个中文模拟业务案例，每例只改一个条件。对照两种推理环境下的 1600 次判断，查改对、改错和漏判。'),
 `<div id="fieldLab">
 <a class="flBack" href="../results/">← ${T('All benchmarks|评测数据库')}</a>
 <section class="flHero"><div><small>WORKSKILLS AI　/　FIELD 100　·　V1</small>
 <h1>${T('One detail changes. Does the answer?|只改一个条件，AI 会改答案吗？')}</h1>
 <p>${T('100 fictional business cases in Chinese. Two questions per case with opposite answers. Each runs with and without a checklist.|100 个模拟业务案例，每例两题，正确答案相反。每题都测直接回答和加复核清单两种方式。')}</p></div>
 <div class="flStat"><strong>1,600</strong><span>${T('local judgments|次本地判断')}</span><small>${T('3 models · 2 engines|3 个模型 · 2 种推理环境')}</small></div></section>
 <div class="flHead"><h2>${T('Compare results|实测对照')}</h2><label>${T('Task|业务方向')} <select id="flTopic"><option value="">${T('All 10 areas|全部 10 个方向')}</option></select></label></div>
 <div id="flScores" aria-live="polite"></div>
 <p class="flNote">${T('Both right counts cases where both answers are correct. Independent random guesses average 25% on this metric. Always saying Yes gets 50% of questions and zero complete cases. Fixed and lost compare the same question before and after adding the prompt checklist.|两题全对才算通过一例。独立随机猜测平均能通过 25% 的案例。一直答“是”能答对一半题，却通不过任何一例。改对和改错按加清单前后的同一道题计算。')}</p>
 <details><summary>${T('Conditions, limits and raw data|测试条件、局限和原始记录')}</summary>
 <p>${T('The same Chinese user messages were run once per setup. llama.cpp b13566 on RTX 3050 used constrained decoding. ONNX Runtime 1.22.1 on CPU compared two next-token scores. Weights, templates, decoding and hardware differ. This does not isolate engine speed or quality. The checklist is a prompt, not an executed workflow.|各配置逐题运行一次，使用相同的中文用户问题。llama.cpp b13566 用 RTX 3050 和限定输出，ONNX Runtime 1.22.1 用 CPU 比较两个候选词的分数。量化、模板、解码和硬件都可能影响差异。清单是提示词，未执行外部工作流。')}</p>
 <p>${T('Cases are original simulations with rule-checked labels. Results are specific to this test and have no industry expert certification. WorkBuddy, Doubao and DeepSeek have not been measured here.|题目为原创模拟情境，答案通过代码规则检查，尚未经过行业专家复核。结果只代表这组题。WorkBuddy、豆包和 DeepSeek 暂无本站实测。')}</p>
 <div class="flLinks">${file('cases.json','Cases & key|题目与答案')}${file('llama.json','llama.cpp')}${file('ort.json','ONNX Runtime')}${file('summary.json','Summary|统计明细')}<a href="https://github.com/JIUERNI/workskills-ai/tree/main/eval/field">${T('Method & code|方法与源码')} ↗</a></div></details>
 <details id="flImport"><summary>${T('Test another model · download and grade locally|用自己的模型复测 · 下载题目与本地判分')}</summary>
 <p>${T('Send each prompt separately. In the response template replace each empty answer with Y, N or INVALID. Remove untested rows. Enter your model and runtime, then load the JSON here. Results stay in this tab.|逐题独立提问。答卷模板中填好模型、平台名，将每行第二项的空字符串改为 Y、N 或 INVALID，未测试的行请移除。导入后只在本页判分，刷新即清除。')}</p>
 <div class="flLinks">${file('questions.json','Blind prompts|无答案题本')}${file('response-template.json','Answer sheet|答卷模板')}<label class="button">${T('Load JSON|导入答卷')}<input id="flFile" type="file" accept=".json,application/json"></label><button id="flReset" hidden>${T('Clear import|清除导入')}</button></div>
 <p>${T('WorkBuddy trial packs include expected answers for the evaluator. Not validated by the platform. Do not give the key to the tested model.|WorkBuddy 试用包内含判分用标准答案，尚未在平台验证导入。请勿将答案发给被测模型。')}</p>
 <div class="flLinks">${file('workbuddy-direct.zip','Direct ZIP|直接回答版 ZIP')}${file('workbuddy-checklist.zip','Checklist ZIP|复核清单版 ZIP')}<a href="https://open.workbuddy.cn/docs/evaluation">${T('Official instructions|官方评测文档')} ↗</a></div>
 <p id="flStatus" role="status"></p></details>
 <div class="flHead"><h2>${T('Inspect cases|逐题复盘')} <span id="flCount"></span></h2>
 <select id="flRun" aria-label="${T('Inspect a configuration|查看配置')}"></select></div>
 <div class="flHead"><div id="flFilters"></div><input type="search" id="flQuery" aria-label="${T('Find a case|搜索案例')}" placeholder="${T('Case ID or Chinese keyword|输入编号或关键词')}"></div>
 <div id="flCases" aria-live="polite"></div><button id="flMore" hidden>${T('Show more|查看更多')}</button>
 <p id="flError" role="alert"></p></div>`,
 {'@type':'Dataset',name:'WorkSkills AI Field 100 v1',inLanguage:'zh-Hans',description:L('100 synthetic business cases with paired decisions|100 个成对判断的模拟业务案例')},
 '<link rel="stylesheet" href="/workskills-ai/field/lab.css"><script defer src="/workskills-ai/field/score.js"></script><script defer src="/workskills-ai/field/lab.js"></script>');
};
