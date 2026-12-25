// 여섯 곡을 동시에(곡마다 크롬 하나, 한 번에 3개) 배속으로 자동 연주해 판정 확인: node src/test/play.mjs [bpm배수=3] [곡번호,곡번호]
import{open}from'./cdp.mjs';
const k=+(process.argv[2]||3);let bad=0;
const one=async i=>{const b=await open();try{
  const r=await b.ev(`await ready;SONGS[${i}].bpm=SONGS[${i}].bpm.map(x=>x*${k});$('songs').querySelectorAll('button')[${i}].click();while(!game)await new Promise(r=>setTimeout(r,20));
   const G=game,D={};while(game){const T=songT();for(const n of G.notes)if(!n.st&&!D[n.beat+'_'+n.m]&&T>=n.t-.02){D[n.beat+'_'+n.m]=1;tap(n.lane)}await new Promise(r=>setTimeout(r,5))}await new Promise(r=>setTimeout(r,300));
   [SONGS[${i}].title,G.hit,G.notes.length,$('title').textContent]`);
  const ok=r[1]===r[2]&&!b.errors.length;if(!ok)bad++;console.log(ok?'OK ':'BAD',r.join(' | '),b.errors.join('\n'))}catch(e){bad++;console.log('BAD',i,e.message)}finally{b.close()}};
const q=(process.argv[3]||'2,1,4,5,0,3').split(',').map(Number);await Promise.all([0,1,2].map(async()=>{while(q.length)await one(q.shift())}));process.exit(bad?1:0);
