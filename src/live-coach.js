import {incomingEffects,effectEdges,effectTargets,effectConflict} from './effect-graph.js';
import {roles} from './engine.js';
import {balanceProfile} from './balance.js';
import {locale} from './ui.js';
/*
 * Codex Live: presentation-only adapter for the released 0.2.71 solo campaign
 * markup. No engine, no hidden zones, no native response/click/command calls.
 * "Offered" means an enabled control actually rendered by the game's UI.
 * Other lines are clearly labeled hypotheses. Unrecognized UI abstains.
 */
const LIVE_LABELS={
 it:{coach:'Coach ✦',title:'Coach · Duello',close:'Chiudi',refresh:'Aggiorna consiglio',disclaimer:'Solo interfaccia visibile. Non esegue mosse né simula risoluzioni.',offered:'Opzione mostrata dal gioco',conditional:'Ipotesi di giocata',check:'Verifica il prossimo passo',wait:'Attendi una scelta disponibile nel gioco.',noContext:'Stato non riconosciuto: nessun consiglio.',changed:'Il campo è cambiato. Aggiorno il consiglio quando il gioco mostra una nuova scelta.',useful:'Utile',notUseful:'Non utile',recorded:'Feedback registrato in Review',options:'Opzioni visibili',hand:'Mano',field:'Campo',enemy:'Avversario',relics:'Reliquie in gioco',faceDown:'coperte',noCards:'Nessuna carta visibile',unknown:'Non verificato',note:'Il Coach non conosce carte nascoste, Normal Summon residua o tutti i lock. Verifica costi, catene e bersagli nell’interfaccia.'},
 en:{coach:'Coach ✦',title:'Coach · Duel',close:'Close',refresh:'Refresh hint',disclaimer:'Visible interface only. Never plays moves or simulates resolution.',offered:'Option shown by the game',conditional:'Play hypothesis',check:'Check the next step',wait:'Wait for a choice to be available.',noContext:'Unrecognized state: no advice.',changed:'Board changed. Refreshes when the game presents a new choice.',useful:'Helpful',notUseful:'Not helpful',recorded:'Feedback saved in Review',options:'Visible options',hand:'Hand',field:'Field',enemy:'Opponent',relics:'Relics in play',faceDown:'face-down',noCards:'No visible cards',unknown:'Unverified',note:'Coach does not know hidden cards, remaining Normal Summons or every lock. Verify costs, chains and targets in the game.'}
};
const liveText=x=>String(x??'').replace(/\s+/g,' ').trim().slice(0,200);
const liveNorm=x=>liveText(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const liveCardId=x=>{const n=Number(x);return Number.isSafeInteger(n)&&n>0&&n<=999999999?n:null;};
const liveNumber=x=>{const v=liveText(x).replace(/[,.\s]/g,'');return /^\d+$/.test(v)&&Number.isSafeInteger(Number(v))?Number(v):null;};
const liveArray=(root,sel)=>[...root.querySelectorAll(sel)];
function liveShown(x){
 if(!x||x.hidden||x.closest('[hidden],[aria-hidden="true"]'))return false;
 if(typeof x.checkVisibility==='function'){try{if(!x.checkVisibility({checkOpacity:false,checkVisibilityCSS:true}))return false;}catch{}}
 return true;
}
const liveEnabled=x=>liveShown(x)&&!x.disabled&&x.getAttribute('aria-disabled')!=='true';
function liveCampaign(api,doc){
 if(typeof api?.screen!=='function'||api.screen()!=='duel'||typeof api.state!=='function')return null;
 const run=api.state()?.run;const version=typeof api.content==='function'?(api.content()?.gameVersion||api.content()?.version):null;
 if(typeof version==='string'&&/^0\.\d+\.\d+$/.test(version)&&version!=='0.2.71'&&version!=='0.2.70')return null;
 if(!run||run.stage!=='duel'||run.sandbox||!run.started_at||!run.duel||!Array.isArray(run.selected)||!run.selected.length||!Array.isArray(run.pool))return null;
 if(run.tag||run.online||run.pvp||/tag|online|pvp|collector|draft-duel|replay|sandbox/i.test(String(run.history_mode||'')+' '+String(run.mode||'')+' '+String(run.historyMode||'')))return null;
 const root=doc.querySelector('#app > .duel');
 if(!root||root.querySelector('.duel-room-code,.cpu-hand,[data-cpu],.replay-controls,.collector-response-overlay,[data-tag]')||!root.querySelector('.duel-main .mat')||!root.querySelector('.duel-main > .hand')||!root.querySelector('.duel-main .lpbar')||!root.querySelector('.phases [data-phase]')||!root.querySelector('.duel-tools-right [data-do="duel-options"]'))return null;
 // Both native controls and actual campaign identity required. No free duel,
 // tutorial, watch/replay, online or two-sided test session.
 return {root,scope:[run.started_at,run.character,run.round,run.loop].join(':'),runRef:String(run.started_at),variant:Number(run.variant)||0,round:Number(run.round)||0};
}
function liveCatalogCard(node,context,fromHand=false){
 const id=liveCardId(node.getAttribute('data-code')||node.getAttribute('data-preview'));
 const text=liveText(node.querySelector('img')?.getAttribute('alt')||node.querySelector('span')?.textContent);
 if(!id||!text||/^(hidden card|face-down card|carta coperta|carta nascosta|card|carta)$/i.test(text))return null;
 const card=context?.index?.get(id);
 // DOM names can be localized, scripted or randomized. Only printed
 // metadata from a matching visible card is used to infer card effects.
 const reliable=!!card&&liveNorm(card.name)===liveNorm(text)&&!node.querySelector('.hand-misprint,.misprint,.masked-badge')&&!node.classList.contains('masked');
 return {id,name:text,card:reliable?card:null,faceUp:fromHand||node.hasAttribute('data-frame'),negated:node.classList.contains('negated'),defense:node.classList.contains('defense'),atk:liveNumber(node.querySelector('.power [data-stat="attack"]')?.textContent),def:liveNumber(node.querySelector('.power [data-stat="defense"]')?.textContent),canAttack:!fromHand&&node.classList.contains('can-attack'),reactions:node.classList.contains('reaction-available')?liveText(node.getAttribute('aria-label')):'',forced:node.hasAttribute('data-reaction-forced')};
}
function readLiveDuel(root,context,doc=root.ownerDocument){
 const hand=liveArray(root,'.duel-main > .hand > [data-hand]').filter(liveShown).map(x=>liveCatalogCard(x,context,true)).filter(Boolean);
 const own=[],enemy=[];let ownHidden=0,ownMonsterCount=0,enemyHidden=0,enemyMonsters=0,enemyBackRow=0;
 for(const z of liveArray(root,'.mat .zone[data-zone]').filter(liveShown)){
  const [side,loc]=String(z.getAttribute('data-zone')||'').split(',').map(Number);
  if(![0,1].includes(side)||![4,8].includes(loc)||z.classList.contains('empty')||!z.querySelector('img'))continue;
  if(side===1){if(loc===4)enemyMonsters++;if(loc===8)enemyBackRow++;}else if(loc===4)ownMonsterCount++;
  // Never read the ID, alt text or stats of an opponent face-down or masked
  // card, even when the game internally populated a known data-code attribute.
  if(side===1&&(!z.hasAttribute('data-frame')||z.querySelector('.masked-badge,.cpu-set-badge'))){enemyHidden++;continue;}
  const row=liveCatalogCard(z,context);
  if(!row){if(side===0)ownHidden++;else enemyHidden++;continue;}
  row.location=loc===4?'monster':'spell';(side===0?own:enemy).push(row);
 }
 const relicMap=new Map();
 for(const x of liveArray(root,'.active-relic-strip button[aria-label]').filter(liveShown)){
  const label=liveText(x.getAttribute('aria-label'));const id=liveText(x.getAttribute('data-relic'));
  if(id&&!relicMap.has(id))relicMap.set(id,{id,label,usable:x.classList.contains('usable')&&!x.classList.contains('negated')&&!x.classList.contains('used'),negated:x.classList.contains('negated'),used:x.classList.contains('used')});
 }
 const curses=liveArray(root,'.active-curse-strip button[aria-label]').filter(liveShown).map(x=>liveText(x.getAttribute('aria-label')));
 // Native pile buttons expose counts and a summon-ready class. Never
 // read the pile's data-preview, card image, deck top or contents.
 const piles={};
 for(const k of ['extra','grave','banished']){const el=root.querySelector('.zone.pile[data-pile="0,'+k+'"]');if(liveShown(el))piles[k]={count:liveNumber(el.querySelector('.count')?.textContent),ready:el.classList.contains('summon-ready')&&liveEnabled(el)};}
 const phases=liveArray(root,'.phases [data-phase]').filter(liveShown);
 const phase=liveText(phases.find(x=>x.classList.contains('active'))?.textContent)||'?';
 const phaseChoices=phases.filter(liveEnabled).map(x=>liveText(x.textContent));
 const ownTurn=!!root.querySelector('.field-character.own.fx-turn')||phaseChoices.some(x=>/^(BP|MP2|EP)$/i.test(x));
 const enemyTurn=!!root.querySelector('.field-character:not(.own).fx-turn');
 const hp={own:liveNumber(root.querySelector('.lpbar .life:not(.enemy) strong')?.textContent),enemy:liveNumber(root.querySelector('.lpbar .life.enemy strong')?.textContent)};
 const turn=liveNumber(root.querySelector('.lpbar .turn b')?.textContent);
 const prompt=liveArray(root,'.prompt,.field-selection,.field-reaction,.reaction-picker,.return-prompt').find(liveShown);
 const heading=liveText(prompt?.querySelector('.pick-heading h3,h3,.field-selection-panel strong,.reaction-context')?.textContent||prompt?.getAttribute('aria-label'));
 const source=liveText(prompt?.querySelector('.pick-heading small')?.textContent);
 const targets=[];
 if(prompt)for(const e of liveArray(prompt,'button.cardbtn[data-target][data-preview]').filter(liveEnabled)){
  if(e.querySelector('.card-place.enemy,.misprint')||e.classList.contains('selected'))continue;
  const place=liveText(e.querySelector('.card-place')?.textContent),name=liveText(e.querySelector('span')?.textContent),id=liveCardId(e.getAttribute('data-preview')),card=id&&context?.index?.get(id);
  if(!card||!name||liveNorm(name)!==liveNorm(card.name)||/hidden|face-down|copert|nascost/i.test(name))continue;
  targets.push({id,name,place,card});
 }
 // Native action popups are presented outside #app. Do not query their
 // internal responses; inspect only enabled text controls.
 const pop=liveArray(doc,'.action-pop').find(liveShown);
 const popChoices=pop?liveArray(pop,'button[data-act]').filter(liveEnabled).map(x=>liveText(x.querySelector('b')?.textContent||x.textContent)).filter(Boolean):[];
 const inspected=liveText(root.querySelector('.inspection h3')?.textContent);
 const inspectedCard=enemy.some(c=>liveNorm(c.name)===liveNorm(inspected))?null:[...hand,...own].find(c=>liveNorm(c.name)===liveNorm(inspected))||null;
 const reactionPicker=liveArray(root,'.reaction-picker button').filter(liveEnabled).map(e=>liveText(e.querySelector('span')?.textContent)).filter(Boolean);
 const reactions=[...hand,...own].filter(c=>c.reactions).map(c=>({name:c.name,id:c.id,label:c.reactions,forced:c.forced}));
 const pickCount=liveText(prompt?.querySelector('.pick-count')?.textContent);
 return {hand,own,enemy,piles,ownHidden,ownMonsterCount,enemyHidden,enemyMonsters,enemyBackRow,relics:[...relicMap.values()],curses,phase,phaseChoices,ownTurn:ownTurn&&!enemyTurn,enemyTurn,turn,hp,prompt:prompt?{heading,source,pickCount,targets,reaction:!!root.querySelector('.field-reaction')}:null,popChoices,inspectedCard,reactionPicker,reactions};
}
const liveNamed=(list,name)=>list.some(c=>liveNorm(c.name)===liveNorm(name));
const liveFamily=(c,word)=>liveNorm(c?.name).includes(liveNorm(word));
const liveRole=(c,role)=>c?.card?roles(c.card).includes(role)||(role==='search'&&/add.{0,160}from (?:your |the )?deck(?: or (?:your |the )?(?:graveyard|gy))? to (?:your |the )?hand/.test(liveNorm(c.card.desc))):false;
const liveOwnMonsters=v=>v.own.filter(c=>c.location==='monster'&&c.faceUp);
const liveCardType=c=>Number(c?.card?.data?.type)||0;
function liveSearchRank(target,v,context){
 const c=target.card,monsters=liveOwnMonsters(v),hand=v.hand,ownedNames=hand.map(x=>liveNorm(x.name)),family=monsters.some(x=>liveFamily(x,'Chronomaly'));
 const effect=liveNorm(c.desc),name=liveNorm(c.name),p=balanceProfile(c,context?.deck||[]),hasBodies=v.ownMonsterCount>0;
 let score=0,reasons=[];
 // Stage-aware, not acquisition scoring. Current cards in hand matter.
 if(!hasBodies&&p.normalBody){score+=4;reasons.push('normal-body');}
 if(p.search||p.directTutor){score+=3;reasons.push('access');}
 if(p.nominalAccess){score+=2;reasons.push('extension');}
 if(p.recovery&&hasBodies){score+=1;reasons.push('recovery');}
 if(ownedNames.includes(name)){score-=4;reasons.push('duplicate-hand');}
 if(p.dependent&&!p.normalBody){score-=2;reasons.push('dependent');}
 if(name==='chronomaly crystal bones'){if(v.enemyMonsters>0&&v.ownMonsterCount===0){score+=8;reasons.push('bones-live-condition');}else{score-=5;reasons.push('bones-field-condition');}}
 if(name==='chronomaly moai'){if(family){score+=7;reasons.push('moai-field-condition');}else score-=4;}
 if(name==='chronomaly tula guardian'){if(v.own.some(x=>x.location==='spell'&&x.faceUp&&liveNorm(x.card?.race)==='field')||v.enemy.some(x=>x.location==='spell'&&x.faceUp&&liveNorm(x.card?.race)==='field')){score+=5;reasons.push('field-spell-present');}else score-=4;}
 if(name==='chronomaly gordian knot'&&hand.some(x=>liveFamily(x,'Chronomaly')&&!liveFamily(x,'Gordian Knot'))){score+=6;reasons.push('gordian-hand-line');}
 if(name==='chronomaly nebra disk'&&!ownedNames.includes(name)){score+=3;reasons.push('nebra-access');}
 if(name==='battlewasp - sting the poison'&&hand.some(x=>liveFamily(x,'Battlewasp'))){score+=5;reasons.push('sting-access');}
 if(name==='speedroid terrortop'&&v.ownMonsterCount===0){score+=7;reasons.push('terrortop-empty-field');}
 if(/cannot special summon|cannot normal summon/.test(effect))reasons.push('printed-lock');
 // Reuse Builder's printed effect graph, but only connect cards actually
 // visible in hand/field. These points are hypotheses, never native legality.
 const visible=[...v.hand,...v.own].filter(x=>x.card&&!x.negated).map(x=>x.card);
 if(incomingEffects(c,visible).some(e=>e.kind==='summon'&&e.zone.includes('hand'))){score+=4;reasons.push('visible-hand-access');}
 if(effectEdges(c).some(e=>e.kind==='summon'&&e.zone.includes('hand')&&effectTargets(c,v.hand.filter(x=>x.card).map(x=>x.card),e).length)){score+=3;reasons.push('visible-hand-partner');}
 if(effectConflict(c,context?.deck||[])){score-=6;reasons.push('deck-conflict');}
 const advice=context?.getScore?.(target.id,'deck');if(advice?.recommendation==='suggested')score+=2;if(advice?.mark===-1)score-=3;
 return {...target,score,reasons};
}
function liveHint(view,context,lang='en'){
 const it=lang==='it',out=(kind,rule,title,reason,cardId=null)=>({kind,rule,title,reason,cardId,evidenceKind:kind==='offered'?'visible-ui-option':kind==='conditional'?'visible-board-hypothesis':'abstention'});
 if(!view||view.turn==null||view.phase==='?'||!['own','enemy','hand','reactions','reactionPicker','popChoices','relics'].every(k=>Array.isArray(view[k])))return out('check','unknown-ui',it?'Interfaccia non riconosciuta':'Unrecognized interface',it?'Non posso verificare lo stato del duello.':'Cannot verify this duel state.');
 const t=view.prompt,own=liveOwnMonsters(view);
 if(t?.reaction||view.reactions.length||view.reactionPicker.length){
  const forced=view.reactions.find(x=>x.forced);
  if(forced)return out('offered','forced-reaction',it?'Effetto obbligatorio disponibile':'Mandatory effect available',forced.name+' · '+(it?'Completa la catena richiesta dal gioco.':'Complete the mandatory chain offered by the game.'),forced.id);
  const red=view.reactions.find(c=>c.id===26118970),black=view.reactions.find(c=>c.id===73580471);
  if(red&&black&&view.enemyMonsters+view.enemyBackRow>0)return out('conditional','rose-chain',it?'Valuta Red Rose prima di Black Rose':'Consider Red Rose before Black Rose',it?'Entrambi gli effetti sono mostrati. Se vuoi ripulire, Red CL1 e Black CL2 possono lasciare il bersaglio di recupero dopo il wipe; verifica costi, altre catene e campo proprio.':'Both effects are shown. If wiping is useful, Red CL1 then Black CL2 can leave the recovery target after the wipe; check costs, other chains and your board.',red.id);
  return out('check','chain-check',it?'Controlla la catena':'Review the chain',it?'Il gioco mostra effetti attivabili. Prima valuta bersaglio, costo, priorità e ciò a cui rispondi; non suggerisco di negare o passare alla cieca.':'The game shows available effects. Check target, cost, priority and the triggering action; I will not blindly negate or pass.');
 }
 if(t){
  const addOne=/^(add 1 card to your hand|aggiungi 1 carta alla tua mano|aggiungi una carta alla tua mano)$/i.test(t.heading);
  const countOk=!t.pickCount||/^0\s*\/\s*1$/.test(t.pickCount);
  if(addOne&&countOk&&t.targets.length&&context){
   const ranked=t.targets.map(x=>liveSearchRank(x,view,context)).sort((a,b)=>b.score-a.score||a.id-b.id);
   const first=ranked[0],second=ranked[1];
   if(first.score>=3&&(!second||first.score>second.score))return out('offered','search-target',it?'Valuta '+first.name:'Consider '+first.name,it?'È tra i bersagli mostrati. Priorità stimata con mano attuale, accesso al motore e risorse; non è una combo garantita.':'It is among the displayed targets. Ranked for current hand, engine access and resources; no guaranteed combo.',first.id);
   return out('check','search-uncertain',it?'Scegli il pezzo che completa la mano':'Choose the missing piece',it?'Più opzioni comparabili; nessuna scelta nettamente verificabile.':'Several comparable options; no clearly superior verified pick.');
  }
  return out('check','selection-check',it?'Completa la selezione del gioco':'Complete the game’s selection',t.heading|| (it?'Materiali, costi e bersagli richiedono conferma nativa.':'Materials, costs and targets require native confirmation.'));
 }
 if(view.popChoices.length&&view.inspectedCard){
  const c=view.inspectedCard,act=view.popChoices.find(x=>/^(activate|attiva)(\b|$)/i.test(x)),summon=view.popChoices.find(x=>/^(normal summon|summon|special summon|evoca|evocazione speciale)(\b|$)/i.test(x));
  if(act&&c.card&&liveRole(c,'search')&&!c.negated)return out('offered','open-search-effect',act+' · '+c.name,it?'L’effetto compare tra le opzioni native e la carta ha accesso al mazzo. Verifica il bersaglio e l’eventuale effetto alternativo prima di confermare.':'The effect is a displayed option and this card has search access. Verify target and alternate effects before confirming.',c.id);
  if(summon&&c.card&&view.ownTurn&&liveRole(c,'search'))return out('offered','summon-starter',summon+' · '+c.name,it?'Evocazione mostrata dal gioco; può avviare l’accesso al motore. Controlla se l’effetto si applica al tipo di evocazione scelto.':'Summon displayed by the game; can enable engine access. Check whether the effect applies to this summon type.',c.id);
  return out('check','native-actions',it?'Opzioni per '+c.name:'Options for '+c.name,view.popChoices.join(' · '));
 }
 if(!view.ownTurn)return out('check','waiting',it?'Turno avversario o risoluzione':'Opponent turn or resolution',it?'Conserva risorse e aspetta una finestra di risposta visibile.':'Preserve resources and wait for a visible response window.');
 if(/^BP$/i.test(view.phase)){
  const ready=own.filter(c=>c.canAttack&&c.atk!=null&&!c.defense).sort((a,b)=>b.atk-a.atk);
  if(ready.length&&view.enemyMonsters===0)return out('offered','attack-open-field',it?'Valuta attacco con '+ready[0].name:'Consider attack with '+ready[0].name,it?'Indicatore nativo di attacco disponibile, nessun mostro avversario visibile. Verifica il bersaglio diretto e le coperte; niente lethal garantito.':'Native attack indicator, no opposing monster visible. Verify direct target and set cards; no guaranteed lethal.',ready[0].id);
  if(ready.length){const target=view.enemy.filter(c=>c.location==='monster'&&c.faceUp&&(c.defense?c.def:c.atk)!=null).sort((a,b)=>(a.defense?a.def:a.atk)-(b.defense?b.def:b.atk))[0];if(target&&ready[0].atk>(target.defense?target.def:target.atk))return out('conditional','battle-favorable-stat',it?'Valuta '+ready[0].name+' contro '+target.name:'Consider '+ready[0].name+' against '+target.name,it?'I valori visibili sono favorevoli. Protezioni, bersagli legali e risposte restano da verificare.':'Visible stats favor it. Protection, legal targets and responses still need verification.',ready[0].id);}
 }
 if(view.relics.some(r=>r.usable)){const r=view.relics.find(x=>x.usable);return out('offered','relic-ready',it?'Valuta reliquia disponibile':'Consider available relic',r.label);}
 if(/^MP[12]$/i.test(view.phase)&&view.piles?.extra?.ready)return out('offered','extra-ready',it?'Apri l’Extra Deck: evocazione disponibile':'Open Extra Deck: summon available',it?'Il gioco mostra l’indicatore nativo di evocazione. Controlla la lista dei mostri e i materiali prima di scegliere; non posso conoscere il bersaglio prima che lo mostri.':'The game shows its native summon indicator. Check the displayed monsters and materials before choosing; the target is unknown until shown.');
 if(/^MP[12]$/i.test(view.phase)&&view.piles?.grave?.ready)return out('offered','grave-ready',it?'Controlla il Cimitero: azione disponibile':'Check Graveyard: action available',it?'Indicatore nativo di effetto o evocazione disponibile. Verifica la carta e il costo.':'Native indicator of an available effect or summon. Verify the card and cost.');
 if(/^MP[12]$/i.test(view.phase)){
  const skull=view.hand.find(c=>c.card&&c.id===51435705);
  if(skull&&own.some(c=>liveFamily(c,'Chronomaly')))return out('conditional','chronomaly-skull',it?'Controlla le azioni di Chronomaly Crystal Skull':'Check Chronomaly Crystal Skull’s actions',it?'Controlli una Chronomaly: il suo effetto di ricerca può completare la mano, se il costo e il once-per-turn sono disponibili. Apri le azioni native.':'You control a Chronomaly: its search can complete your hand, if cost and once-per-turn allow it. Open the native actions.',skull.id);
  const bones=view.hand.find(c=>c.card&&c.id===15941690);
  if(bones&&view.ownMonsterCount===0&&view.enemyMonsters>0)return out('conditional','chronomaly-bones',it?'Controlla Chronomaly Crystal Bones':'Check Chronomaly Crystal Bones',it?'Campo proprio senza mostri visibili e mostro avversario: possibile estensione senza consumare la Normal. Verifica il gioco.':'No visible own monster and an opponent monster: possible extension without using the Normal Summon. Verify in game.',bones.id);
  const starters=view.hand.filter(c=>c.card&&!c.negated&&liveRole(c,'search')&&((liveCardType(c)&1)!==0||liveRole(c,'extend')));
  if(starters.length)return out('conditional','starter-inspect',it?'Controlla le azioni di '+starters[0].name:'Check '+starters[0].name+'’s actions',it?'È un punto di accesso nella mano. Apri il menu nativo per sapere se è attivabile ora. Non assumo Normal Summon libera o assenza di lock.':'This is an access piece in hand. Open its native menu to see what is available; no assumption about Normal Summon or locks.',starters[0].id);
  if(rootlessExtra(view))return out('check','extra-review',it?'Controlla l’Extra Deck':'Check the Extra Deck',it?'Verifica le evocazioni offerte dall’interfaccia e mantieni una risorsa per il seguito.':'Check summons offered by the interface and retain a follow-up resource.');
 }
 return out('check','no-confirmed-action',it?'Nessuna mossa verificabile':'No verifiable move',it?'Seleziona una carta o apri una scelta nativa, poi aggiorna.':'Select a card or open a native choice, then refresh.');
}
function rootlessExtra(view){return liveOwnMonsters(view).length>=2;}
function liveDeckSignature(context){if(!context)return null;return JSON.stringify([context.characterIndex,context.variant,[...(context.deckIds||[])].sort((a,b)=>a-b),context.relics.map(r=>r.key).sort()]);}
function liveObserve(session,scope,view,hint,context){
 const stamp=JSON.stringify([scope.scope,view.turn,view.phase,hint.rule,hint.cardId,hint.kind]);
 let row=session.liveNotes.find(x=>x.stamp===stamp);
 if(row)return row;
 row={stamp,runRef:scope.runRef,deckSignature:liveDeckSignature(context),turn:view.turn,phase:view.phase,rule:hint.rule,kind:hint.kind,cardId:hint.cardId,feedback:null,uiChoice:null};
 session.liveNotes.push(row);if(session.liveNotes.length>120)session.liveNotes.shift();return row;
}
function liveFeedbackSummary(session,context){
 const signature=liveDeckSignature(context),rows=(session.liveNotes||[]).filter(r=>r.deckSignature===signature&&r.runRef===context?.runRef);
 return {total:rows.length,useful:rows.filter(r=>r.feedback==='helpful').length,notUseful:rows.filter(r=>r.feedback==='not-helpful').length,followed:rows.filter(r=>r.uiChoice!==null).length,historical:(session.liveNotes||[]).length-rows.length};
}
function liveFeedbackExport(session,context,all=false){
 const signature=liveDeckSignature(context),currentRows=(session.liveNotes||[]).filter(r=>r.deckSignature===signature&&r.runRef===context?.runRef);
 const rows=all?(session.liveNotes||[]):currentRows,groups=new Map();
 for(const row of rows){if(!groups.has(row.deckSignature)){let data=null;try{data=JSON.parse(row.deckSignature);}catch{}groups.set(row.deckSignature,{group:groups.size,characterIndex:data?.[0]??null,variant:data?.[1]??null,deck:data?.[2]||[],heldRelics:data?.[3]||[]});}}
 return {schemaVersion:1,source:'ygord',mod:'duelist-codex',modVersion:'1.3.0',buildFlag:'release.1.3.0',kind:'live-hint-feedback',evidenceKind:'user-feedback-on-advice',competitiveEligible:false,context:{deck:context?.deckIds||[],version:context?.gameVersion||'unknown',heldRelics:context?.relics?.map(x=>x.key)||[]},deckGroups:[...groups.values()],records:rows.map(({turn,phase,rule,kind,cardId,feedback,uiChoice,deckSignature,runRef})=>({turn,phase,rule,kind,cardId,feedback,uiChoice,deckGroup:groups.get(deckSignature)?.group??null,sameCurrentRunAndDeck:deckSignature===signature&&runRef===context?.runRef,evidenceKind:'user-feedback-on-advice',causal:false})),limitations:['Only explicit hint feedback and subsequent visible native UI clicks; no execution, outcome, resolution or pilot error inferred. No hidden zones, run identifier or raw responses.']};
}
function installLiveCoach(api,getContext,session,doc=document){
 if(api.options?.live_coach===false||typeof MutationObserver==='undefined'||typeof api.screen!=='function'||typeof api.state!=='function'||!doc.body)return null;
 session.liveNotes??=[];
 let button=null,panel=null,activeScope=null,observer=null,scheduled=false,opened=false,lastFingerprint=null,lastRow=null;
 const l=()=>LIVE_LABELS[locale()];
 const textNode=(tag,cls,text)=>{const e=doc.createElement(tag);e.className=cls||'';e.textContent=text;return e;};
 const uiButton=(text,action,cls='dc-live-btn')=>{const e=textNode('button',cls,text);e.type='button';e.addEventListener('pointerdown',ev=>ev.stopPropagation());e.addEventListener('click',ev=>{ev.stopPropagation();action();});return e;};
 function remove(){button?.remove();panel?.remove();button=panel=null;opened=false;lastFingerprint=lastRow=null;activeScope=null;}
 function close(){panel?.remove();panel=null;opened=false;lastFingerprint=lastRow=null;button?.setAttribute('aria-expanded','false');}
 function draw(force=false,record=false){
  const current=liveCampaign(api,doc);if(!current||current.scope!==activeScope){remove();return;}
  if(!opened||!panel)return;
  // No native screen data while an unrelated modal is open.
  if(doc.querySelector('dialog[open]:not(.dc-live-panel)')){panel.hidden=true;return;}panel.hidden=false;
  const ctx=getContext(),v=readLiveDuel(current.root,ctx,doc),h=liveHint(v,ctx,locale());
  const fingerprint=JSON.stringify([v.turn,v.phase,v.hp,v.hand.map(x=>[x.id,x.reactions]),v.own.map(x=>[x.id,x.atk,x.def,x.canAttack,x.reactions]),v.enemy.map(x=>[x.id,x.atk,x.def]),v.ownMonsterCount,v.enemyHidden,v.enemyMonsters,v.enemyBackRow,v.piles,v.relics.map(x=>[x.id,x.usable,x.used,x.negated]),v.curses,v.prompt?.heading,v.prompt?.pickCount,v.prompt?.targets.map(x=>x.id),v.popChoices,v.reactionPicker,h.rule,h.cardId]);
  if(!force&&fingerprint===lastFingerprint)return;lastFingerprint=fingerprint;
  const language=l();panel.replaceChildren();
  const top=textNode('header','dc-live-header',language.title),x=uiButton('×',close);x.setAttribute('aria-label',language.close);top.append(x);panel.append(top);
  const subtitle=textNode('p','dc-live-muted',`T${v.turn??'?'} · ${v.phase} · ${v.hp.own??'?'} / ${v.hp.enemy??'?'} LP`);panel.append(subtitle);
  const box=textNode('div','dc-live-hint '+h.kind,'');
  box.append(textNode('small','dc-live-level',language[h.kind]),textNode('strong','',h.title),textNode('p','',h.reason));panel.append(box);
  const options=[...v.popChoices,...v.reactionPicker,...v.reactions.map(x=>x.label),...v.phaseChoices].filter(Boolean).slice(0,9);
  if(options.length){const d=textNode('details','dc-live-details','');d.append(textNode('summary','',language.options),textNode('p','',options.join(' · ')));panel.append(d);}
  const board=textNode('details','dc-live-details','');board.append(textNode('summary','',language.field+' · '+language.hand),textNode('p','',language.hand+': '+(v.hand.map(x=>x.name).join(' · ')||language.noCards)),textNode('p','',language.field+': '+(v.own.map(x=>x.name).join(' · ')||language.noCards)),textNode('p','',language.enemy+': '+v.enemy.map(x=>x.name).join(' · ')+(v.enemyHidden?' · '+v.enemyHidden+' '+language.faceDown:'')),textNode('p','',language.relics+': '+v.relics.map(x=>x.label).join(' · ')),textNode('p','',`Extra: ${v.piles.extra?.count??'?'} · GY: ${v.piles.grave?.count??'?'} · Banished: ${v.piles.banished?.count??'?'}`));panel.append(board);
  // Only an explicit Hint/Refresh records an advisory episode; background
  // state refresh is not a decision, and cannot be called a chosen action.
  lastRow=record?liveObserve(session,current,v,h,ctx):null;
  const controls=textNode('div','dc-live-controls','');controls.append(uiButton(language.refresh,()=>draw(true,true)));
  if(lastRow){const row=lastRow;for(const [value,name] of [['helpful',language.useful],['not-helpful',language.notUseful]]){const b=uiButton(name,()=>{row.feedback=value;status.textContent=language.recorded;for(const k of controls.querySelectorAll('[data-dc-feedback]'))k.setAttribute('aria-pressed',String(k.getAttribute('data-dc-feedback')===value));});b.setAttribute('data-dc-feedback',value);b.setAttribute('aria-pressed',String(row.feedback===value));controls.append(b);}}
  const status=textNode('p','dc-live-muted',lastRow?.feedback?language.recorded:'');status.setAttribute('role','status');panel.append(controls,status,textNode('p','dc-live-muted',language.note),textNode('p','dc-live-muted',language.disclaimer));
 }
 function sync(){
  scheduled=false;const current=liveCampaign(api,doc);
  if(!current){if(button||panel)remove();return;}
  if(activeScope!==current.scope){remove();activeScope=current.scope;}
  const tools=current.root.querySelector('.duel-tools-right');
  if(!button?.isConnected||button.parentElement!==tools){button?.remove();button=uiButton(l().coach,()=>{if(opened){close();return;}opened=true;panel=doc.createElement('aside');panel.className='dc-live-panel';panel.setAttribute('aria-label',l().title);doc.body.append(panel);button.setAttribute('aria-expanded','true');draw(true,true);},'dc-live-toggle');button.setAttribute('aria-expanded',String(opened));button.setAttribute('aria-label',l().title);button.title=l().title;tools.prepend(button);}
  if(opened)draw();
 }
 function observeNativeClick(event){
  if(!opened||!lastRow||lastRow.uiChoice)return;
  const target=event.target?.closest?.('button');if(!target||target.closest('.dc-live-panel,.dc-live-toggle')||!liveEnabled(target))return;
  const current=liveCampaign(api,doc);if(!current||current.scope!==activeScope)return;
  const ctx=getContext(),v=readLiveDuel(current.root,ctx,doc),h=liveHint(v,ctx,locale());
  if(v.turn!==lastRow.turn||v.phase!==lastRow.phase||h.rule!==lastRow.rule||h.cardId!==lastRow.cardId)return;
  let choice=null;
  if(current.root.contains(target)&&target.matches('button.cardbtn[data-target][data-preview]')){
   const id=liveCardId(target.getAttribute('data-preview')),known=v.prompt?.targets.find(c=>c.id===id);
   if(known&&liveText(target.querySelector('span')?.textContent)===known.name)choice={kind:'target-click',cardId:known.id,label:known.name};
  }else if(target.closest('.action-pop')&&target.matches('button[data-act]')&&v.inspectedCard){
   const label=liveText(target.querySelector('b')?.textContent||target.textContent);
   if(v.popChoices.includes(label))choice={kind:'action-click',cardId:v.inspectedCard.id,label};
  }else if(current.root.contains(target)&&target.matches('.phases button[data-phase]')&&v.phaseChoices.includes(liveText(target.textContent)))choice={kind:'phase-click',cardId:null,label:liveText(target.textContent)};
  if(choice)lastRow.uiChoice={...choice,evidenceKind:'visible-native-ui-click',resolutionKnown:false};
 }
 doc.addEventListener('click',observeNativeClick,true);
 const queue=()=>{if(scheduled)return;scheduled=true;setTimeout(sync,80);};
 observer=new MutationObserver(records=>{if(records.every(r=>r.target===panel||r.target===button||r.target?.closest?.('.dc-live-panel,.dc-live-toggle')))return;if(!opened&&records.every(r=>r.type!=='childList'||!r.target?.matches?.('#app,.duel,.duel-main,.duel-tools-right')&&!Array.from(r.addedNodes||[]).some(n=>n.matches?.('#app,.duel,.duel-tools-right'))&&!Array.from(r.removedNodes||[]).some(n=>n===button||n.matches?.('.duel,.duel-tools-right'))))return;queue();});
 observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled','hidden','data-code','data-frame','aria-label','data-reaction-forced'],characterData:true});
 queue();
 return {dispose(){observer.disconnect();doc.removeEventListener('click',observeNativeClick,true);remove();},sync};
}
export {liveCampaign,readLiveDuel,liveHint,liveSearchRank,installLiveCoach,liveFeedbackSummary,liveFeedbackExport};
