/* Concept data. K(id,title,unit,section,cry,{w what, t tex, f facts, x trap, k kernels, g graph, fx effect, p params, F frame overrides, q numericals}) */
var CONCEPTS=[],R=String.raw;
function K(id,title,unit,sec,cry,o){CONCEPTS.push(Object.assign({id,title,unit,sec,cry,p:[],q:[],f:[],t:[]},o))}
var UNITS={0:['Liber 0','The Offering'],1:['Liber I','Digital Image Fundamentals'],2:['Liber II','Enhancement & Restoration'],3:['Liber III','Feature Extraction'],4:['Liber IV','Image Segmentation'],5:['Liber V','Compression & Neural Nets']};
/* block diagram: rows of boxes joined by arrows */
function FLOW(...rows){const W=520,rh=64,H=rows.length*rh+8;let s='';const back=r=>r[0][0]==='*'&&r[r.length-1][0]!=='*'&&r.length>1; /* a row whose result sits on the left runs right to left */
 rows.forEach((r,j)=>{const n=r.length,gap=22,bw=(W-gap*(n-1))/n,rev=j>0&&back(r),next=rows[j+1];r.forEach((t,i)=>{const x=i*(bw+gap),y=j*rh+6,L=String(t).split('|');s+=`<rect x="${x+1}" y="${y}" width="${bw-2}" height="46" class="${t[0]==='*'?'hot':''}"/>`;L.forEach((l,q)=>s+=`<text x="${x+bw/2}" y="${y+28+(q-(L.length-1)/2)*16}" text-anchor="middle" font-size="${Math.min(15,bw/(Math.max(...L.map(z=>z.replace('*','').length))*.6))}">${l.replace('*','')}</text>`);if(i<n-1)s+=rev?`<path d="M${x+bw+gap-2} ${y+23}h${7-gap}m6-5l-6 5l6 5"/>`:`<path d="M${x+bw+2} ${y+23}h${gap-7}m-6-5l6 5l-6 5"/>`});if(next){const cx=back(next)?W-bw/2:W/2;s+=`<path d="M${cx} ${j*rh+53}v13m-5-6l5 6l5-6"/>`}});return{svg:`<svg viewBox="0 0 ${W} ${H}" class="flow">${s}</svg>`}}
function SVG(w,h,s){return{svg:`<svg viewBox="0 0 ${w} ${h}" class="flow">${s}</svg>`}}

/* ============================== 0 ============================== */
K('origin','The Offering',0,'f ( x , y )','FEED ME YOUR PIXELS',{fx:'raw',
w:R`A digital image is a 2-D function $f(x,y)$ discretised in space (**sampling**) and in amplitude (**quantization**). Image processing takes an image in and gives an image out. This is the untouched offering; every other slide is this image after one rite.`,
t:[['Digital image',R`f(x,y):\ x\in[0,M-1],\ y\in[0,N-1],\ f\in[0,L-1]`],['Storage',R`b=M\times N\times k\ \text{bits},\quad L=2^{k}`]],
f:[['Low level','image in, image out: enhancement, denoising, restoration, compression'],['Mid level','image in, attributes out: segmentation, registration, matching'],['High level','vision: recognition, shape analysis, tracking'],['Biometrics','face, iris, fingerprint, ear, hand geometry'],['Biomedical','cell counting, disease detection, 3-D organ models'],['Remote / military','UAV, radar imaging, target tracking'],['Documents','OCR, handwriting, barcode, manuscript repair'],['Also','forensics, HCI, agriculture, traffic, archaeology, machine vision']],
x:R`Processing = image out. Analysis = attributes out. Vision = understanding out.`,
g:()=>FLOW(['scene|i · r','sensor|CCD','sample','quantize'],['*f(x,y)','process','analyse','*vision'])});

