import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
import {buildContext,scoreCard,deckEvolution,liveBuildPlan,materialHint,xpPathsFor,applyEvolution,evolutionSnapshot} from './merged-api.mjs';import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
const base=JSON.parse(fs.readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json'));const aio=JSON.parse(execFileSync('python',['-c',"import json,sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps({n:json.loads(z.read(n))['add'] for n in ('cards/cards.json','relics.json','characters.json')}))",process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:32*1024*1024}));const cards=[...new Map([...base.cards,...aio['cards/cards.json']].map(c=>[c.id,c])).values()];const by=new Map(cards.map(c=>[c.name,c]));const main=['Galaxy-Eyes Photon Dragon','Photon Thrasher','Photon Crusher','Photon Crusher','Galaxy Mirror Sage','Photon Caesar','Photon Lead','Galaxy Trance','Sakuretsu Armor','Orbital 7','Photon Advancer','Eclipse Wyvern','Air Armor Ninja','Photon Trident','XX-Saber Ragigura','XX-Saber Boggart Knight','X-Saber Anu Piranha','XX-Saber Emmersblade','XX-Saber Faultroll','Photon Hand','Cipher Soldier','Photon Sabre Tiger','Photon Change'],extra=['Starliege Lord Galaxion','Galaxy-Eyes Full Armor Photon Dragon','Photon Papilloperative','Number 90: Galaxy-Eyes Photon Lord'];const reserve=['Photon Thrasher','Photon Crusher','Nebula Dragon','Galaxy Mirror Sage','Photon Caesar','Photon Sanctuary','Photon Sanctuary','Photon Stream of Destruction','Masked Dragon','Photon Cerberus','Photon Cerberus','Photon Advancer','Gagagaguard','Vampiric Koala','Sweet Corn','Kurivolt','Numen erat Testudo','Galaxy Wave','Galaxy Wave','The Huge Revolution is Over','Lightning Vortex','Threatening Roar','Goblin Attack Force','Night Assailant','XX-Saber Emmersblade','Sparks','Tachyon Transmigration','Photon Wyvern','Photon Circle','Starliege Photon Blast Dragon','Return from the Different Dimension','Number 46: Dragluon','Galaxy Knight','Mystic Tomato','Photon Satellite','Waboku'];
const content={...base,version:'0.2.72',cards,characters:[...base.characters,...aio['characters.json']],artifacts:{...base.artifacts},artifactInfo:{...base.artifactInfo}};for(const item of aio['relics.json']){content.artifacts[item.key]=item;if(item.info)content.artifactInfo[item.key]=item.info;}
const char=content.characters.findIndex(c=>c.name==='Kite Tenjo');assert.ok(char>=0);
const id=n=>{const c=by.get(n);assert.ok(c,n);return c.id;};const card=n=>by.get(n);
const full=[...main,...extra];const ids=ns=>ns.map(id);
const build=(chosen,rest)=>buildContext({character:char,variant:0,round:2,loop:0,pool:ids([...chosen,...rest]),selected:chosen.map((_,i)=>i),artifacts:['rder_ar_122','rder_zx_09'],deck_rules:{min:20,extra:15,cards:{}}},content);
const plan=c=>deckEvolution(c,id=>scoreCard(id,c,{location:'deck'}));const adv='Photon Advancer',thr='Photon Thrasher',blast='Starliege Photon Blast Dragon',knight='Galaxy Knight';
const proposalSignature=p=>JSON.stringify({state:p.state,trim:p.trim?.remove.map(x=>x.cardId)||[],proposals:p.proposals.map(x=>[x.remove.cardId,x.add?.cardId||null]),packages:p.packages.map(x=>[x.remove.map(y=>y.cardId),x.add.map(y=>y.cardId)])});
test('Legal structural Xyz placements: preserve Normal only for empty-field starter then family extender; no generic body inflation',()=>{
 const paths=xs=>xpPathsFor(card(blast),xs.map(card));
 assert.ok(paths([thr,adv]).some(r=>r.method==='empty-field-family-special'&&r.normalCost===0));
 assert.ok(paths([thr,'Air Armor Ninja']).some(r=>r.method==='empty-field-normal'&&r.normalCost===1));
 assert.ok(!paths([thr,thr]).some(r=>r.method!=='same-level-copies'));
 assert.ok(!paths([thr,'Cyber Dragon']).some(r=>r.method!=='same-level-copies'));
 assert.ok(!paths(['Photon Sanctuary','Photon Sanctuary']).length);
 const c=build(full,reserve);const generic=scoreCard(id('Vampiric Koala'),c,{location:'deck'});assert.ok(!generic.evidence.some(e=>e.code==='xyz-route-density'));
});
test('Full live-style collection after pack: evaluate new physical copies in Main and compatible Extra independently',()=>{
 const c=build(full,reserve);
 for(const n of [adv,thr]){const r=scoreCard(id(n),c,{location:'deck'});assert.ok(r.copyAdvice.remaining>=1,n);assert.ok(r.evidence.some(e=>e.code==='xyz-route-density'),n);}
 const r=scoreCard(id(knight),c,{location:'deck'});assert.ok(r.evidence.some(e=>e.code==='xyz-conditional-normal-revival'&&e.target==='Galaxy-Eyes Photon Dragon'&&e.supplierIds.length),JSON.stringify(r));
 const g=liveBuildPlan(c,id=>scoreCard(id,c,{location:'deck'}));assert.equal(g.extraNext?.name,blast);const e=plan(c);
 assert.ok(e.proposals.some(x=>x.add?.name===adv));assert.ok(e.proposals.some(x=>x.add?.name===knight));assert.ok(!e.proposals.some(x=>x.add?.name==='Vampiric Koala'));assert.ok(!e.proposals.some(x=>x.remove?.name==='Photon Lead'));
 assert.ok(!e.packages.some(p=>p.add.some(x=>x.name===knight)&&p.remove.some(x=>x.name==='Photon Change')));
});
test('Warm official context bridge rebuilds on edit → shop acquisition → draft → Forge replacement → draft, matching cold snapshot and dropping a spent copy',async()=>{
 const {document,window}=parseHTML('<html><body></body></html>');Object.assign(globalThis,{document,CustomEvent:window.CustomEvent,Event:window.Event});
 let screen='draft';const chosen=full,pre=reserve.filter(n=>![adv,knight,blast].includes(n));const run={character:char,variant:0,round:2,loop:0,started_at:1,pool:ids([...chosen,...pre]),selected:chosen.map((_,i)=>i),artifacts:['rder_ar_122','rder_zx_09'],deck_rules:{min:20,extra:15,cards:{}},card_marks:{},shop:[]};const state={run,settings:{}};let commands=0;
 const source=fs.readFileSync(new URL('../dist/codex/code/main.js',import.meta.url),'utf8');const mod=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));mod.default({options:{native_affinity_auto:false},mods:[],screen:()=>screen,state:()=>state,content:()=>content,page(){},on(){},command(){commands++;throw Error('read-only test')},render(){},go(){}});
 const view=()=>({round:run.round,duelist:run.character,selected:[...run.selected],cards:run.pool.map((id,index)=>{const c=cards.find(x=>x.id===id);return {id,index,name:c.name,desc:c.desc.replace(/\s+/g,' '),typeName:c.type,type:c.data.type,level:Number(c.level)||0,race:c.race,attribute:c.attribute,archetypes:c.data.setcodes||[],extra:Boolean(c.data.type&(64|8192|8388608|67108864)),inDeck:run.selected.includes(index)}})});
 const read=()=>{let x;document.dispatchEvent(new CustomEvent('duelist-codex:request-context:v1',{detail:{...(screen==='draft'?{nativeView:view()}:{}),accept(v){x=v.context;}}}));assert.ok(x);return x;};
 const comparable=c=>{const s=scoreCard(id(adv),c,{location:'deck'}),g=liveBuildPlan(c,id=>scoreCard(id,c,{location:'deck'}));return {owned:s.owned,target:s.copyAdvice?.target,remaining:s.copyAdvice?.remaining,extra:g.extraNext?.name||null,deckIds:c.deckIds.join(',')};};
 const equivalence=c=>assert.deepEqual(comparable(c),comparable(buildContext(structuredClone(run),content)),JSON.stringify(comparable(c)));
 let previous=read();assert.equal(previous.ownedCounts.get(id(adv)),1);equivalence(previous);
 // The user acquires three cards after the first draft. Same run object.
 screen='shop';run.pool.push(...ids([adv,knight,blast]));run.new_cards_from=run.pool.length-3;const shop=read();assert.notEqual(shop,previous);assert.equal(shop.ownedCounts.get(id(adv)),2);
 screen='draft';let current=read();assert.notEqual(current,previous);equivalence(current);assert.equal(current.getScore(id(adv),'deck').copyAdvice.remaining,1);assert.equal(current.getGuide().extraNext?.name,blast);assert.equal(proposalSignature(current.getEvolution()),proposalSignature(plan(buildContext(structuredClone(run),content))));assert.ok(current.getEvolution().proposals.some(x=>x.add?.name===adv));
 // Observed live adapter can add the Fusion bit to an owned Xyz only in draft.
 const originalView=view();const rawBlast=originalView.cards.find(c=>c.id===id(blast));rawBlast.type|=64;
 let projected;document.dispatchEvent(new CustomEvent('duelist-codex:request-context:v1',{detail:{nativeView:originalView,accept(v){projected=v.context;}}}));
 assert.equal(projected.getGuide().extraNext?.name,blast);assert.equal(projected.index.get(id(blast)).data.type,card(blast).data.type);
 assert.equal(rawBlast.type,card(blast).data.type|64);assert.ok(projected.getGuide().extraDiagnostics.some(d=>d.name===blast&&d.rawType===(card(blast).data.type|64)&&d.method==='Xyz'&&d.eligible));
 // Accept a compatible extra by selecting the actual physical index, then return to Forge.
 const newExtraIndex=run.pool.lastIndexOf(id(blast));run.selected.push(newExtraIndex);let edited=read();assert.notEqual(edited,current);equivalence(edited);assert.equal(edited.deckCounts.get(id(blast)),1);
 // Model only the resulting collection from a forge trade, not the native transaction.
 // The same-length mutation is deliberately harder than an appended-only pack.
 screen='shop';const spent=run.pool.lastIndexOf(id(adv));assert.ok(!run.selected.includes(spent));run.pool[spent]=id('Photon Circle');run.new_cards_from=spent;read();screen='draft';const forged=read();assert.notEqual(forged,edited);equivalence(forged);assert.equal(forged.ownedCounts.get(id(adv)),1);assert.equal(forged.getScore(id(adv),'deck').copyAdvice.remaining,0);assert.equal(proposalSignature(forged.getEvolution()),proposalSignature(plan(buildContext(structuredClone(run),content))));assert.ok(!forged.getEvolution().proposals.some(x=>x.add?.name===adv));assert.equal(commands,0);
});

