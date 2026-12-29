import {strategicPlans,strategyNext} from './strategy-planner.js';
import {evolutionSnapshot,canApplyEvolution,applyEvolution} from './apply-evolution.js';
/* On-demand analysis keeps the native editor responsive. A chosen strategy
 * is only a recommendation; every physical deck edit requires explicit click. */
function strategyView(context,nativeCtx,state){
 const it=locale()==='it',box=el('details','dc-strategy'),summary=el('summary','dc-guide-summary');
 const key=JSON.stringify([context.runRef,context.characterIndex,context.variant,context.planningMinimum,context.pool,Object.entries(context.marks).sort(),context.relics.map(r=>r.key)]);
 if(state.key!==key){state.key=key;state.plans=null;state.chosen=null;}
 summary.append(el('strong','',it?'Strategia completa':'Full deck strategy'));box.append(summary);
 if(state.chosen!=null||state.plans!=null)box.open=true;
 box.append(el('p','dc-small',it?'Confronta motori dalla collezione, con linee di partenza, risposte e recupero. Nessuna modifica automatica.':'Compare engines from your collection, opening routes, responses and recovery. No automatic changes.'));
 if(!state.plans){
  const button=el('button','dc-accept-swap',it?'Trova strategie':'Find strategies');button.type='button';
  button.addEventListener('click',event=>{event.preventDefault();button.disabled=true;button.textContent=it?'Analisi…':'Analyzing…';setTimeout(()=>{try{state.plans=strategicPlans(context);}catch{state.plans=[];nativeCtx.toast?.(it?'Analisi non disponibile':'Analysis unavailable');}nativeCtx.redraw?.();},0);});
  box.append(button);return box;
 }
 if(!state.plans.length){box.append(el('p','dc-small',it?'Nessun motore completo verificabile in collezione. Continua con la guida.':'No complete supported engine in this collection. Continue with the guide.'));return box;}
 const refresh=el('button','dc-small',it?'Ricalcola':'Recalculate');refresh.type='button';refresh.addEventListener('click',()=>{state.plans=null;state.chosen=null;nativeCtx.redraw?.();});box.append(refresh);
 for(const [i,p] of state.plans.entries()){
  const tile=el('article','dc-strategy-card'+(state.chosen===i?' dc-strategy-selected':''));
  tile.append(el('strong','',p.name+(i===0?(it?' · Consigliata':' · Recommended'):'')),el('p','dc-small',p.main.length+' Main / '+p.extra.length+' Extra · '+p.metrics.starters+' '+(it?'starter':'starters')+' · '+p.metrics.recovery+' '+(it?'recuperi':'recovery')));
  const keys=el('div','dc-strategy-keys');for(const c of p.keyCards)keys.append(cardDetailName(c,context));tile.append(keys);
  const routes=el('p','dc-small',(it?'Mani con coppia materiale nominale: ':'Hands with nominal material pair: ')+Math.round(p.metrics.pairHands/p.metrics.samples*100)+'% · '+p.metrics.routeCount+' '+(it?'percorsi':'routes'));tile.append(routes);if(p.metrics.fusionHands)tile.append(el('p','dc-small',(it?'Mani con materiali + magia Fusione: ':'Hands with materials + Fusion spell: ')+Math.round(p.metrics.fusionHands/p.metrics.samples*100)+'%'));
  const list=el('details','dc-fold');list.append(el('summary','',it?'Lista completa':'Full list'));
  for(const [label,ids] of [['Main',p.main],['Extra',p.extra]]){
   const section=el('section','dc-strategy-list');section.append(el('strong','',label));
   const counts=new Map();for(const id of ids)counts.set(id,(counts.get(id)||0)+1);
   for(const [id,n] of counts){const line=el('div','dc-guide-item');line.append(el('span','dc-small','×'+n),cardDetailName({cardId:id,name:context.index.get(id)?.name||String(id)},context));section.append(line);}list.append(section);
  }tile.append(list);
  const choose=el('button','dc-accept-swap',state.chosen===i?(it?'Strategia selezionata':'Plan selected'):(it?'Segui questa strategia':'Follow this strategy'));choose.type='button';choose.disabled=state.chosen===i;
  choose.addEventListener('click',()=>{state.chosen=i;nativeCtx.redraw?.();});tile.append(choose);
  if(state.chosen===i){
   const step=strategyNext(context,p);
   if(step&&canApplyEvolution(nativeCtx)){
    const row=el('div','dc-evolution-quick-text');row.append(el('strong','',it?'Prossimo passo':'Next step'));
    if(step.remove?.cardId){row.append(cardDetailName(step.remove,context),el('span','dc-evolution-arrow',' → '));}
    row.append(cardDetailName(step.add,context));
    const btn=el('button','dc-accept-swap',step.kind==='add'?(it?'Aggiungi':'Add'):(it?'Accetta scambio':'Accept swap'));btn.type='button';
    const snap=evolutionSnapshot(nativeCtx);btn.addEventListener('click',async(event)=>{event.preventDefault();event.stopPropagation();btn.disabled=true;const res=await applyEvolution(nativeCtx,step,snap);nativeCtx.toast?.(res.status==='applied'?(it?'Mazzo aggiornato':'Deck updated'):(it?'Scambio non completato: controlla il mazzo':'Edit not completed: check deck'));nativeCtx.redraw?.();});row.append(btn);tile.append(row);
   }else if(!step)tile.append(el('p','dc-small',it?'Lista raggiunta o carte protette da preferiti.':'List reached or cards are protected by favorites.'));
  }
  box.append(tile);
 }
 box.append(el('p','dc-small',it?'Le percentuali sono stime di mani con coppie nominali, non combo eseguite o win rate.':'Percentages are sampled nominal-pair opening estimates, not played combos or win rate.'));
 return box;
}
export {strategyView};
