import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {COACH_LESSONS,coachHint} from './merged-api.mjs';
import {chroniclesReview,nativeReplayMetadata,readReviewFile,reviewObservations,reviewExport,linkReplayToObservations,loadChroniclesReadOnly,decisionTraceReview,decisionTraceExport} from './merged-api.mjs';
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
const ids={red:26118970,white:12213463,black:73580471};
const native={format:'ygo-replay',version:1,players:'pve',build:'0.2.71',start:[[ids.red,ids.white],[99999999],8000,4000,5,1234,[ids.black],[],'error("This must never run")',5,null,2],responses:[{secret:'Do not expose'}],ended:true};
const record={recordType:'duel',evidenceKind:'observed',competitiveEligible:false,sourceDuelId:'one',runKey:'100:2',character:{id:2},loadout:0,versionAtDuel:'0.2.71',mode:'solo',outcome:'loss',metrics:{summons:0,damage_taken:5000,turns:5},setup:{duelId:'one',runKey:'100:2',versionAtDuel:'0.2.71',source:'campaign-mobile-duel-start',deck:{main:[ids.red,ids.white],extra:[ids.black],ordered:true},relicsHeld:['gale'],curses:[],seed:1234,startLP:8000,openingDraw:5,masterRule:2}};
const wrap=records=>({source:'ygord',mod:'run-chronicles',schemaVersion:1,kind:'campaign-chronicles',records});
const context={index:new Map([[ids.red,{data:{type:1}}],[ids.white,{data:{type:1}}],[ids.black,{data:{type:8193}}]]),deckIds:[ids.white,ids.red,ids.black],relics:[{key:'gale'}],characterIndex:2,variant:0,gameVersion:'0.2.71',runtimeVersionVerified:true,runRef:'100'};
test('six practice scenarios prefer verified choice; no suggestion without premises or legal candidate',()=>{
 const expected=['red','other','keep','azusa','normal','etoile'];
 for(const [i,lesson] of COACH_LESSONS.entries()){
  const legalChoices=lesson.options.filter(x=>x.id!=='chanbara-blocked');
  assert.equal(coachHint({premises:lesson.premises,legalChoices}).choiceId,expected[i]);
  assert.equal(coachHint({premises:{goal:lesson.premises.goal},legalChoices}).status,'abstain');
  assert.equal(coachHint({premises:lesson.premises,legalChoices:legalChoices.filter(x=>x.id!==expected[i])}).status,'abstain');
 }
});
test('native replay metadata keeps only human side, no raw response, script or enemy cards; reject non-solo',()=>{
 const out=nativeReplayMetadata(native,0);
 assert.deepEqual(out.main,[ids.red,ids.white]);assert.equal(out.decisionRecordCount,1);assert.equal(out.evidenceKind,'metadata-only');assert.equal(out.competitiveEligible,false);
 const text=JSON.stringify(out);for(const needle of ['99999999','error(','secret','Do not expose'])assert.ok(!text.includes(needle));
 assert.throws(()=>nativeReplayMetadata(native,1));assert.throws(()=>nativeReplayMetadata({...native,players:'pvp'},0));assert.throws(()=>nativeReplayMetadata({...native,start:native.start.map((x,i)=>i===10?[]:x)},0));
});
test('gzip and plain local replay file intake, bounded size',async()=>{
 const gz=gzipSync(JSON.stringify(native)),plain=JSON.stringify(native);
 for(const contents of [gz,plain])assert.equal((await readReviewFile(new Blob([contents]))).format,'ygo-replay');
 await assert.rejects(readReviewFile(new Blob(['x'.repeat(5*1024*1024+1)])));
});
test('only observed exact run/deck/relic/version context produces review checks; no duplicate observations',()=>{
 const x=chroniclesReview(wrap([record,record,{...record,sourceDuelId:'unknown',setup:null},{...record,sourceDuelId:'two',setup:{...record.setup,duelId:'two',curses:['curse']}}]));
 assert.equal(x.records.length,3);assert.equal(x.skipped,1);
 const r=reviewObservations(x,context);assert.equal(r.matched.length,1);assert.equal(r.related.length,1);assert.equal(r.unlinked.length,1);
 assert.deepEqual(r.checks.map(x=>x.kind),['check-opening-access','check-interaction-and-recovery']);assert.ok(r.checks.every(x=>x.causal===false));
 assert.equal(reviewObservations(x,{...context,runtimeVersionVerified:false}).versionUnknown.length,1);
 assert.equal(reviewObservations(x,{...context,gameVersion:'0.2.70'}).checks.length,0);
 assert.equal(reviewObservations(x,{...context,relics:[{key:'wrong'}]}).checks.length,0);
 assert.equal(reviewObservations(x,{...context,deckIds:[ids.red,ids.black]}).checks.length,0);
 const exported=reviewExport(x,context);assert.equal(exported.competitiveEligible,false);assert.equal(exported.sample.sameRunCompositionAndHeldRelics,1);assert.doesNotMatch(JSON.stringify(exported),/100:2|sourceDuelId|opponentStartLP|responses/);
});
test('chronicles exact-order link is metadata only; duplicate or changed seed abstains',()=>{
 const r=nativeReplayMetadata(native,0),x=chroniclesReview(wrap([record]));
 assert.equal(linkReplayToObservations(r,x).status,'one-match');assert.equal(linkReplayToObservations(r,x).verifiedReplay,false);
 assert.equal(linkReplayToObservations({...r,main:[...r.main].reverse()},x).status,'unlinked');
 assert.equal(linkReplayToObservations({...r,setup:{...r.setup,seed:1235}},x).status,'unlinked');
 assert.equal(linkReplayToObservations(r,chroniclesReview(wrap([record,{...record,sourceDuelId:'two',setup:{...record.setup,duelId:'two'}}]))).status,'ambiguous');
});
test('optional Chronicles command read-only, strict version guard and no default side effect',async()=>{
 let commands=[];const api={mods:[{id:'run-chronicles',version:'1.1.0'}],command:async(...a)=>{commands.push(a);return{records:[record]}}};
 const out=await loadChroniclesReadOnly(api);assert.equal(out.records.length,1);assert.deepEqual(commands,[['mod:run-chronicles:read',{}]]);
 await assert.rejects(loadChroniclesReadOnly({...api,mods:[{id:'run-chronicles',version:'1.0.0'}]}));assert.equal(commands.length,1);
});
test('generated mod official page and shop Lab dialog: practice and review accessible, no API writes',async()=>{
 const {window,document}=parseHTML('<html lang="it"><body><section id="page"></section><div id="modal"></div><div id="shop"><div class="shop-reference-buttons"></div></div></body></html>');
 globalThis.document=document;globalThis.CustomEvent=window.CustomEvent;
 const source=readFileSync(new URL('../dist/codex/code/main.js',import.meta.url),'utf8');const mod=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 let page,shop,commands=0;const api={state:()=>({run:null}),content:()=>({}),options:{},mods:[{id:'run-chronicles',version:'1.1.0'}],on:(name,fn)=>{if(name==='shop')shop=fn;},page:p=>{if(p.id==='lab')page=p;},dialog:(t,html)=>{document.querySelector('#modal').innerHTML=html;},command:async(name)=>{commands++;assert.equal(name,'mod:run-chronicles:read');return{records:[record]}},go(){throw Error('navigate')},render(){throw Error('render game')}};
 mod.default(api);assert.equal(page.id,'lab');const root=document.querySelector('#page');page.render(root);assert.equal(commands,0);
 const click=label=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===label);assert.ok(b,label);b.dispatchEvent(new window.Event('click',{bubbles:true}));};
 click('Mostra suggerimento');assert.match(root.textContent,/CL1/);click('Prossimo scenario');assert.match(root.textContent,/Non consumare/);
 click('Analizza');assert.match(root.textContent,/Ancora nessun file/);assert.equal(commands,0);click('Leggi Run Chronicles');await new Promise(r=>setTimeout(r,5));assert.equal(commands,1);assert.match(root.textContent,/Cronologia osservata/);click('Costruisci');assert.match(root.textContent,/Nessuna run attiva/);
 document.dispatchEvent(new window.CustomEvent('duelist-codex:open-lab:v1'));assert.ok(document.querySelector('#modal .dc-lab-tabs'));assert.equal(commands,1);assert.ok(shop);
});
test('native engine replay and actual Chronicles export (opt-in local evidence)',{skip:!process.env.CODEX_COACH_REAL_REPLAY||!process.env.CODEX_COACH_REAL_CHRONICLES},async()=>{
 const raw=JSON.parse(readFileSync(process.env.CODEX_COACH_REAL_REPLAY,'utf8'));const compressed=gzipSync(JSON.stringify(raw));const r=nativeReplayMetadata(await readReviewFile(new Blob([compressed])),0);assert.equal(r.version,'0.2.71');assert.ok(r.ended);assert.ok(r.decisionRecordCount>0);assert.equal(r.main.length,30);
 const c=chroniclesReview(JSON.parse(readFileSync(process.env.CODEX_COACH_REAL_CHRONICLES,'utf8')));assert.equal(c.records.length,4);assert.equal(c.records.filter(x=>x.setup).length,3);assert.equal(c.records.at(-1).outcome,'loss');
});

