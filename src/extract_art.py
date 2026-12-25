# layers.json(= sing.ai 레이어별 패스) → art.json, ../singing.svg
# default는 원본 그대로. singing은 원본 singing 포즈(머리·모자·입·책)를 새 default의 목 위치로 옮기고 옷은 default 것을 쓴다
import json,re,sys
bg,snow,df,sg,room=json.load(open(sys.argv[1]))
def shift(e,dx,dy):
    d=re.sub(r'(-?[\d.]+) (-?[\d.]+)',lambda m:'%g %g'%(round(float(m[1])+dx,1),round(float(m[2])+dy,1)),e['d'])
    b=e['bb'];return {**e,'d':d,'bb':[b[0]+dx,b[1]+dy,b[2]+dx,b[3]+dy]}
def el(e):
    o={'d':e['d']}
    if e['kind']=='fill': o['f']=e['fill']
    else: o['w']=e['w']; o['c']=e['cap']
    return o
def box(es): return [f(e['bb'][i] for e in es)+s for i,(f,s) in enumerate([(min,-4),(min,-4),(max,4),(max,4)])]
dg=[df[i:i+18] for i in range(0,126,18)]
sgp=[sg[0:18]+sg[138:140]]+[sg[i:i+20] for i in range(18,138,20)]
out=[]
for z,(a,b) in enumerate(zip(dg,sgp)):
    ca,cb=a[2]['bb'],b[2]['bb'] # 목도리
    dx=(ca[0]+ca[2]-cb[0]-cb[2])/2;dy=(ca[1]+ca[3]-cb[1]-cb[3])/2
    s=a[:2]+[shift(e,dx,dy) for e in b[2:]]
    n=[float(v) for v in re.findall(r'-?\d+\.?\d*',a[6]['d'])];pts=list(zip(n[::2],n[1::2]));top=min(p[1] for p in pts)
    near=[p[0] for p in pts if p[1]<top+3]
    out.append({'z':z,'x':(a[0]['bb'][0]+a[0]['bb'][2])/2,'tip':[round(sum(near)/len(near),1),top],
      'def':{'box':box(a),'els':[el(e) for e in a]},'sing':{'box':box(s),'els':[el(e) for e in s]}})
svg=''.join('<g>'+''.join(f'<path d="{e["d"]}" '+(f'fill="{e["f"]}"' if 'f' in e else f'fill="none" stroke="#000" stroke-width="{e["w"]}"')+'/>' for e in s['sing']['els'])+'</g>' for s in out)
open('../singing.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><g id="singing">{svg}</g></svg>')
out.sort(key=lambda s:s['x'])
for i,s in enumerate(out): print(i,s['z'],round(s['x']),s['tip'],[round(v) for v in s['sing']['box']])
sn=[]
for i in range(0,14,2):
    b=snow[i]['bb']; sn.append({'x':(b[0]+b[2])/2,'y':(b[1]+b[3])/2,'els':[el(snow[i]),el(snow[i+1])]})
sn.sort(key=lambda s:s['x'])
json.dump({'singers':out,'snow':sn,'bg':[el(e) for e in bg[:83]]},open('art.json','w'),separators=(',',':'))