/* ============================== UNIT I ============================== */
K('formation','Image Formation',1,'Digital Image Fundamentals','LET THERE BE LIGHT, THEN TAKE IT',{fx:'formation',
w:R`What reaches the sensor is **illumination** falling on the scene times the **reflectance** of its surfaces. Illumination varies slowly (low frequency); reflectance changes abruptly at edges (high frequency).`,
t:[['Formation model',R`f(x,y)=i(x,y)\,r(x,y)`],['Bounds',R`0<i(x,y)<\infty,\qquad 0<r(x,y)<1`]],
f:[['r = 0.01','black velvet'],['r = 0.65','stainless steel'],['r = 0.80','flat white wall'],['r = 0.93','snow'],['Luminance','energy an observer receives (lumens)'],['Radiance','total energy leaving the source (watts)'],['Brightness','perceived, subjective, not measurable'],['Sensors','single (needs 2-D motion), strip (1-D motion), array / CCD (none)']],
x:R`$i$ is unbounded above, $r$ never leaves $(0,1)$. 0 = total absorption, 1 = total reflection.`,
g:p=>({x:[0,1],y:[0,1.6],xl:'x across the scene',yl:'i(x)',c:[{f:x=>p.amb+(1.5-p.amb)*Math.exp(-((x-p.c[0])**2)/(2*p.sg**2)),n:'i(x)',k:'r'},{f:()=>p.amb,n:'ambient',k:'d'}]}),
p:[['c','Torch position','pt',[.52,.55]],['sg','Torch spread σ',.04,.6,.01,.2],['amb','Ambient light',0,1,.05,.1]],F:{c:[.52,.56],sg:.12,amb:.03}});

K('perception','Visual Perception',1,'Light, luminance, brightness, contrast','YOUR EYES ARE LIARS',{fx:'perception',
w:R`Perceived **brightness** is not a simple function of intensity. The eye overshoots at boundaries (**Mach bands**) and judges a region against its surround (**simultaneous contrast**). Every square in the centre row is the same gray.`,
t:[['Weber ratio',R`\frac{\Delta I_c}{I}\quad\text{small}=\text{good discrimination}`],['Michelson contrast',R`C=\frac{I_{max}-I_{min}}{I_{max}+I_{min}}`]],
f:[['Cones','6–7 M, fovea, colour, bright light (photopic)'],['Rods','75–150 M, no colour, dim light (scotopic)'],['Cone split','65% red, 33% green, 2% blue'],['Mach band','uniform stripes look scalloped at their edges'],['Simultaneous contrast','same gray looks darker on a lighter ground'],['Adaptation','total range ~10¹⁰, but not all at once']],
x:R`Mach bands and simultaneous contrast both prove brightness ≠ intensity.`,
g:p=>({x:[0,p.n],y:[0,280],xl:'stripe',yl:'intensity',c:[{f:x=>20+Math.min(p.n-1,Math.floor(x))/(p.n-1)*215,n:'actual',k:'b'},{f:x=>{const b=Math.min(p.n-1,Math.floor(x)),u=x-b;return 20+b/(p.n-1)*215+(b<p.n-1?-14*Math.exp(-(1-u)*9):0)+(b>0?14*Math.exp(-u*9):0)},n:'perceived',k:'r'}]}),
p:[['n','Stripes',3,14,1,8],['mix','Staircase strength',0,1,.05,.5],['sq','Equal-gray squares',['off','on'],1]],F:{n:8,mix:.45,sq:1}});

K('sampling','Sampling & Aliasing',1,'Spatial resolution','CRUSHED TO SQUARE ONE',{fx:'sampling',
w:R`**Sampling** digitises the coordinates: it fixes $M\times N$ and so the smallest discernible detail. Too few samples gives the checkerboard. Sampling below Nyquist folds high frequencies down into false low ones: **aliasing**.`,
t:[['Nyquist rate',R`f_s>2f_{max}`],['Aliased frequency',R`f_a=|f-n f_s|`],['Storage',R`b=M\times N\times k`]],
f:[['Spatial resolution','line pairs or dots per unit distance (dpi)'],['Size alone','1024 × 1024 means nothing without physical units'],['Newspaper','75 dpi'],['Magazine','133 dpi'],['Glossy','175 dpi'],['Anti-aliasing','blur BEFORE sampling; afterwards it is too late'],['Moiré','beating between two gratings, a form of aliasing']],
x:R`Sampling → coordinates → checkerboard. Quantization → amplitude → false contours. Never swap them.`,
g:()=>({x:[0,1],y:[-1.25,1.25],xl:'t',yl:'f = 9 Hz, fs = 10 Hz',c:[{f:t=>Math.sin(18*Math.PI*t),n:'true 9 Hz',k:'d'},{f:t=>-Math.sin(2*Math.PI*t),n:'alias 1 Hz',k:'r'}],m:Array.from({length:11},(_,i)=>[i/10,Math.sin(18*Math.PI*i/10)])}),
p:[['f','Block size (px)',1,40,1,10],['aa','Method',['point sample','average first'],0]],F:{f:11}});

