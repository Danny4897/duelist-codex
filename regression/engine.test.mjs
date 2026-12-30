import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const fixtureDir=process.env.YGORD_FIXTURE_DIR||fileURLToPath(new URL('../../../rogue-lab/',import.meta.url));
import {BITS,buildContext,getRunMarks,variantOf,matchesStatCondition,relicMatches,materialHint,scoreCard,rankCards,analyzePack,forgeHints,makeExport} from './merged-api.mjs';
const base=JSON.parse(readFileSync(path.join(fixtureDir,'game/content.json')));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json','relics.json','packs.json']}))`,process.env.YGORD_AIO_FIXTURE_ZIP||path.join(fixtureDir,'aio-3.0.39.zip')],{maxBuffer:30*1024*1024}));
const content={...base,cards:[...base.cards,...aio['cards/cards.json'].add],characters:[...base.characters,...aio['characters.json'].add],packs:[...base.packs,...aio['packs.json'].add]};
const cards=new Map(content.cards.map(c=>[c.name.toLowerCase(),c]));
const byName=name=>{const c=cards.get(name.toLowerCase());assert.ok(c,name);return c;};
const id=name=>byName(name).id;
const character=name=>content.characters.findIndex(c=>c.name===name);
function context(names,options={}){const pool=names.map(id);return buildContext({character:character(options.character||'Shinji Weber'),variant:options.variant||0,round:2,loop:0,pool,selected:options.selected||pool.map((_,i)=>i),artifacts:options.relics||['hive'],card_marks:options.marks||{}},content);}
const wasp=['Battlewasp - Sting the Poison','Battlewasp - Pin the Bullseye','Battlewasp - Twinbow the Attacker','Battlewasp - Arbalest the Rapidfire'];
test('marks: live empty map never resurrects saved marks; variant persisted selection',()=>{
 const s={sharedMarks:false,characterSettings:{'8':{perLoadout:true,marks:{5:1}},'8@2':{marks:{9:-1}},all:{marks:{7:1}}}};
 assert.deepEqual(getRunMarks({character:8,variant:2},s),{9:-1});assert.deepEqual(getRunMarks({character:8,variant:2,card_marks:{}},s),{});assert.deepEqual(getRunMarks({character:8},{...s,sharedMarks:true}),{7:1});
});
test('runtime extra_loadouts mapping, fallback raw AIO and vanilla',()=>{
 const a={name:'Base',alternate:{name:'First'},extra_loadouts:[{name:'Second'}]};assert.equal(variantOf(a,0).name,'Base');assert.equal(variantOf(a,1).name,'First');assert.equal(variantOf(a,2).name,'Second');assert.equal(variantOf({loadouts:[{name:'first'},{name:'second'}]},2).name,'second');
});
test('actual AIO Battlewasp family, search and hive relic support; unrelated card not recommended',()=>{
 const c=context(wasp);const r=scoreCard(id('Battlewasp - Dart the Hunter'),c,{location:'shop'});assert.equal(r.recommendation,'conditional');assert.ok(r.evidence.some(x=>x.code==='deck-family'));assert.ok(r.evidence.some(x=>x.code==='relic-stat'));assert.ok(r.warnings.some(x=>x.code==='summon-lock'));assert.equal(scoreCard(id('Battlewasp - Arbalest the Rapidfire'),c,{location:'shop'}).recommendation,'suggested');
 const unrelated=scoreCard(id('Dark Magician'),c,{location:'shop'});assert.equal(unrelated.recommendation,'none');
});
test('player positive and negative marks are independent; avoids and owned cap cannot be suggested',()=>{
 const favorite=id('Monster Reborn'),avoid=id('Battlewasp - Dart the Hunter');const c=context(wasp,{marks:{[favorite]:1,[avoid]:-1}});assert.equal(scoreCard(favorite,c).mark,1);assert.equal(scoreCard(favorite,c).recommendation,'none');assert.equal(scoreCard(avoid,c).recommendation,'none');
 const d=context([...wasp,...Array(3).fill('Battlewasp - Dart the Hunter')]);assert.ok(scoreCard(avoid,d,{location:'shop'}).warnings.some(w=>w.code==='owned-at-limit'));assert.equal(scoreCard(avoid,d,{location:'shop'}).recommendation,'none');
});
test('Cyber Blader exact names; no substitute reconstruction',()=>{
 const c=context(['Blade Skater','King of the Swamp','Polymerization'],{character:'Alexis Rhodes',relics:[]});const fusion=byName('Cyber Blader');const warning=materialHint(fusion,c.deck,c);assert.equal(warning.code,'materials-missing');assert.ok(warning.missing.includes('etoile cyber'));assert.notEqual(scoreCard(fusion.id,c).recommendation,'suggested');
 const d=context(['Blade Skater','Etoile Cyber','Polymerization'],{character:'Alexis Rhodes',relics:[]});assert.equal(materialHint(fusion,d.deck,d).code,'materials-proxy');assert.notEqual(scoreCard(fusion.id,d).recommendation,'suggested');
});
test('Synchro/Xyz nominal material checks remain conditional',()=>{
 const c=context(wasp,{relics:[]});const sync=byName('Battlewasp - Halberd the Charge');const r=materialHint(sync,c.deck,c);assert.equal(r.code,'materials-proxy');assert.notEqual(scoreCard(sync.id,c).recommendation,'suggested');
});
test('named search with missing target is conditional, not asserted',()=>{
 const custom={id:123456789,name:'Search Test',desc:'Add 1 "Battlewasp - Pin the Bullseye" from your Deck to your hand.',data:{type:2,setcodes:[]}};
 const c=buildContext({character:character('Shinji Weber'),pool:[id('Battlewasp - Sting the Poison')],selected:[0],artifacts:[],card_marks:{}},{...content,cards:[...content.cards,custom]});
 const r=scoreCard(custom.id,c);assert.ok(r.warnings.some(w=>w.code==='target-missing'));assert.notEqual(r.recommendation,'suggested');
});
test('true and unknown stat predicates, negative modifiers do not silently recommend',()=>{
 const card=byName('Battlewasp - Pin the Bullseye');assert.equal(matchesStatCondition(['race',2048],card),true);assert.equal(matchesStatCondition(['and',['race',2048],['?']],card),'unknown');assert.equal(matchesStatCondition(['or',['race',2048],['?']],card),true);assert.equal(matchesStatCondition(['?'],card),'unknown');
 const p=relicMatches(card,{key:'pen',description:'',info:{stats:[{side:'own',op:'add',value:-300,stat:'atk',when:['race',2048]}]}});assert.equal(p.penalty,2);assert.equal(p.points,0);
});
test('pack unique IDs are possible counts, no opening odds; owned cap respected',()=>{
 const c=context(wasp,{marks:{[id('Battlewasp - Dart the Hunter')]:1}});const p=analyzePack({id:'test',common:[id('Battlewasp - Dart the Hunter'),id('Battlewasp - Arbalest the Rapidfire'),id('Dark Magician')],rare:[id('Battlewasp - Dart the Hunter')]},c);assert.equal(p.possibleCards,3);assert.equal(p.favorites,1);assert.equal(p.suggested,1);assert.equal(p.evidenceKind,'static-hypothesis');assert.ok(!('odds'in p));
});
test('Forge only suggests surplus beyond 3 and selected count; protects even surplus starred copies',()=>{
 const names=[...Array(5).fill('Battlewasp - Dart the Hunter'),...Array(4).fill('Monster Reborn')];const c=context(names,{selected:[0,1,2],marks:{[id('Monster Reborn')]:1},relics:[]});assert.deepEqual(forgeHints(c).map(x=>[x.name,x.copies]),[['Battlewasp - Dart the Hunter',2]]);
 assert.deepEqual(forgeHints(context(names,{selected:[],relics:['broken_limiter']})),[]);
});
test('export separates observed marks from static hypotheses and has native card IDs',()=>{
 const cardId=id('Battlewasp - Dart the Hunter');const c=context(wasp,{marks:{[cardId]:1}});const out=makeExport(c,rankCards([cardId],c),{mods:[{id:'rd-complete-collection',version:'3.0.39'}]});assert.equal(out.schemaVersion,1);assert.equal(out.mod,'duelist-codex');assert.equal(out.source,'ygord');assert.deepEqual(out.records.map(x=>x.evidenceKind),['observed','static-hypothesis']);assert.ok(out.records.every(x=>x.cardId===cardId));assert.ok(!('winRate' in out));
});
test('unknown cards and randomized ids fail closed',()=>{assert.equal(scoreCard(999999999,context(wasp)),null);assert.deepEqual(rankCards([999999999],context(wasp)),[]);});

