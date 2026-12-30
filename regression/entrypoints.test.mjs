import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const fixtureDir=process.env.YGORD_FIXTURE_DIR||fileURLToPath(new URL('../../../rogue-lab/',import.meta.url));
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
const base=JSON.parse(readFileSync(path.join(fixtureDir,'game/content.json')));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json']}))`,process.env.YGORD_AIO_FIXTURE_ZIP||path.join(fixtureDir,'aio-3.0.39.zip')],{maxBuffer:30*1024*1024}));
const all=[...base.cards,...aio['cards/cards.json'].add],lookup=name=>all.find(c=>c.name.toLowerCase()===name.toLowerCase());
const sting=lookup('Battlewasp - Sting the Poison'),pin=lookup('Battlewasp - Pin the Bullseye'),twin=lookup('Battlewasp - Twinbow the Attacker'),dart=lookup('Battlewasp - Dart the Hunter'),arbalest=lookup('Battlewasp - Arbalest the Rapidfire'),azusa=lookup('Battlewasp - Azusa the Ghost Bow'),reborn=lookup('Monster Reborn');
const cardIds=[sting,pin,twin,dart,arbalest,azusa,reborn].map(c=>c.id);
const content={...base,cards:[sting,pin,twin,dart,arbalest,azusa,reborn],characters:[aio['characters.json'].add.find(c=>c.name==='Shinji Weber')],packs:[{id:'P1',name:'Test Battlewasp pack',common:[arbalest.id,dart.id],rare:[azusa.id]}]};
// Actual released shop structure: data-shop-item is on product-art; native pack star is outside art.
const tile=(i,status='',star='')=>`<div class="shop-product ${status}">${star}<div class="product-art" data-shop-item="${i}"><img data-inspect="1"><span class="price-badge">${status==='sold'?'SOLD':'11'}</span><button class="purchase-check" ${status==='sold'?'disabled':''} data-do="select-purchase">Select</button></div></div>`;
const shop=`<div class="shop-compact">${tile(0)+tile(1)+tile(2)+tile(3,'sold')+tile(4,'','<span class="shop-pack-stars">★1</span>')+tile(5)}<div class="shop-reference-buttons"></div></div>`;
const deckTile=(card,i)=>`<button class="cardbtn" data-preview="${card.id}" data-pick="${i}"><img><span>${card.name}</span><i class="card-mark yes" data-card-mark="${card.id}">★</i></button>`;
const {document,window}=parseHTML(`<html lang="it"><body><div id="shop">${shop}</div><div class="draft-scroll"><section id="section"></section><div class="cardgrid">${deckTile(dart,3)+deckTile(arbalest,4)}</div></div><dialog id="modal"></dialog></body></html>`);
globalThis.document=document;globalThis.CustomEvent=window.CustomEvent;globalThis.Event=window.Event;globalThis.MutationObserver=window.MutationObserver;
const state={run:{character:0,variant:0,round:2,loop:0,started_at:1,pool:[sting.id,pin.id,twin.id,dart.id,arbalest.id],selected:[0,1,2],artifacts:['hive'],card_marks:{[dart.id]:1,[reborn.id]:-1},shop:[{kind:'single',id:dart.id},{kind:'single',id:arbalest.id},{kind:'single',id:reborn.id},{kind:'single',id:pin.id,sold:true},{kind:'pack',id:'P1'},{kind:'artifact',id:'gale',price:65}]},settings:{}};
const before=JSON.stringify(state);let shopHandler;let callbacks={};let nativePurchase=0;let nativeDeck=0;
const homePages={};const api={page:def=>homePages[def.id]=def,asset:path=>'/mod/'+path,on(name,fn){assert.equal(name,'shop');shopHandler=fn;},options:{native_affinity_auto:false},mods:[{id:'rd-complete-collection',version:'3.0.39'}],state:()=>state,content:()=>content,dialog(title,body){document.querySelector('#modal').innerHTML=body;},command(){throw new Error('Mod must not call commands');},go(){throw new Error('Mod must not navigate');},render(){throw new Error('Mod must not render game');}};
const mainSource=readFileSync(new URL('../dist/codex/code/main.js',import.meta.url),'utf8'),deckSource=readFileSync(new URL('../dist/codex/code/deck-builder.js',import.meta.url),'utf8');
const importGenerated=source=>import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const main=await importGenerated(mainSource),deck=await importGenerated(deckSource);
main.default(api);
const shopRoot=document.querySelector('#shop');shopRoot.querySelector('[data-do="select-purchase"]').addEventListener('click',()=>nativePurchase++);
const draw=()=>shopHandler({root:shopRoot,run:state.run,content,addButton(label,onclick){const b=document.createElement('button');b.textContent=label;b.onclick=onclick;shopRoot.querySelector('.shop-reference-buttons').append(b);return b;}});
function click(node){node.dispatchEvent(new window.Event('click',{bubbles:true}));}
const a=i=>shopRoot.querySelector(`[data-shop-item="${i}"]`);
test('official shop hook marks singles; dynamic badges stay distinct and sold items not suggested',()=>{
 draw();assert.equal(a(0).querySelector('.dc-player').textContent,'★');assert.ok(a(0).querySelector('.dc-conditional'));assert.ok(a(1).querySelector('.dc-suggested'));assert.equal(a(2).querySelector('.dc-avoid').textContent,'✕');assert.ok(!a(3).querySelector('.dc-suggested'));assert.ok(a(4).querySelector('.dc-pack-hint'));assert.equal(shopRoot.querySelectorAll('.shop-pack-stars').length,1);assert.equal(a(0).querySelector('.price-badge').textContent,'11');assert.equal(a(0).querySelector('.purchase-check').textContent,'Select');
 draw();assert.equal(a(0).querySelectorAll('[data-duelist-codex-badges]').length,1);assert.equal(shopRoot.querySelectorAll('.dc-shop-button').length,1);assert.equal(shopRoot.querySelectorAll('.dc-shop-news,.dc-shop-lab,.dc-shop-forge').length,0);assert.ok(a(5).closest('.shop-product').querySelector('[data-dc-relic-advice]'));click(a(0).querySelector('.purchase-check'));assert.equal(nativePurchase,1);assert.equal(JSON.stringify(state),before);
});
test('native Codex shop button opens detail and valid evidence export (Italian)',()=>{
 click(shopRoot.querySelector('.dc-shop-button'));const panel=document.querySelector('[data-dc-panel="shop"]');assert.ok(panel);assert.match(panel.textContent,/Tuo preferito/);assert.match(panel.textContent,/Consiglio Codex/);click(panel.querySelector('[data-dc-action="export"]'));const exported=JSON.parse(panel.querySelector('textarea').value);assert.equal(exported.kind,'card-advice');assert.ok(exported.records.some(x=>x.evidenceKind==='observed'&&x.cardId===dart.id));assert.ok(exported.records.some(x=>x.evidenceKind==='static-hypothesis'&&x.cardId===arbalest.id));assert.equal(exported.context.scope,'shop');assert.ok(panel.querySelector('.dc-relic-advice-list'));assert.ok(exported.records.some(x=>x.kind==='relic-advice'&&x.relicId==='gale'&&x.recommendation==='suggested'));assert.equal(exported.context.deckGuide.evidenceKind,'static-hypothesis');assert.ok(exported.records.some(x=>x.packId==='P1'));assert.equal(JSON.stringify(state),before);
});
test('official deck builder entry filter/sort/section and existing native marks coexist; rerender idempotent',()=>{
 const ctx={cards:()=>content.cards.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:state.run.pool[i]})),add(){throw new Error('Do not add')},remove(){throw new Error('Do not remove')}};
 deck.default({addButton(x){(callbacks.buttons??={})[x.id]=x;if(x.id==='codex-sort-toggle')callbacks.button=x},addTab(x){(callbacks.tabs??={})[x.id]=x},addSort(x){callbacks.sort=x},addSection(x){callbacks.section=x}});assert.ok(callbacks.tabs['codex-picks'].filter({id:dart.id},ctx));assert.ok(callbacks.tabs['codex-conditional'].filter({id:dart.id},ctx));assert.equal(callbacks.tabs['codex-picks'].filter({id:reborn.id},ctx),false);assert.ok(callbacks.sort.compare({id:dart.id},{id:reborn.id},ctx)<0);
 const root=document.querySelector('#section'),native=document.querySelector('.cardgrid [data-card-mark]');native.addEventListener('click',()=>nativeDeck++);callbacks.section.render(root,ctx);assert.ok(root.querySelector('.dc-deck-fold'));const dt=document.querySelector('.cardgrid [data-preview="'+dart.id+'"]');assert.equal(dt.querySelector('.card-mark').textContent,'★');assert.ok(dt.querySelector('.dc-conditional'));assert.ok(!dt.querySelector('.dc-player'));click(native);assert.equal(nativeDeck,1);root.textContent='';callbacks.section.render(root,ctx);assert.equal(dt.querySelectorAll('[data-duelist-codex-badges]').length,1);assert.equal(JSON.stringify(state),before);
});
test('virtual deck card receives advice when mounted after section render',async()=>{
 const grid=document.querySelector('.cardgrid');grid.insertAdjacentHTML('beforeend',deckTile(pin,6));await new Promise(r=>setTimeout(r,10));const t=grid.querySelector('[data-pick="6"]');assert.ok(t.querySelector('.dc-suggested')||t.querySelector('.dc-conditional'));assert.equal(t.querySelectorAll('[data-duelist-codex-badges]').length,1);
});
test('native Codex sort remains in the collection filter menu without a duplicate panel button',()=>{
 const select=document.createElement('select');select.dataset.draftSort='1';select.innerHTML='<option value="Default">Default</option><option value="mod:duelist-codex:codex-build-guide">Codex</option>';
 // Linkedom does not implement a writable select.value; exercise the browser contract explicitly.
 let current='Default';Object.defineProperty(select,'value',{get:()=>current,set:x=>{current=x;}});document.querySelector('.draft-scroll').append(select);let changes=[];select.addEventListener('change',()=>changes.push(select.value));
 assert.equal(document.querySelector('#section .dc-editor-sort'),null);assert.ok(select.querySelector('option[value="mod:duelist-codex:codex-build-guide"]'));select.value='mod:duelist-codex:codex-build-guide';select.dispatchEvent(new window.Event('change',{bubbles:true}));assert.deepEqual(changes,['mod:duelist-codex:codex-build-guide']);select.value='Default';select.dispatchEvent(new window.Event('change',{bubbles:true}));assert.deepEqual(changes,['mod:duelist-codex:codex-build-guide','Default']);assert.equal(JSON.stringify(state),before);
});
test('official route entry decorates only visible rewards, no hidden names or choices and idempotent',async()=>{
 const mod=await importGenerated(readFileSync(new URL('../dist/codex/code/opponent-select.js',import.meta.url),'utf8'));let decorator,section;
 mod.default({decorate:x=>decorator=x,addSection:x=>section=x});
 const page=document.createElement('div');page.className='route-page';page.innerHTML='<section><div id="path-panel"></div></section><div class="routes"><section data-encounter="999"><div class="shop-category"><b>WIND</b></div><button class="encounter-pack" data-pack="P1">Guaranteed</button><button data-do="start">Start</button></section><section data-encounter="998"><div class="shop-category" hidden><b>HIDDEN-REWARD</b></div><div class="opponent-curses"><button data-curse="no_specials" aria-label="No specials"></button></div><button data-do="start">Start</button></section></div>';document.body.append(page);const tiles=[...page.querySelectorAll('[data-encounter]')];
 const fixture=[{id:999,name:'SECRET ENEMY',revealed:false,reward:{category:'wind',pack:'P1',packName:'Test Battlewasp pack'}},{id:998,name:'HIDDEN ENEMY',revealed:false,reward:{category:'dark',label:'HIDDEN-REWARD',pack:'P2',packName:'SECRET PACK'}}];const ctx={run:{lp:9000,coins:300},choose(){throw new Error('No action')},reveal(){throw new Error('No reveal')}};
 let native=0;tiles[0].querySelector('[data-do="start"]').addEventListener('click',()=>native++);const root=page.querySelector('#path-panel');function routeDraw(){root.textContent='';tiles.forEach((t,i)=>decorator.card(t,fixture[i],ctx));section.render(root,ctx);}
 routeDraw();assert.equal(root.textContent,'');assert.equal(root.parentElement.hidden,true);assert.ok(tiles[0].querySelector('[data-do="start"] .dc-route-best'));assert.equal(section.where,'bottom');
 assert.doesNotMatch(page.querySelector('.dc-route-mark').title,/SECRET|HIDDEN/);assert.match(tiles[0].querySelector('.dc-route-mark').textContent,/★ \+/);
 routeDraw();assert.equal(page.querySelectorAll('.dc-route-hint').length,0);assert.equal(page.querySelectorAll('.dc-route-mark').length,2);click(tiles[0].querySelector('[data-do="start"]'));assert.equal(native,1);assert.equal(JSON.stringify(state),before);
});

