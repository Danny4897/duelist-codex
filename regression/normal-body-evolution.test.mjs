import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {buildContext,scoreCard,makeExport} from './merged-api.mjs';
import {deckEvolution} from './merged-api.mjs';
import {engineRelations} from './merged-api.mjs';

const base=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json'));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(z.read('cards/cards.json').decode())`,process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:30*1024*1024}));
const vanilla=base.cards,extended=[...new Map([...vanilla,...aio.add].map(c=>[c.id,c])).values()];
function fixture(cards,selected,incoming,{marks={},character=0,variant=0,artifacts=['mage']}={}){
 const byName=new Map(cards.map(c=>[c.name,c])),ids=names=>names.map(n=>{assert.ok(byName.has(n),n);return byName.get(n).id;});
 return buildContext({character,variant,round:0,deck_rules:{min:20,copies:3},pool:ids([...selected,...incoming]),selected:selected.map((_,i)=>i),card_marks:Object.fromEntries(Object.entries(marks).map(([name,value])=>[ids([name])[0],value])),artifacts},{...base,cards},{});
}
// Constructed regression, not the user's exact deck or save; official cards and loadout.
const yugi=['Dark Magician','Dark Magician Girl','Ancient Elf','Ancient Sorcerer','Aqua Madoor','Doriado',"Fairy's Gift",'Gemini Elf','Maiden of the Moonlight','Mystical Elf','Neo the Magic Swordsman','Rogue Doll','Sorcerer of the Doomed','The Illusory Gentleman','Axe Raider','Vorse Raider','Kuriboh','Celtic Guardian','Silver Fang','Mystical Space Typhoon'];
const white='Skilled White Magician';
for(const [label,catalog] of [['vanilla',vanilla],['AIO',extended]]){
 test(label+' Yami Yugi full deck: actionable strong body swap despite full body quota; physical copy and favorite protected',()=>{
  const ctx=fixture(catalog,yugi,[white],{marks:{'Dark Magician':1,'Doriado':1}});
  assert.equal(ctx.balance.main,20);assert.equal(ctx.balance.bodyGap,0);
  const c=catalog.find(c=>c.name===white),res=deckEvolution(ctx);
  const p=res.proposals.find(p=>p.add?.name===white);
  assert.ok(p,JSON.stringify(res)); assert.ok(p.reasons.includes('evolve-power')); assert.ok(!['Dark Magician','Doriado'].includes(p.remove.name));
  assert.equal(p.add.copies,1);
  const row=scoreCard(c.id,ctx);
  assert.ok(!row.evidence.some(e=>e.code==='engine-spell-counter-access'));
 });
 test(label+' exact spell counter target and sufficient spell density, never Dark Magician for Skilled White',()=>{
  const by=n=>catalog.find(c=>c.name===n),whiteCard=by(white);
  const deck=[...yugi.slice(0,16),'Buster Blader','Mystical Space Typhoon','Book of Moon','Dark Hole'].map(by);
  const valid=engineRelations(whiteCard,deck).evidence.find(e=>e.code==='engine-spell-counter-access');
  assert.deepEqual(valid.cardIds,[by('Buster Blader').id]);assert.equal(valid.spellCopies,3);
  assert.ok(!engineRelations(whiteCard,deck.filter(c=>c.name!=='Buster Blader')).evidence.some(e=>e.code==='engine-spell-counter-access'));
  assert.ok(!engineRelations(whiteCard,deck.filter(c=>c.name!=='Book of Moon')).evidence.some(e=>e.code==='engine-spell-counter-access'));
 });
}
test('An absent-target non-body payoff stays out; effect-body fallback must improve actual weak normals',()=>{
 const ctx=fixture(extended,yugi,['Crystal Beacon','Skilled White Magician']);
 const p=deckEvolution(ctx).proposals;
 assert.ok(!p.some(x=>x.add?.name==='Crystal Beacon'));
 assert.ok(p.some(x=>x.add?.name===white));
});
test('At full body quota a genuinely stronger independent body can displace an empty normal without any archetype score',()=>{
 // Remove all preexisting Vorse: the fixture now has a spare distinct incoming
 // in the actual collection and no native effect/relic affinity for it.
 const by=n=>vanilla.find(c=>c.name===n),names=vanilla.filter(c=>c.data.type===17&&c.level===4&&c.atk>=1400&&c.atk<=1500&&c.defense<=1200).slice(0,20).map(c=>c.name);
 assert.equal(names.length,20);
 const context=fixture(vanilla,names,['Vorse Raider'],{artifacts:[],character:1,marks:{'Dark Magician':1,'Doriado':1}});
 const c=by('Vorse Raider');
 assert.equal(context.balance.bodyGap,0);
 assert.ok(scoreCard(c.id,context).evidence.some(e=>e.code==='body-upgrade')); // Astra exposes the proven upgrade directly, not just during swap review
 const swap=deckEvolution(context).proposals.find(p=>p.add?.cardId===c.id);
 assert.ok(swap,JSON.stringify(deckEvolution(context)));
 assert.ok(swap.reasons.includes('evolve-power'));
});
test('Yami Yugi homogeneous Spellcaster bodies with mage relic still replace low-stat normals despite equal relic affinity',()=>{
 const selected=['Ancient Elf','Aqua Madoor',"Fairy's Gift",'Gemini Elf','Maiden of the Moonlight','Mystical Elf','Neo the Magic Swordsman','Rogue Doll','Sorcerer of the Doomed','The Illusory Gentleman','Akakieisu','Ancient Sorcerer','Boo Koo','Curtain of the Dark Ones','Djinn the Watcher of the Wind','Doriado','Eldeen','Fairywitch','Flame Manipulator','Mystical Space Typhoon'];
 const ctx=fixture(vanilla,selected,[white]);
 assert.equal(ctx.balance.bodyGap,0);
 const res=deckEvolution(ctx);
 assert.ok(res.proposals.some(p=>p.add?.name===white&&p.reasons.includes('evolve-power')),JSON.stringify(res));
 const exported=makeExport(ctx,ctx.poolCards.map(c=>scoreCard(c.id,ctx)),{scope:'deck'});
 assert.deepEqual(exported.context.deckEvolution.proposals,res.proposals);
});
