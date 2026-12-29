/* Shop relic advice is read-only. Catalog metadata and fingerprinted rules are
   evidence; a recommendation is not proof of an executable combo or win rate. */
import { relicMatches } from './engine.js';
import { RELIC_GRAPH, relicFingerprint } from './relic-graph.js';

const srArray = value => Array.isArray(value) ? value : [];
const srType = card => Number(card?.data?.type) || 0;
const srExtra = card => Boolean(srType(card) & (64 | 8192 | 8388608 | 67108864));
const srMonster = card => Boolean(srType(card) & 1);
const srUnique = values => [...new Set(values)];
const srFinite = value => typeof value === 'number' && Number.isFinite(value);

// Audited AIO mechanic rules, exact same text in 3.0.39 and 3.1.0.
// These are narrower than a free-text match. Actual board, timing and native
// summon restrictions still determine whether the effect can be used.
const SR_SYNCHRO_RULES = Object.freeze({
  rder_5d_05:{hash:'9bafe5b4',window:'own-main',limit:'once-turn',conditions:['faceup-own-tuner','nominal-synchro-levels'],costs:[],locks:['until-end-of-turn'],results:['level-plus-or-minus-one']},
  cursed_rder_5d_12:{hash:'0136d71d',window:'own-main',limit:'once-turn',conditions:['faceup-own-non-tuner','synchro-materials-and-levels'],costs:['banish-repurposed-non-tuner-on-leaving-field'],locks:['no-other-extra-deck-special-summons-this-turn'],results:['treat-non-tuner-as-tuner']},
  rder_ar_066:{hash:'b2929cf5',window:'after-own-synchro-leaves-field',limit:'once-turn',conditions:['own-synchro-left-field','tuner-in-hand'],costs:[],locks:['defense-position'],results:['special-tuner-from-hand','conditional-return-to-hand']},
  rder_ar_173:{hash:'3a2671d5',window:'own-main',limit:'once-turn',conditions:['faceup-wind-tuner','different-original-name-wind-tuner-in-hand'],costs:['return-own-wind-tuner'],locks:['new-tuner-wind-synchro-material-only-this-phase'],results:['special-wind-tuner-from-hand']},
  rder_ar_261:{hash:'e748eddd',window:'after-own-synchro',limit:'once-turn',conditions:['synchro-used-insect-tuner','tuner-in-gy','faceup-own-battlewasp','opponent-attack-position-battle'],costs:['send-equipped-tuner-to-gy'],locks:[],results:['equip-tuner','change-opponent-to-defense']},
});
const srLevel = card => Number(card?.level ?? card?.data?.level) || 0;
const srTuner = card => Boolean(srType(card)&4096);
const srSynchro = card => Boolean(srType(card)&8192);
const srWind = card => String(card.attribute).toUpperCase()==='WIND';
const srInsect = card => String(card.race).toLowerCase()==='insect';
function srSynchroEvidence(key,deck){
  const main=deck.filter(card=>srMonster(card)&&!srExtra(card)&&srLevel(card)>0);
  const tuners=main.filter(srTuner), bodies=main.filter(card=>!srTuner(card));
  const targets=deck.filter(srSynchro);
  if (!targets.length) return [];
  // Nominal two-material options only. Not a script-level legality proof.
  const levelPair=(tuners,bodies,targets,deltas)=>tuners.filter(t=>bodies.some(b=>deltas.some(d=>srLevel(t)+d>0&&targets.some(x=>srLevel(t)+d+srLevel(b)===srLevel(x)))));
  if (key==='rder_5d_05') return levelPair(tuners,bodies,targets,[-1,1]);
  if (key==='cursed_rder_5d_12'){
    return bodies.filter((t,i)=>bodies.some((b,j)=>i!==j&&targets.some(x=>srLevel(t)+srLevel(b)===srLevel(x))));
  }
  if (key==='rder_ar_066') return tuners;
  if (key==='rder_ar_173') {
    const wind=tuners.filter(srWind);
    return levelPair(wind,bodies,targets.filter(srWind),[0]).filter(t=>wind.some(other=>other.id!==t.id&&other.name!==t.name));
  }
  if (key==='rder_ar_261') {
    if (!deck.some(c=>/^Battlewasp -/.test(c.name||''))) return [];
    return levelPair(tuners.filter(srInsect),bodies,targets,[0]);
  }
  return [];
}

