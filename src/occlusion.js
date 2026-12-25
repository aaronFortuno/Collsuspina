import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Stable, view-local contact detail, including during drag, orbit and walking.
// Keep the original anti-aliased colour buffer. Filter occlusion across the
// surface only, using view depth to reject silhouettes and empty background.
export function ambientPass(renderer){
 const depth=new T.DepthTexture(2,2,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(2,2,{depthTexture:depth})
 const traced=new T.WebGLRenderTarget(2,2,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const material=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
 const uniforms={depth:{value:depth},trace:{value:traced.texture},clip:{value:new T.Vector2()},inv:{value:new T.Vector2()},pixel:{value:new T.Vector2()},radius:{value:.55}}
 const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const shared=`
 varying vec2 v;
 uniform sampler2D depth;
 uniform vec2 clip,inv,pixel;
 uniform float radius;
 float zAt(vec2 uv){
  float t=texture2D(depth,uv).r;
  return clip.x*clip.y/(clip.y-t*(clip.y-clip.x));
 }
 vec3 pos(vec2 uv){
  return vec3((uv*2.-1.)*inv,-1.)*zAt(uv);
 }`
 const estimate=new FullScreenQuad(new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,vertexShader,
  fragmentShader:shared+`
  void main(){
   vec3 P=pos(v);
   if(P.z< -80.){gl_FragColor=vec4(0.);return;}
   vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
   vec3 R=pos(v+dx)-P,L=P-pos(v-dx),U=pos(v+dy)-P,D=P-pos(v-dy);
   vec3 N=normalize(cross(abs(R.z)<abs(L.z)?R:L,abs(U.z)<abs(D.z)?U:D));
   vec2 off=radius/(-2.*P.z*inv);
   float phase=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.283185;
   vec2 dir=vec2(cos(phase),sin(phase));
   float ao=0.;
   const int K=14;
   for(int k=0;k<K;k++){
    float r=(float(k)+.4)/float(K);
    vec2 uv=v+off*dir*(.03+r*r*.96);
    if(all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))){
     vec3 B=pos(uv)-P;
     float d=length(B);
     float e=max(0.,(dot(N,B)-.002)/max(.002,d)-.065);
     ao+=e*max(0.,1.-d/radius);
    }
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   gl_FragColor=vec4(min(.58,ao*(2.25/float(K))),0.,0.,1.);
  }`
 }))
 const composite=new FullScreenQuad(new T.ShaderMaterial({
  vertexShader,uniforms,depthTest:false,depthWrite:false,transparent:true,
  fragmentShader:shared+`
   uniform sampler2D trace;
   void main(){
    float z=zAt(v);
    if(z>80.)discard;
    vec2 f=v/pixel-.5;
    vec2 start=(floor(f+.5)+.5)*pixel;
    float sum=0.,w=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec2 q=start+pixel*vec2(float(x),float(y));
     vec2 d=(v-q)/pixel;
     float dz=(zAt(q)-z)/(.018+.009*z);
     float t=1./(1.+1.4*dot(d,d)+dz*dz);
     sum+=texture2D(trace,q).r*t;w+=t;
    }
    gl_FragColor=vec4(.062,.044,.025,min(.49,sum/w));
   }`
 }))
 const size=new T.Vector2()
 return function(scene,camera,walk,light){
  renderer.getDrawingBufferSize(size)
  const k=Math.min(1,(light?700:1220)/size.x,(light?500:900)/size.y)
  const w=Math.max(1,Math.round(size.x*k)),h=Math.max(1,Math.round(size.y*k))
  target.setSize(w,h);traced.setSize(w,h)
  uniforms.clip.value.set(camera.near,camera.far)
  uniforms.inv.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
  uniforms.pixel.value.set(1/w,1/h);uniforms.radius.value=walk?.5:.78
  let hide=[],bg=scene.background
  scene.traverse(o=>{if(o.isMesh&&o.visible&&o.material.transparent){hide.push(o);o.visible=false}})
  scene.background=null;scene.overrideMaterial=material
  try{
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   renderer.setRenderTarget(traced);estimate.render(renderer)
   renderer.setRenderTarget(null);renderer.autoClear=false;composite.render(renderer)
  }finally{
   renderer.setRenderTarget(null);scene.overrideMaterial=null;scene.background=bg;renderer.autoClear=true
   for(let o of hide)o.visible=true
  }
 }
}
