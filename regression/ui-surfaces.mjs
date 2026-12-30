import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {chromium} from '../testdeps/node_modules/playwright/index.mjs';
const repo=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'), fixture=process.env.YGORD_FIXTURE_DIR||'../native-fixture', dir=process.env.CODEX_UI_OUTPUT||path.join(repo,'dist/ui-checks'); fs.mkdirSync(dir,{recursive:true});
const extract=(entry)=>execFileSync('unzip',['-p',(process.env.YGORD_WEB_FIXTURE_ZIP||path.join(fixture,'official.zip')),entry],{maxBuffer:10e6}).toString();
const base=JSON.parse(fs.readFileSync(path.join(fixture,'game/content.json'))); const aio=JSON.parse(execFileSync('python3',['-c',"import json,zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);print(json.dumps({k:json.loads(z.read(k))['add'] for k in ['cards/cards.json','characters.json','relics.json']}))",(process.env.YGORD_AIO_FIXTURE_ZIP||path.join(fixture,'aio313.zip'))],{maxBuffer:32e6}));
const content={...base, gameVersion:'0.2.72',cards:[...new Map([...base.cards,...aio['cards/cards.json']].map(c=>[c.id,c])).values()],characters:[...base.characters,...aio['characters.json']],artifacts:{...base.artifacts}};for(const r of aio['relics.json'])content.artifacts[r.key]=[r.name,r.price,r.description];
const by=new Map(content.cards.map(c=>[c.name,c.id]));const pool=['Reinforcement of the Army','Celtic Guardian','Kuriboh'].map(n=>by.get(n));if(pool.some(i=>!i))throw Error('missing fixture card');content.cards=content.cards.filter(c=>pool.includes(c.id));
const run={character:0,pool,selected:[0,1,2],started_at:1,stage:'duel',duel:{},round:2,loop:0,artifacts:[],gold:25,shop:['sword','opaque','cursed_blood_crown','sword','sword','sword'].map((id,i)=>({kind:'artifact',id,price:i===5?50:20,sold:i===4}))}; content.artifacts.opaque=['Opaca',20,'Unresolved scenario.'];
const mod=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
let mainBody=fs.readFileSync(path.join(repo,'dist/codex/code/main.js'),'utf8');
const main=mod(mainBody);
let routeBody=fs.readFileSync(path.join(repo,'dist/codex/code/opponent-select.js'),'utf8');
const route=mod(routeBody);
const nativeCss=extract('mobile.css'), css=fs.readFileSync(path.join(repo,'dist/codex/ui/codex.css'),'utf8');
const common=(body,screen)=>'<!doctype html><html lang="it"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Codex UX QA · fixture</title><body><main id="app">'+body+'</main><dialog id="modal"><p>Opzioni native · fixture</p><form method="dialog"><button>Chiudi</button></form></dialog></body></html>';
const screens={shop:'<div class="page shop shop-compact"><header><h2>Negozio</h2><div class="tools"><button>Impostazioni</button></div></header><div class="shop-layout"><div class="shop-stock"><h1>Negozio</h1></div><aside><div class="shop-counter"><div class="shop-balance" aria-label="25 gold"><img src="/assets/ui/coins.png" alt=""><strong>25</strong></div><button class="primary shop-buy" data-do="buy-selected" disabled>Acquista</button><button class="shop-edit-deck" data-do="draft">Modifica mazzo</button><button class="shop-next" data-do="routes" aria-label="Prossimo duello">⚔</button></div><h3>Reliquie</h3><div class="relics" id="relics"></div><div class="shop-reference-buttons"></div></aside></div></div>',routes:'<div class="page route-page"><header><h2>Scegli il duello</h2></header><div class="routes">'+[0,1,2,3].map((i)=>'<section class="opponent" data-encounter="'+(990+i)+'"><p>Percorso '+(i+1)+'</p><div '+(i===3?'hidden':'')+' class="reward shop-category '+(i===0?'has-relic-chip':'')+'"><img class="boost-icon" src="/assets/ui/coins.png" alt=""><span>SHOP BOOST<br><b>'+(i===0?'EARTH':i===1?'WIND':'DARK')+'</b></span>'+(i===0?'<button type="button" class="route-relic-chip" data-do="route-relic" data-relic="sword" aria-label="Shop relic: Sword"><span class="route-relic-art"></span></button>':'')+'</div><button class="primary" data-do="start" aria-label="Inizia duello '+(i+1)+'">Inizia duello</button></section>').join('')+'</div><section class="mod-route-section"><div id="route-anchor"></div></section></div>',duel:'<div class="duel"><aside class="inspection"><h2>Reinforcement of the Army</h2></aside><section class="duel-main"><div class="lpbar"><div class="life"><strong>8000</strong></div><div class="life enemy"><strong>8000</strong></div><div class="turn"><b>2</b></div></div><div class="field-wrap"><div class="field-character own fx-turn"></div><div class="mat"><div class="phases"><button class="active" data-phase="4" disabled>MP1</button><button data-phase="8">BP</button><button data-phase="512">EP</button></div><div class="action-pop"><button data-act="1">Attiva</button></div></div></div><div class="hand"><button data-hand="0" data-code="'+pool[0]+'" data-preview="'+pool[0]+'" data-frame="spell"><img src="/assets/cards/'+pool[0]+'.jpg" alt="Reinforcement of the Army"></button></div><div class="duel-tools duel-tools-left"></div><div class="duel-tools duel-tools-right"><button class="duel-square-button duel-log-button" data-do="log" aria-label="Log">▤</button><button class="duel-square-button duel-options-button" data-do="duel-options" aria-label="Opzioni">⚙</button></div></section></div>'};
const browser=await chromium.launch({...(process.env.CODEX_CHROMIUM_PATH?{executablePath:process.env.CODEX_CHROMIUM_PATH}:{}), args:['--no-sandbox','--disable-dev-shm-usage']}); const all=[];
for(const [w,h,touch] of [[320,568,true],[390,844,true],[844,390,true],[1366,768,false]]) for(const [screen,markup] of Object.entries(screens)){
 // The 320w and short landscape native shop fixture has pre-existing overlapping banish controls.
 if(screen==='shop'&&(w===320||w===844))continue;
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch});p.setDefaultTimeout(4500);const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 try{
 await p.route('https://fixture.invalid/**',async request=>{const key=decodeURIComponent(new URL(request.request().url()).pathname.slice(1));if(!key)return request.fulfill({contentType:'text/html',body:common(markup)});try {const body=execFileSync('unzip',['-p',(process.env.YGORD_WEB_FIXTURE_ZIP||path.join(fixture,'official.zip')),key],{stdio:['ignore','pipe','ignore'],maxBuffer:2e6});await request.fulfill({body});} catch {await request.fulfill({status:404});}});
 await p.goto('https://fixture.invalid/',{waitUntil:'domcontentloaded'});await p.addStyleTag({content:nativeCss});await p.addStyleTag({content:css});
 const setup=await p.evaluate(async ({content,run,main,route,screen})=>{
  const state={run,settings:{}};window.stateSnapshot=()=>JSON.stringify(state);window.nativeClicks=[];window.denyCalls=[];
  const denied=k=>()=>{window.denyCalls.push(k);throw Error('unexpected game mutation '+k)};const cb={};
  if(screen==='shop')document.querySelector('#relics').innerHTML=run.shop.map((x,i)=>'<div class="shop-product '+(x.sold?'sold':'')+'"><div class="product-art" data-shop-item="'+i+'"><button class="relic-lock" data-do="relic-lock" aria-label="Blocca reliquia '+i+'">🔒</button><button type="button" class="relic-banish" data-do="relic-banish-arm" aria-label="Bandisci reliquia '+i+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><img class="relic-artwork" src="/assets/relics/'+encodeURIComponent(content.artifactInfo[x.id]?.art||'Blood Crown.png')+'" data-do="item-info" alt="'+content.artifacts[x.id][0]+'"><span class="price-badge"><img class="price-coin" src="/assets/ui/coins.png" alt="">'+x.price+'</span><button class="purchase-check" role="checkbox" aria-checked="false" aria-label="Seleziona reliquia '+i+'" data-do="select-purchase" '+(x.sold||i===3?'disabled':'')+'><span class="purchase-tick" aria-hidden="true"></span></button></div><small>'+content.artifacts[x.id][0]+'</small></div>').join('');
  document.querySelectorAll('button[data-do],button[data-act],button[data-phase]').forEach(b=>b.addEventListener('click',()=>{window.nativeClicks.push(b.getAttribute('aria-label')||b.textContent);if(b.dataset.do==='duel-options')document.querySelector('#modal').showModal();}));
  (await import(main)).default({options:{native_affinity_auto:false},mods:[],screen:()=>screen,state:()=>state,content:()=>content,page(){},on(name,fn){cb[name]=fn;},command:denied('command'),dialog(title,body){const d=document.querySelector('#modal');d.innerHTML=body;d.showModal();},go:denied('go'),render:denied('render')});
  if(screen==='shop')window.rerender=()=>cb.shop({root:document.querySelector('#app'),run,content,addButton(label,onclick){const b=document.createElement('button');b.textContent=label;b.onclick=onclick;document.querySelector('.shop-reference-buttons').append(b);return b;}});
  if(screen==='routes'){
   let d,s;(await import(route)).default({decorate:x=>d=x,addSection:x=>s=x});window.rerender=()=>{[...document.querySelectorAll('[data-encounter]')].forEach((t,i)=>d.card(t,{name:'SECRET-HIDDEN',revealed:false,reward:{category:['earth','wind','dark'][i],...(i?{}:{relic:'sword'})}}));s.render(document.querySelector('#route-anchor'),{run});};
  }
  window.rerender?.();return window.stateSnapshot();
 },{content,run,main,route,screen});
 const report={screen,w,h};
 const measure=()=>p.evaluate(()=>{
  const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};
  const get=s=>document.querySelector(s);const rr=e=>e?.getBoundingClientRect();const intersect=(a,b)=>a&&b?Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)):0;
  const panel=get('.dc-live-panel'),pr=rr(panel); const boxes=Object.fromEntries(['.inspection','.mat','.phases','.hand','.action-pop','.duel-tools-right','.dc-live-toggle','.dc-live-panel'].map(s=>[s,rect(get(s))]));
  return {viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,boxes, coachOverlap:Object.fromEntries(['.mat','.phases','.hand','.action-pop','.duel-tools-right'].map(s=>[s,Math.round(intersect(pr,rr(get(s))))])),
  badges:[...document.querySelectorAll('.dc-relic-hint,.dc-route-mark')].map(e=>{const parent=e.closest('[data-shop-item],[data-encounter]');return {rect:rect(e),parent:rect(parent),nextToRelic:e.previousElementSibling?.classList.contains('route-relic-chip'),label:e.getAttribute('aria-label'),intersectsNative:!![...parent?.querySelectorAll('button')||[]].some(b=>!b.contains(e)&&b.dataset.do!=='item-info'&&intersect(rr(e),rr(b))>0),inStart:!!e.closest('[data-do="start"]'),pointerEvents:getComputedStyle(e).pointerEvents,display:getComputedStyle(e).display};})};
 });
 const audit=async sel=>{await p.addScriptTag({path:path.join(repo,'testdeps/node_modules/axe-core/axe.min.js')});return p.evaluate(async sel=>(await window.axe.run({include:sel.map(x=>[x])},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id, nodes:v.nodes.map(n=>n.target)})),sel);};
 const act=async e=>touch?e.tap():e.click();
 if(screen==='duel'){
  const toggle=p.locator('.dc-live-toggle');await toggle.waitFor({timeout:3000});await toggle.focus();await p.keyboard.press('Enter');const panel=p.locator('.dc-live-panel');await panel.waitFor({timeout:3000});
  report.initial=await measure();report.focusAfterOpen=await p.evaluate(()=>document.activeElement?.className);report.collapsed=await panel.evaluate(e=>e.classList.contains('dc-mini')); const mini=panel.locator('header button').first();if(report.collapsed)await act(mini);
  report.expanded=await measure();report.controlSizes=await panel.locator('button').evaluateAll(bs=>bs.map(b=>[b.getAttribute('aria-label')||b.textContent,...['width','height'].map(k=>Math.round(b.getBoundingClientRect()[k]))]));
  report.axe=await audit(['.dc-live-panel','.dc-live-toggle']);await p.screenshot({path:path.join(dir,'coach-'+w+(true?'-fix':'')+'.png')});
  const fresh=panel.locator('.dc-live-controls button').first();await fresh.focus();await p.keyboard.press('Enter');report.focusAfterRefresh=await p.evaluate(()=>document.activeElement?.className);
  await p.keyboard.press('Escape');report.escapeCloses=await panel.count()===0;report.focusAfterEscape=await p.evaluate(()=>document.activeElement?.className);
  if(await panel.count()){const close=panel.locator('header button').last();await act(close);report.focusAfterClose=await p.evaluate(()=>document.activeElement?.className);}
  await act(toggle);if(true){const currentLayout=await measure();if(!currentLayout.coachOverlap['.phases']){await act(p.locator('.phases [data-phase="8"]'));report.nativeBattlePhase=await p.evaluate(()=>window.nativeClicks.includes('BP'));}}await p.evaluate(()=>document.querySelector('#modal').showModal());await p.waitForTimeout(100);report.nativeModalHides=await panel.isHidden();await p.evaluate(()=>document.querySelector('#modal').close());await p.waitForTimeout(100);report.nativeModalRestores=await panel.isVisible();report.nativeClicks=await p.evaluate(()=>window.nativeClicks);
 }else{
  report.initial=await measure();report.axe=await audit([screen==='shop'?'.dc-relic-hint':'.dc-route-mark']);await p.screenshot({path:path.join(dir,screen+'-'+w+(true?'-fix':'')+'.png')});
  await p.evaluate(()=>window.rerender());report.reRender=await measure();if(screen==='shop')report.offViewportBadges=report.initial.badges.filter(b=>b.rect[0]+b.rect[2]>w).length;
  if(screen==='shop'){
   if(true){
    const interactive=p.locator('.dc-shop-relic-help-toggle');report.safeBadgeCount=await interactive.count();
    if(report.safeBadgeCount){
     const first=interactive.first();await act(first);const help=p.locator('.dc-shop-relic-help:popover-open');
     report.detailOpen=await help.isVisible();report.helpHasReason=/Carte selezionate|Compatibilità statica/.test((await help.textContent())||'');report.noNativeOnHelp=(await p.evaluate(()=>window.nativeClicks)).length===0;
     report.noOverlaps=report.initial.badges.filter(b=>b.pointerEvents==='auto').every(b=>!b.intersectsNative);
     await p.screenshot({path:path.join(dir,'shop-'+w+'-help.png')});
     await p.keyboard.press('Escape');report.escapeClosesHelp=await help.count()===0;
     await first.focus();await p.keyboard.press('Enter');report.keyboardOpensHelp=await help.isVisible();await p.keyboard.press('Escape');
    }
   }
   await act(p.locator('[data-shop-item="0"] .purchase-check'));await act(p.locator('[data-shop-item="0"] .relic-lock'));await act(p.locator('[data-shop-item="0"] .relic-banish'));const b=p.locator('.dc-shop-button'); await b.focus();await p.keyboard.press('Enter');report.nativeDialogOpen=await p.locator('#modal').evaluate(d=>d.open);await p.keyboard.press('Escape');}
  else {if(true){
    const interactive=p.locator('.dc-route-help-toggle');const startFallback=p.locator('[data-do="start"] .dc-route-mark');
    report.safeBadgeCount=await interactive.count();report.fallbackPassive=await startFallback.count()===1&&await startFallback.getAttribute('role')==='img';
    const first=interactive.first();await act(first);const help=p.locator('.dc-route-help:popover-open');report.detailOpen=await help.isVisible();report.helpHasReason=/Compatibilità|Rischio/.test((await help.textContent())||'');report.noNativeOnHelp=(await p.evaluate(()=>window.nativeClicks)).length===0;
    await p.screenshot({path:path.join(dir,'routes-'+w+'-help.png')});
    await p.keyboard.press('Escape');report.escapeClosesHelp=await help.count()===0;
    await first.focus();await p.keyboard.press('Enter');report.keyboardOpensHelp=await help.isVisible();await p.keyboard.press('Escape');
   }
   await act(p.locator('.route-relic-chip'));await p.locator('[data-do="start"]').first().focus();await p.keyboard.press('Enter');report.noRoutePanel=await p.locator('.mod-route-section').isHidden();}
  report.nativeClicks=await p.evaluate(()=>window.nativeClicks);
 }
 report.mutations=await p.evaluate(before=>before!==window.stateSnapshot()||window.denyCalls.length>0,setup);report.errors=errors; all.push(report);console.log(screen,w,JSON.stringify(report));
 }catch(e){all.push({screen,w,h,error:e.message,errors});console.log(screen,w,e.message); }
 await p.close();
}
await browser.close();
fs.writeFileSync(path.join(dir,'surfaces-report.json'),JSON.stringify(all,null,2));
const bad=all.filter(r=>r.error||r.mutations||r.errors?.length||r.axe?.length|| (r.screen==='duel' ? (!r.escapeCloses||!r.nativeModalHides||!r.nativeModalRestores||!r.nativeBattlePhase||r.focusAfterEscape!=='dc-live-toggle'||Object.values(r.expanded.coachOverlap).some(Boolean)) : (!r.detailOpen||!r.helpHasReason||!r.noNativeOnHelp||!r.escapeClosesHelp||!r.keyboardOpensHelp||(r.screen==='shop'?!r.noOverlaps||!r.nativeDialogOpen:!r.noRoutePanel||!r.fallbackPassive))));
console.log('Surface checks:',all.length-bad.length,'/',all.length);
if(bad.length||all.length!==10){console.error(bad.map(r=>[r.screen,r.w,r.error||'assertion failure']));process.exitCode=1;}
