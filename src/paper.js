/* ───────── 종이: 곡 목록·가사·결과 ───────── */
const store={get(){try{return JSON.parse(localStorage.getItem('carol'))||{}}catch{return{}}},set(v){try{localStorage.setItem('carol',JSON.stringify(v))}catch{}}};
const sung=store.get(),BTN=new Map; // 곡 제목 → 1 불러 봄, 2 하나도 안 놓침. 이 기기에만 남는다
const count=g=>g.hit/g.notes.length;
const fit=()=>document.documentElement.style.setProperty('--h',innerHeight+'px');fit();addEventListener('resize',fit);
SONGS.forEach(s=>{const b=document.createElement('button'),l=document.createElement('li');b.innerHTML='<span></span>';b.firstChild.textContent=s.title;
  b.onclick=()=>{if(game||start.busy)return;b.classList.add('pick');start(s)};BTN.set(s,b);l.append(b);$('songs').append(l)});
function mark(s){
  const b=BTN.get(s),k=sung[s.title];b.classList.toggle('sung',k===1);b.classList.toggle('full',k===2);
  b.setAttribute('aria-label',s.title+(k===2?', 하나도 안 놓치고 불렀어':k?', 불러 봤어':''));
}
// 제목 길이에 맞춘 색연필 선(글자 크기 = 100칸). 곡마다 조금씩 다르게
function pens(){[...BTN.values()].forEach((b,i)=>{
  const e=b.firstChild,W=Math.round(e.offsetWidth/parseFloat(getComputedStyle(e).fontSize)*100),q=i%2?1:-1,n='http://www.w3.org/2000/svg',v=document.createElementNS(n,'svg');
  v.setAttribute('class','pen');v.setAttribute('viewBox',`0 0 ${W} 100`);v.style.width=W/100+'em';
  v.innerHTML=`<path class="line" pathLength="1" d="M-6 ${108+q*2}C${W*.25} ${100-q*5} ${W*.5} ${112+q*4} ${W*.72} ${105}S${W} ${103+q*3} ${W+8} ${106-q*3}"/>`+
    `<path class="ring" pathLength="1" d="M${W*.62} ${-18+q*3}C${W*.3} ${-30} -34 ${-22+q*4} -32 ${50+q*4}S${W*.3} ${128+q*3} ${W*.56} ${122}S${W+34} ${118-q*4} ${W+30} ${46}S${W*.7} ${-26-q*3} ${W*.46} ${-10}"/>`;
  e.append(v)})}
function lyric(li){
  game.line=li;const p=document.createElement('p');$('lyric').replaceChildren(p);let box;
  game.words.forEach(n=>{if(n.line!==li)return;const e=document.createElement('i');e.textContent=n.w.replace(/-$/,'');n.el=e;
    if(n.drag){e.className='hold';e.style.setProperty('--len',n.end-n.t+'s')}
    if(!box){box=document.createElement('span');p.append(box,' ')}
    box.append(e);if(!/-$/.test(n.w))box=null});
  if(p.offsetHeight>$('lyric').offsetHeight*1.1)p.className='long'; // 세 줄이 되면 살짝 작게 써서 두 줄로
}
on('start',g=>{
  // 음절마다 언제 끝나는지, 줄마다 언제 보여줄지. 다음 줄은 한 박쯤 먼저(앞 음절을 끄는 시간의 절반은 넘지 않게)
  g.words=g.notes.filter(n=>n.w);g.turn=[-9];
  g.words.forEach((n,i)=>{const x=g.words[i+1],T=x?x.t:1e9,m=g.notes.filter(k=>k.t>=n.t-.01&&k.t<T-.01);
    n.end=Math.max(...m.map(k=>k.t+k.len));n.drag=m.some(k=>k.t>n.t+.01);
    if(x&&x.line!==n.line)g.turn[x.line]=x.t-Math.min((x.t-n.t)/2,g.B<.6?g.B*2:g.B)});
  $('title').textContent='';BTN.forEach(b=>b.classList.remove('now'));
  document.activeElement.blur();lyric(0);$('sheet').className='play'});
on('end',({game:g,done})=>{
  const b=BTN.get(g.s),r=count(g),k=g.notes.length-g.hit;b.classList.remove('pick');
  if(done&&g.hit){sung[g.s.title]=Math.max(sung[g.s.title]||0,k?1:2);store.set(sung);mark(g.s);if(!k||sung[g.s.title]===1)b.classList.add('now')}
  $('sheet').className='';b.focus({preventScroll:true});
  if(done)$('title').textContent=!k?'한 음도 안 놓쳤어!':k<6?`딱 ${k}음 놓쳤어, 아깝다!`:r>.8?'정말 듣기 좋았어':r>.4?'빨개져서 귀여웠어':'다들 목은 풀렸대'
});
function paperTick(T){
  const g=game;let li=0,cur=-1;
  g.turn.forEach((t,i)=>{if(T>=t)li=i});if(li!==g.line)lyric(li);
  g.words.forEach((n,i)=>{if(T>=n.t-.02)cur=i});
  g.words.forEach((n,i)=>{if(n.el&&n.line===li){n.el.classList.toggle('on',i<=cur);n.el.classList.toggle('now',i===cur&&T<n.end)}});
}
SONGS.forEach(mark);
$('stop').onclick=()=>stop();
// 글꼴이 준비되면 종이를 들어 올린다
document.fonts.load('700 50px Gaegu').catch(()=>{}).then(()=>{pens();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!game)$('sheet').className=''}))});
