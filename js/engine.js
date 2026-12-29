/* BERSERK image engine. Pure functions, no DOM: runs in a page, a worker and node.
   Image = {w,h,c,d:Float32Array}, values 0..255. Every FX is fx(I,p,S); S scales pixel sizes (S=1 at 671px wide). */
function ENGINE(){
'use strict';
const F32=Float32Array;
const cl=(v,a=0,b=255)=>v<a?a:v>b?b:v;
const mk=(w,h,c=1)=>({w,h,c,d:new F32(w*h*c)});
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=r=>{let u=0;while(u<1e-9)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185307*r())};
const hell=v=>{v=cl(v,0,1);return v<.33?[v/.33*140,0,v/.33*8]:v<.66?[140+(v-.33)/.33*115,(v-.33)/.33*60,8]:[255,60+(v-.66)/.34*190,8+(v-.66)/.34*212]};

function gray(I){if(I.c===1)return I;const o=mk(I.w,I.h),d=I.d;for(let i=0,j=0;i<o.d.length;i++,j+=3)o.d[i]=.299*d[j]+.587*d[j+1]+.114*d[j+2];return o}
function split(I){const r=[mk(I.w,I.h),mk(I.w,I.h),mk(I.w,I.h)];for(let i=0,j=0;i<r[0].d.length;i++)for(let k=0;k<3;k++)r[k].d[i]=I.d[j++];return r}
function join(r,g,b){const o=mk(r.w,r.h,3);for(let i=0,j=0;i<r.d.length;i++){o.d[j++]=r.d[i];o.d[j++]=g.d[i];o.d[j++]=b.d[i]}return o}
const rgb=I=>I.c===3?I:join(I,I,I);
const each=(I,f)=>I.c===1?f(I):join(...split(I).map(f));
function pt(I,f){const o=mk(I.w,I.h,I.c);for(let i=0;i<o.d.length;i++)o.d[i]=f(I.d[i],i);return o}
const mix2=(a,b,f)=>{const o=mk(a.w,a.h,a.c);for(let i=0;i<o.d.length;i++)o.d[i]=f(a.d[i],b.d[i]);return o};
function px3(I,f){const J=rgb(I),o=mk(I.w,I.h,3);for(let j=0;j<o.d.length;j+=3){const v=f(J.d[j],J.d[j+1],J.d[j+2],j/3);o.d[j]=v[0];o.d[j+1]=v[1];o.d[j+2]=v[2]}return o}
function strips(a){const{w,h}=a[0],n=a.length,b=a.map(rgb),o=mk(w,h,3),sm=Math.max(1,w/671|0);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=Math.min(n-1,x*n/w|0),j=(y*w+x)*3,e=x-Math.floor(k*w/n);for(let q=0;q<3;q++)o.d[j+q]=k>0&&e<sm?0:b[k].d[j+q]}return o}
function hist(I){const g=gray(I).d,H=new F32(256);for(let i=0;i<g.length;i++)H[cl(g[i]+.5|0)]++;for(let i=0;i<256;i++)H[i]/=g.length;return H}
function cdf(H){const C=new F32(256);let s=0;for(let i=0;i<256;i++)C[i]=s+=H[i];return C}
/* remap intensity through a LUT, keep colour ratio */
function lutI(I,L){if(I.c===1)return pt(I,v=>L[cl(v+.5|0)]);return px3(I,(r,g,b)=>{const y=.299*r+.587*g+.114*b,s=L[cl(y+.5|0)];if(y<2)return[s,s,s];const k=s/y;return[cl(r*k),cl(g*k),cl(b*k)]})}
function pct(G,q){const H=new Uint32Array(2048);let lo=1e9,hi=-1e9;for(const v of G.d){if(v<lo)lo=v;if(v>hi)hi=v}const s=2047/((hi-lo)||1);for(const v of G.d)H[(v-lo)*s|0]++;let a=0,t=q*G.d.length;for(let i=0;i<2048;i++){a+=H[i];if(a>=t)return lo+i/s}return hi}
function norm(G,a=.005,b=.995){const l=pct(G,a),h=pct(G,b),k=255/((h-l)||1);return pt(G,v=>cl((v-l)*k))}
function dim(I,k){return pt(rgb(I),v=>v*k)}

/* ---- neighbourhood ---- */
function conv(G,K){const{w,h}=G,m=K.length,n=K[0].length,ry=m>>1,rx=n>>1,o=mk(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let j=0;j<m;j++){const yy=cl(y+j-ry,0,h-1)*w;for(let i=0;i<n;i++){const k=K[j][i];if(k)s+=k*G.d[yy+cl(x+i-rx,0,w-1)]}}o.d[y*w+x]=s}return o}
function sep(G,k){const{w,h}=G,r=k.length>>1,t=mk(w,h),o=mk(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=k[i+r]*G.d[y*w+cl(x+i,0,w-1)];t.d[y*w+x]=s}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=k[i+r]*t.d[cl(y+i,0,h-1)*w+x];o.d[y*w+x]=s}return o}
function blur(G,s){if(s<.2)return G;const r=Math.ceil(s*3),k=[];let t=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);t+=v}return sep(G,k.map(v=>v/t))}
function box(G,r){const{w,h}=G,t=mk(w,h),o=mk(w,h),n=2*r+1;
 for(let y=0;y<h;y++){let s=0;for(let i=-r;i<=r;i++)s+=G.d[y*w+cl(i,0,w-1)];for(let x=0;x<w;x++){t.d[y*w+x]=s/n;s+=G.d[y*w+cl(x+r+1,0,w-1)]-G.d[y*w+cl(x-r,0,w-1)]}}
 for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=t.d[cl(i,0,h-1)*w+x];for(let y=0;y<h;y++){o.d[y*w+x]=s/n;s+=t.d[cl(y+r+1,0,h-1)*w+x]-t.d[cl(y-r,0,h-1)*w+x]}}return o}
/* sliding window histogram (Huang) */
function winH(G,r,f){const{w,h}=G,q=new Uint8Array(w*h),o=mk(w,h),H=new Int32Array(256),n=(2*r+1)**2;for(let i=0;i<q.length;i++)q[i]=cl(G.d[i]+.5);
 for(let y=0;y<h;y++){H.fill(0);for(let j=-r;j<=r;j++){const a=cl(y+j,0,h-1)*w;for(let i=-r;i<=r;i++)H[q[a+cl(i,0,w-1)]]++}
  for(let x=0;x<w;x++){if(x)for(let j=-r;j<=r;j++){const a=cl(y+j,0,h-1)*w;H[q[a+cl(x-r-1,0,w-1)]]--;H[q[a+cl(x+r,0,w-1)]]++}o.d[y*w+x]=f(H,n,q[y*w+x])}}return o}
const RK={med:(H,n)=>{let s=0,k=0;const t=(n+1)/2;while((s+=H[k])<t)k++;return k},min:H=>{let k=0;while(!H[k])k++;return k},max:H=>{let k=255;while(!H[k])k--;return k},
 mid:H=>(RK.min(H)+RK.max(H))/2,alpha:d=>(H,n)=>{const a=d/2;let s=0,t=0,c=0;for(let k=0;k<256;k++){if(!H[k])continue;const lo=Math.max(s,a),hi=Math.min(s+H[k],n-a);if(hi>lo){t+=(hi-lo)*k;c+=hi-lo}s+=H[k]}return c?t/c:RK.med(H,n)}};
const SOB=[[[-1,0,1],[-2,0,2],[-1,0,1]],[[-1,-2,-1],[0,0,0],[1,2,1]]],PRE=[[[-1,0,1],[-1,0,1],[-1,0,1]],[[-1,-1,-1],[0,0,0],[1,1,1]]],ROB=[[[0,0,0],[0,-1,0],[0,0,1]],[[0,0,0],[0,0,-1],[0,1,0]]];
const grad=(G,o=0)=>[SOB,PRE,ROB][o].map(k=>conv(G,k));
const mag=(x,y)=>mix2(x,y,(a,b)=>Math.hypot(a,b));
const LAP4=[[0,1,0],[1,-4,1],[0,1,0]],LAP8=[[1,1,1],[1,-8,1],[1,1,1]];
function resize(I,W,H,m=1){const{w,h,c}=I,o=mk(W,H,c),cub=t=>{t=Math.abs(t);return t<1?1.5*t*t*t-2.5*t*t+1:t<2?-.5*t*t*t+2.5*t*t-4*t+2:0};
 for(let y=0;y<H;y++){const fy=(y+.5)*h/H-.5;for(let x=0;x<W;x++){const fx=(x+.5)*w/W-.5;
  for(let k=0;k<c;k++){let v=0;if(m===0)v=I.d[(cl(Math.round(fy),0,h-1)*w+cl(Math.round(fx),0,w-1))*c+k];
   else{const x0=Math.floor(fx),y0=Math.floor(fy),R=m===1?[0,1]:[-1,0,1,2];
    for(const j of R){const wy=m===1?(j?fy-y0:1-fy+y0):cub(fy-y0-j);if(!wy)continue;const yy=cl(y0+j,0,h-1)*w;for(const i of R){const wx=m===1?(i?fx-x0:1-fx+x0):cub(fx-x0-i);v+=wx*wy*I.d[(yy+cl(x0+i,0,w-1))*c+k]}}if(m===2)v=cl(v)}
   o.d[(y*W+x)*c+k]=v}}}return o}
/* area-average downsample */
function shrink(I,f){const W=Math.max(1,Math.round(I.w/f)),H=Math.max(1,Math.round(I.h/f)),o=mk(W,H,I.c),n=new F32(W*H);
 for(let y=0;y<I.h;y++){const Y=Math.min(H-1,y*H/I.h|0);for(let x=0;x<I.w;x++){const a=Y*W+Math.min(W-1,x*W/I.w|0);n[a]++;for(let k=0;k<I.c;k++)o.d[a*I.c+k]+=I.d[(y*I.w+x)*I.c+k]}}
 for(let a=0;a<n.length;a++)for(let k=0;k<I.c;k++)o.d[a*I.c+k]/=n[a]||1;return o}

