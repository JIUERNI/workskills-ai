'use strict';
const runs=require('../docs/runs');
const atlas=require('../docs/atlas');
const sources=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
const catalog=[...sources,...atlas.manuals(require('../docs/studio/methods')),...atlas.expand(require('../docs/data/atlas.json'),sources)].map(x=>[x.id,x.title]);
const script=name=>'<script defer src="/workskills-ai/'+name+'.js?v=16"></script>';
const assets=['match','atlas','workflows','pairing','work-profile','runs'].map(script).join('');
const common=assets+'<link rel="stylesheet" href="/workskills-ai/runs.css?v=14">'+script('run-ui');
function pages({page,T,L,lang,site,esc}){
 const title='Box or single units? Compare supplier quotes|整箱买还是按件买？采购比价计算器';
 const input=(id,label,min,max,step=1)=>'<label>'+T(label)+'<input id="'+id+'" type="number" required inputmode="decimal" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
 const offer=id=>`<fieldset><legend>${T('Supplier |供应商 ')+id}</legend>
 ${input(id+'pack','Items per pack · 1 if sold singly|每箱件数（单件填 1）',1,1000000)}
 ${input(id+'price','Price per pack|每箱或单件报价',0.01,1000000,0.01)}
 ${input(id+'fee','Total shipping & fees · 0 if none|整单运杂费（没有填 0）',0,1000000,0.01)}</fieldset>`;
 const challenge=`<div class="runInvite"><b>${T('First 100 testers|首批 100 人试用')}</b><span id="audience" role="status"></span><button data-copy="url">${T('Copy link|复制邀请链接')}</button></div>`;
 page(l=>l+'/price-check/',L(title),L('Compare the total cost of buying full packs or individual items, including freight and surplus. Free, no login.|免费比较两家供应商的整箱价与单件价，算上运费和多买的件数。免登录，报价只在浏览器中计算。'),
 `<div class="runPage"><span class="label">${T('Free · No login · Local calculation|免费 · 免登录 · 本机计算')}</span>
 <h1>${T('Which quote costs less?|两家报价，哪家更省？')}</h1>
 <p class="introtext">${T('Compare whole packs and individual items. Use the same currency and tax basis. Only full packs can be ordered.|按整箱向上取整，再加整单运杂费。两家请用相同币种和含税口径。')}</p>
 <div class="quiz"><b>${T('Try this · You need 25 items|试一道采购题 · 要买 25 件')}</b>
 <p>${T('A charges 120 per box of 12 plus 8 shipping. B charges 11 per item plus 20 shipping. Which costs less?|A 每箱 12 件，整箱 120 元，运费 8 元。B 每件 11 元，运费 20 元。选哪家？')}</p>
 <div class="actions"><button type="button" id="sample">${T('See the answer|看答案')}</button><button type="button" id="inviteQuiz">${T('Copy challenge|复制题目和链接')}</button></div></div>
 <form id="prices" autocomplete="off" class="panel" method="dialog">
 <div class="runLine">${input('qty','Items needed|需要多少件',1,1000000)}<b>${T('Use your own numbers|也可以直接填自己的报价')}</b></div>
 <div class="offers">${offer('A')}${offer('B')}</div>
 <div class="actions"><button class="primary" type="submit">${T('Compare totals →|算到手价 →')}</button><button type="reset">${T('Clear|清空')}</button></div>
 </form>
 <div id="priceOutput" aria-live="polite"></div><div id="priceRecord"></div>
 <p>${T('The quotes stay on this page. Ordering cost excludes any fees you leave out. Check minimum order quantities and discounts separately.|报价只在当前页面计算。请另行确认起订量、折扣和未填的费用。')}</p>
 <div class="actions"><a class="bodylink" href="../tools/#packs">${T('Quick tools & reply drafts|快捷工具与回复草稿')}</a><a class="bodylink" href="../methods/quote-units/">${T('Skill · Normalize quote units|搭配技能 · 报价单位')}</a><a class="bodylink" href="../runs/">${T('Performance & history|组合实测与记录')}</a><a class="bodylink" href="${site}?lang=${lang}&amp;mode=work&amp;kind=flows&amp;workflow=quote-shift#browse">${T('Compare price lists in n8n|用 n8n 批量核对报价')}</a></div>
 ${challenge}<p class="muted">${T('To take part, check your own result, save locally and choose whether to share a report. Copying this page link never includes your inputs.|核对自己的结果并保存后，可自愿在 GitHub 公开反馈。复制邀请链接不会带上你填的报价。')}</p></div>`,
 {'@type':'WebApplication',applicationCategory:'BusinessApplication',operatingSystem:'Web'},common+script('tools-core')+script('price-check'));
 const ids=new Set(runs.flows.flatMap(f=>f.skills));
 const names=catalog.filter(([id])=>ids.has(id)).map(([id,name])=>'<option value="'+id+'">'+T(name)+'</option>').join('');
 page(l=>l+'/runs/',L('Skill and workflow results · Success, time and cost|技能与工作流组合实测 · 成功率、耗时和费用'),L('Explore reported outcomes, median time and expenses by skill, workflow and assistant.|按技能、工作流和助手查看用户反馈的成功率、耗时和费用，管理本机记录。'),
 `<div class="runPage"><h1>${T('How did each combination perform?|组合实测与记录')}</h1>
 <p>${T('Public reports come from users. Private records stay in this browser. The two sets are counted separately.|公开数据来自用户自报。本机记录仅保存在当前浏览器，两组数据分开统计。')}</p>
 <select hidden id="skillNames">${names}</select>
 <div class="runLine"><div class="runTabs"><button id="communityRuns">${T('Public reports|公开反馈')}</button><button id="privateRuns">${T('This device|我的记录')}</button></div>
 <select id="agentRuns" aria-label="${T('Filter by assistant|按助手筛选')}"></select></div>
 <div id="runRows" aria-live="polite"></div>
 <div class="actions"><a class="button primary" id="runBrowse" href="${site}?lang=${lang}&amp;mode=work&amp;kind=flows#browse">${T('Choose a workflow →|挑一个工作流 →')}</a><a id="tryPrice" class="button" href="../price-check/">${T('Compare quotes free|免费比价')}</a></div>
 <details id="runJobs" class="reading" hidden><summary>${T('Who has tried these workflows?|哪些岗位在用？')}</summary><p class="muted">${T('Only voluntary disclosures. Each GitHub account counts once under its latest shared role. Repeat feedback means submissions on different UTC dates, not verified usage.|仅统计主动公开岗位的账号。每个 GitHub 账号按最后一次公开的岗位计一次。跨日反馈指在不同 UTC 日期提交过岗位反馈，不能据此确认复用。')}</p></details>
 <details class="reading"><summary>${T('What counts?|怎么算？')}</summary>
 <p>${T('Report a real attempt after checking the output. Success rate is passed checks divided by all recorded attempts including failures. Median time includes preparation and review. Report incremental tool fees in CNY or USD separately. Zero counts. Missing expenses do not.|仅记录实际任务。成功率为验收成功数除以记录总数，包含失败。耗时从准备到验收，取中位数。费用仅含本次工具支出，按币种分别取中位数，计入零费用，排除未填项。')}</p>
 <p>${T('One latest valid GitHub issue per account per skill and workflow, then filtered by assistant. Bots, pull requests, the owner and reports closed as not planned are excluded. These are self-reports, not independent checks. This browser keeps up to 500 attempts, including retries.|同一 GitHub 账号对同一技能和工作流只取最新有效反馈，再按助手筛选。排除机器人、拉取请求、站主和标记为不计划处理的反馈。公开结果未经独立验证。本机保留最近 500 次，包含重试。')}</p></details>
 ${challenge}<p class="muted">${T('Sitewide count of distinct GitHub accounts reporting a trial. An account is not proof of a unique person.|全站按提交试用反馈的 GitHub 账号去重，无法核实独立自然人数。')}</p></div>`,
 {'@type':'CollectionPage'},common+script('run-board'));
}
module.exports=pages;module.exports.assets=assets;
