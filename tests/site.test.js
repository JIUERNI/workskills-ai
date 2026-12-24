'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const suite=require('../docs/bench/suite'),checker=require('../docs/bench/check-v0.1.0');
const items=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
const domain='https://jiuerni.github.io/workskills-ai/';
const locations=[...fs.readFileSync('docs/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
test('sitemap, unique titles, descriptions, canonical addresses, JSON-LD and cross-links',()=>{
 const titles=new Set(),descriptions=new Set();
 assert.equal(locations.length,15+2*['warnings','model-errors','review-board','price-check','runs','tools','field-test','purchase-check','codex','rights','extensions'].length+2*(1+Object.keys(require('../docs/experience-data')).length)+2*(require('../docs/atlas').topics.length+2)+2*require('../docs/studio/methods').length+2*items.length);
 assert.equal(new Set(locations).size,locations.length);
 for(const url of locations){
  assert(url.startsWith(domain));
  const html=fs.readFileSync('docs/'+url.slice(domain.length)+'index.html','utf8');
  assert(html.includes('rel="canonical" href="'+url+'"'));
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
  descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
  const schemas=[...html.matchAll(/application\/ld\+json">([^<]+)</g)];
  assert(schemas.length);
  for(const m of schemas)assert(JSON.parse(m[1])['@type']);
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   const bare=match[1].split(/[?#]/)[0];
   if(!bare||/^https?:/.test(bare)&&!bare.startsWith(domain))continue;
   const u=new URL(bare,url);
   assert(u.href.startsWith(domain));
   assert(fs.existsSync('docs/'+u.href.slice(domain.length)),u.href);
  }
  if(url===domain)continue;
  for(const lang of ['en','zh']){
   const alt=url.replace(/workskills-ai\/(zh|en)\//,'workskills-ai/'+lang+'/');
   assert(locations.includes(alt));
   assert(html.includes('hreflang="'+(lang==='en'?'en':'zh-Hans')+'" href="'+alt+'"'));
  }
  assert(!/[>"/]undefined[<"/]/.test(html));
 }
 assert.equal(titles.size,locations.length);assert.equal(descriptions.size,locations.length);
});
test('every visible skill has two direct static guides and its original pinned source',()=>{
 for(const item of items)for(const l of ['en','zh']){
  const html=fs.readFileSync('docs/'+l+'/skills/'+item.id+'/index.html','utf8');
  assert(html.includes(item.sha+'/'+item.path));
  assert(html.includes('id="prompt"'));
  assert(html.includes(l==='zh'?'怎么判断做对了':'What to check'));
 }
});
test('PO benchmark grades the released checker and rejects omissions, duplicates and extras',()=>{
 const p=suite.predict(checker);
 assert.equal(new Set(suite.cases.map(c=>c.id)).size,240);
 assert.equal(suite.grade(p).passed,240);
 delete p['T01-01'];p['T02-01']=['010.qty'];p['T04-01'].push('020.delivery_date');
 assert.equal(suite.grade(p).passed,237);
 assert.throws(()=>suite.grade({nonexistent:[]}));
 assert.throws(()=>suite.grade({'T01-01':'invalid'}));
});
test('offsetting totals have exactly four changed fields, no net change',()=>{
 for(const c of suite.cases.filter(c=>c.type===2)){
  const r=checker.compare(c.po,c.reply);
  assert.equal(r.totals[0].delta,'0.00');assert.equal(c.expected.length,4);
  assert.equal(r.flagged,2);
 }
});
