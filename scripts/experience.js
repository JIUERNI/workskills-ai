'use strict';
const exercises=require('../docs/experience-data'),posts=require('../docs/data/posts.json'),bookmarks=require('../docs/notebook');
module.exports=({page,L,T,lang,site,esc})=>{
 const base=site+lang+'/',href=id=>base+'experience/'+id+'/';
 const assets='<link rel="stylesheet" href="/workskills-ai/experience.css"><script defer src="/workskills-ai/notebook.js"></script><script defer src="/workskills-ai/studio/methods.js"></script><script defer src="/workskills-ai/experience-data.js"></script><script defer src="/workskills-ai/experience.js"></script><script defer src="/workskills-ai/studio/switch.js"></script><script defer src="/workskills-ai/experience-ui.js"></script>';
 const links=(id,mode)=>posts.filter(p=>p.topic===id).map(p=>{
  const row=bookmarks.clean({...p,label:id,mode});
  if(!row||p.url!==row.url||!/^\d{4}-\d\d-\d\d$/.test(p.date))throw Error('Invalid reference');
  return `<a class="sourceLink" rel="noopener noreferrer nofollow" target="_blank" href="${esc(p.url)}">${row.site==='Tieba'?T('Tieba|贴吧'):row.site==='Zhihu'?T('Zhihu|知乎'):row.site} · ${T(p.label)} ↗</a>`;
 }).join('');
 const field=(id,label,max,placeholder='')=>`<label>${T(label)}<input id="${id}" maxlength="${max}" placeholder="${T(placeholder)}"></label>`;
 const editor=`<section id="builder" class="reading">
 <h2>${T('Make a skill from your notes|把自己的经验做成技能')}</h2>
 <p>${T('Write in your own words. Each line or sentence becomes a step. Your notes stay in this tab.|用自己的话写，一行或一句就是一步。笔记只在本页处理，关掉前记得下载。')}</p>
 <form id="experienceForm">
 <div class="fields">${field('cardTitle','Skill name|技能名称',80)}${field('equipment','What you need|需要什么',180)}</div>
 ${field('situation','When to use it|什么时候用',250)}
 <label>${T('What did you do?|你是怎么做的？')}<textarea id="notes" rows="5" maxlength="3200"></textarea></label>
 ${field('criterion','How to check it worked|怎样算做成了',250)}
 ${field('credit','Optional · Tieba, Zhihu, Microsoft or Apple Support|出处链接（选填，支持知乎、贴吧、微软及苹果帮助页）',1000,'https://…')}
 <div class="actions"><button class="primary" type="submit">${T('Make my card →|生成技能卡 →')}</button><button id="fillExample" type="button">${T('Use an example|填入示例')}</button></div>
 <small>${T('Only use material you can share. Links are for attribution. No posts are downloaded.|只用自己的经验或获准使用的内容。链接用来标注出处，不读取原帖。')}</small>
 </form><p id="formStatus" role="status"></p>
 <section id="resultCard" hidden><h2 id="resultName"></h2><p id="resultScene"></p><p id="resultTools"></p><ol id="resultSteps"></ol><p id="resultCheck"></p>
 <a class="link" id="resultCredit" target="_blank" rel="noreferrer"></a>
 <div class="actions"><button class="primary" id="exportSkill">${T('Download SKILL.md|下载 SKILL.md')}</button><button id="copyCard">${T('Copy card|复制技能卡')}</button></div>
 <p id="installTip"></p></section></section>`;
 const tile=(id,x)=>`<a data-kind="${x.mode}" class="sampleCard" href="${href(id)}"><svg aria-hidden="true"><use href="/workskills-ai/studio/icons.svg#i${x.icon}"/></svg><span><strong>${T(x.title)}</strong><span>${T(x.scene)}</span></span><b>→</b></a>`;
 page(l=>l+'/experience/',L('Turn experience into a reusable skill|经验变技能 · 免费生成 SKILL.md'),L('Turn your notes into a checklist, a test and an agent skill. Browse original exercises and links to Tieba and Zhihu.|把自己的做法整理成步骤、工具和验收清单，免费下载 SKILL.md。浏览原创练习与贴吧、知乎原帖索引。'),
 `<div class="practicePage" id="hub"><section id="practiceStart"><div class="practiceIntro"><div><h1>${T('Pass on a useful trick|把你的拿手活，教给下一位')}</h1><p>${T('Pick an example or make a skill in your own words.|先试一张三步练习卡，或者写下你自己的做法。')}</p><a class="button primary" href="#builder">${T('Start writing ↓|写我的经验 ↓')}</a></div><img width="250" height="156" src="/workskills-ai/studio/companion.svg" alt=""></div>
 <div class="sampleGrid">${Object.entries(exercises).map(([id,x])=>tile(id,x)).join('')}</div></section>
 <details class="reading" id="references"><summary>${T('Explore original sources|查看参考资料')} · ${posts.length} ${T('links across both spaces|条（两区合计）')}</summary><h2>${T('Further reading|值得一读')}</h2><p>${T('We check links for concrete, useful steps. Some sources require sign-in.|只选有具体做法的资料，点击回原站。部分来源需登录。')}</p>
 ${Object.entries(require('./source-topics')).filter(([id])=>posts.some(p=>p.topic===id)).map(([id,x])=>`<div class="postLine" data-kind="${x.mode}"><b>${T(x.title)}</b>${links(id,x.mode)}</div>`).join('')}</details>
 ${editor}</div>`,{'@type':'WebApplication',applicationCategory:'ProductivityApplication'},assets);
 for(const [id,x] of Object.entries(exercises)){
  const next=x.next.startsWith('?')?site+x.next+'&amp;lang='+lang:base+x.next;
  page(l=>l+'/experience/'+id+'/',L(x.title)+' · '+L('Three steps|三步练习'),L(x.scene)+' '+L(x.check),
  `<div class="practicePage" id="practice" data-id="${id}" data-kind="${x.mode}">
  <a class="link" href="${base}experience/?mode=${x.mode}">← ${T('More exercises|更多练习')}</a>
  <section class="practiceIntro"><div><h1>${T(x.title)}</h1><p>${T(x.scene)}</p><b>${T('You need · |准备好 · ')}${T(x.tools)}</b></div><svg aria-hidden="true"><use href="/workskills-ai/studio/icons.svg#i${x.icon}"/></svg></section>
  <section class="reading" id="practiceSteps"><div class="flex"><h2>${T('Try it now|跟着做一遍')}</h2><strong id="progress" role="status">0 / 3</strong></div>
  ${x.steps.map(s=>`<label><input type="checkbox"><span>${T(s)}</span></label>`).join('')}
  <div class="checkNote"><b>${T('Did it work?|做完检查一下')}</b><p>${T(x.check)}</p></div>
  <div class="actions"><a class="button primary" href="#builder" id="adapt">${T('Make it mine ↓|改成我的技能 ↓')}</a><a class="button" href="/workskills-ai/share/${lang}-${id}.png" download="workskills-${lang}-${id}.png" id="poster">${T('Save QR card ↓|保存扫码练习卡 ↓')}</a><button id="inviteFriend">${T('Copy a challenge link|复制练习链接')}</button><a class="link" href="${next}">${T(x.action)} →</a></div>
  <small>${T('Progress stays on this device. Shared cards only contain the original exercise.|进度留在本机，分享卡片只含本站原始练习，不含笔记。')}</small>
  <div class="sourceList">${T('WorkSkills AI · Original exercise|本站原创练习')} ${links(id,x.mode)}</div></section>
  <section class="reading" id="responses"><h2>${T('How did it go?|试下来怎么样？')}</h2><p id="responseStats" role="status"></p>
  <div class="actions"><a class="button" id="worked" target="_blank" rel="noreferrer">${T('Worked ↗|做到了 ↗')}</a><a class="button" id="stuck" target="_blank" rel="noreferrer">${T('Got stuck ↗|卡住了 ↗')}</a></div>
  <small>${T('Feedback opens a public GitHub draft. Your notes are never included.|点击后到 GitHub 确认公开反馈。不会附上你写的笔记。')}</small></section>
  ${editor}</div>`,{'@type':'HowTo',step:x.steps.map(s=>({'@type':'HowToStep',text:L(s)}))},assets);
 }
};
