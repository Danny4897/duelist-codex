import {structuralTargetGate,xpPathsFor} from './xyz-plan.js';
import {effectEdges,effectTargets,incomingEffects,effectResponse} from './effect-graph.js';
import {resourceFit} from './resource-fit.js';
/* Conservative, read-only deck composition analysis. No claims of legal combos or brick/win rates. */
const BAL_BITS={MONSTER:1,SPELL:2,TRAP:4,RITUAL:128,TUNER:4096,FUSION:64,SYNCHRO:8192,XYZ:8388608,LINK:67108864,EQUIP:262144};
const balType=c=>Number(c?.data?.type)||0;
const balExtra=c=>Boolean(balType(c)&(BAL_BITS.FUSION|BAL_BITS.SYNCHRO|BAL_BITS.XYZ|BAL_BITS.LINK));
const balText=c=>String(c?.desc||'').toLowerCase().replace(/\s+/g,' ');
const balLevel=c=>Number(c?.level??c?.data?.level)||0;
const balMonster=c=>Boolean(balType(c)&BAL_BITS.MONSTER);
const balName=c=>String(c?.name||'').toLowerCase();
const balNormal=c=>balMonster(c)&&!balExtra(c)&&!(balType(c)&BAL_BITS.RITUAL)&&balLevel(c)>0&&balLevel(c)<=4&&!/cannot be normal summoned|cannot be normal summoned\/set|must (?:first )?be special summoned/i.test(balText(c));
function balanceProfile(card,deck=[]){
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
 const high=monster&&!extra&&(level>=5||Boolean(type&BAL_BITS.RITUAL)||/cannot be normal summoned|must (?:first )?be special summoned/.test(t));
 const namedAccess=high&&(other.some(c=>/special summon/.test(balText(c))&&balText(c).includes('"'+balName(card)+'"'))||incomingEffects(card,deck).some(e=>e.kind==='summon'&&e.zone.includes('deck')&&e.independent));
 const equip=Boolean(type&BAL_BITS.EQUIP);
 const impossible=Boolean(responseGate?.hard);
 return {main:!extra,monster,tuner:monster&&Boolean(type&BAL_BITS.TUNER),normalBody,nominalAccess:!impossible&&nominalAccess,search:!impossible&&(tutor||Boolean(typedSearch)||directSearch),directTutor:!impossible&&directTutor,interaction:!impossible&&(xyzResponse||genericRemoval||responseGate?.kind==='conditional'||(!responseGate&&Boolean(hasFit('resource-typed-response')))),draw:!impossible&&genericDraw,recovery:!impossible&&(xyzRecovery||genericRecovery||Boolean(typedRecovery&&!typedRecovery.destructive&&typedRecovery.targetCount>=2)),high,namedAccess,equip,dependent:!extra&&(impossible||(high&&!namedAccess)||equip||(!monster&&/\b(?:fusion|ritual) summon\b/.test(t)))};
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
 const bodies=count('normalBody'),interaction=count('interaction'),draw=count('draw'),recovery=count('recovery'),search=count('search'),directTutor=count('directTutor'),nominalAccess=count('nominalAccess'),dependent=count('dependent'),high=count('high'),equip=count('equip');
 const bodyGoal=Math.ceil(target*.40)-Math.min(Math.floor(target*.10),nominalAccess),interactionGoal=Math.max(2,Math.ceil(target*(context.synchroPlan?.sync?.length&&target>=30 ? .20 : .12)));
 return {active,main:n,planningMinimum:context.planningMinimum||20,monsters:count('monster'),tuners,nonTuners,bodies,bodyGoal,interaction,interactionGoal,draw,recovery,search,directTutor,nominalAccess,dependent,high,equip,
  bodyGap:Math.max(0,bodyGoal-bodies),interactionGap:Math.max(0,interactionGoal-interaction),openingNoBody:n>=5?openingMiss(n,bodies):null,
  evidenceKind:'static-hypothesis',model:'normal-playable body access proxy, not a brick or win-rate model'};
}
function balanceAdjustment(card,context){
 const b=context.balance;if(!b?.active||balExtra(card))return {points:0,evidence:[],warnings:[],priority:0};
 const p=balanceProfile(card,context.deck),evidence=[],warnings=[];let points=0,priority=0;
 const add=(code,value)=>{points+=value;priority+=value;evidence.push({code,points:value});};
 if(p.normalBody&&b.bodyGap>0)add('balance-body',b.bodies<Math.ceil(Math.max(1,b.main)*.33)?7:5);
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
export {balanceProfile,balanceMinimum,balanceSnapshot,balanceAdjustment,balancePlan,openingMiss};
