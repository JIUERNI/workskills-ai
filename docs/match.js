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
// Require both an object and an action before routing conversational requests.
// A direct calculator may be useful even when no workflow fits the requested output.
// Keep page routing separate from Skill / Workflow scores.
function directAction(text){
 const q=text.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
 if(!q||/翻译|海报|写文案|广告|translate|poster|ad copy/.test(q))return null;
 const order=/采购单|采购订单|核单|订单|采购表|\bpurchase orders?\b|\bpo\b|\borders?\b/.test(q);
 const check=/核对|复核|对账|验算|检查|核算|查错|审核|超预算|批量|excel|xlsx|check|verify|audit|reconcile|over budget/.test(q);
 const task=taskIntent(q);
 if(/发票|invoice|回单|order confirmation/.test(q)&&!task?.tool)return null;
 if(/免邮|包邮|送审总额|送审金额|免运费|free shipping|shipping threshold|submitted total|批量核单/.test(q)||
    (order&&check&&!task?.tool&&!/合并|merge|combine/.test(q))||
    /^(采购核对|采购复核|核对采购|采购核算|excel ?批量核对|批量核对采购|采购查错|核对运费)$/.test(q))
  return {path:'purchase-check/',label:'Check orders in Excel|Excel 批量核对采购单',note:'Check totals, free shipping and budgets locally. Download a report.|核对送审总额、免邮和预算，生成错误报告。',sample:true};
 if(/核对\s*ai\s*答案|检查\s*ai\s*(的)?(计算|答案)|verify ai answers?/.test(q))
  return {path:'field-test/#audit',label:'Check an AI answer|核对 AI 答案',note:'Compare a purchase calculation with the original data.|对照采购原始数据，检查 AI 算得对不对。'};
 const key=task?.tool||(/^(比价|供应商比价|含运费比价|compare suppliers)$/.test(q)?'packs':null);
 if(!key)return null;
 const labels={packs:'Compare totals with shipping|整箱比价，算含运费总价',change:'Calculate a price change|算报价涨幅和整批差额',delivery:'Check dates and draft a reply|核对交期，拟一封回复'};
 return {path:'tools/#'+key,label:labels[key],note:'Enter your figures locally. No sign-in.|填入自己的数字，本机计算，免登录。'};
}
function taskIntent(text){
 const q=text.normalize('NFKC').toLowerCase().trim();
 const lead=/客户|联系人|线索|通讯录|\b(?:contacts?|clients?|leads?|customers?)\b/.test(q);
 if(lead&&!/重复(下单|购买|投诉|支付|付款|咨询)|重复的?订单|repeat (order|purchase)/.test(q)&&/去重|查重|重复|录了?两次|录入两次|录入了两次|同一个.{0,8}(两|多|2)次|dedup|duplicat|entered twice/.test(q))
  return {skill:'validate-data',flow:'lead-clean',reason:'Duplicate contacts|客户记录重复'};
 const invoice=/发票|invoice/.test(q);
 if(invoice&&/对账|匹配|订单|采购单|\bpo\b|purchase order|reconcil/.test(q))
  return {skill:'po-confirmation-check',flow:'po-match',reason:'Invoice reconciliation|发票与订单核对'};
 const delivery=/交期|交货期|交货日|到货日|延迟交货|延期交付|交货时间|到货时间|delivery date|delivery delay|delayed delivery|late shipment/.test(q);
 const reply=/回复|回信|回邮件|怎么回|答复|reply|respond|response/.test(q);
 if((delivery&&!/查(一下)?交期$|交期翻译|交期怎么翻译/.test(q))||(/回单|供应商|supplier/.test(q)&&/延期|推迟|延后|delay/.test(q)))
  return {tool:'delivery',skill:reply?'draft-response':'po-confirmation-check',flow:null,reason:'Check the revised delivery date|核对交期变化'};
 const pack=/整箱|单件买|散买|按件买|每箱|装箱数|箱规|per (box|case|pack)|full (boxes|packs|cases)|by the (box|case)/.test(q);
 if((pack&&/元|价|便宜|省|运费|成本|买|单件|按件|price|cheaper|shipping|cost|buy|[$€¥]/.test(q))||/到手价|整单比价|含运费比价|离线比价|本地比价|整箱比价|delivered price/.test(q))
  return {tool:'packs',skill:'quote-units',alternate:'supplier-quote-request',flow:null,reason:'Pack sizes and shipping|箱规与运费'};
 const prices=/报价|调价|单价|涨价|降价|价格|每件|每个|\d\s*元|price|quotes?|per unit|[$€¥]/.test(q);
 if(prices&&/涨|调价|降价|跌|降了|上调|下调|便宜了|贵了|涨幅|降幅|变动|变化|差价|两期|新旧|原价|increase|decrease|change|rose|went (up|down)|previous|last (month|year)|from .{1,18} to /.test(q))
  return {tool:'change',skill:'quote-audit',flow:'quote-shift',reason:'Price change over time|新旧报价变化'};
 if(/回单|订单确认|order confirmation|核对(采购)?订单/.test(q)&&!invoice)
  return {skill:reply?'draft-response':'po-confirmation-check',flow:null,reason:'Order confirmation|采购回单'};
 if(/excel|xlsx|工作簿|workbooks?/.test(q)&&/合并|拼成|放进同一个|汇成|merge|combine/.test(q))
  return {skill:'row-brief',flow:'merge-books',reason:'Merge workbooks|合并工作簿'};
 return null;
}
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
  const hits=[],subject=subjectFor(q),task=taskIntent(q);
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
    if(task&&(item.id===task.skill||item.id===task.alternate)){
      score+=item.id===task.skill?40:25;
      const reason=task.reason.split('|')[Number(/[\u3400-\u9fff]/.test(q))];
      if(!matched.includes(reason))matched.unshift(reason);
    }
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
if(typeof module!=='undefined')module.exports=Object.assign(rankSkills,{splitTasks,restriction,planFor,intents,subjectFor,taskIntent,directAction});
