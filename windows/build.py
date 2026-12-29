"""Build a self-contained Windows release from a matching, committed play/ tree."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json, hashlib,base64,re,sys
base=Path(__file__).resolve().parent
root=base.parent
commit,build=sys.argv[1:3]
assert re.fullmatch('[a-f0-9]{40}',commit)
meta=json.loads((root/'release.json').read_text())
meta.update(format=1,build=int(build),commit=commit,platform='windows')
play=root/'play'
paths=[x for x in sorted(play.rglob('*')) if x.is_file() and x.suffix in ['.js','.css','.jpg','.woff2','.html','.json'] and x.name not in ['sw.js','offline.js','package.json']]
files={p.relative_to(play).as_posix():p.read_bytes() for p in paths}
meta['files']={k:hashlib.sha256(v).hexdigest() for k,v in files.items()}
(base/'latest.json').write_text(json.dumps(meta,indent=2)+'\n')
bundle='window.TSBundle='+json.dumps({'meta':meta,'files':{k:base64.b64encode(v).decode() for k,v in files.items()}},separators=(',',':'))+';'
with ZipFile(root/'windows/Towershift-Blitz-Windows-2.11.2.zip','w',ZIP_DEFLATED,compresslevel=9) as z:
 for p in ['launcher.js','launcher.html','Start Towershift.cmd','README.txt']:
  z.write(base/p,p)
 z.writestr('game.js',bundle)
 for p in ['fonts/OFL.txt','lib/peerjs.LICENSE.txt','lib/three.LICENSE.txt']:z.write(play/p,'licenses/'+Path(p).name)
print(len(files),'game files')
