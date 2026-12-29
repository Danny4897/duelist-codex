import {test} from 'node:test';import assert from 'node:assert/strict';
import {evolutionSnapshot,applyEvolution} from '../src/apply-evolution.js';
function fixture({reject=null}={}){
 let selected=new Set([0,1,2]),calls=[];const cards=[{index:0,id:11},{index:1,id:11},{index:2,id:22},{index:3,id:33},{index:4,id:33},{index:5,id:44}];
 const ctx={cards:()=>cards,deck:()=>cards.filter(c=>selected.has(c.index)),readOnly:false,async add(i){calls.push(['add',i]);if(reject===i)return false;selected.add(i);return true;},async remove(i){calls.push(['remove',i]);selected.delete(i);return true;}};
 return {ctx,calls,selected};
}
const swap={remove:{cardId:11},add:{cardId:33}};
test('Accept applies only one physical copy via native API',async()=>{const {ctx,selected,calls}=fixture();assert.equal((await applyEvolution(ctx,swap,evolutionSnapshot(ctx))).status,'applied');assert.deepEqual([...selected],[1,2,3]);assert.deepEqual(calls,[['remove',0],['add',3]]);});
test('Stale proposal never changes deck',async()=>{const {ctx,selected,calls}=fixture();const snap=evolutionSnapshot(ctx);selected.add(4);assert.equal((await applyEvolution(ctx,swap,snap)).status,'stale');assert.equal(calls.length,0);});
test('Rejected native addition restores removed cards',async()=>{const {ctx,selected}=fixture({reject:3});assert.equal((await applyEvolution(ctx,swap,evolutionSnapshot(ctx))).status,'rolled-back');assert.deepEqual([...selected].sort(),[0,1,2]);});
test('Package applies physical copies and refuses read-only mode',async()=>{const {ctx,selected}=fixture();const p={remove:[{cardId:11},{cardId:11}],add:[{cardId:33},{cardId:33}]};ctx.readOnly=true;assert.equal((await applyEvolution(ctx,p,evolutionSnapshot(ctx))).status,'unavailable');ctx.readOnly=false;assert.equal((await applyEvolution(ctx,p,evolutionSnapshot(ctx))).status,'applied');assert.deepEqual([...selected].sort(),[2,3,4]);});
