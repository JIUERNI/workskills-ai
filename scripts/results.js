'use strict';
const {short}=require('../eval/database');
const gh='https://github.com/JIUERNI/workskills-ai';
const names=['Order matching|采购回单','Price checks|报价复算','Inventory|库存核对','First response|客服响应','Ad clicks|广告点击'];
module.exports=(info,t)=>{
 const opts=(values,fn)=>values.map((id,i)=>`<option value="${id}">${fn(id,i)}</option>`).join('');
 const skill=id=>t(info.skills[id].name);
 const cases=info.results.filter(x=>x.mode!=='direct');
 const cards=cases.map(x=>{
  const raw=info.results.find(y=>y.mode==='direct'&&y.job===x.job&&y.model===x.model);
  const rate=z=>100*z.correct/z.total;
  const signed=x.correct-raw.correct;
  return `<div class="comparison" data-job="${x.job}" data-model="${x.model}" data-skill="${x.mode}">
  <div><span class="domain">${t(names[info.jobs.indexOf(x.job)])}</span><h3><a href="../skills/${x.mode}/">${skill(x.mode)} ↗</a></h3><span>${short(x.model)}</span></div>
  <div class="rates">${[raw,x].map((z,i)=>`<div><span>${i?t('Skill|技能'):t('Raw|原表')}</span><div><i style="width:${rate(z)}%"></i></div><b>${z.correct}/${z.total}</b></div>`).join('')}</div>
  <div><strong class="${signed<0?'wrong':signed>0?'right':''}">${signed>0?'+':''}${signed} ${t('correct|题')}</strong><br>${t('Fixed |改对 ')}${x.gains} · ${t('Lost |改错 ')}${x.losses}<br>${t('Yes |答是 ')}${x.yes}/${x.total} · ${x.p50ms} ms</div>
  <div>${x.recommended?`<b class="r2">${t('Worth trying|推荐试用')}</b>`:t('Below threshold|暂未达标')}<br><button class="link inspect">${t('View answers →|看逐题结果 →')}</button></div></div>`;
 }).join('');
 return `<div class="kicker">WORKSKILLS &nbsp; / &nbsp; BENCHMARKS &nbsp; · &nbsp; ${info.through}</div>
 ${require('./effect-panel')(t)}
 <h2>${t('Which skill helps your model?|给你的模型加个技能，会更准吗？')}</h2>
 <p class="introtext">${t('Compare answers to identical questions with raw data and with a skill. Pick a task or model to see what changed.|同一道题，先看模型直接读表的成绩，再看它读完技能脚本的输出能答对多少。选个场景，就能逐题对照输入和回答。')}</p>
 <div class="actions"><a class="button primary" href="../field-test/">${t('Field 100 · Compare two inference engines →|100 个行业案例 · 看跨平台对照 →')}</a></div>
 <div class="numbersDB">${[ [info.count,'Answers|次判断'],[info.models.length,'Local models|个本地模型'],[Object.keys(info.skills).length,'Skills tested|个已测技能'],[info.jobs.length,'Workflows|种工作场景'] ].map(([v,s])=>`<div><strong>${v}</strong> ${t(s)}</div>`).join('')}</div>
 <div class="filtersDB"><label>${t('Task|工作场景')}<select id="job"><option value="">${t('All tasks|全部场景')}</option>${opts(info.jobs,(_,i)=>t(names[i]))}</select></label>
 <label>${t('Model|模型')}<select id="model"><option value="">${t('All models|全部模型')}</option>${opts(info.models,short)}</select></label>
 <label>${t('Skill|技能')}<select id="skill"><option value="">${t('All skills|全部技能')}</option>${opts(Object.keys(info.skills),skill)}</select></label>
 <button id="clear">${t('Reset|重置')}</button><button id="shareDB">${t('Copy filtered link|复制筛选链接')}</button></div>
 <p class="muted" id="totalDB" role="status"></p>
 <div id="scoresDB">${cards}</div>
 <dialog id="casesDB"><form method="dialog"><button aria-label="Close">×</button></form><h2 id="dbTitle"></h2><div id="detailsDB"></div></dialog>
 <section class="reading"><h2>${t('How to read these numbers|这些数字怎么看？')}</h2>
 <p>${t('Each task has equal numbers of true and false claims. Answering Yes every time gets 50%. Fixed and lost count changes against the same raw inputs. Time is median local model request latency after warm-up, excluding the helper script.|真假题各一半。全答“是”也能拿到 50%。改对和改错都按同一道原题计算。耗时是预热后单次本地模型请求的中位数，不含核对脚本的时间。')}</p>
 <p>${t('A suggestion requires at least 16 claims, 75% accuracy, at least two extra correct answers and zero invalid answers on this model. Treat it as a starting point. We use synthetic tasks, English questions and forced Yes or No responses. A script runs automatically, so this does not measure independent tool use.|同一模型至少做 16 题，答对 75% 以上，比读原表多答对至少两题，且没有无效回答，才标记推荐试用。题目是模拟数据，英文提问，答案限 Yes 或 No。脚本由程序自动运行，没测模型能否自己选用工具。')}</p>
 <p>${t('Row brief labels the original values. Specialized scripts perform the calculations. Both differ from raw CSV. Compare within a task. Order Check uses the earlier PO Verdict suite.|逐行整理只给数值补上字段名，专用脚本还会先做计算。请在同一场景内比较。采购回单沿用上一版 PO Verdict 题库。')}</p>
 <div class="actions"><a class="button primary" href="${gh}/releases/download/v0.4.0/workskills-v1.sqlite">${t('SQLite snapshot · v0.4.0|下载 SQLite 快照 · v0.4.0')}</a><a class="button" href="../../data/summary.json" download>${t('Latest JSON|最新汇总 JSON')}</a><a class="button" href="${gh}/tree/main/eval">${t('Method & runs ↗|方法与原始记录 ↗')}</a></div></section>
 <div class="actions"><a class="button" href="../model-benchmark/#play">${t('Try three questions|我也来答三题')}</a><a class="button" href="${gh}/issues/new?template=trial.md">${t('Suggest a test case ↗|提供一道模拟题 ↗')}</a></div>`;
};
