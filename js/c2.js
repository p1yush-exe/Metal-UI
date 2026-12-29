/* ============================== UNIT II ============================== */
K('negative','Image Negative',2,'Point processing','INVERT THE CROSS',{fx:'negative',
w:R`Reverses the intensity scale, like a photographic negative. Best when **white or gray detail is buried in large dark regions**, as in a mammogram. Same information, easier to read.`,
t:[['Negative',R`s=L-1-r`],['Neighbourhood 1×1',R`s=T(r)\quad\text{zero-memory point operation}`]],
f:[['8-bit','s = 255 − r'],['Invertible','yes: apply it twice'],['Slope','−1, contrast magnitude unchanged'],['Histogram','mirrored left to right'],['Use','digital mammogram tissue']],
x:R`It is $L-1-r$, not $L-r$. Off-by-one is the classic lost mark.`,
g:()=>({x:[0,255],y:[0,255],hb:1,xl:'input r',yl:'output s',c:[{f:r=>r,k:'d',n:'identity'},{f:r=>255-r,k:'r',n:'negative'}]}),
p:[['m','Mode',['gray','colour'],0]]});

K('log','Log Transform',2,'Point processing','RAISE THE DEAD PIXELS',{fx:'log',
w:R`Maps a **narrow range of dark values to a wide range** of outputs and squashes the bright end. Compresses dynamic range, so it is how you display a Fourier spectrum whose values run from 0 to $10^6$.`,
t:[['Log',R`s=c\,\log(1+r)`],['Scale',R`c=\frac{L-1}{\log(1+r_{max})}`]],
f:[['Dark pixels','expanded'],['Bright pixels','compressed'],['Inverse log','the opposite: expands brights'],['The 1 +','keeps log defined at r = 0'],['Best use','displaying Fourier spectra'],['Family','one fixed curve; gamma gives many']],
x:R`Log base does not matter: $c$ absorbs it. Just use one base throughout.`,
g:p=>({x:[0,255],y:[0,255],hb:1,xl:'input r',yl:'output s',c:[{f:r=>r,k:'d',n:'identity'},{f:r=>Math.min(255,p.c*Math.log(1+r)),k:'r',n:'log'},{f:r=>Math.exp(r/45.99)-1,k:'b',n:'inv log'}]}),
p:[['c','Constant c',5,70,1,46],['m','Mode',['colour','gray'],0]],F:{c:42}});

K('gamma','Power-Law / Gamma',2,'Point processing','DARKNESS BENDS THE KNEE',{fx:'gamma',
w:R`A whole family of curves from one knob. $\gamma<1$ **brightens** (widens darks), $\gamma>1$ **darkens** (widens brights). **Gamma correction** pre-distorts with $1/\gamma$ to cancel a display's own power law.`,
t:[['Power law',R`s=c\,r^{\gamma}`],['Correction',R`s=r^{1/\gamma}\ \Rightarrow\ (r^{1/\gamma})^{\gamma}=r`]],
f:[['γ < 1','dark input gets more output range: brighter'],['γ > 1','washed-out images regain contrast: darker'],['γ = c = 1','identity'],['CRT','γ = 1.8 to 2.5, image too dark'],['Fix for 2.5','pre-process with 1/2.5 = 0.4'],['Versus log','log is one curve, gamma is a family']],
x:R`Normalise $r$ to $[0,1]$ first, apply $\gamma$, then multiply by 255.`,
g:p=>({x:[0,255],y:[0,255],hb:1,xl:'input r',yl:'output s',c:[{f:r=>r,k:'d',n:'γ = 1'},{f:r=>255*p.c*Math.pow(r/255,p.g),k:'r',n:'γ = '+p.g}]}),
p:[['g','Gamma γ',.1,5,.05,.45],['c','Constant c',.2,2,.05,1]],F:{g:.42}});

K('stretch','Contrast Stretching',2,'Piecewise-linear transforms','STRETCH THEM ON THE RACK',{fx:'stretch',
w:R`The simplest **piecewise-linear** function. Expands the used range of intensities to fill the whole scale. Control points $(r_1,s_1),(r_2,s_2)$ shape it. Push $r_1=r_2$ and it collapses into **thresholding**.`,
t:[['Middle segment',R`s=s_1+\frac{s_2-s_1}{r_2-r_1}(r-r_1)`],['Full-scale',R`s=\frac{r-r_{min}}{r_{max}-r_{min}}(L-1)`]],
f:[['r₁=s₁, r₂=s₂','identity, no change'],['r₁=r₂, s₁=0, s₂=L−1','thresholding: binary image'],['Must hold','r₁ ≤ r₂ and s₁ ≤ s₂ (monotonic)'],['Pro','arbitrarily complex shapes'],['Con','needs more user input'],['Cause of low contrast','poor light, small sensor range, wrong aperture']],
x:R`Keep it single-valued and monotonic, or intensities reverse order.`,
g:p=>{const a=Math.min(p.r1,p.r2),b=Math.max(p.r1,p.r2);return{x:[0,255],y:[0,255],hb:1,xl:'input r',yl:'output s',c:[{f:r=>r,k:'d',n:'identity'},{pts:[[0,0],[a,p.s1],[b,p.s2],[255,255]],k:'r',n:'T(r)'}],m:[[a,p.s1,'(r1,s1)'],[b,p.s2,'(r2,s2)']]}},
p:[['r1','r₁',0,255,1,25],['s1','s₁',0,255,1,0],['r2','r₂',0,255,1,130],['s2','s₂',0,255,1,245],['m','Mode',['colour','gray'],0]],F:{r1:22,s1:0,r2:118,s2:250}});

