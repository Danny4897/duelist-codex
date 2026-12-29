import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as old from '../../codex-2.1/src/engine.js';
import * as now from '../src/engine.js';
import {liveBuildPlan as oldGuide} from '../../codex-2.1/src/build-plan.js';
import {liveBuildPlan as newGuide} from '../src/build-plan.js';
import {deckEvolution as oldEvolution} from '../../codex-2.1/src/evolution.js';
import {deckEvolution as newEvolution} from '../src/evolution.js';
import {structuralTargetGate} from '../src/xyz-plan.js';
const base=JSON.parse(readFileSync('../native-fixture/game/content.json')),aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json
with zipfile.ZipFile('../native-fixture/aio.zip') as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json','packs.json']}))`],{maxBuffer:30*1024*1024}));
const cards=[...new Map([...base.cards,...aio['cards/cards.json'].add].map(c=>[c.id,c])).values()],characters=[...base.characters,...aio['characters.json'].add],packs=[...base.packs,...aio['packs.json'].add],content={...base,cards,characters,packs};
const idx=new Map(cards.map(c=>[c.id,c])),names=new Map(cards.map(c=>[c.name,c.id])),packIdx=new Map(packs.map(p=>[p.id,p]));
const extra=id=>(idx.get(id)?.data?.type||0)&(64|8192|8388608|67108864);
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function drawPool(load,character,seed){const r=rng(seed),pool=[],add=id=>{if(idx.has(id)&&pool.filter(x=>x===id).length<3)pool.push(id)};
 const signature=(load.cards||[]).map(x=>typeof x==='number'?x:names.get(x)).filter(Boolean);for(const id of signature)add(id);
 for(const key of load.starting_packs||character.starting_packs||[]){const p=packIdx.get(key);if(!p)continue;const list=[...(p.common||[]),...(p.rare||[])].filter(x=>idx.has(x));
 for(let k=0;k<(p.size||9)&&list.length;k++)add(list[Math.floor(r()*list.length)]);}
 return pool.filter(id=>!extra(id)).length<20?null:pool;
}
function ctx(api,run,selected){const c=api.buildContext({...run,selected},content,{}),cache=new Map();c.getScore=id=>{if(!cache.has(id))cache.set(id,api.scoreCard(id,c,{location:'deck'}));return cache.get(id);};return c;}
function choose(api,guide,run,first){let selected=[...first],conditional=0,unfilled=false,invalidChosen=0;
 while(selected.filter(i=>!extra(run.pool[i])).length<20){
  const c=ctx(api,run,selected),p=guide(c,c.getScore);
  let id=p.next&&!extra(p.next.cardId)?p.next.cardId:null;
  if(!id){unfilled=true;break;}
  if(p.next.conditional)conditional++;
  const ix=run.pool.findIndex((v,i)=>v===id&&!selected.includes(i));if(ix<0){unfilled=true;break;}
  if(structuralTargetGate(idx.get(id),c.deck)?.hard)invalidChosen++;
  selected.push(ix);
 }
 const c=ctx(now,run,selected);return {selected,b:c.balance,invalidChosen,conditional,unfilled,dead:c.deck.filter(card=>!extra(card.id)&&structuralTargetGate(card,c.deck)?.hard).length};
}
const indices=[...base.playable];
for(const name of ['Alexis Rhodes','Shinji Weber','Reginald "Shark" Kastle','Jack Atlas','Yusei Fudo','Crow Hogan','Jaden Yuki','Aster Phoenix','Playmaker and Ai','Kite Tenjo','Trey','Jesse Anderson','Akiza Izinski']){const i=characters.findIndex((c,j)=>j>=base.characters.length&&c.name===name);if(i>=0)indices.push(i);}
const results=[];let skip=0;
for(const index of [...new Set(indices)]){
 const character=characters[index];
 for(let variant=0;variant<2;variant++){const load=now.variantOf(character,variant);if(!load?.cards?.length)continue;
 for(let seed=101;seed<104;seed++){const pool=drawPool(load,character,seed*197+index);if(!pool){skip++;continue;}
 const run={character:index,variant,round:0,loop:0,pool,selected:[],artifacts:[load.starting_relic||character.starting_relic].filter(Boolean),card_marks:{}};
 const first=[];for(let i=0;i<pool.length&&first.length<12;i++)if(!extra(pool[i]))first.push(i);
 first.push(...pool.map((id,i)=>extra(id)?i:null).filter(i=>i!==null).slice(0,5));
 const a=choose(old,oldGuide,run,first),b=choose(now,newGuide,run,first);
 results.push({name:character.name,variant,seed,old:a,new:b});
 }}
}
const avg=(side,key)=>results.reduce((a,x)=>a+Number(x[side].b[key]||0),0)/results.length;
const sum=(side,key)=>results.reduce((a,x)=>a+Number(x[side][key]||0),0);
const completed=side=>results.filter(x=>!x[side].unfilled).length;
console.log(JSON.stringify({cases:results.length,skip,completed:[completed('old'),completed('new')],dead:[sum('old','dead'),sum('new','dead')],newInvalidPicks:[sum('old','invalidChosen'),sum('new','invalidChosen')],conditional:[sum('old','conditional'),sum('new','conditional')],meanBodies:[avg('old','bodies'),avg('new','bodies')],meanResponses:[avg('old','interaction'),avg('new','interaction')],meanNoBody:[avg('old','openingNoBody'),avg('new','openingNoBody')],results},null,2));