K('quantization','Quantization',1,'Intensity resolution','KILL THE IN-BETWEEN',{fx:'quant',
w:R`**Quantization** digitises amplitude to $L=2^k$ levels. With too few levels, smooth regions break into visible ridges: **false contouring**. Low-detail images need more levels; busy ones hide the damage.`,
t:[['Levels',R`L=2^{k}`],['Uniform quantizer',R`q=\left\lfloor\frac{r}{\Delta}\right\rfloor,\quad \Delta=\frac{256}{L}`],['Max error',R`|e|\le\Delta/2,\qquad \sigma_e^2=\Delta^2/12`]],
f:[['Intensity resolution','smallest discernible change in level'],['8 bit','256 levels, the standard'],['k ≤ 4','false contouring appears'],['Isopreference','more detail = fewer gray levels needed'],['Larger image','also needs fewer gray levels'],['Quantizer','the only irreversible step of digitising']],
x:R`An image with $k$ bits is called a "$k$-bit image" and has $2^k$ levels, highest value $2^k-1$.`,
g:p=>{const L=2**p.k;return{x:[0,255],y:[0,255],xl:'input r',yl:'output s',c:[{f:r=>r,k:'d',n:'identity'},{f:r=>Math.min(L-1,Math.floor(r/256*L))*255/(L-1),k:'r',n:L+' levels'}]}},
p:[['k','Bits k',1,8,1,2],['g','Colour',['colour','gray'],0]],F:{k:2}});

K('interpolation','Interpolation',1,'Zooming & resampling','FILL THE VOID',{fx:'interp',
w:R`Uses known samples to estimate unknown ones: zoom, shrink, rotate, warp. Left third: **nearest neighbour** (1 px, blocky). Middle: **bilinear** (4 px, soft). Right: **bicubic** (16 px, sharp, the standard in editors).`,
t:[['Bilinear',R`v(x,y)=ax+by+cxy+d`],['Bicubic',R`v(x,y)=\sum_{i=0}^{3}\sum_{j=0}^{3}a_{ij}x^{i}y^{j}`]],
f:[['Nearest','1 neighbour: fastest, jagged edges'],['Bilinear','4 neighbours: 4 unknowns a, b, c, d'],['Bicubic','16 neighbours: 16 unknowns, keeps fine detail'],['Order','cost and quality rise together'],['Bilinear is not linear','because of the cxy term']],
x:R`Counts to remember: 1, 4, 16 neighbours.`,
g:()=>({x:[-2.2,2.2],y:[-.2,1.15],xl:'distance from sample',yl:'weight',c:[{f:t=>Math.abs(t)<.5?1:0,n:'nearest',k:'d'},{f:t=>Math.max(0,1-Math.abs(t)),n:'bilinear',k:'b'},{f:t=>{t=Math.abs(t);return t<1?1.5*t**3-2.5*t*t+1:t<2?-.5*t**3+2.5*t*t-4*t+2:0},n:'bicubic',k:'r'}]}),
p:[['f','Shrink then zoom ×',2,24,1,8],['m','Method',['nearest','bilinear','bicubic','all three'],2]],F:{f:10,m:3}});

