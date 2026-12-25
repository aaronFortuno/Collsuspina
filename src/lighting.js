import * as T from 'three'
import {traceVolume} from './rays.js'

// Area of the solar disc in light space. Receiver/blocker separation sets
// the penumbra width. Use a fixed pattern so shadows stay on the surface.
const shadow=T.ShaderChunk.shadowmap_pars_fragment.replace(
 '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',
 `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
  if(softSun > 0.0){
   vec2 px=1.0/shadowMapSize, p=shadowCoord.xy;
   float gap=0., count=0.;
   vec2 k=vec2(0.,1.);
   for(int a=0;a<6;a++){
    float blocker=unpackRGBAToDepth(texture2D(shadowMap,p+k*px*float(a)*.87));
    float diff=shadowCoord.z-blocker;
    if(diff>0.){gap+=diff;count+=1.;}
    k=mat2(-.73737,.67549,-.67549,-.73737)*k;
   }
   float r=clamp(gap/max(1.,count)*47.8*softSun/17.,1.05*px.x,6.*px.x);
   float vis=0.;
   k=vec2(1.,0.);
   for(int a=0;a<16;a++){
    vec2 uv=p+k*r*sqrt((float(a)+.5)/16.);
    vis+=texture2DCompare(shadowMap,uv,shadowCoord.z);
    k=mat2(-.73737,.67549,-.67549,-.73737)*k;
   }
   return mix(1.,vis/16.,shadowIntensity);
  }
 `)
const fieldGLSL=`
 if(probeMix>0.){
  vec3 N=normalize(inverseTransformDirection(normal,viewMatrix));
  vec3 worldPos=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition;
  vec3 uvw=(worldPos+N*probeOffset-probeMin)*probeScale;
  vec4 a=texture(probeGI,uvw), b=texture(probeDirect,uvw);
  float quality=probeMix*smoothstep(.03,.46,a.w);
  vec3 field=a.xyz/max(.03,a.w);
  float ao=field.r;
  float day=clamp(.48+.42*ao+1.94*field.g,.44,1.52);
  vec3 tint=mix(vec3(.92,.836,.76),vec3(.99,1.,1.05),min(1.,field.g*7.));
  reflectedLight.indirectDiffuse*=mix(vec3(1.),day*tint,quality);
  reflectedLight.indirectSpecular*=mix(1.,clamp(day*.9,.4,1.1),quality);
  vec3 lightDir=(b.rgb-.50196)*2.;
  float lambert=max(0.,dot(N,lightDir));
  float power=b.a*2.125;
  vec3 fill=vec3(1.,.68,.385)*lampPower*power*power*(.115+.885*lambert);
  vec3 indirect=sunTint*(field.b*1.35+field.g*.12)*ao;
  reflectedLight.indirectDiffuse+=quality*material.diffuseColor*(indirect+fill);
 }
`
function volume(data,nx=1,ny=1,nz=1){
 let t=new T.Data3DTexture(new Uint8Array(data.buffer),nx,ny,nz)
 t.magFilter=t.minFilter=T.LinearFilter;t.format=T.RGBAFormat;t.needsUpdate=true
 return t
}
export function illumination(invalidate,status){
 const neutral=volume(new Uint8Array(4))
 const u={probeGI:{value:neutral},probeDirect:{value:neutral},probeMin:{value:new T.Vector3()},
 probeScale:{value:new T.Vector3()},probeOffset:{value:0},probeMix:{value:0},
 lampPower:{value:0},sunTint:{value:new T.Color()},softSun:{value:0}}
 let worker=null,requested='',ready='',on=false
 const compile=shader=>{
  Object.assign(shader.uniforms,u)
  shader.fragmentShader=`uniform highp sampler3D probeGI,probeDirect;
   uniform vec3 probeMin,probeScale,sunTint;
   uniform float probeMix,probeOffset,lampPower,softSun;
   `+shader.fragmentShader
    .replace('#include <shadowmap_pars_fragment>',shadow)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+fieldGLSL)
 }
 function update(tree,project,s,sun,lamps){
  on=s.view==='walk'
  u.probeMix.value=0
  u.softSun.value=s.lite?0:.0095
  u.lampPower.value=[.36,.18,.72,1.56][s.time]
  u.sunTint.value.copy(sun.color).multiplyScalar(sun.intensity*.85)
  tree.traverse(o=>{
   if(o.isMesh&&o.material.isMeshStandardMaterial){
    o.material.onBeforeCompile=compile
    o.material.customProgramCacheKey=()=> 'collsuspina-light-v2'
   }
  })
  if(!on){status('');return}
  const dir=sun.position.clone().sub(sun.target.position).normalize().toArray()
  const key=JSON.stringify([project.height,project.slab,project.levels,s.show,s.lite,dir])
  if(key!==requested){worker?.terminate();requested='';worker=null}
  if(ready===key){u.probeMix.value=1;status('ready');return}
  status('busy')
  if(requested===key)return
  const fail=()=>{
   worker?.terminate();worker=null;requested=''
   if(on)status('fallback')
  }
  try{
   let url=URL.createObjectURL(new Blob(['onmessage=e=>{let r=('+traceVolume.toString()+')(e.data);postMessage(r,[r.data.buffer,r.direct.buffer])}'],{type:'text/javascript'}))
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
   requested=key
   worker.onerror=e=>{if(e.currentTarget===worker)fail()}
   worker.onmessage=e=>{
    if(e.currentTarget!==worker)return
    const {nx,ny,nz,data,direct,step,origin}=e.data
    for(let i of [u.probeGI,u.probeDirect])if(i.value!==neutral)i.value.dispose()
    u.probeScale.value.set(1/(step*nx),1/(step*ny),1/(step*nz))
    u.probeOffset.value=step*.65
    u.probeMin.value.fromArray(origin)
    u.probeGI.value=volume(data,nx,ny,nz);u.probeDirect.value=volume(direct,nx,ny,nz)
    ready=key;requested='';worker.terminate();worker=null
    if(on){u.probeMix.value=1;status('ready');invalidate()}
   }
   const meshes=[]
   tree.updateMatrixWorld(true)
   tree.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.material.emissive?.getHex()>0)return
    const c=o.material.color
    meshes.push({a:o.geometry.attributes.position.array,y0:o.matrixWorld.elements[13],albedo:Math.round(25+(c.r+c.g+c.b)*65)})
   })
   const height=project.height[0]+project.slab+project.height[1]
   worker.postMessage({meshes,height,dir,lamps,lite:s.lite})
  }catch{fail()}
 }
 return {update}
}