K('levelslice','Intensity-Level Slicing',2,'Piecewise-linear transforms','ISOLATE THE SINNERS',{fx:'slice',
w:R`Highlights one band of intensities $[A,B]$. **Approach 1**: band white, everything else dark: a binary image. **Approach 2**: brighten the band, leave the rest of the image alone.`,
t:[['Binary',R`s=\begin{cases}L-1,&A\le r\le B\\0,&\text{otherwise}\end{cases}`],['Preserving',R`s=\begin{cases}L-1,&A\le r\le B\\r,&\text{otherwise}\end{cases}`]],
f:[['Approach 1','two levels, background lost'],['Approach 2','background tonality kept'],['Use','water in satellite images, flaws in X-ray, blood flow'],['Versus threshold','two limits, not one']],
x:R`Slicing selects a BAND of intensities. Bit-plane slicing selects a BIT. Different things.`,
g:p=>({x:[0,255],y:[0,270],hb:1,xl:'input r',yl:'output s',c:[{f:r=>r>=p.A&&r<=p.B?255:p.m?r:8,k:'r',n:'T(r)'}]}),
p:[['A','A',0,255,1,120],['B','B',0,255,1,200],['m','Background',['black','preserve'],1]],F:{A:95,B:190,m:1}});

K('bitplane','Bit-Plane Slicing',2,'Piecewise-linear transforms','EIGHT LAYERS OF HELL',{fx:'bitplane',
w:R`An 8-bit image is eight 1-bit images stacked. Plane 7 (MSB) carries most of the picture; plane 0 (LSB) is nearly noise. Left to right: planes **7, 6, 5 … 0**. Drop the low planes and nobody notices: that is compression.`,
t:[['Plane n',R`b_n=\left\lfloor\frac{r}{2^n}\right\rfloor\bmod 2`],['Rebuild',R`r=\sum_{n=0}^{7}b_n2^{n}`]],
f:[['Plane 7','same as thresholding at 128'],['Planes 4–7','visually significant data'],['Planes 0–3','subtle detail and noise'],['Keep 7 + 6','recognisable, flat background'],['Keep 4 planes','50% saving, near original'],['Watermarking','hide data in the LSB']],
x:R`Plane 7 is bit value 128, not 2⁸. Count planes from 0.`,
g:()=>({x:[0,8],y:[0,140],xl:'bit plane',yl:'weight',c:[{b:[1,2,4,8,16,32,64,128],k:'r'}]}),
p:[['m','View',['single plane','all planes','rebuild top planes'],0],['b','Plane / lowest kept',0,7,1,6]],F:{m:1}});

K('histeq','Histogram Equalization',2,'Histogram processing','ALL SHALL BURN EQUALLY',{fx:'histeq',
w:R`Maps intensities through their own **CDF** so the output histogram is (nearly) uniform. Where $p(r)$ is tall the curve is steep, spreading crowded levels apart. Automatic: no parameters at all.`,
t:[['Continuous',R`s=T(r)=(L-1)\int_0^r p_r(w)\,dw`],['Discrete',R`s_k=(L-1)\sum_{j=0}^{k}\frac{n_j}{MN}`],['Result',R`p_s(s)=p_r(r)\left|\frac{dr}{ds}\right|=\frac{1}{L-1}`]],
f:[['T(r) must be','monotonically increasing, range preserved'],['Dark image','histogram crowds left'],['Low contrast','narrow hump in the middle'],['High contrast','wide, near uniform'],['Discrete result','flat only approximately: levels merge'],['Weakness','global: can boost noise, wash out']],
x:R`Order: $n_k\to p_k\to$ CDF $\to\times(L-1)\to$ round. Never forget the last two.`,
g:(p,x)=>({x:[0,255],y:[0,1.02],hb:1,xl:'input r',yl:'s = CDF(r)',c:[{f:(()=>{let s=0;const C=x.h.map(v=>s+=v);return r=>C[Math.round(r)]})(),k:'r',n:'CDF'}]}),
p:[['a','Strength',0,1,.05,1]]});

K('histmatch','Histogram Matching',2,'Histogram processing','WEAR ANOTHER FACE',{fx:'histmatch',
w:R`Also **specification**. Force the image to have a histogram you choose. Equalise the input ($T$), equalise the target ($G$), then run the target's mapping backwards.`,
t:[['Equalise input',R`s=T(r)=(L-1)\sum p_r`],['Equalise target',R`v=G(z)=(L-1)\sum p_z`],['Match',R`z=G^{-1}\bigl[T(r)\bigr]`]],
f:[['When','equalization gives a washed-out result'],['G must be','invertible: strictly monotonic'],['No exact match','take the closest G(z); on a tie the smallest z'],['Uniform target','reduces to equalization'],['Trial and error','no fixed rule for choosing the target']],
x:R`Third column runs **backwards**: find $z$ whose $G(z)$ is closest to $s$.`,
g:(p,x)=>{const t=[];let s=0;for(let i=0;i<256;i++){const v=p.w*Math.exp(-((i-p.m1)**2)/(2*p.s1**2))/p.s1+(1-p.w)*Math.exp(-((i-p.m2)**2)/(2*p.s2**2))/p.s2;t.push(v);s+=v}const m=Math.max(...t);return{x:[0,255],y:[0,1.05],hb:1,xl:'intensity',yl:'p',c:[{f:r=>t[Math.round(r)]/m,k:'r',n:'target'}]}},
p:[['m1','Peak 1',0,255,1,50],['s1','Width 1',4,80,1,20],['m2','Peak 2',0,255,1,180],['s2','Width 2',4,80,1,35],['w','Weight of peak 1',0,1,.05,.6]],F:{m1:70,s1:26,m2:205,s2:26,w:.6}});

