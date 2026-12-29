/* Unit II, first half: changing pixels one at a time, histograms, and small windows */
Z('negative',[
q`Sometimes the detail you care about is a faint light mark in a mostly black picture, like a spot in an X-ray. It is hard to see.`,
q`Swap black and white. Faint gray on black is hard to see; the same thing on white is much easier.`,
q`Line up all the brightnesses from 0 to 255, then flip the line end to end. 0 becomes 255, 1 becomes 254, 2 becomes 253, and so on. Every old value and its new value always **add up to 255**. So the new value is just 255 minus the old one.`,
q`Exactly like an old photo negative. Do it twice and you are back where you started.`],
()=>COL(PX([[0,50,100],[150,200,255]],{size:64,cap:'before'}),'255 minus each',PX([[255,205,155],[105,55,0]],{size:64,cap:'after'})),
[q`r ~ the old brightness of a pixel`,q`s ~ the new brightness`,q`L ~ how many brightness levels there are (usually 256)`],
[q`0\to255,\quad1\to254,\quad2\to253 ~ Flip the scale and write a few examples.`,q`r+s=255 ~ Look at the pairs: each one adds to 255.`,q`s=255-r ~ Move $r$ to the other side.`,q`s=L-1-r ~ Same thing for any number of levels. Levels start at 0, so with $L$ of them the top one is $L-1$.`],
[q`r=245\ \Rightarrow\ s=255-245=10 ~ Nearly white becomes nearly black.`,q`\text{3-bit image: }L=2^3=8 ~ So the top level is 7.`,q`\begin{bmatrix}0&3\\7&5\end{bmatrix}\to\begin{bmatrix}7&4\\0&2\end{bmatrix} ~ Take each number away from 7.`]);

Z('log',[
q`In the daytime you cannot see the stars. They are still there, but the sun is so bright that everything else looks like nothing. Pictures have the same problem: one huge value, and all the rest look black.`,
q`Squash the big numbers a lot and the small numbers only a little.`,
q`A **logarithm** does exactly that. It counts zeros instead of size: log of 10 is 1, log of 100 is 2, log of 1000 is 3. A jump from 100 to 1000 now counts the same as a jump from 10 to 100. Feed every pixel through it and dark pixels spread apart, while bright ones bunch together.`,
q`Dark detail appears, and bright areas stop drowning it. The classic use is viewing a Fourier spectrum, which comes later.`],
()=>COL(CUR({w:300,h:190,c:[[x=>x,'pd'],[x=>Math.log10(1+255*x)/Math.log10(256),'pr']],xl:'old brightness',yl:'new',say:[[.12,.9,'log'],[.62,.45,'unchanged']]}),PX([[0,15,60,255]],{cap:'before'}),PX([[0,128,189,255]],{cap:'after'})),
[q`r ~ the old brightness`,q`s ~ the new brightness`,q`\log ~ here, "10 to what power gives this?" So $\log100=2$.`,q`c ~ a number you multiply by at the end, to fill the whole range`,q`r_{max} ~ the brightest pixel in the picture`],
[q`\log10=1,\ \log100=2,\ \log1000=3 ~ The number gets 10 times bigger, the log goes up by only 1. That is the squashing.`,q`\log0\ \text{does not exist} ~ No power of 10 gives 0, and pictures are full of 0s. So add 1 to every pixel first.`,q`\log(1+0)=\log1=0 ~ Good: black stays black.`,q`s=c\,\log(1+r) ~ Those logs are tiny (under 3), so multiply by $c$ to stretch them back out.`,q`c=\frac{255}{\log(1+r_{max})} ~ Pick $c$ so the brightest pixel lands exactly on 255.`],
[q`r_{max}=255:\quad c=\tfrac{255}{\log256}=\tfrac{255}{2.408}=105.9 ~ Find $c$ first.`,q`r=15:\quad105.9\times\log16=105.9\times1.204=128 ~ A very dark 15 jumps up to 128!`,q`r=60:\quad105.9\times\log61=189 ~ Four times bigger going in, not even twice as big coming out.`,q`r=255:\quad105.9\times\log256=255 ~ White stays white. **Dark pixels gained the most.**`]);

