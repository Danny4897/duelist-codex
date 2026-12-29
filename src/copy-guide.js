import {balanceProfile} from './balance.js';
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
function quantities(card,context,line){
 const owned=context.ownedCounts.get(card.id)||0,selected=context.deckCounts.get(card.id)||0,limit=cardCopyLimit(context,card);
 if(!owned||!context.balance?.active||limit<=0)return null;
 const n=context.planningMinimum||20,b=context.balance,ps=profiles(context),p=ps.get(card.id)||balanceProfile(card,context.deck);
 const signature=context.signature.some(c=>c.id===card.id),extender=line?.evidence?.some(e=>['synchro-material-extender','synchro-revival-extender','synchro-normal-extender','synchro-family-extender','synchro-access','xyz-family-extender','xyz-level-copy-starter','xyz-level-adjustment','xyz-open-field-extender','xyz-family-search','xyz-restart'].includes(e.code));
 const free=(id)=>Number(context.marks[String(id)])!==-1&&(context.ownedCounts.get(id)||0)>(context.deckCounts.get(id)||0)&&!context.deckCounts.has(id)&&cardCopyLimit(context,context.index.get(id))>0;
 let target=1,reason='copy-flex';
 const xyzStarter=line?.evidence?.find(e=>e.code==='xyz-level-copy-starter'&&new Set(e.cardIds||[]).size>=4);
 const density=line?.evidence?.find(e=>e.code==='xyz-route-density'&&e.route?.delta>=.025&&e.partnerCopies>=3);
 const restart=line?.evidence?.find(e=>e.code==='xyz-family-grave-recovery');
 if(qType(card)&Q_EXTRA){
   target=signature&&n>=30?2:1;reason='copy-payoff';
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
 target=Math.max(0,Math.min(target,owned,limit));
 return {target,selected,owned,remaining:Math.max(0,target-selected),reason,evidenceKind:'static-hypothesis'};
}
export {cardCopyLimit,quantities};
