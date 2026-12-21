'use strict';
// Run only after the deployed Pages build has been checked.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const host='jiuerni.github.io',base='https://'+host+'/workskills-ai/';
const keyFile=fs.readdirSync('docs').find(s=>/^[a-f0-9-]{36}\.txt$/.test(s));
const key=fs.readFileSync('docs/'+keyFile,'utf8').trim(),keyLocation=base+keyFile;
const urls=[...fs.readFileSync('docs/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if(!urls.length||urls.some(u=>!u.startsWith(base))||key+'.txt'!==keyFile)throw Error('Invalid site configuration');
let urlList=urls;
if(process.argv[2]){
 const names=fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/);
 urlList=urls.filter(url=>names.includes('docs/'+url.slice(base.length)+'index.html'));
}
if(!urlList.length){console.log('No changed pages');process.exit(0)}
const get=url=>execFileSync('curl',['-fsS','--max-time','25',url],{encoding:'utf8'});
if(get(keyLocation).trim()!==key||get(base+'sitemap.xml').trim()!==fs.readFileSync('docs/sitemap.xml','utf8').trim())throw Error('Deployment not yet available');
const response=execFileSync('curl',['-sS','--max-time','40','-w','\n%{http_code}','-H','Content-Type: application/json; charset=utf-8','--data-binary','@-','https://api.indexnow.org/indexnow'],{input:JSON.stringify({host,key,keyLocation,urlList}),encoding:'utf8'});
const code=response.trim().slice(-3);
console.log('IndexNow',urlList.length,'URLs, HTTP',code);
if(!['200','202'].includes(code)){console.error(response.replaceAll(key,'[key]').slice(0,500));process.exitCode=1}
