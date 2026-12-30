import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
import {buildContext} from './merged-api.mjs';
import {shopRelicAdvice,decorateShopRelics,appendShopRelicAdvice} from './merged-api.mjs';
const fixtureDir=process.env.YGORD_FIXTURE_DIR||fileURLToPath(new URL('../../native-fixture/',import.meta.url));
const base=JSON.parse(readFileSync(path.join(fixtureDir,'game/content.json')));
const aioPath=process.env.YGORD_AIO_FIXTURE_ZIP||path.join(fixtureDir,'aio.zip');
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys\nwith zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps(json.loads(z.read('cards/cards.json'))['add']))`,aioPath],{maxBuffer:30*1024*1024}));
const content={...base,cards:[...base.cards,...aio]};const byName=n=>{
 const c=content.cards.find(c=>c.name===n);assert.ok(c,n);return c.id;
};
function context(names,selected=names.map((_,i)=>i),override=content){const ids=names.map(byName);return buildContext({character:0,pool:ids,selected,artifacts:[],card_marks:{}},override);}
test('Master and Apprentice requires two selected physical matching monsters, including a reachable trigger',()=>{
 const yes=shopRelicAdvice('master_and_apprentice',context(['Dark Magician','Dark Magician Girl','Kuriboh']));assert.equal(yes.recommendation,'conditional');assert.ok(yes.conditionalMatches.some(r=>r.graph.conditions.includes('another-dark-magician-in-hand')));
 assert.equal(shopRelicAdvice('master_and_apprentice',context(['Dark Magician','Dark Magician','Kuriboh'])).recommendation,'conditional');
 assert.equal(shopRelicAdvice('master_and_apprentice',context(['Dark Magician','Dark Magician Girl'],[0])).recommendation,'none');
 assert.equal(shopRelicAdvice('master_and_apprentice',context(['Dark Magician Knight','Dark Sage'])).recommendation,'none');
 assert.equal(shopRelicAdvice('master_and_apprentice',context(['Dark Magician','Magician of Black Chaos'])).recommendation,'none');
});
test('Typhoon requires an actual destruction-payoff resource; no generic free removal assertion',()=>{
 const yes=shopRelicAdvice('typhoon',context(['Dark Coffin','Dark Magician']));assert.equal(yes.recommendation,'conditional');assert.ok(yes.conditionalMatches[0].graph.conditions.includes('opponent-spell-trap-on-field'));
 assert.equal(shopRelicAdvice('typhoon',context(['Dark Magician','Mystical Space Typhoon'])).recommendation,'none');
 assert.equal(shopRelicAdvice('typhoon',context(['Artifact Moralltach','Dark Magician'])).recommendation,'conditional');
 assert.equal(shopRelicAdvice('typhoon',context(['Blast with Chain'])).recommendation,'none');
 assert.equal(shopRelicAdvice('typhoon',context(['Blast with Chain','Dark Magician'])).recommendation,'conditional');
});
test('Dark Transplant is conditional only for an explicitly enabled non-DARK resource, not generic DARK affinity',()=>{
 const yes=shopRelicAdvice('attribute_dark',context(['Mystic Tomato','Mystical Elf','Kuriboh']));assert.equal(yes.recommendation,'conditional');assert.ok(yes.conditionalMatches[0].graph.locks.includes('check-other-attribute-dependent-effects'));
 assert.equal(shopRelicAdvice('attribute_dark',context(['Mystic Tomato','Dark Magician','Kuriboh'])).recommendation,'none');
 assert.equal(shopRelicAdvice('attribute_dark',context(['Dark Magician','Mystical Elf'])).recommendation,'none');
 assert.equal(shopRelicAdvice('attribute_dark',context(['Mystic Tomato','Mystical Elf'],[0])).recommendation,'none');
});
test('audited shop-effect definitions abstain if a mod changes the effect text',()=>{
 for(const [key,names] of [['master_and_apprentice',['Dark Magician','Dark Magician Girl']],['typhoon',['Dark Coffin','Dark Magician']],['attribute_dark',['Mystic Tomato','Mystical Elf']]]){
  const changed={...content,artifacts:{...content.artifacts,[key]:[...content.artifacts[key].slice(0,2),'Different rule']}};const row=shopRelicAdvice(key,context(names,undefined,changed));assert.equal(row.recommendation,'none');assert.ok(row.warnings.includes('changed-definition'));
 }
});
test('exact native artifact tile keeps icon passive and inside art, preserves controls and no extra grid row',()=>{
 const {document}=parseHTML('<main class="shop shop-compact"></main>');const root=document.querySelector('main');
 const ids=['mage','master_and_apprentice','typhoon','attribute_dark','master_and_apprentice'];const shop=ids.map(id=>({id,kind:'artifact',price:70}));shop[4].sold=true;
 const tile=(i,classes='',disabled=false)=>`<div class="shop-product has-relic-lock ${classes}"><div class="product-art" data-shop-item="${i}"><button class="relic-lock" data-do="relic-lock" aria-pressed="false">lock</button><button class="relic-banish" data-do="relic-banish">x</button><span class="relic-artwork" data-do="item-info" data-index="${i}"><img></span><span class="price-badge">70</span><button class="purchase-check" data-do="select-purchase" role="checkbox" aria-checked="false" ${disabled?'disabled':''}><span class="purchase-tick"></span></button></div><small>${ids[i]}</small></div>`;
 root.innerHTML=tile(0)+tile(1,'relic-locked')+tile(2)+tile(3)+tile(4,'sold',true);
 const a=context(['Dark Magician','Dark Magician Girl','Mystic Tomato','Mystical Elf','Dark Coffin']);const before=JSON.stringify(shop);
 const rows=decorateShopRelics(root,{shop},a,{language:'it'});assert.equal(JSON.stringify(shop),before);
 const badges=[...root.querySelectorAll('[data-dc-relic-advice]')];assert.equal(badges.length,4);assert.deepEqual(badges.map(x=>x.textContent),['✦','◇','◇','◇']);
 for(const badge of badges){const art=badge.parentElement;const tile=art.parentElement;assert.equal(art.className,'product-art');assert.equal(tile.children.length,2);assert.equal(badge.tagName,'SPAN');assert.equal(badge.getAttribute('role'),'img');assert.match(badge.title,/Compatibilità statica/);assert.equal(badge.getAttribute('aria-label'),badge.title);assert.ok(art.querySelector('.relic-lock[data-do]'));assert.ok(art.querySelector('.relic-banish[data-do]'));assert.equal(art.querySelector('.price-badge').textContent,'70');assert.equal(art.querySelector('.purchase-check').getAttribute('aria-checked'),'false');}
 assert.equal(root.querySelector('.sold [data-dc-relic-advice]'),null);decorateShopRelics(root,{shop},a);assert.equal(root.querySelectorAll('[data-dc-relic-advice]').length,4);
 const panel=document.createElement('div');appendShopRelicAdvice(panel,rows);assert.equal(panel.querySelectorAll('details').length,4);decorateShopRelics(root,{shop},a,{showBadges:false});assert.equal(root.querySelectorAll('[data-dc-relic-advice]').length,0);
 const css=readFileSync(new URL('../src/codex/ui/codex.css',import.meta.url),'utf8');assert.match(css,/position:absolute/);assert.match(css,/left:2px;bottom:2px/);assert.match(css,/pointer-events:none/);
});
