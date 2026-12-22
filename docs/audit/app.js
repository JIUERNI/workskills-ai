'use strict';
(()=>{
 const root=document.getElementById('audit');
 const $=id=>document.getElementById('au'+id);
 const zh=document.documentElement.lang.startsWith('zh'),t=(cn,en)=>zh?cn:en;
 const base=new URL('.',document.currentScript.src);
 const samples={stock:['stock.csv'],bid:['bids.json'],files:['PO-926.xlsx','INV-926.pdf'],scan:['../field/tasks/PO-814.xlsx','../field/tasks/INV-814.pdf']};
 const labels={winner:'中选',saving:'节省',available:'可用',gap:'缺口',packs:'箱数',goods:'货款',freight:'运费',total:'应付',decision:'审批',missing:'缺开',extra:'多开',quantity:'数量不符',price:'单价不符',math:'金额不符',delta:'净差额'};
 const field=(key,i)=>zh&&i&&current?.kind==='bid'&&i<=current.source.bids.length?key:
  zh&&i&&Object.hasOwn(labels,key)?labels[key]:key;
 const node=(parent,tag,text,cls='')=>{
  const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
 };
 const arms=[...root.querySelectorAll('[data-arm]')];
 let session=0,current,records;
 function reset(){
  session++;current=records=null;
  $('File').value=$('Answer').value='';
  for(const id of ['Ready','Clear','Review','Examples'])$(id).hidden=true;
  for(const id of ['Copies','Source','Header','Table','Scan','Ref','Result','Status'])$(id).replaceChildren();
  for(const d of root.querySelectorAll('details'))d.open=false;
  selectArm();
 }
 function selectArm(arm){
  for(const el of arms)el.setAttribute('aria-pressed',String(el.dataset.arm===arm));
 }
 function check(){
  const out=$('Result');
  out.replaceChildren();
  for(const el of $('Table').querySelectorAll('.auWrong'))el.classList.remove('auWrong');
  if(!current||$('Ready').hidden)return;
  if($('Answer').value.length>120000){
   out.textContent=t('答案超过 12 万字，请分批核对。','Answer over 120,000 characters. Split the input.');return;
  }
  const ref=current.audit,res=WorkAudit.compare($('Answer').value,ref);
  if(!res)return;
  const passed=res.rows.filter(r=>r.pass).length;
  const title=passed+'/'+res.rows.length+t(' 行一致',' rows match');
  node(out,'b',title+(res.pass?' ✓':t(' · 需复核',' · Review')),res.pass?'auOk':'auBad');
  if(res.unexpected.length)node(out,'div',t('多余或无法识别的行数 ','Extra or unknown rows ')+res.unexpected.length,'auBad');
  const errors={columns:t('列数不对，应为 ','Wrong field count, expected ')+ref.header.length,duplicate:t('编号重复','Duplicate ID'),missing:t('漏答','Missing')};
  const lines=$('Table').querySelector('tbody').rows;
  for(const [i,r] of res.rows.entries()){
   if(r.pass)continue;
   for(const e of r.errors)lines[i].cells[e.index]?.classList.add('auWrong');
   const box=node(out,'div',r.id+' · '+(errors[r.status]||t('AI 答案 → 核算值','AI reply → calculation')),'auIssue');
   for(const e of r.errors)node(box,'div',field(e.field,e.index)+'　'+(e.actual||t('空','blank'))+' → '+e.expected);
  }
 }
 function replay(arm){
  if(!records||!current)return;
  const index={stock:2,files:3,bid:0}[current.kind];
  $('Answer').value=records[$('Model').value][arm][index];
  selectArm(arm);check();
 }
 function show(){
  const {audit,source,kind}=current;
  $('Review').hidden=true;
  $('Ready').hidden=false;
  $('Status').textContent='✓ '+audit.skill+' · '+audit.rows.length+t(' 行已核算，金额单位为分。',' rows calculated. Amounts in fen.');
  $('Header').textContent=t('按下表列序作答，金额用分','Reply in column order using integer fen');
  const table=node($('Table'),'table','');
  const row=table.createTHead().insertRow();
  for(const name of audit.header.map(field))node(row,'th',name).scope='col';
  const body=table.createTBody();
  for(const values of audit.rows){
   const line=body.insertRow();
   for(const value of values)line.insertCell().textContent=value;
  }
  if($('Table').scrollWidth>$('Table').clientWidth)$('Header').textContent+=t(' · 左右滑动看全表',' · Scroll horizontally');
  $('Ref').textContent=audit.text;
  $('Source').textContent=JSON.stringify(source,null,2)+'\n'+audit.evidence.map(e=>typeof e==='string'?e:JSON.stringify(e)).join('\n');
  const prompts=auditPrompts(current);
  for(const arm of ['direct','assisted']){
   const group=node($('Copies'),'div','','auActions');
   for(const [i,step] of prompts.entries()){
    const label=(arm==='direct'?t('直接问','Direct'):t('加 Skill','With Skill'))+(prompts.length>1?' · '+(i+1):'');
    const b=node(group,'button',t('复制 ','Copy ')+label);
    b.onclick=async()=>{
     try{await navigator.clipboard.writeText(step[arm]);b.textContent='✓ '+label}
     catch{const txt=node(group,'textarea','');txt.value=step[arm];txt.select()}
    };
   }
  }
  $('Examples').hidden=!records;
  if(kind==='stock')$('Header').textContent=t('仅核对第二轮 · ','Final turn only · ')+$('Header').textContent;
 }
 async function get(path){
  const r=await fetch(new URL(path,base));
  if(!r.ok)throw Error('load');
  return r;
 }
 async function run(files,sample,example=false){
  reset();
  const token=session;
  $('Clear').hidden=false;
  $('Status').textContent=t('正在读取并核算…','Reading and calculating…');
  try{
   if(sample)files=await Promise.all(samples[sample].map(async path=>new File([await (await get(path)).blob()],path.split('/').pop())));
   if(token!==session)return;
   const data=await ReadAudit.read(files,()=>{
    if(token===session)$('Status').textContent=t('正在本地识别扫描页…','Reading a scanned page locally…');
   });
   const raw=sample&&sample!=='scan'?await (await get('observed.json')).json():null;
   if(token!==session)return;
   current=data;records=raw;
   if(data.source.scans?.length){
    $('Review').hidden=false;
    $('Status').textContent=t('扫描识别可能有误，请对照原件确认行号与单价（分）。','Check the scanned IDs and prices in fen against the original.');
    $('Scan').textContent=data.source.changes.map(r=>r.join(' → ')).join('\n')+'\n'+data.source.scans.join('\n');
    return;
   }
   show();
   if(example){$('Model').value='deepseek';replay('assisted');$('Answer').scrollIntoView({block:'center'})}
  }catch(e){
   if(token!==session)return;
   reset();
   const errors={
    po:t('采购单号不一致或未识别，请核对工作表名称和 PDF。','Missing or mismatched PO numbers. Check the tab and PDF.'),
    size:t('请检查文件数量和大小，每份最多 4 MB，PDF 最多 6 页。','Check file count and size. Up to 4 MB each, six PDF pages.'),
    load:t('样例或组件加载失败，请刷新重试。','Sample or component unavailable. Please reload.'),
    scan:t('改价页无法确认，请人工核对。','Could not verify the amendment. Check manually.'),
    type:t('请选择一个 CSV、一个 JSON，或同时选择 Excel 和 PDF。','Select one CSV, one JSON, or an Excel and PDF pair.')
   };
   node($('Status'),'span',errors[e.message]||t('无法核算。请对照模板检查表头、编号、整数和版式。','Could not calculate. Check the template headers, IDs, integer values and layout.'),'auBad');
  }
 }
 $('Clear').onclick=reset;
 $('Pick').onclick=()=>$('File').click();
 $('File').onchange=()=>{if($('File').files.length)run([...$('File').files])};
 $('Confirm').onclick=show;
 $('Answer').oninput=()=>{selectArm();check()};
 $('Model').onchange=()=>{
  const active=arms.find(el=>el.getAttribute('aria-pressed')==='true');
  if(active)replay(active.dataset.arm);
 };
 for(const el of arms)el.onclick=()=>replay(el.dataset.arm);
 for(const el of root.querySelectorAll('[data-sample]'))el.onclick=()=>run(null,el.dataset.sample);
 $('Replay').onclick=()=>{location.hash='audit';run(null,'stock',true)};
 reset();
})();
