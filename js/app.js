/* BERSERK: carousel, flip, cheatsheets, trials, rite. */
(function(){
'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],body=document.body,N=CONCEPTS.length;
const cv=$('#hell'),card=$('#card'),abyss=$('#abyss'),menu=$('#menu'),pop=$('#pop'),rail=$('#rail'),beh=$('#behelit');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wrap=i=>(i%N+N)%N,clamp=(v,a,b)=>v<a?a:v>b?b:v,esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let cur=0,view='carousel',panel=0,busy=false;
CONCEPTS.forEach(c=>{c.text=(c.title+' '+c.sec+' '+UNITS[c.unit].join(' ')+' '+c.w+' '+c.f.flat().join(' ')).toLowerCase()});

/* ---------- frames: base64 in script tags, so WebGL stays untainted on file:// ---------- */
const IMG={},wait={},TEX=new Map();
window.FRAME=(id,url)=>{const im=new Image();im.onload=()=>{IMG[id]=im;(wait[id]||[]).forEach(f=>f(im));delete wait[id]};im.src=url};
function frame(id){if(IMG[id])return Promise.resolve(IMG[id]);return new Promise((ok,no)=>{if(wait[id]){wait[id].push(ok);return}wait[id]=[ok];const s=document.createElement('script');s.src='frames/'+id+'.js';s.onerror=()=>{delete wait[id];no(new Error('missing frame '+id))};document.head.appendChild(s)})}
const TH={};function thumb(id){return TH[id]||(TH[id]=new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.src=THUMBS[id]}))}
async function full(i){const id=CONCEPTS[i].id;if(TEX.has(id)){const t=TEX.get(id);TEX.delete(id);TEX.set(id,t);return t}const im=await frame(id);if(TEX.has(id))return TEX.get(id);const t=HELL.tex(im);TEX.set(id,t);if(TEX.size>12){for(const k of TEX.keys()){if(k!==CONCEPTS[cur].id&&k!==id){HELL.free(TEX.get(k));TEX.delete(k);if(k!=='origin')delete IMG[k];break}}}return t}
const TT={};async function small(i){const id=CONCEPTS[i].id;return TT[id]||(TT[id]=HELL.tex(await thumb(id)))}
const warm=()=>{for(const d of[1,-1,2,-2])full(wrap(cur+d)).catch(()=>{})};

/* ---------- render loop: sleeps when nothing moves ---------- */
const H=HELL.S;let tgL=0,tgR=0,anim=null,raf=0,last=0,hold=null,menuT=0,mawT=0;
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(now){raf=0;const dt=Math.min(.05,(now-last)/1000);last=now;const ap=(a,b,k)=>Math.abs(a-b)<.004?b:a+(b-a)*(1-Math.exp(-k*dt));
 H.hL=ap(H.hL,tgL,7);H.hR=ap(H.hR,tgR,7);H.menu=ap(H.menu,menuT,6);H.maw=ap(H.maw,mawT,3.2);
 if(hold){hold.k=Math.min(1,(now-hold.t)/1000);H.hold=hold.k;const b=clamp((hold.k-.22)/.4,0,1);beh.style.opacity=b;beh.style.transform=`scale(${.55+.45*hold.k}) translate(${(Math.random()-.5)*hold.k*9}px,${(Math.random()-.5)*hold.k*9}px)`;}
 else H.hold=ap(H.hold,0,9);
 if(anim&&anim(now))anim=null;
 HELL.draw();if(view==='carousel'&&(anim||hold||tgL||tgR||H.hL||H.hR||H.hold||H.menu||H.maw))kick()}
function tween(ms,fn){return new Promise(ok=>{const t0=performance.now();anim=n=>{const k=Math.min(1,(n-t0)/ms);fn(k);if(k>=1){ok();return true}return false};kick()})}

/* ---------- moving through hell ---------- */
async function settle(i){if(wrap(i)!==cur){unnamed=false;gospel(cur,wrap(i))}cur=wrap(i);const c=CONCEPTS[cur];H.mode=0;H.p=0;HELL.set(await full(cur));cv.setAttribute('aria-label',c.title+'. '+UNITS[c.unit].join(', '));$('#say').textContent=c.title;tally(cur);history.replaceState(null,'','#'+c.id);kick();HELL.draw();warm();name()}
let queued=0;
async function step(d){if(busy){queued=d;return}busy=true;$('#name').classList.add('gone');unnamed=false;gospel(cur,wrap(cur+d));const to=wrap(cur+d),a=await full(cur);let b;try{b=await Promise.race([full(to),new Promise(r=>setTimeout(r,350))])||await small(to)}catch(e){b=await small(to)}
 HELL.set(a,b);H.dir=d;H.seed=Math.random()*40;H.mode=1;await tween(calm?250:1250,k=>{H.p=k<1?.5*k+.5*(1-Math.pow(1-k,2.2)):1});await settle(to);busy=false;if(queued){const q=queued;queued=0;step(q)}}
async function travel(to){if(to===cur)return;busy=true;$('#name').classList.add('gone');unnamed=false;const from=cur,n=Math.abs(to-from);if(calm){await settle(to);busy=false;return}
 const lo=Math.min(from,to),hi=Math.max(from,to);await Promise.all(Array.from({length:hi-lo+1},(_,k)=>small(lo+k)));const A=await full(from),Z=await Promise.race([full(to),new Promise(r=>setTimeout(r,1200))])||TT[CONCEPTS[to].id];const tx=i=>i===from?A:i===to?Z:TT[CONCEPTS[i].id];let lp=from;gospel(from,to,clamp(1100+n*120,1400,7000));
 H.mode=2;await tween(clamp(1100+n*120,1400,7000),k=>{const pos=from+(to-from)*ease(k),f=clamp(Math.floor(pos),lo,hi-1);H.fx=pos-f;H.vel=clamp((pos-lp)*.35,-.22,.22);lp=pos;HELL.set(tx(f),tx(f+1))});
 H.vel=0;H.fx=0;await settle(to);busy=false}

/* ---------- the name of the thing; once struck it stays gone until you leave and return ---------- */
let unnamed=false;const nm=$('#name');
/* heading colour by paper: EST red, MST yellow, both orange */
const asked=(el,c)=>{const P=PYQ[c.id]||[],m=P.some(x=>x.src.startsWith('MST')),e=P.some(x=>!x.src.startsWith('MST'));el.classList.toggle('asked',m||e);el.classList.toggle('mst',m&&!e);el.classList.toggle('both',m&&e)};
function name(){const c=CONCEPTS[cur];asked(nm,c);if(nm.dataset.i!==String(cur)||nm.classList.contains('struck')){nm.dataset.i=cur;nm.innerHTML='<span>'+esc(c.title)+'</span>';nm.classList.remove('struck');const sp=$('span',nm);nm.style.setProperty('--k',1);const w=sp.offsetWidth;nm.style.setProperty('--k',Math.min(1,innerWidth*.8/w))}
 if(unnamed)nm.classList.add('struck');else requestAnimationFrame(()=>{if(!busy)nm.classList.remove('gone')})}
nm.addEventListener('click',()=>{unnamed=true;nm.classList.add('struck','gone');cv.focus({preventScroll:true})});
nm.addEventListener('pointerenter',()=>edges('C'));

/* ---------- the river: how far through hell you are ---------- */
const styx=$('#styx'),lava=$('canvas',styx),lx2=lava.getContext('2d'),tear=$('.tear',styx),LW=lava.width,LH=lava.height,limg=lx2.createImageData(LW,LH);let flow=0,ftw=null,idle=0,lraf=0,ltime=0;
const RN=new Float32Array(4096);for(let i=0;i<4096;i++)RN[i]=Math.random();
function vn(x,y){const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(i,j)=>RN[(i*57+j*131)&4095];return(h(X,Y)*(1-a)+h(X+1,Y)*a)*(1-b)+(h(X,Y+1)*(1-a)+h(X+1,Y+1)*a)*b}
const LAVA=(()=>{const o=new Uint8Array(256*3),S=[[0,14,3,3],[60,60,4,4],[105,150,12,6],[150,232,50,8],[200,255,140,28],[255,255,236,150]];for(let i=0;i<256;i++){let k=0;while(k<4&&S[k+1][0]<i)k++;const t=(i-S[k][0])/(S[k+1][0]-S[k][0]);for(let q=0;q<3;q++)o[i*3+q]=S[k][q+1]+(S[k+1][q+1]-S[k][q+1])*t}return o})();
function river(now){const t=now/1000,e=flow*LW;for(let x=0;x<LW;x++)for(let y=0;y<LH;y++){const q=(y*LW+x)*4,d=e-x;let v;if(d>0){const w=vn(x*.02-t*.9,y*.22+t*.1),n=vn(x*.055-t*1.5+w*3,y*.5);v=70+150*(n*.6+w*.5)-(y<2?40*(1-n):0)+Math.max(0,1-d/40)*90}else v=10+26*vn(x*.07,y*.6)+Math.max(0,1+d/14)*70;v=Math.max(0,Math.min(255,v|0))*3;limg.data[q]=LAVA[v];limg.data[q+1]=LAVA[v+1];limg.data[q+2]=LAVA[v+2];limg.data[q+3]=255}lx2.putImageData(limg,0,0);tear.style.transform=`translateX(${clamp(flow*innerWidth,innerHeight*.02,innerWidth-innerHeight*.02)}px)`}
function runLava(now){lraf=0;if(ftw){const k=Math.min(1,(now-ftw.t)/ftw.ms);flow=ftw.a+(ftw.b-ftw.a)*ease(k);if(k>=1){ftw=null;setTimeout(()=>{if(!ftw)tear.classList.remove('weep')},500)}}
 if(now-ltime>33){ltime=now;river(now)}const asleep=now-idle>2000&&!ftw;styx.classList.toggle('dim',asleep);if(!(asleep&&now-idle>2900)&&(view==='carousel'||ftw)&&!calm)lraf=requestAnimationFrame(runLava);else river(now)}
