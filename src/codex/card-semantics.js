/* Versioned, static semantics for the *loaded* catalogue; no external data,
 * no script execution and no claim that an effect is legally activatable.
 * Typed clauses can contribute a conditional relation; lexical/structural
 * signals are discovery/audit metadata only, never a scoring input by themselves. */
const CS_SCHEMA='codex-card-semantics/1';
const csCache=new WeakMap(),csDiscardProviderCache=new WeakMap(),csDiscardPayoffCache=new WeakMap();
const csNorm=s=>String(s??'').normalize('NFKC').replace(/[“”]/g,'"').toLowerCase().replace(/\s+/g,' ').trim();
const csZone=s=>({gy:'gy',graveyard:'gy',deck:'deck',hand:'hand',field:'field','monster zone':'field','banishment':'banished','banished':'banished','extra deck':'extra','spell & trap zone':'backrow','material':'material'}[csNorm(s)]||'unknown');
const csUnique=xs=>[...new Set(xs)];
const csDeepFreeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){for(const v of Object.values(o))csDeepFreeze(v);Object.freeze(o);}return o;};
function csKey(card){return JSON.stringify([card.id,card.name,card.desc,card.type,card.race,card.attribute,card.level,card.atk,card.defense,card.data?.type,card.data?.code,card.data?.alias,card.data?.level,card.data?.setcodes,card.data?.link_marker,card.data?.lscale,card.data?.rscale]);}
function csEvent(clause){
 const t=csNorm(clause),m=/^(?:if|when) this card (?:is|was) sent(?: from (?:your |the )?(deck|hand|field|monster zone|extra deck))? to (?:the |your )?(gy|graveyard)( by (?:a )?card effect)?(?:, except during the damage step)?$/.exec(t);
 if(m)return {kind:'sent-to-gy',source:csZone(m[1]),effectOnly:!!m[3],actor:'self',timing:t.startsWith('when')?'when':'if'};
 if(/^(?:if|when) this card is discarded to (?:the |your )?(?:gy|graveyard)(?: by (?:a )?card effect)?$/.test(t))return {kind:'discarded-to-gy',source:'hand',effectOnly:/by (?:a )?card effect/.test(t),actor:'self'};
 if(/^(?:if|when) this card is (?:normal (?:or special )?|special )?summoned(?:, except during the damage step)?$/.test(t))return {kind:/normal or special/.test(t)?'normal-or-special-summon':/normal/.test(t)?'normal-summon':/special/.test(t)?'special-summon':'summon',actor:'self'};
 if(/^(?:if|when) this card is banished(?:, except during the damage step)?$/.test(t))return {kind:'banished',actor:'self'};
 if(/^while this card is in your hand or (?:gy|graveyard), if you control 2 or more light and\/or dark dragon monsters$/.test(t))return {kind:'while-in-hand-or-gy',actor:'self',condition:{kind:'controlled-monsters',count:2,race:'dragon',attributes:['light','dark']}};
 if(/^(?:if|when) this card is synchro summoned$/.test(t))return {kind:'synchro-summon',actor:'self'};
 if(/^(?:if|when) this card is xyz summoned$/.test(t))return {kind:'xyz-summon',actor:'self'};
 if(/^if this card is in your (?:gy|graveyard)$/.test(t))return {kind:'while-in-gy',actor:'self'};
 if(/^if this card is banished$/.test(t))return {kind:'banished',actor:'self'};
 if(/^once per turn$/.test(t))return {kind:'once-turn'};
 if(!t)return {kind:'activation'};
 return {kind:'unresolved-condition'};
}
function csClauses(text){return csNorm(text).split(/(?<=\.)\s+|\n/).map(x=>x.replace(/\.$/,'').trim()).filter(Boolean);}
function csCost(clause){
 const t=csNorm(clause).replace(/^you can /,'');if(!t)return [];
 const rows=[];const add=(kind,from,to,n,subject)=>rows.push({kind,from,to,count:n,subject});
 let m;
 if((m=/^discard (this card|[1-9] cards?|[1-9] [a-z -]+ monsters?)$/.exec(t)))add('discard','hand','gy',m[1]==='this card'?1:Number(m[1][0]),m[1]==='this card'?'self':m[1].slice(2));
 else if((m=/^detach ([1-9]) materials?(?: from this card)?$/.exec(t)))add('detach','material','gy',+m[1],'material');
 else if((m=/^tribute (this card|[1-9] monsters?)$/.exec(t)))add('tribute','field','gy',m[1]==='this card'?1:Number(m[1][0]),m[1]==='this card'?'self':'monster');
 else if((m=/^pay (\d+) lp$/.exec(t)))add('pay','lp','spent',+m[1],'lp');
 else if((m=/^banish (this card|[1-9] [a-z -]+ monsters?) from your (gy|graveyard|hand)$/.exec(t)))add('banish',csZone(m[2]),'banished',m[1]==='this card'?1:Number(m[1][0]),m[1]==='this card'?'self':m[1].slice(2));
 else if((m=/^place ([1-9]) cards? from your hand on the top of (?:your|the) deck$/.exec(t)))add('topdeck','hand','deck-top',+m[1],'card');
 else if((m=/^return ([1-9]) face-up cards? you control to (?:your|the) hand$/.exec(t)))add('return','field','hand',+m[1],'face-up card');
 else if(/^target [1-9] /.test(t))rows.push({kind:'target-selection',subject:'unresolved',count:Number(t[7])||1});
 else rows.push({kind:'unresolved-activation-cost'});
 return rows;
}
function csPredicate(p){if(!p||typeof p!=='object')return null;const out={...p};if(out.tuner===false)delete out.tuner;return out;}
function csTypedEdge(e){
 const from=String(e.zone||'').split(/ or /).map(csZone),target=csPredicate(e.predicate),activation=String(e.activationClause||'').trim();
 const colon=activation.lastIndexOf(':'),semicolon=activation.lastIndexOf(';');
 const event=csEvent(colon>=0?activation.slice(0,colon).trim():activation.replace(/^you can\s*/,'').trim());
 const cost=semicolon>=0?csCost(activation.slice(colon>=0?colon+1:0,semicolon).trim()):[];
 return {kind:e.kind==='search'?'search':e.kind==='send'?'send':'summon',from,to:e.kind==='search'?'hand':e.kind==='send'?'gy':'field',target,exclude:[...e.exclude||[]],count:1,event,cost,optional:!!e.optional,condition:e.premise,independent:!!e.independent,confidence:'printed-target-clause',legalStateVerified:false};
}
function csSpecialClauses(card,text){
 const rows=[];const add=(kind,from,to,event,cost,extra={})=>rows.push({kind,from:[from],to,event,cost,count:1,confidence:'printed-strict-clause',legalStateVerified:false,...extra});
 for(const sentence of csClauses(text)){
  const colon=sentence.indexOf(':'),head=colon>=0?sentence.slice(0,colon):'',body=colon>=0?sentence.slice(colon+1).trim():sentence;
  const event=csEvent(head),semi=body.indexOf(';'),cost=semi>=0?csCost(body.slice(0,semi).trim()):[],res=(semi>=0?body.slice(semi+1):body).replace(/^you can /,'').trim();
  let m;
  if(event.kind==='sent-to-gy'&&(m=/^special summon ([1-5]) "([^"\n]+ tokens?)"(?: \([^)]*\))?(?: in (?:face-up )?defense position)?(?:,? but [^.]+)?$/.exec(res)))
   add('create-token','created','field',event,cost,{count:+m[1],target:{name:m[2],token:true}});
  if(['while-in-gy','sent-to-gy','while-in-hand-or-gy'].includes(event.kind)&&/^special summon this card(?: (?:from your (?:gy|graveyard)|in defense position))?(?:, but banish it when it leaves the field|, and if you do, take \d+ damage)?$/.test(res))
   add('self-revival','gy','field',event,cost,{target:{self:true},alternativeSource:event.kind==='while-in-hand-or-gy'?'hand':null,banishOnLeave:/banish it when it leaves/.test(res),damage:+(/take (\d+) damage/.exec(res)?.[1]||0)});
  if((event.kind==='sent-to-gy'||event.kind==='discarded-to-gy'||event.kind==='banished')&&/^special summon this card(?: \(from your (?:gy|graveyard)\))?(?: in defense position)?$/.test(res))
   add('self-revival',event.kind==='banished'?'banished':'gy','field',event,cost,{target:{self:true}});
  if((m=/^send the top (card|[1-9] cards?) of your deck to (?:the |your )?(?:gy|graveyard)$/.exec(res)))add('mill','deck','gy',event,cost,{count:m[1]==='card'?1:Number(m[1][0]),random:true});
  if((m=/^each player draws ([1-9]) cards?, then each player discards ([1-9]) cards?$/.exec(res))){add('draw','deck','hand',event,cost,{count:+m[1],owner:'both',random:true});add('discard','hand','gy',event,[],{count:+m[2],owner:'both',dependentOn:'draw'});}
  if((m=/^special summon as many "([^"]+)" tuners as possible with different levels from your deck, in defense position$/.exec(res)))add('summon','deck','field',event,cost,{count:null,target:{family:m[1],tuner:true,distinctLevels:true,monster:true},variable:true,position:'defense'});
  if((m=/^draw ([1-9]) cards?$/.exec(res)))add('draw','deck','hand',event,cost,{count:+m[1],random:true});
  if((m=/^discard ([1-9]) cards?$/.exec(res)))add('discard','hand','gy',event,cost,{count:+m[1]});
  if((m=/^banish this card(?:,? (?:then )?banish (?:that target|it))?,? and if you do, return (?:it|this card|them) to the field (?:at|during) the (end phase|end of the battle phase)(?:\b.*)?$/.exec(res)))
   add('temporary-banish-return','field','field',event,cost,{via:'banished',returnWindow:m[1]});
  if((m=/^attach (1 [^.;:]{1,100}?) from your (gy|graveyard|hand|deck) to (?:this card|that target) as (?:an? )?material$/.exec(res))){const p=egPredicate(m[1]);if(p)add('attach-material',csZone(m[2]),'material',event,cost,{target:csPredicate(p)});}
  if((m=/^target (1 [^.;:]{1,100}?) in your (gy|graveyard|banishment); attach (?:it|that target) to (?:this card|that target) as material$/.exec(body))){const p=egPredicate(m[1]);if(p)add('attach-material',csZone(m[2]),'material',event,[{kind:'target-selection'}],{target:csPredicate(p)});}
 }
 if(/banish both this card from the field and that target\. return those banished monsters to the field at the end of the battle phase/.test(text))
  add('temporary-banish-return','field','field',{kind:'battle-step',actor:'self',condition:{kind:'battles-opponent-monster'}},[{kind:'target-selection',subject:'opponent-battling-monster'}],{via:'banished',returnWindow:'end of the battle phase',owner:'self-and-opponent',target:{self:true}});
 if(/target 2 cards in any gy\(s\); place 1 of them on the top of the deck, and if you do, attach the other to this card as material/.test(text)){
  const event={kind:'end-battle-phase'};add('topdeck','gy','deck-top',event,[{kind:'pay-half-lp'},{kind:'target-selection',count:2,owner:'either'}],{target:{card:true,owner:'either'}});add('attach-material','gy','material',event,[],{target:{card:true,owner:'either'},dependentOn:'topdeck',distinctTarget:true});
 }
 return rows;
}
// Operation-level parsing when a precise target predicate is not supported.
// This preserves source/destination, phase/cost boundaries and uncertainty;
// it is richer than a tag but intentionally not a deck scoring premise.
function csPartialOps(text){
 const rows=[];const add=(kind,from,to,event,cost,extra={})=>rows.push({kind,from:[from],to,event,cost,confidence:'printed-operation-unresolved-target',legalStateVerified:false,...extra});
 const zone='(gy|graveyard|hand|deck|extra deck|field|monster zone|banishment|spell & trap zone)';
 for(const sentence of csClauses(text)){
  const colon=sentence.indexOf(':'),head=colon>=0?sentence.slice(0,colon):'',body=colon>=0?sentence.slice(colon+1).trim():sentence,semi=body.indexOf(';');
  const event=csEvent(head),cost=semi>=0?csCost(body.slice(0,semi).trim()):[],res=(semi>=0?body.slice(semi+1):body).replace(/^you can /,'').trim();
  const parts=res.split(/,? (?:then|and if you do|also,?) /).filter(Boolean);
  for(const part of parts){let m;
   if((m=new RegExp('^add (.{1,140}?) from (your |the |either )?'+zone+' to (?:your|the) hand(?:,|$|\\b)').exec(part)))add('search-or-recover',csZone(m[3]),'hand',event,cost,{targetText:m[1],owner:m[2]?.trim()==='your'?'own':'unresolved'});
   else if((m=new RegExp('^special summon (.{1,130}?) from (your |the )?'+zone+'(?:,|$|\\b)').exec(part)))add('summon',csZone(m[3]),'field',event,cost,{targetText:m[1],owner:m[2]?.trim()==='your'?'own':'unresolved'});
   else if((m=/^special summon (?:this card|it|that target)(?:,|$|\b)/.exec(part)))add('summon','unknown','field',event,cost,{targetText:m[0]});
   else if((m=new RegExp('^send (.{1,140}?) from (your |the |either )?'+zone+' to (?:the |your )?(?:gy|graveyard)(?:,|$|\\b)').exec(part)))add('send',csZone(m[3]),'gy',event,cost,{targetText:m[1],owner:m[2]?.trim()==='your'?'own':'unresolved'});
   else if((m=/^send (.{1,130}?) to (?:the |your )?(?:gy|graveyard)(?:,|$|\b)/.exec(part)))add('send','unknown','gy',event,cost,{targetText:m[1]});
   else if((m=/^destroy (.{1,130})/.exec(part)))add('destroy',/on the field|you control|opponent controls/.test(m[1])?'field':'unknown','unknown',event,cost,{targetText:m[1],cause:'effect'});
   else if((m=/^negate (.{1,130})/.exec(part)))add('negate','unknown','unknown',event,cost,{targetText:m[1]});
   else if((m=new RegExp('^banish (.{1,120}?) from (your |the |either )?'+zone+'(?:,|$|\\b)').exec(part)))add('banish',csZone(m[3]),'banished',event,cost,{targetText:m[1],owner:m[2]?.trim()==='your'?'own':'unresolved'});
   else if((m=/^banish (.{1,130})/.exec(part)))add('banish','unknown','banished',event,cost,{targetText:m[1]});
   else if((m=/^return (.{1,130}?) to (?:the |your )?(hand|field|deck|extra deck)(?:,|$|\b)/.exec(part)))add('return','unknown',csZone(m[2]),event,cost,{targetText:m[1]});
   else if((m=/^attach (.{1,130}?) to (?:this card|that target) as (?:an? )?material(?:,|$|\b)/.exec(part)))add('attach-material','unknown','material',event,cost,{targetText:m[1]});
   else if((m=/^discard (.{1,100})/.exec(part)))add('discard','hand','gy',event,cost,{targetText:m[1]});
   else if((m=/^draw (.{1,80})/.exec(part)))add('draw','deck','hand',event,cost,{targetText:m[1],random:true});
   else if((m=/^(?:increase|reduce|change|make) (.{1,130}?) (?:level|levels|rank|ranks) (.{1,80})/.exec(part)))add('level-or-rank-adjust','field','field',event,cost,{targetText:m[1],adjustmentText:m[2]});
  }
 }
 return rows;
}
const metadataExtraType=type=>Boolean(type&(64|8192|8388608|67108864));
function csMaterial(card,type){
 if(type&8388608){const p=xpMaterials(card);return p?{method:'Xyz',rank:p.level,count:p.need,variable:/^\d+\+/.test(String(card.desc||'').trim()),qualifier:p.qualifier??null,status:'printed-recipe'}:{method:'Xyz',status:'unresolved'};}
 if(type&(64|8192|67108864)){const m=type&64?'Fusion':type&8192?'Synchro':'Link',slots=parseSlots(card);return slots?{method:m,status:'printed-recipe',slots:slots.map(({label,count,variable,exact})=>({label,count,variable,exact}))}:{method:m,status:'unresolved'};}
 if(type&128)return {method:'Ritual',status:'unresolved'};
 return null;
}
function cardSemantic(card){
 if(!card||typeof card!=='object')return null;
 const key=csKey(card),cached=csCache.get(card);if(cached?.key===key)return cached.value;
 const input=cached?{...card}:card,type=Number(card.data?.type)||0,text=csNorm(card.desc),kind=type&1?'monster':type&2?'spell':type&4?'trap':'unknown';
 const effect=Boolean(type&32)||kind==='spell'||kind==='trap'||Boolean(type&16777216),recipe=csMaterial(input,type),ordinary=kind==='monster'&&!effect&&!(type&16777216);
 // The material recipe is not an activation condition.
 const raw=String(card.desc||''),lines=raw.split(/\r\n|\r|\n/);
 const effectText=recipe?.status==='printed-recipe'&&lines.length>1&&metadataExtraType(type)?csNorm(lines.slice(1).join(' ')):text;
 const effectInput=effectText===text?input:{...input,desc:effectText};
 const typed=[...effectEdges(effectInput).map(csTypedEdge),...csSpecialClauses(effectInput,effectText)];
 const operations=[...new Map(typed.map(r=>[JSON.stringify(r),r])).values()];
 const partial=csPartialOps(effectText).filter(o=>!operations.some(t=>t.kind===o.kind&&t.to===o.to&&JSON.stringify(t.from)===JSON.stringify(o.from)));
 const partialOperations=[...new Map(partial.map(r=>[JSON.stringify(r),r])).values()];
 const structural=luaFactsFor(input),flags=structural?Object.entries(LUA_FLAGS).filter(([,bit])=>structural.mask&bit).map(([name])=>name):[];
 const lexical=[];for(const [name,re] of Object.entries({search:/\badd .{1,100}from (?:your |the )?deck to (?:your |the )?hand/,summon:/\bspecial summon\b/,gy:/\b(?:gy|graveyard)\b/,discard:/\bdiscard(?:ed|s)?\b/,banish:/\bbanish(?:ed|ment)?\b/,destroy:/\bdestroy(?:ed|s)?\b/,negate:/\bnegate(?:d|s)?\b/,draw:/\bdraw\b/,material:/\bmaterial(?:s)?\b/,attach:/\battach\b/,return:/\breturn\b/,level:/\blevel\b/,rank:/\brank\b/,lock:/\bcannot (?:normal |special )?summon\b/}))if(re.test(text))lexical.push(name);
 const limit=/\bonce per (turn|duel)\b/.exec(text)?.[1]||null;
 const metadata={kind,type,extra:!!(type&(64|8192|8388608|67108864)),token:!!(type&16384),normal:!!(type&16),tuner:!!(type&4096),level:kind==='monster'&&!(type&(8388608|67108864))?Number(card.level??(Number(card.data?.level)&255))||null:null,rank:type&8388608?Number(card.level)||null:null,link:type&67108864?Number(card.level)||null:null,race:card.race||null,attribute:card.attribute||null,alias:Number(card.data?.alias)||null,setcodes:Array.isArray(card.data?.setcodes)?card.data.setcodes.map(Number).filter(Number.isFinite):[]};
 const discardProviders=cardSemanticDiscardProviders(card),discardPayoffs=cardSemanticDiscardPayoffs(card);
 const status=!text||kind==='unknown'?'unknown':ordinary?(recipe?.status==='unresolved'?'partial':'metadata-only'):operations.length||discardProviders.length||discardPayoffs.length||recipe?.status==='printed-recipe'?'partial-typed':partialOperations.length?'partial-operation':structural?'structural-only':'unresolved-text';
 const roles=csUnique([...operations.flatMap(o=>o.kind==='search'||o.kind==='draw'?['access']:['summon','self-revival','create-token'].includes(o.kind)?['extend',...(o.from.includes('gy')?['recover']:[])]:o.kind==='send'||o.kind==='mill'?['setup']:o.kind==='attach-material'?['material-recycle']:[]),...(discardProviders.length?['discard-outlet']:[]),...(discardPayoffs.length?['discard-trigger']:[])]);
 const result=csDeepFreeze({schema:CS_SCHEMA,id:Number(card.id)||null,metadata,status,described:!!text,recipe,operations,partialOperations,discardProviders,discardPayoffs,roles,limit,restrictions:{summon:lexical.includes('lock'),unknown:effect},lexicalSignals:lexical,structural:structural?{source:structural.source,sourceKind:structural.sourceKind,flags,checks:structural.checks,confidence:'script-structural-not-current-legality'}:null,legalStateVerified:false,completeEffectCoverage:false});
 csCache.set(card,{key,value:result});return result;
}
function cardSemanticAudit(cards){
 const totals={schema:CS_SCHEMA,entries:0,distinct:0,metadata:0,described:0,typed:0,operationOnly:0,discardProviders:0,discardPayoffs:0,structural:0,recipes:0,unknown:0,status:{},operations:{},sources:{}};const seen=new Set();
 for(const c of cards||[]){const s=cardSemantic(c);if(!s)continue;totals.entries++;if(seen.has(s.id))continue;seen.add(s.id);totals.distinct++;if(s.metadata.kind!=='unknown')totals.metadata++;if(s.described)totals.described++;if(s.operations.length||s.discardProviders.length||s.discardPayoffs.length)totals.typed++;if(s.discardProviders.length)totals.discardProviders++;if(s.discardPayoffs.length)totals.discardPayoffs++;if(s.partialOperations.length)totals.operationOnly++;if(s.recipe?.status==='printed-recipe')totals.recipes++;if(s.status==='unknown'||s.status==='unresolved-text')totals.unknown++;if(s.structural){totals.structural++;totals.sources[s.structural.source]=(totals.sources[s.structural.source]||0)+1;}totals.status[s.status]=(totals.status[s.status]||0)+1;for(const op of new Set([...s.operations,...s.partialOperations].map(x=>x.kind)))totals.operations[op]=(totals.operations[op]||0)+1;}
 return totals;
}
function cardSemanticGyKind(card,{source='deck',cause='effect',deck=[]}={}){
 const s=cardSemantic(card);if(!s)return null;
 for(const o of s.operations){
  if(o.event.kind==='sent-to-gy'&&(o.event.source==='unknown'||o.event.source===source)&&(!o.event.effectOnly||cause==='effect')){
   if(o.kind==='create-token')return 'token-material';
   if(o.kind==='search')return 'gy-search';
   if(o.kind==='self-revival')return 'self-revival';
  }
  if(o.kind==='self-revival'&&o.event.kind==='while-in-gy'&&!o.cost.some(c=>c.kind==='unresolved-activation-cost'))return 'self-revival';
  if(o.kind==='self-revival'&&o.event.kind==='while-in-hand-or-gy'&&o.event.condition?.kind==='controlled-monsters'){
   const c=o.event.condition;const selected=deck.filter(x=>x.id!==card.id&&egMain(x)&&egRace(x)===c.race&&c.attributes.includes(egAttr(x))&&egCanSpecial(x));
   if(selected.length>=c.count)return 'self-revival';
  }
 }
 return null;
}
function cardSemanticSendCause(provider,edge){
 if(edge.kind!=='send')return 'unknown';
 const values=[];
 for(const sentence of csClauses(egText(provider)))for(const m of sentence.matchAll(/send (1 [^.;:]{1,110}?) from your deck to (?:the |your )?(?:gy|graveyard)/g)){
  const p=egPredicate(m[1]);if(!p||JSON.stringify(p)!==JSON.stringify(edge.predicate))continue;
  const semi=sentence.indexOf(';');values.push(semi>=0&&m.index<semi?'cost':'effect');
 }
 return values.length&&values.every(x=>x===values[0])?values[0]:'unknown';
}
function cardSemanticSelectedTargets(operation,provider,deck){
 if(operation?.confidence!=='printed-strict-clause'||operation.kind!=='summon'||!operation.target?.family||!operation.target.distinctLevels)return [];
 const targets=deck.filter(c=>c.id!==provider.id&&egMain(c)&&egCanSpecial(c)&&Boolean(egType(c)&4096)&&reqFamily(c,operation.target.family)&&egLevel(c)>0);
 const byLevel=new Map();for(const c of targets)if(!byLevel.has(egLevel(c)))byLevel.set(egLevel(c),c);
 return [...byLevel.values()];
}
/* Explicit discard providers and recipients. The reason is preserved: a
 * semicolon cost can trigger Fabled-style effects but never effects requiring
 * discard BY CARD EFFECT. A self-discard is not a generic hand-discard outlet. */
