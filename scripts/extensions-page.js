'use strict';
const ext=require('../docs/extensions');
module.exports=({page,L,T,lang,esc})=>{
 const options=values=>Object.entries(values).map(([k,v])=>'<option value="'+k+'">'+T(v)+'</option>').join('');
 const rows=ext.list.map(x=>{
  const pluginFolder=x.url.replace('/blob/','/tree/').replace(/\/\.(claude|cursor)-plugin\/plugin\.json$/,'');
  const docs=x.url.endsWith('/plugin.json')?'<a target="_blank" rel="noopener noreferrer" href="'+esc(pluginFolder)+'">'+T('Plugin folder ↗|插件目录 ↗')+'</a>':'';
  const related=x.codexId?'<a href="../codex/#'+x.codexId+'">'+T('Example & terms|用法与许可')+'</a>':docs;
  const platform=x.agents.map(k=>T(ext.platforms[k])).join(' / ');
  const source=x.url.startsWith('https://github.com/')?x.url.split('/').slice(3,5).join('/')+' · '+x.url.split('/')[6].slice(0,8):new URL(x.url).hostname;
  const label=x.codexId?'Project ↗|原项目 ↗':x.url==='https://chatgpt.com/plugins'?'Search directory ↗|去目录查找 ↗':x.type==='guide'||x.type==='integration'?'Read guide ↗|查看教程 ↗':'View source ↗|查看来源 ↗';
  return `<article id="${x.id}" data-type="${x.type}">
   <div class="cxBy"><span>${T(ext.types[x.type])}</span>${platform}</div>
   <h2>${T(x.headline)}</h2><b>${esc(x.name)}</b>
   <p class="cxNeeds">${T(x.needs)}</p>
   <div class="cxLicense">${esc(source)}</div>
   <div class="cxEnd">${related}<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${T(label)}</a><button data-anchor="${x.id}" type="button">${T('Copy link|复制链接')}</button></div>
  </article>`;
 }).join('\n');
 page(l=>l+'/extensions/',L('AI skills, plugins and integrations|AI 技能与插件'),
 L('Find skills and plugins by assistant, from DeepSeek and Claude Code to ChatGPT and Codex. Check requirements before using them.|按助手找 DeepSeek、Claude Code、ChatGPT、Codex 等平台的技能、插件和接入说明，先核对所需客户端与权限。'),
 `<div id="cxPage" class="extDirectory">
 <a href="../../?lang=${lang}&amp;mode=work">← ${T('Back to home|返回首页')}</a>
 <h1>${T('Skills and plugins|技能与插件')}</h1>
 <p>${T('Choose an assistant or enter a task. Check which client you need before opening the source.|选常用助手，也可以直接搜任务。先看需要哪个客户端，再打开来源。')}</p>
 <div class="cxTabs">
 <select id="extAgent" aria-label="${T('Assistant|助手')}"><option value="">${T('All assistants|全部助手')}</option>${options(ext.platforms)}</select>
 <select id="extType" aria-label="${T('Type|类型')}"><option value="">${T('All types|全部类型')}</option>${options(ext.types)}</select>
 <input id="cxQuery" type="search" maxlength="120" aria-label="${T('Find extensions|搜索扩展')}" placeholder="${T('Try code review or PDF|试试「会议纪要」或「代码审查」')}">
 <button id="extReset">${T('Reset|重置')}</button></div>
 <strong id="extCount" role="status"></strong>
 <p class="cxNote">${T('Source links only. Guides are listed separately. Check access, licensing and costs. Entries have not all been run here.|本站只提供介绍和原链接，教程单独计数。尚未逐项实测，使用前请核对授权、权限和费用。')}</p>
 <p id="cxEmpty" hidden>${T('No matches. Change the filters or reset to see all assistants.|没有匹配项。换个筛选条件，或点「重置」查看全部。')}</p>
 <div class="cxGrid">${rows}</div></div>`,
 {'@type':'CollectionPage'},'<link rel="stylesheet" href="/workskills-ai/codex.css?v=3"><script defer src="/workskills-ai/codex-picks.js?v=2"></script><script defer src="/workskills-ai/extensions.js?v=1"></script><script defer src="/workskills-ai/extensions-page.js?v=1"></script>');
};
