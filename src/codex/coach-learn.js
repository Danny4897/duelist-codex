/* Live Coach + Learn. The same Builder graph proposes only conditional lines
 * anchored to an enabled native action for the currently visible own card.
 * Prior evidence annotates a matching action; no win-based preference or clicks. */
const coachActLabel=x=>/^(activate|attiva)(\b|$)/i.test(x||'');
const coachNormalLabel=x=>/^(normal summon|evoca normalmente|evocazione normale)(\b|$)/i.test(x||'');
const coachSummonLabel=x=>/^(normal summon|summon|special summon|evoca|evocazione speciale|evocazione normale)(\b|$)/i.test(x||'');
function coachOwnSource(view,id){
 // The actual own card must still be visible, catalog-matched and not negated.
 const sources=[...(view.hand||[]),...(view.own||[]).filter(c=>c.faceUp)].filter(c=>c.id===id);
 // Inspection gives a code, not a zone/instance. Do not borrow the
 // availability of a different physical copy with the same code.
 if(sources.length!==1||!sources[0].card||sources[0].negated)return null;
 const row=sources[0];
 return row&&view.inspectedCard?.card&&view.inspectedCard.id===id&&!view.inspectedCard.negated?row:null;
}
function coachNativeAction(view,hint=null){
 if(!view||view.turn==null||view.phase==='?'||!Array.isArray(view.hand)||!Array.isArray(view.own)||!Array.isArray(view.popChoices)||!Array.isArray(view.reactions)||view.returnToSelection||view.prompt||view.reactionPicker?.length||view.otherReactions||view.reactions.length||view.fieldTargetCount>0||view.confirmLabel||!view.popOpen)return null;
 if(view.fieldSelectedCount>0||view.enemyTurn||!view.ownTurn)return null;
 const id=view.inspectedCard?.id;if(!id||hint&&hint.cardId!==id)return null;
 const source=coachOwnSource(view,id);if(!source)return null;
 const activate=view.popChoices.find(coachActLabel),normal=view.popChoices.find(coachNormalLabel),summon=view.popChoices.find(coachSummonLabel);
 if(view.popChoices.filter(coachActLabel).length>1||view.popChoices.filter(coachSummonLabel).length>1)return null;
 // With multiple actions, associate Learn only with the action our hint actually
 // names; generic native-actions is deliberately not a decision.
 if(hint){
  if(activate&&hint.title.startsWith(activate+' · ')&&hint.kind==='offered')return {source,label:activate,event:'activate'};
  if(summon&&hint.title.startsWith(summon+' · ')&&hint.kind==='offered')return {source,label:summon,event:'summon',normal:!!normal&&summon===normal};
  return null;
 }
 if(activate&&!summon)return {source,label:activate,event:'activate'};
 if(summon&&!activate)return {source,label:summon,event:'summon',normal:!!normal&&summon===normal};
 return null;
}
function coachDeckCandidates(context,view,provider,edge){
 const hand=[...view.hand.filter(c=>c.card),...view.own.filter(c=>c.card&&c.faceUp)],visible=countIds(hand.map(c=>c.id)),deckCounts=context.deckCounts||countIds(context.deck.map(c=>c.id));
 // No deck top, hidden GY, or pile identities. Subtract visible copies only;
 // the remainder is a possible selected-deck target, not a confirmed Deck card.
 return effectTargets(provider,context.deck,edge).filter(c=>(deckCounts.get(c.id)||0)>(visible.get(c.id)||0)&&!goalConflict(context,c.id));
}
function coachHandTargets(context,view,provider,edge){
 // Unlike Deck/GY, these hand targets are explicitly visible, catalog matched.
 return effectTargets(provider,view.hand.filter(c=>c.card&&!c.negated).map(c=>c.card),edge).filter(c=>!goalConflict(context,c.id));
}
function coachGyReplaceVisible(view){return [...view.own,...view.enemy].some(c=>c.faceUp&&c.card&&!c.negated&&egGlobalBanish(c.card));}
function coachTypedLine(view,context,action){
 if(!context||!action||!Array.isArray(context.deck)||!view.ownTurn||!/^MP[12]$/.test(view.phase)||goalConflict(context,action.source.id))return null;
 const provider=action.source.card;if(!provider||effectConflict(provider,context.deck))return null;
 const row=context.getScore?.(provider.id,'deck');if(row&&evMissing(row).length)return null;
 const edges=effectEdges(provider),gyReplace=coachGyReplaceVisible(view);
 const fitsWindow=e=>{
  if(e.material||e.gyTrigger||e.battle)return false;
  if(action.event==='summon')return action.normal&&e.premise==='normal-summon'||action.normal&&/(?:when|if) this card is (?:normal or special )?summoned[^:]*:\s*(?:you can )?$/.test(e.activationClause||'');
  // Activation control may be one of several printed effects. Prefer only
  // independent activation or a typed line whose condition is already visible.
  return action.event==='activate'&&(e.premise==='activate'||e.kind==='send'&&e.independent||e.handCost&&view.hand.some(c=>c.card&&c.id!==provider.id&&egMain(c.card))||e.premise==='tribute-self'&&action.source.location==='monster'&&action.source.faceUp);
 };
 // Actual same printed typed Deck->GY link as Builder materialQuality.
 if(!gyReplace){
  const links=gySendPairs(context.deck).filter(l=>l.providerId===provider.id);
  for(const edge of edges.filter(e=>e.kind==='send'&&fitsWindow(e))){
   const targets=coachDeckCandidates(context,view,provider,edge).filter(c=>links.some(l=>l.targetId===c.id));
   const supported=targets.filter(c=>{const kind=links.find(l=>l.targetId===c.id)?.kind;
    if(kind==='token-material')return !!synchroTokenPayoff(c,context);
    if(kind==='self-revival'&&/must control a tuner|while you control a tuner/.test(egText(c)))return view.own.some(v=>v.faceUp&&v.card&&!v.negated&&Boolean(egType(v.card)&4096));
    return !!kind;
   });
   if(supported.length){
    const targets=supported.slice(0,2).map(c=>c.id),payoffs=[...new Set(gyMaterialEndpoints(links.filter(l=>targets.includes(l.targetId)),context.deck,context).filter(x=>x.selectedPayoff&&x.selectedMaterialCopies).map(x=>x.bossId))].slice(0,2);
    return {kind:'typed-deck-gy',targets,payoffs,targetScope:'selected-deck-only'};
   }
  }
 }
 for(const edge of edges.filter(e=>e.kind==='summon'&&fitsWindow(e)&&e.zone==='hand')){
  const targets=coachHandTargets(context,view,provider,edge);
  if(targets.length)return {kind:'typed-hand-extension',targets:targets.slice(0,2).map(c=>c.id),targetScope:'visible-own-hand'};
 }
 for(const edge of edges.filter(e=>['search','summon'].includes(e.kind)&&fitsWindow(e)&&e.zone==='deck')){
  const targets=coachDeckCandidates(context,view,provider,edge);if(!targets.length)continue;
  const randomMill=!gyReplace&&/send the top (?:card|[1-9] cards?) of your deck to (?:the |your )?(?:gy|graveyard)/.test(egText(provider));
  const resources=randomMill?context.deck.filter(c=>gyResourceKind(c)&&((context.deckCounts||countIds(context.deck.map(t=>t.id))).get(c.id)||0)>[...view.hand,...view.own].filter(v=>v.card&&v.id===c.id).length):[];
  return {kind:edge.kind==='search'?'typed-search':'typed-deck-extension',targets:targets.slice(0,2).map(c=>c.id),targetScope:'selected-deck-only',randomMill:!!resources.length};
 }
 // Conditional printed discard reasoning using only the currently visible
 // own hand, never an assumed opponent or GY identity. Both Builder and
 // Coach use the same cause-qualified resource graph.
 if(action.event==='activate'){
  const handIds=new Set(view.hand.filter(c=>c.card&&!c.negated).map(c=>c.id));
  const links=cardSemanticDiscardPaths(context.deck).filter(p=>p.providerId===provider.id&&handIds.has(p.targetId));
  if(links.length)return {kind:'typed-discard',targets:[...new Set(links.map(p=>p.targetId))].slice(0,3),targetScope:'visible-own-hand',discardCause:[...new Set(links.map(p=>p.cause))].join(' / ')};
 }
 // Variable-count family summon with distinct printed Material Levels.
 // Only the visible source's enabled activation is known; exact trigger and
 // remaining Deck targets are not. Show conditional composition evidence.
 if(action.event==='activate'&&action.source.location==='monster'&&action.source.faceUp){
  const semantic=cardSemantic(provider);
  for(const op of semantic.operations.filter(o=>o.kind==='summon'&&o.event.kind==='synchro-summon'&&o.target?.distinctLevels)){
   const visible=countIds([...view.hand,...view.own].filter(c=>c.card).map(c=>c.id));
   const possible=context.deck.filter(c=>(context.deckCounts.get(c.id)||0)>(visible.get(c.id)||0)&&!goalConflict(context,c.id));
   const targets=cardSemanticSelectedTargets(op,provider,possible);if(targets.length)return {kind:'typed-distinct-levels',targets:targets.slice(0,4).map(c=>c.id),targetScope:'selected-deck-only'};
  }
 }
 return null;
}
function coachLineText(line,context,it){
 const names=line.targets.map(id=>context.index.get(id)?.name||'#'+id).join(' / '),t=(a,b)=>it?a:b;
 const source=line.targetScope==='visible-own-hand'?t('Mano propria visibile','Visible own hand'):t('Bersagli possibili nella composizione selezionata (non confermati nel Deck)','Possible targets in selected composition (not confirmed in Deck)');
 const purpose={
  'typed-deck-gy':t('Setup Cimitero: il grafo del Builder collega il bersaglio al recupero o ai materiali.','GY setup: Builder graph connects the target to recovery or materials.'),
  'typed-hand-extension':t('Estensione: il grafo trova un partner già visibile.','Extension: the graph finds an already visible partner.'),
  'typed-search':t('Accesso: ricerca con requisito stampato compatibile.','Access: search with compatible printed requirements.'),
  'typed-discard':t('Scarto: se stai risolvendo questa clausola, i bersagli visibili hanno un trigger compatibile con costo/effetto.','Discard: if resolving this clause, visible partners have a trigger compatible with cost/effect.'),
  'typed-distinct-levels':t('Se stai risolvendo il trigger Synchro: possibili Tuner di famiglia con Livelli distinti.','If resolving the Synchro Summon trigger: possible family Tuners with distinct Levels.'),
  'typed-deck-extension':t('Estensione: evocazione dal Deck con requisito stampato compatibile.','Extension: Deck summon with compatible printed requirements.')
 }[line.kind];
 const bonus=line.randomMill?t(' Il mill è casuale, non puoi scegliere la carta inviata.',' The mill is random; the card sent cannot be selected.'):'';
 const payoff=line.payoffs?.length?t(' Payoff nominali selezionati (evocazione da verificare): ',' Nominal selected payoffs (summon unverified): ')+line.payoffs.map(id=>context.index.get(id)?.name||'#'+id).join(' / ')+'.':'';
 return purpose+' '+source+': '+names+'.'+bonus+payoff+' '+t('Verifica effetto scelto, costi, lock, maledizioni e bersagli effettivi nel gioco.','Check the chosen effect, costs, locks, curses and actual targets in the game.');
}
function coachLearnEvents(view,hint,context,learner,current){
 if(!learner?.prioritize||!context?.runtimeVersionVerified||!view?.ownTurn)return null;
 const action=coachNativeAction(view,hint);if(!action)return null;
 const setup=currentReviewSetup(context),deck=setup&&learnDeck({main:setup.main,extra:setup.extra,ordered:true});if(!deck||!setup.versionVerified)return null;
 // An incompatible recorded decision must not reappear through the
 // coarser event counter for the same replay. Summon events without
 // subtypes cannot distinguish a normal from a special summon.
 if(action.event==='summon')return null;
 const withDecisions=new Set((learner.records||[]).filter(r=>r.kind==='reported-decisions').map(r=>r.source));
 const reported=[];
 for(const r of learner.records||[]){
  if(withDecisions.has(r.key))continue;
  if(!['reported-native','reported-verifier'].includes(r.kind)||!r.verification?.completed||r.verification?.errors!==0||r.verification?.replayedResponses!==r.verification?.expectedResponses||r.context?.gameVersion!==setup.version||r.context?.format!=='solo-campaign'||!learnEq(r.context?.deck,deck))continue;
  let fit='incomplete';
  if(r.kind==='reported-native'){
   if(!current||r.context.modVersion!==current.modVersion||!learnEq(r.context.mods,current.mods)||!learnEq(r.context.rules,current.rules)||!learnEq(r.context.relics,current.relics)||!learnEq(r.context.curses,current.curses))continue;
   fit='compatible-context';
  }
  // Native trace reports count *declared activations* or *confirmed prior
  // summons*. They are not a recording of this exact legal action state.
  const count=(r.events||[]).filter(e=>e.cardId===action.source.id&&e.kind===action.event&&e.turn===view.turn).length;
  if(count)reported.push({fit,count});
 }
 if(!reported.length)return null;
 const complete=reported.filter(r=>r.fit==='compatible-context'),chosen=complete.length?complete:reported.filter(r=>r.fit==='incomplete');
 return {kind:action.event,scope:complete.length?'compatible-context':'incomplete-context',traces:chosen.length,events:chosen.reduce((n,r)=>n+r.count,0),evidenceKind:'external-reported-action-history',legalStateVerified:false,causal:false};
}
function coachLearnText(row,it){
 const type=row.kind==='activate'?(it?'attivazioni dichiarate':'declared activations'):(it?'evocazioni confermate':'confirmed summons');
 const scope=row.scope==='compatible-context'?(it?'contesto comparabile riportato':'reported comparable context'):(it?'contesto del replay incompleto':'incomplete replay context');
 return `Learn · ${it?'Osservazione precedente':'Prior observation'} · ${row.events} ${type} · ${row.traces} ${it?'tracce':'traces'}. ${scope}. `+(it?'Osservazione da decoder esterno, non verifica della scelta attuale o prova di una combo migliore. Nessun cambio di priorità.':'Observation from an external decoder, not verification of the present choice or evidence of a better combo. No priority change.');
}
function coachConnectedHint(view,context,lang,learner,current){
 const base=liveHint(view,context,lang),it=lang==='it';let hint=base;
 // Source/action attribution is mandatory. Never infer a native legal menu
 // from a discussion about cards, or alter a chain/selection/battle hint.
 const action=coachNativeAction(view,base)||((base.rule==='native-actions'&&base.cardId===view?.inspectedCard?.id)?coachNativeAction(view):null);
 const graph=coachTypedLine(view,context,action);
 if(graph&&action){
  const reason=coachLineText(graph,context,it),title=action.label+' · '+action.source.name;
  hint={...base,kind:'offered',rule:'native-typed-engine',title,reason,cardId:action.source.id,evidenceKind:'visible-ui-option',graphEvidenceKind:'static-hypothesis',graph};
 }
 const decision=coachDecisionEvidence(view,hint,context,learner,current);if(decision)return {...hint,learn:decision,learnText:coachDecisionText(decision,it)};
 const learn=coachLearnEvents(view,hint,context,learner,current);
 return learn?{...hint,learn,learnText:coachLearnText(learn,it)}:hint;
}

