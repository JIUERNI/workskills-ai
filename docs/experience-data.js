'use strict';
// These are original, independent exercises. Source links live separately.
const Exercises={
 sheet:{
  mode:'work',match:/Excel|表格|下拉|数据验证|电子表/i,terms:'表格 下拉 Excel 数据验证 下拉列表 dropdown spreadsheet',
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
if(typeof module!=='undefined')module.exports=Exercises;
