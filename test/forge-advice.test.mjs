import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {buildContext} from '../src/engine.js';
import {FORGE_MOD,FORGE_VERSION,readForgeView,forgeAdvice} from '../src/forge-advice.js';

const fixtureDir=process.env.YGORD_FIXTURE_DIR||fileURLToPath(new URL('../../../rogue-lab/',import.meta.url));
const base=JSON.parse(readFileSync(path.join(fixtureDir,'game/content.json')));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json','packs.json']}))`,process.env.YGORD_AIO_FIXTURE_ZIP||path.join(fixtureDir,'aio-3.0.39.zip')],{maxBuffer:30*1024*1024}));
const content={...base,cards:[...base.cards,...aio['cards/cards.json'].add],characters:[...base.characters,...aio['characters.json'].add],packs:[...base.packs,...aio['packs.json'].add]};
const byName=new Map(content.cards.map(c=>[c.name.toLowerCase(),c]));
const cid=name=>{const c=byName.get(name.toLowerCase());assert.ok(c,name);return c.id;};
const rose=['Lonefire Blossom','Dandylion','Rose Girl','Miracle Fertilizer','Black Rose Dragon'];
const target='White Rose Dragon',targetId=cid(target);
const poor=['Dark Magician','Blue-Eyes White Dragon','Jerry Beans Man'];
const mod={id:FORGE_MOD,version:FORGE_VERSION};
const forgeRow=(name,patch={})=>({id:cid(name),group:'card:'+cid(name),count:0,copyLimit:3,inDeck:0,sources:['Duelist Pack'],...patch});
const fodderRow=(name,count,poolCount=count,patch={})=>({id:cid(name),group:'card:'+cid(name),count,poolCount,autoProtected:false,...patch});
function context(extra=[],marks={}){
 const pool=[...rose,...extra].map(cid);const character=content.characters.findIndex(c=>c.name==='Akiza Izinski');
 assert.ok(character>=0);
 const run={character,variant:0,round:2,loop:0,pool,selected:[0,1,2,3,4],artifacts:[],card_marks:marks};
 return {run,ctx:buildContext(run,content)};
}
// Shape modeled on Rogue Ascension Community Edition 1.1.0 card_forge.view(),
// whose actual installed source was audited separately. This fixture is not a
// claim that this fictional run has already happened.
function payload({character_targets=[forgeRow(target)],targets=[],fodder=[],protectedInstances=5}={}){
 return {open:true,cost:6,revision:'a'.repeat(64),targets,character_targets,fodder,spares:fodder.reduce((n,r)=>n+r.count,0),protected:protectedInstances};
}
function fakeApi(run,raw,overrides={}){
 const calls=[];
 const api={mods:[mod],screen:()=> 'shop',state:()=>({run}),command:async(name,value)=>{calls.push({name,value});return raw;},...overrides};
 return {api,calls};
}
const score=(id,location)=>{
 assert.ok(['deck','shop'].includes(location));
 return {recommendation:id===targetId?'suggested':'none',score:id===targetId?22:0,evidence:[],warnings:[]};
};

test('Forge only calls the supported installed mod read view on the shop, never its trade command',async()=>{
 const {run}=context();const raw=payload(),before=JSON.stringify(run);
 const {api,calls}=fakeApi(run,raw);const view=await readForgeView(api);
 assert.equal(view.status,'available');assert.equal(view.cost,6);
 assert.deepEqual(calls,[{name:'mod:rogue-ascension-community:card-forge-view',value:{}}]);
 assert.equal(JSON.stringify(run),before);assert.ok(!('revision' in view));
 for(const [patch,status] of [[{mods:[]},'not-installed'],[{mods:[{...mod,version:'9.0.0'}]},'unsupported-version'],[{screen:()=> 'draft'},'not-in-shop']]){
  const h=fakeApi(run,raw,patch);assert.equal((await readForgeView(h.api)).status,status);assert.equal(h.calls.length,0);
 }
 const shut=fakeApi(run,{open:false,cost:6,reason:'not open'});assert.equal((await readForgeView(shut.api)).status,'closed');
});

test('missing character-card acquisition and verified six-copy payment stay distinct from owned collection',async()=>{
 const {run,ctx}=context(poor.flatMap(n=>[n,n,n]));
 const raw=payload({fodder:poor.map(n=>fodderRow(n,3))});
 const {api}=fakeApi(run,raw);const before=JSON.stringify([ctx.pool,ctx.deckIds,ctx.marks,raw]);
 const report=forgeAdvice(ctx,score,await readForgeView(api));
 assert.equal(report.verified,true);assert.equal(report.status,'available');
 const [candidate]=report.targets;assert.equal(candidate.name,target);assert.equal(candidate.owned,0);assert.equal(candidate.availability,'verified');
 assert.equal(candidate.payment,'covered');assert.equal(candidate.cost,6);assert.equal(candidate.lowCostSacrifices.reduce((n,r)=>n+r.copies,0),6);
 assert.ok(candidate.lowCostSacrifices.every(r=>r.copies===2)); // one copy saved per identity
 assert.equal(ctx.ownedCounts.get(targetId)||0,0);assert.equal(JSON.stringify([ctx.pool,ctx.deckIds,ctx.marks,raw]),before);
});

