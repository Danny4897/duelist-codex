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
const shop=`<div class="shop-compact">${tile(0)+tile(1)+tile(2)+tile(3,'sold')+tile(4,'','<span class="shop-pack-stars">★1</span>')}<div class="shop-reference-buttons"></div></div>`;
const deckTile=(card,i)=>`<button class="cardbtn" data-preview="${card.id}" data-pick="${i}"><img><span>${card.name}</span><i class="card-mark yes" data-card-mark="${card.id}">★</i></button>`;
const {document,window}=parseHTML(`<html lang="it"><body><div id="shop">${shop}</div><div class="draft-scroll"><section id="section"></section><div class="cardgrid">${deckTile(dart,3)+deckTile(arbalest,4)}</div></div><dialog id="modal"></dialog></body></html>`);
globalThis.document=document;globalThis.CustomEvent=window.CustomEvent;globalThis.Event=window.Event;globalThis.MutationObserver=window.MutationObserver;
const state={run:{character:0,variant:0,round:2,loop:0,started_at:1,pool:[sting.id,pin.id,twin.id,dart.id,arbalest.id],selected:[0,1,2],artifacts:['hive'],card_marks:{[dart.id]:1,[reborn.id]:-1},shop:[{kind:'single',id:dart.id},{kind:'single',id:arbalest.id},{kind:'single',id:reborn.id},{kind:'single',id:pin.id,sold:true},{kind:'pack',id:'P1'}]},settings:{}};
const before=JSON.stringify(state);let shopHandler;let callbacks={};let nativePurchase=0;let nativeDeck=0;
const api={on(name,fn){assert.equal(name,'shop');shopHandler=fn;},options:{},mods:[{id:'rd-complete-collection',version:'3.0.39'}],state:()=>state,content:()=>content,dialog(title,body){document.querySelector('#modal').innerHTML=body;},command(){throw new Error('Mod must not call commands');},go(){throw new Error('Mod must not navigate');},render(){throw new Error('Mod must not render game');}};
const mainSource=readFileSync(new URL('../mod/code/main.js',import.meta.url),'utf8'),deckSource=readFileSync(new URL('../mod/code/deck-builder.js',import.meta.url),'utf8');
const importGenerated=source=>import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const main=await importGenerated(mainSource),deck=await importGenerated(deckSource);
main.default(api);
const shopRoot=document.querySelector('#shop');shopRoot.querySelector('[data-do="select-purchase"]').addEventListener('click',()=>nativePurchase++);
const draw=()=>shopHandler({root:shopRoot,run:state.run,content,addButton(label,onclick){const b=document.createElement('button');b.textContent=label;b.onclick=onclick;shopRoot.querySelector('.shop-reference-buttons').append(b);return b;}});
function click(node){node.dispatchEvent(new window.Event('click',{bubbles:true}));}
const a=i=>shopRoot.querySelector(`[data-shop-item="${i}"]`);
test('official shop hook marks singles; dynamic badges stay distinct and sold items not suggested',()=>{
 draw();assert.equal(a(0).querySelector('.dc-player').textContent,'★');assert.ok(a(0).querySelector('.dc-conditional'));assert.ok(a(1).querySelector('.dc-suggested'));assert.equal(a(2).querySelector('.dc-avoid').textContent,'✕');assert.ok(!a(3).querySelector('.dc-suggested'));assert.ok(a(4).querySelector('.dc-pack-hint'));assert.equal(shopRoot.querySelectorAll('.shop-pack-stars').length,1);assert.equal(a(0).querySelector('.price-badge').textContent,'11');assert.equal(a(0).querySelector('.purchase-check').textContent,'Select');
 draw();assert.equal(a(0).querySelectorAll('[data-duelist-codex-badges]').length,1);assert.equal(shopRoot.querySelectorAll('.dc-shop-button').length,1);click(a(0).querySelector('.purchase-check'));assert.equal(nativePurchase,1);assert.equal(JSON.stringify(state),before);
});
test('native Codex shop button opens detail and valid evidence export (Italian)',()=>{
 click(shopRoot.querySelector('.dc-shop-button'));const panel=document.querySelector('[data-dc-panel="shop"]');assert.ok(panel);assert.match(panel.textContent,/Tuo preferito/);assert.match(panel.textContent,/Consiglio Codex/);click(panel.querySelector('[data-dc-action="export"]'));const exported=JSON.parse(panel.querySelector('textarea').value);assert.equal(exported.kind,'card-advice');assert.ok(exported.records.some(x=>x.evidenceKind==='observed'&&x.cardId===dart.id));assert.ok(exported.records.some(x=>x.evidenceKind==='static-hypothesis'&&x.cardId===arbalest.id));assert.equal(exported.context.scope,'shop');assert.ok(exported.records.some(x=>x.packId==='P1'));assert.equal(JSON.stringify(state),before);
});
test('official deck builder entry filter/sort/section and existing native marks coexist; rerender idempotent',()=>{
 const ctx={cards:()=>content.cards.map(c=>({id:c.id})),deck:()=>state.run.selected.map(i=>({id:state.run.pool[i]})),add(){throw new Error('Do not add')},remove(){throw new Error('Do not remove')}};
 deck.default({addButton(x){callbacks.button=x},addTab(x){(callbacks.tabs??={})[x.id]=x},addSort(x){callbacks.sort=x},addSection(x){callbacks.section=x}});assert.ok(callbacks.tabs['codex-picks'].filter({id:dart.id},ctx));assert.ok(callbacks.tabs['codex-conditional'].filter({id:dart.id},ctx));assert.equal(callbacks.tabs['codex-picks'].filter({id:reborn.id},ctx),false);assert.ok(callbacks.sort.compare({id:dart.id},{id:reborn.id},ctx)<0);
 const root=document.querySelector('#section'),native=document.querySelector('.cardgrid [data-card-mark]');native.addEventListener('click',()=>nativeDeck++);callbacks.section.render(root,ctx);assert.ok(root.querySelector('.dc-deck-fold'));const dt=document.querySelector('.cardgrid [data-preview="'+dart.id+'"]');assert.equal(dt.querySelector('.card-mark').textContent,'★');assert.ok(dt.querySelector('.dc-conditional'));assert.ok(!dt.querySelector('.dc-player'));click(native);assert.equal(nativeDeck,1);root.textContent='';callbacks.section.render(root,ctx);assert.equal(dt.querySelectorAll('[data-duelist-codex-badges]').length,1);assert.equal(JSON.stringify(state),before);
});
test('virtual deck card receives advice when mounted after section render',async()=>{
 const grid=document.querySelector('.cardgrid');grid.insertAdjacentHTML('beforeend',deckTile(pin,6));await new Promise(r=>setTimeout(r,10));const t=grid.querySelector('[data-pick="6"]');assert.ok(t.querySelector('.dc-suggested')||t.querySelector('.dc-conditional'));assert.equal(t.querySelectorAll('[data-duelist-codex-badges]').length,1);
});
test('native sort toggle preserves filter and dispatches native change, restores previous',()=>{
 const select=document.createElement('select');select.dataset.draftSort='1';select.innerHTML='<option value="Default">Default</option><option value="mod:duelist-codex:codex-priority">Codex</option>';
 // Linkedom does not implement a writable select.value; exercise the browser contract explicitly.
 let current='Default';Object.defineProperty(select,'value',{get:()=>current,set:x=>{current=x;}});document.querySelector('.draft-scroll').append(select);let changes=[];select.addEventListener('change',()=>changes.push(select.value));
 callbacks.button.onClick({toast(){throw new Error('unexpected toast')}});assert.equal(current,'mod:duelist-codex:codex-priority');callbacks.button.onClick({});assert.equal(current,'Default');assert.deepEqual(changes,['mod:duelist-codex:codex-priority','Default']);assert.equal(JSON.stringify(state),before);
});
test('official route entry decorates only visible rewards, no hidden names or choices and idempotent',async()=>{
 const mod=await importGenerated(readFileSync(new URL('../mod/code/opponent-select.js',import.meta.url),'utf8'));let decorator,section;
 mod.default({decorate:x=>decorator=x,addSection:x=>section=x});
 const page=document.createElement('div');page.className='route-page';page.innerHTML='<section><div id="path-panel"></div></section><div class="routes"><section data-encounter="999"><div class="shop-category"><b>WIND</b></div><button class="encounter-pack" data-pack="P1">Guaranteed</button><button data-do="start">Start</button></section><section data-encounter="998"><div class="shop-category" hidden><b>HIDDEN-REWARD</b></div><div class="opponent-curses"><button data-curse="no_specials" aria-label="No specials"></button></div><button data-do="start">Start</button></section></div>';document.body.append(page);const tiles=[...page.querySelectorAll('[data-encounter]')];
 const fixture=[{id:999,name:'SECRET ENEMY',revealed:false,reward:{category:'wind',pack:'P1',packName:'Test Battlewasp pack'}},{id:998,name:'HIDDEN ENEMY',revealed:false,reward:{category:'dark',label:'HIDDEN-REWARD',pack:'P2',packName:'SECRET PACK'}}];const ctx={run:{lp:9000,coins:300},choose(){throw new Error('No action')},reveal(){throw new Error('No reveal')}};
 let native=0;tiles[0].querySelector('[data-do="start"]').addEventListener('click',()=>native++);const root=page.querySelector('#path-panel');function routeDraw(){root.textContent='';tiles.forEach((t,i)=>decorator.card(t,fixture[i],ctx));section.render(root,ctx);}
 routeDraw();assert.match(root.textContent,/Percorso 1/);assert.ok(tiles[0].querySelector('.dc-route-best'));assert.equal(root.querySelector('details').hasAttribute('open'),false);assert.doesNotMatch(root.textContent,/SECRET|HIDDEN/);click(root.querySelector('[data-dc-action="export"]'));const exported=JSON.parse(root.querySelector('textarea').value);assert.equal(exported.kind,'path-advice');assert.equal(exported.records.length,2);assert.ok(exported.records.every(x=>x.evidenceKind==='static-hypothesis'));assert.doesNotMatch(JSON.stringify(exported),/SECRET|HIDDEN|999|998/);routeDraw();assert.equal(page.querySelectorAll('.dc-route-hint').length,2);click(tiles[0].querySelector('[data-do="start"]'));assert.equal(native,1);assert.equal(JSON.stringify(state),before);
});
