/* Official code/deck-builder.js entry. No ctx.add/remove calls; native marks remain authoritative. */
const REQUEST='duelist-codex:request-context:v1';
let tickAnswer, tickPending=false;
function readBridge(force=false){
  if(!force&&tickPending)return tickAnswer;
  let answer=null;
  document.dispatchEvent(new CustomEvent(REQUEST,{detail:{accept(value){answer=value;}}}));
  tickAnswer=answer;tickPending=true;queueMicrotask(()=>{tickPending=false;tickAnswer=undefined;});return answer;
}
function decorateDeckCards(scroll,bridge){
  if(!scroll||!bridge?.context||bridge.options?.showBadges===false)return;
  const context=bridge.context;
  for(const node of scroll.querySelectorAll('.cardbtn[data-preview][data-pick]')){
    const id=Number(node.dataset.preview);
    if(!Number.isInteger(id)||id<1)continue;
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
  const sortKey='mod:duelist-codex:codex-priority';
  const sortControl=()=>document.querySelector('.draft-scroll select[data-draft-sort]');
  function toggleSort(ctx){const select=sortControl();if(!select)return ctx.toast?.(it?'Ordinamento non disponibile in questa schermata.':'Sort unavailable on this screen.');const options=[...select.querySelectorAll('option')];if(!options.some(o=>o.value===sortKey))return ctx.toast?.(it?'Scegli Codex nel menu Ordinamento.':'Choose Codex in the Sort menu.');if(select.value===sortKey){if(lastNativeSort&&options.some(o=>o.value===lastNativeSort)){select.value=lastNativeSort;select.dispatchEvent(new Event('change',{bubbles:true}));}else ctx.toast?.(it?'Scegli l’ordinamento precedente dal menu.':'Choose your previous order in the Sort menu.');}else{lastNativeSort=select.value;select.value=sortKey;select.dispatchEvent(new Event('change',{bubbles:true}));}}
  db.addButton({id:'codex-sort-toggle',label:it?'Ordina Codex':'Sort Codex',title:it?'Alterna la priorità Codex con il precedente ordinamento; non modifica le carte o i filtri.':'Toggle Codex priority and the previous sort; cards and filters are unchanged.',onClick:toggleSort});
  db.addTab({id:'codex-picks',label:l.filter,filter(card){const b=readBridge();const r=b?.context?.getScore(card.id,'deck');return Boolean(r&&(r.recommendation==='suggested'||r.mark===1));}});
  db.addTab({id:'codex-conditional',label:it?'◇ Codex':'◇ Codex',filter(card){const r=readBridge()?.context?.getScore(card.id,'deck');return Boolean(r&&r.mark!==-1&&r.recommendation==='conditional');}});
  db.addSort({id:'codex-priority',label:it?'Codex (★ → ✦ → ◇)':'Codex (★ → ✦ → ◇)',compare(a,b){const x=readBridge()?.context;if(!x)return 0;return compareCodex(x.getScore(a.id,'deck'),x.getScore(b.id,'deck'))||a.id-b.id;}});
  db.addSection({id:'codex-advice',title:l.deckHeader,where:'top',render(root,ctx){
    observer?.disconnect();const select=sortControl();if(select&&select.value!==sortKey)lastNativeSort=select.value;
    const bridge=readBridge(true);if(!bridge?.context){root.append(el('p','dc-small',l.unavailable));return;}
    const context=bridge.context,rows=unique(ctx.cards().map(c=>c.id)).map(id=>context.getScore(id,'deck')).filter(Boolean).filter(r=>r.inDeck===0||r.mark===1).sort(compareCodex);
    const detail=el('details','dc-deck-fold'),total=rows.filter(r=>r.recommendation==='suggested').length;
    detail.append(el('summary','',`★ ${rows.filter(r=>r.mark===1).length} · ✦ ${total} — ${l.deck}`));
    const panel=advicePanel(context,rows,[],'deck');detail.append(el('p','dc-small',it?'Ordina Codex: ★ prima, ✦ consigliate, ◇ condizionali, neutre, ✕ in fondo. A parità di gruppo conta il punteggio. Il mazzo e i filtri non cambiano.':'Sort Codex: ★ first, ✦ suggestions, ◇ conditional, neutral, ✕ last. Within each group, the score decides. Deck and filters stay unchanged.'));detail.append(panel);root.append(detail);
    bindExport(panel,()=>makeExport(context,rows,{mods:bridge.mods,scope:'deck'}));
    const scroll=root.closest('.draft-scroll');
    if(scroll){decorateDeckCards(scroll,bridge);
      // New virtual-page card nodes may mount after the official section render. Stay scoped to this deck view.
      if(typeof MutationObserver!=='undefined'){
        let pending=false;
        const watcher=new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;if(!scroll.isConnected){watcher.disconnect();return;}const fresh=readBridge(true);if(fresh)decorateDeckCards(scroll,fresh);});});
        observer=watcher;watcher.observe(scroll,{childList:true,subtree:true});
      }
    }
  }});
}
export default installDeck;
