/* Origin + Unit I */
Z('origin',[
q`A computer cannot see. All it can store is numbers. So how does a photo get inside it?`,
q`Lay a fine grid over the photo. In every little square, write one number for how bright that square is: 0 is black, 255 is white. That grid of numbers **is** the image.`,
q`Each square is a **pixel**. To point at one pixel, give its row $x$ and its column $y$. The number written there is called $f(x,y)$. Image processing is just arithmetic on this grid: add, average, compare, swap.`,
q`Every topic after this one is a recipe for changing these numbers. Change the numbers and the picture changes.`],
()=>COL(PX([[20,20,20,20,20],[20,220,20,220,20],[20,20,20,20,20],[220,20,20,20,220],[20,220,220,220,20]],{nonum:1,cap:'what you see'}),'',PX([[20,20,20,20,20],[20,220,20,220,20],[20,20,20,20,20],[220,20,20,20,220],[20,220,220,220,20]],{cap:'what the computer sees'})),
[q`x ~ the row, counted from 0 at the top`,q`y ~ the column, counted from 0 at the left`,q`f(x,y) ~ the brightness of the pixel at that spot`,q`M,\ N ~ how many rows, how many columns`,q`k ~ how many bits are spent on each pixel`,q`L ~ how many brightness levels there are`],
[q`f(1,2)=150 ~ Read it out loud: "row 1, column 2 has brightness 150".`,
q`1\text{ bit}=0\text{ or }1 ~ A bit is one yes-or-no switch. One switch gives 2 choices.`,
q`L=\underbrace{2\times2\times\cdots\times2}_{k\text{ times}}=2^k ~ Every extra switch doubles the choices. So $k$ bits give $2^k$ brightness levels.`,
q`2^8=256 ~ A normal photo spends 8 bits on a pixel, so brightness runs from 0 to 255. That is 256 numbers, counting the 0.`,
q`b=M\times N\times k ~ Rows × columns is the number of pixels. Each one costs $k$ bits. Multiply.`],
[q`64\times64\text{ image, 16 levels} ~ How many bits does it need?`,q`16=2^4\ \Rightarrow\ k=4 ~ 2×2×2×2 = 16, so 4 bits are enough.`,q`64\times64=4096 ~ This many pixels.`,q`b=4096\times4=16384\text{ bits} ~ 8 bits make a byte, so 16384 ÷ 8 = **2048 bytes**.`]);

Z('formation',[
q`A white shirt in a dark room and a black shirt in sunlight can look equally bright to a camera. So what decides the number a pixel gets?`,
q`Two things, and only two: how much light **falls** on the spot, and how much of it the surface **bounces back**. The first comes from the lamp. The second comes from the object.`,
q`Say 100 units of light land on a spot, and it bounces back 8 out of every 10. The camera receives 80. So the pixel is **light × the fraction bounced back**. It must be a multiplication: if there is no light, nothing comes back, whatever the surface is.`,
q`Light usually changes slowly across a scene (a soft shadow). The surface changes suddenly (the edge of a shirt). Remember that difference: homomorphic filtering uses it to pull the two apart again.`],
()=>COL(ROW(PX([[100,100],[50,50]],{cap:'light falling'}),'=×',PX([[0.8,0.1],[0.8,0.1]],{max:1,cap:'fraction bounced'}),'==',PX([[80,10],[40,5]],{max:100,cap:'the photo'})),TX('same shirt, less light: 80 becomes 40',17,'pc')),
[q`i(x,y) ~ **illumination**: the light falling on that spot`,q`r(x,y) ~ **reflectance**: the fraction it bounces back`,q`f(x,y) ~ the brightness the camera records`],
[q`0<i<\infty ~ Light cannot be negative, and there is no upper limit to it.`,q`0<r<1 ~ 0 means the surface swallows all the light. 1 means it bounces all of it. Real surfaces are in between.`,q`f=\underbrace{i}_{\text{light in}}\times\underbrace{r}_{\text{fraction out}} ~ Light in, times the fraction that comes back out.`,q`r=0.5\ \Rightarrow\ f=0.5\,i ~ Check: a surface that bounces half gives half the light. Makes sense.`],
[q`i=100,\ r=0.8 ~ A white shirt in good light.`,q`f=100\times0.8=80 ~ The camera records 80.`,q`i=40,\ r=0.8\ \Rightarrow\ f=32 ~ The same shirt in shade. Only $i$ changed, so the photo got darker.`,q`i=100,\ r=0.32\ \Rightarrow\ f=32 ~ A gray shirt in good light gives **32** too. From one number alone, you cannot tell which it was.`]);

