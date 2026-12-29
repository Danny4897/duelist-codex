/* Local, bounded imports: never evaluate Lua/JS, never reveal opposing deck or
 * raw replay answers, and never write any game profile. */
const REVIEW_FILE_LIMIT=5*1024*1024,REVIEW_JSON_LIMIT=20*1024*1024,REVIEW_MAX_RECORDS=120;
const REVIEW_METRICS=['turns','summons','activations','sets','draw','damage','damage_taken','lp_lost','recover','attacks'];
const reviewId=id=>Number.isSafeInteger(id)&&id>0&&id<=999999999;
const reviewDeck=(xs,max)=>Array.isArray(xs)&&xs.length<=max&&xs.every(reviewId);
const reviewNumber=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000?v:null;
const reviewSeed=v=>Number.isSafeInteger(v)&&v>=0?v:null;
const reviewString=(v,max=100)=>typeof v==='string'?v.slice(0,max):'';
const reviewSorted=xs=>[...xs].sort((a,b)=>a>b?1:a<b?-1:0);
const reviewSame=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&JSON.stringify(reviewSorted(a))===JSON.stringify(reviewSorted(b));
async function readReviewFile(file){
 if(!file?.size||file.size>REVIEW_FILE_LIMIT)throw Error('File empty or larger than 5 MiB');
 const bytes=new Uint8Array(await file.arrayBuffer());let text;
 if(bytes[0]===31&&bytes[1]===139){
  if(typeof DecompressionStream!=='function')throw Error('Compressed replays are not supported on this device');
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  let total=0;const parts=[];
  try{for(;;){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>REVIEW_JSON_LIMIT){await reader.cancel();throw Error('Expanded replay too large');}parts.push(value);}}finally{reader.releaseLock();}
  text=await new Blob(parts).text();
 }else text=new TextDecoder().decode(bytes);
 return JSON.parse(text);
}
function nativeReplayMetadata(raw,seat){
 // Only single-player files, explicitly selected own perspective. Never expose the other deck.
 if(raw?.format!=='ygo-replay'||raw.version!==1||raw.players!=='pve'||seat!==0||!Array.isArray(raw.start)||!Array.isArray(raw.responses)||raw.responses.length>200000)throw Error('Unsupported or invalid solo replay');
 const s=raw.start;
 if(s[10]!=null||!reviewDeck(s[0],200)||!s[0].length||!reviewDeck(s[1],200)||!s[1].length||!reviewDeck(s[6],30)||!reviewDeck(s[7],30)||typeof s[8]!=='string')throw Error('Invalid or non-solo replay setup');
 return {kind:'native-metadata',version:reviewString(raw.build,24),seat,main:[...s[0]],extra:[...s[6]],setup:{seed:reviewSeed(s[5]),startLP:reviewNumber(s[2]),openingDraw:reviewNumber(s[4]),masterRule:s[11]===2?2:1},ended:raw.ended===true,modded:raw.modded===true,hasCustomCards:Array.isArray(raw.randomCards)&&raw.randomCards.length>0,decisionRecordCount:raw.responses.length,evidenceKind:'metadata-only',competitiveEligible:false};
}
function chroniclesReview(raw){
 if(raw?.source!=='ygord'||raw.mod!=='run-chronicles'||raw.schemaVersion!==1||raw.kind!=='campaign-chronicles'||!Array.isArray(raw.records)||raw.records.length>REVIEW_MAX_RECORDS)throw Error('Unsupported Run Chronicles export');
 const seen=new Set(),records=[];
 for(const r of raw.records){
  const key=reviewString(r?.sourceDuelId,120);
  if(!key||seen.has(key)||r.recordType!=='duel'||r.evidenceKind!=='observed'||r.competitiveEligible!==false||!['win','loss','draw'].includes(r.outcome))continue;
  seen.add(key);
  const x=r.setup,linked=x?.duelId===key&&x.runKey===r.runKey&&x.versionAtDuel===r.versionAtDuel&&x.source==='campaign-mobile-duel-start'&&x.deck?.ordered===true&&reviewDeck(x.deck.main,200)&&x.deck.main.length>0&&reviewDeck(x.deck.extra,30)&&Array.isArray(x.relicsHeld)&&x.relicsHeld.length<=40&&x.relicsHeld.every(k=>typeof k==='string'&&k.length<=100)&&Array.isArray(x.curses)&&x.curses.length<=40&&x.curses.every(k=>typeof k==='string'&&k.length<=100);
  const metrics={};
  for(const field of REVIEW_METRICS){const n=reviewNumber(r.metrics?.[field]);if(n!=null)metrics[field]=n;}
  records.push({key,runKey:reviewString(r.runKey,160),character:reviewNumber(r.character?.id),loadout:reviewNumber(r.loadout),version:reviewString(r.versionAtDuel,24),mode:reviewString(r.mode,80),outcome:r.outcome,metrics,setup:linked?{main:[...x.deck.main],extra:[...x.deck.extra],relics:[...x.relicsHeld],curses:[...x.curses],seed:reviewSeed(x.seed),startLP:reviewNumber(x.startLP),openingDraw:reviewNumber(x.openingDraw),masterRule:reviewNumber(x.masterRule)}:null});
 }
 return {kind:'chronicles-observations',records,skipped:raw.records.length-records.length,evidenceKind:'observed-partial',competitiveEligible:false};
}
function currentReviewSetup(context){
 if(!context)return null;
 const main=[],extra=[];
 for(const id of context.deckIds||[]){const c=context.index.get(id);if(!c)return null;const t=Number(c.data?.type??c.type);if(!Number.isFinite(t))return null;(t&(0x40|0x2000|0x800000|0x4000000)?extra:main).push(id);}
 return {main,extra,relics:context.relics.map(r=>r.key),character:context.characterIndex,loadout:context.variant,version:context.gameVersion,versionVerified:context.runtimeVersionVerified,runKey:context.runRef==null?null:context.runRef+':'+context.characterIndex};
}
function reviewObservations(imported,context){
 const current=currentReviewSetup(context);if(imported?.kind!=='chronicles-observations')return {matched:[],versionUnknown:[],related:[],unlinked:[],checks:[]};
 const matched=[],versionUnknown=[],related=[],unlinked=[];
 for(const r of imported.records){
  if(!r.setup){unlinked.push(r);continue;}
  const sameDeck=!!current&&reviewSame(r.setup.main,current.main)&&reviewSame(r.setup.extra,current.extra);
  const sameContext=sameDeck&&current.runKey===r.runKey&&current.character===r.character&&current.loadout===r.loadout&&reviewSame(r.setup.relics,current.relics)&&!r.setup.curses.length;
  if(sameContext&&current.versionVerified&&current.version===r.version)matched.push(r);
  else if(sameContext&&!current.versionVerified)versionUnknown.push(r);
  else related.push({...r,sameDeck});
 }
 const checks=[];
 const losses=matched.filter(r=>r.outcome==='loss');
 if(losses.some(r=>r.metrics.summons===0))checks.push({kind:'check-opening-access',count:losses.filter(r=>r.metrics.summons===0).length,evidenceKind:'observed-partial',causal:false});
 if(losses.some(r=>r.metrics.damage_taken>0))checks.push({kind:'check-interaction-and-recovery',count:losses.filter(r=>r.metrics.damage_taken>0).length,evidenceKind:'observed-partial',causal:false});
 const slow=losses.filter(r=>r.metrics.turns>=16&&r.metrics.summons!=null&&r.metrics.attacks!=null&&r.metrics.summons<=r.metrics.turns/4&&r.metrics.attacks<=r.metrics.turns/4);
 if(slow.length)checks.push({kind:'check-pressure-and-restart',count:slow.length,evidenceKind:'observed-partial',causal:false});
 return {matched,versionUnknown,related,unlinked,checks};
}
function linkReplayToObservations(replay,imported){
 if(replay?.kind!=='native-metadata'||replay.hasCustomCards||!replay.ended||imported?.kind!=='chronicles-observations')return {status:'unlinked'};
 const a=replay.setup;
 if(!replay.version||!a||Object.values(a).some(x=>x==null))return {status:'unlinked'};
 const matches=imported.records.filter(r=>r.version===replay.version&&r.setup&&JSON.stringify(r.setup.main)===JSON.stringify(replay.main)&&JSON.stringify(r.setup.extra)===JSON.stringify(replay.extra)&&['seed','startLP','openingDraw','masterRule'].every(k=>r.setup[k]===a[k]));
 return matches.length===1?{status:'one-match',outcome:matches[0].outcome,metrics:matches[0].metrics,evidenceKind:'associated-metadata',verifiedReplay:false}:{status:matches.length?'ambiguous':'unlinked'};
}
const CHRONICLES_COMMAND='mod:run-chronicles:read';
function chroniclesAvailable(api){return typeof api?.command==='function'&&Array.isArray(api.mods)&&api.mods.some(m=>m.id==='run-chronicles'&&String(m.version)==='1.1.0');}
async function loadChroniclesReadOnly(api){
 if(!chroniclesAvailable(api))throw Error('Unsupported Chronicles version');
 const raw=await api.command(CHRONICLES_COMMAND,{});
 if(raw?.error||!Array.isArray(raw?.records)||raw.records.length>REVIEW_MAX_RECORDS)throw Error('Invalid archive');
 return chroniclesReview({source:'ygord',mod:'run-chronicles',schemaVersion:1,kind:'campaign-chronicles',records:raw.records});
}
/* Imported native trace reports retain only turn/card episodes, never raw replies.
 * No comparison to current Builder composition: trace reports lack exact setup. */