test('actual generated balance panel and native balance sorting do not mutate a larger selected deck',()=>{
 const oldRun=state.run,oldCards=content.cards;
 const names=['Red-Eyes Black Dragon','Time Wizard','Malevolent Nuzzler','Gearfried the Iron Knight','Axe Raider','Pot of Greed','Dark Hole','Monster Reborn'];
 const more=names.map(lookup);assert.ok(more.every(Boolean));
 try{
  content.cards=[...oldCards,...more];const [red,time,equip,gear,axe,pot,hole,revive]=more;
  const pool=[red.id,red.id,time.id,time.id,equip.id,equip.id,equip.id,red.id,gear.id,axe.id,pot.id,hole.id,revive.id,axe.id];
  state.run={...oldRun,pool,selected:[0,1,2,3,4,5,6,7],artifacts:[],card_marks:{[gear.id]:-1}};
  const sorts={};let section;deck.default({addButton(){},addTab(){},addSort(x){sorts[x.id]=x},addSection(x){section=x}});
  assert.ok(sorts['codex-balance']);assert.ok(sorts['codex-balance'].compare({id:axe.id},{id:gear.id})<0);
  const root=document.querySelector('#section');root.textContent='';const snapshot=JSON.stringify(state);
  section.render(root,{cards:()=>more.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:pool[i]}))});
  const panel=root.querySelector('.dc-balance');assert.ok(panel);assert.match(panel.textContent,/Bilanciamento/);assert.match(panel.textContent,/Corpi giocabili/);assert.match(panel.textContent,/Axe Raider/);assert.doesNotMatch(panel.textContent,/Gearfried the Iron Knight/);assert.equal(JSON.stringify(state),snapshot);
 }finally{state.run=oldRun;content.cards=oldCards;}
});

