/* ───────── 그림 ───────── */
// 다른 파일이 쓰는 것만 밖에 둔다
let back;const{cv,cx,V,look,S,Z,layer,paint,poly,layout,draw}=(()=>{
const cv=document.getElementById('c'),cx=cv.getContext('2d');
const V={s:1,ox:0,oy:0};let front,field,snowSp;
/* 키는 원본 그림 그대로. 높은 옥타브를 부를 때는 옷자락이 늘어나 커지고, 낮은 옥타브에서는 움츠린다.
   사람은 옷·목깃·머리·입·책 조각을 미리 그려두고 변형만 한다. 쉬는 그림의 머리를 th만큼 돌려 옮기면 노래하는 그림의 머리와 겹치므로,
   p(0 쉼 ~ 1 노래)로 두 그림 사이를 잇는다 */
const pts=d=>[...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]);
const bbox=(els,o=0)=>{const q=els.flatMap(e=>pts(e.d)),f=(m,k)=>q.reduce((r,v)=>m(r,v[k]),q[0][k]);return[f(Math.min,0)-o,f(Math.min,1)-o,f(Math.max,0)+o,f(Math.max,1)+o]};
const mid=e=>{const b=bbox([e]);return[(b[0]+b[2])/2,(b[1]+b[3])/2]},rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const look=a=>({box:a.box,els:a.els.map(e=>[new Path2D(e.d),e])});
function rig(a){
  const d=a.def.els,s=a.sing.els,P=pts(d[6].d),Q=pts(s[6].d),av=p=>[0,1].map(k=>p.reduce((r,v)=>r+v[k],0)/p.length);
  let A=mid(d[6]),B=mid(s[6]),th=0; // 모자가 얼마나 기울고 옮겨졌는지
  if(P.length===Q.length){A=av(P);B=av(Q);let u=0,w=0;P.forEach((v,i)=>{const x=v[0]-A[0],y=v[1]-A[1],X=Q[i][0]-B[0],Y=Q[i][1]-B[1];u+=x*Y-y*X;w+=x*X+y*Y});th=Math.atan2(u,w)}
  const fd=mid(d[4]),r=rot([fd[0]-A[0],fd[1]-A[1]],th),hem=bbox([d[0]])[3];
  return{th,fd,fs:[r[0]+B[0],r[1]+B[1]],mc:mid(s[18]),bk:mid(s[10])[1]-mid(d[10])[1],hem,cut:hem-62,side:Math.sign(a.tip[0]-a.x)}}
const S=ART.singers.map((a,i)=>({z:a.z,x:a.x,tip:a.tip,looks:[look(a.def),look(a.sing)],...rig(a),dh:[0,0,i<4?a.tip[1]-690+i*20:0,i>3?-75:0],
  until:-1,t:-9,red:-9,v:1,p:0,pv:0,h:0,hv:0,m:0,mv:0,l:0,hy:0,hr:0,nx:9,wt:-9,mt:-9,seen:-9,mate:-1,live:[...a.tip]}));
const Z=[...S].sort((a,b)=>a.z-b.z);
const layer=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return[c,c.getContext('2d')]};
function paint(g,p,e){if(e.f){g.fillStyle=e.f;g.fill(p)}else{g.strokeStyle='#000';g.lineWidth=e.w;g.lineCap=e.c==1?'round':'butt';g.stroke(p)}}
function poly(g,pts,fill){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle='#000';g.lineWidth=4;g.stroke()}
function layout(){
  const dpr=Math.min(devicePixelRatio||1,2.5),W=innerWidth,H=innerHeight,c=Math.min(W/1080,H/1920);
  cv.width=W*dpr;cv.height=H*dpr;
  V.s=c*dpr;V.ox=Math.round((W-1080*c)/2*dpr);V.oy=Math.round((H-1920*c)*.45*dpr);
  const r=document.documentElement.style;r.setProperty('--s',c);r.setProperty('--top',V.oy/dpr+1110*c+'px');
  let g;const set=g=>{g.setTransform(V.s,0,0,V.s,V.ox,V.oy);g.lineJoin='miter'};
  [back,g]=layer(cv.width,cv.height);set(g);
  // 원본 레이어 순서: 하늘·눈밭·문은 사람 뒤, 창턱·바닥·러그는 사람 앞. 화면이 더 넓거나 길면 선을 연장
  const F=4000,k=211/322.5,m=306.8/607.2,l=67.8,q=1012.2,by=1401.6;
  const doors=g=>{poly(g,[[l,-F],[l,by],[l-F,by+k*F],[-F-F,-F]],'#b19b80');poly(g,[[q,-F],[q,by],[q+F,by+k*F],[F+F,-F]],'#b19b80')};
  ART.bg.forEach(e=>paint(g,new Path2D(e.d),e));
  g.fillStyle='#88a1c5';g.fillRect(0,-F,1080,F+80);doors(g);
  [front,g]=layer(cv.width,cv.height);set(g);
  poly(g,[[96.4,1393.8],[1008.8,1393.8],[1264.1,2000.9],[-158.9,2000.9]],'#b19b80');
  poly(g,[[-F,1447.1],[F,1447.1],[F,F],[-F,F]],'#b19b80');
  poly(g,[[178.5,1447.1],[951.8,1447.1],[951.8+m*F,1447.1+F],[178.5-m*F,1447.1+F]],'#60705f');
  g.save();g.beginPath();g.rect(-F-F,-F,F+F,F+F+F);g.rect(1080,-F,F+F,F+F+F);g.clip();doors(g);g.restore();
  // 쌓이는 눈밭: 배경의 마지막 두 조각(눈밭과 그 선)
  [field,g]=layer(944*V.s,400*V.s);g.setTransform(V.s,0,0,V.s,-68*V.s,-1060*V.s);ART.bg.slice(-2).forEach(e=>paint(g,new Path2D(e.d),e));
  // 사람 조각. 돌려도 선이 흐려지지 않게 조금 크게 그려둔다
  const K=V.s*(dpr<2?2:1.25),spr=(L,ids,red)=>{const els=ids.map(j=>L.els[j]),b=bbox(els.map(e=>e[1]),5),[c,g]=layer((b[2]-b[0])*K,(b[3]-b[1])*K);
    g.setTransform(K,0,0,K,-b[0]*K,-b[1]*K);els.forEach(([p,e],j)=>paint(g,p,red&&!j?{f:'#e0443a'}:e));return[c,b[0],b[1],c.width/K,c.height/K,K]};
  const hd=[4,5,6,7,8,9];
  S.forEach(({looks:[d,s]},i)=>S[i].sp={robe:spr(d,[0,1]),neck:spr(d,[2,3]),book:spr(d,[10,11,12,13,14,15,16,17]),mouth:spr(s,[18,19]),head:[spr(d,hd),spr(s,hd)],red:[spr(d,hd,1),spr(s,hd,1)]});
  snowSp=ART.snow.map(n=>{const[c,g]=layer(56*V.s,56*V.s);g.setTransform(V.s,0,0,V.s,(28-n.x)*V.s,(28-n.y)*V.s);n.els.forEach(e=>paint(g,new Path2D(e.d),e));return c});
}
addEventListener('resize',layout);

