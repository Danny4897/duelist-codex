
/* Official code/main.js entry; this is bundled with engine.js and ui.js. */
const REQUEST='duelist-codex:request-context:v1';

// Public deck-builder view reconciliation. The native view is physical and
// generated cards may not be present in content.cards yet.
function reconcileNativeDraft(run,content,view){
  if(!view||!Array.isArray(view.cards)||!Array.isArray(view.selected)||!Array.isArray(run?.pool)||!Array.isArray(run?.selected)||view.cards.length!==run.pool.length)return null;
  if(view.round!=null&&Number(view.round)!==Number(run.round||0)||view.duelist!=null&&Number(view.duelist)!==Number(run.character||0))return null;
  const selected=new Set(run.selected),seen=new Set(),viewSelected=new Set(view.selected);
  if(selected.size!==run.selected.length||viewSelected.size!==view.selected.length||viewSelected.size!==selected.size||[...viewSelected].some(i=>!selected.has(i)))return null;
  const byNative=new Map();
  for(const row of view.cards){
    if(!row||!Number.isSafeInteger(row.index)||row.index<0||row.index>=run.pool.length||seen.has(row.index)||!Number.isSafeInteger(row.id)||row.id<=0||row.id!==asId(run.pool[row.index])||Boolean(row.inDeck)!==selected.has(row.index)||!Number.isSafeInteger(row.type)||row.type<=0||!Number.isInteger(row.level)||row.level<0||row.level>13||typeof row.name!=='string'||!row.name.trim()||typeof row.desc!=='string'||Boolean(row.extra)!==Boolean(row.type&(64|8192|8388608|67108864)))return null;
    seen.add(row.index);
    const normalized={id:row.id,name:row.name,desc:row.desc,typeName:typeof row.typeName==='string'?row.typeName:'',type:row.type,level:row.level,race:typeof row.race==='string'?row.race:'',attribute:typeof row.attribute==='string'?row.attribute:'',archetypes:Array.isArray(row.archetypes)?row.archetypes.map(Number).filter(x=>Number.isSafeInteger(x)&&x>0&&x<=65535):[]};
    const old=byNative.get(row.id);if(old&&JSON.stringify(old)!==JSON.stringify(normalized))return null;
    byNative.set(row.id,normalized);
  }
  const base=byIdIndex(content),changed=new Map(),missing=[],mismatches=[];
  for(const row of byNative.values()){
    const old=base.get(row.id),data=old?.data||{};
    // Preserve the printed material line when the native view differs only in whitespace.
    // Never use the catalogue text if the actual text changes substantively.
    const canon=typeof old?.desc==='string'&&old.desc.replace(/\s+/g,' ').trim()===row.desc.replace(/\s+/g,' ').trim()?old.desc:row.desc;
    const next={...old,id:row.id,name:row.name,desc:canon,type:row.typeName||old?.type||'',level:row.level,race:row.race||old?.race||'',attribute:row.attribute||old?.attribute||'',data:{...data,code:row.id,type:row.type,level:(Number(data.level)&~255)|row.level,setcodes:row.archetypes}};
    // ctx.cards() ATK/DEF are adjusted by relics. Never substitute those
    // values for printed stats; new cards without catalog data are unknown.
    if(!old){next.nativeStatsUnknown=true;missing.push(row.id);}
    else if(old.name!==next.name||old.desc!==next.desc||old.type!==next.type||Number(old.level||0)!==next.level||old.race!==next.race||old.attribute!==next.attribute||Number(data.type)!==next.data.type||JSON.stringify(data.setcodes||[])!==JSON.stringify(next.data.setcodes))mismatches.push(row.id);
    else continue;
    changed.set(row.id,next);
  }
  const fingerprint=JSON.stringify([...byNative.values()].sort((a,b)=>a.id-b.id));
  const diagnostics={status:'verified-native-draft',physicalCount:seen.size,selectedCount:selected.size,missing,mismatches};
  if(!changed.size)return {content,fingerprint,diagnostics};
  const cards=array(content.cards).map(c=>changed.get(asId(c.id))||c);
  for(const id of missing)cards.push(changed.get(id));
  return {content:{...content,cards},fingerprint,diagnostics};
}