function shopRelicAdvice(key, context) {
  key = String(key ?? '');
  const raw = context.routeCatalog?.artifacts?.[key];
  const info = context.routeCatalog?.artifactInfo?.[key];
  const knownRule = Object.hasOwn(RELIC_GRAPH,key) || Object.hasOwn(SR_SYNCHRO_RULES,key);
  const result = {
    relicId: key, name: String(Array.isArray(raw) ? raw[0] : raw?.name || key),
    known: Boolean(raw && (info || knownRule)), recommendation: 'none', points: 0,
    evidenceKind: 'static-hypothesis', statMatches: [], conditionalMatches: [],
    warnings: [], ownedRelics: srArray(context.relics).map(relic => relic.key),
    selectedCount: srArray(context.deck).length,
  };
  if (!result.known) return result;
  if (result.ownedRelics.includes(key)) {
    result.warnings.push('already-owned'); return result;
  }
  const relic = {
    key, name: result.name, info:info || {},
    description: String(Array.isArray(raw) ? raw[2] : raw.description || ''),
    fusionRecipe: srArray(context.routeCatalog?.fusionMaterials?.[key]?.pieces),
  };
  result.fusionRecipe = relic.fusionRecipe;
  const owned = srArray(context.relics);
  const ownLock = (id,hash) => owned.some(r=>r.key===id&&relicFingerprint(r.description)===hash);
  const noExtra = ownLock('cursed_rd_stewards_embargo','9e64189c');
  const fusionOnly = ownLock('cursed_rd_cold_forged_pact','534b508f');
  const synchroDependent = Object.hasOwn(SR_SYNCHRO_RULES,key) || ['rd_attunement','rd_start_nordic_feast','rd_start_recursion'].includes(key);
  if ((noExtra||fusionOnly)&&synchroDependent || noExtra&&key==='fusion_gate') {
    result.warnings.push(noExtra?'owned-relic-extra-deck-lock':'owned-relic-fusion-only-lock'); return result;
  }
  const deck = srArray(context.deck).filter(c=>!srExtra(c)||(!noExtra&&(!fusionOnly||Boolean(srType(c)&64))));
  const monsters = deck.filter(srMonster);
  const mainMonsters = monsters.filter(card => !srExtra(card));
  const distinct = new Map(deck.map(card => [card.id, card]));
  const synchroRule = SR_SYNCHRO_RULES[key];
  if (synchroRule && relicFingerprint(relic.description)!==synchroRule.hash) {
    result.warnings.push('changed-definition'); return result;
  }
  let mainPositive = 0, penalty = 0, statConditional = false;
  for (const card of distinct.values()) {
    const copies = deck.filter(c => c.id === card.id).length;
    const match = relicMatches(card, relic, context);
    if (match.graph.status === 'changed-definition') {
      result.warnings = ['changed-definition']; return result;
    }
    const stats = match.hits.filter(hit => ['relic-stat','relic-penalty','relic-conditional'].includes(hit.code));
    if (stats.length) result.statMatches.push({cardId:card.id,name:card.name,copies,extra:srExtra(card),stats});
    if (match.statPoints && !srExtra(card)) mainPositive += copies;
    if (match.penalty) penalty += copies;
    if (match.hits.some(hit => hit.code === 'relic-conditional')) statConditional = true;
    if (match.graph.status === 'conditional' || match.graph.status === 'missing-static-resource') {
      result.conditionalMatches.push({cardId:card.id,name:card.name,copies,graph:match.graph});
    }
  }
  if (synchroRule) {
    for (const card of new Map(srSynchroEvidence(key,deck).map(c=>[c.id,c])).values()) {
      result.conditionalMatches.push({cardId:card.id,name:card.name,copies:deck.filter(c=>c.id===card.id).length,
        graph:{...synchroRule,rule:key,fingerprint:synchroRule.hash,status:'conditional',nodes:[{role:'nominal-synchro-resource',status:'conditional',requirements:[]}]}});
    }
  }
  const supported = result.conditionalMatches.filter(row => row.graph.status === 'conditional');
  const positive = result.statMatches.filter(row => row.stats.some(hit => hit.code === 'relic-stat'));
  const allPositive = positive.reduce((sum,row) => sum + row.copies,0);
  result.coverage = {mainPositive, mainMonsters:mainMonsters.length, selectedMonsters:monsters.length, negativeCopies:penalty};
  if (penalty) result.warnings.push('negative-selected-stat');
  if (statConditional) result.warnings.push('variable-stat');
  if (result.conditionalMatches.length && !supported.length) result.warnings.push('missing-static-resource');
  // More than a generic textual relation is required. Extra-only buffs are
  // conditional on summoning; graph nodes have explicit conditions and locks.
  const direct = mainPositive >= 2 && mainPositive / Math.max(1,mainMonsters.length) >= .35;
  const simpleEffect = ['atk','def','both'].includes(info?.effect);
  const graphKnown = Object.hasOwn(RELIC_GRAPH,key) || Boolean(synchroRule);
  const unknownSpecialEffect = !simpleEffect && !graphKnown;
  if (unknownSpecialEffect && allPositive) result.warnings.push('unverified-other-effect');
  const hasEvidence = allPositive > 0 || supported.length > 0;
  if (!hasEvidence) return result;
  const ratio = mainPositive / Math.max(1,mainMonsters.length);
  result.points = Math.max(0, Math.min(10,
    Math.round(ratio * 6) + Math.min(2,supported.length) + (allPositive > mainPositive ? 1 : 0) - Math.min(6,penalty*2)));
  if (!result.points) return result;
  if (direct && simpleEffect && !penalty && !statConditional && !graphKnown && !result.fusionRecipe.length) result.recommendation = 'suggested';
  else if (!penalty) result.recommendation = 'conditional';
  return result;
}