test('no favorite, selected, signature, forged or last-copy payment; disclose manual review when not covered',async()=>{
 const favorite=poor[0],forged=poor[1],single=poor[2];
 const {run,ctx}=context([favorite,favorite,favorite,forged,forged,forged,single,rose[0]],{[cid(favorite)]:1});
 const raw=payload({fodder:[fodderRow(favorite,3),fodderRow(forged,3,3,{autoProtected:true}),fodderRow(single,1),fodderRow(rose[0],1,2)]});
 const report=forgeAdvice(ctx,score,await readForgeView(fakeApi(run,raw).api));
 const [candidate]=report.targets;assert.equal(candidate.payment,'review');assert.deepEqual(candidate.lowCostSacrifices,[]);
 assert.equal(candidate.eligibleCopies,8);
});

test('Forge does not suggest acquiring a card already unused, over its canonical cap or marked avoid',async()=>{
 const {run,ctx}=context([target],{[targetId]:-1});
 const raw=payload({character_targets:[forgeRow(target,{count:1})]});
 let report=forgeAdvice(ctx,score,await readForgeView(fakeApi(run,raw).api));
 assert.deepEqual(report.targets,[]);
 const {run:r2,ctx:c2}=context([target]);
 report=forgeAdvice(c2,score,await readForgeView(fakeApi(r2,raw).api));assert.deepEqual(report.targets,[]);
 const limit=payload({character_targets:[forgeRow(target,{count:3,copyLimit:3})]});
 assert.equal((await readForgeView(fakeApi(r2,limit).api)).status,'unverified');
});

test('stale or malformed view cannot create a verified offer/payment',async()=>{
 const {run,ctx}=context();
 const changing=fakeApi(run,payload(),{command:async()=>{run.pool.push(targetId);return payload();}});
 assert.equal((await readForgeView(changing.api)).status,'stale');
 const {run:r2,ctx:c2}=context();
 const malformed=payload({fodder:[]});malformed.spares=42;
 assert.equal((await readForgeView(fakeApi(r2,malformed).api)).status,'unverified');
 const good=await readForgeView(fakeApi(r2,payload()).api);
 assert.equal(forgeAdvice(ctx,score,{...good,contextKey:'different'}).status,'stale');
 for(const status of ['unsupported-version','unverified']){
  const report=forgeAdvice(c2,score,{status,verified:false});
  assert.equal(report.verified,false);assert.equal(report.cost,null);
  assert.ok(report.targets.every(row=>row.availability==='unverified'&&row.cost===null&&row.lowCostSacrifices.length===0));
 }
});

test('canonical group counted once, no target identity ever consumed',async()=>{
 const {run,ctx}=context(poor.flatMap(n=>[n,n,n]));
 const linked='card:'+cid(poor[0]);
 const raw=payload({fodder:[fodderRow(poor[0],3,6,{group:linked}),fodderRow(poor[1],3,6,{group:linked}),fodderRow(poor[2],3)],character_targets:[forgeRow(target,{group:linked})]});
 // This is a conservative adapter even on malformed/inconsistent target and
 // fodder alternate IDs: same group is never used as target payment.
 const [candidate]=forgeAdvice(ctx,score,await readForgeView(fakeApi(run,raw).api)).targets;
 assert.equal(candidate.payment,'insufficient');assert.equal(candidate.eligibleCopies,3);
 assert.deepEqual(candidate.lowCostSacrifices,[]);
});

test('1.6 engine conflicts block acquisition and positive engine evidence protects potential Forge payment',async()=>{
 const {run,ctx}=context(poor.flatMap(n=>[n,n,n]));
 const raw=payload({fodder:poor.map(n=>fodderRow(n,3))});
 const view=await readForgeView(fakeApi(run,raw).api);
 for(const code of ['engine-conflict-gy','engine-missing-response-cost','engine-missing-recruit-target']){
  const conflict=(id,location)=>({...score(id,location),warnings:id===targetId?[{code}]:[]});
  assert.deepEqual(forgeAdvice(ctx,conflict,view).targets,[]);
 }
 const engineId=cid(poor[0]);
 const positive=(id,location)=>({...score(id,location),evidence:id===engineId?[{code:'engine-reachable-payoff',points:13}]:[]});
 const [candidate]=forgeAdvice(ctx,positive,view).targets;
 assert.equal(candidate.payment,'review');assert.deepEqual(candidate.lowCostSacrifices,[]);
});

test('selected repeat only considered with evidence of a connected engine role',async()=>{
 const {run,ctx}=context([target]);run.selected.push(run.pool.length-1);
 const selectedCtx=buildContext(run,content),raw=payload({targets:[forgeRow(target,{count:1,inDeck:1})],character_targets:[]});
 const view=await readForgeView(fakeApi(run,raw).api);
 assert.deepEqual(forgeAdvice(selectedCtx,score,view).targets,[]);
 const positive=(id,location)=>({...score(id,location),evidence:id===targetId?[{code:'engine-reachable-payoff',points:13}]:[]});
 assert.equal(forgeAdvice(selectedCtx,positive,view).targets[0].name,target);
});
