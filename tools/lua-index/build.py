"""Generate compact structural facts. No Lua contents, private saves, or execution.
Reference fallback is MDPro4. Native YGORD and installed AIO override by exact ID.
Flags describe whole-script presence, never imply legality or a resolved effect.
"""
import json,re,zipfile,sys
from pathlib import Path
root=Path(__file__).resolve().parents[2]
def read_facts(p,source):
    out={}
    for line in p.read_text().splitlines():
        id_,mask,checks=line.split('|')
        out[int(id_)]=[source,int(mask),[x.split(',') for x in checks.split(';') if x]]
    return out
patterns=[r'SetCondition\(',r'SetCost\(',r'SetTarget\(',r'LOCATION_DECK',r'LOCATION_GRAVE',r'LOCATION_HAND',r'CATEGORY_SPECIAL_SUMMON',r'CATEGORY_TOHAND',r'CATEGORY_DESTROY',r'CATEGORY_NEGATE|CATEGORY_DISABLE',r'CATEGORY_DRAW',r'CATEGORY_TOGRAVE',r'CATEGORY_REMOVE',r'REASON_COST',r'EFFECT_FLAG_CARD_TARGET',r'SetCountLimit\(',r'LOCATION_SZONE',r'LOCATION_REMOVED',r'SetRange\(\s*LOCATION_GRAVE',r'IsSetCard\(']
def analyze(text):
    mask=sum(1<<i for i,p in enumerate(patterns) if re.search(p,text,re.I))
    checks=set()
    for m in re.finditer(r'Duel\.IsExisting(?:MatchingCard|Target)\(\s*([\w.]+)\s*,\s*tp\s*,\s*(LOCATION_(?:DECK|GRAVE|SZONE|MZONE|HAND|REMOVED))\s*,\s*0\s*,\s*([1-9])\s*,',text):
        f,zone,count=m.groups()
        body=re.search(r'function\s+'+re.escape(f)+r'\s*\([^)]*\)\s*(.*?)(?=\r?\nfunction|\Z)',text,re.S)
        if not body or re.search(r'\bor\b|\bnot\s+\w+:IsSetCard',body[1]):continue
        sets=re.findall(r'IsSetCard\(\s*(0x[0-9a-fA-F]+|\d+)\s*\)',body[1])
        if len(sets)==1:checks.add((zone[9:],int(count),int(sets[0],0)))
    return [2,mask,[list(x) for x in sorted(checks)]]
md=read_facts(root/'tools/lua-index/mdpro-facts.tsv',0)
native=read_facts(root/'tools/lua-index/ygord-facts.tsv',1)
z=zipfile.ZipFile(sys.argv[1])
aio={}
for n in z.namelist():
    m=re.search(r'(?:^|/)c(\d+)\.lua$',n)
    if m:aio[int(m[1])]=analyze(z.read(n).decode('utf-8',errors='replace'))
facts={**md,**native,**aio}
for row in facts.values():
    row[2]=[[z,int(n),int(s)] for z,n,s in row[2]]
    if not row[2]:row.pop()
base=json.load(open(sys.argv[2]))['cards'];added=json.loads(z.read('cards/cards.json'))['add']
catalog=set(c['id'] for c in base+added)
covered=len(catalog&facts.keys())
print('MDPro reference',len(md),'YGORD native',len(native),'AIO overrides',len(aio),'unique indexed',len(facts),'installed catalog coverage',covered,'/',len(catalog))
# Include every observed script ID, even if not yet in the installed catalog;
# catalog remains authoritative at runtime.
(root/'src/lua-facts.generated.js').write_text('// Generated structural facts, not raw Lua. 0 MDPro reference, 1 YGORD native, 2 AIO override.\nconst LUA_FACTS='+json.dumps(facts,separators=(',',':'))+';\nexport {LUA_FACTS};\n')
