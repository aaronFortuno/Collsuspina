import * as T from 'three'
import oakURL from './maps/oak.jpg'
import woodURL from './maps/wood.jpg'
import plasterURL from './maps/plaster.jpg'
import clothURL from './maps/cloth.jpg'
import tileURL from './maps/tile.jpg'
import stoneURL from './maps/stone.jpg'
import travertineURL from './maps/travertine.jpg'

// Name, repeat in metres, mean roughness, normal strength and brightness adjustment.
const finishes={
 oak:[oakURL,3.83,3.83,.56,.58,1.10],
 wood:[woodURL,1.95,.96,.53,.42,1.11],
 tile:[tileURL,2.4,2.4,.62,.48,1.07],
 stone:[stoneURL,1.2,1.2,.39,.25,1.06],
 travertine:[travertineURL,1.48,1.48,.78,.85,1.09],
 cloth:[clothURL,.51,.51,.94,.78,1.14],
 plaster:[plasterURL,1.35,1.35,.93,.92,1.00]
}
const maps={}
let redraw=()=>{}
export function onFinish(fn){redraw=fn}
// Derive a tangent normal map from a periodic height field. Use wrapped neighbours even at the seam.
function physical(k){
 if(maps[k])return maps[k]
 let [url,,,rough,strength]=finishes[k]
 const normal=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1,T.RGBAFormat)
 normal.wrapS=normal.wrapT=T.RepeatWrapping
 normal.magFilter=T.LinearFilter;normal.minFilter=T.LinearMipmapLinearFilter;normal.anisotropy=4;normal.generateMipmaps=true
 normal.needsUpdate=true
 const tex=new T.TextureLoader().load(url,t=>{
 const {width:w,height:h}=t.image
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const g=canvas.getContext('2d')
 g.drawImage(t.image,0,0)
 const source=g.getImageData(0,0,w,h).data
 let field=new Uint8Array(w*h*4)
 for(let y=0;y<h;y++){
 const prev=((y+h-1)%h)*w,next=((y+1)%h)*w,row=y*w
 for(let x=0;x<w;x++){
 const s=((h-y-1)*w+x)*4
 let a=(source[(row+(x+w-1)%w)*4]-source[(row+(x+1)%w)*4])*strength/146
 let b=(source[(next+x)*4]-source[(prev+x)*4])*strength/146
 let l=127/Math.sqrt(a*a+b*b+1)
 field[s]=128+a*l;field[s+1]=128+b*l;field[s+2]=128+l;field[s+3]=255
 }}
 // Replace the initial texture before the first scene draw that uses the decoded image.
 normal.dispose();normal.image={width:w,height:h,data:field};normal.needsUpdate=true;redraw()
 })
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
 const bundle={map:tex,normalMap:normal,roughness:rough}
 return maps[k]=bundle
}
export function metricUV(geo,o){
 const k=o.material.userData.finish
 if(!finishes[k]||k==='oak'||(k==='tile'&&o.geometry.type==='ShapeGeometry'))return
 let [,repeatU,repeatV]=finishes[k]
 const {position:p,normal:n,uv}=geo.attributes
 const size=o.scale,box=o.geometry.parameters||{}
 const width=(box.width||1)*size.x,depth=(box.depth||1)*size.z,height=(box.height||1)*size.y
 const du=(o.position.x*1.371+o.position.z*.647)%1,dv=(o.position.y*.937+o.position.x*.21)%1
 for(let i=0;i<p.count;i+=3){
 let nx=Math.abs(n.getX(i)+n.getX(i+1)+n.getX(i+2)),ny=Math.abs(n.getY(i)+n.getY(i+1)+n.getY(i+2)),nz=Math.abs(n.getZ(i)+n.getZ(i+1)+n.getZ(i+2))
 let face=ny>nx&&ny>nz?'top':nx>nz?'side':'front'
 let swap=k==='wood'&&(face==='top'?depth>width:height>(face==='side'?depth:width))
 for(let a=i;a<i+3;a++){
 let x=p.getX(a)*size.x,y=p.getY(a)*size.y,z=p.getZ(a)*size.z
 let u=face==='side'?-z:x,v=face==='top'?-z:y
 if(swap)[u,v]=[v,-u]
 uv.setXY(a,u/repeatU+du,v/repeatV+dv)
 }
 }
}
export let seed=1
export function reseed(v){seed=v>>>0}
export const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
function painted(w,h,paint,grain=0){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,w,h);paint(g,w,h)
 if(grain){
 let a=g.getImageData(0,0,w,h)
 for(let i=0;i<a.data.length;i+=4){let v=(rand()-.5)*grain;for(let k=0;k<3;k++)a.data[i+k]+=v}
 g.putImageData(a,0,0)}
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
const textures={},mats=new Map()
export function texture(k){
 if(finishes[k])return physical(k).map
 if(textures[k])return textures[k]
 let t
 if(k==='rug')t=painted(1024,1024,(g,w,h)=>{
 g.scale(2,2);w=h=512;g.fillStyle='#f4f1e5';g.fillRect(0,0,w,h)
 for(let i=0;i<h;i+=3){g.fillStyle='rgba(58,46,29,.10)';g.fillRect(i,0,1,h);g.fillRect(0,i,w,1)}
 if(k==='rug'){
 g.strokeStyle='#957955';g.lineWidth=1.6;for(let l of [6,10,14,23,26])g.strokeRect(l,l,w-l*2,h-l*2)
 for(let k=0;k<4;k++){g.fillStyle='#ad8865';for(let x=28;x<=484;x+=8){g.fillRect(x,16,3,5);g.fillRect(x+4,17,2,3)}g.translate(512,0);g.rotate(Math.PI/2)}
 g.strokeStyle='#b7a88d';g.lineWidth=2.3;g.setLineDash([6,3])
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
 g.beginPath();let x=64+76.8*i,y=83+115.2*j;g.moveTo(x-38,y);g.lineTo(x,y-57);g.lineTo(x+38,y);g.lineTo(x,y+57);g.closePath();g.stroke()}}
 },46)
 if(k==='art')t=painted(640,480,(g,w,h)=>{
 g.fillStyle='#efe3c9';g.fillRect(0,0,w,h);g.fillStyle='#c67142';g.beginPath();g.arc(402,145,73,0,7);g.fill()
 for(let j=0;j<4;j++){g.fillStyle=['#a59b78','#747952','#435b4c','#223834'][j];g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x++)g.lineTo(x,236+53*j+45*Math.sin(x/118-j*3)+8*Math.cos(x/37)+rand()*3);g.lineTo(w,h);g.fill()}
 },13)
 if(k==='ao'||k==='shade')t=painted(256,256,(g,w,h)=>{
 g.clearRect(0,0,w,h)
 for(let j=0;j<36;j++){let v=j/36;g.fillStyle=k==='ao'?'rgba(54,32,14,'+(.033*v)+')':'rgba(67,49,32,'+(.029*v)+')'
 let d=(k==='ao'?48:32)*v;g.beginPath();g.roundRect(d,d,w-d*2,h-d*2,36-26*v);g.fill()}
 })
 
 textures[k]=t;return t
}
export function mat(c,k='',extra={}){
 let id=c+'_'+k+JSON.stringify(extra)
 if(mats.has(id))return mats.get(id)
 let a={color:c,roughness:.79,metalness:0,...extra}
 if(k==='glass')Object.assign(a,{transparent:true,opacity:.18,roughness:.13,metalness:.25,depthWrite:false})
 else if(k==='iron')Object.assign(a,{metalness:.56,roughness:.35})
 else if(finishes[k]){
 Object.assign(a,physical(k));a.color=new T.Color(c).multiplyScalar(finishes[k][5])
 if(['tile','wood','oak','stone'].includes(k)){a.roughnessMap=a.map;a.roughness*=1.11}
 }else if(k){a.map=texture(k);if(k==='rug'){a.bumpMap=a.map;a.bumpScale=.0032;a.roughness=.96}}
 const m=new T.MeshStandardMaterial(a);m.userData.finish=k;mats.set(id,m);return m
}
export function environment(renderer){
 const t=painted(1024,512,(g,w,h)=>{
 let b=g.createLinearGradient(0,0,0,h);b.addColorStop(0,'#a4cee9');b.addColorStop(.47,'#fdf7e4');b.addColorStop(.52,'#909482');b.addColorStop(1,'#eed0a6');g.fillStyle=b;g.fillRect(0,0,w,h)
 for(let x of [25,180,505,635,872]){g.fillStyle='#ffffff';g.fillRect(x,88,84,196);g.fillStyle='#515448';g.fillRect(x+43,88,2,196);g.fillRect(x+84,80,40,246)}
 })
 t.mapping=T.EquirectangularReflectionMapping
 let pm=new T.PMREMGenerator(renderer),out=pm.fromEquirectangular(t);pm.dispose();t.dispose();return out.texture
}
export function backdrop(mode){
 reseed(1127)
 const t=painted(3072,1024,(g,w,h)=>{
 let b=g.createLinearGradient(0,20,0,h*.56),night=mode===3
 b.addColorStop(0,night?'#192434':'#72add5');b.addColorStop(.79,night?'#455978':'#d0e4eb');b.addColorStop(1,night?'#b98b7f':mode===2?'#ffcd99':'#fffde9');g.fillStyle=b;g.fillRect(0,0,w,h)
 for(let j=0;j<5;j++){
 g.fillStyle=(night?['#495262','#313b4a','#273542','#202f39','#293331']:['#b1bfc1','#a2b3b0','#899f8a','#718367','#95a172'])[j]
 g.beginPath();g.moveTo(0,h)
 for(let i=0;i<=w;i++){let a=2*Math.PI*i/w;g.lineTo(i,478+j*17+13*Math.sin(a*7+j)+12*Math.cos(a*4-j*2)+7*Math.sin(a*13+j)+rand()*(j+1)*1.2)}
 g.lineTo(w,h);g.fill()}
 },3)
 t.mapping=T.EquirectangularReflectionMapping;return t
}
