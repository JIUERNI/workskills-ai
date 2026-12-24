'use strict';
module.exports=({page,L,T,index})=>{
 const names=new Set(index.groups.map(g=>g.model));
 const tasks=new Set(index.groups.map(g=>g.job));
 page(l=>l+'/model-errors/',L('AI error database by model, task and Skill|模型错误数据库 · 按任务查看 AI 的失误与修正'),
 L('Compare errors with and without a Skill. Inspect missed approvals, false approvals and individual mismatches on simulated tasks.|按助手和任务对比使用技能前后的错误，查看误放行、误拦截和具体字段差异，逐题复查标准答案。'),
 `<div id="review" class="errPage">
 <a class="errBack" href="../review-board/">← ${T('Review an answer|审查我的回答')}</a>　<a class="errBack" href="../warnings/">${T('Check risks before starting|按任务查看预警')} →</a>
 <h1>${T('Where did the AI go wrong?|模型错误数据库')}</h1>
 <p>${T('Compare the same question before and after adding a Skill.|同一道题，加上技能后，哪些改对了，哪些反而答错了？')}</p>
 <p class="errStamp">${T(names.size+' configurations · '+tasks.size+' tasks · '+index.total+' pairs|'+names.size+' 种助手与模型配置 · '+tasks.size+' 个场景 · '+index.total+' 组对照')} <span style="white-space:nowrap">· ${T('Through|截至')} ${index.through}</span></p>
 <noscript>${T('Enable JavaScript for interactive filters.|请开启 JavaScript 使用筛选。')}</noscript>
 <p role="status" id="errLoading">${T('Loading paired answers…|正在读取逐题记录…')}</p>
 <div id="errReady" hidden>
 <div class="errControls">
 <label>${T('Assistant or model|助手或模型')}<select id="errModel"></select></label>
 <label>${T('Task|工作场景')}<select id="errJob"></select></label>
 <label>${T('Added Skill|加入的技能')}<select id="errSkill"></select></label>
 </div>
 <section id="errSummary" aria-live="polite">
 <div class="rvLine"><h2 id="errHeadline"></h2><span id="errSize"></span></div>
 <div id="errBars"></div>
 <div id="errBridge"></div>
 <p id="errRepeat"></p>
 <div id="errAlt"></div>
 </section>
 <section id="errTypes">
 <h2>${T('What changed?|哪类错误变了？')}</h2>
 <p id="errExplain"></p>
 <div id="errKinds"></div>
 </section>
 <section id="errList">
 <div class="rvLine"><h2>${T('Inspect the answers|逐题复查')}</h2><button id="errExport">${T('Export filtered CSV|导出筛选结果')} ↓</button></div>
 <div class="rvGrid">
 <label>${T('Outcome|前后变化')}<select id="errOutcome"></select></label>
 <label>${T('Error in either answer|错误类型（任一版）')}<select id="errKind"></select></label>
 </div>
 <p id="errCount" role="status"></p><div id="errRows"></div><button id="errMore">${T('Show more|再看 8 组')}</button>
 </section>
 <details class="errNotes"><summary>${T('Methods and data sources|统计口径和数据来源')}</summary>
 <p>${T('Each pair matches the same model, task, question and round. One direct answer can serve several Skill comparisons. These counts are not independent trials or user ratings.|每组匹配同一模型、同一场景、同一题和同一轮次。一份直接回答可能用于多种技能对照。对照组数不代表独立样本数或真人评价。')}</p>
 <p>${T('Benchmarks use simulated inputs. Versions and built-in tools may vary. Changes do not prove causation or predict performance in production. Original evidence is shown in its source language.|全部使用模拟材料。平台版本、内置工具可能变化。观察到的差异不能证明由技能引起，也不能直接预测实际工作表现。原始证据保留题面语言。')}</p>
 <div class="rvRow"><a href="../field-test/#decision100">${T('100 approvals|百题审批')}</a><a href="../field-test/#audit">${T('File checks|文件核对')}</a><a href="../results/">${T('Local tests|本地评测')}</a><a href="../../data/model-errors.json" download>${T('All pairs|全部对照')} JSON ↓</a></div>
 </details>
 </div></div>`,
 {'@type':'WebApplication',applicationCategory:'ProductivityApplication',operatingSystem:'Web'},
 '<link rel="stylesheet" href="../../review.css?v=2"><link rel="stylesheet" href="../../errors.css"><script defer src="../../error-stats.js"></script><script defer src="../../errors.js?v=2"></script>');
};
