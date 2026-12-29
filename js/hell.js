/* HELL: the full-screen WebGL carousel. One quad, one shader: image, edge fire, burn transition, eclipse (hold), travel (search). */
var HELL=(function(){
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
varying vec2 v;uniform sampler2D A,B;uniform vec2 R;
uniform float t,p,dir,hL,hR,hold,menu,maw,fx,vel,iA,iB,seed,mode;
float sd(float a,float b,float x){float k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}
float h1(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(q);q=mat2(1.6,1.2,-1.2,1.6)*q;a*=.5;}return s;}
vec3 ramp(float x){x=clamp(x,0.,1.);vec3 c=mix(vec3(0.),vec3(.42,.0,.01),sd(0.,.3,x));c=mix(c,vec3(.93,.1,.01),sd(.22,.55,x));c=mix(c,vec3(1.,.52,.06),sd(.5,.8,x));return mix(c,vec3(1.,.94,.72),sd(.8,1.,x));}
vec2 cov(vec2 u,float ia){float ra=R.x/R.y;vec2 s=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.);return (u-.5)*s+.5;}
vec3 TA(vec2 u){return texture2D(A,cov(1.-abs(1.-mod(u,2.)),iA)).rgb;}
vec3 TB(vec2 u){return texture2D(B,cov(clamp(u,0.,1.),iB)).rgb;}
/* flames licking inward from an edge: d = distance from edge (screen heights), y = height */
float flame(float d,float y,float s,float pw){
  vec2 q=vec2(d*3.4-t*.5,y*3.6-t*1.35)+s;
  float w=fbm(q*.7+vec2(0.,-t*.35)),n=fbm(q+1.9*w),m=fbm(vec2(d*9.-t*.8,y*7.-t*2.8)+n*3.+s);
  float b=1.-d/max(pw*.62,.001)+(.35-y)*.3;
  float x=b*.62+(n-.5)*1.9+(m-.5)*.75;
  return clamp(x,0.,1.)*sd(-.55,.5,b)*sd(0.,.3,pw)*.92;
}
void main(){
  float asp=R.x/R.y;vec3 c;
  if(mode>1.5){
    vec3 s=vec3(0.);for(int i=0;i<14;i++){float x=v.x+fx+vel*(float(i)/13.-.5);s+=x<1.?TA(vec2(x,v.y)):TB(vec2(x-1.,v.y));}
    c=s/14.;float sm=abs(v.x+fx-1.);float sp=min(abs(vel)*5.,1.);
    float n=fbm(vec2(v.x*asp*4.,v.y*3.-t*2.));
    c+=ramp(.35+n)*exp(-sm*(26.-14.*sp))*(.5+n);
    c*=mix(vec3(1.),vec3(1.12,.82,.78),sp);
    c+=ramp(flame(v.x*asp,v.y,3.,.35*sp))+ramp(flame((1.-v.x)*asp,v.y,9.,.35*sp));
    gl_FragColor=vec4(c,1.);return;
  }
  vec2 uv=v,q=(v-.5)*vec2(asp,1.);float r=length(q);
  float bt=fract(t/1.9),beat=maw*(exp(-9.*bt)+.7*exp(-9.*fract(bt-.17)));float k=hold*hold*2.4*exp(-r*3.2)+maw*(.62/(r+.14)+.9*sin(t*.13)*exp(-r*2.));q=mat2(cos(k),-sin(k),sin(k),cos(k))*q;q*=1.+hold*hold*.5*exp(-r*3.5)+maw*(.7-.06*beat)*exp(-r*2.4);uv=q/vec2(asp,1.)+.5;
  float dl=v.x*asp,dr=(1.-v.x)*asp;
  float sh=hL*sd(.55,0.,dl)+hR*sd(.55,0.,dr);
  uv.x+=(ns(vec2(v.x*9.,v.y*15.-t*2.6))-.5)*.026*sh;
  if(mode>.5){
    float s=dir>0.?1.-v.x:v.x;vec2 nq=vec2(v.x*asp,v.y)*3.2+seed;
    float n=fbm(nq+vec2(0.,-t*.3));
    float e=s*.95+n*.66+(ns(nq*9.)-.5)*.08-(p*1.85-.12);
    if(e>0.){
      float nr=sd(.42,0.,e);
      vec3 a=TA(uv+(vec2(ns(nq*3.+t),ns(nq*3.-t+7.))-.5)*.07*nr);
      a=mix(a,a*vec3(.5,.07,.03),sd(.2,.01,e));
      float fl=nr*fbm(vec2(v.x*asp*5.,v.y*4.2-t*2.4)+n*2.4);
      c=a*(1.-.75*fl)+ramp(fl*1.4)*nr;
    }else{
      float b=sd(-.42,0.,e);vec3 bb=TB(v);
      c=mix(bb,bb*vec3(1.7,.35,.12),b)*(1.-.3*b)+ramp(.35+.6*fbm(nq*2.5-vec2(0.,t)))*pow(b,3.5)*.8;
    }
    c+=vec3(1.,.6,.2)*exp(-abs(e)*75.)*1.7+vec3(.85,.07,.01)*exp(-abs(e)*7.)*.6*sin(3.14159*p);
    c+=vec3(.35,.015,.0)*sin(3.14159*p)*.35;
  }else c=TA(uv);
  float fl=0.;
  if(hL>.002)fl+=flame(dl,v.y,1.7,.62*hL)+.2*hL*exp(-dl*3.2);
  if(hR>.002)fl+=flame(dr,v.y,8.3,.62*hR)+.2*hR*exp(-dr*3.2);
  if(fl>0.){c=c*(1.-.7*min(fl*1.3,1.))+ramp(fl);}
  float H=max(hold,menu);
  if(H>.001){
    c*=1.-.82*H*sd(.0,.75,r)-.1*H;c*=1.-.55*menu;c*=1.-.35*maw;c*=mix(vec3(1.),vec3(1.25,.5,.48),maw);
    float rd=mix(.25,.104,maw)*sd(0.,1.,H)*(1.+.035*beat);float an=atan(v.y-.5,(v.x-.5)*asp);
    float n=fbm(vec2(cos(an)*2.+t*.25,sin(an)*2.-t*.2)+vec2(r*5.-t*.9,0.));
    float co=exp(-max(r-rd,0.)*(mix(15.,27.,maw)-9.*n))*(1.+.5*beat)*(.35+n)*H*step(rd*.985,r);
    c*=mix(1.,sd(rd*.97,rd,r),min(1.,H*4.));
    c+=ramp(co*1.05)*(1.-.35*menu+.25*maw);
    if(maw>.001){
      vec2 d=mat2(.95,.31,-.31,.95)*((v-.5)*vec2(asp,1.));
      c+=vec3(.34,.012,.012)*pow(fbm(d*3.2+vec2(t*.07,-t*.05)+fbm(d*2.-t*.04)),3.)*1.5*maw;
      vec2 e=vec2(d.x,d.y*3.9);float er=length(e),ea=atan(e.y,e.x)-er*7.+t*.55;
      float band=sd(.125,.19,er)*sd(.66,.22,er);
      float g=fbm(vec2(cos(ea),sin(ea))*2.1+vec2(er*9.-t*.3,er*4.));
      float I=band*g*g*3.1*(1.+.65*e.x/max(er,.01))*(1.+.35*beat)*maw;
      I*=d.y<0.?1.:sd(rd*.98,rd*1.06,r);
      c=c*(1.-.6*min(I,1.))+ramp(I*.8);
      c+=vec3(1.,.5,.2)*exp(-abs(r-rd*1.03)*190.)*.8*maw;
    }
  }
  gl_FragColor=vec4(c,1.);
}`;
let gl,pr,U={},cv,S={p:0,dir:1,hL:0,hR:0,hold:0,menu:0,maw:0,fx:0,vel:0,mode:0,seed:1},tA,tB,t0=performance.now();
function sh(ty,s){const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}
function init(canvas){cv=canvas;gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return false;
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 for(const n of['A','B','R','t','p','dir','hL','hR','hold','menu','maw','fx','vel','iA','iB','seed','mode'])U[n]=gl.getUniformLocation(pr,n);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);size();return true}
function size(){const d=Math.min(window.devicePixelRatio||1,1.5);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);if(gl)gl.viewport(0,0,cv.width,cv.height)}
function tex(img){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return{t,a:img.naturalWidth/img.naturalHeight}}
function draw(){if(!tA)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tA.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(tB||tA).t);gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.t,((performance.now()-t0)/1000)%900);gl.uniform1f(U.iA,tA.a);gl.uniform1f(U.iB,(tB||tA).a);for(const k of['p','dir','hL','hR','hold','menu','maw','fx','vel','seed','mode'])gl.uniform1f(U[k],S[k]);gl.drawArrays(gl.TRIANGLES,0,3)}
return{time:()=>((performance.now()-t0)/1000)%900,init,size,tex,draw,S,set:(a,b)=>{tA=a;tB=b||a},free:x=>gl.deleteTexture(x.t)}
})();
