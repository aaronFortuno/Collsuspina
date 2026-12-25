// This function is serialised into a local worker, including for file:// copies.
// Rays traverse a voxelisation of the rendered triangles, not the camera depth
// buffer. Closed rooms, stairs and furniture outside the image still cast shade.
export function traceVolume({meshes,lamps,dir,height,lite}){
 const step=lite?.18:.135,h=step/3
 const nx=Math.ceil(8.55/step),ny=Math.ceil((height+.72)/step),nz=Math.ceil(11.04/step)
 const W=3*nx,H=3*ny,D=3*nz,S=W*H
 const origin=[-.66,-.32,-.62],solid=new Uint8Array(S*D)
 const {ceil,abs,max,min,sqrt,floor,sin,cos}=Math
 // Subdivide each triangle along scanlines with subvoxel spacing.
 for(const {a,y0,albedo} of meshes){
  for(let t=0;t<a.length;t+=9){
   let x=(a[t]-origin[0])/h,y=(a[t+1]+y0-origin[1])/h,z=(a[t+2]-origin[2])/h
   const u=(a[t+3]-a[t])/h,v=(a[t+4]-a[t+1])/h,w=(a[t+5]-a[t+2])/h
   const U=(a[t+6]-a[t])/h,V=(a[t+7]-a[t+1])/h,F=(a[t+8]-a[t+2])/h
   const n=max(1,ceil(1.7*max(abs(u),abs(v),abs(w),abs(U),abs(V),abs(F))))
   const m=1.7*max(abs(u-U),abs(v-V),abs(w-F))
   for(let j=0;j<=n;j++){
    const r=j/n,l=max(1,ceil(r*m)),s=r/l
    let px=x+U*r,py=y+V*r,pz=z+F*r
    for(let i=0;i<=l;i++,px+=(u-U)*s,py+=(v-V)*s,pz+=(w-F)*s){
     if(px>=0&&py>=0&&pz>=0&&px<W&&py<H&&pz<D)solid[floor(px)+W*floor(py)+S*floor(pz)]=albedo
    }
   }
  }
 }
 // Amanatides & Woo traversal. The previous free cell allows a second ray
 // towards the sun without self-intersection at the diffuse bounce.
 let hx,hy,hz,dist,cosine
 function cast(x,y,z,dx,dy,dz,limit){
  let a=abs(1/dx),b=abs(1/dy),c=abs(1/dz),tx=a*.5,ty=b*.5,tz=c*.5
  const i=dx<0?-1:1,j=dy<0?-1:1,k=dz<0?-1:1
  let q=x+y*W+z*S
  for(;;){
   if(tx<ty&&tx<tz){
    if(tx>=limit)return 0
    dist=tx;tx+=a;x+=i;q+=i
    if(x<0||x>=W)return 0
    if(solid[q]){hx=x-i;hy=y;hz=z;cosine=-i*dir[0];return solid[q]}
   }else if(ty<tz){
    if(ty>=limit)return 0
    dist=ty;ty+=b;y+=j;q+=W*j
    if(y<0||y>=H)return 0
    if(solid[q]){hx=x;hy=y-j;hz=z;cosine=-j*dir[1];return solid[q]}
   }else{
    if(tz>=limit)return 0
    dist=tz;tz+=c;z+=k;q+=S*k
    if(z<0||z>=D)return 0
    if(solid[q]){hx=x;hy=y;hz=z-k;cosine=-k*dir[2];return solid[q]}
   }
  }
 }
 const count=lite?16:32,dirs=[]
 for(let i=0;i<count;i++){
  const y=2*(i+.5)/count-1,r=sqrt(1-y*y)
  dirs.push([cos(i*2.399963)*r,y,sin(i*2.399963)*r])
 }
 const samples=lite?1:3,data=new Uint8ClampedArray(nx*ny*nz*4),direct=new Uint8ClampedArray(data.length)
 let ptr=0
 for(let z=1;z<D;z+=3)for(let y=1;y<H;y+=3)for(let x=1;x<W;x+=3,ptr+=4){
  if(solid[x+W*y+S*z])continue
  let ambient=0,sky=0,bounce=0
  for(let i=0;i<count;i++){
   const [u,v,w]=dirs[i],reflect=cast(x,y,z,u,v,w,1e4)
   if(!reflect){sky+=v<0?.35:1;ambient++;continue}
   const d=dist*h,light=cosine
   ambient+=min(1,d*1.52)
   if(light>.02&&d<4.2&&!cast(hx,hy,hz,dir[0],dir[1],dir[2],1e4))
    bounce+=light*(reflect/255)/(1+d*.35)
  }
  let px=origin[0]+(x+.5)*h,py=origin[1]+(y+.5)*h,pz=origin[2]+(z+.5)*h
  let energy=0,ax=0,ay=0,az=0
  for(let l of lamps){
   const u=l[0]-px,v=l[1]-py,w=l[2]-pz,m2=u*u+v*v+w*w
   if(m2>16||abs(v)>3.4)continue
   const d=max(.001,sqrt(m2))
   let visible=0
   for(let j=0;j<samples;j++){
    const du=u+(j===0?0:j===1?.087:-.087),dw=w+(j===0?0:j===1?-.056:.056)
    if(!cast(x,y,z,du,v,dw,(1-.082/d)/h))visible++
   }
   const power=visible/samples*l[3]*(1-m2/16)**2/(m2+.32)
   energy+=power;ax+=power*u/d;ay+=power*v/d;az+=power*w/d
  }
  data[ptr]=255*ambient/count;data[ptr+1]=255*sky/count;data[ptr+2]=255*bounce/count;data[ptr+3]=255
  const k=127/max(.0001,energy)
  direct[ptr]=128+ax*k;direct[ptr+1]=128+ay*k;direct[ptr+2]=128+az*k;direct[ptr+3]=120*sqrt(energy)
 }
 return {data,direct,nx,ny,nz,origin,step}
}
