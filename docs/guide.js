'use strict';
for(const a of document.querySelectorAll('.dl'))a.download='';
const zh=document.documentElement.lang.startsWith('zh');
for(const btn of document.querySelectorAll('[data-copy]')){
 btn.onclick=async()=>{
   const text=btn.dataset.copy==='url'?document.querySelector('link[rel=canonical]').href:document.getElementById(btn.dataset.copy).textContent;
   const label=btn.textContent;
   try{await navigator.clipboard.writeText(text);btn.textContent=zh?'已复制 ✓':'Copied ✓'}
   catch{window.prompt(zh?'请手动复制':'Copy manually',text)}
   setTimeout(()=>btn.textContent=label,1600);
 };
}
