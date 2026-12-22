'use strict';
const scores=require('../eval/decision100/score');
module.exports=T=>{
 const labels={doubao:T('Doubao|豆包'),deepseek:'DeepSeek'};
 const pair=(x,y)=>x+' → '+y;
 const cards=Object.entries(scores).map(([id,r])=>{
  const row=(label,x,y)=>`<div class="auRow"><span>${T(label)}</span><b>${pair(x,y)}</b></div>`;
  const d=r.direct,a=r.assisted;
  return `<article><div class="flStartHead"><h3>${labels[id]}</h3><strong>${pair(d.mean+'%',a.mean+'%')}</strong></div>
  ${row('Round 1 · correct|第 1 轮答对',d.correct[0],a.correct[0])}
  ${row('Round 2 · correct|第 2 轮答对',d.correct[1],a.correct[1])}
  ${row('Correct twice|两轮都答对',d.both,a.both)}
  ${row('Changed across repeats|复测时改了答案',d.changes,a.changes)}
  ${row('Wrongly approved|两轮误放行',d.unsafe,a.unsafe)}
  ${row('Wrongly blocked|两轮误拦截',d.blocked,a.blocked)}
  </article>`;
 }).join('');
 return `<section class="flStart au" id="decision100" aria-labelledby="dcTitle">
 <div class="flStartHead"><h2 id="dcTitle">${T('100 purchase decisions, tested twice|100 笔采购，两轮复测')}</h2><small>2026-12-23</small></div>
 <p>${T('Direct → with Skill calculations. Each chat received all 100 cases. Only the final yes or no was graded. Always saying yes scores 50%.|直接问 → 附上 Skill 中间计算记录。每次在新对话里一次发 100 题，只判通过或暂缓。全答通过也有 50%。')}</p>
 <div class="auGrid">${cards}</div>
 <p>${T('The percentages average two rounds. Each round includes 50 approvals and 50 holds. Each error count has 100 opportunities over both rounds.|百分比是两轮平均正确率。每轮各有 50 笔应通过、50 笔应暂缓，两轮合计各 100 笔。')}</p>
 <p><b>${T('No consistent gain across platforms.|附上计算记录，效果因平台而异。')}</b> ${T('Doubao reached 90/100 in its second direct run with built-in tools. DeepSeek gained 8 and 3 correct decisions, but changed 39 answers across assisted runs.|豆包第二轮直接问时调用了平台工具，答对 90 笔。DeepSeek 加记录后两轮分别多答对 8 笔和 3 笔，但两次加记录的答案仍有 39 笔不同。')}</p>
 <details><summary>${T('Results by task · correct out of 40|按任务看成绩 · 每类两轮共 40 次判断')}</summary>
 <div class="auGrid">${Object.entries(scores).map(([id,r])=>{
  const count=(i,arm)=>r.rounds.flatMap(round=>round[arm].rows.slice(i*20,i*20+20)).filter(v=>v.pass).length;
  return `<article><h3>${labels[id]}</h3>${['Stock and freight|补货与免邮','Pricing and budget|报价与预算','Prices and deadlines|交期与比价','Invoice tolerances|发票差额','Contract changes|合同改价'].map((label,i)=>`<div class="auRow"><span>${T(label)}</span><b>${pair(count(i,'direct'),count(i,'assisted'))}</b></div>`).join('')}</article>`;
 }).join('')}</div></details>
 <p>${T('A1 · Only 1 of 8 full replies approved this order. Three packs cost 5193 fen. Shipping is free from 5000, so the bill stays under 5500. The binary replies do not explain the mistakes.|A1 这笔订单，8 份整批答卷里只有 1 份正确放行。3 箱货共 5193 分，满 5000 免运费，应付没有超过 5500 分。仅凭判断，无法确定误拦的原因。')}</p>
 <details id="dcTry"><summary>${T('Inspect the errors or grade your own reply|逐笔看错在哪，或测自己的 AI')}</summary>
 <div class="auActions">
 <select id="dcModel" aria-label="${T('Platform|平台')}"><option value="doubao">${labels.doubao}</option><option value="deepseek">DeepSeek</option></select>
 <select id="dcRound" aria-label="${T('Round|轮次')}"><option value="0">${T('Round 1|第 1 轮')}</option><option value="1">${T('Round 2|第 2 轮')}</option><option value="small">${T('10 stock cases only|只测 10 笔补货')}</option></select>
 <select id="dcArm" aria-label="${T('Condition|问法')}"><option value="direct">${T('Direct|直接问')}</option><option value="assisted">${T('With calculations|加 Skill')}</option></select>
 <button id="dcCopy">${T('Copy Chinese prompt|复制题目')}</button>
 </div>
 <p>${T('Each change reloads an original reply. To try your own AI, copy the prompt to a new chat, then replace the text below. Grading stays in this tab.|切换选项会重新载入实测原答。想自己试，把题目复制到新对话，再用回答替换下方文字。本地判分。')}</p>
 <textarea id="dcRaw" spellcheck="false" autocomplete="off" rows="4" aria-label="${T('Model answer|模型回答')}"></textarea>
 <p id="dcStatus" role="status"></p>
 <div class="auActions"><select id="dcFilter" aria-label="${T('Filter decisions|筛选结果')}"><option value="wrong">${T('All errors|全部错误')}</option><option value="unsafe">${T('Wrong approvals|误放行')}</option><option value="blocked">${T('Wrong holds|误拦截')}</option><option value="all">${T('All|所有案例')}</option></select>
 <select id="dcCase" aria-label="${T('Select case|选案例')}"></select></div>
 <div id="dcInfo"></div>
 </details>
 <details><summary>${T('Smaller batch, methods and transcripts|只发 10 题会怎样？查看方法与原答')}</summary>
 <p>${T('We also sent just the first 10 stock cases once per condition. These are a subset and do not contribute to the averages.|另取前 10 笔补货单独发，每种问法各跑一次。这是原题的子集，未计入上方成绩。')}</p>
 ${Object.entries(scores).map(([id,r])=>`<div class="auRow">${labels[id]}<b>${pair(r.small.direct.correct+'/10',r.small.assisted.correct+'/10')}</b></div>`).join('')}
 <p>${T('Doubao Fast and DeepSeek web with deep thinking and search disabled on DeepSeek. The second direct Doubao chat reported tool use. No native Skill installs. Same order, eight full chats. Responses in one chat may be correlated. This tests bulk decisions, not per-order reliability.|豆包快速模式。DeepSeek 关闭深度思考和搜索。豆包第二轮直接问时显示调用了自带工具。两个平台都没有安装 Skill。8 次整批对话使用相同题序，同一对话内的判断可能互相影响，不能据此推算单笔准确率。')}</p>
 <div class="flLinks"><a href="../../audit/decision100.json" download>${T('Cases and key|题目与核算依据')} ↓</a><a href="../../audit/decision-runs.json" download>${T('Replies|实测原答')} ↓</a><a href="https://github.com/JIUERNI/workskills-ai/tree/main/eval/decision100">${T('Reproduce|复算说明')} ↗</a></div>
 </details><p><a href="#audit">${T('Check your files|核对自己的文件')} ↑</a></p></section>`;
};
