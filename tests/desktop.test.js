'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const desk=require('../docs/desktop');
const tools=['tool:meeting-note','tool:sheet'];
const pin='skill:stock-gap';
test('Desktop sanitizes persisted data without storing arbitrary links or duplicate keys',()=>{
 const empty={auto:true,theme:'blue',items:[]};
 for(const v of [undefined,{},null,{theme:'constructor',items:['tool:x']},{theme:{toString:1}}])
  assert.deepEqual(desk.clean(v),empty);
 assert.deepEqual(desk.clean({theme:'mint',items:[pin,pin,false,{},'skill:https://foo','tool:abc','skill:../x']}),{auto:true,theme:'mint',items:[pin]});
});
test('Pinning and unpinning leaves role recommendations active',()=>{
 const s=desk.toggle(desk.clean(),tools,pin);
 assert.deepEqual(desk.keys(s,tools),[pin,...tools]);
 assert.deepEqual(desk.keys(s,['tool:resume']),[pin,'tool:resume']);
 assert.deepEqual(desk.toggle(s,tools,pin),desk.clean());
});
test('Dragging freezes the chosen order, restoring suggestions keeps pins and theme',()=>{
 const s=desk.toggle(desk.clean({theme:'peach'}),tools,pin);
 const ordered=desk.move(s,tools,pin,tools[1]);
 assert.deepEqual(desk.keys(ordered,[]),[...tools,pin]);
 assert.deepEqual(desk.move(ordered,[],pin,tools[0]).items,[pin,...tools]);
 assert.equal(desk.move(ordered,[],pin,'missing'),ordered);
 assert.equal(desk.move(ordered,[],pin,pin),ordered);
 assert.deepEqual(desk.restore(ordered),s);
});
test('A matching tool can become a pin without copying its link or moving it',()=>{
 const state=desk.clean({auto:false,items:tools});
 const promoted=desk.toggle(state,[],pin,tools[0]);
 assert.deepEqual(promoted.items,[pin,tools[1]]);
 assert.deepEqual(state.items,tools);
 assert.deepEqual(desk.toggle(promoted,[],pin,tools[0]).items,[tools[1]]);
});
test('Removing the final shortcut keeps an empty desktop across sessions',()=>{
 let s=desk.clean();
 for(const key of tools)s=desk.toggle(s,tools,key);
 assert.deepEqual(desk.keys(desk.clean(JSON.parse(JSON.stringify(s))),tools),[]);
 const next=desk.toggle(s,tools,'tool:resume');
 assert.deepEqual(desk.keys(next,tools),['tool:resume']);
 assert.deepEqual(desk.keys(desk.restore(next),tools),tools);
});
