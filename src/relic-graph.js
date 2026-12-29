/* Audited static relic graph. Exact normalized fingerprints; unknown definitions abstain. */
const rgNorm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
function relicFingerprint(text){let n=2166136261;for(const c of rgNorm(text))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n.toString(16).padStart(8,'0');}
const rgType=c=>Number(c?.data?.type)||0;
const rgMain=c=>!!(rgType(c)&1)&&!(rgType(c)&(64|8192|8388608|67108864));
const rgNamed=(c,n)=>rgNorm(c?.name)===rgNorm(n);
const rgSet=(c,n)=>(Array.isArray(c?.data?.setcodes)?c.data.setcodes:[]).some(x=>(Number(x)&0xfff)===(n&0xfff)&&((n>>12)&(Number(x)>>12))===(n>>12));
const rgLvl=(c,min,max)=>rgMain(c)&&Number(c?.level)>=min&&Number(c?.level)<=max;
const rgRace=(c,r)=>rgNorm(c?.race)===rgNorm(r);
const rgLow=(c,r,max)=>rgLvl(c,1,max)&&(!r||rgRace(c,r))&&!!(rgType(c)&16);
const select=(pred,role,requires=[])=>({pred,role,requires});
const req=(code,pred,count=1)=>({code,pred,count});
const insect=(min,max)=>c=>rgLvl(c,min,max)&&rgRace(c,'Insect');
const frog=c=>rgMain(c)&&(rgSet(c,18)||rgNamed(c,'T.A.D.P.O.L.E.'));
const tree=c=>rgMain(c)&&rgNamed(c,'Treeborn Frog'),high=c=>rgLvl(c,5,12),sync=c=>!!(rgType(c)&8192),fusion=c=>!!(rgType(c)&64),tg=c=>sync(c)&&rgSet(c,39),earth=c=>rgMain(c)&&rgSet(c,0x1021),iron=c=>rgMain(c)&&rgSet(c,37),nordic=c=>rgMain(c)&&rgSet(c,66),aesir=c=>sync(c)&&rgSet(c,75),umi=c=>!!(rgType(c)&2)&&(rgNamed(c,'Umi')||rgNamed(c,'A Legendary Ocean')),reptile=c=>rgMain(c)&&rgRace(c,'Reptile');
const def=(hash,window,limit,conditions,costs,results,locks,selectors)=>({hash,window,limit,conditions,costs,results,locks,selectors});
const RELIC_GRAPH=Object.freeze({
 rd_start_arachne_tactics:def('4b8b3c92','own-standby','per-turn-not-stated',['opponent-monster','opponent-no-faceup-attack'],[],['search','tribute-opponent-monsters'],['tribute-summon-restrictions'],[select(insect(5,12),'search-target')]),
 rd_start_cutaneous_myiasis:def('b8a0b380','own-main','once-turn',['faceup-opponent-owned-monster-under-own-control'],['send-opponent-owned-monster-to-gy'],['special-from-hand-or-deck','become-dark'],['summon-restrictions'],[select(insect(1,4),'summon-target')]),
 rd_start_frog_prince:def('d27f4272','own-main','once-turn',['eligible-card-in-deck'],['discard-one'],['search-or-send-to-gy'],[],[select(frog,'search-or-gy-target')]),
 rd_start_frognarch:def('bf296f4d','draw-or-tribute-trigger','once-turn-per-branch',['treeborn-tribute-summon','eligible-card-in-deck'],[],['return-own-spell-trap','search-after-tribute'],[],[select(high,'search-target',[req('treeborn',tree)]),select(tree,'enabler',[req('high-level-target',high)])]),
 rd_attunement:def('b9d612c1','own-main','once-duel',['faceup-own-monster','synchro-materials-and-levels'],[],['toggle-tuner-state'],['until-end-of-turn'],[select(rgMain,'potential-tuner',[req('synchro-extra',sync),req('other-main-body',rgMain,2)])]),
 rd_start_nordic_feast:def('b236b488','own-main','once-turn',['faceup-own-nordic'],['tribute-own-nordic'],['two-tokens'],['tokens-synchro-aesir-only'],[select(nordic,'tribute-enabler',[req('aesir-extra',aesir)]),select(aesir,'extra-target',[req('nordic-cost',nordic)])]),
 rd_start_recursion:def('4f362131','end-battle','once-turn',['synchro-summoned-tg-destroyed-in-battle','all-original-materials-in-gy'],[],['return-synchro-extra','revive-original-materials'],['all-materials-required'],[select(tg,'recovery-target')]),
 rd_start_mokey_mokey_day_off:def('d64f77b5','own-draw-before-normal-draw','once-turn',['five-low-normal-monsters-in-gy'],['shuffle-five-low-normal-monsters'],['replace-normal-draw-with-two'],['requires-five-physical-copies'],[select(c=>rgLow(c,null,2),'cost-resource',[req('five-low-normal-monsters',c=>rgLow(c,null,2),5)])]),
 rd_start_planetarium:def('585b7089','after-own-summon','three-turn',['summoned-low-fairy-normal','eligible-target-in-deck'],[],['search-low-fairy'],[],[select(c=>rgLow(c,'Fairy',2),'trigger-body',[req('low-fairy-search-target',c=>rgLvl(c,1,2)&&rgRace(c,'Fairy'),2)]),select(c=>rgLvl(c,1,2)&&rgRace(c,'Fairy'),'search-target',[req('low-fairy-normal-trigger',c=>rgLow(c,'Fairy',2))])]),
 rd_start_servants_revival:def('2530d223','after-own-monster-leaves-field','once-turn',['faceup-low-zombie-normal-leaves-field'],[],['temporary-team-atk'],['until-opponent-end-turn'],[select(c=>rgLow(c,'Zombie',3),'trigger-body')]),
 rd_start_chacus_wave:def('a15e33a2','opponent-end','per-turn-not-stated',['opponent-skipped-battle-phase','faceup-own-earthbound'],[],['conditional-burn'],[],[select(earth,'trigger-body')]),
 rd_start_ccapacs_strike:def('0065f458','after-battle-damage','once-turn',['earthbound-direct-attack-damage','opponent-monster'],[],['destroy-opponent-monster','conditional-burn'],[],[select(earth,'trigger-body')]),
 rd_start_future_invested:def('fb58b606','after-faceup-banish','once-turn',['earthbound-banished-from-monster-zone','eligible-spell-trap-in-deck'],[],['search','gain-lp'],[],[select(earth,'trigger-body',[req('earthbound-spell-trap',c=>!!(rgType(c)&6)&&/earthbound immortal/i.test(c?.desc||''))])]),
 rd_start_solitary_confinement:def('8f9b8f5c','own-end','per-turn-not-stated',['no-own-attack-declared','faceup-own-iron-chain'],[],['conditional-burn','temporary-stat-buff'],[],[select(iron,'trigger-body')]),
 insect_swarm:def('97546ddc','own-standby','once-turn',['faceup-own-insect'],[],['special-token','token-stats-use-own-insects'],[],[select(c=>rgMain(c)&&rgRace(c,'Insect'),'token-enabler')]),
 fusion_gate:def('62279f9f','own-standby-or-fusion','per-turn-not-stated',['empty-own-monster-zone-for-extra-summon'],[],['flexible-fusion-materials','conditional-extra-summon'],['summon-restrictions-still-unverified'],[select(fusion,'extra-target'),select(rgMain,'material-resource',[req('fusion-extra',fusion)])]),
 ocean_dominion:def('3b3cbd9d','either-standby','once-duel',['eligible-field-spell-in-deck'],[],['place-field-spell','field-spell-protection'],[],[select(umi,'field-spell-target')]),
 perfect_adaptation:def('82fa2fce','activated-copy-effect','once-turn',['monster-in-either-gy','own-reptile'],[],['copy-name-level-original-stats'],['copy-target-and-timing-unverified'],[select(reptile,'copy-recipient')])});
function relicGraph(card,relic,context){const definition=RELIC_GRAPH[relic?.key];if(!definition)return {status:'unsupported',nodes:[]};const fingerprint=relicFingerprint(relic.description);if(fingerprint!==definition.hash)return {status:'changed-definition',nodes:[],fingerprint};const chosen=Array.isArray(context?.deck)?[...context.deck]:[];if(card&&!chosen.some(c=>Number(c.id)===Number(card.id)))chosen.push(card);const nodes=[];for(const s of definition.selectors){if(!s.pred(card))continue;const requirements=s.requires.map(r=>({code:r.code,required:r.count,found:chosen.filter(r.pred).length}));nodes.push({role:s.role,status:requirements.some(r=>r.found<r.required)?'missing-static-resource':'conditional',requirements});}return {status:nodes.some(n=>n.status==='conditional')?'conditional':nodes.length?'missing-static-resource':'not-applicable',fingerprint,rule:relic.key,window:definition.window,limit:definition.limit,conditions:[...definition.conditions],costs:[...definition.costs],results:[...definition.results],locks:[...definition.locks],nodes};}
export {relicFingerprint,relicGraph,RELIC_GRAPH};
