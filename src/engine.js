import {fusionHint,synchroHint,linkHint} from './summon-model.js';
import {luaEvidence} from './lua-evidence.js';
import {xyzIntent,xyzAdjustment,xpMaterials,xpPathsFor,structuralTargetGate} from './xyz-plan.js';
import {engineRelations} from './effect-graph.js';
import {resourceFit} from './resource-fit.js';
import {deckEvolution} from './evolution.js';
import {cardCopyLimit,quantities} from './copy-guide.js';
import {synchroIntent,synchroAdjustment,liveBuildPlan} from './build-plan.js';
import { relicGraph, relicFingerprint } from './relic-graph.js';
import {balanceMinimum,balanceSnapshot,balanceAdjustment} from './balance.js';
/* Duelist Codex: deterministic, read-only evidence model. No effects are executed. */
const BITS = Object.freeze({ MONSTER: 1, SPELL: 2, TRAP: 4, NORMAL: 16, FUSION: 64, RITUAL: 128, TUNER: 4096, SYNCHRO: 8192, XYZ: 8388608, LINK: 67108864 });
const EXTRA_MASK = BITS.FUSION | BITS.SYNCHRO | BITS.XYZ | BITS.LINK;
const MIN_SCORE = 5;
const MAX_SCORE = 100;
const array = value => Array.isArray(value) ? value : [];
const asId = value => Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
const unique = xs => [...new Set(xs)];
const stable = (a,b) => a < b ? -1 : a > b ? 1 : 0;
function stableHash(value){let h=2166136261;for(const c of String(value)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;}return h.toString(16).padStart(8,'0');}
const countIds = ids => { const m = new Map(); for (const id of ids) m.set(id,(m.get(id)||0)+1); return m; };
const cardType = card => Number(card?.data?.type ?? card?.type) || 0;
const isMonster = card => Boolean(cardType(card) & BITS.MONSTER);
const isExtra = card => Boolean(cardType(card) & EXTRA_MASK);
const levelOf = card => Number(card?.level ?? card?.data?.level) || 0;
const setsOf = card => array(card?.data?.setcodes ?? card?.archetypes).map(Number).filter(x=>Number.isSafeInteger(x)&&x>0);
const codeFits = (set, wanted) => (set & 0xFFF) === (wanted & 0xFFF) && (set & (wanted & 0xF000)) === (wanted & 0xF000);
const familyOverlap = (a,b) => setsOf(a).some(x => setsOf(b).some(y => codeFits(x,y)||codeFits(y,x)));
const exactMentions = text => unique([...String(text ?? '').matchAll(/["“”]([^"“”\n]+)["“”]/g)].map(m=>normalize(m[1])).filter(Boolean));
function containsFamily(card, term) {
  // Match a quoted family at a word boundary. Never count lore or a substring like "hand" inside Shaddoll.
  const name=normalize(card?.name);
  return name===term || [' ','-','/',':'].some(sep=>name.startsWith(term+sep)||name.endsWith(sep+term)||name.includes(sep+term+sep));
}
function describes(card, target) {
  const terms=exactMentions(card?.desc);
  return terms.some(t=>containsFamily(target,t));
}
function roles(card) {
  const txt=normalize(card?.desc);
  const r=[];
  if(/add.{0,160}from (?:your |the )?deck to (?:your |the )?hand/.test(txt)) r.push('search');
  if(/special summon.{0,130}(?:from (?:your |the )?(?:hand|deck|graveyard|gy)|this card)/.test(txt)) r.push('extend');
  if(/(?:from (?:your |the )?(?:graveyard|gy)|(?:in|from) your banishment|banished).{0,110}(?:to (?:your |the )?hand|special summon|return)|(?:add|special summon|return).{0,110}from (?:your |the )?(?:graveyard|gy)/.test(txt)) r.push('recover');
  if(/negate (?:the |that |its |a )?(?:activation|effects?|summon)|destroy (?:1|one|all|that)|banish (?:1|one|all|that)|return.{0,100}to (?:the |your opponent's )?(?:hand|deck)/.test(txt)) r.push('interact');
  if((cardType(card)&BITS.TUNER)!==0)r.push('tuner');
  return r;
}
function getRunMarks(run, settings={}) {
  // An empty live map is an explicit choice, not a reason to resurrect a persisted mark.
  if(run?.card_marks && typeof run.card_marks==='object' && !Array.isArray(run.card_marks)) return {...run.card_marks};
  const rows=settings?.characterSettings||{};
  const base=rows[String(run?.character)]||{};
  const variant=Number(run?.variant)||0;
  const row=settings?.sharedMarks?rows.all:base.perLoadout&&variant?rows[`${run?.character}@${variant}`]:base;
  return {...row?.marks};
}
function variantOf(character, index) {
  if(!index) return character||{};
  // Official loader uses alternate as first variant and loadouts as extra variants. AIO can already supply all in loadouts.
  const alternatives=array(character?.loadouts);
  if(index>=2&&Array.isArray(character?.extra_loadouts))return character.extra_loadouts[index-2]||{};
  if(character?.alternate){
    if(index===1)return character.alternate;
    if(alternatives[0]?.name===character.alternate?.name)return alternatives[index-1]||{};
    return alternatives[index-2]||{};
  }
  return alternatives[index-1]||{};
}
const catalogMemo=new WeakMap();
function byIdIndex(content) {
  if(!content||typeof content!=='object')return new Map();
  const cards=array(content.cards),old=catalogMemo.get(content);
  if(old?.cards===cards&&old.length===cards.length)return old.index;
  const index=new Map(cards.map(card=>[asId(card?.id),card]).filter(([id])=>id));
  catalogMemo.set(content,{cards,length:cards.length,index});return index;
}
function selectedIds(run) {
  const pool=array(run?.pool);
  return array(run?.selected).filter(i=>Number.isInteger(i)&&i>=0&&i<pool.length).map(i=>asId(pool[i])).filter(Boolean);
}
function matchesStatCondition(condition, card) {
  if(!Array.isArray(condition)||!isMonster(card))return 'unknown';
  const [op,n,...rest]=condition;
  if(op==='and'||op==='or'){
    const results=[n,...rest].map(c=>matchesStatCondition(c,card));
    if(!results.length)return 'unknown';
    return op==='and'?(results.includes(false)?false:results.every(x=>x===true)?true:'unknown'):(results.includes(true)?true:results.every(x=>x===false)?false:'unknown');
  }
  if(op==='not'){const x=matchesStatCondition(n,card);return x==='unknown'?'unknown':!x;}
  if(op==='race'||op==='attr'||op==='type'){
    const actual=op==='type'?cardType(card):Number(card?.data?.[op==='race'?'race':'attribute']);
    if(!Number.isSafeInteger(actual)||!Number.isSafeInteger(Number(n)))return 'unknown';
    return Boolean(BigInt(actual)&BigInt(Number(n)));
  }
  if(op==='set')return setsOf(card).some(s=>codeFits(s,Number(n)));
  if(op==='code')return array(n).map(Number).includes(Number(card?.id))||array(n).map(Number).includes(Number(card?.data?.alias));
  if(op==='lvl<=')return levelOf(card)>0&&levelOf(card)<=Number(n);
  if(op==='lvl>=')return levelOf(card)>=Number(n);
  if(op==='lvl=')return levelOf(card)===Number(n);
  return 'unknown';
}
function artifactDetail(content,key){
  const raw=content?.artifacts?.[key], info=content?.artifactInfo?.[key]||{};
  return {key,name:String(Array.isArray(raw)?raw[0]:raw?.name||key),description:String(Array.isArray(raw)?raw[2]:raw?.description||''),info,fusionRecipe:array(content?.fusionMaterials?.[key]?.pieces).map(String)};
}
function relicMatches(card,relic,context){
  const hits=[]; let penalty=0;
  const stats=array(relic.info?.stats);
  for(const s of stats){
    if(s.side!=='own'||s.op!=='add'||matchesStatCondition(s.when,card)!==true)continue;
    const val=Number(s.value);
    if(Number.isFinite(val)&&s.value!==null&&val>0)hits.push({code:'relic-stat',relic:relic.key,stat:s.stat,value:val});
    else if(Number.isFinite(val)&&val<0){penalty+=2;hits.push({code:'relic-penalty',relic:relic.key,stat:s.stat,value:val});}
    else if(s.varies)hits.push({code:'relic-conditional',relic:relic.key});
  }
  // Structured stat conditions are authoritative for static compatibility; unsupported free text abstains.
  const graph=relicGraph(card,relic,context);
  if(graph.status==='conditional'||graph.status==='missing-static-resource')hits.push({code:'relic-graph',relic:relic.key,graph,...(relic.fusionRecipe?.length?{fusionRecipe:relic.fusionRecipe}:{}),evidenceKind:'static-hypothesis'});
  const statPoints=Math.min(3,hits.filter(h=>h.code==='relic-stat').length*2),conditionalPoints=graph.status==='conditional'?1:0;
  return {hits,penalty,points:Math.min(3,statPoints+conditionalPoints),statPoints,conditionalPoints,graph};
}
function materialHint(card, deck, context) {
  const type=cardType(card), lvl=levelOf(card), text=String(card?.desc||'');
  if(!(type&EXTRA_MASK)&&!(type&BITS.RITUAL))return null;
  const bodies=deck.filter(c=>c.id!==card.id&&isMonster(c)&&!isExtra(c));
  if(type&BITS.FUSION)return fusionHint(card,deck,context);
  if(type&BITS.SYNCHRO)return synchroHint(card,deck);
  if(type&BITS.LINK)return linkHint(card,deck);
  if(type&BITS.XYZ){const spec=xpMaterials(card);return {code:!spec?'materials-unverified':xpPathsFor(card,deck,context).length?'materials-proxy':'materials-missing',method:'Xyz'};}
  if(type&BITS.RITUAL){const partners=deck.some(c=>cardType(c)&BITS.SPELL&&/\britual summon\b/.test(normalize(c.desc))&&(describes(c,card)||/\bany ritual monster\b/.test(normalize(c.desc))));return {code:partners?'materials-proxy':'materials-missing',method:'Ritual'};}
  return {code:'materials-unverified',method:'Link'};
}
function namedSummonGate(card,context){
 const text=String(card?.desc||'').replace(/\s+/g,' '),deck=context.deck.filter(c=>c.id!==card.id&&!isExtra(c)),has=name=>deck.some(c=>normalize(c.name)===name);
 // Exact printed tribute + summon paths. Only apply when both named pieces resolve to actual cards.
 const target=/special summon 1 ["“]([^"”]+)["”] from your (?:hand(?: or (?:your )?deck)?|deck)/i.exec(text);
 const cost=/tribute 1 ["“]([^"”]+)["”];/i.exec(text);
 if(target&&cost){const names=[normalize(cost[1]),normalize(target[1])];if(names.every(n=>context.nameIndex.has(n))){const missing=names.filter(n=>!has(n));if(missing.length)return {code:'combo-piece-missing',missing};}}
 // Level Up! requires a controlled LV and the exact printed next monster in hand or Deck.
 if(/send 1 face-up ["“]LV["”] monster you control.{0,90}special summon 1 ["“]LV["”] monster that is mentioned/i.test(text)){
  const lv=deck.filter(c=>/\bLV\d+\b/i.test(c.name)),pairs=lv.some(c=>exactMentions(c.desc).some(n=>/\blv\d+\b/i.test(n)&&has(n)&&n!==normalize(c.name)));
  if(!pairs)return {code:'lv-pair-missing'};
 }
 // A printed exclusive summoner cannot be counted as a ready payoff without that named card.
 const exclusive=/must (?:first )?be special summoned (?:by|with) ["“]([^"”]+)["”]/i.exec(text);
 if(exclusive&&normalize(exclusive[1])!==normalize(card.name)&&context.nameIndex.has(normalize(exclusive[1]))&&!has(normalize(exclusive[1])))return {code:'combo-piece-missing',missing:[normalize(exclusive[1])]};
 return null;
}
function nominalExtraRole(card,context){
  if(!isMonster(card)||isExtra(card)||levelOf(card)<1)return null;
  const text=normalize(card.desc);
  // Recognise only printed self-Special from hand with a declared, potentially satisfiable board premise.
  const premise=/if you control (no monsters|no cards|(?:an? )?[a-z-]+(?: [a-z-]+)? monster)(?:[:,])?\s*(?:you can\s+)?special summon this card(?: \(from your hand\)| from your hand)/i.exec(text);
  if(!premise)return null;
  const needed=premise[1].replace(/^(?:an? )/,'').replace(/ monster$/,'');
  if(!['no monsters','no cards'].includes(needed)&&!context.deck.some(c=>normalize(c.race)===needed||normalize(c.attribute)===needed))return null;
  const main=context.deck.filter(c=>c.id!==card.id&&isMonster(c)&&!isExtra(c));
  const targets=[];
  for(const extra of context.deck.filter(isExtra)){
    const type=cardType(extra);
    if(type&BITS.SYNCHRO){const pair=main.find(c=>Boolean(cardType(c)&BITS.TUNER)!==Boolean(cardType(card)&BITS.TUNER)&&levelOf(c)+levelOf(card)===levelOf(extra));if(pair)targets.push({extraId:extra.id,partnerId:pair.id,method:'Synchro'});}
    else if(type&BITS.XYZ&&levelOf(extra)===levelOf(card)){const pair=main.find(c=>levelOf(c)===levelOf(card));if(pair)targets.push({extraId:extra.id,partnerId:pair.id,method:'Xyz'});}
  }
  if(!targets.length)return null;
  return {code:'nominal-extra-role',targets:targets.slice(0,5),premise:premise[1]};
}
function buildContext(run,content,settings={}) {
  const index=byIdIndex(content),marks=getRunMarks(run,settings),deckIds=selectedIds(run),pool=array(run?.pool).map(asId).filter(Boolean);
  const deck=deckIds.map(id=>index.get(id)).filter(Boolean);
  const poolCards=unique(pool).map(id=>index.get(id)).filter(Boolean);
  const character=content?.characters?.[run?.character]||{};
  const loadout=variantOf(character,Number(run?.variant)||0);
  const nameIndex=new Map([...index.values()].map(c=>[normalize(c.name),c]));
  const signature=unique(array(loadout.cards).map(x=>typeof x==='number'?index.get(x):nameIndex.get(normalize(x))).filter(Boolean));
  const relics=unique(array(run?.artifacts).map(String)).map(k=>artifactDetail(content,k));
  const routeCatalog={fusionMaterials:content?.fusionMaterials||{},packs:new Map(array(content?.packs).map(p=>[String(p.id),p])),artifacts:content?.artifacts||{},artifactInfo:content?.artifactInfo||{},curses:content?.curses||{}};
  const cutoff=run?.new_cards_from,newCardIds=new Set(Number.isInteger(cutoff)&&cutoff>=0&&cutoff<array(run?.pool).length?array(run.pool).slice(cutoff).map(asId).filter(Boolean):[]);
  const context={index,nameIndex,marks,deck,pool,poolCards,deckIds,newCardIds,routeCatalog,deckCounts:countIds(deckIds),ownedCounts:countIds(pool),signature,relics,character,loadout,characterIndex:Number(run?.character)||0,variant:Number(run?.variant)||0,round:Number(run?.round)||0,loop:Number(run?.loop)||0,cardLimits:run?.deck_rules?.cards||{},copyLimit:relics.some(r=>r.key==='broken_limiter')?Infinity:relics.some(r=>r.key==='cursed_singleton_pact')?1:run?.deck_rules&&'copies'in run.deck_rules?(run.deck_rules.copies==null?Infinity:Math.max(0,Number(run.deck_rules.copies)||0)):3,gameVersion:String(content?.version||content?.gameVersion||'unknown'),runtimeVersionVerified:Boolean(content?.version||content?.gameVersion),compatibilityTarget:'0.2.70',markOrigin:run?.card_marks&&typeof run.card_marks==='object'?'live-run':'saved-profile',runRef:run?.started_at!=null?String(run.started_at):run?.history_id?String(run.history_id):null,planningMinimum:balanceMinimum(run,character)};
  context.synchroPlan=synchroIntent(context);context.xyzPlan=xyzIntent(context);context.balance=balanceSnapshot(context);return context;
}
function scoreCard(id,context,{location='deck'}={}) {
  const card=context.index.get(Number(id)); if(!card)return null;
  const mark=Number(context.marks[String(id)]||0),evidence=[],warnings=[];
  let points=0;
  const role=roles(card),others=context.deck.filter(c=>Number(c.id)!==Number(card.id));
  const uniqueOthers=[...new Map(others.map(c=>[c.id,c])).values()];
  const add=(code,value,details={})=>{points+=value;evidence.push({code,...details,points:value});};
  const family=uniqueOthers.filter(c=>familyOverlap(c,card));
  const narrowOpponent=normalize(card.desc).match(/^when your opponent activates ["“]([^"”]+)["”]/);
  const named=uniqueOthers.filter(c=>(!narrowOpponent||normalize(c.name)!==narrowOpponent[1])&&(describes(card,c)||describes(c,card)));
  if(family.length)add('deck-family',Math.min(5,2+family.length),{cardIds:family.slice(0,8).map(c=>c.id)});
  if(named.length)add('deck-reference',Math.min(5,3+named.length),{cardIds:named.slice(0,8).map(c=>c.id)});
  const exact=context.signature.some(c=>c.id===card.id);
  if(exact)add('signature',3);
  else {
    const support=context.signature.filter(c=>familyOverlap(c,card)||describes(c,card)||describes(card,c));
    if(support.length)add('signature-support',2,{cardIds:support.slice(0,6).map(c=>c.id)});
  }
  if(role.length&&(family.length||named.length))add('connected-role',Math.min(3,role.length),{roles:role});
  // First build: the selected deck is sparse, so expose physical pairs that actually exist in collection.
  const poolRelated=context.deck.length<5?context.poolCards.filter(c=>c.id!==card.id&&!context.deckCounts.has(c.id)&&(familyOverlap(c,card)||describes(c,card)||describes(card,c))):[];
  if(poolRelated.length&&(poolRelated.length>=2||role.length||exact)){add('pool-support',Math.min(4,2+poolRelated.length),{cardIds:poolRelated.slice(0,6).map(c=>c.id)});if(!family.length&&!named.length&&!exact)warnings.push({code:'pool-conditional'});}
  const nominal=nominalExtraRole(card,context);
  if(nominal){add('nominal-extra-role',5,{targets:nominal.targets,premise:nominal.premise});warnings.push({code:'board-conditions'});}
  const lock=String(card.desc||'').match(/(?:you )?cannot (?:normal or special summon|special summon|summon)[^.;\n]{0,160}(?:except|unless)[^.;\n]{1,100}|(?:you )?cannot normal summon(?:\/set)? during the turn you activate this effect/i);
  if(lock)warnings.push({code:'summon-lock',restriction:lock[0]});
  const relicPoints=context.relics.map(relic=>relicMatches(card,relic,context));
  const relevant=relicPoints.flatMap(r=>r.hits);
  const nonRelicPoints=points;
  if(relevant.length){const n=Math.min(4,relicPoints.reduce((a,r)=>a+r.points,0));points+=n; evidence.push(...relevant);if(n)evidence.push({code:'relic-total',points:n});}
  const graphPoints=relicPoints.reduce((a,r)=>a+r.conditionalPoints,0),statPoints=relicPoints.reduce((a,r)=>a+r.statPoints,0);
  if(graphPoints&&nonRelicPoints+Math.min(4,statPoints)<MIN_SCORE)warnings.push({code:'relic-graph-conditional'});
  const penalty=relicPoints.reduce((a,r)=>a+r.penalty,0);points-=penalty;
  if(penalty)warnings.push({code:'relic-penalty'});
  const typed=resourceFit(card,context.deck);
  for(const fit of typed){add(fit.code,fit.points,{...fit});if(fit.role==='access'&&!role.includes('extend'))role.push('extend');if(fit.role==='recovery'&&!role.includes('recover'))role.push('recover');if(fit.role==='interact'&&!role.includes('interact'))role.push('interact');}
  const relations=engineRelations(card,context.deck,{synchro:!!context.synchroPlan});
  for(const fit of relations.evidence){add(fit.code,fit.points,fit);if(fit.role==='interact'&&!role.includes('interact'))role.push('interact');}
  warnings.push(...relations.warnings);
  const adjustment=balanceAdjustment(card,context),line=synchroAdjustment(card,context),xyz=xyzAdjustment(card,context);points+=adjustment.points+line.points+xyz.points;evidence.push(...adjustment.evidence,...line.evidence,...xyz.evidence);warnings.push(...adjustment.warnings,...line.warnings,...xyz.warnings);for(const x of xyz.evidence){if(x.role==='recover'&&!role.includes('recover'))role.push('recover');if(x.role==='access'&&!role.includes('search'))role.push('search');if(x.role==='extend'&&!role.includes('extend'))role.push('extend');} const gate=structuralTargetGate(card,context.deck);if(gate)warnings.push(gate);const script=luaEvidence(card,role,gate);if(script)evidence.push(script);
  if(xyz.evidence.some(x=>['xyz-family-extender','xyz-open-field-extender','xyz-field-spell-extender'].includes(x.code)))for(let i=warnings.length-1;i>=0;i--)if(['balance-high-saturation','balance-dependent','board-conditions'].includes(warnings[i].code))warnings.splice(i,1);
  // Selected complementary material/revival is stronger evidence than a sparse pool-only association.
  if(line.evidence.some(e=>['synchro-material-extender','synchro-revival-extender','synchro-normal-extender','synchro-family-extender','synchro-gy-setup'].includes(e.code)&&e.cardIds?.length))
    for(let i=warnings.length-1;i>=0;i--)if(warnings[i].code==='pool-conditional')warnings.splice(i,1);
  const count=context.deckCounts.get(Number(id))||0,owned=context.ownedCounts.get(Number(id))||0,limit=cardCopyLimit(context,card);
 const copyAdvice=location==='deck'?quantities(card,context,{...line,evidence:[...line.evidence,...xyz.evidence]}):null;
 if(copyAdvice&&count>=copyAdvice.target&&owned>count){warnings.push({code:'copy-target-reached'});points-=4;}

  const missingMaterials=materialHint(card,context.deck,context);
  if(missingMaterials&&missingMaterials.code!=='materials-proxy')warnings.push(missingMaterials);
  else if(missingMaterials)evidence.push(missingMaterials);
  if ((cardType(card)&BITS.SPELL)&&/\bfusion summon\b/i.test(card.desc||'')&&!context.deck.some(c=>cardType(c)&BITS.FUSION)) warnings.push({code:'fusion-extra-missing'});
  const namedGate=namedSummonGate(card,context);if(namedGate)warnings.push(namedGate);
  // Named tutor needs a plausible physical target in the selected deck; never confuse cost and effect.
  if(role.includes('search')){
    const match=/add\s+(.{1,160}?)\s+from (?:your |the )?deck to (?:your |the )?hand/i.exec(String(card.desc||'').replace(/\s+/g,' '));
    if(match){const terms=exactMentions(match[1].split(/except/i)[0]).filter(t=>t!==normalize(card.name));if(terms.length&&!uniqueOthers.some(c=>terms.some(t=>containsFamily(c,t)))){const preceding=String(card.desc||'').replace(/\s+/g,' ').slice(Math.max(0,match.index-28),match.index);warnings.push({code:/can also\s*$/i.test(preceding)?'optional-target-missing':'target-missing',targets:terms});}}
  }
  if(location==='shop'&&owned>=limit)warnings.push({code:'owned-at-limit',owned});
  if(count>=limit)warnings.push({code:'deck-at-limit',count});
  if(mark===-1)warnings.push({code:'player-avoid'});
  // A strong selected Xyz plan should not advertise every normal body merely
  // because stat relics and the body quota reward it. Keep these honest fallback
  // candidates; broad interaction/search and genuinely connected resources stay.
  if(context.xyzPlan?.paths.some(p=>p.paths.length)&&context.balance.main>=12&&!family.length&&!named.length&&!exact&&!typed.length&&!relations.evidence.length&&!xyz.evidence.length&&adjustment.evidence.some(e=>e.code==='balance-body')&&!adjustment.evidence.some(e=>['balance-interaction','balance-recovery','balance-search','balance-engine-access','balance-direct-access','balance-draw'].includes(e.code)))warnings.push({code:'xyz-fallback-body'});
  if(context.balance.main>=12&&!isMonster(card)&&!gate&&
    !typed.length&&!relations.evidence.length&&!xyz.evidence.length&&!line.evidence.length&&
    !adjustment.evidence.some(e=>['balance-interaction','balance-recovery','balance-search','balance-engine-access','balance-direct-access','balance-draw'].includes(e.code))&&
    !nominal&&!(named.length&&role.length))warnings.push({code:'no-supported-effect'});
  if(warnings.some(w=>w.code==='engine-conflict-gy'||w.code==='engine-missing-response-cost'||w.code==='engine-missing-recovery-target'))points-=12;
  if(warnings.some(w=>w.code==='engine-missing-recruit-target'))points-=2; // useful only as an explicitly conditional body fallback
  points=Math.max(0,Math.min(MAX_SCORE,points));
  const relevantCondition=family.length||named.length||exact||poolRelated.length||nominal||graphPoints||adjustment.evidence.length||line.evidence.length||typed.length||relations.evidence.length||xyz.evidence.length;
  const blocked=warnings.some(w=>w.code.startsWith('structure-')||w.code.startsWith('xyz-missing-')||w.code==='xyz-rankup-materials-unverified'||w.code==='xyz-fallback-body'||w.code==='no-supported-effect'||['combo-piece-missing','lv-pair-missing','copy-target-reached','balance-dependent','balance-equip-saturation','balance-high-saturation','relic-graph-conditional','materials-missing','materials-unverified','fusion-extra-missing','target-missing','board-conditions','summon-lock','pool-conditional','owned-at-limit','deck-at-limit','player-avoid','relic-penalty','engine-conflict-gy','engine-missing-response-cost','engine-missing-recruit-target','engine-situational-response','engine-missing-recovery-target','engine-thin-recovery'].includes(w.code));
  return {cardId:Number(id),name:String(card.name||id),score:points,balancePriority:adjustment.priority+line.priority+xyz.priority,mark,owned,inDeck:count,copyAdvice,roles:role,evidence,warnings,recommendation:gate?.hard||warnings.some(w=>w.code==='xyz-missing-rankup-route'||w.code==='xyz-missing-recovery-route')?'none':points>=MIN_SCORE&&Boolean(relevantCondition)&&!blocked?(missingMaterials?'conditional':'suggested'):(points>=MIN_SCORE&&Boolean(relevantCondition)||graphPoints>0)&&!warnings.some(w=>['owned-at-limit','deck-at-limit','player-avoid','relic-penalty','engine-conflict-gy','engine-missing-response-cost','engine-missing-recovery-target'].includes(w.code))?'conditional':'none',evidenceKind:'static-hypothesis'};
}
function rankCards(ids,context,location='deck') { return unique(ids.map(Number)).map(id=>context.getScore?context.getScore(id,location):scoreCard(id,context,{location})).filter(Boolean).sort((a,b)=>(b.recommendation==='suggested')-(a.recommendation==='suggested')||b.score-a.score||a.cardId-b.cardId); }
function analyzePack(pack,context){
  if(!pack)return null;
  const ids=unique([...array(pack.common),...array(pack.rare),...array(pack.slots).flatMap(s=>array(s?.from))].map(Number));
  const ranked=rankCards(ids,context,'shop');
  const marked=ranked.filter(x=>x.mark===1&&x.owned<context.copyLimit),suggested=ranked.filter(x=>x.recommendation==='suggested'),conditional=ranked.filter(x=>x.recommendation==='conditional');
  return {packId:String(pack.id||''),name:String(pack.name||pack.id||''),possibleCards:ranked.length,favorites:marked.length,suggested:suggested.length,conditional:conditional.length,top:suggested.slice(0,5).map(x=>({cardId:x.cardId,name:x.name})),evidenceKind:'static-hypothesis'};
}
function forgeHints(context){
  // No assumptions about another mod's Forge rules. Protect stars and selected cards; only show surplus copies.
  const surplus=[];
  for(const [id,n] of context.ownedCounts){
    const inDeck=context.deckCounts.get(id)||0;
    if(n<=Math.max(3,inDeck)||Number(context.marks[String(id)])===1)continue;
    const c=context.index.get(id);if(!c)continue;
    if(context.copyLimit===Infinity)continue;
    surplus.push({cardId:id,name:c.name,copies:n-Math.max(3,inDeck)});
  }
  return surplus.sort((a,b)=>b.copies-a.copies||a.cardId-b.cardId).slice(0,10);
}
function makeExport(context,ranked,meta={}){
  const records=[],scope=String(meta.scope||'visible'),runScope=context.runRef||'unidentified-run';
  const snapshot=stableHash(JSON.stringify([runScope,context.characterIndex,context.variant,context.round,context.loop,context.deckIds,[...context.ownedCounts],context.relics.map(r=>r.key),scope]));
  for(const [cardId,mark] of Object.entries(context.marks).sort(([a],[b])=>stable(a,b))){
    const id=asId(cardId),value=Number(mark);if(!id||!context.index.has(id)||![1,-1].includes(value))continue;
    records.push({id:`mark:${context.characterIndex}:${context.variant}:${runScope}:${id}:${value}`,cardId:id,mark:value,evidenceKind:'observed',scope:context.markOrigin});
  }
  for(const r of ranked){
    if(r.recommendation!=='none')records.push({id:`suggest:${snapshot}:${r.cardId}`,cardId:r.cardId,score:r.score,recommendation:r.recommendation,evidence:r.evidence,warnings:r.warnings,roles:r.roles,copyAdvice:r.copyAdvice||null,marketStatus:r.marketStatus||null,evidenceKind:'static-hypothesis'});
  }
  for(const p of array(meta.packs)){records.push({id:`pack:${snapshot}:${p.packId}`,packId:p.packId,possibleCards:p.possibleCards,favorites:p.favorites,suggested:p.suggested,top:p.top,evidenceKind:'static-hypothesis'});}
  for(const row of array(meta.relicRows))records.push({id:`shop-relic:${snapshot}:${row.shopIndex}`,kind:'relic-advice',...row,evidenceKind:'static-hypothesis'});
  if(meta.forge)records.push({id:`forge:${snapshot}`,kind:'forge-advice',report:meta.forge,evidenceKind:'static-hypothesis'});
  return {schemaVersion:1,source:'ygord',mod:'duelist-codex',gameVersion:context.gameVersion,modVersion:'1.3.0',buildFlag:'release.1.3.0',createdAt:new Date().toISOString(),kind:'card-advice',context:{runtimeVersionVerified:context.runtimeVersionVerified,compatibilityTarget:context.compatibilityTarget,runRef:context.runRef,snapshot,scope,characterIndex:context.characterIndex,characterName:context.character.name||'',characterKey:context.character.key||null,variant:context.variant,loadout:context.variant?context.loadout.name||'':context.character.loadout_name||context.character.name||'',round:context.round,loop:context.loop,relics:context.relics.map(r=>r.key),relicFingerprints:context.relics.map(r=>({key:r.key,fingerprint:relicFingerprint(r.description),fusionRecipe:r.fusionRecipe})),deckIds:context.deckIds,deckBalance:context.balance,deckGuide:liveBuildPlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'})),deckEvolution:scope==='deck'?(context.getEvolution?context.getEvolution():deckEvolution(context)):null,mods:array(meta.mods).map(x=>({id:x.id,version:x.version})),coverage:'visible current run; static card catalog; no simulated or observed win rates'},records};
}
export {roles,BITS,MIN_SCORE,buildContext,getRunMarks,variantOf,matchesStatCondition,relicMatches,materialHint,scoreCard,rankCards,analyzePack,forgeHints,makeExport};