Z('perception',[
q`Is a gray square bright or dark? It depends on what is around it. Your eye does not work like a light meter, so we need to know how it does work.`,
q`The eye notices **differences**, not amounts. One candle in a dark room is obvious. The same candle in sunlight is invisible.`,
q`An experiment: show someone a plain screen of brightness $I$. Add a small spot of extra light, and turn it up until they can just see it. Call that extra $\Delta I$. Now divide: extra needed ÷ brightness already there. A small answer means a sharp eye, because a tiny change was enough.`,
q`The result: we see differences badly in dim light and well in bright light. This is why so much of image processing is about raising **contrast**.`],
()=>RAW(330,170,'<rect x="0" y="0" width="155" height="130" fill="#111"/><rect x="50" y="38" width="55" height="55" fill="#808080"/><rect x="175" y="0" width="155" height="130" fill="#eee"/><rect x="225" y="38" width="55" height="55" fill="#808080"/>','both inner squares are the same gray'),
[q`I ~ the brightness of the background`,q`\Delta I_c ~ the smallest extra brightness you can just notice`,q`I_{max},I_{min} ~ the brightest and the darkest value in the picture`,q`C ~ contrast, a number from 0 to 1`],
[q`\frac{\Delta I_c}{I}=\frac{\text{extra needed}}{\text{already there}} ~ This is the **Weber ratio**. Small means your eye picks up tiny changes.`,q`I_{max}-I_{min} ~ How far apart are the brightest and the darkest? That gap is what you see as contrast.`,q`C=\frac{I_{max}-I_{min}}{I_{max}+I_{min}} ~ Divide the gap by the total, so the answer is always between 0 and 1.`,q`I_{max}=I_{min}\Rightarrow C=0 ~ Check: if everything is the same gray, there is no contrast at all.`],
[q`I=100,\ \text{just seen at }102 ~ In bright light, the extra needed is 2.`,q`\frac{2}{100}=0.02 ~ Small, so the eye is doing well.`,q`I=10,\ \text{just seen at }12:\ \frac{2}{10}=0.2 ~ In dim light the same extra of 2 is a much bigger fraction: ten times worse.`,q`C=\frac{200-50}{200+50}=0.6,\quad C=\frac{130-120}{130+120}=0.04 ~ A picture from 50 to 200 is punchy. One from 120 to 130 looks washed out.`]);

Z('sampling',[
q`The real world is smooth: there is a brightness at every point, and there are endless points. A computer cannot store endless numbers.`,
q`So measure only at evenly spaced points and skip the rest. Like taking one photo of a car every second instead of watching it the whole time.`,
q`Draw a line across the scene, put ticks on it at equal gaps, and read the brightness only at the ticks. Do this in rows and columns and you get a grid. If the ticks are too far apart, you miss what happens between them. Worse, the few points you did catch can join up into a **slow wave that was never there**. That fake is called **aliasing**. It is why wheels seem to spin backwards in films.`,
q`The rule: take **more than two** samples for every up-and-down of the fastest pattern.`],
()=>{const y=x=>.5+.4*Math.sin(x*2*Math.PI*9),d=Array.from({length:11},(_,i)=>[i/10,y(i/10)]);return COL(CUR({w:340,h:140,c:[[Array.from({length:301},(_,i)=>[i/300,y(i/300)]),'pd']],dots:d,cap:'a fast wave, measured too rarely'}),'join the dots',CUR({w:340,h:140,c:[[x=>.5-.4*Math.sin(x*2*Math.PI),'pr']],dots:d,cap:'what you think you saw: a slow fake'}))},
[q`f_{max} ~ the fastest pattern: how many full waves fit in 1 cm`,q`f_s ~ how many samples you take in 1 cm`,q`f_a ~ the fake (alias) wave you get if you sample too slowly`,q`|\ | ~ ignore the minus sign`,q`n ~ any whole number; pick the one that makes the answer smallest`],
[q`\text{1 wave}=\text{1 top}+\text{1 bottom} ~ To know a wave is there, you must catch at least its top **and** its bottom.`,q`\text{2 samples for every wave} ~ That is the bare minimum.`,q`f_s>2f_{max} ~ So samples per cm must be more than twice the waves per cm. This is the **Nyquist rule**.`,q`f_a=|f-n\,f_s| ~ Break the rule and the wave $f$ shows up as a slower one. Keep subtracting $f_s$ until you are as close to 0 as you can get.`],
[q`f=10\text{ stripes per cm} ~ A striped shirt.`,q`f_s=25:\quad 25>2\times10 ~ The rule holds. The stripes come out right.`,q`f_s=12:\quad 12<20 ~ The rule is broken.`,q`f_a=|10-1\times12|=2 ~ You see **2 fat stripes per cm** that do not exist on the shirt.`]);

