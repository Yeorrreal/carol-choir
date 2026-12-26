/* ───────── 입력 ───────── */
// 높이 y에서 그 사람 줄의 가운데: 하늘에서는 눈이 내리는 길, 모자 끝부터 얼굴까지는 몸 쪽으로
function laneX(i,y){
  const a=S[i],[tx,ty]=a.tip,x0=ART.snow[i].x,f=v=>Math.min(1,Math.max(0,v));
  return y<ty?x0+(tx-x0)*f(y/(ty-22)):tx+(a.x-tx)*f((y-ty)/130);
}
function pick(px,py,age=0){
  const r=cv.width/innerWidth,x=(px*r-V.ox)/V.s,y=(py*r-V.oy)/V.s;
  if(x<0||x>1080||y>1440)return -1;
  const t=now(),far=i=>Math.abs(laneX(i,y)-x);
  // 겹친 곳은 앞사람(옷·얼굴·모자·책) 우선, 빈 곳은 가장 가까운 줄
  let p=S.indexOf([...Z].reverse().find(a=>{const e=a.looks[t<a.until?1:0].els;return[0,4,6,8,10,12].some(j=>cx.isPointInPath(e[j][0],x,y))}));
  if(p<0)p=S.reduce((m,a,i)=>far(i)<far(m)?i:m,0);
  // 누른 사람은 부를 음이 없는데 경계를 살짝 넘은 옆에 지금 부를 사람이 있으면 그쪽
  if(game&&ac.state==='running'){
    const T=songT()-(game.wait?0:age);
    if(!game.notes.some(n=>!n.st&&n.lane===p&&n.t-T<.35&&T-n.t<=late(n))){
      const q=[p-1,p+1].filter(i=>S[i]&&far(i)<.75*Math.abs(laneX(i,y)-laneX(p,y))&&due(i,T)).sort((a,b)=>far(a)-far(b))[0];if(q!==undefined)p=q}
  }
  return p;
}
const ageOf=e=>Math.min(.1,Math.max(0,(performance.now()-e.timeStamp)/1000||0));
cv.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();const g=ageOf(e),i=pick(e.clientX,e.clientY,g);if(i>=0)tap(i,g)});
// 아이폰: 길게 누르기 메뉴, 두 번 눌러 확대, 두 손가락 확대 막기
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('gesturestart',e=>e.preventDefault());
document.documentElement.style.touchAction='manipulation';
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  // 왼쪽 단원부터 A S D F G H J(또는 1~7). 글쇠 자리로 읽어서 한글 자판이어도 된다
  const k=/^(?:Digit|Numpad)([1-7])$/.exec(e.code),i=k?k[1]-1:['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ'].indexOf(e.code);
  if(i>=0)tap(i,ageOf(e));else if(e.key==='Escape')stop()});
// 소리는 손을 뗄 때 비로소 허락되는 기기가 있다
for(const k of['pointerup','touchend'])addEventListener(k,()=>{if(ac&&ac.state!=='running')initAudio()});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){rest();Promise.resolve(ac.suspend()).catch(()=>{})}else initAudio()});
