/* Native route screen hooks, read-only. Only rewards actually rendered in native tiles are scored. */
const REQUEST='duelist-codex:request-context:v1';
function routeBridge(){let answer=null;document.dispatchEvent(new CustomEvent(REQUEST,{detail:{accept(value){answer=value;}}}));return answer;}
function visible(node,stop){if(!node)return false;for(let n=node;n;n=n.parentElement){if(n.hidden||n.getAttribute('aria-hidden')==='true'||n.style?.display==='none'||n.style?.visibility==='hidden')return false;if(typeof getComputedStyle==='function'){const s=getComputedStyle(n);if(s?.display==='none'||s?.visibility==='hidden')return false;}if(n===stop)break;}return true;}
function visiblePath(node,opponent){
 const r=opponent?.reward||{},reward={},category=node.querySelector('.shop-category b'),pack=node.querySelector('.encounter-pack[data-pack]'),relic=node.querySelector('.route-relic-chip[data-relic]');
 if(visible(category,node)&&category.textContent.trim()&&r.category)reward.category={key:String(r.category),label:category.textContent.trim()};
 if(visible(pack,node)&&pack.dataset.pack===String(r.pack)&&r.packName)reward.pack={key:String(r.pack),label:String(r.packName)};
 if(visible(relic,node)&&relic.dataset.relic===String(r.relic)&&r.relicName&&relic.getAttribute('aria-label'))reward.relic={key:String(r.relic),label:String(r.relicName)};
 const curses=[...node.querySelectorAll('.opponent-curses [data-curse]')].filter(n=>visible(n,node)).map(n=>({key:n.dataset.curse,count:Number(n.dataset.count)||1,name:n.getAttribute('aria-label')||n.dataset.curse}));
 return {reward,curses,boss:Boolean(opponent?.boss),revealed:Boolean(opponent?.revealed)};
}
function pathStrings(it){return it?{header:'Consiglio percorso',title:'Percorso',best:'Consigliato',tie:'Percorsi equivalenti',neutral:'Nessuna preferenza dai dati visibili',single:'Un solo percorso disponibile',note:'Consiglio indicativo, non probabilità di vittoria. Nessuna scelta automatica.',boost:'Bonus negozio',pack:'Busta garantita dopo vittoria',relic:'Reliquia disponibile in negozio, non gratuita',unknown:'Compatibilità non valutabile',matches:'carte del mazzo compatibili',signature:'carte del personaggio',favorites:'preferite',suggested:'consigliate',conditional:'condizionali',possible:'possibili nel catalogo; nessuna pescata garantita',owned:'Già posseduta',fit:'Compatibilità',risk:'Rischio',curse:'Maledizioni visibili',noRisk:'Nessun rischio specifico identificato'}:{header:'Route advisor',title:'Route',best:'Recommended',tie:'Routes tied',neutral:'No preference from visible data',single:'Only one route available',note:'Indicative advice, not a win probability. No automatic choices.',boost:'Shop boost',pack:'Guaranteed pack after victory',relic:'Relic offered in shop, not free',unknown:'Fit unavailable',matches:'matching deck cards',signature:'character cards',favorites:'favorites',suggested:'suggested',conditional:'conditional',possible:'possible catalog cards; no guaranteed pull',owned:'Already owned',fit:'Fit',risk:'Risk',curse:'Visible curses',noRisk:'No specific risk identified'};}
function pathReasonRows(result,l){const out=[];const {visibleReward:r,category:c,pack:p,relic:a}=result;
 if(r.category)out.push(`${l.boost}: ${r.category.label} — ${c?.known?`${c.deckMatches} ${l.matches}; ${c.signatureMatches} ${l.signature}`:l.unknown}`);
 if(r.pack)out.push(`${l.pack}: ${r.pack.label} — ${p?.known?`${p.favorites} ★, ${p.suggested} ✦, ${p.conditional} ◇ / ${p.possibleCards} ${l.possible}`:l.unknown}`);
 if(r.relic)out.push(`${l.relic}: ${r.relic.label} — ${a?.alreadyOwned?l.owned:a?.known?`${a.matches} ${l.matches} · ${a.conditionalMatches||0} ${l.conditional}`:l.unknown}`);
 if(result.riskDetails.length)for(const risk of result.riskDetails)out.push(`${l.curse}: ${risk.name||risk.key} × ${risk.count} · ${l.risk} ${risk.points}${risk.description?` — ${risk.description}`:''}`);
 else out.push(l.noRisk);return out;}
function installPaths(screen){const stored=new WeakMap();const l=pathStrings(locale()==='it');
 screen.decorate({id:'codex-route-visible',card(node,opponent){stored.set(node,visiblePath(node,opponent));node.querySelectorAll('.dc-route-hint').forEach(x=>x.remove());}});
 screen.addSection({id:'codex-route-advice',title:'',where:'top',render(root,ctx){
  const bridge=routeBridge();if(!bridge?.context||bridge.options?.routeAdvice===false)return;
  const page=root.closest('.route-page')||root.parentElement?.parentElement,tiles=[...page?.querySelectorAll('.routes [data-encounter]')||[]];
  const paths=tiles.map((node,i)=>stored.has(node)?{position:i+1,...stored.get(node)}:null).filter(Boolean);if(!paths.length)return;
  const ranked=rankPaths(paths,bridge.context,ctx.run);const header=ranked.best?`${l.best}: ${l.title} ${ranked.best}`:paths.length===1?l.single:ranked.tie?l.tie:l.neutral;
  const details=el('details','dc-route-panel');details.append(el('summary','',`✦ ${l.header} · ${header}`),el('p','dc-small',l.note));
  const list=el('ol','dc-list');for(const result of ranked.list){const item=el('li','dc-route-result');item.append(el('strong','',`${l.title} ${result.position} · ${l.fit} ${result.fit} · ${l.risk} ${result.risk}`));const why=el('ul','dc-reason-list');for(const reason of pathReasonRows(result,l))why.append(el('li','',reason));item.append(why);list.append(item);const tile=tiles[result.position-1];if(tile){tile.querySelectorAll('.dc-route-hint').forEach(x=>x.remove());const hint=el('p',`dc-route-hint${ranked.best===result.position?' dc-route-best':''}`,`${ranked.best===result.position?'✦ '+l.best+' · ':''}${l.fit} ${result.fit} / ${l.risk} ${result.risk}`);hint.title=pathReasonRows(result,l).join('\n');tile.querySelector('[data-do="start"]')?.before(hint);}}
  details.append(list);const controls=el('div','dc-actions');controls.append(button(words().showExport,'export'));details.append(controls);root.append(details);bindExport(details,()=>makeRouteExport(bridge.context,ranked,ctx.run,bridge.mods));
 }});
}
export default installPaths;
