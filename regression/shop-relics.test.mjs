import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {buildContext} from './merged-api.mjs';
import {shopRelicAdvice,decorateShopRelics,appendShopRelicAdvice} from './merged-api.mjs';
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';

const fixtureDir=process.env.YGORD_FIXTURE_DIR||fileURLToPath(new URL('../../../rogue-lab/',import.meta.url));
const base=JSON.parse(readFileSync(path.join(fixtureDir,'game/content.json')));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json','relics.json']}))`,process.env.YGORD_AIO_FIXTURE_ZIP||path.join(fixtureDir,'aio-3.0.39.zip')],{maxBuffer:30*1024*1024}));
const artifacts={...base.artifacts};
const artifactInfo={...base.artifactInfo};
for(const relic of aio['relics.json'].add){
  artifacts[relic.key]=[relic.name,relic.price,relic.description];
  // Runtime variants can omit structured stats metadata for AIO rules.
  // Leave them absent to verify known fingerprint evidence is sufficient.
}
const content={...base,artifacts,artifactInfo,cards:[...base.cards,...aio['cards/cards.json'].add],characters:[...base.characters,...aio['characters.json'].add]};
const cards=new Map(content.cards.map(c=>[c.name.toLowerCase(),c]));
const ids=names=>names.map(name=>{const c=cards.get(name.toLowerCase());assert.ok(c,name);return c.id;});
const wasps=['Battlewasp - Sting the Poison','Battlewasp - Twinbow the Attacker','Battlewasp - Pin the Bullseye','Battlewasp - Arbalest the Rapidfire'];
function ctx(names,{selected,artifacts=[],extraContent=content}={}){
 const pool=ids(names);return buildContext({character:0,pool,selected:selected||pool.map((_,i)=>i),artifacts,card_marks:{}},extraContent);
}
test('real Gale Orb fits selected WIND cards, not character or collection alone',()=>{
 const c=ctx([...wasps,'Dark Magician']);
 const a=shopRelicAdvice('gale',c);
 assert.equal(a.recommendation,'suggested');assert.equal(a.coverage.mainPositive,4);
 assert.ok(a.statMatches.every(r=>r.cardId!==cards.get('dark magician').id));
 assert.equal(shopRelicAdvice('gale',ctx([...wasps,'Dark Magician'],{selected:[4]})).recommendation,'none');
 assert.equal(shopRelicAdvice('gale',ctx(wasps,{selected:[]})).recommendation,'none');
 assert.equal(shopRelicAdvice('gale',ctx(wasps,{artifacts:['gale']})).recommendation,'none');
 assert.equal(shopRelicAdvice('unknown',c).known,false);
});
test('real fused Insect Swarm is conditional, preserving graph timing and requirements',()=>{
 const a=shopRelicAdvice('insect_swarm',ctx(wasps));
 assert.equal(a.recommendation,'conditional');
 assert.ok(a.conditionalMatches.some(r=>r.graph.conditions.includes('faceup-own-insect')&&r.graph.window==='own-standby'));
 const changed={...content,artifacts:{...content.artifacts,insect_swarm:['Insect Swarm',245,'Changed description']}};
 assert.equal(shopRelicAdvice('insect_swarm',ctx(wasps,{extraContent:changed})).recommendation,'none');
 assert.equal(shopRelicAdvice('insect_swarm',ctx(['Dark Magician'])).recommendation,'none');
});
test('negative effects suppress recommendations and unsupported text abstains',()=>{
 const modified={...content,artifacts:{...content.artifacts,bad:['Bad',30,'WIND monsters should be useful.'],unknownText:['Unknown',1,'WIND monsters win.']},
 artifactInfo:{...content.artifactInfo,bad:{effect:'both',stats:[{side:'own',op:'add',when:['attr',8],stat:'atk',value:100},{side:'own',op:'add',when:['attr',8],stat:'def',value:-900}]},unknownText:{effect:'random'}}};
 const c=ctx(wasps,{extraContent:modified});
 assert.equal(shopRelicAdvice('bad',c).recommendation,'none');
 assert.ok(shopRelicAdvice('bad',c).warnings.includes('negative-selected-stat'));
 assert.equal(shopRelicAdvice('unknownText',c).recommendation,'none');
});
test('native observed shop markup is read only, retention lock is not purchase lock, invisible slots omitted',()=>{
 const {document}=parseHTML('<main id="shop"></main>');
 const root=document.querySelector('#shop');
 const shop=[...Array(7)].map(()=>({kind:'artifact',id:'gale',price:65}));
 shop[1].sold=true;shop[6].kind='single';
 const tile=(i,classes='',disabled=false,extra='')=>`<div class="shop-product ${classes}"><div class="product-art" data-shop-item="${i}"><button class="relic-lock"></button><img><span class="price-badge">65<img class="price-lp"></span><button class="purchase-check" ${disabled?'disabled':''}></button></div><small>Gale Orb</small>${extra}</div>`;
 root.innerHTML=tile(0,'relic-locked')+tile(1,'sold',true)+tile(2,'',true)+tile(3,'fx-cant-afford')+tile(4,'banish-armed')+tile(6);
 const before=JSON.stringify(shop), c=ctx(wasps);
 const rows=decorateShopRelics(root,{shop},c,{language:'it'});
 assert.equal(JSON.stringify(shop),before);
 assert.equal(rows.length,5);assert.equal(root.querySelectorAll('[data-dc-relic-advice]').length,2);
 assert.equal(rows.find(r=>r.shopIndex===0).marketStatus,'available');
 assert.equal(rows.find(r=>r.shopIndex===3).marketStatus,'cannot-afford');
 assert.equal(rows.find(r=>r.shopIndex===0).currency,'LP');
 assert.ok(root.querySelector('.relic-locked .purchase-check'));
 assert.equal(root.querySelector('[data-dc-relic-advice]').textContent,'✦');
 assert.match(root.querySelector('[data-dc-relic-advice]').getAttribute('aria-label'),/Relic utile/);
 assert.ok(root.querySelector('.product-art [data-dc-relic-advice]'));
 decorateShopRelics(root,{shop},c);assert.equal(root.querySelectorAll('[data-dc-relic-advice]').length,2);
 const panel=document.createElement('div');appendShopRelicAdvice(panel,rows,{language:'it'});assert.equal(panel.querySelectorAll('details').length,2);
 decorateShopRelics(root,{shop},c,{showBadges:false});assert.equal(root.querySelectorAll('[data-dc-relic-advice]').length,0);
});

