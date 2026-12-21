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
 },
 {
  "id": "delivery-followup",
  "group": "工作",
  "category": 0,
  "title": "Follow up on a late shipment|催交货，问清哪天能发",
  "terms": "交期 催单 供应商 催交货 delivery supplier overdue",
  "desc": "Draft a supplier note that separates dispatch from arrival.|把发货和到货分开问，避免拿错日期排计划。",
  "steps": [
   "List the order line, quantity still due and last promised date.|列出订单行号、欠交数量和上次承诺的日期。",
   "Ask for the earliest dispatch, arrival estimate and partial shipment options.|分别询问最早发货日、预计到货日和能否分批交。",
   "Mark unconfirmed dates as pending. Leave the note as a draft.|没确认的日期写待定，保留为草稿。"
  ],
  "example": "We still need 80 units by Friday. Can 30 ship first?|周五要用的 80 件还没发，能否先发 30 件？"
 },
 {
  "id": "sample-check",
  "group": "工作",
  "category": 0,
  "title": "Check a supplier sample|样品验收记录",
  "terms": "样品验收 打样 样品 验货 sample inspection",
  "desc": "Compare the sample with a specific version of the approved drawing.|对照确认过的图纸版本，把样品差异逐条记下来。",
  "steps": [
   "Record the sample ID and drawing revision.|记下样品编号和图纸版本。",
   "Pair each requirement with the observed value, unit and photo ID.|每项要求旁边填实测值、单位和照片编号。",
   "Flag missing tolerances for clarification before judging the item.|没有公差范围的项目先列为待确认。"
  ],
  "example": "Drawing B says 20 mm. I measured 20.3 mm. No tolerance is listed.|B 版图纸标 20 毫米，实测 20.3 毫米，没写公差。"
 },
 {
  "id": "customer-start",
  "group": "工作",
  "category": 2,
  "title": "Guide a new customer|新客户上手指南",
  "terms": "客户入门 指引 上手 onboarding welcome",
  "desc": "Help someone finish their first task in a product.|带新用户走完第一次操作。",
  "steps": [
   "Pick one outcome and list the access it needs.|选一个目标，写明需要什么权限。",
   "Give the shortest path using confirmed button names.|按真实按钮名称写出最短操作路径。",
   "Describe what success looks like and where to get help if blocked.|写出成功后能看到什么，卡住时找谁。"
  ],
  "example": "A viewer wants to open a shared report for the first time.|只有查看权限的客户第一次打开共享报表。"
 },
 {
  "id": "complaint-reply",
  "group": "工作",
  "category": 2,
  "title": "Reply to a complaint|回复客户投诉",
  "terms": "投诉处理 投诉 安抚 客诉 complaint apology",
  "desc": "Acknowledge the impact and offer one verifiable next step.|说清楚给客户添了什么麻烦，以及下一步会做什么。",
  "steps": [
   "Separate what the customer reported from confirmed facts.|分开记录客户反馈和已核实的情况。",
   "Acknowledge the inconvenience in one specific sentence.|用一句话回应对方遇到的具体麻烦。",
   "Draft a next step within your authority. Leave refunds and deadlines unconfirmed unless approved.|只写权限内能做的事，未获批的退款和期限别承诺。"
  ],
  "example": "A gift arrived late and the customer missed a birthday.|礼物送晚了，客户没赶上生日当天送出。"
 },
 {
  "id": "support-escalate",
  "group": "工作",
  "category": 2,
  "title": "Hand off a support ticket|工单升级交接",
  "terms": "升级工单 转交 排查 escalation handover",
  "desc": "Give the next team a reproducible case without personal data.|让接手的人能复现问题，交接时去掉个人信息。",
  "steps": [
   "Record the environment, impact and first occurrence.|记录环境、影响范围和首次出现时间。",
   "List steps, expected behavior, observed behavior and attempted fixes.|依次写出操作、预期、实际结果和试过的办法。",
   "Remove identifiers and specify the decision needed from the next team.|隐去身份信息，注明需要接手方判断的事项。"
  ],
  "example": "Export stops at 80 percent on two browsers after a retry.|换了两个浏览器，重试后导出仍卡在 80%。"
 },
 {
  "id": "faq-card",
  "group": "工作",
  "category": 2,
  "title": "Write an FAQ entry|整理常见问题",
  "terms": "常见问题 知识库 答疑 faq questions",
  "desc": "Turn repeat questions into a short answer with a clear scope.|把反复出现的问题写成一问一答，标明适用范围。",
  "steps": [
   "Group questions only if they share the same answer.|只合并答案一致的问法。",
   "Use the customer’s wording as the title and give the answer first.|标题沿用客户的说法，开头直接回答。",
   "Include the relevant version and a fallback for exceptions.|补上适用版本和遇到例外时的求助方式。"
  ],
  "example": "People ask where to find last month’s receipts on mobile.|大家总问手机端在哪里看上月收据。"
 },
 {
  "id": "support-followup",
  "group": "工作",
  "category": 2,
  "title": "Check whether a fix worked|售后回访提纲",
  "terms": "售后回访 回访 售后 followup feedback",
  "desc": "Draft a follow-up that checks the original problem.|围绕原问题写一条客户容易回复的回访消息。",
  "steps": [
   "Summarize the issue and the specific change made.|概括原问题和这次做的调整。",
   "Ask the customer to repeat the affected action once.|请客户再试一次原来失败的操作。",
   "Offer two reply options and ask for the error text only if it persists.|给出已解决和仍有问题两个选项，失败时再问报错文字。"
  ],
  "example": "The team corrected an export setting yesterday.|团队昨天改了导出设置，想知道客户能否正常下载。"
 },
 {
  "id": "day-trip",
  "group": "旅行",
  "title": "Make a day trip fit|排一条不赶路的周末路线",
  "terms": "周末出游 路线 一日游 旅行 itinerary weekend",
  "desc": "Fit nearby stops around a fixed return time.|先确定返程时间，再安排顺路的停靠点。",
  "steps": [
   "Start from the last ride home and reserve a transfer buffer.|从末班车往前推，给换乘留出余量。",
   "Group nearby stops and subtract travel and meal time.|把附近的景点放一起，扣掉交通和吃饭时间。",
   "Mark one optional stop and list opening times to verify.|选一个可以放弃的点，把待查的开放时间列出来。"
  ],
  "example": "We have six hours for a museum, a park and lunch.|只有六小时，想去博物馆、公园，还要吃午饭。"
 },
 {
  "id": "closet-sort",
  "group": "居家",
  "title": "Reset one closet shelf|从一层衣柜开始整理",
  "terms": "衣柜整理 收纳 断舍离 衣服 closet declutter",
  "desc": "Organize a small area without emptying the entire closet.|只整理一层，先给最常穿的衣服腾出位置。",
  "steps": [
   "Choose one shelf and set aside items worn this month.|选一层，挑出这个月穿过的衣服。",
   "Group those by use and keep frequent choices within reach.|按场合分组，把常穿的放在伸手可及的位置。",
   "Put uncertain items in a dated box for review before giving anything away.|犹豫的先装箱写上复查日期，到时再决定去留。"
  ],
  "example": "My work shirts are buried under winter sweaters.|上班穿的衬衫都压在冬天的毛衣底下。"
 },
 {
  "id": "shopping-list",
  "group": "居家",
  "title": "Make a grocery list|按货架整理购物清单",
  "terms": "购物清单 采购 超市 买菜 grocery shopping",
  "desc": "Combine quantities and subtract what is already at home.|合并重复食材，扣掉家里已有的量。",
  "steps": [
   "Write the amount needed for each meal and convert matching units.|列出每餐用量，把可以换算的单位统一。",
   "Subtract usable stock. Keep packs and grams separate if pack size is unknown.|减去现有存量，不知道每包多重就把包和克分开。",
   "Sort remaining items by aisle and flag optional purchases.|按货架分组，把可买可不买的单独标出来。"
  ],
  "example": "Two dishes need five eggs in total. We have three.|两道菜共要五个鸡蛋，冰箱还有三个。"
 },
 {
  "id": "party-plan",
  "group": "生活",
  "title": "Plan a small gathering|朋友聚会分工表",
  "terms": "朋友聚会 派对 聚餐 聚会 party friends",
  "desc": "Split food, setup and cleanup between friends.|吃的、布置和收尾都安排到人，避免重复准备。",
  "steps": [
   "Confirm headcount, dietary preferences and the venue rules.|确认人数、饮食偏好和场地要求。",
   "Assign one person per shared item and record quantities.|每样公用物品只安排一人带，注明数量。",
   "Reserve cleanup time and mark assignments still awaiting a reply.|预留收尾时间，标出还没确认的分工。"
  ],
  "example": "Six friends are meeting for a picnic and two have offered drinks.|六个人去野餐，已经有两个人说要带饮料了。"
 },
 {
  "id": "music-practice",
  "group": "兴趣",
  "title": "Practice a tricky passage|练顺卡住的两小节",
  "terms": "练琴 乐器 节拍 钢琴 music practice piano",
  "desc": "Turn a short practice session into a repeatable test.|用一次短练习，找出哪几个音最容易弹错。",
  "steps": [
   "Circle the transition where the rhythm breaks.|圈出节奏断掉的衔接处。",
   "Slow down and repeat from one beat before to one beat after.|放慢速度，从前一拍练到后一拍。",
   "After three clean repeats, restore the full phrase and record the tempo.|连续三次弹顺后接回完整乐句，记下速度。"
  ],
  "example": "My left hand hesitates between bars 8 and 9.|第 8 到第 9 小节换手时，左手总慢半拍。"
 },
 {
  "id": "travel-journal",
  "group": "旅行",
  "title": "Capture one travel memory|写一页旅行手账",
  "terms": "旅行手账 游记 旅行 日记 journal travel",
  "desc": "Pair a photo with a detail worth remembering.|挑一张照片，把镜头外的细节留下来。",
  "steps": [
   "Pick one scene and note the time and place.|选一个场景，记下时间和地点。",
   "Add a sound, smell or line of dialogue you remember.|补上当时的声音、气味或一句对话。",
   "End with what surprised you. Leave uncertain details out.|用最意外的一点收尾，记不清的就留白。"
  ],
  "example": "I have one photo of the harbor before sunrise.|只拍了一张天亮前的港口，想记下那一刻。"
 },
 {
  "id": "plant-log",
  "group": "居家",
  "title": "Keep a plant diary|给绿植做观察记录",
  "terms": "绿植记录 植物 养花 阳台 plants garden",
  "desc": "Compare photos and changes across the week.|对照一周的照片，看看叶片和摆放位置有什么变化。",
  "steps": [
   "Label each pot and take a photo from a consistent angle.|给每盆植物编号，固定角度拍照。",
   "Record new leaves, light and watering dates separately.|分别记录新叶数、光照和浇水日期。",
   "Compare with the previous week and separate observations from guesses.|与上周对比，把观察到的变化和猜测分开写。"
  ],
  "example": "Two pots moved to the balcony last weekend.|上周末有两盆绿植搬到了阳台。"
 },
 {
  "id": "movie-night",
  "group": "兴趣",
  "title": "Choose a film together|两个人怎么挑电影",
  "terms": "挑电影 电影 观影 看片 movie film",
  "desc": "Narrow a shared watchlist without spoilers.|从共同片单里挑一部两个人都愿意看的电影。",
  "steps": [
   "Agree on a time limit and any genres to exclude.|先约定时长上限和不想看的类型。",
   "Each person picks two titles and can veto one.|每人提两部，各有一次否决机会。",
   "Choose the shortest remaining film with a known runtime and keep a backup.|从时长已知的候选中挑最短的一部，留一部备选。"
  ],
  "example": "We have 100 minutes and want something light.|今晚只有 100 分钟，想看点轻松的。"
 }
];
if(typeof module!=='undefined')module.exports=Methods;
