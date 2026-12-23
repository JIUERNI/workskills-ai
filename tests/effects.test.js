'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fx=require('../docs/effect-match'),effects=require('../eval/effects'),db=require('../eval/database');
const records=db.records(),trials=effects.trials(records),rows=effects.summarize(trials);
test('Each published observation belongs to one matched arm and one evidence source',()=>{
 assert.equal(trials.length,records.length+2*2*(12+200));
 assert.equal(rows.reduce((a,r)=>a+r.n,0),trials.length);
 for(const x of db.summarize(records)){
  const r=rows.find(r=>r.job===x.job&&r.agent===x.model&&r.skill===x.mode);
  assert.equal(r.passed,x.correct);assert.equal(r.n,x.total);
  assert.equal(r.improved,x.gains);assert.equal(r.regressed,x.losses);
  assert.ok(Number.isFinite(r.medianMs));assert.equal(r.apiCost,0);
 }
 for(const x of rows.filter(x=>x.source==='web')){assert.equal(x.apiCost,null);assert.equal(x.medianMs,null)}
 assert.throws(()=>effects.summarize(trials.slice(1)),/Unpaired/);
 assert.throws(()=>effects.summarize([...trials,trials[0]]),/Unpaired/);
});
test('Task routing, unknown charges, failure and speed use separate criteria',()=>{
 assert.equal(fx.intent('帮我查库存够不够'),'stock-gap');
 assert.equal(fx.intent('翻译报价单'),'');
 assert.equal(fx.intent('采购审批'),'approval');
 assert.equal(fx.intent('查点击率'),'click-target');
 assert.ok(fx.free('希望免费完成'));
 const options={job:'approval',agent:'doubao'};
 assert.equal(fx.order(rows,options)[0].passed,143);
 assert.equal(fx.order(rows,options)[0].skill,'direct');
 assert.equal(fx.order(rows,{...options,priority:'free'}).length,0);
 assert.equal(fx.order(rows,{job:'stock-gap',agent:'workbuddy'}).length,0);
 const speed=fx.order(rows,{job:'stock-gap',priority:'speed'});
 assert.equal(speed[0].medianMs,Math.min(...speed.map(x=>x.medianMs)));
});
test('Batch grading never coerces extra answers or mixes billing currencies',()=>{
 assert.equal(fx.grade('yes, N Y no',['Y','N','N','N']),3);
 assert.equal(fx.grade('yes, yes',['Y']),null);
 assert.equal(fx.salesGrade('A,10000,0,5000\nD,0,9125,0\nC,9200,500,4600\nB,10000,1300,5000'),4);
 assert.equal(fx.salesGrade('A,10000,0,5000\nA,0,9125,0\nC,9200,500,4600\nB,10000,1300,5000'),null);
 assert.equal(fx.salesGrade('A,10000,0,5000\nD,0,9125,0\nC,9200,500,4600\nB,10000,1300,3333'),3);
 assert.deepEqual(fx.costs([{unit:'CNY',micros:0},{unit:'USD',micros:12},{unit:'CNY',micros:null}]),[{unit:'CNY',n:1,total:0},{unit:'USD',n:1,total:0.000012}]);
});
test('Import grades the matching task, strips raw inputs and distinguishes unknown charges',()=>{
 const config={test:'test1',agents:['kimi'],skills:['direct'],routes:['chat'],sales:false,answers:['Y','N','N','Y']};
 const sample={runId:'a',agent:'kimi',skill:'direct',route:'chat',ms:230,amount:0,unit:'CNY',answer:'Y N N Y',note:'private'};
 const parse=(data,prior=[])=>fx.importTrials(JSON.stringify({test:'test1',runs:data}),config,prior);
 const rows=parse([sample,{...sample,runId:'b',amount:null}]);
 assert.equal(rows[0].correct,4);assert.ok(!('answer' in rows[0])&&!('note' in rows[0]));
 assert.equal(fx.personal(rows,'','free').length,0);
 assert.equal(fx.personal(rows,'','quality')[0].rate,1);
 assert.throws(()=>parse([sample],rows));assert.throws(()=>parse([sample,sample]));
 for(const change of [{ms:-1},{amount:-1},{unit:'EUR'},{answer:'Y'},{route:'workflow'},{agent:'someone'}])assert.throws(()=>parse([{...sample,...change}]));
});
test('Public dataset is identical in both languages and excludes local usage',()=>{
 for(const lang of ['en','zh']){
  const html=require('node:fs').readFileSync('docs/'+lang+'/results/index.html','utf8');
  const payload=JSON.parse(html.match(/id="fxData">(.*?)<\/script>/)[1]);
  assert.deepEqual(payload.rows,rows);
  assert.ok(!JSON.stringify(payload).includes('ws.effects.'));
 }
});