K('localhist','Local Histogram',2,'Histogram processing & statistics','DIG UP WHAT IS BURIED',{fx:'localhist',
w:R`Global equalization ignores small areas. **Local** processing slides a window and equalises using only that neighbourhood, dragging hidden detail out of shadow. Local **mean and variance** can also decide which pixels to enhance.`,
t:[['Mean',R`m=\sum_{i=0}^{L-1}r_i\,p(r_i)`],['Variance',R`\sigma^2=\sum_{i}(r_i-m)^2p(r_i)`],['n-th moment',R`\mu_n=\sum_i(r_i-m)^n p(r_i)`]],
f:[['Mean m','average brightness'],['Variance σ²','contrast'],['Local rule','boost if m_S ≤ k₀m_G and k₁σ_G ≤ σ_S ≤ k₂σ_G'],['Cost','histogram per pixel; updated by one column'],['Overlap','overlapping windows avoid blocky seams'],['Clip limit','caps noise amplification (CLAHE)']],
x:R`$\mu_0=1$, $\mu_1=0$, $\mu_2=\sigma^2$. Always.`,
p:[['n','Window (px)',9,161,2,71],['clip','Clip limit',.5,8,.1,3]],F:{n:81,clip:2.6}});

K('arithmetic','Arithmetic & Logic',2,'Operations on image pairs','SUBTRACT THE LIVING',{fx:'arith',
w:R`Pixel-by-pixel work on two images of the same size. **Subtraction** shows what changed. **AND / OR** with a binary mask carve a region of interest. Result may go negative, so rescale before display.`,
t:[['Subtraction',R`g(x,y)=f(x,y)-h(x,y)`],['Rescale',R`s=\frac{g-g_{min}}{g_{max}-g_{min}}(L-1)`]],
f:[['Mask-mode radiography','after dye minus before dye = arteries'],['AND mask','keep ROI, black outside'],['OR mask','keep ROI, white outside'],['NOT','the negative'],['Multiplication','shading correction, ROI masking'],['Subtraction range','−255 to 255']],
x:R`Logic operators act on bits: $0$ AND $x=0$, $255$ OR $x=255$.`,
p:[['m','Operation',['f − blurred f','f − top 4 bits','AND mask','OR mask'],0],['k','Scale',1,20,1,8]],F:{m:2,k:4}});

K('averaging','Image Averaging',2,'Operations on image pairs','SUMMON THE LEGION',{fx:'averaging',
w:R`Shoot the same scene $K$ times and average. The signal stays; **zero-mean uncorrelated** noise cancels. Strips: $K=1, 4, 16, 64$ noisy frames.`,
t:[['Noisy frame',R`g_i(x,y)=f(x,y)+\eta_i(x,y)`],['Average',R`\bar g=\frac1K\sum_{i=1}^{K}g_i,\qquad E[\bar g]=f`],['Noise falls',R`\sigma_{\bar g}=\frac{\sigma_\eta}{\sqrt K}`]],
f:[['Needs','registered frames, zero-mean uncorrelated noise'],['Variance','drops by K'],['Std dev','drops by √K'],['Used in','astronomy (galaxy NGC 3314)'],['Versus blur','no loss of sharpness']],
x:R`Variance ÷ $K$. Standard deviation ÷ $\sqrt K$. Read which one is asked.`,
g:p=>({x:[1,64],y:[0,1.05],xl:'frames K',yl:'noise σ / σ₀',c:[{f:k=>1/Math.sqrt(k),k:'r',n:'1/√K'}],m:p.m?[[p.K,1/Math.sqrt(p.K),'K='+p.K]]:[]}),
p:[['m','View',['strips','single'],1],['K','Frames K',1,64,1,4],['s','Noise σ',5,120,1,64]],F:{m:0,s:78}});

K('convolution','Correlation & Convolution',2,'Spatial filtering mechanics','TURN THE CROSS UPSIDE DOWN',{fx:'convolve',
w:R`Slide a mask over the image, multiply, sum. **Correlation** uses the mask as is. **Convolution** rotates it 180° first. Same result when the mask is symmetric. This slide: an emboss kernel.`,
t:[['Correlation',R`w\star f=\sum_{s=-a}^{a}\sum_{t=-b}^{b}w(s,t)\,f(x+s,y+t)`],['Convolution',R`w*f=\sum_{s=-a}^{a}\sum_{t=-b}^{b}w(s,t)\,f(x-s,y-t)`]],
f:[['Mask size','m = 2a+1, n = 2b+1: odd, smallest 3×3'],['Impulse * w','convolution copies w'],['Impulse ⋆ w','correlation gives w rotated 180°'],['Padding','(m−1)/2 rows, (n−1)/2 columns each side'],['Full output','(M+m−1) × (N+n−1)'],['Linear filter','sum of products; median is not']],
x:R`Flip BOTH axes for convolution. One flip is a mirror, not 180°.`,
k:[['emboss',[[-2,-1,0],[-1,1,1],[0,1,2]]],['rotated 180°',[[2,1,0],[1,1,-1],[0,-1,-2]]]],
p:[['k','Kernel',['emboss','shift','Sobel x','sharpen'],0],['m','Operation',['correlate','convolve'],0]],F:{k:0}});

K('smoothing','Smoothing: Box & Gaussian',2,'Smoothing linear filters','DROWN THE DETAIL',{fx:'smooth',
w:R`Replace each pixel with the (weighted) average of its neighbourhood. Kills noise and small detail, bridges gaps, **blurs edges**. Box weights all equally; weighted average favours the centre.`,
t:[['Weighted average',R`g(x,y)=\frac{\sum_s\sum_t w(s,t)f(x+s,y+t)}{\sum_s\sum_t w(s,t)}`],['Gaussian',R`w(s,t)=K\,e^{-(s^2+t^2)/2\sigma^2}`]],
f:[['Lowpass','averaging = integration'],['Bigger mask','more blur'],['Coefficients','sum to 1, so flat areas keep brightness'],['Box','fast, blocky artefacts'],['Gaussian','isotropic, separable, no ringing'],['Use','drop small objects before thresholding']],
x:R`Divide by the SUM of the weights: 9 for the box, 16 for the weighted mask.`,
k:[['1/9 box',[[1,1,1],[1,1,1],[1,1,1]]],['1/16 weighted',[[1,2,1],[2,4,2],[1,2,1]]]],
p:[['m','Mask',['box','Gaussian'],0],['n','Size n (px)',3,61,2,15]],F:{m:0,n:19}});

