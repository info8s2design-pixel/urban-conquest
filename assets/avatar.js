const el6=id=>document.getElementById(id),P6=el6('pilot'),old6=document.querySelector('main'),V=el6('view6')

let profile6={alias:'Agente',kits:[0,0,0,0],visited:['0,0']},mode6=0,refresh6=()=>{},redraw6=()=>{}
try{profile6=JSON.parse(localStorage.getItem('uc.pilot07'))||profile6}catch{}
function save6(){try{localStorage.setItem('uc.pilot07',JSON.stringify(profile6))}catch{el6('save6').textContent='Il browser non consente il salvataggio locale.'}}
el6('alias6').value=profile6.alias
el6('alias6').oninput=e=>{profile6.alias=e.target.value.trim()||'Agente';save6()}
el6('alias6').onblur=e=>e.target.value=profile6.alias
function stats6(){
 let xp=d.w*100,lv=Math.floor(xp/300)+1
 el6('rank6').textContent='LV '+lv+'   ·   '+(typeof agentRank953==='function'?agentRank953(lv)[1]:['Recluta','Caporale','Sergente','Tenente','Capitano','Comandante'][Math.min(5,Math.floor((lv-1)/2))])
 el6('xp6').textContent=xp+' XP';el6('progress6').style.width=xp%300/3+'%'
 el6('wins6').textContent=d.w;el6('ti6').textContent=d.ti;el6('visits6').textContent=profile6.visited.length;if(typeof renderEvolution953==='function')renderEvolution953(el6('agentEvolution953'))
}
function change6(i){
 mode6=0
 el6('help6').textContent='Trascina per ruotare il personaggio'
 el6('status6').textContent='HANGAR  /  3D';redraw6()
}
function style6(f,k){
 if(lockId81>=0&&f!==lockId81)return
 if(k!=null){profile6.kits[f]=k;if(window.visual96)visual96('view6',false)}
 choose(f,part);save6()
 P6.style.setProperty('--a',colors[f]);el6('f6').textContent=teams[f]
 el6('pick6').innerHTML=teams.map((n,i)=>'<button class="'+(f===i?'active':'')+'" disabled><span style="background-position-x:'+i*100/3+'%"></span>'+n+'</button>').join('')
 const poster=getComputedStyle(document.querySelector('#teams span')).backgroundImage
 el6('pick6').querySelectorAll('span').forEach(e=>e.style.backgroundImage=poster)
 el6('helm6').innerHTML=['Standard','Ricognitore','Cresta'].map((n,i)=>'<button class="'+(profile6.kits[f]===i?'active':'')+'" onclick="style6(faction,'+i+')">'+n+'</button>').join('')
 refresh6();stats6()
}
function openBase6(){P6.hidden=true;old6.hidden=false;window.dispatchEvent(new Event('resize'));window.scrollTo(0,0)}
function closeBase6(){if(playing)home();P6.hidden=false;style6(faction);old6.hidden=true;redraw6();window.scrollTo(0,0)}
try{
const T=THREE,R=new T.WebGLRenderer({antialias:true,alpha:true}),S=new T.Scene(),C=new T.PerspectiveCamera(36,1,.03,100),actor=new T.Group(),room=new T.Group(),board=new T.Group()
V.append(R.domElement);S.add(room,board,actor)
R.setPixelRatio(window.ucPerf946?.ratio(1.7)??Math.min(1.7,devicePixelRatio))
let J={},robot,angle=.2,grab=null,phase=0,last=0,tiles=[],to=new T.Vector3(),pos=to.clone(),goal='0,0',yaw=0
function material(id){
 return new T.MeshStandardMaterial({color:id==='Signal'?colors[faction]:id==='Graphite'?0x213447:0x9ab3cf,side:T.DoubleSide,roughness:.28,metalness:.72,emissive:id==='Signal'?colors[faction]:0,emissiveIntensity:.75})
}
function add(g,id,v){let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(v,3));a.computeVertexNormals();g.add(new T.Mesh(a,material(id)))}
function clean(g){g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});g.clear()}
function disk(g,x,y,z,r,h,c,n=64){
 let obj=new T.Mesh(new T.CylinderGeometry(r,r,h,n),new T.MeshStandardMaterial({color:c,roughness:.54,metalness:.3}));obj.position.set(x,y,z);g.add(obj);return obj
}
const light=new T.HemisphereLight(0xe4f6ff,0x69728d,1.65);S.add(light)
for(let [x,y,z,c,p] of [[4,7,3,0xf2f9ff,2.3],[-3,2,-3,0x59dfff,3.8],[-1,0,4,0xa9d2fa,1.1]]){let o=new T.DirectionalLight(c,p);o.position.set(x,y,z);S.add(o)}
const rim=new T.PointLight(0x43eaff,4,4);rim.position.set(1,1.35,-1);S.add(rim)
refresh6=()=>{
 clean(actor);clean(room);clean(board);tiles=[];J={}
 for(let p of models6[faction].parts){
  let g=J[p.id]=new T.Group();g.position.fromArray(p.pivot);(J[p.parent]||actor).add(g)
  for(let m of p.meshes)add(g,m.id,m.v)
  if(p.id.startsWith('Kit'))g.visible=p.id==='Kit'+profile6.kits[faction]
 }
 if(robot){S.remove(robot);clean(robot)}
 robot=new T.Group();S.add(robot);for(let [n,v] of Object.entries(scouts6[faction]))add(robot,n,v)
 rim.color.set(colors[faction])
 for(const radius of [.75,.98]){
  const ring=new T.Mesh(new T.TorusGeometry(radius,.012,8,64),new T.MeshBasicMaterial({color:colors[faction]}))
  ring.rotation.x=Math.PI/2;ring.position.y=.008;room.add(ring)
 }
 disk(room,0,-.078,0,.982,.12,0x132039)
 disk(room,0,-.025,0,.97,.014,colors[faction]).material.emissive.set(colors[faction])
 disk(room,0,-.01,0,.94,.02,0x152436)
 for(let i=0;i<36;i++){let t=i*Math.PI/18;let mark=new T.Mesh(new T.BoxGeometry(.012,.008,i%3?.031:.076),new T.MeshBasicMaterial({color:colors[faction]}));mark.rotation.y=t;mark.position.set(.82*Math.sin(t),.006,.82*Math.cos(t));room.add(mark)}
 for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){
  if(Math.abs(q+r)>2)continue
  let x=1.732*(q+r/2),z=1.5*r,id=q+','+r
  let a=disk(board,x,-.075,z,.982,.105,0x0d1b32,6);a.material.emissive.set(colors[(q*3+r+12+faction)%4]);a.material.emissiveIntensity=.65
  let t=disk(board,x,-.021,z,.942,.04,0x10253c,6);t.name=id;tiles.push(t)
  for(let i=0;i<3;i++){let u=i*2.094+.3*q,h=.12+.08*((q*r+i+10)%4)
   let o=new T.Mesh(new T.BoxGeometry(.19,h,.19),new T.MeshStandardMaterial({color:0x375273}));o.position.set(x+.69*Math.cos(u),h/2,z+.69*Math.sin(u));board.add(o)}
 }
 redraw6()
}
let gpsView94=false,gpsYaw152=null,walkBlend152=0
redraw6=()=>{
 R.setPixelRatio(window.ucPerf946?.ratio(1.7)??Math.min(1.7,devicePixelRatio));
 // The profile can be hidden on a direct GPS launch.
 if(gpsView94){
  room.visible=board.visible=false
  actor.scale.setScalar(1);robot.scale.setScalar(.36)
  R.setSize(84,92);C.aspect=84/92
  C.position.set(0,1.35,4.2);C.lookAt(0,1.04,0)
  C.updateProjectionMatrix()
  return
 }
 if(!V.clientWidth||!V.clientHeight)return
 R.setSize(V.clientWidth,V.clientHeight);C.aspect=V.clientWidth/V.clientHeight
 let map=mode6===2
 room.visible=!map;board.visible=map;actor.scale.setScalar(map?.49:1);robot.scale.setScalar(map?.22:.39)
 if(map){let s=Math.max(1,1.09/C.aspect);C.position.set(0,10.6*s,7.4*s);C.lookAt(0,0,0)}
 else {C.position.set(0,1.27,4.14*Math.max(1,.87/C.aspect));C.lookAt(0,1.04,0)}
 C.updateProjectionMatrix()
}
window.rigMode7=on=>{gpsView94=on;gpsYaw152=null;walkBlend152=0;redraw6()};window.addEventListener('resize',redraw6)
window.turn96=dir=>{visual96('view6',false);angle+=dir*.78}
V.onpointerdown=e=>{
 if(V.classList.contains('art96'))return
 if(mode6===2){
  let rect=V.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),C)
  let hit=ray.intersectObjects(tiles)[0];if(hit){to.copy(hit.object.position);to.y=0;goal=hit.object.name}
 }else{grab=e.clientX;V.setPointerCapture(e.pointerId)}
}
V.onpointermove=e=>{if(grab!==null){angle+=(e.clientX-grab)*.012;grab=e.clientX}}
V.onlostpointercapture=()=>grab=null
R.domElement.addEventListener('webglcontextrestored',()=>{redraw6();window.avatarLocate152?.()});
function tick6(t){
 requestAnimationFrame(tick6)
 if(document.hidden||((P6.hidden||V.classList.contains('art96'))&&!(window.gpsActive7&&window.gpsActive7()))||!robot)return
 if(t-last<1000/(gpsView94&&!window.avatarMotion152?.moving(t)&&!window.avatarFlying174?.()?Math.min(24,window.ucPerf946?.fps()||60):(window.ucPerf946?.fps()||60))-1)return
 let dt=Math.min(.05,(t-last)/1000);last=t
 let map=mode6===2,step=map?to.distanceTo(pos):0,moving=gpsView94?!!window.avatarMotion152?.moving(t):mode6===1||step>.001
 if(step>.001){yaw=Math.atan2(to.x-pos.x,to.z-pos.z);pos.lerp(to,Math.min(1,.88*dt/step))}
 if(map&&to.distanceTo(pos)<.002&&!profile6.visited.includes(goal)){profile6.visited.push(goal);save6();stats6()}
 actor.position.copy(map?pos:new T.Vector3());
 robot.visible=!gpsView94;
 if(gpsView94){const desired=window.avatarAngle152?.()??Math.PI;if(gpsYaw152===null)gpsYaw152=desired;const delta=Math.atan2(Math.sin(desired-gpsYaw152),Math.cos(desired-gpsYaw152));gpsYaw152+=delta*(1-Math.exp(-9*dt));actor.rotation.y=gpsYaw152;window.avatarLocate152?.()}else actor.rotation.y=map?yaw:angle;
 walkBlend152+=(Number(moving)-walkBlend152)*(1-Math.exp(-10*dt))
 for(let tile of tiles){tile.material.emissive.set(colors[faction]);tile.material.emissiveIntensity=tile.name===goal?.45:profile6.visited.includes(tile.name)?.18:0}
 if(walkBlend152>.01)phase=(phase+dt*1.52)%1
 let breath=Math.sin(t*.0026),lift=(-.061-.017*Math.cos(4*Math.PI*phase))*walkBlend152+(-.009+.005*breath)*(1-walkBlend152)
 J.Body.position.y=1.01+lift;J.Body.rotation.y=Math.sin(phase*Math.PI*2)*.08*walkBlend152+.023*breath*(1-walkBlend152);J.Head.rotation.y=-J.Body.rotation.y*.65
 for(let side of ['L','R']){
  let u=(phase+(side==='L'?0:.5))%1,swing=u>.5,frac=swing?2*u-1:2*u
  let z=(swing?-.284*Math.cos(Math.PI*frac):.284-.568*frac)*walkBlend152
  let high=swing?.135*Math.sin(Math.PI*frac)**2*walkBlend152:0
  let h=.854+lift-high,k=Math.acos(T.MathUtils.clamp((h*h+z*z-.442**2-.412**2)/(2*.442*.412),-1,1))
  let a=-Math.atan2(z,h)-Math.atan2(.412*Math.sin(k),.442+.412*Math.cos(k))
  J['Hip'+side].rotation.x=a;J['Knee'+side].rotation.x=k;J['Foot'+side].rotation.x=-a-k
  J['Arm'+side].rotation.x=z*1.31+.075;J['Elbow'+side].rotation.x=-.23-Math.abs(z)*.42
 }
 let desired=new T.Vector3(map?.43:.754,map?.72:1.44,map?-.44:-.09).applyAxisAngle(new T.Vector3(0,1,0),actor.rotation.y).add(actor.position)
 desired.y+=.05*Math.sin(t*.003);robot.position.lerp(desired,1-Math.exp(-7*dt));robot.rotation.y=actor.rotation.y+.18*breath;robot.rotation.z=.075*breath
 R.render(S,C)
}
requestAnimationFrame(tick6)
}catch(err){console.error(err);V.innerHTML='<p>WebGL non disponibile. Prova Chrome con accelerazione grafica attiva.</p>'}
style6(faction);old6.hidden=true;change6(0)
