import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseHTML} from '../testdeps/node_modules/linkedom/esm/index.js';
import {buildContext,scoreCard} from './merged-api.mjs';
import {liveCampaign,readLiveDuel,liveHint,installLiveCoach} from './merged-api.mjs';
const base=JSON.parse(readFileSync((process.env.YGORD_FIXTURE_DIR||'../native-fixture')+'/game/content.json'));
const card=name=>{const c=base.cards.find(x=>x.name===name);assert.ok(c,name);return c;};
const pot=card('Pot of Greed'),wipe=card('Dark Hole'),body=card('Axe Raider'),follower=card('Mystical Elf'),reborn=card('Monster Reborn');
const original=JSON.stringify(base);
const ownCard=(c,extra='')=>`<button data-hand="0" data-code="${c.id}" data-preview="${c.id}" data-frame="spell" ${extra}><img alt="${c.name}"></button>`;
const zone=(c,side=0,props='',frame=true)=>`<button class="zone ${side?'enemy':''} ${props}" data-zone="${side},4,0" data-code="${c.id}" data-preview="${c.id}" ${frame?'data-frame="effect"':''}><img alt="${c.name}"><span class="power"><b data-stat="attack">1800</b>/<b data-stat="defense">1600</b></span></button>`;
const candidate=c=>`<button class="cardbtn" data-target="1" data-preview="${c.id}"><img alt=""><small class="card-place">Deck</small><span>${c.name}</span></button>`;
const hiddenEnemy={id:99999999,name:'SECRET ENEMY DO NOT READ'};
const run={character:0,variant:0,started_at:1,round:0,loop:0,stage:'duel',duel:{},pool:[pot.id,wipe.id,body.id,follower.id,reborn.id],selected:[0,1,2,3,4],artifacts:[]};
const ctx=buildContext(run,base,{});ctx.getScore=id=>scoreCard(id,ctx,{location:'deck'});
function fixture(o={}){
 const html=`<html lang="it"><body><div id="app"><div class="duel"><aside class="inspection"><h3>${o.inspected||''}</h3></aside><section class="duel-main"><div class="lpbar"><div class="life"><strong>8000</strong><span>Player</span></div><div class="turn">TURN<b>2</b></div><div class="life enemy"><strong>3500</strong><span>CPU</span></div></div><div class="field-wrap"><img class="field-character ${o.enemy?'fx-turn':''}"><img class="field-character own ${o.enemy?'':'fx-turn'}"><div class="mat">${o.zones||''}<div class="phases"><button class="active" data-phase="4" disabled>${o.localized?'Principale 1':'MP1'}</button><button data-phase="8" ${o.enemy?'disabled':''}>${o.localized?'Battaglia':'BP'}</button><button data-phase="512" ${o.enemy?'disabled':''}>${o.localized?'Finale':'EP'}</button>${o.confirm||''}</div></div></div>${o.prompt||''}<div class="hand">${o.hand||''}</div><div class="duel-tools duel-tools-right"><button data-do="duel-options">Options</button></div></section></div></div>${o.pop||''}</body></html>`;
 const {document,window}=parseHTML(html);globalThis.document=document;globalThis.CustomEvent=window.CustomEvent;globalThis.MutationObserver=window.MutationObserver;
 const api={options:{},screen:()=> 'duel',state:()=>({run}),content:()=>base};const campaign=liveCampaign(api,document);assert.ok(campaign);
 return {document,window,api,view:()=>readLiveDuel(campaign.root,ctx,document),hint:()=>liveHint(readLiveDuel(campaign.root,ctx,document),ctx,'en')};
}
const menu=(str)=>`<div class="action-pop">${str}</div>`;
const act=(label)=>`<button data-act="1:5">${label}</button>`;
test('Native contract fixture reads observed own hand, action popup and fixed phase IDs; generic draw has useful conditional advice before native verification',()=>{
 const a=fixture({hand:ownCard(pot),localized:true});assert.equal(a.view().phase,'MP1');assert.equal(a.hint().rule,'utility-inspect');assert.equal(a.hint().cardId,pot.id);assert.equal(a.hint().kind,'conditional');assert.match(a.hint().reason,/availability is not yet verified/);
 const b=fixture({hand:ownCard(pot),inspected:pot.name,pop:menu(act('Activate'))});assert.equal(b.hint().rule,'native-utility-effect');assert.equal(b.hint().kind,'offered');assert.match(b.hint().reason,/new resources/);
});
test('Disabled native popup gives a concrete blocked explanation, never a false activation or fallback action',()=>{
 const a=fixture({hand:ownCard(pot),inspected:pot.name,pop:menu('<button class="greyed" aria-disabled="true">Activate</button><p class="action-note">You cannot activate it now.</p>')});assert.equal(a.hint().rule,'native-action-blocked');assert.equal(a.hint().kind,'check');assert.match(a.hint().reason,/cannot activate/);
 const b=fixture({hand:ownCard(pot),inspected:pot.name,pop:menu('<button data-act="1:5" disabled>Activate</button>')});assert.equal(b.view().popChoices.length,0);assert.equal(b.hint().rule,'native-action-blocked');
});
test('Board wipe advice is grounded in visible asymmetry and does not rank activation on a populated own board',()=>{
 const a=fixture({hand:ownCard(wipe),inspected:wipe.name,zones:zone(body,1),pop:menu(act('Activate'))});assert.equal(a.hint().rule,'native-utility-effect');assert.match(a.hint().reason,/board wipe/);
 const b=fixture({hand:ownCard(wipe),inspected:wipe.name,zones:zone(body,1)+zone(follower,0),pop:menu(act('Activate'))});assert.equal(b.hint().rule,'native-actions');assert.match(b.hint().reason,/do not have evidence to prefer/);assert.doesNotMatch(b.hint().reason,/board wipe/);
});
test('Ordinary summon and revival shown by native action menu receive targeted advice rather than no recommendation',()=>{
 const a=fixture({hand:ownCard(body),inspected:body.name,pop:menu(act('Normal Summon')+act('Set'))});assert.equal(a.hint().rule,'native-summon');assert.equal(a.hint().cardId,body.id);assert.match(a.hint().title,/Normal Summon/);
 const b=fixture({hand:ownCard(reborn),inspected:reborn.name,zones:'<button class="zone pile" data-pile="0,grave"><span class="count">2</span></button>',pop:menu(act('Activate'))});assert.equal(b.hint().rule,'native-utility-effect');assert.match(b.hint().reason,/Graveyard/);
});
test('Localized phase button provides an observable next action but no blind end-turn instruction',()=>{
 const a=fixture({localized:true});assert.equal(a.hint().rule,'phase-option');assert.match(a.hint().title,/Finale/);assert.match(a.hint().reason,/not an instruction/);
});
test('Native confirmation and highlighted field selection are observable even when no prompt card list exists; opposing set identity remains excluded',()=>{
 const a=fixture({zones:'<button class="zone enemy selectable" data-field-target="0" data-zone="1,4,0" data-preview="99999999" data-code="99999999"><img alt="SECRET ENEMY DO NOT READ"></button>',confirm:'<button class="duel-confirm" data-do="confirm-target" disabled>✓</button>'});assert.equal(a.hint().rule,'highlighted-selection');assert.equal(a.view().fieldTargetCount,1);assert.doesNotMatch(JSON.stringify(a.view()),/99999999|SECRET ENEMY/);
 const b=fixture({zones:zone(body),confirm:'<button class="duel-confirm" data-do="confirm-target" aria-label="Confirm selection">✓</button>'});assert.equal(b.hint().rule,'selection-confirm');assert.equal(b.hint().kind,'offered');
});
test('Native hidden prompt and other-zone reaction orb supply an explicit next UI step; hidden orb does not',()=>{
 const a=fixture({prompt:'<div class="return-prompt"><button data-do="return-prompt">Return to selection</button></div>'});assert.equal(a.hint().rule,'return-selection');
 const b=fixture({enemy:true,prompt:'<div class="field-reaction"><div class="reaction-context">Chain effect</div></div><button class="reaction-orb reaction-available" aria-label="Choose an effect from another location">✦</button>'});assert.equal(b.hint().rule,'chain-other-location');assert.equal(b.hint().kind,'offered');
 const c=fixture({enemy:true,prompt:'<div class="field-reaction"></div><button class="reaction-orb reaction-available" hidden>✦</button>'});assert.notEqual(c.hint().rule,'chain-other-location');
});
test('Single native search target distinguished from a partially known list',()=>{
 const a=fixture({prompt:`<section class="prompt"><div class="pick-heading"><h3>Add 1 card to your hand</h3><b class="pick-count">0 / 1</b></div>${candidate(body)}</section>`});assert.equal(a.hint().rule,'single-search-target');
 const b=fixture({prompt:`<section class="prompt"><div class="pick-heading"><h3>Add 1 card to your hand</h3><b class="pick-count">0 / 1</b></div>${candidate(body)}<button class="cardbtn" data-target="2"><span>Hidden card</span></button></section>`});assert.notEqual(b.hint().rule,'single-search-target');
});
test('Coach mounted entry controller updates guidance from hypothesis to native offered option without native interactions or mutations',()=>{
 const {document,window,api}=fixture({hand:ownCard(pot),inspected:pot.name});const before=JSON.stringify(run);let native=0;api.command=()=>{native++;};api.render=()=>{native++;};
 const ctl=installLiveCoach(api,()=>ctx,{liveNotes:[]},document);assert.ok(ctl);ctl.sync();document.querySelector('.dc-live-toggle').dispatchEvent(new window.Event('click',{bubbles:true}));
 assert.match(document.querySelector('.dc-live-panel').textContent,/Pot of Greed/);assert.ok(document.querySelector('.dc-live-hint.conditional'));
 const pop=document.createElement('div');pop.className='action-pop';pop.innerHTML=act('Activate');document.body.append(pop);ctl.sync();assert.ok(document.querySelector('.dc-live-hint.offered'));assert.match(document.querySelector('.dc-live-panel').textContent,/Activate · Pot of Greed/);assert.equal(native,0);assert.equal(JSON.stringify(run),before);assert.equal(JSON.stringify(base),original);ctl.dispose();
});
