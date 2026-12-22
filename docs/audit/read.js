'use strict';
const ReadAudit=(()=>{
 const base=new URL('.',document.currentScript.src);
 const url=s=>new URL(s,base).href;
 const fail=code=>{throw Error(code)};
 const int=s=>/^\d{1,7}$/.test(s)?Number(s):fail('number');
 const integer=s=>/^-?\d{1,7}$/.test(s)?Number(s):fail('number');
 const load=src=>new Promise((ok,no)=>{
  const tag=document.createElement('script');tag.src=url(src);tag.onload=ok;tag.onerror=()=>no(Error('load'));document.head.append(tag);
 });
 const xml=bytes=>{
  if(!bytes)fail('sheet');
  const s=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(/<!DOCTYPE/i.test(s))fail('sheet');
  const doc=new DOMParser().parseFromString(s,'application/xml');
  if(doc.querySelector('parsererror'))fail('sheet');
  return doc;
 };
 async function excel(file){
  if(!window.fflate)await load('vendor/fflate.js');
  const parts=Object.create(null);
  let size=0,count=0;
  const unzip=new fflate.Unzip(f=>{
   if(++count>250||/vbaProject|externalLinks/i.test(f.name))fail('sheet');
   if(!/^xl\/(?:workbook|sharedStrings|worksheets\/sheet\d+)\.xml$/.test(f.name))return;
   if(parts[f.name])fail('sheet');
   const chunks=[];
   f.ondata=(e,c,end)=>{
    if(e)fail('sheet');
    if((size+=c.length)>4000000)fail('size');
    chunks.push(c);
    if(end){
     const out=new Uint8Array(chunks.reduce((n,a)=>n+a.length,0));let i=0;
     for(const a of chunks){out.set(a,i);i+=a.length}
     parts[f.name]=out;
    }
   };
   f.start();
  });
  unzip.register(fflate.UnzipInflate);
  const bytes=new Uint8Array(await file.arrayBuffer());
  for(let i=0;i<bytes.length;i+=2048)unzip.push(bytes.subarray(i,i+2048),i+2048>=bytes.length);
  const tabs=xml(parts['xl/workbook.xml']).querySelectorAll('sheet');
  const po=tabs[0]?.getAttribute('name');
  if(tabs.length!==1||!/^PO-\d+$/.test(po))fail('sheet');
  const sheet=xml(parts['xl/worksheets/sheet1.xml']);
  if(sheet.querySelector('f,mergeCell'))fail('sheet');
  const ss=parts['xl/sharedStrings.xml'];
  const strings=ss?[...xml(ss).querySelectorAll('si')].map(x=>x.textContent):[];
  const rows=[...sheet.querySelectorAll('sheetData row')].map(row=>{
   const r=['','','',''];
   for(const cell of row.querySelectorAll('c')){
    const col=cell.getAttribute('r')?.replace(/\d/g,''),i='ABCD'.indexOf(col);
    const type=cell.getAttribute('t'),val=cell.querySelector('v')?.textContent;
    const v=type==='s'?strings[int(val)]:type==='inlineStr'?cell.querySelector('is')?.textContent:val;
    if(v==null)continue;
    if(i<0||col.length!==1||r[i]||['e','b'].includes(type))fail('sheet');
    r[i]=v.trim();
   }
   return r;
  }).filter(r=>r.some(Boolean));
  if(!['行号,采购数量（件）,单价（分）,批次','id,units,unit_cents,batch'].includes(rows.shift()?.join(',')))fail('sheet');
  return {po,order:rows.map(([id,n,p,g])=>[id,int(n),int(p),g])};
 }
 async function scan(page){
  const viewport=page.getViewport({scale:2.5});
  if(viewport.width*viewport.height>8000000)fail('size');
  const canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
  if(!window.Tesseract)await load('vendor/tesseract.min.js');
  const worker=await Tesseract.createWorker('eng',1,{workerPath:url('vendor/worker.min.js'),workerBlobURL:false,corePath:url('vendor/tesseract-core-lstm.js'),langPath:url('vendor'),gzip:false,cacheMethod:'none'});
  try{return (await worker.recognize(canvas)).data.text}finally{await worker.terminate()}
 }
 async function pdf(file,progress,po){
  const engine=await import(url('vendor/pdf.min.mjs'));
  engine.GlobalWorkerOptions.workerSrc=url('vendor/pdf.worker.min.mjs');
  const job=engine.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,maxImageSize:8000000,stopAtErrors:true});
  const invoice=[],changes=[],scans=[];
  try{
   const doc=await job.promise;
   if(doc.numPages>6)fail('size');
   for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i),items=(await page.getTextContent()).items;
    const lines=[];
    for(const item of items){
     if(!item.str?.trim())continue;
     const y=item.transform[5];let line=lines.find(l=>Math.abs(y-l.y)<2);
     if(!line){line={y,cells:[]};lines.push(line)}
     line.cells.push(item);
    }
    let text=lines.sort((a,b)=>b.y-a.y).map(l=>l.cells.sort((a,b)=>a.transform[4]-b.transform[4]).map(x=>x.str.trim()).join(' ')).join('\n');
    if(!text.trim()){
     progress('ocr');text=await scan(page);scans.push(text);
    }
    const refs=text.match(/\bPO-\d+\b/g);
    if(!refs||refs.some(s=>s!==po))fail('po');
    if(/amendment/i.test(text)){
     const id=text.match(/Line\s+([\w-]+)\s+only/i),price=text.match(/with\s+(\d+)\s+fen/i);
     if(!id||!price||!/Approved by both parties/i.test(text)||text.match(/\bLine\s+/gi)?.length!==1||text.match(/\d+\s+fen/gi)?.length!==1)fail('scan');
     changes.push([id[1],int(price[1])]);
    }else{
     const rows=text.split(/\r?\n/),idx=rows.findIndex(l=>/^Line\s+Units\s+Unit price\s+Billed total$/i.test(l.trim()));
     if(idx<0)fail('invoice');
     const body=rows.slice(idx+1).map(s=>s.trim()).filter(s=>s&&!/^(Training (?:only|data)|Q4\s+\/\s+Training data|0\d\s*\/\s*0\d)/i.test(s));
     if(!body.length)fail('invoice');
     for(const line of body){
      const cells=line.split(/\s+/);
      if(cells.length!==4)fail('invoice');
      invoice.push([cells[0],...cells.slice(1).map(int)]);
     }
    }
   }
  }finally{await job.destroy()}
  return {invoice,changes,scans};
 }
 async function read(files,progress=()=>{}){
  if(!files.length||files.length>2||files.some(f=>f.size>4e6||!f.size))fail('size');
  const find=ext=>files.find(x=>x.name.toLowerCase().endsWith(ext));
  if(files.length===2&&find('.xlsx')&&find('.pdf')){
   const {po,order}=await excel(find('.xlsx'));
   const {invoice,changes,scans}=await pdf(find('.pdf'),progress,po);
   return {kind:'files',source:{order,invoice,changes,scans},audit:WorkAudit.files(order,invoice,changes)};
  }
  if(files.length!==1)fail('type');
  const txt=await files[0].text();
  if(find('.json')){
   const source=JSON.parse(txt);
   return {kind:'bid',source,audit:WorkAudit.bids(source)};
  }
  if(find('.csv')){
   const [head,...lines]=txt.trim().split(/\r?\n/);
   if(head!=='id,on_hand,reserved,demand,pack,price,stock_delta,reserved_delta,demand_delta')fail('csv');
   const source=lines.map(l=>{const [id,...values]=l.split(',');return [id,...values.map(integer)]});
   return {kind:'stock',source,audit:WorkAudit.stock(source)};
  }
  fail('type');
 }
 return {read};
})();
