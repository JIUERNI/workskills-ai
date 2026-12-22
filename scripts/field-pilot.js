'use strict';
const score=require('../docs/field/score');
const pack=require('../docs/field/cases.json');
const [web]=score.read(require('../docs/field/doubao-pilot.json'),pack,true);
const [deep]=score.read(require('../docs/field/deepseek-pilot.json'),pack,true);
const local=['llama','ort'].flatMap(name=>score.read(require('../docs/field/'+name+'.json'),pack));
// Freeze this pilot's question set. Never compare partial web results with full local totals.
const cases=['F001','F015','F090'].map(id=>({
 ...pack.cases.find(c=>c.id===id),rows:pack.rows.filter(q=>q.caseId===id)
}));
if(deep.byId.size!==12||[...web.byId.keys()].some(id=>!deep.byId.has(id))||web.byId.size!==12||cases.some(c=>c.rows.length!==4||c.rows.some(q=>!web.byId.has(q.id))))throw Error('Incomplete Doubao pilot');
module.exports=(T,file)=>{
 const labels=['Compare full packs|整箱比价','Match order lines|核对订单行','Check zero impressions|零曝光怎么算'];
 const rows=[web,deep,...local].map(run=>{
  const s=score.compare(cases,run);
  const name=run===web?T('Doubao · Fast|豆包 · 快速'):run===deep?T('DeepSeek · Standard|DeepSeek · 普通'):T(run.model.replace('-Instruct','')+' · '+run.runtime.split(' ')[0]);
  return `<tr><th scope="row">${name}</th>${[s.direct,s.checklist].map(m=>`<td><b>${m.correct}/${m.total}</b><small>${m.both}/${m.complete} ${T('pairs|组全对')}</small></td>`).join('')}</tr>`;
 });
 return `<section class="flStart" id="doubao" aria-labelledby="pilotTitle">
 <div class="flStartHead"><h2 id="pilotTitle">${T('Doubao and DeepSeek on the same questions|豆包和 DeepSeek 同题实测')}</h2><small>${web.completed.slice(0,10)} · ${T('3 of 100 cases|抽测 3 / 100 例')}</small></div>
 <p>${T('Doubao scored 6/6 and DeepSeek 4/6 in both rounds. DeepSeek missed the 24-unit quote and the zero-click rate with 100 impressions. The checklist is a short prompt only.|豆包两轮都是 6/6，DeepSeek 两轮都是 4/6，错在 24 件比价和有曝光但零点击两题。这组只加了一句复核提示，没有运行 Skill。')}</p>
 <table><caption>${T('Same six questions per column. A pair passes only if both answers are correct.|每列都是相同的 6 题。每组两题都答对才算通过。')}</caption>
 <thead><tr><th scope="col">${T('Setup|测试对象')}</th><th scope="col">${T('Direct|直接问')}</th><th scope="col">${T('Checklist|加清单')}</th></tr></thead>
 <tbody>${rows.join('')}</tbody></table>
 <p class="flNote">${T('One new chat per prompt. DeepSeek used standard mode with deep thinking and smart search off. A tool notice appeared on the direct 25-unit question. Model version, latency and token usage are unknown. This small sample cannot rank platforms.|每题单独开新对话，测一次。DeepSeek 关闭深度思考和智能搜索。直接问 25 件那题时，豆包显示「已使用相关工具」。底层模型版本、耗时和用量未知。样本小，不做平台排名。')}</p>
 <div class="flLinks"><b>${T('Try a pair|自己试一组')}</b>${cases.map((c,i)=>`<button type="button" data-pilot-case="${c.id}" hidden>${T(labels[i])}</button>`).join('')}
 ${file('doubao-pilot.json','Doubao answers|豆包答卷')}${file('deepseek-pilot.json','DeepSeek answers|DeepSeek 答卷')}</div></section>`;
};