test('new native sort pass reads updated selection synchronously and live guide omits exhausted copies',()=>{
 const oldRun=state.run,oldCards=content.cards,oldChars=content.characters;
 const names=['Junk Synchron','Quillbolt Hedgehog','Tuning','Junk Warrior','Doppelwarrior','Effect Veiler','Turbo Booster','Forbidden Chalice','Graceful Revival','Blade Bounzer','Jet Synchron','Road Synchron'];
 const more=names.map(lookup);assert.ok(more.every(Boolean));
 try{
  content.cards=[...oldCards,...more];content.characters=[aio['characters.json'].add.find(c=>c.name==='Yusei Fudo')];
  const [junk,quill,tuning]=more;
  const pool=[junk.id,junk.id,quill.id,quill.id,...more.slice(2).map(c=>c.id)];
  state.run={...oldRun,pool,selected:[],artifacts:[],card_marks:{}};
  const sorts={};let section;deck.default({addButton(){},addTab(){},addSort(x){sorts[x.id]=x},addSection(x){section=x}});
  const beforeCtx={},q={id:quill.id},j={id:junk.id};const first=sorts['codex-balance'].compare(q,j,beforeCtx);
  state.run.selected=[0,1];
  const second=sorts['codex-balance'].compare(q,j,{});assert.ok(sorts['codex-build-guide']);assert.ok(sorts['codex-build-guide'].compare(q,j,{})<0);
  assert.ok(first>0,'without selected Tuners, Junk should come first');assert.ok(second<0,'new native pass must prioritize non-Tuner complement');
  const root=document.querySelector('#section');root.textContent='';const snapshot=JSON.stringify(state);
  const ctx={cards:()=>more.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:pool[i]}))};
  section.render(root,ctx);assert.match(root.querySelector('.dc-live-guide').textContent,/Prossima carta/);assert.match(root.querySelector('.dc-live-guide').textContent,/Quillbolt Hedgehog/);assert.equal(JSON.stringify(state),snapshot);
  state.run.selected=[0,1,2,3];root.textContent='';section.render(root,ctx);
  assert.doesNotMatch(root.querySelector('.dc-live-guide').textContent,/Quillbolt Hedgehog ×/);
  assert.match(root.querySelector('.dc-live-guide').textContent,/Junk Synchron \+ Quillbolt Hedgehog → Junk Warrior/);
 }finally{state.run=oldRun;content.cards=oldCards;content.characters=oldChars;}
});