function wake(){idle=performance.now();styx.classList.remove('dim');if(!lraf&&view==='carousel')lraf=requestAnimationFrame(runLava);clearTimeout(wake.t);wake.t=setTimeout(()=>styx.classList.add('dim'),2000)}
let gk='';function gospel(a,b,ms=1150){const key=a+'>'+b;if(key===gk)return;gk=key;setTimeout(()=>gk='',ms+400);const A=flow,B=b/(N-1);if(A===B)return;if(calm){flow=B;river(0);return}ftw={a:A,b:B,t:performance.now(),ms};tear.classList.toggle('weep',B>A);wake()}
/* drag the Behelit along the river: it catches on every topic, and names the one it would drop you at */
const num=$('.num',tear),seek=$('.seekto',tear);let drag=null;
function tally(i){num.textContent=i}
tear.addEventListener('pointerdown',e=>{if(e.button||busy||menuT||view!=='carousel')return;e.stopPropagation();e.preventDefault();tear.setPointerCapture(e.pointerId);drag={i:cur};ftw=null;tear.classList.add('drag');edges('C');haul(e)});
function haul(e){const i=Math.round(clamp(e.clientX/innerWidth,0,1)*(N-1));if(i!==drag.i){tear.classList.toggle('weep',i>drag.i);clearTimeout(drag.t);drag.t=setTimeout(()=>{if(drag)tear.classList.remove('weep')},260);drag.i=i}flow=i/(N-1);tally(i);seek.textContent=CONCEPTS[i].title;asked(seek,CONCEPTS[i]);wake();river(performance.now());const half=seek.offsetWidth/2,x=flow*innerWidth,m=innerHeight*.02;seek.style.setProperty('--x',clamp(x,half+m,innerWidth-half-m)-clamp(x,m,innerWidth-m)+'px')}
tear.addEventListener('pointermove',e=>{if(drag){e.stopPropagation();haul(e)}});
async function drop(){if(!drag)return;const to=drag.i;clearTimeout(drag.t);drag=null;tear.classList.remove('drag','weep');if(to!==cur){const fwd=to>cur;if(fwd)tear.classList.add('weep');await travel(to);if(fwd)setTimeout(()=>tear.classList.remove('weep'),400)}}
tear.addEventListener('pointerup',drop);tear.addEventListener('pointercancel',()=>{if(!drag)return;drag=null;tear.classList.remove('drag','weep');flow=cur/(N-1);tally(cur);river(performance.now())});
let wx=-1,wy=-1;addEventListener('pointermove',e=>{if(e.clientX===wx&&e.clientY===wy)return;wx=e.clientX;wy=e.clientY;wake()},{passive:true});for(const ev of['pointerdown','keydown','wheel','touchstart'])addEventListener(ev,wake,{passive:true});
addEventListener('resize',()=>river(performance.now()));

/* ---------- pointer on the carousel ---------- */
const zone=x=>x<innerWidth*.17?'L':x>innerWidth*.83?'R':'C';let down=null;
function edges(z){body.classList.toggle('edgeL',z==='L');body.classList.toggle('edgeR',z==='R');tgL=z==='L'?1:0;tgR=z==='R'?1:0;kick()}
cv.addEventListener('pointermove',e=>{if(menuT)return;if(!hold)edges(e.pointerType==='touch'?'C':zone(e.clientX));if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>14){unhold();down.moved=true}});
cv.addEventListener('pointerleave',()=>{edges('C')});
cv.addEventListener('pointerdown',e=>{if(e.button||menuT||busy&&zone(e.clientX)==='C')return;try{cv.setPointerCapture(e.pointerId)}catch(x){}down={x:e.clientX,y:e.clientY,t:performance.now(),z:zone(e.clientX)};if(down.z==='C'){down.timer=setTimeout(()=>{if(!down||down.moved)return;hold={t:performance.now()-200,k:.2};body.classList.add('holding');beh.classList.remove('scream','glide');kick();down.timer=setTimeout(()=>{if(hold)summon()},800)},200)}});
function unhold(){if(down)clearTimeout(down.timer);if(hold){hold=null;body.classList.remove('holding');beh.style.opacity=0;kick()}}
cv.addEventListener('pointerup',e=>{const d=down;if(!d)return;const held=!!hold&&performance.now()-d.t>380;unhold();down=null;if(menuT)return;const dx=e.clientX-d.x;if(d.moved){if(e.pointerType==='touch'&&Math.abs(dx)>50)step(dx<0?1:-1);return}if(d.z==='L')step(-1);else if(d.z==='R')step(1);else if(!held&&!busy)flip()});
cv.addEventListener('pointercancel',()=>{unhold();down=null});
cv.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- the behelit opens: histogram / function / search ---------- */
function summon(){hold=null;H.menu=1;H.hold=0;down=null;body.classList.remove('holding');beh.classList.add('scream');beh.style.transform='scale(.9)';beh.style.opacity=1;openMenu()}
function openMenu(){if(view!=='carousel')return;body.classList.add('menued');edges('C');menuT=1;menu.hidden=false;beh.style.opacity=1;beh.style.transform='scale(.9)';beh.classList.add('scream');$('#q').value='';hits('');setTimeout(()=>$('#q').focus(),60);kick()}
function closeMenu(){beh.classList.remove('glide');body.classList.remove('menued');menuT=0;menu.hidden=true;pop.hidden=true;beh.style.opacity=0;cv.focus({preventScroll:true});kick()}
menu.addEventListener('click',e=>{const o=e.target.closest('.opt');if(o){({hist:popHist,func:popFunc,star:openMaw})[o.dataset.o]();return}const li=e.target.closest('li');if(li){go(+li.dataset.i);return}if(!e.target.closest('.seek'))closeMenu()});
let found=[],sel=0;
const ALIAS={fft:'dft',fourier:'dft',clahe:'localhist',prewitt:'edges',sobel:'gradient',roberts:'gradient',rle:'compression',jpeg:'compression',skeleton:'thinning',pruning:'thinning',relu:'neuron',sigmoid:'neuron',backprop:'gradientdescent',sgd:'gradientdescent',precision:'metrics',recall:'metrics',ncut:'graphcut',seed:'regiongrow',quadtree:'splitmerge',turbulence:'degradation',motion:'degradation','contraharmonic':'meanfilters',alpha:'orderstats',cmy:'cmyk',mach:'perception',nyquist:'sampling',marr:'log2',log:'log'};
function hits(q){q=q.trim().toLowerCase();sel=0;if(!q)found=[];else found=CONCEPTS.map((c,i)=>{const t=c.title.toLowerCase();let s=0;if(t.startsWith(q))s=100;else if(t.split(/[\s\-/:]+/).some(w=>w.startsWith(q)))s=80;else if(t.includes(q)||c.id.includes(q))s=60;else if(c.sec.toLowerCase().includes(q))s=30;else if(q.length>2&&c.text.includes(q))s=10;for(const k in ALIAS)if(q.length>2&&k.startsWith(q)&&ALIAS[k]===c.id)s=Math.max(s,90);return{i,s}}).filter(o=>o.s).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,7);
 $('#hits').innerHTML=found.map((o,k)=>`<li data-i="${o.i}" class="${k===sel?'on':''}">${esc(CONCEPTS[o.i].title)}<small>${UNITS[CONCEPTS[o.i].unit][0]} / ${esc(CONCEPTS[o.i].sec)}</small></li>`).join('')||(q?'<li>No such soul in this hell</li>':'')}
$('#q').addEventListener('input',e=>hits(e.target.value));
$('#q').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!found.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+found.length)%found.length;$$('#hits li').forEach((l,k)=>l.classList.toggle('on',k===sel))}else if(e.key==='Enter'&&found[sel]){e.preventDefault();go(found[sel].i)}e.stopPropagation();if(e.key==='Escape')closeMenu()});
function go(i){if(!(i>=0))return;closeMenu();travel(i)}

/* ---------- popups ---------- */
function histOf(im){const c=document.createElement('canvas');c.width=336;c.height=188;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,336,188);const d=x.getImageData(0,0,336,188).data,h=new Float32Array(256);let m=0,q=0;const n=d.length/4;for(let i=0;i<d.length;i+=4){const v=.299*d[i]+.587*d[i+1]+.114*d[i+2];h[Math.min(255,v+.5|0)]++;m+=v;q+=v*v}m/=n;let e=0;for(let i=0;i<256;i++){h[i]/=n;if(h[i])e-=h[i]*Math.log2(h[i])}return{h,mean:m,sd:Math.sqrt(Math.max(0,q/n-m*m)),ent:e}}
let H0=null;async function base(){return H0||(H0=histOf(await frame('origin')))}
function showPop(html){pop.hidden=false;$('.pop-in').innerHTML=html}
async function popHist(){const c=CONCEPTS[cur],a=await base(),b=histOf(await frame(c.id));const st=s=>`mean ${s.mean.toFixed(1)}&nbsp;&nbsp; σ ${s.sd.toFixed(1)}&nbsp;&nbsp; entropy ${s.ent.toFixed(2)} bits`;
 showPop(`<h2>${esc(c.title)}</h2><div class="row"><div><h3>image.png</h3><div class="g0"></div><p class="ml st">${st(a)}</p></div><div><h3>after the rite</h3><div class="g1"></div><p class="ml st">${st(b)}</p></div></div>`);
 const g={x:[0,255],y:[0,1],xl:'intensity r',yl:'√ p(r), scaled',c:[],hb:1};PLOT.render($('.g0',pop),Object.assign({hc:'#e6dfd2'},g),{h:a.h});PLOT.render($('.g1',pop),Object.assign({hc:'#f0202c'},g),{h:b.h})}
