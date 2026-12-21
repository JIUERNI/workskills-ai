'use strict';
const fs=require('node:fs');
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
if(require.main===module)console.log(check(fs.readFileSync(process.argv[2],'utf8')));
module.exports=check;