Z('quantization',[
q`After sampling, each pixel holds an exact brightness like 137.284. A computer wants a short list of whole numbers instead.`,
q`Round it. Pick a few allowed levels and push every value to one of them, like turning exam marks into grades.`,
q`Take the whole range, 0 to 255, and cut it into equal slices. Every value that falls in the same slice becomes the same number. With 256 slices your eye cannot see the steps. With only 4, a smooth sky breaks into visible bands, called **false contouring**.`,
q`More bits give more slices: smoother, but a bigger file.`],
()=>COL(PX([[20,50,90,120,150,200]],{cap:'before: many grays'}),'cut 0 to 255 into 4 slices',PX([[0,0,1,1,2,3]],{max:3,cap:'after: which slice it is in (0 to 3)'}),TX('0: 0-63    1: 64-127    2: 128-191    3: 192-255',15,'pc')),
[q`r ~ the exact brightness of the pixel`,q`k ~ bits per pixel`,q`L ~ number of slices (levels)`,q`\Delta ~ "delta", the width of one slice`,q`\lfloor\ \ \rfloor ~ throw away everything after the decimal point`,q`q ~ which slice the pixel falls in`],
[q`L=2^k ~ $k$ bits can name $2^k$ different slices.`,q`\Delta=\frac{256}{L} ~ Share the 256 values equally between the $L$ slices.`,q`q=\left\lfloor\frac{r}{\Delta}\right\rfloor ~ How many whole slices fit below $r$? That count is the slice number.`,q`|e|\le\frac{\Delta}{2} ~ When showing the picture, use the middle of the slice. Then you are never wrong by more than half a slice.`,q`\sigma_e^2=\frac{\Delta^2}{12} ~ The average of (mistake)². Mistakes are spread evenly from $-\frac\Delta2$ to $\frac\Delta2$, and averaging their squares always gives width² ÷ 12.`],
[q`k=2,\quad r=150 ~ 2 bits per pixel. Where does 150 go?`,q`L=2^2=4,\quad\Delta=\tfrac{256}{4}=64 ~ Four slices, each 64 wide.`,q`\tfrac{150}{64}=2.34\to q=2 ~ Drop the .34. It is in slice 2.`,q`2\times64+32=160 ~ The middle of slice 2 is **160**. We are wrong by 10, safely under 32.`]);

Z('interpolation',[
q`You stretch a small photo to twice its size. New empty squares appear between the old ones. What numbers go in them?`,
q`Guess from the neighbours. If one side is 10 and the other is 20, the spot halfway is probably 15.`,
q`Three ways to guess. **Nearest:** copy the closest known pixel. Fast but blocky. **Bilinear:** blend the 4 closest, and let nearer ones count more. Smooth. **Bicubic:** blend the 16 closest using curves instead of straight lines. Sharpest, slowest.`,
q`The more neighbours you ask, the better the guess and the longer it takes.`],
()=>COL(PX([[10,20]],{max:30,cap:'old pixels'}),'stretch',PX([[10,10,20,20]],{max:30,cap:'nearest: just copy'}),PX([[10,13,17,20]],{max:30,cap:'bilinear: blend'})),
[q`A,B ~ known pixels on the top: left, right`,q`C,D ~ known pixels on the bottom: left, right`,q`a ~ how far across you are, from 0 (left) to 1 (right)`,q`b ~ how far down you are, from 0 (top) to 1 (bottom)`,q`E,F,G ~ the guesses: top edge, bottom edge, final`],
[q`E=A+a\,(B-A) ~ On the top edge: start at $A$, then walk the fraction $a$ of the way to $B$.`,q`F=C+a\,(D-C) ~ The same walk along the bottom edge.`,q`G=E+b\,(F-E) ~ Now walk from the top guess to the bottom guess, the fraction $b$ of the way. That is the answer.`,q`v=ax+by+cxy+d ~ Multiply all that out and you get this shape. Four neighbours, so four numbers to find.`,q`v=\sum_{i=0}^{3}\sum_{j=0}^{3}a_{ij}x^iy^j ~ Bicubic is the same idea with 16 neighbours. $\sum$ only means "add them all up".`],
[q`\begin{matrix}A=10&B=20\\C=30&D=40\end{matrix} ~ Four known pixels. Find the spot $a=0.25$, $b=0.5$.`,q`E=10+0.25\times10=12.5 ~ A quarter of the way from 10 to 20.`,q`F=30+0.25\times10=32.5 ~ A quarter of the way from 30 to 40.`,q`G=12.5+0.5\times20=22.5 ~ Halfway between them: **22.5**. Nearest would have just copied a 10 or a 30.`]);

