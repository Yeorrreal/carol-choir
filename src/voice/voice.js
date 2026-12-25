// 실제 음성의 '아' 구간 → 성대 주기 단위(PSOLA)로 재배열해 합창 샘플 생성
const D=require('./dsp.js'),{execFileSync}=require('child_process'),SR=44100;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,gs=()=>rnd()+rnd()+rnd()-1.5;
function source(f){
  const x=D.read(`v/${f}.wav`),runs=[];let cur=null,last=0;
  for(let c=1500;c<x.length-2600;c+=330){const[p,r]=D.f0(x,c,85,360,1200);let ok=r>.94&&(!last||Math.abs(p/last-1)<.05);last=p;
    if(ok){const F=D.formants(x,c).filter(v=>v>450);ok=F[0]>620&&F[0]<1150&&F[1]>1000&&F[1]<1680}
    if(ok){cur=cur||{a:c,p:[],miss:0};cur.b=c;cur.p.push(p);cur.miss=0}
    else if(cur&&++cur.miss<=2&&r>.9)cur.p.push(p); else if(cur){runs.push(cur);cur=null}}
  if(cur)runs.push(cur);runs.sort((a,b)=>(b.b-b.a)-(a.b-a.a));const u=runs[0];
  // 주기 표시: 첫 표시는 최대 피크, 이후는 이전 주기와의 상호상관으로 정렬
  let f0=u.p.slice().sort((a,b)=>a-b)[u.p.length>>1],T=SR/f0,m=u.a,pk=0;for(let i=u.a;i<u.a+T;i++)if(Math.abs(x[i])>pk){pk=Math.abs(x[i]);m=i}
  const marks=[m];while(m<u.b){let best=-9,bi=0;for(let d=Math.round(T*.88);d<T*1.12;d++){let s=0,e=1e-9,g=1e-9;for(let k=-T*.5|0;k<T*.5;k++){const a=x[m+k],b=x[m+d+k];s+=a*b;e+=a*a;g+=b*b}s/=Math.sqrt(e*g);if(s>best){best=s;bi=d}}m+=bi;T=.8*T+.2*bi;marks.push(m)}
  const gr=[];for(let i=1;i<marks.length-1;i++){const P=(marks[i+1]-marks[i-1])/2;let e=0;for(let k=-P|0;k<P;k++)e+=x[marks[i]+k]**2;gr.push({c:marks[i],P,g:1/Math.sqrt(e/(2*P))})}
  console.log(f.padEnd(12),((u.b-u.a)/44.1|0)+'ms',f0|0,'Hz grains',gr.length,D.formants(x,(u.a+u.b)/2|0).join('/'));return{x,gr}
}
const S={};['Samantha_f','satu','zuz'].forEach(f=>S[f]=source(f));
function voice(out,name,midi,{sh=1,gain=1,delay=0,cents=0}){
  const{x,gr}=S[name],f=440*2**((midi-69)/12),rate=4.9+rnd()*1.1,dep=22+rnd()*16,ph=rnd()*6.28,n=out.length;
  let t=delay*SR,pos=rnd()*(gr.length-1),dir=1,drift=0,sh1=0;
  while(t<n-10){const s=t/SR-delay;
    drift+=gs()*.9-drift*.02;sh1=.9*sh1+gs()*.004;
    const vib=dep*Math.min(1,Math.max(0,(s-.22)/.5)),c=cents+drift+vib*Math.sin(6.283*rate*s+ph)-70*Math.exp(-s/.045);
    const T=SR/(f*2**(c/1200))*(1+gs()*.0022);
    pos+=dir*(.10+.12*rnd());if(pos>=gr.length-1){pos=gr.length-1.001;dir=-1}if(pos<=0){pos=0;dir=1}
    const a=gr[Math.floor(pos)],b=gr[Math.min(gr.length-1,Math.floor(pos)+1)],w=pos%1;
    const env=(1-Math.exp(-s/.03))*(1+.05*Math.sin(6.283*rate*s+ph+1)+sh1);
    // 원래 주기보다 짧게 배열하면 겹침이 늘어나므로 진폭 보정
    for(const[g,q]of[[a,1-w],[b,w]]){const L=Math.min(g.P,T*1.35)/sh,i0=Math.ceil(t-L);for(let i=i0;i<t+L;i++){if(i<0||i>=n)continue;
      const u=(i-t)*sh,k=g.c+u,ki=Math.floor(k),fr=k-ki;out[i]+=(x[ki]*(1-fr)+x[ki+1]*fr)*(.5+.5*Math.cos(Math.PI*(i-t)/L))*g.g*q*env*gain}}
    t+=T}
}
const LEN=4.7;
const PARTS={
 s:{notes:[55,57,59,60,62,64,65,66,67,69,71,72,74,76,77],v:[['Samantha_f',{sh:1.04,gain:1}],['satu',{sh:1,gain:.7,delay:.012,cents:5}],['zuz',{sh:1.05,gain:.6,delay:.02,cents:-6}]]}};
for(const[k,p]of Object.entries(PARTS))for(const m of p.notes){
  const o=new Float64Array(LEN*SR|0);p.v.forEach(([n,c])=>voice(o,n,m,c));
  // 저역 웅웅거림 제거 + 살짝 부드럽게 + 음량 통일
  let h=0,px=0,l=0;const fc=110,R=Math.exp(-6.283*fc/SR),A=1-Math.exp(-6.283*6500/SR);
  for(let i=0;i<o.length;i++){h=R*(h+o[i]-px);px=o[i];l+=A*(h-l);o[i]=l}
  let e=0;for(let i=SR*.4|0;i<SR*2;i++)e+=o[i]**2;e=Math.sqrt(e/(SR*1.6));let pk=0;for(let i=0;i<o.length;i++){o[i]*=.16/e*Math.min(1,(o.length-i)/(SR*.15));pk=Math.max(pk,Math.abs(o[i]))}
  D.write(`out/${k}${m}.wav`,o);execFileSync('afconvert',['-f','m4af','-d','aac','-b','56000',`out/${k}${m}.wav`,`out/${k}${m}.m4a`]);
  const hz=440*2**((m-69)/12);let ce=[],hr=[];for(let c=SR*.5;c<SR*2.2;c+=SR*.17){const[q,r]=D.f0(o,c|0,hz*.75,hz*1.35,1600);ce.push(1200*Math.log2(q/hz));hr.push(r)}
  console.log(k+m,'peak',pk.toFixed(2),'cents avg',(ce.reduce((a,b)=>a+b)/ce.length).toFixed(1),'range',Math.min(...ce)|0,Math.max(...ce)|0,'r',(hr.reduce((a,b)=>a+b)/hr.length).toFixed(3),'F',D.formants(o,SR|0).join('/'));
}