test('sparse initial deck offers physical collection pairings, not unconditional combo claims',()=>{
 const c=context(wasp,{selected:[]});const r=scoreCard(id('Battlewasp - Arbalest the Rapidfire'),c);assert.ok(r.evidence.some(e=>e.code==='pool-support'));assert.notEqual(r.recommendation,'none');
});
test('cross-engine self-special with nominal Synchro partner is conditional; printed locks retained',()=>{
 const c=context(['Battlewasp - Sting the Poison','Battlewasp - Pin the Bullseye','Hi-Speedroid Chanbara'],{relics:[]});const r=scoreCard(id('Speedroid Taketomborg'),c,{location:'shop'});assert.equal(r.recommendation,'conditional');assert.ok(r.evidence.some(e=>e.code==='nominal-extra-role'));assert.ok(r.warnings.some(e=>e.code==='summon-lock'));
});

test('route advisor compares known reward fit, explicit risk, and abstains on ties/unknown',async()=>{
 const {rankPaths}=await import('./merged-api.mjs');const c=context(['Battlewasp - Sting the Poison','Battlewasp - Twinbow the Attacker','Battlewasp - Azusa the Ghost Bow']);
 const item=(position,key,curses=[])=>({position,boss:false,revealed:false,reward:key?{category:{key,label:key}}:{},curses});
 let ranked=rankPaths([item(1,'wind'),item(2,'wind',[{key:'no_specials',count:1,name:'No specials'}])],c,{lp:9000});assert.equal(ranked.best,1);assert.ok(ranked.list[1].risk>0);assert.ok(ranked.list[0].fit>0);
 ranked=rankPaths([item(1,'wind'),item(2,'wind')],c);assert.equal(ranked.best,null);assert.equal(ranked.tie,true);
 ranked=rankPaths([item(1,'unknown-mod-category'),item(2,'unknown-mod-category')],c);assert.equal(ranked.best,null);assert.equal(ranked.meaningful,false);
});