Z('gamma',[
q`A photo looks too dark, or too washed out. You want one dial that fixes it without ruining pure black and pure white.`,
q`Raise every brightness to a **power**. For numbers between 0 and 1, powers bend things in a useful way.`,
q`First squeeze 0 to 255 down to 0 to 1. Now try squaring: 0.5² = 0.25, so the middle got darker. Try a square root: $\sqrt{0.25}=0.5$, so it got brighter. But 0 stays 0 and 1 stays 1, whatever power you use. So the power, called **gamma**, bends only the middle. Finally stretch back to 0 to 255.`,
q`Gamma below 1 brightens the dark parts. Gamma above 1 darkens. Screens naturally bend brightness, so pictures are bent the opposite way first: **gamma correction**.`],
()=>COL(CUR({w:310,h:220,c:[[x=>x,'pd'],[x=>Math.pow(x,.4),'pr'],[x=>Math.pow(x,2.5),'pw']],xl:'old brightness',yl:'new',say:[[.06,.88,'γ = 0.4'],[.62,.2,'γ = 2.5']]}),ROW(PX([[64]],{size:60,cap:'γ = 1'}),PX([[128]],{size:60,cap:'γ = 0.5'}),PX([[16]],{size:60,cap:'γ = 2'}))),
[q`r ~ the old brightness, squeezed to between 0 and 1`,q`s ~ the new brightness`,q`\gamma ~ "gamma", the power: your dial`,q`c ~ a plain multiplier, usually 1`],
[q`x=\frac{\text{pixel}}{255} ~ Divide by 255 so every brightness is a fraction from 0 to 1.`,q`0.5^2=0.25\qquad0.5^{0.5}=\sqrt{0.5}=0.71 ~ Power 2 makes a fraction smaller. Power ½ (a square root) makes it bigger.`,q`0^\gamma=0,\qquad1^\gamma=1 ~ The two ends never move.`,q`s=c\,r^{\gamma} ~ So here is the dial.`,q`(r^{1/\gamma})^{\gamma}=r^{1}=r ~ A screen applies $\gamma$ on its own. Apply $\frac1\gamma$ first and the two cancel, because powers of powers multiply.`],
[q`\text{pixel}=64:\quad r=\tfrac{64}{255}=0.25 ~ Squeeze it first.`,q`\gamma=0.5:\quad0.25^{0.5}=0.5\to128 ~ The pixel got **brighter** (0.5 × 255 = 128).`,q`\gamma=2:\quad0.25^{2}=0.0625\to16 ~ The pixel got **darker**.`,q`\gamma=2.5\text{ screen: correct with }\tfrac{1}{2.5}=0.4 ~ That is why 0.4 is the usual correction.`]);

Z('stretch',[
q`A foggy photo looks dull because all its brightnesses are crowded together, say from 100 to 150. Nothing is truly black or truly white.`,
q`Grab the two ends and pull, like stretching a rubber band, until the numbers fill 0 to 255.`,
q`Take the darkest value and slide everything down so it becomes 0. Divide by how wide the crowd was, so the values run from 0 to 1. Multiply by 255. Done: darkest is black, brightest is white, the rest evenly spaced between. You can also do it **in three pieces**: a gentle slope for the darks, a steep one for the middle, a gentle one for the brights.`,
q`The picture gains punch. The defect it fixes is **low contrast**, usually from poor lighting.`],
()=>COL(PX([[100,115,135,150]],{size:60,cap:'crowded: 100 to 150'}),'pull the ends apart',PX([[0,77,179,255]],{size:60,cap:'stretched: 0 to 255'}),CUR({w:280,h:150,c:[[[[0,0],[.38,.22],[.62,.8],[1,1]],'pr'],[x=>x,'pd']],dots:[[.38,.22],[.62,.8]],xl:'old',yl:'new'})),
[q`r ~ the old brightness`,q`s ~ the new brightness`,q`r_{min},r_{max} ~ darkest and brightest pixel in the picture`,q`(r_1,s_1),(r_2,s_2) ~ the two corners of the three-piece line`],
[q`r-r_{min} ~ Slide everything down so the darkest pixel becomes 0.`,q`\frac{r-r_{min}}{r_{max}-r_{min}} ~ Divide by the full width. Now the darkest is 0 and the brightest is 1.`,q`s=\frac{r-r_{min}}{r_{max}-r_{min}}\times255 ~ Stretch 0 to 1 out to 0 to 255.`,q`\text{slope}=\frac{\text{rise}}{\text{run}}=\frac{s_2-s_1}{r_2-r_1} ~ For the three-piece version, find how steep each piece is.`,q`s=s_1+\frac{s_2-s_1}{r_2-r_1}(r-r_1) ~ Start at height $s_1$, then climb: slope × how far past $r_1$ you are. Ordinary straight-line equation.`],
[q`[\,3,\ 5,\ 7,\ 9\,] ~ Stretch this to 0 to 255. (From your class notes.)`,q`r_{min}=3,\quad r_{max}=9,\quad\text{width}=6 ~ Find the two ends.`,q`r=5:\quad\tfrac{5-3}{6}\times255=85 ~ And 3 gives 0, 7 gives 170, 9 gives 255.`,q`[\,3,5,7,9\,]\to[\,0,\ 85,\ 170,\ 255\,] ~ **Three-piece:** corners (3, 2) and (5, 6) have slope 2, so $r=4$ gives $2+2\times1=4$.`]);

