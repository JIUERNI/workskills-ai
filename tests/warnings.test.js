'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../docs/warning-engine'),index=require('../docs/data/model-errors.json'),summary=require('../docs/data/warnings.json');
const checks=require('../eval/warning-check'),raw=require('../docs/data/risk-check.json');
const q='Qwen2.5-1.5B-Instruct',task='stock-gap';
const decision=(model,job)=>W.decide(W.evidence(summary.rows,model,job),job);
test('common Chinese and English tasks resolve without treating every query as a warning',()=>{
 for(const [text,job] of [
  ['看看扣掉预留后库存够不够','stock-gap'],['核对采购订单','approval'],['豆包审批采购订单','approval'],['帮忙核对采购回单','po-confirmation-check'],
  ['客户首次回复有没有超时','reply-deadline'],['先对账，核对发票','invoice'],['复查点击率','click-target'],['供应商比价','bid'],
  ['DS 对比供应商比价','bid'],['核对采购报价','quote-math'],['check stock coverage','stock-gap'],['compare supplier prices','bid'],
  ['check first response time','reply-deadline'],['invoice matching','invoice'],['写邮件追交期',''],['翻译报价',''],['宠物摄影',''],['','']
 ])assert.equal(W.detect(text),job,text);
 for(const [text,id] of [['ＤＳ 核对库存','deepseek'],['查库存用豆包','doubao'],['Claude Code','claudeCode'],['通义千问','qwen'],['Qwen2.5-1.5B-Instruct',q],['Qwen2.5-0.5B-Instruct (ONNX INT8)',W.local[3]],['orders','']])assert.equal(W.assistant(text),id);
});
test('every fresh question has a separate sheet, known reference, and exactly two arms',()=>{
 const rows=checks.tasks();
 checks.verify(raw,rows);
 assert.equal(raw.runs.length*rows.length,768);
 const old=new Set(require('../eval/database').records().filter(r=>r.mode==='direct').map(r=>r.prompt));
 const sheets=new Set(),byJob={};
 for(const row of rows.filter(r=>r.mode==='direct')){
  assert(!old.has(row.prompt));
  const sheet=row.prompt.split('\n').slice(1,7);
  assert(!sheets.has(sheet.join()));sheets.add(sheet.join());
  const target=row.claim.match(/row (R\d)/)[1],line=sheet.find(x=>x.startsWith(target+','));
  const [a,b,c]=line.split(',').slice(1).map(Number);
  const result={'stock-gap':a>=b+c,'quote-math':a*b===c,'reply-deadline':a+c>=b,'click-target':100*a>=b*c}[row.job];
  assert.equal(row.expected,result?'Y':'N');
  const peers=rows.filter(r=>r.id===row.id);
  assert.equal(peers.length,2);assert(peers.every(r=>r.expected===row.expected&&r.claim===row.claim));
  byJob[row.job]=(byJob[row.job]||0)+Number(result);
 }
 assert.equal(sheets.size,128);assert.deepEqual(Object.values(byJob),[16,16,16,16]);
 assert.throws(()=>checks.verify({...raw,runs:raw.runs.slice(1)},rows));
});
test('recommendations are scoped to exact weights and calculator revision with two samples',()=>{
 assert.deepEqual(require('../eval/warning-summary')(index.groups),summary.rows);
 const d=decision(q,task);assert(d.verified);assert.equal(d.test.after,1);
 for(const m of ['doubao','deepseek','qwen','codex','workbuddy',...W.local.filter(x=>x!==q)])assert(!decision(m,task).verified);
 assert.equal(decision('qwen',task).main,undefined);
 assert.equal(decision('deepseek','approval').main.before,106);
 assert.equal(decision('deepseek','restock').main.total,4);
 assert(!W.decide([d.main],task).verified);
 for(const patch of [{model:'doubao'},{sha:'stale'},{invalid:1},{total:4},{yes:0},{lost:5},{fixed:1},{after:9},{suite:d.main.suite}])
  assert(!W.decide([d.main,{...d.test,...patch}],task).verified);
});
test('extra rule tests keep partial pilots and runtime configurations distinct',()=>{
 const all=index.groups.filter(g=>g.source==='field');
 const n=m=>all.filter(g=>g.model===m).reduce((sum,g)=>sum+g.records.length,0);
 for(const m of W.local)assert.equal(n(m),200);
 for(const m of ['deepseek','doubao'])assert.equal(n(m),6);
 const pack=require('../docs/field/cases.json');
 for(const g of all)for(const r of g.records)assert(pack.rows.some(q=>q.id===r.qid&&q.mode==='direct'&&q.expected===r.expected));
});
