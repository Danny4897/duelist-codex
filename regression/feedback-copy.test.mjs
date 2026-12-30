import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {buildContext,scoreCard} from './merged-api.mjs';
import {liveBuildPlan} from './merged-api.mjs';
const root=fileURLToPath(new URL('../..',import.meta.url));
const base=JSON.parse(readFileSync(path.join(process.env.YGORD_FIXTURE_DIR||path.join(root,'native-fixture'),'game/content.json')));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys\nwith zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json']}))`,process.env.YGORD_AIO_FIXTURE_ZIP||path.join(root,'native-fixture/aio.zip')],{maxBuffer:30*1024*1024}));
const content={...base,cards:[...base.cards,...aio['cards/cards.json'].add],characters:[...base.characters,...aio['characters.json'].add]};
const byName=n=>{const c=content.cards.find(c=>c.name.toLowerCase()===n.toLowerCase());assert.ok(c,n);return c;};
const id=n=>byName(n).id,poly=id('Polymerization');
const core=['Blade Skater','Blade Skater','Etoile Cyber','Etoile Cyber','Polymerization','Cyber Blader','Cyber Blader'];
const fillers=['Axe Raider','Breaker the Magical Warrior','Sangan','Mystical Space Typhoon','D.D. Warrior Lady','Cyber Tutu','Cyber Tutu','Cyber Tutu','Magician of Faith','Giant Rat','Mirror Force','Reinforcement of the Army'];
const available=['Polymerization','Polymerization'];
function context(deck,extras=available,round=2,options={}){
 const pool=[...deck,...extras].map(id);
 return buildContext({character:content.characters.findIndex(x=>x.name==='Alexis Rhodes'),round,loop:0,artifacts:[],pool,selected:deck.map((_,i)=>i),card_marks:{},...options},content);
}
test('20-card physical Cyber Blader engine recommends second Polymerization and stops at its target',()=>{
 let c=context([...core,...fillers]);const row=scoreCard(poly,c);
 assert.equal(row.copyAdvice.target,2);assert.equal(row.copyAdvice.fusion.materialSets,2);assert.equal(row.copyAdvice.fusion.payoffCopies,2);assert.equal(row.recommendation,'suggested');assert.ok(row.evidence.some(x=>x.code==='fusion-access'));
 assert.equal(liveBuildPlan(c,x=>scoreCard(x,c)).next.cardId,poly);
 c=context([...core,...fillers,'Polymerization'],['Polymerization']);const done=scoreCard(poly,c);
 assert.equal(done.copyAdvice.target,2);assert.equal(done.copyAdvice.remaining,0);assert.notEqual(done.recommendation,'suggested');assert.ok(done.warnings.some(w=>w.code==='copy-target-reached'));
 assert.ok(!liveBuildPlan(c,x=>scoreCard(x,c)).groups.flatMap(g=>g.items).some(r=>r.cardId===poly));
});
test('30-card dense physical Fusion route recommends a third copy when no alternative access exists',()=>{
 const c=context([...core,...fillers,'Blade Skater','Etoile Cyber','Cyber Blader','Polymerization','Man-Eater Bug','Dark Hole','Trap Hole','Jinzo','Goblin Attack Force','Spear Dragon','Mystical Elf'],['Polymerization'],4);
 const row=scoreCard(poly,c);assert.equal(c.planningMinimum,30);assert.equal(row.inDeck,2);assert.equal(row.copyAdvice.target,3);assert.equal(row.copyAdvice.fusion.materialSets,3);assert.equal(row.recommendation,'suggested');assert.ok(liveBuildPlan(c,x=>scoreCard(x,c)).groups.flatMap(g=>g.items).some(x=>x.cardId===poly&&x.target===3));
});
test('one physical pair, missing exact name, no Extra and contact-only Fusion never multiply the spell',()=>{
 for(const deck of [ ['Blade Skater','Etoile Cyber','Polymerization','Cyber Blader',...fillers], ['Blade Skater','Blade Skater','King of the Swamp','King of the Swamp','Polymerization','Cyber Blader',...fillers], ['Blade Skater','Blade Skater','Etoile Cyber','Etoile Cyber','Polymerization',...fillers] ]){
  const c=context(deck);const row=scoreCard(poly,c);assert.equal(row.copyAdvice.target,1);assert.equal(row.copyAdvice.remaining,0);assert.notEqual(row.recommendation,'suggested');
 }
 const contact=context(['Elemental HERO Neos','Neo-Spacian Aqua Dolphin','Elemental HERO Neos','Neo-Spacian Aqua Dolphin','Elemental HERO Aqua Neos','Polymerization',...fillers]);
 assert.equal(scoreCard(poly,contact).copyAdvice.target,1);
});
test('direct named tutor replaces one access slot; ownership, native cap, shared-name copies and marks stay respected',()=>{
 let c=context([...core,...fillers,'Fusion Sage']);const withTutor=scoreCard(poly,c);assert.equal(withTutor.copyAdvice.target,1);assert.equal(withTutor.copyAdvice.fusion.tutorCopies,1);
 c=context([...core,...fillers],[],2);assert.equal(scoreCard(poly,c).copyAdvice.target,1);
 c=context([...core,...fillers],available,2,{deck_rules:{copies:1}});assert.equal(scoreCard(poly,c).copyAdvice.target,1);
 c=context([...core,...fillers],available,2,{deck_rules:{cards:{[poly]:1}}});assert.equal(scoreCard(poly,c).copyAdvice.target,1);
 c=context([...core,...fillers,'Fusion Substitute','Fusion Substitute']);const alias=scoreCard(poly,c);assert.equal(alias.copyAdvice.target,1);assert.ok(alias.warnings.some(w=>w.code==='deck-at-limit'));assert.equal(alias.recommendation,'none');
 c=context([...core,...fillers],available,2,{card_marks:{[poly]:-1}});assert.equal(scoreCard(poly,c).recommendation,'none');assert.ok(!liveBuildPlan(c,x=>scoreCard(x,c)).groups.flatMap(g=>g.items).some(x=>x.cardId===poly));
});
test('direct family Fusion activation recognizes real compatible materials and reusable spells reduce duplicate demand',()=>{
 const gem=id('Gem-Knight Fusion'),materials=['Gem-Knight Garnet','Gem-Knight Garnet','Gem-Knight Garnet','Gem-Knight Tourmaline','Gem-Knight Tourmaline','Gem-Knight Tourmaline','Gem-Knight Ruby','Gem-Knight Ruby','Gem-Knight Ruby'];
 let c=context([...materials,...fillers,'Gem-Knight Fusion'],['Gem-Knight Fusion','Gem-Knight Fusion'],4), row=scoreCard(gem,c);
 assert.equal(row.copyAdvice.fusion.materialSets,3);assert.equal(row.copyAdvice.target,2,'reusable printed Fusion spell does not blindly request three');
 c=context([...materials,...fillers,'Polymerization','Gem-Knight Fusion','Gem-Knight Fusion'],available,4);row=scoreCard(poly,c);
 assert.equal(row.copyAdvice.fusion.alternateCopies,2);assert.equal(row.copyAdvice.target,1);assert.notEqual(row.recommendation,'suggested');
 c=context([...core,...fillers],['Gem-Knight Fusion','Gem-Knight Fusion']);row=scoreCard(gem,c);assert.ok(!row.copyAdvice?.fusion);assert.notEqual(row.recommendation,'suggested');
});
