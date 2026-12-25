import base64,pathlib
d=pathlib.Path(__file__).parent
h=(d/'template.html').read_text()
h=h.replace('/*ART*/',(d/'art.json').read_text())
import json
V={f.stem:base64.b64encode(f.read_bytes()).decode() for f in sorted((d/'voice').glob('*.m4a'))}
h=h.replace('/*SONGS*/',(d/'songs.js').read_text())
h=h.replace('/*VOICES*/',json.dumps(V))
(d.parent/'index.html').write_text(h);print(len(h))
