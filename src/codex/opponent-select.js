function installPaths(screen){const stored=new WeakMap();const l=pathStrings(locale()==='it');let currentRoot=null,currentCtx=null,currentExport=null;
 document.addEventListener('duelist-codex:route-host:v2',e=>{const b=routeBridge();if(b?.context&&b.options?.routeAdvice!==false)e.detail?.accept?.(true);});
 document.addEventListener("duelist-codex:route-advice:v1",event=>{if(currentRoot?.isConnected&&currentExport&&typeof event.detail?.accept==="function")event.detail.accept(currentExport);});
 screen.decorate({id:'codex-route-visible',card(node,opponent){stored.set(node,{reward:opponent?.reward||{},boss:!!opponent?.boss,revealed:!!opponent?.revealed});clearRouteMark(node);}});
 function render(root,ctx){
  currentRoot=root;currentCtx=ctx;currentExport=null;root.replaceChildren();
  const wrapper=root.closest('.mod-route-section')||root.parentElement;if(wrapper)wrapper.hidden=true;
  const page=root.closest('.route-page')||root.parentElement?.parentElement,tiles=[...page?.querySelectorAll('.routes [data-encounter]')||[]];
  for(const tile of tiles)clearRouteMark(tile);
  const bridge=routeBridge();if(bridge?.options?.routeAdvice===false)return;
  const paths=tiles.map((node,i)=>{const start=node.querySelector('[data-do="start"]');return visible(start,node)&&!start.disabled&&!start.hasAttribute('disabled')&&start.getAttribute('aria-disabled')!=='true'?{position:i+1,...visiblePath(node,stored.get(node)||{})}:null;}).filter(Boolean);if(!paths.length)return;
  // Keep the native section hook only as a hidden render lifecycle anchor.
  if(!bridge?.context){for(const path of paths)addRouteMark(tiles[path.position-1],{position:path.position,visibleReward:path.reward,fit:0,risk:0,score:0,knownReward:false,riskDetails:[]},l);return;}
  const integrated=mergeGoals(paths),goalOwnsMarker=!integrated&&compactExpeditionGoal(paths,tiles);
  const ranked=rankPaths(paths,bridge.context,ctx?.run||{});
  try{currentExport=makeRouteExport(bridge.context,ranked,ctx?.run||{},bridge.mods);}catch{currentExport=null;}
  for(const result of ranked.list){const tile=tiles[result.position-1];if(!tile)continue;
    const best=ranked.best===result.position,tied=ranked.tie&&result.score===ranked.list[0]?.score;
    if(!goalOwnsMarker)addRouteMark(tile,result,l,{best,tied,meaningful:ranked.meaningful});
  }

 }
 screen.addSection({id:'codex-route-advice',title:'',where:'bottom',render});
 document.addEventListener('codex-expedition:goal-changed:v1',()=>{if(currentRoot?.isConnected)render(currentRoot,currentCtx);});
}
export default installPaths;
