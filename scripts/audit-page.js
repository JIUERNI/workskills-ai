'use strict';
const {report}=require('../eval/paired/score');
module.exports=T=>{
 const link=name=>'<a href="../../audit/'+name+'" download>'+name+' ↓</a>';
 const topics=['Compare bids|整箱比价','Stock changes|两轮补货','Match invoices|跨文件对账'];
 const panels=Object.entries(report).map(([id,r])=>`
 <article>
 <div class="flStartHead"><h3>${id==='doubao'?T('Doubao|豆包'):'DeepSeek'}</h3>
 <strong>${r.before}/12 → <em>${r.after}/12</em></strong></div>
 ${topics.map((name,i)=>`<div class="auRow"><span>${T(name)}</span><b>${r.direct[i].length}/4 → ${r.assisted[i].length}/4</b></div>`).join('')}
 <small>${T('Now correct|本次改对')} ${r.fixed.join(' · ')||'—'}　${T('Now wrong|改错')} ${r.lost.length}</small>
 </article>`).join('');
 return `
 <section id="audit" class="flStart au" aria-labelledby="auTitle">
 <div class="flStartHead"><h2 id="auTitle">${T('Check an AI answer against your files|AI 算得对吗？用文件核一下')}</h2>
 <a href="#paired">${T('See both models|看豆包和 DeepSeek 实测')} ↓</a></div>
 <p><a href="../purchase-check/">${T('Check your own Excel orders and download a report|核对自己的 Excel 采购单，下载错误报告')} →</a></p>
   <p>${T('Choose a template or a sample. A local Skill runs the numbers. Paste the AI reply to see where it differs.|选好文件，Skill 自动复算。把 AI 的回答贴回来，哪一行算错了，一眼就能看到。')}</p>
 <div class="auActions">
 <input type="file" multiple hidden accept=".json,.csv,.pdf,.xlsx" id="auFile">
 <button class="auMain" id="auPick">${T('Choose files|选择文件')}</button>
 <button data-sample="stock">${T('Try stock changes|试试补货')}</button>
 <button data-sample="bid">${T('Try bids|试试比价')}</button>
 <button data-sample="files">${T('Try Excel + PDF|试试对账')}</button>
 <button id="auClear" hidden>${T('Clear|清空')}</button></div>
 <small>${T('Processed in this tab only. Use the templates below. 4 MB per file.|文件只在本页处理，每份限 4 MB。请按下方模板准备文件。')}</small>
 <details><summary>${T('Formats and sample downloads|支持哪些文件？下载模板')}</summary>
 <p>${T('Money in integer fen. Keep all headers. Use unique IDs and whole numbers.|表头请保留原样，编号不能重复。数量用整数，金额用分。')}</p>
 <p>${T('Bids · distinct quantities, suppliers and deadlines|比价 · 需求量不重复，含供应商报价和交期上限')}　${link('bids.json')}</p>
 <p>${T('Stock · nine columns including signed changes. Free freight from 5000, otherwise 375 per nonempty order. Approval cap 5500.|补货 · 9 列，含三项增减量。每单满 5000 免运费，否则收 375，空单免运费。审批上限 5500。')}　${link('stock.csv')}</p>
 <p>${T('Match both files together. One worksheet named PO-number, no formulas. Use the sample English invoice layout, up to six pages, including any scanned amendment.|对账 · 同时选择两份文件。Excel 只留一张名为 PO-数字 的表，不含公式。PDF 限示例英文版式，单号一致，含扫描改价页最多 6 页。')}</p>
 <div class="flLinks">${link('PO-926.xlsx')}${link('INV-926.pdf')}<a href="../../field/tasks/INV-814.pdf" target="_blank" rel="noopener">${T('Scan original|扫描原件')} ↗</a><button data-sample="scan">${T('Try a scanned amendment|试试扫描改价单')}</button></div></details>
 <div id="auStatus" role="status"></div>
 <div id="auReview" hidden><pre id="auScan"></pre><button id="auConfirm">${T('I checked the scan against the original|已和原件核对，继续')}</button></div>
 <div id="auReady" hidden>
 <div class="auGrid">
 <div>
 <h3>${T('1 · Check the calculation|1 · 看核算结果')}</h3>
 <details><summary>${T('Parsed rows and calculation log|查看原始数据和计算过程')}</summary><pre id="auSource"></pre></details>
 <p id="auHeader"></p><div id="auTable" tabindex="0" role="region" aria-label="${T('Calculated values|核算结果')}"></div>
 <details><summary>${T('Plain text|查看逗号分隔的答案')}</summary><pre id="auRef"></pre></details>
 <details id="auPrompts"><summary>${T('Send this task to an AI|想自己测？复制题目给 AI')}</summary>
 <p>${T('These Chinese prompts include your data. Remove sensitive information before sharing. Start a new chat for each version. For invoices attach both files. Send stock turns in order within one chat.|题目可能含文件数据，外发前请先脱敏。两种问法各开一个新对话。对账要附两份文件，补货要在同一对话里依次发送两轮。')}</p>
 <div id="auCopies"></div></details></div>
 <div><h3><label for="auAnswer">${T('2 · Paste the final reply|2 · 粘贴 AI 最终答案')}</label></h3>
 <div id="auExamples" hidden><small>${T('Or check an actual reply|也可以选一份实测原答')}</small>
 <div class="auActions"><select id="auModel" aria-label="${T('Model|模型')}"><option value="deepseek">DeepSeek</option><option value="doubao">${T('Doubao|豆包')}</option></select>
 <button data-arm="direct">${T('Direct|直接问')}</button><button data-arm="assisted">${T('With Skill|加 Skill')}</button></div></div>
 <textarea spellcheck="false" autocomplete="off" id="auAnswer" rows="5" placeholder="${T('One row per ID, commas only. No header or explanation.|每个编号一行，用英文逗号隔开，不带表头或解释。')}"></textarea>
 <div id="auResult" role="status"></div></div></div></div></section>
 <section id="paired" class="flStart au" aria-labelledby="auPairTitle">
 <div class="flStartHead"><h2 id="auPairTitle">${T('12 tasks · direct → with Skill|12 道难题，直接问 → 加 Skill')}</h2><small>2026-12-23</small></div>
 <p>${T('Same inputs on both runs. The second condition adds intermediate calculations. Each row needs every field right.|两组用同一份材料，加 Skill 的一组多了中间计算记录。每行所有字段都对才得分。')}</p>
 <div class="auGrid">${panels}</div>
 <p>${T('S1 qualified for free shipping. DeepSeek added 375 to 5193 even with the calculation log, changing PASS to HOLD.|S1 的货款 5193 分，已经免邮。DeepSeek 拿到计算记录后仍多收了 375 分运费，把通过写成了暂缓。')}</p>
 <button id="auReplay">${T('Inspect the S1 mistake|查看这笔错账')} ↑</button>
 <details><summary>${T('How we scored · prompts and original replies|怎么测的？查看题目和原答')}</summary>
 <p>${T('Doubao Fast and DeepSeek web with search and deep thinking off for DeepSeek. Built-in tools allowed. Each platform ran six chats, four synthetic cases per batch. Stock required two correct turns. One trial per condition. Cases in the same chat are correlated.|豆包网页版快速模式，DeepSeek 网页版关闭深度思考和搜索。允许平台自带工具。每个平台 6 个独立对话，每组 4 个模拟案例，补货两轮都要正确。每种条件只跑一次，同组答案可能互相影响。')}</p>
 <p>${T('The web apps received local Skill output, with no native installation. Missing, duplicate and malformed rows fail. All four assisted DeepSeek bid replies had seven fields instead of six. This sample cannot establish a platform ranking.|本地运行 Skill 后把中间结果附在问题里，平台没有原生安装。漏行、重复、列数不符均算错。DeepSeek 加 Skill 后的 4 条比价回答都写成 7 列，要求是 6 列。小样本不能代表平台总体表现。')}</p>
 <div class="flLinks">${link('trial.json')}${link('observed.json')}<a href="https://github.com/JIUERNI/workskills-ai/tree/main/eval/paired">${T('Reproduce scores|复算成绩')} ↗</a></div>
 </details></section>`;
};
