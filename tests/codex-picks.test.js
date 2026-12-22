'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const picks=require('../docs/codex-picks'),find=require('../skills/workskills-ai/scripts/find');
const ids=q=>picks.search(q).map(x=>x.id);
test('Codex extensions distinguish writing and project continuity and respect skill/plugin intent',()=>{
 assert.deepEqual(ids('中文去 AI 味'),['humanizer-zh']);
 assert.deepEqual(ids('长线输出').sort(),['planning-with-files','writing-workbench']);
 assert.deepEqual(ids('长篇写作'),['writing-workbench']);
 assert.deepEqual(ids('Codex Memory'),['memory']);
 assert.deepEqual(ids('库存核对'),[]);
 for(const type of ['plugin','skill']){
  const rows=picks.list.filter(x=>x.type===type);
  assert.ok(rows.length>=5);
  assert.deepEqual(picks.search('Codex '+type+'s'),rows);
 }
});
test('Bilingual extension cards retain the selected source revision and copyable examples',()=>{
 assert.equal(new Set(picks.list.map(x=>x.url)).size,picks.list.length);
 for(const [i,lang] of ['en','zh'].entries()){
  const page=fs.readFileSync('docs/'+lang+'/codex/index.html','utf8');
  for(const item of picks.list){
   assert.deepEqual(ids(item.name),[item.id]);
   assert.match(item.url,/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/tree\/[0-9a-f]{40}(\/[\w./-]+)?$/);
   assert.ok(page.includes('id="'+item.id+'" data-type="'+item.type+'"'));
   assert.ok(page.includes('href="'+item.url+'"'));
   assert.ok(page.includes(item.example.split('|')[i]));
   assert.ok(page.includes(item.needs.split('|')[i]));
  }
 }
});
test('Decision, research, design and verification tasks are discoverable in both indexes',()=>{
 for(const [q,id] of Object.entries({'独立思考':'first-principles-thinking','自我反驳':'devils-advocate','深度研究':'deep-research','论文核查':'codex-research','审美设计':'frontend-design','主动纠错':'systematic-debugging','交付前复查':'verification-before-completion'})){
  assert.ok(ids(q).includes(id));
  const item=find(['search',q,'--mode','work']).codex.find(x=>x.id===id);
  assert.ok(item.licenseUrl&&item.source&&!item.sourceOnly);
 }
});
test('Source-only entries do not offer installation and license links stay at the selected revision',()=>{
 for(const lang of ['zh','en']){
  const html=fs.readFileSync('docs/'+lang+'/codex/index.html','utf8');
  for(const x of picks.list){
   const card=html.split('<article id="'+x.id+'"')[1].split('</article>')[0];
   if(x.licenseUrl){
    const [project,revision]=x.url.split('/tree/');
    assert.ok(x.licenseUrl.startsWith(project+'/blob/'+revision.split('/')[0]+'/'));
    assert.ok(card.includes('href="'+x.licenseUrl+'"'));
   }
   if(x.type==='skill'){
    const restricted=!['MIT','Apache-2.0'].includes(x.license);
    assert.equal(x.sourceOnly,restricted);
    assert.equal(card.includes('data-copy="install-'),!restricted);
   }
  }
 }
});
test('Offline lookup returns the same Codex picks, scoped to work and outside legacy benchmarks',()=>{
 const result=find(['codex','--lang','zh']);
 assert.deepEqual(result.codex.map(x=>x.source),picks.list.map(x=>x.url));
 assert.equal(find(['search','去AI化','--mode','work']).codex[0].id,'humanizer-zh');
 assert.equal(find(['search','codex','--mode','life']).codex,undefined);
 assert.ok(find(['codex','插件']).codex.every(x=>x.type==='plugin'&&x.guide.includes('zh/codex/#')));
});
