// 헤드리스 크롬(임시 프로필)으로 게임을 여는 도구. const b=await open({w:375,h:812}); await b.ev('js'); await b.shot('a.png'); b.close()
import{spawn}from'node:child_process';import{mkdtempSync,rmSync,writeFileSync}from'node:fs';import{tmpdir}from'node:os';import{join,resolve,dirname}from'node:path';import{fileURLToPath}from'node:url';
const here=dirname(fileURLToPath(import.meta.url));
export async function open({w=375,h=812,dpr=2,mobile=true,file=resolve(here,'../../index.html'),media=[]}={}){
  const dir=mkdtempSync(join(tmpdir(),'carol-'));
  const p=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required','--window-size='+w+','+h,'about:blank'],{stdio:['ignore','ignore','pipe']});
  const url=await new Promise((ok,no)=>{let s='';p.stderr.on('data',d=>{s+=d;const m=s.match(/ws:\/\/\S+/);if(m)ok(m[0])});setTimeout(()=>no(Error('chrome start')),15000)});
  const port=new URL(url).port,t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const wait={},errors=[],loaded=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){wait[m.id]?.(m);delete wait[m.id]}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '));else if(m.method==='Page.loadEventFired')loaded.splice(0).forEach(f=>f())};
  const send=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
  await send('Runtime.enable');await send('Page.enable');
  const size=(w,h)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dpr,mobile});
  await size(w,h);if(mobile)await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});if(media.length)await send('Emulation.setEmulatedMedia',{features:media});
  const go=async()=>{const l=new Promise(r=>loaded.push(r));await send('Page.navigate',{url:'file://'+file});await l};await go();
  return{send,errors,size,reload:go,
    // 표현식 평가(최상위 await 가능)
    ev:async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,replMode:true,userGesture:true});if(r.result.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text);return r.result.result.value},
    shot:async f=>{const r=await send('Page.captureScreenshot',{format:'png'});writeFileSync(f,Buffer.from(r.result.data,'base64'))},
    // 실제 터치(여러 손가락): touch([[x,y],[x,y]])
    touch:async(ps,ms=40)=>{await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:ps.map(([x,y],i)=>({x,y,id:i}))});await new Promise(r=>setTimeout(r,ms));await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})},
    sleep:ms=>new Promise(r=>setTimeout(r,ms)),
    close:()=>{try{ws.close()}catch{}p.kill();p.on('exit',()=>rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200}))}}}