Z('levelslice',[
q`In an X-ray, you only care about one thing, say bone, and bone happens to have brightness between 150 and 200. How do you make just that stand out?`,
q`Pick the range you care about and turn everything inside it bright.`,
q`Go through every pixel and ask one question: "are you between A and B?" If yes, make it white. If no, there are two choices. **Without background:** make it black, so only the bone is left. **With background:** leave it alone, so you still see the rest of the body around the glowing bone.`,
q`One band of brightness lights up.`],
()=>COL(PX([[4,3,5,2],[3,6,4,6]],{cap:'keep 3 to 5'}),'',ROW(PX([[7,7,7,0],[7,0,7,0]],{cap:'no background'}),PX([[7,7,7,2],[7,6,7,6]],{cap:'with background'}))),
[q`r ~ the old brightness`,q`s ~ the new brightness`,q`A,B ~ the start and end of the range you care about`,q`L-1 ~ the brightest possible value (white)`],
[q`A\le r\le B ~ Read: "$r$ is between $A$ and $B$". That is the question you ask.`,q`s=\begin{cases}L-1&A\le r\le B\\0&\text{otherwise}\end{cases} ~ **Without background:** yes gives white, no gives black.`,q`s=\begin{cases}L-1&A\le r\le B\\r&\text{otherwise}\end{cases} ~ **With background:** yes gives white, no leaves the pixel as it was.`],
[q`\begin{bmatrix}4&3&5&2\\3&6&4&6\end{bmatrix} ~ A 3-bit image, so white is 7. Highlight 3 to 5. (From your class notes.)`,q`4:\ 3\le4\le5\ \text{yes}\to7 ~ Inside, so white.`,q`2:\ \text{no}\to0\ \text{or}\ 2 ~ Outside: black, or left alone.`,q`\begin{bmatrix}7&7&7&0\\7&0&7&0\end{bmatrix}\quad\begin{bmatrix}7&7&7&2\\7&6&7&6\end{bmatrix} ~ Without background, and with background.`]);

Z('bitplane',[
q`A pixel like 150 is stored as eight switches: 10010110. Do all eight matter equally?`,
q`No. Think of the number 5,297. Changing the 5 is a disaster. Changing the 7 is nothing. Switches work the same way: the left one matters most.`,
q`Split the picture into 8 black-and-white pictures, one per switch. Picture 7 shows only everyone's leftmost switch, picture 0 only everyone's rightmost. The leftmost is worth 128, the next 64, then 32, 16, 8, 4, 2, 1. So the top pictures show the real shapes, and the bottom ones look like random noise.`,
q`The top 4 planes hold nearly everything, which helps compression. The bottom plane matters so little that you can hide a secret message in it: **watermarking**.`],
()=>COL(TX('150  =',24),PX([[1,0,0,1,0,1,1,0]],{max:1,size:44}),TX('128  64  32  16   8   4   2   1',17),'add up the ones',TX('128 + 16 + 4 + 2 = 150',22)),
[q`r ~ the pixel's value, 0 to 255`,q`n ~ which switch, from 0 (rightmost) to 7 (leftmost)`,q`b_n ~ that switch: 0 or 1`,q`\lfloor\ \rfloor ~ drop the decimals`,q`\bmod2 ~ the remainder after dividing by 2: 0 if even, 1 if odd`],
[q`2^7,2^6,\dots,2^0=128,64,32,16,8,4,2,1 ~ What each switch is worth. Each is double the one to its right.`,q`r=b_7\,128+b_6\,64+\cdots+b_0\,1 ~ The pixel is the total of the switches that are on.`,q`r=\sum_{n=0}^{7}b_n2^n ~ The same line written short. $\sum$ means "add up for every $n$ from 0 to 7".`,q`b_n=\left\lfloor\frac{r}{2^n}\right\rfloor\bmod2 ~ To find one switch: divide by its worth, drop the decimals, and ask "odd or even?" Odd means on.`],
[q`r=150,\quad n=7:\ \tfrac{150}{128}=1.17\to1\to\text{odd} ~ Switch 7 is **on**.`,q`n=6:\ \tfrac{150}{64}=2.34\to2\to\text{even} ~ Switch 6 is **off**.`,q`n=4:\ \tfrac{150}{16}=9.37\to9\to\text{odd} ~ Switch 4 is **on**. Carry on for the rest.`,q`150=10010110_2 ~ Check: 128 + 16 + 4 + 2 = **150**.`]);

