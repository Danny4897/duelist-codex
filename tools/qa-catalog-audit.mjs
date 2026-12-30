// Read-only audit. Input: native content.json, extracted cards/cards.json and relics.json.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const [mod,baseFile,cardFile,relicFile]=process.argv.slice(2);
const {cardSemantic,indexRelicSemantics}=await import(pathToFileURL(path.resolve(mod)));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const base=read(baseFile), extra=read(cardFile), relics=read(relicFile);
const merged={...base,cards:[...new Map([...base.cards,...extra.add].map(c=>[c.id,c])).values()],artifacts:{...base.artifacts},artifactInfo:{...base.artifactInfo}};
for(const item of relics.add){merged.artifacts[item.key]=item;if(item.info)merged.artifactInfo[item.key]=item.info}
for(const [k,v] of Object.entries(relics.change||{})){
 const a=merged.artifacts[k];merged.artifacts[k]=Array.isArray(a)?[v.name??a[0],v.price??a[1],v.description??a[2]]:{...a,...v};
}
for(const k of relics.remove||[])delete merged.artifacts[k];
const groups={
 sendGY:/\b(?:send|sent|discard|discarded)\b.{0,110}\b(?:gy|graveyard)\b/,
 recover:/\b(?:add|return|shuffle|place|special summon)\b.{0,110}\b(?:from|in) (?:your |the |either )?(?:gy|graveyard)\b/,
 summon:/\b(?:normal|special|ritual|fusion|xyz|synchro|link|pendulum) summon\b/,
 material:/\b(?:materials?|detach|attach|tribute(?:d)?)\b/,
 banishReturn:/\bbanish(?:ed|ment)?\b.*\breturn(?:s|ed)?\b|\breturn(?:s|ed)?\b.*\bbanish(?:ed|ment)?\b/,
 protection:/\b(?:cannot be (?:targeted|destroyed)|cannot target|unaffected|negate|instead of destroying)\b/,
 cost:/;|\b(?:pay \d+ lp|as (?:a )?cost|tribute \d+|discard \d+)\b/,
 timing:/\b(?:once per (?:turn|duel)|during (?:the |your |either )?.{0,26}phase|at the (?:start|end) of)\b/,
 lock:/\b(?:cannot|can only|must (?:first )?be|except|unless|for the rest of (?:this |the )?turn)\b/
};
const tally=(arr,f)=>arr.reduce((o,a)=>{const k=f(a);o[k]=(o[k]||0)+1;return o},{});
function report(src) {
 const cards=src.cards.map(c=>({id:c.id,d:c.desc,s:cardSemantic(c)}));
 const relics=indexRelicSemantics(src).rows.filter(r=>r.active).map(r=>({...r,d:src.artifacts[r.key]?.description??src.artifacts[r.key]?.[2]}));
 const untyped=cards.filter(x=>['partial-operation','structural-only','unresolved-text','unknown'].includes(x.s.status));
 const unknown=relics.filter(r=>r.assessment==='not-assessed');
 const partial=relics.filter(r=>['typed-partial','structured-stat-partial'].includes(r.assessment));
 const count=(arr,re)=>arr.filter(x=>re.test(String(x.d||'').replace(/\s+/g,' ').toLowerCase())).length;
 const gaps=Object.fromEntries(Object.entries(groups).map(([k,re])=>[k,[count(untyped,re),count(unknown,re),count(partial,re)]]));
 const recipe=tally(cards.filter(x=>x.s.recipe&&x.s.metadata.kind==='monster'),x=>x.s.recipe.method+'/'+x.s.recipe.status);
 return {cards:cards.length,cardStatus:tally(cards,x=>x.s.status),untyped:untyped.length,recipe,activeRelics:relics.length,relicStatus:tally(relics,r=>r.assessment),gaps};
}
console.log(JSON.stringify({base:report(base),merged:report(merged)},null,2));