test('split collection cache invalidated exactly once per changed selection via native redraw',async()=>{
 const oldRun=state.run,oldCards=content.cards,oldChars=content.characters;
 const more=['Junk Synchron','Quillbolt Hedgehog','Tuning','Junk Warrior','Doppelwarrior','Effect Veiler','Turbo Booster','Forbidden Chalice','Graceful Revival','Blade Bounzer','Jet Synchron','Road Synchron','T.G. Striker'].map(lookup);
 assert.ok(more.every(Boolean));
 const select=document.querySelector('[data-draft-sort]'),oldSort=select.value;
 try{
  select.value='mod:duelist-codex:codex-build-guide';
  content.cards=[...oldCards,...more];content.characters=[aio['characters.json'].add.find(c=>c.name==='Yusei Fudo')];
  const [junk,quill]=more;const pool=[junk.id,junk.id,quill.id,quill.id,...more.slice(2).map(c=>c.id)];
  state.run={...oldRun,pool,selected:[0,1],artifacts:[],card_marks:{}};
  const sorts={};let section;deck.default({addButton(){},addTab(){},addSort(x){sorts[x.id]=x},addSection(x){section=x}});
  const root=document.querySelector('#section');let redraws=0,nativeCachedOrder=[];
  const ctx=()=>({cards:()=>more.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:pool[i]})),redraw(){redraws++;drawNative(true);}});
  const sort=()=>[...new Set(pool.filter((_,i)=>!state.run.selected.includes(i)))].map(id=>({id})).sort((a,b)=>sorts['codex-build-guide'].compare(a,b,pass));
  let pass={};
  function drawNative(invalidate=false){
    if(invalidate||!nativeCachedOrder.length){pass={};nativeCachedOrder=sort();}
    root.textContent='';section.render(root,ctx());
  }
  drawNative();assert.equal(redraws,0);
  const oldFirst=nativeCachedOrder[0].id;
  // Same native cache key (anyStatus=true) although physical deck selection changes.
  state.run.selected=[0,1,2,3];const snapshot=JSON.stringify(state);
  drawNative();assert.equal(nativeCachedOrder[0].id,oldFirst);
  await new Promise(r=>setTimeout(r,15));assert.equal(redraws,1);
  assert.notEqual(nativeCachedOrder[0].id,quill.id);
  const guide=root.querySelector('.dc-live-guide .dc-guide-summary').textContent;
  assert.ok(guide.includes(more.find(c=>c.id===nativeCachedOrder[0].id).name));
  drawNative();await new Promise(r=>setTimeout(r,15));assert.equal(redraws,1);
  assert.equal(JSON.stringify(state),snapshot);
 }finally{select.value=oldSort;state.run=oldRun;content.cards=oldCards;content.characters=oldChars;}
});

