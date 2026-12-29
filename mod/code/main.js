// Generated from src. Do not edit by hand. No third-party dependencies.
/* Audited static relic graph. Exact normalized fingerprints; unknown definitions abstain. */
const rgNorm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
function relicFingerprint(text){let n=2166136261;for(const c of rgNorm(text))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n.toString(16).padStart(8,'0');}
const rgType=c=>Number(c?.data?.type)||0;
const rgMain=c=>!!(rgType(c)&1)&&!(rgType(c)&(64|8192|8388608|67108864));
const rgNamed=(c,n)=>rgNorm(c?.name)===rgNorm(n);
const rgSet=(c,n)=>(Array.isArray(c?.data?.setcodes)?c.data.setcodes:[]).some(x=>(Number(x)&0xfff)===(n&0xfff)&&((n>>12)&(Number(x)>>12))===(n>>12));
const rgLvl=(c,min,max)=>rgMain(c)&&Number(c?.level)>=min&&Number(c?.level)<=max;
const rgRace=(c,r)=>rgNorm(c?.race)===rgNorm(r);
const rgLow=(c,r,max)=>rgLvl(c,1,max)&&(!r||rgRace(c,r))&&!!(rgType(c)&16);
const select=(pred,role,requires=[])=>({pred,role,requires});
const req=(code,pred,count=1)=>({code,pred,count});
const insect=(min,max)=>c=>rgLvl(c,min,max)&&rgRace(c,'Insect');
const frog=c=>rgMain(c)&&(rgSet(c,18)||rgNamed(c,'T.A.D.P.O.L.E.'));
const tree=c=>rgMain(c)&&rgNamed(c,'Treeborn Frog'),high=c=>rgLvl(c,5,12),sync=c=>!!(rgType(c)&8192),fusion=c=>!!(rgType(c)&64),tg=c=>sync(c)&&rgSet(c,39),earth=c=>rgMain(c)&&rgSet(c,0x1021),iron=c=>rgMain(c)&&rgSet(c,37),nordic=c=>rgMain(c)&&rgSet(c,66),aesir=c=>sync(c)&&rgSet(c,75),umi=c=>!!(rgType(c)&2)&&(rgNamed(c,'Umi')||rgNamed(c,'A Legendary Ocean')),reptile=c=>rgMain(c)&&rgRace(c,'Reptile');
const def=(hash,window,limit,conditions,costs,results,locks,selectors)=>({hash,window,limit,conditions,costs,results,locks,selectors});
const RELIC_GRAPH=Object.freeze({
 rd_start_arachne_tactics:def('4b8b3c92','own-standby','per-turn-not-stated',['opponent-monster','opponent-no-faceup-attack'],[],['search','tribute-opponent-monsters'],['tribute-summon-restrictions'],[select(insect(5,12),'search-target')]),
 rd_start_cutaneous_myiasis:def('b8a0b380','own-main','once-turn',['faceup-opponent-owned-monster-under-own-control'],['send-opponent-owned-monster-to-gy'],['special-from-hand-or-deck','become-dark'],['summon-restrictions'],[select(insect(1,4),'summon-target')]),
 rd_start_frog_prince:def('d27f4272','own-main','once-turn',['eligible-card-in-deck'],['discard-one'],['search-or-send-to-gy'],[],[select(frog,'search-or-gy-target')]),
 rd_start_frognarch:def('bf296f4d','draw-or-tribute-trigger','once-turn-per-branch',['treeborn-tribute-summon','eligible-card-in-deck'],[],['return-own-spell-trap','search-after-tribute'],[],[select(high,'search-target',[req('treeborn',tree)]),select(tree,'enabler',[req('high-level-target',high)])]),
 rd_attunement:def('b9d612c1','own-main','once-duel',['faceup-own-monster','synchro-materials-and-levels'],[],['toggle-tuner-state'],['until-end-of-turn'],[select(rgMain,'potential-tuner',[req('synchro-extra',sync),req('other-main-body',rgMain,2)])]),
 rd_start_nordic_feast:def('b236b488','own-main','once-turn',['faceup-own-nordic'],['tribute-own-nordic'],['two-tokens'],['tokens-synchro-aesir-only'],[select(nordic,'tribute-enabler',[req('aesir-extra',aesir)]),select(aesir,'extra-target',[req('nordic-cost',nordic)])]),
 rd_start_recursion:def('4f362131','end-battle','once-turn',['synchro-summoned-tg-destroyed-in-battle','all-original-materials-in-gy'],[],['return-synchro-extra','revive-original-materials'],['all-materials-required'],[select(tg,'recovery-target')]),
 rd_start_mokey_mokey_day_off:def('d64f77b5','own-draw-before-normal-draw','once-turn',['five-low-normal-monsters-in-gy'],['shuffle-five-low-normal-monsters'],['replace-normal-draw-with-two'],['requires-five-physical-copies'],[select(c=>rgLow(c,null,2),'cost-resource',[req('five-low-normal-monsters',c=>rgLow(c,null,2),5)])]),
 rd_start_planetarium:def('585b7089','after-own-summon','three-turn',['summoned-low-fairy-normal','eligible-target-in-deck'],[],['search-low-fairy'],[],[select(c=>rgLow(c,'Fairy',2),'trigger-body',[req('low-fairy-search-target',c=>rgLvl(c,1,2)&&rgRace(c,'Fairy'),2)]),select(c=>rgLvl(c,1,2)&&rgRace(c,'Fairy'),'search-target',[req('low-fairy-normal-trigger',c=>rgLow(c,'Fairy',2))])]),
 rd_start_servants_revival:def('2530d223','after-own-monster-leaves-field','once-turn',['faceup-low-zombie-normal-leaves-field'],[],['temporary-team-atk'],['until-opponent-end-turn'],[select(c=>rgLow(c,'Zombie',3),'trigger-body')]),
 rd_start_chacus_wave:def('a15e33a2','opponent-end','per-turn-not-stated',['opponent-skipped-battle-phase','faceup-own-earthbound'],[],['conditional-burn'],[],[select(earth,'trigger-body')]),
 rd_start_ccapacs_strike:def('0065f458','after-battle-damage','once-turn',['earthbound-direct-attack-damage','opponent-monster'],[],['destroy-opponent-monster','conditional-burn'],[],[select(earth,'trigger-body')]),
 rd_start_future_invested:def('fb58b606','after-faceup-banish','once-turn',['earthbound-banished-from-monster-zone','eligible-spell-trap-in-deck'],[],['search','gain-lp'],[],[select(earth,'trigger-body',[req('earthbound-spell-trap',c=>!!(rgType(c)&6)&&/earthbound immortal/i.test(c?.desc||''))])]),
 rd_start_solitary_confinement:def('8f9b8f5c','own-end','per-turn-not-stated',['no-own-attack-declared','faceup-own-iron-chain'],[],['conditional-burn','temporary-stat-buff'],[],[select(iron,'trigger-body')]),
 insect_swarm:def('97546ddc','own-standby','once-turn',['faceup-own-insect'],[],['special-token','token-stats-use-own-insects'],[],[select(c=>rgMain(c)&&rgRace(c,'Insect'),'token-enabler')]),
 fusion_gate:def('62279f9f','own-standby-or-fusion','per-turn-not-stated',['empty-own-monster-zone-for-extra-summon'],[],['flexible-fusion-materials','conditional-extra-summon'],['summon-restrictions-still-unverified'],[select(fusion,'extra-target'),select(rgMain,'material-resource',[req('fusion-extra',fusion)])]),
 ocean_dominion:def('3b3cbd9d','either-standby','once-duel',['eligible-field-spell-in-deck'],[],['place-field-spell','field-spell-protection'],[],[select(umi,'field-spell-target')]),
 perfect_adaptation:def('82fa2fce','activated-copy-effect','once-turn',['monster-in-either-gy','own-reptile'],[],['copy-name-level-original-stats'],['copy-target-and-timing-unverified'],[select(reptile,'copy-recipient')])});
