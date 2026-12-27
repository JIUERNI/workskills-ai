'use strict';
module.exports=({page,T,L})=>{
 page(l=>l+'/warnings/',L('AI error warnings before you start|AI 出错预警 · 按任务和常用助手选技能'),
 L('Describe your task and choose an assistant. See where recorded answers failed, which checks matter and whether a Skill helped on two samples.|输入工作任务，选择常用助手。查看实测中容易出错的地方、核对步骤，以及在两批模拟题中均有改善的技能。'),
 `<div id="review" class="warnPage">
 <a class="bodylink" href="../model-errors/">${T('Browse the error database|查看模型错误数据库')} →</a>
 <h1>${T('What should I double-check?|先看看 AI 容易错在哪')}</h1>
 <p>${T('Use a short task description without confidential details. Matching runs in your browser.|简单说说你想做的事，不用贴合同或订单。匹配在浏览器内完成。')}</p>
 <form id="waForm" autocomplete="off">
 <label for="waText">${T('My task|我要做什么')}</label>
 <div class="waSearch"><input type="search" id="waText" maxlength="400" placeholder="${T('For example, check whether stock covers an order|比如，看看扣掉预留后库存够不够')}"><button class="rvPrimary" id="waStart" type="submit" disabled>${T('Check risks|查看预警')} →</button></div>
 <div id="waSamples"><button type="button" data-sample="approval">${T('Purchase approvals|采购审批')}</button><button type="button" data-sample="stock-gap">${T('Stock coverage|库存缺口')}</button><button type="button" data-sample="reply-deadline">${T('First reply|客服首响')}</button></div>
 <div class="rvGrid"><label>${T('My assistant|常用 AI')}<select id="waModel" disabled>${Object.entries(require('../docs/pairing').agents).map(([id,[label]])=>'<option value="'+id+'">'+T(label)+'</option>').join('')}</select></label>
 <label>${T('Task category|工作场景')}<select id="waTask" disabled></select></label></div>
 <p id="waNote" role="status">${T('Loading…|正在准备…')}</p>
 </form>
 <noscript>${T('Enable JavaScript to match tasks.|请开启 JavaScript 进行匹配。')}</noscript>
 <section id="waReport" aria-live="polite" hidden></section>
 <details class="waMethod"><summary>${T('How are Skills recommended?|什么情况下会推荐技能？')}</summary>
 <p>${T('We require the same local model, task and calculator in the daily set and a separate set of 32 new sheets. In each set we require at least 24 pairs, at least 10 yes and 10 no cases, at least 75% correct with the Skill, at least two more fixes than regressions, at most 15% regressions across all pairs, and no invalid answers.|只比较同一本地模型、任务和核算脚本，在日常题库和另一批 32 张新表上分别核对。两批都要满足以下条件。每批至少 24 组，是与否各不少于 10 题。加技能后正确率至少 75%，改对比改错至少多 2 题，改错占全部题目不超过 15%，且无无效回答。')}</p>
 <p>${T('These are editorial thresholds on simulated data. A calculator supplies intermediate results. This tests reading those results, not autonomous tool use. Built-in tools and web versions can vary. Small pilots only identify items worth checking.|这是本站为模拟题设置的筛选门槛。核算脚本先给出中间结果，测的是模型能否读对结果。未测试自动调用工具的能力。网页版模型和内置工具可能变化，小样本只提供核对线索。')}</p>
 <p>${T('Saved assistant preferences come from the work homepage on this device. Changing this page does not alter your preferences.|优先读取这台设备上办公首页的常用 AI。此页切换不会修改首页设置。')}</p>
 </details></div>`,
 {'@type':'WebApplication',applicationCategory:'ProductivityApplication',operatingSystem:'Web'},
 '<link rel="stylesheet" href="../../review.css?v=2"><link rel="stylesheet" href="../../warnings.css"><script defer src="../../warning-engine.js?v=2"></script><script defer src="../../warnings.js?v=2"></script>');
};
