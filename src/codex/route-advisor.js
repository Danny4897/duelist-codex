/* Path advisor v1.1.0. All inputs are sanitized from the visible route cards.
   No opponent identity, opponent deck, reward prediction or action commands. */
const pathArray=x=>Array.isArray(x)?x:[];
const pathNorm=x=>String(x??'').normalize('NFKC').toLowerCase().trim();
const pathType=c=>Number(c?.data?.type)||0;
const PATH_EXTRA=64|8192|8388608|67108864;
const ATTRS=new Set(['light','dark','earth','wind','water','fire','divine']);
const RACES=new Set(['aqua','beast','beast-warrior','cyberse','dinosaur','divine-beast','dragon','fairy','fiend','fish','illusion','insect','machine','plant','psychic','pyro','reptile','rock','sea serpent','spellcaster','thunder','warrior','winged beast','wyrm','zombie']);
const FAMILIES=Object.freeze({harpie:'harpie',gravekeeper:'gravekeeper',darkmagician:'dark magician',exodia:'forbidden one',darkscorpion:'dark scorpion',guardian:'guardian',goblin:'goblin',magician:'magician',jar:'jar',book:'book',sword:'sword',shield:'shield',cyber:'cyber',chaos:'chaos',archfiend:'archfiend',toon:'toon',amazoness:'amazoness',ninja:'ninja',ojama:'ojama'});
const MECHANICS=Object.freeze({fusion:c=>Boolean(pathType(c)&64)||/fusion summon/.test(pathNorm(c.desc)),ritual:c=>Boolean(pathType(c)&128)||/ritual summon/.test(pathNorm(c.desc)),synchro:c=>Boolean(pathType(c)&8192),xyz:c=>Boolean(pathType(c)&8388608),link:c=>Boolean(pathType(c)&67108864),summon:c=>/special summon/.test(pathNorm(c.desc)),search:c=>/add.{0,150}from (?:your |the )?deck to (?:your |the )?hand/.test(pathNorm(c.desc)),graveyard:c=>/graveyard|\bgy\b/.test(pathNorm(c.desc)),draw:c=>/draw (?:\d+|one|two|three|a) cards?/.test(pathNorm(c.desc)),burn:c=>/inflict.{0,80}damage/.test(pathNorm(c.desc)),heal:c=>/(?:gain|increase|recover).{0,70}(?:\bLP\b|life points)/i.test(c.desc||''),negation:c=>/negate.{0,80}(?:activation|effect|summon)/.test(pathNorm(c.desc)),destruction:c=>/destroy/.test(pathNorm(c.desc)),bounce:c=>/return.{0,100}to.{0,40}hand/.test(pathNorm(c.desc)),banish:c=>/banish/.test(pathNorm(c.desc)),discard:c=>/discard/.test(pathNorm(c.desc)),control:c=>/(?:take|gain|switch|change) control/.test(pathNorm(c.desc)),tribute:c=>/tribute summon/.test(pathNorm(c.desc)),spell_counter:c=>/spell counter/.test(pathNorm(c.desc)),token:c=>/token/.test(pathNorm(c.desc)),pierce:c=>/piercing battle damage/.test(pathNorm(c.desc)),direct:c=>/attack directly|direct attack/.test(pathNorm(c.desc)),gambling:c=>/coin toss|toss a coin|roll a (?:six-sided )?die|dice roll/.test(pathNorm(c.desc)),spirit:c=>Boolean(pathType(c)&512),union:c=>Boolean(pathType(c)&1024),equip:c=>Boolean(pathType(c)&262144),field:c=>Boolean(pathType(c)&524288),normal_trap:c=>Boolean(pathType(c)&4)&&!(pathType(c)&(131072|1048576)),normal_spell:c=>Boolean(pathType(c)&2)&&!(pathType(c)&(128|65536|131072|262144|524288)),normal:c=>Boolean(pathType(c)&1)&&Boolean(pathType(c)&16),effect:c=>Boolean(pathType(c)&1)&&Boolean(pathType(c)&32),flip:c=>Boolean(pathType(c)&2097152),continuous:c=>Boolean(pathType(c)&131072),quick_counter:c=>Boolean(pathType(c)&(65536|1048576)),spell:c=>Boolean(pathType(c)&2),trap:c=>Boolean(pathType(c)&4),lowlevel:c=>Boolean(pathType(c)&1)&&Number(c.level)>0&&Number(c.level)<=2,midlevel:c=>Boolean(pathType(c)&1)&&Number(c.level)>=3&&Number(c.level)<=4,highlevel:c=>Boolean(pathType(c)&1)&&Number(c.level)>=5&&Number(c.level)<=6,toplevel:c=>Boolean(pathType(c)&1)&&Number(c.level)>=7});
function categoryPredicate(key){const k=pathNorm(key);if(!k)return null;
 if(ATTRS.has(k))return c=>Boolean(pathType(c)&1)&&pathNorm(c.attribute)===k;
 if(RACES.has(k))return c=>Boolean(pathType(c)&1)&&pathNorm(c.race)===k;
 if(Object.hasOwn(MECHANICS,k))return MECHANICS[k];
 if(Object.hasOwn(FAMILIES,k)){const family=FAMILIES[k];return c=>pathNorm(c.name).split(/\s+/).includes(family)||pathNorm(c.name).startsWith(family+' ')||pathNorm(c.name)===family||pathNorm(c.name).endsWith(' '+family)||pathNorm(c.desc).includes('"'+family+'"');}
 return null;
}
function pathDistinct(cards){return [...new Map(pathArray(cards).filter(Boolean).map(c=>[c.id,c])).values()];}
function categoryAdvice(key,context){
 const match=categoryPredicate(key);if(!match)return {points:0,known:false,deckMatches:0,signatureMatches:0};
 const chosen=pathDistinct(context.deck),signature=pathDistinct(context.signature),deckMatches=chosen.filter(match).length,signatureMatches=signature.filter(match).length;
 // Counts indicate fit, not the exact shop category generator, which other mods can override.
 const ratio=chosen.length?deckMatches/chosen.length:0;
 const points=deckMatches||signatureMatches?Math.min(5,Math.round(ratio*4)+Math.min(2,signatureMatches)+(deckMatches>0?1:0)):0;
 return {known:true,points,deckMatches,signatureMatches};
}
function packAdvice(packId,context){
 const pack=context.routeCatalog?.packs?.get(String(packId));if(!pack)return {points:0,known:false};
 const p=analyzePack(pack,context);if(!p)return {points:0,known:false};
 const denominator=Math.max(1,p.possibleCards);
 const density=Math.min(1,(p.favorites+p.suggested+0.25*p.conditional)/denominator);
 // No actual pulls, only the distinct catalog candidates. Scores saturate to avoid favouring giant boosters blindly.
 const points=Math.min(10,Math.round(Math.min(5,p.favorites*2)+Math.min(3,p.suggested)+Math.min(1,p.conditional*.25)+Math.min(2,density*6)));
 return {known:true,points,packId:p.packId,name:p.name,possibleCards:p.possibleCards,favorites:p.favorites,suggested:p.suggested,conditional:p.conditional,top:p.top};
}
function relicAdvice(relicId,context){
 const raw=context.routeCatalog?.artifacts?.[relicId],info=context.routeCatalog?.artifactInfo?.[relicId];
 const shared=shopRelicAdvice(String(relicId),context);
 // AIO can expose raw text plus a verified fingerprint without artifactInfo.
 // Reuse the audited shop rule rather than treating it as unknown in routes.
 if(!raw||(!info&&!shared?.known))return {points:0,known:false};
 const r={key:String(relicId),name:String(Array.isArray(raw)?raw[0]:raw.name||''),description:String(Array.isArray(raw)?raw[2]:raw.description||''),info:info||{},fusionRecipe:pathArray(context.routeCatalog?.fusionMaterials?.[relicId]?.pieces)};
 if(pathArray(context.relics).some(x=>x.key===r.key))return {known:true,points:0,alreadyOwned:true,name:r.name};
 const deck=pathDistinct(context.deck),matches=deck.map(c=>({id:c.id,...relicMatches(c,r,context)}));
 const positive=matches.filter(m=>m.statPoints>0),conditional=matches.filter(m=>m.conditionalPoints>0),negative=matches.filter(m=>m.penalty>0),signature=pathDistinct(context.signature).filter(c=>relicMatches(c,r,context).statPoints>0);
  const sharedMatches=(shared?.conditionalMatches||[]).filter(row=>row.graph.status==='conditional');
  const points=shared?.points||0; // Single strategic scale: shop and route use the same selected-deck evidence.
 return {known:true,assessment:shared?.assessment||'not-assessed',points,name:r.name,matches:positive.length,conditionalMatches:Math.max(conditional.length,sharedMatches.length),signatureMatches:signature.length,penalties:negative.length,cardIds:positive.slice(0,5).map(x=>x.id),conditionalEvidence:[...conditional.map(x=>({cardId:x.id,graph:x.graph})),...sharedMatches.map(x=>({cardId:x.cardId,graph:x.graph}))].slice(0,5),fusionRecipe:r.fusionRecipe};
}
function riskAdvice(curses,context,publicRun){
 const deck=context.deck.filter(Boolean),lp=Number(publicRun?.lp),low=Number.isFinite(lp)&&lp>0&&lp<3000;
 const special=deck.filter(c=>pathType(c)&PATH_EXTRA||MECHANICS.summon(c)).length,search=deck.filter(MECHANICS.search).length,spell=deck.filter(MECHANICS.spell).length,trap=deck.filter(MECHANICS.trap).length,monsters=deck.filter(c=>pathType(c)&32).length,relicCount=pathArray(context.relics).length;
 const out=[];let total=0;
 for(const c of pathArray(curses)){
  const key=String(c.key),count=Math.max(1,Math.min(8,Number(c.count)||1));const raw=context.routeCatalog?.curses?.[key];const desc=Array.isArray(raw)?String(raw[1]||''):'';
  let risk=raw?2:1,reason='generic';
  if(key==='no_specials'){risk=special?Math.min(14,6+special):0;reason='special';}
  else if(key==='miller'){risk=deck.length<30?7:4;reason='deck';}
  else if(key==='junk'){risk=deck.length<30?5:3;reason='deck';}
  else if(key==='drain'){risk=lp>0&&lp<=2000?0:lp<3500?4:2;reason='low-lp';}
  else if(key==='ashen_droll'&&search>0){risk=Math.min(9,4+search);reason='search';}
  else if(key==='relic_seal'){risk=relicCount?Math.min(8,3+relicCount):0;reason='relics';}
  else if(key==='relic_mirror'){risk=relicCount?Math.min(7,2+relicCount):0;reason='relics';}
  else if(key==='spell_jammer'&&spell>0){risk=Math.min(8,2+Math.ceil(spell/3))+(low?2:0);reason='spell';}
  else if(key==='trap_jammer'&&trap>0){risk=Math.min(8,2+Math.ceil(trap/3))+(low?2:0);reason='trap';}
  else if(key==='monster_jammer'){risk=monsters?Math.min(8,2+Math.ceil(monsters/4))+(low?2:0):0;reason='monster';}
  else if(['tax','drain','exposed'].includes(key)&&low){risk=6;reason='low-lp';}
  else if(key==='fireproof_vest'&&deck.some(MECHANICS.burn)){risk=6;reason='burn';}
  else if(key==='effect_reverser'&&deck.some(c=>MECHANICS.burn(c)||MECHANICS.heal(c))){risk=8;reason='burn-heal';}
  else if(key==='no_recovery'&&deck.some(MECHANICS.heal)){risk=5;reason='heal';}
  else if(key==='short_handed'){risk=6;reason='opening';}
  else if(key==='tribute_payment'&&deck.some(MECHANICS.tribute)){risk=6;reason='tribute';}
  const points=Math.min(20,risk*count);total+=points;out.push({key,name:c.name||'',description:desc,known:Boolean(raw),count,points,reason});
 }
 return {points:Math.min(40,total),details:out};
}
function scorePath(path,context,publicRun={}){
 const category=path.reward.category?categoryAdvice(path.reward.category.key,context):null;
 const pack=path.reward.pack?packAdvice(path.reward.pack.key,context):null;
 const relic=path.reward.relic?relicAdvice(path.reward.relic.key,context):null;
 const risk=riskAdvice(path.curses,context,publicRun);
 const goal=path.goalFit;
 let fit=(category?.points||0)+(pack?.points||0)+(relic?.points||0);
 if(goal){
  // A single visible curse can hurt both strategies. Count the higher
  // estimate only once and keep unrelated baseline risk in the total.
  const overlap=risk.details.filter(c=>['short_handed',...(goal.goal==='burn'?['effect_reverser','fireproof_vest','rain_of_mercy']:goal.goal==='deckout'?['miller','time_limit']:[])].includes(c.key)).reduce((n,c)=>n+c.points,0);
  risk.points+=Math.max(0,goal.risk-overlap);
  fit+=goal.fit;
 }
 return {goal,position:path.position,revealed:path.revealed,boss:path.boss,visibleReward:path.reward,fit,risk:risk.points,score:fit-risk.points,knownReward:Boolean(goal?.fit||category?.known||pack?.known||relic?.known),riskDetails:risk.details,category,pack,relic,evidenceKind:'static-hypothesis'};
}
function rankPaths(paths,context,publicRun={}){
 const list=pathArray(paths).map(p=>{try{return scorePath(p,context,publicRun)}catch(error){console.warn('Codex route fit unavailable',p.position,error?.message);return {position:p.position,visibleReward:p.reward,fit:0,risk:0,score:0,knownReward:false,riskDetails:[],category:null,pack:null,relic:null,goal:p.goalFit,evidenceKind:'unavailable'};}}).sort((a,b)=>Number(!!a.goal?.blocked)-Number(!!b.goal?.blocked)||b.score-a.score||b.fit-a.fit||a.position-b.position);
 // A recommendation requires public evidence with positive expected fit or an own-plan risk difference; never use concealed identity.
 const meaningful=list.some(x=>x.knownReward&&x.fit>0)||new Set(list.map(x=>x.risk)).size>1;
 const best=meaningful&&list.length>1&&!list[0].goal?.blocked&&(list[1].goal?.blocked||list[0].score>list[1].score)?list[0].position:null;
 return {list,best,meaningful,tie:!best&&!list[0]?.goal?.blocked&&meaningful&&list.length>1&&list[0].score===list[1].score};
}
function makeRouteExport(context,ranked,publicRun={},mods=[]){
 const records=ranked.list.map(p=>({id:`path:${context.runRef||'unidentified-run'}:${context.loop}:${context.round}:${p.position}`,...p,evidenceKind:'static-hypothesis'}));
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.4.0',buildFlag:CODEX_BUILD_FLAG,gameVersion:context.gameVersion,createdAt:new Date().toISOString(),kind:'path-advice',context:{runtimeVersionVerified:context.runtimeVersionVerified,compatibilityTarget:context.compatibilityTarget,runRef:context.runRef,characterIndex:context.characterIndex,variant:context.variant,round:context.round,loop:context.loop,deckIds:context.deckIds,relics:context.relics.map(x=>x.key),publicLp:Number(publicRun.lp)||null,publicCoins:Number(publicRun.coins)||0,mods:pathArray(mods).map(x=>({id:x.id,version:x.version})),coverage:'visible encounter reward and curse definitions only; no concealed opponent identity, no win-rate prediction'},records};
}

