// 악보 검사 + 난이도 표(크롬 없이 바로): node src/test/score.mjs
import{readFileSync,readdirSync}from'node:fs';
const src=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8'),has=new Set(readdirSync(new URL('../voice/',import.meta.url)).map(f=>+f.match(/^s(\d+)\.m4a$/)?.[1]));
const[SONGS,CH,OK,midi]=new Function(src('core.js').split('/* ───────── 진행')[0]+src('songs.js')+src('score.js')+';return[SONGS,CH,OK,midi]')();
const GAP=.29,LANE=.18,PART=.45; // 화음 앞뒤 여유, 같은 사람 연타, 화음 맡은 사람이 직전에 부른 뒤(초)
let bad=0;const rows=[],f=x=>+x.toFixed(2);
for(const s of SONGS){
  const B=60/s.bpm[1],no=(n,m)=>{bad++;console.log(`BAD ${s.title} ${n?n.beat+'박 '+(n.w||''):''}: ${m}`)},N=s.notes,at=[...new Set(N.map(n=>n.beat))];
  if(Math.abs(s.total-s.ch.length)>.01)no(0,`박 합 ${s.total} ≠ 코드 합 ${s.ch.length}`);
  const who=s.who.split(/[| ]/).map(x=>N.find(n=>n.m===midi(x))),W=N.map(n=>n.lane);if(s.own.length!==7||W.includes(-1)||who.includes(undefined))no(0,'who에 빠지거나 남는 음');
  if(N.some(a=>N.some(b=>a.m<b.m&&a.lane>b.lane)))no(0,'왼쪽이 더 높음');
  s.ch.forEach(c=>{if(CH[c]?.length!==4)no(0,'모르는 코드 '+c)});
  let same=9,duo=0,pre=9;const last={};
  N.forEach((n,i)=>{
    if(!has.has(n.m))no(n,'샘플 없는 음 '+n.m);if(!(n.d>0))no(n,'길이');
    if(last[n.lane]!==undefined){const g=(n.beat-last[n.lane])*B;same=Math.min(same,g);if(g<LANE)no(n,`같은 사람 ${f(g)}초`);if(N[i-1]?.duo&&g<PART)no(n,`화음 맡은 사람이 ${f(g)}초 전에 불렀음`)}
    last[n.lane]=n.beat;
    if(n.duo){const h=N[i+1],k=at.indexOf(n.beat),g=Math.min(k?n.beat-at[k-1]:9,(at[k+1]??99)-n.beat)*B,v=Math.abs(n.m-h.m);duo++;pre=Math.min(pre,g);
      if(h.beat!==n.beat)no(n,'짝 없음');if(Math.abs(n.lane-h.lane)<2)no(n,'옆 사람과 화음');if(v<3||v>9)no(n,v+'반음 화음');if(g<GAP)no(n,`화음 앞뒤 ${f(g)}초`);
      if(!CH[s.ch[Math.floor(n.beat)]]?.some(x=>x%12===h.m%12))no(n,'화음 음이 코드 밖 '+s.ch[Math.floor(n.beat)])}
  });
  const g=at.slice(1).map((b,i)=>(b-at[i])*B);
  let peak=0;at.forEach(b=>peak=Math.max(peak,at.filter(x=>x>=b&&(x-b)*B<2).length));
  rows.push({곡:s.title.slice(0,22),빠르기:s.bpm[1],길이:Math.round(s.total*B),음:N.length,화음:duo,최소간격:f(Math.min(...g)),'.2초미만':g.filter(x=>x<.2).length,'.3초미만':g.filter(x=>x<.3).length,'2초최대':peak,같은사람:f(same),'판정겹침':at.length&&N.filter((n,i)=>N.slice(i+1).some(m=>m.lane===n.lane&&(m.beat-n.beat)*B<2*OK)).length,화음여유:f(pre)});
}
console.table(rows);console.log(bad?bad+'개 문제':'OK');process.exit(bad?1:0);