K('median','Median Filter',2,'Order-statistic filters','BEHEAD THE OUTLIERS',{fx:'median',
w:R`Non-linear. Sort the window, keep the middle value. Isolated spikes never reach the middle, so **salt-and-pepper dies** while edges stay sharp. Left half: corrupted. Right half: healed.`,
t:[['Median',R`\hat f(x,y)=\underset{(s,t)\in S_{xy}}{\mathrm{median}}\{g(s,t)\}`]],
f:[['Rank','50th percentile'],['3×3','5th of 9 values; 5×5: 13th of 25'],['Beats averaging','on impulse noise, with far less blur'],['Removes','clusters smaller than half the window'],['Non-linear','no Fourier-domain equivalent'],['Fails when','impulse density > ~20%']],
x:R`Sort first. The median of {3, 9, 1} is 3, not 9.`,
p:[['m','View',['before | after','median','mean instead','noisy input'],1],['n','Window n',3,9,2,3],['d','Noise %',0,60,1,20]],F:{m:0,n:3,d:22}});

K('laplacian','Laplacian Sharpening',2,'Sharpening: second derivative','HONE THE DRAGONSLAYER',{fx:'laplacian',
w:R`The simplest **isotropic second derivative**. Zero on flat areas and along ramps, strong at the start and end of any change. Subtract it from the image (negative centre) and edges bite.`,
t:[['Laplacian',R`\nabla^2f=\frac{\partial^2f}{\partial x^2}+\frac{\partial^2f}{\partial y^2}`],['Discrete',R`f(x{+}1,y)+f(x{-}1,y)+f(x,y{+}1)+f(x,y{-}1)-4f`],['Sharpen',R`g=f+c\,\nabla^2f,\quad c=\begin{cases}-1&\text{centre}<0\\+1&\text{centre}>0\end{cases}`]],
f:[['1st derivative','thick edges, non-zero along the ramp'],['2nd derivative','thin double edge, zero-crossing'],['Rotation','isotropic at 90° (4-mask), 45° (8-mask)'],['Linear','yes'],['Noise','amplified badly'],['Sum of mask','0, so flat areas go black']],
x:R`Centre $-4$: **subtract**. Centre $+4$: **add**. Combined mask centre is 5.`,
k:[['∇² 4-nbr',[[0,1,0],[1,-4,1],[0,1,0]]],['∇² 8-nbr',[[1,1,1],[1,-8,1],[1,1,1]]],['sharpen',[[0,-1,0],[-1,5,-1],[0,-1,0]]]],
p:[['m','View',['|∇²f|','scaled (gray 128)','sharpened'],2],['k','Mask',['4-neighbour','8-neighbour'],1],['c','Strength c',0,5,.1,1.2]],F:{m:0,k:1}});

K('unsharp','Unsharp & High-Boost',2,'Sharpening','BLUR IT TO KILL IT',{fx:'unsharp',
w:R`A darkroom trick: blur a copy, subtract it to get a **mask** of detail, add the mask back. $k=1$ is **unsharp masking**; $k>1$ is **high-boost**. Too much gives bright halos.`,
t:[['Mask',R`g_{mask}(x,y)=f(x,y)-\bar f(x,y)`],['Result',R`g(x,y)=f(x,y)+k\,g_{mask}(x,y)`]],
f:[['1','blur f to get f̄'],['2','mask = f − f̄'],['3','g = f + k · mask'],['k = 1','unsharp masking'],['k > 1','high-boost filtering'],['k < 1','de-emphasised unsharp'],['Used in','printing and publishing']],
x:R`The mask is ORIGINAL minus BLURRED. The name is a lie.`,
g:p=>({x:[0,40],y:[-60,320],xl:'x across an edge',yl:'intensity',c:[{f:x=>60+140/(1+Math.exp(-(x-20)*.9)),k:'d',n:'f'},{f:x=>{const f=t=>60+140/(1+Math.exp(-(t-20)*.9));let b=0,s=0;for(let i=-9;i<=9;i++){const w=Math.exp(-i*i/(2*(p.s*1.1)**2));b+=w*f(x+i);s+=w}return f(x)+p.k*(f(x)-b/s)},k:'r',n:'g'}]}),
p:[['s','Blur σ',.5,12,.1,3],['k','Boost k',0,8,.1,2.5]],F:{s:3.4,k:3.6}});

K('gradient','Gradient: Roberts & Sobel',2,'Sharpening: first derivative','THE EDGE IS ALL THAT REMAINS',{fx:'gradient',
w:R`The gradient vector points in the direction of **greatest rate of change**; its magnitude is edge strength. Stronger than the Laplacian on ramps and steps, weaker on noise and fine detail.`,
t:[['Gradient',R`\nabla f=\begin{bmatrix}g_x\\g_y\end{bmatrix}=\begin{bmatrix}\partial f/\partial x\\\partial f/\partial y\end{bmatrix}`],['Magnitude',R`M=\sqrt{g_x^2+g_y^2}\approx|g_x|+|g_y|`],['Direction',R`\alpha=\tan^{-1}(g_y/g_x)`]],
f:[['Roberts','gx = z₉ − z₅, gy = z₈ − z₆'],['Sobel gx','(z₇+2z₈+z₉) − (z₁+2z₂+z₃)'],['Sobel gy','(z₃+2z₆+z₉) − (z₁+2z₄+z₇)'],['Weight 2','a little smoothing toward the centre'],['Mask sum','0: no response on flat areas'],['Edge direction','perpendicular to the gradient'],['Magnitude','non-linear, not isotropic for |gx|+|gy|']],
x:R`Slides' $x$ axis points DOWN the rows, so $g_x$ finds horizontal edges.`,
k:[['Sobel gx',[[-1,-2,-1],[0,0,0],[1,2,1]]],['Sobel gy',[[-1,0,1],[-2,0,2],[-1,0,1]]]],
p:[['o','Operator',['Sobel','Prewitt','Roberts'],0],['m','Show',['magnitude','vertical edges','horizontal edges','|gx|+|gy|'],0]],F:{}});

