'use strict';
// Read only the XML parts required for a single flat order sheet. No external references.
async function readPurchases(file){
 const fail=code=>{throw Error(code)};
 if(!/\.xlsx$/i.test(file.name))fail('type');
 if(file.size>4194304)fail('size');
 if(!window.fflate)fail('load');
 const parts=new Map();
 let count=0,size=0;
 const unzip=new fflate.Unzip(f=>{
  if(++count>250||/vbaProject|externalLinks/i.test(f.name))fail('sheet');
  if(!/^xl\/(workbook|sharedStrings|styles|worksheets\/sheet\d+)\.xml$/.test(f.name))return;
  if(parts.has(f.name))fail('sheet');
  parts.set(f.name,null);
  const chunks=[];
  f.ondata=(err,chunk,end)=>{
   if(err)fail('sheet');
   if((size+=chunk.length)>6*1024*1024)fail('size');
   chunks.push(chunk);
   if(end){
    const out=new Uint8Array(chunks.reduce((n,a)=>n+a.length,0));
    let offset=0;
    for(const c of chunks){out.set(c,offset);offset+=c.length}
    const source=new TextDecoder('utf-8',{fatal:true}).decode(out);
    if(/<!DOCTYPE/i.test(source))fail('sheet');
    const xml=new DOMParser().parseFromString(source,'application/xml');
    if(xml.getElementsByTagNameNS('*','parsererror').length)fail('sheet');
    parts.set(f.name,xml);
   }
  };
  f.start();
 });
 unzip.register(fflate.UnzipInflate);
 const bytes=new Uint8Array(await file.arrayBuffer());
 for(let i=0;i<bytes.length;i+=2048)unzip.push(bytes.subarray(i,i+2048),i+2048>=bytes.length);
 const all=(node,name)=>Array.from(node?.getElementsByTagNameNS('*',name)||[]);
 const sheets=[...parts.keys()].filter(k=>k.startsWith('xl/worksheets/'));
 const sheet=parts.get(sheets[0]);
 if(!sheet||sheets.length!==1||all(parts.get('xl/workbook.xml'),'sheet').length!==1||all(sheet,'mergeCell').length)fail('sheet');
 if(all(sheet,'f').length)fail('formula');
 const strings=all(parts.get('xl/sharedStrings.xml'),'si').map(n=>all(n,'t').map(t=>t.textContent).join(''));
 const styles=parts.get('xl/styles.xml');
 const formats=new Map(all(styles,'numFmt').map(el=>[+el.getAttribute('numFmtId'),el.getAttribute('formatCode')]));
 const unsafe=all(all(styles,'cellXfs')[0],'xf').map(el=>{
  const n=+el.getAttribute('numFmtId');
  return n===9||n===10||(n>=14&&n<=36)||(n>=45&&n<=47)||(n>=50&&n<=58)||/[ymdhs%]/i.test((formats.get(n)||'').replace(/"[^"]*"|\[[^\]]*\]/g,''));
 });
 function value(c){
  const t=c.getAttribute('t'),v=all(c,'v')[0]?.textContent??'';
  if(t==='inlineStr')return all(c,'t').map(n=>n.textContent).join('');
  if(t==='s')return strings[v]??fail('sheet');
  if(t==='str'||!v)return v;
  if((t&&t!=='n')||unsafe[+c.getAttribute('s')])return '#!invalid';
  const n=Number(v);
  // Some spreadsheet writers serialize a cent value as 51.929999999999999.
  if(Number.isFinite(n)&&Math.abs(n*100-Math.round(n*100))<1e-6)return String(Math.round(n*100)/100);
  return '#!invalid';
 }
 const orders=[],seen=new Set();
 let cols;
 for(const r of all(all(sheet,'sheetData')[0],'row')){
  const row=Number(r.getAttribute('r')),cells=Object.create(null);
  if(!Number.isInteger(row)||row<1||row>1048576||seen.has(row))fail('sheet');
  seen.add(row);
  for(const c of all(r,'c')){
   const ref=/^([A-Z]{1,3})(\d+)$/.exec(c.getAttribute('r'));
   if(!ref||+ref[2]!==row||ref[1] in cells)fail('sheet');
   cells[ref[1]]=value(c).trim();
  }
  if(row===1){cols=PurchaseCheck.columns(cells);continue}
  if(!Object.values(cells).some(Boolean))continue;
  if(!cols)fail('empty');
  orders.push({row,values:cols.map(k=>cells[k]??'')});
  if(orders.length>2000)fail('size');
 }
 if(!orders.length)fail('empty');
 return orders;
}