test('Next Card name reveals catalog detail on hover and tap, and closes without changing the deck',()=>{
 const oldRun=state.run,oldCards=content.cards,oldChars=content.characters;
 const more=['Junk Synchron','Quillbolt Hedgehog','Tuning','Junk Warrior','Doppelwarrior','Effect Veiler','Turbo Booster','Forbidden Chalice','Graceful Revival','Blade Bounzer','Jet Synchron','Road Synchron','T.G. Striker'].map(lookup);
 assert.ok(more.every(Boolean));
 try{
  content.cards=[...oldCards,...more];content.characters=[aio['characters.json'].add.find(c=>c.name==='Yusei Fudo')];
  const pool=more.map(c=>c.id);state.run={...oldRun,pool,selected:[],artifacts:[],card_marks:{}};
  let section;deck.default({addButton(){},addTab(){},addSort(){},addSection(x){section=x}});
  const root=document.querySelector('#section');root.textContent='';section.render(root,{cards:()=>more.map(c=>({id:c.id})),deck:()=>[]});
  const name=root.querySelector('.dc-guide-summary .dc-guide-card-name');assert.equal(name.querySelector('.dc-card-label').textContent,'Junk Synchron');assert.ok(name.querySelector('.dc-card-photo'));assert.equal(name.querySelector('.dc-question-inline').textContent,'?');assert.match(root.querySelector('.dc-guide-summary .dc-guide-count').textContent,/0\/1/);
  const snapshot=JSON.stringify(state);
  name.dispatchEvent(new window.Event('pointerenter'));const tip=document.querySelector('.dc-guide-tooltip');
  assert.ok(tip);assert.match(tip.textContent,/Junk Synchron/);assert.match(tip.textContent,/Normal Summoned/);
  click(name);assert.equal(document.querySelector('.dc-guide-tooltip').getAttribute('role'),'dialog');
  assert.ok(document.querySelector('.dc-guide-tooltip .dc-tip-close'));click(document.querySelector('.dc-tip-close'));
  assert.equal(document.querySelector('.dc-guide-tooltip'),null);assert.equal(JSON.stringify(state),snapshot);
 }finally{state.run=oldRun;content.cards=oldCards;content.characters=oldChars;}
});

test('illustrated patch notes are accessible from the home page only, without mutating state',()=>{
 const snapshot=JSON.stringify(state);draw();click(shopRoot.querySelector('.dc-shop-button'));assert.equal(document.querySelector('#modal .dc-shop-news'),null);assert.ok(homePages.news);const page=document.createElement('section');document.body.append(page);homePages.news.render(page);const news=page.querySelector('.dc-release-notes');assert.ok(news);assert.equal(news.querySelectorAll('img').length,4);assert.ok([...news.querySelectorAll('img')].every(img=>img.getAttribute('src').startsWith('/mod/assets/news/')&&img.getAttribute('alt')));assert.match(news.textContent,/Ogni carta ha uno scopo/);assert.equal(news.querySelectorAll('.dc-release-feature').length,3);assert.equal(JSON.stringify(state),snapshot);page.remove();
});

test('completed deck shows a live exchange review, exported as an advisory snapshot',()=>{
 const oldRun=state.run,oldCards=content.cards,oldChars=content.characters;
 const names=['Junk Synchron','Junk Synchron','Tuning','Tuning','Quillbolt Hedgehog','Quillbolt Hedgehog','Doppelwarrior','Jet Synchron','Unknown Synchron','Boost Warrior','Turbo Booster','Effect Veiler','Mystical Space Typhoon','Forbidden Chalice','Torrential Tribute','Dust Tornado','Enemy Controller','Armored Lizard','Uraby','Hieratic Seal of the Sun Dragon Overlord','Junk Warrior','Graceful Revival','Junk Servant'];
 const more=names.map(lookup);assert.ok(more.every(Boolean));
 try{
  content.cards=[...oldCards,...more];content.characters=[aio['characters.json'].add.find(c=>c.name==='Yusei Fudo')];
  const pool=more.map(c=>c.id);state.run={...oldRun,round:0,new_cards_from:21,pool,selected:Array.from({length:21},(_,i)=>i),artifacts:[],card_marks:{}};
  const snapshot=JSON.stringify(state);let section;
  deck.default({addButton(){},addTab(){},addSort(){},addSection(x){section=x}});
  const root=document.querySelector('#section');root.textContent='';section.render(root,{cards:()=>more.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:pool[i]}))});
  const ev=root.querySelector('.dc-evolution');assert.ok(ev);assert.match(ev.textContent,/Evolvi mazzo/);assert.match(ev.textContent,/NUOVA/);assert.ok(ev.querySelector('.dc-evolution-out'));assert.ok(ev.querySelector('.dc-evolution-in'));
  click(root.querySelector('[data-dc-action="export"]'));const exported=JSON.parse(root.querySelector('textarea').value);assert.equal(exported.context.deckEvolution.state,'review');assert.ok(exported.context.deckEvolution.proposals.length);
  assert.equal(JSON.stringify(state),snapshot);
 }finally{state.run=oldRun;content.cards=oldCards;content.characters=oldChars;}
});

