import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mat,texture,rand,reseed} from './materials.js'
import {rad,catalog} from './model.js'
export function group(p,x=0,y=0,z=0,a=0){
 let g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=-a;return g
}
export function mesh(p,geo,m,x=0,y=0,z=0,cast=true){
 const o=new T.Mesh(geo,m.isMaterial?m:mat(m));o.position.set(x,y,z);p.add(o);o.castShadow=cast&&!o.material.transparent;o.receiveShadow=!o.material.transparent;return o
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,12)
export function box(p,m,x,y,z,w,h,d,r=0){
 let o=mesh(p,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):cube,m,x,y,z)
 if(!r)o.scale.set(w,h,d);return o
}
export function ball(p,m,x,y,z,w,h=w,d=w){
 const o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o
}
export function cyl(p,m,x,y,z,r,h,bot=r,n=24){return mesh(p,new T.CylinderGeometry(r,bot,h,n),m,x,y,z)}
export function rod(p,m,a,b,r=.012){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),C=A.lerp(B,.5)
 const o=cyl(p,m,C.x,C.y,C.z,r,v.length(),r,10);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
const dark='#33342f',gold=mat('#b78847','iron'),iron=mat('#353832','iron'),white=mat('#faf9f2','',{roughness:.27}),raw=mat('#b08858','wood'),walnut=mat('#7d5439','wood'),glass=mat('#a6d9e3','glass')
const sky=mat('#a8b8b4','',{roughness:.09,metalness:.78})
const ao=new T.MeshBasicMaterial({map:texture('ao'),transparent:true,opacity:.91,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
export function contact(p,x,y,z,w,d,a=0,spread=.16){
 let o=mesh(p,new T.PlaneGeometry(w+spread*2,d+spread*2),ao,x,y,z,false);o.rotation.order='YXZ';o.rotation.set(-Math.PI/2,-a,0);return o
}
const colors=['#be895f','#e3dac7','#64776b','#e6bd77','#b45437','#314b4a','#f7f1e4']
function vase(p,x,y,z,size=.2){
 let g=group(p,x,y,z);g.scale.setScalar(size)
 cyl(g,'#d7c6a9',0,.35,0,.39,.33,.7);cyl(g,'#dfcfb3',0,.8,0,.17,.39,.21)
 cyl(g,'#57492f',0,.91,0,.145,.02)
 for(let i=0;i<8;i++){let x=(rand()-.5)*1.47,z=(rand()-.5)*1.4,h=1.5+rand()*.83
 rod(g,'#617340',[0,.85,0],[x,h,z],.017);ball(g,i%2?'#7b895b':'#4c6649',x,h,z,.14,.38,.07).rotation.z=-x}
}
function books(p,x,y,z){
 for(let i=0;i<3;i++){let g=group(p,x,y+i*.036+.018,z,i*.12);box(g,colors[i*2],0,0,0,.28,.036,.2,.004);box(g,'#eee2cb',0,0,.004,.279,.025,.201)}
}
export function furniture(root,f,H,mode){
 const {x,z,w,d,r,type:k,c}=f,h=['post','fire'].includes(k)?H:f.h
 reseed(Math.round(x*1e4)*9871+Math.round(z*1e4)*2791+k.charCodeAt(0))
 const p=group(root,x,f.y||0,z,r*rad),W=w/2,D=d/2,wood=mat(c,'wood'),linen=mat(c,'cloth')
 const b=(...a)=>box(p,...a),cy=(...a)=>cyl(p,...a),s=(...a)=>ball(p,...a)
 const lamp=mat('#ffecc4','',{emissive:0xffc276,emissiveIntensity:mode===3?1.5:.28})
 const four=(x,z,fn)=>{for(let a of [-1,1])for(let q of [-1,1])fn(x*a,z*q)}
 if(!['art','rug'].includes(k))contact(p,0,.021,0,w,d,0,.14)
 if(k==='post'){b(wood,0,h/2,0,w,h,d);b(walnut,0,.068,0,w+.03,.136,d+.03);b(walnut,0,h-.065,0,w+.04,.13,d+.04)}
 if(k==='rug'){b(mat(c,'rug'),0,h/2,0,w,h,d,.007)}
 if(['sofa','chair'].includes(k)){
 const n=k==='chair'?1:Math.max(2,Math.round(w/.89)),m=mat(new T.Color(c).multiplyScalar(.77).getHex(),'cloth')
 four(W-.1,D-.1,(x,z)=>cy(walnut,x,.072,z,.043,.144,.035))
 b(m,0,h*.29,0,w,.3*h,d,.075);b(m,0,.63*h,-D+.115,w,.68*h,.23,.095)
 for(let a of [-1,1])b(linen,a*(W-.095),.51*h,.035,.19,.52*h,d-.07,.084)
 const sw=(w-.36)/n
 for(let j=0;j<n;j++){let X=-W+.18+(j+.5)*sw;b(linen,X,.46*h,.087,sw-.013,.22*h,d-.195,.077)
 b(linen,X,.776*h,-D+.25,sw-.008,.55*h,.21,.091).rotation.x=-.14}
 for(let i=0;i<(n===1?1:3);i++){
 let o=b(mat(['#c5794c','#eee1c6','#667766'][i],'cloth'),n===1?-.06:[-W+.41,-W+.73,W-.43][i],.73*h,-.036+i*.022,.39,.39,.16,.077)
 o.rotation.set(-.31,i===2?-.22:.25,(i-1)*.24+.12)}
 }
 if(k==='bed'){
 b(walnut,0,h*.24,0,w,h*.24,d,.036);b(mat('#a3876c','cloth'),0,h*.55,-D+.063,w+.066,h*.96,.13,.06)
 b(mat('#fff9ec','cloth'),0,h*.43,.06,w-.02,h*.24,d-.13,.09)
 b(linen,0,h*.553,d*.15,w+.064,.157*h,d*.72,.069)
 b(mat('#faf3e6','cloth'),0,h*.635,-.167*d,w+.065,.083*h,d*.135,.038)
 b(mat('#ac7455','cloth'),0,h*.65,.337*d,w+.072,.063*h,d*.17,.023)
 let n=w>1.13?2:1
 for(let j=0;j<n;j++){let X=(j-(n-1)/2)*w/n
 b(mat('#fff9e9','cloth'),X,h*.645,-D+.383,w/n-.075,.193,.45,.089).rotation.x=.12
 b(linen,X,h*.731,-D+.492,w/n-.17,.135,.34,.06).rotation.x=.49}
 }
 if(['seat','desk','coffee','dining'].includes(k)){
 let seat=k==='seat',y=seat?h*.54:h,coffee=k==='coffee'
 four(W-(seat?.05:Math.min(.135,W*.5)),D-(seat?.05:.082),(x,z)=>{
 rod(p,seat||coffee?wood:iron,[x*1.05,.015,z*1.08],[x*.86,y-.04,z*.88],seat?.022:coffee?.035:.038)})
 if(coffee){let o=cy(wood,0,h-.036,0,W,.072);o.scale.z=d/w;books(p,-.13,h,0);if(w>.8)vase(p,.255,h,.02,.17)}
 else b(wood,0,y-.038,0,w,.076,d,.032)
 if(seat){
 b(mat('#b6a58c','cloth'),0,y+.016,.008,w-.04,.055,d-.053,.025)
 for(let a of [-1,1])rod(p,wood,[a*(W-.055),y-.07,-D+.06],[a*(W-.04),h-.025,-D+.01],.021)
 b(wood,0,h-.066,-D+.028,w,.144,.065,.028).rotation.x=-.1
 }
 if(k==='dining'){
 vase(p,0,h,0,.22)
 for(let a of [-1,1])for(let i of [-1,1]){let x=i*w*.255,z=a*d*.27;cy('#978367',x,h+.007,z,.162,.012);cy(white,x,h+.021,z,.125,.02,.095);cy('#eee6d4',x,h+.032,z,.096,.008)}
 }
 if(k==='desk'){
 b(iron,0,h+.16,-.145,.052,.32,.045);b(dark,0,h+.374,-.14,.68,.407,.05,.024);b('#384a52',0,h+.375,-.112,.64,.368,.012)
 b('#d5d3c9',0,h+.016,.12,.43,.032,.15,.01);books(p,-W+.24,h,0);vase(p,W-.19,h,-.1)
 }}
 if(k==='art'){
 b(walnut,0,1.58,0,w,h,d,.008);b('#fff7e8',0,1.58,D,w-.042,h-.042,.012);b(mat('#ffffff','art'),0,1.58,D+.01,w*.84,h*.8,.012)}
 if(k==='fire'){
 b(mat(c,'travertine'),0,h/2,-.042,w*.89,h,d-.086);b(mat('#655d54','stone'),0,.086,0,w+.16,.172,d+.13,.02)
 b(iron,0,.5,D-.02,w*.76,.618,.13,.025);b('#1d1b19',0,.49,D+.047,w*.69,.52,.014)
 for(let i=0;i<4;i++){let o=cy(walnut,(i-1.5)*.136,.281,D+.07,.056,.23);o.rotation.z=1.18}
 if(mode>1)for(let i=0;i<12;i++)s(mat('#ffad45','',{emissive:0xff5011,emissiveIntensity:2}),(rand()-.5)*w*.45,.37,D+.066,.029,.04+rand()*.176,.012)
 b(walnut,0,.994,.045,w+.035,.093,d+.14,.012);vase(p,-W+.225,1.04,D+.006,.22)}
 if(k==='plant'){
 const r=Math.min(w,d)*.33
 cy(mat('#c7a17c','stone'),0,h*.131,0,r,h*.262,r*.73);cy('#463425',0,h*.266,0,r*.92,.012)
 for(let j=0;j<28;j++){
 let a=j*2.39,l=.2+rand()*.7,z=Math.sin(a)*D*l,x=Math.cos(a)*W*l,y=h*(.96-.42*l+rand()*.118)
 rod(p,'#526035',[0,.22*h,0],[x*.73,y-h*.09,z*.73],.006)
 let leaf=s(mat([c,'#718348','#3d5a39','#93a05f'][j%4]),x,y,z,w*.095,h*.165,d*.029)
 leaf.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x,h*.17,z).normalize())
 }}
 if(k==='lamp'||k==='side'){
 let y=k==='lamp'?0:h,H=k==='lamp'?h:.4,R=k==='lamp'?.205:.12
 if(y){b(wood,0,y*.5,0,w,y,d,.022);b(walnut,0,y*.55,D,w-.042,.012,.01);cy(gold,0,y+.02,0,.098,.038)}
 cy(iron,0,y+.014,0,R*.8,.028);cy(gold,0,y+H*.47,0,.014,H*.9)
 cy(lamp,0,y+H-R*.64,0,R*.71,R*1.28,R)}
 if(['closet','shelf','media'].includes(k)){
 let H=k==='media'?.45:h
 b(wood,0,H/2,-D+.023,w,H,.046)
 for(let a of [-1,1])b(wood,a*(W-.022),H/2,0,.044,H,d)
 if(k==='shelf'){
 let n=Math.max(2,Math.floor(H/.35))
 for(let i=0;i<=n;i++){
 let y=.04+i*(H-.062)/n;b(wood,0,y,0,w,.04,d)
 if(i===n)break
 for(let x=-W+.084;x<W-.075;x+=.049){if(rand()<.037){x+=.08;continue}
 let r=(H-.062)/n*(.56+rand()*.27),z=.02+rand()*.03;b(colors[Math.floor(rand()*7)],x,y+r/2+.02,z,.046,r,d*.68)
 if(rand()>.26){b('#d9c3a0',x,y+r*.8,z+d*.34,.041,.005,.003);b('#c5b799',x,y+.063,z+d*.34,.041,.008,.003)}}
 }
 }else{
 b(iron,0,H*.5,0,w-.074,H-.03,d-.045)
 const n=Math.max(2,Math.round(w/.56));for(let j=0;j<n;j++){let x=-W+(j+.5)*w/n;b(wood,x,H*.51,0,w/n-.009,H*.98,d,.008)
 b(gold,x+w/n*.32,H*.52,D+.014,.013,.19,.023)}
 if(k==='media'){
 b(iron,0,.49,-.04,.53,.1,.104);b(dark,0,h*.69,-.042,w*.85,h*.57,.058,.022)
 b(mat('#171f24','',{roughness:.17,metalness:.54}),0,h*.69,-.01,w*.826,h*.543,.009)}
 }}
 if(k==='piano'){
 b(wood,0,h/2,-.1,w,h,d-.2);b(wood,0,h*.61,0,w,.105,d)
 for(let x of [-W+.048,W-.048])b(wood,x,h*.3,D-.067,.076,h*.6,.083)
 for(let i=0;i<52;i++){let x=(i-25.5)*w/54;b(white,x,h*.674,D-.1,w/54-.002,.029,.199);if(![2,6].includes(i%7))b(dark,x+w/108,h*.7,D-.127,.014,.032,.136)}
 b(wood,0,h,0,w+.02,.048,d-.16);b(walnut,0,h*.74,.08,w*.59,.033,.12)}

 if(['counter','sink','hob','vanity','wash','fridge'].includes(k)){
 let cold=k==='fridge',wash=k==='wash',bath=k==='vanity'
 let M=cold?mat(c,'',{metalness:.43,roughness:.37}):bath?wood:mat(c,'plaster',{roughness:.52})
 b(dark,0,.063,0,w-.032,.126,d-.084);b(M,0,h*.53,-.006,w-.012,h*.928,d-.02,.012)
 if(cold){
 b(iron,0,h*.355,D-.015,w,.016,.018);b(iron,-W+.06,h*.59,D+.015,.026,.64,.027)
 }else if(wash){
 let o=cy(iron,0,h*.45,D,.218,.048);o.rotation.x=Math.PI/2;cy(sky,0,h*.45,D+.03,.17,.03).rotation.x=Math.PI/2;b(dark,0,h*.86,D,.26,.056,.025)
 }else{
 b(mat('#f8f2e7','stone'),0,h-.028,0,w,.056,d+.032,.011)
 b('#555248',0,h*.48,D-.022,w-.018,h*.89,.024)
 for(let a of [-1,1]){b(M,a*(W*.495),h*.507,D-.007,W-.012,h*.833,.026,.006);b(gold,a*.079,h*.8,D+.017,.114,.014,.026)}
 if(k==='hob'){
 b(dark,0,h+.009,0,w*.85,.023,d*.82,.011);four(w*.19,d*.19,(x,z)=>{
 cy('#656861',x,h+.022,z,.104,.007);cy('#292a28',x,h+.026,z,.099,.009)})
 b(iron,0,.519,D+.018,w*.9,.558,.034);b('#1a2225',0,.482,D+.037,w*.8,.356,.025)
 b('#aba9a2',0,.69,D+.065,w*.8,.032,.04)
 b(mat('#d1cdc2','tile'),0,1.33,-D+.016,w+.018,.844,.017);b(iron,0,1.76,-.063,w,.086,d*.83);b(iron,0,2.2,-.146,.325,.85,.27)
 }
 if(k==='sink'||bath){
 let n=(bath?w>1.3:w>.82)?2:1
 for(let j=0;j<n;j++){
 let x=(j-(n-1)/2)*w/n
 if(bath){
 s(white,x,h+.048,.033,.216,.103,.17);s('#d7dcda',x,h+.12,.033,.173,.038,.14)
 cy(sky,x,h+.753,-D+.015,Math.min(.33,W*.79),.034).rotation.x=Math.PI/2
 }else{b(sky,x,h+.003,.041,W*.78,.026,d*.63,.012);b('#586367',x,h+.016,.041,W*.69,.012,d*.56,.006)}
 if(!bath&&j)continue
 let X=bath?x:0
 cy(gold,X,h+.141,-D+.078,.019,.283);rod(p,gold,[X,h+.28,-D+.078],[X,h+.28,0],.017)
 }
 }
 }}
 if(k==='toilet'){
 b(white,0,h*.49,-D+.09,w,h*.98,.18,.066);s(white,0,.282,.076,W,.194,d*.386);cy(white,0,.175,0,.163,.34,.125)
 s(white,0,.443,.068,W,.044,d*.383);b(sky,0,h,-D+.084,.105,.01,.049)}
 if(k==='shower'){
 b(white,0,.036,0,w,.072,d,.03)
 b(glass,0,h/2,-D,w,h,.018);b(glass,-W,h/2,0,.018,h,d);b(glass,W,h/2,0,.018,h,d)
 for(let l of [-1,1]){cy(iron,l*W,h/2,D,.014,h);b(iron,l*W,h,0,.024,.024,d)}
 b(iron,0,h,D,w,.022,.022);cy(iron,0,h*.69,-D+.056,.015,h*.62);b(iron,0,h,-D+.173,.032,.032,.26)
 cy(iron,0,h-.049,-D+.27,.124,.038);b(iron,0,1,-D+.071,.25,.055,.064)}
 return p
}
export function pendant(p,x,z,H,mode,s=.22){
 const lamp=mat('#ffdf9a','',{emissive:0xffcf84,emissiveIntensity:mode===3?2:.55})
 cyl(p,iron,x,H-.027,z,.092,.054)
 cyl(p,iron,x,H-.35,z,.006,.69)
 cyl(p,mat('#86603d','wood'),x,H-.712,z,s*.34,s*.93,s);cyl(p,lamp,x,H-.712-s*.467,z,s*.97,.012)
 ball(p,lamp,x,H-.77,z,s*.31)
}
