import {deckRequirements} from './requirements.js';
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
function xpSpecialFamily(c,deck){
 const text=xpText(c),m=/if you control (?:a|an|1) "([^"]+)" monster,? (?:you can )?special summon this card(?: \(from your hand\)| from your hand)/.exec(text);
 return m?{family:m[1],partners:deck.filter(p=>xpMain(p)&&p.id!==c.id&&xpFamily(p,m[1]))}:null;
}
function xpCopySummon(c,deck){
 const m=/when this card is normal summoned: (?:you can )?special summon 1 "([^"]+)" monster from your hand, and if you do, this card.s level becomes the current level of that special summoned monster/.exec(xpText(c));
 return m&&xpNormal(c)?deck.filter(p=>xpMain(p)&&p.id!==c.id&&xpFamily(p,m[1])&&xpLevel(p)>0):[];
}
function xpMaterials(boss){
 const line=String(boss.desc||'').split(/\r?\n/,1)[0].toLowerCase().trim();
 const m=/^([2-5])(?:\+)? level (\d+) (?:([a-z -]+?) )?monsters?\s*$/.exec(line);
 if(!m)return null;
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
  const familySelf=family?.partners.some(p=>p.id===y.id)&&xpNormal(y);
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
 const body=deck.filter(xpMain).filter(spec.accept),unique=[...new Map(body.map(c=>[c.id,c])).values()],paths=[],seen=new Set();
 if(spec.need===2)for(let i=0;i<unique.length;i++)for(let j=i;j<unique.length;j++){
  if(i===j&&body.filter(c=>c.id===unique[i].id).length<2)continue;
  const p=xpPairRoute(boss,unique[i],unique[j]);if(!p)continue;
  const key=p.method+':'+[...p.cards].sort((a,b)=>a-b).join(':');
  if(!seen.has(key)){seen.add(key);paths.push(p);}
 }
 const same=body.filter(c=>xpLevel(c)===spec.level);
 if(same.length>=spec.need)paths.push({method:'same-level-copies',rank:spec.level,cards:same.slice(0,spec.need).map(c=>c.id),conditional:true});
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
  const routes=plan.main.filter(c=>c.id!==card.id).map(p=>({p,route:xpPairRoute(boss,card,p)})).filter(x=>x.route&&!x.route.opponent);
  if(!routes.length)continue;
  const partners=routes.map(x=>x.p.id),b=partners.length,from=xpOpeningPair(n,current,b),to=xpOpeningPair(n,current+1,b);
  const established=(plan.paths.find(x=>x.boss.id===boss.id)?.paths||[]).filter(p=>!p.opponent&&p.method!=='same-level-copies'&&p.method!=='alternate-overlay');
  const centrality=established.length?established.filter(p=>p.cards.includes(card.id)).length/established.length:1;
  const payoff=/quick effect|negate|return that target to the hand|destroy.*your opponent/.test(xpText(boss))?1.15:1;
  // A scarce material that opens a whole distinct payoff is worth more than
  // another interchangeable Rank-4 extender. Report raw draw probability
  // separately from the priority weight; the latter is NOT a win rate.
  const priority=(to-from)*(1+centrality*.85)*payoff;
  if(to>from)rows.push({bossId:boss.id,boss:boss.name,rank:xpLevel(boss),partners:[...new Set(partners)],partnerCopies:b,from,to,delta:to-from,centrality,priority,method:routes[0].route.method});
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
function xyzAdjustment(card,context){
 const out={points:0,priority:0,evidence:[],warnings:[]},plan=context.xyzPlan,t=xpText(card);
 function add(code,points,role,details={}){out.points+=points;out.priority+=points;out.evidence.push({code,points,role,...details,conditional:true});}
 const rankup=xyzRankUpRoutes(card,context);
 if(rankup){const routes=rankup.routes;if(!routes.length)out.warnings.push({code:'xyz-missing-rankup-route'});else if(routes.some(r=>r.paths.length))add('xyz-rankup-route',15,'payoff',{routes:routes.slice(0,5)});else{add('xyz-rankup-route',6,'payoff',{routes:routes.slice(0,5)});out.warnings.push({code:'xyz-rankup-materials-unverified'});}return out;}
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
function structuralTargetGate(card,deck){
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
export {xyzIntent,xyzAdjustment,xpMaterials,xpPathsFor,structuralTargetGate,xpPairRoute,xpRouteDensity,xpOpeningPair,xpNormalFamily};
