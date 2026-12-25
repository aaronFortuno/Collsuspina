import {initial} from './model.js'
const base=initial()
const photos=__PRIVATE__?[require('./ref0.jpg'),require('./ref1.jpg')]:null
import {angle,length,at,local,limit,round,rad,rooms,footprint,hole,catalog,object,tiles} from './model.js'
const ink='#29423e',accent='#bc522f',paper='#fffefa'
export const fmt=(v,n=2)=>Number(v).toFixed(n).replace('.',',')
const tr=(x,y,r=0)=>'translate('+x+' '+y+') rotate('+r+')'
const rect=(x,y,w,d,c='none',s='none',r=0,t=.016)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+d+'" rx="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+t+'"/>'
const line=(x,y,X,Y,s=ink,t=.017,dash='')=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" fill="none" stroke="'+s+'" stroke-width="'+t+'" stroke-dasharray="'+dash+'"/>'
const txt=(x,y,label,size=.15,color=ink)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="middle" font-family="Segoe UI, sans-serif" font-weight="600">'+label+'</text>'
function symbol(f,selected,mini){
 const {w,d,r,c,x,z,type:k}=f,W=w/2,D=d/2,s=selected?accent:'#6d756c'
 let u='<g transform="'+tr(x,z,r)+'" style="cursor:move" opacity="'+(selected?1:.93)+'">'
 const R=(x,y,a,b,r=.028,C=c)=>rect(x,y,a,b,C,s,r,.014)
 let circle=(x,y,a,b=a,C=paper)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+C+'" stroke="'+s+'" stroke-width=".014"/>'
 if(k==='plant'){for(let i=0;i<7;i++)u+='<g transform="rotate('+i*51.42+')">'+circle(0,D*.45,W*.35,D*.53,'#94ac87')+'</g>';u+=circle(0,0,W*.26,W*.26,'#67805f')}
 else if(k==='coffee')u+=circle(0,0,W,D,c)
 else{
 u+=R(-W,-D,w,d,k==='rug'?0:k==='sofa'||k==='chair'?.1:.027)
 if(!mini){
 if(k==='rug')u+=rect(-W+.06,-D+.06,w-.12,d-.12,'none',s,.008,.01)
 if(k==='dining')for(let a of [-1,1])for(let q of [-1,1])u+=circle(a*W*.55,q*D*.51,.111)
 if(k==='bed'){u+=R(-W+.04,-D+.06,w-.08,d*.905,.06,paper)+R(-W,-D+.32*d,w,d*.68,.03)+R(-W,-D+.34*d,w,d*.084,.02,'#efe6d4');for(let i=0;i<(w>1.16?2:1);i++)u+=R(-W+.08+(i*W),-D+.12,(w>1.16?W:w)-.16,d*.173,.055,paper)}
 if(k==='sofa'||k==='chair'){
 const n=k==='chair'?1:Math.round(w/.85)||1
 for(let j=0;j<n;j++)u+=R(-W+.15+(w-.3)*j/n,-D+.16,(w-.3)/n,d-.17,.073,'#eae5da')
 u+=R(-W,-D,w,.205,.068)}
 if(k==='seat')u+=R(-W,-D,w,.067)
 if(k==='shower'||k==='post')u+=line(-W,-D,W,D,s)+line(W,-D,-W,D,s)
 if(k==='toilet')u+=circle(0,.039,W*.85,D*.73)
 if(k==='vanity'||k==='sink')for(let a of w>1.24||k==='sink'?[-.5,.5]:[0])u+=circle(a*W,0,Math.min(W*.389,.21),D*.64)
 if(k==='hob')for(let a of [-1,1])for(let q of [-1,1])u+=circle(a*.134,q*.133,.091,.091,'#424e49')
 if(k==='closet'||k==='shelf')for(let a=-W+.5;a<W;a+=.5)u+=line(a,-D,a,D,s)
 }}
 if(selected)u+=rect(-W-.036,-D-.036,w+.072,d+.072,'none',accent,.04,.034)
 return u+'</g>'
}
function dimension(x,y,X,Y,z,text,size=.151){
 let a=Math.atan2(Y-y,X-x),w=Math.hypot(X-x,Y-y),s='#526e69'
 return '<g transform="'+tr(x,y,a/rad)+'" pointer-events="none">'+line(0,z,w,z,s,.012)+[0,w].map(t=>line(t,z-.077,t,z+.077,s)+line(t-.051,z+.051,t+.051,z-.051,s)).join('')+txt(w/2,z-.082,text||fmt(w)+' m',size,s)+'</g>'
}
function structure(P,state,small=false){
 const index=state.level,F=P.levels[index],pick=small?null:state.pick,ref=state.ref&&!small
 let u='<polygon points="'+footprint.map(v=>v.join(',')).join(' ')+'" fill="'+paper+'"/>'
 for(let [x,z,X,Z] of tiles[index])u+=rect(x,z,X-x,Z-z,'#ebece6')
 if(ref&&!photos)u+='<g pointer-events="none" opacity="'+state.opacity+'">'+structure(base,{...state,ref:false,labels:false,dims:false,grid:false,pick:null},true).replace(/data-[wfop]="/g,'data-base="')+'</g>'
 if(ref&&photos)u+='<image x="-.42" y="-.426" width="7.99" height="10.54" preserveAspectRatio="none" href="'+photos[index]+'" opacity="'+state.opacity+'"/>'
 u+='<g opacity="'+(ref?.52:1)+'">'
 if(index)u+=rect(5.31,7.8,2.14,2.19,'none',ink,0,.048)
 u+=rect(0,3.06,index?2.94:3.8,.9,'#e4d8c6',ink)+rect(0,3.96,.9,.85,'#e4d8c6',ink)
 for(let j=0;j<(index?7:10);j++)u+=line(.9+j*.29,3.06,.9+j*.29,3.96)
 for(let j=1;j<=3;j++)u+=line(0,3.96+j*.283,.9,3.96+j*.283)
 u+=line(0,3.06,.9,3.96)+line(.45,3.55,index?2.7:3.53,3.55)+line(.45,3.55,.45,4.59)+line(.34,4.43,.45,4.59)+line(.56,4.43,.45,4.59)
 if(state.show)for(let f of F.furniture.slice().sort((a,b)=>(a.type==='rug'?-1:0)-(b.type==='rug'?-1:0)))u+='<g data-f="'+F.furniture.indexOf(f)+'">'+symbol(f,pick===f,small)+'</g>'
 for(let [i,w] of F.walls.entries()){
 const L=length(w),t=w.th,A=angle(w)/rad
 u+='<g transform="'+tr(w.x,w.z,A)+'" data-w="'+i+'" style="cursor:move">'+rect(-t/2,-t/2,L+t,t,pick===w?accent:ink)+rect(0,-Math.max(t,.155)/2,L,Math.max(t,.155),'transparent')
 for(let [j,o] of w.ops.entries()){
 let a=o.s-o.w/2,b=o.s+o.w/2,s=pick===o?accent:ink
 u+='<g data-o="'+j+'">'+rect(a,-t/2-.008,o.w,t+.016,pick===o?'#ffd0b6':paper)
 if(o.type==='window')u+=rect(a,-t/2,o.w,t,'#c8dfe2',s,0,.023)+line(a,-.032,b,-.032,s)+line(a,.032,b,.032,s)+line(o.s,-t/2,o.s,t/2,s)
 else{let y=o.w*o.flip,hinge=o.end?b:a,tip=o.end?a:b
 u+=line(hinge,0,hinge,y,s,.033)+'<path d="M'+tip+' 0 A'+o.w+' '+o.w+' 0 0 '+((y>0)!==!!o.end?1:0)+' '+hinge+' '+y+'" fill="none" stroke="'+s+'" stroke-width=".014"/>'}
 u+=rect(a,-Math.max(.26,t)/2,o.w,Math.max(.26,t),'transparent')+'</g>'
 }
 u+='</g>'
 }
 u+='</g>'
 if(!small){
 if(state.grid)u+=rect(-40,-40,80,80,'url(#squares)').replace('<rect','<rect pointer-events="none"')
 if(state.labels&&!ref)for(let [name,a,x,y] of rooms[index]){
 let w=Math.max(name.length*.098+.21,.96)
 u+='<g pointer-events="none" opacity=".92">'+rect(x-w/2,y-.24,w,.456,'#ffffffed','none',.068)+txt(x,y-.05,name,.165)+txt(x,y+.13,fmt(a)+' m²',.136,'#526760')+'</g>'}
 if(state.dims){
 u+=dimension(-.3,-.3,7.45,-.3,-.3)+dimension(-.3,9.99,-.3,-.3,-.33)+dimension(-.3,9.99,5.31,9.99,.41)+dimension(5.31,7.8,7.45,7.8,index?2.6:.38)
 }
 if(pick&&pick.ops){
 let w=pick
 u+=dimension(w.x,w.z,w.X,w.Z,-.37)
 for(let j of [0,1])u+='<circle data-end="'+j+'" cx="'+(j?w.X:w.x)+'" cy="'+(j?w.Z:w.z)+'" r=".102" fill="white" stroke="'+accent+'" stroke-width=".042" style="cursor:crosshair"/>'
 }
 }
 return u
}
export function mini(svg,project,state,pos){
 if(svg.dataset.index!==String(state.level)){
 svg.dataset.index=state.level;svg.setAttribute('viewBox','-.6 -.6 8.36 10.95')
 svg.innerHTML=structure(project,state,true)+'<g id="mark"><path d="M0 0L-.62 -1.26L.62 -1.26Z" fill="#ec763d8a"/><circle r=".23" fill="#cc5e29" stroke="white" stroke-width=".078"/></g>'
 }
 const marker=svg.querySelector('#mark'),w=1.20*18/state.lens
 marker.setAttribute('transform',tr(pos.x,pos.z,pos.yaw/rad));marker.querySelector('path').setAttribute('d','M0 0 L'+(-w)+' -1.20 L'+w+' -1.20 Z')
}

export function parent(F,o){return F.walls.find(w=>w.ops.includes(o))}
export function fits(w,o){
 return o.s>=o.w/2-.0001&&o.s<=length(w)-o.w/2+.0001&&!w.ops.some(p=>o!==p&&Math.abs(o.s-p.s)<(o.w+p.w)/2+.02)
}
export function editor(svg,api){
 const {state:s,get,notify,side,commit}=api,F=()=>get().levels[s.level]
 let cx=3.575,cy=4.845,scale=1,unit=1,drag,measure
 function draw(){
 if(s.view!=='plan'||!svg.clientWidth)return
 let W=svg.clientWidth,H=svg.clientHeight
 unit=Math.min((W-(W>530?128:26))/9.52,(H-(H>550?135:96))/11.59)*scale
 svg.setAttribute('viewBox',[cx-W/unit/2-(W>530?.26:0),cy-H/unit/2,W/unit,H/unit].join(' '))
 svg.style.cursor=s.tool==='select'?'default':s.tool==='pan'?'grab':'crosshair'
 svg.innerHTML='<defs><pattern id="squares" patternUnits="userSpaceOnUse" width="1" height="1">'+[0,.25,.5,.75].map(x=>line(x,0,x,1,'#789b9a',x?.003:.013)+line(0,x,1,x,'#789b9a',x?.003:.013)).join('')+'</pattern></defs>'+rect(-40,-40,80,80,'#f3f6f5')+structure(get(),s)+(measure||'')
 }
 function fit(){cx=3.575;cy=4.845;scale=1;measure='';draw()}
 function point(e){let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [p.x,p.y]}
 const snap=(v,e)=>round(Math.round(v/(e.altKey?.01:s.snap))*(e.altKey?.01:s.snap))
 function zoom(f,e){
 let p=e?point(e):null
 scale=limit(scale*f,.42,8);draw()
 if(p){let a=point(e);cx+=p[0]-a[0];cy+=p[1]-a[1];draw()}}
 svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.13:1/1.13,e)},{passive:false})
 const pick=o=>{api.hideToast();s.pick=o;s.tool='select';s.drawer=false;side();draw()}
 function addDoor(x,z){
 let w=F().walls.map(w=>{let [u,v]=local(w,x,z);return [w,Math.hypot(u-limit(u,0,length(w)),v)]}).sort((a,b)=>a[1]-b[1])[0]
 if(!w||w[1]>.33)return notify('Clica la paret on vols crear l’obertura.')
 w=w[0];let door=s.tool==='door',width=Math.min(door?.85:1.2,round(length(w)-.06))
 let o={type:s.tool,s:round(limit(local(w,x,z)[0],width/2+.02,length(w)-width/2-.02)),w:width,sill:door?0:.85,h:door?2.1:1.32,flip:1}
 if(width<.28||!fits(w,o))return notify('No hi ha prou espai lliure en aquest punt.')
 w.ops.push(o);pick(o);commit()
 }
 svg.addEventListener('pointerdown',e=>{
 if(e.button===2)return
 let [x,z]=point(e),t=e.target,A=t.closest('[data-w]'),B=t.closest('[data-f]'),C=t.closest('[data-o]'),w=A?F().walls[+A.dataset.w]:null
 let o=t.hasAttribute('data-end')?s.pick:C?w.ops[+C.dataset.o]:w|| (B?F().furniture[+B.dataset.f]:null)
 let tool=e.button===1?'pan':s.tool
 measure=''
 if(tool==='door'||tool==='window')return addDoor(x,z)
 if(tool==='walk')return api.visit(x,z)
 if(catalog[tool]){let f=object(tool,snap(x,e),snap(z,e));F().furniture.push(f);s.show=true;pick(f);commit();return}
 svg.setPointerCapture(e.pointerId)
 drag={x,z,u:e.clientX,v:e.clientY,cx,cy,tool,o,wall:w,was:structuredClone(o),end:t.getAttribute('data-end')}
 if(tool==='select'){if(!o)drag.tool='pan';pick(o)}
 if(tool==='wall'||tool==='measure'){drag.x=snap(x,e);drag.z=snap(z,e)}
 })
 svg.addEventListener('pointermove',e=>{
 if(!drag)return
 const d=drag,dx=e.clientX-d.u,dz=e.clientY-d.v
 if(Math.hypot(dx,dz)<3&&!d.moved)return
 d.moved=true
 const [x,z]=point(e),o=d.o,b=d.was
 if(d.tool==='pan'){cx=d.cx-dx/unit;cy=d.cy-dz/unit}
 else if(d.tool==='wall'||d.tool==='measure'){
 let X=snap(x,e),Z=snap(z,e)
 if(e.shiftKey||d.tool==='wall'&&!e.altKey){
 if(Math.abs(x-d.x)>Math.abs(z-d.z))Z=d.z;else X=d.x}
 d.newWall={x:d.x,z:d.z,X,Z,th:.1,ops:[],ext:false}
 measure=line(d.x,d.z,X,Z,accent,d.tool==='wall'?.1:.035)+dimension(d.x,d.z,X,Z,-.18)
 }
 else if(o){
 if(o.type==='door'||o.type==='window'){
 let w=d.wall,last=o.s;o.s=round(limit(snap(local(w,x,z)[0],e),o.w/2,length(w)-o.w/2));if(!fits(w,o))o.s=last
 }else if(o.ops&&d.end!==null){
 let X=d.end==='1'?'X':'x',Z=d.end==='1'?'Z':'z',a=o[X],l=o[Z]
 o[X]=snap(x,e);o[Z]=snap(z,e)
 if(length(o)<.18||o.ops.some(p=>!fits(o,p))){o[X]=a;o[Z]=l}
 }else{
 let ux=snap(x-d.x,e),uz=snap(z-d.z,e)
 o.x=round(b.x+ux);o.z=round(b.z+uz);if(o.ops){o.X=round(b.X+ux);o.Z=round(b.Z+uz)}
 }
 }
 draw()
 })
 function end(){
 if(!drag)return
 const d=drag;drag=null
 if(d.tool==='wall'){
 measure=''
 if(d.newWall&&length(d.newWall)>.18){F().walls.push(d.newWall);pick(d.newWall);commit()}
 else{draw();notify('Arrossega des de l’inici fins al final de l’envà.')}
 }else if(d.tool==='select'&&d.moved){commit();side();draw()}
 }
 svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)
 function exportSVG(){
 let x=structure(get(),{...s,pick:null,ref:false,grid:false,dims:true})
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1320" viewBox="-1.05 -1.02 9.25 11.96"><rect x="-2" y="-2" width="13" height="16" fill="white"/>'+x+'</svg>'
 }
 return {draw,fit,zoom,pick,exportSVG,clear(){drag=null;measure=''}}
}
