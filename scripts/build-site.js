'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../docs');
const curated=require('../docs/catalog'),feed=require('../docs/discovery.json');
const examples=require('./acceptance.json');
const suite=require('../docs/bench/suite'),checker=require('../docs/bench/check-v0.1.0');
const scores=suite.grade(suite.predict(checker));
const items=[...curated,...feed.skills];
const site='https://jiuerni.github.io/workskills-ai/',gh='https://github.com/JIUERNI/workskills-ai';
const urls=new Set();
require('../eval/field/export')();
write('audit/tools.js',require('./audit-tools')());
const db=require('../eval/database').build(),ranking=require('../docs/ranking'),signals=require('../docs/signals.json');
const errorIndex=require('../eval/error-index').build(db);
write('data/model-errors.json',JSON.stringify(errorIndex));
write('data/warnings.json',JSON.stringify({version:1,through:errorIndex.through,rows:require('../eval/warning-summary')(errorIndex.groups)}));
const results=l=>l+'/results/';
const samples={"quote-math":"id,units,unit_cents,quoted_cents\nA,12,850,9600","stock-gap":"id,on_hand,reserved,demand\nB,42,9,34","reply-deadline":"id,received_min,replied_min,limit_min\nC,625,655,30","click-target":"id,clicks,impressions,target_pct\nD,29,1000,3","row-brief":"id,field_one,field_two,field_three\nE,7,9,12"};
for(const id of Object.keys(samples)){
 const code=fs.readFileSync(path.join(__dirname,'../skills',id,'scripts/check.js'),'utf8');
 const check=code.slice(code.indexOf('function check('),code.indexOf('if(require.main'));
 if(!check.startsWith('function check('))throw Error('Missing helper '+id);
 write('data/'+id+'.js',"'use strict';\n"+check+fs.readFileSync(path.join(__dirname,'../templates/try.js'),'utf8'));
}
const lab=require('./render-lab');
const models=l=>base(l)+'model-benchmark/';
const studio=require('./studio');
studio.assets(db,write);
studio.cards(write);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const action=(text,href,cls='button')=>'<a class="'+cls+'" href="'+esc(href)+'">'+esc(text)+'</a>';
const languages=['en','zh'];
const base=l=>l+'/';
const detail=(l,s)=>base(l)+'skills/'+s.id+'/';
const bench=l=>base(l)+'order-check-benchmark/';
const src=s=>'https://github.com/'+s.repo+'/blob/'+s.sha+'/'+s.path;
const groups=require('../docs/atlas').topics.map(([,name],i)=>items.some(x=>x.group===i)?name:null);
const sourceRights=require('../docs/source-rights');
const template=fs.readFileSync(path.resolve(__dirname,'../templates/home.html'),'utf8');
const canonical=u=>'<link rel="canonical" href="'+site+u+'">';
const alternates=fn=>[...languages,'x-default'].map(lang=>'<link rel="alternate" hreflang="'+(lang==='zh'?'zh-Hans':lang)+'" href="'+site+fn(lang==='x-default'?'en':lang)+'">').join('\n');
function write(file,text){
 const out=path.join(dir,file);
 if(!out.startsWith(dir+path.sep))throw Error('Invalid destination');
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,text.trim().replace(/[ \t]+$/gm,'').replaceAll('\r\n','\n')+'\n');
}
function html(url,content){
 if(urls.has(url))throw Error('Duplicate address '+url);
 urls.add(url);write(url+'index.html',content);
}
function jsonLD(value){return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...value}).replaceAll('<','\\u003c')+'</script>'}
function social(url,title,description){
 const lesson=url.match(/^(en|zh)\/experience\/([a-z]+)\/$/);
 const image=lesson?'share/'+lesson[1]+'-'+lesson[2]+'.png':'share.png';
 return '<meta property="og:type" content="website"><meta property="og:site_name" content="WorkSkills AI"><meta property="og:url" content="'+site+url+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:image" content="'+site+image+'"><meta name="twitter:card" content="summary_large_image">';
}
function related(s){
 const words=a=>new Set(a.terms.toLowerCase().split(/\s+/).filter(x=>x.length>=2));
 const w=words(s),weight=a=>(a.group===s.group?2:0)+[...words(a)].filter(x=>w.has(x)).length*2;
 return items.filter(a=>a!==s).sort((a,b)=>weight(b)-weight(a)).slice(0,3);
}
for(const s of items){
 if(!/^[a-z0-9-]{1,64}$/.test(s.id)||!/^[-.\w]+\/[-.\w]+$/.test(s.repo)||!/^[-.\w/]+SKILL\.md$|^SKILL\.md$/.test(s.path)||!/^[a-f\d]{40}$/.test(s.sha))throw Error('Unsafe entry '+s.id);
}
const listed=items.filter(s=>groups[s.group]&&examples[s.repo+'/'+s.id]&&(!s.auto||require('./notes.json')[s.repo+'/'+s.id]));
if(listed.length!==items.length)throw Error('Add an original bilingual trial to scripts/acceptance.json for each new listing before publication.');
for(const lang of languages){
 const zh=lang==='zh', L=x=>x.split('|')[+zh]||x.split('|')[0], T=x=>esc(L(x));
 const home=site+'?lang='+lang;
 const share='<button data-copy="url">'+T('Copy page link|复制本页链接')+'</button>';
 const feedback=(id,sha)=>gh+'/issues/new?template=trial.md&title='+encodeURIComponent('[Trial] '+id+' @ '+sha.slice(0,8));
 const row=(s)=>'<a href="'+site+detail(lang,s)+'"><b>'+T(s.title)+' ↗</b><p>'+T(s.desc)+'</p></a>';
 const page=(addr,title,description,body,schema,scripts='')=>{
   const url=addr(lang),other=addr(zh?'en':'zh');
   const desk=/\/(workbench|warnings|model-errors|review-board|field-test|purchase-check|extensions|codex|tools|community|methods|topics|join|anime|experience)\//.test(url);
   const navLink=(label,slug)=>'<a class="bodylink"'+(url===lang+slug?' aria-current="page"':'')+' href="'+site+lang+slug+'">'+T(label)+'</a>';
   const crumbs=[{name:'WorkSkills AI',item:site},{name:L('Skill guides|技能指南'),item:site+base(lang)}];
   if(url!==base(lang))crumbs.push({name:title,item:site+url});
   const full=title+' · WorkSkills AI';
   html(url,`<!doctype html>
<html lang="${zh?'zh-Hans':'en'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(description)}">
<meta name="referrer" content="no-referrer">
${canonical(url)}
${alternates(addr)}
${social(url,full,description)}
<link rel="icon" href="/workskills-ai/mark.svg"><link rel="stylesheet" href="/workskills-ai/site.css"><link rel="stylesheet" href="/workskills-ai/guide.css"><link rel="stylesheet" href="/workskills-ai/studio.css"><link rel="stylesheet" href="/workskills-ai/studio/app.css">
${desk?'<link rel="stylesheet" href="/workskills-ai/studio/desk.css">':''}<link rel="stylesheet" href="/workskills-ai/display.css"><script src="/workskills-ai/display.js"></script>
${jsonLD({'@type':'BreadcrumbList',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,...c}))})}
${jsonLD({name:title,description,url:site+url,inLanguage:zh?'zh-Hans':'en',...schema})}
<script defer src="/workskills-ai/guide.js"></script>${scripts}</head>
<body class="guidePage${desk?' workspace':''}"><header><div class="wrap flex guide"><a class="brand" href="${home}"><img src="/workskills-ai/mark.svg" width="36" height="36" alt="">WorkSkills <i>AI</i></a><nav>
${desk?action(L('Skills|技能库'),home,'bodylink')+navLink('Workbench|工作台','/workbench/'):action(L('Workbench|工作台'),site+lang+'/workbench/','bodylink')}
${desk?navLink('Community|社区','/community/'):action(L('Community|社区'),site+lang+'/community/','bodylink')}
${action(L(desk?'Tests|评测':'Test database|评测数据库'),site+results(lang),'bodylink')}
${desk?'':action(L('Guides|技能指南'),site+base(lang),'bodylink')}
${action(zh?'English':'简体中文',site+other)}</nav></div></header>
<main class="wrap guide">
${desk?'':`<div class="crumb">${action(L('Find skills|找技能'),home,'bodylink')} / ${action(L('All guides|全部指南'),site+base(lang),'bodylink')}</div>`}
${body}</main><footer class="wrap flex guide"><span>WorkSkills AI · JIUERNI</span>${action(L('Copyright & corrections|版权与纠错'),site+lang+'/rights/','bodylink')}${action(L('Request a skill ↗|提需求 ↗'),gh+'/issues/new?template=request.md','bodylink')}${action('GitHub ↗',gh,'bodylink')}</footer></body></html>`);
 };
 require('./rights-page')({page,T,L,gh});
 require('./experience')({page,T,L,lang,site,esc});
 require('./topics')({page,T,L,lang,site,esc,items});
 require('./warning-page')({page,T,L});
 require('./error-page')({page,L,T,index:errorIndex});
 require('./review-page')({page,T,L,lang});
 require('./field-page')({page,T,L,lang});
 require('./quick-tools')({page,T,L,lang});
 require('./purchase-page')({page,T,L,lang});
 require('./extensions-page')({page,T,L,lang,esc});
 require('./codex-page')({page,T,L,lang});
 require('./run-pages')({page,T,L,lang,site,esc});
 studio.pages({page,T,L,lang,action,share,site,esc});
 page(results,L('Agent skill benchmark database by model and task|按模型和工作场景对比 AI 技能的实测数据库'),L('Compare local models on purchase orders, stock, quote totals, support deadlines and ad clicks. Inspect each prompt and answer.|比较本地模型在采购、库存、报价、客服、广告五种场景下使用不同技能前后的表现，逐题查看输入和答案。'),require('./results')(db,L),{'@type':'CollectionPage'},require('./effect-panel').includes+'<script defer src="/workskills-ai/results.js"></script>');
 page(models,L('Qwen2.5 vs SmolLM2 on purchase orders|Qwen2.5 和 SmolLM2 采购订单核对实测'),L('Explore all 288 local model answers on 24 sample orders. Compare raw CSV input with Order Check and test your own model for free.|三个模型读同样的 24 张模拟订单，先核对再回答能少犯多少错？逐题查看 288 次回答，也可以用自己的模型试试。'),lab.report(zh),{'@type':'WebPage'},'<script defer src="/workskills-ai/lab.js"></script>');
 page(base,L('Agent skills by task and test case|按工作任务查找 AI 技能与验收案例'),L('Choose a practical task, copy a sample prompt and evaluate an agent skill against a concrete acceptance criterion.|按采购、营销、客服、文档与开发任务查找技能，复制调用示例，按具体验收条件检查结果。'),
 `<div class="kicker">WORKSKILLS AI &nbsp; / &nbsp; ${items.length} SKILLS</div>
 <h1>${T('What are you working on?|从手头的工作开始')}</h1>
 <p class="introtext">${T('Pick a skill for a sample prompt, a way to check the answer and the original instructions.|点开一个技能，就能看到怎么问、怎样检查答案，以及作者的使用说明。')}</p>
 <div class="actions">${action(L('Try the purchase order challenge →|试试采购核对挑战 →'),site+bench(lang),'button primary')}${action(L('Browse benchmarks →|查评测数据库 →'),site+results(lang))}${share}</div>
 <div class="actions">${groups.map((g,i)=>g?action(L(g),'#g'+i):'').join('')}</div>
 ${groups.map((g,i)=>!g?'':'<div class="collection" id="g'+i+'"><h2>'+T(g)+'</h2><div class="toc">'+items.filter(s=>s.group===i).map(row).join('')+'</div></div>').join('')}`,
 {'@type':'CollectionPage',mainEntity:{'@type':'ItemList',itemListElement:items.map((s,i)=>({'@type':'ListItem',position:i+1,url:site+detail(lang,s),name:L(s.title)}))}});
 for(const s of items){
  const rights=sourceRights(s);
  const own=s===items[0],local=s.repo==='JIUERNI/workskills-ai',info=ranking.get(s,signals,db),trial=examples[s.repo+'/'+s.id],task=trial[zh?2:0],criterion=trial[zh?3:1];
  if(trial.length!==4||trial.some(x=>typeof x!=='string'||x.length<8))throw Error('Missing example '+s.id);
  const title=L(s.title)+L(' — example and test|的用法和示例');
  const prompt=(zh?'请用 '+s.id+' 帮我处理这件事。':'Use '+s.id+'. ')+task+(zh?' 如果还缺资料，先问我。不要猜，也不要把数据发出去。':' Ask for missing inputs before proceeding. Do not invent facts or send data externally.');
  page(l=>detail(l,s),title,L(s.desc)+' '+task,
  `<div class="kicker">${T(groups[s.group])} &nbsp; / &nbsp; ${own||local?'WORKSKILLS AI':T('THIRD-PARTY SKILL|第三方技能')}</div>
  <h1>${T(s.title)}</h1><p class="introtext">${T(s.desc)}</p>
  <div class="guideStats"><span>${T('Repo|仓库')} ★ ${info.stars??'—'}</span><span>${T('7d activity|7 天活跃')} ${info.activity??'—'}</span><span>${T('ZIP downloads|技能包下载')} ${info.downloads??'—'}</span><span>${T('Upstream update|上游更新')} ${info.updated||'—'}</span><b class="r${info.rec}">${esc(ranking.reason(info,L))}</b></div>
  <div class="actions">${local?action(L('Download ZIP|下载技能包'),gh+'/releases/download/v0.4.0/'+s.id+'.zip','button primary')+action(L('Source ↗|源码 ↗'),src(s)):own?action(L('Try Order Check →|在线试用 →'),site+'order-check.html?lang='+lang,'button primary'):action(L('Read the original guide ↗|看作者的说明 ↗'),src(s),'button primary')}${action(L('All skills|所有技能'),site+base(lang))}${share}</div>
  ${local?`<section id="try" class="reading"><h2>${T('Try a row in your browser|改个数字，现场算一遍')}</h2><p>${T('Paste plain CSV below. Keep IDs unique. Use three nonnegative integers up to seven digits. Everything stays on this device.|把简单的 CSV 粘贴到下面。每行用不同的英文或数字编号，后面跟三个不超过七位的非负整数。内容留在本机。')}</p>
  <textarea id="inputCSV" maxlength="50000" aria-label="CSV">${esc(samples[s.id])}</textarea><div class="actions"><button class="primary" id="calc">${T('Check now|立即试算')}</button><button id="sampleCSV">${T('Restore example|恢复示例')}</button>${action(L('See model scores →|看模型成绩 →'),site+results(lang)+'?skill='+s.id,'link')}</div><pre id="outCSV" class="notice" role="status"></pre></section>`:''}
  <div class="grid2"><div class="stack">
  <div class="taskbox"><div class="kicker">${T('TRY IT   /   01|练习   /   01')}</div><h2>${T('Try this example|试试这个例子')}</h2>
  <p>${esc(task)}</p><h3>${T('What to check|怎么判断做对了')}</h3><p>${esc(criterion)}</p></div>
  <div class="panel"><h2>${T('Sample prompt|可以这样问')}</h2><p class="copytext" id="prompt">${esc(prompt)}</p>
  <button data-copy="prompt" class="primary">${T('Copy prompt|复制指令')}</button>
  <p class="muted">${T('Use in an agent with this skill installed. Use synthetic inputs for your first test.|装好这个技能后，把上面这段话发给你的 AI 助手。第一次试用时，建议用虚构数据。')}</p></div>
  </div><div class="stack"><div class="panel">
  <h2>${T('Before you start|开始前要准备什么')}</h2>
  <dl>${[['Input|输入',s.input],['Setup|运行条件',s.needs],['Limits|限制',s.limit]].map(([k,v])=>'<dt>'+T(k)+'</dt><dd>'+T(v)+'</dd>').join('')}
  <dt>${T('Project and revision|项目与版本')}</dt><dd>${action(s.repo,'https://github.com/'+s.repo,'bodylink')} · ${action(s.sha.slice(0,8),src(s),'bodylink')}</dd>
  ${rights.url?'<dt>'+T('License|许可')+'</dt><dd>'+action(L(rights.label),rights.url,'bodylink')+'</dd>':''}</dl></div>
  <div class="panel"><h2>${T('Test notes|我们测过吗？')}</h2>
  ${local?'<p>'+T('We ran this helper on synthetic tables and measured how models used the results.|我们用模拟表格运行了这个脚本，再检查模型能否读懂输出。')+'</p>'+action(L('Compare answers →|比较逐题回答 →'),site+results(lang)+'?skill='+s.id,'link'):own?'<p>'+T('Order Check v0.1.0 passed '+scores.passed+' of 240 synthetic cases on changed fields and invalid input. Only the CSV checker was tested.|我们用 240 对模拟订单检查了 Order Check v0.1.0。脚本在 '+scores.passed+' 对中正确找出了变动或识别了错误输入。')+'</p>'+action(L('Run the test →|自己跑一次 →'),site+bench(lang),'link')+'<br>'+action(L('Compare 3 models →|三个模型读订单，谁更准？ →'),site+models(lang),'link'):'<p>'+T('Example designed by WorkSkills AI. We have not tested this third-party skill. Check its permissions and license at the source.|这道练习是我们设计的。我们还没实际运行过这个技能，安装前请到原项目确认所需权限和使用许可。')+'</p>'}
  <div class="actions">${action(L('Report a test result ↗|反馈试用结果 ↗'),feedback(s.id,s.sha))}</div><p class="muted">${T('Public GitHub issue. Use fictional data only.|反馈会在 GitHub 公开，请只用虚构数据。')}</p></div></div></div>
  <h2>${T('Related tasks|相关任务')}</h2><div class="related">${related(s).map(row).join('')}</div>`,
  {'@type':'WebPage',about:{'@type':'SoftwareSourceCode',name:s.id,codeRepository:'https://github.com/'+s.repo,url:src(s)}},local?'<script defer src="/workskills-ai/data/'+s.id+'.js"></script>':'');
 }
 const table=[['10','500 × $32','400 × $32'],['20','200 × $40','200 × $56'],['30','60 × $80 · 03/12','60 × $80 · 03/19'],['40','20 × $25','20 × $25']];
 page(bench,L('Purchase order matching benchmark and free CSV test cases|采购订单核对挑战与免费 CSV 测试集'),
 L('Can you catch three changes when totals match? Check your own tool against 240 reproducible synthetic purchase orders in your browser.|两份采购单小计相同，能找出三处变化吗？在浏览器用 240 道可复现的合成试题检验你的订单核对工具。'),
 `<div class="kicker">WORKSKILLS AI &nbsp; / &nbsp; PO BENCH 1.0</div>
 <h1>${T('Same total. What changed?|小计一样，哪里变了？')}</h1>
 <p class="introtext">${T('The order and the reply both total $29,300. Select every changed line. Dates use MM/DD. This example uses synthetic data.|采购单和回单都是 29,300 美元。选出所有发生变化的行。日期按月/日显示，数据为模拟订单。')}</p>
 <form class="taskbox" id="challenge"><div class="scroll"><table><thead><tr><th>${T('Line|行号')}</th><th>${T('Original order|原采购单')}</th><th>${T('Supplier reply|供应商回单')}</th></tr></thead><tbody>
 ${table.map(([id,a,b])=>'<tr><td><label><input name="line" type="checkbox" value="'+id+'"> '+id+'</label></td><td>'+a+'</td><td>'+b+'</td></tr>').join('')}</tbody></table></div>
 <button type="submit">${T('Check my answer|核对答案')}</button><p class="answer" role="status" id="answer" hidden></p></form>
 <div class="actions">${action(L('Try the offline checker →|试用核对工具 →'),site+'order-check.html?lang='+lang,'button primary')}${share}${action(L('Model scores →|看看模型答得如何 →'),site+models(lang))}${action(L('Contribute a tricky case ↗|贡献一条容易漏检的案例 ↗'),feedback('po-bench','suite-v1'))}</div>
 <section class="reading" id="suite"><div class="label">${T('REPRODUCIBLE TEST|可复现实测')}</div><h2>${T('Test a checker on 240 synthetic order pairs|用 240 对模拟订单测试核对工具')}</h2>
 <p>${T('We tested the Order Check 0.1.0 CSV engine on 12 scenarios with 20 variants each. Expected changes come from the mutations used to generate each pair. This measures exact field detection and rejection of two invalid formats. It does not measure OCR, email quality or performance on customer data.|我们用 12 类场景、每类 20 个变体测试了 Order Check 0.1.0 的 CSV 核对脚本。预期结果由出题规则独立生成。只评估变化字段识别和两类异常输入的拒绝处理，不评价 OCR、邮件质量或真实客户数据上的表现。')}</p>
 <p class="score" role="status" id="result">Order Check 0.1.0 · ${scores.passed} / 240 ${T('exact matches|题完全正确')}</p>
 <div class="actions"><button class="primary" id="rerun">${T('Run locally|在本地复测')}</button><button id="samples">${T('Download test inputs|下载测试输入')}</button>
 <button id="report" disabled>${T('Export results|导出判分明细')}</button></div>
 <div class="scores" id="scores">${suite.names.map((name,i)=>'<div>'+T(name)+' · '+scores.rows.filter(r=>r.type===i&&r.pass).length+' / 20</div>').join('')}</div>
 <p class="muted">${T('After running, expand a scenario to compare expected and observed values. Source code|复测后展开场景，可查看逐题预期值和实际值。源码')} · ${action('CSV checker',src(curated[0]).replace('SKILL.md','scripts/check.js'),'bodylink')} · ${action('PO Bench 1.0',gh+'/blob/main/docs/bench/suite.js','bodylink')}</p>
 </section>
 <section class="reading"><h2>${T('Score your own tool|给自己的工具判分')}</h2>
 <p>${T('Download the JSON test inputs above. Each record contains an ID and two UTF-8 CSV strings, po and reply. Give each pair to your checker. Save its output as a JSON object keyed by case ID. Example format|下载上面的 JSON 输入，每题含编号和两段 UTF-8 CSV 文本 po 与 reply。把每对文件交给待测工具，按题号将输出整理为一个 JSON 对象。格式示例')}</p>
 <pre class="notice">{"T01-01": [], "T04-01": ["020.delivery_date"], "T11-01": ["REJECT"]}</pre>
 <p>${T('Keep leading zeros. Each change uses line.field. Empty arrays indicate no changes. Invalid input must return ["REJECT"]. Extra, missing and duplicate answers count as errors. Field order is ignored. Unanswered cases score zero. All scoring stays in the browser.|保留行号前导零，每项写成 行号.字段名。无变化用空数组，异常输入用 ["REJECT"]。多报、漏报、重复报均不得分，顺序不影响结果，未答题记零。判分在本地浏览器完成。')}</p>
 <p><code>qty · unit_price · sku · unit · currency · delivery_date · missing · extra</code></p>
 <label class="button">${T('Select results file|选择结果文件')}<input type="file" class="grade" id="grade" accept=".json,application/json"></label><p role="alert" id="error"></p>
 <p>${action(L('Read the Order Check guide →|查看采购回单核对指南 →'),site+detail(lang,items[0]),'link')}</p></section>`,
 {'@type':'WebPage'},['check-v0.1.0','suite','run'].map(n=>'<script defer src="/workskills-ai/bench/'+n+'.js"></script>').join(''));
}
const homeTitle='WorkSkills AI · 工作技能与工作流 | AI skills & workflows for work';
const homeDesc='Find skills and workflows for a work task and compare model results. 按工作任务找 AI 技能、搭配工作流，试算库存、核对报价、对比模型表现。';
const home=template.replace('<!-- extension-data -->',()=>require('./extensions-page').embed()).replace('<!-- lab-preview -->',lab.preview()).replace(/<title>.*?<\/title>/,'<title>'+homeTitle+'</title>\n'+canonical('')+'\n'+social('',homeTitle,homeDesc)+'\n'+jsonLD({'@type':'WebSite',url:site,name:'WorkSkills AI',inLanguage:['en','zh-Hans']})+'\n<link rel="stylesheet" href="guide.css">')
.replace('<!-- resources -->','<div class="shelf flex"><a id="matrixLink" href="zh/results/" data-i="Compare '+db.count+' answers across 5 tasks →|5 种工作场景 · 对比 '+db.count+' 次实测回答 →">评测数据库</a><a id="benchLink" href="zh/order-check-benchmark/" data-i="30-second challenge · Spot three changes →|30 秒挑战 · 总额没变，哪三处改了？ →">采购核对挑战 · Purchase order challenge</a><a id="guideLink" href="zh/" data-i="All skill guides ↗|全部技能指南 ↗">技能指南 · Skill guides</a></div>')
.replace('</main>','<details class="directory"><summary data-i="Browse static guides|按名称浏览所有指南">Skill guides · 技能指南</summary><p>'+action('English','en/')+' '+action('简体中文','zh/')+' '+action('PO Bench','en/order-check-benchmark/')+'</p><ul>'+items.map(s=>'<li>'+languages.map((l,i)=>action(s.title.split('|')[i],detail(l,s),'bodylink')).join(' · ')+'</li>').join('')+'</ul></details></main>');
html('',home);
require('./pack-skill')();
const map='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map(u=>'  <url><loc>'+site+u+'</loc></url>').join('\n')+'\n</urlset>';
write('sitemap.xml',map);
console.log(items.length+' bilingual skill guides, '+urls.size+' sitemap URLs. PO Bench '+scores.passed+'/'+scores.total);