function shopRelicMarket(item, tile, art) {
  if (item.sold || tile.classList.contains('sold') || art.querySelector('.purchase-check[disabled]')) return 'sold-or-locked';
  if (tile.classList.contains('banish-armed') || tile.classList.contains('banish-asked')) return 'banish-pending';
  if (tile.classList.contains('fx-cant-afford')) return 'cannot-afford';
  // The actual game uses gold or LP currency, selection can change price, and
  // reroll-retained .relic-locked remains legally purchasable. Trust the native control.
  if (!art.querySelector('.purchase-check')) return 'unknown';
  return 'available';
}

function shopRelicLabel(row, italian) {
  return row.recommendation === 'suggested' ? (italian ? '✦ Relic utile' : '✦ Useful relic') :
    row.recommendation === 'conditional' ? (italian ? '◇ Relic da valutare' : '◇ Conditional relic') : '';
}
function shopRelicSummary(row, italian) {
  const stat = row.statMatches.filter(r => r.stats.some(s => s.code === 'relic-stat')).map(r => r.name);
  const nodes = row.conditionalMatches.filter(r => r.graph.status === 'conditional');
  const names = srUnique([...stat,...nodes.map(r=>r.name)]).slice(0,4);
  const constraints = srUnique(nodes.flatMap(r => [...r.graph.conditions,...r.graph.costs,...r.graph.locks]));
  const lines = [
    names.length ? (italian ? 'Carte selezionate: ' : 'Selected cards: ') + names.join(', ') : '',
    constraints.length ? (italian ? 'Condizioni / costi / vincoli: ' : 'Conditions / costs / locks: ') + constraints.map(s=>s.replaceAll('-',' ')).join(', ') : '',
    row.warnings.includes('unverified-other-effect') ? (italian ? 'Altri effetti non verificati.' : 'Other effects unverified.') : '',
    row.warnings.includes('missing-static-resource') ? (italian ? 'Risorse richieste mancanti.' : 'Required resources missing.') : '',
    italian ? 'Compatibilità statica, non una combo verificata.' : 'Static fit, not a verified combo.',
  ];
  return lines.filter(Boolean).join(' ');
}

