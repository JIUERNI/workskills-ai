'use strict';
const WarningEngine=(()=>{
 // Route only a recognizable task. A related topic is not evidence of the same task.
 const topics=[
 ['invoice','Invoice matching|发票核对',/发票|对账|invoice|reconcil/i,'Match IDs before totals. Check missing lines, changed quantities and tax separately.|先按行号找漏项和多项，再核数量、单价和税额。总额相同也可能有错。','field-test/#audit'],
 ['click-target','Click-through rate|点击率达标',/点击率|click.through|\bctr\b/i,'Divide total clicks by total impressions. Treat zero impressions separately. Compare before rounding.|用总点击量除以总曝光量。曝光为零单列，先比目标值再四舍五入。','skills/click-target/'],
 ['reply-deadline','First response deadline|客服首次响应',/首响|首回|首次.{0,5}(回复|响应)|客服.{0,6}(超时|时限|回复时间|响应)|first (reply|response)|response time/i,'Check the start time, human reply and deadline. Confirm whether a reply at the limit counts.|先确认从哪一刻计时、机器人回复是否算数，再核对刚好到时限的情况。','skills/reply-deadline/'],
 ['stock-gap','Stock coverage|库存缺口',/库存|缺货|可用量|扣掉预留|预留后|inventory|stock (?:check|gap|coverage|level)/i,'Subtract reservations first. Confirm whether incoming units count, then compare with demand.|先扣掉预留量，再对需求。在途能不能算、刚好够用怎么判，都要写清。','skills/stock-gap/'],
 ['restock','Replenishment|补货计算',/补货|补库|restock|replenish/i,'Recalculate the shortfall after changes. Round up to whole packs before adding freight.|按变更后的需求重算缺口，向上取整到整箱，再按整单检查运费。','field-test/#audit'],
 ['po-confirmation-check','Order confirmations|采购回单',/回单|订单确认|供应商确认|采购单变更|order confirmation|purchase order changes/i,'Match the original line IDs, including leading zeros. Check dates and units even when totals agree.|按原行号核对，保留前导零。即使总价没变，也要逐行比交期、数量和单位。','order-check-benchmark/'],
 ['approval','Purchase approval|采购审批',/采购审批|审批.{0,6}(订单|采购)|采购.{0,8}(运费|预算|核对|放行|免邮)|运费.{0,5}(算错|多算|免收)|免邮|包邮门槛|采购单|采购订单|purchase (?:approval|order)|freight charge|free shipping/i,'Check the free-shipping threshold after rounding packs. Compare the final amount with the budget. Have a person approve.|先按整箱算货款，达到免邮门槛就别重复加运费。再比预算，交给负责人确认。','purchase-check/'],
 ['bid','Supplier comparison|供应商比价',/供应商比价|比价|整箱|最低价|compare (?:supplier|bid|price)|delivered price/i,'Align pack size, minimum order, delivery date and tax. Compare landed totals.|先对齐箱规、起订量、交期和含税口径，算上运费再选供应商。','tools/#packs'],
 ['quote-math','Quote totals|报价复算',/报价|单价|quote (?:total|check)|unit price/i,'Match each line to its quantity and unit. Recalculate in cents and flag rounding differences.|逐行对单位和件数。把单价统一到分再乘数量，单列舍入差额。','skills/quote-math/'],
 ['field-orders','Order delivery|订单交付',/交货|交期|发货|到货|交付日期|delivery date|shipping date/i,'Confirm whether the promise means dispatch or arrival. Check partial shipments.|确认承诺的是发出还是到达。分批发货时，分别核对每一批。','tools/#delivery'],
 ['field-logistics','Logistics|物流运输',/物流|运单|计费重|快递费|logistics|shipping cost/i,'Compare actual and volumetric weights. Check whether each parcel is rounded separately.|先比实重和体积重，问清每件取整还是合并取整。'],
 ['field-manufacturing','Quality inspection|生产质检',/质检|良品率|抽检|缺陷率|quality inspection|manufacturing/i,'Check if the rate counts faulty units or all defects. Separate rework from first-pass yield.|分清缺陷次数与不合格件数。返工合格不能计入首次通过。'],
 ['field-finance','Expense checks|财务核对',/报销|跨期入账|重复票据|冲销|reimbursement|expense report/i,'Check duplicate receipts, the accounting period and reversal signs.|核对票据是否重复、入账期间是否一致、冲销方向是否写反。'],
 ['field-ecommerce','E-commerce|电商运营',/优惠叠加|退款|电商|退货|促销|e-commerce|refund/i,'Exclude cancelled orders. Separate refunds and discount eligibility before calculating net sales.|剔除取消订单，单算退款，再检查优惠能否叠加。'],
 ['field-support','Customer support|客户服务',/客服|工单|结单|客户投诉|customer support|support ticket/i,'Check ticket status and customer confirmation. Flag promises that need approval.|核对工单状态和客户确认记录，重点看回复里有没有未经批准的承诺。'],
 ['field-marketing','Marketing analytics|营销分析',/营销分析|转化率|获客成本|投放回报|广告投放|marketing analytics|conversion rate/i,'Check attribution windows, unique users and the denominator. Separate percentage points from percent changes.|统一归因时间窗和去重规则，核对分母，分清百分点和相对增幅。'],
 ['field-project','Project planning|项目协作',/项目排期|里程碑|项目进度|项目管理|项目计划|project (?:plan|schedule|management)/i,'Mark dependencies and shared owners. Recheck working days and the critical path.|标出前置任务、共用人手和非工作日，复查并行任务能否同时开始。'],
 ['rewrite','Rewrite copy|文案改写',/去\s*ai\s*味|润色|改写|简化文案|rewrite|humanize/i,'Retain dates, exclusions and commitments. Compare the scope of each promise with the original.|圈出期限、否定词和适用范围。“到期不自动扣费”不能缩成“不扣费”。','review-board/']
 ];
 const local=['Qwen2.5-1.5B-Instruct','Qwen2.5-0.5B-Instruct','SmolLM2-360M-Instruct','Qwen2.5-0.5B-Instruct (ONNX INT8)'];
 const assistants=[['deepseek',/deep\s*seek|(?:^|[^a-z])ds(?:$|[^a-z])|深度求索/i],['doubao',/豆包|doubao/i],['claudeCode',/claude\s*code/i],['claude',/claude/i],['codex',/codex/i],['chatgpt',/chat\s*gpt/i],['gemini',/gemini/i],['workbuddy',/work\s*buddy/i],['qwen',/通义|千问|qwen/i],['kimi',/kimi/i],['cursor',/cursor/i],['trae',/trae/i],['copilot',/copilot/i],['openclaw',/openclaw/i],['coze',/coze|扣子/i]];
 function assistant(text){
  const s=text.normalize('NFKC');
  return local.find(x=>s.toLowerCase().includes(x.toLowerCase())&&/onnx/i.test(s)===x.includes('ONNX'))||assistants.find(([,re])=>re.test(s))?.[0]||'';
 }
 function detect(text){
  const q=text.normalize('NFKC').trim();
  if(!q||/翻译|海报|写邮件|translate|poster/i.test(q))return '';
  if(/改写|润色|去\s*ai\s*味|rewrite|humanize/i.test(q))return 'rewrite';
  if(/补货审批|采购审批|审批采购|采购订单.{0,10}(运费|审批)|采购单.{0,8}(运费|审批)|purchase approval/i.test(q))return 'approval';
  return topics.find(x=>x[2].test(q))?.[0]||'';
 }
 function evidence(index,model,task){
  if(!model||!index)return [];
  const groups=index.filter(g=>g.model===model);
  let job=task;
  if(model==='doubao'||model==='deepseek'){
   if(task==='stock-gap'&&!groups.some(g=>g.job===task))job='restock';
   if(task==='po-confirmation-check')job='field-orders';
  }
  return groups.filter(g=>g.job===job);
 }
 function decide(rows,task){
  const base=rows.find(x=>x.skill===task&&x.source==='local'),test=rows.find(x=>x.skill==='retest-'+task&&x.source==='retest');
  const usable=x=>x.total>=24&&x.yes>=10&&x.total-x.yes>=10&&x.after*4<=x.total&&x.fixed-x.lost>=2&&x.lost/x.total<=.15&&!x.invalid;
  const verified=!!(base&&test&&base.model===test.model&&base.sha&&base.sha===test.sha&&base.suite!==test.suite&&[base,test].every(usable));
  const main=base||rows.find(x=>x.skill!=='row-brief');
  return {verified,main,test};
 }
 return {topics,local,assistant,detect,evidence,decide};
})();
if(typeof module!=='undefined')module.exports=WarningEngine;
