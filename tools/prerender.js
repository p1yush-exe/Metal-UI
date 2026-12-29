// node tools/prerender.js <raw rgb in> <w> <h> <out dir> [ids...]   -> one .ppm per concept
const fs=require('fs'),vm=require('vm'),path=require('path');
const E=require('../js/engine.js')();const [,,src,W,H,out,...only]=process.argv;const w=+W,h=+H;
const ctx={console};vm.createContext(ctx);for(const f of['c1','c2','c3'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),ctx);
const raw=fs.readFileSync(src),I=E.mk(w,h,3);for(let i=0;i<I.d.length;i++)I.d[i]=raw[i];
const defs=c=>{const p={};for(const a of c.p)p[a[0]]=Array.isArray(a[2])?a[3]:a[2]==='pt'?a[3]:a[5];return Object.assign(p,c.F||{})};
for(const c of ctx.CONCEPTS){if(only.length&&!only.includes(c.id))continue;const t=Date.now();let o;try{o=E.rgb(E.run(c.fx,I,defs(c)))}catch(e){console.log('FAIL',c.id,e.message);continue}
 const b=Buffer.alloc(w*h*3);let nan=0;for(let i=0;i<b.length;i++){const v=o.d[i];if(v!==v)nan++;b[i]=Math.max(0,Math.min(255,Math.round(v)))}
 fs.writeFileSync(path.join(out,c.id+'.ppm'),Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`),b]));const ms=Date.now()-t;if(nan||ms>6000)console.log(c.id,ms+'ms',nan?'NaN '+nan:'')}
fs.writeFileSync(path.join(out,'order.json'),JSON.stringify(ctx.CONCEPTS.map(c=>c.id)));console.log(ctx.CONCEPTS.length,'concepts');
