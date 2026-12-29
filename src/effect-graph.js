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
 else return null;
 if((m=/^with (\d+) or (less|more) atk$/.exec(s))){p.atk=+m[1];p.atkOp=m[2];s='';}
 if(s)return null;
 return p;
}
function egMatches(p,card,provider,kind,exclude=[]){
 if(!p||card.id===provider.id||exclude.some(n=>egName(card)===n))return false;
 if(p.monster&&!egMain(card))return false;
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
  rows.push({kind,zone,predicate,exclude:excludes,optional,material,gyTrigger,handCost,battle,independent:!!(tributeSelf||directSpell||onNormal),premise:material?'synchro-material':gyTrigger?'sent-to-gy':handCost?'monster-in-hand-cost':battle?'battle-destruction':tributeSelf?'tribute-self':onNormal?'normal-summon':directSpell?'activate':'conditional'});
 };
 // Explicit Deck/hand access. Greedy prefix is bounded to prevent crossing sentences and costs.
 for(const m of t.matchAll(/special summon (1 [^.;:]{1,110}?) from your (hand or deck|deck or hand|hand or gy|hand or graveyard|hand|deck|gy|graveyard)\b/g)){
  const kind='summon',p=egPredicate(m[1]);add(m,kind,m[2],p);
 }
 for(const m of t.matchAll(/add (1 [^.;:]{1,110}?) from your deck to your hand/g)){
  const gap=t.slice(Math.max(0,m.index-24),m.index);
  add(m,'search','deck',egPredicate(m[1]),/can also\s*$|then\s+(?:you can\s*)?$/.test(gap));
 }
 for(const m of t.matchAll(/target (1 [^.;:]{1,110}?) in your (gy|graveyard)(?:, except "[^"]+")?; special summon (?:that target|it)/g))add(m,'summon',m[2],egPredicate(m[1]));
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
  const line=String(boss.desc||'').split(/\r?\n/,1)[0].trim();
  const named=/^"([^"]+)"\s*\+\s*1(?:\s*\+| or more)?\s*non-Tuner monsters?$/i.exec(line);
  if(!named&&!/^1 Tuner\s*\+\s*1(?:\s*\+| or more)?\s*non-Tuner monsters?$/i.test(line))return false;
  return partners.some(p=>egLevel(p)+egLevel(card)===egLevel(boss)&&(!named||egName(tuner?card:p)===named[1].toLowerCase()));
 });
}
function engineRelations(card,deck,{synchro=false}={}){
 const edges=effectEdges(card),incoming=incomingEffects(card,deck),evidence=[],warnings=[];
 const other=deck.filter(c=>c.id!==card.id),response=effectResponse(card,deck);
 const conflict=effectConflict(card,deck);if(conflict)warnings.push(conflict);
 if(response?.kind==='missing')warnings.push({code:'engine-missing-response-cost',...response});
 if(response?.kind==='situational')warnings.push({code:'engine-situational-response',...response});
 const outs=edges.map(e=>({...e,targets:effectTargets(card,other,e)})),synchros=synchro&&outs.some(e=>e.material)?egNominalSynchros(card,deck):[];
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
 if(other.length>=8&&outs.some(e=>e.battle&&e.kind==='summon')&&!outs.some(e=>e.targets.length))warnings.push({code:'engine-missing-recruit-target'});
 const namedRecovery=outs.filter(e=>e.kind==='summon'&&/^(?:gy|graveyard)$/.test(e.zone)&&e.predicate.name);
 if(other.length>=8&&namedRecovery.length&&!namedRecovery.some(e=>e.targets.length))warnings.push({code:'engine-missing-recovery-target'});
 else if(namedRecovery.length&&namedRecovery.every(e=>e.targets.length<=1))warnings.push({code:'engine-thin-recovery'});
 const banishSelf=/must first be special summoned \(from your hand\) by banishing 1 "([^"]+)" monster from your (?:gy|graveyard)/.exec(egText(card));
 if(banishSelf){const targets=other.filter(c=>egMain(c)&&egFamily(c,banishSelf[1]));if(targets.length>=2)evidence.push({code:'engine-banish-extender',points:7,role:'extend',cardIds:egUnique(targets).slice(0,8).map(c=>c.id),targetCount:egUnique(targets).length,premise:'banish-family-from-gy',conditional:true});}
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
export {effectEdges,effectTargets,incomingEffects,effectConflict,effectResponse,engineRelations};