function decorateShopRelics(root, run, context, {showBadges=true, language='en'}={}) {
  if (!root || !context || !Array.isArray(run?.shop)) return [];
  root.querySelectorAll('[data-dc-relic-advice]').forEach(node => node.remove());
  const rows = [], italian = language === 'it';
  const seen = new Set();
  for (const art of root.querySelectorAll('.product-art[data-shop-item]')) {
    if (art.closest('[hidden],[aria-hidden="true"]')) continue;
    const index = Number(art.dataset.shopItem);
    if (!Number.isInteger(index) || index < 0 || seen.has(index)) continue;
    const item = run.shop[index], tile = art.closest('.shop-product');
    if (!item || item.kind !== 'artifact' || !tile) continue;
    seen.add(index);
    const advice = shopRelicAdvice(item.id,context);
    const marketStatus = shopRelicMarket(item,tile,art);
    const row = {...advice,shopIndex:index,marketStatus,price:srFinite(item.price)?item.price:null,
      currency:art.querySelector('.price-lp')?'LP':art.querySelector('.price-coin,img[alt="gold"],.price-badge img[src$="coins.png"]')?'gold':null,
      recommendation:marketStatus==='available'?advice.recommendation:'none'};
    rows.push(row);
    if (!showBadges || row.recommendation==='none') continue;
    // Keep out of the art: native lock, banish, price and purchase controls
    // are already present on it. Re-decoration is idempotent.
    const host = tile.ownerDocument.createElement('span');
    host.setAttribute('data-dc-relic-advice',row.recommendation);
    host.className = 'dc-badge dc-relic-hint';
    host.style.cssText = 'display:block;width:auto;min-width:0;white-space:normal;text-align:center;margin:2px 0;color:' +
      (row.recommendation==='suggested'?'#7ee7d6':'#f4cf89') + ';line-height:1.2;font-size:10px';
    host.textContent = shopRelicLabel(row,italian);
    host.title = shopRelicSummary(row,italian);
    host.setAttribute('aria-label',host.textContent+' — '+host.title);
    tile.append(host);
  }
  return rows.sort((a,b)=>(b.recommendation==='suggested')-(a.recommendation==='suggested') ||
    (b.recommendation==='conditional')-(a.recommendation==='conditional') || b.points-a.points || a.shopIndex-b.shopIndex);
}

function appendShopRelicAdvice(panel, rows, {language='en'}={}) {
  const relevant = srArray(rows).filter(row => row.recommendation !== 'none');
  if (!panel || !relevant.length) return;
  const italian = language === 'it', doc=panel.ownerDocument;
  const section=doc.createElement('section'), heading=doc.createElement('h3');
  section.className='dc-relic-advice-list';heading.textContent=italian?'Relic utili in negozio':'Useful relics in shop'; section.append(heading);
  for (const row of relevant) {
    const detail=doc.createElement('details'), summary=doc.createElement('summary'), body=doc.createElement('p');
    summary.textContent=shopRelicLabel(row,italian)+' · '+row.name; body.textContent=shopRelicSummary(row,italian);
    detail.append(summary,body); section.append(detail);
  }
  panel.append(section);
}
export {shopRelicAdvice, decorateShopRelics, appendShopRelicAdvice};
