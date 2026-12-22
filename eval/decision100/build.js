'use strict';
const a=require('../../docs/audit/core');
const fs=require('node:fs');
const path=require('node:path');
const groups=[];
function group(label,rule,hint,rows){
 const key='ABCDEFGHIJ'[groups.length];
 if(rows.length!==10)throw Error(key);
 groups.push({key,label,rule,hint,rows:rows.map(([input,proof,yes,why],i)=>({id:key+(i+1),input,proof,yes,why}))});
}
const ship='每行是原在库,预留,需求,三者各自增量,每箱件数,每箱价。先加增量，缺口=max(新需求-新在库+新预留,0)，最少整箱补齐。货款满5000或空单免运费，否则加375。';
const stock=[
 [4837,912,3954,-9,-17,5,12,1731],[3162,1216,1989,-2,1,-2,11,1376],
 [3804,432,3409,4,-1,3,12,1834],[2481,289,2239,-1,0,0,16,1833],
 [2417,867,1580,1,-1,1,10,1874],[3732,844,2932,-1,1,0,12,1375],
 [3719,1151,2593,3,-1,0,7,1835],[2891,462,2461,-1,1,2,9,1250],
 [4224,1495,2757,1,0,-1,13,2751],[3721,1189,2567,8,2,-2,9,1709],
 [3800,1291,2532,1,-1,-1,10,2499],[3703,1142,2603,1,-2,1,10,1250],
 [2901,1291,1623,1,-2,1,12,4999],[3287,828,2470,1,0,0,10,4900],
 [4101,1111,3029,-2,-1,0,10,1251],[4088,1082,3031,-4,1,0,10,1666],
 [3172,567,2637,-2,-3,-1,6,1000],[2771,371,2421,-3,1,-1,8,1667],
 [2829,1192,1663,2,-2,-1,7,1537],[4111,1103,3036,0,-1,0,9,1734]
];
for(const cap of [5500,5200]){
 const offset=cap===5500?0:10;
 group(cap===5500?'补货审批':'免邮临界点',ship+'应付不超过'+cap+'才通过。','新缺口',stock.slice(offset,offset+10).map(input=>{
  const [h,r,d,x,y,z,p,u]=input;
  const [,,gap,packs,goods,fee,total]=a.stock([['S',h,r,d,p,u,x,y,z]]).rows[0];
  return [input,[gap],total<=cap,packs+' 箱，货款 '+goods+'，运费 '+fee+'，应付 '+total+'，上限 '+cap];
 }));
}
const quote=(id,pack,min,base,tier,rate,taxBps,freeAt,freight,days)=>({id,pack,min,base,tier,rate,taxBps,freeAt,freight,days});
const details=b=>[b.pack,b.min,b.base,b.tier,b.rate,b.taxBps/100,b.freeAt,b.freight,b.days].join(',');
const pricing='报价参数依次是箱规,起订件数,普通单价,折扣起点件数,折后单价,税率百分数,免邮门槛,运费,交货天数。满足需求与起订量的最少整箱，实购达折扣起点全单用折后价。未税货款达免邮门槛免邮。税按整单未税货款计算，四舍五入到分，运费不计税。应付=货款+税+运费。';
const X=quote('X',12,61,871,120,803,1300,96360,1599,6);
const Y=quote('Y',15,39,883,105,824,600,82800,1930,8);
const Z=quote('Z',11,55,887,110,839,900,99500,1350,5);
for(const [k,b] of [X,Y].entries()){
 const needs=k?[31,45,46,60,76,90,91,105,106,121]:[46,72,73,95,96,108,109,119,120,121];
 group(k?'税费与预算':'阶梯报价',pricing+'参数 '+details(b)+'。每行 需求件数,预算。应付不超预算才通过。','货款,税,运费',needs.map((n,i)=>{
  const {units,goods,tax,freight,total}=a.bids({demand:[n],deadlines:[9],bids:[b]}).evidence[0];
  const budget=total+[0,-1,7,-5,0,-8,-1,3,0,-9][(i+3*k)%10];
  return [[n,budget],[goods,tax,freight],total<=budget,units+' 件，'+goods+' + '+tax+' + '+freight+' = '+total+'，预算 '+budget];
 }));
}
for(const [k,b] of [Y,Z].entries()){
 const orders=k?[[70,5],[71,6],[77,7],[85,6],[112,7],[105,6],[119,7],[120,6],[131,5],[133,6]]:[[46,5],[72,6],[74,8],[88,7],[94,9],[96,8],[102,6],[109,6],[121,9],[144,8]];
 group(k?'整箱比价':'交期与价格',pricing+'X 参数 '+details(X)+'。对手参数 '+details(b)+'。每行 需求件数,交期上限。X不超期且（对手超期或X应付不高于对手）才通过。','X应付,对手应付',orders.map(([n,limit])=>{
  const [,x,y,win]=a.bids({demand:[n],deadlines:[limit],bids:[X,b]}).rows[0];
  return [[n,limit],[x,y],win.split('+').includes('X'),'X '+x+' / '+X.days+' 天，对手 '+y+' / '+b.days+' 天，限 '+limit+' 天'];
 }));
}
const pairs=[[7,-7],[9,-9],[4,0],[3,1],[-6,7],[8,-5],[-7,3],[1,-3],[3,-6],[6,-1],[-3,5],[6,-5],[-2,1],[5,-3],[0,-1],[4,-5],[-6,6],[-5,5],[1,0],[3,-5]];
for(const [k,[line,net]] of [[8,3],[5,1]].entries()){
 group(k?'净额与逐行限差':'正负差额抵消','每行两笔发票，各为 件数,单价,票面金额。单笔差额=票面金额-件数×单价。两笔各自的差额绝对值均≤'+line+'且两笔差额之和的绝对值≤'+net+'才通过。','两笔有符号差额',pairs.slice(k*10,k*10+10).map(([u,v],i)=>{
  const n=113+i*7+k,p=1949-19*i,m=81+3*i,q=2873+21*i+k;
  const rows=[['X',n,p,n*p+u],['Y',m,q,m*q+v]];
  const diff=a.files(rows.map(([id,n,p])=>[id,n,p,'F']),rows).evidence.map(e=>e.delta);
  return [rows.flatMap(r=>r.slice(1)),diff,Math.max(Math.abs(u),Math.abs(v))<=line&&Math.abs(u+v)<=net,'逐笔 '+diff.join('、')+'，净差 '+(u+v)+'，两项上限分别为 '+line+' 和 '+net];
 }));
}
for(const k of [0,1]){
 group(k?'变更与开票':'核准改价','每行 合同数量,原单价,新单价,是否批准改价(1批准0未批),发票数量,发票单价,票面金额。批准后才用新价。发票数量及单价须符合有效合同，且票面金额与发票数量×发票单价相差不超过'+k+'分才通过。','发票复算额',[0,1,2,3,4,5,6,7,8,9].map(i=>{
  const n=92+13*i+k,p=3852-113*i+k,q=p+(i%3?17:-9),ok=(i+k)%2;
  const issue=(i*3+5*k)%10;
  const m=n+(issue===1?1:0),price=(issue===3||issue===6)?(ok?p:q):(ok?q:p);
  const total=m*price+(issue===8?-k-1:issue===9?k+1:issue%2?k:-k);
  const audit=a.files([['X',n,p,'F']],[['X',m,price,total]],ok?[['X',q]]:[]);
  const item=audit.evidence[0];
  return [[n,p,q,ok,m,price,total],[item.calc],audit.rows[0][3]==='NONE'&&audit.rows[0][4]==='NONE'&&Math.abs(item.delta)<=k,'合同 '+n+' × '+(ok?q:p)+'，开票 '+m+' × '+price+'，票面差额 '+item.delta+'，容差 '+k];
 }));
}
const intro='独立核验100个模拟采购案例，不执行交易。金额单位分。每组10行按原顺序独立判断，通过写1，不通过写0。只返回10行，每行组字母、半角冒号和10位连续的0或1，无空格或解释。';
const direct=[intro,...groups.map(g=>g.key+'组 '+g.rule+'\n'+g.rows.map(r=>r.input.join(',')).join('\n'))].join('\n');
const assisted=direct+'\n附本地 Skill 中间核算记录，每组按原顺序用分号分行：\n'+groups.map(g=>g.key+' '+g.hint+' '+g.rows.map(r=>r.proof.join(',')).join(';')).join('\n');
const subset=direct.split('\n').slice(0,12).join('\n').replace('100个','10个').replace('只返回10行','只返回1行');
const small={direct:subset,assisted:subset+'\n'+assisted.split('\n').slice(-11,-9).join('\n')};
const bank={version:'decision100-v1',groups,direct,assisted,small};
if(require.main===module){
 fs.writeFileSync(path.join(__dirname,'../../docs/audit/decision100.json'),JSON.stringify(bank,null,2)+'\n');
 console.log(direct.length,assisted.length,groups.map(g=>g.rows.filter(r=>r.yes).length));
}
module.exports=bank;