async function popFunc(){const c=CONCEPTS[cur],p=defs(c),a=await base();const g=c.g&&c.g(p,{h:a.h});showPop(`<h2>${esc(c.title)}</h2><div class="row${g||c.k?'':' one'}"><div class="tex" style="font-size:1.25em">${tex(c)}</div><div><div class="gbox"></div>${kers(c)}</div></div>`);PLOT.render($('.gbox',pop),g,{h:a.h})}
pop.addEventListener('click',e=>{if(e.target===pop)pop.hidden=true});

/* ---------- text ---------- */
let STARS=[];try{STARS=JSON.parse(localStorage.getItem('berserk.stars')||'[]')}catch(x){}
const keep=()=>{try{localStorage.setItem('berserk.stars',JSON.stringify(STARS))}catch(x){}};
const REG=[],PENTA='<img src="assets/art/star.webp" alt="" draggable="false">';
function star(k,key,id){const on=STARS.some(s=>s.k===k&&s.key===key);REG.push({k,key,id});return`<button class="star" data-s="${REG.length-1}" aria-pressed="${on}" aria-label="Star">${PENTA}</button>`}
const KT={};function ktx(s,d){const k=(d?'D':'I')+s;if(!KT[k])try{KT[k]=katex.renderToString(s,{displayMode:!!d,throwOnError:false,strict:'ignore'}).replace(/katex-display/g,'kd')}catch(e){KT[k]=esc(s)}return KT[k]}
function md(s){const T=[];s=s.replace(/\$([^$]+)\$/g,(_,t)=>{T.push(ktx(t));return'\u0001'+(T.length-1)+'\u0002'});s=esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');return s.replace(/\u0001(\d+)\u0002/g,(_,i)=>T[i])}
const tex=c=>c.t.map(([l,t])=>`<div>${l?`<small>${esc(l)}</small>`:''}${ktx('\\displaystyle '+t)}${star('fn',c.id+'|'+t,c.id)}</div>`).join('');
const kers=c=>c.k?`<div class="kers">${c.k.map(([n,m])=>`<div class="ker"><table>${m.map(r=>'<tr>'+r.map(v=>`<td class="${v<0?'neg':v===0||v==='0'?'z':''}">${v}</td>`).join('')+'</tr>').join('')}</table><small>${esc(n)}</small></div>`).join('')}</div>`:'';
const spaced=s=>[...s].map((ch,i)=>(i*7)%11===3?`<s>${ch}</s>`:ch).join('');
const CROSS='<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M8 0h4v18h7v4h-7v8H8v-8H1v-4h7z"/></svg>';
const BRAND='<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M50 6V112M50 46L16 14M50 46L84 14M50 46L22 76M50 46L78 76M34 98L50 112L66 98"/></svg>';
const SIGIL=(()=>{const P=[];for(let i=0;i<5;i++){const a=Math.PI/2+i*4*Math.PI/5;P.push((100+78*Math.cos(a)).toFixed(1)+' '+(100+78*Math.sin(a)).toFixed(1))}let t='';for(let i=0;i<60;i++){const a=i*Math.PI/30,r=i%5?92:86;t+=`M${(100+r*Math.cos(a)).toFixed(1)} ${(100+r*Math.sin(a)).toFixed(1)}L${(100+96*Math.cos(a)).toFixed(1)} ${(100+96*Math.sin(a)).toFixed(1)}`}return`<svg class="sigil" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="78"/><path d="M${P.join('L')}Z"/><path d="${t}"/></svg>`})();
const ARTS=[['guts',1],['armor',1],['struggler',.9],['entrails',.62],['guts_bust',.95],['armor_face',.9],['apostle',.95],['witness',.95]];
const defs=c=>{const p={};for(const a of c.p)p[a[0]]=Array.isArray(a[2])?a[3]:a[2]==='pt'?a[3].slice():a[5];Object.assign(p,c.F||{});for(const k in p)if(Array.isArray(p[k]))p[k]=p[k].slice();return p};

/* shrink-to-fit: nothing may scroll */
function fit(el,min=.55,max=1,kids){const wide=kids?()=>kids.some(x=>x.scrollWidth>x.clientWidth+2):()=>false;if(!el)return;el.style.fontSize='';const base=parseFloat(getComputedStyle(el).fontSize);let k=max;el.style.fontSize=base*k+'px';while(k>min&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1||wide())){k-=.03;el.style.fontSize=base*k+'px'}}
function fitW(el,max){el.style.transform=el.style.transformOrigin='';const w=el.offsetWidth;if(w>max)el.style.transformOrigin='0 50%',el.style.transform=`scale(${max/w})`,el.style.marginBottom=-(el.offsetHeight*(1-max/w))*.8+'px';else el.style.marginBottom=''}

/* ---------- building the sheet ---------- */
const cite=h=>h.replace(/\u27e6([^\u27e7]+)\u27e7/g,(_,r)=>r==='x'?'<i class="nope">not in slides</i>':`<button class="cite" data-c="${r}">${r.split(';').map(p=>{const[d,n]=p.split(':');return'deck '+d+', slide '+n.replace(/-/g,'\u2013').replace(/,/g,', ')}).join('; ')}</button>`);
const prose=t=>{t=String(t);return cite(t[0]==='§'?t.slice(1):md(t))};
function terms(html,id){let i=0;return html.replace(/<b>/g,()=>`<b class="term" role="button" tabindex="0" data-i="${i++}">`)}
const numsOf=id=>[...(NUM[id]||[]),...(OWN[id]||[])];
function exams(c){const out=[];let g=null;for(const x of numsOf(c.id)){if(g&&(x.join||x.own&&g.items[0].own&&g.items.length<2&&x.s.length<5&&g.items[0].s.length<5))g.items.push(x);else out.push(g={h:'Numericals',items:[x]})}
 const P=PYQ[c.id]||[];for(const x of P)if(x.s)out.push({h:'Pyqs',items:[x]});const open=P.filter(x=>!x.s);for(let i=0;i<open.length;i+=3)out.push({h:'Pyqs',items:open.slice(i,i+3)});return out}
const ROM=['I','II','III','IV','V','VI'];
const qkey=(k,x,id)=>k==='num'?id+'|'+(x.own?x.q.slice(0,40):x.src):x.src+'|'+x.q.slice(0,40);
function article(x,r,solo,k,id){const long=x.cols||x.s&&x.s.length>4;return`<article class="q${solo?' solo':''}${long?' long':''}${x.wide?' wide':''}${x.s?'':' bare'}"${x.s?' tabindex="0"':''}><div class="ask"><span class="n">${r}</span>${star(k,qkey(k,x,id),id)}<small class="src">${esc(x.src)}</small><p>${prose(x.q)}</p>${x.made?'<small class="made">Generated by Claude</small>':''}</div>${x.s?`<ol>${x.s.map(t=>`<li>${prose(t)}</li>`).join('')}${x.a?`<li class="ans">${prose(x.a)}${x.gen?'<small class="gen">Generated by Claude, not present in the answer key</small>':''}</li>`:''}</ol><button class="go">Next step</button>`:''}</article>`}
async function sheet(){const c=CONCEPTS[cur],u=UNITS[c.unit],v=cur%3,[an,as]=ARTS[cur%ARTS.length],p=defs(c),th=THUMBS,ex=exams(c),PL=PLAIN[c.id],secs=[null,...(PL?['easy','scratch']:[]),...(c.fx==='raw'?[]:['sim']),...ex.filter(e=>e.h==='Numericals'),...ex.filter(e=>e.h==='Pyqs')],ps=secs.map(e=>!e?'Cheatsheet':e==='sim'?'Simulation':e==='easy'?'Explained Easy':e==='scratch'?'Scratch Math':e.h);
 const top=()=>`<header class="ml"><span><b>(un)holy &nbsp;i m a g e &nbsp; p r o cess i n g</b></span><span>${spaced(u[0])} <b>/ ${esc(u[1])}</b></span><span>${cur?'verse '+cur+' of '+(N-1):'prologue'}</span><button class="brand" aria-label="Back to the image">${BRAND}</button></header>`;
 let h=`<section class="panel poster v${v}" style="top:0">${SIGIL}${top()}<h1 class="title">${esc(c.title)}</h1><div class="cols">
 <div class="cA"><p class="what">${terms(md(c.w))}</p><div class="tex">${tex(c)}</div></div>
 <div class="cB"><img class="art" src="assets/art/${an}.webp" alt="" style="height:${128*as}%;${cur%2?'transform:translateX(-50%) scaleX(-1)':''}"><div class="plates"><figure class="pre"><figcaption>before</figcaption><img src="${th.origin}" alt="original"></figure><figure class="post" tabindex="0" role="button" aria-label="Back to the full image"><figcaption>after</figcaption><img src="${(IMG[c.id]||{}).src||th[c.id]}" alt="${esc(c.title)} applied"></figure></div></div>
 <div class="cC"><div class="gbox"></div>${kers(c)}<p class="trap">${CROSS}<span>${md(c.x)}</span></p></div></div>
 <div class="band"><span>${esc(u[0])}</span><span>${esc(c.sec)}</span><span>no mercy for the unprepared</span></div><h2 class="cry">${esc(c.cry)}</h2>
 <dl class="facts">${c.f.map(([k,t])=>`<div><dt>${esc(k)}</dt><dd>${md(t)}</dd></div>`).join('')}</dl>
 <footer class="ml"><span>berserk</span><i></i><span><b>${ps.length>1?'scroll to descend':''}</b></span></footer></section>`;
 const cnt={};secs.forEach((e,k)=>{if(!e||e==='sim')return;if(e==='easy'||e==='scratch'){h+=plainPanel(e,PL,c,u,k);return}const solo=e.items.length===1&&!!e.items[0].s,any=e.items.some(x=>x.s);h+=`<section class="panel trials" style="top:${100*k}%"><img class="art" src="assets/art/${ARTS[(cur+3+k)%ARTS.length][0]}.webp" alt=""><div class="hd"><h1>${e.h}</h1><span class="ml"><b>${esc(c.title)}</b> / ${esc(u[0])}</span></div><div class="qs">${e.items.map(x=>article(x,ROM[cnt[e.h]=(cnt[e.h]??-1)+1]||'',solo,e.h==='Pyqs'?'pyq':'num',c.id)).join('')}</div><div class="acts">${any?'<button data-a="all">Confess everything</button><button data-a="none">Hide it all</button>':''}</div></section>`});
 if(c.fx!=='raw')h+=`<section class="panel rite" style="top:${100*secs.indexOf('sim')}%"><div class="hd"><h1>Simulation</h1><span class="ml"><b>${esc(c.title)}</b> / image.png, live</span></div><div class="view"><canvas width="671" height="376"></canvas><div class="busy"></div></div><div class="side"><div class="knobs"></div><div class="plots"></div><div class="read"></div></div><div class="acts"><button data-a="orig">Hold to see the original</button><button data-a="reset">Reset</button></div></section>`;
 hush();abyss.innerHTML=h;rail.innerHTML=ps.map((x,i)=>`<button data-p="${i}" title="${x}" aria-label="${x}">${CROSS}</button>`).join('');
 rail.style.fontSize=`min(1vw,1.76vh,${((92/ps.length-.9)/4.2).toFixed(3)}vh)`;abyss.dataset.n=ps.length;abyss.dataset.rite=secs.indexOf('sim');panel=Math.min(panel,ps.length-1);place();
 const a=await base();PLOT.render($('.poster .gbox'),c.g?c.g(p,{h:a.h}):null,{h:a.h});if(!c.g&&!c.k){const b=histOf(await frame(c.id));PLOT.render($('.poster .gbox'),PLOT.hist(a.h,b.h),{})}
 const po=$('.poster .post img');frame(c.id).then(im=>{if(po.isConnected)po.src=im.src});
 wire(c,p);await document.fonts.ready;layout()}
