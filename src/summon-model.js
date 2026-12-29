/* Printed material predicates. Physical cards are assigned to individual
 * slots; a material cannot satisfy two requirements. No invented summons. */
import {reqFamily} from './requirements.js';
const SM_EXTRA=64|8192|8388608|67108864;
const smType=c=>Number(c?.data?.type)||0;
const smLevel=c=>Number(c?.level??c?.data?.level)||0;
const smText=c=>String(c?.desc||'').normalize('NFKC').replace(/[“”]/g,'"').toLowerCase();
const smName=c=>String(c?.name||'').normalize('NFKC').toLowerCase();
const smMonster=c=>Boolean(smType(c)&1)&&!(smType(c)&SM_EXTRA);
const smAttrs=['dark','light','earth','water','fire','wind','divine'];
const smRaces=['beast-warrior','winged beast','sea serpent','divine-beast','aqua','beast','cyberse','dinosaur','dragon','fairy','fiend','fish','illusion','insect','machine','plant','psychic','pyro','reptile','rock','spellcaster','thunder','warrior','wyrm','zombie'];
function materialPredicate(phrase){
 const p=phrase.trim().replace(/-type\b/g,'').replace(/\s+/g,' '),m=/^"([^"]+)"( monsters?)?$/.exec(p);
 if(m)return {label:m[2]?p:m[1],exact:!m[2],accept:c=>m[2]?reqFamily(c,m[1]):smName(c)===m[1]};
 const tuner=/\bnon-tuner\b/.test(p)?false:/\btuner\b/.test(p)?true:null;
 const sans=p.replace(/\bnon-tuner\b|\btuner\b|\bmonsters?\b/g,' ').trim().replace(/\s+/g,' ');
 const attrs=smAttrs.filter(a=>sans===a||sans.startsWith(a+' ')||sans.endsWith(' '+a));
 const races=smRaces.filter(r=>sans===r||sans.startsWith(r+' ')||sans.endsWith(' '+r)).sort((a,b)=>b.length-a.length);
 const trait=/\bnormal\b/.test(sans)?16:/\beffect\b/.test(sans)?32:null;
 let rest=sans;for(const x of [...attrs,...races.slice(0,1),'normal','effect'])rest=rest.replace(x,'').trim();
 if(rest)return null;
 if(!p||!tuner&&tuner!==false&&!/monsters?/.test(p)&&!attrs.length&&!races.length&&!trait)return null;
 return {label:p,exact:false,accept:c=>smMonster(c)&&(tuner===null||Boolean(smType(c)&4096)===tuner)&&(!attrs.length||attrs.some(a=>String(c.attribute||'').toLowerCase()===a))&&(!races.length||String(c.race||'').toLowerCase()===races[0])&&(!trait||Boolean(smType(c)&trait))};
}
function parseSlots(card){
 const line=smText(card).split(/\r?\n/,1)[0].trim();
 // A + immediately following digits is the variable minimum; the spaced +
 // separates slots. Reject unsupported phrases rather than hallucinate them.
 const parts=line.split(/\s+\+\s+/),slots=[];
 for(const raw of parts){const m=/^(?:(\d+)(\+| or more)?\s+)?(.+)$/.exec(raw);if(!m)return null;const p=materialPredicate(m[3]);if(!p)return null;
  const n=Number(m[1]||1);if(n<1||n>5)return null;slots.push({...p,count:n,variable:Boolean(m[2])});}
 return slots;
}
function assignSlots(slots,bodies,allowSub=false){
 const flat=slots.flatMap(s=>Array.from({length:s.count},()=>s));
 const substitute=c=>/substitut(?:e|ion).{0,80}fusion material/i.test(c.desc||'');
 let found=null;
 function visit(i,used,usedSub){
  if(i===flat.length){found=[...used];return true;}
  const s=flat[i];for(let j=0;j<bodies.length;j++){if(used.includes(j))continue;const c=bodies[j],exact=s.accept(c),sub=allowSub&&!usedSub&&s.exact&&substitute(c);if(!exact&&!sub)continue;if(visit(i+1,[...used,j],usedSub||!exact))return true;}
  return false;
 }
 visit(0,[],false);return found?found.map(i=>bodies[i].id):null;
}
function fusionHint(card,deck,context){
 const slots=parseSlots(card);if(!slots)return {code:'materials-unverified',method:'Fusion'};
 const bodies=deck.filter(smMonster),t=smText(card),strict=/fusion summon of this card can only be done with the above|must use the above fusion materials|must be fusion summoned with the above/i.test(t);
 const materials=assignSlots(slots,bodies,!strict);
 const method=deck.some(c=>{
  if(!(smType(c)&2))return false;
  const text=smText(c);if(!/\bfusion summon\b/.test(text))return false;
  const name=/fusion summon 1 "([^"]+)" fusion monster/.exec(text);
  return !name||reqFamily(card,name[1]);
 })||context.relics.some(r=>r.key==='fusion_time');
 // Contact/alternative summon conditions need a board-aware model, not a
 // fictitious Polymerization requirement.
 if(/must (?:first )?be special summoned.{0,125}by sending the above/.test(t))return {code:'materials-unverified',method:'Fusion',reason:'contact-method'};
 return {code:materials&&method?'materials-proxy':'materials-missing',method:'Fusion',materials:materials||[],missing:materials?[]:slots.filter(s=>bodies.filter(s.accept).length<s.count).map(s=>s.label).concat(slots.every(s=>bodies.filter(s.accept).length>=s.count)?slots.map(s=>s.label):[]),spellMissing:!method,strict};
}
function synchroHint(card,deck){
 const slots=parseSlots(card),level=smLevel(card);if(!slots||slots.length!==2||slots[0].count!==1||!level)return {code:'materials-unverified',method:'Synchro'};
 const bodies=deck.filter(smMonster);
 for(const tuner of bodies.filter(c=>Boolean(smType(c)&4096)&&slots[0].accept(c))){
  const target=level-smLevel(tuner);if(target<=0)continue;
  const options=bodies.filter(c=>c!==tuner&&!(smType(c)&4096)&&slots[1].accept(c)),dp=new Map([['0:0',[]]]);
  for(const body of options){const l=smLevel(body);if(!l)continue;
   for(const [key,path] of [...dp]){const sum=Number(key.split(':')[0]);if(sum+l>target)continue;const next=[...path,body.id];dp.set((sum+l)+':'+next.length,next);}
  }
  const path=[...dp.entries()].filter(([key,path])=>Number(key.split(':')[0])===target&&path.length>=slots[1].count&&(slots[1].variable||path.length===slots[1].count)).sort((a,b)=>a[1].length-b[1].length)[0]?.[1];if(path)return {code:'materials-proxy',method:'Synchro',materials:[tuner.id,...path]};
 }
 return {code:'materials-missing',method:'Synchro'};
}
function linkHint(card,deck){
 const slots=parseSlots(card),rating=smLevel(card);if(!slots||slots.length!==1||!rating||!slots[0].variable&&slots[0].count!==rating)return {code:'materials-unverified',method:'Link'};
 const bodies=deck.filter(c=>smMonster(c)&&slots[0].accept(c));
 // Direct Main Deck bodies contribute 1 each. For variable slots, a Link
 // climb might work with fewer bodies but is not established by this check.
 if(bodies.length>=rating&&rating>=slots[0].count)return {code:'materials-proxy',method:'Link',materials:bodies.slice(0,rating).map(c=>c.id)};
 return {code:'materials-unverified',method:'Link',reason:'direct-materials-not-established'};
}
export {fusionHint,synchroHint,linkHint,parseSlots};
