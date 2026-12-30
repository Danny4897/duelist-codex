import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {buildContext,scoreCard,analyzePack} from './merged-api.mjs';
const dir=process.env.YGORD_FIXTURE_DIR;
const base=JSON.parse(readFileSync(dir+'/game/content.json'));
const aio=JSON.parse(execFileSync('python',['-c',`import zipfile,json,sys\nwith zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps({k:json.loads(z.read(k)) for k in ['cards/cards.json','characters.json','packs.json']}))`,dir+'/aio.zip'],{maxBuffer:30000000}));
const content={...base,cards:[...base.cards,...aio['cards/cards.json'].add],characters:[...base.characters,...aio['characters.json'].add],packs:[...base.packs,...aio['packs.json'].add]};
const cards=new Map(content.cards.map(c=>[c.name.toLowerCase(),c]));
const id=n=>{const c=cards.get(n.toLowerCase());assert.ok(c,n);return c.id};
const names=['Galaxy-Eyes Photon Dragon','Photon Thrasher','Photon Crusher','Photon Crusher','Galaxy Mirror Sage','Photon Caesar','Photon Lead','Galaxy Trance','Sakuretsu Armor','Orbital 7','Photon Advancer','Eclipse Wyvern','Air Armor Ninja','Photon Trident','Vampiric Koala','XX-Saber Ragigura','XX-Saber Boggart Knight','X-Saber Anu Piranha','XX-Saber Emmersblade','XX-Saber Faultroll','Photon Hand','Cipher Soldier','Photon Sabre Tiger','Photon Change','Starliege Lord Galaxion','Galaxy-Eyes Full Armor Photon Dragon','Photon Papilloperative','Number 90: Galaxy-Eyes Photon Lord'];
const ctx=(extra=[],reserve=[],custom=content)=>{const chosen=[...names,...extra];const pool=[...chosen,...reserve].map(id);return buildContext({character:0,variant:0,round:2,loop:0,pool,selected:chosen.map((_,i)=>i),artifacts:[],card_marks:{},deck_rules:{min:20,extra:15,cards:{}}},custom)};
const score=(name,c)=>scoreCard(id(name),c,{location:'shop'});
test('Actual Photon shop: no unconditional advertisement of impossible tribute or thin Ninja lines',()=>{
 const c=ctx();const r=score('Orcustrated Attack',c);assert.equal(r.recommendation,'none');assert.ok(r.warnings.some(w=>w.code==='structure-missing-family-tribute'&&w.hard));
 for(const n of ['Senior Silver Ninja','Black Dragon Ninja','Upstart Golden Ninja']){const r=score(n,c);assert.notEqual(r.recommendation,'suggested',n);assert.ok(r.warnings.some(w=>w.code==='structure-thin-monster-line'),n);}
 assert.equal(score('Photon Change',c).recommendation,'suggested');assert.equal(score('XX-Saber Emmersblade',c).recommendation,'suggested');
 const pack=analyzePack({id:'target',common:['Orcustrated Attack','Black Dragon Ninja','Senior Silver Ninja','Photon Change'].map(id)},c);assert.equal(pack.suggested,1);
});
test('Alternative family resources and owned-only availability are distinguished',()=>{
 for(const n of ['Orcust Harp Horror','World Legacy - "World Wand"']){
  const selected=score('Orcustrated Attack',ctx([n]));assert.ok(!selected.warnings.some(w=>w.code.startsWith('structure-')&&w.hard),n);
  const reserve=score('Orcustrated Attack',ctx([],[n]));assert.ok(reserve.warnings.some(w=>w.code==='structure-family-tribute-owned-only'&&!w.hard),n);assert.notEqual(reserve.recommendation,'suggested',n);
 }
});
test('Unrelated optional and independent text is not a hard missing-cost diagnosis',()=>{
 const source=cards.get('orcustrated attack'),testDesc=desc=>{const alt={...content,cards:content.cards.map(c=>c.id===source.id?{...c,desc}:c)};return score('Orcustrated Attack',ctx([],[],alt));};
 for(const text of ['Draw 1 card. You can also Tribute 1 "Orcust" monster; destroy 1 card on the field.','When a monster declares an attack: Target 1 monster your opponent controls; banish it. Once per turn: You can Tribute 1 "Orcust" monster; draw 1 card.','Tribute 1 monster; target 1 monster on the field; destroy it.'])assert.ok(!testDesc(text).warnings.some(w=>w.code==='structure-missing-family-tribute'));
});
