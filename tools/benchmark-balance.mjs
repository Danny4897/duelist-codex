import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const baseline=mkdtempSync(path.join(tmpdir(),'codex-balance-baseline-'));
const revision='4b87c53591ee759ad838fa769e8863af44ccc849';
for(const name of ['engine','relic-graph'])writeFileSync(path.join(baseline,name+'.js'),execFileSync('git',['show',revision+':src/'+name+'.js']));
writeFileSync(path.join(baseline,'package.json'),'{"type":"module"}');
const old=await import(pathToFileURL(path.join(baseline,'engine.js')).href);
import * as now from '../src/engine.js';

const fixture=process.env.YGORD_FIXTURE_DIR,archive=process.env.YGORD_AIO_FIXTURE_ZIP;if(!fixture||!archive)throw new Error('Set YGORD_FIXTURE_DIR and YGORD_AIO_FIXTURE_ZIP');
const base=JSON.parse(readFileSync(path.join(fixture,'game/content.json'))),aio=JSON.parse(execFileSync('python3',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json','packs.json']}))`,archive],{maxBuffer:30*1024*1024}));
const content={...base,cards:[...base.cards,...aio['cards/cards.json'].add],characters:[...base.characters,...aio['characters.json'].add],packs:[...base.packs,...aio['packs.json'].add]};
const idx=new Map(content.cards.map(c=>[c.id,c])),names=new Map(content.cards.map(c=>[c.name,c.id])),packIdx=new Map(content.packs.map(p=>[p.id,p]));
const extra=id=>(idx.get(id)?.data?.type||0)&(64|8192|8388608|67108864);
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function drawPool(load,character,seed){const r=rng(seed),pool=[],add=id=>{if(idx.has(id)&&pool.filter(x=>x===id).length<3)pool.push(id)};
 const signature=(load.cards||[]).map(x=>typeof x==='number'?x:names.get(x)).filter(Boolean);for(const id of signature)add(id);
 const packs=load.starting_packs||character.starting_packs||[];
 for(const key of packs){const p=packIdx.get(key);if(!p)continue;const list=[...(p.common||[]),...(p.rare||[])].filter(x=>idx.has(x));
 for(let k=0;k<(p.size||9)&&list.length;k++)add(list[Math.floor(r()*list.length)]);}
 // When a loadout uses non-vanilla pack schema or too few Main cards, abstain instead of inventing collection.
 if(pool.filter(id=>!extra(id)).length<20)return null;return pool;
}
function choose(api,run,first){let selected=[...first];while(selected.filter(i=>!extra(run.pool[i])).length<20){const c=api.buildContext({...run,selected},content);const choices=run.pool.map((id,i)=>({id,i})).filter(x=>!extra(x.id)&&!selected.includes(x.i)&&(c.deckCounts.get(x.id)||0)<3);
 const rows=choices.map(x=>({...x,r:api.scoreCard(x.id,c)})).filter(x=>x.r);
 rows.sort((a,b)=>(b.r.recommendation==='suggested')-(a.r.recommendation==='suggested')||b.r.score-a.r.score||a.id-b.id||a.i-b.i);if(!rows.length)break;selected.push(rows[0].i);}
 const c=now.buildContext({...run,selected},content);return {b:c.balance,deck:selected.map(i=>idx.get(run.pool[i]).name)};}
let results=[],skip=0;const indices=[...base.playable];
for(const name of ['Alexis Rhodes','Shinji Weber','Reginald "Shark" Kastle','Jack Atlas','Yusei Fudo','Crow Hogan','Jaden Yuki','Aster Phoenix','Playmaker and Ai','Kite Tenjo']){const i=content.characters.findIndex((c,j)=>j>=base.characters.length&&c.name===name);if(i>=0)indices.push(i);}
for(const index of indices){const character=content.characters[index];for(let variant=0;variant<2;variant++){const load=now.variantOf(character,variant);if(!load?.cards?.length)continue;for(let seed=1;seed<=2;seed++){const pool=drawPool(load,character,seed*197+index);if(!pool){skip++;continue;}
 const run={character:index,variant,round:0,loop:0,pool,selected:[],artifacts:[load.starting_relic||character.starting_relic].filter(Boolean),card_marks:{}};
 const first=[];for(let i=0;i<pool.length&&first.length<12;i++)if(!extra(pool[i]))first.push(i);
 const a=choose(old,run,first),b=choose(now,run,first);
 results.push({name:character.name,variant,seed,old:a.b,new:b.b,oldDeck:a.deck,newDeck:b.deck});}}}
const focus=results.filter(x=>['Joey Wheeler','Yugi Muto'].includes(x.name));function summary(rows){let improved=0,worse=0;for(const x of rows){if(x.new.bodies>x.old.bodies)improved++;if(x.new.bodies<x.old.bodies)worse++;}const avg=(side,key)=>rows.reduce((s,x)=>s+x[side][key],0)/rows.length;return {cases:rows.length,improved,worse,meanBodies:[avg('old','bodies'),avg('new','bodies')],meanResponses:[avg('old','interaction'),avg('new','interaction')],meanNoBody:[avg('old','openingNoBody'),avg('new','openingNoBody')],meanDependent:[avg('old','dependent'),avg('new','dependent')]};}
console.log(JSON.stringify({summary:summary(results),focus:summary(focus),skip,focusDetails:focus.map(x=>({name:x.name,variant:x.variant,seed:x.seed,before:x.old.bodies,after:x.new.bodies,interactions:[x.old.interaction,x.new.interaction]})),results},null,2));

rmSync(baseline,{recursive:true,force:true});
