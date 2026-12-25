import re,json
src=open('content.txt','r',errors='replace').read()
tok=re.findall(r'/[\w]+|-?\d*\.?\d+|[A-Za-z]+\*?',src)
layers=[];cur=None;st=[];ctm=(1,0,0,1,0,0);fill='#000';stroke='#000';w=4;cap=0;stack=[];path=[];pt=None;bb=[]
def hx(a): return '#%02x%02x%02x'%tuple(round(float(x)*255) for x in a)
def mul(m,n): a,b,c,d,e,f=m;A,B,C,D,E,F=n; return (a*A+b*C,a*B+b*D,c*A+d*C,c*B+d*D,e*A+f*C+E,e*B+f*D+F)
def P(x,y):
    a,b,c,d,e,f=ctm; X=a*x+c*y+e; Y=1920-(b*x+d*y+f); bb.append((X,Y)); return '%g %g'%(round(X,1),round(Y,1))
def emit(kind):
    global path,bb
    if path and cur is not None:
        xs=[p[0] for p in bb];ys=[p[1] for p in bb]
        cur.append(dict(kind=kind,d=''.join(path),fill=fill,stroke=stroke,w=w,cap=cap,bb=[min(xs),min(ys),max(xs),max(ys)]))
    path=[];bb=[]
last=None
for t in tok:
    if re.match(r'-?\d*\.?\d+$',t): st.append(float(t));continue
    if t[0]=='/': continue
    if t=='BDC': cur=[];layers.append(cur)
    elif t=='q': stack.append((ctm,fill,stroke,w,cap))
    elif t=='Q': 
        if stack: ctm,fill,stroke,w,cap=stack.pop()
    elif t=='cm': ctm=mul(st[-6:],ctm)
    elif t=='m': path.append('M'+P(*st[-2:]));last=st[-2:]
    elif t=='l': path.append('L'+P(*st[-2:]));last=st[-2:]
    elif t=='c': s=st[-6:];path.append('C'+' '.join(P(*s[i:i+2]) for i in(0,2,4)));last=s[4:]
    elif t=='v': s=st[-4:];path.append('C'+' '.join(P(*q) for q in(last,s[:2],s[2:])));last=s[2:]
    elif t=='y': s=st[-4:];path.append('C'+' '.join(P(*q) for q in(s[:2],s[2:],s[2:])));last=s[2:]
    elif t=='h': path.append('Z')
    elif t=='re': x,y,W,H=st[-4:];path.append('M'+P(x,y)+'L'+P(x+W,y)+'L'+P(x+W,y+H)+'L'+P(x,y+H)+'Z')
    elif t in('f','f*'): emit('fill')
    elif t=='S': emit('stroke')
    elif t=='s': path.append('Z');emit('stroke')
    elif t in('n',): path=[];bb=[]
    elif t=='scn': fill=hx(st[-3:])
    elif t=='SCN': stroke=hx(st[-3:])
    elif t=='w': w=st[-1]
    elif t=='J': cap=int(st[-1])
    st=[]
json.dump(layers,open('layers.json','w'))
for i,l in enumerate(layers):
    print('LAYER',i,len(l))
    for j,e in enumerate(l): print(j,e['kind'][0],e['fill'] if e['kind']=='fill' else 'w%g'%e['w'],[round(v) for v in e['bb']],len(e['d']))