K('dft','2-D Fourier Transform',2,'Frequency domain','HEAR THE CHOIR OF THE DAMNED',{fx:'dft',
w:R`Every image is a sum of sinusoids. The DFT says how much of each. **Centre = low frequency** (average, smooth areas), **outside = high frequency** (edges, noise). Edges in space give streaks perpendicular to them. Shown: centred $\log(1+|F|)$.`,
t:[['Forward',R`F(u,v)=\sum_{x=0}^{M-1}\sum_{y=0}^{N-1}f(x,y)\,e^{-j2\pi(ux/M+vy/N)}`],['Inverse',R`f(x,y)=\frac1{MN}\sum_u\sum_v F(u,v)\,e^{j2\pi(ux/M+vy/N)}`],['Spectrum',R`|F|=\sqrt{R^2+I^2},\quad\phi=\tan^{-1}\tfrac{I}{R},\quad P=|F|^2`]],
f:[['F(0,0)','DC term = MN × mean'],['Centring','multiply f by (−1)^(x+y)'],['Conjugate symmetry','f real: F(u,v) = F*(−u,−v)'],['Display','s = c log(1 + |F|)'],['Slides put 1/MN','on the forward transform: then F(0,0) = mean']],
x:R`Check where $1/MN$ sits: with it forward, $F(0,0)$ is the mean; with it inverse, the sum.`,
p:[['c','Log constant',1,400,1,60],['z','Zoom',1,8,.5,2],['m','Show',['magnitude','phase'],0]],F:{c:50,z:2}});

K('dftprops','Properties of the 2-D DFT',2,'Frequency domain','THE PHASE IS THE SOUL',{fx:'dftprops',
w:R`Throw away the magnitude, keep only **phase**: Guts is still there. Keep only magnitude: nothing. Phase carries *where*, magnitude carries *how much*.`,
t:[['Translation',R`f(x-x_0,y-y_0)\Leftrightarrow F(u,v)e^{-j2\pi(ux_0/M+vy_0/N)}`],['Convolution',R`f*h\Leftrightarrow F\,H,\qquad f\,h\Leftrightarrow F*H`],['Periodicity',R`F(u,v)=F(u{+}k_1M,\,v{+}k_2N)`]],
f:[['Translation','changes phase only, |F| fixed'],['Rotation','rotate f by θ, F rotates by θ'],['Linearity','af + bg ⇔ aF + bG'],['Scaling','wide in space = narrow in frequency'],['Centring','f(x,y)(−1)^(x+y) ⇔ F(u−M/2, v−N/2)'],['Separable','2-D = 1-D on rows, then on columns'],['Gaussian','transforms to a Gaussian'],['Box','transforms to a sinc']],
x:R`Shift the image: the magnitude spectrum does not move at all.`,
p:[['m','Keep',['phase only','magnitude only','zero the DC','shift by phase'],0],['dx','Shift x',-.5,.5,.01,.2],['dy','Shift y',-.5,.5,.01,.1]],F:{m:0}});

K('ilpf','Ideal Lowpass',2,'Frequency smoothing','THE GUILLOTINE',{fx:'lowpass',
w:R`Chop every frequency beyond $D_0$. Physically impossible with components, trivial in code. The sharp cut in frequency is a **sinc** in space, so every edge grows ghost echoes: **ringing**.`,
t:[['ILPF',R`H(u,v)=\begin{cases}1,&D(u,v)\le D_0\\0,&D(u,v)>D_0\end{cases}`],['Distance',R`D=\sqrt{(u-\tfrac M2)^2+(v-\tfrac N2)^2}`],['Power kept',R`\alpha=100\,\frac{\sum_{D\le D_0}P(u,v)}{\sum P(u,v)}`]],
f:[['D₀','cut-off frequency'],['Small D₀','heavy blur, heavy ringing'],['Centre lobe of sinc','causes blur'],['Outer lobes','cause ringing'],['Not realisable','in hardware']],
x:R`Blur comes from the main lobe, ringing from the side lobes.`,
g:p=>({x:[0,120],y:[0,1.1],xl:'D(u,v)',yl:'H',c:[{f:D=>D<=p.D?1:0,k:'r',n:'H'}],heat:D=>D<=p.D?1:0}),
p:[['D','Cut-off D₀',3,120,1,20],['t','Type',['ideal','Butterworth','Gaussian'],0]],F:{t:0,D:18}});

K('blpf','Butterworth Lowpass',2,'Frequency smoothing','A SLOWER DEATH',{fx:'lowpass',
w:R`A tunable slope between the Gaussian's grace and the **ideal**'s axe. Order $n$ sets the steepness. $H=0.5$ exactly at $D_0$, for every order.`,
t:[['BLPF',R`H(u,v)=\frac{1}{1+\left[D(u,v)/D_0\right]^{2n}}`]],
f:[['n = 1','no ringing'],['n = 2','imperceptible ringing: the best compromise'],['n = 20','behaves like the ideal filter'],['At D = D₀','H = 0.5'],['n → ∞','ideal lowpass']],
x:R`At $D=D_0$ the answer is 0.5. No calculation, any $n$.`,
g:p=>({x:[0,120],y:[0,1.1],xl:'D(u,v)',yl:'H',c:[{f:D=>1/(1+(D/p.D)**2),k:'d',n:'n = 1'},{f:D=>1/(1+(D/p.D)**(2*p.n)),k:'r',n:'n = '+p.n}],heat:D=>1/(1+(D/p.D)**(2*p.n)),m:[[p.D,.5]]}),
p:[['D','Cut-off D₀',3,120,1,20],['n','Order n',1,20,1,2],['t','Type',['ideal','Butterworth','Gaussian'],1]],F:{t:1,D:13,n:2}});