function relicGraph(card,relic,context){const definition=RELIC_GRAPH[relic?.key];if(!definition)return {status:'unsupported',nodes:[]};const fingerprint=relicFingerprint(relic.description);if(fingerprint!==definition.hash)return {status:'changed-definition',nodes:[],fingerprint};const chosen=Array.isArray(context?.deck)?[...context.deck]:[];if(card&&!chosen.some(c=>Number(c.id)===Number(card.id)))chosen.push(card);const nodes=[];for(const s of definition.selectors){if(!s.pred(card))continue;const requirements=s.requires.map(r=>({code:r.code,required:r.count,found:chosen.filter(r.pred).length}));nodes.push({role:s.role,status:requirements.some(r=>r.found<r.required)?'missing-static-resource':'conditional',requirements});}return {status:nodes.some(n=>n.status==='conditional')?'conditional':nodes.length?'missing-static-resource':'not-applicable',fingerprint,rule:relic.key,window:definition.window,limit:definition.limit,conditions:[...definition.conditions],costs:[...definition.costs],results:[...definition.results],locks:[...definition.locks],nodes};}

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
  if(type&BITS.FUSION){
    // Only explicit names on the material line; no Fusion substitute claim. Quotes elsewhere are effects.
    const line=text.split(/\r?\n/,1)[0].split(/[.;]/,1)[0];
    const quoted=[...line.matchAll(/(?:(\d+)\s+)?["“”]([^"“”\n]+)["“”]/g)];
    const materials=quoted.flatMap(m=>Array(Math.min(5,Math.max(1,Number(m[1])||1))).fill(normalize(m[2])));
    if(!materials.length||materials.some(name=>!context.nameIndex.has(name)))return {code:'materials-unverified',method:'Fusion'};
    const remaining=countIds(bodies.map(c=>normalize(c.name)));
    const missing=[];for(const name of materials){if(!remaining.get(name))missing.push(name);else remaining.set(name,remaining.get(name)-1);}
    const spell=context.relics.some(r=>r.key==='fusion_time')||deck.some(c=>normalize(c.name)==='polymerization'||/\bfusion summon\b/.test(normalize(c.desc))&&(cardType(c)&BITS.SPELL));
    if(missing.length||!spell)return {code:'materials-missing',method:'Fusion',missing,spellMissing:!spell};
    return {code:'materials-proxy',method:'Fusion',materials};
  }
  if(type&BITS.SYNCHRO){
    const tuners=bodies.filter(c=>cardType(c)&BITS.TUNER),others=bodies.filter(c=>!(cardType(c)&BITS.TUNER));
    // Bounded subset DP for nominal levels only, not a verified on-board combo.
    const levels=new Set([0]); for(const c of others){const l=levelOf(c);if(l<1||l>lvl)continue;for(const old of [...levels])if(old+l<=lvl)levels.add(old+l);}
    return {code:tuners.some(t=>levelOf(t)<lvl&&levels.has(lvl-levelOf(t)))?'materials-proxy':'materials-missing',method:'Synchro'};
  }
  if(type&BITS.XYZ){const same=bodies.filter(c=>levelOf(c)===lvl);const match=/([2-5])\s+level \d+\s+monsters/i.exec(text);const need=match?Number(match[1]):2;return {code:same.length>=need?'materials-proxy':'materials-missing',method:'Xyz'};}
  if(type&BITS.RITUAL){const partners=deck.some(c=>cardType(c)&BITS.SPELL&&/\britual summon\b/.test(normalize(c.desc))&&(describes(c,card)||/\bany ritual monster\b/.test(normalize(c.desc))));return {code:partners?'materials-proxy':'materials-missing',method:'Ritual'};}
  return {code:'materials-unverified',method:'Link'};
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
  return {index,nameIndex,marks,deck,pool,poolCards,deckIds,routeCatalog,deckCounts:countIds(deckIds),ownedCounts:countIds(pool),signature,relics,character,loadout,characterIndex:Number(run?.character)||0,variant:Number(run?.variant)||0,round:Number(run?.round)||0,loop:Number(run?.loop)||0,copyLimit:relics.some(r=>r.key==='broken_limiter')?Infinity:3,gameVersion:String(content?.version||content?.gameVersion||'unknown'),runtimeVersionVerified:Boolean(content?.version||content?.gameVersion),compatibilityTarget:'0.2.70',markOrigin:run?.card_marks&&typeof run.card_marks==='object'?'live-run':'saved-profile',runRef:run?.started_at!=null?String(run.started_at):run?.history_id?String(run.history_id):null};
}
function scoreCard(id,context,{location='deck'}={}) {
  const card=context.index.get(Number(id)); if(!card)return null;
  const mark=Number(context.marks[String(id)]||0),evidence=[],warnings=[];
  let points=0;
  const role=roles(card),others=context.deck.filter(c=>Number(c.id)!==Number(card.id));
  const uniqueOthers=[...new Map(others.map(c=>[c.id,c])).values()];
  const add=(code,value,details={})=>{points+=value;evidence.push({code,...details,points:value});};
  const family=uniqueOthers.filter(c=>familyOverlap(c,card));
  const named=uniqueOthers.filter(c=>describes(card,c)||describes(c,card));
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
  const lock=String(card.desc||'').match(/(?:you )?cannot (?:normal or special summon|special summon|summon)[^.;\n]{0,160}(?:except|unless)[^.;\n]{1,100}/i);
  if(lock)warnings.push({code:'summon-lock',restriction:lock[0]});
  const relicPoints=context.relics.map(relic=>relicMatches(card,relic,context));
  const relevant=relicPoints.flatMap(r=>r.hits);
  const nonRelicPoints=points;
  if(relevant.length){const n=Math.min(4,relicPoints.reduce((a,r)=>a+r.points,0));points+=n; evidence.push(...relevant);if(n)evidence.push({code:'relic-total',points:n});}
  const graphPoints=relicPoints.reduce((a,r)=>a+r.conditionalPoints,0),statPoints=relicPoints.reduce((a,r)=>a+r.statPoints,0);
  if(graphPoints&&nonRelicPoints+Math.min(4,statPoints)<MIN_SCORE)warnings.push({code:'relic-graph-conditional'});
  const penalty=relicPoints.reduce((a,r)=>a+r.penalty,0);points-=penalty;
  if(penalty)warnings.push({code:'relic-penalty'});
  const count=context.deckCounts.get(Number(id))||0,owned=context.ownedCounts.get(Number(id))||0;
  const missingMaterials=materialHint(card,context.deck,context);
  if(missingMaterials&&missingMaterials.code!=='materials-proxy')warnings.push(missingMaterials);
  else if(missingMaterials)evidence.push(missingMaterials);
  if ((cardType(card)&BITS.SPELL)&&/\bfusion summon\b/i.test(card.desc||'')&&!context.deck.some(c=>cardType(c)&BITS.FUSION)) warnings.push({code:'fusion-extra-missing'});
  // Named tutor needs a plausible physical target in the selected deck; never confuse cost and effect.
  if(role.includes('search')){
    const match=/add\s+(.{1,160}?)\s+from (?:your |the )?deck to (?:your |the )?hand/i.exec(String(card.desc||'').replace(/\s+/g,' '));
    if(match){const terms=exactMentions(match[1].split(/except/i)[0]).filter(t=>t!==normalize(card.name));if(terms.length&&!uniqueOthers.some(c=>terms.some(t=>containsFamily(c,t))))warnings.push({code:'target-missing',targets:terms});}
  }
  if(location==='shop'&&owned>=context.copyLimit)warnings.push({code:'owned-at-limit',owned});
  if(count>=context.copyLimit)warnings.push({code:'deck-at-limit',count});
  if(mark===-1)warnings.push({code:'player-avoid'});
  points=Math.max(0,Math.min(MAX_SCORE,points));
  const relevantCondition=family.length||named.length||exact||poolRelated.length||nominal||graphPoints;
  const blocked=warnings.some(w=>['relic-graph-conditional','materials-missing','materials-unverified','fusion-extra-missing','target-missing','board-conditions','summon-lock','pool-conditional','owned-at-limit','deck-at-limit','player-avoid','relic-penalty'].includes(w.code));
  return {cardId:Number(id),name:String(card.name||id),score:points,mark,owned,inDeck:count,roles:role,evidence,warnings,recommendation:points>=MIN_SCORE&&Boolean(relevantCondition)&&!blocked?(missingMaterials?'conditional':'suggested'):(points>=MIN_SCORE&&Boolean(relevantCondition)||graphPoints>0)&&!warnings.some(w=>['owned-at-limit','deck-at-limit','player-avoid','relic-penalty'].includes(w.code))?'conditional':'none',evidenceKind:'static-hypothesis'};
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
    if(r.recommendation!=='none')records.push({id:`suggest:${snapshot}:${r.cardId}`,cardId:r.cardId,score:r.score,recommendation:r.recommendation,evidence:r.evidence,warnings:r.warnings,roles:r.roles,marketStatus:r.marketStatus||null,evidenceKind:'static-hypothesis'});
  }
  for(const p of array(meta.packs)){records.push({id:`pack:${snapshot}:${p.packId}`,packId:p.packId,possibleCards:p.possibleCards,favorites:p.favorites,suggested:p.suggested,top:p.top,evidenceKind:'static-hypothesis'});}
  return {schemaVersion:1,source:'ygord',mod:'duelist-codex',gameVersion:context.gameVersion,modVersion:'1.2.0',createdAt:new Date().toISOString(),kind:'card-advice',context:{runtimeVersionVerified:context.runtimeVersionVerified,compatibilityTarget:context.compatibilityTarget,runRef:context.runRef,snapshot,scope,characterIndex:context.characterIndex,characterName:context.character.name||'',characterKey:context.character.key||null,variant:context.variant,loadout:context.variant?context.loadout.name||'':context.character.loadout_name||context.character.name||'',round:context.round,loop:context.loop,relics:context.relics.map(r=>r.key),relicFingerprints:context.relics.map(r=>({key:r.key,fingerprint:relicFingerprint(r.description),fusionRecipe:r.fusionRecipe})),deckIds:context.deckIds,mods:array(meta.mods).map(x=>({id:x.id,version:x.version})),coverage:'visible current run; static card catalog; no simulated or observed win rates'},records};
}

