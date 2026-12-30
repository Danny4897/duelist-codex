/* Codex Learn — local, opt-in evidence and conservative paired-test advice.
 * Native metadata and Chronicle summaries are observations, never a proof of
 * legal actions or attribution. External replay reports are explicitly reported,
 * not verified by this client. No network, native save writes, or RNG changes. */
const LEARN_SCHEMA=1, LEARN_KEY='duelist-codex.learn.v1', LEARN_LIMIT=120, LEARN_CHARS=480000;
const LEARN_KINDS=new Set(['native-metadata','observed-run','observed-duel','reported-native','reported-verifier','reported-decisions']);
const LEARN_METRICS=['turns','summons','activations','attacks','damage','damageTaken','lpBefore','lpAfter','recoveries','interruptions','openingNoAccess'];
const learnObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const learnText=(x,max=80)=>typeof x==='string'&&x.length<=max&&/^[a-zA-Z0-9._:+/-]+$/.test(x)?x:null;
const learnHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)?x:null;
const learnCard=x=>Number.isSafeInteger(x)&&x>0&&x<=999999999;
const learnIds=(x,max,min=0)=>Array.isArray(x)&&x.length>=min&&x.length<=max&&x.every(learnCard)?[...x]:null;
const learnNum=(x,max=1000000000)=>Number.isSafeInteger(x)&&x>=0&&x<=max?x:null;
const learnOutcome=x=>['win','loss','draw'].includes(x)?x:null;
const learnList=(x,max=50)=>Array.isArray(x)&&x.length<=max&&x.every(s=>learnText(s,100))?[...new Set(x)].sort():null;
const learnEq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const learnMetrics=x=>Object.fromEntries(LEARN_METRICS.flatMap(k=>{const v=learnNum(x?.[k]);return v==null?[]:[[k,v]];}));
function learnMods(x){
 if(!Array.isArray(x)||x.length>40)return null;const rows=[];const seen=new Set(),orders=new Set();
 for(const row of x){const id=learnText(row?.id,100),version=learnText(row?.version,40),order=learnNum(row?.order,39);if(!id||!version||order==null||seen.has(id)||orders.has(order))return null;seen.add(id);orders.add(order);rows.push({id,version,order});}
 return rows.sort((a,b)=>a.order-b.order);
}
function learnDeck(x){const main=learnIds(x?.main,200,1),extra=learnIds(x?.extra,30);return main&&extra&&x?.ordered===true?{main,extra,ordered:true}:null;}
// Canonical rules object limited to public deck/campaign constraints. Never copy
// game internals, private context, executable strings, or unknown keys.
function learnRules(x){
 if(!learnObject(x))return null;const campaign=learnNum(x.campaign,1000000000),deck=x.deck;
 if(campaign==null||!learnObject(deck)||!learnObject(deck.cards)||Object.keys(deck).some(k=>!['cards','copies','extra','main','listed'].includes(k)))return null;
 const cards={};const entries=Object.entries(deck.cards);if(entries.length>200)return null;
 for(const [id,n] of entries.sort((a,b)=>Number(a[0])-Number(b[0]))){if(!learnCard(Number(id))||String(Number(id))!==id||learnNum(n,99)==null)return null;cards[id]=n;}
 const limits={cards};for(const k of ['copies','extra','main'])if(Object.hasOwn(deck,k)){if(deck[k]!==null&&learnNum(deck[k],200)==null)return null;limits[k]=deck[k];}
 if(deck.listed!=null){if(!learnObject(deck.listed))return null;limits.listed={};for(const k of ['forbidden','limited','semi_limited']){const n=learnNum(deck.listed[k],200);if(n==null)return null;limits.listed[k]=n;}}
 const modifiers=x.modifiers==null?null:learnModifiers(x.modifiers);if(x.modifiers!=null&&!modifiers)return null;
 return {campaign,deck:limits,...(modifiers?{modifiers}:{})};
}
function learnModifiers(x){
 if(!learnObject(x))return null;const challenge=learnNum(x.challenge,1000),bossRules=learnNum(x.bossRules),rewardRules=learnNum(x.rewardRules),cursedRelics=learnList(x.cursedRelics),duelCurses=learnList(x.duelCurses),bossCursed=learnList(x.bossCursed);
 const bossCurse=x.bossCurse===null?null:learnText(x.bossCurse,100);if(challenge==null||bossRules==null||rewardRules==null||!cursedRelics||!duelCurses||!bossCursed||x.bossCurse!==null&&!bossCurse)return null;
 return {challenge,bossRules,rewardRules,cursedRelics,duelCurses,bossCursed,bossCurse};
}
async function learnDigest(value){
 const subtle=globalThis.crypto?.subtle;if(!subtle)throw Error('Secure digest not available; import not saved');
 const hash=await subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)));return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