/* ---- frequency ---- */
const np2=n=>{let p=1;while(p<n)p*=2;return p};const TW={};
function tw(n){if(TW[n])return TW[n];const c=new Float64Array(n/2),s=new Float64Array(n/2),r=new Uint32Array(n),b=Math.log2(n);for(let i=0;i<n/2;i++){c[i]=Math.cos(2*Math.PI*i/n);s[i]=Math.sin(2*Math.PI*i/n)}for(let i=0;i<n;i++){let x=i,y=0;for(let k=0;k<b;k++){y=y<<1|x&1;x>>=1}r[i]=y}return TW[n]={c,s,r}}
function fft1(re,im,n,inv){const{c,s,r}=tw(n);for(let i=0;i<n;i++){const j=r[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let L=2;L<=n;L*=2){const h=L/2,st=n/L;for(let i=0;i<n;i+=L)for(let k=0;k<h;k++){const C=c[k*st],Z=inv?s[k*st]:-s[k*st],a=i+k,b=a+h,x=re[b]*C-im[b]*Z,y=re[b]*Z+im[b]*C;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}
 if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
function fft2(re,im,P,Q,inv){for(let y=0;y<Q;y++)fft1(re.subarray(y*P,y*P+P),im.subarray(y*P,y*P+P),P,inv);const a=new F32(Q),b=new F32(Q);for(let x=0;x<P;x++){for(let y=0;y<Q;y++){a[y]=re[y*P+x];b[y]=im[y*P+x]}fft1(a,b,Q,inv);for(let y=0;y<Q;y++){re[y*P+x]=a[y];im[y*P+x]=b[y]}}}
/* filter with a real, symmetric H(D); D in cycles per image width. Mirror padded, two real channels per complex FFT. */
function freq(I,H){const{w,h,c}=I,P=np2(w),Q=np2(h),o=mk(w,h,c),M=new F32(P*Q),mx=x=>{if(x>=w)x=x<(w+P)/2?2*w-1-x:P-1-x;return cl(x,0,w-1)},my=y=>{if(y>=h)y=y<(h+Q)/2?2*h-1-y:Q-1-y;return cl(y,0,h-1)};
 for(let v=0;v<Q;v++)for(let u=0;u<P;u++)M[v*P+u]=H(Math.hypot((u<P/2?u:u-P)*w/P,(v<Q/2?v:v-Q)*w/Q));
 for(const[a,b]of c===3?[[0,1],[2,-1]]:[[0,-1]]){const re=new F32(P*Q),im=new F32(P*Q);
  for(let y=0;y<Q;y++)for(let x=0;x<P;x++){const j=(my(y)*w+mx(x))*c;re[y*P+x]=I.d[j+a];if(b>=0)im[y*P+x]=I.d[j+b]}
  fft2(re,im,P,Q);for(let i=0;i<re.length;i++){re[i]*=M[i];im[i]*=M[i]}fft2(re,im,P,Q,1);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*c;o.d[j+a]=re[y*P+x];if(b>=0)o.d[j+b]=im[y*P+x]}}return o}
function spec(I){const G=gray(I),P=np2(G.w)/2,Q=np2(G.h)/2,g=resize(G,P,Q,1),re=F32.from(g.d),im=new F32(P*Q);fft2(re,im,P,Q);return{re,im,P,Q}}
const LP=(type,D0,n)=>type===0?D=>D<=D0?1:0:type===1?D=>1/(1+(D/D0)**(2*n)):D=>Math.exp(-D*D/(2*D0*D0));
const HP=(type,D0,n)=>{const f=LP(type,D0,n);return D=>1-f(D)};

/* ---- colour ---- */
function toHSI(r,g,b){const s=r+g+b,m=Math.min(r,g,b),I=s/3,S=s?1-3*m/s:0,n=.5*(2*r-g-b),d=Math.sqrt((r-g)**2+(r-b)*(g-b));let H=d?Math.acos(cl(n/d,-1,1))*180/Math.PI:0;if(b>g)H=360-H;return[H,S,I]}
function fromHSI(H,S,I){H=((H%360)+360)%360;const f=h=>{const a=I*(1-S),b=I*(1+S*Math.cos(h*Math.PI/180)/Math.cos((60-h)*Math.PI/180));return[a,b,3*I-a-b]};if(H<120){const[b,r,g]=f(H);return[cl(r),cl(g),cl(b)]}if(H<240){const[r,g,b]=f(H-120);return[cl(r),cl(g),cl(b)]}const[g,b,r]=f(H-240);return[cl(r),cl(g),cl(b)]}

/* ---- binary ---- */
const bin=(I,T)=>{const g=gray(I),o=new Uint8Array(g.d.length);for(let i=0;i<o.length;i++)o[i]=g.d[i]>T?1:0;return o};
const bimg=(b,w,h)=>{const o=mk(w,h);for(let i=0;i<b.length;i++)o.d[i]=b[i]?255:0;return o};
function SE(n,sh){const r=n>>1,o=[];for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(sh===0||(sh===1?(!x||!y):x*x+y*y<=r*r+.5))o.push([x,y]);return o}
function morph(b,w,h,se,er){const o=new Uint8Array(b.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=er?1:0;for(const[i,j]of se){const a=x+i,c=y+j;if(a<0||c<0||a>=w||c>=h)continue;const q=b[c*w+a];if(er){if(!q){v=0;break}}else if(q){v=1;break}}o[y*w+x]=v}return o}
function label(b,w,h,cn=8){const L=new Int32Array(w*h),pr=[0],fd=x=>{while(pr[x]!==x)x=pr[x]=pr[pr[x]];return x},N=cn===8?[[-1,0],[0,-1],[-1,-1],[1,-1]]:[[-1,0],[0,-1]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!b[i])continue;let m=0;for(const[a,c]of N){const X=x+a,Y=y+c;if(X<0||Y<0||X>=w)continue;const l=L[Y*w+X];if(!l)continue;const r=fd(l);if(!m)m=r;else if(r!==m){if(r<m){pr[m]=r;m=r}else pr[r]=m}}if(!m){m=pr.length;pr.push(m)}L[i]=m}
 const id={},st=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!L[i])continue;const r=fd(L[i]);let k=id[r];if(!k){k=id[r]=st.length+1;st.push({id:k,a:0,x0:x,x1:x,y0:y,y1:y,sx:0,sy:0})}L[i]=k;const s=st[k-1];s.a++;s.sx+=x;s.sy+=y;if(x<s.x0)s.x0=x;if(x>s.x1)s.x1=x;if(y>s.y1)s.y1=y}return{L,st}}
function hull(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const X=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),H=[];for(const s of[P,[...P].reverse()]){const k=H.length;for(const p of s){while(H.length>=k+2&&X(H[H.length-2],H[H.length-1],p)<=0)H.pop();H.push(p)}H.pop()}return H}

/* ---- drawing ---- */
function dot(o,x,y,c,r=0){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=Math.round(x)+i,Y=Math.round(y)+j;if(X>=0&&Y>=0&&X<o.w&&Y<o.h){const a=(Y*o.w+X)*3;o.d[a]=c[0];o.d[a+1]=c[1];o.d[a+2]=c[2]}}}
function line(o,x0,y0,x1,y1,c,r=0){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1));for(let i=0;i<=n;i++)dot(o,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c,r)}
function ring(o,x,y,R,c,r=0){const n=Math.ceil(R*7)+8;for(let i=0;i<n;i++)dot(o,x+R*Math.cos(i/n*6.2832),y+R*Math.sin(i/n*6.2832),c,r)}
const WHT=[255,250,242],RED=[235,12,24],ORG=[255,120,20];

/* ---- detectors ---- */
function canny(G,s,lo,hi){const{w,h}=G,g=blur(G,s),[gx,gy]=grad(g),m=mag(gx,gy),n=new F32(w*h);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,an=Math.atan2(gy.d[i],gx.d[i])*180/Math.PI,a=Math.abs(an);let d;if(a<22.5||a>157.5)d=1;else if(a>67.5&&a<112.5)d=w;else d=(an>0&&an<90)||an<-90?w+1:w-1;if(m.d[i]>=m.d[i+d]&&m.d[i]>=m.d[i-d])n[i]=m.d[i]}
 const o=new Uint8Array(w*h),st=[];for(let i=0;i<n.length;i++)if(n[i]>=hi&&!o[i]){o[i]=1;st.push(i);while(st.length){const k=st.pop(),x=k%w;for(let j=-1;j<=1;j++)for(let q=-1;q<=1;q++){const t=k+j*w+q;if(t>=0&&t<o.length&&x+q>=0&&x+q<w&&!o[t]&&n[t]>=lo){o[t]=1;st.push(t)}}}}return o}
function otsu(H){let m=0;for(let i=0;i<256;i++)m+=i*H[i];let w=0,s=0,b=-1,T=0;const V=new F32(256);for(let t=0;t<256;t++){w+=H[t];s+=t*H[t];if(w>0&&w<1){const v=(m*w-s)**2/(w*(1-w));V[t]=v;if(v>b){b=v;T=t}}}return{T,V,v:b}}
function iterT(H,T0){let T=T0;const tr=[T];for(let k=0;k<60;k++){let a=0,b=0,n=0,m=0;for(let i=0;i<256;i++)if(i>T){a+=i*H[i];n+=H[i]}else{b+=i*H[i];m+=H[i]}const N=((n?a/n:T)+(m?b/m:T))/2;tr.push(N);if(Math.abs(N-T)<.01)break;T=N}return tr}
function huff(p){let q=p.map((v,i)=>({v,s:[i]})).filter(o=>o.v>0);const c=p.map(()=>'');if(q.length===1)c[q[0].s[0]]='0';while(q.length>1){q.sort((a,b)=>b.v-a.v);const b=q.pop(),a=q.pop();a.s.forEach(i=>c[i]='0'+c[i]);b.s.forEach(i=>c[i]='1'+c[i]);q.push({v:a.v+b.v,s:[...a.s,...b.s]})}return c}
function addNoise(I,t,a,seed=666){const r=rngOf(seed),ray=()=>Math.sqrt(-2*Math.log(1-r()*.99999)),ex=()=>-Math.log(1-r()*.99999);
 if(t===5)return px3(I,(x,y,z)=>{const u=r(),p=a/200;return u<p?[0,0,0]:u>1-p?[255,255,255]:[x,y,z]});
 if(t===6)return px3(I,(x,y,z,i)=>{const X=i%I.w,Y=i/I.w|0,n=a*Math.sin(2*Math.PI*(X*30+Y*18)/I.w);return[cl(x+n),cl(y+n),cl(z+n)]});
 return px3(I,(x,y,z)=>{const n=t===0?a*gauss(r):t===1?a*(ray()-1.25)*1.5:t===2?a*(ex()+ex()+ex()-3)*.6:t===3?a*(ex()-1):a*1.73*(2*r()-1);return[cl(x+n),cl(y+n),cl(z+n)]})}