/* Shared presentation: independent of bundled game implementation. */
const LABELS={en:{codex:'Duelist Codex',favorite:'Your favorite',avoid:'Marked to avoid',recommended:'Codex suggestion',conditional:'Conditional candidate',recommendations:'Suggestions',catalog:'Possible cards, not opening odds',no:'No recommendation yet',hints:'Card advice',forge:'Forge: surplus to review',forgeNone:'No confirmed spare copies beyond your current deck and normal copy limit.',forgeNote:'Review the actual Forge rules and future engines; this never exchanges cards.',favorites:'Favorites',candidate:'Candidates',pack:'Pack candidates',deck:'Deck advice',deckHeader:'Codex · Deck support',scope:'Heuristic from your current deck, duelist and active relic definitions. No win-rate or combo claim.',export:'Export JSON',showExport:'Show / copy JSON',download:'Download JSON',copy:'Copy JSON',copied:'Copied',unavailable:'No active solo run.',available:'Available in collection',wanted:'Your mark',scores:'Evidence',count:'copies',owned:'Owned',inDeck:'In deck',marked:'Marked',cards:'cards',relic:'Relic',methods:'Material availability only; costs, locks and board are not validated.',filter:'Codex picks',sort:'Codex priority',why:'Why?',packTop:'Top pack candidates',empty:'No compatible card suggestion in this view.',synergy:'Deck-family and printed references',conditionalNote:'Conditional: review materials or summon restrictions.',reasons:{'deck-family':'Shares a set code with current deck','deck-reference':'Printed name/family reference to selected cards','signature':'Signature card of this loadout','signature-support':'Connected to signature cards','connected-role':'Linked search / extender / recovery / interaction role','relic-graph':'Audited conditional relic rule','relic-graph-conditional':'Only conditional relic support raises this score','fusion-extra-missing':'No Fusion Monster selected in Extra Deck','relic-stat':'Matches stat effect predicate','relic-filter':'Matches relic filter (conditional)','relic-method':'Relic mentions summon method (conditional)','relic-named':'Named by relic (conditional)','relic-conditional':'Conditional stat modifier','relic-total':'Bounded relic contribution','relic-penalty':'May be penalized by owned relic','materials-proxy':'Nominal material check only','materials-missing':'Missing nominal material / spell in deck','materials-unverified':'Materials not verified','target-missing':'No named search target found in selected deck','pool-support':'Related cards physically present in collection','pool-conditional':'Only a collection-level pairing, not selected deck synergy','nominal-extra-role':'Printed self-Special with a nominal Extra Deck pairing','board-conditions':'Board premise and sequence not checked','summon-lock':'Printed summon restriction: verify the chosen line','owned-at-limit':'Already own normal copy limit','deck-at-limit':'Current deck at copy limit','player-avoid':'Marked to avoid','unavailable-stock':'Sold or locked in this stock','unaffordable':'Cannot currently afford this item'},roles:{search:'Search',extend:'Extend',recover:'Recovery',interact:'Interaction',tuner:'Tuner'}},it:{codex:'Duelist Codex',favorite:'Tuo preferito',avoid:'Contrassegnata da evitare',recommended:'Consiglio Codex',conditional:'Candidata condizionale',recommendations:'Suggerimenti',catalog:'Carte possibili, non probabilità di apertura',no:'Nessun consiglio per ora',hints:'Consigli carte',forge:'Forgia: eccedenze da valutare',forgeNone:'Nessuna copia in eccesso oltre al mazzo attuale e al limite normale.',forgeNote:'Controlla le regole effettive della Forgia e i motori futuri; non scambia nulla.',favorites:'Preferite',candidate:'Candidate',pack:'Candidate nelle buste',deck:'Consigli mazzo',deckHeader:'Codex · Supporto mazzo',scope:'Ipotesi sul mazzo attuale, duellante e definizioni delle reliquie attive. Nessuna percentuale o combo garantita.',export:'Esporta JSON',showExport:'Mostra / copia JSON',download:'Scarica JSON',copy:'Copia JSON',copied:'Copiato',unavailable:'Nessuna run singola attiva.',available:'Disponibile in collezione',wanted:'Il tuo segnalino',scores:'Evidenze',count:'copie',owned:'Possedute',inDeck:'Nel mazzo',marked:'Preferite',cards:'carte',relic:'Reliquia',methods:'Solo disponibilità nominale dei materiali; costi, lock e terreno non verificati.',filter:'Consigli Codex',sort:'Priorità Codex',why:'Perché?',packTop:'Migliori candidate delle buste',empty:'Nessun consiglio compatibile in questa vista.',synergy:'Famiglie e riferimenti nel testo',conditionalNote:'Condizionale: verifica materiali e restrizioni di evocazione.',reasons:{'deck-family':'Set code condiviso con il mazzo attuale','deck-reference':'Riferimento testuale a carte/famiglie nel mazzo','signature':'Carta firma del loadout','signature-support':'Connessa alle carte firma','connected-role':'Ruolo ricerca / estensione / recupero / interazione connesso','relic-graph':'Regola reliquia condizionale verificata','relic-graph-conditional':'Il supporto della reliquia resta condizionale','fusion-extra-missing':'Nessun mostro Fusione selezionato nell’Extra','relic-stat':'Corrisponde alla condizione del modificatore','relic-filter':'Corrisponde al filtro della reliquia (condizionale)','relic-method':'La reliquia cita il metodo di evocazione (condizionale)','relic-named':'Citata dalla reliquia (condizionale)','relic-conditional':'Modificatore statistiche condizionale','relic-total':'Contributo reliquie limitato','relic-penalty':'Possibile penalità da reliquia posseduta','materials-proxy':'Controllo nominale dei materiali','materials-missing':'Mancano materiali / magia nominali nel mazzo','materials-unverified':'Materiali non verificati','target-missing':'Nessun bersaglio nominale della ricerca nel mazzo','pool-support':'Carte connesse fisicamente presenti in collezione','pool-conditional':'Coppia in collezione, non nel mazzo selezionato','nominal-extra-role':'Autoevocazione da testo con coppia Extra nominale','board-conditions':'Condizione del terreno e sequenza non verificate','summon-lock':'Restrizione di evocazione stampata: verifica la linea','owned-at-limit':'Possiedi già il limite normale di copie','deck-at-limit':'Mazzo al limite di copie','player-avoid':'Contrassegnata da evitare','unavailable-stock':'Esaurita o bloccata in questo stock','unaffordable':'Non puoi permetterti questo articolo ora'},roles:{search:'Ricerca',extend:'Estensione',recover:'Recupero',interact:'Interazione',tuner:'Tuner'}}};
function locale(){return (document.documentElement?.lang||navigator.language||'en').toLowerCase().startsWith('it')?'it':'en';}
function words(){return LABELS[locale()];}
function el(tag,cls='',text=''){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=='')e.textContent=String(text);return e;}
function button(text,action){const b=el('button','dc-button',text);b.type='button';b.dataset.dcAction=action;return b;}
function badges(result,opts={}){
  const l=words(),box=el('div','dc-badges');box.setAttribute('data-duelist-codex-badges','');
  if(opts.mark!==false&&result.mark===1){const star=el('span','dc-badge dc-player','★');star.title=l.favorite;star.setAttribute('aria-label',l.favorite);box.append(star);}
  if(opts.mark!==false&&result.mark===-1){const no=el('span','dc-badge dc-avoid','✕');no.title=l.avoid;no.setAttribute('aria-label',l.avoid);box.append(no);}
  if(opts.recommendation!==false&&result.recommendation!=='none'&&result.mark!==-1){const recommended=result.recommendation==='suggested';const s=el('span',recommended?'dc-badge dc-suggested':'dc-badge dc-conditional',recommended?'✦':'◇');s.title=recommended?l.recommended:l.conditional;s.setAttribute('aria-label',s.title);box.append(s);}
  return box;
}
function describeEvidence(e,context){
  const l=words(),label=l.reasons[e.code]||e.code;
  const extra=[];
  if(e.cardIds?.length)extra.push(e.cardIds.map(id=>context.index.get(Number(id))?.name||id).join(', '));
  if(e.relic){const r=context.relics.find(x=>x.key===e.relic);extra.push(r?.name||e.relic);}
  if(e.graph){const g=e.graph,it=locale()==='it';const fmt=x=>String(x).replaceAll('-',' ');for(const n of g.nodes||[]){extra.push(`${fmt(n.role)}: ${n.status==='conditional'?(it?'condizionale':'conditional'):(it?'risorsa mancante':'missing resource')}`);for(const r of n.requirements||[])extra.push(`${fmt(r.code)} ${r.found}/${r.required}`);}for(const [label,items] of [[it?'Condizioni':'Conditions',g.conditions],[it?'Costi':'Costs',g.costs],[it?'Risultati':'Results',g.results],[it?'Vincoli':'Locks',g.locks]])if(items?.length)extra.push(`${label}: ${items.map(fmt).join(', ')}`);if(e.fusionRecipe?.length)extra.push((it?'Componenti (ricetta, non effetti ereditati)':'Components (recipe, not inherited effects)')+': '+e.fusionRecipe.join(', '));}
  if(e.method)extra.push(e.method);
  if(e.stat&&e.value!=null)extra.push(`${String(e.stat).toUpperCase()} ${e.value>0?'+':''}${e.value}`);
  if(Array.isArray(e.missing)&&e.missing.length)extra.push(e.missing.join(', '));
  if(e.targets?.length)extra.push(e.targets.map(t=>typeof t==='object'?`${context.index.get(Number(t.partnerId))?.name||t.partnerId} + ${context.index.get(Number(t.extraId))?.name||t.extraId} (${t.method})`:t).join(', '));
  if(e.premise)extra.push(e.premise);if(e.restriction)extra.push(e.restriction);
  if(e.roles?.length)extra.push(e.roles.map(r=>l.roles[r]||r).join(', '));
  return `${label}${extra.length?' · '+extra.join(' · '):''}`;
}
function cardRow(row,context){
  const l=words(),li=el('li','dc-card-row');const name=el('strong','',row.name);const top=el('div','dc-card-name');top.append(name,badges(row));li.append(top);
  const summary=el('p','dc-small',`${l.owned}: ${row.owned} · ${l.inDeck}: ${row.inDeck} · Codex ${row.score} pt`);li.append(summary);
  const desc=el('details','dc-evidence'),sum=el('summary','',l.why);desc.append(sum);
  const reasons=el('ul','dc-reason-list');for(const e of row.evidence.filter(x=>x.code!=='relic-total'))reasons.append(el('li','',describeEvidence(e,context)));
  for(const w of row.warnings)reasons.append(el('li','dc-warning',describeEvidence(w,context)));
  if(!reasons.childElementCount)reasons.append(el('li','',l.marked));desc.append(reasons);li.append(desc);return li;
}
function packRow(p){const l=words(),li=el('li','dc-pack-row');li.append(el('strong','',p.name),el('p','dc-small',`★ ${p.favorites} · ✦ ${p.suggested} · ${l.catalog}: ${p.possibleCards}`));if(p.top.length)li.append(el('p','dc-small',p.top.map(x=>x.name).join(' · ')));return li;}
function advicePanel(context,ranked,packRows=[],scope='shop'){
  const l=words(),root=el('section','dc-panel');root.dataset.dcPanel=scope;
  const header=el('p','dc-subtitle',`${context.character?.name||''} · ${context.variant?context.loadout?.name||'':context.character?.loadout_name||context.loadout?.name||''}`);
  if(header.textContent.replace(/[ ·]/g,''))root.append(header);
  const legend=el('div','dc-legend');legend.append(el('span','dc-player','★ '+l.favorite),el('span','dc-suggested','✦ '+l.recommended),el('span','dc-conditional','◇ '+l.conditional),el('span','dc-avoid','✕ '+l.avoid));root.append(legend);
  root.append(el('p','dc-small',l.scope));
  const picks=ranked.filter(x=>x.recommendation!=='none'||x.mark!==0).slice(0,20);
  if(picks.length){const list=el('ol','dc-list');picks.forEach(x=>list.append(cardRow(x,context)));root.append(list);}else root.append(el('p','dc-small',l.empty));
  if(packRows.length){const d=el('details','dc-fold'),s=el('summary','',l.packTop);d.append(s);const ol=el('ol','dc-list');packRows.slice(0,8).forEach(p=>ol.append(packRow(p)));d.append(ol);root.append(d);}
  const forge=el('details','dc-fold'),f=el('summary','',l.forge);forge.append(f);const surplus=forgeHints(context);forge.append(el('p','dc-small',l.forgeNote));if(surplus.length){const ul=el('ul','dc-reason-list');surplus.forEach(c=>ul.append(el('li','',`${c.name} × ${c.copies}`)));forge.append(ul);}else forge.append(el('p','dc-small',l.forgeNone));root.append(forge);
  const actions=el('div','dc-actions');actions.append(button(l.showExport,'export'));root.append(actions);return root;
}
function bindExport(root,makeData){
  if(!root)return;
  const trigger=root.querySelector('[data-dc-action="export"]');
  if(!trigger||trigger.dataset.dcBound)return;trigger.dataset.dcBound='1';
  trigger.addEventListener('click',()=>{
    const l=words();let box=root.querySelector('.dc-export');if(box){box.hidden=!box.hidden;return;}
    box=el('section','dc-export');const area=el('textarea','dc-json');area.readOnly=true;area.rows=6;area.setAttribute('aria-label',l.export);area.value=JSON.stringify(makeData(),null,2);box.append(area);
    const controls=el('div','dc-actions');const copy=button(l.copy,'copy'),download=button(l.download,'download');controls.append(copy,download);box.append(controls);root.append(box);
    copy.addEventListener('click',async()=>{try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(area.value);copy.textContent=l.copied;return;}}catch{}area.focus();area.select();});
    download.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([area.value],{type:'application/json'}));const a=el('a','');a.href=url;a.download='duelist-codex-export.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);});
  });
}
// Lexicographic ordering: player mark outranks every numerical score; explicit exclusion always last.
function codexTier(row){if(!row)return 3;if(row.mark===-1)return 4;if(row.mark===1)return 0;if(row.recommendation==='suggested')return 1;if(row.recommendation==='conditional')return 2;return 3;}
function rankKey(row){return row?(4-codexTier(row))*101+row.score:-1;}
function compareCodex(a,b){return codexTier(a)-codexTier(b)||(Number(b?.score)||0)-(Number(a?.score)||0)||(Number(a?.cardId)||0)-(Number(b?.cardId)||0);}


