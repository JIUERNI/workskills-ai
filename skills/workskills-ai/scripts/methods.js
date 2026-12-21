'use strict';
const Methods=[
 {
  "id": "pack-light",
  "group": "旅行",
  "title": "Pack for a short trip|轻装出门清单",
  "terms": "行李 打包 旅行 出差 忘带 整理行李 打包行李 出门 旅游 packing pack luggage travel",
  "desc": "Pack for your actual itinerary and avoid duplicates.|按实际行程收拾行李，少带重复的东西。",
  "steps": [
   "Note the nights away, weather and fixed events.|写下离家天数、天气和必须参加的活动。",
   "Split items into carry-on, luggage and buy locally. Assign shared items once.|把物品分成随身、行李和当地可买三组，同伴共用的只带一份。",
   "Plan an outfit per day, then check documents, keys and cables separately.|逐天搭一套衣服，最后单独检查证件、钥匙和充电线。"
  ],
  "example": "Two of us are sharing one suitcase for a night at the beach. Who packs what?|两人周末去海边住一晚，共用一个行李箱。怎么分配？"
 },
 {
  "id": "weekly-menu",
  "group": "居家",
  "title": "Plan dinners from the pantry|用现有食材排晚餐",
  "terms": "晚饭 晚餐 吃什么 菜单 冰箱 做饭 食材 买菜 meal dinner pantry",
  "desc": "Plan around ingredients on hand before shopping.|先想清楚手头有什么，再决定要买什么。",
  "steps": [
   "List available ingredients, servings, preferences and time per evening.|列出能用的食材、份数、忌口和每晚能花的时间。",
   "Match one main dish to each evening. Cross off allocated ingredients.|按时间给每晚配一道主菜，划掉已经分配的食材。",
   "Combine missing ingredients into one list and flag uncertain amounts.|把还缺的材料合并成购物单，标明数量不确定的项目。"
  ],
  "example": "Plan two 30-minute dinners for two using tomatoes, eggs and noodles.|有西红柿、鸡蛋和面条。给两人排两晚的晚饭，每晚半小时。"
 },
 {
  "id": "scale-recipe",
  "group": "居家",
  "title": "Scale a recipe|按人数换算食谱",
  "terms": "食谱 食材用量 算菜量 配方 换算 人份 烘焙 菜谱 人数 recipe scale servings",
  "desc": "Compare original and adjusted quantities side by side.|换人数时，把原用量和新用量放在一起核对。",
  "steps": [
   "Divide desired servings by the original servings.|用目标人数除以原人数，记下倍数。",
   "Scale each quantity with its unit. Flag indivisible items.|按倍数逐项换算，保留单位，不能整分的食材单列。",
   "Divide back to check your arithmetic. Review time and temperature separately.|用新用量除以倍数反查一次。时间和温度单独确认。"
  ],
  "example": "Scale 300 g flour and two eggs from four servings to six.|四人份用 300 克面粉、2 个鸡蛋，改成六人份。"
 },
 {
  "id": "move-boxes",
  "group": "居家",
  "title": "Index moving boxes|搬家箱子编号法",
  "terms": "搬家 收纳 纸箱 打包 搬迁 moving boxes unpack",
  "desc": "Find first-night essentials without opening every box.|到新家能马上找到第一晚要用的东西。",
  "steps": [
   "Label each box by destination room and a unique number.|按目标房间给箱子编号，例如卧室 01。",
   "List three key items and mark fragile or open first before sealing.|合箱前记下最重要的三样东西，另标易碎或先开。",
   "Pack a first-night box and check every box ID appears once.|把第一晚的东西集中装箱，按清单检查每个箱号只出现一次。"
  ],
  "example": "I move tomorrow with books, a lamp and bedding. Which box opens first?|卧室有被子、台灯和书，明晚搬家，先开哪箱？"
 },
 {
  "id": "chore-turns",
  "group": "居家",
  "title": "Rotate household chores|轮流做家务",
  "terms": "家务 分工 排班 轮值 室友 chores cleaning rota",
  "desc": "Rotate by effort and availability.|按花费时间轮换，照顾每个人的空闲时段。",
  "steps": [
   "Name each task, weekly frequency and minutes per turn.|把家务写成具体动作，估算一周要做几次、每次几分钟。",
   "Place fixed-time tasks first, then fill the lightest schedule.|先排时间固定的活，再把其余工作分给本周负担较轻的人。",
   "Total minutes per person and rotate longer tasks next week.|相加每人的总分钟数，下周优先轮换费时的任务。"
  ],
  "example": "Two roommates cook three times a week for 30 minutes and clean once for 40 minutes.|两位室友，做饭每周三次，每次 30 分钟，打扫每周一次 40 分钟。"
 },
 {
  "id": "read-recall",
  "group": "学习",
  "title": "Recall what you read|合上书再回想",
  "terms": "读书 笔记 学习 记忆 复习 阅读 reading recall study",
  "desc": "Use three questions to find gaps in recall.|用三道自测题找出读懂和记住之间的差距。",
  "steps": [
   "Close the book and write the main point and one example.|读完一节先合书，写下核心观点和一个例子。",
   "Answer one definition, one application and one counterexample question.|写出定义、应用、反例三类问题，先自己回答。",
   "Check the source, mark missed pages and repeat missed questions tomorrow.|翻书核对，标注遗漏页码，明天只重做答错的题。"
  ],
  "example": "Give me three questions on opportunity cost with a separate answer key.|刚学完机会成本，帮我出三题，答案另放。"
 },
 {
  "id": "language-practice",
  "group": "学习",
  "title": "Practice a conversation|日常口语陪练",
  "terms": "英语 口语 对话 陪练 外语 英文 练习 speaking roleplay conversation",
  "desc": "Practice three exchanges in context, then refine your wording.|围绕一个真实场景练三轮，结束后再改表达。",
  "steps": [
   "Choose a situation, language, level and goal.|先定对话场景、语言、难度和要完成的事。",
   "Speak one line at a time. Offer a single hint if stuck.|每次只说一句，留时间给对方接话，卡住时给一个提示词。",
   "Rephrase two lines without changing intent, then replay with a new question.|结束后只挑两句重说，保留原意，再换一种问法试一次。"
  ],
  "example": "Practice a hotel check-in in English. I need a quieter room.|陪我练英文酒店入住，我想换到安静的房间。"
 },
 {
  "id": "photo-sort",
  "group": "兴趣",
  "title": "Curate a photo story|挑出一组旅行照片",
  "terms": "相册 旅行照片 照片 筛选 摄影 photos photography album",
  "desc": "Trim a large album into a short travel story.|把几百张照片缩成一组能讲清旅程的画面。",
  "steps": [
   "Group by place and time, then cluster near-duplicates.|按地点和时间分组，先把相似照片放在一起。",
   "Choose a setting, an action or portrait, and a detail from each group.|每组挑一张环境、一张人物或动作、一张细节。",
   "Arrange an opening, a turn and an ending. Keep originals and check consent before sharing.|按开头、转折和结尾排序，保留原片，分享前确认出镜人同意。"
  ],
  "example": "Choose nine shots from a station, an old street and a beach.|一天拍了车站、老街、海边，想选九张做相册。"
 },
 {
  "id": "gift-ideas",
  "group": "生活",
  "title": "Choose a thoughtful gift|挑一份合适的礼物",
  "terms": "礼物 送礼 生日 同事 朋友 gifts birthday",
  "desc": "Start from recent clues about the recipient.|从对方最近提到的小事里找灵感。",
  "steps": [
   "List recent interests, small frustrations and your budget.|记下对方最近喜欢做的事、提过的小麻烦和预算。",
   "Think of a practical item, an experience and something handmade.|分别想一件能用的东西、一次体验和一份手作。",
   "Remove duplicates, bulky items and costly upkeep. Write one reason for each finalist.|排除重复、难收纳或后续费用高的选项，再写一句送礼理由。"
  ],
  "example": "My friend draws and has very little storage. Budget is 100 yuan.|朋友喜欢画画，住处很小，生日礼物预算 100 元。"
 },
 {
  "id": "meeting-actions",
  "group": "工作",
  "title": "Turn notes into action items|把会议变成行动清单",
  "terms": "会议纪要 会议 待办 跟进 负责人 分工 meeting minutes actions",
  "desc": "Leave each person with a clear next step.|会后每个人都知道自己要做什么。",
  "steps": [
   "Separate decisions, actions and open questions.|把记录分成已决定、待办、待确认三组。",
   "Give each action a verb, owner and due date. Mark missing details as open.|每项待办写一个动词、负责人和截止时间，缺的地方标待确认。",
   "Trace items to the notes and remove unsupported commitments.|逐条对照原文，删掉没人答应过的承诺。"
  ],
  "example": "Li will submit the draft Friday. The cover has no owner. We meet Monday.|小李周五交稿，封面还没定谁做，周一再开会。"
 },
 {
  "id": "handoff",
  "group": "工作",
  "title": "Write a shift handoff|交接班不漏项",
  "terms": "交接 换班 移交 进度 handover handoff shift",
  "desc": "Put the next shift’s first action up front.|把下一班最先要处理的事情放在前面。",
  "steps": [
   "List unfinished items with current status.|先列还没处理完的事，逐条写出当前状态。",
   "Add the next action, owner and waiting time. Reference sensitive material by internal location only.|每项补上下一步、负责人和等待时间，敏感资料只引用内部位置。",
   "Ask the next person to repeat the most urgent action.|请接手人复述最紧急的一项，确认交接没有歧义。"
  ],
  "example": "A quote awaits confirmation. Follow up before 3 pm.|有一笔报价等客户确认，下午三点前要跟进。"
 },
 {
  "id": "project-retro",
  "group": "工作",
  "title": "Run a ten-minute retrospective|十分钟项目复盘",
  "terms": "复盘 项目总结 回顾 总结 retro retrospective review",
  "desc": "Turn one specific setback into an experiment.|从一个具体偏差中选出下一次能试的改进。",
  "steps": [
   "Write the plan and observed outcome before interpreting them.|写下原计划和实际发生的事，先不下结论。",
   "Separate supported explanations from hypotheses.|把原因按有证据和待验证分开。",
   "Pick one change, an owner, a review date and a measure.|只选一个改进动作，写下谁来做、何时验证、用什么指标。"
  ],
  "example": "Delivery was two days late and requirements changed three times.|设计交付比计划晚了两天，需求中途改了三次。"
 }
];
if(typeof module!=='undefined')module.exports=Methods;
