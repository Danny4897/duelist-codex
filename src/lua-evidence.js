import {LUA_FACTS} from './lua-facts.generated.js';
/* Cross-reference script observations. Never execute scripts or interpret an
 * arbitrary callback as a proven legal activation. Native versions override
 * MDPro reference by exact card ID. */
const LUA_SOURCE=['MDPro4 reference','YGORD native 0.2.71','YGORD AIO 3.1.0 override'];
const LUA_FLAGS={condition:1,cost:2,target:4,deck:8,gy:16,hand:32,summon:64,search:128,destroy:256,negate:512,draw:1024,mill:2048,banish:4096,reasonCost:8192,cardTarget:16384,limit:32768,spellZone:65536,banished:131072,gyRange:262144,set:524288};
function luaFactsFor(card){
 const row=LUA_FACTS[Number(card?.id)];if(!row)return null;
 return {source:LUA_SOURCE[row[0]],sourceKind:row[0],mask:row[1],checks:(row[2]||[]).map(([zone,count,setcode])=>({zone,count,setcode}))};
}
function luaEvidence(card,roles,gate){
 const f=luaFactsFor(card);if(!f)return null;
 const matches=[];
 if(roles.includes('search')&&(f.mask&LUA_FLAGS.search)&&(f.mask&LUA_FLAGS.deck))matches.push('search');
 if(roles.includes('extend')&&(f.mask&LUA_FLAGS.summon))matches.push('summon');
 if(roles.includes('recover')&&(f.mask&LUA_FLAGS.gy)&&(f.mask&(LUA_FLAGS.summon|LUA_FLAGS.search)))matches.push('recover');
 if(roles.includes('interact')&&(f.mask&(LUA_FLAGS.destroy|LUA_FLAGS.negate|LUA_FLAGS.banish)))matches.push('interaction');
 const zone={deck:'DECK',gy:'GRAVE','spell & trap zone':'SZONE','monster zone':'MZONE',field:'MZONE'};
 const checks=(gate?.requirements||[]).flatMap(r=>f.checks.filter(c=>c.zone===zone[r.zone]&&c.count===r.need));
 if(!matches.length&&!checks.length)return null;
 return {code:'lua-corroboration',source:f.source,roles:matches,checks,points:0,evidenceKind:'structural-script-reference'};
}
export {luaFactsFor,luaEvidence};
