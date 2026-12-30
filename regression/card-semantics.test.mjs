import {test} from 'node:test';import assert from 'node:assert/strict';
import {cardSemantic,cardSemanticAudit,cardSemanticGyKind,gySendPairs,cardSemanticSelectedTargets,materialHint,buildContext,scoreCard,cardSemanticDiscardPaths} from './merged-api.mjs';
const card=(id,name,desc,{type=33,level=4,race='Warrior',attribute='DARK',setcodes=[]}={})=>({id,name,desc,type:'Monster',level,race,attribute,atk:1500,data:{type,level,setcodes}});
const sender=card(1,'Send setup','Send 1 DARK monster from your Deck to the GY.',{type:2,level:0});
const triggered=card(2,'Trigger','If this card is sent from the Deck to the GY by a card effect: You can Special Summon this card.');
const fieldOnly=card(3,'Field only','If this card is sent from the field to the GY: You can Special Summon this card.');
const discarded=card(4,'Discard trigger','If this card is discarded to the GY by card effect: Special Summon this card.');
const summonCost=card(5,'Cost Setup','Send 1 DARK monster from your Deck to the GY; draw 1 card.',{type:2,level:0});
const normal=card(6,'Ordinary','A normal monster with no effect.',{type:17});
const exactRecipe=card(7,'Family Synchro','1 "Synchron" Tuner + 1+ non-Tuner monsters\nIf this card is Synchro Summoned: You can Special Summon as many "Synchron" Tuners as possible with different Levels from your Deck, in Defense Position.',{type:8225,level:5});
const tuner=card(8,'Junk Synchron','Some effect.',{type:4129,level:3,setcodes:[0x1017]});
const tuner2=card(9,'Quickdraw Synchron','Some effect.',{type:4129,level:5,setcodes:[0x1017]});
const wrongTuner=card(10,'Unrelated Tuner','Some effect.',{type:4129,level:3});
const xyz=card(11,'Rank Boss','2 Level 4 LIGHT monsters\nGains 500 ATK.',{type:8388641,level:4,attribute:'LIGHT'});
test('all loaded cards receive metadata; effect coverage distinguishes typed/partial/unknown, correct Level vs Rank',()=>{
 const s=cardSemantic(xyz);assert.equal(s.metadata.level,null);assert.equal(s.metadata.rank,4);assert.equal(s.recipe.qualifier,'light');assert.equal(cardSemantic(normal).status,'metadata-only');assert.equal(cardSemantic(card(999,'Unknown',null)).status,'unknown');assert.equal(cardSemantic(card(998,'Odd','Destroy 1 card.')).partialOperations[0].kind,'destroy');assert.equal(cardSemantic(card(998,'Odd','Destroy 1 card.')).roles.length,0);assert.equal(s.completeEffectCoverage,false);assert.equal(s.legalStateVerified,false);
 const a=cardSemanticAudit([sender,triggered,fieldOnly,normal,xyz]);assert.equal(a.distinct,5);assert.equal(a.metadata,5);assert.ok(a.typed>=2);assert.equal(a.recipes,1);
});
test('strict GY triggers distinguish source and cause; discard is not sending; legacy typed path remains conditional',()=>{
 assert.equal(cardSemanticGyKind(triggered,{source:'deck',cause:'effect'}),'self-revival');assert.equal(cardSemanticGyKind(triggered,{source:'deck',cause:'cost'}),null);assert.equal(cardSemanticGyKind(triggered,{source:'field',cause:'effect'}),null);assert.equal(cardSemanticGyKind(fieldOnly,{source:'deck',cause:'effect'}),null);assert.equal(cardSemanticGyKind(discarded,{source:'deck',cause:'effect'}),null);
 const paths=gySendPairs([sender,triggered,fieldOnly,discarded,normal]);assert.deepEqual(paths.map(x=>x.targetId),[2]);assert.equal(gySendPairs([summonCost,triggered]).length,0);
 const content={cards:[sender,triggered,fieldOnly,discarded,normal],characters:[{cards:[]}],artifacts:{}};const ctx=buildContext({character:0,pool:[1,2,3,4,6],selected:[0,1,2,3,4],artifacts:[]},content);const s=scoreCard(1,ctx);assert.ok(s.evidence.some(x=>x.code==='engine-typed-gy-cycle'&&x.paths.some(p=>p.targetId===2)));assert.equal(s.semantic.schema,'codex-card-semantics/1');
});
test('qualified Synchro wording and distinct Levels reject generic Tuner or duplicate physical copy',()=>{
 const s=cardSemantic(exactRecipe),op=s.operations.find(x=>x.target?.distinctLevels);assert.ok(op);assert.equal(op.event.kind,'synchro-summon');assert.equal(s.recipe.slots[0].label,'"synchron" tuner');const candidates=cardSemanticSelectedTargets(op,exactRecipe,[tuner,tuner,tuner2,wrongTuner]);assert.deepEqual(candidates.map(x=>x.id),[8,9]);assert.deepEqual(cardSemanticSelectedTargets(op,exactRecipe,[wrongTuner]),[]);
});
test('temporary banishment and material attachment are different typed movements from mere banish/discard',()=>{
 const c=card(12,'Temporary','During the Battle Step, if this card battles an opponent\'s monster (Quick Effect): You can target that opponent\'s monster; banish both this card from the field and that target. Return those banished monsters to the field at the end of the Battle Phase.');const o=cardSemantic(c).operations.find(x=>x.kind==='temporary-banish-return');assert.equal(o.via,'banished');assert.equal(o.returnWindow,'end of the battle phase');assert.equal(o.legalStateVerified,false);
 const mat=card(13,'Material','At the end of the Battle Phase: You can pay half your LP, then target 2 cards in any GY(s); place 1 of them on the top of the Deck, and if you do, attach the other to this card as material.');const ops=cardSemantic(mat).operations;assert.ok(ops.some(x=>x.kind==='attach-material'&&x.distinctTarget&&x.target.owner==='either'));assert.ok(ops.some(x=>x.kind==='topdeck'&&x.cost.some(c=>c.kind==='pay-half-lp')));
});
test('semantic cache invalidates mutated printed text; no script or raw descriptions in export',()=>{const c=card(14,'Mutable','Draw 1 card.',{type:2});const a=cardSemantic(c);assert.equal(a.operations[0].kind,'draw');assert.equal(cardSemantic(c),a);c.desc='Discard 1 card.';const b=cardSemantic(c);assert.notEqual(a,b);assert.equal(b.operations[0].kind,'discard');assert.ok(Object.isFrozen(b));assert.equal(b.desc,undefined);});
test('generic discard graph respects cost versus effect and visible physical selected trigger',()=>{
 const dealings=card(20,'Draw and discard','Each player draws 1 card, then each player discards 1 card.',{type:2,level:0});
 const cost=card(21,'Discard cost','Discard 1 card; destroy all face-up monsters your opponent controls.',{type:2,level:0});
 const effectOnly=card(22,'Effect-only trigger','If this card is discarded to the GY by card effect: Special Summon this card.',{race:'Fiend'});
 const anyReason=card(23,'Any-discard trigger','If this card is discarded to the GY: Special Summon it.',{race:'Beast'});
 const self=card(24,'Self discard','You can discard this card; add 1 "Bonding" Spell/Trap from your Deck to your hand.',{race:'Dinosaur'});
 const paths=cardSemanticDiscardPaths([dealings,cost,effectOnly,anyReason,self]);assert.ok(paths.some(x=>x.providerId===20&&x.targetId===22&&x.cause==='effect'));assert.ok(paths.some(x=>x.providerId===21&&x.targetId===23&&x.cause==='cost'));assert.ok(!paths.some(x=>x.providerId===21&&x.targetId===22));assert.ok(!paths.some(x=>x.providerId===24));
 assert.equal(cardSemanticDiscardPaths([effectOnly,self]).length,0);assert.deepEqual(cardSemanticDiscardPaths([dealings,cost,effectOnly,anyReason,self],20),paths.filter(p=>p.providerId===20||p.targetId===20));
 const content={cards:[dealings,cost,effectOnly,anyReason,self],characters:[{cards:[]}],artifacts:{}};const ctx=buildContext({character:0,pool:[20,21,22,23,24],selected:[0,1,2,3,4],artifacts:[]},content);assert.ok(scoreCard(20,ctx).evidence.some(e=>e.code==='engine-typed-discard-cycle'&&e.paths.some(p=>p.targetId===22)));assert.ok(!scoreCard(21,ctx).evidence.find(e=>e.code==='engine-typed-discard-cycle').paths.some(p=>p.targetId===22));
});
