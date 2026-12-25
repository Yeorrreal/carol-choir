// 직접 녹음한 '아~'(v/me.wav, 저장소에는 올리지 않음) → 성대 주기 단위(PSOLA)로 재배열해 음 높이별 샘플 생성
// 음마다 두 번 부른 것(s60 = 긴 것, s60b = 짧은 것)을 만들어 같은 음이 이어질 때 번갈아 쓴다
process.chdir(__dirname);
const D=require('./dsp.js'),{execFileSync}=require('child_process'),fs=require('fs'),SR=44100;fs.mkdirSync('out',{recursive:true});
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,gs=()=>rnd()+rnd()+rnd()-1.5;
const x=D.read('v/me.wav');
function source(name,a,b,on){
  a=a*SR|0;b=b*SR|0;const f0=D.f0(x,(a+b)/2|0,150,700)[0];let T=SR/f0,m=a,pk=0;
  for(let i=a;i<a+T;i++)if(Math.abs(x[i])>pk){pk=Math.abs(x[i]);m=i}
  const W=Math.round(T*1.5),marks=[m];
  while(m<b){let best=-9,bd=0;const c=[];const lo=Math.floor(T*.9),hi=Math.ceil(T*1.1);
    for(let d=lo-1;d<=hi+1;d++){let s=0,e=1e-9,g=1e-9;for(let k=-W;k<W;k++){const p=x[Math.round(m)+k],q=x[Math.round(m)+d+k];s+=p*q;e+=p*p;g+=q*q}c[d]=s/Math.sqrt(e*g);if(d>=lo&&d<=hi&&c[d]>best){best=c[d];bd=d}}
    const u=c[bd-1],v=c[bd],w=c[bd+1],fr=(u-w)/(2*(u-2*v+w)||1);m=Math.round(m)+bd+Math.max(-.5,Math.min(.5,fr));T=.9*T+.1*bd;marks.push(m)}
  const gr=[];for(let i=1;i<marks.length-1;i++){const P=(marks[i+1]-marks[i-1])/2,c=marks[i];let e=0;for(let k=-P*2|0;k<P*2;k++)e+=x[Math.round(c)+k]**2;gr.push({c,P,g:1/Math.sqrt(e/(4*P))})}
  gr.on=gr.filter(g=>g.c<on*SR).length; // 실제 녹음의 첫머리(소리가 열리는 부분)
  console.log(name,f0|0,'Hz grains',gr.length,'첫머리',gr.on);return gr}
const HI=source('첫 번째',.385,1.4,.6),MID=source('네 번째',5.86,6.5,5.96),LO=source('세 번째',3.5,4.06,3.57);
// srcs = [[원본, 비율]]. 한 음높이 곡선 위에서 같은 주기에 섞으므로 두 사람이 아니라 한 사람으로 들린다
function voice(out,srcs,midi,{gain=1,delay=0,cents=0,rate,dep,scoop}){
  const f=440*2**((midi-69)/12),ph=rnd()*6.28,n=out.length;
  let t=delay*SR,drift=0,sh1=0;const st=srcs.map(()=>({pos:0,dir:1}));
  while(t<n-10){const s=t/SR-delay;drift+=gs()*.8-drift*.02;sh1=.95*sh1+gs()*.004;
    const c=cents+drift+dep*Math.min(1,Math.max(0,(s-.35)/.6))*Math.sin(6.283*rate*s+ph)-scoop*Math.exp(-s/.05),T=SR/(f*2**(c/1200));
    const env=(1-Math.exp(-s/.024))*(1+.04*Math.sin(6.283*rate*s+ph+1)+sh1);
    srcs.forEach(([gr,w],j)=>{const q=st[j];q.pos+=q.pos<gr.on&&s<.3?Math.max(.6,T/gr[0].P):q.dir*(.35+.2*rnd()); // 첫머리는 제 속도로, 그 뒤는 천천히 오간다
      if(q.pos>=gr.length-1){q.pos=gr.length-1.001;q.dir=-1}if(q.dir<0&&q.pos<=gr.on)q.dir=1;
      const a=gr[Math.floor(q.pos)],L=a.P;
      for(let i=Math.ceil(t-L);i<t+L;i++){if(i<0||i>=n)continue;const k=a.c+i-t,ki=Math.floor(k),fr=k-ki;
        out[i]+=(x[ki]*(1-fr)+x[ki+1]*fr)*(.5+.5*Math.cos(Math.PI*(i-t)/L))*a.g*env*gain*w}});
    t+=T}}
