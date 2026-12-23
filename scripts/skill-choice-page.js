'use strict';
const fs=require('node:fs'),path=require('node:path');
const {sets,extra,grade,tasks,digest}=require('../eval/skill-choice');
const models=require('../eval/models.json');
const writing=require('../eval/skill-writing');
const picks=require('../docs/data/social-picks.json').items;
const output=path.resolve(__dirname,'../docs/data/skill-choice.json');
const runtimes=['llama.cpp b13566','KoboldCpp 1.127'];
function score(files){
 const out=[];
 for(const file of files){
  const suite=[sets,extra].find(xs=>digest(JSON.stringify(xs))===file.questions);
  if(!suite||!runtimes.includes(file.runtime)||file.version!=='skill-choice-v2'||file.runs.length!==models.length)throw Error('Unknown suite or runtime');
  const rows=tasks(suite.map(()=>''),suite);
  suite.forEach(([id],idx)=>{
   if(file.sources[idx]!==picks.find(x=>x.name===id).url)throw Error('Skill version mismatch');
   const lines=models.map(({name,sha})=>{
    const run=file.runs.find(x=>x.model===name&&x.sha===sha);
    if(!run||!Number.isFinite(Date.parse(run.completed)))throw Error('Model identity');
    return {model:name,before:grade(rows,run.answers,id,false),after:grade(rows,run.answers,id,true)};
   });
   out.push({id,runtime:file.runtime,lines});
  });
 }
 if(out.length!==10||new Set(out.map(x=>x.runtime+x.id)).size!==10)throw Error('Missing or duplicate run');
 return out;
}
function publish(dir){
 const [pilot,...reports]=['choice','choice2','kobold','llama-cn','kobold-cn'].map(n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'))));
 if(pilot.version!=='skill-choice-v1'||pilot.questions!==digest(JSON.stringify(sets)))throw Error('Invalid pilot');
 for(const r of [pilot,...reports])r.runtime??=runtimes[0];
 const runs=score(reports);
 const time=reports.flatMap(f=>f.runs.map(r=>r.completed)).sort().at(-1);
 const generated=['write1','write2'].map(n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'))));
 for(const g of generated)for(const x of g.results){
  x.initialPass=x.ok;
  x.ok=writing.pass(x.i,x.text);
 }
 const data={date:time.slice(0,10),runs,reports,pilot,generated};
 fs.writeFileSync(output,JSON.stringify(data)+'\n');
}
function render({T,esc}){
 const data=JSON.parse(fs.readFileSync(output));
 const names=['Interface decisions|界面设计','Plain language|去套话','Progress reports|进度简报','Xiaohongshu review|小红书发布检查','Website copy|网页文案'];
 const sums=xs=>xs.reduce((acc,x)=>acc+x,0);
 const labels=['Direct|直接写','speak-plainly','taste-copywriting'];
 const writingRows=data.generated.map(g=>`<div class="choiceRuntime"><b>${esc(g.runtime)}</b>${writing.variants.map((v,i)=>{
  const list=g.results.filter(x=>x.variant===v);
  return `<div><span>${T(labels[i])}</span><strong>${list.filter(x=>x.ok).length} / ${list.length}</strong></div>`;
 }).join('')}</div>`).join('');
 const example=data.generated[0].results.find(x=>x.i===5&&x.variant==='taste-copywriting');
 const entries=[...sets,...extra].map(([id],i)=>{
  const rows=data.runs.filter(x=>x.id===id);
  const all=rows.flatMap(x=>x.lines);
  const up=all.filter(x=>x.after.stable>x.before.stable).length;
  const down=all.filter(x=>x.after.stable<x.before.stable).length;
  const total=k=>sums(all.map(x=>x[k].stable));
  const detail=rows.map(({runtime,lines})=>`<div class="choiceRuntime"><b>${esc(runtime)}</b>
  ${lines.map(({model,before:a,after:b})=>`<div><span>${esc(model.split('-Instruct')[0])}</span><strong>${a.stable} → ${b.stable} / 8</strong>
   <small>${T('Correct|答对')} ${a.correct} → ${b.correct} / 16 · ${T('Median|耗时中位数')} ${a.medianMs} → ${b.medianMs} ms</small></div>`).join('')}</div>`).join('');
  return `<details id="score-${id}" class="choiceScore"><summary>${T(names[i])} <strong>${total('before')} → ${total('after')} / 48</strong></summary>
   <p>${T('Improved|变好')} ${up} · ${T('Tied|持平')} ${6-up-down} · ${T('Declined|变差')} ${down}</p>${detail}
   <a href="#social-${id}">${esc(id)} ↗</a></details>`;
 }).join('');
 return `<section class="trendPanel choicePanel" id="skill-tests">
 <div class="trendTitle"><b>${T('Did the skill help?|加了技能，表现更好吗？')}</b><a href="../../data/skill-choice.json">${data.date} UTC ↗</a></div>
 <details class="choiceScore" open><summary>${T('Writing test · six short notices|实际写作 · 6 条网页提示')}</summary>
 <p>${T('Qwen2.5 1.5B wrote each notice three ways. We checked key facts and the 32-character limit.|千问 1.5B 每条写三版，检查关键条件和 32 字限制。两端输出相同，分开计分。')}</p>
 ${writingRows}
 <p>${T('The copywriting version omitted what happens after the trial. We tightened this check and rescored every draft.|网页文案技能写成了“')}${esc(example.text)}${T(' The automatic check now requires the post-trial condition.|” 初版评分漏掉了“结束后不会自动扣费”这个条件。已统一复核，原始判分也保留在数据里。')}</p>
 <a href="https://github.com/JIUERNI/workskills-ai/blob/main/eval/skill-writing.js">${T('Writing tasks and checks ↗|查看写作题和判分规则 ↗')}</a></details>
 <b>${T('A/B decisions|选择题对照')}</b>
 <p>${T('Direct → with rules. Each task must pass with both option orders. Open a row for timing and results by model.|直接回答 → 加入规则。每道题交换选项再问一次，两次都对才算通过。点开看模型和耗时。')}</p>
 ${entries}
 <details class="choiceHelp"><summary>${T('Scope and reproducibility|测了什么？怎么复测？')}</summary>
 <p>${T('Two local inference platforms × three small models × eight Chinese decisions per skill. Each of the 48 pairs runs with and without rules. No paid API. Hardware costs excluded.|2 个本地推理平台 × 3 个小模型 × 每项 8 道中文选择题。共 48 组，分别测有无规则。未调用付费 API，未计设备成本。')}</p>
 <p>${T('The first three use selected rule sections. The last two use the complete SKILL.md. No native plugin, external tools, generated pages or real publishing were tested. The engines share underlying technology. Small differences need more testing.|前三项读取指定规则段，后两项读取完整 SKILL.md。没有安装插件、调用外部工具、生成网页或实际发帖。两套推理平台有共同技术基础，小幅差异还需更多样本。')}</p>
 <p>${T('960 A/B judgments. A separate 288-answer Yes/No pilot showed position bias and is excluded. Raw data uses Y for A and N for B.|正式对照共 960 次判断。另有 288 次英文是非题预试，位置偏差明显，单独保留。原始数据中 Y 对应 A，N 对应 B。')}</p>
 <a href="https://github.com/JIUERNI/workskills-ai/blob/main/eval/skill-choice.js">${T('Cases and grading ↗|查看题目和计分规则 ↗')}</a></details></section>`;
}
module.exports={score,render};
if(require.main===module)publish(process.argv[2]);
