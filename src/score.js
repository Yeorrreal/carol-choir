const PC={c:0,d:2,e:4,f:5,g:7,a:9,b:11},hz=m=>440*2**((m-69)/12),num=x=>x.includes('/')?x.split('/').reduce((a,b)=>a/b):+x;
const midi=s=>12*(+s.slice(-1)+1)+PC[s[0]]+(s[1]==='#'?1:0);
// 코드: 오르골 반주용 음(첫 음이 베이스, 위로 세 음). C/G = 솔을 베이스로 둔 도화음
const CH={C:[48,64,67,72],'C/E':[52,64,67,72],'C/G':[55,64,67,72],C7:[48,64,70,72],F:[53,65,69,72],G:[55,62,67,71],G7:[55,62,65,71],'G7/F':[53,62,67,71],'G/D':[50,62,67,71],
  D:[50,62,66,69],D7:[50,60,66,69],Dm:[50,65,69,74],A:[45,61,64,69],Am:[45,64,69,72],Em:[52,64,67,71],B:[47,63,66,69]};
/* 곡 → 음표. 음+음으로 적힌 자리는 두 명이 같이 부른다: 멜로디(duo) 바로 뒤에 화음 음표가 온다 */
for(const s of SONGS){
  s.ch=s.chords.split(' ').flatMap(c=>{const[n,k]=c.split('*');return Array(+(k||1)).fill(n)});s.notes=[];let t=0;
  const who=s.who.split('|').map(x=>x.split(' ').map(midi)),laneOf=m=>who.findIndex(x=>x.includes(m));
  s.lines.forEach((l,line)=>l.split(' ').forEach(k=>{const[p,du,w]=k.split(':'),d=num(du);
    if(p!=='r'){const[m,h]=p.split('+').map(midi);
      s.notes.push({m,lane:laneOf(m),beat:t,d,w,line,duo:!!h});
      if(h)s.notes.push({m:h,lane:laneOf(h),beat:t,d,line})}
    t=Math.round((t+d)*12)/12})); // 셋잇단이 쌓여도 어긋나지 않게
  s.total=t;
  // 한 사람이 맡은 음 중 가장 자주 부르는 음: 엉뚱하게 눌렀을 때 내는 소리
  const k=m=>s.notes.filter(n=>n.m===m).length;s.own=who.map(x=>x.reduce((a,b)=>k(b)>k(a)?b:a))}
