'use strict';
// Package the actual CLI checks without the file-system entry points.
const {readFileSync}=require('node:fs');
module.exports=()=>{
 const tools=['bid-review','quote-math','stock-gap'].map(id=>{
  const js=readFileSync(__dirname+'/../skills/'+id+'/scripts/check.js','utf8');
  const marker="require('node:fs');";
  if(!js.includes(marker)||!js.includes('if(require.main'))throw Error(id);
  const src=js.slice(js.indexOf(marker)+marker.length,js.indexOf('if(require.main')).replace(/module\.exports\s*=\s*check;/g,'');
  if(!src.includes('function check(')||src.includes('require('))throw Error(id);
  return JSON.stringify(id)+':(()=>{'+src+'\nreturn check})()';
 });
 return "'use strict';\n// Generated from skills/*/scripts/check.js\nconst AuditTools={"+tools.join(',\n')+"};\n";
};
