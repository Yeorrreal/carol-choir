/* ───────── 진행 ───────── */
let game=null,ck=null;
const lag=()=>ac.outputLatency||0;
// 지금 귀에 들리는 소리의 시각. ac.currentTime은 뭉텅이로 바뀌고 지연 값도 흔들려서, 화면 시계로 흐르게 하고 천천히 맞춘다
function heard(){
  const p=now(),a=ac.currentTime-lag();
  if(ac.state!=='running'||!ck){ck=ac.state==='running'?{p,a}:null;return a}
  const d=p-ck.p,e=ck.a+d-a;
  return(ck={p,a:e<-.25?a:a+Math.min(e,.25)*Math.exp(-d/.25)}).a;
}
// 기다리는 동안에는 눈이 모자 위로 되돌아와 살살 떠 있다
const songT=()=>{const w=game.wait;return w?w.n.t+w.d*Math.exp((w.at-now())/.08)-.02*(1-Math.cos((now()-w.at)*5)):heard()-game.t0};
async function start(s){
  initAudio();if(game||start.busy)return;start.busy=true;await ready;start.busy=false;
  const B=60/s.bpm[1],lead=s.m===3?3:4;
  // lost: 연달아 놓친 수. 첫 음은 기다려 주려고 8에서 시작
  game={s,B,lead,t0:ac.currentTime+Math.max(lead*B+.25,2.6),hit:0,lost:8,line:-1,notes:s.notes.map(n=>({...n,t:n.beat*B,len:n.d*B,st:0}))};
  accompany(game.t0,B,s,lead);emit('start',game);
}
function fadeBell(tc){const b=bellBus;b.gain.setTargetAtTime(0,ac.currentTime,tc);setTimeout(()=>b.disconnect(),tc*8e3)}
function stop(done){
  if(!game)return;const g=game;game=null;fadeBell(done?.4:.05);if(!done)S.forEach(a=>a.until=-1);
  emit('end',{game:g,done:!!done});
}
// 노래 시각을 T로 옮기고 반주를 거기서부터 다시 건다(지나간 반주음은 이미 끝난 시각이라 소리 나지 않는다)
function seek(T){
  if(!game.wait)fadeBell(.02);
  game.wait=null;game.t0=heard()-T;accompany(game.t0,game.B,game.s,game.lead);
}
// 전화·앱 전환으로 소리가 멈추면 조금 앞으로 되감아 둔다. 돌아오면 눈이 다시 내려온다
function rest(){
  if(!game||game.off)return;game.off=true;if(game.wait)return;
  const T=songT();if(T<-1)return;
  seek(T-1.6);for(const n of game.notes)if(n.st===2&&n.t>T-1.6)n.st=0;
}
function perform(i,m,dur){
  const a=S[i],t=now();a.t=t;a.until=t+dur;a.v=m>=72?2:m<60?3:1;sing(m,dur);
}
// 연달아 놓치면 판정을 슬쩍 넓혀 준다
const slack=()=>Math.min(.06,game.lost*.015);
// 음 n을 얼마나 늦게까지 받아 줄지. late는 기다리던 화음에서 한 명만 눌렀을 때 짝에게 주는 여유
const late=n=>Math.max(LATE+slack(),n.late||0);
// i번 사람이 시각 T에 부를 음. 앞 음부터 차례로, 앞 음이 많이 지났고 다음 음이 뚜렷이 더 가까울 때만 넘어간다
function due(i,T){
  const c=game.notes.filter(n=>!n.st&&n.lane===i&&T>=n.t-EARLY-slack()&&T<=n.t+late(n)),d=n=>Math.abs(n.t-T);
  return c[1]&&T-c[0].t>.14&&d(c[1])<d(c[0])-.06?c[1]:c[0];
}
function hit(n,T=songT()){
  if(game.wait){T=n.t;seek(T-lag());for(const k of game.notes)if(k!==n&&!k.st&&k.t===T)k.late=.6}
  n.st=1;game.hit++;game.lost=0;
  // 늦게 눌러도 제 박자에 끝나게 남은 길이만 부른다
  perform(n.lane,n.m,Math.max(.16,n.t+n.len*.9-T));S[n.lane].red=-9;S[n.lane].last=now();
  emit('hit',n);
}
// age: 손가락이 닿은 뒤 여기까지 걸린 시간
function tap(i,age=0){
  const live=ac&&ac.state==='running',a=S[i],t=now();initAudio();
  if(game&&live)tick(songT()-(game.wait?0:age),t); // 화면이 버벅였어도 지나간 음부터 정리
  if(game&&live){
    const T=game.wait?songT():songT()-age,n=due(i,T),l=t-(a.last||-9);
    if(l<.04)return;            // 손가락이 튄 것
    if(n)return hit(n,T);
    if(l<.3)return;             // 맞춘 뒤 한 번 더 눌린 것
    // 막 놓친 음을 뒤늦게 누르면 또 틀렸다고 하지 않고 그 음을 마저 부른다
    const o=game.notes.find(n=>n.st===2&&n.lane===i&&T-n.t<.45&&T>n.t);if(o)return perform(i,o.m,Math.max(.16,o.t+o.len*.9-T));
    // 눈이 가까이 있는데 엉뚱하게 눌렀을 때만 빨개진다. 쉬는 곳이나 기다리는 동안은 마음껏
    if(!game.wait&&game.notes.some(n=>n.t-T<.5&&T-n.t<LATE&&(n.t>0||T>-EARLY))){a.red=t;emit('wrong',i)}
  }
  perform(i,[60,62,64,65,67,69,71][i],.28);
}
function tick(T,t){
  if(!game.wait)for(const n of game.notes)if(!n.st&&T>n.t+late(n)){
    // 첫 음, 그리고 오래 놓친 뒤에는 누를 때까지 합창단이 기다린다
    if(game.lost>=8){game.wait={n,d:T-n.t,at:t};fadeBell(.06);emit('wait',n);break}
    n.st=2;game.lost++;if(t-(S[n.lane].last||-9)>.3)S[n.lane].red=t;emit('miss',n)}
  // 기다리는 눈은 살살 떠 있어도 가사는 그 음절에 머문다
  const w=game.wait;paperTick(w?w.n.t:T);
  if(!w&&T>game.s.total*game.B+.6)stop(true);
}
function frame(){
  requestAnimationFrame(frame);if(!back)return;
  if(game){if(ac.state!=='running')rest();else if(!document.hidden)game.off=false}
  const t=now(),T=game?songT():0;
  if(game)tick(T,t);
  draw(t,T);
}
