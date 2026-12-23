'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../skills/workskills-ai');
const out=(name,s)=>fs.writeFileSync(path.join(dir,name),s);
function pack(){
 const base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
 const atlas=require('../docs/atlas');
 const full=[...base,...atlas.manuals(require('../docs/studio/methods')),...atlas.expand(require('../docs/data/atlas.json'),base)];
 const data=full.map(x=>[x.id,x.title,x.terms,x.group,x.repo,x.manual?null:atlas.url(x),x.desc,x.atlas?null:x.input,x.atlas?null:x.needs,x.atlas?null:x.prompt,x.food?'recipe':x.manual?'method':x.auto?'indexed':'core']);
 if(new Set(data.map(x=>x[0])).size!==data.length)throw Error('Duplicate skill ID');
 out('references/catalog.json','[\n'+data.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
 const {since,date,repos}=require('../docs/signals.json');
 const {results,through}=require('../docs/data/summary.json');
 const sizes=[675710816,386404992,1117320736];
 const files=require('../eval/models.json').map((m,i)=>({name:m.name,size:sizes[i]}));
 out('references/snapshot.json',JSON.stringify({since,date,repos,results,through,files,methods:require('../docs/studio/methods')},null,1)+'\n');
 out('references/posts.json',JSON.stringify(require('../docs/data/posts.json'),null,2)+'\n');
 out('references/social-picks.json',fs.readFileSync(path.join(__dirname,'../docs/data/social-picks.json')));
 out('references/extension-registry.json',fs.readFileSync(path.join(__dirname,'../docs/data/extension-registry.json')));
 const modules=['experience-data','studio/methods','match','atlas','studio/route','trends','notebook','workflows','pairing','codex-picks','extensions','source-rights'];
 for(const name of modules){
  const src=fs.readFileSync(path.join(__dirname,'../docs/'+name+'.js'),'utf8');
  out('scripts/'+path.basename(name)+'.js',src.replace("require('./data/social-picks.json')","require('../references/social-picks.json')").replace("require('./data/extension-registry.json')","require('../references/extension-registry.json')").replace("require('./studio/methods')","require('./methods')"));
 }
 const index=require('../skills/workskills-ai/scripts/postings').build(data);
 out('references/terms.json',JSON.stringify(index,null,0)+'\n');
 // Keep the public download in sync with the index. Only include known files.
 const members=['SKILL.md','agents/openai.yaml','scripts/find.js','scripts/postings.js',
  ...modules.map(m=>'scripts/'+path.basename(m)+'.js'),
  ...['extension-registry','social-picks','catalog','posts','snapshot','terms'].map(n=>'references/'+n+'.json')];
 const {zipSync}=require('../docs/audit/vendor/fflate');
 const zip=zipSync(Object.fromEntries(members.sort().map(f=>['workskills-ai/'+f,fs.readFileSync(path.join(dir,f))])),{mtime:new Date(2000,0,1)});
 fs.writeFileSync(path.join(__dirname,'../docs/workskills-ai.zip'),zip);
 console.log(data.length+' directory entries packed');
}
module.exports=pack;
if(require.main===module)pack();
