// 손맛 검사(크롬 하나, 1분 안): python3 src/build.py && node src/test/feel.mjs
import{open}from'./cdp.mjs';
const b=await open();let bad=0;
const ok=(name,v,want)=>{const g=JSON.stringify(v)===JSON.stringify(want);if(!g)bad++;console.log(g?'OK ':'BAD',name,g?'':JSON.stringify(v)+' ≠ '+JSON.stringify(want))};
const near=(name,v,want,d)=>{const g=Math.abs(v-want)<=d;if(!g)bad++;console.log(g?'OK ':'BAD',name,(+v).toFixed(3))};
try{
await b.ev(`await ready;globalThis.W=0;globalThis.SUNG=[];on('wrong',()=>W++);const sing0=sing;sing=(m,d,i)=>{SUNG.push([m,d]);sing0(m,d,i)};
 globalThis.go=async i=>{if(game)stop();start(SONGS[i]);while(!game)await new Promise(r=>setTimeout(r,10));while(ac.state!=='running')await new Promise(r=>setTimeout(r,10))};
 // 지금 기준 몇 초 뒤 음들로 악보를 바꿔치기: [[몇 초 뒤, 사람, 길이]]
 globalThis.put=(...a)=>{const T=songT();game.wait=null;game.lost=0;game.hit=0;W=0;SUNG=[];S.forEach(s=>{s.last=-9;s.red=-9;s.until=-1});
  game.notes=a.map(([d,l,len=.5])=>({t:T+d,lane:l,m:[60,62,64,65,67,69,71][l],len,beat:0,line:0,st:0}));return game.notes};
 globalThis.st=()=>game.notes.map(n=>n.st).join('');globalThis.zz=ms=>new Promise(r=>setTimeout(r,ms));
 globalThis.at=(i,y)=>{y??=S[i].tip[1];return[(laneX(i,y)*V.s+V.ox)*innerWidth/cv.width,(y*V.s+V.oy)*innerWidth/cv.width]};0`);
await b.ev(`go(1)`);await b.ev(`while(songT()<.12)await zz(10);0`);
const j=(x)=>b.ev(`(()=>{${x}})()`);
ok('이르게 0.15',await j(`put([.15,2]);tap(2);return[st(),W]`),['1',0]);
ok('늦게 0.19',await j(`put([-.19,2]);tap(2);return[st(),W]`),['1',0]);
ok('너무 이르면 빨개지고 음은 남는다',await j(`put([.3,2]);tap(2);return[st(),W]`),['0',1]);
ok('눈이 멀면 그냥 부른다',await j(`put([1.2,2]);tap(2);return[st(),W,SUNG.length]`),['0',0,1]);
ok('옆 사람을 누르면 틀림',await j(`put([0,2]);tap(5);return[st(),W]`),['0',1]);
near('늦으면 남은 만큼만',await j(`put([-.15,2,1]);tap(2);return SUNG[0][1]`),.75,.02);
near('이르면 제 박자까지',await j(`put([.15,2,1]);tap(2);return SUNG[0][1]`),1.05,.02);
ok('연타: 0.12 늦은 손은 앞 음',await j(`put([-.12,2],[.13,2]);tap(2);return st()`),'10');
ok('연타: 앞을 놓치고 다음에 맞춤',await j(`put([-.19,2],[.06,2]);tap(2);return st()`),'01');
ok('0.19초 간격에서 0.13 늦은 손도 앞 음',await j(`put([-.13,2],[.06,2]);tap(2);return st()`),'10');
ok('막 놓친 음은 한 번만 틀리고 그 음을 부른다',await j(`const a=put([-.27,2,1]);a[0].m=76;tap(2);return[st(),W,SUNG[0][0]]`),['2',0,76]);
ok('연타 0.25 간격, 0.1씩 늦게 6번',await b.ev(`await(async()=>{const a=put(...[0,1,2,3,4,5].map(i=>[.3+i*.25,2,.25]));for(const n of a){while(songT()<n.t+.1)await zz(3);tap(2)}return[st(),W]})()`),['111111',0]);
ok('두 번 눌림은 봐준다',await b.ev(`await(async()=>{put([0,2],[.45,4]);tap(2);await zz(20);tap(2);await zz(100);tap(2);return[st(),W]})()`),['10',0]);
ok('어긋난 화음(0.12초)',await b.ev(`await(async()=>{put([.03,1],[.03,3]);tap(1);await zz(120);tap(3);return[st(),W]})()`),['11',0]);
ok('놓치면 넓어진다',await j(`put([-.23,2]);const a=(tap(2),st());put([-.23,2]);game.lost=4;tap(2);return a+st()`),'21');
// 진짜 손가락
for(const[l,m]of[[1,3],[0,1],[5,6],[2,4]]){
  const p=await b.ev(`(put([.1,${l}],[.1,${m}]),[at(${l}),at(${m})])`);await b.touch(p,30);ok('두 손가락 '+l+'+'+m,await b.ev(`[st(),W]`),['11',0])}
const tips=await b.ev(`S.map((a,i)=>(put([.1,0]),[(a.tip[0]*V.s+V.ox)*innerWidth/cv.width,(a.tip[1]*V.s+V.oy)*innerWidth/cv.width]))`);let hits='';
for(let i=0;i<7;i++){await b.ev(`put([.1,${i}])`);await b.touch([tips[i]],20);hits+=await b.ev(`st()`)}ok('모자 끝 일곱 곳을 진짜로 터치',hits,'1111111');
ok('부르는 동안에도 눌린다',await j(`const o=[];for(let i=0;i<7;i++){S[i].until=now()+9;if(pick(...at(i))!==i)o.push(i);S[i].until=-1}return o`),[]);
ok('그만두면 입을 다문다',await j(`tap(3);const a=now()<S[3].until;stop();return[a,now()<S[3].until]`),[true,false]);await b.ev(`go(1)`);
ok('모자·하늘·얼굴·책 → 그 사람',await j(`stop();const o=[];for(let i=0;i<7;i++)for(const y of[-100,200,500,S[i].tip[1]-22,S[i].tip[1]+4,S[i].tip[1]+130]){const p=pick(...at(i,y));if(p!==i)o.push([i,y,p])}return o`),[]);
await b.ev(`go(1)`);
ok('경계에서 살짝 벗어나면 부를 사람에게',await b.ev(`(()=>{const y=400,x=(laneX(2,y)+laneX(3,y))/2+9,p=()=>pick((x*V.s+V.ox)*innerWidth/cv.width,(y*V.s+V.oy)*innerWidth/cv.width);put([3,2]);const a=p();put([0,2]);const b=p();put([0,2],[.3,3]);return[a,b,p()]})()`),[3,2,3]);
// 키보드(진짜 글쇠, 한글 자판 상태)
{let o='';for(const[i,c]of[...'ASDFGHJ'].entries()){await b.ev(`put([.1,${i}])`);await b.send('Input.dispatchKeyEvent',{type:'keyDown',code:'Key'+c,key:'ㅁㄴㅇㄹㅎㅗㅓ'[i]});await b.send('Input.dispatchKeyEvent',{type:'keyUp',code:'Key'+c});o+=await b.ev('st()')}ok('ASDFGHJ → 왼쪽부터 일곱 명',o,'1111111');
 await b.ev(`put([.1,0],[.1,2])`);await Promise.all(['A','D'].map(c=>b.send('Input.dispatchKeyEvent',{type:'keyDown',code:'Key'+c})));ok('글쇠 두 개로 화음',await b.ev('[st(),W]'),['11',0])}
// 시작 전, 첫 음 기다리기
await b.ev(`go(1)`);
ok('시작 전에는 마음껏',await b.ev(`(W=0,tap(4),tap(6),W)`),0);
ok('첫 음을 기다린다',await b.ev(`await(async()=>{while(!game.wait)await zz(20);await zz(900);const T=songT();tap(5);return[Math.abs(T)<.05,game.hit,W,game.notes[0].st]})()`),[true,0,0,0]);
await b.shot(new URL('../../tmp/wait.png',import.meta.url).pathname).catch(()=>{});
const p0=await b.ev(`at(game.notes[0].lane)`);await b.touch([p0]);
ok('누르면 거기서부터 간다',await b.ev(`(()=>{const T=songT();return[!game.wait,game.hit,T>-.1&&T<.4]})()`),[true,1,true]);
ok('오래 놓치면 다시 기다린다',await b.ev(`await(async()=>{const a=put([.3,3],[.5,4]);game.lost=8;while(!game.wait)await zz(10);await zz(300);const n=game.wait.n===a[0];tap(3);await zz(60);return[n,!!game.wait,st(),W,game.lost]})()`),[true,false,'10',0,0]);
// 기다리던 화음: 한 명을 누른 뒤 짝은 0.6초까지, 다음 음은 평소대로
const pair=ms=>b.ev(`await(async()=>{put([.3,1],[.3,3],[.6,5,.3]);game.lost=8;while(!game.wait)await zz(10);await zz(300);tap(1);await zz(${ms});const a=st();tap(3);return[a,st(),W]})()`);
ok('기다리던 화음의 짝은 0.45초 늦어도 된다',await pair(450),['100','110',0]);
ok('끝까지 안 누르면 놓침, 다음 음은 평소 폭',await pair(700),['122','122',0]);
ok('기다리는 동안 가사가 깜빡이지 않고 반주도 감지 않는다',await b.ev(`await(async()=>{if(game)stop();start(SONGS[1]);while(!game)await zz(5);while(!game.wait)await zz(10);await zz(500);const e=game.words[0].el,c=e.className;let f=0;for(let i=0;i<90;i++){await zz(16);if(e.className!==c)f++}return[f,score.length]})()`),[0,0]);
await b.ev(`go(1)`);await b.ev(`while(songT()<.12)await zz(10);0`);
// 반주를 중간부터 다시 걸 때 지나간 음이 한꺼번에 울리지 않는지
ok('다시 건 반주가 튀지 않는다',await b.ev(`await(async()=>{const pk=async ms=>{const q=ac.createAnalyser(),d=new Float32Array(2048);bellBus.connect(q);let m=0;const e=now()+ms/1e3;while(now()<e){await zz(8);q.getFloatTimeDomainData(d);for(const x of d)m=Math.max(m,Math.abs(x))}return m};game.lost=0;game.notes=put([60,0]);const T0=ac.currentTime-3;seek(T0);const a=await pk(250),c=await pk(1500);return T0>5&&a<=c*2&&c>.02||[T0,a,c]})()`),true);
await b.ev(`go(1)`);await b.ev(`while(songT()<.12)await zz(10);0`);
// 숨김 복귀
ok('숨겼다 돌아오면 되감아 이어진다',await b.ev(`await(async()=>{put([.5,2],[1,3],[9,4]);await zz(900);const h=v=>{Object.defineProperty(document,'hidden',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))};
 const T=songT(),x=st();h(true);await zz(700);const T1=songT();await zz(300);const T2=songT();h(false);await zz(250);const T3=songT();return[x,st(),Math.abs(T1-(T-1.6))<.1,Math.abs(T2-T1)<.01,T3>T2+.05&&T3<T2+.4]})()`),['200','000',true,true,true]);
// 시계: 소리 시계가 0.05초 뭉텅이로 바뀌어도 화면은 매끄럽게
ok('뭉텅이 시계도 매끄럽다',await b.ev(`await(async()=>{stop();const fake={state:'running',outputLatency:0,get currentTime(){return Math.floor(performance.now()/50)*.05}};let ac0=ac;ac=fake;ck=null;let q=heard(),t=now(),worst=0;const t1=t+1.5;while(t<t1){await zz(8);const a=heard(),u=now();if(t>t1-1)worst=Math.max(worst,Math.abs(a-q-(u-t)));q=a;t=u}ac=ac0;ck=null;return worst<.006||worst})()`),true);
// 키보드
await b.ev(`go(1)`);await b.ev(`put([.12,0],[.12,2],[.12,4])`);
await Promise.all(['1','3','5'].map(k=>b.send('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:'Digit'+k})));
ok('키 세 개 동시에',await b.ev(`st()`),'111');
await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'1',code:'Digit1',autoRepeat:true});ok('키 반복 무시',await b.ev(`SUNG.length`),3);
await b.size(812,375);await b.sleep(200);await b.size(375,812);ok('화면을 돌려도 계속',await b.ev(`const u=songT();await zz(200);!!game&&songT()>u`),true);
ok('오류 없음',b.errors,[]);
}catch(e){bad++;console.log('BAD',e.message)}finally{b.close()}
console.log(bad?bad+'개 실패':'모두 통과');process.exit(bad?1:0);
