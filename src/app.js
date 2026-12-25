import {initial,levels,rooms,catalog,object,length,limit,round} from './model.js'
import {engine} from './render.js'
import {editor,mini,parent,fits,fmt} from './plan.js'
import {icon,cutIcon} from './icons.js'
const $=sel=>document.querySelector(sel),id=x=>document.getElementById(x)
const tiny=()=>matchMedia('(max-width:1020px)').matches
let rayState='',immersive=false
const s={sunAngle:0,lite:matchMedia('(pointer:coarse)').matches,view:'model',level:0,both:false,show:true,time:1,gap:1.55,cut:1,room:0,eye:1.6,free:false,lens:18,frame:0,speed:1,
 tool:'select',pick:null,snap:.25,grid:true,dims:true,labels:true,ref:false,opacity:.75,drawer:false,hidden:tiny()}
let key='casa.collsuspina.1',baseModel=initial()
 try{
 const encoded=id('snapshot').textContent.trim()
 if(encoded){
 const copy=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))))
 if(validate(copy.data)){baseModel=copy.data;key+='.'+copy.id}
 }
 }catch{console.warn('No es pot llegir la còpia integrada.')}
function validate(p){
 const num=(n,a=-30,b=30)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b
 const color=c=>/^#[a-f0-9]{6}$/i.test(c)
 if(p.cameras!==undefined&&(!Array.isArray(p.cameras)||p.cameras.length>36||!p.cameras.every(v=>num(v.x)&&num(v.z)&&num(v.sunAngle??0,-180,180)&&num(v.yaw,-7,7)&&num(v.pitch,-1.43,1.43)&&num(v.elevation,0,1)&&[0,1].includes(v.level)&&num(v.eye,1,1.95)&&Number.isInteger(v.lens)&&num(v.lens,12,85)&&[0,1,2,3].includes(v.time)&&[0,1,2,3,4].includes(v.frame))))return false
 if(p.version!==1||!color(p.paint)||!color(p.floor)||!num(p.slab,.08,.65)||p.height.length!==2||!p.height.every(h=>num(h,2.25,4.5))||p.levels.length!==2)return false
 return p.levels.every((f,i)=>f.walls.length<=200&&f.furniture.length<=400&&
 f.walls.every(w=>[w.x,w.z,w.X,w.Z].every(x=>num(x))&&num(w.th,.035,.75)&&length(w)>.12&&(!w.c||color(w.c))&&w.ops.length<=50&&
 w.ops.every(o=>['door','window'].includes(o.type)&&num(o.w,.2,9)&&num(o.h,.15,p.height[i])&&num(o.sill,0,p.height[i]-o.h+.0001)&&num(o.s)&&[1,-1].includes(o.flip)&&fits(w,o)))&&
 f.furniture.every(o=>Object.hasOwn(catalog,o.type)&&[o.x,o.z].every(x=>num(x))&&num(o.r,-3600,3600)&&num(o.y??0,0,5)&&[o.w,o.d,o.h].every(x=>num(x,.005,12))&&color(o.c)))
}
try{
 let setting=localStorage.getItem(key+'.quality');if(setting)s.lite=setting==='lite'
 let pref=JSON.parse(localStorage.getItem(key+'.optics'))
 if(pref&&Number.isInteger(pref.lens)&&pref.lens>=12&&pref.lens<=85&&[0,1,2,3,4].includes(pref.frame)&&Number.isFinite(pref.speed)&&pref.speed>=.25&&pref.speed<=2)Object.assign(s,{lens:pref.lens,frame:pref.frame,speed:pref.speed})
}catch{}
let project=structuredClone(baseModel),hasLocal=true,hasHistory=false
try{let stored=localStorage.getItem(key);if(stored){let doc=JSON.parse(stored);if(validate(doc))project=doc}}catch{hasLocal=false}
const floor=()=>project.levels[s.level],json=()=>JSON.stringify(project)
let timeline=[json()],index=0,toast,gl,plan
try{
 const history=JSON.parse(localStorage.getItem(key+'.history'))
 if(history&&history.values[history.i]===json()&&history.values.every(v=>validate(JSON.parse(v)))){
 timeline=history.values;index=history.i;hasHistory=true}
}catch{}
const B=(act,ic,label='',title='',cls='',extra='')=>'<button data-do="'+act+'" title="'+(title||label)+'" aria-label="'+(title||label)+'" class="'+cls+(label?'':' square')+'" '+extra+'>'+(ic?icon(ic):'')+(label?'<span>'+label+'</span>':'')+'</button>'
const on=b=>b?'on':''
const toggle=(k,label,ic='')=>'<div class="row"><label>'+(ic?icon(ic,17):'')+label+'</label><button aria-label="'+label+'" role="switch" aria-checked="'+!!s[k]+'" class="switch '+on(s[k])+'" data-do="toggle:'+k+'"></button></div>'
const head=(text,action='')=>'<div class="hgroup"><h2>'+text+'</h2>'+action+'</div>'
const number=(k,l,v,a,b,step=.01)=>'<label>'+l+'<input type="number" step="'+step+'" min="'+a+'" max="'+b+'" value="'+round(v)+'" data-k="'+k+'"></label>'
const tint=(k,l,c)=>'<div class="row"><label>'+l+'</label><input type="color" aria-label="'+l+'" value="'+c+'" data-k="'+k+'"></div>'
const range=(k,l,v,a,b,step,unit=' m')=>'<div class="row"><label>'+l+'</label><output>'+fmt(v,unit==='°'?0:2)+unit+'</output></div><input aria-label="'+l+'" data-range="'+k+'" type="range" min="'+a+'" max="'+b+'" step="'+step+'" value="'+v+'">'
const tools=[['select','Selecciona i mou'],['pan','Desplaça el plànol'],['wall','Dibuixa un envà'],['door','Afegeix una porta'],['window','Afegeix una finestra'],['sofa','Afegeix mobiliari'],['measure','Mesura'],['walk','Comença la visita aquí']]
const page=id('app')
page.innerHTML=`<header>
<div class="brand"><svg width="37" height="38" viewBox="0 0 42 43" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.4"><path d="M3 33V17L20 5l18 12v16l-18 6z"/><path d="M3 17l17 6 18-6M20 23v16M11 20V12l17 6v-8M29 36V20"/></svg>Collsuspina</div>
<nav id="views" class="segment" aria-label="Vistes">${B('view:plan','plan','Plànol')}${B('view:model','cube','Maqueta 3D')}${B('view:walk','walk','Visita')}</nav>
<div class="actions"><button id="saved" data-do="versions" title="Versions del projecte"></button>${B('undo','undo','','Desfés (Ctrl+Z)')}${B('redo','redo','','Refés (Ctrl+Y)')}<span class="sep"></span>${B('help','help','','Ajuda')}<button id="project" data-do="menu" aria-label="Projecte">${icon('folder',18)}<span>Projecte</span>${icon('down',15)}</button></div>
<div id="menu" hidden>${B('versions','layers','Versions del projecte')}${B('download','save','Exporta el projecte (JSON)')}${B('import','open','Importa un projecte (JSON)')}${B('portable','cube','Desa la web amb els canvis (HTML)')}${B('export','photo','Exporta la vista')}${B('settings','settings','Ajustos de la casa')}${B('reset','rotate','Recupera el projecte inicial')}<small id="status"></small></div>
</header>
<div id="body"><div id="stage">
<canvas id="model" tabindex="0" aria-label="Casa en tres dimensions"></canvas><svg id="plan" xmlns="http://www.w3.org/2000/svg" aria-label="Plànol editable"></svg>
<nav id="levels" class="float" aria-label="Plantes"></nav>
<div id="reticle" aria-hidden="true"></div><div class="float" id="camera" hidden></div>
<div class="float" id="screen"><button id="fpsBtn" data-do="fps" title="Mira lliurement amb el ratolí (F)">${icon('mouse',17)}FPS</button><button id="lensBtn" data-do="lensmenu" title="Objectius i enquadraments" aria-label="Objectius i enquadraments" aria-expanded="false">${icon('photo',18)}<span id="lensNow"></span>${icon('down',14)}</button>${B('full','expand','','Pantalla completa','full')}${B('focus','expand','','Amplia la visita','focusBtn')}${B('panel','panel','','Mostra o amaga el tauler')}</div>
<div class="float" id="tools"></div><div id="tips"></div><div id="bar"></div>
<div class="float" id="zooms">${B('out','minus','','Allunya')}${B('in','plus','','Apropa')}<span class="sep"></span>${B('fit','fit','','Enquadra la planta')}</div>
<div class="float" id="pad">${[['KeyW','Avança',-90],['KeyA','Esquerra',180],['KeyS','Enrere',90],['KeyD','Dreta',0]].map(([k,l,r])=>'<button class="square" data-move="'+k+'" aria-label="'+l+'" style="transform:rotate('+r+'deg)">'+icon('right')+'</button>').join('')}</div>
<div id="joystick" aria-label="Desplaça’t" role="group"><div></div></div><button id="leaveFocus" data-do="focus" title="Mostra els controls" aria-label="Mostra els controls">${icon('expand',18)}</button>
<div id="notice" role="status" hidden></div></div><aside id="panel"></aside></div>
<input type="file" id="file" hidden accept="application/json,.json"><dialog id="dialog"></dialog>`
function notify(msg){const t=id('notice');clearTimeout(toast);t.textContent=msg;t.hidden=false;toast=setTimeout(()=>t.hidden=true,3200)}
function historyUI(){
 $('[data-do=undo]').disabled=!index;$('[data-do=redo]').disabled=index===timeline.length-1
 id('status').textContent=hasLocal?(hasHistory?'Desament local amb historial':'Desament automàtic al navegador'):'Exporta una còpia per conservar els canvis'
 id('saved').innerHTML=icon(hasLocal?'check':'save')+(hasLocal?'Desament local':'Sense desar')
 id('saved').classList.toggle('off',!hasLocal)
}
function save(){
 hasHistory=false
 try{
 const next=json()
 try{localStorage.setItem(key,next)}catch{localStorage.removeItem(key+'.history');localStorage.setItem(key,next)}
 hasLocal=true
 let start=Math.max(0,index-12)
 try{
 localStorage.setItem(key+'.history',JSON.stringify({i:index-start,values:timeline.slice(start,index+5)}))
 hasHistory=true
 }catch{localStorage.removeItem(key+'.history')}
 }catch{hasLocal=false;notify('No es pot desar al navegador. Exporta una còpia des de Projecte.')}
 historyUI()
}
function commit(){
 let j=json()
 if(j!==timeline[index]){
 if(!validate(project)){project=JSON.parse(timeline[index]);clear();notify('Operació fora de límits. Revisa les mides del projecte.');side();plan.draw();return}
 timeline.splice(index+1);timeline.push(j)
 if(timeline.length>65)timeline.shift()
 index=timeline.length-1;save()
 }
}
function undo(inc){
 if(!timeline[index+inc])return
 project=JSON.parse(timeline[index+=inc]);clear();save();refresh(true)
}
function clear(){s.pick=null;s.tool='select';s.drawer=false;plan?.clear()}
function roomsUI(){
 return '<section class="rooms">'+head('Estances','<span>'+rooms[s.level].length+'</span>')+
 rooms[s.level].map(([n,a,,,,,,,ic],i)=>'<button class="room '+on(s.view==='walk'&&i===s.room)+'" data-do="room:'+i+'" title="Ves a '+n+'">'+icon(ic,18)+n+'<span>'+fmt(a)+' m²</span>'+icon('right',15)+'</button>').join('')+
 '<small>Superfícies del croquis original. Tria una estança per entrar-hi.</small></section>'
}
const closePanel=()=>tiny()?B('panel','close','','Tanca el tauler'):''
const rayText={busy:'Calculant la llum indirecta…',ready:'Traçat de raigs actiu',fallback:'Il·luminació bàsica'}
function lightUI(){
 return '<h3>Il·luminació</h3><div class="choice times">'+['Matí','Migdia','Tarda','Nit'].map((l,i)=>B('time:'+i,['morning','sun','evening','moon'][i],l,'Llum de '+l.toLowerCase(),on(s.time===i))).join('')+'</div>'+
 range('sunAngle','Gir de la llum',s.sunAngle,-180,180,5,'°')+
 '<div class="row"><label>Qualitat</label><div class="quality">'+['Fluida','Detall'].map((l,i)=>B('quality:'+i,'',l,'',on(s.lite===!i))).join('')+'</div></div>'+
 (s.view==='walk'?'<div class="ray" id="rays" data-state="'+rayState+'">'+(rayText[rayState]||'')+'</div>':'')
}
function modelUI(){
 return '<section>'+head('Visualització',closePanel()||B('settings','settings','','Ajustos de la casa'))+
 '<h3>Alçada dels murs</h3><div class="choice">'+['Baixa','Mitjana','Completa'].map((l,i)=>'<button class="'+on(s.cut===i)+'" data-do="cut:'+i+'">'+cutIcon(i)+l+'</button>').join('')+'</div>'+
 lightUI()+toggle('show','Mobiliari','sofa')+(s.both?range('gap','Separació addicional',s.gap,0,4,.05):'')+'</section>'+roomsUI()
}
const lenses=[[14,'Ultraangular'],[18,'Gran angular'],[24,'Angular'],[35,'Reportatge'],[50,'Normal'],[85,'Teleobjectiu']]
const ratios=[null,[3,2],[16,9],[1,1],[4,5]]
function cameraUI(){
 const v=project.cameras||[]
 return head('Càmera',B('lensmenu','close','','Tanca la càmera'))+
 '<div class="row"><h3>Objectiu</h3><output id="focal"></output></div>'+
 '<div class="lenses">'+lenses.map(([l,name],j)=>'<button data-do="lens:'+l+'" title="'+name+' · tecla '+(j+1)+'"><b>'+l+' mm</b><span>'+name+'</span></button>').join('')+'</div>'+
 '<input id="focalRange" type="range" min="12" max="85" step="1" aria-label="Distància focal en mil·límetres" value="'+s.lens+'">'+
 '<div class="row"><h3>Enquadrament</h3>'+B('levelEye','fit','Anivella','Posa la mirada horitzontal (H)')+'</div>'+
 '<div class="frames">'+ratios.map((r,j)=>B('frame:'+j,'',r?r.join('∶'):'Lliure','',on(s.frame===j))).join('')+'</div>'+
 '<div class="row"><label>Sensibilitat del ratolí</label><output id="sensitivity">'+Math.round(s.speed*100)+' %</output></div>'+
 '<input aria-label="Sensibilitat del ratolí" id="speed" type="range" value="'+s.speed+'" min=".25" max="2" step=".05">'+
 '<div class="row"><h3>Vistes desades</h3>'+B('capture','plus','Desa la vista')+'</div>'+
 (v.length?v.map((o,i)=>'<div class="shot">'+B('recall:'+i,'photo','Vista '+(i+1)+' · '+(o.level?'Altell':'Principal')+' · '+o.lens+' mm')+B('discard:'+i,'trash','','Elimina la vista','danger')+'</div>').join(''):'<p>Desa el punt de vista, la focal, el format i la llum per repetir la mateixa foto després de fer canvis.</p>')+
 B('export','save','Exporta la foto (PNG)','','ghost')
}
function lensLabel(){
 if(!id('lensNow'))return
 id('lensNow').textContent=s.lens+' mm'
 if(id('camera').hidden)return
 id('focalRange').value=s.lens
 id('focal').textContent=s.lens+' mm · '+Math.round(2*Math.atan(18/s.lens)*180/Math.PI)+'°'
 for(let b of document.querySelectorAll('.lenses button')){
 let active=b.dataset.do==='lens:'+s.lens
 b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))
 }
}
function setLens(mm){
 s.lens=limit(Math.round(mm),12,85)
 gl?.optics();lensLabel();api.map(gl.pos);saveOptics()
}
function saveOptics(){
 try{localStorage.setItem(key+'.optics',JSON.stringify({speed:s.speed,lens:s.lens,frame:s.frame}))}catch{}
}
function camera(show){
 let el=id('camera')
 el.hidden=!show
 id('lensBtn').classList.toggle('on',show)
 id('lensBtn').setAttribute('aria-expanded',String(show))
 if(show){el.innerHTML=cameraUI();lensLabel()}else el.replaceChildren()
}
let lastRelease=-1000
function lock(on){
 id('bar').hidden=!on&&s.view!=='model'
 if(!on)lastRelease=performance.now()
 document.body.classList.toggle('locked',on)
 if(on){camera(false);id('menu').hidden=true}
}
function walkUI(){
 return '<section>'+head('Visita virtual',closePanel())+'<svg id="map" aria-label="Clica per anar a un punt de la planta"></svg><p>Clica al mapa per canviar de lloc. Al mòbil, mou-te amb el polze esquerre i arrossega amb el dret per mirar.</p></section>'+
 roomsUI()+'<section>'+lightUI()+toggle('free','Travessa parets')+range('eye','Alçada de la mirada',s.eye,1,1.95,.05)+'</section>'
}
function details(o){
 const w=parent(floor(),o),wall=o.ops,door=o.type==='door',n=wall?o.ext?'Mur exterior':'Envà':w?door?'Porta':'Finestra':catalog[o.type][0]
 let ui='<section>'+head(n,B('deselect','close','','Desselecciona'))+'<div class="minihead">Mides en metres</div><div class="fields">'
 let height=project.height[s.level]
 if(wall){
 ui+=number('x','Inici X',o.x,-22,22)+number('z','Inici Y',o.z,-22,22)+number('X','Final X',o.X,-22,22)+number('Z','Final Y',o.Z,-22,22)+number('th','Gruix',o.th,.04,.65)+number('length','Longitud',length(o),.2,18)+'</div>'+tint('c','Pintura',o.c||project.paint)
 if(o.ext)ui+='<p class="note">Els límits del forjat són fixos. En moure aquest mur, revisa l’encaix amb el perímetre.</p>'
 }else if(w){
 ui+=number('w','Amplada',o.w,.25,length(w))+number('h','Alçada',o.h,.25,height-o.sill)+number('s','Centre al mur',o.s,o.w/2,length(w)-o.w/2)+(!door?number('sill','Ampit',o.sill,.01,height-o.h):'')+'</div>'
 if(door)ui+=B('flip','rotate','Inverteix l’obertura','','ghost')+B('hinge','door','Canvia les frontisses','','ghost')
 }else{
 ui+=number('x','Centre X',o.x,-20,20)+number('z','Centre Y',o.z,-20,20)+number('w','Amplada',o.w,.03,10)+number('d','Fondària',o.d,.02,10)+(!['post','fire'].includes(o.type)?number('h','Alçada',o.h,.01,4.5):'')+number('r','Gir (°)',o.r,-360,360,1)+number('y','Elevació',o.y||0,0,4.5)+'</div>'+tint('c','Acabat',o.c)
 }
 return ui+'<div class="actiongrid">'+(!wall&&!w?B('rotate','rotate','90°','Gira 90°'):'')+(!w?B('duplicate','copy','','Duplica'):'')+B('remove','trash','','Elimina','danger')+'</div></section>'
}
function planUI(){
 let o=s.pick
 let top=s.drawer?'<section>'+head('Mobiliari',B('deselect','close','','Tanca el catàleg'))+'<p>Tria una peça i clica al plànol per col·locar-la.</p><input type="search" placeholder="Cerca un moble" id="search"/><div id="catalog">'+Object.entries(catalog).map(([k,[name,,,,,ic]])=>B('add:'+k,ic,name,'',on(s.tool===k))).join('')+'</div></section>':o?details(o):'<section>'+head('Edició del plànol',closePanel())+'<p>Selecciona una peça o un mur per moure’l i ajustar-ne les mides. Arrossega els punts dels extrems per canviar un envà.</p>'+B('catalog','plus','Afegeix mobiliari','','ghost')+'</section>'
 return top+'<section>'+head('Guies')+
 '<div class="row"><label>Ajust del cursor</label><select id="snap">'+[.25,.1,.05,.01].map(x=>'<option value="'+x+'" '+(x===s.snap?'selected':'')+'>'+x*100+' cm</option>').join('')+'</select></div>'+
 toggle('grid','Quadrícula de 25 cm')+toggle('dims','Cotes del forjat')+toggle('labels','Estances originals')+toggle('show','Mobiliari')+toggle('ref',__PRIVATE__?'Croquis original':'Distribució inicial')+(s.ref?range('opacity','Opacitat',s.opacity,.15,1,.05,''):'')+
 '<p class="note">Amb Alt pots ajustar a 1 cm i traçar envans en diagonal. Les àrees indicades corresponen als croquis.</p>'+B('settings','settings','Ajustos de la casa','','ghost')+'</section>'
}
function chrome(){
 const model=s.view==='model',walk=s.view==='walk',p=s.view==='plan'
 if(!walk&&immersive){immersive=false;document.body.classList.remove('immersive')}
 page.className=s.view+(s.hidden?' panelOff':'')
 id('lensBtn').hidden=id('fpsBtn').hidden=!walk
 if(!walk){camera(false);if(document.pointerLockElement)document.exitPointerLock()}else if(!id('camera').hidden)camera(true)
 lensLabel()
 for(let el of document.querySelectorAll('#views button'))el.classList.toggle('on',el.dataset.do==='view:'+s.view)
 id('levels').innerHTML=icon('layers',18)+levels.map((n,i)=>B('level:'+i,'',n,n,on(!s.both&&s.level===i))).join('')+(model?B('both','','Conjunt','Mostra les dues plantes',on(s.both)):'')
 id('plan').toggleAttribute('hidden',!p);id('model').hidden=p;id('tools').hidden=!p;id('bar').hidden=!model&&!document.pointerLockElement;id('zooms').hidden=walk;id('pad').hidden=!walk
 id('bar').innerHTML=model?B('view:walk','walk','Entra a la casa','','primary'):''
 id('tools').innerHTML=p?tools.map(([k,l],i)=>(i===2||i===6?'<span class="sep"></span>':'')+B(k==='sofa'?'catalog':'tool:'+k,k,'',l,on(k==='sofa'?s.drawer:s.tool===k))).join(''):''
 const msg={select:'Selecciona o arrossega',pan:'Arrossega per desplaçar',wall:'Arrossega per dibuixar un envà',door:'Clica sobre un mur per afegir la porta',window:'Clica sobre un mur per afegir la finestra',measure:'Arrossega entre dos punts',walk:'Clica al punt on vols entrar'}
 id('tips').innerHTML=p?'<span>'+icon('select',16)+(msg[s.tool]||'Clica per col·locar la peça')+'</span><span>1 quadrat = 25 cm</span>':walk?'<span>W A S D · Mou-te</span><span>Arrossega per mirar · F per al mode FPS</span>':'<span>'+icon('spin',18)+'Arrossega per girar</span><span>'+icon('mouse',16)+'Roda per apropar</span>'
}
function side(){
 let panel=id('panel'),pos=panel.scrollTop
 if(s.view==='plan'&&s.pick&&panel.dataset.name!==String(s.pick.type||'wall'))pos=0
 if(s.view==='plan'&&s.drawer)pos=0
 panel.dataset.name=s.pick?String(s.pick.type||'wall'):''
 chrome();panel.innerHTML=s.view==='walk'?walkUI():s.view==='model'?modelUI():planUI();panel.scrollTop=pos
 if(s.view==='walk'&&gl)api.map(gl.pos)
}
function refresh(reset=false){
 side()
 if(s.view==='plan'){reset?plan.fit():plan.draw();return}
 try{
 if(!gl)gl=engine(id('model'),api)
 gl.refresh(reset)
 }catch(e){console.error(e);s.view='plan';s.both=false;side();plan.draw();notify('No s’ha pogut obrir el 3D. Comprova que el navegador tingui WebGL 2 actiu.')}
}
function change(v,i=0){
 s.view=v;s.room=i;s.both=false;clear();id('panel').scrollTop=0
 if(tiny())s.hidden=true
 refresh(true);if(v==='walk'&&s.view==='walk')gl.goRoom(i)
}
const api={ratios,status(mode){rayState=mode;const node=id('rays');if(node){node.textContent=rayText[mode]||'';node.dataset.state=mode}},lens:setLens,lock,state:s,get:()=>project,notify,side,commit,hideToast(){id('notice').hidden=true},map(pos){if(id('map'))mini(id('map'),project,s,pos)},
 floorChanged(){s.room=-1;side()},
 visit(x,z){change('walk');gl?.teleport(x,z)}}