Z('types',[
q`Not every picture needs the same amount of information. A page of text only needs black and white. A sunset needs colour. What are the kinds?`,
q`Ask two questions: how many numbers does each pixel hold, and how many values can each number take?`,
q`**Binary:** one number, only 0 or 1. **Grayscale:** one number from 0 to 255. **Colour:** three numbers, for red, green and blue. To go from gray to binary, pick a cut-off: brighter becomes white, the rest black. To go from colour to gray, mix the three numbers into one. Green gets the biggest share because our eyes find green the brightest.`,
q`Binary is tiny, gray is 8 times bigger, colour is 24 times bigger.`],
()=>COL(SW([['rgb(200,100,50)','200,100,50'],['rgb(60,170,90)','60,170,90'],['rgb(50,60,180)','50,60,180']],{cap:'colour: 3 numbers'}),'mix into 1',PX([[124,128,71]],{size:72,cap:'grayscale: 1 number'}),'brighter than 100?',PX([[1,1,0]],{size:72,max:1,cap:'binary: yes or no'})),
[q`f ~ the gray value of a pixel`,q`T ~ the cut-off, called the threshold`,q`g ~ the new pixel, 0 or 1`,q`R,G,B ~ how much red, green and blue`,q`Y ~ the gray you get from a colour`],
[q`g=\begin{cases}1&\text{if }f>T\\0&\text{if }f\le T\end{cases} ~ Read it as: "if brighter than $T$ write 1, otherwise write 0".`,q`Y=0.299R+0.587G+0.114B ~ Take about 30% of the red, 59% of the green, 11% of the blue, and add.`,q`0.299+0.587+0.114=1 ~ The three shares make one whole. That is why pure white (255, 255, 255) stays 255.`],
[q`R=200,\ G=100,\ B=50 ~ An orange pixel. Make it gray, then binary with $T=100$.`,q`59.8+58.7+5.7=124.2 ~ So the gray value is 124.`,q`124>100\Rightarrow g=1 ~ It becomes white.`,q`100\times100:\ 10{,}000\ /\ 80{,}000\ /\ 240{,}000\text{ bits} ~ Size of a 100×100 image as binary (1 bit), gray (8 bits), colour (24 bits).`]);

Z('neighbours',[
q`To blur, find edges, or trace an object, a pixel has to look at the pixels around it. Which ones count as "around"? And how far apart are two pixels?`,
q`Think of walking on a chessboard. Do you allow diagonal steps or not? That one choice gives you every definition here.`,
q`**4-neighbours:** up, down, left, right. **Diagonal neighbours:** the 4 corners. **8-neighbours:** all of them. Distance is then just counting steps. A **taxi** cannot cut corners, so count the rows plus the columns ($D_4$). A **chess king** can go diagonally, covering a row and a column in one move, so only the bigger number matters ($D_8$). A **bird** flies straight ($D_e$).`,
q`The taxi's distance is never shorter than the bird's, and the bird's is never shorter than the king's.`],
()=>COL(ROW(PX([[2,1,2],[1,0,1],[2,1,2]],{max:3,cap:'taxi: D4'}),PX([[1,1,1],[1,0,1],[1,1,1]],{max:3,cap:'king: D8'})),TX('steps needed from the middle',16,'pc')),
[q`p=(x,y) ~ the first pixel: its row and column`,q`q=(s,t) ~ the second pixel`,q`|x-s| ~ how many rows apart, ignoring any minus sign`,q`|y-t| ~ how many columns apart`,q`\max(\ ) ~ the bigger of the two`],
[q`a^2+b^2=c^2 ~ Pythagoras. Rows apart and columns apart are the two short sides; the straight line is the long one.`,q`D_e=\sqrt{(x-s)^2+(y-t)^2} ~ So this is the straight-line (bird) distance.`,q`D_4=|x-s|+|y-t| ~ The taxi drives all the rows, then all the columns. Add them.`,q`D_8=\max(|x-s|,\,|y-t|) ~ Every diagonal move uses up one row **and** one column. So the smaller count comes free.`],
[q`p=(3,3),\quad q=(0,0) ~ Opposite corners of a 4×4 block.`,q`|3-0|=3,\quad|3-0|=3 ~ 3 rows apart, 3 columns apart.`,q`D_e=\sqrt{9+9}=\sqrt{18}=4.24 ~ The bird.`,q`D_4=3+3=6,\qquad D_8=\max(3,3)=3 ~ The taxi needs **6** steps. The king needs **3**.`]);

