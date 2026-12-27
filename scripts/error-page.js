'use strict';
module.exports=({page,L,T,index})=>{
 const batches=index.groups.filter(g=>g.suite==='web-arithmetic-v1');
 const batchRow=(task,label)=>{
  const cells=['doubao','deepseek'].map(model=>{
   const g=batches.find(x=>x.model===model&&x.job===task);
   const m=require('../docs/error-stats').measure(g.records);
   const params=new URLSearchParams({model,job:task,skill:g.skill});
   return `<td><a href="?${params.toString().replaceAll('&','&amp;')}#errReady" class="${m.after<m.before?'less':m.after>m.before?'more':''}">${m.before} → ${m.after}</a></td>`;
  });
  return `<tr><th scope="row">${T(label)}</th>${cells.join('')}</tr>`;
 };
 const names=new Set(index.groups.map(g=>g.model));
 const tasks=new Set(index.groups.map(g=>g.job));
 page(l=>l+'/model-errors/',L('AI error database by model, task and Skill|模型错误数据库 · 按任务查看 AI 的失误与修正'),
 L('Compare errors with and without a Skill. Inspect missed approvals, false approvals and individual mismatches on simulated tasks.|按助手和任务对比使用技能前后的错误，查看误放行、误拦截和具体字段差异，逐题复查标准答案。'),
 `<div id="review" class="errPage">
 <a class="errBack" href="../review-board/">← ${T('Review an answer|审查我的回答')}</a>　<a class="errBack" href="../warnings/">${T('Check risks before starting|按任务查看预警')} →</a>
 <h1>${T('Where did the AI go wrong?|模型错误数据库')}</h1>
 <p>${T('Compare the same question before and after adding a Skill.|同一道题，加上技能后，哪些改对了，哪些反而答错了？')}</p>
 <p class="errStamp">${T(names.size+' configurations · '+tasks.size+' tasks · '+index.total+' pairs|'+names.size+' 种助手与模型配置 · '+tasks.size+' 个场景 · '+index.total+' 组对照')} <span style="white-space:nowrap">· ${T('Through|截至')} ${index.through}</span></p>
 <section id="web-batch">
 <h2>${T('Web tests · Does showing the calculation help?|网页实测 · 给 AI 看核算数字，能少出错吗？')}</h2>
 <p>${T('Errors per 48 rows, direct → with calculated figures. Select a result to inspect the answers.|每项 48 笔，数字越小越好。直接问 → 附核算数字，点数字看错在哪。')}</p>
 <table><thead><tr><th scope="col">${T('Task|任务')}</th><th scope="col">${T('Doubao|豆包')}</th><th scope="col">DeepSeek</th></tr></thead>
 <tbody>${batchRow('quote-math','Quote totals|报价核对')}${batchRow('stock-gap','Stock|库存判断')}${batchRow('reply-deadline','First reply|首响时限')}</tbody></table>
 <details><summary>${T('How we ran the 8 chats|这 8 次对话怎么测的？')}</summary>
 <p>${T('Two batches of 72 simulated rows, each with 24 rows per task. Both assistants received the same inputs in fresh chats with and without intermediate figures. We reversed the order in batch two. The scripts withheld the verdict. Rows in one reply can fail together.|两批模拟数据，每批 72 笔，三项任务各 24 笔。每个助手用新对话分别做两版，第二批调换顺序。技能脚本只附金额、库存或耗时，隐藏结论。同一份回答可能成片出错。')}</p>
 <p>${T('The three calculators alone matched the reference on all 144 simulated rows. These simple rules also define the test data. Real files may have different units or missing columns.|三个核算脚本直接判断时，144 笔都与标准答案一致。模拟题按相同规则生成，未覆盖真实文件里的单位混用或缺列。')}</p>
 <p>2026-12-27 · ${T('Doubao Quick mode, DeepSeek without deep thinking or search. Results may change with the mode or batch size.|豆包快速模式，DeepSeek 关闭深度思考和搜索。换模式或改成单笔，结果可能不同。')} <a href="https://github.com/JIUERNI/workskills-ai/blob/main/eval/web-arithmetic.md">${T('Inputs and answers|题面和答卷')} ↗</a></p>
 </details></section>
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
 '<link rel="stylesheet" href="../../review.css?v=2"><link rel="stylesheet" href="../../errors.css?v=2"><script defer src="../../error-stats.js"></script><script defer src="../../errors.js?v=3"></script>');
};
