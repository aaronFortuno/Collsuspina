import * as T from 'three'
import {ambientPass} from './occlusion.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {environment,backdrop,texture,mat,onFinish} from './materials.js'
import {illumination} from './lighting.js'
import {buildModel,disposeGroup,fixtures} from './house.js'
import {at,length,local,limit,rad,hole,rooms} from './model.js'
export function engine(canvas,api){
 const {state,get,notify}=api
 let renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setClearColor(0,0)
 const ambient=ambientPass(renderer),rays=illumination(invalidate,api.status)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.04,180),eye=new T.PerspectiveCamera(73,1,.035,140)
 scene.environment=environment(renderer)
 const orbit=new OrbitControls(camera,canvas)
 orbit.minDistance=2;orbit.maxDistance=55;orbit.maxPolarAngle=Math.PI*.492;orbit.zoomSpeed=1.22;orbit.screenSpacePanning=true
 orbit.addEventListener('change',invalidate)
 let tree,land,dirty=true,walk=false,scale=1,pressed={},destination=null
 let stickX=0,stickZ=0
 let pos={x:4.39,z:6.25,yaw:0,pitch:-.14,foot:0}
 const ground=new T.Mesh(new T.PlaneGeometry(185,185),new T.ShadowMaterial({opacity:.175}))
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground)
 const shade=new T.Mesh(new T.PlaneGeometry(10.2,12.76),new T.MeshBasicMaterial({map:texture('shade'),transparent:true,opacity:.53,depthWrite:false}))
 shade.rotation.x=-Math.PI/2;scene.add(shade)
 let sun=new T.DirectionalLight(),hemi=new T.HemisphereLight(),bounce=new T.DirectionalLight(),lights=new T.Group()
 sun.castShadow=true;sun.shadow.mapSize.set(state.lite?1024:2048,state.lite?1024:2048)
 Object.assign(sun.shadow.camera,{left:-8.5,right:8.5,top:8.5,bottom:-8.5,near:.2,far:48});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00010;sun.shadow.normalBias=.01;sun.shadow.radius=2
 scene.add(hemi,sun,sun.target,bounce,lights)
 function invalidate(){dirty=true}
 onFinish(invalidate)
 const rise=()=>get().height[0]+get().slab
 const base=()=>state.both?0:state.level*rise()
 function light(){
 let n=state.time,night=n===3
 let [az,ht,color,energy,sky]=[[-1,1.02,0xffddb4,3.04,1.02],[-.65,1.66,0xffefda,3.05,1.15],[1.24,.63,0xffb66a,3.2,.83],[1.2,1.4,0xacc5ff,.58,.41]][n]
 scene.environmentIntensity=night?.19:walk?.62:.51
 renderer.toneMappingExposure=night?1.03:walk?1.09:1.04
 sun.color.setHex(color);sun.intensity=energy*(walk?1.37:1)
 if(sun.shadow.mapSize.x!==(state.lite?1024:2048)){
 const size=state.lite?1024:2048
 sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(size,size)
 }
 sun.target.position.set(3.55,(state.both||walk?rise():base())+.75,4.84)
 sun.position.copy(sun.target.position).add(new T.Vector3(az,ht,.67).normalize().applyAxisAngle(new T.Vector3(0,1,0),state.sunAngle*rad).multiplyScalar(23))
 hemi.color.setHex(night?0x9dbfff:0xe5f0ff);hemi.groundColor.setHex(0xfde4ce);hemi.intensity=sky
 bounce.position.set(5,9,-7);bounce.color.setHex(0xfff1de);bounce.intensity=walk?0:night?.14:.57
 lights.clear()
 const lamps=[]
 for(let i of (walk||state.both?[0,1]:[state.level])){
 const y=i*(rise()+(walk?0:state.gap)),H=get().height[i]
 for(let [x,z] of fixtures[i]){
 lamps.push([x,y+H-.135,z,1])
 if(!walk&&(night||n===2)){
 let l=new T.PointLight(0xffd09b,night?4.8:1.75,4.52,1.8)
 l.position.set(x,y+H-.53,z);lights.add(l)
 }}
 if(walk&&state.show)for(let f of get().levels[i].furniture){
 if(f.type==='dining')lamps.push([f.x,y+H-.98,f.z,.67])
 if(f.type==='lamp'||f.type==='side')lamps.push([f.x,y+(f.y||0)+f.h+(f.type==='lamp'?-.27:.19),f.z,.13])
 }
 }
 rays.update(tree,get(),state,sun,lamps)
 if(land){land.dispose();land=null}
 if(walk){land=backdrop(n);scene.background=land}else scene.background=null
 renderer.shadowMap.needsUpdate=true
 }
 function fit(){
 let h=base()+(state.both?(rise()+state.gap)/2+.68:state.cut===2?1.09:.69)
 const a=state.both?.78:.675,e=state.both?.54:1.005
 orbit.target.set(3.58,h,4.84)
 const aspect=camera.aspect
 let dist=Math.max((state.both?14.36:11.61)/Math.min(aspect*1.03,1),12.13/aspect)/(2*Math.tan(camera.fov*rad*.5))*1.13
 camera.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(dist).add(orbit.target)
 orbit.update();invalidate()
 }
 function resize(){
 const stage=canvas.parentElement,ratio=walk?api.ratios[state.frame]:0
 let W=stage.clientWidth,H=stage.clientHeight;if(!W||!H)return
 if(ratio){
 let mul=Math.max(1,Math.floor(Math.min(W/ratio[0],H/ratio[1])))
 W=ratio[0]*mul;H=ratio[1]*mul
 }
 canvas.style.width=W+'px';canvas.style.height=H+'px'
 renderer.setPixelRatio(Math.min(state.lite?1.2:1.7,Math.sqrt((state.lite?1100000:3100000)/(W*H)),Math.max(1,window.devicePixelRatio)));renderer.setSize(W,H,false)
 camera.aspect=eye.aspect=W/H;camera.updateProjectionMatrix();optics()
 }
 function refresh(reset=false){
 const prev=walk;walk=state.view==='walk';orbit.enabled=!walk
 if(tree)disposeGroup(tree)
 tree=buildModel(scene,get(),state)
 ground.position.set(3.57,(walk?0:base())-get().slab-.012,4.8)
 shade.position.copy(ground.position);shade.position.y+=.004;shade.visible=ground.visible=!walk
 light();resize()
 if(!walk&&reset)fit()
 if(!walk){destination=null;pressed={}}
 if(walk&&!prev)goRoom(Math.max(0,state.room))
 invalidate()
 }
 function goRoom(index){
 let [,,,,x,z,X,Z]=rooms[state.level][index];teleport(x,z,Math.atan2(X-x,z-Z));pos.pitch=-.145
 }
 function teleport(x,z,yaw=pos.yaw){
 pos.x=x;pos.z=z;pos.yaw=yaw;pos.foot=state.level*rise();destination=null;pressed={};invalidate()
 }
 function stairsY(x,z){
 if(x<0||x>3.81||z<3.06||z>4.81)return
 if(z<=3.96&&x>=.9)return limit((3.8-x)/2.9*10+.35,0,10.35)*rise()/16
 if(x<=.9&&z<=3.96)return (10+Math.atan2(.9-x,3.96-z)*6/Math.PI)*rise()/16
 if(x<=.9)return limit(13+3*(z-3.96)/.85,13,16)*rise()/16
 }
 function valid(x,z){
 const p=get(),r=.11,stair=stairsY(x,z)
 if(x<-.07||z<-.07||x>7.23||z>9.77||(x>5.04&&z>7.51&&!state.level))return false
 let on=stair!==undefined&&Math.abs(stair-pos.foot)<.42
 if(on)return true
 if(state.level&&stair!==undefined&&(x<2.95||z>3.96))return false
 if(Math.abs(pos.foot-state.level*rise())>.4)return false
 for(let w of p.levels[state.level].walls){
 let [u,v]=local(w,x,z)
 if(u>=-r&&u<=length(w)+r&&Math.abs(v)<r+w.th/2&&!w.ops.some(o=>o.type==='door'&&Math.abs(u-o.s)<o.w/2-r))return false
 }
 return !p.levels[state.level].furniture.some(f=>f.type==='post'&&Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r)
 }
 function move(dx,dz){
 if(state.free){pos.x=limit(pos.x+dx,-3,10);pos.z=limit(pos.z+dz,-3,13)}
 else{
 if(valid(pos.x+dx,pos.z))pos.x+=dx
 if(valid(pos.x,pos.z+dz))pos.z+=dz
 }
 let h=stairsY(pos.x,pos.z)
 pos.foot=h!==undefined&&Math.abs(h-pos.foot)<.45?h:state.level*rise()
 let lev=pos.foot>rise()*.61?1:0
 if(state.level!==lev){state.level=lev;api.floorChanged()}
 invalidate()
 }
 const locked=()=>document.pointerLockElement===canvas
 let drag=null
 function endLook(){drag=null;pressed={};destination=null;stickX=stickZ=0}
 function fps(){
 if(!walk)return
 if(locked()){document.exitPointerLock();return}
 if(!canvas.requestPointerLock)return notify('Aquest navegador no permet capturar el ratolí. Arrossega per mirar.')
 canvas.focus()
 try{
 let request=canvas.requestPointerLock()
 if(request?.catch)request.catch(()=>notify('El navegador no ha activat el mode FPS. Pots mirar arrossegant.'))
 }catch{notify('Utilitza el ratolí arrossegant sobre la vista.')}
 }
 document.addEventListener('pointerlockchange',()=>{endLook();api.lock(locked())})
 document.addEventListener('pointerlockerror',()=>notify('No s’ha pogut activar el mode FPS. Torna-ho a provar o arrossega per mirar.'))
 function look(dx,dy){
 const speed=.0043*state.speed*(18/state.lens)**.82
 pos.yaw+=dx*speed;pos.pitch=limit(pos.pitch-dy*speed,-1.421,1.421)
 invalidate()
 }
 document.addEventListener('mousemove',e=>{if(walk&&locked())look(e.movementX,e.movementY)})
 canvas.addEventListener('pointerdown',e=>{
 if(!walk||locked()||drag||e.button!==0)return
 destination=null;drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,moved:false}
 canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
 if(!walk||locked()||!drag||e.pointerId!==drag.id)return
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<3)return
 drag.moved=true
 const dir=e.pointerType==='touch'?-1:1
 look((e.clientX-drag.lastX)*dir,(e.clientY-drag.lastY)*dir)
 drag.lastX=e.clientX;drag.lastY=e.clientY
 })
 canvas.addEventListener('wheel',e=>{
 if(!walk||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 let delta=limit(e.deltaY*(e.deltaMode===1?20:1),-120,120)
 if(delta)api.lens(state.lens-Math.sign(delta)*Math.max(1,Math.round(state.lens*Math.abs(delta)*.001)))
 },{passive:false})
 canvas.addEventListener('pointercancel',()=>drag=null)
 canvas.addEventListener('pointerup',e=>{
 if(!walk||locked()||!drag||drag.id!==e.pointerId)return
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},eye)
 let hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-pos.foot),new T.Vector3())
 if(hit&&hit.distanceTo(eye.position)<12)destination=hit
 }
 drag=null
 })
 function remember(){
 return {x:pos.x,z:pos.z,yaw:pos.yaw%(Math.PI*2),pitch:pos.pitch,elevation:pos.foot/rise(),level:state.level,lens:state.lens,frame:state.frame,eye:state.eye,time:state.time,sunAngle:state.sunAngle}
 }
 function restore(v){
 let relight=v.time!==state.time||(v.sunAngle??0)!==state.sunAngle
 state.sunAngle=v.sunAngle??0
 Object.assign(state,{room:-1,level:v.level,lens:v.lens,frame:v.frame,eye:v.eye,time:v.time})
 teleport(v.x,v.z,v.yaw);pos.pitch=v.pitch;pos.foot=v.elevation*rise()
 if(relight)refresh();else resize()
 }
 function optics(){
 // A 36 mm sensor span along the long edge keeps framing reproducible on different screens.
 eye.fov=2*Math.atan(18/(state.lens*Math.max(1,eye.aspect)))/rad
 eye.updateProjectionMatrix();invalidate()
 }
 let arrows=['KeyA','KeyS','KeyD','KeyW','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE','ShiftLeft']
 window.addEventListener('keydown',e=>{if(!walk||!arrows.includes(e.code)||e.target.matches('input,select')||document.querySelector('dialog[open]'))return
 e.preventDefault();pressed[e.code]=1;destination=null})
 window.addEventListener('keyup',e=>{delete pressed[e.code]})
 window.addEventListener('blur',endLook)
 function step(dt){
 let A=stickZ+(pressed.KeyW||pressed.ArrowUp||0)-(pressed.KeyS||pressed.ArrowDown||0)
 let B=stickX+(pressed.KeyD||0)-(pressed.KeyA||0)
 let yaw=(pressed.ArrowRight||pressed.KeyE||0)-(pressed.ArrowLeft||pressed.KeyQ||0)
 if(yaw){pos.yaw+=yaw*dt*1.73;invalidate()}
 let speed=dt*(pressed.ShiftLeft?3.7:1.9)/Math.max(1,Math.hypot(A,B))
 if(A||B){const c=Math.cos(pos.yaw),s=Math.sin(pos.yaw)
 let n=Math.max(1,Math.ceil(speed/.064))
 for(let j=0;j<n;j++)move((A*s+B*c)*speed/n,(-A*c+B*s)*speed/n)}
 else if(destination){
 let x=destination.x-pos.x,z=destination.z-pos.z,d=Math.hypot(x,z),old=[pos.x,pos.z]
 if(d<.05)destination=null
 else{move(x/d*Math.min(speed,d),z/d*Math.min(speed,d))
 if(Math.hypot(pos.x-old[0],pos.z-old[1])<.001)destination=null}
 }
 if(dirty){eye.position.set(pos.x,pos.foot+state.eye,pos.z);eye.rotation.set(pos.pitch,-pos.yaw,0,'YXZ');api.map(pos)}
 }
 let last=0
 function tick(t){
 requestAnimationFrame(tick)
 if(state.view==='plan')return
 if(walk)step(Math.min(.122,(t-last)/1000))
 last=t
 if(!dirty)return
 dirty=false
 const active=walk?eye:camera
 renderer.render(scene,active)
 ambient(scene,active,walk,state.lite)
 }
 requestAnimationFrame(tick)
 return {relight(){light();invalidate()},stick(x,z){stickX=x;stickZ=z;destination=null},refresh,fit,resize,goRoom,teleport,pos,remember,restore,fps,optics,locked,zoom(f){camera.position.sub(orbit.target).multiplyScalar(1/f).add(orbit.target);orbit.update();invalidate()},
 key(k,on){pressed[k]=on?1:0;destination=null},invalidate,rotate(a){camera.position.sub(orbit.target).applyAxisAngle(new T.Vector3(0,1,0),a).add(orbit.target);orbit.update();invalidate()}}
}