function mse(a,b){let s=0;const x=rgb(a),y=rgb(b);for(let i=0;i<x.d.length;i++)s+=(x.d[i]-cl(y.d[i]))**2;return s/x.d.length}

/* Dinic max-flow on an undirected grid with terminals */
function mincut(w,h,src,snk,wt){const N=w*h+2,S=N-2,T=N-1,hd=new Int32Array(N).fill(-1),M=w*h*8+8,to=new Int32Array(M),nx=new Int32Array(M),cp=new F32(M);let e=0;
 const ad=(a,b,c,d)=>{to[e]=b;cp[e]=c;nx[e]=hd[a];hd[a]=e++;to[e]=a;cp[e]=d;nx[e]=hd[b];hd[b]=e++};
 for(let i=0;i<w*h;i++){const k=Math.min(src[i],snk[i]);if(src[i]>k)ad(S,i,src[i]-k,0);else if(snk[i]>k)ad(i,T,snk[i]-k,0);const x=i%w;if(x<w-1){const c=wt(i,i+1);ad(i,i+1,c,c)}if(i+w<w*h){const c=wt(i,i+w);ad(i,i+w,c,c)}}
 const lv=new Int32Array(N),it=new Int32Array(N),q=new Int32Array(N),pe=new Int32Array(N);let flow=0;
 for(let ph=0;ph<400;ph++){lv.fill(-1);lv[S]=0;let a=0,b=0;q[b++]=S;while(a<b){const u=q[a++];for(let k=hd[u];k>=0;k=nx[k])if(cp[k]>1e-3&&lv[to[k]]<0){lv[to[k]]=lv[u]+1;q[b++]=to[k]}}if(lv[T]<0)break;it.set(hd);
  for(;;){let u=S,d=0,ok=0;for(;;){if(u===T){ok=1;break}let k=it[u];while(k>=0&&!(cp[k]>1e-3&&lv[to[k]]===lv[u]+1))k=nx[k];it[u]=k;if(k>=0){pe[d++]=k;u=to[k]}else{if(!d)break;lv[u]=-1;const z=pe[--d];u=to[z^1];it[u]=nx[it[u]]}}
   if(!ok)break;let f=1e9;for(let i=0;i<d;i++)f=Math.min(f,cp[pe[i]]);for(let i=0;i<d;i++){cp[pe[i]]-=f;cp[pe[i]^1]+=f}flow+=f}}
 const o=new Uint8Array(w*h);for(let i=0;i<w*h;i++)o[i]=lv[i]>=0?1:0;return{o,flow}}

