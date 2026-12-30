"""Build deterministic mod ZIP. Publication URL is explicit (never invented)."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from urllib.parse import urlsplit
import argparse, hashlib, json, re
root = Path(__file__).parent
p = argparse.ArgumentParser()
p.add_argument('--update-url', help='Existing dedicated public GitHub repository HTTPS URL')
p.add_argument('--output', type=Path)
args = p.parse_args()
mod=root/'mod'; manifest=json.loads((mod/'mod.json').read_text())
assert manifest['id']=='duelist-codex' and re.fullmatch(r'\d+\.\d+\.\d+',manifest['version'])
if args.update_url:
    u=urlsplit(args.update_url)
    if u.scheme!='https' or u.netloc!='github.com' or u.query or u.fragment or not re.fullmatch(r'/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/?',u.path): p.error('Use the HTTPS URL of the existing dedicated GitHub repository')
    manifest['updateUrl']=args.update_url.rstrip('/')
output=args.output or root/f"Duelist-Codex-{manifest['version']}.zip"
expected={'README.txt', 'assets/menu/dc-lab.jpg', 'assets/menu/dc-news.jpg', 'assets/news/release-140-builder.png', 'assets/news/release-140-overview.png', 'assets/news/release-140-relics.png', 'assets/news/release-140-review.png', 'code/deck-builder.js', 'code/main.js', 'code/opponent-select.js', 'code/python/commands.py', 'i18n/it.json', 'menus.json', 'mod.json', 'ui/codex.css'}
actual={x.relative_to(mod).as_posix() for x in mod.rglob('*') if x.is_file()}
assert actual==expected,actual
with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    for rel in sorted(actual):
        zi=ZipInfo(rel,date_time=(2026,12,30,0,0,0)); zi.compress_type=ZIP_DEFLATED; zi.external_attr=(0o644&0xFFFF)<<16
        z.writestr(zi,(json.dumps(manifest,indent=2)+'\n').encode() if rel=='mod.json' else (mod/rel).read_bytes(),compresslevel=9)
with ZipFile(output) as z: assert z.testzip() is None and set(z.namelist())==expected
sha=hashlib.sha256(output.read_bytes()).hexdigest()
output.with_suffix(output.suffix+'.sha256').write_text(f'{sha}  {output.name}\n')
print(output); print('SHA256',sha); print('Bytes',output.stat().st_size)
