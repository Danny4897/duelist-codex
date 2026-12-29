/* Typed resource relationships from explicit printed clauses. Not a duel solver.
 * Match the target's race, Level/ATK restriction and zone; do not infer triggers from family names. */
const RF_EXTRA=64|8192|8388608|67108864;
const rfType=c=>Number(c?.data?.type)||0;
const rfText=c=>String(c?.desc||'').toLowerCase().replace(/\s+/g,' ');
const rfRace=c=>String(c?.race||'').toLowerCase();
const rfLevel=c=>Number(c?.level??c?.data?.level)||0;
const rfAtk=c=>Number(c?.atk??c?.data?.attack);
const RF_RACES=['aqua','beast-warrior','beast','creator-god','cyberse','dinosaur','divine-beast','dragon','fairy','fiend','fish','insect','machine','plant','psychic','pyro','reptile','rock','sea serpent','spellcaster','thunder','warrior','winged beast','wyrm','zombie','illusion'];
const RF_RACE='('+RF_RACES.join('|')+')(?:-type)?';
const rfMonster=c=>Boolean(rfType(c)&1)&&!(rfType(c)&RF_EXTRA);
const rfSummonable=c=>rfMonster(c)&&!/(?:^|\. )cannot be special summoned\b|must (?:first )?be special summoned/i.test(rfText(c));
const rfUniq=cards=>[...new Map(cards.map(c=>[c.id,c])).values()];
const rfCache=new WeakMap();
function resourceFit(card,deck){
 let cached=rfCache.get(deck);if(!cached){cached=new Map();rfCache.set(deck,cached);}
 if(cached.has(card))return cached.get(card);
 const result=resourceFitUncached(card,deck);cached.set(card,result);return result;
}
function resourceFitUncached(card,deck){
 const t=rfText(card);if(!/special summon|add |negate |send 1 level/.test(t))return [];
 const other=rfUniq(deck.filter(c=>c.id!==card.id&&rfMonster(c))),rows=[];
 const add=(code,race,targets,role,points,conditional=false,details={})=>{
  if(targets.length)rows.push({code,race,cardIds:targets.slice(0,8).map(c=>c.id),targetCount:targets.length,role,points,conditional,...details});
 };
 // Direct, typed Deck summon. In particular a normal-summonable monster that can
 // tribute itself needs no second card to reach its selected engine targets.
 const summon=new RegExp('special summon (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster from your deck').exec(t);
 if(summon){
  const [,level,race]=summon,targets=other.filter(c=>rfRace(c)===race&&rfSummonable(c)&&(!level||rfLevel(c)<=Number(level)));
  const selfCost=rfMonster(card)&&rfLevel(card)>0&&rfLevel(card)<=4&&rfRace(card)===race&&new RegExp('tribute 1 (?:face-up )?'+race+'(?:-type)? monster; special summon').test(t)&&!/(?:cannot be normal summoned|must (?:first )?be special summoned)/.test(t);
  add('resource-deck-summon',race,targets,'access',selfCost?8:4,!selfCost,{selfCost});
 }
 // Typed search with explicit optional printed ATK and level criteria; exclude unknown values.
 const search=new RegExp('add (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster(?: with (\\d+) or (more|less) atk)? from your deck to your hand').exec(t);
 if(search){
  const [,level,race,atk,direction]=search,targets=other.filter(c=>rfRace(c)===race&&(!level||rfLevel(c)<=Number(level))&&(!atk||(Number.isFinite(rfAtk(c))&&(direction==='more'?rfAtk(c)>=Number(atk):rfAtk(c)<=Number(atk)))));
  add('resource-typed-search',race,targets,'search',targets.length>=2?7:4,!/^(?:add|select)/.test(t),{direct:Boolean(rfType(card)&2)&&/^add/.test(t)});
 }
 // Targeted revival: a real role, but not proof that the target is already in GY.
 const revive=new RegExp('target (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster in your (?:gy|graveyard)(?:, except "[^"]+")?; special summon (?:that target|it)').exec(t);
 if(revive){
  const [,level,race]=revive,targets=other.filter(c=>rfRace(c)===race&&rfSummonable(c)&&(!level||rfLevel(c)<=Number(level)));
  const destructive=/if this card is destroyed by (?:a )?card effect|when this card.{0,60}destroyed/.test(t);
  add('resource-typed-recovery',race,targets,'recovery',destructive?2:targets.length>=3?7:4,true,{destructive,normalRestriction:/cannot normal summon(?:\/set)? during the turn/.test(t)});
 }
 // Self-extending when a compatible controlled body is sent to GY, plus explicit
 // recovery from GY while that race exists on field (e.g. Rose Girl).
 const sent=new RegExp('if a (?:face-up )?'+RF_RACE+' monster(?:\\(s\\))? you control is sent to the (?:gy|graveyard)[^:]{0,80}: you can special summon this card from your hand').exec(t);
 if(sent){
  const race=sent[1],targets=other.filter(c=>rfRace(c)===race);
  add('resource-material-trigger',race,targets,'extend',targets.length>=3?7:4,true);
 }
 const returnSelf=new RegExp('if a '+RF_RACE+' monster is on the field and this card is in your (?:gy|graveyard): you can add this card to your hand').exec(t);
 if(returnSelf){const race=returnSelf[1];add('resource-self-recovery',race,other.filter(c=>rfRace(c)===race),'recover',5,true);}
 // Hand extension on Normal Summon, where the target actually exists in the deck.
 const hand=new RegExp('when this card is normal summoned: you can special summon (?:1|one) (?:level (\\d+) or lower )?'+RF_RACE+' monster from your hand').exec(t);
 if(hand){const [,level,race]=hand;add('resource-hand-extension',race,other.filter(c=>rfRace(c)===race&&rfSummonable(c)&&(!level||rfLevel(c)<=Number(level))),'extend',6,true);}
 // A non-Tuner which can Special Summon itself beside a Tuner of one or more
 // explicitly named races is a complementary material, not a generic body.
 const tunerGate=new RegExp('if you control a '+RF_RACE+' tuner(?: or '+RF_RACE+' tuner)?: you can special summon this card from your hand').exec(t);
 if(tunerGate){const races=[tunerGate[1],tunerGate[2]].filter(Boolean),targets=other.filter(c=>rfType(c)&4096&&races.includes(rfRace(c)));add('resource-tuner-extension',races.join(' / '),targets,'extend',8,true);}
 // Resource setup with a printed Synchro-material trigger; verify the destination,
 // source, and level rather than rewarding every possible GY mention.
 const setup=new RegExp('if this card is sent to the (?:gy|graveyard) as synchro material: you can send 1 level (\\d+) or higher '+RF_RACE+' monster from your deck to the (?:gy|graveyard)').exec(t);
 if(setup){const [,level,race]=setup;add('resource-gy-setup',race,other.filter(c=>rfRace(c)===race&&rfLevel(c)>=Number(level)),'extend',4,true);}
 // Counter trap with a typed cost: don't label it as automatic negation, but a deck
 // with multiple matching bodies can actually afford the prerequisite more often.
 const negate=new RegExp('tribute 1 '+RF_RACE+' monster; negate the (?:summon|activation)').exec(t);
 if(negate){const race=negate[1],targets=other.filter(c=>rfRace(c)===race);if(targets.length>=3)add('resource-typed-response',race,targets,'interact',6,true);}
 return rows;
}
export {resourceFit};
