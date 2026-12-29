/*
 * Optional Rogue Ascension Community Edition 1.1.0 Card Forge advice.
 * Contract audited against its distributed card_forge.py, character_cards.py and
 * code/main.js plus the 0.2.70/0.2.71 main-mod command bridge.
 * Only call the read-only view command, after the player opens Codex in the shop.
 * Never call card-forge-trade, transfer a card, change a selection, or store a receipt.
 */
const FORGE_MOD='rogue-ascension-community';
const FORGE_VERSION='1.1.0';
const FORGE_VIEW_COMMAND='mod:rogue-ascension-community:card-forge-view';
const FORGE_COST=6;
const FORGE_BLOCKING_WARNINGS=new Set(['player-avoid','owned-at-limit','deck-at-limit','relic-penalty','effect-conflict','engine-conflict','graveyard-conflict','engine-conflict-gy','engine-missing-response-cost','engine-missing-recruit-target','engine-missing-recovery-target']);
const strongForgeEngine=e=>String(e?.code||'').startsWith('engine-')&&Number(e.points)>=3;
const farr=x=>Array.isArray(x)?x:[];
const fpos=x=>Number.isSafeInteger(x)&&x>0;
const fnonneg=x=>Number.isSafeInteger(x)&&x>=0;
const fkey=x=>String(x??'').trim().toLowerCase();
function forgeRunKey(run){
 if(!run||!Array.isArray(run.pool)||!Array.isArray(run.selected))return null;
 return JSON.stringify([run.character,run.variant||0,run.round||0,run.loop||0,run.pool,run.selected.map(i=>run.pool[i])]);
}
function forgeContextKey(ctx){
 return JSON.stringify([ctx.characterIndex,ctx.variant||0,ctx.round||0,ctx.loop||0,ctx.pool,ctx.deckIds]);
}
function summarizeForgeRow(row,kind){
 if(!row||!fpos(row.id)||typeof row.group!=='string'||!/^card:[0-9]+$/.test(row.group)||!fnonneg(row.count))return null;
 const result={id:row.id,group:row.group,count:row.count};
 if(kind==='fodder'){
  if(!fnonneg(row.poolCount)||row.poolCount<row.count||typeof row.autoProtected!=='boolean')return null;
  return {...result,poolCount:row.poolCount,autoProtected:row.autoProtected};
 }
 if(!fnonneg(row.copyLimit)||row.copyLimit>3||row.count>=row.copyLimit||!fnonneg(row.inDeck)||row.inDeck>row.count)return null;
 return {...result,inDeck:row.inDeck,copyLimit:row.copyLimit,sources:farr(row.sources).filter(x=>typeof x==='string').slice(0,20)};
}
function forgeRows(raw,key,kind){
 if(!Array.isArray(raw?.[key]))return null;
 const rows=raw[key].map(r=>summarizeForgeRow(r,kind));
 if(rows.some(r=>!r)||new Set(rows.map(r=>r.id)).size!==rows.length)return null;
 return rows;
}
/** Official mod command, read-only view; invoke only on explicit advice-button click. */
async function readForgeView(api){
 const mod=farr(api?.mods).find(x=>x?.id===FORGE_MOD);
 if(!mod)return {status:'not-installed',verified:false};
 if(String(mod.version)!==FORGE_VERSION)return {status:'unsupported-version',verified:false,modVersion:String(mod.version||'unknown')};
 if(typeof api.screen!=='function'||api.screen()!=='shop')return {status:'not-in-shop',verified:false,modVersion:FORGE_VERSION};
 if(typeof api.command!=='function'||typeof api.state!=='function')return {status:'unverified',verified:false,modVersion:FORGE_VERSION};
 const before=forgeRunKey(api.state()?.run);
 if(!before)return {status:'unverified',verified:false,modVersion:FORGE_VERSION};
 let raw;try{raw=await api.command(FORGE_VIEW_COMMAND,{});}catch{return {status:'unverified',verified:false,modVersion:FORGE_VERSION};}
 if(api.screen()!=='shop'||forgeRunKey(api.state()?.run)!==before)return {status:'stale',verified:false,modVersion:FORGE_VERSION};
 if(raw?.open===false&&raw.cost===FORGE_COST)return {status:'closed',verified:true,modVersion:FORGE_VERSION,expectedCost:FORGE_COST};
 if(raw?.error||raw?.open!==true||raw.cost!==FORGE_COST||typeof raw.revision!=='string'||!/^([0-9a-f]{64})$/.test(raw.revision))return {status:'unverified',verified:false,modVersion:FORGE_VERSION};
 const targets=forgeRows(raw,'targets','target'),character=forgeRows(raw,'character_targets','target'),fodder=forgeRows(raw,'fodder','fodder');
 if(!targets||!character||!fodder||!fnonneg(raw.spares)||!fnonneg(raw.protected)||fodder.reduce((n,r)=>n+r.count,0)!==raw.spares)return {status:'unverified',verified:false,modVersion:FORGE_VERSION};
 // No save identifiers or Forge revision token escape this adapter.
 return {status:'available',verified:true,modVersion:FORGE_VERSION,contextKey:before,cost:raw.cost,targets,character,fodder,spares:raw.spares,protected:raw.protected};
}
function forgeGroups(context,view){
 const rowGroups=new Map([...view.targets,...view.character,...view.fodder].map(row=>[row.id,row.group]));
 const cardGroup=id=>rowGroups.get(id)||'card:'+String(Number(context.index.get(id)?.data?.alias)||Number(id));
 return cardGroup;
}
function forgeProtected(context,view,cardGroup){
 const protectIds=new Set([...context.deckIds,...farr(context.signature).map(c=>c.id)]);
 for(const [id,mark] of Object.entries(context.marks||{}))if(Number(mark)===1)protectIds.add(Number(id));
 const groups=new Set(),names=new Set();
 for(const id of protectIds){groups.add(cardGroup(id));const card=context.index.get(id);if(card){const alias=Number(card.data?.alias);names.add(fkey(card.name));if(alias>0){groups.add('card:'+alias);const a=context.index.get(alias);if(a)names.add(fkey(a.name));}}}
 // IDs may differ for alternate art, so both canonical identity and same public name
 // are protected. Server's exact instance eligibility remains the upper bound.
 return {groups,names};
}
function forgeCandidate(context,row,getScore){
 const card=context.index.get(row.id);
 if(!card||Number(context.marks?.[String(row.id)])===-1)return null;
 const score=getScore(row.id,'shop');
 if(!score)return null;
 const marked=Number(context.marks?.[String(row.id)])===1;
 const recommendation=score.recommendation;
 if(!marked&&recommendation!=='suggested'&&recommendation!=='conditional')return null;
 // Own-but-unused copies already cover this acquisition; don't ask for another one.
 // For an already selected target, only include a copy when there's positive
 // explicit support rather than a generic body or a stale collection bonus.
 if(row.count>row.inDeck)return null;
 const evidence=farr(score.evidence),reasons=evidence.map(e=>e.code).filter(Boolean);
 if(row.count>0&&!marked&&!evidence.some(e=>/^(?:resource-|synchro-|graph-|effect-|signature$|relic-)/.test(e.code||'')||e.code==='deck-reference'||strongForgeEngine(e)))return null;
 if(row.count>=2&&!marked&&!evidence.some(e=>e.code==='signature'||e.code==='resource-deck-summon'&&(e.selfCost||e.role==='access')||strongForgeEngine(e)))return null;
 const warnings=farr(score.warnings).map(w=>w.code||String(w));
 if(warnings.some(w=>FORGE_BLOCKING_WARNINGS.has(w)))return null;
 return {cardId:row.id,name:card.name,group:row.group,owned:row.count,inDeck:row.inDeck,copyLimit:row.copyLimit,sourceLabels:row.sources||[],recommendation:recommendation==='none'?'conditional':recommendation,score:Number(score.score)||0,favorite:marked,reasonCodes:reasons,warnings,quantity:1};
}
function forgeFodder(context,view,getScore){
 const cardGroup=forgeGroups(context,view),{groups,names}=forgeProtected(context,view,cardGroup);
 const candidates=[];
 for(const raw of view.fodder){
  const card=context.index.get(raw.id);if(!card||raw.autoProtected||groups.has(raw.group)||names.has(fkey(card.name)))continue;
  const score=getScore(raw.id,'deck');if(!score||farr(score.evidence).some(strongForgeEngine))continue;
  const markedAvoid=Number(context.marks?.[String(raw.id)])===-1;
  const weak=score.recommendation==='none'&&Number(score.score)<=1;
  // A true duplicate over three stays a spare even if useful; otherwise, only
  // review duplicate low-value or manually avoided identities. Never consume a
  // last copy, selected/favorite identity, or a useful potential future engine.
  const keep=markedAvoid||weak?1:3;
  const localOwned=context.ownedCounts.get(raw.id)||0;
  if(localOwned<raw.count)continue;
  if(raw.poolCount<=keep)continue;
  candidates.push({cardId:raw.id,name:card.name,group:raw.group,free:raw.count,poolCount:raw.poolCount,keep,quality:Number(score.score)||0,avoid:markedAvoid,reason:raw.poolCount>3?'surplus-over-three':markedAvoid?'avoided-duplicate':'low-fit-duplicate'});
 }
 return candidates.sort((a,b)=>Number(b.avoid)-Number(a.avoid)||a.quality-b.quality||b.poolCount-a.poolCount||a.cardId-b.cardId);
}
function forgePayment(targetGroup,candidates,cost){
 const picks=[],remaining=new Map();let total=0;
 for(const row of candidates){
  if(row.group===targetGroup)continue;
  const room=remaining.has(row.group)?remaining.get(row.group):Math.max(0,row.poolCount-row.keep);
  // An alias group may have different scores across prints. Retain the highest
  // reserve requirement for that group, and never count the same surplus twice.
  const retain=Math.max(...candidates.filter(c=>c.group===row.group).map(c=>c.keep));
  const usable=Math.min(room,Math.max(0,row.poolCount-retain-(picks.filter(x=>x.group===row.group).reduce((n,x)=>n+x.copies,0))),row.free,cost-total);
  if(usable<1)continue;
  picks.push({cardId:row.cardId,name:row.name,group:row.group,copies:usable,reason:row.reason});
  remaining.set(row.group,room-usable);total+=usable;if(total>=cost)break;
 }
 return {covered:total>=cost,picks,total};
}
function forgeFallback(context,getScore,view){
 // Public current loadout pack metadata can generate acquisition hypotheses if
 // Forge returns an unknown shape/version. No availability/cost/eligible payment
 // claim. Do not query arbitrary catalog or include another character's packs.
 if(!['unverified','unsupported-version'].includes(view.status))return [];
 const packIds=new Set([context.loadout?.pack,context.character?.pack,...farr(context.loadout?.starting_packs)].filter(x=>typeof x==='string'));
 const ids=new Map();
 for(const card of farr(context.signature))if(card&&fpos(card.id))ids.set(card.id,['signature']);
 for(const pid of packIds){
  const p=context.routeCatalog?.packs?.get(pid);if(!p)continue;
  for(const id of [...farr(p.common),...farr(p.rare),...farr(p.starter_support)].slice(0,250)){
   if(fpos(id)&&!ids.has(id))ids.set(id,[p.name||pid]);
  }
 }
 const targets=[];
 for(const [id,sources] of [...ids].slice(0,200)){
  if((context.ownedCounts.get(id)||0)>0)continue;
  const candidate=forgeCandidate(context,{id,count:0,inDeck:0,copyLimit:3,group:'card:'+id,sources},getScore);
  if(candidate)targets.push({...candidate,availability:'unverified',cost:null,currency:null,payment:'unverified',lowCostSacrifices:[]});
 }
 return targets.sort(forgeSort).slice(0,5);
}
function forgeSort(a,b){
 return Number(b.recommendation==='suggested')-Number(a.recommendation==='suggested')||
 Number(b.favorite)-Number(a.favorite)||b.score-a.score||a.owned-b.owned||a.cardId-b.cardId;
}
/** Advisory snapshot, separate from currently owned deck recommendations. */
function forgeAdvice(context,getScore,view={status:'not-installed',verified:false}){
 if(view.status==='available'&&view.contextKey!==forgeContextKey(context))return {status:'stale',verified:false,targets:[],modVersion:view.modVersion};
 if(!view.verified||view.status!=='available'){
  return {status:view.status,verified:false,modVersion:view.modVersion||null,cost:null,targets:forgeFallback(context,getScore,view)};
 }
 const combined=new Map();
 for(const row of [...view.targets,...view.character]){
  const old=combined.get(row.id);
  if(old&&(old.group!==row.group||old.count!==row.count||old.inDeck!==row.inDeck||old.copyLimit!==row.copyLimit))return {status:'unverified',verified:false,targets:[],modVersion:view.modVersion};
  combined.set(row.id,{...row,sources:[...new Set([...(old?.sources||[]),...row.sources])]});
 }
 const fodder=forgeFodder(context,view,getScore),targets=[];
 for(const row of combined.values()){
  const c=forgeCandidate(context,row,getScore);if(!c)continue;
  const pay=forgePayment(row.group,fodder,view.cost);
  const physicallyFree=view.fodder.filter(r=>r.group!==row.group).reduce((n,r)=>n+r.count,0);
  targets.push({...c,availability:'verified',cost:view.cost,currency:'cards',payment:pay.covered?'covered':physicallyFree>=view.cost?'review':'insufficient',
   eligibleCopies:physicallyFree,lowCostSacrifices:pay.covered?pay.picks.map(({group,...pick})=>pick):[]});
 }
 return {status:'available',verified:true,modVersion:view.modVersion,cost:view.cost,currency:'cards',targets:targets.sort((a,b)=>Number(b.payment==='covered')-Number(a.payment==='covered')||forgeSort(a,b)).slice(0,8),eligibleSpareCopies:view.spares,protectedInstances:view.protected};
}
export {FORGE_MOD,FORGE_VERSION,readForgeView,forgeAdvice};
