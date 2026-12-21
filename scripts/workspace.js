'use strict';
const icon=d=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+d+'"/></svg>';
const samples=[
 ['stock-gap','Check inventory|查库存','Can I fill this order?|够发货吗？'],
 ['scale-recipe','Scale a recipe|算食材用量','Cook for six instead of four|4 人份改成 6 人份'],
 ['quote-math','Verify a quote|核对报价','Check quantity × unit price|总价算对了吗？'],
 ['pack-light','Pack a bag|行李清单','Tick off essentials as you pack|带了就打勾'],
 ['po-confirmation-check','Compare orders|比对采购单','Spot changes in a supplier reply|回单改了哪里？'],
 ['chore-turns','Split chores|分家务','Balance time between people|轮流做，算时间'],
 ['reply-deadline','Check response times|查回复时限','Did support reply in time?|看看客服回复有没有超时'],
 ['click-target','Check ad performance|核算点击率','Compare clicks against a target|看看点击率是否达标'],
 ['meeting-actions','Meeting notes|整理会议纪要','Assign tasks and deadlines|列出负责人和截止时间'],
 ['weekly-menu','Plan dinners|安排晚餐','Plan a week of meals|安排一周吃什么'],
 ['photo-sort','Organize photos|整理照片','Sort and back up your pictures|分类、去重和备份'],
 ['gift-ideas','Choose a gift|挑选礼物','Compare ideas within your budget|按预算和喜好筛选']
];
const tools=['stock-gap','quote-math','po-confirmation-check','reply-deadline','click-target'];
module.exports=T=>`<div id="desk">
<div id="welcome">
<h1>${T('What do you need?|你想做什么？')}</h1>
</div>
<button class="link" id="back" hidden>← ${T('All tasks|换个任务')}</button>
<form id="ask" class="queryBox">${icon('M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0M16 16l5 5')}
<input type="search" required id="task" maxlength="400" autocomplete="off" aria-label="${T('Your task|描述需求')}" placeholder="${T('Ask a question, e.g. “Can I ship 34 with 42 in stock and 9 reserved?”|输入问题，比如「库存 42 件，预留 9 件，能接 34 件吗？」')}">
<button class="primary">${T('Search|搜索')} ${icon('M4 12h16m-6-6 6 6-6 6')}</button></form>
<div id="start">
<p class="private">${icon('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3')}${T('Private to this device|仅在本机处理')}</p>
<div class="flex sampleHead"><h2>${T('Pick a task|点一个试试')}</h2>
<div id="categories" role="group" aria-label="${T('Examples|示例分类')}">${['Top|常用','Work|工作','Life|生活'].map((x,i)=>'<button aria-pressed="'+(!i)+'">'+T(x)+'</button>').join('')}</div></div>
<div id="starters">${samples.map(([id,title,desc],i)=>{
 const job=tools.includes(id),tag=job?'button':'a';
 return '<'+tag+' '+(job?'data-job="'+id+'"':'href="../methods/'+id+'/"')+' data-kind="'+(job||id==='meeting-actions'?1:2)+'" class="example tone'+i%6+'"'+(i>5?' hidden':'')+'><span><svg aria-hidden="true"><use href="../../studio/icons.svg#i'+i+'"/></svg></span><span><b>'+T(title)+'</b><small>'+T(desc)+'</small></span>'+icon('M9 6l6 6-6 6')+'</'+tag+'>';
}).join('')}</div>
<div class="moreTasks"><a href="../anime/">${T('Anime studio|动漫工具箱')}</a>　<a href="../community/">${T('More tasks →|更多任务 →')}</a></div></div>
<div id="pathway" class="flow"></div>
<div id="station" hidden>
<div class="panel console">
<div class="flex"><h2 id="jobName"></h2><button id="resetData" class="link">${T('Load example|填入示例')}</button></div>
<p class="muted" id="dataHint"></p>
<div id="values"></div>
<details id="bulk"><summary>${T('Import CSV|导入表格（CSV）')}</summary>
<label id="csvLabel" for="raw"></label><textarea id="raw" maxlength="50000" spellcheck="false" aria-label="CSV"></textarea><input type="file" id="chooseRaw" accept=".csv,text/csv">
<div id="second"><label for="reply">${T('Supplier confirmation|供应商回单')}</label><textarea id="reply" maxlength="50000" aria-label="Reply CSV" spellcheck="false"></textarea><input type="file" id="chooseReply" accept=".csv,text/csv"></div>
</details>

<div id="out" role="status"></div><div class="actions runRow"><button id="compute" class="primary">${T('Check now|立即核对')}</button></div>
<div class="flex tools"><a class="link" id="trialLink" href="../join/?task=other#feedback">${T('Rate this tool|反馈')}</a><button id="saveResult" class="link" disabled>${T('Save|保存结果')}</button><a class="link" id="guide">${T('How it works →|怎么算的？')}</a><button class="link" id="shareCase">${T('Copy example link|复制示例链接')}</button></div></div>
<details id="advanced"><summary><span>${T('Check with AI|用 AI 复查')}<small id="modelHint"></small></span><span class="toggle"></span></summary>
<div class="suggestion">
<div class="prefs"><label>${T('Weight file limit|模型文件上限')}<select id="cap">${[[1200,'1.2 GB'],[700,'700 MB'],[400,'400 MB'],[0,T('No model|只用脚本')]].map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')}</select></label>
<label>${T('Priority|偏好')}<select id="priority"><option value="accuracy">${T('Accuracy|准确优先')}</option><option value="speed">${T('Speed|速度优先')}</option></select></label></div>
<div id="advice" role="status"></div>
<div class="actions"><a class="link" id="evidence">${T('Inspect scores →|查看评测 →')}</a>
<a class="link" href="../review/">${T('Two-model review →|双模型复核 →')}</a></div>
<p class="muted">${T('Published results use synthetic tasks on one RTX 3050 laptop. Times are median requests. Weight size excludes runtime memory. No paid APIs.|以上为模拟题历史成绩和 RTX 3050 笔记本的请求耗时中位数。文件大小不含运行内存。无需付费 API。')}</p>
</div>

<section id="live"><h2>${T('Test row one|测试第一行')}</h2>
<p>${T('Compare raw data with the calculation. Runs on your CPU. Keep the calculation if they disagree.|AI 分别读取原始数据和计算结果。建议用电脑运行，核对时以算式为准。')}</p>
<div class="prefs"><label>${T('Model|模型')}<select id="pick"></select></label><label>${T('Optional local GGUF file|也可选取已有的 GGUF 文件')}<input id="weights" type="file" accept=".gguf"></label></div>
<p id="downloadHint" class="muted"></p><a id="weightsLink" class="link" target="_blank" rel="noreferrer">${T('Get matching weights ↗|获取对应的模型文件 ↗')}</a>
<div class="actions"><button id="infer" class="primary">${T('Run locally|启动本地模型')}</button><button id="stop" hidden>${T('Cancel|停止')}</button></div>
<div id="verdict" role="status"></div>

</section></details></div>
<div id="alternatives"></div></div>`;
