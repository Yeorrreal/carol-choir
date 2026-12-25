// 합친 버전 한 번에 검사: node src/test/smoke.mjs [html경로]   (1분 안, 실패가 있으면 종료 코드 1)
// 셀렉터는 #songs button, #stop, #lyric, #title 과 전역 game·S·songT 만 쓴다
import{open}from'./cdp.mjs';import{resolve,dirname,join}from'node:path';import{fileURLToPath}from'node:url';import{readFileSync,writeFileSync,mkdtempSync,rmSync}from'node:fs';import{tmpdir}from'node:os';
const src=resolve(process.argv[2]||resolve(dirname(fileURLToPath(import.meta.url)),'../../index.html')),SIZES=[[375,667],[390,844],[768,1024],[812,375],[1280,800]];
// 바깥 스타일시트(글꼴)가 늦으면 게임 코드까지 멈춰 검사 시간이 들쭉날쭉해진다. 그 문제는 따로 알리고, 검사는 기다리지 않게 바꾼 사본으로 한다
const dir=mkdtempSync(join(tmpdir(),'smoke-')),file=join(dir,'index.html');let html=readFileSync(src,'utf8');const slow=[];
html=html.replace(/<link\b[^>]*>/g,l=>/rel=["']?stylesheet/.test(l)&&/href=["']?(https?:)?\/\//.test(l)&&!/media=/.test(l)?(slow.push(l.match(/href=["']?([^"' >]+)/)[1]),l.replace('<link',`<link media="print" onload="this.media='all'"`)):l);
writeFileSync(file,html);
const T0=Date.now(),hosts=new Set();let bad=0,warn=0;
const say=(ok,tag,msg)=>{if(ok===false)bad++;if(ok===null)warn++;console.log(`${ok===false?'실패':ok===null?'주의':'통과'} [${tag}] ${msg}`)};

// 페이지보다 먼저 실행: 시작했지만 안 끝난 소리, 아직 떼지 않은 이벤트를 센다. noStore면 localStorage를 막는다
const probe=noStore=>`(()=>{
  const live=new Set(),Q=window.__qa={live,lis:0,rej:[]};
  for(const C of[window.OscillatorNode,window.AudioBufferSourceNode,window.ConstantSourceNode]){if(!C)continue;
    const st=Object.getOwnPropertyDescriptor(C.prototype,'start')?C.prototype:Object.getPrototypeOf(C.prototype);
    if(st.__qa)continue;st.__qa=1;const f=st.start,add=EventTarget.prototype.addEventListener;
    st.start=function(...a){const r=f.apply(this,a);live.add(this);add.call(this,'ended',()=>live.delete(this));return r}}
  const A=EventTarget.prototype.addEventListener,R=EventTarget.prototype.removeEventListener,reg=new WeakMap();
  const key=(t,o)=>t+(typeof o==='object'&&o?!!o.capture:!!o),glob=t=>t===window||t===document||t instanceof Element;
  A.call(window,'unhandledrejection',e=>Q.rej.push(String(e.reason&&e.reason.stack||e.reason)));
  EventTarget.prototype.addEventListener=function(t,f,o){const me=this||window;
    if(f&&glob(me)&&!(o&&(o.once||o.signal))){let m=reg.get(me);if(!m)reg.set(me,m=new Map());const k=key(t,o);let s=m.get(k);if(!s)m.set(k,s=new Set());if(!s.has(f)){s.add(f);Q.lis++}}
    return A.call(me,t,f,o)};
  EventTarget.prototype.removeEventListener=function(t,f,o){const me=this||window,s=reg.get(me)&&reg.get(me).get(key(t,o));if(s&&s.delete(f))Q.lis--;return R.call(me,t,f,o)};
  ${noStore?`for(const k of['localStorage','sessionStorage'])Object.defineProperty(window,k,{configurable:true,get(){throw new DOMException('blocked','SecurityError')}});`:''}
})()`;

// 화면 밖으로 나가거나 상자보다 넓은 글자/버튼 (보이는 것만)
const OUT=`(()=>{const o=[],W=innerWidth,H=innerHeight,seen=e=>{const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&e.getClientRects().length};
  const els=[...document.querySelectorAll('#songs button,#stop,#title')],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const chk=(r,n)=>{if(r.width<1||r.height<1)return;const d=Math.max(-r.left,-r.top,r.right-W,r.bottom-H);if(d>1)o.push(n+' '+Math.round(d)+'px 밖')};
  for(const e of els)if(seen(e))chk(e.getBoundingClientRect(),'#'+(e.id||'songs button')+' "'+e.textContent.trim().slice(0,24)+'"');
  while(w.nextNode()){const n=w.currentNode,p=n.parentElement;if(!n.data.trim()||!p||/^(SCRIPT|STYLE|TITLE|DESC)$/i.test(p.tagName)||!seen(p))continue;
    const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())chk(q,'글자 "'+n.data.trim().slice(0,24)+'"')}
  return[...new Set(o)]})()`;

const HELP=`window.QA={
  center:e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},
  until:async(f,ms)=>{const t=performance.now();while(!f()){if(performance.now()-t>ms)return false;await new Promise(r=>setTimeout(r,20))}return true},
  // 사람 i가 눌리는 자리: 그림에서 모자 끝 조금 아래
  spot:i=>{const d=cv.width/innerWidth,a=S[i];return[(V.ox+a.tip[0]*V.s)/d,(V.oy+(a.tip[1]+60)*V.s)/d]},
  frames:ms=>new Promise(ok=>{const a=[];let p=0,t0=performance.now();const f=t=>{if(p)a.push(t-p);p=t;if(performance.now()-t0<ms)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);ok({avg:a.reduce((x,y)=>x+y,0)/a.length,p95:a[a.length*.95|0]})}};requestAnimationFrame(f)})};1`;

// b: 크기만 바꿔 가며 다시 쓰는 크롬(첫 네트워크 연결이 느려서 화면마다 새로 띄우지 않는다)
async function run(b,[w,h],idx){
  const tag=w+'x'+h,noStore=idx===1,J=x=>b.ev(x);await b.size(w,h);
  const guard=setTimeout(()=>{say(false,tag,'40초 안에 끝나지 않음');over()},40000);let over;const cut=new Promise(r=>over=r);
  const body=async()=>{
  const tap=async e=>{await b.touch([await J(`QA.center(${e})`)])};
  const song=i=>`document.querySelectorAll('#songs button')[${i}]`,playing=()=>J(`await QA.until(()=>game,6000)`),stopped=()=>J(`await QA.until(()=>!game,2000)`);
  try{
    if(b.pre)await b.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:b.pre});
    b.pre=(await b.send('Page.addScriptToEvaluateOnNewDocument',{source:probe(noStore)})).result.identifier;b.errors.length=0;await b.ev('window.__old=1');const t0=Date.now();
    await b.send('Page.navigate',{url:'file://'+file});
    // load를 기다리지 않는다(바깥 글꼴이 느리면 한참 걸린다). 게임 코드가 돌기 시작한 때를 잰다
    let up=false;while(!up&&Date.now()-t0<20000){await b.sleep(50);up=await b.ev(`!window.__old&&typeof start==='function'&&typeof frame==='function'&&!!document.querySelector('#songs button')`).catch(()=>false)}
    if(!up)return say(false,tag,'20초 안에 첫 화면이 안 뜸'+(b.errors.length?': '+b.errors[0]:''));
    const ms=Date.now()-t0;say(ms>3000?null:true,tag,`첫 화면까지 ${ms}ms`);await J(HELP);
    await b.sleep(900);
    const n=await J(`document.querySelectorAll('#songs button').length`);say(n>0,tag,`곡 ${n}개${noStore?' (localStorage 막음)':''}`);if(!n)return;
    let out=await J(OUT);
    // 곡 시작 → 앞의 몇 음을 제때 실제로 누른다
    await tap(song(0));if(!await playing())return say(false,tag,'첫 곡이 시작되지 않음');
    const fr=J('await QA.frames(2500)'),s0=await J('songT()'),c0=Date.now();
    const ns=await J(`[...new Set(game.notes.map(n=>n.t))].sort((a,b)=>a-b).slice(0,4).map(t=>({t,p:game.notes.filter(n=>n.t===t).map(n=>QA.spot(n.lane))}))`);
    await J('window.__g=game;1');
    for(const x of ns){const d=(x.t-s0)*1000-(Date.now()-c0)-15;if(d>0)await b.sleep(d);await b.touch(x.p,20)}
    await b.sleep(150);const want=ns.reduce((a,x)=>a+x.p.length,0),hit=await J('__g.notes.filter(n=>n.st===1).length');
    say(hit===0?false:hit<want*.6?null:true,tag,`실제 터치 ${want}음 중 ${hit}음 맞음`);
    const f=await fr;say(f.avg>34?false:f.avg>20?null:true,tag,`프레임 평균 ${f.avg.toFixed(1)}ms, 95% ${f.p95.toFixed(1)}ms`);
    out.push(...(await J(OUT)).map(x=>'연주 중 '+x));
    const ly=await J(`document.querySelector('#lyric').textContent.trim().length`);if(!ly)say(null,tag,'가사가 비어 있음');
    await tap(`document.querySelector('#stop')`);if(!await stopped())return say(false,tag,'그만을 눌러도 멈추지 않음');
    await b.sleep(900);out.push(...(await J(OUT)).map(x=>'그만 뒤 '+x));
    // 다른 곡으로 다섯 번 시작·그만. 두 번째부터 끝까지 늘었는지 비교
    const count=()=>J('({a:__qa.live.size,l:__qa.lis,d:document.getElementsByTagName("*").length})'),seq=[];
    for(let k=1;k<=5;k++){await tap(song(k%n));if(!await playing())return say(false,tag,k+'번째 다시 시작이 안 됨');
      await b.sleep(850);await b.touch([await J('QA.spot(3)')],20);await tap(`document.querySelector('#stop')`);
      if(!await stopped())return say(false,tag,k+'번째 그만이 안 됨');await b.sleep(850);seq.push(await count())}
    await b.sleep(900);const e=await count();
    say(e.a<=12?true:e.a<=seq[0].a*1.2?null:false,tag,`그만 1.7초 뒤 살아 있는 소리 ${e.a}개 (매번 ${seq.map(x=>x.a).join(', ')})`);
    say(e.l<=seq[0].l,tag,`이벤트 ${seq[0].l} → ${e.l}`);
    say(e.d<=seq[0].d+20,tag,`DOM 요소 ${seq[0].d} → ${e.d}`);
    // 끝까지 부른 뒤 결과 한 줄
    await tap(song(0));await playing();await J(`game.hit=game.notes.length;stop(true);1`);await b.sleep(1000);
    const ti=await J(`document.querySelector('#title').textContent.trim()`);if(!ti)say(null,tag,'끝난 뒤 #title 이 비어 있음');
    out.push(...(await J(OUT)).map(x=>'결과 '+x));out=[...new Set(out)];
    say(!out.length,tag,out.length?'화면 밖: '+out.join(' / '):'글자·버튼 모두 화면 안');
    (await J(`performance.getEntriesByType('resource').map(r=>r.name)`)).filter(u=>/^(https?|wss?):/.test(u)).forEach(u=>hosts.add(u));
    const er=[...b.errors,...await J('__qa.rej')];say(!er.length,tag,er.length?'오류: '+er.slice(0,3).join(' | '):'콘솔 오류 없음');
  }catch(e){say(false,tag,'검사 중단: '+e.message+(b.errors.length?' | '+b.errors[0]:''))}};
  await Promise.race([body(),cut]);clearTimeout(guard)
}
if(slow.length)say(null,'파일','첫 화면과 게임 코드를 막는 바깥 스타일시트: '+slow.join(', '));
// 크롬은 동시에 두 개까지
const q=SIZES.map((s,i)=>[s,i]);await Promise.all([0,1].map(async()=>{const b=await open({file:'/dev/null'});try{while(q.length)await run(b,...q.shift())}finally{b.close()}}));
slow.forEach(u=>hosts.add(u));rmSync(dir,{recursive:true,force:true});
console.log('외부 요청 '+hosts.size+'개'+[...hosts].map(u=>'\n  '+u).join(''));
console.log(`${bad?'실패 '+bad+'건':'모두 통과'}, 주의 ${warn}건, ${((Date.now()-T0)/1000).toFixed(0)}초`);process.exit(bad?1:0);