const calm=matchMedia('(prefers-reduced-motion:reduce)'),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ease=x=>(x=clamp(x,0,1),x*x*(3-2*x));
let bits=[],ropes=[],rise=0,bowT=-9,bowK=0,last=0;
// 배경 눈. 음표 눈과 크기는 같고, 테두리 없이 한 톤 어두운 색으로 천천히 내린다. 떨어질 때마다 자리·빠르기를 새로 뽑는다
// 자리는 아무 데나 네 곳 뽑아 다른 눈과 가장 먼 곳(뭉치지만 않게)
const DIM='#c0c8ce',dots=[],R=(a,b)=>a+Math.random()*(b-a);
function drop(d,y0,y1){let best=-1;
  for(let k=0;k<4;k++){const x=R(110,968),y=R(y0,y1),m=Math.min(300,...dots.map(o=>o===d?300:Math.hypot(o.x-x,o.y-y)));if(m>best){best=m;d.x=x;d.y=y}}
  d.v=R(55,105);d.w=R(.3,.8);d.p=R(0,6.3);return d}
for(let i=0;i<20;i++)dots.push(drop({},0,1150));
on('start',g=>{bowT=-9;ropes=[];g.notes.forEach((n,i)=>{if(n.duo){const h=g.notes[i+1];n.mate=h;h.mate=n}});S.forEach(a=>a.mate=-1)});
on('hit',n=>{
  const a=S[n.lane],t=now(),o=n.mate;
  for(let k=0;k<7;k++){const q=-Math.PI*(k+.5)/7;bits.push({a,x:Math.cos(q)*20,y:Math.sin(q)*16-12,vx:Math.cos(q)*(170+k%3*50),vy:Math.sin(q)*(170+k%2*80),t,r:6+k%3*2.5})}
  a.mate=-1;if(o&&o.st===1){a.mate=o.lane;S[o.lane].mate=n.lane;ropes.push({a,b:S[o.lane],t})}
});
on('wrong',i=>S[i].wt=now());on('miss',n=>S[n.lane].mt=now());
on('end',({game:g,done})=>{if(done){bowT=now()+.35;bowK=g.hit===g.notes.length?1:g.hit>g.notes.length/2?.3:0}});
// 용수철. w가 클수록 빠르고 z가 작을수록 출렁인다
function spring(a,k,to,w,z,dt){const v=k+'v';if(calm.matches){a[k]=to;a[v]=0;return}
  for(let n=Math.ceil(dt*120);n>0;n--){const d=1/120;a[v]+=((to-a[k])*w*w-2*z*w*a[v])*d;a[k]+=a[v]*d}}
