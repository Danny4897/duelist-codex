import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {buildContext,deckEvolution} from "./merged-api.mjs";

const base=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json'));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(z.read('cards/cards.json').decode())`,process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:30*1024*1024}));
const vanilla=base.cards,extended=[...new Map([...vanilla,...aio.add].map(c=>[c.id,c])).values()];
function fixture(cards,selected,incoming,{marks={},character=0,variant=0,artifacts=['mage']}={}){
 const byName=new Map(cards.map(c=>[c.name,c])),ids=names=>names.map(n=>{assert.ok(byName.has(n),n);return byName.get(n).id;});
 return buildContext({character,variant,round:0,deck_rules:{min:20,copies:3},pool:ids([...selected,...incoming]),selected:selected.map((_,i)=>i),card_marks:Object.fromEntries(Object.entries(marks).map(([name,value])=>[ids([name])[0],value])),artifacts},{...base,cards},{});
}
const main="Galaxy-Eyes Photon Dragon|Photon Thrasher|Photon Crusher|Photon Crusher|Galaxy Mirror Sage|Photon Caesar|Photon Lead|Galaxy Trance|Sakuretsu Armor|Orbital 7|Photon Advancer|Eclipse Wyvern|Air Armor Ninja|Photon Trident|Vampiric Koala|XX-Saber Ragigura|XX-Saber Boggart Knight|X-Saber Anu Piranha|XX-Saber Emmersblade|XX-Saber Faultroll|Photon Hand|Cipher Soldier|Photon Sabre Tiger|Photon Change".split('|'),pool="Photon Thrasher|Photon Sanctuary|Photon Sanctuary|Nebula Dragon|Lightning Vortex|XX-Saber Emmersblade".split('|');
const plan=(cards,more=[],marks={})=>deckEvolution(fixture(extended,cards,more,{artifacts:[],marks}));
test('Partial Photon collection: cautious, measured, reversible trim',()=>{
 const e=plan(main,pool);
 assert.deepEqual(e.trim.remove.map(x=>x.name),['Vampiric Koala']);
 const pair=e.trim.changes.find(x=>x.code==='evolve-pair');
 assert.equal(pair.name,'Photon Lead');assert.equal(pair.before,16.55);assert.equal(pair.after,17.68);
 // Empty-field hand Special Summons count as independent opening bodies.
 assert.equal(e.trim.changes.find(x=>x.code==='evolve-risk').after,3.82);
 assert.equal(plan(main.filter(n=>n!=='Vampiric Koala'),[...pool,'Vampiric Koala']).trim,null);
 assert.ok(!plan(main,pool,{'Vampiric Koala':1}).trim?.remove.some(c=>c.name==='Vampiric Koala'));
});
const core=main.filter(n=>!['Vampiric Koala','Air Armor Ninja','Cipher Soldier'].includes(n));
test('Connected list above minimum has no forced trim',()=>assert.equal(plan(core).trim,null));
test('Supported X-Saber core retains recruit, recovery and targets',()=>{
 const e=plan([...core,'XX-Saber Emmersblade','XX-Saber Boggart Knight','XX-Saber Fulhelmknight']);
 assert.equal(e.trim,null);
});
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
test('Actual source entries in synthetic DOM: explicit Accept, physical removal and fresh review',async()=>{
 const {document,window}=parseHTML('<html lang="en"><body><div class="draft-scroll"><section class="mod-deck-section"><div id="codex"></div></section></div></body></html>');
 Object.assign(globalThis,{document,CustomEvent:window.CustomEvent,Event:window.Event});
 const load=async entry=>{
  const order=['relic-semantics','common','card-semantics','learn','coach-learn',...(entry==='main'?['route-advisor']:[]),entry];
  const source=order.map(n=>readFileSync(new URL('../src/codex/'+n+'.js',import.meta.url),'utf8')).join('\n');
  return (await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
 };
 const content={...base,cards:extended},run={character:0,variant:0,round:0,started_at:1,deck_rules:{min:20,copies:3},pool:[...main,...pool].map(n=>extended.find(c=>c.name===n).id),selected:main.map((_,i)=>i),artifacts:[],card_marks:{},shop:[]};
 const state={run,settings:{}},root=document.querySelector('#codex');let section,edits=0;
 (await load('main'))({options:{native_affinity_auto:false},mods:[],state:()=>state,content:()=>content,page(){},on(){},dialog(){},go(){},render(){}});
 (await load('deck-builder'))({addSection:x=>section=x,addButton(){},addSort(){},addTab(){}});
 const cards=run.pool.map((id,index)=>({id,index})),ctx={cards:()=>cards,deck:()=>run.selected.map(i=>cards[i]),add:()=>assert.fail(),remove(i){edits++;run.selected=run.selected.filter(x=>x!==i);return true},redraw(){section.render(root,ctx)}};
 const wait=async fn=>{for(let i=0;i<200&&!fn();i++)await new Promise(resolve=>setTimeout(resolve,25));assert.ok(fn(),root.textContent.slice(0,230))};
 ctx.redraw();const bar=()=>root.querySelector('.dc-compact-next').textContent;
 await wait(()=>bar().includes('− Vampiric Koala'));assert.equal(edits,0);
 root.querySelector('.dc-compact-toggle').click();root.querySelector('.dc-accept-swap').click();
 await wait(()=>edits===1&&!bar().includes('Koala')&&!bar().includes('Comparing'));
 assert.equal(run.selected.length,23);assert.ok(!run.selected.includes(main.indexOf('Vampiric Koala')));
 assert.doesNotMatch(bar(),/Main complete/);
});
test('Disconnected vanilla vs. actual LIGHT partner and duplicated filler',()=>{
 const replace=n=>main.map(x=>x==='Vampiric Koala'?n:x);
 assert.equal(plan(replace('Axe Raider'),pool).trim?.remove[0].name,'Axe Raider');
 assert.equal(plan(replace('Ancient Elf'),pool).trim,null);
 const doubles=replace('Axe Raider').map(n=>n==='Air Armor Ninja'?'Axe Raider':n);
 assert.deepEqual(plan(doubles,pool).trim?.remove.map(c=>c.name),['Axe Raider']);
});
test('A synthetic stranded hand extender is reconsidered, but protected with a real target',()=>{
 const fake=extended.map(c=>c.name!=='Vampiric Koala'?c:{...c,desc:'When this card is Normal Summoned: You can Special Summon 1 Level 4 or lower "Test Clan" monster from your hand.'});
 const e=deckEvolution(fixture(fake,main,pool,{artifacts:[]}));
 assert.equal(e.trim?.remove[0].name,'Vampiric Koala');
 const linked=fake.map(c=>c.name!=='Air Armor Ninja'?c:{...c,name:'Test Clan Scout'});
 const next=deckEvolution(fixture(linked,main.map(n=>n==='Air Armor Ninja'?'Test Clan Scout':n),pool,{artifacts:[]}));
 assert.equal(next.trim,null);
});

const selectedExtra=['Starliege Lord Galaxion','Galaxy-Eyes Full Armor Photon Dragon','Photon Papilloperative','Number 90: Galaxy-Eyes Photon Lord'];
test('Actual Photon 24/20 with four selected Extra entries still offers a cautious cut',()=>{
 const result=plan([...main,...selectedExtra],[...pool,'Starliege Photon Blast Dragon']);
 assert.ok(result.trim?.remove.some(x=>x.name==='Vampiric Koala'),JSON.stringify(result));
 assert.ok(!result.trim?.remove.some(x=>selectedExtra.includes(x.name)));
});
