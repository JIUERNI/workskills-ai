'use strict';
const {tasks}=require('../docs/field/tasks/prompts.json');
const keys=require('../eval/field/tasks/key.json');
const data=require('../docs/field/tasks/deepseek.json');
const {pair}=require('../docs/field/task-score');
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const copy={
 bid:['Compare delivered prices|复杂比价','The six totals were correct with the helper. The 173-unit winner and both savings were still wrong.|用了脚本，6 个总价都对了。173 件应选 B，模型却选了 A。两笔节省金额也都算错了。','Two independent orders|两单分别报价'],
 files:['Reconcile Excel and PDF|跨文件对账','The helper checks invoice lines. DeepSeek still reversed the sign on R04 and missed the missing R06.|脚本逐行复算发票。模型仍把 R04 少报的 7 分写成多报，还漏掉了缺开的 R06。','Check the order and amendment|核对采购单和改价单'],
 chain:['Restock in three turns|连续三轮补货','The direct order included an extra case of N and cost ¥52.71. With the helper it correctly held the ¥34.25 order for approval.|直接问多订了一箱 N，应付写成 52.71 元。用脚本后，三轮都答对了。应付 34.25 元，超预算 0.25 元，暂缓下单。','Check stock|查库存','Apply changes|处理变更','Draft the order|拟补货单']
};
module.exports=(T,file)=>{
 const counts=[0,0];
 const cards=tasks.map(task=>{
  const {id,skill,turns}=task,run=data.runs[id],key=keys[id];
  const results=key.map((k,i)=>pair(run.direct[i],run.assisted[i],k));
  const total=key.flat().length;
  const arm=(side,index)=>{
   const valid=results.every(r=>r[side].valid),pass=results.every(r=>r[side].pass);
   if(pass)counts[index]++;
   const n=results.reduce((a,r)=>a+r[side].correct,0);
   return `<div><small>${index?T('With Skill|加 Skill'):T('Direct|直接问')}</small>
    <b class="${pass?'flPass':''}">${valid?n+'/'+total:T('Bad format|格式不符')}</b></div>`;
  };
  const steps=turns.map((q,i)=>{
   const result=results[i];
   const show=(name,raw,r)=>`<div><b>${T(name)}</b> · ${r.valid?r.correct+'/'+key[i].length:T('Expected|应有')+' '+key[i].length+T(' fields, got | 项，收到 ')+r.cells.length}<code>${esc(raw)}</code></div>`;
   return `<div class="ftStep"><h4>${i+1}. ${T(copy[id][i+2])}</h4>
    <details><summary>${T('Prompts and recorded answers|看题目、原答和标准答案')}</summary>
    <p>${esc(q.direct)}</p>${q.direct!==q.assisted?`<b>${T('Added by the Skill|Skill 追加的核算记录')}</b><code>${esc(q.assisted.slice(q.direct.length).trim())}</code>`:''}
    ${show('Direct|直接问',run.direct[i],result.a)}${show('With Skill|加 Skill',run.assisted[i],result.b)}
    <b>${T('Key|标准答案')}</b><code>${esc(key[i].join(','))}</code></details>
    <div class="ftEntry">${['direct','assisted'].map((mode,j)=>`<div>
    <button type="button" data-copy-mode="${mode}">${j?T('Copy B · With Skill|复制 B · 加 Skill'):T('Copy A · Direct|复制 A · 直接问')}</button>
    <textarea rows="2" maxlength="4096" aria-label="${id} ${i+1} ${mode}" placeholder="${j?T('Paste B answer|粘贴 B 的回答'):T('Paste A answer|粘贴 A 的回答')}"></textarea></div>`).join('')}</div>
    <output aria-live="polite"></output></div>`;
  }).join('');
  return `<article><small>${esc(skill)}</small><h3>${T(copy[id][0])}</h3>
   <div class="ftPair">${arm('a',0)}<span aria-hidden="true">→</span>${arm('b',1)}</div>
   <p>${T(copy[id][1])}</p></article>
   <details class="ftTest" data-task="${id}"><summary>${T('Replay|复测')} · ${T(copy[id][0])}</summary>
   <p>${T('Open two new chats in the same mode. Send A in one and B in the other. Paste the answers here to grade locally.|同一模式开两个新对话，分别发 A 和 B。把原答粘贴回来，本页自动判分，不上传。')}</p>
   ${id==='files'?`<p>${T('Attach both files to both chats before sending.|两个对话都要先上传这两份模拟附件。')}</p><div class="flLinks">${file('tasks/PO-814.xlsx','Excel · PO-814')}${file('tasks/INV-814.pdf','PDF · INV-814')}</div>`:''}
   ${id==='chain'?`<p>${T('Keep each chat for all three turns. Wait for each answer. Turn 3 is identical in both chats.|每组沿用自己的对话，等答完再发下一步。第三步提问相同，考查前两步是否影响交付。')}</p>`:''}
   ${steps}<div class="flLinks"><a href="https://github.com/JIUERNI/workskills-ai/tree/main/skills/${skill}">${esc(skill)} ↗</a></div></details>`;
 });
 return `<section class="flStart" id="skill-test" aria-labelledby="ftTitle">
  <div class="flStartHead"><h2 id="ftTitle">${T('First trial · Does a Skill improve the result?|首轮实测 · 使用 Skill 前后对比')}</h2><small>DeepSeek · ${data.date}</small></div>
  <p class="ftHeadline">${T('Tasks fully correct|整项通过')} <strong>${counts[0]}/3 → ${counts[1]}/3</strong>　${T('Only the restocking task passed with a Skill.|加 Skill 后，只有补货任务全部做对。')}</p>
  <p class="flNote">${T('One trial per arm in standard web mode. We ran local scripts and added their output to the same prompts. DeepSeek did not call the tools itself.|网页普通模式，每组各测一次。我们在本地运行脚本，把核算结果附在同一道题后面。DeepSeek 没有自行调用工具。')}</p>
  <div class="ftGrid">${cards.join('')}</div>
  <p class="flNote">${T('Scores count exact fields. Extra fields invalidate a row. Direct bids returned 12 instead of 10, invoices 12 instead of 11. A format failure does not imply every value was wrong.|分数按正确字段数计算。直接问比价多了 2 项，对账多了 1 项，无法按列判分。格式不符不代表所有数值都错。所有步骤都正确才算整项通过。')}</p>
  <details><summary>${T('Test limits, files and answers|测试说明、附件和答卷')}</summary>
  <p>${T('Three simulated tasks. We prepared structured inputs from the quotes, invoice rows and inventory events. This includes manual transcription and rule mapping. Tools provide some requested figures directly. The test measures assisted delivery, with no claim of automatic extraction or a platform ranking.|三个模拟任务。报价、发票和库存变动由我们先整理成脚本输入，包含人工转录和规则转换。脚本直接提供部分待填数字。这里测的是协作结果，未验证自动读表能力，也不作平台排名。')}</p>
  <div class="flLinks">${file('tasks/PO-814.xlsx','Excel · PO-814')}${file('tasks/INV-814.pdf','PDF · INV-814')}${file('tasks/deepseek.json','Raw answers|原始答卷')}${file('tasks/prompts.json','Replay prompts|复测题本')}<a href="https://github.com/JIUERNI/workskills-ai/tree/main/eval/field/tasks">${T('Reproduce|复现方法')} ↗</a></div></details>
  <script type="application/json" id="ftData">${JSON.stringify({tasks,keys}).replaceAll('<','\\u003c')}</script></section>`;
};
