/* Whole-collection strategy discovery. Search families and connected pairs,
 * build legal owned-card lists, rank using bounded opening-route experiments.
 * No external cards, no autoplay, no claim of simulated combo or win rate. */
import {balanceProfile} from './balance.js';
import {effectEdges,effectTargets,effectConflict} from './effect-graph.js';
import {resourceFit} from './resource-fit.js';
import {reqFamily} from './requirements.js';
import {xpPairRoute,xpNormalFamily,xpPathsFor,structuralTargetGate} from './xyz-plan.js';
import {cardCopyLimit} from './copy-guide.js';
import {materialHint,relicMatches} from './engine.js';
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
const spEligible=(ctx,c)=>spCap(ctx,c)>0&&Number(ctx.marks[String(c.id)])!==-1;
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
  if(spType(boss)&8192&&spLevel(a)+spLevel(b)===spLevel(boss)&&Boolean(spType(a)&4096)!==Boolean(spType(b)&4096)&&!/cannot be used as a synchro material/.test(spText(a)+spText(b))&&materialHint(boss,[a,b],ctx)?.code==='materials-proxy')out.push({bossId:boss.id,method:'complementary-synchro-material'});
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
 return {p,direct,starter,conditionalStarter,fusionAccess,materialCore,ext,recovery,universalRecovery,typed,hard:gated?.hard===true,body:p.normalBody||spNormal(c),luaScope};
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
 const chosenExtra=rankedExtra.slice(0,Math.min(15,Math.ceil(target*.32))).map(x=>x.c);
 for(const c of ctx.deck.filter(c=>spExtra(c)&&Number(ctx.marks[String(c.id)])===1))if(!chosenExtra.some(x=>x.id===c.id)&&chosenExtra.length<15)chosenExtra.push(c);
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
export {strategicPlans,spPair,strategyNext};