test('export does not guess game version and conditional Fusion gate survives recovery',()=>{
 const c=context(['Gem-Knight Garnet','Gem-Knight Sapphire','Gem-Knight Tourmaline'],{relics:[]});const out=makeExport(c,[],{scope:'deck'});assert.equal(out.gameVersion,'unknown');assert.equal(out.context.compatibilityTarget,'0.2.72');assert.equal(out.context.runtimeVersionVerified,false);const row=scoreCard(id('Gem-Knight Fusion'),c,{location:'shop'});assert.equal(row.recommendation,'conditional');assert.ok(row.warnings.some(w=>w.code==='fusion-extra-missing'));
});
test('fused rule version fingerprint and recipe are separate from actual stats',async()=>{
 const {relicGraph,relicFingerprint,RELIC_GRAPH}=await import('./merged-api.mjs');const c=context(['Battlewasp - Sting the Poison','Battlewasp - Pin the Bullseye'],{relics:['insect_swarm']});const r=c.relics[0];assert.equal(relicFingerprint(r.description),RELIC_GRAPH.insect_swarm.hash);assert.ok(r.fusionRecipe.length>=2);const match=relicMatches(byName('Battlewasp - Dart the Hunter'),r,c);assert.equal(match.statPoints,3);assert.equal(match.conditionalPoints,1);assert.equal(match.graph.status,'conditional');assert.ok(match.hits.some(h=>h.code==='relic-graph'&&h.fusionRecipe.length));assert.equal(relicMatches(byName('Monster Reborn'),r,c).points,0);assert.equal(relicGraph(byName('Battlewasp - Dart the Hunter'),{...r,description:r.description+' changed'},c).status,'changed-definition');assert.equal(relicFingerprint('   '+r.description.toUpperCase()+'   '),RELIC_GRAPH.insect_swarm.hash);
});
test('unsupported textual mention of opponent Fusion is not a positive synergy',()=>{const result=relicMatches(byName('Cyber Blader'),{key:'not-audited',description:'If your opponent Fusion Summons: they may target a Fusion Monster.',info:{filter:'Warrior'}},context([],{relics:[]}));assert.equal(result.points,0);assert.equal(result.graph.status,'unsupported');});
test('real AIO 3.1.0 additions: locked target predicates, cost, physical prerequisite, conservative score',async(t)=>{
 const {relicGraph,relicFingerprint,RELIC_GRAPH}=await import('./merged-api.mjs');const all=new Map(aio['relics.json'].add.map(r=>[r.key,r]));if(!all.has('rd_start_arachne_tactics')){t.skip('AIO 3.0.39 fixture predates 3.1.0');return;}const makeRelic=k=>{const r=all.get(k);assert.ok(r,k);return {key:k,name:r.name,description:r.description,info:{}};};for(const [key,d] of Object.entries(RELIC_GRAPH))if(key.startsWith('rd_')){const hash=relicFingerprint(makeRelic(key).description);const revised={rd_start_nordic_feast:'d141a2a1',rd_start_solitary_confinement:'ed0d5e9a'}[key];assert.ok(hash===d.hash||hash===revised,key+': '+hash);}
 const empty=context([],{relics:[]});const g=(n,k,c=empty)=>relicGraph(byName(n),makeRelic(k),c);
 assert.equal(g('Insect Queen','rd_start_arachne_tactics').status,'conditional');assert.ok(g('Insect Queen','rd_start_arachne_tactics').conditions.includes('opponent-no-faceup-attack'));assert.equal(g('Battlewasp - Sting the Poison','rd_start_arachne_tactics').status,'not-applicable');assert.equal(g('Summoned Skull','rd_start_arachne_tactics').status,'not-applicable');
 assert.ok(g('Battlewasp - Sting the Poison','rd_start_cutaneous_myiasis').costs.includes('send-opponent-owned-monster-to-gy'));assert.equal(g('Insect Queen','rd_start_cutaneous_myiasis').status,'not-applicable');assert.ok(g('Swap Frog','rd_start_frog_prince').costs.includes('discard-one'));assert.equal(g('T.A.D.P.O.L.E.','rd_start_frog_prince').status,'conditional');assert.equal(g('Slime Toad','rd_start_frog_prince').status,'not-applicable');assert.equal(g('Toadally Awesome','rd_start_frog_prince').status,'not-applicable');
 assert.equal(g('Summoned Skull','rd_start_frognarch').status,'missing-static-resource');assert.equal(g('Summoned Skull','rd_start_frognarch',context(['Treeborn Frog'],{relics:[]})).status,'conditional');assert.equal(g('Battlewasp - Twinbow the Attacker','rd_attunement',context(['Battlewasp - Pin the Bullseye'],{relics:[]})).status,'missing-static-resource');assert.equal(g('Battlewasp - Twinbow the Attacker','rd_attunement',context(['Battlewasp - Pin the Bullseye','Hi-Speedroid Chanbara'],{relics:[]})).status,'conditional');assert.ok(g('Guldfaxe of the Nordic Beasts','rd_start_nordic_feast',context(['Odin, Father of the Aesir'],{relics:[]})).locks.includes('tokens-synchro-aesir-only'));assert.equal(g('Mokey Mokey','rd_start_mokey_mokey_day_off',context(['Mokey Mokey','Mokey Mokey'],{relics:[]})).status,'missing-static-resource');assert.equal(g('Mokey Mokey','rd_start_mokey_mokey_day_off',context(Array(5).fill('Mokey Mokey'),{relics:[]})).status,'conditional');
 const isolated={...empty,relics:[makeRelic('rd_start_arachne_tactics')]};const row=scoreCard(id('Insect Queen'),isolated,{location:'shop'});assert.equal(row.recommendation,'conditional');assert.equal(row.score,1);assert.equal(scoreCard(id('Summoned Skull'),isolated,{location:'shop'}).recommendation,'none');
 const {scorePath}=await import('./merged-api.mjs');const raw=all.get('rd_start_arachne_tactics');const c=context(['Insect Queen','Summoned Skull','Battlewasp - Sting the Poison'],{relics:[]});c.routeCatalog={...c.routeCatalog,artifacts:{...c.routeCatalog.artifacts,[raw.key]:[raw.name,raw.price,raw.description]},artifactInfo:{...c.routeCatalog.artifactInfo,[raw.key]:{}}};const result=scorePath({position:1,boss:false,revealed:false,reward:{relic:{key:raw.key,label:raw.name}},curses:[]},c);assert.equal(result.relic.matches,0);assert.equal(result.relic.conditionalMatches,1);assert.equal(result.relic.points,1);assert.equal(result.relic.conditionalEvidence[0].cardId,id('Insect Queen'));
});