Z('connectivity',[
q`Where does one object in a picture end and the next begin? The computer needs a rule for which pixels belong together.`,
q`Two pixels belong together if you can **walk** from one to the other, stepping only on allowed pixels.`,
q`First say which values are allowed: that list is called $V$. Then say which steps are allowed. **4-path:** up, down, left, right only. It often gets stuck. **8-path:** diagonals too, but now there can be two routes between the same pixels, which is confusing. **m-path:** the fix. Take a diagonal **only if** there is no way round using straight steps.`,
q`All the pixels you can walk between form one **connected component**, which means one object.`],
()=>COL(PX([[0,1,'1 p'],[0,'1 b',0],[0,0,'1 q']],{max:1.4,hl:[[0,2],[1,1],[2,2]],cap:'8-path: 2 steps, but p could|also go left first'}),'',PX([[0,1,'1 p'],[0,'1 b',0],[0,0,'1 q']],{max:1.4,hl:[[0,1],[0,2],[1,1],[2,2]],cap:'m-path: 3 steps, only one route'})),
[q`V ~ the list of values you may step on`,q`N_4(p) ~ the 4 straight neighbours of $p$`,q`N_D(p) ~ the 4 diagonal neighbours of $p$`,q`N_8(p) ~ all 8 of them`,q`\cap ~ "in both lists"`,q`\varnothing ~ an empty list`],
[q`q\in N_4(p) ~ Read: "$q$ is one of $p$'s straight neighbours". If both values are in $V$, they are **4-adjacent**.`,q`q\in N_8(p) ~ Same, but diagonals count too: **8-adjacent**.`,q`q\in N_D(p)\ \text{ and }\ N_4(p)\cap N_4(q)\cap V=\varnothing ~ When is a diagonal step allowed in an m-path? Look at the two corner pixels that touch both. If **neither** is in $V$, go ahead.`,q`\text{length}=\text{number of steps} ~ Count the moves, not the pixels.`],
[q`\begin{bmatrix}3&1&2&1_q\\2&2&0&2\\1&2&1&1\\1_p&0&1&2\end{bmatrix} ~ $V=\{0,1\}$. Find the shortest path from $p$ to $q$.`,q`\text{4-path: none} ~ Left of $q$ is 2 and below $q$ is 2. Neither is allowed, so no straight step reaches $q$.`,q`\text{8-path: }1_p\to0\to1\to0\to1_q ~ Two straight-ish steps and two diagonals: length **4**.`,q`\text{m-path: }1_p\to0\to1\to1\to0\to1_q ~ The first diagonal is not allowed (the 1 beside it is in $V$), so go round: length **5**.`]);

Z('rgb',[
q`How do you write down a colour as a number?`,
q`Your eye has three kinds of colour sensors: roughly red, green and blue. Mix three coloured lights and you can fool it into seeing almost any colour.`,
q`Imagine three torches, red, green and blue, shining on one white wall. All off gives black. All on gives white. Red + green gives yellow. Put a dial on each torch going from 0 to 255. The three dial readings **are** the colour. A colour photo is three gray photos stacked: one for each torch.`,
q`Because light is being **added**, this is called the additive model. Screens and cameras use it.`],
()=>COL(SW([['rgb(255,0,0)','255,0,0'],['rgb(0,255,0)','0,255,0'],['rgb(0,0,255)','0,0,255']],{size:78}),SW([['rgb(255,255,0)','R + G'],['rgb(0,255,255)','G + B'],['rgb(255,0,255)','R + B']],{size:78}),SW([['rgb(0,0,0)','all off'],['rgb(128,128,128)','all half'],['rgb(255,255,255)','all on']],{size:78})),
[q`R,G,B ~ the three dials, 0 to 255 each`,q`X,Y,Z ~ the total red, green and blue light a colour needs`,q`x,y,z ~ the **share** of each, from 0 to 1`],
[q`2^8=256 ~ One dial uses 8 bits, so it has 256 positions.`,q`256\times256\times256=16{,}777{,}216 ~ Any position of one dial goes with any position of the others. So multiply: about 16.7 million colours.`,q`8+8+8=24\text{ bits} ~ The cost of one colour pixel. This is the **pixel depth**.`,q`x=\frac{X}{X+Y+Z} ~ "What fraction of the light is red?" Part divided by total. Same for $y$ and $z$.`,q`x+y+z=1 ~ Three shares of one whole. Know two, and you get the third free.`],
[q`(255,\,128,\,0) ~ An orange. Scale it to 0 to 1.`,q`\tfrac{255}{255},\ \tfrac{128}{255},\ \tfrac{0}{255}=(1,\ 0.5,\ 0) ~ Divide each dial by its maximum.`,q`X=30,\ Y=50,\ Z=20:\quad x=\tfrac{30}{100}=0.3 ~ So $y=0.5$ and $z=0.2$. They add to 1.`,q`100\times100\times24=240{,}000\text{ bits} ~ The size of a 100×100 colour photo.`]);