/* Native route screen hooks, read-only. Only rewards actually rendered in native tiles are scored. */
const ROUTE_REQUEST='duelist-codex:request-context:v1';
function routeBridge(){let answer=null;document.dispatchEvent(new CustomEvent(ROUTE_REQUEST,{detail:{accept(value){answer=value;}}}));return answer;}
function visible(node,stop){if(!node)return false;for(let n=node;n;n=n.parentElement){if(n.hidden||n.getAttribute('aria-hidden')==='true'||n.style?.display==='none'||n.style?.visibility==='hidden')return false;if(typeof getComputedStyle==='function'){const s=getComputedStyle(n);if(s?.display==='none'||s?.visibility==='hidden')return false;}if(n===stop)break;}return true;}
function visiblePath(node,opponent={}){
 const r=opponent?.reward||{},reward={},category=node.querySelector('.shop-category b'),categoryHost=category?.closest('[data-category]'),pack=node.querySelector('.encounter-pack[data-pack]'),relic=node.querySelector('.route-relic-chip[data-relic]');
 // Native desktop & mobile render the public reward keys as data attributes.
 // Use these even if a mod's decorate hook was skipped or delivered stale metadata.
 if(visible(category,node)&&category.textContent.trim()){
   const key=categoryHost?.dataset.category||r.category;
   if(key)reward.category={key:String(key),label:category.textContent.trim()};
 }
 if(visible(pack,node)&&pack.dataset.pack){
   const label=r.pack===pack.dataset.pack&&r.packName||pack.getAttribute('aria-label')?.replace(/^Inspect\s+|\s+pack contents$/gi,'')||pack.textContent.trim().slice(0,160);
   reward.pack={key:String(pack.dataset.pack),label:String(label||pack.dataset.pack)};
 }
 if(visible(relic,node)&&relic.dataset.relic&&relic.getAttribute('aria-label')){
   const label=r.relic===relic.dataset.relic&&r.relicName||relic.getAttribute('aria-label').replace(/^Shop relic:\s*/i,'');
   reward.relic={key:String(relic.dataset.relic),label:String(label)};
 }
 const curses=[...node.querySelectorAll('.opponent-curses [data-curse]')].filter(n=>visible(n,node)).map(n=>({key:n.dataset.curse,count:Number(n.dataset.count)||1,name:n.getAttribute('aria-label')||n.dataset.curse}));
 return {reward,curses,boss:Boolean(opponent?.boss),revealed:Boolean(opponent?.revealed)};
}
function pathStrings(it){return it?{header:'Consiglio percorso',title:'Percorso',best:'Consigliato',tie:'Percorsi equivalenti',neutral:'Nessuna preferenza dai dati visibili',single:'Un solo percorso disponibile',note:'Consiglio indicativo, non probabilità di vittoria. Nessuna scelta automatica.',boost:'Bonus negozio',pack:'Busta garantita dopo vittoria',relic:'Reliquia disponibile in negozio, non gratuita',unknown:'Compatibilità non valutabile',matches:'carte del mazzo compatibili',signature:'carte del personaggio',favorites:'preferite',suggested:'consigliate',conditional:'condizionali',possible:'possibili nel catalogo; nessuna pescata garantita',owned:'Già posseduta',fit:'Compatibilità',risk:'Rischio',curse:'Maledizioni visibili',noRisk:'Nessun rischio specifico identificato'}:{header:'Route advisor',title:'Route',best:'Recommended',tie:'Routes tied',neutral:'No preference from visible data',single:'Only one route available',note:'Indicative advice, not a win probability. No automatic choices.',boost:'Shop boost',pack:'Guaranteed pack after victory',relic:'Relic offered in shop, not free',unknown:'Fit unavailable',matches:'matching deck cards',signature:'character cards',favorites:'favorites',suggested:'suggested',conditional:'conditional',possible:'possible catalog cards; no guaranteed pull',owned:'Already owned',fit:'Fit',risk:'Risk',curse:'Visible curses',noRisk:'No specific risk identified'};}
function pathReasonRows(result,l){const out=[];const {visibleReward:r,category:c,pack:p,relic:a}=result;
 if(result.goal?.note)out.push('Expedition · '+result.goal.note);
 if(r.category)out.push(`${l.boost}: ${r.category.label} — ${c?.known?`${c.deckMatches} ${l.matches}; ${c.signatureMatches} ${l.signature}`:l.unknown}`);
 if(r.pack)out.push(`${l.pack}: ${r.pack.label} — ${p?.known?`${p.favorites} ★, ${p.suggested} ✦, ${p.conditional} ◇ / ${p.possibleCards} ${l.possible}`:l.unknown}`);
 if(r.relic)out.push(`${l.relic}: ${r.relic.label} — ${a?.alreadyOwned?l.owned:a?.known&&!['not-assessed','partial-unscored','changed-definition'].includes(a.assessment)?`${a.matches} ${l.matches} · ${a.conditionalMatches||0} ${l.conditional}`:l.unknown}`);
 if(result.riskDetails.length)for(const risk of result.riskDetails)out.push(`${l.curse}: ${risk.name||risk.key} × ${risk.count} · ${l.risk} ${risk.points}${risk.description?` — ${risk.description}`:''}`);
 else out.push(l.noRisk);return out;}
