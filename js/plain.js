/* Explained Easy + Scratch Math. Data lives in easy1.js to easy5.js as
   Z(id, [problem, idea, how it is built, what you get], () => picture, [letters], [build steps], [worked example])
   In the last three lists a line is "TeX ~ plain words". Either side may be empty. The last worked step is drawn as the answer. */
var PLAIN={},q=String.raw;
function Z(id,e,p,k,b,u){PLAIN[id]={e,p,k,b,u}}

/* ---------- small pictures. Every piece is {w,h,s}: width, height, svg ---------- */
var PIC=(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const txt=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${esc(t)}</text>`;
/* a grid of pixels, shaded by value. o: max (white), hl [[row,col]], cap, size, nonum, paint(v)->colour, red(v) */
function PX(rows,o={}){const c=o.size||46,n=Math.max(...rows.map(r=>r.length)),flat=rows.flat().filter(v=>typeof v==='number'),mx=o.max||(Math.max(...flat)<=1?1:Math.max(...flat)<=7?7:255);let s='';
 rows.forEach((r,j)=>r.forEach((v,i)=>{if(v===null)return;const num=typeof v==='number',g=num?Math.round(Math.max(0,Math.min(1,v/mx))*235):22,f=o.paint?o.paint(v,j,i):`rgb(${g},${g},${g})`,hot=(o.hl||[]).some(h=>h[0]===j&&h[1]===i);
  s+=`<rect x="${i*c+1}" y="${j*c+1}" width="${c-2}" height="${c-2}" fill="${f}" stroke="${hot?'#ff2a3a':'#6d665c'}" stroke-width="${hot?4:1}"/>`;if(!o.nonum)s+=`<text x="${i*c+c/2}" y="${j*c+c/2+c*.13}" text-anchor="middle" font-size="${Math.min(c*.38,c*1.5/Math.max(2,String(v).length))}" fill="${o.ink||(!o.paint&&g>120?'#0a0606':'#f2ece0')}">${esc(v)}</text>`}));
 const w=n*c,h=rows.length*c;return cap({w,h,s},o.cap)}
function cap(a,t){if(!t)return a;const L=String(t).split('|'),w=Math.max(a.w,...L.map(l=>l.length*8.6)),dx=(w-a.w)/2;return{w,h:a.h+8+L.length*19,s:`<g transform="translate(${dx} 0)">${a.s}</g>`+L.map((l,i)=>txt(w/2,a.h+21+i*19,l,'text-anchor="middle" class="pc"')).join('')}}
function TX(t,size=18,cls='pt'){const L=String(t).split('|');return{w:Math.max(...L.map(l=>l.length))*size*.61,h:L.length*size*1.35,s:L.map((l,i)=>txt(Math.max(...L.map(l=>l.length))*size*.305,size+i*size*1.35,l,`text-anchor="middle" class="${cls}" font-size="${size}"`)).join('')}}
/* a string in a row or column becomes an arrow with that label; one that starts with = is just written out */
function link(t,down){if(t[0]==='=')return TX(t.slice(1),26);const L=t?t.split('|'):[],w=Math.max(44,...L.map(l=>l.length*8.2+6));if(down){const m=L.length?w+16:22;return{w:m*2,h:34,s:`<path d="M${m} 4v24m-6-6l6 6l6-6" class="pa"/>`+L.map((l,i)=>txt(m+14,21+i*16,l,'class="pc"')).join('')}}const up=L.length*17;return{w,h:up*2+16,s:L.map((l,i)=>txt(w/2,13+i*17,l,'text-anchor="middle" class="pc"')).join('')+`<path d="M3 ${up+10}h${w-8}m-7-6l7 6l-7 6" class="pa"/>`}}
function ROW(...a){a=a.map(x=>typeof x==='string'?link(x):x);const gap=14,h=Math.max(...a.map(x=>x.h));let x=0,s='';for(const p of a){s+=`<g transform="translate(${x} ${(h-p.h)/2})">${p.s}</g>`;x+=p.w+gap}return{w:x-gap,h,s}}
function COL(...a){a=a.map(x=>typeof x==='string'?link(x,1):x);const gap=12,w=Math.max(...a.map(x=>x.w));let y=0,s='';for(const p of a){s+=`<g transform="translate(${(w-p.w)/2} ${y})">${p.s}</g>`;y+=p.h+gap}return{w,h:y-gap,s}}
function BARS(v,o={}){const bw=o.bw||30,H=o.h||110,m=o.max||Math.max(...v),s=v.map((x,i)=>{const h=x/m*H;return`<rect x="${i*bw+3}" y="${H-h+16}" width="${bw-6}" height="${h}" fill="${(o.hl||[]).includes(i)?'#f0202c':'#cfc7ba'}"/>`+(o.nonum||!x?'':txt(i*bw+bw/2,H-h+12,x,'text-anchor="middle" class="ps"'))+txt(i*bw+bw/2,H+32,o.lab?o.lab[i]:i,'text-anchor="middle" class="ps"')}).join('')+`<path d="M0 ${H+16}h${v.length*bw}" class="pb"/>`;return cap({w:v.length*bw,h:H+36,s},o.cap)}
/* axes with curves. c: [[function or points 0..1, class]], dots [[x,y]] */
function CUR(o){const W=o.w||210,H=o.h||150,X=x=>26+x*(W-36),Y=y=>H-22-y*(H-36);let s=`<path d="M26 8V${H-22}H${W-4}" class="pb"/>`;for(const[f,k]of o.c||[]){const P=typeof f==='function'?Array.from({length:121},(_,i)=>[i/120,f(i/120)]):f;s+=`<path d="M${P.map(a=>X(a[0]).toFixed(1)+' '+Y(a[1]).toFixed(1)).join('L')}" class="${k||'pr'}"/>`}for(const[x,y,t]of o.dots||[])s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="#f0202c"/>`+(t?txt(X(x)+8,Y(y)-6,t,'class="ps"'):'');for(const[x,y,t]of o.say||[])s+=txt(X(x),Y(y),t,'class="pc"');s+=txt(X(.5),H-4,o.xl||'','text-anchor="middle" class="ps"')+(o.yl?`<text transform="translate(16 ${H/2-8}) rotate(-90)" text-anchor="middle" class="ps">${esc(o.yl)}</text>`:'');return cap({w:W,h:H,s},o.cap)}
function BOX(t,hot){const L=t.split('|'),w=Math.max(...L.map(l=>l.length))*9.4+24,h=L.length*19+20;return{w,h,s:`<rect x="1" y="1" width="${w-2}" height="${h-2}" class="${hot?'ph':'pn'}"/>`+L.map((l,i)=>txt(w/2,24+i*19,l,'text-anchor="middle" class="pc"')).join('')}}
const RAW=(w,h,s,c)=>cap({w,h,s},c);
const SW=(L,o={})=>{const c=o.size||64;return cap({w:L.length*(c+10)-10,h:c+(L.some(l=>l[1])?22:0),s:L.map(([f,t],i)=>`<rect x="${i*(c+10)}" y="0" width="${c}" height="${c}" fill="${f}" stroke="#6d665c"/>`+(t?txt(i*(c+10)+c/2,c+17,t,'text-anchor="middle" class="ps"'):'')).join('')},o.cap)};
const DRAW=x=>typeof x==='string'?x:`<svg viewBox="-6 -6 ${(x.w+12).toFixed(0)} ${(x.h+12).toFixed(0)}" class="pic">${x.s}</svg>`;
return{PX,TX,ROW,COL,BARS,CUR,BOX,RAW,SW,DRAW,cap}})();
var{PX,TX,ROW,COL,BARS,CUR,BOX,RAW,SW}=PIC;
