import {applyEvolution,canApplyEvolution,evolutionSnapshot} from './apply-evolution.js';
import {liveBuildPlan} from './build-plan.js';
/* Shared presentation: independent of bundled game implementation. */
const LABELS={en:{codex:'Duelist Codex',favorite:'Your favorite',avoid:'Marked to avoid',recommended:'Codex suggestion',conditional:'Conditional candidate',recommendations:'Suggestions',catalog:'Possible cards, not opening odds',no:'No recommendation yet',hints:'Card advice',forge:'Forge: surplus to review',forgeNone:'No confirmed spare copies beyond your current deck and normal copy limit.',forgeNote:'Review the actual Forge rules and future engines; this never exchanges cards.',favorites:'Favorites',candidate:'Candidates',pack:'Pack candidates',deck:'Deck advice',deckHeader:'Codex · Deck support',scope:'Heuristic from your current deck, duelist and active relic definitions. No win-rate or combo claim.',export:'Export JSON',showExport:'Show / copy JSON',download:'Download JSON',copy:'Copy JSON',copied:'Copied',unavailable:'No active solo run.',available:'Available in collection',wanted:'Your mark',scores:'Evidence',count:'copies',owned:'Owned',inDeck:'In deck',marked:'Marked',cards:'cards',relic:'Relic',methods:'Material availability only; costs, locks and board are not validated.',filter:'Codex picks',sort:'Codex priority',why:'Why?',packTop:'Top pack candidates',empty:'No compatible card suggestion in this view.',synergy:'Deck-family and printed references',conditionalNote:'Conditional: review materials or summon restrictions.',reasons:{'deck-family':'Shares a set code with current deck','deck-reference':'Printed name/family reference to selected cards','signature':'Signature card of this loadout','signature-support':'Connected to signature cards','connected-role':'Linked search / extender / recovery / interaction role','relic-graph':'Audited conditional relic rule','relic-graph-conditional':'Only conditional relic support raises this score','fusion-extra-missing':'No Fusion Monster selected in Extra Deck','relic-stat':'Matches stat effect predicate','relic-filter':'Matches relic filter (conditional)','relic-method':'Relic mentions summon method (conditional)','relic-named':'Named by relic (conditional)','relic-conditional':'Conditional stat modifier','relic-total':'Bounded relic contribution','relic-penalty':'May be penalized by owned relic','materials-proxy':'Nominal material check only','materials-missing':'Missing nominal material / spell in deck','materials-unverified':'Materials not verified','target-missing':'No named search target found in selected deck','pool-support':'Related cards physically present in collection','pool-conditional':'Only a collection-level pairing, not selected deck synergy','nominal-extra-role':'Printed self-Special with a nominal Extra Deck pairing','board-conditions':'Board premise and sequence not checked','summon-lock':'Printed summon restriction: verify the chosen line','owned-at-limit':'Already own normal copy limit','deck-at-limit':'Current deck at copy limit','player-avoid':'Marked to avoid','unavailable-stock':'Sold or locked in this stock','unaffordable':'Cannot currently afford this item'},roles:{search:'Search',extend:'Extend',recover:'Recovery',interact:'Interaction',tuner:'Tuner'}},it:{codex:'Duelist Codex',favorite:'Tuo preferito',avoid:'Contrassegnata da evitare',recommended:'Consiglio Codex',conditional:'Candidata condizionale',recommendations:'Suggerimenti',catalog:'Carte possibili, non probabilità di apertura',no:'Nessun consiglio per ora',hints:'Consigli carte',forge:'Forgia: eccedenze da valutare',forgeNone:'Nessuna copia in eccesso oltre al mazzo attuale e al limite normale.',forgeNote:'Controlla le regole effettive della Forgia e i motori futuri; non scambia nulla.',favorites:'Preferite',candidate:'Candidate',pack:'Candidate nelle buste',deck:'Consigli mazzo',deckHeader:'Codex · Supporto mazzo',scope:'Ipotesi sul mazzo attuale, duellante e definizioni delle reliquie attive. Nessuna percentuale o combo garantita.',export:'Esporta JSON',showExport:'Mostra / copia JSON',download:'Scarica JSON',copy:'Copia JSON',copied:'Copiato',unavailable:'Nessuna run singola attiva.',available:'Disponibile in collezione',wanted:'Il tuo segnalino',scores:'Evidenze',count:'copie',owned:'Possedute',inDeck:'Nel mazzo',marked:'Preferite',cards:'carte',relic:'Reliquia',methods:'Solo disponibilità nominale dei materiali; costi, lock e terreno non verificati.',filter:'Consigli Codex',sort:'Priorità Codex',why:'Perché?',packTop:'Migliori candidate delle buste',empty:'Nessun consiglio compatibile in questa vista.',synergy:'Famiglie e riferimenti nel testo',conditionalNote:'Condizionale: verifica materiali e restrizioni di evocazione.',reasons:{'deck-family':'Set code condiviso con il mazzo attuale','deck-reference':'Riferimento testuale a carte/famiglie nel mazzo','signature':'Carta firma del loadout','signature-support':'Connessa alle carte firma','connected-role':'Ruolo ricerca / estensione / recupero / interazione connesso','relic-graph':'Regola reliquia condizionale verificata','relic-graph-conditional':'Il supporto della reliquia resta condizionale','fusion-extra-missing':'Nessun mostro Fusione selezionato nell’Extra','relic-stat':'Corrisponde alla condizione del modificatore','relic-filter':'Corrisponde al filtro della reliquia (condizionale)','relic-method':'La reliquia cita il metodo di evocazione (condizionale)','relic-named':'Citata dalla reliquia (condizionale)','relic-conditional':'Modificatore statistiche condizionale','relic-total':'Contributo reliquie limitato','relic-penalty':'Possibile penalità da reliquia posseduta','materials-proxy':'Controllo nominale dei materiali','materials-missing':'Mancano materiali / magia nominali nel mazzo','materials-unverified':'Materiali non verificati','target-missing':'Nessun bersaglio nominale della ricerca nel mazzo','pool-support':'Carte connesse fisicamente presenti in collezione','pool-conditional':'Coppia in collezione, non nel mazzo selezionato','nominal-extra-role':'Autoevocazione da testo con coppia Extra nominale','board-conditions':'Condizione del terreno e sequenza non verificate','summon-lock':'Restrizione di evocazione stampata: verifica la linea','owned-at-limit':'Possiedi già il limite normale di copie','deck-at-limit':'Mazzo al limite di copie','player-avoid':'Contrassegnata da evitare','unavailable-stock':'Esaurita o bloccata in questo stock','unaffordable':'Non puoi permetterti questo articolo ora'},roles:{search:'Ricerca',extend:'Estensione',recover:'Recupero',interact:'Interazione',tuner:'Tuner'}}};
function locale(){return (document.documentElement?.lang||navigator.language||'en').toLowerCase().startsWith('it')?'it':'en';}
function words(){return LABELS[locale()];}
function el(tag,cls='',text=''){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=='')e.textContent=String(text);return e;}
function button(text,action){const b=el('button','dc-button',text);b.type='button';b.dataset.dcAction=action;return b;}
function badges(result,opts={}){
  const l=words(),box=el('div','dc-badges');box.setAttribute('data-duelist-codex-badges','');
  if(opts.mark!==false&&result.mark===1){const star=el('span','dc-badge dc-player','★');star.title=l.favorite;star.setAttribute('aria-label',l.favorite);box.append(star);}
  if(opts.mark!==false&&result.mark===-1){const no=el('span','dc-badge dc-avoid','✕');no.title=l.avoid;no.setAttribute('aria-label',l.avoid);box.append(no);}
  if(opts.recommendation!==false&&result.recommendation!=='none'&&result.mark!==-1){const recommended=result.recommendation==='suggested';const s=el('span',recommended?'dc-badge dc-suggested':'dc-badge dc-conditional',recommended?'✦':'◇');s.title=recommended?l.recommended:l.conditional;s.setAttribute('aria-label',s.title);box.append(s);}
  return box;
}
const BALANCE_LABELS={en:{'engine-reachable-payoff':'Reachable payoff through existing Deck access','engine-cost-access':'Access with a compatible hand cost','engine-gy-payoff':'GY trigger opens a real payoff','engine-gy-search':'GY trigger searches a compatible resource','engine-banish-extender':'Extends by banishing a compatible GY resource','engine-payoff-interaction':'Interaction with a compatible tribute cost','engine-material-followup':'Summons a compatible piece after using this as Synchro material','engine-battle-recruiter':'Battle recruiter with a compatible target','engine-conflict-gy':'Conflicts with the selected GY engine','engine-missing-response-cost':'Missing compatible response target or cost','engine-missing-recruit-target':'No selected recruitment target; only a fallback body','engine-missing-recovery-target':'No selected recovery target','engine-thin-recovery':'Only one compatible recovery target','engine-situational-response':'Only responds to a specific opposing card','optional-target-missing':'Optional bonus target absent; primary effect remains available','resource-deck-summon':'Summons a compatible monster from the Deck','resource-typed-search':'Searches compatible monsters','resource-typed-recovery':'Revives compatible monsters, subject to printed conditions','resource-material-trigger':'Extends after a compatible material goes to the GY','resource-self-recovery':'Recovers itself with a compatible monster on the field','resource-hand-extension':'Extends from hand on Normal Summon','resource-typed-response':'Interaction with a compatible tribute cost','resource-tuner-extension':'Extends alongside a compatible Tuner','resource-gy-setup':'Sends compatible material to the GY','combo-piece-missing':'Missing a named summoning requirement','lv-pair-missing':'No selected LV progression pair','balance-body':'Helps fill the normal-playable body gap','balance-interaction':'Adds a broadly useful response','balance-draw':'Adds generic draw power','balance-recovery':'Adds generic recovery','balance-direct-access':'Direct tutor, without consuming Normal Summon','balance-search':'Adds a tutor with an available target','balance-engine-access':'Adds nominal engine access','balance-dependent':'Dependent card while standalone bodies are scarce','balance-equip-saturation':'Already many equip cards','balance-high-saturation':'Already many high-level or restricted monsters'},it:{'engine-reachable-payoff':'Payoff raggiungibile dagli accessi già selezionati','engine-cost-access':'Accesso con costo compatibile dalla mano','engine-gy-payoff':'Il trigger al Cimitero apre un payoff reale','engine-gy-search':'Il trigger al Cimitero ricerca una risorsa compatibile','engine-banish-extender':'Estensione bandendo una risorsa compatibile dal Cimitero','engine-payoff-interaction':'Interazione con tributo compatibile','engine-material-followup':'Evoca un pezzo compatibile dopo la Synchro','engine-battle-recruiter':'Recluta in battaglia un bersaglio compatibile','engine-conflict-gy':'Contrasta il motore Cimitero selezionato','engine-missing-response-cost':'Manca il bersaglio o il costo della risposta','engine-missing-recruit-target':'Nessun bersaglio di reclutamento; solo un corpo di ripiego','engine-missing-recovery-target':'Nessun bersaglio di recupero selezionato','engine-thin-recovery':'Un solo bersaglio compatibile di recupero','engine-situational-response':'Risponde solo a una carta specifica avversaria','optional-target-missing':'Bonus opzionale assente; l’effetto primario rimane disponibile','resource-deck-summon':'Evoca dal Deck un mostro compatibile','resource-typed-search':'Cerca mostri compatibili','resource-typed-recovery':'Rianima mostri compatibili, rispettando le condizioni','resource-material-trigger':'Si estende quando un materiale compatibile va al Cimitero','resource-self-recovery':'Si recupera con un mostro compatibile sul terreno','resource-hand-extension':'Estende dalla mano con la Normal Summon','resource-typed-response':'Interazione con tributo compatibile','resource-tuner-extension':'Si estende accanto a un Tuner compatibile','resource-gy-setup':'Invia materiali compatibili al Cimitero','combo-piece-missing':'Manca un requisito nominale di evocazione','lv-pair-missing':'Nessuna coppia di progressione LV selezionata','balance-body':'Colma la carenza di mostri giocabili','balance-interaction':'Aggiunge una risposta versatile','balance-draw':'Aggiunge pescata generica','balance-recovery':'Aggiunge recupero generico','balance-direct-access':'Ricerca diretta, senza usare la Normal Summon','balance-search':'Ricerca con bersaglio disponibile','balance-engine-access':'Aggiunge accesso nominale al motore','balance-dependent':'Carta dipendente mentre mancano mostri giocabili','balance-equip-saturation':'Già molte carte Equipaggiamento','balance-high-saturation':'Già molti mostri di alto livello o vincolati'}};
const XYZ_LABELS={en:{'xyz-rankup-route':'Compatible selected Rank-Up route','xyz-recovery':'Recovers a selected Xyz monster','xyz-level-copy-starter':'Normal Summon plus compatible hand material','xyz-family-extender':'Extends with the selected Xyz family','xyz-level-adjustment':'Adjusts levels for available ranks','xyz-family-search':'Searches the selected engine','xyz-open-field-extender':'Conditional self-Special on an open field','xyz-field-spell-extender':'Self-Special with a Field Spell','xyz-interaction':'Interaction using Xyz materials','xyz-restart':'Recruits selected engine after destruction','xyz-fallback-body':'Generic body, not a connected Xyz engine piece','xyz-missing-rankup-route':'No compatible selected Rank-Up pair','xyz-rankup-materials-unverified':'Base material route unverified','xyz-missing-recovery-route':'No verified nominal Xyz recovery route','structure-missing-target':'Missing selected target family','structure-missing-controller':'Missing required controlled monster type','structure-situational-trigger':'Situational trigger, not generic response'},it:{'xyz-rankup-route':'Percorso Rank-Up compatibile nel mazzo','xyz-recovery':'Recupera un mostro Xyz selezionato','xyz-level-copy-starter':'Normal Summon e materiale compatibile dalla mano','xyz-family-extender':'Estensione con la famiglia Xyz','xyz-level-adjustment':'Allinea i livelli per i ranghi disponibili','xyz-family-search':'Cerca il motore selezionato','xyz-open-field-extender':'Autoevocazione condizionale a campo libero','xyz-field-spell-extender':'Autoevocazione con Terreno','xyz-interaction':'Interazione usando materiale Xyz','xyz-restart':'Recluta il motore dopo distruzione','xyz-fallback-body':'Corpo generico, non pezzo del motore Xyz','xyz-missing-rankup-route':'Manca una coppia Rank-Up compatibile','xyz-rankup-materials-unverified':'Materiali del mostro base da verificare','xyz-missing-recovery-route':'Recupero Xyz nominale non verificato','structure-missing-target':'Manca una famiglia bersaglio nel mazzo','structure-missing-controller':'Manca il tipo di mostro richiesto','structure-situational-trigger':'Trigger situazionale, non risposta generica'}};
for(const lang of ['en','it'])Object.assign(LABELS[lang].reasons,XYZ_LABELS[lang]);
const PLAN_LABELS={en:{'xyz-route-density':'Access to a two-card Xyz route','xyz-family-grave-recovery':'Archetype recovery','limited-pool':'Limited collection · fallback','engine-payoff':'Engine payoff','access':'Access / starters','engine':'Connected engine cards','fallback':'Fallback bodies (only if needed)','material':'Extenders / materials','payoff':'Accessible Extra Deck (nominal)','response':'Interaction','recovery':'Draw / recovery','copy-response-diversity':'Prefer a different response before another copy','copy-response-scarce':'Few other responses in collection','copy-access':'Core access, multiple copies help','copy-extender':'Complementary extender','copy-support':'Support quantity','copy-body':'Body coverage','copy-payoff':'Extra Deck payoff','copy-flex':'Flexible one-copy option','copy-target-reached':'Suggested copy target reached','synchro-gy-setup':'Printed GY setup for selected extenders','synchro-access':'Tuner with a printed extension or revival','synchro-material-extender':'Self-Special with a Tuner','synchro-revival-extender':'Extends a GY revival','synchro-normal-extender':'Extends a Normal Summon','synchro-family-extender':'Extends a supported family','synchro-revival-material':'Eligible recovery material','synchro-tuner-surplus':'Many Tuners; prioritize non-Tuners'},it:{'xyz-route-density':'Accesso a una linea Xyz a due carte','xyz-family-grave-recovery':'Recupero dell’archetipo','limited-pool':'Collezione limitata · ripiego','engine-payoff':'Payoff del motore','access':'Accesso / starter','engine':'Carte del motore collegate','fallback':'Corpi alternativi (solo se servono)','material':'Extender / materiali','payoff':'Extra Deck accessibile (nominale)','response':'Risposte','recovery':'Pescata / recupero','copy-response-diversity':'Prima una risposta diversa, poi un’altra copia','copy-response-scarce':'Poche risposte alternative in collezione','copy-access':'Accesso centrale, più copie aiutano','copy-extender':'Extender complementare','copy-support':'Quantità di supporto','copy-body':'Copertura dei corpi','copy-payoff':'Mostro Extra','copy-flex':'Opzione flessibile in singola copia','copy-target-reached':'Obiettivo copie consigliate raggiunto','synchro-gy-setup':'Prepara il Cimitero per gli extender scelti','synchro-access':'Tuner con estensione o recupero stampato','synchro-material-extender':'Si autoevoca con un Tuner','synchro-revival-extender':'Estende un recupero dal Cimitero','synchro-normal-extender':'Estende una Evocazione Normale','synchro-family-extender':'Estende una famiglia supportata','synchro-revival-material':'Materiale recuperabile','synchro-tuner-surplus':'Molti Tuner: privilegia i non-Tuner'}};
// Card detail: use catalog text and an already-rendered native card art source when available.
 // A fixed-position tooltip avoids clipping by the draft pane. No external fetch or game commands.