K('types','Types of Images',1,'Binary, grayscale, colour','BLACK. GRAY. BLOOD.',{fx:'types',
w:R`**Binary**: 1 bit per pixel, black or white. **Grayscale**: one value per pixel, usually 8 bits. **Colour**: a vector of three values, usually $3\times8=24$ bits. Left to right: all three.`,
t:[['Binary',R`g=\begin{cases}1,&f>T\\0,&f\le T\end{cases}`],['Luma from RGB',R`Y=0.299R+0.587G+0.114B`]],
f:[['Binary','L = 2, k = 1'],['Grayscale','L = 256, k = 8'],['True colour','(2⁸)³ = 16,777,216 colours, k = 24'],['Indexed','palette lookup, usually 8 bits'],['Why .587 G','the eye is most sensitive to green'],['Humans','thousands of colours, about two dozen grays']],
x:R`Same size, colour costs 24× a binary image and 3× a grayscale one.`,
g:(p,x)=>({x:[0,255],y:[0,1],hb:1,xl:'intensity',yl:'p(r)',c:[],v:[[p.T,'T = '+p.T]]}),
p:[['m','Type',['all three','binary','grayscale','colour'],0],['T','Binary threshold',0,255,1,80]]});

K('neighbours','Neighbours & Distance',1,'Basic relationships between pixels','HOW FAR TO HELL',{fx:'dist',
w:R`$N_4(p)$: the 4 horizontal and vertical neighbours. $N_D(p)$: the 4 diagonals. $N_8=N_4\cup N_D$. Pixels within a fixed distance form a **diamond** ($D_4$), **square** ($D_8$) or **disk** ($D_e$).`,
t:[['Euclidean',R`D_e=\sqrt{(x-s)^2+(y-t)^2}`],['City block',R`D_4=|x-s|+|y-t|`],['Chessboard',R`D_8=\max(|x-s|,|y-t|)`]],
f:[['D4 ball','diamond'],['D8 ball','square'],['De ball','disk'],['Always','D8 ≤ De ≤ D4'],['Metric rules','D ≥ 0; D(p,q) = D(q,p); triangle inequality'],['Dm','shortest m-path: depends on pixel values'],['Edge pixels','some neighbours fall outside the image']],
x:R`$D_4$ and $D_8$ ignore pixel values. $D_m$ does not.`,
k:[['D4',[['','','2','',''],['','2','1','2',''],['2','1','0','1','2'],['','2','1','2',''],['','','2','','']]],['D8',[[2,2,2,2,2],[2,1,1,1,2],[2,1,0,1,2],[2,1,1,1,2],[2,2,2,2,2]]]],
p:[['m','Metric',['D4 city block','D8 chessboard','De euclidean'],0],['b','Ring width',6,60,2,22],['c','Centre','pt',[.52,.52]]],F:{m:0,b:24,c:[.525,.52]}});

K('connectivity','Adjacency & Connectivity',1,'Paths, regions, components','BOUND IN FLESH',{fx:'connect',
w:R`Two pixels with values in $V$ are **adjacent** if one lies in the other's neighbourhood. A chain of adjacent pixels is a **path**. All pixels joined by paths in $S$ form a **connected component**. Each colour is one component.`,
t:[['4-adjacent',R`q\in N_4(p)`],['8-adjacent',R`q\in N_8(p)`],['m-adjacent',R`q\in N_4(p)\ \lor\ \bigl[q\in N_D(p)\land N_4(p)\cap N_4(q)\cap V=\varnothing\bigr]`]],
f:[['Why m','removes the double paths of 8-adjacency'],['Path length','n steps; closed if first = last'],['Connected set','exactly one component'],['Region','a connected subset R'],['Adjacent regions','their union is connected'],['Disjoint','regions that are not adjacent']],
x:R`m-adjacency: diagonal counts only if the two share no 4-neighbour in $V$.`,
g:()=>SVG(440,180,`<text x="80" y="16" text-anchor="middle" font-size="13" class="sm">4-path</text><text x="220" y="16" text-anchor="middle" font-size="13" class="sm">8-path</text><text x="360" y="16" text-anchor="middle" font-size="13" class="sm">m-path</text><rect x="20" y="26" width="40" height="40" class=""/><rect x="60" y="26" width="40" height="40" class="hot"/><rect x="100" y="26" width="40" height="40" class="hot"/><rect x="20" y="66" width="40" height="40" class=""/><rect x="60" y="66" width="40" height="40" class="hot"/><rect x="100" y="66" width="40" height="40" class=""/><rect x="20" y="106" width="40" height="40" class=""/><rect x="60" y="106" width="40" height="40" class=""/><rect x="100" y="106" width="40" height="40" class="hot"/><rect x="160" y="26" width="40" height="40" class=""/><rect x="200" y="26" width="40" height="40" class="hot"/><rect x="240" y="26" width="40" height="40" class="hot"/><rect x="160" y="66" width="40" height="40" class=""/><rect x="200" y="66" width="40" height="40" class="hot"/><rect x="240" y="66" width="40" height="40" class=""/><rect x="160" y="106" width="40" height="40" class=""/><rect x="200" y="106" width="40" height="40" class=""/><rect x="240" y="106" width="40" height="40" class="hot"/><rect x="300" y="26" width="40" height="40" class=""/><rect x="340" y="26" width="40" height="40" class="hot"/><rect x="380" y="26" width="40" height="40" class="hot"/><rect x="300" y="66" width="40" height="40" class=""/><rect x="340" y="66" width="40" height="40" class="hot"/><rect x="380" y="66" width="40" height="40" class=""/><rect x="300" y="106" width="40" height="40" class=""/><rect x="340" y="106" width="40" height="40" class=""/><rect x="380" y="106" width="40" height="40" class="hot"/><path class="w" style="stroke:#fff;stroke-width:3" d="M120 46H80V86"/><path style="stroke:#fff;stroke-width:3" d="M260 46L220 86L260 126M260 46H220V86"/><path style="stroke:#fff;stroke-width:3" d="M400 46H360V86L400 126"/><text x="80" y="170" text-anchor="middle" font-size="13" class="sm">stops: no path</text><text x="220" y="170" text-anchor="middle" font-size="13" class="sm">two ways: ambiguous</text><text x="360" y="170" text-anchor="middle" font-size="13" class="sm">one way only</text>`),
p:[['T','Threshold V > T',10,220,1,95],['cn','Connectivity',['4','8'],1],['mn','Ignore below (px)',1,200,1,14]]});

