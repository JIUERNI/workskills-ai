'use strict';
module.exports=T=>`<div class="kicker">TASK STUDIO &nbsp; / &nbsp; WORKSKILLS AI</div>
<h1>${T('Bring a task. Try it here.|带个问题来，当场试一试。')}</h1>
<p class="introtext">${T('Describe the job in your words. We match skills and compare tested models. Your text and data stay in this browser.|说说你在忙什么。我们帮你找方法、看模型实测，还能用自己的数字核一遍。内容留在浏览器里。')}</p>
<form id="ask" class="queryBox"><input id="task" maxlength="400" autocomplete="off" aria-label="${T('Your task|描述需求')}" placeholder="${T('42 in stock, 9 reserved. Can we ship 34?|库存 42 件，预留 9 件，还能接 34 件吗？')}"><button class="primary">${T('Match my task →|匹配方案 →')}</button></form>
<div id="starters" class="flow"></div>
<div id="pathway" class="flow"></div><div id="alternatives"></div>
<div class="station" id="station">
<div class="suggestion"><div class="kicker">01 &nbsp; / &nbsp; ${T('MATCH|方案')}</div><h2 id="jobName"></h2>
<div class="prefs"><label>${T('Weight file limit|模型文件上限')}<select id="cap">${[[1200,'1.2 GB'],[700,'700 MB'],[400,'400 MB'],[0,T('No model|只用脚本')]].map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')}</select></label>
<label>${T('Priority|偏好')}<select id="priority"><option value="accuracy">${T('Accuracy|准确优先')}</option><option value="speed">${T('Speed|速度优先')}</option></select></label></div>
<div id="advice" role="status"></div>
<div class="actions"><a class="link" id="evidence">${T('Inspect scores →|查看评测 →')}</a><a class="link" id="guide">${T('Skill guide →|技能说明 →')}</a></div>
<p class="muted">${T('Published results use synthetic tasks on one RTX 3050 laptop. Times are median requests. Weight size excludes runtime memory. No paid APIs.|以上为模拟题历史成绩和 RTX 3050 笔记本的请求耗时中位数。文件大小不含运行内存。无需付费 API。')}</p>
</div>
<div class="panel console"><div class="kicker">02 &nbsp; / &nbsp; ${T('CHECK|试算')}</div>
<div class="flex"><h2 id="inputName"></h2><button id="resetData" class="link">${T('Restore example|恢复示例')}</button></div>
<div id="values"></div>
<details id="bulk"><summary>${T('Paste CSV or open a file|粘贴 CSV 或选取本机文件')}</summary>
<label id="csvLabel" for="raw"></label><textarea id="raw" maxlength="50000" spellcheck="false" aria-label="CSV"></textarea><input type="file" id="chooseRaw" accept=".csv,text/csv">
<div id="second"><label for="reply">${T('Supplier confirmation|供应商回单')}</label><textarea id="reply" maxlength="50000" aria-label="Reply CSV" spellcheck="false"></textarea><input type="file" id="chooseReply" accept=".csv,text/csv"></div>
</details>
<p class="muted" id="dataHint"></p><div class="actions"><button id="compute" class="primary">${T('Check locally|在本机试算')}</button><button id="saveResult" disabled>${T('Save result|保存结果')}</button></div>
<div id="out" role="status"></div></div></div>
<section class="reading" id="live"><div class="kicker">03 &nbsp; / &nbsp; ${T('OPTIONAL|自选')}</div><h2>${T('Ask a model on this device|让模型也来答一次')}</h2>
<p>${T('Test the first row twice, once from the raw values and once from the script output. The browser uses one CPU thread. Start on a desktop with spare memory. The script result remains available if the model fails.|取首行做两次判断，一次读原始数据，一次读脚本结果。浏览器用 CPU 单线程推理，建议在内存充足的电脑上运行。即使模型答错或加载失败，仍能查看试算结果。')}</p>
<div class="prefs"><label>${T('Model|选择模型')}<select id="pick"></select></label><label>${T('Optional local GGUF file|也可选取已有的 GGUF 文件')}<input id="weights" type="file" accept=".gguf"></label></div>
<p id="downloadHint" class="muted"></p><a id="weightsLink" class="link" target="_blank" rel="noreferrer">${T('Get matching weights ↗|获取对应的模型文件 ↗')}</a>
<div class="actions"><button id="infer" class="primary">${T('Run locally|启动本地模型')}</button><button id="stop" hidden>${T('Cancel|停止')}</button></div>
<div id="verdict" role="status"></div>
</section>
<div class="actions" id="workActions"><button id="shareCase">${T('Copy example link|复制示例链接')}</button><a class="button" href="../review/">${T('How two models worked together →|看双模型复核 →')}</a><a class="button" href="../community/#publish">${T('Share your method →|分享自己的方法 →')}</a></div>
<p class="muted">${T('Example links contain only preset task IDs. They omit your entries and files.|示例链接只带预设场景编号，不包含你的文字、数字或文件。')}</p>`;