function installMain(api){
  const options=api.options||{};
  let memo=null,compactShopRoot=null,nativeCollectionMemo=null,lastNativeDraft=null;
  const learnSession=learnCreate(learnStorage(),()=>{memo=null;document.dispatchEvent(new CustomEvent('duelist-codex:learn-changed:v1'));});
  const safeState=()=>typeof api.state==='function'?api.state():{};
  const safeContent=()=>typeof api.content==='function'?api.content():{};
  const contextFor=(run=safeState()?.run,content=safeContent(),nativeView=undefined)=>{
    if(!run||!content)return null;
    const draft=typeof api.screen!=='function'||api.screen()==='draft';
    if(!draft)lastNativeDraft=null;else if(nativeView!==undefined)lastNativeDraft=nativeView;
    const reconciled=draft?reconcileNativeDraft(run,content,lastNativeDraft):null;
    if(!reconciled)lastNativeDraft=null;
    const draftFingerprint=reconciled?.fingerprint||null;
    const settings=safeState()?.settings||{};
    const markMap=getRunMarks(run,settings);
    // Native run object can be mutated in place by mark and deck UI. Include selected/pool contents.
    const key=JSON.stringify([run.started_at,run.history_id,NATIVE_FIELDS.map(field=>run[field]),run.new_cards_from,Object.entries(markMap).sort(),draftFingerprint]);
    if(memo?.content===content&&memo.run===run&&memo.key===key&&memo.cardCount===array(content.cards).length)return memo.context;
    const context=buildContext(run,reconciled?.content||content,settings);context.nativeDraftFingerprint=draftFingerprint;context.nativeDraftDiagnostics=reconciled?.diagnostics||{status:'base-catalog-only'};context.cache=new Map();context.physicalPool=array(run.pool).map(asId);context.selectedIndices=new Set(array(run.selected).filter(Number.isSafeInteger));
    const nativeKey=nativeMemoKey(nativeSnapshot(run,context),context);context.nativeRevision=nativeKey;if(nativeCollectionMemo?.key===nativeKey&&options.native_affinity_auto!==false){context.nativeAffinityRows=nativeCollectionMemo.rows;context.nativeAffinityStatus=nativeCollectionMemo.status;}
    context.expedition=expeditionEvidence(context);
    context.getScore=(id,location='deck')=>{const k=`${location}:${Number(id)}`;if(!context.cache.has(k))context.cache.set(k,scoreCard(id,context,{location}));return context.cache.get(k);};
    context.learnOrder=(plan,candidate)=>candidate===context?learnPrioritize(plan,context,learnSession,learnCurrent(context,run,api)):plan;
    context.getEvolution=()=>context.evolution||(context.evolution=deckEvolution(context));
    context.getGuide=()=>context.guide||(context.guide=liveBuildPlan(context,id=>context.getScore(id,'deck')));
    memo={content,run,key,context,cardCount:array(content.cards).length};return context;
  };
  document.addEventListener('codex-expedition:goal-changed:v1',()=>{memo=null;});
  const nativeAffinity=createNativeAffinityProvider(api,()=>contextFor());
  const queryNative=async(keys=[])=>{
    const requested=contextFor(),key=nativeMemoKey(nativeSnapshot(safeState()?.run,requested,keys),requested);const result=await nativeAffinity(keys);
    if(!keys.length&&options.native_affinity_auto!==false){const current=contextFor(),now=nativeMemoKey(nativeSnapshot(safeState()?.run,current),current);if(current&&key===now&&result.status!=='stale'){
      nativeCollectionMemo={key,rows:result.status==='available'?result.rows:null,status:result.status};
      current.nativeAffinityRows=nativeCollectionMemo.rows;current.nativeAffinityStatus=result.status;
      // Cached guidance depends on the native tie-break, not the underlying strategic score.
      current.guide=null;current.evolution=null;
    }}return result;
  };
  document.addEventListener(NATIVE_WEIGHT_EVENT,event=>{
    if(typeof event.detail?.accept!=='function')return;
    event.detail.accept(queryNative(Array.isArray(event.detail.categoryKeys)?event.detail.categoryKeys:[]));
  });
  const labSession={lesson:0,imported:null,replay:null,trace:null,liveNotes:[],learn:learnSession};
  installLiveCoach(api,()=>contextFor(),labSession);
  const openLab=()=>{
    api.dialog(labLabels().title,'<section data-dc-lab-root></section>');
    const root=document.querySelector('[data-dc-lab-root]');
    if(root)renderCodexLab(root,()=>contextFor(),labSession,'builder',api);
  };
  document.addEventListener(COACH_OPEN,openLab);
  if(typeof api.page==='function'){
    api.page({id:'lab',title:'Duelist Codex Lab',render(root){renderCodexLab(root,()=>contextFor(),labSession,'coach',api);}});
  }
  const openNews=()=>{const l=locale()==='it'?'Novità Codex':'What’s new · Codex';api.dialog(l,releaseNotesPanel(path=>typeof api.asset==='function'?api.asset(path):path).outerHTML);};
  document.addEventListener(CODEX_NEWS,openNews);
  if(typeof api.page==='function')api.page({id:'news',title:locale()==='it'?'Novità Codex':'Codex patch notes',render(root){root.replaceChildren(releaseNotesPanel(path=>typeof api.asset==='function'?api.asset(path):path));}});
  document.addEventListener('duelist-codex:compact-shop:v1',event=>{if(typeof event.detail?.accept==='function')event.detail.accept(Boolean(compactShopRoot?.isConnected));});
  // Cross-entry bridge: the deck-builder API deliberately gets a different interface from main.js.
  // This private event exposes only an immutable advice snapshot provider, no commands or save methods.
  document.addEventListener(REQUEST,event=>{
    if(typeof event.detail?.accept!=='function')return;
    const c=contextFor(safeState()?.run,safeContent(),event.detail.nativeView);if(!c)return;
    event.detail.accept({context:c,options:{showBadges:options.show_badges!==false,highlightNext:options.highlight_next!==false,nativeAuto:options.native_affinity_auto!==false,routeAdvice:options.route_advice!==false,coachLab:options.coach_lab!==false,deckPanelVisible:options.deck_panel_visible!==false,deckPanelExpanded:options.deck_panel_expanded===true},mods:array(api.mods).map(x=>({id:x.id,version:x.version}))});
  });
  const decorate=({root,run,content,addButton})=>{
    if(!root||!run||!Array.isArray(run.shop))return;
    const context=contextFor(run,content);if(!context)return;
    const l=words(),visibleCards=[],visiblePacks=[];
    const packIndex=new Map(array(content?.packs).map(p=>[String(p.id),p]));
    for(const art of root.querySelectorAll('.product-art[data-shop-item]')){
      if(art.closest('[hidden],[aria-hidden="true"]'))continue;
      const idx=Number(art.dataset.shopItem);if(!Number.isInteger(idx))continue;
      const item=run.shop[idx];if(!item)continue;
      const tile=art.closest('.shop-product');if(!tile)continue;
      const statusBlocked=Boolean(item.sold)||tile.classList.contains('sold')||Boolean(art.querySelector('.purchase-check:disabled'));
      art.querySelectorAll('[data-duelist-codex-badges],.dc-pack-hint').forEach(node=>node.remove());
      if(item.kind==='single'){
        const ids=unique([item.id,...array(item.bundle)].map(asId).filter(Boolean));
        const ranked=ids.map(id=>context.getScore(id,'shop')).filter(Boolean);
        if(!ranked.length)continue;
        const marketStatus=statusBlocked?'sold-or-locked':tile.classList.contains('fx-cant-afford')?'cannot-afford':'available';
        visibleCards.push(...ranked.map(r=>({...r,marketStatus,recommendation:statusBlocked?'none':r.recommendation,warnings:[...r.warnings,...(statusBlocked?[{code:'unavailable-stock'}]:marketStatus==='cannot-afford'?[{code:'unaffordable'}]:[])]})));
        if(options.show_badges!==false){
          // Existing game price (top left), owned count (bottom left), purchase check (bottom right) remain untouched.
          const repr=ranked.find(r=>r.mark===1)||ranked.find(r=>r.mark===-1)||ranked[0];
          const suggested=ranked.find(r=>r.recommendation==='suggested')||ranked.find(r=>r.recommendation==='conditional');
          const row={...repr,recommendation:suggested?.recommendation||'none'};
          const markBox=badges(row,{recommendation:!statusBlocked});if(markBox.childElementCount){markBox.classList.add('dc-shop-card-badges');art.append(markBox);}
        }
      }else if(item.kind==='pack'&&!statusBlocked&&options.pack_hints!==false){
        const p=analyzePack(packIndex.get(String(item.id)),context);if(!p)continue;visiblePacks.push(p);
        // Native game already renders ★ count on packs. Never duplicate that mark.
        if(options.show_badges!==false&&p.suggested){const b=el('span','dc-pack-hint',`✦ ${p.suggested}`);b.title=`${l.recommendations}: ${p.suggested}. ${l.catalog}`;b.setAttribute('aria-label',b.title);art.append(b);}
      }
    }
    const relicRows=decorateShopRelics(root,run,context,{showBadges:options.show_badges!==false&&options.relic_hints!==false,language:locale()});
    const relicAdviceRows=options.relic_hints===false?[]:relicRows;
    const bestVisible=new Map();for(const r of visibleCards){const old=bestVisible.get(r.cardId);if(!old||old.marketStatus==='sold-or-locked'||r.marketStatus==='available')bestVisible.set(r.cardId,r);}
    const deduped=[...bestVisible.values()].sort(compareCodex);
    const packs=visiblePacks.sort((a,b)=>b.suggested-a.suggested||b.favorites-a.favorites||stable(a.packId,b.packId));
    root.querySelectorAll('.dc-shop-button,.dc-shop-news,.dc-shop-forge,.dc-shop-lab').forEach(x=>x.remove());
    if(typeof addButton!=='function'){compactShopRoot=null;return;}
    compactShopRoot=root;
    const it=locale()==='it',withForge=options.forge_hints!==false&&array(api.mods).some(m=>m.id===FORGE_MOD);
    let openingForge=false;
    const openForge=async()=>{
      if(openingForge)return;openingForge=true;
      try{
        const view=await readForgeView(api);
        if(typeof api.screen==='function'&&api.screen()!=='shop')return;
        const current=contextFor();if(!current)return;
        const report=forgeAdvice(current,(id,location)=>current.getScore(id,location),view);
        api.dialog(it?'Forgia · Codex':'Forge · Codex',forgeAdvicePanel(current,report).outerHTML);
        bindExport(document.querySelector('[data-dc-panel="forge"]'),()=>makeExport(current,[],{mods:api.mods,scope:'forge',forge:report}));
      }finally{openingForge=false;}
    };
    const b=addButton('✦ Codex',()=>{
      const panel=advicePanel(context,deduped,packs,'shop');appendShopRelicAdvice(panel,relicAdviceRows,{language:locale()});
      api.dialog(l.codex,panel.outerHTML);
      // Secondary tools live inside one optional hub, never in the native shop button row.
      const rendered=document.querySelector('[data-dc-panel="shop"]');
      if(rendered){
        bindSerializedPhotos(rendered);
        const tools=el('details','dc-shop-tools'),actions=el('div','dc-shop-tool-actions');tools.append(el('summary','',it?'Altri strumenti Codex':'More Codex tools'),actions);
        const tool=(label,className,fn)=>{const control=el('button',`dc-shop-tool ${className}`,label);control.type='button';control.addEventListener('click',fn);actions.append(control);};
        if(options.coach_lab!==false)tool('Codex · Lab','dc-shop-lab',openLab);
        if(withForge)tool(it?'Forgia':'Forge','dc-shop-forge',openForge);
        let companion=false;document.dispatchEvent(new CustomEvent('codex-expedition:compact-route:v1',{detail:{accept(value){companion=value===true;}}}));
        if(companion)tool('◇ Expedition','dc-shop-expedition',()=>{let accepted=false;document.dispatchEvent(new CustomEvent('codex-expedition:open-shop:v1',{detail:{root,accept(value){accepted=value===true;}}}));if(!accepted)api.toast?.(it?'Expedition non disponibile in questo negozio.':'Expedition unavailable in this shop.');});
        rendered.prepend(tools);
        appendNativeShop(rendered,context,deduped,relicAdviceRows,nativeAffinity,()=>contextFor(),()=>safeState()?.run?.shop);
      }
      bindExport(rendered,()=>makeExport(context,deduped,{mods:api.mods,scope:'shop',packs,relicRows:relicAdviceRows}));
    });
    if(b){b.classList.add('dc-shop-button');b.title=l.hints;b.setAttribute('aria-label',l.hints);}
  };
  api.on('shop',decorate);
  routeFallback(api,()=>contextFor());
}
function appendNativeShop(root,context,cards,relics,provider,contextFor,shopFor){
 const it=locale()==='it',section=el('details','dc-deck-fold dc-native-affinity'),summary=el('summary','',it?'Affinità nativa · stock visibile':'Native affinity · visible stock'),btn=el('button','dc-button',it?'Calcola':'Calculate'),body=el('div','dc-small');btn.type='button';body.setAttribute('aria-live','polite');
 const singles=cards.filter(row=>row.marketStatus==='available'),artifacts=relics.filter(row=>['available','cannot-afford'].includes(row.marketStatus));if(!singles.length&&!artifacts.length)return;
 const signature=c=>JSON.stringify([c?.runRef,c?.pool,c?.deckIds,c?.marks,c?.round,c?.relics?.map(r=>r.key)]);const initial=signature(context),stock=JSON.stringify(shopFor());const fresh=()=>signature(contextFor())===initial&&JSON.stringify(shopFor())===stock;
 section.append(summary,el('p','dc-small',it?'Pesi originali delle carte e delle reliquie visibili. Il peso reliquia (base × boost) riguarda lo slot pesato nel contesto attuale; le estrazioni tematiche, casuali e garantite sono separate. Non è una probabilità né un punteggio strategico.':'Original card and relic weights for visible stock. Relic weight (base × boost) is the current weighted-slot factor; themed, random and guaranteed draws are separate. It is not a probability or a strategic score.'),btn,body);root.append(section);
 btn.addEventListener('click',async()=>{if(!fresh()){body.textContent=it?'Stock o mazzo cambiato: riapri Codex.':'Stock or deck changed: reopen Codex.';return;}btn.disabled=true;body.textContent=it?'Calcolo…':'Calculating…';const result=await provider([],singles.map(r=>r.cardId),artifacts.map(r=>r.relicId||r.key).filter(Boolean));if(!section.isConnected)return;btn.disabled=false;body.replaceChildren();if(result.status!=='available'||!fresh()){body.textContent=it?'Stock o mazzo cambiato, oppure dati non disponibili. Riapri Codex.':'Stock/deck changed, or native data unavailable. Reopen Codex.';return;}
  for(const row of singles){const native=result.rows.get(row.cardId);if(!native)continue;const line=el('div','dc-native-row');line.append(el('span','',row.name),el('strong','',`×${native.weight.toFixed(2)}`));body.append(line);}
  if(artifacts.length&&!result.relics?.size)body.append(el('p','',it?'Affinità reliquie non disponibile; consigli invariati.':'Native relic affinity unavailable; advice unchanged.'));
  for(const row of artifacts){const key=row.relicId||row.key,native=result.relics?.get(key),factor=result.relicWeights?.get(key);if(!native&&!factor)continue;
   const affinity=native?(native.relevant?native.matches+' '+(it?'copie affini (incl. preferite possedute)':'matching copies (incl. owned favorites)'):(it?'Nessuna regola di affinità':'No deck affinity rule')):'';
   const weight=factor?`${it?'Peso nativo':'Native weight'} ${factor.base.toFixed(3)} × ${factor.boost.toFixed(3)} = ${factor.weight.toFixed(3)}${factor.retained?(it?' · conservata':' · retained'):factor.guaranteed?(it?' · garantita':' · guaranteed'):''}`:(it?'Peso nativo non disponibile':'Native weight unavailable');
   body.append(el('p','',[row.name,affinity,weight].filter(Boolean).join(' · ')));}

 });
}
export default installMain;
