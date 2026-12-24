'use strict';
module.exports=({page,T,L,lang})=>{
 const defs=[
  ['packs','Compare suppliers|整箱比价','Which costs less after shipping?|算上运费，哪家省？','M12 3v18M4 6h16M8 21h8M5 6l-4 9h8L5 6Zm14 0-4 9h8l-4-9Z'],
  ['change','Price change|报价涨幅','How much more for the batch?|这批货多花多少？','M3 17l7-7 4 4 7-8M14 6h7v7M3 21h18'],
  ['delivery','Delivery dates|交期变更','Will it arrive in time?|会耽误用货吗？','M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 11h18m-13 5 3 2 5-5']
 ];
 const cards=defs.map(([id,name,desc,path])=>`<button type="button" data-tool="${id}" aria-pressed="false">
 <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>
 <span><b>${T(name)}</b><small>${T(desc)}</small></span></button>`).join('');
 const field=(title,sample,mode='decimal',optional=false)=>`<label>${T(title)}<input ${mode==='date'?'type="date" min="0001-01-01" max="9999-12-31"':'type="text" maxlength="12" inputmode="'+mode+'"'} data-sample="${sample}" ${optional?'':'required'}></label>`;
 const vendor=(name,n,p,fee)=>`<fieldset><legend>${T('Supplier |供应商 ')+name}</legend>
 ${field('Units per pack|每箱件数',n,'numeric')}${field('Pack price|每箱报价',p)}${field('Total shipping|整单运费',fee)}</fieldset>`;
 const notes=[
  ['Enter both quotes|填写两家报价','Use the same currency and tax basis. For single units, enter 1 per pack. Enter 0 for free shipping.|使用相同币种和含税口径。按件卖就填每箱 1 件，包邮填 0。'],
  ['Compare unit prices|核对新旧单价','Use the same product, currency and tax basis. Shipping is excluded.|同一规格、币种和含税口径，差额不含运费。'],
  ['Check arrival dates|核对到货日期','Use arrival dates throughout. Days include weekends and holidays.|请统一填到货日，别混用发货日。天数包含周末和节假日。']
 ];
 const fields=[
  field('Units needed|需要多少件',25,'numeric')+'<div class="qtOffers">'+vendor('A',12,120,8)+vendor('B',1,11,20)+'</div>',
  field('Quantity|采购件数',200,'numeric')+field('Previous unit price|原单价',10)+field('New unit price|新单价',12),
  field('Original arrival|原定到货日','2027-06-12','date')+field('Revised arrival|预计到货日','2027-06-15','date')+field('Needed by (optional)|用货日（选填）','2027-06-13','date',true)
 ];
 const forms=defs.map(([id],i)=>`<section class="qtFields" data-panel="${id}" hidden>
 <h2>${T(notes[i][0])}</h2><p>${T(notes[i][1])}</p>${fields[i]}</section>`).join('');
 const links=[
  ['../methods/quote-units/','Normalize quote units|统一报价单位','rfq','Collect quotes in bulk|批量询价','Requires n8n forms and Data Tables. Review before sharing.|需配置 n8n 表单和数据表，分享前请检查权限。'],
  ['../skills/quote-audit/','Review a quote sheet|报价表审查','quote-shift','Compare two price lists|批量核对两期报价','Requires an n8n server. Its form receives your files.|需要 n8n 服务器，模板表单会接收文件。'],
  ['../skills/po-confirmation-check/','Check an order confirmation|采购回单核对',null,null,'Prepare two CSVs with matching line numbers.|先准备采购单和回单两份 CSV，行号要对应。']
 ].map(([path,skill,flow,name,note],i)=>`<div data-related="${defs[i][0]}" hidden>
 <a href="${path}">${T('Skill · |技能 · ')+T(skill)} ↗</a>
 ${flow?`<a href="../../?lang=${lang}&amp;mode=work&amp;kind=flows&amp;workflow=${flow}#browse">${T('Workflow · |工作流 · ')+T(name)} ↗</a>`:`<a href="../../order-check.html">${T('Check CSV files locally|本地核对两份 CSV')} ↗</a>`}
 <small>${T(note)}</small></div>`).join('');
 page(l=>l+'/tools/',L('Quick tools for supplier quotes and delivery dates|快捷工具中心 · 采购比价、报价涨幅与交期变更'),
 L('Compare pack prices, measure price changes and check delivery dates. Draft a reply locally, without signing in.|免费算整箱与单件到手价、核对调价差额和交期变化，生成可编辑的回复草稿。免登录，在浏览器内完成。'),
 `<div id="quickTools">
 <h1>${T('Quick tools|快捷工具')}</h1>
 <p class="qtIntro">${T('Change the examples to get a result and a reply draft. No sign-in or uploads.|换成自己的数字，算完就能拟回复。免登录，数据留在本页。')}</p>
 <p><a class="button" href="../warnings/">${T('AI risk check|AI 出错预警')} →</a>　<a class="button" href="../review-board/">${T('Review an AI answer|审查 AI 回答')} →</a>　<a class="button" href="../purchase-check/">${T('Check orders in Excel|Excel 批量核对采购单')} →</a>　<a href="../field-test/#audit">${T('Check files and AI answers|用文件核对 AI 答案')} →</a></p>
 <div class="qtCards" role="group" aria-label="${T('Choose a tool|选择工具')}">${cards}</div>
 <div class="qtGrid"><section class="qtBox">
 <div class="qtActions"><strong id="qtState"></strong><button id="qtSample">${T('Load example|填入样例')}</button><button id="qtClear">${T('Clear|清空')}</button></div>
 <form id="qtForm" autocomplete="off" method="dialog">${forms}</form>
 <small id="qtHelp"></small></section>
 <aside class="qtBox"><h2>${T('Result|计算结果')}</h2><div id="qtOutput" aria-live="polite" aria-atomic="true"></div>
 <button class="primary" id="qtWrite" disabled>${T('Draft a reply|拟一封回复')} →</button>
 <div class="qtNext"><h3>${T('For more than one order|还有多笔要核对？')}</h3>${links}</div></aside></div>
 <p class="qtFoot">${T('Examples are fictional. Check the terms before copying a draft. Nothing is sent automatically.|样例为虚构数据。草稿按模板填写，复制前请核对条款，网站不会代发。')}</p>
 <dialog id="qtDialog" aria-labelledby="qtTitle"><div class="qtActions"><h2 id="qtTitle">${T('Edit your reply|核对回复草稿')}</h2><button id="qtClose" aria-label="${T('Close|关闭')}">✕</button></div>
 <textarea id="qtDraft" rows="7" aria-labelledby="qtTitle"></textarea><small>${T('Edits last until you change the inputs or leave this page.|修改计算条件或离开页面后，草稿不保留。')}</small>
 <button class="primary" id="qtCopy">${T('Copy reply|复制回复')}</button><div role="status" id="qtCopied"></div></dialog>
 <noscript>${T('Enable JavaScript to calculate locally.|请开启 JavaScript 使用本地计算。')}</noscript></div>`,
 {'@type':'WebApplication',applicationCategory:'BusinessApplication',operatingSystem:'Web'},
 '<link rel="stylesheet" href="/workskills-ai/quick-tools.css"><script defer src="/workskills-ai/tools-core.js"></script><script defer src="/workskills-ai/quick-tools.js"></script>');
};