test('optional Forge shop button queries only the read-only supported catalog and exports no revision',async()=>{
 const oldMods=api.mods,oldCommand=api.command,oldScreen=api.screen,oldRun=state.run;
 const calls=[];
 try{
  api.mods=[...oldMods,{id:'rogue-ascension-community',version:'1.1.0'}];
  api.screen=()=> 'shop';
  api.command=async(name,value)=>{calls.push({name,value});return {open:true,cost:6,revision:'a'.repeat(64),targets:[],character_targets:[{id:azusa.id,group:'card:'+azusa.id,count:0,copyLimit:3,inDeck:0,sources:['Character cards']}],fodder:[],spares:0,protected:0};};
  const snapshot=JSON.stringify(state);draw();
  click(shopRoot.querySelector('.dc-shop-button'));const forge=document.querySelector('#modal .dc-shop-forge');assert.ok(forge);assert.equal(calls.length,0);
  click(forge);await new Promise(r=>setTimeout(r,10));
  const panel=document.querySelector('[data-dc-panel="forge"]');assert.ok(panel);assert.match(panel.textContent,/Costo per carta: 6 carte/);
  assert.deepEqual(calls,[{name:'mod:rogue-ascension-community:card-forge-view',value:{}}]);
  click(panel.querySelector('[data-dc-action="export"]'));
  const exported=JSON.parse(panel.querySelector('textarea').value);assert.equal(exported.context.scope,'forge');assert.ok(exported.records.some(x=>x.kind==='forge-advice'&&x.report.verified));assert.doesNotMatch(JSON.stringify(exported),/a{64}/);assert.equal(JSON.stringify(state),snapshot);
 }finally{api.mods=oldMods;api.command=oldCommand;api.screen=oldScreen;state.run=oldRun;draw();}
});

test('real generated evolution panel displays cumulative package and local evidence without editing the deck',async()=>{
 const oldRun=state.run,oldCards=content.cards,oldChars=content.characters;
const main=['Lonefire Blossom','White Rose Dragon','Seed of Flame','Gigantic Cephalotus','Flying Kamakiri #1','Turbo Booster','Revival Rose','Pursuit Chaser','Twin-Headed Behemoth','Debris Dragon','Rose Girl','Witch of the Black Rose','Spore','Spore','Speed Recovery','Pollinosis','Dandylion',"Harpie's Feather Duster",'Gryphon Wing','Rose Tentacles','Rose Bell of Revelation','Miracle Fertilizer','Twilight Rose Knight','Twilight Rose Knight','Forbidden Chalice','Dust Tornado','Morphtronic Cord','Unknown Synchron','Speedroid Den-Den Daiko Duke'];
const extra=['Black Rose Dragon','Crossrose Dragon','Hi-Speedroid Puzzle','Queen of Thorns','Queen of Thorns','Clear Wing Fast Dragon','Colossal Fighter','Ally of Justice Catastor','Armory Arm','Brionac, Dragon of the Ice Barrier','T.G. Hyper Librarian'];
const spare=['Mother Grizzly','Banisher of the Light','Worm Drake','Rose Fairy','Kycoo the Ghost Destroyer','Drillago','Dark Rose Fairy','Fallen Angel of Roses','Morphtronic Accelerator','Medallion of the Ice Barrier','Morphtronic Magnen','Morphtronic Datatron','Thorn of Malice','Thorn of Malice','Speedroid Terrortop','Speedroid Taketomborg','Red Rose Dragon','Rose Tentacles','Crossrose Dragon','Rose Bell of Revelation','Twilight Rose Knight','Shock Surprise','Gadget Hauler','Tytannial, Princess of Camellias','Cursed Fig','Wall of Ivy','Plant Food Chain','Level Eater','Waboku','The Tricky','Spirit Reaper','Ancient Fairy Dragon','The Selection','Castle Gate','Silent Doom','Giant Trunade','Castle Walls','Doppelwarrior','Fragrance Storm','Red Dragon Archfiend','Black Garden','Cynet Recovery','Paralyzing Chain','Trap of Darkness','Tuningware','Effect Veiler','Speedroid Maliciousmagnet'];

 const allNames=[...main,...extra,...spare],ids=allNames.map(lookup);assert.ok(ids.every(Boolean));
 try{
  content.cards=ids;content.characters=[aio['characters.json'].add.find(c=>c.name==='Akiza Izinski')||base.characters.find(c=>c.name==='Akiza Izinski')];
  const pool=ids.map(c=>c.id),target=lookup('Tytannial, Princess of Camellias').id;
  state.run={...oldRun,round:4,deck_rules:{min:30},pool,selected:[...Array.from({length:main.length+extra.length},(_,i)=>i),pool.indexOf(target)],artifacts:[],card_marks:{}};
  const snapshot=JSON.stringify(state);let section;
  deck.default({addButton(){},addTab(){},addSort(){},addSection(x){section=x}});
  const root=document.querySelector('#section');root.textContent='';section.render(root,{cards:()=>ids.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:pool[i]}))});
  for(let tries=0;!root.querySelector('.dc-evolution')&&tries<400;tries++)await new Promise(r=>setTimeout(r,25));
  const ev=root.querySelector('.dc-evolution');assert.ok(ev);assert.match(ev.textContent,/Pacchetto completo/);assert.match(ev.textContent,/Speedroid Terrortop/);assert.match(ev.textContent,/Speedroid Taketomborg/);
  click(root.querySelector('[data-dc-action="export"]'));const exported=JSON.parse(root.querySelector('textarea').value);assert.ok(exported.context.deckEvolution.packages.some(p=>p.add.some(c=>c.name==='Speedroid Terrortop')&&p.add.some(c=>c.name==='Speedroid Taketomborg')));
  assert.equal(JSON.stringify(state),snapshot);
 }finally{state.run=oldRun;content.cards=oldCards;content.characters=oldChars;}
});

