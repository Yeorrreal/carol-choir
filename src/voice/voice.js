// 직접 녹음한 '아~'(v/me.wav, 저장소에는 올리지 않음) → 성대 주기 단위(PSOLA)로 재배열해 음 높이별 샘플 생성
const D=require('./dsp.js'),{execFileSync}=require('child_process'),SR=44100;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,gs=()=>rnd()+rnd()+rnd()-1.5;
const x=D.read('v/me.wav');
function source(name,a,b){
  a=a*SR|0;b=b*SR|0;const f0=D.f0(x,(a+b)/2|0,150,700)[0];let T=SR/f0,m=a,pk=0;
  for(let i=a;i<a+T;i++)if(Math.abs(x[i])>pk){pk=Math.abs(x[i]);m=i}
  const W=Math.round(T*1.5),marks=[m];
  while(m<b){let best=-9,bd=0;const c=[];const lo=Math.floor(T*.9),hi=Math.ceil(T*1.1);
    for(let d=lo-1;d<=hi+1;d++){let s=0,e=1e-9,g=1e-9;for(let k=-W;k<W;k++){const p=x[Math.round(m)+k],q=x[Math.round(m)+d+k];s+=p*q;e+=p*p;g+=q*q}c[d]=s/Math.sqrt(e*g);if(d>=lo&&d<=hi&&c[d]>best){best=c[d];bd=d}}
    const u=c[bd-1],v=c[bd],w=c[bd+1],fr=(u-w)/(2*(u-2*v+w)||1);m=Math.round(m)+bd+Math.max(-.5,Math.min(.5,fr));T=.9*T+.1*bd;marks.push(m)}
  const gr=[];for(let i=1;i<marks.length-1;i++){const P=(marks[i+1]-marks[i-1])/2,c=marks[i];let e=0;for(let k=-P*2|0;k<P*2;k++)e+=x[Math.round(c)+k]**2;gr.push({c,P,g:1/Math.sqrt(e/(4*P))})}
  console.log(name,f0|0,'Hz grains',gr.length);return gr}
const HI=source('첫 번째',.62,1.36),MID=source('네 번째',5.95,6.46),LO=source('세 번째',3.56,3.98);
function voice(out,gr,midi,{sh=1,gain=1,delay=0,cents=0}){
  const f=440*2**((midi-69)/12),rate=5+rnd()*.7,dep=16+rnd()*10,ph=rnd()*6.28,n=out.length;
  let t=delay*SR,pos=rnd()*gr.length*.4,dir=1,drift=0,sh1=0;
  while(t<n-10){const s=t/SR-delay;drift+=gs()*.8-drift*.02;sh1=.95*sh1+gs()*.004;
    const c=cents+drift+dep*Math.min(1,Math.max(0,(s-.35)/.6))*Math.sin(6.283*rate*s+ph)-60*Math.exp(-s/.05),T=SR/(f*2**(c/1200));
    pos+=dir*(.35+.2*rnd());if(pos>=gr.length-1){pos=gr.length-1.001;dir=-1}if(pos<=0){pos=0;dir=1}
    const a=gr[Math.floor(pos)],env=(1-Math.exp(-s/.028))*(1+.04*Math.sin(6.283*rate*s+ph+1)+sh1),L=a.P/sh;
    for(let i=Math.ceil(t-L);i<t+L;i++){if(i<0||i>=n)continue;const k=a.c+(i-t)*sh,ki=Math.floor(k),fr=k-ki;
      out[i]+=(x[ki]*(1-fr)+x[ki+1]*fr)*(.5+.5*Math.cos(Math.PI*(i-t)/L))*a.g*env*gain}
    t+=T}}
const LEN=4.7;
const job=m=>{
  // [원본, 포먼트 비율, 크기]. 원본보다 낮은 음일수록 울림도 조금 낮춘다
  const src=m>=67?[[HI,Math.min(1.03,.86+(m-67)*.024),1]]:m>=65?[[MID,1.03,.8],[HI,.84,.35]]:m>=61?[[MID,1,1]]:m>=59?[[MID,.95,.55],[LO,1.04,.55]]:[[LO,1,1]];
  const o=new Float64Array(LEN*SR|0);
  src.forEach(([g,sh,v],j)=>voice(o,g,m,{sh,gain:v,cents:j*3}));
  voice(o,src[0][0],m,{sh:src[0][1]*1.035,gain:.3,delay:.014,cents:6}); // 옅은 겹침
  let h=0,px=0,l=0;const R=Math.exp(-6.283*140/SR),A=1-Math.exp(-6.283*9000/SR);
  for(let i=0;i<o.length;i++){h=R*(h+o[i]-px);px=o[i];l+=A*(h-l);o[i]=l}
  let e=0;for(let i=SR*.4|0;i<SR*2;i++)e+=o[i]**2;e=Math.sqrt(e/(SR*1.6));let pk=0;for(let i=0;i<o.length;i++){o[i]*=.17/e*Math.min(1,(o.length-i)/(SR*.15));pk=Math.max(pk,Math.abs(o[i]))}
  D.write(`out/s${m}.wav`,o);execFileSync('afconvert',['-f','m4af','-d','aac','-b','56000',`out/s${m}.wav`,`out/s${m}.m4a`]);
  const hz=440*2**((m-69)/12),ce=[],hr=[];for(let c=SR*.5;c<SR*2.4;c+=SR*.083){const[q,r]=D.f0(o,c|0,hz*.75,hz*1.35);ce.push(1200*Math.log2(q/hz));hr.push(r)}
  console.log('s'+m,'peak',pk.toFixed(2),'cents',(ce.reduce((a,b)=>a+b)/ce.length).toFixed(1),Math.min(...ce)|0,Math.max(...ce)|0,'r',(hr.reduce((a,b)=>a+b)/hr.length).toFixed(3),'F',D.formants(o,SR|0).join('/'))};
[55,57,59,60,62,64,65,66,67,69,71,72,74,76,77].forEach(job);
