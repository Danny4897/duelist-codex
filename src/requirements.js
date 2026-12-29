/* Compile mandatory resource predicates from printed primary activation conditions.
 * Physical copies are required; a shared setcode or character signature is NOT a
 * valid substitute. Optional secondary effects are not used to veto the card.
 * This is a conservative static lower bound, not a legality engine. */
const REQ_EXTRA=64|8192|8388608|67108864;
const reqType=c=>Number(c?.data?.type??c?.type)||0;
const reqMonster=c=>Boolean(reqType(c)&1);
const reqMain=c=>!(reqType(c)&REQ_EXTRA);
const reqText=s=>String(s||'').normalize('NFKC').replace(/[“”]/g,'"').toLowerCase().replace(/\s+/g,' ').trim();
const reqFamily=(c,name)=>{
 const n=reqText(c?.name);
 const alias=/(?:this card.s name is always treated as|this card is always treated as) "([^"]+)"/.exec(reqText(c?.desc));
 return n===name||alias?.[1]===name||n.startsWith(name+' ')||n.endsWith(' '+name)||n.includes(' '+name+' ')||n.startsWith(name+'-')||n.endsWith('-'+name)||n.includes('-'+name+'-')||
 // This special family really is a suffix in the game, unlike arbitrary substrings.
 name==='roid'&&n.endsWith('roid');
};
const reqNumber=s=>({a:1,an:1,one:1,two:2,three:3,four:4,five:5}[s]||Number(s)||1);
const reqFirst=t=>t.split(/\.(?:\s+|$)/,1)[0]||'';
function deckRequirements(card,deck){
 const text=reqText(card?.desc),first=reqFirst(text),others=deck.filter(c=>c.id!==card.id),mon=reqMonster(card),hard=!mon;
 const requirements=[];
 const record=(family,need,zone,reason,kind='monster')=>requirements.push({family,need,zone,reason,kind});
 // Mandatory printed field requirement can appear AFTER the effect, e.g.
 // Crystal Beacon. Its deck target is an additional physical copy.
 for(const m of text.matchAll(/you must (?:have|control) (\d+|one|two|three|four|five)(?: or more)? (?:"([^"]+)" )?(cards?|monsters?) (?:in your |on your |you control)?(spell & trap zone|monster zone|field|gy|graveyard)(?: to activate| to resolve)/g)){
  if(m[2])record(m[2],reqNumber(m[1]),m[4],'mandatory-zone',m[3].startsWith('monster')?'monster':'card');
 }
 const control=/^(?:(?:activate only )?if you control|while you control|you can only activate this card if you control) (?:(?:a|an|1|one|2|two|3|three)(?: or more)? )?(?:face-up )?"([^"]+)"(?:(?: (monsters?|cards?))|(?=[:;,]))/.exec(first);
 if(control){const n=/\b(?:2|two|3|three)\b/.exec(control[0]);record(control[1],n?reqNumber(n[0]):1,'field','mandatory-controller',control[2]?.startsWith('monster')?'monster':'card');}
 // Mandatory target quantities in the primary effect; "up to" only needs one.
 const gy=/^target (up to )?(\d+|one|two|three) "([^"]+)" (monsters?|cards?) in your (?:gy|graveyard)/.exec(first);
 if(gy)record(gy[3],gy[1]?1:reqNumber(gy[2]),'gy','primary-target',gy[4].startsWith('monster')?'monster':'card');
 const sz=/^target (up to )?(\d+|one|two|three) "([^"]+)" (cards?|monsters?) in your spell & trap zones?/.exec(first);
 if(sz)record(sz[3],sz[1]?1:reqNumber(sz[2]),'spell & trap zone','primary-target',sz[4].startsWith('monster')?'monster':'card');
 const summon=/special summon (up to )?(\d+|one|two|three) (?:level \d+ or lower )?"([^"]+)" monsters? from your deck/.exec(first);
 if(summon&&(!/^if |^when /.test(first)||control||/^when a face-up "[^"]+" monsters?\(s\)? you control is destroyed/.test(first)))record(summon[3],summon[1]?1:reqNumber(summon[2]),'deck','primary-target');
 const search=/^add (up to )?(\d+|one|two|three) "([^"]+)" (monsters?|cards?) from your deck to your hand/.exec(first);
 if(search)record(search[3],search[1]?1:reqNumber(search[2]),'deck','primary-target',search[4].startsWith('monster')?'monster':'card');
 const flags=[];
 for(const family of new Set(requirements.map(r=>r.family))){
  const group=requirements.filter(r=>r.family===family);
  // Distinct occupied zones cannot share physical copies. Multiple checks in
  // one zone may use the same cards, so use max per zone, never double count.
  const zones=new Map();for(const r of group)zones.set(r.zone,Math.max(zones.get(r.zone)||0,r.need));
  const minimum=[...zones.values()].reduce((a,b)=>a+b,0);
  const matching=others.filter(c=>reqFamily(c,family)&&(!group.every(r=>r.kind==='monster')||reqMonster(c)));
  const target=group.filter(r=>r.kind==='monster');
  if(matching.length<minimum||target.some(r=>matching.filter(c=>reqMonster(c)&&(r.zone!=='deck'||reqMain(c))).length<r.need)){
   flags.push({code:'structure-insufficient-copies',family,required:minimum,available:matching.length,requirements:group,hard});
  }else if(group.some(r=>r.zone==='spell & trap zone')){
   const placement=others.filter(c=>reqText(c.desc).includes('spell & trap zone')&&reqText(c.desc).includes('place')&&(reqFamily(c,family)||reqText(c.desc).includes('"'+family+'"'))).length;
   // Two occupied backrow monster cards and a remaining Deck target require
   // more than a nominal three-card family. Thin setups are conditional.
   if(placement<2||matching.length<minimum+2)flags.push({code:'structure-board-setup',family,required:minimum,available:matching.length,placement,requirements:group,hard:false});
  }
 }
 return flags;
}
export {deckRequirements,reqFamily};