Z('histeq',[
q`A dark photo uses only the darkest grays and wastes all the rest. A stretch does not help if even one pixel is already white. How do you spread things out properly?`,
q`Line the pixels up from darkest to brightest, like students by height, and give out brightness by **place in the line**, not by what they started with.`,
q`If half of all the pixels are darker than you, you should be a middle gray. If 90% are darker, you should be nearly white. So for each brightness: count how many pixels are that dark **or darker**, turn it into a fraction of the total, and multiply by 255. That "or darker" running total is called the **CDF**. Where lots of pixels are crowded, the total climbs fast, so they get pushed apart.`,
q`Now every gray level is used about equally. And it is automatic: no dials at all.`],
()=>COL(BARS([4,4,2,0],{cap:'before: crowded on the dark side',bw:64,h:90}),'',BARS([0,4,4,2],{cap:'after: spread out',bw:64,h:90})),
[q`r_k ~ old gray level number $k$`,q`n_k ~ how many pixels have that gray`,q`n ~ how many pixels there are in total`,q`p(r_k) ~ what fraction of the pixels have that gray`,q`L ~ how many gray levels exist`,q`s_k ~ the new gray level`],
[q`p(r_k)=\frac{n_k}{n} ~ "How common is this gray?" Part divided by total.`,q`p(r_0)+p(r_1)+\cdots+p(r_k) ~ The **running total**: what fraction of pixels are this dark or darker? It climbs from 0 up to 1.`,q`s_k=(L-1)\times\text{running total} ~ Stretch 0–1 out to 0–$(L-1)$. Half the pixels darker means middle gray.`,q`s_k=(L-1)\sum_{j=0}^{k}\frac{n_j}{n} ~ The same thing written with $\sum$, which means "add them all up".`,q`s=(L-1)\int_0^r p(w)\,dw ~ The smooth version. $\int$ is also just "add it all up", for a curve instead of bars.`],
[q`\begin{array}{c|cccc}r&0&1&2&3\\\hline n&4&4&2&0\end{array} ~ 10 pixels, 4 levels, so $L-1=3$.`,q`0.4,\ \ 0.8,\ \ 1.0,\ \ 1.0 ~ Running totals: 4, then 4+4, then 4+4+2, out of 10.`,q`1.2,\ \ 2.4,\ \ 3,\ \ 3 ~ Multiply each one by 3.`,q`0\to1,\quad1\to2,\quad2\to3 ~ Round off. The dark picture now reaches all the way to **white**.`]);

Z('histmatch',[
q`Equalization always gives the same flat result. But what if you want a photo to have the same mood as **another** photo?`,
q`Use "place in line" again. The pixel that is 30% of the way through **your** line should get the brightness of whoever is 30% of the way through **their** line.`,
q`You cannot jump straight from your photo to theirs. But both can be equalized, and equalizing turns any picture into the same flat line-up. So use that as a meeting point. Go **forward** from your photo to the flat line (call it $s$). Work out where their photo lands on the flat line (call it $G$). Then go **backward** along theirs.`,
q`Your photo now has their spread of darks and lights. Forward through yours, backward through theirs.`],
()=>COL(ROW(BARS([7,3,0,0],{bw:44,h:80,cap:'yours'}),'copy the mood',BARS([0,0,7,3],{bw:44,h:80,cap:'theirs'})),'',BARS([0,0,7,3],{bw:56,h:80,cap:'yours, after matching'})),
[q`r ~ a gray level in your photo`,q`z ~ a gray level in the target photo`,q`s=T(r) ~ where $r$ lands after equalizing yours`,q`G(z) ~ where $z$ lands after equalizing theirs`,q`G^{-1} ~ going backward: "which $z$ lands here?"`],
[q`s=T(r)=(L-1)\times\text{(running total of yours)} ~ Equalize your photo: plain histogram equalization.`,q`G(z)=(L-1)\times\text{(running total of theirs)} ~ Equalize the target the same way.`,q`G(z)=s ~ Both now live on the same flat scale. So find the $z$ that lands at the same place as your $r$.`,q`z=G^{-1}[\,T(r)\,] ~ Forward through yours, backward through theirs. With whole numbers you rarely hit it exactly, so take the closest.`],
[q`\begin{array}{c|cccc}&0&1&2&3\\\hline\text{yours}&7&3&0&0\\\text{theirs}&0&0&7&3\end{array} ~ 10 pixels each, and $L-1=3$.`,q`\text{yours: }0.7,\,1\ \to\ s=2.1,\,3\approx2,\,3 ~ So gray 0 lands on 2, and gray 1 lands on 3.`,q`\text{theirs: }0,\,0,\,0.7,\,1\ \to\ G=0,0,2,3 ~ So their gray 2 lands on 2, and their gray 3 lands on 3.`,q`0\to2,\qquad1\to3 ~ Match them up. Your dark photo now has **exactly** their histogram.`]);

Z('localhist',[
q`A picture has a bright sky and a dark doorway with something hidden inside it. Equalizing the whole picture does nothing for the doorway: the sky outvotes it.`,
q`Do not treat the picture as one crowd. Look through a small window and fix each neighbourhood on its own.`,
q`Put a small window over one pixel. Make a histogram of only those pixels, equalize it, and change only the centre pixel. Slide one step and repeat for every pixel. A cheaper version: in each window find the **mean** (is it dark here?) and the **variance** (is there any detail here?). Where it is dark but has detail, brighten it.`,
q`Hidden detail in the shadows comes out. The cost: it is slow, and it also brings out noise.`],
()=>COL(PX([[10,10,10],[10,19,10],[10,10,10]],{max:40,hl:[[1,1]],cap:'one small window'}),'',TX('mean = 11  (how bright here?)',18),TX('variance = 8  (how much detail?)',18)),
[q`r_i ~ a gray level inside the window`,q`p(r_i) ~ what fraction of the window has that gray`,q`m ~ the **mean** (average)`,q`\sigma^2 ~ "sigma squared", the **variance**: how spread out the values are`,q`\sum ~ add them all up`],
[q`m=\frac{\text{add them all}}{\text{how many}} ~ The mean is just the average brightness in the window.`,q`m=\sum_i r_i\,p(r_i) ~ The same average done from a histogram: each gray times how common it is.`,q`r_i-m ~ How far is one pixel from the average?`,q`(r_i-m)^2 ~ Square it, so pixels above and below the average cannot cancel out.`,q`\sigma^2=\sum_i(r_i-m)^2\,p(r_i) ~ Now average those squares. Flat wall: 0. Lots of detail: big.`],
[q`\begin{bmatrix}10&10&10\\10&19&10\\10&10&10\end{bmatrix} ~ A window of 9 pixels.`,q`m=\tfrac{8\times10+19}{9}=\tfrac{99}{9}=11 ~ The average.`,q`\text{eight are off by }1,\ \text{one is off by }8 ~ Distance of each pixel from 11.`,q`\sigma^2=\tfrac{8\times1^2+8^2}{9}=\tfrac{72}{9}=8 ~ A flat window would give **0**, so there is something here.`]);

