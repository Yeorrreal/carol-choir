/* ───────── 공용 ───────── */
const SPEED=430,EARLY=.17,LATE=.2,OK=LATE; // 눈이 내리는 속도(그림 좌표/초), 판정 폭(초). 늦은 쪽이 조금 더 너그럽다. OK는 그림 쪽에서 쓰는 이름
const $=id=>document.getElementById(id),now=()=>performance.now()/1000;
// 파일 사이 연결: start(game) hit(n) miss(n) wrong(i) end({game,done}) wait(n)=합창단이 n을 기다리기 시작
const EV={},on=(k,f)=>(EV[k]=EV[k]||[]).push(f),emit=(k,v)=>(EV[k]||[]).forEach(f=>f(v));
