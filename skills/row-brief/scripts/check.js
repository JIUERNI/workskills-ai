'use strict';
const fs=require('node:fs');
function check(csv){
 const [head,...rows]=csv.replace(/^\uFEFF/,'').replace(/\r?\n$/,'').split(/\r?\n/);
 const names=head.split(','),seen=new Set();
 if(names.length!==4||names[0]!=='id'||new Set(names).size!==4||names.some(s=>!(/^[a-z][a-z_0-9]{0,31}$/).test(s))||!rows.length)throw Error('Check column names and supply at least one row');
 return rows.map((s,i)=>{
   const [id,...values]=s.split(',');
   if(seen.has(id)||!/^[a-zA-Z0-9_-]{1,32}$/.test(id)||values.length!==3||values.some(n=>!/^\d{1,7}$/.test(n)))throw Error('Invalid or duplicate row '+(i+2));
   seen.add(id);
   const [a,b,c]=values.map(Number);
   function describe(){
     return names.slice(1).map((n,i)=>n+' '+[a,b,c][i]).join(', ')
   }
   return id+': '+describe();
 }).join('\n');
}
if(require.main===module)console.log(check(fs.readFileSync(process.argv[2],'utf8')));
module.exports=check;
