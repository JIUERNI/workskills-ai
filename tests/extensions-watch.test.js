'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const ext=require('../docs/extensions'),find=require('../skills/workskills-ai/scripts/find');
test('Watched entries require a matching review, a pinned source and terms',()=>{
 const {sources,items,checks}=ext.registry;
 assert.ok(sources.length>=12);
 const rules=require('../scripts/extension-review.json');
 for(const row of items){
  const {audit,needs,agents}=ext.list.find(x=>x.id===row.id);
  const src=sources.find(s=>row.url.startsWith('https://github.com/'+s.repo+'/blob/'));
  assert.deepEqual(agents,src.agents);
  assert.ok(needs&&audit.access&&audit.license);
  assert.equal(audit.licenseUrl.split('/').slice(0,7).join('/'),row.url.split('/').slice(0,7).join('/'));
  if(audit.state==='ok')assert.ok(rules.some(n=>n.source===src.id&&n.fingerprint===audit.fingerprint&&row.url.endsWith('/'+n.path)));
  assert.deepEqual(audit,checks[row.id]);
 }
 const picks=ext.recommend({},ext.list,ext.list.length);
 assert.ok(!picks.some(x=>x.review||x.audit.state==='stale'));
});
test('Both languages, homepage and offline skill share one public registry without private charges',()=>{
 for(const file of ['index','zh/extensions/index','en/extensions/index']){
  const html=fs.readFileSync('docs/'+file+'.html','utf8');
  assert.deepEqual(JSON.parse(html.match(/id="extensionData">(.*?)<\/script>/)[1]),ext.registry);
 }
 assert.deepEqual(require('../skills/workskills-ai/references/extension-registry.json'),ext.registry);
 const row=find(['extensions','convert-to-md','--lang','zh']).extensions.find(x=>x.name==='convert-to-md');
 assert.equal(row.actualCost,null);
 assert.ok(row.licenseUrl&&row.sourceState&&row.needs&&row.access);
 assert.doesNotMatch(JSON.stringify(ext.registry),/ws\.ext\.usage|"amount":|"bill":/);
});