const FX={
raw:I=>I,
/* ===== UNIT I ===== */
formation(I,p){const{w,h}=I;return px3(I,(r,g,b,i)=>{const x=(i%w)/w-p.c[0],y=((i/w|0)/h-p.c[1])*h/w,k=p.amb+(1.5-p.amb)*Math.exp(-(x*x+y*y)/(2*p.sg*p.sg));return[cl(r*k),cl(g*k),cl(b*k)]})},
perception(I,p){const{w,h}=I,g=gray(I),n=p.n,o=mk(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=x*n/w|0,st=n>1?b/(n-1):0;let v=(1-p.mix)*g.d[y*w+x]*(.35+1.1*st)+p.mix*(20+st*215);if(p.sq){const cx=(b+.5)*w/n,s=Math.min(w/n*.22,h*.12);if(Math.abs(x-cx)<s&&Math.abs(y-h*.5)<s)v=118}o.d[y*w+x]=cl(v)}return o},
sampling(I,p,S){const f=Math.max(1,p.f*S),W=Math.max(2,Math.round(I.w/f)),H=Math.max(2,Math.round(I.h/f));return resize(p.aa?shrink(I,f):resize(I,W,H,0),I.w,I.h,0)},
quant(I,p){const L=2**p.k;return pt(p.g?gray(I):I,v=>Math.min(L-1,Math.floor(v/256*L))*255/(L-1))},
interp(I,p,S){const s=resize(I,Math.max(2,I.w/(p.f*S)|0),Math.max(2,I.h/(p.f*S)|0),1),f=m=>resize(s,I.w,I.h,m);return p.m<3?f(p.m):strips([f(0),f(1),f(2)])},
types(I,p){const g=gray(I),b=pt(g,v=>v>p.T?255:0);return[strips([b,g,I]),b,g,I][p.m]},
dist(I,p,S){const{w,h}=I,g=gray(I),cx=p.c[0]*w,cy=p.c[1]*h;return px3(I,(r,q,b,i)=>{const x=Math.abs(i%w-cx),y=Math.abs((i/w|0)-cy),d=p.m===0?x+y:p.m===1?Math.max(x,y):Math.hypot(x,y),k=Math.floor(d/(p.b*S)),v=g.d[i];return d<p.b*S*.5?RED:k&1?[cl(v*1.5+38),v*.16,v*.16]:[v*.7,v*.7,v*.7]})},
connect(I,p,S){const{w,h}=I,b=bin(blur(gray(I),.8*S),p.T),{L,st}=label(b,w,h,p.cn?8:4),g=gray(I),r=rngOf(13),col=st.map(s=>{const k=r(),a=r();return s.a<p.mn*S*S?null:s.a>w*h*.12?[232,226,214]:k<.5?[150+a*105,a*25,a*30]:k<.8?[255,90+a*90,10]:[190+a*60,180+a*50,165+a*50]});const o=px3(I,(x,y,z,i)=>{const c=L[i]&&col[L[i]-1];const v=g.d[i];if(!c)return[v*.3,v*.26,v*.28];const q=.45+v/255*.6;return[cl(c[0]*q),cl(c[1]*q),cl(c[2]*q)]});o.info={components:col.filter(Boolean).length,connectivity:p.cn?8:4};return o},
rgbc(I,p){const k=p.m,f=n=>px3(I,(r,g,b)=>n===0?[r,0,0]:n===1?[0,Math.min(255,g*1.6),0]:[0,0,Math.min(255,b*1.8)]);return k===0?strips([f(0),f(1),f(2)]):k<4?f(k-1):px3(I,(r,g,b)=>[cl(r*p.r),cl(g*p.g),cl(b*p.b)])},
cmyk(I,p){const f=n=>px3(I,(r,g,b)=>{let c=255-r,m=255-g,y=255-b,k=Math.min(c,m,y);if(n===4){c-=k;m-=k;y-=k;c+=k*.85;m+=k*.85;y+=k*.85}return n===0?[255-c,255,255]:n===1?[255,255-m,255]:n===2?[255,255,255-y]:n===3?[255-k,255-k,255-k]:[255-cl(c*p.i),255-cl(m*p.i),255-cl(y*p.i)]});return p.m===0?strips([0,1,2,3].map(f)):f(p.m-1)},
hsi(I,p){const f=n=>px3(I,(r,g,b)=>{let[H,S,V]=toHSI(r,g,b);H+=p.dh;S=cl(S*p.ks,0,1);V=cl(V*p.ki);
 if(n===0){const[a,c,d]=fromHSI(H,1,85),k=cl((S-.03)/.12,0,1)*cl(V/14,0,1);return[38+(a-38)*k,38+(c-38)*k,38+(d-38)*k]} /* hue as pure colour; gray where hue is undefined */
 if(n===1)return[S*255,S*255,S*255];if(n===2)return[V,V,V];return fromHSI(H,S,V)});return p.m===0?f(3):p.m===1?strips([f(0),f(1),f(2)]):f(p.m-2)},
pseudo(I,p){const P=[v=>hell(v),v=>[255*cl(1.5-Math.abs(4*v-3),0,1),255*cl(1.5-Math.abs(4*v-2),0,1),255*cl(1.5-Math.abs(4*v-1),0,1)],v=>[v*255,v*v*230,30+190*Math.sin(v*3.14)]][p.pal],g=gray(I);return px3(I,(r,q,b,i)=>{const k=Math.min(p.n-1,Math.floor(g.d[i]/256*p.n));return P(p.n>1?k/(p.n-1):0)})},
i2c(I,p){const g=gray(I),f=(v,a)=>255*Math.abs(Math.sin(Math.PI*p.f*v/255+a));return px3(I,(r,q,b,i)=>{const v=g.d[i];return[f(v,0),f(v,p.ph),f(v,2*p.ph)]})},
colorop(I,p){if(p.m===0)return px3(I,(r,g,b)=>[255-r,255-g,255-b]);const T=[[150,20,32],[215,185,205],[52,46,74]][p.t];return px3(I,(r,g,b)=>Math.abs(r-T[0])>p.W/2||Math.abs(g-T[1])>p.W/2||Math.abs(b-T[2])>p.W/2?[58,56,58]:[cl(r*1.25),g,b])},
colorsmooth(I,p,S){const s=p.s*S,op=G=>{const b=blur(G,s);return p.op===0?b:mix2(G,b,(x,y)=>cl(x+p.k*(x-y)))};if(p.m===0)return each(I,op);const V=op(px1(I));return px3(I,(r,q,b,i)=>{const[H,Z]=toHSI(r,q,b);return fromHSI(H,Z,cl(V.d[i]))})},
/* ===== UNIT II : point ===== */
negative(I,p){return pt(p.m?I:gray(I),v=>255-v)},
log(I,p){return pt(p.m?gray(I):I,v=>cl(p.c*Math.log(1+v)))},
gamma(I,p){return pt(I,v=>cl(255*p.c*Math.pow(v/255,p.g)))},
stretch(I,p){const a=Math.min(p.r1,p.r2),b=Math.max(p.r1,p.r2),f=v=>v<=a?(a?p.s1*v/a:p.s1):v<=b?p.s1+(p.s2-p.s1)*(v-a)/((b-a)||1):p.s2+(255-p.s2)*(v-b)/((255-b)||1);return pt(p.m?gray(I):I,v=>cl(f(v)))},
slice(I,p){const g=gray(I);return px3(I,(r,q,b,i)=>{const v=g.d[i],on=v>=p.A&&v<=p.B;return on?[255,236,220]:p.m?[r*.75,q*.5,b*.5]:[8,2,4]})},
bitplane(I,p){const g=gray(I),b=k=>pt(g,v=>(v|0)>>k&1?255:0);return p.m===0?b(p.b):p.m===1?strips([7,6,5,4,3,2,1,0].map(b)):pt(g,v=>(v|0)&(0xFF<<p.b&0xFF))},
histeq(I,p){const C=cdf(hist(I)),a=p.a;return lutI(I,C.map((v,i)=>a*v*255+(1-a)*i))},
histmatch(I,p){const t=new F32(256);let s=0;for(let i=0;i<256;i++)s+=t[i]=p.w*Math.exp(-((i-p.m1)**2)/(2*p.s1**2))/p.s1+(1-p.w)*Math.exp(-((i-p.m2)**2)/(2*p.s2**2))/p.s2+1e-6;for(let i=0;i<256;i++)t[i]/=s;const C=cdf(hist(I)),D=cdf(t),L=new F32(256);for(let i=0,z=0;i<256;i++){while(z<255&&D[z]<C[i])z++;L[i]=z}return lutI(I,L)},
localhist(I,p,S){const r=Math.round(p.n/2*S),c=p.clip;return winH(gray(I),r,(H,n,v)=>{const lim=c*n/256*8;let s=0,ex=0;for(let k=0;k<256;k++){const a=H[k]>lim?lim:H[k];ex+=H[k]-a;if(k<=v)s+=a}return 255*(s+ex*(v+1)/256)/n})},
arith(I,p,S){const g=gray(I);if(p.m===0){const b=blur(g,p.k*S*.5);return norm(mix2(g,b,(x,y)=>Math.abs(x-y)),0,.995)}if(p.m===1)return norm(pt(g,v=>v-((v|0)&0xF0)),0,1);const{w,h}=I;return px3(I,(r,q,b,i)=>{const x=i%w,y=i/w|0,on=((x-w*.52)/(w*(.06+p.k*.02)))**2+((y-h*.55)/(h*(.14+p.k*.04)))**2<1;return p.m===2?(on?[r,q,b]:[0,0,0]):(on?[255,255,255]:[r,q,b])})},
averaging(I,p){const f=(k,s)=>addNoise(I,0,p.s/Math.sqrt(k),s);if(p.m===0)return strips([1,4,16,64].map((k,i)=>f(k,i+5)));const o=f(p.K,9);o.info={'noise σ':(p.s/Math.sqrt(p.K)).toFixed(2)};return o},
convolve(I,p){let K=[[[-2,-1,0],[-1,1,1],[0,1,2]],[[0,0,0],[0,0,1],[0,0,0]],[[1,0,-1],[2,0,-2],[1,0,-1]],[[-1,-1,-1],[-1,9,-1],[-1,-1,-1]]][p.k];if(p.m)K=K.map(r=>[...r].reverse()).reverse();const off=p.k===2?128:0;return each(p.k===2||p.k===0?gray(I):I,G=>pt(conv(G,K),v=>cl(v+off)))},
smooth(I,p,S){const n=Math.round(p.n*S)|1;return each(I,G=>p.m===0?box(G,n>>1):blur(G,n/5))},
median(I,p,S){const N=addNoise(I,5,p.d),r=Math.max(1,Math.round((p.n>>1)*(S>1.4?1.4:1))),md=()=>each(N,G=>winH(G,r,RK.med));return p.m===0?strips([N,md()]):p.m===1?md():p.m===2?each(N,G=>box(G,r)):N},
laplacian(I,p){const g=gray(I),L=conv(g,p.k?LAP8:LAP4);if(p.m===0)return norm(pt(L,Math.abs),.2,.995);if(p.m===1)return pt(L,v=>cl(128+v*1.5));return each(I,G=>mix2(G,conv(G,p.k?LAP8:LAP4),(a,b)=>cl(a-p.c*b)))},
unsharp(I,p,S){return each(I,G=>mix2(G,blur(G,p.s*S),(a,b)=>cl(a+p.k*(a-b))))},
gradient(I,p,S){const[x,y]=grad(blur(gray(I),.5*S),p.o),f=p.m===0?mag(x,y):p.m===1?pt(x,Math.abs):p.m===2?pt(y,Math.abs):mix2(x,y,(a,b)=>Math.abs(a)+Math.abs(b));return norm(f,0,.985)},
dft(I,p){const{re,im,P,Q}=spec(I),o=mk(I.w,I.h,3),z=p.z;let mx=0;const M=new F32(P*Q);for(let i=0;i<M.length;i++){M[i]=p.m?(Math.atan2(im[i],re[i])/Math.PI+1)/2:Math.log(1+p.c*Math.hypot(re[i],im[i])/(P*Q));if(M[i]>mx)mx=M[i]}
 for(let y=0;y<I.h;y++)for(let x=0;x<I.w;x++){const u=(Math.floor((x/I.w-.5)/z*P)+P*4)%P,v=(Math.floor((y/I.h-.5)/z*Q)+Q*4)%Q,k=p.m?M[v*P+u]:Math.pow(M[v*P+u]/mx,.85)*1.15,c=p.m?[k*255,k*255,k*255]:hell(k),j=(y*I.w+x)*3;o.d[j]=c[0];o.d[j+1]=c[1];o.d[j+2]=c[2]}return o},
dftprops(I,p){const{re,im,P,Q}=spec(I);if(p.m===2){const g=gray(I);let m=0;for(const v of g.d)m+=v;m/=g.d.length;return pt(g,v=>cl(v-m))}
 if(p.m===3){for(let v=0;v<Q;v++)for(let u=0;u<P;u++){const i=v*P+u,a=-2*Math.PI*((u<P/2?u:u-P)*p.dx+(v<Q/2?v:v-Q)*p.dy),c=Math.cos(a),s=Math.sin(a),x=re[i]*c-im[i]*s;im[i]=re[i]*s+im[i]*c;re[i]=x}}
 else for(let i=0;i<re.length;i++){const m=Math.hypot(re[i],im[i])||1;if(p.m===0){re[i]/=m;im[i]/=m}else{re[i]=m;im[i]=0}}
 fft2(re,im,P,Q,1);let o=mk(P,Q);if(p.m===1)for(let y=0;y<Q;y++)for(let x=0;x<P;x++)o.d[y*P+x]=Math.log(1+Math.abs(re[((y+Q/2)%Q)*P+(x+P/2)%P]));else o.d.set(re);if(p.m===0)o=norm(pt(blur(o,.6),Math.abs),.1,.992);else o=p.m===3?pt(o,v=>cl(v)):norm(o,.01,.995);return resize(o,I.w,I.h,1)},
lowpass(I,p){return pt(freq(I,LP(p.t,p.D,p.n||2)),v=>cl(v))},
highpass(I,p){return norm(pt(freq(gray(I),HP(p.t,p.D,p.n||2)),p.a?Math.abs:v=>v),p.a?.1:.004,.99)},
hfe(I,p){const f=HP(2,p.D);return pt(freq(I,D=>p.k1+p.k2*f(D)),v=>cl(v))},
homo(I,p){const L=pt(I,v=>Math.log(1+v)),F=freq(L,D=>(p.gh-p.gl)*(1-Math.exp(-p.c*D*D/(p.D*p.D)))+p.gl),E=pt(F,v=>Math.exp(v)-1),h=pct(gray(E),.985);return pt(E,v=>cl(v*235/h))},
noise(I,p){return p.m===0?strips([0,1,2,3,4,5].map(t=>addNoise(I,t,t===5?p.a*.45:p.a))):addNoise(I,p.m-1,p.a)},
meanf(I,p,S){const r0=rngOf(7),N=p.nz===0?addNoise(I,0,28):px3(I,(x,y,z)=>r0()<.1?(p.nz===1?[255,255,255]:[0,0,0]):[x,y,z]),r=p.n>>1;
 const f=G=>p.t===0?box(G,r):p.t===1?pt(box(pt(G,v=>Math.log(v+1)),r),v=>cl(Math.exp(v)-1)):p.t===2?pt(box(pt(G,v=>1/(v+1)),r),v=>cl(1/v-1)):mix2(box(pt(G,v=>Math.pow((v+1)/64,p.Q+1)),r),box(pt(G,v=>Math.pow((v+1)/64,p.Q)),r),(a,b)=>cl(64*a/b-1));
 return p.s?strips([N,each(N,f)]):each(N,f)},
orderf(I,p,S){const r=Math.max(1,Math.round((p.n>>1)*S)),f=t=>each(I,G=>winH(G,r,[RK.max,RK.min,RK.mid,RK.med,RK.alpha(p.d/100*(2*r+1)**2)][t]));return p.t===5?strips([f(1),f(0)]):f(p.t)},
adaptlocal(I,p,S){const N=addNoise(I,0,p.s),r=p.n>>1,f=G=>{const m=box(G,r),q=box(pt(G,v=>v*v),r),o=mk(I.w,I.h);for(let i=0;i<o.d.length;i++){const v=Math.max(q.d[i]-m.d[i]**2,1e-3),k=Math.min(1,p.s*p.s/v);o.d[i]=cl(G.d[i]-k*(G.d[i]-m.d[i]))}return o};return p.m===0?strips([N,each(N,f)]):p.m===1?each(N,f):each(N,G=>box(G,r))},
adaptmed(I,p){const N=addNoise(I,5,p.d),f=G=>{const{w,h}=G,o=mk(w,h),a=new Uint8Array(400);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const z=G.d[y*w+x];let out=z;for(let r=1;r<=p.S>>1;r++){let n=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)a[n++]=G.d[cl(y+j,0,h-1)*w+cl(x+i,0,w-1)];const s=a.subarray(0,n).sort(),lo=s[0],hi=s[n-1],md=s[n>>1];out=md;if(md>lo&&md<hi){out=z>lo&&z<hi?z:md;break}}o.d[y*w+x]=out}return o};return p.m===0?strips([N,each(N,f)]):p.m===1?each(N,f):N},
degrade(I,p){const tb=()=>pt(freq(I,D=>Math.exp(-p.k*Math.pow(D*D,5/6))),v=>cl(v)),mo=()=>{const{w,h}=I,n=Math.max(2,Math.ceil(Math.hypot(p.a*w,p.b*h)/2)),o=mk(w,h,3),d=rgb(I).d;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=[0,0,0];for(let t=0;t<n;t++){const q=t/(n-1)-.5,j=(cl(Math.round(y+q*p.b*h),0,h-1)*w+cl(Math.round(x+q*p.a*w),0,w-1))*3;s[0]+=d[j];s[1]+=d[j+1];s[2]+=d[j+2]}const j=(y*w+x)*3;o.d[j]=s[0]/n;o.d[j+1]=s[1]/n;o.d[j+2]=s[2]/n}return o};return p.m===0?mo():p.m===1?tb():strips([tb(),mo()])},
inverse(I,p){const H=D=>Math.exp(-p.k*Math.pow(D*D,5/6));let g=pt(freq(I,H),v=>cl(v));if(p.nz)g=addNoise(g,0,p.nz,3);return pt(freq(g,D=>1/Math.max(H(D),1e-6)/(1+Math.pow(D/p.D,20))),v=>cl(v))},
/* ===== UNIT III ===== */
boundary(I,p,S){const{w,h}=I,g=gray(I),b=bin(blur(g,2.2*S),p.T),er=morph(b,w,h,SE(3,0),1),{L,st}=label(b,w,h),o=dim(g,.32),t=Math.round(S)-1;const top=st.filter(s=>(s.x0>2&&s.x1<w-3&&s.y0>2&&s.y1<h-3)||s.a<w*h*.2).sort((x,y)=>y.a-x.a).slice(0,p.n);const B={};
 for(let i=0;i<b.length;i++)if(b[i]&&!er[i]){dot(o,i%w,i/w|0,WHT,t);(B[L[i]]=B[L[i]]||[]).push([i%w,i/w|0])}
 let per=0,dia=0,ecc=0;top.forEach((s,k)=>{const P=B[s.id]||[];if(P.length<4)return;const H=hull(P.slice());let D=0,a,c;for(const x of H)for(const y of H){const d=Math.hypot(x[0]-y[0],x[1]-y[1]);if(d>D){D=d;a=x;c=y}}if(!D)return;for(const q of P)dot(o,q[0],q[1],RED,t);line(o,a[0],a[1],c[0],c[1],ORG,t);
  const ux=(c[0]-a[0])/D,uy=(c[1]-a[1])/D;let m0=1e9,m1=-1e9;for(const q of H){const v=-(q[0]-a[0])*uy+(q[1]-a[1])*ux;m0=Math.min(m0,v);m1=Math.max(m1,v)}const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;line(o,mx-uy*m0,my+ux*m0,mx-uy*m1,my+ux*m1,WHT,t);const cr=[[a,m0],[c,m0],[c,m1],[a,m1]].map(([q,m])=>[q[0]-uy*m,q[1]+ux*m]);for(let i=0;i<4;i++)line(o,...cr[i],...cr[(i+1)%4],[150,140,130],t);if(!k){per=P.length;dia=D;ecc=D/Math.max(1,m1-m0)}});
 o.info={'length (px)':per,diameter:dia.toFixed(0),'major/minor':ecc.toFixed(2)};return o},
