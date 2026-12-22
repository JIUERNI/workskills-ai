'use strict';
const a=require('../../docs/audit/core');
const inputs=require('./input.json');
const observed=require('../../docs/audit/observed.json');
const refs=[a.bids(inputs.bid),a.stock(inputs.stock,false),a.stock(inputs.stock),a.files(inputs.orders,inputs.invoice)];
function evaluate(arm){
 if(arm.length!==refs.length)throw Error('Incomplete run');
 const graded=refs.map((ref,i)=>a.compare(arm[i],ref));
 if(graded.some(g=>!g||g.unexpected.length))throw Error('Empty or unrecognized response');
 const pass=i=>graded[i].rows.filter(r=>r.pass).map(r=>r.id);
 return [pass(0),pass(2).filter(id=>pass(1).includes(id)),pass(3)];
}
function score(run){
 const direct=evaluate(run.direct),assisted=evaluate(run.assisted);
 const before=direct.flat(),after=assisted.flat();
 return {direct,assisted,before:before.length,after:after.length,
  fixed:after.filter(id=>!before.includes(id)),lost:before.filter(id=>!after.includes(id))};
}
const report=Object.fromEntries(['doubao','deepseek'].map(name=>[name,score(observed[name])]));
if(require.main===module)console.log(JSON.stringify(report,null,2));
module.exports={report,refs,score};
