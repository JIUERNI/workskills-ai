'use strict';
(()=>{
 const $=name=>document.getElementById('pc'+name),zh=document.documentElement.lang.startsWith('zh');
 const {check,status,csv,money}=PurchaseCheck;
 const t=(a,b)=>zh?a:b;
 const node=(tag,text,cls='')=>{const el=document.createElement(tag);el.textContent=text;el.className=cls;return el};
 const controls=[...$('Fields').querySelectorAll('input,select')];
 let batch=null,results=[],issues=[],manual=false,generation=0,shown=[],offset=0;
 function renderRow(r){
  const box=node('div','','pcRow '+r.state);
  const row=r.row?t('第 '+r.row+' 行 · ','Row '+r.row+' · '):'';
  const line=node('div','','pcLine');
  line.append(node('b',row+(r.id||t('无订单号','No ID'))),node('span',status(r.state,zh),'pcBadge'));
  box.append(line);
  if(r.issues.length)box.append(node('strong',r.issues.join(' · ')));
  if(r.proof){
   if(r.over)box.append(node('strong',t('超预算 ','Over budget by ')+money(r.total-r.cap),'pcOver'));
   box.append(node('div',t('送审 ','Submitted ')+money(r.claim)+' · '+r.choice+'  →  '+t('应付 ','Due ')+money(r.total)+' · '+r.decision,'pcTotals'));
   box.append(node('div',r.proof,'pcNote'));
  }
  return box;
 }
 function more(){
  for(const r of shown.slice(offset,offset+40))$('Rows').append(renderRow(r));
  offset+=40;$('More').hidden=offset>=shown.length;
 }
 function show(list,button){
  shown=list;offset=0;
  for(const b of $('Filters').children)b.setAttribute('aria-pressed',String(b===button));
  $('Rows').replaceChildren();more();
 }
 function report(rows,name){
  if(!manual)batch={rows,name};
  results=check(rows,zh);issues=results.filter(r=>r.state!=='ok');
  $('Report').hidden=false;$('Source').hidden=manual;$('Import').hidden=true;
  $('Msg').textContent='';$('Name').textContent=name||'';
  $('Title').textContent=manual?t('核对结果','Result'):t('共 '+results.length+' 单，'+issues.length+' 单需核实',issues.length+' of '+results.length+' need review');
  $('Errors').hidden=!issues.length;
  $('Filters').replaceChildren();$('Filters').hidden=manual;
  const groups=[[t('需核实','Review'),issues],[t('有差异','Mismatch'),issues.filter(r=>r.state==='error')],[t('待补充','Incomplete'),issues.filter(r=>r.state==='pending')],[t('超预算','Over budget'),results.filter(r=>r.over)],[t('一致','Match'),results.filter(r=>r.state==='ok')],[t('全部','All'),results]];
  for(const [title,list] of groups){
   if(!list.length)continue;
   const b=node('button',title+' '+list.length);
   b.onclick=()=>show(list,b);$('Filters').append(b);
  }
  $('Filters').firstChild.click();
  if(!manual)$('Title').focus({preventScroll:true});
 }
 function clear(){
  generation++;results=[];issues=[];shown=[];
  $('File').value='';$('Rows').replaceChildren();$('Filters').replaceChildren();
  $('Name').textContent='';$('Msg').textContent='';$('Report').hidden=true;
  $('Import').hidden=manual;$('Manual').hidden=!manual;
 }
 function recalc(){report([{row:null,values:controls.map(f=>f.value)}])}
 function example(){
  ['PO-001',3,'17.31',50,'3.75',55,'55.68',t('暂缓','Hold')].forEach((x,i)=>controls[i].value=x);
  recalc();
 }
 function switchMode(single){
  if(manual===single)return;
  manual=single;clear();
  $('Single').setAttribute('aria-pressed',String(single));$('Batch').setAttribute('aria-pressed',String(!single));
  if(single){if(controls[0].dataset.ready)recalc();else{example();controls[0].dataset.ready='1'}}
  else if(batch)report(batch.rows,batch.name);
 }
 async function run(file){
  clear();const id=generation;
  $('Msg').textContent=t('正在核对…','Checking…');
  try{
   const demo=!file;
   if(demo){
    const res=await fetch('../../purchase/template.xlsx');
    if(!res.ok)throw Error('load');
    file=new File([await res.blob()],'template.xlsx');
   }
   const rows=await readPurchases(file);
   if(id===generation)report(rows,demo?t('示例采购单','Example orders'):file.name);
  }catch(e){
   if(id!==generation)return;
   const [code,cn,en]=e.message.split(':');
   const messages={
    type:t('请选择 .xlsx 文件。旧版 .xls 请先另存为 .xlsx。','Choose an .xlsx file. Convert older .xls files first.'),
    load:t('示例或组件加载失败，请刷新重试。','Could not load required files. Refresh and try again.'),
    size:t('文件过大，请分成每份不超过 2,000 行、4 MB 的小表，删除多余内容。','Split the file into smaller sheets of up to 2,000 orders and 4 MB.'),
    formula:t('表里有公式。请复制表格，在空白工作簿中选择“粘贴为值”再核对。','Formulas found. Paste values only into a new workbook.'),
    empty:t('请把表头放在第 1 行，从第 2 行开始填订单。','Use row 1 for headers and add orders from row 2.'),
    header:t('第 1 行缺少或重复了「'+cn+'」这一列，请对照模板检查。','Missing or duplicate column in row 1: '+en+'. Check the template.')
   };
   $('Msg').textContent=messages[code]||t('读不了这份表。请用模板重试，只保留一张工作表，不要加密或合并单元格。','Cannot read this file. Use one unencrypted worksheet without merged cells.');
  }
 }
 function save(list,all){
  const url=URL.createObjectURL(new Blob([csv(list,zh)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;
  a.download=(all?t('采购核对结果','purchase-results'):t('采购错误报告','purchase-issues'))+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 $('Errors').onclick=()=>save(issues,false);$('All').onclick=()=>save(results,true);
 $('More').onclick=more;$('Clear').onclick=()=>{batch=null;clear();$('Pick').focus()};
 $('Batch').onclick=()=>switchMode(false);$('Single').onclick=()=>switchMode(true);
 $('Fields').oninput=recalc;$('Restore').onclick=example;
 $('Pick').onclick=()=>$('File').click();
 $('File').onchange=()=>{if($('File').files.length)run($('File').files[0])};
 $('Demo').onclick=()=>run();
 if(new URLSearchParams(location.search).get('demo')==='1'){
  run().then(()=>{if(!manual&&!$('Report').hidden)$('Source').scrollIntoView({block:'center'})});
 }
 const drop=$('Drop');
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{
  e.preventDefault();drop.classList.remove('over');
  if(e.dataTransfer.files.length===1)return run(e.dataTransfer.files[0]);
  clear();$('Msg').textContent=t('一次只放一个文件。','Drop one file at a time.');
 };
})();
