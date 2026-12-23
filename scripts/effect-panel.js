'use strict';
const db=require('../eval/database'),effects=require('../eval/effects'),atlas=require('../docs/atlas');
const base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
const directory=[...base,...atlas.manuals(require('../docs/studio/methods')),...atlas.expand(require('../docs/data/atlas.json'),base)];
const wanted=new Set(require('../docs/workflows').flatMap(f=>f.skills));
const skills=directory.filter(x=>wanted.has(x.id)).map(({id,title})=>({id,title}));
const rows=effects.summarize(effects.trials(db.records()));
const data=JSON.stringify({version:1,rows,skills}).replaceAll('<','\\u003c');
module.exports=t=>`<section id="fx" aria-labelledby="fxHeading">
 <div class="fxHead"><span>${t('COMPARE BY TASK|按任务找组合')}</span><button type="button" id="fxDownload">${t('Export results ↓|下载数据 ↓')}</button></div>
 <h1 id="fxHeading">${t('Which setup works for you?|这件事，用哪个组合？')}</h1>
 <form id="fxForm"><input id="fxQuery" type="search" maxlength="120" aria-label="${t('Your task|你的任务')}" placeholder="${t('Try checking stock or preparing a sales report|比如，查库存够不够，或做销售日报')}"><button>${t('Compare|看推荐')}</button></form>
 <div id="fxShort"></div>
 <div class="fxOptions">
 <label>${t('Task|任务')}<select id="fxJob"></select></label>
 <label>${t('Assistant|助手')}<select id="fxAgent"></select></label>
 <label>${t('Priority|更看重')}<select id="fxPriority"><option value="quality">${t('Accuracy|答对更多')}</option><option value="free">${t('No API fees|免 API 费')}</option><option value="speed">${t('Speed|更快')}</option></select></label>
 </div>
 <div id="fxAnswer" aria-live="polite"></div>
 <div id="fxTest"></div>
 <details><summary>${t('How to read these numbers|这些数字怎么算？')}</summary>
 <p>${t('Success counts correct decisions on the same synthetic questions. A malformed answer earns no credit. Local timing is median model request time, excluding setup and preprocessing. Local inference uses your hardware and electricity but no paid API.|成功率按相同模拟题的答对比例计算，格式错误也算错。本地耗时取模型请求中位数，不含启动和预处理。本地运行需要硬件和电力，免 API 费。')}</p>
 <p>${t('Web results rescore saved replies from Doubao Fast and DeepSeek standard with search and deep thinking off. The assisted prompt includes calculations. The 100 approvals were repeated twice. Versions and built-in tools can vary. No timing or billing was recorded. These tests do not run external workflow templates.|网页组重新核对豆包快速模式、DeepSeek 普通模式（关闭搜索和深度思考）的留存回答。辅助组在提问时附上核算记录。审批组将同一批 100 题重复两轮。网页版本和内置工具可能变化，未留存耗时或账单。未实际运行第三方工作流模板。')}</p>
 <a href="../field-test/#audit">${t('See web test cases ↗|查看网页实测原答 ↗')}</a> · <a href="#scoresDB">${t('See model answers ↓|查看本地模型逐题回答 ↓')}</a>
 </details></section>
 <script type="application/json" id="fxData">${data}</script>`;
module.exports.includes='<link rel="stylesheet" href="/workskills-ai/effect.css?v=1">'+['match','atlas','workflows','pairing','work-profile','runs','effect-match','effect-ui'].map(f=>'<script defer src="/workskills-ai/'+f+'.js?v=fx1"></script>').join('');
