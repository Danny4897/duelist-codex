import {xyzIntent,structuralTargetGate} from './xyz-plan.js';
import {effectEdges,effectTargets} from './effect-graph.js';
import {balanceProfile,balanceSnapshot} from './balance.js';
import {synchroIntent,synchroAdjustment} from './build-plan.js';
import {cardCopyLimit} from './copy-guide.js';
import {materialHint,scoreCard} from './engine.js';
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
 for(const k of ['cache','getScore','getGuide','guide','getEvolution','evolution','quantityProfiles'])delete clone[k];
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
  if(['synchro-material-extender','synchro-revival-extender','synchro-normal-extender','synchro-family-extender','synchro-gy-setup','synchro-access'].includes(e.code))value+=Math.min(3,Number(e.points)||1);
  if(e.code==='nominal-extra-role')value+=1;
  if(e.code.startsWith('xyz-')&&e.role)value+=Math.min(7,e.points||0);
  if(e.code.startsWith('resource-')||e.code.startsWith('engine-'))value+=Math.min(7,e.points||0);
  if(e.code==='relic-stat')value+=1;
 }
 return Math.min(7,value);
}
function evPower(c){return Math.max(0,Number(c?.atk??c?.data?.attack)||0)+Math.max(0,Number(c?.defense??c?.data?.defense)||0)*.35;}
function evMaterialMap(ctx){
 const out=new Map();for(const c of evUnique(ctx.deck.filter(evExtra)))out.set(c.id,materialHint(c,ctx.deck,ctx)?.code||'materials-unverified');return out;
}
function evProtected(ctx,c){
 // Favorite marks and named loadout anchors remain user-owned decisions.
 if(Number(ctx.marks[String(c.id)])===1)return true;
 // A character's starter collection is not sacred: weak signature cards may
 // be replaced. Preserve only actual high-value last-copy access/payoffs below.
 // Keep the last copy of an established distinct access or GY payoff. Its
 // nominal availability is not interchangeable with another random starter.
 return (ctx.deckCounts.get(c.id)||0)===1&&evGet(ctx,c.id)?.evidence.some(e=>['engine-cost-access','engine-gy-payoff','engine-banish-extender'].includes(e.code)&&e.points>=7);
}
function evCandidateRole(c,p,row){
 return p.normalBody||p.interaction||p.search||p.draw||p.recovery||p.nominalAccess||evContribution(row)>0||evExtra(c);
}
function evDeadSlots(ctx){
 return ctx.deck.filter(c=>!evExtra(c)&&!balanceProfile(c,ctx.deck).normalBody&&structuralTargetGate(c,ctx.deck)?.hard).length;
}
function evXyzReach(ctx){
 return ctx.xyzPlan?.paths.filter(p=>p.paths.length).length||0;
}
function evDelta(before,after,old,newCard,oldRow,newRow,baseMaterials,baseDiversity){
 if(!after)return null;
 const a=before.balance,b=after.balance,changes=[],reasons=[];
 let points=0;
 function add(code,from,to,weight,positive=true){
  if(from===to)return;
  const delta=positive?to-from:from-to;
  points+=delta*weight;changes.push({code,before:from,after:to,delta});if(delta>0)reasons.push(code);
 }
 // Hard floor: cannot worsen a currently missing core resource or sacrifice an already
 // accessible selected Extra monster. This is intentionally conservative.
 if(b.main<Math.min(a.main,before.planningMinimum)||b.bodyGap>a.bodyGap||b.interactionGap>a.interactionGap||
    b.directTutor<Math.min(2,a.directTutor)||b.nominalAccess<Math.min(3,a.nominalAccess)||b.recovery<Math.min(2,a.recovery)||b.draw<Math.min(1,a.draw)||b.search<Math.min(3,a.search))return null;
 if(a.tuners>0&&before.synchroPlan&&(!after.synchroPlan||b.tuners===0||b.nonTuners===0||b.tuners<a.tuners&&a.tuners<=Math.ceil(a.planningMinimum*.15)||b.nonTuners<a.nonTuners&&a.nonTuners<=a.tuners+2&&Number(old.level??old.data?.level)>0&&Number(old.level??old.data?.level)<=4))return null;
 if(evXyzReach(after)<evXyzReach(before))return null;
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
  if(evMissing(next).length)return null;
  if(evContribution(oldRow)>=4&&evContribution(next)<evContribution(oldRow)&&!(oldRow?.copyAdvice?.selected>oldRow?.copyAdvice?.target)&&!evMissing(oldRow).length)return null;
  // Do not replace an independent recommendation with an unreviewable summon lock.
  if(next.warnings.some(w=>w.code==='summon-lock')&&!oldRow?.warnings.some(w=>w.code==='summon-lock')&&!next.evidence.some(e=>e.code==='resource-typed-recovery'&&e.targetCount>=3&&e.normalRestriction))return null;
  if(evExtra(newCard)&&materials.get(newCard.id)!=='materials-proxy')return null;
  if(evExtra(old)&&baseMaterials.get(old.id)==='materials-proxy'&&materials.get(newCard.id)!=='materials-proxy')return null;
  add('evolve-connected',evContribution(oldRow),evContribution(next),1);
  const oldProfile=balanceProfile(old,before.deck),newProfile=balanceProfile(newCard,after.deck);
  // Preserve a known typed resource role against a generic body even if the body has higher ATK.
  if(oldRow?.evidence.some(e=>e.code.startsWith('resource-')&&e.points>=5&&e.targetCount>=2)&&!next.evidence.some(e=>e.code.startsWith('resource-')&&e.points>=5)&&!newProfile.nominalAccess&&!newProfile.directTutor&&!newProfile.recovery&&!newProfile.interaction)return null;
  if(oldProfile.normalBody&&newProfile.normalBody&&evPower(newCard)-evPower(old)>=500&&evContribution(next)>=evContribution(oldRow)){
   points+=2;reasons.push('evolve-power');
  }
  if(evExtra(old)&&baseMaterials.get(old.id)!=='materials-proxy'&&materials.get(newCard.id)==='materials-proxy'){points+=5;reasons.push('evolve-extra-access');}
 }
 add('evolve-bodies',a.bodyGap,b.bodyGap,4,false);
 add('evolve-responses',a.interactionGap,b.interactionGap,4,false);
 add('evolve-diversity',baseDiversity,evDiversity(after),3);
 add('evolve-recovery',Math.min(2,a.recovery),Math.min(2,b.recovery),4);
 add('evolve-draw',Math.min(2,a.draw),Math.min(2,b.draw),4);
 add('evolve-access',a.directTutor+a.nominalAccess,b.directTutor+b.nominalAccess,4);
 add('evolve-dependent',a.dependent,b.dependent,2,false);
 add('evolve-dead',evDeadSlots(before),evDeadSlots(after),8,false);
 add('evolve-xyz-routes',evXyzReach(before),evXyzReach(after),4);
 const ow=evGet(before,old.id),excess=ow?.copyAdvice&&ow.copyAdvice.selected>ow.copyAdvice.target;
 if(excess&&(!newCard||newCard.id!==old.id)){points+=3;reasons.push('evolve-excess');}
 if(!newCard){
  // A cut-only proposal must remain above the planning minimum and improve an
  // explicit copy surplus or remove a non-body dependent card without weakening coverage.
  const po=balanceProfile(old,before.deck);
  if(a.main<=before.planningMinimum||evExtra(old)||po.normalBody||evContribution(oldRow)>1||(!excess&&!po.dependent))return null;
  if(b.openingNoBody==null||a.openingNoBody==null||b.openingNoBody>a.openingNoBody)return null;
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
 for(const k of ['cache','getScore','getGuide','guide','getEvolution','evolution','quantityProfiles'])delete next[k];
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
 if(a.main!==b.main||b.main<Math.min(a.main,before.planningMinimum)||b.bodyGap>a.bodyGap||b.interactionGap>a.interactionGap||
 b.directTutor<Math.min(2,a.directTutor)||b.nominalAccess<Math.min(3,a.nominalAccess)||b.recovery<Math.min(2,a.recovery)||b.draw<Math.min(1,a.draw)||b.search<Math.min(3,a.search))return false;
 if(before.synchroPlan&&(!after.synchroPlan||!b.tuners||!b.nonTuners||b.tuners<a.tuners&&a.tuners<=Math.ceil(a.planningMinimum*.15)))return false;
 if(evXyzReach(after)<evXyzReach(before))return null;
 const materials=evMaterialMap(after);
 for(const [id,status] of baseMaterials)if(status==='materials-proxy'&&after.deckCounts.has(id)&&materials.get(id)!=='materials-proxy')return false;
 const cache=new Map(),probe=id=>{if(!cache.has(id))cache.set(id,evProbe(after,id));return cache.get(id);};
 for(const c of ins)if(evMissing(probe(c.id)).length||after.deckCounts.get(c.id)>cardCopyLimit(before,c)||after.deckCounts.get(c.id)>before.ownedCounts.get(c.id))return false;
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
function evPackageAdvice(context,removals,singles,baseMaterials,getScore){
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
   checked++;const after=evPackageClone(context,cuts,group.cards),safe=evPackageSafe(context,after,cuts,group.cards,baseMaterials,getScore);if(!safe)continue;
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
 const b=context.balance;
 if(!b?.active||b.main<Math.min(12,b.planningMinimum)||b.main<b.planningMinimum&&!evDeadSlots(context))return {state:'building',proposals:[],checkedPairs:0,evidenceKind:'static-hypothesis'};
 const baseline=evMaterialMap(context),diversity=evDiversity(context),rows=[],removals=[],incomings=[];
 for(const c of evUnique(context.deck)){
  if(evProtected(context,c)||evExtra(c)&&baseline.get(c.id)==='materials-unverified')continue;
  const row=getScore(c.id),profile=balanceProfile(c,context.deck);
  if(!row)continue;
  const dead=evMissing(row).length>0||evExtra(c)&&baseline.get(c.id)!=='materials-proxy';
  const excess=row.copyAdvice&&row.copyAdvice.selected>row.copyAdvice.target;
  const orphan=profile.dependent&&!profile.namedAccess&&evContribution(row)===0&&!profile.interaction&&!profile.search&&!profile.recovery;
  const weakness=(dead?20:0)+(orphan?9:0)+(excess?8:0)+(profile.dependent?3:0)-(profile.normalBody?2:0)-(profile.interaction?3:0)-evContribution(row);
  removals.push({card:c,row,weakness});
 }
 for(const c of context.poolCards){
  const owned=context.ownedCounts.get(c.id)||0,selected=context.deckCounts.get(c.id)||0;
  if(Number(context.marks[String(c.id)])===-1||owned<=selected||selected>=cardCopyLimit(context,c))continue;
  const row=getScore(c.id),profile=balanceProfile(c,context.deck);
  if(!row||row.recommendation==='none'||row.copyAdvice&&row.copyAdvice.remaining<=0||!evCandidateRole(c,profile,row))continue;
  if(evMissing(row).length)continue;
  if(evExtra(c)&&materialHint(c,context.deck,context)?.code!=='materials-proxy')continue;
  const quality=evContribution(row)+Math.min(6,row.balancePriority||0)+(row.evidence.some(e=>e.code==='resource-material-trigger'||e.code==='resource-tuner-extension')?3:0)+(profile.interaction?2:0)+(profile.recovery?4:0)+(profile.directTutor?4:0)+(context.newCardIds?.has(c.id)?1:0)+Math.min(4,evPower(c)/1000);
  incomings.push({card:c,row,quality});
 }
 let checkedPairs=0;
 for(const extra of [false,true]){
  const outs=removals.filter(x=>evExtra(x.card)===extra).sort((a,b)=>b.weakness-a.weakness||a.card.id-b.card.id).slice(0,extra?5:9);
  const ins=incomings.filter(x=>evExtra(x.card)===extra).sort((a,b)=>b.quality-a.quality||a.card.id-b.card.id).slice(0,extra?6:14);
  for(const old of outs){
   if(!extra&&b.main>b.planningMinimum){checkedPairs++;const cut=evDelta(context,evCopy(context,old.card.id,null),old.card,null,old.row,null,baseline,diversity);if(cut)rows.push(cut);}
   for(const incoming of ins){if(incoming.card.id===old.card.id)continue;checkedPairs++;const swap=evDelta(context,evCopy(context,old.card.id,incoming.card.id),old.card,incoming.card,old.row,incoming.row,baseline,diversity);if(swap)rows.push(swap);}
  }
 }
 // Alternatives are recomputed from one current snapshot; never present independent swaps as cumulative.
 rows.sort((a,b)=>b.points-a.points||Number(b.add?.newlyAcquired||false)-Number(a.add?.newlyAcquired||false)||a.remove.cardId-b.remove.cardId||(a.add?.cardId||0)-(b.add?.cardId||0));
 const proposals=[],outIds=new Set(),inIds=new Set();for(const row of rows){if(outIds.has(row.remove.cardId)||row.add&&inIds.has(row.add.cardId))continue;proposals.push(row);outIds.add(row.remove.cardId);if(row.add)inIds.add(row.add.cardId);if(proposals.length>=3)break;}
 const pack=evPackageAdvice(context,removals,rows,baseline,getScore);
 return {state:proposals.length||pack.packages.length?'review':'no-clear-upgrade',proposals,...pack,checkedPairs,evidenceKind:'static-hypothesis',independentAlternatives:true};
}
export {deckEvolution};
