'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const Profile=require('../docs/work-profile'),starters=require('../docs/spaces').starters.work;
const dock=require('../docs/shortcuts'),ext=require('../docs/extensions'),find=require('../skills/workskills-ai/scripts/find');
test('Roles, exact tasks, pins, keywords and broad interests drive the shortcuts',()=>{
 const picks=p=>dock.pick(p,starters);
 const first=p=>picks(p)[0].id;
 assert.equal(first({job:{role:'service'}}),'csat');
 assert.equal(first({job:{role:'engineering'}}),'typed-json');
 assert.equal(first({job:{role:'office',task:'merge-books'}}),'merge-books');
 assert.equal(first({job:{role:'teams'},quick:[2]}),'stock-abc');
 assert.equal(first({keywords:['免邮']}),'po-match');
 assert.equal(first({topics:[0]}),'po-match');
 assert.ok(!picks({}).some(x=>x.id==='po-match'));
 for(const role of Object.keys(Profile.roles))for(const task of Profile.options(role)){
  const rows=picks({job:{role,task}});assert.equal(rows[0].id,task);
  assert.equal(new Set(rows.map(x=>x.path)).size,4);
 }
 for(const i of new Set(starters.map(x=>x[1])))assert.equal(picks({topics:[i]})[0].group,i);
 for(const x of dock.list)for(const lang of ['zh','en']){
  const url=new URL(x.path,'https://site.test/'+lang+'/');
  if(url.searchParams.has('workflow'))assert.ok(require('../docs/workflows').some(f=>f.id===url.searchParams.get('workflow')));
  else assert.ok(fs.existsSync('docs'+url.pathname+'index.html'),x.path);
 }
});
test('Extension search keeps platform boundaries and evidence in both languages',()=>{
 for(const [q,agent] of [['ds','deepseek'],['DeepSeek 插件','deepseek'],['claudecode skills','claudeCode'],['Claude Code 插件','claudeCode'],['扣子','coze'],['WorkBuddy','workbuddy'],['Codex','codex']]){
  const matches=ext.search(q);
  assert.ok(matches.length,q);assert.ok(matches.every(x=>x.agents.includes(agent)),q);
 }
 assert.ok(ext.search('ds 插件').every(x=>x.type==='plugin'));
 assert.ok(ext.search('ds 飞书')[0].needs.includes('DSH'));
 assert.ok(ext.search('豆包插件').some(x=>x.type==='guide'));
 assert.equal(ext.search('DeepSeek 接入 Claude Code')[0].type,'integration');
 assert.ok(ext.search('DeepSeek 技能与插件').some(x=>x.type==='skill'));
 assert.ok(ext.search('Claude Code 代码审查')[0].name.includes('Review'));
 assert.equal(ext.search('Claude Code 飞书').length,0);
 assert.ok(ext.recommend({agents:['deepseek','claudeCode']}).slice(0,2).some(x=>x.agents.includes('claudeCode')));
 assert.equal(new Set(ext.list.map(x=>x.id)).size,ext.list.length);
 for(const agent of Object.keys(require('../docs/pairing').agents))assert.ok(ext.list.some(x=>x.agents.includes(agent)),agent);
 for(const lang of ['zh','en']){
  const html=fs.readFileSync('docs/'+lang+'/extensions/index.html','utf8');
  for(const x of ext.list){
   assert.ok(html.includes('id="'+x.id+'"'),x.id);
   assert.match(x.url,/^https:\/\//);
   if(x.url.includes('github.com/'))assert.match(x.url,/\/[a-f0-9]{40}(?:\/|$)/);
  }
 }
 assert.ok(find(['search','DS 插件']).extensions.some(x=>x.agents.includes('deepseek')));
 assert.ok(!find(['search','DS','--mode','life']).extensions);
});
