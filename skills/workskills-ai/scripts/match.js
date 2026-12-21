'use strict';
// Independent of browser state so a request can be tested in Node.
const intents={
 'pack-light':/\bpacking\b(?! list for (?:an? )?(?:invoice|shipment))|\bpack (?:my |a )?bag\b|行李打包/,
 'pptx-visual-assets':/做\s*ppt|幻灯片配图/,
 'po-confirmation-check':/回单|采购单|采购订单|核对订单|交货期|交期|少发|订单.{0,6}(核对|确认|差异)|\bpo\b|order confirmation|purchase order/,
 'quote-audit':/报价(单|表).{0,10}(合计|检查|错误|核对|算错)|审查报价|excel quote|audit.{0,8}quot/,
 'supplier-quote-request':/比价|供应商.{0,5}(报价|询价)|哪家便宜|多家报价|supplier (bids|quotes)|compare quotes/,
 'landed-cost':/到门|到岸|运费|到手成本|landed|freight/,
 'invoice-builder':/形式发票|商业发票|装箱单|packing list|invoice/,
 'build-dashboard':/看板|可视化|仪表盘|图表|图形报表|筛选.{0,5}(图|报表)|(?:数据|数字|销量|业绩).{0,10}(画图|做图|变成.{0,7}图|趋势图|柱状图|折线图)|dashboard|visuali[sz]|charts?|filterable report/,
 'validate-data':/校验数据|复核数据|核对数据|检查数据|数据.{0,5}(校验|异常|验证|检查)|validate data|check (the )?data/,
 'transcribe':/录音|转写|音频|文字稿|字幕|听写|transcri|audio|recording/,
 'draft-response':/回一封|回复|回信|答复|回邮件|投诉|reply|respond to|response to/,
 'ticket-triage':/工单|分派|ticket|triage/,
 'content-creation':/公众号|小红书|写.{0,6}(文章|帖子|推文|文案)|推文|发帖|blog post|social post/,
 'account-research':/调研.{0,5}(公司|客户|企业)|背调|客户调研|company research/,
 'amazon-listing-optimization':/亚马逊|amazon|listing/,
 'ark-bid-review':/招标|投标|标书|tender|\brfp\b/,
 'humanizer':/人味|机械感|ai味|像真人|humanize/,
 'diagram-design':/流程图|架构图|思维导图|flowchart|diagram/,
 'markdown-to-word-mermaid':/markdown.{0,12}(word|docx)|图文转word/,
 'customer-research':/访谈|客户反馈|用户评价|用户调研|customer interviews/,
 'excel-variance-analyzer':/预算.{0,6}(实际|偏差|差异)|budget variance/,
 'market-research-reports':/市场调研|市场研究|market research/,
 'pdf':/提取.{0,8}pdf|pdf.{0,6}(提取|排版|文字|检查)|read pdf/,
 'seo-suite':/自然流量|搜索排名|搜索引擎|\bseo\b/
};
function splitTasks(q){
  return q.split(/然后|接着|之后|最后|并且|并(?=生成|起草|制作|写|做|回复|整理|检查|核对|转|画)|[，,；;。\n]\s*再?|再(?=帮|生成|起草|做|写|发|用|转|把|给|做|检查|画)|\b(?:and then|then|and also|and (?=write|build|draft|check|create|reply|compare))\b/i)
    .map(s=>s.trim()).filter(Boolean).slice(0,3);
}
function restriction(item,q){
  if(!q)return '';
  if(/离线|不联网|不能上传|不上传|offline|no (?:network|cloud)|本地处理/.test(q)){
    if(['transcribe','account-research','whatsapp-rfq'].includes(item.id))return 'Needs an external connection|需要联网或外部服务';
    if(item.auto)return 'Offline support unverified|未核实离线能力';
  }
  if(item.id==='po-confirmation-check'&&/pdf|xlsx|excel|扫描件|分批/.test(q))return 'Requires two compatible CSVs first|须先整理成两份行号对应的 CSV';
  if(item.id==='quote-audit'&&/pdf|扫描件/.test(q))return 'Requires a mapped XLSX workbook|须提供带列映射的 XLSX';
  if(item.id==='transcribe'&&/不要密钥|免密钥|无需密钥|no api key/.test(q))return 'Requires an API key|需要 API 密钥';
  return '';
}
// Only standalone subject requests get a category boost. Specific tasks still use keyword ranking.
const subjects=new Map([
 ['法 法律 法务 法务资料 法学 law legal',10],['经 经济 经济学 经济分析 economics',11],
 ['管 管理 管理学 管理协作 management',12],['文 文学 文学写作 literature',13],
 ['语言 语言学习 外语 语言学 languages language',14],['程序 编程 程序设计 编程实践 coding programming',15],
 ['艺术 美术 美术创作 绘画 art',16],['摄影 拍照 摄影修图 photography',17],
 ['宠物 宠物日常 pets pet',18],['运动 健身 体育 运动健身 sports sport fitness',19],['旅行 旅游 旅行规划 travel',20]
].flatMap(([names,n])=>names.split(' ').map(name=>[name,n])));
function subjectFor(q){
 const key=q.trim().toLowerCase();
 return subjects.get(key)??subjects.get(key.replace(/^(?:我想学|想学|学习|我想找|学)(?=.{2,})/,'').replace(/(?:相关)?技能$/,''));
}
function rankSkills(items,query,group=-1,own=false,semantic=null){
  const q=query.normalize('NFKC').toLowerCase().trim();
  if(/^[-.\w]+\/[-.\w]+$/.test(q)&&items.some(x=>x.repo.toLowerCase()===q)){
    return items.filter(x=>x.repo.toLowerCase()===q&&(group===-1||x.group===group)&&(!own||/^JIUERNI\//.test(x.repo)))
      .map(item=>({item,score:100,matched:[],warning:'',similarity:0}));
  }
  const words=new Set(q.match(/[a-z0-9]+/g)||[]);
  const hits=[],subject=subjectFor(q);
  const anime=/动漫|二次元|番剧|日漫|漫画|漫剧|国漫|アニメ|\b(?:anime|manga|comics?|donghua)\b/i.test(q);
  for(const item of items){
    const design=group===4&&item.group===5;
    if(group!==-1&&item.group!==group&&!design&&!(group===7&&item.food)||own&&!['JIUERNI/order-check','JIUERNI/workskills-ai'].includes(item.repo))continue;
    const tags=new Set((item.terms+' '+item.title.split('|')[0]+' '+item.id.replaceAll('-',' ')+' '+item.repo.split('/')[0]).toLowerCase().split(/\s+/));
    const matched=[...tags].filter(k=>k&&!/^(a|an|and|of|to|with|the|in|on|for)$/.test(k)&&(/[\u3400-\u9fff]/.test(k)?q.includes(k):words.has(k)));
    const intent=q&&q.match(intents[item.id]||/(?!)/)?.[0];
    if(intent&&!matched.includes(intent))matched.unshift(intent);
    const exact=q&&(item.id===q||item.title.toLowerCase().split('|').includes(q));
    let score=matched.reduce((n,k)=>n+Math.min(5,k.length),0)+(intent?12:0);
    if(anime&&['baoyu-comic','visual-novel','video-animatic','video-beat-board'].includes(item.id))score+=item.id==='baoyu-comic'?24:12;
    if(item.atlas&&q&&q.includes(item.title.split('|')[1]))score+=12;
    if(subject===item.group&&subject!==undefined){score+=32;if(!matched.includes(q))matched.unshift(q)}
    if(q&&item.taskNames?.includes(q)){
      score+=50;
      if(!matched.includes(q))matched.unshift(q);
    }
    if(exact)score+=35;
    else if(q.length>1&&(item.id.includes(q)||item.title.toLowerCase().includes(q)||item.repo.toLowerCase().includes(q)))score+=8;
    const similarity=semantic?.[item.id]||0;
    if(similarity>=.45)score+=Math.min(20,(similarity-.40)*46);
    if(q&&!matched.length&&!exact&&score<=0)continue;
    if(q&&!matched.length&&!exact&&similarity>0&&similarity<.53&&score<8)continue;
    const warning=restriction(item,q);
    if(q&&score>0&&item.auto)score*=.88;
    if(!q||score>0)hits.push({item,score,matched,warning,similarity});
  }
  return hits.sort((a,b)=>b.score-a.score);
}
function planFor(items,query,group,ours,scores=[]){
  const pieces=splitTasks(query);
  const steps=[],seen=new Set();
  for(const [i,piece] of pieces.entries()){
    const top=rankSkills(items,piece,group,ours,scores[i])[0];
    if(top&&(top.score>=5||top.similarity>=.47)){
      if(!seen.has(top.item.id)){seen.add(top.item.id);steps.push({...top,piece})}
    }else if(pieces.length>1)steps.push({piece});
  }
  return steps;
}
if(typeof module!=='undefined')module.exports=Object.assign(rankSkills,{splitTasks,restriction,planFor,intents,subjectFor});
