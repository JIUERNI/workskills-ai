'use strict';
const Atlas=require('../docs/atlas');
const topics={...require('../docs/experience-data')};
const keywords={
 "trade": "采购询价 报价单 供应商 装箱单 采购订单",
 "support": "客服工单 客服回复 客诉处理 售后回访",
 "law": "案例摘要 法条引用 模拟法庭 法学笔记 合同版本",
 "economics": "同比环比 价格指数 加权平均 抽样偏差 经济学",
 "management": "项目管理 团队分工 项目排期 任务委派 排班",
 "literature": "小说写作 诗歌 叙事视角 书评 散文 写作练习",
 "languages": "英语 日语 法语 西班牙语 德语 跟读 听写 翻译",
 "coding": "编程 代码调试 Python 单元测试 TypeScript JavaScript",
 "art": "素描 水彩 速写 画画 配色 美术",
 "photography": "构图 摄影 人像 拍照 拍摄 白平衡 夜景",
 "pets": "宠物 遛狗 猫咪 养猫 养狗 猫狗",
 "sports": "运动记录 跑步 骑行 游泳 体能训练 羽毛球 配速",
 "travel": "旅游攻略 行程规划 离线地图 城市漫步 旅行路线 自由行"
};
for(const [group,[slug,title]] of Atlas.topics.entries()){
 const terms=keywords[slug];
 if(terms)topics[slug]={terms,title,mode:Atlas.space({group}),match:new RegExp(terms.split(' ').join('|'),'i')};
}
module.exports=topics;