Z('arithmetic',[
q`Two photos from the same security camera look identical. Did anything move?`,
q`Subtract one from the other. Where nothing changed, you get 0. Whatever is left is the change.`,
q`Line the pictures up and do the sum pixel by pixel: top-left with top-left, and so on. **Subtract** to find differences. **Add** (and average) to remove noise. **Multiply** by a black-and-white picture to cut out a shape, because ×0 erases and ×1 keeps. **AND, OR, NOT** do the same job on yes/no pictures.`,
q`Subtracting can give negative numbers, so the result is slid and stretched back into 0 to 255.`],
()=>COL(ROW(PX([[50,50],[50,200]],{cap:'photo 2'}),'=−',PX([[50,50],[50,60]],{cap:'photo 1'})),'',PX([[0,0],[0,140]],{size:60,hl:[[1,1]],cap:'what changed'})),
[q`f,\,h ~ the two pictures`,q`g ~ the answer picture`,q`(x,y) ~ one position, the same in all of them`,q`g_{min},g_{max} ~ the smallest and biggest number in the answer`],
[q`g(x,y)=f(x,y)-h(x,y) ~ At every position, take one number away from the other.`,q`g-g_{min} ~ The answer may include negatives. Subtract the smallest so it starts at 0.`,q`\frac{g-g_{min}}{g_{max}-g_{min}} ~ Divide by the full width, so now it runs from 0 to 1.`,q`s=\frac{g-g_{min}}{g_{max}-g_{min}}\times255 ~ Stretch to 0–255 so a screen can show it.`],
[q`f=[\,50,\ 80,\ 120\,],\quad h=[\,50,\ 100,\ 60\,] ~ Three pixels from two photos.`,q`g=[\,0,\ -20,\ 60\,] ~ Subtract. A screen cannot show −20.`,q`g+20=[\,20,\ 0,\ 80\,] ~ The smallest is −20, so add 20 to everything.`,q`\tfrac{255}{80}\times:\quad s=[\,64,\ 0,\ 255\,] ~ Stretch so the biggest becomes 255. **Pixel 3 changed the most.**`]);

Z('averaging',[
q`A photo taken in the dark is covered in random speckle. Blurring would remove it, but would also ruin the detail.`,
q`Take many photos of the same still scene and average them. The scene is the same in all of them; the speckle is different every time.`,
q`Think of one pixel whose true value is 100. Photo 1 says 106, photo 2 says 95, photo 3 says 103, photo 4 says 96. The errors are sometimes up, sometimes down, so when you average they **cancel**: 100. The more photos you take, the better they cancel.`,
q`4 photos halve the noise, 100 photos make it ten times smaller. It only works if nothing moves. Astronomers use it.`],
()=>COL(ROW(PX([[106]],{size:56}),PX([[95]],{size:56}),PX([[103]],{size:56}),PX([[96]],{size:56})),'average',PX([[100]],{size:80,cap:'the true value'})),
[q`f ~ the true picture, with no noise`,q`g_i ~ photo number $i$, with noise`,q`\eta_i ~ "eta", the noise in photo $i$`,q`K ~ how many photos`,q`\bar g ~ the average photo`,q`\sigma ~ "sigma", the typical size of the noise`],
[q`g_i=f+\eta_i ~ Every photo is the truth plus some random error.`,q`\bar g=\frac1K(g_1+g_2+\cdots+g_K) ~ Average them: add up and divide by how many.`,q`\bar g=f+\underbrace{\frac1K(\eta_1+\cdots+\eta_K)}_{\text{average error}} ~ $f$ is in every photo, so averaging leaves it alone. Only the errors get averaged.`,q`\text{spread}^2\text{ of the sum}=K\sigma^2 ~ When random errors add, it is their **squares** that add, because some cancel.`,q`\sigma_{\bar g}=\frac{\sqrt{K\sigma^2}}{K}=\frac{\sigma}{\sqrt K} ~ Undo the square with a root, then divide by $K$. The noise shrinks by $\sqrt K$.`],
[q`\sigma=20 ~ Each photo is typically off by 20.`,q`K=4:\quad\tfrac{20}{\sqrt4}=10 ~ Four photos: half the noise.`,q`K=100:\quad\tfrac{20}{\sqrt{100}}=2 ~ A hundred photos: ten times less.`,q`\text{noise}\div5\ \Rightarrow\ \sqrt K=5\ \Rightarrow\ K=25 ~ To make noise 5 times smaller you need **25** photos.`]);

