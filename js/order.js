/* The order of the carousel. Each chapter is [name, how it follows from the last one, topics].
   To move a topic, move its id. The second line opens the Explained Easy page of the chapter's first topic. */
var TALE=[
['The Offering','','origin'],
['The Digital Image','','perception formation sampling quantization types interpolation neighbours connectivity'],
['Point Processing','Your picture is now a grid of numbers. The simplest thing to do is change each number on its own.','negative log gamma stretch levelslice bitplane'],
['Histograms','So far you picked every change by hand. Now let the picture pick.','histeq histmatch localhist'],
['Combining Images','So far you had one picture. Now use two or more.','arithmetic averaging'],
['Spatial Filtering','So far each pixel was changed alone. Now let it look at its neighbours.','convolution smoothing median laplacian unsharp'],
['Frequency Domain','A mask sees only a few pixels at a time. Now look at the whole picture at once.','dft dftprops ilpf blpf glpf highpass hfe homomorphic'],
['Restoration','So far you made pictures look nicer. Now repair damaged ones.','degradation noise meanfilters orderstats adaptivelocal adaptivemedian inverse'],
['Colour','Almost everything so far was gray. Now add colour.','rgb cmyk hsi pseudocolor graytocolor fullcolor colorsmooth'],
['Compression','The picture now looks good. Time to save it.','compression huffman'],
['Edge Detection','So far: picture in, better picture out. From here on, the computer must work out **what is in** the picture. Its first clue is a sudden change.','pointline edges gradient log2 dog canny hough'],
['Segmentation','Edges show where things end. Now cut out the things themselves.','globalthresh otsu adaptivethresh regiongrow splitmerge kmeans graphcut'],
['Morphology','You have cut the objects out, but the cut is rarely clean.','erosion dilation opening closing morphboundary holefill hitmiss convexhull thinning'],
['Feature Extraction','The object is cut out and cleaned up. Now describe it.','boundaryfeat regionfeat harris sift lbp'],
['Neural Networks','So far a person chose every rule. What if the machine learned them?','neuron gradientdescent cnn pooling alexnet resnet efficientnet metrics']];
(function(){
const roman=n=>['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI'][n],by={};
CONCEPTS.forEach(c=>by[c.id]=c);UNITS={};
const line=[];
TALE.forEach(([name,link,ids],n)=>{UNITS[n]=['Liber '+roman(n),name];ids.split(' ').forEach((id,k)=>{const c=by[id];if(!c)return;delete by[id];c.unit=n;line.push(c);if(!k&&link&&PLAIN[id])PLAIN[id].e[0]=link+' '+PLAIN[id].e[0]})});
for(const id in by){by[id].unit=TALE.length-1;line.push(by[id])} /* anything left out of the list still shows, at the end */
CONCEPTS.splice(0,CONCEPTS.length,...line);
const sec={pointline:'Points & lines',edges:'What an edge is',gradient:'First derivative',log2:'Second derivative',dog:'Second derivative, cheaply',canny:'Clean, thin edges',hough:'Joining edges into lines'};
for(const c of CONCEPTS)if(sec[c.id])c.sec=sec[c.id];
})();