test('Native flattened material text still gives a legal low-rank route, ahead of nominal Rank 8 copies',()=>{
 const chosen=['Galaxy-Eyes Photon Dragon','Galaxy Knight',thr,thr,thr,adv,adv,adv,'Photon Crusher','Photon Crusher','Photon Circle',...extra];
 const c=build(chosen,[blast,'Number 39: Utopia','Number 107: Galaxy-Eyes Tachyon Dragon']);
 const b=card(blast),flattened={...b,desc:b.desc.replace(/\s+/g,' ')};
 assert.equal(materialHint(flattened,c.deck,c).route,'empty-field-family-special');
 const longMaterial={...b,desc:'2 Level 4 monsters with an additional restriction Once per turn: Draw 1 card.'};
 assert.equal(materialHint(longMaterial,c.deck,c).code,'materials-unverified');
 const g=liveBuildPlan(c,id=>scoreCard(id,c,{location:'deck'}));
 assert.ok([blast,'Number 39: Utopia'].includes(g.extraNext?.name),JSON.stringify(g.extraNext));
 assert.ok(g.groups.find(g=>g.id==='payoff').items.some(x=>x.name===blast));
 assert.ok(g.groups.find(g=>g.id==='payoff').items.some(x=>x.name==='Number 39: Utopia'));
});