K('rgb','RGB Model',1,'Colour models','THREE CURSED COLOURS',{fx:'rgbc',
w:R`An **additive** model on a Cartesian cube: black at the origin, white at $(1,1,1)$, gray along the main diagonal. Built for hardware (monitors, cameras). The three strips are the R, G and B planes of one image.`,
t:[['Colours',R`(2^8)^3=16{,}777{,}216`],['Trichromatic',R`x=\frac{X}{X+Y+Z},\quad x+y+z=1`]],
f:[['Primaries (CIE)','R 700 nm, G 546.1 nm, B 435.8 nm'],['Secondaries','G+B = cyan, R+G = yellow, R+B = magenta'],['Pixel depth','24 bits = full colour'],['Safe colours','6³ = 216 (values 00 33 66 99 CC FF)'],['Chromaticity','hue and saturation together'],['Visible','about 400 to 700 nm'],['Gamut','colours a device can make; monitor > printer']],
x:R`RGB suits hardware, not humans: nobody describes blood as (150, 20, 32).`,
p:[['m','View',['split planes','R','G','B','mix gains'],0],['r','Gain R',0,2,.05,1],['g','Gain G',0,2,.05,1],['b','Gain B',0,2,.05,1]],
g:()=>SVG(300,230,`<g><path d="M90 170L190 170L190 70L90 70Z M130 130L230 130L230 30L130 30Z M90 170L130 130 M190 170L230 130 M190 70L230 30 M90 70L130 30"/><path class="dash" d="M90 170L230 30"/><circle cx="90" cy="170" r="5" class="k"/><circle cx="230" cy="30" r="5" class="w"/><circle cx="190" cy="170" r="6" fill="#e0101c" stroke="none"/><text x="60" y="190">black 0,0,0</text><text x="236" y="26">white</text><text x="196" y="186">R</text><text x="112" y="128">G</text><text x="76" y="62">B</text><text x="172" y="112" class="sm">gray line</text></g>`)});

