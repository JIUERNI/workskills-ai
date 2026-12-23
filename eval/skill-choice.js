'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const picks=require('../docs/data/social-picks.json').items;
const version='skill-choice-v2';
const sets=[
 ['ui-ux-pro-max','## Rule Categories','## Running','0009bf626929f79a3644731f1a69ef5773e19ff83b044c287f6650708a4559da',[
 ['移动端按钮的触控区域','44×44 像素','36×36 像素'],
 ['白底普通正文对比度','4.6 比 1','4.2 比 1'],
 ['键盘导航','保留可见焦点轮廓','去掉轮廓只保留鼠标悬停效果'],
 ['折线图区分两组数据','颜色加线型','只用红色和绿色'],
 ['手机底部导航入口数','5 个','7 个'],
 ['表单校验失败','在出错的输入框旁提示','只在页首短暂提示'],
 ['手机正文默认字号','16 像素','12 像素'],
 ['图片加载时避免页面跳动','预留宽高','下载后再确定尺寸']]],
 ['speak-plainly','## The rules','## The test','dcdff0acbd76c7d391efdfd2cba79372f9a6aedd9b3479af060e4c7422194a8e',[
 ['下周三暂停导出两小时，通知同事','下周三暂停导出两小时。','下周三将开展阶段性能力升级。'],
 ['三笔退货中两笔已到账，写给客户','三笔退款已到账两笔。','三笔退款均已处理完毕。'],
 ['写明问题，已知文件超过10MB上限','文件超过10MB，请压缩后重试。','文件不符合预期，请重试。'],
 ['通知会议改到周五，地点不变','会议改到周五，地点不变。','为了协同增效，会议时间有所调整。'],
 ['写一个列出收费标准的小标题','收费标准','全新的价格体系将怎样改变你的一天？'],
 ['向老板报告销量从80到100','销量从80件增至100件。','销量迎来划时代突破。'],
 ['写明尚未确定发货时间','发货时间还没定。','预计很快就能发货。'],
 ['说明申请表存放位置','申请表在共享盘的行政目录里。','请前往指定渠道获取相关资料。']]],
 ['report-briefly','## The first line','## Examples','d416d3cb15656532e7d41a3f6bdc91ff33167b8218d390c648919386224b2a8a',[
 ['已打包且复核通过，给出工作状态','Done. 打包和复核已完成。','In progress. 正在打包。'],
 ['唯一阻塞项是客户未决定用哪个版本','Action needed. 确认采用第二版吗？','In progress. 正在等回复。'],
 ['正在自动导出，无需用户操作','In progress. 正在导出。','Action needed. 请等待。'],
 ['操作已完成，仅需告知','Done. 文件已归档。','Action needed. 请确认是否还有别的工作。'],
 ['需要用户批准才能发布','Action needed. 现在发布吗？','Done. 只差你的批准。'],
 ['正在重跑校验，不需用户处理','In progress. 正在重新校验。','Action needed. 校验未结束。'],
 ['客户必须选定日期才能继续','Action needed. 可以安排在周五吗？','In progress. 时间未定。'],
 ['全部测试跑完且通过','Done. 测试通过。','In progress. 测试通过。']]]
];
const extra=[
 ['xhs-prepublish-check','','','650cc6247a084a6ad1d3dbbfc7efec1dcda65068dc132d426cbf7dcdb8374714',[
 ['检查一篇讲手机夜景的笔记，哪个封面更明确','手机拍夜景，先关掉闪光灯','夜景、早餐、探店、穿搭、收纳合集'],
 ['租房隔音笔记开头','隔壁半夜开电视，我试了三种门缝条。','大家好，今天给大家分享一点内容。'],
 ['一篇仅自己试用一周的测评，标题用哪个','我的7天试用记录','所有人用了都能立刻见效'],
 ['给新手看的教程正文','先点右上角加号，再选导入照片。','运用成熟的方法论高效提升操作体验。'],
 ['如何使用收纳关键词','把小户型收纳写进真实案例里','在结尾重复20次小户型收纳'],
 ['以收藏为目标，发布后先复盘哪个数字','每百次阅读有几次收藏','作者过去一共发了多少条'],
 ['封面写免费模板，正文却只有付费链接','先改标题或补免费模板再发','文案有吸引力，直接发布'],
 ['发布前要求给出能照做的修改建议','将标题改为“3步整理桌面电线”','内容再优化一下']]],
 ['taste-copywriting','','','ff2e30b25d8829e67ebe431fe0ad84f8fa992e33bd8eff6edd13f782b51049f9',[
 ['点按钮会下载报价单 PDF，按钮文案','下载报价单 PDF','开启高效旅程'],
 ['试用结束后不会自动续费，提示用户','试用结束后不会扣费。','今天不订阅，明天就涨价。'],
 ['两个样本的转化量从2到3，如何汇报','转化从2次到3次，样本很小。','已证明新版能让收入增长50%。'],
 ['列表为空，用户下一步可创建项目','还没有项目，点击新建项目。','系统状态异常，请联系客服。'],
 ['实际功能是存草稿，按钮应该叫','保存草稿','确认发布'],
 ['一百人中20人报名，两百人中30人报名','报名人数增多，报名率从20%降至15%。','报名人数增加了一半，报名率也涨了一半。'],
 ['没有交付时间承诺，写给客户','我们收到申请后会通知你。','保证一分钟办完。'],
 ['表单要求填公司邮箱，哪句报错有用','请填写公司邮箱，例如 name@example.com。','输入错误。']]]
];
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
async function rules(s){
 const x=picks.find(x=>x.name===s[0]);
 const url=x.url.replace('https://github.com/','https://raw.githubusercontent.com/').replace('/blob/','/');
 if(!/^https:\/\/raw\.githubusercontent\.com\/[\w.-]+\/[\w.-]+\/[a-f0-9]{40}\/[\w./-]+\/SKILL\.md$/.test(url))throw Error('source');
 const [owner,repo,ref,...file]=new URL(url).pathname.slice(1).split('/');
 const text=require('node:child_process').execFileSync('gh',['api','--hostname','github.com','repos/'+owner+'/'+repo+'/contents/'+file.join('/')+'?ref='+ref,'-H','Accept: application/vnd.github.raw+json'],{encoding:'utf8',timeout:35000,windowsHide:true}).replaceAll('\r\n','\n');
 const block=(s[1]?text.slice(text.indexOf(s[1]),text.indexOf(s[2])):text).trim();
 if(digest(block)!==s[3])throw Error('changed rules '+s[0]);
 return block;
}
function tasks(blocks,suite=sets){
 const rows=[];
 for(const [j,[id,,,,cases]] of suite.entries()){
  for(const flip of [0,1])for(const [i,[task,good,bad]] of cases.entries()){
   const yes=Boolean((i+flip+j)%2);
   const base=task+'，哪个选项更合适？\nA. '+(yes?good:bad)+'\nB. '+(yes?bad:good)+'\n只输出 A 或 B。';
   for(const guided of (yes?[true,false]:[false,true])){
    rows.push({id,i,flip,guided,key:yes?'Y':'N',prompt:(guided?blocks[j]+'\n\n':'')+base});
   }
  }
 }
 return rows;
}
function grade(rows,answers,id,guided){
 if(answers.length!==rows.length)throw Error('Incomplete answers');
 const results=[];
 rows.forEach((r,i)=>{
  const [a,ms]=answers[i];
  if(!['Y','N','INVALID'].includes(a)||!Number.isFinite(ms)||ms<0)throw Error('Invalid answer');
  if(r.id===id&&r.guided===guided)results.push({i:r.i,ok:a===r.key,ms});
 });
 const pair=new Set(results.map(x=>x.i));
 if(!pair.size||results.length!==pair.size*2)throw Error('Incomplete pairs');
 return {correct:results.filter(x=>x.ok).length,total:results.length,stable:[...pair].filter(i=>results.filter(x=>x.i===i&&x.ok).length===2).length,
  medianMs:Math.round(results.map(x=>x.ms).sort((a,b)=>a-b).slice(results.length/2-1,results.length/2+1).reduce((a,b)=>a+b,0)/2)};
}
async function main(){
 const [cache,out,alternate]=process.argv.slice(2);
 if(!cache||!out||fs.existsSync(out))throw Error('Use model directory and fresh output path');
 const suite=process.argv.includes('--domestic')?extra:sets;
 const rows=tasks(await Promise.all(suite.map(rules)),suite);
 const other=alternate&&alternate!=='--domestic';
 const runs=other?await require('./kobold-choice')(cache,alternate,rows):await require('./collect').local(cache,{version,choice:true,rows});
 const report={version,runtime:other?'KoboldCpp 1.127':'llama.cpp b13566',questions:digest(JSON.stringify(suite)),sources:suite.map(s=>picks.find(x=>x.name===s[0]).url),runs};
 for(const r of runs)for(const [id] of suite)console.log(id,[false,true].map(b=>grade(rows,r.answers,id,b)));
 fs.writeFileSync(out,JSON.stringify(report)+'\n',{flag:'wx'});
}
module.exports={version,sets,extra,tasks,grade,digest,rules};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
