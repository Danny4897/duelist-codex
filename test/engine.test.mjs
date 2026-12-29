import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const fixtureDir=process.env.YGORD_FIXTURE_DIR||fileURLToPath(new URL('../../../rogue-lab/',import.meta.url));
import {BITS,buildContext,getRunMarks,variantOf,matchesStatCondition,relicMatches,materialHint,scoreCard,rankCards,analyzePack,forgeHints,makeExport} from '../src/engine.js';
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
 const {rankPaths}=await import('../src/route-engine.js');const c=context(['Battlewasp - Sting the Poison','Battlewasp - Twinbow the Attacker','Battlewasp - Azusa the Ghost Bow']);
 const item=(position,key,curses=[])=>({position,boss:false,revealed:false,reward:key?{category:{key,label:key}}:{},curses});
 let ranked=rankPaths([item(1,'wind'),item(2,'wind',[{key:'no_specials',count:1,name:'No specials'}])],c,{lp:9000});assert.equal(ranked.best,1);assert.ok(ranked.list[1].risk>0);assert.ok(ranked.list[0].fit>0);
 ranked=rankPaths([item(1,'wind'),item(2,'wind')],c);assert.equal(ranked.best,null);assert.equal(ranked.tie,true);
 ranked=rankPaths([item(1,'unknown-mod-category'),item(2,'unknown-mod-category')],c);assert.equal(ranked.best,null);assert.equal(ranked.meaningful,false);
});

