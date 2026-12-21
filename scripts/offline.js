'use strict';
// Standalone directory. Contains metadata only. It never loads third-party scripts.
const fs=require('node:fs'),path=require('node:path');
const Atlas=require('../docs/atlas');
const base=[...require('../docs/catalog'),...require('../docs/discovery.json').skills];
const extras=Atlas.expand(require('../docs/data/atlas.json'),base);
const rows=[...base,...extras.filter(x=>!x.food)].map(x=>[x.id,x.title,x.terms,Atlas.topics[x.group][1],Atlas.url(x),x.repo]);
if(!process.argv[2]||rows.length<1000||rows.some(x=>!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/blob\/[\da-f]{40}\//.test(x[4])))throw Error('Check source paths, skill count and output folder');
const target=path.resolve(process.argv[2]);
fs.mkdirSync(target,{recursive:true});
const file=`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'">
<title>WorkSkills AI · 离线技能库 · Offline directory</title><style>
*{box-sizing:border-box}body{background:#f6f5fe;color:#252142;font:16px/1.6 system-ui,sans-serif;margin:5vh auto;width:min(94%,900px)}
h1{letter-spacing:-1px}input{width:100%;padding:15px;font:inherit;border-radius:14px;border:1px solid #c6c1dc}
a{color:#5637bb;text-decoration:none}ol{padding:0;list-style:none}li{margin:10px 0;background:white;padding:14px 20px;border-radius:14px;overflow-wrap:anywhere}
small{display:block;color:#5f587b}button{padding:10px 20px;border:0;background:#5d3cce;color:white;border-radius:10px;font:inherit;cursor:pointer}
</style><h1>WorkSkills AI · ${rows.length} Skills</h1>
<p>离线搜索 · 打开源文件需联网。安装前请检查权限。<br>Search offline. Source links need internet. Review before installing.</p>
<input type="search" id="search" aria-label="搜索 Search" placeholder="动漫 / resume / 数据分析" autocomplete="off">
<p id="count" role="status"></p><ol id="results"></ol><button id="more">更多 / More</button>
<p><a href="https://jiuerni.github.io/workskills-ai/zh/join/">免费试用和反馈</a> · <a href="https://jiuerni.github.io/workskills-ai/en/join/">Try a tool and give feedback</a></p>
<script>
const rows=${JSON.stringify(rows).replaceAll('<','\\u003c')};
const get=id=>document.getElementById(id);
let limit=30;
function draw(){
 const terms=get('search').value.toLowerCase().trim().split(/\\s+/);
 const list=rows.filter(x=>terms.every(t=>x.join(' ').toLowerCase().includes(t)));
 const parent=get('results');parent.replaceChildren();
 get('count').textContent=list.length+' / '+rows.length;get('more').hidden=list.length<=limit;
 for(const [id,title,,topic,url,repo] of list.slice(0,limit)){
  const row=document.createElement('li'),a=document.createElement('a'),b=document.createElement('small');
  a.href=url;a.target='_blank';a.rel='noreferrer';a.textContent=title.replace('|',' · ')+' ↗';
  b.textContent=topic.replace('|',' · ')+' / '+repo+' / '+id;row.append(a,b);parent.append(row);
 }
}
get('search').oninput=()=>{limit=30;draw()};get('more').onclick=()=>{limit+=30;draw()};draw();
</script></html>`;
fs.writeFileSync(path.join(target,'workskills-offline.html'),file);
const csv=[['id','English','中文','repo','source'],...rows.map(([id,label,,,url,repo])=>[id,...label.split('|'),repo,url])];
const field=s=>{if(/^[=+@-]/.test(s.trim()))throw Error('Check CSV');return '"'+s.replaceAll('"','""')+'"'};
fs.writeFileSync(path.join(target,'workskills.csv'),'\ufeff'+csv.map(row=>row.map(field).join(',')).join('\r\n')+'\r\n');
console.log(rows.length+' skill references');