region(I,p,S){const{w,h}=I,g=gray(I),b=bin(blur(g,2*S),p.T),er=morph(b,w,h,SE(3,0),1),{L,st}=label(b,w,h),pr=new F32(st.length+1);for(let i=0;i<b.length;i++)if(b[i]&&!er[i])pr[L[i]]++;const C=st.map(s=>Math.min(1,4*Math.PI*s.a/Math.max(1,pr[s.id]*1.1)**2)),big=s=>s.a>=p.mn*S*S,t=Math.round(S)-1;
 const o=px3(I,(x,y,z,i)=>{const v=g.d[i],l=L[i];if(!l||!big(st[l-1]))return[v*.28,v*.25,v*.26];const c=hell(.25+.75*C[l-1]),q=.45+v/255*.65;return[cl(c[0]*q),cl(c[1]*q),cl(c[2]*q)]});
 const M=st.map(()=>[0,0,0]);for(let i=0;i<b.length;i++){const l=L[i];if(!l)continue;const s=st[l-1];if(!big(s))continue;const x=i%w-s.sx/s.a,y=(i/w|0)-s.sy/s.a;M[l-1][0]+=x*x;M[l-1][1]+=y*y;M[l-1][2]+=x*y}
 st.filter(big).sort((a,c)=>c.a-a.a).slice(0,22).forEach(s=>{const[m0,m1,m2]=M[s.id-1].map(v=>v/s.a),q=Math.sqrt(((m0-m1)/2)**2+m2*m2),a=2*Math.sqrt((m0+m1)/2+q),c=2*Math.sqrt(Math.max(.1,(m0+m1)/2-q)),th=.5*Math.atan2(2*m2,m0-m1),X=s.sx/s.a,Y=s.sy/s.a;for(let k=0;k<900;k++){const u=k/900*6.2832,ex=a*Math.cos(u),ey=c*Math.sin(u);dot(o,X+ex*Math.cos(th)-ey*Math.sin(th),Y+ex*Math.sin(th)+ey*Math.cos(th),WHT,t)}line(o,X-5*S,Y,X+5*S,Y,WHT,t);line(o,X,Y-5*S,X,Y+5*S,WHT,t)});
 const B=st.filter(big);o.info={regions:B.length,'largest area':B.length?Math.max(...B.map(s=>s.a)):0};return o},
canny(I,p,S){const b=canny(gray(I),p.s*S,p.lo/S,p.hi/S);return bimg(S>1.4?morph(b,I.w,I.h,SE(3,1),0):b,I.w,I.h)},
lapgauss(I,p,S){const{w,h}=I,s=p.s*S,L=conv(blur(gray(I),s),LAP4);if(p.m===1){const q=pct(pt(L,Math.abs),.985);return pt(L,v=>cl(128+v/q*127))}const o=mk(w,h),t=pct(pt(L,Math.abs),.5+p.t/220);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;for(const[a,b]of[[i-1,i+1],[i-w,i+w],[i-w-1,i+w+1],[i-w+1,i+w-1]])if(L.d[a]*L.d[b]<0&&Math.abs(L.d[a]-L.d[b])>t){o.d[i]=255;break}}return o},
dog(I,p,S){const g=gray(I),D=mix2(blur(g,p.s*S),blur(g,p.s*p.k*S),(a,b)=>a-b);if(p.m===1)return norm(pt(D,Math.abs),.3,.99);const q=pct(pt(D,Math.abs),.97);return px3(D,v=>{const k=cl(v/q,-1,1);return k>0?[128+k*127,122+k*128,115+k*125]:[128+k*20,122+k*122,115+k*115]})},
hough(I,p,S){const{w,h}=I,b=canny(gray(I),1.6*S,50/S,120/S),R=Math.ceil(Math.hypot(w,h)),q=S*2,nR=Math.ceil(2*R/q),A=new Int32Array(180*nR),cs=[],sn=[];for(let t=0;t<180;t++){cs.push(Math.cos(t*Math.PI/180));sn.push(Math.sin(t*Math.PI/180))}for(let i=0;i<b.length;i++)if(b[i]){const x=i%w,y=i/w|0;for(let t=0;t<180;t++)A[t*nR+Math.floor((x*cs[t]+y*sn[t]+R)/q)]++}
 const o=dim(gray(I),.3),A2=A.slice(),thk=Math.round(S);for(let i=0;i<b.length;i++)if(b[i])dot(o,i%w,i/w|0,[190,184,174]);let best=0;for(let k=0;k<p.n;k++){let m=0,a=0;for(let i=0;i<A2.length;i++)if(A2[i]>m){m=A2[i];a=i}if(!k)best=m;if(!m)break;const t=a/nR|0,r=a%nR,rho=r*q-R+q/2;for(let dt=-5;dt<=5;dt++)for(let dr=-7;dr<=7;dr++){let T=t+dt,r2=r+dr;if(T<0||T>179){T=(T+180)%180;r2=nR-1-r2}if(r2>=0&&r2<nR)A2[T*nR+r2]=0}if(Math.abs(sn[t])>.5)line(o,0,rho/sn[t],w,(rho-w*cs[t])/sn[t],RED,thk-1);else line(o,rho/cs[t],0,(rho-h*sn[t])/cs[t],h,RED,thk-1)}o.info={'peak votes':best,'cells':'180 × '+nR};return o},
harris(I,p,S){const{w,h}=I,g=blur(gray(I),.8*S),[x,y]=grad(g),s=1.6*S,a=blur(pt(x,v=>v*v),s),c=blur(pt(y,v=>v*v),s),b=blur(mix2(x,y,(u,v)=>u*v),s),R=new F32(w*h);let mx=0;for(let i=0;i<R.length;i++){const u=a.d[i],v=c.d[i];R[i]=u*v-b.d[i]**2-p.k*(u+v)**2;if(R[i]>mx)mx=R[i]}
 const o=dim(gray(I),.5),r=Math.round(5*S);let n=0;for(let Y=r;Y<h-r;Y++)for(let X=r;X<w-r;X++){const v=R[Y*w+X];if(v<mx*p.t/100)continue;let k=1;for(let j=-r;j<=r&&k;j++)for(let i=-r;i<=r;i++)if(R[(Y+j)*w+X+i]>v){k=0;break}if(k){n++;ring(o,X,Y,4.5*S,RED,Math.round(S)-1);dot(o,X,Y,WHT,Math.round(S)-1)}}o.info={corners:n};return o},
