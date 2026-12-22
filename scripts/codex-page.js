'use strict';
const {list}=require('../docs/codex-picks');
module.exports=({page,L,T})=>{
 const cards=list.map((x,i)=>{
  const plugin=x.type==='plugin';
  const fromRoot=!x.url.split('/tree/')[1].includes('/');
  const license=x.licenseUrl?
   `<a href="${x.licenseUrl}" target="_blank" rel="noopener noreferrer">${x.license} ↗</a>`:
   plugin?T('Check marketplace terms|查看插件目录中的使用条款'):T('License unclear|许可未明确');
  const ask=plugin?
   L('Look for |请在 Codex 插件目录中查找 ')+x.name+L(' in the Codex plugin directory. Verify the publisher and required permissions before installing. Do not connect external accounts.|，安装前核对发布者和所需权限，不连接外部账号。'):
   L('Review the skill at |请检查这个 Skill 的来源 ')+x.url+' '+(fromRoot?L('Use the repository root as the skill folder. |以仓库根目录为技能目录。'):'')+L('Install as |安装名称为 ')+x.id+L('. Retain the license and attribution. Keep existing files and leave automatic hooks off.|，保留许可证和署名，不覆盖已有文件，不启用自动钩子。')+(x.id==='deep-research'?L(' Use public sources only. Disable automatic archiving.|只查公开资料，关闭自动存档。'):'');
  const install=x.sourceOnly?`<span class="cxCaution">${T('Check permission first|请先核对授权')}</span>`:
   `<span id="install-${i}" hidden>${ask}</span><button data-copy="install-${i}">${plugin?T('Copy lookup request|复制查找请求'):T('Copy install request|复制安装请求')}</button>`;
  return `<article id="${x.id}" data-type="${x.type}">
   <div class="cxBy"><span>${plugin?T('Plugin|插件'):'Skill'}</span> ${x.name}</div>
   <h2>${T(x.headline)}</h2><p>${T(x.summary)}</p>
   <div class="cxNeeds">${T(x.needs)}</div>
   <div class="cxLicense">${x.repo.split('/')[0]} · ${license}</div>
   <details><summary>${T('How to use it|怎么用')}</summary>
    <p id="ask-${i}">${T(x.example)}</p>
    <button data-copy="ask-${i}">${T('Copy example|复制示例')}</button>
   </details>
   <div class="cxEnd"><a href="${x.url}" target="_blank" rel="noopener noreferrer">${T('Source|查看原项目')} ↗</a>${install}</div>
  </article>`;
 }).join('');
 const skills=list.filter(x=>x.type==='skill').length;
 page(l=>l+'/codex/',L('Codex skills and plugins|Codex 技能和插件'),L('Find skills for critical thinking, research, design and verification. Check sources, licenses and examples.|按任务找独立思考、自我反驳、深度研究、审美设计和主动纠错工具，查看来源、授权和用法。'),`
 <div id="cxPage">
  <a href="../../?mode=work&amp;lang=${L('en|zh')}">← ${T('Skill library|返回技能库')}</a>
  <h1>${T('Codex skills and plugins|Codex 技能和插件')}</h1>
  <a href="../extensions/">${T('Explore other assistants →|查看其他助手的技能与插件 →')}</a>
  <p>${T('Pick a task, check the source and try an example in Codex after installation.|选一件想做的事，核对来源和权限。安装后，展开“怎么用”就能复制示例。')}</p>
  <p class="cxNote">${T('This directory links to original projects. Check terms before commercial use. Model usage and external services may cost extra. Not individually benchmarked.|本站提供介绍和原项目链接。商用前请查看许可。模型和外部服务可能收费，条目未逐项实测。')}</p>
  <div class="cxTabs" role="group" aria-label="${T('Type|类型')}">
  <button data-kind="all" aria-pressed="true">${T('All|全部')} ${list.length}</button>
  <button data-kind="skill" aria-pressed="false">Skill ${skills}</button>
  <button data-kind="plugin" aria-pressed="false">${T('Plugins|插件')} ${list.length-skills}</button>
  <label class="cxSearch"><input type="search" id="cxQuery" aria-label="${T('Find a task|搜索任务')}" placeholder="${T('Try research or design|搜索任务，比如「找反例」')}"></label></div>
  <p id="cxEmpty" role="status" hidden>${T('No matches in this view. Try a shorter phrase or switch to All.|没找到。试试缩短关键词，或切换到“全部”。')}</p>
  <div class="cxGrid">${cards}</div>
 </div>`,{'@type':'CollectionPage'},'<link rel="stylesheet" href="/workskills-ai/codex.css?v=2"><script defer src="/workskills-ai/codex-picks.js?v=2"></script><script defer src="/workskills-ai/codex-page.js?v=2"></script>');
};