/* '아'의 울림(Hz, dB). 녹음한 세 '아'의 배음을 겹쳐 얻은 모양. 이대로 똑같이 맞추면 본인 목소리에서 멀어지고
   녹음에 거의 없던 2kHz 위가 잡음째 커지므로, 아래 aim에서 이쪽으로 일부만 다가간다 */
const AH=[[150,-12],[240,-7],[330,-6],[480,-3],[650,0],[900,-3],[1200,-4],[1500,-14],[1800,-23],[2300,-32],[2800,-32],[3300,-27],[3700,-28],[4200,-36],[5500,-48],[7500,-58],[10000,-68]];
const lerp=(P,f)=>{if(f<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(P[i][0]>=f){const t=Math.log(f/P[i-1][0])/Math.log(P[i][0]/P[i-1][0]);return P[i-1][1]*(1-t)+P[i][1]*t}return P.at(-1)[1]};
const laneOf=m=>[0,0,1,1,2,3,3,4,4,5,5,6][m%12];
// 일곱 명: [입 크기, 밝기(dB/옥타브), 떨림 빠르기, 떨림 깊이]
const WHO=[[.98,-.5,5.0,17],[1.015,.3,5.5,14],[.99,0,5.2,20],[1.01,-.3,4.8,15],[1,.3,5.6,18],[1.02,0,5.1,14],[.985,.4,5.4,20]];
const dBA=f=>{const q=f*f;return 20*Math.log10(12194**2*q*q/((q+20.6**2)*Math.sqrt((q+107.7**2)*(q+737.9**2))*(q+12194**2)))+2};
function harm(o,hz,a,b){const N=4096,H=[];let n=0;
  for(let c=a*SR|0;c+N<b*SR;c+=N,n++){const f=D.f0(o,c+N/2,hz*.8,hz*1.25)[0]||hz;
    for(let k=1;k*hz<9000;k++){let re=0,im=0;for(let i=0;i<N;i++){const w=.5-.5*Math.cos(6.283185*i/N),p=6.283185*k*f*i/SR;re+=o[c+i]*w*Math.cos(p);im+=o[c+i]*w*Math.sin(p)}H[k-1]=(H[k-1]||0)+(re*re+im*im)*8/N/N}}
  return H.map((v,i)=>[(i+1)*hz,10*Math.log10(v/n+1e-14)])}
// 키울 수 있는 한도(Hz, dB)
const CAP=[[1200,7],[1800,9],[4200,9],[5500,3],[8000,0]],NEAR=.6;
function aim(o,hz,[size,tilt],a,b){ // 이 음의 목표 = 녹음 그대로의 울림 + AH와의 차이의 일부
  const H=harm(o,hz,a,b),off=Math.max(...H.map(h=>h[1]));
  return H.map(([f,v])=>[f,v-off+Math.max(-9,Math.min(lerp(CAP,f),NEAR*(lerp(AH,f/size)+tilt*Math.log2(f/800)-(v-off))))])}
function shape(o,hz,goal,a,b){ // 배음마다 목표와의 차이를 재서 매끄러운 필터 하나로 보정
  const H=harm(o,hz,a,b),off=Math.max(...H.map(h=>h[1])),G=H.map(([f,v])=>[f,Math.max(-24,Math.min(24,lerp(goal,f)-(v-off)))]);
  G.push([11000,Math.min(0,G.at(-1)[1])]);const N=1024,h=new Float64Array(N+1),mag=[];for(let k=0;k<=N/2;k++)mag[k]=10**(lerp(G,Math.max(1,k*SR/N))/20);
  for(let i=0;i<=N;i++){let s=mag[0]+mag[N/2]*Math.cos(Math.PI*(i-N/2));for(let k=1;k<N/2;k++)s+=2*mag[k]*Math.cos(6.283185*k*(i-N/2)/N);h[i]=s/N*(.5+.5*Math.cos(6.283185*(i-N/2)/N))}
  const r=new Float64Array(o.length);for(let i=0;i<o.length;i++){let s=0;for(let k=0;k<=N;k++){const j=i+N/2-k;if(j>=0&&j<o.length)s+=o[j]*h[k]}r[i]=s}return r}
function even(o){ // 음량이 천천히 출렁이는 것을 절반쯤 고르게(첫머리는 그대로)
  const W=SR*.06|0,c=new Float64Array(o.length+1);for(let i=0;i<o.length;i++)c[i+1]=c[i]+o[i]**2;
  const lv=i=>{const a=Math.max(SR*.05|0,i-W),b=Math.min(o.length,Math.max(i,SR*.05|0)+W);return Math.sqrt((c[b]-c[a])/(b-a))},m=Math.sqrt((c[SR]-c[SR*.1|0])/(SR*.9));
  return o.map((v,i)=>v*Math.min(2,(m/(lv(Math.min(i,o.length-W))+1e-9))**.55))}
function take(m,len,tag,cents=0,keep=seed,again=true){
  seed=keep;const hz=440*2**((m-69)/12),w=WHO[laneOf(m)],a=len>2?.4:.25,b=len>2?2.6:len-.15;
  const up=Math.min(1,Math.max(0,(m-64)/4)),srcs=m>=68?[[HI,1]]:m>64?[[MID,1-up],[HI,up]]:m>=61?[[MID,1]]:m>=59?[[MID,.6],[LO,.4]]:[[LO,1]];
  let o=new Float64Array(len*SR|0);const v={rate:w[2]*(.97+.06*rnd()),dep:w[3]*(.9+.2*rnd()),scoop:tag?35:55};
  voice(o,srcs,m,{...v,cents});voice(o,srcs,m,{...v,gain:.2,delay:.014,cents:cents+5}); // 옅은 겹침
  const ce=[];for(let c=a*SR;c<b*SR;c+=SR*.047)ce.push(1200*Math.log2(D.f0(o,c|0,hz*.75,hz*1.35)[0]/hz));const mean=ce.reduce((p,q)=>p+q)/ce.length;
  if(again&&Math.abs(mean)>.7)return take(m,len,tag,-mean,keep,false);
  let h=0,px=0;const R=Math.exp(-6.283*110/SR);for(let i=0;i<o.length;i++){h=R*(h+o[i]-px);px=o[i];o[i]=h}
  const goal=aim(o,hz,w,a,b);o=shape(shape(o,hz,goal,a,b),hz,goal,a,b);
  o=even(o);let l=0;harm(o,hz,a,b).forEach(([f,d])=>l+=10**((d+dBA(f))/10));const g=.14/Math.sqrt(l);let pk=0;for(let i=0;i<o.length;i++){o[i]*=g*Math.min(1,(o.length-i)/(SR*.15));pk=Math.max(pk,Math.abs(o[i]))}
  const f='s'+m+tag;D.write(`out/${f}.wav`,o);execFileSync('afconvert',['-f','m4af','-d','aac','-b','55000',`out/${f}.wav`,`${f}.m4a`]);
  console.log(f.padEnd(4),'peak',pk.toFixed(2),'cents',mean.toFixed(1),Math.min(...ce)|0,Math.max(...ce)|0)}
for(const m of[55,57,59,60,62,64,65,66,67,69,71,72,74,76,77]){take(m,3.9,'');take(m,1.5,'b')}