Z('convolution',[
q`Nearly every filter (blur, sharpen, find edges) needs the same machine: one that mixes each pixel with its neighbours. What is that machine?`,
q`A small grid of numbers, called a **mask** or **kernel**, that slides over the picture. The numbers say how much each neighbour counts.`,
q`Lay the mask over one pixel and its neighbours. Multiply each pixel by the mask number on top of it. Add up all the answers: that is the new pixel. Slide one step and repeat. That is **correlation**. **Convolution** is the same thing, but you first turn the mask upside down (rotate it by 180°). If the mask looks the same upside down, they give the same answer.`,
q`Change the numbers in the mask and you get a completely different filter. The machine stays the same.`],
()=>COL(ROW(PX([[1,8,15],[7,14,16],[13,20,22]],{max:30,hl:[[1,1]],cap:'the picture'}),'=×',PX([[8,1,6],[3,5,7],[4,9,2]],{max:20,cap:'the mask'})),'multiply matching cells, add',PX([[585]],{size:64,max:700,cap:'the new pixel (correlation)'})),
[q`f ~ the picture`,q`w ~ the mask of numbers`,q`(x,y) ~ the pixel you are working on`,q`s,t ~ how many rows and columns away from the centre: −1, 0 or 1`,q`a ~ how far the mask reaches: 1 for a 3×3 mask`,q`\sum ~ add them all up`],
[q`w\times f ~ Lay the mask on the picture and multiply each pair of cells that touch.`,q`f(x+s,\,y+t) ~ The neighbour that is $s$ rows down and $t$ columns right. With −1, 0, 1 you reach all nine.`,q`\sum_{s=-1}^{1}\sum_{t=-1}^{1}w(s,t)\,f(x+s,y+t) ~ Two $\sum$s: "for every row, and for every column, add it up". That is **correlation**.`,q`\sum_{s=-1}^{1}\sum_{t=-1}^{1}w(s,t)\,f(x-s,y-t) ~ Change + to −, and the mask gets read backward: the same as turning it upside down. That is **convolution**.`],
[q`\begin{bmatrix}1&8&15\\7&\mathbf{14}&16\\13&20&22\end{bmatrix}\quad w=\begin{bmatrix}8&1&6\\3&5&7\\4&9&2\end{bmatrix} ~ Find the new value where the 14 is. (From your MST.)`,q`8\cdot1+1\cdot8+6\cdot15+\cdots=106+203+276 ~ Correlation: multiply touching cells, one row at a time.`,q`w\text{ upside down}=\begin{bmatrix}2&9&4\\7&5&3\\6&1&8\end{bmatrix} ~ For convolution, spin the mask by 180° first.`,q`\text{correlation}=585,\quad\text{convolution}=575 ~ They differ because this mask does not look the same upside down.`]);

Z('smoothing',[
q`A picture is full of small random speckle. You want it gone.`,
q`Speckle is when one pixel disagrees with its neighbours. So make every pixel agree: replace it with the **average** of its neighbourhood.`,
q`Put a 3×3 window on a pixel. Add up all 9 numbers and divide by 9: that is the **box filter**. A wild pixel gets watered down by its 8 calm neighbours. A better version lets close neighbours count more than far ones: the **weighted** or **Gaussian** filter. It blurs more gently.`,
q`Noise goes down, but edges get soft too, because averaging across an edge mixes both sides. A bigger window means more blur.`],
()=>COL(PX([[10,10,10],[10,100,10],[10,10,10]],{max:120,hl:[[1,1]],cap:'one wild pixel'}),'average of all 9',PX([[20]],{size:70,max:120,cap:'calmed down: 180 ÷ 9'})),
[q`f ~ the old picture`,q`g ~ the new picture`,q`w ~ the mask: how much each neighbour counts`,q`\sum w ~ all the mask numbers added up`,q`\sigma ~ "sigma", how wide the blur is`,q`e ~ a fixed number, about 2.718`],
[q`g=\frac{\text{add all 9 pixels}}{9} ~ The box filter. A plain average.`,q`\frac19\begin{bmatrix}1&1&1\\1&1&1\\1&1&1\end{bmatrix} ~ The same thing as a mask: every neighbour counts once, then divide by 9.`,q`\frac1{16}\begin{bmatrix}1&2&1\\2&4&2\\1&2&1\end{bmatrix} ~ Weighted: the middle counts 4 times, sides twice, corners once. These add to 16, so divide by **16**.`,q`g=\frac{\sum w\,f}{\sum w} ~ So the rule is always: multiply, add up, divide by the total weight. Then a flat area stays the same brightness.`,q`w=e^{-(s^2+t^2)/2\sigma^2} ~ Gaussian: $s^2+t^2$ is distance² (Pythagoras). The minus sign means farther away counts less.`],
[q`\begin{bmatrix}7&1&4\\2&\mathbf9&6\\5&3&8\end{bmatrix} ~ Smooth the 9. (From your MST.)`,q`\text{box: }\tfrac{7+1+4+2+9+6+5+3+8}{9}=\tfrac{45}{9}=5 ~ The 9 becomes 5.`,q`\text{weighted: }(7+2+4)+(4+36+12)+(5+6+8)=84 ~ Multiply by 1, 2, 1 / 2, 4, 2 / 1, 2, 1.`,q`\tfrac{84}{16}=5.25 ~ Slightly closer to 9, because the middle counted more.`]);

