
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const a=require(process.argv[2]||'./codex-replay-intake.cjs');
const base={format:'ygo-replay',version:1,core:'ocgcore-wasm-0.1.2',build:'0.2.72',at:12345,players:'pve',start:[[123],[456],8000,8000,5,123,[789],[],'-- SHADOW_RUN_AI {"statRelics":[[{"art":"image.data","tag":"g","effect":"x"}]],"challengeLevel":0}',5,null,null],responses:[{type:1,action:0,index:null}],ended:true,meta:{started_at:70.5,character:7,opponent:9,loop:1,duel:1,account:'DO_NOT_COPY'}};
const raw=x=>Buffer.from(JSON.stringify(x));
const duplicate={...base,at:777,meta:{...base.meta,started_at:99},responses:[{index:null,action:0,type:1}]};
const email={...base,start:base.start.map((x,i)=>i===8?'-- personal@example.org':x)};
const invalid={...base,responses:[{type:1,places:[{location:0,sequence:1,player:0,user:'x'}]}]};
const badPlayer={...base,players:'someone'};
const partial={...base,ended:false,responses:[]};
const corpus=a.makeCorpus([{raw:raw(base)},{raw:raw(duplicate)},{raw:raw(email)},{raw:raw(invalid)},{raw:Buffer.from('bad')},{raw:raw(badPlayer)},{raw:raw(partial)}]);
assert.equal(corpus.counts.seen,7);assert.equal(corpus.counts.included,2);assert.equal(corpus.counts.excluded,5);assert.equal(corpus.counts.ended,1);
assert.deepEqual(corpus.excluded.map(x=>x.reason),['duplicate-sanitized-record','possible-private-script','invalid-response-fields','invalid-json','unsupported-player-mode']);
assert.equal(corpus.records[0].replay.at,0);assert.equal(corpus.records[0].signal.group,corpus.records[1].signal.group);assert.ok(!JSON.stringify(corpus).includes('DO_NOT_COPY'));assert.ok(!JSON.stringify(corpus).includes('image.data'));
assert.throws(()=>a.sanitize(raw({...base,players:'pvp'})),/unsupported-player-mode/);assert.equal(a.sanitize(raw({...base,players:'pvp'}),{allowPvp:true}).replay.players,'pvp');
console.log('PASS 7 synthetic inputs: 2 unique records, 5 correct exclusions, PVP opt-in only');

for(const value of [true,false])assert.equal(a.sanitize(raw({...base,modded:value})).replay.modded,value);
assert.ok(!Object.hasOwn(a.sanitize(raw(base)).replay,'modded'));assert.ok(!Object.hasOwn(a.sanitize(raw({...base,modded:'false'})).replay,'modded'));
console.log('PASS explicit true/false/absent/invalid modded metadata');
