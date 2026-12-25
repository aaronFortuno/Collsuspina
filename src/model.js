export const levels=['Planta principal','Altell']
export const catalog={
 sofa:['Sofà',2.45,.95,.89,'#d6c6ab','sofa'],chair:['Butaca',.84,.85,.85,'#899482','sofa'],coffee:['Taula de centre',1.12,.62,.4,'#a87950','table'],
 dining:['Taula de menjador',1.8,.88,.76,'#be9063','table'],seat:['Cadira',.46,.49,.82,'#a47950','seat'],rug:['Catifa',2.85,2,.014,'#dfd0b8','rug'],plant:['Planta',.62,.62,1.3,'#577450','leaf'],lamp:['Llum de peu',.43,.43,1.53,'#e4d7b6','lamp'],fire:['Llar de foc',1.22,.55,2.6,'#ad9e89','fire'],media:['Moble amb TV',1.68,.37,1.42,'#966944','tv'],
 bed:['Llit',1.6,2.03,1.02,'#b3b6a4','bed'],side:['Tauleta',.44,.4,.48,'#b5895f','box'],closet:['Armari',1.8,.58,2.15,'#c7ab87','closet'],shelf:['Llibreria',1.34,.33,1.97,'#ae8662','closet'],desk:['Escriptori',1.6,.68,.77,'#c29a6d','desk'],piano:['Piano',1.43,.6,1.18,'#3b3730','piano'],art:['Quadre',1.08,.04,.8,'#a96243','art'],
 counter:['Taulell',1,.62,.91,'#879080','kitchen'],sink:['Aigüera',1,.62,.91,'#879080','kitchen'],hob:['Fogons i forn',.8,.62,.91,'#879080','kitchen'],fridge:['Nevera',.67,.66,2.06,'#bcbdb6','fridge'],wash:['Rentadora',.61,.62,.87,'#e4e6e5','wash'],
 vanity:['Lavabo',1.15,.49,.86,'#ac815c','bath'],toilet:['Vàter',.42,.68,.81,'#f8f6f1','bath'],shower:['Dutxa',1,.95,2.06,'#d6d6c9','bath'],post:['Pilar',.34,.34,2.6,'#aa8b66','post']}
export const rooms=[
 [['Saló',17.38,2.38,7.53,4.42,6.42,1.95,8.48,'sofa'],['Menjador',7.81,1.95,5.25,.84,6.12,2.65,4.55,'table'],['Cuina',9.60,5.92,5.85,4.31,6.25,6.64,5.24,'kitchen'],['Habitació',9.95,1.6,1.63,2.62,2.63,1.15,.85,'bed'],['Bany',5.05,5.91,1.36,5.04,1.86,6.1,.38,'bath'],['Rebost',2.82,5.9,2.82,6.1,3.18,5.32,2.32,'closet'],['Màquines',2.62,3.79,.9,4.42,1.16,3.1,.48,'wash']],
 [['Sala i estudi',16.53,2.48,1.86,4.58,2.9,1.48,1.2,'desk'],['Sala polivalent',13.5,2.03,6.13,3.43,4.55,1.28,6.63,'sofa'],['Dormitori',12.76,5.56,5.78,6.76,4.14,4.61,5.86,'bed'],['Vestidor',10.7,2.43,8.54,4.56,8.15,1.23,8.85,'closet'],['Bany',6.5,6.34,1.87,6.85,3.16,5.65,1.23,'bath'],['Balcó',4.62,6.29,8.91,6.84,8.32,5.45,9.3,'sun']]]
