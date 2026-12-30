/** Summarize only observed own-card events; never a causal estimate. */
export function nativeEvidence(M,L,ownDeck){
  const own=new Set(ownDeck), events=[], chains=new Map();let summons=[],turn=0;
  const metrics={turns:0,summons:0,activations:0,attacks:0,damage:0,damageTaken:0,recoveries:0,interruptions:0};
  let responseIndex=-1,allEvents=0;
  const add=(cardId,kind,t=turn,i=responseIndex)=>{
    if(!Number.isInteger(cardId)||cardId<=0)return; allEvents++;
    if(own.has(cardId)&&events.length<1000)events.push({turn:t,responseIndex:i,cardId,kind});
  };
  function message(m){
    if(m.type===M.NEW_TURN){turn++;metrics.turns=turn;summons=[];chains.clear();}
    if([M.SUMMONING,M.SPSUMMONING,M.FLIPSUMMONING].includes(m.type)){
      if(m.type!==M.SPSUMMONING||summons.some(v=>v.type!==m.type))summons=[];
      summons.push({cardId:m.code,owner:m.controller,sequence:m.sequence,type:m.type,turn,responseIndex});
    }
    if([M.SUMMONED,M.SPSUMMONED,M.FLIPSUMMONED].includes(m.type)){
      // Core confirmation carries no card ID; match immediately preceding same-kind declarations.
      for(const s of summons.filter(v=>v.type===m.type-1)) if(s.owner===0&&Number.isInteger(s.cardId)&&s.cardId>0){metrics.summons++;add(s.cardId,'summon',s.turn,s.responseIndex);}
      summons=[];
    }
    if(m.type===M.CHAINING){
      if(m.triggering_controller===0&&m.code>0){metrics.activations++;add(m.code,'activate');}
      chains.set(m.chain_size,{controller:m.triggering_controller,code:m.code,interrupted:false});
    }
    if([M.CHAIN_NEGATED,M.CHAIN_DISABLED].includes(m.type)){
      const c=chains.get(m.chain_size);if(c?.controller===0&&c.code>0&&!c.interrupted){c.interrupted=true;metrics.interruptions++;add(c.code,'interrupt');}
    }
    if(m.type===M.CHAIN_END)chains.clear();
    if(m.type===M.DRAW&&m.player===0)for(const d of m.drawn??[])add(d.code,'draw');
    if(m.type===M.MOVE){
      if(m.from?.location===L.MZONE&&m.to?.location!==L.MZONE)summons=summons.filter(v=>!(v.owner===m.from.controller&&v.sequence===m.from.sequence&&v.cardId===m.card));
      if(m.from?.controller===0&&m.to?.controller===0&&m.from?.location===L.GRAVE&&[L.HAND,L.MZONE].includes(m.to?.location)&&m.card>0){metrics.recoveries++;add(m.card,'recover');}
    }
    if(m.type===M.ATTACK&&m.card?.controller===0)metrics.attacks++;
    if(m.type===M.DAMAGE&&Number.isFinite(m.amount)&&m.amount>=0){if(m.player===0)metrics.damageTaken+=m.amount;else if(m.player===1)metrics.damage+=m.amount;}
  }
  return {message,setResponseIndex(i){responseIndex=i},result(){return {metrics:{...metrics},ownEvents:[...events],excludedOwnEventCount:allEvents-events.length}}};
}
