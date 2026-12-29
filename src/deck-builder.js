/* Official code/deck-builder.js entry. Native edits only after explicit Accept; native marks remain authoritative. */
const REQUEST='duelist-codex:request-context:v1';
// Native modDeckSort/modDeckFilter construct a fresh context object for each pass.
// Cache only within that pass, not across unrelated renders in one microtask.
const bridgePass=new WeakMap();
function readBridge(ctx=null){
  if(ctx&&bridgePass.has(ctx))return bridgePass.get(ctx);
  let answer=null;
  document.dispatchEvent(new CustomEvent(REQUEST,{detail:{accept(value){answer=value;}}}));
  if(ctx)bridgePass.set(ctx,answer);
  return answer;
}
function decorateDeckCards(scroll,bridge){
  if(!scroll||!bridge?.context||bridge.options?.showBadges===false)return;
  const context=bridge.context;
  const evolution=context.getEvolution?.(),proposal=evolution?.proposals?.[0],packageChoice=evolution?.packages?.[0];
  for(const node of scroll.querySelectorAll('.cardbtn[data-preview][data-pick]')){
    const id=Number(node.dataset.preview);
    if(!Number.isInteger(id)||id<1)continue;
    const collection=Boolean(node.closest('.collection-pane'))||!node.closest('.deck-pane,.deck-extra-pane')&&!node.classList.contains('selected')&&node.getAttribute('aria-pressed')!=='true';
    const direction=(packageChoice?packageChoice.add.some(c=>c.cardId===id):proposal?.add?.cardId===id)&&collection?'in':(packageChoice?packageChoice.remove.some(c=>c.cardId===id):proposal?.remove?.cardId===id)&&!collection?'out':'';
    if(node.dataset.dcEvolution!==direction){if(direction)node.dataset.dcEvolution=direction;else node.removeAttribute('data-dc-evolution');}
    const r=context.getScore(id,'deck');
    const wanted=r&&r.recommendation!=='none'&&r.mark!==-1?r.recommendation:'';
    const previous=node.querySelector('[data-duelist-codex-badges]');
    if(previous?.dataset.dcKind===wanted)continue;
    previous?.remove();
    if(!wanted)continue;
    // Native ★ / ✕ control at top-left stays interactive. Add ONLY our distinct marker to top-right.
    const badge=badges(r,{mark:false});badge.classList.add('dc-deck-badges');badge.dataset.dcKind=wanted;node.append(badge);
  }
}
function installDeck(db){
  const l=words(),it=locale()==='it';let observer=null,lastNativeSort=null;
  const sortKey='mod:duelist-codex:codex-build-guide';
  const codexSort=value=>typeof value==='string'&&value.startsWith('mod:duelist-codex:');
  let lastRevision=null,redrawPending=false;
  const foldState=new Map(),strategyState={key:null,plans:null,chosen:null};
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&guideTooltip)hideGuideTooltip();});
  document.addEventListener('pointerdown',event=>{if(guideTooltip&&!guideTooltip.contains(event.target)&&!guideAnchor?.contains(event.target))hideGuideTooltip();});
  const sortControl=()=>document.querySelector('.draft-scroll select[data-draft-sort]');
  // Native split collection layout caches a sort with anyStatus=true, omitting selection.
  // Request one official redraw only when our actual revision changes, after its current
  // synchronous render finishes. Never move native card DOM nodes or invoke deck commands.
  const revision=c=>JSON.stringify([c.runRef,c.characterIndex,c.variant,c.round,c.planningMinimum,c.pool,c.deckIds,[...c.newCardIds||[]],Object.entries(c.marks).sort(),c.relics.map(r=>r.key)]);
  function refreshOrder(root,ctx,bridge){
    if(!bridge?.context)return;
    const key=revision(bridge.context),changed=lastRevision!==null&&lastRevision!==key;lastRevision=key;
    if(!changed||redrawPending||typeof ctx.redraw!=='function'||!codexSort(sortControl()?.value))return;
    redrawPending=true;queueMicrotask(()=>{
      redrawPending=false;
      if(!root.isConnected||!codexSort(sortControl()?.value))return;
      const selectors=['.collection-pane .deck-split-scroll','.deck-pane .deck-split-scroll','.deck-extra-pane .deck-split-scroll','.draft-card-scroll','.draft-scroll'];
      const positions=selectors.map(sel=>document.querySelector(sel)?.scrollTop);
      ctx.redraw();
      selectors.forEach((sel,i)=>{const scroller=document.querySelector(sel);if(scroller&&positions[i]!=null)scroller.scrollTop=positions[i];});
    });
  }
  function retainFold(element,key){
    if(!element)return;
    if(foldState.get(key))element.setAttribute('open','');
    element.addEventListener('toggle',()=>foldState.set(key,element.hasAttribute('open')));
  }
  function toggleSort(ctx){const select=sortControl();if(!select)return ctx.toast?.(it?'Ordinamento non disponibile in questa schermata.':'Sort unavailable on this screen.');const options=[...select.querySelectorAll('option')];if(!options.some(o=>o.value===sortKey))return ctx.toast?.(it?'Scegli Codex nel menu Ordinamento.':'Choose Codex in the Sort menu.');if(select.value===sortKey){if(lastNativeSort&&options.some(o=>o.value===lastNativeSort)){select.value=lastNativeSort;select.dispatchEvent(new Event('change',{bubbles:true}));}else ctx.toast?.(it?'Scegli l’ordinamento precedente dal menu.':'Choose your previous order in the Sort menu.');}else{lastNativeSort=select.value;select.value=sortKey;select.dispatchEvent(new Event('change',{bubbles:true}));}}
  db.addButton({id:'codex-sort-toggle',label:it?'Ordina Codex':'Sort Codex',title:it?'Alterna Guida mazzo Codex e ordinamento precedente; non modifica carte o filtri.':'Toggle Codex Build guide and previous sort; cards and filters are unchanged.',onClick:toggleSort});
  db.addButton({id:'codex-news',label:it?'Novità Codex':'What’s new',title:it?'Leggi le novità illustrate':'Read illustrated release notes',onClick(){document.dispatchEvent(new CustomEvent(CODEX_NEWS));}});
  db.addButton({id:'codex-lab',label:'Codex · Lab',title:it?'Allenamento e analisi locale':'Practice and local review',onClick(){document.dispatchEvent(new CustomEvent(COACH_OPEN));}});
  db.addTab({id:'codex-picks',label:l.filter,filter(card,ctx){const b=readBridge(ctx);const r=b?.context?.getScore(card.id,'deck');return Boolean(r&&(r.recommendation==='suggested'||r.mark===1));}});
  db.addTab({id:'codex-conditional',label:it?'◇ Codex':'◇ Codex',filter(card,ctx){const r=readBridge(ctx)?.context?.getScore(card.id,'deck');return Boolean(r&&r.mark!==-1&&r.recommendation==='conditional');}});
  db.addSort({id:'codex-build-guide',label:it?'Codex (Guida mazzo)':'Codex (Build guide)',compare(a,b,ctx){const x=readBridge(ctx)?.context;if(!x)return 0;return compareGuide(x.getScore(a.id,'deck'),x.getScore(b.id,'deck'),x)||a.id-b.id;}});
  db.addSort({id:'codex-balance',label:it?'Codex (Bilanciamento)':'Codex (Deck balance)',compare(a,b,ctx){const x=readBridge(ctx)?.context;if(!x)return 0;return compareBalance(x.getScore(a.id,'deck'),x.getScore(b.id,'deck'))||a.id-b.id;}});
  db.addSort({id:'codex-priority',label:it?'Codex (★ → ✦ → ◇)':'Codex (★ → ✦ → ◇)',compare(a,b,ctx){const x=readBridge(ctx)?.context;if(!x)return 0;return compareCodex(x.getScore(a.id,'deck'),x.getScore(b.id,'deck'))||a.id-b.id;}});
  db.addSection({id:'codex-advice',title:l.deckHeader,where:'top',render(root,ctx){
    observer?.disconnect();hideGuideTooltip();const select=sortControl();if(select&&!codexSort(select.value))lastNativeSort=select.value;
    const bridge=readBridge();if(!bridge?.context){root.append(el('p','dc-small',l.unavailable));return;}
    refreshOrder(root,ctx,bridge);
    const context=bridge.context,order=select?.value===sortKey?(a,b)=>compareGuide(a,b,context):select?.value==='mod:duelist-codex:codex-balance'?compareBalance:compareCodex,rows=unique(ctx.cards().map(c=>c.id)).map(id=>context.getScore(id,'deck')).filter(Boolean).filter(r=>r.owned>r.inDeck||r.mark===1).sort(order);
    const detail=el('details','dc-deck-fold'),total=rows.filter(r=>r.recommendation==='suggested').length;
    detail.append(el('summary','',`★ ${rows.filter(r=>r.mark===1).length} · ✦ ${total} — ${l.deck}`));
    const panel=advicePanel(context,rows,[],'deck');detail.append(el('p','dc-small',it?'Guida mazzo: prossima carta, ✦ per priorità, ◇, neutre, ✕. La modalità ★ mette prima i preferiti manuali. Mazzo e filtri invariati.':'Build guide: next card, ✦ by priority, ◇, neutral, ✕. The ★ sort puts manual favorites first. Deck and filters stay unchanged.'));detail.append(panel);const health=balancePanel(context);const guide=liveGuidePanel(context),evolution=evolutionPanel(context,ctx);retainFold(evolution,'evolution');retainFold(guide,'guide');retainFold(health,'health');retainFold(detail,'advice');const quick=quickEvolutionPanel(context,ctx);if(quick)root.append(quick);if(evolution)root.append(evolution);if(guide)root.append(guide);root.append(strategyView(context,ctx,strategyState));if(health)root.append(health);root.append(detail);
    bindExport(panel,()=>makeExport(context,rows,{mods:bridge.mods,scope:'deck'}));
    const scroll=root.closest('.draft-scroll');
    if(scroll){decorateDeckCards(scroll,bridge);
      // New virtual-page card nodes may mount after the official section render. Stay scoped to this deck view.
      if(typeof MutationObserver!=='undefined'){
        let pending=false;
        const watcher=new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;if(!scroll.isConnected){watcher.disconnect();return;}const fresh=readBridge();if(fresh){decorateDeckCards(scroll,fresh);refreshOrder(root,ctx,fresh);}});});
        observer=watcher;watcher.observe(scroll,{childList:true,characterData:true,subtree:true});
      }
    }
  }});
}
export default installDeck;