Z('median',[
q`Some pixels are completely broken: pure white or pure black dots (**salt and pepper**). Averaging does not remove them, it just smears them into gray blobs.`,
q`Do not average. Take a **vote**: use the middle value. A broken pixel is always the most extreme, so it never ends up in the middle.`,
q`Picture five people's salaries: 20, 22, 25, 27, and a billionaire. The average is ridiculous; the middle one, 25, is sensible. So: take the 9 pixels in the window, sort them from small to big, and pick the 5th.`,
q`Salt and pepper vanishes, and edges stay sharp, because the middle value is always a real pixel value and never a blend.`],
()=>COL(PX([[10,12,11],[10,255,13],[12,10,11]],{hl:[[1,1]],cap:'one broken pixel'}),'sort them',PX([[10,10,10,11,11,12,12,13,255]],{size:36,hl:[[0,4]],cap:'the middle one is 11'}),TX('average would give 38',15,'pc')),
[q`S_{xy} ~ the little window around pixel $(x,y)$`,q`g(s,t) ~ the pixels inside that window`,q`\hat f ~ the cleaned-up pixel (the hat means "our best guess")`,q`\text{median} ~ the middle one after sorting`],
[q`\text{9 pixels: sort them, take the 5th} ~ Four are smaller, four are bigger. That is the middle.`,q`\text{position}=\frac{9+1}{2}=5 ~ In general, (how many + 1) ÷ 2.`,q`\hat f(x,y)=\text{median}\{\,g(s,t)\,\} ~ Read: "the new pixel is the middle value of everything in the window".`],
[q`\begin{bmatrix}30&15&3\\7&\mathbf{40}&28\\16&65&4\end{bmatrix} ~ Find the median at the 40. (From your class notes.)`,q`3,\ 4,\ 7,\ 15,\ \underline{16},\ 28,\ 30,\ 40,\ 65 ~ Sort from small to big.`,q`\text{the 5th one is }16 ~ So 40 becomes **16**. (Your notes wrote 18 here: the 16 was misread while copying.)`]);

Z('laplacian',[
q`A photo is slightly soft. You want crisper edges. But how does a computer even know where an edge is?`,
q`An edge is where brightness **changes suddenly**. So measure change. Then exaggerate it.`,
q`Walk along a row of pixels. The step from one pixel to the next is the **first derivative**: just a subtraction. Now ask how the steps themselves change: that is the **second derivative**. On a flat wall it is 0. On a smooth slope it is also 0. It only wakes up where a slope starts or stops, which is exactly at edges. Adding up the answers for left-right and up-down gives the **Laplacian**. Subtract it from the photo and every edge gets exaggerated.`,
q`Crisper edges, with flat areas untouched. But it exaggerates noise too.`],
()=>COL(PX([[10,10,10,40,40,40]],{max:60,cap:'the row'}),'step to the next pixel',PX([['0','0','+30','0','0']],{cap:'first derivative: 1 bump'}),'how the steps change',PX([['0','+30','-30','0']],{cap:'second derivative: + then -'})),
[q`f(x,y) ~ the brightness at a pixel`,q`f(x+1,y) ~ the pixel one step further along`,q`\frac{\partial f}{\partial x} ~ "how much $f$ changes as you move in $x$"`,q`\nabla^2f ~ the Laplacian`,q`g ~ the sharpened picture`],
[q`\text{step}=f(x+1)-f(x) ~ **First derivative.** Next pixel minus this pixel. That is all a derivative is on a grid.`,q`[f(x+1)-f(x)]-[f(x)-f(x-1)] ~ **Second derivative.** The step ahead minus the step behind.`,q`=f(x+1)+f(x-1)-2f(x) ~ Tidy up: both neighbours, minus twice yourself.`,q`\nabla^2f=\text{up}+\text{down}+\text{left}+\text{right}-4f ~ Do the same up-down, and add. Two lots of $-2f$ make $-4f$.`,q`\begin{bmatrix}0&1&0\\1&-4&1\\0&1&0\end{bmatrix} ~ The same thing as a mask. It adds up to 0, so a flat area gives 0.`,q`g=f-\nabla^2f ~ Subtract it, because the middle is negative. (If your mask has $+4$ in the middle, add instead.)`],
[q`\begin{bmatrix}10&10&10\\10&\mathbf{10}&10\\10&10&10\end{bmatrix}:\ 40-40=0 ~ Flat wall: the Laplacian is 0, so nothing changes.`,q`\begin{bmatrix}10&10&10\\10&\mathbf{50}&10\\10&10&10\end{bmatrix} ~ Now one pixel that stands out.`,q`\nabla^2f=10+10+10+10-4(50)=-160 ~ A big answer: something is here.`,q`g=50-(-160)=210 ~ Minus a minus is plus. It stood out at 50; now it **really** stands out at 210.`]);

