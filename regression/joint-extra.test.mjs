import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {buildContext,scoreCard} from './merged-api.mjs';
import {liveBuildPlan} from './merged-api.mjs';
const content=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json'));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(z.read('cards/cards.json').decode())`,process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:30*1024*1024}));content.cards=[...new Map([...content.cards,...aio.add].map(c=>[c.id,c])).values()];
const c=n=>{const x=content.cards.find(c=>c.name===n);assert.ok(x,n);return x;};
const make=(selected,free,rules={})=>{const pool=[...selected,...free].map(n=>c(n).id),ctx=buildContext({character:0,pool,selected:selected.map((_,i)=>i),round:0,artifacts:[],deck_rules:rules,card_marks:{}},content);const cache=new Map();ctx.getScore=id=>{if(!cache.has(id))cache.set(id,scoreCard(id,ctx));return cache.get(id);};return ctx;};
const guide=ctx=>liveBuildPlan(ctx,ctx.getScore);
test('Fusion boss not selected yet gives genuine complementary Main material evidence, then becomes independent Extra suggestion',()=>{
 const ctx=make(['Blade Skater','Polymerization'],['Etoile Cyber','Cyber Blader','King of the Swamp','Dark Magician']);
 assert.ok(ctx.getScore(c('Etoile Cyber').id).evidence.some(e=>e.code==='extra-bridge'&&e.cardIds.includes(c('Cyber Blader').id)));
 assert.ok(!ctx.getScore(c('King of the Swamp').id).evidence.some(e=>e.code==='extra-bridge'));
 assert.equal(guide(ctx).extraNext,null);
 const ready=make(['Blade Skater','Etoile Cyber','Polymerization'],['Cyber Blader','Dark Magician']);
 assert.equal(guide(ready).extraNext.name,'Cyber Blader');assert.ok(guide(ready).next===null||guide(ready).next.name!=='Cyber Blader'); 
 const locked=make(['Blade Skater','Etoile Cyber','Polymerization'],['Cyber Blader'],{extra:0});
 assert.equal(guide(locked).extraNext,null);
});
test('Collection-wide Fusion plan identifies future named material before selecting any Extra or Main',()=>{
 const ctx=make([],['Blade Skater','Etoile Cyber','Polymerization','Cyber Blader','Dark Magician']);
 for(const n of ['Blade Skater','Etoile Cyber','Polymerization'])assert.ok(ctx.getScore(c(n).id).evidence.some(e=>e.code==='extra-future'&&e.cardIds.includes(c('Cyber Blader').id)),n);
 assert.equal(guide(ctx).extraNext,null);
});
test('Owned Constellar Pleiades informs Main composition even before selection, while unavailable Rank 5s stay out',()=>{
 const ctx=make([],['Constellar Kaus','Constellar Pollux','Constellar Pleiades','Number 39: Utopia']);
 for(const n of ['Constellar Kaus','Constellar Pollux'])assert.ok(ctx.getScore(c(n).id).evidence.some(e=>e.code==='extra-future'&&e.cardIds.includes(c('Constellar Pleiades').id)),n);
 const ready=make(['Constellar Kaus','Constellar Pollux'],['Constellar Pleiades']);
 assert.equal(guide(ready).extraNext.name,'Constellar Pleiades');
});
test('Synchro materials unlock Azusa, not a non-Insect Synchro through Twinbow’s printed lock',()=>{
 const ctx=make(['Battlewasp - Sting the Poison'],['Battlewasp - Twinbow the Attacker','Battlewasp - Azusa the Ghost Bow','Hi-Speedroid Chanbara']);
 const twin=ctx.getScore(c('Battlewasp - Twinbow the Attacker').id);
 assert.ok(twin.evidence.some(e=>e.code==='extra-bridge'&&e.cardIds.includes(c('Battlewasp - Azusa the Ghost Bow').id)));
 assert.ok(!twin.evidence.some(e=>e.code==='extra-bridge'&&e.cardIds.includes(c('Hi-Speedroid Chanbara').id)));
 const ready=make(['Battlewasp - Sting the Poison','Battlewasp - Twinbow the Attacker'],['Battlewasp - Azusa the Ghost Bow','Hi-Speedroid Chanbara']);
 assert.equal(guide(ready).extraNext.name,'Battlewasp - Azusa the Ghost Bow');
});
test('exact named material comes before redundant Fusion spell tutor',()=>{
 const ctx=make(['Blade Skater','Polymerization'],['Etoile Cyber','Cyber Blader','King of the Swamp','Dark Magician']);
 assert.equal(guide(ctx).next.name,'Etoile Cyber');
});
test('Expedition No Extra supersedes owned Fusion and its prospective material bridges',()=>{
 const ctx=make(['Blade Skater','Polymerization'],['Etoile Cyber','Cyber Blader','King of the Swamp']);
 ctx.expedition={goal:'noextra',rows:new Map([[c('Polymerization').id,{kind:'conflict'}]])};
 assert.equal(guide(ctx).extraNext,null);
 assert.ok(!ctx.getScore(c('Etoile Cyber').id).evidence.some(e=>e.code==='extra-bridge'||e.code==='extra-future'));
 assert.equal(ctx.getScore(c('Cyber Blader').id).recommendation,'none');
});
