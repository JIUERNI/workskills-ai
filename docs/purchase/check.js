'use strict';
const PurchaseCheck=(()=>{
 const fields=[
  ['订单号','Order ID','采购单号','单号','订单编号','order'],
  ['箱数','Boxes','采购箱数','数量','qty'],
  ['每箱价格','Price per box','每箱单价','箱价','单价','unit price'],
  ['免邮门槛','Free shipping threshold','满多少免邮','包邮门槛','免邮金额'],
  ['未满时运费','Shipping fee','运费','未达标运费','基础运费'],
  ['预算上限','Budget','预算','预算金额','budget cap'],
  ['送审总额','Submitted total','送审金额','申请金额','申报总额','报价总额'],
  ['送审建议','Submitted decision','审批建议','原建议','decision']
 ];
 const key=s=>String(s).toLowerCase().replace(/\s+/g,'').replace(/[(（](元|cny|rmb)[)）]$/,'');
 function columns(headers){
  return fields.map(names=>{
   const keys=names.map(key),matches=Object.keys(headers).filter(k=>keys.includes(key(headers[k])));
   if(matches.length!==1)throw Error('header:'+names[0]+':'+names[1]);
   return matches[0];
  });
 }
 const money=n=>n==null?'—':(n<0?'-':'')+'¥'+(Math.abs(n)/100).toFixed(2);
 function cents(s){
  if(!/^\d{1,8}(\.\d{1,2})?$/.test(s))return null;
  const [a,b='']=s.split('.');
  return Number(a)*100+Number(b.padEnd(2,'0'));
 }
 function check(rows,zh=true){
  const t=(a,b)=>zh?a:b, counts=new Map();
  const clean=rows.map(({row,values})=>{
   const v=fields.map((_,i)=>String(values[i]??'').trim());
   if(v[0])counts.set(v[0],(counts.get(v[0])||0)+1);
   return {row,v};
  });
  return clean.map(({row,v})=>{
   const [id,q,,,,,,choice]=v,issues=[];
   const label=i=>fields[i][zh?0:1];
   const bad=i=>issues.push(label(i)+(v[i]?t('格式有误',' is invalid'):t('缺失',' is missing')));
   if(!id||id.length>80||id.startsWith('#!'))bad(0);
   else if(counts.get(id)>1)issues.push(t('订单号重复，请合并或更正','Duplicate ID. Merge or correct it.'));
   if(!/^[1-9]\d{0,4}$/.test(q))bad(1);
   const [price,min,fee,cap,claim]=v.slice(2,7).map(cents);
   const goods=price==null||!/^[1-9]\d{0,4}$/.test(q)?null:Number(q)*price;
   const free=goods!=null&&min!=null&&goods>=min;
   for(const [i,n] of [[2,price],[3,min],[4,fee],[5,cap],[6,claim]]){
    if(n==null&&!(i===4&&!v[i]&&(free||goods==null||min==null)))bad(i);
   }
   const yes=/^(通过|批准|approve|approved)$/i.test(choice);
   if(!yes&&!/^(暂缓|hold)$/i.test(choice))bad(7);
   const base={row,id:id.slice(0,80),claim,choice:choice.slice(0,32),issues};
   if(issues.length)return {...base,state:'pending'};
   const shipping=free?0:fee,total=goods+shipping,diff=claim-total,approve=total<=cap;
   const decision=approve?t('通过','Approve'):t('暂缓','Hold');
   if(diff){
    issues.push((diff>0?t('多报 ','Over by '):t('少报 ','Short by '))+money(Math.abs(diff)));
    if(free)issues.push(t('已满免邮门槛，无需运费','Free shipping applies'));
    else issues.push(t('未满免邮门槛，应计运费 ','Shipping due ')+money(fee));
   }
   if(yes!==approve)issues.push(t('预算判断应为「'+decision+'」','Change decision to '+decision));
   const proof=t('货款 '+money(goods)+(free?' ≥ ':' < ')+money(min)+'（免邮门槛），运费 '+money(shipping)+'。应付 '+money(total)+(approve?' ≤ ':' > ')+'预算 '+money(cap)+'。',
    'Goods '+money(goods)+(free?' ≥ ':' < ')+money(min)+' threshold. Freight '+money(shipping)+'. Total '+money(total)+(approve?' ≤ ':' > ')+money(cap)+' budget.');
   return {...base,goods,shipping,cap,total,diff,decision,proof,over:!approve,state:issues.length?'error':'ok'};
  });
 }
 const status=(s,zh)=>({pending:zh?'待补充':'Review',error:zh?'有差异':'Mismatch',ok:zh?'一致':'Match'})[s];
 function csv(rows,zh=true){
  const head=zh?['Excel 行号','订单号','核对结果','问题说明','送审总额（元）','应付金额（元）','差额（送审减应付，元）','送审建议','预算判断','货款（元）','应付运费（元）','预算（元）','计算依据']:
   ['Excel row','Order ID','Result','Issues','Submitted (CNY)','Due (CNY)','Submitted minus due (CNY)','Submitted decision','Budget check','Goods (CNY)','Freight (CNY)','Budget (CNY)','Calculation'];
  const amount=n=>n==null?'':(n/100).toFixed(2);
  const safe=s=>{
   const text=s.replace(/[\u0000-\u001f]/g,' ');
   return /^\s*[=+\-@＝＋－＠]/u.test(text)?"'"+text:text;
  };
  const lines=rows.map(r=>[r.row,safe(r.id),status(r.state,zh),r.issues.join(' / '),amount(r.claim),amount(r.total),amount(r.diff),safe(r.choice),r.decision,amount(r.goods),amount(r.shipping),amount(r.cap),r.proof]);
  return '\uFEFF'+[head,...lines].map(line=>line.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
 }
 return {fields,columns,check,status,csv,money};
})();
if(typeof module!=='undefined')module.exports=PurchaseCheck;
