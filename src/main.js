/* Official code/main.js entry; this is bundled with engine.js and ui.js. */
const REQUEST='duelist-codex:request-context:v1';
function installMain(api){
  const options=api.options||{};
  let memo=null;
  const safeState=()=>typeof api.state==='function'?api.state():{};
  const safeContent=()=>typeof api.content==='function'?api.content():{};
  const contextFor=(run=safeState()?.run,content=safeContent())=>{
    if(!run||!content)return null;
    const settings=safeState()?.settings||{};
    const markMap=getRunMarks(run,settings);
    // Native run object can be mutated in place by mark and deck UI. Include selected/pool contents.
    const key=JSON.stringify([run.character,run.variant,run.round,run.loop,run.deck_rules,run.secret_challenge,run.secret_deck_minimum,run.challenge_level,run.mirror_copy,array(run.pool),array(run.selected),run.new_cards_from,array(run.artifacts),Object.entries(markMap).sort()]);
    if(memo?.content===content&&memo.run===run&&memo.key===key&&memo.cardCount===array(content.cards).length)return memo.context;
    const context=buildContext(run,content,settings);context.cache=new Map();
    context.getScore=(id,location='deck')=>{const k=`${location}:${Number(id)}`;if(!context.cache.has(k))context.cache.set(k,scoreCard(id,context,{location}));return context.cache.get(k);};
    context.getEvolution=()=>context.evolution||(context.evolution=deckEvolution(context));
    context.getGuide=()=>context.guide||(context.guide=liveBuildPlan(context,id=>context.getScore(id,'deck')));
    memo={content,run,key,context,cardCount:array(content.cards).length};return context;
  };
  const labSession={lesson:0,imported:null,replay:null,trace:null,liveNotes:[]};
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
  // Cross-entry bridge: the deck-builder API deliberately gets a different interface from main.js.
  // This private event exposes only an immutable advice snapshot provider, no commands or save methods.
  document.addEventListener(REQUEST,event=>{
    if(typeof event.detail?.accept!=='function')return;
    const c=contextFor();if(!c)return;
    event.detail.accept({context:c,options:{showBadges:options.show_badges!==false,routeAdvice:options.route_advice!==false,coachLab:options.coach_lab!==false},mods:array(api.mods).map(x=>({id:x.id,version:x.version}))});
  });
  const decorate=({root,run,content,addButton})=>{
    if(!root||!run||!Array.isArray(run.shop))return;
    const context=contextFor(run,content);if(!context)return;
    const l=words(),visibleCards=[],visiblePacks=[];
    const packIndex=new Map(array(content?.packs).map(p=>[String(p.id),p]));
    for(const art of root.querySelectorAll('.product-art[data-shop-item]')){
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
    if(typeof addButton!=='function')return;
    if(options.coach_lab!==false){const lab=addButton('Codex · Lab',openLab);if(lab)lab.classList.add('dc-shop-lab');}
    const news=addButton(locale()==='it'?'Novità Codex':'What’s new',openNews);if(news){news.classList.add('dc-shop-news');news.title=locale()==='it'?'Leggi le novità illustrate':'Read illustrated release notes';}
    if(options.forge_hints!==false&&array(api.mods).some(m=>m.id===FORGE_MOD)){
      let opening=false;
      const forgeButton=addButton(locale()==='it'?'Codex · Forgia':'Codex · Forge',async()=>{
        if(opening)return;opening=true;
        try{
          const view=await readForgeView(api);
          if(typeof api.screen==='function'&&api.screen()!=='shop')return;
          const current=contextFor();if(!current)return;
          const report=forgeAdvice(current,(id,location)=>current.getScore(id,location),view);
          api.dialog(locale()==='it'?'Forgia · Codex':'Forge · Codex',forgeAdvicePanel(current,report).outerHTML);
          bindExport(document.querySelector('[data-dc-panel="forge"]'),()=>makeExport(current,[],{mods:api.mods,scope:'forge',forge:report}));
        }finally{opening=false;}
      });
      if(forgeButton){forgeButton.classList.add('dc-shop-forge');forgeButton.title=locale()==='it'?'Valuta le carte acquisibili e i sacrifici disponibili':'Review available acquisitions and eligible sacrifices';}
    }
    const relicCount=relicAdviceRows.filter(r=>r.recommendation!=='none').length;
    const b=addButton(`Codex · ★${deduped.filter(x=>x.mark===1).length} ✦${deduped.filter(x=>x.recommendation==='suggested').length}${relicCount?' · Relic '+relicCount:''}`,()=>{
      const panel=advicePanel(context,deduped,packs,'shop');appendShopRelicAdvice(panel,relicAdviceRows,{language:locale()});
      api.dialog(l.codex,panel.outerHTML);
      // dialog is official API; all dynamic text was escaped by DOM textContent prior to serialization.
      const rendered=document.querySelector('[data-dc-panel="shop"]');
      bindExport(rendered,()=>makeExport(context,deduped,{mods:api.mods,scope:'shop',packs,relicRows:relicAdviceRows}));
    });
    if(b){b.classList.add('dc-shop-button');b.title=l.hints;b.setAttribute('aria-label',l.hints);}
  };
  api.on('shop',decorate);
}
export default installMain;