test('Joey Brooklyn Bladers: sparse board-building takes priority over another Red-Eyes or equip',async()=>{
 const {balancePlan}=await import('./merged-api.mjs');
 const weak=['Red-Eyes Black Dragon','Red-Eyes Black Dragon','Time Wizard','Malevolent Nuzzler','Malevolent Nuzzler','Mage Power','United We Stand','Salamandra','Inferno Fire Blast','Meteor Dragon','Summoned Skull','Graceful Dice','Skull Dice','Second Coin Toss','Baby Dragon','Axe Raider','Fissure','Shield & Sword','Sakuretsu Armor','Cyber Shield'];
 const available=['Gearfried the Iron Knight','Goblin Attack Force','Hayabusa Knight','D.D. Warrior','Reinforcement of the Army','Mystical Space Typhoon','Monster Reborn','Pot of Greed','Red-Eyes Black Dragon'];
 const c=context([...weak,...available],{character:'Joey Wheeler',relics:['blade'],selected:weak.map((_,i)=>i)});
 assert.equal(c.balance.main,20);assert.ok(c.balance.bodyGap>=4);assert.equal(c.balance.evidenceKind,'static-hypothesis');
 const normal=scoreCard(id('Gearfried the Iron Knight'),c),boss=scoreCard(id('Red-Eyes Black Dragon'),c);
 assert.equal(normal.recommendation,'suggested');assert.ok(normal.evidence.some(e=>e.code==='balance-body'));
 assert.notEqual(boss.recommendation,'suggested');assert.ok(boss.warnings.some(w=>w.code==='balance-dependent'));
 assert.ok(scoreCard(id('Pot of Greed'),c).evidence.some(e=>e.code==='balance-draw'));
 assert.ok(scoreCard(id('Reinforcement of the Army'),c).evidence.some(e=>e.code==='balance-search'));
 const plan=balancePlan(c,x=>scoreCard(x,c));assert.ok(plan.additions.some(a=>a.cardId===normal.cardId));
 assert.ok(plan.swap);assert.ok(plan.swap.openingNoBodyAfter<plan.swap.openingNoBodyBefore);
 assert.notEqual(plan.swap.review.name,'Red-Eyes Black Dragon');assert.notEqual(plan.swap.review.name,'Malevolent Nuzzler');
});
test('Yugi Muto defaults and Silent Resolve: preserve signed engine and encourage playable bodies without forced staples',async()=>{
 const weak=['Buster Blader','Buster Blader','Swords of Revealing Light','Magician of Faith','Magician of Faith','Dark Magician','Summoned Skull','Gaia The Fierce Knight','Valkyrion the Magna Warrior','Card Destruction','Magic Formula','Soul Rope','Unity','Polymerization','Fusion Sage','The Eye of Truth','Magical Hats','Dedication through Light and Darkness','Dark Magic Curtain','Mystical Elf'];
 const available=['Breaker the Magical Warrior','Alpha The Magnet Warrior','Beta The Magnet Warrior','Gamma the Magnet Warrior','Pot of Greed','Mirror Force','Dark Hole','Monster Reborn','Buster Blader'];
 const c=context([...weak,...available],{character:'Yugi Muto',relics:['pendulum'],selected:weak.map((_,i)=>i)});
 assert.ok(c.balance.bodyGap>0);assert.ok(scoreCard(id('Beta The Magnet Warrior'),c).evidence.some(e=>e.code==='balance-body'));
 assert.equal(scoreCard(id('Dark Hole'),c).recommendation,'suggested');
 assert.notEqual(scoreCard(id('Buster Blader'),c).recommendation,'suggested');
 const lv=['Silent Swordsman LV3','Silent Swordsman LV5','Level Up!','Mystical Elf','Sangan','Breaker the Magical Warrior','Swords of Revealing Light','Fissure','Dark Hole','Monster Reborn','Pot of Greed','Silent Swordsman LV7','Witch of the Black Forest'];
 const d=context(lv,{character:'Yugi Muto',variant:1,relics:['evolution_tablet'],selected:[...Array(11).keys()]});
 assert.ok(d.balance.nominalAccess>=1);assert.ok(scoreCard(id('Silent Swordsman LV7'),d).evidence.some(e=>e.code==='deck-reference'));
 assert.equal(scoreCard(id('Silent Swordsman LV3'),d).mark,0);
});
test('composition checks use copies, exclude Extra, obey marks and physical ownership; unknown and small fixtures abstain',async()=>{
 const {balancePlan,balanceMinimum,openingMiss}=await import('./merged-api.mjs');
 const pool=[...Array(3).fill('Red-Eyes Black Dragon'),...Array(3).fill('Axe Raider'),...Array(3).fill('Baby Dragon'),...Array(3).fill('Malevolent Nuzzler'),'Dark Hole','Pot of Greed','Thousand Dragon'];
 const c=context(pool,{character:'Joey Wheeler',relics:['blade'],selected:[0,1,2,3,4,5,6,7,8,9,10,11,14],marks:{[id('Dark Hole')]:-1}});
 assert.equal(c.balance.main,12);assert.equal(c.balance.monsters,9);assert.equal(c.balance.bodies,3);assert.equal(c.balance.planningMinimum,20);
 const plan=balancePlan(c,x=>scoreCard(x,c));assert.ok(!plan.additions.some(a=>a.name==='Dark Hole'));assert.ok(!plan.additions.some(a=>a.name==='Axe Raider'));assert.equal(plan.swap,null);
 assert.equal(balanceMinimum({round:3},{}),30);assert.equal(balanceMinimum({round:6},{}),40);assert.equal(balanceMinimum({round:3,deck_rules:{min:25}},{}),25);assert.equal(openingMiss(20,0),1);assert.ok(openingMiss(20,8)<openingMiss(20,4));
 assert.equal(context(wasp).balance.active,false);
});
test('Joey and Yugi summon gates follow printed exact pieces; no unsupported LV or equip-driven boss',()=>{
 const j=context(['Gearfried the Iron Knight','Malevolent Nuzzler','Gearfried the Iron Knight'],{character:'Joey Wheeler',variant:1,relics:['arcane_resonance']});
 const r=scoreCard(id('Release Restraint'),j);assert.ok(r.warnings.some(w=>w.code==='combo-piece-missing'&&w.missing.includes('gearfried the swordmaster')));assert.notEqual(r.recommendation,'suggested');
 const boss=scoreCard(id('Gearfried the Swordmaster'),j);assert.ok(boss.warnings.some(w=>w.code==='combo-piece-missing'&&w.missing.includes('release restraint')));assert.notEqual(boss.recommendation,'suggested');
 const y=context(['Silent Swordsman LV3','Magician of Faith','Swords of Revealing Light'],{character:'Yugi Muto',variant:1,relics:['evolution_tablet']});
 assert.ok(scoreCard(id('Level Up!'),y).warnings.some(w=>w.code==='lv-pair-missing'));assert.notEqual(scoreCard(id('Level Up!'),y).recommendation,'suggested');
 const y2=context(['Silent Swordsman LV3','Silent Swordsman LV5','Magician of Faith'],{character:'Yugi Muto',variant:1,relics:['evolution_tablet']});
 assert.ok(!scoreCard(id('Level Up!'),y2).warnings.some(w=>w.code==='lv-pair-missing'));
 const r2=context(['Gearfried the Iron Knight','Gearfried the Swordmaster','Malevolent Nuzzler'],{character:'Joey Wheeler',variant:1,relics:['arcane_resonance']});
 assert.ok(!scoreCard(id('Release Restraint'),r2).warnings.some(w=>w.code==='combo-piece-missing'));
});

test('live Synchro lines prioritize compatible non-Tuners, actual direct tutors and physical copies',async()=>{
 const {liveBuildPlan}=await import('./merged-api.mjs');
 const names=['Junk Synchron','Junk Synchron','Quillbolt Hedgehog','Quillbolt Hedgehog','Doppelwarrior','Tuning','Tuning','Junk Warrior','Road Warrior','Road Synchron','Effect Veiler','Turbo Booster','Forbidden Chalice','Graceful Revival','Blade Bounzer','Jet Synchron'];
 const c=context(names,{character:'Yusei Fudo',selected:[0,1],relics:[]});const get=x=>scoreCard(x,c);
 const q=get(id('Quillbolt Hedgehog')),d=get(id('Doppelwarrior')),t=get(id('Tuning'));
 assert.equal(q.recommendation,'suggested');assert.ok(q.evidence.some(x=>x.code==='synchro-material-extender'));
 assert.ok(d.evidence.some(x=>x.code==='synchro-revival-extender'));
 assert.ok(t.evidence.some(x=>x.code==='balance-direct-access'));
 assert.ok(get(id('Effect Veiler')).evidence.some(x=>x.code==='balance-interaction'));
 const plan=liveBuildPlan(c,get);assert.equal(plan.mode,'synchro');assert.equal(plan.next.stage,'material');
 assert.ok(plan.groups.find(g=>g.id==='material').items.some(r=>r.cardId===id('Quillbolt Hedgehog')));
 assert.ok(plan.paths.some(p=>p.boss==='Junk Warrior'&&p.material==='Quillbolt Hedgehog'&&p.selected===1));
 const selected=context(names,{character:'Yusei Fudo',selected:[0,1,2,3,5,6,7],relics:[]});
 const after=liveBuildPlan(selected,x=>scoreCard(x,selected));
 assert.ok(!after.groups.flatMap(g=>g.items).some(r=>r.cardId===id('Quillbolt Hedgehog')||r.cardId===id('Tuning')));
 const marked=context(names,{character:'Yusei Fudo',selected:[0,1],marks:{[id('Quillbolt Hedgehog')]:-1},relics:[]});
 assert.ok(!liveBuildPlan(marked,x=>scoreCard(x,marked)).groups.flatMap(g=>g.items).some(r=>r.cardId===id('Quillbolt Hedgehog')));
 assert.equal(materialHint(byName('Road Warrior'),selected.deck,selected).code,'materials-missing');
});

