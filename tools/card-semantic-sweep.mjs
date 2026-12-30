/* Offline static composition audit. Uses only operator-supplied native content
 * and local draft fixtures. No network, native save changes, or script runs. */
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import path from 'node:path';import {pathToFileURL} from 'node:url';
const [basePath,runPath,aioZip,rawApi,rawStart,rawStride,rawLimit]=process.argv.slice(2);
if(!basePath||!runPath||!aioZip)throw Error('Usage: node tools/card-semantic-sweep.mjs native-content.json draft-fixtures.json authorized-AIO.zip [compiled-api.mjs] [start] [stride] [limit]');
const api=await import(rawApi?pathToFileURL(path.resolve(rawApi)).href:new URL('../regression/merged-api.mjs',import.meta.url));const start=Number(rawStart||0),stride=Number(rawStride||1),limit=Number(rawLimit||1000000);if(![start,stride,limit].every(Number.isInteger)||start<0||stride<1||limit<1)throw Error('Invalid sample range');
const fixture=JSON.parse(fs.readFileSync(runPath));const base=JSON.parse(fs.readFileSync(basePath));const read=p=>JSON.parse(execFileSync('unzip',['-p',aioZip,p],{maxBuffer:30*1024*1024}));const aio=read('cards/cards.json').add;const content={...base,cards:[...base.cards,...aio],characters:[...base.characters,...read('characters.json').add.map(c=>({...c,extra_loadouts:c.loadouts||[]}))],artifacts:{...base.artifacts},artifactInfo:{...base.artifactInfo},packs:[...base.packs,...read('packs.json').add]};for(const r of read('relics.json').add){content.artifacts[r.key]=r;if(r.info)content.artifactInfo[r.key]=r.info;}
const type=c=>Number(c?.data?.type)||0;const extra=c=>!!(type(c)&(64|8192|8388608|67108864));const body=c=>!!(type(c)&1)&&!extra(c)&&!(type(c)&128)&&Number(c.level)>0&&Number(c.level)<=4&&!/cannot be normal summoned|must (?:first )?be special summoned/i.test(c.desc||'');
const index=new Map(content.cards.map(c=>[c.id,c]));const useContent=r=>r.source.startsWith('native-base')?base:content;
function make(r){const run={...r,selected:[...r.selected]},min=r.deck_rules?.min||20,steps=[],invalid=[];let ctx,guide;const selected=()=>run.selected.map(i=>index.get(run.pool[i]));
 for(let t=0;t<45;t++){
  const main=selected().filter(c=>!extra(c)).length;
  ctx=api.buildContext(run,useContent(r));const memo=new Map();const getScore=id=>{if(!memo.has(id))memo.set(id,api.scoreCard(id,ctx,{location:'deck'}));return memo.get(id);};ctx.getScore=getScore;
  guide=api.liveBuildPlan(ctx,getScore);const next=main<min?guide.next:guide.extraNext;
  if(!next)break;
  const id=next.cardId,card=index.get(id),at=run.pool.findIndex((v,i)=>v===id&&!run.selected.includes(i));
  if(at<0||!card){invalid.push({reason:'ownership',id});break;}
  const identity=Number(card.data?.alias)||card.id,copyLimit=Math.min(3,Number(run.deck_rules?.cards?.[id]??3));
  const count=selected().filter(c=>(Number(c.data?.alias)||c.id)===identity).length;
  if(count>=copyLimit){invalid.push({reason:'copy-limit',id,identity,count,copyLimit});break;}
  const row=getScore(id);const hard=row.warnings.filter(w=>w.hard===true||w.code==='fusion-payoff-unavailable');
  if(hard.length){invalid.push({reason:'hard-warning',id,hard:hard.map(x=>x.code)});break;}
  if(extra(card)&&api.materialHint(card,ctx.deck,ctx)?.code!=='materials-proxy'){invalid.push({reason:'extra-material',id});break;}
  run.selected.push(at);steps.push({id,extra:extra(card),conditional:!!next.conditional,provisional:next.reason==='temporary-slot',stage:next.stage});
 }
 const deck=selected(),main=deck.filter(c=>!extra(c)),ex=deck.filter(extra);ctx=api.buildContext(run,useContent(r));const quality=api.materialQuality(ctx);
 const nominal=ex.filter(c=>api.materialHint(c,deck,ctx)?.code==='materials-proxy').length;
 return {source:r.source,character:r.character,variant:r.variant,seed:r.seed,name:r.name,main:main.length,min,extra:ex.length,nominal,body:main.filter(body).length,openingNoBody:api.openingMiss(main.length,main.filter(body).length),provisional:steps.filter(s=>s.provisional).length,conditional:steps.filter(s=>s.conditional&&!s.extra).length,gy:quality?.cycleCoverage||{},gyPaths:quality?.cycleLinks?.length||0,discardPaths:api.cardSemanticDiscardPaths?api.cardSemanticDiscardPaths(deck).length:null,invalid,selected:run.selected.map(i=>run.pool[i]),steps:steps.length};
}
let count=0;
for(let i=start;i<fixture.runs.length&&count<limit;i+=stride,count++){
 try{const t=performance.now();const r=make(fixture.runs[i]);console.log(JSON.stringify({i,...r,ms:performance.now()-t}));}catch(e){console.log(JSON.stringify({i,error:e.message,stack:e.stack?.split('\n').slice(0,4)}));}
}