K('cmyk','CMY & CMYK',1,'Colour models','INK IS JUST OLD BLOOD',{fx:'cmyk',
w:R`Secondary colours of light are the primary colours of **pigment**. Subtractive: each ink absorbs one light primary. Equal C, M, Y gives muddy black, so printers add **K**. Strips: the C, M, Y and K plates.`,
t:[['RGB to CMY',R`\begin{bmatrix}C\\M\\Y\end{bmatrix}=\begin{bmatrix}1\\1\\1\end{bmatrix}-\begin{bmatrix}R\\G\\B\end{bmatrix}`],['CMYK',R`K=\min(C,M,Y),\quad C\leftarrow C-K,\dots`]],
f:[['Cyan ink','absorbs red'],['Magenta ink','absorbs green'],['Yellow ink','absorbs blue'],['Why K','true black, and cheaper ink'],['Used in','printers, hard copy'],['Intensity in CMY','sᵢ = k rᵢ + (1 − k)']],
x:R`Normalise RGB to $[0,1]$ first. CMY = 1 − RGB, not 255 − RGB.`,
p:[['m','Plate',['all four','C','M','Y','K','recombined'],0],['i','Ink density',0,2,.05,1]]});

K('hsi','HSI Model',1,'Colour models','HUE OF THE BEAST',{fx:'hsi',
w:R`How humans speak of colour. **Hue**: the dominant wavelength (angle). **Saturation**: purity, how little white is mixed in. **Intensity**: achromatic brightness. It **decouples** gray from colour, so equalise $I$ without wrecking hue. Strips: H, S, I.`,
t:[['Hue',R`H=\begin{cases}\theta,&B\le G\\360^\circ-\theta,&B>G\end{cases}`],['',R`\theta=\cos^{-1}\frac{\frac12[(R-G)+(R-B)]}{\sqrt{(R-G)^2+(R-B)(G-B)}}`],['S and I',R`S=1-\frac{3\min(R,G,B)}{R+G+B},\quad I=\tfrac{R+G+B}{3}`]],
f:[['0°','red'],['120°','green'],['240°','blue'],['S','distance from the intensity axis, 0 to 1'],['I','position along the axis, 0 to 1'],['Gray pixel','S = 0, H undefined']],
x:R`If $B>G$ use $360^\circ-\theta$. The step everyone forgets.`,
p:[['m','View',['recombined','H S I strips','H only','S only','I only'],0],['dh','Rotate hue °',-180,180,1,0],['ks','Saturation ×',0,3,.05,1],['ki','Intensity ×',0,3,.05,1]],F:{m:1},
g:p=>{const d=p.dh||0,seg=(h,o,r0,r1,f)=>{const q=(t,r)=>(150+r*Math.cos(t*Math.PI/180)).toFixed(1)+' '+(105-r*Math.sin(t*Math.PI/180)).toFixed(1);return`<path d="M${q(h+o,r1)}A${r1} ${r1} 0 0 0 ${q(h+o+15.6,r1)}L${q(h+o+15.6,r0)}A${r0} ${r0} 0 0 1 ${q(h+o,r0)}Z" style="fill:hsl(${h+7} 92% 52%);stroke:none"/>`};let s='';for(let h=0;h<360;h+=15)s+=seg(h,0,72,88)+seg(h,-d,44,66);return SVG(300,210,s+`<text x="246" y="110">R 0°</text><text x="56" y="24">G 120°</text><text x="56" y="200">B 240°</text><text x="150" y="109" text-anchor="middle" font-size="15">${d>0?'+':''}${d}°</text>`)}});

K('pseudocolor','Intensity Slicing',1,'Pseudo-colour processing','PAINT THE CORPSE',{fx:'pseudo',
w:R`**Pseudo-colour** assigns colour to gray values by a rule, purely so human eyes can read a monochrome image. **Intensity slicing** cuts the intensity range with planes and paints each slab one colour: a staircase function.`,
t:[['Slicing rule',R`f(x,y)=c_k\quad\text{if}\ f(x,y)\in V_k`],['Planes',R`P\ \text{planes}\Rightarrow P+1\ \text{colours}`]],
f:[['Also called','density slicing, colour coding'],['3-D view','planes parallel to the xy plane slice the surface'],['Binary case','one plane, two colours'],['Why','eyes split thousands of colours, only ~24 grays'],['Used in','X-ray weld checks, rainfall maps, thermal']],
x:R`Pseudo-colour: colour invented from gray. Full-colour: colour captured by the sensor.`,
g:p=>({x:[0,255],y:[0,p.n+1],xl:'gray level',yl:'colour index',c:[{f:r=>Math.min(p.n-1,Math.floor(r/256*p.n))+1,k:'r',n:p.n+' slabs'}]}),
p:[['n','Number of slabs',2,32,1,8],['pal','Palette',['hellfire','jet','ultraviolet'],0]],F:{n:9,pal:1}});

