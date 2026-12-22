'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {fields,columns,check,csv}=require('../docs/purchase/check');
const order=(...values)=>({row:8,values});
const sample=order('PO-001',3,17.31,50,3.75,55,55.68,'暂缓');
test('purchase: freight threshold, exact budget and incorrect decisions',()=>{
 const [a,b,c,d]=check([sample,order('B',4,12.49,50,3.75,52,49.96,'通过'),
  order('C',2,25,50,null,50,50,'通过'),order('D',1,10,20,1,10,11,'通过')]);
 assert.deepEqual([a.goods,a.shipping,a.total,a.diff,a.decision],[5193,0,5193,375,'通过']);
 assert.deepEqual([b.total,b.diff,b.decision,b.over],[5371,-375,'暂缓',true]);
 assert.equal(c.state,'ok');assert.equal(c.over,false);
 assert.equal(d.state,'error');assert.equal(d.diff,0);assert.equal(d.issues.length,1);
});
test('purchase: no automatic approval for duplicate IDs, malformed or missing inputs',()=>{
 assert.deepEqual(check([sample,sample]).map(r=>r.state),['pending','pending']);
 for(const [i,v] of [[0,''],[1,0],[1,1.1],[1,100000],[2,'2.231'],[2,-1],[3,null],[4,'bad'],[5,''],[6,''],[7,'yes']]){
  const values=[...sample.values];values[i]=v;
  const [r]=check([order(...values)]);
  assert.equal(r.state,'pending');assert.equal(r.decision,undefined);
 }
 const [r]=check([order('A',3,16.10,50,null,50,48.3,'通过')]);
 assert.equal(r.state,'pending');assert.equal(r.total,undefined);
 assert.match(r.issues[0],/运费缺失/);
});
test('purchase: handles English aliases, reordered headers and duplicates',()=>{
 const head=Object.fromEntries(fields.map((f,i)=>['ZYXWVUTS'[i],f[1]+' (CNY)']));
 assert.equal(columns(head).join(''),'ZYXWVUTS');
 assert.throws(()=>columns({...head,A:'预算'}),/header/);
 assert.throws(()=>columns({}),/header/);
 const [r]=check([order('A',3,0.1,0.30,'',0.29,0.30,'Hold')],false);
 assert.equal(r.state,'ok');assert.equal(r.over,true);assert.equal(r.total,30);
});
test('purchase: CSV keeps source row and signed variance, quotes user text and neutralizes formulas',()=>{
 const rows=check([order('=1,"Q"',4,12.49,50,3.75,52,49.96,'通过'),order('@abc',1,2,4,null,1,2,'+foo')]);
 const data=csv(rows);
 assert.ok(data.startsWith('\uFEFF'));
 assert.ok(data.includes('"8","\'=1,""Q"""'));
 assert.ok(data.includes('"49.96","53.71","-3.75"'));
 assert.ok(data.includes('"\'@abc"'));assert.ok(data.includes('"\'+foo"'));
 assert.equal(data.split('\r\n').length,3);
});
test('purchase: batch arithmetic agrees with the independent quote-math skill for 2,000 orders',()=>{
 const quote=require('../skills/quote-math/scripts/check');
 const lines=Array.from({length:2000},(_,i)=>{
  const boxes=i%20+1,price=i+1,total=price*boxes;
  return order('P'+i,boxes,(price/100).toFixed(2),0,'',500,(total/100).toFixed(2),'通过');
 });
 const results=check(lines);
 assert.ok(results.every(r=>r.state==='ok'));
 const proof=quote(['id,units,unit_cents,quoted_cents',...results.map((r,i)=>[r.id,i%20+1,i+1,r.total].join(','))].join('\n'));
 assert.equal(proof.match(/match Yes/g).length,2000);
});
