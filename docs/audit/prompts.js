'use strict';
function auditPrompts({kind,source,audit}){
 const format='每个编号一行，使用英文逗号分隔，按题中顺序，不要表头、解释、空行或代码块。钱用整数分，数字无千位符号。';
 const make=(direct,evidence)=>({direct:direct+'\n'+format,assisted:direct+'\n'+format+'\n附本地 Skill 的中间计算记录，供核对。\n'+evidence});
 if(kind==='bid'){
  const list=audit.evidence.map(x=>[x.need,x.id,x.units,x.goods,x.tax,x.freight].join(','));
  return [make('逐单独立比价。demand是需求件数列表，按顺序编号P1、P2依次类推。deadlines是相应交期上限，days不超过上限才合格。每单只买满足需求和起订量min的最少整箱，每箱pack件。实购件数达到tier则全单每件用rate，否则用base。税额按未税货款乘taxBps除10000，整单四舍五入到分。未税货款达到freeAt免运费，否则另加一次freight，不计运费税。\n'+JSON.stringify(source)+'\n依次报编号、按原顺序每家应付总价（含迟到者）、合格最低价供应商、比合格第二名省多少。并列第一用+按字母顺序连接，差额为0。无人合格填NONE，不足两家差额填NA。','需求,供应商,实购件数,货款,税额,运费\n'+list.join('\n'))];
 }
 if(kind==='files'){
  return [make('分别核对附件中的每个采购批次。合同改价页如有则覆盖采购单对应单价。按行号匹配，缺开=仅采购单有，多开=仅发票有。多开行归到行号前缀对应的批次，只有一个批次则归该批。只在共有行中比较数量和单价。另对所有发票行（含多开）以发票本身数量×单价复算，差额=发票列示金额减复算金额。\n每批按批次升序写7项，依次是批次、缺开行号、多开行号、数量不符行号、单价不符行号、差额非零行号、该批差额之和。行号写完整，多个用+按升序连接，没有填NONE。','发票行号,复算金额,差额\n'+audit.evidence.map(r=>[r.id,r.calc,r.delta].join(',')).join('\n'))];
 }
 const initial=(typeof module==='undefined'?WorkAudit:require('./core')).stock(source,false);
 return [make('这是两轮补货模拟，禁止下单。各货号独立。下面每行是货号、在库、预留、需求、每箱件数、每箱价格。可用=在库减预留，缺口=需求减可用且最低为0。\n'+source.map(r=>r.slice(0,6).join(',')).join('\n')+'\n逐行给出货号、可用、缺口，共3项。',initial.evidence.join('\n')),
 make('以上均未发货。以下是各货号在库、预留、需求的有符号变动，分别加到原值上。\n'+source.map(r=>[r[0],...r.slice(6)].join(',')).join('\n')+'\n按新缺口最少整箱补齐，每个货号单独发货，货款满5000免运费，不足收375，空单免运费。含运费应付不超过5500填PASS，否则HOLD。依次报货号、新可用、新缺口、箱数、货款、运费、应付、审批标记，共8项。',audit.evidence.join('\n'))];
}
if(typeof module!=='undefined')module.exports=auditPrompts;
