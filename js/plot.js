/* Tiny SVG plotter in tour-poster ink: bone, blood, ash. One axis, thin marks, legend for >=2 curves, crosshair on hover. */
var PLOT=(function(){
const INK={r:'#f0202c',b:'#f2ece0',d:'#948d82'},DASH={r:'',b:'7 4',d:'2 4'};
const fmt=v=>{const a=Math.abs(v);return a>=100||Number.isInteger(v)?String(Math.round(v)):a>=10?v.toFixed(1):a>=.01||a===0?String(+v.toFixed(2)):v.toExponential(0)};
function ticks(a,b,n){const s=(b-a)/n,m=Math.pow(10,Math.floor(Math.log10(s))),q=s/m,st=(q<1.5?1:q<3.5?2:q<7.5?5:10)*m,o=[];if(a===0&&b===255)return[0,64,128,192,255];for(let v=Math.ceil(a/st)*st;v<=b+1e-9;v+=st)o.push(+v.toFixed(10));return o}
function render(el,g,ctx){
 if(!g){el.innerHTML='';return}if(g.svg){el.innerHTML=g.svg;return}
 const W=420,H=250,L=44,B=34,T=24,Rr=12,iw=W-L-Rr,ih=H-T-B,[x0,x1]=g.x,[y0,y1]=g.y,X=v=>L+(v-x0)/(x1-x0)*iw,Y=v=>T+ih-(v-y0)/(y1-y0)*ih,cy=v=>Math.max(T,Math.min(T+ih,Y(v)));let s='';
 const id='c'+Math.random().toString(36).slice(2);
 s+=`<clipPath id="${id}"><rect x="${L}" y="${T-2}" width="${iw}" height="${ih+4}"/></clipPath>`;
 if(g.hb&&ctx&&ctx.h){const m=[...ctx.h].slice(2,254).reduce((a,b)=>Math.max(a,b),1e-6);let d='';for(let i=0;i<256;i+=2){const h=Math.min(1,Math.sqrt((ctx.h[i]+(ctx.h[i+1]||0))/2/m))*ih*.92;d+=`M${X(i).toFixed(1)} ${T+ih}V${(T+ih-h).toFixed(1)}`}s+=`<path d="${d}" stroke="${g.hc||'#4a4540'}" stroke-width="${g.hc?2.9:2}"/>`}
 for(const v of ticks(y0,y1,4))if(v>=y0)s+=`<path d="M${L} ${Y(v)}H${W-Rr}" class="gr"/><text x="${L-6}" y="${Y(v)+3.5}" text-anchor="end" class="tk">${fmt(v)}</text>`;
 for(const v of ticks(x0,x1,5))s+=`<path d="M${X(v)} ${T+ih}v4" class="ax"/><text x="${X(v)}" y="${T+ih+15}" text-anchor="middle" class="tk">${fmt(v)}</text>`;
 s+=`<path d="M${L} ${T-4}V${T+ih}H${W-Rr}" class="ax"/>`;if(g.z&&y0<0)s+=`<path d="M${L} ${Y(0)}H${W-Rr}" class="ax" opacity=".6"/>`;if(g.z&&x0<0&&x1>0)s+=`<path d="M${X(0)} ${T}V${T+ih}" class="ax" opacity=".35"/>`;
 s+=`<text x="${L+iw/2}" y="${H-4}" text-anchor="middle" class="lb">${g.xl||''}</text><text x="${L+4}" y="${T-9}" class="lb">${g.yl||''}</text>`;
 const cs=[...g.c].sort((a,b)=>'dbr'.indexOf(a.k)-'dbr'.indexOf(b.k));
 for(const c of cs){if(c.b){const n=c.b.length,bw=iw/(x1-x0),w=bw*.62;c.b.forEach((v,i)=>{const h=Math.max(0,T+ih-Y(v));s+=`<rect x="${X(i)+(bw-w)/2}" y="${Y(v)}" width="${w}" height="${h}" fill="${INK[c.k]}"/><text x="${X(i)+bw/2}" y="${Y(v)-5}" text-anchor="middle" class="tk">${fmt(v)}</text>`});continue}
  let d='';if(c.pts)d='M'+c.pts.map(q=>X(q[0]).toFixed(1)+' '+cy(q[1]).toFixed(1)).join('L');else{const n=256;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,v=c.f(x);if(!isFinite(v))continue;d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(Math.max(y0-9,Math.min(y1*9+9,v))).toFixed(1)}}
  s+=`<path d="${d}" clip-path="url(#${id})" stroke="${INK[c.k]}" stroke-width="${c.k==='r'?2.6:1.8}" stroke-dasharray="${DASH[c.k]}" class="cv"/>`}
 for(const[v,l]of g.v||[])s+=`<path d="M${X(v)} ${T}V${T+ih}" stroke="${INK.r}" stroke-width="1.6" stroke-dasharray="5 3"/><text x="${X(v)+(X(v)>W-90?-5:5)}" y="${T+11}" text-anchor="${X(v)>W-90?'end':'start'}" class="lg">${l}</text>`;
 if(g.j)s+=`<path d="M${g.m.map(q=>X(q[0])+' '+Y(q[1])).join('L')}" stroke="${INK.r}" stroke-width="1.5"/>`;
 for(const[a,b,l]of g.m||[]){s+=`<circle cx="${X(a)}" cy="${cy(b)}" r="4.4" fill="${INK.r}" stroke="#050404" stroke-width="2"/>`;if(l)s+=`<text x="${X(a)+(X(a)>W-80?-8:8)}" y="${cy(b)-7}" text-anchor="${X(a)>W-80?'end':'start'}" class="lg">${l}</text>`}
 const nm=g.c.filter(c=>c.n);if(nm.length>1){let x=W-Rr;s+=[...nm].reverse().map(c=>{const w=c.n.length*7+30;x-=w;return`<path d="M${x} ${T-13}h18" stroke="${INK[c.k]}" stroke-width="2.4" stroke-dasharray="${DASH[c.k]}"/><text x="${x+22}" y="${T-9}" class="lg">${c.n}</text>`}).join('')}
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="plot">${s}<g class="xh" visibility="hidden"><path class="xl"/><text class="lg"></text></g></svg>`+(g.heat?'<canvas class="heat" width="120" height="120"></canvas>':'');
 if(g.heat){const c=el.querySelector('.heat'),x=c.getContext('2d'),im=x.createImageData(120,120);for(let j=0;j<120;j++)for(let i=0;i<120;i++){const D=Math.hypot(i-59.5,j-59.5)*2,v=g.heat(D)*255,k=(j*120+i)*4;im.data[k]=v;im.data[k+1]=v*.95;im.data[k+2]=v*.9;im.data[k+3]=255}x.putImageData(im,0,0)}
 const fs=g.c.filter(c=>c.f);if(fs.length){const sv=el.querySelector('svg'),xh=sv.querySelector('.xh'),xl=xh.querySelector('path'),tx=xh.querySelector('text');
  sv.onpointermove=e=>{const m=sv.getScreenCTM();if(!m)return;const px=(e.clientX-m.e)/m.a;if(px<L||px>W-Rr){xh.setAttribute('visibility','hidden');return}const x=x0+(px-L)/iw*(x1-x0);xh.setAttribute('visibility','visible');xl.setAttribute('d',`M${px} ${T}V${T+ih}`);const end=px>W*.6;tx.setAttribute('x',px+(end?-6:6));tx.setAttribute('y',T+ih-8);tx.setAttribute('text-anchor',end?'end':'start');tx.textContent=fmt(x)+' → '+fs.map(c=>(fs.length>1&&c.n?c.n+' ':'')+fmt(c.f(x))).join('  ')};sv.onpointerleave=()=>xh.setAttribute('visibility','hidden')}
}
/* histogram comparison: before (ash fill) and after (blood line) */
function hist(a,b){const sm=h=>{const o=[];for(let i=0;i<256;i++){let s=0,n=0;for(let k=-1;k<=1;k++)if(h[i+k]!=null){s+=h[i+k];n++}o.push(s/n)}return o},x=sm(a),y=sm(b),m=Math.max(1e-6,...[...x,...y].map((v,i)=>{const k=i%256;return k>3&&k<252?v:0}));return{x:[0,255],y:[0,1],hb:0,xl:'intensity',yl:'√ p(r), scaled',c:[{f:r=>Math.min(1,Math.sqrt(x[Math.round(r)]/m)),k:'d',n:'before'},{f:r=>Math.min(1,Math.sqrt(y[Math.round(r)]/m)),k:'r',n:'after'}]}}
return{render,hist}
})();
