"""python3 build.py [출력경로]  → 단일 파일 index.html
python3 build.py font  → 글꼴 부분집합(gaegu.woff2)을 새로 받는다. HANGUL을 고쳤을 때만"""
import base64,json,pathlib,re,sys,urllib.parse,urllib.request
d=pathlib.Path(__file__).resolve().parent
rd=lambda n:(d/n).read_text()
b64=lambda b:base64.b64encode(b).decode()
# 글꼴에 넣은 한글(ASCII는 전부). 화면에 나올 글자가 늘면 여기에 더하고 font를 다시 실행
HANGUL='캐롤합창단그만한음도안놓쳤어딱아깝다정말듣기좋았빨개져서귀여웠들목은풀렸대’…'
def font():
  t=urllib.parse.quote(''.join(map(chr,range(32,127)))+HANGUL)
  get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}),timeout=30).read()
  u,=re.findall(r'url\((.*?)\)',get('https://fonts.googleapis.com/css2?family=Gaegu:wght@700&text='+t).decode())
  b=get(u);assert b[:4]==b'wOF2';(d/'gaegu.woff2').write_bytes(b);print('gaegu.woff2',len(b))
if sys.argv[1:]==['font']:font();sys.exit()
# 화면에 쓰는 한글이 글꼴에 다 있는지(주석과 읽어주기 전용 줄은 빼고)
used=re.sub(r'/\*.*?\*/','',rd('paper.js')+rd('songs.js'),flags=re.S)
used=''.join(l.split('// ')[0] for l in used.splitlines() if 'aria-label' not in l)
lost=set(re.findall('[가-힣]',used))-set(HANGUL)
if lost:print('글꼴에 없는 글자(HANGUL에 더하고 font 실행):',''.join(sorted(lost)))
def icon(i=3,box=(429,726,234,234)):  # 파비콘: 노래하는 가운데 가수의 얼굴과 모자를 그림 그대로
  p=lambda e:f'<path d="{e["d"]}" '+(f'fill="{e["f"]}"' if e.get('f') else f'fill="none" stroke="#000" stroke-width="{e["w"]}"')+'/>'
  x,y,w,h=box
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="40" fill="#88a1c5"/>'+''.join(map(p,json.loads(rd('art.json'))['singers'][i]['sing']['els']))+'</svg>'
V={f.stem:b64(f.read_bytes()) for f in sorted((d/'voice').glob('*.m4a'))}
js='const ART='+rd('art.json')+';\n'
js+='\n'.join(rd(n) for n in ['core.js','songs.js','score.js','sound.js','draw.js','paper.js','play.js','input.js'])+'\nlayout();frame();\n</script>\n<script>voices('+json.dumps(V)+')' # 목소리는 그림 다음에
css=rd('style.css').replace('/*FONT*/','data:font/woff2;base64,'+b64((d/'gaegu.woff2').read_bytes()))
h=rd('template.html').replace('/*CSS*/',css).replace('/*ICON*/','data:image/svg+xml;base64,'+b64(icon().encode())).replace('/*JS*/',js)
o=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else d.parent/'index.html'
o.write_text(h);print(o,len(h))
