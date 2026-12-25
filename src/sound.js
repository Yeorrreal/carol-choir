/* ───────── 소리 ───────── */
let ac,voiceBus,bellBus,master,lanes,room;
// 직접 녹음한 목소리로 만든 '아' 샘플(s + 미디 번호). 압축 때 생긴 앞쪽 무음은 잘라서 재생
const SMP={},dec=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100);
// 목소리는 페이지 맨 끝에 따로 온다(build.py). 느린 곳에서도 그림과 종이가 먼저 뜬다. 하나가 깨져도 나머지로 부른다
let voices;const ready=new Promise(ok=>voices=ok).then(V=>Promise.all(Object.entries(V).map(([k,b])=>new Promise(ok=>{try{
  const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
  const q=dec.decodeAudioData(u,buf=>{const d=buf.getChannelData(0);let i=0;while(i<9000&&Math.abs(d[i])<.012)i++;SMP[k]={buf,off:Math.max(0,i/buf.sampleRate-.004)};ok()},ok);q&&q.catch(ok)}catch(e){ok()}}))));
function initAudio(){
  if(!ac){
    try{navigator.audioSession.type='playback'}catch(e){}
    ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});buildAudio();
  }
  // 전화·시리 뒤(interrupted)에도 다음 터치에서 깨어난다
  if(ac.state!=='running')Promise.resolve(ac.resume()).catch(()=>{});
}
function buildAudio(){
  const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;to&&g.connect(to);return g};
  // 여럿이 한꺼번에 불러도 찌그러지지 않게 잡아 주는 끝단. 압축기가 스스로 키우는 만큼은 다시 낮춘다
  master=ac.createDynamicsCompressor();[['threshold',-9],['knee',8],['ratio',14],['attack',.003],['release',.2]].forEach(([k,v])=>master[k].value=v);
  master.connect(gain(.8,ac.destination));
  // 방 울림: 처음 몇 번 벽에 부딪힌 소리 + 뒤로 갈수록 어두워지는 잔향
  const R=ac.sampleRate,len=R*1.6|0,ir=ac.createBuffer(2,len,R);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;
    for(let i=R*.018|0;i<len;i++){const t=i/R;l+=(1-Math.exp(-6.283*(900+5200*Math.exp(-t*4))/R))*(Math.random()*2-1-l);d[i]=l*Math.exp(-t*5.2)*Math.min(1,(t-.018)/.03)*Math.min(1,(len-i)/(R*.2))}
    [.011,.017,.026,.037].forEach((t,j)=>d[(t+c*.0023)*R|0]+=.5*.72**j*(j%2?-1:1))}
  room=ac.createConvolver();room.buffer=ir;room.connect(gain(.3,master));
  voiceBus=gain(1,master);voiceBus.connect(room);
  lanes=[0,1,2,3,4,5,6].map(i=>{if(!ac.createStereoPanner)return voiceBus;const q=ac.createStereoPanner();q.pan.value=(i-3)*.14;q.connect(voiceBus);return q});
}
/* 한 사람은 한 번에 한 음. 같은 음이 이어지면 두 번 부른 샘플을 번갈아 쓰고 시작점·음높이·세기를 조금씩 달리한다 */
const live=[],turn=[];let oops=-1;
on('wrong',i=>oops=i); // 바로 뒤의 sing이 삑사리가 된다
on('end',({done})=>{if(!done)live.forEach(v=>v&&hush(v,ac.currentTime,.07))});
function hush(v,at,k){if(at>=v.end)return;v.end=at;v.q.gain.cancelScheduledValues(at);v.q.gain.setTargetAtTime(0,at,k)}
function sing(m,dur,at=ac.currentTime){
  const i=laneOf(m),crack=oops===i,r=Math.random,p=live[i];oops=-1;
  turn[i]=dur<.95&&!turn[i];const s=(turn[i]&&SMP['s'+m+'b'])||SMP['s'+m]||SMP['s'+m+'b'];if(!s)return;
  const tied=p&&at<p.end+.06;if(p)hush(p,at,.022);
  if(crack)dur=.34;
  const n=ac.createBufferSource(),g=ac.createGain(),q=ac.createGain(),end=at+dur,v=(crack?.5:.72)*(.93+.1*r()),f=2**((r()-.5)*9/1200);
  n.buffer=s.buf;n.playbackRate.value=f;n.connect(g).connect(q).connect(lanes[i]);
  // 짧은 음은 톡, 긴 음은 살짝 부풀었다가 놓는다
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v*(dur>.95?.9:1),at+(tied?.022:.006));
  if(crack){ // 목이 뒤집혔다가 풀이 죽는 음
    const u=f*(1.36+.2*r()),b=at+.07+.03*r(),P=n.playbackRate;P.setValueAtTime(f,at);P.setValueAtTime(f,b);P.linearRampToValueAtTime(u,b+.022);P.setValueAtTime(u*1.01,b+.075);P.linearRampToValueAtTime(f*.97,b+.12);P.linearRampToValueAtTime(f*.86,end+.08);
    g.gain.setValueAtTime(v,b-.01);g.gain.linearRampToValueAtTime(v*.35,b+.01);g.gain.linearRampToValueAtTime(v*.8,b+.04);g.gain.linearRampToValueAtTime(v*.4,b+.095);g.gain.linearRampToValueAtTime(v*.75,b+.14);
  }else if(dur>.95){g.gain.linearRampToValueAtTime(v*1.06,at+dur*.45);g.gain.linearRampToValueAtTime(v*.85,end)}
  const k=dur>.95?.085:.05;q.gain.setValueAtTime(1,at);q.gain.setTargetAtTime(0,end,k);
  n.start(at,s.off+(tied?.03:0)+.012*r());n.stop(end+k*8);n.onended=()=>q.disconnect();
  live[i]={q,end};
}
function bell(m,at,v){
  [[1,1,1.1],[4,.22,.35]].forEach(([r,a,t])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz(m)*r;
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v*a,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+t);o.connect(g).connect(bellBus);o.start(at);o.stop(at+t+.05);o.onended=()=>g.disconnect()});
}
// 오르골은 곡 전체를 미리 걸지 않고 1.5초 앞까지만 건다(폰에서 가볍고, 그만두면 바로 사라진다)
let score=[],winder=0;
const wind=(ahead=1.5)=>{const t=ac.currentTime;while(score.length&&score[0][1]<t+ahead){const[m,at,v]=score.shift();if(at>t-.05)bell(m,Math.max(at,t),v)}};
on('end',()=>{clearInterval(winder);score=[]});on('wait',()=>score=[]); // 기다리는 동안은 감지 않는다. 누르면 seek가 다시 건다
function accompany(t0,B,s,lead){
  bellBus=ac.createGain();bellBus.connect(master);const w=ac.createGain();w.gain.value=.6;bellBus.connect(w).connect(room);
  score=[];const add=(m,t,v)=>score.push([m,t,v]);
  for(let i=0;i<lead;i++)add(i?79:84,t0-(lead-i)*B,.12);
  s.ch.forEach((c,i)=>{const t=t0+i*B,k=((i-s.pick)%s.m+s.m)%s.m,[b,...up]=CH[c],on=k===0||(s.m===4&&k===2)||(i&&s.ch[i-1]!==c);
    if(on)add(b,t,.17);
    if(s.arp)[0,1,2].forEach(j=>(j||!on)&&add(up[j]+12,t+j*B/3,.05));
    else if(!on)up.forEach(m=>add(m+12,t,.035))});
  // 끝맺음: 마지막 화음을 아래에서 위로 천천히 굴린다
  [48,60,67,72,76,84].forEach((m,j)=>add(m,t0+s.total*B+j*.085,j?.06:.13));
  score.sort((a,b)=>a[1]-b[1]);wind();clearInterval(winder);winder=setInterval(wind,300);
}
