/* Mid-semester papers, Oct 2025 and Oct 2026. No answer key was given, so every answer is Claude's, written from the course slides:
   ⟦deck:slides⟧ cites the slide, ⟦x⟧ marks a line the slides do not contain. A src that starts with MST turns the topic's heading yellow (orange if an EST asked it too). */
(function(){
const M25=q=>'MST Oct 2025, '+q,M26=q=>'MST Oct 2026, '+q;
const ask=(src,q,s,a,o)=>Object.assign({src,q,s,a,gen:1,cols:1,wide:q.length<240?1:0},o);
const put=(ids,x)=>{for(const id of ids.split(' '))(PYQ[id]=PYQ[id]||[]).push(x)};

const SAMP='§'+FLOW(['continuous|f(x,y)','sampling','quantization','*digital|image']).svg;
const COLOUR=[
 X`**Full-colour processing.** Images are acquired from a full-colour sensor or equipment; used in publishing, visualization and the Internet. ⟦2:35⟧`,
 X`Each colour pixel is really a vector: $c(x,y)=[R(x,y)\ \ G(x,y)\ \ B(x,y)]^T$. ⟦2:37⟧`,
 X`Two approaches: **per-colour-component** (process each component image on its own, then form the composite) and **vector-based** (work on the colour pixels directly). ⟦2:36⟧`,
 X`They agree only if the method applies to both vectors and scalars, and the operation on each component is independent of the others. ⟦2:36⟧`,
 X`**Pseudo-colour (false colour) processing.** Assign colours to gray values by a specified criterion, for human visualization and interpretation of gray-scale events. ⟦2:26⟧`,
 X`**Intensity slicing:** planes parallel to the coordinate plane slice $f(x,y)$; each slice gets a colour, e.g. red below $l_i$, green above it. ⟦2:27⟧`,
 X`**Intensity to colour:** three independent transformations of the intensity feed the R, G and B channels, giving a wider range of results than slicing. ⟦2:31⟧`];
const CDIFF='$'+TB('l|l|l',X`|\textbf{Full-colour}|\textbf{Pseudo-colour}`,X`\text{Input}|\text{colour image, 3 values per pixel}|\text{gray image, 1 value per pixel}`,X`\text{Colours}|\text{real, captured by the sensor}|\text{false, assigned by a rule}`,X`\text{Methods}|\text{per-component, vector-based}|\text{slicing, intensity to colour}`,X`\text{Purpose}|\text{publishing, visualization, Internet}|\text{reading gray-scale events by eye}`)+'$ ⟦2:26,35-37⟧';

/* ------------------------------ Oct 2025 ------------------------------ */
put('sampling quantization',ask(M25('Q1 (a), 3 marks'),'Differentiate between sampling and quantization in digital image processing. With the help of a neat diagram, explain how a continuous image is converted into a digital image.',[
 '$'+TB('l|l|l',X`|\textbf{Sampling}|\textbf{Quantization}`,X`\text{Digitizes}|\text{the coordinate values }(x,y)|\text{the amplitude values}`,X`\text{Sets}|\text{spatial resolution, }M\times N|\text{intensity resolution, }L=2^k`,X`\text{Too few gives}|\text{blocky, checkerboard detail}|\text{false contouring}`)+'$ ⟦1:35,40-42,46,56⟧',
 SAMP,
 X`**1.** The image may be continuous both in its $x,y$ coordinates and in amplitude. ⟦1:35⟧`,
 X`**2. Sampling.** Project it onto a sensor array; the number of sensors establishes the sampling resolution: $M$ rows, $N$ columns. ⟦1:36,38⟧`,
 X`**3. Quantization.** Each sample takes one of $L=2^k$ discrete levels, through a staircase function. ⟦1:40,43⟧`,
 X`**4.** The result is an $M\times N$ numerical array: $`+BM(X`f(0,0) \cdots f(0,N-1)`,X`\vdots \ddots \vdots`,X`f(M-1,0) \cdots f(M-1,N-1)`)+'$ ⟦1:38⟧'],
 X`**Sampling** digitizes the coordinates, **quantization** digitizes the amplitude. Storage: $b=M\times N\times k$ bits. ⟦1:35,40⟧`));

put('neighbours connectivity',ask(M25('Q1 (b), 4 marks'),'Explain the different types of pixel neighborhood relationships in a digital image. Using a suitable image example, demonstrate how neighborhoods are used to determine path and connectivity between pixels.',[
 X`**4-neighbours** $N_4(p)$: $(x\pm1,y),(x,y\pm1)$. **Diagonal** $N_D(p)$: $(x\pm1,y\pm1)$. **8-neighbours** $N_8(p)$: both together. ⟦1:71-73⟧`,
 X`**Adjacency**, with $V$ the set of allowed values: **4-adjacent** if $q\in N_4(p)$; **8-adjacent** if $q\in N_8(p)$. ⟦1:74⟧`,
 X`**m-adjacent** if $q\in N_4(p)$, or $q\in N_D(p)$ and $N_4(p)\cap N_4(q)$ has no pixel with a value from $V$. ⟦1:74⟧`,
 X`**Path:** a sequence of distinct pixels from $p$ to $q$, each adjacent to the one before. Its length is the number of steps. **Connected:** a path exists between them inside the subset $S$. ⟦1:75,77⟧`,
 X`**Example,** $V=\{1\}$: $`+BM('a=1 p=1','b=1 0','0 q=1')+'$ ⟦1:76⟧',
 X`**4-path:** the 4-neighbours of $q$ are both 0, so none exists. $p$ and $q$ are not 4-connected.`,
 X`**8-path:** $p\to b\to q$ (length 2) or $p\to a\to b\to q$ (length 3). Two routes: ambiguous. ⟦1:76⟧`,
 X`**m-path:** $p\to b$ is barred, because $a\in N_4(p)\cap N_4(b)$ is 1. Only $p\to a\to b\to q$ is left, length 3. ⟦1:74,76⟧`],
 X`$p$ and $q$ are **8-connected** and **m-connected**, but not 4-connected. The **m-path** removes the ambiguity of the 8-path. ⟦1:76⟧`));

put('orderstats median unsharp',ask(M25('Q2 (a), 3.5 marks'),'In the context of digital image processing, define order-statistic filters and unsharp masking filters. For each filter, mention one specific application where it is most effective. Additionally, using a small example, explain how each filter alters an image.',[
 X`**Order-statistic filters** are non-linear spatial filters whose response is based on ordering (ranking) the pixels contained in the window: median, max, min. ⟦5:18⟧`,
 X`**Application:** the median removes impulse (salt-and-pepper) noise with considerably less blurring than a linear smoothing filter. ⟦5:18⟧`,
 X`**Example:** $`+BM('11 7 4','38 22 10','73 60 29')+X`$ sorts to $4,7,10,11,\mathbf{22},29,38,60,73$: min 4, median 22, max 73. ⟦6:33⟧`,
 X`**What it does:** a white speck, 255 among 10s, ranks last in its window, so the median writes 10 and the speck is gone. ⟦x⟧`,
 X`**Unsharp masking** sharpens by adding back what a blur removes. Blur: $f\to\bar f$. Mask: $g_{mask}=f-\bar f$. Add: $g=f+k\,g_{mask}$, $k=1$. ⟦5:38⟧`,
 X`**Application:** printing and publishing. ⟦5:38⟧`,
 X`**Example,** one row across an edge, 3-pixel average: $`+TB('l|cccccc',X`f|10|10|10|40|40|40`,X`\bar f|10|10|20|30|40|40`,X`g_{mask}|0|0|-10|10|0|0`,X`g|10|10|0|50|40|40`)+'$ ⟦x⟧',
 X`**What it does:** the edge now undershoots to 0 and overshoots to 50, so it looks sharper; flat areas do not change. ⟦5:39⟧`],
 X`**Order-statistic:** ranks pixels, removes impulse noise. **Unsharp masking:** $g=f+(f-\bar f)$, sharpens edges.`));

put('noise',ask(M25('Q2 (b), 3.5 marks'),'What is a Probability Density Function (PDF) in the context of noise models in image processing? Write the PDFs of different noise models commonly used in image processing',[
 X`Noise arises during image acquisition and transmission. It is assumed independent of the coordinates and uncorrelated with the image. ⟦6:4⟧`,
 X`Its intensity $z$ is therefore a random variable, and the **PDF** $p(z)$ says how likely each noise value is: $p(z)\ge0$, $\int p(z)\,dz=1$. ⟦x⟧`,
 X`**Gaussian:** $p(z)=\frac{1}{\sqrt{2\pi}\,\sigma}e^{-(z-\mu)^2/2\sigma^2}$, mean $\mu$, variance $\sigma^2$ ⟦6:6⟧`,
 X`**Rayleigh:** $p(z)=\frac2b(z-a)e^{-(z-a)^2/b}$ for $z\ge a$, else 0. $\mu=a+\sqrt{\pi b/4},\ \sigma^2=\frac{b(4-\pi)}{4}$ ⟦6:7⟧ (the slide prints $z$ in place of $a$ in the mean)`,
 X`**Erlang (gamma):** $p(z)=\frac{a^bz^{b-1}}{(b-1)!}e^{-az}$ for $z\ge0$, else 0. $\mu=\frac ba,\ \sigma^2=\frac b{a^2}$ ⟦6:8⟧`,
 X`**Exponential:** $p(z)=ae^{-az}$ for $z\ge0$, else 0. $\mu=\frac1a,\ \sigma^2=\frac1{a^2}$. Erlang with $b=1$. ⟦6:9⟧`,
 X`**Uniform:** $p(z)=\frac1{b-a}$ for $a\le z\le b$, else 0. $\mu=\frac{a+b}2,\ \sigma^2=\frac{(b-a)^2}{12}$ ⟦6:10⟧`,
 X`**Impulse (salt-and-pepper):** $p(z)=P_a$ at $z=a$, $P_b$ at $z=b$, else 0. If $b>a$, $b$ shows as a light dot and $a$ as a dark dot. ⟦6:11⟧`],
 X`Six models: **Gaussian, Rayleigh, Erlang, exponential, uniform, impulse.** Estimate their parameters from a patch of constant background. ⟦6:5,16⟧`));

put('regionfeat',ask(M25('Q3 (a), 4 marks'),'Discuss the objective of Principal Component Analysis (PCA) in the context of image processing. Further, outline the mathematical steps involved in performing PCA on image data, and demonstrate the procedure with a suitable example.',[
 X`PCA is in none of the 14 slide decks and not in the EST syllabus, but your class notes cover it (Unit 2, parts 3 and 4). ⟦x⟧`,
 X`**Objective:** turn many correlated values per pixel into a few **uncorrelated** ones, ordered by variance, and keep only the first few. Used for compression, feature reduction and denoising.`,
 X`**1.** Stack the $n$ registered images (bands). Each pixel becomes a vector $\mathbf x_i=[x_1\cdots x_n]^T$, with $K=MN$ of them.`,
 X`**2.** Mean: $\mathbf m=\frac1K\sum\mathbf x_i$. **3.** Covariance: $C=\frac1K\sum(\mathbf x_i-\mathbf m)(\mathbf x_i-\mathbf m)^T$.`,
 X`**4.** Solve $C\mathbf e=\lambda\mathbf e$, sort $\lambda_1\ge\lambda_2\ge\dots$; the rows of $A$ are the eigenvectors.`,
 X`**5.** Project: $\mathbf y=A(\mathbf x-\mathbf m)$, keep the first $k$. **6.** Rebuild: $\hat{\mathbf x}=A_k^T\mathbf y+\mathbf m$. Mean square error $=\sum_{j>k}\lambda_j$.`,
 X`**Example:** four pixels of a 2-band image: $(1,2),(2,1),(4,5),(5,4)$. Mean $\mathbf m=(3,3)$. Deviations $(-2,-1),(-1,-2),(1,2),(2,1)$.`,
 X`$C=`+BM('2.5 2','2 2.5')+X`$. From $(2.5-\lambda)^2=4$: $\lambda_1=4.5,\ \lambda_2=0.5$, with $\mathbf e_1=\frac1{\sqrt2}(1,1),\ \mathbf e_2=\frac1{\sqrt2}(1,-1)$.`,
 X`First component: $y_1=-2.12,-2.12,2.12,2.12$. Rebuilt: $(1.5,1.5),(1.5,1.5),(4.5,4.5),(4.5,4.5)$.`],
 X`One number per pixel instead of two keeps $\frac{4.5}{4.5+0.5}=$ **90%** of the variance. Mean square error $=\lambda_2=$ **0.5**.`));

put('fullcolor pseudocolor graytocolor',ask(M25('Q3 (b), 4 marks'),'Explain the concepts of full-color image processing and pseudo-color image processing in digital imaging. Highlight the key differences between the two approaches.',[...COLOUR,CDIFF],
 X`**Full-colour** works on colours the sensor recorded; **pseudo-colour** invents colours for a gray image. ⟦2:26,35⟧`));

put('histmatch',ask(M25('Q4 (a), 4 marks'),'Two histograms are shown below. Image A: represents the original histogram with gray levels $N_k$ and their corresponding frequencies $r_k$. Image B: represents the target (specified) histogram with gray levels $N_k$ and frequencies $r_k$. $'+TB('l|cccccccc',X`\text{gray level }N_k|0|1|2|3|4|5|6|7`,X`\text{Image A (Original) }r_k|2|3|4|5|9|12|14|13`,X`\text{Image B (Specified) }r_k|13|12|14|14|11|0|0|0`)+'$ Perform histogram specification to transform the gray-level distribution of Image A so that it conforms to the target histogram of Image B. Provide a detailed derivation of the process, including all intermediate computations leading to the final gray-level mapping.',[
 X`**Idea:** equalize both, $s=T(r)$ and $v=G(z)$. Both come out uniform, so $z=G^{-1}[T(r)]$. ⟦4:29-30⟧`,
 X`Here $N_k$ is the gray level and $r_k$ the pixel count. A totals **62** pixels and B totals **64**, so each is divided by its own total. $L-1=7$.`,
 '**Equalize A:** $'+TB('c|c|c|c|c',X`r|n|\text{cum.}|7\cdot\text{cum.}/62|\text{Floor }s`,'0|2|2|0.23|0','1|3|5|0.56|0','2|4|9|1.02|1','3|5|14|1.58|1','4|9|23|2.60|2','5|12|35|3.95|3','6|14|49|5.53|5','7|13|62|7.00|7')+'$',
 '**Equalize B:** $'+TB('c|c|c|c|c',X`z|n|\text{cum.}|7\cdot\text{cum.}/64|\text{Floor }G`,'0|13|13|1.42|1','1|12|25|2.73|2','2|14|39|4.27|4','3|14|53|5.80|5','4|11|64|7.00|7',X`5\text{ to }7|0|64|7.00|7`)+'$ ⟦4:45⟧',
 '**Closest match,** then read back: $'+TB('c|cccccccc',X`r|0|1|2|3|4|5|6|7`,X`s|0|0|1|1|2|3|5|7`,X`\text{closest }G|1|1|1|1|2|2|5|7`,X`z|0|0|0|0|1|1|3|4`)+'$ ⟦4:47⟧',
 X`$s=3$ lies midway between $G=2$ and $G=4$; the slides take the lower. $G=7$ occurs at $z=4$ to $7$; the slides take the smallest. ⟦4:47⟧`,
 X`New histogram of A: level 0 has $2+3+4+5=14$, level 1 has $9+12=21$, level 3 has $14$, level 4 has $13$.`],
 X`Final mapping: $r=0..7\to z=$ **0, 0, 0, 0, 1, 1, 3, 4**`));

put('dft ilpf',ask(M25('Q4 (b), 4 marks'),'Describe the procedure of applying frequency-domain filtering on a digital image. Support your answer with a neat block diagram and the relevant mathematical expressions. Also, find the Discrete Fourier Transform of a sequence given as, $x(n)=\\{1,0,1,0,1\\}$.',[
 '§'+FLOW(['f(x,y)','pad|P × Q','× (−1)^(x+y)','DFT'],['*g(x,y)','crop,|× (−1)^(x+y)','IDFT,|real part','× H(u,v)']).svg+'⟦8:6⟧',
 X`**1.** Pad $f(x,y)$ with zeros to $f_p(x,y)$ of size $P\times Q$. **2.** Multiply by $(-1)^{x+y}$ to centre the transform. ⟦8:6⟧`,
 X`**3.** Compute the DFT $F(u,v)$. **4.** Generate a real, symmetric filter $H(u,v)$ of size $P\times Q$. ⟦8:6⟧`,
 X`**5.** Form the product $G(u,v)=H(u,v)F(u,v)$, element by element. ⟦8:6⟧`,
 X`**6.** $g_p(x,y)=\{\text{real}[\mathcal F^{-1}[G(u,v)]]\}(-1)^{x+y}$. **7.** Keep the top-left $M\times N$ region. ⟦8:6⟧`,
 X`**DFT.** $F(u)=\sum_{x=0}^{M-1}f(x)e^{-i2\pi ux/M}$ with $M=5$ ⟦7:4⟧. Only $x=0,2,4$ are non-zero: $X(k)=1+e^{-i4\pi k/5}+e^{-i8\pi k/5}$`,
 X`$X(0)=1+1+1=3$`,
 X`$X(1)=1+(-0.809-0.588i)+(0.309+0.951i)=0.5+0.363i$`,
 X`$X(2)=1+(0.309+0.951i)+(-0.809+0.588i)=0.5+1.539i$`,
 X`$x(n)$ is real, so $X(3)=X^*(2)$ and $X(4)=X^*(1)$.`],
 X`$X(k)=\{\,3,\ \ 0.5+0.363i,\ \ 0.5+1.539i,\ \ 0.5-1.539i,\ \ 0.5-0.363i\,\}$`));

/* ------------------------------ Oct 2026 ------------------------------ */
put('sampling quantization',ask(M26('Q1 (a), 2 marks'),'Explain sampling and quantization with the help of a suitable example.',[
 X`**Sampling** digitizes the coordinate values: keep the image only at $M\times N$ grid points. ⟦1:35,38⟧`,
 X`**Quantization** digitizes the amplitude values: round each sample to one of $L=2^k$ levels. ⟦1:35,40⟧`,
 X`**Example:** a scan line has brightness $0.10,\ 0.32,\ 0.58,\ 0.93$ at the four sample points: that is sampling, $N=4$. ⟦x⟧`,
 X`With $k=2$ there are 4 levels, $0$ to $3$. Round $3\times$ brightness: $0.30,\ 0.96,\ 1.74,\ 2.79\to0,\ 1,\ 2,\ 3$: that is quantization. ⟦x⟧`,
 X`**On a real image:** fewer samples, $256\times256$ down to $32\times32$, turn it blocky; fewer levels cause false contouring. ⟦1:46,56⟧`],
 X`The digital line is $[\,0\ \ 1\ \ 2\ \ 3\,]$, stored in $b=1\times4\times2=$ **8 bits**. ⟦1:40⟧`));

put('sampling quantization',ask(M26('Q1 (b), 3 marks'),'Consider the following (4 × 4) grayscale image (G). Perform 2-D downsampling by a factor of (2) in both the horizontal and vertical directions by retaining every second row and every second column, starting from the (0th) row and the (0th) column. Then quantize the downsampled image using the four representative gray levels {0, 85, 170, 255}. For each pixel in the downsampled image, assign the representative gray level having the minimum absolute difference from that pixel value. Clearly show the distance calculations for each distinct pixel value. In case a pixel is equally distant from two representative levels, assign the lower representative value. $G='+BM('20 30 120 130','25 35 125 135','60 70 200 220','65 75 210 230')+'$ For the given image G, find the (i) Resulting downsampled image, (ii) Representative level selected for each distinct pixel value (iii) Final quantized image.',[
 X`**(i)** Keep rows 0, 2 and columns 0, 2: $G=`+BM(X`\mathbf{20} 30 \mathbf{120} 130`,'25 35 125 135',X`\mathbf{60} 70 \mathbf{200} 220`,'65 75 210 230')+X`\to`+BM('20 120','60 200')+'$',
 X`**(ii)** Distance to each level, smallest in bold: $`+TB('c|cccc|c',X`f|\text{to }0|\text{to }85|\text{to }170|\text{to }255|\text{chosen}`,X`20|\mathbf{20}|65|150|235|0`,X`60|60|\mathbf{25}|110|195|85`,X`120|120|\mathbf{35}|50|135|85`,X`200|200|115|\mathbf{30}|55|170`)+'$',
 X`No pixel is equally distant from two levels, so the tie rule is not needed.`],
 X`**(iii)** Final quantized image: $`+BM('0 85','85 170')+'$',{cols:0}));

put('fullcolor pseudocolor graytocolor',ask(M26('Q1 (c), 1 mark'),'List the key differences between full-color image processing and pseudo-color image processing in digital imaging.',[CDIFF],
 X`**Full-colour** works on colours the sensor recorded; **pseudo-colour** assigns colours to gray values. ⟦2:26,35⟧`,{cols:0}));

put('convolution',ask(M26('Q2 (a), 3 marks'),'Given an image X, and kernel Y, compute the response at pixel intensity value 14, for both convolution and correlation: $X='+BM('17 24 1 8 15','23 5 7 14 16','4 6 13 20 22','10 12 19 21 3','11 18 25 2 9')+'$ $Y='+BM('8 1 6','3 5 7','4 9 2')+'$',[
 X`The $3\times3$ window centred on 14: $`+BM('1 8 15',X`7 \mathbf{14} 16`,'13 20 22')+'$',
 X`**Correlation:** lay $Y$ on the window as it is, take the sum of products. $w\circ f=\sum_s\sum_tw(s,t)f(x+s,y+t)$ ⟦5:8⟧`,
 X`$=(8\cdot1+1\cdot8+6\cdot15)+(3\cdot7+5\cdot14+7\cdot16)+(4\cdot13+9\cdot20+2\cdot22)$`,
 X`$=106+203+276=585$`,
 X`**Convolution:** the same, but the filter is first rotated by 180°. $w*f=\sum_s\sum_tw(s,t)f(x-s,y-t)$ ⟦5:8⟧`,
 X`Rotated $Y=`+BM('2 9 4','7 5 3','6 1 8')+'$',
 X`$=(2\cdot1+9\cdot8+4\cdot15)+(7\cdot7+5\cdot14+3\cdot16)+(6\cdot13+1\cdot20+8\cdot22)$`,
 X`$=134+167+274=575$`],
 X`Correlation = **585**, convolution = **575**. They differ because $Y$ is not symmetric. ⟦5:12⟧`));

put('smoothing laplacian gradient',ask(M26('Q2 (b), 3 marks'),'Consider the following 3 × 3 grayscale image: $f(x,y)='+BM('7 1 4','2 9 6','5 3 8')+'$ Apply the following 3 × 3 spatial filters at the centre pixel (9), without using padding. Determine the output value at the center pixel for each filtering operation. (i) Box filter (ii) Laplacian filter (iii) Sobel filter',[
 X`**(i) Box filter:** the mean of the nine pixels. $\frac19(7+1+4+2+9+6+5+3+8)=\frac{45}{9}=5$ ⟦5:14⟧`,
 X`**(ii) Laplacian,** mask $`+BM('0 1 0','1 -4 1','0 1 0')+X`$: $\nabla^2f=(1+2+6+3)-4(9)=12-36=-24$ ⟦5:30⟧`,
 X`With the diagonal mask (centre $-8$): $36-72=-36$ ⟦5:31⟧. With centre $+4$ the sign flips. State the mask you use.`,
 X`**(iii) Sobel,** row mask: $g_x=(z_7+2z_8+z_9)-(z_1+2z_2+z_3)=(5+6+8)-(7+2+4)=6$ ⟦5:43⟧`,
 X`Column mask: $g_y=(z_3+2z_6+z_9)-(z_1+2z_4+z_7)=(4+12+8)-(7+4+5)=8$ ⟦5:43⟧`,
 X`$M\approx|g_x|+|g_y|=6+8=14$ ⟦5:43⟧. Exactly: $\sqrt{6^2+8^2}=10$ ⟦5:45⟧.`],
 X`Box = **5**, Laplacian = **−24**, Sobel = **14** (or **10** with the square root)`));

put('histeq orderstats',ask(M26('Q3, 5+1 marks'),'Given the image F, $F='+BM('7 0 1 7 4','4 0 6 7 2','2 1 1 4 4')+X`$ (i) Compute the global histogram equalized version (G) of the image F? Show all the intermediate steps. Maintain 2 decimal places for intermediate cumulative distribution values ($s_k$), and apply the floor function ($\lfloor\cdot\rfloor$) to obtain the final integer gray level. (ii) Apply 3 × 3 min and max order statistics filters on centre pixel (6) of given matrix.`,[
 X`**(i)** $n=3\times5=15$ pixels. The largest value is 7, so take 3 bits: $L=8$, $L-1=7$.`,
 '$'+TB('c|c|c|c|c|c',X`r_k|n_k|\text{cum.}|P(r_k)|s_k=7P(r_k)|\text{Floor}`,'0|2|2|0.13|0.91|0','1|3|5|0.33|2.31|2','2|2|7|0.47|3.29|3','3|0|7|0.47|3.29|3','4|4|11|0.73|5.11|5','5|0|11|0.73|5.11|5','6|1|12|0.80|5.60|5','7|3|15|1.00|7.00|7')+'$ ⟦4:41⟧',
 X`Mapping: $0\to0,\ 1\to2,\ 2\to3,\ 4\to5,\ 6\to5,\ 7\to7$`,
 X`$G=`+BM('7 0 2 7 5','5 0 5 7 3','3 2 2 5 5')+'$',
 X`**(ii)** Window around 6: $`+BM('0 1 7',X`0 \mathbf6 7`,'1 1 4')+X`$, sorted: $0,0,1,1,1,4,6,7,7$`,
 X`Min filter: $\min\{g(s,t)\}=0$. Max filter: $\max\{g(s,t)\}=7$. ⟦6:32⟧`],
 X`$G=`+BM('7 0 2 7 5','5 0 5 7 3','3 2 2 5 5')+X`$, min = **0**, max = **7**`));

put('dft dftprops',ask(M26('Q4, 5+1 marks'),X`The histogram of a 3-bit grayscale image is $h=\{8,3,2,9,4,1,0,8\}$ (i) Using this information, compute the zero-frequency DFT component of the image. Provide in detail the steps involved in the process. (ii) What can be the possible sizes of the grayscale image with this histogram?`,[
 X`**(i)** The 2-D DFT is $F(u,v)=\sum_x\sum_yf(x,y)\,e^{-i2\pi(ux/M+vy/N)}$ ⟦7:10⟧`,
 X`At $u=v=0$ every exponential is $e^0=1$, so $F(0,0)=\sum_x\sum_yf(x,y)$, the **sum of all pixel values**. It needs no pixel positions.`,
 X`The histogram says level $r_k$ occurs $h(r_k)$ times, so $F(0,0)=\sum_{k=0}^{7}r_k\,h(r_k)$`,
 '$'+TB('c|cccccccc|c',X`r_k|0|1|2|3|4|5|6|7|\text{sum}`,'h(r_k)|8|3|2|9|4|1|0|8|35',X`r_kh(r_k)|0|3|4|27|16|5|0|56|\mathbf{111}`)+'$',
 X`So $F(0,0)=111$. Average value: $\bar f=\frac1{MN}F(0,0)=\frac{111}{35}=3.17$ ⟦7:10⟧`,
 X`Slide 7 of the same deck puts the $\frac1{MN}$ in the forward transform instead; by that form $F(0,0)=3.17$. ⟦7:7⟧`,
 X`**(ii)** $MN=8+3+2+9+4+1+0+8=35=1\times35=5\times7$`],
 X`$F(0,0)=$ **111** (average 3.17). Possible sizes: **5 × 7, 7 × 5, 1 × 35, 35 × 1**`));

put('connectivity neighbours',ask(M26('Q5 (a), 4 marks'),X`Consider the following image block, where $p$ and $q$ denote the bottom-left and top-right pixels, respectively: $`+BM('3 1 2 1(q)','2 2 0 2','1 2 1 1','1(p) 0 1 2')+X`$ For $V=\{0,1\}$, determine the lengths of the shortest 4-path, 8-path, and m-path between $p$ and $q$. Clearly highlight each shortest path in the given image segment. If any path does not exist, justify your answer.`,[
 X`Only pixels with value 0 or 1 may be used. ⟦1:74⟧`,
 X`**4-path:** both 4-neighbours of $q$ (left and below) are 2, not in $V$. No 4-path can reach $q$, so it **does not exist**. ⟦1:71,74⟧`,
 X`**8-path,** diagonals allowed: $`+BM(X`3 1 2 \boxed{1}_q`,X`2 2 \boxed{0} 2`,X`1 2 \boxed{1} 1`,X`\boxed{1}_p \boxed{0} 1 2`)+X`$ length **4** ⟦1:75⟧`,
 X`**m-path:** the step $0\to1$ up the diagonal from the bottom row is barred, because the two pixels share a 4-neighbour, the bottom-row 1, that is in $V$. Go through it instead. ⟦1:74⟧`,
 X`The last diagonal, $0\to q$, is allowed: the two shared 4-neighbours are both 2. ⟦1:74⟧`,
 X`$`+BM(X`3 1 2 \boxed{1}_q`,X`2 2 \boxed{0} 2`,X`1 2 \boxed{1} 1`,X`\boxed{1}_p \boxed{0} \boxed{1} 2`)+X`$ length **5** ⟦1:75-76⟧`],
 X`4-path: **does not exist**. 8-path: **4**. m-path: **5**.`));

put('stretch',ask(M26('Q5 (b), 2 marks'),'State the objective of contrast stretching in digital image processing. Identify the primary imaging defect that it corrects',[
 X`**Objective:** expand the range of intensity levels so that it spans the full intensity range of the recording medium or display device. ⟦3:20⟧`,
 X`It is the simplest piecewise-linear function, set by $(r_1,s_1)$ and $(r_2,s_2)$. With $(r_1,s_1)=(r_{min},0)$ and $(r_2,s_2)=(r_{max},L-1)$: $s=\frac{r-r_{min}}{r_{max}-r_{min}}(L-1)$ ⟦3:20-21⟧`,
 X`**Defect corrected: low contrast,** a dull image whose levels crowd into a narrow band. ⟦3:21⟧`,
 X`Usual causes: poor illumination, a sensor lacking dynamic range, or a wrong lens aperture. ⟦x⟧`],
 X`**Objective:** use the full intensity range. **Defect:** **low contrast**. ⟦3:20-21⟧`,{cols:0}));
})();
