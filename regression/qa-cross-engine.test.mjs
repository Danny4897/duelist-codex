// Independent fixtures, all outside the installed game. No live save or replay input.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {
  buildContext,materialHint,shopRelicAdvice,scorePath,appendShopRelicAdvice,
  coachConnectedHint,learnCreate,learnPreferences,learnMerge,learnImportRecords
} from './merged-api.mjs';

const base=JSON.parse(fs.readFileSync(path.join(process.env.YGORD_FIXTURE_DIR,'game/content.json')));
const aio=JSON.parse(execFileSync(process.env.QA_PYTHON||'python',['-c',
  "import json,sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps([json.loads(z.read(n))['add'] for n in ('cards/cards.json','relics.json')]))",
  process.env.YGORD_AIO_FIXTURE_ZIP],{maxBuffer:32*1024*1024}));
const cards=[...new Map([...base.cards,...aio[0]].map(c=>[c.id,c])).values()];
const catalog={...base,version:'0.2.72',cards,artifacts:{...base.artifacts},artifactInfo:{...base.artifactInfo}};
for(const item of aio[1]){
  catalog.artifacts[item.key]=item;
  if(item.info)catalog.artifactInfo[item.key]=item.info;
}
const names=new Map(cards.map(c=>[c.name,c]));
function card(n){const c=names.get(n);assert.ok(c,'Missing card '+n);return c;}
function deck(chosen,reserve=[],artifacts=[],content=catalog){
  const pool=[...chosen,...reserve].map(n=>card(n).id);
  return buildContext({character:0,variant:0,pool,selected:chosen.map((_,i)=>i),artifacts,
    deck_rules:{min:20,extra:15,cards:{}}},content);
}
function route(names,reserve=[]){
  const ctx=deck(names,reserve);
  return materialHint(card(names[0]),ctx.deck,ctx);
}
const proxy=(names,reserve)=>route(names,reserve)?.code==='materials-proxy';
function check(key,ctx,positive){
  const row=shopRelicAdvice(key,ctx);
  const pathRow=scorePath({position:1,reward:{relic:{key}},curses:[]},ctx).relic;
  assert.equal(row.points>0,positive,key+' points');
  assert.equal(row.recommendation!=='none',positive,key+' badge');
  assert.equal(pathRow.points,row.points,key+' shop vs path');
  return row;
}
test('QA01 Fusion needs an action, not an outcome mentioned by De-Fusion',()=>{
  const parts=['Elemental HERO Flame Wingman','Elemental HERO Avian','Elemental HERO Burstinatrix'];
  check('machine_foundry',deck([...parts,'Polymerization']),true);
  check('machine_foundry',deck([...parts,'De-Fusion'],['Polymerization']),false);
  check('machine_foundry',deck([parts[0],parts[1],'Polymerization'],[parts[2]]),false);
  check('machine_foundry',deck([...parts,'Gem-Knight Fusion']),false);
});
test('QA02 Contact banish is a placement witness but not a Fusion Summon',()=>{
  const parts=['XY-Dragon Cannon','X-Head Cannon','Y-Dragon Head'];
  assert.equal(route(parts).route,'contact-banish');
  assert.ok(!proxy(parts.slice(0,2),[parts[2]]));
  check('machine_foundry',deck([...parts,'Polymerization']),false);
});
test('QA03 Named Ritual requires actual Main tributes and actual spell',()=>{
  const pair=['Black Luster Soldier','Black Luster Ritual'];
  check('ritual_incense',deck([...pair,'Alexandrite Dragon','Alexandrite Dragon']),true);
  check('ritual_incense',deck([...pair,'Dark Magician']),false);
  check('ritual_incense',deck([pair[0],'Black Illusion Ritual','Blue-Eyes White Dragon']),false);
  check('ritual_incense',deck([...pair,'Number 90: Galaxy-Eyes Photon Lord']),false);
  assert.equal(check('ritual_incense',deck(pair,['Blue-Eyes White Dragon']),false).assessment,'future-owned-only');
  check('boss_monster',deck(pair),false);
  check('boss_monster',deck([...pair,'Blue-Eyes White Dragon']),true);
  assert.equal(route(['Black Luster Ritual']),null);
});
test('QA04 Extra-only locks do not block a Main Deck Ritual',()=>{
  const lock=['cursed_rd_stewards_embargo'];
  check('ritual_incense',deck(['Relinquished','Black Illusion Ritual','Kuriboh'],[],lock),true);
  check('ritual_incense',deck(['Relinquished','Black Illusion Ritual'],[],lock),false);
  check('machine_foundry',deck(['Elemental HERO Flame Wingman','Elemental HERO Avian','Elemental HERO Burstinatrix','Polymerization'],[],lock),false);
});
test('QA05 Synchro restrictions on individual bodies and their partners',()=>{
  const pair=['X-Saber Airbellum','XX-Saber Boggart Knight'];
  assert.ok(proxy(['X-Saber Urbellum',...pair]));
  assert.ok(!proxy(['Black Rose Dragon',...pair]));
  assert.ok(proxy(['Scrap Dragon','Scrap Beast','Scrap Chimera']));
  assert.ok(!proxy(['Stardust Dragon','Scrap Beast','Scrap Chimera']));
  assert.ok(!proxy(['Scrap Dragon','Harmonizing Magician','Scrap Chimera']));
  assert.ok(!proxy(['Scrap Dragon','Debris Dragon','Alexandrite Dragon']));
  assert.ok(proxy(['Black Rose Dragon','Debris Dragon','Jerry Beans Man']));
});
test('QA06 Xyz family cannot be substituted with a same-Level unrelated body',()=>{
  const example=['Madolche Teacher Glassouffle','Madolche Magileine','Madolche Messengelato'];
  assert.equal(route(example).route,'same-level-copies');
  assert.ok(!proxy([example[0],example[1],'Vorse Raider'],[example[2]]));
  assert.ok(!proxy(example.slice(0,2)));
});
test('QA07 Pendulum class and co-material lock, plus Link positive and negative',()=>{
  assert.ok(proxy(['Timestar Magician','Purple Poison Magician','Black Fang Magician']));
  assert.ok(!proxy(['Timestar Magician','Purple Poison Magician','Gagaga Magician']));
  assert.ok(proxy(['Abyss Dweller','Harmonizing Magician','Black Fang Magician']));
  assert.ok(!proxy(['Abyss Dweller','Harmonizing Magician','Vorse Raider']));
  assert.ok(proxy(['Link Spider','Vorse Raider']));
  assert.ok(!proxy(['Link Spider','Kuriboh'],['Vorse Raider']));
  assert.ok(!proxy(['LANphorhynchus','Link Spider','Vorse Raider']));
});
test('QA08 Xyz trigger cannot borrow a later detach from its own summon',()=>{
  const route=['Photon Thrasher','Photon Crusher','Photon Papilloperative'];
  const k='rder_ar_122';
  check(k,deck([...route,'Foolish Burial','Photon Crusher']),true);
  check(k,deck(route),false);
  check(k,deck([...route,'Foolish Burial']),false);
  assert.equal(check(k,deck([...route,'Foolish Burial'],['Photon Crusher']),false).assessment,'future-owned-only');
  check(k,deck([...route,'Foolish Burial','Photon Crusher'],[],['cursed_rd_stewards_embargo']),false);
});
test('QA09 Distinguish hand cost and directly sent Pendulum vs. no GY supplier',()=>{
  const k='rder_ar_082', cost='Blaster, Dragon Ruler of Infernos';
  for(const name of ['Fire Hand','Igknight Paladin']){
    check(k,deck([name,'Foolish Burial',cost]),true);
    check(k,deck([name,cost],['Foolish Burial']),false);
    check(k,deck([name,'Foolish Burial'],[cost]),false);
  }
});
test('QA10 Banish is not a return and a Rank is not a Level',()=>{
  const setup=['Photon Thrasher','Photon Crusher','Photon Lead','Starliege Lord Galaxion'];
  check('rder_zx_09',deck([...setup,'Galaxy-Eyes Photon Dragon']),true);
  check('rder_zx_09',deck([...setup,'Eclipse Wyvern'],['Galaxy-Eyes Photon Dragon']),false);
  check('boss_monster',deck([...setup,'Number 90: Galaxy-Eyes Photon Lord']),false);
});
test('QA11 A semantic veto must survive the native stat pass and the path scorer',()=>{
  const c=deck(['Kuriboh','Alexandrite Dragon']);
  check('sword',c,true);
  for(const k of ['cursed_blood_crown','gaia_plate']){
    const row=check(k,c,false);
    assert.ok(row.statMatches.length);
    assert.equal(row.assessment,'partial-unscored');
  }
});
test('QA12 List copy separates unknown, future, incomplete and positive evidence',()=>{
  const custom={...catalog,artifacts:{...catalog.artifacts,opaque:['Opaque',30,'Unresolved scenario.']}};
  const ctx=deck(['Kuriboh','Black Luster Soldier','Black Luster Ritual'],['Blue-Eyes White Dragon'],[],custom);
  // Only test the structure and text contract; this is not a rendering test.
  const doc={createElement(tag){return {ownerDocument:doc,tag,nodes:[],textContent:'',append(...nodes){this.nodes.push(...nodes);}}}};
  const root=doc.createElement('main');
  const rows=['opaque','ritual_incense','cursed_blood_crown'].map(k=>shopRelicAdvice(k,ctx));
  appendShopRelicAdvice(root,rows,{language:'it'});
  const section=root.nodes[0];assert.doesNotMatch(section.nodes[0].textContent,/utili/i);
  const copy=section.nodes.at(-1).nodes.map(n=>n.textContent).join(' ');
  assert.match(copy,/non valutata/);assert.match(copy,/non selezionate/);assert.match(copy,/da verificare/);
  const positive=doc.createElement('main');
  appendShopRelicAdvice(positive,[shopRelicAdvice('sword',ctx)],{language:'it'});
  assert.match(positive.nodes[0].nodes[1].nodes[1].textContent,/statica/i);
});

test('QA18 Valid Fusion clauses remain reachable without confusing a past Fusion Summon or named lock',()=>{
  const heroes=['Elemental HERO Avian','Elemental HERO Burstinatrix'];
  const evil=['Evil HERO Inferno Wing',...heroes];
  assert.ok(proxy([...evil,'Dark Fusion']));
  assert.ok(!proxy([...evil,'Polymerization']));
  const flame=['Elemental HERO Flame Wingman',...heroes];
  assert.ok(!proxy([...flame,'Dark Fusion']));
  assert.ok(proxy([...flame,'Invocation']));
  assert.ok(proxy([...flame,'Fusion Substitute']));
  assert.ok(!proxy([...flame,'Dark Contract with the Swamp King']));
  assert.ok(proxy(["D/D/D Oracle King d'Arc",'D/D Savant Kepler','D/D Swirl Slime','Dark Contract with the Swamp King']));
  assert.ok(!proxy([...flame,'Fusion Recovery']));
});