let guideTooltip=null,guideAnchor=null,guidePinned=false,guideCloseTimer=null,guideSweep=null;
function hideGuideTooltip(){if(guideCloseTimer){clearTimeout(guideCloseTimer);guideCloseTimer=null;}guideSweep?.disconnect();guideSweep=null;guideAnchor?.removeAttribute('aria-describedby');guideTooltip?.remove();guideTooltip=null;guideAnchor=null;guidePinned=false;}
function showGuideTooltip(anchor,card,context){
 if(guideAnchor===anchor&&guideTooltip){clearTimeout(guideCloseTimer);return;}
 hideGuideTooltip();if(!card||!anchor.isConnected)return;
 const it=locale()==='it',tip=el('aside','dc-guide-tooltip');tip.id='dc-live-card-detail';tip.setAttribute('role','tooltip');
 const native=[...document.querySelectorAll('.cardbtn[data-preview][data-pick]')].find(n=>Number(n.dataset.preview)===Number(card.id));
 const source=native?.querySelector('img')?.getAttribute('src');
 if(source&&!/^javascript:/i.test(source)){const img=el('img','dc-tip-art');img.alt=card.name;img.src=source;tip.append(img);}
 const info=el('div','dc-tip-info');info.append(el('strong','dc-tip-title',card.name));
 const flags=Number(card.data?.type)||0,meta=[];
 if(card.type&&typeof card.type==='string')meta.push(card.type);
 if(card.attribute)meta.push(card.attribute);if(card.race)meta.push(card.race);
 if(Number(card.level)>0)meta.push((flags&8388608?(it?'Rango ':'Rank '):(it?'Livello ':'Level '))+Number(card.level));
 if(flags&1){const atk=card.atk??card.data?.attack,def=card.defense??card.def??card.data?.defense;if(atk!=null)meta.push('ATK '+atk);if(def!=null&&!(flags&67108864))meta.push('DEF '+def);}
 if(meta.length)info.append(el('p','dc-small',meta.join(' · ')));
 info.append(el('p','dc-tip-effect',String(card.desc||'')));
 const row=context.getScore?context.getScore(card.id,'deck'):scoreCard(card.id,context,{location:'deck'});
 if(row?.copyAdvice)info.append(el('p','dc-small',(it?'Nel mazzo / consigliate: ':'In deck / recommended: ')+row.copyAdvice.selected+'/'+row.copyAdvice.target+' · '+(PLAN_LABELS[locale()][row.copyAdvice.reason]||'')));
 if(row){const evidence=row.evidence.find(e=>e.code.startsWith('synchro-'))||row.evidence.find(e=>e.code.startsWith('balance-'))||row.evidence[0];if(evidence)info.append(el('p','dc-tip-reason',describeEvidence(evidence,context)));}
 const close=el('button','dc-tip-close','×');close.type='button';close.setAttribute('aria-label',it?'Chiudi dettaglio':'Close detail');close.addEventListener('click',hideGuideTooltip);tip.append(info,close);document.body.append(tip);guideAnchor=anchor;guideTooltip=tip;anchor.setAttribute('aria-describedby',tip.id);
 const r=anchor.getBoundingClientRect?.();if(r&&typeof window!=='undefined'){
  const width=Math.min(440,Math.max(240,window.innerWidth-20));tip.style.width=width+'px';
  const left=Math.max(10,Math.min(r.left,window.innerWidth-width-10)),h=tip.getBoundingClientRect().height;
  const top=r.bottom+h+10<=window.innerHeight?r.bottom+6:Math.max(10,r.top-h-6);
  tip.style.left=left+'px';tip.style.top=top+'px';
 }
 if(typeof MutationObserver!=='undefined'){guideSweep=new MutationObserver(()=>{if(!anchor.isConnected)hideGuideTooltip();});guideSweep.observe(document.body,{childList:true,subtree:true});}
 tip.addEventListener('pointerenter',()=>clearTimeout(guideCloseTimer));
 tip.addEventListener('pointerleave',()=>{if(!guidePinned)hideGuideTooltip();});
}
function cardDetailName(item,context){
 const a=el('button','dc-guide-card-name',item.name);a.type='button';a.setAttribute('aria-label',item.name+' · '+(locale()==='it'?'dettaglio carta':'card details'));
 const card=context.index.get(Number(item.cardId)),open=()=>showGuideTooltip(a,card,context),later=()=>{if(!guidePinned){clearTimeout(guideCloseTimer);guideCloseTimer=setTimeout(hideGuideTooltip,110);}};
 a.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')open();});a.addEventListener('pointerleave',later);a.addEventListener('focus',open);a.addEventListener('blur',later);
 a.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(guideAnchor===a&&guidePinned){hideGuideTooltip();return;}open();guidePinned=true;if(guideTooltip){guideTooltip.dataset.pinned='true';guideTooltip.setAttribute('role','dialog');guideTooltip.setAttribute('aria-label',card?.name||item.name);}});
 a.addEventListener('keydown',event=>{if(event.key==='Escape'){hideGuideTooltip();event.stopPropagation();}});
 return a;
}
function liveGuidePanel(context){
 const plan=context.getGuide?context.getGuide():liveBuildPlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'}));if(!plan.next&&!plan.atMinimum&&!plan.groups.length&&!context.balance?.active)return null;
 const it=locale()==='it',labels=PLAN_LABELS[locale()],box=el('details','dc-live-guide');
 const next=plan.next;
 const summary=el('summary','dc-guide-summary');
 if(next){summary.append(el('span','dc-guide-kicker',it?'Prossima carta: ':'Next card: '),cardDetailName(next,context),el('span','dc-guide-stage-chip '+(next.conditional?'dc-conditional':'dc-suggested'),(next.conditional?'◇ ':'✦ ')+labels[next.stage]),el('span','dc-guide-count',next.selected+'/'+next.target+' '+(it?'copie consigliate':'recommended copies')));}
 else summary.append(el('span','dc-guide-kicker',plan.atMinimum?(it?'Main completo · rivedi il piano':'Main complete · review plan'):(it?'Non trovo altre carte compatibili · verifica la collezione':'No more compatible picks · review collection')));
 box.append(summary);
 if(next?.route){const r=next.route;box.append(el('p','dc-small',(it?'Coppia per ':'Pair for ')+r.boss+' · '+(r.from*100).toFixed(1)+'% → '+(r.to*100).toFixed(1)+'% '+(it?'prime 5 carte, stima nominale':'opening five, nominal estimate')));}
 box.append(el('p','dc-small',it?'Passa sul nome o toccalo per i dettagli. Consigli e quantità si aggiornano mentre componi il mazzo.':'Hover or tap a name for details. Picks and suggested copy targets update as you build.'));
 const grid=el('div','dc-guide-grid');
 for(const group of plan.groups){
   if(group.id==='fallback'&&plan.atMinimum)continue;
   const section=el('div','dc-guide-stage');section.append(el('strong','',labels[group.id]));const list=el('ul','dc-balance-list');
   for(const c of group.items){const item=el('li','dc-guide-item');item.append(el('span',c.conditional?'dc-conditional':'dc-suggested',c.conditional?'◇':'✦'),cardDetailName(c,context),el('span','dc-small',' '+c.selected+'/'+c.target+' '+(it?'copie':'copies')+' · '+(XYZ_LABELS[locale()][c.reason]||labels[c.reason]||BALANCE_LABELS[locale()][c.reason]||words().reasons[c.reason]||'')));list.append(item);}
   section.append(list);grid.append(section);
 }
 if(plan.paths.length){const routes=el('div','dc-guide-stage');routes.append(el('strong','',it?'Linee materiali disponibili (nominali)':'Available material routes (nominal)'));const list=el('ul','dc-balance-list');for(const p of plan.paths.slice(0,3))list.append(el('li','',p.tuner+' + '+p.material+' → '+p.boss+' · '+p.selected+'/2 '+(it?'nel Main':'in Main')));routes.append(list);grid.append(routes);}
 box.append(grid);
 if(plan.xyzPaths?.length){const routes=el('div','dc-guide-stage');routes.append(el('strong','',it?'Percorsi Xyz (condizionali)':'Xyz paths (conditional)'));for(const p of plan.xyzPaths){routes.append(el('p','dc-small',p.materials.join(' + ')+' → '+p.boss+' · Rank '+p.rank));}box.append(routes);}
 if(plan.copyReview?.length){const review=el('div','dc-guide-stage');review.append(el('strong','',it?'Quantità da rivedere':'Review quantities'));for(const r of plan.copyReview){const item=el('div','dc-guide-item');item.append(cardDetailName(r,context),el('span','dc-small',r.selected+'/'+r.target+' · '+(labels[r.reason]||'')));review.append(item);}box.append(review);}
 if(plan.mode==='synchro'&&!plan.groups.some(g=>g.id==='payoff'))box.append(el('p','dc-small',it?'Completa materiali compatibili prima di scegliere le Synchro.':'Complete compatible materials before choosing Synchro monsters.'));
 box.append(el('p','dc-small',it?'Le quantità sono consigli, non limiti; le linee non sono combo simulate.':'Quantities are guidance, not limits; routes are not simulated combos.'));return box;
}
const EVOLUTION_LABELS={en:{'evolve-connected':'More connected engine roles','evolve-bodies':'Fills playable-body gap','evolve-responses':'Fills response gap','evolve-diversity':'More distinct response types','evolve-recovery':'More recovery','evolve-draw':'More draw','evolve-access':'More direct engine access','evolve-dead':'Fewer unusable cards','evolve-xyz-routes':'More reachable material routes','evolve-dependent':'Fewer dependent cards','evolve-excess':'Reduces excess copies','evolve-size':'Trim above the deck minimum','evolve-power':'Stronger independent body','evolve-extra-access':'Nominally accessible Extra Deck monster'},it:{'evolve-connected':'Più ruoli collegati al motore','evolve-bodies':'Colma la carenza di corpi','evolve-responses':'Colma la carenza di risposte','evolve-diversity':'Risposte più diversificate','evolve-recovery':'Più recupero','evolve-draw':'Più pescata','evolve-access':'Più accesso al motore','evolve-dead':'Meno carte inutilizzabili','evolve-xyz-routes':'Più percorsi materiali','evolve-dependent':'Meno carte dipendenti','evolve-excess':'Riduce copie in eccesso','evolve-size':'Snellisce oltre il minimo','evolve-power':'Corpo indipendente più forte','evolve-extra-access':'Mostro Extra nominalmente accessibile'}};
function evolutionAcceptButton(nativeCtx,snapshot,proposal){
 if(!snapshot)return null;const it=locale()==='it';
 const button=el('button','dc-accept-swap',it?'Accetta':'Accept');button.type='button';
 button.addEventListener('click',async(event)=>{event.preventDefault();event.stopPropagation();button.disabled=true;button.textContent=it?'Applico…':'Applying…';
  const result=await applyEvolution(nativeCtx,proposal,snapshot);
  const labels={applied:it?'Mazzo aggiornato':'Deck updated',stale:it?'Mazzo cambiato: consiglio ricalcolato':'Deck changed: advice refreshed',busy:it?'Modifica in corso':'An edit is in progress','rolled-back':it?'Scambio non accettato: mazzo ripristinato':'Swap rejected: deck restored',partial:it?'Controlla il mazzo: modifica non completata':'Check deck: edit was incomplete',unavailable:it?'Modifiche non disponibili':'Editing unavailable',invalid:it?'Scambio non valido':'Invalid swap'};
  nativeCtx.toast?.(labels[result.status]||labels.invalid);nativeCtx.redraw?.();
 });return button;
}
function quickEvolutionPanel(context,nativeCtx){
 if(!canApplyEvolution(nativeCtx))return null;
 const plan=context.getEvolution?.()||deckEvolution(context),proposal=plan.proposals?.[0]||plan.packages?.[0];
 if(!proposal)return null;
 const snapshot=evolutionSnapshot(nativeCtx),button=evolutionAcceptButton(nativeCtx,snapshot,proposal);if(!button)return null;
 const it=locale()==='it',row=el('div','dc-evolution-quick'),content=el('div','dc-evolution-quick-text');
 const outs=Array.isArray(proposal.remove)?proposal.remove:[proposal.remove],ins=Array.isArray(proposal.add)?proposal.add:proposal.add?[proposal.add]:[];
 content.append(el('strong','',it?'Miglioria consigliata':'Recommended upgrade'));
 const line=el('div','dc-evolution-quick-line');
 for(const c of outs)line.append(cardDetailName(c,context));
 if(ins.length){line.append(el('span','dc-evolution-arrow','→'));for(const c of ins)line.append(cardDetailName(c,context));}
 else line.append(el('span','dc-small',it?'Rimuovi ×1':'Remove ×1'));
 content.append(line);row.append(content,button);return row;
}
function evolutionPanel(context,nativeCtx=null){
 const plan=context.getEvolution?context.getEvolution():deckEvolution(context);
 if(plan.state==='building')return null;
 const it=locale()==='it',labels=EVOLUTION_LABELS[locale()],box=el('details','dc-evolution');
 const top=plan.proposals[0],pack=plan.packages?.[0];
 const snapshot=canApplyEvolution(nativeCtx)?evolutionSnapshot(nativeCtx):null;
 function accept(panel,proposal){const b=evolutionAcceptButton(nativeCtx,snapshot,proposal);if(b)panel.append(b);}

 const summary=el('summary','dc-evolution-summary');
 if(pack){summary.append(el('span','dc-guide-kicker',it?'Evolvi mazzo: ':'Evolve deck: '),el('span','dc-evolution-in',pack.add.length+' '+(it?'carte in sinergia':'cards together')));}
 else if(top){
  summary.append(el('span','dc-guide-kicker',it?'Evolvi mazzo: ':'Evolve deck: '),el('span','dc-evolution-out',top.remove.name));
  if(top.add)summary.append(el('span','', ' → '),el('span','dc-evolution-in',top.add.name));
  else summary.append(el('span','dc-small',it?' · rimuovi una copia':' · trim one copy'));
 }else summary.append(el('span','dc-guide-kicker',it?'Evolvi mazzo · Nessuno scambio evidente':'Evolve deck · No clear upgrade'));
 box.append(summary);
 box.append(el('p','dc-small',it?'Scambi suggeriti tra carte possedute. Ogni alternativa parte dal mazzo attuale; dopo una modifica Codex ricalcola. Premi Accetta per applicare lo scambio; nessuna modifica automatica.':'Suggested exchanges using owned cards. Each alternative starts from the current deck; Codex recalculates after each edit. Press Accept to apply the exchange; nothing is automatic.'));
 const packageAlternatives=el('details','dc-fold');packageAlternatives.append(el('summary','',it?'Altri pacchetti':'Other packages'));
 for(const [packageIndex,p] of (plan.packages||[]).entries()){
  const panel=el('article','dc-evolution-pair'),header=el('strong','',it?'Pacchetto completo · '+p.add.length+' scambi':'Complete package · '+p.add.length+' swaps');
  panel.append(header,el('p','dc-small',it?'Valutato come un unico mazzo finale, non come scambi separati.':'Evaluated as one final deck, not separate swaps.'));
  const grid=el('div','dc-evolution-header'),out=el('div','dc-evolution-tile dc-evolution-out'),inc=el('div','dc-evolution-tile dc-evolution-in');
  out.append(el('span','dc-small',it?'Rimuovi':'Remove'));inc.append(el('span','dc-small',it?'Aggiungi':'Add'));
  for(const c of p.remove)out.append(cardDetailName(c,context));for(const c of p.add)inc.append(cardDetailName(c,context));grid.append(out,el('span','dc-evolution-arrow','→'),inc);panel.append(grid);
  const metrics={dead:it?'Carte inutilizzabili':'Unusable cards',xyzRoutes:it?'Percorsi Xyz':'Xyz routes',connected:it?'Ruoli collegati':'Connected roles',bodyGap:it?'Carenza corpi':'Body gap',interactionGap:it?'Carenza risposte':'Response gap',diversity:it?'Diversità risposte':'Response diversity',access:it?'Accessi':'Access',recovery:it?'Recupero':'Recovery',draw:it?'Pescata':'Draw',dependent:it?'Carte dipendenti':'Dependent cards'};
  const list=el('ul','dc-balance-list');for(const c of p.changes)list.append(el('li','', (metrics[c.code]||c.code)+' · '+c.before+' → '+c.after));for(const link of p.links)list.append(el('li','',context.index.get(link.from)?.name+' → '+context.index.get(link.to)?.name+' · '+(link.kind==='search'?(it?'ricerca':'search'):(it?'evocazione':'summon'))));for(const c of p.conditions)list.append(el('li','dc-warning',context.index.get(c.cardId)?.name+' · '+(c.restriction||(it?'Condizione del terreno':'Board condition'))));panel.append(list);accept(panel,p);(packageIndex===0?box:packageAlternatives).append(panel);
 }
 if((plan.packages?.length||0)>1)box.append(packageAlternatives);
 const singlesPanel=el('details','dc-fold');singlesPanel.append(el('summary','',it?'Scambi singoli alternativi':'Alternative single swaps'));
 for(const p of plan.proposals){
  const card=el('article','dc-evolution-pair'),header=el('div','dc-evolution-header');
  const out=el('div','dc-evolution-tile dc-evolution-out');out.append(el('span','dc-small',it?'Rimuovi ×1':'Remove ×1'),cardDetailName(p.remove,context));header.append(out);
  if(p.add){header.append(el('span','dc-evolution-arrow','→'));const inc=el('div','dc-evolution-tile dc-evolution-in');inc.append(el('span','dc-small',(it?'Aggiungi ×1':'Add ×1')+(p.add.newlyAcquired?(it?' · NUOVA':' · NEW'):'')),cardDetailName(p.add,context));header.append(inc);}
  card.append(header);
  const list=el('ul','dc-balance-list');for(const code of p.reasons){const change=p.changes.find(c=>c.code===code);list.append(el('li','', (labels[code]||code)+(change?' · '+change.before+' → '+change.after:'')));}card.append(list);accept(card,p);
  (pack?singlesPanel:box).append(card);
 }
 if(pack&&plan.proposals.length)box.append(singlesPanel);
 if(!plan.proposals.length&&!plan.packages?.length)box.append(el('p','dc-small',it?'Nessuna alternativa valutata migliora abbastanza senza indebolire i ruoli protetti. Controlla dopo i prossimi acquisti.':'No evaluated alternative improves enough without weakening protected roles. Check again after your next purchases.'));
 box.append(el('p','dc-small',it?'Il confronto è statico: nessuna promessa di win rate o combo verificata.':'Static comparison: no win-rate or verified combo claim.'));
 return box;
}
function describeEvidence(e,context){
  const l=words(),label=l.reasons[e.code]||BALANCE_LABELS[locale()][e.code]||PLAN_LABELS[locale()][e.code]||e.code;
  const extra=[];
  if(e.cardIds?.length)extra.push(e.cardIds.map(id=>context.index.get(Number(id))?.name||id).join(', '));
  if(e.setupIds?.length)extra.push((locale()==='it'?'Setup: ':'Setup: ')+e.setupIds.map(id=>context.index.get(Number(id))?.name||id).join(', '));
  if(e.relic){const r=context.relics.find(x=>x.key===e.relic);extra.push(r?.name||e.relic);}
  if(e.graph){const g=e.graph,it=locale()==='it';const fmt=x=>String(x).replaceAll('-',' ');for(const n of g.nodes||[]){extra.push(`${fmt(n.role)}: ${n.status==='conditional'?(it?'condizionale':'conditional'):(it?'risorsa mancante':'missing resource')}`);for(const r of n.requirements||[])extra.push(`${fmt(r.code)} ${r.found}/${r.required}`);}for(const [label,items] of [[it?'Condizioni':'Conditions',g.conditions],[it?'Costi':'Costs',g.costs],[it?'Risultati':'Results',g.results],[it?'Vincoli':'Locks',g.locks]])if(items?.length)extra.push(`${label}: ${items.map(fmt).join(', ')}`);if(e.fusionRecipe?.length)extra.push((it?'Componenti (ricetta, non effetti ereditati)':'Components (recipe, not inherited effects)')+': '+e.fusionRecipe.join(', '));}
  if(e.method)extra.push(e.method);
  if(e.stat&&e.value!=null)extra.push(`${String(e.stat).toUpperCase()} ${e.value>0?'+':''}${e.value}`);
  if(Array.isArray(e.missing)&&e.missing.length)extra.push(e.missing.join(', '));
  if(e.targets?.length)extra.push(e.targets.map(t=>typeof t==='object'?`${context.index.get(Number(t.partnerId))?.name||t.partnerId} + ${context.index.get(Number(t.extraId))?.name||t.extraId} (${t.method})`:t).join(', '));
  if(e.premise)extra.push(e.premise);if(e.restriction)extra.push(e.restriction);
  if(e.code.startsWith('resource-')&&e.conditional)extra.push(locale()==='it'?'Condizioni da rispettare in duello':'Conditions apply in duel');
  if(e.roles?.length)extra.push(e.roles.map(r=>l.roles[r]||r).join(', '));
  return `${label}${extra.length?' · '+extra.join(' · '):''}`;
}
function cardRow(row,context){
  const l=words(),li=el('li','dc-card-row');const name=el('strong','',row.name);const top=el('div','dc-card-name');top.append(name,badges(row));li.append(top);
  const summary=el('p','dc-small',`${l.owned}: ${row.owned} · ${l.inDeck}: ${row.inDeck}${row.copyAdvice?' / '+row.copyAdvice.target+' '+(locale()==='it'?'consigliate':'recommended'):''} · Codex ${row.score} pt`);li.append(summary);
  const desc=el('details','dc-evidence'),sum=el('summary','',l.why);desc.append(sum);
  const reasons=el('ul','dc-reason-list');for(const e of row.evidence.filter(x=>x.code!=='relic-total'))reasons.append(el('li','',describeEvidence(e,context)));
  for(const w of row.warnings)reasons.append(el('li','dc-warning',describeEvidence(w,context)));
  if(!reasons.childElementCount)reasons.append(el('li','',l.marked));desc.append(reasons);li.append(desc);return li;
}
function packRow(p){const l=words(),li=el('li','dc-pack-row');li.append(el('strong','',p.name),el('p','dc-small',`★ ${p.favorites} · ✦ ${p.suggested} · ${l.catalog}: ${p.possibleCards}`));if(p.top.length)li.append(el('p','dc-small',p.top.map(x=>x.name).join(' · ')));return li;}
function balancePanel(context){
 const b=context.balance;if(!b?.active)return null;
 const it=locale()==='it',box=el('details','dc-balance'),status=b.bodyGap>0?(it?'Servono mostri giocabili':'Needs playable bodies'):b.interactionGap>0?(it?'Servono risposte':'Needs interaction'):(it?'Copertura di base buona':'Basic coverage looks good');
 box.append(el('summary','', (it?'Bilanciamento':'Deck balance')+' · '+status));
 box.append(el('p','dc-small',it?`Main ${b.main} / obiettivo ${b.planningMinimum} · Mostri ${b.monsters} · Corpi giocabili ${b.bodies} · Risposte ${b.interaction}`:`Main ${b.main} / planning target ${b.planningMinimum} · Monsters ${b.monsters} · Playable bodies ${b.bodies} · Responses ${b.interaction}`));
 box.append(el('p','dc-small',it?`Pescata ${b.draw} · Tutor ${b.search} · Recupero ${b.recovery} · Dipendenti ${b.dependent}`:`Draw ${b.draw} · Tutors ${b.search} · Recovery ${b.recovery} · Dependent ${b.dependent}`));
 if(b.openingNoBody!=null)box.append(el('p','dc-small',(it?'Mano da 5 senza corpi individuati: ':'5-card hand without identified playable bodies: ')+(100*b.openingNoBody).toFixed(1)+'% · '+(it?'stima, non brick rate':'proxy, not brick rate')));
 const plan=balancePlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'}));
 if(plan?.additions.length){box.append(el('strong','',it?'Priorità dalla collezione':'Collection priorities'));const list=el('ul','dc-balance-list');for(const candidate of plan.additions)list.append(el('li','',candidate.name+' · '+candidate.reasons.map(code=>BALANCE_LABELS[locale()][code]||code).join(', ')));box.append(list);}

 box.append(el('p','dc-small',it?'Indicatori euristici, non vincoli: non modificano mai il mazzo, le stelle o le regole del gioco.':'Heuristic guidance, not a legality check. Never changes your deck, marks or game rules.'));
 return box;
}
function advicePanel(context,ranked,packRows=[],scope='shop'){
  const l=words(),root=el('section','dc-panel');root.dataset.dcPanel=scope;
  const header=el('p','dc-subtitle',`${context.character?.name||''} · ${context.variant?context.loadout?.name||'':context.character?.loadout_name||context.loadout?.name||''}`);
  if(header.textContent.replace(/[ ·]/g,''))root.append(header);
  const legend=el('div','dc-legend');legend.append(el('span','dc-player','★ '+l.favorite),el('span','dc-suggested','✦ '+l.recommended),el('span','dc-conditional','◇ '+l.conditional),el('span','dc-avoid','✕ '+l.avoid));root.append(legend);
  root.append(el('p','dc-small',l.scope));
  const balance=balancePanel(context);if(balance&&scope!=='deck')root.append(balance);
  const picks=ranked.filter(x=>x.recommendation!=='none'||x.mark!==0).slice(0,20);
  if(picks.length){const list=el('ol','dc-list');picks.forEach(x=>list.append(cardRow(x,context)));root.append(list);}else root.append(el('p','dc-small',l.empty));
  if(packRows.length){const d=el('details','dc-fold'),s=el('summary','',l.packTop);d.append(s);const ol=el('ol','dc-list');packRows.slice(0,8).forEach(p=>ol.append(packRow(p)));d.append(ol);root.append(d);}
  const forge=el('details','dc-fold'),f=el('summary','',l.forge);forge.append(f);const surplus=forgeHints(context);forge.append(el('p','dc-small',l.forgeNote));if(surplus.length){const ul=el('ul','dc-reason-list');surplus.forEach(c=>ul.append(el('li','',`${c.name} × ${c.copies}`)));forge.append(ul);}else forge.append(el('p','dc-small',l.forgeNone));root.append(forge);
  const actions=el('div','dc-actions');actions.append(button(l.showExport,'export'));root.append(actions);return root;
}
function forgeAdvicePanel(context,report){
 const it=locale()==='it',root=el('section','dc-panel');root.dataset.dcPanel='forge';
 const title=report.verified?(it?'Forgia · Carte acquisibili':'Forge · Available acquisitions'):(it?'Forgia · Disponibilità non verificata':'Forge · Availability not verified');
 root.append(el('h3','',title));
 const status={available:it?'Catalogo e costi letti dalla Forgia.':'Catalog and cost read from the Forge.',closed:it?'La Forgia non è disponibile in questa tappa.':'Forge is closed at this stage.','not-in-shop':it?'Apri lo shop per verificare la Forgia.':'Open the shop to check Forge.',stale:it?'La collezione è cambiata. Riapri il consiglio.':'Collection changed. Reopen this advice.','unsupported-version':it?'Versione della Forgia non ancora verificata.':'Forge version is not yet verified.',unverified:it?'Catalogo non verificato; le carte sotto sono solo idee.':'Catalog not verified; cards below are ideas only.'};
 root.append(el('p','dc-small',status[report.status]|| (it?'Forgia non disponibile.':'Forge unavailable.')));
 root.append(el('p','dc-small',it?'Le carte da acquisire sono distinte da quelle possedute. Ogni proposta è indipendente; verifica nuovamente la Forgia dopo uno scambio. Nessuno scambio automatico.':'Acquisitions are separate from owned cards. Each proposal is independent; recheck Forge after a trade. No automatic exchanges.'));
 if(report.cost!=null)root.append(el('p','dc-guide-count',(it?'Costo per carta: ':'Cost per card: ')+report.cost+(it?' carte':' cards')));
 for(const row of report.targets||[]){
  const panel=el('article','dc-evolution-pair'),header=el('strong','',row.name);panel.append(header,el('p','dc-small',(row.recommendation==='suggested'?'✦ ':'◇ ')+(it?'Possedute / nel mazzo: ':'Owned / in deck: ')+row.owned+'/'+row.inDeck));
  const evidence=el('p','dc-small',row.reasonCodes.map(code=>BALANCE_LABELS[locale()][code]||PLAN_LABELS[locale()][code]||words().reasons[code]||code).slice(0,4).join(' · '));panel.append(evidence);if(row.sourceLabels?.length)panel.append(el('p','dc-small',(it?'Origine: ':'Source: ')+row.sourceLabels.slice(0,3).join(' · ')));
  const payment={covered:it?'Materiali a basso costo individuati':'Low-cost sacrifices found',review:it?'Possibile, ma controlla i sacrifici manualmente':'Possible, review sacrifices manually',insufficient:it?'Materiali insufficienti':'Insufficient eligible cards',unverified:it?'Disponibilità e costo non confermati':'Availability and cost unconfirmed'};
  panel.append(el('p',row.payment==='covered'?'dc-evolution-in':'dc-small',payment[row.payment]||''));
  if(row.lowCostSacrifices?.length){const list=el('ul','dc-balance-list');for(const c of row.lowCostSacrifices)list.append(el('li','',c.name+' × '+c.copies));panel.append(list);}
  root.append(panel);
 }
 if(!report.targets?.length)root.append(el('p','dc-small',it?'Nessun bersaglio utile verificato.':'No verified useful target.'));
 const actions=el('div','dc-actions');actions.append(button(words().showExport,'export'));root.append(actions);return root;
}
function bindExport(root,makeData){
  if(!root)return;
  const trigger=root.querySelector('[data-dc-action="export"]');
  if(!trigger||trigger.dataset.dcBound)return;trigger.dataset.dcBound='1';
  trigger.addEventListener('click',()=>{
    const l=words();let box=root.querySelector('.dc-export');if(box){box.hidden=!box.hidden;return;}
    box=el('section','dc-export');const area=el('textarea','dc-json');area.readOnly=true;area.rows=6;area.setAttribute('aria-label',l.export);area.value=JSON.stringify(makeData(),null,2);box.append(area);
    const controls=el('div','dc-actions');const copy=button(l.copy,'copy'),download=button(l.download,'download');controls.append(copy,download);box.append(controls);root.append(box);
    copy.addEventListener('click',async()=>{try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(area.value);copy.textContent=l.copied;return;}}catch{}area.focus();area.select();});
    download.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([area.value],{type:'application/json'}));const a=el('a','');a.href=url;a.download='duelist-codex-export.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);});
  });
}
// Lexicographic ordering: player mark outranks every numerical score; explicit exclusion always last.
function codexTier(row){if(!row)return 3;if(row.mark===-1)return 4;if(row.mark===1)return 0;if(row.recommendation==='suggested')return 1;if(row.recommendation==='conditional')return 2;return 3;}
function rankKey(row){return row?(4-codexTier(row))*101+row.score:-1;}
function adviceTier(row){if(!row)return 2;if(row.mark===-1)return 3;if(row.recommendation==='suggested')return 0;if(row.recommendation==='conditional')return 1;return 2;}
function compareGuide(a,b,context){
 const guide=context.getGuide?context.getGuide():liveBuildPlan(context,id=>context.getScore?context.getScore(id,'deck'):scoreCard(id,context,{location:'deck'}));
 if(a?.mark===-1||b?.mark===-1)return (a?.mark===-1)-(b?.mark===-1);
 // The sole current next card is first. Every other suggestion precedes conditional and neutral cards.
 const tier=adviceTier(a)-adviceTier(b);if(tier)return tier;
 const next=(b?.cardId===guide.next?.cardId)-(a?.cardId===guide.next?.cardId);if(next)return next;
 const weight=row=>{
   if(!row)return 0;
   const order=guide.next?[guide.next.stage,...guide.groups.map(g=>g.id).filter(k=>k!==guide.next.stage)]:guide.groups.map(g=>g.id);
   let bonus=0;
   for(let i=0;i<order.length;i++){const group=guide.groups.find(g=>g.id===order[i]),j=group.items.findIndex(c=>c.cardId===row.cardId);if(j>=0){bonus=(order.length-i)*4-j;break;}}
   return (Number(row.score)||0)+(Number(row.balancePriority)||0)+bonus;
 };
 return weight(b)-weight(a)||(Number(b?.score)||0)-(Number(a?.score)||0)||(Number(a?.cardId)||0)-(Number(b?.cardId)||0);
}
function compareBalance(a,b){return adviceTier(a)-adviceTier(b)||(Number(b?.balancePriority)||0)-(Number(a?.balancePriority)||0)||(Number(b?.score)||0)-(Number(a?.score)||0)||(Number(a?.cardId)||0)-(Number(b?.cardId)||0);}
function compareCodex(a,b){return codexTier(a)-codexTier(b)||(Number(b?.score)||0)-(Number(a?.score)||0)||(Number(a?.cardId)||0)-(Number(b?.cardId)||0);}
export {words,el,locale,liveGuidePanel,evolutionPanel,quickEvolutionPanel,badges,advicePanel,bindExport,rankKey,compareCodex,codexTier,balancePanel,compareBalance,compareGuide};
