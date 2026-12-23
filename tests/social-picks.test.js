'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const ext=require('../docs/extensions'),find=require('../skills/workskills-ai/scripts/find');
test('Community links have a post, pinned source, matching license and bilingual requirements',()=>{
 const {items,checked}=ext.social;
 const urls=new Set(ext.list.filter(x=>!x.social).map(x=>x.url));
 let last='9999-12-31';
 assert.ok(items.length>=33);
 for(const x of items){
  const s=x.social;
  assert.match(x.id,/^social-[a-z0-9-]+$/);
  assert.ok(!urls.has(x.url));urls.add(x.url);
  assert.match(x.url,/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/blob\/[0-9a-f]{40}\/(?:[\w.-]+\/)*(?:SKILL\.md|plugin\.json|manifest\.json|package\.json)$/);
  assert.ok(x.license&&x.licenseUrl.startsWith(x.url.split('/').slice(0,7).join('/')+'/'));
  assert.match(s.url,/^https:\/\/(?:www\.bilibili\.com\/video\/BV|www\.reddit\.com\/r\/|v2ex\.com\/t\/|www\.youtube\.com\/watch\?v=|news\.ycombinator\.com\/item\?id=|github\.com\/|juejin\.cn\/post\/|www\.cnblogs\.com\/|zhuanlan\.zhihu\.com\/p\/|blog\.csdn\.net\/|mp\.weixin\.qq\.com\/s\/)/);
  assert.ok(['author','demo','discussion','recommendation','growth'].includes(s.kind));
  assert.ok(Number.isSafeInteger(s.stars)&&s.stars>=0);
  assert.ok(s.date<=(s.checked||checked)&&s.date<=last&&Number.isFinite(Date.parse(s.date)));last=s.date;
  for(const v of [x.headline,x.needs])assert.match(v,/^[^|]+\|[^|]+$/);
  assert.ok(x.agents.length&&x.agents.every(a=>Object.hasOwn(ext.platforms,a)));
  assert.ok(ext.search(x.name).some(y=>y.id===x.id));
 }
});
test('Community picks can be found by source, task and compatible assistant',()=>{
 assert.deepEqual(ext.search('社区选录').map(x=>x.id),ext.social.items.map(x=>x.id));
 for(const [term,id] of [['B站','gzh-design'],['去 AI 味','speak-plainly'],['DS 划词','citeciter'],['小红书','guizang-social-card-skill']]){
  assert.ok(ext.search(term).some(x=>x.id==='social-'+id));
 }
 assert.ok(!ext.search('WorkBuddy 归藏').some(x=>x.id==='social-guizang-ppt-skill'));
});
test('Site and offline directory agree on the source of a community pick',()=>{
 for(const page of ['index','zh/extensions/index','en/extensions/index']){
  const html=fs.readFileSync('docs/'+page+'.html','utf8');
  assert.deepEqual(JSON.parse(html.match(/id="socialData">(.*?)<\/script>/)[1]),ext.social);
  if(page!=='index')for(const x of ext.social.items)assert.ok(html.includes('href="'+x.social.url+'"'));
 }
 assert.deepEqual(require('../skills/workskills-ai/references/social-picks.json'),ext.social);
 const x=find(['extensions','DS 划词','--lang','zh']).extensions[0];
 assert.equal(x.social.checked,ext.social.items.find(y=>y.id===x.id).social.checked||ext.social.checked);
 assert.equal(x.actualCost,null);
 assert.equal(x.social.url,ext.social.items.find(y=>y.id===x.id).social.url);
});