test('one generic handtrap does not turn an unrelated deck into a Synchro strategy',()=>{
 const c=context(['Effect Veiler','Dark Magician','Junk Warrior','Quillbolt Hedgehog'],{character:'Yugi Muto',selected:[0,1],relics:[]});
 assert.equal(c.synchroPlan,null);assert.ok(!scoreCard(id('Quillbolt Hedgehog'),c).evidence.some(e=>e.code==='synchro-material-extender'));
});

test('guide order: all suggestions before conditional, with next pick first within its tier',async()=>{
 const {compareGuide,compareBalance}=await import('./merged-api.mjs');
 const row=(cardId,recommendation,score,balancePriority=0,mark=0)=>({cardId,recommendation,score,balancePriority,mark});
 const next=row(1,'conditional',5),low=row(2,'suggested',10),strong=row(3,'suggested',30),conditional=row(4,'conditional',99),neutral=row(5,'none',100,20,1),excluded=row(6,'suggested',100,100,-1);
 const context={getGuide:()=>({next:{cardId:1,stage:'material'},groups:[{id:'material',items:[{cardId:1},{cardId:4}]},{id:'access',items:[{cardId:2}]}]})};
 assert.deepEqual([neutral,conditional,low,excluded,next,strong].sort((a,b)=>compareGuide(a,b,context)).map(r=>r.cardId),[3,2,1,4,5,6]);
 assert.deepEqual([neutral,conditional,low,excluded,next,strong].sort(compareBalance).map(r=>r.cardId),[3,2,4,1,5,6]);
});

test('dynamic suggested quantities favor diverse responses, core duplicates and respect actual caps',async()=>{
 const {liveBuildPlan}=await import('./merged-api.mjs');
 const names=['Junk Synchron','Junk Synchron','Quillbolt Hedgehog','Quillbolt Hedgehog','Doppelwarrior','Tuning','Tuning','Junk Warrior','Effect Veiler','Effect Veiler','Forbidden Chalice','Mystical Space Typhoon','Torrential Tribute','Dust Tornado','Enemy Controller','Graceful Revival','Blade Bounzer','Jet Synchron'];
 const pool=names.map(id),run={character:character('Yusei Fudo'),round:3,pool,selected:[0,1,2,4,8],artifacts:[],card_marks:{},deck_rules:{cards:{}}};
 const c=buildContext(run,content),v=scoreCard(id('Effect Veiler'),c),t=scoreCard(id('Tuning'),c);
 assert.equal(v.copyAdvice.target,1);assert.equal(v.copyAdvice.selected,1);assert.equal(v.copyAdvice.remaining,0);
 assert.ok(v.warnings.some(w=>w.code==='copy-target-reached'));assert.notEqual(v.recommendation,'suggested');
 assert.equal(t.copyAdvice.target,2);assert.equal(t.copyAdvice.selected,0);
 assert.ok(!liveBuildPlan(c,x=>scoreCard(x,c)).groups.flatMap(g=>g.items).some(r=>r.cardId===id('Effect Veiler')));
 const excess=buildContext({...run,selected:[...run.selected,9]},content);
 assert.ok(liveBuildPlan(excess,x=>scoreCard(x,excess)).copyReview.some(r=>r.cardId===id('Effect Veiler')&&r.selected===2&&r.target===1));
 const limited=buildContext({...run,deck_rules:{cards:{[id('Tuning')]:1,[id('Forbidden Chalice')]:0}}},content);
 assert.equal(scoreCard(id('Tuning'),limited).copyAdvice.target,1);assert.equal(scoreCard(id('Forbidden Chalice'),limited).recommendation,'none');
 const scarce=buildContext({...run,pool:[...pool.slice(0,10),id('Junk Servant'),id('Jet Synchron'),id('Drill Synchron')],selected:[0,1,2,4,8]},content);
 assert.equal(scoreCard(id('Effect Veiler'),scarce).copyAdvice.target,2);
});

test('post-shop evolution compares whole-deck swaps and protects anchors and manual stars',async()=>{
 const {deckEvolution}=await import('./merged-api.mjs');
 const names=['Junk Synchron','Junk Synchron','Tuning','Tuning','Quillbolt Hedgehog','Quillbolt Hedgehog','Doppelwarrior','Doppelwarrior','Jet Synchron','Unknown Synchron','Boost Warrior','Turbo Booster','Turbo Booster','Rush Warrior','Effect Veiler','Mystical Space Typhoon','Forbidden Chalice','Torrential Tribute','Dust Tornado','Enemy Controller','Armored Lizard','Uraby','Gusto Thunbolt','Salamangreat Gazelle','Cameraclops','Command Knight','Bright Star Dragon','Scrap Beast','Blade Bounzer','Hieratic Seal of the Sun Dragon Overlord','Junk Warrior','Stardust Dragon','Junk Servant','Graceful Revival','Effect Veiler','T.G. Striker'];
 const pool=names.map(id),run={character:character('Yusei Fudo'),round:3,new_cards_from:32,pool,selected:Array.from({length:32},(_,i)=>i),artifacts:[],card_marks:{[id('Armored Lizard')]:1,[id('T.G. Striker')]:-1},deck_rules:{cards:{}}};
 const c=buildContext(run,content),snapshot=JSON.stringify(run),start=Date.now();
 const evolution=deckEvolution(c);
 assert.equal(evolution.state,'review');assert.ok(evolution.proposals.length>=1);
 assert.ok(evolution.checkedPairs<=86);assert.ok(Date.now()-start<6000);
 assert.ok(evolution.proposals.some(p=>p.add?.newlyAcquired&&(p.add.name==='Junk Servant'||p.add.name==='Graceful Revival')));
 for(const p of evolution.proposals){assert.equal(p.kind,'swap');assert.equal(p.remove.copies,1);assert.equal(p.add.copies,1);assert.notEqual(p.remove.name,'Junk Synchron');assert.notEqual(p.remove.name,'Armored Lizard');assert.notEqual(p.add.name,'T.G. Striker');assert.ok(p.reasons.length);assert.equal(p.evidenceKind,'static-hypothesis');}
 assert.equal(JSON.stringify(run),snapshot);
 const applied=evolution.proposals[0],out=pool.indexOf(applied.remove.cardId),incoming=pool.findIndex((v,i)=>v===applied.add.cardId&&!run.selected.includes(i));
 assert.ok(incoming>=0);
 const updated=buildContext({...run,selected:run.selected.filter(i=>i!==out).concat(incoming)},content);
 assert.ok(!deckEvolution(updated).proposals.some(p=>p.remove.cardId===applied.remove.cardId&&p.add?.cardId===applied.add.cardId));
 const under=buildContext({...run,selected:run.selected.slice(0,20)},content);assert.equal(deckEvolution(under).state,'building');
});

