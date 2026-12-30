import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
import {buildContext,scoreCard} from './merged-api.mjs';
import {liveCampaign,readLiveDuel,liveHint,installLiveCoach,liveFeedbackSummary,liveFeedbackExport} from './merged-api.mjs';
const base=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json'));
const lookup=name=>base.cards.find(c=>c.name===name);
const skeleton=(options={})=>`<html lang="en"><body><main id="app"><div class="duel"><aside class="inspection"><h3>${options.inspected||'Chronomaly Crystal Skull'}</h3></aside><section class="duel-main"><div class="lpbar"><div class="life"><strong>8000</strong><span>Trey</span></div><div class="turn">TURN<b>2</b></div><div class="life enemy"><span>CPU</span><strong>3500</strong></div></div><div class="field-wrap"><div class="enemy-hand"><button data-inspect="99999999" data-preview="99999999"><img alt="OPPONENT HIDDEN SENTINEL"></button></div><img class="field-character ${options.enemyTurn?'fx-turn':''}"><img class="field-character own ${options.enemyTurn?'':'fx-turn'}"><div class="mat">${options.zones||''}<div class="phases"><button data-phase="4" class="${options.battle?'':'active'}" disabled>MP1</button><button data-phase="8" class="${options.battle?'active':''}" ${options.enemyTurn?'disabled':''}>BP</button><button data-phase="512" ${options.enemyTurn?'disabled':''}>EP</button></div></div></div>${options.prompt||''}<div class="hand">${options.hand||''}</div><div class="duel-tools duel-tools-left"><div class="active-relic-strip"><button data-relic="ancient" aria-label="Ancient Excavation: change Level"><img alt=""></button></div></div><div class="duel-tools duel-tools-right"><button data-do="log">Log</button><button data-do="duel-options">Options</button>${options.online?'<span class="duel-room-code">ROOM</span>':''}</div></section></div></main>${options.pop||''}</body></html>`;
function hand(c,extra=''){return `<button data-hand="0" data-code="${c.id}" data-preview="${c.id}" data-frame="effect" ${extra}><img alt="${c.name}"></button>`;}
function zone(c,side,loc=4,extra='',frame=true){return `<button class="zone ${side?'enemy':''} ${extra}" data-zone="${side},${loc},0" data-code="${c.id}" data-preview="${c.id}" ${frame?'data-frame="effect"':''}><img alt="${c.name}"><span class="power"><b data-stat="attack">1800</b>/<b data-stat="defense">1500</b></span></button>`;}
function candidate(c){return `<button class="cardbtn" data-target="1" data-preview="${c.id}"><img alt=""><small class="card-place">Deck</small><span>${c.name}</span></button>`;}
const skull=lookup('Chronomaly Crystal Skull'),nebra=lookup('Chronomaly Nebra Disk'),bones=lookup('Chronomaly Crystal Bones'),moai=lookup('Chronomaly Moai'),gordian=lookup('Chronomaly Gordian Knot'),tula=lookup('Chronomaly Tula Guardian');
// Actual 0.2.71 vanilla content may not include ZEXAL cards. When absent,
// tests use exact public AIO fixture catalog merged in the same way as other tests.
import {execFileSync} from 'node:child_process';
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps(json.loads(z.read('cards/cards.json'))['add']))`,process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:30*1024*1024}));
const cards=[...base.cards,...aio];const byName=n=>cards.find(c=>c.name===n);
const S=skull||byName('Chronomaly Crystal Skull'),N=nebra||byName('Chronomaly Nebra Disk'),B=bones||byName('Chronomaly Crystal Bones'),M=moai||byName('Chronomaly Moai'),G=gordian||byName('Chronomaly Gordian Knot'),T=tula||byName('Chronomaly Tula Guardian');
assert.ok([S,N,B,M,G,T].every(Boolean));
const run={character:0,variant:0,started_at:1,round:0,loop:0,stage:'duel',duel:{},pool:[S.id,N.id,B.id,M.id,G.id,T.id],selected:[0,1,2,3,4,5],artifacts:[]};
const content={...base,cards,characters:[{name:'Trey',cards:[S.id,N.id,G.id]}]};const ctx=buildContext(run,content,{});ctx.getScore=(id)=>scoreCard(id,ctx,{location:'deck'});ctx.getGuide=()=>({});let screen='duel';
function fixture(o){const {document,window}=parseHTML(skeleton(o));globalThis.document=document;globalThis.CustomEvent=window.CustomEvent;globalThis.MutationObserver=window.MutationObserver;const api={options:{},screen:()=>screen,state:()=>({run}),content:()=>content};return {document,window,api,root:document.querySelector('#app > .duel')};}
test('campaign guard requires solo active run and exact native layout; excludes replay/watch/online',()=>{
 const {document,api}=fixture({});assert.ok(liveCampaign(api,document));
 for(const r of [{...run,sandbox:true},{...run,history_mode:'tag'},{...run,selected:[]},{...run,duel:null},{...run,stage:'shop'},{...run,started_at:null}])assert.equal(liveCampaign({...api,state:()=>({run:r})},document),null);
 assert.equal(liveCampaign({...api,screen:()=> 'replay'},document),null);
 assert.equal(liveCampaign(api,fixture({online:true}).document),null);
});
test('opponent hidden card id/name and enemy hand never enter view; faceup field and current stats are visible',()=>{
 const unknown={id:99999999,name:'OPPONENT HIDDEN SENTINEL'};
 const {root,document}=fixture({hand:hand(S),zones:zone(N,0)+zone(unknown,1,4,'defense',false)+zone(M,1,4,'',true)});
 const v=readLiveDuel(root,ctx,document);
 assert.equal(v.hand[0].id,S.id);assert.equal(v.own[0].atk,1800);assert.equal(v.enemyHidden,1);assert.equal(v.enemyMonsters,2);assert.equal(v.enemy[0].id,M.id);assert.doesNotMatch(JSON.stringify(v),/99999999|OPPONENT HIDDEN SENTINEL/);
});
test('actual Chronomaly search prompt prefers a live engine target over Crystal Bones with populated own field',()=>{
 const prompt='<section class="prompt"><div class="pick-heading"><h3>Add 1 card to your hand</h3><small>Chronomaly Crystal Skull</small><b class="pick-count">0 / 1</b></div>'+candidate(B)+candidate(M)+candidate(G)+candidate(T)+'</section>';
 const {root,document}=fixture({hand:hand(T),zones:zone(N,0)+zone(M,1),prompt});
 const v=readLiveDuel(root,ctx,document),h=liveHint(v,ctx,'it');
 assert.equal(h.rule,'search-target');assert.notEqual(h.cardId,B.id);assert.equal(h.kind,'offered');assert.ok(v.prompt.targets.some(c=>c.id===h.cardId));
});
test('Crystal Bones conditional access only on empty own Monster Zone, not own facedown monster',()=>{
 const a=fixture({hand:hand(B),zones:zone(M,1)});assert.equal(liveHint(readLiveDuel(a.root,ctx,a.document),ctx).rule,'chronomaly-bones');
 const b=fixture({hand:hand(B),zones:zone(N,0,4,'defense',false)+zone(M,1)});assert.notEqual(liveHint(readLiveDuel(b.root,ctx,b.document),ctx).rule,'chronomaly-bones');
});
test('native action menu shows actual chosen card and avoids claiming a legal Normal without native offer',()=>{
 const a=fixture({hand:hand(S),zones:zone(N,0),inspected:S.name,pop:'<div class="action-pop"><button data-act="1:5">Activate</button><button>Cancel</button></div>'});
 const h=liveHint(readLiveDuel(a.root,ctx,a.document),ctx);assert.equal(h.kind,'offered');assert.equal(h.rule,'open-search-effect');
 const b=fixture({hand:hand(S),zones:zone(N,0)});
 assert.equal(liveHint(readLiveDuel(b.root,ctx,b.document),ctx).kind,'conditional');
});
test('opponent turn abstains; battle uses native attack indicator but no lethal claim',()=>{
 const a=fixture({enemyTurn:true,hand:hand(S)});assert.equal(liveHint(readLiveDuel(a.root,ctx,a.document),ctx).rule,'waiting');
 const b=fixture({battle:true,zones:zone(N,0,4,'can-attack')});const h=liveHint(readLiveDuel(b.root,ctx,b.document),ctx);assert.equal(h.rule,'attack-open-field');assert.match(h.reason,/no guaranteed lethal/i);
});
test('mandatory reaction handled, generic optional reaction does not blind-pass',()=>{
 const a=fixture({hand:hand(S,'class="reaction-available" aria-label="Activate Chronomaly Crystal Skull" data-reaction-forced'),prompt:'<div class="field-reaction" aria-label="Activate effect">Effect</div>'});
 assert.equal(liveHint(readLiveDuel(a.root,ctx,a.document),ctx).rule,'forced-reaction');
 const b=fixture({hand:hand(S,'class="reaction-available" aria-label="Activate Chronomaly Crystal Skull"'),prompt:'<div class="field-reaction" aria-label="Chain effect">Effect</div>'});
 assert.equal(liveHint(readLiveDuel(b.root,ctx,b.document),ctx).rule,'chain-check');
});
test('actual entry component inserts one Coach only, records voluntary feedback, clears on leaving duel; no native callback',()=>{
 const {document,window,api}=fixture({hand:hand(S),zones:zone(N,0)});let nativeClicks=0;document.querySelector('[data-do="duel-options"]').addEventListener('click',()=>nativeClicks++);
 const session={liveNotes:[]};const original=JSON.stringify(run);const ctl=installLiveCoach(api,()=>ctx,session,document);assert.ok(ctl);ctl.sync();ctl.sync();assert.equal(document.querySelectorAll('.dc-live-toggle').length,1);assert.equal(session.liveNotes.length,0);
 const click=e=>e.dispatchEvent(new window.Event('click',{bubbles:true}));click(document.querySelector('.dc-live-toggle'));assert.ok(document.querySelector('.dc-live-panel'));assert.equal(session.liveNotes.length,1);click(document.querySelector('[data-dc-feedback="helpful"]'));assert.equal(liveFeedbackSummary(session,ctx).useful,1);
 const envelope=liveFeedbackExport(session,ctx);assert.equal(envelope.records.length,1);assert.equal(envelope.context.deck,undefined);assert.equal(envelope.context.heldRelics,undefined);assert.equal(envelope.deckGroups[0].deck,undefined);assert.equal(envelope.deckGroups[0].characterIndex,undefined);assert.deepEqual(liveFeedbackExport(session,ctx,false,true).context.deck,ctx.deckIds);assert.equal(liveFeedbackExport(session,{...ctx,gameVersion:'/private/folder'}).context.version,'unknown');assert.equal(envelope.records[0].causal,false);assert.doesNotMatch(JSON.stringify(envelope),/runRef|stamp|responseIndex|opponent/);
 assert.equal(nativeClicks,0);assert.equal(JSON.stringify(run),original);screen='shop';ctl.sync();assert.equal(document.querySelector('.dc-live-toggle'),null);assert.equal(document.querySelector('.dc-live-panel'),null);screen='duel';ctl.dispose();
});
test('explicit visible target click is observed without preventing native input, no implied resolution',()=>{
 const prompt='<section class="prompt"><div class="pick-heading"><h3>Add 1 card to your hand</h3><b class="pick-count">0 / 1</b></div>'+candidate(M)+candidate(B)+'</section>';
 const {document,window,api}=fixture({zones:zone(N,0)+zone(M,1),prompt});
 const session={liveNotes:[]},ctl=installLiveCoach(api,()=>ctx,session,document);ctl.sync();
 const target=document.querySelector('[data-preview="'+M.id+'"][data-target]');let chosen=0;target.addEventListener('click',()=>chosen++);
 target.dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(session.liveNotes.length,0); // no hint requested
 document.querySelector('.dc-live-toggle').dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(session.liveNotes.length,1);
 target.dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(chosen,2);
 assert.equal(session.liveNotes[0].uiChoice?.kind,'target-click');assert.equal(session.liveNotes[0].uiChoice?.cardId,M.id);assert.equal(session.liveNotes[0].uiChoice?.resolutionKnown,false);
 assert.equal(liveFeedbackSummary(session,ctx).followed,1);
 ctl.dispose();
});
test('unknown version, wrong scope and missing native UI fail closed',()=>{
 const {document,api}=fixture({});assert.equal(liveCampaign({...api,content:()=>({version:'0.3.0'})},document),null);document.querySelector('.duel-tools-right').remove();assert.equal(liveCampaign(api,document),null);
});

test('generated main bundle mounts Coach in actual-style solo UI and opt-out hides it',async t=>{
 const {document,window,api}=fixture({hand:hand(S),zones:zone(N,0)});let touched=0;
 Object.assign(api,{options:{live_coach:true},mods:[],on(){},command(){touched++;throw Error('native command must not be used')},render(){touched++;throw Error('native render must not be used')}});
 const menu=document.createElement('div');menu.className='action-pop';
 menu.innerHTML='<button data-act="summon">Summon</button><button data-act="set">Set</button>';
 document.body.append(menu);
 const oldWidth=Object.getOwnPropertyDescriptor(window,'innerWidth');
 const oldHeight=Object.getOwnPropertyDescriptor(window,'innerHeight');
 t.after(()=>{
  for(const [key,descriptor] of [['innerWidth',oldWidth],['innerHeight',oldHeight]]){
   if(descriptor)Object.defineProperty(window,key,descriptor);else delete window[key];
  }
 });
 Object.assign(window,{innerWidth:1366,innerHeight:768});
 for(const node of document.querySelectorAll('.duel *')){
  node.getBoundingClientRect=()=>({left:10,right:110,top:10,bottom:38,width:100,height:28});
 }
 let left=426;
 const rect=(width,top)=>({left,right:left+width,top,bottom:top+28,width,height:28});
 menu.getBoundingClientRect=()=>rect(110,40);
 const [summon,set]=menu.querySelectorAll('button');
 summon.getBoundingClientRect=()=>rect(110,40);
 set.getBoundingClientRect=()=>rect(110,68);
 const code=readFileSync(new URL('../dist/codex/code/main.js',import.meta.url),'utf8');
 const mod=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));mod.default(api);
 await new Promise(r=>setTimeout(r,110));
 const button=document.querySelector('.dc-live-toggle');assert.ok(button);button.dispatchEvent(new window.Event('click',{bubbles:true}));assert.ok(document.querySelector('.dc-live-panel'));assert.match(document.querySelector('.dc-live-panel').textContent,/Chronomaly Crystal Skull/);assert.equal(touched,0);
 const panel=()=>document.querySelector('.dc-live-panel').textContent;
 const resize=async width=>{
  window.innerWidth=width;
  window.dispatchEvent(new window.Event('resize'));
  await new Promise(r=>setTimeout(r,110));
 };
 assert.match(panel(),/Summon/);
 await resize(390);
 assert.doesNotMatch(panel(),/\b(?:Summon|Set)\b/);
 left=10;
 set.getBoundingClientRect=()=>rect(0,68);
 await resize(390);
 assert.match(panel(),/Summon/);
 assert.doesNotMatch(panel(),/\bSet\b/);
 set.getBoundingClientRect=()=>rect(110,68);
 await resize(390);
 assert.match(panel(),/\bSet\b/);
 screen='shop';document.querySelector('#app').textContent='';await new Promise(r=>setTimeout(r,110));assert.equal(document.querySelector('.dc-live-panel'),null);screen='duel';
 const other=fixture({});assert.equal(installLiveCoach({...other.api,options:{live_coach:false}},()=>ctx,{liveNotes:[]},other.document),null);
});
test('native Extra and Grave action indicators guide pile access without reading concealed card identity',()=>{
 const {root,document}=fixture({zones:'<button class="zone pile summon-ready" data-pile="0,extra" data-preview="99999999"><img alt="HIDDEN PILE"><span class="count">8</span></button><button class="zone pile" data-pile="0,grave"><span class="count">3</span></button>'});
 const view=readLiveDuel(root,ctx,document);assert.equal(view.piles.extra.count,8);assert.equal(liveHint(view,ctx).rule,'extra-ready');assert.doesNotMatch(JSON.stringify(view),/99999999|HIDDEN PILE/);
 root.querySelector('[data-pile="0,extra"]').classList.remove('summon-ready');root.querySelector('[data-pile="0,grave"]').classList.add('summon-ready');assert.equal(liveHint(readLiveDuel(root,ctx,document),ctx).rule,'grave-ready');
});
