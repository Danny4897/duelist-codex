// Constructed observations only. Never read or transmit any replay.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {buildContext,learnImportRecords,learnCreate,learnMerge,learnPreferences,coachConnectedHint} from './merged-api.mjs';

const data=JSON.parse(fs.readFileSync(path.join(process.env.YGORD_FIXTURE_DIR,'game/content.json')));
const pick=name=>data.cards.find(c=>c.name===name);
const source=pick('Reinforcement of the Army'), monster=pick('Kuriboh'),other=pick('Celtic Guardian');
const pool=[source.id,monster.id,other.id];
const ctx=buildContext({character:0,pool,selected:[0,1,2],artifacts:[]},{...data,version:'0.2.72'});
const own=card=>({id:card.id,name:card.name,card,location:'hand',negated:false});
function screen(card,label,opts={}){
  return {turn:2,phase:'MP1',hp:{own:8000,enemy:8000},hand:[own(card)],own:[],enemy:[],
    ownMonsterCount:0,enemyMonsters:0,enemyBackRow:0,reactions:[],reactionPicker:[],relics:[],
    popChoices:[label],popOpen:true,inspectedCard:own(card),ownTurn:true,...opts};
}
const advise=(v,state=null)=>coachConnectedHint(v,ctx,'en',state,null);
async function history(card,action,{prompt='SELECT_IDLECMD',ambiguous=false,eventsOnly=false}={}){
  const sourceReplayDigest='3'.repeat(64),gameVersion='0.2.72',core='ocgcore-wasm-0.1.2';
  const actor={action,cardId:card.id,optionOrdinal:0};
  const trace={schemaVersion:1,kind:'codex-learn-verified-trace',records:[{
    sourceReplayDigest,scenarioDigest:'4'.repeat(64),
    verifier:{engine:'ygord-native',version:gameVersion,completed:true,errors:0,legalReplay:true,expectedResponses:5,replayedResponses:5},
    context:{gameVersion,core,format:'solo-campaign',deck:{main:pool,extra:[],ordered:true}},
    result:{outcome:'win',metrics:{}},
    ownEvents:[{turn:2,responseIndex:0,cardId:card.id,kind:action.includes('SUMMON')?'summon':'activate'}]
  }]};
  const decisions={schemaVersion:1,kind:'codex-native-visible-decisions',records:[{
    sourceReplayDigest,gameVersion,core,completed:true,expectedResponses:5,replayedResponses:5,
    observations:[{turn:2,phase:4,responseIndex:0,prompt,
      visible:{lp:[8000,8000],own:{hand:[card.id],monsters:[null],spells:[null]},opponent:{monsters:[null],spells:[null]}},
      legalOptions:[actor,ambiguous?{...actor,optionOrdinal:1}:{action:'TO_EP',optionOrdinal:1}],chosen:actor}]
  }]};
  const state=learnCreate(null);
  learnPreferences(state,{prioritize:true});
  learnMerge(state,await learnImportRecords(trace));
  if(!eventsOnly)learnMerge(state,await learnImportRecords(decisions));
  return state;
}
function noRankingChange(view,learner){
  const current=advise(view),withHistory=advise(view,learner);
  const {learn,learnText,...independent}=withHistory;
  assert.deepEqual(independent,current,'History must not alter live recommendation');
  return learn;
}
test('QA13 Same native decision category, never normal vs special',async()=>{
  for(const [event,label,other] of [['SELECT_SUMMON','Normal Summon','Special Summon'],['SELECT_SPECIAL_SUMMON','Special Summon','Normal Summon']]){
    const learner=await history(monster,event);
    const ok=noRankingChange(screen(monster,label),learner);
    assert.equal(ok?.evidenceKind,'external-recorded-visible-decisions');
    assert.equal(ok?.legalStateVerified,false);assert.equal(ok?.causal,false);
    assert.equal(noRankingChange(screen(monster,other),learner),undefined);
    assert.equal(noRankingChange(screen(monster,'Summon'),learner),undefined);
  }
});
test('QA14 Sidecar mismatch cannot fall back to less specific replay totals',async()=>{
  const learner=await history(source,'SELECT_ACTIVATE');
  const matched=noRankingChange(screen(source,'Activate'),learner);
  assert.equal(matched?.matched,1);
  for(const state of [{turn:3},{phase:'MP2'},{hp:{own:7999,enemy:8000}},
    {hand:[own(source),own(other)]},{enemyMonsters:1},{enemyBackRow:1},{ownHidden:1}]){
    assert.equal(noRankingChange(screen(source,'Activate',state),learner),undefined,JSON.stringify(Object.keys(state)));
  }
});
test('QA15 Pending selection, absent, disabled, negated, duplicate and enemy actions',async()=>{
  const learner=await history(source,'SELECT_ACTIVATE');
  assert.equal(noRankingChange(screen(source,'Activate'),learner)?.chosen,1);
  for(const state of [{fieldSelectedCount:1},{fieldTargetCount:1},{popOpen:false},{popChoices:[]},
    {popChoices:['Activate','Activate']},{inspectedCard:{...own(source),negated:true}},
    {ownTurn:false,enemyTurn:true},{hand:[]},{hand:[own(source),own(source)]},{reactions:[{name:'reaction'}]}]){
    assert.equal(noRankingChange(screen(source,'Activate',state),learner),undefined,JSON.stringify(Object.keys(state)));
  }
  assert.equal(advise(screen(source,'Activate',{popChoices:[]}),learner).kind,'check');
  assert.equal(advise(screen(source,'Activate',{fieldSelectedCount:1}),learner).kind,'check');
});
test('QA16 Historical chains or ambiguous effects cannot confirm an idle action',async()=>{
  const view=screen(source,'Activate');
  assert.equal(noRankingChange(view,await history(source,'SELECT_ACTIVATE'))?.matched,1);
  for(const h of [await history(source,'ACTIVATE_CHAIN',{prompt:'SELECT_CHAIN'}),
    await history(source,'SELECT_ACTIVATE',{ambiguous:true})]){
    assert.equal(noRankingChange(view,h),undefined);
  }
});
test('QA17 Event-only evidence stays descriptive, opt-in and turn-scoped',async()=>{
  const h=await history(source,'SELECT_ACTIVATE',{eventsOnly:true});
  const evidence=noRankingChange(screen(source,'Activate'),h);
  assert.equal(evidence?.legalStateVerified,false);assert.equal(evidence?.scope,'incomplete-context');
  assert.equal(noRankingChange(screen(source,'Activate',{turn:3}),h),undefined);
  learnPreferences(h,{prioritize:false});
  assert.equal(noRankingChange(screen(source,'Activate'),h),undefined);
});
