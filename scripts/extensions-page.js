'use strict';
const ext=require('../docs/extensions');
const community=require('./community-panel');
const skillTests=require('./skill-choice-page');
const tested=new Set(require('../docs/data/skill-choice.json').runs.map(x=>'social-'+x.id));
const domestic=ext.list.filter(x=>x.social&&!['Reddit','YouTube','Hacker News','GitHub'].includes(x.social.platform));
module.exports=({page,L,T,lang,esc})=>{
 const options=values=>Object.entries(values).map(([k,v])=>'<option value="'+k+'">'+T(v)+'</option>').join('');
 const registry=ext.registry;
 const states={ok:'Source matched|来源吻合',pinned:'Earlier revision|旧版本',stale:'Refresh failed|更新失败',missing:'Not in current index|当前清单未收录',archived:'Archived|来源已归档',changed:'Update needs review|新版待复核',manual:'Editorial link|人工整理'};
 const monitor=registry.sources.map(s=>{
  const link='https://github.com/'+s.repo+(s.market?'/blob/':'/tree/')+s.revision+(s.market?'/'+s.market:'');
  const d=s.delta;
  const changes=d?' · +'+d.added+' / Δ'+d.changed+' / −'+d.removed:'';
  return `<li><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(s.repo)} ↗</a><span>${s.count}${changes} · ${T(s.status==='ok'?'Checked|已查':'Last good scan|沿用上次')} ${s.checked}</span></li>`;
 }).join('');
 const kinds={growth:'Rising project|增长项目',recommendation:'Creator pick|博主推荐',demo:'Demo|视频演示',author:'Creator post|作者分享',discussion:'Discussion|社区讨论'};
 const origin=x=>{
  if(!x.social)return '';
  const s=x.social,r=x.url.split('/').slice(3,5).join('/').toLowerCase();
  const current=community.watch.repos[r],p=community.watch.posts.find(y=>y.repo.toLowerCase()===r&&y.url===s.url);
  return `<div class="socialSource"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${T(s.platform)} · ${T(kinds[s.kind])} ↗</a>
  <time>${esc(p?.date||s.date)}</time><span>${T('Repo|仓库')} ★ ${(current?.stars??s.stars).toLocaleString('en-US')} · ${current?community.watch.date:s.checked||ext.social.checked}</span></div>`;
 };
 const rows=ext.list.map(x=>{
  const pluginFolder=x.url.replace('/blob/','/tree/').replace(/\/(?:\.(?:claude|cursor|codex)-plugin\/)?plugin\.json$/,'');
  const docs=x.url.endsWith('/plugin.json')?'<a target="_blank" rel="noopener noreferrer" href="'+esc(pluginFolder)+'">'+T('Plugin folder ↗|插件目录 ↗')+'</a>':'';
  const related=x.codexId?'<a href="../codex/#'+x.codexId+'">'+T('Example & terms|用法与许可')+'</a>':docs;
  const platform=x.agents.map(k=>T(ext.platforms[k])).join(' / ');
  const source=x.url.startsWith('https://github.com/')?x.url.split('/').slice(3,5).join('/')+' · '+x.url.split('/')[6].slice(0,8):new URL(x.url).hostname;
  const label=x.codexId?'Project ↗|原项目 ↗':x.url==='https://chatgpt.com/plugins'?'Search directory ↗|去目录查找 ↗':x.type==='guide'||x.type==='integration'?'Read guide ↗|查看教程 ↗':'View source ↗|查看来源 ↗';
  const a=x.audit,terms=a.licenseUrl||x.licenseUrl;
  const license=esc(a.license||L('Check terms|待核对'))+(a.scope==='repository'?T(' (repo)|（仓库）'):a.scope==='package'?T(' (package)|（目录）'):'');
  const ledger=['skill','plugin','integration'].includes(x.type)?`<details class="extLedger"><summary>${T('My usage & cost|我的试用与费用')} <small data-total>${T('No records|暂无记录')}</small></summary><div data-panel></div></details>`:'';
  return `<article id="${x.id}" data-type="${x.type}"${tested.has(x.id)?' data-tested':''}${domestic.includes(x)?' data-domestic':''}>
   <div class="cxBy"><span>${T(ext.types[x.type])}</span>${platform}</div>
   <h2>${T(x.headline)}</h2><b>${esc(x.name)}</b>
   <p class="cxNeeds">${T(x.needs)}</p>
   ${origin(x)}
   ${tested.has(x.id)?'<a class="scoreLink" href="?filter=tested#score-'+x.name+'">'+T('Before & after ↗|查看前后对照 ↗')+'</a>':''}
   <div class="extAudit"><span class="${x.review||a.state==='stale'?'extWarn':''}">${T(states[a.state])}</span> · ${a.version?esc(a.version)+' · ':''}${esc(source)}
   <br>${T('License|授权')} · ${terms?'<a href="'+esc(terms)+'" target="_blank" rel="noopener noreferrer">'+license+' ↗</a>':license}
   <br>${T('Costs|费用')} · ${T(x.billing)}${a.access?' '+T(a.access):''}</div>
   ${ledger}
   <div class="cxEnd">${related}<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${T(label)}</a><button data-anchor="${x.id}" type="button">${T('Copy link|复制链接')}</button></div>
  </article>`;
 }).join('\n');
 page(l=>l+'/extensions/',L('AI skills, plugins and integrations|AI 技能与插件'),
 L('Find skills and plugins by assistant, from DeepSeek and Claude Code to ChatGPT and Codex. Check requirements before using them.|按助手找 DeepSeek、Claude Code、ChatGPT、Codex 等平台的技能、插件和接入说明，先核对所需客户端与权限。'),
 `<div id="cxPage" class="extDirectory">
 ${module.exports.embed()}
 <a href="../../?lang=${lang}&amp;mode=work">← ${T('Back to home|返回首页')}</a>
 <h1>${T('Skills and plugins|技能与插件')}</h1>
 <p>${T('Choose an assistant or enter a task. Check which client you need before opening the source.|选常用助手，也可以直接搜任务。先看需要哪个客户端，再打开来源。')}</p>
 <div class="choiceLinks"><a href="?filter=domestic#extCount">${T('Chinese sources|国内博主推荐')} · ${domestic.length}</a><a href="?filter=tested#skill-tests">${T('Skill tests|热门技能实测')} · ${tested.size}</a></div>
 ${community.render({L,T,esc})}
 ${skillTests.render({T,esc})}
 <div class="socialIntro">
 <button id="socialButton" type="button" aria-pressed="false">${T('Community picks|社区选录')} · ${ext.social.items.length}</button>
 <span>${T('Some posts cover a whole collection. Repository stars do not measure individual results.|部分单项选自原帖介绍的工具包。仓库星数不代表单项实测效果。')}</span></div>
 <details class="extWatch"><summary>${T('Source monitor|收录动态')} · ${registry.sources.length} ${T('sources|个来源')} · ${registry.checked} UTC</summary>
 <p>${T('Counts include local entries awaiting review. External packages are skipped. Catalog checks do not confirm runtime compatibility. Other platforms use editorial links. Changes show additions, revisions and removals since the previous snapshot.|下方数字是各来源扫描到的本地条目数，含待审核项。跳转到外部仓库的插件暂不收录。来源吻合只代表索引一致，运行效果仍需试用。其余平台仅列编辑整理的入口。变化依次为新增、修改和移除。')}</p>
 <ul>${monitor}</ul><a href="../../data/extension-registry.json">${T('Download index|查看索引数据')} ↗</a></details>
 <div class="cxTabs">
 <select id="extAgent" aria-label="${T('Assistant|助手')}"><option value="">${T('All assistants|全部助手')}</option>${options(ext.platforms)}</select>
 <select id="extType" aria-label="${T('Type|类型')}"><option value="">${T('All types|全部类型')}</option>${options(ext.types)}</select>
 <select id="extFilter" aria-label="${T('Screen by|筛选')}">${options({all:'All entries|全部状态',social:'Community picks|社区选录',domestic:'Chinese sources|国内博主推荐',tested:'Skill tests|热门技能实测',added:'Reviewed additions|新收录',watch:'Tracked sources|自动跟踪',license:'License identified|有授权标识',review:'Needs review|待复核',mine:'Tried by me|我试过的'})}</select>
 <input id="cxQuery" type="search" maxlength="120" aria-label="${T('Find extensions|搜索扩展')}" placeholder="${T('Try code review or PDF|试试「会议纪要」或「代码审查」')}">
 <button id="extReset">${T('Reset|重置')}</button></div>
 <strong id="extCount" role="status"></strong>
 <p class="cxNote">${T('Source links only. Repository terms may differ from individual files. No verified bill means cost is unknown. Your logs stay in this browser.|本站只提供介绍与原链接。仓库授权不一定涵盖每个文件。没有账单时，费用未知。试用记录只存在本浏览器。')}</p>
 <p id="cxEmpty" hidden>${T('No matches. Change the filters or reset to see all assistants.|没有匹配项。换个筛选条件，或点「重置」查看全部。')}</p>
 <div class="cxGrid">${rows}</div></div>`,
 {'@type':'CollectionPage'},'<link rel="stylesheet" href="/workskills-ai/codex.css?v=7"><script defer src="/workskills-ai/codex-picks.js?v=2"></script><script defer src="/workskills-ai/extensions.js?v=3"></script><script defer src="/workskills-ai/extensions-page.js?v=5"></script>');
};
module.exports.embed=()=>'<script type="application/json" id="socialData">'+JSON.stringify(ext.social).replaceAll('<','\\u003c')+'</script>'+'<script type="application/json" id="extensionData">'+JSON.stringify(ext.registry).replaceAll('<','\\u003c')+'</script>';
