'use strict';
function delivered(qty,pack,price,fee){
 for(const n of [qty,pack])if(!Number.isInteger(n)||n<1||n>1e6)throw Error('Invalid units');
 for(const n of [price,fee])if(!Number.isInteger(n)||n<0||n>1e8)throw Error('Invalid cents');
 if(!price)throw Error('Invalid price');
 const packs=Math.ceil(qty/pack),items=packs*pack;
 return {packs,items,extra:items-qty,total:packs*price+fee};
}
if(typeof module!=='undefined')module.exports=delivered;
else (()=>{
 const {node,tr,mount,load}=RunUI,$=id=>document.getElementById(id);
 const form=$('prices'),box=$('priceOutput'),log=$('priceRecord');
 const sample=[25,12,120,8,1,11,20],inputs=[...form.querySelectorAll('input')];
 let start=0;
 const clear=()=>{box.replaceChildren();log.replaceChildren()};
 form.oninput=()=>{clear();if(!start)start=Date.now()};
 form.onreset=()=>{clear();start=0};
 $('inviteQuiz').onclick=async()=>{
  const text=document.querySelector('.quiz b').textContent+' · '+document.querySelector('.quiz p').textContent+'\n'+document.querySelector('link[rel=canonical]').href+'#example';
  try{await navigator.clipboard.writeText(text);$('inviteQuiz').textContent=tr('Copied|已复制')}
  catch{window.prompt(tr('Copy manually|手动复制'),text)}
 };
 $('sample').onclick=()=>{
  if(inputs.some((el,i)=>el.value!==''&&el.valueAsNumber!==sample[i])&&!confirm(tr('Replace your numbers with the example?|用样例替换已填写的报价？')))return;
  clear();start=0;inputs.forEach((el,i)=>el.value=sample[i]);form.requestSubmit();
 };
 form.onsubmit=e=>{
  e.preventDefault();clear();
  const [qty,a,b,c,d,f,g]=inputs.map(el=>el.valueAsNumber);
  const demo=inputs.every((el,i)=>el.valueAsNumber===sample[i]);
  const calc=(n,p,s)=>delivered(qty,n,Math.round(p*100),Math.round(s*100));
  const A=calc(a,b,c),B=calc(d,f,g),delta=B.total-A.total,money=n=>(n/100).toFixed(2);
  const panel=node(box,'section','','priceAnswer');
  node(panel,'small',tr(demo?'Example · excluded from stats|演示数据 · 不计入统计':'Delivered total · includes surplus|到手总价 · 包含多买的件数'));
  node(panel,'h2',delta===0?tr('Same total|两家总价相同'):(delta>0?'A':'B')+tr(' saves | 更省，少付 ')+money(Math.abs(delta)));
  for(const [id,r,p,s] of [['A',A,b,c],['B',B,f,g]]){
   node(panel,'p',id+' · '+r.packs+' × '+p.toFixed(2)+' + '+s.toFixed(2)+' = '+money(r.total)+' · '+r.items+tr(' items, | 件，多买 ')+r.extra+tr(' extra| 件'));
  }
  if(demo)node(panel,'p',tr('A costs less per item, but 25 items require three 12-packs. Clear the example to try your own numbers.|A 每件更便宜，但买 25 件得订三箱。清空样例，试试自己的报价。'));
  else {
   const elapsed=start?Math.max(1,Math.ceil((Date.now()-start)/1000)):null;
   if(elapsed)node(panel,'small',tr('Timer stops at calculation. Adjust it to include your check.|计时截至点击计算，记录时可补上核对用时。'));
   mount(log,{flow:'pack-price',skill:'quote-units'},{free:true,elapsed});
  }
  start=0;
  panel.scrollIntoView({block:'nearest'});
 };
 if(location.hash==='#example')document.querySelector('.quiz').scrollIntoView({block:'center'});
 load();
})();
