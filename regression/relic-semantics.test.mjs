import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {buildContext,shopRelicAdvice,compileRelicSemantic,scorePath} from './merged-api.mjs';
const base=JSON.parse(fs.readFileSync(process.env.YGORD_FIXTURE_DIR+'/game/content.json'));
const read=p=>JSON.parse(execFileSync('unzip',['-p',process.env.YGORD_AIO_FIXTURE_ZIP,p],{maxBuffer:30*1024*1024}));
const content={...base,cards:[...new Map([...base.cards,...read('cards/cards.json').add].map(c=>[c.id,c])).values()],artifacts:{...base.artifacts},artifactInfo:{...base.artifactInfo}};
for(const r of read('relics.json').add){content.artifacts[r.key]=r;if(r.info)content.artifactInfo[r.key]=r.info;}
const make=(chosen,owned=[],c=content)=>buildContext({character:0,pool:[...chosen,...owned],selected:chosen.map((_,i)=>i),artifacts:[],deck_rules:{cards:{},min:20}},c);
const photon=[40390147,93717133,65367484,1362589,28150174,8165596,13492423,35848254,63956833,51589188,98881931,71071546];
const aperture='rder_ar_122',afterglow='rder_zx_09';
test('native Photon: distinct LIGHT Xyz material / actual banish-return / level 7 protection',()=>{
 const ctx=make(photon);const a=shopRelicAdvice(aperture,ctx),b=shopRelicAdvice(afterglow,ctx),c=shopRelicAdvice('boss_monster',ctx);
 assert.equal(a.points,6);assert.equal(b.points,5);assert.equal(c.points,2);assert.equal(a.recommendation,'conditional');assert.equal(b.recommendation,'conditional');assert.equal(c.recommendation,'conditional');
 assert.equal(scorePath({position:1,reward:{relic:{key:aperture}},curses:[]},ctx).relic.points,a.points);
 assert.equal(shopRelicAdvice(aperture,make(photon.filter(x=>![40390147,28150174,8165596].includes(x)),[40390147,28150174])).points,0);
 assert.equal(shopRelicAdvice(afterglow,make(photon.filter(x=>x!==93717133),[93717133])).points,0);
 assert.equal(shopRelicAdvice('boss_monster',make([40390147,28150174,8165596,65367484,1362589])).points,0);
});
test('base-only and custom unrelated ID: semantic protection does not depend on AIO, character or name',()=>{
 const withCustom={...base,artifacts:{...base.artifacts,anonymous:['Custom',42,'Once per Duel, when your opponent activates a card or effect that targets a Level 7 or higher monster you control: Negate that effect, and if you do, destroy that card.'],opaque:['Unassessed',10,'This relic does something beneficial.']}};
 const ids=['Dark Magician','Mystical Elf','Silver Fang'].map(n=>base.cards.find(c=>c.name===n).id);
 const ctx=make(ids,[],withCustom);assert.equal(shopRelicAdvice('anonymous',ctx).points,2);assert.equal(shopRelicAdvice('opaque',ctx).points,0);assert.equal(shopRelicAdvice('opaque',ctx).assessment,'not-assessed');
 assert.equal(compileRelicSemantic(withCustom.artifacts.anonymous[2]).mechanic,'targeted-negation-protection');assert.equal(compileRelicSemantic(withCustom.artifacts.anonymous[2]+' Then lose the Duel.'),null);
});

test('index contains all definitions including retired; partial independent branch is labeled, never hides drawback',async()=>{
 const {indexRelicSemantics}=await import('./merged-api.mjs');const rows=indexRelicSemantics(content).rows;assert.equal(rows.length,Object.keys(content.artifacts).length);assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);assert.equal(rows.find(r=>r.key==='feather').active,false);
 const custom={...base,artifacts:{...base.artifacts,part:['Part',42,'At the start of the Duel, add 1 random monster from your Deck to your hand. Once per turn, if you Synchro Summon, you can choose 1 card.'],risk:['Risk',42,'At the start of the Duel, add 1 random monster from your Deck to your hand. Once per turn, if you Synchro Summon, you can skip your next Battle Phase.']}};
 const tuner=base.cards.find(c=>c.data.type&1);const context=make([tuner.id],[],custom);
 const one=shopRelicAdvice('part',context),two=shopRelicAdvice('risk',context);assert.equal(one.assessment,'partial-conditional');assert.equal(one.points,2);assert.equal(two.assessment,'partial-unscored');assert.equal(two.points,0);const mapped=indexRelicSemantics(custom).rows;assert.equal(mapped.find(r=>r.key==='risk').partialScoreAllowed,false);assert.equal(mapped.find(r=>r.key==='part').partialScoreAllowed,true);
});


test('direct stat fit respects boost magnitude; tiny universal buff cannot outrank major targeted buff by count alone',()=>{
 const dragons=base.cards.filter(c=>c.race==='Dragon'&&Number(c.level)>0&&Number(c.level)<=4&&(c.data.type&1)).slice(0,4).map(c=>c.id);assert.ok(dragons.length>=2);const ctx=make(dragons,[],base);
 assert.equal(shopRelicAdvice('sword',ctx).points,2);assert.equal(shopRelicAdvice('dragon',ctx).points,5);assert.ok(shopRelicAdvice('buckler',ctx).points<shopRelicAdvice('dragon',ctx).points);assert.equal(shopRelicAdvice('hive',ctx).points,0);const lone=base.cards.filter(c=>c.race!=='Dragon'&&Number(c.level)>0&&Number(c.level)<=4&&(c.data.type&1)).slice(0,5).map(c=>c.id);assert.ok(shopRelicAdvice('dragon',make([dragons[0],...lone],[],base)).points<shopRelicAdvice('dragon',ctx).points);const high=base.cards.find(c=>c.name==='Dark Magician');assert.equal(shopRelicAdvice('tribute',make([high.id],[],base)).points,0);
});


test('contact banishing is not a Fusion Summon and does not send its materials to GY',()=>{
 const ids=['X-Head Cannon','Y-Dragon Head','XY-Dragon Cannon'].map(n=>base.cards.find(c=>c.name===n).id);assert.equal(shopRelicAdvice('machine_foundry',make(ids,[],base)).points,0);
});
