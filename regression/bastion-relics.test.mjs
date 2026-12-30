import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
import {buildContext,shopRelicAdvice,scorePath,relicFingerprint,decorateShopRelics} from './merged-api.mjs';
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
const base=JSON.parse(fs.readFileSync(process.env.YGORD_FIXTURE_DIR+'/game/content.json'));
const read=p=>JSON.parse(execFileSync('unzip',['-p',process.env.YGORD_AIO_FIXTURE_ZIP,p],{maxBuffer:30*1024*1024}));
const content={...base,cards:[...new Map([...base.cards,...read('cards/cards.json').add].map(c=>[c.id,c])).values()],artifacts:{...base.artifacts},artifactInfo:{...base.artifactInfo}};
for(const r of read('relics.json').add){content.artifacts[r.key]=r;if(r.info)content.artifactInfo[r.key]=r.info;}
const names=new Map(content.cards.map(c=>[c.name,c.id]));const id=n=>{assert.ok(names.has(n),n);return names.get(n);};
const make=(chosen,owned=[],artifacts=[],extraContent=content)=>buildContext({character:0,pool:[...chosen,...owned].map(id),selected:chosen.map((_,i)=>i),artifacts,deck_rules:{cards:{},min:20}},extraContent);
const catalyst='rder_ar_015',postmark='rder_ar_031',chemical='rd_start_chemical_equation';
const selected=['Hydrogeddon','Oxygeddon','Duoterion','Water Dragon','Water Dragon','Bonding - H2O','Sangan','Zure, Knight of Dark World','Beiige, Vanguard of Dark World'];
test('repeat named-tribute relic: selected first cost, real payoff, repeat access and different Dinosaur; not first activation',()=>{
 assert.equal(relicFingerprint(content.artifacts[catalyst].description),'85be3c6f');
 const c=make(selected,['Hydrogeddon','Bonding - H2O'],[chemical]);const a=shopRelicAdvice(catalyst,c);
 assert.equal(a.recommendation,'conditional');assert.ok(a.points>=3);assert.ok(a.conditionalMatches.some(x=>x.graph.conditions.includes('first-bonding-tribute-must-succeed')));assert.equal(scorePath({position:1,reward:{relic:{key:catalyst}},curses:[]},c).relic.points,a.points);
 assert.equal(shopRelicAdvice(catalyst,make(selected,['Bonding - H2O'])).recommendation,'none');
 assert.equal(shopRelicAdvice(catalyst,make(selected.filter(n=>n!=='Water Dragon'),['Bonding - H2O'],[chemical])).recommendation,'none');
 assert.equal(shopRelicAdvice(catalyst,make(selected,[],[chemical])).recommendation,'none');
 assert.equal(shopRelicAdvice(catalyst,make(['Hydrogeddon','Hydrogeddon','Oxygeddon','Duoterion','Water Dragon','Bonding - H2O','Bonding - H2O'])).recommendation,'conditional');
 const changed={...content,artifacts:{...content.artifacts,[catalyst]:{...content.artifacts[catalyst],description:'Changed definition'}}};assert.equal(shopRelicAdvice(catalyst,make(selected,['Bonding - H2O'],[chemical],changed)).recommendation,'none');
});
test('typed discard requires selected distinct Fiends and real outlet, not merely discard trigger or non-Fiend self-discard',()=>{
 assert.equal(relicFingerprint(content.artifacts[postmark].description),'af718083');assert.equal(shopRelicAdvice(postmark,make(selected,['Dark World Dealings'],[chemical])).recommendation,'none');
 assert.equal(shopRelicAdvice(postmark,make(['Beiige, Vanguard of Dark World','Zure, Knight of Dark World','Dark World Dealings'])).recommendation,'conditional');
 assert.equal(shopRelicAdvice(postmark,make(['Beiige, Vanguard of Dark World','Beiige, Vanguard of Dark World','Dark World Dealings'])).recommendation,'none');
 assert.equal(shopRelicAdvice(postmark,make(['Beiige, Vanguard of Dark World','Zure, Knight of Dark World','Foolish Burial'])).recommendation,'none');
});

test('Gold78 versus 82: same strategic score but native unaffordability shown before click; missing engine remains none',()=>{
 const c=make(selected,['Hydrogeddon','Bonding - H2O'],[chemical]);
 const {document}=parseHTML('<main><div class="shop-product relic-locked"><div class="product-art" data-shop-item="0"><span class="price-badge">82<img alt="gold"></span><button class="relic-lock"></button><button class="purchase-check"></button></div></div><div class="shop-product"><div class="product-art" data-shop-item="1"><span class="price-badge">82<img alt="gold"></span><button class="purchase-check"></button></div></div></main>');
 const shop=[{kind:'artifact',id:catalyst,price:82},{kind:'artifact',id:postmark,price:82}];
 const root=document.querySelector('main'),before=JSON.stringify(shop);let rows=decorateShopRelics(root,{shop,gold:78},c);
 const vial=rows.find(r=>r.relicId===catalyst);assert.equal(vial.recommendation,'conditional');assert.equal(vial.marketStatus,'cannot-afford');assert.equal(vial.points,3);assert.match(root.querySelector('[data-dc-relic-advice]').title,/Unaffordable now.*82 gold.*Already retained/);assert.equal(root.querySelectorAll('[data-dc-relic-advice]').length,1);
 rows=decorateShopRelics(root,{shop,gold:82},c);assert.equal(rows.find(r=>r.relicId===catalyst).points,vial.points);assert.equal(rows.find(r=>r.relicId===catalyst).marketStatus,'available');assert.equal(JSON.stringify(shop),before);
});
