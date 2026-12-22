'use strict';
module.exports=({page,T,L,gh})=>{
 const vendor='/workskills-ai/audit/vendor/';
 const files=['THIRD-PARTY.txt','worker.min.js.LICENSE.txt','tesseract.min.js.LICENSE.txt','tesseract.js-LICENSE.txt','tesseract.js-core-LICENSE.txt','eng-LICENSE.txt','pdfjs-dist-LICENSE.txt','fflate-LICENSE.txt'];
 const title='Copyright and corrections|版权与纠错';
 page(l=>l+'/rights/',L(title),L('Check original sources, browser libraries and how to request a correction or removal.|核对技能来源、浏览器组件许可，申请更正署名或撤下内容。'),
 `<h1>${T(title)}</h1><div class="rightsCopy">
 <h2>${T('Before using a skill|使用前看哪里')}</h2>
 <p>${T('Open a listing to see its source. A repository label may differ from the terms for a file, folder, template or model. Check the original terms before copying, modifying, reselling or redistributing. If they are unclear, ask the rightsholder.|打开条目可查看原始来源。仓库标签可能与具体文件、目录、模板或模型的授权不同。复制、改编、转售或再发布前，请核对原始条款。授权不明时请先联系权利人。')}</p>
 <p>${T('Our own site has no general open-source license. Public access and a download link do not grant blanket reuse rights. Separate terms, where supplied, apply to the relevant materials. Names identify sources and do not imply endorsement.|本站自有内容暂未统一采用开源许可证。公开展示和下载入口不代表允许任意再发布。单独授权的材料按各自条款使用。项目名仅用于标明来源，不代表官方背书。')}</p>
 <h2>${T('Credit, corrections and removal|署名、更正与撤下')}</h2>
 <p>${T('Please send public links to our page and the original, explain the issue and specify the change you want. We review the source, restrict access or correct the entry where appropriate, and record the outcome in the thread. Contributors can also withdraw a submission there.|请提供本站页面和原作的公开链接、涉及的内容与处理要求。我们会核对来源，视情况先暂停展示、更正或撤下，并在原帖记录处理结果。投稿人也可在原帖申请撤回。')}</p>
 <p>${T('GitHub issues are public. Do not post ID documents, contracts or private contact details.|GitHub 上的报告会公开，请勿提交证件、合同、联系方式等隐私材料。')}</p>
 <p><a class="button primary" href="${gh}/issues/new?template=rights.md">${T('Report on GitHub ↗|在 GitHub 提交问题 ↗')}</a></p>
 <h2>${T('Browser libraries|浏览器组件声明')}</h2>
 <p><a href="/workskills-ai/audit/NOTICE.txt">${T('Versions and sources|版本和来源')}</a> · ${T('The first file lists additional OCR dependencies.|下方首份文件包含文字识别组件的依赖声明。')}</p>
 <ul>${files.map(f=>'<li><a href="'+vendor+f+'">'+f+'</a></li>').join('')}</ul></div>`,{'@type':'WebPage'},'<style>.guide .rightsCopy{max-width:52rem;margin-bottom:3rem}.guide .rightsCopy h2{margin-top:2rem}.guide .rightsCopy p{margin:0 0 .9rem;line-height:1.8}</style>');
};
