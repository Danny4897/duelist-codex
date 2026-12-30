import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
import {learnCreate,learnClear,learnCurrent,learnImportRecords,learnMerge,learnPreferences,learnSummary,learnComparisons,learnPrioritize,learnExport} from './merged-api.mjs';
const hash=n=>n.toString(16).padStart(64,'0');
const native={format:'ygo-replay',version:1,players:'pve',core:'ocgcore-wasm-0.1.2',build:'0.2.72',start:[[101,102],[987654321],8000,4000,5,1234,[103],[],'error("NEVER EXECUTE")',5,null,2],responses:[{secret:'private secret'}],ended:true,meta:{account:'hidden-account'}};
const corpus=records=>({schema:'codex-private-replay-corpus',schemaVersion:1,records:records.map((replay,i)=>({recordHash:hash(i+1),sourceSha256:hash(i+10),signal:{group:'private-run',opponent:987654321},replay}))});
const run={recordType:'run',evidenceKind:'observed',competitiveEligible:false,id:'private-id',runKey:'private-run',outcome:'win',finalDeck:[101,102,103],timeline:[{duel:1,won:true,turns:17,lpBeforeHealing:4000,lpAfterHealing:8000,opponent:{name:'PRIVATE OPPONENT'}}],stats:{monsters_summoned:10,cards_activated:9},provenance:{captureVersion:'0.2.72',source:'campaign-run-history'}};
const duel={recordType:'duel',evidenceKind:'observed',competitiveEligible:false,sourceDuelId:'secret-duel',runKey:'private-run',versionAtDuel:'0.2.72',mode:'solo',outcome:'loss',metrics:{summons:0,turns:4},setup:null};
const archive=records=>({source:'ygord',mod:'run-chronicles',kind:'campaign-chronicles',schemaVersion:1,records});
const current={gameVersion:'0.2.72',modVersion:'1.4.0',core:'test-engine',format:'solo-campaign',pilot:'deterministic',pilotVersion:'pilot-1',deck:{main:[101,102,104],extra:[103],ordered:true},mods:[{id:'duelist-codex',version:'1.4.0',order:0}],relics:['rder_5d_06'],curses:[],rules:{campaign:4,deck:{cards:{},listed:{forbidden:11,limited:0,semi_limited:0}}}};
const external=(n,scenario,deck,outcome,overrides={})=>({sourceReplayDigest:hash(n),scenarioDigest:hash(scenario),verifier:{engine:'ygord-native',version:'v1',completed:true,errors:0,legalReplay:true,expectedResponses:8,replayedResponses:8},context:{...current,deck,...overrides},result:{outcome,metrics:{turns:4,recoveries:1}},ownEvents:[{turn:1,responseIndex:0,cardId:deck.main[0],kind:'summon'}]});
const report=records=>({schemaVersion:1,kind:'codex-learn-native-report',records});
const variant={...current.deck,main:[101,105,104]};
const pairRows=(n=4)=>Array.from({length:n},(_,i)=>[external(i+1,100+i,current.deck,i<3?'loss':'win'),external(i+10,100+i,variant,'win')]).flat();
const proposal=(remove,add,points)=>({kind:'swap',section:'main',remove:{cardId:remove},add:{cardId:add},points});
const plan={state:'review',proposals:[proposal(104,106,9),proposal(102,105,8)],packages:[],trim:null};
const ctx={marks:{}};
function memoryStorage(){const values=new Map();return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k),values};}
test('native replays and local corpus consume metadata only, dedupe, preserve complete/partial and unknown mod eligibility',async()=>{
 const s=learnCreate(null),single=await learnImportRecords(native);assert.equal(single[0].kind,'native-metadata');assert.equal(single[0].modded,null);
 const partial={...native,ended:false,responses:[{type:1,action:1}]};const rows=await learnImportRecords(corpus([native,partial]));assert.equal(rows.length,2);
 learnMerge(s,single);assert.deepEqual(learnMerge(s,rows),{added:1,duplicate:1,conflict:0,evicted:0});
 const counts=learnSummary(s).counts;assert.equal(counts.nativeMetadata,2);assert.equal(counts.endedReplayMetadata,1);assert.equal(counts.partialReplayMetadata,1);
 assert.doesNotMatch(JSON.stringify(s.records),/987654321|NEVER EXECUTE|private secret|hidden-account|private-run/);assert.equal(learnComparisons(s,current).length,0);
 await assert.rejects(learnImportRecords({...native,players:'pvp'}));await assert.rejects(learnImportRecords({...corpus([native]),records:[{replay:native}]}));
});
test('Run Chronicles run final-only and per-duel context stay distinct, no card causality',async()=>{
 const s=learnCreate(null),records=await learnImportRecords(archive([run,duel]));assert.equal(records.length,2);assert.equal(records[0].deck,undefined);assert.equal(records[0].deckCount,3);assert.equal(records[0].timeline[0].turns,17);
 assert.doesNotMatch(JSON.stringify(records),/private-run|private-id|PRIVATE OPPONENT|secret-duel/);
 assert.equal(learnMerge(s,records).added,2);assert.equal(learnMerge(s,records).duplicate,2);
 const summary=learnSummary(s);assert.deepEqual(summary.notes,['review-long-or-damaged-duel','review-opening-access']);assert.equal(summary.counts.observedRuns,1);assert.equal(summary.counts.observedDuels,1);assert.equal(learnPrioritize(plan,ctx,s,current),plan);
});
test('explicit opt-in with sufficiently matched complete reported pairs reorders only an existing static swap',async()=>{
 const s=learnCreate(null);learnMerge(s,await learnImportRecords(report(pairRows())));assert.equal(learnPrioritize(plan,ctx,s,current),plan);
 learnPreferences(s,{prioritize:true});const comparisons=learnComparisons(s,current);assert.equal(comparisons.length,1);assert.equal(comparisons[0].qualified,true);assert.equal(comparisons[0].pairs,4);assert.equal(comparisons[0].better,3);assert.equal(comparisons[0].evidence,'external-report-not-replayed');
 const changed=learnPrioritize(plan,ctx,s,current);assert.equal(changed.proposals[0],plan.proposals[1]);assert.equal(changed.proposals[0].points,8);assert.equal(changed.learning.changed,true);assert.equal(changed.learning.boost,2);assert.equal(plan.proposals[0].add.cardId,106);assert.equal(changed.learning.competitiveEligible,false);
 assert.equal(learnPrioritize(plan,{marks:{102:1}},s,current),plan);assert.equal(learnPrioritize(plan,{marks:{105:-1}},s,current),plan);
 assert.equal(learnPrioritize({...plan,trim:{kind:'trim'}},ctx,s,current).learning,undefined);
 assert.equal(learnPrioritize({proposals:[proposal(102,106,9)]},ctx,s,current).learning,undefined);
 assert.equal(learnPrioritize({proposals:[proposal(104,106,15),proposal(102,105,8)]},ctx,s,current).learning,undefined);
 learnPreferences(s,{prioritize:false});assert.equal(learnPrioritize(plan,ctx,s,current),plan);
});
test('abstain on sparse, duplicate scenario conflict, mixed versions/rules/relics/pilots, order changes',async()=>{
 const s=learnCreate(null);learnPreferences(s,{prioritize:true});learnMerge(s,await learnImportRecords(report(pairRows(3))));assert.equal(learnPrioritize(plan,ctx,s,current),plan);
 const full=learnCreate(null);learnPreferences(full,{prioritize:true});learnMerge(full,await learnImportRecords(report(pairRows())));
 for(const c of [{...current,gameVersion:'0.2.71'},{...current,modVersion:'1.3.0'},{...current,mods:[{id:'duelist-codex',version:'1.3.2',order:0}]},{...current,relics:[]},{...current,curses:['curse']},{...current,rules:{...current.rules,campaign:8}},{...current,deck:{...current.deck,main:[102,101,104]}}])assert.equal(learnPrioritize(plan,ctx,full,c),plan);
 learnMerge(full,await learnImportRecords(report([external(99,100,variant,'loss')])));assert.equal(learnComparisons(full,current)[0].invalid,1);assert.equal(learnPrioritize(plan,ctx,full,current),plan);
 const mixed=learnCreate(null);const rows=pairRows().map((r,i)=>i%2===1?{...r,context:{...r.context,pilotVersion:'other-pilot'}}:r);learnMerge(mixed,await learnImportRecords(report(rows)));assert.equal(learnComparisons(mixed,current).length,0);
});
test('reject malformed report, incomplete replay proof, hidden/unowned events, and quarantine conflicting source hash',async()=>{
 const r=external(1,100,current.deck,'win');for(const bad of [{...r,sourceReplayDigest:'x'},{...r,verifier:{...r.verifier,replayedResponses:7}},{...r,context:{...r.context,mods:null}},{...r,context:{...r.context,deck:{...r.context.deck,ordered:false}}},{...r,ownEvents:[{turn:1,responseIndex:0,cardId:999,kind:'activate'}]}])await assert.rejects(learnImportRecords(report([bad])));
 const s=learnCreate(null);learnMerge(s,await learnImportRecords(report([r])));assert.equal(learnMerge(s,await learnImportRecords(report([{...r,result:{outcome:'loss'}}]))).conflict,1);assert.equal(s.records.length,0);assert.equal(s.conflicts.length,1);assert.equal(learnMerge(s,await learnImportRecords(report([r]))).conflict,1);
});
test('opt-in local persistence, session fallback on quota, bounded records, clear and sanitized export consent',async()=>{
 const storage=memoryStorage(),s=learnCreate(storage);learnMerge(s,await learnImportRecords(native));assert.equal(storage.values.size,0);
 learnPreferences(s,{persist:true,prioritize:true});assert.equal(storage.values.size,1);assert.equal(s.storageStatus,'saved');const loaded=learnCreate(storage);assert.equal(loaded.records.length,1);assert.equal(loaded.prioritize,true);
 assert.throws(()=>learnExport(s,current));const summary=learnExport(s,current,{consented:true});assert.equal(summary.currentDeck,undefined);assert.doesNotMatch(JSON.stringify(summary),/private|sourceReplayDigest|scenarioDigest|1234|101|987654321/);
 assert.deepEqual(learnExport(s,current,{consented:true,includeDecks:true}).currentDeck,current.deck.ordered?{main:current.deck.main,extra:current.deck.extra}:null);
 const fail=learnCreate({getItem(){return null;},setItem(){throw Error('quota');},removeItem(){}});learnPreferences(fail,{persist:true});learnMerge(fail,await learnImportRecords(native));assert.equal(fail.storageStatus,'session-fallback');assert.equal(fail.records.length,1);
 const records=Array.from({length:130},(_,i)=>({...s.records[0],key:hash(i+1)}));assert.equal(learnMerge(s,records).evicted,11);assert.equal(s.records.length,120);
 learnClear(s);assert.equal(s.records.length,0);assert.equal(s.prioritize,false);assert.equal(storage.values.size,0);
});
test('official generated main entry exposes collapsed Learn in native Lab, does not read archive until click',async()=>{
 const {window,document}=parseHTML('<html lang="it"><body><div id="root"></div></body></html>');globalThis.document=document;globalThis.CustomEvent=window.CustomEvent;const oldStorage=globalThis.localStorage;globalThis.localStorage=memoryStorage();
 try{let page,commands=0;const api={options:{},mods:[{id:'run-chronicles',version:'1.1.0'}],state:()=>({run:null}),content:()=>({}),on(){},page(p){if(p.id==='lab')page=p;},command:async(name)=>{commands++;assert.equal(name,'mod:run-chronicles:read');return {records:[run,duel]};}};
 const source=readFileSync(new URL('../dist/codex/code/main.js',import.meta.url),'utf8');const mod=await import('data:text/javascript;base64,'+Buffer.from(source+'\n// learn entry test').toString('base64'));mod.default(api);const root=document.querySelector('#root');page.render(root);
 const click=label=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===label);assert.ok(b,label);b.dispatchEvent(new window.Event('click',{bubbles:true}));};click('Analizza');assert.equal(commands,0);assert.ok(root.querySelector('.dc-learn'));assert.equal(Boolean(root.querySelector('.dc-learn').open),false);click('Importa Run Chronicles');for(let retry=0;retry<100&&!/\(2\)/.test(root.querySelector('.dc-learn summary')?.textContent||'');retry++)await new Promise(r=>setTimeout(r,20));assert.equal(commands,1);assert.match(root.querySelector('.dc-learn summary').textContent,/\(2\)/);assert.equal(globalThis.localStorage.values.size,0);assert.match(root.querySelector('.dc-learn').textContent,/Contesto completo non disponibile/);assert.equal(root.querySelector('.dc-learn .dc-lab-export').hidden,true);
 }finally{if(oldStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=oldStorage;}
});
test('native verifier report with missing campaign/pilot/mod context remains an external observation only',async()=>{
 const s=learnCreate(null);learnPreferences(s,{prioritize:true});const records=pairRows().map(r=>({...r,ownEvents:[{...r.ownEvents[0],responseIndex:-1}],context:{gameVersion:r.context.gameVersion,core:r.context.core,format:r.context.format,deck:r.context.deck}}));const rows=await learnImportRecords({schemaVersion:1,kind:'codex-learn-verified-trace',records});assert.ok(rows.every(r=>r.kind==='reported-verifier'&&r.evidence==='external-verifier-not-replayed-locally'));learnMerge(s,rows);assert.equal(learnSummary(s).counts.reportedVerifier,8);assert.equal(learnComparisons(s,current).length,0);assert.equal(learnPrioritize(plan,ctx,s,current),plan);
});
test('native actual runtime context refuses missing modifier dimensions; no unknown curse assumptions',()=>{
 const context={index:new Map([[101,{data:{type:1}}],[102,{data:{type:1}}],[104,{data:{type:1}}],[103,{data:{type:8193}}]]),deckIds:[101,102,104,103],relics:[{key:'rder_5d_06'}],gameVersion:'0.2.72',runtimeVersionVerified:true};
 const nativeRun={campaign_rules:4,deck_rules:{cards:{},listed:{forbidden:11,limited:0,semi_limited:0}},curses:[],challenge_level:0,boss_rules:0,reward_rules:1,cursed_artifacts:[],duel_curses:[],boss_cursed:[],boss_curse:null};const api={mods:current.mods};
 assert.ok(learnCurrent(context,nativeRun,api));assert.equal(learnCurrent(context,{...nativeRun,cursed_artifacts:undefined},api),null);assert.equal(learnCurrent(context,{...nativeRun,curses:undefined},api),null);assert.equal(learnCurrent(context,{...nativeRun,boss_curse:undefined},api),null);
});
test('native Lab accepts 100 user-selected raw replay files in one bounded operation',async()=>{
 const {window,document}=parseHTML('<html lang="en"><body><div id="root"></div></body></html>');globalThis.document=document;globalThis.CustomEvent=window.CustomEvent;const oldStorage=globalThis.localStorage;globalThis.localStorage=memoryStorage();
 try{let page;const api={options:{},mods:[],state:()=>({run:null}),content:()=>({}),on(){},page(p){if(p.id==='lab')page=p;},command(){throw Error('No automatic commands');}};
 const source=readFileSync(new URL('../dist/codex/code/main.js',import.meta.url),'utf8');const mod=await import('data:text/javascript;base64,'+Buffer.from(source+'\n// learn 100 files test').toString('base64'));mod.default(api);const root=document.querySelector('#root');page.render(root);
 const click=label=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===label);assert.ok(b,label);b.dispatchEvent(new window.Event('click',{bubbles:true}));};click('Review');const input=root.querySelector('.dc-learn input[type=file]');Object.defineProperty(input,'files',{value:Array.from({length:100},(_,i)=>new Blob([JSON.stringify({...native,start:native.start.map((x,j)=>j===5?i:x)})]))});click('Import to Learn');
 for(let t=0;t<100&&!root.querySelector('.dc-learn summary')?.textContent.endsWith('(100)');t++)await new Promise(r=>setTimeout(r,10));assert.match(root.querySelector('.dc-learn summary').textContent,/\(100\)/);assert.equal(globalThis.localStorage.values.size,0);
 }finally{if(oldStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=oldStorage;}
});

test('export groups untrusted version text as unknown, never exposes private path',async()=>{const s=learnCreate(null);const rows=await learnImportRecords(native);learnMerge(s,rows);learnMerge(s,[{...rows[0],key:hash(900),gameVersion:'/private/identifying-folder'},{...rows[0],key:hash(901),gameVersion:'user@example.invalid'}]);const x=learnExport(s,current,{consented:true});assert.deepEqual(x.summary.versions.map(v=>[v.version,v.nativeMetadata]),[['0.2.72',1],['unknown',2]]);assert.doesNotMatch(JSON.stringify(x),/identifying-folder|example.invalid/);});
