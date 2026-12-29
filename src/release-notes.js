/* Illustrated release notes. The native Mod Manager escapes changelog text, so this is
 * an optional read-only Codex dialog reached from the deckbuilder and shop. */
const CODEX_NEWS='duelist-codex:open-news:v1';
const RELEASE_ART={
 hero:'assets/news/release-13-public-hero.png',
 graph:'assets/news/release-20-builder.png',
 packages:'assets/news/release-21-live.png',
 forge:'assets/news/release-20-review.png'
};
function releaseNotesPanel(asset){
 const it=locale()==='it',root=el('section','dc-release-notes');
 const artwork=(key,alt,cls)=>{const img=el('img',cls);img.alt=alt;img.loading='lazy';img.src=asset(RELEASE_ART[key]);return img;};
 root.append(artwork('hero',it?'Duelist Codex 1.3 — costruisci, gioca, impara':'Duelist Codex 1.3 — build, play, learn','dc-release-cover'));
 root.append(el('h2','dc-release-title',it?'Un laboratorio, tre motori.':'One lab, three engines.'),el('p','dc-small','Version 1.3.0 · 29 Dec 2026'));
 root.append(el('p','dc-small',it?'Accedi dal menu principale, dallo shop o dal deckbuilding.':'Open from the main menu, shop or deck builder.'));
 const grid=el('div','dc-release-grid');
 const items=it?[
  ['graph','01 · Costruisci','La guida si aggiorna mentre componi il mazzo, propone quantità, materiali raggiungibili e sostituzioni. La strategia completa sperimentale confronta motori compatibili.'],
  ['packages','02 · Allenati','Pulsante Coach nel duello in solitaria: lettura dello stato visibile, opzioni native e suggerimenti su richiesta. Sei scenari di allenamento restano nel Lab.'],
  ['forge','03 · Analizza','Importa replay o cronologie Run Chronicles e rivedi il feedback Coach. Distingue consigli, click osservati e risoluzioni sconosciute.']
 ]:[
  ['graph','01 · Build','The live guide suggests quantities, reachable materials and replacements. Experimental Full Deck Strategy compares compatible engines from your collection.'],
  ['packages','02 · Practice','Coach button in solo duels: visible-state reading, native options and on-demand advice. Six practice scenarios remain in the Lab.'],
  ['forge','03 · Review','Import replay metadata or Run Chronicles observations and review Coach feedback. Distinguishes hints, observed clicks and unknown resolutions.']
 ];
 for(const [key,title,body] of items){const card=el('article','dc-release-feature');card.append(artwork(key,title,'dc-release-art'),el('h3','',title),el('p','',body));grid.append(card);}
 root.append(grid);
 const example=el('div','dc-release-example');example.append(el('strong','',it?'Da provare: Red Rose e Black Rose':'Try it: Red Rose and Black Rose'),el('p','',it?'Red Rose in CL1, Black Rose in CL2: prima la pulizia, poi il recupero. Il test richiede un bersaglio legale rimasto.':'Red Rose CL1, Black Rose CL2: wipe, then recover. This requires a valid remaining target.'));
 root.append(example,el('p','dc-small',it?'Illustrazioni schematiche, non screenshot. Raccomandazioni statiche, non percentuali di vittoria. Scambi solo dopo Accetta; nessun acquisto o scambio di Forgia automatico.':'Illustrations, not screenshots. Static recommendations, not win rates. Deck changes require Accept; no automatic purchases or Forge trades.'));
 return root;
}
export {CODEX_NEWS,releaseNotesPanel};
