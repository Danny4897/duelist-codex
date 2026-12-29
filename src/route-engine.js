/* Path advisor v1.1.0. All inputs are sanitized from the visible route cards.
   No opponent identity, opponent deck, reward prediction or action commands. */
import { analyzePack, relicMatches } from './engine.js';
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
 const raw=context.routeCatalog?.artifacts?.[relicId],info=context.routeCatalog?.artifactInfo?.[relicId];if(!raw||!info)return {points:0,known:false};
 const r={key:String(relicId),name:String(Array.isArray(raw)?raw[0]:raw.name||''),description:String(Array.isArray(raw)?raw[2]:raw.description||''),info,fusionRecipe:pathArray(context.routeCatalog?.fusionMaterials?.[relicId]?.pieces)};
 if(pathArray(context.relics).some(x=>x.key===r.key))return {known:true,points:0,alreadyOwned:true,name:r.name};
 const deck=pathDistinct(context.deck),matches=deck.map(c=>({id:c.id,...relicMatches(c,r,context)}));
 const positive=matches.filter(m=>m.statPoints>0),conditional=matches.filter(m=>m.conditionalPoints>0),negative=matches.filter(m=>m.penalty>0),signature=pathDistinct(context.signature).filter(c=>relicMatches(c,r,context).statPoints>0);
 const points=Math.max(0,Math.min(6,Math.round(positive.length/Math.max(1,deck.length)*6)+Math.min(2,signature.length)+(conditional.length?1:0))-Math.min(5,negative.length*2));
 return {known:true,points,name:r.name,matches:positive.length,conditionalMatches:conditional.length,signatureMatches:signature.length,penalties:negative.length,cardIds:positive.slice(0,5).map(x=>x.id),conditionalEvidence:conditional.slice(0,5).map(x=>({cardId:x.id,graph:x.graph})),fusionRecipe:r.fusionRecipe};
}
function riskAdvice(curses,context,publicRun){
 const deck=pathDistinct(context.deck),lp=Number(publicRun?.lp),low=Number.isFinite(lp)&&lp>0&&lp<3000;
 const special=deck.filter(c=>pathType(c)&PATH_EXTRA||MECHANICS.summon(c)).length,search=deck.filter(MECHANICS.search).length,spell=deck.filter(MECHANICS.spell).length,trap=deck.filter(MECHANICS.trap).length,monsters=deck.filter(c=>pathType(c)&1).length,relicCount=pathArray(context.relics).length;
 const out=[];let total=0;
 for(const c of pathArray(curses)){
  const key=String(c.key),count=Math.max(1,Math.min(8,Number(c.count)||1));const raw=context.routeCatalog?.curses?.[key];const desc=Array.isArray(raw)?String(raw[1]||''):'';
  let risk=raw?2:1,reason='generic';
  if(key==='no_specials'&&special>0){risk=10;reason='special';}
  else if(key==='ashen_droll'&&search>0){risk=Math.min(9,4+search);reason='search';}
  else if(key==='relic_seal'){risk=relicCount?Math.min(8,3+relicCount):0;reason='relics';}
  else if(key==='relic_mirror'){risk=relicCount?Math.min(7,2+relicCount):0;reason='relics';}
  else if(key==='spell_jammer'&&spell>0){risk=Math.min(8,2+Math.ceil(spell/3))+(low?2:0);reason='spell';}
  else if(key==='trap_jammer'&&trap>0){risk=Math.min(8,2+Math.ceil(trap/3))+(low?2:0);reason='trap';}
  else if(key==='monster_jammer'&&monsters>0){risk=5+(low?2:0);reason='monster';}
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
 const fit=(category?.points||0)+(pack?.points||0)+(relic?.points||0);
 return {position:path.position,revealed:path.revealed,boss:path.boss,visibleReward:path.reward,fit,risk:risk.points,score:fit-risk.points,knownReward:Boolean(category?.known||pack?.known||relic?.known),riskDetails:risk.details,category,pack,relic,evidenceKind:'static-hypothesis'};
}
function rankPaths(paths,context,publicRun={}){
 const list=pathArray(paths).map(p=>scorePath(p,context,publicRun)).sort((a,b)=>b.score-a.score||b.fit-a.fit||a.position-b.position);
 // A recommendation requires public evidence with positive expected fit or an own-plan risk difference; never use concealed identity.
 const meaningful=list.some(x=>x.knownReward&&x.fit>0)||new Set(list.map(x=>x.risk)).size>1;
 const best=meaningful&&list.length>1&&list[0].score>list[1].score?list[0].position:null;
 return {list,best,meaningful,tie:meaningful&&list.length>1&&list[0].score===list[1].score};
}
function makeRouteExport(context,ranked,publicRun={},mods=[]){
 const records=ranked.list.map(p=>({id:`path:${context.runRef||'unidentified-run'}:${context.loop}:${context.round}:${p.position}`,...p,evidenceKind:'static-hypothesis'}));
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.3.0',buildFlag:'release.1.3.0',gameVersion:context.gameVersion,createdAt:new Date().toISOString(),kind:'path-advice',context:{runtimeVersionVerified:context.runtimeVersionVerified,compatibilityTarget:context.compatibilityTarget,runRef:context.runRef,characterIndex:context.characterIndex,variant:context.variant,round:context.round,loop:context.loop,deckIds:context.deckIds,relics:context.relics.map(x=>x.key),publicLp:Number(publicRun.lp)||null,publicCoins:Number(publicRun.coins)||0,mods:pathArray(mods).map(x=>({id:x.id,version:x.version})),coverage:'visible encounter reward and curse definitions only; no concealed opponent identity, no win-rate prediction'},records};
}
export {categoryAdvice,packAdvice,relicAdvice,riskAdvice,scorePath,rankPaths,makeRouteExport};