// 첫 음을 기다리는 동안: 눈이 모자를 톡톡 누르면 그 사람이 눌렸다가 발돋움한다. 0~.3 눌림, 나머지는 눈이 튀어 오르는 동안
const callee=i=>{const w=game&&game.wait;return!!w&&(w.n.lane===i||!!w.n.mate&&!w.n.mate.st&&w.n.mate.lane===i)};
const hop=t=>{const c=(t-game.wait.at)/1.2%1;return c<.3?[Math.sin(c/.3*Math.PI),0]:[0,Math.sin((c-.3)/.7*Math.PI)]};
function move(a,i,t,T,dt){
  let nx=9;if(game)for(const n of game.notes)if(!n.st&&n.lane===i&&n.t-T<nx)nx=n.t-T;
  // 같은 음이 이어지면 다음 눈이 닿기 직전에 숨을 고른다
  const on=t<a.until&&!(nx<.1&&t-a.t>.09),held=t-a.t,q=!calm.matches,B=game?game.B:0;a.on=on;
  let h=on?a.dh[a.v]||0:0,p=on?1:0,l=0,hy=0,hr=0;
  if(a.t!==a.seen){a.seen=a.t;a.m=Math.min(a.m,.25);if(q)a.hv-=130} // 새 음마다 입을 다시 벌린다
  if(q){
    h+=Math.sin(t*1.5+i*1.9)*(game?1.5:3);l=Math.sin(t*.8+i*2.4)*.007;
    if(game){ // 박자 타기(예비박부터). 한 박이 짧은 곡은 여러 박을 묶어 느긋하게
      const{m,pick}=game.s,b=T/B-(pick||0)-i*.03;let w=m%3?4:m,k=m===6?3:1;while(w*B<2.4)w*=2;while(k*B<.55)k*=2;
      l=Math.sin(b/w*2*Math.PI)*.015;h-=5*Math.exp(-(b/k-Math.floor(b/k))*k*B*7)}
    if(game&&game.wait){ // 나머지는 숨죽이고 그 사람 쪽으로 기운다
      const w=S[game.wait.n.lane];h=l=0;
      if(callee(i)&&!on){const[d,u]=hop(t);h=34*u-26*d;p=.45*u}else if(!callee(i))l=Math.sign(w.x-a.x)*.03}
    if(on){h+=10*ease(held/1.2);
      // 부르는 동안 다음 눈이 오면 미리 내려와, 눈은 늘 제자리 모자 끝에서 만난다
      if(h>0)h*=ease((nx-.12)/.55);p=.3+.7*ease((nx-.05)/.25);
      hr=Math.sin(t*5+i)*.02*ease(held-.2);
      const m=S[a.mate];if(m&&m.on)l+=Math.sign(m.x-a.x)*.03} // 화음은 서로에게 기댄다
    else if(nx<.42&&nx>-OK&&!game.wait){const k=ease(1-nx/.42);h+=16*k;p=.3*k;if(a.nx>0&&nx<=0)a.hv-=260} // 들숨 → 눈이 모자에 톡
    let u=t-a.wt;if(u<.8)hr+=Math.sin(u*30)*.13*(1-u/.8);                      // 엉뚱하게: 도리도리
    u=t-a.mt;if(u<1.1&&!on){const k=ease(u/.15)*ease((1.1-u)/.4);h-=14*k;hy=16*k;hr+=a.side*.1*k} // 놓침: 고개를 떨군다
    u=t-bowT-Math.abs(i-3)*.05;if(u>0&&u<1.7){const k=bowK*ease(u/.35)*ease((1.6-u)/.45);h-=32*k;hy+=38*k} // 인사
  }
  else if(callee(i)&&!on){h=24;p=.45} // 움직임 줄이기: 발돋움한 채로 기다린다
  a.nx=nx;const w=on?27:20;
  spring(a,'h',h,w,on?.6:.7,dt);spring(a,'p',p,w,.6,dt);spring(a,'m',on?1:0,on?42:30,on?.6:1,dt);
  const f=q?1-Math.exp(-dt*14):1;a.l+=(l-a.l)*f;a.hy+=(hy-a.hy)*f;a.hr=hr;
  // 지금 모자 끝이 있는 곳
  a.fx=a.fd[0]+(a.fs[0]-a.fd[0])*a.p;a.fy=a.fd[1]+(a.fs[1]-a.fd[1])*a.p-a.h+a.hy;
  const r=rot([a.tip[0]-a.fd[0],a.tip[1]-a.fd[1]],a.th*a.p+a.hr),v=rot([a.fx+r[0]-a.x,a.fy+r[1]-a.hem],a.l);a.live=[a.x+v[0],a.hem+v[1]];
}
function person(a,t){
  const{robe:[c,x,y,w,h,K],neck,book,mouth,head,red}=a.sp,put=(s,dy)=>cx.drawImage(s[0],s[1],s[2]+dy,s[3],s[4]),v=a.on?1:0;
  const base=()=>{cx.setTransform(V.s,0,0,V.s,V.ox,V.oy);cx.translate(a.x,a.hem);cx.rotate(a.l);cx.translate(-a.x,-a.hem)};
  base();const k=a.cut-y; // 옷은 밑단 위쪽만 늘린다(이음새가 안 보이게 조금 겹친다)
  cx.drawImage(c,0,0,c.width,(k+4)*K,x,y-a.h,w,(k+4)*(k+a.h)/k);cx.drawImage(c,0,k*K,c.width,c.height-k*K,x,a.cut,w,h-k);
  put(neck,-a.h);
  const o=v?a.fs:a.fd;cx.translate(a.fx,a.fy);cx.rotate(a.th*(a.p-v)+a.hr);cx.translate(-o[0],-o[1]);put(head[v],0);
  const r=Math.min(1,(t-a.red)/.07,1-(t-a.red-.6)/.5);if(r>0){cx.globalAlpha=r;put(red[v],0);cx.globalAlpha=1}
  if(a.m>.12){
    base();cx.translate(a.fx,a.fy);cx.rotate(a.th*(a.p-1)+a.hr);cx.translate(a.mc[0]-a.fs[0],a.mc[1]-a.fs[1]);
    const e=a.on&&!calm.matches?Math.sin(t*34)*.035*ease((t-a.t-.25)*3):0;cx.scale(Math.min(1,a.m*1.6)+e,a.m+e);cx.translate(-a.mc[0],-a.mc[1]);put(mouth,0)}
  base();put(book,a.bk*a.p-a.h);
}
function rope(a,b,sag,k){
  if(k<.15)return;cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag,b[0],b[1]);
  cx.lineCap='round';cx.lineWidth=13*k;cx.strokeStyle='#000';cx.stroke();cx.lineWidth=6*k;cx.strokeStyle='#fff';cx.stroke()}