sift(I,p,S){const o=dim(gray(I),.42),t=Math.round(S)-1;let base=gray(I),sc=1,n=0;if(S>1.4){base=shrink(base,2);sc=2}const K=[];
 for(let oc=0;oc<4;oc++){const G=[],{w,h}=base;for(let k=0;k<6;k++)G.push(blur(base,1.6*2**(k/3)));const D=[];for(let k=0;k<5;k++)D.push(mix2(G[k+1],G[k],(a,b)=>(a-b)/255));
  for(let k=1;k<4;k++)for(let y=6;y<h-6;y++)for(let x=6;x<w-6;x++){const i=y*w+x,v=D[k].d[i];if(Math.abs(v)<p.c)continue;let mx=1,mn=1;for(let q=-1;q<=1&&(mx||mn);q++)for(let j=-1;j<=1;j++)for(let e=-1;e<=1;e++){if(!q&&!j&&!e)continue;const z=D[k+q].d[i+j*w+e];if(z>=v)mx=0;if(z<=v)mn=0}if(!mx&&!mn)continue;
   const d=D[k].d,xx=d[i+1]+d[i-1]-2*v,yy=d[i+w]+d[i-w]-2*v,xy=(d[i+w+1]-d[i+w-1]-d[i-w+1]+d[i-w-1])/4,tr=xx+yy,dt=xx*yy-xy*xy;if(dt<=0||tr*tr/dt>=(p.r+1)**2/p.r)continue;
   const H=new F32(36),g=G[k].d;for(let j=-5;j<=5;j++)for(let e=-5;e<=5;e++){const a=i+j*w+e,gx=g[a+1]-g[a-1],gy=g[a+w]-g[a-w];H[Math.floor((Math.atan2(gy,gx)/6.2832+1)*36)%36]+=Math.hypot(gx,gy)*Math.exp(-(j*j+e*e)/18)}let m=0;for(let q=1;q<36;q++)if(H[q]>H[m])m=q;K.push({x:x*sc,y:y*sc,s:1.6*2**(k/3)*sc,a:(m+.5)/36*6.2832})}
  base=shrink(G[3],2);sc*=2}
 K.sort((a,b)=>b.s-a.s);for(const k of K){n++;const r=k.s*2.6,c=k.s>6*S?RED:k.s>3*S?ORG:WHT;ring(o,k.x,k.y,r,c,t);line(o,k.x,k.y,k.x+r*Math.cos(k.a),k.y+r*Math.sin(k.a),c,t)}o.info={keypoints:n,'descriptor':n+' × 128-D'};return o},
lbp(I,p,S){const{w,h}=I,g=blur(gray(I),.6*S),o=mk(w,h),r=Math.round(p.R*S),N=[[-r,-r],[0,-r],[r,-r],[r,0],[r,r],[0,r],[-r,r],[-r,0]],M=new F32(256);for(let c=0;c<256;c++){if(p.m===0)M[c]=c;else if(p.m===1){let m=255;for(let k=0;k<8;k++)m=Math.min(m,(c>>k|c<<8-k)&255);M[c]=m}else{let u=0,n=0;for(let k=0;k<8;k++){n+=c>>k&1;u+=(c>>k&1)!==(c>>(k+1)%8&1)}M[c]=(u<=2?n:9)*28}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=g.d[y*w+x];let c=0;for(let k=0;k<8;k++)if(g.d[cl(y+N[k][1],0,h-1)*w+cl(x+N[k][0],0,w-1)]>=v)c|=1<<k;o.d[y*w+x]=M[c]}return o},
/* ===== UNIT IV ===== */
morph(I,p,S){const{w,h}=I,b=bin(I,p.T),n=Math.max(3,Math.round(p.n*S)|1),se=SE(n,p.sh),E=x=>morph(x,w,h,se,1),D=x=>morph(x,w,h,se,0),r=[E,D,x=>D(E(x)),x=>E(D(x))][p.op](b);const o=mk(w,h,3);for(let i=0;i<b.length;i++){const j=i*3,a=r[i],c=b[i],v=a&&c?[240,234,224]:a?[200,10,22]:c?[150,8,18]:[4,3,4];o.d[j]=v[0];o.d[j+1]=v[1];o.d[j+2]=v[2]}return o},
hitmiss(I,p,S){const{w,h}=I,b=morph(bin(blur(gray(I),1.2*S),p.T),w,h,SE(3,0),0),R=dim(bimg(b,w,h),.24),s=Math.max(1,Math.round(p.s*S)),T=[[1,1],[-1,1],[1,-1],[-1,-1]];let n=0;const q=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&b[y*w+x];for(const[a,c]of T)for(let y=s;y<h-s;y++)for(let x=s;x<w-s;x++)if(q(x,y)&&q(x+a*s,y)&&q(x,y+c*s)&&!q(x-a*s,y)&&!q(x,y-c*s)&&!q(x-a*s,y-c*s)&&!q(x-a,y)&&!q(x,y-c)){n++;const r=3*S;line(R,x-r,y,x+r,y,RED,S|0);line(R,x,y-r,x,y+r,RED,S|0);dot(R,x,y,WHT,S|0)}R.info={hits:n};return R},
mboundary(I,p,S){const{w,h}=I,b=bin(blur(gray(I),.7*S),p.T),n=Math.max(3,Math.round(p.n*S)|1),e=morph(b,w,h,SE(n,p.sh),1);return px3(I,(r,g,q,i)=>b[i]&&!e[i]?[245,238,228]:e[i]?[34,2,5]:[0,0,0])},
holefill(I,p,S){const{w,h}=I,b=bin(blur(gray(I),S),p.T),r=new Uint8Array(w*h),st=[];const ps=i=>{if(!b[i]&&!r[i]){r[i]=1;st.push(i)}};for(let x=0;x<w;x++){ps(x);ps((h-1)*w+x)}for(let y=0;y<h;y++){ps(y*w);ps(y*w+w-1)}while(st.length){const i=st.pop(),x=i%w;if(x)ps(i-1);if(x<w-1)ps(i+1);if(i>=w)ps(i-w);if(i<w*(h-1))ps(i+w)}let n=0;const o=px3(I,(a,c,d,i)=>b[i]?[232,226,216]:!r[i]?(n++,[205,8,20]):[10,4,6]);o.info={'pixels filled':n};return o},
hull(I,p,S){const{w,h}=I,b=bin(blur(gray(I),2*S),p.T),{L,st}=label(b,w,h),top=st.filter(s=>s.a<w*h*.16).sort((a,c)=>c.a-a.a).slice(0,p.n),o=px3(I,(r,g,q,i)=>b[i]?[226,220,210]:[6,3,4]),t=Math.round(S);for(const s of top){const P=[];for(let y=s.y0;y<=s.y1;y++){let a=-1,c=-1;for(let x=s.x0;x<=s.x1;x++)if(L[y*w+x]===s.id){if(a<0)a=x;c=x}if(a>=0)P.push([a,y],[c,y])}const H=hull(P);if(H.length<3)continue;
  for(let y=s.y0;y<=s.y1;y++){const X=[];for(let i=0;i<H.length;i++){const[a0,b0]=H[i],[a1,b1]=H[(i+1)%H.length];if((b0<=y&&b1>y)||(b1<=y&&b0>y))X.push(a0+(y-b0)/(b1-b0)*(a1-a0))}X.sort((a,c)=>a-c);if(X.length>1)for(let x=Math.ceil(X[0]);x<=X[1];x++)if(!b[y*w+x])dot(o,x,y,[112,4,12])}
  for(let i=0;i<H.length;i++)line(o,...H[i],...H[(i+1)%H.length],[255,60,40],t-1)}return o},
thin(I,p,S){const{w,h}=I,b=bin(blur(gray(I),1.6*S),p.T),k=b.slice();for(let x=0;x<w;x++)k[x]=k[(h-1)*w+x]=0;for(let y=0;y<h;y++)k[y*w]=k[y*w+w-1]=0;let it=0,ch=1;while(ch&&it<p.it*S){ch=0;for(let ph=0;ph<2;ph++){const del=[];for(let i=w+1;i<k.length-w-1;i++){if(!k[i])continue;const n=[k[i-w],k[i-w+1],k[i+1],k[i+w+1],k[i+w],k[i+w-1],k[i-1],k[i-w-1]];let B=0,A=0;for(let q=0;q<8;q++){B+=n[q];if(!n[q]&&n[(q+1)%8])A++}if(B<2||B>6||A!==1)continue;if(ph===0?(n[0]&&n[2]&&n[4])||(n[2]&&n[4]&&n[6]):(n[0]&&n[2]&&n[6])||(n[0]&&n[4]&&n[6]))continue;del.push(i)}for(const i of del)k[i]=0;ch+=del.length}it++}const d=S>1.4?morph(k,w,h,SE(3,1),0):k,g=gray(I);const o=px3(I,(r,q,c,i)=>d[i]?[250,244,234]:b[i]?[62+g.d[i]*.12,4,10]:[4,2,3]);o.info={iterations:it};return o},
pointline(I,p,S){const K=[LAP8.map(r=>r.map(v=>-v)),[[-1,-1,-1],[2,2,2],[-1,-1,-1]],[[-1,2,-1],[-1,2,-1],[-1,2,-1]],[[-1,-1,2],[-1,2,-1],[2,-1,-1]],[[2,-1,-1],[-1,2,-1],[-1,-1,2]]],G=S>1.4?shrink(gray(I),2):gray(I),up=o=>S>1.4?resize(o,I.w,I.h,0):o;if(p.m<5){const R=pt(conv(G,K[p.m]),Math.abs),t=pct(R,p.t/100);return up(pt(R,v=>v>=t?255:0))}
 const Rs=[1,2,3,4].map(k=>pt(conv(G,K[k]),Math.abs)),t=pct(Rs[0],p.t/100),C=[WHT,RED,ORG,[150,120,110]],o=mk(G.w,G.h,3);for(let i=0;i<Rs[0].d.length;i++){let b=0;for(let k=1;k<4;k++)if(Rs[k].d[i]>Rs[b].d[i])b=k;if(Rs[b].d[i]>=t)for(let q=0;q<3;q++)o.d[i*3+q]=C[b][q]}return up(o)},