Z('unsharp',[
q`You want to sharpen a photo, and you already have a blurry copy of it. Can the blur help?`,
q`Yes. Whatever the blur **threw away** must be the sharp part. So find it, and add it back on top.`,
q`Blur the photo. Subtract the blurry one from the original: what is left is only the edges and fine detail, called the **mask**. Now add that mask back to the original. Edges get a double helping. If you add it more than once ($k>1$) it is called **high-boost**.`,
q`The dark side of each edge dips darker and the bright side jumps brighter. Your eye reads that as "sharp". It came from the printing industry.`],
()=>COL(PX([[10,10,10,40,40,40]],{max:60,size:42,cap:'original'}),PX([[10,10,20,30,40,40]],{max:60,size:42,cap:'blurred'}),PX([['0','0','-10','+10','0','0']],{size:42,cap:'the difference (mask)'}),PX([[10,10,0,50,40,40]],{max:60,size:42,cap:'original + mask: sharper'})),
[q`f ~ the original photo`,q`\bar f ~ the blurred photo`,q`g_{mask} ~ the sharp part that the blur threw away`,q`k ~ how strongly to add it back`,q`g ~ the sharpened photo`],
[q`f=\text{blurry part}+\text{sharp part} ~ Think of any photo as these two added together.`,q`\text{sharp part}=f-\text{blurry part} ~ So subtract to get the sharp part alone.`,q`g_{mask}=f-\bar f ~ The same line in symbols.`,q`g=f+k\,g_{mask} ~ Add it back. $k=1$ is **unsharp masking**, $k>1$ is **high-boost**.`],
[q`f=10,\ 10,\ 10,\ 40,\ 40,\ 40 ~ One row crossing an edge.`,q`\bar f=10,\ 10,\ 20,\ 30,\ 40,\ 40 ~ Average each pixel with its two neighbours. (10+10+40) ÷ 3 = 20.`,q`g_{mask}=0,\ 0,\ -10,\ 10,\ 0,\ 0 ~ Subtract. Only the edge is left.`,q`g=10,\ 10,\ 0,\ 50,\ 40,\ 40 ~ Add it back. The jump at the edge grew from **30 to 50**.`]);

Z('gradient',[
q`How do you get a computer to draw the outlines in a photo?`,
q`An outline is where brightness changes fast. So at every pixel, measure **how steep** the brightness is, like the slope of a hill.`,
q`Measure the slope in two directions: left-to-right and top-to-bottom. Each is just "pixels on one side minus pixels on the other side". A diagonal edge shows up in both. Put the two together with **Pythagoras** to get one number: how steep it is, in any direction. Big number means edge. **Sobel** masks do this using a 3×3 window, so a little noise does not fool them.`,
q`You get a picture where edges are bright lines and everything flat is black. You also get which way each edge faces.`],
()=>COL(PX([[10,10,90],[10,10,90],[10,10,90]],{max:110,cap:'a vertical edge'}),'right side minus left side',PX([['-1','0','1'],['-2','0','2'],['-1','0','1']],{cap:'the Sobel mask'}),TX('(90+180+90) − (10+20+10) = 320',16,'pc')),
[q`z_1\ldots z_9 ~ the 9 pixels in the window, read like a book`,q`g_x ~ how much it changes from top to bottom`,q`g_y ~ how much it changes from left to right`,q`M ~ how strong the edge is`,q`\alpha ~ "alpha", which way it points`],
[q`\text{slope}=\text{next}-\text{this} ~ The simplest measure of change. But one noisy pixel would ruin it.`,q`g_x=(z_7+2z_8+z_9)-(z_1+2z_2+z_3) ~ So use **three** pixels on each side: bottom row minus top row. The middle counts double because it is closest.`,q`g_y=(z_3+2z_6+z_9)-(z_1+2z_4+z_7) ~ The same sideways: right column minus left column.`,q`M=\sqrt{g_x^2+g_y^2} ~ Two slopes at right angles. Pythagoras gives the total steepness.`,q`M\approx|g_x|+|g_y| ~ A shortcut that skips the square root.`,q`\alpha=\tan^{-1}\!\left(\frac{g_y}{g_x}\right) ~ The angle of a triangle with those two sides: "which angle has this tan?"`],
[q`\begin{bmatrix}7&1&4\\2&\mathbf9&6\\5&3&8\end{bmatrix} ~ Find the edge strength at the 9. (From your MST.)`,q`g_x=(5+6+8)-(7+2+4)=19-13=6 ~ Bottom row minus top row.`,q`g_y=(4+12+8)-(7+4+5)=24-16=8 ~ Right column minus left column.`,q`M=\sqrt{36+64}=10\quad(\text{or }6+8=14) ~ Angle: $\tan^{-1}\frac86=$ **53°**.`]);