K('graytocolor','Intensity to Colour',1,'Pseudo-colour processing','SEE IN DEMON VISION',{fx:'i2c',
w:R`Run the gray value through **three independent transforms** and feed the results to R, G and B. Wider range than slicing. Shifting the phase and frequency of the sinusoids chooses which gray bands scream.`,
t:[['Three transforms',R`s_R=T_R[f],\quad s_G=T_G[f],\quad s_B=T_B[f]`],['Sinusoidal',R`T_i(r)=255\,\bigl|\sin(\pi f r/255+\phi_i)\bigr|`]],
f:[['Slicing','piecewise constant special case'],['Equal phase','output is gray again'],['Phase shift','separates the colours'],['Frequency','more cycles = more colour bands'],['Classic use','airport X-ray: explosives vs garment bag']],
x:R`If all three transforms are identical the output is monochrome.`,
g:p=>({x:[0,255],y:[0,1.1],xl:'gray level',yl:'output',c:[0,1,2].map(i=>({f:r=>Math.abs(Math.sin(Math.PI*p.f*r/255+i*p.ph)),k:['r','b','d'][i],n:'RGB'[i]}))}),
p:[['f','Frequency',.5,6,.1,1.6],['ph','Phase shift',0,1.57,.01,.6]],F:{f:1.5,ph:.75}});

K('fullcolor','Colour Slicing & Complements',1,'Full-colour processing','ONLY THE RED SURVIVES',{fx:'colorop',
w:R`Full-colour processing treats each pixel as a **vector** $\mathbf{c}=[R,G,B]^T$. **Colour slicing** keeps a cube around a prototype colour and drowns the rest in neutral gray. **Complements** are opposite hues: the colour negative.`,
t:[['Cube slice',R`s_i=\begin{cases}0.5,&|r_j-a_j|>W/2\ \text{any}\ j\\r_i,&\text{otherwise}\end{cases}`],['Sphere slice',R`\sum_j(r_j-a_j)^2>R_0^2`],['Complement',R`s_i=1-r_i`]],
f:[['Per-plane','process R, G, B separately'],['Vector','process the whole pixel at once'],['Equivalent iff','works on vectors AND scalars, and components are independent'],['Brightness in HSI','s₃ = k r₃ only (1 op)'],['Brightness in RGB','sᵢ = k rᵢ (3 ops)'],['Brightness in CMY','sᵢ = k rᵢ + (1 − k)']],
x:R`Same brightness change: HSI touches 1 component, RGB and CMY touch 3.`,
p:[['m','Rite',['complement','colour slice'],1],['W','Cube width W',10,255,1,120],['t','Prototype',['blood','pale ground','cloak'],0]],F:{m:1,W:140}});

K('colorsmooth','Colour Smoothing & Sharpening',1,'Full-colour processing','SOFT SKIN, SHARP TEETH',{fx:'colorsmooth',
w:R`Neighbourhood averaging or Laplacian sharpening on colour. Either filter R, G, B **each**, or filter only **I** of HSI. The intensity-only result keeps hue and saturation, so no new colours bleed in at edges.`,
t:[['Vector mean',R`\bar{\mathbf c}=\frac1K\sum_{S_{xy}}\begin{bmatrix}R\\G\\B\end{bmatrix}`],['Vector Laplacian',R`\nabla^2\mathbf c=\begin{bmatrix}\nabla^2R\\\nabla^2G\\\nabla^2B\end{bmatrix}`]],
f:[['RGB route','3 planes; mixes hues at edges'],['HSI route','1 plane; hue and saturation survive'],['Averaging','per-plane = vector result'],['Sharpen','c − ∇²c, mask centre negative']],
x:R`Per-plane RGB smoothing ≠ intensity-only HSI smoothing.`,
p:[['m','Space',['RGB planes','I of HSI only'],0],['op','Rite',['smooth','sharpen'],1],['s','σ',.5,10,.1,3],['k','Sharpen k',0,5,.1,2]],F:{m:0,op:1,s:2.6,k:2.6}});
