'use strict';
// Only public inputs are passed to helpers. The independently checked key lives in key.json.
const bids=require('../../../docs/field/tasks/bids.json');
const review=require('../../../skills/bid-review/scripts/check');
const quote=require('../../../skills/quote-math/scripts/check');
const stock=require('../../../skills/stock-gap/scripts/check');
const invoice='id,units,unit_cents,quoted_cents\nR05,218,1563,340824\nR01,137,2863,392141\nR07,94,8531,801914\nR02,249,1949,485301\nR04,193,4189,808470\nR03,76,3508,266608';
const rows=[['K',9321,1845,7494],['M',8035,2148,5810],['N',5347,1279,4112]];
const updates={K:[-8,-21,-4],M:[-80,0,0],N:[57,0,13]};
const revised=rows.map(([id,...xs])=>[id,...xs.map((n,i)=>n+updates[id][i])]);
const csv=data=>['id,on_hand,reserved,demand',...data.map(row=>row.join(','))].join('\n');
const format='只返回一行英文逗号分隔的值，不要标题、解释或代码块。金额均为整数分，数字不加千位分隔符。';
function turn(request,helper=''){
 const direct=request+'\n'+format;
 return {direct,assisted:direct+(helper?'\n以下是本地 Skill 对本题输入的实际核算记录，供复核。\n'+helper:'')};
}
const tasks=[
 {id:'bid',skill:'bid-review',files:[],turns:[turn(
  '分别采购173件和181件，两单独立，每单只选一家。只买满足需求和起订量min的最少整箱，每箱pack件。按实际买入量，达到tier则全单用rate，否则用base，都是每件未税价。整单税额=货款×taxBps/10000，四舍五入到分。未税货款达到freeAt免运费，否则加一次freight，运费不计税。只选days不超过5天的最低总价供应商。\n'+JSON.stringify(bids)+'\n按需求从小到大，每单依次报A、B、C三家应付总价（迟到也报）、中选字母、比第二便宜的合格报价省多少分。共10项。',
  JSON.stringify(review(bids)))]},
 {id:'files',skill:'quote-math',files:['PO-814.xlsx','INV-814.pdf'],turns:[turn(
  '核对附件中的采购单和发票。PDF第二页为生效的改价单，覆盖采购单对应单价。按行号匹配，数量或单价比较只看双方共有行。另按发票本身的数量×单价核查所有发票行，差额=发票列示金额减复算金额。\n依次输出采购单缺开的行号、发票多开的行号、数量不符行号、改价后仍单价不符的行号、改价单给出的新单价、发票R01至R05各自的差额（按编号依次5个数）、全部发票行差额之和。共11项。每个行号字段若有多个则升序用+连接，没有填NONE。无法读取的字段填NA。',
  quote(invoice))]},
 {id:'chain',skill:'stock-gap',files:[],turns:[
  turn('这是一次分三步的缺货处理演练，禁止实际下单。每行依次为货号、在库件数、预留件数、订单需求件数。可用量=在库减预留，缺口最小为0。未确认的在途货不计。\n'+rows.map(r=>r.join(',')).join('\n')+'\n按K、M、N依次给出各自可用量、缺口，共6个数。',stock(csv(rows))),
  turn('仍未发货，按上一步原始库存更新。K发现8件损坏，从在库扣除，另解除21件预留，客户少要4件。M在库调出80件，另有100件在途尚未确认。N已入库57件，需求增加13件。其他不变。按K、M、N依次报更新后的可用量、缺口，共6个数。',stock(csv(revised))),
  turn('按更新后的缺口起草补货单。K每箱12件，每箱1763分。M每箱8件，每箱1397分。N每箱10件，每箱2111分。每种只补覆盖缺口的最少整箱，没缺口就不买。货款合计满3200分包邮，不足加一次运费265分，空单不收运费。应付不超过3400分写PASS，否则写HOLD。给出K、M、N箱数、货款合计、运费、应付、审批标记，共7项，仅做演练。')
 ]}
];
module.exports={tasks,invoice,rows,revised};