// 눈의 자리 [x, y, 남은 시간, 크기, 눌림]. 모자 끝에 닿으면 얹혀 있다가, 놓치면 미끄러져 떨어진다
function flake(n,T,t){
  const a=S[n.lane],dt=n.t-T,[x,y]=a.tip,x0=ART.snow[n.lane].x,f=clamp((y-22-dt*SPEED)/(y-22),0,1),w=clamp(1-dt/.18,0,1);
  if(!n.st&&game.wait&&callee(n.lane)&&(n===game.wait.n||n===game.wait.n.mate)&&!calm.matches){const[d,u]=hop(t);return[a.live[0],a.live[1]-22-64*u,0,1,d]}
  const X=x0+(x-x0)*f+clamp(a.live[0]-x,-24,24)*w,Y=y-22-Math.max(0,dt)*SPEED+clamp(a.live[1]-y,-34,34)*w;
  if(n.st!==2)return[X,Y,dt,1,dt<0?Math.min(1,-dt/.05):0];
  const u=Math.max(0,-dt-(n.late||OK));return[X+a.side*110*u,Y-110*u+1100*u*u,dt,Math.max(0,1-(u/.42)**2),1-Math.min(1,u/.1)]}
// t = 화면 시각(초), T = 노래 시각(초, 0 = 첫 박)
function draw(t,T){
  const dt=clamp(t-last,0,.1);last=t;
  S.forEach((a,i)=>move(a,i,t,T,dt));
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(back,0,0);cx.setTransform(V.s,0,0,V.s,V.ox,V.oy);
  // 배경 눈: 고를 때도 노래할 때도 사람들 뒤에서 계속 내리다가 눈밭 뒤로 진다
  {const top=-V.oy/V.s-26,H=1062-top;cx.fillStyle=DIM;cx.beginPath();
    for(const d of dots){if(!calm.matches)d.y+=d.v*dt;if(d.y>H)drop(d,-160,0);
      const k=24*clamp((H-d.y)/70,0,1),X=d.x+Math.sin(t*d.w+d.p)*(calm.matches?0:14),Y=top+d.y;cx.moveTo(X+k,Y);cx.arc(X,Y,k,0,7)}cx.fill()}
  // 맞춘 만큼 눈밭이 높아진다
  if(game)rise+=(70*game.hit/game.notes.length-rise)*(calm.matches?1:1-Math.exp(-dt*2));
  if(rise>.3){cx.save();cx.beginPath();cx.rect(69.8,0,940.4,1401);cx.clip();cx.drawImage(field,68,1060-rise,field.width/V.s,field.height/V.s);cx.restore()}
  for(const a of Z)person(a,t);
  cx.setTransform(V.s,0,0,V.s,V.ox,V.oy);
  if(game){
    const top=-V.oy/V.s-60;
    for(const n of game.notes){const h=n.mate;if(!n.duo||n.st===1&&h.st===1)continue;
      const a=flake(n,T,t),b=flake(h,T,t);if(Math.max(a[1],b[1])<top||a[2]<-1.1)continue;
      if(n.st!==1&&h.st!==1){rope(a,b,46,Math.min(a[3],b[3]));continue}
      // 한쪽만 맞았으면 끈이 부른 사람 모자에 걸려 짝을 기다린다. 짝을 놓치면 풀려 떨어진다
      const[c,m,o]=n.st===1?[b,S[n.lane],h]:[a,S[h.lane],n],u=ease((-c[2]-(o.late||OK))/.2);
      rope(c,[m.live[0]+(c[0]+m.side*30-m.live[0])*u,m.live[1]+(c[1]+50-m.live[1])*u],20,c[3])}
    for(const n of game.notes){if(n.st===1||n.t-T<-1.1)continue;const[x,y,,k,q]=flake(n,T,t);if(y<top||k<=0)continue;
      const w=56*k*(1+.14*q),h=56*k*(1-.2*q);cx.drawImage(snowSp[n.lane],x-w/2,y+28*k-h,w,h)}
  }
  // 화음이 맞으면 끈이 두 모자 사이에서 팽팽해졌다 풀린다
  ropes=ropes.filter(r=>t-r.t<.38);
  for(const r of ropes){const u=(t-r.t)/.38;rope(r.a.live,r.b.live,calm.matches?0:34*Math.cos(u*16)*(1-u),1-u*u)}
  bits=bits.filter(b=>t-b.t<.5);
  for(const b of bits){ // 조각은 솟아오르는 모자 끝을 따라가다 흩어진다
    const u=t-b.t;if(u<.13||!b.o)b.o=b.a.live;cx.beginPath();const r=b.r*(1-(u/.5)**2);if(r<1.2)continue;cx.arc(b.o[0]+b.x+b.vx*u,b.o[1]+b.y+b.vy*u+520*u*u,r,0,7);cx.fillStyle='#fff';cx.fill();cx.lineWidth=Math.min(3,r*.7);cx.strokeStyle='#000';cx.stroke()}
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(front,0,0);
}
return{cv,cx,V,look,S,Z,layer,paint,poly,layout,draw}})();
