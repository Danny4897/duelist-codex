import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
import {buildContext,scoreCard,materialHint} from './merged-api.mjs';
const base=JSON.parse(fs.readFileSync(process.env.YGORD_FIXTURE_DIR+'/game/content.json')),aio=JSON.parse(execFileSync('unzip',['-p',process.env.YGORD_AIO_FIXTURE_ZIP,'cards/cards.json'],{maxBuffer:30*1024*1024}));const cards=[...new Map([...base.cards,...aio.add].map(c=>[c.id,c])).values()];const byName=new Map(cards.map(c=>[c.name,c]));const id=n=>{assert.ok(byName.has(n),n);return byName.get(n).id;};const context=(selected,owned=[])=>buildContext({character:0,round:0,variant:0,pool:[...selected,...owned].map(id),selected:selected.map((_,i)=>i),artifacts:[],deck_rules:{min:20,extra:15,cards:{}}},{...base,cards});
function evidence(c,ctx){return scoreCard(id(c),ctx).evidence.find(e=>e.code==='engine-typed-gy-cycle');}
test('Cross-method graph: a typed DARK Deck send, conditional GY revival and nominal selected/owned Extra endpoints are not duelist-specific',()=>{
 const provider='Armageddon Knight',plague='Plaguespreader Zombie',zeph='Blackwing - Zephyros the Elite',brio='Brionac, Dragon of the Ice Barrier',ark='Number 101: Silent Honor ARK',fusion='Dragonecro Nethersoul Dragon';
 const selected=[provider,plague,zeph,'Mezuki','Polymerization',brio,ark,fusion];const ctx=context(selected),e=evidence(provider,ctx);assert.ok(e.paths.some(p=>p.targetId===id(plague)));assert.ok(e.paths.some(p=>p.targetId===id(zeph)));assert.ok(!e.paths.some(p=>p.targetId===id('Mezuki')));
 for(const [name,method] of [[brio,'Synchro'],[ark,'Xyz'],[fusion,'Fusion']])assert.ok(e.endpoints.some(x=>x.bossId===id(name)&&x.method===method&&x.selectedPayoff&&x.selectedMaterialCopies&&x.conditional),name);
 const missing=context([provider,plague,zeph],[brio,ark,fusion,'Mezuki','Polymerization']),m=evidence(provider,missing);assert.ok(m.endpoints.some(x=>x.bossId===id(brio)&&!x.selectedPayoff));assert.ok(!m.endpoints.some(x=>x.bossId===id(fusion)), 'ownership alone is not selected material/spell access');
 const unselected=context([provider],[plague,brio]);assert.ok(!evidence(provider,unselected),'owned-only GY target does not create selected cycle');
 assert.match(e.premise,/do not guarantee simultaneous placement/);
});
test('Strict support gates are transverse: missing physical HERO/controller or Union hand targets cannot masquerade as provisional filler',()=>{
 for(const name of ['R - Righteous Justice','Hero Barrier','Feather Wind','Frontline Base']){const c=context(['Ojama Green','Ojama Yellow'],[name]),row=scoreCard(id(name),c);assert.equal(row.recommendation,'none',name);assert.ok(row.warnings.some(w=>w.code==='structure-missing-printed-support'&&w.hard),name);}
 const support='Frontline Base',union='W-Wing Catapult';const pending=context(['Ojama Green'],[support,union]),r=scoreCard(id(support),pending);assert.ok(r.warnings.some(w=>w.code==='structure-controller-owned-only'&&!w.hard));
 assert.ok(!scoreCard(id(support),context([union],[support])).warnings.some(w=>w.code.startsWith('structure-')));
});
test('LV evolution spell follows actual printed names; persistent Fusion method cannot use contact-only Extra',()=>{
 const evolution='Level Up!',source='Armed Dragon LV3',target='Armed Dragon LV5';const c=context([source,target],[evolution]),e=scoreCard(id(evolution),c).evidence.find(x=>x.code==='engine-printed-evolution-access');assert.ok(e.paths.some(p=>p.sourceId===id(source)&&p.targetId===id(target)));
 assert.ok(!scoreCard(id(evolution),context([source], [evolution,target])).evidence.some(x=>x.code==='engine-printed-evolution-access'));
 const gate='Fusion Gate';const bad=context(['V-Tiger Jet','W-Wing Catapult','VW-Tiger Catapult'],[gate]);assert.ok(scoreCard(id(gate),bad).warnings.some(w=>w.code==='fusion-payoff-unavailable'&&w.hard));const contact=materialHint(bad.index.get(id('VW-Tiger Catapult')),bad.deck,bad);assert.equal(contact.code,'materials-proxy');assert.equal(contact.route,'contact-banish');
 const good=context(['Ojama Green','Ojama Black','Ojama Yellow','Ojama King','Axe Raider','Vorse Raider','Mystic Tomato','Sangan','Book of Moon','Dark Hole','Monster Reborn','Dust Tornado'],[gate,gate]);assert.ok(!scoreCard(id(gate),good).warnings.some(w=>w.code==='fusion-payoff-unavailable'));assert.equal(scoreCard(id(gate),good).copyAdvice?.target,1);
});