export const rad=Math.PI/180, round=n=>Math.round(n*1000)/1000,limit=(v,a,b)=>Math.max(a,Math.min(v,b))
export const length=w=>Math.hypot(w.X-w.x,w.Z-w.z),angle=w=>Math.atan2(w.Z-w.z,w.X-w.x)
export function at(w,s,d=0){let a=angle(w);return [w.x+Math.cos(a)*s-Math.sin(a)*d,w.z+Math.sin(a)*s+Math.cos(a)*d]}
export function local(w,x,z){let a=angle(w);return [(x-w.x)*Math.cos(a)+(z-w.z)*Math.sin(a),(z-w.z)*Math.cos(a)-(x-w.x)*Math.sin(a)]}
export const footprint=[[-.3,-.3],[7.45,-.3],[7.45,7.8],[5.31,7.8],[5.31,9.99],[-.3,9.99]]
export const hole=[[0,3.06],[2.94,3.06],[2.94,3.96],[.9,3.96],[.9,4.81],[0,4.81]]
export const tiles=[[[4.76,-.04,7.2,3.46],[4.76,3.46,7.2,7.56],[2.88,-.04,4.76,1.47]],[[5.21,-.04,7.2,3.47],[5.31,7.8,7.45,9.99]]]
export function object(type,x,z,r=0,w,d,h,c){
 let [name,W,D,H,C]=catalog[type]
 return {type,x,z,r,w:w||W,d:d||D,h:h||H,c:c||C}
}
export function initial(){
 return {version:1,height:[2.6,2.6],slab:.25,paint:'#f6f1e7',floor:'#caa373',levels:[0,1].map(i=>{
 const walls=[],furniture=[]
 function wall(x,z,X,Z,th=.07,ops=[],ext=false){walls.push({x,z,X,Z,th,ext,ops:ops.map(([s,w,sill=.82,h=1.38,flip=1])=>({s,w,sill,h,flip,type:sill?'window':'door'}))})}
 const add=(...a)=>furniture.push(object(...a))
 // Distances along the exterior walls are measured from their centreline junctions.
 wall(-.15,-.15,7.3,-.15,.30,i?[]:[[3.42,.75,1.12,1.08]],true)
 wall(7.3,-.15,7.3,7.65,.30,i?[[1.83,1,1.04,1.16],[5.98,1.05]]:[[1.6,1.26,1.18,1.02],[4.04,.78,1.04,1.16],[6.62,1.36,1.04,1.16]],true)
 wall(5.16,7.65,7.3,7.65,.30,i?[[1.03,1.32,.82,1.38]]:[[.66,.82,0,2.15,-1]],true)
 wall(5.16,7.65,5.16,9.84,.30,i?[[.65,.9,0,2.2,-1]]:[[1.04,1.4,.36,1.85]],true)
 wall(-.15,9.84,5.16,9.84,.30,i?[]:[[1.45,1.38,.55,1.65]],true)
 wall(-.15,-.15,-.15,9.84,.30,i?[[1.85,1.03],[6.16,1.04]]:[[1.76,1.33],[6,.88,0,2.15,-1],[8.2,1.94,.37,1.83]],true)
 if(!i){
 wall(2.88,0,2.88,1.47,.06)
 wall(2.88,1.47,4.765,1.47,.06,[[1.4,.76,0,2.1,-1]])
 wall(4.765,0,4.765,1.47)
 wall(3.83,1.47,3.83,3.03,.06,[[1.14,.76,0,2.1]]);walls.at(-1).ops[0].end=true
 wall(0,3.03,3.83,3.03,.06)
 wall(4.765,2.18,7.15,2.18,.06)
 wall(4.765,2.18,4.765,4.98)
 wall(4.765,3.44,7.15,3.44,.06,[[1.37,.78,0,2.08]])
 wall(4.765,1.47,4.765,2.18,.07,[[.355,.70,0,2.1,-1]]);walls.at(-1).ops[0].end=true
 add('bed',1.4,1.09,0,1.46,2.06,1.03,'#8e9c88');add('side',.37,.31);add('side',2.39,.31)
 add('rug',1.4,1.84,0,2.32,1.56);add('closet',.87,2.77,180,1.39,.4,.79)
 add('wash',3.31,.38);add('shelf',3.1,1.01,-90,.75,.32,1.75)
 add('shower',6.68,.65,0,.92,1.28);add('vanity',5.55,.26,0,1.41);add('toilet',6.79,1.75,90)
 add('shelf',5.06,2.8,-90,1.08,.42,1.93);add('shelf',6.91,2.8,90,1.08,.42,1.83)
 add('fridge',5.14,3.84,-90);add('counter',5.12,4.59,-90,.8)
 for(let [t,z,w] of [['counter',3.94,.94],['hob',4.82,.82],['counter',5.58,.70],['sink',6.48,1.1],['counter',7.26,.46]])add(t,6.83,z,90,w)
 add('dining',2.02,4.95);for(let x of [1.46,2.02,2.58]){add('seat',x,4.32);add('seat',x,5.58,180)}
 add('plant',.44,4.63,0,.7,.7,1.53)
 add('rug',2.66,7.98,0,3.18,2.24,0,'#e0cdb0');add('sofa',2.52,6.74,0,2.62,.93,.87,'#c1b6a1')
 add('coffee',2.6,7.99,0,1.24,.68);add('chair',.74,8.62,-126,.93,.9,.86,'#a46546')
 add('lamp',.49,9.29);add('plant',4.54,9.18,0,.77,.77,1.72)
 add('fire',2.82,9.39,180,1.27,.56);add('art',.87,2.975,180,1.08,.035,.83)
 add('plant',6.25,4.98,0,.22,.22,.38);furniture.at(-1).y=.92;furniture.at(-1).x=6.9;furniture.at(-1).z=5.64
 }else{
 wall(5.215,0,5.215,3.47)
 wall(3.93,3.47,7.15,3.47,.06,[[2.84,.72,0,2.1,-1]]);walls.at(-1).ops[0].end=true
 wall(3.93,3.47,3.93,7.53,.06,[[.45,.8,0,2.1,-1]])
 wall(0,7.53,5.03,7.53,.06,[[4.49,.95,0,2.12]])
 add('desk',1.68,.42,0,2,.72);add('seat',1.7,1.09,180);add('shelf',3.69,.2,0,1.74);add('plant',.42,.44,0,.66,.66,1.43)
 add('piano',4.86,1.63,90);add('seat',4.19,1.59,-90);add('rug',3.64,1.64,0,1.96,1.91)
 add('art',1.75,.035,0,1.43,.04,.96)
 add('shower',5.76,.72,0,.99,1.41);add('vanity',5.51,2.26,-90,1.55);add('toilet',6.71,.36)
 add('bed',5.047,5.84,-90,1.68,2.07,1.05,'#b5947b');add('rug',5.52,5.84,-90,2.58,2.38);add('side',4.24,4.71,-90);add('side',4.24,6.955,-90);add('art',4.005,5.85,-90,1.29,.04,.83)
 add('media',5.54,3.71,0,1.45);add('plant',6.79,7.12)
 add('rug',1.91,5.88,90,2.08,2.61);add('sofa',1.64,6.96,180,2.26,.95,.88,'#889781');add('coffee',1.82,5.9,0,1,.59);add('chair',2.92,5.21,37);add('lamp',.26,6.94);add('shelf',3.68,6.3,90,1.8)
 add('closet',.34,8.32,-90,1.46,.58);add('closet',1.53,9.37,180,1.8);add('closet',3.64,9.37,180,2.39);add('rug',2.31,8.36,0,2.6,1)
 add('plant',7.02,9.52,0,.72,.72,1.41);add('seat',6.1,9.43,203);add('coffee',6.69,8.76,90,.63,.54,.52)
 }
 add('post',3.74,4.79)
 return {walls,furniture}
 })}
}
