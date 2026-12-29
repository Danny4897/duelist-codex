import {test} from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
import {buildContext,scoreCard,materialHint} from '../src/engine.js';import {liveBuildPlan} from '../src/build-plan.js';
const base=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json'));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json']}))`,process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:30*1024*1024}));
const cards=[...new Map([...base.cards,...aio['cards/cards.json'].add].map(c=>[c.id,c])).values()];const byName=n=>cards.find(c=>c.name===n);
const core=['Chronomaly Crystal Bones','Chronomaly Crystal Bones','Chronomaly Crystal Skull','Chronomaly Crystal Skull','Chronomaly Gordian Knot','Chronomaly Nebra Disk','Chronomaly Tuspa Rocket','Chronomaly Golden Jet','Chronomaly Tula Guardian','Chronomaly Moai','Chronomaly Sol Monolith','Chronomaly Mayan Machine','Chronomaly Aztec Mask Golem','Chronomaly Moai Carrier','Chronomaly City Babylon','Chronomaly Pyramid Eye Tablet','Stonehenge Methods','Magic Cylinder','Radiant Mirror Force','Swords of Revealing Light','Geargiarmor','Reflect Bounder','Chronomaly Crystal Chrononaut','Number 6: Chronomaly Atlandis','Number C6: Chronomaly Chaos Atlandis','Number 101: Silent Honor ARK','Number 106: Giant Hand'];
const extra=['Rank-Up-Magic Argent Chaos Force','Xyz Reborn','Xyz Reborn','Chronomaly Gordian Knot','Chronomaly Gordian Knot','Chronomaly Golden Jet','Chronomaly Moai','Stonehenge Methods','Xyz Block','Raigeki Break','Past Image','Crystal Blessing','Asleep at the Switch','Mixeroid','Book of Moon'];
function setup(names=core,available=extra){const all=[...names,...available].map(byName);assert.ok(all.every(Boolean));const run={character:0,round:5,variant:0,pool:all.map(c=>c.id),selected:names.map((_,i)=>i),artifacts:[],card_marks:{}};const trey=aio['characters.json'].add.find(c=>c.name==='Trey');const content={...base,cards,characters:[trey]};return {run,content};}
function context(run,content){const ctx=buildContext(run,content,{}),cache=new Map();ctx.getScore=id=>{if(!cache.has(id))cache.set(id,scoreCard(id,ctx,{location:'deck'}));return cache.get(id);};return ctx;}
test('Chronomaly actual-style package finds Argent -> C6, recovery and level-copy starter; excludes missing gates',()=>{
 const {run,content}=setup(),ctx=context(run,content);const s=n=>ctx.getScore(byName(n).id);
 assert.equal(s('Rank-Up-Magic Argent Chaos Force').recommendation,'suggested');assert.ok(s('Rank-Up-Magic Argent Chaos Force').evidence.some(e=>e.code==='xyz-rankup-route'&&e.routes.some(r=>r.base==='Number 6: Chronomaly Atlandis'&&r.upgrade==='Number C6: Chronomaly Chaos Atlandis')));
 assert.equal(s('Xyz Reborn').recommendation,'suggested');assert.ok(s('Chronomaly Gordian Knot').copyAdvice.target>=2);
 for(const n of ['Crystal Blessing','Past Image','Asleep at the Switch','Mixeroid'])assert.notEqual(s(n).recommendation,'suggested',n);
 assert.equal(s('Crystal Blessing').recommendation,'none');assert.equal(liveBuildPlan(ctx,ctx.getScore).next.name,'Rank-Up-Magic Argent Chaos Force');
});
test('Rank-Up must match selected base and upgrade; no generic same-rank promotion',()=>{
 const {run,content}=setup(core.filter(n=>n!=='Number C6: Chronomaly Chaos Atlandis'));
 const ctx=context(run,content),r=ctx.getScore(byName('Rank-Up-Magic Argent Chaos Force').id);assert.equal(r.recommendation,'none');assert.ok(r.warnings.some(w=>w.code==='xyz-missing-rankup-route'));
});
test('strict Xyz printed restrictions do not count arbitrary same-level monsters as LIGHT materials',()=>{
 const {run,content}=setup(),ctx=context(run,content),boss=byName('Number 102: Star Seraph Sentry');const dark=byName('Mystic Tomato');assert.ok(boss&&dark);
 const r=materialHint(boss,[dark,dark,dark],ctx);assert.equal(r.code,'materials-missing');
});
test('dynamic completion favors selected Xyz packages, and never promotes unsupported named cards',()=>{
 const {run,content}=setup(),added=[];
 for(let i=0;i<8;i++){const ctx=context(run,content),p=liveBuildPlan(ctx,ctx.getScore);assert.ok(p.next&&!p.next.conditional);const ix=run.pool.findIndex((id,j)=>id===p.next.cardId&&!run.selected.includes(j));assert.ok(ix>=0);run.selected.push(ix);added.push(p.next.name);}
 assert.ok(added.includes('Xyz Reborn'));assert.ok(added.includes('Rank-Up-Magic Argent Chaos Force'));assert.ok(added.includes('Chronomaly Gordian Knot'));
 for(const n of ['Crystal Blessing','Past Image','Asleep at the Switch','Mixeroid'])assert.ok(!added.includes(n),n);
});

test('Astral Force checks printed +2 rank, Type and Attribute, not generic rank increase',()=>{
 const names=['Chronomaly Nebra Disk','Chronomaly Golden Jet','Chronomaly Aztec Mask Golem','Chronomaly Gordian Knot','Queen Dragun Djinn','Number C5: Chaos Chimera Dragon'];
 const {run,content}=setup(names,['Rank-Up-Magic Astral Force']);const ctx=context(run,content),r=ctx.getScore(byName('Rank-Up-Magic Astral Force').id);
 assert.ok(r.evidence.some(e=>e.code==='xyz-rankup-route'&&e.routes.some(x=>x.base==='Queen Dragun Djinn'&&x.upgrade==='Number C5: Chaos Chimera Dragon')));
});

test('Crystal Beacon requires 3 physical Crystal Beast cards in distinct zones, not one family label',async()=>{
 const {luaFactsFor}=await import('../src/lua-evidence.js');
 const beacon=byName('Crystal Beacon'),facts=luaFactsFor(beacon);
 assert.ok(facts.checks.some(c=>c.zone==='SZONE'&&c.count===2&&c.setcode===0x1034));
 assert.ok(facts.checks.some(c=>c.zone==='DECK'&&c.count===1&&c.setcode===0x1034));
 for(const n of [0,1,2,3]){
  const family=Array(n).fill('Crystal Beast Sapphire Pegasus');
  const {run,content}=setup([...core,...family],['Crystal Beacon','Crystal Promise']);
  const ctx=context(run,content),row=ctx.getScore(beacon.id);
  if(n<3){assert.equal(row.recommendation,'none');assert.ok(row.warnings.some(w=>w.code==='structure-insufficient-copies'&&w.required===3&&w.available===n));}
  else {assert.notEqual(row.recommendation,'suggested');assert.ok(row.warnings.some(w=>w.code==='structure-board-setup'));}
  assert.ok(row.evidence.some(e=>e.code==='lua-corroboration'&&e.checks.length===2));
 }
});
test('Mature guide excludes named resource without target, evolution removes the dead signature slot',async()=>{
 const {deckEvolution}=await import('../src/evolution.js');
 const names=[...core.slice(0,20),'Crystal Beacon','Crystal Blessing','Chronomaly Crystal Chrononaut','Number 6: Chronomaly Atlandis','Number C6: Chronomaly Chaos Atlandis'];
 const {run,content}=setup(names,['Rank-Up-Magic Argent Chaos Force','Xyz Reborn','Chronomaly Gordian Knot','Chronomaly Moai','Book of Moon']);
 // Both unsupported spells appear in the initial character loadout; they
 // must not be protected just because they were there before shopping.
 content.characters[0]={...content.characters[0],cards:[byName('Crystal Beacon').id,byName('Crystal Blessing').id]};
 run.deck_rules={min:22};
 const ctx=context(run,content),res=deckEvolution(ctx,ctx.getScore);
 const removed=[...res.proposals.map(p=>p.remove.name),...res.packages.flatMap(p=>p.remove.map(c=>c.name))];
 assert.ok(removed.includes('Crystal Beacon')||removed.includes('Crystal Blessing'),JSON.stringify(res));
 assert.ok(!res.proposals.some(p=>p.add?.name==='Crystal Beacon'||p.add?.name==='Crystal Blessing'));
});

test('typed Fusion, Synchro and Link material predicates use physical copies and exact restrictions',()=>{
 const {run,content}=setup(),ctx=context(run,content);
 const d=(...names)=>names.map(byName);
 const zero=byName('Elemental HERO Absolute Zero'),hero=byName('Elemental HERO Bubbleman'),water=byName('Treeborn Frog'),poly=byName('Polymerization');
 assert.equal(materialHint(zero,[hero,poly],ctx).code,'materials-missing','one card cannot pay both slots');
 assert.equal(materialHint(zero,[hero,water,poly],ctx).code,'materials-proxy');
 const blade=byName('Cyber Blader');
 assert.equal(materialHint(blade,d('Blade Skater','King of the Swamp','Polymerization'),ctx).code,'materials-missing');
 assert.equal(materialHint(blade,d('Blade Skater','Etoile Cyber','Polymerization'),ctx).code,'materials-proxy');
 const beast=byName('Naturia Beast');
 assert.equal(materialHint(beast,d('Junk Synchron','Quillbolt Hedgehog'),ctx).code,'materials-missing','DARK Tuner not EARTH');
 assert.equal(materialHint(beast,d('X-Saber Airbellum','Ryko, Lightsworn Hunter'),ctx).code,'materials-missing','LIGHT material not EARTH');
 assert.equal(materialHint(beast,d('X-Saber Airbellum','Kalantosa, Mystical Beast of the Forest'),ctx).code,'materials-proxy');
 const spider=byName('Link Spider');
 assert.equal(materialHint(spider,d('Axe Raider'),ctx).code,'materials-proxy');
 assert.notEqual(materialHint(spider,d('Effect Veiler'),ctx).code,'materials-proxy');
});

test('named controller gates respect always-treated aliases and optional monster effects',async()=>{
 const {reqFamily}=await import('../src/requirements.js');assert.equal(reqFamily(byName('A Legendary Ocean'),'umi'),true);
 const {run,content}=setup(),ctx=context(run,content);
 const dark=byName('Dark Magic Attack');
 assert.equal(scoreCard(dark.id,ctx,{location:'deck'}).recommendation,'none');
 assert.equal(scoreCard(dark.id,ctx,{location:'deck'}).warnings.find(w=>w.code.startsWith('structure-')).hard,true);
 const atlandis=byName('Number 6: Chronomaly Atlandis');assert.ok(!scoreCard(atlandis.id,ctx,{location:'deck'}).warnings.some(w=>w.code.startsWith('structure-')&&w.hard));
});
