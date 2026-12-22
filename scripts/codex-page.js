'use strict';
const {list}=require('../docs/codex-picks');
module.exports=({page,L,T})=>{
 const cards=list.map((x,i)=>{
  const plugin=x.type==='plugin';
  const fromRoot=!x.url.split('/tree/')[1].includes('/');
  const ask=plugin?
   L('Look for |请在 Codex 插件目录中查找 ')+x.name+L(' in the Codex plugin directory. Verify the publisher and required permissions before installing. Do not connect external accounts.|，安装前核对发布者和所需权限，不连接外部账号。'):
   L('Review the skill at |请检查这个 Skill 的来源 ')+x.url+' '+(fromRoot?L('Use the repository root as the skill folder. |以仓库根目录为技能目录。'):'')+L('Install as |安装名称为 ')+x.id+L('. Keep existing files and leave automatic hooks off.|，保留已有文件，不启用自动钩子。');
  return `<article id="${x.id}" data-type="${x.type}">
   <div class="cxBy"><span>${plugin?T('Plugin|插件'):'Skill'}</span> ${x.name}</div>
   <h2>${T(x.headline)}</h2><p>${T(x.summary)}</p>
   <div class="cxNeeds">${T(x.needs)}</div>
   <details><summary>${T('How to use it|怎么用')}</summary>
    <p id="ask-${i}">${T(x.example)}</p>
    <button data-copy="ask-${i}">${T('Copy example|复制示例')}</button>
   </details>
   <div class="cxEnd"><a href="${x.url}" target="_blank" rel="noopener noreferrer">${T('Source|查看原项目')} ↗</a><span id="install-${i}" hidden>${ask}</span>
    <button data-copy="install-${i}">${T('Copy install request|复制安装请求')}</button></div>
  </article>`;
 }).join('');
 const skills=list.filter(x=>x.type==='skill').length;
 page(l=>l+'/codex/',L('Codex skills and plugins|Codex 技能和插件'),L('Tools for natural writing, long tasks, debugging and design. See requirements, source links and examples.|找中文去 AI 味、长篇写作、跨对话接续和开发调试工具，查看使用条件、原项目和示例。'),`
 <div id="cxPage">
  <a href="../../?mode=work&amp;lang=${L('en|zh')}">← ${T('Skill library|返回技能库')}</a>
  <h1>${T('Codex skills and plugins|Codex 技能和插件')}</h1>
  <p>${T('Pick a task. Copy the install request into Codex and review permissions. Once installed, try the example.|先找你想做的事。把安装请求粘贴给 Codex，核对权限后再安装。装好后展开“怎么用”试一下。')}</p>
  <p class="cxNote">${T('All examples can start with local materials. Codex usage and optional services may cost extra. Curated from documentation, not individually benchmarked.|这些示例可以先用本地材料试。Codex 用量和外接服务可能收费。按公开资料选编，未逐项实测。')}</p>
  <div class="cxTabs" role="group" aria-label="${T('Type|类型')}">
  <button data-kind="all" aria-pressed="true">${T('All|全部')} ${list.length}</button>
  <button data-kind="skill" aria-pressed="false">Skill ${skills}</button>
  <button data-kind="plugin" aria-pressed="false">${T('Plugins|插件')} ${list.length-skills}</button></div>
  <div class="cxGrid">${cards}</div>
 </div>`,{'@type':'CollectionPage'},'<link rel="stylesheet" href="/workskills-ai/codex.css"><script defer src="/workskills-ai/codex-page.js"></script>');
};
