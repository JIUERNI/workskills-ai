'use strict';
const Atlas=(()=>{
 const topics=[
 ['trade','Trade & sourcing|采购外贸','Products, quantities and supplier terms|品名、数量和供应商条款','Compare costs and flag missing terms.|列出差额和没写明的条款。'],
 ['docs','Data & docs|数据文档','A sample file and the desired output|样本和输出格式','Show a worked example and check it against the source.|做一个样例，逐项对照原文。'],
 ['support','Support|客户服务','A redacted request and your service limits|脱敏的客户问题和处理权限','Draft a reply and mark what needs confirmation.|起草回复，标明需要确认的地方。'],
 ['growth','Marketing|营销销售','Product, audience and goal|产品、受众和目标','Give two alternatives and a way to compare them.|给两种方案和判断效果的办法。'],
 ['design','Design & dev|设计开发','Current setup and desired result|当前环境和想要的效果','Show a minimal example, prerequisites and a check I can run.|给最小示例、前提和验证步骤。'],
 ['creative','Art & games|创作游戏','Original idea, format and style|原创主题、形式和风格','Start with one small original draft and list revisions.|先做一份原创小样，再列出改进点。'],
 ['career','Work & study|职场学习','Goal, time available and a sample|目标、可用时间和例子','Make a short checklist with an example of completion.|列一个短清单，说明怎样算完成。'],
 ['home','Everyday|生活兴趣','What you have and what you need|现有物品和需求','Give a practical checklist and what to prepare first.|列出准备清单和操作顺序。'],
 ['food','Cooking|做饭','Servings and ingredients|人数和食材','List ingredients by serving and preserve the recipe units.|按人数列出食材，保留原单位。'],
 ['product','Product|产品运营','User problem and constraints|用户问题和限制','List assumptions, a small trial and success criteria.|列出假设、试验方法和成功条件。'],
 ["law","Legal documents|法务资料","A sample and your goal|任务样例和目标","Organize clauses and cases with source references and open questions.|整理合同和案例，保留原文位置，把待确认的问题单列。"],
 ["economics","Economics|经济分析","A sample and your goal|任务样例和目标","Practice growth rates, indexes and group comparisons on sample data.|用模拟数据练习增长率、价格指数和分组比较。"],
 ["management","Management|管理协作","A sample and your goal|任务样例和目标","Assign owners, review decisions and spot project blockers.|安排分工、复盘决策，提前发现项目卡点。"],
 ["literature","Literature|文学写作","A sample and your goal|任务样例和目标","Explore dialogue, narrative voice and poetic imagery.|从人物对白到诗歌意象，边读边练。"],
 ["languages","Languages|语言学习","A sample and your goal|任务样例和目标","Practice listening, speaking, reading and writing with retests.|听说读写分开练，记录错因并复测。"],
 ["coding","Programming|编程实践","A sample and your goal|任务样例和目标","Find language-specific examples for debugging, testing and profiling.|按语言找示例，练习调试、测试和性能分析。"],
 ["art","Visual art|美术创作","A sample and your goal|任务样例和目标","Study line, color and composition with everyday objects.|用身边的小物件练习线条、色彩和构图。"],
 ["photography","Photography|摄影修图","A sample and your goal|任务样例和目标","Try framing, portraits, night scenes and photo selection.|从手机构图到人像、夜景和选片。"],
 ["pets","Pets|宠物日常","A sample and your goal|任务样例和目标","Organize care handoffs, walks, supplies and everyday observations.|记录猫狗日常，安排交接、散步和用品清单。"],
 ["sports","Sports|运动健身","A sample and your goal|任务样例和目标","Organize workout logs, game statistics and group sessions.|整理运动记录、比赛统计和约球安排。"],
 ["travel","Travel|旅行规划","A sample and your goal|任务样例和目标","Plan stops, transfers and alternatives for rainy days.|排行程、算时间，准备雨天和交通备选方案。"]
 ];
 const anime=/动漫|二次元|日漫|番剧|追番|新番|动画|漫画|国漫|分镜|画漫|漫剧|番表|アニメ|アニメーション|\b(?:anime|manga|storyboards?|comics?|manhwa|donghua)\b/i;
 const additions={
  'baoyu-comic':'动漫 漫画 漫剧 动画 二次元 日漫 国漫 画漫 漫画教程 知识漫画 四格 画画 漫画脚本 插画 连环画 绘画 动漫画风 anime comics manga comic manhwa donghua',
  'video-animatic':'动漫 动画 分镜 漫剧 动态分镜 预演 二次元 anime storyboard animatic animation',
  'video-beat-board':'动漫 分镜 短片 节奏 storyboard',
  'visual-novel':'二次元 动漫 互动剧情 对白 文字冒险 游戏剧本 视觉小说 日漫 anime manga',
  'cinematic-shot-prompting':'镜头 分镜 提示词 短视频 导演 storyboard',
  'baoyu-image-gen':'文生图 AI绘画 生图 画图 插画 插图 海报 绘画 头像 text-to-image',
  'baoyu-article-illustrator':'配图 插图 插画 文章 插画师 绘画',
  'video-director':'分镜 拍摄 短视频 短剧 导演 剪辑',
  'rea-video':'拆解 镜头 剪辑 拉片 短视频 分镜',
  'unity-animation':'动画 动作 角色 骨骼 animation',
  'godot-animation':'动画 动作 角色 animation',
  'review-resume':'找工作 求职 简历 改简历 面试 cv resume',
  'exam-ready':'复习 期末 考试 备考 学习 考研',
  'weekly-review':'周报 复盘 本周 周计划',
  'technical-job-search':'求职 招聘 找工作 面试 简历',
  'summarize-meeting':'开会 会议纪要 会后总结 meeting minutes',
  'deepread':'学习 阅读 读书 读书笔记',
  'swedish-mentor':'学语言 外语 瑞典语',
  'gws-calendar-agenda':'安排日程 日程表 时间管理 计划 日历',
  'obsidian-bases':'笔记 读书 资料整理',
  'pptx-visual-assets':'做ppt 演示文稿 幻灯片 汇报 配图',
  'baoyu-translate':'翻译 英译中 中译英 双语',
  'baoyu-xhs-images':'小红书 封面 图片 排版 种草',
  'game-universe-studio':'游戏 世界观 剧情 角色 人设 设定',
  'dialogue-systems':'角色 对话 剧情 游戏 选项',
  'sound-studio':'声音 音效 配音 音频 音乐',
  'motion-showreel':'动画 动效 视频 作品集'
 };
 const recipeLabels={'semi-finished':'Quick meals|快手菜 速食',aquatic:'Seafood|海鲜 水产',breakfast:'Breakfast|早饭 早餐',condiment:'Sauces|酱料 调料',dessert:'Dessert|甜品 烘焙 甜点',drink:'Drinks|饮品 饮料',meat_dish:'Meat|肉菜 荤菜',soup:'Soup|汤粥 煲汤',staple:'Staples|主食 面食',vegetable_dish:'Vegetables|蔬菜 素菜'};
 function classify(id,z,repo){
  if(/^(python|java|javascript|typescript|kotlin|go-concurrency|rust|nodejs|csharp|dotnet|spring-boot|fastapi|git|github-actions|docker|bash)-/.test(id))return 15;
  if(/营销配图|营销视频|产品宣传片|PPT视觉素材|演示视频|视频演示|网页滚动动画/.test(z))return /营销|宣传/.test(z)?3:/网页/.test(z)?4:1;
  if(/采购|供应商|投标/.test(z))return 0;
  if(/客服|客户服务|客户体验|客户成功/.test(z))return 2;
  if(/漫画|分镜|动画|游戏|画图|绘图|美术|音效|配图|插画|视频|异形|角色|世界观|视觉小说|图像创作|图片生成|生成图片|演示视频|摄影|视觉素材|音频|剪辑|3D打印/.test(z)||repo.startsWith('gamedev-skills/'))return 5;
  if(/学习|记忆|职业|求职|工作|面试|备考|读书|阅读|笔记|简历|交接|复盘|团队|知识|研究|辅导|教练|时间管理|会议|日程|效率|沟通|招聘|经理|交接|周报|上手|决策|公司|组织|人事|创业|办公|行政|复习|计划|工作坊|待办|协作|课堂|日历/.test(z)&&!/机器学习|深度学习|强化学习|机器|项目结构|Git|工作流/.test(z))return 6;
  if(/内容润色|增长|广告|营销|市场|竞品|流量|搜索优化|SEO|销售|渠道|获客|转化|小红书|公众号|合作|品牌|领英|社媒|邮件|推广|定价|促销|文案|博客|变现/.test(z)||repo.startsWith('coreyhaines31/'))return 3;
  if(/产品|用户|商业|需求|上架|运营|发布计划|商业模式|定价|AB测试|功能排序/.test(z)||repo.startsWith('phuryn/'))return 9;
  if(/清单|表格|数据分析|PowerBI|文档|文本|字幕|SQL|翻译|PPT|幻灯片|报表|图表|处理图片|压缩图片|Excel|PDF|Markdown|数据质量|编辑|记录|文风|写作|知识库|统计|分析师|转写|语法|文章|调研/.test(z))return 1;
  return 4;
 }
 function expand(data,base){
  const ids=new Set(base.map(x=>x.id));
  const result=[];
  function push(row,food){
   const [code,zh,k,path,heads,,length]=row,ref=data.refs[k];
   const id=food?'cook-'+code.toLowerCase().replaceAll(' ','-'):code;
   if(ids.has(id)||!/^[a-z0-9-]{2,66}$/.test(id)||!ref||!/^[-.\w]+\/[-.\w]+$/.test(ref.repo)||!/^[\da-f]{40}$/.test(ref.sha)||path.includes('..')||!/^[-.\w/\u3400-\u9fff（）]+\.md$/.test(path))return;
   ids.add(id);
   const group=food?8:classify(id,zh,ref.repo),topic=topics[group];
   const label=food?recipeLabels[path.split('/')[1]]:topic[1];
   const en=food?code:id.replaceAll('-',' ').replace(/\b[a-z]/g,c=>c.toUpperCase());
   const owner=ref.repo.split('/')[0];
   const tags=food?'菜谱 做饭 美食 烹饪 家常菜 晚餐 午餐 下厨 recipe recipes cooking dinner '+label.replace('|',' ')+(zh.includes('西红柿')?' 番茄':'')+(zh.includes('番茄')?' 西红柿':''):'';
   const ingredients=food?(zh.match(/西红柿|番茄|豆腐|牛肉|牛腩|鸡翅|鸡蛋|鸡肉|鸡腿|蛋糕|三明治|面包|奶茶|排骨|炒饭|黄瓜|蘑菇|土豆|焖饭|面条|冰淇淋|蒸蛋|炒蛋|虾|鱼|猪肉|鸡丁|酸奶|南瓜|玉米|菜花|花菜|面粉|蛋挞|巧克力|面食|粥/g)||[]).join(' '):'';
   const idioms=zh==='西红柿炒鸡蛋'?'番茄炒蛋 西红柿炒蛋 番茄炒鸡蛋':zh==='简易红烧肉'?'红烧肉':zh==='手工水饺'?'饺子 包饺子':'';
   const keywords=zh.match(/漫画|分镜|游戏|动画|插画|视频|音效|图片|测试|编程|写作|简历|求职|网站|绘图|博客|配图|翻译|论文|复习|分析|学习|会议|面试|笔记|客户|产品|运营|调研|营销|报告|文档|表格|开发|设计|代码|创意|投放|脚本|日程|数据|建模|复盘|编写|绩效|沟通|增长|发版|团队|计划|股票|项目|管理|总结|飞书|邮件|图表|短视频/g)||[];
   const enLabel=label.split('|')[0],cnLabel=label.split('|')[1].split(' ')[0];
   const examples={
    'review-resume':'Check which parts of your résumé need clearer examples.|对着岗位要求读一遍简历，找找哪些经历还可以写得更具体。',
    'exam-ready':'Plan practice sessions around the exam date.|圈出还没弄懂的地方，给考前几天排个复习计划。',
    'weekly-review':'Turn a week of notes into next steps.|翻翻这周的记录，挑出下周最值得做的事。',
    'baoyu-image-gen':'Try a first illustration from a short description.|把脑海里的场景说出来，先画一版看看。',
    'baoyu-article-illustrator':'Choose where a picture would help the reader.|看看文章里哪几段加张图更容易懂。',
    'baoyu-comic':'Plan an educational comic panel by panel.|把一段知识画成漫画，逐格安排画面和对白。','visual-novel':'Plan an interactive story with choices.|为原创角色设计对白、选择和分支结局。','video-animatic':'Preview the timing of storyboard shots.|把静态分镜排成动态草稿，检查镜头节奏。','video-beat-board':'Map story beats before production.|拍之前先把每段剧情和镜头排好。'};
   const desc=examples[id]||(food?enLabel+' · Ingredients and steps in Chinese|'+cnLabel+' · 查看食材、用量和步骤':enLabel+' · '+code+'|'+cnLabel+' · '+code);
   result.push({id,group,repo:ref.repo,sha:ref.sha,stars:ref.stars,license:ref.license,path,title:en+'|'+zh,terms:[zh,keywords.join(' '),tags,ingredients,idioms,additions[id]||''].join(' '),desc,
    prompt:topic[3],input:topic[2],needs:food?'See the original ingredient list.|食材和工具见原菜谱。':'Check setup and permissions with '+owner+'.|依赖和权限请查看 '+owner+' 的原始说明。',
    limit:food?'Chinese recipe, not an agent skill.|中文菜谱，供手动使用。':'Indexed from documentation. Not run.|按源文件收录，未实测。',
    proof:food?'':heads+' headings · '+length+' characters|'+heads+' 个标题 · 正文 '+length+' 字符',
    atlas:true,auto:!food,food});
  }
  for(const x of data.items)push(x,false);
  for(const x of data.cooking)push(x,true);
  return result;
 }
 function manuals(list){
  return list.map(m=>({...m,group:m.category??(m.group==='工作'?6:7),repo:'JIUERNI/workskills-ai',manual:true,
   input:m.example,needs:'Follow the guide or copy the prompt.|跟着步骤做，或复制提示词。',
   prompt:m.example,limit:'Use with your own data.|请自行核对结果。'}));
 }
 function url(s){return 'https://github.com/'+s.repo+'/blob/'+s.sha+'/'+s.path.split('/').map(encodeURIComponent).join('/')}
 const space=x=>[5,7,8,16,17,18,19,20].includes(x.group)?'life':'work';
 return {expand,manuals,anime,topics,url,space};
})();
if(typeof module!=='undefined')module.exports=Atlas;