test('export does not guess game version and conditional Fusion gate survives recovery',()=>{
 const c=context(['Gem-Knight Garnet','Gem-Knight Sapphire','Gem-Knight Tourmaline'],{relics:[]});const out=makeExport(c,[],{scope:'deck'});assert.equal(out.gameVersion,'unknown');assert.equal(out.context.compatibilityTarget,'0.2.70');assert.equal(out.context.runtimeVersionVerified,false);const row=scoreCard(id('Gem-Knight Fusion'),c,{location:'shop'});assert.equal(row.recommendation,'conditional');assert.ok(row.warnings.some(w=>w.code==='fusion-extra-missing'));
});
test('fused rule version fingerprint and recipe are separate from actual stats',async()=>{
 const {relicGraph,relicFingerprint,RELIC_GRAPH}=await import('../src/relic-graph.js');const c=context(['Battlewasp - Sting the Poison','Battlewasp - Pin the Bullseye'],{relics:['insect_swarm']});const r=c.relics[0];assert.equal(relicFingerprint(r.description),RELIC_GRAPH.insect_swarm.hash);assert.ok(r.fusionRecipe.length>=2);const match=relicMatches(byName('Battlewasp - Dart the Hunter'),r,c);assert.equal(match.statPoints,3);assert.equal(match.conditionalPoints,1);assert.equal(match.graph.status,'conditional');assert.ok(match.hits.some(h=>h.code==='relic-graph'&&h.fusionRecipe.length));assert.equal(relicMatches(byName('Monster Reborn'),r,c).points,0);assert.equal(relicGraph(byName('Battlewasp - Dart the Hunter'),{...r,description:r.description+' changed'},c).status,'changed-definition');assert.equal(relicFingerprint('   '+r.description.toUpperCase()+'   '),RELIC_GRAPH.insect_swarm.hash);
});
test('unsupported textual mention of opponent Fusion is not a positive synergy',()=>{const result=relicMatches(byName('Cyber Blader'),{key:'not-audited',description:'If your opponent Fusion Summons: they may target a Fusion Monster.',info:{filter:'Warrior'}},context([],{relics:[]}));assert.equal(result.points,0);assert.equal(result.graph.status,'unsupported');});
test('real AIO 3.1.0 additions: locked target predicates, cost, physical prerequisite, conservative score',async(t)=>{
 const {relicGraph,relicFingerprint,RELIC_GRAPH}=await import('../src/relic-graph.js');const all=new Map(aio['relics.json'].add.map(r=>[r.key,r]));if(!all.has('rd_start_arachne_tactics')){t.skip('AIO 3.0.39 fixture predates 3.1.0');return;}const makeRelic=k=>{const r=all.get(k);assert.ok(r,k);return {key:k,name:r.name,description:r.description,info:{}};};for(const [key,d] of Object.entries(RELIC_GRAPH))if(key.startsWith('rd_'))assert.equal(relicFingerprint(makeRelic(key).description),d.hash,key);
 const empty=context([],{relics:[]});const g=(n,k,c=empty)=>relicGraph(byName(n),makeRelic(k),c);
 assert.equal(g('Insect Queen','rd_start_arachne_tactics').status,'conditional');assert.ok(g('Insect Queen','rd_start_arachne_tactics').conditions.includes('opponent-no-faceup-attack'));assert.equal(g('Battlewasp - Sting the Poison','rd_start_arachne_tactics').status,'not-applicable');assert.equal(g('Summoned Skull','rd_start_arachne_tactics').status,'not-applicable');
 assert.ok(g('Battlewasp - Sting the Poison','rd_start_cutaneous_myiasis').costs.includes('send-opponent-owned-monster-to-gy'));assert.equal(g('Insect Queen','rd_start_cutaneous_myiasis').status,'not-applicable');assert.ok(g('Swap Frog','rd_start_frog_prince').costs.includes('discard-one'));assert.equal(g('T.A.D.P.O.L.E.','rd_start_frog_prince').status,'conditional');assert.equal(g('Slime Toad','rd_start_frog_prince').status,'not-applicable');assert.equal(g('Toadally Awesome','rd_start_frog_prince').status,'not-applicable');
 assert.equal(g('Summoned Skull','rd_start_frognarch').status,'missing-static-resource');assert.equal(g('Summoned Skull','rd_start_frognarch',context(['Treeborn Frog'],{relics:[]})).status,'conditional');assert.equal(g('Battlewasp - Twinbow the Attacker','rd_attunement',context(['Battlewasp - Pin the Bullseye'],{relics:[]})).status,'missing-static-resource');assert.equal(g('Battlewasp - Twinbow the Attacker','rd_attunement',context(['Battlewasp - Pin the Bullseye','Hi-Speedroid Chanbara'],{relics:[]})).status,'conditional');assert.ok(g('Guldfaxe of the Nordic Beasts','rd_start_nordic_feast',context(['Odin, Father of the Aesir'],{relics:[]})).locks.includes('tokens-synchro-aesir-only'));assert.equal(g('Mokey Mokey','rd_start_mokey_mokey_day_off',context(['Mokey Mokey','Mokey Mokey'],{relics:[]})).status,'missing-static-resource');assert.equal(g('Mokey Mokey','rd_start_mokey_mokey_day_off',context(Array(5).fill('Mokey Mokey'),{relics:[]})).status,'conditional');
 const isolated={...empty,relics:[makeRelic('rd_start_arachne_tactics')]};const row=scoreCard(id('Insect Queen'),isolated,{location:'shop'});assert.equal(row.recommendation,'conditional');assert.equal(row.score,1);assert.equal(scoreCard(id('Summoned Skull'),isolated,{location:'shop'}).recommendation,'none');
 const {scorePath}=await import('../src/route-engine.js');const raw=all.get('rd_start_arachne_tactics');const c=context(['Insect Queen','Summoned Skull','Battlewasp - Sting the Poison'],{relics:[]});c.routeCatalog={...c.routeCatalog,artifacts:{...c.routeCatalog.artifacts,[raw.key]:[raw.name,raw.price,raw.description]},artifactInfo:{...c.routeCatalog.artifactInfo,[raw.key]:{}}};const result=scorePath({position:1,boss:false,revealed:false,reward:{relic:{key:raw.key,label:raw.name}},curses:[]},c);assert.equal(result.relic.matches,0);assert.equal(result.relic.conditionalMatches,1);assert.equal(result.relic.points,1);assert.equal(result.relic.conditionalEvidence[0].cardId,id('Insect Queen'));
});
