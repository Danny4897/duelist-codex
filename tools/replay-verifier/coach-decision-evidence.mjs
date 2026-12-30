/** Native OWN visible-state observations. No opponent hidden cards, no raw response indices. */
export function captureOwnDecision({state,prompt,choices,response,responseIndex,M,I,B,R,ownInitial}){
 if(prompt?.player!==0||![M.SELECT_IDLECMD,M.SELECT_BATTLECMD,M.SELECT_CHAIN].includes(prompt.type))return null;
 const ownSet=new Set(ownInitial);const ownCards=state.players?.[0],opponent=state.players?.[1];if(!ownCards||!opponent)return null;
 const publicOwnIds=new Set([...ownSet,...['hand','monsters','spells','grave','banished'].flatMap(zone=>(ownCards[zone]??[]).filter(Boolean).map(c=>c.code))]);
 const actionOf=(c,optionOrdinal)=>{
  const r=c.response;let action;
  if(r.type===R.SELECT_IDLECMD)action=I[r.action];else if(r.type===R.SELECT_BATTLECMD)action=B[r.action];else if(r.type===R.SELECT_CHAIN)action=r.index==null?'DECLINE_CHAIN':'ACTIVATE_CHAIN';else return null;
  if(typeof action!=='string')return null;
  if(c.code&&(!Number.isInteger(c.code)||!publicOwnIds.has(c.code)))return null; // No non-own card code leakage through choices.
  return c.code>0?{action,cardId:c.code,optionOrdinal}:{action,optionOrdinal};
 };
 const selected=choices.find(c=>c.response.type===response.type&&c.response.index===response.index&&c.response.action===response.action);
 if(!selected)return null;const chosen=actionOf(selected,choices.indexOf(selected));if(!chosen)return null;
 const options=choices.map(actionOf).filter(Boolean);if(!options.length||options.length!==choices.length)return null; // Incomplete choices are not a legal-option set.
 const field=(cards,reveal)=>cards.map((c,slot)=>c?{slot,faceUp:!!(c.position&5),...((reveal||(c.position&5))&&c.code>0?{cardId:c.code}:{}),...((reveal||(c.position&5))&&Number.isFinite(c.attack)?{atk:c.attack}:{}),...((reveal||(c.position&5))&&Number.isFinite(c.defense)?{def:c.defense}:{})}:null);
 return {turn:state.turn,phase:state.phase,responseIndex,prompt:M[prompt.type],visible:{lp:[...state.lp],own:{hand:(ownCards.hand??[]).filter(c=>c?.code>0).map(c=>c.code),monsters:field(ownCards.monsters??[],true),spells:field(ownCards.spells??[],true),grave:(ownCards.grave??[]).filter(c=>c?.code>0).map(c=>c.code),deckCount:ownCards.deck,extraCount:ownCards.extra},opponent:{monsters:field(opponent.monsters??[],false),spells:field(opponent.spells??[],false),handCount:(opponent.hand??[]).filter(Boolean).length,deckCount:opponent.deck}},legalOptions:options,chosen,note:'Recorded choice among native legal displayed actions; no counterfactual or optimality claim.'};
}