Z('cmyk',[
q`A screen makes colour by adding light. A printer cannot: paper is already white, and ink only takes light **away**. So how does it make red?`,
q`Each ink eats one colour of light. **Cyan** eats red. **Magenta** eats green. **Yellow** eats blue.`,
q`White paper bounces all three colours. To print a colour, decide how much of each light to **remove**. Want less red? Add cyan. So the cyan you need is "how much red is missing", which is 1 minus the red. Same for the other two. Wherever all three inks overlap you just get muddy black, so printers swap that shared part for real **black ink** (K). It is cheaper and sharper.`,
q`RGB adds light, CMY subtracts it. They are exact opposites.`],
()=>COL(ROW(SW([['rgb(0,255,255)','cyan']],{size:80}),'eats red',SW([['rgb(0,255,255)','G + B left']],{size:80})),ROW(SW([['rgb(255,0,255)','magenta']],{size:80}),'eats green',SW([['rgb(255,0,255)','R + B left']],{size:80})),ROW(SW([['rgb(255,255,0)','yellow']],{size:80}),'eats blue',SW([['rgb(255,255,0)','R + G left']],{size:80}))),
[q`R,G,B ~ the colour you want, each from 0 to 1`,q`C,M,Y ~ how much cyan, magenta, yellow ink`,q`K ~ how much black ink`,q`\min(\ ) ~ the smallest one`],
[q`C=1-R ~ White paper has red = 1. You want red = $R$. So remove the difference.`,q`M=1-G,\qquad Y=1-B ~ Same reasoning for green and blue.`,q`\begin{bmatrix}C\\M\\Y\end{bmatrix}=\begin{bmatrix}1\\1\\1\end{bmatrix}-\begin{bmatrix}R\\G\\B\end{bmatrix} ~ Those three lines written at once. The tall brackets are just lists: subtract row by row.`,q`K=\min(C,M,Y) ~ The amount all three inks share is plain black. Pull it out.`,q`C-K,\quad M-K,\quad Y-K ~ What is left of each coloured ink.`],
[q`(R,G,B)=(0.2,\ 0.4,\ 0.6) ~ A dull blue.`,q`C=0.8,\quad M=0.6,\quad Y=0.4 ~ One minus each.`,q`K=\min(0.8,0.6,0.4)=0.4 ~ The smallest of the three.`,q`(C,M,Y,K)=(0.4,\ 0.2,\ 0,\ 0.4) ~ No yellow ink needed at all.`]);

Z('hsi',[
q`Nobody says "a bit less of the 30% red part". We say "a **pale**, **dark** **orange**". RGB numbers do not match how people talk about colour.`,
q`Use the three dials people actually think with. **Hue:** which colour. **Saturation:** how pure, or how washed out with white. **Intensity:** how bright.`,
q`Take the RGB cube and stand it on its black corner, so the white corner points straight up. **Height** is now the intensity. Look down from the top: the colours sit in a wheel around a gray middle. The **angle** round the wheel is the hue (red 0°, green 120°, blue 240°). The **distance from the middle** is the saturation.`,
q`Now you can make a photo brighter by changing only I, without disturbing its colours.`],
()=>RAW(300,290,Array.from({length:72},(_,i)=>{const a=i*5*Math.PI/180,b=(i+1.1)*5*Math.PI/180;return`<path d="M150 140L${150+115*Math.cos(a)} ${140-115*Math.sin(a)}L${150+115*Math.cos(b)} ${140-115*Math.sin(b)}Z" fill="hsl(${i*5} 85% 50%)"/>`}).join('')+'<circle cx="150" cy="140" r="46" fill="#808080"/><path d="M150 140L232 84" class="pr" style="stroke:#000"/><text x="272" y="145" class="pc">0°</text><text x="62" y="36" class="pc">120°</text><text x="54" y="260" class="pc">240°</text>','angle = hue,  distance out = saturation'),
[q`R,G,B ~ each scaled to run from 0 to 1`,q`I ~ intensity, 0 to 1`,q`S ~ saturation, 0 (gray) to 1 (pure)`,q`H ~ hue, an angle from 0° to 360°`,q`\cos^{-1} ~ "which angle has this cosine?" (a calculator button)`,q`\min ~ the smallest of them`],
[q`I=\frac{R+G+B}{3} ~ Brightness is the plain average of the three.`,q`\min(R,G,B) ~ The amount all three colours share. Equal red, green and blue is gray, so this part has **no colour** in it.`,q`S=1-\frac{\min(R,G,B)}{I} ~ Whatever is not gray is colour. (Same as $1-\frac{3\min(R,G,B)}{R+G+B}$.)`,q`\theta=\cos^{-1}\frac{\frac12[(R-G)+(R-B)]}{\sqrt{(R-G)^2+(R-B)(G-B)}} ~ The angle between "pure red" and your colour on the wheel. It comes from the cosine rule for two arrows. Just learn it.`,q`H=\begin{cases}\theta&B\le G\\360^\circ-\theta&B>G\end{cases} ~ $\cos^{-1}$ only gives 0° to 180°. If there is more blue than green, you are on the other half of the wheel, so flip.`],
[q`(R,G,B)=(0,0,1) ~ Pure blue. (From your class notes.)`,q`I=\tfrac{0+0+1}{3}=0.333,\qquad S=1-\tfrac{0}{0.333}=1 ~ A third of full brightness, and fully pure.`,q`\theta=\cos^{-1}\frac{\frac12[0+(-1)]}{\sqrt{0+(-1)(-1)}}=\cos^{-1}(-0.5)=120^\circ ~ Put the numbers in.`,q`B>G\ \Rightarrow\ H=360^\circ-120^\circ=240^\circ ~ And 240° is **blue** on the wheel. It works.`]);

