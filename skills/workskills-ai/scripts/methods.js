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
 },
 {
  "id": "clause-diff",
  "group": "工作",
  "category": 10,
  "title": "Compare contract drafts|合同对比",
  "terms": "合同对比 合同 改动 修订 版本 contract 法律 法务 法学 条款 legal law",
  "desc": "Ten days became ten business days. Add page references and flag changes for professional review.|旧版写十天，新版写十个工作日。标出原文页码，留给专业人员判断影响。",
  "steps": [
   "Match clauses by heading.|按条款标题对齐两版。",
   "Quote the timing, unit and trigger in each.|并列摘出时间、单位和触发条件。",
   "Add page references and flag changes for professional review.|标出原文页码，留给专业人员判断影响。"
  ],
  "example": "Ten days became ten business days.|旧版写十天，新版写十个工作日。"
 },
 {
  "id": "case-timeline",
  "group": "工作",
  "category": 10,
  "title": "Build a case timeline|案件时间线",
  "terms": "案件时间线 案件 时间线 证据 chronology 法律 法务 法学 条款 legal law",
  "desc": "An email says Monday and a receipt says Wednesday. Keep conflicting dates side by side with source IDs.|邮件说周一交付，签收单写周三。日期有冲突就并列，附材料编号。",
  "steps": [
   "Number the sources.|为每份材料编号。",
   "Separate event dates from document dates.|分开记录事件时间和文件生成时间。",
   "Keep conflicting dates side by side with source IDs.|日期有冲突就并列，附材料编号。"
  ],
  "example": "An email says Monday and a receipt says Wednesday.|邮件说周一交付，签收单写周三。"
 },
 {
  "id": "exhibit-list",
  "group": "工作",
  "category": 10,
  "title": "Index exhibits|证据目录",
  "terms": "证据目录 证据清单 材料 exhibits 法律 法务 法学 条款 legal law",
  "desc": "Three emails include two identical attachments. Cross-reference duplicates and retain originals.|三份邮件里有两份重复附件。重复件互相标注，保留原件。",
  "steps": [
   "Assign IDs to messages and attachments.|给文件和附件分别编号。",
   "Record source, date and page count.|登记来源、日期和页数。",
   "Cross-reference duplicates and retain originals.|重复件互相标注，保留原件。"
  ],
  "example": "Three emails include two identical attachments.|三份邮件里有两份重复附件。"
 },
 {
  "id": "term-gloss",
  "group": "工作",
  "category": 10,
  "title": "Map defined terms|合同术语",
  "terms": "合同术语 定义 名词 definitions 法律 法务 法学 条款 legal law",
  "desc": "An annex calls the supplier a service provider. List possible aliases that lack an explicit definition.|附件把供应商称作服务方。把疑似同义但未明确定义的词列为疑问。",
  "steps": [
   "Quote definitions and clause numbers.|摘录定义和条号。",
   "Collect terms from the body and annex.|找出正文与附件的用词。",
   "List possible aliases that lack an explicit definition.|把疑似同义但未明确定义的词列为疑问。"
  ],
  "example": "An annex calls the supplier a service provider.|附件把供应商称作服务方。"
 },
 {
  "id": "clause-dates",
  "group": "工作",
  "category": 10,
  "title": "Extract time clauses|期限摘录",
  "terms": "期限摘录 期限 到期 dates 法律 法务 法学 条款 legal law",
  "desc": "Two clauses say seven days after notice. Leave unclear start dates unresolved.|两处都写了收到通知后七天。起点不明时留空，避免推算日期。",
  "steps": [
   "Copy triggers and durations.|抄出触发事件和原始时长。",
   "Record parties and notice channels per clause.|逐条登记责任方与通知方式。",
   "Leave unclear start dates unresolved.|起点不明时留空，避免推算日期。"
  ],
  "example": "Two clauses say seven days after notice.|两处都写了收到通知后七天。"
 },
 {
  "id": "case-brief",
  "group": "工作",
  "category": 10,
  "title": "Summarize a case record|案例摘要",
  "terms": "案例摘要 判决 案例 判例 judgment 法律 法务 法学 条款 legal law",
  "desc": "A mock decision addresses three requests. Link paragraphs and mark missing answers unknown.|一份模拟判决里有三项诉求。逐项链接对应段落，没写明的标未知。",
  "steps": [
   "Number each request.|给诉求逐项编号。",
   "Separate party statements from the decision.|把各方说法和裁判原文分栏。",
   "Link paragraphs and mark missing answers unknown.|逐项链接对应段落，没写明的标未知。"
  ],
  "example": "A mock decision addresses three requests.|一份模拟判决里有三项诉求。"
 },
 {
  "id": "source-cite",
  "group": "工作",
  "category": 10,
  "title": "Trace a legal citation|法条出处",
  "terms": "法条出处 法条 引用 citation 法律 法务 法学 条款 legal law",
  "desc": "Two papers cite different editions of one provision. Link the source and flag unverified editions.|两篇文章引用了不同年份的同一条文。附上原文链接，标出尚未核实的版本。",
  "steps": [
   "Record document titles and edition dates.|记录文件全名和版本日期。",
   "Find the section in the supplied text.|在提供的原文中定位条号。",
   "Link the source and flag unverified editions.|附上原文链接，标出尚未核实的版本。"
  ],
  "example": "Two papers cite different editions of one provision.|两篇文章引用了不同年份的同一条文。"
 },
 {
  "id": "contract-annex",
  "group": "工作",
  "category": 10,
  "title": "Check contract annexes|附件核对",
  "terms": "附件核对 附件 缺页 清点 annex 法律 法务 法学 条款 legal law",
  "desc": "A draft refers to annexes one, two and four. List missing, extra and duplicate names.|正文提到了附件一、二和四。分别列出缺失、多余和重名件。",
  "steps": [
   "Extract annex references.|提取正文所有附件引用。",
   "Match IDs and versions against files received.|按编号匹配实收文件和版本。",
   "List missing, extra and duplicate names.|分别列出缺失、多余和重名件。"
  ],
  "example": "A draft refers to annexes one, two and four.|正文提到了附件一、二和四。"
 },
 {
  "id": "consult-notes",
  "group": "工作",
  "category": 10,
  "title": "Prepare questions for counsel|咨询准备",
  "terms": "咨询准备 律师 咨询 问题 counsel 法律 法务 法学 条款 legal law",
  "desc": "I have ten minutes to explain a delivery dispute. Prioritize questions for counsel.|想用十分钟说明一次交付争议。按重要性列出需要律师解答的问题。",
  "steps": [
   "Summarize facts and goals in three sentences.|用三句话写已知事实和目标。",
   "Attach supporting document IDs.|把关键材料编号放在事实旁。",
   "Prioritize questions for counsel.|按重要性列出需要律师解答的问题。"
  ],
  "example": "I have ten minutes to explain a delivery dispute.|想用十分钟说明一次交付争议。"
 },
 {
  "id": "party-table",
  "group": "工作",
  "category": 10,
  "title": "Map named parties|主体清单",
  "terms": "主体清单 主体 甲方 乙方 parties 法律 法务 法学 条款 legal law",
  "desc": "The cover and signature page spell a name differently. Flag discrepancies for confirmation.|封面与签字页的公司名称差两个字。把不一致处交给经办人确认。",
  "steps": [
   "Copy names and roles exactly.|逐处抄录全称和角色。",
   "Compare aliases and signatures by page.|按位置对照简称与落款。",
   "Flag discrepancies for confirmation.|把不一致处交给经办人确认。"
  ],
  "example": "The cover and signature page spell a name differently.|封面与签字页的公司名称差两个字。"
 },
 {
  "id": "redaction-list",
  "group": "工作",
  "category": 10,
  "title": "Check a redacted copy|脱敏检查",
  "terms": "脱敏检查 隐私 脱敏 遮挡 redact 法律 法务 法学 条款 legal law",
  "desc": "A class exercise contains mock addresses. Search the export for original strings and pause sharing on any match.|发给同学的练习稿含有虚构住址。在导出件里搜索原字符串，能找到就暂停分享。",
  "steps": [
   "Mark identifiers in a local copy.|只在本地副本标记识别信息。",
   "Check text, comments and file properties.|逐项检查正文、批注和文件属性。",
   "Search the export for original strings and pause sharing on any match.|在导出件里搜索原字符串，能找到就暂停分享。"
  ],
  "example": "A class exercise contains mock addresses.|发给同学的练习稿含有虚构住址。"
 },
 {
  "id": "hearing-log",
  "group": "工作",
  "category": 10,
  "title": "Organize hearing notes|庭审笔记",
  "terms": "庭审笔记 模拟法庭 庭审 moot 法律 法务 法学 条款 legal law",
  "desc": "A moot hearing has conflicting delivery accounts. Close with unanswered questions.|模拟法庭上双方对送达时间各执一词。把没得到回答的问题留在末尾。",
  "steps": [
   "Split notes by speaker and time.|按发言人和时间切分笔记。",
   "Separate questions, answers and references.|分开摘录问题、回答和引用材料。",
   "Close with unanswered questions.|把没得到回答的问题留在末尾。"
  ],
  "example": "A moot hearing has conflicting delivery accounts.|模拟法庭上双方对送达时间各执一词。"
 },
 {
  "id": "growth-rate",
  "group": "工作",
  "category": 11,
  "title": "Compare growth rates|同比环比",
  "terms": "同比环比 同比 环比 增长率 growth 经济 经济学 经济分析 economics economy",
  "desc": "March is 120, February 100 and last March 80. Check 20% monthly and 50% yearly growth and flag zero bases.|今年三月120、二月100，去年三月80。分别核对环比20%和同比50%，基期为零时标记不可算。",
  "steps": [
   "Sort observations by period.|按期间排好数据。",
   "Divide the change by the base.|用本期减基期，再除以基期。",
   "Check 20% monthly and 50% yearly growth and flag zero bases.|分别核对环比20%和同比50%，基期为零时标记不可算。"
  ],
  "example": "March is 120, February 100 and last March 80.|今年三月120、二月100，去年三月80。"
 },
 {
  "id": "price-basket",
  "group": "工作",
  "category": 11,
  "title": "Build a price index|价格指数",
  "terms": "价格指数 物价 指数 basket prices 经济 经济学 经济分析 economics economy",
  "desc": "Two rice units and one noodle unit change from 3 and 4 to 4 and 5. Set the old cost to 100 and verify an index of 130.|两份米和一份面，单价从3和4变为4和5。以旧价为100，核对新指数为130。",
  "steps": [
   "Hold quantities fixed.|固定篮子数量。",
   "Compute both basket totals.|分别计算两期总价。",
   "Set the old cost to 100 and verify an index of 130.|以旧价为100，核对新指数为130。"
  ],
  "example": "Two rice units and one noodle unit change from 3 and 4 to 4 and 5.|两份米和一份面，单价从3和4变为4和5。"
 },
 {
  "id": "weighted-mean",
  "group": "工作",
  "category": 11,
  "title": "Calculate a weighted mean|加权平均",
  "terms": "加权平均 权重 平均数 weighted 经济 经济学 经济分析 economics economy",
  "desc": "Two people average 80 and eight average 60. Verify 64 and label the weights.|甲组2人均值80，乙组8人均值60。核对结果64并注明权重。",
  "steps": [
   "Multiply each mean by its group size.|把组均值乘人数。",
   "Divide the combined sum by headcount.|加总后除以总人数。",
   "Verify 64 and label the weights.|核对结果64并注明权重。"
  ],
  "example": "Two people average 80 and eight average 60.|甲组2人均值80，乙组8人均值60。"
 },
 {
  "id": "market-share",
  "group": "工作",
  "category": 11,
  "title": "Measure market share|市场份额",
  "terms": "市场份额 占比 份额 share 经济 经济学 经济分析 economics economy",
  "desc": "Three sellers move 20, 30 and 50 units. Check the percentage sum and note any missing sellers.|三个商家的销量是20、30和50。核对百分比合计，标明未覆盖的商家。",
  "steps": [
   "Align market and period.|确认同一市场和期间。",
   "Divide each volume by total volume.|用各自销量除以总销量。",
   "Check the percentage sum and note any missing sellers.|核对百分比合计，标明未覆盖的商家。"
  ],
  "example": "Three sellers move 20, 30 and 50 units.|三个商家的销量是20、30和50。"
 },
 {
  "id": "unit-price",
  "group": "工作",
  "category": 11,
  "title": "Compare unit prices|单位价格",
  "terms": "单位价格 单价 规格 unit 经济 经济学 经济分析 economics economy",
  "desc": "500 grams cost 12 and 750 cost 17. Keep source prices and round only at the end.|500克卖12元，750克卖17元。保留原价并只在最后一步舍入。",
  "steps": [
   "Use one weight unit.|统一重量单位。",
   "Calculate cost per 100 grams.|换算每百克价格。",
   "Keep source prices and round only at the end.|保留原价并只在最后一步舍入。"
  ],
  "example": "500 grams cost 12 and 750 cost 17.|500克卖12元，750克卖17元。"
 },
 {
  "id": "real-output",
  "group": "工作",
  "category": 11,
  "title": "Compare constant price output|不变价产出",
  "terms": "不变价产出 实际产出 名义产出 产值 output 经济 经济学 经济分析 economics economy",
  "desc": "Price rises from 2 to 3 and volume from 10 to 12. Compare 36 at current prices with 24 at base prices.|价格从2涨到3，销量从10增到12。对照现价36和不变价24。",
  "steps": [
   "Calculate both current price totals.|分别计算两期现价产值。",
   "Reprice the second period at the base price.|用首期价格重算第二期。",
   "Compare 36 at current prices with 24 at base prices.|对照现价36和不变价24。"
  ],
  "example": "Price rises from 2 to 3 and volume from 10 to 12.|价格从2涨到3，销量从10增到12。"
 },
 {
  "id": "econ-sample",
  "group": "工作",
  "category": 11,
  "title": "Check sampling gaps|抽样偏差",
  "terms": "抽样偏差 抽样 偏差 调查 sampling 经济 经济学 经济分析 economics economy",
  "desc": "A commuter survey ran only at subway stops. Limit the claim and suggest another sampling point.|通勤问卷只在地铁站发放。限定结果适用范围，再提一个补样地点。",
  "steps": [
   "Define the target population.|写清目标人群。",
   "List travelers unlikely to be reached.|列出难以接触到的出行者。",
   "Limit the claim and suggest another sampling point.|限定结果适用范围，再提一个补样地点。"
  ],
  "example": "A commuter survey ran only at subway stops.|通勤问卷只在地铁站发放。"
 },
 {
  "id": "median-gap",
  "group": "工作",
  "category": 11,
  "title": "Compare mean and median|中位数",
  "terms": "中位数 均值 median 经济 经济学 经济分析 economics economy",
  "desc": "Values are 2, 3, 4, 5 and 86. Compare 4 with 20 and describe the outlier’s effect.|样本是2、3、4、5、86。对照4与20，说明极端值如何影响均值。",
  "steps": [
   "Sort and locate the middle value.|排序并标出中间值。",
   "Compute the mean.|算出平均数。",
   "Compare 4 with 20 and describe the outlier’s effect.|对照4与20，说明极端值如何影响均值。"
  ],
  "example": "Values are 2, 3, 4, 5 and 86.|样本是2、3、4、5、86。"
 },
 {
  "id": "base-effect",
  "group": "工作",
  "category": 11,
  "title": "Show the base effect|基数效应",
  "terms": "基数效应 基数 增幅 baseline 经济 经济学 经济分析 economics economy",
  "desc": "Both towns gain 10 from bases of 20 and 100. Show 50% and 10% alongside original counts.|两地都新增10人，原来分别有20和100人。同时展示50%和10%及原始人数。",
  "steps": [
   "Align the absolute changes.|把绝对增量并列。",
   "Divide by each starting count.|各自除以原人数。",
   "Show 50% and 10% alongside original counts.|同时展示50%和10%及原始人数。"
  ],
  "example": "Both towns gain 10 from bases of 20 and 100.|两地都新增10人，原来分别有20和100人。"
 },
 {
  "id": "break-even-units",
  "group": "工作",
  "category": 11,
  "title": "Model break-even volume|盈亏平衡",
  "terms": "盈亏平衡 固定成本 变动成本 成本 模拟 breakeven 经济 经济学 经济分析 economics economy",
  "desc": "A mock stall costs 60 plus 5 per item sold at 8. Verify equal costs and revenue at 20 units.|模拟摊位固定费60，每件卖8、成本5。代回20件核对收支相等。",
  "steps": [
   "Subtract variable cost from unit price.|算每件售价减变动成本。",
   "Divide fixed cost by a positive margin.|差额为正时用固定成本除以差额。",
   "Verify equal costs and revenue at 20 units.|代回20件核对收支相等。"
  ],
  "example": "A mock stall costs 60 plus 5 per item sold at 8.|模拟摊位固定费60，每件卖8、成本5。"
 },
 {
  "id": "econ-series",
  "group": "工作",
  "category": 11,
  "title": "Audit a time series|缺失数据",
  "terms": "缺失数据 时间序列 缺失值 series 经济 经济学 经济分析 economics economy",
  "desc": "April is absent from January through June. Distinguish zero from missing before plotting.|一月至六月的数据缺了四月。把零值与缺报分开后再画图。",
  "steps": [
   "Generate the full month list.|生成完整月份表。",
   "Flag gaps and duplicate months.|标出缺月和重复月。",
   "Distinguish zero from missing before plotting.|把零值与缺报分开后再画图。"
  ],
  "example": "April is absent from January through June.|一月至六月的数据缺了四月。"
 },
 {
  "id": "index-reset",
  "group": "工作",
  "category": 11,
  "title": "Rebase an index|指数换基",
  "terms": "指数换基 换基 基期 指数 rebase 经济 经济学 经济分析 economics economy",
  "desc": "Rebase 100, 125 and 150 to period two. Check the sequence 80, 100 and 120.|原指数为100、125、150，改用第二期为基期。核对新序列80、100、120。",
  "steps": [
   "Choose a nonzero reference value.|选出非零的新基期值。",
   "Divide all values by it and multiply by 100.|全列除以该值再乘100。",
   "Check the sequence 80, 100 and 120.|核对新序列80、100、120。"
  ],
  "example": "Rebase 100, 125 and 150 to period two.|原指数为100、125、150，改用第二期为基期。"
 },
 {
  "id": "owner-map",
  "group": "工作",
  "category": 12,
  "title": "Assign project roles|责任分工",
  "terms": "责任分工 分工 责任人 raci 项目管理 团队 management team",
  "desc": "Three organizers and no venue owner. Flag unowned work or competing decisions.|三人做展览，没人确认场地。标记无人负责或重复拍板的事项。",
  "steps": [
   "List deliverables.|列出每项交付物。",
   "Name a decider and doer for each.|各指定一个确认人和执行人。",
   "Flag unowned work or competing decisions.|标记无人负责或重复拍板的事项。"
  ],
  "example": "Three organizers and no venue owner.|三人做展览，没人确认场地。"
 },
 {
  "id": "one-on-one",
  "group": "工作",
  "category": 12,
  "title": "Prepare a one-on-one|一对一谈话",
  "terms": "一对一谈话 面谈 反馈 1on1 项目管理 团队 management team",
  "desc": "A colleague was quiet in two meetings. Agree on one support action and follow-up.|同事最近两次周会都没发言。共同约定一项支持和回访时间。",
  "steps": [
   "Describe the observed change.|记下可观察的变化。",
   "Ask one open question and allow time.|准备一个开放问题，给对方时间回答。",
   "Agree on one support action and follow-up.|共同约定一项支持和回访时间。"
  ],
  "example": "A colleague was quiet in two meetings.|同事最近两次周会都没发言。"
 },
 {
  "id": "capacity-board",
  "group": "工作",
  "category": 12,
  "title": "Balance workload|工作量平衡",
  "terms": "工作量平衡 排期 负荷 capacity 项目管理 团队 management team",
  "desc": "One teammate has nine hours of work and six available. Reassign or defer overflow and note the impact.|甲有6小时却排了9小时任务。把超出的任务移交或延后，注明影响。",
  "steps": [
   "Deduct fixed meetings.|先扣固定会议时间。",
   "Sum each person’s gap.|逐人汇总工时差。",
   "Reassign or defer overflow and note the impact.|把超出的任务移交或延后，注明影响。"
  ],
  "example": "One teammate has nine hours of work and six available.|甲有6小时却排了9小时任务。"
 },
 {
  "id": "meeting-vote",
  "group": "工作",
  "category": 12,
  "title": "Structure a team vote|会议表决",
  "terms": "会议表决 投票 表决 vote 项目管理 团队 management team",
  "desc": "Five people must select one of three topics. Reconcile totals and record objections.|五人要从三个主题里选一个。核对票数，公布决议和保留意见。",
  "steps": [
   "Agree on tie rules first.|先约定平票办法。",
   "Collect anonymous choices and separate abstentions.|匿名收集选择并单列弃权。",
   "Reconcile totals and record objections.|核对票数，公布决议和保留意见。"
  ],
  "example": "Five people must select one of three topics.|五人要从三个主题里选一个。"
 },
 {
  "id": "goal-tree",
  "group": "工作",
  "category": 12,
  "title": "Break down goals|目标分解",
  "terms": "目标分解 目标 okr 里程碑 项目管理 团队 management team",
  "desc": "Publish twelve help articles in four weeks. Assign owners and evidence to milestones.|四周要完成十二篇帮助文档。给每个节点配负责人和验收证据。",
  "steps": [
   "Define done.|先定义完成标准。",
   "Plan writing, review and release backwards.|倒排写作、审核和发布节点。",
   "Assign owners and evidence to milestones.|给每个节点配负责人和验收证据。"
  ],
  "example": "Publish twelve help articles in four weeks.|四周要完成十二篇帮助文档。"
 },
 {
  "id": "risk-board",
  "group": "工作",
  "category": 12,
  "title": "Build a risk register|项目风险",
  "terms": "项目风险 风险 延期 risk 项目管理 团队 management team",
  "desc": "The printer may deliver two days late. Assign an owner and fallback.|印刷厂可能晚交两天。给每项风险配应对人和备用方案。",
  "steps": [
   "Separate cause and impact.|分别写诱因和影响。",
   "Define observable warning signs.|设定可观察的预警信号。",
   "Assign an owner and fallback.|给每项风险配应对人和备用方案。"
  ],
  "example": "The printer may deliver two days late.|印刷厂可能晚交两天。"
 },
 {
  "id": "decision-memo",
  "group": "工作",
  "category": 12,
  "title": "Write a decision memo|决策备忘",
  "terms": "决策备忘 方案 决策 decision 项目管理 团队 management team",
  "desc": "Choose between two meeting venues. Record tradeoffs and revisit triggers.|需要在两个会议场地中选一个。记录放弃另一项的原因和重评条件。",
  "steps": [
   "List hard constraints.|写出不能妥协的条件。",
   "Compare options on identical criteria.|用相同指标对照方案。",
   "Record tradeoffs and revisit triggers.|记录放弃另一项的原因和重评条件。"
  ],
  "example": "Choose between two meeting venues.|需要在两个会议场地中选一个。"
 },
 {
  "id": "onboard-week",
  "group": "工作",
  "category": 12,
  "title": "Plan a first week|新人首周",
  "terms": "新人首周 入职 新人 onboarding 项目管理 团队 management team",
  "desc": "A new hire starts Wednesday and the mentor is off Friday. Name a backup contact and review time.|新同事周三入职，导师周五休假。确定代班联系人和验收时间。",
  "steps": [
   "Choose a first independent task.|列出首个可独立完成的任务。",
   "Arrange access and a demo beforehand.|把权限和演示安排在任务前。",
   "Name a backup contact and review time.|确定代班联系人和验收时间。"
  ],
  "example": "A new hire starts Wednesday and the mentor is off Friday.|新同事周三入职，导师周五休假。"
 },
 {
  "id": "scope-request",
  "group": "工作",
  "category": 12,
  "title": "Assess a scope change|变更申请",
  "terms": "变更申请 需求变更 范围 scope 项目管理 团队 management team",
  "desc": "An export request arrived two days before launch. Compare delay, substitution and deferral.|上线前两天要求增加导出功能。并排写出延期、换项和下期处理的代价。",
  "steps": [
   "Compare against approved scope.|对照已确认的范围。",
   "Estimate effort and dependencies.|列出新增工时和依赖。",
   "Compare delay, substitution and deferral.|并排写出延期、换项和下期处理的代价。"
  ],
  "example": "An export request arrived two days before launch.|上线前两天要求增加导出功能。"
 },
 {
  "id": "delegation-note",
  "group": "工作",
  "category": 12,
  "title": "Write a delegation brief|任务委派",
  "terms": "任务委派 授权 委派 delegation 项目管理 团队 management team",
  "desc": "A teammate will host an online talk. Agree on a checkpoint and sample.|同事代办一场线上分享。约好中间检查点和交付样例。",
  "steps": [
   "Define outcome and deadline.|明确结果和交付时间。",
   "Separate independent decisions from approvals.|区分可自行决定和需请示的事项。",
   "Agree on a checkpoint and sample.|约好中间检查点和交付样例。"
  ],
  "example": "A teammate will host an online talk.|同事代办一场线上分享。"
 },
 {
  "id": "shift-grid",
  "group": "工作",
  "category": 12,
  "title": "Check shift conflicts|排班冲突",
  "terms": "排班冲突 排班 值班 roster 项目管理 团队 management team",
  "desc": "Two people are away Friday night. Propose swaps pending confirmation.|周五晚班有两人请假。提出换班方案，保留待确认状态。",
  "steps": [
   "List slots and required coverage.|列出时段和最低人数。",
   "Overlay availability and find gaps.|叠加可用时段并标出缺口。",
   "Propose swaps pending confirmation.|提出换班方案，保留待确认状态。"
  ],
  "example": "Two people are away Friday night.|周五晚班有两人请假。"
 },
 {
  "id": "blocker-map",
  "group": "工作",
  "category": 12,
  "title": "Map project dependencies|依赖关系",
  "terms": "依赖关系 依赖 卡点 blockers 项目管理 团队 management team",
  "desc": "Printing needs final artwork which needs a quote. Select a next action and owner.|印刷等定稿，定稿等报价。选一个能立即推进的节点并指定负责人。",
  "steps": [
   "Draw prerequisite arrows.|用箭头连接先后任务。",
   "Mark cycles and unblocked tasks.|标出循环依赖和无前置任务。",
   "Select a next action and owner.|选一个能立即推进的节点并指定负责人。"
  ],
  "example": "Printing needs final artwork which needs a quote.|印刷等定稿，定稿等报价。"
 },
 {
  "id": "character-arc",
  "group": "工作",
  "category": 13,
  "title": "Map a character arc|人物弧光",
  "terms": "人物弧光 角色 小说 character 文学 写作 文学创作 writing literature",
  "desc": "A shy student volunteers to speak. Echo the opening through a final action.|一位怕上台的学生最后主动演讲。用结尾的行动回应开头。",
  "steps": [
   "Name the initial fear.|写出开头最怕的事。",
   "Create a choice under pressure.|设计迫使人物选择的场面。",
   "Echo the opening through a final action.|用结尾的行动回应开头。"
  ],
  "example": "A shy student volunteers to speak.|一位怕上台的学生最后主动演讲。"
 },
 {
  "id": "dialogue-voice",
  "group": "工作",
  "category": 13,
  "title": "Distinguish dialogue voices|对白练习",
  "terms": "对白练习 对白 台词 dialogue 文学 写作 文学创作 writing literature",
  "desc": "Two old friends both avoid apologizing. Remove names and identify each voice.|两位老朋友都不想先道歉。去掉人名试读，检查能否分清说话人。",
  "steps": [
   "Give each speaker a hidden aim.|给两人各定一个隐秘目的。",
   "Write six lines with different rhythms.|用不同句长写六句对话。",
   "Remove names and identify each voice.|去掉人名试读，检查能否分清说话人。"
  ],
  "example": "Two old friends both avoid apologizing.|两位老朋友都不想先道歉。"
 },
 {
  "id": "poem-image",
  "group": "工作",
  "category": 13,
  "title": "Trace poetic imagery|诗歌意象",
  "terms": "诗歌意象 诗歌 诗词 意象 poem 文学 写作 文学创作 writing literature",
  "desc": "Rain appears three times in a short poem. Support one reading with lines and allow another.|一首小诗三次写到窗外的雨。用原句支持一种解读并保留另一种可能。",
  "steps": [
   "Pair each image with its verb.|按顺序抄下意象和动词。",
   "Compare the tone across repetitions.|比较每次出现时的语气。",
   "Support one reading with lines and allow another.|用原句支持一种解读并保留另一种可能。"
  ],
  "example": "Rain appears three times in a short poem.|一首小诗三次写到窗外的雨。"
 },
 {
  "id": "story-hook",
  "group": "工作",
  "category": 13,
  "title": "Try story openings|小说开头",
  "terms": "小说开头 小说 开头 悬念 hook 文学 写作 文学创作 writing literature",
  "desc": "A letter arrives at an old address. Identify the question each raises.|一封信寄到了十年前的地址。圈出读者想追问的具体问题。",
  "steps": [
   "Try action, dialogue and an odd detail.|分别从动作、对白和异常细节起笔。",
   "Limit each opening to two sentences.|每版限制两句。",
   "Identify the question each raises.|圈出读者想追问的具体问题。"
  ],
  "example": "A letter arrives at an old address.|一封信寄到了十年前的地址。"
 },
 {
  "id": "pov-shift",
  "group": "工作",
  "category": 13,
  "title": "Shift point of view|叙事视角",
  "terms": "叙事视角 第一人称 叙事 pov 文学 写作 文学创作 writing literature",
  "desc": "Tell a lost umbrella story from both sides. Remove unavailable knowledge.|从失主和拾到者的角度写同一把伞。删除人物当时无从得知的信息。",
  "steps": [
   "List what each knows.|列出两人各自知道的事。",
   "Write two first-person paragraphs.|用第一人称各写一段。",
   "Remove unavailable knowledge.|删除人物当时无从得知的信息。"
  ],
  "example": "Tell a lost umbrella story from both sides.|从失主和拾到者的角度写同一把伞。"
 },
 {
  "id": "scene-pace",
  "group": "工作",
  "category": 13,
  "title": "Adjust scene pacing|场景节奏",
  "terms": "场景节奏 节奏 场景 pacing 文学 写作 文学创作 writing literature",
  "desc": "A chase stalls during a flashback. Read aloud and check action order.|追车段落被大段回忆打断。朗读并检查动作顺序。",
  "steps": [
   "Mark actions and memories.|标出动作和回忆段。",
   "Move exposition into pauses.|把解释移到短暂停顿处。",
   "Read aloud and check action order.|朗读并检查动作顺序。"
  ],
  "example": "A chase stalls during a flashback.|追车段落被大段回忆打断。"
 },
 {
  "id": "essay-thread",
  "group": "工作",
  "category": 13,
  "title": "Find an essay thread|散文线索",
  "terms": "散文线索 散文 作文 essay 文学 写作 文学创作 writing literature",
  "desc": "Three childhood memories share a table. Return to the object with a new meaning.|三段童年回忆都提到旧饭桌。让结尾的物件多一层含义。",
  "steps": [
   "Circle a recurring object.|圈出反复出现的物件。",
   "Order scenes by emotional change.|按情感变化重排片段。",
   "Return to the object with a new meaning.|让结尾的物件多一层含义。"
  ],
  "example": "Three childhood memories share a table.|三段童年回忆都提到旧饭桌。"
 },
 {
  "id": "book-review",
  "group": "工作",
  "category": 13,
  "title": "Outline a book review|书评提纲",
  "terms": "书评提纲 读后感 书评 review 文学 写作 文学创作 writing literature",
  "desc": "Recommend a novel with a surprise ending. Identify readers without revealing the twist.|想推荐一本结局意外的小说。说明适合谁读并避开反转。",
  "steps": [
   "State a spoiler-free judgment.|先写一句无剧透判断。",
   "Add two page references.|配两个具体段落的页码。",
   "Identify readers without revealing the twist.|说明适合谁读并避开反转。"
  ],
  "example": "Recommend a novel with a surprise ending.|想推荐一本结局意外的小说。"
 },
 {
  "id": "metaphor-lab",
  "group": "工作",
  "category": 13,
  "title": "Practice metaphor|比喻练习",
  "terms": "比喻练习 比喻 修辞 metaphor 文学 写作 文学创作 writing literature",
  "desc": "Describe the feeling of waiting. Remove explanations and test clarity.|想写清楚等待的感觉。删去解释词再看画面是否成立。",
  "steps": [
   "List three physical actions.|列出三种具体动作。",
   "Find an image with matching rhythm.|找一个有相同节奏的物象。",
   "Remove explanations and test clarity.|删去解释词再看画面是否成立。"
  ],
  "example": "Describe the feeling of waiting.|想写清楚等待的感觉。"
 },
 {
  "id": "plot-seeds",
  "group": "工作",
  "category": 13,
  "title": "Track story clues|伏笔回收",
  "terms": "伏笔回收 伏笔 剧情 plot 文学 写作 文学创作 writing literature",
  "desc": "A key from chapter two matters in the finale. Check the reveal for missing causal links.|第二章出现的钥匙在结尾突然派上用场。对照揭晓处，补缺失的因果桥梁。",
  "steps": [
   "Log clues by chapter.|按章节登记线索。",
   "Record what readers can infer.|写明读者当时能推断什么。",
   "Check the reveal for missing causal links.|对照揭晓处，补缺失的因果桥梁。"
  ],
  "example": "A key from chapter two matters in the finale.|第二章出现的钥匙在结尾突然派上用场。"
 },
 {
  "id": "verse-rhythm",
  "group": "工作",
  "category": 13,
  "title": "Mark reading pauses|朗读断句",
  "terms": "朗读断句 朗诵 朗读 断句 rhythm 文学 写作 文学创作 writing literature",
  "desc": "A monologue runs out of breath. Record a take and fix disruptive breaks.|一段独白读到结尾总要抢气。录一遍，调整打断语义的停顿。",
  "steps": [
   "Group words by meaning.|按意义划分短语。",
   "Mark short and long pauses.|标出短停和长停。",
   "Record a take and fix disruptive breaks.|录一遍，调整打断语义的停顿。"
  ],
  "example": "A monologue runs out of breath.|一段独白读到结尾总要抢气。"
 },
 {
  "id": "close-contrast",
  "group": "工作",
  "category": 13,
  "title": "Compare two passages|文本对读",
  "terms": "文本对读 赏析 对读 比较 comparison 文学 写作 文学创作 writing literature",
  "desc": "Two passages describe a station at night. Use two details to explain the mood difference.|两段文字都写夜晚的车站。用两处原文说明氛围差异。",
  "steps": [
   "Align common objects.|对齐相同景物。",
   "Extract verbs and sounds.|摘出各自的动词和声音描写。",
   "Use two details to explain the mood difference.|用两处原文说明氛围差异。"
  ],
  "example": "Two passages describe a station at night.|两段文字都写夜晚的车站。"
 },
 {
  "id": "shadow-lines",
  "group": "工作",
  "category": 14,
  "title": "Shadow short phrases|跟读模仿",
  "terms": "跟读模仿 英语 听力 跟读 shadowing 外语 学语言 language english",
  "desc": "A fifteen-second interview clip. Compare stress and repeat the hardest line.|一段十五秒的英语访谈。对照重音和停顿，只重练偏差最大的一句。",
  "steps": [
   "Split at pauses.|按停顿切成短句。",
   "Record an immediate echo of each line.|每句听完立刻跟读录音。",
   "Compare stress and repeat the hardest line.|对照重音和停顿，只重练偏差最大的一句。"
  ],
  "example": "A fifteen-second interview clip.|一段十五秒的英语访谈。"
 },
 {
  "id": "vocab-context",
  "group": "工作",
  "category": 14,
  "title": "Remember words in context|单词记忆",
  "terms": "单词记忆 单词 词汇 背词 vocabulary 外语 英语 学语言 language english",
  "desc": "I confuse borrow and lend. Switch subjects and retest.|总把 borrow 和 lend 搞反。交换主语后再测一次。",
  "steps": [
   "Write a lending scene for each.|各写一个有借出方和借入方的情境。",
   "Hide the verb and fill the gap.|遮住动词做填空。",
   "Switch subjects and retest.|交换主语后再测一次。"
  ],
  "example": "I confuse borrow and lend.|总把 borrow 和 lend 搞反。"
 },
 {
  "id": "listen-gap",
  "group": "工作",
  "category": 14,
  "title": "Dictate and compare|精听听写",
  "terms": "精听听写 听写 精听 听力 dictation 外语 英语 学语言 language english",
  "desc": "I miss short words in speech. Loop two seconds around errors and retry.|一句话总漏听几个小词。只循环错误前后两秒再听写。",
  "steps": [
   "Transcribe without captions.|盲听写下听到的词。",
   "Mark omissions and substitutions.|对照字幕标出遗漏和误听。",
   "Loop two seconds around errors and retry.|只循环错误前后两秒再听写。"
  ],
  "example": "I miss short words in speech.|一句话总漏听几个小词。"
 },
 {
  "id": "role-dialog",
  "group": "工作",
  "category": 14,
  "title": "Role-play a conversation|情景口语",
  "terms": "情景口语 口语 对话 点餐 speaking 外语 英语 学语言 language english",
  "desc": "Ask for oat milk at a café. Change one condition and retry.|在咖啡店想换成燕麦奶。换一个条件重新说完整句。",
  "steps": [
   "State the request unscripted.|先说需求不看脚本。",
   "Add a follow-up question.|让对方追问一个细节。",
   "Change one condition and retry.|换一个条件重新说完整句。"
  ],
  "example": "Ask for oat milk at a café.|在咖啡店想换成燕麦奶。"
 },
 {
  "id": "grammar-repair",
  "group": "工作",
  "category": 14,
  "title": "Repair grammar errors|语法纠错",
  "terms": "语法纠错 语法 时态 grammar 外语 英语 学语言 language english",
  "desc": "My diary shifts tense for yesterday. Write another example with a new subject.|日记里昨天的事总用现在时。另写一句不同主语的例句。",
  "steps": [
   "Circle time cues.|圈出时间提示词。",
   "Check verbs and fix one error type.|逐句核对谓语，只改一个错因。",
   "Write another example with a new subject.|另写一句不同主语的例句。"
  ],
  "example": "My diary shifts tense for yesterday.|日记里昨天的事总用现在时。"
 },
 {
  "id": "translation-pair",
  "group": "工作",
  "category": 14,
  "title": "Check a translation|双语对照",
  "terms": "双语对照 翻译 校对 双语 bilingual 外语 英语 学语言 language english",
  "desc": "At most ten became fewer than ten. Test the boundary case of ten.|译文把不超过十人写成少于十人。用边界值十人检验意思是否一致。",
  "steps": [
   "Align sentences.|按句对齐两种语言。",
   "Check quantities, negation and scope.|逐项核对数量、否定和范围。",
   "Test the boundary case of ten.|用边界值十人检验意思是否一致。"
  ],
  "example": "At most ten became fewer than ten.|译文把不超过十人写成少于十人。"
 },
 {
  "id": "jp-kana",
  "group": "工作",
  "category": 14,
  "title": "Practice Japanese kana|日语假名",
  "terms": "日语假名 日语 假名 五十音 japanese kana 外语 英语 学语言 language english",
  "desc": "I mix up シ and ツ. Retest missed pairs separately.|片假名シ和ツ总认错。把认错的字单独配对复测。",
  "steps": [
   "Find three textbook words per symbol.|从教材各找三个例词。",
   "Shuffle and hide readings.|随机打乱遮住读音。",
   "Retest missed pairs separately.|把认错的字单独配对复测。"
  ],
  "example": "I mix up シ and ツ.|片假名シ和ツ总认错。"
 },
 {
  "id": "fr-nouns",
  "group": "工作",
  "category": 14,
  "title": "Review French nouns|法语名词",
  "terms": "法语名词 法语 冠词 french 外语 英语 学语言 language english",
  "desc": "Learn articles for ten French nouns. Check entries and make sentences.|想记住十个名词搭配的冠词。对照原词典纠错并造句。",
  "steps": [
   "Copy noun phrases from a dictionary.|从词典摘录带冠词的词组。",
   "Hide articles and recall from pictures.|遮住冠词按图回忆。",
   "Check entries and make sentences.|对照原词典纠错并造句。"
  ],
  "example": "Learn articles for ten French nouns.|想记住十个名词搭配的冠词。"
 },
 {
  "id": "es-verbs",
  "group": "工作",
  "category": 14,
  "title": "Practice Spanish verbs|西语变位",
  "terms": "西语变位 西班牙语 西语 动词 spanish 外语 英语 学语言 language english",
  "desc": "Practice three present-tense verbs. Check the textbook and log missed persons.|练习三个动词的现在时。对照教材记录错在哪个人称。",
  "steps": [
   "Make pronoun and verb decks.|把人称和动词做成两组卡片。",
   "Draw one of each and speak.|各抽一张口头造句。",
   "Check the textbook and log missed persons.|对照教材记录错在哪个人称。"
  ],
  "example": "Practice three present-tense verbs.|练习三个动词的现在时。"
 },
 {
  "id": "de-compound",
  "group": "工作",
  "category": 14,
  "title": "Split German compounds|德语拆词",
  "terms": "德语拆词 德语 复合词 german 外语 英语 学语言 language english",
  "desc": "A long noun interrupts my reading. Verify against the complete entry.|阅读时遇到很长的名词。用完整词条核对猜测。",
  "steps": [
   "Mark possible boundaries.|试着划分词根。",
   "Look up parts and infer meaning.|逐段查词并结合上下文猜整体意思。",
   "Verify against the complete entry.|用完整词条核对猜测。"
  ],
  "example": "A long noun interrupts my reading.|阅读时遇到很长的名词。"
 },
 {
  "id": "writing-register",
  "group": "工作",
  "category": 14,
  "title": "Change language register|语气切换",
  "terms": "语气切换 礼貌 语气 邮件 tone 外语 英语 学语言 language english",
  "desc": "Ask a friend and a client for a reply. Check that politeness preserves the deadline.|同一句催回复要发给朋友和客户。核对礼貌表达没有改变截止时间。",
  "steps": [
   "Fix the request and timing.|固定请求和时间。",
   "Draft casual and formal versions.|分别写随意版和正式版。",
   "Check that politeness preserves the deadline.|核对礼貌表达没有改变截止时间。"
  ],
  "example": "Ask a friend and a client for a reply.|同一句催回复要发给朋友和客户。"
 },
 {
  "id": "read-skimming",
  "group": "工作",
  "category": 14,
  "title": "Practice skimming|限时阅读",
  "terms": "限时阅读 阅读 外刊 略读 skimming 外语 英语 学语言 language english",
  "desc": "Read a news story in two minutes. Reread to locate evidence.|两分钟读一篇短新闻。重读定位每个答案的依据。",
  "steps": [
   "Scan headings and openings.|先扫标题和段首。",
   "Close the text and recall who, what and outcome.|合上文章写人物、事件和结果。",
   "Reread to locate evidence.|重读定位每个答案的依据。"
  ],
  "example": "Read a news story in two minutes.|两分钟读一篇短新闻。"
 },
 {
  "id": "shape-study",
  "group": "兴趣",
  "category": 16,
  "title": "Sketch in shapes|速写",
  "terms": "速写 sketch 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Sketch a chair in five minutes. Refine details after the silhouette reads.|用五分钟画一把椅子。只在轮廓准确后补细节。",
  "steps": [
   "Block in the back and seat.|用方块概括椅背和座面。",
   "Check gaps between legs.|对照椅腿间的空隙。",
   "Refine details after the silhouette reads.|只在轮廓准确后补细节。"
  ],
  "example": "Sketch a chair in five minutes.|用五分钟画一把椅子。"
 },
 {
  "id": "value-scale",
  "group": "兴趣",
  "category": 16,
  "title": "Practice value steps|明暗练习",
  "terms": "明暗练习 明暗 素描 shading 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Draw five values with one pencil. Squint to check separation.|一支铅笔画五档灰度。眯眼检查相邻色块能否分辨。",
  "steps": [
   "Reserve white and shade the darkest box.|先留白并涂最深格。",
   "Add middle gray then two intermediate steps.|填中间灰再补两档。",
   "Squint to check separation.|眯眼检查相邻色块能否分辨。"
  ],
  "example": "Draw five values with one pencil.|一支铅笔画五档灰度。"
 },
 {
  "id": "still-fruit",
  "group": "兴趣",
  "category": 16,
  "title": "Draw a still life|静物素描",
  "terms": "静物素描 静物 素描 stilllife 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "A pear and a cup on a table. Add shadows from one light source.|桌上一只梨和一只杯子。沿同一光向补投影。",
  "steps": [
   "Draw bounding boxes.|画两物的外接框。",
   "Compare proportions and overlap.|比较高宽比例和遮挡。",
   "Add shadows from one light source.|沿同一光向补投影。"
  ],
  "example": "A pear and a cup on a table.|桌上一只梨和一只杯子。"
 },
 {
  "id": "palette-three",
  "group": "兴趣",
  "category": 16,
  "title": "Limit a palette|配色",
  "terms": "配色 色彩 palette 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Paint a rainy corner in three colors. Check the focal point at small size.|用三种颜色画雨天街角。缩小后检查视觉焦点。",
  "steps": [
   "Choose dominant, secondary and accent colors.|选主色、辅助色和点缀色。",
   "Vary their proportions in three thumbnails.|做三张小色稿改变面积占比。",
   "Check the focal point at small size.|缩小后检查视觉焦点。"
  ],
  "example": "Paint a rainy corner in three colors.|用三种颜色画雨天街角。"
 },
 {
  "id": "water-edge",
  "group": "兴趣",
  "category": 16,
  "title": "Study watercolor edges|水彩边缘",
  "terms": "水彩边缘 水彩 watercolor 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Paint one leaf with soft and hard edges. Compare dry edges and note moisture.|同一片叶子画出软硬两种边。干后对照边缘扩散并记下水量。",
  "steps": [
   "Dampen half the paper.|一半纸面先润湿。",
   "Apply one color on both halves.|用同一种颜色分别落笔。",
   "Compare dry edges and note moisture.|干后对照边缘扩散并记下水量。"
  ],
  "example": "Paint one leaf with soft and hard edges.|同一片叶子画出软硬两种边。"
 },
 {
  "id": "perspective-room",
  "group": "兴趣",
  "category": 16,
  "title": "Draw a room in perspective|一点透视",
  "terms": "一点透视 透视 空间 perspective 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Draw a room with a shelf. Extend shelf edges to verify convergence.|画一间有书架的小屋。延长书架边线检查交点。",
  "steps": [
   "Place a horizon and vanishing point.|先定视平线和消失点。",
   "Direct receding edges there.|让纵深边朝同一点收拢。",
   "Extend shelf edges to verify convergence.|延长书架边线检查交点。"
  ],
  "example": "Draw a room with a shelf.|画一间有书架的小屋。"
 },
 {
  "id": "ink-line",
  "group": "兴趣",
  "category": 16,
  "title": "Vary line weight|线条练习",
  "terms": "线条练习 线稿 勾线 ink 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Ink a mug. Check handle separation at small size.|给一只杯子勾线。缩小检查杯把与杯身是否分离。",
  "steps": [
   "Trace a thin silhouette.|用细线画外轮廓。",
   "Thicken overlaps and shadow edges.|加重遮挡和背光处。",
   "Check handle separation at small size.|缩小检查杯把与杯身是否分离。"
  ],
  "example": "Ink a mug.|给一只杯子勾线。"
 },
 {
  "id": "poster-type",
  "group": "兴趣",
  "category": 16,
  "title": "Arrange a poster|海报排版",
  "terms": "海报排版 海报 字体 poster 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "A book club poster has five lines. Read from a distance for three seconds.|读书会海报上有五行信息。远看三秒复述关键信息。",
  "steps": [
   "Rank title, time and place.|给标题、时间和地点排优先级。",
   "Use two type sizes and align left.|选两档字号并统一左边线。",
   "Read from a distance for three seconds.|远看三秒复述关键信息。"
  ],
  "example": "A book club poster has five lines.|读书会海报上有五行信息。"
 },
 {
  "id": "collage-paper",
  "group": "兴趣",
  "category": 16,
  "title": "Make a paper collage|拼贴",
  "terms": "拼贴 collage 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Build a town from magazine scraps. Photograph two layouts before gluing.|用旧杂志拼一座小城。拍照比较两种布局再粘贴。",
  "steps": [
   "Choose three textures.|先选三种纹理。",
   "Block large shapes before windows.|用大块搭轮廓再放小窗。",
   "Photograph two layouts before gluing.|拍照比较两种布局再粘贴。"
  ],
  "example": "Build a town from magazine scraps.|用旧杂志拼一座小城。"
 },
 {
  "id": "gesture-study",
  "group": "兴趣",
  "category": 16,
  "title": "Draw a gesture|动态速写",
  "terms": "动态速写 动态 姿势 gesture 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Draw a person reaching for a ball. Check balance over the supporting foot.|画一个弯腰捡球的人。检查重心与支撑脚的位置。",
  "steps": [
   "Start with the action line.|先画贯穿身体的动作线。",
   "Mark shoulder and hip angles.|用倾斜线表示肩和骨盆。",
   "Check balance over the supporting foot.|检查重心与支撑脚的位置。"
  ],
  "example": "Draw a person reaching for a ball.|画一个弯腰捡球的人。"
 },
 {
  "id": "texture-sheet",
  "group": "兴趣",
  "category": 16,
  "title": "Render textures|材质表现",
  "terms": "材质表现 材质 质感 texture 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Render one sphere as glass and wood. Hide labels and identify the materials.|同样的球画成玻璃和木头。遮住标签让人辨认材质。",
  "steps": [
   "Fix lighting and silhouette.|固定光源与轮廓。",
   "Change highlight edges and grain direction.|分别安排高光边缘和木纹走向。",
   "Hide labels and identify the materials.|遮住标签让人辨认材质。"
  ],
  "example": "Render one sphere as glass and wood.|同样的球画成玻璃和木头。"
 },
 {
  "id": "gallery-note",
  "group": "兴趣",
  "category": 16,
  "title": "Keep gallery notes|看展笔记",
  "terms": "看展笔记 展览 看展 艺术史 gallery 艺术 美术 绘画 画画 手绘 art drawing",
  "desc": "Write about one painting. Separate interpretation from curatorial notes.|只选一幅画写观展感受。把个人解读和展签说明分开。",
  "steps": [
   "Record the wall label.|记下展签信息。",
   "Describe three visible details.|先写看得见的三个细节。",
   "Separate interpretation from curatorial notes.|把个人解读和展签说明分开。"
  ],
  "example": "Write about one painting.|只选一幅画写观展感受。"
 },
 {
  "id": "portrait-light",
  "group": "兴趣",
  "category": 17,
  "title": "Light a portrait|人像光线",
  "terms": "人像光线 人像 窗光 portrait 摄影 拍照 相机 修图 photography photo camera",
  "desc": "One cheek looks dark by the window. Check catchlights and cheek shadows.|窗边人像一边脸太暗。对照眼神光与脸颊阴影。",
  "steps": [
   "Get consent and fix the camera position.|请对方同意后固定机位。",
   "Compare facing the window with side light.|分别朝窗和侧对窗拍摄。",
   "Check catchlights and cheek shadows.|对照眼神光与脸颊阴影。"
  ],
  "example": "One cheek looks dark by the window.|窗边人像一边脸太暗。"
 },
 {
  "id": "night-phone",
  "group": "兴趣",
  "category": 17,
  "title": "Shoot at night|手机夜景",
  "terms": "手机夜景 夜景 手机 夜拍 night 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Night market signs look washed out. Zoom in to compare text and shadows.|夜市灯牌总拍成一团白。放大比较文字和暗部细节。",
  "steps": [
   "Steady the phone on one sign.|固定手机，选同一灯牌。",
   "Tap highlights and lower exposure in steps.|点按亮部，逐步调低曝光。",
   "Zoom in to compare text and shadows.|放大比较文字和暗部细节。"
  ],
  "example": "Night market signs look washed out.|夜市灯牌总拍成一团白。"
 },
 {
  "id": "framing-grid",
  "group": "兴趣",
  "category": 17,
  "title": "Practice framing|构图",
  "terms": "构图 三分法 composition 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Frame one tree three ways. Compare how empty space guides the eye.|用一棵树拍三张不同的照片。比较留白如何改变视线。",
  "steps": [
   "Enable the grid and fix focal length.|打开网格固定焦距。",
   "Place the tree centrally, left and right.|分别把树放在中央、左侧和右侧。",
   "Compare how empty space guides the eye.|比较留白如何改变视线。"
  ],
  "example": "Frame one tree three ways.|用一棵树拍三张不同的照片。"
 },
 {
  "id": "street-layers",
  "group": "兴趣",
  "category": 17,
  "title": "Layer a street scene|街拍",
  "terms": "街拍 街景 street 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Photograph an empty lane after rain. Check corners and identifying details.|拍一条雨后的空巷。检查四角和可识别信息。",
  "steps": [
   "Find a foreground reflection.|找一处倒影作前景。",
   "Separate subject and backdrop.|等主体和背景轮廓分开。",
   "Check corners and identifying details.|检查四角和可识别信息。"
  ],
  "example": "Photograph an empty lane after rain.|拍一条雨后的空巷。"
 },
 {
  "id": "product-shot",
  "group": "兴趣",
  "category": 17,
  "title": "Photograph a product|产品静物",
  "terms": "产品静物 产品拍摄 静物 product 摄影 拍照 相机 修图 photography photo camera",
  "desc": "A white mug disappears on white. Compare rim and handle outlines.|白杯子拍在白背景上没有轮廓。对照杯沿和把手的边线。",
  "steps": [
   "Use soft side light.|用柔和侧光照杯子。",
   "Move a dark card outside the frame.|在画面外移动深色纸板。",
   "Compare rim and handle outlines.|对照杯沿和把手的边线。"
  ],
  "example": "A white mug disappears on white.|白杯子拍在白背景上没有轮廓。"
 },
 {
  "id": "food-shot",
  "group": "兴趣",
  "category": 17,
  "title": "Photograph a meal|美食摄影",
  "terms": "美食摄影 美食 拍菜 food 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Noodles look flat in a photo. Compare texture and cutlery glare.|一盘面条看起来很扁。对照面条层次和餐具反光。",
  "steps": [
   "Clear clutter.|清走盘边杂物。",
   "Shoot overhead and at an angle.|分别俯拍和斜拍。",
   "Compare texture and cutlery glare.|对照面条层次和餐具反光。"
  ],
  "example": "Noodles look flat in a photo.|一盘面条看起来很扁。"
 },
 {
  "id": "photo-pick",
  "group": "兴趣",
  "category": 17,
  "title": "Pick the best frame|选片",
  "terms": "选片 连拍 culling 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Pick from twenty shots of a jumping cat. Flag one per group and keep originals.|连拍了二十张猫跳跃的照片。每组选一张并保留原片。",
  "steps": [
   "Group by motion phase.|先按动作阶段分组。",
   "Zoom in on eyes.|放大眼睛检查清晰度。",
   "Flag one per group and keep originals.|每组选一张并保留原片。"
  ],
  "example": "Pick from twenty shots of a jumping cat.|连拍了二十张猫跳跃的照片。"
 },
 {
  "id": "photo-crop",
  "group": "兴趣",
  "category": 17,
  "title": "Crop for two formats|画面裁剪",
  "terms": "画面裁剪 裁剪 比例 crop 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Use one photo for a banner and avatar. Test a round avatar mask.|同一张旅行照要做横幅和头像。预览圆形遮罩检查主体。",
  "steps": [
   "Make two copies.|复制原片做两个版本。",
   "Apply banner and square crops.|分别套横幅比例和方形。",
   "Test a round avatar mask.|预览圆形遮罩检查主体。"
  ],
  "example": "Use one photo for a banner and avatar.|同一张旅行照要做横幅和头像。"
 },
 {
  "id": "white-balance",
  "group": "兴趣",
  "category": 17,
  "title": "Compare white balance|白平衡",
  "terms": "白平衡 色温 color 摄影 拍照 相机 修图 photography photo camera",
  "desc": "A white wall looks yellow indoors. Compare skin and wall tones against the original.|室内白墙拍出来偏黄。对比肤色和白墙，保留原图。",
  "steps": [
   "Find a known neutral patch.|找画面中已知中性的区域。",
   "Adjust only temperature and tint on a copy.|只改色温和色调做副本。",
   "Compare skin and wall tones against the original.|对比肤色和白墙，保留原图。"
  ],
  "example": "A white wall looks yellow indoors.|室内白墙拍出来偏黄。"
 },
 {
  "id": "motion-frame",
  "group": "兴趣",
  "category": 17,
  "title": "Capture motion|运动抓拍",
  "terms": "运动抓拍 抓拍 快门 motion 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Freeze a flying ball. Compare motion blur and noise.|想拍清楚飞过的球。放大比较球的拖影和噪点。",
  "steps": [
   "Mark where the ball passes.|选球经过的固定位置。",
   "Try two shutter speeds or a burst.|对同一动作试两档快门或连拍。",
   "Compare motion blur and noise.|放大比较球的拖影和噪点。"
  ],
  "example": "Freeze a flying ball.|想拍清楚飞过的球。"
 },
 {
  "id": "landscape-level",
  "group": "兴趣",
  "category": 17,
  "title": "Level a landscape|风光摄影",
  "terms": "风光摄影 风景 风光 地平线 landscape 摄影 拍照 相机 修图 photography photo camera",
  "desc": "The shoreline seems tilted. Check clipped edges and verticals.|海边照片看起来有点歪。检查边缘裁切和建筑垂直线。",
  "steps": [
   "Locate the true horizon.|确定真实海平线。",
   "Rotate against a grid.|开网格微调旋转。",
   "Check clipped edges and verticals.|检查边缘裁切和建筑垂直线。"
  ],
  "example": "The shoreline seems tilted.|海边照片看起来有点歪。"
 },
 {
  "id": "photo-series",
  "group": "兴趣",
  "category": 17,
  "title": "Sequence a photo story|组照叙事",
  "terms": "组照叙事 组照 纪实 series 摄影 拍照 相机 修图 photography photo camera",
  "desc": "Tell a market visit in five frames. Finish with a closing image and remove repetition.|用五张照片讲一次赶集。用结束画面收尾，删去重复信息。",
  "steps": [
   "Choose an establishing frame.|选一张环境全景。",
   "Add action, detail and change.|补动作、细节和变化。",
   "Finish with a closing image and remove repetition.|用结束画面收尾，删去重复信息。"
  ],
  "example": "Tell a market visit in five frames.|用五张照片讲一次赶集。"
 },
 {
  "id": "pet-sitter",
  "group": "居家",
  "category": 18,
  "title": "Prepare a sitter handoff|寄养交接",
  "terms": "寄养交接 寄养 代养 sitter 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "A friend will watch two cats. Include contacts and escalation instructions.|朋友周末来照看两只猫。注明联系人和需要及时联系的情况。",
  "steps": [
   "Identify each cat by photo.|用照片区分两只猫。",
   "Copy the owner’s routine and supply locations.|按主人现有安排写日程和物品位置。",
   "Include contacts and escalation instructions.|注明联系人和需要及时联系的情况。"
  ],
  "example": "A friend will watch two cats.|朋友周末来照看两只猫。"
 },
 {
  "id": "pet-walk",
  "group": "居家",
  "category": 18,
  "title": "Log dog walks|遛狗记录",
  "terms": "遛狗记录 遛狗 散步 walk 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Three people share dog walks. Confirm the last outing before handoff.|家里三个人轮流遛狗。交接前确认上一趟已完成。",
  "steps": [
   "Record departure and return.|记下出门和回家时间。",
   "Log route and handler together.|在同一张表标路线和牵引人。",
   "Confirm the last outing before handoff.|交接前确认上一趟已完成。"
  ],
  "example": "Three people share dog walks.|家里三个人轮流遛狗。"
 },
 {
  "id": "pet-food-log",
  "group": "居家",
  "category": 18,
  "title": "Track feeding handoffs|喂食交接",
  "terms": "喂食交接 喂食 猫粮 狗粮 feeding 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Two roommates each thought the other fed the cat. Resolve uncertain entries with the other person.|两位室友都以为对方喂过猫。记录不清先问对方再处理。",
  "steps": [
   "Copy the established routine.|照抄现有喂食安排。",
   "Log actual time and initials.|每次记录实际时间和经手人。",
   "Resolve uncertain entries with the other person.|记录不清先问对方再处理。"
  ],
  "example": "Two roommates each thought the other fed the cat.|两位室友都以为对方喂过猫。"
 },
 {
  "id": "pet-habits",
  "group": "居家",
  "category": 18,
  "title": "Observe pet behavior|行为观察",
  "terms": "行为观察 行为 观察 habits 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "My cat runs to the door each evening. Compare three days without guessing motives.|猫每天傍晚跑到门口。比较三天记录，区分现象与猜测。",
  "steps": [
   "Note time and preceding events.|记下时间和之前的动静。",
   "Describe behavior and duration.|描述动作和持续时长。",
   "Compare three days without guessing motives.|比较三天记录，区分现象与猜测。"
  ],
  "example": "My cat runs to the door each evening.|猫每天傍晚跑到门口。"
 },
 {
  "id": "pet-supplies",
  "group": "居家",
  "category": 18,
  "title": "Count pet supplies|用品盘点",
  "terms": "用品盘点 猫砂 用品 库存 supplies 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "How many bags of litter remain. Compare against your restock threshold.|想知道猫砂还有几袋。对照自定补货线列购物清单。",
  "steps": [
   "Separate sealed and open packs.|按品类分整包和开封。",
   "Record amounts with units.|登记剩余量及单位。",
   "Compare against your restock threshold.|对照自定补货线列购物清单。"
  ],
  "example": "How many bags of litter remain.|想知道猫砂还有几袋。"
 },
 {
  "id": "pet-photo",
  "group": "居家",
  "category": 18,
  "title": "Photograph a pet|宠物拍照",
  "terms": "宠物拍照 宠物摄影 猫片 portrait 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Photograph a cat napping at a window. Pick by eye detail and stop at discomfort.|想拍猫在窗台打盹。按眼睛清晰度选片，动物不自在就停。",
  "steps": [
   "Choose natural light from a distance.|从远处选自然光角度。",
   "Turn off flash and shoot quietly.|关闭闪光，安静拍几张。",
   "Pick by eye detail and stop at discomfort.|按眼睛清晰度选片，动物不自在就停。"
  ],
  "example": "Photograph a cat napping at a window.|想拍猫在窗台打盹。"
 },
 {
  "id": "pet-expense",
  "group": "居家",
  "category": 18,
  "title": "Track pet spending|养宠账本",
  "terms": "养宠账本 花销 养宠 账本 spending 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Separate spending for two dogs. Reconcile monthly sums with receipts.|想分开统计两只狗的开销。按月加总对照原账单。",
  "steps": [
   "Tag receipts by animal and category.|给账单加宠物名和品类。",
   "Separate shared purchases.|共用物品单独一栏。",
   "Reconcile monthly sums with receipts.|按月加总对照原账单。"
  ],
  "example": "Separate spending for two dogs.|想分开统计两只狗的开销。"
 },
 {
  "id": "pet-trip",
  "group": "居家",
  "category": 18,
  "title": "Plan a pet trip|带宠出行",
  "terms": "带宠出行 带宠 旅行 出行 travel 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Stay two nights with a dog. List familiar supplies and a backup contact.|带狗住两晚民宿。按已有习惯列随身物品和备用联系人。",
  "steps": [
   "List transport and accommodation.|列好交通和住宿环节。",
   "Verify restrictions with providers and date the replies.|向各服务方核实限制并记确认日期。",
   "List familiar supplies and a backup contact.|按已有习惯列随身物品和备用联系人。"
  ],
  "example": "Stay two nights with a dog.|带狗住两晚民宿。"
 },
 {
  "id": "pet-vet-log",
  "group": "居家",
  "category": 18,
  "title": "Prepare a vet visit log|就诊笔记",
  "terms": "就诊笔记 宠物医院 就诊 兽医 vet 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Summarize a week of changes for a vet. List questions for the vet without diagnosing.|想把一周的变化说清楚。列出要问兽医的问题，不自行诊断。",
  "steps": [
   "Log observable changes by day.|按天写可观察的变化。",
   "Pair dated photos with existing records.|把照片和原有记录按时间配对。",
   "List questions for the vet without diagnosing.|列出要问兽医的问题，不自行诊断。"
  ],
  "example": "Summarize a week of changes for a vet.|想把一周的变化说清楚。"
 },
 {
  "id": "pet-toys",
  "group": "居家",
  "category": 18,
  "title": "Organize pet toys|玩具轮换",
  "terms": "玩具轮换 玩具 游戏 toys 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Which toys get regular use. Set aside damaged items and rotate intact favorites.|一箱玩具里常玩哪几个。单独放置破损件，按记录轮换完好玩具。",
  "steps": [
   "Number existing toys.|给现有玩具编号。",
   "Record voluntary choices and play time.|记录自主选择和玩耍时长。",
   "Set aside damaged items and rotate intact favorites.|单独放置破损件，按记录轮换完好玩具。"
  ],
  "example": "Which toys get regular use.|一箱玩具里常玩哪几个。"
 },
 {
  "id": "pet-profile",
  "group": "居家",
  "category": 18,
  "title": "Create a pet profile|宠物档案",
  "terms": "宠物档案 档案 特征 profile 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Help a new sitter recognize my dog. Check private details before sharing with a sitter.|给新来的照看者认狗。交给指定照看者前检查私人信息。",
  "steps": [
   "Select recent front and side photos.|选近期正面和侧面照片。",
   "List markings, names and routines.|列出明显花纹、称呼和习惯。",
   "Check private details before sharing with a sitter.|交给指定照看者前检查私人信息。"
  ],
  "example": "Help a new sitter recognize my dog.|给新来的照看者认狗。"
 },
 {
  "id": "pet-album",
  "group": "居家",
  "category": 18,
  "title": "Make a pet album|成长相册",
  "terms": "成长相册 相册 成长 album 宠物 猫咪 狗狗 养猫 养狗 pet pets cat dog",
  "desc": "Sort my kitten’s first year. Caption a monthly memory and retain originals.|整理小猫第一年的照片。配一句当月发生的事并保留原图。",
  "steps": [
   "Group by capture month.|按拍摄月份分组。",
   "Pick a consistent angle per month.|每月挑同一角度的一张。",
   "Caption a monthly memory and retain originals.|配一句当月发生的事并保留原图。"
  ],
  "example": "Sort my kitten’s first year.|整理小猫第一年的照片。"
 },
 {
  "id": "run-splits",
  "group": "生活",
  "category": 19,
  "title": "Compare running splits|跑步配速",
  "terms": "跑步配速 跑步 配速 running pace 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Three kilometers took 6, 7 and 6.5 minutes. Verify six minutes thirty per kilometer.|三公里分别用6分、7分和6分半。核对平均每公里6分30秒。",
  "steps": [
   "Convert splits to seconds.|把每段时间换成秒。",
   "Divide total time by total distance.|总用时除以总距离。",
   "Verify six minutes thirty per kilometer.|核对平均每公里6分30秒。"
  ],
  "example": "Three kilometers took 6, 7 and 6.5 minutes.|三公里分别用6分、7分和6分半。"
 },
 {
  "id": "gym-log",
  "group": "生活",
  "category": 19,
  "title": "Keep a gym log|健身记录",
  "terms": "健身记录 健身 力量 训练 gym 运动 体育 锻炼 sports sport fitness workout",
  "desc": "Compare two machine sessions. Compare like sessions on the same machine.|想把两次器械记录放在一起。只对照同一台器械的相同项目。",
  "steps": [
   "Record machine ID and units.|记下器械编号和单位。",
   "Log settings and completed reps per set.|逐组填实际次数和设置。",
   "Compare like sessions on the same machine.|只对照同一台器械的相同项目。"
  ],
  "example": "Compare two machine sessions.|想把两次器械记录放在一起。"
 },
 {
  "id": "swim-count",
  "group": "生活",
  "category": 19,
  "title": "Count pool lengths|游泳距离",
  "terms": "游泳距离 游泳 泳池 swimming 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Twelve lengths in a 25 meter pool. Multiply and verify 300 meters.|25米池游了十二个单程。用单程数乘池长核对300米。",
  "steps": [
   "Confirm pool length.|先确认池长。",
   "Count each return trip as two lengths.|把往返折算成两个单程。",
   "Multiply and verify 300 meters.|用单程数乘池长核对300米。"
  ],
  "example": "Twelve lengths in a 25 meter pool.|25米池游了十二个单程。"
 },
 {
  "id": "ride-journal",
  "group": "生活",
  "category": 19,
  "title": "Log a bike ride|骑行记录",
  "terms": "骑行记录 骑行 自行车 cycling 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "A two-hour outing includes a half-hour stop. Label speed calculated from moving time.|骑车两小时，中途休息半小时。用移动时间算均速并写明口径。",
  "steps": [
   "Separate elapsed and moving time.|分开记录经过时间和移动时间。",
   "Log stops and distance.|标注停留及里程。",
   "Label speed calculated from moving time.|用移动时间算均速并写明口径。"
  ],
  "example": "A two-hour outing includes a half-hour stop.|骑车两小时，中途休息半小时。"
 },
 {
  "id": "hike-card",
  "group": "生活",
  "category": 19,
  "title": "Review a hike|徒步复盘",
  "terms": "徒步复盘 徒步 登山 hiking 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Find the longest segment by time on yesterday’s hike. Sum durations and mark gaps.|想知道昨天哪一段走得最久。核对总时长并标出记录缺口。",
  "steps": [
   "Split the route at landmarks.|按路标切分路线。",
   "Separate walking and rest.|分列行走和休息时间。",
   "Sum durations and mark gaps.|核对总时长并标出记录缺口。"
  ],
  "example": "Find the longest segment by time on yesterday’s hike.|想知道昨天哪一段走得最久。"
 },
 {
  "id": "badminton-grid",
  "group": "生活",
  "category": 19,
  "title": "Rotate badminton pairs|羽毛球轮换",
  "terms": "羽毛球轮换 羽毛球 双打 badminton 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Six players share one doubles court. Count games and adjust repeated pairings.|六个人用一块双打场。统计出场和搭档次数，调整重复组合。",
  "steps": [
   "Assign four per round.|每轮选四人上场。",
   "Prioritize resting players.|优先安排上一轮休息的人。",
   "Count games and adjust repeated pairings.|统计出场和搭档次数，调整重复组合。"
  ],
  "example": "Six players share one doubles court.|六个人用一块双打场。"
 },
 {
  "id": "basket-stats",
  "group": "生活",
  "category": 19,
  "title": "Track basketball shots|篮球统计",
  "terms": "篮球统计 篮球 命中率 basketball 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Six of ten twos and two of five threes. Verify overall makes divided by total attempts.|两分球十投六中，三分球五投二中。用总命中数除以总出手数复核。",
  "steps": [
   "Separate shot types.|按投篮类型分栏。",
   "Compute rates for each.|计算各自命中率。",
   "Verify overall makes divided by total attempts.|用总命中数除以总出手数复核。"
  ],
  "example": "Six of ten twos and two of five threes.|两分球十投六中，三分球五投二中。"
 },
 {
  "id": "football-review",
  "group": "生活",
  "category": 19,
  "title": "Review a football match|足球复盘",
  "terms": "足球复盘 足球 传球 football soccer 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Review passes before three turnovers. Compare patterns with counterexamples.|想回看三次丢球前的传球。并列共性和反例，避免只怪一人。",
  "steps": [
   "Timestamp turnovers.|标出丢球时间点。",
   "Log two preceding passes and support positions.|记录前两脚传球与接应位置。",
   "Compare patterns with counterexamples.|并列共性和反例，避免只怪一人。"
  ],
  "example": "Review passes before three turnovers.|想回看三次丢球前的传球。"
 },
 {
  "id": "tennis-log",
  "group": "生活",
  "category": 19,
  "title": "Track tennis serves|网球发球",
  "terms": "网球发球 网球 发球 tennis 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Count successful first serves in a set. Divide first serves in by attempts.|一盘球有几次一发成功。用一发成功数除以一发总次数。",
  "steps": [
   "Log first serve outcomes per point.|按分记录一发是否入区。",
   "Separate second serves.|把二发放在单独一栏。",
   "Divide first serves in by attempts.|用一发成功数除以一发总次数。"
  ],
  "example": "Count successful first serves in a set.|一盘球有几次一发成功。"
 },
 {
  "id": "dance-count",
  "group": "生活",
  "category": 19,
  "title": "Count a dance phrase|舞蹈记拍",
  "terms": "舞蹈记拍 舞蹈 节拍 dance 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "I forget beat six of an eight count. Compare transitions across beats five through seven.|八拍动作总在第六拍记混。对照第五到第七拍核对衔接。",
  "steps": [
   "Split video into eight counts.|把动作视频按八拍分段。",
   "Cue direction and action for each.|每拍写一个方向词和动作词。",
   "Compare transitions across beats five through seven.|对照第五到第七拍核对衔接。"
  ],
  "example": "I forget beat six of an eight count.|八拍动作总在第六拍记混。"
 },
 {
  "id": "race-pack",
  "group": "生活",
  "category": 19,
  "title": "Pack for an event|赛事清单",
  "terms": "赛事清单 比赛 清单 race 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Pack for a campus relay. Assign carriers and handoff points.|周末参加一场校园接力赛。给共用物品标携带人和交接点。",
  "steps": [
   "Extract requirements from the event notice.|从赛事通知摘出集合时间和要求。",
   "Split personal and team items.|区分个人物品与团队物品。",
   "Assign carriers and handoff points.|给共用物品标携带人和交接点。"
  ],
  "example": "Pack for a campus relay.|周末参加一场校园接力赛。"
 },
 {
  "id": "workout-week",
  "group": "生活",
  "category": 19,
  "title": "Summarize a workout week|打卡周报",
  "terms": "打卡周报 打卡 运动周报 weekly 运动 健身 体育 锻炼 sports sport fitness workout",
  "desc": "Three walks and two rides this week. Flag duplicate device logs.|本周走路三次，骑车两次。标出同一活动的重复设备记录。",
  "steps": [
   "Group completed entries by activity.|按项目归类已完成记录。",
   "Count sessions and minutes.|分别统计次数和实际分钟数。",
   "Flag duplicate device logs.|标出同一活动的重复设备记录。"
  ],
  "example": "Three walks and two rides this week.|本周走路三次，骑车两次。"
 },
 {
  "id": "trip-route",
  "group": "旅行",
  "category": 20,
  "title": "Plan a multi-day trip|多日行程",
  "terms": "多日行程 行程 自由行 路线 itinerary 旅行 旅游 出游 攻略 旅行规划 travel trip",
  "desc": "Six stops over three days. Verify travel times and opening hours by day.|三天要去六个景点。逐日检查交通时间和开放时段。",
  "steps": [
   "Cluster nearby stops.|按地理位置分组。",
   "Place reservations before flexible visits.|先放固定预约再放机动景点。",
   "Verify travel times and opening hours by day.|逐日检查交通时间和开放时段。"
  ],
  "example": "Six stops over three days.|三天要去六个景点。"
 },
 {
  "id": "rain-trip",
  "group": "旅行",
  "category": 20,
  "title": "Make a rainy day plan|雨天备选",
  "terms": "雨天备选 雨天 室内 下雨 rain 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Rain may interrupt an afternoon park visit. Check reservations and set a decision time.|下午可能下雨，原计划逛公园。确认预约要求和决定切换的时间。",
  "steps": [
   "Mark affected hours.|列出受影响的时段。",
   "Find nearby indoor options.|找同一区域的室内备选。",
   "Check reservations and set a decision time.|确认预约要求和决定切换的时间。"
  ],
  "example": "Rain may interrupt an afternoon park visit.|下午可能下雨，原计划逛公园。"
 },
 {
  "id": "transfer-clock",
  "group": "旅行",
  "category": 20,
  "title": "Check transfer time|换乘时间",
  "terms": "换乘时间 换乘 转车 转机 transfer 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "A 45 minute connection includes a 15 minute walk. Report remaining margin and uncertainties.|车次间隔45分钟，要步行15分钟。标出剩余余量及未核实环节。",
  "steps": [
   "Align dates and time zones.|统一时区并核对日期。",
   "Subtract walking and boarding cutoffs.|扣除步行和提前截止时间。",
   "Report remaining margin and uncertainties.|标出剩余余量及未核实环节。"
  ],
  "example": "A 45 minute connection includes a 15 minute walk.|车次间隔45分钟，要步行15分钟。"
 },
 {
  "id": "hotel-compare",
  "group": "旅行",
  "category": 20,
  "title": "Compare stays|住宿比较",
  "terms": "住宿比较 酒店 民宿 住宿 hotel 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Compare breakfast with station access. Attach each cancellation policy as quoted.|两家旅馆一家含早餐一家近车站。把取消条件原文附在各选项旁。",
  "steps": [
   "Use matching guests and nights.|按相同人数和晚数列价。",
   "List extra charges and travel times.|分列附加费用和往返时间。",
   "Attach each cancellation policy as quoted.|把取消条件原文附在各选项旁。"
  ],
  "example": "Compare breakfast with station access.|两家旅馆一家含早餐一家近车站。"
 },
 {
  "id": "route-budget",
  "group": "旅行",
  "category": 20,
  "title": "Estimate trip costs|旅行预算",
  "terms": "旅行预算 预算 花费 budget 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Two people share two nights and separate fares. List unpriced items as unknown.|两个人住两晚，交通费单列。把未报价项目单列，不当作零。",
  "steps": [
   "Split per-person and per-room items.|分开按人和按房计费项。",
   "Multiply days and nights separately.|用天数和晚数分别乘算。",
   "List unpriced items as unknown.|把未报价项目单列，不当作零。"
  ],
  "example": "Two people share two nights and separate fares.|两个人住两晚，交通费单列。"
 },
 {
  "id": "trip-split",
  "group": "旅行",
  "category": 20,
  "title": "Split group expenses|旅费分摊",
  "terms": "旅费分摊 分摊 aa expenses 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Three travelers but only two take the boat. Verify balances sum to zero.|三人同行，只有两人参加游船。核对所有净额相加为零。",
  "steps": [
   "Log payer and participants per charge.|逐笔记录垫付人和参与者。",
   "Divide only among participants.|只在参与者间均分该笔。",
   "Verify balances sum to zero.|核对所有净额相加为零。"
  ],
  "example": "Three travelers but only two take the boat.|三人同行，只有两人参加游船。"
 },
 {
  "id": "ticket-board",
  "group": "旅行",
  "category": 20,
  "title": "Organize reservations|预约总表",
  "terms": "预约总表 预约 门票 tickets 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Three bookings are in separate inboxes. Sort and flag overlaps.|三张预约单分散在不同邮箱。按时间排好并标重复预约。",
  "steps": [
   "Extract sessions from provided confirmations.|从提供的确认单提取日期和场次。",
   "Keep minimal collection notes.|仅记录必要的取票提示。",
   "Sort and flag overlaps.|按时间排好并标重复预约。"
  ],
  "example": "Three bookings are in separate inboxes.|三张预约单分散在不同邮箱。"
 },
 {
  "id": "offline-card",
  "group": "旅行",
  "category": 20,
  "title": "Make an offline trip card|离线行程卡",
  "terms": "离线行程卡 离线 地图 地址 offline 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Connectivity may be unavailable on arrival. Save locally and test offline.|落地后可能暂时没有网络。保存本机并在离线模式试读。",
  "steps": [
   "Copy local address and stop names.|抄下住宿地址原文和关键站名。",
   "Add verified directions and a fallback.|加上已核实的路线与备用方案。",
   "Save locally and test offline.|保存本机并在离线模式试读。"
  ],
  "example": "Connectivity may be unavailable on arrival.|落地后可能暂时没有网络。"
 },
 {
  "id": "slow-trip",
  "group": "旅行",
  "category": 20,
  "title": "Plan a slower day|慢游路线",
  "terms": "慢游路线 亲子 长辈 慢游 family 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "The group wants an afternoon hotel break. Confirm walking distances and return options.|一家人想在午后回酒店休息。核实步行距离和返回方式。",
  "steps": [
   "Reserve the break.|标出固定休息时间。",
   "Choose a main stop and a nearby alternative.|选一个主要景点和一个附近备选。",
   "Confirm walking distances and return options.|核实步行距离和返回方式。"
  ],
  "example": "The group wants an afternoon hotel break.|一家人想在午后回酒店休息。"
 },
 {
  "id": "rail-plan",
  "group": "旅行",
  "category": 20,
  "title": "Compare rail options|火车出游",
  "terms": "火车出游 高铁 火车 rail 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "The cheaper train leaves from a distant station. Date the schedule check.|早班车便宜但出发站更远。标出车次信息的核实日期。",
  "steps": [
   "Trace door-to-door segments.|按门到门拆分路段。",
   "Add transfers and total time.|合计接驳费用和全程时间。",
   "Date the schedule check.|标出车次信息的核实日期。"
  ],
  "example": "The cheaper train leaves from a distant station.|早班车便宜但出发站更远。"
 },
 {
  "id": "city-walk",
  "group": "旅行",
  "category": 20,
  "title": "Plan a city walk|城市漫步",
  "terms": "城市漫步 散步 citywalk 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Start at a bookstore and finish by the river. Mark an early finish option.|从书店出发，想在河边结束。标出中途可结束的位置。",
  "steps": [
   "Choose endpoints and two landmarks.|选起点终点和两个路标。",
   "Remove backtracking on a map.|对照地图删掉折返段。",
   "Mark an early finish option.|标出中途可结束的位置。"
  ],
  "example": "Start at a bookstore and finish by the river.|从书店出发，想在河边结束。"
 },
 {
  "id": "trip-language",
  "group": "旅行",
  "category": 20,
  "title": "Build a travel phrase card|旅行用语",
  "terms": "旅行用语 问路 旅行英语 phrases 旅行 旅游 出游 攻略 行程 旅行规划 travel trip itinerary",
  "desc": "Prepare directions and check-in phrases. Back-translate dates, numbers and directions.|出国旅行想准备问路和入住用语。回译检查日期、数字和方向。",
  "steps": [
   "Write one short request per scene.|每个场景写一句最短请求。",
   "Keep original place names alongside translations.|保留地名原文并附本地语言译文。",
   "Back-translate dates, numbers and directions.|回译检查日期、数字和方向。"
  ],
  "example": "Prepare directions and check-in phrases.|出国旅行想准备问路和入住用语。"
 },
 {
  "id": "refund-facts",
  "group": "工作",
  "category": 2,
  "title": "Organize refund facts|退款资料",
  "terms": "退款资料 退款 退货 refund",
  "desc": "Two items returned out of three. List missing evidence for the handler.|客户只退了三件里的两件。把缺失凭据列给经办人。",
  "steps": [
   "Match order lines to returns.|对齐订单行和实退数量。",
   "Separate verified and pending amounts.|分开记录已核实金额和待审批金额。",
   "List missing evidence for the handler.|把缺失凭据列给经办人。"
  ],
  "example": "Two items returned out of three.|客户只退了三件里的两件。"
 },
 {
  "id": "support-repro",
  "group": "工作",
  "category": 2,
  "title": "Reproduce a customer issue|故障复现",
  "terms": "故障复现 报错 复现 bug",
  "desc": "Save appears unresponsive on mobile. Compare results and attach a redacted screenshot.|客户说手机上点保存没反应。对照预期与实际并附脱敏截图。",
  "steps": [
   "Record device, version and path.|记录设备、版本和操作路径。",
   "Replay with dummy data.|用虚拟数据按顺序复现。",
   "Compare results and attach a redacted screenshot.|对照预期与实际并附脱敏截图。"
  ],
  "example": "Save appears unresponsive on mobile.|客户说手机上点保存没反应。"
 },
 {
  "id": "chat-handoff",
  "group": "工作",
  "category": 2,
  "title": "Summarize a chat handoff|转人工摘要",
  "terms": "转人工摘要 转人工 客服聊天 handoff",
  "desc": "A customer explained an address issue twice. Leave one outstanding question.|客户已重复说明两次地址问题。给接手者留下一个待确认问题。",
  "steps": [
   "Extract the latest confirmed request.|提取最后确认的诉求。",
   "List attempted fixes and outcomes.|列出试过的办法和结果。",
   "Leave one outstanding question.|给接手者留下一个待确认问题。"
  ],
  "example": "A customer explained an address issue twice.|客户已重复说明两次地址问题。"
 },
 {
  "id": "support-pattern",
  "group": "工作",
  "category": 2,
  "title": "Group repeat complaints|客诉归因",
  "terms": "客诉归因 客诉 重复问题 complaints",
  "desc": "Ten contacts mention delivery this week. Report ticket and unique order counts.|本周十次咨询都提到物流。分别报工单数和独立订单数。",
  "steps": [
   "Label the actual obstacle.|按实际障碍给工单贴标签。",
   "Merge follow-ups for the same order.|合并同一订单的重复跟进。",
   "Report ticket and unique order counts.|分别报工单数和独立订单数。"
  ],
  "example": "Ten contacts mention delivery this week.|本周十次咨询都提到物流。"
 },
 {
  "id": "shipment-split",
  "group": "工作",
  "category": 0,
  "title": "Track split shipments|分批交付",
  "terms": "分批交付 分批 发货 到货 shipment",
  "desc": "An order of 100 arrived in batches of 35 and 40. Check 25 outstanding and show transit separately.|订购100件，第一批到35，第二批到40。核对剩余25件并单列在途。",
  "steps": [
   "Log batches by order line.|按订单行记录批次。",
   "Sum received quantities only.|只累计已签收数量。",
   "Check 25 outstanding and show transit separately.|核对剩余25件并单列在途。"
  ],
  "example": "An order of 100 arrived in batches of 35 and 40.|订购100件，第一批到35，第二批到40。"
 },
 {
  "id": "box-count",
  "group": "工作",
  "category": 0,
  "title": "Check carton totals|装箱复算",
  "terms": "装箱复算 装箱 箱数 装箱数 carton",
  "desc": "Pack 53 units in cartons of 24. Check two full cartons and one with five.|每箱24件，共53件。核对两满箱加一箱5件。",
  "steps": [
   "Confirm carton capacity.|确认每箱装量。",
   "Compute full cartons and remainder.|整除得到满箱数与余数。",
   "Check two full cartons and one with five.|核对两满箱加一箱5件。"
  ],
  "example": "Pack 53 units in cartons of 24.|每箱24件，共53件。"
 },
 {
  "id": "quote-units",
  "group": "工作",
  "category": 0,
  "title": "Normalize quote units|报价单位",
  "terms": "报价单位 报价 单位 比价 units",
  "desc": "One offer is 120 per dozen and another 11 each. Show 10 versus 11 and separate excluded costs.|甲报每打120，乙报每件11。并列10与11，另列未含费用。",
  "steps": [
   "Record currencies and units.|记录币种和报价单位。",
   "Normalize to each for matching currencies.|在币种相同前提下换算单件价。",
   "Show 10 versus 11 and separate excluded costs.|并列10与11，另列未含费用。"
  ],
  "example": "One offer is 120 per dozen and another 11 each.|甲报每打120，乙报每件11。"
 },
 {
  "id": "order-change",
  "group": "工作",
  "category": 0,
  "title": "Log order amendments|订单变更",
  "terms": "订单变更 改单 变更 版本 amendments",
  "desc": "Quantity changed from 100 to 80 to 90. Separate approved quantities from proposals.|数量从100改成80又改为90。区分已确认数量和最新提议。",
  "steps": [
   "Log changes in order.|按时间登记每次调整。",
   "Attach confirmation sources and status.|附上确认来源和生效状态。",
   "Separate approved quantities from proposals.|区分已确认数量和最新提议。"
  ],
  "example": "Quantity changed from 100 to 80 to 90.|数量从100改成80又改为90。"
 }
];
if(typeof module!=='undefined')module.exports=Methods;