test('AIO exact relic rules do not need generic metadata, retain conditions and lock evidence',()=>{
 const names=[...wasps,'Hi-Speedroid Chanbara','Battlewasp - Halberd the Charge','Speedroid Red-Eyed Dice'];
 const c=ctx(names);
 const tuning=shopRelicAdvice('rder_5d_05',c);
 assert.equal(tuning.recommendation,'conditional');
 assert.ok(tuning.conditionalMatches.some(r=>r.graph.results.includes('level-plus-or-minus-one')));
 const borrowed=shopRelicAdvice('cursed_rder_5d_12',c);
 assert.equal(borrowed.recommendation,'conditional');
 assert.ok(borrowed.conditionalMatches.some(r=>r.graph.costs.includes('banish-repurposed-non-tuner-on-leaving-field')&&r.graph.locks.includes('no-other-extra-deck-special-summons-this-turn')));
 const ripcord=shopRelicAdvice('rder_ar_173',c);
 assert.equal(ripcord.recommendation,'conditional');
 assert.ok(ripcord.conditionalMatches.some(r=>r.graph.locks.includes('new-tuner-wind-synchro-material-only-this-phase')));
 assert.equal(shopRelicAdvice('rder_ar_173',ctx([...wasps,'Battlewasp - Halberd the Charge'])).recommendation,'none');
 assert.equal(shopRelicAdvice('rder_5d_05',ctx(wasps)).recommendation,'none');
 assert.equal(shopRelicAdvice('rder_ar_066',ctx(names)).recommendation,'conditional');
 const locked=shopRelicAdvice('rder_5d_05',ctx(names,{artifacts:['cursed_rd_cold_forged_pact']}));
 assert.equal(locked.recommendation,'none');
 assert.ok(locked.warnings.includes('owned-relic-fusion-only-lock'));
 assert.equal(shopRelicAdvice('rder_ar_066',ctx(names,{artifacts:['cursed_rd_stewards_embargo']})).recommendation,'none');
});
test('existing fingerprint rule remains useful with AIO raw definition alone',()=>{
 const c=ctx(['Treeborn Frog','Caius the Shadow Monarch']);
 const a=shopRelicAdvice('rd_start_frognarch',c);
 if (!artifacts.rd_start_frognarch){assert.equal(a.recommendation,'none');assert.equal(a.known,false);return;}
 assert.equal(a.recommendation,'conditional');
 assert.ok(a.conditionalMatches.some(r=>r.graph.conditions.includes('treeborn-tribute-summon')));
 assert.equal(shopRelicAdvice('rd_start_frognarch',ctx(['Caius the Shadow Monarch'])).recommendation,'none');
});

test('DEF-only passive relic remains low priority without a selected defensive payoff',()=>{
 const c=ctx(['Photon Thrasher','Photon Advancer','Photon Crusher','Photon Circle','Galaxy-Eyes Photon Dragon','Photon Papilloperative']);
 const r=shopRelicAdvice('buckler',c);assert.equal(r.recommendation,'conditional');assert.equal(r.points,1);assert.ok(r.warnings.includes('defense-only-no-selected-payoff'));
 const def=ctx(['Superheavy Samurai Big Benkei','Superheavy Samurai Big Benkei','Superheavy Samurai Blue Brawler']);
 const p=shopRelicAdvice('buckler',def);assert.ok(p.points>1,JSON.stringify(p));
});