Z('pseudocolor',[
q`An X-ray is gray. Your eye can tell apart only about two dozen grays, but thousands of colours. So details in a gray picture are easy to miss.`,
q`Paint each range of gray with its own colour.`,
q`Picture the gray image as a landscape, where brighter pixels are higher ground. Now slide a few flat sheets of glass through it at different heights. They cut the landscape into layers. Paint each layer one colour: low ground blue, middle green, peaks red. Those sheets are the **slicing planes**.`,
q`The colours are not real. They are a code, like a weather map. Two regions that looked the same gray are now obviously different.`],
()=>COL(PX([[30,60,100],[40,130,180],[70,150,230]],{cap:'gray'}),'low, middle, high',PX([[30,60,100],[40,130,180],[70,150,230]],{paint:v=>v<85?'#1d4fd0':v<170?'#1f9d4d':'#d01d2b',cap:'sliced at 85 and 170'})),
[q`f(x,y) ~ the gray value of the pixel`,q`P ~ how many cutting planes you use`,q`V_k ~ slice number $k$: a range of gray values`,q`c_k ~ the colour you chose for slice $k$`],
[q`P\text{ cuts}\ \to\ P+1\text{ pieces} ~ Cut a loaf of bread 3 times and you get 4 slices. Same here.`,q`f(x,y)=c_k\ \text{ if }\ f(x,y)\in V_k ~ Read: "if the pixel's gray is in slice $k$, paint it colour $k$".`,q`f<l_1:\ c_1\qquad f\ge l_1:\ c_2 ~ The simplest case: one cut at gray level $l_1$ and two colours.`],
[q`\text{cuts at }85\text{ and }170 ~ 2 cuts, so 3 colours: blue, green, red.`,q`f=40 ~ Below 85: **blue**.`,q`f=120 ~ Between 85 and 170: **green**.`,q`f=200 ~ Above 170: **red**.`]);

Z('graytocolor',[
q`Slicing gives only a few colours, with a hard jump at each cut. Can a gray image become smoothly coloured?`,
q`Instead of cuts, use **three curves**. One decides how much red each gray gets, one how much green, one how much blue.`,
q`Take one pixel's gray value. Feed that same number into all three curves. Read off three answers, and use them as the R, G and B of the new pixel. If the three curves were identical, you would get gray again. The more you slide them apart, the more colourful it gets.`,
q`A far wider range of colours than slicing. Used in airport baggage scanners, where explosives are made to pop out in their own colour.`],
()=>COL(PX([[85]],{size:58,cap:'one gray'}),'three curves',CUR({w:330,h:150,c:[[x=>Math.abs(Math.sin(x*Math.PI)),'pr'],[x=>Math.abs(Math.sin(x*Math.PI+Math.PI/3)),'pg'],[x=>Math.abs(Math.sin(x*Math.PI+2*Math.PI/3)),'pbl']],xl:'gray in',yl:'colour out'}),'',SW([['rgb(221,221,0)','221, 221, 0']],{size:70})),
[q`r ~ the gray value going in, 0 to 255`,q`T_R,T_G,T_B ~ the three curves (T for transformation)`,q`s_R,s_G,s_B ~ the red, green and blue coming out`,q`\phi ~ "phi": how far each curve is slid sideways`,q`|\ | ~ flip negative answers to positive`],
[q`s_R=T_R(r),\quad s_G=T_G(r),\quad s_B=T_B(r) ~ The same $r$ goes into three different curves.`,q`\sin\text{ goes from }-1\text{ to }1 ~ A sine wave rises and falls smoothly, so it makes a good curve.`,q`|\sin|\text{ goes from }0\text{ to }1 ~ Flip the negative half up. Brightness cannot be negative.`,q`255\,|\sin(\tfrac{\pi r}{255}+\phi)| ~ Stretch it to run from 0 to 255. Give each colour a different $\phi$, so the three waves peak at different grays.`],
[q`r=85,\quad\phi_R=0^\circ,\ \phi_G=60^\circ,\ \phi_B=120^\circ ~ 85 is a third of 255, and $\pi$ is 180°, so the angle is 60°.`,q`255\,|\sin60^\circ|=221 ~ Red.`,q`255\,|\sin120^\circ|=221 ~ Green.`,q`255\,|\sin180^\circ|=0 ~ Blue. So gray 85 turns into (221, 221, 0): **yellow**.`]);