/* Recorded legal decisions from the external replay harness, not a local
 * legal oracle. Store only own visible codes, public counts and offered/chosen
 * action categories. Opposing card IDs, grave/deck contents, ordinals and raw
 * input are discarded after checking chosen membership. */
const COACH_DECISION_ACTIONS=new Set(['SELECT_IDLECMD','SELECT_CHAIN','SELECT_BATTLECMD','SELECT_SUMMON','SELECT_SPECIAL_SUMMON','SELECT_MONSTER_SET','SELECT_SPELL_SET','SELECT_POS_CHANGE','SELECT_ACTIVATE','ACTIVATE_CHAIN','DECLINE_CHAIN','TO_EP','TO_BP','TO_M2','SELECT_BATTLE']);
// Preserve action granularity at import. Do not reinterpret older rows
// where chain and idle activations or summon subtypes were collapsed.
const coachDecisionKind=x=>x==='SELECT_ACTIVATE'?'idle-activate':x==='SELECT_SUMMON'?'normal-summon':x==='SELECT_SPECIAL_SUMMON'?'special-summon':null;
function coachLiveDecisionKind(action){
 if(action.event==='activate')return 'idle-activate';
 if(action.normal)return 'normal-summon';
 return /^(special summon|evocazione speciale|evoca specialmente)\b/i.test(action.label)?'special-summon':null;
}
const coachSortIds=x=>[...x].sort((a,b)=>a-b);
function coachRecordedSnapshot(o){
 const v=o?.visible,own=v?.own,enemy=v?.opponent,turn=learnNum(o?.turn,1000),phase=LIVE_PHASES[o?.phase];
 const lp=Array.isArray(v?.lp)&&v.lp.length===2?v.lp.map(x=>learnNum(x)):null;
 const hand=learnIds(own?.hand,100);if(!turn||!phase||!lp||lp.some(x=>x==null)||!hand)return null;
 const slots=(x,includeIds=false)=>{
  if(!Array.isArray(x)||x.length>16)return null;const rows=x.filter(e=>e!==null);
  if(rows.some(e=>!learnObject(e)||typeof e.faceUp!=='boolean'||includeIds&&(!e.faceUp||!learnCard(e.cardId))))return null;
  return includeIds?coachSortIds(rows.map(e=>e.cardId)):rows.length;
 };
 // A facedown own zone is not reliably matched to the live DOM. Abstain on
 // that snapshot, not on all other decisions. Opponent hidden IDs never read.
 const monsters=slots(own.monsters,true),spells=slots(own.spells,true),enemyMonsters=slots(enemy?.monsters),enemySpells=slots(enemy?.spells);
 if(!monsters||!spells||enemyMonsters==null||enemySpells==null)return null;
 return {turn,phase,lp,hand:coachSortIds(hand),monsters,spells,enemyMonsters,enemySpells};
}
function coachVisibleSnapshot(view){
 if(!view||view.turn==null||!LIVE_PHASES||!Object.values(LIVE_PHASES).includes(view.phase)||view.hp?.own==null||view.hp?.enemy==null||view.ownHidden||view.own.some(c=>!c.faceUp||!c.card)||view.hand.some(c=>!c.card)||view.ownMonsterCount!==view.own.filter(c=>c.location==='monster').length)return null;
 return {turn:view.turn,phase:view.phase,lp:[view.hp.own,view.hp.enemy],hand:coachSortIds(view.hand.map(c=>c.id)),monsters:coachSortIds(view.own.filter(c=>c.location==='monster').map(c=>c.id)),spells:coachSortIds(view.own.filter(c=>c.location==='spell').map(c=>c.id)),enemyMonsters:view.enemyMonsters,enemySpells:view.enemyBackRow};
}
const coachDecisionIdentity=o=>o&&COACH_DECISION_ACTIONS.has(o.action)&&learnNum(o.optionOrdinal,500)!=null&&(o.cardId==null||learnCard(o.cardId))?{action:o.action,cardId:o.cardId??null,optionOrdinal:o.optionOrdinal}:null;
function coachDecisionRows(x){
 const source=learnHash(x?.sourceReplayDigest),gameVersion=learnText(x?.gameVersion,40),core=learnText(x?.core,80),expected=learnNum(x?.expectedResponses,200000),replayed=learnNum(x?.replayedResponses,200000);
 if(!source||!gameVersion||!core||x.completed!==true||!expected||replayed!==expected||!Array.isArray(x.observations)||x.observations.length>2000)return null;
 const rows=[],used=new Set();let unmatched=0;
 for(const o of x.observations){
  const index=learnNum(o.responseIndex,200000);if(index==null||index>=replayed||used.has(index)||!['SELECT_IDLECMD','SELECT_CHAIN','SELECT_BATTLECMD'].includes(o.prompt)||!Array.isArray(o.legalOptions)||o.legalOptions.length<1||o.legalOptions.length>128)return null;used.add(index);
  const options=o.legalOptions.map(coachDecisionIdentity),chosen=coachDecisionIdentity(o.chosen);if(options.some(x=>!x)||!chosen||!options.some(v=>learnEq(v,chosen))||new Set(options.map(v=>v.optionOrdinal)).size!==options.length)return null;
  const snapshot=coachRecordedSnapshot(o);
  if(!snapshot||o.prompt!=='SELECT_IDLECMD'||!/^MP[12]$/.test(snapshot.phase)){unmatched++;continue;}
  // Duplicate options on one card may be alternate effects. Collapse them to
  // the available category, so no exact effect/ordinal is inferred.
  for(const opt of options){const kind=coachDecisionKind(opt.action);if(!kind||!opt.cardId)continue;
   if(![...snapshot.hand,...snapshot.monsters,...snapshot.spells].includes(opt.cardId))continue;
   // A single prompt may expose several effects on the same card.
   if(options.filter(v=>v.cardId===opt.cardId&&coachDecisionKind(v.action)===kind).length!==1)continue;
   const key=kind+':'+opt.cardId;
   rows.push({responseIndex:index,key,cardId:opt.cardId,kind,chosen:coachDecisionKind(chosen.action)===kind&&chosen.cardId===opt.cardId,snapshot});
  }
 }
 return {source,gameVersion,core,expected,replayed,observations:x.observations.length,unmatched,rows};
}
async function coachImportDecisions(raw){
 if(!Array.isArray(raw?.records)||!raw.records.length||raw.records.length>LEARN_LIMIT)throw Error('Invalid visible decision report');
 const out=[];for(const x of raw.records){const v=coachDecisionRows(x);if(!v)throw Error('Malformed decision record or invalid chosen option');const key=await learnDigest(['reported-decisions',v.source]);out.push({key,kind:'reported-decisions',evidence:'external-recorded-decisions-not-replayed-locally',...v});}return out;
}
function coachStoredDecision(x){
 const key=learnHash(x?.key),source=learnHash(x?.source),gameVersion=learnText(x?.gameVersion,40),core=learnText(x?.core,80),expected=learnNum(x?.expected,200000),replayed=learnNum(x?.replayed,200000),observations=learnNum(x?.observations,2000),unmatched=learnNum(x?.unmatched,2000);
 if(!key||!source||!gameVersion||!core||!expected||replayed!==expected||observations==null||unmatched==null||unmatched>observations||!Array.isArray(x.rows)||x.rows.length>10000)return null;
 const rows=[],keys=new Set();for(const r of x.rows){
  const cardId=r?.cardId,kind=r?.kind,index=learnNum(r?.responseIndex,200000),v=r?.snapshot,turn=learnNum(v?.turn,1000),phase=Object.values(LIVE_PHASES).includes(v?.phase)?v.phase:null,hand=learnIds(v?.hand,100),monsters=learnIds(v?.monsters,16),spells=learnIds(v?.spells,16),enemyMonsters=learnNum(v?.enemyMonsters,16),enemySpells=learnNum(v?.enemySpells,16),lp=Array.isArray(v?.lp)&&v.lp.length===2?v.lp.map(n=>learnNum(n)):null;
  if(!learnCard(cardId)||!['activate','summon','idle-activate','normal-summon','special-summon'].includes(kind)||typeof r.chosen!=='boolean'||index==null||index>=replayed||!turn||!phase||!hand||!monsters||!spells||enemyMonsters==null||enemySpells==null||!lp||lp.some(n=>n==null)||![...hand,...monsters,...spells].includes(cardId))return null;
  const rowKey=kind+':'+cardId,uniqueKey=index+':'+rowKey;if(keys.has(uniqueKey))return null;keys.add(uniqueKey);
  rows.push({responseIndex:index,key:rowKey,cardId,kind,chosen:r.chosen,snapshot:{turn,phase,lp,hand:coachSortIds(hand),monsters:coachSortIds(monsters),spells:coachSortIds(spells),enemyMonsters,enemySpells}});
 }
 return {key,kind:'reported-decisions',evidence:'external-recorded-decisions-not-replayed-locally',source,gameVersion,core,expected,replayed,observations,unmatched,rows};
}
function coachDecisionEvidence(view,hint,context,learner,current){
 const action=coachNativeAction(view,hint),snapshot=coachVisibleSnapshot(view),setup=currentReviewSetup(context);
 if(!learner?.prioritize||!action||!snapshot||!setup?.versionVerified||!view.ownTurn)return null;
 const deck=learnDeck({main:setup.main,extra:setup.extra,ordered:true});if(!deck)return null;
 const records=learner.records||[];let matched=0,chosen=0,traces=0,complete=0;
 for(const r of records){if(r.kind!=='reported-decisions'||r.gameVersion!==setup.version)continue;
  // Sidecar alone lacks exact setup; require one matching complete trace.
  const tracesForSource=records.filter(t=>['reported-native','reported-verifier'].includes(t.kind)&&t.key===r.source&&t.context?.gameVersion===r.gameVersion&&t.context?.core===r.core&&t.context?.format==='solo-campaign'&&t.verification?.completed===true&&t.verification?.errors===0&&t.verification?.replayedResponses===r.replayed&&t.verification?.expectedResponses===r.expected&&learnEq(t.context.deck,deck));if(tracesForSource.length!==1)continue;
  const trace=tracesForSource[0];if(trace.kind==='reported-native'&&(!current||trace.context.modVersion!==current.modVersion||!learnEq(trace.context.mods,current.mods)||!learnEq(trace.context.relics,current.relics)||!learnEq(trace.context.curses,current.curses)||!learnEq(trace.context.rules,current.rules)))continue;
  const kind=coachLiveDecisionKind(action);
  if(!kind||!/^MP[12]$/.test(snapshot.phase))continue;
  const same=r.rows.filter(o=>o.cardId===action.source.id&&o.kind===kind&&learnEq(o.snapshot,snapshot));if(!same.length)continue;
  traces++;matched+=same.length;chosen+=same.filter(o=>o.chosen).length;if(trace.kind==='reported-native')complete++;
 }
 if(!matched)return null;
 return {traces,matched,chosen,scope:complete===traces?'compatible-context':'incomplete-context',evidenceKind:'external-recorded-visible-decisions',legalStateVerified:false,causal:false};
}
function coachDecisionText(row,it){return it?`Learn · Osservazione precedente · ${row.chosen}/${row.matched} scelte dello stesso tipo in ${row.traces} tracce con quadro visibile parzialmente corrispondente; ${row.scope==='compatible-context'?'contesto comparabile riportato':'contesto incompleto'}. Non è la stessa finestra legale verificata: nessuna priorità o mossa automatica.`:`Learn · Prior observation · ${row.chosen}/${row.matched} same-type choices in ${row.traces} traces with a partial visible-state match; ${row.scope==='compatible-context'?'reported comparable context':'incomplete context'}. Not the same verified legal decision window; no priority change or automatic action.`;}
