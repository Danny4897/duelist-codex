import {liveFeedbackSummary,liveFeedbackExport} from './live-coach.js';
import {COACH_LESSONS,coachHint,coachLessonsForDeck} from './coach.js';
import {readReviewFile,nativeReplayMetadata,chroniclesReview,currentReviewSetup,reviewObservations,reviewExport,linkReplayToObservations,chroniclesAvailable,loadChroniclesReadOnly,decisionTraceReview,decisionTraceExport} from './review.js';
import {el,locale,liveGuidePanel,evolutionPanel,balancePanel} from './ui.js';
/* One workspace, separate engines. No live engine hooks: the Coach cards are
 * audited exercises, not a reconstruction of current legal options. */
const LAB_LABELS={
 it:{title:'Duelist Codex · Lab',builder:'Costruisci',coach:'Allenati',review:'Analizza',deck:'Mazzo attuale',noRun:'Nessuna run attiva. Le esercitazioni e l’import restano disponibili.',coachIntro:'Allenati su decisioni verificate nel motore. Durante una run usa il pulsante Coach sul campo.',choose:'Scegli una mossa',hint:'Mostra suggerimento',correct:'Scelta consigliata',wrong:'Rivedi questa scelta',next:'Prossimo scenario',reviewIntro:'Importa un replay YGORD (.ygoreplay), un export Run Chronicles o un report delle decisioni native (.json). I dati restano in memoria locale; nessun upload.',seat:'Prospettiva del replay (tua)',seatNone:'Seleziona il tuo lato',import:'Importa file',clear:'Svuota analisi',export:'Esporta evidenze',meta:'Metadati del replay',partial:'Cronologia osservata, parziale',noClaims:'Questi dati non provano opportunità legali, errori di pilotaggio, brick o win rate HAT.',current:'Stessa run, composizione e reliquie detenute',unknownVersion:'Stesso contesto, versione non verificata',historical:'Altri contesti o versioni',unlinked:'Senza setup associato',checks:'Da approfondire col Builder',opening:'Verifica accesso ai mostri: nessuna evocazione registrata in sconfitte.',interaction:'Verifica risposte e recupero: danni subiti in sconfitte.',pressure:'Verifica ritmo e ripartenza: duello lungo con poche evocazioni e attacchi registrati.',noChecks:'Nessuna diagnosi affidabile da questi dati. Il Builder conserva i propri suggerimenti statici.',static:'Ipotesi del Builder, da verificare in partita.',match:'Composizione attuale corrispondente',different:'Composizione attuale diversa o sconosciuta',raw:'Il replay contiene risposte registrate, non una diagnosi. Non vengono eseguiti script né mostrati i dati avversari.',error:'Import non valido o formato non supportato.',empty:'Ancora nessun file importato.',shared:'Osservazioni non cambiano automaticamente i punteggi o le carte del mazzo.',onlyPractice:'Scenario di allenamento · nessuna azione applicata al gioco',verified:'Scenari nativi 0.2.71 + AIO 3.1.0; senza reliquie.'},
 en:{title:'Duelist Codex · Lab',builder:'Build',coach:'Practice',review:'Review',deck:'Current deck',noRun:'No active run. Practice and import are still available.',coachIntro:'Practice engine-verified decisions. During a run use the Coach button on the field.',choose:'Choose an action',hint:'Show hint',correct:'Recommended choice',wrong:'Review this choice',next:'Next scenario',reviewIntro:'Import a YGORD replay (.ygoreplay), Run Chronicles export or native decision trace report (.json). Data stays in local memory; no upload.',seat:'Replay perspective (yours)',seatNone:'Select your side',import:'Import file',clear:'Clear review',export:'Export evidence',meta:'Replay metadata',partial:'Partial observed history',noClaims:'These data do not establish legal opportunities, pilot errors, bricks or HAT win rates.',current:'Same run, composition and held relics',unknownVersion:'Same context, version unverified',historical:'Other contexts or versions',unlinked:'Without linked setup',checks:'Review with Builder',opening:'Check monster access: no recorded summon in losses.',interaction:'Check interaction and recovery: damage taken in losses.',pressure:'Check tempo and recovery: long duel with few recorded summons and attacks.',noChecks:'No reliable diagnosis from these data. Builder retains its static advice.',static:'Builder hypotheses to test in play.',match:'Matches current composition',different:'Different or unknown current composition',raw:'Replay contains recorded responses, not a diagnosis. No scripts run or opponent data displayed.',error:'Invalid import or unsupported format.',empty:'No file imported yet.',shared:'Observations never automatically change scores or deck cards.',onlyPractice:'Practice scenario · no action applied to the game',verified:'Native scenarios 0.2.71 + AIO 3.1.0; no relics.'}
};
const labLabels=()=>LAB_LABELS[locale()];
function labButton(label,action){const b=el('button','dc-lab-button',label);b.type='button';b.addEventListener('click',action);return b;}
function renderCodexLab(root,getContext,session,initial='builder',api=null){
 const l=labLabels(),lang=locale(),it=lang==='it';
 root.textContent='';root.classList.add('dc-lab');
 const tabs=el('nav','dc-lab-tabs'),body=el('section','dc-lab-body');
 root.append(el('h2','dc-lab-title',l.title),tabs,body);
 const names=['builder','coach','review'];let active=names.includes(initial)?initial:'builder';
 let generation=0;
 const setTab=tab=>{active=tab;draw();};
 const draw=()=>{
  generation++;const snapshot=generation;tabs.textContent='';body.textContent='';
  for(const name of names){const b=labButton(l[name],()=>setTab(name));b.setAttribute('aria-pressed',String(name===active));tabs.append(b);}
  const c=getContext();
  if(active==='builder'){
   body.append(el('h3','',l.deck));if(!c){body.append(el('p','dc-small',l.noRun));return;}
   if(session.imported?.kind==='chronicles-observations'){const r=reviewObservations(session.imported,c);body.append(el('p','dc-lab-note',r.checks.length?l.checks+': '+r.checks.map(x=>x.kind==='check-opening-access'?l.opening:x.kind==='check-pressure-and-restart'?l.pressure:l.interaction).join(' '):l.noChecks));}
   const feedback=liveFeedbackSummary(session,c);if(feedback.total)body.append(el('p','dc-lab-note',it?feedback.total+' suggerimenti di duello consultati per questo mazzo. Apri Analizza per il feedback.':feedback.total+' duel hints viewed for this deck. Open Review for feedback.'));body.append(el('p','dc-small',l.static));for(const part of [liveGuidePanel(c),evolutionPanel(c),balancePanel(c)])if(part)body.append(part);
  }else if(active==='coach'){
   const lessons=coachLessonsForDeck(c),lesson=lessons[session.lesson%lessons.length],hint=coachHint({premises:lesson.premises,legalChoices:lesson.options.filter(option=>option.id!=='chanbara-blocked')});
   body.append(el('p','dc-small',l.coachIntro),el('p','dc-small',`${session.lesson%lessons.length+1}/${lessons.length} · ${lesson.matching>=2?(it?'Pertinente al tuo mazzo':'Relevant to your deck'):(it?'Allenamento generale':'General practice')}`),el('h3','',lesson.title[lang]),el('p','',lesson.question[lang]));
   const choices=el('div','dc-lab-choices'),feedback=el('div','dc-lab-note');feedback.setAttribute('role','status');
   for(const option of lesson.options){const b=labButton(option.label,()=>{feedback.textContent='';feedback.append(el('strong','',hint.choiceId===option.id?l.correct:l.wrong),el('p','',lesson.result[lang]));});choices.append(b);}
   body.append(choices,labButton(l.hint,()=>{feedback.textContent=lesson.result[lang];}),feedback,labButton(l.next,()=>{session.lesson=(session.lesson+1)%COACH_LESSONS.length;draw();}),el('p','dc-small',l.verified),el('p','dc-small',l.onlyPractice));
  }else{
   body.append(el('p','dc-small',l.reviewIntro));
   const row=el('div','dc-lab-import'),input=el('input');input.type='file';input.accept='.ygoreplay,.json,application/json';

   const status=el('p','dc-small');status.setAttribute('role','status');
   const importButton=labButton(l.import,async()=>{if(importButton.disabled)return;const file=input.files?.[0];if(!file){status.textContent=l.error;return;}importButton.disabled=true;
    try{const raw=await readReviewFile(file);if(snapshot!==generation||!root.isConnected)return;
     // Solo native replays record the human on engine side 0. Never expose side 1.
     if(raw?.format==='ygo-replay')session.replay=nativeReplayMetadata(raw,0);else if(raw?.runtime&&Array.isArray(raw.results))session.trace=decisionTraceReview(raw);else session.imported=chroniclesReview(raw);draw();
    }catch{status.textContent=l.error;}finally{importButton.disabled=false;input.value='';}
   });
   row.append(input,importButton);
   if(chroniclesAvailable(api)){const sync=labButton(it?'Leggi Run Chronicles':'Read Run Chronicles',async()=>{
    sync.disabled=true;try{const archive=await loadChroniclesReadOnly(api);if(snapshot===generation&&root.isConnected){session.imported=archive;draw();}}catch{status.textContent=l.error;}finally{sync.disabled=false;}
   });row.append(sync);}
   body.append(row,status);
   const feedback=liveFeedbackSummary(session,c);
   if(feedback.total){body.append(el('h3','',it?'Coach · feedback del mazzo attuale':'Coach · current deck feedback'),el('p','dc-lab-note',it?feedback.total+' consigli consultati · '+feedback.useful+' utili · '+feedback.notUseful+' non utili · '+feedback.followed+' click nativi osservati. Non sono risoluzioni verificate.':feedback.total+' hints viewed · '+feedback.useful+' helpful · '+feedback.notUseful+' not helpful · '+feedback.followed+' observed native clicks. No verified resolutions.'));const a=el('textarea','dc-lab-export');a.readOnly=true;a.hidden=true;body.append(labButton(it?'Esporta feedback Coach':'Export Coach feedback',()=>{a.value=JSON.stringify(liveFeedbackExport(session,getContext()),null,2);a.hidden=false;a.focus();a.select?.();}),a);}
   if(feedback.historical){
    body.append(el('p','dc-small',feedback.historical+(it?' consigli di altri contesti in questa sessione, separati dal mazzo attuale.':' hints in other contexts this session, separated from the current deck.')));
    const archive=el('textarea','dc-lab-export');archive.readOnly=true;archive.hidden=true;body.append(labButton(it?'Esporta tutta la sessione Coach':'Export entire Coach session',()=>{archive.value=JSON.stringify(liveFeedbackExport(session,getContext(),true),null,2);archive.hidden=false;archive.focus();archive.select?.();}),archive);
   }
   const imported=session.imported,replay=session.replay,trace=session.trace;
   if(!imported&&!replay&&!trace){body.append(el('p','dc-lab-note',l.empty));return;}
   body.append(labButton(l.clear,()=>{session.imported=null;session.replay=null;session.trace=null;draw();}));
   if(replay){
    const current=currentReviewSetup(c),same=current&&reviewSameForUi(replay.main,current.main)&&reviewSameForUi(replay.extra,current.extra);
    body.append(el('h3','',l.meta),el('p','',`v${replay.version||'?'} · Main ${replay.main.length} · Extra ${replay.extra.length} · ${replay.decisionRecordCount} ${it?'risposte registrate':'recorded responses'}`),el('p','dc-lab-note',same?l.match:l.different),el('p','dc-small',l.raw));
    const linked=linkReplayToObservations(replay,imported);
    if(linked.status==='one-match')body.append(el('p','dc-lab-note',it?'Replay associato a una sola osservazione per setup esatto. Non rieseguito.':'Replay uniquely associated to an observation by exact setup. Not replayed.'));
    else if(imported)body.append(el('p','dc-small',it?'Nessuna associazione univoca al replay.':'No unique replay association.'));
   }
   if(imported){
    const r=reviewObservations(imported,c);
    body.append(el('h3','',l.partial));
    const grid=el('div','dc-lab-stats');
    for(const [title,number] of [[l.current,r.matched.length],[l.unknownVersion,r.versionUnknown.length],[l.historical,r.related.length],[l.unlinked,r.unlinked.length]]){const card=el('div','dc-lab-stat');card.append(el('strong','',number),el('span','',title));grid.append(card);}body.append(grid);
    const detail=el('details','dc-deck-fold');detail.append(el('summary','',it?'Risultati osservati':'Observed outcomes'));
    for(const x of imported.records){const v=it?{win:'Vittoria',loss:'Sconfitta',draw:'Pareggio'}[x.outcome]:x.outcome;detail.append(el('p','dc-small',`${v} · ${x.setup?'Main '+x.setup.main.length:'?'} · ${x.metrics.turns??'?'} ${it?'turni':'turns'} · ${x.metrics.summons??'?'} ${it?'evocazioni':'summons'}`));}body.append(detail);
    body.append(el('h3','',l.checks));
    if(r.checks.length){for(const x of r.checks)body.append(el('p','dc-lab-note',`${x.count} · ${x.kind==='check-opening-access'?l.opening:x.kind==='check-pressure-and-restart'?l.pressure:l.interaction}`));body.append(labButton(l.builder,()=>setTab('builder')));}
    else body.append(el('p','dc-small',l.noChecks));
    const area=el('textarea','dc-lab-export');area.readOnly=true;area.hidden=true;area.setAttribute('aria-label',l.export);const exporter=labButton(l.export,()=>{area.value=JSON.stringify(reviewExport(imported,getContext()),null,2);area.hidden=false;area.focus();area.select?.();});body.append(exporter,area);
   }
   if(trace){
    body.append(el('h3','',it?'Decisioni riportate dal laboratorio nativo':'Reported native-lab decisions'),
     el('p','dc-lab-note',it?`${trace.windows} finestre di catena raggruppate in ${trace.episodes} episodi su ${trace.duels} duelli. Le finestre ripetute non sono prove indipendenti.`:`${trace.windows} chain windows grouped into ${trace.episodes} episodes across ${trace.duels} duels. Repeated prompts are not independent trials.`),
     el('p','dc-small',it?`${trace.chosenEpisodes} episodi con una scelta osservata; ${trace.unknown} finestre riportate senza scelta o passaggio. Le aperture non enumerate restano sconosciute. Nessun replay rieseguito da Codex, nessun errore di pilotaggio dedotto.`:`${trace.chosenEpisodes} episodes with a recorded choice; ${trace.unknown} windows reported without choice or pass. Unenumerated prompts remain unknown. Codex did not replay the file or infer pilot errors.`));
    const a=el('textarea','dc-lab-export');a.readOnly=true;a.hidden=true;a.setAttribute('aria-label',l.export);body.append(labButton(it?'Esporta episodi':'Export episodes',()=>{a.value=JSON.stringify(decisionTraceExport(trace),null,2);a.hidden=false;a.focus();a.select?.();}),a);
   }
   body.append(el('p','dc-small',l.noClaims),el('p','dc-small',l.shared));
  }
 };
 draw();
}
function reviewSameForUi(a,b){return JSON.stringify([...a].sort((x,y)=>x-y))===JSON.stringify([...b].sort((x,y)=>x-y));}
export {renderCodexLab};