function learnContext(x){
 if(!learnObject(x))return null;
 const gameVersion=learnText(x.gameVersion,40),modVersion=learnText(x.modVersion,40),core=learnText(x.core,80),format=['solo-campaign','free-solo','hat'].includes(x.format)?x.format:null,pilot=['deterministic','cpu','human'].includes(x.pilot)?x.pilot:null,pilotVersion=learnText(x.pilotVersion,80),deck=learnDeck(x.deck),mods=learnMods(x.mods),relics=learnList(x.relics),curses=learnList(x.curses),rules=learnRules(x.rules);
 if(!gameVersion||!modVersion||!core||!format||!pilot||!pilotVersion||!deck||!mods||!relics||!curses||!rules)return null;
 return {gameVersion,modVersion,core,format,pilot,pilotVersion,deck,mods,relics,curses,rules};
}
function learnVerifier(x){
 if(x?.engine!=='ygord-native'||x.completed!==true||x.errors!==0||x.legalReplay!==true)return null;
 const version=learnText(x.version,80),expected=learnNum(x.expectedResponses,200000),replayed=learnNum(x.replayedResponses,200000);
 return version&&expected>0&&replayed===expected?{engine:'ygord-native',version,completed:true,errors:0,legalReplay:true,expectedResponses:expected,replayedResponses:replayed}:null;
}
function learnOwnEvents(x,deck){
 if(!Array.isArray(x)||x.length>1000)return null;const own=new Set([...deck.main,...deck.extra]),out=[],keys=new Set();
 for(const e of x){const turn=learnNum(e?.turn,1000),index=e?.responseIndex===-1?-1:learnNum(e?.responseIndex,200000),cardId=e?.cardId,kind=e?.kind;
  if(turn==null||turn===0&&(index!==-1||kind!=='draw')||index==null||!own.has(cardId)||!['summon','activate','draw','recover','interrupt'].includes(kind))return null;
  const key=[turn,index,cardId,kind].join(':');if(keys.has(key))continue;keys.add(key);out.push({turn,responseIndex:index,cardId,kind});
 }return out;
}
function learnExternalRecord(x){
 const key=learnHash(x?.sourceReplayDigest),scenario=learnHash(x?.scenarioDigest),context=learnContext(x?.context),verification=learnVerifier(x?.verifier),outcome=learnOutcome(x?.result?.outcome);
 if(!key||!scenario||!context||!verification||!outcome)return null;
 const events=learnOwnEvents(x.ownEvents||[],context.deck);if(!events||events.some(e=>e.responseIndex>=verification.replayedResponses))return null;
 return {key,kind:'reported-native',evidence:'external-report-not-replayed',context,scenario,verification,outcome,metrics:learnMetrics(x.result.metrics),events};
}
function learnVerifierRecord(x){
 const key=learnHash(x?.sourceReplayDigest),scenario=learnHash(x?.scenarioDigest),gameVersion=learnText(x?.context?.gameVersion,40),core=learnText(x?.context?.core,80),format=['solo-campaign','free-solo','hat'].includes(x?.context?.format)?x.context.format:null,deck=learnDeck(x?.context?.deck),verification=learnVerifier(x?.verifier),outcome=learnOutcome(x?.result?.outcome);
 if(!key||!scenario||!gameVersion||!core||!format||!deck||!verification||!outcome)return null;
 const events=learnOwnEvents(x.ownEvents||[],deck);if(!events||events.some(e=>e.responseIndex>=verification.replayedResponses))return null;
 return {key,kind:'reported-verifier',evidence:'external-verifier-not-replayed-locally',context:{gameVersion,core,format,deck},scenario,verification,outcome,metrics:learnMetrics(x.result.metrics),events};
}
// The two native sources intentionally sanitize independently. A run summary's
// finalDeck is not an ordered per-duel list; timeline and stats never attach to cards.
async function learnImportRecords(raw){
 if(raw?.format==='ygo-replay'){
  const x=nativeReplayMetadata(raw,0),core=learnText(raw.core,80),key=await learnDigest(['native-metadata',x.version,raw.core,raw.start,raw.responses,x.ended]);
  return [{key,kind:'native-metadata',evidence:'metadata-only',gameVersion:x.version||null,core,deck:{main:x.main,extra:x.extra,ordered:true},ended:x.ended,modded:typeof raw.modded==='boolean'?raw.modded:null,hasCustomCards:x.hasCustomCards,decisions:x.decisionRecordCount}];
 }
 if(raw?.schema==='codex-private-replay-corpus'&&raw.schemaVersion===1){
  if(!Array.isArray(raw.records)||raw.records.length<1||raw.records.length>LEARN_LIMIT)throw Error('Invalid local replay corpus');
  const records=[];for(const row of raw.records){if(!learnHash(row?.recordHash)||!learnHash(row?.sourceSha256)||row?.replay?.format!=='ygo-replay')throw Error('Invalid corpus record');
   const replay={...row.replay,modded:typeof row.replay.modded==='boolean'?row.replay.modded:typeof row.signal?.modded==='boolean'?row.signal.modded:undefined};records.push(...await learnImportRecords(replay));
  }return records;
 }
 if(raw?.kind==='codex-native-visible-decisions'&&raw.schemaVersion===LEARN_SCHEMA)return coachImportDecisions(raw);
 if(['codex-learn-native-report','codex-learn-verified-trace'].includes(raw?.kind)&&raw.schemaVersion===LEARN_SCHEMA){
  if(!Array.isArray(raw.records)||raw.records.length>LEARN_LIMIT||!raw.records.length)throw Error('Invalid report');
  const rows=raw.records.map(raw.kind==='codex-learn-verified-trace'?learnVerifierRecord:learnExternalRecord);if(rows.some(x=>!x))throw Error('Invalid complete replay report');return rows;
 }
 const chronicles=raw?.source==='ygord'&&raw?.mod==='run-chronicles'&&raw?.kind==='campaign-chronicles'&&raw?.schemaVersion===1;
 if(!chronicles||!Array.isArray(raw.records)||!raw.records.length||raw.records.length>LEARN_LIMIT)throw Error('Unsupported or invalid Learn source');
 const out=[];
 for(const r of raw.records){
  if(r?.evidenceKind!=='observed'||r.competitiveEligible!==false||!learnOutcome(r.outcome))continue;
  if(r.recordType==='run'){
   if(!Array.isArray(r.timeline)||r.timeline.length>80||!learnIds(r.finalDeck,230,1))continue;
   const version=learnText(r.provenance?.captureVersion,40),timeline=[];
   for(const t of r.timeline){if(typeof t?.won!=='boolean'||learnNum(t.duel,500)==null||learnNum(t.turns,1000)==null)continue;timeline.push({duel:t.duel,turns:t.turns,won:t.won,lpBefore:learnNum(t.lpBeforeHealing),lpAfter:learnNum(t.lpAfterHealing)});}
   if(!timeline.length)continue;
   const stable=typeof r.runKey==='string'&&r.runKey.length<=200?r.runKey:typeof r.id==='string'&&r.id.length<=200?r.id:null;
   const key=await learnDigest(['observed-run',stable,version,r.finalDeck,timeline,r.outcome]);
   out.push({key,kind:'observed-run',evidence:'observed-run-final-deck-only',gameVersion:version,outcome:r.outcome,deckCount:r.finalDeck.length,timeline,metrics:learnMetrics({summons:r.stats?.monsters_summoned,activations:r.stats?.cards_activated,attacks:r.stats?.attacks_declared,damage:r.stats?.damage_dealt,damageTaken:r.stats?.damage_taken})});
  }else if(r.recordType==='duel'){
   const x=chroniclesReview({...raw,records:[r]}).records[0];if(!x)continue;
   const key=await learnDigest(['observed-duel',x.key,x.runKey,x.version,x.setup,x.outcome]);
   out.push({key,kind:'observed-duel',evidence:'observed-partial',gameVersion:learnText(x.version,40),outcome:x.outcome,deck:x.setup?{main:x.setup.main,extra:x.setup.extra,ordered:true}:null,relics:x.setup?learnList(x.setup.relics):null,metrics:learnMetrics({...x.metrics,damageTaken:x.metrics.damage_taken})});
  }
 }
 if(!out.length)throw Error('No supported observations');return out;
}
/* Revalidate every record from persisted storage. Do not retain arbitrary fields,
 * and never promote a stored evidence label to a trust decision. */
