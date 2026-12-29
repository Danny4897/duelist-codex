import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const strip=source=>source.replace(/^export \{[^\n]*\};?\s*$/gm,'');
const shared=await Promise.all(['relic-graph','resource-fit','effect-graph','lua-facts.generated','lua-evidence','requirements','summon-model','xyz-plan','balance','copy-guide','build-plan','engine','strategy-planner','evolution','apply-evolution','shop-relics','forge-advice','ui','strategy-ui','coach','review','live-coach','lab-ui','release-notes'].map(async name=>strip((await readFile(path.join(root,'src',`${name}.js`),'utf8')).replace(/^import .*?\n/gm,''))));
await mkdir(path.join(root,'mod','code'),{recursive:true});
for(const name of ['main','deck-builder','opponent-select']){
 const route=name==='opponent-select'?strip((await readFile(path.join(root,'src','route-engine.js'),'utf8')).replace(/^import .*?\n/gm,'')):'';
 const entry=await readFile(path.join(root,'src',`${name}.js`),'utf8');
 await writeFile(path.join(root,'mod','code',`${name}.js`),`// Generated from src. Do not edit by hand. No third-party dependencies.\n${shared.join('\n')}\n${route}\n${entry}`);
}
