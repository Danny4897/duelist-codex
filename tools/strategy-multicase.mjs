import {readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
import {buildContext} from '../src/engine.js';import {strategicPlans} from '../src/strategy-planner.js';import {structuralTargetGate} from '../src/xyz-plan.js';
const base=JSON.parse(readFileSync('../native-fixture/game/content.json')),aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json
with zipfile.ZipFile('../native-fixture/aio.zip') as z: print(z.read('cards/cards.json').decode())`],{maxBuffer:30*1024*1024})),cards=[...new Map([...base.cards,...aio.add].map(c=>[c.id,c])).values()];const byId=new Map(cards.map(c=>[c.id,c]));
const input=JSON.parse(readFileSync('../native-lab-input/deck-pairs.json')),results=[];
for(const fixture of input.results){
 const run={character:0,round:0,variant:0,pool:fixture.pool,selected:[],deck_rules:{min:20,copies:3},card_marks:{},artifacts:[]};
 const ctx=buildContext(run,{...base,cards,characters:[fixture.character]},{}),start=Date.now(),plans=strategicPlans(ctx);
 for(const p of plans){const deck=[...p.main,...p.extra].map(id=>byId.get(id));if(p.main.length!==20)throw Error('wrong size');if(deck.some(c=>structuralTargetGate(c,deck)?.hard))throw Error('hard dead card');for(const id of new Set([...p.main,...p.extra]))if([...p.main,...p.extra].filter(x=>x===id).length>Math.min(3,ctx.ownedCounts.get(id)))throw Error('illegal copies');}
 results.push({name:fixture.name,milliseconds:Date.now()-start,plans:plans.map(p=>({name:p.name,main:p.main.length,extra:p.extra.length,starters:p.metrics.starters,recovery:p.metrics.recovery,routeCount:p.metrics.routeCount,cross:p.metrics.cross}))});
}
console.log(JSON.stringify(results,null,2));
