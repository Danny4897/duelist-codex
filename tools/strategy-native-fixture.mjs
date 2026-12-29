import {readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
import {buildContext} from '../src/engine.js';import {strategicPlans} from '../src/strategy-planner.js';
import * as old from '../../codex-1.3-lab/src/engine.js';import {liveBuildPlan as oldGuide} from '../../codex-1.3-lab/src/build-plan.js';
import assert from 'node:assert/strict';
const base=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json')),aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys
with zipfile.ZipFile(sys.argv[1]) as z: print(z.read('cards/cards.json').decode())`,process.env.YGORD_AIO_FIXTURE_ZIP||'../native-fixture/aio.zip'],{maxBuffer:30*1024*1024}));
const cards=[...new Map([...base.cards,...aio.add].map(c=>[c.id,c])).values()];const byName=n=>cards.find(c=>c.name===n),byId=new Map(cards.map(c=>[c.id,c]));
const main=['Battlewasp - Sting the Poison','Battlewasp - Sting the Poison','Battlewasp - Sting the Poison','Battlewasp - Twinbow the Attacker','Battlewasp - Twinbow the Attacker','Battlewasp - Twinbow the Attacker','Battlewasp - Pin the Bullseye','Battlewasp - Pin the Bullseye','Battlewasp - Arbalest the Rapidfire','Battlewasp - Arbalest the Rapidfire','Battlewasp - Dart the Hunter','Speedroid Terrortop','Speedroid Terrortop','Speedroid Taketomborg','Speedroid Taketomborg','Speedroid Red-Eyed Dice','Speedroid Red-Eyed Dice','Speedroid Double Yoyo','Gokipole','Insect Knight','Revival Swarm','Revival Swarm','Foolish Burial','Summoning Swarm','Pot of Greed','Dark Hole','Monster Reborn','Book of Moon','Waboku','Mystical Space Typhoon','D.D. Warrior Lady','Inzektor Dragonfly','Inzektor Centipede','Crystal Beacon','Crystal Blessing','Constellar Kaus','Constellar Pollux','Axe Raider','Vorse Raider','Cyber Tutu','Cyber Gymnast','Malevolent Nuzzler','Mystic Tomato','Sangan'];
const extra=['Battlewasp - Hama the Conquering Bow','Battlewasp - Azusa the Ghost Bow','Battlewasp - Halberd the Charge','Hi-Speedroid Chanbara','Hi-Speedroid Hagoita','Crystal Wing Synchro Dragon','Stardust Dragon','Black Rose Dragon','Constellar Pleiades','Number 101: Silent Honor ARK'];
function make(names=main,minimum=20){const all=[...names,...extra].map(byName);assert.ok(all.every(Boolean),names.filter(n=>!byName(n)).join(','));const run={character:0,round:0,variant:0,pool:all.map(c=>c.id),selected:[],deck_rules:{min:minimum,copies:3},card_marks:{},artifacts:[]};return buildContext(run,{...base,cards,characters:[{name:'Shinji Weber',cards:['Battlewasp - Sting the Poison','Battlewasp - Hama the Conquering Bow']}]},{});}

const ctx=make(),candidate=strategicPlans(ctx)[0];
const char={name:'Shinji Weber',cards:['Battlewasp - Sting the Poison','Battlewasp - Hama the Conquering Bow']},content={...base,cards,characters:[char]},pool=[...main,...extra].map(n=>byName(n).id),selected=[];
const isExtra=c=>!!(c.data.type&(64|8192|8388608|67108864));
const run={character:0,round:0,variant:0,pool,selected,deck_rules:{min:20,copies:3},card_marks:{},artifacts:[]};
while(selected.filter(i=>!isExtra(byId.get(pool[i]))).length<20||selected.filter(i=>isExtra(byId.get(pool[i]))).length<candidate.extra.length){
 const c=old.buildContext(run,content,{}),cache=new Map(),get=id=>{if(!cache.has(id))cache.set(id,old.scoreCard(id,c,{location:'deck'}));return cache.get(id);},p=oldGuide(c,get),next=p.next;
 if(!next)break;const ix=pool.findIndex((id,i)=>id===next.cardId&&!selected.includes(i));if(ix<0)break;selected.push(ix);
 if(selected.length>40)break;
}
const oldDeck={main:selected.filter(i=>!isExtra(byId.get(pool[i]))).map(i=>pool[i]),extra:selected.filter(i=>isExtra(byId.get(pool[i]))).map(i=>pool[i])};
const conMain=['Waboku','Constellar Virgo','Constellar Kaus','Constellar Kaus','Constellar Algiedi','Constellar Algiedi','Dust Tornado','Monster Reborn','Monster Reborn','Constellar Siat','Constellar Aldebaran','Constellar Meteor','Constellar Twinkle','Constellar Twinkle','Constellar Star Chart','Constellar Star Chart','Constellar Sheratan','Constellar Sheratan','Enemy Controller','Enemy Controller','Constellar Sombre','Constellar Sombre','Threatening Roar','Book of Moon','Honest','Constellar Star Cradle','Constellar Pollux','Constellar Pollux','Bottomless Trap Hole'].map(n=>byName(n).id);
const conExtra=['Constellar Ptolemy M7','Constellar Ptolemy M7','Constellar Omega','Constellar Omega','Constellar Hyades','Constellar Pleiades','Constellar Pleiades','Constellar Pleiades'].map(n=>byName(n).id);
console.log(JSON.stringify({results:[
 {name:'Battlewasp strategy',baseline:{deck:oldDeck},candidate:{deck:{main:candidate.main,extra:candidate.extra}},goalIds:[byName('Battlewasp - Hama the Conquering Bow').id,byName('Hi-Speedroid Chanbara').id,byName('Crystal Wing Synchro Dragon').id]},
 {name:'Constellar Kaus vs Lady',baseline:{deck:{main:[...conMain,byName('D.D. Warrior Lady').id],extra:conExtra}},candidate:{deck:{main:[...conMain,byName('Constellar Kaus').id],extra:conExtra}},goalIds:[byName('Constellar Pleiades').id]}
]},null,2));