test('generated deck builder quick Accept applies exact native physical swap then recalculates',async()=>{
 const oldRun=state.run,oldCards=content.cards,oldChars=content.characters;
 const names=['Junk Synchron','Junk Synchron','Tuning','Tuning','Quillbolt Hedgehog','Quillbolt Hedgehog','Doppelwarrior','Doppelwarrior','Jet Synchron','Unknown Synchron','Boost Warrior','Turbo Booster','Effect Veiler','Mystical Space Typhoon','Forbidden Chalice','Torrential Tribute','Dust Tornado','Enemy Controller','Crystal Beacon','Crystal Blessing','Junk Warrior','Graceful Revival','Junk Servant','Pot of Greed','Book of Moon'];
 const ids=names.map(lookup);assert.ok(ids.every(Boolean));
 try{
  content.cards=ids;content.characters=[aio['characters.json'].add.find(c=>c.name==='Yusei Fudo')];
  const pool=ids.map(c=>c.id);state.run={...oldRun,round:0,deck_rules:{min:20},pool,selected:names.slice(0,21).map((_,i)=>i),artifacts:[],card_marks:{}};
  const calls=[],toasts=[];let section;
  const root=document.querySelector('#section');
  const native={cards:()=>pool.map((id,index)=>({id,index})),deck:()=>state.run.selected.map(index=>({id:pool[index],index})),readOnly:false,async add(index){calls.push(['add',index]);state.run.selected.push(index);return true;},async remove(index){calls.push(['remove',index]);state.run.selected=state.run.selected.filter(i=>i!==index);return true;},toast(t){toasts.push(t);},redraw(){root.textContent='';section.render(root,native);}};
  deck.default({addButton(){},addTab(){},addSort(){},addSection(x){section=x}});root.textContent='';section.render(root,native);
  for(let tries=0;!root.querySelector('.dc-evolution-quick .dc-accept-swap')&&tries<400;tries++)await new Promise(r=>setTimeout(r,25));
  const original=JSON.stringify(state.run.selected),button=root.querySelector('.dc-evolution-quick .dc-accept-swap');assert.ok(button);assert.equal(calls.length,0);click(button);
  await new Promise(r=>setTimeout(r,25));assert.equal(calls.length,2);assert.notEqual(JSON.stringify(state.run.selected),original);assert.equal(state.run.selected.length,21);assert.match(toasts[0],/Mazzo aggiornato/);assert.ok(calls[0][1]===18||calls[0][1]===19);
 }finally{state.run=oldRun;content.cards=oldCards;content.characters=oldChars;}
});

test('generated strategy UI discovers a complete plan and explicit Follow/Add uses native selection',async()=>{
 const oldRun=state.run,oldCards=content.cards,oldChars=content.characters;
 const names=['Battlewasp - Sting the Poison','Battlewasp - Sting the Poison','Battlewasp - Sting the Poison','Battlewasp - Twinbow the Attacker','Battlewasp - Twinbow the Attacker','Battlewasp - Pin the Bullseye','Battlewasp - Pin the Bullseye','Battlewasp - Arbalest the Rapidfire','Battlewasp - Arbalest the Rapidfire','Speedroid Terrortop','Speedroid Terrortop','Speedroid Taketomborg','Speedroid Taketomborg','Speedroid Red-Eyed Dice','Speedroid Double Yoyo','Revival Swarm','Monster Reborn','Pot of Greed','Dark Hole','Book of Moon','Waboku','Mystical Space Typhoon','D.D. Warrior Lady','Gokipole','Insect Knight','Battlewasp - Hama the Conquering Bow','Battlewasp - Azusa the Ghost Bow','Battlewasp - Halberd the Charge','Hi-Speedroid Chanbara','Hi-Speedroid Hagoita','Crystal Wing Synchro Dragon'];
 const ids=names.map(lookup);assert.ok(ids.every(Boolean));
 try{
  content.cards=[...new Map(ids.map(c=>[c.id,c])).values()];content.characters=[aio['characters.json'].add.find(c=>c.name==='Shinji Weber')];
  const pool=ids.map(c=>c.id);state.run={...oldRun,round:0,deck_rules:{min:20},pool,selected:[],artifacts:[],card_marks:{}};
  const calls=[],toasts=[];let section;
  const root=document.querySelector('#section');
  const native={cards:()=>pool.map((id,index)=>({id,index})),deck:()=>state.run.selected.map(index=>({id:pool[index],index})),readOnly:false,async add(index){calls.push(['add',index]);state.run.selected.push(index);return true;},async remove(index){calls.push(['remove',index]);state.run.selected=state.run.selected.filter(i=>i!==index);return true;},toast(t){toasts.push(t);},redraw(){root.textContent='';section.render(root,native);}};
  deck.default({addButton(){},addTab(){},addSort(){},addSection(x){section=x}});root.textContent='';section.render(root,native);
  const analyze=root.querySelector('.dc-strategy .dc-accept-swap');assert.ok(analyze);click(analyze);await new Promise(r=>setTimeout(r,350));
  const card=root.querySelector('.dc-strategy-card');assert.ok(card);assert.match(card.textContent,/Battlewasp.*Speedroid/);assert.equal(calls.length,0);
  click(card.querySelector('.dc-accept-swap'));const step=root.querySelector('.dc-strategy-selected .dc-evolution-quick-text button.dc-accept-swap');assert.ok(step);assert.equal(calls.length,0);
  click(step);await new Promise(r=>setTimeout(r,40));assert.equal(calls.length,1);assert.equal(calls[0][0],'add');assert.equal(state.run.selected.length,1);assert.match(toasts[0],/Mazzo aggiornato/);
 }finally{state.run=oldRun;content.cards=oldCards;content.characters=oldChars;}
});

