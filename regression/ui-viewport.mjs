// Actual bundled Codex + official native CSS in a controlled Chromium viewport fixture. Companion events and card grid are fixtures, not a full native run.
import {chromium as pw} from '../testdeps/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
const fixture=process.env.YGORD_FIXTURE_DIR||'../native-fixture';
const aioZip=process.env.YGORD_AIO_FIXTURE_ZIP||path.join(fixture,'aio.zip');
const nativeZip=process.env.YGORD_WEB_FIXTURE_ZIP||path.join(fixture,'official.zip');
const output=process.env.CODEX_UI_OUTPUT||'dist/ui-checks';fs.mkdirSync(output,{recursive:true});
import {execFileSync} from 'node:child_process';
const base=JSON.parse(fs.readFileSync(path.join(fixture,'game/content.json')));const aio=JSON.parse(execFileSync('python',['-c', "import json,zipfile;import sys;z=zipfile.ZipFile(sys.argv[1]);print(json.dumps({k:json.loads(z.read(k))['add'] for k in ['cards/cards.json','characters.json','relics.json']}))",aioZip],{maxBuffer:32*1024*1024}));
const cards=[...new Map([...base.cards,...aio['cards/cards.json']].map(c=>[c.id,c])).values()];const by=new Map(cards.map(c=>[c.name,c.id]));const content={...base,cards,characters:[...base.characters,...aio['characters.json']],artifacts:{...base.artifacts},artifactInfo:{...base.artifactInfo}};for(const r of aio['relics.json'])content.artifacts[r.key]=[r.name,r.price,r.description];
const main=['Galaxy-Eyes Photon Dragon','Photon Thrasher','Photon Crusher','Photon Crusher','Galaxy Mirror Sage','Photon Caesar','Photon Lead','Galaxy Trance','Sakuretsu Armor','Orbital 7','Photon Advancer','Air Armor Ninja','XX-Saber Ragigura','XX-Saber Boggart Knight','X-Saber Anu Piranha','XX-Saber Emmersblade','XX-Saber Faultroll','Photon Hand','Photon Circle','Photon Sabre Tiger','Photon Change','Galaxy Knight','Photon Thrasher','Photon Thrasher','Photon Crusher','Photon Advancer','Photon Advancer','Pot of Greed','Photon Chargeman','Accellight'];
const extra=['Starliege Lord Galaxion','Galaxy-Eyes Full Armor Photon Dragon','Photon Papilloperative','Number 90: Galaxy-Eyes Photon Lord'];
const owned=['Starliege Photon Blast Dragon','Number 39: Utopia','Number 107: Galaxy-Eyes Tachyon Dragon','Number 46: Dragluon','Photon Sanctuary','Mystic Tomato','Zubaba Knight','Goblin Attack Force','Photon Trident','Photon Satellite','Galaxy Wave','Lightning Vortex','Night Assailant'];
const ids=ns=>ns.map(n=>{if(!by.has(n))throw Error(n);return by.get(n);});
const selected=ids([...main,...extra]);const run={character:content.characters.findIndex(c=>c.name==='Kite Tenjo'),round:3,loop:0,started_at:1,pool:[...selected,...ids(owned)],selected:selected.map((_,i)=>i),artifacts:['rd_start_galaxy_magical_expedition','rder_ar_122','rder_zx_09'],deck_rules:{min:30,extra:15,cards:{}},card_marks:{},shop:[]};
const build=(s)=>'data:text/javascript;base64,'+Buffer.from(fs.readFileSync('dist/codex/code/'+s+'.js')).toString('base64');
const css=fs.readFileSync('dist/codex/ui/codex.css','utf8');
const mobileCss=execFileSync('python',['-c',"import zipfile,sys; print(zipfile.ZipFile(sys.argv[1]).read('mobile.css').decode())",nativeZip],{maxBuffer:4*1024*1024}).toString();
const b=await pw.launch({...(process.env.CODEX_CHROMIUM_PATH?{executablePath:process.env.CODEX_CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage'],headless:true});let failures=[];
for(const [w,h,touch] of [[320,640,true],[390,844,true],[430,932,true],[768,1024,true],[844,390,true],[1366,768,false],[1376,1104,false]]){
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
 await p.setContent('<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;background:#102332;color:white;font:14px system-ui}#fixture{max-width:100%;padding:8px;box-sizing:border-box}.fixture-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(65px,1fr));gap:4px;padding-top:5px}.fixture-card{height:94px;background:#1f4d5c;border:1px solid #6b9b9f;box-sizing:border-box;color:white;overflow:hidden;font-size:12px}.fixture-card img{width:24px;height:36px}</style></head><body><main id="fixture"><div class="draft-scroll"><section class="mod-deck-section" data-mod-deck-section="mod:duelist-codex:codex-advice"><div class="mod-deck-section-body" id="codex"></div></section><div class="collection-pane fixture-grid" id="cards"></div></div></main></body></html>');
 await p.addStyleTag({content:mobileCss});await p.addStyleTag({content:css});
 // Keep natural scheduling on two viewports. On the others, let the user
 // open a detail before releasing the real, time-sliced evolution calculation.
 const holdEvolution=[320,390,430,768,1366].includes(w);
 await p.evaluate(async ({content,run,mainSource,deckSource,holdEvolution})=>{
  document.addEventListener('codex-expedition:compact-deck:v1',e=>e.detail.accept(true));document.addEventListener('codex-expedition:render-deck:v1',e=>{e.detail.root.textContent='Expedition · Run goal';e.detail.accept(true);});const state={run,settings:{}};window.fixtureState=state;let section;let calls=0;
  const denied=()=>{calls++;throw Error('unexpected game mutation')};
  (await import(mainSource)).default({options:{native_affinity_auto:false},mods:[],screen:()=> 'draft',state:()=>state,content:()=>content,page(){},on(){},command:denied,dialog(){},go:denied,render:denied});
  (await import(deckSource)).default({addSection:x=>section=x,addButton(){},addSort(){},addTab(){}});
  const all=new Map(content.cards.map(c=>[c.id,c]));const ctx={cards:()=>run.pool.map((id,index)=>{const c=all.get(id);return {id,index,name:c.name,desc:c.desc,typeName:c.type,type:c.data.type,level:Number(c.level)||0,race:c.race,attribute:c.attribute,archetypes:c.data.setcodes||[],extra:Boolean(c.data.type&(64|8192|8388608|67108864)),inDeck:run.selected.includes(index)}}),deck:()=>run.selected.map(index=>({id:run.pool[index],index})),add:denied,remove:denied};
  const cards=document.querySelector('#cards');for(const [i,id] of run.pool.entries()){const c=all.get(id),button=document.createElement('button');button.className='cardbtn fixture-card';button.dataset.preview=id;button.dataset.pick=i;button.textContent=c.name;cards.append(button);}
  const timers=[],schedule=window.setTimeout;
  if(holdEvolution)window.setTimeout=(callback,delay,...args)=>{
   if(delay!==0)return schedule(callback,delay,...args);
   timers.push(()=>schedule(callback,delay,...args));
   return timers.length;
  };
  try{section.render(document.querySelector('#codex'),ctx);}
  finally{window.setTimeout=schedule;}
  window.resumeEvolution=()=>timers.splice(0).forEach(start=>start());
  window.fixtureCalls=()=>calls;
 },{content,run,holdEvolution,mainSource:build('main'),deckSource:build('deck-builder')});
 const h0=await p.locator('.dc-compact-header').boundingBox();const hidden=await p.locator('.dc-compact-body:not(.dc-expedition-host)').isHidden();
 const toggle=p.locator('.dc-compact-toggle');await toggle.focus();await p.keyboard.press('Enter');await p.locator('.dc-compact-body:not(.dc-expedition-host)').waitFor({state:'visible'});
 const box=await p.locator('.dc-compact-body:not(.dc-expedition-host)').boundingBox();
 let axeViolations=[];
 if(w===390||w===1366){
   await p.addScriptTag({path:'testdeps/node_modules/axe-core/axe.min.js'});
   const audit=await p.evaluate(async()=>window.axe.run({include:[['.mod-deck-section']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
   axeViolations=audit.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));
   console.log('AXE',w,JSON.stringify(axeViolations));
 }
const before=await p.evaluate(()=>JSON.stringify(window.fixtureState));
 const overflow=await p.evaluate(()=>({page:document.documentElement.scrollWidth-window.innerWidth,header:[...document.querySelectorAll('.dc-compact-header button')].map(e=>({label:e.textContent.trim().slice(0,30),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,overflow:e.scrollWidth-e.clientWidth})),body:document.querySelector('.dc-compact-body').scrollWidth-document.querySelector('.dc-compact-body').clientWidth}));
 const gt=p.locator('.dc-guide-toggle').first();await gt.focus();await p.keyboard.press('Enter');const guideExpanded=await gt.getAttribute('aria-expanded')==='true';
 const detail=p.locator('.dc-live-guide .dc-guide-card-name:visible').first();
 const tip=p.locator('.dc-guide-tooltip');
 const mode=w===768?'keyboard':touch?'tap':'hover';
 await detail.scrollIntoViewIfNeeded();
 const name=await detail.locator('.dc-card-label').innerText();
 if(mode==='keyboard'){await detail.focus();await p.keyboard.press('Enter');}
 else if(mode==='tap')await detail.tap();
 else await detail.hover();
 await tip.waitFor({state:'visible'});
 assert.equal(await tip.locator('.dc-tip-title').innerText(),name);
 assert.equal(await tip.getAttribute('role'),mode==='hover'?'tooltip':'dialog');
 if(holdEvolution){
  assert.equal(await p.locator('.dc-evolution').count(),0);
  await detail.evaluate(button=>{
   window.detailAnchor=button;
   window.openDetail=document.querySelector('.dc-guide-tooltip');
   window.resumeEvolution();
  });
  await p.locator('.dc-evolution').waitFor({state:'attached'});
  const state=await p.evaluate(async()=>{
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const button=window.detailAnchor,tip=window.openDetail;
   return {connected:button.isConnected,open:tip.isConnected,
    linked:button.getAttribute('aria-describedby')===tip.id,focused:button===document.activeElement};
  });
  console.log('DETAIL',w,mode,JSON.stringify(state));
  assert.ok(state.connected&&state.open&&state.linked,'Evolution detached the card or closed its detail');
  if(mode==='keyboard')assert.ok(state.focused,'Keyboard focus lost during evolution');
  assert.equal(await tip.locator('.dc-tip-title').innerText(),name);
  assert.equal(await gt.getAttribute('aria-expanded'),'true');
 }
 if(mode==='hover'){await detail.click();assert.equal(await tip.getAttribute('role'),'dialog');}
 const tooltipRect=await tip.boundingBox();
 assert.ok(tooltipRect&&tooltipRect.width>0&&tooltipRect.height>0);
 if(mode==='keyboard')await p.keyboard.press('Escape');
 else await tip.locator('.dc-tip-close').click();
 const detailOK=await tip.count()===0;
 if(w===390||w===1366)await p.screenshot({path:path.join(output,'codex-'+w+'.png')});
 await toggle.focus();await p.keyboard.press('Enter');const afterHidden=await p.locator('.dc-compact-body:not(.dc-expedition-host)').isHidden();const expedition=p.locator('.dc-expedition-toggle');await expedition.click();const expeditionOK=await p.locator('.dc-expedition-host').isVisible()&&await p.locator('.dc-compact-body:not(.dc-expedition-host)').isHidden();await expedition.click();const mutated=before!==await p.evaluate(()=>JSON.stringify(window.fixtureState))||await p.evaluate(()=>window.fixtureCalls())!==0;
 const r={w,h,touch,hidden,afterHidden,bodyHeight:Math.round(box.height),bodyRatio:Math.round(box.height/h*100),headerHeight:Math.round(h0.height),overflow,detailOK,tooltipRect,mutated,expeditionOK,guideExpanded,axeViolations};
 console.log(JSON.stringify(r));
 if(axeViolations.length||!guideExpanded||!expeditionOK||!hidden||!afterHidden||mutated||overflow.page>1||overflow.body>1||overflow.header.some(x=>x.overflow>1||x.height<44||x.width<44)||box.height>h*.38||!detailOK||tooltipRect&&(tooltipRect.x<0||tooltipRect.x+tooltipRect.width>w+1||tooltipRect.y<0||tooltipRect.y+tooltipRect.height>h+1))failures.push(r);
 }catch(e){console.error(w,e.message);failures.push({w,error:e.message});}
 await p.close();
}
await b.close();console.log('FAILURES',JSON.stringify(failures));process.exitCode=failures.length?1:0;