function mergeGoals(paths){
 let reply=null;
 const visible=paths.map(p=>({position:p.position,categoryKey:p.reward.category?.key,category:p.reward.category?.label,
  pack:p.reward.pack?.key,relic:p.reward.relic?.key,curses:p.curses.map(c=>({key:c.key,count:c.count}))}));
 document.dispatchEvent(new CustomEvent('codex-expedition:visible-routes:v2',{detail:{paths:visible,accept(value){if(value?.schema===2)reply=value;}}}));
 if(!reply)return false;
 if(Object.hasOwn(EXPEDITION_GOALS,reply.goal)&&Array.isArray(reply.rows))for(const p of paths){
  const r=reply.rows.find(x=>x?.position===p.position);
  if(!r||!Number.isFinite(r.fit)||!Number.isFinite(r.risk))continue;
  p.goalFit={goal:reply.goal,fit:Math.max(0,Math.min(12,r.fit)),risk:Math.max(0,Math.min(40,r.risk)),blocked:r.blocked===true,note:String(r.note||'').slice(0,300)};
 }
 return true;
}
function compactExpeditionGoal(paths,tiles){let capable=false,choice=null;document.dispatchEvent(new CustomEvent('codex-expedition:compact-route:v1',{detail:{accept(value){capable=value===true;}}}));if(!capable)return false;
 const visiblePaths=paths.filter(p=>{const start=tiles[p.position-1]?.querySelector('[data-do="start"]');return visible(start,tiles[p.position-1])&&!start.disabled&&!start.hasAttribute('disabled')&&start.getAttribute('aria-disabled')!=='true';}).map(p=>({position:p.position,category:p.reward.category?.label??null,categoryKey:p.reward.category?.key??null,pack:p.reward.pack?.key??null,relic:p.reward.relic?.key??null}));
 document.dispatchEvent(new CustomEvent('codex-expedition:route-choice:v1',{detail:{paths:visiblePaths,accept(value){if(value?.schema===1)choice=value.best;}}}));return visiblePaths.some(p=>p.position===choice);
}
function clearRouteMark(tile){tile.querySelectorAll('.dc-route-hint,.dc-route-mark,.dc-route-help').forEach(x=>x.remove());for(const host of tile.querySelectorAll('.dc-route-marker-host,.dc-route-marker-anchor'))host.classList.remove('dc-route-marker-host','dc-route-marker-anchor');}
function addRouteMark(tile,result,l,{best=false,tied=false,meaningful=false}={}){
 const start=tile?.querySelector('[data-do="start"]');if(!visible(start,tile)||start.disabled||start.hasAttribute('disabled')||start.getAttribute('aria-disabled')==='true')return;
 const known=result.knownReward||result.riskDetails.length>0;
 const label=known?(result.score>0?'+':'')+String(result.score):'?';
 const reward=tile.querySelector('.reward.shop-category'),relic=reward?.querySelector('.route-relic-chip[data-relic]');
 const anchor=visible(relic,tile)?relic:visible(reward,tile)?reward:start;
 // Never nest an interactive badge inside a native action. Where a safe
 // reward container exists, the same icon doubles as the details trigger.
 const canExplain=anchor!==start&&!reward.closest('button,a,[role="button"]')&&typeof tile.ownerDocument.createElement('div').showPopover==='function';
 const marker=el(canExplain?'button':'span',`dc-route-mark ${best?'dc-suggested dc-route-best':tied?'dc-conditional':'dc-route-neutral'}`,(best?'★':tied?'◇':'◆')+' '+label);
 const reason=`${best?l.best:tied?l.tie:meaningful?l.title:l.neutral}: ${l.title} ${result.position} · ${l.fit} ${result.fit} / ${l.risk} ${result.risk} · ${pathReasonRows(result,l).join(' · ')} · ${l.note}`;
 marker.title=reason;
 if(canExplain){
  const help=el('div','dc-route-help',reason);
  const local=(tile.ownerDocument.documentElement.lang||'en').toLowerCase().startsWith('it');
  help.setAttribute('popover','auto');
  help.setAttribute('role','region');
  help.setAttribute('aria-label',local?'Motivo del consiglio':'Recommendation details');
  marker.type='button';
  marker.classList.add('dc-route-help-toggle');
  marker.popoverTargetElement=help;
  marker.setAttribute('aria-label',`${l.title} ${result.position} · ${label} · ${local?'Mostra il motivo':'Show the reason'}`);
  marker.addEventListener('click',event=>event.stopPropagation());
  tile.append(help);
 }else{
  marker.setAttribute('role','img');
  marker.setAttribute('aria-label',reason);
 }
 if(anchor===relic){reward.classList.add('dc-route-marker-host');relic.classList.add('dc-route-marker-anchor');marker.classList.add('dc-route-relic-marker');relic.after(marker);}else{anchor.classList.add('dc-route-marker-host','dc-route-marker-anchor');anchor.append(marker);}
}
// Renderer resilience: the native hook is preferred. A passive main-code
// observer fills missing markers when the native route section is skipped,
// throws, or gets replaced by the desktop renderer. No game commands.
function routeTiles(page){
 const all=[...page.querySelectorAll('.routes [data-encounter]')];
 return all.filter(tile=>{const start=tile.querySelector('[data-do="start"]');return visible(start,tile)&&!start.disabled&&!start.hasAttribute('disabled')&&start.getAttribute('aria-disabled')!=='true';});
}
function routeFallback(api,contextFor){
 if(typeof MutationObserver!=='function'||!document.body)return;
 let timer=null,active=false,lastPage=null;
 function repaint(){
  timer=null;if(active)return;
  const page=document.querySelector('.route-page');if(!page?.isConnected||!visible(page,page)||api.options?.route_advice===false)return;
  if(typeof api.screen!=='function'||api.screen()!=='routes')return;
  const tiles=routeTiles(page);if(!tiles.length)return;
  // Do not suppress legitimate goal-owned icons from an older Expedition.
  const marked=tile=>{const el=tile.querySelector('.dc-route-mark,.exp-route-icon');if(!el||!visible(el,tile))return false;const start=tile.querySelector('[data-do="start"]');const startWidth=start?.getBoundingClientRect?.().width;return !startWidth||!el.getBoundingClientRect||el.getBoundingClientRect().width>0;};
  lastPage=page;if(tiles.every(marked))return;
  active=true;lastPage=page;
  const l=pathStrings(locale()==='it'),paths=tiles.map((node,i)=>({position:i+1,...visiblePath(node,{})}));
  try{
   let context=null;try{context=contextFor()}catch(error){console.warn('Codex route context',error?.message);}
   let ranked=null;try{if(context){mergeGoals(paths);ranked=rankPaths(paths,context,api.state?.()?.run||{});}}catch(error){console.warn('Codex route fallback scoring',error?.message);}
   for(const [i,tile] of tiles.entries()){
    if(marked(tile))continue;
    clearRouteMark(tile);
    const result=ranked?.list.find(r=>r.position===i+1)||{position:i+1,visibleReward:paths[i].reward,fit:0,risk:0,score:0,knownReward:false,riskDetails:[]};
    try{addRouteMark(tile,result,l,{best:ranked?.best===i+1,tied:ranked?.tie&&result.score===ranked.list[0]?.score,meaningful:ranked?.meaningful});}
    catch(error){console.warn('Codex route fallback paint',error?.message);}
    // If desktop styling or an earlier marker suppresses the span, apply
    // scoped explicit visibility to the Codex-owned marker alone.
    const marker=tile.querySelector('.dc-route-mark');
    if(marker){marker.style.setProperty('display','inline-flex','important');marker.style.setProperty('visibility','visible','important');marker.style.setProperty('opacity','1','important');}
   }
   if(ranked&&context)document.dispatchEvent(new CustomEvent('duelist-codex:route-fallback-result:v1',{detail:{export:makeRouteExport(context,ranked,api.state?.()?.run||{},api.mods)}}));
  }finally{active=false;}
 }
 function enqueue(){if(timer!==null)return;timer=setTimeout(repaint,80);}
 const observer=new MutationObserver(records=>{if(active||typeof api.screen!=='function'||api.screen()!=='routes')return;const page=document.querySelector('.route-page');if(!page){lastPage=null;return;}if(page!==lastPage||records.some(r=>page.contains(r.target)||[...r.addedNodes].some(n=>n===page||n.contains?.(page))))enqueue();});
 observer.observe(document.body,{childList:true,subtree:true});document.addEventListener('codex-expedition:goal-changed:v1',enqueue);enqueue();
}