test('evolution trim only above minimum, preserves explicit copy caps and avoids no-op swaps',async()=>{
 const {deckEvolution}=await import('./merged-api.mjs');
 const main=['Junk Synchron','Junk Synchron','Tuning','Tuning','Quillbolt Hedgehog','Quillbolt Hedgehog','Doppelwarrior','Jet Synchron','Unknown Synchron','Boost Warrior','Turbo Booster','Effect Veiler','Effect Veiler','Mystical Space Typhoon','Forbidden Chalice','Torrential Tribute','Dust Tornado','Enemy Controller','Armored Lizard','Uraby','Junk Warrior'];
 const pool=[...main,'Graceful Revival','Junk Servant','Hieratic Seal of the Sun Dragon Overlord'].map(id);
 const baseRun={character:character('Yusei Fudo'),round:0,pool,selected:Array.from({length:21},(_,i)=>i).concat(23),artifacts:[],card_marks:{},deck_rules:{cards:{[id('Graceful Revival')]:0,[id('Junk Servant')]:0}}};
 const c=buildContext(baseRun,content);
 const r=deckEvolution(c);assert.ok(r.proposals.some(p=>p.kind==='remove'&&p.remove.name==='Hieratic Seal of the Sun Dragon Overlord'));
 assert.ok(r.proposals.every(p=>!p.add||!['Graceful Revival','Junk Servant'].includes(p.add.name)));
 const full=buildContext({...baseRun,selected:baseRun.selected.filter(i=>i!==23)},content);
 assert.ok(deckEvolution(full).proposals.every(p=>p.kind!=='remove'));
 const noChanges=buildContext({...baseRun,pool:pool.slice(0,21),selected:Array.from({length:21},(_,i)=>i)},content);
 assert.equal(deckEvolution(noChanges).state,'no-clear-upgrade');
});

test('evolution never removes a retained fusion’s required exact materials even outside its signature',async()=>{
 const {deckEvolution}=await import('./merged-api.mjs');
 const names=['Blade Skater','Etoile Cyber','Polymerization','King of the Swamp','Axe Raider','Armored Lizard','Cameraclops','Command Knight','Bright Star Dragon','Blade Bounzer','Hieratic Seal of the Sun Dragon Overlord','Monster Reborn','Dust Tornado','Mystical Space Typhoon','Forbidden Chalice','Torrential Tribute','Enemy Controller','Effect Veiler','Uraby','Cyber Tutu','Cyber Blader','Raiders Knight','Graceful Revival','Harpie Harpist','Junk Servant'];
 // Keep the known Fusion and its named materials, not a fictional Fusion-substitute route.
 const pool=names.filter(n=>!['Raiders Knight'].includes(n)).map(id),run={character:character('Joey Wheeler'),round:0,pool,new_cards_from:21,selected:Array.from({length:21},(_,i)=>i),artifacts:[],card_marks:{},deck_rules:{cards:{}}};
 const c=buildContext(run,content);assert.equal(materialHint(byName('Cyber Blader'),c.deck,c).code,'materials-proxy');
 const p=deckEvolution(c);assert.ok(p.proposals.every(x=>!['Blade Skater','Etoile Cyber','Polymerization'].includes(x.remove.name)));
});

test('Rose Plant regression: typed access and recovery beat unrelated fillers on the visible 20-card pool',async()=>{
 const {deckEvolution}=await import('./merged-api.mjs');
 const main=['Spore','Turbo Booster','Revival Rose','Twilight Rose Knight','Twilight Rose Knight','Rose Bell of Revelation','Debris Dragon','White Rose Dragon','Witch of the Black Rose','Dandylion','Rose Tentacles','Seed of Flame','Gigantic Cephalotus','Flying Kamakiri #1',"Harpie's Feather Duster",'Forbidden Chalice','Pursuit Chaser','Mother Grizzly','Dust Tornado','Drillago'];
 const extra=['Black Rose Dragon','Crossrose Dragon','Queen of Thorns','Queen of Thorns','Colossal Fighter','Ally of Justice Catastor','Armory Arm','Brionac, Dragon of the Ice Barrier','Hi-Speedroid Puzzle','Clear Wing Fast Dragon','T.G. Hyper Librarian'];
 const spare=['Unknown Synchron','Rose Girl','Rose Fairy','Speedroid Den-Den Daiko Duke','Dark Rose Fairy','Fallen Angel of Roses','Speedroid Maliciousmagnet','Medallion of the Ice Barrier','Thorn of Malice','Gryphon Wing','Speedroid Terrortop','Speedroid Taketomborg','Rose Tentacles','Crossrose Dragon','Cursed Fig','Wall of Ivy','Lonefire Blossom','Level Eater','Shock Surprise','Ancient Fairy Dragon','Gadget Hauler','Morphtronic Magnen','Giant Trunade','Castle Walls','Morphtronic Accelerator','Miracle Fertilizer','Doppelwarrior','Plant Food Chain','Morphtronic Datatron','Fragrance Storm','Morphtronic Cord','Black Garden','Cynet Recovery','Paralyzing Chain','Speed Recovery','Pollinosis','Tuningware'];
 const selected=[...main,...extra],pool=[...selected,...spare].map(id),run={character:character('Akiza Izinski'),round:2,loop:0,pool,selected:selected.map((_,i)=>i),artifacts:[],card_marks:{},deck_rules:{min:20}};
 const c=buildContext(run,content),lone=scoreCard(id('Lonefire Blossom'),c),fert=scoreCard(id('Miracle Fertilizer'),c),girl=scoreCard(id('Rose Girl'),c);
 assert.equal(lone.recommendation,'suggested');assert.ok(lone.evidence.some(e=>e.code==='resource-deck-summon'&&e.selfCost&&e.cardIds.includes(id('Spore'))&&!e.cardIds.includes(id('Rose Tentacles'))));
 assert.ok(girl.evidence.some(e=>e.code==='resource-material-trigger'));
 assert.equal(fert.recommendation,'conditional');assert.ok(fert.evidence.some(e=>e.code==='resource-typed-recovery'&&e.normalRestriction));
 const ev=deckEvolution(c);assert.ok(!ev.proposals.some(p=>p.remove.name==='White Rose Dragon'&&p.add?.name==='Plant Food Chain'));
 assert.ok(ev.proposals.some(p=>p.add?.name==='Lonefire Blossom'));
 // Recreate the reported reversal after the manually accepted suggestions.
 const updates=run.selected.map(i=>pool[i]===id('Drillago')?pool.indexOf(id('Lonefire Blossom')):pool[i]===id('Pursuit Chaser')?pool.indexOf(id('Rose Girl')):pool[i]===id('Mother Grizzly')?pool.indexOf(id('Miracle Fertilizer')):i);
 const after=buildContext({...run,selected:updates},content),plan=deckEvolution(after);
 assert.ok(!plan.proposals.some(p=>p.remove.name==='White Rose Dragon'&&p.add?.name==='Plant Food Chain'));
 assert.ok(!plan.proposals.some(p=>p.remove.name==='Miracle Fertilizer'&&p.add?.name==='Pursuit Chaser'));
 assert.ok(after.balance.recovery>=1);
});
test('typed resource cards do not assume unavailable races or ignore printed summon exclusions',()=>{
 const c=context(['Drillago','Pursuit Chaser','Queen of Thorns','Rose Tentacles'],{relics:[]});
 assert.ok(!scoreCard(id('Lonefire Blossom'),c).evidence.some(e=>e.code==='resource-deck-summon'));
 assert.ok(!scoreCard(id('Miracle Fertilizer'),c).evidence.some(e=>e.code==='resource-typed-recovery'));
});

