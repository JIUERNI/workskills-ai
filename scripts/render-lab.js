'use strict';
const {runs,version}=require('../docs/bench/models-v1.json');
const weights=require('../eval/models.json');
const {tasks}=require('../eval/tasks');
const {names}=require('../docs/bench/suite');
const gh='https://github.com/JIUERNI/workskills-ai';
const entries=runs.slice().sort((a,b)=>b.stats.assisted.pairs-a.stats.assisted.pairs);
const tidy=r=>r.model.replace('-Instruct','').replace(/-(\d)/,' $1');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const both=s=>'data-i="'+s+'"';
function lanes(r){
 const {direct:a,assisted:b}=r.stats;
 return `<div class="lane"><span>${tidy(r)}</span><div class="ruler" aria-hidden="true"><i style="width:${100*a.pairs/24}%"></i><i style="width:${100*b.pairs/24}%"></i></div><b>${a.pairs} <span>→</span> ${b.pairs}</b></div>`;
}
function preview(){
 const loops=Array.from({length:24},(_,i)=>`<ellipse cx="100" cy="100" rx="96" ry="42" transform="rotate(${i*7.5} 100 100)"/>`).join('');
 return `<a class="spot" id="lab" href="zh/model-benchmark/">
 <svg aria-hidden="true" viewBox="0 0 200 200" stroke="currentColor" stroke-width=".8" fill="none">${loops}</svg>
 <div class="eyebrow"><i></i> MODEL LAB <span> / 01</span></div>
 <h2 ${both('Can AI spot order changes?|AI 读订单，靠谱吗？')}>AI 读订单，靠谱吗？</h2>
 <p ${both('Both answers right · 24 sample orders|24 张模拟订单，每张两问都答对才算过关')}></p>
 <div class="key"><span ${both('Raw CSV|直接读表')}></span><span ${both('With Order Check|先用 Order Check 核对')}></span></div>
 ${entries.map(lanes).join('')}
 <div class="spotFoot"><strong ${both('See the full test|看实测和错题')}></strong><b>↗</b></div></a>`;
}
function quiz(raw,t){
 const picks=[[9,3,'第 020 行的数量变了吗？'],[14,7,'第 030 行的交期变了吗？'],[29,6,'第 020 行的币种变了吗？']];
 return `<form id="play" class="reading"><div class="kicker">QUICK PLAY &nbsp; / &nbsp; 03</div>
 <h2>${t('Can you catch these changes?|这三处，供应商到底改没改？')}</h2>
 <p>${t('Match the line IDs. We handpicked three claims and show only the relevant columns. The models saw full CSVs in English and Chinese. This is a game, not a head-to-head score.|看准行号再作答。这里挑了三道题，只显示相关列。模型拿到的是完整表格，所以成绩仅供趣味参考。')}</p>
 <div class="rounds">${picks.map(([n,col,cn],i)=>{
   const q=raw[n-1],sheets=q.prompt.split('Purchase order:\n')[1].split('\nClaim:')[0].split('Reply:\n');
   return `<fieldset data-quiz="q${n}"><legend>0${i+1} · ${t(q.claim+'|'+cn)}</legend>
    <div class="sheets">${sheets.map((s,j)=>`<div><b>${j?t('Reply|供应商回单'):t('Order|采购单')}</b>${s.trim().split('\n').slice(1).map(row=>{const v=row.trim().split(',');return `<div><span>${v[1]}</span>${v[col]}</div>`}).join('')}</div>`).join('')}</div>
    <div class="actions">${['Y','N'].map(v=>`<label><input type="radio" name="r${i}" value="${v}" required> ${v==='Y'?t('Yes|改了'):t('No|没改')}</label>`).join('')}</div>
    <a hidden class="bodylink" href="#q${n}"></a></fieldset>`;
 }).join('')}</div>
 <div class="actions"><button class="primary" type="submit">${t('See how I did|看我的成绩')}</button><button type="button" data-copy="invite">${t('Copy challenge link|复制挑战链接')}</button></div>
 <p id="score" role="status"></p><span hidden id="invite">https://jiuerni.github.io/workskills-ai/${t('en|zh')}/model-benchmark/#play</span></form>`;
}
function report(zh){
 const t=s=>s.split('|')[+zh]??s,lang=zh?'zh':'en';
 const tasksAll=tasks();
 const raw=tasksAll.filter(x=>x.mode==='direct');
 const answer=v=>v==='Y'?'Yes':'No';
 const metric=(x,r)=>`<tr><td>${tidy(r)}</td><td>${x===r.stats.direct?t('Raw CSV|读原表'):t('Checked|先核对')}</td><td><strong>${x.pairs}/24</strong></td><td>${x.correct}/48</td><td>${x.yes}</td><td>${x.invalid}</td><td>${x.p50ms} / ${x.p95ms}</td><td>${x.inputTokens.toLocaleString('en')}</td></tr>`;
 const blocks=raw.map((q,i)=>{
  const assisted=tasksAll.find(a=>a.id===q.id&&a.mode==='assisted');
  const pairs=entries.map(r=>['direct','assisted'].map(mode=>r.rows.find(x=>x.id===q.id&&x.mode===mode).answer));
  const classes=[pairs.some(([a,b])=>a===q.expected&&b!==a)?'loss':'',pairs.some(([a,b])=>b===q.expected&&a!==b)?'gain':'',pairs.some(p=>p.includes('Y'))&&pairs.some(p=>p.includes('N'))?'split':''].join(' ');
  const cell=a=>`<td class="${a===q.expected?'right':'wrong'}">${answer(a)} ${a===q.expected?'✓':'×'}</td>`;
  return `<details id="q${i+1}" class="question ${classes}" data-key="${q.id}" data-expected="${q.expected}"><summary>${String(i+1).padStart(2,'0')} · ${t(names[q.scenario])} <span>${esc(q.claim)}</span></summary>
  <p>${t('Expected answer|正确回答')} <strong>${answer(q.expected)}</strong> · <a class="bodylink" href="#q${i+1}">${t('Link to this question|这道题的链接')}</a></p>
  <div class="scroll"><table><thead><tr><th>${t('Model|模型')}</th><th>${t('Raw CSV|直接读表')}</th><th>Order Check</th></tr></thead><tbody>${pairs.map((p,j)=>`<tr><td>${tidy(entries[j])}</td>${p.map(cell).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="prompts">${[q,assisted].map((x,j)=>`<details><summary>${j?t('Prompt after checking|核对后的提问'):t('Prompt with original CSVs|原始表格和提问')}</summary><pre>${esc(x.prompt)}</pre></details>`).join('')}</div></details>`;
 }).join('');
 return `<div class="kicker">MODEL LAB &nbsp; / &nbsp; 01 &nbsp; · &nbsp; 2026.12.21</div>
 <h1>${t('Can AI spot a changed order?|供应商改了订单，AI 看得出来吗？')}</h1>
 <p class="introtext">${t('We gave three local models the same 24 sample orders. We asked each question twice, once with both CSVs and once with just the summary from Order Check.|我们给三个本地模型出了同样的题。一种做法是让它直接读采购单和回单，另一种是先用 Order Check 找出差异，只把核对结果交给模型。')}</p>
 <div class="labGrid"><section class="spot chart"><div class="eyebrow">${t('ORDERS WITH BOTH ANSWERS RIGHT|两问全对的订单数')} &nbsp; / 24</div>
 <div class="key"><span>${t('Raw CSV|直接读表')}</span><span>${t('With Order Check|先用 Order Check 核对')}</span></div>
 ${entries.map(lanes).join('')}</section>
 <div class="take"><h2>${t('Two models gained 10 orders each. One lost 1.|两款 Qwen 各多答对 10 张，SmolLM2 少答对 1 张。')}</h2><p>${t('Each order has one true claim and one false one. Always answering No gets half the questions right and zero orders right. See where even a correct summary led a model astray.|每张订单配一真一假两句话。如果一律答“否”，单题正确率能到 50%，整张订单却一张都过不了。即使核对结果正确，模型也可能读错。')}</p>
 <div class="actions"><a class="button primary" href="#mistakes">${t('Explore answers ↓|看看错在哪 ↓')}</a><a class="button" href="#play">${t('Play 3 rounds|我也来答三题')}</a></div></div></div>
 ${quiz(raw,t)}
 <section class="reading metrics"><h2>${t('What each model answered|三个模型分别答得怎么样？')}</h2>
 <div class="scroll"><table><thead><tr>${['Model|模型','Input|输入','Orders|两问全对','Claims|答对题数','Yes|答是','Invalid|无效','p50 / p95 (ms)|耗时 p50 / p95（毫秒）','Input tokens|输入词元总数'].map(s=>'<th>'+t(s)+'</th>').join('')}</tr></thead><tbody>${entries.map(r=>metric(r.stats.direct,r)+metric(r.stats.assisted,r)).join('')}</tbody></table></div>
 <p class="muted">${t('Each row covers 48 questions. Latency measures local requests after warm-up, excluding model loading and CSV checks. Token counts depend on the tokenizer.|每行统计 48 次回答。耗时取预热后单次本地请求的中位数和第 95 百分位，不含模型加载和脚本核对时间。各模型的分词方式不同。')}</p></section>
 <section id="mistakes" class="reading"><div class="kicker">48 QUESTIONS</div><h2>${t('Where did the answer change?|哪道题让模型改了口？')}</h2>
 <p>${t('Open a claim to see the exact English prompt and answers. A question can improve for one model and get worse for another.|点开一句话，就能看到原始英文提问和每个模型的回答。同一道题，有的模型会改对，有的会改错。')}</p>
 <div class="actions" id="filters">${['All|全部','Right → wrong|从对到错','Wrong → right|从错到对'].map((s,i)=>`<button data-show="${['','loss','gain'][i]}" aria-pressed="${i===0}">${t(s)}</button>`).join('')}<span id="num" role="status"></span></div>
 ${blocks}</section>
 <section class="reading" id="rerun-model"><h2>${t('Try another model on your computer|拿你自己的模型比一比')}</h2>
 <p>${t('Run the local script, then open a run-1.json file here. Your browser grades the 96 answers again. Nothing is uploaded.|按说明在电脑上跑完测试，选一份生成的 run-1.json。浏览器会重新核对 96 条回答，并在上面的每道题里加上你的结果。文件留在本机。')}</p>
 <div class="actions"><a class="button primary" href="${gh}/tree/v0.3.0/eval">${t('Run instructions ↗|看运行步骤 ↗')}</a><label class="button import">${t('Open local run|选一份本地结果')}<input type="file" id="upload" accept=".json,application/json"></label><a class="button" href="/workskills-ai/bench/models-v1.json" download>${t('Download our results|下载实测数据')}</a></div>
 <p role="status" id="own" data-version="${version}"></p><p class="muted">${t('Want a model added? Suggest it in a public GitHub issue. Keep private data out.|想让我们测哪款模型？可以在 GitHub 公开留言，请勿填写私人信息。')} <a class="bodylink" href="${gh}/issues/new?template=model.md">${t('Suggest a model ↗|提名模型 ↗')}</a></p></section>
 <section class="reading"><h2>${t('What this test covers|这次测了什么？')}</h2>
 <p>${t('We used two synthetic orders per scenario across 12 scenarios, including missing lines, changed prices and impossible dates. In eight scenarios the same claim flips truth between orders. Each question starts a fresh chat. The checker runs automatically. This small test does not measure whether a model can choose or call tools on its own, or how it handles real purchases.|我们从 12 类情况中各取两张模拟订单，涵盖漏行、改价、无效日期等。八类题里，同一句话换一张订单，答案就反过来。每次提问都开新对话。程序自动运行核对脚本，所以成绩无法说明模型能否自己选用工具，也不能代表真实采购场景。')}</p>
 <p class="muted">PO Verdict v1 · Order Check 0.1.0 · RTX 3050 Laptop 4 GB · Vulkan · <a class="bodylink" href="https://github.com/ggml-org/llama.cpp/releases/tag/b13566">llama.cpp b13566</a> · ctx 2048 · temperature 0 · seed 42 · Yes / No · 288 ${t('graded answers, one run, no paid API|次计分回答，每题每种方式各跑一次，未调用付费 API')}</p>
 <div class="actions">${entries.map(r=>{const m=weights.find(w=>w.sha===r.sha256);return `<a class="bodylink" href="https://huggingface.co/${m.repo}/blob/${m.rev}/${m.file}">${tidy(r)} Instruct · ${m.file.split('instruct-')[1].replace('.gguf','').toUpperCase()} ↗</a>`}).join('')}</div></section>
 <div class="actions"><a class="button primary" href="../order-check-benchmark/">${t('Take the order challenge →|自己试着找三处不同 →')}</a><a class="button" href="../../order-check.html?lang=${lang}">${t('Try Order Check|试试 Order Check')}</a></div>`;
}
module.exports={preview,report};
