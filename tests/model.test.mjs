import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  CATEGORIES,OUTCOMES,TOTAL_KEYS,MAX_BATCH,parseBatch,allowedShares,partition,
  validateStreams,validateCatalogue,analyze,compare,cloneStreams
} from '../site/model.mjs';

const raw=JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url)));
const scenarios=validateCatalogue(raw);
const ids=Object.keys(CATEGORIES);
const pairs=[];
for(let r=0;r<=4;r++) for(let j=0;j<=4;j++) if(r+j<=4) pairs.push([r,j]);

// Independent complete groups plus explicit remainder table for quarter shares.
const partial=[
  [0,0,0,0],[0,0,0,0],[0,0,1,1],[0,0,1,2],[0,1,2,3]
];
function share(n,q) {
  const remainder=n%4;
  return ((n-remainder)/4)*q+partial[q][remainder];
}
function oracle(n,r,j) {
  const recover=share(n,r),reject=share(n,j),plannedHeld=share(n,4-r-j);
  const held=n-recover-reject;
  return {input:n,recover,reject,held,plannedHeld,carry:held-plannedHeld};
}
function pick(result) {
  return Object.fromEntries(TOTAL_KEYS.map(k=>[k,result[k]]));
}

test('all 1,815 valid batch/share combinations exact conservative integer oracle',()=>{
  let checks=0;
  for(let n=0;n<=MAX_BATCH;n++) for(const [r,j] of pairs) {
    const got=partition(n,r,j),want=oracle(n,r,j);
    assert.deepEqual(pick(got),want);
    assert.equal(got.conserved,true);
    assert.equal(got.recover+got.reject+got.held,n);
    assert.equal(got.plannedHeld+got.carry,got.held);
    assert.ok(got.carry>=0&&got.carry<=2);
    assert.ok(OUTCOMES.every(k=>Number.isInteger(got[k])&&got[k]>=0));
    checks++;
  }
  assert.equal(checks,1815);
});

test('all 1,210 overallocated batch/share combinations reject, legal companion options',()=>{
  let checks=0;
  for(let n=0;n<=MAX_BATCH;n++) for(let r=0;r<=4;r++) {
    for(let j=0;j<=4;j++) if(r+j>4) {
      assert.throws(()=>partition(n,r,j),/at most/);
      checks++;
    }
  }
  assert.equal(checks,1210);
  assert.deepEqual([0,1,2,3,4].map(allowedShares),[
    [0,1,2,3,4],[0,1,2,3],[0,1,2],[0,1],[0]
  ]);
});

test('50,625 four-stream share combinations via independent per-stream and aggregate oracle',()=>{
  let checks=0;
  const batches=[37,28,19,16];
  for(const a of pairs) for(const b of pairs) for(const c of pairs) for(const d of pairs) {
    const choices=[a,b,c,d];
    const streams=ids.map((id,i)=>({
      id,batch:batches[i],recover:choices[i][0],reject:choices[i][1]
    }));
    const want=batches.map((n,i)=>oracle(n,...choices[i]));
    const result=analyze(streams);
    assert.deepEqual(result.rows.map(pick),want);
    assert.deepEqual(result.totals,Object.fromEntries(
      TOTAL_KEYS.map(k=>[k,want.reduce((sum,row)=>sum+row[k],0)])));
    assert.equal(result.conserved,true);
    checks++;
  }
  assert.equal(checks,50625);
});

test('three original tray receipts and rounding carry exact known cases',()=>{
  assert.deepEqual(scenarios.map(s=>s.id),['odd','balanced','sparse']);
  const reports=scenarios.map(s=>analyze(s.streams));
  assert.deepEqual(reports[0].totals,{input:100,recover:43,reject:28,held:29,plannedHeld:26,carry:3});
  assert.deepEqual(reports[1].totals,{input:100,recover:48,reject:24,held:28,plannedHeld:24,carry:4});
  assert.deepEqual(reports[2].totals,{input:10,recover:1,reject:3,held:6,plannedHeld:4,carry:2});
  assert.deepEqual(pick(reports[0].rows[0]),{
    input:37,recover:18,reject:9,held:10,plannedHeld:9,carry:1
  });
  assert.deepEqual(pick(reports[0].rows[2]),{
    input:19,recover:4,reject:4,held:11,plannedHeld:9,carry:2
  });
  assert.equal(partition(1,2,2).held,1);
  assert.equal(partition(1,2,2).plannedHeld,0);
  assert.equal(partition(1,2,2).carry,1);
});

test('all nine fixed reference comparisons and delta conservation',()=>{
  const reports=scenarios.map(s=>analyze(s.streams));
  const known=[[100,43,28,29,26,3],[100,48,24,28,24,4],[10,1,3,6,4,2]];
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) {
    const c=compare(reports[i],reports[j]);
    assert.deepEqual(Object.values(c.delta),known[i].map((n,k)=>n-known[j][k]));
    assert.equal(c.sameInput,known[i][0]===known[j][0]);
    assert.equal(c.conserved,true);
  }
  const c=compare(reports[0],reports[1]);
  assert.deepEqual(c.delta,{input:0,recover:-5,reject:4,held:1,plannedHeld:2,carry:-1});
});

test('strict batch input, edited and zero tray, immutability and invalid bounds',()=>{
  for(const v of ['','-1','1.5','1e2','121',' 10','1000']) assert.throws(()=>parseBatch(v));
  for(const n of [0,1,7,120]) assert.equal(parseBatch(String(n)),n);
  assert.throws(()=>partition(121,1,1));
  assert.throws(()=>partition(1,1.5,1));
  assert.throws(()=>allowedShares(-1));
  const base=scenarios[0].streams;
  const edited=cloneStreams(base);
  edited[0].batch=41;
  const updated=analyze(edited);
  assert.deepEqual(updated.totals,{input:104,recover:45,reject:29,held:30,plannedHeld:27,carry:3});
  assert.equal(base[0].batch,37);
  const empty=analyze(edited.map(s=>({...s,batch:0})));
  assert.deepEqual(empty.totals,Object.fromEntries(TOTAL_KEYS.map(k=>[k,0])));
  assert.equal(empty.conserved,true);
});

test('malformed catalogue, unknown/missing streams and bad share values rejected',()=>{
  assert.throws(()=>validateCatalogue({scenarios:[]}));
  assert.throws(()=>validateStreams([]));
  assert.throws(()=>validateStreams([...scenarios[0].streams].reverse()));
  assert.throws(()=>validateStreams([{...scenarios[0].streams[0],batch:'37'},
    ...scenarios[0].streams.slice(1)]));
  assert.throws(()=>validateStreams([{...scenarios[0].streams[0],recover:3,reject:2},
    ...scenarios[0].streams.slice(1)]));
  assert.throws(()=>validateCatalogue({scenarios:[
    scenarios[0],scenarios[0],scenarios[2]
  ]}));
});

test('exact canonical, CSP and content-derived asset references',()=>{
  const read=p=>fs.readFileSync(new URL('../site/'+p,import.meta.url));
  const html=read('index.html').toString(),app=read('app.mjs').toString();
  const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex').slice(0,12);
  const links=[...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(links.length,1);
  assert.equal(links[0][1],'https://brajesh31-dev.github.io/loop-foundry-ledger/');
  assert.match(html,/default-src 'none'/);
  for(const p of ['style.css','foundry.svg','app.mjs']) assert.ok(html.includes('./'+p+'?v='+hash(p)));
  for(const p of ['model.mjs','catalogue.json']) assert.ok(app.includes('./'+p+'?v='+hash(p)));
});