K('glpf','Gaussian Lowpass',2,'Frequency smoothing','SUFFOCATE SOFTLY',{fx:'lowpass',
w:R`A Gaussian in frequency is a Gaussian in space: no side lobes, so **no ringing, ever**. Less smoothing than a Butterworth of order 2 at the same cut-off. First choice in medical imaging, where artefacts are unacceptable.`,
t:[['GLPF',R`H(u,v)=e^{-D^2(u,v)/2D_0^2}`],['Space pair',R`h(x)=\sqrt{2\pi}\,\sigma A\,e^{-2\pi^2\sigma^2x^2}`]],
f:[['At D = D₀','H = 0.607'],['Ringing','none, guaranteed'],['Reciprocal widths','broad H = narrow h'],['Uses','joining broken characters, cosmetic smoothing, satellite scan lines']],
x:R`At $D=D_0$: ideal 1, Butterworth 0.5, Gaussian **0.607**.`,
g:p=>({x:[0,120],y:[0,1.1],xl:'D(u,v)',yl:'H',c:[{f:D=>1/(1+(D/p.D)**4),k:'d',n:'BLPF 2'},{f:D=>Math.exp(-D*D/(2*p.D*p.D)),k:'r',n:'GLPF'}],heat:D=>Math.exp(-D*D/(2*p.D*p.D)),m:[[p.D,.607]]}),
p:[['D','Cut-off D₀',2,120,1,15],['t','Type',['ideal','Butterworth','Gaussian'],2]],F:{t:2,D:8}});

K('highpass','Highpass Filters',2,'Frequency sharpening','BURN THE LOW, KEEP THE BONE',{fx:'highpass',
w:R`The reverse: kill the slow, keep the violent. Any highpass is one minus its lowpass. Same family: **ideal** rings, **Butterworth** compromises, **Gaussian** is cleanest even on thin bars.`,
t:[['From lowpass',R`H_{HP}(u,v)=1-H_{LP}(u,v)`],['Butterworth',R`H=\frac{1}{1+[D_0/D]^{2n}}`],['Gaussian',R`H=1-e^{-D^2/2D_0^2}`]],
f:[['DC term','removed: average goes to 0, image goes dark'],['IHPF','H = 0 inside D₀, 1 outside; ringing'],['BHPF','smoother transition'],['GHPF','smoothest, no ringing'],['Use','edge extraction, fingerprint enhancement'],['At D = D₀','BHPF 0.5, GHPF 0.393']],
x:R`Butterworth HP flips the ratio: $D_0/D$, not $D/D_0$.`,
g:p=>({x:[0,120],y:[0,1.1],xl:'D(u,v)',yl:'H',c:[{f:D=>D>p.D?1:0,k:'d',n:'ideal'},{f:D=>1/(1+(p.D/Math.max(D,.1))**(2*p.n)),k:'b',n:'BHPF'},{f:D=>1-Math.exp(-D*D/(2*p.D*p.D)),k:'r',n:'GHPF'}],heat:D=>1-Math.exp(-D*D/(2*p.D*p.D))}),
p:[['t','Type',['ideal','Butterworth','Gaussian'],2],['D','Cut-off D₀',1,100,1,25],['n','Order n',1,10,1,2],['a','Display',['signed','|g|'],0]],F:{t:2,D:22,a:0}});

K('hfe','High-Frequency Emphasis',2,'Frequency sharpening','SCREAM BUT KEEP THE BODY',{fx:'hfe',
w:R`Plain highpass loses the background. Add a **constant** so the DC term survives: the image stays, the edges get louder. Unsharp masking and high-boost are special cases. The Laplacian also has a frequency form.`,
t:[['Emphasis',R`g=\mathcal F^{-1}\{[k_1+k_2H_{HP}(u,v)]\,F(u,v)\}`],['High-boost',R`H=1+k\,H_{HP},\quad k=1:\text{unsharp}`],['Laplacian',R`H(u,v)=-4\pi^2D^2(u,v)`]],
f:[['k₁','how much of the original survives (DC)'],['k₂','how loud the edges get'],['k₁ = 1, k₂ = 1','unsharp masking'],['k₂ > 1','high-boost'],['Follow with','histogram equalization (chest X-ray)'],['Laplacian','g = f + c∇²f with c = −1']],
x:R`$k_1\ge0$ keeps the tone, $k_2>0$ sets the bite.`,
g:p=>({x:[0,120],y:[0,Math.max(2,p.k1+p.k2)*1.08],xl:'D(u,v)',yl:'H',c:[{f:()=>p.k1,k:'d',n:'k₁'},{f:D=>p.k1+p.k2*(1-Math.exp(-D*D/(2*p.D*p.D))),k:'r',n:'H'}],heat:D=>(p.k1+p.k2*(1-Math.exp(-D*D/(2*p.D*p.D))))/(p.k1+p.k2)}),
p:[['k1','k₁',0,2,.05,.6],['k2','k₂',0,8,.1,2],['D','Cut-off D₀',2,100,1,20]],F:{k1:.75,k2:3.2,D:26}});

K('homomorphic','Homomorphic Filtering',2,'Frequency domain','TEAR LIGHT FROM FLESH',{fx:'homo',
w:R`$f=i\cdot r$ cannot be split by a Fourier transform, but its **logarithm** can: $\ln f=\ln i+\ln r$. Filter, then exponentiate. Squash illumination (low), boost reflectance (high): dynamic range down, contrast up.`,
t:[['Pipeline',R`f\to\ln\to\mathcal F\to H(u,v)\to\mathcal F^{-1}\to\exp\to g`],['Filter',R`H=(\gamma_H-\gamma_L)\bigl[1-e^{-c\,D^2/D_0^2}\bigr]+\gamma_L`]],
f:[['i(x,y)','slow, low frequency'],['r(x,y)','abrupt, high frequency'],['γ_L < 1','suppress illumination'],['γ_H > 1','amplify reflectance'],['c','steepness of the slope'],['Why ln','FT of a product is not the product of FTs']],
x:R`$\gamma_L<1$ and $\gamma_H>1$ together: compression AND enhancement.`,
g:p=>({x:[0,120],y:[0,Math.max(2,p.gh)*1.1],xl:'D(u,v)',yl:'H',c:[{f:()=>1,k:'d',n:'1'},{f:D=>(p.gh-p.gl)*(1-Math.exp(-p.c*D*D/(p.D*p.D)))+p.gl,k:'r',n:'H'}]}),
p:[['gl','γ_L',0,1,.05,.5],['gh','γ_H',1,3,.05,1.6],['c','Slope c',.2,4,.1,1],['D','Cut-off D₀',2,100,1,20]],F:{gl:.45,gh:1.75,c:1,D:10}});