function csDiscardOperand(fragment){
 const m=/^discard (1|2) (cards?|"[^"]+" monsters?|[a-z -]+(?:-type)? monsters?)(?: to (?:the |your )?(?:gy|graveyard))?(?:, except "([^"]+)")?(?:$|(?=,|;| and | then ))/.exec(fragment.trim().replace(/^you can /,''));
 if(!m)return null;const p=m[2],result={count:Number(m[1]),exclude:m[3]||null};
 if(/^cards?$/.test(p))return {...result,predicate:{card:true}};
 const fam=/^"([^"]+)" monsters?$/.exec(p);if(fam)return {...result,predicate:{family:fam[1],monster:true}};
 const race=p.replace(/(?:-type)? monsters?$/,'').trim();if(RF_RACES.includes(race))return {...result,predicate:{race,monster:true}};
 return null;
}
function cardSemanticDiscardProviders(card){
 const raw=card?.desc||'',cached=csDiscardProviderCache.get(card);if(cached?.raw===raw)return cached.rows;
 const rows=[];const text=csNorm(raw);
 for(const sentence of csClauses(text)){
  const colon=sentence.indexOf(':'),head=colon>=0?sentence.slice(0,colon):'',body=colon>=0?sentence.slice(colon+1).trim():sentence,semi=body.indexOf(';');
  const event=csEvent(head),costPart=semi>=0?body.slice(0,semi).trim():'',resolution=(semi>=0?body.slice(semi+1):body).replace(/^you can /,'').trim();
  const cost=csDiscardOperand(costPart);if(cost)rows.push({...cost,event,cause:'cost',condition:event.kind});
  const both=/^each player draws ([1-9]) cards?, then each player discards (1|2) cards?$/.exec(resolution);if(both){rows.push({count:+both[2],exclude:null,predicate:{card:true},event,cause:'effect',condition:'both-draw-then-discard'});continue;}
  const effect=csDiscardOperand(resolution)||csDiscardOperand(resolution.split(', then ').at(-1));
  if(effect)rows.push({...effect,event,cause:'effect',condition:event.kind,activationCosts:csCost(costPart)});
 }
 csDiscardProviderCache.set(card,{raw,rows});return rows;
}
function cardSemanticDiscardPayoffs(card){
 const raw=card?.desc||'',cached=csDiscardPayoffCache.get(card);if(cached?.raw===raw)return cached.rows;
 const rows=[],text=csNorm(raw);
 for(const sentence of csClauses(text)){
  const m=/^(?:if|when) this card is discarded to (?:the |your )?(?:gy|graveyard)( by (?:a )?card effect)?:\s*(.+)$/.exec(sentence);if(!m)continue;
  const effect=m[2].replace(/^you can /,''),reason=!!m[1],event={kind:'discarded-to-gy',source:'hand',effectOnly:reason};
  if(/^special summon (?:this card|it)(?:[,. ]|$)/.test(effect))rows.push({kind:'self-revival',event});
  else if(/^draw [1-9] cards?(?:$|, or, if it was discarded from)/.test(effect))rows.push({kind:'draw',event});
  else if(/^target 1 [^.;]{1,100} your opponent controls; destroy (?:that target|it)(?:,|$)/.test(effect))rows.push({kind:'destroy',event,condition:'opponent-target-required'});
  else {
   const search=/^add 1 "([^"]+)" (monster|card|spell|trap|spell\/trap) from your deck to your hand(?:,|$)/.exec(effect)||/^if it was discarded from your hand to your gy by an opponent's card effect, you can target 1 monster in your opponent's gy; add 1 "([^"]+)" (monster|card|spell|trap|spell\/trap) from your deck to your hand(?:,|$)/.exec(effect);
   if(search)rows.push({kind:'search',event,family:search[1],targetClass:search[2],condition:'compatible-selected-target'});
  }
 }
 csDiscardPayoffCache.set(card,{raw,rows});return rows;
}
function csDiscardTargetFits(spec,card){
 if(spec.exclude===egName(card))return false;const p=spec.predicate;
 return (!p.monster||egMain(card))&&(!p.family||reqFamily(card,p.family))&&(!p.race||egRace(card)===p.race);
}
function cardSemanticDiscardPaths(deck,focusId=null){
 const cards=egUnique(deck),rows=[];
 for(const provider of cards){
  const t=egText(provider);if(egMain(provider)&&!egNormal(provider)&&!/from your hand|if this card is in your (?:gy|graveyard)/.test(t))continue;
  for(const spec of cardSemanticDiscardProviders(provider))for(const target of cards){
   if(focusId!=null&&provider.id!==focusId&&target.id!==focusId||target.id===provider.id||!csDiscardTargetFits(spec,target))continue;
   if(spec.count>1&&deck.filter(c=>c.id!==provider.id&&csDiscardTargetFits(spec,c)).length<spec.count)continue;
   if(spec.activationCosts?.some(c=>c.kind==='banish'&&c.from==='gy')&&!deck.some(c=>c.id!==target.id&&c.id!==provider.id&&csDiscardTargetFits(spec,c)))continue;
   for(const payoff of cardSemanticDiscardPayoffs(target)){
    if(payoff.event.effectOnly&&spec.cause!=='effect')continue;
    if(payoff.kind==='search'&&!cards.some(c=>c.id!==target.id&&reqFamily(c,payoff.family)&&(payoff.targetClass==='card'||payoff.targetClass==='monster'&&egMain(c)||payoff.targetClass==='spell'&&egType(c)&2||payoff.targetClass==='trap'&&egType(c)&4||payoff.targetClass==='spell/trap'&&egType(c)&6)))continue;
    rows.push({providerId:provider.id,targetId:target.id,cause:spec.cause,payoff:payoff.kind,condition:payoff.condition||spec.condition,conditional:true});
   }
  }
 }
 return [...new Map(rows.map(r=>[`${r.providerId}:${r.targetId}:${r.cause}:${r.payoff}`,r])).values()];
}
function cardSemanticDiscardEvidence(card,context){
 const deck=context.deckCounts.has(card.id)?context.deck:[...context.deck,card],paths=cardSemanticDiscardPaths(deck,card.id);
 return paths.length?{code:'engine-typed-discard-cycle',points:Math.min(4,2+paths.length),role:'extend',cardIds:[...new Set(paths.flatMap(p=>[p.providerId,p.targetId]).filter(id=>id!==card.id))],paths:paths.slice(0,8),premise:'Printed discard cause and a selected compatible trigger; actual hand, cost, target and timing remain conditional',conditional:true}:null;
}