test('native observations group repeated prompts by duel/turn/card, remove duplicate indices and preserve uncertainty',()=>{
 const raw={runtime:'0.2.71',results:[{evidenceKind:'verified-native-opportunities',competitiveEligible:false,trace:[
  {kind:'chain',forced:false,turn:2,responseIndex:0,legalCardIds:[123],declined:true,chosenCardId:null},
  {kind:'chain',forced:false,turn:2,responseIndex:1,legalCardIds:[123],declined:true,chosenCardId:null},
  {kind:'chain',forced:false,turn:2,responseIndex:1,legalCardIds:[123],declined:true,chosenCardId:null},
  {kind:'chain',forced:false,turn:3,responseIndex:2,legalCardIds:[123],declined:false,chosenCardId:123},
  {kind:'chain',forced:false,turn:3,responseIndex:3,legalCardIds:[456],declined:false,chosenCardId:null}
 ]}]};
 const t=decisionTraceReview(raw);assert.equal(t.windows,4);assert.equal(t.episodes,3);assert.equal(t.chosenEpisodes,1);assert.equal(t.unknown,1);assert.equal(t.unresolvedEpisodes,1);
 const x=decisionTraceExport(t);assert.equal(x.competitiveEligible,false);assert.ok(x.records.every(x=>x.causal===false));assert.doesNotMatch(JSON.stringify(x),/responseIndex/);
});
test('native lab evidence 291 reported prompts become 49 episodes',{skip:!process.env.CODEX_COACH_TRACE},()=>{
 const t=decisionTraceReview(JSON.parse(readFileSync(process.env.CODEX_COACH_TRACE,'utf8')));
 assert.equal(t.duels,10);assert.equal(t.windows,291);assert.equal(t.episodes,49);
});