function decisionTraceReview(raw){
 if(raw?.runtime!=='0.2.71'||!Array.isArray(raw.results)||raw.results.length>100)throw Error('Unsupported native trace report');
 let windows=0,unknown=0,duels=0;const episodes=new Map();
 for(const [duelIndex,duel] of raw.results.entries()){
  if(duel.evidenceKind!=='verified-native-opportunities'||duel.competitiveEligible!==false||!Array.isArray(duel.trace)||duel.trace.length>20000)throw Error('Invalid observation trace');
  duels++;const sourceIndices=new Set();
  for(const event of duel.trace){
   if(event.kind!=='chain'||event.forced!==false||!Number.isSafeInteger(event.responseIndex)||event.responseIndex<0||sourceIndices.has(event.responseIndex))continue;
   sourceIndices.add(event.responseIndex);
   if(!Number.isSafeInteger(event.turn)||event.turn<1||event.turn>1000||!reviewDeck(event.legalCardIds,100)||!event.legalCardIds.length)continue;
   const legal=[...new Set(event.legalCardIds)];
   // One source index is one observed prompt. Repeats by turn/card become one episode.
   const chosen=reviewId(event.chosenCardId)&&legal.includes(event.chosenCardId)?event.chosenCardId:null;
   const decline=event.declined===true&&event.chosenCardId==null;
   windows++;if(!chosen&&!decline)unknown++;
   for(const id of legal){const key=duelIndex+':'+event.turn+':'+id;let row=episodes.get(key);if(!row){row={duelIndex,turn:event.turn,cardId:id,windows:0,chosen:false,declined:false,unknown:false};episodes.set(key,row);}
    row.windows++;row.chosen||=chosen===id;row.declined||=decline;row.unknown||=!chosen&&!decline;}
  }
 }
 const list=[...episodes.values()];return {kind:'decision-trace',evidenceKind:'imported-native-report',competitiveEligible:false,duels,windows,unknown,episodes:list.length,chosenEpisodes:list.filter(x=>x.chosen).length,unresolvedEpisodes:list.filter(x=>x.unknown).length,rows:list};
}
function decisionTraceExport(trace){
 if(trace?.kind!=='decision-trace')throw Error('No trace');
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.3.0',buildFlag:'release.1.3.0',kind:'decision-episode-evidence',competitiveEligible:false,evidenceKind:'imported-native-report',summary:{duels:trace.duels,windows:trace.windows,episodes:trace.episodes,chosenEpisodes:trace.chosenEpisodes,unknownWindows:trace.unknown},records:trace.rows.map(r=>({...r,causal:false})),limitations:['Imported native trace report is not replayed by Codex.','Repeated prompts grouped within duel/turn/card; neither independent trials nor optimality or resolution evidence. The report may not enumerate all responses; missing trace fields cannot establish certainty.','Exact deck/engine/mod fingerprints unavailable, no current Builder score changes.']};
}
function reviewExport(imported,context){
 // Native metadata is never forwarded as an observed result. Export only
 // aggregate diagnostics, deck composition and provenance; no raw identifiers.
 const r=reviewObservations(imported,context),current=currentReviewSetup(context);
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.3.0',buildFlag:'release.1.3.0',kind:'review-evidence',competitiveEligible:false,evidenceKind:'observed-partial',context:{deck:current?{main:reviewSorted(current.main),extra:reviewSorted(current.extra)}:null,gameVersion:current?.version||'unknown',versionVerified:!!current?.versionVerified,limitations:['Imported Chronicles partial observations; no counterfactual, no pilot attribution; active relic effects and mod fingerprints are not known.']},records:r.checks.map(x=>({...x})),sample:{sameRunCompositionAndHeldRelics:r.matched.length,sameContextUnverifiedVersion:r.versionUnknown.length,historicalOrDifferentContext:r.related.length,unlinked:r.unlinked.length}};
}
export {readReviewFile,nativeReplayMetadata,chroniclesReview,currentReviewSetup,reviewObservations,reviewExport,linkReplayToObservations,chroniclesAvailable,loadChroniclesReadOnly,decisionTraceReview,decisionTraceExport};