plan=editor(id('plan'),api)

function dialog(title,content){
 id('dialog').innerHTML=head(title,B('close','close','','Tanca'))+content
 if(!id('dialog').open)id('dialog').showModal()
}
function help(){
 dialog('Com funciona',`<h3>Maqueta 3D</h3><p>Arrossega per girar, utilitza la roda per apropar-te i el botó dret per desplaçar la vista. A Conjunt, tria murs complets i separació zero per veure l’edifici sense coberta.</p>
 <h3>Plànol</h3><p>Canvia de planta a dalt a l’esquerra. Amb la fletxa pots seleccionar, moure i editar. Fes servir les eines de la barra lateral per dibuixar envans, obrir portes i finestres, moblar o mesurar. Esc cancel·la l’eina. R gira el moble. Supr elimina la selecció. Ctrl+Z desfà el canvi.</p>
 <p>L’origen de les coordenades és el cantó interior superior esquerre. X creix cap a la dreta i Y cap avall. Les obertures segueixen la paret mare. Els envans adjacents s’ajusten per separat.</p>
 <h3>Visita</h3><p>Mou-te amb W A S D, les fletxes, els botons o clicant a terra. Arrossega el ratolí en la direcció on vols mirar. Prem F per moure la mirada sense mantenir el botó premut. F o Esc alliberen el ratolí. Clica al mapa per saltar a un punt. Pots pujar per l’escala o canviar de planta amb el selector.</p>
 <h3>Visita amb el mòbil</h3><p>Gira el mòbil en horitzontal. Fes servir el cercle de l’esquerra per caminar i llisca el dit dret sobre la casa per mirar. El botó d’ampliar amaga les barres. Torna’l a tocar per recuperar-les.</p>
 <h3>Llum i ombres</h3><p>Al tauler d’il·luminació, tria una franja del dia i gira la llum per veure com es projecta a través de les finestres. La direcció és orientativa. El traçat de raigs de la visita es calcula en segon pla. La qualitat Fluida utilitza menys mostres i manté les ombres quan et mous.</p>
 <h3>Objectius i enquadraments</h3><p>Durant la visita, obre la càmera de dalt a la dreta. Canvia la focal amb la roda o amb les tecles 1 a 6. Els mil·límetres prenen com a referència 36 mm al costat llarg de la imatge. Prem H per anivellar la mirada. Tria un format fix per fer fotos comparables i desa la vista per recuperar-la després de modificar el plànol. Els enquadraments desats formen part del projecte.</p>
 <h3>Criteris de modelatge</h3><p>Cotes dels esbossos i quadrícula de 25 cm. El contorn s’ha unificat entre les plantes. L’escala, els acabats, el mobiliari, els ampits, les alçades i els passos poc definits són aproximacions. La llum és il·lustrativa. Queden pendents la coberta i l’exterior.</p>
 <p>Els paviments, el forjat i l’escala són fixos en planta. Aquest model és per estudiar la distribució.</p>
 <h3>Conserva els canvis</h3><p>La web desa l’última versió en aquest navegador quan és possible. A Projecte → Versions del projecte pots guardar distribucions amb nom. Per tenir una còpia independent, exporta un JSON o una web HTML amb els canvis. Si esborres les dades del navegador perdràs les versions locals.</p>`)
}
function settings(){
 dialog('Ajustos de la casa','<p>Alçades lliures i gruix del forjat en metres. Les dues plantes comparteixen els acabats generals.</p><div class="fields">'+number('h0','Planta principal',project.height[0],2.25,4.5)+number('h1','Altell',project.height[1],2.25,4.5)+number('slab','Forjat',project.slab,.08,.65)+'</div>'+tint('paint','Pintura dels murs',project.paint)+tint('floor','Fusta del paviment',project.floor)+'<p id="warn"></p>'+B('apply','check','Aplica els canvis','','primary ghost'))
}
function download(file,data,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a')
 a.href=url;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),12000)
}
function readVersions(){
 try{
 let list=JSON.parse(localStorage.getItem(key+'.versions')||'[]')
 if(!Array.isArray(list))return null
 return list
 }catch{return null}
}
function versions(status=''){
 const arr=readVersions(),can=!!arr
 const escaped=str=>String(str).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 let body='<p>La sessió actual es desa en aquest navegador. Crea una versió amb nom abans de provar una altra distribució.</p>'
 if(can){
 body+='<form id="newVersion"><input autocomplete="off" type="text" id="versionName" aria-label="Nom de la versió" placeholder="Nom de la versió" maxlength="64" required value="Proposta '+(arr.length+1)+'">'+B('versionSave','plus','Desa','','primary','type="submit"')+'</form>'
 }else{body='<p>No es pot utilitzar el desament local en aquest navegador. Exporta el projecte per conservar-lo.</p>'}
 body+='<p id="versionStatus" role="status">'+escaped(status)+'</p>'
 if(can&&arr.length){
 body+='<div class="vlist">'+arr.map((v,i)=>'<div class="version"><div><strong>'+escaped(v.name)+'</strong><small>'+escaped(new Date(v.created).toLocaleString('ca-ES',{dateStyle:'medium',timeStyle:'short'}))+'</small></div>'+B('versionOpen:'+i,'','Obre','Obre aquesta versió')+B('versionDownload:'+i,'save','','Descarrega el JSON')+B('versionDelete:'+i,'trash','','Elimina aquesta versió','danger')+'</div>').join('')+'</div>'
 }else if(can)body+='<p>Encara no tens versions amb nom.</p>'
 body+='<h3>Per canviar d’ordinador o navegador</h3><p>El JSON es pot importar a l’editor. L’HTML inclou tota la web i la distribució actual. Cada HTML exportat inicia el seu propi historial.</p><div class="actiongrid">'+B('download','save','JSON')+B('portable','save','HTML')+B('import','open','Importa')+'</div>'
 dialog('Versions del projecte',body)
 if(can&&!status){id('versionName').focus();id('versionName').select()}
}
function storeVersion(){
 const name=id('versionName')?.value.trim()
 if(!name){id('versionName').focus();return}
 const list=readVersions()
 try{
 if(!list||!validate(project))throw Error()
 list.unshift({name,created:Date.now(),project})
 localStorage.setItem(key+'.versions',JSON.stringify(list))
 versions('Versió desada.')
 }catch{id('versionStatus').textContent='No s’ha pogut desar la versió. Exporta un JSON o HTML per conservar-la.'}
}
function versionAction(a,i){
 const list=readVersions(),entry=list?.[i]
 if(!entry){versions('La llista ha canviat. Torna a triar la versió.');return}
 if(a==='versionDelete'){
 const button=$('[data-do="versionDelete:'+i+'"]')
 if(button.dataset.confirm!==String(entry.created)){
 button.dataset.confirm=entry.created;button.textContent='Elimina';button.classList.remove('square')
 id('versionStatus').textContent='Torna a prémer Elimina per confirmar-ho.'
 return}
 list.splice(i,1)
 try{localStorage.setItem(key+'.versions',JSON.stringify(list));versions('Versió eliminada.')}catch{versions('No s’ha pogut eliminar.')}
 return}
 try{if(!validate(entry.project))throw Error()}catch{versions('Aquesta versió no és vàlida.');return}
 if(a==='versionDownload'){
 download('Collsuspina-'+String(entry.name).replace(/[^a-zA-Z0-9À-ÿ_-]/g,'-')+'.json',JSON.stringify(entry.project,null,2),'application/json')
 return
 }
 id('dialog').close();loadProject(entry.project,'Versió oberta. Pots desfer el canvi.')
}
function loadProject(doc,message){
 project=doc;clear();commit();refresh(true)
 if(s.view==='walk')gl.goRoom(Math.max(0,s.room))
 notify(hasLocal?message:'Còpia oberta sense desament local. Exporta els canvis.')
}
function portable(){
 // Rebuild a clean document with only the current model, omitting session history and DOM state.
 let doc=document.implementation.createHTMLDocument('')
 doc.documentElement.lang='ca'
 doc.head.replaceWith(document.head.cloneNode(true))
 doc.body.append(id('app').cloneNode(false))
 let payload=id('snapshot').cloneNode(false)
 const bytes=new TextEncoder().encode(JSON.stringify({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),data:project}))
 let data=''
 for(let i=0;i<bytes.length;i+=16000)data+=String.fromCharCode(...bytes.slice(i,i+16000))
 payload.textContent=btoa(data)
 doc.body.append(payload,id('program').cloneNode(true))
 download('Collsuspina-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.html','<!doctype html>'+doc.documentElement.outerHTML,'text/html;charset=utf-8')
}
document.addEventListener('submit',e=>{if(e.target.id==='newVersion'){e.preventDefault();storeVersion()}})
function update(k,input){
 const o=s.pick;if(!o)return
 let old=structuredClone(o),v=input.type==='color'?input.value:round(limit(input.valueAsNumber,Number(input.min),Number(input.max)))
 if(k==='length'){
 let l=length(o);o.X=round(o.x+(o.X-o.x)*v/l);o.Z=round(o.z+(o.Z-o.z)*v/l)
 }else o[k]=v
 if(!validate(project)){
 if(!Object.hasOwn(old,k))delete o[k];Object.assign(o,old);notify('Revisa les mides i l’espai que necessiten les obertures.')
 }else commit()
 side();plan.draw()
}
function picked(action){
 const f=floor(),o=s.pick;if(!o)return
 let a=o.ops?f.walls:parent(f,o)?.ops||f.furniture
 if(action==='remove'){a.splice(a.indexOf(o),1);clear()}
 if(action==='rotate'&&catalog[o.type])o.r=(o.r+90)%360
 if(action==='flip')o.flip*=-1
 if(action==='hinge')o.end=!o.end
 if(action==='duplicate'&&(o.ops||catalog[o.type])){
 let q=structuredClone(o);q.x+=.25;q.z+=.25;if(q.ops){q.X+=.25;q.Z+=.25;q.ext=false}
 a.push(q);s.pick=q}
 commit();side();plan.draw()
}
function tool(k){clear();s.tool=k;if(tiny())s.hidden=true;side();plan.draw()}
function command(action){
 let [a,k]=action.split(':'),n=+k,o=s.pick
 switch(a){
 case 'quality':s.lite=n===0;try{localStorage.setItem(key+'.quality',s.lite?'lite':'detail')}catch{}refresh();return
 case 'focus':{
  immersive=!immersive
  if(immersive){
   s.hidden=true;chrome()
   if(document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})
  }else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  document.body.classList.toggle('immersive',immersive)
  return}
 case 'fps':gl.fps();return
 case 'lensmenu':camera(id('camera').hidden);return
 case 'lens':setLens(n);return
 case 'levelEye':gl.pos.pitch=0;gl.invalidate();return
 case 'frame':s.frame=n;saveOptics();gl.resize();camera(true);return
 case 'capture':{
 const list=project.cameras??=[]
 if(list.length>=36)return notify('Ja tens 36 vistes. Elimina’n una per afegir-ne una altra.')
 list.push(gl.remember());commit();camera(true);return}
 case 'recall':if(project.cameras?.[n]){gl.restore(project.cameras[n]);saveOptics();camera(false);side()}return
 case 'discard':project.cameras.splice(n,1);commit();camera(true);return
 case 'menu':id('menu').hidden=!id('menu').hidden;return
 case 'help':help();return
 case 'close':id('dialog').close();return
 case 'settings':settings();return
 case 'apply':{
 let value=k=>id('dialog').querySelector('[data-k="'+k+'"]').value
 const p={...project,height:[+value('h0'),+value('h1')],slab:+value('slab'),paint:value('paint'),floor:value('floor')}
 if(!validate(p)){id('warn').textContent='Comprova les alçades (2,25 a 4,50 m), el forjat (0,08 a 0,65 m) i les obertures.';return}
 project=p;commit();id('dialog').close();refresh(true);if(s.view==='walk')gl.goRoom(Math.max(0,s.room));return}
 case 'undo':undo(-1);return
 case 'redo':undo(1);return
 case 'versions':versions();return
 case 'versionSave':return
 case 'versionOpen':case 'versionDownload':case 'versionDelete':versionAction(a,n);return
 case 'portable':portable();return
 case 'download':download('Collsuspina.json',JSON.stringify(project,null,2),'application/json');return
 case 'import':id('dialog').close();id('file').click();return
 case 'export':{
 const name='Collsuspina-'+(s.both?'conjunt':s.level?'altell':'principal')
 if(s.view==='plan')download(name+'.svg',plan.exportSVG(),'image/svg+xml')
 else{
 let c=document.createElement('canvas'),m=id('model');c.width=m.width;c.height=m.height
 let ctx=c.getContext('2d');ctx.fillStyle='#f3f2ee';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(m,0,0);c.toBlob(blob=>download(name+'.png',blob,'image/png'))}
 return}
 case 'reset':dialog('Recupera el projecte inicial','<p>Es recuperarà la distribució dels croquis. Podràs desfer aquest canvi mentre tinguis la pàgina oberta.</p>'+B('confirmReset','rotate','Recupera la distribució','','primary ghost'));return
 case 'confirmReset':id('dialog').close();project=initial();commit();change('model');return
 case 'view':if(k!==s.view)change(k);return
 case 'level':s.level=n;s.both=false;s.room=0;clear();refresh(true);if(s.view==='walk')gl.goRoom(0);return
 case 'room':if(s.view==='walk'){s.room=n;if(tiny())s.hidden=true;gl.goRoom(n);side()}else change('walk',n);return
 case 'both':s.both=true;refresh(true);return
 case 'cut':case 'time':s[a]=n;refresh();return
 case 'toggle':s[k]=!s[k];if(k==='show'&&!s.show)clear();refresh();return
 case 'panel':s.hidden=!s.hidden;chrome();if(!tiny()){requestAnimationFrame(()=>{if(s.view==='plan')plan.draw();else{gl.resize();if(s.view==='model')gl.fit()}})}return
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>notify('Pantalla completa no disponible'));return
 case 'out':case 'in':(s.view==='plan'?plan:gl).zoom(a==='out'?1/1.2:1.2);return
 case 'fit':(s.view==='plan'?plan:gl).fit();return
 case 'tool':tool(k);return
 case 'catalog':clear();s.drawer=true;s.hidden=false;id('panel').scrollTop=0;side();plan.draw();return
 case 'add':s.tool=k;if(tiny())s.hidden=true;side();plan.draw();notify('Clica al plànol per col·locar la peça.');return
 case 'deselect':tool('select');return
 case 'duplicate':case 'flip':case 'hinge':case 'remove':case 'rotate':picked(a);return
 }
}
document.addEventListener('click',e=>{
 let button=e.target.closest('button[data-do]')
 if(!e.target.closest('#camera,#lensBtn'))camera(false)
 if(!e.target.closest('#project'))id('menu').hidden=true
 if(button){command(button.dataset.do);return}
 if(e.target===id('map')){
 let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.target.getScreenCTM().inverse())
 if(p.x<0||p.y<0||p.x>7.15||p.y>9.7||(!s.level&&p.x>5.01&&p.y>7.5))return
 s.room=-1;gl.teleport(p.x,p.y);if(tiny())s.hidden=true;side()
 }
})
document.addEventListener('change',async e=>{
 const t=e.target,k=t.dataset.k,v=t.dataset.range
 if(t.id==='snap'){s.snap=+t.value;return}
 if(k&&!t.closest('dialog'))return update(k,t)
 if(v){
 s[v]=+t.value
 if(v==='sunAngle')gl.relight()
 else if(v==='gap')refresh(true)
 else if(v==='eye')gl.invalidate()
 else plan.draw()
 }
 if(t.id==='file'&&t.files.length){
 try{
 const f=t.files[0];if(f.size>1500000)throw Error()
 let p=JSON.parse(await f.text())
 if(!validate(p))throw Error()
 loadProject(p,'Projecte importat. Pots desfer el canvi.')
 }catch{notify('No s’ha pogut obrir. Tria un JSON de Collsuspina amb mides vàlides.')}
 t.value=''
 }
})
document.addEventListener('input',e=>{
 const t=e.target,k=t.dataset.range
 if(t.id==='focalRange'){setLens(+t.value);return}
 if(t.id==='speed'){s.speed=+t.value;id('sensitivity').textContent=Math.round(s.speed*100)+' %';saveOptics();return}
 if(k){
 t.previousElementSibling.querySelector('output').textContent=k==='sunAngle'?t.value+'°':fmt(+t.value)+(k==='opacity'?'':' m')
 if(k==='opacity'){s[k]=+t.value;plan.draw()}
 if(k==='eye'){s.eye=+t.value;gl.invalidate()}
 }
 if(t.id==='search')for(let b of id('catalog').children)b.hidden=!b.textContent.toLowerCase().includes(t.value.toLowerCase())
})
document.addEventListener('keydown',e=>{
 if(id('dialog').open||e.target.matches('input,select'))return
 let k=e.key.toLowerCase()
 if(e.ctrlKey||e.metaKey){
 if(['z','y','s','d'].includes(k)){e.preventDefault();command(k==='s'?'download':k==='d'?'duplicate':k==='y'||e.shiftKey?'redo':'undo')}
 return}
 if(s.view==='walk'&&!e.altKey){
 if(k==='f'){e.preventDefault();if(!e.repeat)gl.fps();return}
 if(k==='h'){command('levelEye');return}
 if(/^[1-6]$/.test(k)){setLens(lenses[+k-1][0]);return}
 }
 if(k==='escape'){
 if(immersive){command('focus');return}
 if(document.pointerLockElement){document.exitPointerLock();return}
 if(performance.now()-lastRelease<180)return
 if(!id('camera').hidden){camera(false);return}
 if(!id('menu').hidden){id('menu').hidden=true;return}
 if(s.view==='walk')change('model');else if(s.view==='plan')tool('select')
 }
 if(s.view!=='plan'||!s.pick)return
 if(k==='delete'||k==='backspace')picked('remove')
 if(k==='r')picked('rotate')
})
for(let b of document.querySelectorAll('[data-move]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);gl.key(b.dataset.move,true)}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>gl.key(b.dataset.move,false)
}
const stick=id('joystick')
let stickId=null
function steer(e){
 if(e.pointerId!==stickId)return
 const b=stick.getBoundingClientRect(),r=b.width*.32
 let x=(e.clientX-b.left-b.width*.5)/r,z=(b.top+b.height*.5-e.clientY)/r
 let m=Math.hypot(x,z),scale=Math.max(1,m)
 x/=scale;z/=scale
 stick.firstElementChild.style.transform='translate('+x*r+'px,'+(-z*r)+'px)'
 if(m<.13)gl.stick(0,0);else gl.stick(x,z)
}
function release(){
 if(stickId===null)return
 stickId=null;gl.stick(0,0);stick.firstElementChild.style.transform=''
}
stick.onpointerdown=e=>{
 if(stickId!==null)return
 e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(stickId);steer(e)
}
stick.onpointermove=steer
stick.onpointercancel=stick.onpointerup=stick.onlostpointercapture=e=>{if(stickId===e.pointerId)release()}
window.addEventListener('blur',release)
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&immersive){immersive=false;document.body.classList.remove('immersive')}})
let compact=tiny()
window.addEventListener('resize',()=>{if(compact!==tiny()){compact=tiny();s.hidden=compact;side()}})
new ResizeObserver(()=>{if(s.view==='plan')plan.draw();else gl?.resize()}).observe(id('stage'))
window.addEventListener('beforeunload',()=>{if(s.view==='plan')commit()})
historyUI();refresh(true)