test('native affinity is opt-in, renders separate strategic and original weights, and never modifies run',async()=>{
 const oldCommand=api.command, calls=[],snapshot=JSON.stringify(state);const root=document.querySelector('#section');
 try{
  api.command=async(name,value)=>{calls.push({name,value});return {schema:1,source:'native-relic-affinity',kind:'deck-weight-not-shop-probability',rows:value.candidateIds.map(id=>({id,weight:id===arbalest.id?2.54:.4,related:id===arbalest.id,features:['race:Insect']})),categories:value.categoryKeys.map(key=>({key,weight:3.14}))};};
  root.textContent='';callbacks.section.render(root,{cards:()=>content.cards.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:state.run.pool[i]}))});
  const panel=root.querySelector('.dc-native-affinity');assert.ok(panel);assert.equal(calls.length,0);click(panel.querySelector('button'));for(let tries=0;!panel.textContent.includes('×2.54')&&tries<100;tries++)await new Promise(r=>setTimeout(r,20));
  assert.equal(calls.length,1);assert.equal(calls[0].name,'mod:duelist-codex:native_weights');assert.match(panel.textContent,/×2\.54/);assert.match(panel.textContent,/Priorità strategica/);assert.match(panel.textContent,/Non sono probabilità/);assert.equal(JSON.stringify(state),snapshot);
  const route=await importGenerated(readFileSync(new URL('../dist/codex/code/opponent-select.js',import.meta.url),'utf8'));let decorator,section;route.default({decorate:x=>decorator=x,addSection:x=>section=x});const page=document.createElement('div');page.className='route-page';page.innerHTML='<section><div id="native-path-panel"></div></section><div class="routes"><section data-encounter="999"><div class="shop-category"><b>WIND</b></div><button data-do="start">Start</button></section><section data-encounter="998"><div class="shop-category" hidden><b>HIDDEN</b></div><button data-do="start">Start</button></section></div>';document.body.append(page);const tiles=[...page.querySelectorAll('[data-encounter]')];decorator.card(tiles[0],{reward:{category:'wind'}});decorator.card(tiles[1],{reward:{category:'burn'}});const r=page.querySelector('#native-path-panel');section.render(r,{run:{lp:9000,coins:300}});assert.equal(r.querySelector('.dc-native-route'),null);assert.equal(r.parentElement.hidden,true);assert.equal(calls.length,1);assert.ok(tiles[0].querySelector('.dc-route-mark'));assert.doesNotMatch(tiles[1].querySelector('.dc-route-mark').title,/HIDDEN/);assert.equal(JSON.stringify(state),snapshot);page.remove();
 }finally{api.command=oldCommand;}
});

test('Native shop affinity requests only visible available stock and does not change run',async()=>{
 const oldCommand=api.command, calls=[],snapshot=JSON.stringify(state);
 try{
  api.command=async(name,value)=>{calls.push({name,value});return {schema:1,source:'native-relic-affinity',kind:'deck-weight-not-shop-probability',rows:value.candidateIds.map(id=>({id,weight:1.75,related:false,features:[]})),relics:value.relicKeys.map(key=>({key,relevant:true,matches:3}))};};
  draw();click(shopRoot.querySelector('.dc-shop-button'));const panel=document.querySelector('#modal .dc-native-affinity');assert.ok(panel);click(panel.querySelector('button'));for(let tries=0;!panel.textContent.includes('×2.54')&&tries<100;tries++)await new Promise(r=>setTimeout(r,20));assert.equal(calls.length,1);assert.ok(calls[0].value.candidateIds.includes(arbalest.id));assert.ok(!calls[0].value.candidateIds.includes(pin.id));assert.deepEqual(calls[0].value.relicKeys,['gale']);assert.match(panel.textContent,/×1\.75/);assert.match(panel.textContent,/3 copie affini/);assert.equal(JSON.stringify(state),snapshot);
 }finally{api.command=oldCommand;}
});
