'use strict';
function check(csv){
 const [head,...rows]=csv.replace(/^\uFEFF/,'').replace(/\r?\n$/,'').split(/\r?\n/);
 const names=head.split(','),seen=new Set();
 if(head!=='id,clicks,impressions,target_pct'||!rows.length)throw Error('Check column names and supply at least one row');
 return rows.map((s,i)=>{
   const [id,...values]=s.split(',');
   if(seen.has(id)||!/^[a-zA-Z0-9_-]{1,32}$/.test(id)||values.length!==3||values.some(n=>!/^\d{1,7}$/.test(n)))throw Error('Invalid or duplicate row '+(i+2));
   seen.add(id);
   const [a,b,c]=values.map(Number);
   function describe(){
     if(!b||a>b||c>100)throw Error('Invalid clicks, impressions or target');return 'clicks '+a+', impressions '+b+', target '+c+'%, reached '+(100*a>=c*b?'Yes':'No')
   }
   return id+': '+describe();
 }).join('\n');
}
(()=>{
 const get=id=>document.getElementById(id),input=get('inputCSV'),example=input.value;
 const cn=document.documentElement.lang.startsWith('zh');
 function show(){
  const output=get('outCSV');
  try{
   if(input.value.length>50000)throw Error('Input too long');
   let value=check(input.value);
   if(cn&&example.split(',')[1]!=='field_one'){
    const labels={'available':'可用','demand':'需求','shortage':'缺口','covered':'够用','calculated cents':'复算金额（分）','quoted cents':'报价（分）','match':'一致','elapsed minutes':'用时（分钟）','limit':'时限','on time':'按时','clicks':'点击','impressions':'展示','target':'目标','reached':'达标','Yes':'是','No':'否'};
    value=value.split('\n').map(line=>{
     const p=line.indexOf(':')+1;
     return line.slice(0,p)+line.slice(p).replace(/calculated cents|quoted cents|elapsed minutes|on time|[A-Za-z]+/g,s=>labels[s]||s);
    }).join('\n');
   }
   output.textContent=value;
  }catch(e){output.textContent=cn?'请检查列名、编号和整数范围。'+e.message:e.message}
 }
 get('calc').onclick=show;
 get('sampleCSV').onclick=()=>{input.value=example;show()};
 show();
})();
