/* which slide pages belong to which concept: id -> "deck:pages;deck:pages" */
var SLIDE_MAP={
origin:'1:1-20,31',formation:'1:26-31;8:45',perception:'1:21-25;2:3-4,7',sampling:'1:35-41,44-54',quantization:'1:42-43,55-57,65-66',interpolation:'1:67-69',types:'1:32-34;2:25',neighbours:'1:70-73,78-81',connectivity:'1:74-77',
rgb:'2:1-2,5-6,8,10-15',cmyk:'2:9,12,16',hsi:'2:17-23',pseudocolor:'2:24,26-30',graytocolor:'2:31-34',fullcolor:'2:35-42',colorsmooth:'2:38,43-44',
negative:'3:1-4,7-9',log:'3:7,10-11',gamma:'3:7,12-16',stretch:'3:5-6,20-21',levelslice:'3:20,22-23',bitplane:'3:24-26',
histeq:'3:29;4:1-27,40-42',histmatch:'4:28-39,43-48',localhist:'4:49-55',arithmetic:'4:56-58',averaging:'4:59-60',
convolution:'5:1-12',smoothing:'5:6-7,13-17',median:'5:18-20',laplacian:'5:21-37',unsharp:'5:38-40',gradient:'5:41-51',
dft:'7:1-8,12-13,18-20',dftprops:'7:9-11,14-17;8:13-17',ilpf:'7:21;8:1-12,18-24',blpf:'8:25-27',glpf:'8:16-17,28-32',highpass:'7:22;8:33-38',hfe:'8:39-44',homomorphic:'8:45-49',
noise:'6:4-18;7:23-24',meanfilters:'6:19-27',orderstats:'6:30-38',adaptivelocal:'6:39-43',adaptivemedian:'6:39,44-46',degradation:'6:1-3,47-52',inverse:'6:53-54',
boundaryfeat:'12:1-6',regionfeat:'12:3,7-8',canny:'13:27-31',log2:'12:11-15;13:23-26',dog:'12:16-17,47',hough:'12:18-34',harris:'12:35-43',sift:'12:44-70',lbp:'12:71-78',
erosion:'9:1-5,8',dilation:'9:4,6-8',opening:'9:9-10,12-13',closing:'9:9,11-13',hitmiss:'9:14-16',morphboundary:'9:16-17',holefill:'9:18-22',convexhull:'9:23-24',thinning:'9:25-31',
pointline:'13:1-11',edges:'13:12-22;12:9-12',globalthresh:'14:1-12',otsu:'14:13-16',adaptivethresh:'14:17-18',regiongrow:'14:19',splitmerge:'14:20',kmeans:'14:21-29',graphcut:'14:30-38',
compression:'10:1-8',huffman:'10:9-18',neuron:'11:1-12',gradientdescent:'11:13-22',cnn:'11:24-36,39-44',pooling:'11:37-39',alexnet:'11:45-47',resnet:'11:48-54',efficientnet:'11:55-60',metrics:'11:61-63'};
function slidesOf(id){const o=[];for(const p of(SLIDE_MAP[id]||'').split(';').filter(Boolean)){const[d,r]=p.split(':');for(const q of r.split(',')){const[a,b]=q.split('-').map(Number);for(let i=a;i<=(b||a);i++)o.push(`slides/${d}/${i}.webp`)}}return o}
