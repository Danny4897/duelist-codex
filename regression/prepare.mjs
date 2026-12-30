import fs from 'node:fs';
const names=JSON.parse(fs.readFileSync('regression/exports.json','utf8'));
const shared=fs.readFileSync('src/codex/relic-semantics.js','utf8')+'\n'+fs.readFileSync('src/codex/common.js','utf8')+'\n'+fs.readFileSync('src/codex/card-semantics.js','utf8')+'\n'+fs.readFileSync('src/codex/learn.js','utf8')+'\n'+fs.readFileSync('src/codex/coach-learn.js','utf8');
const route=fs.readFileSync('src/codex/route-advisor.js','utf8')+'\n'+fs.readFileSync('src/codex/opponent-select.js','utf8').replace('export default installPaths;','');
fs.writeFileSync('regression/merged-api.mjs',shared+'\n'+route+'\nexport {'+names.join(',')+'};\n');
