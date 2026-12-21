'use strict';
// These are original, independent exercises. Source links live separately.
const Exercises={
 sheet:{
  mode:'work',match:/Excel|表格|下拉|数据验证|电子表/i,terms:'表格 表格处理 下拉 Excel 数据验证 下拉列表 dropdown spreadsheet',
  title:'Keep spreadsheet labels consistent|表格状态总填乱？做个下拉框',
  scene:'A team shares a progress sheet and uses several names for the same status.|几个人一起填进度，有人写“做完”，有人写“完成”，统计时总得改。',
  tools:'A spreadsheet with data validation and three sample rows|支持数据验证的表格软件、三行测试数据',
  steps:['Make a copy. Add a Status column and three test tasks.|复制一份表，在三行测试任务旁加一列“进度”。','Enter three allowed labels in a separate column. For example, To do, Doing, Done.|在空白列写下“待办、进行中、完成”，每个词占一格。','Select the three status cells. Set a list validation rule using those labels and reject other values.|选中进度栏的三个格子，在数据验证中用刚才那一列做下拉列表，设置拒绝其他值。'],
  check:'Choose Done in two rows. Filter for Done and check that only two rows remain.|给两行选“完成”。筛选后应该刚好剩两行，输入“做完”会被拦下。',
  next:'skills/build-dashboard/',action:'Make a dashboard|接着做数据看板',icon:4
 },
 resume:{
  mode:'work',match:/简历|求职|面试|找工作|校招/,terms:'简历 面试 求职 找工作 复盘 项目经历 resume interview',
  title:'Turn a project into a résumé bullet|把项目经历写成一句简历',
  scene:'Your draft says “helped with testing” but does not show what you did.|简历只写了“参与测试”，面试官看不出你具体做了什么。',
  tools:'One job requirement and a redacted project note|一条岗位要求、一段脱敏的项目记录',
  steps:['Choose one requirement you have actually worked on.|从岗位要求里挑一项自己真做过的事。','Write what you changed, how you checked it and what happened. Use only verifiable facts.|写下你改了什么、怎么检查、后来有什么变化。只写能核实的事实。','Combine them into a single sentence. Example: I added a check for blank order IDs and reproduced the original import error with a test row.|试着合成一句话。比如“我用一行缺少订单号的数据复现了导入错误，并补上空值检查”。'],
  check:'Could a colleague tell what you did and name the evidence? Remove any unsupported numbers.|让同事读一遍，能说出你做了什么、怎么证明就算过关。没有依据的数字删掉。',
  next:'?skill=review-resume',action:'Review my résumé|接着检查简历',icon:8
 },
 pack:{
  mode:'life',match:/出行|行李|旅行|徒步|打包|装备清单/,terms:'旅行 打包 行李 周末 出行 清单 亲子 travel packing',
  title:'One bag for two people|两人周末出门，只带一个包',
  scene:'You both packed toothpaste. Neither of you brought the charger.|两个人各装了一管牙膏，结果谁也没带充电线。',
  tools:'A bag and a shared note|一个背包、一张共享清单',
  steps:['Write down the first things you will do after arriving, before bed and the next morning.|按到达、睡前、第二天早上三个时间点，写下第一件要做的事。','List only what each action needs. Mark shared items and give each one an owner.|每件事旁边写要用的物品。共用品只留一份，写好谁带。','Pack the things you need first on top. Put anything still charging on a separate door checklist.|先用的放在上面。还在充电的东西单列一张出门前清单。'],
  check:'Can you point to every shared item or name the person bringing it?|逐个念共用品，能指出放在哪儿，或者说出谁负责，就可以拉上拉链了。',
  next:'methods/pack-light/',action:'Try the packing list|打开打包清单',icon:3
 },
 comic:{
  mode:'life',match:/漫画|分镜|画画|绘画|插画|原画|板绘/,terms:'动漫 漫画 分镜 绘画 画画 插画 原画 四格 comic anime sketch',
  title:'Tell a story in four silent panels|不用对白，画完一个四格故事',
  scene:'You have an ending in mind but the middle of your comic feels empty.|想好了结局，画到第二格却不知道怎么接。',
  tools:'A pencil and four blank squares|一支笔、四个空方格',
  steps:['Draw one small wish. A cat wants the sunny spot on a chair.|第一格只画一个愿望。比如小猫盯上了一把晒着太阳的椅子。','Draw the obstacle and one attempt to solve it. Keep the camera still for two panels.|第二格画阻碍，第三格画尝试。让视角保持不变，只动角色。','In the last panel, show an unexpected result. Perhaps the sunshine moved to the floor.|第四格换个意外的结果。比如好不容易爬上椅子，阳光却移到了地板上。'],
  check:'Hide your notes. Can someone tell you what the character wanted and how it ended?|遮住文字，请朋友说说主角想要什么，最后发生了什么。',
  next:'anime/',action:'Open the storyboard|开始写分镜',icon:10
 }
};
const exerciseMethods=typeof module!=='undefined'?require('./studio/methods'):Methods;
const practiceVariants={
 'meeting-actions':['meeting',/会议|开会|纪要|分析会|决策会/,'会议纪要 开会 跟进 meeting minutes','Leave the meeting with a plan|开完会，谁来跟进？','Meeting notes and a blank table|会议记录和一张空表','Can someone find the next owner and deadline in ten seconds?|十秒内能查到负责人和时间吗？不知道的地方有没有明确标出来？',8],
 'project-retro':['retro',/项目复盘|复盘项目|项目总结/,'项目复盘 工作复盘 项目总结 retro retrospective','Learn from a late project|项目延期，下次先改哪一点？','The original plan and the actual dates|原定计划和实际日期','Is one change assigned and measurable next week?|下周能查到这项改动谁做了、有没有用吗？',4],
 'handoff':['handoff',/交接|交班|换班/,'交接 工作交接 交班 handoff','Hand over unfinished work|交接时，别把急事埋进文件夹','A list of open tasks|还没办完的事','Can the next person name the first action without extra help?|接手的人能说出第一步做什么吗？',6],
 'photo-sort':['photos',/照片|相册|相簿|相片/,'相册 照片 整理照片 photos album','Pick three photos from a whole trip|拍了几百张，怎么挑三张发给朋友？','A photo album and a fresh folder|相册和一个新文件夹','Do the three pictures tell different parts of your day?|不写说明，三张照片能讲出当天三个不同的瞬间吗？',10],
 'read-recall':['reading',/读书|主动回忆|合书|阅读笔记/,'读书 阅读 主动回忆 复习 reading recall','Remember what you just read|刚读完就忘？合上书试一遍','A book and a blank page|一本书和一张白纸','Can you give a new example tomorrow without looking?|明天不翻书，你能举一个新的例子吗？',4],
 'weekly-menu':['dinner',/晚餐|晚饭|备菜|一周菜单|食材/,'晚餐 晚饭 备菜 菜单 dinner menu','Three dinners from one fridge|打开冰箱，安排三天晚饭','A list of ingredients and available time|食材清单和每晚空闲时间','Is each ingredient counted just once? Are all three nights covered?|三晚都有着落吗？同一份食材有没有被重复安排？',1],
 'move-boxes':['moving',/搬家|纸箱收纳/,'搬家 纸箱 收纳 moving','Find your charger after moving|搬完家，一分钟找到充电线','Box labels and a pen|便签和记号笔','Can you find tonight’s essentials without opening every box?|不把箱子全拆开，能找到今晚要用的东西吗？',0],
 'chore-turns':['chores',/家务|分家务/,'家务 轮值 chores cleaning','Split chores by time|家务怎么分，才不会总是同一个人忙？','A shared weekly calendar|本周日历','Compare total minutes, then check that everyone agrees.|把每人一周的总用时放在一起看看，再问大家愿不愿意这样分。',5],
 'language-practice':['speaking',/口语|英语跟读/,'口语 英语 跟读 speaking conversation','Practice a real conversation|练口语，先试试在咖啡店改订单','A partner or a voice recorder|一位搭档或手机录音','Can you ask for the same change using different words?|不用原来那句话，还能说清楚想改什么吗？',8],
 'gift-ideas':['gift',/送礼|挑礼物|礼物清单/,'礼物 送礼 gifts birthday','Choose a gift that makes sense|送礼前，想一件对方最近的小麻烦','Your budget and a recent conversation|预算和最近一次聊天','Can you explain in one sentence why they would use it?|能用一句话说出对方为什么用得上吗？',7]
};
for(const [method,[id,match,terms,title,tools,check,icon]] of Object.entries(practiceVariants)){
 const m=exerciseMethods.find(v=>v.id===method);
 Exercises[id]={mode:m.group==='工作'?'work':'life',match,terms,title,tools,check,icon,scene:m.example,steps:m.steps,next:'methods/'+method+'/',action:'Try the guide|打开方法卡'};
}
Exercises.photos.scene='You took 200 shots around town. Which three tell the story?|街上随手拍了两百张，哪三张最能讲出这一天？';
Exercises.dinner.scene='Tomatoes, eggs, noodles and three evenings to plan. What else do you need?|冰箱里有番茄、鸡蛋和面条。想安排三天晚饭，还得买什么？';
Exercises.speaking.scene='The barista has heard your order. Now you want a smaller cup.|已经点完咖啡了，临时想换小杯，怎么开口？';
Exercises.chart={
 mode:'work',match:/图表|柱形图|折线图|数据看板/,terms:'图表 数据看板 看板 charts 数据可视化 chart dashboard',icon:4,
 title:'A chart that answers one question|做一张能回答问题的图表',scene:'Two stores report different sales. Which is growing faster?|两家店月销售额不同，哪一家增长更快？',
 tools:'Three months of sales and a spreadsheet|两家店各三个月的销售额、一张表格',
 steps:['Put months in the first column and each store in its own column. Check units and missing values.|第一列放月份，后面每家店占一列。统一单位，先查缺失值。','Divide each value by that store’s first month and format as percentages. If a baseline is zero, compare absolute changes instead.|每月销售额除以本店首月销售额，设为百分比。若首月为零，改用金额变化比较。','Draw two lines and label the last points. Put the comparison period in the title.|用两条线展示变化，标出末月的值，把比较时段写进标题。'],
 check:'Recalculate the last month for both stores. Does the chart agree?|拿最后一个月手算一遍，两家店的结果和图里一样吗？',next:'skills/build-dashboard/',action:'Build a dashboard|做成看板'
};
Exercises.slides={
 mode:'work',match:/幻灯片|演示文稿|PPT|PowerPoint|Keynote/i,terms:'PPT ppt 幻灯片 汇报 slides presentation',icon:7,
 title:'Explain an idea in three slides|三页 PPT 讲清一个方案',scene:'You have two minutes to ask the team for a decision.|只剩两分钟，怎么让大家听懂你需要他们决定什么？',
 tools:'A blank deck and one piece of evidence|空白演示文稿和一条可核对的数据',
 steps:['Start with the decision you need and why it matters now.|第一页直接写需要大家决定的事，说明为什么现在就要定。','Show one supporting number or example with its source.|第二页只放一个数字或例子，标出来源和时间。','Finish with two options and what happens next for each.|最后一页列两种选择，写明选了以后谁来做什么。'],
 check:'Read the headlines aloud. Could someone repeat the question and options?|只念三个标题，旁听者能复述问题和选项吗？',next:'?skill=slides',action:'Try a slide tool|看看演示工具'
};
function practiceProgress(){
 try{
  const data=JSON.parse(localStorage.getItem('workskills:practice-v1')||'{}');
  const out={};
  for(const id of Object.keys(Exercises)){
   const p=data[id];
   if(Array.isArray(p?.checks)&&p.checks.length===3&&p.checks.every(x=>typeof x==='boolean')&&Number.isFinite(p.time))out[id]=p;
  }
  return out;
 }catch{return {}}
}
if(typeof module!=='undefined')module.exports=Exercises;
