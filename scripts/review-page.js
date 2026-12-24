'use strict';
module.exports=({page,T,L,lang})=>{
 const options=(labels)=>labels.map(([key,text])=>'<option value="'+key+'">'+T(text)+'</option>').join('');
 const model=options([['deepseek','DeepSeek'],['doubao','Doubao|豆包'],['chatgpt','ChatGPT'],['claude','Claude'],['qwen','Qwen|通义千问'],['other','Other / unknown|其他或未知']]);
 const skill=options([['none','No added rules|未加技能'],['writing','Writing rules|文案润色'],['math','Calculation record|核算记录'],['list','Checklist|复核清单'],['other','Other|其他']]);
 const issue=options([['number','Number or unit|数字或单位'],['limit','Condition|限制条件'],['fact','Fact|事实'],['other','Other|其他'],['ok','No error|未发现错误']]);
 const grade=options([['','Select…|请选择'],['yes','Correct|正确'],['no','Wrong|有误']]);
 const verdict=options([['fixed','Fixed|改对'],['lost','Broke|改错'],['both','Both correct|都对'],['neither','Both wrong|都错']]);
 page(l=>l+'/review-board/',L('AI answer review and paired Skill tests|AI 独立评审团 · 核对回答与技能效果'),
 L('Compare a draft with its source, check changed numbers and conditions, and explore 400 paired decisions by Doubao and DeepSeek.|粘贴原始要求和 AI 答案，在浏览器中检查数字和条件变化。逐题对照豆包、DeepSeek 加技能前后的 400 组判断。'),
 `<div id="review">
 <div class="rvTitle"><div><h1>${T('Check an AI answer|AI 独立评审团')}</h1><p>${T('Check the details. Ask for a second opinion when it matters.|先查数字和条件，有疑问再请其他 AI 复核。')}</p><a class="bodylink" href="../warnings/">${T('Check risks first|先看出错预警')} →</a>　<a class="bodylink" href="../model-errors/">${T('Explore the AI error database|查看模型错误数据库')} →</a></div>
 <svg aria-hidden="true" viewBox="0 0 130 98" width="125" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><g transform="rotate(-11 54 49)"><rect x="15" y="10" width="62" height="76" rx="9" fill="#dcd4ff" stroke="#6452bc"/><path d="M29 29h31M29 42h21M29 55h10" stroke="#6452bc"/></g><path d="M94 67l21 19" stroke="#38305d" stroke-width="12"/><circle cx="76" cy="48" r="28" fill="#fff" stroke="#38305d" stroke-width="5"/><path d="M63 49l8 8 17-19" stroke="#00856a" stroke-width="6"/></svg></div>
 <nav class="rvNav" aria-label="${T('Review sections|评审栏目')}"><a href="#check">${T('Check an answer|查回答')}</a><a href="#cases">${T('400 pairs|实测 400 组')}</a><a href="#daily">${T('Local tests|每日评测')}</a><a href="#history">${T('My log|我的记录')}</a></nav>
 <noscript>${T('Enable JavaScript for local checks.|请开启 JavaScript 进行本地核对。')}</noscript>
 <section id="check">
 <form id="rvForm" autocomplete="off">
 <div class="rvLine"><h2>${T('What should the answer say?|把原文和答案放一起')}</h2><div class="rvRow"><button id="rvExample" type="button" disabled>${T('Try an example|填入示例')}</button><button type="reset">${T('Clear|清空')}</button></div></div>
 <div class="rvGrid">
 <label>${T('Original facts or requirements|原始事实或要求')}<textarea id="rvSource" maxlength="6000" required placeholder="${T('Include dates, prices and conditions.|写清时间、金额、限制条件。')}"></textarea></label>
 <label>${T('AI answer|AI 给出的答案')}<textarea id="rvAnswer" maxlength="6000" required placeholder="${T('Paste the first answer here.|把第一版回答粘贴到这里。')}"></textarea></label></div>
 <label>${T('Phrases to keep · optional|必须保留的词句（选填）')}<input id="rvRequired" maxlength="450" placeholder="${T('Separate phrases with commas|多个词句用逗号分开')}"></label>
 <details id="rvMore"><summary>${T('Compare a second answer|再对比一版加了技能的回答')}</summary>
 <label>${T('Revised answer to the same request|同一要求下的第二版答案')}<textarea id="rvAfter" maxlength="6000"></textarea></label></details>
 <div class="rvLine"><p>${T('Local rules only. No uploads or model calls. Omit private data.|仅在浏览器内按规则核对，不上传、不调用云端模型。请先去除隐私信息。')}</p><button id="rvStart" class="rvPrimary" disabled data-ready="${T('Check now|开始核对')} →">${T('Loading…|正在加载…')}</button></div>
 </form>
 <div id="rvReport" hidden>
 <h2 id="rvRisk" tabindex="-1"></h2><p>${T('Signals only. Check meaning, arithmetic and exceptions yourself.|提示只看字面差异。金额算得对不对、原意有没有变，还要结合原文判断。')}</p>
 <div id="rvFindings"></div>
 <details><summary>${T('Get independent opinions|请其他 AI 独立复核')}</summary>
 <p>${T('Preview the brief, remove private details, then copy it into separate new chats. Keep the first opinion hidden from the second. Check their evidence before deciding.|先预览并脱敏，再把同一份材料发到不同 AI 的新对话。不要让评委看到彼此的意见。根据证据判断。')}</p>
 <textarea readonly id="rvBrief" aria-label="${T('Review brief|复核材料')}"></textarea><button id="rvCopy">${T('Copy brief|复制复核材料')}</button><span id="rvCopied" role="status"></span></details>
 <details><summary>${T('Record your verdict|记下我的判断')}</summary>
 <p>${T('Keep the same model and task for both answers. Save only categories, verdict and time in this browser.|两版请使用同一模型和任务。只在本浏览器保存分类、判断和时间，不存原文。')}</p>
 <form id="rvSave"><div class="rvGrid">
 <label>${T('Assistant|回答来自')}<select id="rvModel"><option value="">${T('Select…|请选择')}</option>${model}</select></label>
 <label>${T('Skill used|使用的技能类型')}<select id="rvSkill"><option value="">${T('Select…|请选择')}</option>${skill}</select></label>
 <label>${T('First answer|第一版')}<select id="rvFirst" required>${grade}</select></label>
 <label id="rvSecondLabel">${T('Second answer|第二版')}<select id="rvSecond">${grade}</select></label>
 <label>${T('Main issue across answers|两版中的主要问题')}<select id="rvIssue"><option value="">${T('Select…|请选择')}</option>${issue}</select></label></div>
 <button class="rvPrimary">${T('Save locally|保存到本机')}</button><p id="rvSaved" role="status"></p></form></details>
 </div></section>
 <section id="cases" hidden><h2>${T('Did the Skill help?|加上核算记录，结果变好了吗？')}</h2>
 <p>${T('100 simulated orders × two rounds × two platforms. Select a topic or round to recalculate.|100 笔模拟采购单 × 两轮 × 两个平台。按场景和轮次重新计算。')}</p>
 <div class="rvGrid"><label>${T('Task|工作场景')}<select id="rvGroup"><option value="">${T('All tasks|全部场景')}</option></select></label>
 <label>${T('Round|轮次')}<select id="rvRound"><option value="">${T('Both rounds|两轮合计')}</option><option value="1">${T('First|第一轮')}</option><option value="2">${T('Second|第二轮')}</option></select></label></div>
 <div id="rvScores" class="rvGrid"></div><p id="rvContrast" role="status"></p>
 <div class="rvGrid"><label>${T('Inspect answers by|查看助手')}<select id="rvPlatform">${options([['doubao','Doubao|豆包'],['deepseek','DeepSeek']])}</select></label>
 <label>${T('Outcome|结果')}<select id="rvStatus"><option value="lost">${T('Broke|改错')}</option>${verdict.replace(/<option value="lost">.*?<\/option>/,'')}<option value="">${T('All|全部')}</option></select></label></div>
 <div id="rvRows"></div><button id="rvNext">${T('Show more|再看一组')}</button>
 <p class="rvNote">${T('Recorded on Dec 23, 2026. All 100 prompts were sent together per condition. Repeated questions are correlated. Built-in tools and model versions could vary. No causal claim. Original task evidence is in Chinese.|记录于 2026 年 12 月 23 日。每种问法一次发 100 题，复测使用同一批题。平台内置工具、版本可能不同，不能把变化都归因于技能。')}</p><a href="../field-test/#decision100">${T('Original benchmark|原始评测')} ↗</a>　<a href="../review/">${T('64 second-opinion tests|再看 64 道模型复核题')} ↗</a></section>
 <section id="daily" hidden><h2>${T('Which Skill helped on this task?|这个任务，哪种技能帮上了忙？')}</h2>
 <p id="rvThrough" role="status"></p>
 <p>${T('Local models on simulated tables. Each result is paired with a direct answer to the same question. These tests are separate from the two web platforms and your personal log.|使用本地模型和模拟表格，逐题与同一模型直接回答的结果配对。单独统计，不混入网页版实测或个人记录。')}</p>
 <label>${T('Choose a task|选择工作场景')}<select id="rvJob" disabled></select></label>
 <div id="rvLocal"></div><a href="../results/">${T('Full benchmark data|查看完整评测数据')} →</a></section>
 <section id="history" hidden><h2>${T('My review log|我的评审记录')}</h2>
 <p>${T('Only verdicts you saved on this device. These never enter public statistics. Unpaired answers are excluded from comparisons.|只看你在本机主动保存的判断，不计入公开榜单。单条记录不参与前后对比。')}</p>
 <div id="rvLog"></div><div class="rvRow"><button id="rvExport">${T('Download CSV|导出 CSV')}</button><button id="rvClear">${T('Clear history|清空记录')}</button></div><p id="rvNotice" role="status"></p></section></div>`,
 {'@type':'WebApplication',applicationCategory:'ProductivityApplication',operatingSystem:'Web'},
 '<link rel="stylesheet" href="../../review.css?v=2"><script defer src="../../audit/decisions.js"></script><script defer src="../../review-core.js"></script><script defer src="../../review.js?v=2"></script>');
};