test('Photon round 3 fixture after collection acquisition: Extra remains independently actionable at 30 Main',()=>{
 const selected=[93717133,65367484,1362589,98263709,13492423,35848254,56120475,1362589,71071546,98881931,5998840,23115241,42737833,15520842,65367484,64145892,80495985,35950025,1362589,98881931,65367484,98881931,2618045,42925441,87292536,34838437,55144522,63956833,69023354,51808422,...ids(extra)];
 const available=['Starliege Photon Blast Dragon','Number 39: Utopia','Number 107: Galaxy-Eyes Tachyon Dragon','Number 46: Dragluon','Photon Sanctuary','Mystic Tomato'];
 // Runtime adapters sometimes supply a whitespace-normalized catalogue.
 const flattened=new Set(ids(available.slice(0,4)));
 const fixture={...content,cards:content.cards.map(c=>flattened.has(c.id)?{...c,desc:c.desc.replace(/\s+/g,' ')}:c)};
 const ctx=buildContext({character:char,variant:0,round:3,loop:0,pool:[...selected,...ids(available)],selected:selected.map((_,i)=>i),artifacts:['rd_start_galaxy_magical_expedition','rder_ar_122','rder_zx_09','cursed_rd_prison_of_glass'],deck_rules:{min:30,extra:15,cards:{}}},fixture);
 const g=liveBuildPlan(ctx,id=>scoreCard(id,ctx,{location:'deck'}));
 assert.equal(g.mainCount,30);assert.equal(g.extraStatus,'recommended');
 for(const n of available.slice(0,2)){const d=g.extraDiagnostics.find(x=>x.name===n);assert.equal(d?.eligible,true,JSON.stringify(d));assert.equal(d?.route,'empty-field-family-special');}
 assert.ok(available.slice(0,2).includes(g.extraNext?.name),JSON.stringify(g.extraNext));
});

