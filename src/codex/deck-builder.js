
/* Official code/deck-builder.js entry. Native edits only after explicit Accept; native marks remain authoritative. */
const REQUEST='duelist-codex:request-context:v1';

function nativeDeckView(ctx){
  if(typeof ctx?.cards!=='function'||typeof ctx?.deck!=='function')return null;
  try{
    const rows=ctx.cards(),chosen=ctx.deck(),info=ctx.run||{};
    if(!Array.isArray(rows)||!Array.isArray(chosen)||rows.some(row=>!Number.isSafeInteger(row.index)||!Number.isSafeInteger(row.type)||typeof row.desc!=='string'||typeof row.extra!=='boolean'||typeof row.inDeck!=='boolean'))return null;
    return {round:info.round,duelist:info.duelist??info.character,cards:rows.map(({index,id,name,desc,typeName,type,level,race,attribute,archetypes,extra,inDeck})=>({index,id,name,desc,typeName,type,level,race,attribute,archetypes,extra,inDeck})),selected:chosen.map(row=>row.index)};
  }catch{return null;}
}

// Native modDeckSort/modDeckFilter construct a fresh context object for each pass.
// Cache only within that pass, not across unrelated renders in one microtask.
const bridgePass=new WeakMap();
function readBridge(ctx=null,fresh=false){
  if(ctx&&!fresh&&bridgePass.has(ctx))return bridgePass.get(ctx);
  let answer=null;
  document.dispatchEvent(new CustomEvent(REQUEST,{detail:{...(ctx?{nativeView:nativeDeckView(ctx)}:{}),accept(value){answer=value;}}}));
  if(ctx)bridgePass.set(ctx,answer);
  return answer;
}
// Highlight the actual physical card (native data-pick is a pool index), not every card of that id.
function deckGuidance(context){
 const pool=context.physicalPool||[],selected=context.selectedIndices||new Set(),used=new Set(),marks=new Map();
 const guide=context.getGuide?.(),evolution=context.getEvolution?.(),proposal=guide?.atMinimum?primaryChange(evolution):null;
 const choose=(ref,isSelected,kind)=>{const id=Number(ref?.cardId);if(!Number.isSafeInteger(id)||Number(context.marks[String(id)])===(isSelected?1:-1))return false;
   const copies=Math.max(1,Number(ref?.copies)||1),indices=[];for(let i=0;i<pool.length&&indices.length<copies;i++)if(pool[i]===id&&selected.has(i)===isSelected&&!used.has(i))indices.push(i);if(indices.length!==copies)return false;for(const index of indices){used.add(index);marks.set(index,kind);}return true;};
 let accepted=null,next=null;
 if(proposal){const outs=Array.isArray(proposal.remove)?proposal.remove:proposal.remove?[proposal.remove]:[],ins=Array.isArray(proposal.add)?proposal.add:proposal.add?[proposal.add]:[];
   if([...outs.map(ref=>choose(ref,true,'remove')),...ins.map(ref=>choose(ref,false,'add'))].every(Boolean)&&marks.size)accepted=proposal;else{marks.clear();used.clear();}}
 if(!accepted&&guide?.next&&choose(guide.next,false,planExtra(context.index.get(guide.next.cardId))?'extra':'add'))next=guide.next;
 // One additional independent Extra pick while building a Main or replacing a
 // Main card. Do not mix incompatible simultaneous Extra swaps and additions.
 const extra=guide?.extraNext,extraSwap=accepted?.section==='extra'||[accepted?.add,accepted?.remove].flat().filter(Boolean).some(r=>planExtra(context.index.get(r.cardId)));
 if(extra&&!extraSwap&&extra.cardId!==next?.cardId&&!Array.from(used).some(i=>pool[i]===extra.cardId))choose(extra,false,'extra');
 return {marks,proposal:accepted,next,extra};
}
function decorateDeckCards(scroll,bridge,readOnly=false){
  if(!scroll||!bridge?.context)return;
  const context=bridge.context,guidance=deckGuidance(context),highlight=!readOnly&&bridge.options?.highlightNext!==false,showBadges=bridge.options?.showBadges!==false;
  for(const node of scroll.querySelectorAll('.cardbtn[data-preview][data-pick]')){
    const id=Number(node.dataset.preview),index=Number(node.dataset.pick);
    if(!Number.isSafeInteger(id)||id<1)continue;
    const direction=highlight&&Number.isSafeInteger(index)&&context.physicalPool?.[index]===id?guidance.marks.get(index)||'':'';
    if(node.disabled||node.hasAttribute('disabled')||node.getAttribute('aria-disabled')==='true'){node.removeAttribute('data-dc-next');}else if(node.dataset.dcNext!==direction){if(direction)node.dataset.dcNext=direction;else node.removeAttribute('data-dc-next');}
    // Remove legacy multiple-copy outlines; the exact proposed physical copies are now authoritative.
    if(node.hasAttribute('data-dc-evolution'))node.removeAttribute('data-dc-evolution');
    const r=showBadges?context.getScore(id,'deck'):null;
    const freeMain=r&&context.getGuide?.().atMinimum&&!context.selectedIndices?.has(index)&&!planExtra(context.index.get(id));
    const shown=freeMain&&direction!=='add'&&r?.recommendation==='suggested'?{...r,recommendation:'conditional'}:r;
    const wanted=shown&&shown.recommendation!=='none'&&shown.mark!==-1?shown.recommendation:'';
    const previous=node.querySelector('[data-duelist-codex-badges]');
    if(previous?.dataset.dcKind===wanted)continue;
    previous?.remove();
    if(!wanted)continue;
    const badge=badges(shown,{mark:false});badge.classList.add('dc-deck-badges');badge.dataset.dcKind=wanted;node.append(badge);
  }
}
function installDeck(db){
  const l=words(),it=locale()==='it';let observer=null;
  const sortKey='mod:duelist-codex:codex-build-guide';
  const codexSort=value=>typeof value==='string'&&value.startsWith('mod:duelist-codex:');
  let activeRender=null,lastRevision=null,redrawPending=false,expeditionMount=null,panelOpen=null,expOpen=false,compactDeckAvailable=false,compactDeckRoot=null,autoTimer=null,autoJob=null;
  document.addEventListener('duelist-codex:compact-deck:v1',event=>{if(typeof event.detail?.accept==='function')event.detail.accept(Boolean(compactDeckAvailable&&compactDeckRoot?.isConnected));});
  document.addEventListener('codex-expedition:goal-changed:v1',()=>{if(activeRender?.root.isConnected&&typeof activeRender.ctx.redraw==='function'){
    const current=activeRender;queueMicrotask(()=>{if(current===activeRender&&current.root.isConnected)current.ctx.redraw();});return;
  }if(!expeditionMount?.isConnected)return;const context=readBridge()?.context;if(!context)return;expeditionMount.replaceChildren();const panel=expeditionAdvice(context);if(panel)expeditionMount.append(panel);});
  document.addEventListener('duelist-codex:learn-changed:v1',()=>{const current=activeRender;if(current?.root.isConnected&&typeof current.ctx.redraw==='function')queueMicrotask(()=>{if(current===activeRender&&current.root.isConnected)current.ctx.redraw();});});
  const foldState=new Map(),strategyState={key:null,plans:null,chosen:null};
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&guideTooltip)hideGuideTooltip();});
  document.addEventListener('pointerdown',event=>{if(guideTooltip&&!guideTooltip.contains(event.target)&&!guideAnchor?.contains(event.target))hideGuideTooltip();});
  const sortControl=()=>document.querySelector('.draft-scroll select[data-draft-sort]');
  // Native split collection layout caches a sort with anyStatus=true, omitting selection.
  // Request one official redraw only when our actual revision changes, after its current
  // synchronous render finishes. Never move native card DOM nodes or invoke deck commands.
  const revision=c=>JSON.stringify([c.runRef,c.characterIndex,c.variant,c.round,c.planningMinimum,c.pool,c.deckIds,[...c.selectedIndices||[]].sort((a,b)=>a-b),[...c.newCardIds||[]],Object.entries(c.marks).sort(),c.relics.map(r=>r.key),c.nativeRevision]);
  function redrawPreservingScroll(root,ctx){if(!root.isConnected||typeof ctx.redraw!=='function')return;
    const selectors=['.collection-pane .deck-split-scroll','.deck-pane .deck-split-scroll','.deck-extra-pane .deck-split-scroll','.draft-card-scroll','.draft-scroll'];const positions=selectors.map(sel=>document.querySelector(sel)?.scrollTop);
    ctx.redraw();selectors.forEach((sel,i)=>{const scroller=document.querySelector(sel);if(scroller&&positions[i]!=null)scroller.scrollTop=positions[i];});
  }
  function refreshOrder(root,ctx,bridge){
    if(!bridge?.context)return;
    const key=revision(bridge.context),changed=lastRevision!==null&&lastRevision!==key;lastRevision=key;
    if(!changed||redrawPending||typeof ctx.redraw!=='function'||!codexSort(sortControl()?.value))return;
    redrawPending=true;queueMicrotask(()=>{redrawPending=false;if(root.isConnected&&codexSort(sortControl()?.value))redrawPreservingScroll(root,ctx);});
  }
  // Refresh original game affinity only after the user pauses between deck edits.
  // Never block the native editor; stale responses cannot change the active guide.
  function scheduleNative(root,ctx,bridge){
    if(!bridge.options?.nativeAuto||typeof ctx.redraw!=='function')return;
    const key=revision(bridge.context);if(autoJob?.key===key)return;
    clearTimeout(autoTimer);const job={key};autoJob=job;
    autoTimer=setTimeout(async()=>{if(autoJob!==job)return;if(!root.isConnected){autoJob=null;return;}
      let answer=null;document.dispatchEvent(new CustomEvent(NATIVE_WEIGHT_EVENT,{detail:{accept(value){answer=value;}}}));if(!answer)return;
      try{const result=await answer;if(autoJob!==job||!root.isConnected||result?.status==='stale')return;const fresh=readBridge(ctx,true)?.context;if(!fresh||revision(fresh)!==key)return;if(result?.status==='available')redrawPreservingScroll(root,ctx);else {const label=root.querySelector('.dc-native-affinity summary');if(label)label.textContent=it?'Affinità nativa YGORD · non disponibile':'Native YGORD affinity · unavailable';}}catch{}
    },400);
  }
  function renderNativeAffinity(context){
    const detail=el('details','dc-deck-fold dc-native-affinity'),summary=el('summary','',it?('Affinità nativa YGORD'+(context.nativeAffinityStatus==='available'?' · attiva':context.nativeAffinityStatus==='unavailable'?' · non disponibile':'')):('Native YGORD affinity'+(context.nativeAffinityStatus==='available'?' · active':context.nativeAffinityStatus==='unavailable'?' · unavailable':'')));
    const note=el('p','dc-small',it?'Pesi originali della collection, aggiornati dopo le modifiche: risolvono parità tra candidati già utili. Non sono probabilità di pescata né percentuali di vittoria.':'Original collection weights refresh after edits and break ties between already useful candidates. Not draw odds or win rates.');
    const body=el('div','dc-native-affinity-body'),button=el('button','dc-button',it?'Calcola':'Calculate');
    button.type='button';body.setAttribute('aria-live','polite');detail.append(summary,note,button,body);
    async function update(){
      let answer=null;document.dispatchEvent(new CustomEvent(NATIVE_WEIGHT_EVENT,{detail:{accept(value){answer=value;}}}));
      if(!answer){body.textContent=it?'Motore nativo non disponibile.':'Native engine unavailable.';return;}
      button.disabled=true;body.textContent=it?'Calcolo…':'Calculating…';const result=await answer;if(!detail.isConnected)return;button.disabled=false;
      if(result.status!=='available'){body.textContent=result.status==='stale'?(it?'Mazzo cambiato: ricalcola.':'Deck changed: recalculate.'):(it?'Motore nativo non disponibile; consigli Codex invariati.':'Native engine unavailable; Codex advice unchanged.');return;}

      const rows=rankNativeCandidates(result.rows,context,id=>context.getScore(id,'deck')).slice(0,8);
      body.replaceChildren();if(!rows.length){body.append(el('p','dc-small',it?'Nessun candidato disponibile e coerente.':'No coherent available candidate.'));return;}
      const list=el('ul','dc-native-list');
      for(const row of rows){const item=el('li','dc-native-row'),label=el('div','dc-native-card'),weight=el('strong','', '×'+row.native.weight.toFixed(2));label.append(cardDetailName(row.strategic,context),el('small','dc-small',`${row.strategic.recommendation==='suggested'?'✦':'◇'} ${it?'Priorità strategica':'Strategic priority'} ${row.priority}${row.native.related?' · '+(it?'Relazione nativa':'Native relation'):''}`));item.append(label,weight);weight.title=(it?'Peso nativo: ':'Native weight: ')+row.native.features.join(', ');list.append(item);}
      body.append(list);
    }
    button.addEventListener('click',update);
    detail.addEventListener('toggle',()=>{if(detail.open&&!body.textContent&&!detail.closest('.dc-compact-body')?.hidden)update();});
    retainFold(detail,'native-affinity');return detail;
  }
  function retainFold(element,key){
    if(!element)return;
    if(foldState.get(key)){if(typeof element.dcSetOpen==='function')element.dcSetOpen(true,false);else element.setAttribute('open','');}
    element.addEventListener('toggle',()=>foldState.set(key,element.hasAttribute('open')));
  }

  db.addTab({id:'codex-picks',label:l.filter,filter(card,ctx){const b=readBridge(ctx),c=b?.context,r=c?.getScore(card.id,'deck');if(!r)return false;if(r.mark===1)return true;const guide=c.getGuide?.();if(guide?.atMinimum&&!c.selectedIndices?.has(card.index)&&!planExtra(c.index.get(card.id))){
   const change=primaryChange(c.evolution);return [change?.add].flat().filter(Boolean).some(x=>x.cardId===card.id);
  }return r.recommendation==='suggested'||guide?.extraNext?.cardId===card.id;}});
  db.addTab({id:'codex-conditional',label:it?'◇ Codex':'◇ Codex',filter(card,ctx){const c=readBridge(ctx)?.context,r=c?.getScore(card.id,'deck');if(!r||r.mark===-1)return false;if(r.recommendation==='conditional')return true;const full=c.getGuide?.().atMinimum&&!c.selectedIndices?.has(card.index)&&!planExtra(c.index.get(card.id));return !!full&&r.recommendation==='suggested'&&!([primaryChange(c.evolution)?.add].flat().filter(Boolean).some(x=>x.cardId===card.id));}});
  db.addSort({id:'codex-build-guide',label:it?'Codex (Guida mazzo)':'Codex (Build guide)',compare(a,b,ctx){const x=readBridge(ctx)?.context;if(!x)return 0;return compareGuide(x.getScore(a.id,'deck'),x.getScore(b.id,'deck'),x)||a.id-b.id;}});
  db.addSort({id:'codex-balance',label:it?'Codex (Bilanciamento)':'Codex (Deck balance)',compare(a,b,ctx){const x=readBridge(ctx)?.context;if(!x)return 0;return compareBalance(x.getScore(a.id,'deck'),x.getScore(b.id,'deck'),x)||a.id-b.id;}});
  db.addSort({id:'codex-priority',label:it?'Codex (★ → ✦ → ◇)':'Codex (★ → ✦ → ◇)',compare(a,b,ctx){const x=readBridge(ctx)?.context;if(!x)return 0;return compareCodex(x.getScore(a.id,'deck'),x.getScore(b.id,'deck'),x)||a.id-b.id;}});
  function watchCards(scroll,root,ctx){
    if(!scroll||typeof MutationObserver==='undefined')return;
    let pending=false;const watcher=new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;if(!scroll.isConnected){watcher.disconnect();return;}const fresh=readBridge(ctx,true);if(fresh){decorateDeckCards(scroll,fresh,Boolean(ctx.readOnly));refreshOrder(root,ctx,fresh);}});});
    observer=watcher;watcher.observe(scroll,{childList:true,characterData:true,subtree:true});
  }
  // Big collections: spend a short slice per event-loop turn. Commit one
  // complete result only if this exact draft, goal and mount are still active.
  let pendingJob=null;
  function scheduleEvolution(context,root){
    if(context.evolution?.state!=='pending'&&context.evolution)return;
    if(context.balance.main<context.planningMinimum||context.pool.length-context.deckIds.length<4||typeof performance==='undefined')return;
    if(pendingJob?.context===context&&pendingJob.root===root&&pendingJob.placeholder===context.evolution)return;
    const placeholder={state:'pending',proposals:[],packages:[],checkedPairs:0};
    context.evolution=placeholder;
    const iterator=evolutionSteps(context);
    const job=pendingJob={context,root,placeholder};
    const run=()=>{
      if(pendingJob!==job||!root.isConnected||activeRender?.root!==root||context.evolution!==placeholder||readBridge()?.context!==context)return;
      const start=performance.now();
      do{
        const result=iterator.next();
        if(result.done){
          pendingJob=null;context.evolution=result.value;
          // A fresh native render can have mounted the same draft while we worked.
          // Commit only the evolution-dependent UI of the current mount.
          activeRender.evolutionReady?.();
          return;
        }
      }while(performance.now()-start<9);
      setTimeout(run,0);
    };
    setTimeout(run,0);
  }
  db.addSection({id:'codex-advice',title:'',where:'top',render:function render(root,ctx){
    observer?.disconnect();bridgePass.delete(ctx);activeRender={root,ctx};root.replaceChildren();compactDeckAvailable=false;hideGuideTooltip();const select=sortControl();
    const bridge=readBridge(ctx,true);const wrapper=root.closest('[data-mod-deck-section="mod:duelist-codex:codex-advice"]');
    const visible=bridge?.options?.deckPanelVisible!==false;if(wrapper)wrapper.hidden=!visible;else root.hidden=!visible;
    if(!bridge?.context){if(visible)root.append(el('p','dc-small',l.unavailable));return;}
    scheduleEvolution(bridge.context,root);
    refreshOrder(root,ctx,bridge);scheduleNative(root,ctx,bridge);const scroll=root.closest('.draft-scroll');
    const decorate=()=>{if(scroll)decorateDeckCards(scroll,bridge,Boolean(ctx.readOnly));};
    activeRender.evolutionReady=decorate;
    if(!visible){decorate();watchCards(scroll,root,ctx);return;}
    if(panelOpen===null)panelOpen=bridge.options?.deckPanelExpanded===true;
    let companion=false;document.dispatchEvent(new CustomEvent('codex-expedition:compact-deck:v1',{detail:{accept(value){companion=value===true;}}}));compactDeckAvailable=companion;compactDeckRoot=root;
    if(!companion)expOpen=false;
    const compact=el('div','dc-compact-header'),toggle=el('button','dc-compact-toggle'),preview=el('span','dc-compact-next'),body=el('div','dc-compact-body');
    const brand=el('span','dc-compact-brand','✦ Codex'),chevron=el('span','dc-compact-chevron');chevron.setAttribute('aria-hidden','true');brand.append(chevron);toggle.type='button';body.id='dc-compact-body';toggle.setAttribute('aria-controls',body.id);toggle.append(brand,preview);
    const expeditionButton=companion?el('button','dc-expedition-toggle','◇ Expedition'):null,expHost=companion?el('div','dc-compact-body dc-expedition-host'):null;
    if(expeditionButton){
      const goal=bridge.context.expedition?.goal;
      if(goal){
        expeditionButton.textContent='◇ '+({burn:'Burn',deckout:'Deck Out',noextra:it?'Solo Main':'Main only'}[goal]||'Expedition');
        expeditionButton.classList.add('dc-goal-on');
        expeditionButton.setAttribute('aria-label','Expedition · '+expeditionButton.textContent.slice(2));
      }
    }
    if(expHost){expHost.id='dc-expedition-body';expHost.dataset.dcExpeditionHost='';expeditionButton.type='button';expeditionButton.setAttribute('aria-controls',expHost.id);}
    const renderCompanion=()=>{if(!expHost?.isConnected)return;let accepted=false;expHost.replaceChildren();document.dispatchEvent(new CustomEvent('codex-expedition:render-deck:v1',{detail:{root:expHost,readOnly:Boolean(ctx.readOnly),accept(value){accepted=value===true;}}}));if(!accepted)expHost.append(el('p','dc-small',it?'Expedition non disponibile in questa schermata.':'Expedition unavailable here.'));};
    const updateLabel=()=>toggle.setAttribute('aria-label',
      (panelOpen?(it?'Riduci Codex':'Minimize Codex'):(it?'Espandi Codex':'Expand Codex'))+' · '+preview.textContent);
    const setPanel=which=>{panelOpen=which==='codex';expOpen=which==='expedition';body.hidden=!panelOpen;toggle.setAttribute('aria-expanded',String(panelOpen));updateLabel();chevron.textContent=panelOpen?'▴':'▾';if(expHost){expHost.hidden=!expOpen;expeditionButton.setAttribute('aria-expanded',String(expOpen));if(expOpen)renderCompanion();}hideGuideTooltip();};
    const updatePreview=()=>{
      preview.replaceChildren();
      const plan=bridge.context.getGuide?.(),change=deckGuidance(bridge.context).proposal;
      if(bridge.context.evolution?.state==='pending'&&!plan?.extraNext){preview.append(el('span','dc-compact-label',it?'Confronto carte…':'Comparing cards…'));}
      else if(change){
        const entering=[change.add].flat().filter(Boolean),leaving=[change.remove].flat().filter(Boolean),card=entering[0]||leaving[0];
        if(card){
          const action=el('span','dc-compact-action');
          const names=cards=>cards.map(c=>c.name).join(' + ');
          if(leaving.length)action.append(el('span','dc-compact-card',(entering.length?'':'− ')+names(leaving)));
          if(entering.length)action.append(el('span','dc-compact-card',(leaving.length?'→ ':'+ ')+names(entering)));
          action.title=action.textContent;
          preview.append(action);
          if(Math.max(entering.length,leaving.length)>1)preview.append(el('span','dc-compact-count','×'+Math.max(entering.length,leaving.length)));
        }
      }else if(plan?.next||plan?.extraNext){const next=plan.next||plan.extraNext;const photo=compactCardPhoto(next.cardId,next.name);if(photo)preview.append(photo);const name=el('span','dc-compact-card',(next.stage==='temporary-slot'?'◇ ':planExtra(bridge.context.index.get(next.cardId))?'✦ Extra · ':'')+next.name);name.title=next.name;preview.append(name,el('span','dc-compact-count',`${next.selected}/${next.target}`));}else {const evolution=plan?.atMinimum?bridge.context.getEvolution?.():null;const hasUpgrade=Boolean(primaryChange(evolution));preview.append(el('span','dc-compact-label',hasUpgrade?(it?'Miglioria pronta':'Upgrade available'):plan?.atMinimum?(plan.extraStatus==='no-verified-materials'?(it?'Minimo raggiunto · Extra da verificare':'Minimum reached · Extra needs review'):(it?'Minimo raggiunto · nessuna miglioria verificata':'Minimum reached · no verified upgrade')):(it?'Mancano '+Math.max(1,(plan?.mainMinimum||20)-(plan?.mainCount||0))+' carte Main':'Need '+Math.max(1,(plan?.mainMinimum||20)-(plan?.mainCount||0))+' Main cards')));}
      if(plan?.extraNext&&plan.next?.cardId!==plan.extraNext.cardId&&(change||plan.next)){const extra=el('span','dc-extra-next','✦ Extra · '+plan.extraNext.name);extra.title='Extra · '+plan.extraNext.name;preview.append(extra);}
    };
    updatePreview();
    compact.append(toggle);if(expeditionButton)compact.append(expeditionButton);root.append(compact,body);if(expHost)root.append(expHost);
    toggle.addEventListener('click',()=>setPanel(panelOpen?'none':'codex'));if(expeditionButton)expeditionButton.addEventListener('click',()=>setPanel(expOpen?'none':'expedition'));setPanel(expOpen?'expedition':panelOpen?'codex':'none');
    // Secondary actions are inside the expanded Codex surface. The standard native Sort menu also stays available.
    const tools=el('div','dc-editor-tools');if(bridge.options?.coachLab!==false){const lab=el('button','dc-editor-lab','Lab');lab.type='button';lab.addEventListener('click',()=>document.dispatchEvent(new CustomEvent(COACH_OPEN)));tools.append(lab);}if(tools.childElementCount)body.append(tools);
    const context=bridge.context,order=select?.value===sortKey?(a,b)=>compareGuide(a,b,context):select?.value==='mod:duelist-codex:codex-balance'?(a,b)=>compareBalance(a,b,context):(a,b)=>compareCodex(a,b,context),rows=unique(ctx.cards().map(c=>c.id)).map(id=>context.getScore(id,'deck')).filter(Boolean).filter(r=>r.owned>r.inDeck||r.mark===1).sort(order);
    const detail=el('details','dc-deck-fold'),total=rows.filter(r=>r.recommendation==='suggested').length;
    detail.append(el('summary','',`★ ${rows.filter(r=>r.mark===1).length} · ✦ ${total} — ${l.deck}`));
    const panel=advicePanel(context,rows,[],'deck');detail.append(el('p','dc-small',it?'Guida mazzo: prossima carta, ✦ per priorità, ◇, neutre, ✕. La modalità ★ mette prima i preferiti manuali. Mazzo e filtri invariati.':'Build guide: next card, ✦ by priority, ◇, neutral, ✕. The ★ sort puts manual favorites first. Deck and filters stay unchanged.'));detail.append(panel);
    const health=balancePanel(context),guide=liveGuidePanel(context);
    retainFold(guide,'guide');retainFold(health,'health');retainFold(detail,'advice');
    // Reserve the grid cell so the guide stays in the same column on desktop.
    const slot=el('div','dc-small',it?'Confronto carte…':'Comparing cards…');
    body.append(slot);
    if(guide)body.append(guide);
    const showEvolution=()=>{
      const evolution=evolutionPanel(context,ctx),quick=quickEvolutionPanel(context,ctx);
      retainFold(evolution,'evolution');
      if(quick)body.prepend(quick);
      if(evolution)slot.replaceWith(evolution);else slot.remove();
    };
    if(context.evolution?.state!=='pending')showEvolution();
    else activeRender.evolutionReady=()=>{
      // Preserve the actual controls, the pinned detail and its scroll position.
      const anchor=guideAnchor||document.activeElement;
      const tracked=anchor&&body.contains(anchor)?anchor:guide?.hasAttribute('open')?guide:null;
      const top=tracked?.getBoundingClientRect?.().top;
      updatePreview();
      updateLabel();
      showEvolution();
      if(select?.value===sortKey){
        rows.sort(order);
        const list=panel.querySelector('.dc-list');
        if(list)list.replaceChildren(...rows.filter(r=>r.recommendation!=='none'||r.mark!==0).slice(0,20).map(r=>cardRow(r,context)));
      }
      decorate();
      if(top!=null)body.scrollTop+=tracked.getBoundingClientRect().top-top;
    };
    expeditionMount=null;if(!companion){expeditionMount=el('div','dc-expedition-mount');const expedition=expeditionAdvice(context);if(expedition)expeditionMount.append(expedition);body.append(expeditionMount);}body.append(strategyView(context,ctx,strategyState));body.append(renderNativeAffinity(context));if(health)body.append(health);body.append(detail);
    bindExport(panel,()=>makeExport(context,rows,{mods:bridge.mods,scope:'deck'}));
    decorate();watchCards(scroll,root,ctx);
  }});
}
export default installDeck;
