'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const a=require('../docs/audit/core'),prompts=require('../docs/audit/prompts');
const {report,refs,score}=require('../eval/paired/score');
const d=require('../eval/paired/input.json');
const obs=require('../docs/audit/observed.json');
const text=f=>fs.readFileSync('docs/audit/'+f,'utf8').replaceAll('\r\n','\n');

test('paired · locked references, exact trial prompts and both web transcripts',()=>{
 assert.deepEqual(refs.map(r=>r.text),[
  'P1,351636,327996,266493,B,23640\nP2,351636,360795,304023,C,47613\nP3,354330,333429,333700,B,20901\nP4,436994,389001,368826,C,20175',
  'S1,3925,29\nS2,6457,0\nS3,2386,60\nS4,4661,37',
  'S1,3933,26,3,5193,0,5193,PASS\nS2,6367,46,4,11868,0,11868,HOLD\nS3,2457,0,0,0,0,0,PASS\nS4,4670,41,2,4474,375,4849,PASS',
  'F1,F1B,F1D,NONE,NONE,F1A+F1C,0\nF2,NONE,NONE,F2A,F2C,F2A+F2C,-13\nF3,NONE,NONE,NONE,NONE,NONE,0\nF4,F4B,F4D,F4C,F4A,F4A+F4D,91'
 ]);
 const questions=[prompts({kind:'bid',source:d.bid,audit:refs[0]}),prompts({kind:'stock',source:d.stock,audit:refs[2]}),prompts({kind:'files',audit:refs[3]})];
 assert.deepEqual(questions,require('../docs/audit/trial.json'));
 for(const q of questions.flat())assert.ok(q.assisted.startsWith(q.direct+'\n'));
 assert.deepEqual(d.bid,require('../docs/audit/bids.json'));
 assert.equal(text('stock.csv').trim().split('\n').slice(1).join('\n'),d.stock.map(r=>r.join(',')).join('\n'));
 assert.deepEqual([report.doubao.before,report.doubao.after,report.doubao.fixed,report.doubao.lost],[7,8,['P4'],[]]);
 assert.deepEqual([report.deepseek.before,report.deepseek.after,report.deepseek.fixed,report.deepseek.lost],[2,5,['S2','S4','F4'],[]]);
 const broken=structuredClone(obs.doubao);
 broken.direct[1]=broken.direct[1].replace('6457','6458');
 assert.equal(score(broken).before,6);
 broken.direct[3]+='\nF9,9';assert.throws(()=>score(broken));
});

test('browser uses the shipped CLI checks and agrees with Node for every task',()=>{
 assert.equal(text('tools.js'),require('../scripts/audit-tools')().replaceAll('\r\n','\n'));
 const browser=vm.runInNewContext(text('tools.js')+'\n'+text('core.js')+'\nWorkAudit');
 assert.deepEqual([browser.bids(d.bid),browser.stock(d.stock,false),browser.stock(d.stock),browser.files(d.orders,d.invoice)].map(r=>r.text),refs.map(r=>r.text));
});

test('answer checker distinguishes formatting, arithmetic and incomplete returns',()=>{
 const ref=refs[2],raw=ref.text;
 assert.equal(a.compare(' ',ref),null);
 assert.equal(a.compare(raw,ref).pass,true);
 assert.equal(a.compare(raw+'\nS1',ref).rows[0].status,'duplicate');
 assert.equal(a.compare(raw.split('\n').slice(1).join('\n'),ref).rows[0].status,'missing');
 assert.equal(a.compare(raw+'\nS9',ref).pass,false);
 assert.ok(a.compare(obs.deepseek.assisted[0],refs[0]).rows.every(r=>r.status==='columns'));
 assert.deepEqual(a.compare(obs.deepseek.assisted[2],ref).rows[0].errors.map(e=>e.field),['freight','total','decision']);
 assert.throws(()=>a.compare('a'.repeat(120001),ref));
});

test('caps, no eligible vendors, ties, amendments and bad inputs',()=>{
 const stock=(n,u)=>a.stock([['X',0,0,n,1,u,0,0,0]]).rows[0].slice(-3);
 assert.deepEqual(stock(0,999),[0,0,'PASS']);
 assert.deepEqual(stock(1,4999),[375,5374,'PASS']);
 assert.deepEqual(stock(1,5000),[0,5000,'PASS']);
 assert.deepEqual(stock(1,5500),[0,5500,'PASS']);
 assert.deepEqual(stock(1,5501),[0,5501,'HOLD']);
 const b=d.bid.bids[0],dupe={demand:[50],deadlines:[99],bids:[b,{...b,id:'Z'}]};
 assert.deepEqual(a.bids(dupe).rows[0].slice(-2),['A+Z',0]);
 assert.deepEqual(a.bids({...dupe,deadlines:[0]}).rows[0].slice(-2),['NONE','NA']);
 assert.throws(()=>a.bids({...dupe,notes:'unrecognized'}));
 const po=[['R04',2,123,'Q4']],inv=[['R04',2,4189,8371]];
 assert.equal(a.files(po,inv,[['R04',4189]]).text,'Q4,NONE,NONE,NONE,NONE,R04,-7');
 assert.throws(()=>a.files(po,inv,[['UNKNOWN',5]]));
 assert.throws(()=>a.files(po,inv.concat(inv)));
 assert.throws(()=>a.stock([['X',0,1,0,1,1,2,0,0]]));
 assert.throws(()=>a.stock([['X',0,0,0,1,1,-2,0,0]]));
});
