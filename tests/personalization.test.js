'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {starters,indexTasks,shouldWelcome}=require('../docs/spaces');
test('Welcome only on a first homepage visit, never over a shared destination',()=>{
 const show=(link,known=false)=>{
  const url=new URL(link,'https://example.org/');
  return shouldWelcome(url.searchParams,url.hash,known);
 };
 for(const url of ['/','?lang=zh&mode=work','?lang=en&utm_source=demo','?mode=life']){
  assert.equal(show(url),true,url);
  assert.equal(show(url,true),false,url);
 }
 for(const url of ['?customize=1','?skill=anti-ui-slop','?topic=design','?kind=flows','?workflow=rfq','?sort=stars','#browse','#requests','?agent=codex&pair=example'])assert.equal(show(url),false,url);
});
const Atlas=require('../docs/atlas'),rank=require('../docs/match');
const base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
const all=[...base,...Atlas.manuals(require('../docs/studio/methods')),...Atlas.expand(require('../docs/data/atlas.json'),base)];
indexTasks(all);
test('saved shortcut numbers keep their original meaning',()=>{
 const previous={work:'简历 会议纪要 查库存 PPT 客服回信 点击率 代码审查 产品 核对报价 数据看板 采购单 供应商 表格处理 PDF 工单分级 回复时限 营销文案 搜索优化 界面设计 软件测试 项目复盘 交接班 产品需求 功能需求 AB测试 图表 面试 翻译 写作 邮件',life:'动漫 早餐 旅行打包 礼物 游戏 甜品 整理照片 家务 晚餐 分镜 插画 读书 汤粥 饮料 口语 搬家 视频 音效 鸡肉'};
 for(const [mode,titles] of Object.entries(previous)){
  titles.split(' ').forEach((title,i)=>assert.equal(starters[mode][i][0].split('|')[1],title));
 }
});
test('every shortcut finds an appropriate first result in both languages and the right space',()=>{
 for(const [mode,rows] of Object.entries(starters)){
  const items=all.filter(x=>Atlas.space(x)===mode);
  for(const [label,group,targets] of rows){
   const names=label.split('|');
   if(typeof targets==='string')for(const id of targets.split(' ')){
    assert(items.some(x=>x.id===id&&x.group===group),label+' → '+id);
   }
   for(const name of names){
    const first=rank(items,name)[0]?.item;
    assert.equal(first?.group,group,name);
    assert(first.taskNames.includes(name.toLowerCase()),name+' → '+first.id);
   }
  }
 }
 const rows=[...starters.work,...starters.life];
 for(let i=0;i<Atlas.topics.length;i++){
  const labels=rows.filter(x=>x[1]===i).map(x=>x[0]);
  assert.equal(new Set(labels).size,labels.length);
  assert(labels.length>=12,Atlas.topics[i][1]);
 }
});