K('noise','Noise Models',2,'Image restoration','EACH NOISE HAS A NAME',{fx:'noise',
w:R`Noise enters at acquisition (sensor, heat) and transmission (channel). It is assumed independent of position and of the image. Strips: **Gaussian, Rayleigh, Erlang, exponential, uniform, salt-and-pepper**.`,
t:[['Gaussian',R`p(z)=\frac{1}{\sqrt{2\pi}\sigma}e^{-(z-\bar z)^2/2\sigma^2}`],['Rayleigh',R`p(z)=\tfrac2b(z-a)e^{-(z-a)^2/b},\ z\ge a`],['Erlang / exp.',R`\frac{a^bz^{b-1}}{(b-1)!}e^{-az}\ ;\quad a\,e^{-az}`]],
f:[['Gaussian','68% in ±σ, 95% in ±2σ; electronics, sensor heat'],['Rayleigh','mean a+√(πb/4), var b(4−π)/4; range imaging'],['Erlang','mean b/a, var b/a²; laser imaging'],['Exponential','Erlang with b = 1: mean 1/a, var 1/a²'],['Uniform','mean (a+b)/2, var (b−a)²/12'],['Impulse','Pa at a (pepper), Pb at b (salt); unipolar if one is 0'],['Periodic','spikes in the spectrum']],
x:R`Find the model: take a flat patch, histogram it, match the shape.`,
g:p=>{const E=z=>z<0?0:z*z*Math.exp(-z*.9)*.9**3*z/6*2.9,D=[z=>Math.exp(-((z-4)**2)/2),z=>z<1?0:(z-1)/2*Math.exp(-((z-1)**2)/8)*1.65,z=>E(z)*.5/.45,z=>Math.exp(-z*.7),z=>z>2.5&&z<6.5?.6:0,z=>Math.abs(z-1)<.06?.6:Math.abs(z-9)<.06?.6:0],n=['Gauss','Rayleigh','Erlang','exp','uniform','impulse'],k=p.m-1,c=k>=0&&k<6?[[0,'d'],[k,'r']].filter(([q],i)=>i||k):[[0,'b'],[1,'r'],[3,'d']];return{x:[0,10],y:[0,1.1],xl:'z',yl:'p(z), scaled',c:c.map(([q,s])=>({f:D[q],k:s,n:n[q]}))}},
p:[['m','Model',['all six','Gaussian','Rayleigh','Erlang','exponential','uniform','salt & pepper','periodic'],0],['a','Strength',0,120,1,40]],F:{m:0,a:58}});

K('meanfilters','Mean Filters',2,'Restoration: noise only','FOUR WAYS TO BLEED',{fx:'meanf',
w:R`Arithmetic, geometric, harmonic, contraharmonic. The right one depends on the noise. Left: pepper-corrupted image. Right: **contraharmonic** with $Q=+1.5$.`,
t:[['Arithmetic',R`\hat f=\frac1{mn}\sum g`],['Geometric',R`\hat f=\Bigl[\prod g\Bigr]^{1/mn}`],['Harmonic',R`\hat f=\frac{mn}{\sum 1/g}`],['Contraharmonic',R`\hat f=\frac{\sum g^{Q+1}}{\sum g^{Q}}`]],
f:[['Arithmetic','smooths, blurs'],['Geometric','same smoothing, loses less detail'],['Harmonic','salt yes, Gaussian yes, pepper NO'],['Q > 0','kills pepper'],['Q < 0','kills salt'],['Q = 0','arithmetic mean'],['Q = −1','harmonic mean']],
x:R`**P**ositive Q kills **P**epper. Never mix the sign: it makes things far worse.`,
p:[['t','Filter',['arithmetic','geometric','harmonic','contraharmonic'],3],['n','Window n',3,9,2,3],['Q','Order Q',-3,3,.1,1.5],['nz','Noise',['Gaussian','salt','pepper'],2],['s','View',['after','before | after'],0]],F:{t:3,n:3,Q:1.5,nz:2,s:1}});

K('orderstats','Max, Min, Midpoint, Alpha',2,'Restoration: order statistics','FEAST OR FAMINE',{fx:'orderf',
w:R`Rank the window, then choose. Left: **min** (darkest devours). Right: **max** (brightest devours). In between: median, **midpoint**, and **alpha-trimmed mean**.`,
t:[['Max / min',R`\hat f=\max\{g(s,t)\},\qquad\hat f=\min\{g(s,t)\}`],['Midpoint',R`\hat f=\tfrac12[\max+\min]`],['Alpha-trimmed',R`\hat f=\frac{1}{mn-d}\sum g_r(s,t)`]],
f:[['Max','finds brightest points, removes PEPPER'],['Min','finds darkest points, removes SALT'],['Midpoint','Gaussian or uniform noise'],['Alpha d = 0','arithmetic mean'],['Alpha d = mn − 1','median'],['Alpha use','mixed salt-and-pepper + Gaussian'],['Trim','d/2 lowest and d/2 highest removed']],
x:R`Max removes pepper (dark). Min removes salt (bright). Opposites.`,
p:[['t','Filter',['max','min','midpoint','median','alpha-trimmed','min | max'],0],['n','Window n',3,15,2,5],['d','Trim d (% of mn)',0,96,2,40]],F:{t:5,n:7}});