Z('fullcolor',[
q`A real colour photo has three numbers per pixel. How do you process that? And how would you pick out only the red cloak?`,
q`Treat a colour as a **point in a room**: walk R steps along one wall, G along the other, B up. Similar colours end up close together.`,
q`**To process a photo:** either work on the red, green and blue pictures separately and stack them back, or treat each pixel as one point. **To pick out a colour (slicing):** go to that colour's point and build a small box around it. Any pixel inside the box keeps its colour; everything outside turns gray. **Complement:** flip to the opposite side of the colour wheel, like a film negative.`,
q`The red cloak stays red, and the rest of the world goes gray.`],
()=>COL(SW([['rgb(190,60,60)'],['rgb(70,140,60)'],['rgb(200,55,75)'],['rgb(60,80,170)']],{size:60,cap:'photo'}),'keep only near red',SW([['rgb(190,60,60)'],['rgb(128,128,128)'],['rgb(200,55,75)'],['rgb(128,128,128)']],{size:60,cap:'colour slicing'}),SW([['rgb(255,128,0)','1, .5, 0'],['rgb(0,128,255)','0, .5, 1']],{size:60,cap:'a colour and its complement'})),
[q`r_1,r_2,r_3 ~ the pixel's red, green, blue, each 0 to 1`,q`a_1,a_2,a_3 ~ the colour you are looking for`,q`W ~ the width of the box around it`,q`s_i ~ the new value`],
[q`|r_j-a_j| ~ How far off is this pixel in one colour? (Ignore the minus sign.)`,q`|r_j-a_j|\le\frac W2\ \text{ for all three} ~ The box reaches half its width either way. The pixel must be close enough in red **and** green **and** blue.`,q`s_i=\begin{cases}r_i&\text{inside the box}\\0.5&\text{outside}\end{cases} ~ Inside: leave it alone. Outside: (0.5, 0.5, 0.5), a flat gray.`,q`(r_1-a_1)^2+(r_2-a_2)^2+(r_3-a_3)^2\le R_0^2 ~ Or use a ball instead of a box: Pythagoras with three sides.`,q`s_i=1-r_i ~ The complement: one minus each colour.`],
[q`a=(0.8,\,0.2,\,0.2),\quad W=0.3 ~ Looking for red. Allowed error: 0.15 either way.`,q`(0.75,0.25,0.30):\ 0.05,\,0.05,\,0.10 ~ All under 0.15, so **keep** it.`,q`(0.40,0.20,0.20):\ 0.40 ~ Red is off by 0.40. Too far: turn it **gray**.`,q`1-(1,\,0.5,\,0)=(0,\,0.5,\,1) ~ The complement of orange is **blue**.`]);

Z('colorsmooth',[
q`A colour photo is grainy, or soft. How do you smooth or sharpen it when each pixel holds three numbers?`,
q`Do it three times: once on the red picture, once on the green, once on the blue. Then stack them.`,
q`**Smoothing:** replace each pixel by the average of its neighbourhood. The average colour is just the average red, the average green and the average blue. **Sharpening:** measure how different each pixel is from its neighbours and exaggerate it, again separately for each colour. A shortcut: convert to HSI and only touch the I (brightness) picture. Then no colour can shift.`,
q`Same filters as for gray pictures. Colour adds nothing new except doing it three times.`],
()=>COL(SW([['rgb(255,0,0)','255,0,0'],['rgb(255,60,0)','255,60,0'],['rgb(255,30,0)','255,30,0']],{size:74,cap:'three neighbours'}),'average R, average G, average B',SW([['rgb(255,30,0)','255,30,0']],{size:74,cap:'the smoothed pixel'})),
[q`\mathbf c ~ one colour pixel: the list $(R,G,B)$`,q`\bar{\mathbf c} ~ the bar on top means "average"`,q`S_{xy} ~ the little window of pixels around $(x,y)$`,q`K ~ how many pixels are in that window`,q`\sum ~ add them all up`,q`\nabla^2 ~ the Laplacian: how different a pixel is from its neighbours`],
[q`\bar R=\frac1K\sum R ~ Add up the reds in the window and divide by how many there are. A plain average.`,q`\bar{\mathbf c}=\begin{bmatrix}\bar R\\\bar G\\\bar B\end{bmatrix} ~ Do that for all three and write them in a list.`,q`\nabla^2\mathbf c=\begin{bmatrix}\nabla^2R\\\nabla^2G\\\nabla^2B\end{bmatrix} ~ Sharpening is the same trick: the Laplacian of each colour on its own.`],
[q`(255,0,0),\ (255,60,0),\ (255,30,0) ~ Three pixels in a window.`,q`\bar R=\tfrac{255+255+255}{3}=255 ~ Average the reds.`,q`\bar G=\tfrac{0+60+30}{3}=30 ~ Average the greens.`,q`\bar B=0\ \Rightarrow\ (255,\,30,\,0) ~ The smoothed pixel.`]);
