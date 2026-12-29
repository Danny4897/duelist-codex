import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const strip=source=>source.replace(/^export \{[^\n]*\};?\s*$/gm,'');
const shared=await Promise.all(['relic-graph','engine','ui'].map(async name=>strip((await readFile(path.join(root,'src',`${name}.js`),'utf8')).replace(/^import .*?\n/m,''))));
await mkdir(path.join(root,'mod','code'),{recursive:true});
for(const name of ['main','deck-builder','opponent-select']){
 const route=name==='opponent-select'?strip((await readFile(path.join(root,'src','route-engine.js'),'utf8')).replace(/^import .*?\n/m,'')):'';
 const entry=await readFile(path.join(root,'src',`${name}.js`),'utf8');
 await writeFile(path.join(root,'mod','code',`${name}.js`),`// Generated from src. Do not edit by hand. No third-party dependencies.\n${shared.join('\n')}\n${route}\n${entry}`);
}