test('Exact canonical Xyz material reference handles omitted recipe line and harmless markup; changed cards abstain',()=>{
 const c=build([thr,adv,'Photon Crusher',...extra],[blast,'Number 39: Utopia']);
 for(const n of [blast,'Number 39: Utopia']){
  const b=card(n),body=b.desc.split(/\r?\n/).slice(1).join('\n');
  for(const desc of [body,b.desc.replace(/\r?\n/g,'\\n'),b.desc.replace('Level 4','<a class="example">Level 4</a>').replace(/\r?\n/g,'<br>')]){
   const h=materialHint({...b,desc},c.deck,c);assert.equal(h?.code,'materials-proxy',JSON.stringify({name:n,desc,h}));assert.equal(h?.route,'empty-field-family-special');
  }
  assert.equal(materialHint({...b,desc:body+' Modified effect.'},c.deck,c)?.code,'materials-unverified');
  assert.equal(materialHint({...b,id:199999999,desc:body},c.deck,c)?.code,'materials-unverified');
  assert.equal(materialHint({...b,level:7,desc:body},c.deck,c)?.code,'materials-unverified');
 }
});

test('Named material family does not require the payoff itself to belong to that family: Galaxion needs two real Photon materials',()=>{
 const g=card('Starliege Lord Galaxion');const ctx=build([thr,adv,'Photon Crusher',...extra],[]);
 assert.equal(materialHint(g,ctx.deck,ctx)?.route,'empty-field-family-special');
 assert.equal(materialHint(g,[card(thr),card('Air Armor Ninja')],ctx)?.code,'materials-missing');
 assert.equal(materialHint({...g,id:123456789},ctx.deck,ctx)?.code,'materials-unverified');
});

test('Live Photon draft projection: extra category contamination must not convert printed Xyz into Fusion',()=>{
 const chosen=[thr,thr,thr,adv,adv,adv,'Photon Crusher','Photon Crusher','Galaxy-Eyes Photon Dragon','Galaxy Knight',...extra];
 const names=[blast,'Number 39: Utopia','Number 107: Galaxy-Eyes Tachyon Dragon','Number 46: Dragluon'];const mixedIds=new Set(ids(names));
 const mixed={...content,cards:content.cards.map(c=>mixedIds.has(c.id)?{...c,data:{...c.data,type:c.data.type|64}}:c)};
 const run={character:char,variant:0,round:3,pool:ids([...chosen,...names]),selected:chosen.map((_,i)=>i),artifacts:[],deck_rules:{min:10,extra:15,cards:{}}};
 const ctx=buildContext(run,mixed),guide=liveBuildPlan(ctx,id=>scoreCard(id,ctx,{location:'deck'}));
 for(const n of names.slice(0,2)){const d=guide.extraDiagnostics.find(x=>x.name===n);assert.equal(d?.method,'Xyz',JSON.stringify(d));assert.equal(d?.eligible,true);assert.equal(d?.rawType,8388705);}
 assert.ok(guide.extraNext);assert.equal(materialHint(ctx.index.get(id('Number 46: Dragluon')),ctx.deck,ctx)?.code,'materials-missing');
 assert.equal(mixed.cards.find(c=>c.id===id(blast)).data.type,8388705,'never mutate native data');
 const changed={...mixed,cards:mixed.cards.map(c=>c.id===id(blast)?{...c,desc:c.desc+' Material restriction changed.'}:c)};
 const conflict=buildContext(run,changed);assert.equal(materialHint(conflict.index.get(id(blast)),conflict.deck,conflict)?.code,'materials-unverified');
});
