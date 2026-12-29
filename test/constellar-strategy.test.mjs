import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
import {buildContext,scoreCard,materialHint} from '../src/engine.js';import {liveBuildPlan} from '../src/build-plan.js';import {xpPathsFor,xpOpeningPair} from '../src/xyz-plan.js';
const base=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json')),aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(z.read('cards/cards.json').decode())`,process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:30*1024*1024}));
const cards=[...new Map([...base.cards,...aio.add].map(c=>[c.id,c])).values()];const byName=n=>cards.find(c=>c.name===n);
const main=['Waboku','Constellar Virgo','Constellar Kaus','Constellar Kaus','Constellar Algiedi','Constellar Algiedi','Dust Tornado','Monster Reborn','Monster Reborn','Constellar Siat','Constellar Aldebaran','Constellar Meteor','Constellar Twinkle','Constellar Twinkle','Constellar Star Chart','Constellar Star Chart','Constellar Sheratan','Constellar Sheratan','Enemy Controller','Enemy Controller','Constellar Sombre','Constellar Sombre','Threatening Roar','Book of Moon','Honest','Constellar Star Cradle','Constellar Pollux','Constellar Pollux','Bottomless Trap Hole'];
const extra=['Constellar Ptolemy M7','Constellar Ptolemy M7','Constellar Omega','Constellar Omega','Constellar Hyades','Constellar Pleiades','Constellar Pleiades','Constellar Pleiades'];
const spare=['Constellar Kaus','Constellar Algiedi','Constellar Algiedi','Constellar Virgo','Constellar Virgo','D.D. Warrior Lady','Shining Abyss','Luster Dragon','Marauding Captain','Waboku','Compulsory Evacuation Device','Foolish Burial','Trap Hole','Mask of Darkness','Fissure','Mystic Tomato','Sangan','Sangan'];
function make(){const a=[...main,...extra,...spare].map(byName);assert.ok(a.every(Boolean));const run={character:0,round:4,variant:0,pool:a.map(c=>c.id),selected:Array.from({length:main.length+extra.length},(_,i)=>i),deck_rules:{min:30,copies:3},card_marks:{},artifacts:[]};const character={name:'Constellar',cards:['Constellar Pleiades','Constellar Pollux','Constellar Algiedi']};const content={...base,cards,characters:[character]};const ctx=buildContext(run,content,{}),cache=new Map();ctx.getScore=id=>{if(!cache.has(id))cache.set(id,scoreCard(id,ctx,{location:'deck'}));return cache.get(id);};return ctx;}
test('Constellar physical third Kaus increases two-card Pleiades paths; fallback D.D. Lady is not the next pick',()=>{
 const ctx=make(),kaus=byName('Constellar Kaus'),pleiades=byName('Constellar Pleiades'),row=ctx.getScore(kaus.id),paths=xpPathsFor(pleiades,ctx.deck);
 assert.ok(paths.some(p=>p.method==='normal-family-level-adjust'&&p.cards.includes(kaus.id)&&p.cards.includes(byName('Constellar Pollux').id)));
 assert.ok(paths.some(p=>p.method==='normal-family-level-adjust'&&p.cards.includes(kaus.id)&&p.cards.includes(byName('Constellar Algiedi').id)));
 assert.equal(materialHint(pleiades,ctx.deck,ctx).code,'materials-proxy');
 const p=liveBuildPlan(ctx,ctx.getScore);
 assert.equal(p.next.name,'Constellar Kaus');assert.equal(row.copyAdvice.target,3);
 assert.equal(ctx.getScore(byName('Constellar Sombre').id).copyAdvice.target,2);
});
test('Nominal Pleiades pair requires actual Normal extender, not two arbitrary level-4 LIGHT bodies',()=>{
 const b=byName('Constellar Pleiades'),k=byName('Constellar Kaus'),p=byName('Constellar Pollux');
 assert.equal(xpPathsFor(b,[k,byName('Constellar Sombre')]).length,0);
 assert.ok(xpPathsFor(b,[k,p]).some(x=>x.method==='normal-family-level-adjust'));
 assert.ok(Math.abs(xpOpeningPair(30,2,4)-.147)<.001);assert.ok(Math.abs(xpOpeningPair(30,3,4)-.208)<.001);
});
