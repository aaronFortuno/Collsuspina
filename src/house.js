import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mat,texture,rand,metricUV} from './materials.js'
import {at,length,angle,footprint,hole,tiles,rad,limit} from './model.js'
import {group,mesh,box,cyl,rod,furniture,contact,pendant} from './furniture.js'
export const fixtures=[[[1.46,1.64],[5.89,1.15],[5.89,4.91],[5.89,6.53],[2.42,7.9],[4.32,2.94],[3.62,.76],[5.9,2.78]],[[2.5,1.4],[2,5.76],[5.75,4.86],[6.21,2.04],[2.5,8.48]]]
const graphite=mat('#383c36','iron'),frame=mat('#785236','wood'),glass=mat('#afd4da','glass'),oak=mat('#bc905c','wood'),hand=mat('#8c5c37','wood')
function shape(points){
 const s=new T.Shape()
 points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();return s
}
function slab(g,i,project,ceil=false){
 let outline=shape(footprint)
 if(i&&!ceil)outline.holes.push(shape(hole))
 let base=new T.ExtrudeGeometry(outline,{depth:project.slab,bevelEnabled:false})
 base.rotateX(-Math.PI/2)
 mesh(g,base,mat(ceil?'#fff9ef':'#dbd3c3','plaster'),0,ceil?project.height[i]:-project.slab-.004,0)
 if(ceil)return
 function plane(s,material,y,f){
 let geo=new T.ShapeGeometry(s);geo.rotateX(-Math.PI/2)
 let u=geo.attributes.uv,v=geo.attributes.position
 for(let j=0;j<u.count;j++)u.setXY(j,v.getX(j)/f,v.getZ(j)/f)
 mesh(g,geo,material,0,y,0,false)}
 plane(outline,mat(project.floor,'oak'),0,3.83)
 tiles[i].forEach(([x,z,X,Z],j)=>plane(shape([[x,z],[X,z],[X,Z],[x,Z]]),mat((i&&j===1)?'#c9b8a4':'#e0dbcf','tile'),.005,2.4))
}
function buildWall(G,w,H,top,project,idx){
 let L=length(w),m=group(G,w.x,0,w.z,angle(w)),t=w.th,r=t/2,paint=mat(w.c||project.paint,'plaster',{vertexColors:true})
 let base=mat('#c0ab8e','wood'),sill=mat('#e2d9c6','stone')
 function wallPart(a,b,y,h,ends=true){
 if(b-a<.0005||h-y<.001)return
 let l=b-a,mid=(a+b)/2
 let geom=new T.BoxGeometry(l,h-y,t,4,8,1)
 let colors=[],v=geom.attributes.position,n=geom.attributes.normal
 for(let i=0;i<v.count;i++){
 let u=Math.abs(v.getX(i))*2/l,Y=v.getY(i)+(h-y)/2+y
 let c=(1-.31*Math.exp(-Y*3.1))*(1-(ends?.115:.03)*u**6)*(n.getY(i)>.7?1.06:1)
 if(top>=H)c*=1-.1*Math.exp(-Math.abs(H-Y)*3.2)
 colors.push(c,c*.993,c*.98)}
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh(m,geom,paint,mid,(h+y)/2,0)
 if(y===0){box(m,base,mid,.049,0,l,.096,t+.024)
 contact(m,mid,.018,0,l+.14,t+.12,0,.24)}
 if(h===top&&top<H)box(m,mat('#ece3d4'),mid,h+.006,0,l,.013,t+.001)
 }
 let cursor=-r+.00015*(idx%7)
 for(let o of [...w.ops].sort((a,b)=>a.s-b.s)){
 let a=o.s-o.w/2,b=o.s+o.w/2,door=o.type==='door',y=door?0:o.sill,h=Math.min(H,y+o.h),s=o.s
 wallPart(cursor,a,0,top);cursor=b
 if(y>0)wallPart(a,b,0,Math.min(top,y),false)
 wallPart(a,b,h,top,false)
 let R=Math.min(top,h),depth=door?t+.026:.099
 if(R<y+.018)continue
 for(let x of [a+.024,b-.024]){
 box(m,door?frame:graphite,x,(R+y)/2,0,.048,R-y,depth)
 if(door)for(let l of [-1,1])box(m,frame,x,(R+y)/2,l*(t/2+.011),.086,R-y,.028)
 }
 if(h<=top)box(m,door?frame:graphite,s,h-.024,0,o.w,.052,depth)
 if(!door){
 box(m,sill,s,y+.018,0,o.w,.043,t+.065)
 box(m,graphite,s,y+.059,0,o.w,.06,.098)
 let count=o.w>1.55?3:o.w>.98?2:1
 for(let j=1;j<count;j++)box(m,graphite,a+j*o.w/count,(y+R)/2,0,.04,R-y,.072)
 if(R>y+.09)box(m,glass,s,(y+.09+R)/2,0,o.w-.06,R-y-.09,.019)
 }else{
 let dir=o.flip||1
 let hinge=group(m,o.end?b-.042:a+.042,0,0,dir*Math.PI*(o.end?.52:.48))
 if(w.ext&&o.sill===0&&w.x===5.16&&w.X===5.16){
 box(hinge,glass,o.w/2,R/2,0,o.w-.09,R,.04)
 for(let x of [.02,o.w-.085])box(hinge,graphite,x,R/2,0,.062,R,.062)
 }else{
 box(hinge,mat('#c79866','wood'),(o.w-.076)/2,R/2,0,o.w-.076,R-.017,.043,.007)
 for(let l of [-1,1]){box(hinge,frame,o.w*.24,R/2,l*.022,.006,R-.04,.003)
 box(hinge,graphite,o.w-.157,.958,.053*l,.145,.028,.03,.008)}
 }
 }}
 wallPart(cursor,L+r-.0002*(idx%7),0,top)
}
function rail(g,x,z,X,Z,y=0,Y=y,metal=false){
 const n=Math.ceil(Math.hypot(X-x,Z-z)/.142)
 const a=[x,y+.968,z],b=[X,Y+.968,Z]
 rod(g,metal?graphite:hand,a,b,.032)
 for(let i=0;i<=n;i++){
 const t=i/n,h=y*(1-t)+Y*t
 cyl(g,graphite,x*(1-t)+X*t,h+.473,z*(1-t)+Z*t,i===0||i===n?.022:.011,.998,undefined,10)}
}
function stairs(g,rise){
 const step=rise/16
 for(let i=1;i<=10;i++){
 let x=3.8-.29*(i-.5),y=i*step
 box(g,oak,x,y-.038,3.51,.294,.076,.9,.008)
 box(g,hand,x+.12,y-step*.5,3.51,.037,step,.87)}
 for(let i=0;i<3;i++){
 let a=i*Math.PI/6,b=(i+1)*Math.PI/6
 function point(a){let l=.9/Math.max(Math.cos(a),Math.sin(a));return [.9-l*Math.sin(a),3.96-l*Math.cos(a)]}
 let v=[[.9,3.96],point(a)];if(i===1)v.push([0,3.06]);v.push(point(b))
 let o=new T.ExtrudeGeometry(shape(v),{depth:.12,bevelEnabled:false});o.rotateX(-Math.PI/2);mesh(g,o,oak,0,step*(11+i)-.12,0)}
 for(let i=0;i<3;i++){
 let z=3.96+.28333*(i+.5),y=(14+i)*step;box(g,oak,.45,y-.037,z,.9,.074,.286,.008)
 box(g,hand,.45,y-step/2,z-.124,.88,step,.041)}
 rail(g,3.74,3.935,.91,3.935,.12,step*10.4);rail(g,.91,3.935,.91,4.775,step*10.4,rise)
 for(let z of [3.15,3.87])rod(g,graphite,[3.79,.018,z],[.62,step*10.64,z],.05)
 rod(g,graphite,[.45,step*10,3.12],[.45,rise-.075,4.8],.05)
}
export function disposeGroup(group){
 group.traverse(o=>{if(o.isMesh&&o.userData.batched)o.geometry.dispose()})
 group.removeFromParent()
}
function batch(g){
 g.updateWorldMatrix(true,true)
 const inverse=g.matrixWorld.clone().invert(),items=new Map()
 g.traverse(o=>{
 if(!o.isMesh)return
 let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 metricUV(geo,o)
 geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
 const id=o.material.uuid+o.castShadow
 if(!items.has(id))items.set(id,{m:o.material,cast:o.castShadow,arr:[]})
 items.get(id).arr.push(geo)
 })
 g.clear()
 for(let {m,cast,arr} of items.values()){
 let geo=mergeGeometries(arr);if(!geo)throw Error('Geometria incompatible')
 const o=mesh(g,geo,m,0,0,0,cast);o.userData.batched=true
 }
}
export function buildModel(scene,project,state){
 const {level,view,cut,show,time,both}=state
 let walk=view==='walk',rise=project.height[0]+project.slab
 let root=group(scene)
 for(let i of [0,1]){
 if(!walk&&!both&&i!==level)continue
 let g=group(root,0,i*(rise+(walk||!both?0:state.gap)),0)
 let H=project.height[i],top=walk||cut===2?H:cut===1?Math.min(H,1.26):.43
 slab(g,i,project)
 if(walk&&i)slab(g,i,project,true)
 project.levels[i].walls.forEach((w,j)=>buildWall(g,w,H,top,project,j))
 if(i===1){
 rail(g,5.31,9.94,7.39,9.94,0,0,true);rail(g,7.39,9.94,7.39,7.8,0,0,true)
 rail(g,.94,4.81,.94,4.01);rail(g,.94,4.01,2.98,4.01);rail(g,2.98,4.01,2.98,3.07);rail(g,2.98,3.045,0,3.045)
 if(!walk&&!both)stairs(group(g,0,-rise,0),rise)
 }else stairs(g,rise)
 for(let f of project.levels[i].furniture){
 if(!show&&f.type!=='post')continue
 if(f.type==='art'&&top<1.9)continue
 furniture(g,f,(!walk&&top<H)?Math.max(top,f.type==='fire'?1.21:top):H,time)
 if(f.type==='dining'&&top===H)pendant(g,f.x,f.z,H,time,.256)
 }
 if(walk){
 for(let [x,z] of fixtures[i]){
 cyl(g,mat('#fff6de','',{emissive:0xffe6af,emissiveIntensity:time===3?2.45:time===2?1.48:.58}),x,H-.022,z,.119,.044)
 }
 }
 batch(g)
 }
 return root
}