edges(I,p,S){const g=blur(gray(I),p.s*S),[x,y]=grad(g,p.o),m=mag(x,y),t=pct(m,.9995)*p.t/100;if(p.m===1)return px3(I,(a,b,c,i)=>{const k=m.d[i]>t?Math.min(1,.4+m.d[i]/(t*4)):0,H=(Math.atan2(y.d[i],x.d[i])/Math.PI*180+360)%180;return k?(H<45||H>135?[235*k,16*k,22*k]:[245*k,235*k,220*k]):[0,0,0]});return pt(m,v=>v>=t?255:0)},
global(I,p){const H=hist(I),tr=iterT(H,p.T0),T=p.m?p.T0:tr[tr.length-1],o=pt(gray(I),v=>v>T?255:0);o.info={T:T.toFixed(2),iterations:tr.length-1,path:tr.slice(0,5).map(v=>v.toFixed(1)).join(' → ')};o.T=T;return o},
otsu(I,p){const H=hist(I),r=otsu(H);let m=0,v=0;for(let i=0;i<256;i++)m+=i*H[i];for(let i=0;i<256;i++)v+=(i-m)**2*H[i];const g=gray(I),o=px3(I,(a,b,c,i)=>g.d[i]>r.T+p.o?[238,228,216]:p.m?[a*.55,b*.3,c*.3]:[66,0,8]);o.info={'T*':r.T,'η = σ²B/σ²G':(r.v/v).toFixed(3)};return o},
adaptive(I,p,S){const g=gray(I),r=Math.round(p.n/2*S),m=box(g,r),q=box(pt(g,v=>v*v),r),o=mk(I.w,I.h);for(let i=0;i<o.d.length;i++){const s=Math.sqrt(Math.max(0,q.d[i]-m.d[i]**2));o.d[i]=g.d[i]>p.a*s+p.b*m.d[i]?255:0}return o},
grow(I,p,S){const{w,h}=I,g=blur(gray(I),1.2*S),r=new Uint8Array(w*h),X=cl(p.c[0]*w|0,0,w-1),Y=cl(p.c[1]*h|0,0,h-1),s=Y*w+X,v0=g.d[s],st=[s];r[s]=1;let n=1;const ps=i=>{if(!r[i]&&Math.abs(g.d[i]-v0)<=p.T){r[i]=1;n++;st.push(i)}};while(st.length){const i=st.pop(),x=i%w;if(x)ps(i-1);if(x<w-1)ps(i+1);if(i>=w)ps(i-w);if(i<w*(h-1))ps(i+w);if(p.cn){if(x&&i>=w)ps(i-w-1);if(x<w-1&&i>=w)ps(i-w+1);if(x&&i<w*(h-1))ps(i+w-1);if(x<w-1&&i<w*(h-1))ps(i+w+1)}}
 const G=gray(I),o=px3(I,(a,b,c,i)=>{const e=r[i]&&(!r[i-1]||!r[i+1]||!r[i-w]||!r[i+w]);return e?[255,220,190]:r[i]?[cl(90+G.d[i]*.65),G.d[i]*.06,12]:[G.d[i]*.42,G.d[i]*.4,G.d[i]*.42]}),t=Math.round(S)-1;ring(o,X,Y,6*S,WHT,t);line(o,X-10*S,Y,X+10*S,Y,WHT,t);line(o,X,Y-10*S,X,Y+10*S,WHT,t);o.info={'seed value':v0.toFixed(0),'region px':n,'share':(100*n/w/h).toFixed(1)+'%'};return o},
splitmerge(I,p,S){const{w,h}=I,J=rgb(I),g=gray(I),W=w+1,A=new Float64Array(W*(h+1)),B=new Float64Array(W*(h+1));for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y+1)*W+x+1,v=g.d[y*w+x];A[i]=v+A[i-1]+A[i-W]-A[i-W-1];B[i]=v*v+B[i-1]+B[i-W]-B[i-W-1]}const q=(M,x,y,a,b)=>M[b*W+a]-M[y*W+a]-M[b*W+x]+M[y*W+x],lf=[],mn=p.mn*S;
 const rec=(x,y,a,b)=>{const n=(a-x)*(b-y),m=q(A,x,y,a,b)/n,s=Math.sqrt(Math.max(0,q(B,x,y,a,b)/n-m*m));if(s>p.q&&a-x>mn&&b-y>mn){const c=x+a>>1,d=y+b>>1;rec(x,y,c,d);rec(c,y,a,d);rec(x,d,c,b);rec(c,d,a,b)}else lf.push({x,y,a,b,m,n})};rec(0,0,w,h);
 const O=new Int32Array(w*h),pr=lf.map((_,i)=>i),fd=x=>{while(pr[x]!==x)x=pr[x]=pr[pr[x]];return x};lf.forEach((l,k)=>{for(let y=l.y;y<l.b;y++)O.fill(k,y*w+l.x,y*w+l.a)});const sm=lf.map(l=>l.m*l.n),nn=lf.map(l=>l.n),un=(a,b)=>{a=fd(a);b=fd(b);if(a!==b&&Math.abs(sm[a]/nn[a]-sm[b]/nn[b])<p.mg){pr[b]=a;sm[a]+=sm[b];nn[a]+=nn[b]}};if(p.mg>0)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x<w-1&&O[i]!==O[i+1])un(O[i],O[i+1]);if(y<h-1&&O[i]!==O[i+w])un(O[i],O[i+w])}
 const c=lf.map(()=>[0,0,0,0]);for(let i=0;i<w*h;i++){const k=fd(O[i]);c[k][0]+=J.d[i*3];c[k][1]+=J.d[i*3+1];c[k][2]+=J.d[i*3+2];c[k][3]++}const cnt=new Set(lf.map((_,k)=>fd(k))).size;const o=px3(I,(r,gg,b,i)=>{const k=c[fd(O[i])],e=p.gd&&(O[i]!==O[i+1]||O[i]!==O[i+w]),n=k[3]||1;return e?[k[0]/n*.5+70,k[1]/n*.35,k[2]/n*.35]:[k[0]/n,k[1]/n,k[2]/n]});o.info={'leaves after split':lf.length,'regions after merge':cnt};return o},
kmeans(I,p){const J=rgb(I),n=J.d.length/3,k=p.k,C=[],H=cdf(hist(I));for(let j=0;j<k;j++){const q=(j+.5)/k;let z=0;while(z<255&&H[z]<q*.94+.06*q*q)z++;C.push([Math.min(255,z*(1.4-.35*q)),z*.8,z*.85])}let E=0,it=0;for(;it<p.it;it++){const s=C.map(()=>[0,0,0,0]);for(let i=0;i<n;i+=7){const a=J.d[i*3],b=J.d[i*3+1],c=J.d[i*3+2];let m=1e12,q=0;for(let j=0;j<k;j++){const d=(a-C[j][0])**2+(b-C[j][1])**2+(c-C[j][2])**2;if(d<m){m=d;q=j}}const t=s[q];t[0]+=a;t[1]+=b;t[2]+=c;t[3]++}E=0;C.forEach((c,j)=>{if(s[j][3]){let d=0;for(let q=0;q<3;q++){const v=s[j][q]/s[j][3];d+=(v-c[q])**2;c[q]=v}E+=Math.sqrt(d)}});if(E<.5)break}
 const o=px3(I,(a,b,c)=>{let m=1e12,q=0;for(let j=0;j<k;j++){const d=(a-C[j][0])**2+(b-C[j][1])**2+(c-C[j][2])**2;if(d<m){m=d;q=j}}return C[q]});o.info={iterations:it,'residual E':E.toFixed(2)};return o},
graphcut(I,p){const{w,h}=I,f=w/140,s=shrink(I,f),W=s.w,H=s.h,n=W*H,D=s.d,rad=i=>(((i%W)/W-p.c[0])/.2)**2+(((i/W|0)/H-p.c[1])/.34)**2,B=12,hf=new F32(B**3).fill(.4),hb=new F32(B**3).fill(.4),bi=i=>(D[i*3]/256*B|0)*B*B+(D[i*3+1]/256*B|0)*B+(D[i*3+2]/256*B|0);let nf=0,nb=0;for(let i=0;i<n;i++)if(rad(i)<1){hf[bi(i)]++;nf++}else{hb[bi(i)]++;nb++}
 const a=new F32(n),b=new F32(n);for(let i=0;i<n;i++){const r=rad(i),pf=hf[bi(i)]/nf,pb=hb[bi(i)]/nb;a[i]=r<.06?1e4:Math.max(0,4+Math.log(pf/pb));b[i]=r>2.6?1e4:Math.max(0,3.2+.8*r)}
 const wt=(i,j)=>{const d=(D[i*3]-D[j*3])**2+(D[i*3+1]-D[j*3+1])**2+(D[i*3+2]-D[j*3+2])**2;return p.l*Math.exp(-d/(2*p.s*p.s))};const{o:m,flow}=mincut(W,H,a,b,wt);const M=mk(W,H);for(let i=0;i<n;i++)M.d[i]=m[i]*255;const q=blur(resize(M,w,h,2),f*.45),g=gray(I),o=px3(I,(r,gg,bb,i)=>{const v=q.d[i];return v>148?[cl(r*1.35+14),cl(gg*1.3+10),cl(bb*1.3+12)]:v>106?[255,235,215]:[g.d[i]*.22+14,g.d[i]*.04,g.d[i]*.05]});o.info={nodes:n+2,'max-flow':flow.toFixed(0)};return o},
/* ===== UNIT V ===== */
compress(I,p,S){const N=8*Math.max(1,Math.round(S)),QT=[16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99],sc=(p.q<50?5000/p.q:200-2*p.q)/100,ct=[];for(let u=0;u<N;u++){ct.push([]);for(let x=0;x<N;x++)ct[u].push((u?Math.sqrt(2/N):Math.sqrt(1/N))*Math.cos((2*x+1)*u*Math.PI/2/N))}const cnt={};let tot=0,nz=0;
 const f=G=>{const{w,h}=G,o=mk(w,h),a=new F32(N*N),b=new F32(N*N);for(let by=0;by<h;by+=N)for(let bx=0;bx<w;bx+=N){for(let y=0;y<N;y++)for(let x=0;x<N;x++)a[y*N+x]=G.d[cl(by+y,0,h-1)*w+cl(bx+x,0,w-1)]-128;
  for(let y=0;y<N;y++)for(let u=0;u<N;u++){let s=0;for(let x=0;x<N;x++)s+=ct[u][x]*a[y*N+x];b[y*N+u]=s}for(let u=0;u<N;u++)for(let v=0;v<N;v++){let s=0;for(let y=0;y<N;y++)s+=ct[v][y]*b[y*N+u];a[v*N+u]=s}
  for(let v=0;v<N;v++)for(let u=0;u<N;u++){const q=v<8&&u<8?Math.max(1,QT[v*8+u]*sc)*N/8:1e6,c=Math.round(a[v*N+u]/q);if(v<8&&u<8){cnt[c]=(cnt[c]||0)+1;tot++;if(c)nz++}a[v*N+u]=c*q}
  for(let y=0;y<N;y++)for(let u=0;u<N;u++){let s=0;for(let v=0;v<N;v++)s+=ct[v][y]*a[v*N+u];b[y*N+u]=s}for(let y=0;y<N&&by+y<h;y++)for(let x=0;x<N&&bx+x<w;x++){let s=0;for(let u=0;u<N;u++)s+=ct[u][x]*b[y*N+u];o.d[(by+y)*w+bx+x]=cl(s+128)}}return o};
 const o=each(I,f);let e=0;for(const k in cnt){const q=cnt[k]/tot;e-=q*Math.log2(q)}o.info={'entropy (bits/coef)':e.toFixed(3),'C ≈ 8/H':(8/Math.max(e,.01)).toFixed(1)+' : 1','zeroed coefs':(100-100*nz/tot).toFixed(1)+'%'};return o},