function learnStoredRecord(x){
 const key=learnHash(x?.key),kind=x?.kind;if(!key||!LEARN_KINDS.has(kind))return null;
 if(kind==='reported-decisions')return coachStoredDecision(x);
 if(kind==='reported-verifier')return learnVerifierRecord({sourceReplayDigest:key,scenarioDigest:x.scenario,context:x.context,verifier:x.verification,result:{outcome:x.outcome,metrics:x.metrics},ownEvents:x.events});
 if(kind==='reported-native')return learnExternalRecord({sourceReplayDigest:key,scenarioDigest:x.scenario,context:x.context,verifier:x.verification,result:{outcome:x.outcome,metrics:x.metrics},ownEvents:x.events});
 const gameVersion=learnText(x.gameVersion,40),deck=x.deck==null?null:learnDeck(x.deck),outcome=learnOutcome(x.outcome),metrics=learnMetrics(x.metrics);
 if(kind==='native-metadata')return deck&&learnNum(x.decisions,200000)!=null?{key,kind,evidence:'metadata-only',gameVersion,core:learnText(x.core,80),deck,ended:x.ended===true,modded:typeof x.modded==='boolean'?x.modded:null,hasCustomCards:x.hasCustomCards===true,decisions:x.decisions}:null;
 if(!outcome)return null;
 if(kind==='observed-duel')return {key,kind,evidence:'observed-partial',gameVersion,outcome,deck,relics:learnList(x.relics),metrics};
 if(!Array.isArray(x.timeline)||x.timeline.length>80||learnNum(x.deckCount,230)==null)return null;
 const timeline=[];for(const t of x.timeline){if(typeof t?.won!=='boolean'||learnNum(t.duel,500)==null||learnNum(t.turns,1000)==null)return null;timeline.push({duel:t.duel,turns:t.turns,won:t.won,lpBefore:learnNum(t.lpBefore),lpAfter:learnNum(t.lpAfter)});}
 return timeline.length?{key,kind,evidence:'observed-run-final-deck-only',gameVersion,outcome,deckCount:x.deckCount,timeline,metrics}:null;
}
function learnStorage(){try{return globalThis.localStorage||null;}catch{return null;}}
function learnCreate(storage=learnStorage(),changed=()=>{}){
 const s={records:[],conflicts:[],persist:false,prioritize:false,storage,storageStatus:'session',revision:0,changed};
 try{const raw=storage?.getItem(LEARN_KEY);if(raw&&raw.length<=LEARN_CHARS){const x=JSON.parse(raw);if(x.schemaVersion===LEARN_SCHEMA&&x.persist===true&&Array.isArray(x.records)&&x.records.length<=LEARN_LIMIT){s.persist=true;s.prioritize=x.prioritize===true;s.storageStatus='saved';const seen=new Set();s.records=x.records.map(learnStoredRecord).filter(r=>r&&!seen.has(r.key)&&(seen.add(r.key),true));s.conflicts=(Array.isArray(x.conflicts)?x.conflicts:[]).filter(learnHash).slice(-LEARN_LIMIT);s.records=s.records.filter(r=>!s.conflicts.includes(r.key));}}}catch{s.storageStatus='unavailable';}
 return s;
}
function learnChanged(s){
 s.revision++;if(s.persist){try{if(!s.storage)throw Error('No storage');const text=JSON.stringify({schemaVersion:LEARN_SCHEMA,persist:true,prioritize:s.prioritize,records:s.records,conflicts:s.conflicts});if(text.length>LEARN_CHARS)throw Error('Evidence budget');s.storage.setItem(LEARN_KEY,text);s.storageStatus='saved';}catch{s.storageStatus='session-fallback';}}
 else{try{s.storage?.removeItem(LEARN_KEY);}catch{}s.storageStatus='session';}s.changed();
}
function learnMerge(s,rows,notify=true){
 let added=0,duplicate=0,conflict=0,evicted=0;const map=new Map(s.records.map(r=>[r.key,r])),blocked=new Set(s.conflicts);
 for(const raw of rows){const r=learnStoredRecord(raw);if(!r)continue;if(blocked.has(r.key)){conflict++;continue;}const old=map.get(r.key);if(old){if(learnEq(old,r)){duplicate++;continue;}map.delete(r.key);blocked.add(r.key);conflict++;continue;}map.set(r.key,r);added++;}
 s.records=[...map.values()];s.conflicts=[...blocked].slice(-LEARN_LIMIT);
 while(s.records.length>LEARN_LIMIT||JSON.stringify(s.records).length>LEARN_CHARS-10000){s.records.shift();evicted++;}
 if(notify)learnChanged(s);return {added,duplicate,conflict,evicted};
}
function learnPreferences(s,{persist=s.persist,prioritize=s.prioritize}={}){s.persist=persist===true;s.prioritize=prioritize===true;learnChanged(s);}
function learnClear(s){s.records=[];s.conflicts=[];s.persist=false;s.prioritize=false;learnChanged(s);}
const learnComparable=x=>x.kind==='reported-native'&&['cpu','deterministic'].includes(x.context.pilot);
function learnContextKey(x){const {deck,...context}=x;return JSON.stringify(context);}
function learnSwap(a,b){
 if(!learnEq(a.extra,b.extra)||a.main.length!==b.main.length)return null;
 let at=-1;for(let i=0;i<a.main.length;i++)if(a.main[i]!==b.main[i]){if(at>=0)return null;at=i;}
 return at>=0?{remove:a.main[at],add:b.main[at]}:null;
}
// Exact rules + ordered deck context, same scenario, same reported verifier.
// A positive result from one deck is never evidence against a different deck.
function learnComparisons(s,current){
 if(!current?.deck||!current.gameVersion||!current.modVersion||!current.mods||!current.rules||!current.relics)return [];
 const rows=s.records.filter(learnComparable).filter(r=>{const c=r.context;return c.gameVersion===current.gameVersion&&c.modVersion===current.modVersion&&c.format==='solo-campaign'&&learnEq(c.mods,current.mods)&&learnEq(c.relics,current.relics)&&learnEq(c.rules,current.rules)&&learnEq(c.curses,current.curses);});
 const groups=new Map();for(const r of rows){const key=learnContextKey(r.context)+'|'+r.verification.version;const g=groups.get(key)||[];g.push(r);groups.set(key,g);}
 const result=[];
 for(const group of groups.values()){
  const baselines=group.filter(r=>learnEq(r.context.deck,current.deck));const variants=new Map();
  for(const r of group){const swap=learnSwap(current.deck,r.context.deck);if(!swap)continue;const key=JSON.stringify(r.context.deck),old=variants.get(key)||{swap,records:[]};old.records.push(r);variants.set(key,old);}
  for(const {swap,records} of variants.values()){
   let pairs=0,better=0,worse=0,ties=0,invalid=0;
   const scenarios=new Set(baselines.map(r=>r.scenario));for(const scenario of scenarios){const a=baselines.filter(r=>r.scenario===scenario),b=records.filter(r=>r.scenario===scenario);if(!b.length)continue;
    if(a.length!==1||b.length!==1||a[0].key===b[0].key){invalid++;continue;}const val=o=>o==='win'?2:o==='draw'?1:0;const delta=val(b[0].outcome)-val(a[0].outcome);pairs++;if(delta>0)better++;else if(delta<0)worse++;else ties++;}
   if(pairs)result.push({...swap,pairs,better,worse,ties,invalid,qualified:pairs>=4&&better>=3&&worse===0&&invalid===0,evidence:'external-report-not-replayed',pilot:group[0].context.pilot,pilotVersion:group[0].context.pilotVersion,core:group[0].context.core,verifierVersion:group[0].verification.version});
  }
 }
 return result.sort((a,b)=>Number(b.qualified)-Number(a.qualified)||b.better-a.better||a.worse-b.worse||b.pairs-a.pairs||a.add-b.add);
}
function learnCurrent(context,run,api){
 const x=currentReviewSetup(context),mods=learnMods(Array.isArray(api?.mods)?api.mods.map(m=>({id:m.id,version:m.version,order:m.order})):null),modVersion=mods?.find(x=>x.id==='duelist-codex')?.version||null;
 // A campaign's pending curses are not universally exposed. Abstain rather
 // than invent an empty curse list; a caller must provide known public fields.
 const curses=learnList(run?.curses||run?.active_curses),modifiers=learnModifiers({challenge:run?.challenge_level,bossRules:run?.boss_rules,rewardRules:run?.reward_rules,cursedRelics:run?.cursed_artifacts,duelCurses:run?.duel_curses,bossCursed:run?.boss_cursed,bossCurse:run?.boss_curse}),rules=modifiers?learnRules({campaign:run?.campaign_rules,deck:run?.deck_rules,modifiers}):null;
 if(!x?.versionVerified||!mods||!modVersion||!rules||!curses)return null;
 return {deck:learnDeck({main:x.main,extra:x.extra,ordered:true}),gameVersion:x.version,modVersion,mods,relics:learnList(x.relics),curses,rules};
}
function learnPrioritize(plan,context,s,current){
 if(!s.prioritize||!current||!Array.isArray(plan?.proposals)||!plan.proposals.length||plan.trim)return plan;
 const reports=learnComparisons(s,current);const proposals=plan.proposals.map((p,i)=>({p,i,match:null}));
 for(const row of proposals){const r=row.p.remove?.cardId,a=row.p.add?.cardId;if(row.p.kind!=='swap'||row.p.section!=='main'||!r||!a||Number(context.marks?.[r])===1||Number(context.marks?.[a])===-1)continue;
  // Conflicting reported pilot/core contexts must not be cherry-picked.
  const all=reports.filter(t=>t.remove===r&&t.add===a);if(all.length&&all.every(t=>t.worse===0&&t.invalid===0))row.match=all.find(t=>t.qualified)||null;
 }
 const top=proposals[0],ranked=[...proposals].sort((a,b)=>(b.p.points||0)+(b.match?2:0)-(a.p.points||0)-(a.match?2:0)||a.i-b.i);const chosen=ranked[0];
 if(!chosen.match)return plan;
 return {...plan,proposals:ranked.map(x=>x.p),learning:{...chosen.match,changed:chosen!==top,boost:2,scope:'static-candidate-order-only',competitiveEligible:false}};
}
function learnSummary(s,current){
 const counts={nativeMetadata:0,observedRuns:0,observedDuels:0,reportedNative:0,reportedVerifier:0,reportedDecisions:0,reportedDecisionWindows:0,endedReplayMetadata:0,partialReplayMetadata:0},versions=new Map(),notes=[];
 for(const r of s.records){const k={'native-metadata':'nativeMetadata','observed-run':'observedRuns','observed-duel':'observedDuels','reported-native':'reportedNative','reported-verifier':'reportedVerifier','reported-decisions':'reportedDecisions'}[r.kind];counts[k]++;if(r.kind==='reported-decisions')counts.reportedDecisionWindows+=r.observations;if(r.kind==='native-metadata')counts[r.ended?'endedReplayMetadata':'partialReplayMetadata']++;const version=r.context?.gameVersion||r.gameVersion||'unknown';let row=versions.get(version);if(!row){row={version,nativeMetadata:0,observedRuns:0,observedDuels:0,reportedNative:0,reportedVerifier:0,reportedDecisions:0};versions.set(version,row);}row[k]++;
  if(r.kind==='observed-run'&&r.timeline.some(t=>t.turns>=12||t.lpBefore!=null&&t.lpAfter!=null&&t.lpAfter-t.lpBefore>=1000))notes.push('review-long-or-damaged-duel');
  if(r.kind==='observed-duel'&&r.outcome==='loss'&&r.metrics.summons===0)notes.push('review-opening-access');
  if(['reported-native','reported-verifier'].includes(r.kind)&&r.metrics.recoveries>0)notes.push('reported-recovery-events');
 }
 return {counts,versions:[...versions.values()],notes:[...new Set(notes)],comparisons:learnComparisons(s,current),conflicts:s.conflicts.length};
}
function learnExport(s,current,{consented=false,includeDecks=false}={}){
 if(consented!==true)throw Error('Explicit export approval needed');const summary=learnSummary(s,current);
 // No seeds, source hashes, scenario hashes, raw actions, opponent, names, run IDs,
 // times or profile identifiers. Deck lists are separately opt-in and may be unique.
 const versions=new Map();for(const row of summary.versions){const version=safeExportVersion(row.version),found=versions.get(version);if(found){for(const [k,v] of Object.entries(row))if(k!=='version'&&Number.isFinite(v))found[k]=(found[k]||0)+v;}else versions.set(version,{...row,version});}
 const result={schemaVersion:LEARN_SCHEMA,kind:'codex-learn-anonymous-summary',evidence:'observations-and-reported-comparisons',competitiveEligible:false,summary:{counts:summary.counts,versions:[...versions.values()],notes:summary.notes,conflicts:summary.conflicts},comparisons:summary.comparisons.map(t=>({...(includeDecks?{remove:t.remove,add:t.add}:{}),pairs:t.pairs,better:t.better,worse:t.worse,ties:t.ties,qualified:t.qualified,pilot:t.pilot,evidence:t.evidence})),limitations:['Not a replay or training proof; results are observations or externally supplied reports.','No automatic transmission. No claim that a card caused a result.']};
 if(includeDecks&&current?.deck)result.currentDeck={main:[...current.deck.main],extra:[...current.deck.extra]};return result;
}
function learnUI(root,session,getContext,api,redraw){
 const it=locale()==='it',s=session.learn,lang=(a,b)=>it?a:b;
 const panel=el('details','dc-deck-fold dc-learn');panel.open=!!session.learnOpen;
 panel.addEventListener('toggle',()=>{session.learnOpen=panel.open;});panel.append(el('summary','','Learn · '+lang('Evidenze','Evidence')+' ('+s.records.length+')'));
 panel.append(el('p','dc-small',lang('Locale e facoltativo. I replay grezzi danno solo metadati; Chronicles riassume risultati. I report di replay completi esterni non sono rieseguiti da Codex. Nessuna causalità o modifica automatica.','Local and optional. Raw replays yield metadata only; Chronicles summarizes results. External complete replay reports are not re-run by Codex. No causal claim or automatic edits.')));
 const current=()=>learnCurrent(getContext(),api?.state?.()?.run,api),summary=learnSummary(s,current());
 const grid=el('div','dc-lab-stats');for(const [title,count] of [[lang('Replay (metadati)','Replay metadata'),summary.counts.nativeMetadata],[lang('Run osservate','Observed runs'),summary.counts.observedRuns],[lang('Duelli osservati','Observed duels'),summary.counts.observedDuels],[lang('Report completi esterni','External paired reports'),summary.counts.reportedNative],[lang('Tracce decoder riportate','Reported decoder traces'),summary.counts.reportedVerifier],[lang('Report decisioni visibili','Visible decision reports'),summary.counts.reportedDecisions]]){const box=el('div','dc-lab-stat');box.append(el('strong','',count),el('span','',title));grid.append(box);}panel.append(grid,el('p','dc-small',lang('Replay terminati / parziali: ','Ended / partial replays: ')+summary.counts.endedReplayMetadata+' / '+summary.counts.partialReplayMetadata),el('p','dc-small',lang('Finestre decisionali riportate: ','Reported decision windows: ')+summary.counts.reportedDecisionWindows));
 const status=el('p','dc-small',session.learnStatus||'');status.setAttribute('role','status');panel.append(status);
 const row=el('div','dc-lab-import'),input=el('input');input.type='file';input.multiple=true;input.accept='.json,.json.gz,.gz,.ygoreplay,application/json,application/gzip';input.setAttribute('aria-label',lang('File Learn','Learn files'));
 const add=labButton(lang('Importa in Learn','Import to Learn'),async()=>{if(add.disabled)return;add.disabled=true;const selected=[...(input.files||[])],total={added:0,duplicate:0,conflict:0,evicted:0,failed:0,ignored:Math.max(0,selected.length-100)};try{for(const file of selected.slice(0,100)){try{const m=learnMerge(s,await learnImportRecords(await readReviewFile(file)),false);for(const k of ['added','duplicate','conflict','evicted'])total[k]+=m[k];}catch{total.failed++;}}session.learnStatus=lang('Nuovi ','New ')+total.added+' · '+lang('duplicati ','duplicates ')+total.duplicate+' · '+lang('conflitti ','conflicts ')+total.conflict+' · '+lang('esclusi ','evicted ')+total.evicted+' · '+lang('file non validi ','invalid files ')+total.failed+' · '+lang('oltre limite: ','over limit: ')+total.ignored;learnChanged(s);}finally{add.disabled=false;session.learnOpen=true;if(root.isConnected)redraw();}});row.append(input,add);
 if(chroniclesAvailable(api)){const sync=labButton(lang('Importa Run Chronicles','Import Run Chronicles'),async()=>{if(sync.disabled)return;sync.disabled=true;try{const raw=await api.command(CHRONICLES_COMMAND,{});if(raw?.error)throw Error('Archive error');const result=learnMerge(s,await learnImportRecords({source:'ygord',mod:'run-chronicles',kind:'campaign-chronicles',schemaVersion:1,records:raw?.records}));session.learnStatus=lang('Nuove osservazioni: ','New observations: ')+result.added+' · '+lang('duplicati: ','duplicates: ')+result.duplicate;}catch{session.learnStatus=lang('Archivio non importabile.','Archive could not be imported.');}finally{sync.disabled=false;session.learnOpen=true;if(root.isConnected)redraw();}});row.append(sync);}panel.append(row,el('p','dc-small',lang('Fino a 100 file per importazione (5 MiB ciascuno), oppure un corpus gzip locale.','Up to 100 files per import (5 MiB each), or a local gzip corpus.')));
 const checkbox=(label,checked,change)=>{const container=el('label','dc-small'),control=el('input');control.type='checkbox';control.checked=checked;control.addEventListener('change',()=>change(control.checked));container.append(control,document.createTextNode(' '+label));return container;};
 const update=(key,value)=>{learnPreferences(s,{[key]:value});session.learnOpen=true;redraw();};
 panel.append(checkbox(lang('Conserva evidenze su questo dispositivo','Keep evidence on this device'),s.persist,x=>update('persist',x)),el('p','dc-small',s.storageStatus==='saved'?lang('Salvato localmente.','Saved locally.'):s.storageStatus==='session-fallback'||s.storageStatus==='unavailable'?lang('Archiviazione non disponibile: solo sessione.','Storage unavailable: session only.'):lang('Solo sessione.','Session only.')));
 panel.append(checkbox(lang('Applica priorità ai test appaiati e mostra osservazioni nel Coach','Prioritize paired tests and show observations in Coach'),s.prioritize,x=>update('prioritize',x)),el('p','dc-small',lang('Solo scambi già ammessi dal Builder, con almeno 4 scenari appaiati, 3 miglioramenti e nessun peggioramento. Il report esterno non è una verifica locale.','Only already approved Builder candidates, at least 4 paired scenarios, 3 improvements and no regressions. External reports are not locally verified.')));
 if(!current())panel.append(el('p','dc-small',lang('Contesto completo non disponibile: nessun cambiamento ai consigli.','Complete context unavailable: advice unchanged.')));
 if(summary.versions.length){const d=el('details','dc-deck-fold');d.append(el('summary','',lang('Versioni separate','Separate versions')));for(const r of summary.versions)d.append(el('p','dc-small',`${r.version} · ${r.nativeMetadata} replay · ${r.observedRuns} run · ${r.observedDuels} duel · ${r.reportedNative} report · ${r.reportedVerifier} trace · ${r.reportedDecisions} decisions`));panel.append(d);}
 for(const note of summary.notes){const text={'review-long-or-damaged-duel':lang('Da verificare: turni lunghi o danni prima delle cure. Riproduci la partita per distinguere mazzo e pilotaggio.','Investigate long duels or damage before healing. Replay to separate deck and pilot.'),'review-opening-access':lang('Da verificare: sconfitta senza evocazioni registrate. Analizza accesso iniziale e interruzioni.','Investigate a loss with no recorded summons. Inspect opening access and interruptions.'),'reported-recovery-events':lang('Il report contiene recuperi dichiarati: verifica opportunità e risoluzioni nel replay.','The report claims recovery events: inspect opportunities and resolutions in the replay.')}[note];panel.append(el('p','dc-lab-note',text));}
 const here=currentReviewSetup(getContext());if(here?.versionVerified){const deck={main:here.main,extra:here.extra,ordered:true};const evidence=s.records.filter(x=>['reported-verifier','reported-native'].includes(x.kind)&&x.context.gameVersion===here.version&&learnEq(x.context.deck,deck));if(evidence.length){const d=el('details','dc-deck-fold');d.append(el('summary','',lang('Episodi propri riportati per questo mazzo','Reported own-card episodes for this deck')+' · '+evidence.length));const seen=new Map(),c=getContext();for(const item of evidence)for(const e of item.events){const key=e.cardId+':'+e.kind;const v=seen.get(key)||{cardId:e.cardId,kind:e.kind,count:0};v.count++;seen.set(key,v);}for(const v of [...seen.values()].sort((a,b)=>b.count-a.count).slice(0,12))d.append(el('p','dc-small',`${c?.index?.get(v.cardId)?.name||'#'+v.cardId} · ${{activate:lang('attivazione dichiarata','declared activation'),summon:lang('evocazione confermata','confirmed summon'),draw:lang('pescata','draw'),recover:lang('movimento dal Cimitero','movement from GY'),interrupt:lang('catena negata/disattivata','chain negated/disabled')}[v.kind]} · ${v.count}`));d.append(el('p','dc-small',lang('Questi episodi sono dichiarati dal decoder. Codex non li ha rieseguiti: frequenza non è causalità, nessuna modifica automatica.','These episodes were reported by a decoder. Codex has not replayed them: frequency is not causality and does not change the deck.')));panel.append(d);}}
 if(summary.comparisons.length){const d=el('details','dc-deck-fold');d.append(el('summary','',lang('Confronti appaiati riportati','Reported paired comparisons')));const c=getContext();for(const t of summary.comparisons.slice(0,8)){const a=c?.index?.get(t.remove)?.name||'#'+t.remove,b=c?.index?.get(t.add)?.name||'#'+t.add;d.append(el('p','dc-small',`${a} → ${b} · ${t.pairs} ${lang('coppie','pairs')} · +${t.better}/−${t.worse} · ${t.qualified?lang('verifica prioritaria','priority test'):lang('campione insufficiente o misto','sparse or mixed sample')}`));}panel.append(d);}
 const exportBox=el('details','dc-deck-fold');exportBox.append(el('summary','',lang('Contribuisci · Esporta evidenze anonimizzate','Contribute · Export anonymized evidence')),
 el('p','dc-small',lang('Copia il riepilogo solo se vuoi condividerlo. Niente nomi, ID run, date, seed, dati avversari o replay grezzi. Una lista può essere riconoscibile. Nessun caricamento: copia o salva il riepilogo localmente.','Copy the summary only if you choose to share it. No names, run IDs, dates, seeds, enemy data or raw replays. A deck list may be recognizable. No upload: copy or save the local summary.')));
 let consent=false,includeDecks=false;const area=el('textarea','dc-lab-export');area.readOnly=true;area.hidden=true;const exporter=labButton(lang('Genera riepilogo','Generate summary'),()=>{try{area.value=JSON.stringify(learnExport(s,current(),{consented:consent,includeDecks}),null,2);area.hidden=false;area.focus();area.select?.();}catch{}});exporter.disabled=true;
 exportBox.append(checkbox(lang('Voglio generare dati da condividere','I choose to generate shareable data'),false,x=>{consent=x;exporter.disabled=!x;if(!x){area.hidden=true;area.value='';}}),checkbox(lang('Includi ID delle carte del mio mazzo','Include my deck card IDs'),false,x=>{includeDecks=x;area.hidden=true;area.value='';}),exporter,area);panel.append(exportBox);
 const reset=labButton(lang('Azzera Learn','Reset Learn'),()=>{if(!session.learnConfirm){session.learnConfirm=true;reset.textContent=lang('Conferma azzeramento','Confirm reset');return;}learnClear(s);session.learnStatus=lang('Evidenze cancellate.','Evidence cleared.');session.learnConfirm=false;session.learnOpen=true;redraw();});panel.append(reset,el('p','dc-small',lang('Learn non modifica carte, reliquie, replay o salvataggi del gioco.','Learn never changes cards, relics, replays or game saves.')));root.append(panel);
}
function learnEvolutionNote(plan){
 if(!plan?.learning)return null;const t=plan.learning,it=locale()==='it';return el('p','dc-lab-note',it?`Learn · ${t.pairs} confronti appaiati riportati (+${t.better}/−${t.worse}). ${t.changed?'Priorità tra scambi già validati modificata.':'Conferma la priorità statica.'} Report esterno non rieseguito; nessuna prova di causalità.`:`Learn · ${t.pairs} reported paired comparisons (+${t.better}/−${t.worse}). ${t.changed?'Reordered existing valid candidates.':'Supports static priority.'} External report not replayed; no causal claim.`);
}
