'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const rank=require('../docs/match'),find=require('../skills/workskills-ai/scripts/find');
test('Published ZIP includes the current index, actions, and license evidence',()=>{
 const zip=require('../docs/audit/vendor/fflate').unzipSync(fs.readFileSync('docs/workskills-ai.zip'));
 for(const name of ['SKILL.md','scripts/codex-picks.js','scripts/extensions.js','scripts/source-rights.js','scripts/find.js','scripts/match.js','references/catalog.json']){
  assert.ok(fs.readFileSync('skills/workskills-ai/'+name).equals(zip['workskills-ai/'+name]),name);
 }
 for(const file of Object.keys(zip))assert.match(file,/^workskills-ai\/[\w./-]+$/);
});
test('All public pages expose rights and correction links',()=>{
 for(const match of fs.readFileSync('docs/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)){
  const location=new URL(match[1]).pathname.slice('/workskills-ai/'.length);
  const html=fs.readFileSync('docs/'+location+'index.html','utf8');
  assert.ok(html.includes((location.startsWith('en/')?'en':'zh')+'/rights/'),location);
 }
 assert.ok(fs.readFileSync('docs/order-check.html','utf8').includes('zh/rights/'));
});
test('Order checks are direct actions on the site and in the local index',()=>{
 for(const q of ['Excel 批量核对采购单','免邮','送审总额','帮我查采购单有没有超预算','包邮门槛','采购单核对','批量核单','Free shipping threshold','check purchase orders in Excel','submitted total']){
  assert.equal(rank.directAction(q)?.path,'purchase-check/',q);
  assert.ok(find(['search',q,'--mode','work']).tool.url.endsWith('/purchase-check/'));
  assert.equal(find(['search',q,'--mode','life']).tool,undefined);
 }
 for(const q of ['Excel 图表','采购单翻译','免邮海报设计','客户重复下单','发票和采购订单对账','送审论文','库存','免费送货广告'])assert.equal(rank.directAction(q),null,q);
 assert.equal(rank.directAction('整箱比价').path,'tools/#packs');
 assert.equal(rank.directAction('报价涨幅').path,'tools/#change');
 assert.equal(rank.directAction('交期变更').path,'tools/#delivery');
});
test('License conflicts and missing repository tags do not imply reuse rights',()=>{
 const r=require('../docs/source-rights'),a=require('../docs/atlas');
 const base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
 const all=[...base,...a.expand(require('../docs/data/atlas.json'),base)];
 const risk=all.filter(x=>r(x).conflict);
 assert.equal(risk.length,8);
 for(const x of risk){
  assert.match(r(x).label,/Apache-2.0/);
  assert.match(r(x).label,/MIT/);
  assert.ok(r(x).url.includes(x.sha));
  assert.ok(!r({...x,sha:'f'.repeat(40)}).conflict);
 }
 const get=id=>r(all.find(x=>x.id===id));
 assert.match(get('ark-bid-review').label,/未确认/);
 assert.match(get('pdf').url,/pdf\/LICENSE.txt/);
 assert.match(get('observability-cloud-planning').url,/TERMS.md/);
 const text=fs.readFileSync('docs/audit/vendor/THIRD-PARTY.txt','utf8');
 for(const name of ['ieee754','buffer','regenerator-runtime','zlibjs','leptonica','libjpeg','libwebp','openlibm','Fair Oaks Labs'])assert.ok(text.includes(name),name);
});
