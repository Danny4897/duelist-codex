import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeSnapshot,nativeResult,createNativeAffinityProvider,validatedCategories,rankNativeCandidates,validatedRelicWeights} from './merged-api.mjs';
const snapshot={pool:[1,2],selected:[0],round:1,character:0,artifacts:[],secret:'not forwarded'};
let context={poolCards:[{id:2},{id:1}],marks:{}};
const result={schema:1,source:'native-relic-affinity',kind:'deck-weight-not-shop-probability',rows:[{id:1,weight:2,related:true,features:['set:3']},{id:2,weight:.4,related:false,features:[]}]};
test('snapshot uses only public weighting fields, sorted collection scope, and authoritative marks',()=>{let x=nativeSnapshot(snapshot,context);assert.deepEqual(x.candidateIds,[1,2]);assert.equal(x.run.secret,undefined);assert.equal(x.run.card_marks.constructor,Object);assert.equal(nativeSnapshot({...snapshot,history_mode:'tag'},context),null)});
test('result validation accepts exact full scope and rejects fabricated or partial data',()=>{const x=nativeSnapshot(snapshot,context);assert.equal(nativeResult(result,x).get(1).weight,2);assert.equal(nativeResult({...result,rows:result.rows.slice(1)},x),null);assert.equal(nativeResult({...result,rows:[...result.rows,{...result.rows[0]}]},x),null)});
test('cache refreshes after a change; stale response cannot apply',async()=>{let calls=0,run={...snapshot},resolve;const api={state:()=>({run}),command:()=>{calls++;return Promise.resolve(result)}};const provider=createNativeAffinityProvider(api,()=>context);assert.equal((await provider()).status,'available');assert.equal((await provider()).status,'available');assert.equal(calls,1);run={...run,selected:[1]};assert.equal((await provider()).status,'available');assert.equal(calls,2);const asyncApi={...api,command:()=>new Promise(r=>resolve=r)};const second=createNativeAffinityProvider(asyncApi,()=>context);const pending=second();run={...run,round:2};resolve(result);assert.equal((await pending).status,'stale')});

test('native evidence cannot promote an incompatible card or exhausted copy',()=>{
 const evidence=new Map([[1,{weight:100,related:true}],[2,{weight:0.4,related:false}],[3,{weight:9,related:true}],[4,{weight:2,related:true}],[5,{weight:500,related:true}]]);
 const scores={1:{owned:1,inDeck:0,recommendation:'none',score:90},2:{owned:2,inDeck:0,recommendation:'suggested',score:10},3:{owned:1,inDeck:0,recommendation:'conditional',score:99},4:{owned:3,inDeck:1,recommendation:'suggested',score:90,copyAdvice:{target:1}},5:{owned:2,inDeck:0,recommendation:'suggested',score:11,mark:-1}};
 assert.deepEqual(rankNativeCandidates(evidence,{},id=>scores[id]).map(r=>r.id),[2,3]);
});
test('only complete requested categories accepted and cache follows category scope',async()=>{
 assert.equal(validatedCategories([{key:'burn',weight:2}],['burn']).get('burn'),2);assert.equal(validatedCategories([{key:'other',weight:2}],['burn']).size,0);
 const api={state:()=>({run:snapshot}),command:(_,data)=>Promise.resolve({...result,categories:data.categoryKeys.map(key=>({key,weight:1.5}))})};const provider=createNativeAffinityProvider(api,()=>context);
 assert.equal((await provider(['burn'])).categories.get('burn'),1.5);assert.equal((await provider(['wind'])).categories.has('burn'),false);
});

test('Native relic factors validate exact scope, product, reserved state and stale gold; independent from strategic ranking',async()=>{
 const run={...snapshot,stage:'shop',gold:78,lp:8000,bias:'burn',shop_general:false,relic_locks:['gale'],shop:[{id:'gale',kind:'artifact',price:82},{id:'ankh',kind:'artifact',price:65,sold:true}],shop_reward:{relic:'gale'},hidden:'not forwarded'};
 const x=nativeSnapshot(run,context,[],[],['gale']);assert.equal(x.run.gold,78);assert.equal(x.run.hidden,undefined);assert.deepEqual(x.run.relic_stock,[{key:'gale',price:82,retained:true,guaranteed:true}]);
 const row={key:'gale',base:2,boost:3,weight:6,scope:'current-weighted-slot-factor',retained:true,guaranteed:true};
 assert.equal(validatedRelicWeights([row],x.run.relic_stock).get('gale').weight,6);assert.equal(validatedRelicWeights([{...row,weight:7}],x.run.relic_stock).size,0);assert.equal(validatedRelicWeights([{...row,retained:false}],x.run.relic_stock).size,0);assert.equal(validatedRelicWeights([{...row,base:-1}],x.run.relic_stock).size,0);
 let calls=0;const api={state:()=>({run}),command:()=>{calls++;return Promise.resolve({...result,relicWeights:[row]})}};const provider=createNativeAffinityProvider(api,()=>context);assert.equal((await provider([],[],['gale'])).relicWeights.get('gale').weight,6);run.gold=82;assert.equal((await provider([],[],['gale'])).relicWeights.get('gale').weight,6);assert.equal(calls,2);
});
