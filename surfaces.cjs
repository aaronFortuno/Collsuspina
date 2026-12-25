// Generate the tileable colour maps at build time. Coordinates within each repeat are in [0,1).
const fs=require('fs')
let sharp
try{sharp=require('sharp')}catch{sharp=require('../open-place-models/node_modules/.pnpm/sharp@0.35.5/node_modules/sharp')}
let seed=91023
const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
const table=Float32Array.from({length:65536},()=>random()*2-1)
const h=(i,j)=>table[(Math.imul(i,6971)+Math.imul(j,9467))&65535]
const {sin,cos,abs,PI,exp,sqrt,floor,min,max,pow}=Math,tau=PI*2
const fract=a=>a-floor(a),smooth=a=>a*a*(3-2*a)
function n(x,y,w=256,d=w,s=0){
 x=fract(x)*w;y=fract(y)*d
 const i=floor(x),j=floor(y),I=i+1===w?0:i+1,J=j+1===d?0:j+1
 const a=smooth(x-i),b=smooth(y-j)
 return (h(i+s,j)*(1-a)+h(I+s,j)*a)*(1-b)+(h(i+s,J)*(1-a)+h(I+s,J)*a)*b
}
function fb(x,y,scale,oct=6,s=0){
 let r=0,amp=1
 for(let k=0;k<oct;k++,amp*=.52,scale*=2)r+=amp*n(x,y,scale,scale,s+k*12)
 return r
}
function wood(x,y,id,board){
 let a=x*tau
 const ring=board?18:81
 let band=board?y:fract(y*5), j=board?id:floor(y*5)
 let phase=h(j,9)*6
 let t=y+.006*n(x,y,5,board?3:12,id)+.0017*n(x,y,8,board?9:30,id+17)
 let core=board?.5+.33*h(id,14):.5
 let Y=board?t-core+sin(a+phase)*.092:sin(t*tau)/tau
 let knot=0,swirl=0
 if(board&&h(id,3)>.12){
 let xx=(x-(.48+h(id,711)*.34))*7,yy=y-(.48+h(id,713)*.29)
 let v=sqrt(xx*xx+yy*yy)
 knot=exp(-v*v*551)*.71+.16*exp(-v*v*80)*(.5+.5*cos(v*131))
 swirl=exp(-v*v*24)*yy*.87
 }
 let spine=board?sqrt((Y+swirl)**2+.046+.022*sin(a*2+phase)+.014*cos(a+phase)):(t+.026*sin(a+sin(t*tau))+n(x,y,3,7,56)*.008)
 let rings=tau*(spine*ring+.15*n(x,t,3,ring*2,id+227)+.09*n(x,t,12,ring*6,id+89))
 let vein=pow(.5+.5*cos(rings),6),soft=sin(rings+.42)
 let fiber=n(x,t+swirl,34,ring*10,id),fine=n(x,t+swirl,100,ring*12,id+3)
 let pores=max(0,-n(x,t+swirl,92,ring*14,id+4)-.52)
 let value=226+8*soft-20*vein+14*fiber+8*fine+6*n(x,t,7,ring*3,id+2)-43*pores-129*knot
 if(board)value+=h(id,81)*13+4*n(x,t,8,3,id)*2
 else value+=9*n(x,t,5,35,id+38)+4*cos(16*t*tau)
 return value+7*(random()-.5)
}
function parquet(u,v){
 let j=floor(v*18),y=fract(v*18),l=fract(u+.5*h(j,237))*2,x=fract(l),k=j*2+floor(l)
 let d=min(min(x,1-x)*1024,min(y,1-y)*2048/18)
 return wood(x,y,k,true)-91*exp(-d*d*.87)+11*exp(-((d-1.6)**2))
}
function mineral(x,y,tile=false){
 let u=x+.051*fb(x,y,4,4,9),v=y+.059*fb(x,y,3,4,54)
 let sediment=.68*fb(u,v,6,6)+.32*fb(x,y,14,5,23)
 let vein=exp(-abs(fb(u,v,5,6,31)-.28)*37)
 let pores=pow(max(0,n(x,y,420,460,39)),5)
 let a=227+sediment*15-27*vein-29*pores+5*n(x,y,220,220,41)+10*(random()-.5)
 if(tile){
 let ds=min(abs(fract(x*4+.5)-.5),abs(fract(y*4+.5)-.5))*256
 a+=h(floor(4*x),floor(4*y))*8-62*exp(-ds*ds*.39)+6*exp(-((ds-2)**2))
 }
 return a
}
function fabric(x,y){
 let X=x*148,Y=y*148,f=x+.00083*n(x,y,29,30,1),g=y+.00083*n(x,y,37,42,21)
 let warp=cos(tau*f*148),weft=cos(tau*g*148),parity=cos(PI*X)*cos(PI*Y)
 let grain=6*n(x,y,21,177)+7*n(x,y,180,22)+5*fb(x,y,6,5,7)
 return 225+grain+13*warp+11*weft+15*parity+54*(random()-.5)-27*pow(max(0,weft*warp),3)
}
function plaster(x,y){
 let cloud=fb(x+.06*n(x,y,5),y,6,5,99),pores=max(0,n(x,y,243,243,135)-.48)
 return 241+cloud*5+5*n(x,y,188,186,63)+11*(random()-.5)-26*pores
}
function travertine(x,y){
 const t=y+n(x,y,2,6,2)*.018+n(x,y,13,16,19)*.003
 let p=max(0,n(x,t,158,260,32)+n(x,t,10,87,31)*.39-.52)
 return 221+fb(x,t,5,6,17)*10+9*n(x,t,4,70,21)+6*n(x,t,16,170,11)+6*n(x,t,2,29,7)-68*p+10*(random()-.5)
}
async function bake(k,w,d,fn,q=91){
 let b=Buffer.alloc(w*d)
 for(let y=0;y<d;y++)for(let x=0;x<w;x++){
 let v=fn((x+.5)/w,(y+.5)/d)
 b[y*w+x]=max(0,min(255,Math.round(v)))
 }
 let output=await sharp(b,{raw:{width:w,height:d,channels:1}}).toColourspace('b-w').jpeg({quality:q,mozjpeg:true}).toFile('src/maps/'+k+'.jpg')
 console.log(k,output.size)
}
async function generate(){
 fs.mkdirSync('src/maps',{recursive:true})
 await bake('oak',2048,2048,parquet,89)
 await bake('wood',1536,768,(x,y)=>wood(x,y,48,false))
 await bake('plaster',768,768,plaster,91)
 await bake('cloth',768,768,fabric,92)
 await bake('stone',1024,1024,mineral)
 await bake('tile',1024,1024,(x,y)=>mineral(x,y,true))
 await bake('travertine',1024,1024,travertine)
}
generate().catch(e=>{console.error(e);process.exitCode=1})
