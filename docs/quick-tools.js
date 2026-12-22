'use strict';
(()=>{
 const $=id=>document.getElementById('qt'+id);
 const cn=document.documentElement.lang.startsWith('zh');
 const t=(zh,en)=>cn?zh:en;
 const form=$('Form'),output=$('Output'),dialog=$('Dialog');
 const panels=[...form.querySelectorAll('[data-panel]')];
 const inputs=panel=>[...panel.querySelectorAll('input')];
 const drafts=new Map();
 let current,kind,reply;
 const money=cents=>(cents/100).toFixed(2);
 function priceResult(r){
  const d=money(Math.abs(r.diff)),who=r.diff>0?'B':'A';
  const title=r.diff===0?t('两家总价相同','Same total'):t(who+' 省 '+d,'Save '+d+' with '+who);
  const rows=[r.a,r.b].map((v,i)=>{
   const [size,price,fee]=inputs(current).slice(1+3*i,4+3*i).map(x=>x.value.trim());
   return [(i?'B':'A')+' · '+v.packs+(Number(size)===1?t(' 件 × ',' units × '):t(' 箱 × ',' packs × '))+price+' + '+fee,money(v.total),
    Number(size)===1?t('按件购买。','Sold singly.'):t('每箱 '+size+' 件，共 '+v.items+' 件，多买 '+v.extra+' 件。',size+' per pack, '+v.items+' units, '+v.extra+' extra.')];
  });
  const a=money(r.a.total),b=money(r.b.total);
  return {title,rows,note:t('按整箱向上取整，含运费。请另核对起订量和折扣。','Rounded up to whole packs, shipping included. Check minimums and discounts.'),
   draft:t(`你好，按需要的 ${r.qty} 件计算，A 需订 ${r.a.items} 件，含运费合计 ${a}。B 需订 ${r.b.items} 件，含运费合计 ${b}。${title}。请确认库存和交期后再决定。`,
    `For ${r.qty} units, A supplies ${r.a.items} for ${a} including shipping. B supplies ${r.b.items} for ${b} including shipping. ${title}. Please check stock and lead times before ordering.`)};
 }
 function changeResult(r){
  const rate=Math.abs(r.rate);
  const pct=rate>0&&rate<.01?t('不足 0.01%','under 0.01%'):Number(rate.toFixed(2))+'%';
  const title=!r.diff?t('单价不变','Price unchanged'):r.diff>0?t('单价上涨 ','Price up ')+pct:t('单价下降 ','Price down ')+pct;
  const diff=money(Math.abs(r.diff));
  const note=t(`共 ${r.qty} 件，${r.diff>0?'多付 '+diff:r.diff<0?'少付 '+diff:'总价不变'}。`,
   `For ${r.qty} units, ${r.diff>0?'pay '+diff+' more':r.diff<0?'save '+diff:'the total stays the same'}.`);
  const question=r.diff>0?t('请问调价何时生效？本批可否沿用原价？','When does this increase take effect? Could we keep the previous price for this batch?'):t('请确认报价有效期和交货安排。','Please confirm how long this quote is valid and the delivery schedule.');
  return {title,note,rows:[[t('原价','Before')+' · '+money(r.old)+' × '+r.qty,money(r.old*r.qty)],[t('新价','After')+' · '+money(r.now)+' × '+r.qty,money(r.now*r.qty)]],
   draft:t(`您好，收到报价。原单价为 ${money(r.old)}，本次为 ${money(r.now)}。${note}${question}谢谢！`,
    `Thank you for the quote. The previous unit price was ${money(r.old)} and the new one is ${money(r.now)}. ${note} ${question}`)};
 }
 function deliveryResult(r){
  const days=Math.abs(r.days);
  const title=!days?t('到货日不变','Same arrival date'):t('预计'+(r.days>0?'晚到 ':'提前 ')+days+' 天',days+(days===1?' day':' days')+(r.days>0?' later':' earlier'));
  const rows=[[t('原定到货','Original'),r.before],[t('预计到货','Revised'),r.after]];
  if(r.need)rows.push([t('用货日','Needed by'),r.need]);
  const note=r.late===null?t('还没有用货日，暂时无法判断是否来得及。','Add the date you need the goods to check the timing.'):
   r.late===0?t('预计用货当天到，请确认具体时段。','Due on the day you need it. Check arrival time.'):
   t('预计比用货日'+(r.late>0?'晚 ':'早 ')+Math.abs(r.late)+' 天。',Math.abs(r.late)+(Math.abs(r.late)===1?' day':' days')+(r.late>0?' after':' before')+' the required date.');
  const ask=r.late>0?t(`我们需要在 ${r.need} 用货。能否提前或分批到货？请确认首批数量和日期。`,
    `We need the goods on ${r.need}. Could you deliver earlier or split the shipment? Please confirm the first quantity and date.`):
   t('请确认到货时段和数量，我们核实后再回复。','Please confirm the arrival time and quantity so we can review the schedule.');
  return {title,rows,note,draft:t(`您好，原定到货日为 ${r.before}，目前预计 ${r.after} 到货。${ask}谢谢！`,
    `Hello, the original arrival date was ${r.before}. The current estimate is ${r.after}. ${ask} Thank you.`)};
 }
 function append(parent,tag,text){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 }
 function refresh(){
  const fields=inputs(current),values=fields.map(x=>x.value.trim());
  const seeded=fields.filter(x=>x.dataset.seeded).length;
  $('State').textContent=seeded===values.length?t('样例数据','Example'):seeded?t('仍有样例值','Some example values'):t('手动填写','Your inputs');
  $('Sample').disabled=seeded===values.length;
  $('Clear').disabled=!values.some(Boolean)&&!fields.some(x=>x.validity.badInput);
  $('Help').textContent=kind==='delivery'?t('按自然日计算，可跨年。','Calendar days, including across years.'):t('件数填正整数，金额最多两位小数。每项上限 100 万。','Whole units and up to two decimals for prices. Limit 1,000,000 per field.');
  output.replaceChildren();reply='';$('Write').disabled=true;
  const missing=fields.find(x=>x.validity.badInput||!x.validity.valid);
  if(missing){append(output,'p',t('请填写或检查「','Enter or check ')+missing.parentElement.firstChild.textContent+(cn?'」。':''));return}
  let result;
  try{result=QuickMath.calculate(kind,values)}
  catch{
   append(output,'p',kind==='delivery'?t('请检查日期。','Check the dates.'):t('请检查件数和金额。单价必须大于 0，运费可以填 0。','Check units and amounts. Prices must be positive. Shipping may be zero.'));
   return;
  }
  const data=({packs:priceResult,change:changeResult,delivery:deliveryResult})[kind](result);
  append(output,'strong',data.title);
  for(const [label,amount,hint] of data.rows){
   const line=append(output,'div','');append(line,'span',label);append(line,'b',amount);
   if(hint)append(output,'small',hint);
  }
  append(output,'p',data.note);
  reply=data.draft;
  $('Write').disabled=false;
 }
 function setFields(panel,example){
  drafts.delete(panel);
  for(const x of inputs(panel)){
   x.value=example?x.dataset.sample:'';
   if(example)x.dataset.seeded='1';else delete x.dataset.seeded;
  }
 }
 function select(){
  current=panels.find(p=>'#'+p.dataset.panel===location.hash)||panels[0];
  kind=current.dataset.panel;
  for(const p of panels){
   p.hidden=p!==current;
   for(const x of inputs(p))x.disabled=p.hidden;
  }
  for(const b of document.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',b.dataset.tool===kind);
  for(const row of document.querySelectorAll('[data-related]'))row.hidden=row.dataset.related!==kind;
  if(dialog.open)dialog.close();
  refresh();
 }
 for(const p of panels)setFields(p,true);
 for(const b of document.querySelectorAll('[data-tool]'))b.onclick=()=>{
  history.replaceState(null,'','#'+b.dataset.tool);select();
 };
 window.addEventListener('hashchange',select);
 form.onsubmit=e=>e.preventDefault();
 form.oninput=e=>{delete e.target.dataset.seeded;drafts.delete(current);refresh()};
 $('Clear').onclick=()=>{setFields(current,false);refresh();inputs(current)[0].focus()};
 $('Sample').onclick=()=>{
  if(inputs(current).some(x=>x.value&&!x.dataset.seeded)&&!confirm(t('用样例替换当前工具里填好的内容？','Replace your entries with the example?')))return;
  setFields(current,true);refresh();
 };
 $('Write').onclick=()=>{
  if(!reply)return;
  $('Draft').value=drafts.get(current)??reply;$('Copied').textContent='';dialog.showModal();
 };
 $('Draft').oninput=()=>{drafts.set(current,$('Draft').value);$('Copied').textContent=''};
 $('Close').onclick=()=>dialog.close();
 $('Copy').onclick=async()=>{
  const field=$('Draft');
  if(!field.value.trim()){$('Copied').textContent=t('请先填写回复。','Write a reply first.');return}
  try{await navigator.clipboard.writeText(field.value);$('Copied').textContent=t('已复制，尚未发送。','Copied. Nothing sent.')}
  catch{field.focus();field.select();$('Copied').textContent=t('正文已选中，请手动复制。','Text selected. Copy it manually.')}
 };
 select();
})();