/* Official code/main.js entry; this is bundled with engine.js and ui.js. */
const REQUEST='duelist-codex:request-context:v1';
function installMain(api){
  const options=api.options||{};
  let memo=null;
  const safeState=()=>typeof api.state==='function'?api.state():{};
  const safeContent=()=>typeof api.content==='function'?api.content():{};
  const contextFor=(run=safeState()?.run,content=safeContent())=>{
    if(!run||!content)return null;
    const settings=safeState()?.settings||{};
    const markMap=getRunMarks(run,settings);
    // Native run object can be mutated in place by mark and deck UI. Include selected/pool contents.
    const key=JSON.stringify([run.character,run.variant,run.round,run.loop,array(run.pool),array(run.selected),array(run.artifacts),Object.entries(markMap).sort()]);
    if(memo?.content===content&&memo.run===run&&memo.key===key&&memo.cardCount===array(content.cards).length)return memo.context;
    const context=buildContext(run,content,settings);context.cache=new Map();
    context.getScore=(id,location='deck')=>{const k=`${location}:${Number(id)}`;if(!context.cache.has(k))context.cache.set(k,scoreCard(id,context,{location}));return context.cache.get(k);};
    memo={content,run,key,context,cardCount:array(content.cards).length};return context;
  };
  // Cross-entry bridge: the deck-builder API deliberately gets a different interface from main.js.
  // This private event exposes only an immutable advice snapshot provider, no commands or save methods.
  document.addEventListener(REQUEST,event=>{
    if(typeof event.detail?.accept!=='function')return;
    const c=contextFor();if(!c)return;
    event.detail.accept({context:c,options:{showBadges:options.show_badges!==false,routeAdvice:options.route_advice!==false},mods:array(api.mods).map(x=>({id:x.id,version:x.version}))});
  });
  const decorate=({root,run,content,addButton})=>{
    if(!root||!run||!Array.isArray(run.shop))return;
    const context=contextFor(run,content);if(!context)return;
    const l=words(),visibleCards=[],visiblePacks=[];
    const packIndex=new Map(array(content?.packs).map(p=>[String(p.id),p]));
    for(const art of root.querySelectorAll('.product-art[data-shop-item]')){
      const idx=Number(art.dataset.shopItem);if(!Number.isInteger(idx))continue;
      const item=run.shop[idx];if(!item)continue;
      const tile=art.closest('.shop-product');if(!tile)continue;
      const statusBlocked=Boolean(item.sold)||tile.classList.contains('sold')||Boolean(art.querySelector('.purchase-check:disabled'));
      art.querySelectorAll('[data-duelist-codex-badges],.dc-pack-hint').forEach(node=>node.remove());
      if(item.kind==='single'){
        const ids=unique([item.id,...array(item.bundle)].map(asId).filter(Boolean));
        const ranked=ids.map(id=>context.getScore(id,'shop')).filter(Boolean);
        if(!ranked.length)continue;
        const marketStatus=statusBlocked?'sold-or-locked':tile.classList.contains('fx-cant-afford')?'cannot-afford':'available';
        visibleCards.push(...ranked.map(r=>({...r,marketStatus,recommendation:statusBlocked?'none':r.recommendation,warnings:[...r.warnings,...(statusBlocked?[{code:'unavailable-stock'}]:marketStatus==='cannot-afford'?[{code:'unaffordable'}]:[])]})));
        if(options.show_badges!==false){
          // Existing game price (top left), owned count (bottom left), purchase check (bottom right) remain untouched.
          const repr=ranked.find(r=>r.mark===1)||ranked.find(r=>r.mark===-1)||ranked[0];
          const suggested=ranked.find(r=>r.recommendation==='suggested')||ranked.find(r=>r.recommendation==='conditional');
          const row={...repr,recommendation:suggested?.recommendation||'none'};
          const markBox=badges(row,{recommendation:!statusBlocked});if(markBox.childElementCount){markBox.classList.add('dc-shop-card-badges');art.append(markBox);}
        }
      }else if(item.kind==='pack'&&!statusBlocked&&options.pack_hints!==false){
        const p=analyzePack(packIndex.get(String(item.id)),context);if(!p)continue;visiblePacks.push(p);
        // Native game already renders ★ count on packs. Never duplicate that mark.
        if(options.show_badges!==false&&p.suggested){const b=el('span','dc-pack-hint',`✦ ${p.suggested}`);b.title=`${l.recommendations}: ${p.suggested}. ${l.catalog}`;b.setAttribute('aria-label',b.title);art.append(b);}
      }
    }
    const bestVisible=new Map();for(const r of visibleCards){const old=bestVisible.get(r.cardId);if(!old||old.marketStatus==='sold-or-locked'||r.marketStatus==='available')bestVisible.set(r.cardId,r);}
    const deduped=[...bestVisible.values()].sort(compareCodex);
    const packs=visiblePacks.sort((a,b)=>b.suggested-a.suggested||b.favorites-a.favorites||stable(a.packId,b.packId));
    root.querySelectorAll('.dc-shop-button').forEach(x=>x.remove());
    if(typeof addButton!=='function')return;
    const b=addButton(`Codex · ★${deduped.filter(x=>x.mark===1).length} ✦${deduped.filter(x=>x.recommendation==='suggested').length}`,()=>{
      const panel=advicePanel(context,deduped,packs,'shop');
      api.dialog(l.codex,panel.outerHTML);
      // dialog is official API; all dynamic text was escaped by DOM textContent prior to serialization.
      const rendered=document.querySelector('[data-dc-panel="shop"]');
      bindExport(rendered,()=>makeExport(context,deduped,{mods:api.mods,scope:'shop',packs}));
    });
    if(b){b.classList.add('dc-shop-button');b.title=l.hints;b.setAttribute('aria-label',l.hints);}
  };
  api.on('shop',decorate);
}
export default installMain;