test('typed resource gates generalize beyond plants and preserve conditional recovery',()=>{
 const c=context(['Battlewasp - Sting the Poison','Battlewasp - Pin the Bullseye','Battlewasp - Twinbow the Attacker','Battlewasp - Arbalest the Rapidfire'],{relics:[]});
 const custom={id:123123124,name:'Typed Test',desc:'Once per turn: You can Tribute 1 face-up Insect monster; Special Summon 1 Insect monster from your Deck.',race:'Insect',level:3,data:{type:33}};
 c.index=new Map(c.index).set(custom.id,custom);
 assert.ok(scoreCard(custom.id,c).evidence.some(e=>e.code==='resource-deck-summon'&&e.targetCount===4&&e.selfCost));
 const rose=context(['Spore','Dandylion','White Rose Dragon','Seed of Flame','Gigantic Cephalotus'],{relics:[]});
 assert.ok(scoreCard(id('White Rose Dragon'),rose).evidence.some(e=>e.code==='resource-tuner-extension'&&e.cardIds.includes(id('Spore'))));
 assert.ok(scoreCard(id('Plant Food Chain'),rose).evidence.some(e=>e.code==='resource-typed-recovery'&&e.destructive&&e.points===2));
});

test('Rose 29/30 regression: bidirectional access, optional branch, anti-synergy and response quality',async()=>{
 const {liveBuildPlan}=await import('./merged-api.mjs');
 const {deckEvolution}=await import('./merged-api.mjs');
 const {balanceProfile}=await import('./merged-api.mjs');
const main=['Lonefire Blossom','White Rose Dragon','Seed of Flame','Gigantic Cephalotus','Flying Kamakiri #1','Turbo Booster','Revival Rose','Pursuit Chaser','Twin-Headed Behemoth','Debris Dragon','Rose Girl','Witch of the Black Rose','Spore','Spore','Speed Recovery','Pollinosis','Dandylion',"Harpie's Feather Duster",'Gryphon Wing','Rose Tentacles','Rose Bell of Revelation','Miracle Fertilizer','Twilight Rose Knight','Twilight Rose Knight','Forbidden Chalice','Dust Tornado','Morphtronic Cord','Unknown Synchron','Speedroid Den-Den Daiko Duke'];
const extra=['Black Rose Dragon','Crossrose Dragon','Hi-Speedroid Puzzle','Queen of Thorns','Queen of Thorns','Clear Wing Fast Dragon','Colossal Fighter','Ally of Justice Catastor','Armory Arm','Brionac, Dragon of the Ice Barrier','T.G. Hyper Librarian'];
const spare=['Mother Grizzly','Banisher of the Light','Worm Drake','Rose Fairy','Kycoo the Ghost Destroyer','Drillago','Dark Rose Fairy','Fallen Angel of Roses','Morphtronic Accelerator','Medallion of the Ice Barrier','Morphtronic Magnen','Morphtronic Datatron','Thorn of Malice','Thorn of Malice','Speedroid Terrortop','Speedroid Taketomborg','Red Rose Dragon','Rose Tentacles','Crossrose Dragon','Rose Bell of Revelation','Twilight Rose Knight','Shock Surprise','Gadget Hauler','Tytannial, Princess of Camellias','Cursed Fig','Wall of Ivy','Plant Food Chain','Level Eater','Waboku','The Tricky','Spirit Reaper','Ancient Fairy Dragon','The Selection','Castle Gate','Silent Doom','Giant Trunade','Castle Walls','Doppelwarrior','Fragrance Storm','Red Dragon Archfiend','Black Garden','Cynet Recovery','Paralyzing Chain','Trap of Darkness','Tuningware','Effect Veiler','Speedroid Maliciousmagnet'];

 const selected=[...main,...extra],pool=[...selected,...spare].map(id),run={character:character('Akiza Izinski'),round:4,loop:0,pool,selected:selected.map((_,i)=>i),artifacts:[],card_marks:{},deck_rules:{min:30}};
 const ctx=buildContext(run,content),get=n=>scoreCard(id(n),ctx);
 const tyt=get('Tytannial, Princess of Camellias'),red=get('Red Rose Dragon'),grizzly=get('Mother Grizzly'),banisher=get('Banisher of the Light'),veiler=get('Effect Veiler');
 assert.equal(tyt.recommendation,'suggested');assert.ok(tyt.evidence.some(e=>e.code==='engine-reachable-payoff'&&e.cardIds.includes(id('Lonefire Blossom'))&&e.cardIds.includes(id('Rose Bell of Revelation'))));
 assert.ok(red.evidence.some(e=>e.code==='engine-material-followup'&&e.cardIds.includes(id('White Rose Dragon'))&&e.synchroIds.includes(id('Black Rose Dragon'))));assert.ok(red.warnings.some(w=>w.code==='optional-target-missing'));assert.ok(!red.warnings.some(w=>w.code==='target-missing'));
 assert.notEqual(grizzly.recommendation,'suggested');assert.ok(grizzly.warnings.some(w=>w.code==='engine-missing-recruit-target'));
 assert.equal(banisher.recommendation,'none');assert.ok(banisher.warnings.some(w=>w.code==='engine-conflict-gy'&&w.cardIds.includes(id('Spore'))));
 assert.equal(veiler.recommendation,'suggested');assert.equal(balanceProfile(byName('Morphtronic Cord'),ctx.deck).interaction,false);assert.equal(balanceProfile(byName('Gryphon Wing'),ctx.deck).interaction,false);
 assert.equal(liveBuildPlan(ctx,id=>scoreCard(id,ctx)).next.name,'Tytannial, Princess of Camellias');
 const full=buildContext({...run,selected:[...run.selected,pool.indexOf(id('Tytannial, Princess of Camellias'))]},content);
 assert.ok(full.balance.directTutor>ctx.balance.directTutor);
 const evolution=deckEvolution(full);
 const linked=evolution.packages.find(p=>p.links.some(l=>l.from===id('Speedroid Terrortop')&&l.to===id('Speedroid Taketomborg')));
 assert.ok(linked);assert.ok(linked.add.some(c=>c.name==='Speedroid Taketomborg'));assert.ok(linked.conditions.some(c=>c.cardId===id('Speedroid Taketomborg')&&c.code==='summon-lock'));
 for(const packageRow of evolution.packages){assert.equal(packageRow.add.length,packageRow.remove.length);assert.ok(packageRow.add.length>=2&&packageRow.add.length<=3);assert.ok(packageRow.changes.some(c=>c.delta>0));assert.ok(!packageRow.remove.some(c=>c.name==='Lonefire Blossom'||c.name==='Tytannial, Princess of Camellias'));for(const c of packageRow.add)assert.ok(full.ownedCounts.get(c.cardId)>=(full.deckCounts.get(c.cardId)||0)+1);}
 assert.ok(!evolution.proposals.some(p=>p.add?.name==='Banisher of the Light'));
});
test('effect graph cross-engine target gates: attribute, ATK, tuner and optional targets',async()=>{
 const {effectEdges,effectTargets,engineRelations}=await import('./merged-api.mjs');
 const search=byName('Speedroid Terrortop'),target=byName('Speedroid Taketomborg'),wrong=byName('Rose Girl');
 const edge=effectEdges(search).find(e=>e.kind==='search');assert.ok(edge.independent);assert.deepEqual(effectTargets(search,[target,wrong],edge).map(c=>c.name),['Speedroid Taketomborg']);
 const recruiter=byName('Mother Grizzly'),water=byName('Deep Sea Diva'),notWater=byName('Lonefire Blossom');
 const recruitEdge=effectEdges(recruiter).find(e=>e.kind==='summon');assert.ok(recruitEdge.battle);assert.deepEqual(effectTargets(recruiter,[water,notWater],recruitEdge).map(c=>c.name),['Deep Sea Diva']);
 const red=byName('Red Rose Dragon');assert.ok(!engineRelations(red,[byName('White Rose Dragon'),byName('Spore')],{synchro:true}).evidence.some(e=>e.code==='engine-material-followup'));
});

