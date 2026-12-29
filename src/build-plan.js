import {balanceProfile} from './balance.js';
import {cardCopyLimit} from './copy-guide.js';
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
function synchroRole(card,context){
 const s=context.synchroPlan;if(!s||!planMonster(card)||planTuner(card))return null;
 const t=planText(card),level=planLevel(card);
 const tunerReady=s.tuners.length>0;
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
 if(cap.length&&level>0&&(/special summon this card|if this card is sent to the (?:gy|graveyard)|when this card is sent to the (?:gy|graveyard)/.test(t)))return {code:'synchro-revival-material',points:3,cardIds:cap.slice(0,3).map(c=>c.id),premise:'Eligible Level in GY'};
 return null;
}
function coreTuner(card){
 if(!planMonster(card)||!planTuner(card))return false;
 const t=planText(card);
 return /if this card is in your (?:gy|graveyard).{0,180}special summon this card|when this card is normal summoned.{0,160}special summon (?:that target|it)|if only your opponent controls a monster.{0,80}special summon this card/.test(t);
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
   const n=4;points+=n;priority+=n;evidence.push({code:'synchro-gy-setup',points:n,cardIds:planUnique(gyPartners).slice(0,3).map(c=>c.id),premise:'Printed discard / GY setup condition'});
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
  const material=String(boss.desc||'').split(/\r?\n/,1)[0].trim();
  const named=/^"([^"]+)"\s*\+\s*1(?:\s*\+| or more)?\s*non-Tuner monsters?/i.exec(material);
  const generic=/^1 Tuner\s*\+\s*1(?:\s*\+| or more)?\s*non-Tuner monsters?/i.exec(material);
  if(!named&&!generic)continue;
  for(const tuner of bodies.filter(c=>planTuner(c)&&(!named||planName(c)===named[1].toLowerCase()))){
   // Variable/restricted material levels are not a nominal exact pair.
   if(/when using this card as synchro material|when this card is used as synchro material/.test(planText(tuner)))continue;
   for(const body of bodies.filter(c=>!planTuner(c)&&planLevel(c)+planLevel(tuner)===planLevel(boss))){
    const chosen=[tuner,body].filter(c=>context.deckCounts.has(c.id)).length;if(!chosen)continue;
    const role=synchroRole(body,context);
    paths.push({bossId:boss.id,boss:boss.name,tunerId:tuner.id,tuner:tuner.name,materialId:body.id,material:body.name,selected:chosen,bossSelected:context.deckCounts.has(boss.id),utility:role?.points||0,signature:context.signature.some(c=>c.id===boss.id),evidenceKind:'static-hypothesis'});
   }
  }
 }
 return paths.sort((a,b)=>b.selected-a.selected||Number(b.signature)-Number(a.signature)||b.utility-a.utility||a.bossId-b.bossId).slice(0,5);
}
function liveBuildPlan(context,getScore){
 const cards=context.poolCards.filter(c=>Number(context.marks[String(c.id)])!==-1&&(context.ownedCounts.get(c.id)||0)>(context.deckCounts.get(c.id)||0)&&(context.deckCounts.get(c.id)||0)<cardCopyLimit(context,c));
 const rows=cards.map(card=>({card,row:getScore(card.id)})).filter(x=>x.row&&(!x.row.copyAdvice||x.row.copyAdvice.remaining>0)&&!x.row.warnings.some(w=>w.code==='deck-at-limit')&&(x.row.recommendation!=='none'||x.row.evidence.some(e=>e.code==='materials-proxy')));
 const rank=(a,b)=>b.row.balancePriority-a.row.balancePriority||b.row.score-a.row.score||a.card.id-b.card.id;
 const choose=(pred,key,cmp=rank)=>rows.filter(pred).sort((a,b)=>Number(b.row.recommendation==='suggested')-Number(a.row.recommendation==='suggested')||cmp(a,b)).slice(0,3).map(({card,row})=>({cardId:card.id,name:card.name,remaining:Math.max(0,(context.ownedCounts.get(card.id)||0)-(context.deckCounts.get(card.id)||0)),target:row.copyAdvice?.target??1,selected:row.inDeck,copyReason:row.copyAdvice?.reason||'copy-flex',conditional:row.recommendation!=='suggested',route:row.evidence.find(e=>e.code==='xyz-route-density')?.route||null,reason:row.evidence.find(e=>e.code.startsWith('xyz-'))?.code||row.evidence.find(e=>e.code.startsWith(key))?.code||row.evidence[0]?.code||''}));
 const has=(row,code)=>row.evidence.some(e=>e.code===code),prefix=(row,code)=>row.evidence.some(e=>e.code.startsWith(code));
 const groups=[];
 const add=(id,items)=>{if(items.length)groups.push({id,items})};
 const typed=row=>row.evidence.some(e=>e.code.startsWith('resource-')&&e.points>=5);
 const typedExtension=row=>row.evidence.some(e=>(e.code.startsWith('resource-')||e.code.startsWith('engine-'))&&e.role==='extend'&&e.points>=5);
 const connected=row=>has(row,'deck-reference')&&has(row,'connected-role')||has(row,'signature')||typed(row)||has(row,'engine-reachable-payoff')||has(row,'engine-material-followup')||has(row,'engine-cost-access')||has(row,'engine-gy-payoff')||has(row,'engine-banish-extender')||prefix(row,'xyz-');
 const direct=row=>has(row,'xyz-route-density')||has(row,'xyz-level-copy-starter')||has(row,'xyz-family-search')||has(row,'engine-cost-access')||has(row,'balance-direct-access')||has(row,'balance-engine-access')||row.evidence.some(e=>e.code==='resource-deck-summon'&&e.selfCost||e.code==='resource-typed-search'&&e.direct);
 const density=row=>row.evidence.find(e=>e.code==='xyz-route-density')?.route?.priority||0;
 const engineCompare=(a,b)=>Number(direct(b.row))-Number(direct(a.row))||density(b.row)-density(a.row)||Number(has(b.row,'synchro-access'))-Number(has(a.row,'synchro-access'))||Number(connected(b.row))-Number(connected(a.row))||rank(a,b);
 // Keep engine access separate from generic normal bodies; generic fillers are fallback only.
 add('access',choose(({card,row})=>!planExtra(card)&&(direct(row)||has(row,'synchro-access')||has(row,'balance-search')||has(row,'signature')&&planMonster(card)&&planLevel(card)<=4),'balance-',engineCompare));
 if(context.synchroPlan){
  add('material',choose(({card,row})=>(!planTuner(card)&&prefix(row,'synchro-')||typedExtension(row)),'synchro-',(a,b)=>(b.row.evidence.find(e=>e.code.startsWith('synchro-'))?.points||0)-(a.row.evidence.find(e=>e.code.startsWith('synchro-'))?.points||0)||rank(a,b)));
 }else{
  add('engine',choose(({card,row})=>!planExtra(card)&&connected(row)&&row.roles.some(r=>['extend','recover','search'].includes(r))&&!row.warnings.some(w=>['combo-piece-missing','lv-pair-missing','target-missing'].includes(w.code)),'deck-reference',engineCompare));
 }
 add('engine-payoff',choose(({card,row})=>!planExtra(card)&&(has(row,'engine-reachable-payoff')||has(row,'xyz-rankup-route')),'engine-reachable-payoff',(a,b)=>Number(has(b.row,'engine-payoff-interaction'))-Number(has(a.row,'engine-payoff-interaction'))||b.row.score-a.row.score||rank(a,b)));
 add('payoff',choose(({card,row})=>planExtra(card)&&has(row,'materials-proxy'),'materials-proxy'));
 add('response',choose(({row})=>(has(row,'balance-interaction')||has(row,'xyz-interaction')),'balance-interaction'));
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
 const eligible=wants.map(id=>groups.find(g=>g.id===id)).filter(Boolean);
 const definitive=eligible.find(g=>g.items.some(c=>!c.conditional));
 let next=definitive?{stage:definitive.id,...definitive.items.find(c=>!c.conditional)}:eligible.length?{stage:eligible[0].id,...eligible[0].items[0]}:null;
 // A random draft may have no remaining high-confidence pick, even though
 // the run requires more cards. Expose a separately labeled fallback, never
 // promote impossible effects or violate physical/card-specific copy limits.
 if(!next&&!atMinimum){
  const remaining=cards.filter(c=>!planExtra(c)).map(card=>({card,row:getScore(card.id),profile:balanceProfile(card,context.deck)}))
    .filter(x=>x.row&&!x.row.warnings.some(w=>w.hard===true||w.code.startsWith('xyz-missing-')||['deck-at-limit','player-avoid','combo-piece-missing','lv-pair-missing','target-missing','fusion-extra-missing','engine-conflict-gy','engine-missing-response-cost','engine-missing-recovery-target'].includes(w.code)))
    .filter(({card,profile})=>profile.normalBody||profile.interaction||profile.draw||profile.recovery||profile.nominalAccess||profile.directTutor||planMonster(card)&&planLevel(card)<=4&&planLevel(card)>0&&!/cannot be normal summoned|must (?:first )?be special summoned/.test(planText(card))&&!(planType(card)&128));
  const utility=x=>Number(x.profile.normalBody)*4+Number(x.profile.interaction)*3+Number(x.profile.recovery)*2+Number(x.profile.directTutor)*3+Math.min(3,Number(x.card.atk||0)/800);
  remaining.sort((a,b)=>utility(b)-utility(a)||b.row.score-a.row.score||a.card.id-b.card.id);
  if(remaining.length){const picks=remaining.slice(0,3).map(({card,row})=>({cardId:card.id,name:card.name,remaining:(context.ownedCounts.get(card.id)||0)-(context.deckCounts.get(card.id)||0),target:Math.max((row.inDeck||0)+1,row.copyAdvice?.target||1),selected:row.inDeck,copyReason:'copy-flex',conditional:true,reason:'collection-fallback'}));groups.push({id:'limited-pool',items:picks});next={stage:'limited-pool',...picks[0]};}
 }

 const paths=nominalSynchroPaths(context);
 const xyzPaths=xyz?xyz.paths.filter(p=>p.paths.length).map(p=>({boss:p.boss.name,rank:p.paths[0].rank,method:p.paths[0].method,materials:p.paths[0].cards.map(id=>context.index.get(id)?.name||String(id))})).slice(0,5):[];
 const copyReview=planUnique(context.deck).map(c=>getScore(c.id)).filter(r=>r?.copyAdvice&&r.copyAdvice.selected>r.copyAdvice.target&&r.mark!==1).map(r=>({cardId:r.cardId,name:r.name,...r.copyAdvice})).slice(0,3);
 return {mode:s?'synchro':xyz?'xyz':'general',atMinimum,paths,xyzPaths,next,groups,copyReview,evidenceKind:'static-hypothesis'};
}

export {synchroIntent,synchroAdjustment,liveBuildPlan,nominalSynchroPaths};