/* explained easy, and the math worked out from nothing */
const EASY=['The problem','The idea','How it is built','What you get'];
function chalk(list,cls,say){return`<h2>${say}</h2>`+list.map((t,i)=>{const k=t.indexOf(' ~ '),tex=k<0?t:t.slice(0,k),note=k<0?'':t.slice(k+3);return`<div class="st ${cls}${cls==='use'&&i===list.length-1?' end':''}"><b class="no">${i+1}</b><div class="in">${tex.trim()?`<div class="fx">${ktx('\\displaystyle '+tex)}</div>`:''}${note?`<p>${md(note)}</p>`:''}</div></div>`}).join('')}
function plainPanel(kind,L,c,u,k){const hd=t=>`<div class="hd"><h1>${t}</h1><span class="ml"><b>${esc(c.title)}</b> / ${esc(u[0])}</span></div>`;
 if(kind==='easy')return`<section class="panel easy" style="top:${100*k}%">${hd('Explained Easy')}<div class="ez"><div class="ezt">${L.e.map((t,i)=>`<section><h2>${EASY[i]}</h2><p>${md(t)}</p></section>`).join('')}</div><div class="ezp">${PIC.DRAW(L.p())}</div></div></section>`;
 return`<section class="panel scratch" style="top:${100*k}%">${hd('Scratch Math')}<div class="board"><div class="slate"><div class="col"><h2>What the letters mean</h2><dl>${L.k.map(t=>{const i=t.indexOf(' ~ ');return`<div><dt>${ktx(t.slice(0,i))}</dt><dd>${md(t.slice(i+3))}</dd></div>`}).join('')}</dl></div><div class="col">${chalk(L.b,'build','Building the formula')}</div><div class="col">${chalk(L.u,'use','Using it')}</div></div></div></section>`}
/* the slate: click to zoom in on that spot, drag to move about, click again to see it all */
function slate(bd){const s=$('.slate',bd);let z=1,x=0,y=0,d=null,moved=false;
 const put=ease=>{x=clamp(x,bd.clientWidth*(1-z),0);y=clamp(y,bd.clientHeight*(1-z),0);s.style.transition=ease&&!calm?'transform .42s cubic-bezier(.16,1,.3,1)':'none';s.style.transform=z===1?'':`translate(${x}px,${y}px) scale(${z})`;bd.classList.toggle('in',z>1)};
 bd.out=()=>{z=1;x=y=0;put(true)};
 bd.onpointerdown=e=>{moved=false;if(e.button||z===1)return;bd.setPointerCapture(e.pointerId);d={px:e.clientX,py:e.clientY,x,y}};
 bd.onpointermove=e=>{if(!d)return;if(Math.hypot(e.clientX-d.px,e.clientY-d.py)>5)moved=true;if(moved){x=d.x+e.clientX-d.px;y=d.y+e.clientY-d.py;put()}};
 bd.onpointerup=bd.onpointercancel=()=>{d=null};
 bd.onclick=e=>{if(spent||moved)return;if(z>1){bd.out();return}const r=bd.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top,f=parseFloat(getComputedStyle($('.st p',s)||s).fontSize);z=clamp(innerHeight*.034/f,1.7,3.2);x=bd.clientWidth/2-cx*z;y=bd.clientHeight/2-cy*z;put(true)};
 bd.tabIndex=0}
function layout(){const P=$('.poster');if(!P)return;const ps=getComputedStyle(P),W=P.clientWidth-parseFloat(ps.paddingLeft)-parseFloat(ps.paddingRight),em=parseFloat(getComputedStyle(P).fontSize);fitW($('.title',P),W*.93);const cy=$('.cry',P);cy.style.transform='';cy.style.fontSize='';let w=cy.offsetWidth;const f0=parseFloat(getComputedStyle(cy).fontSize),g=clamp(W/w/1.45,.6,1.18);cy.style.fontSize=f0*g+'px';w=cy.offsetWidth;cy.style.transform=`scale(${Math.min(W/w,1.75)},1)`;
 fit($('.facts',P),.6,1.18);const C=$('.cC',P),gb=$('.gbox',P);gb.style.height='';const A=$('.cA',P);fit(A,.5,1.7);const sv=$('svg',gb);C.style.fontSize='';if(sv){sv.style.height='';let mh=sv.getBoundingClientRect().height;while(C.scrollHeight>C.clientHeight+1&&mh>em*6){mh-=8;sv.style.height=mh+'px'}}fit(C,.55,sv&&sv.classList.contains('plot')?1.12:1.5);
 $$('.ezt').forEach(t=>fit(t,.5,1.9));$$('.slate').forEach(t=>{t.style.transform='';t.parentElement.out&&t.parentElement.out();fit(t,.4,1.75,$$('.fx,dt,dd',t))});$$('.q').forEach(q=>fit(q,.34,1.45,$$('li,p,pre',q)));const s=$('.side');if(s)fit($('.read',s),.7)}
let rz;addEventListener('resize',()=>{HELL.size();kick();HELL.draw();clearTimeout(rz);rz=setTimeout(()=>{if(view==='sheet')layout()},120)});

