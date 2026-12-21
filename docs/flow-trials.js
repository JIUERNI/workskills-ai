'use strict';
// Bounded, independent calculations. No workflow code is loaded or executed.
const TrialMath={
 'quote-shift':[['Old price|原价','New price|新价'],[10,12],([a,b])=>[100*(b-a)/a,'%','Price change|价格变化']],
 'sales-day':[['Order A|订单甲','Order B|订单乙'],[30,70],([a,b])=>[(a+b)/2,'','Average · two orders, no refunds|客单价 · 两笔无退款订单']],
 'run-history':[['Distance (km)|距离（公里）','Time (min)|用时（分钟）'],[5,30],([a,b])=>[b/a,' min/km','Average pace|平均配速']],
 'print-size':[['Width (in)|宽（英寸）','Height (in)|高（英寸）','PPI'],[6,4,300],([a,b,c])=>[Math.round(a*c)+' × '+Math.round(b*c),' px','Target|目标尺寸']],
 hours:[['Entry A (min)|记录甲（分钟）','Entry B (min)|记录乙（分钟）'],[30,45],([a,b])=>[a+b,' min','Total|项目合计']],
 'stock-abc':[['Units A|销量甲','Units B|销量乙','Units C|销量丙'],[80,15,5],([a,b,c])=>[100*a/(a+b+c),'%','Volume share of A|甲的销量占比']]
};
function flowTrial(body,id){
 const trial=TrialMath[id];if(!trial)return;
 const [labels,values,compute]=trial,form=tag(body,'section','','flowTrial');
 tag(form,'b',t('Try a calculation · local example only|试算一下 · 仅本地样例'));
 const row=tag(form,'div','','flowSelects');
 const fields=labels.map((label,i)=>{
  const f=tag(tag(row,'label',t(label)),'input');f.type='number';f.step='any';f.min='0.000001';f.max='1000000';f.value=values[i];f.oninput=update;return f;
 });
 const result=tag(form,'output');result.setAttribute('aria-live','polite');
 function update(){
  if(fields.some(n=>!n.value||!n.validity.valid)){result.textContent=t('Use positive values up to one million.|请输入不超过一百万的正数。');return}
  const [v,unit,name]=compute(fields.map(n=>n.valueAsNumber));
  result.textContent=t(name)+' · '+(typeof v==='number'?Number(v.toFixed(2)):v)+unit;
 }
 update();body.insertBefore(form,body.querySelector('.actions'));
}
if(typeof module!=='undefined')module.exports=TrialMath;
