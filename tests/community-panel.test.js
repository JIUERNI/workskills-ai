'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {rankings,watch}=require('../scripts/community-panel');
test('One post counts once and growth rows have comparable windows',()=>{
 const p={repo:'a/b',date:'2026-12-21',kind:'recommendation',votes:12,url:'one'};
 const results=rankings({date:'2026-12-23',repos:{'a/b':{days:1,gain:50},'c/d':{days:7,gain:90},'e/f':{days:1,gain:-4}},
 posts:[p,{...p,repo:'c/d'},{...p,url:'old',date:'2026-02-01',votes:1400},{...p,url:'ad',kind:'author'}]});
 assert.equal(results.videos[0].repos.length,2);
 assert.equal(results.talks.length,1);
 assert.equal(results.talks[0].votes,12);
 assert.deepEqual(results.growth,[{days:1,gain:50}]);
});
test('Localized public listings include tracked dates, sources and reachable skill links',()=>{
 for(const lang of ['zh','en']){
  const html=fs.readFileSync('docs/'+lang+'/extensions/index.html','utf8');
  const panel=html.match(/<section id="community"[\s\S]*?<\/section>/)[0];
  assert.ok(panel.includes(watch.date));
  for(const i of [0,1,2])assert.ok(panel.includes('id="watch'+i+'"'));
  for(const [,id] of panel.matchAll(/href="#(social-[a-z0-9-]+)"/g))assert.ok(html.includes('id="'+id+'"'));
  assert.doesNotMatch(panel,/undefined|NaN/);
 }
});