/* ---------- flip ---------- */
async function flip(){if(busy)return;busy=true;edges('C');panel=0;tgL=tgR=0;await sheet();body.classList.add('flipping');layout();await spin(0,180);view='sheet';body.className='sheet';rail.hidden=false;busy=false;layout();rite&&rite.start()}
async function unflip(){if(busy||view!=='sheet')return;closeSlides();hush();busy=true;panel=0;place();rail.hidden=true;body.className='flipping';await spin(180,0);view='carousel';body.className='carousel';abyss.innerHTML='';rite=null;busy=false;await settle(cur);wake();cv.focus({preventScroll:true})}
function spin(a,b){if(calm)return card.animate([{opacity:1},{opacity:.2},{opacity:1}],{duration:200}).finished;const mid=(a+b)/2;const f=card.animate([{transform:`rotateY(${a}deg)`,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translateZ(-520px) rotateY(${mid}deg)`,easing:'cubic-bezier(.1,.5,.2,1)'},{transform:`rotateY(${b}deg)`}],{duration:780,fill:'none'});card.style.transform=`rotateY(${b}deg)`;return f.finished.then(()=>{card.style.transform=''})}

/* ---------- sheet navigation ---------- */
let lock=0;
/* Chrome sends pointermove for a still cursor whenever something animates under it; only a changed position counts */
function budged(e){const k=e.clientX+','+e.clientY,m=budged.k!==undefined&&budged.k!==k;budged.k=k;return m}
for(const el of[$('.back'),$('#stage'),document.scrollingElement])el.addEventListener('scroll',()=>{el.scrollTop=0;el.scrollLeft=0});addEventListener('scroll',()=>scrollTo(0,0));
function place(){abyss.style.transform=`translateY(${-100*panel}%)`;$$('#rail button').forEach((b,i)=>b.setAttribute('aria-current',i===panel));$$('.panel').forEach(s=>{s.inert=Math.round(parseFloat(s.style.top)/100)!==panel;if(s.inert){const b=$('.board.in',s);if(b)b.out()}})}
function descend(d){hush();const n=+abyss.dataset.n,t=clamp(panel+d,0,n-1);if(t!==panel){panel=t;place();if(rite)rite.start()}}
addEventListener('wheel',e=>{e.preventDefault();if(RL&&!SL&&Math.abs(e.deltaY)>5){const n=performance.now();if(n>lock){lock=n+520;relicTurn(Math.sign(e.deltaY))}return}if(view!=='sheet'||Math.abs(e.deltaY)<6)return;hush();if(SL)return;const n=performance.now();if(n<lock)return;lock=n+750;descend(Math.sign(e.deltaY))},{passive:false});
let ty=null;addEventListener('touchstart',e=>{ty=view==='sheet'&&!e.target.closest('input,canvas,#codex')?e.touches[0].clientY:null},{passive:true});addEventListener('touchend',e=>{if(ty===null)return;const d=ty-e.changedTouches[0].clientY;if(Math.abs(d)>60)descend(Math.sign(d));ty=null},{passive:true});
rail.addEventListener('click',e=>{const b=e.target.closest('button');if(b)descend(+b.dataset.p-panel)});
async function turn(d){if(busy)return;busy=true;const keep=panel;await settle(cur+d);await full(cur);panel=keep;await sheet();busy=false;if(rite)rite.start()}
addEventListener('keydown',e=>{if(e.target.matches('#q'))return;const k=e.key,rng=e.target.matches('input[type=range]');if(SL){if(k==='Escape')SL.focus?focusSlide():closeSlides();else if(k==='ArrowLeft'||k==='ArrowUp')leaf(-1,k==='ArrowUp'?'u':'l');else if(k==='ArrowRight'||k==='ArrowDown')leaf(1,k==='ArrowDown'?'d':'r');else if(k==='Enter'||k===' ')focusSlide();else return;e.preventDefault();return}if(RL){if(k==='Escape')closeRelic();else if(k==='ArrowRight'||k==='ArrowDown')relicTurn(1);else if(k==='ArrowLeft'||k==='ArrowUp')relicTurn(-1);return}if(M){if(k==='Escape')closeMaw();return}hush();
 if(!pop.hidden){if(k==='Escape')pop.hidden=true;return}
 if(menuT){if(k==='Escape')closeMenu();return}
 if(view==='carousel'){if(k==='ArrowRight')step(1);else if(k==='ArrowLeft')step(-1);else if(k==='Enter'||k===' '){e.preventDefault();flip()}else if(k==='/'||k==='m'){e.preventDefault();openMenu()}}
 else{if(k==='Escape')unflip();else if(rng)return;else if(k==='ArrowDown'||k==='PageDown')descend(1);else if(k==='ArrowUp'||k==='PageUp')descend(-1);else if(k==='ArrowRight')turn(1);else if(k==='ArrowLeft')turn(-1)}});

/* ---------- sheet interactions ---------- */
let rite=null;
function wireQ(root){$$('.q:not(.bare)',root).forEach(q=>{const L=$$('ol>li',q),g=$('.go',q),ans=!!$('.ans',q),upd=()=>{const n=L.filter(l=>l.classList.contains('on')).length;g.textContent=n===L.length?'It is finished':ans&&n===L.length-1?'Reveal the answer':'Next step'};q.nx=()=>{const l=L.find(l=>!l.classList.contains('on'));if(l)l.classList.add('on');upd()};q.onclick=()=>{if(!spent)q.nx()};q.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();q.nx()}};q.upd=upd});}
function wire(c,p0){
 $$('.poster .brand,.poster .post').forEach(b=>{b.onclick=unflip;b.onkeydown=e=>{if(e.key==='Enter')unflip()}});
 wireQ(abyss);$$('.board').forEach(slate);
 $$('.trials .acts').forEach(ta=>ta.onclick=e=>{const a=e.target.dataset.a;if(!a)return;$$('.q:not(.bare)',ta.parentElement).forEach(q=>{$$('ol>li',q).forEach((l,i)=>{l.style.transitionDelay=a==='all'?i*50+'ms':'';l.classList.toggle('on',a==='all')});q.upd()})});
 $$('.term').forEach(t=>{t.onclick=()=>{if(!spent)define(t,c)};t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();define(t,c)}}});
 const RT=$('.rite');if(RT)rite=mkRite(c,p0,RT)}

/* ---------- highlighted words: click = definition in place, hold = formulas ---------- */
let spent=false;const rune=$('#rune');
function define(t,c){const g=(GLOSS[c.id]||[])[+t.dataset.i];if(!g)return;if(t.word==null)t.word=t.innerHTML;const on=t.classList.toggle('told');t.innerHTML=on?md(g[0]):t.word;const A=$('.cA');if(A)fit(A,.45,1.7)}
function invoke(t){const c=CONCEPTS[cur],g=(GLOSS[c.id]||[])[+t.dataset.i]||[],L=g.length>1?g.slice(1):c.t.map(x=>x[1]);const w=document.createElement('div');w.innerHTML=t.word!=null?t.word:t.innerHTML;rune.innerHTML=`<small>${w.innerHTML}</small>${L.map(x=>`<div>${ktx('\\displaystyle '+x)}</div>`).join('')}`;rune.hidden=false;const r=t.getClientRects()[0]||t.getBoundingClientRect(),b=rune.getBoundingClientRect(),m=innerHeight*.02;let x=clamp(r.left+r.width/2-b.width/2,m,innerWidth-b.width-m),y=r.bottom+m;if(y+b.height>innerHeight-m)y=Math.max(m,r.top-b.height-m);rune.style.left=x+'px';rune.style.top=y+'px';rune.animate([{opacity:0,transform:'scale(.9)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'none'}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)'})}
function hush(){rune.hidden=true}

/* ---------- a citation opens the slide it came from ---------- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.cite');if(!b)return;e.stopPropagation();e.preventDefault();const L=[];for(const p of b.dataset.c.split(';')){const[d,r]=p.split(':');for(const q of r.split(',')){const[a,z]=q.split('-').map(Number);for(let i=a;i<=(z||a);i++)L.push(`slides/${d}/${i}.webp`)}}const own=u=>Object.keys(SLIDE_MAP).find(k=>slidesOf(k).includes(u))||CONCEPTS[cur].id;SL={id:'*',L,ids:L.map(own),i:0,focus:false};codex.classList.remove('focus');codex.hidden=false;tks.innerHTML=L.map(()=>'<i></i>').join('');page(0);rise(win)},true);

/* ---------- press and hold on the notes: the slides rise ---------- */
const ring=$('#ring');let press=null;
abyss.addEventListener('pointerdown',e=>{hush();spent=false;if(e.button||busy)return;const term=e.target.closest('.term');if(!term&&e.target.closest('button,input,canvas,.post'))return;const ms=term?420:700;ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';if(!term)ring.classList.add('on');press={x:e.clientX,y:e.clientY,t:setTimeout(()=>{press=null;spent=true;ring.classList.remove('on');if(term)invoke(term);else openSlides()},ms)}});
function unpress(){if(press){clearTimeout(press.t);press=null}ring.classList.remove('on')}
addEventListener('pointerup',unpress);addEventListener('pointercancel',unpress);addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)unpress()});
const codex=$('#codex'),win=$('.win',codex),sim=$('img',win),tks=$('.ticks',win),seen={};let SL=null;
function openSlides(){const id=CONCEPTS[cur].id,L=slidesOf(id);if(!L.length)return;SL={id,L,i:Math.min(seen[id]||0,L.length-1),focus:false};codex.classList.remove('focus');codex.hidden=false;tks.innerHTML=L.map(()=>'<i></i>').join('');page(0);win.animate([{opacity:0,transform:'translateY(6vh) scale(.94)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'none'}],{duration:calm?1:520,easing:'cubic-bezier(.16,1,.3,1)'})}
/* where this slide came from: shows while you move, fades when you stop */
const whence=$('.whence',win);let still=0;
function stir(){whence.classList.add('on');clearTimeout(still);still=setTimeout(()=>whence.classList.remove('on'),1300)}
/* full-screen slides: the cursor (cannon included) goes when the mouse rests, and any movement brings it back */
let rest=0;function rouse(){codex.classList.remove('still');clearTimeout(rest);rest=setTimeout(()=>codex.classList.add('still'),1300);stir()}
codex.addEventListener('pointermove',e=>{if(budged(e))rouse()});codex.addEventListener('pointerdown',rouse);
/* where the new slide comes in from: always the side you clicked, like scrolling towards it */
const FROM={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]},shove=(x,y)=>`translate(${x}%,${y}%)`;
function page(d,z){const u=SL.L[SL.i];const at=u.match(/(\d+)\/(\d+)\.webp$/);whence.textContent=`deck ${at[1]}, page ${at[2]}`;stir();seen[SL.id]=SL.i;const way=FROM[z]||[d,0],old=d&&!calm&&sim.getAttribute('src')?sim.cloneNode():null;sim.src=u;sim.alt='Slide '+(SL.i+1)+' of '+SL.L.length;$('.sl',win).innerHTML=star('slide',u,SL.ids?SL.ids[SL.i]:SL.id);$$('i',tks).forEach((x,k)=>x.className=k===SL.i?'on':k<SL.i?'was':'');if(old){const[x,y]=way,o={duration:460,easing:'cubic-bezier(.3,.7,.1,1)'};sim.parentElement.querySelectorAll('.old').forEach(e=>e.remove());sim.getAnimations().forEach(a=>a.cancel());old.className='old';sim.parentElement.appendChild(old);old.animate([{transform:'none'},{transform:shove(-x*100,-y*100)}],o).finished.then(()=>old.remove(),()=>old.remove());sim.animate([{transform:shove(x*100,y*100)},{transform:'none'}],o)}for(const k of[1,-1,2])if(SL.L[SL.i+k])new Image().src=SL.L[SL.i+k]}
function leaf(d,z){const t=SL.i+d;if(t<0||t>=SL.L.length){if(!calm)win.animate([{transform:'none'},{transform:`translate(${(FROM[z]||[d,0])[0]*-14}px,${(FROM[z]||[d,0])[1]*-14}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.32,.72,0,1)'});return}SL.i=t;page(d,z)}
function focusSlide(){const a=win.getBoundingClientRect();SL.focus=!SL.focus;codex.classList.toggle('focus',SL.focus);const b=win.getBoundingClientRect();if(!calm)win.animate([{transformOrigin:'0 0',transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:460,easing:'cubic-bezier(.16,1,.3,1)'})}
function closeSlides(){if(!SL)return;SL=null;codex.hidden=true;if(M)census()}
function side(e){const r=win.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;if(Math.abs(x)>1||Math.abs(y)>1)return'o';if(Math.max(Math.abs(x),Math.abs(y))<.46)return'c';return Math.abs(x)>=Math.abs(y)?(x<0?'l':'r'):(y<0?'u':'d')}
codex.addEventListener('click',e=>{if(!SL)return;const z=side(e);if(z==='o')closeSlides();else if(z==='c')focusSlide();else leaf(z==='l'||z==='u'?-1:1,z)});
codex.addEventListener('pointermove',e=>{win.dataset.z=e.target.closest('.star')?'':side(e)});codex.addEventListener('pointerleave',()=>{win.dataset.z=''});
sim.draggable=false;

/* ---------- the rite: live simulation ---------- */
let W=null,srcData=null,wcb=null;
async function source(){if(srcData)return srcData;const im=await frame('origin'),k=document.createElement('canvas');k.width=671;k.height=376;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,671,376);return srcData=x.getImageData(0,0,671,376)}
const WORK='const E=(__ENGINE__)();let I=null;onmessage=function(e){const m=e.data;if(m.src){I=E.mk(m.w,m.h,3);for(let i=0,j=0;i<m.src.length;i+=4){I.d[j++]=m.src[i];I.d[j++]=m.src[i+1];I.d[j++]=m.src[i+2]}return}try{const t=Date.now(),r=E.run(m.fx,I,m.p),o=E.rgb(r),out=new Uint8ClampedArray(o.w*o.h*4);for(let i=0,j=0;i<out.length;i+=4){out[i]=o.d[j++];out[i+1]=o.d[j++];out[i+2]=o.d[j++];out[i+3]=255}const h=E.hist(o);let mean=0,q=0,en=0;for(let i=0;i<256;i++){mean+=i*h[i];q+=i*i*h[i];if(h[i])en-=h[i]*Math.log2(h[i])}postMessage({n:m.n,out,w:o.w,h:o.h,hist:h,info:r.info||{},T:r.T,mse:E.mse(I,o),mean,sd:Math.sqrt(Math.max(0,q-mean*mean)),en,ms:Date.now()-t},[out.buffer])}catch(x){postMessage({n:m.n,err:String(x&&x.message||x)})}}';
async function worker(){if(W)return W;const s=await source();W=new Worker(URL.createObjectURL(new Blob([WORK.replace('__ENGINE__',()=>ENGINE.toString())],{type:'text/javascript'})));W.onmessage=e=>wcb&&wcb(e.data);W.postMessage({src:s.data,w:671,h:376});return W}
function mkRite(c,p,root){const cv=$('canvas',root),x=cv.getContext('2d'),vw=$('.view',root),kn=$('.knobs',root),pl=$('.plots',root),rd=$('.read',root);let n=0,wait=false,again=false,started=false,res=null;
 kn.innerHTML=c.p.length?c.p.map(([k,l,a,b,s])=>Array.isArray(a)?`<div class="knob seg"><label>${esc(l)}</label><div class="segs" data-k="${k}">${a.map((o,i)=>`<button data-i="${i}" aria-pressed="${p[k]===i}">${esc(o)}</button>`).join('')}</div></div>`:a==='pt'?`<div class="knob seg"><label>${esc(l)}</label><span class="ml">click the image to move it</span></div>`:`<div class="knob"><label for="k_${k}">${esc(l)}</label><input id="k_${k}" type="range" min="${a}" max="${b}" step="${s}" value="${p[k]}" data-k="${k}"><output>${p[k]}</output></div>`).join(''):'<p class="what">No knobs. This rite is fully automatic.</p>';
 pl.innerHTML=(c.g?'<div class="pg"></div>':'')+'<div class="ph"></div>';
 const fill=i=>i.style.setProperty('--f',(i.value-i.min)/(i.max-i.min)*100+'%');
 function graph(){const g=c.g&&c.g(p,{h:H0?H0.h:new Float32Array(256),r:res});if(c.g)PLOT.render($('.pg',pl),g,{h:H0?H0.h:null})}
 async function run(){if(wait){again=true;return}wait=true;vw.classList.add('on');const w=await worker();wcb=r=>{wait=false;if(again){again=false;run()}else vw.classList.remove('on');if(!root.isConnected)return;if(r.err){rd.innerHTML='<div class="wide"><span>the rite failed</span><span>'+esc(r.err)+'</span></div>';return}res=r;cv.width=r.w;cv.height=r.h;x.putImageData(new ImageData(r.out,r.w,r.h),0,0);cv._img=x.getImageData(0,0,r.w,r.h);
   PLOT.render($('.ph',pl),PLOT.hist(H0.h,r.hist),{});graph();const rows=[...Object.entries(r.info),['mean',r.mean.toFixed(1)],['σ',r.sd.toFixed(1)],['entropy',r.en.toFixed(2)+' bits'],['MSE vs f',r.mse.toFixed(1)],['PSNR',r.mse<.01?'∞':(10*Math.log10(65025/r.mse)).toFixed(1)+' dB'],['time',r.ms+' ms']];rd.innerHTML=rows.map(([k,v])=>`<div class="${String(v).length+k.length>26?'wide':''}"><span>${esc(k)}</span><span>${esc(String(v))}</span></div>`).join('')};
  w.postMessage({n:++n,fx:c.fx,p:JSON.parse(JSON.stringify(p))})}
 $$('input',kn).forEach(i=>{fill(i);i.oninput=()=>{p[i.dataset.k]=+i.value;i.nextElementSibling.textContent=+(+i.value).toFixed(4);fill(i);graph();run()}});
 $$('.segs',kn).forEach(s=>s.onclick=e=>{const b=e.target.closest('button');if(!b)return;p[s.dataset.k]=+b.dataset.i;$$('button',s).forEach(o=>o.setAttribute('aria-pressed',o===b));graph();run()});
 const pk=c.p.find(a=>a[2]==='pt');if(pk){vw.classList.add('pick');cv.onclick=e=>{const r=cv.getBoundingClientRect();p[pk[0]]=[clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)];graph();run()}}
 const ob=$('[data-a=orig]',root),on=async()=>{const s=await source();cv.width=671;cv.height=376;x.putImageData(s,0,0)},off=()=>{if(cv._img){cv.width=cv._img.width;cv.height=cv._img.height;x.putImageData(cv._img,0,0)}};ob.onpointerdown=on;ob.onpointerup=ob.onpointerleave=off;ob.onkeydown=e=>{if(e.key===' '||e.key==='Enter')on()};ob.onkeyup=off;
 $('[data-a=reset]',root).onclick=()=>{const d=defs(c);for(const k in d)p[k]=d[k];$$('input',kn).forEach(i=>{i.value=p[i.dataset.k];i.nextElementSibling.textContent=p[i.dataset.k];fill(i)});$$('.segs',kn).forEach(s=>$$('button',s).forEach((b,i)=>b.setAttribute('aria-pressed',p[s.dataset.k]===i)));graph();run()};
 return{start(){if(started||panel!==+abyss.dataset.rite||c.fx==='raw')return;started=true;base().then(()=>{graph();run()})}}}

/* ---------- stars: inverted pentagrams, remembered between visits ---------- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.star');if(!b)return;e.stopPropagation();e.preventDefault();
 const o=REG[+b.dataset.s],i=STARS.findIndex(x=>x.k===o.k&&x.key===o.key),on=i<0;if(on)STARS.push({k:o.k,key:o.key,id:o.id});else STARS.splice(i,1);keep();
 $$('.star').forEach(x=>{const q=REG[+x.dataset.s];if(q&&q.k===o.k&&q.key===o.key)x.setAttribute('aria-pressed',on)});
 if(calm)return;b.firstElementChild.animate(on?[{transform:'scale(.3) rotate(-220deg)'},{transform:'scale(1.7) rotate(20deg)',offset:.6},{transform:'none'}]:[{transform:'none'},{transform:'scale(1.3) rotate(40deg)'},{transform:'none'}],{duration:on?620:280,easing:'cubic-bezier(.16,1,.3,1)'});
 if(on){const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let n=0;n<34;n++){const a=Math.random()*6.28,v=1+Math.random()*3;E.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,s:1.4+Math.random()*2.2})}if(!er)er=requestAnimationFrame(ember)}},true);

/* ---------- the maw: a black hole, its Behelit, and what circles it ---------- */
const maw=$('#maw'),mc=$('canvas',maw),mx=mc.getContext('2d'),hole=$('.hole',maw),rel=$('#relic');let M=null,RL=null,mraf=0;
/* image, kind, label, orbit rx ry (screen heights), tilt, angular speed (sign = direction), radius, how far the orbit buckles */
const SYS=[['red','slide','Slides',.3,.205,-27,.15,.054,.1],['lava','fn','Functions',.44,.25,31,-.115,.064,.08],['gray','num','Numericals',.57,.28,-15,.09,.06,.09],['green','pyq','Pyqs',.72,.27,17,-.072,.068,.07],
 ['blue',0,'',.8,.37,-8,.052,.05,.06],['bone',0,'',.87,.31,13,-.06,.038,.09],['bruise',0,'',.93,.42,2,.041,.058,.05],['clot',0,'',.98,.35,-5,-.034,.072,.07]
].map(([n,k,label,rx,ry,tilt,w,r,wob],i)=>{const img=new Image();img.src='assets/planets/'+n+'.webp';return{img,k,label,rx,ry,c:Math.cos(tilt*Math.PI/180),s:Math.sin(tilt*Math.PI/180),w,r,wob,i,a:i*2.399+.6,spin:i,ph:i*1.7,hot:0,gone:0,trail:[],x:0,y:0,z:0,R:0}});
SYS.filter(p=>p.k).forEach(p=>{const b=document.createElement('button');b.className='orb';b.innerHTML=`<span>${p.label}<i></i></span>`;b.setAttribute('aria-label',p.label);const on=()=>{if(M)M.over=p},off=()=>{if(M&&M.over===p)M.over=null};b.onpointerenter=b.onfocus=on;b.onpointerleave=b.onblur=off;b.onclick=()=>enter(p);maw.appendChild(b);p.el=b});
const ASH=Array.from({length:150},()=>({a:Math.random()*6.28,r:.1+Math.random()*.9,v:.4+Math.random(),s:Math.random()}));
const HALO=(()=>{const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d'),f=g.createRadialGradient(128,128,40,128,128,128);f.addColorStop(0,'rgba(255,70,24,.85)');f.addColorStop(.28,'rgba(205,14,14,.46)');f.addColorStop(.62,'rgba(110,0,8,.16)');f.addColorStop(1,'rgba(60,0,0,0)');g.fillStyle=f;g.fillRect(0,0,256,256);return k})();
const roman=n=>{let o='';for(const[v,s]of[[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']])while(n>=v){o+=s;n-=v}return o};
function census(){SYS.forEach(p=>{if(p.k){const n=relics(p.k).length;$('i',p.el).textContent=n?roman(n):'barren'}})}
function openMaw(){menu.hidden=true;maw.hidden=false;mawT=1;beh.classList.add('glide');beh.classList.remove('scream');beh.style.opacity=1;beh.style.transform='scale(.4)';census();const n=performance.now();M={t:n,last:n,slow:1,over:null,eye:0,out:0,px:-9e3,py:-9e3};SYS.forEach(p=>{p.trail=[];p.hot=0});sizeMaw();kick();if(!mraf)mraf=requestAnimationFrame(churn)}
function closeMaw(){if(!M||M.out)return;M.out=performance.now();M.over=null;setTimeout(()=>{maw.hidden=true;M=null;mawT=0;closeMenu()},calm?1:820)}
hole.onclick=closeMaw;hole.onpointerenter=hole.onfocus=()=>{if(M)M.eye=1};hole.onpointerleave=hole.onblur=()=>{if(M)M.eye=0};
maw.addEventListener('pointermove',e=>{if(M){M.px=e.clientX;M.py=e.clientY}});
function sizeMaw(){const d=Math.min(devicePixelRatio||1,1.5);mc.width=innerWidth*d;mc.height=innerHeight*d;mx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',()=>{if(M)sizeMaw()});
function churn(now){mraf=0;if(!M)return;const dt=Math.min(.05,(now-M.last)/1000);M.last=now;
 const W=innerWidth,Hh=innerHeight,cx=W/2,cy=Hh/2,t=HELL.time(),f=(t/1.9)%1,beat=Math.exp(-9*f)+.7*Math.exp(-9*((f+.83)%1)),fitx=Math.min(1,(W/2/Hh-.09)/1.1),born=(now-M.t)/1000,dying=M.out?clamp((now-M.out)/800,0,1):0;
 M.slow+=((M.over?.06:1)-M.slow)*(1-Math.exp(-7*dt));const sp=calm?.12:M.slow;
 beh.classList.toggle('scream',!!M.over||!!M.eye||!!M.out);
 for(const p of SYS){const g=calm?1:clamp((born-.15-p.i*.11)/1.7,0,1),gr=1-Math.pow(1-g,4),q=gr*(1-dying*dying*dying),sg=Math.sign(p.w);
  p.a+=p.w*dt*sp*(.45+1.15*(.5+.5*Math.sin(2*p.a+p.ph)))*(1+beat*1.6)+(1-gr)*dt*6*sg+dying*dt*11*sg;p.spin+=dt*sp*.11*sg;
  const wb=1+p.wob*Math.sin(3*p.a+p.ph)+.035*Math.sin(t*.4+p.ph),ex=Math.cos(p.a)*p.rx*wb,ey=Math.sin(p.a)*p.ry*wb;p.x=cx+(ex*p.c-ey*p.s)*Hh*fitx*q;p.y=cy+(ex*p.s+ey*p.c)*Hh*q;p.z=Math.sin(p.a);
  const near=!p.k&&Math.hypot(M.px-p.x,M.py-p.y)<p.R*1.15;p.gone+=((near?1:0)-p.gone)*(1-Math.exp(-5*dt));p.hot+=((M.over===p?1:0)-p.hot)*(1-Math.exp(-8*dt));
  p.R=p.r*Hh*(1+.2*p.z)*(.15+.85*q)*(1+.34*p.hot+.02*beat)*(1-dying*.6);p.trail.push(p.x,p.y);if(p.trail.length>170)p.trail.splice(0,2)}
 mx.clearRect(0,0,W,Hh);const rh=Hh*.104*(1+.035*beat);
 mx.globalCompositeOperation='lighter';
 for(const a of ASH){a.r-=dt*.05*a.v*(1+.1/a.r)*(M.over?.3:1)*(1+dying*14);a.a+=dt*.22/Math.max(.12,a.r)*(M.over?.3:1);if(a.r<.1){a.r=.75+Math.random()*.35;a.a=Math.random()*6.28}const h=1-a.r;mx.fillStyle=`rgba(${150+105*h|0},${20+70*Math.max(0,h)*a.s|0},${14*a.s|0},${clamp(.16+.6*h*a.s,0,1)})`;mx.fillRect(cx+Math.cos(a.a)*a.r*Hh*1.15,cy+(Math.sin(a.a)*.55+Math.cos(a.a)*.18)*a.r*Hh,1+a.s*1.6,1+a.s*1.6)}
 const front=p=>p.z>=0||M.over===p,order=[...SYS].sort((a,b)=>(M.over===a)-(M.over===b)||a.z-b.z);for(const p of order)sinew(p,cx,cy,rh,t,beat);
 for(const p of order)if(!front(p))globe(p,cx,cy,beat);
 mx.globalCompositeOperation='destination-out';mx.fillStyle='#000';mx.beginPath();mx.arc(cx,cy,rh,0,7);mx.fill();
 for(const p of order)if(front(p))globe(p,cx,cy,beat);
 for(const p of SYS)if(p.el){const d=p.R*2.25,hid=p.z<0&&Math.hypot(p.x-cx,p.y-cy)<rh*.9;p.el.style.width=p.el.style.height=d+'px';p.el.style.transform=`translate(${p.x-d/2}px,${p.y-d/2}px)`;p.el.style.pointerEvents=(hid&&M.over!==p)||dying||(born<.9&&!calm)?'none':'';p.el.style.zIndex=M.over===p?5:p.z<0?1:3;p.el.classList.toggle('low',p.y>Hh*.72)}
 mraf=requestAnimationFrame(churn)}
/* the wake each world drags, and the sinew that ties it to the hole */
function sinew(p,cx,cy,rh,t,beat){mx.globalCompositeOperation='lighter';mx.lineCap='round';const T=p.trail,n=T.length/2;
 for(let s=0;s<6;s++){const a=Math.floor(n*s/6),b=Math.min(n-1,Math.floor(n*(s+1)/6));if(b-a<2)continue;mx.beginPath();mx.moveTo(T[a*2],T[a*2+1]);for(let i=a+1;i<=b;i++)mx.lineTo(T[i*2],T[i*2+1]);mx.strokeStyle=`rgba(220,18,12,${.04+.07*s})`;mx.lineWidth=p.R*(.1+.2*s);mx.stroke()}
 const dx=p.x-cx,dy=p.y-cy,d=Math.hypot(dx,dy)||1;if(d<rh*1.3)return;const sg=Math.sign(p.w),nx=-dy/d*sg,ny=dx/d*sg,sx=cx+dx/d*rh,sy=cy+dy/d*rh;
 for(let k=0;k<3;k++){const b=d*(.2+.11*k)+Math.sin(t*(.7+.2*k)+p.ph+k*2)*d*.07;mx.beginPath();mx.moveTo(p.x,p.y);mx.bezierCurveTo(cx+dx*.7+nx*b,cy+dy*.7+ny*b,cx+dx*.28-nx*b*.55,cy+dy*.28-ny*b*.55,sx+nx*rh*.2*(k-1),sy+ny*rh*.2*(k-1));mx.setLineDash(k===1?[]:[3+k*4,13+k*5]);mx.lineDashOffset=-t*(26+k*14)*(1+p.hot*2)-beat*9;mx.strokeStyle=k===1?`rgba(170,6,10,${.42+.25*beat+.4*p.hot})`:`rgba(255,${60+60*p.hot|0},28,${.34+.3*beat+.4*p.hot})`;mx.lineWidth=k===1?3.4+1.4*beat+2*p.hot:1.5+p.hot;mx.stroke()}mx.setLineDash([])}
/* one world: glow, skin, night side, and a rim lit by the hole */
function globe(p,cx,cy,beat){if(p.R<1||!p.img.naturalWidth)return;const R=p.R,dx=cx-p.x,dy=cy-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,lit=(M.over&&M.over!==p?.42:1)*(1-.85*p.gone),h=R*(3.1+.5*beat+p.hot);
 mx.globalCompositeOperation='lighter';mx.globalAlpha=clamp((.85+.3*beat+.5*p.hot)*lit*(.8+.2*p.z),0,1);mx.drawImage(HALO,p.x-h/2*1.35,p.y-h/2*1.35,h*1.35,h*1.35);mx.globalAlpha=1;mx.globalCompositeOperation='source-over';
 mx.save();mx.translate(p.x,p.y);mx.save();mx.rotate(p.spin);mx.drawImage(p.img,-R,-R,2*R,2*R);mx.restore();mx.beginPath();mx.arc(0,0,R*1.01,0,7);mx.clip();
 let g=mx.createRadialGradient(ux*R*.8,uy*R*.8,R*.1,ux*R*.6,uy*R*.6,R*1.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.42,`rgba(4,0,1,${.42-.3*p.hot})`);g.addColorStop(.8,`rgba(2,0,0,${.92-.5*p.hot})`);g.addColorStop(1,`rgba(0,0,0,${.98-.4*p.hot})`);mx.fillStyle=g;mx.fillRect(-R,-R,2*R,2*R);
 mx.globalCompositeOperation='lighter';g=mx.createRadialGradient(-ux*R*.42,-uy*R*.42,R*.9,-ux*R*.42,-uy*R*.42,R*1.5);g.addColorStop(0,'rgba(255,30,10,0)');g.addColorStop(1,`rgba(255,${60+50*p.hot|0},26,${clamp((.55+.3*beat+.3*p.hot)*lit,0,1)})`);mx.fillStyle=g;mx.fillRect(-R,-R,2*R,2*R);
 mx.globalCompositeOperation='source-over';if(lit<.99){mx.fillStyle=`rgba(3,0,0,${(1-lit)*.85})`;mx.fillRect(-R,-R,2*R,2*R)}mx.restore()}

/* what was starred, gathered by kind */
function relics(k){const o=[];for(const s of STARS){if(s.k!==k)continue;const c=CONCEPTS.find(c=>c.id===s.id);if(!c)continue;if(k==='slide')o.push({c,u:s.key});else if(k==='fn'){const t=c.t.find(t=>c.id+'|'+t[1]===s.key);if(t)o.push({c,t})}else{const x=(k==='num'?numsOf(c.id):PYQ[c.id]||[]).find(x=>qkey(k,x,c.id)===s.key);if(x)o.push({c,x})}}return o}
const rise=el=>el.animate([{opacity:0,transform:'translateY(6vh) scale(.94)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'none'}],{duration:calm?1:520,easing:'cubic-bezier(.16,1,.3,1)'});
function enter(p){if(!M||M.out)return;const L=relics(p.k);if(!L.length){if(!calm)p.el.firstElementChild.animate([0,-9,9,0].map(x=>({transform:`translateX(calc(-50% + ${x}px))`})),{duration:260});return}
 if(p.k==='slide'){SL={id:'*',L:L.map(x=>x.u),ids:L.map(x=>x.c.id),i:0,focus:false};codex.classList.remove('focus');codex.hidden=false;tks.innerHTML=SL.L.map(()=>'<i></i>').join('');page(0);rise(win);return}
 const pages=[];if(p.k==='fn')for(let i=0;i<L.length;i+=9)pages.push(L.slice(i,i+9));else L.forEach(x=>pages.push([x]));RL={p,pages,i:0};rel.hidden=false;relicDraw(0);if(calm)return;const r=p.el.getBoundingClientRect(),o=`${r.left+r.width/2}px ${r.top+r.height/2}px`;rel.animate([{clipPath:`circle(${p.R}px at ${o})`},{clipPath:`circle(150vmax at ${o})`}],{duration:760,easing:'cubic-bezier(.6,0,.2,1)'})}
function relicDraw(d){const{p,pages,i}=RL,G=pages[i],many=pages.length>1;
 rel.innerHTML=`<img class="world" src="${p.img.src}" alt=""><div class="hd"><h1>${p.label}</h1>${p.k==='fn'?'':`<span class="ml"><b>${esc(G[0].c.title)}</b></span>`}</div><div class="body">${p.k==='fn'?`<div class="cards" style="--n:${G.length<3?G.length:G.length===4?2:3};--h:${[46,38,25][Math.ceil(G.length/(G.length===4?2:3))-1]}vh">${G.map(x=>`<article class="card tex" data-i="${CONCEPTS.indexOf(x.c)}" tabindex="0"><div><small>${esc(x.c.title)}${x.t[0]?' / '+esc(x.t[0]):''}</small>${ktx('\\displaystyle '+x.t[1])}${star('fn',x.c.id+'|'+x.t[1],x.c.id)}</div></article>`).join('')}</div>`:article(G[0].x,ROM[0],!!G[0].x.s,p.k,G[0].c.id)}</div><button class="egg" aria-label="Back"><img src="assets/cursors/behelit.png" alt=""></button>${many?`<button class="edge l" aria-label="Previous"></button><button class="edge r" aria-label="Next"></button><div class="ticks">${pages.map((_,k)=>`<i class="${k===i?'on':k<i?'was':''}"></i>`).join('')}</div>`:''}`;
 spent=false;wireQ(rel);$$('.q',rel).forEach(q=>fit(q,.34,1.5,$$('li,p,pre',q)));
 $$('.card',rel).forEach(c=>{fit(c,.4,2.3);const open=()=>{const to=+c.dataset.i;closeRelic(1);maw.hidden=true;M=null;mawT=0;closeMenu();(to===cur?Promise.resolve():travel(to)).then(flip)};c.onclick=open;c.onkeydown=e=>{if(e.key==='Enter'&&e.target===c)open()}});
 $('.egg',rel).onclick=()=>closeRelic();if(many){$('.edge.l',rel).onclick=()=>relicTurn(-1);$('.edge.r',rel).onclick=()=>relicTurn(1)}
 if(d&&!calm)$('.body',rel).animate([{opacity:0,transform:`translateX(${d*60}px)`},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.16,1,.3,1)'})}
function relicTurn(d){const t=RL.i+d;if(t<0||t>=RL.pages.length)return;RL.i=t;relicDraw(d)}
function closeRelic(now){RL=null;census();if(now||calm){rel.hidden=true;return}rel.animate([{clipPath:'circle(150vmax at 50% 50%)'},{clipPath:'circle(0 at 50% 50%)'}],{duration:480,easing:'cubic-bezier(.6,0,.2,1)'}).finished.then(()=>{if(!RL)rel.hidden=true})}

/* ---------- the blade: drawn by us, because Chrome drops CSS cursors over 32px near window edges ---------- */
const blade=$('#blade'),HOT={sword:[3,3],arm:[8,6],cannon:[16,30],cannon_r:[80,30],dagger:[2,2],move:[12,12],hand:[3,2]},FACE={hand:'arm'};let held='sword';for(const k in HOT)new Image().src='assets/cursors/'+(FACE[k]||k)+'.png';
function wield(e){if(e.pointerType==='touch')return;document.documentElement.classList.add('armed');const t=e.target.nodeType===1?e.target:body;let k='sword';if(t===cv&&!menuT){const z=zone(e.clientX);k=z==='L'?'cannon':z==='R'?'cannon_r':'sword'}else if(t.closest('.tear'))k='hand';else if(t.closest('.star'))k='arm';else if(t.closest('.edge'))k=t.closest('.edge').classList.contains('l')?'cannon':'cannon_r';else if(SL&&t.closest('#codex')){const z=side(e);k=z==='c'||z==='o'?'sword':z==='l'||z==='u'?'cannon':'cannon_r'}else if(t.closest('input[type=range]'))k='move';else if(t.closest('.board'))k=t.closest('.board').classList.contains('in')?'move':'hand';else if(t.closest('input'))k='dagger';else if(t.closest('button,.q:not(.bare),.post,.term,.card,#hits li'))k='arm';
 if(k!==held){held=k;blade.src='assets/cursors/'+(FACE[k]||k)+'.png';blade.classList.toggle('wee',k==='move'||k==='hand');blade.classList.toggle('fire',k[0]==='c')}blade.hidden=false;blade.style.left=e.clientX-HOT[k][0]+'px';blade.style.top=e.clientY-HOT[k][1]+'px'}
addEventListener('pointermove',wield,true);addEventListener('pointerdown',wield,true);document.documentElement.addEventListener('mouseleave',()=>{blade.hidden=true});

/* ---------- embers trailing the blade ---------- */
const eb=$('#embers'),ex=eb.getContext('2d');let E=[],er=0,lx=0,ly=0;function esize(){eb.width=innerWidth;eb.height=innerHeight}esize();addEventListener('resize',esize);
if(!calm)addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const d=Math.hypot(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;const n=Math.min(3,d/14|0);for(let i=0;i<n&&E.length<90;i++){const t=Math.random();E.push({x:e.clientX+6+t*70+Math.random()*6,y:e.clientY+6+t*70+Math.random()*6,vx:(Math.random()-.5)*.5,vy:-.4-Math.random()*1.3,l:1,s:1+Math.random()*1.8})}if(E.length&&!er)er=requestAnimationFrame(ember)});
function ember(){er=0;ex.clearRect(0,0,eb.width,eb.height);ex.globalCompositeOperation='lighter';E=E.filter(p=>(p.l-=.022)>0);for(const p of E){p.x+=p.vx+Math.sin(p.y*.05)*.4;p.y+=p.vy;ex.fillStyle=`rgba(255,${40+150*p.l*p.l|0},${20*p.l|0},${p.l})`;ex.fillRect(p.x,p.y,p.s,p.s)}if(E.length)er=requestAnimationFrame(ember)}

/* ---------- begin ---------- */
(async()=>{if(!HELL.init(cv)){document.body.innerHTML='<p style="padding:20vh 10vw;font-size:2em">This rite demands WebGL. Enable hardware acceleration and return.</p>';return}
 const id=location.hash.slice(1).split('/')[0],i=Math.max(0,CONCEPTS.findIndex(c=>c.id===id));flow=i/(N-1);HELL.set(await small(i));HELL.draw();cur=i;await settle(i);wake();cv.focus({preventScroll:true});new Image().src='assets/art/scratches.webp'})();
window.BERSERK={step,travel,flip,unflip,descend,turn,openMenu,openMaw,openSlides,state:()=>({cur,id:CONCEPTS[cur].id,view,panel,busy})};
})();