K('adaptivelocal','Adaptive Local Filter',2,'Restoration: adaptive','THE BLADE THAT THINKS',{fx:'adaptlocal',
w:R`Changes behaviour with **local statistics**. Busy window (high variance) means an edge: leave it alone. Quiet window (variance ≈ noise): average it. Noise leaves, edges stay.`,
t:[['Adaptive',R`\hat f=g(x,y)-\frac{\sigma_\eta^2}{\sigma_L^2}\bigl[g(x,y)-m_L\bigr]`]],
f:[['σ²η = 0','no noise: return g'],['σ²L ≫ σ²η','edge: return about g'],['σ²L = σ²η','flat: return local mean m_L'],['σ²η > σ²L','set the ratio to 1'],['Need to know','only σ²η; the rest is measured locally'],['Cost','more complex than fixed filters']],
x:R`If $\sigma_\eta^2>\sigma_L^2$ clamp the ratio to 1, or you get negative gray levels.`,
g:()=>({x:[0,1],y:[0,1.1],xl:'σ²η / σ²L',yl:'share of mean used',c:[{f:x=>x,k:'r',n:'ratio'}]}),
p:[['m','View',['before | after','adaptive','plain mean'],1],['n','Window n',3,15,2,7],['s','Noise σ',2,80,1,32]],F:{m:0,n:9,s:60}});

K('adaptivemedian','Adaptive Median',2,'Restoration: adaptive','IT GROWS UNTIL YOU DIE',{fx:'adaptmed',
w:R`The median's window **grows** until its median is not an impulse. Handles noise denser than 20%, smooths non-impulse noise and keeps detail. Left: half the pixels destroyed. Right: resurrected.`,
t:[['Stage A',R`z_{min}<z_{med}<z_{max}\ ?\ \text{go to B}:\ \text{grow }S_{xy}`],['Stage B',R`z_{min}<z_{xy}<z_{max}\ ?\ \text{output }z_{xy}:\ z_{med}`]],
f:[['Three goals','remove impulses, smooth other noise, reduce distortion'],['Stage A asks','is the MEDIAN an impulse?'],['Stage B asks','is the PIXEL an impulse?'],['Grow limit','S_max; then output z_med'],['Plain median','good only for Pa, Pb < 0.2']],
x:R`A tests $z_{med}$, B tests $z_{xy}$. Keep the pixel whenever it is innocent.`,
g:()=>FLOW(['A: is z_med an impulse?','*yes: grow the window'],['no: B: is z_xy an impulse?','*yes: output z_med'],['*no: output z_xy']),
p:[['m','View',['before | after','filtered','noisy'],1],['d','Noise %',0,90,1,45],['S','S max',3,15,2,9]],F:{m:0,d:55,S:9}});

K('degradation','Degradation Model',2,'Restoration','THE WOUND ITSELF',{fx:'degrade',
w:R`Restoration is **objective**: model the damage, then undo it. A degradation $H$ plus additive noise turn $f$ into $g$. Left: atmospheric **turbulence**. Right: **motion blur**.`,
t:[['Spatial',R`g(x,y)=h(x,y)*f(x,y)+\eta(x,y)`],['Frequency',R`G(u,v)=H(u,v)F(u,v)+N(u,v)`],['Turbulence',R`H=e^{-k(u^2+v^2)^{5/6}}`],['Motion',R`H=\frac{T\sin[\pi(ua+vb)]}{\pi(ua+vb)}e^{-j\pi(ua+vb)}`]],
f:[['k = 0.0025','severe turbulence'],['k = 0.001','mild'],['k = 0.00025','low'],['Observation','H_s = G_s / F̂_s from one clean subimage'],['Experiment','image an impulse: H = G / A'],['Modelling','derive H from physics'],['Assumes','H is linear and position-invariant']],
x:R`Enhancement is subjective. Restoration is objective. One-mark question, every year.`,
g:p=>({x:[0,120],y:[0,1.1],xl:'D(u,v)',yl:'|H|',c:[{f:D=>Math.exp(-p.k*Math.pow(D*D,5/6)),k:'r',n:'turbulence'},{f:D=>{const x=Math.PI*D*p.a;return x<1e-6?1:Math.abs(Math.sin(x)/x)},k:'d',n:'motion'}]}),
p:[['m','Damage',['motion','turbulence','both'],0],['k','Turbulence k',.0001,.006,.0001,.0025],['a','Motion a',0,.2,.005,.06],['b','Motion b',0,.2,.005,.06]],F:{m:2,k:.0022,a:.05,b:.035}});

K('inverse','Inverse Filtering',2,'Restoration','RESURRECTION COSTS',{fx:'inverse',
w:R`Divide by the damage. Perfect if noise were zero. But where $H\approx0$ the term $N/H$ explodes and drowns everything. Cure: only invert near the origin, **cut off at radius $D_0$**.`,
t:[['Inverse',R`\hat F(u,v)=\frac{G(u,v)}{H(u,v)}=F(u,v)+\frac{N(u,v)}{H(u,v)}`]],
f:[['Problem','H small or zero at high frequency'],['Even knowing H','F cannot be exact: N is unknown'],['Fix','limit to D₀ around the centre'],['Slides (k = .0025)','D₀ = 40 blurry, 70 best, 85 noisy'],['Full filter','pure noise'],['Cut-off','Butterworth order 10 avoids ringing'],['In practice','rarely used: Wiener is better']],
x:R`$H(0,0)$ is usually the largest value of $H$, so staying near the origin is safe.`,
g:p=>({x:[0,120],y:[0,1.1],xl:'D(u,v)',yl:'scaled',c:[{f:D=>Math.exp(-p.k*Math.pow(D*D,5/6)),k:'b',n:'H'},{f:D=>Math.min(1.1,Math.exp(p.k*Math.pow(D*D,5/6))/30),k:'r',n:'1/H'}],v:[[p.D,'D₀']]}),
p:[['D','Cut-off D₀',5,140,1,60],['k','Turbulence k',.0005,.005,.0001,.0025],['nz','Noise σ',0,10,.1,1]],F:{D:74,k:.0025,nz:3.2}});
