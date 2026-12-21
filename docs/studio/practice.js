'use strict';
(()=>{
 const t=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
 const root=document.getElementById('mini'),mode=root.parentElement.dataset.method;
 const add=(p,tag,text='')=>{const node=document.createElement(tag);node.textContent=text;p.append(node);return node};
 const inputs=add(root,'div');inputs.className='prefs';
 const answer=add(root,'p');answer.className='notice';answer.setAttribute('role','status');
 function number(name,initial){
  const el=add(add(inputs,'label',name),'input');
  el.type='number';el.value=initial;el.min='1';el.max='10000';el.required=true;
  return el;
 }
 if(mode==='pack-light'){
  inputs.className='pack';
  const labels=[t('Keys & wallet','钥匙和钱包'),t('Tickets & ID','票据和证件'),t('Charger','充电线'),t('Outfits','换洗衣物'),t('Toiletries','洗漱用品'),t('Shared items','共用物品')];
  const boxes=labels.map(s=>{const label=add(inputs,'label'),box=add(label,'input');box.type='checkbox';label.append(s);return box});
  root.onchange=()=>{const left=labels.filter((_,i)=>!boxes[i].checked);answer.textContent=left.length?t('Left · ','还差 ')+left.join(' / '):t('All six packed!','六项都带齐了！')};
  root.onchange();return;
 }
 if(mode==='scale-recipe'){
  const from=number(t('Original servings','原来几人份'),4),to=number(t('New servings','现在几人份'),6);
  const list=add(inputs,'textarea');list.setAttribute('aria-label',t('Ingredient amounts','食材用量'));
  list.value=t('Flour 300 g\nEggs 2 pcs','面粉 300 克\n鸡蛋 2 个');list.maxLength=2000;
  add(root,'small',t('One ingredient per line, e.g. Flour 300 g. Round whole items as needed.','每行一种，如「面粉 300 克」。鸡蛋等按需取整。'));
  root.oninput=()=>{
   if(!from.checkValidity()||!to.checkValidity()){answer.textContent=t('Enter whole servings.','人数请填正整数。');return}
   const ratio=+to.value / +from.value;
   const values=list.value.trim().split(/\r?\n/).map((line,i)=>{
    const m=line.trim().match(/^([^\d.+-]+?)\s*(\d+(?:\.\d+)?)\s*([^\d.\s]+)$/);
    if(!m||+m[2]>1e8)return t('Check line ','请检查第 ')+(i+1)+t('',' 行');
    const n=+m[2]*ratio;
    return m[1]+' · '+m[2]+' → '+(n>0&&n<.001?'<0.001':Number(n.toFixed(3)))+' '+m[3];
   });answer.textContent=values.join('\n');
  };
 }else{
  const people=number(t('People','分担人数'),2),turns=number(t('Weekly turns','每周次数'),3),minutes=number(t('Minutes per turn','每次分钟数'),30);
  root.oninput=()=>{
   if(![people,turns,minutes].every(x=>x.checkValidity())){answer.textContent=t('Use positive integers.','请填入正整数。');return}
   const n=+people.value,total=+turns.value,m=+minutes.value,q=Math.floor(total/n),r=total%n;
   const split=(p,v)=>p+t(' × ',' 人各 ')+v+t(' min',' 分钟');
   answer.textContent=t('Total ','共 ')+total*m+t(' min',' 分钟')+'\n'+(r?split(r,(q+1)*m)+' · ':'')+split(n-r,q*m)+(r?t('\nRotate next week.','\n下周轮换。'):'');
  };
 }
 root.oninput();
})();