huffman(I,p){const L=2**p.k,g=gray(I),H=new Array(L).fill(0);for(const v of g.d)H[Math.min(L-1,v/256*L|0)]++;const P=H.map(v=>v/g.d.length),c=huff(P),ln=c.map(s=>s.length),mx=Math.max(...ln);let a=0,e=0;P.forEach((q,i)=>{if(q){a+=q*ln[i];e-=q*Math.log2(q)}});const o=px3(I,(r,q,b,i)=>hell(.08+.92*Math.pow(ln[Math.min(L-1,g.d[i]/256*L|0)]/mx,1.4)));o.info={L_avg:a.toFixed(3),H:e.toFixed(3),C:(p.k/a).toFixed(3),R:(1-a/p.k).toFixed(3),codes:c.slice(0,8).join(' ')};return o},
neuron(I,p){const A=[z=>1/(1+Math.exp(-z)),z=>(Math.tanh(z)+1)/2,z=>Math.max(0,z)/4,z=>z>0?1:0][p.a];return px3(I,(r,g,b)=>{const y=cl(A(p.w1*r/64+p.w2*g/64+p.w3*b/64+p.b),0,1);return[255*Math.min(1,y*1.4),y*y*225,y*y*205]})},
gd(I,p){const s=shrink(I,I.w/96),W=s.w,H=s.h,n=W*H,D=p.D,r=rngOf(31),B=[];for(let k=0;k<D;k++)B.push([gauss(r)*p.f,gauss(r)*p.f*.8,r()*6.2832]);const Phi=(W,H)=>{const o=new F32(W*H*D);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=0;k<D;k++)o[(y*W+x)*D+k]=Math.cos(6.2832*(B[k][0]*x/W+B[k][1]*y/H)+B[k][2]);return o},X=Phi(W,H),w=new F32(D*3),b0=[60,35,42],loss=[];
 const lr=p.lr/D;for(let ep=0;ep<p.ep;ep++){let L=0;for(let q=0;q<n;q++){const i=r()*n|0,a=i*D;for(let c=0;c<3;c++){let y=b0[c];for(let k=0;k<D;k++)y+=w[c*D+k]*X[a+k];const e=y-s.d[i*3+c];L+=e*e;const g=lr*e;b0[c]-=g;for(let k=0;k<D;k++)w[c*D+k]-=g*X[a+k]}}loss.push(L/n/3)}
 const U=Math.min(336,I.w/2|0),V=Math.round(U*I.h/I.w),Z=Phi(U,V),o=mk(U,V,3);for(let i=0;i<U*V;i++)for(let c=0;c<3;c++){let y=b0[c];for(let k=0;k<D;k++)y+=w[c*D+k]*Z[i*D+k];o.d[i*3+c]=cl(y)}const R=resize(o,I.w,I.h,2);R.info={'final MSE':loss.length?loss[loss.length-1].toFixed(0):'—',weights:D*3+3};return R},
cnn(I,p,S){const g=gray(I),Ks=[SOB[0],SOB[1],LAP8,[[2,-1,-1],[-1,2,-1],[-1,-1,2]],[[-1,-1,2],[-1,2,-1],[2,-1,-1]],[[-2,-1,0],[-1,1,1],[0,1,2]],SOB[0].map(r=>r.map(v=>-v)),[[-1,-1,-1],[-1,9,-1],[-1,-1,-1]]];const fm=(G,k)=>{let f=conv(G,Ks[k]);if(p.r)f=pt(f,v=>Math.max(0,v));return norm(f,p.r?0:.01,.99)};if(p.m)return fm(g,p.m-1);const W=I.w>>2,H=I.h>>1,s=resize(shrink(g,S>1.4?3:2),W,H,1),o=mk(I.w,I.h,3);for(let k=0;k<8;k++){const f=fm(s,k),ox=(k%4)*W,oy=(k>>2)*H,red=(k+(k>>2))&1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=x<1||y<1?0:f.d[y*W+x],j=((oy+y)*I.w+ox+x)*3;o.d[j]=v;o.d[j+1]=red?v*.12:v*.95;o.d[j+2]=red?v*.1:v*.9}}return o},
pool(I,p,S){const n=Math.max(2,Math.round(p.n*S)),W=Math.ceil(I.w/n),H=Math.ceil(I.h/n),o=mk(W,H,3),J=rgb(I);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=0;k<3;k++){let m=0,s=0,c=0;for(let j=y*n;j<Math.min(I.h,y*n+n);j++)for(let i=x*n;i<Math.min(I.w,x*n+n);i++){const v=J.d[(j*I.w+i)*3+k];m=Math.max(m,v);s+=v;c++}o.d[(y*W+x)*3+k]=p.m?s/c:m}const r=mk(I.w,I.h,3);for(let y=0;y<I.h;y++)for(let x=0;x<I.w;x++)for(let k=0;k<3;k++)r.d[(y*I.w+x)*3+k]=o.d[((y/n|0)*W+(x/n|0))*3+k];r.info={'feature map':W+' × '+H,'reduction':n*n+'×'};return r},
alexnet(I,p,S){const st=2*S,g=shrink(gray(I),st),gab=th=>{const K=[];for(let y=-5;y<=5;y++){K.push([]);for(let x=-5;x<=5;x++){const u=x*Math.cos(th)+y*Math.sin(th),v=-x*Math.sin(th)+y*Math.cos(th);K[y+5].push(Math.exp(-(u*u+.4*v*v)/(2*p.s*p.s))*Math.cos(2*Math.PI*u/p.l))}}const m=K.flat().reduce((a,b)=>a+b)/121;return K.map(r=>r.map(v=>v-m))},t0=p.th*Math.PI/180,f=k=>{let c=pt(conv(g,gab(t0+k*Math.PI/3)),v=>Math.max(0,v));if(p.pl){const o=mk(c.w,c.h);for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){let m=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)m=Math.max(m,c.d[cl(y+j,0,c.h-1)*c.w+cl(x+i,0,c.w-1)]);o.d[y*c.w+x]=m}c=o}return norm(c,.1,.985)},a=f(0),b=f(1),c=f(2),o=mk(g.w,g.h,3);for(let i=0;i<a.d.length;i++){const x=a.d[i],y=b.d[i],z=c.d[i];o.d[i*3]=cl(x+y*.55+z*.95);o.d[i*3+1]=cl(y*.4+z*.9);o.d[i*3+2]=cl(z*.82+x*.06)}return resize(o,I.w,I.h,1)},
resnet(I,p){const run=skip=>{let x=pt(I,v=>v/255);for(let l=0;l<p.L;l++){const F=each(x,G=>pt(conv(G,[[0,-.12,0],[-.12,.48+p.g,-.12],[0,-.12,0]]),v=>Math.max(0,v)));x=skip?mix2(x,F,(a,f)=>Math.min(1.2,a+f*.25)):F}return pt(x,v=>cl(v*255))};return p.m===0?strips([run(0),run(1)]):run(p.m===1?1:0)},
effnet(I,p,S){const r=Math.pow(1.15,p.phi),wd=Math.pow(1.1,p.phi),dp=Math.max(1,Math.round(Math.pow(1.2,p.phi))),f=Math.max(1,9*S/(r*r*r)),s=shrink(I,f),K=[SOB[0].map(a=>a.map(v=>v*.35)),LAP8.map(a=>a.map(v=>-v*.35)),SOB[1].map(a=>a.map(v=>v*.35))];let x=split(s);for(let d=0;d<Math.min(3,dp);d++)x=x.map((c,k)=>mix2(c,conv(c,K[k]),(a,b)=>cl(a+b)));const se=x.map(c=>{if(!p.se)return 1;let m=0;for(const v of c.d)m+=v;return 2/(1+Math.exp(-(m/c.d.length/255*8-1)*p.se))}),o=mk(s.w,s.h,3);for(let i=0;i<x[0].d.length;i++){const a=x[0].d[i]*se[0],b=x[1].d[i]*se[1],c=x[2].d[i]*se[2];o.d[i*3]=cl(.9*a+.2*b);o.d[i*3+1]=cl(.85*b+.1*c);o.d[i*3+2]=cl(.9*c+.08*a)}const q=resize(o,I.w,I.h,0);q.info={'res ×':r.toFixed(2),'width ×':wd.toFixed(2),'depth ×':Math.pow(1.2,p.phi).toFixed(2),'FLOPS ×':Math.pow(2,p.phi).toFixed(1)};return q},
metrics(I,p,S){const g=blur(gray(I),1.5*S),T=otsu(hist(g)).T,q=blur(gray(addNoise(I,0,p.s,4)),.8*S);let TP=0,FP=0,FN=0,TN=0;const o=px3(I,(a,b,c,i)=>{const t=g.d[i]>T,y=q.d[i]>p.T;if(t&&y){TP++;return[238,230,218]}if(y){FP++;return[225,10,22]}if(t){FN++;return[255,132,20]}TN++;return[10,5,7]}),pr=TP/(TP+FP||1),re=TP/(TP+FN||1);o.info={accuracy:((TP+TN)/g.d.length).toFixed(3),precision:pr.toFixed(3),recall:re.toFixed(3),F1:(2*pr*re/(pr+re||1)).toFixed(3)};return o}
};
function px1(I){const J=rgb(I),o=mk(I.w,I.h);for(let i=0;i<o.d.length;i++)o.d[i]=(J.d[i*3]+J.d[i*3+1]+J.d[i*3+2])/3;return o}
function run(name,I,p){const o=FX[name](I,p,I.w/671);if(o!==I)for(let i=0;i<o.d.length;i++)o.d[i]=cl(o.d[i]);return o}
return{FX,run,hist,cdf,gray,rgb,otsu,iterT,huff,toHSI,LP,HP,mse,hell,fft1,mk,cl};
}
if(typeof module!=='undefined')module.exports=ENGINE;