test('weak fallback body is conditional, incompatible typed equip is rejected, and temporary control counts as response',async()=>{
 const names=['Sanga of the Thunder','Kazejin','Suijin','Gate Guardian','Beta The Magnet Warrior','Book of Moon','Enemy Controller','Wall Shadow','Spirit Barrier','Granmarg the Rock Monarch','Trap Hole','Castle of Dark Illusions','Gazelle the King of Mythical Beasts','Tribe-Infecting Virus','Breaker the Magical Warrior','Valkyrion the Magna Warrior','Mother Grizzly','Shining Angel','Dragon Treasure','Change of Heart'];
 const c=context(names,{character:'Paradox Brothers',relics:[],selected:Array.from({length:16},(_,i)=>i)});
 const equip=scoreCard(id('Dragon Treasure'),c),recruit=scoreCard(id('Mother Grizzly'),c),control=scoreCard(id('Change of Heart'),c);
 assert.equal(equip.recommendation,'none');assert.ok(equip.warnings.some(w=>w.code==='engine-missing-response-cost'));
 assert.notEqual(recruit.recommendation,'suggested');assert.ok(recruit.warnings.some(w=>w.code==='engine-missing-recruit-target'));
 assert.ok(control.roles.includes('interact')||control.evidence.some(e=>e.code==='balance-interaction')|| (await import('./merged-api.mjs')).balanceProfile(byName('Change of Heart'),c.deck).interaction);
});

test('distinct engine resources preserved: One for One paid access, Gokipole GY payoff and Hirume extender',async()=>{
 const synch=context(['Junk Synchron','Jet Synchron','Unknown Synchron','Boost Warrior','Turbo Booster','One for One','Junk Warrior'],{character:'Yusei Fudo',relics:[]});
 const one=scoreCard(id('One for One'),synch);assert.ok(one.evidence.some(e=>e.code==='engine-cost-access'&&e.cardIds.includes(id('Jet Synchron'))&&e.cardIds.includes(id('Unknown Synchron'))));
 const insect=context(['Gokipole','Graceful Charity','Insect Knight','Giant Flea','Battlewasp - Sting the Poison','Battlewasp - Twinbow the Attacker'],{relics:[]});
 const g=scoreCard(id('Gokipole'),insect);assert.ok(g.evidence.some(e=>e.code==='engine-gy-payoff'&&e.setupIds.includes(id('Graceful Charity'))&&e.cardIds.includes(id('Insect Knight'))));
 const bujin=context(['Bujin Hirume','Bujin Yamato','Bujin Mikazuchi','Bujingi Crane'],{relics:[]});
 assert.ok(scoreCard(id('Bujin Hirume'),bujin).evidence.some(e=>e.code==='engine-banish-extender'&&e.cardIds.includes(id('Bujin Yamato'))));
});

test('AIO 3.1.3 exact revised Nordic and Iron Chain effects preserve versioned constraints',async()=>{
 const {relicGraph,relicFingerprint}=await import('./merged-api.mjs');const rows=new Map(aio['relics.json'].add.map(r=>[r.key,r]));
 const newer=rows.get('rd_start_nordic_feast');if(!newer||relicFingerprint(newer.description)!=='d141a2a1')return;
 const c=context(['Odin, Father of the Aesir','Guldfaxe of the Nordic Beasts'],{relics:[]});const g=relicGraph(byName('Guldfaxe of the Nordic Beasts'),{...newer},c);
 assert.equal(g.status,'conditional');assert.ok(g.costs.includes('tribute-own-nordic-non-token'));assert.ok(g.locks.includes('tokens-synchro-aesir-only'));
 const iron=rows.get('rd_start_solitary_confinement');const chain=context(['Iron Chain Coil','Poison Chain'],{relics:[]});const search=relicGraph(byName('Poison Chain'),iron,chain);assert.equal(search.status,'conditional');assert.ok(search.results.includes('search-poison-or-paralyzing-chain'));
 assert.equal(relicGraph(byName('Poison Chain'),iron,context(['Poison Chain'],{relics:[]})).status,'missing-static-resource');
});
