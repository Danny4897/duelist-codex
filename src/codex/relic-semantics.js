/* Conservative, identity-independent compiled relic semantics. Full printed
 * clauses only; unparsed clauses are not silently treated as benefits.
 * No claim of live legal activation, opening consistency or win probability. */
const rsNorm=x=>String(x??'').normalize('NFKC').replace(/[“”]/g,'"').replace(/[’‘]/g,"'").toLowerCase().replace(/\s+/g,' ').trim();
const rsType=c=>Number(c?.data?.type??c?.type)||0;
const rsExtra=c=>!!(rsType(c)&(64|8192|8388608|67108864));
const rsMonster=c=>!!(rsType(c)&1);
const rsMain=c=>rsMonster(c)&&!rsExtra(c);
const rsLevel=c=>rsMonster(c)&&!(rsType(c)&(8388608|67108864))?Number(c?.level??c?.data?.level)||0:0;
const rsAttr=c=>rsNorm(c?.attribute),rsRace=c=>rsNorm(c?.race).replace(/-type$/,'');
const rsATK=c=>Number(c?.atk??c?.data?.attack);
const RS_ATTR=['light','dark','earth','wind','fire','water','divine'];
const RS_RACE=['aqua','beast-warrior','beast','creator-god','cyberse','dinosaur','divine-beast','dragon','fairy','fiend','fish','insect','machine','plant','psychic','pyro','reptile','rock','sea serpent','spellcaster','thunder','warrior','winged beast','wyrm','zombie','illusion'];
const RS_KIND={fusion:64,ritual:128,synchro:8192,xyz:8388608,link:67108864,tuner:4096,normal:16,pendulum:16777216,flip:2097152};
// Canonical set codes confirmed in native cards; catalogue data takes precedence.
const RS_FAMILIES={photon:85,galaxy:123,bonding:256,synchron:23,junk:67};
function rsFamily(c,name,ctx){
  name=rsNorm(name);const cardName=rsNorm(c?.name);if(cardName===name)return true;
  if(Array.isArray(c?.archetypes)&&c.archetypes.some(x=>rsNorm(typeof x==='string'?x:x?.name)===name))return true;
  const row=(ctx.routeCatalog?.archetypes||[]).find(x=>rsNorm(x?.name)===name),code=Number(row?.setcode??RS_FAMILIES[name]);
  if(Number.isInteger(code)&&code>0)return (Array.isArray(c?.data?.setcodes)?c.data.setcodes:[]).some(s=>(Number(s)&0xfff)===(code&0xfff)&&((Number(s)>>12)&(code>>12))===(code>>12));
  // Unknown family membership is not guessed from a name substring.
  return false;
}
function rsSelector(raw,defaultKind='monster'){
  let s=rsNorm(raw).replace(/^(?:face-up |face-down )/,'');const tests=[],tokens=[];
  // Quoted exact names or catalogue archetype labels, optionally OR-linked.
  const family=/^((?:"[^"]+"(?: or )?)+)\s*/.exec(s);
  if(family){const names=[...family[1].matchAll(/"([^"]+)"/g)].map(x=>x[1]);tests.push((c,ctx)=>names.some(n=>rsFamily(c,n,ctx)));tokens.push({family:names});s=s.slice(family[0].length);}
  const level=/^level (\d+)(?: or (lower|higher)|( or )(\d+))?\s*/.exec(s);
  if(level){const n=Number(level[1]),m=Number(level[4]);tests.push(c=>rsLevel(c)>0&&(level[2]==='lower'?rsLevel(c)<=n:level[2]==='higher'?rsLevel(c)>=n:level[3]?[n,m].includes(rsLevel(c)):rsLevel(c)===n));tokens.push({level:n,relation:level[2]|| (level[3]?'or':'equal'),other:m||null});s=s.slice(level[0].length);}
  const familyAfterLevel=/^((?:"[^"]+"(?: or )?)+)\s*/.exec(s);
  if(familyAfterLevel){const names=[...familyAfterLevel[1].matchAll(/"([^"]+)"/g)].map(x=>x[1]);tests.push((c,ctx)=>names.some(n=>rsFamily(c,n,ctx)));tokens.push({family:names});s=s.slice(familyAfterLevel[0].length);}
  const typ=/^(fusion|ritual|synchro|xyz|link|tuner|non-tuner|normal|pendulum|flip)\b\s*/.exec(s);
  if(typ){tests.push(c=>typ[1]==='non-tuner'?rsMain(c)&&!(rsType(c)&4096):rsMonster(c)&&!!(rsType(c)&RS_KIND[typ[1]]));tokens.push({type:typ[1]});s=s.slice(typ[0].length);}
  const attr=new RegExp('^('+RS_ATTR.join('|')+')(?: or ('+RS_ATTR.join('|')+'))?\\b\\s*').exec(s);
  if(attr){tests.push(c=>[attr[1],attr[2]].includes(rsAttr(c)));tokens.push({attribute:[attr[1],attr[2]].filter(Boolean)});s=s.slice(attr[0].length);}
  const typ2=/^(fusion|ritual|synchro|xyz|link|tuner|non-tuner|normal|pendulum|flip)\b\s*/.exec(s);
  if(typ2){tests.push(c=>typ2[1]==='non-tuner'?rsMain(c)&&!(rsType(c)&4096):rsMonster(c)&&!!(rsType(c)&RS_KIND[typ2[1]]));tokens.push({type:typ2[1]});s=s.slice(typ2[0].length);}
  const race=new RegExp('^('+RS_RACE.sort((a,b)=>b.length-a.length).join('|')+')(?:-type)?\\b\\s*').exec(s);
  if(race){tests.push(c=>rsRace(c)===race[1]);tokens.push({race:race[1]});s=s.slice(race[0].length);}
  const kind=/^(monsters?|cards?|spell\/traps?|spells?|traps?)(?: with (\d+) or (less|more) (?:original )?atk| with (\d+) to (\d+) original atk)?$/.exec(s||defaultKind);
  if(!kind)return null;
  if(kind[1].startsWith('monster'))tests.push(rsMonster);
  else if(kind[1].startsWith('spell/trap'))tests.push(c=>!!(rsType(c)&6));
  else if(kind[1].startsWith('spell'))tests.push(c=>!!(rsType(c)&2));
  else if(kind[1].startsWith('trap'))tests.push(c=>!!(rsType(c)&4));
  else tests.push(c=>!!(rsType(c)&7));
  if(kind[2])tests.push(c=>Number.isFinite(rsATK(c))&&rsATK(c)>=0&&(kind[3]==='less'?rsATK(c)<=Number(kind[2]):rsATK(c)>=Number(kind[2])));
  if(kind[4])tests.push(c=>Number.isFinite(rsATK(c))&&rsATK(c)>=Number(kind[4])&&rsATK(c)<=Number(kind[5]));
  return {text:rsNorm(raw),tokens,accept:(c,ctx)=>tests.every(f=>f(c,ctx))};
}
const rsLimit=s=>s==='duel'?'once-duel':'once-turn';
function compileRelicSemantic(description){
  const t=rsNorm(description);let m,a,b;
  // Fully parsed multi-branch templates come first. No wildcard suffixes.
  if((m=/^once per (turn|duel), if a banished(?: (light|dark|earth|wind|fire|water))? monster returns face-up to your field: you can choose 1 ((?:"[^"]+"(?: or )?)+ card) in your gy\. attach it to 1 face-up (.+?) xyz monster you control as material, or, if you control no face-up \4 xyz monsters, place it on top of your deck instead\.$/.exec(t))&&(a=rsSelector(m[3],'card'))&&(b=rsSelector(m[4]+' xyz monster')))return {mechanic:'banish-return-recycle-or-overlay',limit:rsLimit(m[1]),attribute:m[2]||null,target:a,xyz:b,conditions:['banished-own-monster-returns-faceup','distinct-selected-gy-card'],payoff:['attach-to-reachable-xyz-or-topdeck'],costs:[],locks:[]};
  if((m=/^once per (turn|duel), if a banished monster returns face-up to your field: you can special summon 1 monster with the same level from your hand in face-up defense position\. if either monster is a ((?:"[^"]+"(?: or )?)+ monster), you can then xyz summon 1 (.+?) monster using only those 2 monsters\. xyz monsters you control gain (\d+) atk\/def\. once per turn, if you xyz summon: draw 1 card\.$/.exec(t))&&(a=rsSelector(m[2]))&&(b=rsSelector(m[3]+' xyz monster')))return {mechanic:'banish-return-same-level-xyz-draw',limit:rsLimit(m[1]),family:a,xyz:b,stat:Number(m[4]),conditions:['banished-own-monster-returns-faceup','distinct-same-level-monster-in-hand','legal-two-material-xyz'],payoff:['special-summon','light-xyz','xyz-atk-def','draw-after-xyz'],costs:[],locks:['defense-position','same-level','two-specific-materials']};
  if((m=/^once per (turn|duel), (?:when|if) (?:a|an) (.+?) monster is sent from a monster zone to your gy: you can place 1 (.+?) monster from your gy on the bottom of your deck, then add 1 other card from your gy to your hand that is a ((?:"[^"]+"(?: spell\/trap)?(?:, | or )?)+) or a (.+?) monster tributed for one of those cards\.$/.exec(t))&&(a=rsSelector(m[2]+' monster'))&&(b=rsSelector(m[3]+' monster'))){const names=[...m[4].matchAll(/"([^"]+)"(?: (spell\/trap))?/g)].map(x=>({name:x[1],kind:x[2]||null}));return {mechanic:'field-to-gy-typed-cost-named-recover',limit:rsLimit(m[1]),trigger:a,cost:b,names,extraTributedRace:m[5],conditions:['typed-monster-field-to-gy','two-distinct-gy-resources','named-target-or-actually-tributed-monster'],payoff:['recover-other-card-from-gy'],costs:['place-typed-monster-on-deck-bottom'],locks:[]};}
  // Xyz material replenishment after a qualifying summon. Qualifiers parsed structurally.
  if((m=/^once per (turn|duel), (?:when|if) you (xyz|synchro|fusion|link) summon (?:a|an) (.+?),?[:]? you can attach (?:a|an|1) (.+?) from your gy to it as material\.$/.exec(t))&&m[2]==='xyz'&&(a=rsSelector(m[3].replace(/ monster$/,'')+' xyz monster'))&&(b=rsSelector(m[4])))return {mechanic:'xyz-replenish-from-gy',limit:rsLimit(m[1]),xyz:a,target:b,conditions:['reachable-selected-xyz','eligible-physical-monster-in-gy-before-summon'],payoff:['attach-material-from-gy'],costs:[],locks:[]};
  // Targeted protection: Level never means Rank or Link Rating. Cost and
  // timing must be completely parsed to avoid pretending expensive negations are free.
  if((m=/^once per (turn|duel), when your opponent activates a card or effect that targets (?:a|an|1|1 or more) (.+?) you control: (?:you can )?negate that effect, and if you do, destroy that card\.$/.exec(t))&&(a=rsSelector(m[2])))return {mechanic:'targeted-negation-protection',limit:rsLimit(m[1]),target:a,conditions:['qualifying-faceup-own-monster','opponent-targeting-effect'],payoff:['negate-targeting-effect','destroy-source'],costs:[],locks:[]};
  // Typed Normal/Special-Summon trigger with a Spell/Trap that explicitly mentions a family.
  if((m=/^once per (turn|duel), (?:if|when) you (normal or special|normal|special) summon (?:a|an) (.+?) face-up: you can add 1 spell\/trap that mentions ((?:"[^"]+"(?: or )?)+) in its effect text from your deck to your hand\.$/.exec(t))&&(a=rsSelector(m[3]))){const mentions=[...m[4].matchAll(/"([^"]+)"/g)].map(x=>x[1]);return {mechanic:'summon-trigger-mentioned-support-search',limit:rsLimit(m[1]),summon:m[2],trigger:a,mentions,conditions:['qualified-summon','separate-selected-spell-trap-mentioned-target-in-deck'],payoff:['search-support-to-hand'],costs:[],locks:[]};}
  if((m=/^once per (turn|duel), (?:if|when) you (normal or special|normal|special) summon (?:a|an) (.+?): (?:you can )?add 1 (.+?) from your deck to your hand\.$/.exec(t))&&(a=rsSelector(m[3]))&&(b=rsSelector(m[4])))return {mechanic:'summon-trigger-search',limit:rsLimit(m[1]),summon:m[2],trigger:a,target:b,conditions:['qualified-summon','distinct-selected-deck-target'],payoff:['search-to-hand'],costs:[],locks:[]};
  // Destruction replacement: exact source and target; no assumption that a
  // target may ignore special summoning conditions.
  if((m=/^once per (turn|duel), (?:if|when) (?:a|an) (.+?) you control is destroyed(?: and sent to (?:your|the) gy)?[:,] (?:you can )?special summon 1 (.+?) from your (hand|deck)(?: in (face-up )?defense position)?\.$/.exec(t))&&(a=rsSelector(m[2]))&&(b=rsSelector(m[3])))return {mechanic:'destroyed-body-replacement',limit:rsLimit(m[1]),trigger:a,target:b,zone:m[4],conditions:['qualifying-own-body-destroyed','distinct-selected-special-summon-target-'+m[4]],payoff:['special-summon-replacement'],costs:[],locks:[...(m[0].includes('defense position')?['defense-position']:[])]};
  if((m=/^once per (turn|duel), (?:if|when) (?:a|an) (.+?) you control is destroyed and sent to your gy: you can add 1 (.+?) from your deck to your hand\.$/.exec(t))&&(a=rsSelector(m[2]))&&(b=rsSelector(m[3])))return {mechanic:'destroyed-body-search',limit:rsLimit(m[1]),trigger:a,target:b,conditions:['qualifying-own-body-destroyed-and-gy','distinct-selected-deck-target'],payoff:['search-after-destruction'],costs:[],locks:[]};
  if((m=/^once per (turn|duel), if (?:a|an) (.+?) you control would be destroyed by battle, it is not destroyed\.$/.exec(t))&&(a=rsSelector(m[2])))return {mechanic:'battle-protection',limit:rsLimit(m[1]),target:a,conditions:['qualifying-own-body','battle-destruction'],payoff:['prevent-battle-destruction'],costs:[],locks:[]};
  if((m=/^at the start of the duel, add 1 random (.+?) from your deck to your hand\.$/.exec(t))&&(a=rsSelector(m[1])))return {mechanic:'opening-random-search',limit:'once-duel',target:a,conditions:['eligible-selected-card-in-deck'],payoff:['opening-search'],costs:[],locks:['random-target']};
  if((m=/^(.*?)monsters you control gain (\d+) (atk\/def|atk|def)\.$/.exec(t))&&(a=rsSelector((m[1]+'monsters').trim())))return {mechanic:'passive-typed-stat',limit:'passive',target:a,value:Number(m[2]),stat:m[3],conditions:['qualifying-own-monsters'],payoff:['stat-buff'],costs:[],locks:[]};
  if((m=/^your opening hand contains (\d+) additional cards?\.$/.exec(t)))return {mechanic:'generic-opening-resource',limit:'once-duel',amount:Number(m[1]),conditions:[],payoff:['opening-hand-increase'],costs:[],locks:[]};
  if((m=/^earn (\d+) additional coins after each victory\.$/.exec(t)))return {mechanic:'generic-economy',limit:'after-victory',amount:Number(m[1]),conditions:['win-duel'],payoff:['additional-coins'],costs:[],locks:[]};
  // Run-resource effects are not strategic deck synergy. Preserve their own
  // timing, costs and caps, and report a conservative generic value separately.
  if((m=/^after each victory, gain (\d+) lp(?: before entering the shop)?, up to your current healing limit\.$/.exec(t)))return {mechanic:'generic-victory-healing',limit:'after-victory',amount:Number(m[1]),conditions:['win-duel','healing-limit'],payoff:['healing'],costs:[],locks:[]};
  if((m=/^shop prices are reduced by (\d+)%\.$/.exec(t)))return {mechanic:'generic-shop-discount',limit:'shop',amount:Number(m[1]),conditions:['shop-purchase'],payoff:['discount'],costs:[],locks:[]};
  if((m=/^shops offer (\d+) additional relics?\.$/.exec(t)))return {mechanic:'generic-shop-choice',limit:'shop',amount:Number(m[1]),conditions:['shop-visit'],payoff:['additional-relic-choice'],costs:[],locks:[]};
  if((m=/^after buying a booster pack, receive a refund of (\d+) coins \(up to the price paid minus 1\)\.$/.exec(t)))return {mechanic:'generic-pack-refund',limit:'after-pack-purchase',amount:Number(m[1]),conditions:['booster-purchase'],payoff:['refund'],costs:[],locks:['price-minus-one-cap']};
  if((m=/^once per (turn|duel), at the start of your (standby|end) phase: (gain|inflict) (\d+) (lp|damage to your opponent)\.$/.exec(t)))return {mechanic:'generic-phase-resource',limit:rsLimit(m[1]),phase:m[2],amount:Number(m[4]),conditions:['reach-own-'+m[2]+'-phase'],payoff:[m[3]==='gain'?'healing':'effect-damage'],costs:[],locks:[]};
  if((m=/^once per duel, the first time your opponent activates a spell, trap, or monster effect that can be negated: negate that activation\.$/.exec(t)))return {mechanic:'generic-automatic-negation',limit:'once-duel',conditions:['opponent-activates-negatable-effect'],payoff:['negate-activation'],costs:[],locks:['first-qualifying-effect-mandatory']};
  if((m=/^each time you would take effect damage, reduce that damage by (\d+) \(min\. 0\)\.$/.exec(t)))return {mechanic:'generic-effect-damage-protection',limit:'per-damage-event',amount:Number(m[1]),conditions:['incoming-effect-damage'],payoff:['reduce-effect-damage'],costs:[],locks:['floor-zero']};
  if((m=/^each time you (fusion|ritual|synchro|xyz|link) summon, draw (\d+) cards?\.$/.exec(t)))return {mechanic:'summon-method-draw',limit:'per-qualifying-summon',method:m[1],amount:Number(m[2]),conditions:['reachable-selected-summon-method'],payoff:['draw'],costs:[],locks:[]};
  if((m=/^earn (\d+) coins each time you (fusion|ritual|synchro|xyz|link) summon\. coins are collected after the duel\.$/.exec(t)))return {mechanic:'summon-method-economy',limit:'per-qualifying-summon',method:m[2],amount:Number(m[1]),conditions:['reachable-selected-summon-method','duel-completes'],payoff:['coins'],costs:[],locks:[]};
  if((m=/^once per (turn|duel), if you (normal summon|special summon|summon) (?:a|an) (.+?), you can add 1 (.+?) with a different original name from the summoned monster from your gy to your hand\.$/.exec(t))&&(a=rsSelector(m[3]))&&(b=rsSelector(m[4])))return {mechanic:'summon-trigger-recover',limit:rsLimit(m[1]),summon:m[2],trigger:a,target:b,distinctName:true,conditions:['qualifying-summon','distinct-original-name-in-gy'],payoff:['recover-to-hand'],costs:[],locks:[]};
  if((m=/^once per (turn|duel), during your main phase: you can choose 1 (.+?) in your gy and send 1 (.+?) from your hand to the gy; special summon the chosen monster in face-up defense position, but negate its effects unless its original def is (\d+)\.$/.exec(t))&&(a=rsSelector(m[2]))&&(b=rsSelector(m[3])))return {mechanic:'typed-hand-cost-gy-revive',limit:rsLimit(m[1]),target:a,cost:b,def:Number(m[4]),conditions:['selected-gy-summonable-target','distinct-typed-hand-cost'],payoff:['revive-in-defense'],costs:['send-typed-hand-monster-to-gy'],locks:['effects-negated-unless-original-def-'+m[4]]};
  if((m=/^once per (turn|duel), if a (.+?) is sent to your gy as synchro material, you can place it on the bottom of the deck, and if you do, add 1 (.+?) with a different original name from your gy to your hand\.$/.exec(t))&&(a=rsSelector(m[2]))&&(b=rsSelector(m[3])))return {mechanic:'synchro-material-recover',limit:rsLimit(m[1]),trigger:a,target:b,conditions:['qualifying-selected-synchro-material','different-original-name-in-gy'],payoff:['recover-one-gy-card'],costs:['return-used-material-to-bottom-deck'],locks:[]};
  if((m=/^once per (turn|duel), if you (fusion|ritual|synchro|xyz|link) summon: draw (\d+) cards?\.$/.exec(t)))return {mechanic:'summon-method-draw',limit:rsLimit(m[1]),method:m[2],amount:Number(m[3]),conditions:['reachable-selected-summon-method'],payoff:['draw'],costs:[],locks:[]};
  return null;
}
/* Self-contained, independent sentences only. A complete relic with any
 * global drawback/negation/restriction is not promoted by a partial benefit. */
function compileRelicPartial(description){
 const d=rsNorm(description);if(!d||compileRelicSemantic(d))return null;
 const clauses=d.split(/(?<=\.)\s+(?=(?:at the start|once per|[\w"-]+(?: [\w"-]+){0,7} monsters you control gain)\b)/);
 if(clauses.length<2)return null;
 const allowed=new Set(['passive-typed-stat','opening-random-search','summon-method-draw']);
 const recognized=clauses.map(compileRelicSemantic).filter(r=>r&&allowed.has(r.mechanic));if(!recognized.length)return null;
 const rest=clauses.filter(c=>!recognized.some(r=>compileRelicSemantic(c)?.mechanic===r.mechanic));
 if(rest.some(c=>!/^once per (?:turn|duel),.*?\byou can\b/.test(c)||/\b(?:cannot|instead|skip|lose|pay|banish|half|halved|negate|negated|only|except|unless|consume|consumed|decrease)\b/.test(c)))return {rules:recognized,scoreAllowed:false};
 return {rules:recognized,scoreAllowed:true};
}
function rsCanSpecial(c){return rsMain(c)&&!(rsType(c)&128)&&!/(?:cannot be special summoned|must (?:first )?be special summoned|must (?:first )?be ritual summoned)/.test(rsNorm(c.desc));}
function rsOwnFaceup(c,deck,ctx,helpers){
  if(!rsMonster(c))return false;if(rsExtra(c)){const route=helpers.extraRoute(c,deck);return route?.code==='materials-proxy'&&route.route!=='same-level-copies';}
  const d=rsNorm(c.desc),same=deck.filter(x=>x!==c&&rsMain(x));
  if(rsType(c)&128)return helpers.extraRoute(c,deck)?.code==='materials-proxy';
  if(rsLevel(c)>0&&rsLevel(c)<=4&&!/(?:cannot be normal summoned|must (?:first )?be special summoned|cannot be summoned unless)/.test(d))return true;
  if(/must (?:first )?be special summoned \(from your hand\) while you control no monsters/.test(d))return true;
  const family=/if (?:an?|1) "([^"]+)" monster is on the field, you can special summon this card \(from your hand\)/.exec(d);
  if(family&&same.some(x=>rsFamily(x,family[1],ctx)))return true;
  // Explicit summon from another selected effect; don't use arbitrary mention.
  const exact=deck.some(x=>x!==c&&new RegExp('special summon (?:1 |up to [123] )?["“]'+rsNorm(c.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'["”] from your (?:hand|deck)').test(rsNorm(x.desc))&&(!rsExtra(x)||helpers.extraRoute(x,deck)?.code==='materials-proxy'));
  if(exact)return true;
  if(rsLevel(c)>=5&&!/(?:cannot be normal summoned|must (?:first )?be special summoned)/.test(d)&&same.filter(x=>rsLevel(x)>0&&rsLevel(x)<=4&&!/cannot be normal summoned/.test(rsNorm(x.desc))).length>=(rsLevel(c)>=7?2:1))return true;
  return false;
}
/* Typed two-body Xyz fallback for printed qualified recipes not understood by
 * the prior generic parser. Same-level copies alone are not a placement plan. */
function rsXyzSpec(boss){const line=rsNorm(String(boss?.desc||'').split(/\r?\n/,1)[0]),m=/^([2-5])(?:\+)? level (\d+) ((?:.+ )?monsters?)$/.exec(line);if(!m)return null;const selector=rsSelector('level '+m[2]+' '+m[3]);return selector?{need:Number(m[1]),level:Number(m[2]),selector}:null;}
function rsXyzPairAccepted(boss,a,b,ctx){const spec=rsXyzSpec(boss);return Boolean(spec?.need===2&&spec.selector.accept(a,ctx)&&spec.selector.accept(b,ctx)&&rsMain(a)&&rsMain(b)&&![a,b].some(c=>/cannot be used as (?:a )?xyz material/i.test(rsNorm(c.desc))));}
function rsTypedXyzRoute(boss,deck,ctx){
 const spec=rsXyzSpec(boss);if(!spec||spec.need!==2)return null;const normal=c=>rsMain(c)&&rsLevel(c)<=4&&!/(?:cannot be normal summoned|must (?:first )?be special summoned|cannot be summoned unless)/.test(rsNorm(c.desc));
 const self=(c,partner)=>{
   const d=rsNorm(c.desc);if(/cannot special summon monsters from the extra deck|cannot special summon for the rest of (?:this )?turn/.test(d))return false;
   if(/(?:must first be|can be) special summoned \(from your hand\) while you control no monsters/.test(d))return true;
   const q=/if (?:a|an|1) "([^"]+)" monster is on the field, you can special summon this card \(from your hand\)/.exec(d);return Boolean(q&&rsFamily(partner,q[1],ctx));
 };
 const spellTarget=(card,c)=>{if(!(rsType(card)&2)||!rsCanSpecial(c))return false;const d=rsNorm(card.desc),m=/^special summon 1 (.+?) from your hand(?: in (?:face-up )?(?:attack|defense) position)?\.$/.exec(d);const selector=m?rsSelector(m[1]):null;return Boolean(selector?.accept(c,ctx));};
 for(let i=0;i<deck.length;i++)for(let j=i+1;j<deck.length;j++){const a=deck[i],b=deck[j];if(!rsXyzPairAccepted(boss,a,b,ctx))continue;for(const [x,y] of [[a,b],[b,a]])if(normal(x)&&(self(y,x)||deck.some(spell=>spell!==x&&spell!==y&&spellTarget(spell,y))))return {code:'materials-proxy',method:'Xyz',materials:[a.id,b.id],route:'typed-printed-two-body-placement'};}
 return null;
}
const rsBanishReturns=c=>rsMain(c)&&/banish (?:both )?this card(?: from the field)?\b/.test(rsNorm(c.desc))&&/return (?:those banished monsters|this card|both monsters) to (?:the|your) field\b/.test(rsNorm(c.desc));
const rsPhysicalGy=c=>!(rsType(c)&(16384|16777216))&&!/banish (?:it|this card) when it leaves the field/.test(rsNorm(c.desc));
function rsDisposableST(c){return !!(rsType(c)&6)&&!(rsType(c)&(131072|262144|524288));}
function rsGyEvidence(c,deck,ctx,helpers,{fieldOnly=false}={}){
 if(rsType(c)&16384)return [];
 const rows=[],d=rsNorm(c.desc);
 if(!fieldOnly&&rsDisposableST(c))rows.push(c); // normal/quick-play spell or nonpersistent trap can go to GY after use.
 // Only an independent one-step send from Deck. Do not promote a mill,
 // a discard or mere textual mention to a deterministic target.
 if(!fieldOnly&&rsMain(c)){
   for(const provider of deck){
     if(!(rsType(provider)&2)||!/^send 1 [^.;:]+ from your deck to (?:the |your )?(?:gy|graveyard)\.$/.test(rsNorm(provider.desc)))continue;
     const sends=effectEdges(provider).filter(e=>e.kind==='send'&&e.zone==='deck'&&e.independent);
     if(sends.some(e=>effectTargets(provider,[c],e).length))rows.push(c,provider);
   }
 }
 // A Pendulum card sent straight from the Deck can reach the GY.
 // This does not establish a field-to-GY path for the same card.
 if(rsMonster(c)&&!rsPhysicalGy(c))return rows;
 if(rsMain(c)&&rsOwnFaceup(c,deck,ctx,helpers)){
   if(/sent to (?:the |your )?(?:graveyard|gy) during the end phase|you can tribute this card|send this card (?:from the field )?to the (?:graveyard|gy)/.test(d))rows.push(c);
   // A selected controlled body may reach the GY through ordinary battle or tribute. It remains conditional.
   if(!rows.length&&fieldOnly)rows.push(c);
 }
 for(const x of deck.filter(y=>rsExtra(y)&&helpers.extraRoute(y,deck)?.code==='materials-proxy')){
   const route=helpers.extraRoute(x,deck);if(['same-level-copies','contact-banish'].includes(route.route)||!route.materials?.includes(c.id))continue;
   if((rsType(x)&(8192|64|67108864))||((rsType(x)&8388608)&&/detach (?:\d+|1 or 2) (?:xyz )?materials?/.test(rsNorm(x.desc))))rows.push(c,x);
 }
 if(!fieldOnly&&rsMain(c)&&deck.some(x=>x!==c&&(/(?:send|discard) (?:1 |2 )?(?:card|monster)s? from your hand/.test(rsNorm(x.desc)))))rows.push(c);
 return [...new Map(rows.map(x=>[x.id,x])).values()];
}
function rsEvaluateOn(rule,deck,ctx,helpers){
 const match=(s,c)=>s?.accept(c,ctx),select=s=>deck.filter(c=>match(s,c));const own=r=>rsOwnFaceup(r,deck,ctx,helpers);
 const reachableXyz=deck.filter(c=>(rsType(c)&8388608)&&helpers.extraRoute(c,deck)?.code==='materials-proxy'&&helpers.extraRoute(c,deck)?.route!=='same-level-copies');
 const res=(points,cards,reason,missing=[])=>({points,evidenceCards:[...new Map(cards.map(c=>[c.id,c])).values()],reason,missing});
 const distinct=(a,b)=>deck.some((x,i)=>x.id===a.id&&deck.some((y,j)=>j!==i&&y.id===b.id));
 switch(rule.mechanic){
 case 'xyz-replenish-from-gy':{
    const bosses=reachableXyz.filter(c=>match(rule.xyz,c));if(!bosses.length)return res(0,[],'no-selected-reachable-qualifying-xyz',['reachable-xyz']);
    // At the summon window, the chosen materials are still attached.
    // Reserve physical occurrences, not every copy of a card ID. A later
    // detach from this same summon is not an earlier GY resource.
    const supported=[],gy=[];
    for(const boss of bosses){
      const route=helpers.extraRoute(boss,deck);
      if(!route.materials?.length)continue;
      const spare=deck.filter(c=>c.id!==boss.id);
      let valid=true;
      for(const id of route.materials){
        const i=spare.findIndex(c=>c.id===id);
        if(i<0){valid=false;break;}
        spare.splice(i,1);
      }
      if(!valid)continue;
      const supply=spare.filter(c=>rsMain(c)&&match(rule.target,c))
        .flatMap(c=>rsGyEvidence(c,spare,ctx,helpers));
      if(supply.length){supported.push(boss);gy.push(...supply);}
    }
    if(!supported.length)return res(0,bosses,'no-selected-gy-supply',['eligible-gy-supply']);
    return res(supported.length>=2?6:5,[...supported,...gy],'reachable-xyz-and-actual-gy-supply-hypothesis');}
 case 'banish-return-recycle-or-overlay':{
    const returned=deck.filter(c=>rsBanishReturns(c)&&(!rule.attribute||rsAttr(c)===rule.attribute)&&own(c));
    if(!returned.length)return res(0,[],'no-selected-actual-banish-return-effect',['return-from-banish']);
    const candidates=select(rule.target).filter(c=>returned.some(t=>distinct(t,c))).flatMap(c=>rsGyEvidence(c,deck,ctx,helpers));
    if(!candidates.length)return res(0,returned,'no-distinct-selected-gy-target',['different-gy-resource']);
    const xyz=reachableXyz.filter(c=>match(rule.xyz,c));return res(xyz.length?5:3,[...returned,...candidates,...xyz],xyz.length?'return-trigger-and-xyz-replenishment':'return-trigger-and-topdeck-fallback');}
 case 'banish-return-same-level-xyz-draw':{
    const returns=deck.filter(c=>rsBanishReturns(c)&&own(c)&&rsLevel(c)>0),pairs=[];
    for(const a of returns)for(const b of deck.filter(rsCanSpecial))if(distinct(a,b)&&rsLevel(a)===rsLevel(b)&&[a,b].some(c=>match(rule.family,c)))for(const x of deck.filter(c=>match(rule.xyz,c)))if(helpers.xyzPair(x,a,b))pairs.push(a,b,x);
    if(pairs.length)return res(6,pairs,'banish-return-same-level-hand-partner-legal-material-hypothesis');
    return reachableXyz.length?res(3,reachableXyz,'reachable-xyz-draw-and-stat-branches-only',['banish-return-two-material-line']):res(0,[],'no-reachable-xyz-or-return-line',['reachable-xyz']);}
 case 'targeted-negation-protection':case 'battle-protection':{
    const targets=select(rule.target).filter(own);return targets.length?res(rule.limit==='once-duel'?2:3,targets,'qualified-own-body-protection'):res(0,[],'no-selected-qualifying-deployable-target',['qualifying-body']);}
 case 'summon-trigger-mentioned-support-search':case 'summon-trigger-search':{
    const trigger=select(rule.trigger).filter(c=>own(c)&&(rule.summon!=='normal'||rsMain(c)&&!/cannot be normal summoned/.test(rsNorm(c.desc))));
    const target=rule.mentions?deck.filter(c=>(rsType(c)&6)&&rule.mentions.some(n=>rsNorm(c.desc).includes('"'+n+'"'))):select(rule.target);
    const pairs=trigger.flatMap(a=>target.filter(b=>distinct(a,b)).flatMap(b=>[a,b]));return pairs.length?res(4,pairs,'selected-summon-trigger-and-distinct-search-target'):res(0,trigger,'no-selected-distinct-search-target-or-trigger',['summon-trigger','search-target']);}
 case 'destroyed-body-replacement':case 'destroyed-body-search':{
    const triggers=select(rule.trigger).filter(own),targets=select(rule.target).filter(c=>rule.mechanic==='destroyed-body-search'||rsCanSpecial(c));
    const pairs=triggers.flatMap(a=>targets.filter(b=>distinct(a,b)).flatMap(b=>[a,b]));return pairs.length?res(3,pairs,'selected-trigger-and-distinct-legal-replacement-resource'):res(0,triggers,'no-selected-distinct-replacement-resource',['destroyed-body','different-resource']);}
 case 'field-to-gy-typed-cost-named-recover':{
    const triggers=select(rule.trigger).filter(c=>rsMain(c)&&own(c)&&rsPhysicalGy(c));const costs=select(rule.cost).filter(c=>rsMain(c)&&rsPhysicalGy(c));
    const targets=deck.filter(c=>rule.names.some(n=>rsFamily(c,n.name,ctx)&&(!n.kind||!!(rsType(c)&6))));
    const pairs=[];for(const trigger of triggers)for(const cost of costs.filter(c=>c.id===trigger.id||rsGyEvidence(c,deck,ctx,helpers,{fieldOnly:true}).length))for(const target of targets)if(distinct(cost,target)&&rsGyEvidence(target,deck,ctx,helpers).length)pairs.push(trigger,cost,target);
    return pairs.length?res(4,pairs,'field-to-gy-trigger-and-distinct-named-recovery-resource'):res(0,triggers,'no-selected-distinct-named-gy-resource',['typed-gy-trigger','cost-and-other-gy-target']);}
 case 'opening-random-search':{const targets=select(rule.target).filter(c=>!rsExtra(c));return targets.length?res(4,targets,'selected-opening-access-target'):res(0,[],'no-selected-opening-target',['opening-target']);}
 case 'passive-typed-stat':{const targets=select(rule.target).filter(own),main=deck.filter(rsMain),mainHits=targets.filter(rsMain).length;const magnitude=rule.value<=100?2:rule.value<=200?4:5,defRole=targets.some(c=>/attack while in face-up defense position|apply (?:its|your monster's|this card's) def for damage calculation|using its def for damage calculation/.test(rsNorm(c.desc))),cap=rule.stat==='def'&&!defRole?Math.max(1,Math.ceil(magnitude*.6)):magnitude;return targets.length?res(Math.max(1,Math.min(cap,Math.round((mainHits/Math.max(1,main.length))*cap)+(targets.some(rsExtra)?1:0))),targets,'typed-static-stat-benefit'):res(0,[],'no-selected-qualifying-body',['qualifying-monster']);}
 case 'generic-opening-resource':return res(4,[],'generic-opening-resource-not-archetype-synergy');
 case 'generic-victory-healing':case 'generic-shop-discount':case 'generic-shop-choice':case 'generic-pack-refund':case 'generic-phase-resource':case 'generic-automatic-negation':case 'generic-effect-damage-protection':return res(rule.mechanic==='generic-automatic-negation'?3:2,[],'generic-run-resource-not-archetype-synergy');
 case 'summon-method-draw':case 'summon-method-economy':{const targets=deck.filter(c=>(rsType(c)&RS_KIND[rule.method])&&helpers.extraRoute(c,deck)?.code==='materials-proxy'&&!['same-level-copies','contact-banish'].includes(helpers.extraRoute(c,deck)?.route));return targets.length?res(rule.mechanic==='summon-method-draw'?4:2,targets,'reachable-selected-summon-method'):res(0,[],'no-selected-reachable-summon-method',['reachable-summon-method']);}
 case 'summon-trigger-recover':{const triggers=select(rule.trigger).filter(own),targets=select(rule.target).flatMap(c=>rsGyEvidence(c,deck,ctx,helpers));const pairs=triggers.flatMap(a=>targets.filter(b=>match(rule.target,b)&&distinct(a,b)&&(!rule.distinctName||a.name!==b.name)).flatMap(b=>[a,b]));return pairs.length?res(3,pairs,'selected-summon-and-different-gy-resource'):res(0,triggers,'no-selected-recovery-line',['qualifying-summon','distinct-gy-resource']);}
 case 'typed-hand-cost-gy-revive':{const targets=select(rule.target).filter(rsCanSpecial).filter(c=>rsGyEvidence(c,deck,ctx,helpers).length),costs=select(rule.cost).filter(rsMain);const pairs=targets.flatMap(a=>costs.filter(b=>distinct(a,b)).flatMap(b=>[a,b]));return pairs.length?res(3,pairs,'distinct-selected-gy-revive-and-hand-cost'):res(0,targets,'no-selected-typed-revival-and-cost',['eligible-gy-target','other-hand-cost']);}
 case 'synchro-material-recover':{const sources=deck.filter(c=>(rsType(c)&8192)&&helpers.extraRoute(c,deck)?.code==='materials-proxy').flatMap(x=>(helpers.extraRoute(x,deck).materials||[]).flatMap(id=>deck.filter(c=>c.id===id&&match(rule.trigger,c)&&rsPhysicalGy(c))));const targets=select(rule.target).filter(c=>rsGyEvidence(c,deck,ctx,helpers).length);const pairs=sources.flatMap(a=>targets.filter(b=>a.name!==b.name&&distinct(a,b)).flatMap(b=>[a,b]));return pairs.length?res(4,pairs,'reachable-synchro-material-and-other-gy-target'):res(0,sources,'no-selected-distinct-material-recovery',['qualified-synchro-material','different-gy-target']);}
 case 'generic-economy':return res(2,[],'generic-post-victory-economy-not-archetype-synergy');
 default:return res(0,[],'unknown-mechanic');
 }
}
function evaluateRelicSemantic(relic,context,{deck=context.deck||[],extraRoute=()=>null,xyzPair=()=>false,ownedCards=[]}={}){
 const rule=compileRelicSemantic(relic?.description),partial=!rule?compileRelicPartial(relic?.description):null;if(partial){const candidates=partial.rules.map(r=>({rule:r,evaluation:rsEvaluateOn(r,deck,context,{extraRoute,xyzPair})})).sort((a,b)=>b.evaluation.points-a.evaluation.points),best=candidates[0],score=partial.scoreAllowed?Math.min(2,best.evaluation.points):0;return {status:score?'partial-conditional':'partial-unscored',points:score,confidence:'partial-self-contained-clause',mechanic:best.rule.mechanic,limit:best.rule.limit,conditions:best.rule.conditions,costs:best.rule.costs,locks:[...best.rule.locks,'other-clauses-not-evaluated'],payoff:best.rule.payoff,evidenceCards:best.evaluation.evidenceCards,reason:partial.scoreAllowed?'only-independent-clause-evaluated':'other-clause-restriction-unverified',missing:best.evaluation.missing};}if(!rule)return {status:'not-assessed',points:0,evidenceCards:[],conditions:[],costs:[],locks:[],payoff:[],reason:'unparsed-complete-effect'};
 const helpers={extraRoute,xyzPair},selected=rsEvaluateOn(rule,deck,context,helpers),future=selected.points===0&&ownedCards.length?rsEvaluateOn(rule,[...deck,...ownedCards],context,helpers):null;
 return {status:selected.points?'conditional':future?.points?'future-owned-only':'missing-selected-resource',points:selected.points,confidence:'typed-static-hypothesis',mechanic:rule.mechanic,limit:rule.limit,conditions:rule.conditions,costs:rule.costs,locks:rule.locks,payoff:rule.payoff,evidenceCards:selected.evidenceCards,reason:selected.reason,missing:selected.missing,ownedFuture:future?.points?{reason:future.reason,cardIds:future.evidenceCards.map(c=>c.id)}:null};
}

/* Text observations only. They are searchable catalogue metadata, never a
 * scored effect: a clause may be conditional, negated, an opponent action,
 * or coupled to a restriction in another sentence. */
function relicClauseObservations(description){
 const d=rsNorm(description),pick=patterns=>Object.entries(patterns).filter(([,r])=>r.test(d)).map(([key])=>key);
 return {window:pick({'own-standby':/your standby phase/,'own-end':/your end phase/,'either-standby':/either player's standby phase/,'opponent-turn':/opponent's turn/,'after-victory':/after each victory|if you win (?:the|a) duel/,'start-duel':/start of (?:each|the) duel|opening hand/,'acquisition':/when you acquire/,'shop':/shop|booster pack/,'battle':/battle phase|declares an attack|destroyed by battle|battle damage/,'summon':/normal summon|special summon|fusion summon|synchro summon|xyz summon|link summon|ritual summon/,'gy':/graveyard|\bgy\b/,'banish':/banish/}),frequency:pick({'once-turn':/once per turn/,'once-duel':/once per duel/,'first':/first time/,'repeat':/each time/}),requirements:pick({'level':/level \d+/,'rank':/rank \d+/,'attribute':/\b(?:light|dark|earth|wind|fire|water|divine) monsters?\b/,'named':/"[^"]+"/,'deck':/your deck/,'hand':/your hand/,'extra':/extra deck/,'field':/on the field|you control|monster zone/,'opponent':/opponent/,'copies':/different name|same name|\d+ or more monsters/,'lp':/\blp\b/,'material':/material/}),actions:pick({'draw':/draw \d+ cards?/,'search':/add .*?from your deck to your hand/,'special-summon':/special summon/,'normal-summon':/normal summon/,'destroy':/destroy/,'negate':/negate/,'recover':/from your gy to your hand|from your gy to your deck/,'attach':/attach.*?as material/,'detach':/detach/,'discard':/discard/,'tribute':/tribute/,'send-gy':/send.*?to (?:the |your )?gy/,'banish':/banish/,'stat':/atk|def/,'damage':/damage/,'healing':/gain.*?lp/,'economy':/coins|gold|reroll|shop/}),restrictions:pick({'cannot':/cannot|can not/,'only':/only/,'instead':/instead/,'until':/until/,'rest-turn':/rest of (?:this |the )?turn/,'random':/random/,'limit':/limit|maximum|max\./,'negated':/negated/,'consumed':/consumed/,'requires-different':/different name/})};
}
/* Versioned catalogue: every loaded key is represented. A partial structured
 * stat hint is intentionally not a complete effect, and unknown is not a zero-value verdict. */
function indexRelicSemantics(content){
 const retired=new Set(content?.retiredArtifacts||[]),rows=[];
 for(const [key,raw] of Object.entries(content?.artifacts||{})){
  const description=String(Array.isArray(raw)?raw[2]:raw?.description||''),definition=RELIC_GRAPH[key]||SR_SYNCHRO_RULES[key]||SR_SHOP_RULES[key],fingerprint=relicFingerprint(description),typed=compileRelicSemantic(description),partial=!typed?compileRelicPartial(description):null,info=content.artifactInfo?.[key],stats=Array.isArray(info?.stats)?info.stats:[];
  const assessment=definition?(definition.hash===fingerprint?'audited-rule':'changed-definition'):typed?'typed-complete':partial?'typed-partial':stats.length?'structured-stat-partial':'not-assessed';
  rows.push({key,fingerprint,active:!retired.has(key),assessment,mechanic:typed?.mechanic||definition?.mechanic||null,limit:typed?.limit||definition?.limit||null,conditions:typed?.conditions||definition?.conditions||[],costs:typed?.costs||definition?.costs||[],locks:typed?.locks||definition?.locks||[],payoff:typed?.payoff||definition?.results||[],statClauses:stats.length,partialMechanics:partial?.rules.map(r=>r.mechanic)||[],partialScoreAllowed:partial?.scoreAllowed??null,textObservations:relicClauseObservations(description)});
 }
 return {schemaVersion:1,kind:'codex-relic-semantics',rows:rows.sort((a,b)=>a.key.localeCompare(b.key))};
}
