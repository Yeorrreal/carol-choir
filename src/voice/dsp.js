const fs=require('fs');
exports.SR=44100;
exports.read=f=>{const b=fs.readFileSync(f);let p=12;while(b.toString('latin1',p,p+4)!=='data')p+=8+b.readUInt32LE(p+4);const n=Math.min(b.readUInt32LE(p+4),b.length-p-8)>>1,x=new Float64Array(n);for(let i=0;i<n;i++)x[i]=b.readInt16LE(p+8+2*i)/32768;return x};
exports.write=(f,x)=>{const b=Buffer.alloc(44+x.length*2);b.write('RIFF',0);b.writeUInt32LE(36+x.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(44100,24);b.writeUInt32LE(88200,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(x.length*2,40);x.forEach((v,i)=>b.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(v*32767))),44+2*i));fs.writeFileSync(f,b)};
exports.f0=(x,c,lo=70,hi=600,N=1400)=>{const a=c-N/2|0;if(a<0||a+N+700>x.length)return[0,0];let best=0,bl=0;const r=[];const l0=Math.floor(44100/hi),l1=Math.ceil(44100/lo);
 for(let l=l0;l<=l1;l++){let s=0,e=1e-9,f=1e-9;for(let i=0;i<N;i+=2){const u=x[a+i],v=x[a+i+l]||0;s+=u*v;e+=u*u;f+=v*v}r[l]=s/Math.sqrt(e*f);if(r[l]>best)best=r[l]}
 for(let l=l0+1;l<l1;l++)if(r[l]>best*.93&&r[l]>=r[l-1]&&r[l]>=r[l+1]){const d=(r[l-1]-r[l+1])/(2*(r[l-1]-2*r[l]+r[l+1])||1);bl=l+d;break}
 return[bl?44100/bl:0,best]};
// LPC 포먼트 (11025Hz로 낮춰서)
exports.formants=(x,c,N=2400)=>{const y=[];for(let i=c-N/2|0;i<c+N/2;i+=4){let s=0;for(let k=-6;k<=6;k++)s+=(x[i+k]||0)*(1+Math.cos(Math.PI*k/7))/7;y.push(s)}
 const z=y.map((v,i)=>(v-.95*(y[i-1]||0))*(.54-.46*Math.cos(2*Math.PI*i/(y.length-1))));const P=12,R=[];for(let l=0;l<=P;l++){R[l]=0;for(let i=l;i<z.length;i++)R[l]+=z[i]*z[i-l]}
 R[0]*=1.0001;let a=[1],E=R[0];for(let i=1;i<=P;i++){let k=0;for(let j=0;j<i;j++)k-=a[j]*R[i-j];k/=E;const b=a.slice();b[i]=0;for(let j=1;j<=i;j++)b[j]=(a[j]||0)+k*(a[i-j]||0);a=b;E*=1-k*k}
 const m=[],o=[];for(let f=0;f<5000;f+=20){let re=0,im=0;a.forEach((v,i)=>{const w=2*Math.PI*f*i/11025;re+=v*Math.cos(w);im-=v*Math.sin(w)});m.push(-10*Math.log10(re*re+im*im))}
 for(let i=1;i<m.length-1;i++)if(m[i]>m[i-1]&&m[i]>=m[i+1])o.push(i*20);return o.slice(0,4)};
