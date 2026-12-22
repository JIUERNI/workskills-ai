'use strict';
const {fields}=require('../docs/purchase/check');
module.exports=({page,T,L,lang})=>{
 const names=fields.map(f=>f[lang==='zh'?0:1]);
 const input=names.map((s,i)=>`<label>${s}${i>=2&&i<=6?' (¥)':''}${i===7?
  `<select><option>${T('Approve|通过')}</option><option>${T('Hold|暂缓')}</option></select>`:
  `<input type="text" maxlength="${i===0?80:14}" inputmode="${i===0?'text':i===1?'numeric':'decimal'}">`}</label>`).join('');
 const asset='/workskills-ai/purchase/';
 page(l=>l+'/purchase-check/',L('Excel purchase order checker|Excel 采购核对'),L('Check freight, totals and budget decisions locally. Download a row-by-row report.|批量核对 Excel 采购单的运费、送审金额和预算判断，按原行号下载错误报告。文件留在本机。'),`
 <div id="pc">
  <a class="pcBack" href="../tools/">← ${T('Quick tools|快捷工具')}</a>
  <h1>${T('Check purchase orders|采购单核对')}</h1>
  <p class="pcIntro">${T('Spot wrong totals, missed free shipping and budget decisions that need a second look.|运费多算了吗？总额对不对？哪些单子超了预算？')}</p>
  <div class="pcModes" role="group" aria-label="${T('Input mode|核对方式')}">
   <button id="pcBatch" aria-pressed="true">${T('Excel batch|Excel 批量核对')}</button>
   <button id="pcSingle" aria-pressed="false">${T('One order|手填一单')}</button>
  </div>
  <div class="pcPanel">
   <div id="pcImport">
    <div id="pcDrop">
     <svg width="65" height="64" viewBox="0 0 70 68" fill="none" aria-hidden="true"><rect x="19" y="9" width="43" height="54" rx="8" fill="#c4b4ff" transform="rotate(10 41 36)"/><rect x="12" y="5" width="43" height="54" rx="7" fill="white" stroke="#6350c9" stroke-width="2.5"/><path d="M20 16h27M20 25h27m-27 9h27m-17-18v18m8 0V16" stroke="#9b8dee" stroke-width="2.6" stroke-linecap="round"/><circle cx="49" cy="47" r="16" fill="#148568"/><path d="m42 47 5 5 9-10" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
     <h2>${T('Drop your Excel file here|把采购表拖到这里')}</h2>
     <p>${T('One .xlsx sheet · Up to 2,000 orders · 4 MB|仅限 .xlsx · 一张工作表 · 最多 2,000 单 · 4 MB 以内')}</p>
     <input id="pcFile" type="file" accept=".xlsx" hidden>
     <div class="pcActions"><button class="pcPrimary" id="pcPick">${T('Choose Excel file|选择 Excel 文件')}</button>
     <button id="pcDemo">${T('Try 4 examples|试试 4 笔示例')}</button></div>
     <span class="pcNote">${T('Processed on this device. No file is sent.|只在本机核对，文件不会上传。')}</span>
    </div>
    <div class="pcTemplate"><a class="pcLink" href="${asset}template.xlsx" download="${T('orders|采购核对模板')}.xlsx">↓ ${T('Download template|下载 Excel 模板')}</a>
     <span>${T('Keep the headers. Replace or delete all four example rows.|保留表头，把 4 行示例全部替换或删除。')}</span></div>
   </div>
   <div id="pcManual" hidden>
    <div class="pcLine"><b>${T('Edit the example to recalculate|改动示例，立即复算')}</b><button id="pcRestore">${T('Reset example|恢复示例')}</button></div>
    <div id="pcFields">${input}</div>
   </div>
   <div id="pcMsg" role="status"></div>
   <div id="pcReport" hidden>
    <div id="pcSource" class="pcLine"><b id="pcName"></b><button id="pcClear">${T('Clear and start over|清除并重新选择')}</button></div>
    <div class="pcLine"><h2 id="pcTitle" tabindex="-1" role="status"></h2><div class="pcActions">
     <button class="pcPrimary" id="pcErrors">${T('Download issues|下载错误报告')}</button>
     <button id="pcAll">${T('All results|下载全部结果')}</button>
    </div></div>
    <div id="pcFilters" role="group" aria-label="${T('Filter results|筛选结果')}"></div>
    <div id="pcRows"></div>
    <button id="pcMore" hidden>${T('Show more|加载更多')}</button>
    <p class="pcNote">${T('A match can still be over budget. The issues CSV lists mismatches and incomplete rows by Excel row number.|“一致”也可能超预算。错误报告只列有差异和待补充的行，保留原行号，可用 Excel 打开 CSV。')}</p>
   </div>
  </div>
  <details class="pcHelp"><summary>${T('Required columns and calculation rules|表格怎么填？金额怎么算？')}</summary>
   <p>${T('Use these eight headers in row 1, in any order.|第 1 行填以下 8 个表头，顺序不限。')}</p>
   <b>${names.join(' · ')}</b>
   <p>${T('One unique order per row, one box price per order. Use 1–99,999 boxes and non-negative CNY amounts with up to 8 whole digits and 2 decimals. Use Approve or Hold for the submitted decision. Paste values only, without formulas or merged cells. Hidden rows are checked too.|每行一单，订单号不能重复，每单只有一种箱价。箱数填 1 至 99,999 的整数。金额用元，不能为负，整数最多 8 位，小数最多 2 位。送审建议填“通过”或“暂缓”。请粘贴为值，取消合并单元格。隐藏行也会核对。')}</p>
   <p>${T('Goods = boxes × box price. At or above the threshold, shipping is free. Otherwise add the fixed fee. A total within budget passes the budget check. For free shipping on every order set the threshold to 0.|货款等于箱数乘以箱价。货款达到门槛就免邮，没达到才加固定运费。应付不超过预算就符合预算条件。一直免邮时，门槛填 0。')}</p>
  </details>
  <p class="pcNote">${T('Only checks these rules. Verify tax, discounts and other conditions before approving.|这里只核对金额、运费和预算。涉及税费、折扣或其他审批条件时，请另行核实。')}</p>
 </div>`,{'@type':'WebApplication',applicationCategory:'BusinessApplication',operatingSystem:'Web'},
 `<link rel="stylesheet" href="${asset}app.css"><script defer src="/workskills-ai/audit/vendor/fflate.js"></script>`+['check','read','app'].map(s=>`<script defer src="${asset}${s}.js?v=2"></script>`).join(''));
};
