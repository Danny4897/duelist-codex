// Internal build identity is stamped deterministically from the source tree at packaging.
const CODEX_BUILD_FLAG='1.4.0+build.__CODEX_BUILD_FINGERPRINT__';
// Shared by the three independent YGORD entry points.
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
// AIO 3.1.3 changed two previously audited definitions. Keep exact old and new fingerprints separate.
const nordicNonToken=c=>nordic(c)&&!(rgType(c)&16384);
const ironChainSpell=c=>!!(rgType(c)&2)&&(rgNamed(c,'Poison Chain')||rgNamed(c,'Paralyzing Chain'));
const RELIC_GRAPH_VARIANTS={
 rd_start_nordic_feast:def('d141a2a1','own-main','once-turn',['faceup-own-nordic-non-token'],['tribute-own-nordic-non-token'],['two-tokens'],['tokens-synchro-aesir-only'],[select(nordicNonToken,'tribute-enabler',[req('aesir-extra',aesir)]),select(aesir,'extra-target',[req('nordic-non-token-cost',nordicNonToken)])]),
 rd_start_solitary_confinement:def('ed0d5e9a','own-standby-or-own-end','once-turn-standby;other-branch-independent',['standby-discard-search-or-end-phase-no-attack','selected-iron-chain-resource'],['discard-one-iron-chain-for-search-only'],['search-poison-or-paralyzing-chain','conditional-burn','temporary-stat-buff'],[],[select(iron,'trigger-body'),select(ironChainSpell,'search-target',[req('iron-chain-discard',iron)])])
};
function relicGraph(card,relic,context){const fingerprint=relicFingerprint(relic?.description);const original=RELIC_GRAPH[relic?.key],variant=RELIC_GRAPH_VARIANTS[relic?.key];const definition=variant?.hash===fingerprint?variant:original;if(!definition)return {status:'unsupported',nodes:[]};if(fingerprint!==definition.hash)return {status:'changed-definition',nodes:[],fingerprint};const chosen=Array.isArray(context?.deck)?[...context.deck]:[];if(card&&!chosen.some(c=>Number(c.id)===Number(card.id)))chosen.push(card);const nodes=[];for(const s of definition.selectors){if(!s.pred(card))continue;const requirements=s.requires.map(r=>({code:r.code,required:r.count,found:chosen.filter(r.pred).length}));nodes.push({role:s.role,status:requirements.some(r=>r.found<r.required)?'missing-static-resource':'conditional',requirements});}return {status:nodes.some(n=>n.status==='conditional')?'conditional':nodes.length?'missing-static-resource':'not-applicable',fingerprint,rule:relic.key,window:definition.window,limit:definition.limit,conditions:[...definition.conditions],costs:[...definition.costs],results:[...definition.results],locks:[...definition.locks],nodes};}

/* Typed resource relationships from explicit printed clauses. Not a duel solver.
 * Match the target's race, Level/ATK restriction and zone; do not infer triggers from family names. */
const RF_EXTRA=64|8192|8388608|67108864;
const rfType=c=>Number(c?.data?.type)||0;
const rfText=c=>String(c?.desc||'').toLowerCase().replace(/\s+/g,' ');
const rfRace=c=>String(c?.race||'').toLowerCase();
const rfLevel=c=>Number(c?.level??c?.data?.level)||0;
const rfAtk=c=>Number(c?.atk??c?.data?.attack);
const RF_RACES=['aqua','beast-warrior','beast','creator-god','cyberse','dinosaur','divine-beast','dragon','fairy','fiend','fish','insect','machine','plant','psychic','pyro','reptile','rock','sea serpent','spellcaster','thunder','warrior','winged beast','wyrm','zombie','illusion'];
const RF_RACE='('+RF_RACES.join('|')+')(?:-type)?';
const rfMonster=c=>Boolean(rfType(c)&1)&&!(rfType(c)&RF_EXTRA);
const rfSummonable=c=>rfMonster(c)&&!/(?:^|\. )cannot be special summoned\b|must (?:first )?be special summoned/i.test(rfText(c));
const rfUniq=cards=>[...new Map(cards.map(c=>[c.id,c])).values()];
const rfCache=new WeakMap();
function resourceFit(card,deck){
 let cached=rfCache.get(deck);if(!cached){cached=new Map();rfCache.set(deck,cached);}
 if(cached.has(card))return cached.get(card);
 const result=resourceFitUncached(card,deck);cached.set(card,result);return result;
}
function resourceFitUncached(card,deck){
 const t=rfText(card);if(!/special summon|add |negate |send 1 level/.test(t))return [];
 const other=rfUniq(deck.filter(c=>c.id!==card.id&&rfMonster(c))),rows=[];
 const add=(code,race,targets,role,points,conditional=false,details={})=>{
  if(targets.length)rows.push({code,race,cardIds:targets.slice(0,8).map(c=>c.id),targetCount:targets.length,role,points,conditional,...details});
 };
 // Direct, typed Deck summon. In particular a normal-summonable monster that can
 // tribute itself needs no second card to reach its selected engine targets.
 const summon=new RegExp('special summon (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster from your deck').exec(t);
 if(summon){
  const [,level,race]=summon,targets=other.filter(c=>rfRace(c)===race&&rfSummonable(c)&&(!level||rfLevel(c)<=Number(level)));
  const selfCost=rfMonster(card)&&rfLevel(card)>0&&rfLevel(card)<=4&&rfRace(card)===race&&new RegExp('tribute 1 (?:face-up )?'+race+'(?:-type)? monster; special summon').test(t)&&!/(?:cannot be normal summoned|must (?:first )?be special summoned)/.test(t);
  add('resource-deck-summon',race,targets,'access',selfCost?8:4,!selfCost,{selfCost});
 }
 // Typed search with explicit optional printed ATK and level criteria; exclude unknown values.
 const search=new RegExp('add (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster(?: with (\\d+) or (more|less) atk)? from your deck to your hand').exec(t);
 if(search){
  const [,level,race,atk,direction]=search,targets=other.filter(c=>rfRace(c)===race&&(!level||rfLevel(c)<=Number(level))&&(!atk||(Number.isFinite(rfAtk(c))&&(direction==='more'?rfAtk(c)>=Number(atk):rfAtk(c)<=Number(atk)))));
  add('resource-typed-search',race,targets,'search',targets.length>=2?7:4,!/^(?:add|select)/.test(t),{direct:Boolean(rfType(card)&2)&&/^add/.test(t)});
 }
 // Targeted revival: a real role, but not proof that the target is already in GY.
 const revive=new RegExp('target (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster in your (?:gy|graveyard)(?:, except "[^"]+")?; special summon (?:that target|it)').exec(t);
 if(revive){
  const [,level,race]=revive,targets=other.filter(c=>rfRace(c)===race&&rfSummonable(c)&&(!level||rfLevel(c)<=Number(level)));
  const destructive=/if this card is destroyed by (?:a )?card effect|when this card.{0,60}destroyed/.test(t);
  add('resource-typed-recovery',race,targets,'recovery',destructive?2:targets.length>=3?7:4,true,{destructive,normalRestriction:/cannot normal summon(?:\/set)? during the turn/.test(t)});
 }
 // Self-extending when a compatible controlled body is sent to GY, plus explicit
 // recovery from GY while that race exists on field (e.g. Rose Girl).
 const sent=new RegExp('if a (?:face-up )?'+RF_RACE+' monster(?:\\(s\\))? you control is sent to the (?:gy|graveyard)[^:]{0,80}: you can special summon this card from your hand').exec(t);
 if(sent){
  const race=sent[1],targets=other.filter(c=>rfRace(c)===race);
  add('resource-material-trigger',race,targets,'extend',targets.length>=3?7:4,true);
 }
 const returnSelf=new RegExp('if a '+RF_RACE+' monster is on the field and this card is in your (?:gy|graveyard): you can add this card to your hand').exec(t);
 if(returnSelf){const race=returnSelf[1];add('resource-self-recovery',race,other.filter(c=>rfRace(c)===race),'recover',5,true);}
 // Hand extension on Normal Summon, where the target actually exists in the deck.
 const hand=new RegExp('when this card is normal summoned: you can special summon (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster from your hand').exec(t);
 if(hand){const [,level,race]=hand;add('resource-hand-extension',race,other.filter(c=>rfRace(c)===race&&rfSummonable(c)&&(!level||rfLevel(c)<=Number(level))),'extend',6,true);}
 // A non-Tuner which can Special Summon itself beside a Tuner of one or more
 // explicitly named races is a complementary material, not a generic body.
 const tunerGate=new RegExp('if you control a '+RF_RACE+' tuner(?: or '+RF_RACE+' tuner)?: you can special summon this card from your hand').exec(t);
 if(tunerGate){const races=[tunerGate[1],tunerGate[2]].filter(Boolean),targets=other.filter(c=>rfType(c)&4096&&races.includes(rfRace(c)));add('resource-tuner-extension',races.join(' / '),targets,'extend',8,true);}
 // Resource setup with a printed Synchro-material trigger; verify the destination,
 // source, and level rather than rewarding every possible GY mention.
 const setup=new RegExp('if this card is sent to the (?:gy|graveyard) as synchro material: you can send 1 level (\\d+) or higher '+RF_RACE+' monster from your deck to the (?:gy|graveyard)').exec(t);
 if(setup){const [,level,race]=setup;add('resource-gy-setup',race,other.filter(c=>rfRace(c)===race&&rfLevel(c)>=Number(level)),'extend',4,true);}
 // Counter trap with a typed cost: don't label it as automatic negation, but a deck
 // with multiple matching bodies can actually afford the prerequisite more often.
 const negate=new RegExp('tribute 1 '+RF_RACE+' monster; negate the (?:summon|activation)').exec(t);
 if(negate){const race=negate[1],targets=other.filter(c=>rfRace(c)===race);if(targets.length>=3)add('resource-typed-response',race,targets,'interact',6,true);}
 return rows;
}

/*
 * Effect graph: directed printed acquisition and resource edges. This is a conservative
 * catalog model, not an engine execution or a proof of a playable hand.
 */
const EG_EXTRA=64|8192|8388608|67108864;
const egType=c=>Number(c?.data?.type)||0;
const egText=c=>String(c?.desc||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const egName=c=>String(c?.name||'').normalize('NFKC').toLowerCase();
const egRace=c=>String(c?.race||'').toLowerCase();
const egAttr=c=>String(c?.attribute||'').toLowerCase();
const egLevel=c=>Number(c?.level??c?.data?.level)||0;
const egAtk=c=>Number(c?.atk??c?.data?.attack);
const egMain=c=>Boolean(egType(c)&1)&&!(egType(c)&EG_EXTRA);
const egNormal=c=>egMain(c)&&egLevel(c)>0&&egLevel(c)<=4&&!(egType(c)&128)&&!/cannot be normal summoned|must (?:first )?be special summoned/.test(egText(c));
const egCanSpecial=c=>egMain(c)&&!/(?:^|\. )cannot be special summoned\b|must (?:first )?be special summoned/.test(egText(c));
const egUnique=cs=>[...new Map(cs.map(c=>[c.id,c])).values()];
const EG_RACE='aqua|beast-warrior|beast|creator-god|cyberse|dinosaur|divine-beast|dragon|fairy|fiend|fish|insect|machine|plant|psychic|pyro|reptile|rock|sea serpent|spellcaster|thunder|warrior|winged beast|wyrm|zombie|illusion';
const EG_ATTR='dark|light|earth|water|fire|wind|divine';
const egFamily=(c,term)=>egName(c)===term||new RegExp('(^|[ -])'+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[ -])').test(egName(c));
/* Strictly accept a single target with understood restrictions; abstain on OR,
 * unknown material requirements, alternate owners and ambiguous target syntax. */
function egPredicate(fragment){
 let s=fragment.trim().replace(/^(?:1|one)\s+/,'');
 const p={}; let m;
 if((m=/^level (\d+)(?: or (lower|higher))?\s+/.exec(s))){p.level=+m[1];p.levelOp=m[2]||'equal';s=s.slice(m[0].length);}
 if((m=new RegExp('^('+EG_ATTR+') ').exec(s))){p.attr=m[1];s=s.slice(m[0].length);}
 if((m=new RegExp('^('+EG_RACE+')(?:-type)? ').exec(s))){p.race=m[1];s=s.slice(m[0].length);}
 if((m=/^"([^"]+)"\s*/.exec(s))){p.name=m[1];s=s.slice(m[0].length);if(!s){p.exact=true;p.monster=false;return p;}}
 if((m=/^(?:effect )?(tuner(?: monster)?|monster)\b/.exec(s))){p.monster=true;p.tuner=m[1].startsWith('tuner');s=s.slice(m[0].length).trim();}
 else if((m=/^(spell\/trap|spell(?: card)?|trap(?: card)?)\b/.exec(s))){p.cardType=m[1].startsWith('spell/trap')?6:m[1].startsWith('spell')?2:4;s=s.slice(m[0].length).trim();}
 else return null;
 if((m=/^with (\d+) or (less|more) atk$/.exec(s))){p.atk=+m[1];p.atkOp=m[2];s='';}
 if(s)return null;
 return p;
}
function egMatches(p,card,provider,kind,exclude=[]){
 if(!p||card.id===provider.id||exclude.some(n=>egName(card)===n))return false;
 if(p.monster&&!egMain(card)||p.cardType&&!(egType(card)&p.cardType))return false;
 if(kind==='summon'&&!egCanSpecial(card))return false;
 if(p.name&&!(p.exact?egName(card)===p.name:egFamily(card,p.name)))return false;
 if(p.race&&p.race!==egRace(card)||p.attr&&p.attr!==egAttr(card)||p.tuner&&!(egType(card)&4096))return false;
 if(p.level&&(!egLevel(card)||(p.levelOp==='lower'?egLevel(card)>p.level:p.levelOp==='higher'?egLevel(card)<p.level:egLevel(card)!==p.level)))return false;
 if(p.atk!=null&&(!Number.isFinite(egAtk(card))||(p.atkOp==='less'?egAtk(card)>p.atk:egAtk(card)<p.atk)))return false;
 return true;
}
const egCompiled=new WeakMap();
function effectEdges(card){
 if(egCompiled.has(card))return egCompiled.get(card);
 const t=egText(card),rows=[];
 const add=(m,kind,zone,predicate,optional=false)=>{
  if(!predicate)return;
  // A full sentence is a real boundary; a semicolon separates activation cost
  // from resolution and must not hide the cost.
  const start=Math.max(t.lastIndexOf('. ',m.index),-1)+1,clause=t.slice(start,m.index);
  const excludes=[...t.slice(m.index+m[0].length,m.index+m[0].length+120).matchAll(/^(?:,?\s+except)\s+"([^"]+)"/g)].map(x=>x[1]);
  const material=/as synchro material/.test(clause);
  const gyTrigger=/(?:if|when) this card is sent to (?:the |your )?(?:gy|graveyard)/.test(clause);
  const handCost=/send 1 monster from your hand to (?:the |your )?(?:gy|graveyard);\s*$/.test(clause);
  const battle=/destroyed by battle/.test(clause);
  const tributeSelf=predicate.race&&egNormal(card)&&egRace(card)===predicate.race&&new RegExp('tribute 1 (?:face-up )?'+predicate.race+'(?:-type)? monster;\\s*$').test(clause);
  const directSpell=Boolean(egType(card)&2)&&/^\s*(?:you can )?$/.test(clause);
  const onNormal=egNormal(card)&&/(?:if|when) this card is normal (?:or special )?summoned[^:]*:\s*(?:you can )?$/.test(clause);
  rows.push({kind,zone,predicate,exclude:excludes,activationClause:clause,optional,material,gyTrigger,handCost,battle,independent:!!(tributeSelf||directSpell||onNormal),premise:material?'synchro-material':gyTrigger?'sent-to-gy':handCost?'monster-in-hand-cost':battle?'battle-destruction':tributeSelf?'tribute-self':onNormal?'normal-summon':directSpell?'activate':'conditional'});
 };
 // Explicit Deck/hand access. Greedy prefix is bounded to prevent crossing sentences and costs.
 for(const m of t.matchAll(/special summon (1 [^.;:]{1,110}?) from your (hand, deck, or (?:gy|graveyard)|hand or deck|deck or hand|hand or gy|hand or graveyard|gy or banishment|graveyard or banishment|hand|deck|gy|graveyard)\b/g)){
  const kind='summon',p=egPredicate(m[1]);add(m,kind,m[2].replace(/, /g,' or ').replace('or or ','or '),p);
 }
 for(const m of t.matchAll(/add (1 [^.;:]{1,110}?) from your deck to your hand/g)){
  const gap=t.slice(Math.max(0,m.index-24),m.index);
  add(m,'search','deck',egPredicate(m[1]),/can also\s*$|then\s+(?:you can\s*)?$/.test(gap));
 }
 for(const m of t.matchAll(/target (1 [^.;:]{1,110}?) in your (gy|graveyard)(?:, except "[^"]+")?; special summon (?:that target|it)/g))add(m,'summon',m[2],egPredicate(m[1]));
 for(const m of t.matchAll(/send (1 [^.;:]{1,110}?) from your deck to (?:the |your )?(?:gy|graveyard)/g))add(m,'send','deck',egPredicate(m[1]));
 egCompiled.set(card,rows);return rows;
}
function effectTargets(provider,deck,edge){return egUnique(deck.filter(c=>egMatches(edge.predicate,c,provider,edge.kind,edge.exclude)));}
function incomingEffects(card,deck){
 const rows=[];
 for(const provider of egUnique(deck))for(const e of effectEdges(provider))if(egMatches(e.predicate,card,provider,e.kind,e.exclude))rows.push({...e,providerId:provider.id});
 return rows;
}
const egGyDependent=c=>/(?:if|when) this card is sent to (?:the |your )?(?:gy|graveyard)|this card is in your (?:gy|graveyard)|target[^.;]{1,100}in your (?:gy|graveyard)|special summon[^.;]{1,100}from your (?:gy|graveyard)|from your (?:gy|graveyard);/.test(egText(c));
const egGlobalBanish=c=>/(?:any card|any monster|cards? (?:that (?:would be|is|are) )?|monsters? (?:that (?:would be|is|are) )?)sent to the (?:gy|graveyard) (?:is|are) banished instead/.test(egText(c));
function effectConflict(card,deck){
 const others=egUnique(deck.filter(c=>c.id!==card.id));
 if(egGlobalBanish(card)){const victims=others.filter(egGyDependent);if(victims.length>=2)return {code:'engine-conflict-gy',cardIds:victims.slice(0,8).map(c=>c.id),targetCount:victims.length};}
 return null;
}
function effectResponse(card,deck){
 const t=egText(card),others=egUnique(deck.filter(c=>c.id!==card.id&&egMain(c)));
 const narrow=/when your opponent activates "[^"]+"/.test(t);
 const equip=/equip only to (?:a|an|1) "([^"]+)" monster/.exec(t);
 if(narrow)return {kind:'situational',reason:'named-opponent-activation'};
 if(equip&&!others.some(c=>egFamily(c,equip[1])))return {kind:'missing',reason:'equip-target',name:equip[1]};
 const typedEquip=(egType(card)&262144)&&new RegExp('(?:equip only to (?:a|an|1) |^(?:a|an) )('+EG_RACE+')(?:-type)? monster(?: equipped with this card)?').exec(t);
 if(typedEquip&&!others.some(c=>egRace(c)===typedEquip[1]))return {kind:'missing',reason:'typed-equip-target',name:typedEquip[1]};
 const tribute=new RegExp('tribute 1 (?:face-up )?('+EG_RACE+')(?:-type)? monster; negate the (?:activation|summon)').exec(t);
 if(tribute){
   const targets=others.filter(c=>egRace(c)===tribute[1]);
   return {kind:targets.length>=3?'conditional':'missing',reason:'typed-tribute',cardIds:targets.slice(0,8).map(c=>c.id),targetCount:targets.length};
 }
 return null;
}
function egNominalSynchros(card,deck){
 if(!egMain(card)||!egLevel(card))return [];
 const tuner=Boolean(egType(card)&4096),partners=deck.filter(c=>c.id!==card.id&&egMain(c)&&Boolean(egType(c)&4096)!==tuner);
 return egUnique(deck.filter(c=>(egType(c)&8192)&&egLevel(c)>egLevel(card))).filter(boss=>{
  return partners.some(p=>directSynchroHint(boss,[card,p]).code==='materials-proxy');
 });
}
function engineRelations(card,deck,{synchro=false}={}){
 const edges=effectEdges(card),incoming=incomingEffects(card,deck),evidence=[],warnings=[];
 const other=deck.filter(c=>c.id!==card.id),response=effectResponse(card,deck);
 const conflict=effectConflict(card,deck);if(conflict)warnings.push(conflict);
 if(response?.kind==='missing')warnings.push({code:'engine-missing-response-cost',...response});
 if(response?.kind==='situational')warnings.push({code:'engine-situational-response',...response});
 const outs=edges.map(e=>({...e,targets:effectTargets(card,other,e)})),synchros=synchro&&outs.some(e=>e.material)?egNominalSynchros(card,deck):[];
 const printed=egText(card);
 // Independent branches matter: a family exchange/recovery is not made
 // useless by a missing Fusion or search target, but neither does a family
 // label make a missing target live. Battle Phase exchange isn't a T1 starter.
 for(const e of outs.filter(x=>x.kind==='summon'&&x.targets.length&&x.predicate.name)){
  const discard=/discard this card;\s*$/.test(e.activationClause||'')&&/^(?:hand|gy|graveyard|gy or banishment|graveyard or banishment)$/.test(e.zone);
  const exchange=/at the (?:start|end) of the battle phase: you can return this card to the hand, and if you do,\s*$/.test(e.activationClause||'')&&/^(?:hand|hand or gy|hand or graveyard)$/.test(e.zone);
  if(discard)evidence.push({code:'engine-family-discard-extension',role:/gy|graveyard/.test(e.zone)?'recover':'extend',points:Math.min(6,3+e.targets.length),cardIds:e.targets.map(c=>c.id),targetCount:e.targets.length,premise:'Discard effect/cost as printed; valid selected family targets in '+e.zone+'; zone and timing conditional',conditional:true});
  if(exchange)evidence.push({code:'engine-family-battle-exchange',role:'extend',points:Math.min(5,2+e.targets.length),cardIds:e.targets.map(c=>c.id),targetCount:e.targets.length,premise:'Battle Phase only: returns this card before summoning a matching family target',conditional:true});
 }
 // Milling is probabilistic. Require an actual selected GY resource, not
 // a generic family or the unsupported claim that the mill finds it.
 if(/(?:you can )?send the top [1-9] cards? of your deck to (?:the |your )?(?:gy|graveyard)/.test(printed)){
  const targets=egUnique(other.filter(c=>/if this card is in your (?:gy|graveyard).{0,180}special summon this card|(?:if|when) this card is sent to (?:the |your )?(?:gy|graveyard): (?:you can )?special summon/.test(egText(c))));
  if(targets.length)evidence.push({code:'engine-mill-setup',role:'extend',points:Math.min(6,3+targets.length),cardIds:targets.map(c=>c.id),premise:'Random mill may enable selected GY resource; no guaranteed hit',conditional:true});
 }
 for(const e of outs){
  if(e.optional)continue;
  if(e.targets.length&&e.material&&synchros.length){
   evidence.push({code:'engine-material-followup',points:9,role:'extend',cardIds:e.targets.slice(0,8).map(c=>c.id),premise:e.premise,synchroIds:synchros.slice(0,6).map(c=>c.id),conditional:true});
  }
  if(e.targets.length&&e.handCost&&e.kind==='summon'&&e.zone.includes('deck')&&other.filter(egMain).length>=4){
   evidence.push({code:'engine-cost-access',points:e.targets.length>=2?9:5,role:'access',cardIds:e.targets.slice(0,8).map(c=>c.id),targetCount:e.targets.length,premise:e.premise,conditional:true});
  }
  if(e.targets.length&&e.gyTrigger&&e.kind==='search'){
   const setup=other.filter(c=>/discard [12] cards?|send 1 [^.;]{1,60}from your (?:hand|deck) to (?:the |your )?(?:gy|graveyard)|send the top card of your deck to the (?:gy|graveyard)/.test(egText(c)));
   const normal=e.targets.filter(c=>egType(c)&16);
   if(setup.length){const followup=normal.length&&/if you added a normal monster, you can special summon it/.test(egText(card));evidence.push({code:followup?'engine-gy-payoff':'engine-gy-search',points:followup?9:5,role:'extend',cardIds:e.targets.slice(0,8).map(c=>c.id),targetCount:e.targets.length,setupIds:setup.slice(0,8).map(c=>c.id),premise:'sent-to-gy',conditional:true});}
  }
  if(e.targets.length&&e.battle){
   evidence.push({code:'engine-battle-recruiter',points:3,role:'extend',cardIds:e.targets.slice(0,8).map(c=>c.id),premise:e.premise,conditional:true});
  }
 }
 // A Tuner exchange requires a controlled Tuner and a distinct-Level
 // family target remaining in Deck. It is not generic summon access.
 for(const e of outs.filter(x=>x.kind==='summon'&&x.zone==='deck'&&x.predicate.name&&/tribute 1 tuner monster;\s*$/.test(x.activationClause||''))){
  if(!/from your deck with a different level than the tributed monster had on the field/.test(printed))continue;
  const tuners=egUnique(other.filter(c=>egMain(c)&&(egType(c)&4096)));
  const paths=tuners.flatMap(tuner=>e.targets.filter(target=>egLevel(tuner)>0&&egLevel(target)>0&&egLevel(tuner)!==egLevel(target)).map(target=>({tunerId:tuner.id,targetId:target.id})));
  if(paths.length)evidence.push({code:'engine-tuner-exchange',role:'extend',points:7,cardIds:[...new Set(paths.flatMap(p=>[p.tunerId,p.targetId]))],paths,premise:'Tribute controlled Tuner; valid family Deck target of a different Level; field and Deck availability conditional',conditional:true});
 }
 // Normal-Summon hand extensions are real access even with no Deck
 // recruiter; preserve this role in full-deck marginal comparisons.
 for(const e of outs.filter(x=>x.kind==='summon'&&x.zone==='hand'&&x.premise==='normal-summon'&&x.targets.length)){
  const routes=egUnique(deck.filter(c=>egType(c)&8192)).flatMap(boss=>e.targets.filter(t=>directSynchroHint(boss,[card,t]).code==='materials-proxy').map(t=>({bossId:boss.id,partnerId:t.id})));
  if(e.targets.length>=2||routes.length)evidence.push({code:'engine-normal-hand-extension',role:'extend',points:Math.min(7,4+e.targets.length),cardIds:e.targets.map(c=>c.id),targetCount:e.targets.length,routes,premise:'Normal Summon plus another matching monster in hand; no extra Normal Summon',conditional:true});
 }
 if(other.length>=8&&outs.some(e=>e.battle&&e.kind==='summon')&&!outs.some(e=>e.targets.length))warnings.push({code:'engine-missing-recruit-target'});
 const namedRecovery=outs.filter(e=>e.kind==='summon'&&/^(?:gy|graveyard)$/.test(e.zone)&&e.predicate.name);
 if(other.length>=8&&namedRecovery.length&&!namedRecovery.some(e=>e.targets.length))warnings.push({code:'engine-missing-recovery-target'});
 else if(namedRecovery.length&&namedRecovery.every(e=>e.targets.length<=1))warnings.push({code:'engine-thin-recovery'});
 const banishSelf=/must first be special summoned \(from your hand\) by banishing 1 "([^"]+)" monster from your (?:gy|graveyard)/.exec(egText(card));
 if(banishSelf){const targets=other.filter(c=>egMain(c)&&egFamily(c,banishSelf[1]));if(targets.length>=2)evidence.push({code:'engine-banish-extender',points:7,role:'extend',cardIds:egUnique(targets).slice(0,8).map(c=>c.id),targetCount:egUnique(targets).length,premise:'banish-family-from-gy',conditional:true});}
 // Spell Counter payoff: exact target + actual spell support, never printed
 // archetype labels by themselves. Enemy spells can also charge it, so low
 // own spell density is not impossible; it is merely unverified as an engine.
 const spellCounter=/tribute this card with (\d+) spell counters on it; special summon 1 "([^"]+)" from your hand, deck, or (?:gy|graveyard)/.exec(egText(card));
 if(spellCounter&&/each time a spell card is activated/.test(egText(card))){
  const targets=egUnique(other.filter(c=>egName(c)===spellCounter[2]&&egCanSpecial(c)));
  const spells=other.filter(c=>egType(c)&2),needed=Number(spellCounter[1]);
  if(targets.length&&spells.length>=needed){
   evidence.push({code:'engine-spell-counter-access',points:6,role:'access',cardIds:targets.map(c=>c.id),targetCount:targets.length,setupIds:egUnique(spells).slice(0,8).map(c=>c.id),premise:'resolved-spells-and-tribute',spellCopies:spells.length,countersNeeded:needed,conditional:true});
  }
 }
 const independent=incoming.filter(e=>e.independent&&e.zone.includes('deck')&&!e.optional);
 const summon=independent.filter(e=>e.kind==='summon'),search=independent.filter(e=>e.kind==='search');
 // A searched high-level monster still needs a summon route; a self-recruiter
 // proves Deck access, not an already-resolved activation or valid board.
 if(egMain(card)&&egLevel(card)>=5&&summon.length){
  const accessIds=[...new Set([...summon,...search].map(e=>e.providerId))];
  evidence.push({code:'engine-reachable-payoff',role:'payoff',points:response?.kind==='conditional'?13:7,cardIds:accessIds,targetCount:accessIds.length,conditional:true,paths:[...summon,...search].map(e=>({providerId:e.providerId,kind:e.kind,premise:e.premise}))});
  if(response?.kind==='conditional')evidence.push({code:'engine-payoff-interaction',role:'interact',points:5,cardIds:response.cardIds,targetCount:response.targetCount,conditional:true});
 }
 return {evidence,warnings,incoming,outs,response};
}

// Generated structural facts, not raw Lua. 0 MDPro reference, 1 YGORD native, 2 AIO override.
const LUA_FACTS={"10000":[1,8225],"10000000":[1,43271],"10000010":[1,16646],"10000020":[1,35109],"10000030":[0,57462],"10000040":[0,37],"10000080":[0,41071],"10000090":[0,297087],"10002346":[0,4],"10004783":[0,606221,[["DECK",1,4148]]],"10007434":[0,909374,[["DECK",1,491]]],"10012614":[1,65537],"10019086":[0,563221,[["GRAVE",3,333]]],"10024317":[0,573837,[["DECK",1,225]]],"10026986":[0,549127],"10028593":[0,77],"1003028":[0,32801],"10032958":[0,21],"10035717":[1,114695],"1003840":[0,581711,[["DECK",1,4119]]],"10040267":[0,295071],"10045474":[0,82437],"1005587":[0,260],"10060427":[0,581943,[["GRAVE",1,29]]],"1006081":[0,573444],"10065487":[0,49156],"10069180":[1,773],"10071151":[0,581943],"10080320":[1,4],"10086952":[0,360639],"10097168":[0,82181],"10110717":[0,16477],"10113611":[0,557157],"10117149":[0,573781,[["GRAVE",1,171]]],"10118318":[0,78],"10125011":[0,639092],"10131855":[0,639141],"10132124":[0,117],"10136446":[0,639007,[["GRAVE",1,239]]],"10140443":[0,49237],"10158145":[0,49237],"10163855":[0,32861],"10178757":[0,524365],"10182251":[0,573557,[["GRAVE",1,247]]],"10186633":[0,820318],"10189126":[1,1029],"10194329":[0,524389],"10204849":[0,114773],"10209545":[1,101],"10218411":[0,70],"10236520":[0,37],"102380":[1,32775],"10239627":[0,41102],"10248192":[1,6],"10248389":[0,1],"10266279":[0,566783,[["GRAVE",1,462]]],"10275411":[0,49237],"10282757":[0,4],"10286023":[0,312341],"10300821":[0,559933],"10307853":[0,98317],"10312660":[0,557133],"10321588":[0,32908],"1033312":[0,34972],"10333641":[0,254007],"1035143":[0,57535],"10352095":[1,1],"10365322":[0,16661],"1036974":[0,16390],"10375182":[1,5],"10383554":[0,49414],"10389142":[0,41031],"10389794":[0,260],"10406322":[0,57487],"1041278":[0,188502],"10424147":[0,548982,[["MZONE",1,4316]]],"10426067":[0,835807,[["DECK",1,239]]],"10441498":[0,49333],"10443957":[0,58119],"10449150":[0,135237],"1045143":[0,524404],"10456559":[1,157],"1047075":[0,34956],"10474647":[0,101],"10485110":[1,10279],"10489311":[0,1037],"10493654":[0,33839],"10497636":[0,557573,[["MZONE",1,351]]],"1050186":[0,559116,[["DECK",1,156]]],"1050355":[0,557103,[["MZONE",1,305]]],"10505300":[0,40995],"1050684":[0,524428,[["DECK",1,36]]],"10509340":[1,1],"10515412":[0,49429],"10526791":[0,0],"10529441":[0,65797],"10530913":[0,573693,[["GRAVE",1,144]]],"10532969":[0,16645],"10537981":[0,16405],"10547580":[0,573837],"10552026":[0,557845],"10560119":[0,950357],"10584050":[0,557573,[["MZONE",1,341]]],"10591919":[0,557157,[["HAND",1,38]]],"10602628":[0,567391,[["DECK",1,51]]],"10604644":[0,647799],"10611873":[0,58479],"1061200":[0,557197,[["DECK",1,263]]],"10612222":[0,573605,[["HAND",1,179]]],"10613952":[0,647511,[["GRAVE",1,4218],["GRAVE",1,8314]]],"10632284":[0,49220],"10642488":[0,163957],"10651797":[0,773],"10666000":[0,59671],"10667321":[0,100],"10669138":[0,170261],"10673071":[0,561789],"10678778":[0,192774],"10691144":[0,49],"10698416":[0,573661,[["GRAVE",1,260]]],"10705656":[0,32868],"10712320":[0,638980,[["SZONE",1,48]]],"10719350":[0,65572],"10723472":[0,33013],"10731333":[0,524293],"10732060":[0,835671,[["MZONE",1,255]]],"10736540":[0,933973,[["GRAVE",1,4218],["MZONE",1,4218]]],"1073952":[0,9222],"10753491":[0,32845],"10755153":[1,90375],"10755984":[0,57623],"10759529":[0,532623,[["DECK",1,12296]]],"10774240":[0,557981],"10780049":[0,540748,[["DECK",1,396],["MZONE",1,396]]],"10789972":[0,53268],"10793085":[0,582285],"10796448":[0,270423],"10802915":[0,108],"10804018":[0,33973],"10805153":[0,835733,[["MZONE",1,296]]],"10807219":[0,164029],"10808715":[0,565502,[["GRAVE",1,8]]],"10809984":[1,37],"10813327":[0,77],"10817524":[0,0],"1082946":[1,4],"10833828":[0,622693,[["HAND",1,4271]]],"10851853":[0,181349],"10852583":[0,33029],"10860121":[0,565359,[["DECK",1,136]]],"10875327":[0,269],"10877309":[0,835702,[["HAND",1,294],["MZONE",1,294]]],"10884847":[0,631031,[["GRAVE",1,491]]],"10920352":[0,0],"10925955":[0,65549],"10928224":[0,557173],"10938846":[0,639405,[["DECK",1,52]]],"109401":[0,188518],"10960419":[0,118789],"10963799":[0,4],"10966439":[0,753917,[["GRAVE",1,458]]],"10971759":[0,319574],"10979723":[1,524288],"11012887":[0,524365,[["DECK",1,34]]],"11020863":[0,51581],"11021521":[1,1],"11024707":[0,49277],"1102515":[1,1045],"11035075":[0,100439],"11039171":[0,0],"11047543":[0,149572],"11050415":[0,68],"11052544":[0,524548],"11067666":[0,147457],"11069680":[0,581887,[["DECK",1,4119]]],"11074235":[0,163957],"11082056":[0,98420],"11102908":[0,524293],"11109820":[0,542804],"11110218":[0,186388],"11110587":[0,13],"11125718":[0,0],"111280":[0,21],"11132674":[0,573837],"11136371":[0,630807,[["GRAVE",1,4148]]],"11155484":[0,885567],"11159464":[0,3109],"11161666":[0,639196,[["DECK",1,397]]],"11163040":[0,647679,[["DECK",1,211],["MZONE",1,211]]],"11167052":[0,631039,[["DECK",1,16397]]],"1118137":[0,81925],"11193246":[0,557197,[["DECK",1,223]]],"1122030":[0,639116],"11221418":[0,577749,[["MZONE",1,136]]],"11224103":[1,111],"11224934":[0,5],"11228035":[0,16405],"11232355":[0,114951],"11234702":[0,835670,[["GRAVE",1,39],["MZONE",1,39]]],"11248645":[0,827615,[["DECK",2,69],["GRAVE",1,69]]],"11260714":[0,16469],"11264180":[0,540933,[["MZONE",1,39]]],"11270236":[0,577556],"1127737":[0,32773],"11287364":[0,16405],"11302671":[0,32877],"11317977":[0,532671,[["GRAVE",1,223]]],"11321089":[0,34101],"11324436":[1,1061],"11327848":[0,16405],"11333460":[0,1135],"11335209":[0,820245],"11366199":[0,8310],"11373345":[0,263],"11375683":[0,559357],"11384280":[1,8198],"11390349":[0,573444],"11398059":[0,41102],"11398951":[0,524404],"11411223":[0,44086],"11426487":[0,311607],"1142880":[0,57462],"11429811":[0,516],"11434258":[0,50228],"11439455":[0,573517,[["DECK",1,223],["MZONE",1,223]]],"11441009":[0,567063],"11443677":[0,16405],"11448373":[1,12],"11449436":[0,295],"11458071":[0,53303],"11460577":[0,1],"11464648":[0,714943],"11471117":[0,86021],"11475049":[0,589893],"11481610":[0,566374],"11489642":[0,312607],"1149109":[0,98317],"114932":[0,40966],"11493868":[0,647238,[["MZONE",1,155]]],"11496832":[0,835735,[["MZONE",1,82]]],"11501629":[0,106503],"11502550":[0,0],"11508758":[0,16389],"11510448":[0,581654,[["GRAVE",1,241]]],"1151281":[0,34925],"11516241":[0,581895],"11522479":[0,557277,[["GRAVE",1,409],["GRAVE",1,4228]]],"11522979":[0,57607],"1154611":[0,444501],"11548522":[1,4],"11556339":[0,524549,[["MZONE",1,181]]],"1157683":[0,647446,[["MZONE",1,16531]]],"11587414":[0,100508],"11590299":[0,32924],"11593137":[0,4615],"11596936":[0,294],"11609969":[0,573837,[["DECK",1,174]]],"11613567":[0,540677],"11637481":[0,557293,[["DECK",1,178],["HAND",1,178],["MZONE",1,178]]],"1164211":[0,98543],"11642993":[0,643101,[["MZONE",1,342]]],"11646785":[0,581671],"11654067":[0,559196],"11662742":[0,261],"11674673":[0,57567],"11677278":[0,557157],"11678191":[1,98309],"11682713":[0,141],"11685347":[0,5],"11688916":[0,573597,[["DECK",1,354]]],"11699941":[0,639061,[["GRAVE",1,17]]],"11705261":[0,590855],"11711438":[0,639213,[["DECK",1,311],["HAND",1,311]]],"11722335":[0,526349,[["DECK",1,62]]],"11738489":[0,49476],"1174075":[0,568079,[["DECK",1,340]]],"11741041":[0,73991],"11743119":[1,114693],"11747708":[0,303190],"11755663":[0,827511],"11759079":[0,557549,[["DECK",1,335],["MZONE",1,335]]],"11760174":[1,6],"11765832":[0,33796],"11790356":[0,639061,[["GRAVE",1,214],["MZONE",1,215]]],"11801343":[0,49388],"11802691":[0,903294],"11808215":[0,32908],"11813722":[0,524289,[["MZONE",1,42]]],"11819473":[0,819390,[["HAND",1,5]]],"11819616":[1,25351],"11825276":[0,557133,[["DECK",1,43]]],"11827244":[2,36880],"11830996":[0,1031],"11834972":[0,532499,[["GRAVE",1,57]]],"11845050":[0,426205],"11851647":[0,40967],"11852093":[0,770164],"1186447":[0,582127],"11868731":[0,524429,[["DECK",1,113]]],"11868825":[1,4],"1187243":[0,909567,[["DECK",1,16]]],"11876803":[0,557309],"11877465":[0,16405],"11881272":[0,647215],"11895663":[0,573935,[["DECK",1,479]]],"11901678":[1,0],"11908584":[0,106622],"11911336":[0,950527],"11913700":[0,16453],"11925569":[0,101],"11954712":[0,36869],"11958188":[0,532791],"11961740":[1,102415],"11962031":[0,819615,[["DECK",1,281]]],"11969228":[0,557293],"11975962":[0,28678],"1197847":[0,114813],"1200843":[1,65536],"12014404":[0,40966],"12015000":[0,295070],"12018201":[0,33141],"12021072":[0,65537],"12023931":[0,49237],"12058741":[0,565359],"12061457":[0,442709],"12067160":[0,5],"12071500":[2,4144],"12076263":[0,32768],"12079734":[0,82973],"12081875":[0,704533],"12097275":[0,573581,[["DECK",1,252]]],"12117532":[0,115205],"12148078":[0,565358],"12152769":[0,524461],"12157563":[0,294935],"12160911":[1,37],"12163590":[2,688374],"12171659":[0,8367],"12172567":[0,49157],"12174035":[1,67621],"12181376":[1,65540],"1218214":[0,904374,[["GRAVE",1,227],["HAND",1,227]]],"12183332":[1,98306],"12196873":[0,708693],"12197223":[0,32997],"12197543":[0,289],"12206212":[1,0],"12210097":[0,639004,[["GRAVE",4,451]]],"12213463":[0,559229],"12215894":[0,566326,[["HAND",1,171]]],"12216615":[0,277],"12219047":[0,57863],"12235475":[0,8227],"12247206":[0,125],"1224927":[1,261],"1225009":[0,558317,[["DECK",1,382]]],"122520":[0,565607,[["MZONE",1,159]]],"12253117":[1,65541],"12255007":[0,565251],"12262393":[0,567422,[["DECK",1,8294],["GRAVE",3,8294]]],"12266229":[0,33535],"12275533":[0,32869],"12289247":[0,565631],"12292422":[0,34878],"12296376":[0,0],"12298909":[0,8999],"12299841":[0,32768],"12307878":[0,0],"12324546":[0,540676],"12332865":[0,32869],"12338068":[0,33],"12369277":[0,573596,[["DECK",1,220],["GRAVE",1,220]]],"123709":[0,182405],"12375297":[0,573661,[["DECK",1,472]]],"12381100":[0,525141],"12385638":[0,851998],"12397569":[0,559229,[["DECK",1,420]]],"12398280":[0,5],"12408276":[0,566119,[["HAND",1,210]]],"12421694":[0,540677],"12423762":[0,8295],"12435193":[0,40997],"12444060":[0,573775,[["DECK",1,151]]],"12450071":[0,32869],"12451640":[0,41103],"12467005":[0,16516],"12469386":[0,262229],"12470447":[1,65541],"12472242":[1,0],"1248895":[1,16684],"1249315":[0,57526],"12496261":[0,638996,[["GRAVE",1,41],["MZONE",1,41]]],"12500059":[0,41071],"12501230":[0,41255],"12503902":[1,81925],"12508268":[0,573445,[["MZONE",1,8319]]],"12510878":[0,1061],"12524259":[0,114732],"12525049":[0,581758,[["DECK",1,4198],["GRAVE",1,4198]]],"12527118":[0,57351],"12533811":[0,24583],"12538374":[0,294997],"12541409":[0,557605,[["MZONE",1,11]]],"12555008":[0,837655],"12571621":[0,575741,[["DECK",1,334]]],"12580477":[1,260],"1259814":[0,114692],"1259915":[0,884925,[["HAND",1,4420]]],"12600382":[1,32785],"12607053":[1,0],"12612470":[0,98309],"12615446":[0,57879],"126218":[1,5],"12624008":[0,277],"12632096":[0,40967],"1264319":[0,794838,[["GRAVE",1,4167]]],"12644061":[0,532511,[["DECK",1,4148]]],"12652643":[0,16469],"12670770":[0,233551],"12678601":[0,575613,[["GRAVE",1,267]]],"12678870":[0,680006,[["REMOVED",1,4277],["REMOVED",1,8373]]],"12682213":[0,775],"12686296":[0,532717],"12694768":[0,21],"1269512":[0,41511],"12697630":[0,98629],"12735388":[0,81925],"12743620":[0,184340],"1274455":[0,581750,[["GRAVE",1,210],["HAND",1,210]]],"12744567":[0,49237],"12755462":[0,524289],"12760674":[0,81925],"12766474":[0,57590],"1278431":[0,41199],"12800564":[0,99109],"12800777":[1,57397],"12801833":[0,565366],"1280391":[0,98444],"12804701":[0,966742,[["GRAVE",1,201],["MZONE",1,201]]],"1281505":[0,81927],"12817939":[0,8303],"12822541":[0,573588,[["GRAVE",1,175]]],"12836042":[0,24583],"128454":[0,835734],"12863633":[0,20484],"1287123":[0,8999],"12877076":[0,624894,[["HAND",1,8244],["MZONE",1,8244]]],"12888461":[0,163940],"12890860":[0,28735],"12908094":[0,557172],"12923641":[1,98309],"12927849":[0,606453,[["GRAVE",1,4222],["MZONE",1,4223],["SZONE",1,4222]]],"12930501":[0,385143],"12931061":[0,557246],"12940613":[0,540693,[["GRAVE",1,113],["MZONE",1,113]]],"12948099":[0,1029],"12950294":[0,557293],"1295111":[0,573447],"12953226":[1,260],"12954226":[0,49205],"1295442":[0,770165,[["MZONE",1,364]]],"12958919":[0,557127],"12965761":[1,65605],"12975671":[0,41135],"12977245":[0,524292],"12980373":[0,524389,[["HAND",1,113]]],"12986778":[0,525319],"12986807":[0,534581,[["GRAVE",1,57]]],"12989604":[0,32836],"13002461":[0,581654,[["GRAVE",1,4206]]],"13014905":[0,32837],"13021682":[0,311414],"13023431":[0,163925],"13026402":[1,775],"13030280":[0,45079],"13032689":[0,90117],"13035077":[0,557484,[["DECK",1,249]]],"13046291":[0,319614],"13048472":[0,32924],"13070280":[0,557172],"13073850":[0,540805],"13076804":[0,688197],"13090893":[0,303479],"13093792":[0,313373],"13108445":[0,49285],"13117073":[0,41143],"131182":[0,49477],"13143275":[0,180308],"1315120":[0,819389,[["DECK",1,39]]],"13166204":[0,525061],"13166648":[0,32837],"13171876":[0,557300],"13173832":[0,49303],"13179234":[0,819647,[["DECK",1,381]]],"13183454":[0,24582],"13203964":[0,277],"13204145":[0,837887,[["HAND",1,439]]],"13210191":[0,260],"13215230":[1,16645],"13220032":[0,4],"1322368":[0,557148],"13224603":[0,32805],"132308":[0,565879,[["MZONE",1,321]]],"13234975":[0,303319],"13235258":[0,81927],"13241004":[0,558197,[["HAND",1,169]]],"13243124":[0,32869],"13247801":[0,114837],"13250922":[0,49447],"13256226":[0,557293,[["DECK",1,12296]]],"13258285":[0,557127],"13289758":[0,1],"13291886":[0,639045,[["MZONE",1,381]]],"13293158":[0,65797],"1329620":[0,707245,[["REMOVED",1,385]]],"13298352":[0,585782],"13301895":[0,33797],"13302026":[0,49237],"13313278":[0,101],"13314457":[0,1],"13316346":[0,524289],"13317419":[0,123143],"13331639":[0,557389],"13332685":[0,557310,[["DECK",1,451]]],"13361027":[0,581718],"13364097":[0,1032479],"13379114":[0,639661,[["DECK",1,69],["MZONE",1,69]]],"13382806":[0,57462],"13386407":[0,557180],"13386503":[1,69],"13391185":[0,639157,[["GRAVE",1,4218]]],"1340142":[0,557829],"13408726":[0,708613],"13409151":[1,16388],"13438207":[0,21],"1344018":[0,639236],"13452889":[0,8263],"13455674":[0,151637],"13455953":[0,540853],"13474291":[0,573493,[["GRAVE",1,24]]],"13478040":[0,24838],"1347977":[1,16524],"13482075":[0,41751],"13482262":[0,573805],"13486638":[0,566023],"13492423":[0,108],"13504844":[0,540757],"13510157":[0,819317,[["MZONE",1,420]]],"13513663":[0,254039],"13518809":[0,37],"13521194":[0,262263],"13522325":[1,8245],"13529466":[0,5],"13532663":[1,4],"13533678":[0,557229,[["DECK",1,384]]],"13536606":[0,49220],"1353770":[0,98405],"13556444":[0,32853],"135598":[0,157],"13567610":[0,32829],"1357146":[0,794710,[["GRAVE",1,18]]],"13574687":[0,49412],"13582837":[0,33829],"13597785":[0,557229,[["DECK",1,472]]],"13599884":[1,33025],"13604200":[1,109],"13611090":[0,540677,[["MZONE",1,208]]],"1362589":[0,1],"13626450":[1,8486],"13629812":[0,225287],"13647631":[0,57701],"13650422":[0,41135],"13662809":[0,541069,[["MZONE",1,4332]]],"13683298":[0,279],"13685271":[0,261],"13694209":[0,573685,[["GRAVE",1,325],["MZONE",1,325]]],"13708425":[0,1],"13708888":[0,49157],"1371589":[0,5],"13722870":[1,125],"1372887":[0,33817],"13735899":[0,184325],"13744068":[0,49509],"13756293":[1,32868],"13758665":[0,98305],"13760677":[0,16533],"13761956":[0,24614],"13764602":[0,573661,[["MZONE",1,335]]],"13764881":[0,524365,[["DECK",1,87]]],"13803864":[1,85],"13821299":[0,37],"13836592":[0,16533],"13839120":[1,140],"13846680":[0,277],"13851202":[0,573444],"13857930":[0,1029],"13890468":[0,581798,[["HAND",1,181]]],"13893596":[0,526397],"13903402":[0,557196],"13923256":[0,575893,[["GRAVE",1,311]]],"13927359":[0,967319,[["MZONE",1,186]]],"13935001":[0,903295,[["DECK",1,223]]],"13944422":[1,5],"13945283":[1,133],"13955608":[1,69],"13959634":[0,32821],"13965201":[0,565375],"13972452":[0,24582],"13974207":[0,65541],"13995824":[0,5],"13997673":[0,533542,[["HAND",1,29]]],"14001430":[0,557117],"14005031":[0,114693],"14017402":[0,53268],"14025912":[0,573524,[["GRAVE",1,306]]],"14047624":[0,565270,[["GRAVE",1,57]]],"14055212":[0,34844],"14057297":[0,33837],"14087893":[1,16388],"14088859":[0,262268],"14089428":[0,69],"14094090":[0,827511,[["HAND",1,4303]]],"1409474":[0,32892],"1410324":[0,557309,[["MZONE",1,251]]],"14105623":[0,557181],"14108995":[0,98308],"1412158":[1,69],"14124483":[0,581671,[["HAND",1,8]]],"14141448":[1,8229],"14146794":[0,827443],"14148099":[1,261],"14152693":[0,707701,[["HAND",1,223]]],"14152862":[0,41735],"14154221":[0,114949],"14166715":[0,524320],"14169843":[0,49253],"14198496":[0,41990],"14212201":[0,524396],"14220547":[0,116741],"14225239":[0,65537],"14235211":[0,81956],"14255590":[0,32789],"14258627":[0,41013],"14261867":[1,5],"1426714":[0,41031],"14283055":[0,835710],"14289852":[0,32780],"14291024":[1,33],"14301396":[0,385047],"14306092":[0,40967],"14307929":[0,188663],"14309486":[0,41767],"14315573":[1,16389],"14318794":[1,65541],"14342283":[0,65541],"1434352":[1,16],"14344682":[0,49156],"14357527":[0,180325],"1435851":[1,0],"14365823":[0,5],"14386013":[0,828607],"14391625":[0,704636],"14391920":[1,4125],"14393464":[0,647431,[["MZONE",1,306]]],"14418464":[0,639045],"14425515":[0,295039],"14430063":[0,5],"14442329":[0,565503],"14457896":[0,114789],"14462257":[0,278677],"14463695":[0,540756,[["GRAVE",1,4339]]],"14464864":[0,524428,[["DECK",1,66]]],"14466224":[0,114741],"14469229":[0,565286],"14470845":[0,786527],"14472500":[0,157],"14478717":[0,641029,[["MZONE",1,380]]],"14504454":[0,581887,[["GRAVE",1,372]]],"14505685":[0,49189],"14506878":[0,16532],"14507213":[0,16390],"14509651":[0,508021],"14512825":[0,4],"14513016":[0,36],"14513273":[0,559613],"14517422":[0,557140,[["GRAVE",1,239]]],"14529511":[0,838047],"14532163":[0,33029],"14536035":[0,43055],"14541657":[0,557197,[["DECK",1,43]]],"14550855":[0,526380,[["DECK",1,11]]],"14553285":[0,24919],"14554127":[1,163926],"14556954":[0,8711],"14558127":[0,44655],"14568951":[0,582182,[["HAND",1,43],["HAND",1,97]]],"14577226":[0,573557,[["GRAVE",1,240],["MZONE",1,240]]],"14602126":[0,49156],"14604710":[2,49261],"14613029":[0,540933,[["MZONE",2,38]]],"14618326":[1,82180],"14624296":[0,639076,[["MZONE",1,154]]],"14625090":[0,639125,[["GRAVE",1,307],["MZONE",2,307]]],"1463589":[0,623117,[["MZONE",1,477]]],"14644902":[1,32837],"146746":[2,319607],"14677495":[0,557181,[["DECK",1,24642]]],"14702066":[0,8198],"14729426":[0,32772],"14730606":[0,66565],"14731897":[1,16389],"14732294":[0,565503],"14733538":[0,557132],"14735698":[0,827551,[["DECK",1,180],["GRAVE",1,180]]],"14745409":[0,638981,[["MZONE",1,4218]]],"1474910":[0,9222],"1475311":[2,5156],"14756848":[0,598335],"14759024":[0,524428,[["DECK",1,83]]],"14761450":[0,573541],"14763299":[0,524413,[["DECK",1,155]]],"14771222":[0,34829],"14772491":[0,540773,[["HAND",1,31]]],"14778250":[1,8229],"14785765":[0,303190],"14799437":[0,570167],"14812471":[0,819357],"14812659":[0,49156],"14816688":[0,312447],"14816857":[0,565470,[["DECK",1,333]]],"1482001":[0,2],"14821890":[0,49476],"14824019":[0,524428],"14839621":[0,65669],"1487805":[0,41135],"14878871":[1,41039],"14882493":[0,57534],"14883228":[0,16645],"14886190":[0,624716,[["DECK",1,4430]]],"14886469":[0,32885],"1490690":[0,753781],"14920218":[0,573589],"14934922":[0,581924,[["MZONE",1,281]]],"14936691":[0,573444,[["MZONE",1,62]]],"14943837":[0,16468],"14957440":[0,32773],"14959144":[0,557293],"14965712":[0,33021],"14970113":[0,557061],"14972952":[0,952095,[["MZONE",1,419]]],"1498130":[0,540673],"14983497":[0,101],"1498449":[0,630911,[["DECK",1,457]]],"14989021":[0,32772],"15001619":[0,32893],"15001940":[0,573565,[["MZONE",1,406]]],"15005145":[0,622797,[["DECK",1,418]]],"15013468":[1,262197],"15028680":[0,4100],"15033525":[0,41079],"15052462":[1,0],"15066114":[0,33029],"15079028":[0,303263],"15083304":[0,33828],"15083728":[1,16644],"1508649":[0,566159,[["DECK",1,259]]],"15090429":[1,0],"15092394":[0,581975,[["GRAVE",1,186]]],"15094540":[0,782423,[["REMOVED",5,172]]],"15103313":[0,18436],"15123983":[0,434295],"15130912":[0,573509],"15141103":[0,557415],"15146890":[0,57639],"15150365":[1,37],"15155568":[0,807703],"1516510":[0,1],"15169262":[0,524305],"15171722":[0,34845],"15173384":[0,573557],"15175429":[0,33029],"15177750":[0,647294,[["GRAVE",1,201]]],"15180041":[0,557677],"15185344":[0,1029],"15187079":[0,57351],"15198996":[0,49253],"15216188":[0,606549],"15232745":[0,532487,[["MZONE",1,330]]],"15237615":[1,0],"15240238":[0,49668],"15248594":[0,573837,[["DECK",1,306]]],"15248873":[0,32781],"1525329":[1,5],"15256925":[0,69709],"15259703":[1,2],"15270885":[1,32769],"1527418":[0,565815,[["MZONE",1,276]]],"1528054":[0,114957],"15286412":[0,581895],"15291624":[0,61],"15294090":[0,524373],"15305240":[0,4],"15306543":[0,164061],"15308295":[0,639237,[["MZONE",1,4332]]],"15310033":[0,32801],"15313433":[0,548982],"15317640":[0,261],"15327215":[0,565367,[["GRAVE",1,4157]]],"1533292":[0,524428,[["DECK",1,4098]]],"15335853":[0,585751],"15341821":[1,68],"15381252":[0,41015],"15381421":[0,319678],"15383415":[1,16644],"15388353":[0,582847,[["GRAVE",1,407]]],"1539051":[0,525316],"15394083":[0,85],"15397015":[0,1],"15415552":[0,59415],"15419596":[0,1],"15443125":[0,557132,[["DECK",1,384]]],"15447747":[0,884823,[["GRAVE",1,288]]],"15449853":[0,114716],"15452043":[0,1],"15458892":[0,16549],"1546123":[1,0],"15462014":[0,67589],"15464375":[0,108591],"15471265":[0,24599],"15475415":[0,524389],"15495787":[0,117],"15502037":[0,565359,[["DECK",1,8294],["HAND",1,8294]]],"15520842":[0,573447],"15521027":[0,557245,[["GRAVE",1,38]]],"15543940":[0,557124],"15545291":[0,17669],"15552258":[1,1],"15555120":[0,548886,[["GRAVE",1,8214]]],"15561463":[0,24838],"1557341":[0,5],"15574615":[0,24695],"1557499":[1,0],"15576074":[0,540828,[["GRAVE",2,87]]],"15582767":[0,115972],"15590355":[0,622695,[["HAND",1,380]]],"15595052":[0,276],"15605085":[0,524293],"15609017":[0,549142,[["GRAVE",1,8214]]],"15610297":[0,65605],"1561110":[0,192631],"15613529":[0,49781],"15627227":[0,573685,[["GRAVE",1,258],["HAND",1,258]]],"15629801":[0,16452],"15635751":[0,758013],"15653824":[1,77],"15658249":[0,16388],"15661378":[0,45101],"15665977":[0,57879],"15667446":[0,16485],"1566817":[0,40978],"15684835":[0,114695],"15693423":[0,4133],"15710054":[0,573773],"15717011":[1,73847],"1571945":[1,16644],"15721123":[0,16485],"15721392":[0,557181],"15725501":[0,835990,[["MZONE",1,69]]],"15735108":[0,32805],"15744417":[0,33796],"15746348":[0,41199],"15754711":[0,573668,[["HAND",1,307],["MZONE",1,307]]],"15758127":[0,622839,[["GRAVE",1,355]]],"15767889":[0,49301],"15771991":[0,33005],"15778492":[0,43039],"15792576":[0,2189],"15800838":[1,36],"1580833":[0,524549],"15808381":[0,819615,[["DECK",1,309]]],"15839054":[0,524445,[["DECK",1,70]]],"15844566":[0,57863],"15845914":[0,49],"15848542":[0,581863,[["HAND",1,307]]],"15854426":[0,32845],"15862758":[0,8199],"1586457":[0,37],"15866454":[1,16516],"15871676":[0,524388,[["HAND",1,83]]],"15893860":[0,260],"15894048":[0,5],"15914410":[0,57350],"15935204":[0,29],"15936370":[0,16645],"15939229":[0,647447,[["GRAVE",1,174]]],"15939448":[0,5],"15941690":[0,524405],"15943341":[0,294943],"15947754":[0,98340],"1595137":[0,819421,[["DECK",1,477]]],"15951532":[0,4],"15960641":[1,1],"1596508":[0,8],"15967552":[0,32876],"15978426":[0,526476],"15981690":[0,295039],"15982593":[0,623796],"15983048":[0,573559,[["MZONE",1,357]]],"15989522":[0,49413],"16001119":[0,573549,[["MZONE",1,327]]],"16003979":[0,533615,[["DECK",1,4121],["HAND",1,4121]]],"16006416":[0,574037,[["GRAVE",1,175]]],"16008155":[0,1],"16020923":[0,573580,[["DECK",1,310],["MZONE",1,309]]],"16021142":[0,573477,[["MZONE",1,155]]],"16024176":[0,558181],"16037007":[0,25351],"16051717":[0,573701,[["MZONE",1,51]]],"16066654":[0,639220,[["GRAVE",1,463],["HAND",1,463]]],"16067089":[0,109],"1607603":[0,32860],"16110708":[0,57350],"16111820":[0,524405],"16114248":[0,0],"16135253":[1,85],"16146511":[0,49237],"16157341":[0,548903,[["MZONE",1,136]]],"16165939":[0,119165],"16169772":[0,557143],"16172067":[0,33541],"16178681":[0,33165],"16188701":[0,32908],"16191953":[0,33030],"16195942":[0,24582],"16197610":[0,532575],"16209941":[0,574582,[["GRAVE",1,286]]],"1621413":[0,58199],"16222645":[1,261],"16223761":[0,164213],"16226786":[1,16821],"16227556":[1,98339],"16227633":[0,819327],"16229315":[1,2054],"16237004":[0,188503],"16238373":[0,442527],"16240772":[0,49157],"16241441":[0,8303],"16246535":[0,180308],"16255173":[0,122982],"16255442":[1,180],"16259549":[0,49173],"16261341":[0,532735],"16268841":[1,5],"16269385":[0,557197],"16272453":[0,525573],"16278116":[0,81925],"16279989":[0,557197,[["DECK",1,141]]],"16304628":[0,16389],"16306932":[0,57855],"16308000":[0,638981,[["MZONE",1,75]]],"16310544":[0,557104],"16312943":[0,557294,[["DECK",1,380]]],"16313112":[0,565511],"16317140":[0,106751],"16327715":[0,557143],"16329071":[0,689212],"16360142":[0,49252],"16366810":[0,16405],"16366944":[0,524365,[["DECK",1,106]]],"1637760":[0,1797],"16387555":[0,36989],"16392422":[1,1029],"1639384":[0,57350],"16404809":[0,41095],"1641882":[1,0],"16428514":[0,573581,[["DECK",1,237]]],"16430187":[1,16389],"16433136":[0,639109],"16435215":[1,3109],"16437822":[0,16645],"1644289":[0,540813,[["DECK",1,48]]],"16449363":[0,32821],"16469012":[1,1],"164710":[0,262194],"16471775":[0,827583,[["DECK",2,355]]],"16474916":[0,557157,[["MZONE",1,370]]],"16475472":[1,131072],"16480084":[0,524445,[["DECK",1,12366]]],"16494704":[0,557172],"16507828":[1,0],"16509007":[0,573853],"16509093":[1,4],"16516630":[0,802839,[["MZONE",1,51]]],"16527176":[0,0],"16528181":[0,649263,[["DECK",1,413]]],"16550875":[0,540821,[["GRAVE",1,86]]],"16556849":[1,57622],"16589042":[1,33],"16598965":[0,33828],"16605586":[0,950365],"16616620":[0,524396,[["MZONE",1,30]]],"16617334":[0,548903],"1662004":[0,49236],"16625614":[1,5],"16632144":[0,16469],"16638212":[0,32805],"16643334":[0,712823,[["HAND",1,85]]],"1665819":[0,57454],"16674846":[0,17],"16678947":[0,16661],"16684346":[0,311351],"16691074":[0,565367],"16693254":[0,557068,[["DECK",1,58]]],"16693934":[0,706652],"1669772":[1,74022],"16699558":[0,189015],"16708652":[0,540677],"16719140":[0,827487,[["DECK",1,237]]],"16719802":[0,16388],"16720314":[0,33797],"16725505":[0,540676,[["MZONE",1,8214]]],"16734927":[0,33932],"16751086":[0,4],"16759958":[0,974967,[["GRAVE",1,201],["MZONE",1,201]]],"16762927":[1,73730],"16768387":[1,8],"16769305":[0,49221],"16780318":[0,820693,[["GRAVE",4,230]]],"16796157":[0,8350],"16802689":[0,558181],"16825874":[0,131105],"16828633":[0,557057,[["MZONE",1,2]]],"16832845":[0,135253],"1683982":[0,231501],"16849715":[0,589959],"1686814":[0,557125],"1688285":[0,696479,[["DECK",1,4234]]],"16886617":[0,49445],"16889337":[0,140],"168917":[0,770116,[["SZONE",1,48]]],"16893370":[0,49260],"1689516":[1,5],"16898077":[0,57639],"16906241":[0,524388,[["HAND",1,83]]],"16908882":[0,569487,[["DECK",1,374]]],"16909657":[0,85],"16922142":[0,557309],"16923472":[0,567334],"16926971":[0,704669,[["DECK",1,310]]],"16938770":[0,303447],"16940215":[0,533255],"16943770":[0,565335,[["GRAVE",1,4123]]],"16946849":[0,65537],"16947147":[0,101],"16955631":[0,582031,[["DECK",1,439]]],"16956455":[1,57638],"16958382":[0,696447,[["DECK",1,35]]],"16960120":[0,559356,[["DECK",1,307]]],"16960351":[0,106574],"16964437":[0,77],"16968936":[0,557245],"16970158":[1,517],"1697104":[0,33661],"16984449":[0,24663],"16990348":[0,540932,[["MZONE",1,4121]]],"17000165":[0,49493],"17008760":[0,98388],"17016131":[0,633895,[["MZONE",1,319]]],"17016362":[0,581711,[["DECK",1,198]]],"17020474":[0,782551],"17021204":[0,53],"17032740":[0,33157],"17045014":[0,16645],"17052477":[0,74790],"17063599":[0,49253],"17078030":[1,65542],"17080584":[0,844927],"17086528":[0,49157],"17092736":[1,12],"1710476":[0,524341],"1710647":[0,573485,[["DECK",1,484]]],"1712616":[0,828183,[["MZONE",1,368]]],"17129783":[0,36],"17132130":[0,557093],"17141718":[0,525413,[["HAND",1,230],["MZONE",1,230]]],"17151328":[0,320887],"17170970":[0,49373],"17178486":[0,1],"17183908":[0,574492,[["GRAVE",3,158]]],"17185260":[1,16389],"17188206":[0,575759,[["DECK",1,463]]],"17189532":[0,524429,[["DECK",2,107]]],"17189677":[0,10286],"17194258":[0,32956],"17197110":[0,975071],"17201174":[0,32868],"17201951":[0,32909],"17209452":[0,557247],"17214465":[1,0],"17217034":[0,17173],"17228908":[0,32877],"17236839":[0,32837],"17241370":[0,540692,[["GRAVE",1,58]]],"17241941":[0,180613],"17242022":[0,117],"17243896":[0,32773],"17255673":[0,532483],"17257342":[0,32821],"17259470":[0,57462],"17264592":[0,557173,[["MZONE",1,178]]],"17266660":[0,8999],"17269895":[0,163924],"17272964":[0,32877],"17285476":[0,524293],"17286057":[0,426101],"17313545":[0,5],"17315396":[0,41070],"17322533":[0,99365],"17328157":[0,821375,[["HAND",1,8214]]],"17330916":[0,557231,[["DECK",1,159]]],"17350692":[0,32885],"1735088":[0,581839,[["DECK",1,88],["MZONE",1,88]]],"17363041":[0,8303],"17375316":[1,38],"17377751":[0,524389,[["HAND",1,51]]],"17382973":[0,581791,[["DECK",1,288]]],"17390179":[0,0],"17393207":[0,8366],"17412721":[0,49237],"17415895":[0,32774],"17418744":[0,70],"17427333":[0,24838],"17444133":[1,0],"17449108":[1,217356],"17462320":[0,835743,[["DECK",1,410]]],"17465972":[0,933974,[["REMOVED",1,51]]],"17469113":[0,131127],"17473466":[0,565599,[["GRAVE",1,462]]],"17475251":[0,524301,[["DECK",1,124]]],"17484499":[1,19],"17490535":[0,21],"17494901":[0,540933,[["MZONE",1,84]]],"17502671":[0,802935,[["GRAVE",2,11]]],"17509503":[0,32868],"17521642":[0,5],"17530001":[0,32772],"17535764":[0,33260],"17536995":[0,524389,[["HAND",1,118]]],"17540705":[0,582839,[["GRAVE",1,159],["HAND",1,159]]],"17548456":[0,341],"17550376":[0,40995],"17559367":[0,294936],"17573739":[0,49189],"17589298":[0,16517],"17597059":[1,132],"1759808":[0,49229],"17601919":[0,98309],"17616743":[0,622716],"17621695":[0,573573],"17626381":[0,99333],"17639150":[0,540813,[["DECK",1,170]]],"176392":[0,524357],"17643265":[0,4],"1764972":[0,49237],"17649753":[0,32769],"17653779":[1,16389],"17655904":[1,263],"17663375":[0,557197,[["DECK",1,7]]],"17679043":[0,49413],"17688543":[0,49237],"17691568":[0,639237],"1769875":[0,313463],"17706537":[0,5],"17719582":[0,712951],"17720747":[0,1029],"17722185":[0,107015],"17725109":[0,950366],"17732278":[0,1029],"17739335":[0,49925],"17745969":[0,573676,[["MZONE",1,22]]],"17749468":[0,5],"17751597":[0,836567,[["GRAVE",1,349]]],"17760003":[0,60711],"17775525":[0,61750],"17782288":[0,630887,[["SZONE",1,482]]],"17787975":[0,81925],"17810268":[0,549127],"1781310":[1,1317],"17814387":[1,16389],"17825378":[0,21],"17827173":[0,704679,[["REMOVED",1,365]]],"17832359":[0,33949],"17841097":[0,17],"17841166":[0,4],"1784686":[0,573508,[["MZONE",1,4258]]],"17856505":[0,57487],"17857780":[0,49156],"17871506":[0,524293],"17874674":[0,122885],"17881964":[1,0],"17885118":[0,33261],"17888577":[0,313470],"17896384":[0,74759],"17932494":[0,0],"17943271":[0,567599,[["DECK",1,417]]],"17946349":[0,574037],"17947697":[0,368767],"17948378":[0,41991],"17954937":[0,320343],"17955766":[0,40998],"17956906":[0,573526],"17979378":[0,49287],"17985575":[1,4],"17988746":[0,101],"1799464":[0,32836],"17994645":[0,32769],"18000338":[0,1],"1801154":[1,16468],"18013090":[0,16389],"1802450":[0,126998],"18027138":[0,68],"18036057":[1,1029],"1804528":[1,289],"18046862":[0,639117,[["DECK",1,438]]],"18060565":[0,606220,[["DECK",1,41],["MZONE",1,41]]],"18063928":[0,100],"18078153":[0,49269],"18094166":[0,630894,[["DECK",1,20488],["HAND",1,8]]],"18096222":[0,81943],"18114794":[0,1],"18138630":[0,648502],"18144506":[1,260],"18158393":[0,836119,[["GRAVE",1,400]]],"18158397":[0,589829],"18161786":[1,4],"18165869":[0,581998,[["DECK",1,417],["HAND",1,417]]],"18168997":[0,573462,[["GRAVE",1,239]]],"18175965":[0,67709],"18176525":[0,557196,[["DECK",1,451]]],"18189187":[0,558309],"18190572":[1,16389],"18205590":[0,573516,[["DECK",1,156],["MZONE",1,156]]],"18210764":[0,180343],"18214905":[0,828223],"18235309":[0,98341],"18235577":[0,24614],"18236002":[0,557181],"18239909":[0,573772,[["DECK",1,199]]],"18249921":[0,903287,[["GRAVE",1,334]]],"18252559":[0,5],"1825445":[0,638981,[["MZONE",1,220]]],"1826676":[0,109],"18271561":[0,261],"18282103":[0,131173],"1828513":[0,581638,[["MZONE",1,4157]]],"18294799":[0,32879],"18300894":[0,102525],"18302224":[0,557133],"18313046":[0,581743,[["MZONE",1,369]]],"18318842":[1,57510],"18319762":[0,827519,[["DECK",1,47],["MZONE",1,47]]],"18321034":[0,819447],"18322364":[0,8271],"18325492":[1,32768],"18326736":[0,565319],"1833916":[0,827519,[["DECK",1,111],["HAND",1,111]]],"1834107":[0,65541],"1834753":[0,32846],"18372968":[0,261],"18377261":[0,557197,[["DECK",1,397]]],"18378582":[1,8487],"18378992":[0,565406],"18386170":[0,568359,[["HAND",1,177]]],"18407024":[0,37],"18426196":[0,24759],"18430390":[0,133],"18438874":[0,558237,[["DECK",1,70]]],"18444733":[0,774413],"18444902":[0,8231],"18446701":[0,114694],"1845204":[0,32839],"18458255":[0,630927],"18474999":[0,573695,[["DECK",1,279]]],"18478530":[0,589933],"18482473":[0,573908],"18482591":[0,589825],"18486927":[2,32773],"18489208":[0,81941],"18491580":[0,573557,[["GRAVE",1,59]]],"18494511":[0,565350],"18511384":[1,16532],"18511599":[0,8455],"18514525":[0,581719],"18517177":[0,622853,[["MZONE",1,29]]],"18548966":[0,819453,[["DECK",1,111]]],"18551923":[0,577687,[["GRAVE",1,297]]],"1855886":[0,827615,[["DECK",1,262]]],"18558867":[0,688245],"1855932":[0,524293],"18563744":[0,802975,[["DECK",1,231],["MZONE",1,231]]],"18585765":[0,33029],"18590133":[1,1],"18591904":[1,8486],"18595008":[0,574717],"18597560":[0,41031],"18605135":[1,65537],"1861629":[0,25351],"18616294":[0,303615],"18621798":[0,50037],"18631392":[2,41125],"18634367":[0,123221],"18654201":[1,2084],"18658572":[0,98313],"18666161":[0,53333],"18678554":[0,835646,[["MZONE",1,294]]],"18698739":[0,41134],"18711696":[0,557309],"18712704":[0,541045,[["GRAVE",1,11]]],"18716735":[0,573837,[["DECK",1,225]]],"18720257":[0,622636,[["HAND",1,265]]],"18724123":[0,33],"1872843":[0,41039],"18738846":[0,49831],"18739764":[0,16644],"18743376":[0,696423,[["HAND",1,261]]],"18752707":[0,5],"18752938":[0,100],"18756904":[0,9222],"18760514":[0,311380],"1876841":[0,557245,[["DECK",1,38],["GRAVE",1,38],["HAND",1,38]]],"18789533":[0,32838],"18795635":[0,557132,[["DECK",1,477]]],"18803791":[0,786591,[["DECK",1,59]]],"18807108":[1,65541],"18809562":[0,172],"18816758":[0,549126,[["MZONE",1,4106]]],"18828179":[0,24871],"18832779":[0,631791,[["DECK",1,319],["HAND",1,319]]],"18837926":[0,16468],"18842395":[0,1],"18843291":[0,567327,[["DECK",1,56],["GRAVE",1,56]]],"18847598":[0,573957],"18859369":[0,43070],"18861006":[0,32805],"18865703":[0,737349,[["MZONE",1,4223]]],"18890039":[0,557224],"18891691":[1,0],"18895832":[1,4118],"18897163":[0,581959],"18905769":[0,32869],"18937875":[1,0],"18940556":[0,35125],"18940725":[0,164015],"18954366":[0,114804],"18960169":[0,33797],"1896112":[0,155718],"18963306":[0,57350],"18964575":[0,8227],"18967507":[0,74519],"18969888":[0,295255],"18973184":[0,98445],"18988391":[0,294962],"18988396":[0,32973],"18993198":[0,32869],"19000848":[0,49900],"19012345":[0,1],"19019586":[0,8359],"19024706":[0,524645],"19025379":[0,49413],"19027895":[0,835671,[["MZONE",1,281]]],"19028307":[0,53],"19036557":[0,827582],"19041767":[0,32807],"19048328":[0,32973],"19050066":[0,33261],"19059929":[0,81924],"19066538":[1,0],"1906812":[0,819549],"19086954":[1,98309],"19089195":[0,106807],"19093698":[0,32956],"19096726":[0,41647],"19113101":[0,262163],"19139516":[0,573845,[["GRAVE",1,36]]],"19144622":[0,557311],"19153590":[0,581743],"19153634":[1,0],"19159413":[1,82180],"19162134":[0,32769],"19163116":[0,16501],"191749":[0,532574,[["DECK",1,12296]]],"1918087":[1,98309],"19181420":[0,688637,[["DECK",1,417],["GRAVE",1,417]]],"19182751":[0,32908],"19186123":[0,868567,[["GRAVE",1,20488],["SZONE",1,20488]]],"19190082":[0,65537],"19204398":[0,16],"19211362":[0,704748,[["DECK",1,317]]],"19221310":[0,10623],"19222426":[0,581975,[["GRAVE",1,12296]]],"19230407":[1,16644],"19252988":[1,773],"19254117":[0,311319],"19261966":[0,540852,[["GRAVE",1,157]]],"19271881":[0,295573],"19272658":[0,278551],"19275188":[0,557133,[["DECK",1,351]]],"19280589":[0,303223],"19299793":[0,34941],"19301729":[0,101],"19302550":[0,581815],"19304410":[0,557173],"19307353":[0,41102],"19310321":[0,835606,[["GRAVE",2,118]]],"19312169":[1,65573],"19316241":[0,180343],"19322865":[0,835807,[["MZONE",1,33]]],"19324993":[0,557199],"19326613":[0,688245,[["MZONE",1,475]]],"19327348":[0,16389],"19333131":[0,565254],"19337371":[0,819389],"19338434":[0,312478],"19353570":[0,101],"19355597":[0,559188,[["MZONE",1,4167]]],"19357125":[0,8471],"19362568":[0,574037,[["GRAVE",1,240]]],"19369609":[0,57351],"19384334":[1,4],"19394153":[0,16389],"19403423":[0,270391],"19406822":[1,0],"19420830":[0,32869],"1942635":[0,623621],"19434243":[0,557293,[["DECK",1,87]]],"19438484":[0,49254],"19439119":[0,540789],"19441018":[0,581943,[["GRAVE",2,40]]],"19451302":[0,65540],"1945387":[0,1029],"19462747":[0,835605,[["MZONE",1,51]]],"19474136":[0,0],"19476824":[0,561229,[["DECK",1,261]]],"1948619":[0,573557,[["HAND",1,8]]],"19489718":[0,558781,[["DECK",1,357]]],"19491080":[0,559197,[["DECK",1,476]]],"19501924":[0,114692],"19502505":[0,574109,[["GRAVE",1,65]]],"19504025":[0,885279,[["MZONE",1,468]]],"19505896":[0,4],"19508728":[0,81927],"19510093":[0,559357,[["DECK",1,4250]]],"19516687":[0,573686,[["GRAVE",1,380]]],"19523799":[1,4],"19535693":[0,573582,[["DECK",1,369],["MZONE",1,369]]],"1953925":[0,82181],"19544412":[0,557412,[["HAND",1,4228]]],"19578592":[0,114693],"19580308":[0,696438],"19590644":[0,32877],"19594506":[0,8382],"19596712":[0,606213],"19605133":[0,811095,[["MZONE",1,42]]],"19612721":[1,260],"19613556":[1,260],"19619755":[0,327701],"19636995":[0,33061],"19642774":[0,117],"19642889":[0,40997],"19652159":[0,49749],"1965724":[1,65541],"1966438":[0,303487],"19665973":[0,131173],"19667590":[0,819287],"19671102":[0,589860,[["HAND",1,267]]],"19671433":[0,836662],"19673561":[0,885781,[["MZONE",1,296]]],"19680539":[0,33],"19684740":[0,41094],"19688343":[0,557893],"1969506":[0,573527,[["GRAVE",2,4227]]],"19700943":[0,1],"197042":[0,577623],"19712214":[0,835671,[["MZONE",1,299]]],"19715246":[0,106751],"19733961":[1,5],"19739265":[0,49156],"19740112":[0,4],"19743887":[0,53349],"19747827":[0,81940],"19748583":[0,639285,[["MZONE",1,4218]]],"19763315":[0,1],"19771459":[0,557165],"19801646":[0,157],"1980574":[0,49253],"19808608":[0,573444,[["MZONE",1,175]]],"19814508":[0,557197,[["DECK",1,178]]],"19827717":[1,41011],"19828680":[0,524405],"19844995":[0,65540],"1984618":[0,559260],"19847532":[1,8469],"19870120":[0,65540],"19877898":[1,1],"19882096":[0,557093],"19885332":[0,49244],"19891131":[0,958559],"19891310":[0,581783,[["GRAVE",1,114]]],"19899073":[0,558077,[["DECK",1,451]]],"1992816":[0,57367],"19932396":[0,533510,[["MZONE",1,4106]]],"19942835":[0,446556],"19943114":[0,50437],"19951423":[0,558221,[["DECK",1,342],["MZONE",1,342]]],"19959563":[0,688183],"19959742":[0,9],"1995985":[1,16495],"19963185":[0,524293],"19974580":[0,528405,[["GRAVE",1,37]]],"19974890":[0,5],"19980975":[0,17668],"20001443":[0,558199],"20003027":[0,33005],"20003527":[0,1],"20007374":[0,106583],"20011655":[0,37],"20032555":[0,565284,[["HAND",1,4227]]],"20036055":[0,573524,[["GRAVE",1,177]]],"20049870":[0,557773,[["DECK",1,477]]],"20050865":[0,180309],"20056760":[0,573813,[["GRAVE",1,209]]],"20057949":[0,557157,[["HAND",1,49]]],"20065259":[0,835829],"20065322":[0,204],"20065549":[1,65540],"2006591":[0,442517],"20071842":[0,524644],"20073910":[0,21639],"20087414":[0,49861],"2009101":[0,573477],"20101223":[1,260],"20127343":[0,49156],"20137754":[0,559133,[["DECK",1,227]]],"20138923":[0,16645],"20140382":[0,773],"20145685":[0,565391,[["DECK",1,16499]]],"20154092":[0,57350],"20155904":[0,549399,[["GRAVE",1,241]]],"20174189":[0,1],"20188127":[1,16532],"20191720":[0,573686,[["GRAVE",1,252],["MZONE",1,252]]],"20193924":[0,49412],"20201255":[0,524404],"20210570":[0,49172],"20212491":[0,573533],"20216608":[0,3103],"20228463":[1,32],"20246864":[0,557157],"20248754":[0,585903,[["DECK",1,319],["HAND",1,319]]],"20264508":[0,4],"20265095":[0,581639],"20277376":[0,57526],"20281581":[0,16645],"20285786":[0,540756],"20292186":[0,65605],"20295753":[0,163909],"20318029":[0,57519],"20343502":[0,581655],"20345391":[0,573685,[["GRAVE",1,276],["HAND",1,276]]],"20349913":[0,566311,[["MZONE",1,123]]],"20351153":[0,82181],"20357457":[0,434430],"20358953":[0,77],"20366274":[0,543133,[["DECK",1,157],["GRAVE",1,157]]],"20368763":[0,565351,[["HAND",1,4123]]],"20374351":[0,551735,[["GRAVE",1,57]]],"20374520":[1,65668],"20394040":[1,0],"20403123":[0,581927],"20409757":[0,557093],"20415050":[0,894142,[["DECK",1,467]]],"20417688":[0,303358],"20419926":[0,647191,[["MZONE",1,271]]],"20424878":[0,573620,[["MZONE",1,341]]],"20426176":[0,641109,[["MZONE",1,319]]],"20426907":[0,721413],"20436034":[1,65537],"20438745":[0,32773],"20447641":[0,524389],"20448151":[0,827582],"20450925":[0,8226],"20455229":[0,819295,[["DECK",1,399]]],"20457551":[0,606213],"20470500":[0,5],"20474741":[0,100],"2047519":[1,101],"20501450":[0,16391],"20508881":[0,525501],"20513882":[0,8350],"20515672":[0,704589,[["MZONE",1,342]]],"20522190":[1,4101],"20529766":[0,16385],"20537097":[0,557229],"20546916":[1,0],"2055403":[0,44],"20560620":[0,32768],"20563387":[0,94215],"20568404":[0,559612],"20579538":[0,565343],"20584712":[0,49436],"20586572":[0,277],"20590515":[0,819551,[["DECK",1,8514]]],"20590784":[0,558165],"20612097":[0,884830,[["DECK",1,323],["MZONE",1,4418]]],"20618081":[0,835828,[["GRAVE",1,281],["MZONE",1,281]]],"20618850":[0,562253],"2061963":[0,41479],"20630765":[0,61462],"20638610":[0,20596],"20644748":[1,65541],"20654247":[0,5],"20663556":[0,532558,[["DECK",1,18]]],"20665527":[0,311639],"2067935":[0,585823,[["DECK",1,4121],["GRAVE",1,4121]]],"20686759":[0,540677],"20700531":[0,0],"20714553":[0,770197,[["MZONE",1,336]]],"20715411":[0,622975,[["DECK",1,174]]],"20720928":[0,557093],"20721759":[0,18453],"20726052":[0,696407,[["MZONE",1,447]]],"20727787":[1,65796],"20735371":[0,5],"20745268":[0,573701,[["MZONE",1,264]]],"20747792":[0,557261,[["DECK",1,8354]]],"20758643":[0,557165,[["DECK",1,177]]],"20765952":[1,114693],"20773176":[0,557173],"20781762":[1,8206],"20785975":[0,61527],"20788863":[0,633919,[["DECK",1,281],["HAND",1,281],["MZONE",1,281]]],"20797524":[0,125],"20799347":[0,434295],"20802187":[0,114837],"20822520":[0,557215,[["GRAVE",5,4206]]],"20838380":[0,101],"2084239":[0,4],"20849090":[0,565343,[["DECK",1,210]]],"20855340":[0,524389,[["HAND",1,24654]]],"20858318":[1,5],"20862918":[0,41134],"20871001":[1,4],"2088870":[0,524564],"2089016":[0,581647],"20899496":[0,53332],"20904475":[0,308479],"2091298":[0,565251],"20920083":[0,65541],"20932152":[0,37],"20934683":[0,837751,[["GRAVE",1,444]]],"20934852":[0,639685,[["SZONE",1,299]]],"20936251":[0,524549,[["MZONE",1,361]]],"20938824":[0,708855,[["REMOVED",1,447]]],"20939559":[1,1],"20951752":[0,8551],"2095764":[0,557133,[["DECK",1,158]]],"20960340":[0,69],"209710":[0,33831],"20985997":[0,16644],"20989253":[0,573447],"20994205":[0,524357],"2099841":[0,4],"21007444":[0,573525,[["GRAVE",2,4157]]],"21011044":[0,628821],"21015833":[1,0],"2102065":[0,49172],"21036656":[0,434431],"21044178":[0,40983],"21050476":[0,557286],"21051146":[1,24836],"21051977":[0,100],"21056275":[0,297215],"21057444":[0,567415,[["GRAVE",1,299]]],"2106266":[0,557231,[["DECK",1,189],["HAND",1,189]]],"21065189":[0,24663],"21070956":[1,8198],"21074344":[0,8999],"21076084":[0,808054,[["GRAVE",1,251]]],"21082832":[0,524288],"21088856":[0,0],"21105106":[0,536631,[["HAND",1,180]]],"21113684":[0,58631],"2111707":[1,24886],"21123811":[0,41735],"21140872":[0,615255],"21142671":[0,32893],"21143940":[0,540740,[["MZONE",1,8]]],"21147203":[0,41070],"21155323":[0,1],"21159309":[0,524288],"2116237":[0,827607],"21175632":[1,0],"21179143":[0,532566,[["GRAVE",1,60]]],"21187631":[0,565319,[["MZONE",1,259]]],"21200905":[0,41167],"21208154":[1,32769],"21219755":[1,16644],"21223277":[0,647447,[["GRAVE",1,8314],["SZONE",1,8314]]],"21225115":[0,17],"2122975":[0,8227],"21237481":[1,73766],"21249921":[0,647191,[["GRAVE",1,41]]],"21250202":[0,574021],"21254443":[0,548982],"212652":[0,261],"21281085":[0,835733,[["GRAVE",1,53]]],"21291696":[0,49340],"21293424":[0,558221,[["DECK",1,358]]],"2129638":[0,12293],"21296383":[0,24660],"21296502":[1,565487],"21297224":[1,8198],"2130625":[1,21],"21313376":[0,8455],"21323861":[1,260],"213326":[0,524428,[["DECK",1,12296]]],"2133971":[0,41197],"21340051":[1,261],"2134346":[1,0],"21347668":[0,525421,[["DECK",1,396]]],"21347810":[1,0],"21350571":[0,82967],"21351206":[0,903196],"21362970":[0,41070],"21364070":[0,573613],"21368273":[0,49237],"21368442":[0,688268,[["DECK",1,342]]],"2137678":[0,540676],"21377582":[0,123159],"21390858":[0,173],"2139640":[0,39],"21414674":[0,33],"21417692":[1,2],"21419436":[0,836375,[["MZONE",1,304]]],"21420702":[0,92454],"21435914":[0,49173],"21438286":[0,114823],"21441617":[0,835671,[["GRAVE",1,283]]],"2144946":[0,557229,[["DECK",1,263]]],"21452275":[0,32773],"21454943":[0,16391],"21466326":[1,21],"21481146":[0,261],"21488686":[0,4],"2148918":[0,589829,[["MZONE",1,43]]],"21495657":[0,573453],"21496848":[0,34860],"21501505":[0,24583],"21501961":[0,33197],"21502796":[0,260],"21507589":[0,155814],"21516908":[0,827479,[["MZONE",1,8214]]],"21521304":[0,585815,[["GRAVE",1,4223]]],"21522601":[0,631343],"21524779":[0,32804],"21546416":[0,567551],"21558682":[1,81925],"21565445":[0,581855,[["DECK",1,119]]],"21570001":[0,49484],"21576077":[0,835735,[["GRAVE",1,340],["MZONE",1,340]]],"21579049":[0,311774],"2158562":[0,261],"21593977":[1,32],"21597117":[1,101],"21598948":[1,106501],"21607304":[0,49253],"21620076":[0,49156],"21623008":[0,21],"21636650":[0,16468],"21637210":[0,49365],"21637502":[0,32869],"21639276":[0,757861,[["MZONE",1,393]]],"21648584":[0,786455,[["GRAVE",1,186]]],"21663205":[0,573524,[["GRAVE",1,46]]],"21672573":[0,16405],"21677871":[0,541004],"21686473":[0,557221],"21698716":[0,573445],"21702241":[0,81925],"21715135":[0,557135,[["DECK",1,84]]],"21720439":[0,696543,[["DECK",1,461]]],"21723081":[0,255277],"21727231":[0,639221,[["SZONE",1,377]]],"21744288":[0,895103,[["DECK",1,296]]],"21767650":[0,786454,[["MZONE",1,116]]],"21768554":[0,638981,[["MZONE",1,12]]],"21770260":[1,98373],"21770839":[0,565479],"21772453":[0,525605],"21785144":[0,557077],"21790410":[0,622781,[["DECK",1,86]]],"21830679":[0,32836],"21831848":[0,533526,[["GRAVE",3,84]]],"21834870":[0,581],"21840375":[1,16405],"21843307":[0,69],"21846145":[0,53260],"21848500":[0,708686,[["REMOVED",1,447]]],"21858819":[0,57430],"21861412":[0,49397],"21862633":[0,99333],"218704":[1,8245],"21879581":[0,8194],"21887075":[0,837788,[["DECK",1,377]]],"21887175":[0,7],"21887179":[1,261],"21888494":[1,100],"21893603":[0,827582,[["DECK",1,253]]],"21900719":[1,8224],"21903613":[0,51293],"21908319":[1,65541],"2191144":[0,40966],"21915012":[0,32925],"21924381":[0,540677,[["MZONE",1,111]]],"21947653":[0,49412],"21949879":[0,565423,[["DECK",1,153],["DECK",1,159]]],"21954587":[0,532719,[["DECK",1,117]]],"21960890":[0,182524],"2196767":[1,33060],"21970285":[0,4],"21977828":[0,639093,[["GRAVE",1,86],["MZONE",1,86]]],"21984400":[0,565446,[["MZONE",1,269]]],"21985407":[0,114917],"21999001":[0,565359],"22007085":[0,557292],"22009013":[0,16519],"22011689":[0,246037],"22020907":[1,524413],"22024279":[0,835702,[["GRAVE",1,259]]],"2203790":[0,16645],"2204038":[0,524293],"220414":[0,45063],"2204140":[1,20564],"22046459":[1,1],"22047978":[0,293],"22056710":[1,57461],"22061412":[0,671877,[["REMOVED",1,12296]]],"22070401":[0,33285],"22073844":[0,20853],"22076135":[0,57526],"22082163":[0,606293,[["GRAVE",1,4]]],"22082432":[0,174183],"22091345":[0,49157],"22091647":[0,107383],"22093873":[0,1029],"22106558":[0,49645],"22110647":[0,57671],"22123627":[0,1060],"22125101":[0,49551],"22134079":[0,540821,[["GRAVE",1,145]]],"22138839":[0,37],"22147147":[0,606469],"22159429":[0,639093,[["GRAVE",1,251],["HAND",1,251]]],"22160245":[0,5],"22171591":[0,159],"22174866":[0,49285],"22180094":[0,565502,[["DECK",1,342]]],"22198672":[0,49156],"22200403":[0,1285],"22201234":[0,647175],"2220237":[0,1],"22205600":[0,16645],"22211622":[0,49477],"22219822":[0,704885],"22227683":[0,559229,[["DECK",1,171]]],"22283204":[0,49237],"22318971":[0,45063],"22339232":[0,157814],"22346472":[0,16388],"22359980":[1,106501],"22371016":[0,4100],"22373487":[0,49156],"22377092":[0,114973],"22377815":[0,37],"22382087":[0,41199],"22386234":[0,260],"22390469":[0,49501],"22398665":[0,835828,[["MZONE",1,340]]],"22404570":[0,561268],"22404675":[0,32869],"22411609":[0,565486,[["DECK",1,50]]],"22414174":[0,33797],"22419772":[1,16406],"22420202":[0,558176],"22423493":[0,49805],"22431243":[1,8294],"22435424":[0,688383,[["DECK",1,340]]],"22446869":[0,565487,[["DECK",1,116]]],"22454453":[0,44],"22479888":[0,16645],"22493811":[1,8262],"22499034":[0,622733],"22501005":[0,639151,[["DECK",1,181],["HAND",1,181]]],"2250266":[0,16389],"22510667":[0,573445,[["MZONE",1,252]]],"22512237":[1,33],"22512406":[0,557189,[["MZONE",1,43]]],"22530212":[0,34845],"22537443":[1,5],"22539270":[0,606295,[["GRAVE",1,36]]],"2254222":[0,559437,[["DECK",1,8214]]],"22555834":[0,575677,[["GRAVE",1,53]]],"22567609":[1,93],"22586618":[0,41847],"22587018":[1,77],"22589918":[1,1060],"22593417":[0,32805],"22609617":[1,0],"22610082":[1,6],"22617205":[0,573701],"22623509":[0,557309],"22624373":[0,49413],"22628574":[0,548918,[["HAND",1,51]]],"22634473":[0,33285],"22638495":[0,557172],"2263869":[0,24582],"22653490":[0,57351],"22657402":[0,49189],"22662014":[0,630894,[["DECK",1,348],["HAND",1,348]]],"2266498":[0,655460],"22666164":[0,8302],"22669793":[0,753862],"22702055":[1,0],"22712877":[0,32869],"22723778":[0,49445],"22734799":[0,827510],"2273734":[0,573524,[["GRAVE",1,156]]],"22747316":[0,917],"22748199":[0,442901],"22751868":[0,540757,[["GRAVE",1,17]]],"22754505":[0,77],"22765132":[0,540813,[["DECK",1,159]]],"22790789":[1,49413],"22790910":[0,713463,[["REMOVED",1,277]]],"22796548":[1,98446],"22802010":[0,260],"22804410":[0,16757],"22804644":[0,33061],"22812068":[0,33],"22812963":[0,622637,[["DECK",1,453]]],"22819092":[0,32972],"22829942":[0,57534],"22835145":[0,540756,[["GRAVE",1,51]]],"22837504":[0,133],"22842126":[0,828606,[["DECK",3,190],["HAND",1,190]]],"22842214":[0,245765],"22850702":[0,20485],"22858242":[0,24615],"22862454":[0,4],"22865492":[0,893023,[["DECK",1,20488]]],"22866836":[0,82180],"22869904":[0,82181],"22873798":[1,93],"2287848":[0,976126,[["GRAVE",1,262]]],"22888900":[0,5],"22900219":[0,261],"22900598":[0,557149],"22908820":[0,573837],"22912101":[0,573935,[["DECK",1,479]]],"22916418":[0,33005],"22923081":[0,57607],"22933016":[0,975095,[["GRAVE",1,309]]],"22938501":[0,828343],"22953211":[0,69],"2295440":[0,8302],"2295831":[0,143],"22959079":[1,184325],"22970795":[0,319615],"22984000":[0,32797],"22991179":[0,73747],"22993208":[0,32845],"22996376":[1,16533],"23002292":[0,66063],"23008320":[0,524428,[["DECK",1,87]]],"23015896":[0,786781,[["DECK",1,129]]],"23020408":[0,820286],"23051413":[0,573525,[["GRAVE",1,42]]],"23064604":[0,846015,[["HAND",1,190]]],"23068051":[0,9390],"23076639":[0,32925],"23085002":[0,40982],"23087070":[1,0],"23093373":[0,557197,[["DECK",1,419]]],"23093604":[0,32773],"23099524":[0,41214],"2311090":[0,41767],"23116808":[0,57703],"23118924":[1,1],"23122036":[0,114695],"2314238":[1,261],"23147658":[0,32909],"23151193":[0,582006],"23153227":[0,827583,[["HAND",1,149]]],"23160024":[0,294935],"2316186":[0,32773],"23166823":[0,524421],"23168060":[0,32769],"23171610":[1,32773],"23187256":[0,557125],"23204029":[0,49668],"23205979":[1,37],"23212990":[0,24966],"23213239":[0,565527],"23219323":[0,540757],"23220533":[0,835806,[["DECK",1,345],["GRAVE",1,345]]],"23220863":[0,0],"2322421":[0,32844],"23232295":[0,524292],"23234094":[0,101],"23249029":[0,98652],"23265313":[1,8226],"23265594":[1,1],"2326738":[1,1028],"23269426":[0,49268],"23270035":[0,32908],"23274061":[0,1],"23282832":[0,86],"23288411":[0,819317],"23289281":[1,33028],"23296404":[0,573924,[["MZONE",1,200]]],"23297235":[0,77],"23299957":[0,524356],"23303072":[0,37],"23309606":[0,8225],"23314220":[0,560180],"23323812":[0,16645],"23327298":[0,147589],"23331400":[0,32837],"2333365":[0,524289],"2333466":[0,164207],"23338098":[0,540757],"23361526":[0,557279,[["DECK",1,8214]]],"23377425":[0,557197],"23377694":[0,573509],"23379054":[0,53335],"23384666":[0,311390],"2339825":[0,951061,[["MZONE",1,39]]],"23401839":[1,140],"23408872":[0,581718,[["GRAVE",1,18]]],"23421244":[0,33],"23424603":[1,4],"23431858":[0,49399],"23434538":[0,42019],"23440062":[0,82007],"23440231":[0,570167],"23442438":[0,639061],"2344618":[0,755903,[["DECK",1,223]]],"23446369":[0,16389],"23454876":[0,9255],"23459650":[0,524320],"23469398":[0,581999,[["DECK",1,54],["HAND",1,54]]],"23471572":[1,1],"2347477":[0,557245],"2347656":[0,49461],"23499963":[0,559276,[["DECK",1,341]]],"23512906":[0,573557,[["GRAVE",1,402]]],"23516703":[0,65540],"23526128":[0,910231,[["MZONE",1,479]]],"23530726":[0,41783],"23535429":[0,8227],"23536866":[0,311382],"23545031":[0,581887,[["DECK",1,116]]],"23557835":[1,131142],"23558733":[0,303191],"23562407":[0,638981,[["MZONE",1,4218]]],"2356994":[1,1],"23571046":[0,393301],"23581825":[0,540758,[["GRAVE",1,186]]],"23587624":[0,32869],"2359348":[0,16645],"23599634":[0,836095,[["MZONE",1,461]]],"23603403":[0,549143,[["GRAVE",1,186]]],"23611122":[0,114876],"23615409":[1,65540],"23617756":[0,950687,[["MZONE",1,222]]],"23619206":[0,1017949,[["DECK",1,301]]],"23623653":[0,827518,[["DECK",1,181],["HAND",1,181]]],"23626223":[0,82245],"2362787":[0,147590],"23639291":[0,16453],"2364438":[0,559244],"23649496":[0,567566,[["DECK",2,118]]],"23656668":[0,5],"23657016":[0,565327,[["DECK",1,426]]],"23672629":[0,49421],"23681456":[0,557157,[["HAND",1,113]]],"2368215":[0,573516],"23689428":[0,49157],"23689697":[0,16645],"23693634":[0,16469],"2370081":[1,0],"23701465":[1,147589],"2371506":[0,17157],"23720856":[0,573557],"2372506":[0,77],"23732205":[0,966997],"23738096":[0,33381],"23740893":[0,319542],"23746827":[0,32773],"23756165":[0,122991],"2376209":[0,442453],"23770284":[0,1],"2377034":[0,20629],"23776077":[0,61463],"23782705":[0,524292],"23784496":[0,558117],"23790299":[0,41239],"23792058":[0,704597],"23804920":[0,184341],"23812568":[0,24687],"23829452":[0,557309,[["DECK",1,461]]],"23837054":[0,557140],"23842445":[1,21],"23846921":[0,41111],"23848752":[0,57431],"23850421":[0,57430],"23851033":[0,32902],"23856331":[0,573886,[["DECK",1,4420]]],"23857661":[0,794674,[["HAND",1,136]]],"23869735":[0,90231],"23874409":[0,573517,[["DECK",1,17]]],"23893227":[0,819423,[["DECK",1,4243]]],"23898021":[0,106638],"23899727":[0,557133,[["DECK",1,116]]],"2390019":[0,943230,[["REMOVED",3,15]]],"23912837":[0,843862,[["GRAVE",1,157]]],"23915499":[0,77],"23920796":[0,168045],"23924608":[0,16646],"23927545":[0,0],"23927567":[1,136],"23931679":[0,557197],"23935886":[0,33045],"23950192":[0,524293],"2396042":[0,1],"23965033":[0,557133,[["DECK",1,4]]],"23965037":[1,0],"23969415":[0,41036],"23971061":[0,1],"23979249":[0,558205],"23995346":[1,0],"23998625":[0,32853],"24010609":[0,772116,[["GRAVE",1,277]]],"24019092":[0,413],"24019261":[0,16469],"24025620":[0,16405],"24027078":[0,566055,[["MZONE",1,4218]]],"24037702":[0,577716],"2403771":[0,98444],"24040093":[0,532655,[["DECK",1,53],["MZONE",1,53]]],"24050692":[0,34908],"24056179":[0,122975],"2405631":[0,168021],"24062258":[0,49236],"24068492":[1,4],"24070330":[0,33157],"2407147":[0,526365,[["DECK",1,57],["GRAVE",1,57]]],"2407234":[0,49156],"24073068":[0,557293,[["DECK",1,252],["HAND",1,252]]],"24079759":[0,557292,[["DECK",1,4268]]],"24081957":[0,114724],"24082387":[0,532558,[["DECK",1,12]]],"24087580":[0,835733,[["GRAVE",1,4]]],"24088928":[0,188670],"24092792":[0,647799,[["GRAVE",1,472]]],"24094258":[0,50573],"24094653":[1,0],"24096228":[1,614454],"24096499":[0,57462],"24101897":[0,524293,[["MZONE",1,141]]],"24103628":[0,524381,[["DECK",1,8]]],"24104865":[0,32837],"2411269":[0,32789],"24128274":[1,1],"24131534":[0,413],"24137081":[0,1],"24140059":[1,136],"2414168":[0,32869],"24150026":[0,32769],"24151924":[0,42535],"24158464":[0,567550,[["DECK",1,267]]],"24166324":[0,778487,[["REMOVED",1,340]]],"24175232":[0,819573],"24181936":[0,114693],"24184846":[0,585783,[["MZONE",1,4228]]],"2419596":[0,57502],"24203749":[0,164663],"24207889":[0,65540],"2420921":[0,557077],"24212820":[0,919645,[["DECK",1,219]]],"242146":[1,1],"24215921":[0,295287],"24218047":[0,93],"24220368":[0,655581],"24221739":[1,1],"24221808":[0,184405],"24224830":[0,151573],"24226942":[0,61559],"24232799":[0,49461],"24268052":[0,1029],"24269961":[0,819711],"24285858":[0,541724,[["GRAVE",3,4121]]],"24291651":[0,1],"24294108":[1,98564],"24299458":[0,41511],"24311595":[0,524436],"24317029":[1,524364],"24326617":[0,65569],"2434862":[0,295039],"24348804":[0,65541],"24361622":[0,41199],"24362891":[0,532558,[["DECK",1,24654]]],"24382602":[0,313534],"24384095":[0,32925],"24393683":[0,804031,[["GRAVE",3,358]]],"24413299":[0,98604],"24419823":[0,16533],"24425055":[0,73782],"24429467":[0,106639],"24431911":[0,975223,[["REMOVED",2,24678]]],"24432029":[0,524428,[["DECK",1,2]]],"24434049":[0,577557],"24435369":[1,1],"24440742":[0,49733],"24449083":[0,98405],"24454387":[0,49413],"24461358":[0,295101],"24484270":[0,688351,[["DECK",1,4167]]],"24487411":[0,57606],"24506253":[0,819319],"24508238":[0,28726],"24514503":[0,49765],"24521325":[0,167989],"24521754":[0,33029],"24545464":[0,16645],"24550676":[0,33029],"24557335":[0,180599],"24566654":[0,1],"24573625":[0,524309],"24590232":[0,81],"2460565":[1,100],"24610207":[0,1029],"2461031":[0,647222],"24621460":[0,36],"24623598":[1,20500],"24634594":[0,51213],"24635329":[0,559221,[["HAND",1,157]]],"2463794":[0,909439],"24643836":[0,173],"24643913":[0,32817],"24644634":[0,581711,[["DECK",2,42]]],"24649931":[0,115140],"24658418":[0,524389],"24661486":[0,24614],"24662957":[0,53277],"24668830":[1,98305],"24672164":[0,540821,[["GRAVE",1,155]]],"24673894":[0,16389],"24689197":[0,581742,[["DECK",1,201],["MZONE",1,201]]],"24694698":[0,576540,[["DECK",1,42],["GRAVE",2,42]]],"24696097":[0,185165],"24701066":[0,436447],"24701235":[0,1061],"24707869":[0,150532],"24721709":[0,49300],"24725825":[1,24614],"24731391":[0,141],"24731453":[0,65893],"24749710":[0,106735],"24779554":[0,844919,[["MZONE",1,433]]],"24793135":[0,37005],"24799107":[2,557941],"24838456":[0,775],"24839398":[0,122903],"24842059":[0,832087],"24845628":[0,540813,[["DECK",1,128]]],"24857466":[1,16757],"24861088":[0,819423,[["DECK",1,112]]],"24874630":[1,41029],"24878656":[0,631103],"24882256":[0,295253],"24892828":[0,835700,[["MZONE",1,420]]],"24903843":[0,951413,[["HAND",1,212]]],"24907044":[0,573581,[["DECK",1,8428]]],"24915933":[0,559199],"24919805":[0,295070],"24920410":[0,573445,[["MZONE",1,88]]],"24925387":[0,565358,[["HAND",1,320]]],"24940422":[0,295991],"24943456":[0,1029],"24996659":[0,524292],"25005816":[0,16389],"2501624":[0,32957],"25034083":[0,0],"2504891":[1,0],"25050038":[0,4],"25067275":[0,114742],"25072579":[0,573701,[["MZONE",1,4373]]],"2507443":[0,819454,[["DECK",1,147]]],"25090294":[0,8302],"25096909":[0,135204],"25109950":[1,8194],"2511":[0,893175],"2511717":[0,524389,[["HAND",1,4157]]],"25119460":[1,24886],"25123082":[0,573581,[["DECK",1,4206]]],"25123713":[0,561172],"25131968":[0,34029],"25132288":[0,5],"25137581":[0,33125],"25140659":[0,844990,[["HAND",1,286],["MZONE",1,286]]],"25148255":[0,712822,[["GRAVE",1,67]]],"25158975":[0,32885],"25163248":[0,0],"25163979":[0,557060,[["MZONE",1,274]]],"25165047":[0,8213],"25166510":[0,574069,[["GRAVE",3,281]]],"25171661":[0,33],"25173686":[0,65797],"25191307":[0,835703,[["GRAVE",1,186],["HAND",1,186]]],"2519690":[0,156],"25200959":[0,33909],"25206027":[0,101],"25209168":[0,34909],"2521011":[0,557101,[["DECK",1,124]]],"25218587":[0,573965],"25221249":[0,622701],"25224340":[0,317535],"25231813":[0,49156],"25236056":[1,0],"25244515":[0,581799],"25247218":[0,1],"2525268":[0,40964],"25259669":[0,100],"2526224":[0,557429],"25262697":[1,16389],"25273572":[0,557293,[["DECK",1,390]]],"25274141":[0,32975],"25280974":[1,32957],"25290459":[1,532590],"2530830":[0,581975],"25311006":[0,33829],"25334372":[0,32769],"25339070":[0,581750,[["GRAVE",1,239],["HAND",2,239]]],"25341652":[0,581638],"25342956":[0,827479],"25343017":[0,61559],"25343280":[1,16468],"25345186":[1,32769],"25366484":[0,21],"25373678":[0,93],"25377819":[0,524428,[["DECK",1,105]]],"25388971":[0,820343,[["HAND",1,426]]],"25396150":[0,639125],"25397880":[0,836021,[["GRAVE",1,287]]],"25401880":[0,147590],"25407406":[0,540813],"25407643":[0,65541],"25415052":[0,32973],"25415161":[0,622677],"25419323":[0,294999],"2542230":[0,376919],"25435080":[0,548871],"25449584":[0,43071],"25451383":[0,566396],"25451652":[0,557181],"25460258":[0,61503],"2547033":[0,633639,[["HAND",1,259]]],"25472513":[0,32885],"25484449":[0,557157],"25494711":[0,557061,[["MZONE",1,171]]],"25518020":[0,90199],"25524823":[0,524549],"25531465":[0,16405],"25533642":[0,575629,[["DECK",1,259]]],"25538345":[0,960639],"25542642":[0,1032791,[["GRAVE",1,4315]]],"25550531":[0,557292,[["HAND",1,396]]],"25551951":[1,49412],"25554552":[0,311454],"25573054":[1,8302],"25573115":[0,33029],"25577965":[0,180388],"25578802":[1,98405],"25586143":[0,839837,[["DECK",1,70]]],"25592142":[0,303231],"255998":[0,7],"25607552":[0,454775],"25614410":[0,42006],"2561846":[0,16388],"25629622":[0,581791,[["DECK",1,8428],["GRAVE",1,8428]]],"2563463":[0,33645],"25642998":[0,16389],"25643346":[0,188446],"25652655":[0,16405],"25654671":[0,1],"25655502":[1,0],"25661743":[0,825503],"25669282":[0,974943,[["DECK",1,235],["MZONE",1,235]]],"25682811":[0,606229,[["GRAVE",1,41]]],"25687946":[0,835774,[["DECK",1,326],["GRAVE",2,326]]],"25700114":[0,540813,[["DECK",1,128]]],"25704359":[0,622669],"25716180":[0,49284],"25725326":[0,32789],"25726386":[0,582463],"25727454":[0,8227],"2572890":[0,8967],"25733157":[0,16405],"25750986":[0,51229],"25769732":[1,0],"25771826":[0,1],"25773409":[1,5],"25774450":[1,16644],"25784595":[0,59518],"25788011":[0,16388],"25789292":[0,16901],"25793414":[0,573525,[["GRAVE",1,240]]],"25795273":[0,0],"25796442":[0,65540],"25800447":[0,557124],"25801745":[0,884829,[["DECK",1,422]]],"25807544":[0,639183,[["DECK",1,8314],["SZONE",1,4218]]],"25811989":[0,587831],"25824484":[0,33805],"25833572":[1,8229],"2584136":[0,65553],"25845518":[0,901342,[["SZONE",1,41]]],"25847467":[0,16677],"25853045":[0,16645],"25857246":[0,566335,[["GRAVE",1,180]]],"25857977":[0,573789],"25861589":[0,372862],"25862681":[0,33135],"25865565":[0,575868,[["DECK",1,234]]],"25866285":[0,532483],"25880422":[1,16388],"25904894":[0,577613,[["DECK",1,17]]],"25908748":[0,630959,[["DECK",1,333]]],"25919316":[0,294997],"25920413":[0,524325],"25924653":[0,548959,[["DECK",1,4121],["GRAVE",1,4121]]],"25926710":[0,49405],"259314":[0,606215,[["MZONE",1,86]]],"25935625":[0,565359,[["DECK",1,158],["HAND",2,158]]],"25940932":[0,524509,[["GRAVE",1,465]]],"25955164":[1,32773],"25955749":[0,16661],"25958491":[0,87],"25964547":[2,32812],"25988873":[0,589924,[["HAND",1,41]]],"26016357":[0,540821,[["GRAVE",1,113]]],"26022485":[1,65536],"2602411":[0,614583,[["GRAVE",1,214]]],"26034577":[0,585911],"26046205":[0,1029],"26050548":[0,1029],"26057276":[0,573588,[["GRAVE",1,156]]],"2606417":[0,123471],"26077387":[0,827479],"26082117":[0,32772],"26082229":[1,0],"26084285":[1,807],"2609443":[0,582167],"26096328":[0,40966],"26099457":[0,16388],"26116996":[0,49925],"26118970":[0,557309],"26120084":[0,49156],"26157485":[0,565254,[["MZONE",1,37]]],"26162470":[2,557261],"2618045":[0,32770],"26185991":[1,65637],"2618725":[0,688247],"2619149":[0,532687,[["DECK",1,4121]]],"26194151":[0,528468],"26202165":[1,141],"26205777":[1,37],"26211048":[0,122902],"26223582":[0,557293],"26232916":[0,573621,[["GRAVE",1,43]]],"26236560":[0,573805],"26237713":[0,32780],"26254876":[0,1],"26257572":[0,65548],"26259179":[0,33893],"2625939":[0,81],"26268488":[0,836439,[["GRAVE",1,163]]],"26270847":[0,524292,[["MZONE",1,159]]],"26273196":[0,33029],"26285557":[0,573780,[["GRAVE",1,252]]],"26285788":[0,33813],"26293219":[0,157735],"26302107":[0,33894],"26302522":[1,98565],"26304459":[0,4149],"26308721":[0,49157],"26326541":[0,49220],"26329679":[0,565250],"26334139":[0,311551],"26345570":[0,65540],"26357901":[0,341],"26364381":[0,57710],"26372118":[0,557212],"26376390":[1,16388],"26381750":[0,131157],"26387390":[0,41596],"263926":[0,293],"26400609":[0,43263],"26412047":[1,260],"26420373":[0,581751,[["GRAVE",1,8214]]],"26434972":[0,884823],"26435595":[0,98309],"26439287":[0,0],"26443791":[0,139351],"2645637":[0,180757],"26462013":[0,93],"2648201":[0,606325,[["GRAVE",1,4223],["MZONE",1,4223]]],"26493435":[0,565327],"26495087":[1,2061],"26509612":[0,5],"26517393":[0,140],"26523337":[0,41214],"26533075":[0,16645],"26534688":[0,53293],"26548709":[0,712821],"26556950":[0,41223],"26557451":[0,36901],"26561172":[0,565359],"26563200":[0,565251],"2656842":[0,32892],"26570480":[0,573445],"26577155":[0,958719,[["MZONE",1,41]]],"26582143":[0,565487,[["DECK",1,25],["DECK",1,4121],["HAND",1,4121]]],"26585784":[0,835703,[["GRAVE",1,459]]],"26586849":[0,65556],"26593852":[0,260],"26631975":[0,819295],"26638543":[0,49413],"26640671":[0,114692],"26647858":[0,81926],"2665273":[0,42022],"26655293":[0,837981,[["DECK",1,258]]],"26669055":[0,1],"26674724":[0,581806,[["DECK",1,180]]],"26684111":[0,819356],"26692769":[0,575773,[["DECK",1,219],["DECK",1,4315]]],"26700718":[0,901246],"26701483":[0,53268],"26704411":[0,533543,[["HAND",1,53]]],"26708437":[0,16468],"2671330":[1,133],"26722601":[0,524320],"26725158":[1,260],"26732909":[0,565391,[["DECK",1,4206]]],"26746975":[0,139317],"2674965":[0,770711,[["REMOVED",1,449]]],"26773909":[0,49157],"26775203":[0,32869],"26781870":[0,622757],"26822796":[0,16389],"26834022":[0,525093,[["HAND",1,4121]]],"26841274":[0,524356],"26842483":[0,33285],"26845680":[0,566310],"26847978":[0,33892],"26857786":[0,49253],"26864586":[0,16388],"26866984":[0,173175],"26873574":[0,53301],"26885836":[0,65541],"26889158":[0,559213,[["DECK",1,281]]],"269012":[0,157],"26902560":[1,140],"26905245":[1,68],"26913989":[0,835703,[["HAND",1,421]]],"26914168":[0,41127],"26920296":[0,34085],"26931058":[1,81988],"26932788":[1,0],"2694423":[1,16644],"26949946":[0,598063],"269510":[0,5],"26956670":[0,213061],"26964762":[0,843903,[["GRAVE",1,49160],["GRAVE",3,49160]]],"26973555":[0,565767],"26984177":[0,558253,[["DECK",1,413]]],"26988374":[0,585751],"26993374":[0,8199],"27001740":[0,147461],"27004302":[0,524428,[["DECK",1,4167]]],"27012717":[0,33028],"27012990":[0,581639],"27015862":[0,49661],"27024795":[0,952415],"27036706":[0,827511],"27053506":[1,36],"27062594":[0,565335,[["GRAVE",1,4223]]],"27068117":[0,16390],"27069566":[0,585823],"27096833":[0,311637],"27103517":[0,32885],"27104921":[0,100437],"27107590":[0,794879,[["DECK",1,74]]],"27118421":[0,49733],"27132350":[1,8230],"27132400":[0,573525,[["GRAVE",1,259]]],"27134209":[0,33077],"27134689":[1,0],"27143874":[0,1],"27157727":[0,33093],"27157996":[0,962775,[["GRAVE",1,331],["MZONE",1,331]]],"27170599":[0,573957,[["MZONE",1,141]]],"27174286":[1,163911],"27178262":[0,548950],"27182739":[0,688245],"27184601":[0,181101],"27189308":[0,76],"27191436":[0,524421],"27196937":[0,540756,[["GRAVE",1,163]]],"27198001":[0,303223],"27204311":[0,32869],"27207573":[0,548879,[["DECK",1,4106],["MZONE",1,4106]]],"27217742":[0,140],"27240101":[0,40963],"27243130":[0,16389],"2725599":[0,573853],"27260347":[0,114773],"27268998":[0,639279,[["DECK",1,442]]],"27275398":[0,835605,[["MZONE",1,402]]],"27279764":[0,559141],"27285068":[0,311519],"2729285":[0,49301],"2729965":[0,32932],"27308231":[0,835669],"27315304":[0,16517],"2732323":[0,16468],"27331568":[0,581639],"27337596":[0,41038],"27340877":[1,17412],"27345070":[0,573654],"27346636":[0,8999],"27352108":[0,49397],"27354732":[0,566087],"27381364":[0,49237],"27383110":[0,286871],"27383719":[0,582014,[["GRAVE",1,342]]],"27407330":[0,45103],"27408609":[0,131072],"27412542":[0,557261,[["DECK",1,304]]],"27415516":[0,41070],"27416701":[0,133],"27420823":[0,565951,[["DECK",1,459]]],"2743001":[0,20565],"27439792":[0,303358],"27450400":[0,68],"27480536":[0,385111],"27483935":[0,893055,[["HAND",1,7]]],"27491571":[0,573445],"27503418":[0,4181],"27519978":[0,49237],"2752099":[0,320702],"27527047":[0,4],"27541267":[0,524292,[["MZONE",1,10]]],"27541563":[0,631559],"27548199":[0,107031],"27551":[0,82005],"27552504":[0,567407,[["HAND",1,177]]],"27556460":[0,954901,[["MZONE",1,441]]],"27561302":[0,606342],"27564031":[0,524429,[["DECK",3,35]]],"27565379":[0,950357],"27572350":[0,181061],"27581098":[0,65540],"2759860":[0,639373,[["DECK",1,209]]],"27618634":[1,5],"27623932":[0,114997],"27632240":[0,34829],"27632520":[0,845918,[["DECK",1,475],["MZONE",1,475]]],"276357":[0,123159],"27642961":[0,885879,[["HAND",1,238]]],"27655513":[0,2061],"27657173":[0,303359],"27660735":[0,294931],"27664101":[0,597],"2766877":[0,57351],"27693363":[0,565471],"27699122":[0,32845],"27704731":[0,32943],"27705190":[0,835799,[["MZONE",1,260]]],"2772236":[0,37],"2772337":[0,311637],"27744077":[1,1],"27750191":[0,116],"27753563":[0,17423],"27755794":[0,557181,[["DECK",1,465]]],"27756115":[0,647286,[["MZONE",1,154]]],"27762803":[0,1],"27769400":[0,373],"27770341":[1,33824],"27780618":[0,567454,[["DECK",1,8],["GRAVE",1,8]]],"27781371":[0,778367,[["DECK",1,453]]],"27782503":[0,524549,[["MZONE",1,4157]]],"27784944":[0,729213],"27796375":[0,559247,[["DECK",1,180]]],"2779999":[0,261],"27813661":[0,573836,[["DECK",1,153]]],"27821104":[0,573516,[["DECK",1,4157],["MZONE",1,4157]]],"27822206":[0,295069],"27827272":[1,16646],"27827903":[0,49413],"2783661":[0,581678],"27863269":[0,81925],"27868563":[0,32885],"27869883":[0,8198],"27870033":[0,21],"27870337":[0,623660,[["DECK",1,354],["HAND",1,354]]],"27873305":[0,573605],"27877771":[0,32908],"27882993":[0,32893],"27895597":[0,557133,[["DECK",1,49],["MZONE",1,49]]],"27911549":[1,76],"27918365":[0,566191,[["DECK",1,254]]],"27918963":[0,630941,[["MZONE",1,179]]],"2792265":[1,0],"27923575":[0,114709],"27927359":[1,0],"27944249":[0,540757,[["GRAVE",1,16]]],"27946124":[0,647287,[["MZONE",1,8536]]],"27967615":[1,0],"27970830":[0,614622,[["GRAVE",1,32]]],"27971137":[0,32845],"27978707":[0,844663,[["HAND",1,154]]],"27979109":[0,107679],"27980138":[0,16532],"27993919":[0,557133,[["DECK",1,354]]],"27995943":[0,32910],"28002611":[0,559140,[["HAND",1,38]]],"28004531":[2,835807],"28016193":[0,16645],"2801664":[0,557157,[["MZONE",2,311]]],"28031913":[0,573477,[["MZONE",1,278]]],"28039390":[0,936023,[["GRAVE",1,173]]],"28053106":[0,557196],"28053763":[0,98374],"28062325":[0,8262],"28066831":[0,827486,[["GRAVE",1,16]]],"28106077":[1,65541],"2810642":[0,33149],"28112535":[0,49413],"28115467":[0,573573],"28118128":[0,76],"28120197":[1,1],"28121403":[1,260],"28124263":[0,524405],"28126717":[0,561197,[["DECK",1,365],["HAND",1,365]]],"28139785":[0,32927],"28143384":[0,305247],"28143906":[1,37],"28150174":[0,57350],"2815176":[0,712727],"28151978":[0,188583],"28168628":[0,557301,[["GRAVE",1,405],["HAND",1,405]]],"28168762":[0,524549],"28174796":[0,704629,[["MZONE",2,299]]],"28183605":[0,606228,[["GRAVE",1,41]]],"28189908":[0,843966,[["MZONE",1,39]]],"28190303":[0,557089],"28194325":[0,557197,[["DECK",1,4207]]],"2819435":[0,557263],"28201945":[0,557133],"28226490":[0,575565,[["DECK",1,385]]],"28234578":[0,53252],"28240337":[0,32853],"28265983":[0,639239,[["MZONE",1,201]]],"28270534":[0,835668,[["GRAVE",1,309]]],"28273805":[0,835830,[["GRAVE",1,4157],["MZONE",2,4157]]],"28279365":[0,16468],"28284902":[0,589828],"282886":[0,565359,[["DECK",1,116]]],"28290705":[0,40966],"28292031":[0,827415,[["MZONE",1,371]]],"28297833":[0,135180],"28306253":[0,557294,[["DECK",1,406]]],"2830693":[0,508021],"28325165":[0,541205,[["GRAVE",1,205]]],"28331069":[0,533071],"2833249":[1,4],"28332833":[0,157],"28340377":[0,107639],"2834264":[0,434294],"28346136":[0,565335],"28348537":[0,1],"28348939":[0,100],"28355718":[0,294997],"28357177":[1,16516],"28358902":[1,16406],"28363749":[0,0],"28369508":[0,811167,[["DECK",1,237],["GRAVE",1,237],["MZONE",1,237]]],"28373620":[0,541077,[["GRAVE",1,383]]],"28378427":[1,8303],"28388296":[0,557133,[["DECK",1,36]]],"28388927":[0,582286,[["DECK",1,303]]],"28400508":[0,565334],"28403802":[0,821471],"28406301":[0,583167,[["DECK",1,175],["MZONE",1,175]]],"284224":[0,557445],"28423537":[0,581943],"28427869":[0,49253],"28429121":[0,524390],"2843014":[0,2141],"28454232":[0,578423],"28465301":[0,524288],"28470714":[1,4],"28486799":[0,66565],"28493337":[0,8230],"28497830":[0,98397],"28506708":[0,622693,[["HAND",1,62]]],"2851070":[1,261],"28529976":[0,73837],"28531163":[0,123652],"28534130":[0,835702,[["GRAVE",1,281],["HAND",1,281]]],"28553439":[1,16741],"28563545":[1,16644],"28565527":[0,57478],"28566710":[1,32877],"28570310":[0,57831],"28573958":[0,712823,[["GRAVE",1,68]]],"2857636":[0,58663],"28577986":[0,575564,[["DECK",1,116],["MZONE",1,116]]],"28593329":[0,24614],"28593363":[1,0],"28596933":[1,420],"28601770":[1,33029],"28604635":[0,262],"28617139":[0,827582],"28630501":[0,557229,[["DECK",1,179],["HAND",1,179]]],"28637168":[0,49236],"286392":[0,450775],"28642461":[0,557295,[["DECK",1,459]]],"28643791":[0,540676,[["MZONE",1,75]]],"28645123":[0,639061],"28649820":[1,69],"28651380":[0,319671],"28653611":[0,8444],"28654932":[0,4100],"28669235":[0,647303],"28674152":[0,565351],"28677304":[0,16901],"28692962":[0,708781,[["DECK",1,268],["MZONE",1,268]]],"28711704":[0,53287],"28715905":[0,573701,[["MZONE",1,355]]],"28720123":[0,573636],"28725004":[1,1],"28736826":[0,1],"28741524":[0,16468],"28754338":[0,8302],"28762303":[0,845943],"28770951":[0,574524],"28776350":[2,32901],"28781003":[0,565319],"28798938":[0,577613],"28803166":[0,837725,[["DECK",1,432],["GRAVE",1,432]]],"28806532":[0,778325,[["GRAVE",1,265]]],"2881864":[0,557060],"28827503":[0,295159],"28859794":[0,32768],"28865322":[0,586006,[["GRAVE",1,202]]],"28868394":[0,909431],"28877100":[0,524289,[["MZONE",1,4121]]],"28877382":[0,557261,[["DECK",1,466]]],"28877602":[0,524388,[["HAND",1,24654]]],"28884172":[0,581717,[["GRAVE",1,84]]],"28890974":[0,32868],"28903523":[0,115204],"28904860":[0,643077],"28912357":[0,581855,[["GRAVE",1,114]]],"28927782":[0,639060,[["GRAVE",1,41],["MZONE",1,41],["SZONE",1,41]]],"28929131":[0,33805],"28933734":[1,16532],"28954097":[0,303711],"28957126":[0,843967,[["DECK",1,297],["HAND",1,297]]],"28958464":[0,49236],"28966434":[0,573700,[["MZONE",1,49]]],"2896663":[0,647375,[["DECK",1,126],["MZONE",1,4223]]],"28968609":[0,311671],"28981598":[0,57430],"28985331":[0,2060],"28990150":[0,0],"29013526":[0,41062],"29021114":[0,557165,[["DECK",1,81]]],"2903036":[1,8294],"29047353":[0,82005],"29053656":[0,33365],"29062925":[0,32844],"2906939":[0,575661,[["MZONE",1,484]]],"29071332":[0,82005],"29081251":[0,35037],"29085954":[0,565319],"29087919":[0,573524],"29088922":[0,558085,[["MZONE",1,49]]],"29092121":[0,573679,[["DECK",1,229],["MZONE",2,229]]],"29095457":[0,840247,[["MZONE",1,441]]],"29095552":[0,260],"29099860":[0,557295,[["DECK",1,252],["HAND",1,252]]],"29107423":[0,434366],"29111045":[0,827486,[["DECK",1,172]]],"29114773":[0,565422,[["DECK",1,8214],["HAND",1,8214]]],"29116732":[0,100],"29139104":[0,41062],"291414":[0,524382],"29143457":[0,639189,[["GRAVE",1,121]]],"29143726":[0,49237],"29146185":[0,541111,[["GRAVE",2,4206]]],"29155212":[1,32769],"29157292":[0,623645,[["DECK",1,442]]],"29169993":[0,837877,[["GRAVE",1,159]]],"29177818":[0,295157],"29185231":[0,1],"29189613":[0,622669,[["DECK",1,201]]],"29208536":[0,57863],"29216198":[0,4],"29216967":[0,526348,[["DECK",1,4227]]],"29223325":[0,606509,[["DECK",1,151]]],"29228350":[0,84228],"29228529":[1,24758],"2924048":[0,525061,[["MZONE",1,17]]],"29246354":[0,8303],"29251488":[0,581887,[["DECK",1,406]]],"29253591":[0,589892],"2926176":[1,17157],"29265962":[0,114749],"29267084":[1,65541],"29280200":[0,565423,[["DECK",1,405]]],"29280589":[0,819319],"29284413":[0,319742],"29296344":[0,582006],"29301450":[0,184341],"29302858":[0,565678,[["DECK",1,405]]],"29303524":[0,49317],"2930675":[0,737413,[["MZONE",1,268]]],"29307554":[0,16389],"29311166":[0,8311],"2932235":[0,303231],"29325276":[0,303191],"29330706":[0,65540],"29343734":[0,131077],"29348048":[0,434263],"29353756":[0,639013,[["MZONE",1,4223]]],"293542":[0,819453,[["DECK",1,39]]],"29354228":[0,557300],"29357687":[0,49941],"29357956":[0,532559,[["DECK",2,4121]]],"29369059":[0,540916],"29374928":[0,434271],"29380133":[1,37],"29389368":[1,5],"29400787":[0,524429,[["DECK",1,141]]],"29401950":[1,135428],"29415459":[0,581943,[["GRAVE",1,268]]],"29417188":[0,32772],"29423048":[0,174287],"29424328":[0,9],"29432356":[0,565327,[["DECK",1,196]]],"29432790":[0,4222],"29436665":[0,37],"29439831":[0,696479,[["DECK",1,443],["GRAVE",1,443]]],"29455728":[0,8278],"29477860":[0,114949],"29479265":[0,49413],"2948263":[0,557605],"29491334":[0,565343,[["DECK",1,210]]],"29508346":[0,32805],"29510428":[0,57567],"29515122":[0,41238],"29537493":[0,557196,[["DECK",1,355]]],"29549364":[1,65536],"295517":[1,36],"29552709":[0,540821,[["GRAVE",1,16]]],"2956282":[0,8983],"29570824":[0,557807,[["DECK",1,468],["DECK",3,468]]],"29587993":[0,574373],"29590752":[0,82213],"29590905":[0,5],"29595202":[0,69645],"29596581":[0,696575,[["DECK",1,284]]],"29599813":[0,581743,[["DECK",1,396]]],"29601381":[0,581943,[["MZONE",1,341]]],"29603180":[0,49412],"29612557":[0,16661],"29616929":[0,773],"29618570":[1,8231],"29628180":[0,557829,[["MZONE",1,264]]],"29649320":[0,106687],"296499":[1,106501],"29650040":[0,557445],"29654737":[1,51],"29666221":[0,552966],"29669359":[0,57606],"29687169":[0,93],"2971446":[0,32941],"29716911":[0,49157],"29719112":[0,295167],"29724053":[0,65540],"29726552":[0,533031],"29735721":[1,11055],"29762407":[1,73838],"29765339":[0,167949],"2978414":[0,57447],"29792472":[0,754477,[["MZONE",1,467]]],"29795530":[0,278551],"2980764":[0,4],"29826127":[0,540820,[["GRAVE",2,6]]],"29834183":[0,81925],"29838323":[0,836062,[["DECK",1,234]]],"29843091":[1,68],"29863101":[0,533542,[["HAND",1,4175]]],"2986553":[0,100],"29867611":[0,606215],"29876299":[0,631983],"29876529":[0,8454],"29882827":[0,827647,[["DECK",1,448],["GRAVE",1,448],["HAND",1,448]]],"298846":[0,835607],"29884951":[0,61815],"29888389":[0,532654,[["DECK",1,58]]],"29904964":[0,557173],"29905795":[0,524388,[["HAND",1,53]]],"29913783":[0,831607,[["MZONE",1,211]]],"2992036":[0,836055,[["MZONE",1,20499]]],"2992467":[0,32885],"29925614":[0,647295],"29927283":[0,557261,[["DECK",1,477]]],"29929832":[1,0],"29934351":[0,525061,[["MZONE",1,4129]]],"29942771":[0,559197,[["DECK",1,42],["GRAVE",1,42]]],"2994495":[0,16644],"29947751":[0,1],"29948294":[0,297149],"29951323":[0,32773],"29975188":[0,32885],"29981921":[0,557829,[["MZONE",1,4157]]],"29981935":[0,1024095],"29996433":[0,32845],"29999161":[0,540900,[["MZONE",1,88]]],"30010480":[0,33],"30012506":[0,149],"30013902":[0,835703],"30037118":[0,294935],"30042158":[0,9254],"30064423":[0,36869],"30068120":[0,303222],"30068809":[0,827582,[["DECK",1,320]]],"30069398":[0,68],"30079770":[0,32773],"30086349":[0,16509],"30095833":[0,57687],"30100551":[0,566551],"30106950":[0,557133,[["DECK",1,158]]],"30109445":[0,1084],"30114823":[0,559293],"30118200":[0,57639],"30118701":[0,32871],"30118811":[0,33005],"30123142":[0,16389],"30126992":[0,57407],"30127518":[0,2108],"30128445":[0,188511],"30131474":[0,639061,[["GRAVE",1,258],["MZONE",1,271]]],"30138615":[0,98309],"30155789":[0,114695],"30163008":[0,49508],"30170981":[1,2],"30190809":[1,3],"30194529":[0,560229,[["HAND",1,253]]],"3019642":[0,16405],"30208479":[1,0],"30213599":[0,549126],"30221870":[0,582503,[["MZONE",1,19]]],"30227494":[0,32801],"30230789":[0,524429],"30241314":[0,196716],"30243636":[1,0],"3026686":[0,688268,[["DECK",1,290]]],"3027001":[1,65797],"30270176":[0,557093],"30271097":[0,581972],"30275298":[0,32911],"30276969":[0,0],"30284022":[0,446647],"30286474":[0,582151,[["MZONE",1,252]]],"30291086":[0,190516],"30299166":[0,565271,[["GRAVE",1,62]]],"30303854":[0,442740],"3030892":[0,524381,[["DECK",1,4121]]],"30312361":[0,53270],"30314994":[1,1],"30327674":[0,41079],"30328508":[0,575757,[["DECK",1,157]]],"30334522":[0,32804],"30336082":[0,573613,[["DECK",1,426]]],"30338466":[0,671892,[["GRAVE",1,136],["REMOVED",1,136]]],"30339825":[0,311639],"30341772":[0,524549,[["MZONE",1,4223]]],"30342076":[0,163925],"30348744":[0,573797],"30350202":[0,717407],"30353551":[1,98380],"303660":[1,65540],"30373970":[0,557308,[["DECK",1,420]]],"30382214":[0,566383,[["MZONE",1,230]]],"30392583":[0,786591,[["DECK",1,204]]],"30394645":[0,575733,[["GRAVE",1,325]]],"30397786":[0,582511],"30398342":[0,622669,[["DECK",1,158]]],"30399511":[0,524428,[["DECK",1,2]]],"3040496":[0,434423],"30411385":[0,49556],"30426226":[0,4],"30430448":[0,578125],"30432463":[0,565311],"30435145":[0,528437,[["HAND",1,7]]],"30439101":[0,582287,[["DECK",1,326]]],"30450531":[1,540756],"30451366":[1,49],"30453613":[0,98444],"30459350":[0,65536],"30461781":[1,1036],"30464153":[0,4],"3048768":[0,565375],"30488793":[0,5],"30492798":[0,1],"30494314":[0,16405],"30500113":[0,835743,[["DECK",1,186],["GRAVE",1,186]]],"30502181":[0,606221,[["MZONE",1,56]]],"30525991":[0,13],"30531525":[1,78],"30537973":[0,123311],"30539496":[0,33141],"30548775":[0,82005],"3055018":[0,640093,[["DECK",1,429]]],"30552375":[0,49157],"3055837":[1,37],"30562585":[0,541047,[["GRAVE",1,11]]],"3056267":[1,16389],"30575681":[0,641036,[["DECK",1,8314]]],"30576089":[0,49397],"30581601":[0,622703],"30583090":[0,565291,[["DECK",1,8]]],"30585393":[0,147540],"30587695":[0,57430],"30600344":[0,261],"30603688":[0,8367],"30604579":[0,827991,[["GRAVE",1,24642]]],"30606547":[1,65541],"30607616":[0,299093],"30608985":[0,16468],"30643162":[0,4],"3064425":[0,869175,[["MZONE",1,154]]],"30646525":[0,261],"3064783":[0,558181],"30650147":[0,540740],"30653113":[1,65573],"30674956":[0,49373],"30676200":[0,114989],"30680659":[0,106751],"30683373":[1,16644],"30691817":[0,557197,[["DECK",1,299]]],"30698243":[0,36948],"3070049":[0,1],"30707994":[1,5],"3072077":[1,295095],"3072808":[0,835669],"30741334":[0,41990],"30741503":[0,704525],"30748475":[0,2052],"30752324":[0,34172],"30757127":[0,567359],"30757396":[0,32773],"30761649":[0,573445],"30765615":[0,295031],"30770156":[0,106670],"30778711":[1,16],"3078380":[0,41062],"3078576":[1,1],"30786387":[0,835743,[["GRAVE",1,230]]],"30794966":[0,524341],"30802207":[0,639253],"30811116":[0,57671],"30822527":[0,5],"30829071":[0,638996,[["GRAVE",1,348],["SZONE",1,348]]],"30834988":[1,65540],"30845999":[0,524293],"3084730":[0,245813],"30860696":[1,1],"30864377":[0,565326,[["DECK",1,4121]]],"30875635":[0,585982,[["DECK",1,31]]],"30888983":[1,775],"30907810":[0,558117],"30913809":[0,630959],"30914564":[1,1028],"30915572":[0,102],"30922149":[0,1036],"30929786":[0,630927,[["DECK",1,121],["DECK",1,124]]],"30936186":[0,565359,[["DECK",1,29]]],"30945251":[0,836021],"30964246":[0,901374,[["DECK",1,449]]],"3096468":[0,131109],"30968774":[0,33813],"30979619":[0,573524,[["GRAVE",1,238]]],"30983281":[0,565367],"30989084":[0,585967,[["DECK",1,201],["HAND",1,201]]],"30996652":[0,540764,[["GRAVE",1,331]]],"30998403":[0,582455],"31000575":[1,204],"31002402":[0,557156],"31006879":[0,634031],"31010081":[0,559533],"3103067":[1,49412],"31034919":[0,3125],"31036355":[1,4],"31038159":[0,57527],"31042659":[0,163957],"31044787":[0,5],"31053337":[0,98437],"3105404":[0,975030,[["HAND",1,4167]]],"31059809":[0,311415],"31061682":[0,565487,[["DECK",1,210],["HAND",1,210]]],"31066283":[1,0],"31076103":[1,98413],"31077447":[0,16405],"31086840":[0,33093],"31102447":[0,573687,[["HAND",1,4]]],"31111109":[0,565266],"3111207":[0,163933],"31114334":[0,1],"31118030":[0,156],"31123642":[0,565342],"3113667":[0,32869],"3113836":[0,32],"31149212":[0,569455,[["DECK",1,393],["MZONE",1,393]]],"31173519":[0,1],"31175914":[0,16405],"3117804":[0,524292],"31178212":[0,49284],"31181711":[0,614439,[["MZONE",1,154]]],"31189536":[0,557261,[["DECK",1,142]]],"31213049":[0,549],"3121655":[0,294967],"31222701":[0,268],"31226177":[0,524645,[["HAND",1,253]]],"31230289":[0,557293,[["DECK",1,8581]]],"31241087":[0,35197],"31245780":[0,5],"31247589":[0,532559,[["DECK",1,4121]]],"31259606":[0,59551],"31281980":[0,49156],"31286915":[0,189207],"3129133":[0,297181],"31292357":[0,37],"3129527":[0,76],"3129635":[1,324],"31303283":[0,40962],"31305911":[1,5],"31313405":[0,49493],"31314549":[0,32801],"31320433":[0,57383],"31322640":[0,631022],"31328739":[0,9254],"31339260":[1,0],"3134857":[0,180237],"313513":[0,532590],"31353051":[0,835933,[["DECK",1,258]]],"3136426":[1,65540],"3137279":[0,704629],"31374201":[0,622717,[["DECK",1,319]]],"31383545":[0,819356,[["DECK",1,4109]]],"31385077":[0,57462],"31386180":[0,49413],"31398842":[0,952543],"31411835":[0,573444],"31423101":[0,286870],"31425736":[0,558253,[["DECK",1,458]]],"31434645":[0,624783],"31437713":[0,40967],"31440046":[0,562301],"31440542":[1,16388],"31443476":[0,557133,[["DECK",1,258]]],"31444249":[0,598094],"31456110":[0,49412],"31458630":[0,820317],"31461282":[0,623621],"31464658":[0,41102],"3146695":[0,36869],"31467372":[0,98309],"31467949":[0,573797,[["HAND",1,276]]],"31472884":[0,24615],"31476755":[1,98309],"31480215":[0,41047],"3149401":[0,33045],"3149764":[1,17157],"31516413":[0,581991],"31525442":[0,295295],"31531170":[0,16389],"31531914":[0,557421,[["DECK",1,304]]],"31533473":[0,589852,[["DECK",1,476]]],"31533704":[0,565455,[["DECK",1,4123]]],"31539614":[0,57351],"31548215":[0,131637],"31548814":[0,532590],"31550470":[0,213061],"31552317":[0,901342,[["GRAVE",1,234]]],"31553716":[1,1],"31554054":[0,16469],"31557782":[0,33],"31560081":[1,16532],"31562086":[0,561357,[["DECK",1,383]]],"31563350":[0,106534],"31571902":[0,34821],"31588572":[2,639357],"31596518":[0,819421],"31600513":[0,368855],"31600845":[0,49405],"31603289":[0,565503,[["DECK",2,458],["GRAVE",1,458]]],"3160805":[0,100524],"31615285":[0,1],"31629407":[0,557165,[["DECK",1,264]]],"31632536":[0,17],"31643613":[0,557292,[["DECK",1,243],["HAND",1,4339]]],"3167439":[0,820021],"3167573":[0,32877],"31677606":[0,21509],"31683874":[0,36975],"31692182":[0,532774],"31699677":[0,303359],"31706048":[0,557196],"31709826":[1,294995],"3171055":[0,269],"31712840":[0,524383,[["GRAVE",1,4223]]],"31733941":[0,32869],"31755044":[0,20517],"31759689":[0,16389],"31764353":[0,45],"31764700":[0,261],"31766317":[0,16469],"31768112":[0,83013],"31772684":[0,184389],"31785398":[1,16388],"31786629":[1,174],"31786838":[0,837855,[["GRAVE",1,453]]],"31801517":[0,172051],"31809476":[0,442389],"31812496":[1,1],"31817415":[0,532823],"31822037":[0,557277,[["DECK",1,480],["GRAVE",1,462]]],"31826057":[0,835606,[["MZONE",1,4198]]],"31828916":[0,98396],"31829185":[1,319541],"31833038":[0,49157],"31834488":[0,24614],"31849106":[0,131084],"31855260":[0,688213],"31863912":[0,65668],"31887806":[0,565351,[["HAND",1,43]]],"31887905":[0,45],"31890399":[1,0],"31893528":[1,2],"31897444":[0,49237],"31904181":[0,524293,[["MZONE",1,4157]]],"31919988":[0,21],"31924889":[0,24839],"31930787":[0,122983],"31944175":[0,37],"31969219":[0,20756],"31971040":[0,557445,[["MZONE",1,419]]],"31975743":[0,57383],"31980955":[0,65541],"31986288":[0,85],"31987203":[0,33165],"31991800":[0,557196,[["DECK",1,208]]],"32003338":[0,57350],"32013448":[0,53437],"32015116":[1,98565],"32022366":[1,65536],"32036866":[0,819319,[["HAND",1,263]]],"32044231":[0,49236],"3204467":[0,540949],"32044675":[0,49373],"32056070":[0,65604],"32061192":[0,561230,[["DECK",1,447]]],"32061744":[0,573525,[["GRAVE",1,14]]],"32062913":[1,8454],"32065885":[0,5],"32086564":[0,65796],"32104431":[0,798846,[["DECK",1,215],["HAND",1,214]]],"3211439":[0,4],"32120116":[0,4476],"32126000":[0,99341],"32134638":[0,672261],"32138660":[0,49293],"32146097":[0,1029],"32152870":[0,835767,[["GRAVE",1,378]]],"32164201":[0,606245,[["MZONE",1,4223]]],"32175429":[0,835703],"32176662":[0,4],"32180819":[0,16645],"32181268":[0,0],"32202803":[0,4],"32207100":[0,8326],"32216688":[0,557197,[["DECK",1,463]]],"32224143":[0,581895],"32231618":[0,524396],"32232538":[0,581775,[["DECK",1,175],["MZONE",1,175]]],"32233746":[0,8967],"32236916":[0,41102],"32240937":[1,33],"32245230":[0,632943],"32247099":[0,123255],"32268901":[1,0],"32270212":[0,32877],"32271987":[0,3101],"32278723":[0,311415],"32281491":[0,622677,[["GRAVE",1,72],["MZONE",1,4223]]],"32289031":[0,696559],"32296881":[0,0],"32298781":[1,32773],"32302078":[0,59478],"32305461":[0,49511],"32314730":[0,581813,[["GRAVE",1,29]]],"32335697":[0,430164],"3233859":[0,49461],"32339440":[0,559245,[["DECK",1,136]]],"32349062":[0,49925],"32353566":[0,557229,[["DECK",1,296]]],"32354768":[0,558317,[["DECK",1,196]]],"32355828":[1,0],"32360466":[0,559244],"32362575":[1,136],"32391566":[0,101],"32391631":[0,33029],"32393580":[0,1],"32422602":[0,565839],"32437102":[1,0],"32441317":[0,16468],"32442017":[0,639469],"3244563":[0,16389],"32446630":[0,41031],"324483":[0,49413],"32448765":[0,524293],"32453837":[0,5],"32465539":[0,49237],"32467459":[0,557279,[["GRAVE",1,157]]],"32472237":[0,835933,[["DECK",1,258]]],"32476434":[0,49156],"32476603":[0,840029,[["DECK",1,258]]],"32480825":[0,559309,[["DECK",1,39]]],"3248469":[0,106543],"32484853":[0,41255],"32485271":[1,0],"32485518":[0,24726],"32491822":[0,53],"32519092":[0,0],"32530043":[0,41198],"32539892":[1,37],"32542011":[0,8533],"32543380":[0,309],"32548318":[0,557132],"32548609":[0,261],"32549749":[0,114708],"32557233":[0,565334],"32559361":[0,40967],"32566831":[0,566318,[["HAND",1,59]]],"32588805":[0,65549],"3259760":[0,4],"32600024":[0,557308,[["DECK",1,307]]],"32603633":[0,524374,[["GRAVE",1,4157]]],"32615065":[0,49223],"32617464":[0,53765],"32619583":[0,101],"32623004":[0,950357],"32646477":[0,40967],"32663969":[0,90391],"32665564":[0,639309,[["DECK",1,175]]],"32671443":[0,811222,[["GRAVE",1,49160],["MZONE",1,49160]]],"32679370":[0,76],"32687071":[0,565261],"32692693":[0,648247,[["GRAVE",1,355]]],"32696942":[0,8293],"32703716":[1,151557],"327051":[0,901204,[["GRAVE",1,336]]],"32710364":[0,589893,[["SZONE",1,4148]]],"32723153":[1,53],"32731036":[0,630975,[["DECK",1,349],["DECK",1,392]]],"32744558":[0,524388,[["HAND",1,2]]],"32750341":[0,524321],"32750510":[0,57639],"32751480":[1,0],"32752319":[1,1],"32754886":[0,4],"32756828":[0,647447,[["GRAVE",1,349]]],"32759190":[0,573630,[["DECK",1,467],["GRAVE",1,467]]],"32761286":[0,573845,[["GRAVE",1,36]]],"32762201":[0,41071],"32764863":[0,311382],"32768230":[0,835668],"32775808":[0,125],"32785578":[0,540973],"32787239":[0,32773],"3280747":[1,1036],"32807846":[1,140],"32809211":[1,0],"32825095":[0,17],"32828466":[0,365],"32828635":[0,270527],"32835363":[0,98309],"3283679":[0,526412,[["DECK",1,12366],["DECK",1,24654]]],"32841045":[0,557229,[["DECK",1,264]]],"32854013":[0,16644],"3285551":[0,98383],"32872239":[0,0],"32872833":[0,1],"3287359":[0,98413],"32875265":[0,557132,[["DECK",1,149],["DECK",1,4227]]],"32887445":[0,32924],"3289027":[0,704629],"32907538":[0,57349],"32909498":[0,577709,[["DECK",1,393]]],"32912040":[0,583951,[["DECK",1,226]]],"32918479":[0,35845],"32919136":[1,622597],"3292267":[0,189207],"32933942":[0,1],"32939238":[0,778711,[["GRAVE",1,43]]],"3294539":[0,33245],"32965616":[0,9015],"32975247":[0,41239],"3298689":[0,802935,[["HAND",1,4315]]],"32986898":[0,49413],"32991027":[0,557173,[["MZONE",1,47]]],"32991300":[0,114772],"32995007":[0,16389],"32995276":[0,42022],"32999573":[0,8225],"3300267":[0,581991],"33008376":[0,565358],"33015627":[0,32781],"33017655":[0,42038],"33017964":[0,342],"33022867":[0,37],"33026283":[0,49797],"33031674":[1,0],"33034646":[0,540676,[["MZONE",1,43]]],"33041277":[0,116],"33055499":[0,426462],"33057951":[1,16468],"33062423":[0,49413],"33066139":[1,82180],"33093439":[0,2101],"33099732":[0,104540],"33103459":[0,843935,[["DECK",1,153],["GRAVE",1,159],["MZONE",1,159]]],"33113958":[0,49308],"33114323":[1,196629],"33129626":[0,33653],"33145233":[0,1],"33158448":[0,557829],"33166263":[0,36885],"33171768":[0,569943],"33184167":[1,8486],"33184236":[0,540933],"33198837":[0,8967],"33202303":[0,573581,[["DECK",1,33]]],"33206889":[0,524293],"33212663":[0,33077],"33225925":[0,16388],"3322931":[0,32773],"33236860":[0,573703],"33244944":[1,117],"33245030":[0,8231],"33248692":[0,65557],"33250142":[0,704653],"33252803":[0,540740],"33256280":[0,573708,[["DECK",1,225]]],"33280639":[0,827487,[["DECK",1,214],["DECK",1,215]]],"33282498":[0,315477],"33296432":[0,557165,[["DECK",1,325]]],"33298291":[0,32893],"33300669":[0,565253],"33302407":[0,622597],"33302589":[0,557901,[["DECK",1,83]]],"33314479":[0,41071],"33318980":[0,57582],"33323657":[0,8198],"33325951":[0,164077],"33327029":[0,786655,[["DECK",1,225]]],"33331231":[0,573733,[["MZONE",1,4373]]],"33334269":[0,673820],"33347467":[0,53],"33365932":[0,295070],"33391067":[0,294933],"33393090":[0,32775],"33396948":[1,32],"33407125":[0,557173],"33413279":[0,24838],"33413638":[1,4],"33420078":[0,401526],"33423043":[1,4132],"33438265":[0,557863],"33438666":[0,32853],"33453260":[1,65537],"33455338":[0,40979],"33460840":[0,90230],"33467872":[0,57463],"33475154":[0,819327],"33491462":[0,57446],"33499794":[0,632983,[["GRAVE",1,401]]],"33503878":[0,573901,[["DECK",1,4332],["MZONE",1,4332]]],"33506331":[0,109],"33508719":[1,1060],"33537328":[0,5],"33541430":[0,558150],"33543890":[0,690240],"33545259":[0,565351],"33550694":[1,68],"33551032":[0,557149,[["DECK",2,135]]],"3355732":[0,557093],"3356494":[0,582071,[["HAND",1,123],["HAND",1,85]]],"33574806":[0,524304],"33578406":[0,614671,[["DECK",1,96]]],"33599853":[0,295060],"33609093":[0,639021,[["MZONE",1,311]]],"33609262":[0,557230,[["DECK",1,190]]],"3361010":[0,294997],"33611061":[0,559165,[["GRAVE",1,136]]],"33622465":[0,442581],"336369":[0,524365,[["DECK",1,16]]],"33652635":[0,566095,[["DECK",1,4121]]],"33655493":[0,4],"33656832":[0,32869],"336601":[0,49333],"33665663":[0,65541],"3366982":[1,1],"33676146":[0,90183],"33691040":[1,0],"33695750":[0,8196],"33698022":[0,49285],"33700664":[0,696479,[["REMOVED",1,493]]],"3370104":[0,82965],"33725002":[0,647510,[["GRAVE",1,4223]]],"33725271":[0,540692,[["GRAVE",1,50]]],"33731070":[0,101],"33737664":[1,229381],"33744268":[0,196612],"33746252":[0,0],"33750025":[0,311478],"33750856":[0,885271],"33760966":[0,442613],"3376703":[0,532607,[["DECK",1,5]]],"33767325":[1,5],"33773528":[0,778263,[["SZONE",1,348]]],"33776734":[0,229493],"33776843":[0,57606],"33779875":[0,122887],"33781156":[0,575501],"33782437":[0,1028],"33784505":[1,1541],"33787730":[0,835926],"33814281":[0,557205,[["MZONE",1,4271]]],"3381441":[0,4],"33822112":[0,693286,[["HAND",1,493],["REMOVED",1,493]]],"33823832":[0,32837],"33833230":[0,115204],"33837653":[0,50021],"33846209":[0,25862],"33854624":[0,53501],"33866130":[0,524365,[["DECK",1,42]]],"33872334":[0,123015],"33875961":[1,57623],"33878367":[0,706781,[["REMOVED",1,385]]],"33883834":[0,532515],"33897356":[0,33797],"33900648":[0,57639],"33904024":[0,74759],"33907039":[0,173],"33909817":[0,581886,[["GRAVE",1,144]]],"33911264":[0,32801],"33918636":[0,581751,[["GRAVE",1,154]]],"33925864":[0,577765,[["MZONE",1,393]]],"33945211":[0,843934,[["DECK",1,299],["GRAVE",1,299]]],"33950246":[1,65536],"33951077":[1,0],"3395226":[0,32870],"33955120":[0,297053],"33964637":[0,847926],"33970665":[0,540756],"33971095":[0,647173],"33972299":[0,557057,[["MZONE",1,2]]],"33977496":[1,261],"33981008":[0,558205,[["GRAVE",1,4206]]],"33995387":[0,970839,[["REMOVED",1,12296]]],"340002":[0,524421],"34001672":[0,573581,[["DECK",1,172]]],"34002992":[0,8226],"34004470":[0,41007],"34010534":[0,622629],"34016756":[1,16388],"34022290":[0,28727],"34022970":[0,32941],"34026662":[0,16388],"34029630":[1,114693],"34031284":[0,573525,[["GRAVE",1,15]]],"34034150":[0,41071],"34041788":[0,98540],"34047456":[0,184396],"3405259":[0,101],"34072799":[0,58095],"34079868":[0,557933,[["DECK",1,199],["DECK",1,218]]],"34086406":[0,43022],"34088136":[1,111],"34090915":[0,771157,[["GRAVE",1,392]]],"34093683":[0,557197,[["DECK",1,262]]],"34103656":[0,32772],"3410461":[0,794781,[["DECK",1,70]]],"34109611":[0,524289],"34116027":[0,32908],"34124316":[1,460],"34130561":[0,32885],"34137269":[0,32781],"34143852":[0,1],"34149150":[0,32869],"34149830":[0,65637],"34160055":[0,4],"34172284":[0,305407],"34187685":[1,24615],"34193084":[1,109],"34198387":[0,32869],"34206604":[1,32838],"3422200":[0,565631,[["DECK",1,234],["HAND",1,234]]],"34225426":[0,559133],"34230233":[0,803189,[["MZONE",1,6]]],"34235530":[0,557981],"34236961":[1,2084],"34242278":[0,42174],"34244455":[0,1],"34250214":[0,958718,[["DECK",1,142]]],"34251483":[0,32769],"34257001":[0,1],"342673":[0,32877],"34267821":[0,73831],"3428069":[0,123158],"3429238":[0,168053],"34293667":[0,297118],"34294855":[1,262231],"34298391":[0,623157],"34302287":[0,868631,[["SZONE",1,250]]],"34314989":[0,73982],"3431737":[0,8366],"34318086":[0,565486],"34323367":[0,573661,[["MZONE",1,198]]],"34325937":[0,786559],"34334692":[0,0],"3434362":[0,57575],"34351849":[0,524549],"34358408":[0,1],"34365442":[0,647943],"34370473":[1,260],"34379489":[0,5],"34408491":[0,1],"3441553":[0,713662,[["HAND",1,4420]]],"34419588":[0,549055,[["MZONE",1,164]]],"34433770":[0,835807],"34446231":[0,569951,[["DECK",1,187]]],"34447918":[0,704716,[["DECK",1,393],["MZONE",1,393],["REMOVED",1,393]]],"34449261":[0,540932,[["MZONE",1,173]]],"34456146":[0,712951,[["GRAVE",1,4373],["REMOVED",1,277]]],"34460239":[0,16780],"34471458":[0,557133,[["DECK",1,49]]],"34472920":[0,4],"34475451":[0,101],"34479658":[0,205],"34481518":[0,57623],"34487429":[0,649031,[["MZONE",1,4148],["SZONE",1,4148],["SZONE",2,4148],["SZONE",4,4148],["SZONE",5,4148]]],"34492631":[0,33],"34496660":[0,557213,[["DECK",1,4250]]],"34507039":[0,517],"34522216":[0,565253],"34528176":[0,639573],"34536828":[0,98561],"34541543":[0,49236],"34541863":[0,114693],"34541940":[0,558693],"34545235":[0,807],"34550857":[0,32909],"34559295":[0,33797],"34566435":[0,573460],"34568403":[0,131157],"34568783":[0,974999,[["GRAVE",1,2],["MZONE",1,2]]],"34572613":[0,689260,[["HAND",1,343]]],"34611551":[0,557132,[["DECK",1,273]]],"3461403":[0,98580],"34614289":[0,557605,[["MZONE",1,178]]],"34614910":[0,450679],"34620088":[0,426069],"34627841":[1,102],"34645790":[0,692325,[["REMOVED",1,493]]],"34646691":[1,65540],"34659866":[0,1045],"34664411":[0,17413],"34680482":[0,565327,[["DECK",1,113]]],"34688023":[0,566310,[["HAND",1,169]]],"34690953":[0,98407],"34694160":[1,98341],"34695290":[0,717479,[["REMOVED",1,343]]],"34707034":[0,573525,[["GRAVE",3,116]]],"34710660":[0,294931],"34717238":[0,773],"34721681":[0,639116],"34755994":[0,639117,[["DECK",1,336]]],"34761062":[0,4101],"34761841":[0,557167],"34767865":[0,270423],"34771947":[0,246061],"34773082":[0,557196,[["DECK",1,195]]],"34796454":[0,294996],"34800281":[0,835701],"34813443":[0,368727],"34813545":[0,524404],"34815282":[0,81925],"34822850":[0,557173],"34830502":[1,111],"34834619":[0,262262],"34838437":[0,557135],"34848821":[0,819293],"34853266":[1,16388],"3486020":[0,299349],"34873741":[0,32869],"34876719":[0,565255],"34884015":[0,122886],"34898052":[0,8214],"34904525":[0,172237],"34906152":[1,73734],"34909328":[0,57623],"34923554":[0,41214],"3492538":[1,0],"34926568":[0,33197],"3493058":[1,260],"34933456":[0,622660],"3493978":[1,100],"34945480":[0,532743],"34950192":[0,632902],"34959756":[0,180308],"34961968":[0,811031,[["MZONE",1,27]]],"3496543":[0,41061],"34966096":[0,454742],"34968834":[0,109],"34974462":[0,565359],"34976176":[0,584247],"34989413":[0,32772],"34995106":[0,307285],"35011819":[0,67077],"35014241":[0,41030],"35026117":[0,753965],"35027493":[1,41255],"35035481":[0,442709],"35035985":[0,49557],"35037880":[0,557069,[["MZONE",1,4109]]],"35050257":[0,93],"35057188":[0,164164],"35058588":[0,811029,[["GRAVE",1,227],["MZONE",1,227]]],"35058857":[0,16437],"35059553":[1,65536],"3507053":[0,557061],"35073065":[0,101],"35089369":[0,557133,[["DECK",1,158]]],"35095329":[0,835957],"35098357":[0,819413,[["MZONE",1,296]]],"35100834":[0,589933],"35103106":[0,25095],"3510565":[1,4],"35112613":[0,827574,[["HAND",1,85]]],"35125879":[0,639351,[["GRAVE",1,249],["HAND",1,249]]],"35129241":[0,647236],"35146019":[0,835798,[["GRAVE",1,259]]],"35149085":[1,16612],"35151572":[0,704701],"35167375":[0,311382],"35183584":[0,41207],"35183853":[0,524289,[["MZONE",1,136]]],"35187185":[0,573781,[["GRAVE",1,305]]],"35191415":[0,49269],"3519195":[0,827647],"35195612":[0,2060],"35199656":[0,573671,[["MZONE",1,251]]],"35209994":[0,16516],"35215622":[1,0],"35220244":[0,114693],"35224440":[0,524428,[["DECK",1,4121]]],"35240714":[0,753789,[["HAND",1,4109]]],"35252119":[0,59415],"35255456":[0,524404],"35259350":[0,70],"35261759":[0,41998],"35262428":[0,49237],"35263180":[0,58183],"35268887":[0,32836],"35269904":[0,98445],"35272499":[0,565358,[["DECK",1,4339]]],"35283277":[0,114756],"35306215":[0,567487],"35307484":[0,573525],"35311929":[0,32845],"35316708":[1,0],"35329581":[0,49236],"35330871":[0,583719,[["HAND",1,177]]],"35334193":[0,53765],"3534077":[0,49236],"35346968":[1,65536],"3536537":[0,16645],"35371948":[0,639117],"35380371":[0,623037],"35394356":[0,319511],"35405755":[0,49269],"35419032":[0,630958,[["DECK",1,10]]],"35429292":[1,16405],"3544583":[0,0],"35448319":[0,450903],"35464895":[0,524413],"35479109":[0,114852],"35480699":[0,33797],"35486099":[0,606260,[["GRAVE",1,4148]]],"35487920":[0,581783],"35488287":[0,557173],"3549275":[1,4],"35494087":[0,557157],"35498188":[0,270391],"35514096":[0,16709],"35537251":[0,557156],"35537860":[0,16645],"35539880":[0,82005],"35544402":[0,843926,[["GRAVE",1,83],["MZONE",1,83]]],"35546670":[0,568374],"35550352":[0,573613,[["DECK",1,405],["HAND",1,405],["MZONE",1,405]]],"35552985":[0,294997],"35561352":[0,533255],"35563539":[1,5],"35569555":[0,624813,[["MZONE",1,325]]],"35577420":[0,593933],"35595518":[0,57639],"3560069":[0,33877],"35606858":[0,43231],"35614780":[0,41063],"35618217":[0,581791],"35618486":[0,16645],"35622739":[0,696511,[["DECK",1,70],["GRAVE",1,4167]]],"35629124":[0,32870],"35631584":[0,623621],"35638627":[0,1],"35645105":[0,573580,[["DECK",1,295]]],"35659410":[0,639204],"3567660":[0,49156],"35686187":[1,261],"35697544":[0,50061],"35699":[0,573821,[["GRAVE",3,238]]],"35705817":[0,32892],"35726888":[0,34828],"3574681":[0,622716],"35752363":[1,0],"35756798":[0,49173],"3576031":[0,558085],"35761342":[0,692453,[["REMOVED",1,493]]],"35762283":[1,66567],"35763582":[0,827999,[["DECK",1,223],["GRAVE",1,223]]],"35770983":[0,958583],"35772782":[0,40967],"35778533":[0,57605],"35781051":[0,526437,[["HAND",1,5]]],"35787450":[0,4],"35798491":[1,581633],"3580032":[0,827486,[["DECK",1,4218]]],"35800511":[0,614455,[["MZONE",1,154]]],"35803249":[0,98597],"35809262":[1,21],"35815783":[0,557228],"35817848":[0,312407],"35818851":[0,581783,[["GRAVE",1,217]]],"35834119":[0,311639],"35842855":[0,49461],"35844557":[0,557245],"35848254":[0,100],"35866404":[0,33],"35870016":[0,573444,[["MZONE",1,252]]],"35871958":[0,565327,[["DECK",1,141]]],"35877582":[0,114693],"35884610":[0,643237],"35886170":[0,565501,[["DECK",1,130]]],"35906693":[0,606287,[["MZONE",1,4223]]],"35911108":[0,57606],"3594985":[0,631279,[["DECK",1,208]]],"35950025":[0,540757],"35952884":[0,33605],"35956022":[0,4],"359563":[0,8198],"35960413":[0,57447],"35975813":[1,57345],"3598351":[0,558117],"35984222":[0,360789],"35989913":[0,622673],"35998832":[0,830655,[["DECK",1,353]]],"36006208":[0,549126],"36010310":[0,960639,[["MZONE",1,353]]],"36016907":[0,192631],"36021814":[1,8279],"36029076":[0,1],"3603242":[0,57638],"36033786":[0,49156],"36039163":[1,29],"36042004":[0,77],"36042825":[0,83205],"36045450":[0,16389],"36046926":[0,16653],"3606728":[0,540677],"36076683":[0,40963],"36088082":[0,1],"36092504":[0,561172],"36099130":[0,639093,[["MZONE",1,336]]],"36099620":[0,12],"36100154":[0,589829],"36107810":[0,20500],"36111775":[0,1037],"36114945":[0,442966],"3611830":[0,41967],"36148308":[0,647495],"36183881":[0,28678],"36187051":[0,51389],"36197902":[0,909431],"36205132":[0,573565,[["GRAVE",1,276],["HAND",1,276]]],"36218106":[0,323639],"36224040":[0,836703],"36227804":[0,540756,[["GRAVE",1,58]]],"36239585":[2,737365],"36247316":[0,540741],"36256625":[0,0],"36261276":[1,53252],"36262024":[1,102],"36270527":[0,717039,[["DECK",1,486],["MZONE",1,462]]],"3627449":[1,0],"36278828":[0,49156],"36280194":[1,16533],"3629090":[0,157],"36318200":[0,8311],"36319131":[0,114709],"36320744":[0,563421],"36322312":[0,573733],"36326160":[0,557165],"36328300":[0,860287,[["GRAVE",1,4148]]],"36331074":[0,581670,[["MZONE",1,16]]],"36346532":[0,641052],"36350300":[0,32845],"3635138":[0,49533],"36352429":[0,141],"36354007":[1,261],"36361633":[1,1],"36368606":[0,295255],"36376145":[0,49159],"36378044":[0,99589],"36378213":[0,524372],"36400569":[0,835671,[["MZONE",1,4227]]],"36405256":[0,49237],"36407615":[0,4],"36415522":[0,630863,[["DECK",1,159]]],"3642509":[0,1],"36426778":[0,819391,[["DECK",1,219]]],"36429703":[0,557133],"3643300":[1,1],"36436372":[0,843806,[["DECK",1,4227],["MZONE",1,4227]]],"36442179":[0,49156],"36458063":[0,293],"36468556":[1,4],"36472900":[0,0],"3648368":[0,57382],"36484016":[2,5141],"36492575":[0,819319],"36494597":[0,446551],"36499284":[0,82212],"365213":[0,66669],"36521307":[0,565487,[["DECK",1,306]]],"36521459":[0,524341],"36523152":[0,524341],"36527535":[0,524321],"36539330":[0,49189],"36553319":[0,577637],"36556781":[0,651287,[["GRAVE",1,41]]],"36560997":[0,632870,[["MZONE",1,29]]],"36562627":[1,65537],"36565699":[0,135181],"36569343":[0,34829],"3657444":[0,29750],"36577931":[0,835743,[["DECK",1,356],["GRAVE",1,349]]],"36584821":[1,131072],"36586443":[0,524292,[["MZONE",1,12296]]],"36591747":[0,643095,[["GRAVE",1,348]]],"3659803":[2,4112],"36607978":[1,0],"36608728":[0,49269],"36609518":[0,573781,[["GRAVE",1,338],["MZONE",1,338]]],"36614113":[0,573765],"36623431":[0,827575,[["HAND",1,29]]],"36625827":[0,16661],"36629203":[0,260],"36629635":[0,32871],"36630403":[0,315477],"36637374":[0,819452],"36643046":[0,540756,[["GRAVE",1,4119]]],"36668118":[0,557173,[["GRAVE",1,258],["HAND",1,258]]],"36672909":[0,315511],"36687247":[0,819357,[["DECK",1,39]]],"36690018":[0,540676,[["MZONE",1,5]]],"36693940":[0,540756],"36694815":[0,41062],"36704180":[0,828535],"36708764":[1,261],"36709484":[0,835711],"36717258":[0,0],"36730805":[0,557133,[["DECK",1,8214]]],"36733451":[0,184461],"36734924":[0,837853,[["DECK",1,221]]],"36736723":[0,843959,[["GRAVE",1,4119]]],"36737092":[0,8262],"36742774":[0,8279],"36745317":[0,583806,[["MZONE",1,386]]],"36750412":[0,1],"36757171":[0,581670,[["HAND",1,10]]],"36768783":[0,49252],"36776089":[0,8327],"3679218":[0,566383,[["DECK",1,274]]],"36795102":[0,622831,[["DECK",1,4148],["DECK",1,8244]]],"36809777":[0,35844],"3682106":[1,16644],"36834155":[0,565266,[["GRAVE",1,85]]],"368382":[0,541217],"36841733":[0,532551],"36848764":[0,49213],"36849933":[0,33893],"3685372":[0,582111,[["DECK",1,131]]],"36857073":[0,581727,[["GRAVE",1,4165]]],"36868108":[1,65540],"36870345":[0,606565,[["HAND",1,41]]],"36890111":[0,581854,[["GRAVE",1,4227]]],"36894320":[0,647295,[["GRAVE",1,74],["HAND",1,74]]],"36898537":[0,16901],"36916401":[0,581718,[["GRAVE",1,4228]]],"36920182":[0,688212],"3693034":[0,836119,[["MZONE",1,17]]],"36931229":[1,40967],"36935434":[0,101],"36953371":[0,277],"36956512":[0,565287],"36970611":[0,913599,[["DECK",1,193]]],"36974120":[0,32869],"36975314":[0,81925],"36982581":[0,802932,[["GRAVE",1,58],["HAND",1,58]]],"36995273":[0,237573],"37006702":[0,229493],"37007105":[0,217364],"3701074":[0,65540],"37011715":[0,16469],"37021315":[0,295125],"37038993":[0,1],"37042505":[0,16903],"37043180":[1,4100],"37053871":[1,65541],"37055344":[0,638981,[["MZONE",1,141]]],"37057012":[0,1],"37057743":[0,57494],"37061511":[0,49303],"37083210":[1,261],"37092104":[0,320087],"37101832":[1,16516],"37104630":[0,24869],"37115575":[0,524663],"37115973":[0,524292],"37119142":[0,573685],"37120512":[1,0],"37129797":[0,50293],"37132349":[0,524388,[["HAND",1,15]]],"3715284":[0,557388,[["DECK",2,24595]]],"37164373":[0,581694,[["GRAVE",1,113]]],"37168514":[0,4],"37169670":[0,16469],"3717252":[0,33799],"37192109":[0,839829,[["GRAVE",1,193]]],"37195861":[0,573589],"37198732":[0,24614],"37209439":[0,622597,[["MZONE",1,175]]],"37231841":[1,99364],"3723262":[0,49271],"37241623":[0,8965],"37256135":[0,573524,[["GRAVE",1,326]]],"37256334":[0,573444],"37260677":[0,647703],"37260946":[0,114708],"37261776":[0,7],"37267041":[1,65540],"37279096":[0,622733],"37279508":[0,57431],"37300735":[0,21],"37301660":[0,0],"373085":[0,32780],"37310367":[0,16997],"37313338":[0,835831,[["GRAVE",1,386]]],"37313786":[1,1061],"37318031":[0,524548],"37322745":[0,524429,[["DECK",1,42]]],"37337327":[0,557125],"3734202":[0,630990],"37343995":[0,557167],"37349495":[0,540821,[["GRAVE",1,42]]],"37351133":[2,819829],"37354507":[0,557069,[["DECK",1,97]]],"37364101":[0,116741],"37383714":[1,79],"37390589":[1,16391],"3739500":[0,41326],"37405032":[0,557173],"37406863":[1,36],"37412656":[0,541076,[["GRAVE",1,12296]]],"37414347":[0,566023],"37421075":[0,8310],"37421579":[1,0],"37426272":[0,57599],"37432075":[0,966876],"37433748":[0,647207,[["MZONE",1,238]]],"3743515":[0,41255],"37436476":[0,65557],"37440988":[0,565271,[["GRAVE",1,4148]]],"37442336":[0,49734],"37444964":[0,970773,[["MZONE",1,305]]],"37445295":[0,573525,[["GRAVE",1,157]]],"37457534":[0,540677],"37458564":[0,57599],"37469904":[0,557197,[["DECK",1,242]]],"37474917":[0,40966],"37478723":[0,115197],"37480144":[0,16388],"37491810":[0,49421],"37495766":[0,647551,[["GRAVE",2,395]]],"37507488":[1,16613],"37511832":[0,262301],"37517035":[0,835671],"37520316":[1,16388],"3752422":[0,573444,[["MZONE",1,159]]],"37531679":[0,639165,[["DECK",1,428]]],"37534148":[0,311381],"37542782":[0,622613],"37552929":[0,98405],"37557626":[0,540805,[["MZONE",1,58]]],"37561138":[0,557228,[["DECK",1,46],["HAND",1,46]]],"37576645":[1,1028],"3758046":[0,565471,[["DECK",1,174]]],"37580756":[1,16645],"37582948":[0,622729,[["MZONE",1,8529]]],"37613663":[0,524398],"37617348":[0,622733,[["DECK",1,395]]],"37620434":[1,16388],"37626500":[0,0],"37629703":[0,827583],"37630732":[1,32768],"37649320":[0,565423,[["DECK",1,212]]],"37654623":[0,819453,[["DECK",1,479]]],"37663536":[0,69],"37675138":[0,49429],"37675907":[0,565327,[["DECK",1,4119]]],"37678339":[0,41543],"37679169":[0,581727,[["DECK",1,210]]],"37683441":[0,573917,[["DECK",1,437],["GRAVE",1,251]]],"37683547":[0,294997],"37684215":[1,65536],"37694547":[0,524389],"37706769":[0,319647],"37720300":[0,49156],"37721209":[1,8454],"3773196":[1,131141],"37742478":[0,8359],"37744402":[1,16389],"37745740":[0,581782,[["GRAVE",1,159]]],"37745919":[0,573525,[["GRAVE",1,38]]],"3775068":[0,549117,[["GRAVE",1,227]]],"37750912":[0,837726,[["MZONE",1,163]]],"37752990":[0,524325],"37780349":[0,811063,[["MZONE",1,49160]]],"37781520":[0,583927,[["GRAVE",1,117]]],"37792478":[0,16404],"3779493":[0,53333],"3779662":[0,532559,[["DECK",2,4121]]],"37798171":[0,32769],"37799519":[0,172286],"37803172":[0,565358,[["DECK",2,4221]]],"37803970":[0,557189],"37806313":[0,574492,[["GRAVE",2,47]]],"37812118":[1,1028],"37818794":[0,41767],"37820550":[1,0],"37829468":[0,49429],"37839434":[0,557636],"3784434":[0,32773],"37869028":[0,2],"37880706":[0,49301],"37890974":[0,770140,[["DECK",1,276]]],"3790062":[0,8711],"37910722":[0,117],"37926346":[0,8967],"3792766":[0,671909,[["REMOVED",1,251]]],"37930737":[0,966741],"37931734":[0,558108],"37953640":[0,4],"37955049":[0,32802],"37957847":[1,5],"37961969":[0,32885],"37970940":[1,16389],"37972500":[0,573613,[["DECK",1,354]]],"37984162":[0,344087],"37984331":[0,524289],"37991342":[0,540933],"37993923":[0,49157],"38001022":[0,819799,[["GRAVE",2,135]]],"38007649":[0,557565,[["GRAVE",1,466]]],"38007744":[0,33],"38026562":[0,26743],"38030232":[0,49221],"38033121":[1,16],"38041940":[0,16469],"38044854":[0,573525],"38049541":[0,548902,[["MZONE",1,2]]],"38049934":[0,532758,[["GRAVE",1,57]]],"38053381":[0,557133,[["DECK",1,308]]],"38057522":[0,32941],"3806388":[0,188534],"38082437":[0,559197],"3810071":[1,0],"38105306":[0,100357],"38107923":[0,289143],"38109772":[0,24935],"38114652":[0,573629,[["DECK",1,484]]],"38120068":[0,9254],"38124994":[0,573589],"38129297":[0,4212],"38143903":[0,100869],"3814632":[0,57606],"38148100":[0,49669],"38167722":[0,9254],"38173725":[0,49269],"38179121":[0,41086],"38180759":[0,40967],"38192988":[0,319575],"3819470":[1,775],"38199696":[1,4],"38203732":[0,32900],"38210374":[0,114725],"38229962":[0,565327,[["DECK",1,368]]],"38247752":[1,16389],"38250531":[0,319575],"3825890":[0,524341,[["HAND",1,46]]],"38264974":[0,533],"38265153":[0,49413],"38267552":[0,57679],"38273745":[0,63670],"38275183":[1,25383],"38280762":[0,573751,[["GRAVE",2,4157]]],"3828844":[0,581887],"38296564":[0,81925],"38299233":[1,98565],"38318146":[0,73743],"38325384":[0,57423],"38331244":[0,565295,[["DECK",1,484]]],"38331564":[0,542093,[["DECK",1,134]]],"38339996":[0,565359,[["DECK",1,395]]],"38342335":[0,582703],"38354018":[0,57775],"38354937":[0,1],"38356857":[0,557132,[["DECK",1,58]]],"38363525":[0,442389],"38369349":[1,8231],"3837261":[0,41070],"38379052":[0,753861,[["REMOVED",1,449]]],"38383368":[0,296021],"38391684":[0,360501],"38395123":[0,943294,[["REMOVED",3,15]]],"38406364":[0,57463],"38409239":[0,163908],"3841104":[0,36949],"38411870":[1,261],"38412161":[0,20501],"3841833":[0,123070],"38423248":[0,118877],"38430673":[0,261],"38436986":[0,575645,[["DECK",1,385],["GRAVE",1,385]]],"38450736":[0,622645],"38459905":[0,835935,[["DECK",1,263],["MZONE",1,263]]],"3846170":[0,524381,[["DECK",1,17]]],"38468214":[0,49157],"38479725":[1,0],"38480590":[1,16406],"38491199":[0,8999],"38491852":[0,557260,[["DECK",1,419],["MZONE",1,419]]],"38492752":[0,671812,[["REMOVED",1,57]]],"38495396":[0,581782],"38502358":[0,565327,[["DECK",1,268]]],"38505587":[0,163965],"38511382":[0,844343],"38517737":[0,49463],"38520918":[1,1],"38522377":[0,542773,[["MZONE",1,19]]],"38525760":[0,524429,[["DECK",1,125]]],"38527680":[0,362687],"38528901":[0,549262,[["DECK",1,47]]],"38529357":[0,565502],"38532954":[0,836695,[["GRAVE",1,263],["MZONE",1,263]]],"38538445":[1,5],"38552107":[1,7],"38562933":[0,261],"38568567":[0,24615],"38572779":[0,303231],"38576155":[0,622732],"38589847":[0,65573],"38590361":[0,68],"3859859":[0,51565],"38601126":[0,90151],"38606913":[0,835607,[["MZONE",1,227]]],"38625110":[0,143391],"38628859":[0,567391,[["DECK",1,371],["GRAVE",1,371]]],"38643567":[0,614927,[["MZONE",1,86]]],"38648860":[0,557311,[["DECK",1,414]]],"38667773":[0,557156,[["HAND",1,156]]],"38669664":[0,622733,[["MZONE",1,352]]],"38670435":[1,65537],"38679204":[0,82183],"38680149":[0,24726],"3868277":[0,541724,[["GRAVE",3,39]]],"38694052":[0,57607],"38695361":[0,843959],"38699854":[1,16388],"38723936":[1,4180],"387282":[0,573580,[["DECK",1,84],["MZONE",1,84]]],"38730226":[1,33829],"38737148":[0,49461],"38742075":[1,81924],"38745241":[0,573693,[["DECK",1,113],["HAND",1,113]]],"38745520":[0,114821],"3875465":[0,557213,[["GRAVE",1,331],["MZONE",1,331]]],"38757297":[0,1060],"38761908":[0,446581],"38775407":[0,622831,[["DECK",1,430]]],"38776201":[0,819391],"38777931":[0,8454],"38783169":[0,4],"38784726":[0,524405],"38798785":[0,819327],"38811586":[0,311381],"38814750":[0,33661],"38815069":[0,541724,[["GRAVE",1,56]]],"38817295":[0,16949],"38834303":[0,6],"38837163":[0,41015],"38844957":[0,8311],"38848158":[0,573772,[["DECK",1,200]]],"38891741":[0,8999],"38898779":[0,18525],"38904695":[0,49957],"38910263":[0,557925],"3891471":[0,82005],"38916526":[0,565951],"38943357":[0,557212,[["DECK",1,298]]],"38960450":[0,98476],"3897065":[0,114693],"38973775":[0,565390,[["DECK",1,85]]],"38975369":[0,133],"38981606":[0,4],"38984832":[0,819422,[["DECK",1,477]]],"38988538":[0,541185],"38992735":[1,65542],"39000945":[0,549103,[["DECK",1,298]]],"3900605":[0,66820],"39015":[0,57454],"39016067":[0,49605],"39019325":[1,16644],"39024589":[0,565479],"39030163":[0,581894],"39030883":[0,57719],"39033131":[0,311383],"39037517":[0,40997],"39041550":[0,41319],"39041729":[0,8310],"39049051":[0,884989],"39053882":[0,835806,[["DECK",1,135],["MZONE",1,483]]],"39064822":[0,9255],"39078434":[0,115061],"39091951":[0,95],"3909436":[0,567487,[["DECK",1,262],["GRAVE",1,262]]],"39103226":[0,2053],"39109382":[0,647599],"39114494":[0,770293],"39118197":[0,1],"3912064":[0,5],"39122311":[0,82005],"39123673":[0,557980],"39131963":[1,65797],"39138610":[0,45655],"39139935":[0,57350],"39153655":[0,573621,[["MZONE",1,175]]],"39163598":[0,8454],"39168895":[1,1],"39180960":[1,36],"3918345":[0,1],"39185163":[0,299605],"39188539":[0,49287],"39191307":[1,93],"39210885":[0,573581],"39229392":[0,278551],"39238953":[2,206],"39246582":[0,557229],"39260991":[0,557196,[["DECK",1,206]]],"39261576":[0,811095],"39271553":[0,573692,[["DECK",1,263],["MZONE",1,263]]],"39272762":[0,40967],"39275698":[0,574492,[["MZONE",1,100]]],"39276790":[0,773],"39284521":[0,37],"39299733":[0,1],"39303359":[0,1],"39317553":[0,49237],"39321065":[0,49669],"39341885":[0,639133],"39343610":[0,21],"39354437":[0,557309,[["DECK",1,364]]],"39357122":[0,33029],"39373426":[0,901143],"39387565":[0,639061,[["GRAVE",1,59],["MZONE",1,59]]],"39389320":[0,40963],"39392286":[0,557212,[["MZONE",1,100]]],"39396763":[0,32869],"39399168":[1,0],"39402797":[0,16645],"39432962":[0,524388,[["HAND",1,130]]],"39439590":[0,101],"39440937":[0,32773],"39454112":[0,65536],"39468724":[0,571951,[["DECK",1,180]]],"39475024":[0,299093],"39477584":[0,540821,[["GRAVE",1,53]]],"39491690":[0,57493],"39505816":[0,32885],"39507162":[1,33],"39512984":[0,565266,[["GRAVE",1,4167]]],"39513225":[0,557228,[["DECK",1,135]]],"39520293":[0,426069],"39522887":[0,188663],"39526584":[0,4],"39528955":[0,49157],"39531794":[0,213061],"39537362":[1,65701],"3954901":[0,16405],"39552584":[0,163957],"39564736":[0,524356],"39568067":[0,100492],"3957130":[0,49565],"39576656":[0,36933],"39581190":[0,557133,[["DECK",1,237],["MZONE",1,237]]],"39613288":[0,967191],"39618799":[0,51349],"39622156":[0,40967],"39643167":[0,53253],"39648965":[0,557061],"3966653":[0,565270,[["GRAVE",1,230]]],"39672388":[0,16389],"39680372":[0,835670,[["GRAVE",1,105]]],"39695323":[0,573525,[["GRAVE",1,89]]],"39699564":[0,565263,[["DECK",1,124]]],"39701395":[0,9254],"39703254":[0,25607],"39706423":[0,575613],"39711336":[1,17237],"39712330":[0,73783],"39719977":[1,4],"3972721":[0,1029],"39730727":[0,33797],"39732186":[0,319671],"39733924":[0,344151],"39751093":[1,16388],"39752820":[0,557087,[["DECK",1,254]]],"39753577":[0,712950],"39761138":[0,20501],"39761418":[0,98669],"39765115":[0,24599],"39765958":[0,33031],"39767432":[0,32773],"39774685":[1,0],"39778366":[0,442583],"39806198":[0,524321],"39817919":[0,40997],"39823987":[0,49493],"39829561":[0,426109],"39838559":[0,558221,[["DECK",1,263]]],"39848658":[0,116828],"39853199":[0,49541],"3987233":[0,49301],"39880350":[0,557125],"39881252":[0,829567],"39890958":[0,16468],"39892082":[1,32773],"3989465":[0,8195],"39897277":[1,0],"39900763":[0,131140],"39905966":[0,540820,[["GRAVE",1,58]]],"39910367":[0,40965],"39913299":[2,33004],"39915560":[0,49749],"39931513":[0,557261],"39943352":[0,57367],"39956951":[0,261],"39964797":[0,540757,[["GRAVE",1,234]]],"39967326":[0,540756,[["GRAVE",1,4129]]],"39972129":[0,41031],"39973386":[0,320638],"39978267":[1,82180],"39980304":[0,32831],"39984786":[0,49236],"39987164":[0,123143],"39987731":[0,106871],"39996157":[0,786452],"39998992":[0,540757,[["GRAVE",1,260]]],"40003819":[0,36948],"40005099":[0,190583],"40012727":[0,524549,[["MZONE",1,4175]]],"40028305":[0,639076,[["MZONE",1,154]]],"40041559":[0,57573],"40044918":[0,524684,[["DECK",1,8]]],"40048324":[0,157],"40061558":[0,573445],"40080312":[0,5637],"4008212":[0,835999],"40089744":[0,565422],"40101111":[0,21],"40110009":[0,835828,[["MZONE",1,307]]],"40133511":[1,40978],"40139997":[0,13143],"40140448":[0,581807,[["DECK",1,311]]],"40143123":[0,524388,[["HAND",1,83]]],"40155014":[0,970839,[["GRAVE",1,418]]],"40159926":[0,180341],"40160226":[0,57607],"40164421":[0,557245],"40172183":[1,65541],"40173854":[1,0],"4017398":[0,835799,[["GRAVE",1,126]]],"40177746":[0,41116],"40189917":[0,565271],"4019153":[0,532487,[["MZONE",1,330]]],"40204620":[0,114692],"40213117":[0,557158,[["HAND",1,4206]]],"40216089":[0,557165,[["DECK",1,81]]],"40217358":[0,36901],"40221691":[0,33029],"40225398":[0,0],"40227329":[0,630839],"4022819":[0,573509],"40230018":[0,557215,[["GRAVE",1,4206]]],"40235813":[0,33180],"40237839":[0,557295,[["DECK",1,70]]],"40240595":[1,114725],"402416":[0,590126],"40251688":[0,379037],"40252269":[0,639196,[["DECK",1,152]]],"40253382":[0,540757,[["GRAVE",1,39]]],"402568":[0,1],"4026187":[0,566071],"40267580":[1,114693],"40275470":[0,98581],"40279770":[0,524389,[["HAND",1,51]]],"40318957":[0,524428],"4031928":[1,16388],"40320754":[1,16469],"40343749":[0,524397],"40348946":[0,32789],"40350910":[1,65540],"40352445":[0,34837],"40364916":[0,129054],"40366667":[0,33621],"40371092":[0,59582],"40380686":[0,16405],"40383551":[0,4],"403847":[1,65540],"40384720":[0,65537],"40390147":[0,41066],"40391316":[0,0],"40392714":[0,549117],"40398073":[0,573684,[["GRAVE",1,307]]],"40410110":[1,32768],"40418351":[0,16404],"4041838":[1,260],"40424929":[0,40998],"40428851":[0,566383,[["DECK",1,311]]],"40441990":[0,565286,[["HAND",1,254]]],"40450317":[0,16462],"40453765":[1,0],"40456412":[0,524621],"40460013":[0,295157],"40465719":[0,7204],"40473581":[1,0],"40493210":[0,548950],"40502912":[0,5],"40509732":[0,16469],"40516623":[0,2181],"40522482":[0,540948,[["MZONE",1,12296]]],"40529384":[0,260],"40542825":[0,173],"40543231":[0,557196,[["DECK",1,451]]],"40551410":[0,647270],"4055337":[0,313375],"40555959":[0,626725,[["MZONE",1,11]]],"4058065":[0,40978],"40583194":[0,24583],"40591390":[2,524629],"4059313":[0,10247],"40597694":[0,622669],"40605147":[0,775],"40607210":[0,297055],"40619741":[0,16388],"40619825":[1,8199],"40633084":[0,41030],"40633297":[1,65536],"40634253":[0,49429],"40636712":[0,51207],"4063756":[0,37381],"40640057":[1,35],"4064256":[0,21],"4064925":[0,631983],"40659562":[1,132],"40663548":[0,577653],"40666140":[0,540772,[["HAND",1,66]]],"40669071":[0,32773],"40672993":[0,0],"40673853":[0,57607],"40678060":[0,114949],"40680521":[0,114757],"4068622":[0,561189],"40695128":[1,9],"40702028":[0,294999],"40703222":[1,8262],"40703393":[1,20564],"40706444":[0,630943,[["DECK",1,449],["GRAVE",1,449]]],"40725446":[0,116021],"4072687":[0,524389,[["HAND",1,302]]],"40732515":[0,57783],"40736921":[0,81924],"40737112":[1,147605],"40740224":[0,828535],"40771118":[0,778430],"40785230":[0,696575],"4079728":[0,565471],"4081094":[1,0],"4081665":[0,819255,[["GRAVE",1,198]]],"40817915":[0,16460],"4081825":[0,557149],"40830387":[0,606469],"40838625":[0,5],"40844552":[0,532583,[["HAND",2,66]]],"40847034":[0,573588],"40854197":[0,261],"40854824":[0,524365,[["DECK",1,4148]]],"40867519":[0,65540],"40884383":[1,81940],"40894584":[0,109],"40907115":[0,671812,[["REMOVED",1,181]]],"40908371":[0,49237],"40916023":[1,57397],"40921545":[0,90374],"40921744":[0,41271],"40933924":[1,9],"40937767":[1,5],"40939228":[0,37397],"40941889":[0,606245,[["MZONE",1,4223]]],"40945356":[0,565287,[["HAND",1,43],["MZONE",1,43]]],"40971261":[0,98309],"40975243":[0,688212],"40975574":[0,49252],"40991587":[0,20],"40998517":[0,582918],"41002238":[0,57446],"41006930":[1,45078],"4103668":[0,299349],"41039846":[0,44],"41044418":[1,106686],"41069676":[0,581653],"41077745":[0,123175],"41085464":[0,36],"41089128":[1,0],"410904":[0,557229],"41090784":[0,4],"41091257":[0,49517],"41097056":[0,16644],"41098335":[0,32769],"41113025":[0,53268],"41114306":[0,540925,[["MZONE",1,227]]],"41128647":[0,524293],"41139112":[0,32886],"41141943":[0,566391],"41142615":[1,36],"41147577":[0,57351],"41158734":[0,16469],"41160533":[0,5],"41160595":[0,65545],"41165831":[0,573805,[["DECK",1,304]]],"41172955":[1,140],"41175645":[0,557677],"41181774":[0,16429],"41182875":[1,0],"41197012":[0,540757,[["GRAVE",1,87]]],"41201386":[0,811254,[["GRAVE",1,149],["HAND",1,186]]],"41201555":[0,43053],"41209827":[0,49415],"41215808":[0,294967],"41224658":[0,49444],"41230939":[0,16404],"41232647":[0,573813,[["MZONE",1,307]]],"41234315":[0,65],"41248270":[0,0],"41249545":[0,16],"41255165":[0,639108,[["MZONE",1,90]]],"41269771":[0,524388,[["HAND",1,83]]],"41302052":[0,557077,[["GRAVE",1,251]]],"4130270":[0,4],"41306080":[0,565487,[["DECK",1,309],["MZONE",1,309]]],"41307269":[0,524293,[["MZONE",1,154]]],"41309158":[0,24583],"41329458":[0,565351,[["HAND",1,4123]]],"41348446":[0,770133,[["MZONE",1,366]]],"41350417":[0,33004],"41356845":[1,16644],"41359411":[0,638983,[["MZONE",1,4218]]],"41367003":[0,50180],"41371602":[0,630895,[["DECK",1,418]]],"41373230":[0,819293],"41375811":[0,581718,[["GRAVE",1,241]]],"41382147":[0,36869],"41386308":[0,3101],"41398771":[1,8231],"41406613":[0,786685,[["DECK",1,6],["MZONE",1,6]]],"41410651":[0,647327,[["DECK",1,306],["GRAVE",1,306]]],"4141820":[0,1],"41418852":[0,565263,[["DECK",1,330]]],"41420027":[1,775],"41424250":[0,167991],"41426869":[1,0],"41431329":[0,157],"41436536":[0,0],"41440148":[0,36],"41440817":[0,16388],"41442341":[1,16471],"41443249":[0,712823,[["GRAVE",1,395],["MZONE",1,395],["REMOVED",1,395]]],"41456841":[0,41031],"41458361":[0,49237],"4145852":[0,549463,[["GRAVE",1,241]]],"41458579":[0,525061,[["MZONE",1,4157]]],"4145915":[0,573687],"41462083":[1,0],"41463181":[0,114709],"41470137":[0,549199,[["DECK",1,4121]]],"41475424":[0,540932,[["MZONE",1,19]]],"41482598":[1,99365],"41488249":[0,802911],"41493640":[0,82276],"4149689":[1,65536],"41510920":[0,534279,[["MZONE",1,156]]],"41516133":[0,581998],"41517789":[0,1],"41517968":[0,16645],"41522092":[0,40983],"41524885":[0,57495],"41525660":[0,639045,[["MZONE",1,381],["SZONE",1,381]]],"41544074":[1,0],"41546":[0,573900,[["DECK",1,4271]]],"41554273":[0,557133,[["DECK",1,216]]],"41562624":[0,558188],"41570943":[0,108663],"41578483":[0,114709],"41587307":[0,16388],"41589166":[0,0],"4160316":[0,901175,[["GRAVE",1,418]]],"41613948":[0,53255],"41619242":[0,573957],"4162088":[0,49412],"41620959":[0,34844],"41628550":[0,4],"41639001":[0,49221],"41659072":[0,37143],"4167084":[0,33143],"41685633":[0,8501],"4168871":[0,566310,[["HAND",1,51]]],"41705642":[0,117],"41721210":[0,20],"41722932":[0,20485],"41729254":[0,557132,[["DECK",1,289]]],"41735184":[0,41118],"41739381":[0,57567],"41741922":[0,8310],"41753322":[0,13],"41763141":[0,32853],"41767843":[0,532515],"41773061":[0,557212],"41777":[0,548950,[["GRAVE",1,4167]]],"41782653":[0,689069,[["DECK",1,270]]],"4178474":[1,24870],"41788781":[0,33],"41790641":[0,639052,[["DECK",1,14],["MZONE",1,14]]],"4179255":[0,50437],"41802073":[0,622661],"41803903":[0,622829,[["DECK",1,8428],["MZONE",1,4332]]],"41830887":[0,835703,[["MZONE",1,331]]],"41850466":[0,671829],"41855169":[1,8486],"41858121":[0,17692],"41859700":[1,4],"41867019":[0,625677,[["DECK",1,289]]],"41872150":[1,16644],"41902352":[0,3],"41908872":[0,557285],"41916534":[0,32845],"41924516":[0,4],"41925941":[1,16391],"4192696":[0,101],"41927278":[0,83973],"41930553":[0,118836],"41933425":[0,958591,[["GRAVE",1,31],["REMOVED",1,31]]],"41940225":[0,303350],"41952656":[0,1029],"41978142":[0,132],"41999284":[0,303191],"42002073":[0,49237],"42006475":[0,49277],"42009836":[0,260],"42015635":[0,4],"42021064":[0,49429],"42023223":[0,565455,[["DECK",1,233],["DECK",1,8294]]],"42024143":[0,524337],"42029847":[0,36],"42035044":[1,8194],"42052439":[0,41063],"42055234":[0,581863,[["HAND",1,307],["MZONE",1,307]]],"4206964":[1,16644],"42079445":[0,16468],"42081767":[0,184341],"42082363":[0,557165,[["DECK",1,16]]],"42090294":[0,319607],"42091632":[0,49397],"42097666":[0,567551],"42104806":[0,41030],"42110434":[0,32773],"42110604":[0,671877,[["REMOVED",1,8214]]],"42125140":[0,966773],"42138622":[0,32773],"42141493":[0,42027],"42143067":[0,41070],"42149850":[0,442389],"4215180":[0,53301],"42155488":[0,32773],"4215636":[0,32877],"42158279":[0,835838],"42160203":[0,565319],"42166000":[0,37],"42167046":[0,81925],"42172465":[0,557165],"42175079":[0,261],"42193638":[0,559240],"42198835":[0,49381],"42199039":[0,639149,[["DECK",1,96]]],"42201897":[0,966750,[["GRAVE",1,414]]],"42209438":[0,844119,[["GRAVE",1,8253],["MZONE",2,4157]]],"42216237":[0,163909],"42228966":[0,106543],"42230449":[0,532487,[["MZONE",1,330]]],"42232157":[0,32887],"42233477":[0,81957],"42237854":[0,81989],"42239546":[0,8303],"42256406":[0,8199],"4227096":[0,12],"42280216":[0,173],"42291297":[0,33285],"42302563":[0,557173],"42303365":[0,16388],"4230620":[0,81927],"42307760":[0,311645],"42309337":[0,773],"42314669":[0,5],"42328171":[0,573589,[["GRAVE",1,88]]],"42338879":[0,33],"42352091":[0,41071],"423585":[1,41070],"42364257":[1,773],"42364374":[1,1],"423705":[1,260],"42377643":[0,573678,[["HAND",1,358],["MZONE",1,358]]],"42378577":[0,114756],"42382265":[0,573669],"42386471":[1,37],"42388271":[0,59519],"42391240":[0,540820,[["GRAVE",1,83]]],"4239451":[0,49157],"42396591":[0,59703],"42410161":[0,643229],"42421606":[0,42022],"42425831":[0,126998],"42427230":[0,57670],"42429678":[0,575581,[["DECK",1,309]]],"42431833":[0,311319],"42444868":[0,533103],"42461852":[0,69],"42463414":[0,4],"42469671":[0,34069],"42472002":[0,557093],"42493140":[0,622701],"42502956":[0,49236],"42510430":[0,114949],"42516299":[0,445566],"42517468":[0,558117],"4252828":[0,114693],"42534368":[1,16468],"4253484":[0,532559,[["DECK",1,4121]]],"42541548":[1,42023],"42542842":[0,786519],"42544773":[0,909502,[["DECK",1,336]]],"42548470":[0,541700,[["MZONE",1,88]]],"42551040":[0,802839,[["MZONE",1,136]]],"42560034":[0,16548],"42562690":[0,5],"42566602":[0,58663],"42577802":[0,561244],"42578427":[1,16644],"42589641":[0,583927,[["GRAVE",1,156]]],"4259068":[1,65536],"42592719":[0,532559,[["DECK",1,4121]]],"425934":[1,0],"42596828":[0,40995],"42598242":[1,8486],"42600274":[0,16565],"42620460":[0,823423],"42632209":[0,557197,[["DECK",1,306]]],"42647539":[1,16388],"42664989":[1,9254],"4266839":[1,98309],"42671151":[0,69],"42679662":[0,16388],"42682609":[0,8303],"42685062":[0,1],"42703248":[1,132],"42705243":[0,753788],"42709949":[0,16404],"42711820":[0,34957],"42713844":[0,53349],"4271596":[0,557165,[["DECK",1,429],["HAND",1,429]]],"42717221":[0,157],"42719764":[0,67588],"42737833":[0,524381,[["DECK",1,4109]]],"42741437":[0,585887,[["DECK",1,370]]],"42752141":[0,8967],"42759961":[0,557246,[["DECK",1,476]]],"42776855":[0,82181],"42776960":[0,101],"42781164":[0,557213,[["DECK",1,469]]],"42790071":[0,557167,[["DECK",1,259]]],"42793609":[0,16389],"4280258":[0,33285],"42810973":[0,53252],"42822433":[0,835925],"42829885":[1,36],"42851643":[0,5],"42868711":[1,81924],"42874792":[0,708613,[["MZONE",1,88]]],"42878636":[0,557125],"42880485":[0,573445,[["MZONE",1,154]]],"42883273":[1,0],"42899204":[0,606213,[["MZONE",1,297]]],"42901635":[0,680311,[["GRAVE",1,8294]]],"4290468":[0,57367],"42908201":[0,141],"42921475":[0,41063],"42925441":[0,630991,[["DECK",1,85]]],"42932862":[0,32844],"42940335":[0,123135],"42940404":[0,524428,[["DECK",1,54]]],"42945701":[1,8198],"42952160":[0,32853],"42956963":[0,8262],"42969214":[0,32770],"42994702":[1,4],"43002864":[0,524429],"43004235":[0,885813,[["MZONE",1,319]]],"43011492":[0,770309,[["MZONE",1,297]]],"43014054":[0,21],"43017476":[0,581886,[["DECK",1,256]]],"43034264":[0,36],"43040603":[1,8270],"43047672":[0,698391,[["GRAVE",1,186],["REMOVED",1,186]]],"43061293":[1,37],"43066927":[0,32869],"43114901":[0,524445,[["DECK",1,4167]]],"43129357":[0,835678,[["GRAVE",1,427]]],"43138260":[0,16501],"43140791":[0,71],"43143567":[0,557149],"43147039":[0,688301],"43150717":[0,630895,[["DECK",1,115]]],"43175027":[0,426101],"43175858":[0,4108],"43191636":[0,32769],"43202238":[0,573773,[["MZONE",1,158]]],"43210483":[0,573669],"43215738":[0,835863,[["MZONE",1,417]]],"43218406":[0,37239],"43219114":[0,295222],"43225434":[0,32769],"43227":[0,582975,[["GRAVE",1,70]]],"43228023":[0,49415],"43236494":[0,42031],"43237273":[2,49157],"43241495":[0,49285],"43250041":[1,16389],"43256007":[0,974967,[["HAND",1,47]]],"43262273":[0,36903],"43266605":[0,950389],"43268675":[0,21],"43270827":[0,692757,[["MZONE",1,377]]],"43316238":[0,50534],"43318266":[0,549127],"43321985":[0,33933],"4333086":[0,585998,[["DECK",1,217]]],"43331750":[0,708628],"43332022":[0,309],"433377":[0,901621],"43338320":[0,573557,[["GRAVE",1,417]]],"43340443":[0,645],"43341600":[0,545813,[["MZONE",1,290]]],"4334811":[0,44062],"4335427":[0,4149],"43355214":[0,57367],"4335645":[1,16661],"43359262":[0,114692],"43363035":[0,43135],"43366227":[0,51477],"43378048":[0,8192],"43378076":[0,16550],"43383478":[0,540757,[["GRAVE",1,186]]],"43385557":[0,32773],"43387895":[0,49174],"43405287":[0,606231,[["MZONE",1,49160]]],"43411769":[0,303351],"43413875":[0,558181],"4341721":[0,156],"43417563":[1,0],"43419178":[0,706589,[["DECK",1,484]]],"43422537":[0,4],"43426903":[0,1],"43434803":[1,16468],"43436049":[0,8711],"43450363":[0,836191],"43452193":[0,524293],"43455065":[0,33796],"43464884":[0,49270],"43471513":[0,34941],"43476205":[0,540740,[["MZONE",1,186]]],"43487744":[1,1],"43490025":[0,565271],"43502497":[0,49549],"43509019":[1,65541],"43513897":[0,524288],"43527730":[0,639212],"43528009":[0,33828],"43530283":[1,0],"43534808":[0,33141],"43543777":[0,24758],"4357063":[0,581716,[["GRAVE",1,112]]],"43573231":[0,49156],"43575579":[0,167997],"43577607":[0,631063],"43580269":[1,17],"43582229":[0,639061,[["GRAVE",1,47]]],"43583400":[0,33829],"43586926":[1,262230],"43598843":[0,802902,[["GRAVE",1,4227]]],"43618262":[0,132],"43632709":[0,41087],"43633088":[0,147540],"43641473":[1,81924],"43642620":[0,21],"43644025":[0,614486],"43658697":[0,557132,[["DECK",1,178]]],"43661068":[0,16388],"43664494":[0,648319,[["GRAVE",3,288],["HAND",1,288]]],"4367330":[0,549527,[["GRAVE",1,241]]],"43685562":[0,573956,[["MZONE",1,369]]],"43694075":[1,0],"43694481":[0,32773],"43694650":[0,558190,[["DECK",1,286]]],"43697559":[1,32],"43698897":[0,778454,[["GRAVE",1,70]]],"43708041":[0,614583,[["GRAVE",1,125]]],"43708640":[0,8270],"43709490":[0,696439],"43711255":[1,65540],"43714890":[1,8198],"43716289":[1,4],"43722862":[0,557167],"43730887":[0,16901],"43735670":[0,540821,[["GRAVE",1,299]]],"43739056":[0,32773],"43748308":[0,647263,[["DECK",1,124],["GRAVE",1,121]]],"43751755":[0,8303],"4376658":[0,45],"43785278":[0,49447],"43791861":[0,1],"43797906":[0,8366],"43803845":[0,1],"43813459":[0,5],"43834302":[0,311486],"43839002":[0,53389],"43841694":[0,704596,[["REMOVED",1,4206]]],"43845801":[0,16389],"43857222":[0,49156],"43863925":[0,557157,[["HAND",1,370]]],"43871165":[0,565759,[["GRAVE",1,462]]],"43886072":[0,581783],"4388680":[0,567487,[["DECK",1,262]]],"43889633":[1,249925],"43892408":[0,57638],"43898403":[0,24870],"43904702":[0,36981],"43906884":[0,525317,[["MZONE",1,51]]],"43912676":[0,57622],"43925870":[0,90406],"43930492":[0,57366],"43932352":[0,632839],"43932460":[0,8999],"43940008":[0,37225],"43944080":[0,582183],"43959432":[0,16453],"43973174":[1,100],"4398189":[0,573580,[["MZONE",1,433]]],"43986064":[0,16389],"43989315":[0,839765],"43994202":[0,32909],"44001993":[0,53396],"44009443":[0,41271],"44026393":[0,8295],"44028461":[0,540759,[["GRAVE",1,51]]],"44035031":[0,49157],"4404099":[0,32773],"44046281":[0,219221],"44052074":[0,835935,[["DECK",1,7]]],"440556":[0,41030],"44072894":[1,16532],"4408198":[0,573527,[["MZONE",1,370]]],"44088292":[0,57623],"44088353":[0,312725],"44092304":[0,115029],"44094981":[0,557397,[["GRAVE",1,33]]],"44095762":[1,261],"44097050":[0,565727,[["DECK",1,4123]]],"44125452":[0,77],"44133040":[0,909335,[["GRAVE",1,297]]],"44139064":[0,573839,[["DECK",1,22]]],"44146295":[0,45319],"44155002":[0,32],"44161893":[0,819285],"44163252":[0,557132,[["DECK",1,290]]],"4417407":[0,57415],"44175358":[0,32847],"44178886":[0,32773],"44179224":[0,565455,[["DECK",1,8428]]],"44182827":[0,65548],"44186624":[0,115461],"44190146":[0,57687],"44201739":[0,43647],"44209392":[1,16389],"44221928":[0,0],"44223284":[0,49152],"44227727":[0,901214,[["MZONE",1,319]]],"4423206":[0,41039],"44236692":[0,548950,[["GRAVE",1,4119]]],"44241999":[0,49157],"44250812":[0,524321],"44256816":[0,557167],"44265115":[0,49373],"44273680":[0,565350,[["HAND",1,134]]],"44293356":[0,574247],"44297127":[0,35868],"44308317":[0,819319,[["MZONE",1,47]]],"44311445":[0,581727,[["DECK",1,113],["GRAVE",1,113]]],"44330098":[0,101],"4433488":[0,16468],"44335251":[0,51676],"44341034":[0,16468],"44352516":[0,573613,[["DECK",1,70],["MZONE",1,16531]]],"44362883":[0,32846],"44364077":[0,557213,[["DECK",1,159]]],"44364207":[0,157],"44373896":[0,49412],"44376395":[0,49327],"44394295":[0,557132],"44397496":[0,540756,[["GRAVE",1,59]]],"44405066":[0,581719,[["GRAVE",1,59]]],"4440873":[0,2061],"44413654":[0,966782,[["HAND",1,38]]],"44424095":[0,541988,[["HAND",1,38]]],"44436472":[1,0],"44440058":[0,180453],"44451698":[0,49237],"44455560":[0,33261],"44459942":[0,303231],"4446672":[0,540932,[["MZONE",1,7]]],"44466810":[0,565255,[["MZONE",1,4168]]],"44472639":[1,4],"44478599":[0,573525,[["MZONE",1,4440]]],"44481227":[0,49157],"44482554":[0,819549,[["DECK",1,457],["GRAVE",1,457]]],"44487250":[0,8999],"44505297":[0,124951],"44508094":[0,828247],"4450854":[0,557188],"44509529":[0,581719],"44509898":[0,16469],"44536921":[0,844063,[["DECK",1,4339]]],"44553392":[0,147781],"44573911":[0,557351],"44584775":[0,98381],"44586426":[0,575581],"44595286":[1,10279],"44612603":[0,311679],"44632120":[0,41087],"44635489":[0,573493],"44640691":[0,41006],"44644529":[0,836063,[["GRAVE",1,335],["MZONE",1,335]]],"44649322":[0,821375,[["DECK",1,397],["HAND",1,397]]],"44654994":[0,562053],"44656450":[0,565455,[["DECK",1,285]]],"44656491":[1,106501],"4466015":[0,16388],"44663232":[0,32802],"44665365":[0,8999],"44676200":[0,557057,[["MZONE",1,12296]]],"44680819":[0,16501],"44682448":[0,33],"44686185":[2,843862],"44689688":[0,85],"44694191":[0,305246],"44698398":[0,565455],"44702857":[0,0],"44708154":[0,573653,[["GRAVE",1,369]]],"44710391":[0,557197,[["DECK",1,4129]]],"44716748":[0,557551,[["DECK",1,468],["DECK",3,468]]],"44716890":[0,73762],"44717069":[0,32772],"4472318":[0,114805],"44728989":[0,114773],"44729197":[1,1],"4474060":[0,811167,[["GRAVE",1,238],["MZONE",1,238]]],"44760562":[0,32877],"44762290":[1,0],"44763025":[1,38],"44763696":[0,820383,[["DECK",1,35]]],"44771289":[0,802903],"4478086":[0,49373],"44789585":[0,32772],"44790889":[0,1],"44792253":[0,16645],"44800181":[0,1],"44811425":[0,33797],"44818":[0,835677,[["DECK",1,345]]],"44822037":[0,109383],"4483598":[0,57462],"44839512":[0,573613],"4483989":[1,65541],"44843954":[0,843967,[["DECK",1,401]]],"44852429":[0,573957],"44857722":[0,106751],"44860890":[0,524301,[["DECK",1,124]]],"44874522":[0,524549],"44877690":[0,573573,[["MZONE",1,47]]],"44883600":[0,114693],"44883830":[1,261],"44886582":[0,51270],"44887817":[0,114775],"44889144":[0,574197,[["MZONE",1,380]]],"44891812":[0,811127,[["GRAVE",1,154],["MZONE",1,154]]],"44901281":[0,525061,[["MZONE",1,4109]]],"44910027":[1,0],"44913552":[1,4],"44920699":[0,81925],"44928016":[0,303222],"44932065":[0,950493,[["DECK",1,4339]]],"44935634":[0,295071],"44944304":[0,49237],"44947065":[0,65536],"44954628":[0,57606],"44956694":[0,16605],"44968459":[0,787647,[["DECK",1,232],["MZONE",1,232]]],"44968687":[0,170021],"44994712":[0,950431,[["DECK",1,243]]],"45001322":[0,5],"45002991":[0,582150],"45005708":[0,59510],"45010690":[0,1060],"45014450":[0,49223],"45016904":[0,32893],"45023678":[0,16645],"45025640":[0,133],"45033006":[0,16388],"45037489":[0,33541],"45041488":[0,41767],"45045866":[0,140],"45064756":[0,98325],"45065541":[0,836094],"45072394":[0,115029],"45078193":[0,634031,[["DECK",1,16531]]],"45082499":[0,606245,[["MZONE",1,4223]]],"45103815":[0,49156],"45112597":[0,168261],"45115956":[0,647270,[["HAND",1,311]]],"45116390":[0,32869],"45118716":[0,278551],"45133463":[0,16469],"45141013":[0,5],"45141844":[1,16644],"45148985":[0,704629,[["REMOVED",1,261]]],"45151304":[0,884860],"45154513":[0,32885],"45159319":[1,4],"45170821":[0,573444,[["MZONE",1,8]]],"45171524":[0,565500,[["DECK",1,451]]],"45178472":[0,16644],"45184165":[0,581783,[["GRAVE",1,186]]],"45195443":[0,573557,[["GRAVE",1,8],["HAND",1,8]]],"45206713":[0,819318,[["HAND",1,175]]],"45215225":[0,581750,[["GRAVE",1,173]]],"45215453":[0,32909],"45221020":[0,8284],"45222299":[0,37],"45223540":[0,36972],"45231177":[1,0],"45236142":[0,581807],"45247637":[0,122903],"45282603":[0,32868],"45283341":[0,835671,[["GRAVE",1,85]]],"45286019":[0,557175],"45298492":[0,32768],"45305419":[0,16468],"45311864":[1,4],"45313724":[0,589877,[["GRAVE",1,11]]],"45313993":[0,524389],"45337544":[0,835743,[["DECK",1,111],["GRAVE",1,111]]],"45349196":[0,573461,[["GRAVE",1,59]]],"45354718":[0,559356,[["HAND",1,247]]],"45358284":[0,49],"45379225":[0,40982],"45383307":[0,558221,[["DECK",1,226]]],"4538826":[0,182719],"45409943":[0,51485],"45410988":[0,524288],"45420955":[0,49701],"45425051":[1,5],"4542651":[1,65536],"45439263":[0,49],"45445571":[0,319671],"45450218":[0,1109],"45452224":[0,16468],"4545683":[0,114789],"45458027":[0,49205],"4545854":[0,5],"45462149":[0,32869],"45462306":[0,565503],"45462639":[0,40998],"45464587":[0,49501],"45467446":[0,28791],"45483489":[0,61623],"45484331":[0,688381],"45488703":[0,180549],"4549095":[0,565299],"45496268":[0,573540],"45500495":[0,38],"4550066":[0,16469],"45508030":[0,835710],"45531624":[0,558181,[["HAND",1,228]]],"45533023":[0,57607],"45536531":[0,622765],"45538320":[0,557277],"45547649":[1,157],"45584727":[0,577543,[["MZONE",1,290]]],"45586855":[0,41126],"45591967":[0,57606],"45593005":[0,32773],"45593826":[0,557165],"45620686":[0,24614],"45627618":[0,33037],"45644898":[0,846038,[["GRAVE",1,221]]],"45651298":[0,32801],"45653036":[0,540676,[["MZONE",1,24]]],"45655875":[0,704661],"45659520":[0,819326],"45662855":[0,581783,[["GRAVE",1,4167],["GRAVE",1,71]]],"45663742":[0,712958],"45666710":[0,704596],"45667991":[0,49157],"45674286":[0,559181,[["DECK",1,54]]],"45675980":[0,229477],"45688586":[1,260],"45700805":[0,565311],"45702014":[0,843838],"45702357":[0,32772],"45705025":[0,311382],"45710945":[0,557293],"45711266":[0,133],"45716579":[0,33181],"45725480":[0,42022],"45730592":[0,525061,[["MZONE",1,320]]],"45742626":[0,40982],"4575541":[0,968822],"45778242":[0,37],"45778932":[1,4],"45792753":[0,696388],"45796834":[0,90631],"45801022":[0,1],"45803070":[0,639061,[["GRAVE",1,4234]]],"45809008":[0,533542,[["HAND",1,49160]]],"45812361":[0,9223],"45815891":[0,0],"45819647":[0,565367],"4582942":[0,557441,[["MZONE",1,419]]],"45836982":[0,557309],"45852939":[0,57431],"45869829":[0,16541],"45871897":[1,131072],"458748":[0,565318],"4587638":[0,81925],"45877457":[0,557981,[["DECK",1,357]]],"45883110":[0,51293],"45885288":[0,57462],"45894482":[1,16501],"45895206":[1,4],"45898858":[0,8318],"45906428":[1,4112],"4591250":[0,524413],"45935145":[0,122966],"45939611":[0,40994],"45939841":[0,16646],"45943123":[0,320566],"45943516":[0,557293,[["HAND",1,351]]],"45948430":[0,557180],"45950291":[0,278743],"45951104":[0,16388],"45955628":[0,966741,[["MZONE",1,297]]],"45960523":[0,700431,[["DECK",1,261]]],"45974017":[0,638997],"45985838":[1,32773],"45986603":[1,98309],"4599182":[0,950389],"46001505":[0,33620],"46005939":[0,49220],"46008667":[0,835671,[["MZONE",1,4218]]],"46009906":[1,0],"46014517":[0,575493],"46031686":[0,1541],"46033517":[0,950871,[["REMOVED",1,54]]],"46035545":[0,581799,[["HAND",1,4271],["MZONE",1,175],["MZONE",1,4271]]],"46037213":[1,85],"46037983":[0,163943],"46044841":[0,524365,[["DECK",1,16]]],"46052429":[0,108],"46057733":[0,442453],"46060017":[0,639309,[["DECK",1,241],["MZONE",1,241]]],"4606229":[0,573526],"46066477":[0,573572,[["MZONE",1,159]]],"46072770":[0,835838,[["DECK",1,4315],["HAND",1,4315]]],"46083111":[0,559181],"46083380":[0,65537],"46089249":[0,16678],"46104361":[0,32821],"4611269":[0,5],"4611341":[0,49157],"46123974":[0,557294,[["DECK",1,380]]],"46128076":[1,32773],"46130346":[1,4],"46132282":[0,1],"46136942":[0,32869],"4614116":[1,0],"46145256":[0,4],"46148485":[0,123135],"46159582":[0,811158,[["GRAVE",1,58]]],"46169154":[0,559245,[["MZONE",1,351]]],"46173679":[1,70],"46174776":[0,573781],"46181000":[1,98404],"46186135":[0,176375],"46195773":[0,4],"46221535":[0,41150],"46232525":[0,32884],"46237548":[0,49269],"46239604":[0,524445],"46241344":[0,575676,[["DECK",1,121]]],"46247282":[0,33125],"46253216":[0,16645],"46259438":[0,591108,[["SZONE",1,174]]],"46261704":[0,794751],"46263076":[0,5],"46271408":[0,540885],"46272804":[0,0],"46273941":[0,623741],"4628897":[0,33645],"46290741":[0,123775],"46291010":[0,4108],"46294982":[0,49413],"46303688":[1,33028],"4632019":[0,1],"46337945":[0,540854,[["GRAVE",2,58]]],"46354113":[0,81924],"46358784":[0,49157],"46363422":[1,8318],"46372010":[0,622733,[["DECK",1,175]]],"46382143":[0,524357],"4638410":[0,73734],"46384403":[0,77],"46384672":[1,24943],"46396218":[0,565903,[["DECK",1,414]]],"46404281":[0,40998],"46411259":[1,8262],"46412900":[0,655421,[["DECK",1,50]]],"46425662":[0,843966],"46427957":[0,1],"46435376":[0,559149,[["DECK",1,11]]],"464362":[0,540933],"46448938":[0,557133],"46461247":[1,16644],"4647954":[0,557229,[["DECK",1,149]]],"46480475":[0,98309],"46485778":[0,577789,[["HAND",1,406]]],"46497537":[0,311317],"46500985":[0,524293],"46502013":[0,65537],"46502744":[0,164077],"46508640":[0,65536],"46518210":[0,311421],"46552140":[0,32780],"46565218":[0,33829],"46570372":[0,32853],"46571052":[1,100],"46572756":[0,540693,[["GRAVE",2,2]]],"46576366":[0,835740,[["DECK",1,247],["MZONE",1,247]]],"46589034":[0,573540,[["MZONE",1,186]]],"46593546":[0,573781],"46606977":[0,704756,[["GRAVE",1,317]]],"46609443":[0,93],"46613515":[0,304759],"4663194":[0,557263,[["DECK",1,49160]]],"46640168":[0,188631],"46647144":[0,565351],"46652477":[0,16404],"46656406":[0,1292],"46657337":[1,32],"46659709":[0,565486,[["DECK",1,123]]],"46660187":[0,557317],"46668237":[0,119],"46696593":[1,0],"46700124":[1,0],"46701379":[0,690189,[["MZONE",1,290]]],"46708514":[0,437119],"46710683":[0,1],"46724542":[0,49173],"46759931":[0,1],"46772449":[0,41255],"46789706":[0,622693],"46796664":[0,559117],"46804536":[0,559244],"46809548":[0,172207],"46815301":[0,61527],"46820049":[1,37],"4682617":[0,557301,[["GRAVE",1,8428]]],"46826483":[0,33005],"46833854":[0,549159,[["HAND",1,53]]],"46848859":[0,25383],"46871387":[0,57494],"46874015":[0,573525,[["GRAVE",1,4157]]],"46877100":[0,557093],"4688231":[0,573661,[["GRAVE",2,225]]],"46895036":[0,581783,[["GRAVE",1,141]]],"46897277":[0,1],"46898368":[0,50183],"46910446":[0,16388],"46918794":[1,4],"46924949":[0,32845],"46925518":[0,557133],"46935289":[0,41911],"46939151":[0,557148],"4694209":[0,57350],"46947713":[0,49239],"46955132":[0,557293,[["DECK",1,326]]],"46955770":[0,1],"46956301":[0,41079],"46961802":[0,16389],"46967601":[0,16405],"46983930":[0,787486,[["DECK",1,492],["MZONE",1,492]]],"46984349":[0,41046],"46985799":[0,33151],"46999905":[0,33125],"47013502":[0,0],"47017574":[0,41479],"47021196":[0,574309],"47025270":[1,1060],"47027714":[0,53845],"47028805":[0,41079],"47030842":[0,540853,[["GRAVE",1,114]]],"47051709":[0,109],"47060347":[0,4],"47060528":[0,57431],"47075569":[0,573837,[["DECK",1,159]]],"47077318":[0,13],"47077697":[0,41062],"47082621":[0,442517],"47084486":[0,0],"47095439":[0,565503,[["DECK",1,491]]],"4709881":[0,581751,[["HAND",1,253]]],"47106439":[0,532654,[["DECK",1,58]]],"47111934":[0,409813],"47120245":[0,557197,[["DECK",3,8314]]],"47121070":[0,589853,[["DECK",1,4148]]],"47126872":[0,20549],"47128571":[0,33044],"47132793":[0,303486],"47149093":[0,598135],"47150851":[1,33],"47158777":[0,575613,[["DECK",1,214],["HAND",1,215],["MZONE",1,215]]],"47163170":[0,712942,[["DECK",1,333]]],"47171541":[0,57430],"47172959":[0,36869],"47185546":[0,49220],"47195442":[0,32781],"47198668":[0,704534,[["MZONE",1,175]]],"47217354":[0,32804],"47219274":[0,577693,[["GRAVE",1,383]]],"4722253":[0,41783],"47222536":[0,118925],"47228077":[0,606533,[["MZONE",1,48]]],"47233801":[1,98309],"47247413":[0,21],"47247792":[0,565423,[["DECK",1,233]]],"47264717":[0,540933],"47274077":[0,114709],"47292920":[0,8303],"47295267":[1,53253],"4729591":[0,565334,[["GRAVE",1,331]]],"47297616":[0,17237],"4731783":[0,46455],"4732017":[1,1045],"47325505":[0,140],"47330808":[0,442517],"47346782":[0,49156],"47346845":[0,116],"473469":[1,16645],"47349116":[0,565406],"47349310":[0,36869],"47355498":[1,20693],"47360060":[0,533255],"47363932":[0,573789,[["DECK",1,36],["GRAVE",1,36]]],"47387961":[0,49156],"47393199":[0,57606],"47395382":[0,1061],"47404795":[0,639245],"4740489":[0,573525,[["GRAVE",1,8294]]],"47408488":[0,598031],"47415292":[1,1],"47421985":[0,21],"47425162":[0,565486,[["DECK",1,395]]],"47432275":[0,133],"47435107":[0,311383],"47436247":[0,598094],"47439573":[0,4149],"47453433":[1,24614],"47457347":[0,671812,[["REMOVED",1,244]]],"47459126":[0,1],"47471667":[0,968055,[["MZONE",1,49160]]],"47474172":[0,49156],"47475363":[0,5],"47480070":[1,524288],"47482043":[0,639061,[["GRAVE",1,7]]],"47504322":[0,557167],"47506081":[0,8215],"47507260":[1,367],"47529357":[0,16388],"4754691":[0,49413],"47556396":[0,49253],"47558785":[0,32772],"4756629":[0,843959,[["GRAVE",1,10]]],"47579719":[0,40966],"47594192":[0,16645],"47594939":[0,65540],"47596607":[0,573524,[["GRAVE",1,12296]]],"47598941":[0,622605,[["DECK",1,224]]],"47605577":[0,9263],"47606319":[1,8501],"47611119":[0,557068],"47647354":[2,558191],"47658964":[0,532566,[["GRAVE",1,57]]],"47660516":[0,540740],"47664723":[0,16],"47674738":[0,573661],"47679935":[0,32905],"47687766":[0,140],"47693640":[1,65573],"47699948":[0,647542],"47705572":[2,561236],"47710198":[0,168965],"47728740":[0,574053],"47731128":[0,24838],"47736165":[0,688341],"47737087":[0,1],"47741109":[0,45],"47754278":[0,41287],"47759571":[0,311893],"47766694":[0,82213],"47778083":[0,16501],"4779091":[0,33093],"47795344":[0,524321],"4779823":[0,577559,[["GRAVE",1,56]]],"47805931":[0,40962],"47810543":[0,622693,[["HAND",1,264]]],"47819246":[0,614407,[["MZONE",1,220]]],"47826112":[0,8439],"47828069":[0,33903],"47829960":[1,36884],"47840168":[0,163957],"47852924":[1,4],"4786063":[0,614439,[["MZONE",1,154]]],"47863787":[0,589925],"47870325":[0,135348],"47873397":[0,327703],"47882565":[0,540741,[["MZONE",1,229]]],"47882774":[0,557573,[["MZONE",1,351]]],"47897376":[0,835637],"47910940":[0,697463,[["REMOVED",1,299]]],"47914440":[0,196676],"47921178":[0,36965],"47929865":[0,16533],"47942531":[1,0],"47946130":[0,49669],"47960073":[0,565359,[["DECK",1,459]]],"4796100":[1,16468],"47961342":[0,2052],"47961808":[0,4],"47963370":[0,573813,[["HAND",1,207]]],"47985614":[0,540820],"48009503":[0,41222],"48015771":[0,2069],"48016074":[0,557277,[["DECK",1,192]]],"48017189":[0,180407],"48017809":[0,37],"48032131":[0,626877,[["DECK",1,49160],["MZONE",1,8]]],"48048590":[0,565502,[["DECK",1,70]]],"48049769":[0,41134],"48063985":[0,714958,[["DECK",1,181],["REMOVED",1,4277],["REMOVED",1,8373],["REMOVED",2,181]]],"48068378":[0,32837],"4807253":[0,688229],"48086335":[0,606293],"48092532":[1,131141],"4810585":[0,893023,[["DECK",1,311]]],"4810828":[0,29223],"48115277":[0,8263],"48128081":[0,98789],"48130397":[0,8294],"48135190":[0,16516],"48144509":[0,557124],"48144778":[0,426101],"48148828":[1,4100],"48150362":[0,951381],"48152161":[0,565798],"48156348":[0,549199,[["DECK",2,4121]]],"48171151":[0,33149],"48179391":[1,33029],"48183890":[0,54037],"48206762":[1,16470],"4820694":[0,638997,[["GRAVE",1,83],["MZONE",1,83],["MZONE",2,83]]],"48210156":[0,540757,[["GRAVE",1,175]]],"48214588":[2,565358],"48216773":[0,4],"48228390":[0,49397],"48229808":[1,773],"48252330":[0,524429],"4825390":[0,53252],"48276469":[1,65536],"48285768":[0,563213,[["DECK",1,341]]],"483":[0,41038],"48308134":[0,114813],"48310593":[0,65536],"48333324":[0,540740],"48343627":[0,16661],"48348921":[0,8199],"48355999":[0,49237],"48356796":[0,65537],"48357738":[0,73767],"4836680":[0,584191],"48370501":[0,65549],"48372950":[0,835797,[["GRAVE",1,282]]],"4837861":[0,622645],"48381268":[0,524293],"48386462":[0,34084],"48393693":[0,57445],"48411996":[0,524356],"4841383":[0,753916,[["DECK",1,427]]],"48421595":[0,49245],"48422921":[0,16389],"48424886":[0,574389,[["GRAVE",1,157],["HAND",1,157]]],"48427163":[0,843894,[["HAND",1,223],["MZONE",1,223]]],"48439321":[0,589829],"48444114":[0,811262,[["DECK",1,223],["GRAVE",1,223]]],"48445393":[0,544028,[["DECK",1,36],["MZONE",1,36]]],"48447192":[0,876823],"48452496":[0,114805],"48453776":[0,3127],"48461764":[0,49413],"48468330":[0,34925],"48469380":[0,184701],"4848423":[0,0],"48486809":[0,565559],"4849037":[1,0],"48497555":[0,574293,[["GRAVE",1,67]]],"48505422":[0,540853,[["GRAVE",1,4157]]],"48519867":[0,557165,[["MZONE",1,320]]],"48539234":[1,66561],"48546368":[0,8999],"48568432":[0,82005],"4857085":[0,114726],"48576971":[1,1061],"48579379":[1,8229],"48582558":[0,540676,[["MZONE",1,107]]],"48588176":[0,157],"48589580":[0,41215],"48596760":[0,32821],"48605591":[0,65541],"48608796":[0,40966],"4861205":[1,98405],"48626373":[0,716814],"48633301":[0,819389,[["DECK",1,39],["MZONE",1,39]]],"48636108":[0,557181],"48642904":[1,0],"48653261":[0,50181],"48654267":[0,581727],"48654323":[0,575493],"48658295":[2,696412],"48659020":[1,16468],"48675364":[1,175],"48680970":[0,98813],"48686504":[1,41038],"4869446":[1,65540],"48700891":[0,5],"48705086":[0,313470],"48712195":[0,107559],"48716139":[0,16549],"48716527":[0,65541],"48736598":[0,557430],"48737767":[0,1124],"48739166":[0,57350],"48739627":[0,319518],"48742406":[0,32774],"48745395":[0,32893],"48768179":[1,16389],"48770333":[0,565287],"48783998":[0,93],"48784854":[0,99333],"48791583":[0,0],"48800175":[0,8366],"48805472":[0,451638],"48806195":[0,647287,[["SZONE",1,377]]],"4881365":[0,33006],"48814566":[0,167941],"48815792":[0,49373],"48829461":[0,565471,[["DECK",1,35]]],"48832775":[0,565335,[["GRAVE",1,371]]],"48835607":[0,827647,[["GRAVE",1,283]]],"48868994":[0,122887],"48882106":[0,53781],"48891960":[0,585815,[["GRAVE",1,41]]],"48905153":[0,581894],"4891376":[0,33541],"48928529":[0,40962],"48934760":[0,13],"48940337":[0,4],"48940617":[0,819999],"48948935":[1,90157],"48958757":[0,557149],"48964966":[0,57431],"4896788":[1,1029],"48976825":[0,149508],"48995978":[0,98311],"48996569":[0,49284],"49003716":[0,524321],"49010598":[1,8999],"49027020":[0,708813],"49032236":[0,57350],"49033797":[0,557124],"4904633":[0,540885,[["GRAVE",1,157]]],"4904812":[0,8334],"4906301":[0,294931],"49064413":[1,0],"49080532":[0,8303],"49082032":[0,647271],"49088914":[0,575740,[["DECK",1,334]]],"49094491":[0,688381,[["DECK",1,281]]],"4909946":[0,885246,[["DECK",1,21]]],"49105782":[0,49173],"49109013":[0,426103],"49121795":[0,57487],"49131917":[0,557261,[["DECK",1,381]]],"49139666":[0,33125],"49140998":[1,24630],"4914353":[0,393301],"49144107":[0,4],"49154689":[0,57430],"49158617":[0,578836,[["MZONE",1,335]]],"49161188":[0,58135],"49181828":[0,319870],"4918855":[0,320087],"49191560":[0,581814,[["HAND",1,4206]]],"49195710":[0,57351],"49202162":[0,261],"49202331":[0,40967],"49204190":[0,24615],"49217579":[1,32769],"49221191":[0,24599],"4923662":[0,24839],"49238328":[0,9223],"49249907":[0,557261,[["DECK",1,179]]],"49251811":[1,65541],"49267971":[0,16389],"49275969":[0,566023],"4928565":[0,561269],"4929256":[1,16645],"49296203":[0,573540,[["MZONE",1,17]]],"49299410":[0,294934],"49306994":[0,82181],"4931121":[1,41255],"49328340":[1,66565],"49352945":[0,33029],"49366157":[0,24838],"49370016":[0,566391,[["GRAVE",1,369],["HAND",1,369]]],"49374988":[0,573445,[["MZONE",1,113]]],"49375719":[0,1],"49389190":[0,565455,[["DECK",1,305]]],"49389523":[0,16469],"49394035":[0,434263],"49398568":[1,24615],"4939890":[0,557199,[["DECK",1,157]]],"49407319":[0,261],"4941482":[0,16389],"49415281":[0,819327,[["DECK",1,4119]]],"49430782":[0,640293,[["HAND",1,249]]],"49441499":[1,111],"49451215":[0,49429],"49456901":[0,60199],"49460512":[0,524389],"49469105":[0,41062],"49477180":[0,689255,[["HAND",1,262]]],"49479374":[0,540820,[["GRAVE",2,40]]],"494922":[0,245781],"49511705":[1,360499],"49513164":[0,49156],"49514333":[1,65620],"49522489":[0,16],"49551909":[0,606471,[["MZONE",1,111]]],"49565413":[0,450807],"49568943":[0,639053,[["DECK",1,381]]],"49575521":[0,581879,[["HAND",1,307]]],"49587034":[1,167973],"49597193":[0,21],"49600724":[0,20500],"49604192":[0,569399,[["GRAVE",1,451]]],"49633574":[0,565350,[["HAND",1,53]]],"49645921":[0,0],"4965193":[0,696413],"49652661":[0,378942],"49655592":[0,565287],"49658464":[0,65537],"49669730":[1,98405],"49674183":[0,131109],"49678559":[0,57862],"49680980":[0,41767],"49681811":[1,82061],"49684352":[0,573837,[["DECK",1,8434]]],"49689480":[0,581695,[["GRAVE",1,113]]],"49702428":[0,524549,[["MZONE",1,12450]]],"49721684":[0,294965],"49721904":[0,524321],"49725936":[0,57975],"49729312":[0,16749],"49752795":[0,573524,[["GRAVE",1,335]]],"49771608":[1,21],"49776811":[0,1164],"49785720":[0,589857,[["SZONE",1,124]]],"49808196":[0,69],"49814180":[1,8229],"49816630":[0,386071],"49820233":[0,33029],"49823708":[0,827647,[["DECK",1,214],["HAND",1,214]]],"49826746":[0,65540],"49828011":[0,450679],"49833312":[0,524389,[["HAND",1,38]]],"49838105":[0,65677],"49847524":[0,4],"49867899":[0,376948],"49868263":[1,82439],"49879995":[0,101],"49885567":[0,692237,[["DECK",1,181]]],"49904658":[0,237647],"49905576":[0,0],"4991081":[0,559213],"49919798":[0,966878,[["DECK",1,4198],["REMOVED",1,4198]]],"49922726":[0,49428],"49928686":[0,40995],"49930315":[0,32821],"4993187":[0,45655],"49936169":[0,574644],"49941059":[0,5],"49959355":[0,51262],"49964567":[0,51229],"49966326":[0,575612,[["DECK",1,334]]],"49966595":[0,639069,[["DECK",1,209]]],"4997565":[0,57975],"49980185":[0,5],"4998619":[0,549117,[["GRAVE",1,227]]],"49998907":[1,12],"50005218":[0,575693,[["DECK",1,4373]]],"50032342":[0,566326],"50042011":[0,624749,[["DECK",1,417]]],"50045299":[1,65540],"50056656":[0,246085],"50065971":[0,294997],"50073633":[0,42086],"50074392":[0,37],"50074522":[0,260],"50078320":[2,49447],"50078509":[0,82437],"50088247":[0,548983,[["GRAVE",1,47],["MZONE",1,47]]],"5008836":[0,1],"50091196":[0,33861],"5010422":[0,32768],"50122883":[1,16388],"50123605":[0,53253],"50134646":[0,360479],"50139096":[0,16421],"50140163":[0,114693],"5014629":[0,172038],"50147815":[0,820086,[["MZONE",2,4420]]],"50152549":[1,0],"50155385":[0,32909],"50164989":[0,262229],"50179591":[0,577541,[["MZONE",1,4332]]],"50185950":[0,263188],"50186558":[0,49196],"50208444":[0,49277],"50213848":[0,53332],"50215517":[0,261],"50237654":[0,33917],"50243722":[0,16470],"50251045":[0,557231,[["DECK",1,4420]]],"50259460":[1,49],"50260683":[0,57607],"5026221":[0,622693,[["HAND",1,156]]],"50263751":[0,1],"50275295":[0,912030,[["DECK",1,334],["GRAVE",1,334]]],"50277355":[0,33877],"50277973":[1,68],"50278554":[0,573909],"50281477":[0,540709,[["MZONE",1,420]]],"50282757":[0,32773],"50287060":[1,81924],"50292967":[0,53253],"50304345":[0,820277],"50311058":[0,639557,[["MZONE",1,172]]],"50319138":[0,77],"50321796":[0,581814],"50323155":[0,773],"50354944":[0,319607],"50357013":[0,9254],"50366775":[0,32925],"50371210":[0,606292,[["GRAVE",1,221],["GRAVE",3,221]]],"5037726":[0,155750],"50383626":[0,41079],"50400231":[1,32769],"50407691":[0,413],"50412166":[1,524327],"5041348":[0,167941],"50415441":[0,35941],"50418970":[0,377013],"50426119":[0,53301],"50427388":[0,8470],"5043010":[0,49397],"50433147":[0,524549],"50449881":[0,57351],"50457953":[0,49156],"50470982":[1,4],"50474354":[0,565423,[["DECK",1,136]]],"50482813":[0,311454],"50485594":[0,41167],"50486289":[0,557165],"50491121":[0,573445,[["MZONE",1,111]]],"50501121":[0,565542],"5050644":[0,557061,[["MZONE",1,201]]],"5052212":[0,24599],"50527144":[0,524326,[["HAND",1,141]]],"50532786":[0,0],"50546029":[0,58151],"50546208":[0,704765,[["DECK",1,223]]],"50548657":[0,41055],"50554729":[0,622765,[["DECK",1,224]]],"50584941":[0,548886,[["GRAVE",1,4165],["MZONE",1,4165]]],"50588353":[0,32879],"50590801":[0,639749,[["MZONE",3,472]]],"50593156":[1,33028],"50596425":[0,960767,[["DECK",1,180],["GRAVE",1,180]]],"50599453":[0,32885],"50604072":[0,33022],"50604950":[0,8194],"50608164":[0,581655,[["GRAVE",1,8]]],"50613779":[0,101],"50615578":[0,525316],"50619462":[0,41031],"50621530":[0,0],"5063379":[0,565487,[["DECK",1,25],["DECK",1,4121]]],"50642380":[0,558223,[["DECK",1,369]]],"50643638":[0,379260],"50669347":[0,557533,[["GRAVE",1,287]]],"50675040":[0,98437],"5067884":[0,532487],"5068132":[0,49189],"50684552":[0,524389,[["HAND",1,22]]],"50687050":[0,33093],"50690129":[0,49252],"50692511":[0,573550,[["MZONE",1,186]]],"50696588":[0,32774],"50699850":[0,246813],"50702124":[0,101],"50705071":[1,8205],"50712728":[1,4],"50720316":[0,557196,[["DECK",1,165],["DECK",1,8]]],"50725996":[1,16644],"50727844":[0,49284],"50732780":[0,93],"50750868":[0,557181,[["DECK",1,39],["GRAVE",1,39],["HAND",1,39]]],"50755":[0,77],"50756327":[0,557229],"50766506":[0,532556,[["DECK",1,43]]],"50781944":[0,5],"50785356":[0,16388],"50789693":[0,40995],"50793215":[0,180301],"50797682":[0,573565],"50810455":[0,41078],"50820852":[0,491637],"50823978":[1,1],"50834074":[0,32989],"50838440":[0,344191],"50847759":[0,573700],"50855622":[0,49237],"50863093":[0,582006,[["GRAVE",1,54],["HAND",1,54]]],"50866755":[0,65796],"5087128":[0,837981,[["DECK",1,258]]],"5088741":[0,565407,[["DECK",1,310]]],"50893987":[0,532655,[["DECK",1,4121],["HAND",1,4121]]],"50896944":[0,16388],"50901852":[0,311414],"50903514":[0,49239],"50907446":[0,574141],"50913601":[1,4],"50915474":[0,35996],"50916353":[0,21],"50920465":[0,41078],"50933533":[0,5],"50939127":[1,16384],"50947142":[0,33285],"50951254":[0,435287],"50951359":[0,16469],"50954680":[0,33541],"50957346":[0,277],"51011872":[0,566311,[["HAND",1,251]]],"51020079":[0,57428],"51023024":[0,557133,[["DECK",1,157]]],"51028231":[0,573773,[["DECK",1,4332]]],"51043053":[0,32801],"51043243":[0,524428],"51047350":[0,65573],"51053997":[0,643175,[["HAND",1,193],["MZONE",1,193]]],"51073802":[0,573557,[["GRAVE",1,208],["MZONE",1,208]]],"51083544":[0,32908],"51085303":[0,1],"51091138":[0,82181],"5109321":[0,786526],"51097887":[0,49228],"51099515":[0,24599],"51119924":[0,24614],"51124303":[0,827647,[["DECK",1,180],["GRAVE",1,180]]],"51126152":[0,9],"51132012":[0,311677],"51192573":[0,573445],"51194046":[0,558117],"51196174":[0,0],"51196805":[0,561165],"51205763":[0,557181],"51208046":[0,622807,[["MZONE",1,251]]],"51208877":[0,49597],"5121528":[0,565503,[["GRAVE",1,21],["HAND",1,21]]],"51225407":[0,910422,[["GRAVE",1,289],["MZONE",1,289]]],"51227866":[0,20565],"51232472":[0,16677],"51250293":[0,565374,[["DECK",1,208]]],"51254277":[0,36868],"51254980":[0,532774,[["HAND",1,42]]],"5125629":[0,622846],"5126490":[0,37],"51267887":[1,0],"51275027":[1,17],"51282878":[0,295004],"5128859":[0,33060],"51296484":[0,305342],"51303014":[0,32868],"5130393":[0,49277],"51316684":[0,585783],"51324455":[0,141],"5133471":[0,311575],"51335426":[0,50228],"51339637":[0,951061,[["MZONE",1,281]]],"51345461":[1,98324],"51351302":[1,49157],"51355346":[1,41222],"51365514":[0,524388,[["HAND",1,105]]],"51369889":[0,385303],"51371017":[1,65540],"51391183":[0,573581,[["DECK",1,4332],["MZONE",1,4332]]],"51394546":[1,20],"51402177":[1,262197],"51402908":[0,270455],"51405049":[0,32909],"51409648":[0,316117],"5141117":[0,249973],"51412776":[0,819357],"51420096":[0,835837,[["DECK",1,320]]],"51435705":[0,565439,[["MZONE",1,112]]],"51447164":[0,717431,[["GRAVE",1,39]]],"51449743":[0,4],"51452091":[1,65540],"51473858":[0,966741,[["GRAVE",1,172]]],"51474037":[0,311574],"51476410":[0,8279],"51481927":[1,65537],"51482758":[1,16644],"5148778":[0,49941],"51497409":[0,582919],"51510279":[0,540916],"51522296":[0,559140],"51531505":[0,57639],"51534754":[1,277],"5153769":[0,540740],"51543904":[0,582519,[["GRAVE",1,72],["HAND",1,149]]],"51546708":[0,557159],"51548207":[0,840029,[["DECK",1,258]]],"51549976":[0,532791],"51554871":[0,786454,[["MZONE",1,57]]],"51555725":[0,540965],"51562916":[1,356],"51566770":[0,33],"51570882":[0,50005],"51578214":[0,557245,[["DECK",1,368]]],"51589188":[0,540933,[["MZONE",1,85]]],"51606429":[0,279127],"51611041":[0,41062],"51612489":[0,311543],"51616747":[1,16405],"51617185":[0,827518],"51618973":[0,688333,[["DECK",1,180],["REMOVED",1,180]]],"51630558":[0,9222],"51632798":[1,1],"51644030":[0,53253],"51650038":[0,835709],"51669847":[0,692477],"51670553":[0,114693],"5168381":[0,16653],"51684157":[0,827615,[["DECK",1,300]]],"51686645":[0,115719],"51697825":[0,32940],"51701885":[0,168013],"51706604":[0,49189],"51717541":[0,545077,[["GRAVE",1,11]]],"51728779":[0,581814,[["GRAVE",1,239],["HAND",1,239]]],"51735257":[0,59414],"51773900":[0,1],"51777272":[0,40967],"51779204":[0,16389],"5177985":[0,966741,[["MZONE",1,217]]],"51782995":[0,819581,[["DECK",1,287],["HAND",1,287]]],"51786039":[0,311542],"51788412":[0,1],"51790181":[0,49172],"51808422":[0,573557,[["GRAVE",1,4109]]],"51814159":[0,581782,[["GRAVE",1,149]]],"5182107":[0,41207],"51822687":[0,524805],"51826619":[0,573653],"51827737":[0,573460],"51828629":[1,0],"51831560":[0,559357,[["DECK",1,4167]]],"5183693":[0,16389],"51838385":[1,65569],"51849216":[0,692741,[["MZONE",1,41]]],"51849482":[0,49189],"51852507":[0,8999],"51855378":[0,532498,[["GRAVE",1,67]]],"51858200":[0,884959],"51858306":[0,4237],"51865604":[0,582727,[["MZONE",1,4223]]],"5186893":[0,85],"51869363":[0,164252],"51912531":[0,49156],"51916032":[0,631038,[["DECK",1,188]]],"51916853":[0,49396],"51925772":[0,157],"51933043":[0,835831,[["GRAVE",1,186]]],"51945556":[1,16645],"51960178":[0,41990],"51962254":[0,1],"51976476":[0,4100],"51987571":[0,85],"51993760":[0,319735],"52020510":[0,819287,[["GRAVE",1,371]]],"52022648":[0,106558],"52031567":[0,0],"52035300":[0,294997],"52038272":[0,586039],"52038441":[0,57895],"52040216":[1,0],"5205146":[0,163957],"5206415":[0,583743,[["DECK",1,284]]],"52068432":[0,586295],"52077741":[1,0],"5208118":[0,114948],"52083044":[0,979191,[["MZONE",1,294]]],"52085072":[0,8247],"52090844":[1,32773],"52097679":[1,4],"52098461":[0,16652],"52101615":[1,73847],"52105192":[0,8350],"52112003":[0,44],"52119435":[0,32772],"52126602":[0,33005],"52128900":[0,16388],"52140003":[0,98309],"52145422":[0,49493],"52155219":[0,573580,[["DECK",1,281],["MZONE",1,281]]],"52158283":[0,311318],"52159691":[0,172151],"52176579":[0,837759,[["DECK",1,234],["GRAVE",1,234],["HAND",1,234],["MZONE",1,234]]],"52182715":[0,16517],"52198054":[0,887871,[["DECK",1,50]]],"5220687":[0,76],"52222372":[0,4],"52228131":[0,525093,[["HAND",1,4121]]],"52240819":[0,581655,[["GRAVE",1,8428],["MZONE",1,4332]]],"52248570":[0,319509],"52253888":[0,49157],"52254878":[0,32772],"52263685":[0,12],"52265835":[0,1],"52277807":[0,974967,[["MZONE",1,281]]],"52286175":[0,33029],"52296675":[0,34053],"5230799":[0,566311,[["HAND",1,264]]],"52319752":[0,1],"52323207":[1,16516],"52323874":[0,57350],"52331012":[0,32885],"52335937":[0,643261,[["DECK",2,370]]],"52339733":[0,1],"52340274":[0,16388],"52340444":[0,85],"52346240":[0,16468],"52350806":[0,33894],"52352005":[0,8230],"52354896":[0,49156],"52370835":[0,532519,[["MZONE",1,111]]],"5237827":[0,184341],"52382379":[0,565374,[["DECK",1,401]]],"52394047":[0,647223,[["MZONE",1,4121]]],"52404456":[0,524429,[["DECK",1,113],["MZONE",1,113]]],"52417194":[1,1061],"52430902":[0,49158],"5244497":[0,261],"52445243":[0,34053],"52467217":[0,43134],"52472775":[0,295039],"52481437":[0,319735],"52495649":[0,573677],"52496105":[0,540813],"52497105":[0,49157],"52502677":[0,532559,[["DECK",1,4121]]],"52503575":[1,65536],"525110":[0,524381,[["DECK",1,91]]],"52512994":[0,45],"52518793":[0,45],"52534264":[0,910399,[["HAND",1,286],["MZONE",1,286]]],"5253985":[0,32805],"52543404":[0,57527],"5255013":[0,589861],"52551211":[0,573589,[["GRAVE",1,157]]],"52553102":[0,828255,[["GRAVE",1,34]]],"52553471":[0,575548],"52558178":[0,311445],"52558805":[0,581639],"52566270":[0,565338,[["DECK",1,8294]]],"52571838":[1,0],"52575195":[0,184421],"5257687":[1,16388],"52589809":[0,262335],"5259518":[0,49269],"52596406":[0,49269],"52601736":[0,630839],"52607696":[0,295159],"52615248":[0,188503],"52624755":[1,110],"52628687":[0,581750,[["HAND",1,4206]]],"52639377":[0,16469],"52644170":[0,188487],"52645235":[0,557197,[["DECK",1,396]]],"52648457":[1,4],"52653092":[0,565283,[["HAND",1,149]]],"52665542":[0,647359,[["GRAVE",1,56],["HAND",1,56]]],"5267507":[0,567423],"52675689":[1,16389],"52684508":[1,16390],"52687916":[0,4149],"52698008":[0,41119],"52702748":[0,53268],"52707042":[0,49669],"52709508":[0,49237],"52711246":[0,36884],"52714670":[0,774213,[["REMOVED",1,261]]],"52738610":[0,704645,[["REMOVED",1,180]]],"52768103":[1,21],"52768390":[0,32869],"52782439":[0,444638],"52786469":[0,21],"52792430":[0,540749,[["DECK",1,4339]]],"52807032":[0,819991,[["MZONE",1,371]]],"52817046":[1,1061],"52823314":[0,16404],"52824910":[1,16517],"52833089":[0,524309],"52834429":[0,594951],"52838896":[0,573526,[["GRAVE",1,303]]],"52840267":[0,582710,[["GRAVE",1,239],["HAND",1,239]]],"52840598":[0,17],"52843699":[0,565423,[["DECK",1,301]]],"5284653":[0,1],"52846880":[0,582007,[["GRAVE",1,180]]],"52854600":[0,557173],"5285665":[0,293],"52860176":[1,6],"52869807":[0,524325],"52875873":[0,16647],"5288597":[0,41038],"52900000":[0,32997],"52900379":[0,524341],"52904476":[0,835957,[["GRAVE",1,287]]],"52913738":[0,262175],"5291803":[0,33],"52918032":[0,573653,[["GRAVE",1,417]]],"52927340":[0,541285],"52945066":[0,541189,[["MZONE",1,299]]],"52947044":[0,557165],"52962804":[0,639124,[["GRAVE",1,41]]],"52963531":[0,557125],"52971673":[0,260],"52971944":[0,126998],"52977572":[0,589925,[["HAND",1,41]]],"5298175":[0,184423],"53008933":[0,49157],"53025096":[0,21],"53027855":[0,33077],"53039326":[0,565421,[["DECK",1,29]]],"53046408":[1,8198],"53054164":[0,57431],"53054833":[0,540756,[["GRAVE",1,8214]]],"53063039":[0,540933,[["MZONE",1,35]]],"53077251":[0,16389],"53085623":[0,565359],"53087962":[0,557197,[["DECK",1,355]]],"53090623":[0,57447],"5309481":[0,0],"53094821":[0,33541],"53100061":[0,525333],"53112492":[1,8967],"53116300":[0,524381,[["DECK",1,4106]]],"53119267":[1,65569],"53129443":[1,260],"53134520":[0,303358],"53136004":[0,581654,[["GRAVE",1,4206]]],"53143898":[0,575580,[["DECK",1,259],["GRAVE",1,259],["MZONE",1,259]]],"53152590":[0,573444,[["MZONE",1,37]]],"53154400":[0,324],"53162898":[1,16645],"53167658":[0,327700],"53174748":[0,1032310,[["MZONE",1,397]]],"53180020":[0,704717,[["DECK",1,180],["REMOVED",1,180]]],"53183600":[1,8231],"53184342":[0,122999],"5318639":[1,16644],"53193261":[0,524292,[["MZONE",1,14]]],"53194323":[0,950527],"53199020":[0,557057],"53208660":[0,565423],"53212882":[0,40999],"53239672":[1,65537],"53241226":[0,114692],"53244294":[0,90119],"53246495":[0,319543],"5325155":[0,786519],"53251824":[0,557157,[["HAND",1,186]]],"5325424":[0,147588],"53257892":[1,32885],"53262004":[0,50053],"53265336":[0,557156,[["HAND",1,354]]],"53266486":[0,835933,[["DECK",1,258]]],"53270092":[0,2189],"53274132":[0,573527,[["GRAVE",1,37]]],"53276089":[0,577557],"53286626":[0,819292,[["MZONE",1,8536]]],"53291093":[0,573773],"5329790":[0,32768],"53303460":[0,557295,[["DECK",1,279]]],"53309998":[0,163957],"53315891":[0,565317],"53318263":[0,37037],"53323475":[0,98444],"53325667":[0,835806],"53329234":[0,442389],"53330789":[0,573669,[["HAND",1,405],["MZONE",1,405]]],"53334471":[0,65540],"53334641":[0,565422,[["DECK",1,141],["HAND",1,141]]],"53341729":[0,65552],"53347303":[1,25149],"53363708":[0,114725],"5338223":[0,532558,[["DECK",1,24654]]],"53388413":[0,4],"53389254":[0,843863,[["GRAVE",1,4147]]],"53404966":[0,49270],"53408006":[0,8227],"53413628":[0,1],"53416326":[0,32817],"53417695":[0,573773,[["DECK",1,304],["MZONE",1,304]]],"53442500":[0,1029],"53451824":[0,548951,[["GRAVE",1,4123]]],"53461122":[0,0],"53466722":[0,33029],"53466826":[0,573444,[["MZONE",1,111]]],"53481938":[0,713087],"53485634":[0,532583],"53490455":[0,843959],"53493204":[1,49],"53503015":[0,42126],"53519297":[0,533510,[["MZONE",2,51]]],"5352328":[0,558149,[["MZONE",1,370]]],"53527835":[0,524293],"53530069":[1,32773],"53535814":[0,835607,[["GRAVE",1,47],["MZONE",1,47]]],"53539634":[1,0],"53540729":[0,573444,[["MZONE",1,88]]],"53541822":[0,104533],"53545926":[0,122951],"53550467":[0,573701],"53557529":[2,827485],"53567095":[0,24838],"53569894":[1,135424],"53573406":[0,16471],"53577438":[0,581711,[["DECK",1,306]]],"53582587":[1,260],"53586134":[0,16388],"53589300":[0,557061],"53610653":[0,16469],"5361647":[0,541077,[["GRAVE",1,4228]]],"5361816":[0,640260],"53618197":[0,573805],"53618293":[0,574053],"53620899":[0,1028],"53623827":[0,4],"53624265":[0,573805],"53639887":[0,639101],"53656677":[0,81926],"53666449":[0,145],"53670497":[0,772189,[["DECK",1,105],["GRAVE",1,105],["REMOVED",1,105]]],"53678698":[0,557293,[["DECK",1,136]]],"5368615":[1,0],"53693416":[1,0],"53701259":[0,229535],"53701457":[0,8231],"5370235":[0,567486,[["DECK",1,16531]]],"53714009":[0,1],"5371656":[1,8192],"53724621":[0,574469],"5373478":[0,32819],"53742162":[0,639949,[["MZONE",1,364]]],"53753697":[0,622717,[["DECK",1,442]]],"53754104":[0,49255],"53754391":[0,311701],"5376159":[0,299157],"53765052":[0,114997],"53770666":[0,65620],"53776969":[0,295133],"53778229":[0,8242],"53782828":[0,819445,[["HAND",1,342]]],"53792930":[0,835925,[["MZONE",1,459]]],"53797637":[0,41070],"53804307":[0,57855],"5380979":[0,819293,[["DECK",1,382]]],"53813120":[0,116253],"53819028":[0,557549,[["DECK",1,243]]],"53819808":[0,524288],"53828396":[0,98565],"53829527":[0,770332,[["MZONE",1,234]]],"53839837":[1,329821],"53842431":[0,586127,[["DECK",1,269]]],"53855409":[0,117],"53860621":[0,639141],"53865474":[0,704597],"53871273":[0,43134],"53890795":[1,65537],"53904087":[0,33829],"53921056":[0,573525,[["GRAVE",1,47]]],"53923690":[0,82180],"53927679":[0,8198],"53927851":[0,295541],"53932291":[0,532591,[["DECK",1,8214]]],"53936268":[0,630958,[["DECK",1,259]]],"53944920":[0,1],"53950487":[0,557063,[["MZONE",1,303]]],"53956001":[0,606342],"53971455":[0,295549],"53981499":[0,5],"53982768":[1,262160],"53989821":[0,49157],"5399521":[0,712869,[["REMOVED",1,4198]]],"54020393":[0,819359,[["DECK",1,468]]],"5402805":[0,0],"54031490":[0,524428,[["DECK",1,4157]]],"54040221":[0,17436],"54040484":[0,34877],"54048462":[0,42022],"5405694":[1,0],"54059040":[0,65540],"54077752":[0,58030],"54082269":[0,49413],"54088068":[0,581871,[["DECK",1,252],["HAND",1,252],["MZONE",1,252]]],"54092240":[0,33007],"54094821":[0,1],"54098121":[1,5],"54100561":[0,557069,[["DECK",1,354]]],"54109233":[1,98564],"54120521":[0,311316],"54126514":[0,560173],"54135423":[0,574589,[["GRAVE",1,230],["MZONE",1,230]]],"54143349":[0,557245],"5414777":[0,33165],"54149433":[0,524397,[["DECK",1,4225]]],"54161401":[0,8295],"54171327":[0,819870,[["DECK",1,482],["MZONE",1,482]]],"54175023":[0,81925],"54178050":[1,65540],"54178659":[0,664391],"54185227":[0,778438,[["REMOVED",1,8],["SZONE",2,20488]]],"54191698":[0,57471],"54199839":[0,570542,[["DECK",1,261],["HAND",1,261]]],"54207171":[0,966901],"54239282":[2,33956],"54241725":[0,910430,[["GRAVE",1,190],["GRAVE",2,190]]],"54248491":[0,8471],"54250060":[0,565502,[["DECK",1,202],["DECK",1,203]]],"54257392":[0,820287,[["MZONE",1,8529]]],"54261514":[0,49412],"54265980":[0,557133,[["DECK",1,466]]],"54266211":[0,540757,[["GRAVE",1,24654]]],"54283059":[0,655430],"54289683":[0,16389],"54297661":[0,24647],"54306223":[0,557316],"5431722":[0,706076],"54320860":[0,819253],"54326448":[0,565252,[["MZONE",1,44]]],"54332792":[0,575597],"54334420":[0,164015],"54338958":[0,524321],"54340229":[0,98821],"54343893":[0,33],"54351224":[1,0],"54358015":[0,565350],"54359696":[0,524428],"54360049":[0,8470],"54366836":[0,40967],"54374642":[0,524357,[["MZONE",1,309]]],"5438492":[1,93],"54387923":[0,704773],"5439384":[0,53332],"54399598":[0,115092],"54401832":[0,0],"54407825":[0,81949],"54408264":[0,540692],"54415063":[1,0],"54423935":[0,540749,[["MZONE",1,186]]],"54446813":[0,827583,[["DECK",1,282]]],"54447022":[1,49238],"54451023":[1,82007],"54455435":[0,524381,[["DECK",1,16]]],"54455664":[0,0],"54458867":[0,574724,[["MZONE",1,258]]],"54475145":[0,305407],"54484652":[0,524413],"54485355":[0,98429],"54490275":[0,524309],"54493213":[0,131072],"54497620":[0,548902,[["MZONE",1,38]]],"54498517":[0,32845],"54507222":[0,524365,[["DECK",1,123]]],"54512827":[0,524389],"54514594":[0,32790],"54520292":[0,57639],"54525057":[0,573621,[["GRAVE",1,278]]],"54527349":[0,565350],"54529134":[0,573508,[["MZONE",1,281]]],"54537489":[0,32836],"54539105":[1,0],"54541900":[1,0],"54550967":[0,573916,[["DECK",1,417],["GRAVE",1,417],["MZONE",1,417]]],"54562327":[0,557167,[["DECK",1,405]]],"54563536":[0,843959,[["MZONE",1,54]]],"54564198":[0,24703],"54569495":[0,827511,[["GRAVE",1,299],["HAND",1,299]]],"54573517":[0,623036],"54577949":[0,98421],"545781":[0,101],"54578613":[0,614678,[["GRAVE",1,41],["SZONE",1,41]]],"54582424":[0,101],"54591086":[1,8206],"54594017":[0,835895,[["MZONE",1,51]]],"54603525":[0,33141],"54611591":[0,34837],"54622031":[1,0],"54629413":[0,32773],"54631665":[0,565405,[["DECK",1,238]]],"54631834":[0,65537],"54635100":[0,2],"54635862":[0,101],"54641720":[0,524445],"54652250":[1,16644],"54656181":[0,100],"54656950":[0,294997],"54658815":[0,16468],"5466615":[0,644629,[["GRAVE",1,343]]],"54670997":[0,623757],"54693926":[0,516],"54700519":[0,573445,[["MZONE",1,355]]],"54701958":[0,565510],"54702678":[0,5],"54704216":[1,98309],"54706054":[0,0],"54719828":[0,40966],"54725177":[0,45183],"54734082":[0,557133,[["DECK",1,8294],["MZONE",1,8294]]],"54747648":[0,16644],"54749427":[0,33797],"54752875":[1,0],"54757758":[0,32772],"54762426":[0,1157],"54766667":[0,0],"54772065":[0,32868],"54773234":[0,5],"5479217":[0,261],"54807656":[0,639309,[["DECK",1,304]]],"54813225":[0,41078],"54828837":[0,66049],"54842941":[0,574311],"54851325":[0,836375],"54860010":[0,557453,[["DECK",1,62],["MZONE",1,62]]],"54862960":[0,49157],"54878498":[1,133],"54878729":[0,34844],"54880296":[0,558245],"54895237":[0,1024119,[["HAND",1,265]]],"5489987":[0,533607],"54903668":[0,525061],"54912977":[1,16485],"54913680":[0,532558],"54919528":[0,28679],"54927180":[0,140],"54936498":[0,49156],"54936778":[0,651287,[["GRAVE",2,174]]],"54941203":[0,163957],"5494820":[1,0],"54959865":[0,32804],"54965929":[0,57687],"54974237":[0,41255],"54976796":[0,65540],"54977057":[0,5158],"5498296":[0,524445],"55001420":[1,24839],"55008284":[0,16460],"55010259":[0,557165,[["DECK",1,81]]],"55013285":[1,93],"55031170":[0,573693,[["DECK",1,459],["GRAVE",1,459]]],"55034079":[0,737367,[["GRAVE",1,258]]],"55046718":[0,540813,[["DECK",1,48]]],"55049722":[0,835732,[["MZONE",1,342]]],"55051920":[0,647190],"55063681":[0,49157],"55063751":[0,537127],"55067058":[0,40961],"5506791":[0,557193,[["DECK",1,208]]],"55072170":[0,843999,[["DECK",1,296],["MZONE",1,296]]],"55088578":[0,950391],"55099248":[0,49156],"55100740":[0,57463],"55106249":[0,573589,[["GRAVE",1,171]]],"55117418":[0,525077,[["MZONE",1,29]]],"55119278":[0,5],"55125728":[0,50005],"55136228":[0,811159,[["GRAVE",2,4121],["MZONE",1,4121]]],"55144522":[1,1028],"55151012":[0,827511],"55154048":[0,540813,[["DECK",1,20546]]],"55154344":[0,778247],"55158350":[0,41150],"55168550":[0,573558,[["GRAVE",1,123],["HAND",1,85]]],"55171412":[0,41254],"5519829":[0,23],"55204071":[0,557173],"55226153":[0,557197,[["DECK",1,354]]],"55226821":[1,65540],"55241609":[0,573733],"5524387":[0,581815,[["GRAVE",1,299],["HAND",1,299]]],"55256016":[1,8999],"55262310":[0,638999],"55271628":[0,73734],"55272555":[0,573749],"55273560":[0,827647],"55276522":[0,694493],"55277252":[0,524405,[["HAND",1,53]]],"55285840":[0,33804],"55289183":[0,32805],"5530780":[0,57879],"55312487":[0,630877],"55320758":[0,573517,[["DECK",1,172],["MZONE",1,172]]],"55321970":[1,0],"55326322":[0,835934,[["DECK",1,234]]],"55343236":[0,524349],"55343303":[0,524444,[["DECK",1,364]]],"55348096":[1,2060],"55349196":[0,49445],"55349375":[0,566375,[["MZONE",1,319]]],"55351724":[0,49333],"55359571":[0,180340],"55363218":[0,49325],"55375684":[0,622709],"55393975":[0,643213,[["DECK",1,482]]],"55397172":[0,573661,[["DECK",1,451]]],"55401221":[1,0],"55410871":[0,0],"55415564":[0,573957],"55416843":[0,116],"55421040":[0,32870],"55423549":[0,33197],"55424270":[0,32769],"55428242":[0,524324],"55428811":[0,541756,[["GRAVE",5,12296]]],"55461064":[0,532519,[["MZONE",1,49160]]],"55461744":[0,49373],"55465441":[0,16468],"55470553":[0,843862],"55484152":[0,770135,[["GRAVE",1,425]]],"55488859":[0,540757,[["GRAVE",1,24654]]],"55496220":[0,622593],"55501446":[0,101],"55521751":[0,99365],"55537983":[0,557197,[["DECK",1,439],["MZONE",1,439]]],"55538156":[0,557829,[["MZONE",1,121]]],"5554990":[0,37],"55553602":[0,557181],"55554175":[0,319543],"55557574":[0,32941],"5556499":[0,16693],"5556668":[1,36],"55569674":[0,147461],"55573346":[0,16644],"55584558":[0,524397,[["DECK",1,396]]],"55585856":[0,176383],"55586621":[0,573525,[["GRAVE",1,49]]],"55589254":[0,57655],"55591586":[0,188607],"5559570":[0,557181],"55599882":[0,544828],"55608151":[1,773],"5560911":[0,49278],"55610199":[0,581911,[["GRAVE",1,4167]]],"55610595":[0,819356,[["DECK",1,51]]],"55615891":[0,24870],"55623480":[0,286838],"5562461":[0,17157],"55624610":[0,575756,[["MZONE",1,36]]],"55673611":[0,21525],"55688914":[0,565351],"55690251":[0,51205],"55696885":[0,33028],"55697723":[0,557293,[["DECK",1,440]]],"55702233":[0,180340],"55704856":[0,163940],"55705473":[0,1133],"55713623":[1,16389],"55725117":[0,557181],"55727845":[0,8198],"55733143":[0,626757],"55735315":[0,1],"55737443":[1,8229],"55742055":[0,642301,[["DECK",1,4218],["GRAVE",1,4218],["HAND",1,4218]]],"5574510":[0,90543],"55749927":[0,561500],"55758589":[0,260],"55761792":[1,0],"55762976":[0,295031],"55763552":[1,65796],"55766177":[0,573812,[["GRAVE",1,53]]],"5577149":[0,41198],"55773067":[1,2053],"5577649":[0,524549],"55787576":[0,819318],"55794644":[0,549175],"55795155":[0,123117],"55818463":[0,149],"55821894":[1,0],"55824220":[0,524356],"55838342":[0,524493,[["DECK",1,254]]],"55863245":[0,37],"55870497":[0,589829],"55875323":[1,1],"55878038":[0,33141],"55885348":[0,541007,[["DECK",1,210]]],"55888045":[0,98817],"55920742":[0,565375,[["DECK",1,369]]],"5592689":[1,294997],"55935416":[0,42022],"55936191":[0,573588,[["GRAVE",1,355]]],"55948544":[1,65559],"55965529":[0,688383,[["DECK",1,468],["DECK",3,468]]],"55969226":[0,141],"55976207":[0,114983],"55982698":[0,261],"55985014":[0,16405],"55990317":[0,532655,[["DECK",1,383]]],"55991637":[1,16645],"55997110":[0,32909],"5600127":[1,0],"56001930":[0,33029],"56003780":[0,835677,[["GRAVE",1,281],["MZONE",1,281]]],"56034579":[0,573887],"56043446":[1,49157],"56049970":[0,835966,[["DECK",1,234],["HAND",1,234]]],"56051086":[0,647191,[["GRAVE",1,72]]],"56051648":[0,85],"56052205":[0,540933,[["MZONE",1,18]]],"5605529":[0,558248],"56058749":[0,573764],"56058888":[1,773],"56063182":[0,573837],"5606466":[1,151812],"56074358":[0,540757,[["GRAVE",1,38]]],"5609226":[0,16388],"56094445":[1,1],"56099748":[0,49509],"56100345":[0,565375],"56105047":[0,49236],"56111151":[0,557197,[["DECK",1,211]]],"5611760":[0,787615,[["DECK",1,4148]]],"56119752":[0,33828],"56120475":[1,16645],"561300":[0,33127],"56132807":[0,573685,[["GRAVE",1,8354]]],"56146300":[0,368767],"5614808":[0,8535],"56161953":[0,188535],"5616412":[1,261],"56166150":[0,712823,[["REMOVED",1,56]]],"56174248":[0,794710,[["GRAVE",3,4206]]],"56187077":[0,557551,[["DECK",1,468],["DECK",3,468]]],"56196385":[0,567390,[["DECK",1,333]]],"56198785":[0,180373],"56208713":[0,573533,[["DECK",1,155],["GRAVE",1,155]]],"56209279":[0,573557,[["GRAVE",1,11]]],"56223084":[0,16388],"56240989":[0,41039],"56246017":[1,573527],"56252810":[0,680278,[["GRAVE",1,4175]]],"56256517":[0,167949],"56260110":[1,4],"56286179":[0,33797],"56292140":[0,41223],"56294501":[0,98309],"56308388":[0,565486,[["DECK",1,294]]],"56311997":[0,704855],"56321639":[0,589965],"56322832":[0,778623],"56337500":[0,581855,[["GRAVE",1,280]]],"56339050":[0,639237,[["MZONE",1,4129]]],"56343672":[0,41039],"56346071":[0,261],"56347375":[0,557261],"56350972":[0,33981],"56364287":[0,32924],"56387350":[1,32853],"56399890":[0,16677],"56401775":[0,33013],"5640330":[1,24838],"56410040":[0,33],"56410769":[0,24583],"5641251":[0,622925,[["DECK",1,263]]],"56413937":[1,0],"56421754":[0,557093,[["MZONE",1,178]]],"56427559":[0,573452,[["MZONE",1,4227]]],"56433456":[1,4],"5645210":[0,4],"564541":[0,426069],"56460688":[1,20484],"56461575":[0,49236],"56465981":[0,573580],"56495147":[0,567391],"56499179":[0,696575],"5650082":[0,133],"56506740":[0,622844,[["DECK",1,441]]],"56510115":[0,558149],"56511382":[0,581894,[["MZONE",1,2]]],"56514812":[0,36],"56518311":[0,578037,[["GRAVE",1,225]]],"56524813":[0,41062],"56526564":[0,261],"56532353":[0,844567],"56532632":[0,773],"56535497":[0,114693],"56562619":[0,716903],"56570271":[0,33813],"56574543":[0,819219],"56577312":[0,819455,[["DECK",1,14],["HAND",1,14]]],"56585883":[0,311453],"56588755":[0,180740],"56594520":[1,4],"56597272":[0,524373],"56605802":[0,16388],"56606928":[1,260],"56611470":[0,541799],"56619314":[0,41318],"56619778":[2,557573,[["MZONE",1,247]]],"56638325":[0,581999],"56641453":[0,532550],"56647086":[1,0],"56651978":[0,565503,[["DECK",1,472]]],"56655675":[0,533287,[["HAND",1,181]]],"56673112":[0,41039],"56673480":[0,99365],"56675280":[0,557133,[["DECK",1,159]]],"56677752":[0,573813,[["GRAVE",1,153]]],"56681873":[0,100],"56700100":[0,622751,[["DECK",3,396],["GRAVE",1,396]]],"56704140":[0,565302],"56713174":[0,565423,[["DECK",1,284]]],"5672432":[0,524405],"56725612":[0,705165,[["MZONE",1,475]]],"56727340":[0,639093,[["MZONE",1,154]]],"56733747":[0,33045],"56741506":[0,647286],"56746202":[2,540756],"56747793":[1,0],"56768355":[0,81941],"56769674":[1,65540],"56773577":[0,622653,[["DECK",1,145]]],"56779694":[0,115253],"56784842":[0,0],"56787189":[0,237],"56790702":[0,172151],"56804361":[0,49285],"56809158":[0,581943,[["GRAVE",1,268]]],"56818742":[0,33917],"56818977":[0,581750,[["GRAVE",1,341],["MZONE",1,341]]],"56824871":[0,180405],"56827051":[0,557231,[["DECK",1,180],["HAND",1,180]]],"56830749":[1,8198],"56832966":[0,532483],"56838842":[0,49269],"56839613":[1,525405],"56840427":[0,8195],"56840658":[1,1029],"56856951":[0,270519],"56863746":[0,566271],"56870908":[0,641111],"56889":[0,839701,[["MZONE",1,7]]],"56894757":[0,901269,[["MZONE",1,296]]],"56897896":[0,4],"56907389":[1,0],"56907986":[0,712807,[["HAND",1,210],["REMOVED",1,210]]],"56910167":[0,40966],"56916805":[1,16421],"56920308":[0,966677,[["MZONE",1,221]]],"56921677":[0,261],"56931015":[0,33031],"56948373":[1,98309],"5697558":[0,557197,[["MZONE",1,237]]],"56980148":[0,835805,[["GRAVE",1,282]]],"56981417":[0,573495,[["GRAVE",1,4206],["HAND",1,4206]]],"56984514":[0,566023,[["MZONE",1,4418]]],"56993276":[0,533287,[["HAND",1,14]]],"56995655":[1,98337],"57006589":[0,1],"57019473":[0,184340],"57030525":[0,568447],"57031794":[0,581927],"57036718":[0,261],"5703682":[1,32773],"57043117":[0,40962],"57043986":[0,49741],"57046845":[1,16644],"57047293":[0,524388,[["HAND",1,187]]],"57062206":[1,1],"57069605":[1,1],"57093995":[0,837662,[["DECK",1,4227]]],"57103969":[0,98444],"57108202":[0,579773,[["DECK",1,38],["GRAVE",1,38],["HAND",1,38]]],"57111330":[0,639093],"57111661":[0,565327,[["MZONE",1,447]]],"57115864":[0,16389],"57116033":[1,1],"57134592":[0,835805,[["DECK",1,281]]],"57135971":[0,614407,[["MZONE",1,59]]],"57139487":[1,135212],"57143342":[0,573557,[["GRAVE",1,177]]],"57157964":[0,21],"57160136":[0,41134],"57182235":[1,260],"57201737":[0,541188,[["MZONE",1,42]]],"57232301":[0,243365],"57238939":[0,49156],"57246528":[0,49220],"57256127":[0,49285],"57261568":[0,525357],"57270476":[1,2092],"57272170":[0,581670,[["HAND",1,58]]],"57274196":[0,3],"5728014":[1,16484],"57281778":[1,261],"57282724":[0,557389,[["DECK",1,254]]],"572850":[0,34933],"57285770":[0,631846],"57288064":[0,180228],"57288708":[0,829663,[["DECK",1,254],["DECK",2,253]]],"57294268":[0,581870],"57296396":[0,966783],"57312333":[0,835742,[["MZONE",1,4]]],"57314798":[0,827767],"57319935":[0,7],"57329501":[0,573532,[["DECK",1,299],["GRAVE",1,299]]],"57346400":[0,0],"57348141":[0,553087,[["GRAVE",2,56],["HAND",1,56],["MZONE",1,56]]],"57354389":[0,294997],"57355219":[0,41735],"57357130":[0,836733,[["GRAVE",1,281],["GRAVE",2,281]]],"57384901":[0,16388],"57409948":[1,16388],"57416183":[2,835831],"57420265":[0,33399],"57421866":[0,278612],"57425061":[0,626756],"57433966":[0,565422,[["DECK",1,286],["HAND",1,286]]],"57441100":[0,98405],"57448410":[0,574468,[["MZONE",1,352]]],"57450198":[0,582183],"57458399":[0,32885],"57470761":[0,114951],"57473560":[0,272510],"57477163":[0,32837],"57482479":[1,1],"57496978":[0,1],"57499304":[0,692293],"57511992":[0,311510],"57523313":[0,32997],"57541158":[0,901238,[["GRAVE",1,299],["MZONE",1,299]]],"57543573":[0,24839],"57549932":[0,1],"575512":[0,565351,[["HAND",1,193]]],"57554544":[0,557549,[["DECK",1,129]]],"57566760":[0,41119],"57568840":[0,49156],"57579381":[1,294933],"5758500":[1,20500],"57585212":[1,1],"57594700":[0,53269],"57605303":[0,835735,[["GRAVE",1,273],["MZONE",1,273]]],"57610714":[0,524289],"57617178":[1,140],"57624336":[0,57606],"5763020":[0,8310],"57630503":[0,557293,[["HAND",1,53]]],"57647597":[0,49269],"57662975":[0,41223],"57666212":[0,17668],"57690191":[0,574589,[["HAND",1,4218]]],"57707471":[0,41222],"57722593":[0,311351],"5772618":[0,557965,[["DECK",1,8214]]],"57728570":[1,41255],"57731460":[0,549087,[["DECK",1,4121]]],"57734012":[0,524375],"57736667":[0,1032405,[["GRAVE",1,397]]],"57753602":[0,98309],"57761191":[0,65605],"57769391":[0,565382],"57774843":[0,557367],"57775790":[0,763007,[["HAND",1,53]]],"57777714":[0,573525],"57782164":[0,524388,[["HAND",1,84]]],"57784563":[0,122903],"57793869":[1,261],"5779502":[0,65540],"5780210":[0,33],"57809669":[0,544980],"57815601":[0,704596],"57823578":[0,630951],"57827484":[0,49157],"57831349":[0,525069],"57835716":[0,819295,[["DECK",1,283]]],"57836546":[0,49237],"57839750":[1,93],"57844634":[0,93],"57847269":[0,623725],"5786513":[0,311831],"57869175":[0,708661,[["MZONE",1,49]]],"57882509":[1,16389],"57900671":[0,442583],"57902193":[0,295060],"57902462":[0,4101],"57916305":[0,819357,[["DECK",1,296],["MZONE",1,296]]],"57940938":[0,819391,[["DECK",1,280]]],"57946551":[0,114948],"57953380":[1,66581],"5795882":[0,622631],"5795980":[0,288278],"57962537":[0,573525,[["GRAVE",1,88]]],"57964143":[0,122999],"57970721":[0,573701],"57985393":[0,36966],"57995165":[0,34822],"57996334":[0,540789,[["GRAVE",1,130]]],"5800323":[0,639061,[["GRAVE",2,433]]],"58004362":[0,581855,[["DECK",1,8],["GRAVE",1,49160]]],"58012107":[0,4],"58012707":[0,34941],"58015506":[1,0],"58016954":[0,573573],"58019984":[0,376854],"58036097":[0,835831,[["MZONE",1,326]]],"58036229":[0,958551,[["MZONE",1,399]]],"58053438":[0,688829,[["DECK",1,454]]],"58054262":[0,24662],"58058134":[0,58119],"58062306":[0,41135],"58066722":[0,311575],"58069384":[0,57463],"58071123":[1,21],"58071334":[0,114693],"58074177":[0,49925],"58074572":[1,4],"58083496":[0,583463],"58092907":[0,33277],"58098303":[0,1028],"581014":[0,58462],"58116537":[0,622597,[["MZONE",1,311]]],"58120309":[0,837],"58131925":[0,548903,[["MZONE",1,51]]],"58132856":[0,360788],"58139128":[0,524309],"58139997":[0,647294,[["HAND",1,296]]],"58143766":[0,573644],"58143852":[0,41133],"58147549":[0,524304],"58153103":[0,581927],"58165765":[0,581654],"58169731":[0,5],"5817857":[0,565301,[["GRAVE",1,29]]],"5818294":[0,803351],"58185394":[1,5],"58199906":[1,32822],"58201062":[0,844030,[["DECK",2,452]]],"58203736":[0,98421],"58205203":[0,627045],"58206034":[0,131073],"5821478":[0,33029],"58242947":[0,8214],"58257569":[0,590045,[["DECK",1,59]]],"58258899":[0,589824],"58268433":[1,16645],"58270977":[0,582230,[["GRAVE",1,8]]],"58272005":[0,81943],"58288218":[0,688383],"58288565":[0,303351],"58293343":[0,81924],"5829717":[0,32893],"58297729":[0,4],"58308221":[0,32772],"58324930":[0,20501],"5832914":[1,5],"58330108":[0,692535],"58332301":[0,4],"5833312":[0,49413],"5833929":[0,532638],"58346901":[0,385142],"58354899":[0,32997],"58363151":[0,704580,[["REMOVED",1,342]]],"58369990":[0,58662],"58371671":[0,901463,[["SZONE",1,4148]]],"58374502":[0,41735],"58374719":[0,16644],"58383100":[0,829695,[["DECK",1,229]]],"58392024":[1,5],"58406094":[0,558117],"58415502":[0,2172],"58419204":[0,8214],"58421530":[0,573788],"58441120":[0,16388],"58446973":[0,526364,[["DECK",1,187]]],"58453942":[0,16391],"5846183":[0,532535],"58464739":[0,5],"58468105":[0,551455],"58471134":[0,41134],"58475908":[0,49284],"58477767":[0,524381,[["DECK",1,4]]],"58481572":[0,167981],"5848934":[0,704671],"58494728":[0,542741],"58504745":[0,581654],"5851097":[0,65821],"58518520":[0,1045],"5852388":[0,33133],"58528964":[1,0],"58531587":[0,90199],"58543073":[0,843991,[["MZONE",1,8214]]],"58549532":[0,557124],"58551308":[1,16468],"58554959":[0,1],"58569561":[0,49157],"58570206":[0,68],"58577036":[1,76],"58582979":[0,303223],"58589739":[0,573444],"58600555":[0,57367],"58601383":[0,0],"58604027":[0,558269,[["HAND",1,64]]],"58607704":[1,16389],"58616392":[0,32909],"5861892":[0,17333],"58621589":[1,4],"58628539":[0,16645],"58641905":[0,1],"58655504":[0,57383],"58657303":[0,32837],"58672736":[0,49413],"58680635":[0,52380],"58685438":[0,21],"58695102":[0,426071],"58699500":[0,581646],"58707981":[0,98341],"58712976":[0,61463],"58720904":[0,45062],"58753372":[0,583758,[["MZONE",1,220]]],"58760121":[0,524292],"58761791":[0,33805],"58769832":[0,827647,[["DECK",1,69]]],"58775978":[1,98309],"58786132":[0,41079],"58787301":[0,524374,[["GRAVE",1,239]]],"58793369":[0,557197],"58807980":[0,16501],"58809685":[0,630886],"58811192":[0,712822,[["GRAVE",1,181],["HAND",1,181],["REMOVED",1,4277],["REMOVED",1,8373]]],"58820853":[0,524365,[["DECK",1,51]]],"58820923":[0,532495],"58827995":[0,307319],"58843503":[0,77],"58844135":[0,163951],"58851034":[1,8999],"58858807":[0,581821],"58859575":[0,24614],"58861941":[1,0],"58873391":[1,25870],"58882608":[0,639148,[["DECK",1,420],["MZONE",1,420]]],"58884063":[0,115037],"58901502":[0,32837],"58911105":[0,565358,[["DECK",1,43]]],"58916810":[0,559471,[["DECK",1,479]]],"58921041":[1,65536],"58924378":[0,524293],"58931850":[0,41055],"58938528":[0,828471,[["HAND",1,159]]],"58947797":[0,575580,[["GRAVE",1,142]]],"58981727":[0,639117,[["DECK",1,179]]],"58984738":[0,622733],"58988903":[0,811095,[["GRAVE",1,186],["MZONE",1,186]]],"58990362":[0,557197],"58990631":[0,294],"58995660":[0,98308],"58996430":[0,77],"58996839":[0,32909],"59011257":[0,16389],"5901497":[1,0],"59016454":[0,261],"59019082":[0,525341],"59023523":[1,24614],"59036972":[1,0],"59042331":[0,8227],"59048135":[0,565422,[["DECK",1,146],["HAND",1,118]]],"59054773":[0,827511,[["GRAVE",1,309],["HAND",1,309]]],"59057152":[0,622669,[["DECK",1,4218]]],"59057953":[0,557069],"59069885":[0,638981,[["MZONE",1,420]]],"59070329":[0,8198],"59071624":[0,188503],"59080":[0,536694],"5908650":[0,49303],"59094601":[0,296062],"59106048":[0,836798],"59120809":[0,573661,[["DECK",1,378],["GRAVE",1,378]]],"59123194":[0,573589],"59123937":[0,831583,[["DECK",1,4271]]],"59131526":[0,37037],"59138498":[0,884989,[["GRAVE",1,4420],["MZONE",1,4420]]],"5914184":[0,98565],"5914858":[0,557573,[["MZONE",1,472]]],"5915629":[0,1028],"59156966":[0,540677],"59160188":[0,41028],"5916510":[0,319607],"59170782":[0,548951,[["GRAVE",1,116]]],"59185998":[0,819381],"59197169":[1,0],"59208943":[0,581726,[["DECK",1,294],["GRAVE",1,294]]],"59228631":[0,311414],"59235795":[0,277],"59237154":[1,98310],"59242457":[0,569415],"59251766":[0,835606,[["MZONE",1,136]]],"59255742":[0,8279],"59258334":[0,114693],"59277750":[0,32869],"59281822":[0,32957],"59281922":[0,16406],"59290628":[1,0],"59293853":[0,835838],"59297550":[0,557133,[["DECK",1,88]]],"5929801":[0,557295,[["MZONE",1,186]]],"59305593":[0,65548],"59312550":[0,524381,[["DECK",1,34]]],"59323650":[0,323767],"59332125":[0,557124],"59344077":[1,801],"59353647":[0,573782,[["GRAVE",1,4]]],"59364406":[1,82181],"59368956":[0,524428,[["DECK",1,171]]],"59369430":[0,180309],"59371387":[0,589828],"59374259":[2,840085],"59380081":[1,4],"59385322":[0,606597],"59388357":[0,49492],"59392529":[0,705621,[["GRAVE",1,8]]],"59400890":[0,157],"59419719":[0,823509],"5941982":[0,827415],"59432181":[0,16388],"59438930":[0,41255],"59463312":[0,311414],"59464593":[0,8487],"59479050":[0,573533,[["DECK",1,149],["GRAVE",1,72]]],"59481082":[0,559357,[["DECK",1,56],["GRAVE",1,56]]],"59482302":[0,16661],"59490397":[0,639239,[["MZONE",1,267]]],"59494222":[0,21],"59496924":[0,532575,[["DECK",1,210]]],"59504256":[0,559341],"59509952":[0,16573],"59514116":[0,100],"59531356":[0,311575],"59537380":[0,32836],"59546528":[0,639143,[["HAND",1,47],["MZONE",1,47]]],"59546797":[1,49255],"59560625":[1,16389],"595626":[0,57599],"59563768":[0,0],"59575539":[0,2],"59576447":[0,33541],"59577547":[0,581751,[["GRAVE",1,281]]],"59581480":[0,626733,[["DECK",1,472]]],"59593925":[0,639253],"59604521":[0,581751,[["GRAVE",1,251],["HAND",1,251]]],"596051":[1,16389],"59616123":[0,65540],"59627393":[0,532487],"59640711":[0,819318],"59642500":[0,557213,[["DECK",1,165]]],"59644128":[0,573701,[["MZONE",1,252]]],"59644958":[0,32774],"59650656":[0,938327,[["GRAVE",1,123]]],"59687381":[0,65540],"59695933":[0,16389],"59699355":[0,557057],"5969957":[0,188535],"59707204":[0,508117],"59708927":[0,32870],"59712426":[0,25023],"59718521":[0,8967],"5972394":[0,180301],"59724555":[0,950389],"5973663":[1,90455],"59741415":[0,968062],"59744639":[1,4],"5975022":[0,549199,[["DECK",1,4121]]],"59750328":[1,33830],"59755122":[0,98372],"59762399":[0,549191,[["MZONE",1,159]]],"59765225":[0,33677],"59771339":[0,549143,[["GRAVE",1,67]]],"59778096":[0,567454,[["GRAVE",7,254]]],"59784896":[1,32773],"59785059":[0,573924,[["MZONE",1,200]]],"59789370":[0,313471],"59793705":[0,0],"59797187":[0,5],"59805313":[0,596028,[["DECK",1,50]]],"59808784":[0,45159],"59811955":[0,540820,[["GRAVE",1,7]]],"59820352":[1,0],"59822133":[1,33367],"59829423":[0,45109],"59834564":[2,16677],"59839761":[0,590085,[["MZONE",1,51]]],"59843383":[0,655636,[["GRAVE",1,217]]],"59851535":[0,909567,[["DECK",1,296],["GRAVE",1,296]]],"59859086":[0,49236],"59893882":[0,557213],"598988":[0,524349],"5990062":[1,8226],"59900655":[0,115045],"59901153":[0,41103],"59905358":[0,773],"59907935":[1,34085],"59911557":[0,526349],"59913418":[0,33063],"59919307":[0,16468],"59921227":[0,893119],"5993144":[0,41102],"59934749":[0,41199],"59951714":[0,262231],"59957503":[0,517],"59965151":[0,16389],"59969392":[0,4],"5997110":[0,581871,[["HAND",1,175]]],"59975920":[0,573685,[["GRAVE",1,220]]],"59983249":[0,602423,[["GRAVE",1,190]]],"5998840":[0,524388,[["HAND",1,4109]]],"60004971":[0,638988,[["DECK",1,41]]],"60018643":[0,639117],"60023855":[0,319574],"60025883":[0,565319],"60033398":[0,573797],"60037599":[0,557136],"6004133":[0,524429,[["DECK",1,4332],["DECK",1,8428]]],"60071928":[0,32892],"6007213":[0,114997],"60080151":[0,168005],"60082869":[1,16676],"60095092":[0,901151,[["DECK",1,381]]],"60102563":[1,5],"60110982":[0,168005],"601193":[0,582711,[["HAND",1,177]]],"60145298":[0,567407],"60158866":[0,639060],"60161788":[0,1045],"60162470":[0,82181],"60168186":[0,627733],"60176682":[0,967071,[["MZONE",1,4178]]],"60181553":[0,4],"60187739":[0,24871],"60195675":[0,434263],"60202749":[0,622669,[["DECK",1,116]]],"60203670":[0,565367],"6021033":[0,16468],"60222213":[0,32781],"60222582":[0,557133],"6022371":[0,532590],"60226558":[0,639044],"60228941":[0,540925],"60229110":[1,16645],"60234913":[0,278550],"60237530":[0,573701,[["MZONE",1,335]]],"60238002":[0,249861],"60242223":[0,579709],"60258960":[1,8454],"60268386":[0,565358,[["DECK",1,118]]],"60279710":[0,49789],"60283232":[0,311350],"60292055":[0,49237],"60303245":[0,319575],"60303688":[0,557293,[["DECK",1,325]]],"60306104":[0,4],"60306277":[0,122967],"60312997":[0,16405],"60316373":[0,843926,[["GRAVE",1,118]]],"60329973":[0,149588],"60349525":[0,5],"60362066":[0,575677,[["GRAVE",1,385]]],"60365591":[1,0],"60369732":[1,0],"60375194":[0,557317,[["MZONE",1,262]]],"60391791":[1,98315],"60394026":[0,704604,[["DECK",1,446]]],"60398723":[0,16516],"6039967":[0,32887],"60399954":[1,49157],"60406591":[0,69],"60410769":[0,49156],"60411677":[0,57791],"60417395":[0,41191],"60431417":[0,544925],"6043161":[0,573735],"60433216":[0,524357],"60434101":[0,24870],"60434189":[0,16385],"60439482":[0,312151],"60442460":[0,643605],"60448701":[0,51221],"60461077":[0,557197,[["DECK",1,252]]],"60461804":[0,557397,[["GRAVE",1,49160]]],"60465049":[0,53255],"60470713":[0,622685,[["MZONE",1,113]]],"60473572":[0,573708,[["DECK",1,225]]],"60482781":[1,269],"60493189":[0,24870],"60508057":[0,557149,[["DECK",1,186]]],"60514625":[0,33093],"60516416":[0,57367],"60517697":[0,565503],"60519422":[1,65540],"60530944":[0,2049],"60534585":[0,101],"60549248":[0,557453,[["DECK",1,40]]],"60551528":[0,585783],"60577362":[1,16389],"60600126":[2,827583],"60600821":[0,98317],"6061630":[0,41076],"60619435":[0,114805],"60621361":[0,82005],"60623203":[0,49156],"60627999":[0,98309],"60634565":[0,1285],"60643553":[0,40995],"60645181":[0,40962],"60666820":[0,311669],"60668166":[0,77],"60675348":[0,647310],"60681103":[0,20565],"60681372":[0,442455],"60682203":[1,5],"60694662":[1,1028],"60700283":[0,573580],"60709218":[0,32893],"6071005":[0,958719,[["DECK",1,296]]],"60718396":[0,8983],"60728397":[0,540701],"60741115":[0,262163],"60743819":[0,16412],"6075533":[0,840247],"6075801":[0,90239],"60759087":[0,638981],"60764581":[1,70],"60764609":[0,911614,[["DECK",1,432],["SZONE",1,432]]],"6077601":[2,36880],"60800381":[0,1],"60806437":[1,93],"60811211":[0,184709],"60822251":[0,294999],"60823690":[0,172271],"60830240":[0,969783],"60832978":[0,311318],"6083904":[0,57975],"60866277":[1,260],"60876124":[0,590869,[["SZONE",2,4148]]],"60879050":[0,90134],"60880471":[0,975479,[["MZONE",1,321]]],"60883493":[0,565606],"60884672":[0,581735,[["HAND",1,341],["MZONE",1,341]]],"6089145":[0,98445],"60912752":[1,65553],"60921537":[0,557104],"60930169":[0,77],"60942444":[0,50039],"60944809":[0,836727,[["GRAVE",1,72],["MZONE",1,72]]],"60946049":[0,573805,[["DECK",1,461]]],"60946968":[0,524293],"60948488":[0,49253],"60950180":[0,573525,[["GRAVE",1,186]]],"60953118":[0,8227],"60953949":[0,32925],"60954556":[0,573557,[["GRAVE",1,247]]],"60967717":[0,622668],"60990740":[0,360479],"60992105":[0,32797],"60992364":[0,647311,[["DECK",1,4222],["MZONE",1,4223]]],"60999392":[0,524389,[["HAND",1,54]]],"61011311":[0,540756,[["GRAVE",1,88]]],"61011438":[0,565350],"61019812":[0,5],"61027400":[0,33005],"61032879":[0,65541],"6103294":[1,5],"61033809":[0,692911,[["REMOVED",1,493]]],"61044390":[1,131333],"61049315":[0,1],"6104968":[1,76],"61052897":[0,557157,[["MZONE",1,2]]],"61068510":[0,82181],"61070601":[0,32852],"61082944":[0,303223],"61089209":[0,713895,[["REMOVED",1,343]]],"61103515":[0,166029],"61116514":[0,559165],"6112401":[0,607239],"61127349":[1,0],"61132951":[0,260],"61151074":[0,909367,[["MZONE",1,277]]],"61156777":[0,8271],"61159609":[0,630886,[["HAND",1,336]]],"61160289":[0,305279],"61166988":[1,49156],"6116731":[0,49156],"61168637":[0,581943],"61173621":[0,557229,[["DECK",1,173]]],"61175706":[0,524293],"61181383":[1,540758],"61190918":[0,17],"61204971":[1,57638],"612115":[0,553055,[["DECK",1,4121]]],"61231400":[0,32773],"61245403":[0,49309],"61245672":[0,164934],"61248471":[0,125],"61254509":[0,16405],"61257789":[0,320343],"61258740":[0,98309],"61264008":[0,53268],"61269611":[0,581750,[["GRAVE",1,282]]],"61272280":[0,98565],"61283655":[0,524429,[["DECK",1,251]]],"6128460":[0,32956],"61292243":[0,835678,[["DECK",1,395],["GRAVE",1,395]]],"613013":[0,566095,[["DECK",1,440]]],"61307542":[0,123271],"61314842":[0,540756],"61318483":[0,524389],"61320914":[0,893271],"61322713":[0,319614],"6133894":[1,8229],"61344030":[0,58887],"61345801":[0,819390,[["HAND",1,157]]],"613496":[0,32893],"61370518":[1,57345],"6137095":[0,647],"61374414":[0,565319],"61380658":[0,524292],"61391302":[0,33141],"61397885":[0,868919],"61398234":[0,172613],"61399402":[0,565591,[["MZONE",1,309]]],"61405855":[1,65797],"61411502":[1,8454],"61420130":[0,442453],"6142213":[0,5],"6142488":[0,557134],"61434639":[0,713238],"61441708":[1,328021],"61459246":[0,33541],"61465001":[0,123191],"61466310":[0,98445],"61468779":[0,49269],"61470213":[0,581647,[["DECK",1,259]]],"61472381":[0,565823],"6148016":[0,557132,[["DECK",2,4210]]],"61480937":[0,312574],"61488417":[0,950365,[["DECK",1,158]]],"61496006":[0,557293],"6150044":[1,57895],"61505339":[1,313460],"61525276":[0,49804],"61528025":[1,131076],"61529473":[0,639271,[["HAND",1,249]]],"6153210":[0,557260,[["DECK",1,457]]],"61538782":[0,21],"61557074":[0,557213,[["DECK",1,16397]]],"61583217":[0,51221],"61587183":[1,16525],"61592395":[0,704644,[["REMOVED",1,4206]]],"61606250":[0,573662,[["MZONE",1,273]]],"61613388":[0,557133,[["DECK",1,178]]],"61622107":[1,2085],"61623148":[0,81989],"61632317":[0,16661],"61639289":[0,413],"61641818":[0,41479],"61650133":[0,110629],"61654098":[0,573525,[["GRAVE",1,253]]],"6165656":[0,581638],"61656650":[0,16645],"61665245":[0,32877],"61668670":[0,49237],"61677004":[0,557197,[["DECK",1,70]]],"61679541":[0,260],"61681816":[0,32773],"61692648":[0,0],"61705417":[1,49301],"6172122":[0,32846],"61728808":[0,639301,[["MZONE",1,225]]],"61737116":[0,33],"61740673":[1,106501],"61757117":[0,16389],"61764082":[0,557157],"61773610":[0,122991],"61775475":[0,779031],"61777313":[0,565262,[["DECK",1,66]]],"6178850":[0,16388],"61791132":[0,8294],"61802346":[0,49156],"61807040":[0,32802],"6180710":[0,426101],"61818176":[0,835838,[["MZONE",1,141]]],"6182103":[0,701111,[["REMOVED",1,343]]],"61822419":[0,787519,[["HAND",1,443]]],"61831093":[1,82180],"61840587":[0,606293,[["GRAVE",2,40]]],"61844784":[1,81924],"61845881":[0,57959],"61850482":[0,541780,[["GRAVE",1,65]]],"61854111":[1,0],"6186304":[0,65693],"61864793":[0,16389],"61884774":[0,557197,[["DECK",1,179]]],"61888819":[0,557133,[["DECK",1,10]]],"61901281":[0,32957],"61912252":[0,843894,[["GRAVE",1,295]]],"61936647":[0,1032791,[["GRAVE",1,4315]]],"61944066":[0,639117],"61948106":[0,573527,[["GRAVE",2,4109],["MZONE",1,4109]]],"61950680":[0,782399,[["SZONE",1,418]]],"6195332":[0,712725],"61962135":[0,639061,[["GRAVE",1,56]]],"61965407":[0,772245,[["GRAVE",1,187],["REMOVED",1,187]]],"61968753":[1,540772],"61976639":[0,557196,[["DECK",1,8529]]],"61980241":[0,827647,[["DECK",1,433]]],"62000467":[0,565327],"62002838":[0,57702],"62006866":[0,565645,[["DECK",1,143],["DECK",1,84]]],"62007535":[0,49415],"62015408":[0,45095],"62017867":[0,786591],"62022479":[0,434293],"62023839":[0,303223],"6203182":[0,49237],"62034800":[0,49252],"62038047":[0,557213,[["DECK",1,217]]],"62054060":[0,1],"6205579":[0,117],"62070231":[0,24583],"62076252":[0,565359,[["DECK",1,4121]]],"62089826":[0,100733],"62091148":[0,311415],"62098216":[0,559157],"62104532":[0,704596],"62107612":[0,40999],"62107981":[0,524289],"62111090":[0,49237],"62121":[1,32773],"62125438":[0,557173],"62133026":[0,565494],"6214163":[0,122999],"6214884":[0,37],"62154416":[0,24582],"62156277":[0,57511],"62161698":[0,524365],"62171834":[0,622729],"62173132":[0,188661],"62180201":[1,4],"6218704":[0,32845],"62188962":[0,575789],"62200831":[0,557165],"62201847":[0,565486,[["DECK",1,343]]],"62219643":[0,976958],"62242678":[0,16469],"62256492":[0,623621],"62265044":[0,567470,[["DECK",1,41]]],"62271284":[0,261],"62279055":[1,16389],"62279666":[0,622701],"62306203":[0,57463],"62312469":[0,12],"62314831":[0,165077],"62315111":[0,1],"62318994":[0,827615,[["DECK",1,421],["MZONE",1,421]]],"62320425":[0,32893],"62325062":[1,4],"62337487":[1,0],"62340868":[1,32773],"62368221":[0,717039,[["DECK",1,486],["MZONE",1,462]]],"62370023":[0,49157],"62376646":[0,573524],"62379337":[0,157],"62383431":[0,974934,[["GRAVE",1,353]]],"62393472":[0,581727,[["GRAVE",1,305]]],"62405028":[0,567470,[["DECK",1,353]]],"62411042":[0,4],"62411811":[0,827839,[["DECK",1,403]]],"62420419":[1,57382],"62434031":[0,13],"62437430":[0,135285],"62437709":[0,541717],"62472614":[0,114693],"62473983":[1,540757],"6247535":[0,581719],"62476197":[0,101],"62476815":[0,32768],"62480168":[0,622733],"62481203":[0,819286],"62487836":[0,217109],"62499965":[0,16533],"62503746":[0,311671],"62517849":[0,565454],"62528292":[0,624901],"62530723":[0,606213,[["MZONE",1,268]]],"62541668":[0,176134],"62542673":[0,585887,[["DECK",1,49160]]],"62543393":[1,8278],"62560742":[0,575572,[["MZONE",1,39]]],"6256844":[0,524428,[["DECK",1,2]]],"62587693":[0,50063],"62592805":[0,581807,[["DECK",1,396]]],"6260554":[0,8967],"6260560":[0,122967],"62606805":[0,557279],"62623659":[0,557228],"62624486":[0,524381,[["DECK",1,8]]],"62632427":[0,32940],"62633180":[1,16644],"62645025":[0,533575],"62681049":[0,589837,[["MZONE",1,179]]],"62694833":[0,581695,[["DECK",1,124]]],"62701967":[0,8211],"62706865":[0,108],"62709239":[0,581975,[["GRAVE",1,4315]]],"62714453":[0,532567],"62729173":[0,524288],"62742651":[0,85],"62753201":[0,647174,[["MZONE",1,271]]],"6276588":[0,540757],"62767644":[0,116828],"62777823":[0,541189,[["MZONE",1,395]]],"6278008":[0,49236],"62782218":[0,41318],"62784717":[1,98309],"62803464":[0,41199],"62829077":[0,540758],"62834295":[0,628781],"6283472":[0,565253],"62835876":[0,827583,[["DECK",1,177],["HAND",1,177]]],"6284176":[0,122967],"62849088":[0,34157],"62850093":[0,34917],"6285791":[1,32901],"62867251":[1,65536],"62868900":[0,606215],"62873545":[1,0],"62878208":[0,81925],"62880279":[0,565487,[["DECK",1,130],["DECK",1,143]]],"62886670":[0,581670,[["MZONE",1,299]]],"62892347":[0,16389],"62893810":[0,32804],"62895219":[0,573652,[["GRAVE",1,155]]],"62896588":[0,16388],"62899696":[0,49221],"62941499":[0,102661],"62950604":[0,20565],"62953041":[0,262261],"62957424":[0,557157],"62962630":[0,836317,[["DECK",1,349]]],"62966332":[1,65536],"62967433":[0,58487],"62968263":[0,565357,[["MZONE",1,4219]]],"62980542":[0,20],"62991792":[0,295068],"62991886":[0,16389],"62995268":[0,565357],"63009228":[0,303223],"63012333":[1,5],"63013339":[0,575581,[["DECK",1,277]]],"63014935":[0,40999],"63017368":[0,622637,[["DECK",1,430]]],"63018036":[0,2060],"63018132":[1,16388],"63031396":[0,567470,[["DECK",1,147]]],"63035430":[1,524293],"63049052":[0,639015,[["HAND",1,136]]],"63053267":[0,893119,[["HAND",1,267]]],"63056220":[0,557293,[["DECK",1,312]]],"63060238":[1,559260],"63086455":[0,51284],"63092423":[0,32869],"6309986":[0,41086],"63101468":[0,585791],"63101919":[0,40999],"63102017":[1,16388],"63111591":[0,67676],"6311717":[0,51327],"63120904":[1,24836],"63136489":[0,299229],"63142001":[1,1],"63144961":[0,114693],"63162310":[1,0],"63166095":[0,525469,[["DECK",1,277]]],"63175639":[0,567391,[["DECK",1,4206]]],"63176202":[0,524325,[["MZONE",1,4157],["MZONE",2,4157]]],"63180841":[0,320343],"63181559":[0,839766,[["MZONE",1,251]]],"63184227":[0,688245],"63193536":[0,4101],"63193879":[0,49158],"63198739":[0,829599,[["DECK",1,441]]],"6320631":[0,524445],"63211608":[0,101],"63223260":[0,573444,[["MZONE",1,85]]],"63223467":[0,157],"63224564":[1,0],"63227401":[0,279063],"63233638":[0,565298],"63251695":[0,549423],"63253763":[0,565285],"6325660":[0,53365],"63257623":[0,49245],"63259351":[0,8270],"63261835":[0,573589],"63265554":[0,123423],"63274863":[0,574492,[["GRAVE",5,156]]],"6327734":[0,557197,[["DECK",1,397]]],"63288573":[0,540820,[["GRAVE",1,277]]],"63295720":[0,49837],"63300440":[0,16388],"6330307":[0,606245],"63323539":[0,16644],"63356631":[1,16390],"63362460":[0,845111,[["GRAVE",1,49160]]],"63364266":[0,69],"6337436":[0,0],"63378869":[0,33029],"63391643":[1,16645],"63394872":[0,114692],"63410069":[0,32869],"63413494":[0,49268],"63422098":[0,0],"6343408":[1,149509],"63436931":[0,49356],"63442604":[1,49221],"63465535":[0,114693],"63468625":[0,647207],"63477921":[0,65541],"63481713":[0,34924],"63485233":[0,16388],"63487632":[0,82037],"63492244":[0,639061],"63503850":[0,57638],"63504681":[0,33029],"63509474":[0,114909],"6351147":[0,319510],"6351548":[0,51229],"63516460":[0,16645],"63519819":[1,114693],"63526052":[0,573564],"63528891":[0,32801],"63533837":[0,32901],"6353603":[0,581901,[["DECK",1,124]]],"63542003":[0,57598],"63545861":[0,524292],"6355563":[0,65588],"63571750":[1,16540],"6357341":[0,524293],"63583431":[0,622597],"63595262":[0,151652],"63612442":[0,8455],"6361316":[0,49326],"63626024":[0,647254],"63630268":[0,16388],"63633694":[0,114789],"63644830":[0,115740],"63665606":[0,75815],"63665875":[1,141],"63676256":[0,82245],"63679166":[0,950517],"63689843":[1,20],"63695531":[1,0],"63703130":[0,540756,[["GRAVE",1,12296]]],"63708033":[0,49332],"63717421":[0,647406,[["SZONE",1,81]]],"637216":[0,51220],"63730624":[0,606469],"63731062":[0,57431],"63737050":[0,2053],"63741331":[0,548870],"6374519":[0,540901],"63746411":[0,25095],"63748694":[0,557182],"63749102":[1,32769],"63767246":[0,123399],"63789924":[1,53],"63804637":[0,540676,[["MZONE",1,155]]],"63804806":[0,49269],"63806265":[0,524381],"63813056":[0,524308],"63821877":[0,821279],"63825486":[0,557295,[["DECK",1,4227]]],"63845230":[0,167973],"63851864":[0,115733],"63854005":[0,32839],"6387204":[0,647175],"63875853":[0,4],"63881033":[0,98461],"63883999":[0,577660,[["MZONE",1,69]]],"63899196":[0,575676,[["DECK",1,190]]],"63899465":[0,705597],"6390406":[1,156],"63926180":[0,563292],"63941169":[0,951447],"63941210":[0,549671],"63942761":[0,524292],"63945693":[0,524428,[["DECK",1,52]]],"63947968":[0,98405],"63948258":[0,0],"63956833":[0,573534,[["DECK",1,123],["GRAVE",1,85]]],"63972571":[0,582006],"63977008":[0,16468],"63992027":[0,540741],"63995093":[1,16460],"64002884":[0,368822],"64014615":[0,181260],"64018647":[0,229493],"64025981":[0,57367],"64034255":[0,139366],"64038662":[0,639044,[["MZONE",2,86],["SZONE",1,86]]],"64043465":[0,641213],"64047146":[1,5],"64049553":[0,771228,[["DECK",1,186]]],"64049762":[0,909727,[["DECK",1,479]]],"64061284":[0,524364],"64063868":[0,533407,[["DECK",1,210],["GRAVE",1,210]]],"64104037":[0,33],"64107820":[0,73750],"64116319":[0,32869],"64145892":[0,0],"64160836":[0,524293],"64161630":[0,565318],"64163367":[0,65537],"6417578":[0,557124],"64178424":[0,647286,[["MZONE",1,281]]],"64178868":[0,32917],"64182380":[0,581975,[["GRAVE",1,129]]],"64184058":[0,819349,[["GRAVE",1,8]]],"64187086":[0,549046,[["GRAVE",1,4129]]],"64193046":[0,558117],"64202399":[0,295071],"64203620":[0,557093],"64207696":[0,557061],"64211118":[0,34845],"64213017":[0,573525,[["GRAVE",1,368]]],"64230128":[0,32925],"64233143":[0,322327],"64238008":[0,8198],"64245689":[0,59486],"64257161":[0,950388,[["HAND",1,172]]],"64262809":[0,8311],"64268668":[0,24615],"64274292":[1,1],"64276752":[0,40967],"64280356":[0,565486,[["HAND",1,210]]],"64283880":[0,540772],"64306248":[1,4],"6430659":[0,114693],"64319467":[0,16470],"64325438":[0,630819],"64327901":[0,639012,[["MZONE",2,172]]],"64332231":[0,41222],"64335804":[1,8205],"64342551":[1,1],"64373401":[0,524405],"64379261":[0,101],"64379430":[0,133125],"6438003":[0,575637,[["GRAVE",1,311]]],"64382839":[0,262261],"64389297":[1,73807],"64398890":[0,639239,[["MZONE",1,4157]]],"64400161":[0,532879,[["DECK",1,276]]],"64414267":[0,565367],"6442944":[0,32885],"64437633":[0,557156,[["HAND",1,58]]],"64442155":[0,566310],"64450427":[0,32837],"64454614":[0,58111],"64455720":[0,573524,[["GRAVE",1,484]]],"64463828":[0,4],"64475743":[0,51357],"64487132":[0,565486,[["HAND",1,38]]],"64491754":[0,630894,[["DECK",1,472]]],"64496451":[0,557133,[["DECK",2,170]]],"64500000":[1,1],"645087":[0,49237],"64514622":[0,532551],"64514892":[0,180629],"64538655":[1,261],"64538914":[0,303358],"64550682":[0,541109,[["GRAVE",1,36]]],"64554883":[0,57862],"64576557":[0,622797,[["DECK",1,226]]],"645794":[0,622604,[["DECK",1,208]]],"64583600":[0,41030],"64591429":[0,557159],"6459419":[0,524628,[["MZONE",1,4]]],"64599569":[0,1],"64603182":[0,557245],"64603351":[0,43247],"64605089":[0,33125],"64612053":[0,558181],"64626565":[0,32773],"64627453":[0,524445,[["DECK",2,15]]],"64631466":[1,114693],"64635042":[0,125],"64655485":[0,524445],"64659851":[0,98412],"64662453":[0,49237],"64664373":[0,53868],"64681263":[0,52],"64681432":[1,166151],"64689404":[0,41223],"64697231":[1,37],"64697431":[0,132],"6471156":[0,778327,[["GRAVE",1,4227],["REMOVED",1,4227]]],"64726269":[0,557173,[["HAND",1,134]]],"64730881":[0,559213,[["DECK",1,294]]],"64734090":[0,140],"64734921":[1,110],"64749612":[0,557156,[["HAND",1,43]]],"64751286":[1,1],"64752646":[1,1],"64753157":[0,262367],"64753988":[0,622780],"64756282":[0,893055,[["DECK",1,296]]],"64765016":[0,428125],"64767757":[0,623269,[["MZONE",1,352]]],"64788463":[1,77],"64797746":[0,647767,[["GRAVE",1,75],["MZONE",1,75]]],"64801562":[1,81921],"6480253":[1,540821],"64804137":[0,573597,[["DECK",1,251]]],"64804316":[0,524445,[["DECK",1,141]]],"64806765":[0,49429],"64815084":[0,541004,[["DECK",1,12366]]],"6483224":[0,33],"64865":[0,34941],"64867422":[0,114965],"64880894":[0,33797],"64881644":[0,583837,[["DECK",1,155],["MZONE",1,155]]],"64892035":[0,0],"64898834":[0,557156,[["HAND",1,39]]],"64910482":[0,819388,[["DECK",1,39]]],"64911387":[0,557309,[["DECK",1,352]]],"64926005":[0,1285],"64927055":[0,180406],"6494106":[0,639109,[["MZONE",1,297]]],"64952266":[0,540820,[["GRAVE",1,51]]],"64961254":[0,622796],"64964750":[0,32772],"64966519":[0,33029],"64973287":[0,524429,[["DECK",1,216]]],"64973456":[0,49237],"64977888":[0,101],"6498706":[0,32878],"64990807":[0,541030,[["HAND",1,47]]],"64998567":[0,565679,[["DECK",1,411]]],"6500778":[0,229519],"65017789":[0,761933,[["DECK",1,265]]],"65025250":[0,524292],"65026212":[0,581925],"65029288":[0,1],"65033975":[0,573685,[["GRAVE",1,414]]],"65037172":[0,53461],"65046521":[0,901494,[["GRAVE",1,192]]],"65056481":[0,32772],"65064143":[1,8198],"65079854":[0,81925],"65100616":[0,32801],"65107325":[0,65669],"6511113":[0,565263],"65114115":[0,377021],"65118318":[0,362590],"65124425":[0,559132,[["DECK",1,300]]],"65149697":[0,524428,[["DECK",1,4098]]],"65150219":[0,589825,[["MZONE",1,43]]],"65155517":[0,569471,[["DECK",1,8214],["GRAVE",1,8214]]],"65156847":[0,577557,[["MZONE",1,44]]],"65169794":[1,5],"65170459":[0,49301],"65172015":[0,156519],"65187687":[0,53781],"65192027":[0,24887],"65193366":[0,524365],"65195679":[0,770253],"65195959":[0,49156],"65196094":[0,24662],"652362":[0,573525,[["GRAVE",1,12]]],"65236257":[0,524548],"65240384":[1,16901],"65247798":[0,573605,[["HAND",1,179],["MZONE",1,179]]],"65260293":[1,1],"65261141":[0,623021],"65268179":[0,557309],"65277087":[0,524365,[["DECK",1,16]]],"65282484":[0,24935],"65285459":[0,557125],"65287621":[1,0],"65289956":[0,893047],"65301952":[0,106559],"65302903":[0,622783,[["DECK",1,12742]]],"65303664":[0,8311],"65305468":[0,524293],"65305978":[0,622701],"65314286":[0,32781],"65325949":[0,573749,[["GRAVE",1,484]]],"65326118":[0,49237],"65330383":[0,123959],"65331686":[0,557295],"65338781":[0,811134],"65342096":[0,106607],"65351555":[0,753781,[["MZONE",1,297]]],"65357623":[0,442389],"65367484":[0,33],"653675":[0,311383],"65384019":[0,1029],"65384188":[0,16389],"65393205":[1,0],"65396880":[1,2341],"65398390":[0,377173],"65400671":[0,32839],"65403020":[1,16401],"6540606":[1,10278],"65422840":[0,189462],"65424481":[0,569527],"65430555":[0,573693,[["DECK",1,368]]],"65430834":[0,261],"65433790":[0,114797],"6544078":[0,37],"65446452":[0,82005],"65450690":[0,32871],"65458948":[1,35],"65471349":[0,33165],"6547248":[0,771357],"65472618":[0,41003],"65475294":[1,40961],"65477143":[0,565375,[["GRAVE",1,8428]]],"65479980":[0,557157,[["MZONE",1,342]]],"65496056":[0,26630],"65496951":[0,688276],"65500515":[0,32837],"65503206":[0,573845,[["GRAVE",1,36]]],"65504487":[0,98509],"65514302":[0,655613,[["DECK",1,233]]],"65515667":[0,49510],"65518099":[0,557198,[["DECK",1,170]]],"6552938":[0,524389,[["HAND",1,186]]],"6552971":[0,557229,[["DECK",1,309]]],"65536818":[0,565455,[["DECK",1,158]]],"65541655":[0,32951],"65549080":[0,524325,[["MZONE",1,55]]],"6556178":[0,574549,[["GRAVE",1,258]]],"65563871":[0,540933],"6556909":[0,581759],"65569724":[0,303358],"65589010":[0,559365],"65591858":[0,540758,[["GRAVE",1,112]]],"6560411":[0,303191],"65612386":[0,8351],"65612454":[0,90134],"65622692":[1,1],"65626958":[0,573684,[["GRAVE",1,66],["HAND",1,66]]],"65646587":[0,32836],"65659181":[0,737348,[["SZONE",1,48]]],"65664792":[2,557309],"65676461":[0,41047],"65681983":[0,167949],"65685470":[0,607301,[["MZONE",1,4157]]],"6568731":[0,33541],"65687442":[0,819454,[["HAND",1,290]]],"65703851":[0,4661],"65711558":[0,581807,[["DECK",1,311]]],"65726770":[0,33285],"65734501":[0,565487,[["DECK",1,395],["HAND",1,395]]],"65737274":[0,57430],"65741786":[0,32837],"65743242":[1,5],"65749035":[0,581942],"65758454":[0,116],"65785782":[0,295615],"6579928":[0,786588,[["DECK",1,4157]]],"65801012":[0,4180],"65810489":[1,69],"65815684":[0,24852],"65824822":[0,35],"65830223":[1,65541],"65844845":[0,909334,[["MZONE",1,86]]],"65848113":[0,565759,[["DECK",1,466]]],"65848811":[0,524461,[["DECK",1,111]]],"65853758":[0,902199,[["MZONE",1,458]]],"65861210":[0,691325,[["MZONE",1,4420]]],"65872270":[0,622981],"65877963":[0,581999,[["DECK",1,279]]],"65878864":[1,16644],"65884091":[0,40962],"6588580":[0,21],"65889305":[0,631023,[["DECK",1,449]]],"65892310":[0,57527],"65892585":[0,565471,[["DECK",1,402]]],"6589707":[0,82005],"65898344":[0,512023],"65899613":[0,32869],"65910922":[0,184477],"65914127":[0,385054],"65938950":[0,35847],"65952776":[0,114692],"65953423":[0,34957],"6595475":[0,565422],"65956182":[0,823541,[["HAND",1,6]]],"65959844":[0,184613],"65961085":[0,704517,[["REMOVED",1,4206]]],"65961304":[0,180469],"65961683":[0,261],"65976795":[0,573797],"65984457":[0,9223],"65993085":[0,57462],"66002986":[0,446743],"66011101":[0,44119],"66015185":[0,16471],"66022706":[0,573621,[["GRAVE",1,268]]],"6602300":[0,32774],"66023650":[0,558157,[["DECK",1,276]]],"66059345":[0,557135,[["MZONE",1,352]]],"66066482":[0,622645],"66069967":[0,557261,[["DECK",1,204]]],"66078354":[0,32877],"66084673":[0,532515,[["HAND",1,121]]],"66092596":[0,639133],"66094973":[0,114789],"6609736":[0,575607,[["GRAVE",1,369]]],"66100045":[0,196624],"66100116":[0,41071],"66102515":[0,713335],"66104644":[0,41039],"66122213":[0,49493],"66127916":[0,156],"66141736":[0,802903,[["GRAVE",1,87],["GRAVE",2,87]]],"6614221":[0,1],"66149377":[0,577557,[["MZONE",1,264]]],"66150724":[0,557477],"66156348":[0,442455],"66165755":[0,57463],"6616912":[0,33805],"66171432":[0,958590,[["HAND",1,230]]],"66192538":[0,574071],"66194206":[0,524429],"66200210":[0,581719,[["GRAVE",1,4123]]],"66206748":[0,565375,[["HAND",1,8]]],"66214679":[0,49237],"66226132":[0,50181],"6622715":[0,32769],"66235877":[1,16388],"66236707":[0,20645],"66247039":[0,805],"6625096":[0,41038],"66262416":[0,950357],"6628343":[0,53405],"66288028":[0,32768],"66290900":[0,557175],"66309175":[0,573661,[["DECK",1,4339]]],"66322203":[0,835607,[["MZONE",1,263]]],"66328392":[0,893087,[["DECK",1,444]]],"66331855":[0,40967],"66337215":[0,57526],"66362965":[1,33],"6636319":[0,566287],"66367984":[0,959351,[["MZONE",1,12296]]],"6637331":[0,55413],"66378485":[0,524337],"66380357":[0,573525,[["GRAVE",1,331],["MZONE",1,331]]],"66384688":[0,557197],"66386380":[0,557301,[["MZONE",1,100]]],"66393507":[0,540757,[["GRAVE",1,260]]],"66395299":[0,65541],"66399653":[0,114828],"66399675":[0,136],"66401502":[0,565607],"66403530":[0,135237],"66407907":[0,843863,[["MZONE",1,8536]]],"66413481":[0,557413],"66425726":[0,557821],"66431519":[0,98685],"66436257":[0,266261],"66451379":[0,81925],"66452432":[0,574277,[["MZONE",1,258]]],"66457138":[0,0],"66457407":[0,49156],"66472129":[0,41078],"66499018":[0,393301],"66500065":[0,557133,[["DECK",1,158]]],"66506689":[0,57350],"66518509":[0,885215,[["DECK",1,417]]],"66518841":[0,3],"66523544":[0,41222],"66526672":[1,98308],"66532962":[0,114820],"66540884":[0,557197,[["DECK",1,69]]],"66547759":[0,58119],"66569334":[0,41038],"66570171":[0,32830],"66574418":[0,843998,[["DECK",1,59],["GRAVE",1,59]]],"6659193":[0,8199],"66594927":[0,835605],"66604523":[0,16388],"66607691":[0,8318],"66625883":[0,16389],"66646087":[0,565359,[["DECK",1,220],["MZONE",1,220]]],"66661678":[0,69],"66664203":[0,49765],"66668900":[0,557156,[["HAND",1,205]]],"66675911":[0,573447,[["MZONE",1,157]]],"66690411":[1,32],"66698383":[0,188855],"66699781":[0,184405],"66707058":[0,32769],"66712593":[1,1],"66712905":[0,563309],"66719324":[1,4],"66719533":[0,627749,[["HAND",1,261]]],"66722103":[0,41831],"66727115":[0,548950,[["GRAVE",1,136]]],"66729231":[0,558086],"66730191":[0,33004],"66733743":[0,819317],"66736715":[0,32807],"66736884":[2,954493],"66740005":[0,557157,[["HAND",1,276]]],"66742250":[1,4],"66749546":[0,639205],"66750703":[0,565455],"66752837":[0,33013],"66762372":[0,557149,[["DECK",1,121],["DECK",1,124]]],"66765023":[0,32769],"66768175":[0,573445],"66787942":[0,827479],"66788016":[1,260],"66789970":[0,57655],"66809920":[0,577717,[["MZONE",1,290]]],"66815913":[0,33797],"66816282":[0,41767],"66818682":[0,16469],"66835946":[0,98308],"66848311":[0,639124],"66853752":[0,426069],"66863374":[0,573645,[["DECK",1,4121],["MZONE",1,4121]]],"66865880":[1,65537],"66870733":[0,49157],"66889139":[1,0],"6691855":[0,81927],"66926224":[1,293],"66938505":[0,180301],"66947414":[0,622669,[["DECK",1,21]]],"66947913":[0,53333],"66957584":[0,649335,[["GRAVE",1,11],["HAND",1,11]]],"66961194":[0,581759,[["GRAVE",1,221],["MZONE",1,221]]],"6696168":[0,33028],"66970002":[0,57623],"66970385":[0,639061,[["GRAVE",1,4218],["GRAVE",1,8314]]],"66973070":[0,8194],"66975205":[0,966741,[["GRAVE",1,458]]],"66976526":[0,558157,[["DECK",1,17]]],"66984907":[0,641199,[["DECK",1,347]]],"66994718":[0,525061],"67007102":[0,819295,[["DECK",1,8514]]],"67021206":[0,557213],"67030233":[0,50005],"67037924":[0,311829],"67038874":[0,950613,[["MZONE",1,36]]],"67045174":[0,261],"67045745":[0,557057],"67048711":[1,66821],"67050396":[0,581734,[["HAND",1,210]]],"67073561":[0,53253],"67095270":[1,1],"67098114":[0,844759,[["GRAVE",1,41026]]],"67098897":[0,581719,[["GRAVE",1,458]]],"67100549":[0,434261],"67111213":[0,524428,[["DECK",1,58]]],"67113830":[0,21],"67115133":[0,524445,[["DECK",1,465]]],"67120578":[0,541781,[["GRAVE",1,84]]],"67127799":[0,41063],"6713443":[0,598110,[["GRAVE",1,121],["GRAVE",7,124]]],"67136033":[0,32773],"67159705":[0,114948],"67169062":[0,17436],"67171933":[0,966751,[["DECK",1,453],["REMOVED",1,453]]],"67173574":[0,57863],"67196946":[0,38],"67211766":[0,1],"67216732":[0,565502,[["DECK",1,342]]],"67218327":[0,49398],"67223587":[0,524397],"67225377":[0,565351,[["HAND",1,281]]],"67227834":[1,5],"67231737":[0,32775],"67232306":[0,4],"67234805":[0,65541],"67237709":[0,705709,[["DECK",1,210],["HAND",1,210],["REMOVED",1,210]]],"67248304":[0,98468],"67249508":[0,557057],"67267333":[0,979063,[["HAND",1,262]]],"67270095":[0,16485],"67273917":[0,413],"67282505":[0,574053],"67284107":[0,68],"6728559":[0,33077],"67287533":[1,2],"67288539":[0,823639],"67300516":[1,802903],"67310848":[0,32909],"67314110":[0,638988,[["DECK",1,348],["SZONE",1,348]]],"67316075":[0,0],"67322708":[0,966996,[["MZONE",1,175]]],"67328336":[0,524429,[["DECK",1,12307]]],"6733059":[1,106772],"67331360":[0,49245],"67359907":[0,708629],"67378104":[0,42022],"67378935":[0,114934],"67381587":[0,802839],"67385964":[0,534639,[["DECK",1,4121]]],"67436768":[0,573565,[["GRAVE",1,341],["MZONE",1,341]]],"67441435":[0,294996],"67441879":[0,639116,[["DECK",1,303]]],"67443336":[0,33829],"67445676":[0,69],"674561":[0,16532],"67457739":[0,704789],"67464807":[1,49157],"67466547":[0,566391,[["HAND",1,276]]],"67468948":[0,131072],"67483216":[0,524381,[["DECK",1,2]]],"67489919":[0,786551],"67503139":[0,156],"67508932":[0,168005],"67511500":[0,36],"67515699":[0,581943],"67517351":[0,835669,[["MZONE",1,4223]]],"67523044":[0,295422],"67526112":[0,33092],"675319":[0,557092],"67547370":[0,49191],"67556500":[0,5],"67557908":[0,33109],"67559101":[0,524292],"67584223":[0,557166,[["HAND",1,190]]],"67586735":[0,802839,[["GRAVE",1,252]]],"67598234":[0,0],"67616300":[0,34055],"67629977":[1,4],"67630339":[0,1],"67630394":[0,573589,[["GRAVE",1,115]]],"6763530":[0,573524],"67646312":[0,4],"6764709":[0,573733],"67647362":[0,640084],"67660909":[0,557229,[["DECK",1,429]]],"6766208":[0,573525,[["GRAVE",1,175]]],"67675300":[0,8229],"67676619":[0,426133],"6767771":[0,622733,[["DECK",1,385]]],"67680512":[0,49365],"67688478":[1,1831],"67692580":[0,32801],"67694706":[0,163957],"67696066":[0,573524,[["GRAVE",1,198]]],"67712104":[0,532519,[["HAND",1,299]]],"6772168":[0,442399],"67723438":[0,32877],"67724434":[0,49388],"67725394":[0,33061],"67744384":[0,557196],"67745632":[0,49660],"67748760":[0,557229,[["DECK",1,258],["MZONE",1,258]]],"67750322":[0,8759],"67752972":[0,557149],"67754901":[0,573701,[["MZONE",1,153]]],"67757079":[0,8310],"67768675":[0,819455,[["DECK",1,221]]],"67775894":[0,91142],"67779172":[0,550950,[["HAND",1,51]]],"67797569":[0,568375,[["MZONE",1,57]]],"67803035":[0,639388,[["GRAVE",1,304]]],"67808837":[0,557495],"67809530":[0,41167],"67820935":[0,16389],"67829249":[0,532527,[["MZONE",1,7]]],"67831115":[0,34917],"67835547":[0,578125],"6783559":[0,32773],"67853262":[0,49404],"67865534":[0,57719],"67886895":[0,712959],"67901914":[0,573445,[["MZONE",1,264]]],"67904682":[0,573557],"67906797":[0,140],"67922702":[0,8263],"67926903":[0,573461,[["GRAVE",1,72]]],"67934141":[1,8198],"67949763":[0,16452],"67951831":[0,540676,[["MZONE",1,12296]]],"6795211":[0,98407],"67955331":[0,573549,[["MZONE",1,302]]],"67957315":[1,8227],"67959180":[1,32772],"67964209":[0,57366],"67968069":[0,573524,[["GRAVE",1,4227]]],"67972302":[0,49334],"6798031":[0,575005,[["GRAVE",2,446],["MZONE",1,446]]],"67985943":[0,1],"67987302":[0,4],"67987611":[1,524293],"6799227":[0,16389],"68001309":[0,639125,[["GRAVE",1,237]]],"68005187":[1,16390],"68007326":[1,21],"68018709":[0,32800],"68024506":[0,573557,[["GRAVE",1,264]]],"68038375":[0,639181,[["DECK",1,43],["SZONE",1,97]]],"68045685":[0,647799,[["GRAVE",1,136]]],"68054593":[0,81927],"68057622":[1,65537],"68059897":[0,561359,[["DECK",1,447]]],"68073522":[1,65541],"68077936":[0,278807],"68078978":[0,33895],"68084557":[0,115717],"68087897":[0,0],"68120130":[0,32869],"68124775":[0,20485],"6812770":[0,581861,[["MZONE",1,198]]],"68140974":[0,115557],"68144350":[0,540758,[["GRAVE",1,4228]]],"68144894":[0,180341],"68159562":[0,836286,[["MZONE",1,113]]],"68167124":[0,65669],"68170903":[1,0],"68182934":[0,49413],"68184115":[0,622717,[["DECK",1,86]]],"68191243":[1,524389],"68191756":[0,557165],"68199168":[0,568111],"6821579":[0,557309,[["DECK",1,463]]],"68215963":[0,49157],"68223137":[0,49236],"68226653":[0,270495],"68231287":[0,631127,[["GRAVE",1,466]]],"68246154":[0,557237,[["GRAVE",1,264]]],"68250822":[0,49236],"68258355":[0,557229,[["DECK",1,4222]]],"68280530":[0,21],"68295149":[0,16404],"68299524":[0,49415],"68300121":[0,534687],"68304193":[0,561325,[["DECK",1,393]]],"6830480":[0,581639,[["MZONE",1,43]]],"68304813":[1,66565],"68316358":[0,631006,[["GRAVE",1,3]]],"68319538":[0,57766],"68334074":[1,24662],"68337209":[0,692285],"68353324":[0,524380],"6836211":[0,532558,[["DECK",1,90]]],"68366996":[0,32845],"68371799":[0,573813,[["GRAVE",1,69]]],"68378605":[0,181365],"68392533":[0,82055],"68395509":[0,557196,[["DECK",1,208]]],"68396121":[0,40967],"68396778":[0,18548],"68400115":[1,65540],"6840573":[1,0],"68406755":[0,524405],"68427465":[1,73760],"68431965":[0,34909],"68441986":[0,311415],"68450517":[0,49414],"68456353":[0,527141,[["MZONE",1,42]]],"68462976":[0,0],"68464358":[0,573772,[["DECK",1,258]]],"68468459":[0,41063],"68473226":[0,37],"68477598":[0,517],"6849042":[0,1045],"68490573":[0,819807],"6850209":[1,108],"68507541":[0,540677],"68508433":[0,57742],"6853254":[0,278612],"68535320":[0,16717],"68540058":[1,81927],"68543408":[0,294997],"6855503":[0,426071],"6859683":[0,4100],"68597372":[0,57351],"68601507":[0,532515],"68618157":[0,188615],"68625623":[0,50533],"68625727":[0,4],"68630939":[0,951061,[["MZONE",1,72]]],"68658728":[1,4],"68661341":[0,8366],"68663427":[0,360693],"68663748":[0,674820,[["REMOVED",1,49]]],"68670547":[0,49236],"68679595":[0,647695],"68688135":[0,557829,[["MZONE",1,142]]],"68721020":[0,909727,[["DECK",1,35],["GRAVE",1,35]]],"68722455":[0,24742],"68745629":[0,1],"68756810":[0,41207],"68762510":[0,1045],"68769900":[0,639093,[["MZONE",1,319]]],"68774379":[0,32769],"68779682":[0,5],"68786330":[0,65537],"68798161":[0,35037],"68809475":[0,42023],"68810435":[0,49445],"68811206":[0,21],"68812773":[0,581750],"68815132":[0,49332],"68815401":[0,590150,[["SZONE",1,185]]],"68819554":[0,828351,[["DECK",1,198]]],"68823957":[0,24615],"68829754":[0,884862,[["DECK",1,323],["MZONE",1,4418]]],"68831625":[0,622853],"68833958":[0,16388],"68836428":[0,188423],"68860936":[0,32884],"68875140":[0,82053],"68881649":[0,45],"68897338":[0,819319,[["HAND",1,53]]],"6890729":[0,270590],"68933343":[0,835638,[["MZONE",1,4198]]],"68934651":[0,8727],"68937720":[0,65570],"68941332":[0,57350],"68950538":[0,32845],"68957034":[0,577869],"68957925":[0,33100],"68987122":[0,122966],"68989420":[0,558165,[["GRAVE",1,39]]],"68989981":[0,2125],"69000994":[0,786685],"69003792":[0,524365],"6901008":[0,0],"69015963":[1,70],"69023354":[0,540676,[["MZONE",1,43]]],"69025477":[0,524293,[["MZONE",1,4157]]],"69031175":[0,8195],"69035382":[1,0],"6903857":[0,16645],"69039982":[0,573445,[["MZONE",1,278]]],"69042950":[0,100],"69053263":[0,1015965],"69058960":[0,40967],"6906306":[0,49157],"69069911":[0,40979],"69072185":[0,696333],"69073023":[0,49236],"6908161":[0,311421],"69087397":[0,565422],"69091732":[0,37],"6909330":[0,277],"69105797":[0,24615],"69109764":[0,311511],"69112325":[0,98308],"69120785":[0,167989],"69121954":[0,573653,[["GRAVE",1,282]]],"69122763":[1,16405],"69123138":[1,0],"69133798":[0,270519],"69145169":[0,59519],"69155991":[0,526349,[["DECK",1,36]]],"69162969":[1,8486],"69164989":[0,565422],"69167267":[0,770165],"69170403":[0,49237],"69170557":[0,42262],"6917479":[0,573527,[["MZONE",1,142]]],"69176131":[0,4],"69176851":[0,41143],"69181753":[0,101],"69191257":[0,59743],"691925":[0,533550,[["HAND",1,56]]],"69196160":[1,260],"69207766":[0,647478],"69211541":[0,573444],"69217334":[0,50469],"69228245":[0,17221],"69230391":[0,37],"69243722":[0,548950,[["GRAVE",1,4167]]],"69243953":[1,149],"69248256":[0,586431],"6924874":[0,573701],"69257165":[0,24614],"69270537":[0,540748,[["MZONE",1,9]]],"69272449":[0,557150,[["DECK",1,447]]],"69279219":[1,775],"69293721":[0,573557,[["GRAVE",1,116]]],"69296555":[1,4],"69299029":[0,557213],"69303178":[0,34821],"69304426":[0,65893],"6930746":[0,33],"69313735":[1,548870],"69319869":[0,16389],"69320362":[0,524292,[["MZONE",1,88]]],"69327790":[0,16541],"69351984":[0,573708,[["DECK",1,225]]],"69381150":[0,630789,[["MZONE",1,309]]],"69385019":[0,630941],"69389481":[0,577620,[["GRAVE",1,12296]]],"69394324":[0,574557],"69402394":[0,1068],"69408987":[0,1],"69436288":[0,49637],"69448290":[0,69],"69452756":[0,114950],"69453825":[0,573597,[["DECK",1,252],["GRAVE",1,252]]],"69456283":[1,1],"69461394":[0,1045],"69488544":[0,25431],"69492187":[0,16461],"69512157":[0,0],"69514125":[0,49156],"69522668":[0,557341,[["DECK",1,357]]],"69526976":[0,32773],"69529337":[0,575517,[["DECK",1,226],["GRAVE",1,226]]],"69529567":[0,299349],"69533836":[0,118805],"69537999":[0,84278],"69540484":[0,774261,[["MZONE",1,393]]],"69542930":[1,8318],"69550259":[0,32853],"69553552":[0,757813],"69572169":[0,549015],"69579761":[1,36],"69584564":[0,17668],"6958551":[0,49157],"6958567":[0,950741,[["MZONE",1,296]]],"69599136":[0,4],"69601012":[0,444511],"69610326":[0,819421,[["DECK",1,4344]]],"69610924":[0,40963],"69632396":[0,647],"69633792":[0,1],"69655484":[0,581855,[["DECK",1,149],["DECK",1,198],["GRAVE",1,198]]],"69678646":[0,574060],"6967870":[1,16645],"69680031":[0,557669,[["MZONE",1,325]]],"69695704":[0,49413],"69700783":[0,575580,[["DECK",1,142],["GRAVE",1,142]]],"69711728":[0,639197,[["DECK",1,225],["GRAVE",1,225]]],"69718652":[0,680022,[["REMOVED",1,181]]],"69723159":[0,835863,[["MZONE",1,136]]],"69724380":[0,39],"69748261":[0,820159,[["MZONE",1,296]]],"69750546":[0,532783],"69757518":[0,57367],"69761020":[0,573684,[["GRAVE",1,342],["HAND",1,342]]],"69764158":[0,311575],"6979239":[1,73734],"69792699":[0,770725],"69802283":[0,778519],"69809989":[0,835702,[["GRAVE",1,141],["MZONE",1,141]]],"69811710":[0,559197],"69815951":[0,59415],"69831560":[0,32805],"69832741":[1,0],"6983839":[0,57606],"69838592":[0,565503,[["DECK",1,179],["HAND",1,179]]],"69838761":[0,32909],"69840739":[0,42031],"69846323":[0,40962],"69852487":[0,565487],"69865139":[0,16468],"69868555":[0,369399],"69873498":[0,630975,[["DECK",1,64]]],"698785":[0,41222],"69884162":[0,0],"69890967":[0,41063],"69895264":[0,770076],"6990577":[0,180541],"6992184":[0,41063],"69925461":[0,106615],"69931927":[0,32775],"69932023":[0,705724],"69933858":[0,65556],"69937550":[0,524293],"69946549":[0,49157],"69954399":[1,98693],"69964858":[0,706735,[["DECK",1,296],["REMOVED",1,296]]],"69973414":[0,696407],"69975751":[0,114772],"69982329":[0,16388],"70000776":[0,589829],"70026064":[0,548934,[["MZONE",1,136]]],"70043345":[0,888991,[["DECK",1,178]]],"70046172":[1,16389],"70050374":[1,16644],"70054514":[0,1029],"70058649":[0,786687,[["DECK",1,476],["HAND",1,476]]],"70070211":[0,573700,[["MZONE",1,369]]],"70074904":[1,4101],"70083592":[0,573524],"70083723":[0,524304],"70088809":[0,35175],"70089580":[0,32853],"70095046":[0,1],"70095154":[1,33],"70101178":[0,33],"70105073":[0,819318,[["HAND",1,69]]],"70109009":[0,639237],"70117791":[0,49412],"70117860":[0,101],"70122149":[0,639133,[["GRAVE",1,297]]],"70124586":[0,344214],"70138455":[1,263],"70147689":[0,589941],"70155677":[0,757791],"70156946":[0,32868],"70156997":[1,24662],"70168345":[0,49172],"70180284":[0,788509,[["DECK",1,4157]]],"70187958":[0,16468],"70194827":[0,40995],"7019529":[1,1],"70204022":[0,557133,[["DECK",1,4198],["MZONE",1,4198]]],"7020743":[0,41239],"7021574":[0,581807,[["DECK",1,164]]],"70219023":[0,33173],"70222318":[0,41007],"70226289":[0,819445,[["HAND",1,296],["MZONE",1,296]]],"70231910":[1,28710],"70238111":[0,938071,[["REMOVED",1,257]]],"70245411":[0,632046],"70252926":[0,307287],"7025445":[0,37],"70261145":[0,524288],"70271583":[0,524289],"70278545":[1,36],"70284332":[0,212997],"70298454":[0,0],"7030340":[0,544788,[["GRAVE",1,38]]],"70307656":[1,32769],"70329348":[0,81925],"70333910":[0,312951],"70335319":[0,41511],"70342110":[0,20485],"70344351":[1,17157],"70355994":[0,581919,[["DECK",1,124]]],"70366448":[0,41990],"70368879":[1,1028],"70369116":[0,581646],"70383419":[0,315550],"703897":[0,955039,[["MZONE",1,283]]],"70389815":[0,557198,[["DECK",1,347],["DECK",1,348]]],"70391588":[0,16452],"70405001":[0,53253],"70406920":[0,41031],"70410002":[0,0],"70417076":[0,573541,[["MZONE",1,198]]],"70422863":[0,532519,[["HAND",1,156]]],"70423794":[0,606469],"70427670":[0,32981],"7044562":[0,32908],"70456282":[0,573477],"70458081":[0,786452],"70465810":[0,41166],"70473293":[0,122966],"70479321":[0,49157],"70485614":[0,622717],"70488851":[0,561661,[["DECK",1,462]]],"70491413":[0,35853],"70491682":[0,966743,[["REMOVED",1,262]]],"70493141":[0,37],"70508653":[0,98445],"70514456":[0,843998,[["DECK",1,427]]],"70522875":[0,565847],"70534340":[0,172151],"70538272":[0,446709],"70546737":[0,540949],"70551291":[0,175],"70560957":[0,16389],"70564929":[0,647263,[["DECK",1,4332],["GRAVE",1,8428]]],"70569684":[0,443669],"70576413":[0,704597],"70583986":[0,49316],"70595331":[0,32885],"70597485":[0,565423,[["DECK",1,352]]],"70624184":[0,532598],"70628672":[0,838303,[["GRAVE",1,22],["MZONE",1,22]]],"70630741":[0,16388],"70634245":[0,712919,[["GRAVE",1,4157],["REMOVED",1,4157]]],"70636044":[0,41735],"70645913":[0,958718,[["DECK",1,142]]],"70655556":[0,4],"70659412":[0,36903],"70668285":[0,565282,[["HAND",1,134]]],"70676581":[0,82061],"70681994":[1,0],"70686400":[0,573684,[["GRAVE",1,296]]],"706925":[0,549197,[["DECK",1,119]]],"70703416":[0,559133,[["DECK",1,47],["MZONE",1,47]]],"70709488":[0,163957],"70711847":[0,558318,[["DECK",1,286]]],"70717628":[0,57774],"70744296":[0,33796],"7076131":[0,18444],"70771599":[0,303447],"70780151":[0,17175],"70786111":[0,49236],"70791313":[1,9222],"70797118":[1,1],"7080743":[0,5],"70821187":[1,165],"70825459":[0,114957],"70828912":[1,16470],"70832512":[0,8455],"7084129":[0,303263],"70843274":[0,172263],"70856343":[0,305215],"70860415":[0,98413],"70861343":[1,532588],"70865988":[0,52],"70871153":[0,835997,[["DECK",1,457],["GRAVE",1,457]]],"70875686":[0,57751],"70875955":[0,622660],"7089711":[1,16516],"70899775":[0,16389],"70902743":[0,33029],"70908596":[0,573444],"70913714":[0,81925],"70914287":[0,557301],"70916046":[0,32797],"70917315":[0,565253],"7092142":[0,32837],"7093411":[0,589885],"70939418":[0,524405],"70946699":[0,21],"70948327":[0,260],"70950698":[0,32869],"70969517":[0,524293],"70975131":[0,98415],"70980824":[0,37461],"71002019":[0,565487,[["DECK",1,321]]],"71007216":[0,557196,[["DECK",1,240]]],"71015787":[0,33893],"7102732":[0,32805],"71036835":[0,557197,[["MZONE",1,164]]],"71039903":[0,835806,[["DECK",1,221],["GRAVE",1,221]]],"71044499":[1,151820],"71060915":[0,773],"71068247":[0,8967],"71069715":[0,999446,[["REMOVED",1,175]]],"71071546":[0,581782],"71074418":[0,573685],"71083002":[0,573909,[["GRAVE",1,436],["GRAVE",1,72],["MZONE",1,123]]],"71089030":[0,541237],"71095768":[0,57717],"71098407":[0,517],"71100270":[0,835668],"71101678":[0,557389],"71106375":[0,16517],"71107816":[1,1029],"71108540":[0,32893],"71133680":[0,58663],"71143015":[0,32885],"71155456":[0,692453,[["MZONE",1,493],["REMOVED",1,493]]],"71159974":[0,574741],"71164684":[0,311636],"71166481":[0,581639,[["MZONE",1,72]]],"71172240":[0,8231],"71175527":[0,49236],"71181155":[0,262164],"71187462":[0,559229],"71197066":[0,57718],"71200730":[1,109],"71203602":[0,525348],"71207871":[0,786525,[["DECK",1,4157]]],"71209500":[1,524294],"71218746":[1,260],"71222649":[0,57446],"71222868":[0,581911,[["GRAVE",1,186]]],"71228611":[0,557132,[["DECK",1,470]]],"71233859":[0,16388],"71249758":[0,16389],"712559":[1,557133],"71272951":[0,260],"7127502":[0,260],"71275181":[0,4300],"71277255":[0,573933,[["DECK",1,400]]],"71278040":[0,32877],"71279983":[0,573733,[["MZONE",1,178]]],"71283180":[1,16516],"71315423":[0,114692],"71331215":[0,590869],"7133305":[0,49237],"71340250":[0,827487,[["DECK",1,22]]],"71341529":[0,8295],"71344451":[0,42302],"71345905":[0,540740,[["MZONE",1,4223]]],"71348837":[0,622653],"71353388":[0,33],"71384012":[0,49301],"71386411":[0,835669,[["MZONE",1,154]]],"71395725":[0,1],"71398055":[0,574301],"71406430":[0,573453,[["DECK",1,380]]],"71408082":[0,565615],"71410542":[0,51303],"71411377":[0,524292],"71413901":[1,16646],"71415349":[0,4],"71417170":[0,5],"71422989":[2,557262],"7142724":[0,704660],"71438011":[0,4],"71440209":[0,262711],"71442223":[0,540797,[["HAND",1,227]]],"71453557":[1,16470],"71456737":[0,761911],"71459017":[0,33029],"71459861":[0,295031],"71466592":[1,775],"71490127":[1,4112],"7150545":[0,49228],"71519605":[0,157],"71521025":[0,192630],"7152333":[0,557156,[["HAND",1,135]]],"71525232":[0,33061],"7153114":[0,65536],"71541986":[0,77],"71544954":[1,8245],"71545247":[0,295007],"71549257":[0,573541,[["MZONE",1,111]]],"71555408":[0,565423,[["DECK",1,252]]],"71564150":[0,40998],"71564252":[0,8975],"71578874":[0,49157],"71583486":[0,32940],"71587526":[0,28726],"71593652":[0,303350],"71594310":[0,0],"71595845":[0,625069,[["DECK",1,346]]],"71607202":[0,49268],"71612253":[0,583695],"71614230":[0,2181],"71616908":[0,65669],"7161742":[0,802903,[["GRAVE",2,4339]]],"71620241":[0,720957],"71625222":[1,33028],"71628381":[0,32853],"71645242":[0,16725],"71645463":[0,573677,[["DECK",1,41]]],"7165085":[1,82180],"71650854":[0,5],"71652522":[0,49157],"7166709":[0,299255],"71692913":[0,49668],"71696014":[0,434303],"71703785":[0,127],"71705144":[0,558116,[["HAND",1,159]]],"7171149":[0,1],"71717923":[0,8454],"71734607":[0,821469],"71736213":[0,557292,[["DECK",1,4218]]],"71750854":[0,33030],"71759912":[0,49157],"71768839":[0,311637],"71771004":[0,296159],"71782404":[0,180244],"71786742":[0,24662],"71791814":[0,557293,[["DECK",1,264]]],"71797713":[0,565359],"71799173":[0,33],"71801447":[0,574311],"7180418":[1,40960],"71808988":[0,561333],"71817640":[0,573901],"71818935":[0,49157],"71821687":[0,41070],"71829750":[1,77],"71832012":[0,573837],"7183277":[0,557061],"71858682":[0,753820,[["DECK",1,418]]],"71861848":[0,835797,[["GRAVE",1,281]]],"71863024":[0,573477,[["MZONE",1,159]]],"71867500":[0,49237],"71870152":[0,49413],"71880877":[0,581878],"71921856":[0,573557,[["GRAVE",1,4228]]],"71923655":[0,37],"71930383":[1,49156],"71934924":[0,589824],"71939275":[0,114757],"71948047":[0,835607,[["GRAVE",1,395],["MZONE",1,395]]],"7194917":[0,40963],"71971554":[0,1],"71978434":[0,61495],"71983925":[1,65573],"7198399":[0,58486],"71985676":[0,827511,[["HAND",1,159]]],"7200041":[0,8196],"72006609":[0,565423,[["DECK",1,254]]],"720147":[0,581686],"72022087":[0,16405],"72029628":[0,561237],"72043279":[0,565259],"72044448":[0,544773,[["MZONE",1,4219]]],"72053645":[1,261],"72056560":[0,712871,[["HAND",1,4167]]],"72060415":[0,41118],"7206349":[0,581887],"72064891":[0,49333],"72083436":[0,540693,[["MZONE",1,290]]],"72090076":[0,704740,[["REMOVED",1,317]]],"72129804":[0,802869],"72142276":[0,526348,[["DECK",2,57]]],"72144675":[0,0],"72150572":[0,16644],"72162751":[0,180581],"72167543":[0,0],"72171665":[0,41991],"72181263":[0,573797],"72192100":[1,57447],"72204747":[0,573533,[["GRAVE",1,49160]]],"72218246":[0,827479,[["GRAVE",1,4387]]],"72228247":[0,557197,[["DECK",1,278]]],"72233469":[0,98325],"72237166":[0,133],"72238166":[0,581751,[["GRAVE",1,446]]],"72246674":[0,557181],"72258771":[0,565281],"72270339":[0,559229,[["DECK",1,414]]],"72272462":[0,557261],"72278479":[0,540805],"72278590":[0,819423,[["DECK",1,491]]],"72283691":[0,41295],"72287557":[0,24583],"72291078":[0,819319,[["HAND",1,4123]]],"72291412":[0,823380],"72302403":[1,98309],"72305034":[0,32909],"72309040":[0,135237],"72318602":[0,532515,[["MZONE",1,4165]]],"72321198":[0,557414,[["HAND",1,5]]],"72323266":[0,41135],"72328962":[0,270454],"72329844":[0,59535],"72330894":[0,622700],"72332074":[0,794719],"72336818":[0,4],"72345736":[0,599046],"72355272":[0,700559,[["DECK",1,261]]],"72355441":[0,1029],"7236721":[0,778518],"72370114":[0,524548,[["MZONE",1,114]]],"72374522":[0,16676],"72378329":[0,5],"72386290":[0,819359,[["DECK",1,58]]],"72402069":[0,574213,[["MZONE",1,4271]]],"72403299":[2,32908],"72405967":[1,2085],"72409226":[0,565503],"7241272":[0,49476],"72413000":[0,840727,[["GRAVE",1,169]]],"72426662":[0,262],"72427512":[0,16644],"72429240":[0,24838],"7243511":[0,24870],"72439556":[0,524364],"72443568":[1,0],"72444406":[0,114805],"72446038":[0,0],"72453068":[0,32769],"72490637":[0,36948],"72491806":[0,573669,[["HAND",1,178],["MZONE",1,178]]],"72497366":[0,98341],"72498838":[0,1034398,[["DECK",1,336],["GRAVE",1,336],["MZONE",1,336]]],"72502414":[0,835604,[["MZONE",1,4223]]],"72520073":[1,1],"72529749":[0,4101],"72537897":[0,32845],"72549351":[0,8270],"72554664":[0,49236],"72554862":[0,573525],"72563071":[0,8303],"72566043":[0,81941],"72575145":[1,0],"72578374":[0,49413],"72580321":[0,24663],"72589042":[0,8559],"72621670":[0,24582],"72630549":[1,16388],"72631243":[0,4],"72632190":[0,32885],"72634965":[0,0],"72648577":[0,524476],"7264861":[0,33],"72648810":[0,4613],"72656408":[0,192629],"72657739":[1,294997],"72664875":[0,5],"72677437":[0,8279],"7268133":[0,24679],"72700231":[0,559229],"72705654":[0,843903],"72708264":[0,565259,[["DECK",1,153]]],"72709014":[0,90223],"72710085":[0,100381],"72714226":[0,93],"72714392":[0,806996,[["GRAVE",1,51]]],"72714461":[0,549167,[["DECK",1,152]]],"72767833":[0,8230],"72772445":[0,557157,[["HAND",1,226]]],"72776252":[0,841823],"72782945":[0,180341],"7279373":[0,573445,[["MZONE",1,4332]]],"72813401":[0,565420],"72819261":[0,829502],"72837335":[0,524388,[["HAND",1,112]]],"72843899":[0,5],"72845813":[0,4],"72855441":[0,575604,[["HAND",1,221]]],"72859417":[0,115717],"72860663":[0,581719],"72867001":[0,697621,[["GRAVE",1,13]]],"72869010":[1,0],"72880377":[0,311548],"72881007":[0,600150],"72883039":[0,598143],"72885174":[0,53253],"72892473":[1,1060],"72896720":[0,49447],"72903645":[0,90374],"72913666":[0,557061],"7291576":[0,934036,[["REMOVED",1,4157]]],"72921536":[0,32877],"72924435":[0,32884],"72926163":[0,1],"72930878":[0,528389],"72932673":[0,606213],"7293697":[0,557197],"72957245":[0,540764],"72959823":[0,16645],"72971064":[0,581783,[["GRAVE",1,247]]],"72978038":[0,754748,[["MZONE",1,492]]],"72989439":[1,61495],"72992744":[0,65537],"73001017":[1,8245],"73018302":[0,24871],"73026394":[0,2565],"73040500":[0,524325],"7304544":[0,294997],"73046708":[0,90133],"73048641":[0,16389],"7305060":[0,565253],"73055622":[0,0],"73061465":[0,565298],"73079365":[1,82181],"73079836":[0,53341],"73082255":[0,41046],"73090586":[0,41991],"73104892":[0,116740],"73121813":[0,163997],"73125233":[1,16389],"73129314":[0,41735],"73130445":[0,558341],"73134081":[1,4],"73136204":[0,573469,[["GRAVE",1,144]]],"73146473":[0,542972,[["DECK",1,31],["HAND",1,31]]],"73148972":[0,18484],"73167098":[0,36871],"73176465":[0,24911],"73178098":[0,16388],"73192600":[0,21],"73193552":[0,98717],"73199638":[0,16470],"7320132":[0,819454,[["DECK",1,66]]],"73206827":[0,557061],"73213494":[0,639205],"73218792":[0,573678,[["DECK",1,67],["MZONE",1,67]]],"73218989":[0,8471],"73219648":[1,581633],"73239437":[0,573525,[["GRAVE",1,8]]],"73240432":[0,558101,[["GRAVE",1,173]]],"73244186":[0,41990],"73262676":[0,540932,[["MZONE",1,12]]],"73271204":[0,540925,[["GRAVE",1,230]]],"73275815":[0,33029],"73285669":[0,0],"73287067":[0,50436],"73289035":[0,584823,[["GRAVE",1,136]]],"73304257":[0,49317],"73309655":[0,49373],"73318863":[0,16389],"73320394":[0,303615],"73333463":[0,4101],"73341839":[0,827479,[["MZONE",1,271]]],"73345237":[0,450775],"73347079":[0,41102],"73355772":[0,622701,[["DECK",1,325]]],"73355951":[0,180292],"73356503":[0,4],"73359475":[0,540821,[["GRAVE",1,8314]]],"73360025":[0,622677],"7336745":[0,295703],"7337976":[0,632878],"73391962":[0,557197,[["DECK",1,414]]],"73398797":[1,367],"73405179":[0,32909],"73413514":[0,163957],"73414375":[1,4116],"73417207":[0,524324],"73421698":[0,442455],"73422829":[0,567550,[["DECK",1,220]]],"73428497":[0,532558,[["DECK",1,114]]],"73431236":[1,140],"73443672":[0,233821],"73445448":[0,57894],"73452089":[0,25399],"73468603":[0,13],"734741":[0,557157],"73478096":[0,557173],"73483491":[0,524429,[["DECK",1,2]]],"73490148":[0,583935,[["DECK",1,491]]],"73490417":[0,172415],"73496100":[0,835703,[["MZONE",1,84]]],"73507661":[0,260],"73511233":[0,557269],"73534250":[0,540757,[["GRAVE",1,51]]],"73539069":[0,573853,[["GRAVE",1,258]]],"73542331":[0,622669,[["DECK",1,393]]],"73544866":[1,17],"73551138":[0,590341,[["MZONE",1,58]]],"73558460":[0,114773],"73567374":[0,32773],"73574678":[1,49157],"73575650":[0,35004],"73578229":[1,65540],"73580471":[0,57623],"73594093":[0,820316],"73599290":[0,196626],"73602965":[0,827511,[["HAND",1,382]]],"73616671":[0,41118],"73625877":[0,61479],"73628505":[1,140],"73632127":[0,20485],"73639099":[0,557133,[["DECK",1,4234]]],"73640163":[0,573557,[["MZONE",1,90]]],"73642296":[0,45815],"73648243":[1,69],"73652465":[0,573493],"73659078":[0,40998],"73664385":[0,526444],"73665146":[1,111],"73667937":[0,573717,[["GRAVE",1,240]]],"73680966":[0,9239],"7369217":[1,1],"73694478":[0,837879,[["GRAVE",1,4303],["HAND",1,4303]]],"73698349":[1,32769],"73702909":[0,76],"73714736":[0,122983],"73729209":[0,278551],"73734821":[0,639397],"7373632":[0,2052],"73752131":[1,8318],"7375867":[0,557661,[["DECK",1,457]]],"73776643":[0,1],"73778008":[0,16],"73779005":[0,32909],"73783043":[0,524396],"73787254":[0,4],"73810864":[0,557167],"73819701":[0,565374],"7382007":[0,557165,[["HAND",1,252]]],"73820802":[0,99369],"73828446":[0,86101],"73837870":[0,21],"73853830":[0,49157],"73860462":[0,68],"73866096":[0,566310],"73872164":[0,24870],"73879377":[1,8486],"73881652":[0,803871,[["DECK",1,241],["MZONE",1,241]]],"73887236":[0,57350],"73891874":[0,20500],"73898890":[0,57559],"73899015":[0,49158],"73906480":[0,671829,[["GRAVE",1,136],["REMOVED",1,136]]],"7391448":[0,69],"73915051":[1,70],"7392745":[0,68],"73936388":[0,98685],"73941492":[0,688237,[["DECK",1,152]]],"739444":[0,33797],"7394770":[0,630895],"73956664":[0,690285,[["DECK",1,385],["HAND",1,385]]],"73964868":[0,57478],"73977033":[0,532775],"73979030":[0,24694],"73988674":[0,4],"74003290":[0,410133],"74009824":[0,573588,[["GRAVE",1,157]]],"74010769":[0,49],"74011784":[0,884991,[["DECK",1,461]]],"74018812":[0,827519],"74029853":[0,525317],"7403341":[0,692741,[["MZONE",1,257]]],"7405310":[0,4132],"74055055":[0,49300],"74063034":[0,970996],"74064212":[0,81927],"74069667":[0,585815,[["GRAVE",1,175],["GRAVE",1,4271]]],"7407724":[0,434295],"74078255":[0,32885],"74094021":[0,581927],"74095602":[0,524309],"7409792":[0,32881],"74100225":[0,540756],"74115234":[1,65717],"74117290":[0,1028],"74122412":[0,581926,[["HAND",1,180],["MZONE",1,180]]],"74130411":[0,157],"74131780":[1,16646],"74137509":[1,5],"74139959":[0,32771],"74148483":[0,565303,[["GRAVE",1,11],["HAND",1,11]]],"74150658":[0,49637],"74153887":[1,540829],"74157028":[1,0],"74163487":[0,294997],"74168099":[0,77],"74169516":[0,98543],"74191528":[0,32908],"74191942":[1,2188],"74202664":[0,32845],"74203495":[0,33661],"74210057":[0,32893],"74212164":[0,58479],"74213995":[0,98445],"74218258":[0,589903,[["DECK",1,265]]],"74270067":[1,0],"74271714":[0,14383],"7428507":[0,692327,[["REMOVED",1,493]]],"74289646":[0,33028],"74294676":[0,8967],"74298287":[0,573533,[["GRAVE",1,116],["MZONE",1,116]]],"74311226":[0,8333],"74329404":[0,73887],"74335036":[0,279638],"7436169":[0,311967],"74364659":[1,16389],"74367458":[1,81941],"74371660":[0,40967],"74378580":[0,557101,[["DECK",1,477]]],"74387963":[0,716975,[["MZONE",1,175],["MZONE",1,4271]]],"74388798":[1,111],"74393852":[0,526373],"74402414":[0,225454],"74405783":[0,574365],"74414885":[0,557173],"74416026":[0,574293],"74416224":[0,57862],"74426895":[0,560301],"74431740":[0,843870,[["DECK",1,4175]]],"7443908":[0,32869],"74439492":[0,540932,[["MZONE",1,36],["MZONE",2,36]]],"74440055":[0,69],"7445307":[0,307318],"74458486":[1,16389],"744887":[0,585734],"74506079":[0,60502],"74509280":[0,524324],"74519184":[0,1076],"7452945":[0,638981,[["MZONE",1,4218]]],"74530899":[0,32941],"74567889":[0,32909],"74576482":[0,57399],"74577599":[0,843894,[["GRAVE",1,4234]]],"74578720":[0,434263],"74580251":[0,819356,[["DECK",1,196]]],"74582050":[0,16645],"74583607":[0,573653,[["GRAVE",1,174],["GRAVE",1,175]]],"74586817":[0,448565],"74591968":[1,367],"74593218":[0,41735],"7459919":[0,835838],"74605254":[0,582055],"74611888":[0,5],"74615388":[0,532566],"74627016":[0,557141],"74631897":[0,557165,[["DECK",1,461]]],"74640994":[0,524293,[["MZONE",1,237]]],"74641045":[0,16661],"74644400":[0,49406],"74652966":[0,835703],"74657662":[0,540813,[["DECK",1,48]]],"74659582":[0,184397],"74665150":[0,43031],"74665651":[0,557103],"74689476":[0,647759,[["DECK",1,336]]],"74694807":[1,16470],"74701381":[1,65540],"74703140":[1,0],"74711057":[0,8194],"74713516":[1,1135],"74715061":[0,49269],"74717840":[0,524289,[["MZONE",1,42]]],"74725513":[0,821269],"74728028":[0,16484],"74730899":[2,581799],"74733322":[0,532654,[["DECK",1,461]]],"7473735":[0,41030],"74741494":[0,4],"74752631":[0,565423],"74762582":[0,582263,[["MZONE",1,237]]],"7477101":[0,557228],"7478431":[0,533263],"74798297":[0,442486],"7480763":[0,557181,[["GRAVE",1,151]]],"74820316":[0,968887],"74822425":[0,574389,[["GRAVE",1,157],["HAND",1,157]]],"74823665":[1,8245],"74825788":[0,16388],"74839123":[0,614454,[["GRAVE",1,173]]],"74841885":[0,65540],"74845897":[0,32853],"74848038":[1,24758],"74850403":[0,622733],"74852810":[0,16388],"74854609":[0,606213],"74860293":[0,16645],"74875003":[0,108],"74879881":[0,32845],"74889525":[0,57350],"74891384":[0,311349],"74892653":[0,828247],"7489323":[1,4],"74906081":[0,639093],"74920585":[0,641677,[["DECK",1,385]]],"74923978":[1,65541],"74926274":[0,41039],"74936480":[0,557141,[["GRAVE",1,371]]],"74937659":[0,559357],"74941992":[0,49269],"74952447":[0,4],"7496001":[0,122911],"74968065":[0,8366],"74974229":[0,41079],"74976215":[0,5],"74983881":[0,32839],"74997493":[0,33893],"75003700":[0,622749,[["DECK",1,457]]],"7500772":[0,33],"75014062":[0,49164],"75025112":[0,37],"75041269":[0,32877],"75043725":[1,141],"75046994":[0,565503],"75047173":[0,163964],"75059201":[0,557061],"75064463":[0,8382],"75078585":[0,69],"75081613":[0,53],"75083197":[0,57431],"75105429":[0,21508],"75109441":[1,65540],"7511613":[0,557212,[["GRAVE",1,446]]],"75116619":[0,581783,[["GRAVE",2,4157],["MZONE",1,4157]]],"75119040":[0,557141],"7512044":[1,32908],"75130221":[0,574005],"75132317":[0,631823,[["DECK",1,124]]],"75141056":[0,540700],"75147529":[0,55301],"75153328":[0,49156],"75157704":[0,565271,[["GRAVE",1,335]]],"75162696":[0,49236],"75180828":[0,549239,[["HAND",4,116]]],"75190122":[0,261],"75191028":[0,33029],"75195825":[0,49412],"75198893":[0,184324],"75209824":[1,16516],"75214390":[0,311351],"75215744":[0,574853],"75220074":[0,109],"75223115":[0,65549],"75249652":[0,261],"75252099":[0,93],"75253697":[0,123142],"75285069":[1,261],"75286621":[0,45607],"75290703":[0,647543,[["GRAVE",1,377]]],"75292259":[0,1],"75294187":[0,577813],"75304793":[0,569365],"75311421":[0,295069],"75326861":[0,49412],"75347539":[1,24695],"75352507":[0,319838],"75361204":[0,647503,[["DECK",1,209]]],"75363626":[0,524293],"75364199":[0,32],"75366958":[0,557089],"75367227":[0,582038,[["GRAVE",1,141]]],"75372290":[1,5],"75375465":[1,65540],"75380687":[0,20564],"75392615":[1,38],"7540107":[0,557197,[["DECK",1,252],["MZONE",1,252]]],"75402014":[0,647727],"7541475":[0,32772],"75416738":[0,622693,[["MZONE",1,4234]]],"75417459":[1,8302],"75421661":[0,16644],"75425043":[0,557309,[["DECK",1,193]]],"75425320":[0,640317,[["GRAVE",3,249],["HAND",1,249]]],"75433814":[0,41223],"75434695":[0,32925],"75448086":[0,557228,[["DECK",1,308],["HAND",1,308]]],"75452921":[0,58663],"75457624":[0,532550],"75487237":[1,16389],"7548747":[0,638996,[["GRAVE",1,336],["MZONE",1,336]]],"75493362":[0,116828],"75498415":[0,573445,[["MZONE",1,51]]],"75500286":[1,167949],"75518330":[0,835702,[["MZONE",1,135]]],"75524092":[0,16428],"75525309":[0,540805],"75527221":[0,313367],"75539614":[1,32768],"75560629":[1,16389],"75574498":[0,24671],"75620895":[0,57350],"75622824":[1,8262],"7563579":[0,557165],"75646520":[1,65541],"75652080":[0,16644],"7565547":[1,82180],"75660578":[0,581718],"75672051":[0,49493],"75673220":[0,36901],"75675029":[0,4117],"75676192":[0,573525,[["GRAVE",1,263]]],"75690317":[0,835606,[["MZONE",1,17]]],"75702749":[0,114813],"75713017":[0,8227],"75719089":[0,639020,[["MZONE",1,4218]]],"75728539":[0,835741],"7572887":[1,4100],"75730490":[0,42095],"7573135":[0,565359,[["DECK",1,4121],["HAND",1,4121]]],"75732622":[0,35],"75733063":[0,524381,[["DECK",1,24595]]],"75745607":[1,33],"75748977":[0,450935],"7574904":[0,716967,[["REMOVED",1,343]]],"7576264":[0,0],"75771170":[0,114869],"75775867":[0,581895,[["MZONE",1,38]]],"75779210":[0,123142],"75780818":[0,49237],"75782277":[1,16644],"75787708":[0,33245],"75797046":[0,8358],"7582066":[0,32801],"75830094":[1,111],"75833426":[0,917],"75840616":[0,565390],"75874514":[0,49269],"75878039":[0,557196,[["DECK",1,156]]],"75884822":[0,753917,[["DECK",1,15],["REMOVED",1,15]]],"75886890":[0,90135],"75888208":[0,565359,[["HAND",1,305]]],"75892194":[0,41519],"75901113":[0,41071],"75902998":[0,261],"75906310":[0,176159],"75917088":[0,32773],"75922381":[0,41767],"75923050":[1,69],"75926389":[0,427031],"75934716":[0,42095],"7593748":[0,581638],"75937826":[0,5],"759393":[1,16389],"7594154":[0,297149],"75944053":[0,573517,[["DECK",1,171],["MZONE",1,171]]],"75946257":[1,20500],"75952542":[0,638989,[["DECK",1,381]]],"75956913":[0,639237],"75967082":[0,524549,[["MZONE",3,40]]],"75983808":[0,16877],"75987257":[0,114695],"75988594":[0,16533],"75991479":[0,168053],"75991898":[0,549014,[["GRAVE",2,57]]],"76004142":[0,49157],"7602800":[0,770133],"7602840":[1,93],"76029419":[0,49157],"76039636":[0,53],"76045757":[0,2829],"76052811":[1,294965],"76066541":[0,32845],"76067258":[0,57350],"76072561":[0,565726],"76075139":[0,114917],"76075810":[1,8450],"76076738":[0,245829],"76078185":[0,49669],"76080032":[0,81957],"7608148":[0,442548],"76103404":[0,557196],"76103675":[1,4],"7610394":[0,884822],"76133574":[0,53367],"76136345":[0,41199],"76137276":[0,8227],"76137614":[0,49284],"76145142":[0,182287],"76145933":[0,557229,[["DECK",1,384]]],"7614732":[0,68],"7617062":[0,524293],"7617253":[0,614543,[["SZONE",1,4148]]],"76202610":[0,0],"76203291":[0,24838],"76209339":[0,639068,[["GRAVE",1,312]]],"76213610":[0,57943],"76214441":[0,8999],"76218313":[0,114789],"76218643":[0,5],"7622360":[0,557453,[["DECK",2,69]]],"76224717":[0,99732],"76232522":[0,49237],"7623640":[0,101],"7625614":[1,65537],"76263644":[0,844119,[["GRAVE",1,49160]]],"7628844":[0,582183],"76290637":[0,827647,[["DECK",1,149],["GRAVE",1,149]]],"76297408":[1,86039],"76302448":[0,819422,[["DECK",1,5]]],"76305638":[1,8245],"7631534":[0,573957,[["MZONE",1,335]]],"76321376":[1,21],"76334960":[0,688253],"7634581":[0,101],"76348260":[0,827511,[["MZONE",1,66]]],"76352503":[0,43134],"76353872":[0,41063],"76359406":[0,540757,[["GRAVE",1,234]]],"76372778":[0,8219],"76375976":[0,33029],"76382116":[0,565350],"76384284":[0,525412,[["HAND",1,4121]]],"76403456":[0,21],"76407432":[0,525061,[["MZONE",1,4175]]],"76416959":[0,573797],"76419637":[0,40999],"76436988":[0,32805],"76442347":[0,540757],"76442616":[0,524389,[["HAND",2,12296]]],"76459806":[0,524444],"76471944":[0,49429],"76473843":[0,565326,[["DECK",1,208]]],"76500786":[0,32769],"76504386":[0,581719],"76515293":[1,81925],"76520646":[0,16389],"76524506":[0,49477],"7653207":[0,16388],"76532077":[1,98597],"76539047":[1,65541],"76543119":[0,573797,[["HAND",1,4227]]],"76547525":[0,33029],"76548531":[0,557293,[["DECK",1,135]]],"76552147":[0,20485],"7656689":[0,577645,[["DECK",1,296]]],"76573247":[0,32773],"76587747":[0,557573,[["MZONE",1,294]]],"76589546":[0,32869],"76589815":[0,598055],"76593718":[0,34956],"76614003":[0,9],"76614340":[0,565250],"76615300":[0,41199],"76630812":[0,278807],"76636978":[0,828247],"76641981":[0,540676,[["MZONE",1,39]]],"76647978":[0,278614],"76650663":[0,1],"76660178":[0,49637],"76660409":[0,16533],"76666602":[0,950429],"76672730":[0,623653,[["HAND",1,6],["MZONE",1,6]]],"76683171":[0,524373],"76685519":[0,540885,[["GRAVE",1,259]]],"76714458":[1,1],"76721030":[0,73762],"76722334":[0,41989],"7672244":[1,16388],"76725398":[0,581989],"76728962":[0,34287],"76751255":[0,33828],"76754619":[1,5],"76763417":[0,57638],"76766706":[0,180357],"76774528":[0,573781],"76775123":[1,49157],"76782778":[0,565479,[["HAND",1,307]]],"76792184":[1,0],"76794549":[0,696703],"76798740":[0,565358,[["DECK",1,262]]],"76806714":[1,0],"76815942":[0,32773],"76821171":[0,24839],"76823930":[0,98343],"76830505":[0,565359,[["DECK",1,295]]],"76833149":[0,32805],"76840111":[0,700542,[["REMOVED",1,4166],["REMOVED",1,4338],["REMOVED",1,8215],["REMOVED",1,8307]]],"76848240":[1,8227],"76862289":[1,1061],"76865611":[0,17],"76869711":[0,630797,[["DECK",1,321],["MZONE",1,321]]],"76871889":[0,565439,[["DECK",1,262],["GRAVE",1,262]]],"76891401":[0,1],"76895648":[1,99333],"76902476":[0,32773],"76909279":[1,4],"76913983":[0,1],"76922029":[1,37],"76925842":[0,9239],"76930964":[0,573525,[["GRAVE",2,43]]],"76937326":[0,524397],"76948970":[0,32933],"76972801":[0,524289,[["MZONE",2,84]]],"76978105":[0,893086],"76981308":[0,622783,[["HAND",1,326]]],"76986005":[0,8194],"76990617":[0,524325],"7700132":[0,4],"77007920":[1,0],"77013169":[0,524293],"77027445":[1,0],"77036039":[0,57654],"770365":[0,565262],"77044671":[1,93],"77058170":[0,49156],"77060848":[0,540820,[["GRAVE",1,66]]],"77066768":[0,98477],"77075360":[0,557135,[["DECK",1,4119]]],"77084837":[1,0],"77087109":[0,32768],"77092311":[0,299093],"77098449":[0,65541],"77102944":[0,37125],"77103950":[0,573853],"77116346":[0,622733,[["DECK",1,216]]],"77121851":[1,303223],"77124096":[0,131292],"77133792":[0,934103,[["GRAVE",1,8294],["REMOVED",1,8294]]],"77135531":[0,24695],"7714344":[0,827511,[["GRAVE",1,159],["HAND",1,159]]],"77150143":[0,525349,[["HAND",1,241]]],"77152542":[0,573477,[["MZONE",1,51]]],"77153811":[0,5],"77157846":[0,33263],"77189532":[0,557092],"77202120":[0,311415],"77205367":[0,8199],"77207191":[1,140],"7721912":[0,57486],"77229910":[0,525197,[["DECK",1,38]]],"77235086":[0,141],"77252217":[0,1029],"77297908":[0,557231,[["DECK",1,8428],["HAND",1,4332],["HAND",1,8428],["MZONE",1,4332]]],"77307161":[0,558117],"77312273":[0,188534],"77313225":[0,565422],"77330185":[0,524429,[["DECK",1,4109]]],"77334267":[0,57606],"7733560":[0,32781],"77336644":[0,16725],"77360173":[0,573621,[["GRAVE",1,87]]],"77363314":[0,32909],"7736719":[0,1060],"77372241":[0,21],"77379481":[1,1061],"77384395":[0,49156],"77387463":[0,540925],"77392987":[0,581727,[["GRAVE",1,39],["MZONE",1,39]]],"77402960":[0,557125],"77406972":[0,45231],"77411244":[0,141],"77414722":[1,8999],"77421977":[0,640005,[["MZONE",1,309]]],"77428945":[0,32772],"77432167":[0,106503],"77435268":[0,303231],"77449773":[0,24838],"77454922":[1,0],"77456448":[0,49973],"77462146":[0,409685],"77482666":[0,43119],"77491079":[1,16516],"77498348":[0,53303],"77505534":[0,526348,[["DECK",1,157]]],"77506119":[0,49157],"77511331":[0,2181],"77515704":[0,639148,[["DECK",1,307],["MZONE",1,307]]],"77522571":[0,565326],"77527210":[1,8245],"77538567":[0,1797],"77539547":[0,576157,[["DECK",1,311]]],"77543769":[0,107271],"77558536":[0,557077],"77561728":[1,1060],"77565204":[0,98379],"77571454":[0,57351],"77573354":[0,954461,[["MZONE",1,427]]],"77584012":[0,40978],"77585513":[1,65572],"77590412":[0,51292],"77600660":[0,20],"77608643":[0,573525],"77610503":[0,33413],"77610772":[0,524389,[["HAND",1,253]]],"77622396":[1,0],"77625948":[0,16405],"77631175":[0,4],"77637979":[0,0],"77642288":[0,557133,[["DECK",2,4121]]],"77656797":[0,98620],"77672444":[0,32837],"77675029":[0,688157],"77679716":[0,876598,[["MZONE",1,154]]],"77683371":[0,33981],"77693536":[0,638981],"77700347":[0,286742],"77710579":[0,557293,[["DECK",1,19]]],"77714963":[0,565350,[["HAND",1,289]]],"77723643":[0,49543],"77751766":[0,589855],"77754169":[0,123254],"77754944":[1,261],"77765207":[0,622605,[["DECK",1,418]]],"77778835":[0,8310],"77783947":[0,598119],"7778726":[0,49301],"77797992":[0,5],"77799846":[0,565335,[["GRAVE",1,133]]],"7782069":[0,49413],"77826734":[0,84],"77832858":[0,4133],"77840540":[0,312414],"77841719":[0,16389],"77847678":[0,524389,[["HAND",1,4157]]],"77848740":[0,557181],"77855162":[0,33125],"77856460":[0,49631],"77859858":[0,99365],"77864539":[0,541077,[["GRAVE",1,24595]]],"77876207":[1,16388],"77891946":[0,557135,[["DECK",1,370]]],"77894049":[0,532743],"77895328":[0,532719],"77901552":[0,101],"77910045":[1,65536],"77913594":[0,557311,[["DECK",1,370]]],"77936940":[1,262229],"77946022":[0,125343],"77967790":[0,49157],"77972406":[0,540677],"77994337":[0,49156],"7799906":[0,558285,[["DECK",1,293]]],"78004197":[0,16741],"78009994":[0,8270],"78010363":[1,141],"7802006":[1,0],"78021082":[0,705101],"78033100":[0,524373],"7805147":[0,32845],"78053598":[1,12],"78058681":[0,557260,[["DECK",1,469]]],"78063197":[2,905270],"78077209":[0,180469],"78080961":[0,925951,[["DECK",1,4334]]],"78082039":[0,20],"78084378":[0,57495],"78098950":[0,164885],"78114463":[0,70447],"7811875":[0,8967],"78121572":[0,49157],"78135071":[0,565407,[["DECK",1,370]]],"78144171":[0,28950],"78156759":[0,49413],"78161361":[0,40999],"78161960":[0,83],"7817703":[0,639237],"78184733":[0,524293,[["MZONE",1,159]]],"78193831":[1,16],"78199891":[0,901279,[["MZONE",1,397]]],"78202553":[0,558181,[["HAND",1,237]]],"78211862":[1,24615],"78217065":[0,32909],"78225596":[0,558085],"78229193":[0,57431],"78231355":[0,557180],"78243409":[1,101],"78266168":[1,261],"78274190":[0,566303],"78275321":[0,49237],"78293584":[0,557260],"78310590":[0,557311,[["DECK",1,4332]]],"78316184":[0,41751],"78348934":[2,848055],"78349103":[0,141],"78355370":[0,811127,[["GRAVE",1,164]]],"78358521":[0,843959,[["GRAVE",1,83]]],"78360952":[0,262485],"78362751":[0,557181,[["HAND",1,358]]],"78364470":[0,36],"78371393":[0,33093],"78387742":[0,557156,[["HAND",1,12296]]],"78391364":[0,573557,[["GRAVE",1,154]]],"78394032":[0,32837],"78397661":[0,446557],"7841112":[0,58199],"7841921":[0,557197,[["DECK",1,4303]]],"78420796":[0,821343],"78422252":[0,573525,[["GRAVE",1,4109]]],"78437364":[0,4],"78447174":[0,557165,[["MZONE",1,331]]],"78449284":[0,696527,[["DECK",1,149],["DECK",1,4315],["REMOVED",1,4315]]],"7845138":[0,33],"78474168":[0,279063],"78486968":[0,524428,[["DECK",1,83]]],"7850740":[0,311413],"78509901":[0,540925],"78512663":[0,133],"7852509":[0,114949],"78527720":[0,114797],"7852878":[0,261],"78534861":[0,561269],"78540593":[0,16645],"78543464":[0,42022],"78552773":[0,32845],"78564023":[0,532519],"78574395":[0,106534],"78577570":[1,0],"78579058":[0,107631],"78586116":[0,606214,[["MZONE",1,38]]],"78598237":[0,32976],"78610936":[0,16468],"78613627":[1,261],"78621186":[0,16517],"78625448":[0,532487,[["MZONE",1,330]]],"78625592":[0,327699],"78636495":[1,0],"78637313":[1,65540],"7864030":[0,581687,[["MZONE",1,154]]],"78642798":[0,639013,[["MZONE",1,272]]],"78651105":[0,261],"78658564":[1,32769],"78661338":[0,59239],"78663366":[0,36869],"78665705":[0,295102],"78679226":[0,33965],"7868571":[0,573708,[["DECK",1,225]]],"786906":[0,16468],"78693036":[0,41223],"78697395":[1,0],"78700060":[1,775],"78706415":[1,1084],"78710386":[0,557261,[["DECK",1,463]]],"78734254":[0,40998],"78744660":[0,709013],"78748366":[0,635054,[["DECK",1,197]]],"78751195":[0,573693,[["MZONE",1,309]]],"78765160":[0,254990],"78778375":[0,575773],"78783370":[1,1],"78783557":[0,573933,[["DECK",1,429]]],"78785392":[0,557134],"78789356":[0,452702],"78792195":[0,549127,[["MZONE",1,4157]]],"78794994":[0,24662],"78811937":[0,8350],"78835747":[0,49157],"78836195":[0,577621],"78845026":[0,16388],"78859567":[0,32893],"78864369":[1,16404],"78868119":[0,76],"78868776":[0,532559,[["DECK",1,4121]]],"78872731":[0,567407,[["DECK",1,241]]],"78876707":[0,581831],"78888899":[0,639093,[["MZONE",1,418]]],"7889323":[0,770181,[["REMOVED",1,333]]],"78905039":[0,49397],"78910579":[0,16532],"78910832":[0,51325],"78917791":[0,582007],"78922939":[0,524321],"78933589":[0,623660,[["HAND",1,24654]]],"78936551":[0,573524,[["GRAVE",1,289]]],"78942513":[0,575541,[["HAND",1,157],["MZONE",1,157]]],"7894706":[0,49669],"78949372":[0,640029,[["GRAVE",5,208]]],"78986941":[1,16644],"78990927":[0,573629],"79015062":[0,557294,[["DECK",1,309]]],"79016563":[0,49157],"7903368":[0,32973],"79059098":[0,524357],"79068663":[0,81941],"79072916":[0,645247,[["MZONE",1,343]]],"79080761":[0,309],"79086452":[0,786487,[["HAND",1,4227]]],"79094383":[0,835772,[["DECK",1,229],["MZONE",1,229]]],"79106360":[1,2124],"79109599":[1,191],"79126789":[0,1061],"79130389":[0,573653,[["GRAVE",1,299]]],"7913375":[0,565358],"7914843":[1,16388],"79155167":[0,540932],"79161790":[0,5],"79169622":[0,49285],"79176962":[0,41126],"79178930":[0,524549],"7917970":[0,622844,[["DECK",1,41],["HAND",1,41]]],"79185500":[0,49189],"79194594":[0,704901,[["REMOVED",1,343]]],"79205581":[0,106501],"79206750":[0,542725,[["MZONE",1,116]]],"79206925":[0,557197],"79210531":[0,557293,[["DECK",1,156]]],"7922915":[0,279167],"79229522":[0,8192],"79234734":[0,827582,[["HAND",1,4303]]],"7925734":[0,169062],"79266769":[0,180316],"79279397":[1,76],"7930346":[0,33797],"79306385":[0,0],"79323590":[1,65574],"79324191":[0,630830,[["DECK",1,97],["HAND",1,43]]],"79333300":[1,24582],"79337169":[0,8199],"79339613":[0,303551],"7934362":[0,573581,[["DECK",1,198],["MZONE",1,198]]],"7935043":[1,4],"79371769":[0,114877],"79371897":[0,98405],"79383919":[0,623365,[["MZONE",1,297]]],"79387392":[0,41087],"79400597":[0,785429,[["GRAVE",1,297],["REMOVED",1,297]]],"79402185":[0,303359],"79407975":[0,8247],"79409334":[0,4],"79415624":[0,114965],"79418153":[0,32773],"79418928":[0,565455,[["DECK",1,8294]]],"79436874":[0,573735],"79441381":[0,524390,[["HAND",1,97]]],"79444933":[0,8214],"79447365":[1,16493],"79473793":[0,25351],"79480466":[0,188437],"79491903":[0,32772],"79509511":[0,442455],"79514956":[0,524293],"79519259":[0,106750],"79523365":[0,573527,[["GRAVE",1,142]]],"79531196":[0,829566],"7953868":[0,57430],"79538761":[0,0],"79544790":[0,49237],"79552283":[0,647687,[["MZONE",1,378]]],"79555535":[0,573836,[["DECK",1,200]]],"79559912":[0,533455,[["DECK",1,174],["MZONE",1,175]]],"79561872":[0,573653],"79569173":[0,114837],"79571449":[1,1028],"79575620":[1,3],"79580323":[0,532687,[["DECK",1,4121]]],"79582540":[0,709791,[["MZONE",1,311]]],"79600447":[0,639493],"79606837":[0,140207],"79613121":[0,57495],"79621896":[0,566143],"79625003":[0,323671],"79627627":[0,51325],"79636594":[0,32844],"79649195":[1,773],"79656239":[0,49549],"79663524":[0,32892],"7969770":[0,49156],"79698395":[0,638980,[["MZONE",1,286]]],"79703905":[0,532519],"79707116":[0,65549],"79718768":[0,82065],"79724755":[0,446486],"79747096":[0,168005],"79755671":[0,967029],"79757784":[0,540829,[["MZONE",1,155]]],"79759367":[0,565],"79759861":[1,24870],"79766336":[1,16407],"79775821":[0,901239,[["GRAVE",1,377],["MZONE",1,377]]],"79777187":[0,589828],"79783880":[0,712774,[["REMOVED",1,217]]],"79785958":[0,36],"79791695":[0,565263],"79791878":[0,125119],"79794767":[0,565253],"79796561":[0,53253],"79798060":[0,261],"79814787":[0,140],"79816536":[0,140],"79844764":[0,32774],"7984540":[0,57366],"79850798":[0,40997],"79852326":[1,69],"79853073":[1,1],"79856792":[0,532535,[["GRAVE",1,4148],["MZONE",1,4148]]],"79858629":[0,566375,[["HAND",1,370]]],"79859067":[0,557829,[["MZONE",1,463]]],"79861914":[0,639111],"7986397":[0,557181],"79864860":[0,295765],"79867938":[0,559116,[["DECK",1,4228]]],"79868386":[0,33541],"79870141":[1,0],"7987191":[0,836533],"79875176":[1,8199],"79875526":[0,639093,[["GRAVE",1,147],["MZONE",1,147]]],"79890560":[0,180455],"79905468":[0,450679],"79912449":[0,573445],"799183":[0,418583],"79922118":[0,98565],"79928401":[0,41215],"79933029":[0,573660,[["DECK",1,396],["GRAVE",1,396]]],"79936051":[0,323839],"79965360":[0,639237],"79966218":[0,303230],"79967395":[0,49157],"79968632":[0,712774,[["REMOVED",1,4157]]],"79972330":[0,16389],"79979666":[1,1061],"79985120":[0,549221,[["HAND",1,149]]],"79997591":[2,5],"80015408":[0,820351,[["HAND",1,468],["MZONE",1,468]]],"80019195":[0,86036],"80032567":[0,524308],"80033124":[0,116],"80036543":[0,1031],"80040886":[0,17045],"80044027":[0,557172],"80045583":[0,8199],"80054655":[0,426101],"80071619":[0,639069],"80071763":[1,519],"80073414":[0,299095],"80075749":[0,32801],"80086070":[0,582423],"80088625":[0,4101],"80101899":[0,167949],"80102359":[0,40978],"80108118":[0,37],"80117527":[0,57350],"80141055":[0,65541],"80143954":[0,868375,[["MZONE",1,259]]],"80159717":[0,43010],"80161395":[1,8198],"80163754":[1,8454],"80168720":[1,24614],"80170678":[0,565502],"80181649":[0,622781],"80186010":[1,174],"80190753":[0,4],"80193355":[1,524517],"80196387":[0,295166],"80204957":[0,540812,[["DECK",1,17],["MZONE",1,17]]],"80208158":[0,393301],"80208225":[0,709660],"80208323":[0,426069],"80230510":[0,41013],"80233946":[1,4],"80237445":[0,639061],"80244114":[0,319575],"80250185":[0,837981,[["DECK",1,258]]],"80250319":[0,540797,[["DECK",1,209],["GRAVE",1,209]]],"80254726":[0,533319,[["MZONE",1,51]]],"8025950":[0,98372],"80275707":[0,57575],"80280737":[0,532556,[["DECK",1,4175]]],"80280944":[1,163908],"80304126":[1,0],"80312545":[0,106750],"80316585":[1,0],"80320877":[0,638991,[["DECK",1,466],["MZONE",1,466]]],"80321197":[0,5],"80326401":[0,909502],"80335817":[0,53285],"80344569":[2,133],"8034697":[1,24838],"80352158":[0,147540],"80367387":[0,40993],"80368942":[0,524380],"8038143":[0,524805,[["MZONE",1,4219]]],"8039562":[0,913470,[["MZONE",1,41]]],"80402389":[0,65676],"8041569":[0,811287,[["GRAVE",1,57]]],"80433039":[0,184503],"80441106":[1,16405],"80447641":[0,32957],"80453041":[0,565311],"80457744":[0,37],"80461466":[0,49413],"80476891":[0,5],"80485722":[0,260],"80495985":[0,141],"80513550":[0,371831],"80516007":[1,0],"80529459":[0,573869],"80532587":[0,57700],"80534031":[0,311574],"80538047":[0,557245],"80538728":[0,557057],"80549379":[0,524289,[["MZONE",1,41]]],"80551022":[0,557165],"80551130":[0,213061],"80555062":[0,524293],"80555116":[0,1],"80559548":[0,49157],"80560728":[0,90135],"80565021":[0,589949],"80566312":[0,262164],"80570228":[0,557229,[["DECK",1,4157]]],"8057630":[0,606293,[["GRAVE",1,29]]],"80577258":[0,589966,[["DECK",1,265]]],"80584548":[0,24838],"80604091":[1,65574],"80611581":[0,532655,[["DECK",1,365]]],"80621253":[0,557165,[["DECK",1,400]]],"8062132":[0,8279],"80621422":[0,647254],"80627281":[0,704597],"80630522":[0,525413,[["MZONE",1,230]]],"80635735":[0,557919,[["DECK",1,481]]],"80637190":[0,16469],"80651316":[0,524429,[["DECK",1,12366]]],"80666118":[0,33044],"80678380":[0,525095,[["HAND",1,80]]],"80681226":[0,846015,[["DECK",1,188]]],"80696379":[0,49221],"80701178":[0,557295,[["DECK",1,279]]],"80722024":[0,836095,[["MZONE",1,417]]],"80723580":[0,261],"80727036":[1,0],"80727721":[0,548950,[["GRAVE",1,34]]],"80738884":[0,574213,[["MZONE",1,405]]],"80741828":[1,4],"80744121":[0,835669],"80749819":[0,116765],"80758812":[0,106863],"80764541":[0,57606],"80769747":[0,81941],"80773359":[0,573461,[["GRAVE",1,51]]],"80776622":[0,574245],"8078366":[0,1],"80794697":[0,33829],"80796456":[0,61447],"80801743":[0,557181,[["DECK",1,304]]],"80802524":[0,540757,[["GRAVE",2,141]]],"8080257":[0,303197],"80811661":[1,0],"80831552":[0,524321],"80831721":[0,802975,[["DECK",1,70]]],"80839052":[0,33005],"8083925":[0,565358],"80843006":[0,315477],"80845034":[0,967838],"8085950":[0,41319],"80863132":[1,1025],"80870883":[0,623151,[["DECK",1,442]]],"80885284":[0,557197,[["DECK",1,141]]],"80885324":[0,33029],"80887714":[0,16644],"80887952":[0,426101],"80889750":[0,540757,[["GRAVE",1,173]]],"80893872":[0,622764],"80896940":[0,16533],"80908502":[0,8367],"8091563":[0,557173],"80921533":[1,36],"80925836":[0,40993],"80949182":[0,557077,[["GRAVE",1,303]]],"80955168":[0,16661],"80959027":[0,566663],"80965043":[0,49252],"80978111":[0,101],"80987696":[1,84],"80993256":[0,41735],"81000306":[0,16388],"81003500":[0,16724],"81005500":[0,32853],"81019803":[0,573637],"81020140":[0,524317,[["DECK",1,50]]],"81020646":[0,33573],"8102334":[0,65540],"81028112":[0,49172],"81034083":[0,32940],"81035362":[0,34828],"81038234":[0,729215],"81055000":[0,573604],"81057455":[0,640005],"81059524":[1,21],"81066751":[0,773],"81078880":[0,835639],"81096431":[0,581703],"81101309":[0,319742],"81105204":[0,557089],"81108658":[0,577557,[["MZONE",1,355]]],"81109178":[0,40999],"81119816":[0,559229,[["DECK",1,288]]],"81122844":[0,581871],"81128478":[0,24854],"81143465":[0,82181],"81146288":[0,33333],"81167171":[0,1],"81171949":[0,135189],"81172176":[1,4124],"811734":[0,528541,[["DECK",1,175],["GRAVE",1,4271]]],"81191584":[0,16532],"81192859":[0,622853],"81193865":[0,614423,[["GRAVE",1,4243]]],"81196066":[0,835839],"81197327":[0,21],"81210420":[1,32845],"81218874":[0,540758,[["GRAVE",1,4106]]],"81223446":[0,4180],"81231742":[0,1],"81237046":[0,574311],"81254059":[0,565327,[["DECK",1,62]]],"81260679":[0,639166,[["DECK",1,397]]],"81263643":[0,41142],"81269231":[0,528389],"81275020":[0,557229,[["DECK",1,8214]]],"81275309":[0,32],"81278754":[0,524420,[["MZONE",1,18]]],"8129306":[0,49253],"81306186":[0,110846],"81306586":[1,16516],"8131171":[1,262293],"81321206":[0,557156,[["HAND",1,355]]],"81325903":[1,16388],"81330115":[0,32773],"81332143":[1,32],"81336148":[0,101],"81344070":[0,827510],"81344637":[0,559149,[["DECK",1,297]]],"81354330":[0,93],"81380218":[1,4],"81383947":[1,32773],"81384993":[0,573525,[["GRAVE",1,35]]],"81385346":[1,16645],"81418467":[0,561719],"81426505":[0,590085,[["MZONE",3,4157]]],"81434470":[0,37],"81439173":[1,2060],"81443745":[0,127030],"81470373":[0,632879,[["HAND",1,51]]],"81471108":[0,606245,[["MZONE",1,4223]]],"81476402":[0,59510],"81480460":[1,49412],"81481818":[0,524288],"8148322":[0,557125],"81489939":[0,65536],"81497285":[0,557165],"81510157":[1,16644],"81519836":[0,565502],"81522098":[0,557549,[["DECK",1,439]]],"81524756":[0,573477,[["MZONE",1,278]]],"81524977":[0,73735],"8152834":[0,49508],"81549048":[0,967807],"81555617":[0,704629],"81558967":[0,557277,[["DECK",1,290]]],"81560239":[0,108],"81566151":[0,0],"81570454":[0,377021],"81571633":[0,573511,[["MZONE",1,175]]],"81587028":[0,32845],"81599449":[0,34973],"81601517":[0,17157],"81612598":[0,0],"81613061":[0,622605,[["DECK",1,351],["MZONE",1,351]]],"81615450":[0,565422,[["DECK",1,60]]],"81616639":[0,16469],"816427":[0,63551],"81650695":[0,639180,[["DECK",1,466]]],"8165596":[0,566159],"81661951":[0,639044,[["SZONE",1,41]]],"81665333":[0,132],"81670445":[0,114692],"81674782":[0,196620],"81677154":[0,559469,[["DECK",1,417]]],"81684048":[0,32894],"81696879":[0,622677],"8170654":[0,49253],"8173184":[0,557237,[["GRAVE",1,2],["HAND",1,2]]],"81743801":[0,49413],"81752019":[0,558085],"8175346":[0,140],"81755371":[0,0],"81756619":[0,786623,[["DECK",1,443]]],"81756897":[1,0],"81758313":[0,32775],"81759748":[0,49156],"81767888":[0,975062,[["GRAVE",1,349]]],"81769387":[0,32773],"81777047":[1,4],"81782101":[0,41071],"81782376":[0,1045],"81788994":[0,524289],"81791932":[0,77],"81794107":[0,573943,[["GRAVE",1,463]]],"81797573":[0,577605],"81810441":[0,606213,[["MZONE",1,156]]],"81816475":[0,262166],"81820689":[1,36],"81825063":[0,688365,[["DECK",1,47],["MZONE",1,47]]],"81843628":[1,4],"81846453":[0,49237],"81846636":[0,16533],"81863068":[1,1028],"81866673":[0,303223],"81873903":[0,524364],"81878201":[0,966774],"81881839":[0,638980,[["MZONE",1,229]]],"81896370":[0,133],"81896771":[0,53253],"81907872":[0,525413],"81913510":[0,542788,[["MZONE",1,31]]],"81914447":[0,565487,[["DECK",1,369]]],"81916745":[0,296983],"81919143":[0,49237],"8192327":[0,33077],"81927732":[0,581895],"81933259":[1,0],"81945676":[0,582063,[["DECK",1,417]]],"81945678":[0,319647],"81951640":[0,98373],"81954378":[0,16404],"81962318":[0,2060],"81965543":[0,98405],"81974607":[0,532519,[["MZONE",1,229]]],"81977953":[0,57655],"81978611":[0,901343],"81983656":[0,573525,[["MZONE",1,51]]],"81985784":[1,16404],"8198620":[0,69],"8198712":[0,0],"81992475":[0,708725,[["GRAVE",1,177]]],"81994591":[0,786590,[["DECK",1,29]]],"81997228":[0,57687],"82003859":[1,65538],"82005435":[1,8358],"8200556":[0,565486,[["DECK",1,343]]],"82012319":[2,573524],"82016179":[0,33828],"8201910":[1,4],"82035781":[1,0],"82041999":[0,573583,[["DECK",1,369]]],"82044279":[0,49925],"82045034":[0,180308],"82050203":[0,16517],"82052602":[0,524373],"82085295":[0,573695,[["DECK",1,279]]],"82090807":[0,49189],"82099401":[0,136],"82103466":[0,32871],"821049":[0,33165],"82105704":[0,557165,[["DECK",1,396]]],"82108372":[1,16],"82112494":[0,630911,[["DECK",1,154]]],"82112775":[1,188518],"82114013":[0,32868],"82116191":[1,1],"82119326":[0,884852],"82128978":[0,557159],"82134632":[0,24710],"82135803":[0,59926],"82140600":[0,545044],"82159583":[0,34341],"82162616":[0,573509],"82176812":[0,16644],"82184400":[0,53349],"82190203":[0,557261],"82197831":[0,41079],"82199284":[0,8194],"82213171":[0,4116],"82224646":[0,704597],"82243738":[0,32805],"82255872":[0,901719],"82257671":[0,49765],"82257940":[0,36877],"82260502":[1,0],"82263578":[0,16533],"8226374":[0,557156,[["HAND",1,4227]]],"82270047":[0,573575],"82286798":[0,184557],"82293134":[0,557453],"82301904":[1,10295],"82308875":[0,11382],"82315403":[0,262271],"82315772":[0,524321],"82319644":[0,261],"82321037":[0,33149],"82323997":[0,45143],"82324105":[0,8294],"82324312":[0,34849],"8233522":[0,28726],"82340056":[0,524493,[["DECK",1,4129]]],"82344137":[0,32887],"82359538":[0,573927],"82361206":[0,86037],"82361809":[0,558253,[["DECK",1,378]]],"82370493":[0,49413],"82377606":[0,548870,[["MZONE",1,1]]],"82382815":[0,773],"82385847":[0,581927],"82386016":[0,1030],"8240199":[0,583934,[["DECK",1,221]]],"82404868":[0,118],"82419869":[0,566055,[["MZONE",1,178]]],"82422049":[0,540756,[["GRAVE",1,16],["GRAVE",2,16]]],"82428674":[0,561597],"8243121":[0,835607],"82432018":[1,106497],"82434071":[0,786495,[["DECK",1,11],["DECK",1,197]]],"82452993":[1,16389],"82458280":[0,49157],"82460246":[0,573661],"82466274":[0,573839,[["DECK",1,297]]],"82482194":[1,17],"82489470":[0,41335],"82496097":[0,974934,[["MZONE",1,294]]],"82498947":[0,524293],"8251996":[1,261],"8252010":[0,819453],"82529174":[1,16404],"82542267":[1,20500],"82556058":[1,33093],"82562802":[0,649407,[["DECK",1,16531],["GRAVE",1,16531]]],"82566662":[0,17],"82570174":[0,311639],"82579942":[0,163873],"82593786":[0,294931],"82616239":[0,41038],"82627406":[0,532535,[["MZONE",1,8354]]],"82633039":[0,57350],"82633308":[0,17436],"82639107":[0,527421,[["DECK",1,31],["HAND",1,31]]],"82642348":[1,277],"8264361":[0,49373],"82661461":[0,559133],"82661630":[0,631303],"82670878":[0,101],"8267140":[0,20486],"82685480":[0,49413],"82692552":[0,32871],"82693042":[0,32909],"82693917":[0,557317],"82697249":[0,41239],"82697428":[0,590086],"82699999":[0,828023,[["MZONE",1,338]]],"82705573":[1,65541],"82706696":[0,573901],"82732705":[1,65542],"82734805":[0,133157],"82735249":[0,630927,[["DECK",1,4198]]],"82738008":[0,573684],"82738277":[0,639148,[["DECK",1,4234]]],"82744076":[0,311831],"8275702":[0,606276,[["SZONE",1,4148]]],"82760689":[0,558081],"82768499":[0,541068],"82773292":[0,557292],"82777208":[0,828535],"82782870":[0,704660],"82791472":[0,557351],"8279188":[0,114725],"82821760":[0,786487,[["GRAVE",1,21]]],"82828051":[1,4],"82832464":[0,622717],"82841979":[0,16693],"8284390":[0,49253],"82878489":[1,0],"82886276":[0,835671,[["GRAVE",1,399],["MZONE",1,399]]],"82888408":[0,101],"82896870":[0,706589],"82913020":[0,561389,[["DECK",1,83],["MZONE",1,83]]],"82933935":[0,557293],"82944432":[0,581639,[["MZONE",1,43]]],"82946847":[0,77],"82956214":[0,51476],"82956492":[0,0],"82962242":[0,639045],"82970905":[0,295775],"82971335":[0,32773],"82977464":[0,966743,[["MZONE",1,342]]],"82983267":[0,835671,[["GRAVE",1,396],["MZONE",1,396]]],"82994509":[0,85],"82997779":[0,622716],"82999629":[1,4],"83008724":[0,622767],"83011277":[1,93],"83021423":[0,49412],"83027236":[0,65549],"83032858":[0,843902],"83035296":[0,188558],"83039608":[0,950388,[["HAND",1,53]]],"83039729":[0,540853,[["GRAVE",1,4157]]],"83048208":[0,32909],"83054225":[0,565325],"83061014":[0,4],"83094004":[0,49156],"8310162":[0,16469],"83102080":[0,24838],"83104731":[1,1],"83107873":[0,697463],"83108603":[0,639012],"83116692":[0,168021],"83121692":[0,24583],"83133491":[1,4],"83135907":[0,573845,[["GRAVE",1,36]]],"83152482":[0,114732],"8315896":[0,42735],"8316565":[0,525061,[["MZONE",1,4228]]],"8316661":[0,548902,[["MZONE",1,53]]],"83190280":[0,573525,[["GRAVE",1,223]]],"83195035":[0,180293],"83199011":[0,843863,[["MZONE",1,341]]],"83203672":[0,843966,[["DECK",1,341],["GRAVE",1,341],["MZONE",1,341]]],"8321183":[0,680054,[["HAND",1,181]]],"83225447":[1,98305],"83228073":[1,261],"83232904":[0,843999],"83235263":[1,131072],"8323633":[0,69637],"83236601":[0,559245,[["DECK",1,149],["DECK",1,186]]],"83239739":[0,69],"83241722":[1,1],"8324284":[0,109335],"83257450":[0,557581,[["DECK",1,431]]],"83258273":[1,65541],"83266006":[0,180309],"83266092":[0,65540],"83269557":[0,57607],"83272895":[0,1],"83274244":[0,17],"8327462":[1,0],"83283063":[0,157719],"83286340":[0,557293,[["DECK",1,351],["MZONE",1,351]]],"83289866":[0,884757,[["MZONE",1,296]]],"83293307":[0,557261,[["DECK",1,260]]],"83293635":[0,540893],"83295594":[0,69],"83301414":[2,835797],"83303851":[0,582007,[["GRAVE",2,175]]],"83308376":[0,323735],"83315222":[0,827519,[["DECK",1,4228],["MZONE",1,4228]]],"83319154":[0,4621],"83319610":[0,647270,[["MZONE",1,88]]],"83326048":[0,33284],"83334932":[0,581823,[["DECK",1,154]]],"83340560":[0,180309],"83347294":[0,532583],"83370323":[0,1],"83392426":[0,125],"8339504":[0,41031],"83404468":[0,33436],"83407038":[0,643189,[["GRAVE",1,4],["HAND",1,4]]],"83414006":[0,893015],"83438826":[0,639237,[["MZONE",1,4218]]],"83443619":[0,836062,[["DECK",1,234]]],"83445539":[0,49254],"83446909":[1,524396],"83461421":[0,260],"83467607":[0,0],"83477829":[0,573677,[["DECK",1,254]]],"83488497":[0,557093,[["MZONE",1,378]]],"83500096":[0,566278,[["MZONE",1,2]]],"83512285":[0,57470],"83518674":[0,560238,[["DECK",1,286]]],"83519853":[0,622749,[["DECK",1,8314]]],"83528184":[0,704629],"83531441":[0,581783,[["GRAVE",1,177]]],"83533296":[0,180565],"83544697":[0,540956,[["GRAVE",2,16]]],"83546647":[0,111],"83550869":[0,569399],"83554231":[0,573597,[["DECK",1,281]]],"83555666":[1,49413],"83558891":[0,835668],"83566725":[0,835647,[["DECK",1,4315]]],"83575471":[0,622661],"83584898":[0,114693],"83589191":[0,311447],"83602069":[0,4],"83604828":[0,0],"83610035":[0,647423,[["DECK",1,377]]],"83626916":[0,233525],"83629030":[0,33],"83656563":[0,311575],"83670388":[0,770069],"83675475":[1,261],"83682209":[0,426069],"83682725":[0,16516],"83705073":[0,655365],"83711531":[0,631038],"83715234":[0,114949],"8372133":[0,319574],"83723605":[0,540741],"83725008":[0,557069],"83743222":[0,114693],"83746708":[1,0],"83747250":[0,544797,[["GRAVE",1,56]]],"83755611":[0,49493],"83764718":[1,16468],"83778600":[0,16468],"83793721":[0,692429,[["MZONE",1,155]]],"8379983":[0,573629,[["DECK",1,223]]],"83810690":[0,101],"83812099":[1,114693],"83819309":[0,32868],"83827392":[0,548887],"83828288":[0,17572],"83831356":[0,541189],"83838727":[0,33847],"8384771":[0,32773],"83866861":[0,32853],"8387138":[0,32837],"83880087":[0,811029,[["MZONE",1,4223]]],"83880473":[0,573525,[["GRAVE",1,351]]],"83887306":[1,16644],"83888009":[0,188534],"83903521":[0,16469],"83928661":[0,540676],"83957459":[0,1],"83962752":[0,98389],"83965310":[0,114725],"83968380":[1,1028],"8396952":[0,1],"83980492":[0,0],"83982270":[0,277],"83986578":[1,261],"83991690":[0,278550],"83994433":[0,49156],"83994646":[1,260],"8400623":[0,49461],"84012625":[0,802837,[["MZONE",1,163]]],"84013237":[0,8455],"84025439":[0,565343],"84031359":[0,557260],"84031736":[0,844223],"84040113":[0,32885],"84046493":[0,32772],"84054556":[0,1032564],"84055227":[0,1],"84058253":[0,51485],"84079032":[0,49157],"84080938":[1,16534],"84117021":[0,16389],"84121193":[0,426111],"84121302":[0,639245],"84124261":[0,8198],"84125619":[0,25862],"84133008":[1,150],"84136000":[0,16469],"84138874":[0,778775],"8414337":[0,524293],"84171830":[0,32805],"84173492":[1,32769],"84177693":[0,5],"84192580":[0,42019],"84206435":[0,524428,[["DECK",1,47]]],"84211599":[0,41102],"84218527":[0,704581,[["REMOVED",1,49]]],"84220251":[0,540756,[["GRAVE",1,118]]],"84224627":[0,57351],"84243274":[0,61444],"84257639":[1,4],"84257883":[0,32805],"84262395":[0,532743],"84268896":[0,590917],"84271823":[0,49413],"84274024":[0,65741],"84281045":[0,647175,[["MZONE",1,381]]],"8428836":[0,786559,[["DECK",1,204],["MZONE",1,204]]],"84288367":[0,819455,[["DECK",1,481]]],"84290642":[1,24870],"84298614":[0,82005],"84305651":[0,69],"84313685":[0,606293,[["GRAVE",1,48],["MZONE",1,48]]],"84330567":[0,559973],"84332527":[0,639349],"84335863":[0,557165],"84339249":[0,184421],"84341431":[0,557157,[["HAND",1,69]]],"84343351":[0,623429],"84361420":[0,24838],"84366728":[0,295037],"8437145":[0,802836,[["MZONE",1,187]]],"84384943":[0,32909],"84385264":[0,21],"84388461":[0,565286],"84389640":[0,81927],"84397023":[1,36],"84401683":[0,58119],"84401954":[0,573935],"84404797":[0,106646],"844056":[0,184325],"84417082":[0,41222],"84425220":[0,565759],"84428023":[0,82949],"84430165":[0,557061,[["MZONE",1,299]]],"84430950":[1,0],"84433129":[0,622637,[["DECK",1,446]]],"84433295":[0,261],"84442536":[0,541445],"84451804":[1,125],"84453939":[0,16645],"8445808":[0,5],"84462118":[0,57462],"84464389":[0,770461,[["DECK",1,258]]],"84472026":[0,544773],"84477320":[0,573661,[["DECK",1,457],["GRAVE",1,457]]],"84478195":[0,4],"84482694":[0,565326,[["DECK",2,118]]],"84488827":[0,261],"84491298":[0,261],"84504242":[0,573589],"84512726":[0,892991,[["DECK",1,491]]],"84521924":[0,557645,[["DECK",1,354]]],"84523092":[0,647470],"84530620":[0,32804],"84536654":[0,540740,[["MZONE",1,8]]],"84539520":[0,565502,[["DECK",1,4]]],"8454126":[0,557421],"84544192":[0,663639,[["REMOVED",1,4148]]],"84546257":[0,827647,[["DECK",1,299]]],"84550200":[1,0],"84550369":[0,829566,[["DECK",1,397]]],"84565800":[0,53268],"84569017":[0,131072],"84569886":[0,573701],"84592800":[0,1],"84613836":[0,589925],"84631951":[0,41071],"84635192":[0,49508],"84636823":[1,65540],"8463720":[0,98565],"84640866":[0,4124],"84650463":[0,444511],"84653834":[0,163845],"84664085":[0,573781],"84673417":[0,581687],"84673574":[0,32885],"84677654":[0,4],"84687358":[0,261],"84693918":[0,565367,[["MZONE",1,4450]]],"847217":[0,123175],"84731222":[0,558084],"84740193":[1,1],"84747429":[0,61735],"84749824":[0,839],"84755744":[0,565350,[["HAND",1,281]]],"84764038":[0,819453],"84766279":[0,581910,[["GRAVE",2,16]]],"84769941":[0,630839],"84778110":[0,698422],"847915":[0,589829,[["MZONE",1,72]]],"84792926":[0,573596,[["GRAVE",1,377]]],"84797028":[0,368830],"84808313":[0,106535],"84812868":[0,573652,[["GRAVE",1,223]]],"84813516":[0,57847],"84814897":[1,73731],"84815190":[0,50005],"84816244":[0,32836],"84824601":[1,141],"84824728":[0,51309],"8483333":[0,32853],"84834865":[1,93],"84845628":[0,57398],"84847656":[0,4],"84851250":[0,565287,[["MZONE",1,240]]],"84869738":[0,803199,[["MZONE",1,8440]]],"8487449":[0,49317],"84877802":[0,16388],"84899094":[0,320375],"84900597":[0,49292],"84903021":[0,573701,[["MZONE",1,351]]],"84905691":[0,532742],"8491308":[0,526348,[["DECK",1,277]]],"84914462":[0,1],"8491961":[0,57487],"84926738":[1,1],"84932271":[0,85],"84941194":[0,306367],"8495780":[0,57471],"84962466":[0,122887],"84965420":[0,33285],"84968490":[0,4],"84970821":[1,65536],"84976088":[0,426101],"84988419":[0,261],"85004150":[0,41222],"85008676":[0,565423,[["DECK",1,252]]],"85028288":[0,565266,[["GRAVE",1,34]]],"85032782":[0,49661],"85034450":[0,57638],"85055821":[0,573693],"8505920":[0,582525],"85059922":[0,585943],"85060248":[0,40965],"85065943":[0,688221],"85066822":[0,16469],"85080048":[0,16645],"85080444":[0,589893],"85087012":[0,41991],"85101097":[0,49413],"85101228":[0,589829],"85103922":[0,65861],"85106525":[0,32908],"85115440":[0,565390],"85119159":[0,639116],"85121942":[0,57623],"85123771":[0,320183],"8512558":[0,557156],"85136114":[0,573652,[["GRAVE",1,54],["MZONE",1,54]]],"85138716":[0,41039],"85150300":[0,106575],"85154941":[0,837725,[["DECK",1,69]]],"85166216":[1,37],"85182315":[0,307319],"85215458":[0,532515],"85216896":[0,184469],"8522996":[0,8295],"85239662":[0,32806],"85243784":[0,32837],"85250352":[0,649598,[["HAND",1,50]]],"85252081":[0,581927],"85255550":[1,33025],"85257384":[0,819287],"85277313":[0,16453],"85289965":[0,49157],"8529136":[0,16389],"85306040":[1,32769],"85310252":[0,573445,[["MZONE",1,130]]],"85313220":[0,8303],"85314178":[0,50157],"85315450":[0,311413],"85325774":[0,49268],"85327820":[0,528500,[["MZONE",1,309]]],"85346853":[0,9343],"85352446":[0,16644],"85359414":[1,82181],"85360035":[0,835997,[["DECK",1,335],["MZONE",1,335]]],"85374678":[0,566374,[["HAND",1,220]]],"85395151":[0,49829],"85399281":[0,16533],"8540055":[0,692325,[["REMOVED",1,493]]],"85401123":[0,33796],"85407683":[0,114837],"8540986":[0,565511],"85431040":[0,8270],"85442146":[0,426775],"85446833":[0,65536],"85457355":[0,49252],"85463083":[0,573445,[["MZONE",1,141]]],"85475641":[0,262261],"85482105":[0,565743,[["DECK",1,8214],["MZONE",1,255]]],"85489096":[1,524428],"85497611":[0,534782],"85505315":[0,540759,[["GRAVE",1,4106]]],"85507811":[0,49413],"85519211":[1,260],"85520170":[0,180309],"85520851":[0,40966],"85523502":[0,566119],"85528209":[0,17],"85541675":[0,599047],"85545073":[0,21],"85551711":[0,367],"85555787":[0,41279],"85562745":[1,65541],"85586937":[0,51317],"85590798":[0,98541],"8559524":[0,565422,[["HAND",1,87]]],"8559793":[0,622749,[["MZONE",2,186]]],"85602018":[1,32845],"85605684":[1,32769],"8561192":[0,1],"85636437":[0,16389],"85638822":[0,557165],"85640370":[0,17037],"85646474":[0,524381,[["DECK",1,46]]],"85651167":[0,581974,[["GRAVE",1,59]]],"85668449":[0,37],"85672957":[0,770133,[["GRAVE",1,165]]],"85673903":[0,573541],"856784":[0,33805],"85679527":[0,41071],"8567955":[0,32870],"85682655":[0,33028],"85684223":[1,37],"85687952":[0,41063],"85692042":[0,565503,[["DECK",1,306]]],"85696777":[0,573589],"85698115":[0,409695],"85704698":[0,802934,[["GRAVE",1,8214]]],"85709845":[0,21],"8571567":[0,909503,[["GRAVE",1,51]]],"85718645":[0,20500],"85742772":[1,65540],"85747929":[0,583823],"85753549":[0,41214],"85754829":[0,1],"85758066":[0,352375],"85763457":[0,33541],"85766789":[0,884959,[["SZONE",1,4148]]],"8576764":[0,49269],"85771019":[0,34909],"85775486":[0,549046,[["GRAVE",1,19],["HAND",1,19]]],"85787173":[0,557277],"85800949":[0,20500],"85802526":[1,32773],"85808813":[0,811095,[["GRAVE",1,329],["MZONE",1,329]]],"8581705":[1,581637],"85821180":[0,8302],"85827713":[0,589825],"85839825":[0,24838],"85840608":[0,581758],"85847157":[0,32869],"85852291":[1,1060],"85854214":[0,17173],"85862791":[0,33797],"85876417":[0,260],"85888377":[0,581],"85893201":[0,114949],"85899505":[0,180501],"85908279":[0,0],"85909450":[0,557061],"85914562":[0,32877],"8593259":[0,557132,[["DECK",1,12296]]],"8594079":[0,524289],"85967160":[0,32773],"85969517":[0,573693,[["DECK",1,319],["GRAVE",1,319]]],"85970321":[0,566439,[["MZONE",1,179]]],"85976588":[0,622765],"85991529":[0,533439,[["DECK",1,210],["GRAVE",1,210]]],"86013171":[0,714854,[["HAND",1,210],["REMOVED",3,210]]],"86016245":[0,66613],"8602351":[0,49293],"86028783":[0,319671],"86038337":[0,41047],"86039057":[0,295029],"86049351":[0,524293,[["MZONE",1,4228]]],"86060749":[0,8711],"86062400":[0,2069],"86066372":[0,155927],"8608979":[0,82045],"86098176":[0,32989],"86099788":[1,260],"86100785":[1,33025],"8611007":[0,559276,[["DECK",1,57]]],"86111442":[0,836093,[["DECK",1,420],["MZONE",1,420]]],"86120751":[0,24751],"86124104":[0,16677],"86132414":[0,385087],"86133013":[0,180316],"86137485":[0,17],"86148577":[0,32876],"86154370":[0,41303],"86157908":[0,573461,[["GRAVE",1,159],["MZONE",1,159]]],"86164529":[1,0],"86165817":[0,557316],"86170989":[0,18524],"86174055":[0,16469],"8617563":[0,630927,[["DECK",1,149],["DECK",1,186]]],"86188410":[0,0],"86196216":[0,540756,[["GRAVE",1,186]]],"86197239":[0,811127,[["GRAVE",2,11]]],"86198326":[1,0],"86209650":[0,21],"86221741":[0,565255],"86223870":[0,16388],"86229493":[0,277],"86238081":[0,41231],"86239173":[0,32829],"86240887":[0,20],"86271510":[0,32772],"86274272":[0,680007,[["REMOVED",1,4277],["REMOVED",1,8373]]],"86277379":[0,559229,[["DECK",1,16],["HAND",1,16]]],"86282581":[0,16469],"8628798":[1,131076],"86289475":[0,188791],"86304179":[0,49476],"86308219":[0,16655],"86310763":[0,639485],"86318356":[1,4],"86319972":[0,974935,[["REMOVED",1,244]]],"86321248":[0,5],"86325573":[0,704532,[["MZONE",1,4228]]],"86327225":[1,21],"8632967":[0,65536],"86331741":[0,582231],"8633261":[0,557165,[["DECK",1,446]]],"8634636":[1,16516],"86346363":[0,49269],"86346643":[0,40982],"86361354":[0,41254],"86377375":[0,42158],"86379342":[0,311927],"863795":[0,573524],"86395581":[0,41199],"86396750":[0,565271,[["GRAVE",1,181]]],"86401517":[0,41198],"8643186":[0,573589],"86442081":[0,277],"86445415":[1,140],"86449372":[0,819221],"86466163":[0,557060],"86469231":[0,51261],"86474024":[0,773],"86483512":[0,575612,[["DECK",1,334]]],"86489182":[0,16549],"8649148":[0,24838],"86509711":[0,107383],"86516889":[0,16388],"86520461":[0,295070],"86527709":[0,508989],"86532744":[0,155911],"8653757":[0,589965],"86541496":[0,8366],"86547356":[0,843999,[["GRAVE",1,11]]],"86553594":[0,839831,[["GRAVE",1,420],["MZONE",1,420]]],"86555018":[0,524381,[["DECK",1,112]]],"86559484":[0,41087],"86578200":[0,639109,[["MZONE",1,4332]]],"86585274":[0,582006,[["HAND",3,4206]]],"8660395":[0,647575,[["SZONE",1,336]]],"86605184":[0,426071],"86605515":[0,52],"86607583":[0,622679],"86613346":[0,319735],"8662794":[0,524685],"86643777":[0,49188],"86676862":[0,1],"86682165":[0,299093],"86686671":[0,49309],"86690572":[0,795575,[["HAND",1,57]]],"86742443":[0,32805],"86750474":[0,557125],"86758746":[0,819318],"86758915":[0,827646,[["DECK",1,279]]],"86762958":[0,895135,[["DECK",1,458]]],"86767655":[1,32769],"86778566":[0,16389],"86780027":[0,65556],"86784733":[0,311316],"86801871":[1,69],"86804246":[0,53],"86805855":[1,20501],"86809440":[0,557213],"86821010":[0,81949],"86825114":[0,688213],"86825483":[0,65536],"86827882":[0,540677],"86840720":[0,548966],"86848580":[0,41478],"86852702":[0,565422,[["HAND",1,54]]],"86868952":[0,548903,[["MZONE",1,136]]],"86871614":[1,69],"8687195":[1,16389],"86885905":[0,524357],"86889202":[0,106543],"8690387":[0,577909],"86915847":[0,49156],"8692301":[0,0],"86926989":[0,180293],"86937530":[0,49292],"86938484":[0,819316],"86943389":[0,835733,[["GRAVE",1,8214]]],"86952477":[0,1],"86962245":[0,909687,[["GRAVE",1,281],["GRAVE",3,281]]],"8696773":[0,540693,[["GRAVE",1,4221]]],"86976918":[0,837727,[["DECK",1,8214],["GRAVE",1,8214]]],"8698851":[0,524549],"86988864":[1,9223],"86993168":[0,32871],"86997073":[0,557156,[["HAND",1,24595]]],"86999951":[0,32773],"87003671":[0,557309],"8700633":[0,32885],"87008374":[0,81957],"87010442":[1,37],"87025064":[0,49236],"87043568":[0,122919],"87046457":[0,98325],"87047074":[0,606213],"87047161":[0,140],"87052196":[0,557183,[["DECK",1,300]]],"87054946":[0,524289],"8706701":[0,319671],"87074380":[0,311637],"87091930":[0,639261],"87102774":[0,32807],"87106146":[0,16469],"87112784":[0,557196,[["DECK",1,239]]],"87116749":[0,32869],"87116928":[0,8192],"87118301":[0,540756,[["GRAVE",1,181]]],"87126721":[0,173107],"87148330":[0,1030],"87170768":[0,101],"87182127":[0,557149,[["DECK",1,7]]],"87188910":[0,58663],"8719957":[0,606213],"87209160":[0,43134],"87210505":[1,8318],"87240371":[0,33092],"87246309":[0,706709],"87255382":[0,565350,[["HAND",1,118]]],"87257460":[0,122991],"87259077":[0,53],"87259933":[0,647375,[["DECK",1,4148]]],"87263576":[0,33125],"8728498":[2,582006],"87288189":[0,20485],"87292536":[0,540820,[["GRAVE",1,4109]]],"87294988":[0,77],"8730435":[0,540813],"87313164":[0,140039],"87319876":[0,32769],"87321742":[0,573557,[["GRAVE",1,186]]],"87327776":[0,581855,[["DECK",1,281]]],"87340664":[1,5],"87347365":[0,32973],"87350908":[0,4],"8736823":[0,442453],"87390067":[0,532515],"87390798":[0,540677,[["MZONE",1,4332]]],"87430304":[0,524321],"87430998":[1,4],"87451661":[0,33109],"87460579":[0,557893],"87462901":[0,32869],"87468732":[0,49477],"87473172":[1,5],"87475570":[0,532622],"87481592":[0,575493],"87483942":[0,524404],"87497553":[0,558084],"87498729":[0,893055],"87514539":[0,24614],"87523462":[1,21],"87526784":[0,77],"87532344":[0,761975],"87535691":[0,573525,[["GRAVE",1,154]]],"87557188":[1,4],"875572":[0,557125],"87564935":[0,81989],"87567063":[0,49157],"87571563":[0,114900],"87588741":[0,524309],"87602890":[0,16645],"87607094":[0,524807],"87608852":[0,532558],"87609391":[0,606349,[["DECK",1,149]]],"87614611":[0,1031],"87621407":[1,1028],"87622767":[0,16534],"87624166":[0,33028],"876330":[0,606261,[["GRAVE",1,41],["MZONE",1,41]]],"8763963":[0,49156],"87639778":[0,589981],"87640391":[0,32885],"87649699":[0,9223],"87669904":[0,557156],"87676171":[0,567383,[["GRAVE",1,420]]],"87685879":[0,49157],"87742943":[0,33028],"87746184":[0,823549],"87750925":[0,49405],"87751584":[1,33028],"8775395":[0,893087,[["DECK",1,297],["GRAVE",1,297],["MZONE",1,297]]],"87756343":[1,8229],"87758525":[0,33821],"87765315":[0,524365],"87769556":[0,98305],"87772572":[0,68],"87774234":[1,109],"87778106":[0,524472],"8778267":[0,57415],"87798440":[0,82245],"87800375":[0,819423,[["DECK",1,4218]]],"87804365":[0,573532],"87804747":[0,33029],"87814728":[0,559215,[["DECK",1,233]]],"87818869":[0,573765,[["MZONE",1,127]]],"87819421":[0,540820,[["GRAVE",1,165],["GRAVE",1,8]]],"87835759":[0,59519],"87836938":[0,1045],"87837090":[0,49413],"87844926":[0,65537],"8785161":[0,532599],"87871125":[0,557237,[["GRAVE",1,281]]],"87880531":[1,16391],"87890143":[0,524429,[["DECK",1,115]]],"87897777":[0,622797,[["MZONE",1,381]]],"87902575":[0,53253],"87910978":[1,16390],"87911394":[0,8199],"87917187":[0,303358],"87931906":[0,557132],"8794055":[0,848063,[["DECK",1,394]]],"8794435":[1,0],"87955518":[0,819991,[["MZONE",1,406]]],"87973893":[0,606213],"87978805":[0,0],"87985506":[0,557164],"87988305":[0,319735],"87990236":[0,565286],"879958":[0,352279],"87997872":[1,111],"88000953":[0,57622],"88001391":[0,32837],"88021907":[0,567335],"8802510":[0,557193,[["DECK",1,193]]],"88032368":[0,24582],"88032456":[0,114773],"88033975":[0,1],"88039509":[0,34829],"8805651":[0,557269,[["GRAVE",1,312]]],"8806072":[0,1],"88069166":[0,639012,[["MZONE",1,75]]],"88069597":[0,630901],"88071625":[0,16405],"88078306":[0,761886],"88083109":[0,573605,[["MZONE",1,380]]],"88086137":[0,66309],"88089103":[1,540692],"8809344":[0,57399],"88093706":[0,23],"88095331":[0,524365,[["DECK",1,24654]]],"88106656":[0,532499,[["GRAVE",1,380]]],"88120966":[0,57607],"88123329":[0,563212,[["DECK",1,181]]],"88124568":[0,557181],"88132637":[1,1],"88139289":[0,192599],"8814959":[0,33],"88170262":[0,41175],"88176533":[0,819581,[["DECK",1,287]]],"88177324":[0,40967],"88190453":[0,16],"88190790":[0,90119],"88197162":[0,41991],"88204302":[0,803031,[["GRAVE",1,8214]]],"8820526":[0,295061],"88205593":[0,524429],"88210105":[0,843902,[["DECK",1,24],["GRAVE",1,24],["HAND",1,24]]],"88225269":[0,828031,[["MZONE",1,4167]]],"8822710":[0,33],"88232397":[0,565406],"88234365":[0,573494,[["GRAVE",1,239]]],"88234821":[0,570135,[["GRAVE",1,41]]],"88236094":[1,16405],"88240808":[1,20501],"88240999":[0,717095,[["MZONE",1,180]]],"88241506":[0,32893],"88264978":[2,41077],"88279736":[1,65573],"88283496":[0,133],"88284599":[0,41087],"88289295":[0,16407],"88301393":[0,585783],"88301833":[0,114837],"88305705":[0,4101],"88305978":[0,311383],"88307361":[0,58223],"88316955":[0,573773],"88332693":[0,827518,[["HAND",1,4175]]],"88341502":[0,16405],"88346805":[0,98629],"88358139":[0,524389],"88361177":[0,524289],"8836329":[0,58023],"88369727":[0,16404],"8837932":[0,606293,[["MZONE",1,227]]],"88392300":[0,57382],"88406570":[0,557140,[["GRAVE",1,252]]],"88409165":[0,57398],"88412339":[0,565327,[["DECK",1,4332]]],"88413677":[0,573589,[["GRAVE",1,309],["GRAVE",1,310]]],"8841431":[0,819677],"8842266":[1,4],"8843569":[0,33799],"88438982":[0,0],"88453933":[0,559356,[["DECK",1,307]]],"88472456":[1,0],"88477149":[0,295030],"88482761":[0,807031,[["GRAVE",1,8214],["HAND",1,8214]]],"88494120":[0,16389],"88494899":[0,33],"885016":[0,442645],"88504133":[0,581719],"88513608":[0,1031],"8852158":[0,573588,[["GRAVE",1,157]]],"88540324":[0,540676],"88544390":[0,819319,[["HAND",1,4315]]],"88552992":[0,557060,[["MZONE",1,112]]],"88554436":[0,311644],"88559132":[0,37],"88570003":[0,41342],"88581108":[0,40966],"88610708":[0,16389],"88616795":[0,16388],"88617904":[0,575580,[["MZONE",1,131]]],"88619463":[1,8997],"88643579":[0,51204],"88650530":[0,16644],"88654892":[0,41039],"88667504":[0,377119],"88671720":[0,16468],"88685329":[0,42038],"88686573":[0,524397,[["DECK",1,120]]],"8868767":[0,4116],"88693151":[0,803062,[["GRAVE",1,251]]],"88695895":[0,835615],"88696724":[1,73847],"88722973":[0,565455],"88724332":[0,12],"88728507":[0,819391],"8873112":[0,74087],"88733579":[1,9],"88753594":[0,442391],"88753985":[1,294996],"88754763":[0,41991],"88757791":[0,573477],"8875971":[0,524388,[["HAND",1,134]]],"88760522":[0,557196],"88774734":[0,163957],"88789641":[1,8226],"88820235":[0,16],"88836438":[0,569470,[["DECK",1,341],["GRAVE",1,377]]],"88845345":[0,147605],"88851326":[0,82357],"88875132":[0,49238],"88890658":[0,49772],"88901771":[0,811134],"88901994":[0,311380],"88917691":[0,565391],"88919365":[0,639173,[["MZONE",1,381]]],"88923963":[0,557125],"88926295":[0,574197,[["MZONE",1,58]]],"88928798":[0,773],"88931417":[0,106502],"88935103":[0,540797,[["MZONE",1,153]]],"88940154":[0,835863,[["MZONE",1,136]]],"88942504":[0,581639,[["MZONE",1,109]]],"88958576":[0,49],"88962829":[0,704693],"88975532":[1,1],"88989706":[1,17263],"88996322":[0,565359,[["DECK",1,4121]]],"89015998":[0,53253],"89016236":[0,558189,[["MZONE",1,406]]],"89019964":[0,573525,[["GRAVE",1,304]]],"89023486":[0,844030],"89027418":[0,123479],"8903700":[0,1],"89040386":[0,524565,[["GRAVE",5,51]]],"89041555":[1,261],"89055154":[0,32909],"89058026":[0,753757,[["GRAVE",1,12296]]],"89086566":[0,260],"89086647":[0,100357],"89091772":[0,524388,[["HAND",1,154]]],"8910240":[0,37],"8910971":[0,32801],"89111398":[1,260],"89112729":[1,0],"89113320":[0,557348],"89127526":[0,24614],"89132148":[0,647343],"8915275":[0,573693],"89172051":[0,639333,[["MZONE",1,41],["SZONE",1,41]]],"89176044":[0,844191,[["DECK",1,243],["DECK",1,70]]],"89181134":[0,32836],"89181369":[0,20564],"89185742":[0,41070],"89190953":[0,528501],"89194033":[1,196609],"89194103":[0,33061],"89208725":[0,140],"89211486":[0,24838],"89222931":[0,0],"89226534":[0,835670,[["GRAVE",1,303]]],"89235196":[0,8294],"89238128":[0,49159],"89252153":[0,819253],"89252157":[0,295030],"89258225":[1,16390],"89258906":[0,524365],"89264428":[0,581655],"89310929":[0,49317],"89312388":[0,40970],"89320376":[0,614422,[["GRAVE",1,260]]],"89326990":[0,16468],"89328238":[0,427061],"89333528":[0,4],"89355716":[0,606326],"89357740":[0,237670],"89362180":[0,85],"89392810":[0,573853],"89397517":[0,700542],"89399912":[0,41215],"89405199":[1,98309],"89423971":[0,586039],"89448140":[0,82005],"89450409":[0,557133],"89462956":[0,1028],"89463537":[0,581814,[["GRAVE",1,180]]],"89474727":[0,188503],"89477759":[0,41303],"89484053":[0,836735,[["GRAVE",5,281]]],"89493368":[0,57471],"8949584":[0,524367,[["DECK",1,12296]]],"8951260":[1,65569],"89516305":[0,122887],"89521713":[0,573605],"89529919":[0,8],"8953369":[0,578101,[["MZONE",1,393]]],"89538537":[0,581783,[["GRAVE",1,259]]],"89544521":[0,573772,[["DECK",1,171]]],"89547299":[0,32774],"8955148":[0,312340],"89552119":[0,303223],"89558743":[0,37036],"89563150":[0,773],"89567993":[1,9],"89569453":[0,4100],"89571015":[0,0],"89594399":[0,557157],"89604813":[0,33365],"89609515":[0,524288],"89617515":[0,314398],"89621922":[0,0],"89628781":[1,65540],"8963089":[0,41623],"89642993":[0,41991],"8964854":[1,81989],"89662401":[0,647271],"89662736":[0,565287],"8967776":[0,32885],"89693655":[0,33164],"89698120":[1,0],"89707961":[0,32877],"89718302":[1,32772],"89719143":[0,16389],"8972398":[0,180477],"89731911":[1,117],"89732524":[0,140],"89739383":[0,557196,[["DECK",1,4206]]],"897409":[0,628813],"89743495":[0,57462],"89753095":[0,32940],"89770167":[0,565267,[["GRAVE",1,57]]],"89771220":[0,299132],"89774530":[0,116],"89776023":[0,557180],"8978197":[0,8366],"89785779":[0,909495],"89789152":[0,573445,[["MZONE",1,123]]],"89792713":[0,16644],"89801755":[1,2094],"89809665":[0,508021],"89810518":[0,24614],"89812483":[0,41086],"89813287":[0,557213,[["DECK",1,320]]],"89818984":[0,525413],"89824842":[0,311575],"89839552":[0,295071],"89851827":[0,180309],"89856523":[0,524301,[["DECK",1,124]]],"89870349":[0,49286],"89875646":[0,524508,[["DECK",1,258]]],"89882100":[0,82180],"89883517":[0,49189],"89893715":[0,526365,[["DECK",2,57]]],"89899996":[0,524388,[["HAND",1,49160],["MZONE",1,49160]]],"89907227":[0,32837],"89914395":[0,540677,[["MZONE",1,75]]],"89928517":[0,35948],"899287":[0,123310],"89932017":[0,426205],"89948817":[0,557405,[["DECK",1,34]]],"89974735":[0,32821],"89974904":[0,16468],"89997728":[1,524428],"90000652":[0,557181],"9000988":[0,49157],"90011152":[0,581751,[["GRAVE",1,15],["HAND",1,15]]],"90011273":[0,573645,[["DECK",1,258],["DECK",1,271]]],"90019393":[0,532558,[["DECK",1,4167]]],"90020065":[1,263],"90020780":[0,173141],"90027012":[0,32908],"90036274":[0,582215,[["MZONE",1,8214]]],"90050480":[0,261],"90075978":[0,33869],"900787":[0,8211],"90091224":[0,57671],"90098000":[0,303359],"90098780":[0,581750,[["GRAVE",1,109],["MZONE",1,109]]],"90122655":[0,0],"90126061":[0,49173],"9012916":[0,57350],"90135989":[0,98305],"90140980":[1,0],"90147755":[1,8206],"90156158":[0,540822,[["GRAVE",2,83]]],"90161770":[0,573565],"90162951":[0,41223],"90164606":[0,843991,[["GRAVE",1,402]]],"90173539":[0,819295,[["DECK",1,282]]],"90176467":[0,565486],"90179822":[0,844407],"90200789":[0,542812,[["MZONE",1,43]]],"90207654":[0,561261,[["DECK",1,66]]],"90219263":[1,109],"90238142":[0,565375,[["DECK",1,100],["HAND",1,100]]],"90239723":[0,548982,[["GRAVE",1,38],["HAND",1,38]]],"90241276":[0,639197,[["DECK",1,412]]],"9024198":[0,557149],"9024367":[0,5],"90243945":[0,10303],"90246973":[0,118804],"90247311":[0,581926],"90263923":[0,16388],"90276649":[0,557311,[["DECK",1,155]]],"9028399":[0,34925],"90290572":[0,59807],"90299015":[0,829631,[["DECK",1,142]]],"9030160":[0,98309],"90303176":[0,37],"90303227":[0,45111],"90307498":[0,32877],"90307777":[0,557197,[["DECK",1,180]]],"90311614":[0,1],"90312154":[0,123422],"90315086":[0,821439],"9032529":[0,36],"90330453":[1,260],"90337190":[1,1],"90351981":[0,270519],"90359458":[0,32780],"90361010":[0,606381,[["DECK",1,154],["MZONE",1,154]]],"90361289":[0,49261],"90365482":[0,49157],"90374791":[0,90295],"90384300":[0,42022],"90386276":[0,770164],"90397998":[0,573703,[["MZONE",1,4157]]],"90407382":[1,81940],"90411554":[0,57599],"904185":[0,41030],"90432163":[0,835743,[["DECK",1,4315]]],"90434657":[0,557829],"90434926":[0,68631],"90440725":[0,32837],"90444325":[0,557293,[["DECK",1,312]]],"90448279":[0,43055],"90452877":[0,577812,[["MZONE",1,210]]],"90464188":[0,81924],"90465153":[0,655445],"90470931":[0,24583],"9047460":[0,827479],"90488465":[0,180341],"90500169":[0,540756],"90502999":[1,65540],"90506641":[0,4237],"90508760":[0,37],"90512490":[0,49301],"90519313":[0,114692],"9053187":[0,0],"90555947":[0,25383],"90557975":[0,8198],"9056100":[0,36],"90576781":[0,540677,[["MZONE",1,60]]],"90579153":[0,573717,[["GRAVE",1,49160]]],"90583279":[0,50237],"90587641":[0,623189],"90590303":[0,40965],"90592429":[0,606349,[["DECK",1,48]]],"9059700":[0,525093,[["MZONE",1,11]]],"90615639":[0,32844],"90616316":[0,526447,[["DECK",1,53],["HAND",1,53]]],"9061682":[0,50292],"90640901":[0,261],"90642597":[0,57623],"9064354":[0,107558],"90654356":[0,133],"90659259":[0,573548,[["DECK",1,38]]],"90660762":[1,0],"90664684":[0,778559],"90664857":[0,61463],"90669991":[1,261],"90673288":[0,557213,[["DECK",1,277]]],"90673413":[0,540757,[["GRAVE",1,84]]],"90681088":[0,884989,[["DECK",1,129]]],"9069157":[0,827583,[["DECK",1,22]]],"9070454":[0,168821],"90711610":[0,819454,[["DECK",1,172],["GRAVE",1,172],["HAND",1,172]]],"90724272":[0,303223],"90726340":[0,57430],"90727556":[0,786519],"90728287":[0,840278,[["GRAVE",1,462]]],"90740329":[1,16389],"90743290":[0,524289],"9074847":[1,229],"9076207":[1,82180],"90764871":[0,565438,[["DECK",1,69]]],"90764875":[0,32871],"90788081":[0,49156],"90790253":[1,32773],"90807199":[0,50534],"90809975":[0,779263,[["DECK",1,18]]],"90810762":[1,1],"90812044":[0,49221],"90814668":[0,41046],"90829280":[0,164093],"90835938":[0,53541],"90844184":[1,0],"90846359":[1,65540],"90861137":[0,115189],"90873992":[1,260],"90875418":[0,626925,[["DECK",1,480],["DECK",1,486]]],"90880453":[0,65541],"90884403":[0,32837],"90885155":[0,524293],"90887783":[0,172],"9091064":[0,565487,[["DECK",1,405]]],"90925163":[1,32773],"90928333":[1,16532],"90934570":[0,544900,[["MZONE",1,10]]],"90939874":[0,557389],"90946420":[0,835670,[["MZONE",1,172]]],"90951921":[0,577694,[["GRAVE",1,112]]],"90953320":[0,1029],"90957527":[0,532575,[["DECK",2,4121]]],"90960358":[1,8245],"90965652":[0,835742,[["DECK",1,235]]],"90969892":[0,32972],"9097866":[0,311415],"90980792":[1,16388],"91002901":[0,557214],"91011603":[0,557293,[["DECK",1,20546]]],"91019775":[0,311639],"91020571":[0,41070],"91025875":[0,163957],"91027843":[0,589845,[["GRAVE",1,299]]],"9102835":[0,116820],"91034681":[0,557077],"9106362":[0,32769],"91070115":[0,581895],"91073013":[0,582119,[["MZONE",1,405]]],"9107531":[0,32877],"91078716":[0,8967],"91098230":[0,573812],"9109991":[0,16389],"91107093":[0,65541],"91110378":[0,525413],"91123920":[1,0],"91133740":[0,16644],"9113513":[0,557181],"91135480":[0,33285],"91140491":[0,41047],"91148083":[0,573445,[["MZONE",1,75]]],"91152455":[0,41038],"91182675":[0,581967,[["DECK",1,269]]],"911883":[0,77],"91188343":[0,524428,[["DECK",1,68]]],"91215724":[0,565327],"91222209":[0,581887,[["DECK",1,395],["GRAVE",1,395]]],"91228233":[0,33949],"91231901":[0,805023,[["DECK",1,12]]],"91237821":[0,524316,[["DECK",1,476]]],"91250514":[0,5141],"91258852":[0,557197,[["DECK",1,238],["DECK",1,8430]]],"91262474":[0,172151],"9126351":[0,567343],"91269402":[0,32909],"91272072":[0,557205],"91279700":[0,565391,[["DECK",1,101]]],"91283212":[0,581671],"91284003":[0,753733,[["REMOVED",1,449]]],"91286284":[0,557172],"91299846":[0,761935,[["DECK",1,265]]],"91300233":[0,704717,[["DECK",1,368],["REMOVED",1,368]]],"91323605":[0,32845],"91336701":[0,57607],"91337277":[0,8198],"91345518":[1,8198],"91349449":[0,184359],"91350799":[0,577629,[["DECK",1,113]]],"91351370":[0,589964,[["DECK",1,51]]],"91392974":[0,557133,[["DECK",1,20488]]],"91397409":[0,557133,[["DECK",1,90]]],"91405870":[0,573524,[["GRAVE",1,276]]],"91407982":[0,622729],"91420202":[0,581791,[["GRAVE",1,262]]],"91420254":[0,557061],"91422370":[0,532590,[["HAND",1,88]]],"91434208":[0,623005],"91434602":[0,585783],"91438674":[0,622639],"91438994":[0,21],"91444835":[0,573780],"91449144":[0,566294,[["GRAVE",2,16]]],"91449532":[0,557156,[["HAND",1,159]]],"9145181":[0,16644],"91468551":[0,65556],"91479482":[0,123007],"91482773":[0,32869],"91499077":[0,581639,[["MZONE",1,84]]],"91500017":[0,295068],"91501248":[0,34212],"91505214":[0,32885],"91509824":[0,442966],"91512835":[1,41063],"91530236":[0,631022],"91534476":[0,188598],"91554542":[0,16],"91557476":[0,540997],"91559748":[1,5],"9156135":[1,16461],"91575236":[0,428125],"91580102":[0,16389],"91584698":[0,41182],"91588074":[0,37],"91592030":[0,16468],"91595718":[1,0],"91596726":[0,8226],"91597389":[0,81940],"91598270":[0,557197,[["DECK",1,354]]],"91607976":[0,40967],"9161357":[0,647191,[["GRAVE",1,72]]],"91623717":[0,5],"91642007":[0,639221,[["GRAVE",1,319],["SZONE",1,319]]],"91646304":[0,557109],"91650245":[0,557172],"91654806":[0,109687],"91662792":[0,524381,[["DECK",1,16]]],"91663373":[0,33],"91665064":[0,16388],"91668078":[0,135189],"91668401":[0,608533],"91677585":[0,16389],"91691605":[0,557156,[["HAND",1,49160]]],"91697229":[0,557093],"91703676":[0,835860],"91706817":[0,311871],"91711547":[0,21],"91712985":[0,32781],"91714772":[0,960767],"91718579":[0,540677],"91740879":[0,98309],"91742238":[0,430164],"91749600":[0,696438,[["HAND",1,308]]],"91754175":[0,34877],"9175957":[0,844030,[["DECK",1,341]]],"917796":[0,557060,[["MZONE",1,84]]],"91781484":[0,573445,[["MZONE",1,4271]]],"91781589":[1,1],"91782219":[1,0],"91798373":[0,100],"91800273":[0,139327],"91810826":[0,32877],"91812341":[0,541068],"91818544":[0,51301],"91819979":[0,262293],"91822647":[0,540765,[["DECK",1,16],["GRAVE",2,16]]],"91831066":[0,606293],"91842653":[1,8231],"91862578":[1,32],"91864689":[0,557156,[["HAND",1,342]]],"91869203":[1,8198],"91870448":[0,106531],"91880660":[0,32957],"91895091":[0,122967],"91903221":[0,525373],"9190563":[0,57430],"91907707":[0,540805],"91932350":[1,4],"91946859":[0,630887,[["HAND",1,8339]]],"91949988":[0,0],"91951471":[0,573444,[["MZONE",1,405]]],"91953000":[0,559261,[["DECK",1,299]]],"91957038":[0,98343],"91969909":[0,118788],"91985515":[0,8350],"91989718":[0,8302],"91998119":[1,24886],"92001300":[0,65573],"92003832":[0,557157],"92015800":[0,49172],"9201964":[0,532499,[["GRAVE",1,49160]]],"92034192":[0,557309,[["DECK",1,220],["GRAVE",1,220]]],"92035412":[0,589901,[["DECK",1,48]]],"92039899":[0,540757,[["GRAVE",1,69]]],"92043888":[0,557069],"92053608":[0,557196,[["DECK",1,205]]],"9205573":[0,558165,[["GRAVE",1,339],["MZONE",1,339]]],"92058902":[0,98381],"92065772":[0,4],"92067220":[0,311548],"92079625":[0,579605],"92080692":[0,789],"92084010":[1,0],"92092092":[0,69],"92099232":[0,32836],"92107604":[0,574525,[["GRAVE",1,383]]],"92110878":[0,32909],"9212051":[0,901335,[["GRAVE",1,238]]],"92133240":[0,630879,[["DECK",1,371],["GRAVE",1,371]]],"9213491":[0,53356],"92142169":[0,16421],"92170894":[0,557196,[["DECK",1,159]]],"92171126":[0,562415,[["DECK",1,468],["DECK",3,468]]],"92182447":[0,524293],"92200612":[0,49284],"92204263":[0,573477,[["MZONE",1,268]]],"92219931":[0,2],"92221402":[0,311743],"92223430":[0,32807],"92223641":[0,65558],"92246806":[0,557221,[["HAND",1,179]]],"92248362":[0,559229,[["DECK",1,459]]],"92266279":[0,622735,[["DECK",1,201]]],"92269002":[0,532700,[["DECK",1,333]]],"92300891":[0,32769],"92327802":[0,57351],"92332424":[0,565679,[["DECK",1,199]]],"92341815":[0,114692],"92345028":[0,557172],"92346415":[0,16388],"92353449":[0,565422,[["DECK",1,59]]],"92359409":[0,41765],"923596":[0,524428,[["DECK",1,114]]],"92361635":[0,573781],"92362073":[0,835615,[["MZONE",1,72]]],"92365601":[0,540740],"9236985":[0,524388],"92373006":[0,548975,[["DECK",1,4121],["MZONE",1,4121]]],"92377303":[1,8431],"92379223":[0,688397,[["MZONE",1,4418]]],"9238125":[0,582775,[["MZONE",1,386]]],"92385016":[0,582575,[["DECK",1,383]]],"92394653":[1,106629],"92408984":[1,90919],"92411493":[0,761957,[["HAND",1,265]]],"92418590":[0,827478,[["GRAVE",1,4227]]],"92422871":[0,33399],"92428405":[0,827519],"92435533":[0,32797],"92447211":[0,43068],"92450185":[0,124],"92472273":[0,639341],"92481084":[0,0],"92487128":[0,623053,[["DECK",1,448]]],"92501449":[0,807007],"92510265":[0,186517],"92512625":[0,66311],"9251497":[0,115100],"92517928":[0,10255],"92518817":[0,41062],"92519087":[0,436311],"92530005":[0,821629,[["DECK",1,198],["MZONE",1,198]]],"92534075":[0,622749],"92536468":[0,357],"92559258":[0,41071],"92562411":[0,73799],"92565383":[0,320447],"92572371":[0,827510],"92586237":[0,567550,[["DECK",1,136],["GRAVE",1,136],["HAND",1,136]]],"92595545":[0,261],"92595643":[0,36],"92595825":[0,49237],"92597893":[0,49285],"92607427":[0,311447],"9260791":[0,843894,[["MZONE",1,4219]]],"92609670":[0,565367,[["MZONE",1,4207]]],"92610868":[0,557157],"92644052":[0,692397],"9264485":[1,524292],"92650018":[0,639495],"92650749":[0,766430],"92652813":[0,557229],"92661479":[0,41479],"92676637":[0,1045],"9267769":[0,1],"92693205":[0,524549,[["MZONE",1,114]]],"92714517":[0,835838],"92719314":[0,57463],"92720564":[0,557057],"92723496":[0,41070],"9272381":[0,664351],"92729410":[0,78],"92731385":[0,575741],"92736188":[1,16388],"92744676":[0,57703],"92746535":[0,557453],"9275482":[0,168997],"92755808":[1,1],"92767273":[0,573445,[["MZONE",1,159]]],"92770064":[0,565647,[["DECK",1,8536]]],"92773018":[0,123143],"92781606":[0,540757,[["GRAVE",1,260]]],"92784374":[0,524428,[["DECK",1,58]]],"92798873":[0,557143,[["GRAVE",1,371]]],"92807548":[0,559116,[["DECK",1,239]]],"92812851":[0,33013],"92821268":[0,565366],"92826944":[0,278614],"9283801":[0,305406],"92841002":[0,32801],"9284723":[0,49158],"92854392":[1,16389],"92868896":[0,630830,[["DECK",1,41],["HAND",1,41]]],"92870717":[0,57719],"9287078":[1,18524],"92881099":[0,639069,[["DECK",1,100]]],"92887027":[0,24855],"92890308":[0,540677],"92892239":[0,311638],"92895501":[0,582887,[["MZONE",1,405]]],"92901944":[0,786773],"92907248":[0,886879,[["DECK",1,418]]],"92918648":[0,565526,[["GRAVE",1,4206]]],"92919429":[0,34940],"92924317":[1,82005],"92932860":[0,573525],"92933195":[0,34849],"92936364":[0,115239],"9293977":[1,0],"92958307":[0,16388],"92962242":[0,49413],"92964816":[0,32846],"92970404":[0,32869],"9298235":[0,541829],"92998610":[0,192687],"93013676":[1,0],"93014827":[0,24838],"93016201":[1,66375],"93018428":[0,33005],"93020401":[0,622693,[["HAND",1,268]]],"93023136":[0,696430],"93023479":[0,524429],"93031067":[0,909502,[["DECK",1,319],["SZONE",1,319]]],"93039339":[0,41095],"93053159":[0,43031],"93078761":[0,32780],"93084621":[0,49365],"93085839":[0,565367,[["GRAVE",2,4218]]],"93087299":[0,65569],"93104632":[0,32836],"93107608":[1,93],"93108433":[1,17444],"93108839":[0,90215],"93124273":[0,260],"93125329":[0,49284],"93130021":[0,16709],"93138457":[0,524397],"93149655":[0,557061],"93151201":[0,5],"93156774":[0,565359,[["DECK",1,405],["HAND",1,405]]],"93157004":[0,631575,[["GRAVE",1,48]]],"93169863":[0,426205],"93170499":[0,560237],"93172951":[0,540820,[["GRAVE",1,476]]],"93187568":[0,53],"93191801":[0,823391,[["DECK",1,8514]]],"93192592":[0,565335,[["GRAVE",1,458],["GRAVE",2,458]]],"93211810":[0,573447],"93211836":[0,16645],"93217231":[0,16644],"93220472":[1,1],"9322133":[0,34836],"93224848":[0,8295],"93229151":[0,561229],"93236220":[0,57351],"93238626":[0,630855],"93260132":[1,260],"9327502":[0,671813,[["REMOVED",1,12296]]],"93294363":[0,689005,[["MZONE",1,467]]],"93294869":[0,524300,[["DECK",1,124]]],"93298460":[0,16533],"93302695":[0,565350,[["HAND",1,210]]],"93317313":[0,843991,[["GRAVE",1,175]]],"93332803":[0,565543],"9334391":[0,622764,[["DECK",1,4148]]],"93347961":[0,565470],"93353691":[0,261],"93356623":[0,573957,[["MZONE",1,264]]],"93360904":[0,967005,[["DECK",1,458]]],"9336190":[0,934101,[["GRAVE",1,4315],["REMOVED",1,4315]]],"93368494":[0,573573],"93369354":[0,270455],"93377803":[0,81925],"93379652":[0,581926,[["HAND",1,4167]]],"93382620":[1,24694],"93394164":[0,123142],"93396832":[0,773],"93413793":[0,32869],"9341993":[0,549126],"9342162":[0,559213,[["DECK",1,177]]],"93431518":[0,540758,[["GRAVE",1,6]]],"93431862":[0,532518,[["HAND",1,49160]]],"93437091":[0,557196],"93445074":[0,81925],"93449450":[0,688141],"93451636":[0,524381,[["DECK",1,88]]],"93453053":[0,709308,[["DECK",1,447],["GRAVE",1,447]]],"93454062":[0,827487,[["DECK",1,42]]],"93469007":[0,8198],"93473606":[0,640047],"93481594":[0,557292,[["HAND",1,354]]],"93483212":[0,828503,[["GRAVE",1,12354]]],"9348522":[0,16469],"93490856":[0,565367],"9349094":[0,49941],"9350312":[0,565502,[["DECK",1,386]]],"93503294":[0,581855,[["DECK",1,259],["GRAVE",1,259]]],"93504463":[0,540757,[["GRAVE",1,12366]]],"93506862":[0,532514],"93507434":[0,575509],"93509766":[0,57839],"93542102":[0,557133],"93543806":[0,573446,[["MZONE",1,112]]],"9354555":[0,172],"93554166":[0,16676],"93568288":[0,126998],"93581434":[0,573559,[["GRAVE",1,252]]],"93595154":[0,319765],"93599951":[1,16389],"93600443":[0,583782],"93612434":[0,843998],"9362643":[0,820318],"93655221":[0,82695],"93657021":[0,49221],"9365703":[0,32769],"93662626":[0,413],"93665266":[0,32869],"93671934":[1,65541],"93672138":[0,829566],"93683815":[0,49397],"93684009":[0,622669,[["DECK",1,4121]]],"93708824":[0,295069],"93709215":[0,0],"93713837":[0,59463],"93715853":[0,117],"93717133":[0,53285],"93723936":[0,582231],"93724592":[0,18437],"93729065":[0,49671],"93729896":[0,688381],"93730230":[0,40962],"93730409":[0,0],"9373534":[1,5],"93738004":[0,557060,[["MZONE",1,276]]],"93747864":[1,4],"93749093":[0,32893],"93751476":[0,819293,[["DECK",1,121],["DECK",1,124]]],"93754402":[0,639093,[["GRAVE",1,121]]],"93775296":[0,16468],"93777634":[0,966741,[["GRAVE",1,72]]],"93816465":[0,8194],"93830681":[0,311319],"93850652":[0,557293,[["DECK",1,276],["HAND",1,276]]],"93850690":[0,573524],"93854893":[0,657412],"93860227":[0,107557],"93871599":[0,296031],"938717":[0,639092],"93877990":[0,581895],"93880808":[0,8566],"93882364":[0,532582,[["HAND",1,2]]],"93889755":[1,16517],"93892436":[0,32773],"93895605":[0,16645],"93896655":[0,557261,[["DECK",1,4440]]],"93898740":[0,573517,[["DECK",1,304]]],"93900406":[1,32775],"93912845":[0,16468],"9391354":[0,90374],"93918159":[0,180308],"93920420":[0,966775,[["HAND",1,254],["REMOVED",1,283]]],"93920745":[1,16516],"93927067":[0,33],"93946239":[0,33829],"93953933":[0,319519],"9396662":[0,696526],"93966624":[0,20580],"93969023":[0,606381,[["DECK",1,59],["MZONE",1,59]]],"93983867":[0,573525,[["GRAVE",1,198]]],"9400127":[0,321783],"94004268":[1,0],"94014327":[0,49237],"94016752":[0,34822],"9402966":[0,575573],"94046012":[0,819319,[["HAND",1,283]]],"94068856":[0,540676,[["MZONE",1,49]]],"94073244":[0,573797,[["HAND",1,276]]],"94076521":[0,434295],"94079037":[0,164885],"94081496":[0,278806],"94092230":[0,557319],"94096018":[0,50316],"9409625":[0,648255,[["GRAVE",1,74]]],"94096616":[0,548903,[["MZONE",1,136]]],"94103142":[0,526493,[["DECK",1,465]]],"94113093":[0,819423],"9411399":[0,262238],"94119480":[0,57606],"94130731":[0,32860],"94136469":[0,101],"94141712":[0,567551,[["DECK",1,273]]],"94142993":[0,821469,[["DECK",1,267]]],"94145021":[0,8239],"94145683":[0,8270],"94151981":[0,107527],"94156050":[0,5],"94160895":[0,33261],"94163677":[1,65536],"9416697":[0,712942,[["DECK",1,394]]],"9418365":[0,524341,[["GRAVE",1,136]]],"94183877":[0,565327,[["DECK",1,308]]],"9418534":[0,49237],"94185340":[0,49220],"94187078":[0,557135,[["DECK",1,340]]],"94192409":[1,16516],"94203886":[0,540711,[["MZONE",1,84]]],"94207108":[0,622679,[["GRAVE",1,299],["SZONE",1,299]]],"94212438":[1,622633],"94215860":[0,16516],"94220427":[0,835797],"94224458":[0,884862,[["DECK",1,323],["MZONE",1,4418]]],"94230224":[1,6],"94243005":[0,254157],"94253609":[0,73766],"94253655":[0,585903,[["DECK",1,319],["HAND",1,319]]],"94256039":[1,65797],"94259633":[0,114693],"94283662":[0,180389],"94292987":[0,558189],"94303232":[0,86037],"94317736":[0,98373],"94326720":[0,442454],"94331452":[0,835606,[["MZONE",1,4198]]],"9433350":[0,524349],"94344242":[0,49253],"94350039":[0,573540,[["MZONE",1,39]]],"94365540":[0,565359],"94374859":[0,81941],"94377247":[1,0],"94380860":[0,58630],"94381039":[0,24839],"94384774":[0,115013],"94388754":[0,525605],"94392192":[0,561325,[["DECK",1,393]]],"94395649":[0,172158],"94410955":[0,32837],"94415058":[0,557157],"94418111":[0,574525,[["GRAVE",3,264]]],"94423983":[0,32772],"94425169":[1,65541],"94431029":[0,34900],"94432298":[0,624653,[["DECK",1,187]]],"94445733":[0,577869],"94446564":[0,4236],"94454495":[0,549215,[["DECK",1,210]]],"94463200":[1,65537],"94467314":[0,34837],"94484482":[0,32869],"94503794":[0,98309],"94515289":[0,8311],"9453320":[0,647263,[["DECK",1,117]]],"94535485":[0,0],"94538053":[0,1],"94553671":[0,1032351,[["DECK",1,296],["REMOVED",1,296]]],"94561645":[0,1029],"94566432":[1,0],"94568601":[1,344087],"94573223":[0,639093,[["GRAVE",1,86],["MZONE",1,86]]],"94585852":[1,524429],"94599451":[0,106637],"94620082":[0,827903,[["HAND",1,281]]],"94622638":[0,4],"94626050":[0,101],"94626871":[0,524289],"94634433":[0,69],"94641726":[0,176215],"9464441":[0,33693],"94655777":[0,974966],"94656263":[0,101],"94661166":[0,835743],"94662235":[0,561669],"94664694":[0,4],"94666032":[0,786484],"94667532":[1,5],"94670654":[0,639189],"94677445":[0,557277,[["DECK",1,254]]],"94681654":[0,532622,[["DECK",1,51],["MZONE",1,51]]],"94689206":[0,32957],"94689635":[0,8999],"94693857":[0,294997],"94703021":[0,303191],"94716515":[1,260],"94722358":[0,569486,[["DECK",1,447],["MZONE",1,447]]],"94730900":[0,1041430],"94739788":[1,65536],"94749594":[0,305279],"94766498":[0,524321],"94770493":[0,16389],"94772232":[1,2],"94773007":[1,4],"94784213":[0,557196,[["DECK",1,208]]],"94793422":[1,0],"94798725":[0,574981],"94801854":[0,712782,[["REMOVED",1,217]]],"94804055":[0,106515],"94807487":[0,614405],"94820406":[0,68],"94821366":[0,647551,[["DECK",1,348],["GRAVE",1,348]]],"9482987":[0,640292,[["MZONE",1,336]]],"9484285":[0,41007],"94845226":[0,532514,[["HAND",1,53]]],"94845588":[0,837884],"94853057":[0,131080],"9485511":[0,573477,[["MZONE",1,178]]],"94861297":[0,37],"9486959":[0,192519],"94878265":[0,16533],"94886282":[0,532622,[["DECK",1,56]]],"94905343":[1,0],"9491461":[0,565487,[["DECK",1,89],["HAND",1,84]]],"94919024":[0,803351],"94933468":[0,115205],"94937430":[0,74759],"94940436":[0,100],"94942656":[0,557397,[["GRAVE",1,360]]],"94944637":[0,32885],"94950218":[0,606469],"94973028":[0,717127,[["MZONE",1,4123]]],"94977269":[0,540820,[["GRAVE",1,157]]],"94979322":[0,41070],"94982447":[0,589901,[["DECK",1,249]]],"94997874":[0,49269],"95004025":[0,622733,[["DECK",1,249]]],"95026693":[0,5134],"95027497":[0,524428,[["DECK",1,43],["DECK",1,97]]],"95034141":[0,116837],"95040215":[0,32804],"95051344":[1,260],"9505425":[0,909430,[["GRAVE",1,336],["MZONE",1,336]]],"95072744":[0,577655],"95081386":[0,5],"95083785":[0,155750],"95084054":[0,98309],"95090813":[0,122933],"95091919":[0,434294],"95095116":[0,58231],"95096437":[0,16421],"95113856":[0,45118],"95132338":[1,65541],"95132593":[0,32877],"95134948":[0,565319],"95136979":[0,303615],"95144193":[1,0],"95166228":[0,1],"95169481":[0,57606],"95174353":[1,32772],"95178994":[1,93],"95192919":[0,319639],"95194279":[1,147541],"95204084":[0,8486],"95207988":[0,115013],"95209656":[0,557397],"95214051":[1,12],"95218695":[0,32869],"95220856":[1,65540],"95231062":[0,24839],"9523599":[0,49237],"95238394":[0,426207],"95239444":[0,41006],"95243515":[0,582151],"95245544":[0,900223,[["DECK",1,296]]],"95245571":[0,975127],"952523":[0,573525,[["GRAVE",1,4234]]],"95254840":[0,524325],"95281259":[1,16532],"95283172":[0,557292,[["DECK",1,402],["HAND",1,402]]],"95286165":[1,16468],"95291684":[0,147559],"95308449":[1,32770],"95326659":[0,589901,[["DECK",1,4148],["SZONE",2,4148]]],"95352218":[0,98304],"95360850":[0,262163],"95362816":[0,557061],"95365081":[0,573566,[["DECK",1,467],["GRAVE",1,467]]],"95372220":[0,62215],"95376428":[0,1029],"95382988":[0,557572,[["MZONE",1,453]]],"95395761":[0,622644],"95401059":[0,573509],"95403418":[0,589861],"95440946":[0,321782],"95442074":[0,40967],"95443805":[0,40962],"95448372":[0,630894],"95448692":[0,262162],"95451366":[1,4],"95453143":[0,565407],"95454996":[0,578654],"95457011":[0,704716,[["REMOVED",1,190]]],"95463814":[0,49173],"95466842":[0,4],"95471006":[0,237647],"95472621":[1,4117],"95474755":[0,192543],"95477924":[0,49245],"9547962":[0,843967,[["HAND",1,267],["MZONE",1,267]]],"95486586":[0,573781,[["GRAVE",1,12296]]],"95492061":[1,140],"95493471":[0,558157,[["DECK",1,220]]],"95500396":[0,647278,[["DECK",1,154],["MZONE",1,154]]],"95503687":[0,581751,[["GRAVE",1,56]]],"95504778":[0,33877],"95506252":[0,65549],"95507060":[0,32789],"95515058":[0,40967],"95515060":[1,81924],"95515518":[0,716871,[["REMOVED",1,265]]],"95515789":[0,295157],"9551692":[0,434303],"95519486":[0,524549,[["MZONE",1,4157]]],"95526884":[0,5],"9553721":[0,98445],"95545183":[0,639069],"95561146":[0,557260],"95561280":[0,65540],"95568112":[0,49157],"95589901":[0,311701],"95600067":[0,1],"95602345":[0,41070],"9560338":[0,557276],"95612049":[0,32808],"95614612":[1,1],"95621257":[0,524289],"95626382":[0,107031],"95637655":[0,39],"95638658":[1,0],"95642274":[0,36],"95658967":[0,123134],"95664204":[0,844151,[["MZONE",1,4223]]],"9567495":[0,32773],"95676943":[0,32775],"95679145":[0,43126],"95685352":[0,57351],"95697223":[0,16388],"95701283":[0,34821],"95714077":[0,622733,[["DECK",1,88]]],"95718355":[0,950461],"95727991":[1,8198],"95735217":[0,565439,[["GRAVE",1,7]]],"95744531":[1,32772],"95750695":[0,16469],"9576193":[0,21588],"95772051":[0,565502,[["DECK",1,8314]]],"95784434":[0,114693],"95784714":[0,246101],"95789089":[1,5],"95793022":[0,8471],"9581215":[0,4653],"95816395":[0,295068],"95824983":[0,41839],"95825679":[0,125],"95833645":[0,49238],"9583383":[0,565267,[["MZONE",1,84]]],"95841282":[1,5],"95856586":[0,49309],"95886782":[0,647205,[["MZONE",1,4223]]],"95888876":[0,1],"95905259":[0,114692],"95911373":[0,901461,[["SZONE",1,336]]],"95915457":[0,115087],"9591819":[0,819839,[["DECK",1,84],["MZONE",1,84]]],"95920682":[0,33797],"95923441":[0,575533,[["DECK",1,226]]],"95929069":[0,16717],"95937545":[0,557405],"95943058":[0,188487],"95952802":[1,0],"95953557":[0,434295],"95956346":[1,93],"9596126":[1,61495],"95973569":[0,53317],"95974848":[0,565567],"9597987":[0,541013,[["GRAVE",1,43]]],"95990456":[0,33813],"95992081":[0,188486],"95993388":[0,49397],"96004535":[0,836375,[["GRAVE",1,127]]],"96008713":[1,16389],"96012004":[1,99329],"96015976":[0,114692],"96026108":[0,557128],"96029570":[0,114869],"96029574":[0,57719],"96030710":[0,623701,[["GRAVE",1,418],["GRAVE",1,435]]],"9603252":[0,557565,[["GRAVE",1,296]]],"9603356":[1,57345],"96051150":[0,40994],"96055137":[0,585783],"96073342":[0,573701],"96084564":[0,641069,[["DECK",1,277],["MZONE",1,4373]]],"9608555":[0,557381],"96099959":[0,786519],"96100333":[0,124254],"96113307":[0,716965,[["HAND",1,181],["REMOVED",1,181]]],"96127902":[0,184476],"96142517":[0,540758],"96146814":[0,278550],"96148285":[0,97],"96150936":[0,524309,[["GRAVE",1,113]]],"96156729":[0,573518,[["DECK",1,240],["MZONE",1,240]]],"96157835":[0,565327],"96162588":[0,98565],"96163807":[0,16533],"9617996":[0,557197,[["DECK",1,278]]],"96182448":[0,1045],"96203584":[0,125055],"96205925":[0,766078,[["REMOVED",1,493]]],"96214561":[0,1016029,[["DECK",1,301]]],"96216229":[0,525061,[["MZONE",1,4121]]],"96218085":[0,573445,[["MZONE",1,4157]]],"96220350":[0,41135],"9622164":[0,155750],"96223501":[0,573701],"96227613":[0,573901,[["DECK",1,70]]],"96228804":[0,33006],"96235275":[0,32773],"96235944":[0,753893,[["HAND",1,187],["REMOVED",1,187]]],"96239878":[0,127127],"9627299":[0,32941],"9627468":[0,32885],"9628664":[0,1029],"96287685":[0,0],"96300057":[0,0],"96305350":[0,708861,[["DECK",1,402],["GRAVE",1,402],["MZONE",1,402]]],"96316857":[1,114711],"96331676":[0,614662,[["SZONE",1,4148]]],"96334243":[0,0],"9633505":[1,1],"9634146":[0,42247],"96345184":[0,565679,[["DECK",1,4420]]],"96345188":[0,819359,[["DECK",1,186],["MZONE",1,186]]],"96352326":[0,32877],"96352712":[0,33157],"96355986":[1,16389],"96363153":[0,524428,[["DECK",1,4119]]],"96367119":[0,434967],"9637706":[1,0],"96378317":[0,311317],"96380700":[0,581718,[["GRAVE",1,257]]],"96381979":[0,565839,[["DECK",1,124]]],"96383838":[0,16468],"96384007":[0,140],"96385345":[0,41215],"96399967":[0,434398],"96402918":[0,557181],"96404912":[0,1797],"96420087":[1,0],"96427353":[0,802839,[["GRAVE",1,43]]],"96428622":[1,33],"96433300":[0,125015],"96434581":[0,573444,[["MZONE",1,278]]],"96457619":[0,65540],"96458440":[1,65557],"96462121":[0,639044,[["MZONE",1,295]]],"96470883":[0,33029],"96471335":[0,61551],"96474800":[0,65540],"96501677":[1,49157],"9653271":[1,0],"96540":[0,41038],"96540807":[0,319671],"96546575":[0,49501],"96553688":[0,8294],"96561011":[1,8245],"96565487":[0,1],"96570609":[0,567423,[["GRAVE",1,190]]],"96576187":[0,581759,[["GRAVE",1,56]]],"96592102":[0,8455],"96594609":[0,526445],"9659580":[0,870591,[["DECK",1,227],["MZONE",1,227]]],"96598015":[0,33822],"96606246":[0,524404],"96622984":[0,49413],"96631852":[1,81925],"96633955":[0,167956],"96637156":[0,32773],"96653775":[0,524389,[["HAND",1,42]]],"96661780":[0,442527],"9666558":[0,0],"96676583":[0,693351,[["HAND",1,447]]],"96677818":[1,12],"96682430":[0,557156,[["HAND",1,116]]],"96687733":[0,295135],"96693371":[0,893015],"96699830":[0,8310],"96700602":[0,8199],"96704018":[0,4],"96704974":[0,122934],"96708940":[0,557197,[["DECK",1,8214]]],"96729612":[0,156],"96733134":[0,532975],"9674034":[0,565486],"96746083":[0,33269],"96765646":[0,49236],"9677699":[0,114693],"96782886":[0,41038],"96789758":[0,33829],"967928":[1,37],"96795312":[0,712951,[["REMOVED",1,277]]],"96802306":[0,413],"96823189":[0,49],"96857854":[0,827519,[["GRAVE",1,128]]],"96864105":[0,8195],"96864811":[0,16389],"96872283":[0,90375],"96875080":[0,549126,[["MZONE",1,12]]],"96890582":[1,32],"96891787":[0,49253],"96897184":[0,49269],"96907086":[0,524549,[["MZONE",1,4129]]],"96914272":[0,37],"96915510":[0,557175],"96930127":[0,393301],"96938777":[0,0],"96938986":[0,2189],"96945958":[0,827511,[["GRAVE",1,8214]]],"96947648":[1,16532],"96965364":[1,8270],"97000273":[0,541077,[["GRAVE",1,36]]],"97001138":[0,49333],"97007933":[0,303191],"97017120":[1,93],"97021916":[0,32768],"97024987":[0,413],"97036149":[0,32887],"97045737":[0,34581],"97051536":[0,567455,[["DECK",1,197],["GRAVE",1,187]]],"97053215":[0,180437],"97064649":[0,114709],"97077563":[1,82005],"97091969":[0,639124,[["GRAVE",1,273],["MZONE",1,273]]],"97093037":[1,102],"9709452":[0,49301],"97112505":[0,827615,[["DECK",1,112],["GRAVE",1,112]]],"97120394":[0,5],"97148796":[0,557128],"9715126":[0,261],"97151365":[0,73831],"97165977":[0,32769],"97168905":[0,17413],"97169186":[1,260],"97170107":[0,8198],"97173708":[0,57431],"97182396":[0,639111],"9718968":[0,33],"97204936":[0,0],"9720537":[1,4],"97211663":[0,827583,[["DECK",1,180],["GRAVE",1,180]]],"97219708":[0,565367],"97223101":[0,65709],"97227123":[0,32925],"97232518":[0,69],"97234686":[0,524325],"97240499":[0,4149],"97254001":[0,98365],"97262307":[0,42103],"9726840":[0,526421],"97268402":[0,25127],"97273514":[0,123967],"97300502":[0,57623],"97316367":[0,320638],"97317530":[0,16645],"97342942":[1,98308],"97345699":[0,38949],"97362768":[1,81925],"97383507":[0,557141,[["GRAVE",1,309]]],"97385276":[0,33],"97396380":[0,16645],"97403510":[0,176199],"97417863":[0,49509],"9742784":[0,958719,[["DECK",1,67]]],"97433739":[0,49238],"97434754":[0,557301],"97439308":[1,132117],"97439806":[0,794806,[["HAND",1,53]]],"9744376":[1,1076],"97452817":[0,49221],"97453744":[0,57351],"97462632":[0,106543],"97466438":[0,98343],"97466712":[0,33],"97474300":[0,557213,[["DECK",1,23]]],"97476032":[0,41199],"9748752":[1,151557],"97489701":[0,184405],"97518132":[0,708693,[["REMOVED",1,157]]],"97520532":[0,559357],"97520701":[0,49365],"97522863":[0,559245],"97526666":[0,8334],"975299":[0,557293,[["HAND",1,21]]],"97534104":[0,77],"9753964":[0,49749],"97556336":[0,950524],"97565997":[0,305238],"97567736":[0,565294,[["DECK",1,195],["HAND",1,195]]],"97570038":[1,1],"97574404":[0,524293],"97584500":[0,524325],"97584719":[0,450903],"97588916":[0,524309],"97616504":[0,607253,[["GRAVE",1,277]]],"97617181":[0,573525],"9762295":[0,558204],"97623219":[1,1],"97631303":[0,44158],"9763474":[0,58390],"97637162":[0,1],"97639441":[0,557293],"97642679":[1,33028],"97648103":[0,835732],"97651498":[0,101],"9765723":[0,647463],"97661969":[0,49373],"97662494":[0,844030,[["DECK",2,146]]],"97677329":[0,32893],"97682931":[0,819317],"97687912":[1,0],"97688360":[0,581775,[["DECK",1,252],["MZONE",1,252]]],"97692972":[0,835861],"97697447":[0,10246],"97697678":[0,524429,[["DECK",1,12]]],"97698279":[0,631031],"97705809":[0,525317],"97729135":[0,81925],"97738431":[0,540708,[["MZONE",1,72]]],"97750534":[0,559165,[["DECK",1,68]]],"97769122":[0,532559,[["DECK",1,373]]],"97783338":[0,188485],"97783659":[1,5],"97792247":[0,573525,[["GRAVE",1,67]]],"97795930":[0,802837],"97800311":[0,639253],"97803170":[0,82038],"9780364":[0,540677],"97806240":[1,8226],"97809599":[1,6],"97811903":[0,37],"97818130":[0,41086],"97836203":[0,574293,[["GRAVE",1,39]]],"97854941":[0,575604],"9785661":[0,575637],"97864322":[0,123703],"9786492":[1,0],"97870394":[0,573692],"97885363":[0,524365,[["DECK",1,14]]],"97896503":[0,260],"97904474":[0,65621],"9791914":[0,377172],"97922283":[0,65557],"97926515":[0,32909],"97940434":[0,8295],"97946536":[0,630830,[["DECK",1,86],["MZONE",1,86]]],"97947705":[0,180452],"97949165":[0,557173],"9794980":[0,34917],"97970833":[0,1037],"97973962":[0,189],"9798352":[0,192543],"97997309":[0,626839],"98007437":[0,180325],"98012938":[0,49317],"98020526":[0,204885],"98022050":[0,557484],"98024118":[0,21],"98045062":[1,24582],"98049038":[0,573701,[["MZONE",1,22]]],"98049915":[1,0],"98049934":[0,573957],"98069388":[1,8967],"98076754":[0,598071],"98093548":[0,581886,[["GRAVE",1,124],["HAND",1,121]]],"98095162":[0,51357],"980973":[1,111],"98126725":[0,524293,[["MZONE",1,4157]]],"98127546":[0,49749],"98139712":[1,65536],"98143165":[0,16388],"98147766":[0,180358],"98153934":[0,868373],"981540":[0,16388],"98154550":[0,32805],"98159737":[0,180471],"98162021":[0,49156],"98162242":[1,21],"98167225":[0,622693],"98169343":[0,565351],"98173209":[0,98525],"9817927":[1,0],"98204536":[0,630823,[["HAND",1,112]]],"9822220":[0,32877],"98225108":[0,1],"98229575":[0,557093],"98239899":[1,82183],"98248208":[0,174199],"98252586":[1,0],"98259197":[0,540932],"98263709":[0,655453],"98266377":[0,524288],"98273947":[0,82005],"98280324":[0,565367],"98287529":[0,524429,[["DECK",1,218]]],"98299011":[1,4],"98301564":[0,141],"9831539":[0,16388],"98319530":[0,770461],"98336111":[0,5],"98338152":[0,16917],"98349765":[0,606284,[["DECK",1,220],["MZONE",1,220]]],"98358303":[0,299101],"98360333":[0,573524],"98371278":[0,377111],"9837195":[0,573972,[["GRAVE",1,16]]],"98374133":[1,0],"98380593":[0,4],"98385955":[0,835804,[["DECK",1,433]]],"9839115":[0,32773],"98396890":[0,32941],"9839945":[0,49373],"983995":[0,3749],"984114":[0,540820,[["GRAVE",2,22]]],"98414735":[0,442453],"98416533":[0,557293],"98427577":[0,16389],"98431356":[0,967255,[["GRAVE",1,4315]]],"98434877":[1,32773],"98437424":[0,101],"98439949":[0,41214],"98444741":[0,1029],"98446407":[1,8302],"98452268":[0,557125],"9845733":[0,0],"98462037":[0,59670],"98476659":[0,1061],"98477480":[0,622733],"9848939":[0,8383],"98494543":[1,24758],"98495314":[1,4],"98502113":[1,9015],"98506199":[0,573719,[["MZONE",1,309]]],"98520301":[0,33005],"9852718":[0,8227],"98535702":[0,4],"98552723":[0,49236],"98555327":[0,565390,[["DECK",1,123]]],"98558751":[0,50501],"98567237":[0,819454],"98570539":[0,561268],"98585345":[1,263],"98596596":[0,98421],"9861795":[0,32837],"98630720":[0,574036,[["GRAVE",1,258]]],"98637386":[0,32837],"98642179":[0,180309],"98643358":[0,276],"98645731":[0,32910],"98649372":[0,49412],"98666339":[0,147524],"98672567":[0,17439],"98684051":[0,41087],"98684220":[0,110655],"98696958":[0,557228,[["DECK",1,6]]],"98700941":[0,573653,[["GRAVE",1,251]]],"98707192":[0,565359,[["DECK",1,141]]],"98715423":[0,633023],"98719226":[0,524309],"987311":[0,573525,[["GRAVE",1,175]]],"98745000":[1,21],"98753320":[0,901367,[["GRAVE",1,259],["HAND",1,259]]],"98777036":[0,57463],"98780137":[0,540756,[["GRAVE",1,139]]],"98787535":[0,452694],"98792570":[1,24582],"98804359":[0,295068],"98806751":[0,446708],"98827725":[0,32853],"98828338":[0,297054],"98829635":[0,33284],"98847704":[0,82180],"98850929":[0,180372],"98864751":[0,114695],"98865920":[0,4],"98867329":[0,81925],"98875863":[0,41062],"98881700":[0,704628],"98881931":[0,557089],"9888196":[0,59687],"98884569":[0,16469],"98888032":[0,294997],"98891840":[0,525348,[["HAND",2,4121]]],"98898163":[0,49412],"98904974":[0,557829],"98905":[0,16468],"98918572":[0,909335],"98927491":[0,32852],"98931003":[0,16388],"98931282":[0,836095],"98935722":[0,606293,[["MZONE",1,268]]],"98937206":[0,114789],"98954106":[0,50204],"98954375":[0,53],"98956134":[0,8999],"98978921":[0,32868],"9897998":[0,93],"98986900":[0,41199],"98999181":[0,819645,[["DECK",1,287]]],"99000107":[0,1],"99000151":[0,77],"99002135":[0,532598],"99004583":[0,270391],"99004752":[0,24599],"99011763":[0,57351],"99013397":[0,606605],"99049589":[0,835702,[["GRAVE",1,173]]],"99050989":[1,65537],"99054885":[0,188542],"99064191":[0,107303],"99070951":[0,135309],"99075257":[0,524429,[["DECK",1,49160]]],"99092624":[0,315477],"9910360":[0,16],"99111753":[0,49285],"99115354":[0,49301],"99137266":[0,626812],"99150062":[0,524365,[["DECK",1,42]]],"99153051":[0,696493],"99157310":[0,803159],"99161253":[0,950494],"99162522":[0,540933,[["MZONE",1,395]]],"99162753":[0,36988],"99173029":[1,106529],"99176254":[0,442647],"99177923":[0,524527,[["DECK",1,11]]],"99185129":[0,582319,[["DECK",1,180]]],"99188141":[0,4869],"99189322":[0,708628,[["MZONE",1,5]]],"99193444":[0,581871],"99199231":[0,956543,[["DECK",1,342]]],"99212922":[0,524292],"99214782":[0,5],"99217226":[0,33557],"99229085":[0,712823],"99234526":[0,32957],"99243014":[0,32990],"99249638":[0,106510],"9925982":[0,85],"99266988":[2,451774],"99267150":[1,0],"99274184":[0,934743,[["REMOVED",1,234]]],"99284890":[1,9254],"99289828":[0,565389,[["DECK",1,433]]],"9929398":[0,548981,[["GRAVE",1,51]]],"99307040":[0,567399,[["MZONE",1,413]]],"99311109":[0,16391],"99311889":[0,819220],"99315585":[0,819347],"99328137":[0,32804],"99330325":[0,819679,[["DECK",1,211]]],"99342953":[0,647255,[["GRAVE",1,12]]],"99348756":[0,24661],"99351431":[1,24613],"99357565":[0,567423,[["DECK",1,49160]]],"99365553":[0,278645],"99370594":[0,450751],"99397762":[0,573444],"99398682":[0,819359],"9940036":[0,51733],"99414168":[1,0],"99414629":[0,819479,[["MZONE",1,371]]],"99423156":[0,704884],"99426088":[0,524396],"99426834":[1,49],"99427357":[0,843863,[["GRAVE",1,8339]]],"99429730":[0,49181],"99456344":[0,180853],"99458769":[0,65893],"99469936":[0,41478],"99471856":[0,819551,[["DECK",1,234],["DECK",2,234]]],"99505609":[0,328982],"99517131":[1,4],"99518961":[1,36],"9952083":[0,5],"99523325":[0,540820,[["GRAVE",2,46]]],"99529628":[0,184421],"99531088":[0,106671],"99532708":[0,4],"99543666":[0,49237],"99550630":[0,16661],"99551425":[1,0],"99581584":[0,101],"99585850":[0,168021],"99590524":[0,16661],"99594764":[0,65677],"99597615":[1,7],"99599062":[0,819319],"99628747":[0,581943],"99634927":[0,581638,[["MZONE",1,4332]]],"99641328":[0,16653],"99657399":[0,16645],"99659159":[0,639012,[["HAND",1,41]]],"99666430":[0,57607],"99668578":[0,560164,[["HAND",1,156]]],"99674361":[0,49236],"99675356":[0,524381,[["DECK",1,4157]]],"99690140":[1,0],"99707692":[0,835743,[["DECK",1,186],["MZONE",1,186]]],"99721536":[1,0],"99724761":[1,90422],"99726621":[0,168077],"99733359":[0,426071],"99735427":[0,65552],"99742859":[0,32847],"99745551":[0,33894],"99747800":[1,32769],"99748883":[0,32869],"99753860":[0,697463,[["GRAVE",1,486],["MZONE",1,462]]],"9978697":[0,565343,[["DECK",2,4109]]],"99788587":[0,261],"99789342":[1,78],"99792080":[0,41039],"99795159":[0,524292],"99801464":[0,114725],"99861526":[0,1],"99865167":[0,0],"99877698":[1,532486],"99885917":[0,835831,[["GRAVE",1,299],["HAND",1,299]]],"99890852":[0,573604],"9989792":[0,573589,[["GRAVE",1,226]]],"99899504":[0,49405],"99902789":[0,8999],"99910751":[0,532670,[["DECK",1,387]]],"99913726":[0,581687,[["GRAVE",1,4339]]],"99916754":[0,8983],"99927991":[0,140],"99937011":[0,123006],"99937842":[0,573685,[["GRAVE",1,39],["HAND",1,39]]],"99940363":[0,811287,[["GRAVE",1,190]]],"99941223":[0,561268],"99946920":[0,557133,[["DECK",1,158]]],"9995766":[0,65540],"99984170":[0,573524],"99989863":[0,837663],"99991455":[0,311381],"99995595":[0,16532],"9999961":[0,131076],"12965762":[1,0],"21770261":[1,0],"22493812":[1,0],"24874631":[1,0],"29843092":[1,0],"29843093":[1,0],"29843094":[1,0],"40703223":[1,0],"60764582":[1,0],"60764583":[1,0],"62543394":[1,0],"63442605":[1,0],"65810490":[1,0],"73915052":[1,0],"73915053":[1,0],"73915054":[1,0],"73915055":[1,0],"86801872":[1,0],"86871615":[1,0],"91512836":[1,0],"190000050":[1,0],"190000051":[1,0],"190000052":[1,41071],"190000053":[1,41071],"190000054":[1,41071],"190000055":[1,69],"190000056":[1,8294],"501000002":[2,0],"501000003":[2,0],"501000004":[2,0],"501000006":[2,0],"501000007":[2,0],"501000084":[2,1],"501000085":[2,1],"501000086":[2,1],"501000087":[2,1],"511000561":[2,589828]};

/* Cross-reference script observations. Never execute scripts or interpret an
 * arbitrary callback as a proven legal activation. Native versions override
 * MDPro reference by exact card ID. */
const LUA_SOURCE=['MDPro4 reference','YGORD native 0.2.71','YGORD AIO 3.1.0 override'];
const LUA_FLAGS={condition:1,cost:2,target:4,deck:8,gy:16,hand:32,summon:64,search:128,destroy:256,negate:512,draw:1024,mill:2048,banish:4096,reasonCost:8192,cardTarget:16384,limit:32768,spellZone:65536,banished:131072,gyRange:262144,set:524288};
function luaFactsFor(card){
 const row=LUA_FACTS[Number(card?.id)];if(!row)return null;
 return {source:LUA_SOURCE[row[0]],sourceKind:row[0],mask:row[1],checks:(row[2]||[]).map(([zone,count,setcode])=>({zone,count,setcode}))};
}
function luaEvidence(card,roles,gate){
 const f=luaFactsFor(card);if(!f)return null;
 const matches=[];
 if(roles.includes('search')&&(f.mask&LUA_FLAGS.search)&&(f.mask&LUA_FLAGS.deck))matches.push('search');
 if(roles.includes('extend')&&(f.mask&LUA_FLAGS.summon))matches.push('summon');
 if(roles.includes('recover')&&(f.mask&LUA_FLAGS.gy)&&(f.mask&(LUA_FLAGS.summon|LUA_FLAGS.search)))matches.push('recover');
 if(roles.includes('interact')&&(f.mask&(LUA_FLAGS.destroy|LUA_FLAGS.negate|LUA_FLAGS.banish)))matches.push('interaction');
 const zone={deck:'DECK',gy:'GRAVE','spell & trap zone':'SZONE','monster zone':'MZONE',field:'MZONE'};
 const checks=(gate?.requirements||[]).flatMap(r=>f.checks.filter(c=>c.zone===zone[r.zone]&&c.count===r.need));
 if(!matches.length&&!checks.length)return null;
 return {code:'lua-corroboration',source:f.source,roles:matches,checks,points:0,evidenceKind:'structural-script-reference'};
}

/* Compile mandatory resource predicates from printed primary activation conditions.
 * Physical copies are required; a shared setcode or character signature is NOT a
 * valid substitute. Optional secondary effects are not used to veto the card.
 * This is a conservative static lower bound, not a legality engine. */
const REQ_EXTRA=64|8192|8388608|67108864;
const reqType=c=>Number(c?.data?.type??c?.type)||0;
const reqMonster=c=>Boolean(reqType(c)&1);
const reqMain=c=>!(reqType(c)&REQ_EXTRA);
const reqText=s=>String(s||'').normalize('NFKC').replace(/[“”]/g,'"').toLowerCase().replace(/\s+/g,' ').trim();
const reqFamily=(c,name)=>{
 const n=reqText(c?.name);
 const alias=/(?:this card.s name is always treated as|this card is always treated as) "([^"]+)"/.exec(reqText(c?.desc));
 return n===name||alias?.[1]===name||n.startsWith(name+' ')||n.endsWith(' '+name)||n.includes(' '+name+' ')||n.startsWith(name+'-')||n.endsWith('-'+name)||n.includes('-'+name+'-')||
 // This special family really is a suffix in the game, unlike arbitrary substrings.
 name==='roid'&&n.endsWith('roid');
};
const reqNumber=s=>({a:1,an:1,one:1,two:2,three:3,four:4,five:5}[s]||Number(s)||1);
const reqFirst=t=>t.split(/\.(?:\s+|$)/,1)[0]||'';
function deckRequirements(card,deck){
 const text=reqText(card?.desc),first=reqFirst(text),others=deck.filter(c=>c.id!==card.id),mon=reqMonster(card),hard=!mon;
 const requirements=[];
 const record=(family,need,zone,reason,kind='monster')=>requirements.push({family,need,zone,reason,kind});
 // Mandatory printed field requirement can appear AFTER the effect, e.g.
 // Crystal Beacon. Its deck target is an additional physical copy.
 for(const m of text.matchAll(/you must (?:have|control) (\d+|one|two|three|four|five)(?: or more)? (?:"([^"]+)" )?(cards?|monsters?) (?:in your |on your |you control)?(spell & trap zone|monster zone|field|gy|graveyard)(?: to activate| to resolve)/g)){
  if(m[2])record(m[2],reqNumber(m[1]),m[4],'mandatory-zone',m[3].startsWith('monster')?'monster':'card');
 }
 const control=/^(?:(?:activate only )?if you control|while you control|you can only activate this card if you control) (?:(?:a|an|1|one|2|two|3|three)(?: or more)? )?(?:face-up )?"([^"]+)"(?:(?: (monsters?|cards?))|(?=[:;,]))/.exec(first);
 if(control){const n=/\b(?:2|two|3|three)\b/.exec(control[0]);record(control[1],n?reqNumber(n[0]):1,'field','mandatory-controller',control[2]?.startsWith('monster')?'monster':'card');}
 // Mandatory target quantities in the primary effect; "up to" only needs one.
 const gy=/^target (up to )?(\d+|one|two|three) "([^"]+)" (monsters?|cards?) in your (?:gy|graveyard)/.exec(first);
 if(gy)record(gy[3],gy[1]?1:reqNumber(gy[2]),'gy','primary-target',gy[4].startsWith('monster')?'monster':'card');
 const sz=/^target (up to )?(\d+|one|two|three) "([^"]+)" (cards?|monsters?) in your spell & trap zones?/.exec(first);
 if(sz)record(sz[3],sz[1]?1:reqNumber(sz[2]),'spell & trap zone','primary-target',sz[4].startsWith('monster')?'monster':'card');
 const summon=/special summon (up to )?(\d+|one|two|three) (?:level \d+ or lower )?"([^"]+)" monsters? from your deck/.exec(first);
 if(summon&&(!/^if |^when /.test(first)||control||/^when a face-up "[^"]+" monsters?\(s\)? you control is destroyed/.test(first)))record(summon[3],summon[1]?1:reqNumber(summon[2]),'deck','primary-target');
 const search=/^add (up to )?(\d+|one|two|three) "([^"]+)" (monsters?|cards?) from your deck to your hand/.exec(first);
 if(search)record(search[3],search[1]?1:reqNumber(search[2]),'deck','primary-target',search[4].startsWith('monster')?'monster':'card');
 const flags=[];
 for(const family of new Set(requirements.map(r=>r.family))){
  const group=requirements.filter(r=>r.family===family);
  // Distinct occupied zones cannot share physical copies. Multiple checks in
  // one zone may use the same cards, so use max per zone, never double count.
  const zones=new Map();for(const r of group)zones.set(r.zone,Math.max(zones.get(r.zone)||0,r.need));
  const minimum=[...zones.values()].reduce((a,b)=>a+b,0);
  const matching=others.filter(c=>reqFamily(c,family)&&(!group.every(r=>r.kind==='monster')||reqMonster(c)));
  const target=group.filter(r=>r.kind==='monster');
  if(matching.length<minimum||target.some(r=>matching.filter(c=>reqMonster(c)&&(r.zone!=='deck'||reqMain(c))).length<r.need)){
   flags.push({code:'structure-insufficient-copies',family,required:minimum,available:matching.length,requirements:group,hard});
  }else if(group.some(r=>r.zone==='spell & trap zone')){
   const placement=others.filter(c=>reqText(c.desc).includes('spell & trap zone')&&reqText(c.desc).includes('place')&&(reqFamily(c,family)||reqText(c.desc).includes('"'+family+'"'))).length;
   // Two occupied backrow monster cards and a remaining Deck target require
   // more than a nominal three-card family. Thin setups are conditional.
   if(placement<2||matching.length<minimum+2)flags.push({code:'structure-board-setup',family,required:minimum,available:matching.length,placement,requirements:group,hard:false});
  }
 }
 return flags;
}

/* Printed material predicates. Physical cards are assigned to individual
 * slots; a material cannot satisfy two requirements. No invented summons. */
const SM_EXTRA=64|8192|8388608|67108864;
const smType=c=>Number(c?.data?.type)||0;
const smLevel=c=>Number(c?.level)||((Number(c?.data?.level)||0)&255);
const smText=c=>String(c?.desc||c?.description||'').normalize('NFKC').replace(/[“”]/g,'"').toLowerCase();
const smName=c=>String(c?.name||'').normalize('NFKC').toLowerCase();
const smMonster=c=>Boolean(smType(c)&1)&&!(smType(c)&SM_EXTRA);
const smAttrs=['dark','light','earth','water','fire','wind','divine'];
const smRaces=['beast-warrior','winged beast','sea serpent','divine-beast','aqua','beast','cyberse','dinosaur','dragon','fairy','fiend','fish','illusion','insect','machine','plant','psychic','pyro','reptile','rock','spellcaster','thunder','warrior','wyrm','zombie'];
function materialPredicate(phrase){
 const p=phrase.trim().replace(/-type\b/g,'').replace(/\s+/g,' '),m=/^"([^"]+)"(?: (tuner(?: monsters?)?|non-tuner(?: monsters?)?|monsters?))?$/.exec(p);
 // A quoted family followed by a class is a qualified family requirement,
 // not an exact named card or a generic Tuner. reqFamily uses word/alias
 // boundaries, and the type bit independently enforces the class.
 if(m)return {label:m[2]?p:m[1],exact:!m[2],accept:c=>m[2]?(reqFamily(c,m[1])||m[2].startsWith('tuner')&&smText(c).includes(`for a synchro summon, you can substitute this card for any 1 "${m[1]}" tuner`))&&Boolean(smType(c)&1)&&(!m[2].startsWith('tuner')||Boolean(smType(c)&4096))&&(!m[2].startsWith('non-tuner')||!(smType(c)&4096)):smName(c)===m[1]};
 const tuner=/\bnon-tuner\b/.test(p)?false:/\btuner\b/.test(p)?true:null;
 const synchro=/\bsynchro\b/.test(p);
 const sans=p.replace(/\bnon-tuner\b|\btuner\b|\bsynchro\b|\bmonsters?\b/g,' ').trim().replace(/\s+/g,' ');
 const attrs=smAttrs.filter(a=>sans===a||sans.startsWith(a+' ')||sans.endsWith(' '+a));
 const races=smRaces.filter(r=>sans===r||sans.startsWith(r+' ')||sans.endsWith(' '+r)).sort((a,b)=>b.length-a.length);
 const trait=/\bnormal\b/.test(sans)?16:/\beffect\b/.test(sans)?32:null;
 let rest=sans;for(const x of [...attrs,...races.slice(0,1),'normal','effect'])rest=rest.replace(x,'').trim();
 if(rest)return null;
 if(!p||!tuner&&tuner!==false&&!/monsters?/.test(p)&&!attrs.length&&!races.length&&!trait)return null;
 return {label:p,exact:false,accept:c=>Boolean(smType(c)&1)&&(!synchro||Boolean(smType(c)&8192))&&(tuner===null||Boolean(smType(c)&4096)===tuner)&&(!attrs.length||attrs.some(a=>String(c.attribute||'').toLowerCase()===a))&&(!races.length||String(c.race||'').toLowerCase()===races[0])&&(!trait||Boolean(smType(c)&trait))};
}
function parseSlots(card){
 const text=smText(card),line=text.split(/\r\n|\r|\n/,1)[0].trim();
 // A + immediately following digits is the variable minimum; the spaced +
 // separates slots. Reject unsupported phrases rather than hallucinate them.
 const parse=value=>{
  const parts=value.split(/\s+\+\s+/),slots=[];
  for(const raw of parts){const m=/^(?:(\d+)(\+| or more)?\s+)?(.+)$/.exec(raw);if(!m)return null;const p=materialPredicate(m[3]);if(!p)return null;
   const n=Number(m[1]||1);if(n<1||n>5)return null;slots.push({...p,count:n,variable:Boolean(m[2])});}
  return slots;
 };
 const exact=parse(line);if(exact)return exact;
 // Some mod loaders flatten the printed recipe and the first effect into
 // one line. Only cut at an explicit monster-slot/effect boundary.
 if(smType(card)&8192){
  const prefix=/^(.+?\s+\+\s+.+?\bmonsters?)(?=\.?\s+(?:if|when|once|during|this card|you can|you cannot|cannot|must|while|for each|neither|both|your opponent)\b)/i.exec(line);
  if(prefix)return parse(prefix[1]);
 }
 return null;
}

function assignSlots(slots,bodies,allowSub=false){
 const flat=slots.flatMap(s=>Array.from({length:s.count},()=>s));
 const substitute=c=>/substitut(?:e|ion).{0,80}fusion material/i.test(c.desc||'');
 let found=null;
 function visit(i,used,usedSub){
  if(i===flat.length){found=[...used];return true;}
  const s=flat[i];for(let j=0;j<bodies.length;j++){if(used.includes(j))continue;const c=bodies[j],exact=s.accept(c),sub=allowSub&&!usedSub&&s.exact&&substitute(c);if(!exact&&!sub)continue;if(visit(i+1,[...used,j],usedSub||!exact))return true;}
  return false;
 }
 visit(0,[],false);return found?found.map(i=>bodies[i].id):null;
}
function fusionHint(card,deck,context){
 const slots=parseSlots(card);if(!slots)return {code:'materials-unverified',method:'Fusion'};
 const bodies=deck.filter(smMonster),t=smText(card),strict=/fusion summon of this card can only be done with the above|must use the above fusion materials|must be fusion summoned with the above/i.test(t);
 const materials=assignSlots(slots,bodies,!strict);
 // A reference to a past Fusion Summon is not a summoning action.
 // Do not mistake the narrower copy-density parser for a complete method
 // parser: exact class/attribute/alias and hand-only procedures are valid.
 const namedLock=/must (?:first )?be special summoned (?:with|by) (?:the effect of )?"([^"]+)"/.exec(t);
 const method=deck.some(c=>{
  const action=qFusionRouteActivation(c);
  return action&&action.accept(card)&&(!namedLock||smName(c)===namedLock[1]||smText(c).includes(`this card is always treated as "${namedLock[1]}"`));
 })||!namedLock&&context.relics.some(r=>r.key==='fusion_time');
 // Contact/alternative summon conditions need a board-aware model, not a
 // fictitious Polymerization requirement.
 // Exact printed contact-banish procedure is independent of Polymerization.
 // It still requires both specific monsters actually controlled; physical
 // selection alone is a conditional material hypothesis, not a summon claim.
 if(/must (?:first )?be special summoned \(from your extra deck\) by banishing the above cards you control/.test(t)&&slots.every(s=>s.exact)){
  const exact=assignSlots(slots,bodies,false);
  return {code:exact?'materials-proxy':'materials-missing',method:'Fusion',route:'contact-banish',materials:exact||[],reason:'printed-contact-field-requirement',strict:true};
 }
 if(/must (?:first )?be special summoned.{0,125}by (?:sending|banishing|shuffling|tributing|returning) the above/.test(t))return {code:'materials-unverified',method:'Fusion',reason:'contact-method'};
 return {code:materials&&method?'materials-proxy':'materials-missing',method:'Fusion',materials:materials||[],missing:materials?[]:slots.filter(s=>bodies.filter(s.accept).length<s.count).map(s=>s.label).concat(slots.every(s=>bodies.filter(s.accept).length>=s.count)?slots.map(s=>s.label):[]),spellMissing:!method,strict};
}
// If the obvious hand-self-special resource locks Extra summons to a
// printed race/attribute, don't call an incompatible nominal recipe ready.
// Other legal placement lines may exist; these remain unverified here.
// An unconditional printed material lock is separate from the boss recipe.
// Unrecognised exceptions cannot prove an allowed summon.
const smLockCache=new WeakMap();
function smLockText(card){
 const known=smLockCache.get(card);
 if(known&&known.desc===card.desc&&known.description===card.description)return known.value;
 const value=smText(card).replace(/\s+/g,' ').trim();
 smLockCache.set(card,{desc:card.desc,description:card.description,value});
 return value;
}
function smSynchroTargetFits(material,boss){
 const text=smLockText(material);
 const lock=/(?:^|\. |] )cannot be used as (?:a )?synchro material, except for the synchro summon of (?:an? )?([^.]+)/.exec(text);
 if(!lock)return true;
 const phrase=lock[1].split(', and all other materials')[0];
 const family=/^"([^"]+)" (?:synchro )?monster$/.exec(phrase);
 if(family)return reqFamily(boss,family[1]);
 const mention=/^monster that mentions a "([^"]+)" tuner as material$/.exec(phrase);
 if(mention)return smText(boss).split(/[\r\n]/,1)[0].includes('"'+mention[1]+'" tuner');
 return materialPredicate(phrase)?.accept(boss)===true;
}
function smPartnerFits(source,partner){
 const text=smLockText(source);
 const level=/the other synchro material\(s\) cannot be level (\d+)/.exec(text);
 if(level&&smLevel(partner)===Number(level[1]))return false;
 const family=/all other materials (?:must be|are) "([^"]+)" (pendulum )?monsters/.exec(text);
 if(!family)return true;
 return reqFamily(partner,family[1])&&(!family[2]||!!(smType(partner)&16777216));
}
function smPairFits(a,b){return smPartnerFits(a,b)&&smPartnerFits(b,a);}
function smLockFits(material,boss){
 if((smType(boss)&8192)&&!smSynchroTargetFits(material,boss))return false;
 const text=smText(material).replace(/\s+/g,' '),m=/special summon this card from your hand, also you cannot special summon monsters from the extra deck for the rest of this turn, except ([a-z -]+?) monsters/.exec(text);
 if(!m)return true;
 const allowed=m[1].replace(/-type$/,'').trim();
 return allowed===String(boss.race||'').toLowerCase()||allowed===String(boss.attribute||'').toLowerCase();
}
// Exact mandatory adjustment (e.g. a Tuner's level is reduced when used
// outside a named Synchro). Do not use the printed Level in that case.
function smMaterialLevel(c,boss){
 const text=smText(c).replace(/\s+/g,' '),m=/when using this card as synchro material for the synchro summon of a monster other than "([^"]+)", reduce this card.s level by (\d+)/.exec(text);
 if(m)return Math.max(0,smLevel(c)-(smName(boss)===m[1]?0:Number(m[2])));
 return smLevel(c);
}
function smDeployable(c,deck){
 const req=/cannot be summoned unless you control (?:a|an|1) face-up ["“]([^"”]+)["”]/i.exec(smText(c));
 return !req||deck.some(x=>smName(x)===req[1]);
}
function directSynchroHint(card,deck){
 const slots=parseSlots(card),level=smLevel(card);if(!slots||slots.length!==2||slots[0].count!==1||!level)return {code:'materials-unverified',method:'Synchro'};
 const bodies=deck.filter(c=>smMonster(c)&&smDeployable(c,deck)&&!(/cannot be used as (?:a )?synchro material[.!]/i.test(smText(c)))&&smLockFits(c,card));
 for(const tuner of bodies.filter(c=>Boolean(smType(c)&4096)&&slots[0].accept(c))){
  const target=level-smMaterialLevel(tuner,card);if(target<=0)continue;
  const options=bodies.filter(c=>c!==tuner&&!(smType(c)&4096)&&slots[1].accept(c)&&smPairFits(tuner,c)),dp=new Map([['0:0',[]]]);
  const byId=new Map(options.map(c=>[c.id,c]));
  for(const body of options){const l=smMaterialLevel(body,card);if(!l)continue;
   for(const [key,path] of [...dp]){
    const sum=Number(key.split(':')[0]);
    if(sum+l>target||path.some(id=>!smPairFits(byId.get(id),body)))continue;
    const next=[...path,body.id];dp.set((sum+l)+':'+next.length,next);
   }
  }
  const path=[...dp.entries()].filter(([key,path])=>Number(key.split(':')[0])===target&&path.length>=slots[1].count&&(slots[1].variable||path.length===slots[1].count)).sort((a,b)=>a[1].length-b[1].length)[0]?.[1];if(path)return {code:'materials-proxy',method:'Synchro',materials:[tuner.id,...path]};
 }
 return {code:'materials-missing',method:'Synchro'};
}
// A bounded Synchro-climb search. Selected Extra monsters count only if
// a separate nominal direct recipe reaches each of them from different
// physical Main copies. This is a material plan, not a same-turn combo.
function synchroClimbHint(card,deck){
 const slots=parseSlots(card),level=smLevel(card);
 if(!slots||slots.length!==2||slots[0].count!==1||!level)return null;
 const physical=deck.map((c,i)=>({c,i})).filter(x=>smMonster(x.c)&&smDeployable(x.c,deck)&&smLevel(x.c)>0&&!/cannot be used as (?:a )?synchro material[.!]/i.test(smText(x.c)));
 // Each intermediate checks its own target. A material consumed in the
 // first summon is not also a material of the final boss.
 const directInputs=physical.map(x=>({c:x.c,indices:[x.i],extra:[]}));
 // Enumerate a bounded, representative set of physical recipes. Excluding
 // an occupied index prevents a single card from being used by both branches.
 const disjoint=(a,b)=>a.every(i=>!b.includes(i));
 function recipe(target,inputs,requireExtra=false,max=12){
  const rs=parseSlots(target),lvl=smLevel(target);if(!rs||rs.length!==2||rs[0].count!==1||!lvl)return [];
  const byId=new Map(inputs.map(x=>[x.c.id,x.c]));
  const out=[],tuners=inputs.filter(x=>(smType(x.c)&4096)&&rs[0].accept(x.c)&&smLockFits(x.c,target));
  const others=inputs.filter(x=>!(smType(x.c)&4096)&&rs[1].accept(x.c)&&smLevel(x.c)>0&&smLockFits(x.c,target));
  for(const tuner of tuners){
   const needed=lvl-smMaterialLevel(tuner.c,target);if(needed<=0)continue;
   const byState=new Map([['0:0',[{indices:[...tuner.indices],extra:[...tuner.extra],materials:[tuner.c.id]}]]]);
   for(const body of others){
    for(const [key,paths] of [...byState].map(([k,v])=>[k,[...v]])){
     const [sum,count]=key.split(':').map(Number),total=sum+smMaterialLevel(body.c,target);if(total>needed||count>=needed||!rs[1].variable&&count>=rs[1].count)continue;
     const nk=total+':'+(count+1),bucket=byState.get(nk)||[];
     for(const p of paths){
      if(bucket.length>=max)break;
      if(!disjoint(p.indices,body.indices)||!disjoint(p.extra,body.extra))continue;
      if(p.materials.some(id=>!smPairFits(byId.get(id),body.c)))continue;
      bucket.push({indices:[...p.indices,...body.indices],extra:[...p.extra,...body.extra],materials:[...p.materials,body.c.id]});
     }
     if(bucket.length)byState.set(nk,bucket);
    }
   }
   for(const [key,paths] of byState){
    const [sum,count]=key.split(':').map(Number);
    if(sum!==needed||count<rs[1].count||!rs[1].variable&&count!==rs[1].count)continue;
    for(const path of paths)if(!requireExtra||path.extra.length){out.push(path);if(out.length>=max)return out;}
   }
  }
  return out;
 }
 const available=[...directInputs];
 // Each physical Extra copy is a distinct intermediate; evaluate direct
 // Main-only paths for it, never count itself or an unselected monster.
 for(const [i,boss] of deck.entries()){
  if(boss.id===card.id||!(smType(boss)&8192)||smLevel(boss)>=level||!smLockFits(boss,card)||/cannot be used as (?:a )?synchro material[.!]/i.test(smText(boss)))continue;
  for(const path of recipe(boss,directInputs,false,8))available.push({c:boss,indices:path.indices,extra:[i]});
 }
 if(available.length===directInputs.length)return null;
 const path=recipe(card,available,true,8)[0];
 return path?{code:'materials-proxy',method:'Synchro',route:'synchro-climb',materials:path.materials,setupMaterials:path.indices.map(i=>deck[i].id),intermediate:path.extra.map(i=>deck[i].id),conditional:true}:null;
}
function synchroHint(card,deck){
 const direct=directSynchroHint(card,deck);
 return direct.code==='materials-proxy'?direct:synchroClimbHint(card,deck)||direct;
}
function linkHint(card,deck){
 const slots=parseSlots(card),rating=smLevel(card);if(!slots||slots.length!==1||!rating||!slots[0].variable&&slots[0].count!==rating)return {code:'materials-unverified',method:'Link'};
 const bodies=deck.filter(c=>smMonster(c)&&slots[0].accept(c)&&smLockFits(c,card));
 // Direct Main Deck bodies contribute 1 each. For variable slots, a Link
 // climb might work with fewer bodies but is not established by this check.
 if(bodies.length>=rating&&rating>=slots[0].count)return {code:'materials-proxy',method:'Link',materials:bodies.slice(0,rating).map(c=>c.id)};
 return {code:'materials-unverified',method:'Link',reason:'direct-materials-not-established'};
}

/* Structural Xyz/RUM paths: physical selected copies and printed conditions only.
 * A supported path is not a simulated summon. No speculative archetype name scores. */
const XP_EXTRA=64|8192|8388608|67108864;
const xpType=c=>Number(c?.data?.type)||0;
const xpMain=c=>!!(xpType(c)&1)&&!(xpType(c)&XP_EXTRA);
const xpXyz=c=>!!(xpType(c)&8388608);
const xpLevel=c=>Number(c?.level??c?.data?.level)||0;
const xpText=c=>String(c?.desc||'').normalize('NFKC').replace(/[“”]/g,'"').toLowerCase().replace(/\s+/g,' ').trim();
const xpName=c=>String(c?.name||'').normalize('NFKC').toLowerCase();
const xpFamily=(c,name)=>xpName(c)===name||xpName(c).startsWith(name+' ')||xpName(c).endsWith(' '+name)||xpName(c).includes(' '+name+' ')||xpName(c).startsWith(name+'-')||xpName(c).endsWith('-'+name)||xpName(c).includes('-'+name+'-')||name==='roid'&&xpName(c).endsWith('roid');
const xpNormal=c=>xpMain(c)&&xpLevel(c)>0&&xpLevel(c)<=4&&!(xpType(c)&128)&&!/cannot be normal summoned|must (?:first )?be special summoned/.test(xpText(c));
// Free empty-field hand placement is not a Normal Summon. Recognize only
// explicit self-summon clauses, never opponent-dependent or GY placement.
function xpEmptyHandSpecial(c){
 if(!xpMain(c)||xpLevel(c)<=0||xpType(c)&128)return false;
 const t=xpText(c);
 return /(?:^|\. )if you control no monsters,? (?:you can )?special summon this card(?: \(from your hand\)| from your hand)(?:\.|$)/.test(t)||
  /(?:^|\. )must first be special summoned \(from your hand\) while you control no monsters(?:\.|$)/.test(t);
}
function xpSpecialFamily(c,deck){
 const text=xpText(c),m=/(?:^|\. )if (?:you control (?:a|an|1) "([^"]+)" monster|a "([^"]+)" monster is on the field),? (?:you can )?special summon this card(?: \(from your hand\)| from your hand)/.exec(text);
 const family=m?.[1]||m?.[2];
 return family?{family,partners:deck.filter(p=>xpMain(p)&&p.id!==c.id&&xpFamily(p,family))}:null;
}
function xpCopySummon(c,deck){
 const m=/when this card is normal summoned: (?:you can )?special summon 1 "([^"]+)" monster from your hand, and if you do, this card.s level becomes the current level of that special summoned monster/.exec(xpText(c));
 return m&&xpNormal(c)?deck.filter(p=>xpMain(p)&&p.id!==c.id&&xpFamily(p,m[1])&&xpLevel(p)>0):[];
}
// Derived structural facts from YGORD 0.2.72 and AIO 3.1.3 public card definitions; no raw card text. Exact full/effect-body fingerprint, ID, Xyz type and rank are required.
const XP_RECIPE_REFERENCE={"1621413":[3,5,null,5,"f89b443b","831e0366"],"2530830":[3,9,null,9,"a82acb47","46879396"],"3758046":[2,4,"fiend",4,"187a68be","ae09fe02"],"6511113":[2,4,null,4,"57970f3b","c1183fe0"],"6983839":[2,4,null,4,"1b2e827f","4efbe21c"],"7194917":[2,4,null,4,"40003f7b","a7e6333a"],"10678778":[2,8,null,8,"24a8af47","1a2f2e3c"],"11510448":[3,4,null,4,"a7bb23f9","fc86b269"],"11646785":[2,4,null,4,"0395b161","608ecc72"],"12219047":[2,2,null,2,"4e810134","0c3e3d9d"],"12632096":[3,9,null,9,"83d849a7","a94686fc"],"15092394":[2,5,null,5,"18d4ce86","faa72e56"],"16195942":[2,4,null,4,"c0d31f18","f48767d9"],"16691074":[2,7,null,7,"fd4a69f7","5a54474d"],"17016362":[2,4,"spellcaster",4,"ae0a9a27","b702c443"],"18963306":[2,8,null,8,"49b113ca","270147ef"],"19891310":[3,3,null,3,"9b55f6ab","fa6999c4"],"21313376":[2,5,null,5,"4368a99b","07a5f20b"],"21521304":[2,6,null,6,"74ac3082","d395bfd3"],"23603403":[2,8,"winged beast",8,"3828fb8b","5a9494fb"],"23649496":[2,4,null,4,"f31409d5","a1edd172"],"25853045":[3,4,"water",4,"67981f07","c6cd6cc6"],"26556950":[2,11,null,11,"2c8754d3","471c8b3a"],"27552504":[2,6,null,6,"321c60cb","e7c73a44"],"29085954":[2,1,null,1,"92138736","2dc73102"],"30100551":[2,4,null,4,"df446c4d","f0a2c7b0"],"33909817":[2,1,null,1,"d24d5ef9","1c04e6ed"],"36776089":[2,2,null,2,"8ea9937a","8f8d6c71"],"37279508":[2,4,"water",4,"60824481","6d410305"],"37649320":[2,2,null,2,"81bd17fb","ef7ff86e"],"39030163":[3,8,null,8,"27726beb","062c8eff"],"43047672":[3,12,null,12,"9f97bb00","a684a15f"],"44311445":[2,5,"earth",5,"2e2feacc","e4fa9b50"],"44405066":[2,7,null,7,"dc492041","b342dd6b"],"45533023":[3,5,"winged beast",5,"b6243d25","afa0d470"],"45742626":[2,6,null,6,"4f988733","05997208"],"46871387":[2,4,null,4,"c00116d0","1651264f"],"48905153":[4,4,null,4,"c81f58b7","11173570"],"49032236":[2,10,null,10,"bc296f91","b8f7e605"],"49121795":[2,4,"machine",4,"6213cbc2","7c3fa1b3"],"51497409":[2,3,"fiend",3,"d73362c9","fcb33400"],"51543904":[3,10,null,10,"80c120dd","db1bb078"],"53334641":[2,4,null,4,"7a16ce78","5d64ea41"],"53701457":[2,7,null,7,"b5603420","01aa8a26"],"54358015":[2,4,"dragon",4,"1c2ab2db","9061da09"],"55470553":[2,4,null,4,"99504845","82b08d6c"],"56292140":[3,3,null,3,"7e2bac2a","b8132a75"],"56638325":[3,4,null,4,"e9486fd9","79f2f289"],"56832966":[3,5,"light",5,"62259052","a193eb37"],"57031794":[2,5,null,5,"6656e226","7486a1b6"],"57707471":[2,6,null,6,"96976d4f","47581c12"],"58820923":[3,9,null,9,"a39fddef","4526fd36"],"62070231":[2,5,"water",5,"df598dbb","d959a1be"],"62541668":[2,12,null,12,"69860a92","6593548c"],"62709239":[2,3,null,3,"b5c87178","875d21e2"],"63767246":[2,8,null,8,"953cb386","a4da598f"],"66547759":[2,8,null,8,"9531db64","9f6459a1"],"71612253":[2,5,null,5,"7ec0cde8","3deab998"],"71921856":[2,4,null,4,"45e38a2b","55fadf78"],"73347079":[2,4,null,4,"af230275","d081cf86"],"73887236":[3,4,"winged beast",4,"434f8f35","33ec4559"],"74393852":[5,4,null,4,"a7aa22a8","52fd06c6"],"80796456":[2,4,null,4,"ceee0f5a","57d20b91"],"81927732":[3,6,"winged beast",6,"97034375","52107a33"],"82633039":[2,4,null,4,"0fe1caed","ac594c3a"],"82697249":[2,4,null,4,"42015f59","c05278fa"],"83531441":[2,3,null,3,"91fdcc92","05079490"],"84025439":[3,12,null,12,"68e54f94","a213579f"],"84224627":[2,2,null,2,"e8dd669d","076063fc"],"85115440":[2,4,null,4,"7c3debe9","8e66b992"],"85252081":[2,3,null,3,"fd98df1a","26f9c14c"],"85551711":[2,7,"spellcaster",7,"b3fe4e21","cedc87f1"],"86221741":[3,10,"winged beast",10,"34fb3e06","9f00a844"],"86532744":[3,4,"light",4,"bf2843ef","249715d3"],"90098780":[2,3,null,3,"5684f1f5","94168ba3"],"90162951":[2,10,null,10,"118d10bf","750344ab"],"90809975":[2,2,"aqua",2,"b817fb57","6095fe94"],"91499077":[2,4,null,4,"a6708f7a","b6c83187"],"93108839":[2,4,null,4,"45252ca0","b85037f3"],"93713837":[2,6,null,6,"3a9daf15","3fc5b164"],"96471335":[2,7,null,7,"8f9e3dd1","9dfbb63f"],"96592102":[2,4,"winged beast",4,"69fc1c73","59f9c8af"],"99469936":[3,6,"water",6,"16f88df0","7641937d"],"4019153":[3,1,null,1,"129c9e1b","897e4bb2"],"4997565":[2,3,null,3,"32aeb24a","8f25c420"],"6284176":[2,6,null,6,"e1dbed3c","c2f9b671"],"8165596":[2,8,null,8,"f040cbe1","e6c4001c"],"8809344":[2,4,null,4,"5826af6c","b9c65613"],"15232745":[3,1,null,1,"129c9e1b","897e4bb2"],"16643334":[2,4,null,4,"d8e99416","966c42cb"],"20248754":[2,4,null,4,"445b72eb","48835c08"],"23085002":[2,8,null,8,"cea2896f","5213b264"],"23672629":[2,5,null,5,"b96fd5f1","26b4d601"],"24701066":[2,5,null,5,"112fcaf7","eceef347"],"26096328":[3,11,null,11,"0e6ad994","4bf015b6"],"27240101":[2,1,null,1,"f6562a8e","36bdb53a"],"28400508":[2,8,null,8,"e6df693a","b32bc44b"],"28981598":[2,9,null,9,"a54112c4","37e26420"],"32530043":[2,4,null,4,"8df4f980","af1d571b"],"33779875":[2,8,null,8,"713c3bf6","62279939"],"34945480":[3,5,null,5,"e70154c4","bf489141"],"39622156":[2,3,null,3,"40856c20","10d32892"],"42230449":[3,1,null,1,"129c9e1b","897e4bb2"],"54191698":[2,2,null,2,"87c69dc9","1803308c"],"55285840":[2,4,null,4,"d6f8f79d","2df6389c"],"56337500":[2,3,null,3,"992bb0ab","8e9b1fd9"],"57450198":[2,7,null,7,"a25ac6f6","6a001854"],"59208943":[2,4,null,4,"4864b36b","4c717c5e"],"59479050":[2,3,null,3,"a010b41a","8066a9e0"],"60195675":[2,7,null,7,"af006a0d","07b4cfef"],"61248471":[2,6,null,6,"706a5810","fa9a05cd"],"61399402":[2,4,null,4,"2bfa937a","7e912a87"],"62517849":[2,4,null,4,"d97b6781","ffc50a74"],"66011101":[2,4,null,4,"2d5108d3","5c5493ca"],"78625448":[3,1,null,1,"129c9e1b","897e4bb2"],"79559912":[2,6,"fiend",6,"0f941520","6180953b"],"79747096":[4,2,null,2,"1611f879","95c1a50a"],"86331741":[2,4,null,4,"11464977","a0500348"],"87327776":[2,3,null,3,"2d57631e","708892e0"],"88021907":[3,4,null,4,"7ec4b9c5","d5c0f755"],"90590303":[2,4,null,4,"938be706","e2e5b3fd"],"92015800":[2,7,null,7,"4798c8e3","f02a93e5"],"93854893":[2,8,null,8,"9ad856d8","ea832011"],"95474755":[2,7,null,7,"36dcb158","ecfa8492"],"97584719":[2,9,null,9,"4a2957a6","951bf3ca"],"359563":[2,4,"dark",4,"349c5c92","0c856015"],"440556":[2,4,"water",4,"1da3015a","9377e21e"],"581014":[2,4,null,4,"f67bf037","be9048da"],"770365":[2,5,"spellcaster",5,"17353878","1f53f9dd"],"1249315":[2,2,null,2,"556a29ef","cfcce5e0"],"1426714":[2,3,null,3,"701e3e5a","fe615dd8"],"1639384":[2,8,null,8,"2cb94832","073df253"],"1855932":[2,4,"beast-warrior",4,"f66501b1","58435b97"],"1992816":[2,9,null,9,"676efebd","69e18b69"],"2061963":[3,4,null,4,"5d057b0c","76afa11c"],"2191144":[3,4,null,4,"b94eb16b","935183db"],"2407234":[3,4,null,4,"3de40e0d","def95b1d"],"2766877":[2,2,null,2,"a3d089a8","e22573c1"],"2978414":[2,8,"dragon",8,"f4341be9","53fd6948"],"3790062":[2,2,"dark",2,"3a59cf95","85470b2c"],"3814632":[2,10,null,10,"1c563c71","adba2bf5"],"3989465":[2,3,null,3,"f2f33f2c","a49e076e"],"4423206":[2,3,null,3,"9369b13b","5b716b11"],"5014629":[2,3,null,3,"36e8dbfb","58db24b5"],"6165656":[4,9,null,9,"b2276bfd","3ab2ccf7"],"6387204":[3,7,null,7,"f47973e9","11c0bf32"],"9161357":[2,6,null,6,"3cf450ef","f81f7516"],"10002346":[2,2,null,2,"110c6c94","5e1752c7"],"10389142":[2,7,null,7,"b846d2a6","bc6ab2bc"],"11398059":[2,4,null,4,"093e1332","e8e4450f"],"11411223":[3,4,null,4,"162b80fd","5496bf4d"],"11522979":[4,5,null,5,"8c723eed","a1fbb243"],"12014404":[2,4,null,4,"9af92bcc","d634aeef"],"12533811":[3,1,null,1,"ce92b236","db722235"],"12744567":[3,5,null,5,"b14b776b","8c93646a"],"13030280":[3,5,null,5,"8a575696","30242633"],"13183454":[2,5,"winged beast",5,"d08a8191","ebb1c19d"],"14152862":[2,6,"spellcaster",6,"1a0ff7bc","63621f9d"],"15561463":[2,6,null,6,"16182d86","b32e88d5"],"15914410":[2,3,null,3,"48e0e2c0","0b998a8e"],"16037007":[2,7,null,7,"54244ae2","7b5e06d0"],"16259549":[2,3,null,3,"453707a4","cd3d7bba"],"18511599":[2,6,"dinosaur",6,"2296464f","f741cb67"],"19333131":[2,5,null,5,"b0793bc9","e1e5e5d9"],"19684740":[3,6,null,6,"a04d4947","be299e39"],"20563387":[3,5,null,5,"a34517e1","5c577042"],"20785975":[3,5,null,5,"b30a9111","b4915494"],"21044178":[2,4,null,4,"0dd6ce20","8b30218d"],"21501505":[2,4,null,4,"9c1fb52c","9251f581"],"22110647":[2,7,null,7,"680902f4","33a411c6"],"22653490":[2,4,"wind",4,"0714dd54","7dd8669f"],"23454876":[3,5,null,5,"b3180b9c","2e45f5eb"],"23998625":[3,5,null,5,"ce35e8c9","d9bd5e94"],"25341652":[2,4,null,4,"8373332e","8f24984f"],"26211048":[2,5,"insect",5,"2c4e34da","a061f636"],"26329679":[2,4,"light",4,"d2eccb75","48170e4c"],"26563200":[2,3,null,3,"7cdf8d79","973d181b"],"27337596":[2,6,"dragon",6,"aa320927","8080c863"],"28150174":[2,4,null,4,"853a247e","aba67255"],"28290705":[2,4,"earth",4,"f75eb6c9","a1d03576"],"28912357":[2,4,"machine",4,"24382ca9","b9cb29cb"],"29515122":[3,5,null,5,"fff1b293","7b5647ae"],"29669359":[2,5,null,5,"d24ffcca","019b67fa"],"30741334":[3,8,null,8,"d7fa0457","9d05bbfb"],"31320433":[2,3,null,3,"d537c0a6","4afa71cc"],"31386180":[2,5,null,5,"538bee61","8054b4b1"],"31437713":[2,4,null,4,"e1fd7ee7","7bc59d60"],"31563350":[2,4,null,4,"1aedb9bb","159d894e"],"31801517":[2,8,null,8,"2e04b10a","c96a6923"],"32003338":[3,3,null,3,"5b8590a0","4547570d"],"32224143":[2,2,null,2,"a3b1a0e7","97fca44e"],"32446630":[4,3,"dark",3,"dd4a3899","484a932d"],"32559361":[3,10,null,10,"e105981b","e050224e"],"33776843":[3,9,null,9,"8d443492","1137e56b"],"34086406":[2,4,null,4,"e5391e30","67e1cc1b"],"36076683":[2,5,"water",5,"6edf7ab1","e63912e0"],"37057743":[2,3,"fire",3,"487e79b8","e3a2ac16"],"37926346":[2,4,null,4,"e5839abb","571589f8"],"38180759":[3,4,null,4,"971c61e0","7bf8ab10"],"38250531":[2,5,"zombie",5,"d80d7b01","8b556877"],"38273745":[3,4,null,4,"b902c618","43a8c308"],"38495396":[2,6,null,6,"db72fed4","5fe1724d"],"39139935":[2,5,null,5,"85fc8ab6","57e794e6"],"39272762":[3,8,null,8,"8f867d84","acbf7b20"],"39972129":[2,2,"beast",2,"aedce942","3e0e3c77"],"39987164":[3,4,null,4,"a1a5b7f9","f3a87729"],"40424929":[3,3,null,3,"a4849fc9","8aac5084"],"41147577":[3,7,null,7,"b42b7314","f418a9f1"],"41309158":[3,4,null,4,"cc16a551","f8315801"],"42421606":[2,4,null,4,"2de10aba","27de05f1"],"42752141":[2,4,"dinosaur",4,"070eaf72","583b56d4"],"44505297":[2,6,null,6,"d9007548","5798ce41"],"46772449":[2,4,null,4,"56ceadce","7d16dae3"],"46895036":[2,1,null,1,"9740fb91","a56900bd"],"47017574":[4,10,null,10,"1bdfb9b8","e638bdce"],"47506081":[2,3,null,3,"41565e11","9b1e8c67"],"47579719":[2,3,"light",3,"ec23262f","a1505c7d"],"47805931":[2,3,null,3,"c33d37f7","a9a9376d"],"48009503":[2,4,"warrior",4,"a4870c56","483bae35"],"48739166":[2,4,null,4,"bf7b78d3","c869ce2a"],"48928529":[3,1,null,1,"4fed764a","3f8ff48b"],"48995978":[3,8,null,8,"9840d83e","9b9f662a"],"49195710":[3,3,"dark",3,"59d22e9c","55f5620d"],"49202331":[3,11,null,11,"f6d553e9","7fbccabf"],"49221191":[4,4,"water",4,"fc67f08d","9ca56c0f"],"49456901":[4,5,null,5,"49663368","b37f222e"],"49678559":[3,4,"light",4,"b8c62252","fd51be36"],"50449881":[2,5,null,5,"55ba8360","82c442b0"],"50789693":[2,2,null,2,"68c4805e","e9024037"],"51735257":[2,4,null,4,"49d12e17","ad8ec77a"],"51960178":[2,4,"fairy",4,"544cca28","20460331"],"52558805":[2,3,null,3,"bd4d1f80","2ce43132"],"53244294":[3,4,null,4,"7b7e5781","bd50e211"],"54366836":[3,1,null,1,"693008e6","645a9967"],"54719828":[3,4,null,4,"5ce27110","da113380"],"55067058":[2,5,null,5,"9d9dd232","4bf044e2"],"55727845":[3,2,null,2,"3568f621","861129bf"],"55888045":[3,5,null,5,"8828e4cb","b78b5a3e"],"55935416":[3,1,null,1,"0497e495","56c56ef8"],"56051086":[3,2,"dark",2,"e8426489","99db8f73"],"56840427":[3,4,"light",4,"26dd1e7b","c4db043f"],"56910167":[2,10,null,10,"6d60b9ae","565ba2fa"],"57043117":[2,3,"rock",3,"2fc4a9d1","7387c59b"],"58058134":[2,1,null,1,"2bf1ce98","b97dceac"],"58069384":[2,5,"machine",5,"da2d509b","b4989c8c"],"59170782":[3,3,null,3,"5b4e4ecf","c6a4f8b6"],"59627393":[3,4,null,4,"01a835cf","6b3ff65f"],"60181553":[3,1,null,1,"6d496427","0aaeeaf6"],"60645181":[2,4,"warrior",4,"cbca0fd6","8b0275a3"],"60992364":[2,5,null,5,"520c5f04","149c1a74"],"61344030":[2,4,"light",4,"5a28f8cb","b259dc96"],"63746411":[2,4,null,4,"5a66a35e","0354af5b"],"64245689":[2,3,"earth",3,"51e7b2af","ace05525"],"64332231":[2,8,null,8,"84244306","7333ae23"],"64554883":[2,6,null,6,"9af5dab2","7c38339b"],"64689404":[2,6,null,6,"5a1e63a2","a1b558e7"],"65301952":[3,4,"spellcaster",4,"5e0093e0","d43a867d"],"65676461":[3,4,null,4,"02e1dade","badab88e"],"65884091":[2,4,"dark",4,"ea8ef8d9","59c2463e"],"66506689":[3,4,null,4,"05ea6ca2","23857532"],"66523544":[3,10,null,10,"726a7e2a","092f8f25"],"66970002":[3,5,null,5,"8f7faa9d","9069232c"],"67173574":[4,5,"light",5,"150f9285","cac25903"],"68396121":[3,9,null,9,"47c118e0","2d9e2067"],"68597372":[2,4,null,4,"66faa61d","d89e314e"],"68618157":[3,4,null,4,"f4f969a9","ed6bbbb9"],"68836428":[3,3,null,3,"0ee4fc2e","74b67cf5"],"69058960":[2,1,null,1,"789bf8fc","e289ff38"],"69069911":[2,4,null,4,"38fc4029","dd71293c"],"69170557":[3,9,null,9,"9f13fa80","c2d9c533"],"69610924":[2,3,null,3,"9453f090","4b257d96"],"69840739":[2,5,null,5,"4ca412f0","c0a29840"],"71068247":[2,3,"wind",3,"448ef9ef","72ed967b"],"72167543":[2,4,"spellcaster",4,"b09da763","7fdc777c"],"73289035":[2,4,"light",4,"5682254d","324163b0"],"73445448":[2,8,"dark",8,"1c2f5a5b","be05e084"],"73659078":[2,4,"water",4,"30f539a2","57077536"],"73964868":[2,5,"light",5,"0347e51a","0eaa2cce"],"74294676":[2,4,"dinosaur",4,"0491769c","a87cae62"],"74371660":[2,7,"water",7,"2c205695","da69a36e"],"74416224":[2,3,"water",3,"a79bf1fa","4d3ca939"],"74593218":[3,4,"warrior",4,"4c31b926","c753cf2b"],"75253697":[2,6,null,6,"277b4ff2","b1323eb9"],"75367227":[2,3,null,3,"c4197a35","2c6e0b77"],"75433814":[2,8,null,8,"67f95c95","834a40c0"],"75574498":[2,4,null,4,"daa52dd1","13588562"],"75620895":[3,4,null,4,"bc936147","c1cd9ab7"],"76067258":[2,4,"dark",4,"80289e9a","f1146207"],"76372778":[2,4,null,4,"643311bb","7a455ed0"],"76419637":[4,4,null,4,"794e79e4","93bc1b9d"],"76589815":[2,3,null,3,"1e93009b","513158c5"],"77205367":[4,3,"dark",3,"a42a9745","891a46b1"],"77334267":[2,5,null,5,"a368c31e","7c2cabae"],"77631175":[2,4,"warrior",4,"eda97b9a","3e015c0a"],"77799846":[2,8,"machine",8,"dbb20f0a","90e32907"],"78156759":[2,3,null,3,"0a5662d7","7718a681"],"80117527":[2,7,null,7,"f1211ecf","8f8db099"],"80764541":[2,4,null,4,"7642a90a","1103e5f7"],"81122844":[2,3,null,3,"fca0a015","9efc896b"],"81330115":[2,3,null,3,"7f3286e0","102567ae"],"82308875":[3,7,null,7,"1b3f8537","11e97a7c"],"82944432":[2,4,"warrior",4,"86c673a7","71734477"],"84013237":[2,4,null,4,"7168b640","2ca98caf"],"84124261":[2,1,null,1,"8c32c0ab","7688ea37"],"84401683":[2,3,"rock",3,"a997f0b1","328f65af"],"84417082":[3,4,null,4,"3edcc1d8","123c8648"],"85121942":[4,5,null,5,"0fda1774","eab8a822"],"85909450":[3,4,"wind",4,"a6731dc7","ed830271"],"86848580":[2,4,"winged beast",4,"fb1dbd92","75851147"],"87911394":[3,5,null,5,"1488f73e","c2e8f757"],"88120966":[2,8,null,8,"24329ed8","c3acc313"],"88177324":[2,8,null,8,"d80d8b00","4c0339c1"],"88754763":[4,9,null,9,"018f3b8c","8cdb66ce"],"88942504":[2,3,null,3,"982580c1","bcd97447"],"89516305":[3,8,null,8,"e909fadb","2586df5f"],"89642993":[2,1,null,1,"cc705ee3","6f90c48f"],"90726340":[2,4,null,4,"6a1c2ab8","abb09d73"],"91895091":[2,3,"earth",3,"1692999a","ee32de30"],"91949988":[2,7,null,7,"b97d2ff3","f3dfb191"],"92661479":[2,6,null,6,"a49ed74c","7e014d2d"],"92918648":[2,7,"spellcaster",7,"2817f6b1","7db7dd46"],"93568288":[2,4,null,4,"5681fe81","a87bdba6"],"93730230":[2,3,null,3,"47452e31","c5e9b71b"],"94119480":[2,5,null,5,"f8ac6249","3b831919"],"94380860":[2,4,null,4,"e962237b","02169942"],"95113856":[2,9,null,9,"8c8a54ca","a66ef276"],"95169481":[2,4,null,4,"000cadda","5299b9b7"],"95239444":[2,7,null,7,"c7d79669","007b4db3"],"95442074":[2,1,null,1,"c33141b9","078d856d"],"95992081":[2,3,null,3,"031ae2ec","96825716"],"96381979":[2,4,"beast-warrior",4,"28910bd2","395d1175"],"96864105":[3,6,null,6,"4ad02095","96e19047"],"97170107":[2,2,null,2,"6d820001","ea124072"],"97403510":[3,9,null,9,"ef021925","d24071b8"]};
function xpRecipeText(value){
 return String(value||'').normalize('NFKC').replace(/[“”]/g,'"').replace(/[\u200b\u200c\u200d\ufeff]/g,'').replace(/\\r\\n|\\n|\\r|<br\s*\/?\s*>|[\u2028\u2029]/gi,'\n').replace(/<\/?(?:a|span|b|strong|i|em)(?:\s+[^>]*)?>/gi,'').replace(/&nbsp;/gi,' ').trim();
}
function xpReferenceRecipe(boss,raw){
 const row=XP_RECIPE_REFERENCE[Number(boss?.id)];
 if(!row||!raw||!xpXyz(boss)||xpLevel(boss)!==row[3])return null;
 const fingerprint=relicFingerprint(raw);
 if(fingerprint!==row[4]&&fingerprint!==row[5])return null;
 const [need,level,qualifier]=row,attrs=['dark','light','earth','water','fire','wind','divine'];
 return {need,level,qualifier,accept:c=>!qualifier||(attrs.includes(qualifier)?String(c.attribute).toLowerCase()===qualifier:String(c.race).toLowerCase()===qualifier),source:'exact-catalog-fingerprint'};
}
function xpMaterials(boss){
 const raw=xpRecipeText(boss.desc);
 // Some adapters flatten the first material line; split only on an explicit
 // printed effect opener, never an arbitrary substring of the recipe.
 const line=raw.split(/\r\n|\r|\n/,1)[0].replace(/^(\d+\+?\s+Level\s+\d+\s+(?:(?:"[^"]+"|[A-Za-z-]+)\s+)?(?:Pendulum\s+)?monsters?)\s+(?=(?:Once per|You can|If |When |While |Must |Cannot |During |This card |Neither player|Both players))/i,'$1\n').split('\n',1)[0].toLowerCase().trim();
 // A quoted family plus a card class is conjunctive. Require corroboration
 // from native set codes on both sides, not just a word in a card name.
 const typed=/^([2-5])(?:\+)? level (\d+) "([^"]+)" (pendulum )?monsters?$/.exec(line);
 if(typed){
  const [,count,level,family,pendulum]=typed;
  let codes=(boss.data?.setcodes||[]).filter(n=>Number(n)>0);
  // A named material family need not be the boss's own archetype. The
  // public Galaxion recipe is corroborated by all 19 named Photon Main
  // monsters in the 0.2.72/3.1.3 catalogue (native setcode 85).
  if(!codes.length||!reqFamily(boss,family)){
    const proof={40390147:{family:'photon',code:85,fingerprint:'6af96dd9'}}[Number(boss.id)];
    if(!proof||proof.family!==family||relicFingerprint(raw)!==proof.fingerprint)return null;
    codes=[proof.code];
  }
  const accept=c=>xpMain(c)&&(!pendulum||!!(xpType(c)&16777216))&&reqFamily(c,family)&&
   (c.data?.setcodes||[]).some(n=>codes.some(code=>Number(code)===Number(n)));
  return {need:Number(count),level:Number(level),qualifier:family,accept};
 }
 const m=/^([2-5])(?:\+)? level (\d+) (?:([a-z -]+?) )?monsters?\s*$/.exec(line);
 if(!m)return xpReferenceRecipe(boss,raw);
 const qualifier=m[3]?.replace(/-type$/,'')||null, attrs=['dark','light','earth','water','fire','wind','divine'];
 return {need:Number(m[1]),level:Number(m[2]),qualifier,accept:c=>!qualifier||(attrs.includes(qualifier)?String(c.attribute).toLowerCase()===qualifier:String(c.race).toLowerCase()===qualifier)};
}
/* A concrete two-card access hypothesis needs an actual placement resource,
   not two arbitrary same-level bodies. Keep opponent-dependent and GY-only
   conditions separate from going-first opening access. */
function xpNormalFamily(c,p){
 const text=xpText(c);if(!xpNormal(c)||!xpMain(p))return false;
 const normal=/during the turn this card was normal summoned, you can normal summon 1 "([^"]+)" monster in addition to your normal summon/.exec(text);
 if(normal&&xpNormal(p)&&xpFamily(p,normal[1]))return true;
 const special=/(?:when|if) this card is normal summoned: (?:you can )?special summon 1 (?:level (\d+) (?:or lower )?)?"([^"]+)" monster from your hand/.exec(text);
 return !!special&&xpFamily(p,special[2])&&(!special[1]||xpLevel(p)===Number(special[1])||special[0].includes('or lower')&&xpLevel(p)<=Number(special[1]))&&!/cannot be special summoned|must (?:first )?be special summoned/.test(xpText(p));
}
function xpLevelAdjuster(c){
 const t=xpText(c),m=/up to twice per turn: you can target 1 "([^"]+)" monster on the field[^.]*increase its level by 1[^.]*\.(?:[^.]*reduce its level by 1)?/.exec(t);
 if(m)return {family:m[1],uses:2,up:true,down:/reduce its level by 1/.test(t)};
 return null;
}
function xpPairRoute(boss,a,b){
 const spec=xpMaterials(boss);if(!spec||spec.need!==2||!xpMain(a)||!xpMain(b)||!spec.accept(a)||!spec.accept(b))return null;
 const rank=spec.level,make=(method,conditional=true,opponent=false)=>({method,rank,cards:[a.id,b.id],conditional,opponent});
 for(const [x,y] of [[a,b],[b,a]]){
  if(xpCopySummon(x,[x,y]).some(p=>p.id===y.id)&&xpLevel(y)===rank)return make('normal-hand-level-copy');
  const normal=xpNormalFamily(x,y);
  const family=xpSpecialFamily(x,[x,y]);
  const familySelf=family&&xpFamily(y,family.family)&&xpNormal(y);
  const emptyFirst=xpEmptyHandSpecial(y);
  const levelsMatch=xpLevel(x)===rank&&xpLevel(y)===rank;
  // Place y on an empty field first, then x either by its printed family
  // condition or Normal Summon. Both can precede an available Xyz payoff.
  if(levelsMatch&&emptyFirst&&family&&xpFamily(y,family.family)&&x.id!==y.id)return {...make('empty-field-family-special'),normalCost:0};
  if(levelsMatch&&emptyFirst&&xpNormal(x)){const otherFamily=xpSpecialFamily(x,[x,y]);if(otherFamily&&xpFamily(y,otherFamily.family))return {...make('empty-field-family-special'),normalCost:0};return {...make('empty-field-normal'),normalCost:1};}
  const opponent=/if your opponent controls a monster and you control no monsters,? (?:you can )?special summon this card/.test(xpText(x))&&xpNormal(y);
  if(!normal&&!familySelf&&!opponent)continue;
  const levels=[xpLevel(a),xpLevel(b)];
  if(levels[0]===rank&&levels[1]===rank)return make(normal?'normal-family-extension':familySelf?'family-self-special':'opponent-field-extender',true,!!opponent&&!normal&&!familySelf);
  for(const z of [a,b]){
   const adj=xpLevelAdjuster(z);if(!adj||!xpFamily(a,adj.family)||!xpFamily(b,adj.family))continue;
   const deltas=levels.map(l=>rank-l);
   if(deltas.every(v=>v>=0||adj.down)&&deltas.reduce((n,v)=>n+Math.abs(v),0)<=adj.uses)return make('normal-family-level-adjust',true,!!opponent&&!normal&&!familySelf);
  }
  const copying=/target 1 "([^"]+)" monster you control or in your (?:gy|graveyard); this card.s level becomes the current level of that monster/.exec(xpText(x));
  if(copying&&xpFamily(y,copying[1])&&xpLevel(y)===rank&&(!/except for the xyz summon of a "([^"]+)"/.test(xpText(x))||xpFamily(boss,/except for the xyz summon of a "([^"]+)"/.exec(xpText(x))[1])))return make('field-family-level-copy',true,!!opponent&&!normal&&!familySelf);
 }
 return null;
}
function xpPathsFor(boss,deck,context={}){
 const spec=xpMaterials(boss);if(!spec)return [];
 const body=deck.filter(xpMain).filter(spec.accept).filter(c=>!/\bcannot be used as (?:an? )?xyz material[.!]/.test(xpText(c))),unique=[...new Map(body.map(c=>[c.id,c])).values()],paths=[],seen=new Set();
 if(spec.need===2)for(let i=0;i<unique.length;i++)for(let j=i;j<unique.length;j++){
  if(i===j&&body.filter(c=>c.id===unique[i].id).length<2)continue;
  if(!smPairFits(unique[i],unique[j]))continue;
  const p=xpPairRoute(boss,unique[i],unique[j]);if(!p)continue;
  const key=p.method+':'+[...p.cards].sort((a,b)=>a-b).join(':');
  if(!seen.has(key)){seen.add(key);paths.push(p);}
 }
 const same=body.filter(c=>xpLevel(c)===spec.level);
 if(same.length>=spec.need){
  for(let i=0;i<same.length;i++){
   const group=[same[i]];
   for(let j=i+1;j<same.length&&group.length<spec.need;j++)
    if(group.every(c=>smPairFits(c,same[j])))group.push(same[j]);
   if(group.length===spec.need){
    paths.push({method:'same-level-copies',rank:spec.level,cards:group.map(c=>c.id),conditional:true});
    break;
   }
  }
 }
 // Printed alternate overlay methods use an already reachable selected Xyz.
 // One recursion only: never chain speculative overlay routes indefinitely.
 const overlay=/you can also xyz summon this card by using a "([^"]+)" xyz monster you control as material/.exec(xpText(boss));
 if(overlay&&!context.skipOverlay){
  for(const base of deck.filter(c=>xpXyz(c)&&c.id!==boss.id&&xpFamily(c,overlay[1]))){
   const route=xpPathsFor(base,deck,{skipOverlay:true}).find(p=>p.method!=='same-level-copies');
   if(route)paths.push({...route,method:'alternate-overlay',rank:spec.level,baseId:base.id});
  }
 }
 return paths;
}
function xpOpeningPair(n,a,b,k=5){
 if(!n||!a||!b)return 0;const miss=x=>{let p=1;for(let i=0;i<Math.min(k,n);i++){if(n-x-i<=0)return 0;p*= (n-x-i)/(n-i);}return p;};
 return Math.max(0,1-miss(a)-miss(b)+miss(a+b));
}
function xpRouteDensity(card,context){
 const plan=context.xyzPlan;if(!plan||!xpMain(card)||xpLevel(card)>4)return null;
 const current=context.deckCounts.get(card.id)||0,n=Math.max(context.planningMinimum,context.balance?.main+1||0),rows=[];
 for(const boss of new Map(plan.selected.map(c=>[c.id,c])).values()){
  const routes=plan.main.filter(c=>c.id!==card.id).map(p=>({p,route:xpPairRoute(boss,card,p)})).filter(x=>x.route&&!x.route.opponent&&
    // Generic bodies can be nominal materials but must not be rewarded as
    // if they were the engine merely because a real self-extender exists.
    (x.route.method!=='empty-field-normal'||xpEmptyHandSpecial(card)||familyOverlap(card,x.p)||familyOverlap(card,boss)||describes(card,x.p)||describes(x.p,card)||describes(boss,card)));
  if(!routes.length)continue;
  const partners=routes.map(x=>x.p.id),b=partners.length,from=xpOpeningPair(n,current,b),to=xpOpeningPair(n,current+1,b);
  const established=(plan.paths.find(x=>x.boss.id===boss.id)?.paths||[]).filter(p=>!p.opponent&&p.method!=='same-level-copies'&&p.method!=='alternate-overlay');
  const centrality=established.length?established.filter(p=>p.cards.includes(card.id)).length/established.length:1;
  const payoff=/quick effect|negate|return that target to the hand|destroy.*your opponent/.test(xpText(boss))?1.15:1;
  // A scarce material that opens a whole distinct payoff is worth more than
  // another interchangeable Rank-4 extender. Report raw draw probability
  // separately from the priority weight; the latter is NOT a win rate.
  const normalFree=routes.filter(x=>x.route.normalCost===0).length;
  const priority=(to-from)*(1+centrality*.85)*payoff*(normalFree?1.12:1);
  if(to>from)rows.push({bossId:boss.id,boss:boss.name,rank:xpLevel(boss),partners:[...new Set(partners)],partnerCopies:b,from,to,delta:to-from,centrality,priority,normalFreePartnerCopies:normalFree,method:routes.find(x=>x.route.normalCost===0)?.route.method||routes[0].route.method});
 }
 rows.sort((a,b)=>b.priority-a.priority||b.delta-a.delta||b.rank-a.rank||a.bossId-b.bossId);
 return rows[0]||null;
}
function xyzIntent(context){
 const xyz=context.deck.filter(xpXyz),selected=[...new Map(xyz.map(c=>[c.id,c])).values()],main=context.deck.filter(xpMain);
 if(!selected.length||xyz.length<context.deck.filter(c=>xpType(c)&XP_EXTRA).length/2)return null;
 return {selected,main,paths:selected.map(b=>({boss:b,paths:xpPathsFor(b,context.deck,context)}))};
}
function xyzRankUpRoutes(card,context){
 const text=xpText(card),t=text.split(/\. \(/,1)[0];
 if(!/^rank-up-magic/i.test(card.name||'')||!/^target (?:1 |the 1 )[^;]*xyz monster/.test(t)||!t.includes('special summon from your extra deck'))return null;
 const rankRule=/target 1 rank (\d+)( or higher)? xyz monster you control/.exec(t),rank=rankRule?Number(rankRule[1]):0,higher=!!rankRule?.[2];
 const highest=/target the 1 xyz monster you control with the highest rank/.test(t),numberOnly=/target 1 "number" xyz monster you control, except a "number c" monster/.test(t);
 const generic=/target 1 (?:face-up )?xyz monster you control;/.test(t);
 if(!rankRule&&!highest&&!numberOnly&&!generic)return null;
 const delta=/\b2 ranks higher\b/.test(t)?2:/\b1 rank higher\b/.test(t)?1:0;
 if(!delta)return null;
 const wantsC=/special summon from your extra deck, 1 "number c"/.test(t),allowsCXyz=/"number c" or "cxyz"/.test(t),sameNumber=/same number in its name/.test(t),sameType=/same type/.test(t),sameAttr=/same (?:type and )?attribute/.test(t);
 if(!wantsC&&!highest)return null;
 const selected=context.deck.filter(xpXyz),routes=[];
 for(const a of selected){if(rank&&(higher?xpLevel(a)<rank:xpLevel(a)!==rank))continue;if(numberOnly&&!/^number \d+\b/i.test(a.name))continue;
  for(const b of selected){
   if(wantsC&&!(/^number c\d+\b/i.test(b.name)||allowsCXyz&&/^cxyz\b/i.test(b.name)))continue;
   if(xpLevel(b)!==xpLevel(a)+delta)continue;
   if(sameType&&String(a.race)!==String(b.race)||sameAttr&&String(a.attribute)!==String(b.attribute))continue;
   if(sameNumber&&/^number (\d+)/i.exec(a.name)?.[1]!==/^number c(\d+)/i.exec(b.name)?.[1])continue;
   const paths=xpPathsFor(a,context.deck,context);
   routes.push({baseId:a.id,base:a.name,upgradeId:b.id,upgrade:b.name,paths,highestRankCondition:highest,conditional:true});
  }
 }
 return {routes};
}
function xpNormalRevivalLine(card,context){
 if(!xpMain(card)||xpLevel(card)<5)return null;
 const t=xpText(card),m=/^if you control (?:a|an) "([^"]+)" or "([^"]+)" monster, you can normal summon this card without tributing\. if summoned this way: target 1 "([^"]+)" in your (?:gy|graveyard)(?: \(if possible\))?;[^.]{0,200}special summon that target/.exec(t);
 if(!m)return null;
 const partners=context.deck.filter(c=>xpMain(c)&&c.id!==card.id&&(xpFamily(c,m[1])||xpFamily(c,m[2]))&&(xpNormal(c)||xpEmptyHandSpecial(c)));
 const target=context.deck.find(c=>xpMain(c)&&xpName(c)===m[3]&&xpLevel(c)===xpLevel(card)&&c.id!==card.id&&!/cannot be special summoned/.test(xpText(c)));
 if(!partners.length||!target)return null;
 const legalPayoffs=context.deck.filter(xpXyz).concat(context.poolCards.filter(c=>xpXyz(c)&&!context.deckCounts.has(c.id)&&context.deck.filter(xpXyz).length<context.extraLimit&&cardCopyLimit(context,c)>0&&Number(context.marks[String(c.id)])!==-1));
 const bosses=[...new Map(legalPayoffs.map(c=>[c.id,c])).values()].filter(c=>{const spec=xpMaterials(c);return spec?.need===2&&spec.level===xpLevel(card)&&spec.accept(card)&&spec.accept(target)&&smPairFits(card,target);});
 const suppliers=context.deck.filter(c=>{const text=xpText(c);const m=/(?:^|\. )send 1 "([^"]+)" or "([^"]+)" monster you control to the gy to activate/.exec(text);return m&&(xpFamily(target,m[1])||xpFamily(target,m[2]));});
 return bosses.length?{cardIds:[target.id,...partners.slice(0,5).map(c=>c.id)],payoffs:bosses.map(c=>c.id),target:target.name,supplierIds:suppliers.map(c=>c.id),premise:'Requires a controlled family monster, unused Normal Summon and exact target in own GY; not an opening pair'}:null;
}
function xyzAdjustment(card,context){
 const out={points:0,priority:0,evidence:[],warnings:[]},plan=context.xyzPlan,t=xpText(card);
 function add(code,points,role,details={}){out.points+=points;out.priority+=points;out.evidence.push({code,points,role,...details,conditional:true});}
 const rankup=xyzRankUpRoutes(card,context);
 if(rankup){const routes=rankup.routes;if(!routes.length)out.warnings.push({code:'xyz-missing-rankup-route'});else if(routes.some(r=>r.paths.length))add('xyz-rankup-route',15,'payoff',{routes:routes.slice(0,5)});else{add('xyz-rankup-route',6,'payoff',{routes:routes.slice(0,5)});out.warnings.push({code:'xyz-rankup-materials-unverified'});}return out;}
 const normalRevival=xpNormalRevivalLine(card,context);if(normalRevival)add('xyz-conditional-normal-revival',normalRevival.supplierIds.length?8:5,'recover',normalRevival);
 if(!plan)return out;
 // Xyz recovery is conditional on prior successful summon and GY availability;
 // match an actual rank route instead of treating extra monsters as Main Deck.
 if(/^target 1 xyz monster in your (?:gy|graveyard); special summon it, and if you do, attach this card to it as material/.test(t)){
  const reachable=plan.paths.filter(p=>p.paths.length);if(reachable.length)add('xyz-recovery',10,'recover',{cardIds:reachable.map(x=>x.boss.id)});else out.warnings.push({code:'xyz-missing-recovery-route'});return out;
 }
 if(/^target 1 xyz monster in your (?:gy|graveyard); special summon it/.test(t)&&plan.paths.some(p=>p.paths.length))add('xyz-recovery',8,'recover');
 // Printed detach-cost interaction: not a generic response, tied to a
 // reachable Extra Deck, and still conditional on an Xyz with materials.
 if(/when (?:your|an) opponent activates a monster effect: detach 1 xyz material from a monster you control; negate the activation/.test(t)){
  if(plan.paths.some(p=>p.paths.length))add('xyz-interaction',8,'interact',{cardIds:plan.paths.filter(p=>p.paths.length).map(p=>p.boss.id)});
  else out.warnings.push({code:'xyz-missing-recovery-route'});
  return out;
 }
 const recruiter=/when a face-up "([^"]+)" monster(?:\(s\))? you control is destroyed by battle or by a card effect and sent to the (?:gy|graveyard): special summon 1 level (\d+) or lower "\1" monster from your deck/.exec(t);
 if(recruiter){const eligible=plan.main.filter(c=>xpFamily(c,recruiter[1])&&xpLevel(c)<=Number(recruiter[2]));if(eligible.length>=3)add('xyz-restart',7,'recover',{cardIds:eligible.slice(0,8).map(c=>c.id)});}
 if(xpMain(card)){
  const density=xpRouteDensity(card,context);
  if(density&&density.delta>=.015)add('xyz-route-density',Math.min(17,8+Math.round(density.delta*120)),'access',{cardIds:density.partners,route:density,partnerCopies:density.partnerCopies});
  const restart=/banish 1 "([^"]+)" monster from your (?:gy|graveyard), then target 1 "\1" monster in your (?:gy|graveyard); add it to your hand/.exec(t);
  if(restart&&plan.main.filter(c=>xpFamily(c,restart[1])).length>=5)add('xyz-family-grave-recovery',10,'recover',{cardIds:plan.main.filter(c=>xpFamily(c,restart[1])).map(c=>c.id)});
  const ext=xpSpecialFamily(card,plan.main),copy=xpCopySummon(card,plan.main);
  if(copy.length&&plan.selected.some(x=>xpMaterials(x)&&copy.some(p=>xpLevel(p)===xpMaterials(x).level&&xpMaterials(x).accept(p)&&xpMaterials(x).accept(card))))add('xyz-level-copy-starter',11,'access',{cardIds:copy.map(x=>x.id)});
  if(ext?.partners.length){
   const rankMatch=plan.selected.some(x=>xpMaterials(x)?.level===xpLevel(card));
   const copying=plan.main.some(x=>xpCopySummon(x,[card,...plan.main]).some(p=>p.id===card.id));
   // Does not assert same-level field exists; a printed self-special plus
   // existing family or level-copy starter is a genuine complementary resource.
   if(rankMatch||copying)add('xyz-family-extender',rankMatch?9:7,'extend',{cardIds:ext.partners.slice(0,8).map(x=>x.id)});
  }
  const openField=/if your opponent controls (?:a card|a monster|a monster\(s\)),? and you control no (?:cards|monsters)[:,]? (?:you can )?special summon this card(?: \(from your hand\)| from your hand)/.test(t);
  const hasField=context.deck.some(c=>!!(xpType(c)&524288));
  const fieldSpell=/if there is a face-up field spell card on the field,? (?:you can )?special summon this card/.test(t);
  // One conditional starter can support the same-rank package without
  // treating every high-level or generic normal monster as an extender.
  const matchingBase=plan.selected.some(x=>xpMaterials(x)?.level===xpLevel(card));
  const copyPartner=plan.main.some(x=>xpCopySummon(x,[card,...plan.main]).some(p=>p.id===card.id));
  if(openField&&matchingBase&&(copyPartner||plan.main.some(x=>xpLevel(x)===xpLevel(card)&&x.id!==card.id)))add('xyz-open-field-extender',7,'extend');
  if(fieldSpell&&hasField&&(matchingBase||copyPartner))add('xyz-field-spell-extender',5,'extend');
  const lm=/increase the levels of all "([^"]+)" monsters you currently control by (\d+)/.exec(t);
  if(lm&&plan.main.filter(x=>xpFamily(x,lm[1])).length>=4&&plan.selected.some(x=>plan.main.filter(c=>xpFamily(c,lm[1])&&xpLevel(c)+Number(lm[2])===xpLevel(x)).length>=2))add('xyz-level-adjustment',7,'extend');
  const skull=/if you control a "([^"]+)" monster: you can discard this card to the (?:gy|graveyard); add 1 "\1" monster from your deck or (?:gy|graveyard) to your hand/.exec(t);
  if(skull&&plan.main.filter(x=>x.id!==card.id&&xpFamily(x,skull[1])).length>=3)add('xyz-family-search',8,'access');
 }
 return out;
}
/* Effect prerequisites, separate from generic roles. Missing target is hard for
 * nonmonsters with a required named/typed target; monsters can remain fallback
 * bodies, never promoted as unsupported effects. */
// Only a single-effect Spell/Trap with an explicit family tribute cost is
// rejected. Unrecognized syntax, optional/secondary effects and opponent
// resources never establish an absent mandatory cost.
function mandatoryFamilyTribute(card,deck){
 if(!(egType(card)&6))return null;
 const t=egText(card).replace(/\.$/,'');
 if(t.includes('. ')||/\byou can also\b/.test(t))return null;
 const m=/^(?:(?:when|if) [^:;]{1,140}: )?(?:you can )?tribute 1 (?:face-up )?("[^"\n]+"(?: or "[^"\n]+")*) monster(?:, then target [^;]+)?; [^;]+$/.exec(t);
 if(!m)return null;
 const families=[...m[1].matchAll(/"([^"\n]+)"/g)].map(x=>x[1]);
 if(deck.some(c=>egMain(c)&&families.some(f=>egFamily(c,f))))return null;
 return {code:'structure-missing-family-tribute',hard:true,families,premise:'Required own family monster is absent from the selected deck'};
}
// Do not label a monster unplayable merely because one printed effect is
// conditional. Only qualify its recommendation when the identified line is
// dependent on missing simultaneous resources or very thin family density.
function thinPrintedMonsterLine(card,context){
 if(!egMain(card))return null;
 const t=egText(card),others=context.deck.filter(c=>c.id!==card.id&&egMain(c));
 const send=/(?:^|\. )once per turn(?:, during either player.s turn)?: you can send 1 "([^"\n]+)" monster and 1 "([^"\n]+)" card from your hand and\/or face-up from your field to the (?:gy|graveyard), then target [^;]+;/.exec(t);
 if(send){
  const a=context.deck.filter(c=>egMain(c)&&egFamily(c,send[1])),b=context.deck.filter(c=>egFamily(c,send[2]));
  if(!a.some(x=>b.some(y=>x!==y)))return {code:'structure-thin-monster-line',premise:'Two distinct printed family resources are required',families:[send[1],send[2]]};
 }
 const flip=/^when this card is flipped face-up: you can special summon any number of "([^"\n]+)" monsters, except "([^"\n]+)", from your hand and\/or graveyard/.exec(t);
 if(flip&&others.filter(c=>egFamily(c,flip[1])&&egName(c)!==flip[2]).length<2)return {code:'structure-thin-monster-line',premise:'Slow Flip recruiter has fewer than two distinct physical partner copies'};
 const trap=/^once per turn: you can send 1 trap from your hand to the gy; special summon 1 level (\d+) or lower "([^"\n]+)" monster from your deck/.exec(t);
 if(trap){
  const targets=others.filter(c=>egFamily(c,trap[2])&&egLevel(c)>0&&egLevel(c)<=Number(trap[1])&&egCanSpecial(c));
  if(targets.length<2||!context.deck.some(c=>egType(c)&4))return {code:'structure-thin-monster-line',premise:'Hand Trap-card cost and reliable selected recruit targets required'};
 }
 return null;
}
function structuralTargetGate(card,deck){
 const mandatory=mandatoryFamilyTribute(card,deck);if(mandatory)return mandatory;
 const counted=deckRequirements(card,deck);if(counted.length)return counted[0];
 const text=xpText(card),others=deck.filter(c=>c.id!==card.id),mon=Boolean(xpType(card)&1);
 const clauses=text.split(/\.(?:\s+|$)/);
 const first=clauses[0]||'';
 const target=/^target (?:up to )?([1-5]) "([^"]+)" monsters? in your (?:gy|graveyard)/.exec(first);
 if(target&&!others.some(x=>xpMain(x)&&xpFamily(x,target[2])))return {code:'structure-missing-target',family:target[2],hard:!mon};
 const race=/^if you control (?:a|an|1) face-up ([a-z -]+?)(?:-type)? monster:/.exec(first);
 if(race&&!others.some(x=>xpMain(x)&&String(x.race).toLowerCase()===race[1]))return {code:'structure-missing-controller',race:race[1],hard:!mon};
 if(/^when your opponent gains life points:/.test(first)&&!others.some(x=>/your opponent gains|give your opponent [\d,]+ lp/.test(xpText(x))))return {code:'structure-situational-trigger',hard:false};
 const summon=/special summon 1 (?:non-([a-z]+) )?"([^"]+)" monster from your deck/.exec(first);
 if(summon&&!others.some(x=>xpMain(x)&&xpFamily(x,summon[2])&&(!summon[1]||String(x.attribute).toLowerCase()!==summon[1])))return {code:'structure-missing-target',family:summon[2],hard:!mon};
 return null;
}

/* Conservative, read-only deck composition analysis. No claims of legal combos or brick/win rates. */
const BAL_BITS={MONSTER:1,SPELL:2,TRAP:4,RITUAL:128,TUNER:4096,FUSION:64,SYNCHRO:8192,XYZ:8388608,LINK:67108864,EQUIP:262144};
const balType=c=>Number(c?.data?.type)||0;
const balExtra=c=>Boolean(balType(c)&(BAL_BITS.FUSION|BAL_BITS.SYNCHRO|BAL_BITS.XYZ|BAL_BITS.LINK));
const balText=c=>String(c?.desc||'').toLowerCase().replace(/\s+/g,' ');
const balLevel=c=>Number(c?.level??c?.data?.level)||0;
const balMonster=c=>Boolean(balType(c)&BAL_BITS.MONSTER);
const balName=c=>String(c?.name||'').toLowerCase();
const balNormal=c=>balMonster(c)&&!balExtra(c)&&!(balType(c)&BAL_BITS.RITUAL)&&balLevel(c)>0&&balLevel(c)<=4&&!/cannot be normal summoned|cannot be normal summoned\/set|cannot be summoned unless|must (?:first )?be special summoned/i.test(balText(c));
// Each hypothetical deck gets its own immutable array. Reuse its profiles
// across balance, response diversity and dead-slot checks, then let GC collect it.
const profilesByDeck=new WeakMap();
function balanceProfile(card,deck=[]){
 let cache=profilesByDeck.get(deck);
 if(!cache)profilesByDeck.set(deck,cache=new Map());
 if(!cache.has(card))cache.set(card,computeBalanceProfile(card,deck));
 return cache.get(card);
}
function computeBalanceProfile(card,deck=[]){
 const t=balText(card),type=balType(card),monster=balMonster(card),extra=balExtra(card),level=balLevel(card);
 const other=deck.filter(c=>c.id!==card.id&&!balExtra(c));
 // A tutor can provide a useful body only if the selected deck contains a plausible printed target.
 const typedTutor=/add 1 level (\d+) or lower ([a-z -]+?) monster from your deck to your hand/i.exec(t);
 const namedTutor=/add (?:1|one) "([^"]+)" (?:monster |tuner |tuner monster )?from your deck to your hand/i.exec(t);
 const tutor=Boolean((typedTutor&&other.some(c=>balMonster(c)&&balLevel(c)<=Number(typedTutor[1])&&String(c.race).toLowerCase()===typedTutor[2]))||(namedTutor&&other.some(c=>balMonster(c)&&(balName(c)===namedTutor[1]||(' '+balName(c)+' ').includes(' '+namedTutor[1]+' '))&&(!namedTutor[0].includes(' tuner ')||Boolean(balType(c)&BAL_BITS.TUNER)))));
 const typed=resourceFit(card,deck),hasFit=(code)=>typed.find(e=>e.code===code),typedAccess=Boolean(hasFit('resource-deck-summon')?.selfCost),typedSearch=hasFit('resource-typed-search'),typedRecovery=hasFit('resource-typed-recovery');
 const edges=effectEdges(card),directAccess=edges.some(e=>e.kind==='summon'&&e.zone.includes('deck')&&e.independent&&effectTargets(card,other,e).length),directSearch=edges.some(e=>e.kind==='search'&&e.independent&&effectTargets(card,other,e).length);
 const directTutor=Boolean(typedSearch?.direct)||Boolean(type&BAL_BITS.SPELL)&&directSearch||tutor&&Boolean(type&BAL_BITS.SPELL)&&/^add (?:1|one)/.test(t);
 const selfSpecial=/if you control no (?:monsters|cards)[,:]? (?:you can )?special summon this card/.test(t)&&!/(?:cannot|except) special summon/.test(t);
 const nominalAccess=typedAccess||directAccess||balNormal(card)&&/special summon[^.]{0,150}from your (?:hand or deck|deck)/.test(t)&&other.some(c=>t.includes('"'+balName(c)+'"'));
 const emptyHandBody=xpEmptyHandSpecial(card)&&((Number(card.atk??card.data?.attack)||0)>=1400||(Number(card.defense??card.data?.defense)||0)>=1700);
 const normalBody=balNormal(card)&&(Number(card.atk??card.data?.attack)>=1400||Number(card.defense??card.data?.defense)>=1700||tutor||selfSpecial||typedAccess||directAccess||directSearch);
 const xyzReady=()=>deck.some(c=>(balType(c)&BAL_BITS.XYZ)&&xpPathsFor(c,deck).length);
 const xyzResponse=/when (?:your|an) opponent activates a monster effect: detach 1 xyz material from a monster you control; negate the activation/.test(t)&&xyzReady();
 const xyzRecovery=/^target 1 xyz monster in your (?:gy|graveyard); special summon it, and if you do, attach this card to it as material/.test(t)&&xyzReady();
 const handResponse=monster&&/during your opponent.s main phase.{0,80}(?:send|discard) this card from your hand.{0,180}negate the effects/.test(t);
 const responseGate=structuralTargetGate(card,deck)||effectResponse(card,deck);
 const genericRemoval=handResponse||!responseGate&&!(type&BAL_BITS.EQUIP)&&Boolean(type&(BAL_BITS.SPELL|BAL_BITS.TRAP))&&(/destroy all monsters on the field|destroy all spell and trap cards your opponent controls|destroy all your opponent.s attack position monsters|destroy 1 face-up monster your opponent controls|target 1 monster your opponent controls; take control of it|target 1 monster on the field; destroy|target 1 card on the field; destroy|target 1 monster your opponent controls; (?:destroy|banish|return)|when an opponent.s monster declares an attack.{0,120}destroy|target 1 spell\/trap on the field; destroy|target 1 spell\/trap your opponent controls; destroy|target 1 face-up monster on the field.{0,100}its effects are negated|target the attacking monster; negate the attack|target 1 face-up monster your opponent controls; change that target.s battle position|target 1 face-up monster on the field; change that target to face-down defense position|destroy 1 spell or trap card on the field|destroy the 1 face-up monster your opponent controls (?:with|that has) the (?:lowest atk|highest def)|when your opponent normal or flip summons.{0,150}destroy|when (?:an|your) opponent.s monster declares an attack.{0,150}destroy|while this card is face-up on the field, your opponent.s monsters cannot declare an attack/.test(t));
 const genericDraw=Boolean(type&BAL_BITS.SPELL)&&/^(?:draw (?:2|two) cards\.?$|draw 3 cards,? then discard 2 cards)/.test(t);
 const limitedRevive=/target(?:ing)? 1 level (\d+) or lower monster in your (?:graveyard|gy)[;,:] special summon (?:it|that target)/.exec(t);
 const genericRecovery=Boolean(type&(BAL_BITS.SPELL|BAL_BITS.TRAP))&&(Boolean(limitedRevive&&other.filter(c=>balMonster(c)&&balLevel(c)>0&&balLevel(c)<=Number(limitedRevive[1])).length>=2)||/target(?:ing)? 1 monster in (?:your|either) (?:graveyard|gy); special summon (?:it|that target)|select 1 monster from (?:your|either) (?:graveyard|gy).{0,80}special summon/.test(t)&&other.filter(balMonster).length>=4);
 const high=monster&&!extra&&!xpEmptyHandSpecial(card)&&(level>=5||Boolean(type&BAL_BITS.RITUAL)||/cannot be normal summoned|must (?:first )?be special summoned/.test(t));
 const namedAccess=high&&(other.some(c=>/special summon/.test(balText(c))&&balText(c).includes('"'+balName(card)+'"'))||incomingEffects(card,deck).some(e=>e.kind==='summon'&&e.zone.includes('deck')&&e.independent));
 const equip=Boolean(type&BAL_BITS.EQUIP);
 const impossible=Boolean(responseGate?.hard);
 return {main:!extra,monster,tuner:monster&&Boolean(type&BAL_BITS.TUNER),normalBody,emptyHandBody,openingBody:normalBody||emptyHandBody,nominalAccess:!impossible&&nominalAccess,search:!impossible&&(tutor||Boolean(typedSearch)||directSearch),directTutor:!impossible&&directTutor,interaction:!impossible&&(xyzResponse||genericRemoval||responseGate?.kind==='conditional'||(!responseGate&&Boolean(hasFit('resource-typed-response')))),draw:!impossible&&genericDraw,recovery:!impossible&&(xyzRecovery||genericRecovery||Boolean(typedRecovery&&!typedRecovery.destructive&&typedRecovery.targetCount>=2)),high,namedAccess,equip,dependent:!extra&&(impossible||(high&&!namedAccess)||equip||(!monster&&/\b(?:fusion|ritual) summon\b/.test(t)))};
}
function openingMiss(n,k,draw=5){if(!n||!k)return 1;let p=1;for(let i=0;i<Math.min(n,draw);i++){if(n-k-i<=0)return 0;p*=(n-k-i)/(n-i);}return p;}
function balanceMinimum(run,character){
 const round=Math.max(0,Number(run?.round)||0),cards=Array.isArray(run?.artifacts)?run.artifacts:[],copies=k=>cards.filter(x=>x===k).length+(run?.mirror_copy===k?1:0);
 // Mirrors the observed vanilla 20/30/40 progression, but is a planning target, never a legality assertion.
 if(character?.engine_deck&&!run?.variant)return 20;
 const explicit=Number(run?.deck_rules?.min);
 let target=run?.secret_challenge?Number(run.secret_deck_minimum)||40:Number(run?.loop)>0?40:Math.min(40,20+10*Math.floor(round/3));
 if(Number.isFinite(explicit)&&explicit>0&&!run?.secret_challenge)target=explicit;
 const floor=Math.min(20,target);
 if(run?.challenge_level!==-1){
  if(copies('cursed_singleton_pact'))return floor;
  target+=10*copies('cursed_collectors_burden');if(!run?.secret_challenge)target-=10*copies('deck_thinning');
 }
 return Math.max(floor,target);
}
function balanceSnapshot(context){
 const main=context.deck.filter(c=>!balExtra(c)),pool=context.pool.filter(id=>context.index.has(id)&&!balExtra(context.index.get(id)));
 const active=pool.length>=12||main.length>=10,n=main.length,target=Math.max(n,context.planningMinimum||20);
 const ps=main.map(c=>balanceProfile(c,context.deck)),count=k=>ps.filter(p=>p[k]).length;
 const tuners=count('tuner'),nonTuners=ps.filter(p=>p.monster&&!p.tuner).length;
 const bodies=count('openingBody'),normalBodies=count('normalBody'),interaction=count('interaction'),draw=count('draw'),recovery=count('recovery'),search=count('search'),directTutor=count('directTutor'),nominalAccess=count('nominalAccess'),dependent=count('dependent'),high=count('high'),equip=count('equip');
 const bodyGoal=Math.ceil(target*.40)-Math.min(Math.floor(target*.10),nominalAccess),interactionGoal=Math.max(2,Math.ceil(target*(context.synchroPlan?.sync?.length&&target>=30 ? .20 : .12)));
 return {active,main:n,planningMinimum:context.planningMinimum||20,monsters:count('monster'),tuners,nonTuners,bodies,normalBodies,bodyGoal,interaction,interactionGoal,draw,recovery,search,directTutor,nominalAccess,dependent,high,equip,
  bodyGap:Math.max(0,bodyGoal-bodies),interactionGap:Math.max(0,interactionGoal-interaction),openingNoBody:n>=5?openingMiss(n,bodies):null,
  evidenceKind:'static-hypothesis',model:'Independent opening body access (Normal or empty-field hand Special Summon), not a brick or win-rate model'};
}
function balanceAdjustment(card,context){
 const b=context.balance;if(!b?.active||balExtra(card))return {points:0,evidence:[],warnings:[],priority:0};
 const p=balanceProfile(card,context.deck),evidence=[],warnings=[];let points=0,priority=0;
 const add=(code,value)=>{points+=value;priority+=value;evidence.push({code,points:value});};
 if(p.openingBody&&b.bodyGap>0)add('balance-body',b.bodies<Math.ceil(Math.max(1,b.main)*.33)?7:5);
 if(p.interaction&&b.interactionGap>0)add('balance-interaction',(context.synchroPlan&&b.main>=Math.floor(b.planningMinimum*.45)?9:5)+(p.monster&&p.tuner&&context.synchroPlan&&b.tuners<Math.ceil(b.planningMinimum*.25)?3:0));
 if(p.directTutor&&b.directTutor<Math.max(2,Math.floor(b.planningMinimum/12)))add('balance-direct-access',context.synchroPlan?12:5);
 if(p.search&&b.search<Math.max(1,Math.floor(b.main/15)))add('balance-search',5);
 if(p.nominalAccess&&b.nominalAccess<Math.max(2,Math.floor(b.main/10)))add('balance-engine-access',4);
 if(p.draw&&b.draw<Math.max(1,Math.floor(b.main/15)))add('balance-draw',5);
 if(p.recovery&&b.recovery<Math.max(1,Math.floor(b.main/20)))add('balance-recovery',context.synchroPlan?6:4);
 // Themed and relic-supported cards remain visible, but do not outrank a missing independent role.
 const overDependent=b.dependent>=Math.max(2,Math.ceil(Math.max(b.main,8)*.25));
 if(p.dependent&&b.bodyGap>0&&overDependent){
  points-=5;priority-=5;warnings.push({code:'balance-dependent'});
 }
 const inDeck=context.deckCounts.get(Number(card.id))||0;
 if(p.equip&&b.equip>=Math.max(2,Math.floor(Math.max(b.main,12)*.15))){points-=3;priority-=3;warnings.push({code:'balance-equip-saturation'});}
 if(p.high&&!p.namedAccess&&b.high>=Math.max(3,Math.floor(Math.max(b.main,12)*.20))&&b.bodyGap>0){points-=3;priority-=3;warnings.push({code:'balance-high-saturation'});}
 if(inDeck>=2&&!p.normalBody&&!p.interaction&&!p.draw&&!p.recovery&&!p.search&&!p.nominalAccess&&b.bodyGap>0){points-=2;priority-=2;}
 return {points,evidence,warnings,priority};
}
function balancePlan(context,getScore){
 const b=context.balance;if(!b?.active)return null;
 const candidates=context.poolCards.filter(c=>!balExtra(c)&&Number(context.marks[String(c.id)])!==-1&&(context.ownedCounts.get(c.id)||0)>(context.deckCounts.get(c.id)||0)&&(context.deckCounts.get(c.id)||0)<context.copyLimit)
 .map(c=>({id:c.id,name:c.name,row:getScore(c.id),profile:balanceProfile(c,context.deck)}))
 .filter(c=>c.row?.recommendation==='suggested'&&c.row.balancePriority>0)
 .sort((a,c)=>c.row.balancePriority-a.row.balancePriority||c.row.score-a.row.score||a.id-c.id);
 const additions=candidates.slice(0,5).map(c=>({cardId:c.id,name:c.name,reasons:c.row.evidence.filter(e=>e.code.startsWith('balance-')).map(e=>e.code)}));
 let swap=null;
 // At full size, offer at most one conservative review pair. Never cut a favorite, signature, or viable independent body.
 if(b.main>=b.planningMinimum&&b.bodyGap>0){
  const incoming=candidates.find(c=>c.profile.normalBody);
  const review=context.deck.filter(c=>!balExtra(c)&&Number(context.marks[String(c.id)])!==1&&!context.signature.some(s=>s.id===c.id)&&!balanceProfile(c,context.deck).normalBody&&balanceProfile(c,context.deck).dependent)
   .map(c=>({card:c,row:getScore(c.id)})).filter(c=>c.row&&!c.row.evidence.some(e=>e.code==='deck-reference')).sort((a,c)=>a.row.score-c.row.score||a.card.id-c.card.id);
  if(incoming&&review.length)swap={add:{cardId:incoming.id,name:incoming.name},review:{cardId:review[0].card.id,name:review[0].card.name},openingNoBodyBefore:b.openingNoBody,openingNoBodyAfter:openingMiss(b.main,b.bodies+1)};
 }
 return {additions,swap};
}

/* Marginal copy targets. Heuristic advice, never a deck edit or legality guarantee. */
const Q_EXTRA=64|8192|8388608|67108864;
const qType=c=>Number(c?.data?.type)||0;
const qText=c=>String(c?.desc||'').toLowerCase().replace(/\s+/g,' ');
function cardCopyLimit(context,card){
 const listed=context.cardLimits?.[card.id]??context.cardLimits?.[card.data?.alias];
 return Number.isInteger(listed)&&listed>=0?Math.min(context.copyLimit,listed):context.copyLimit;
}
function profiles(context){
 if(context.quantityProfiles)return context.quantityProfiles;
 const map=new Map();
 for(const card of context.poolCards)map.set(card.id,balanceProfile(card,context.deck));
 context.quantityProfiles=map;return map;
}
/* Direct, printed hand/field Fusion activators are an engine slot, not generic
 * one-copy dependent support. Restrict proof to selected Extra targets and
 * physical selected materials. This is a material-density heuristic, never
 * a guarantee of summoning or a win-rate estimate. */
function qFusionActivation(card){
 if(!(qType(card)&2))return null;
 const text=qText(card).replace(/[“”]/g,'"').trim();
 const m=/^fusion summon 1(?: "([^"]+)")? fusion monster from your extra deck,? using monsters from your hand or (?:your (?:side of the )?)?field as fusion materials?\./.exec(text);
 if(m)return {family:m[1]||null,recursive:/if this card is in your (?:gy|graveyard):.{0,150}add this card to your hand/.test(text)};
 if(/^while this card is on the field: the turn player can fusion summon 1 fusion monster from their extra deck,? by banishing fusion materials listed on it from their hand or field\./.test(text))return {family:null,recursive:false,persistent:true,symmetric:true};
 return null;
}
// Method witnesses accept only explicit activation clauses and recognized
// target predicates. GY-only, banishing, opponent materials and unparsed
// costs require separate deployment evidence and are not promoted here.
function qFusionRouteActivation(card){
 if(!(qType(card)&2))return null;
 const direct=qFusionActivation(card);
 if(direct)return {accept:boss=>!direct.family||reqFamily(boss,direct.family)};
 const text=qText(card).replace(/[“”]/g,'"').trim()
  .replace(/^\(this card is always treated as "[^"]+"\.\)\s*/, '')
  .replace(/^during your main phase: you can /,'');
 const m=/^fusion summon 1 (?:(.+?) )?fusion monster from your extra deck,? using monsters (?:from your hand(?: or (?:your )?field)?|you control) as (?:fusion )?materials?\./.exec(text);
 if(!m)return null;
 const qualifier=m[1];
 const p=qualifier&&materialPredicate(qualifier+' monster');
 if(qualifier&&!p)return null;
 return {accept:boss=>!p||p.accept(boss)};
}
function qFusionPayoffOwned(card,context){
 const a=qFusionActivation(card);if(!a)return null;
 if(context.extraLimit<=0||context.expedition?.goal==='noextra')return false;
 const extraCount=context.deck.filter(isExtra).length;
 // A known recipe with no possible material set in the legal PHYSICAL pool
 // is not a potential payoff. Unknown recipe text remains unverified, not
 // decisively impossible. This prevents a dead Fusion spell from leaking into
 // limited-pool fallback just because an unrelated Fusion was acquired.
 const bodies=context.poolCards.filter(c=>smMonster(c)&&Number(context.marks[String(c.id)])!==-1&&!/cannot be used as (?:a )?fusion material|cannot be used as material for (?:a )?fusion summon/.test(qText(c))).flatMap(c=>Array.from({length:Math.min(5,context.ownedCounts.get(c.id)||0,cardCopyLimit(context,c))},()=>c));
 return context.poolCards.some(b=>{
  if(!(qType(b)&64)||a.family&&!reqFamily(b,a.family)||Number(context.marks[String(b.id)])===-1||cardCopyLimit(context,b)<=0||(!context.deckCounts.has(b.id)&&extraCount>=context.extraLimit))return false;
  const t=smText(b);
  if(/must (?:first )?be special summoned[^.]{0,180}(?:by sending|by banishing|by shuffling|by tributing|by returning)/.test(t))return false;
  const slots=parseSlots(b);if(!slots)return true;
  const strict=/fusion summon of this card can only be done with the above|must use the above fusion materials|must be fusion summoned with the above/i.test(t);
  return Boolean(assignSlots(slots,bodies,!strict));
 });
}
function qFusionDensity(card,context){
 const activation=qFusionActivation(card);if(!activation)return null;
 const accepts=boss=>!activation.family||reqFamily(boss,activation.family);
 const bosses=context.deck.filter(c=>(qType(c)&64)&&accepts(c)&&parseSlots(c)&&!/must (?:first )?be special summoned[^.]{0,180}(?:by sending|by banishing|by shuffling|by tributing|by returning)/.test(qText(c)));
 if(!bosses.length)return null;
 const uniqueBosses=[...new Map(bosses.map(c=>[c.id,c])).values()].map(boss=>({boss,slots:parseSlots(boss)}));
 const bodies=context.deck.filter(c=>(qType(c)&1)&&!(qType(c)&Q_EXTRA)&&!/cannot be used as (?:a )?fusion material|cannot be used as material for (?:a )?fusion summon/.test(qText(c)));
 const remaining=[...bodies];
 // Reuse the printed material matcher, including strict exact-name rules.
 // Remove each matched physical material before checking another set. A boss
 // can be the target of several alternative sets; that does not imply several
 // actual summons if only one Extra copy is selected.
 const routes=[];
 for(let i=0;i<3;i++){
  const match=uniqueBosses.map(({boss,slots})=>{
   // Preserve bodies accepted by several slots for the scarcer requirements.
   // e.g. Gem-Knight Garnet is exact material and generic Gem-Knight;
   // a Tourmaline only fits the latter, so spend it there first.
   const flexibility=c=>slots.filter(s=>s.accept(c)).length;
   const ordered=[...remaining].sort((a,b)=>flexibility(a)-flexibility(b)||a.id-b.id);
   return {boss,hint:fusionHint(boss,[...ordered,card],context)};
  })
   .filter(x=>x.hint.code==='materials-proxy'&&x.hint.materials.length>=2)
   .sort((a,b)=>a.hint.materials.length-b.hint.materials.length||a.boss.id-b.boss.id)[0];
  if(!match)break;
  for(const id of match.hint.materials){const n=remaining.findIndex(c=>c.id===id);if(n>=0)remaining.splice(n,1);}
  routes.push({bossId:match.boss.id,materialIds:match.hint.materials});
 }
 if(!routes.length)return null;
 const reachableBosses=uniqueBosses.map(x=>x.boss).filter(boss=>fusionHint(boss,[...bodies,card],context).code==='materials-proxy');
 const alternateCopies=context.deck.filter(c=>c.id!==card.id).filter(c=>{const a=qFusionActivation(c);return a&&reachableBosses.some(boss=>!a.family||reqFamily(boss,a.family));}).length;
 // A known direct named tutor can cover one slot. Conditional retrieval,
 // recovery and substitute activations are intentionally not treated as
 // guaranteed opening copies. A single physical Fusion pair is not enough
 // evidence to multiply an already conditional support card.
 const name=String(card.name||'').toLowerCase();
 const tutorCopies=context.deck.filter(c=>c.id!==card.id&&qText(c).trim()===`add 1 "${name}" from your deck to your hand.`).length;
 const n=context.planningMinimum||20;
 let desired=routes.length>=2?2:1;
 if(routes.length>=3&&n>=30)desired=3;
 if(activation.recursive)desired=Math.min(desired,2);
 if(activation.persistent)desired=1;
 const target=Math.max(1,desired-alternateCopies-Math.min(1,tutorCopies));
 return {target,desired,materialSets:routes.length,payoffCopies:bosses.filter(b=>reachableBosses.some(x=>x.id===b.id)).length,alternateCopies,tutorCopies,routes};
}
function quantities(card,context,line){
 const owned=context.ownedCounts.get(card.id)||0,selected=context.deckCounts.get(card.id)||0,limit=cardCopyLimit(context,card);
 if(!owned||!context.balance?.active||limit<=0)return null;
 const n=context.planningMinimum||20,b=context.balance,ps=profiles(context),p=ps.get(card.id)||balanceProfile(card,context.deck);
 const signature=context.signature.some(c=>c.id===card.id),extender=line?.evidence?.some(e=>['synchro-material-extender','synchro-revival-extender','synchro-normal-extender','synchro-family-extender','synchro-access','synchro-token-payoff','xyz-family-extender','xyz-level-copy-starter','xyz-level-adjustment','xyz-open-field-extender','xyz-family-search','xyz-restart'].includes(e.code));
 const free=(id)=>Number(context.marks[String(id)])!==-1&&(context.ownedCounts.get(id)||0)>(context.deckCounts.get(id)||0)&&!context.deckCounts.has(id)&&cardCopyLimit(context,context.index.get(id))>0;
 let target=1,reason='copy-flex';
 const fusion=qFusionDensity(card,context);
 const xyzStarter=line?.evidence?.find(e=>e.code==='xyz-level-copy-starter'&&new Set(e.cardIds||[]).size>=4);
 const density=line?.evidence?.find(e=>e.code==='xyz-route-density'&&e.route?.delta>=.025&&e.partnerCopies>=3);
 const restart=line?.evidence?.find(e=>e.code==='xyz-family-grave-recovery');
 if(qType(card)&Q_EXTRA){
   target=signature&&n>=30?2:1;reason='copy-payoff';
 }else if(fusion){target=fusion.target;reason='copy-fusion-access';
 }else if(density){target=3;reason='copy-access';
 }else if(restart){target=2;reason='copy-support';
 }else if(xyzStarter){target=Math.max(2,Math.min(3,Math.ceil(n/10)));reason='copy-access';
 }else if(p.directTutor||p.nominalAccess||signature&&p.monster&&!p.high){
   target=Math.max(2,Math.ceil(n/15));reason='copy-access';
 }else if(extender){
   target=Math.max(2,Math.ceil(n/20));reason='copy-extender';
 }else if(p.interaction){
   // Favor diversity: only repeat a generic answer if the pool cannot cheaply fill the response slots
   // with other names. One Veiler is not a universal rule; the result changes with the actual pool.
   const alternatives=[...ps].filter(([id,x])=>id!==card.id&&x.interaction&&free(id)).length;
   const distinct=[...ps].filter(([id,x])=>x.interaction&&Number(context.marks[String(id)])!==-1&&cardCopyLimit(context,context.index.get(id))>0).length;
   if(distinct<b.interactionGoal&&alternatives<b.interactionGap)target=2;
   else if(n>=40&&distinct<Math.ceil(b.interactionGoal*1.5))target=2;
   reason=target>1?'copy-response-scarce':'copy-response-diversity';
 }else if(p.draw||p.search||p.recovery||p.high&&p.namedAccess){
   target=p.draw?Math.max(1,Math.ceil(n/20)):p.search&&!p.high?2:1;reason='copy-support';
 }else if(p.normalBody){
   const distinct=[...ps].filter(([id,x])=>x.normalBody&&Number(context.marks[String(id)])!==-1&&cardCopyLimit(context,context.index.get(id))>0).length;
   if(distinct<b.bodyGoal&&b.bodyGap>0)target=2;
   reason='copy-body';
 }
 // A printed once-per-turn limiter discourages excess copies of conditional support, without
 // suppressing multiple copies of a genuine starter/tutor.
 if(!signature&&!p.directTutor&&!p.nominalAccess&&!extender&&/you can only use (?:this|1).*once per turn/.test(qText(card)))target=Math.min(target,2);
 const sameName=Number(card.data?.alias)||card.id;
 const otherSelected=fusion?context.deck.filter(c=>c.id!==card.id&&(Number(c.data?.alias)||c.id)===sameName).length:0;
 target=Math.max(0,Math.min(target,owned,Math.max(0,limit-otherSelected)));
 return {target,selected,owned,remaining:Math.max(0,target-selected),reason,...(fusion?{fusion,...(otherSelected?{sharedNameCopies:otherSelected}: {})}:{}),evidenceKind:'static-hypothesis'};
}

/* Live, read-only deckbuilding guidance. Printed structural hypotheses, never a duel solver. */
const PLAN_BITS={MONSTER:1,SPELL:2,TRAP:4,TUNER:4096,FUSION:64,SYNCHRO:8192,XYZ:8388608,LINK:67108864};
const planType=c=>Number(c?.data?.type)||0;
const planLevel=c=>Number(c?.level??c?.data?.level)||0;
const planExtra=c=>Boolean(planType(c)&(64|8192|8388608|67108864));
const planMonster=c=>Boolean(planType(c)&1)&&!planExtra(c);
const planTuner=c=>Boolean(planType(c)&4096);
const planText=c=>String(c?.desc||'').toLowerCase().replace(/\s+/g,' ');
const planName=c=>String(c?.name||'').toLowerCase();
const planUnique=rows=>[...new Map(rows.map(c=>[c.id,c])).values()];
function synchroIntent(context){
 const main=context.deck.filter(planMonster),sync=planUnique([...context.deck,...context.signature,...context.poolCards]).filter(c=>planType(c)&8192);
 const focus=sync.some(c=>context.ownedCounts.has(c.id))&&(context.deck.some(c=>planType(c)&8192)||context.signature.some(c=>(planType(c)&8192)&&context.ownedCounts.has(c.id))||main.filter(c=>planTuner(c)&&!/during your opponent.s main phase.*negate the effects/.test(planText(c))).length>=2);
 return focus?{main,sync,tuners:main.filter(planTuner),nonTuners:main.filter(c=>!planTuner(c))}:null;
}
function reachablePairBosses(tuner,body,context){
 const s=context.synchroPlan;if(!s)return [];
 const selectedExtra=context.deck.filter(planExtra).length;
 return s.sync.filter(b=>context.ownedCounts.has(b.id)&&Number(context.marks[String(b.id)])!==-1&&cardCopyLimit(context,b)>0&&(context.deckCounts.has(b.id)||selectedExtra<context.extraLimit)&&directSynchroHint(b,[tuner,body]).code==='materials-proxy');
}
function synchroTokenPayoff(card,context){
 // Explicit, unrestricted sent-to-GY trigger; tokens are hypothetical
 // field resources only, never extra physical copies in the draw model.
 const t=planText(card),m=/(?:if|when) this card is sent to (?:the |your )?(?:gy|graveyard): (?:you can )?special summon ([1-5]) "([^"]+ tokens?)" \(([a-z-]+)-type\/([a-z]+)\/level (\d+)\/atk [\d?]+\/def [\d?]+\)/.exec(t);
 if(!m||/when this card is sent to (?:the |your )?(?:gy|graveyard): you can/.test(t)||/tokens? cannot be used as (?:a )?synchro materials?/.test(t))return null;
 const n=Number(m[1]),level=Number(m[5]),token={name:m[2],race:m[3],attribute:m[4],level,data:{type:17,level}},s=context.synchroPlan;
 if(!s||!level)return null;
 const paths=[];
 for(const tuner of planUnique(s.tuners))for(const boss of s.sync){
  if(!context.ownedCounts.has(boss.id)||Number(context.marks[String(boss.id)])===-1||cardCopyLimit(context,boss)<=0||!context.deckCounts.has(boss.id)&&context.deck.filter(planExtra).length>=context.extraLimit)continue;
  const slots=parseSlots(boss);if(!slots||slots.length!==2||slots[0].count!==1||!slots[0].accept(tuner)||!slots[1].accept(token))continue;
  const needed=(smLevel(boss)-smMaterialLevel(tuner,boss))/level;
  if(Number.isInteger(needed)&&needed>=slots[1].count&&needed<=n&&(slots[1].variable||needed===slots[1].count)&&smLockFits(tuner,boss))paths.push({bossId:boss.id,tunerId:tuner.id,count:needed});
 }
 if(!paths.length)return null;
 const source=planUnique(context.deck.filter(c=>c.id!==card.id&&/send (?:1 card from your hand|the top [1-9] cards? of your deck|1 monster from your deck) to (?:the |your )?(?:gy|graveyard)|discard 1 card|tribute 1 monster|destroy all monsters on the field/.test(planText(c))));
 const asMaterial=s.tuners.some(tuner=>reachablePairBosses(tuner,card,context).length);
 if(!source.length&&!asMaterial)return null;
 return {code:'synchro-token-payoff',role:'extend',points:source.length?9:6,cardIds:planUnique(s.tuners.filter(t=>paths.some(p=>p.tunerId===t.id))).map(c=>c.id),bossIds:[...new Set(paths.map(p=>p.bossId))],setupIds:source.map(c=>c.id),paths,premise:'GY trigger produces non-Tuner Tokens; field/zone placement and timing remain conditional; not an opening combo',conditional:true};
}
function synchroRole(card,context){
 const s=context.synchroPlan;if(!s||!planMonster(card)||planTuner(card))return null;
 const t=planText(card),level=planLevel(card);
 const tunerReady=s.tuners.length>0;
 const tokens=synchroTokenPayoff(card,context);if(tokens)return tokens;
 // Distinguish hand access, GY access and normal summon. A material that can be summoned without
 // using another Normal is valuable; conditions remain evidence, not a legality assertion.
 const self=/special summon this card/.test(t);
 const tunerGate=self&&/(?:you control a tuner|(?:must )?control a tuner)/.test(t);
 const normalGate=self&&/if you have normal summoned a monster this turn/.test(t);
 const revivalGate=self&&/when a monster\(s\) is special summoned from your (?:gy|graveyard)/.test(t);
 const revivers=s.tuners.filter(c=>/special summon (?:that target|it)/.test(planText(c))&&/level [1-4] or lower monster in your (?:gy|graveyard)/.test(planText(c)));
 const cap=revivers.filter(c=>Number(/level ([1-4]) or lower monster/.exec(planText(c))?.[1])>=level);
 const gyReady=context.deck.some(c=>/send (?:1 card from your hand|the top card of your deck|1 monster from your deck) to (?:the |your )?(?:gy|graveyard)|discard 1 card/.test(planText(c)));
 if(tunerGate&&tunerReady)return {code:'synchro-material-extender',points:10+(gyReady&&/in your gy/.test(t)?2:0),cardIds:s.tuners.slice(0,3).map(c=>c.id),premise:/in your (?:gy|graveyard)/.test(t)?'GY + Tuner':'Tuner on field'};
 if(revivalGate&&revivers.length)return {code:'synchro-revival-extender',points:10,cardIds:revivers.slice(0,3).map(c=>c.id),premise:'GY Special Summon'};
 if(normalGate&&tunerReady)return {code:'synchro-normal-extender',points:8,cardIds:s.tuners.slice(0,3).map(c=>c.id),premise:'Normal Summon this turn'};
 if(self&&tunerReady&&/if you control a "[^"]+" monster/.test(t)&&context.deck.some(c=>t.includes('"'+planName(c).split(' ')[0]+'"')))return {code:'synchro-family-extender',points:6,cardIds:s.tuners.slice(0,3).map(c=>c.id),premise:'Printed family on field'};
 const paths=cap.flatMap(tuner=>reachablePairBosses(tuner,card,context).map(boss=>({bossId:boss.id,tunerId:tuner.id})));
 if(paths.length)return {code:'synchro-revival-material',role:'extend',points:6,cardIds:[...new Set(paths.map(p=>p.tunerId))],bossIds:[...new Set(paths.map(p=>p.bossId))],premise:'Selected Tuner can revive this eligible Level from GY; effects may be negated, material use remains possible',conditional:true};
 return null;
}
function coreTuner(card){
 if(!planMonster(card)||!planTuner(card))return false;
 const t=planText(card);
 return /if this card is in your (?:gy|graveyard).{0,180}special summon this card|when this card is normal summoned.{0,160}special summon (?:that target|it)|if only your opponent controls a monster.{0,80}special summon this card/.test(t);
}
// Nominal resource graph: selected typed senders and compatible GY resources.
function gyResourceKind(card){
 const t=egText(card);
 if(/(?:if|when) this card is sent to (?:the |your )?(?:gy|graveyard): special summon [1-5] "[^"]+ tokens?"/.test(t))return 'token-material';
 if(/if this card is in your (?:gy|graveyard):.{0,80}special summon this card/.test(t))return 'self-revival';
 if(/(?:if|when) this card is sent to (?:the |your )?(?:gy|graveyard): (?:you can )?add 1/.test(t))return 'gy-search';
 return null;
}
function gySendPairs(deck){
 const cards=egUnique(deck), out=[];
 for(const provider of cards)for(const edge of effectEdges(provider).filter(e=>e.kind==='send')){
  const independent=edge.independent||egNormal(provider)&&/(?:if|when) this card is summoned: (?:you can )?$/.test(edge.activationClause||'');
  if(!independent)continue;
  for(const target of effectTargets(provider,cards,edge)){
   const cause=cardSemanticSendCause(provider,edge);
   const kind=cardSemanticGyKind(target,{source:'deck',cause,deck})||gyResourceKind(target);if(!kind)continue;
   if(kind==='self-revival'&&/must control a tuner|while you control a tuner/.test(egText(target))&&!cards.some(c=>egMain(c)&&Boolean(egType(c)&4096)))continue;
   if(kind==='gy-search'&&!effectEdges(target).some(e=>e.kind==='search'&&effectTargets(target,cards,e).length))continue;
   out.push({providerId:provider.id,targetId:target.id,kind,source:'typed-deck-send'});
  }
 }
 return out;
}
function gyBanishCostWarning(card,context){
 const m=/must first be special summoned \(from your hand\) by banishing 1 (dark|light|earth|water|fire|wind|divine) and 1 (dark|light|earth|water|fire|wind|divine) monster from your (?:gy|graveyard)/.exec(egText(card));
 if(!m)return null;
 const attrs=[m[1],m[2]],main=context.deck.filter(c=>egMain(c)&&c.id!==card.id),missing=attrs.filter(a=>!main.some(c=>egAttr(c)===a));
 if(missing.length){
  const unavailable=missing.some(a=>!context.poolCards.some(c=>egMain(c)&&c.id!==card.id&&egAttr(c)===a&&cardCopyLimit(context,c)>0&&Number(context.marks[String(c.id)])!==-1));
  return {code:'gy-cost-material-missing',hard:unavailable,missing,conditional:!unavailable,premise:'Printed banish cost: selected material attributes absent; GY availability remains conditional'};
 }
 const contested=attrs.filter(a=>{const candidates=main.filter(c=>egAttr(c)===a);return candidates.length>0&&candidates.length<=2&&candidates.every(c=>gyResourceKind(c)||/send this card from your hand to (?:the |your )?(?:gy|graveyard).{0,180}negate/.test(egText(c)));});
 return contested.length?{code:'gy-cost-competes-with-engine',attributes:contested,conditional:true,premise:'Required banishable attribute has scarce selected GY resources or interaction; banish may compete with recovery'}:null;
}
// Extend a typed GY self-revival resource to printed two-material Extra
// endpoints using physical selected copies. This is intentionally a *nominal*
// recipe, not a simultaneous board: e.g. returning a controlled card as the
// revival cost may remove a material, and a Fusion spell can require hand/field.
function gyMaterialEndpoints(paths,deck,context){
 if(context.extraLimit<=0||context.expedition?.goal==='noextra')return [];
 const main=deck.filter(c=>!isExtra(c)),physical=main.filter(egMain),spells=main.filter(c=>qFusionActivation(c)),selectedExtra=deck.filter(isExtra).length;
 const bosses=context.poolCards.filter(b=>Boolean(cardType(b)&(BITS.SYNCHRO|BITS.XYZ|BITS.FUSION))&&cardCopyLimit(context,b)>0&&Number(context.marks[String(b.id)])!==-1&&(context.deckCounts.has(b.id)||selectedExtra<context.extraLimit));
 const out=[];
 for(const path of paths.filter(p=>p.kind==='self-revival')){
  const at=physical.findIndex(c=>c.id===path.targetId);if(at<0)continue;const target=physical[at];
  for(const partner of egUnique(physical.filter((_,i)=>i!==at)))for(const boss of bosses){
   const type=cardType(boss),method=type&BITS.SYNCHRO?'Synchro':type&BITS.XYZ?'Xyz':'Fusion';
   const pair=[target,partner],h=type&BITS.SYNCHRO?directSynchroHint(boss,pair):materialHint(boss,type&BITS.FUSION?[...pair,...spells]:pair,context);
   if(h?.code!=='materials-proxy'||!h.materials?.includes(target.id)||!h.materials?.includes(partner.id)||h.materials.length!==2)continue;
   out.push({providerId:path.providerId,targetId:path.targetId,partnerId:partner.id,bossId:boss.id,method,route:h.route||null,selectedPayoff:context.deckCounts.has(boss.id),selectedMaterialCopies:pair.every(c=>context.deckCounts.has(c.id))&&(target.id!==partner.id||(context.deckCounts.get(target.id)||0)>=2),conditional:true});
  }
 }
 return [...new Map(out.map(x=>[[x.providerId,x.targetId,x.partnerId,x.bossId].join(':'),x])).values()];
}
function gyFlowEvidence(card,context){
 const deck=context.deckCounts.has(card.id)?context.deck:[...context.deck,card];
 const paths=gySendPairs(deck).filter(p=>p.providerId===card.id||p.targetId===card.id);
 if(!paths.length)return null;
 const endpoints=gyMaterialEndpoints(paths,deck,context).sort((a,b)=>Number(b.selectedPayoff)-Number(a.selectedPayoff)||a.bossId-b.bossId).slice(0,12);
 return {code:'engine-typed-gy-cycle',role:'extend',points:Math.min(7,4+paths.length),cardIds:[...new Set(paths.flatMap(p=>[p.providerId,p.targetId]).filter(id=>id!==card.id))],paths,endpoints,premise:'Printed Deck-to-GY target and conditional GY followup; nominal Extra material endpoints do not guarantee simultaneous placement, available cost or legal sequence',conditional:true};
}
const qualityMemo=new WeakMap();
const gyEndpointMemo=new WeakMap();
function selectedGyEndpointMethods(context){if(!gyEndpointMemo.has(context)){const paths=gySendPairs(context.deck);gyEndpointMemo.set(context,new Set(gyMaterialEndpoints(paths,context.deck,context).filter(x=>x.selectedPayoff&&x.selectedMaterialCopies).map(x=>x.method)));}return gyEndpointMemo.get(context);}
function materialQuality(context){
 if(qualityMemo.has(context))return qualityMemo.get(context);
 const main=context.deck.filter(c=>!planExtra(c)),monsters=main.filter(planMonster),count=evCounts(main.map(c=>c.id)),tuners=monsters.filter(planTuner),nonTuners=monsters.filter(c=>!planTuner(c));
 const n=main.length,pairedTypes=n>=5?Math.max(0,1-openingMiss(n,tuners.length)-openingMiss(n,nonTuners.length)+openingMiss(n,tuners.length+nonTuners.length)):null;
 const tunerOnly=n>=5?Math.max(0,openingMiss(n,nonTuners.length)-openingMiss(n,tuners.length+nonTuners.length)):null;
 const token=monsters.filter(c=>gyResourceKind(c)==='token-material'&&synchroTokenPayoff(c,context));
 const links=gySendPairs(main).filter(p=>p.kind!=='token-material'||token.some(c=>c.id===p.targetId)||!context.synchroPlan);
 const coverage={};for(const kind of [...new Set(links.map(p=>p.kind))])coverage[kind]=[...new Set(links.filter(p=>p.kind===kind).map(p=>p.targetId))].reduce((sum,id)=>sum+(count.get(id)||0),0);
 const selectedBosses=egUnique(context.deck.filter(c=>planType(c)&8192)),levelPairs=new Set(),deployPairs=new Map();
 for(const t of egUnique(tuners))for(const b of egUnique(nonTuners)){
  const recruit=(provider,target)=>egNormal(provider)&&effectEdges(provider).some(e=>e.kind==='summon'&&e.premise==='normal-summon'&&/(?:^| or )hand(?:$| or )/.test(e.zone)&&effectTargets(provider,[target],e).length);
  const placement=spFieldSpecial(t,b)||spFieldSpecial(b,t)||xpNormalFamily(t,b)||xpNormalFamily(b,t)||recruit(t,b)||recruit(b,t);
  const fits=selectedBosses.filter(boss=>directSynchroHint(boss,[t,b]).code==='materials-proxy');
  if(!fits.length)continue;
  levelPairs.add(`${planLevel(t)}:${planLevel(b)}`);
  if(placement&&fits.some(boss=>spSummonLock(t,boss)&&spSummonLock(b,boss)))deployPairs.set(`${t.id}:${b.id}`,(count.get(t.id)||0)*(count.get(b.id)||0));
 }
 const value={pairedTypes,tunerOnly,tokenCopies:token.length,cycleCoverage:coverage,cycleLinks:links,nominalLevelPairs:levelPairs.size,deployablePairCopies:[...deployPairs.values()].reduce((a,b)=>a+b,0),evidenceKind:'static-hypothesis',model:'Opening tuner/non-Tuner category overlap; selected direct printed material/placement and GY edges, not brick rate or summon guarantee'};
 qualityMemo.set(context,value);return value;
}
function qualityPreserved(before,after){
 if(before.balance.main<12)return true;
 if([...selectedGyEndpointMethods(before)].some(method=>!selectedGyEndpointMethods(after).has(method)))return false;
 if(!before.synchroPlan)return true;
 const a=materialQuality(before),b=materialQuality(after);
 if(a.tokenCopies>0&&b.tokenCopies===0)return false;
 for(const [kind,copies] of Object.entries(a.cycleCoverage))if(copies>0&&!b.cycleCoverage[kind])return false;
 if(a.deployablePairCopies>0&&b.deployablePairCopies===0)return false;
 return true;
}
function synchroAdjustment(card,context){
 const s=context.synchroPlan;
 if(!s)return {points:0,priority:0,evidence:[],warnings:[]};
 const role=synchroRole(card,context),inDeck=context.deckCounts.get(card.id)||0;
 let points=role?Math.max(3,role.points-Math.max(0,inDeck-1)*3):0,priority=points;
 const evidence=role?[{...role,points}]:[],warnings=[];
 const t=planText(card),gyPartners=s.main.filter(c=>c.id!==card.id&&/if this card is in your (?:gy|graveyard).{0,180}special summon this card/.test(planText(c)));
 if(gyPartners.length&&/discard 1 card|send (?:1 card from your hand|the top card of your deck) to (?:the |your )?(?:gy|graveyard)/.test(t)){
   // Broad compatibility only: e.g. a discard cost can enable a GY extender later.
   // Preserve the activation premise, and never describe a guaranteed combo.
   const boardUtility=/change the battle positions of all monsters your opponent controls/.test(t);
   const n=boardUtility?7:4;points+=n;priority+=n;evidence.push({code:'synchro-gy-setup',points:n,cardIds:planUnique(gyPartners).slice(0,3).map(c=>c.id),premise:'Printed discard / GY setup condition; board target must exist for position-changing effects',conditional:true});
   if(boardUtility){evidence.push({code:'engine-position-setup',role:'interact',points:0,premise:'Opponent monsters change battle position; does not remove them and can trigger Flip effects',conditional:true});warnings.push({code:'board-conditions',premise:'Opponent monster and a hand resource required'});}
 }
 const coreTuners=s.tuners.filter(coreTuner).length;
 if(coreTuner(card)&&coreTuners<Math.max(4,Math.ceil(context.planningMinimum*.17))){
   const n=7;points+=n;priority+=n;evidence.push({code:'synchro-access',points:n});
 }
 // Avoid tuning-only piles, while allowing an actual handtrap or self-recurring tuner to
 // preserve its utility. Use the planned minimum, not a fixed ratio for all decks.
 const limit=Math.max(3,Math.ceil(context.planningMinimum*.25));
 if(planMonster(card)&&planTuner(card)&&s.tuners.length>=limit&&s.nonTuners.length<s.tuners.length+3){
  const t=planText(card),utility=/negate the effects|if this card is in your (?:gy|graveyard).{0,180}special summon this card/.test(t);
  const penalty=utility?2:9;points-=penalty;priority-=penalty;warnings.push({code:'synchro-tuner-surplus'});
 }
 return {points,priority,evidence,warnings};
}
// Two-card nominal paths from the actual physical pool; not legal summon or sequence claims.
function nominalSynchroPaths(context){
 const s=context.synchroPlan;if(!s)return [];
 const owned=c=>context.ownedCounts.get(c.id)>0&&Number(context.marks[String(c.id)])!==-1;
 const bodies=planUnique([...s.main,...context.poolCards.filter(planMonster)]).filter(owned).slice(0,180),paths=[];
 for(const boss of s.sync.filter(owned)){
  const slots=parseSlots(boss);if(!slots||slots.length!==2||slots[0].count!==1||slots[1].count!==1)continue;
  for(const tuner of bodies.filter(c=>planTuner(c)&&slots[0].accept(c))){
   for(const body of bodies.filter(c=>!planTuner(c)&&directSynchroHint(boss,[tuner,c]).code==='materials-proxy')){
    const chosen=[tuner,body].filter(c=>context.deckCounts.has(c.id)).length;if(!chosen)continue;
    const role=synchroRole(body,context);
    paths.push({bossId:boss.id,boss:boss.name,tunerId:tuner.id,tuner:tuner.name,materialId:body.id,material:body.name,selected:chosen,bossSelected:context.deckCounts.has(boss.id),utility:role?.points||0,signature:context.signature.some(c=>c.id===boss.id),evidenceKind:'static-hypothesis'});
   }
  }
 }
 return paths.sort((a,b)=>b.selected-a.selected||Number(b.signature)-Number(a.signature)||b.utility-a.utility||a.bossId-b.bossId).slice(0,5);
}
function liveBuildPlan(context,getScore){
 const canAdd=c=>!goalConflict(context,c.id)&&Number(context.marks[String(c.id)])!==-1&&(context.ownedCounts.get(c.id)||0)>(context.deckCounts.get(c.id)||0)&&context.deck.filter(x=>(Number(x.data?.alias)||x.id)===(Number(c.data?.alias)||c.id)).length<cardCopyLimit(context,c);
 const cards=context.poolCards.filter(canAdd);
 const rows=cards.map(card=>({card,row:getScore(card.id)})).filter(x=>x.row&&(!x.row.copyAdvice||x.row.copyAdvice.remaining>0)&&!x.row.warnings.some(w=>w.hard===true||w.code==='deck-at-limit'||w.code==='fusion-payoff-unavailable')&&(x.row.recommendation!=='none'||x.row.evidence.some(e=>['materials-proxy','extra-future','extra-bridge'].includes(e.code))));
 const rank=(a,b)=>b.row.balancePriority-a.row.balancePriority||b.row.score-a.row.score||nativeStrategicTie(a.row,b.row,context)||a.card.id-b.card.id;
 const choose=(pred,key,cmp=rank)=>rows.filter(pred).sort((a,b)=>Number(b.row.recommendation==='suggested')-Number(a.row.recommendation==='suggested')||cmp(a,b)).slice(0,3).map(({card,row})=>({cardId:card.id,name:card.name,remaining:Math.max(0,(context.ownedCounts.get(card.id)||0)-(context.deckCounts.get(card.id)||0)),target:row.copyAdvice?.target??1,selected:row.inDeck,copyReason:row.copyAdvice?.reason||'copy-flex',conditional:row.recommendation!=='suggested',route:row.evidence.find(e=>e.code==='xyz-route-density')?.route||null,reason:row.evidence.find(e=>e.code.startsWith('xyz-'))?.code||row.evidence.find(e=>e.code==='fusion-access')?.code||row.evidence.find(e=>e.code.startsWith(key))?.code||row.evidence[0]?.code||''}));
 const has=(row,code)=>row.evidence.some(e=>e.code===code),prefix=(row,code)=>row.evidence.some(e=>e.code.startsWith(code));
 const groups=[];
 const add=(id,items)=>{if(items.length)groups.push({id,items})};
 const typed=row=>row.evidence.some(e=>e.code.startsWith('resource-')&&e.points>=5);
 const typedExtension=row=>row.evidence.some(e=>(e.code.startsWith('resource-')||e.code.startsWith('engine-'))&&e.role==='extend'&&e.points>=5);
 const connected=row=>has(row,'extra-bridge')||has(row,'extra-future')||has(row,'fusion-access')||has(row,'engine-spell-counter-access')||has(row,'deck-reference')&&has(row,'connected-role')||has(row,'signature')||typed(row)||has(row,'engine-reachable-payoff')||has(row,'engine-material-followup')||has(row,'engine-cost-access')||has(row,'engine-exact-normal-recruit')||has(row,'engine-printed-evolution-access')||has(row,'engine-typed-gy-cycle')||has(row,'engine-gy-payoff')||has(row,'engine-banish-extender')||prefix(row,'xyz-');
 const direct=row=>has(row,'extra-bridge')||has(row,'fusion-access')||has(row,'xyz-route-density')||has(row,'xyz-level-copy-starter')||has(row,'xyz-family-search')||has(row,'engine-cost-access')||has(row,'engine-exact-normal-recruit')||has(row,'engine-printed-evolution-access')||has(row,'balance-direct-access')||has(row,'balance-engine-access')||row.evidence.some(e=>e.code==='resource-deck-summon'&&e.selfCost||e.code==='resource-typed-search'&&e.direct);
 const density=row=>row.evidence.find(e=>e.code==='xyz-route-density')?.route?.priority||0;
 const engineCompare=(a,b)=>Number(has(b.row,'extra-bridge'))-Number(has(a.row,'extra-bridge'))||Number(direct(b.row))-Number(direct(a.row))||density(b.row)-density(a.row)||Number(has(b.row,'synchro-access'))-Number(has(a.row,'synchro-access'))||Number(connected(b.row))-Number(connected(a.row))||rank(a,b);
 // Keep engine access separate from generic normal bodies; generic fillers are fallback only.
 add('access',choose(({card,row})=>!planExtra(card)&&(direct(row)||has(row,'synchro-access')||has(row,'balance-search')||has(row,'signature')&&planMonster(card)&&planLevel(card)<=4),'balance-',engineCompare));
 if(context.synchroPlan){
  add('material',choose(({card,row})=>!planExtra(card)&&(!planTuner(card)&&prefix(row,'synchro-')||typedExtension(row)),'synchro-',(a,b)=>(b.row.evidence.find(e=>e.code.startsWith('synchro-'))?.points||0)-(a.row.evidence.find(e=>e.code.startsWith('synchro-'))?.points||0)||rank(a,b)));
 }else{
  add('engine',choose(({card,row})=>!planExtra(card)&&connected(row)&&row.roles.some(r=>['extend','recover','search'].includes(r))&&!row.warnings.some(w=>['combo-piece-missing','lv-pair-missing','target-missing'].includes(w.code)),'deck-reference',engineCompare));
 }
 add('engine-payoff',choose(({card,row})=>!planExtra(card)&&(has(row,'engine-reachable-payoff')||has(row,'xyz-rankup-route')),'engine-reachable-payoff',(a,b)=>Number(has(b.row,'engine-payoff-interaction'))-Number(has(a.row,'engine-payoff-interaction'))||b.row.score-a.row.score||rank(a,b)));
 const extraCount=context.deck.filter(planExtra).length,extraOpen=extraCount<(context.extraLimit??15);
 const extraDiagnostics=[];
 // Extra cards have their own capacity; require actual selected material access,
 // not just high score, character signature, or an arbitrary equal level.
 if(extraOpen&&context.expedition?.goal!=='noextra'){
   // Evaluate Extra independently from Main category gates and deck-fill
   // stages. A conditional monster effect is not itself a summon lock.
   const extraRows=cards.filter(planExtra).map(card=>({card,row:getScore(card.id),hint:materialHint(card,context.deck,context)})).filter(x=>{
     const blocked=x.row?.warnings.filter(w=>['deck-at-limit','player-avoid'].includes(w.code)||w.code==='summon-lock'&&!/turn you activate this effect|for the rest of this turn/i.test(w.restriction||''))||[];
     const eligible=Boolean(x.row&&x.hint?.code==='materials-proxy'&&(!x.row.copyAdvice||x.row.copyAdvice.remaining>0)&&!blocked.length);
     extraDiagnostics.push({cardId:x.card.id,name:x.card.name,material:x.hint?.code||'unknown',method:x.hint?.method||null,route:x.hint?.route||null,printedType:planType(x.card),rawType:x.card.nativeRawType??planType(x.card),printedRank:planLevel(x.card),recipeHeader:xpRecipeText(x.card.desc).split(/\r\n|\r|\n/,1)[0].slice(0,180),recipeLength:String(x.card.desc||'').length,remaining:x.row?.copyAdvice?.remaining??null,blocked:blocked.map(w=>w.code),eligible});
     return eligible;
   });
   const payoffValue=x=>Number(context.signature.some(c=>c.id===x.card.id))*3-Math.max(0,(x.hint.materials?.length||2)-2)*2+Math.min(3,Math.max(0,Number(x.card.atk||0))/1200)+(x.row.roles.includes('interact')?1:0)+(x.hint.method==='Xyz'&&x.hint.route!=='same-level-copies'?5:0);
   extraRows.sort((a,b)=>Number(a.row.inDeck>0)-Number(b.row.inDeck>0)||Number(b.hint.route==='synchro-climb')-Number(a.hint.route==='synchro-climb')||payoffValue(b)-payoffValue(a)||rank(a,b));
   add('payoff',extraRows.slice(0,5).map(({card,row,hint})=>({cardId:card.id,name:card.name,remaining:Math.max(0,(context.ownedCounts.get(card.id)||0)-(context.deckCounts.get(card.id)||0)),target:row.copyAdvice?.target??1,selected:row.inDeck,copyReason:row.copyAdvice?.reason||'copy-payoff',conditional:true,reason:hint.route==='synchro-climb'?'synchro-climb':'extra-access',materials:hint.materials,intermediate:hint.intermediate||[],setupMaterials:hint.setupMaterials||[]})));
 }
 add('extra-material',choose(({card,row})=>!planExtra(card)&&(has(row,'extra-bridge')||has(row,'extra-future')),'extra-'));
 add('response',choose(({card,row})=>!planExtra(card)&&(has(row,'balance-interaction')||has(row,'xyz-interaction')),'balance-interaction'));
 add('recovery',choose(({card,row})=>!planExtra(card)&&(has(row,'balance-recovery')||has(row,'balance-draw')||has(row,'xyz-recovery')||has(row,'xyz-restart')||row.evidence.some(e=>e.role==='recover'&&(e.code.startsWith('resource-')||e.code.startsWith('engine-')))&&!row.warnings.some(w=>w.code==='target-missing')),'balance-',(a,b)=>Number(has(b.row,'balance-recovery')||has(b.row,'balance-draw'))-Number(has(a.row,'balance-recovery')||has(a.row,'balance-draw'))||rank(a,b)));
 add('fallback',choose(({card,row})=>!planExtra(card)&&has(row,'balance-body')&&!connected(row)&&!prefix(row,'synchro-')&&!direct(row),'balance-body'));
 const b=context.balance,s=context.synchroPlan,xyz=context.xyzPlan,atMinimum=b.main>=b.planningMinimum;
 const readyMaterials=s?s.nonTuners.filter(c=>synchroRole(c,context)).length:0;
 const tunerGap=s&&s.tuners.length===0;
 // Sequencing: establish a core; unlock at least one complementary material; provide direct access;
 // complete a small engine before generic bodies. Reserve room for interaction and recovery.
 let wants;
 if(atMinimum)wants=['payoff'];
 else if(xyz&&!s){wants=b.interactionGap>0&&b.main>=Math.floor(b.planningMinimum*.7)?['engine-payoff','engine','access','response','recovery','fallback']:['engine-payoff','access','engine','recovery','response','fallback'];}
 else if(!tunerGap&&b.main>=Math.floor(b.planningMinimum*.7)&&groups.find(g=>g.id==='engine-payoff')?.items.some(c=>!c.conditional))wants=['engine-payoff','response','recovery','material','access','engine','fallback'];
 else if(tunerGap)wants=['access','material','engine','response','recovery','fallback'];
 else if(s&&readyMaterials<2)wants=['material','access','response','recovery','fallback'];
 else if(b.directTutor<2&&groups.find(g=>g.id==='access')?.items.some(c=>c.reason==='balance-direct-access'))wants=['access','material','engine','response','recovery','fallback'];
 else if(s&&s.tuners.filter(coreTuner).length<Math.max(4,Math.ceil(b.planningMinimum*.17))&&groups.find(g=>g.id==='access')?.items.some(c=>!c.conditional&&(c.reason==='synchro-access'||context.index.get(c.cardId)&&coreTuner(context.index.get(c.cardId)))))wants=['access','material','response','recovery','fallback'];
 else if(b.interactionGap>0&&b.main>=Math.floor(b.planningMinimum*.55))wants=['response','recovery','engine','material','access','fallback'];
 else if(s&&readyMaterials<Math.ceil(b.planningMinimum*.23))wants=['material','access','response','recovery','fallback'];
 else if(!s&&b.main<Math.floor(b.planningMinimum*.55))wants=['engine','access','response','recovery','fallback'];
 else wants=['recovery','response','engine','material','access','fallback'];
 if(!atMinimum&&groups.some(g=>g.id==='extra-material'))wants.splice(Math.max(1,wants.indexOf('fallback')),0,'extra-material');
 if(!atMinimum&&context.expedition&&['burn','deckout'].includes(context.expedition.goal)){
  const core=choose(({card,row})=>!planExtra(card)&&goalPriority(context,card.id)>0&&!evMissing(row).length,'goal-fit');
  if(core.length){
    groups.unshift({id:'goal',items:core});
    if(!context.deck.some(c=>goalPriority(context,c.id)>0)||b.bodyGap===0)wants.unshift('goal');
    else wants.splice(1,0,'goal');
  }
 }
 // Finish a concrete owned Fusion recipe before recommending a redundant
 // generic spell tutor. The ready bridge must itself be usable and named.
 const exactFusion=!atMinimum&&context.expedition?.goal!=='noextra'&&choose(({card,row})=>!planExtra(card)&&row.recommendation==='suggested'&&row.evidence.some(e=>e.code==='extra-bridge'&&e.cardIds.some(id=>cardType(context.index.get(id))&BITS.FUSION)),'extra-bridge');
 if(exactFusion?.length){groups.push({id:'fusion-completion',items:exactFusion});wants.splice(wants[0]==='goal'?1:0,0,'fusion-completion');}
 const eligible=wants.map(id=>groups.find(g=>g.id===id)).filter(Boolean);
 const definitive=eligible.find(g=>g.items.some(c=>!c.conditional));
 let next=definitive?{stage:definitive.id,...definitive.items.find(c=>!c.conditional)}:eligible.length?{stage:eligible[0].id,...eligible[0].items[0]}:null;
 // A random draft may have no remaining high-confidence pick, even though
 // the run requires more cards. Expose a separately labeled fallback, never
 // promote impossible effects or violate physical/card-specific copy limits.
 let mainStatus=atMinimum?'complete':next?'recommended':'needs-card';
 if(!next&&!atMinimum){
  const pool=cards.filter(c=>!planExtra(c)).map(card=>({card,row:getScore(card.id),profile:balanceProfile(card,context.deck)})).filter(x=>x.row);
  const totalFree=pool.reduce((n,x)=>n+Math.min(Math.max(0,(context.ownedCounts.get(x.card.id)||0)-(context.deckCounts.get(x.card.id)||0)),Math.max(0,cardCopyLimit(context,x.card)-(context.deckCounts.get(x.card.id)||0))),0);
  const blocked=x=>x.row.warnings.some(w=>w.hard===true||w.code.startsWith('xyz-missing-')||['deck-at-limit','player-avoid','combo-piece-missing','lv-pair-missing','target-missing','structure-controller-owned-only','fusion-extra-missing','engine-conflict-gy','engine-missing-response-cost','engine-missing-recovery-target','structure-insufficient-copies'].includes(w.code));
  const usable=x=>!blocked(x)&&(x.profile.normalBody||x.profile.interaction||x.profile.draw||x.profile.recovery||x.profile.nominalAccess||x.profile.directTutor||planMonster(x.card)&&planLevel(x.card)<=4&&planLevel(x.card)>0&&!/cannot be normal summoned|must (?:first )?be special summoned/.test(planText(x.card))&&!(planType(x.card)&128));
  // A weak but live card is preferable to a dead engine piece. In a thin draft,
  // keep building to the game minimum with an explicitly provisional slot.
  // Never score such a slot as a verified synergy or exceed physical/legal copies.
  const protection=x=>/you take no battle damage this turn|your monsters cannot be destroyed by battle this turn|make that attack a direct attack instead/.test(planText(x.card));
  const utility=x=>Number(protection(x))*3+Number(x.profile.normalBody)*4+Number(x.profile.interaction)*4+Number(x.profile.recovery)*2+Number(x.profile.directTutor)*3+Number(x.profile.draw)*2+Math.min(3,Number(x.card.atk||0)/800)+(blocked(x)?-8:0)-Number(x.profile.dependent)*2;
  const connectedLate=pool.filter(x=>x.row.recommendation==='suggested'&&!blocked(x));
  const live=pool.filter(usable).filter(x=>!x.row.copyAdvice||x.row.copyAdvice.remaining>0),preferred=connectedLate.length?connectedLate:live;
  const candidates=pool.filter(x=>!blocked(x)&&(!x.row.copyAdvice||x.row.copyAdvice.remaining>0));
  const remaining=preferred.length?preferred:candidates,fallback=remaining.length?remaining:b.main+totalFree>=b.planningMinimum?pool.filter(x=>!x.row.warnings.some(w=>w.hard===true||w.code==='fusion-payoff-unavailable'||w.code==='structure-controller-owned-only')):[];
  fallback.sort((a,b)=>utility(b)-utility(a)||b.row.score-a.row.score||a.card.id-b.card.id);
  if(fallback.length){
    const provisional=!preferred.length;
    const picks=fallback.slice(0,3).map(({card,row})=>({cardId:card.id,name:card.name,remaining:(context.ownedCounts.get(card.id)||0)-(context.deckCounts.get(card.id)||0),target:Math.max((row.inDeck||0)+1,row.copyAdvice?.target||1),selected:row.inDeck,copyReason:'copy-flex',conditional:true,reason:provisional?'temporary-slot':connectedLate.length?'connected-support':'collection-fallback'}));
    groups.push({id:provisional?'temporary-slot':'limited-pool',items:picks});next={stage:provisional?'temporary-slot':'limited-pool',...picks[0]};mainStatus=provisional?'temporary':'fallback';
  } else mainStatus=b.main+totalFree<b.planningMinimum?'insufficient-pool':'no-eligible-main';
 }

 const paths=nominalSynchroPaths(context);
 const xyzPaths=xyz?xyz.paths.filter(p=>p.paths.length).map(p=>({boss:p.boss.name,rank:p.paths[0].rank,method:p.paths[0].method,materials:p.paths[0].cards.map(id=>context.index.get(id)?.name||String(id))})).slice(0,5):[];
 const copyReview=planUnique(context.deck).map(c=>getScore(c.id)).filter(r=>r?.copyAdvice&&r.copyAdvice.selected>r.copyAdvice.target&&r.mark!==1).map(r=>({cardId:r.cardId,name:r.name,...r.copyAdvice})).slice(0,3);
 const extraNext=groups.find(g=>g.id==='payoff')?.items[0]||null;
 const availableExtra=cards.filter(planExtra).length,extraStatus=context.expedition?.goal==='noextra'||!extraOpen?'disabled':extraNext?'recommended':availableExtra?'no-verified-materials':'no-owned-extra';
 return {mainStatus,mainCount:b.main,mainMinimum:b.planningMinimum,extraStatus,availableExtra,extraNext,extraCount,extraLimit:context.extraLimit??15,mode:s?'synchro':xyz?'xyz':'general',atMinimum,paths,xyzPaths,extraDiagnostics,next,groups,copyReview,materialQuality:s?materialQuality(context):null,evidenceKind:'static-hypothesis'};
}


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
  if(!isMonster(card))return 'unknown';
  if(condition===true||condition===false)return condition;
  if(!Array.isArray(condition))return 'unknown';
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
// Static witness for a named ritual using Main Deck tributes. Other
// procedures (e.g. banishing from GY) need their own resource model.
function ritualHint(card,deck){
  const result=(code,more={})=>({code,method:'Ritual',...more});
  let missing=false,unsupported=false;
  for(const spell of deck.filter(c=>(smType(c)&130)===130)){
    const text=smLockText(spell);
    const named=/^this card (?:is|can be) used to ritual summon "([^"]+)"\.\s*/.exec(text);
    if(!named){if(/\britual summon\b/.test(text))unsupported=true;continue;}
    if(named[1]!==smName(card))continue;
    const cost=text.slice(named[0].length);
    const minimum=/^you must also tribute (?:monsters from your hand or field whose total levels equal|a monster from your hand or field whose level is) (\d+) or more\./.exec(cost);
    if(!minimum){unsupported=true;continue;}
    const single=cost.startsWith('you must also tribute a monster ');
    const bodies=deck.filter(c=>smMonster(c)&&c.id!==card.id&&smLevel(c)>0&&
      !(smType(c)&16384)&&!/\bcannot be tributed\b/.test(smText(c)));
    // A copy in hand can be tributed. Never spend the intended payoff.
    const materials=[];let total=0;
    for(const c of bodies.sort((a,b)=>smLevel(b)-smLevel(a))){
      materials.push(c.id);total+=smLevel(c);
      if(total>=Number(minimum[1]))return result('materials-proxy',{materials,spellId:spell.id,route:'printed-ritual-tribute',conditional:true});
      if(single)break;
    }
    missing=true;
  }
  return result(unsupported?'materials-unverified':'materials-missing',{reason:unsupported?'unparsed-ritual-procedure':missing?'insufficient-tribute-levels':'ritual-spell-missing'});
}
function materialHint(card, deck, context) {
  const projected=printedMethodProjection(card);if(projected!==card)return materialHint(projected,deck,context);
  const type=cardType(card), lvl=levelOf(card), text=String(card?.desc||'');
  const methods=type&EXTRA_METHOD_MASK;if(methods&&(methods&(methods-1))!==0)return {code:'materials-unverified',method:null,materials:[],route:null,reason:'conflicting-native-summon-type'};
  if(!(type&EXTRA_MASK)&&!(type&BITS.RITUAL))return null;
  const bodies=deck.filter(c=>c.id!==card.id&&isMonster(c)&&!isExtra(c));
  if(type&BITS.FUSION)return fusionHint(card,deck,context);
  if(type&BITS.SYNCHRO)return synchroHint(card,deck);
  if(type&BITS.LINK)return linkHint(card,deck);
  if(type&BITS.XYZ){const spec=xpMaterials(card),paths=spec?xpPathsFor(card,deck,context):[],best=paths.find(p=>p.normalCost===0)||paths.find(p=>p.method!=='same-level-copies')||paths[0];return {code:!spec?'materials-unverified':paths.length?'materials-proxy':'materials-missing',method:'Xyz',materials:best?.cards||[],route:best?.method||null};}
  if(type&BITS.RITUAL)return isMonster(card)?ritualHint(card,deck):null;
  return {code:'materials-unverified',method:'Link'};
}
function namedSummonGate(card,context){
 const text=String(card?.desc||'').replace(/\s+/g,' '),deck=context.deck.filter(c=>c.id!==card.id&&!isExtra(c)),has=name=>deck.some(c=>normalize(c.name)===name);
 // A Guardian-like monster requires the named card already face-up; a
 // missing physical target makes that summon line unusable in this draft.
 const required=/cannot be summoned unless you control (?:a|an|1) face-up ["“]([^"”]+)["”]/i.exec(text);
 if(required&&context.nameIndex.has(normalize(required[1]))&&!has(normalize(required[1])))return {code:'combo-piece-missing',missing:[normalize(required[1])],premise:'named face-up summon requirement'};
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
// Local strategic projection of printed summon methods. The native engine may expose
// more than one Extra class bit while drafting (observed Xyz + Fusion). Do not alter
// the native card object or its rules. Resolve only exact public catalogue evidence.
const EXTRA_METHOD_MASK=64|8192|8388608|67108864;
const EXTRA_METHOD_REFERENCE={"146746":[[67108897,2,"040dd769",486]],"286392":[[8225,5,"26caaa84",374]],"359563":[[8388641,4,"349c5c92",217]],"440556":[[8388641,4,"1da3015a",205]],"464362":[[97,6,"b492fb43",353]],"494922":[[8225,10,"18b00979",410]],"581014":[[8388641,4,"f67bf037",258]],"601193":[[8225,6,"c10c576d",449]],"698785":[[8388641,8,"81505cae",127]],"739444":[[67108897,3,"0832269e",257]],"770365":[[8388641,5,"17353878",400]],"900787":[[8225,6,"eed1ebd4",253]],"987311":[[8225,7,"2d416c7d",347]],"1249315":[[8388641,2,"556a29ef",234]],"1322368":[[67108897,2,"6ee1f7a3",454]],"1412158":[[97,6,"b1c6733c",329]],"1426714":[[8388641,3,"701e3e5a",360]],"1482001":[[67108897,1,"ccd73d04",81]],"1508649":[[67108897,2,"fd9379c2",457]],"1516510":[[97,8,"d768d1b3",547]],"1546123":[[97,10,"d809f76e",208]],"1561110":[[97,8,"7be198cb",477]],"1621413":[[8388641,5,"f89b443b",526]],"1639384":[[8388641,8,"2cb94832",232]],"1641882":[[65,3,"87646709",35]],"1686814":[[8225,12,"c1421569",587]],"1735088":[[67108897,2,"0fc9fa8d",491]],"1828513":[[8388641,4,"35584ef5",235]],"1855932":[[8388641,4,"f66501b1",485]],"1861629":[[67108897,3,"ba454584",264]],"1945387":[[97,8,"a67b3d9b",136]],"1948619":[[67108897,2,"fac36c05",592]],"1992816":[[8388641,9,"676efebd",560]],"2061963":[[8388641,4,"5d057b0c",307]],"2091298":[[8388641,4,"b817399d",262]],"2111707":[[97,6,"81cfee65",318]],"2129638":[[97,10,"9ef6b069",485]],"2191144":[[8388641,4,"b94eb16b",161]],"2203790":[[8225,6,"5671333f",153]],"2220237":[[67108897,1,"bbc8be0e",263]],"2322421":[[8225,8,"42328ca9",151]],"2368215":[[67108897,1,"bf39a740",410]],"2403771":[[8225,7,"9b9718a9",312]],"2407234":[[8388641,4,"3de40e0d",385]],"2411269":[[67108897,4,"3596fd37",457]],"2504891":[[65,7,"6bf48128",34]],"2519690":[[97,7,"eb4e510d",371]],"2530830":[[8388641,9,"a82acb47",548]],"2645637":[[67108897,4,"53fb202c",471]],"2665273":[[8388641,9,"370aa0ba",410]],"2743001":[[8225,9,"b5d660ba",321]],"2766877":[[8388641,2,"a3d089a8",181]],"2772236":[[8225,6,"eef8c994",218]],"2857636":[[67108897,2,"2f160a40",363]],"2956282":[[8225,6,"e55e9c5d",262]],"2978414":[[8388641,8,"f4341be9",413]],"3113836":[[97,5,"2213bbd9",249]],"3134857":[[67108897,4,"209e8a99",380]],"3356494":[[67108897,2,"bff11fab",466]],"3366982":[[97,5,"30afa94e",148]],"3429238":[[8225,6,"bfd990a7",389]],"3486020":[[8225,9,"48d0e26d",516]],"3507053":[[67108897,1,"b04c51cd",523]],"3642509":[[97,8,"5b3bbdd0",226]],"3679218":[[67108897,1,"29a4a81e",382]],"3758046":[[8388641,4,"187a68be",513]],"3779662":[[97,8,"2d8db4d4",507]],"3790062":[[8388641,2,"3a59cf95",203]],"3792766":[[67108897,3,"21a623f5",316]],"3814632":[[8388641,10,"1c563c71",296]],"3897065":[[97,9,"5b08a9f2",524]],"3966653":[[8225,6,"6d85bf93",405]],"3987233":[[67108897,2,"2aadf9b6",308]],"3989465":[[8388641,3,"f2f33f2c",219]],"4019153":[[8388641,1,"129c9e1b",258]],"4103668":[[8225,7,"9747e2d0",516]],"4179255":[[8225,7,"2f25e4d1",386]],"4280258":[[67108897,4,"720e8d73",363]],"4290468":[[8225,6,"1964eb3c",448]],"4423206":[[8388641,3,"9369b13b",213]],"4478086":[[67108897,2,"74bf00bc",488]],"4591250":[[97,8,"9cb4feb6",456]],"4628897":[[97,10,"125fb041",615]],"4688231":[[97,6,"794f68fb",427]],"4709881":[[67108897,2,"31207b05",458]],"4729591":[[67108897,1,"8d46e805",401]],"4779823":[[8225,7,"398aa7c2",411]],"4796100":[[97,6,"a48a5d9a",254]],"4914353":[[67108897,2,"f33036f4",344]],"4997565":[[8388641,3,"32aeb24a",546]],"5014629":[[8388641,3,"36e8dbfb",151]],"5041348":[[8225,8,"a1946f5a",413]],"5043010":[[67108897,4,"fdc43709",381]],"5128859":[[97,8,"f6b6172b",267]],"5309481":[[8225,6,"507f0723",163]],"5329790":[[67108897,2,"5b12377e",233]],"5368615":[[65,6,"21846cdc",22]],"5402805":[[67108865,3,"464024c7",37]],"5524387":[[67108897,3,"61c537d0",386]],"5600127":[[65,7,"633c7a83",31]],"5614808":[[8225,8,"1890e9c8",521]],"5772618":[[8225,8,"57de3ed2",517]],"5821478":[[67108897,4,"1b30c32b",384]],"6021033":[[8225,6,"6e0a2540",254]],"6150044":[[97,9,"be3b7a71",339]],"6165656":[[8388641,9,"b2276bfd",394]],"6247535":[[8388641,4,"7446e039",430]],"6284176":[[8388641,6,"e1dbed3c",443]],"6387204":[[8388641,7,"f47973e9",542]],"6511113":[[8388641,4,"57970f3b",523]],"6568731":[[8225,7,"26c77151",432]],"6588580":[[8225,8,"8517870c",254]],"6602300":[[97,8,"ebe4eeac",221]],"6622715":[[67108897,3,"d3fd61b6",428]],"6766208":[[8225,10,"5f63352f",387]],"6840573":[[65,5,"3a8dc5ca",31]],"6983839":[[8388641,4,"1b2e827f",141]],"7194917":[[8388641,4,"40003f7b",450]],"7243511":[[97,6,"55ff085b",148]],"7391448":[[8225,6,"e8eed48b",188]],"7480763":[[67108897,2,"76243c29",464]],"7582066":[[8225,6,"4729d9dc",280]],"7593748":[[8388641,4,"67393d67",506]],"7778726":[[67108897,2,"d4f68b36",301]],"7841112":[[8225,10,"0d54d20d",589]],"8165596":[[8388641,8,"f040cbe1",586]],"8198620":[[97,8,"254544b6",442]],"8310162":[[8225,10,"cbcfffbd",311]],"8327462":[[65,6,"1194f485",30]],"8387138":[[8388641,4,"ab1bbb34",539]],"8463720":[[97,8,"8d69fbd5",246]],"8491308":[[67108897,1,"6d4ffc1f",248]],"8491961":[[8388641,1,"57d68c92",388]],"8561192":[[8225,10,"5f082675",121]],"8602351":[[67108897,2,"7a2af5e0",548]],"8611007":[[8225,6,"a71abd31",178]],"8692301":[[65,8,"b53628d7",44]],"8728498":[[67108897,2,"edcb9c9e",466]],"8763963":[[8225,10,"2445d30e",369]],"8802510":[[67108897,2,"8b70e0e5",444]],"8809344":[[8388641,4,"5826af6c",467]],"9012916":[[8225,8,"e611f984",469]],"9024198":[[67108897,2,"dfe35d95",613]],"9053187":[[8388609,4,"46637177",18]],"9161357":[[8388641,6,"3cf450ef",527]],"9272381":[[8388641,5,"b3a4b275",549]],"9293977":[[65,6,"d37dd612",40]],"9348522":[[8225,9,"037cac76",226]],"9464441":[[8225,8,"8c8d2346",538]],"9617996":[[67108897,2,"c999534e",416]],"9634146":[[8225,7,"3dee93f4",493]],"9653271":[[65,5,"5fa46853",30]],"9753964":[[8225,9,"3f77fa95",376]],"9888196":[[8225,10,"e591f307",496]],"9910360":[[97,8,"1317722f",196]],"10002346":[[8388641,2,"110c6c94",208]],"10248389":[[97,7,"7e7f99a1",330]],"10365322":[[97,6,"f70b879e",329]],"10383554":[[97,7,"6296f2e1",362]],"10389142":[[8388641,7,"b846d2a6",290]],"10443957":[[8388641,6,"50af2f7b",508]],"10526791":[[97,8,"5917379f",229]],"10547580":[[67108897,2,"df93dcf1",413]],"10552026":[[67108897,2,"9ebd67ca",250]],"10613952":[[8388641,5,"2cbf1b50",476]],"10669138":[[67108897,5,"d3645918",431]],"10678778":[[8388641,8,"24a8af47",571]],"10755984":[[8225,7,"9f4ba697",206]],"10817524":[[97,9,"eadae15a",261]],"10920352":[[97,6,"ff611bb4",81]],"10960419":[[97,2,"f476e94c",406]],"11039171":[[97,6,"8ce02b97",273]],"11270236":[[97,10,"594f760c",508]],"11398059":[[8388641,4,"093e1332",126]],"11411223":[[8388641,4,"162b80fd",152]],"11502550":[[97,7,"4d209206",360]],"11510448":[[8388641,4,"a7bb23f9",579]],"11516241":[[67108897,4,"374c71c7",356]],"11522979":[[8388641,5,"8c723eed",592]],"11646785":[[8388641,4,"0395b161",445]],"11674673":[[67108897,2,"6c810f7a",438]],"11738489":[[67108897,6,"582ced4c",420]],"11790356":[[8225,8,"e73268d7",364]],"11901678":[[65,9,"da8d5f29",96]],"11969228":[[67108897,2,"1e425d11",568]],"12014404":[[8388641,4,"9af92bcc",369]],"12015000":[[97,4,"622148c2",361]],"12023931":[[67108897,2,"ac3c1304",415]],"12081875":[[67108897,4,"7604b48a",493]],"12219047":[[8388641,2,"4e810134",357]],"12307878":[[97,7,"bc293b79",258]],"12421694":[[67108897,1,"4d2a7928",381]],"12450071":[[67108897,2,"96bc7743",366]],"12496261":[[12321,6,"efd1d9ac",359]],"12533811":[[8388641,1,"ce92b236",171]],"12615446":[[8388641,3,"8b0cd638",449]],"12632096":[[8388641,9,"83d849a7",511]],"12652643":[[97,10,"e8f6017c",388]],"12678870":[[97,6,"40b83265",500]],"12744567":[[8388641,5,"b14b776b",482]],"12948099":[[8225,4,"fb5be93d",341]],"12986807":[[8225,6,"07b40115",236]],"13030280":[[8388641,5,"8a575696",386]],"13108445":[[97,6,"e192564e",331]],"13117073":[[67108897,2,"ad71e359",331]],"13143275":[[67108897,1,"e5532114",391]],"13183454":[[8388641,5,"d08a8191",155]],"13203964":[[67108897,5,"92bd6326",478]],"13293158":[[97,8,"bb69c8ca",310]],"13331639":[[16777313,12,"44a2cd52",865]],"13452889":[[67108897,3,"28a5eb38",418]],"13455674":[[8225,9,"cb2a773e",394]],"13529466":[[97,4,"0a43f0ec",176]],"13574687":[[8225,3,"7d8bd369",170]],"13722870":[[97,6,"29146580",217]],"13756293":[[97,7,"9442b63f",173]],"13803864":[[97,6,"6e0010d7",165]],"13857930":[[97,4,"755c88d4",382]],"13995824":[[8225,7,"5231c29a",203]],"14017402":[[97,10,"81f03abd",432]],"14152862":[[8388641,6,"1a0ff7bc",200]],"14225239":[[97,5,"3ae54218",179]],"14306092":[[8388641,3,"93e4da81",246]],"14365823":[[67108897,2,"8d4e6059",347]],"14577226":[[8225,7,"52709f85",437]],"14812471":[[67108897,1,"3e8f263e",336]],"14970113":[[8388641,4,"1d1c7f49",590]],"15028680":[[8225,6,"257492b3",162]],"15092394":[[8388641,5,"18d4ce86",579]],"15232745":[[8388641,1,"129c9e1b",258]],"15237615":[[65,6,"b64a5fe5",29]],"15240238":[[8225,3,"99f66ee7",217]],"15248594":[[12321,8,"8c43fd57",397]],"15291624":[[97,8,"c7f719ac",458]],"15561463":[[8388641,6,"16182d86",122]],"15627227":[[67108897,2,"77fc252d",455]],"15661378":[[97,9,"8722d01b",545]],"15844566":[[67108897,3,"600919ac",362]],"15914410":[[8388641,3,"48e0e2c0",281]],"15939229":[[8388641,8,"3471d9ba",556]],"16006416":[[97,8,"a1c8dada",447]],"16037007":[[8388641,7,"54244ae2",241]],"16051717":[[8225,7,"dee3d524",307]],"16114248":[[97,5,"4f374481",68]],"16172067":[[8225,10,"f8e16e51",533]],"16195942":[[8388641,4,"c0d31f18",200]],"16259549":[[8388641,3,"453707a4",504]],"16304628":[[97,6,"3f3874b0",281]],"16507828":[[65,6,"3b9ba937",44]],"16527176":[[8193,9,"3b5f7da4",43]],"16643334":[[8388641,4,"d8e99416",492]],"16691074":[[8388641,7,"fd4a69f7",416]],"17016362":[[8388641,4,"ae0a9a27",647]],"17032740":[[97,9,"3fec1f06",642]],"17377751":[[8225,5,"632dfd52",223]],"17382973":[[67108897,2,"437f19f9",335]],"17412721":[[97,4,"b71ea9eb",326]],"17548456":[[8225,10,"bfb7f184",195]],"17739335":[[67108897,3,"5bad35de",514]],"17745969":[[97,10,"9624734f",522]],"17760003":[[8225,6,"08c45578",426]],"17775525":[[8225,12,"6a8c1dc4",431]],"17881964":[[65,4,"61b12ded",28]],"17994645":[[8225,2,"cc3e338e",213]],"18013090":[[8225,7,"36c9b7b2",491]],"18239909":[[8225,8,"09044169",358]],"18326736":[[8388641,4,"b491da4a",542]],"18386170":[[97,9,"e1743945",511]],"18511599":[[8388641,6,"2296464f",234]],"18514525":[[97,5,"4ec44050",377]],"18832779":[[97,8,"5128925e",521]],"18897163":[[25165857,8,"39f7421f",777]],"18963306":[[8388641,8,"49b113ca",430]],"18967507":[[97,10,"ed24a883",413]],"19048328":[[8225,9,"5bd96bab",657]],"19066538":[[65,6,"6c9e40a2",25]],"19204398":[[8225,8,"c6acaf21",115]],"19261966":[[97,9,"67b0ab92",349]],"19324993":[[67108897,2,"c7ab7e44",587]],"19333131":[[8388641,5,"b0793bc9",206]],"19355597":[[97,10,"a958ac80",374]],"19684740":[[8388641,6,"a04d4947",217]],"19747827":[[97,7,"e08862e8",265]],"19891310":[[8388641,3,"9b55f6ab",474]],"19974580":[[8225,6,"10efc42d",303]],"20248754":[[8388641,4,"445b72eb",493]],"20265095":[[67108897,2,"8adc21d9",523]],"20343502":[[8388641,4,"5a6e4685",460]],"20366274":[[97,8,"e9052833",368]],"20374351":[[8225,7,"6ff21d23",318]],"20563387":[[8388641,5,"a34517e1",411]],"20665527":[[67108897,4,"e7836dc5",452]],"20785975":[[8388641,5,"b30a9111",502]],"21044178":[[8388641,4,"0dd6ce20",272]],"21065189":[[8388641,4,"693262e2",366]],"21113684":[[97,10,"72146e67",440]],"21123811":[[8225,12,"04473ce6",482]],"21140872":[[97,7,"290b37f6",544]],"21175632":[[65,7,"85d94bad",41]],"21187631":[[8225,6,"e62faa43",328]],"21200905":[[67108897,2,"073afea9",401]],"21223277":[[8388641,4,"f49575dd",371]],"21225115":[[97,8,"9b8057d3",491]],"21249921":[[8225,6,"2b0f03b8",411]],"21313376":[[8388641,5,"4368a99b",381]],"21435914":[[8225,10,"816d9750",458]],"21501505":[[8388641,4,"9c1fb52c",338]],"21516908":[[8225,5,"5abff526",459]],"21521304":[[8388641,6,"74ac3082",361]],"21858819":[[8388641,10,"6094f163",384]],"21887175":[[67108897,4,"0f097708",650]],"21947653":[[97,6,"ceaf6dd2",172]],"22061412":[[97,8,"ddefdc6b",346]],"22070401":[[16777313,8,"b3b623bd",817]],"22093873":[[97,8,"3ce07419",299]],"22110647":[[8388641,7,"680902f4",425]],"22160245":[[97,6,"70421c24",360]],"22423493":[[67108897,2,"9372f645",452]],"22510667":[[67108897,3,"be614eb5",301]],"22593417":[[67108897,4,"404a7d04",545]],"22638495":[[97,8,"c2899ab0",413]],"22653490":[[8388641,4,"0714dd54",296]],"22804644":[[97,4,"b6cee3be",311]],"22858242":[[8225,7,"1d5ea594",329]],"22862454":[[67108897,2,"27ea2ee7",145]],"22900219":[[97,8,"9b1c2fc9",475]],"22908820":[[97,7,"8fe3adaf",453]],"22953211":[[67108897,3,"cab40619",189]],"23085002":[[8388641,8,"cea2896f",279]],"23187256":[[8388641,12,"df4c082f",615]],"23204029":[[97,9,"56c58591",361]],"23232295":[[8388641,4,"f7097229",360]],"23338098":[[8225,7,"f483a14f",447]],"23454876":[[8388641,5,"b3180b9c",359]],"23545031":[[67108897,2,"b00680a6",548]],"23603403":[[8388641,8,"3828fb8b",425]],"23649496":[[8388641,4,"f31409d5",535]],"23656668":[[67108897,1,"94baffc8",386]],"23672629":[[8388641,5,"b96fd5f1",551]],"23689428":[[67108897,1,"857729c0",380]],"23693634":[[8225,8,"6688563d",215]],"23732205":[[67108897,2,"0ee35249",540]],"23776077":[[8388641,6,"f5a9bb6c",476]],"23874409":[[8225,7,"14b4949f",229]],"23935886":[[67108897,3,"f864602e",335]],"23971061":[[67108897,2,"d8f7c813",243]],"23995346":[[65,12,"118e6d08",78]],"23998625":[[8388641,5,"ce35e8c9",598]],"24094258":[[67108897,2,"0c28d971",413]],"24151924":[[67108897,3,"26ecfcf2",375]],"24221808":[[8225,9,"8806438f",305]],"24361622":[[67108897,2,"6c2efe87",393]],"24484270":[[67108897,2,"16850125",422]],"24487411":[[67108897,3,"51ed48c5",303]],"24550676":[[97,10,"8ecf12bc",436]],"24672164":[[97,7,"1bd66d9c",332]],"24696097":[[8225,10,"dccc7581",636]],"24701066":[[8388641,5,"112fcaf7",480]],"24799107":[[97,10,"8ece0133",491]],"24842059":[[67108897,1,"6864fee9",377]],"24882256":[[67108897,3,"d352061b",509]],"24943456":[[8225,5,"916ef6f1",196]],"25119460":[[97,6,"129556be",311]],"25132288":[[8225,8,"2843e187",359]],"25165047":[[12321,8,"61ed1b37",243]],"25200959":[[8225,3,"8e2c0a5f",377]],"25341652":[[8388641,4,"8373332e",304]],"25366484":[[97,8,"5ba808a8",286]],"25373678":[[8225,5,"03db7a9f",205]],"25472513":[[12321,2,"83ae36c3",403]],"25586143":[[97,7,"23c0fb36",538]],"25655502":[[65,7,"1fea95f5",29]],"25682811":[[8225,8,"6388f36b",264]],"25793414":[[97,8,"8380a903",564]],"25853045":[[8388641,4,"67981f07",430]],"25862681":[[8225,7,"607c4f29",497]],"25904894":[[8225,9,"d3865459",391]],"25958491":[[8225,7,"b767904a",337]],"26096328":[[8388641,11,"0e6ad994",478]],"26211048":[[8388641,5,"2c4e34da",277]],"26268488":[[8225,12,"92192896",544]],"26304459":[[8225,7,"f12f3263",232]],"26326541":[[8225,5,"06ba698e",370]],"26329679":[[8388641,4,"d2eccb75",210]],"26443791":[[8225,12,"10db789d",467]],"26556950":[[8388641,11,"2c8754d3",639]],"26563200":[[8388641,3,"7cdf8d79",300]],"26593852":[[8225,5,"c9e76ba6",135]],"26692769":[[67108897,3,"68c5dcb6",517]],"26949946":[[8225,9,"e0ec4ed0",521]],"27134689":[[65,9,"79fd4c9c",28]],"27240101":[[8388641,1,"f6562a8e",260]],"27315304":[[8225,9,"052bd57a",144]],"27337596":[[8388641,6,"aa320927",220]],"27346636":[[97,8,"2a682ee5",406]],"27548199":[[8225,8,"27538d1e",506]],"27552504":[[8388641,6,"321c60cb",588]],"27565379":[[12321,5,"2f39904e",465]],"27873305":[[97,10,"e2758e34",377]],"28016193":[[97,8,"a2448e13",246]],"28150174":[[8388641,4,"853a247e",203]],"28240337":[[8225,7,"6175f7d2",302]],"28290705":[[8388641,4,"f75eb6c9",153]],"28400508":[[8388641,8,"e6df693a",508]],"28593363":[[65,5,"016cdbc6",27]],"28677304":[[97,7,"d32c137e",458]],"28776350":[[67108897,2,"588b904b",471]],"28912357":[[8388641,4,"24382ca9",290]],"28981598":[[8388641,9,"a54112c4",335]],"29071332":[[8225,4,"64f670b6",483]],"29085954":[[8388641,1,"92138736",490]],"29095552":[[97,8,"dc0a6f40",204]],"29143726":[[8225,5,"c4aa0748",372]],"29208536":[[8388641,2,"6ee588b7",318]],"29296344":[[67108897,2,"82cf71a2",468]],"29343734":[[97,10,"940aa98f",393]],"29357687":[[67108897,2,"042b16ab",483]],"29357956":[[97,8,"0c423d23",493]],"29455728":[[97,6,"d55ddcd9",161]],"29479265":[[67108897,4,"fed14ef7",441]],"29515122":[[8388641,5,"fff1b293",262]],"29552709":[[8225,6,"c22a8f5b",323]],"29669359":[[8388641,5,"d24ffcca",349]],"29765339":[[8225,7,"3138bc56",317]],"29929832":[[65,5,"a241815a",28]],"29981921":[[8225,5,"50cc16d5",327]],"30010480":[[67108897,3,"a0d44cb9",411]],"30086349":[[97,8,"2952e8a2",368]],"30100551":[[8388641,4,"df446c4d",560]],"30118200":[[67108897,1,"7e17f9b5",421]],"30194529":[[67108897,3,"43b785a0",395]],"30286474":[[67108897,4,"39956872",488]],"30604579":[[8225,10,"6ca7cad7",534]],"30607616":[[8225,3,"35635bc5",565]],"30674956":[[67108897,2,"f90b7cd1",492]],"30691817":[[67108897,1,"d09575dd",192]],"30741334":[[8388641,8,"d7fa0457",302]],"30741503":[[67108897,2,"d471cee2",317]],"30757127":[[97,6,"b9bbfb7c",361]],"30757396":[[8225,8,"a4e75222",264]],"30822527":[[67108897,3,"3f6d81d5",408]],"30864377":[[97,8,"ab736bfd",587]],"31111109":[[97,12,"32c2ea18",438]],"31226177":[[67108897,1,"b8e44503",440]],"31313405":[[67108897,4,"35c27472",549]],"31320433":[[8388641,3,"d537c0a6",363]],"31339260":[[65,3,"fd8a4212",34]],"31385077":[[8225,8,"44414152",241]],"31386180":[[8388641,5,"538bee61",341]],"31437713":[[8388641,4,"e1fd7ee7",251]],"31563350":[[8388641,4,"1aedb9bb",230]],"31632536":[[8225,5,"a5c2d852",335]],"31801517":[[8388641,8,"2e04b10a",634]],"31833038":[[67108897,4,"f23b99a1",493]],"31897444":[[67108897,2,"57b00ea3",344]],"31919988":[[8225,4,"153f546c",462]],"31924889":[[8225,7,"b7ee0163",274]],"32003338":[[8388641,3,"5b8590a0",195]],"32224143":[[8388641,2,"a3b1a0e7",421]],"32302078":[[8388641,6,"9bb099e4",541]],"32355828":[[65,6,"f20cadf0",42]],"32446630":[[8388641,3,"dd4a3899",415]],"32448765":[[67108897,2,"a15331f8",479]],"32485271":[[65,6,"db5f7fc0",26]],"32519092":[[67108865,1,"3d3f9023",26]],"32530043":[[8388641,4,"8df4f980",287]],"32559361":[[8388641,10,"e105981b",474]],"32615065":[[97,12,"6b95043c",619]],"32617464":[[67108897,3,"96f2d93c",449]],"32646477":[[8225,7,"2681ea8c",250]],"32751480":[[65,6,"a1bfbbbc",40]],"32752319":[[97,10,"f40758d9",222]],"32775808":[[97,6,"6cf31b11",412]],"32995007":[[8225,6,"7871f1f9",174]],"32995276":[[67108897,1,"11ffb44b",217]],"33158448":[[8225,7,"f684a2cb",452]],"33198837":[[8225,5,"11e84573",272]],"33236860":[[8225,8,"ef373451",404]],"33413279":[[8225,6,"301700ff",162]],"33541430":[[12321,6,"b09ad5f0",460]],"33574806":[[97,8,"8c8d1c1b",128]],"33652635":[[97,10,"08398e8e",554]],"33691040":[[65,5,"a081aa15",26]],"33698022":[[8225,7,"33e26157",331]],"33776843":[[8388641,9,"8d443492",216]],"33779875":[[8388641,8,"713c3bf6",349]],"33897356":[[67108897,3,"5d61e047",469]],"33909817":[[8388641,1,"d24d5ef9",398]],"33964637":[[97,5,"0745ca34",496]],"33972299":[[8225,6,"9b41cffd",280]],"34031284":[[67108897,3,"7ea76976",502]],"34086406":[[8388641,4,"e5391e30",225]],"34109611":[[8225,4,"f99c4414",140]],"34116027":[[8225,6,"356c649d",204]],"34408491":[[8225,8,"133ee1cb",223]],"34472920":[[67108897,2,"69d2c3b2",142]],"34945480":[[8388641,5,"e70154c4",476]],"34974462":[[67108897,2,"934ae989",524]],"34989413":[[67108897,2,"4471de2a",333]],"35187185":[[97,10,"89b26882",523]],"35306215":[[67108897,2,"0ba1637f",453]],"35606858":[[67108897,2,"111fe8e2",524]],"35752363":[[65,5,"461ce8c4",43]],"35772782":[[8388641,5,"7bf5bdba",396]],"35809262":[[97,6,"6ae51855",230]],"35952884":[[8225,12,"9cdf9e56",434]],"36076683":[[8388641,5,"6edf7ab1",232]],"36256625":[[97,8,"d29c4607",203]],"36407615":[[8225,7,"2005c6ea",206]],"36429703":[[67108897,2,"7d5da1a9",465]],"36757171":[[8388641,4,"fd29f7e5",223]],"36768783":[[67108897,2,"e10d06f3",334]],"36776089":[[8388641,2,"8ea9937a",232]],"36841733":[[97,6,"1ae90b32",410]],"36857073":[[8225,10,"ad641978",398]],"36898537":[[8225,6,"258d7e64",564]],"36953371":[[8225,6,"4f0f7808",333]],"37038993":[[12321,2,"21b96eee",145]],"37057012":[[97,7,"5cc0701c",235]],"37057743":[[8388641,3,"487e79b8",264]],"37129797":[[67108897,2,"a96c70cc",561]],"37164373":[[8388641,4,"ff99d753",388]],"37192109":[[8225,7,"5f5217af",414]],"37261776":[[97,8,"f691f52b",586]],"37279508":[[8388641,4,"60824481",444]],"37337327":[[67108897,2,"5f23d62b",467]],"37354507":[[67108897,2,"35dcc3aa",319]],"37414347":[[67108897,2,"c22f9a26",505]],"37421579":[[65,3,"1f1128fb",31]],"37440988":[[97,12,"09f104e8",447]],"37474917":[[8225,5,"f0645ba1",170]],"37649320":[[8388641,2,"81bd17fb",343]],"37663536":[[97,9,"ffbe7da4",545]],"37675907":[[12321,5,"590dfaac",467]],"37880706":[[67108897,2,"a8216da7",301]],"37910722":[[8225,10,"b84e8c84",432]],"37926346":[[8388641,4,"e5839abb",207]],"37993923":[[8225,6,"b599355b",324]],"38026562":[[8388641,8,"d0280eab",505]],"38030232":[[67108897,4,"63ea4255",501]],"38148100":[[8225,5,"7efb30ff",289]],"38180759":[[8388641,4,"971c61e0",252]],"38250531":[[8388641,5,"d80d7b01",484]],"38273745":[[8388641,4,"b902c618",391]],"38342335":[[67108897,3,"c68864cd",519]],"38354937":[[8225,9,"ff57d109",206]],"38406364":[[67108897,2,"fe6d36e2",200]],"38495396":[[8388641,6,"db72fed4",403]],"38502358":[[67108897,3,"b6c90698",474]],"39030163":[[8388641,8,"27726beb",431]],"39064822":[[67108897,2,"e217049a",488]],"39139935":[[8388641,5,"85fc8ab6",297]],"39272762":[[8388641,8,"8f867d84",513]],"39402797":[[8225,10,"7d681f16",353]],"39475024":[[8225,11,"c856de92",548]],"39477584":[[8225,10,"a0755b55",177]],"39512984":[[97,9,"e60f035c",343]],"39528955":[[67108897,2,"ec28b7d8",430]],"39622156":[[8388641,3,"40856c20",445]],"39752820":[[67108897,2,"e31ea3a8",479]],"39765958":[[8225,8,"ce7fd5ba",209]],"39823987":[[8225,8,"e68e5a01",423]],"39880350":[[67108897,2,"ed219496",194]],"39964797":[[12321,4,"a4c3c668",401]],"39972129":[[8388641,2,"aedce942",410]],"39987164":[[8388641,4,"a1a5b7f9",489]],"39998992":[[67108897,2,"d0c8533c",422]],"40080312":[[97,9,"29ab66f7",555]],"40101111":[[97,10,"f44a4bc4",505]],"40173854":[[65,5,"fc98641b",49]],"40216089":[[67108897,2,"8629ad3a",394]],"40390147":[[8388641,4,"6af96dd9",283]],"40391316":[[97,5,"7c0b1f76",102]],"40418351":[[97,8,"29f0ebfc",388]],"40424929":[[8388641,3,"a4849fc9",201]],"40509732":[[8225,7,"72f85cb7",402]],"40529384":[[8225,7,"8280764e",362]],"40636712":[[97,8,"f8ed2d22",376]],"40669071":[[67108897,3,"5816adf0",387]],"40854197":[[97,8,"eba3cb74",315]],"40908371":[[8225,9,"4ed7cacc",339]],"41147577":[[8388641,7,"b42b7314",381]],"41209827":[[97,8,"5b5234bb",510]],"41232647":[[97,9,"3a84f736",429]],"41248270":[[67108865,3,"88d64ee1",10]],"41302052":[[67108897,4,"c52f9bd2",344]],"41309158":[[8388641,4,"cc16a551",377]],"41375811":[[8388641,4,"a02fd1ae",512]],"41436536":[[97,6,"8ae0fe09",165]],"41462083":[[65,7,"079b6acf",29]],"41463181":[[67108897,3,"23daee61",417]],"41517789":[[8225,11,"b21b8a74",313]],"41517968":[[97,6,"eca1de2a",333]],"41544074":[[65,4,"b4c59bf6",43]],"41578483":[[97,1,"adabbfcf",423]],"41659072":[[8225,8,"8826d3eb",458]],"41685633":[[97,10,"86591dd9",478]],"41721210":[[97,8,"9ef7fff4",243]],"41999284":[[67108897,1,"9d558752",326]],"42110604":[[8225,5,"fc91dd51",341]],"42160203":[[8388641,4,"00b1b67d",557]],"42216237":[[8225,8,"7969b26f",259]],"42230449":[[8388641,1,"129c9e1b",258]],"42291297":[[8225,8,"b3d54b40",494]],"42421606":[[8388641,4,"2de10aba",359]],"42566602":[[12321,6,"5ef37ef5",272]],"42589641":[[8388641,4,"1367e885",481]],"42632209":[[8225,12,"47a1b831",500]],"42717221":[[97,7,"9bd28452",780]],"42752141":[[8388641,4,"070eaf72",188]],"42810973":[[8225,7,"09e0ec69",202]],"43047672":[[8388641,12,"9f97bb00",408]],"43202238":[[8225,7,"a54ea1d8",450]],"43228023":[[97,12,"cecbeb44",461]],"43366227":[[8225,7,"01d1e2ff",404]],"43378048":[[97,12,"2a971fbb",298]],"43385557":[[8225,5,"aafa8533",135]],"43387895":[[97,8,"24501eed",510]],"43490025":[[8388641,1,"5e97a070",482]],"43735670":[[67108897,1,"35d842ef",321]],"43886072":[[67108897,2,"0b815a87",439]],"43892408":[[97,7,"8e14b9e8",263]],"43925870":[[8225,7,"17c4c236",225]],"43932460":[[8225,7,"df2ed0c1",280]],"44035031":[[8225,6,"6e490107",336]],"44097050":[[67108897,3,"aa156bed",472]],"44155002":[[8225,4,"9a066352",200]],"44311445":[[8388641,5,"2e2feacc",642]],"44373896":[[97,8,"f8405030",245]],"44405066":[[8388641,7,"dc492041",369]],"44505297":[[8388641,6,"d9007548",349]],"44508094":[[8225,8,"030566a9",398]],"44509529":[[97,5,"ec6d74fe",435]],"44852429":[[8225,8,"ffbdcd22",406]],"45002991":[[67108897,3,"fea83197",374]],"45014450":[[16777313,10,"af0310bf",831]],"45037489":[[8225,8,"5289fa7e",201]],"45170821":[[97,8,"adba342c",249]],"45215453":[[8225,7,"a266a6ab",171]],"45231177":[[65,5,"e32521db",54]],"45298492":[[8225,5,"9e40393a",205]],"45349196":[[97,9,"61bfb1fe",517]],"45379225":[[8225,7,"877c04c8",147]],"45462149":[[67108897,2,"f727372f",209]],"45500495":[[8225,6,"ed4991da",171]],"45533023":[[8388641,5,"b6243d25",428]],"45627618":[[25165857,7,"1fce1c4c",836]],"45742626":[[8388641,6,"4f988733",320]],"45815891":[[8193,7,"0c4a9a74",31]],"45819647":[[67108897,3,"8f8f102d",491]],"46132282":[[8225,6,"7223cae3",170]],"46195773":[[8225,6,"3d52a899",264]],"46241344":[[67108897,2,"f5f4f962",486]],"46354113":[[97,4,"5f26a745",329]],"46696593":[[65,6,"311c4c5c",31]],"46724542":[[67108897,2,"422016c5",477]],"46759931":[[97,8,"5c2655aa",240]],"46772449":[[8388641,4,"56ceadce",314]],"46871387":[[8388641,4,"c00116d0",273]],"46895036":[[8388641,1,"9740fb91",354]],"46935289":[[67108897,2,"6cf9dc10",554]],"46947713":[[67108897,3,"a009c48d",462]],"47017574":[[8388641,10,"1bdfb9b8",459]],"47158777":[[67108897,2,"7be4d49c",500]],"47349116":[[8388641,4,"75400c1d",475]],"47363932":[[67108897,2,"250b7ac1",417]],"47387961":[[8388641,4,"58d30068",356]],"47395382":[[8225,5,"0a077ac8",126]],"47421985":[[8225,6,"f9ed0e85",202]],"47506081":[[8388641,3,"41565e11",189]],"47579719":[[8388641,3,"ec23262f",157]],"47611119":[[97,5,"b5dd8d82",385]],"47674738":[[8225,6,"cff86fc5",454]],"47737087":[[97,6,"cc290dfb",242]],"47805931":[[8388641,3,"c33d37f7",136]],"47910940":[[67108897,4,"9a952c8c",428]],"47946130":[[67108897,4,"1ad63326",530]],"48009503":[[8388641,4,"a4870c56",238]],"48063985":[[97,6,"75879e76",634]],"48068378":[[67108897,1,"b07260e3",324]],"48156348":[[97,6,"783c94d5",489]],"48370501":[[8225,7,"7625fa9e",194]],"48424886":[[97,7,"a9599268",473]],"48589580":[[67108897,3,"b09f3111",584]],"48608796":[[8388641,1,"031b7bb9",436]],"48658295":[[97,8,"c61491ff",536]],"48736598":[[67108897,3,"224697b5",443]],"48739166":[[8388641,4,"bf7b78d3",394]],"48791583":[[65,8,"44354eef",40]],"48815792":[[67108897,2,"34284475",492]],"48891960":[[8225,10,"7853f6f5",452]],"48905153":[[8388641,4,"c81f58b7",404]],"48928529":[[8388641,1,"4fed764a",278]],"48995978":[[8388641,8,"9840d83e",310]],"48996569":[[97,7,"db92ccdb",350]],"49032236":[[8388641,10,"bc296f91",222]],"49105782":[[67108897,3,"6fd32ee4",256]],"49121795":[[8388641,4,"6213cbc2",418]],"49195710":[[8388641,3,"59d22e9c",325]],"49202162":[[67108897,3,"21ae1637",455]],"49202331":[[8388641,11,"f6d553e9",426]],"49221191":[[8388641,4,"fc67f08d",369]],"49352945":[[97,9,"73a17414",461]],"49389523":[[8225,8,"75f23bbe",232]],"49456901":[[8388641,5,"49663368",462]],"49513164":[[97,5,"94103483",157]],"49597193":[[97,6,"034ad87e",339]],"49678559":[[8388641,4,"b8c62252",342]],"49725936":[[67108897,3,"7e39bacf",495]],"49820233":[[97,8,"ecb06a1f",440]],"49847524":[[67108897,2,"3f84d841",108]],"49868263":[[97,6,"c68c9935",364]],"50065971":[[8225,7,"cfbaf7ab",511]],"50091196":[[12321,2,"1420e3fb",245]],"50237654":[[97,8,"7f308b3c",427]],"50260683":[[8388641,4,"ba808556",384]],"50277355":[[67108897,2,"eb549efd",488]],"50278554":[[8225,9,"27e5877b",378]],"50282757":[[97,6,"3e9b61a6",305]],"50321796":[[8225,6,"62658660",255]],"50449881":[[8388641,5,"55ba8360",253]],"50588353":[[67108897,2,"118d7e0c",472]],"50608164":[[97,8,"422f54e6",411]],"50669347":[[67108897,2,"3ce5ebe0",489]],"50750868":[[67108897,3,"07c1b7ba",482]],"50756327":[[67108897,2,"bd48ea83",410]],"50789693":[[8388641,2,"68c4805e",399]],"50793215":[[12321,7,"46ffbb37",497]],"50907446":[[97,6,"f2e702e8",418]],"50954680":[[8225,8,"986c8e8d",507]],"51011872":[[67108897,2,"c251b2ad",388]],"51447164":[[8225,10,"798a0e52",504]],"51476410":[[67108897,2,"82d4715b",418]],"51497409":[[8388641,3,"d73362c9",503]],"51543904":[[8388641,10,"80c120dd",574]],"51570882":[[97,10,"903061a0",495]],"51735257":[[8388641,4,"49d12e17",314]],"51777272":[[97,7,"c1ba7f60",424]],"51788412":[[97,10,"bffabfc8",376]],"51828629":[[65,5,"ca31ed50",55]],"51960178":[[8388641,4,"544cca28",154]],"52031567":[[97,6,"f98a8bac",123]],"52145422":[[8225,8,"1cc2fabc",466]],"52323874":[[8388641,3,"a816ec97",294]],"52352005":[[8225,9,"be3e876a",122]],"52558805":[[8388641,3,"bd4d1f80",283]],"52615248":[[67108897,2,"04b22a9c",315]],"52639377":[[8225,4,"3cc538ed",217]],"52653092":[[8388641,1,"d92448b3",614]],"52687916":[[8225,9,"2fbcec6c",186]],"52698008":[[67108897,2,"da2e0aaf",457]],"52709508":[[8225,7,"84505c1c",501]],"52711246":[[8225,7,"ebe0e42f",459]],"53244294":[[8388641,4,"7b7e5781",459]],"53262004":[[97,7,"43cc9156",565]],"53315891":[[97,10,"df810237",625]],"53325667":[[8225,5,"8afe09ac",331]],"53334641":[[8388641,4,"7a16ce78",466]],"53389254":[[8225,5,"2a7e5b7c",569]],"53413628":[[67108897,2,"4c312209",169]],"53451824":[[8225,7,"cd139c2f",379]],"53539634":[[65,6,"bc1f893b",38]],"53701457":[[8388641,7,"b5603420",341]],"53714009":[[8225,6,"afc75134",184]],"53950487":[[8225,6,"f4165d2a",477]],"53981499":[[8225,6,"75669bfc",177]],"54048462":[[8225,8,"66762015",101]],"54082269":[[8225,10,"0b378fee",442]],"54178659":[[67108897,3,"ed96dec0",595]],"54191698":[[8388641,2,"87c69dc9",507]],"54358015":[[8388641,4,"1c2ab2db",280]],"54366836":[[8388641,1,"693008e6",444]],"54401832":[[65,9,"b14cc853",56]],"54541900":[[65,4,"b305269f",31]],"54622031":[[65,6,"bdc7ac8a",34]],"54702678":[[97,12,"9236c7b9",368]],"54719828":[[8388641,4,"5ce27110",275]],"54752875":[[65,7,"901fe2a2",35]],"54757758":[[97,4,"14ab9ea7",295]],"55067058":[[8388641,5,"9d9dd232",203]],"55171412":[[97,7,"d8590ed0",342]],"55285840":[[8388641,4,"d6f8f79d",502]],"55470553":[[8388641,4,"99504845",408]],"55615891":[[97,8,"37ad489b",160]],"55727845":[[8388641,2,"3568f621",263]],"55863245":[[12321,3,"984cb34f",204]],"55888045":[[8388641,5,"8828e4cb",316]],"55935416":[[8388641,1,"0497e495",142]],"56051086":[[8388641,2,"e8426489",468]],"56292140":[[8388641,3,"7e2bac2a",316]],"56337500":[[8388641,3,"992bb0ab",578]],"56413937":[[65,6,"c59131e4",39]],"56532353":[[97,12,"2ef872ef",612]],"56638325":[[8388641,4,"e9486fd9",379]],"56655675":[[97,10,"f5747e8d",522]],"56768355":[[8225,9,"16abc74e",285]],"56832966":[[8388641,5,"62259052",572]],"56840427":[[8388641,4,"26dd1e7b",402]],"56907389":[[65,5,"c799fca6",45]],"56910167":[[8388641,10,"6d60b9ae",114]],"57031794":[[8388641,5,"6656e226",346]],"57043117":[[8388641,3,"2fc4a9d1",303]],"57282724":[[67108897,3,"cf9529d0",589]],"57288064":[[8225,6,"6d941bc4",483]],"57314798":[[8388641,1,"31adadfa",683]],"57450198":[[8388641,7,"a25ac6f6",409]],"57477163":[[97,5,"705f10a6",448]],"57594700":[[97,6,"2e529805",238]],"57707471":[[8388641,6,"96976d4f",435]],"58004362":[[67108897,2,"52bc14a2",425]],"58058134":[[8388641,1,"2bf1ce98",273]],"58069384":[[8388641,5,"da2d509b",470]],"58147549":[[97,6,"dcfb1535",94]],"58293343":[[97,8,"883fbf5a",291]],"58332301":[[97,8,"fbac8382",374]],"58468105":[[97,10,"e5919829",508]],"58481572":[[97,6,"4b7654fd",283]],"58504745":[[8388641,4,"64972b7f",339]],"58528964":[[65,3,"058ac2a8",32]],"58600555":[[8388641,5,"beb623d1",641]],"58601383":[[97,10,"24ccd369",148]],"58672736":[[8225,8,"f28a9e31",399]],"58699500":[[67108897,2,"8d513eec",511]],"58712976":[[8388641,4,"4dbd10ff",258]],"58811192":[[67108897,2,"7f883da2",531]],"58820923":[[8388641,9,"a39fddef",558]],"58859575":[[97,6,"58898c8e",271]],"58901502":[[8225,3,"0de2e34b",368]],"59036972":[[65,4,"ab64a540",34]],"59071624":[[8388641,4,"f4996c68",503]],"59123194":[[8225,8,"66492ef4",375]],"59170782":[[8388641,3,"5b4e4ecf",487]],"59208943":[[8388641,4,"4864b36b",386]],"59255742":[[97,10,"26461aac",508]],"59479050":[[8388641,3,"a010b41a",326]],"59531356":[[97,6,"b6bf4846",467]],"59537380":[[67108897,2,"e4a2bbb3",404]],"59627393":[[8388641,4,"01a835cf",416]],"59642500":[[97,8,"fa5ddca4",388]],"59644128":[[67108897,2,"3e60b2d9",372]],"59771339":[[8225,7,"67a1f040",316]],"59822133":[[8225,9,"df82cffd",502]],"59843383":[[8225,10,"7ba4e737",487]],"59859086":[[67108897,2,"5a376a5f",279]],"59934749":[[67108897,2,"d3e3af38",526]],"59969392":[[8225,6,"f1242cd9",119]],"60025883":[[67108897,4,"d875e051",673]],"60181553":[[8388641,1,"6d496427",188]],"60195675":[[8388641,7,"af006a0d",404]],"60279710":[[67108897,3,"1d9b605b",508]],"60292055":[[67108897,2,"c9cda639",375]],"60303245":[[67108897,1,"464d311f",483]],"60493189":[[97,8,"260c1b7d",266]],"60634565":[[8225,6,"a056d7b9",206]],"60645181":[[8388641,4,"cbca0fd6",171]],"60800381":[[8225,5,"04b93612",165]],"60992105":[[8225,8,"0073fa47",235]],"60992364":[[8388641,5,"520c5f04",470]],"61204971":[[97,6,"60d256b8",222]],"61248471":[[8388641,6,"706a5810",477]],"61307542":[[8388641,2,"f22e125c",506]],"61344030":[[8388641,4,"5a28f8cb",332]],"61399402":[[8388641,4,"2bfa937a",504]],"61665245":[[67108897,3,"e6b8a45f",552]],"61668670":[[67108897,2,"0b87d7e5",470]],"61888819":[[67108897,2,"186a0a21",553]],"62000467":[[67108897,2,"39177c52",458]],"62070231":[[8388641,5,"df598dbb",208]],"62111090":[[97,7,"8ff7c2aa",475]],"62242678":[[8225,12,"0ab98cee",573]],"62517849":[[8388641,4,"d97b6781",514]],"62541668":[[8388641,12,"69860a92",626]],"62560742":[[8225,2,"b1012262",260]],"62624486":[[97,8,"9e6a73f9",197]],"62709239":[[8388641,3,"b5c87178",416]],"62873545":[[97,12,"3f204560",156]],"63101919":[[8225,6,"20f51b49",490]],"63288573":[[67108897,1,"2b70f9e1",254]],"63364266":[[8225,5,"d4e7085f",321]],"63410069":[[12321,6,"7ec5a348",321]],"63422098":[[8225,9,"2e55253f",148]],"63465535":[[8225,6,"82c8198c",426]],"63504681":[[8388641,4,"dda53992",519]],"63519819":[[97,1,"bd921ece",361]],"63533837":[[8225,7,"c03cd5d0",447]],"63612442":[[8225,7,"4ac42ed5",323]],"63731062":[[8225,7,"dbd98407",437]],"63746411":[[8388641,4,"5a66a35e",320]],"63767246":[[8388641,8,"953cb386",550]],"63813056":[[67108897,3,"496f5873",220]],"64245689":[[8388641,3,"51e7b2af",285]],"64332231":[[8388641,8,"84244306",288]],"64414267":[[8388641,4,"d0816b28",607]],"64454614":[[67108897,3,"b3f04491",509]],"64463828":[[97,8,"7e3dc8ae",124]],"64514892":[[67108897,2,"ab22791f",404]],"64554883":[[8388641,6,"9af5dab2",261]],"64599569":[[97,9,"615741b5",406]],"64635042":[[8225,6,"17b35202",444]],"64655485":[[97,7,"a78bb69f",328]],"64689404":[[8388641,6,"5a1e63a2",263]],"64880894":[[8225,6,"a0ec8538",247]],"65170459":[[67108897,2,"106a48b8",304]],"65172015":[[97,10,"bec676ba",567]],"65285459":[[67108897,3,"7965cecb",297]],"65301952":[[8388641,4,"5e0093e0",310]],"65305468":[[8388641,1,"e2918e45",498]],"65330383":[[67108897,4,"0235c629",432]],"65536818":[[12321,5,"ad337ae7",440]],"65563871":[[67108897,1,"0a26eac0",237]],"65676461":[[8388641,4,"02e1dade",386]],"65741786":[[67108897,2,"60b5a7f4",359]],"65749035":[[8225,7,"b4ec761f",168]],"65884091":[[8388641,4,"ea8ef8d9",163]],"65961683":[[8225,5,"a887ba86",357]],"66011101":[[8388641,4,"2d5108d3",464]],"66015185":[[67108897,2,"a4e59a78",271]],"66023650":[[67108897,3,"226e46a7",509]],"66141736":[[8225,6,"2a0cfa7d",453]],"66165755":[[8225,8,"5f22a324",332]],"66235877":[[97,5,"67329864",314]],"66393507":[[67108897,2,"80b9d0b3",460]],"66403530":[[67108897,4,"591f3700",416]],"66506689":[[8388641,4,"05ea6ca2",226]],"66523544":[[8388641,10,"726a7e2a",213]],"66547759":[[8388641,8,"9531db64",386]],"66698383":[[8225,9,"8bbae8f4",293]],"66736884":[[67108897,2,"4be3bdcf",605]],"66818682":[[8225,6,"ca837dbd",237]],"66863374":[[67108897,2,"cde913c0",501]],"66870733":[[67108897,2,"06c549a0",512]],"66889139":[[65,7,"7f9b388c",44]],"66970002":[[8388641,5,"8f7faa9d",484]],"66976526":[[8225,8,"783c379d",270]],"67030233":[[8225,10,"677e82cd",561]],"67073561":[[67108897,2,"78689530",196]],"67098114":[[8225,10,"3c338360",515]],"67173574":[[8388641,5,"150f9285",489]],"67231737":[[67108897,2,"6e97a05f",422]],"67508932":[[8225,10,"4563af4f",579]],"67556500":[[12321,4,"d879be0d",317]],"67598234":[[67108865,3,"6084d839",11]],"67647362":[[67108897,2,"f3fade00",399]],"67680512":[[67108897,2,"bc91e259",589]],"67712104":[[67108897,2,"2c85482d",498]],"67865534":[[25165857,4,"2623f0b2",694]],"67904682":[[8225,8,"091bfbfd",350]],"67926903":[[8388641,7,"026b586a",569]],"67985943":[[97,7,"3e60579b",193]],"68084557":[[8225,7,"3468bf34",321]],"68124775":[[8225,6,"c52992c0",141]],"68295149":[[67108897,4,"5d776685",559]],"68319538":[[8225,5,"eb85a38a",380]],"68396121":[[8388641,9,"47c118e0",445]],"68431965":[[12321,7,"b51aca65",581]],"68507541":[[97,7,"b4c85989",438]],"68597372":[[8388641,4,"66faa61d",335]],"68618157":[[8388641,4,"f4f969a9",403]],"68745629":[[97,8,"9ee24267",212]],"68836428":[[8388641,3,"0ee4fc2e",302]],"68934651":[[67108897,5,"83cc3417",541]],"68987122":[[67108897,4,"f38c2b8f",449]],"69031175":[[8225,7,"2c68e664",425]],"69058960":[[8388641,1,"789bf8fc",536]],"69069911":[[8388641,4,"38fc4029",208]],"69073023":[[67108897,3,"f5d00e2f",475]],"69121954":[[67108897,2,"6313fd83",479]],"69170557":[[8388641,9,"9f13fa80",403]],"69394324":[[97,10,"ed904d9f",504]],"69461394":[[8225,9,"8679e3c8",173]],"69514125":[[8225,8,"dedf92e6",252]],"69610924":[[8388641,3,"9453f090",140]],"69757518":[[8388641,6,"e37c9452",412]],"69840739":[[8388641,5,"4ca412f0",480]],"69946549":[[97,8,"770255da",440]],"70252926":[[8225,7,"e8b0a0c7",448]],"70369116":[[67108897,2,"ffcc99cf",433]],"70583986":[[8225,6,"d904b733",331]],"70681994":[[65,3,"512081ce",36]],"70771599":[[8225,8,"5a02edbc",454]],"70780151":[[8225,8,"b9582bc0",328]],"70875686":[[67108897,4,"4141cbdd",451]],"70902743":[[8225,8,"dcbaeffe",379]],"70913714":[[8225,4,"d740604a",408]],"71068247":[[8388641,3,"448ef9ef",219]],"71095768":[[67108897,2,"b49b4045",578]],"71166481":[[8388641,3,"8ac1df31",501]],"71384012":[[67108897,2,"9a7b4bf2",306]],"71594310":[[8388609,4,"9908807a",18]],"71612253":[[8388641,5,"7ec0cde8",592]],"71616908":[[97,7,"88866ee7",193]],"71628381":[[97,7,"1a47c5f5",295]],"71791814":[[67108897,1,"66cb4c6c",554]],"71921856":[[8388641,4,"45e38a2b",457]],"72006609":[[67108897,2,"19ea8d53",455]],"72167543":[[8388641,4,"b09da763",414]],"72218246":[[67108897,2,"30aff786",509]],"72228247":[[67108897,1,"5fab7b04",398]],"72330894":[[67108897,3,"349b545b",553]],"72336818":[[67108897,2,"46c251f1",125]],"72378329":[[97,8,"2c00e49f",401]],"72402069":[[16785441,10,"88938b58",860]],"72529749":[[67108897,3,"42c7678f",288]],"72664875":[[97,10,"0dd5c7c6",493]],"72813401":[[67108897,2,"0acce281",592]],"72869010":[[65,6,"359b81ff",53]],"72896720":[[8225,8,"7fc8e6bb",293]],"72926163":[[97,7,"7845ba59",318]],"72959823":[[97,5,"bb929c8c",130]],"73079836":[[8225,6,"5fa219d0",459]],"73285669":[[97,5,"41b25523",173]],"73289035":[[8388641,4,"5682254d",454]],"73309655":[[67108897,2,"298d90ad",495]],"73341839":[[67108897,2,"0d3ca68b",343]],"73347079":[[8388641,4,"af230275",223]],"73445448":[[8388641,8,"1c2f5a5b",327]],"73452089":[[97,8,"0f635f5c",337]],"73483491":[[8225,8,"a759e859",224]],"73539069":[[67108897,1,"06dc21fe",371]],"73580471":[[8225,7,"7e96053b",338]],"73639099":[[67108897,1,"81f68e86",459]],"73659078":[[8388641,4,"30f539a2",284]],"73887236":[[8388641,4,"434f8f35",311]],"73964868":[[8388641,5,"0347e51a",161]],"74009824":[[97,6,"3c455348",384]],"74157028":[[97,8,"7c89907e",171]],"74163487":[[67108897,2,"9d98107e",441]],"74168099":[[8225,6,"f6b8b32a",249]],"74294676":[[8388641,4,"0491769c",235]],"74371660":[[8388641,7,"2c205695",336]],"74393852":[[8388641,4,"a7aa22a8",641]],"74416224":[[8388641,3,"a79bf1fa",176]],"74506079":[[97,10,"27e3a159",470]],"74583607":[[97,6,"c6989208",472]],"74586817":[[8225,8,"839a3fd7",459]],"74593218":[[8388641,4,"4c31b926",232]],"74703140":[[65,6,"aa501c3b",32]],"74711057":[[97,8,"9d21bfcb",250]],"74752631":[[67108897,2,"b71b9c3f",475]],"74822425":[[97,10,"2ce9efcb",482]],"74860293":[[8225,8,"1fb9e05e",221]],"74892653":[[8225,10,"c6b2326d",677]],"74937659":[[67108897,2,"ed84e9d2",519]],"74974229":[[67108897,2,"635f0da1",467]],"74997493":[[67108897,4,"861436e1",462]],"75119040":[[67108897,3,"a26835c0",347]],"75147529":[[67108897,2,"186955b3",391]],"75253697":[[8388641,6,"277b4ff2",268]],"75286621":[[97,9,"bc5a45e9",270]],"75326861":[[8225,7,"bcdd4f1b",321]],"75367227":[[8388641,3,"c4197a35",477]],"75380687":[[97,8,"99ee37ea",408]],"75433814":[[8388641,8,"67f95c95",394]],"75452921":[[67108897,2,"859c88d7",398]],"75574498":[[8388641,4,"daa52dd1",497]],"75620895":[[8388641,4,"bc936147",264]],"75676192":[[8225,9,"5f703e50",405]],"75779210":[[8225,8,"d8316797",263]],"75797046":[[8388641,4,"7b6feb7f",199]],"75840616":[[8388641,4,"bccf6d17",298]],"75906310":[[97,10,"3350b384",518]],"75923050":[[97,6,"8f96b592",361]],"75988594":[[8225,5,"be678df7",376]],"75991898":[[8225,5,"fe2a4af5",171]],"76067258":[[8388641,4,"80289e9a",406]],"76145142":[[67108897,3,"db270aa8",394]],"76232522":[[67108897,2,"5bb74121",269]],"76263644":[[97,10,"bbb6838f",524]],"76359406":[[8225,5,"582c4d80",338]],"76372778":[[8388641,4,"643311bb",229]],"76419637":[[8388641,4,"794e79e4",423]],"76471944":[[8225,8,"fe4d3835",384]],"76547525":[[8225,6,"65e57883",320]],"76589815":[[8388641,3,"1e93009b",394]],"76614340":[[97,6,"9829ca96",361]],"76685519":[[67108897,2,"09d8bfb1",396]],"76774528":[[8225,8,"c77d619c",298]],"76815942":[[97,1,"bd5e2525",441]],"76891401":[[8225,5,"43a7b999",179]],"76913983":[[8225,6,"f06682ed",175]],"77058170":[[67108897,2,"e7ae13a6",246]],"77075360":[[8225,5,"236f9575",566]],"77092311":[[8225,5,"c06e999a",552]],"77102944":[[67108897,1,"18773406",517]],"77205367":[[8388641,3,"a42a9745",549]],"77307161":[[67108897,1,"fd1b471f",339]],"77334267":[[8388641,5,"a368c31e",127]],"77506119":[[8225,5,"1cee64b0",303]],"77610772":[[67108897,2,"bbf511ed",401]],"77631175":[[8388641,4,"eda97b9a",210]],"77637979":[[67108865,2,"b0b4ca3c",10]],"77693536":[[97,1,"df88834b",467]],"77799846":[[8388641,8,"dbb20f0a",428]],"77967790":[[67108897,3,"525b1249",618]],"78084378":[[97,5,"43cb25b0",385]],"78144171":[[8388641,7,"968dd225",408]],"78156759":[[8388641,3,"0a5662d7",238]],"78225596":[[67108897,2,"439c8a59",534]],"78229193":[[8225,6,"e40ecb17",395]],"78437364":[[67108897,3,"5a89ea28",205]],"78512663":[[97,9,"e7c9d285",448]],"78625448":[[8388641,1,"129c9e1b",258]],"78734254":[[97,4,"f6c75d68",375]],"78876707":[[8388641,4,"e76852e8",555]],"78917791":[[67108897,2,"11fbb796",434]],"79016563":[[67108897,2,"0b0ca1d3",443]],"79130389":[[67108897,2,"a321ee99",444]],"79206925":[[97,7,"3831f4cc",498]],"79229522":[[97,8,"f93272aa",279]],"79266769":[[67108897,4,"022d576f",468]],"79559912":[[8388641,6,"0f941520",469]],"79606837":[[8225,4,"fbd497ba",370]],"79656239":[[8225,6,"ae05f1b8",443]],"79747096":[[8388641,2,"1611f879",475]],"79864860":[[97,9,"dd627a11",642]],"80032567":[[8225,7,"1b8c7f5c",193]],"80071763":[[97,5,"c5e215c0",315]],"80108118":[[8225,7,"258f627f",198]],"80117527":[[8388641,7,"f1211ecf",210]],"80159717":[[8225,7,"c7a9a40a",219]],"80321197":[[8225,8,"3f6cb1e4",220]],"80516007":[[65,4,"9387ffa6",34]],"80532587":[[97,4,"07268850",350]],"80666118":[[8225,8,"dba687f4",328]],"80696379":[[8225,7,"cef9eca7",358]],"80727036":[[65,5,"31ebcefa",51]],"80764541":[[8388641,4,"7642a90a",202]],"80773359":[[8225,12,"7534b236",538]],"80796456":[[8388641,4,"ceee0f5a",307]],"80889750":[[97,8,"e8bfc75a",341]],"80896940":[[16785441,10,"6caea4c7",897]],"80949182":[[8225,8,"27a8a110",578]],"81003500":[[97,6,"aa8dedc2",247]],"81020646":[[8225,8,"1dbeaab3",209]],"81122844":[[8388641,3,"fca0a015",358]],"81197327":[[97,5,"e241b324",205]],"81330115":[[8388641,3,"7f3286e0",199]],"81566151":[[97,7,"0cd60b4a",319]],"81612598":[[65,5,"27be8657",55]],"81846453":[[12321,3,"e669713f",334]],"81927732":[[8388641,6,"97034375",562]],"81983656":[[8225,7,"4b53bd01",549]],"81997228":[[97,10,"920c69a2",473]],"82044279":[[8225,7,"29782dd7",528]],"82308875":[[8388641,7,"1b3f8537",412]],"82315403":[[97,10,"59a32141",632]],"82566662":[[67108897,3,"57abb650",439]],"82633039":[[8388641,4,"0fe1caed",357]],"82697249":[[8388641,4,"42015f59",357]],"82734805":[[97,11,"6d4b7bf8",482]],"82944432":[[8388641,4,"86c673a7",199]],"82956492":[[97,7,"d3a5fba3",98]],"83121692":[[97,8,"aa0778b3",273]],"83152482":[[67108897,2,"3f1d4497",550]],"83283063":[[8225,8,"16976398",502]],"83519853":[[8225,5,"b3b81890",409]],"83531441":[[8388641,3,"91fdcc92",470]],"83743222":[[97,4,"3af55fbc",483]],"83755611":[[8225,8,"e58c27a3",434]],"83810690":[[8225,5,"5cae9860",153]],"83866861":[[97,8,"8e896ca2",508]],"83994433":[[8225,8,"dffddb04",177]],"84013237":[[8388641,4,"7168b640",199]],"84025439":[[8388641,12,"68e54f94",544]],"84040113":[[8225,6,"703b8ad3",467]],"84058253":[[97,5,"ece378ee",459]],"84121193":[[67108897,2,"7c7d7c25",487]],"84124261":[[8388641,1,"8c32c0ab",229]],"84224627":[[8388641,2,"e8dd669d",321]],"84243274":[[97,8,"171401a7",391]],"84271823":[[67108897,2,"924cb35e",424]],"84305651":[[8225,8,"4de0d8f3",462]],"84401683":[[8388641,3,"a997f0b1",356]],"84417082":[[8388641,4,"3edcc1d8",243]],"84433295":[[97,12,"ae1b93f7",305]],"84569886":[[16777313,10,"13e010d9",806]],"84664085":[[8225,10,"f09102e8",498]],"84687358":[[97,8,"dc8a2861",342]],"84766279":[[8225,5,"85a5ade5",208]],"84988419":[[97,6,"f72bc8f1",419]],"85004150":[[8388641,7,"1a994b58",572]],"85115440":[[8388641,4,"7c3debe9",525]],"85121942":[[8388641,5,"0fda1774",580]],"85216896":[[67108897,3,"e298a12a",578]],"85243784":[[67108897,1,"a95a5e73",376]],"85252081":[[8388641,3,"fd98df1a",409]],"85289965":[[67108897,4,"f3d70bad",562]],"85507811":[[97,7,"edbad590",566]],"85528209":[[8225,9,"47691c7e",298]],"85545073":[[97,6,"d397ff56",241]],"85551711":[[8388641,7,"b3fe4e21",488]],"85684223":[[97,5,"9abe2892",427]],"85692042":[[8388641,4,"baa5d999",464]],"85696777":[[67108897,2,"aeef2487",498]],"85908279":[[97,6,"e08435e8",256]],"85909450":[[8388641,4,"a6731dc7",454]],"86066372":[[67108897,4,"5ecd75bd",508]],"86099788":[[97,7,"04b55ab5",143]],"86137485":[[8225,5,"967dcbb3",257]],"86148577":[[67108897,1,"609f20d0",361]],"86164529":[[65,6,"bebe9780",52]],"86165817":[[97,8,"8f6f7f66",493]],"86221741":[[8388641,10,"34fb3e06",509]],"86238081":[[25165857,7,"b26a0d21",765]],"86240887":[[97,8,"74e291f5",404]],"86274272":[[97,6,"655ef2b3",560]],"86331741":[[8388641,4,"11464977",501]],"86346643":[[97,10,"87680564",478]],"86520461":[[97,4,"825a3e20",332]],"86532744":[[8388641,4,"bf2843ef",523]],"86676862":[[97,8,"ff726d08",272]],"86750474":[[67108897,3,"840543e9",410]],"86805855":[[97,6,"c08639ab",190]],"86848580":[[8388641,4,"fb1dbd92",340]],"86926989":[[67108897,3,"71774276",374]],"86938484":[[67108897,2,"4eb99344",381]],"86943389":[[8225,4,"479b1d22",466]],"87054946":[[67108897,3,"f951b5b7",475]],"87116928":[[97,10,"1559abaa",307]],"87182127":[[97,8,"8f4dbc5c",364]],"87188910":[[8225,9,"b9649e84",381]],"87259077":[[8225,7,"7fdea812",198]],"87327776":[[8388641,3,"2d57631e",469]],"87460579":[[8225,10,"517cd42f",662]],"87751584":[[97,8,"45bdd4fb",172]],"87871125":[[67108897,2,"83636174",676]],"87911394":[[8388641,5,"1488f73e",492]],"88000953":[[67108897,4,"1dafc200",318]],"88021907":[[8388641,4,"7ec4b9c5",595]],"88033975":[[8225,5,"bc7b6eae",156]],"88093706":[[67108897,2,"2c36d832",664]],"88120966":[[8388641,8,"24329ed8",273]],"88177324":[[8388641,8,"d80d8b00",482]],"88305705":[[97,8,"239d39cd",478]],"88406570":[[67108897,4,"86c14689",518]],"88581108":[[8388641,9,"30699cb2",432]],"88643579":[[8225,8,"449c46dd",263]],"88722973":[[8388641,4,"c48596b4",341]],"88753594":[[97,9,"2d9a05fa",450]],"88754763":[[8388641,9,"018f3b8c",291]],"88820235":[[97,8,"ea420256",246]],"88942504":[[8388641,3,"982580c1",190]],"89112729":[[65,5,"cd034f2c",39]],"89194103":[[8225,4,"b7ddd554",234]],"89238128":[[67108897,3,"4529375b",406]],"89310929":[[8225,7,"dae0b276",215]],"89474727":[[8225,10,"308f768d",413]],"89516305":[[8388641,8,"e909fadb",407]],"89544521":[[8225,10,"c4befeab",422]],"89642993":[[8388641,1,"cc705ee3",291]],"89856523":[[8225,8,"e5d91829",258]],"89870349":[[97,6,"e6e0bdd1",295]],"89907227":[[8225,10,"0171541e",512]],"90036274":[[16785441,7,"1f9d8c55",765]],"90050480":[[97,11,"69c755f8",653]],"90098780":[[8388641,3,"5684f1f5",359]],"90126061":[[8388641,5,"828b91f4",388]],"90140980":[[97,6,"04903158",135]],"90162951":[[8388641,10,"118d10bf",404]],"90207654":[[67108897,1,"37614090",610]],"90512490":[[67108897,2,"956721ff",292]],"90555947":[[97,10,"a8cd9336",261]],"90579153":[[97,8,"19153a81",493]],"90590303":[[8388641,4,"938be706",491]],"90660762":[[65,8,"5b91ad09",41]],"90673288":[[67108897,1,"a8bb3c49",381]],"90726340":[[8388641,4,"6a1c2ab8",325]],"90809975":[[8388641,2,"b817fb57",510]],"90884403":[[8225,12,"41d3c00f",673]],"90953320":[[8225,5,"40f18f55",275]],"90957527":[[97,7,"28e151ac",563]],"91034681":[[97,8,"f0ece572",437]],"91140491":[[67108897,3,"6f32f312",428]],"91272072":[[97,7,"0e4fdf08",543]],"91279700":[[8388641,4,"6b956c0e",242]],"91336701":[[67108897,2,"456cccee",530]],"91420202":[[67108897,2,"7a57d9cf",496]],"91499077":[[8388641,4,"a6708f7a",420]],"91557476":[[67108897,1,"467c2ec4",302]],"91895091":[[8388641,3,"1692999a",399]],"91949988":[[8388641,7,"b97d2ff3",232]],"91998119":[[97,8,"8ff7cc96",309]],"92015800":[[8388641,7,"4798c8e3",513]],"92361635":[[8225,10,"f896a5a1",423]],"92362073":[[67108897,2,"0ac0215b",537]],"92661479":[[8388641,6,"a49ed74c",253]],"92770064":[[67108897,4,"80fd74b1",256]],"92781606":[[67108897,2,"b3d2e1d1",521]],"92892239":[[97,8,"74718f09",346]],"92918648":[[8388641,7,"2817f6b1",210]],"93084621":[[67108897,3,"dca3a107",532]],"93108839":[[8388641,4,"45252ca0",371]],"93157004":[[8225,10,"eee5f2ee",421]],"93353691":[[8225,7,"bd76d576",273]],"93379652":[[97,7,"551983d2",218]],"93483212":[[8225,10,"98960589",421]],"93503294":[[67108897,3,"e9f56821",383]],"93568288":[[8388641,4,"5681fe81",331]],"93657021":[[97,10,"5befdb1d",477]],"93713837":[[8388641,6,"3a9daf15",461]],"93730230":[[8388641,3,"47452e31",290]],"93854893":[[8388641,8,"9ad856d8",510]],"93877990":[[97,8,"991d3284",406]],"93896655":[[67108897,1,"bf859795",288]],"94119480":[[8388641,5,"f8ac6249",139]],"94207108":[[67108897,4,"b866c1e5",510]],"94253655":[[8225,8,"e572deeb",412]],"94259633":[[67108897,1,"b9c33479",259]],"94380860":[[8388641,4,"e962237b",272]],"94515289":[[8225,5,"e1788a39",350]],"94566432":[[65,7,"41ab948a",61]],"94626871":[[67108897,2,"a85e1b81",341]],"94677445":[[12321,5,"aebd4854",509]],"94905343":[[65,6,"39b7c5c5",31]],"94977269":[[97,5,"0353b98f",325]],"95040215":[[8225,6,"83f4ca98",415]],"95113856":[[8388641,9,"8c8a54ca",296]],"95144193":[[65,6,"550993d0",32]],"95169481":[[8388641,4,"000cadda",192]],"95239444":[[8388641,7,"c7d79669",687]],"95372220":[[67108897,3,"56820366",439]],"95442074":[[8388641,1,"c33141b9",531]],"95453143":[[8225,8,"233407f5",374]],"95463814":[[97,10,"8e281b3a",349]],"95474755":[[8388641,7,"36dcb158",617]],"95486586":[[97,9,"e8d82232",545]],"95493471":[[67108897,3,"d8d22cbc",631]],"95515058":[[67108897,3,"78d7597c",213]],"95526884":[[8225,9,"b8cc7b7b",384]],"95685352":[[25165857,7,"f737fb9c",714]],"95793022":[[97,9,"f94ad9db",533]],"95952802":[[65,5,"86324c8d",34]],"95992081":[[8388641,3,"031ae2ec",166]],"96029574":[[8225,8,"695a56b1",408]],"96150936":[[67108897,2,"9eb499b1",341]],"96220350":[[97,10,"75790f51",526]],"96334243":[[4161,5,"823566b6",8]],"96380700":[[67108897,1,"fa3bab12",289]],"96381979":[[8388641,4,"28910bd2",561]],"96471335":[[8388641,7,"8f9e3dd1",466]],"96592102":[[8388641,4,"69fc1c73",334]],"96864105":[[8388641,6,"4ad02095",429]],"96897184":[[97,8,"7875062b",480]],"97007933":[[8225,6,"a34ea891",482]],"97053215":[[67108897,2,"bba7b54f",318]],"97165977":[[97,8,"b75168e9",562]],"97170107":[[8388641,2,"6d820001",186]],"97204936":[[8193,6,"05c20869",38]],"97273514":[[67108897,2,"4e4ac389",408]],"97300502":[[97,8,"0be7c5e1",423]],"97383507":[[67108897,3,"e017c09b",476]],"97403510":[[8388641,9,"ef021925",526]],"97489701":[[8225,12,"4cd66b64",386]],"97520532":[[67108897,2,"e13d9759",546]],"97584719":[[8388641,9,"4a2957a6",450]],"97661969":[[67108897,2,"25071554",500]],"97677329":[[67108897,2,"c9f999ee",497]],"97792247":[[8225,6,"fc5ea9f9",321]],"97836203":[[8225,12,"a196b0d7",493]],"97973962":[[67108897,2,"9db90729",491]],"98012938":[[8225,6,"23376753",398]],"98095162":[[67108897,3,"76bf37c5",526]],"98502113":[[97,8,"cafd726d",324]],"98506199":[[8225,7,"83aef343",459]],"98558751":[[12321,5,"3bf658e7",339]],"98637386":[[8225,6,"49284f94",308]],"98642179":[[67108897,2,"5fe12c41",385]],"98927491":[[97,6,"294448bc",197]],"98978921":[[67108897,1,"9310ee8f",137]],"99011763":[[67108897,2,"67f32385",416]],"99111753":[[67108897,2,"122b2b94",207]],"99115354":[[8225,6,"f586730e",480]],"99267150":[[97,12,"9312ad0b",122]],"99469936":[[8388641,6,"16f88df0",477]],"99551425":[[65,7,"757c8060",35]],"99724761":[[97,6,"54996e27",319]],"99916754":[[97,10,"14a4178f",385]],"99937842":[[12321,5,"318467db",466]],"190000051":[[65,11,"42630c43",45]],"501000084":[[67108897,4,"2ce7e1ed",203]],"501000085":[[67108897,5,"6a6298bd",202]],"501000086":[[67108897,5,"a14fb840",156]],"501000087":[[67108897,4,"d7355905",152]]};
function printedMethodProjection(card){
 const nativeType=Number(card?.data?.type)||0,m=nativeType&EXTRA_METHOD_MASK;
 if(!m||(m&(m-1))===0)return card;
 const rows=EXTRA_METHOD_REFERENCE[Number(card?.id)];if(!rows)return card;
 const body=rgNorm(card.desc),hash=relicFingerprint(body),level=Number(card.level??card.data?.level)||0;
 const candidates=rows.filter(([t,l,h,n])=>l===level&&h===hash&&n===body.length&&(t&~EXTRA_METHOD_MASK)===(nativeType&~EXTRA_METHOD_MASK)&&(m&(t&EXTRA_METHOD_MASK))=== (t&EXTRA_METHOD_MASK));
 const types=[...new Set(candidates.map(r=>r[0]))];if(types.length!==1)return card;
 return {...card,nativeRawType:nativeType,data:{...card.data,type:types[0]}};
}
function strategyIndex(content){
 const source=byIdIndex(content);let index=source;
 for(const [id,card] of source){const normalized=printedMethodProjection(card);if(normalized!==card){if(index===source)index=new Map(source);index.set(id,normalized);}}
 return index;
}

function buildContext(run,content,settings={}) {
  const index=strategyIndex(content),marks=getRunMarks(run,settings),deckIds=selectedIds(run),pool=array(run?.pool).map(asId).filter(Boolean);
  const deck=deckIds.map(id=>index.get(id)).filter(Boolean);
  const poolCards=unique(pool).map(id=>index.get(id)).filter(Boolean);
  const character=content?.characters?.[run?.character]||{};
  const loadout=variantOf(character,Number(run?.variant)||0);
  const nameIndex=new Map([...index.values()].map(c=>[normalize(c.name),c]));
  const signature=unique(array(loadout.cards).map(x=>typeof x==='number'?index.get(x):nameIndex.get(normalize(x))).filter(Boolean));
  const relics=unique(array(run?.artifacts).map(String)).map(k=>artifactDetail(content,k));
  const routeCatalog={archetypes:array(content?.archetypes),fusionMaterials:content?.fusionMaterials||{},packs:new Map(array(content?.packs).map(p=>[String(p.id),p])),artifacts:content?.artifacts||{},artifactInfo:content?.artifactInfo||{},curses:content?.curses||{}};
  const cutoff=run?.new_cards_from,newCardIds=new Set(Number.isInteger(cutoff)&&cutoff>=0&&cutoff<array(run?.pool).length?array(run.pool).slice(cutoff).map(asId).filter(Boolean):[]);
  const context={index,nameIndex,marks,deck,pool,poolCards,deckIds,newCardIds,routeCatalog,deckCounts:countIds(deckIds),ownedCounts:countIds(pool),signature,relics,character,loadout,characterIndex:Number(run?.character)||0,variant:Number(run?.variant)||0,round:Number(run?.round)||0,loop:Number(run?.loop)||0,extraLimit:Math.max(0,Number(run?.deck_rules?.extra??15)||0),cardLimits:run?.deck_rules?.cards||{},copyLimit:relics.some(r=>r.key==='broken_limiter')?Infinity:relics.some(r=>r.key==='cursed_singleton_pact')?1:run?.deck_rules&&'copies'in run.deck_rules?(run.deck_rules.copies==null?Infinity:Math.max(0,Number(run.deck_rules.copies)||0)):3,gameVersion:String(content?.version||content?.gameVersion||'unknown'),runtimeVersionVerified:Boolean(content?.version||content?.gameVersion),compatibilityTarget:'0.2.72',markOrigin:run?.card_marks&&typeof run.card_marks==='object'?'live-run':'saved-profile',runRef:run?.started_at!=null?String(run.started_at):run?.history_id?String(run.history_id):null,planningMinimum:balanceMinimum(run,character)};
  context.synchroPlan=synchroIntent(context);context.xyzPlan=xyzIntent(context);context.balance=balanceSnapshot(context);return context;
}
// Two-way collection planning. A missing physical Main card gets credit only
// when its addition changes an owned Extra boss from missing to material-ready.
function jointExtraBridges(card,context){
 const type=cardType(card);
 if(goalConflict(context,card.id)||isExtra(card)||!(type&(BITS.MONSTER|BITS.SPELL))||Number(context.marks[String(card.id)])===-1)return [];
 if(type&BITS.SPELL&&!/fusion summon/i.test(card.desc||''))return [];
 if((context.ownedCounts.get(card.id)||0)<=(context.deckCounts.get(card.id)||0)||(context.deckCounts.get(card.id)||0)>=cardCopyLimit(context,card)||context.extraLimit===0||context.expedition?.goal==='noextra')return [];
 const selectedExtra=context.deck.filter(isExtra);
 if(!context.jointExtraBaseline)context.jointExtraBaseline=context.poolCards.filter(b=>isExtra(b)&&Number(context.marks[String(b.id)])!==-1&&cardCopyLimit(context,b)>0&&(selectedExtra.length<context.extraLimit||context.deckCounts.has(b.id))).map(b=>({boss:b,hint:materialHint(b,context.deck,context)})).filter(x=>x.hint?.code==='materials-missing');
 const after=[...context.deck,card],out=[];
 for(const {boss,hint} of context.jointExtraBaseline){
  if(type&BITS.SPELL&&hint.method!=='Fusion')continue;
  if(hint.method==='Synchro'&&levelOf(card)>=levelOf(boss))continue;
  if(materialHint(boss,after,context)?.code==='materials-proxy')out.push(boss);
 }
 return out;
}
// With an incomplete Main, discover future two/three-card plans from the
// *physical* collection. Each registered path contains actual owned cards;
// unselected future partners contribute a small conditional signal only.
function jointCollectionPlans(context){
 if(context.jointCollectionPlans)return context.jointCollectionPlans;
 const result=new Map();context.jointCollectionPlans=result;
 if(context.extraLimit===0||context.expedition?.goal==='noextra'||context.balance.main>=context.planningMinimum)return result;
 const physical=[...context.deck.filter(c=>!isExtra(c))];
 for(const c of context.poolCards.filter(c=>!isExtra(c)&&!goalConflict(context,c.id)&&Number(context.marks[String(c.id)])!==-1)){
  const remaining=Math.max(0,Math.min(context.ownedCounts.get(c.id)||0,cardCopyLimit(context,c))-(context.deckCounts.get(c.id)||0));
  for(let i=0;i<remaining;i++)physical.push(c);
 }
 const bosses=context.poolCards.filter(c=>isExtra(c)&&Number(context.marks[String(c.id)])!==-1&&cardCopyLimit(context,c)>0&&materialHint(c,context.deck,context)?.code==='materials-missing');
 const add=(boss,ids,method)=>{
   if(!ids?.length)return;
   for(const id of new Set(ids)){if(Number(context.marks[String(id)])===-1)continue;const list=result.get(id)||[];if(!list.some(x=>x.boss.id===boss.id))list.push({boss,ids,method});result.set(id,list);}
 };
 for(const boss of bosses){
  if(context.deck.filter(isExtra).length>=context.extraLimit&&!context.deckCounts.has(boss.id))continue;
  const type=cardType(boss);
  if(type&BITS.XYZ){
   const paths=xpPathsFor(boss,physical,context).filter(x=>x.method!=='same-level-copies'&&!x.opponent);
   // Prefer selected or signature partners, not a random generic rush.
   paths.sort((a,b)=>b.cards.filter(id=>context.deckCounts.has(id)).length-a.cards.filter(id=>context.deckCounts.has(id)).length||b.cards.filter(id=>context.signature.some(c=>c.id===id)).length-a.cards.filter(id=>context.signature.some(c=>c.id===id)).length);
   for(const path of paths.slice(0,3))add(boss,path.cards,path.method);
  }else if(type&BITS.FUSION){
   const access=physical.filter(c=>qFusionActivation(c));
   for(const spell of [...new Map(access.map(c=>[c.id,c])).values()]){const hint=fusionHint(boss,[...physical.filter(c=>cardType(c)&BITS.MONSTER),spell],context);if(hint.code==='materials-proxy'&&hint.route!=='contact-banish')add(boss,[...hint.materials,spell.id],'Fusion');}
  }else if(type&BITS.SYNCHRO||type&BITS.LINK){
   const hint=materialHint(boss,physical,context);if(hint?.code==='materials-proxy')add(boss,hint.materials,hint.method);
  }
 }
 return result;
}
// Strict single-purpose spell/trap controller or hand-target gates. Do not
// extrapolate optional clauses, opponent-owned targets or unsupported syntax.
function printedSupportGate(card,context){
 if(!(egType(card)&6))return null;
 const t=egText(card).split(/\s+\* the above text/)[0].replace(/\.$/,'');
 if(t.includes('. '))return null;
 const quote=/^destroy spells?\/traps? on the field equal to the number of "([^"]+)" cards you control$/.exec(t);
 const condition=/while you control (?:a|an|1) (?:face-up )?"([^"]+)"( monster)?(?=[:.;]|$)/.exec(t);
 const union=/^once per turn: you can special summon 1 level (\d+) or lower union monster from your hand$/.exec(t);
 let matches,label;
 if(quote){label=quote[1];matches=c=>reqFamily(c,label);}
 else if(condition){label=condition[1];matches=c=>egMain(c)&&(condition[2]?reqFamily(c,label):egName(c)===label);}
 else if(union){label='level '+union[1]+' or lower Union';matches=c=>egMain(c)&&Boolean(egType(c)&1024)&&egLevel(c)>0&&egLevel(c)<=Number(union[1])&&egCanSpecial(c);}
 else return null;
 if(context.deck.some(c=>c.id!==card.id&&matches(c)))return null;
 const owned=context.poolCards.some(c=>c.id!==card.id&&matches(c)&&cardCopyLimit(context,c)>0&&Number(context.marks[String(c.id)])!==-1);
 return {code:owned?'structure-controller-owned-only':'structure-missing-printed-support',hard:!owned,target:label,premise:owned?'Printed target/controller owned but not selected':'Required printed target/controller absent from legal physical collection'};
}
function printedEvolutionAccess(card,context){
 // Named LV upgrade spell: matched physical source mentions a selected target;
 // printed ignoring-summon-conditions clause permits the strict LV evolution.
 if(!(egType(card)&2)||!/^send 1 face-up "lv" monster you control to the (?:gy|graveyard); special summon 1 "lv" monster that is mentioned in the sent monster.s text from your hand or deck, ignoring its summoning conditions\./.test(egText(card)))return null;
 const main=context.deck.filter(egMain),lv=c=>/\blv\s*\d+\b/i.test(c.name||''),paths=[];
 for(const source of egUnique(main.filter(lv)))for(const e of effectEdges(source).filter(e=>e.kind==='summon'&&e.predicate.exact)){
  const target=main.find(c=>c.id!==source.id&&lv(c)&&egName(c)===e.predicate.name);if(target)paths.push({sourceId:source.id,targetId:target.id});
 }
 return paths.length?{code:'engine-printed-evolution-access',role:'access',points:8,paths,cardIds:[...new Set(paths.flatMap(p=>[p.sourceId,p.targetId]))],conditional:true,premise:'Printed named LV evolution, source on field and actual selected target available in hand/Deck; no immediate summon guarantee'}:null;
}
function namedNormalMaterialAccess(card,context,location){
 if(!egNormal(card))return null;
 const edges=effectEdges(card).filter(e=>e.kind==='summon'&&e.premise==='normal-summon'&&e.predicate.exact&&e.zone.includes('deck'));
 if(!edges.length)return null;
 const selected=effectTargets(card,context.deck,edges[0]),owned=effectTargets(card,context.poolCards.filter(c=>Number(context.marks[String(c.id)])!==-1&&cardCopyLimit(context,c)>0),edges[0]);
 const targets=selected.length?selected:location==='shop'?owned:[];
 if(!targets.length)return null;
 const extras=context.poolCards.filter(b=>isExtra(b)&&Number(context.marks[String(b.id)])!==-1&&cardCopyLimit(context,b)>0&&(context.deckCounts.has(b.id)||context.deck.filter(isExtra).length<context.extraLimit));
 const routes=targets.flatMap(target=>extras.filter(b=>materialHint(b,[card,target],context)?.code==='materials-proxy').map(b=>({bossId:b.id,targetId:target.id,selectedPayoff:context.deckCounts.has(b.id)})));
 // The printed target is a real second field body even if no compatible Extra
 // exists, but do not infer a Synchro payoff only from ownership of a Tuner.
 return {code:'engine-exact-normal-recruit',role:'access',points:routes.length?8:6,cardIds:targets.map(c=>c.id),targetCount:targets.length,routes,selectedTarget:selected.length>0,conditional:true,premise:selected.length?'Normal Summon recruits exact selected Deck target; physical zone must be available':'Acquisition only: exact target owned but not selected; must be included before the line is live'};
}
function massBackrowBounce(card,context){
 if(!(egType(card)&2)||!/^return all spell (?:and|&|\/) trap cards on the field to (?:the |their )?hand\.?$/.test(egText(card)))return null;
 const main=context.deck.filter(egMain),direct=main.filter(c=>balanceProfile(c,context.deck).nominalAccess||/special summon this card(?: \(from your hand\)| from your hand)/.test(egText(c)));
 if(direct.length<2)return null;
 return {code:'engine-temporary-backrow-clear',role:'interact',points:6,cardIds:egUnique(direct).map(c=>c.id).slice(0,8),conditional:true,premise:'Returns both players’ Spell/Trap cards; creates a temporary opening for selected proactive bodies, not destruction or guaranteed removal'};
}
// A plain hand-placement Spell has a real, distinct job even when it
// does not add a card from Deck: preserve the Normal for the other body.
function unconditionalHandPlacement(card,deck){
 if(!(egType(card)&2)||!/^special summon 1 /.test(egText(card)))return null;
 const edge=effectEdges(card).find(e=>e.kind==='summon'&&e.zone==='hand'&&!e.activationClause?.trim());
 if(!edge)return null;
 const targets=effectTargets(card,deck,edge).filter(c=>egMain(c)&&egCanSpecial(c));
 if(targets.length<2)return null;
 return {code:'engine-hand-placement',role:'extend',points:targets.length>=3?7:4,cardIds:[...new Set(targets.map(c=>c.id))],targetCount:targets.length,conditional:true,premise:'Printed hand placement without consuming Normal Summon; eligible hand target required'};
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
  for(const fit of relations.evidence){add(fit.code,fit.points,fit);if(['interact','recover','extend'].includes(fit.role)&&!role.includes(fit.role))role.push(fit.role);}
  const gy=gyFlowEvidence(card,context);if(gy){add(gy.code,gy.points,gy);if(!role.includes('extend'))role.push('extend');}
  const discard=cardSemanticDiscardEvidence(card,context);let discardAward=0;if(discard){
    // Existing exact family discard access already earns its full value;
    // do not award the same interaction twice or downgrade an independently
    // useful existing role merely because it also has a conditional trigger.
    const duplicate=relations.evidence.some(e=>e.code==='engine-family-discard-extension');
    discardAward=duplicate?0:discard.points;add(discard.code,discardAward,discard);if(!role.includes('extend'))role.push('extend');
  }
  const namedRecruit=namedNormalMaterialAccess(card,context,location);if(namedRecruit){add(namedRecruit.code,namedRecruit.points,namedRecruit);if(!role.includes('extend'))role.push('extend');if(!namedRecruit.selectedTarget)warnings.push({code:'pool-conditional'});}
  const levelEvolution=printedEvolutionAccess(card,context);if(levelEvolution){add(levelEvolution.code,levelEvolution.points,levelEvolution);if(!role.includes('extend'))role.push('extend');}
  const handPlacement=unconditionalHandPlacement(card,context.deck);if(handPlacement){add(handPlacement.code,handPlacement.points,handPlacement);if(!role.includes('extend'))role.push('extend');}
  const backrow=massBackrowBounce(card,context);if(backrow){add(backrow.code,backrow.points,backrow);if(!role.includes('interact'))role.push('interact');warnings.push({code:'board-conditions',premise:'Opponent has Spell/Trap cards; own cards also returned; chainable interruptions can still respond'});}
  const gyCost=gyBanishCostWarning(card,context);if(gyCost)warnings.push(gyCost);
  warnings.push(...relations.warnings);
  const adjustment=balanceAdjustment(card,context),line=synchroAdjustment(card,context),xyz=xyzAdjustment(card,context);points+=adjustment.points+line.points+xyz.points;evidence.push(...adjustment.evidence,...line.evidence,...xyz.evidence);warnings.push(...adjustment.warnings,...line.warnings,...xyz.warnings);for(const x of xyz.evidence){if(x.role==='recover'&&!role.includes('recover'))role.push('recover');if(x.role==='access'&&!role.includes('search'))role.push('search');if(x.role==='extend'&&!role.includes('extend'))role.push('extend');} let gate=structuralTargetGate(card,context.deck)||printedSupportGate(card,context);if(gate?.code==='structure-missing-family-tribute'&&context.poolCards.some(c=>egMain(c)&&gate.families.some(f=>egFamily(c,f))&&cardCopyLimit(context,c)>0&&Number(context.marks[String(c.id)])!==-1))gate={...gate,code:'structure-family-tribute-owned-only',hard:false,premise:'Required family tribute owned but not selected'};if(gate)warnings.push(gate);const thinLine=thinPrintedMonsterLine(card,context);if(thinLine)warnings.push(thinLine);const script=luaEvidence(card,role,gate);if(script)evidence.push(script);
  if(xyz.evidence.some(x=>['xyz-family-extender','xyz-open-field-extender','xyz-field-spell-extender'].includes(x.code)))for(let i=warnings.length-1;i>=0;i--)if(['balance-high-saturation','balance-dependent','board-conditions'].includes(warnings[i].code))warnings.splice(i,1);
  // Selected complementary material/revival is stronger evidence than a sparse pool-only association.
  if(line.evidence.some(e=>['synchro-material-extender','synchro-revival-extender','synchro-normal-extender','synchro-family-extender','synchro-gy-setup'].includes(e.code)&&e.cardIds?.length))
    for(let i=warnings.length-1;i>=0;i--)if(warnings[i].code==='pool-conditional')warnings.splice(i,1);
  const count=context.deckCounts.get(Number(id))||0,owned=context.ownedCounts.get(Number(id))||0,limit=cardCopyLimit(context,card);
 const copyAdvice=location==='deck'?quantities(card,context,{...line,evidence:[...line.evidence,...xyz.evidence]}):null;
 const fusionAccess=copyAdvice?.fusion||qFusionDensity(card,context);
  if(fusionAccess){
    const slots=fusionAccess.materialSets,missingCopy=count<(copyAdvice?.target??fusionAccess.target);
    add('fusion-access',missingCopy?6+Math.min(3,slots):3,{materialSets:slots,payoffCopies:fusionAccess.payoffCopies,routes:fusionAccess.routes,alternateCopies:fusionAccess.alternateCopies,tutorCopies:fusionAccess.tutorCopies,premise:'Physical selected material sets; not a legal summon or draw-rate claim'});
    if(!role.includes('extend'))role.push('extend');
  }
  if(copyAdvice&&count>=copyAdvice.target&&owned>count){warnings.push({code:'copy-target-reached'});points-=4;}

  const missingMaterials=materialHint(card,context.deck,context);
  if(missingMaterials&&missingMaterials.code!=='materials-proxy')warnings.push(missingMaterials);
  else if(missingMaterials){
    evidence.push(missingMaterials);
    if(isExtra(card))add('extra-access',7,{method:missingMaterials.method,materials:missingMaterials.materials||[],premise:'Physical selected materials; sequence and summon locks require verification'});
  }
  // Score a Main candidate for unlocking a physically owned Extra payoff, even
  // before that payoff has been selected. No points merely for sharing a family.
  const bridges=location==='deck'?jointExtraBridges(card,context):[];
  if(bridges.length)add('extra-bridge',Math.min(7,4+bridges.length),{cardIds:bridges.map(b=>b.id),premise:'Adds a missing material or Fusion access for an owned Extra Deck card'});
  const futureExtra=location==='deck'&&!isExtra(card)?jointCollectionPlans(context).get(card.id)||[]:[];
  if(!bridges.length&&futureExtra.length&&count<(copyAdvice?.target??1))add('extra-future',Math.min(4,2+futureExtra.length),{cardIds:futureExtra.map(x=>x.boss.id),premise:'Conditional physical collection plan: '+futureExtra[0].method});

  const ownedFusionReady=qFusionActivation(card)&&context.extraLimit>context.deck.filter(isExtra).length&&context.poolCards.some(b=>cardType(b)&BITS.FUSION&&Number(context.marks[String(b.id)])!==-1&&cardCopyLimit(context,b)>0&&fusionHint(b,context.deckCounts.has(card.id)?context.deck:[...context.deck,card],context).code==='materials-proxy');
  if ((cardType(card)&BITS.SPELL)&&/\bfusion summon\b/i.test(card.desc||'')&&!context.deck.some(c=>cardType(c)&BITS.FUSION)) warnings.push({code:ownedFusionReady?'extra-not-selected':'fusion-extra-missing'});
  const fusionMethod=qFusionActivation(card);
  if(fusionMethod?.symmetric)warnings.push({code:'board-conditions',premise:'Persistent method banishes materials and can also be used by the opponent on their turn'});
  const eligibleFusion=qFusionPayoffOwned(card,context);
  if(fusionMethod&&!eligibleFusion&&location!=='shop')warnings.push({code:'fusion-payoff-unavailable',hard:true,premise:'No compatible physical Extra payoff or legal Extra slot; acquisition is not an active deck strategy'});
  else if(qFusionActivation(card)&&!fusionAccess&&!ownedFusionReady)warnings.push({code:'materials-unverified',method:'Fusion'});
  const namedGate=namedSummonGate(card,context);if(namedGate)warnings.push(namedGate);
  // A typed family Spell/Trap tutor cannot use Monster copies as targets.
  for(const edge of effectEdges(card).filter(e=>e.kind==='search'&&e.predicate.cardType&&e.predicate.name)){
   if(effectTargets(card,context.deck,edge).length)continue;
   const independentBranch=relations.evidence.some(e=>['engine-family-battle-exchange','engine-family-discard-extension','engine-mill-setup'].includes(e.code))||line.evidence.some(e=>e.code==='synchro-revival-material');
   warnings.push({code:independentBranch||edge.optional?'optional-target-missing':'target-missing',targets:[edge.predicate.name],targetType:edge.predicate.cardType,premise:'Printed family Spell/Trap target absent from selected deck'});
  }
  // Named tutor needs a plausible physical target in the selected deck; never confuse cost and effect.
  if(role.includes('search')){
    const match=/add\s+(.{1,160}?)\s+from (?:your |the )?deck to (?:your |the )?hand/i.exec(String(card.desc||'').replace(/\s+/g,' '));
    if(match){const terms=exactMentions(match[1].split(/except/i)[0]).filter(t=>t!==normalize(card.name));if(terms.length&&!uniqueOthers.some(c=>terms.some(t=>containsFamily(c,t)))){const preceding=String(card.desc||'').replace(/\s+/g,' ').slice(Math.max(0,match.index-28),match.index);const clause=String(card.desc||'').replace(/\s+/g,' ').slice(Math.max(0,String(card.desc||'').replace(/\s+/g,' ').lastIndexOf('. ',match.index)+2),match.index);const independentlyUsable=isMonster(card)&&line.evidence.some(e=>['synchro-revival-material','synchro-token-payoff','synchro-material-extender','synchro-normal-extender'].includes(e.code));warnings.push({code:/can also\s*$/i.test(preceding)||independentlyUsable&&/you can/i.test(clause)?'optional-target-missing':'target-missing',targets:terms});}}
  }
  if(location==='shop'&&owned>=limit)warnings.push({code:'owned-at-limit',owned});
  if(count+(copyAdvice?.sharedNameCopies||0)>=limit)warnings.push({code:'deck-at-limit',count:count+(copyAdvice?.sharedNameCopies||0)});
  if(mark===-1)warnings.push({code:'player-avoid'});
  // A strong selected Xyz plan should not advertise every normal body merely
  // because stat relics and the body quota reward it. Keep these honest fallback
  // candidates; broad interaction/search and genuinely connected resources stay.
  if(context.xyzPlan?.paths.some(p=>p.paths.length)&&context.balance.main>=12&&!family.length&&!named.length&&!exact&&!typed.length&&!relations.evidence.length&&!xyz.evidence.length&&adjustment.evidence.some(e=>e.code==='balance-body')&&!adjustment.evidence.some(e=>['balance-interaction','balance-recovery','balance-search','balance-engine-access','balance-direct-access','balance-draw'].includes(e.code)))warnings.push({code:'xyz-fallback-body'});
  if(context.balance.main>=12&&!isMonster(card)&&!gate&&!goalPriority(context,card.id)&&
    !typed.length&&!relations.evidence.length&&!gy&&!discard&&!namedRecruit&&!levelEvolution&&!backrow&&!xyz.evidence.length&&!line.evidence.length&&
    !adjustment.evidence.some(e=>['balance-interaction','balance-recovery','balance-search','balance-engine-access','balance-direct-access','balance-draw'].includes(e.code))&&
    !nominal&&!fusionAccess&&!(named.length&&role.length))warnings.push({code:'no-supported-effect'});
  if(warnings.some(w=>w.code==='engine-conflict-gy'||w.code==='engine-missing-response-cost'||w.code==='engine-missing-recovery-target'))points-=12;
  if(warnings.some(w=>w.code==='engine-missing-recruit-target'))points-=2; // useful only as an explicitly conditional body fallback
  const goalBonus=location==='deck'?goalPriority(context,card.id):0;
  if(goalBonus)add('goal-fit',goalBonus);
  const improvement=location==='deck'&&owned>count?bodyUpgrade(context,card,evidence,warnings):null;
  if(improvement)add('body-upgrade',5,improvement);
  points=Math.max(0,Math.min(MAX_SCORE,points));
  if(discardAward>0&&points-discardAward<MIN_SCORE)warnings.push({code:'board-conditions'});
  const relevantCondition=goalBonus||improvement||family.length||named.length||exact||poolRelated.length||nominal||graphPoints||adjustment.evidence.length||line.evidence.length||typed.length||relations.evidence.length||gy||discard||namedRecruit||levelEvolution||backrow||xyz.evidence.length||Boolean(fusionAccess)||bridges.length||futureExtra.length||Boolean(isExtra(card)&&missingMaterials?.code==='materials-proxy');
  const blocked=warnings.some(w=>w.code.startsWith('structure-')||w.code.startsWith('xyz-missing-')||w.code==='xyz-rankup-materials-unverified'||w.code==='xyz-fallback-body'||w.code==='no-supported-effect'||['combo-piece-missing','lv-pair-missing','copy-target-reached','balance-dependent','balance-equip-saturation','balance-high-saturation','relic-graph-conditional','materials-missing','materials-unverified','fusion-extra-missing','extra-not-selected','target-missing','board-conditions','summon-lock','pool-conditional','owned-at-limit','deck-at-limit','player-avoid','relic-penalty','engine-conflict-gy','engine-missing-response-cost','engine-missing-recruit-target','engine-situational-response','engine-missing-recovery-target','engine-thin-recovery'].includes(w.code));
  const semantic=cardSemantic(card);
  return {semantic:{schema:semantic.schema,status:semantic.status,roles:semantic.roles,typedOperations:semantic.operations.length,partialOperations:semantic.partialOperations.length,discardProviders:semantic.discardProviders.length,discardPayoffs:semantic.discardPayoffs.length},cardId:Number(id),name:String(card.name||id),score:points,balancePriority:goalBonus+adjustment.priority+line.priority+xyz.priority,mark,owned,inDeck:count,copyAdvice,roles:role,evidence,warnings,recommendation:goalConflict(context,Number(id))||gate?.hard||warnings.some(w=>w.code==='gy-cost-material-missing'&&w.hard||w.code==='fusion-payoff-unavailable'||w.code==='xyz-missing-rankup-route'||w.code==='xyz-missing-recovery-route')?'none':points>=MIN_SCORE&&Boolean(relevantCondition)&&!blocked?(missingMaterials?'conditional':'suggested'):(points>=MIN_SCORE&&Boolean(relevantCondition)||graphPoints>0)&&!warnings.some(w=>['owned-at-limit','deck-at-limit','player-avoid','relic-penalty','engine-conflict-gy','engine-missing-response-cost','engine-missing-recovery-target'].includes(w.code))?'conditional':'none',evidenceKind:'static-hypothesis'};
}
function rankCards(ids,context,location='deck') { return unique(ids.map(Number)).map(id=>context.getScore?context.getScore(id,location):scoreCard(id,context,{location})).filter(Boolean).sort((a,b)=>(b.recommendation==='suggested')-(a.recommendation==='suggested')||b.score-a.score||a.cardId-b.cardId); }
function analyzePack(pack,context){
  if(!pack)return null;
  const ids=unique([...array(pack.common),...array(pack.rare),...array(pack.slots).flatMap(s=>array(s?.from))].map(Number));
  const ranked=rankCards(ids,context,'shop');
  // Count distinct eligible rewards once, even when a favorite is also suggested.
  const allowed=ranked.filter(x=>x.mark!==-1&&x.owned<cardCopyLimit(context,context.index.get(x.cardId))&&!goalConflict(context,x.cardId));
  const marked=allowed.filter(x=>x.mark===1),suggested=allowed.filter(x=>x.mark!==1&&x.recommendation==='suggested'),conditional=allowed.filter(x=>x.mark!==1&&x.recommendation==='conditional');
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
    const native=scope==='deck'?context.nativeAffinityRows?.get(r.cardId):null;
    if(r.recommendation!=='none')records.push({id:`suggest:${snapshot}:${r.cardId}`,cardId:r.cardId,score:r.score,recommendation:r.recommendation,evidence:r.evidence,warnings:r.warnings,roles:r.roles,copyAdvice:r.copyAdvice||null,marketStatus:r.marketStatus||null,...(native?{nativeAffinity:{source:'native-relic-affinity',scope:'collection',meaning:'deck-weight-not-shop-probability',weight:native.weight,related:native.related,features:native.features}}:{}),evidenceKind:'static-hypothesis'});
  }
  for(const p of array(meta.packs)){records.push({id:`pack:${snapshot}:${p.packId}`,packId:p.packId,possibleCards:p.possibleCards,favorites:p.favorites,suggested:p.suggested,top:p.top,evidenceKind:'static-hypothesis'});}
  for(const row of array(meta.relicRows))records.push({id:`shop-relic:${snapshot}:${row.shopIndex}`,kind:'relic-advice',...row,evidenceKind:'static-hypothesis'});
  if(meta.forge)records.push({id:`forge:${snapshot}`,kind:'forge-advice',report:meta.forge,evidenceKind:'static-hypothesis'});
  return {schemaVersion:1,source:'ygord',mod:'duelist-codex',gameVersion:context.gameVersion,modVersion:'1.4.0',buildFlag:CODEX_BUILD_FLAG,createdAt:new Date().toISOString(),kind:'card-advice',context:{runtimeVersionVerified:context.runtimeVersionVerified,compatibilityTarget:context.compatibilityTarget,runRef:context.runRef,snapshot,scope,characterIndex:context.characterIndex,characterName:context.character.name||'',characterKey:context.character.key||null,variant:context.variant,loadout:context.variant?context.loadout.name||'':context.character.loadout_name||context.character.name||'',round:context.round,loop:context.loop,relics:context.relics.map(r=>r.key),relicFingerprints:context.relics.map(r=>({key:r.key,fingerprint:relicFingerprint(r.description),fusionRecipe:r.fusionRecipe})),deckIds:context.deckIds,deckBalance:context.balance,deckGuide:liveBuildPlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'})),deckEvolution:scope==='deck'?(context.getEvolution?context.getEvolution():deckEvolution(context)):null,mods:array(meta.mods).map(x=>({id:x.id,version:x.version})),nativeAffinityStatus:context.nativeAffinityStatus||'not-requested',nativeDraftDiagnostics:context.nativeDraftDiagnostics||null,coverage:'visible current run; static card catalog; native acquisition affinity separate from strategic hypotheses; no simulated or observed win rates'},records};
}

/* Native evidence contract. Use the actual YGORD function through a read-only mod command.
 * Scope: explicit candidate set, never a forecast of the contents of an unseen shop. */
const NATIVE_WEIGHT_EVENT='duelist-codex:native-affinity:v1';
const NATIVE_FIELDS=['character','variant','round','loop','history_mode','pool','selected','card_marks','artifacts','cursed_artifacts','mirror_copy','deck_rules','secret_challenge','secret_deck_minimum','challenge_level','mode','timeline'];
function nativeSnapshot(run,context,categoryKeys=[],shopIds=[],relicKeys=[]){
 if(!run||!context||run.history_mode==='tag'||!Array.isArray(run.pool)||!Array.isArray(run.selected))return null;
 const snapshot={};
 for(const field of NATIVE_FIELDS)if(Object.hasOwn(run,field))snapshot[field]=JSON.parse(JSON.stringify(run[field]));
 snapshot.card_marks={...context.marks};
 const candidateIds=[...new Set(shopIds.length?shopIds.filter(id=>context.index?.has(id)):context.poolCards.map(c=>Number(c.id)))].filter(id=>Number.isSafeInteger(id)&&id>0).sort((a,b)=>a-b);
 if(!candidateIds.length||!snapshot.pool.every(id=>Number.isSafeInteger(id)&&id>0))return null;
 const categories=[...new Set(categoryKeys.filter(key=>typeof key==='string'&&key.length>0&&key.length<=128))].sort().slice(0,20);
 const relics=[...new Set(relicKeys.filter(key=>typeof key==='string'&&key.length>0&&key.length<=128))].sort().slice(0,20);
 // Relic offer weights use the price and the current solo shop context.
 // Forward the minimal visible fields only for explicit stock inspection.
 if(relics.length){
  for(const field of ['stage','gold','lp','bias','shop_general','relic_skips','slow_duel_lost','relic_locks'])if(Object.hasOwn(run,field))snapshot[field]=JSON.parse(JSON.stringify(run[field]));
  const visible=array(run.shop).filter(x=>x.kind==='artifact'&&!x.sold&&relics.includes(x.id)&&Number.isFinite(x.price)&&x.price>0);
  snapshot.relic_stock=visible.map(x=>({key:x.id,price:x.price,retained:array(run.relic_locks).includes(x.id),guaranteed:!run.shop_general&&run.shop_reward?.relic===x.id}));
 }
 return {run:snapshot,candidateIds,categoryKeys:categories,relicKeys:relics};
}
function nativeResult(value,snapshot){
 if(!value||value.error||value.schema!==1||value.source!=='native-relic-affinity'||value.kind!=='deck-weight-not-shop-probability'||!Array.isArray(value.rows))return null;
 const ids=new Set(snapshot.candidateIds),out=new Map();
 for(const r of value.rows){
  if(!ids.has(r.id)||out.has(r.id)||!Number.isFinite(r.weight)||r.weight<0||!Array.isArray(r.features)||!r.features.every(x=>typeof x==='string')||typeof r.related!=='boolean')return null;
  out.set(r.id,{...r,features:r.features.slice()});
 }
 return out.size===ids.size?out:null;
}
function nativeMemoKey(snapshot,context){return JSON.stringify([snapshot,context?.runRef??null,context?.nativeDraftFingerprint??null]);}
function createNativeAffinityProvider(api,contextFor){
 let cache=null,inFlight=null;
 const request=async(categoryKeys=[],shopIds=[],relicKeys=[])=>{
  const context=contextFor(),snapshot=nativeSnapshot(api.state()?.run,context,categoryKeys,shopIds,relicKeys);
  if(!snapshot||typeof api.command!=='function')return {status:'unavailable'};
  const key=nativeMemoKey(snapshot,context);
  if(cache?.key===key)return cache.result;
  if(inFlight?.key===key)return inFlight.promise;
  const promise=(async()=>{
   try{
    const reply=await api.command('mod:duelist-codex:native_weights',snapshot);
    const current=contextFor(),latest=nativeSnapshot(api.state()?.run,current,categoryKeys,shopIds,relicKeys);
    if(!latest||nativeMemoKey(latest,current)!==key)return {status:'stale'};
    const rows=nativeResult(reply,snapshot);
    if(!rows)return {status:'unavailable'};
    const categories=validatedCategories(reply.categories,snapshot.categoryKeys);
    const relics=validatedRelics(reply.relics,snapshot.relicKeys);
    const relicWeights=validatedRelicWeights(reply.relicWeights,snapshot.run.relic_stock||[]);
    const result={status:'available',rows,categories,relics,relicWeights};cache={key,result};return result;
   }catch{return {status:'unavailable'};}
  })();
  inFlight={key,promise};try{return await promise;}finally{if(inFlight?.promise===promise)inFlight=null;}
 };
 return request;
}
function validatedCategories(value,keys){
 if(!Array.isArray(value))return new Map();
 const requested=new Set(keys),out=new Map();
 for(const row of value){if(!requested.has(row?.key)||out.has(row.key)||!Number.isFinite(row.weight)||row.weight<0)return new Map();out.set(row.key,row.weight);}
 return out.size===requested.size?out:new Map();
}
function validatedRelics(value,keys){
 if(!Array.isArray(value))return new Map();const requested=new Set(keys),out=new Map();
 for(const row of value){if(!requested.has(row?.key)||out.has(row.key)||typeof row.relevant!=='boolean'||!Number.isSafeInteger(row.matches)||row.matches<0)return new Map();out.set(row.key,{relevant:row.relevant,matches:row.matches});}
 return out.size===requested.size?out:new Map();
}
// A separate raw weighted-slot factor, never a percentage or strategic score.
function validatedRelicWeights(value,stock){
 if(!Array.isArray(value)||!Array.isArray(stock))return new Map();
 const requested=new Map(stock.map(row=>[row.key,row])),out=new Map();
 for(const row of value){const entry=requested.get(row?.key);
  if(!entry||out.has(row.key)||!Number.isFinite(row.base)||row.base<0||!Number.isFinite(row.boost)||row.boost<0||!Number.isFinite(row.weight)||row.weight<0||Math.abs(row.weight-row.base*row.boost)>1e-8*Math.max(1,row.weight)||row.scope!=='current-weighted-slot-factor'||row.retained!==entry.retained||row.guaranteed!==entry.guaranteed)return new Map();
  out.set(row.key,{...row});
 }
 return out.size===requested.size?out:new Map();
}
// Native weights describe offer affinity, never the benefit of adding a card. Keep these axes separate.
// A related signal can break a strategic tie, but cannot rescue a blocked or exhausted candidate.
function affinityOrder(context,a,b){
 const l=context.nativeAffinityRows?.get(a),r=context.nativeAffinityRows?.get(b);
 if(!l||!r)return 0;
 return Number(r.related)-Number(l.related)||r.weight-l.weight;
}
function rankNativeCandidates(rows,context,scoreFor){
 const out=[];
 for(const [id,native] of rows){const strategic=scoreFor(id);if(!strategic||strategic.mark===-1||strategic.owned<=strategic.inDeck||strategic.recommendation==='none')continue;
  const target=strategic.copyAdvice?.target;if(Number.isFinite(target)&&strategic.inDeck>=target)continue;
  const priority=(Number(strategic.score)||0)+(Number(strategic.balancePriority)||0);
  out.push({id,native,strategic,priority});
 }
 const tier=c=>c.strategic.recommendation==='suggested'?0:1;
 return out.sort((a,b)=>tier(a)-tier(b)||b.priority-a.priority||Number(b.native.related)-Number(a.native.related)||b.native.weight-a.native.weight||a.id-b.id);
}
// A native weight cannot make a useless card playable. Use it only as a last
// tie-break between candidates the strategic model already considers usable.
function nativeStrategicTie(a,b,context){
 if(!context?.nativeAffinityRows||!a||!b||a.recommendation!==b.recommendation||!['suggested','conditional'].includes(a.recommendation)||a.mark===-1||b.mark===-1)return 0;
 if(a.owned<=a.inDeck||b.owned<=b.inDeck||a.copyAdvice?.remaining===0||b.copyAdvice?.remaining===0)return 0;
 const x=context.nativeAffinityRows.get(a.cardId),y=context.nativeAffinityRows.get(b.cardId);if(!x||!y)return 0;
 return Number(y.related)-Number(x.related)||y.weight-x.weight;
}

/* Optional companion bridge. An explicit goal does not rewrite Codex's standard plan. */
function goalConflict(ctx,id){
 return ctx?.expedition?.rows?.get(id)?.kind==='conflict'||ctx?.expedition?.goal==='noextra'&&isExtra(ctx.index.get(id));
}
function goalPriority(ctx,id){
 const r=ctx?.expedition?.rows?.get(id);
 return r?.kind==='payoff'&&r.score>0?Math.min(6,Math.ceil(r.score/2)):0;
}
const EXPEDITION_GOAL_EVENT='codex-expedition:goal:v1';
const EXPEDITION_GOALS={burn:['Burn (nessun danno da battaglia)','Burn (no battle damage)'],deckout:['Deck Out','Deck Out'],noextra:['Solo Main Deck','Main Deck only']};
function expeditionEvidence(context){
 const ids=context.poolCards.map(c=>Number(c.id)).filter(id=>Number.isSafeInteger(id)&&id>0),rows=new Map();let goal=null;
 for(let i=0;i<ids.length;i+=200){let value=null;const chunk=ids.slice(i,i+200),asked=new Set(chunk);document.dispatchEvent(new CustomEvent(EXPEDITION_GOAL_EVENT,{detail:{cardIds:chunk,accept(result){value=result;}}}));
  if(!value||value.schema!==1||!Object.hasOwn(EXPEDITION_GOALS,value.goal)||goal&&goal!==value.goal||!Array.isArray(value.rows))return null;goal=value.goal;
  for(const row of value.rows){if(!asked.has(row?.id)||rows.has(row.id)||!Number.isFinite(row.score)||!['payoff','support','conflict'].includes(row.kind)||!Array.isArray(row.reasons)||!row.reasons.every(x=>typeof x==='string'))return null;rows.set(row.id,row);}
 }
 return goal?{goal,rows}:null;
}
function expeditionCandidates(context,evidence){
 if(!evidence)return [];
 const result=[];
 for(const row of evidence.rows.values()){
  const c=context.index.get(row.id),s=context.getScore(row.id,'deck');if(!c||!s||s.mark===-1||s.owned<=s.inDeck||row.score<=0||row.kind==='conflict'||s.inDeck>=cardCopyLimit(context,c))continue;
  if(structuralTargetGate(c,context.deck)?.hard||s.warnings.some(w=>['engine-missing-response-cost','engine-missing-recovery-target','engine-conflict-gy','deck-at-limit','target-missing','materials-missing','fusion-extra-missing','xyz-missing-rankup-route','xyz-missing-recovery-route'].includes(w.code)))continue;
  if(evidence.goal==='noextra'&&isExtra(c))continue;
  result.push({...row,cardId:row.id,name:c.name,base:s.recommendation});
 }
 return result.sort((a,b)=>Number(b.kind==='payoff')-Number(a.kind==='payoff')||b.score-a.score||Number(b.base==='suggested')-Number(a.base==='suggested')||a.id-b.id);
}
function expeditionAdvice(context){
 const evidence=expeditionEvidence(context);if(!evidence)return null;
 const it=locale()==='it',box=el('details','dc-deck-fold dc-expedition-advice'),rows=expeditionCandidates(context,evidence).slice(0,4);box.append(el('summary','',`◇ Expedition · ${EXPEDITION_GOALS[evidence.goal][it?0:1]}`),el('p','dc-small',it?'Candidati per il tuo obiettivo. La strategia standard resta separata; controlla i requisiti prima di modificare il mazzo.':'Goal-specific candidates. The standard plan is separate; verify requirements before editing the deck.'));
 if(!rows.length)box.append(el('p','dc-small',it?'Nessun nuovo candidato compatibile disponibile.':'No new compatible candidate available.'));
 for(const row of rows){const line=el('div','dc-guide-item');line.append(el('span','dc-small',row.kind==='payoff'?(it?'Obiettivo':'Payoff'):(it?'Supporto':'Support')),cardDetailName(row,context));box.append(line);}
 return box;
}

/* Whole-collection strategy discovery. Search families and connected pairs,
 * build legal owned-card lists, rank using bounded opening-route experiments.
 * No external cards, no autoplay, no claim of simulated combo or win rate. */
const SP_EXTRA=64|8192|8388608|67108864;
const spType=c=>Number(c?.data?.type)||0;
const spExtra=c=>!!(spType(c)&SP_EXTRA);
const spMonster=c=>!!(spType(c)&1)&&!spExtra(c);
const spLevel=c=>Number(c?.level??c?.data?.level)||0;
const spText=c=>String(c?.desc||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
const spNormal=c=>spMonster(c)&&spLevel(c)>0&&spLevel(c)<=4&&!(spType(c)&128)&&!/cannot be normal summoned|must (?:first )?be special summoned/.test(spText(c));
const spUnique=cs=>[...new Map(cs.map(c=>[c.id,c])).values()];
const spCount=cs=>{const m=new Map();for(const c of cs)m.set(c.id,(m.get(c.id)||0)+1);return m;};
const spSet=c=>(c?.data?.setcodes||[]).filter(n=>Number.isSafeInteger(n)&&n>0);
const spCap=(ctx,c)=>Math.min(ctx.ownedCounts.get(c.id)||0,cardCopyLimit(ctx,c));
const spEligible=(ctx,c)=>!goalConflict(ctx,c.id)&&spCap(ctx,c)>0&&Number(ctx.marks[String(c.id)])!==-1;
function spName(group){
 const counts=new Map();
 for(const c of group.cards)for(const m of spText(c).matchAll(/"([^"]+)"/g)){
  const term=m[1];if(group.core.filter(x=>reqFamily(x,term)).length>=2)counts.set(term,(counts.get(term)||0)+1);
 }
 const inferred=[...counts].sort((a,b)=>b[1]-a[1]||a[0].length-b[0].length)[0]?.[0];
 if(inferred)return inferred.replace(/\b\w/g,x=>x.toUpperCase());
 const words=new Map();for(const c of group.core){for(const token of String(c.name||'').split(/[\s-]/).filter(t=>t.length>=3))words.set(token,(words.get(token)||0)+1);}
 return [...words].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0]||'Engine';
}
function spFieldSpecial(c,partner,goingSecond=false){
 const t=spText(c);if(!spNormal(partner)||!/special summon this card(?: \(from your hand\)| from your hand)/.test(t))return false;
 if(/^(?:during your main phase: (?:you can )?special summon this card|if you control no (?:monsters|cards),? (?:you can )?special summon this card)/.test(t))return true;
 if(goingSecond&&/if your opponent controls.{0,65}you control no (?:monsters|cards).{0,30}special summon this card/.test(t))return true;
 const m=/if you control (?:a|an|1) ("[^"]+"|[a-z-]+(?:-type)?) monster[,:]? (?:you can )?special summon this card/.exec(t);
 if(!m)return false;const p=m[1].replace(/-type$/,'');
 return p.startsWith('"')?reqFamily(partner,p.slice(1,-1)):p===String(partner.attribute||'').toLowerCase()||p===String(partner.race||'').toLowerCase();
}
function spSummonLock(c,boss){
 const t=spText(c);
 // Restriction explicitly applies to the turn that activated this self-Special.
 // If an additional effect imposes its own lock, do not conflate branches.
 const m=/special summon this card(?: \(from your hand\)| from your hand)(?:, also |\. (?:you can only use[^.]*\. )?)you cannot special summon(?: monsters)?(?: from the extra deck)?[^.]{0,100}(?:except|except for) ([a-z -]+?)(?:-type)? monsters/.exec(t);
 if(!m)return true;const kind=m[1].trim();return kind===String(boss.race||'').toLowerCase()||kind===String(boss.attribute||'').toLowerCase();
}
function spPair(a,b,extras,ctx){
 if(!spMonster(a)||!spMonster(b)||a.id===b.id)return [];
 const placement=xpNormalFamily(a,b)||xpNormalFamily(b,a)||spFieldSpecial(a,b)||spFieldSpecial(b,a);
 const out=[];
 for(const boss of extras){
  if(spType(boss)&8388608){const p=xpPairRoute(boss,a,b);if(p&&!p.opponent)out.push({bossId:boss.id,method:p.method});continue;}
  if(!placement||!spSummonLock(a,boss)||!spSummonLock(b,boss))continue;
  if(spType(boss)&67108864&&spLevel(boss)===2&&materialHint(boss,[a,b],ctx)?.code==='materials-proxy')out.push({bossId:boss.id,method:'complementary-link-material'});
  if(spType(boss)&8192&&Boolean(spType(a)&4096)!==Boolean(spType(b)&4096)&&!/cannot be used as a synchro material/.test(spText(a)+spText(b))&&materialHint(boss,[a,b],ctx)?.code==='materials-proxy')out.push({bossId:boss.id,method:'complementary-synchro-material'});
 }
 return out;
}
function spGroups(ctx,pool,extras){
 const bins=new Map();for(const c of pool.filter(spMonster))for(const code of spSet(c)){
  if(!bins.has(code))bins.set(code,[]);bins.get(code).push(c);
 }
 const groups=[];
 function pushGroup(code,related,core,explicitName=null){
  core=spUnique(core);related=spUnique(related);
  if(!core.length||related.reduce((n,c)=>n+spCap(ctx,c),0)<4)return;
  const roleCount=related.filter(c=>/special summon|add .* from your deck|(?:gy|graveyard).*add|normal summon 1|fusion summon|ritual summon/.test(spText(c))).length;
  if(!roleCount)return;
  const members=new Set(core.map(c=>c.id)),g={code,cards:related,members,core,name:explicitName,strength:roleCount+core.length*.6+core.filter(c=>ctx.deckCounts.has(c.id)).length*.35};
  g.name=g.name||spName(g);groups.push(g);
 }
 for(const [code,cards] of bins){
  if(cards.length<2||cards.reduce((n,c)=>n+spCap(ctx,c),0)<4)continue;
  const related=pool.filter(c=>spSet(c).includes(code));
  pushGroup(code,related,cards);
 }
 // Name-gated engines such as Dark Magician and Red-Eyes can have support
 // lacking setcodes altogether. Discover quoted own-resource links; don't
 // confuse a quote with a proven activation (the final gate still decides).
 const terms=new Map();
 for(const c of pool)for(const m of String(c.desc||'').matchAll(/["“]([^"”]{3,55})["”]/g)){
  const term=m[1].normalize('NFKC').toLowerCase();if(!terms.has(term))terms.set(term,m[1]);
 }
 for(const [term,n] of terms){
  const anchors=pool.filter(c=>spMonster(c)&&reqFamily(c,term)),support=pool.filter(c=>spText(c).includes('"'+term+'"')&&(!/when your opponent activates "/.test(spText(c))));
  if(!anchors.length||support.filter(c=>!anchors.some(x=>x.id===c.id)).length<2)continue;
  const related=spUnique([...anchors,...support]),core=related.filter(spMonster);
  pushGroup('text:'+term,related,core,n);
 }
 // Typed-resource engines: a race needs real typed effects (Plant recovery,
 // Fish extenders, Cyberse tutors), not just several normal bodies.
 for(const race of new Set(pool.filter(spMonster).map(c=>String(c.race||'').toLowerCase()).filter(Boolean))){
  const core=pool.filter(c=>spMonster(c)&&String(c.race||'').toLowerCase()===race);
  if(core.length<3)continue;
  const support=pool.filter(c=>resourceFit(c,core).some(e=>e.points>=5));
  if(support.length>=2)pushGroup('race:'+race,[...core,...support],core,race.replace(/\b\w/g,x=>x.toUpperCase()));
 }
 // A printed named character anchor can discover the adjacent effect engine
 // even in a tiny draft. This is a soft candidate, not an immutable lock.
 const anchors=ctx.signature.filter(c=>ctx.ownedCounts.has(c.id));
 if(anchors.length){const related=pool.filter(c=>anchors.some(a=>a.id===c.id||spText(c).includes('"'+String(a.name).toLowerCase()+'"')||spText(a).includes('"'+String(c.name).toLowerCase()+'"')||effectEdges(c).some(e=>effectTargets(c,[a],e).length)||effectEdges(a).some(e=>effectTargets(a,[c],e).length)));
  if(related.length>=3)pushGroup('signature',related,related.filter(spMonster),ctx.character?.name?ctx.character.name+' core':null);
 }
 groups.sort((a,b)=>b.strength-a.strength||String(a.code).localeCompare(String(b.code)));
 const unique=[];for(const g of groups){if(unique.some(x=>x.core.length===g.core.length&&x.core.every(c=>g.members.has(c.id))))continue;unique.push(g);if(unique.length>=8)break;}
 const variants=unique.map(g=>({groups:[g],cards:g.cards,bridges:[],name:g.name}));
 // Cross-engine bridges must have an identified summon route, not merely
 // share an Attribute or an broad setcode. Select bounded diverse pairs.
 const pairs=[];
 for(let i=0;i<unique.length;i++)for(let j=i+1;j<unique.length;j++){
  const a=unique[i],b=unique[j],bridges=[];
  const overlap=a.core.filter(c=>b.members.has(c.id)).length;if(overlap>=Math.min(a.core.length,b.core.length)*.5)continue;
  for(const x of a.core)for(const y of b.core){
   if(x.id===y.id||a.members.has(y.id)||b.members.has(x.id))continue;
   for(const p of spPair(x,y,extras,ctx))bridges.push({from:x.id,to:y.id,...p});
  }
  if(bridges.length)pairs.push({groups:[a,b],cards:spUnique([...a.cards,...b.cards]),bridges:bridges.slice(0,20),name:a.name+' + '+b.name,weight:Math.min(15,bridges.length)+a.strength+b.strength});
 }
 pairs.sort((a,b)=>b.weight-a.weight);
 return [...variants.slice(0,5),...pairs.slice(0,5)];
}
function spRoles(c,scope,extras,ctx){
 const p=balanceProfile(c,scope),t=spText(c),edges=effectEdges(c).filter(e=>!e.optional&&effectTargets(c,scope,e).length);
 const direct=edges.some(e=>e.independent&&e.zone.includes('deck'))||spNormal(c)&&scope.some(x=>xpNormalFamily(c,x));
 const fusionRoutes=extras.filter(b=>spType(b)&64).map(b=>materialHint(b,scope,ctx)).filter(m=>m?.code==='materials-proxy');
 const fusionAccess=Boolean(spType(c)&2)&&/\bfusion summon\b/.test(t)&&fusionRoutes.length>0;
 const materialCore=fusionRoutes.some(m=>m.materials?.includes(c.id));
 const conditionalStarter=fusionAccess||edges.some(e=>e.kind==='summon'&&e.zone.includes('deck')&&!e.independent)&&/discard|tribute|send.* from your hand|banish/.test(t)&&scope.filter(x=>spMonster(x)).length>=4;
 const ext=scope.some(x=>x.id!==c.id&&(spFieldSpecial(c,x)||xpNormalFamily(c,x)||xpNormalFamily(x,c)));
 const universalRecovery=/target(?:ing)? 1 monster in (?:your|either) (?:gy|graveyard); special summon (?:it|that target)/.test(t);
 const recovery=p.recovery||/banish 1 "[^"]+" monster from your (?:gy|graveyard), then target 1/.test(t)&&scope.filter(x=>spMonster(x)).length>=5||edges.some(e=>e.zone.includes('gy')||e.zone.includes('graveyard'));
 const starter=direct||p.directTutor||/if you control no monsters,? (?:you can )?special summon this card/.test(t);
 const typed=resourceFit(c,scope).some(e=>e.points>=5);
 const gated=structuralTargetGate(c,scope);
 const luaScope=Boolean(c.data?.type);
 return {p,direct,starter,conditionalStarter,fusionAccess,materialCore,ext,recovery,universalRecovery,typed,hard:gated?.hard===true||qFusionPayoffOwned(c,ctx)===false,body:p.normalBody||spNormal(c),luaScope};
}
function spMake(ctx,variant,pool,extras){
 const target=Math.max(ctx.planningMinimum,Math.min(ctx.balance.main||0,60)),coreIds=new Set(variant.cards.map(c=>c.id)),core=variant.cards.flatMap(c=>Array(Math.min(3,spCap(ctx,c))).fill(c));
 const scope=[...core,...extras],relicContext={...ctx,deck:scope,deckCounts:spCount(scope)},rows=pool.map(c=>({c,r:spRoles(c,scope,extras,ctx),core:coreIds.has(c.id),relic:Math.min(3,ctx.relics.reduce((n,x)=>n+relicMatches(c,x,relicContext).points,0))}));
 const selected=[],counts=new Map(),add=c=>{selected.push(c);counts.set(c.id,(counts.get(c.id)||0)+1);};
 // Explicit existing favorite copies are protected; other starting cards are
 // not mandatory. A candidate does not change the actual deck.
 for(const c of ctx.deck.filter(c=>!spExtra(c)&&Number(ctx.marks[String(c.id)])===1))if(selected.length<target&&(counts.get(c.id)||0)<spCap(ctx,c))add(c);
 const role=(row)=>row.r;
 function choose(){
  const stats={core:selected.filter(c=>coreIds.has(c.id)).length,starter:selected.filter(c=>rows.find(x=>x.c.id===c.id)?.r.starter).length,extend:selected.filter(c=>rows.find(x=>x.c.id===c.id)?.r.ext).length,response:selected.filter(c=>rows.find(x=>x.c.id===c.id)?.r.p.interaction).length,recover:selected.filter(c=>rows.find(x=>x.c.id===c.id)?.r.recovery).length,draw:selected.filter(c=>rows.find(x=>x.c.id===c.id)?.r.p.draw).length,bodies:selected.filter(spNormal).length};
  const candidates=[];
  for(const row of rows){
   const {c,r}=row,n=counts.get(c.id)||0;
   if(n>=spCap(ctx,c)||r.hard||effectConflict(c,selected))continue;
   const independent=r.starter||r.conditionalStarter||r.p.interaction||r.p.draw||r.recovery;
   if(!row.core&&!independent&&!r.typed&&!r.body&&!r.materialCore)continue;
   // Avoid drawing redundant pure high-level and unrelated conditional
   // cards. Support ratios scale with the game's actual minimum.
   const cap=r.starter||r.conditionalStarter&&row.core||r.ext&&row.core||r.materialCore?3:r.p.draw?2:r.recovery&&row.core?2:r.p.interaction?1:row.core&&r.body?2:1;
   if(n>=cap)continue;
   let v=row.core?4:0;
   v+=r.starter?8:0;v+=r.conditionalStarter?5:0;v+=r.fusionAccess?6:0;v+=r.materialCore?6:0;v+=r.ext?6:0;v+=r.recovery?4:0;v+=r.universalRecovery?6:0;v+=r.p.interaction?4:0;v+=r.p.draw?6:0;v+=r.body?2:0;v+=r.typed?3:0;v+=row.relic;
   if(row.core&&stats.core<target*.60)v+=4;
   if(r.starter&&stats.starter<Math.ceil(target*.22))v+=5;
   if(r.ext&&stats.extend<Math.ceil(target*.20))v+=4;
   if(r.p.interaction&&stats.response<Math.ceil(target*.13))v+=7;
   if(r.recovery&&stats.recover<Math.ceil(target*.10))v+=5;
   if(r.p.draw&&stats.draw<Math.ceil(target*.08))v+=4;
   if(r.body&&stats.bodies<Math.ceil(target*.40))v+=3;
   if(!row.core&&r.body&&!independent&&!r.typed)v-=7;
   if(r.p.high&&!r.p.namedAccess&&!r.ext)v-=7;
   if(!r.starter&&!r.ext&&n>0)v-=4*n;else v-=n*1.5;
   if(ctx.deckCounts.has(c.id))v+=.5;
   if(r.p.interaction||r.p.draw||r.recovery)v-=Math.max(0,stats.response+stats.draw+stats.recover-Math.ceil(target*.35))*.5;
   candidates.push({c,v});
  }
  candidates.sort((a,b)=>b.v-a.v||a.c.id-b.c.id);return candidates[0]?.c;
 }
 while(selected.length<target){const c=choose();if(!c)break;add(c);}
 if(selected.length<target){
  // Only low-confidence independent bodies or responses may fill the
  // shortage. Never put a hard-dead card in a proposed complete strategy.
  for(const {c,r} of rows.filter(x=>!x.r.hard&&(x.r.body||x.r.p.interaction||x.r.p.draw||x.r.recovery)).sort((a,b)=>Number(b.r.body)-Number(a.r.body)||a.c.id-b.c.id)){
   while(selected.length<target&&(counts.get(c.id)||0)<spCap(ctx,c))add(c);
  }
 }
 if(selected.length<target)return null;
 // Recheck actual deck, repair hard resource failures introduced by trimming
 // the candidate scope. A plan with a remaining hard failure is abstained.
 for(let i=0;i<selected.length;i++){
  const c=selected[i];if(!structuralTargetGate(c,selected)?.hard)continue;
  if(Number(ctx.marks[String(c.id)])===1)return null;
  const replacement=rows.filter(x=>spCap(ctx,x.c)>(counts.get(x.c.id)||0)&&!structuralTargetGate(x.c,selected)?.hard&&(x.r.body||x.r.p.interaction||x.r.p.draw||x.r.starter)).sort((a,b)=>Number(b.r.starter)-Number(a.r.starter)||Number(b.r.p.interaction)-Number(a.r.p.interaction)||a.c.id-b.c.id)[0]?.c;
  if(!replacement)return null;counts.set(c.id,counts.get(c.id)-1);selected[i]=replacement;counts.set(replacement.id,(counts.get(replacement.id)||0)+1);
 }
 if(selected.some(c=>structuralTargetGate(c,selected)?.hard))return null;
 const uniqueMain=spUnique(selected),routes=new Map();
 for(let i=0;i<uniqueMain.length;i++)for(let j=i+1;j<uniqueMain.length;j++)for(const p of spPair(uniqueMain[i],uniqueMain[j],extras,ctx))routes.set(p.bossId,(routes.get(p.bossId)||0)+1);
 const available=extras.filter(c=>materialHint(c,[...selected,...extras],ctx)?.code==='materials-proxy');
 const direct=available.filter(c=>routes.has(c.id));
 const climbs=extras.filter(c=>spType(c)&8192&&/non-tuner synchro monsters/i.test(c.desc||'')&&direct.some(x=>spType(x)&8192&&selected.some(t=>spType(t)&4096&&spLevel(t)+spLevel(x)===spLevel(c))));
 const rankedExtra=spUnique([...direct,...climbs,...available.filter(c=>!(spType(c)&8388608)||routes.has(c.id))]).map(c=>({c,v:(routes.get(c.id)||0)*8+(climbs.some(x=>x.id===c.id)?10:0)+(coreIds.has(c.id)?4:0)+(/quick effect|negate|destroy|return that target to the hand/i.test(c.desc||'')?4:0)+(ctx.deckCounts.has(c.id)?1:0)})).sort((a,b)=>b.v-a.v||a.c.id-b.c.id);
 const chosenExtra=rankedExtra.slice(0,Math.min(ctx.extraLimit??15,Math.ceil(target*.32))).map(x=>x.c);
 for(const c of ctx.deck.filter(c=>spExtra(c)&&Number(ctx.marks[String(c.id)])===1))if(!chosenExtra.some(x=>x.id===c.id)&&chosenExtra.length<(ctx.extraLimit??15))chosenExtra.push(c);
 // A Fusion method isn't a complete core unless it has an actual
 // selected compatible Fusion recipe after final Main/Extra selection.
 if(selected.some(c=>{const a=qFusionActivation(c);return a&&!chosenExtra.some(b=>(spType(b)&64)&&(!a.family||reqFamily(b,a.family))&&materialHint(b,[...selected,...chosenExtra],ctx)?.code==='materials-proxy');}))return null;
 return {main:selected,extra:chosenExtra};
}
function spEvaluate(ctx,variant,deck){
 const scope=[...deck.main,...deck.extra],unique=spUnique(deck.main),pairs=new Map();
 let cross=0;
 for(let i=0;i<unique.length;i++)for(let j=i+1;j<unique.length;j++){
  const a=unique[i],b=unique[j],routes=spPair(a,b,deck.extra,ctx);if(!routes.length)continue;
  pairs.set([a.id,b.id].sort((x,y)=>x-y).join(':'),routes);
  if(variant.groups.length>1&&variant.groups[0].members.has(a.id)!==variant.groups[0].members.has(b.id))cross++;
 }
 const roles=new Map(unique.map(c=>[c.id,spRoles(c,scope,deck.extra,ctx)])),starters=deck.main.filter(c=>roles.get(c.id).starter).length,recovery=deck.main.filter(c=>roles.get(c.id).recovery).length,interaction=deck.main.filter(c=>roles.get(c.id).p.interaction).length;
 // Same deterministic index draws across same-sized candidate lists. A
 // witnessed pair means a printed nominal route, not a played combo.
 const ordered=[...deck.main].sort((a,b)=>a.id-b.id);let starterHands=0,pairHands=0,bodyHands=0,fusionHands=0;
 const fusions=deck.extra.filter(c=>spType(c)&64);
 for(let sample=0;sample<160;sample++){
  let seed=(0x9e3779b9+Math.imul(sample+1,0x85ebca6b))>>>0;const indices=[];
  while(indices.length<Math.min(5,deck.main.length)){seed=(seed+0x6d2b79f5)>>>0;let u=seed;u=Math.imul(u^(u>>>15),u|1);u^=u+Math.imul(u^(u>>>7),u|61);const i=Math.floor(((u^(u>>>14))>>>0)/4294967296*ordered.length);if(!indices.includes(i))indices.push(i);}
  const hand=indices.map(i=>ordered[i]);if(hand.some(c=>roles.get(c.id).starter))starterHands++;
  if(hand.some(c=>roles.get(c.id).body))bodyHands++;
  if(fusions.some(c=>materialHint(c,hand,ctx)?.code==='materials-proxy'))fusionHands++;
  if(hand.some((a,i)=>hand.slice(i+1).some(b=>pairs.has([a.id,b.id].sort((x,y)=>x-y).join(':')))))pairHands++;
 }
 const conditionalAccess=deck.main.filter(c=>roles.get(c.id).conditionalStarter).length;
 const active=unique.filter(c=>roles.get(c.id).starter||roles.get(c.id).conditionalStarter||roles.get(c.id).ext||roles.get(c.id).recovery||roles.get(c.id).typed).length;
 const conflict=deck.main.filter(c=>effectConflict(c,scope)).length;
 const score=100*pairHands/160+70*fusionHands/160+35*starterHands/160+20*bodyHands/160+4*Math.min(recovery,3)+3*Math.min(interaction,Math.ceil(deck.main.length*.15))+2*Math.min(active,12)+2*Math.min(deck.extra.length,6)+Math.min(6,cross)-20*conflict;
 return {score,starterHands,pairHands,fusionHands,bodyHands,samples:160,starters,conditionalAccess,recovery,interaction,cross,conflict,routeCount:pairs.size,active};
}
function strategicPlans(ctx){
 const pool=ctx.poolCards.filter(c=>spEligible(ctx,c)&&!spExtra(c)),extras=ctx.poolCards.filter(c=>spEligible(ctx,c)&&spExtra(c));
 if(pool.reduce((n,c)=>n+spCap(ctx,c),0)<ctx.planningMinimum)return [];
 const variants=spGroups(ctx,pool,extras);
 const out=[];
 for(const v of variants){const deck=spMake(ctx,v,pool,extras);if(!deck)continue;const metrics=spEvaluate(ctx,v,deck);if(!metrics.starters&&!metrics.routeCount&&!metrics.fusionHands&&!metrics.conditionalAccess&&metrics.active<2)continue;
  out.push({name:v.name,groups:v.groups.map(g=>g.name),main:deck.main.map(c=>c.id),extra:deck.extra.map(c=>c.id),keyCards:spUnique(deck.main.filter(c=>v.cards.some(x=>x.id===c.id))).slice(0,5).map(c=>({cardId:c.id,name:c.name})),bridges:v.bridges,metrics,evidenceKind:'static-plan-hypothesis'});
 }
 out.sort((a,b)=>b.metrics.score-a.metrics.score||a.name.localeCompare(b.name));return out.slice(0,3);
}
function strategyNext(ctx,plan){
 if(!plan)return null;
 const target=[...plan.main,...plan.extra].map(id=>ctx.index.get(id)).filter(Boolean),desired=spCount(target),actual=ctx.deckCounts;
 const ref=c=>({cardId:c.id,name:c.name,copies:1});
 const missing=target.filter((c,i)=>target.slice(0,i+1).filter(x=>x.id===c.id).length>(actual.get(c.id)||0)&&spEligible(ctx,c)&&(actual.get(c.id)||0)<spCap(ctx,c));
 const main=missing.find(c=>!spExtra(c));
 const extra=missing.find(spExtra);
 const add=main||extra;if(!add)return null;
 if(!spExtra(add)&&ctx.balance.main<plan.main.length||spExtra(add)&&ctx.deck.filter(spExtra).length<plan.extra.length)return {kind:'add',remove:[],add:ref(add)};
 const surplus=ctx.deck.filter(c=>spExtra(c)===spExtra(add)&&Number(ctx.marks[String(c.id)])!==1&&(actual.get(c.id)||0)>(desired.get(c.id)||0));
 surplus.sort((a,b)=>Number(!!structuralTargetGate(b,ctx.deck)?.hard)-Number(!!structuralTargetGate(a,ctx.deck)?.hard)||Number(ctx.getScore?.(a.id,'deck')?.score||0)-Number(ctx.getScore?.(b.id,'deck')?.score||0)||a.id-b.id);
 return surplus.length?{kind:'swap',remove:ref(surplus[0]),add:ref(add)}:null;
}

/* Bounded, read-only marginal comparison. Never executes duel actions or deck changes. */
const EV_EXTRA=64|8192|8388608|67108864;
const evType=c=>Number(c?.data?.type)||0;
const evExtra=c=>Boolean(evType(c)&EV_EXTRA);
const evText=c=>String(c?.desc||'').toLowerCase().replace(/\s+/g,' ');
const evUnique=cards=>[...new Map(cards.map(c=>[c.id,c])).values()];
const evCounts=ids=>{const out=new Map();for(const id of ids)out.set(id,(out.get(id)||0)+1);return out;};
const evGet=(ctx,id)=>ctx.getScore?ctx.getScore(id,'deck'):scoreCard(id,ctx,{location:'deck'});
const evProbe=(ctx,id)=>scoreCard(id,ctx,{location:'evaluation'});
const EV_MISSING=new Set(['combo-piece-missing','lv-pair-missing','materials-missing','materials-unverified','fusion-extra-missing','target-missing','relic-penalty','engine-conflict-gy','engine-missing-response-cost','engine-missing-recruit-target','engine-missing-recovery-target']);
function evMissing(row){return row?.warnings.filter(w=>EV_MISSING.has(w.code)||w.hard===true||w.code.startsWith('xyz-missing-')).map(w=>w.code)||[];}
function evCopy(context,id,incoming){
 const ids=[...context.deckIds],at=ids.indexOf(id);if(at<0)return null;
 if(incoming)ids[at]=incoming;else ids.splice(at,1);
 const clone={...context,deckIds:ids,deck:ids.map(x=>context.index.get(x)).filter(Boolean),deckCounts:evCounts(ids)};
 // A hypothetical deck cannot inherit live scoring or cached quantities/guide/evolution.
 for(const k of ['cache','getScore','getGuide','guide','getEvolution','evolution','quantityProfiles','nativeRows','nativeAffinityRows','nativeAffinityStatus','nativeRevision','physicalPool','selectedIndices','jointExtraBaseline','jointCollectionPlans'])delete clone[k];
 clone.synchroPlan=synchroIntent(clone);clone.xyzPlan=xyzIntent(clone);clone.balance=balanceSnapshot(clone);return clone;
}
function evResponse(card,profile){
 if(!profile.interaction)return null;const t=evText(card);
 if(/during your opponent.s main phase.{0,80}(?:send|discard) this card from your hand.{0,180}negate the effects/.test(t))return 'hand-negation';
 if(/negate (?:the |that |its )?effects?|effects are negated/.test(t))return 'negation';
 if(/take control of it/.test(t))return 'control';
 if(/destroy.{0,70}spell\/?trap|spell\/trap.{0,50}destroy|spell and trap cards/.test(t))return 'backrow';
 if(/destroy all monsters|destroy all your opponent.s attack position monsters/.test(t))return 'wipe';
 if(/declares an attack|attacking monster|cannot declare an attack/.test(t))return 'battle';
 if(/battle position/.test(t))return 'position';
 return 'other';
}
function evDiversity(ctx){
 const kinds=new Set();
 for(const c of ctx.deck.filter(c=>!evExtra(c))){const kind=evResponse(c,balanceProfile(c,ctx.deck));if(kind)kinds.add(kind);}
 return kinds.size;
}
function evContribution(row){
 if(!row)return 0;
 // Do not reward family-only set-code collisions or conditional catalogue associations.
 let value=0;
 for(const e of row.evidence){
  if(e.code==='deck-reference'&&row.roles.some(r=>['search','extend','recover','interact','tuner'].includes(r)))value+=2;
  // Ordinary revival material is substitutable; never protect every Level
  // 2 body as a distinct engine. Actual Extra coverage is checked after cuts.
  if(e.code==='synchro-revival-material')value+=2;
  if(['synchro-material-extender','synchro-revival-extender','synchro-normal-extender','synchro-family-extender','synchro-gy-setup','synchro-access','synchro-token-payoff'].includes(e.code))value+=Math.min(3,Number(e.points)||1);
  if(e.code==='nominal-extra-role')value+=1;
  if(e.code.startsWith('xyz-')&&e.role)value+=Math.min(7,e.points||0);
  if(e.code.startsWith('resource-')||e.code.startsWith('engine-'))value+=Math.min(7,e.points||0);
  if(e.code==='relic-stat')value+=1;
 }
 return Math.min(7,value);
}
// Compare independent level 1–4 bodies with the deck already at quota.
// Count only structured, positive own-stat modifiers. Never credit a conditional
// summon, a locked effect, an unowned copy or a printed target we do not have.
function fieldStats(card, evidence) {
 const gain=stat=>evidence.filter(e=>e.code==='relic-stat'&&e.stat===stat)
   .reduce((n,e)=>n+Math.max(0,Number(e.value)||0),0);
 return {atk:(Number(card.atk??card.data?.attack)||0)+gain('atk'),
   def:(Number(card.defense??card.data?.defense)||0)+gain('def')};
}
function expendableNormal(ctx,card) {
 if(!balNormal(card)||!(balType(card)&16)||balType(card)&(32|4096|16777216)||
    Number(ctx.marks[card.id])===1)return false;
 if(ctx.deckCounts.get(card.id)>1)return true;
 return !ctx.deck.some(c=>c.id!==card.id&&(
    exactMentions(c.desc||'').includes(normalize(card.name))||
    /normal monster/i.test(c.desc||'')||describes(c,card)));
}
function bodyUpgrade(ctx,card,evidence,warnings){
 if(!ctx.balance?.active||ctx.balance.main<ctx.planningMinimum||!balNormal(card)||
   !Number.isFinite(card.atk)||card.atk<1400||warnings.some(w=>w.hard||EV_MISSING.has(w.code)||
   ['player-avoid','deck-at-limit','copy-target-reached','summon-lock','xyz-fallback-body'].includes(w.code)))return null;
 const stats=fieldStats(card,evidence);
 // Bind the shortlist to this snapshot, not to the evolving run.
 let choices=bodyOuts.get(ctx);
 if(!choices){
   choices=evUnique(ctx.deck).filter(c=>expendableNormal(ctx,c)).map(c=>({
    id:c.id,...fieldStats(c,ctx.relics.flatMap(r=>relicMatches(c,r,ctx).hits))}));
   bodyOuts.set(ctx,choices);
 }
 const replaced=choices.filter(old=>old.id!==card.id&&stats.atk>=old.atk+300&&stats.def>=old.def-300&&
     stats.atk-old.atk+.35*(stats.def-old.def)>=400).sort((a,b)=>a.atk-b.atk||a.def-b.def);
 return replaced.length?{cardIds:replaced.map(c=>c.id),atk:stats.atk,def:stats.def}:null;
}
const bodyOuts=new WeakMap();
function evPower(c){return Math.max(0,Number(c?.atk??c?.data?.attack)||0)+Math.max(0,Number(c?.defense??c?.data?.defense)||0)*.35;}
// A printed body is not equal to an accessible engine. Only promote a body
// fallback over weak Normal Monsters when the actual stats materially improve.
const evVanilla=c=>Boolean(evType(c)&16)&&!evExtra(c);
function evBodyUpgrade(old,next,oldRow,nextRow){
 if(!evVanilla(old)||evContribution(oldRow)>1||evContribution(nextRow)<evContribution(oldRow))return false;
 const a=Number(old.atk??old.data?.attack)||0,d=Number(old.defense??old.data?.defense)||0,b=Number(next.atk??next.data?.attack)||0,e=Number(next.defense??next.data?.defense)||0;
 // Do not exchange a useful defender for a trivial attacker stat increase.
 return b>=a&&e>=d&&(b-a>=400||e-d>=500||evPower(next)-evPower(old)>=500);
}
function evLiveBodyRole(old,next,oldRow,nextRow,ctx){
 if(!evVanilla(old)||evContribution(oldRow)>1||evVanilla(next))return false;
 const a=balanceProfile(old,ctx.deck),b=balanceProfile(next,ctx.deck);
 if(!b.normalBody||a.nominalAccess||a.directTutor||a.search||a.recovery||a.interaction)return false;
 return b.nominalAccess||b.directTutor||b.search||b.recovery||nextRow?.evidence.some(e=>e.code==='engine-spell-counter-access');
}
function evMaterialMap(ctx){
 const out=new Map();for(const c of evUnique(ctx.deck.filter(evExtra)))out.set(c.id,materialHint(c,ctx.deck,ctx)?.code||'materials-unverified');return out;
}
function evProtected(ctx,c){
 if((ctx.deckCounts.get(c.id)||0)===1&&(balType(c)&16)&&ctx.deck.some(other=>other.id!==c.id&&exactMentions(other.desc).includes(normalize(c.name))))return true;
 // Favorite marks and named loadout anchors remain user-owned decisions.
 if(Number(ctx.marks[String(c.id)])===1||goalPriority(ctx,c.id)>0&&ctx.deckCounts.get(c.id)===1)return true;
 // A character's starter collection is not sacred: weak signature cards may
 // be replaced. Preserve only actual high-value last-copy access/payoffs below.
 // Keep the last copy of an established distinct access or GY payoff. Its
 // nominal availability is not interchangeable with another random starter.
 return (ctx.deckCounts.get(c.id)||0)===1&&evGet(ctx,c.id)?.evidence.some(e=>['engine-cost-access','engine-gy-payoff','engine-banish-extender','engine-hand-placement'].includes(e.code)&&e.points>=7);
}
function evCandidateRole(c,p,row){
 return p.normalBody||p.interaction||p.search||p.draw||p.recovery||p.nominalAccess||evContribution(row)>0||evExtra(c);
}
function evTrimAssessment(ctx,card,row){
 const p=balanceProfile(card,ctx.deck),t=evText(card),selected=ctx.deck.filter(c=>!evExtra(c));
 const dead=evMissing(row).length>0;
 const ritual=/\britual summon|\britual spell|\britual monster/.test(t);
 const ritualLive=selected.some(c=>c.id!==card.id&&((evType(c)&128)&&evType(c)&1||evType(c)&2&&/ritual summon/.test(evText(c))));
 const orphanRitual=ritual&&!ritualLive&&!ctx.signature.some(c=>c.id===card.id)&&evContribution(row)<=1;
 const flipBounce=/^flip:.*(?:return|send).{0,80}(?:hand|owner.s hand)/.test(t);
 const superiorFlip=flipBounce&&/\b(?:select|target) 1 monster/.test(t)&&selected.some(c=>c.id!==card.id&&/^flip:.*(?:up to|target) 2 monsters.*return.*hand/.test(evText(c)));
 const slowRedundant=flipBounce&&ctx.balance.interaction>=Math.max(3,ctx.balance.interactionGoal)&&!ctx.signature.some(c=>c.id===card.id);
 const core=p.tuner||p.directTutor||p.nominalAccess||p.recovery||p.search||p.draw||evContribution(row)>=3||ctx.signature.some(c=>c.id===card.id)&&evContribution(row)>=2;
 return {dead,orphanRitual,superiorFlip,slowRedundant,core,weak:dead?10:orphanRitual?7:superiorFlip?6:slowRedundant?3:0};
}
function evIdentifiedCoreCount(ctx){
 return ctx.deck.filter(c=>{if(evExtra(c))return false;const p=balanceProfile(c,ctx.deck);return !namedSummonGate(c,ctx)&&(p.directTutor||p.nominalAccess||p.recovery||p.search||p.draw||p.tuner||evContribution(evGet(ctx,c.id))>=3);}).length;
}
function evDeadSlots(ctx){
 return ctx.deck.filter(c=>!evExtra(c)&&!balanceProfile(c,ctx.deck).normalBody&&(structuralTargetGate(c,ctx.deck)?.hard||namedSummonGate(c,ctx)||qFusionPayoffOwned(c,ctx)===false||gyBanishCostWarning(c,ctx)?.hard||printedSupportGate(c,ctx)?.hard)).length;
}
function evXyzReach(ctx){
 return ctx.xyzPlan?.paths.filter(p=>p.paths.length).length||0;
}
// Two distinct cards in an opening five, not a simulated resolution.
// Only count unconditional hand deployment or an immediate Normal trigger.
function evOpeningPairs(ctx){
 const lines=new Map(),n=ctx.balance.main;
 for(const c of evUnique(ctx.deck.filter(c=>!evExtra(c)))){
  const spell=(balType(c)&BAL_BITS.SPELL)&&/^special summon 1 /.test(evText(c));
  if(!spell&&!balNormal(c))continue;
  for(const e of effectEdges(c)){
   if(e.kind!=='summon'||e.zone!=='hand'||(spell?e.activationClause?.trim():!/^(when|if) this card is normal summoned: (you can )?$/.test(e.activationClause||'')))continue;
   const targets=effectTargets(c,ctx.deck,e).filter(t=>t.id!==c.id&&balNormal(t));
   if(!targets.length||evMissing(evGet(ctx,c.id)).length)continue;
   const a=ctx.deckCounts.get(c.id),b=targets.reduce((sum,t)=>sum+ctx.deckCounts.get(t.id),0);
   lines.set(c.id,{name:c.name,prob:1-openingMiss(n,a)-openingMiss(n,b)+openingMiss(n,a+b)});
  }
 }
 return lines;
}
// Only waive the generic body test for understood text. An unclassified
// effect may be the deck's starter even if the role parser has no tag.
function evIsolatedNormal(ctx,c){
 if(evVanilla(c))return true;
 const text=evText(c);
 if(/^if this card inflicts battle damage to your opponent by battle with a monster: gain lp equal to the battle damage inflicted\.?$/.test(text))return true;
 const m=/^(?:when|if) this card is normal summoned: you can special summon 1 level \d+ or lower "([^"]+)" monster from your hand\.?$/.exec(text);
 // Check the family name independently too: an effect parser may miss
 // a hyphenated subfamily, so absence of parsed edges alone isn't proof.
 return !!m&&!ctx.deck.some(x=>x.id!==c.id&&normalize(x.name).includes(normalize(m[1])))&&
  effectEdges(c).some(e=>e.kind==='summon'&&e.zone==='hand'&&!effectTargets(c,ctx.deck,e).length);
}
function evMarginCut(before,after,c,row){
 const a=before.balance,b=after.balance,p=balanceProfile(c,before.deck);
 if(a.main<=before.planningMinimum||!balNormal(c)||!row||!evIsolatedNormal(before,c)||row.roles.some(r=>r!=='extend')||evContribution(row)||
    p.tuner||p.directTutor||p.nominalAccess||p.namedAccess||p.draw||p.recovery||p.search||p.interaction||
    before.signature.some(x=>x.id===c.id)||goalPriority(before,c.id)>0||
    row.evidence.some(e=>e.code==='deck-reference'||e.code.startsWith('engine-')||e.code.startsWith('resource-')))return null;
 // Never spend a known material or partner for a marginal density gain.
 if(before.deck.some(x=>x.id!==c.id&&(exactMentions(x.desc).includes(normalize(c.name))||
    effectEdges(x).some(e=>effectTargets(x,[c],e).length))))return null;
 if(b.bodyGap>1||a.bodyGap||b.openingNoBody==null||
    b.openingNoBody>.06||b.openingNoBody-a.openingNoBody>.013||
    ['interaction','directTutor','nominalAccess','search','recovery','draw'].some(k=>b[k]<a[k]))return null;
 // Credit a low-stat recruiter only as a spare Normal, never as an
 // unconditional opening search. Require a real remaining Deck target.
 if(b.bodyGap&&!after.deck.some(x=>balNormal(x)&&!balanceProfile(x,after.deck).normalBody&&
   evGet(after,x.id)?.evidence.some(e=>e.code==='engine-battle-recruiter'&&e.cardIds?.some(id=>id!==x.id&&after.deckCounts.has(id)))))return null;
 // Risk and pair access are separate estimates, not interchangeable points.
 const lines=evOpeningPairs(before),next=evOpeningPairs(after);
 let best=null;
 for(const [id,line] of lines){
  const prob=next.get(id)?.prob;
  if(!prob||prob<line.prob)return null;
  if(!best||prob-line.prob>best.delta)best={name:line.name,before:line.prob,after:prob,delta:prob-line.prob};
 }
 if(!best||best.delta<.005)return null;
 return best;
}
// Compare exact same-type opening pair probabilities before and after a
// replacement (not a hypothetical extra copy). Only no-Normal sequences
// count here; this is a bounded risk trade-off, not proof of a winning hand.
const evFreePairMemo=new WeakMap();
function evFreePairAccess(ctx){
 if(evFreePairMemo.has(ctx))return evFreePairMemo.get(ctx);
 let result=new Map();const n=ctx.balance.main,counts=ctx.deckCounts;
 for(const c of evUnique(ctx.deck.filter(xpXyz))){
  const paths=xpPathsFor(c,ctx.deck,ctx).filter(p=>p.normalCost===0&&p.cards.length===2&&p.cards[0]!==p.cards[1]);
  for(const path of paths){const key=c.id+':'+[...path.cards].sort((a,b)=>a-b).join(':');result.set(key,xpOpeningPair(n,counts.get(path.cards[0])||0,counts.get(path.cards[1])||0));}
 }
 evFreePairMemo.set(ctx,result);return result;
}
function evFreePlacementTrade(before,after,old,newCard,oldRow){
 if(!newCard||!xpMain(newCard)||!xpMain(old)||evContribution(oldRow)>1||evProtected(before,old))return null;
 const a=before.balance,b=after.balance;
 if(b.bodyGap>a.bodyGap+1||b.openingNoBody==null||a.openingNoBody==null||b.openingNoBody>.065||b.openingNoBody-a.openingNoBody>.025)return null;
 const prior=evFreePairAccess(before),next=evFreePairAccess(after);let best=null;
 for(const [key,p] of prior)if((next.get(key)||0)+1e-8<p)return null;
 for(const [key,p] of next)if(key.split(':').slice(1).map(Number).includes(newCard.id)){const from=prior.get(key)||0,delta=p-from;if(!best||delta>best.delta)best={from,to:p,delta};}
 return best?.delta>=.02?best:null;
}
function evDelta(before,after,old,newCard,oldRow,newRow,baseMaterials,baseDiversity){
 if(!after)return null;
 const a=before.balance,b=after.balance,changes=[],reasons=[];
 const margin=!newCard&&evMarginCut(before,after,old,oldRow),freeTrade=newCard&&evFreePlacementTrade(before,after,old,newCard,oldRow);
 let points=0;
 function add(code,from,to,weight,positive=true){
  if(from===to)return;
  const delta=positive?to-from:from-to;
  points+=delta*weight;changes.push({code,before:from,after:to,delta});if(delta>0)reasons.push(code);
 }
 // Hard floor: cannot worsen a currently missing core resource or sacrifice an already
 // accessible selected Extra monster. This is intentionally conservative.
 if(b.main<Math.min(a.main,before.planningMinimum)||(b.bodyGap>a.bodyGap&&!margin&&!freeTrade)||b.interactionGap>a.interactionGap||
    b.directTutor<Math.min(2,a.directTutor)||b.nominalAccess<Math.min(3,a.nominalAccess)||b.recovery<Math.min(2,a.recovery)||b.draw<Math.min(1,a.draw)||b.search<Math.min(3,a.search))return null;
 if(a.tuners>0&&before.synchroPlan&&(!after.synchroPlan||b.tuners===0||b.nonTuners===0||b.tuners<a.tuners&&a.tuners<=Math.ceil(a.planningMinimum*.15)||b.nonTuners<a.nonTuners&&a.nonTuners<=a.tuners+2&&Number(old.level??old.data?.level)>0&&Number(old.level??old.data?.level)<=4))return null;
 if(evXyzReach(after)<evXyzReach(before))return null;
 if(!qualityPreserved(before,after))return null;
 const materials=evMaterialMap(after);
 for(const [id,status] of baseMaterials)if(status==='materials-proxy'&&after.deckCounts.has(id)&&materials.get(id)!=='materials-proxy')return null;
 // A selected searcher or printed named gate must not lose a known partner. Inspect only
 // retained cards referring to the removed name and all selected summon/tutor requirements.
 if(!after.deckCounts.has(old.id)){
  for(const card of evUnique(after.deck)){
   if(card.id===newCard?.id)continue;
   const prior=evGet(before,card.id);
   const references=prior?.evidence.some(e=>e.cardIds?.includes(old.id)||e.targets?.some(t=>t&&typeof t==='object'&&t.partnerId===old.id));
   if(!references&&!prior?.roles.includes('search')&&!evExtra(card))continue;
   const changed=evProbe(after,card.id),previous=new Set(evMissing(prior));
   if(evMissing(changed).some(w=>!previous.has(w)))return null;
  }
 }
  if(newCard){
   const next=evProbe(after,newCard.id);
   if(goalPriority(before,newCard.id)>goalPriority(before,old.id)){
    points+=goalPriority(before,newCard.id)-goalPriority(before,old.id);reasons.push('evolve-goal');
   }
   const stronger=newRow?.evidence.find(e=>e.code==='body-upgrade');
   const upgrade=stronger?.cardIds.includes(old.id);
   if(stronger&&!upgrade&&newRow.score<=7&&evContribution(newRow)<=1)return null;
   if(upgrade){
    const from=fieldStats(old,oldRow.evidence),to=fieldStats(newCard,next.evidence);
    points+=3+Math.min(3,Math.floor((to.atk-from.atk)/400));
    changes.push({code:'evolve-body',before:from.atk,after:to.atk,delta:to.atk-from.atk});
    reasons.push('evolve-body','evolve-power');
   }
  if(evMissing(next).length)return null;
  if(evContribution(oldRow)>=4&&evContribution(next)<evContribution(oldRow)&&!(oldRow?.copyAdvice?.selected>oldRow?.copyAdvice?.target)&&!evMissing(oldRow).length)return null;
  // Do not replace an independent recommendation with an unreviewable summon lock.
  if(next.warnings.some(w=>w.code==='summon-lock')&&!oldRow?.warnings.some(w=>w.code==='summon-lock')&&!next.evidence.some(e=>e.code==='resource-typed-recovery'&&e.targetCount>=3&&e.normalRestriction))return null;
  if(evExtra(newCard)&&materials.get(newCard.id)!=='materials-proxy')return null;
  if(evExtra(old)&&baseMaterials.get(old.id)==='materials-proxy'&&materials.get(newCard.id)!=='materials-proxy')return null;
  add('evolve-connected',evContribution(oldRow),evContribution(next),1);
  const oldProfile=balanceProfile(old,before.deck),newProfile=balanceProfile(newCard,after.deck);
  // A one-slot statistical deficit after a cautious cut is not a reason to
  // trade an active engine role back for a generic body.
  if(a.main>before.planningMinimum&&a.bodyGap===1&&a.openingNoBody!=null&&a.openingNoBody<=.06&&
     newProfile.normalBody&&!evContribution(next)&&!next.roles.length&&evContribution(oldRow)>0&&!evMissing(oldRow).length)return null;
  // Preserve a known typed resource role against a generic body even if the body has higher ATK.
  if(oldRow?.evidence.some(e=>e.code.startsWith('resource-')&&e.points>=5&&e.targetCount>=2)&&!next.evidence.some(e=>e.code.startsWith('resource-')&&e.points>=5)&&!newProfile.nominalAccess&&!newProfile.directTutor&&!newProfile.recovery&&!newProfile.interaction)return null;
  if(evLiveBodyRole(old,newCard,oldRow,next,after)){points+=3;reasons.push('evolve-connected');}
  if(!upgrade&&oldProfile.normalBody&&newProfile.normalBody&&evPower(newCard)-evPower(old)>=500&&evContribution(next)>=evContribution(oldRow)){
   points+=2;reasons.push('evolve-power');
  }
  if(evExtra(old)&&baseMaterials.get(old.id)!=='materials-proxy'&&materials.get(newCard.id)==='materials-proxy'){points+=5;reasons.push('evolve-extra-access');}
  // A full Main can improve by creating access to an owned Extra card that
  // has not been selected yet. Recheck after the actual proposed removal.
  if(!evExtra(old)&&!evExtra(newCard)&&before.deck.filter(evExtra).length<before.extraLimit){
   const gains=(newRow?.evidence.find(e=>e.code==='extra-bridge')?.cardIds||[]).filter(id=>!before.deckCounts.has(id)&&materialHint(before.index.get(id),after.deck,after)?.code==='materials-proxy');
   if(gains.length){points+=Math.min(5,3+gains.length);reasons.push('evolve-extra-access');}
  }
 }
 if(!margin&&!freeTrade)add('evolve-bodies',a.bodyGap,b.bodyGap,4,false);
 if(freeTrade){points+=3;const pct=x=>Number((x*100).toFixed(2));changes.push({code:'evolve-free-placement',before:pct(freeTrade.from),after:pct(freeTrade.to),delta:pct(freeTrade.delta)},{code:'evolve-risk',before:pct(a.openingNoBody),after:pct(b.openingNoBody),delta:pct(b.openingNoBody-a.openingNoBody)});reasons.push('evolve-free-placement');}
 add('evolve-responses',a.interactionGap,b.interactionGap,4,false);
 add('evolve-diversity',baseDiversity,evDiversity(after),3);
 add('evolve-recovery',Math.min(2,a.recovery),Math.min(2,b.recovery),4);
 add('evolve-draw',Math.min(2,a.draw),Math.min(2,b.draw),4);
 add('evolve-access',a.directTutor+a.nominalAccess,b.directTutor+b.nominalAccess,4);
 add('evolve-dependent',a.dependent,b.dependent,2,false);
 add('evolve-dead',evDeadSlots(before),evDeadSlots(after),8,false);
 add('evolve-xyz-routes',evXyzReach(before),evXyzReach(after),4);
 if(before.synchroPlan&&after.synchroPlan){const qa=materialQuality(before),qb=materialQuality(after);add('evolve-token-material',qa.tokenCopies,qb.tokenCopies,3);add('evolve-hand-pair-density',Math.min(10,qa.deployablePairCopies),Math.min(10,qb.deployablePairCopies),.5);}
 const ow=evGet(before,old.id),excess=ow?.copyAdvice&&ow.copyAdvice.selected>ow.copyAdvice.target;
 if(excess&&(!newCard||newCard.id!==old.id)){points+=3;reasons.push('evolve-excess');}
 if(!newCard){
  const po=balanceProfile(old,before.deck),assessment=evTrimAssessment(before,old,oldRow);
  if(a.main<=before.planningMinimum||evExtra(old)||evProtected(before,old))return null;
  // Do not universalize a low ATK/flip label. A cut must remove a dead,
  // orphaned, explicitly redundant or over-target non-core slot.
  if(!margin&&!excess&&!assessment.weak&&!(po.dependent&&evContribution(oldRow)<=1))return null;
  // Quantity targets alone cannot prove that a live recruiter is expendable.
  if(!assessment.dead&&(assessment.core||po.interaction||po.recovery||po.namedAccess||
     oldRow.roles.some(r=>['search','recover','interact','tuner'].includes(r))||
     oldRow.evidence.some(e=>e.code==='engine-battle-recruiter'&&e.cardIds?.some(id=>after.deckCounts.has(id)))))return null;
  if(po.normalBody&&!assessment.dead&&a.bodyGap>0)return null;
  if(b.openingNoBody==null||a.openingNoBody==null||(!margin&&b.openingNoBody>a.openingNoBody+1e-8)||evDiversity(after)<baseDiversity)return null;
  if(margin){
   const pct=x=>Number((x*100).toFixed(2));
   changes.push({code:'evolve-pair',name:margin.name,before:pct(margin.before),after:pct(margin.after),delta:pct(margin.delta)},
    {code:'evolve-risk',before:pct(a.openingNoBody),after:pct(b.openingNoBody),delta:pct(b.openingNoBody-a.openingNoBody)});
   reasons.unshift('evolve-pair','evolve-risk');
   // Do not rank this as a proven upgrade. Only retain a positive density case.
   points+=1;
  }
  const coreBefore=evIdentifiedCoreCount(before),coreAfter=evIdentifiedCoreCount(after);
  if(coreBefore>0&&coreAfter===coreBefore){
   const from=1-openingMiss(a.main,coreBefore),to=1-openingMiss(b.main,coreAfter);
   if(to>from){points+=2+Math.min(3,Math.floor((to-from)*100));changes.push({code:'evolve-density',before:Number((from*100).toFixed(1)),after:Number((to*100).toFixed(1)),delta:Number(((to-from)*100).toFixed(1))});reasons.push('evolve-density');}
  }
  if(assessment.weak){points+=assessment.weak;reasons.push(assessment.dead?'evolve-unusable':assessment.orphanRitual?'evolve-orphan':assessment.superiorFlip?'evolve-outclassed':'evolve-low-impact');}
  points+=1;reasons.push('evolve-size');
 }

 if(points<3||!reasons.length)return null;
 return {remove:{cardId:old.id,name:old.name,copies:1},add:newCard?{cardId:newCard.id,name:newCard.name,copies:1,newlyAcquired:before.newCardIds?.has(newCard.id)||false}:null,kind:newCard?'swap':'remove',section:evExtra(old)?'extra':'main',points,changes,reasons:[...new Set(reasons)],evidenceKind:'static-hypothesis'};
}
/* Compare complete alternatives, not a series of independently approved swaps.
 * Search directed two-card engines from the physical collection plus disjoint
 * individually useful swaps; extend a linked pair with a third proven slot.
 * Final-state gates run once on the combined deck: no intermediate claims. */
function evPackageClone(context,outs,ins){
 let ids=[...context.deckIds];
 for(const c of outs){const i=ids.indexOf(c.id);if(i<0)return null;ids.splice(i,1);}
 ids.push(...ins.map(c=>c.id));
 const next={...context,deckIds:ids,deck:ids.map(x=>context.index.get(x)).filter(Boolean),deckCounts:evCounts(ids)};
 for(const k of ['cache','getScore','getGuide','guide','getEvolution','evolution','quantityProfiles','nativeRows','nativeAffinityRows','nativeAffinityStatus','nativeRevision','physicalPool','selectedIndices','jointExtraBaseline','jointCollectionPlans'])delete next[k];
 next.synchroPlan=synchroIntent(next);next.xyzPlan=xyzIntent(next);next.balance=balanceSnapshot(next);
 return next;
}
function evPackageMetrics(ctx,score){
 const key=evUnique(ctx.deck.filter(c=>!evExtra(c)));
 const connected=key.reduce((n,c)=>n+Math.min(7,evContribution(score(c.id))),0);
 const b=ctx.balance;
 return {connected,dead:evDeadSlots(ctx),xyzRoutes:evXyzReach(ctx),bodyGap:b.bodyGap,interactionGap:b.interactionGap,diversity:evDiversity(ctx),access:b.directTutor+b.nominalAccess,recovery:b.recovery,draw:b.draw,dependent:b.dependent};
}
function evPackageSafe(before,after,outs,ins,baseMaterials,getScore){
 if(!after)return false;
 const a=before.balance,b=after.balance;
 if(after.deck.filter(evExtra).length>(before.extraLimit??15)||a.main!==b.main||b.main<Math.min(a.main,before.planningMinimum)||b.bodyGap>a.bodyGap||b.interactionGap>a.interactionGap||
 b.directTutor<Math.min(2,a.directTutor)||b.nominalAccess<Math.min(3,a.nominalAccess)||b.recovery<Math.min(2,a.recovery)||b.draw<Math.min(1,a.draw)||b.search<Math.min(3,a.search))return false;
 if(before.synchroPlan&&(!after.synchroPlan||!b.tuners||!b.nonTuners||b.tuners<a.tuners&&a.tuners<=Math.ceil(a.planningMinimum*.15)))return false;
 if(evXyzReach(after)<evXyzReach(before))return null;
 if(!qualityPreserved(before,after))return null;
 const materials=evMaterialMap(after);
 for(const [id,status] of baseMaterials)if(status==='materials-proxy'&&after.deckCounts.has(id)&&materials.get(id)!=='materials-proxy')return false;
 const cache=new Map(),probe=id=>{if(!cache.has(id))cache.set(id,evProbe(after,id));return cache.get(id);};
 for(const c of ins)if(goalConflict(before,c.id)||evMissing(probe(c.id)).length||after.deckCounts.get(c.id)>cardCopyLimit(before,c)||after.deckCounts.get(c.id)>before.ownedCounts.get(c.id))return false;
 for(const c of ins){const earlier=xpNormalRevivalLine(c,before),later=xpNormalRevivalLine(c,after);if(earlier?.supplierIds.length&&!later?.supplierIds.length)return false;}
 for(const c of evUnique(after.deck)){
  if(ins.some(n=>n.id===c.id))continue;
  const prior=getScore(c.id),seen=new Set(evMissing(prior));
  if(evMissing(probe(c.id)).some(w=>!seen.has(w)))return false;
 }
 // Recalculate all roles with the exact final selection. Protect the current
 // engine's high-confidence contribution, not merely the printed ATK.
 for(const c of outs){
  const row=getScore(c.id),p=balanceProfile(c,before.deck);
  if((evContribution(row)>=5||p.recovery||p.directTutor)&&!evMissing(row).length&&evContribution(row)>Math.max(...ins.map(x=>evContribution(probe(x.id)))))return false;
 }
 return {probe};
}
function* evPackageAdvice(context,removals,singles,baseMaterials,getScore){
 const open=context.poolCards.filter(c=>!evExtra(c)&&(context.ownedCounts.get(c.id)||0)>(context.deckCounts.get(c.id)||0)&&(context.deckCounts.get(c.id)||0)<cardCopyLimit(context,c)&&Number(context.marks[String(c.id)])!==-1);
 const byId=new Map(open.map(c=>[c.id,c])),seen=new Map();
 function addGroup(cards,links=[],extraOuts=[]){
  if(cards.length<2||cards.length>3||new Set(cards.map(c=>c.id)).size!==cards.length)return;
  const key=cards.map(c=>c.id).sort((a,b)=>a-b).join(':');
  const rank=cards.reduce((sum,c)=>sum+Math.min(20,getScore(c.id)?.score||0),0)+links.length*12;
  const prior=seen.get(key);if(!prior||rank>prior.rank)seen.set(key,{cards,links,rank,extraOuts});
 }
 for(const provider of open)for(const edge of effectEdges(provider)){
  if(edge.optional||!edge.independent||!edge.zone.includes('deck'))continue;
  for(const target of effectTargets(provider,open,edge)){
   // Both pieces are real owned cards. Avoid rewarding arbitrary vanilla bodies
   // just because a generic recruiter can reach them.
   if(!/special summon|negate|destroy|add |draw |token/.test(evText(target)))continue;
   addGroup([provider,target],[{from:provider.id,to:target.id,kind:edge.kind,premise:edge.premise}]);
  }
 }
 const good=singles.filter(p=>p.kind==='swap'&&p.section==='main'&&byId.has(p.add.cardId)).slice(0,12);
 for(let i=0;i<Math.min(6,good.length);i++)for(let j=i+1;j<Math.min(8,good.length);j++){
  const a=good[i],b=good[j];if(a.remove.cardId!==b.remove.cardId&&a.add.cardId!==b.add.cardId)addGroup([byId.get(a.add.cardId),byId.get(b.add.cardId)],[],[a.remove.cardId,b.remove.cardId]);
 }
 const linked=[...seen.values()].filter(g=>g.links.length).sort((a,b)=>b.rank-a.rank).slice(0,4);
 for(const g of linked)for(const p of good.slice(0,3))if(!g.cards.some(c=>c.id===p.add.cardId))addGroup([...g.cards,byId.get(p.add.cardId)],g.links,[p.remove.cardId]);
 const groups=[...seen.values()].sort((a,b)=>b.rank-a.rank||a.cards[0].id-b.cards[0].id).slice(0,10);
 const weak=removals.filter(x=>!evExtra(x.card)).sort((a,b)=>b.weakness-a.weakness||a.card.id-b.card.id).slice(0,8).map(x=>x.card);
 const base=evPackageMetrics(context,getScore),out=[];
 let checked=0;
 for(const group of groups){
  const n=group.cards.length,eligible=weak.filter(c=>!group.cards.some(x=>x.id===c.id)),sets=[];
  const suggestedOut=group.extraOuts.map(id=>context.index.get(id)).filter(c=>c&&eligible.some(x=>x.id===c.id));
  const lead=[...new Map([...suggestedOut,...eligible].map(c=>[c.id,c])).values()].slice(0,n);if(lead.length===n)sets.push(lead);
  // Explore a bounded set of alternative cuts, so one protected role cannot
  // silently hide a viable multi-card improvement.
  for(let i=1;i<=2;i++){const alt=eligible.slice(i,i+n);if(alt.length===n&&!sets.some(s=>s.map(c=>c.id).join(',')===alt.map(c=>c.id).join(',')))sets.push(alt);}
  for(const cuts of sets){
   yield;checked++;const after=evPackageClone(context,cuts,group.cards),safe=evPackageSafe(context,after,cuts,group.cards,baseMaterials,getScore);if(!safe)continue;
   const now=evPackageMetrics(after,safe.probe),changes=[],weights={connected:1,dead:-8,xyzRoutes:4,bodyGap:-4,interactionGap:-4,diversity:3,access:4,recovery:3,draw:3,dependent:-2};
   let points=0;for(const [k,w] of Object.entries(weights)){const delta=(now[k]-base[k])*w;if(delta){points+=delta;changes.push({code:k,before:base[k],after:now[k],delta});}}
   // A directed pair is evidence only when the exact provider and target
   // remain present after all replacements.
   if(group.links.length)points+=4*group.links.length;
   if(points<6||!changes.some(c=>c.delta>0))continue;
   const cardRef=c=>({cardId:c.id,name:c.name,copies:1});
   out.push({kind:'package',remove:cuts.map(cardRef),add:group.cards.map(c=>({...cardRef(c),newlyAcquired:context.newCardIds?.has(c.id)||false})),links:group.links,changes,points,conditions:group.cards.flatMap(c=>safe.probe(c.id).warnings.filter(w=>w.code==='summon-lock'||w.code==='board-conditions').map(w=>({cardId:c.id,code:w.code,restriction:w.restriction||null}))),evidenceKind:'static-hypothesis'});
  }
 }
 out.sort((a,b)=>b.points-a.points||b.links.length-a.links.length||a.remove[0].cardId-b.remove[0].cardId);
 const best=[],used=new Set();
 for(const p of out){const key=p.add.map(c=>c.cardId).sort((a,b)=>a-b).join(':');if(used.has(key))continue;used.add(key);best.push(p);if(best.length===2)break;}
 return {packages:best,checkedPackages:checked};
}
function deckEvolution(context,getScore=id=>evGet(context,id)){
 const iterator=evolutionSteps(context,getScore);
 for(;;){const step=iterator.next();if(step.done)return step.value;}
}
function* evolutionSteps(context,getScore=id=>evGet(context,id)){
 const b=context.balance;
 if(!b?.active||b.main<Math.min(12,b.planningMinimum)||b.main<b.planningMinimum&&!evDeadSlots(context))return {state:'building',proposals:[],checkedPairs:0,evidenceKind:'static-hypothesis'};
 const baseline=evMaterialMap(context),diversity=evDiversity(context),rows=[],removals=[],incomings=[];
 for(const c of evUnique(context.deck)){
  yield;
  if(evProtected(context,c)||evExtra(c)&&baseline.get(c.id)==='materials-unverified')continue;
  const row=getScore(c.id),profile=balanceProfile(c,context.deck);
  if(!row)continue;
  const dead=evMissing(row).length>0||evExtra(c)&&baseline.get(c.id)!=='materials-proxy';
  const excess=row.copyAdvice&&row.copyAdvice.selected>row.copyAdvice.target;
  const orphan=profile.dependent&&!profile.namedAccess&&evContribution(row)===0&&!profile.interaction&&!profile.search&&!profile.recovery;
  const trimWeak=evTrimAssessment(context,c,row).weak;
  const weakness=trimWeak+(expendableNormal(context,c)?Math.max(1,6-evPower(c)/500):0)+(dead?20:0)+(orphan?9:0)+(excess?8:0)+(profile.dependent?3:0)-(profile.normalBody?2:0)-(profile.interaction?3:0)-evContribution(row);
  removals.push({card:c,row,weakness});
 }
 for(const c of context.poolCards){
  yield;
  const owned=context.ownedCounts.get(c.id)||0,selected=context.deckCounts.get(c.id)||0;
  if(goalConflict(context,c.id)||Number(context.marks[String(c.id)])===-1||owned<=selected||selected>=cardCopyLimit(context,c))continue;
  const row=getScore(c.id),profile=balanceProfile(c,context.deck);
  if(!row||row.copyAdvice&&row.copyAdvice.remaining<=0||!evCandidateRole(c,profile,row)&&!goalPriority(context,c.id)&&!row.evidence.some(e=>e.code==='extra-bridge'))continue;
  // A full body quota suppresses ordinary recommendation tags. Still compare
  // a standalone body against actual weak vanilla slots; the marginal test
  // below must prove improvement and preserve selected engine coverage.
  if(row.recommendation==='none'&&!row.evidence.some(e=>e.code==='extra-bridge')&&(!profile.normalBody||!removals.some(x=>evBodyUpgrade(x.card,c,x.row,row)||evLiveBodyRole(x.card,c,x.row,row,context))))continue;
  if(evMissing(row).length)continue;
  if(evExtra(c)&&materialHint(c,context.deck,context)?.code!=='materials-proxy')continue;
  const quality=(row.evidence.some(e=>e.code==='body-upgrade')?4:0)+evContribution(row)+Math.min(6,row.balancePriority||0)+(row.evidence.some(e=>e.code==='resource-material-trigger'||e.code==='resource-tuner-extension')?3:0)+(profile.interaction?2:0)+(profile.recovery?4:0)+(profile.directTutor?4:0)+(context.newCardIds?.has(c.id)?1:0)+Math.min(4,evPower(c)/1000);
  incomings.push({card:c,row,quality});
 }
 let checkedPairs=0;
 if(b.main>b.planningMinimum)for(const old of removals.filter(x=>!evExtra(x.card))){
  yield;checkedPairs++;const cut=evDelta(context,evCopy(context,old.card.id,null),old.card,null,old.row,null,baseline,diversity);if(cut)rows.push(cut);
 }
 for(const extra of [false,true]){
  if(extra&&context.deck.filter(evExtra).length<context.extraLimit)continue;
  const outs=removals.filter(x=>evExtra(x.card)===extra).sort((a,b)=>b.weakness-a.weakness||a.card.id-b.card.id).slice(0,extra?5:9);
  const ins=incomings.filter(x=>evExtra(x.card)===extra).sort((a,b)=>b.quality-a.quality||nativeStrategicTie(a.row,b.row,context)||a.card.id-b.card.id).slice(0,extra?6:14);
  for(const old of outs){
   for(const incoming of ins){if(incoming.card.id===old.card.id)continue;yield;checkedPairs++;const swap=evDelta(context,evCopy(context,old.card.id,incoming.card.id),old.card,incoming.card,old.row,incoming.row,baseline,diversity);if(swap)rows.push(swap);}
  }
 }
 // Alternatives are recomputed from one current snapshot; never present independent swaps as cumulative.
 const incomingRows=new Map(incomings.map(x=>[x.card.id,x.row]));
 const weaknessById=new Map(removals.map(x=>[x.card.id,x.weakness]));
 rows.sort((a,b)=>b.points-a.points||weaknessById.get(b.remove.cardId)-weaknessById.get(a.remove.cardId)||Number(b.add?.newlyAcquired||false)-Number(a.add?.newlyAcquired||false)||nativeStrategicTie(incomingRows.get(a.add?.cardId),incomingRows.get(b.add?.cardId),context)||a.remove.cardId-b.remove.cardId||(a.add?.cardId||0)-(b.add?.cardId||0));
 const proposals=[],outIds=new Set(),inIds=new Set();for(const row of rows){if(outIds.has(row.remove.cardId)||row.add&&inIds.has(row.add.cardId))continue;proposals.push(row);outIds.add(row.remove.cardId);if(row.add)inIds.add(row.add.cardId);if(proposals.length>=3)break;}
 let trim=null;
 if(b.main>b.planningMinimum){
  const cutCandidates=rows.filter(p=>p.kind==='remove').sort((x,y)=>y.points-x.points||x.remove.cardId-y.remove.cardId);
  let current=context;const cuts=[],reasons=[],changes=[];
  // Retry physical duplicates against the reduced deck, never reuse a
  // previous score. Keep a marginal trade-off separate from hard cuts.
  for(const candidate of cutCandidates.flatMap(x=>Array(Math.min(3,context.deckCounts.get(x.remove.cardId))).fill(x))){
   if(cuts.length>=3||current.balance.main<=current.planningMinimum)break;
   const card=current.index.get(candidate.remove.cardId);if(!current.deckCounts.has(card.id)||evProtected(current,card))continue;
   yield;const oldRow=evGet(current,card.id),after=evCopy(current,card.id,null),safe=evDelta(current,after,card,null,oldRow,null,evMaterialMap(current),evDiversity(current));
   if(!safe||cuts.length&&safe.reasons.includes('evolve-pair'))continue;
   // Recheck the original selected Extra endpoints against the cumulative cut.
   const cumulativeMaterials=evMaterialMap(after);if([...baseline].some(([id,status])=>status==='materials-proxy'&&cumulativeMaterials.get(id)!=='materials-proxy'))continue;
   cuts.push(safe.remove);reasons.push(...safe.reasons);changes.push(...safe.changes);current=after;
   if(safe.reasons.includes('evolve-pair'))break;
  }
  if(cuts.length)trim={kind:'trim',section:'main',remove:cuts,add:[],points:cutCandidates[0]?.points||0,reasons:[...new Set(reasons)],changes:[{code:'evolve-size',before:b.main,after:current.balance.main,delta:b.main-current.balance.main},...changes],evidenceKind:'static-hypothesis'};
 }
 const pack=yield* evPackageAdvice(context,removals,rows,baseline,getScore);
 const result={state:trim||proposals.length||pack.packages.length?'review':'no-clear-upgrade',trim,proposals,...pack,checkedPairs,evidenceKind:'static-hypothesis',independentAlternatives:true};
 return typeof context.learnOrder==='function'?context.learnOrder(result,context):result;
}

/* Explicit, user-triggered native deck edits. Uses only documented draft
 * ctx.cards/deck/add/remove, never save internals or simulated DOM clicks. */
let applyInFlight=false;
const applyRows=rows=>Array.isArray(rows)?rows.filter(c=>Number.isSafeInteger(c?.index)&&Number.isSafeInteger(c?.id)):null;
const applyKey=rows=>JSON.stringify([...rows].sort((a,b)=>a.index-b.index).map(c=>[c.index,c.id]));
function evolutionSnapshot(ctx){
 try{
  const cards=applyRows(ctx.cards()),deck=applyRows(ctx.deck());
  if(!cards||!deck||new Set(cards.map(c=>c.index)).size!==cards.length||
   deck.some(d=>!cards.some(c=>c.index===d.index&&c.id===d.id)))return null;
  return {cards,deck,key:applyKey(cards),selected:applyKey(deck),run:JSON.stringify(ctx.run||null)};
 }catch{return null;}
}
function canApplyEvolution(ctx){
 return !!ctx&&!ctx.readOnly&&['cards','deck','add','remove'].every(k=>typeof ctx[k]==='function');
}
async function applyEvolution(ctx,proposal,snapshot){
 if(applyInFlight)return {status:'busy'};
 if(!canApplyEvolution(ctx)||!snapshot)return {status:'unavailable'};
 const current=evolutionSnapshot(ctx);
 if(!current||current.key!==snapshot.key||current.selected!==snapshot.selected||current.run!==snapshot.run)return {status:'stale'};
 const remove=Array.isArray(proposal.remove)?proposal.remove:[proposal.remove],add=Array.isArray(proposal.add)?proposal.add:proposal.add?[proposal.add]:[];
 if((!remove.length&&add.length!==1)||remove.length>3||add.length>3)return {status:'invalid'};
 const chosen=new Set(current.deck.map(c=>c.index)),selected=new Set(chosen),out=[],incoming=[];
 for(const ref of remove){
  const c=current.deck.find(x=>x.id===ref?.cardId&&chosen.has(x.index));
  if(!c)return {status:'stale'};chosen.delete(c.index);out.push(c);
 }
 for(const ref of add){
  const c=current.cards.find(x=>x.id===ref?.cardId&&!selected.has(x.index)&&!incoming.some(y=>y.index===x.index));
  if(!c)return {status:'stale'};incoming.push(c);
 }
 const planned=[...out.map(card=>({card,op:'remove'})),...incoming.map(card=>({card,op:'add'}))];
 applyInFlight=true;const completed=[],expected=new Set(selected);
 const expectedKey=()=>applyKey(current.cards.filter(c=>expected.has(c.index)));
 const check=()=>{const s=evolutionSnapshot(ctx);return s&&s.key===current.key&&s.run===current.run&&s.selected===expectedKey();};
 async function step({card,op}){
  if(ctx.readOnly||!check())throw Error('state-changed');
  const before=expected.has(card.index);
  if(op==='remove')expected.delete(card.index);else expected.add(card.index);
  let result;
  try{result=await ctx[op](card.index);}catch{result=false;}
  if(check()){return true;}
  if(before)expected.add(card.index);else expected.delete(card.index);
  if(!check())throw Error('external-change');
  if(result===false)return false;
  return false;
 }
 try{
  for(const action of planned){
   if(!await step(action))throw Error('native-rejected');
   completed.push(action);
  }
  return {status:'applied',removed:out.length,added:incoming.length};
 }catch{
  // Do not overwrite an external/manual edit. Only reverse our own completed
  // native operations if the physical collection and selection still match.
  if(!check())return {status:'partial',completed:completed.length};
  for(const a of completed.reverse()){
   try{if(!await step({card:a.card,op:a.op==='add'?'remove':'add'}))return {status:'partial'};}
   catch{return {status:'partial'};}
  }
  return {status:'rolled-back'};
 }finally{applyInFlight=false;}
}

/* Shop relic advice is read-only. Catalog metadata and fingerprinted rules are
   evidence; a recommendation is not proof of an executable combo or win rate. */

const srArray = value => Array.isArray(value) ? value : [];
const srType = card => Number(card?.data?.type) || 0;
const srExtra = card => Boolean(srType(card) & (64 | 8192 | 8388608 | 67108864));
const srMonster = card => Boolean(srType(card) & 1);
const srUnique = values => [...new Set(values)];
const srFinite = value => typeof value === 'number' && Number.isFinite(value);

// Audited AIO mechanic rules, exact same text in 3.0.39 and 3.1.0.
// These are narrower than a free-text match. Actual board, timing and native
// summon restrictions still determine whether the effect can be used.
const SR_SYNCHRO_RULES = Object.freeze({
  rder_5d_08:{hash:'da4991ee',mechanic:'reuse-material-level-next-turn',window:'after-own-two-material-synchro-next-main1',limit:'once-turn',conditions:['exactly-two-synchro-materials','non-tuner-level-noted','face-up-own-monster-next-main1'],costs:[],locks:['until-end-of-next-turn'],results:['set-monster-level-to-recorded-non-tuner-level']},
  rder_5d_07:{hash:'c396f76f',mechanic:'protect-reachable-synchro',window:'before-own-synchro-destroyed',limit:'once-turn',conditions:['own-synchro-would-be-destroyed-by-opponent-effect','free-monster-zone-at-end-phase'],costs:[],locks:['equipped-cards-leave-field'],results:['banish-until-end-phase-instead-of-destruction']},
  rder_ar_065:{hash:'ebda4339',mechanic:'recycle-synchro-material',window:'after-own-synchro',limit:'once-turn',conditions:['card-in-hand','actual-material-in-gy'],costs:['place-hand-card-on-deck-bottom'],locks:[],results:['recover-used-synchro-material-to-hand']},
  rder_5d_09:{hash:'e675cae7',window:'after-own-synchro',limit:'once-turn',conditions:['synchro-used-synchron','low-non-tuner-in-gy'],costs:[],locks:['defense-position','effects-negated','level-change-until-end-of-turn'],results:['revive-low-non-tuner','optional-level-plus-or-minus-one']},
  rder_5d_19:{hash:'1766a6e8',window:'after-own-synchro',limit:'once-turn',conditions:['equip-spell-in-gy'],costs:[],locks:[],results:['recover-equip-spell','temporary-warrior-atk-if-recovered']},
  rder_5d_05:{hash:'9bafe5b4',window:'own-main',limit:'once-turn',conditions:['faceup-own-tuner','nominal-synchro-levels'],costs:[],locks:['until-end-of-turn'],results:['level-plus-or-minus-one']},
  cursed_rder_5d_12:{hash:'0136d71d',window:'own-main',limit:'once-turn',conditions:['faceup-own-non-tuner','synchro-materials-and-levels'],costs:['banish-repurposed-non-tuner-on-leaving-field'],locks:['no-other-extra-deck-special-summons-this-turn'],results:['treat-non-tuner-as-tuner']},
  rder_ar_066:{hash:'b2929cf5',window:'after-own-synchro-leaves-field',limit:'once-turn',conditions:['own-synchro-left-field','tuner-in-hand'],costs:[],locks:['defense-position'],results:['special-tuner-from-hand','conditional-return-to-hand']},
  rder_ar_173:{hash:'3a2671d5',window:'own-main',limit:'once-turn',conditions:['faceup-wind-tuner','different-original-name-wind-tuner-in-hand'],costs:['return-own-wind-tuner'],locks:['new-tuner-wind-synchro-material-only-this-phase'],results:['special-wind-tuner-from-hand']},
  rder_ar_261:{hash:'e748eddd',window:'after-own-synchro',limit:'once-turn',conditions:['synchro-used-insect-tuner','tuner-in-gy','faceup-own-battlewasp','opponent-attack-position-battle'],costs:['send-equipped-tuner-to-gy'],locks:[],results:['equip-tuner','change-opponent-to-defense']},
});
// Exact official 0.2.71 shop-effect definitions; use only selected copies and
// explicit effect prerequisites. These are conditionals, not native affinity
// or an executable duel check. Alternative/translated definitions abstain.
const SR_SHOP_RULES = Object.freeze({
  rder_ar_015:{hash:'85be3c6f',mechanic:'repeat-named-tribute-substitution',window:'after-own-named-material-tributed-then-later-bonding',limit:'once-turn',conditions:['first-bonding-tribute-must-succeed','later-bonding-activation','remembered-original-name-matches-later-cost','face-up-own-dinosaur-with-different-original-name'],costs:['tribute-substitute','forget-remembered-name'],locks:['no-more-names-remembered-this-turn'],results:['substitute-one-later-named-tribute']},
  rder_ar_031:{hash:'af718083',mechanic:'typed-discard-recovery',window:'after-own-fiend-discarded-to-gy',limit:'once-turn',conditions:['actual-fiend-discard-to-gy','different-original-name-fiend-in-gy','recoverable-monster-can-be-discarded'],costs:[],locks:[],results:['recover-different-fiend-to-hand','then-discard-one-card']},
  rder_5d_02:{hash:'4c1d23e2',mechanic:'destroyed-tuner-replacement',window:'after-own-tuner-destroyed-and-sent-to-gy',limit:'once-turn',conditions:['own-tuner-destroyed-and-sent-to-gy','non-tuner-in-hand-level-no-higher-than-destroyed-tuner'],costs:['place-destroyed-tuner-on-deck-bottom'],locks:[],results:['special-summon-non-tuner-from-hand']},
  tactical_espionage:{hash:'67a5787c',window:'own-normal-summon',limit:'passive',conditions:['normally-summoned-monster'],costs:[],locks:['only-normal-summon-window'],results:['block-trap-activation']},
  master_and_apprentice:{hash:'aafabcd9',window:'after-own-dark-magician-destroyed',limit:'once-turn',conditions:['own-dark-magician-destroyed','another-dark-magician-in-hand'],costs:[],locks:[],results:['special-dark-magician-from-hand-ignoring-summon-conditions']},
  typhoon:{hash:'cfdd1456',window:'opponent-end-phase',limit:'once-turn',conditions:['own-spell-trap-on-field','opponent-spell-trap-on-field','own-destruction-payoff-available'],costs:[],locks:[],results:['destroy-own-spell-trap','destroy-opponent-spell-trap']},
  attribute_dark:{hash:'814df872',window:'continuous',limit:'passive',conditions:['selected-dark-attribute-resource','selected-non-dark-compatible-monster'],costs:[],locks:['check-other-attribute-dependent-effects'],results:['convert-monsters-to-dark']},
});
const srName = c => String(c?.name||'').trim().toLowerCase();
const srText = c => String(c?.desc||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
const srMainMonster = c => srMonster(c)&&!srExtra(c);
const srNormallyReachable = c => !/cannot be normal summoned|must (?:first )?be special summoned|must (?:first )?be ritual summoned/.test(srText(c));
const srDarkMagician = c => srMainMonster(c)&&srArray(c?.data?.setcodes).some(code=>(Number(code)&0xfff)===0xa2&&(Number(code)&0x1000)!==0);
// Exact named tribute requirements; no assumption that a generic family,
// discard cost, shuffle or send-to-GY operation is a Tribute. First access
// is evaluated in selected Main; owned extras only support a future plan.
function srNamedTributeRecipe(card){
  if(!(srType(card)&6)||!srName(card).startsWith('bonding - '))return null;
  const match=/^tribute ((?:[1-3] "[^"]+"(?:, |,? and )?)+)(?: in your hand and\/or field)?; special summon 1 "([^"]+)"(?: or "([^"]+)")? from your hand, deck, or (?:gy|graveyard)/.exec(srText(card));
  if(!match)return null;
  return {card,costs:[...match[1].matchAll(/([1-3]) "([^"]+)"/g)].flatMap(m=>Array(Number(m[1])).fill(m[2])),payoff:[match[2],match[3]].filter(Boolean)};
}
function srRepeatTributeEvidence(deck,context){
  const main=deck.filter(srMainMonster),recipes=deck.map(srNamedTributeRecipe).filter(Boolean);
  const spare=srArray(context.poolCards).filter(c=>(context.ownedCounts?.get(c.id)||0)>(context.deckCounts?.get(c.id)||0)&&Number(context.marks?.[String(c.id)])!==-1&&cardCopyLimit(context,c)>(context.deckCounts?.get(c.id)||0));
  const later=spare.map(srNamedTributeRecipe).filter(Boolean);
  const startingSub=srArray(context.relics).some(r=>r.key==='rd_start_chemical_equation'&&relicFingerprint(r.description)==='f5e8535d');
  const out=[];
  for(const [i,r] of recipes.entries()){
    const payoff=main.filter(c=>r.payoff.includes(srName(c)));if(!payoff.length)continue;
    const free=[...main],used=[],missing=[];
    for(const name of r.costs){const n=free.findIndex(c=>srName(c)===name);if(n<0)missing.push(name);else used.push(free.splice(n,1)[0]);}
    if(missing.length&&!(startingSub&&missing.length===1&&['hydrogeddon','oxygeddon'].includes(missing[0])&&free.some(srNormallyReachable)&&['bonding - h2o','bonding - d2o'].includes(srName(r.card))))continue;
    if(!used.some(srNormallyReachable))continue;
    const next=[...recipes.filter((_,j)=>j!==i),...later];
    // A repeatable self-recovery clause is a future activation source as well.
    if(/while this card is in your gy: add this card to your hand/.test(srText(r.card)))next.push(r);
    for(const n of next){
      if(!main.some(c=>n.payoff.includes(srName(c))))continue;
      const remembered=used.filter(c=>n.costs.includes(srName(c)));
      if(!remembered.length)continue;
      const dino=[];
      for(const m of remembered){
        const costs=[...n.costs];costs.splice(costs.indexOf(srName(m)),1);
        const rest=[...main];let valid=true;
        for(const name of costs){const j=rest.findIndex(c=>srName(c)===name);if(j<0){valid=false;break;}rest.splice(j,1);}
        if(valid)dino.push(...rest.filter(c=>egRace(c)==='dinosaur'&&srNormallyReachable(c)&&srName(c)!==srName(m)));
      }
      if(!dino.length)continue;
      // The material graph remains conditional: actual board, repeat access and
      // first successful tribute cannot be inferred. Future owned card names
      // are not included among selected evidence.
      out.push(r.card,...used,...dino,...payoff);
    }
  }
  return out;
}
function srTypedDiscardEvidence(main,deck){
  const fiends=main.filter(c=>egRace(c)==='fiend');
  if(new Set(fiends.map(srName)).size<2)return [];
  const outlets=deck.filter(c=>!srExtra(c)&&(
    /(?:you (?:can|must) discard|^discard|then discard|each player discards|; discard) (?:1 |2 )?(?:cards?|fiend(?:-type)? monsters?)(?: from your hand)?(?:[;,.]|$)/.test(srText(c))||
    (egRace(c)==='fiend'&&/you can discard this card[;.]/.test(srText(c)))
  ));
  // Mere GY send, a discard-triggered monster, or a Dinosaur self-discard
  // does not supply the Fiend discard event. This remains a nominal outlet.
  return outlets.length?[...outlets,...fiends]:[];
}
function srShopEvidence(key,deck,context){
  const main=deck.filter(srMainMonster);
  if(SR_SHOP_RULES[key]?.mechanic==='repeat-named-tribute-substitution')return srRepeatTributeEvidence(deck,context);
  if(SR_SHOP_RULES[key]?.mechanic==='typed-discard-recovery')return srTypedDiscardEvidence(main,deck);
  if(SR_SHOP_RULES[key]?.mechanic==='destroyed-tuner-replacement'){
    const tuners=main.filter(c=>srTuner(c)&&srLevel(c)>0&&srLevel(c)<=4&&srNormallyReachable(c)&&!(srType(c)&(16384|16777216))&&!/banish (?:it|this card) when it leaves the field/.test(srText(c)));
    const bodies=main.filter(c=>!srTuner(c)&&srLevel(c)>0&&egCanSpecial(c));
    const pairs=tuners.flatMap(t=>bodies.filter(b=>srLevel(b)<=srLevel(t)).map(b=>[t,b]));
    return pairs.flat();
  }
  if(key==='tactical_espionage')return main.filter(c=>srNormallyReachable(c)&&srLevel(c)>0&&srLevel(c)<=4);
  if(key==='master_and_apprentice'){
    const names=main.filter(srDarkMagician);
    // Need two separate physical monsters: one trigger and one hand target.
    // A special-only monster can be a payoff, not the sole trigger evidence.
    return names.length>=2&&names.some(srNormallyReachable)?names:[];
  }
  if(key==='typhoon'){
    const ownDestruction=deck.filter(c=>!srExtra(c)&&(
      ((srType(c)&6)!==0&&(
        srName(c)==='dark coffin'&&/when this face-down card is destroyed and sent to the (?:graveyard|gy)/.test(srText(c))||
        srName(c)==='wild tornado'&&/if this set card is destroyed and sent to the (?:graveyard|gy)/.test(srText(c))||
        srName(c)==='blast with chain'&&/if this card is destroyed by a card effect while equipped/.test(srText(c))&&main.length>0||
        srName(c)==='geartown'&&/when this card is destroyed and sent to the (?:graveyard|gy)/.test(srText(c))&&main.some(m=>srName(m).includes('ancient gear'))
      ))||
      (srMainMonster(c)&&srName(c).startsWith('artifact ')&&/during your opponent's turn, if this set card in the spell & trap zone is destroyed and sent to your (?:graveyard|gy): special summon it/.test(srText(c)))
    ));
    return ownDestruction;
  }
  if(key==='attribute_dark'){
    const nonDark=main.filter(c=>c.attribute&&String(c.attribute).toUpperCase()!=='DARK'&&srNormallyReachable(c)&&Number.isFinite(Number(c?.atk??c?.data?.attack)));
    const atk=c=>Number(c?.atk??c?.data?.attack);
    const compatible=deck.filter(c=>
      (srName(c)==='mystic tomato'&&/special summon 1 dark monster with 1500 or less atk from your deck/.test(srText(c))&&nonDark.some(m=>atk(m)>=0&&atk(m)<=1500))||
      (srName(c)==='crush card virus'&&/tribute 1 dark monster with 1000 or less atk/.test(srText(c))&&nonDark.some(m=>atk(m)>=0&&atk(m)<=1000))||
      (srName(c)==='deck devastation virus'&&/tribute 1 dark monster with 2000 or more atk/.test(srText(c))&&nonDark.some(m=>atk(m)>=2000))||
      (srName(c)==='allure of darkness'&&/banish 1 dark monster from your hand/.test(srText(c))&&nonDark.length>0)
    );
    // A generic DARK deck is not evidence that conversion creates value.
    return compatible.length?compatible:[];
  }
  return [];
}
const srLevel = card => Number(card?.level ?? card?.data?.level) || 0;
const srTuner = card => Boolean(srType(card)&4096);
const srSynchro = card => Boolean(srType(card)&8192);
const srWind = card => String(card.attribute).toUpperCase()==='WIND';
const srInsect = card => String(card.race).toLowerCase()==='insect';
function srSynchroEvidence(key,deck){
  const main=deck.filter(card=>srMonster(card)&&!srExtra(card)&&srLevel(card)>0);
  const tuners=main.filter(srTuner), bodies=main.filter(card=>!srTuner(card));
  const targets=deck.filter(srSynchro);
  if (!targets.length) return [];
  // Nominal two-material options only. Not a script-level legality proof.
  const levelPair=(tuners,bodies,targets,deltas)=>tuners.filter(t=>bodies.some(b=>deltas.some(d=>srLevel(t)+d>0&&targets.some(x=>srLevel(t)+d+srLevel(b)===srLevel(x)))));
  // Evaluate the source/target together using the printed material parser.
  // Synchron may be either a Tuner or non-Tuner; one low eligible
  // non-Tuner used by a supported direct recipe is an actual GY resource.
  // This is a static material hypothesis, not a simultaneous-combo proof.
  if(key==='rder_5d_09'){
    const rows=[];
    for(const tuner of tuners){
      const available=[tuner,...bodies];
      for(const payoff of targets){
        const hint=directSynchroHint(payoff,available);
        if(hint.code!=='materials-proxy')continue;
        const used=available.filter(c=>hint.materials.includes(c.id));
        const source=used.filter(c=>rgSet(c,4119));
        const targets=used.filter(c=>!srTuner(c)&&srLevel(c)<=4&&srLevel(c)>0);
        if(source.length&&targets.length)rows.push(...source,...targets);
      }
    }
    return [...new Map(rows.map(c=>[c.id,c])).values()];
  }
  if(key==='rder_5d_19'){
    const equips=deck.filter(c=>Boolean(srType(c)&2)&&Boolean(srType(c)&262144));
    return equips.length&&targets.some(c=>directSynchroHint(c,main).code==='materials-proxy')?equips:[];
  }
  const mechanic=SR_SYNCHRO_RULES[key]?.mechanic;
  if(mechanic==='protect-reachable-synchro'||mechanic==='recycle-synchro-material'){
    const reachable=targets.map(boss=>({boss,hint:directSynchroHint(boss,main)})).filter(({hint})=>hint.code==='materials-proxy');
    if(mechanic==='protect-reachable-synchro')return reachable.map(({boss})=>boss);
    // Tokens cannot be recovered, Pendulums don't go to GY when used from
    // field, and a material that explicitly banishes itself is unreliable.
    // Physical monster copies which can be recovered are the evidence, not
    // generic Synchro count or the mere presence of a Tuner.
    return main.filter(c=>!(srType(c)&(16384|16777216))&&!/banish it when it leaves the field|banish this card when it leaves the field/.test(srText(c))&&reachable.some(({hint})=>hint.materials.includes(c.id)));
  }
  const atLevel=(c,level)=>({...c,level,data:{...c.data,level}});
  const compatible=(t,b,changed=null)=>targets.some(x=>directSynchroHint(x,changed||[t,b]).code==='materials-proxy');
  if(mechanic==='reuse-material-level-next-turn'){
    const seeds=new Set();for(const t of tuners)for(const b of bodies)if(compatible(t,b))seeds.add(srLevel(b));
    const rows=[];for(const seed of seeds)for(const t of tuners)for(const b of bodies){
      const unlock=(changed,other)=>targets.some(boss=>directSynchroHint(boss,[changed,other]).code==='materials-proxy'&&directSynchroHint(boss,[t,b]).code!=='materials-proxy');
      if(srLevel(t)!==seed&&unlock(atLevel(t,seed),b))rows.push(t);
      if(srLevel(b)!==seed&&unlock(atLevel(b,seed),t))rows.push(b);
    }return rows;
  }
  if (key==='rder_5d_05') return tuners.filter(t=>bodies.some(b=>[-1,1].some(d=>srLevel(t)+d>0&&compatible(t,b,[atLevel(t,srLevel(t)+d),b]))));
  if (key==='cursed_rder_5d_12'){
    return bodies.filter((t,i)=>bodies.some((b,j)=>i!==j&&targets.some(x=>srLevel(t)+srLevel(b)===srLevel(x))));
  }
  if (key==='rder_ar_066') return tuners;
  if (key==='rder_ar_173') {
    const wind=tuners.filter(srWind);
    return levelPair(wind,bodies,targets.filter(srWind),[0]).filter(t=>wind.some(other=>other.id!==t.id&&other.name!==t.name));
  }
  if (key==='rder_ar_261') {
    if (!deck.some(c=>/^Battlewasp -/.test(c.name||''))) return [];
    return levelPair(tuners.filter(srInsect),bodies,targets,[0]);
  }
  return [];
}

function shopRelicAdvice(key, context) {
  key = String(key ?? '');
  const raw = context.routeCatalog?.artifacts?.[key];
  const info = context.routeCatalog?.artifactInfo?.[key];
  const knownRule = Object.hasOwn(RELIC_GRAPH,key) || Object.hasOwn(SR_SYNCHRO_RULES,key) || Object.hasOwn(SR_SHOP_RULES,key);
  const result = {
    relicId: key, name: String(Array.isArray(raw) ? raw[0] : raw?.name || key),
    known: Boolean(raw), assessment:'not-assessed', recommendation: 'none', points: 0,
    evidenceKind: 'static-hypothesis', statMatches: [], conditionalMatches: [],
    warnings: [], ownedRelics: srArray(context.relics).map(relic => relic.key),
    selectedCount: srArray(context.deck).length,
  };
  if (!result.known) return result;
  if (result.ownedRelics.includes(key)) {
    result.assessment='already-owned';result.warnings.push('already-owned'); return result;
  }
  const relic = {
    key, name: result.name, info:info || {},
    description: String(Array.isArray(raw) ? raw[2] : raw.description || ''),
    fusionRecipe: srArray(context.routeCatalog?.fusionMaterials?.[key]?.pieces),
  };
  result.fusionRecipe = relic.fusionRecipe;
  const owned = srArray(context.relics);
  const ownLock = (id,hash) => owned.some(r=>r.key===id&&relicFingerprint(r.description)===hash);
  const noExtra = ownLock('cursed_rd_stewards_embargo','9e64189c');
  const fusionOnly = ownLock('cursed_rd_cold_forged_pact','534b508f');
  const synchroDependent = Object.hasOwn(SR_SYNCHRO_RULES,key) || ['rd_attunement','rd_start_nordic_feast','rd_start_recursion'].includes(key);
  if ((noExtra||fusionOnly)&&synchroDependent || noExtra&&key==='fusion_gate') {
    result.assessment='blocked';result.warnings.push(noExtra?'owned-relic-extra-deck-lock':'owned-relic-fusion-only-lock'); return result;
  }
  const deck = srArray(context.deck).filter(c=>!srExtra(c)||(!noExtra&&(!fusionOnly||Boolean(srType(c)&64))));
  const monsters = deck.filter(srMonster);
  const mainMonsters = monsters.filter(card => !srExtra(card));
  const distinct = new Map(deck.map(card => [card.id, card]));
  const synchroRule = SR_SYNCHRO_RULES[key], shopRule = SR_SHOP_RULES[key];
  if ((synchroRule || shopRule) && relicFingerprint(relic.description)!==(synchroRule || shopRule).hash) {
    result.assessment='changed-definition';result.warnings.push('changed-definition'); return result;
  }
  let mainPositive = 0, penalty = 0, statConditional = false;
  for (const card of distinct.values()) {
    const copies = deck.filter(c => c.id === card.id).length;
    const match = relicMatches(card, relic, context);
    if (match.graph.status === 'changed-definition') {
      result.assessment='changed-definition';result.warnings = ['changed-definition']; return result;
    }
    const stats = match.hits.filter(hit => ['relic-stat','relic-penalty','relic-conditional'].includes(hit.code));
    if (stats.length) result.statMatches.push({cardId:card.id,name:card.name,copies,extra:srExtra(card),stats});
    if (match.statPoints && !srExtra(card)) mainPositive += copies;
    if (match.penalty) penalty += copies;
    if (match.hits.some(hit => hit.code === 'relic-conditional')) statConditional = true;
    if (match.graph.status === 'conditional' || match.graph.status === 'missing-static-resource') {
      result.conditionalMatches.push({cardId:card.id,name:card.name,copies,graph:match.graph});
    }
  }
  if (synchroRule) {
    for (const card of new Map(srSynchroEvidence(key,deck).map(c=>[c.id,c])).values()) {
      result.conditionalMatches.push({cardId:card.id,name:card.name,copies:deck.filter(c=>c.id===card.id).length,
        graph:{...synchroRule,rule:key,fingerprint:synchroRule.hash,status:'conditional',nodes:[{role:'nominal-synchro-resource',status:'conditional',requirements:[]}]}});
    }
  }
  if (shopRule) {
    for (const card of new Map(srShopEvidence(key,deck,context).map(c=>[c.id,c])).values()) {
      result.conditionalMatches.push({cardId:card.id,name:card.name,copies:deck.filter(c=>c.id===card.id).length,
        graph:{...shopRule,rule:key,fingerprint:shopRule.hash,status:'conditional',nodes:[{role:'selected-effect-resource',status:'conditional',requirements:[]}]}});
    }
  }
  // Complement exact audited ID/fingerprint rules with full typed clauses.
  // Existing native structured-stat benefits remain authoritative and are not
  // counted twice. Unknown definitions and owned-only future resources earn 0.
  let typed=null;
  if(!knownRule&&(compileRelicSemantic(relic.description)||compileRelicPartial(relic.description))){
    const ownedFuture=[];
    for(const c of srArray(context.poolCards)){
      if(Number(context.marks?.[String(c.id)])===-1||goalConflict(context,c.id)||srExtra(c)&&(noExtra||fusionOnly&&!(srType(c)&64)))continue;
      const remaining=Math.max(0,Math.min(context.ownedCounts?.get(c.id)||0,cardCopyLimit(context,c))-(context.deckCounts?.get(c.id)||0));
      for(let i=0;i<remaining&&ownedFuture.length<60;i++)ownedFuture.push(c);
    }
    const routeCache=new WeakMap();
    const extraRoute=(boss,cards)=>{if(srExtra(boss)&&(noExtra||fusionOnly&&!(srType(boss)&64)))return null;let map=routeCache.get(cards);if(!map){map=new Map();routeCache.set(cards,map);}if(!map.has(boss.id)){const hint=materialHint(boss,cards,context);map.set(boss.id,(srType(boss)&8388608)&&(!hint||hint.code!=='materials-proxy'||hint.route==='same-level-copies')?(rsTypedXyzRoute(boss,cards,context)||hint):hint);}return map.get(boss.id);};
    const xyzPair=(x,a,b)=>{if(noExtra||fusionOnly||!smPairFits(a,b))return false;const spec=xpMaterials(x);return Boolean((rsXyzPairAccepted(x,a,b,context)||spec?.need===2&&spec.accept(a)&&spec.accept(b)&&xpLevel(a)===spec.level&&xpLevel(b)===spec.level)&&!/cannot be used as (?:a )?xyz material/i.test(srText(a))&&!/cannot be used as (?:a )?xyz material/i.test(srText(b)));};
    typed=evaluateRelicSemantic(relic,context,{deck,extraRoute,xyzPair,ownedCards:ownedFuture});
    result.semantic={...typed,evidenceCards:typed.evidenceCards.map(c=>({id:c.id,name:c.name}))};
    if(typed.points>0&&typed.mechanic!=='passive-typed-stat')for(const card of typed.evidenceCards){
      result.conditionalMatches.push({cardId:card.id,name:card.name,copies:deck.filter(c=>c.id===card.id).length,graph:{status:'conditional',rule:typed.mechanic,window:typed.limit,limit:typed.limit,conditions:typed.conditions,costs:typed.costs,locks:typed.locks,results:typed.payoff,nodes:[{role:'typed-selected-resource',status:'conditional',requirements:[]}]}});
    }
  }
  result.assessment=knownRule?'audited-rule':typed?.status!=='not-assessed'&&typed?typed.status:srArray(info?.stats).length?'partial-structured-stat':'not-assessed';
  // A partial rule veto must survive the independent structured stat path.
  // Keep the unscored evidence for inspection but never convert it to a badge.
  if(typed?.status==='partial-unscored'){
    result.warnings.push('unverified-other-effect');
    return result;
  }
  const supported = result.conditionalMatches.filter(row => row.graph.status === 'conditional');
  const positive = result.statMatches.filter(row => row.stats.some(hit => hit.code === 'relic-stat'));
  const allPositive = positive.reduce((sum,row) => sum + row.copies,0);
  result.coverage = {mainPositive, mainMonsters:mainMonsters.length, selectedMonsters:monsters.length, negativeCopies:penalty};
  if (penalty) result.warnings.push('negative-selected-stat');
  if (statConditional) result.warnings.push('variable-stat');
  if (result.conditionalMatches.length && !supported.length) result.warnings.push('missing-static-resource');
  // More than a generic textual relation is required. Extra-only buffs are
  // conditional on summoning; graph nodes have explicit conditions and locks.
  const direct = mainPositive >= 2 && mainPositive / Math.max(1,mainMonsters.length) >= .35;
  const simpleEffect = ['atk','def','both'].includes(info?.effect);
  const graphKnown = Object.hasOwn(RELIC_GRAPH,key) || Boolean(synchroRule || shopRule);
  const typedAssessed=typed&&typed.status!=='not-assessed';
  const unknownSpecialEffect = !simpleEffect && !graphKnown && !typedAssessed;
  if (unknownSpecialEffect && allPositive) result.warnings.push('unverified-other-effect');
  const hasEvidence = allPositive > 0 || supported.length > 0 || (typed?.points||0)>0;
  if (!hasEvidence) return result;
  const ratio = mainPositive / Math.max(1,mainMonsters.length);
  result.points = Math.max(0, Math.min(10,
    Math.round(ratio * 6) + Math.min(2,supported.length) + (allPositive > mainPositive ? 1 : 0) - Math.min(6,penalty*2)));
  if(!penalty&&typed?.mechanic==='passive-typed-stat'&&typed.confidence==='typed-static-hypothesis')result.points=typed.points;
  else if(!penalty&&typed?.points>0)result.points=Math.max(result.points,typed.points);
  if (!result.points) return result;
  if (direct && simpleEffect && !penalty && !statConditional && !graphKnown && !result.fusionRecipe.length && !String(typed?.status||'').startsWith('partial')) result.recommendation = 'suggested';
  else if (!penalty) result.recommendation = 'conditional';
  // Compatibility is not strategic utility: DEF-only passive buffs do not
  // accelerate a summon engine or improve attacks in a typical offensive deck.
  const positiveStats=positive.flatMap(r=>r.stats.filter(h=>h.code==='relic-stat'));
  const pureDefense=!graphKnown&&!supported.length&&(typed?.mechanic==='passive-typed-stat'||simpleEffect)&&positiveStats.length&&positiveStats.every(h=>h.stat==='def');
  if(pureDefense&&!penalty){
    const explicitDefense=mainMonsters.filter(c=>/attack while in (?:face-up )?defense position|(?:apply|using|uses?) (?:its|this card's|their) def (?:for|during) damage calculation/i.test(srText(c)));
    const defensiveBodies=mainMonsters.filter(c=>Number(c.defense??c.def??c.data?.defense)>=1800&&Number(c.defense??c.def??c.data?.defense)>Number(c.atk??c.data?.attack)&&(/\bflip:|when this card is flipped|destroyed by battle|defense position/i.test(srText(c))));
    if(explicitDefense.length && direct){result.points=Math.max(result.points,4);result.recommendation='suggested';}
    else if(defensiveBodies.length<Math.max(3,Math.ceil(mainMonsters.length*.3))){result.points=Math.min(result.points,1);result.recommendation='conditional';result.warnings.push('defense-only-no-selected-payoff');}
  }
  // Fork supplies a fresh material plus level control after a reachable Synchron
  // Synchro. Unlike generic protection, its evidence recycles the actual line.
  if(key==='rder_5d_09'&&supported.length>=2&&!penalty){result.recommendation='suggested';result.points=Math.max(5,result.points);}
  // Repeated protection or material recycling merits conditional strategic
  // weight with multiple independent reachable resources; no board promise.
  if(synchroRule?.mechanic==='protect-reachable-synchro'&&!penalty)result.points=Math.max(result.points,supported.length>=2?4:3);
  if(synchroRule?.mechanic==='recycle-synchro-material'&&!penalty)result.points=Math.max(result.points,supported.length>=2?4:3);
  if((shopRule?.mechanic==='destroyed-tuner-replacement'||synchroRule?.mechanic==='reuse-material-level-next-turn')&&!penalty)result.points=Math.max(result.points,supported.length>=2?4:3);
  if(['repeat-named-tribute-substitution','typed-discard-recovery'].includes(shopRule?.mechanic)&&supported.length&&!penalty)result.points=Math.max(result.points,3);
  return result;
}

function shopRelicMarket(item, tile, art, run, currency) {
  if (item.sold || tile.classList.contains('sold')) return 'sold-or-locked';
  if (tile.classList.contains('banish-armed') || tile.classList.contains('banish-asked')) return 'banish-pending';
  if (tile.classList.contains('fx-cant-afford')) return 'cannot-afford';
  if(currency==='gold'&&srFinite(run?.gold)&&srFinite(item.price)&&item.price>run.gold)return 'cannot-afford';
  if (art.querySelector('.purchase-check[disabled]')) return 'sold-or-locked';
  // The actual game uses gold or LP currency, selection can change price, and
  // reroll-retained .relic-locked remains legally purchasable. Trust the native control.
  if (!art.querySelector('.purchase-check')) return 'unknown';
  return 'available';
}

function shopRelicLabel(row, italian) {
  return row.recommendation === 'suggested' ? (italian ? '✦ Relic utile' : '✦ Useful relic') :
    row.recommendation === 'conditional' ? (italian ? '◇ Relic da valutare' : '◇ Conditional relic') : '';
}
function shopRelicSummary(row, italian) {
  const stat = row.statMatches.filter(r => r.stats.some(s => s.code === 'relic-stat')).map(r => r.name);
  const nodes = row.conditionalMatches.filter(r => r.graph.status === 'conditional');
  const names = srUnique([...stat,...nodes.map(r=>r.name)]).slice(0,4);
  const constraints = srUnique([...nodes.flatMap(r => [...r.graph.conditions,...r.graph.costs,...r.graph.locks]),...(row.semantic?.conditions||[]),...(row.semantic?.costs||[]),...(row.semantic?.locks||[])]);
  const lines = [
    names.length ? (italian ? 'Carte selezionate: ' : 'Selected cards: ') + names.join(', ') : '',
    constraints.length ? (italian ? 'Condizioni / costi / vincoli: ' : 'Conditions / costs / locks: ') + constraints.map(s=>s.replaceAll('-',' ')).join(', ') : '',
    row.marketStatus==='cannot-afford' ? (italian ? 'Non acquistabile ora' : 'Unaffordable now')+(srFinite(row.price)&&row.currency?` (${row.price} ${row.currency})`:'')+'.' : '',
    row.marketStatus==='cannot-afford'&&row.lockAvailable ? (italian ? (row.locked?'Già conservata per il prossimo negozio.':'Usa il lucchetto nativo per conservarla al prossimo negozio.') : (row.locked?'Already retained for the next shop.':'Use the native lock to retain it for the next shop.')) : '',
    row.warnings.includes('unverified-other-effect') ? (italian ? 'Altri effetti non verificati.' : 'Other effects unverified.') : '',
    String(row.assessment).startsWith('partial-') ? (italian ? 'Solo parte dell’effetto valutata.' : 'Only part of this effect assessed.') : '',
    row.assessment==='not-assessed' ? (italian ? 'Compatibilità non valutata; non equivale a inutile.' : 'Strategic fit not assessed; not equivalent to useless.') : '',
    row.assessment==='future-owned-only' ? (italian ? 'Risorse possedute ma non selezionate.' : 'Owned future resources, not selected.') : '',
    row.warnings.includes('defense-only-no-selected-payoff') ? (italian ? 'Solo DEF: non sostiene il piano offensivo del mazzo.' : 'DEF only: does not advance this deck’s offensive plan.') : '',
    row.warnings.includes('missing-static-resource') ? (italian ? 'Risorse richieste mancanti.' : 'Required resources missing.') : '',
    italian ? 'Compatibilità statica, non una combo verificata.' : 'Static fit, not a verified combo.',
  ];
  return lines.filter(Boolean).join(' ');
}

function decorateShopRelics(root, run, context, {showBadges=true, language='en'}={}) {
  if (!root || !context || !Array.isArray(run?.shop)) return [];
  root.querySelectorAll('[data-dc-relic-advice],[data-dc-shop-relic-help]').forEach(node => node.remove());
  const rows = [], italian = language === 'it';
  const seen = new Set();
  for (const art of root.querySelectorAll('.product-art[data-shop-item]')) {
    if (art.closest('[hidden],[aria-hidden="true"]')) continue;
    const index = Number(art.dataset.shopItem);
    if (!Number.isInteger(index) || index < 0 || seen.has(index)) continue;
    const item = run.shop[index], tile = art.closest('.shop-product');
    if (!item || item.kind !== 'artifact' || !tile) continue;
    seen.add(index);
    const advice = shopRelicAdvice(item.id,context);
    const currency=art.querySelector('.price-lp')?'LP':art.querySelector('.price-coin,img[alt="gold"],.price-badge img[src$="coins.png"]')?'gold':null;
    const marketStatus = shopRelicMarket(item,tile,art,run,currency);
    const lock=art.querySelector('.relic-lock');
    const row = {...advice,shopIndex:index,marketStatus,price:srFinite(item.price)?item.price:null,currency,lockAvailable:Boolean(lock&&!lock.hasAttribute('disabled')),locked:tile.classList.contains('relic-locked'),
      strategicRecommendation:advice.recommendation,recommendation:['available','cannot-afford'].includes(marketStatus)?advice.recommendation:'none'};
    rows.push(row);
    if (!showBadges || row.recommendation==='none') continue;
    // Keep an icon in the existing lower-left slot. In unusually tight
    // cells, preserve native lock/banish/purchase hit targets and leave it passive.
    const doc=tile.ownerDocument, bounds=art.getBoundingClientRect?.(), hit=24;
    const inset=bounds?{left:bounds.left+2,right:bounds.left+2+hit,top:bounds.bottom-2-hit,bottom:bounds.bottom-2}:null;
    const canExplain=Boolean(inset&&bounds.height>=hit+4&&bounds.width>=hit+4&&!art.closest('button,a,[role="button"],[role="checkbox"]')&&typeof doc.createElement('div').showPopover==='function'&&
      [...art.querySelectorAll('button,a,[role="button"],[role="checkbox"],.price-badge')].every(control=>{
       const r=control.getBoundingClientRect();
       return r.right<=inset.left||r.left>=inset.right||r.bottom<=inset.top||r.top>=inset.bottom;
      }));
    const host=doc.createElement(canExplain?'button':'span');
    host.setAttribute('data-dc-relic-advice',row.recommendation);
    host.className = 'dc-badge dc-relic-hint '+(row.recommendation==='suggested'?'dc-suggested':'dc-conditional');
    host.textContent = row.recommendation==='suggested'?'✦':'◇';
    host.title = shopRelicLabel(row,italian)+' — '+shopRelicSummary(row,italian);
    if(canExplain){
      const help=doc.createElement('div');
      help.className='dc-shop-relic-help';
      help.setAttribute('data-dc-shop-relic-help','');
      help.setAttribute('popover','auto');
      help.setAttribute('role','region');
      help.setAttribute('aria-label',italian?'Motivo del consiglio':'Recommendation details');
      help.textContent=host.title;
      host.type='button';
      host.classList.add('dc-shop-relic-help-toggle');
      host.popoverTargetElement=help;
      host.setAttribute('aria-label',`${row.name} · ${shopRelicLabel(row,italian)} · ${italian?'Mostra il motivo':'Show the reason'}`);
      host.addEventListener('click',event=>event.stopPropagation());
      tile.append(help);
    }else{
      host.setAttribute('aria-label',host.title);
      host.setAttribute('role','img');
    }
    art.append(host);
  }
  return rows.sort((a,b)=>(b.recommendation==='suggested')-(a.recommendation==='suggested') ||
    (b.recommendation==='conditional')-(a.recommendation==='conditional') || b.points-a.points || a.shopIndex-b.shopIndex);
}

function appendShopRelicAdvice(panel, rows, {language='en'}={}) {
  const relevant = srArray(rows).filter(row => row.recommendation !== 'none');
  const unassessed=srArray(rows).filter(row=>row.recommendation==='none'&&['not-assessed','future-owned-only','missing-selected-resource','partial-unscored','changed-definition'].includes(row.assessment));
  if (!panel || (!relevant.length&&!unassessed.length)) return;
  const italian = language === 'it', doc=panel.ownerDocument;
  const section=doc.createElement('section'), heading=doc.createElement('h3');
  section.className='dc-relic-advice-list';
  heading.textContent=relevant.length?(italian?'Relic utili in negozio':'Useful relics in shop'):(italian?'Relic in negozio':'Relics in shop');
  section.append(heading);
  for (const row of relevant) {
    const detail=doc.createElement('details'), summary=doc.createElement('summary'), body=doc.createElement('p');
    summary.textContent=shopRelicLabel(row,italian)+' · '+row.name; body.textContent=shopRelicSummary(row,italian);
    detail.append(summary,body); section.append(detail);
  }
  if(unassessed.length){const d=doc.createElement('details'),head=doc.createElement('summary');head.textContent=(italian?'Relic non valutate o senza risorse selezionate':'Unassessed relics or missing selected resources')+' · '+unassessed.length;d.append(head);for(const row of unassessed){const p=doc.createElement('p');p.textContent=row.name+' — '+(row.assessment==='not-assessed'?(italian?'non valutata':'not assessed'):row.assessment==='partial-unscored'||row.assessment==='changed-definition'?(italian?'effetto da verificare':'effect requires review'):row.assessment==='future-owned-only'?(italian?'risorse possedute, non selezionate':'owned only, not selected'):(italian?'risorse selezionate insufficienti':'selected resources missing'));d.append(p);}section.append(d);}
  panel.append(section);
}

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

/* Shared presentation: independent of bundled game implementation. */
const LABELS={en:{codex:'Duelist Codex',favorite:'Your favorite',avoid:'Marked to avoid',recommended:'Codex suggestion',conditional:'Conditional candidate',recommendations:'Suggestions',catalog:'Possible cards, not opening odds',no:'No recommendation yet',hints:'Card advice',forge:'Forge: surplus to review',forgeNone:'No confirmed spare copies beyond your current deck and normal copy limit.',forgeNote:'Review the actual Forge rules and future engines; this never exchanges cards.',favorites:'Favorites',candidate:'Candidates',pack:'Pack candidates',deck:'Deck advice',deckHeader:'Codex · Deck support',scope:'Heuristic from your current deck, duelist and active relic definitions. No win-rate or combo claim.',export:'Export JSON',showExport:'Show / copy JSON',download:'Download JSON',copy:'Copy JSON',copied:'Copied',unavailable:'No active solo run.',available:'Available in collection',wanted:'Your mark',scores:'Evidence',count:'copies',owned:'Owned',inDeck:'In deck',marked:'Marked',cards:'cards',relic:'Relic',methods:'Material availability only; costs, locks and board are not validated.',filter:'Codex picks',sort:'Codex priority',why:'Why?',packTop:'Top pack candidates',empty:'No compatible card suggestion in this view.',synergy:'Deck-family and printed references',conditionalNote:'Conditional: review materials or summon restrictions.',reasons:{'deck-family':'Shares a set code with current deck','deck-reference':'Printed name/family reference to selected cards','signature':'Signature card of this loadout','signature-support':'Connected to signature cards','connected-role':'Linked search / extender / recovery / interaction role','relic-graph':'Audited conditional relic rule','relic-graph-conditional':'Only conditional relic support raises this score','fusion-extra-missing':'No Fusion Monster selected in Extra Deck','relic-stat':'Matches stat effect predicate','relic-filter':'Matches relic filter (conditional)','relic-method':'Relic mentions summon method (conditional)','relic-named':'Named by relic (conditional)','relic-conditional':'Conditional stat modifier','relic-total':'Bounded relic contribution','relic-penalty':'May be penalized by owned relic','extra-access':'Extra Deck materials available (nominal)','extra-future':'Potential owned Extra Deck materials','extra-bridge':'Unlocks an owned Extra Deck payoff','materials-proxy':'Nominal material check only','materials-missing':'Missing nominal material / spell in deck','materials-unverified':'Materials not verified','target-missing':'No named search target found in selected deck','pool-support':'Related cards physically present in collection','pool-conditional':'Only a collection-level pairing, not selected deck synergy','nominal-extra-role':'Printed self-Special with a nominal Extra Deck pairing','board-conditions':'Board premise and sequence not checked','summon-lock':'Printed summon restriction: verify the chosen line','owned-at-limit':'Already own normal copy limit','deck-at-limit':'Current deck at copy limit','player-avoid':'Marked to avoid','unavailable-stock':'Sold or locked in this stock','unaffordable':'Cannot currently afford this item'},roles:{search:'Search',extend:'Extend',recover:'Recovery',interact:'Interaction',tuner:'Tuner'}},it:{codex:'Duelist Codex',favorite:'Tuo preferito',avoid:'Contrassegnata da evitare',recommended:'Consiglio Codex',conditional:'Candidata condizionale',recommendations:'Suggerimenti',catalog:'Carte possibili, non probabilità di apertura',no:'Nessun consiglio per ora',hints:'Consigli carte',forge:'Forgia: eccedenze da valutare',forgeNone:'Nessuna copia in eccesso oltre al mazzo attuale e al limite normale.',forgeNote:'Controlla le regole effettive della Forgia e i motori futuri; non scambia nulla.',favorites:'Preferite',candidate:'Candidate',pack:'Candidate nelle buste',deck:'Consigli mazzo',deckHeader:'Codex · Supporto mazzo',scope:'Ipotesi sul mazzo attuale, duellante e definizioni delle reliquie attive. Nessuna percentuale o combo garantita.',export:'Esporta JSON',showExport:'Mostra / copia JSON',download:'Scarica JSON',copy:'Copia JSON',copied:'Copiato',unavailable:'Nessuna run singola attiva.',available:'Disponibile in collezione',wanted:'Il tuo segnalino',scores:'Evidenze',count:'copie',owned:'Possedute',inDeck:'Nel mazzo',marked:'Preferite',cards:'carte',relic:'Reliquia',methods:'Solo disponibilità nominale dei materiali; costi, lock e terreno non verificati.',filter:'Consigli Codex',sort:'Priorità Codex',why:'Perché?',packTop:'Migliori candidate delle buste',empty:'Nessun consiglio compatibile in questa vista.',synergy:'Famiglie e riferimenti nel testo',conditionalNote:'Condizionale: verifica materiali e restrizioni di evocazione.',reasons:{'deck-family':'Set code condiviso con il mazzo attuale','deck-reference':'Riferimento testuale a carte/famiglie nel mazzo','signature':'Carta firma del loadout','signature-support':'Connessa alle carte firma','connected-role':'Ruolo ricerca / estensione / recupero / interazione connesso','relic-graph':'Regola reliquia condizionale verificata','relic-graph-conditional':'Il supporto della reliquia resta condizionale','fusion-extra-missing':'Nessun mostro Fusione selezionato nell’Extra','relic-stat':'Corrisponde alla condizione del modificatore','relic-filter':'Corrisponde al filtro della reliquia (condizionale)','relic-method':'La reliquia cita il metodo di evocazione (condizionale)','relic-named':'Citata dalla reliquia (condizionale)','relic-conditional':'Modificatore statistiche condizionale','relic-total':'Contributo reliquie limitato','relic-penalty':'Possibile penalità da reliquia posseduta','extra-access':'Materiali Extra disponibili (nominali)','extra-future':'Possibili materiali Extra in collezione','extra-bridge':'Sblocca una carta Extra in collezione','materials-proxy':'Controllo nominale dei materiali','materials-missing':'Mancano materiali / magia nominali nel mazzo','materials-unverified':'Materiali non verificati','target-missing':'Nessun bersaglio nominale della ricerca nel mazzo','pool-support':'Carte connesse fisicamente presenti in collezione','pool-conditional':'Coppia in collezione, non nel mazzo selezionato','nominal-extra-role':'Autoevocazione da testo con coppia Extra nominale','board-conditions':'Condizione del terreno e sequenza non verificate','summon-lock':'Restrizione di evocazione stampata: verifica la linea','owned-at-limit':'Possiedi già il limite normale di copie','deck-at-limit':'Mazzo al limite di copie','player-avoid':'Contrassegnata da evitare','unavailable-stock':'Esaurita o bloccata in questo stock','unaffordable':'Non puoi permetterti questo articolo ora'},roles:{search:'Ricerca',extend:'Estensione',recover:'Recupero',interact:'Interazione',tuner:'Tuner'}}};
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
const BALANCE_LABELS={en:{'engine-typed-discard-cycle':'Discard reason and selected compatible trigger (conditional)','engine-tuner-exchange':'Controlled Tuner exchange for a matching different-Level Deck target','engine-normal-hand-extension':'Normal Summon can place a matching hand monster','engine-family-discard-extension':'Conditional family extension from discard','engine-family-battle-exchange':'Battle Phase family exchange with a matching selected target','engine-mill-setup':'Random mill can prepare selected GY resources','engine-position-setup':'Opponent board position change, conditional GY setup','synchro-token-payoff':'GY trigger produces compatible Synchro Tokens','synchro-revival-material':'Recoverable material for a selected Tuner','engine-spell-counter-access':'Exact named monster reachable through Spell Counters; conditions apply','engine-reachable-payoff':'Reachable payoff through existing Deck access','engine-cost-access':'Access with a compatible hand cost','engine-gy-payoff':'GY trigger opens a real payoff','engine-gy-search':'GY trigger searches a compatible resource','engine-banish-extender':'Extends by banishing a compatible GY resource','engine-payoff-interaction':'Interaction with a compatible tribute cost','engine-material-followup':'Summons a compatible piece after using this as Synchro material','engine-battle-recruiter':'Battle recruiter with a compatible target','engine-conflict-gy':'Conflicts with the selected GY engine','engine-missing-response-cost':'Missing compatible response target or cost','engine-missing-recruit-target':'No selected recruitment target; only a fallback body','engine-missing-recovery-target':'No selected recovery target','engine-thin-recovery':'Only one compatible recovery target','engine-situational-response':'Only responds to a specific opposing card','optional-target-missing':'Optional bonus target absent; primary effect remains available','resource-deck-summon':'Summons a compatible monster from the Deck','resource-typed-search':'Searches compatible monsters','resource-typed-recovery':'Revives compatible monsters, subject to printed conditions','resource-material-trigger':'Extends after a compatible material goes to the GY','resource-self-recovery':'Recovers itself with a compatible monster on the field','resource-hand-extension':'Extends from hand on Normal Summon','resource-typed-response':'Interaction with a compatible tribute cost','resource-tuner-extension':'Extends alongside a compatible Tuner','resource-gy-setup':'Sends compatible material to the GY','combo-piece-missing':'Missing a named summoning requirement','lv-pair-missing':'No selected LV progression pair','balance-body':'Helps fill the independent opening body gap','balance-interaction':'Adds a broadly useful response','balance-draw':'Adds generic draw power','balance-recovery':'Adds generic recovery','balance-direct-access':'Direct tutor, without consuming Normal Summon','balance-search':'Adds a tutor with an available target','balance-engine-access':'Adds nominal engine access','balance-dependent':'Dependent card while standalone bodies are scarce','balance-equip-saturation':'Already many equip cards','balance-high-saturation':'Already many high-level or restricted monsters'},it:{'engine-typed-discard-cycle':'Causa dello scarto e trigger selezionato compatibile (condizionale)','engine-tuner-exchange':'Tributo di un Tuner per un bersaglio compatibile di Livello diverso dal Deck','engine-normal-hand-extension':'La Normal può evocare un mostro compatibile dalla mano','engine-family-discard-extension':'Estensione di famiglia condizionale dallo scarto','engine-family-battle-exchange':'Scambio in Battle Phase con bersaglio di famiglia compatibile','engine-mill-setup':'Il mill casuale può preparare risorse selezionate nel Cimitero','engine-position-setup':'Cambio posizione del campo avversario e setup condizionale del Cimitero','synchro-token-payoff':'Trigger dal Cimitero genera Token Synchro compatibili','synchro-revival-material':'Materiale rianimabile dal Tuner selezionato','engine-spell-counter-access':'Bersaglio esatto accessibile tramite Segnalini Magia; condizioni da verificare','engine-reachable-payoff':'Payoff raggiungibile dagli accessi già selezionati','engine-cost-access':'Accesso con costo compatibile dalla mano','engine-gy-payoff':'Il trigger al Cimitero apre un payoff reale','engine-gy-search':'Il trigger al Cimitero ricerca una risorsa compatibile','engine-banish-extender':'Estensione bandendo una risorsa compatibile dal Cimitero','engine-payoff-interaction':'Interazione con tributo compatibile','engine-material-followup':'Evoca un pezzo compatibile dopo la Synchro','engine-battle-recruiter':'Recluta in battaglia un bersaglio compatibile','engine-conflict-gy':'Contrasta il motore Cimitero selezionato','engine-missing-response-cost':'Manca il bersaglio o il costo della risposta','engine-missing-recruit-target':'Nessun bersaglio di reclutamento; solo un corpo di ripiego','engine-missing-recovery-target':'Nessun bersaglio di recupero selezionato','engine-thin-recovery':'Un solo bersaglio compatibile di recupero','engine-situational-response':'Risponde solo a una carta specifica avversaria','optional-target-missing':'Bonus opzionale assente; l’effetto primario rimane disponibile','resource-deck-summon':'Evoca dal Deck un mostro compatibile','resource-typed-search':'Cerca mostri compatibili','resource-typed-recovery':'Rianima mostri compatibili, rispettando le condizioni','resource-material-trigger':'Si estende quando un materiale compatibile va al Cimitero','resource-self-recovery':'Si recupera con un mostro compatibile sul terreno','resource-hand-extension':'Estende dalla mano con la Normal Summon','resource-typed-response':'Interazione con tributo compatibile','resource-tuner-extension':'Si estende accanto a un Tuner compatibile','resource-gy-setup':'Invia materiali compatibili al Cimitero','combo-piece-missing':'Manca un requisito nominale di evocazione','lv-pair-missing':'Nessuna coppia di progressione LV selezionata','balance-body':'Colma la carenza di mostri giocabili','balance-interaction':'Aggiunge una risposta versatile','balance-draw':'Aggiunge pescata generica','balance-recovery':'Aggiunge recupero generico','balance-direct-access':'Ricerca diretta, senza usare la Normal Summon','balance-search':'Ricerca con bersaglio disponibile','balance-engine-access':'Aggiunge accesso nominale al motore','balance-dependent':'Carta dipendente mentre mancano mostri giocabili','balance-equip-saturation':'Già molte carte Equipaggiamento','balance-high-saturation':'Già molti mostri di alto livello o vincolati'}};
const XYZ_LABELS={en:{'xyz-rankup-route':'Compatible selected Rank-Up route','xyz-recovery':'Recovers a selected Xyz monster','xyz-level-copy-starter':'Normal Summon plus compatible hand material','xyz-family-extender':'Extends with the selected Xyz family','xyz-level-adjustment':'Adjusts levels for available ranks','xyz-family-search':'Searches the selected engine','xyz-open-field-extender':'Conditional self-Special on an open field','xyz-field-spell-extender':'Self-Special with a Field Spell','xyz-interaction':'Interaction using Xyz materials','xyz-restart':'Recruits selected engine after destruction','xyz-fallback-body':'Generic body, not a connected Xyz engine piece','xyz-missing-rankup-route':'No compatible selected Rank-Up pair','xyz-rankup-materials-unverified':'Base material route unverified','xyz-missing-recovery-route':'No verified nominal Xyz recovery route','structure-missing-target':'Missing selected target family','structure-missing-controller':'Missing required controlled monster type','structure-situational-trigger':'Situational trigger, not generic response'},it:{'xyz-rankup-route':'Percorso Rank-Up compatibile nel mazzo','xyz-recovery':'Recupera un mostro Xyz selezionato','xyz-level-copy-starter':'Normal Summon e materiale compatibile dalla mano','xyz-family-extender':'Estensione con la famiglia Xyz','xyz-level-adjustment':'Allinea i livelli per i ranghi disponibili','xyz-family-search':'Cerca il motore selezionato','xyz-open-field-extender':'Autoevocazione condizionale a campo libero','xyz-field-spell-extender':'Autoevocazione con Terreno','xyz-interaction':'Interazione usando materiale Xyz','xyz-restart':'Recluta il motore dopo distruzione','xyz-fallback-body':'Corpo generico, non pezzo del motore Xyz','xyz-missing-rankup-route':'Manca una coppia Rank-Up compatibile','xyz-rankup-materials-unverified':'Materiali del mostro base da verificare','xyz-missing-recovery-route':'Recupero Xyz nominale non verificato','structure-missing-target':'Manca una famiglia bersaglio nel mazzo','structure-missing-controller':'Manca il tipo di mostro richiesto','structure-situational-trigger':'Trigger situazionale, non risposta generica'}};
for(const lang of ['en','it'])Object.assign(LABELS[lang].reasons,XYZ_LABELS[lang]);
const PLAN_LABELS={en:{'engine-typed-gy-cycle':'Typed Deck-to-GY resource cycle','synchro-token-payoff':'Conditional GY Token material engine','synchro-revival-material':'Compatible material via selected Tuner recovery','fusion-payoff-unavailable':'No owned compatible Fusion payoff','copy-fusion-access':'More reliable access to viable Fusion Summons','fusion-access':'Fusion spell with nominal compatible materials','xyz-route-density':'Access to a two-card Xyz route','xyz-family-grave-recovery':'Archetype recovery','limited-pool':'Limited collection · fallback','engine-payoff':'Engine payoff','access':'Access / starters','engine':'Connected engine cards','fallback':'Fallback bodies (only if needed)','material':'Extenders / materials','payoff':'Accessible Extra Deck (nominal)','response':'Interaction','recovery':'Draw / recovery','copy-response-diversity':'Prefer a different response before another copy','copy-response-scarce':'Few other responses in collection','copy-access':'Core access, multiple copies help','copy-extender':'Complementary extender','copy-support':'Support quantity','copy-body':'Body coverage','copy-payoff':'Extra Deck payoff','copy-flex':'Flexible one-copy option','copy-target-reached':'Suggested copy target reached','synchro-gy-setup':'Printed GY setup for selected extenders','synchro-access':'Tuner with a printed extension or revival','synchro-material-extender':'Self-Special with a Tuner','synchro-revival-extender':'Extends a GY revival','synchro-normal-extender':'Extends a Normal Summon','synchro-family-extender':'Extends a supported family','synchro-revival-material':'Eligible recovery material','synchro-tuner-surplus':'Many Tuners; prioritize non-Tuners'},it:{'engine-typed-gy-cycle':'Ciclo Deck-Cimitero con bersaglio verificato','synchro-token-payoff':'Motore materiali Token condizionale dal Cimitero','synchro-revival-material':'Materiale compatibile tramite recupero del Tuner selezionato','fusion-payoff-unavailable':'Nessuna Fusione compatibile posseduta','copy-fusion-access':'Accesso più affidabile alle Fusioni praticabili','fusion-access':'Magia Fusione con materiali nominalmente compatibili','xyz-route-density':'Accesso a una linea Xyz a due carte','xyz-family-grave-recovery':'Recupero dell’archetipo','limited-pool':'Collezione limitata · ripiego','engine-payoff':'Payoff del motore','access':'Accesso / starter','engine':'Carte del motore collegate','fallback':'Corpi alternativi (solo se servono)','material':'Extender / materiali','payoff':'Extra Deck accessibile (nominale)','response':'Risposte','recovery':'Pescata / recupero','copy-response-diversity':'Prima una risposta diversa, poi un’altra copia','copy-response-scarce':'Poche risposte alternative in collezione','copy-access':'Accesso centrale, più copie aiutano','copy-extender':'Extender complementare','copy-support':'Quantità di supporto','copy-body':'Copertura dei corpi','copy-payoff':'Mostro Extra','copy-flex':'Opzione flessibile in singola copia','copy-target-reached':'Obiettivo copie consigliate raggiunto','synchro-gy-setup':'Prepara il Cimitero per gli extender scelti','synchro-access':'Tuner con estensione o recupero stampato','synchro-material-extender':'Si autoevoca con un Tuner','synchro-revival-extender':'Estende un recupero dal Cimitero','synchro-normal-extender':'Estende una Evocazione Normale','synchro-family-extender':'Estende una famiglia supportata','synchro-revival-material':'Materiale recuperabile','synchro-tuner-surplus':'Molti Tuner: privilegia i non-Tuner'}};
// Card detail: use catalog text and an already-rendered native card art source when available.
 // A fixed-position tooltip avoids clipping by the draft pane. No external fetch or game commands.
let guideTooltip=null,guideAnchor=null,guidePinned=false,guideCloseTimer=null,guideSweep=null;
function hideGuideTooltip(){if(guideCloseTimer){clearTimeout(guideCloseTimer);guideCloseTimer=null;}guideSweep?.disconnect();guideSweep=null;guideAnchor?.removeAttribute('aria-describedby');guideTooltip?.remove();guideTooltip=null;guideAnchor=null;guidePinned=false;}
/* Use the actual mounted card art when available; otherwise the game's own local thumbnail.
 * Never request third-party card images from this mod. Missing custom art simply disappears. */
let compactPhotoSources=null;
function compactCardPhoto(id,name=''){
 id=Number(id);if(!Number.isSafeInteger(id)||id<=0)return null;
 if(!compactPhotoSources){compactPhotoSources=new Map();for(const n of document.querySelectorAll('.cardbtn[data-preview],.product-art[data-preview]')){const src=n.querySelector('img')?.getAttribute('src');if(src)compactPhotoSources.set(Number(n.dataset.preview),src);}queueMicrotask(()=>{compactPhotoSources=null;});}
 const source=compactPhotoSources.get(id);const img=el('img','dc-card-photo');img.alt='';img.loading='lazy';img.decoding='async';img.dataset.dcThumb=String(id);img.src=source&&!/^javascript:/i.test(source)?source:`assets/cards-thumb/${id}.jpg`;img.title=name;bindPhoto(img);return img;
}
function bindPhoto(img){if(img.dataset.dcPhotoBound==='1')return;img.dataset.dcPhotoBound='1';img.addEventListener('error',()=>{if(img.dataset.dcFullTried!=='1'){img.dataset.dcFullTried='1';img.src=`assets/cards/${img.dataset.dcThumb}.jpg`;}else img.hidden=true;});}
function bindSerializedPhotos(root){for(const img of root?.querySelectorAll('img[data-dc-thumb]')||[]){delete img.dataset.dcPhotoBound;bindPhoto(img);if(img.complete&&!img.naturalWidth)img.dispatchEvent(new Event('error'));}}
function helpDisclosure(title,children=[]){const d=el('details','dc-help-disclosure'),q=el('summary','dc-question','?'),body=el('div','dc-help-content');q.title=title;q.setAttribute('aria-label',title);body.append(...children);d.append(q,body);return d;}
function showGuideTooltip(anchor,card,context){
 if(guideAnchor===anchor&&guideTooltip){clearTimeout(guideCloseTimer);return;}
 hideGuideTooltip();if(!card||!anchor.isConnected)return;
 const it=locale()==='it',tip=el('aside','dc-guide-tooltip');tip.id='dc-live-card-detail';tip.setAttribute('role','tooltip');
 const photo=compactCardPhoto(card.id,card.name);if(photo){photo.className='dc-tip-art';tip.append(photo);}
 const info=el('div','dc-tip-info');info.append(el('strong','dc-tip-title',card.name));
 const flags=Number(card.data?.type)||0,meta=[];
 if(card.type&&typeof card.type==='string')meta.push(card.type);
 if(card.attribute)meta.push(card.attribute);if(card.race)meta.push(card.race);
 if(Number(card.level)>0)meta.push((flags&8388608?(it?'Rango ':'Rank '):(it?'Livello ':'Level '))+Number(card.level));
 if(flags&1){const atk=card.atk??card.data?.attack,def=card.defense??card.def??card.data?.defense;if(atk!=null)meta.push('ATK '+atk);if(def!=null&&!(flags&67108864))meta.push('DEF '+def);}
 if(meta.length)info.append(el('p','dc-small',meta.join(' · ')));
 info.append(el('p','dc-tip-effect',String(card.desc||'')));
 const row=context.getScore?context.getScore(card.id,'deck'):scoreCard(card.id,context,{location:'deck'});
 if(row?.copyAdvice)info.append(el('p','dc-small',(it?'Nel mazzo / consigliate: ':'In deck / recommended: ')+row.copyAdvice.selected+'/'+row.copyAdvice.target+' · '+(PLAN_LABELS[locale()][row.copyAdvice.reason]||'')));
 if(row){for(const e of row.evidence.filter(x=>x.code!=='relic-total').slice(0,5))info.append(el('p','dc-tip-reason',describeEvidence(e,context)));for(const w of row.warnings.slice(0,4))info.append(el('p','dc-warning dc-small',describeEvidence(w,context)));}
 const close=el('button','dc-tip-close','×');close.type='button';close.setAttribute('aria-label',it?'Chiudi dettaglio':'Close detail');close.addEventListener('click',hideGuideTooltip);tip.append(info,close);document.body.append(tip);guideAnchor=anchor;guideTooltip=tip;anchor.setAttribute('aria-describedby',tip.id);
 const r=anchor.getBoundingClientRect?.();if(r&&typeof window!=='undefined'){
  const width=Math.min(440,Math.max(240,window.innerWidth-20));tip.style.width=width+'px';
  const left=Math.max(10,Math.min(r.left,window.innerWidth-width-10)),h=tip.getBoundingClientRect().height;
  const top=r.bottom+h+10<=window.innerHeight?r.bottom+6:Math.max(10,r.top-h-6);
  tip.style.left=left+'px';tip.style.top=top+'px';
 }
 if(typeof MutationObserver!=='undefined'){guideSweep=new MutationObserver(()=>{if(!anchor.isConnected)hideGuideTooltip();});guideSweep.observe(document.body,{childList:true,subtree:true});}
 tip.addEventListener('pointerenter',()=>clearTimeout(guideCloseTimer));
 tip.addEventListener('pointerleave',()=>{if(!guidePinned)hideGuideTooltip();});
}
function cardDetailName(item,context){
 const a=el('button','dc-guide-card-name');a.type='button';const photo=compactCardPhoto(item.cardId,item.name);if(photo)a.append(photo);a.append(el('span','dc-card-label',item.name),el('span','dc-question-inline','?'));a.setAttribute('aria-label',item.name+' · '+(locale()==='it'?'dettaglio carta':'card details'));
 const card=context.index.get(Number(item.cardId)),open=()=>showGuideTooltip(a,card,context),later=()=>{if(!guidePinned){clearTimeout(guideCloseTimer);guideCloseTimer=setTimeout(hideGuideTooltip,110);}};
 // A touch tap can focus the button before its click; opening an overlay at
 // that point intercepts the click on compact viewports. Preview only on
 // genuine hover or keyboard focus; the click itself pins the detail.
 a.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')open();});a.addEventListener('pointerleave',later);a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))open();});a.addEventListener('blur',later);
 a.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(guideAnchor===a&&guidePinned){hideGuideTooltip();return;}open();guidePinned=true;if(guideTooltip){guideTooltip.dataset.pinned='true';guideTooltip.setAttribute('role','dialog');guideTooltip.setAttribute('aria-label',card?.name||item.name);}});
 a.addEventListener('keydown',event=>{if(event.key==='Escape'){hideGuideTooltip();event.stopPropagation();}});
 return a;
}
let dcGuideSequence=0;
function liveGuidePanel(context){
 const plan=context.getGuide?context.getGuide():liveBuildPlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'}));if(!plan.next&&!plan.atMinimum&&!plan.groups.length&&!context.balance?.active)return null;
 const it=locale()==='it',labels=PLAN_LABELS[locale()],box=el('section','dc-live-guide');
 const next=plan.next;
 const summary=el('div','dc-guide-summary'),toggle=el('button','dc-guide-toggle'),body=el('div','dc-guide-content');toggle.type='button';body.id='dc-guide-content-'+(++dcGuideSequence);toggle.setAttribute('aria-controls',body.id);summary.append(toggle);
 if(next){toggle.append(el('span','dc-guide-kicker',next.stage==='temporary-slot'?(it?'Slot provvisorio: ':'Temporary slot: '):next.stage==='payoff'?(it?'Prossima Extra: ':'Next Extra: '):(it?'Prossima carta: ':'Next card: ')));summary.append(cardDetailName(next,context),el('span','dc-guide-stage-chip '+(next.conditional?'dc-conditional':'dc-suggested'),next.conditional?'◇':'✦'),el('span','dc-guide-count',next.selected+'/'+next.target));}
 else toggle.append(el('span','dc-guide-kicker',plan.atMinimum?(it?'Minimo raggiunto · rivedi il piano':'Minimum reached · review plan'):(it?'Non trovo altre carte compatibili · verifica la collezione':'No more compatible picks · review collection')));
 box.append(summary,body);
 const setOpen=(open,notify=true)=>{body.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)box.setAttribute('open','');else box.removeAttribute('open');if(notify)box.dispatchEvent(new Event('toggle'));};box.dcSetOpen=setOpen;toggle.setAttribute('aria-label',toggle.textContent.trim()+(next?' '+next.name:'')+' · '+(it?'Apri o chiudi guida mazzo':'Toggle build guide'));toggle.addEventListener('click',()=>setOpen(body.hidden));setOpen(false,false);
 const guideHelp=[];if(next?.route){const r=next.route;guideHelp.push(el('p','dc-small',(it?'Coppia per ':'Pair for ')+r.boss+' · '+(r.from*100).toFixed(1)+'% → '+(r.to*100).toFixed(1)+'% '+(it?'prime 5 carte, stima nominale':'opening five, nominal estimate')));}
 const grid=el('div','dc-guide-grid');
 for(const group of plan.groups){
   if(group.id==='fallback'&&plan.atMinimum)continue;
   const section=el('div','dc-guide-stage');section.append(el('strong','',(group.id==='goal'?'Expedition':group.id==='temporary-slot'?(it?'Slot provvisorio · bassa sinergia':'Temporary slot · low synergy'):labels[group.id])||(['extra-material','fusion-completion'].includes(group.id)?(it?'Materiali per l’Extra':'Extra Deck materials'):group.id)));const list=el('ul','dc-balance-list');
   for(const c of group.items){const item=el('li','dc-guide-item');item.append(el('span',c.conditional?'dc-conditional':'dc-suggested',c.conditional?'◇':'✦'),cardDetailName(c,context),el('span','dc-small',c.selected+'/'+c.target));list.append(item);}
   section.append(list);grid.append(section);
 }
 if(plan.paths.length){const routes=el('div','dc-guide-stage');routes.append(el('strong','',it?'Linee materiali disponibili (nominali)':'Available material routes (nominal)'));const list=el('ul','dc-balance-list');for(const p of plan.paths.slice(0,3))list.append(el('li','',p.tuner+' + '+p.material+' → '+p.boss+' · '+p.selected+'/2 '+(it?'nel Main':'in Main')));routes.append(list);guideHelp.push(routes);}
 body.append(grid);
 if(plan.xyzPaths?.length){const routes=el('div','dc-guide-stage');routes.append(el('strong','',it?'Percorsi Xyz (condizionali)':'Xyz paths (conditional)'));for(const p of plan.xyzPaths){routes.append(el('p','dc-small',p.materials.join(' + ')+' → '+p.boss+' · Rank '+p.rank));}guideHelp.push(routes);}
 if(plan.copyReview?.length){const review=el('div','dc-guide-stage');review.append(el('strong','',it?'Quantità da rivedere':'Review quantities'));for(const r of plan.copyReview){const item=el('div','dc-guide-item');item.append(cardDetailName(r,context),el('span','dc-small',r.selected+'/'+r.target));review.append(item);}body.append(review);}
 if(plan.mainStatus==='temporary')body.append(el('p','dc-warning',it?'La collezione non offre una scelta coerente: slot provvisorio da sostituire dopo i prossimi acquisti.':'No coherent remaining choice: temporary slot to replace after the next purchases.'));
 if(plan.extraStatus==='no-verified-materials')body.append(el('p','dc-small',plan.extraDiagnostics?.some(d=>d.material==='materials-unverified')?(it?'Extra: alcune ricette non sono verificabili dai dati disponibili.':'Extra: some recipes cannot be verified from the available data.'):(it?'Extra: nessuna ricetta compatibile individuata.':'Extra: no compatible recipe identified.')));
 guideHelp.push(el('p','dc-small',it?'Tocca una carta per vedere i motivi. Le quantità sono consigli, non limiti; le linee non sono combo simulate.':'Tap a card for its reasons. Quantities are guidance, not limits; routes are not simulated combos.'));body.append(helpDisclosure(it?'Come funziona la guida':'About the guide',guideHelp));return box;
}
const EVOLUTION_LABELS={en:{'evolve-free-placement':'Higher access to a pair without using the Normal Summon','evolve-pair':'Optional cut · higher chance of a compatible opening pair','evolve-risk':'Opening without a strong body (%)','evolve-density':'Higher density of identified core cards','evolve-unusable':'Missing summon requirements','evolve-orphan':'Unsupported engine piece','evolve-outclassed':'Redundant weaker response','evolve-low-impact':'Low-impact slow response','evolve-connected':'More connected engine roles','evolve-bodies':'Fills playable-body gap','evolve-responses':'Fills response gap','evolve-diversity':'More distinct response types','evolve-recovery':'More recovery','evolve-draw':'More draw','evolve-access':'More direct engine access','evolve-dead':'Fewer unusable cards','evolve-xyz-routes':'More nominal material routes','evolve-dependent':'Fewer dependent cards','evolve-excess':'Reduces excess copies','evolve-size':'Trim above the deck minimum','evolve-goal':'Advances the active Expedition goal','evolve-body':'Higher ATK including compatible relics','evolve-power':'Stronger independent body','evolve-extra-access':'Nominally accessible Extra Deck monster'},it:{'evolve-free-placement':'Più accesso a una coppia senza Evocazione Normale','evolve-pair':'Taglio prudente · più coppie compatibili in apertura','evolve-risk':'Apertura senza corpo solido (%)','evolve-density':'Più densità delle carte chiave individuate','evolve-unusable':'Requisiti di evocazione mancanti','evolve-orphan':'Pezzo senza motore compatibile','evolve-outclassed':'Risposta più debole e ridondante','evolve-low-impact':'Risposta lenta e marginale','evolve-connected':'Più ruoli collegati al motore','evolve-bodies':'Colma la carenza di corpi','evolve-responses':'Colma la carenza di risposte','evolve-diversity':'Risposte più diversificate','evolve-recovery':'Più recupero','evolve-draw':'Più pescata','evolve-access':'Più accesso al motore','evolve-dead':'Meno carte inutilizzabili','evolve-xyz-routes':'Più percorsi materiali nominali','evolve-dependent':'Meno carte dipendenti','evolve-excess':'Riduce copie in eccesso','evolve-size':'Snellisce oltre il minimo','evolve-goal':'Avvicina all’obiettivo Expedition','evolve-body':'Più ATK con le reliquie compatibili','evolve-power':'Mostro più forte da evocare normalmente','evolve-extra-access':'Mostro Extra nominalmente accessibile'}};
function evolutionAcceptButton(nativeCtx,snapshot,proposal){
 if(!snapshot)return null;const it=locale()==='it';
 const button=el('button','dc-accept-swap',it?'Accetta':'Accept');button.type='button';
 button.addEventListener('click',async(event)=>{event.preventDefault();event.stopPropagation();button.disabled=true;button.textContent=it?'Applico…':'Applying…';
  const result=await applyEvolution(nativeCtx,proposal,snapshot);
  const labels={applied:it?'Mazzo aggiornato':'Deck updated',stale:it?'Mazzo cambiato: consiglio ricalcolato':'Deck changed: advice refreshed',busy:it?'Modifica in corso':'An edit is in progress','rolled-back':it?'Scambio non accettato: mazzo ripristinato':'Swap rejected: deck restored',partial:it?'Controlla il mazzo: modifica non completata':'Check deck: edit was incomplete',unavailable:it?'Modifiche non disponibili':'Editing unavailable',invalid:it?'Scambio non valido':'Invalid swap'};
  nativeCtx.toast?.(labels[result.status]||labels.invalid);nativeCtx.redraw?.();
 });return button;
}
function primaryChange(plan){return plan?.trim||plan?.proposals?.[0]||plan?.packages?.[0]||null;}
function quickEvolutionPanel(context,nativeCtx){
 if(!canApplyEvolution(nativeCtx))return null;
 const plan=context.getEvolution?.()||deckEvolution(context),proposal=primaryChange(plan);
 if(!proposal)return null;
 const snapshot=evolutionSnapshot(nativeCtx),button=evolutionAcceptButton(nativeCtx,snapshot,proposal);if(!button)return null;
 const it=locale()==='it',row=el('div','dc-evolution-quick'),content=el('div','dc-evolution-quick-text');
 const outs=Array.isArray(proposal.remove)?proposal.remove:[proposal.remove],ins=Array.isArray(proposal.add)?proposal.add:proposal.add?[proposal.add]:[];
 content.append(el('strong','',proposal.kind==='trim'?(it?'Snellisci Main · ':'Trim Main · ')+context.balance.main+' → '+(context.balance.main-outs.length):(it?'Miglioria consigliata':'Recommended upgrade')));
 const line=el('div','dc-evolution-quick-line');
 for(const c of outs)line.append(cardDetailName(c,context));
 if(ins.length){line.append(el('span','dc-evolution-arrow','→'));for(const c of ins)line.append(cardDetailName(c,context));}
 else line.append(el('span','dc-small',(it?'Rimuovi ×':'Remove ×')+outs.length));
 content.append(line);
 const gain=proposal.changes?.find(x=>x.code==='evolve-body');
 const reason=gain?('ATK '+gain.before+' → '+gain.after+(it?' · incluse le reliquie':' · including relics')):
    proposal.reasons?.map(code=>EVOLUTION_LABELS[it?'it':'en'][code]).find(Boolean);
 const pair=proposal.changes?.find(x=>x.code==='evolve-pair'),risk=proposal.changes?.find(x=>x.code==='evolve-risk');
 if(pair&&risk)content.append(el('span','dc-upgrade-reason',(it?'Taglio prudente · nessun ruolo rilevato. Coppia in 5 con ':'Optional cut · no identified role. Pair in 5 with ')+pair.name+' '+pair.before+'% → '+pair.after+'% · '+EVOLUTION_LABELS[it?'it':'en']['evolve-risk']+' '+risk.before+' → '+risk.after));
 else if(proposal.changes?.some(x=>x.code==='evolve-free-placement')&&risk){const free=proposal.changes.find(x=>x.code==='evolve-free-placement');content.append(el('span','dc-upgrade-reason',(it?'Coppia senza Normal in 5: ':'Pair in 5 without Normal: ')+free.before+'% → '+free.after+'% · '+EVOLUTION_LABELS[it?'it':'en']['evolve-risk']+' '+risk.before+' → '+risk.after));}
 else if(reason)content.append(el('span','dc-upgrade-reason',reason));
 button.setAttribute('aria-label',button.textContent+' · '+outs.map(x=>x.name).join(', ')+' → '+ins.map(x=>x.name).join(', '));
 row.append(content,button);return row;
}
function evolutionPanel(context,nativeCtx=null){
 const plan=context.getEvolution?context.getEvolution():deckEvolution(context);
 if(plan.state==='building'||plan.state==='pending')return null;
 const it=locale()==='it',labels=EVOLUTION_LABELS[locale()],box=el('details','dc-evolution');
 const top=plan.proposals[0],pack=plan.packages?.[0],trim=plan.trim;
 const snapshot=canApplyEvolution(nativeCtx)?evolutionSnapshot(nativeCtx):null;
 function accept(panel,proposal){const b=evolutionAcceptButton(nativeCtx,snapshot,proposal);if(b)panel.append(b);}

 const summary=el('summary','dc-evolution-summary');
 if(snapshot&&(pack||top||trim)){summary.textContent=it?'Motivi e alternative':'Reasons and alternatives';}
 else if(pack){summary.append(el('span','dc-guide-kicker',it?'Evolvi mazzo: ':'Evolve deck: '),el('span','dc-evolution-in',pack.add.length+' '+(it?'carte in sinergia':'cards together')));}
 else if(top){
  summary.append(el('span','dc-guide-kicker',it?'Evolvi mazzo: ':'Evolve deck: '),el('span','dc-evolution-out',top.remove.name));
  if(top.add)summary.append(el('span','', ' → '),el('span','dc-evolution-in',top.add.name));
  else summary.append(el('span','dc-small',it?' · rimuovi una copia':' · trim one copy'));
 }else summary.append(el('span','dc-guide-kicker',it?'Evolvi mazzo · Nessuno scambio evidente':'Evolve deck · No clear upgrade'));
 box.append(summary);
 const learnNote=learnEvolutionNote(plan);if(learnNote)box.append(learnNote);
 if(trim){const item=el('div','dc-evolution-pair'),title=el('strong','',(it?'Rimuovi carte marginali · ':'Remove marginal cards · ')+trim.remove.length);item.append(title);for(const ref of trim.remove)item.append(cardDetailName(ref,context));const density=trim.changes.find(e=>e.code==='evolve-density');if(density)item.append(el('p','dc-small',it?'Accesso in 5 carte alle risorse individuate: stima, non win rate.':'Opening access to identified resources: proxy, not win rate.'));accept(item,trim);box.append(item);}
 box.append(el('p','dc-small',it?'Scambi suggeriti tra carte possedute. Ogni alternativa parte dal mazzo attuale; dopo una modifica Codex ricalcola. Premi Accetta per applicare lo scambio; nessuna modifica automatica.':'Suggested exchanges using owned cards. Each alternative starts from the current deck; Codex recalculates after each edit. Press Accept to apply the exchange; nothing is automatic.'));
 const packageAlternatives=el('details','dc-fold');packageAlternatives.append(el('summary','',it?'Altri pacchetti':'Other packages'));
 for(const [packageIndex,p] of (plan.packages||[]).entries()){
  const panel=el('article','dc-evolution-pair'),header=el('strong','',it?'Pacchetto completo · '+p.add.length+' scambi':'Complete package · '+p.add.length+' swaps');
  panel.append(header,el('p','dc-small',it?'Valutato come un unico mazzo finale, non come scambi separati.':'Evaluated as one final deck, not separate swaps.'));
  const grid=el('div','dc-evolution-header'),out=el('div','dc-evolution-tile dc-evolution-out'),inc=el('div','dc-evolution-tile dc-evolution-in');
  out.append(el('span','dc-small',it?'Rimuovi':'Remove'));inc.append(el('span','dc-small',it?'Aggiungi':'Add'));
  for(const c of p.remove)out.append(cardDetailName(c,context));for(const c of p.add)inc.append(cardDetailName(c,context));grid.append(out,el('span','dc-evolution-arrow','→'),inc);panel.append(grid);
  const metrics={dead:it?'Carte inutilizzabili':'Unusable cards',xyzRoutes:it?'Percorsi Xyz':'Xyz routes',connected:it?'Ruoli collegati':'Connected roles',bodyGap:it?'Carenza corpi':'Body gap',interactionGap:it?'Carenza risposte':'Response gap',diversity:it?'Diversità risposte':'Response diversity',access:it?'Accessi':'Access',recovery:it?'Recupero':'Recovery',draw:it?'Pescata':'Draw',dependent:it?'Carte dipendenti':'Dependent cards'};
  const list=el('ul','dc-balance-list');for(const c of p.changes)list.append(el('li','', (metrics[c.code]||c.code)+' · '+c.before+' → '+c.after));for(const link of p.links)list.append(el('li','',context.index.get(link.from)?.name+' → '+context.index.get(link.to)?.name+' · '+(link.kind==='search'?(it?'ricerca':'search'):(it?'evocazione':'summon'))));for(const c of p.conditions)list.append(el('li','dc-warning',context.index.get(c.cardId)?.name+' · '+(c.restriction||(it?'Condizione del terreno':'Board condition'))));panel.append(helpDisclosure(it?'Perché questo pacchetto?':'Why this package?',[list]));accept(panel,p);(packageIndex===0?box:packageAlternatives).append(panel);
 }
 if((plan.packages?.length||0)>1)box.append(packageAlternatives);
 const singlesPanel=el('details','dc-fold');singlesPanel.append(el('summary','',it?'Scambi singoli alternativi':'Alternative single swaps'));
 for(const p of plan.proposals){
  const card=el('article','dc-evolution-pair'),header=el('div','dc-evolution-header');
  const out=el('div','dc-evolution-tile dc-evolution-out');out.append(el('span','dc-small',it?'Rimuovi ×1':'Remove ×1'),cardDetailName(p.remove,context));header.append(out);
  if(p.add){header.append(el('span','dc-evolution-arrow','→'));const inc=el('div','dc-evolution-tile dc-evolution-in');inc.append(el('span','dc-small',(it?'Aggiungi ×1':'Add ×1')+(p.add.newlyAcquired?(it?' · NUOVA':' · NEW'):'')),cardDetailName(p.add,context));header.append(inc);}
  card.append(header);
  const list=el('ul','dc-balance-list');for(const code of p.reasons){const change=p.changes.find(c=>c.code===code);list.append(el('li','', (labels[code]||code)+(change?' · '+change.before+' → '+change.after:'')));}card.append(helpDisclosure(it?'Perché questo scambio?':'Why this swap?',[list]));accept(card,p);
  (pack?singlesPanel:box).append(card);
 }
 if(pack&&plan.proposals.length)box.append(singlesPanel);
 if(!plan.proposals.length&&!plan.packages?.length)box.append(el('p','dc-small',it?'Nessuna alternativa valutata migliora abbastanza senza indebolire i ruoli protetti. Controlla dopo i prossimi acquisti.':'No evaluated alternative improves enough without weakening protected roles. Check again after your next purchases.'));
 box.append(el('p','dc-small',it?'Il confronto è statico: nessuna promessa di win rate o combo verificata.':'Static comparison: no win-rate or verified combo claim.'));
 return box;
}
function describeEvidence(e,context){
  if(e.code==='body-upgrade')return (locale()==='it'?'Alternativa più forte ai Mostri Normali senza sinergie · ':'Stronger alternative to unsupported Normal Monsters · ')+'ATK '+e.atk+' / DEF '+e.def;
  if(e.code==='goal-fit')return 'Expedition · '+(EXPEDITION_GOALS[context.expedition?.goal]?.[locale()==='it'?0:1]||'');
  const l=words(),label=l.reasons[e.code]||BALANCE_LABELS[locale()][e.code]||PLAN_LABELS[locale()][e.code]||e.code;
  const extra=[];
  if(e.cardIds?.length)extra.push(e.cardIds.map(id=>context.index.get(Number(id))?.name||id).join(', '));
  if(e.setupIds?.length)extra.push((locale()==='it'?'Setup: ':'Setup: ')+e.setupIds.map(id=>context.index.get(Number(id))?.name||id).join(', '));
  if(e.relic){const r=context.relics.find(x=>x.key===e.relic);extra.push(r?.name||e.relic);}
  if(e.graph){const g=e.graph,it=locale()==='it';const fmt=x=>String(x).replaceAll('-',' ');for(const n of g.nodes||[]){extra.push(`${fmt(n.role)}: ${n.status==='conditional'?(it?'condizionale':'conditional'):(it?'risorsa mancante':'missing resource')}`);for(const r of n.requirements||[])extra.push(`${fmt(r.code)} ${r.found}/${r.required}`);}for(const [label,items] of [[it?'Condizioni':'Conditions',g.conditions],[it?'Costi':'Costs',g.costs],[it?'Risultati':'Results',g.results],[it?'Vincoli':'Locks',g.locks]])if(items?.length)extra.push(`${label}: ${items.map(fmt).join(', ')}`);if(e.fusionRecipe?.length)extra.push((it?'Componenti (ricetta, non effetti ereditati)':'Components (recipe, not inherited effects)')+': '+e.fusionRecipe.join(', '));}
  if(e.method)extra.push(e.method);if(e.route==='synchro-climb'&&e.intermediate?.length)extra.push((locale()==='it'?'Passaggi Extra: ':'Extra steps: ')+e.intermediate.map(id=>context.index.get(id)?.name||id).join(' + '));
  if(e.stat&&e.value!=null)extra.push(`${String(e.stat).toUpperCase()} ${e.value>0?'+':''}${e.value}`);
  if(Array.isArray(e.missing)&&e.missing.length)extra.push(e.missing.join(', '));
  if(e.targets?.length)extra.push(e.targets.map(t=>typeof t==='object'?`${context.index.get(Number(t.partnerId))?.name||t.partnerId} + ${context.index.get(Number(t.extraId))?.name||t.extraId} (${t.method})`:t).join(', '));
  if(e.premise)extra.push(e.premise);if(e.restriction)extra.push(e.restriction);
  if(e.code.startsWith('resource-')&&e.conditional)extra.push(locale()==='it'?'Condizioni da rispettare in duello':'Conditions apply in duel');
  if(e.roles?.length)extra.push(e.roles.map(r=>l.roles[r]||r).join(', '));
  return `${label}${extra.length?' · '+extra.join(' · '):''}`;
}
function cardRow(row,context){
  const l=words(),li=el('li','dc-card-row'),top=el('div','dc-card-name');const photo=compactCardPhoto(row.cardId,row.name);if(photo)top.append(photo);top.append(el('strong','dc-card-label',row.name),badges(row));
  const summary=el('p','dc-small',`${l.owned}: ${row.owned} · ${l.inDeck}: ${row.inDeck}${row.copyAdvice?' / '+row.copyAdvice.target+' '+(locale()==='it'?'consigliate':'recommended'):''} · Codex ${row.score} pt`);
  const reasons=el('ul','dc-reason-list');for(const e of row.evidence.filter(x=>x.code!=='relic-total'))reasons.append(el('li','',describeEvidence(e,context)));
  for(const w of row.warnings)reasons.append(el('li','dc-warning',describeEvidence(w,context)));
  if(!reasons.childElementCount)reasons.append(el('li','',l.marked));const desc=helpDisclosure(l.why,[summary,reasons]);desc.classList.add('dc-row-why');li.append(top,desc);return li;
}
function packRow(p){const l=words(),li=el('li','dc-pack-row');li.append(el('strong','',p.name),el('p','dc-small',`★ ${p.favorites} · ✦ ${p.suggested} · ${l.catalog}: ${p.possibleCards}`));if(p.top.length)li.append(el('p','dc-small',p.top.map(x=>x.name).join(' · ')));return li;}
function balancePanel(context){
 const b=context.balance;if(!b?.active)return null;
 const it=locale()==='it',box=el('details','dc-balance'),status=b.bodyGap>0?(it?'Servono mostri giocabili':'Needs playable bodies'):b.interactionGap>0?(it?'Servono risposte':'Needs interaction'):(it?'Copertura di base buona':'Basic coverage looks good');
 box.append(el('summary','', (it?'Bilanciamento':'Deck balance')+' · '+status));
 box.append(el('p','dc-small',it?`Main ${b.main} / obiettivo ${b.planningMinimum} · Mostri ${b.monsters} · Corpi giocabili ${b.bodies} · Risposte ${b.interaction}`:`Main ${b.main} / planning target ${b.planningMinimum} · Monsters ${b.monsters} · Playable bodies ${b.bodies} · Responses ${b.interaction}`));
 box.append(el('p','dc-small',it?`Pescata ${b.draw} · Tutor ${b.search} · Recupero ${b.recovery} · Dipendenti ${b.dependent}`:`Draw ${b.draw} · Tutors ${b.search} · Recovery ${b.recovery} · Dependent ${b.dependent}`));
 if(b.openingNoBody!=null)box.append(el('p','dc-small',(it?'Mano da 5 senza corpi individuati: ':'5-card hand without identified playable bodies: ')+(100*b.openingNoBody).toFixed(1)+'% · '+(it?'stima, non brick rate':'proxy, not brick rate')));
 const plan=balancePlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'}));
 if(plan?.additions.length){box.append(el('strong','',it?'Priorità dalla collezione':'Collection priorities'));const list=el('ul','dc-balance-list');for(const candidate of plan.additions)list.append(el('li','',candidate.name+' · '+candidate.reasons.map(code=>BALANCE_LABELS[locale()][code]||code).join(', ')));box.append(list);}

 box.append(el('p','dc-small',it?'Indicatori euristici, non vincoli: non modificano mai il mazzo, le stelle o le regole del gioco.':'Heuristic guidance, not a legality check. Never changes your deck, marks or game rules.'));
 return box;
}
function advicePanel(context,ranked,packRows=[],scope='shop'){
  const l=words(),root=el('section','dc-panel');root.dataset.dcPanel=scope;
  const header=el('p','dc-subtitle',`${context.character?.name||''} · ${context.variant?context.loadout?.name||'':context.character?.loadout_name||context.loadout?.name||''}`);
  if(header.textContent.replace(/[ ·]/g,''))root.append(header);
  const legend=el('div','dc-legend');legend.append(el('span','dc-player','★ '+l.favorite),el('span','dc-suggested','✦ '+l.recommended),el('span','dc-conditional','◇ '+l.conditional),el('span','dc-avoid','✕ '+l.avoid));root.append(helpDisclosure(locale()==='it'?'Legenda e criteri':'Legend and criteria',[legend,el('p','dc-small',l.scope)]));
  const balance=balancePanel(context);if(balance&&scope!=='deck')root.append(balance);
  const picks=ranked.filter(x=>x.recommendation!=='none'||x.mark!==0).slice(0,20);
  if(picks.length){const list=el('ol','dc-list');picks.forEach(x=>list.append(cardRow(x,context)));root.append(list);}else root.append(el('p','dc-small',l.empty));
  if(packRows.length){const d=el('details','dc-fold'),s=el('summary','',l.packTop);d.append(s);const ol=el('ol','dc-list');packRows.slice(0,8).forEach(p=>ol.append(packRow(p)));d.append(ol);root.append(d);}
  const forge=el('details','dc-fold'),f=el('summary','',l.forge);forge.append(f);const surplus=forgeHints(context);forge.append(el('p','dc-small',l.forgeNote));if(surplus.length){const ul=el('ul','dc-reason-list');surplus.forEach(c=>ul.append(el('li','',`${c.name} × ${c.copies}`)));forge.append(ul);}else forge.append(el('p','dc-small',l.forgeNone));root.append(forge);
  const actions=el('div','dc-actions');actions.append(button(l.showExport,'export'));root.append(actions);return root;
}
function forgeAdvicePanel(context,report){
 const it=locale()==='it',root=el('section','dc-panel');root.dataset.dcPanel='forge';
 const title=report.verified?(it?'Forgia · Carte acquisibili':'Forge · Available acquisitions'):(it?'Forgia · Disponibilità non verificata':'Forge · Availability not verified');
 root.append(el('h3','',title));
 const status={available:it?'Catalogo e costi letti dalla Forgia.':'Catalog and cost read from the Forge.',closed:it?'La Forgia non è disponibile in questa tappa.':'Forge is closed at this stage.','not-in-shop':it?'Apri lo shop per verificare la Forgia.':'Open the shop to check Forge.',stale:it?'La collezione è cambiata. Riapri il consiglio.':'Collection changed. Reopen this advice.','unsupported-version':it?'Versione della Forgia non ancora verificata.':'Forge version is not yet verified.',unverified:it?'Catalogo non verificato; le carte sotto sono solo idee.':'Catalog not verified; cards below are ideas only.'};
 root.append(el('p','dc-small',status[report.status]|| (it?'Forgia non disponibile.':'Forge unavailable.')));
 root.append(el('p','dc-small',it?'Le carte da acquisire sono distinte da quelle possedute. Ogni proposta è indipendente; verifica nuovamente la Forgia dopo uno scambio. Nessuno scambio automatico.':'Acquisitions are separate from owned cards. Each proposal is independent; recheck Forge after a trade. No automatic exchanges.'));
 if(report.cost!=null)root.append(el('p','dc-guide-count',(it?'Costo per carta: ':'Cost per card: ')+report.cost+(it?' carte':' cards')));
 for(const row of report.targets||[]){
  const panel=el('article','dc-evolution-pair'),header=el('strong','',row.name);panel.append(header,el('p','dc-small',(row.recommendation==='suggested'?'✦ ':'◇ ')+(it?'Possedute / nel mazzo: ':'Owned / in deck: ')+row.owned+'/'+row.inDeck));
  const evidence=el('p','dc-small',row.reasonCodes.map(code=>BALANCE_LABELS[locale()][code]||PLAN_LABELS[locale()][code]||words().reasons[code]||code).slice(0,4).join(' · '));panel.append(evidence);if(row.sourceLabels?.length)panel.append(el('p','dc-small',(it?'Origine: ':'Source: ')+row.sourceLabels.slice(0,3).join(' · ')));
  const payment={covered:it?'Materiali a basso costo individuati':'Low-cost sacrifices found',review:it?'Possibile, ma controlla i sacrifici manualmente':'Possible, review sacrifices manually',insufficient:it?'Materiali insufficienti':'Insufficient eligible cards',unverified:it?'Disponibilità e costo non confermati':'Availability and cost unconfirmed'};
  panel.append(el('p',row.payment==='covered'?'dc-evolution-in':'dc-small',payment[row.payment]||''));
  if(row.lowCostSacrifices?.length){const list=el('ul','dc-balance-list');for(const c of row.lowCostSacrifices)list.append(el('li','',c.name+' × '+c.copies));panel.append(list);}
  root.append(panel);
 }
 if(!report.targets?.length)root.append(el('p','dc-small',it?'Nessun bersaglio utile verificato.':'No verified useful target.'));
 const actions=el('div','dc-actions');actions.append(button(words().showExport,'export'));root.append(actions);return root;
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
function adviceTier(row){if(!row)return 2;if(row.mark===-1)return 3;if(row.recommendation==='suggested')return 0;if(row.recommendation==='conditional')return 1;return 2;}
function compareGuide(a,b,context){
 const guide=context.getGuide?context.getGuide():liveBuildPlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'}));
 if(a?.mark===-1||b?.mark===-1)return (a?.mark===-1)-(b?.mark===-1);
 if(guide.atMinimum){
  const change=primaryChange(context.evolution),ids=new Set([change?.add].flat().filter(Boolean).map(c=>c.cardId));
  if(guide.extraNext)ids.add(guide.extraNext.cardId);
  const delta=Number(ids.has(b?.cardId))-Number(ids.has(a?.cardId));if(delta)return delta;
 }
 // The sole current next card is first. Every other suggestion precedes conditional and neutral cards.
 const tier=adviceTier(a)-adviceTier(b);if(tier)return tier;
 const next=(b?.cardId===guide.next?.cardId)-(a?.cardId===guide.next?.cardId);if(next)return next;
 const weight=row=>{
   if(!row)return 0;
   const order=guide.next?[guide.next.stage,...guide.groups.map(g=>g.id).filter(k=>k!==guide.next.stage)]:guide.groups.map(g=>g.id);
   let bonus=0;
   for(let i=0;i<order.length;i++){const group=guide.groups.find(g=>g.id===order[i]),j=group.items.findIndex(c=>c.cardId===row.cardId);if(j>=0){bonus=(order.length-i)*4-j;break;}}
   return (Number(row.score)||0)+(Number(row.balancePriority)||0)+bonus;
 };
 return weight(b)-weight(a)||(Number(b?.score)||0)-(Number(a?.score)||0)||nativeStrategicTie(a,b,context)||(Number(a?.cardId)||0)-(Number(b?.cardId)||0);
}
function compareBalance(a,b,context){return adviceTier(a)-adviceTier(b)||(Number(b?.balancePriority)||0)-(Number(a?.balancePriority)||0)||(Number(b?.score)||0)-(Number(a?.score)||0)||nativeStrategicTie(a,b,context)||(Number(a?.cardId)||0)-(Number(b?.cardId)||0);}
function compareCodex(a,b,context){return codexTier(a)-codexTier(b)||(Number(b?.score)||0)-(Number(a?.score)||0)||nativeStrategicTie(a,b,context)||(Number(a?.cardId)||0)-(Number(b?.cardId)||0);}

/* On-demand analysis keeps the native editor responsive. A chosen strategy
 * is only a recommendation; every physical deck edit requires explicit click. */
function strategyView(context,nativeCtx,state){
 const it=locale()==='it',box=el('details','dc-strategy'),summary=el('summary','dc-guide-summary');
 const key=JSON.stringify([context.runRef,context.characterIndex,context.variant,context.planningMinimum,context.pool,context.expedition?.goal,Object.entries(context.marks).sort(),context.relics.map(r=>r.key)]);
 if(state.key!==key){state.key=key;state.plans=null;state.chosen=null;}
 summary.append(el('strong','',it?'Strategia completa':'Full deck strategy'));box.append(summary);
 if(state.chosen!=null||state.plans!=null)box.open=true;
 box.append(helpDisclosure(it?'Come funziona la strategia':'About strategy',[el('p','dc-small',it?'Confronta motori dalla collezione, con linee di partenza, risposte e recupero. Nessuna modifica automatica.':'Compare engines from your collection, opening routes, responses and recovery. No automatic changes.')]));
 if(!state.plans){
  const button=el('button','dc-accept-swap',it?'Trova strategie':'Find strategies');button.type='button';
  button.addEventListener('click',event=>{event.preventDefault();button.disabled=true;button.textContent=it?'Analisi…':'Analyzing…';setTimeout(()=>{try{state.plans=strategicPlans(context);}catch{state.plans=[];nativeCtx.toast?.(it?'Analisi non disponibile':'Analysis unavailable');}nativeCtx.redraw?.();},0);});
  box.append(button);return box;
 }
 if(!state.plans.length){box.append(el('p','dc-small',it?'Nessun motore completo verificabile in collezione. Continua con la guida.':'No complete supported engine in this collection. Continue with the guide.'));return box;}
 const refresh=el('button','dc-small',it?'Ricalcola':'Recalculate');refresh.type='button';refresh.addEventListener('click',()=>{state.plans=null;state.chosen=null;nativeCtx.redraw?.();});box.append(refresh);
 for(const [i,p] of state.plans.entries()){
  const tile=el('article','dc-strategy-card'+(state.chosen===i?' dc-strategy-selected':''));
  tile.append(el('strong','',p.name+(i===0?(it?' · Consigliata':' · Recommended'):'')),el('p','dc-small',p.main.length+' Main / '+p.extra.length+' Extra · '+p.metrics.starters+' '+(it?'starter':'starters')+' · '+p.metrics.recovery+' '+(it?'recuperi':'recovery')));
  const keys=el('div','dc-strategy-keys');for(const c of p.keyCards)keys.append(cardDetailName(c,context));tile.append(keys);
  const routes=el('p','dc-small',(it?'Mani con coppia materiale nominale: ':'Hands with nominal material pair: ')+Math.round(p.metrics.pairHands/p.metrics.samples*100)+'% · '+p.metrics.routeCount+' '+(it?'percorsi':'routes'));const why=[routes];if(p.metrics.fusionHands)why.push(el('p','dc-small',(it?'Mani con materiali + magia Fusione: ':'Hands with materials + Fusion spell: ')+Math.round(p.metrics.fusionHands/p.metrics.samples*100)+'%'));tile.append(helpDisclosure(it?'Dettagli della strategia':'Strategy details',why));
  const list=el('details','dc-fold');list.append(el('summary','',it?'Lista completa':'Full list'));
  for(const [label,ids] of [['Main',p.main],['Extra',p.extra]]){
   const section=el('section','dc-strategy-list');section.append(el('strong','',label));
   const counts=new Map();for(const id of ids)counts.set(id,(counts.get(id)||0)+1);
   for(const [id,n] of counts){const line=el('div','dc-guide-item');line.append(el('span','dc-small','×'+n),cardDetailName({cardId:id,name:context.index.get(id)?.name||String(id)},context));section.append(line);}list.append(section);
  }tile.append(list);
  const choose=el('button','dc-accept-swap',state.chosen===i?(it?'Strategia selezionata':'Plan selected'):(it?'Segui questa strategia':'Follow this strategy'));choose.type='button';choose.disabled=state.chosen===i;
  choose.addEventListener('click',()=>{state.chosen=i;nativeCtx.redraw?.();});tile.append(choose);
  if(state.chosen===i){
   const step=strategyNext(context,p);
   if(step&&canApplyEvolution(nativeCtx)){
    const row=el('div','dc-evolution-quick-text');row.append(el('strong','',it?'Prossimo passo':'Next step'));
    if(step.remove?.cardId){row.append(cardDetailName(step.remove,context),el('span','dc-evolution-arrow',' → '));}
    row.append(cardDetailName(step.add,context));
    const btn=el('button','dc-accept-swap',step.kind==='add'?(it?'Aggiungi':'Add'):(it?'Accetta scambio':'Accept swap'));btn.type='button';
    const snap=evolutionSnapshot(nativeCtx);btn.addEventListener('click',async(event)=>{event.preventDefault();event.stopPropagation();btn.disabled=true;const res=await applyEvolution(nativeCtx,step,snap);nativeCtx.toast?.(res.status==='applied'?(it?'Mazzo aggiornato':'Deck updated'):(it?'Scambio non completato: controlla il mazzo':'Edit not completed: check deck'));nativeCtx.redraw?.();});row.append(btn);tile.append(row);
   }else if(!step)tile.append(el('p','dc-small',it?'Lista raggiunta o carte protette da preferiti.':'List reached or cards are protected by favorites.'));
  }
  box.append(tile);
 }
 box.append(el('p','dc-small',it?'Le percentuali sono stime di mani con coppie nominali, non combo eseguite o win rate.':'Percentages are sampled nominal-pair opening estimates, not played combos or win rate.'));
 return box;
}

/* Coach only ranks explicitly legal choices in a scoped observation.
 * Rules are narrow, deterministic and must abstain without their premises.
 * No game callbacks, hidden information, or automatic play. */
const COACH_IDS=Object.freeze({red:26118970,white:12213463,black:73580471});
const COACH_OPEN='duelist-codex:open-lab:v1';
const COACH_LESSONS=[
 {id:'rose-chain',title:{it:'Ricostruire dopo Black Rose',en:'Recover after Black Rose'},question:{it:'Black Rose Dragon e Red Rose Dragon possono attivarsi. White Rose Dragon è ancora un bersaglio legale nel Deck; vuoi ripulire e ripartire. Quale attivi per prima?',en:'Black Rose Dragon and Red Rose Dragon can trigger. White Rose Dragon remains a legal Deck target; you want to wipe and rebuild. Which goes first?'},options:[{id:'red',cardId:COACH_IDS.red,label:'Red Rose Dragon → CL1'},{id:'black',cardId:COACH_IDS.black,label:'Black Rose Dragon → CL1'}],premises:{goal:'wipe-and-recover',ownTriggerWindow:true,whiteTargetLegal:true,blackWipeLegal:true},result:{it:'Red Rose in CL1, Black Rose in CL2: prima il campo viene distrutto, poi White Rose entra e resta. Nell’ordine inverso White Rose entra prima della distruzione.',en:'Red Rose CL1, Black Rose CL2: the board is wiped first, then White Rose arrives and survives. Reverse the order and White Rose is wiped.'},evidence:'native-0.2.71-aio-3.1.0'},
 {id:'rose-preserve',title:{it:'Non consumare l’unico bersaglio',en:'Keep the last target available'},question:{it:'Hai Red Rose e l’unica White Rose Dragon. Puoi usare White come materiale oppure un altro non-Tuner di livello 4 compatibile; vuoi tenere il trigger di Red Rose. Quale materiale scegli?',en:'You have Red Rose and the only White Rose Dragon. You can use White or a different compatible Level 4 non-Tuner; you want to keep Red Rose’s trigger live. Which material?'},options:[{id:'white',cardId:COACH_IDS.white,label:'White Rose Dragon'},{id:'other',cardId:69247929,label:'Gene-Warped Warwolf'}],premises:{goal:'preserve-red-trigger',onlyWhiteTarget:true,otherLegalMaterial:true},result:{it:'Usa l’altro materiale: il test nativo mostra che, consumando l’unica White Rose, il trigger di Red Rose non viene proposto. Tenendola in mano o nel Deck può attivarsi se tutte le condizioni sono soddisfatte.',en:'Use the other material: native testing shows Red Rose’s trigger is not offered when its only White Rose target is consumed. Keep a legal target in hand or Deck.'},evidence:'native-0.2.71-aio-3.1.0'},
 {id:'rose-no-wipe',title:{it:'Non distruggere il tuo vantaggio',en:'Do not wipe your advantage'},question:{it:'Hai già Black Rose, il suo trigger opzionale e quello di Red Rose sono legali. L’avversario non ha carte da distruggere, White Rose è ancora un bersaglio legale. Vuoi mantenere il campo.',en:'Black Rose is on your field, its optional trigger and Red Rose are legal. Opponent has no cards to destroy, White Rose is still a legal target. Keep your board.'},options:[{id:'wipe',label:'Black Rose + Red Rose'},{id:'keep',label:'Red Rose only / decline Black Rose'}],premises:{goal:'preserve-board',ownTriggerWindow:true,whiteTargetLegal:true,noOpponentCards:true,blackOptional:true},result:{it:'Attiva soltanto Red Rose e non Black Rose. Nel test nativo restano entrambe Black Rose e White Rose; nessuna pulizia inutile.',en:'Activate Red Rose only and decline Black Rose. Native testing keeps both Black Rose and White Rose on the board.'},evidence:'native-0.2.71-aio-3.1.0'},
 {id:'twinbow-lock',title:{it:'Rispetta il lock di Twinbow',en:'Respect Twinbow’s lock'},question:{it:'Sting è in campo con Twinbow evocato dal suo effetto. Sono livello 2 e 3. Vuoi fare una Synchro 5. Qual è la scelta legale?',en:'Sting is on field with Twinbow Special Summoned by its own effect, Levels 2 and 3. You want a Level 5 Synchro. Which is legal?'},options:[{id:'azusa',cardId:27565379,label:'Battlewasp - Azusa the Ghost Bow'},{id:'chanbara-blocked',cardId:42110604,label:'Hi-Speedroid Chanbara (check restriction)'}],premises:{goal:'insect-synchro',twinbowOwnEffect:true,stingAndTwinbow:true,azusaLegal:true,chanbaraLegal:false},result:{it:'Azusa è Insetto e resta evocabile. Chanbara è Macchina: il suo nome Speedroid non supera il lock. Il motore ha proposto soltanto Azusa.',en:'Azusa is an Insect and remains legal. Chanbara is a Machine; sharing WIND does not bypass the lock. The engine offered only Azusa.'},evidence:'native-0.2.71-aio-3.1.0'},
 {id:'twinbow-avoid-lock',title:{it:'Conserva l’accesso a Chanbara',en:'Preserve access to Chanbara'},question:{it:'In mano hai Sting, Twinbow e Double Summon. Nessuna interruzione è attiva. Vuoi evocare Chanbara. Quale sequenza evita il lock?',en:'You hold Sting, Twinbow and Double Summon. No interruption is active. You want Chanbara. Which sequence avoids the lock?'},options:[{id:'special',cardId:54772065,label:'Special Summon Twinbow by its effect'},{id:'normal',cardId:43422537,label:'Double Summon → Normal Sting + Normal Twinbow'}],premises:{goal:'chanbara-access',doubleSummonLegal:true,twoNormalsAvailable:true,twinbowInHand:true},result:{it:'Double Summon e due evocazioni normali: il lock appartiene all’effetto di Twinbow, non alla carta in sé. Il test propone sia Chanbara sia Azusa.',en:'Double Summon and two Normal Summons: the lock belongs to Twinbow’s effect, not the card itself. Native testing offers both Chanbara and Azusa.'},evidence:'native-0.2.71-aio-3.1.0'},
 {id:'cyber-material',title:{it:'Materiali Fusion obbligatori',en:'Mandatory Fusion materials'},question:{it:'Cyber Blader è nell’Extra. Hai Polymerization e Blade Skater. Quale seconda carta rende legale la Fusione?',en:'Cyber Blader is in the Extra Deck. You have Polymerization and Blade Skater. Which second card makes the Fusion legal?'},options:[{id:'king',cardId:79109599,label:'King of the Swamp'},{id:'etoile',cardId:11460577,label:'Etoile Cyber'}],premises:{goal:'cyber-blader-material',polyAvailable:true,bladeSkaterAvailable:true,exactMaterialsOnly:true},result:{it:'Etoile Cyber. Cyber Blader richiede esattamente i materiali nominati; King non può sostituirli. Nel test, Polymerization è offerta soltanto con Etoile.',en:'Etoile Cyber. Cyber Blader requires the named materials; King cannot substitute. In native testing Polymerization is offered only with Etoile.'},evidence:'native-0.2.71-aio-3.1.0'}
];
const COACH_RELEVANCE={
 'rose-chain':[26118970,12213463,73580471],'rose-preserve':[26118970,12213463,73580471],'rose-no-wipe':[26118970,12213463,73580471],
 'twinbow-lock':[28388927,54772065,27565379],'twinbow-avoid-lock':[28388927,54772065,42110604],'cyber-material':[10248389,97023549,11460577]
};
function coachLessonsForDeck(context){
 const ids=new Set(context?.deckIds||[]);
 return COACH_LESSONS.map(lesson=>({...lesson,matching:COACH_RELEVANCE[lesson.id].filter(id=>ids.has(id)).length})).sort((a,b)=>b.matching-a.matching);
}
function coachHint(observation){
 const p=observation?.premises||{},choices=Array.isArray(observation?.legalChoices)?observation.legalChoices:[],choose=id=>choices.find(c=>c?.id===id);
 let id,rule;
 if(p.goal==='wipe-and-recover'&&p.ownTriggerWindow===true&&p.whiteTargetLegal===true&&p.blackWipeLegal===true&&choose('red')?.cardId===COACH_IDS.red&&choose('black')?.cardId===COACH_IDS.black){id='red';rule='rose-chain';}
 if(p.goal==='preserve-red-trigger'&&p.onlyWhiteTarget===true&&p.otherLegalMaterial===true&&choose('white')?.cardId===COACH_IDS.white&&choose('other')?.cardId===69247929){id='other';rule='rose-preserve';}
 if(p.goal==='preserve-board'&&p.ownTriggerWindow===true&&p.whiteTargetLegal===true&&p.noOpponentCards===true&&p.blackOptional===true&&choose('wipe')&&choose('keep')){id='keep';rule='rose-no-wipe';}
 if(p.goal==='insect-synchro'&&p.twinbowOwnEffect===true&&p.stingAndTwinbow===true&&p.azusaLegal===true&&p.chanbaraLegal===false&&choose('azusa')?.cardId===27565379){id='azusa';rule='twinbow-lock';}
 if(p.goal==='chanbara-access'&&p.doubleSummonLegal===true&&p.twoNormalsAvailable===true&&p.twinbowInHand===true&&choose('normal')?.cardId===43422537){id='normal';rule='twinbow-avoid-lock';}
 if(p.goal==='cyber-blader-material'&&p.polyAvailable===true&&p.bladeSkaterAvailable===true&&p.exactMaterialsOnly===true&&choose('etoile')?.cardId===11460577){id='etoile';rule='cyber-material';}
 if(!id||!choose(id))return {status:'abstain',evidenceKind:'unknown',reason:'No supported rule with verified premises and legal choice.'};
 return {status:'suggestion',choiceId:id,rule,evidenceKind:'native-scenario',requiresEquivalentState:true};
}

/* Local, bounded imports: never evaluate Lua/JS, never reveal opposing deck or
 * raw replay answers, and never write any game profile. */
const REVIEW_FILE_LIMIT=5*1024*1024,REVIEW_JSON_LIMIT=20*1024*1024,REVIEW_MAX_RECORDS=120;
const REVIEW_METRICS=['turns','summons','activations','sets','draw','damage','damage_taken','lp_lost','recover','attacks'];
const reviewId=id=>Number.isSafeInteger(id)&&id>0&&id<=999999999;
const reviewDeck=(xs,max)=>Array.isArray(xs)&&xs.length<=max&&xs.every(reviewId);
const reviewNumber=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000?v:null;
const reviewSeed=v=>Number.isSafeInteger(v)&&v>=0?v:null;
const reviewString=(v,max=100)=>typeof v==='string'?v.slice(0,max):'';
const reviewSorted=xs=>[...xs].sort((a,b)=>a>b?1:a<b?-1:0);
const reviewSame=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&JSON.stringify(reviewSorted(a))===JSON.stringify(reviewSorted(b));
async function readReviewFile(file){
 if(!file?.size||file.size>REVIEW_FILE_LIMIT)throw Error('File empty or larger than 5 MiB');
 const bytes=new Uint8Array(await file.arrayBuffer());let text;
 if(bytes[0]===31&&bytes[1]===139){
  if(typeof DecompressionStream!=='function')throw Error('Compressed replays are not supported on this device');
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  let total=0;const parts=[];
  try{for(;;){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>REVIEW_JSON_LIMIT){await reader.cancel();throw Error('Expanded replay too large');}parts.push(value);}}finally{reader.releaseLock();}
  text=await new Blob(parts).text();
 }else text=new TextDecoder().decode(bytes);
 return JSON.parse(text);
}
function nativeReplayMetadata(raw,seat){
 // Only single-player files, explicitly selected own perspective. Never expose the other deck.
 if(raw?.format!=='ygo-replay'||raw.version!==1||raw.players!=='pve'||seat!==0||!Array.isArray(raw.start)||!Array.isArray(raw.responses)||raw.responses.length>200000)throw Error('Unsupported or invalid solo replay');
 const s=raw.start;
 if(s[10]!=null||!reviewDeck(s[0],200)||!s[0].length||!reviewDeck(s[1],200)||!s[1].length||!reviewDeck(s[6],30)||!reviewDeck(s[7],30)||typeof s[8]!=='string')throw Error('Invalid or non-solo replay setup');
 return {kind:'native-metadata',version:reviewString(raw.build,24),seat,main:[...s[0]],extra:[...s[6]],setup:{seed:reviewSeed(s[5]),startLP:reviewNumber(s[2]),openingDraw:reviewNumber(s[4]),masterRule:s[11]===2?2:1},ended:raw.ended===true,modded:raw.modded===true,hasCustomCards:Array.isArray(raw.randomCards)&&raw.randomCards.length>0,decisionRecordCount:raw.responses.length,evidenceKind:'metadata-only',competitiveEligible:false};
}
function chroniclesReview(raw){
 if(raw?.source!=='ygord'||raw.mod!=='run-chronicles'||raw.schemaVersion!==1||raw.kind!=='campaign-chronicles'||!Array.isArray(raw.records)||raw.records.length>REVIEW_MAX_RECORDS)throw Error('Unsupported Run Chronicles export');
 const seen=new Set(),records=[];
 for(const r of raw.records){
  const key=reviewString(r?.sourceDuelId,120);
  if(!key||seen.has(key)||r.recordType!=='duel'||r.evidenceKind!=='observed'||r.competitiveEligible!==false||!['win','loss','draw'].includes(r.outcome))continue;
  seen.add(key);
  const x=r.setup,linked=x?.duelId===key&&x.runKey===r.runKey&&x.versionAtDuel===r.versionAtDuel&&x.source==='campaign-mobile-duel-start'&&x.deck?.ordered===true&&reviewDeck(x.deck.main,200)&&x.deck.main.length>0&&reviewDeck(x.deck.extra,30)&&Array.isArray(x.relicsHeld)&&x.relicsHeld.length<=40&&x.relicsHeld.every(k=>typeof k==='string'&&k.length<=100)&&Array.isArray(x.curses)&&x.curses.length<=40&&x.curses.every(k=>typeof k==='string'&&k.length<=100);
  const metrics={};
  for(const field of REVIEW_METRICS){const n=reviewNumber(r.metrics?.[field]);if(n!=null)metrics[field]=n;}
  records.push({key,runKey:reviewString(r.runKey,160),character:reviewNumber(r.character?.id),loadout:reviewNumber(r.loadout),version:reviewString(r.versionAtDuel,24),mode:reviewString(r.mode,80),outcome:r.outcome,metrics,setup:linked?{main:[...x.deck.main],extra:[...x.deck.extra],relics:[...x.relicsHeld],curses:[...x.curses],seed:reviewSeed(x.seed),startLP:reviewNumber(x.startLP),openingDraw:reviewNumber(x.openingDraw),masterRule:reviewNumber(x.masterRule)}:null});
 }
 return {kind:'chronicles-observations',records,skipped:raw.records.length-records.length,evidenceKind:'observed-partial',competitiveEligible:false};
}
function currentReviewSetup(context){
 if(!context)return null;
 const main=[],extra=[];
 for(const id of context.deckIds||[]){const c=context.index.get(id);if(!c)return null;const t=Number(c.data?.type??c.type);if(!Number.isFinite(t))return null;(t&(0x40|0x2000|0x800000|0x4000000)?extra:main).push(id);}
 return {main,extra,relics:context.relics.map(r=>r.key),character:context.characterIndex,loadout:context.variant,version:context.gameVersion,versionVerified:context.runtimeVersionVerified,runKey:context.runRef==null?null:context.runRef+':'+context.characterIndex};
}
function reviewObservations(imported,context){
 const current=currentReviewSetup(context);if(imported?.kind!=='chronicles-observations')return {matched:[],versionUnknown:[],related:[],unlinked:[],checks:[]};
 const matched=[],versionUnknown=[],related=[],unlinked=[];
 for(const r of imported.records){
  if(!r.setup){unlinked.push(r);continue;}
  const sameDeck=!!current&&reviewSame(r.setup.main,current.main)&&reviewSame(r.setup.extra,current.extra);
  const sameContext=sameDeck&&current.runKey===r.runKey&&current.character===r.character&&current.loadout===r.loadout&&reviewSame(r.setup.relics,current.relics)&&!r.setup.curses.length;
  if(sameContext&&current.versionVerified&&current.version===r.version)matched.push(r);
  else if(sameContext&&!current.versionVerified)versionUnknown.push(r);
  else related.push({...r,sameDeck});
 }
 const checks=[];
 const losses=matched.filter(r=>r.outcome==='loss');
 if(losses.some(r=>r.metrics.summons===0))checks.push({kind:'check-opening-access',count:losses.filter(r=>r.metrics.summons===0).length,evidenceKind:'observed-partial',causal:false});
 if(losses.some(r=>r.metrics.damage_taken>0))checks.push({kind:'check-interaction-and-recovery',count:losses.filter(r=>r.metrics.damage_taken>0).length,evidenceKind:'observed-partial',causal:false});
 const slow=losses.filter(r=>r.metrics.turns>=16&&r.metrics.summons!=null&&r.metrics.attacks!=null&&r.metrics.summons<=r.metrics.turns/4&&r.metrics.attacks<=r.metrics.turns/4);
 if(slow.length)checks.push({kind:'check-pressure-and-restart',count:slow.length,evidenceKind:'observed-partial',causal:false});
 return {matched,versionUnknown,related,unlinked,checks};
}
function linkReplayToObservations(replay,imported){
 if(replay?.kind!=='native-metadata'||replay.hasCustomCards||!replay.ended||imported?.kind!=='chronicles-observations')return {status:'unlinked'};
 const a=replay.setup;
 if(!replay.version||!a||Object.values(a).some(x=>x==null))return {status:'unlinked'};
 const matches=imported.records.filter(r=>r.version===replay.version&&r.setup&&JSON.stringify(r.setup.main)===JSON.stringify(replay.main)&&JSON.stringify(r.setup.extra)===JSON.stringify(replay.extra)&&['seed','startLP','openingDraw','masterRule'].every(k=>r.setup[k]===a[k]));
 return matches.length===1?{status:'one-match',outcome:matches[0].outcome,metrics:matches[0].metrics,evidenceKind:'associated-metadata',verifiedReplay:false}:{status:matches.length?'ambiguous':'unlinked'};
}
const CHRONICLES_COMMAND='mod:run-chronicles:read';
function chroniclesAvailable(api){return typeof api?.command==='function'&&Array.isArray(api.mods)&&api.mods.some(m=>m.id==='run-chronicles'&&String(m.version)==='1.1.0');}
async function loadChroniclesReadOnly(api){
 if(!chroniclesAvailable(api))throw Error('Unsupported Chronicles version');
 const raw=await api.command(CHRONICLES_COMMAND,{});
 if(raw?.error||!Array.isArray(raw?.records)||raw.records.length>REVIEW_MAX_RECORDS)throw Error('Invalid archive');
 return chroniclesReview({source:'ygord',mod:'run-chronicles',schemaVersion:1,kind:'campaign-chronicles',records:raw.records});
}
/* Imported native trace reports retain only turn/card episodes, never raw replies.
 * No comparison to current Builder composition: trace reports lack exact setup. */
function decisionTraceReview(raw){
 if(raw?.runtime!=='0.2.71'||!Array.isArray(raw.results)||raw.results.length>100)throw Error('Unsupported native trace report');
 let windows=0,unknown=0,duels=0;const episodes=new Map();
 for(const [duelIndex,duel] of raw.results.entries()){
  if(duel.evidenceKind!=='verified-native-opportunities'||duel.competitiveEligible!==false||!Array.isArray(duel.trace)||duel.trace.length>20000)throw Error('Invalid observation trace');
  duels++;const sourceIndices=new Set();
  for(const event of duel.trace){
   if(event.kind!=='chain'||event.forced!==false||!Number.isSafeInteger(event.responseIndex)||event.responseIndex<0||sourceIndices.has(event.responseIndex))continue;
   sourceIndices.add(event.responseIndex);
   if(!Number.isSafeInteger(event.turn)||event.turn<1||event.turn>1000||!reviewDeck(event.legalCardIds,100)||!event.legalCardIds.length)continue;
   const legal=[...new Set(event.legalCardIds)];
   // One source index is one observed prompt. Repeats by turn/card become one episode.
   const chosen=reviewId(event.chosenCardId)&&legal.includes(event.chosenCardId)?event.chosenCardId:null;
   const decline=event.declined===true&&event.chosenCardId==null;
   windows++;if(!chosen&&!decline)unknown++;
   for(const id of legal){const key=duelIndex+':'+event.turn+':'+id;let row=episodes.get(key);if(!row){row={duelIndex,turn:event.turn,cardId:id,windows:0,chosen:false,declined:false,unknown:false};episodes.set(key,row);}
    row.windows++;row.chosen||=chosen===id;row.declined||=decline;row.unknown||=!chosen&&!decline;}
  }
 }
 const list=[...episodes.values()];return {kind:'decision-trace',evidenceKind:'imported-native-report',competitiveEligible:false,duels,windows,unknown,episodes:list.length,chosenEpisodes:list.filter(x=>x.chosen).length,unresolvedEpisodes:list.filter(x=>x.unknown).length,rows:list};
}
function decisionTraceExport(trace){
 if(trace?.kind!=='decision-trace')throw Error('No trace');
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.4.0',buildFlag:CODEX_BUILD_FLAG,kind:'decision-episode-evidence',competitiveEligible:false,evidenceKind:'imported-native-report',summary:{duels:trace.duels,windows:trace.windows,episodes:trace.episodes,chosenEpisodes:trace.chosenEpisodes,unknownWindows:trace.unknown},records:trace.rows.map(r=>({...r,causal:false})),limitations:['Imported native trace report is not replayed by Codex.','Repeated prompts grouped within duel/turn/card; neither independent trials nor optimality or resolution evidence. The report may not enumerate all responses; missing trace fields cannot establish certainty.','Exact deck/engine/mod fingerprints unavailable, no current Builder score changes.']};
}
function reviewExport(imported,context){
 // Native metadata is never forwarded as an observed result. Export only
 // aggregate diagnostics, deck composition and provenance; no raw identifiers.
 const r=reviewObservations(imported,context),current=currentReviewSetup(context);
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.4.0',buildFlag:CODEX_BUILD_FLAG,kind:'review-evidence',competitiveEligible:false,evidenceKind:'observed-partial',context:{deck:current?{main:reviewSorted(current.main),extra:reviewSorted(current.extra)}:null,gameVersion:current?.version||'unknown',versionVerified:!!current?.versionVerified,limitations:['Imported Chronicles partial observations; no counterfactual, no pilot attribution; active relic effects and mod fingerprints are not known.']},records:r.checks.map(x=>({...x})),sample:{sameRunCompositionAndHeldRelics:r.matched.length,sameContextUnverifiedVersion:r.versionUnknown.length,historicalOrDifferentContext:r.related.length,unlinked:r.unlinked.length}};
}

/*
 * Codex Live: presentation-only adapter for the released 0.2.71 solo campaign
 * markup. No engine, no hidden zones, no native response/click/command calls.
 * "Offered" means an enabled control actually rendered by the game's UI.
 * Other lines are clearly labeled hypotheses. Unrecognized UI abstains.
 */
const LIVE_LABELS={
 it:{coach:'Coach ✦',title:'Coach · Duello',close:'Chiudi',refresh:'Aggiorna consiglio',disclaimer:'Solo interfaccia visibile. Non esegue mosse né simula risoluzioni.',offered:'Opzione mostrata dal gioco',conditional:'Ipotesi di giocata',check:'Verifica il prossimo passo',wait:'Attendi una scelta disponibile nel gioco.',noContext:'Stato non riconosciuto: nessun consiglio.',changed:'Il campo è cambiato. Aggiorno il consiglio quando il gioco mostra una nuova scelta.',useful:'Utile',notUseful:'Non utile',recorded:'Feedback registrato in Review',options:'Opzioni visibili',hand:'Mano',field:'Campo',enemy:'Avversario',relics:'Reliquie in gioco',faceDown:'coperte',noCards:'Nessuna carta visibile',unknown:'Non verificato',note:'Il Coach non conosce carte nascoste, Normal Summon residua o tutti i lock. Verifica costi, catene e bersagli nell’interfaccia.'},
 en:{coach:'Coach ✦',title:'Coach · Duel',close:'Close',refresh:'Refresh hint',disclaimer:'Visible interface only. Never plays moves or simulates resolution.',offered:'Option shown by the game',conditional:'Play hypothesis',check:'Check the next step',wait:'Wait for a choice to be available.',noContext:'Unrecognized state: no advice.',changed:'Board changed. Refreshes when the game presents a new choice.',useful:'Helpful',notUseful:'Not helpful',recorded:'Feedback saved in Review',options:'Visible options',hand:'Hand',field:'Field',enemy:'Opponent',relics:'Relics in play',faceDown:'face-down',noCards:'No visible cards',unknown:'Unverified',note:'Coach does not know hidden cards, remaining Normal Summons or every lock. Verify costs, chains and targets in the game.'}
};
const liveText=x=>String(x??'').replace(/\s+/g,' ').trim().slice(0,200);
const liveNorm=x=>liveText(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const liveCardId=x=>{const n=Number(x);return Number.isSafeInteger(n)&&n>0&&n<=999999999?n:null;};
const liveNumber=x=>{const v=liveText(x).replace(/[,.\s]/g,'');return /^\d+$/.test(v)&&Number.isSafeInteger(Number(v))?Number(v):null;};
const liveArray=(root,sel)=>[...root.querySelectorAll(sel)];
function liveShown(x){
 if(!x||x.hidden||x.closest('[hidden],[aria-hidden="true"]'))return false;
 if(typeof x.checkVisibility==='function'){try{if(!x.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return false;}catch{}}
 const view=x.ownerDocument?.defaultView;
 const width=view?.innerWidth,height=view?.innerHeight;
 // Layout-free DOM fixtures have no viewport; real documents must intersect it.
 if(!Number.isFinite(width)||!Number.isFinite(height))return true;
 const rect=x.getBoundingClientRect();
 return rect.width>0&&rect.height>0&&
  Math.max(rect.left,0)<Math.min(rect.right,width)&&
  Math.max(rect.top,0)<Math.min(rect.bottom,height);
}
const liveEnabled=x=>liveShown(x)&&!x.disabled&&!x.hasAttribute('disabled')&&x.getAttribute('aria-disabled')!=='true';
const LIVE_PHASES={1:'DP',2:'SP',4:'MP1',8:'BP',256:'MP2',512:'EP'};
function liveCampaign(api,doc){
 if(typeof api?.screen!=='function'||api.screen()!=='duel'||typeof api.state!=='function')return null;
 const run=api.state()?.run;const version=typeof api.content==='function'?(api.content()?.gameVersion||api.content()?.version):null;
 if(typeof version==='string'&&/^0\.\d+\.\d+$/.test(version)&&!['0.2.70','0.2.71','0.2.72'].includes(version))return null;
 if(!run||run.stage!=='duel'||run.sandbox||!run.started_at||!run.duel||!Array.isArray(run.selected)||!run.selected.length||!Array.isArray(run.pool))return null;
 if(run.tag||run.online||run.pvp||/tag|online|pvp|collector|draft-duel|replay|sandbox/i.test(String(run.history_mode||'')+' '+String(run.mode||'')+' '+String(run.historyMode||'')))return null;
 const root=doc.querySelector('#app > .duel');
 if(!root||root.querySelector('.duel-room-code,.cpu-hand,[data-cpu],.replay-controls,.collector-response-overlay,[data-tag]')||!root.querySelector('.duel-main .mat')||!root.querySelector('.duel-main > .hand')||!root.querySelector('.duel-main .lpbar')||!root.querySelector('.phases [data-phase]')||!root.querySelector('.duel-tools-right [data-do="duel-options"]'))return null;
 // Both native controls and actual campaign identity required. No free duel,
 // tutorial, watch/replay, online or two-sided test session.
 return {root,scope:[run.started_at,run.character,run.round,run.loop].join(':'),runRef:String(run.started_at),variant:Number(run.variant)||0,round:Number(run.round)||0};
}
function liveCatalogCard(node,context,fromHand=false){
 const id=liveCardId(node.getAttribute('data-code')||node.getAttribute('data-preview'));
 const text=liveText(node.querySelector('img')?.getAttribute('alt')||node.querySelector('span')?.textContent);
 if(!id||!text||/^(hidden card|face-down card|carta coperta|carta nascosta|card|carta)$/i.test(text))return null;
 const card=context?.index?.get(id);
 // DOM names can be localized, scripted or randomized. Only printed
 // metadata from a matching visible card is used to infer card effects.
 const reliable=!!card&&liveNorm(card.name)===liveNorm(text)&&!node.querySelector('.hand-misprint,.misprint,.masked-badge')&&!node.classList.contains('masked');
 return {id,name:text,card:reliable?card:null,faceUp:fromHand||node.hasAttribute('data-frame'),negated:node.classList.contains('negated'),defense:node.classList.contains('defense'),atk:liveNumber(node.querySelector('.power [data-stat="attack"]')?.textContent),def:liveNumber(node.querySelector('.power [data-stat="defense"]')?.textContent),canAttack:!fromHand&&node.classList.contains('can-attack'),reactions:node.classList.contains('reaction-available')?liveText(node.getAttribute('aria-label')):'',forced:node.hasAttribute('data-reaction-forced')};
}
function readLiveDuel(root,context,doc=root.ownerDocument){
 const hand=liveArray(root,'.duel-main > .hand > [data-hand]').filter(liveShown).map(x=>liveCatalogCard(x,context,true)).filter(Boolean);
 const own=[],enemy=[];let ownHidden=0,ownMonsterCount=0,enemyHidden=0,enemyMonsters=0,enemyBackRow=0;
 for(const z of liveArray(root,'.mat .zone[data-zone]').filter(liveShown)){
  const [side,loc]=String(z.getAttribute('data-zone')||'').split(',').map(Number);
  if(![0,1].includes(side)||![4,8].includes(loc)||z.classList.contains('empty')||!z.querySelector('img'))continue;
  if(side===1){if(loc===4)enemyMonsters++;if(loc===8)enemyBackRow++;}else if(loc===4)ownMonsterCount++;
  // Never read the ID, alt text or stats of an opponent face-down or masked
  // card, even when the game internally populated a known data-code attribute.
  if(side===1&&(!z.hasAttribute('data-frame')||z.querySelector('.masked-badge,.cpu-set-badge'))){enemyHidden++;continue;}
  const row=liveCatalogCard(z,context);
  if(!row){if(side===0)ownHidden++;else enemyHidden++;continue;}
  row.location=loc===4?'monster':'spell';(side===0?own:enemy).push(row);
 }
 const relicMap=new Map();
 for(const x of liveArray(root,'.active-relic-strip button[aria-label]').filter(liveShown)){
  const label=liveText(x.getAttribute('aria-label'));const id=liveText(x.getAttribute('data-relic'));
  if(id&&!relicMap.has(id))relicMap.set(id,{id,label,usable:x.classList.contains('usable')&&!x.classList.contains('negated')&&!x.classList.contains('used'),negated:x.classList.contains('negated'),used:x.classList.contains('used')});
 }
 const curses=liveArray(root,'.active-curse-strip button[aria-label]').filter(liveShown).map(x=>liveText(x.getAttribute('aria-label')));
 // Native pile buttons expose counts and a summon-ready class. Never
 // read the pile's data-preview, card image, deck top or contents.
 const piles={};
 for(const k of ['extra','grave','banished']){const el=root.querySelector('.zone.pile[data-pile="0,'+k+'"]');if(liveShown(el))piles[k]={count:liveNumber(el.querySelector('.count')?.textContent),ready:el.classList.contains('summon-ready')&&liveEnabled(el)};}
 const phases=liveArray(root,'.phases [data-phase]').filter(liveShown);
 const activePhase=phases.find(x=>x.classList.contains('active'));
 // Native button IDs are independent of translated labels.
 const phase=LIVE_PHASES[activePhase?.getAttribute('data-phase')]||liveText(activePhase?.textContent)||'?';
 const phaseButtons=phases.filter(liveEnabled).map(x=>({phase:LIVE_PHASES[x.getAttribute('data-phase')]||'',label:liveText(x.textContent)}));
 const phaseChoices=phaseButtons.map(x=>x.label);
 const ownTurn=!!root.querySelector('.field-character.own.fx-turn')||phaseButtons.some(x=>/^(BP|MP2|EP)$/.test(x.phase));
 const enemyTurn=!!root.querySelector('.field-character:not(.own).fx-turn');
 const hp={own:liveNumber(root.querySelector('.lpbar .life:not(.enemy) strong')?.textContent),enemy:liveNumber(root.querySelector('.lpbar .life.enemy strong')?.textContent)};
 const turn=liveNumber(root.querySelector('.lpbar .turn b')?.textContent);
 const prompt=liveArray(root,'.prompt,.field-selection,.field-reaction,.reaction-picker,.return-prompt').find(liveShown);
 const heading=liveText(prompt?.querySelector('.pick-heading h3,h3,.field-selection-panel strong,.reaction-context')?.textContent||prompt?.getAttribute('aria-label'));
 const source=liveText(prompt?.querySelector('.pick-heading small')?.textContent);
 const targets=[],visibleTargetCount=prompt?liveArray(prompt,'button.cardbtn[data-target]').filter(e=>liveEnabled(e)&&!e.classList.contains('selected')).length:0;
 if(prompt)for(const e of liveArray(prompt,'button.cardbtn[data-target][data-preview]').filter(liveEnabled)){
  if(e.querySelector('.card-place.enemy,.misprint')||e.classList.contains('selected'))continue;
  const place=liveText(e.querySelector('.card-place')?.textContent),name=liveText(e.querySelector('span')?.textContent),id=liveCardId(e.getAttribute('data-preview')),card=id&&context?.index?.get(id);
  if(!card||!name||liveNorm(name)!==liveNorm(card.name)||/hidden|face-down|copert|nascost/i.test(name))continue;
  targets.push({id,name,place,card});
 }
 // Native action popups are presented outside #app. Do not query their
 // internal responses; inspect only enabled text controls.
 const pop=liveArray(doc,'.action-pop').find(liveShown);
 const popChoices=pop?liveArray(pop,'button[data-act]').filter(liveEnabled).map(x=>liveText(x.querySelector('b')?.textContent||x.textContent)).filter(Boolean):[];
 const blockedReason=pop?liveText(pop.querySelector('.action-note')?.textContent):'';
 const inspected=liveText(root.querySelector('.inspection h3')?.textContent);
 const inspectedCard=enemy.some(c=>liveNorm(c.name)===liveNorm(inspected))?null:[...hand,...own].find(c=>liveNorm(c.name)===liveNorm(inspected))||null;
 const reactionPicker=liveArray(root,'.reaction-picker button[data-reaction-index]').filter(liveEnabled).map(e=>liveText(e.querySelector('span')?.textContent)).filter(Boolean);
 const otherReactions=liveArray(root,'.reaction-orb.reaction-available').some(liveEnabled);
 // Native field selection can be drawn without a prompt panel. Count highlighted
 // choices, but do not read identity or stats of any opposing face-down cards.
 const fieldTargets=liveArray(root,'.mat .zone.selectable[data-field-target],.duel-main > .hand > .selectable[data-field-target]').filter(liveEnabled);
 const fieldTargetCount=fieldTargets.filter(x=>!x.classList.contains('target-picked')).length;
 const fieldSelectedCount=fieldTargets.filter(x=>x.classList.contains('target-picked')).length;
 const confirmSelection=liveArray(root,'button[data-do="confirm-target"],button[data-do="unselect-done"],button[data-do="confirm-places"]').find(liveEnabled);
 const confirmLabel=liveText(confirmSelection?.getAttribute('aria-label')||confirmSelection?.getAttribute('title')||confirmSelection?.textContent);
 const returnToSelection=!!prompt?.classList.contains('return-prompt');
 const reactions=[...hand,...own].filter(c=>c.reactions).map(c=>({name:c.name,id:c.id,label:c.reactions,forced:c.forced}));
 const pickCount=liveText(prompt?.querySelector('.pick-count')?.textContent);
 return {hand,own,enemy,piles,ownHidden,ownMonsterCount,enemyHidden,enemyMonsters,enemyBackRow,relics:[...relicMap.values()],curses,phase,phaseChoices,phaseButtons,ownTurn:ownTurn&&!enemyTurn,enemyTurn,turn,hp,prompt:prompt?{heading,source,pickCount,targets,visibleTargetCount,reaction:!!root.querySelector('.field-reaction')}:null,popChoices,popOpen:!!pop,blockedReason,inspectedCard,reactionPicker,reactions,otherReactions,fieldTargetCount,fieldSelectedCount,confirmLabel,returnToSelection};
}
const liveNamed=(list,name)=>list.some(c=>liveNorm(c.name)===liveNorm(name));
const liveFamily=(c,word)=>liveNorm(c?.name).includes(liveNorm(word));
const liveRole=(c,role)=>c?.card?roles(c.card).includes(role)||(role==='search'&&/add.{0,160}from (?:your |the )?deck(?: or (?:your |the )?(?:graveyard|gy))? to (?:your |the )?hand/.test(liveNorm(c.card.desc))):false;
const liveOwnMonsters=v=>v.own.filter(c=>c.location==='monster'&&c.faceUp);
const liveCardType=c=>Number(c?.card?.data?.type)||0;
function liveSearchRank(target,v,context){
 const c=target.card,monsters=liveOwnMonsters(v),hand=v.hand,ownedNames=hand.map(x=>liveNorm(x.name)),family=monsters.some(x=>liveFamily(x,'Chronomaly'));
 const effect=liveNorm(c.desc),name=liveNorm(c.name),p=balanceProfile(c,context?.deck||[]),hasBodies=v.ownMonsterCount>0;
 let score=0,reasons=[];
 // Stage-aware, not acquisition scoring. Current cards in hand matter.
 if(!hasBodies&&p.normalBody){score+=4;reasons.push('normal-body');}
 if(p.search||p.directTutor){score+=3;reasons.push('access');}
 if(p.nominalAccess){score+=2;reasons.push('extension');}
 if(p.recovery&&hasBodies){score+=1;reasons.push('recovery');}
 if(ownedNames.includes(name)){score-=4;reasons.push('duplicate-hand');}
 if(p.dependent&&!p.normalBody){score-=2;reasons.push('dependent');}
 if(name==='chronomaly crystal bones'){if(v.enemyMonsters>0&&v.ownMonsterCount===0){score+=8;reasons.push('bones-live-condition');}else{score-=5;reasons.push('bones-field-condition');}}
 if(name==='chronomaly moai'){if(family){score+=7;reasons.push('moai-field-condition');}else score-=4;}
 if(name==='chronomaly tula guardian'){if(v.own.some(x=>x.location==='spell'&&x.faceUp&&liveNorm(x.card?.race)==='field')||v.enemy.some(x=>x.location==='spell'&&x.faceUp&&liveNorm(x.card?.race)==='field')){score+=5;reasons.push('field-spell-present');}else score-=4;}
 if(name==='chronomaly gordian knot'&&hand.some(x=>liveFamily(x,'Chronomaly')&&!liveFamily(x,'Gordian Knot'))){score+=6;reasons.push('gordian-hand-line');}
 if(name==='chronomaly nebra disk'&&!ownedNames.includes(name)){score+=3;reasons.push('nebra-access');}
 if(name==='battlewasp - sting the poison'&&hand.some(x=>liveFamily(x,'Battlewasp'))){score+=5;reasons.push('sting-access');}
 if(name==='speedroid terrortop'&&v.ownMonsterCount===0){score+=7;reasons.push('terrortop-empty-field');}
 if(/cannot special summon|cannot normal summon/.test(effect))reasons.push('printed-lock');
 // Reuse Builder's printed effect graph, but only connect cards actually
 // visible in hand/field. These points are hypotheses, never native legality.
 const visible=[...v.hand,...v.own].filter(x=>x.card&&!x.negated).map(x=>x.card);
 if(incomingEffects(c,visible).some(e=>e.kind==='summon'&&e.zone.includes('hand'))){score+=4;reasons.push('visible-hand-access');}
 if(effectEdges(c).some(e=>e.kind==='summon'&&e.zone.includes('hand')&&effectTargets(c,v.hand.filter(x=>x.card).map(x=>x.card),e).length)){score+=3;reasons.push('visible-hand-partner');}
 if(effectConflict(c,context?.deck||[])){score-=6;reasons.push('deck-conflict');}
 score+=goalPriority(context,target.id);if(goalConflict(context,target.id))score-=10;
 const advice=context?.getScore?.(target.id,'deck');if(advice?.recommendation==='suggested')score+=2;if(advice?.mark===-1)score-=3;
 return {...target,score,reasons};
}
// Board-dependent utility is a hypothesis, never an assertion of legality.
// Keep symmetric board wipes separate from targeted and one-sided removal.
function liveUtility(c,v,context){
 if(!c?.card||c.negated)return {score:0,reason:null};
 const d=liveNorm(c.card.desc),p=balanceProfile(c.card,context?.deck||[]),type=liveCardType(c);
 if(/destroy all monsters on the field/.test(d))return v.enemyMonsters>0&&v.ownMonsterCount===0?{score:10,reason:'wipe-empty'}:{score:0,reason:null};
 if(/destroy all spell and trap cards your opponent controls|destroy all spells and traps your opponent controls/.test(d)&&v.enemyBackRow>0)return {score:9,reason:'backrow'};
 if(/target 1 (?:spell\/trap|spell or trap)(?: card)? (?:on the field|your opponent controls)|destroy 1 (?:spell\/trap|spell or trap)(?: card)? on the field/.test(d)&&v.enemyBackRow>0)return {score:7,reason:'backrow'};
 if(/(?:destroy|banish|return).{0,70}monster(?:s)? your opponent controls|target 1 (?:face-up )?monster your opponent controls.{0,80}(?:destroy|banish|return|take control)/.test(d)&&v.enemyMonsters>0)return {score:7,reason:'removal'};
 if(p.draw)return {score:9,reason:'draw'};
 if(p.directTutor||liveRole(c,'search')){
  const row=context?.getScore?.(c.id,'deck');
  if(!evMissing(row).length&&!/if this card is (?:sent|destroyed)|when this card is (?:sent|destroyed)/.test(d))return {score:8,reason:'access'};
 }
 if((p.recovery||/target 1 monster in (?:your|either) (?:graveyard|gy); special summon/.test(d))&&v.piles?.grave?.count>0)return {score:6,reason:'recovery'};
 if((type&1)&&v.ownMonsterCount===0&&/if you control no (?:monsters|cards)[,:]? (?:you can )?special summon this card/.test(d))return {score:7,reason:'empty-field-special'};
 if((type&1)&&p.nominalAccess)return {score:5,reason:'engine'};
 if((type&1)&&p.normalBody&&v.ownMonsterCount===0)return {score:4,reason:'body'};
 if((type&4)&&p.interaction)return {score:3,reason:'trap'};
 return {score:0,reason:null};
}
function liveUtilityText(reason,it){return ({
 'wipe-empty':it?'Hai il campo mostri vuoto e l’avversario no; la rimozione globale può liberare il campo. Verifica immunità e altre risposte.':'Your monster field is empty and the opponent has monsters; a board wipe may clear the field. Check immunity and responses.',
 'backrow':it?'L’avversario ha Magie/Trappole sul campo: verifica il bersaglio, le protezioni e se conviene rimuoverle prima di svilupparti.':'The opponent has backrow: check the target, protection and whether to remove it before developing.',
 'removal':it?'L’avversario ha mostri; verifica il bersaglio e risposte prima di usare la rimozione.':'The opponent has monsters; check the target and responses before using removal.',
 'draw':it?'L’effetto permette di accedere a nuove risorse. Verifica costi, eventuali limiti e carte rimaste nel mazzo.':'The effect can provide new resources. Check costs, restrictions and cards left in the Deck.',
 'access':it?'Può aprire l’accesso al motore: verifica il bersaglio e le condizioni mostrate.':'It can give engine access; check the displayed targets and conditions.',
 'recovery':it?'Nel tuo Cimitero ci sono carte; verifica se esiste un bersaglio valido per il recupero.':'Your Graveyard has cards; check whether it has a valid recovery target.',
 'empty-field-special':it?'Il campo mostri proprio è vuoto: verifica se questa estensione è disponibile senza usare la Normal Summon.':'Your monster field is empty: check whether this extension is available without using the Normal Summon.',
 'engine':it?'È un elemento di sviluppo del motore; verifica condizioni, costo e lock.':'This is an engine development piece; check condition, cost and lock.',
 'body':it?'Hai il campo mostri vuoto; può essere un corpo per iniziare. Non assumo Normal Summon disponibile.':'Your monster field is empty; it may provide a starting body. Remaining Normal Summons are unknown.',
 'trap':it?'Può fornire interazione futura; se la posizioni, verifica quando sarà attivabile.':'It may provide future interaction; if set, check when it can be activated.'
 })[reason]||'';}
// Use public battle stats only. Never assume a face-down target's DEF,
// direct-attack permission, remaining attacks or the outcome of a chain.
function combatHint(v,ctx,it,out){
 const ready=liveOwnMonsters(v).filter(c=>c.canAttack&&!c.defense&&Number.isFinite(c.atk)&&c.atk>0)
  .sort((a,b)=>a.atk-b.atk||a.id-b.id);
 if(!ready.length)return null;
 const burn=ctx?.expedition?.goal==='burn';
 const lp=v.hp?.enemy;
 const warn=(v.enemyBackRow||v.enemyHidden)?(it?' Attenzione alle carte coperte o in seconda fila.':' Watch for sets or back-row responses.'):'';
 const caution=it?' Verifica bersaglio, effetti e risposte: nessuna chiusura garantita.':' Check targeting, effects and responses; no guaranteed lethal.';
 if(v.enemyMonsters===0){
  if(burn)return out('check','burn-hold',it?'Evita l’attacco diretto':'Avoid direct attacks',it?'Burn richiede zero danni da battaglia. Cerca danni da effetto.':'Burn requires zero battle damage. Look for effect damage.');
  const enough=lp>0&&ready.find(c=>c.atk>=lp),pick=enough||ready[ready.length-1];
  const sum=ready.reduce((n,c)=>n+c.atk,0);
  return out('conditional','attack-open-field',(it?'Valuta l’attacco con ':'Consider attacking with ')+pick.name,
   (it?'Campo avversario libero. ':'No opposing monsters. ')+pick.atk+' ATK'+(lp>0?' / '+lp+' LP':'')+
   (ready.length>1?(it?' · ATK disponibile in totale ':' · Total ready ATK ')+sum:'')+
   (lp>0&&sum>=lp?(it?'. Sulla carta basta per chiudere.':'. Enough on paper.'):'')+warn+caution,pick.id);
 }
 const pairs=[];
 for(const a of ready)for(const d of v.enemy){
  if(!d.faceUp||d.location!=='monster'||burn&&!d.defense)continue;
  const stat=d.defense?d.def:d.atk;
  if(!Number.isFinite(stat)||stat<0||a.atk<=stat)continue;
  const damage=d.defense?0:a.atk-stat;
  pairs.push({a,d,stat,damage,finish:lp>0&&damage>=lp});
 }
 pairs.sort((x,y)=>Number(y.finish)-Number(x.finish)||y.stat-x.stat||x.a.atk-y.a.atk||x.d.id-y.d.id);
 if(pairs.length){
  const {a,d,stat,damage}=pairs[0];
  return out('conditional','battle-favorable-stat',a.name+' → '+d.name,
   a.atk+' ATK > '+stat+(d.defense?' DEF':' ATK')+
   (d.defense?(it?'. Verifica eventuali danni perforanti.':'. Check for piercing damage.'):(it?' · Danno teorico ':' · Potential damage ')+damage+'.')+
   (ready.some(o=>o.atk>a.atk)?(it?' Tieni libero l’attaccante più forte.':' Keep the stronger attacker available.'):'')+warn+caution,a.id);
 }
 return out('check',burn?'burn-hold':'battle-review',burn?(it?'Preserva l’obiettivo Burn':'Keep the Burn goal'):(it?'Controlla i possibili bersagli':'Review attack targets'),
  burn?(it?'Nessuna difesa scoperta superabile senza rischiare danni da battaglia.':'No clear face-up defense target. Avoid battle damage.'):
  (it?'I valori visibili non indicano uno scambio favorevole. Controlla effetti, coperte e posizioni prima di attaccare.':'Visible stats show no favorable trade. Check effects, sets and positions first.'));
}
function liveHint(view,context,lang='en'){
 const it=lang==='it',out=(kind,rule,title,reason,cardId=null)=>({kind,rule,title,reason,cardId,evidenceKind:kind==='offered'?'visible-ui-option':kind==='conditional'?'visible-board-hypothesis':'abstention'});
 if(!view||view.turn==null||view.phase==='?'||!['own','enemy','hand','reactions','reactionPicker','popChoices','relics'].every(k=>Array.isArray(view[k])))return out('check','unknown-ui',it?'Interfaccia non riconosciuta':'Unrecognized interface',it?'Non posso verificare lo stato del duello.':'Cannot verify this duel state.');
 const t=view.prompt,own=liveOwnMonsters(view);
 if(t?.reaction||view.reactions.length||view.reactionPicker.length||view.otherReactions){
  const forced=view.reactions.find(x=>x.forced);
  if(forced)return out('offered','forced-reaction',it?'Effetto obbligatorio disponibile':'Mandatory effect available',forced.name+' · '+(it?'Completa la catena richiesta dal gioco.':'Complete the mandatory chain offered by the game.'),forced.id);
  const red=view.reactions.find(c=>c.id===26118970),black=view.reactions.find(c=>c.id===73580471);
  if(red&&black&&view.enemyMonsters+view.enemyBackRow>0)return out('conditional','rose-chain',it?'Valuta Red Rose prima di Black Rose':'Consider Red Rose before Black Rose',it?'Entrambi gli effetti sono mostrati. Se vuoi ripulire, Red CL1 e Black CL2 possono lasciare il bersaglio di recupero dopo il wipe; verifica costi, altre catene e campo proprio.':'Both effects are shown. If wiping is useful, Red CL1 then Black CL2 can leave the recovery target after the wipe; check costs, other chains and your board.',red.id);
  if(view.otherReactions&&!view.reactions.length&&!view.reactionPicker.length)return out('offered','chain-other-location',it?'Apri gli effetti disponibili ✦':'Open available effects ✦',it?'Il gioco mostra una risposta da un’altra zona. Apri la scelta nativa per vedere quale effetto; non assumo bersagli o costi.':'The game shows a response from another location. Open the native picker to identify the effect; I cannot assume targets or costs.');
  const single=view.reactions.length===1?view.reactions[0]:null;
  if(single?.name)return out('check','chain-check',it?'Valuta la risposta di '+single.name:'Review '+single.name+'’s response',it?'L’effetto è mostrato dal gioco. Controlla cosa sta risolvendo la catena e se vale la pena usare questa risorsa ora; non consiglio di attivare o passare alla cieca.':'The effect is displayed by the game. Check what the chain is resolving and whether this resource is worth using now; no blind activation or pass.',single.id);
  return out('check','chain-check',it?'Controlla la catena':'Review the chain',it?'Il gioco mostra effetti attivabili. Prima valuta bersaglio, costo, priorità e ciò a cui rispondi; non suggerisco di negare o passare alla cieca.':'The game shows available effects. Check target, cost, priority and the triggering action; I will not blindly negate or pass.');
 }
 if(view.returnToSelection)return out('offered','return-selection',it?'Torna alla selezione':'Return to selection',it?'La scelta nativa è stata nascosta. Riaprila per vedere bersagli, materiali o opzioni disponibili.':'The native selection is hidden. Reopen it to see targets, materials or available options.');
 if(view.confirmLabel)return out('offered','selection-confirm',it?'Selezione confermabile':'Selection can be confirmed',it?'Il gioco abilita il pulsante di conferma. Se hai scelto i materiali/bersagli desiderati, puoi completare la selezione.':'The game enables confirmation. If the intended materials/targets are selected, you can complete your choice.');
 if(t){
  const addOne=/^(add 1 card to your hand|aggiungi 1 carta alla tua mano|aggiungi una carta alla tua mano)$/i.test(t.heading);
  const countOk=!t.pickCount||/^0\s*\/\s*1$/.test(t.pickCount);
  if(addOne&&countOk&&t.targets.length&&context){
   if(t.targets.length!==t.visibleTargetCount)return out('check','search-partial',it?'Verifica le carte disponibili':'Review the available cards',it?'Non riconosco tutte le opzioni, quindi non le metto in ordine.':'Some options are unrecognized, so I cannot compare them reliably.');
   const ranked=[...new Map(t.targets.map(x=>[x.id,liveSearchRank(x,view,context)])).values()].sort((a,b)=>b.score-a.score||a.id-b.id);
   const first=ranked[0],second=ranked[1];
   if(t.visibleTargetCount===1&&!second)return out('offered','single-search-target',it?'Unico bersaglio mostrato: '+first.name:'Only displayed target: '+first.name,it?'Il gioco mostra un solo bersaglio. Controlla se vuoi proseguire con la ricerca; non è obbligatorio sceglierlo se il gioco permette di rinunciare.':'The game displays one target. Check whether you want to proceed; it is not mandatory if the game permits declining.',first.id);
   if(first.score>=3&&(!second||first.score>second.score))return out('offered','search-target',it?'Valuta '+first.name:'Consider '+first.name,it?'È tra i bersagli mostrati. Priorità stimata con mano attuale, accesso al motore e risorse; non è una combo garantita.':'It is among the displayed targets. Ranked for current hand, engine access and resources; no guaranteed combo.',first.id);
   return out('check','search-uncertain',it?'Scegli il pezzo che completa la mano':'Choose the missing piece',second?(it?'Confronta '+first.name+' e '+second.name+': nessuna priorità netta con la mano visibile.':'Compare '+first.name+' and '+second.name+': no clear priority with the visible hand.'):(it?'Non ho una priorità verificabile per '+first.name+'.':'I cannot establish a clear priority for '+first.name+'.'));
  }
  if(view.fieldTargetCount>0)return out('offered','highlighted-selection',it?'Scegli una carta evidenziata':'Choose a highlighted card',it?`${view.fieldTargetCount} opzioni evidenziate; verifica materiali e bersagli. Le carte coperte restano sconosciute.`:`${view.fieldTargetCount} highlighted options; verify materials and targets. Face-down cards remain unknown.`);
  return out('check','selection-check',it?'Completa la selezione del gioco':'Complete the game’s selection',t.heading|| (it?'Materiali, costi e bersagli richiedono conferma nativa.':'Materials, costs and targets require native confirmation.'));
 }
 if(!t&&view.fieldTargetCount>0)return out('offered','highlighted-selection',it?'Controlla le carte evidenziate':'Review highlighted cards',it?`${view.fieldTargetCount} opzioni native sul campo/mano. Scegli il bersaglio o materiale desiderato; non assumo quale effetto stia risolvendo.`:`${view.fieldTargetCount} native options on field/hand. Select the intended target/material; the resolving effect is not assumed.`);
 if(view.fieldSelectedCount>0)return out('check','selection-in-progress',it?'Selezione in corso':'Selection in progress',it?'Completa la selezione corrente nel gioco.':'Finish the current selection in the game.');
 if(view.popOpen&&view.popChoices.length&&view.inspectedCard){
  const c=view.inspectedCard,act=view.popChoices.find(x=>/^(activate|attiva)(\b|$)/i.test(x)),summon=view.popChoices.find(x=>/^(normal summon|summon|special summon|evoca|evocazione speciale)(\b|$)/i.test(x));
  if(act&&c.card&&liveRole(c,'search')&&!c.negated)return out('offered','open-search-effect',act+' · '+c.name,it?'L’effetto compare tra le opzioni native e la carta ha accesso al mazzo. Verifica il bersaglio e l’eventuale effetto alternativo prima di confermare.':'The effect is a displayed option and this card has search access. Verify target and alternate effects before confirming.',c.id);
  if(summon&&c.card&&view.ownTurn&&liveRole(c,'search'))return out('offered','summon-starter',summon+' · '+c.name,it?'Evocazione mostrata dal gioco; può avviare l’accesso al motore. Controlla se l’effetto si applica al tipo di evocazione scelto.':'Summon displayed by the game; can enable engine access. Check whether the effect applies to this summon type.',c.id);
  const utility=liveUtility(c,view,context),attack=view.popChoices.find(x=>/^(attack|attacca)(\b|$)/i.test(x)),set=view.popChoices.find(x=>/^(set|posiziona)(\b|$)/i.test(x));
  if(act&&utility.score>=5&&!c.negated)return out('offered','native-utility-effect',act+' · '+c.name,liveUtilityText(utility.reason,it),c.id);
  if(summon&&view.ownTurn&&c.card)return out('offered','native-summon',summon+' · '+c.name,(utility.reason?liveUtilityText(utility.reason,it)+' ': '')+(it?'Il gioco mostra questa evocazione; verifica materiali, costi e il piano prima di confermare.':'The game displays this summon; check materials, costs and your plan before confirming.'),c.id);
  if(attack&&context?.expedition?.goal==='burn')return out('check','burn-action',it?'Evita danni da battaglia':'Avoid battle damage',it?'Attacca solo se puoi rimuovere un mostro senza infliggere danni. Controlla gli effetti perforanti.':'Only attack if you can clear a monster without battle damage. Check piercing effects.');
  if(attack&&view.ownTurn&&view.phase==='BP'&&c.atk!=null)return out('offered','native-attack',attack+' · '+c.name,it?'Il gioco mostra l’attacco. Controlla il bersaglio, le coperte e le possibili risposte.':'The game displays the attack. Check the target, sets and possible responses.',c.id);
  if(set&&utility.reason==='trap')return out('offered','native-set',set+' · '+c.name,liveUtilityText('trap',it),c.id);
  return out('offered','native-actions',it?'Opzioni disponibili per '+c.name:'Available options for '+c.name,view.popChoices.join(' · ')+(it?' · Il gioco le mostra, ma non ho evidenza per preferirne una.':' · The game offers these, but I do not have evidence to prefer one.'),c.id);
 }
 if(view.popOpen&&view.popChoices.length)return out('offered','native-menu-unattributed',it?'Menu azioni disponibile':'Action menu available',view.popChoices.join(' · ')+(it?' · Non posso associare con certezza queste opzioni a una carta.':' · I cannot reliably associate these options with a card.'));
 if(view.popOpen&&!view.popChoices.length)return out('check','native-action-blocked',it?'Azione non disponibile':'Action unavailable',view.blockedReason||(it?'Il menu non mostra azioni abilitate. Controlla il motivo indicato dal gioco oppure prova una carta diversa.':'The menu has no enabled actions. Review the game’s reason or inspect another card.'));
 if(!view.ownTurn)return out('check','waiting',it?'Turno avversario o risoluzione':'Opponent turn or resolution',it?'Conserva risorse e aspetta una finestra di risposta visibile.':'Preserve resources and wait for a visible response window.');
 if(/^BP$/i.test(view.phase)){
  const battle=combatHint(view,context,it,out);if(battle)return battle;
 }
 if(view.relics.some(r=>r.usable)){const r=view.relics.find(x=>x.usable);return out('offered','relic-ready',it?'Valuta reliquia disponibile':'Consider available relic',r.label);}
 if(context?.expedition?.goal!=='noextra'&&/^MP[12]$/i.test(view.phase)&&view.piles?.extra?.ready)return out('offered','extra-ready',it?'Apri l’Extra Deck: evocazione disponibile':'Open Extra Deck: summon available',it?'Il gioco mostra l’indicatore nativo di evocazione. Controlla la lista dei mostri e i materiali prima di scegliere; non posso conoscere il bersaglio prima che lo mostri.':'The game shows its native summon indicator. Check the displayed monsters and materials before choosing; the target is unknown until shown.');
 if(/^MP[12]$/i.test(view.phase)&&view.piles?.grave?.ready)return out('offered','grave-ready',it?'Controlla il Cimitero: azione disponibile':'Check Graveyard: action available',it?'Indicatore nativo di effetto o evocazione disponibile. Verifica la carta e il costo.':'Native indicator of an available effect or summon. Verify the card and cost.');
 if(/^MP[12]$/i.test(view.phase)){
  const skull=view.hand.find(c=>c.card&&c.id===51435705);
  if(skull&&own.some(c=>liveFamily(c,'Chronomaly')))return out('conditional','chronomaly-skull',it?'Controlla le azioni di Chronomaly Crystal Skull':'Check Chronomaly Crystal Skull’s actions',it?'Controlli una Chronomaly: il suo effetto di ricerca può completare la mano, se il costo e il once-per-turn sono disponibili. Apri le azioni native.':'You control a Chronomaly: its search can complete your hand, if cost and once-per-turn allow it. Open the native actions.',skull.id);
  const bones=view.hand.find(c=>c.card&&c.id===15941690);
  if(bones&&view.ownMonsterCount===0&&view.enemyMonsters>0)return out('conditional','chronomaly-bones',it?'Controlla Chronomaly Crystal Bones':'Check Chronomaly Crystal Bones',it?'Campo proprio senza mostri visibili e mostro avversario: possibile estensione senza consumare la Normal. Verifica il gioco.':'No visible own monster and an opponent monster: possible extension without using the Normal Summon. Verify in game.',bones.id);
  const bodyValue=c=>{
    if(c.utility.reason!=='body')return 0;
    const evidence=context?.relics?.flatMap(r=>relicMatches(c.card,r,context).hits)||[];
    const stats=fieldStats(c.card,evidence);
    return stats.atk+Math.max(0,stats.def-stats.atk)*.25;
  };
  const candidates=view.hand.filter(c=>c.card&&!c.negated&&!goalConflict(context,c.id))
    .map(c=>({...c,utility:liveUtility(c,view,context)}))
    .sort((a,b)=>(b.utility.score+goalPriority(context,b.id))-(a.utility.score+goalPriority(context,a.id))||bodyValue(b)-bodyValue(a)||a.id-b.id);
  const primary=candidates[0];
  if(primary?.utility.score>=9&&primary.utility.reason!=='draw')return out('conditional','board-priority',(it?'Controlla ':'Check ')+primary.name,liveUtilityText(primary.utility.reason,it)+(it?' Apri le azioni per verificare costi e disponibilità.':' Open actions to verify availability and costs.'),primary.id);
  const objective=candidates.find(c=>goalPriority(context,c.id)>0);
  if(objective&&['burn','deckout'].includes(context.expedition?.goal))return out('conditional','goal-inspect',(it?'Controlla ':'Check ')+objective.name,
    'Expedition · '+EXPEDITION_GOALS[context.expedition.goal][it?0:1]+(it?'. Verifica costi, tempi e bersagli dal menu.':'. Check timing, costs and targets in the menu.'),objective.id);
  const starters=candidates.filter(c=>c.utility.reason==='access'&&liveRole(c,'search')&&((liveCardType(c)&1)!==0||liveRole(c,'extend')));
  if(starters.length)return out('conditional','starter-inspect',it?'Controlla le azioni di '+starters[0].name:'Check '+starters[0].name+'’s actions',it?'È un punto di accesso nella mano. Apri il menu nativo per sapere se è attivabile ora. Non assumo Normal Summon libera o assenza di lock.':'This is an access piece in hand. Open its native menu to see what is available; no assumption about Normal Summon or locks.',starters[0].id);
  const inspect=candidates.find(c=>c.utility.score>0);
  if(inspect)return out('conditional','utility-inspect',it?'Controlla le azioni di '+inspect.name:'Check '+inspect.name+'’s actions',liveUtilityText(inspect.utility.reason,it)+(it?' Apri il menu nativo: la disponibilità non è ancora verificata.':' Open the native menu: availability is not yet verified.'),inspect.id);
  if(context?.expedition?.goal!=='noextra'&&rootlessExtra(view))return out('check','extra-review',it?'Controlla l’Extra Deck':'Check the Extra Deck',it?'Verifica le evocazioni offerte dall’interfaccia e mantieni una risorsa per il seguito.':'Check summons offered by the interface and retain a follow-up resource.');
 }
 const next=(view.phaseButtons||[]).find(x=>x.phase==='BP'&&view.ownMonsterCount>0&&context?.expedition?.goal!=='burn')||(view.phaseButtons||[]).find(x=>['MP2','EP'].includes(x.phase));
 if(next)return out('offered','phase-option',it?'Fase disponibile: '+next.label:'Available phase: '+next.label,it?'Il gioco consente di proseguire. Prima controlla le azioni ancora utili in mano e campo; non è un consiglio automatico di terminare il turno.':'The game allows proceeding. First inspect useful actions still available in hand/field; this is not an instruction to automatically end the turn.');
 return out('check','no-confirmed-action',it?'Apri le azioni di una carta':'Open a card’s actions',it?'Non vedo una scelta legale ancora: tocca una carta per aprire il menu nativo e aggiorna Coach. Non occorre un modello AI.':'No legal choice is visible yet: tap a card to open its native menu and refresh Coach. No AI model is required.');
}
function rootlessExtra(view){return liveOwnMonsters(view).length>=2;}
function liveDeckSignature(context){if(!context)return null;return JSON.stringify([context.characterIndex,context.variant,[...(context.deckIds||[])].sort((a,b)=>a-b),context.relics.map(r=>r.key).sort()]);}
function liveObserve(session,scope,view,hint,context){
 const stamp=JSON.stringify([scope.scope,view.turn,view.phase,hint.rule,hint.cardId,hint.kind]);
 let row=session.liveNotes.find(x=>x.stamp===stamp);
 if(row)return row;
 row={stamp,runRef:scope.runRef,deckSignature:liveDeckSignature(context),turn:view.turn,phase:view.phase,rule:hint.rule,kind:hint.kind,cardId:hint.cardId,feedback:null,uiChoice:null};
 session.liveNotes.push(row);if(session.liveNotes.length>120)session.liveNotes.shift();return row;
}
function liveFeedbackSummary(session,context){
 const signature=liveDeckSignature(context),rows=(session.liveNotes||[]).filter(r=>r.deckSignature===signature&&r.runRef===context?.runRef);
 return {total:rows.length,useful:rows.filter(r=>r.feedback==='helpful').length,notUseful:rows.filter(r=>r.feedback==='not-helpful').length,followed:rows.filter(r=>r.uiChoice!==null).length,historical:(session.liveNotes||[]).length-rows.length};
}
const safeExportVersion=x=>typeof x==='string'&&/^\d{1,3}\.\d{1,3}\.\d{1,4}$/.test(x)?x:'unknown';
function liveFeedbackExport(session,context,all=false,includeContext=false){
 const signature=liveDeckSignature(context),currentRows=(session.liveNotes||[]).filter(r=>r.deckSignature===signature&&r.runRef===context?.runRef);
 const rows=all?(session.liveNotes||[]):currentRows,groups=new Map();
 for(const row of rows){if(!groups.has(row.deckSignature)){let data=null;try{data=JSON.parse(row.deckSignature);}catch{}groups.set(row.deckSignature,{group:groups.size,...(includeContext===true?{characterIndex:data?.[0]??null,variant:data?.[1]??null,deck:data?.[2]||[],heldRelics:data?.[3]||[]}:{})});}}
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.4.0',buildFlag:CODEX_BUILD_FLAG,kind:'live-hint-feedback',evidenceKind:'user-feedback-on-advice',competitiveEligible:false,context:{version:safeExportVersion(context?.gameVersion),...(includeContext===true?{deck:context?.deckIds||[],heldRelics:context?.relics?.map(x=>x.key)||[]}: {})},deckGroups:[...groups.values()],records:rows.map(({turn,phase,rule,kind,cardId,feedback,uiChoice,deckSignature,runRef})=>({turn,phase,rule,kind,cardId,feedback,uiChoice,deckGroup:groups.get(deckSignature)?.group??null,sameCurrentRunAndDeck:deckSignature===signature&&runRef===context?.runRef,evidenceKind:'user-feedback-on-advice',causal:false})),limitations:['Only explicit hint feedback and subsequent visible native UI clicks; no execution, outcome, resolution or pilot error inferred. No hidden zones, run identifier or raw responses. Current and historical deck, relic and character context are omitted unless explicitly selected.']};
}
function installLiveCoach(api,getContext,session,doc=document){
 if(api.options?.live_coach===false||typeof MutationObserver==='undefined'||typeof api.screen!=='function'||typeof api.state!=='function'||!doc.body)return null;
 session.liveNotes??=[];
 let button=null,panel=null,activeScope=null,observer=null,scheduled=false,opened=false,lastFingerprint=null,lastRow=null;
 const l=()=>LIVE_LABELS[locale()];
 const textNode=(tag,cls,text)=>{const e=doc.createElement(tag);e.className=cls||'';e.textContent=text;return e;};
 const uiButton=(text,action,cls='dc-live-btn')=>{const e=textNode('button',cls,text);e.type='button';e.addEventListener('pointerdown',ev=>ev.stopPropagation());e.addEventListener('click',ev=>{ev.stopPropagation();action();});return e;};
 function remove(){button?.remove();panel?.remove();button=panel=null;opened=false;lastFingerprint=lastRow=null;activeScope=null;}
 function close(){
  const restore=Boolean(panel?.contains(doc.activeElement)||panel===doc.activeElement);
  panel?.remove();panel=null;opened=false;lastFingerprint=lastRow=null;button?.setAttribute('aria-expanded','false');
  if(restore)button?.focus({preventScroll:true});
 }
 function escapeCoach(event){
  if(event.defaultPrevented||event.key!=='Escape'||!opened||!panel||panel.hidden||doc.querySelector('dialog[open]:not(.dc-live-panel)'))return;
  if(doc.activeElement!==button&&!panel.contains(doc.activeElement))return;
  event.preventDefault();event.stopPropagation();close();
 }
 // Anchor to the inspection area when the game places it above or beside
 // the playmat. A collapsed hint must leave the hand and phase rail visible.
 function dockCoach(root){
  if(!panel)return;
  const mat=root.querySelector('.mat')?.getBoundingClientRect?.(),space=root.querySelector('.inspection')?.getBoundingClientRect?.();
  let dock='',height='',width='';
  const dockMinWidth=(doc.defaultView?.innerHeight||Infinity)<500?166:230;
  if(mat&&space&&space.width>=dockMinWidth&&space.height>110){
   if(space.bottom<=mat.top+2){
    dock='top';height=Math.floor(Math.min(space.height-12,mat.top-14))+'px';
    width=Math.min(375,Math.floor(space.width-12))+'px';
   }else if(space.right<=mat.left+2){
    dock='left';width=Math.floor(space.width-12)+'px';
    height=Math.floor(space.height-16)+'px';
   }
  }
  if(panel.dataset.dcDock!==dock)panel.dataset.dcDock=dock;
  const edge=dock==='top'?Math.max(0,Math.ceil(doc.defaultView.innerHeight-space.bottom+5))+'px':'';
  if(panel.style.getPropertyValue('--dock-bottom')!==edge)panel.style.setProperty('--dock-bottom',edge);
  if(panel.style.getPropertyValue('--dock-h')!==height)panel.style.setProperty('--dock-h',height);
  if(panel.style.getPropertyValue('--dock-w')!==width)panel.style.setProperty('--dock-w',width);
 }
 function draw(force=false,record=false){
  const current=liveCampaign(api,doc);if(!current||current.scope!==activeScope){remove();return;}
  if(!opened||!panel)return;
  dockCoach(current.root);
  // No native screen data while an unrelated modal is open.
  if(doc.querySelector('dialog[open]:not(.dc-live-panel)')){panel.hidden=true;return;}panel.hidden=false;
  const ctx=getContext(),v=readLiveDuel(current.root,ctx,doc),h=coachConnectedHint(v,ctx,locale(),session.learn,learnCurrent(ctx,api.state()?.run,api));
  const fingerprint=JSON.stringify([v.turn,v.phase,v.hp,v.hand.map(x=>[x.id,x.reactions]),v.own.map(x=>[x.id,x.atk,x.def,x.canAttack,x.reactions]),v.enemy.map(x=>[x.id,x.atk,x.def]),v.ownMonsterCount,v.enemyHidden,v.enemyMonsters,v.enemyBackRow,v.piles,v.relics.map(x=>[x.id,x.usable,x.used,x.negated]),v.curses,v.prompt?.heading,v.prompt?.pickCount,v.prompt?.targets.map(x=>x.id),v.popChoices,v.popOpen,v.blockedReason,v.reactionPicker,v.otherReactions,v.fieldTargetCount,v.fieldSelectedCount,v.confirmLabel,v.returnToSelection,v.phaseChoices,v.ownTurn,v.enemyTurn,v.own.map(x=>[x.faceUp,x.defense,x.negated]),v.enemy.map(x=>[x.faceUp,x.defense,x.negated]),h.rule,h.cardId,h.title,h.reason,h.learnText]);
  if(!force&&fingerprint===lastFingerprint)return;
  const openDetails=[...panel.querySelectorAll('details')].filter(d=>d.open).map(d=>d.dataset.section);
  const scrollTop=panel.scrollTop;
  const active=doc.activeElement;
  const ownedFocus=active&&active!==panel&&panel.contains(active);
  const oldControls=[...panel.querySelectorAll('button,summary')];
  const focusIndex=ownedFocus?oldControls.indexOf(active):-1;
  const focusLabel=focusIndex>=0?(active.getAttribute('aria-label')||active.textContent):null;
  lastFingerprint=fingerprint;
  const language=l();panel.replaceChildren();
  const top=textNode('header','dc-live-header',panel.dataset.dcDock==='left'&&(doc.defaultView?.innerHeight||Infinity)<500?'Coach':language.title),x=uiButton('×',close);x.setAttribute('aria-label',language.close);const mini=uiButton(panel.classList.contains('dc-mini')?'▾':'▴',()=>{panel.classList.toggle('dc-mini');syncMini();});
  const syncMini=()=>{const small=panel.classList.contains('dc-mini');mini.textContent=small?'▾':'▴';mini.setAttribute('aria-expanded',String(!small));mini.setAttribute('aria-label',locale()==='it'?(small?'Espandi':'Riduci'):(small?'Expand':'Minimize'));};
  syncMini();top.append(mini,x);panel.append(top);
  const subtitle=textNode('p','dc-live-muted',`T${v.turn??'?'} · ${v.phase} · ${v.hp.own??'?'} / ${v.hp.enemy??'?'} LP`);panel.append(subtitle);
  const box=textNode('div','dc-live-hint '+h.kind,'');
  const heading=textNode('strong','','');
  // Give the game's text localizer an isolated card name instead of embedding it in a sentence.
  const named=h.cardId&&ctx?.index?.get(h.cardId)?.name;
  if(named&&h.title.includes(named)){
   const at=h.title.indexOf(named);heading.append(h.title.slice(0,at),textNode('span','dc-live-card-name',named),h.title.slice(at+named.length));
  }else heading.textContent=h.title;
  box.setAttribute('aria-live','polite');box.append(textNode('small','dc-live-level',language[h.kind]),heading,textNode('p','',h.reason));if(h.learnText)box.append(textNode('p','dc-live-learn-note',h.learnText));panel.append(box);
  const options=[...v.popChoices,...v.reactionPicker,...v.reactions.map(x=>x.label),...v.phaseChoices].filter(Boolean).slice(0,9);
  if(options.length){const d=textNode('details','dc-live-details','');d.dataset.section='options';d.append(textNode('summary','',language.options),textNode('p','',options.join(' · ')));panel.append(d);}
  const board=textNode('details','dc-live-details','');board.dataset.section='board';board.append(textNode('summary','',language.field+' · '+language.hand),textNode('p','',language.hand+': '+(v.hand.map(x=>x.name).join(' · ')||language.noCards)),textNode('p','',language.field+': '+(v.own.map(x=>x.name).join(' · ')||language.noCards)),textNode('p','',language.enemy+': '+v.enemy.map(x=>x.name).join(' · ')+(v.enemyHidden?' · '+v.enemyHidden+' '+language.faceDown:'')),textNode('p','',language.relics+': '+v.relics.map(x=>x.label).join(' · ')),textNode('p','',`Extra: ${v.piles.extra?.count??'?'} · GY: ${v.piles.grave?.count??'?'} · Banished: ${v.piles.banished?.count??'?'}`));panel.append(board);
  // Only an explicit Hint/Refresh records an advisory episode; background
  // state refresh is not a decision, and cannot be called a chosen action.
  lastRow=record?liveObserve(session,current,v,h,ctx):null;
  const controls=textNode('div','dc-live-controls','');controls.append(uiButton(language.refresh,()=>draw(true,true)));
  if(lastRow){const row=lastRow;for(const [value,name] of [['helpful',language.useful],['not-helpful',language.notUseful]]){const b=uiButton(name,()=>{row.feedback=value;status.textContent=language.recorded;for(const k of controls.querySelectorAll('[data-dc-feedback]'))k.setAttribute('aria-pressed',String(k.getAttribute('data-dc-feedback')===value));});b.setAttribute('data-dc-feedback',value);b.setAttribute('aria-pressed',String(row.feedback===value));controls.append(b);}}
  const status=textNode('p','dc-live-muted',lastRow?.feedback?language.recorded:'');status.setAttribute('role','status');const notes=textNode('details','dc-live-details','');notes.dataset.section='notes';
  notes.append(textNode('summary','',locale()==='it'?'Limiti del Coach':'Coach limits'),textNode('p','dc-live-muted',language.note),textNode('p','dc-live-muted',language.disclaimer));
  panel.append(controls,status,notes);for(const d of panel.querySelectorAll('details'))d.open=openDetails.includes(d.dataset.section);
  panel.scrollTop=scrollTop;
  if(focusIndex>=0){
   const controls=[...panel.querySelectorAll('button,summary')];
   const replacement=controls.find(control=>(control.getAttribute('aria-label')||control.textContent)===focusLabel);
   (replacement||panel).focus({preventScroll:true});
  }
 }
 function sync(){
  scheduled=false;const current=liveCampaign(api,doc);
  if(!current){if(button||panel)remove();return;}
  if(activeScope!==current.scope){remove();activeScope=current.scope;}
  const tools=current.root.querySelector('.duel-tools-right');
  if(!button?.isConnected||button.parentElement!==tools){button?.remove();button=uiButton(l().coach,()=>{if(opened){close();return;}opened=true;panel=doc.createElement('aside');panel.className='dc-live-panel';if(doc.defaultView?.matchMedia?.('(max-width: 600px), (max-height: 500px)').matches)panel.classList.add('dc-mini');panel.setAttribute('aria-label',l().title);panel.tabIndex=-1;doc.body.append(panel);button.setAttribute('aria-expanded','true');draw(true,true);if(panel&&!panel.hidden)panel.focus({preventScroll:true});},'dc-live-toggle');button.setAttribute('aria-expanded',String(opened));button.setAttribute('aria-label',l().title);button.title=l().title;tools.prepend(button);}
  if(opened)draw();
 }
 function observeNativeClick(event){
  if(!opened||!lastRow||lastRow.uiChoice)return;
  const target=event.target?.closest?.('button');if(!target||target.closest('.dc-live-panel,.dc-live-toggle')||!liveEnabled(target))return;
  const current=liveCampaign(api,doc);if(!current||current.scope!==activeScope)return;
  const ctx=getContext(),v=readLiveDuel(current.root,ctx,doc),h=coachConnectedHint(v,ctx,locale(),session.learn,learnCurrent(ctx,api.state()?.run,api));
  if(v.turn!==lastRow.turn||v.phase!==lastRow.phase||h.rule!==lastRow.rule||h.cardId!==lastRow.cardId)return;
  let choice=null;
  if(current.root.contains(target)&&target.matches('button.cardbtn[data-target][data-preview]')){
   const id=liveCardId(target.getAttribute('data-preview')),known=v.prompt?.targets.find(c=>c.id===id);
   if(known&&liveText(target.querySelector('span')?.textContent)===known.name)choice={kind:'target-click',cardId:known.id,label:known.name};
  }else if(target.closest('.action-pop')&&target.matches('button[data-act]')&&v.inspectedCard){
   const label=liveText(target.querySelector('b')?.textContent||target.textContent);
   if(v.popChoices.includes(label))choice={kind:'action-click',cardId:v.inspectedCard.id,label};
  }else if(current.root.contains(target)&&target.matches('.phases button[data-phase]')&&v.phaseChoices.includes(liveText(target.textContent)))choice={kind:'phase-click',cardId:null,label:liveText(target.textContent)};
  if(choice)lastRow.uiChoice={...choice,evidenceKind:'visible-native-ui-click',resolutionKnown:false};
 }
 doc.addEventListener('click',observeNativeClick,true);
 doc.addEventListener('keydown',escapeCoach,true);
 const queue=()=>{if(scheduled)return;scheduled=true;setTimeout(sync,80);};
 doc.defaultView?.addEventListener?.('resize',queue);
 observer=new MutationObserver(records=>{if(records.every(r=>r.target===panel||r.target===button||r.target?.closest?.('.dc-live-panel,.dc-live-toggle')))return;if(!opened&&records.every(r=>r.type!=='childList'||!r.target?.matches?.('#app,.duel,.duel-main,.duel-tools-right')&&!Array.from(r.addedNodes||[]).some(n=>n.matches?.('#app,.duel,.duel-tools-right'))&&!Array.from(r.removedNodes||[]).some(n=>n===button||n.matches?.('.duel,.duel-tools-right'))))return;queue();});
 observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled','hidden','open','data-code','data-frame','aria-label','data-reaction-forced'],characterData:true});
 queue();
 return {dispose(){observer.disconnect();doc.defaultView?.removeEventListener?.('resize',queue);doc.removeEventListener('click',observeNativeClick,true);doc.removeEventListener('keydown',escapeCoach,true);remove();},sync};
}

/* One workspace, separate engines. No live engine hooks: the Coach cards are
 * audited exercises, not a reconstruction of current legal options. */
const LAB_LABELS={
 it:{title:'Duelist Codex · Lab',builder:'Costruisci',coach:'Allenati',review:'Analizza',deck:'Mazzo attuale',noRun:'Nessuna run attiva. Le esercitazioni e l’import restano disponibili.',coachIntro:'Allenati su decisioni verificate nel motore. Durante una run usa il pulsante Coach sul campo.',choose:'Scegli una mossa',hint:'Mostra suggerimento',correct:'Scelta consigliata',wrong:'Rivedi questa scelta',next:'Prossimo scenario',reviewIntro:'Importa un replay YGORD (.ygoreplay), un export Run Chronicles o un report delle decisioni native (.json). I dati restano in memoria locale; nessun upload.',seat:'Prospettiva del replay (tua)',seatNone:'Seleziona il tuo lato',import:'Importa file',clear:'Svuota analisi',export:'Esporta evidenze',meta:'Metadati del replay',partial:'Cronologia osservata, parziale',noClaims:'Questi dati non provano opportunità legali, errori di pilotaggio, brick o win rate HAT.',current:'Stessa run, composizione e reliquie detenute',unknownVersion:'Stesso contesto, versione non verificata',historical:'Altri contesti o versioni',unlinked:'Senza setup associato',checks:'Da approfondire col Builder',opening:'Verifica accesso ai mostri: nessuna evocazione registrata in sconfitte.',interaction:'Verifica risposte e recupero: danni subiti in sconfitte.',pressure:'Verifica ritmo e ripartenza: duello lungo con poche evocazioni e attacchi registrati.',noChecks:'Nessuna diagnosi affidabile da questi dati. Il Builder conserva i propri suggerimenti statici.',static:'Ipotesi del Builder, da verificare in partita.',match:'Composizione attuale corrispondente',different:'Composizione attuale diversa o sconosciuta',raw:'Il replay contiene risposte registrate, non una diagnosi. Non vengono eseguiti script né mostrati i dati avversari.',error:'Import non valido o formato non supportato.',empty:'Ancora nessun file importato.',shared:'Osservazioni non cambiano automaticamente i punteggi o le carte del mazzo.',onlyPractice:'Scenario di allenamento · nessuna azione applicata al gioco',verified:'Scenari nativi 0.2.71 + AIO 3.1.0; senza reliquie.'},
 en:{title:'Duelist Codex · Lab',builder:'Build',coach:'Practice',review:'Review',deck:'Current deck',noRun:'No active run. Practice and import are still available.',coachIntro:'Practice engine-verified decisions. During a run use the Coach button on the field.',choose:'Choose an action',hint:'Show hint',correct:'Recommended choice',wrong:'Review this choice',next:'Next scenario',reviewIntro:'Import a YGORD replay (.ygoreplay), Run Chronicles export or native decision trace report (.json). Data stays in local memory; no upload.',seat:'Replay perspective (yours)',seatNone:'Select your side',import:'Import file',clear:'Clear review',export:'Export evidence',meta:'Replay metadata',partial:'Partial observed history',noClaims:'These data do not establish legal opportunities, pilot errors, bricks or HAT win rates.',current:'Same run, composition and held relics',unknownVersion:'Same context, version unverified',historical:'Other contexts or versions',unlinked:'Without linked setup',checks:'Review with Builder',opening:'Check monster access: no recorded summon in losses.',interaction:'Check interaction and recovery: damage taken in losses.',pressure:'Check tempo and recovery: long duel with few recorded summons and attacks.',noChecks:'No reliable diagnosis from these data. Builder retains its static advice.',static:'Builder hypotheses to test in play.',match:'Matches current composition',different:'Different or unknown current composition',raw:'Replay contains recorded responses, not a diagnosis. No scripts run or opponent data displayed.',error:'Invalid import or unsupported format.',empty:'No file imported yet.',shared:'Observations never automatically change scores or deck cards.',onlyPractice:'Practice scenario · no action applied to the game',verified:'Native scenarios 0.2.71 + AIO 3.1.0; no relics.'}
};
const labLabels=()=>LAB_LABELS[locale()];
function labButton(label,action){const b=el('button','dc-lab-button',label);b.type='button';b.addEventListener('click',action);return b;}
function renderCodexLab(root,getContext,session,initial='builder',api=null){
 const l=labLabels(),lang=locale(),it=lang==='it';
 root.textContent='';root.classList.add('dc-lab');
 const tabs=el('nav','dc-lab-tabs'),body=el('section','dc-lab-body');
 root.append(el('h2','dc-lab-title',l.title),tabs,body);
 const names=['builder','coach','review'];let active=names.includes(initial)?initial:'builder';
 let generation=0;
 const setTab=tab=>{active=tab;draw();};
 const draw=()=>{
  generation++;const snapshot=generation;tabs.textContent='';body.textContent='';
  for(const name of names){const b=labButton(l[name],()=>setTab(name));b.setAttribute('aria-pressed',String(name===active));tabs.append(b);}
  const c=getContext();
  if(active==='builder'){
   body.append(el('h3','',l.deck));if(!c){body.append(el('p','dc-small',l.noRun));return;}
   if(session.learn?.records?.length){const note=el('p','dc-small',it?'Learn: '+session.learn.records.length+' evidenze locali. Apri Analizza per confronti, preferenze e provenienza.':'Learn: '+session.learn.records.length+' local evidence records. Open Review for comparisons, preferences and provenance.');body.append(note,labButton(it?'Apri Learn':'Open Learn',()=>{session.learnOpen=true;setTab('review');}));}
   if(session.imported?.kind==='chronicles-observations'){const r=reviewObservations(session.imported,c);body.append(el('p','dc-lab-note',r.checks.length?l.checks+': '+r.checks.map(x=>x.kind==='check-opening-access'?l.opening:x.kind==='check-pressure-and-restart'?l.pressure:l.interaction).join(' '):l.noChecks));}
   const feedback=liveFeedbackSummary(session,c);if(feedback.total)body.append(el('p','dc-lab-note',it?feedback.total+' suggerimenti di duello consultati per questo mazzo. Apri Analizza per il feedback.':feedback.total+' duel hints viewed for this deck. Open Review for feedback.'));body.append(el('p','dc-small',l.static));for(const part of [liveGuidePanel(c),evolutionPanel(c),balancePanel(c)])if(part)body.append(part);
  }else if(active==='coach'){
   const lessons=coachLessonsForDeck(c),lesson=lessons[session.lesson%lessons.length],hint=coachHint({premises:lesson.premises,legalChoices:lesson.options.filter(option=>option.id!=='chanbara-blocked')});
   body.append(el('p','dc-small',l.coachIntro),el('p','dc-small',`${session.lesson%lessons.length+1}/${lessons.length} · ${lesson.matching>=2?(it?'Pertinente al tuo mazzo':'Relevant to your deck'):(it?'Allenamento generale':'General practice')}`),el('h3','',lesson.title[lang]),el('p','',lesson.question[lang]));
   const choices=el('div','dc-lab-choices'),feedback=el('div','dc-lab-note');feedback.setAttribute('role','status');
   for(const option of lesson.options){const b=labButton(option.label,()=>{feedback.textContent='';feedback.append(el('strong','',hint.choiceId===option.id?l.correct:l.wrong),el('p','',lesson.result[lang]));});choices.append(b);}
   body.append(choices,labButton(l.hint,()=>{feedback.textContent=lesson.result[lang];}),feedback,labButton(l.next,()=>{session.lesson=(session.lesson+1)%COACH_LESSONS.length;draw();}),el('p','dc-small',l.verified),el('p','dc-small',l.onlyPractice));
  }else{
   body.append(el('p','dc-small',l.reviewIntro));
   if(session.learn)learnUI(body,session,getContext,api,draw);
   const row=el('div','dc-lab-import'),input=el('input');input.type='file';input.accept='.ygoreplay,.json,application/json';

   const status=el('p','dc-small');status.setAttribute('role','status');
   const importButton=labButton(l.import,async()=>{if(importButton.disabled)return;const file=input.files?.[0];if(!file){status.textContent=l.error;return;}importButton.disabled=true;
    try{const raw=await readReviewFile(file);if(snapshot!==generation||!root.isConnected)return;
     // Solo native replays record the human on engine side 0. Never expose side 1.
     if(raw?.format==='ygo-replay')session.replay=nativeReplayMetadata(raw,0);else if(raw?.runtime&&Array.isArray(raw.results))session.trace=decisionTraceReview(raw);else session.imported=chroniclesReview(raw);draw();
    }catch{status.textContent=l.error;}finally{importButton.disabled=false;input.value='';}
   });
   row.append(input,importButton);
   if(chroniclesAvailable(api)){const sync=labButton(it?'Leggi Run Chronicles':'Read Run Chronicles',async()=>{
    sync.disabled=true;try{const archive=await loadChroniclesReadOnly(api);if(snapshot===generation&&root.isConnected){session.imported=archive;draw();}}catch{status.textContent=l.error;}finally{sync.disabled=false;}
   });row.append(sync);}
   body.append(row,status);
   const feedback=liveFeedbackSummary(session,c);
   if(feedback.total){body.append(el('h3','',it?'Coach · feedback del mazzo attuale':'Coach · current deck feedback'),el('p','dc-lab-note',it?feedback.total+' consigli consultati · '+feedback.useful+' utili · '+feedback.notUseful+' non utili · '+feedback.followed+' click nativi osservati. Non sono risoluzioni verificate.':feedback.total+' hints viewed · '+feedback.useful+' helpful · '+feedback.notUseful+' not helpful · '+feedback.followed+' observed native clicks. No verified resolutions.'));const a=el('textarea','dc-lab-export');a.readOnly=true;a.hidden=true;const details=el('label','dc-small'),include=el('input');include.type='checkbox';details.append(include,document.createTextNode(it?' Includi contesto (mazzi, personaggio e reliquie)':' Include context (decks, character and relics)'));body.append(el('p','dc-small',it?'Il JSON contiene le carte dei consigli, le scelte visibili e il tuo feedback. Non include mazzi o reliquie salvo richiesta esplicita.':'The JSON contains hint cards, visible choices and your feedback. Decks and relics are omitted unless explicitly selected.'),details,labButton(it?'Esporta feedback Coach':'Export Coach feedback',()=>{a.value=JSON.stringify(liveFeedbackExport(session,getContext(),false,include.checked),null,2);a.hidden=false;a.focus();a.select?.();}),a);}
   if(feedback.historical){
    body.append(el('p','dc-small',feedback.historical+(it?' consigli di altri contesti in questa sessione, separati dal mazzo attuale.':' hints in other contexts this session, separated from the current deck.')));
    const archive=el('textarea','dc-lab-export');archive.readOnly=true;archive.hidden=true;body.append(labButton(it?'Esporta tutta la sessione Coach':'Export entire Coach session',()=>{archive.value=JSON.stringify(liveFeedbackExport(session,getContext(),true),null,2);archive.hidden=false;archive.focus();archive.select?.();}),archive);
   }
   const imported=session.imported,replay=session.replay,trace=session.trace;
   if(!imported&&!replay&&!trace){body.append(el('p','dc-lab-note',l.empty));return;}
   body.append(labButton(l.clear,()=>{session.imported=null;session.replay=null;session.trace=null;draw();}));
   if(replay){
    const current=currentReviewSetup(c),same=current&&reviewSameForUi(replay.main,current.main)&&reviewSameForUi(replay.extra,current.extra);
    body.append(el('h3','',l.meta),el('p','',`v${replay.version||'?'} · Main ${replay.main.length} · Extra ${replay.extra.length} · ${replay.decisionRecordCount} ${it?'risposte registrate':'recorded responses'}`),el('p','dc-lab-note',same?l.match:l.different),el('p','dc-small',l.raw));
    const linked=linkReplayToObservations(replay,imported);
    if(linked.status==='one-match')body.append(el('p','dc-lab-note',it?'Replay associato a una sola osservazione per setup esatto. Non rieseguito.':'Replay uniquely associated to an observation by exact setup. Not replayed.'));
    else if(imported)body.append(el('p','dc-small',it?'Nessuna associazione univoca al replay.':'No unique replay association.'));
   }
   if(imported){
    const r=reviewObservations(imported,c);
    body.append(el('h3','',l.partial));
    const grid=el('div','dc-lab-stats');
    for(const [title,number] of [[l.current,r.matched.length],[l.unknownVersion,r.versionUnknown.length],[l.historical,r.related.length],[l.unlinked,r.unlinked.length]]){const card=el('div','dc-lab-stat');card.append(el('strong','',number),el('span','',title));grid.append(card);}body.append(grid);
    const detail=el('details','dc-deck-fold');detail.append(el('summary','',it?'Risultati osservati':'Observed outcomes'));
    for(const x of imported.records){const v=it?{win:'Vittoria',loss:'Sconfitta',draw:'Pareggio'}[x.outcome]:x.outcome;detail.append(el('p','dc-small',`${v} · ${x.setup?'Main '+x.setup.main.length:'?'} · ${x.metrics.turns??'?'} ${it?'turni':'turns'} · ${x.metrics.summons??'?'} ${it?'evocazioni':'summons'}`));}body.append(detail);
    body.append(el('h3','',l.checks));
    if(r.checks.length){for(const x of r.checks)body.append(el('p','dc-lab-note',`${x.count} · ${x.kind==='check-opening-access'?l.opening:x.kind==='check-pressure-and-restart'?l.pressure:l.interaction}`));body.append(labButton(l.builder,()=>setTab('builder')));}
    else body.append(el('p','dc-small',l.noChecks));
    const area=el('textarea','dc-lab-export');area.readOnly=true;area.hidden=true;area.setAttribute('aria-label',l.export);const exporter=labButton(l.export,()=>{area.value=JSON.stringify(reviewExport(imported,getContext()),null,2);area.hidden=false;area.focus();area.select?.();});body.append(exporter,area);
   }
   if(trace){
    body.append(el('h3','',it?'Decisioni riportate dal laboratorio nativo':'Reported native-lab decisions'),
     el('p','dc-lab-note',it?`${trace.windows} finestre di catena raggruppate in ${trace.episodes} episodi su ${trace.duels} duelli. Le finestre ripetute non sono prove indipendenti.`:`${trace.windows} chain windows grouped into ${trace.episodes} episodes across ${trace.duels} duels. Repeated prompts are not independent trials.`),
     el('p','dc-small',it?`${trace.chosenEpisodes} episodi con una scelta osservata; ${trace.unknown} finestre riportate senza scelta o passaggio. Le aperture non enumerate restano sconosciute. Nessun replay rieseguito da Codex, nessun errore di pilotaggio dedotto.`:`${trace.chosenEpisodes} episodes with a recorded choice; ${trace.unknown} windows reported without choice or pass. Unenumerated prompts remain unknown. Codex did not replay the file or infer pilot errors.`));
    const a=el('textarea','dc-lab-export');a.readOnly=true;a.hidden=true;a.setAttribute('aria-label',l.export);body.append(labButton(it?'Esporta episodi':'Export episodes',()=>{a.value=JSON.stringify(decisionTraceExport(trace),null,2);a.hidden=false;a.focus();a.select?.();}),a);
   }
   body.append(el('p','dc-small',l.noClaims),el('p','dc-small',l.shared));
  }
 };
 draw();
}
function reviewSameForUi(a,b){return JSON.stringify([...a].sort((x,y)=>x-y))===JSON.stringify([...b].sort((x,y)=>x-y));}

/* Home-only illustrated notes. The native Mod Manager shows escaped text once after an update. */
const CODEX_NEWS='duelist-codex:open-news:v1';
const RELEASE_ART={news:'assets/news/release-140-overview.png',graph:'assets/news/release-140-builder.png',relics:'assets/news/release-140-relics.png',review:'assets/news/release-140-review.png'};
function releaseNotesPanel(asset){
 const it=locale()==='it',root=el('section','dc-release-notes');
 const artwork=(key,alt,cls)=>{const img=el('img',cls);img.alt=alt;img.loading='lazy';img.src=asset(RELEASE_ART[key]);return img;};
 const title=el('header','dc-news-heading');
 title.append(artwork('news',it?'Guida visiva Codex':'Codex visual guide','dc-news-icon'),el('h2','dc-release-title',it?'Novità Codex':'Codex updates'),el('span','dc-small','1.4.0 · 30.12.2026'));root.append(title);
 const intro=el('div','dc-release-example');intro.append(el('strong','',it?'Ogni carta ha uno scopo':'Every card has a purpose'),el('p','',it?'Main ed Extra hanno una guida indipendente. Ogni carta caricata ha una scheda semantica locale: Codex distingue effetti riconosciuti, requisiti incerti e riferimenti strutturali prima di proporre uno scambio.':'Main and Extra have independent guidance. Each loaded card has a local semantic record: Codex distinguishes recognized effects, unresolved requirements and structural references before proposing a change.'));root.append(intro);
 const grid=el('div','dc-release-grid');
 const items=it?[
  ['graph','01 · Costruisci','Confronta il mazzo prima e dopo uno scambio: collegamenti Deck–Cimitero, scarto per costo o effetto, Token e materiali compatibili. Oro: prossima copia Main, turchese: Extra, rosso tratteggiato: rimozione proposta.'],
  ['relics','02 · Adatta','Shop e percorsi usano lo stesso modello: condizioni, costi e risorse selezionate. Gli effetti non valutati non sono inutili. Il peso nativo dello slot è separato dalla sinergia; lucchetto disponibile se non hai abbastanza monete.'],
  ['review','03 · Esamina','Coach collega le azioni native abilitate al grafo del Builder e mostra eventuali payoff nominali. Learn opzionale importa prove locali e distingue osservazioni precedenti da esiti incerti; nessuna lettura di carte nascoste o modifica di priorità in duello.']
 ]:[
  ['graph','01 · Build','Compare the deck before and after a change: Deck-to-GY links, discard by cost or effect, Tokens and compatible materials. Gold: next Main copy; teal: Extra; dashed red: proposed removal.'],
  ['relics','02 · Adapt','Shop and routes share one strategic model: conditions, costs and selected resources. Unassessed effects are not worthless. Native slot weight is separate from strategy; retain an unaffordable relic with the native lock.'],
  ['review','03 · Review','Coach connects enabled native actions to Builder resource links and nominal payoffs. Optional Learn imports local evidence and distinguishes prior observations from uncertain outcomes; no hidden cards or learned action ranking.']
 ];
 for(const [key,caption,body] of items){const card=el('article','dc-release-feature');card.append(artwork(key,caption,'dc-release-art'),el('h3','',caption),el('p','',body));grid.append(card);}root.append(grid);
 const compact=el('div','dc-release-example');compact.append(el('strong','',it?'Più spazio alle carte':'More room for cards'),el('p','',it?'La barra Codex parte chiusa. Aprila per vedere i motivi e conferma con Accetta. I filtri restano nel menu nativo; i badge delle reliquie accanto alle ricompense. La collezione viene rivalutata dopo modifiche, acquisti e scambi in Forgia. La guida ha controlli separati per espansione e dettagli, anche da tastiera o touch. Le sequenze di evocazione distinguono corpi autonomi e coppie che risparmiano la Normal, senza premiare ogni Livello 4 generico.':'Codex starts minimized. Expand it to see the reasons and explicitly Accept a change. Filters stay in the native menu; relic badges stay beside rewards. Verified collection edits, shop purchases and Forge exchanges refresh advice. Guide expansion and card details are separate keyboard and touch targets. Free empty-field and family extenders are modeled as directed placement sequences; a no-Normal pair is not equivalent to two arbitrary Level 4 bodies.'));root.append(compact);
 const checks=el('div','dc-release-example');checks.append(el('strong','',it?'Controlli sui requisiti e sul contesto':'Material and context checks'),el('p','',it?'Rituali, Fusioni e materiali Synchro/Xyz rispettano requisiti stampati più precisi. Le reliquie richiedono risorse disponibili nella finestra corretta; gli effetti non verificati restano senza punteggio. Coach distingue i tipi di azione, esclude controlli fuori schermo e non riutilizza scelte storiche incompatibili. Anche oltre il minimo, i tagli prudenti confrontano densità e rischio; lo shop distingue i costi di famiglia realmente disponibili.':'Rituals, Fusions and Synchro/Xyz materials follow more precise printed requirements. Relics require resources in the relevant window; unverified effects remain unscored. Coach distinguishes action types, excludes off-screen controls, and does not reuse incompatible historical choices. Above the minimum, cautious trims compare opening density and risk; shop advice checks actual family-cost availability.'));root.append(checks);
 root.append(el('p','dc-small',it?'Illustrazioni schematiche, non screenshot. Consigli condizionali, non percentuali di vittoria. Nessuna giocata, compra o scambio automatici.':'Schematic illustrations, not screenshots. Conditional advice, not win rates. No autoplay, automatic purchases or trades.'));return root;
}

