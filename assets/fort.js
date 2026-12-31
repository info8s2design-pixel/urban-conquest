
const $=id=>document.getElementById(id),key='uc.fort07',fresh=()=>({ti:240,l:[1,1,1],w:0})
let d=fresh(),spin=true,raf,tries,hits,playing=false,x,start,valid=0
try{d=JSON.parse(localStorage.getItem(key))||d}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(d))}catch{$('storage').textContent='Solo questa sessione'}}
const corePrices934=[0,120,200,320,450,600,800,1000,1250,1500,1800,2150,2500,3000,3500,4200,5000,6000,7500,10000,0],coreGain934=l=>60+20*Math.min(l,4)+5*Math.max(l-4,0),coreAmmo934=l=>5+Math.min(l,4)+Math.floor(Math.max(l-4,0)/4),coreRadar934=l=>10+1.5*Math.min(l,4)+.25*Math.max(l-4,0),coreTier934=l=>l===20?'Supremo':l>=15?'Leggendario':l>=10?'Elite':l>=5?'Avanzato':'Base';
const cost=i=>corePrices934[d.l[i]],gain=()=>coreGain934(d.l[0]),ammo=()=>coreAmmo934(d.l[1]),radius=()=>coreRadar934(d.l[2])
function draw(){
 $('wallet').textContent=d.ti+' Ti'
 $('list').innerHTML=['Estrattore','Scudo','Radar'].map((n,i)=>'<article><i>'+['◈','⬡','◎'][i]+'</i><div><strong>'+n+'</strong>　<b>LV '+d.l[i]+'</b><small>'+[gain()+' Ti per vittoria',ammo()+' impulsi per sfida',radius().toLocaleString('it')+'% di raggio di aggancio'][i]+' · '+coreTier934(d.l[i])+'</small><progress max="20" value="'+d.l[i]+'"></progress></div><button aria-label="Potenzia '+n+'" onclick="buy('+i+')" '+(!cost(i)||d.ti<cost(i)?'disabled':'')+'>'+(cost(i)?'↑ '+cost(i)+' Ti':'MAX')+'</button></article>').join('')
 $('storage').textContent='Vittorie '+d.w+' · Locale 0.9.50';save()
}
function buy(i){let c=cost(i);if(playing||!c||d.ti<c)return;d.ti-=c;d.l[i]++;draw();$('note').textContent=['Estrattore','Scudo','Radar'][i]+' al livello '+d.l[i]+'  ·  −'+c+' Ti'}
function home(msg='Pronto per una nuova battaglia'){
 playing=false;cancelAnimationFrame(raf);$('base').hidden=false;$('battle').hidden=true;$('note').textContent=msg;draw()
}
async function resetGame(){if(await ask177(tr177('Azzerare i progressi?','Reset progress?'),tr177('Perderai base, vittorie e territori locali.','You will lose your local base, victories and territories.'),tr177('Azzera','Reset'))){state8={cells:{},collected:{},day:day8()};won7={};store8();try{localStorage.removeItem('uc.win7')}catch{};signature8=gridState8='';d=fresh();home('Base ripristinata')}}
draw()
let faction=0,part=0,showMesh=null,lockId81=-1
try{let stored=localStorage.getItem('uc.lock81');if(stored!==null&&/^[0-3]$/.test(stored))lockId81=Number(stored)}catch{}
const teams=['NEXUS','INFERNO','VENOM','ECLIPSE'],colors=['#32e7ff','#ff614f','#49fa94','#c387ff'],types=['Fort','Scout','Core','Armor','Crest']
try{faction=Number(localStorage.uc07team)||0}catch{}
if(lockId81>=0)faction=lockId81
function choose(f,i){
 if(lockId81>=0&&f!==lockId81)return
 faction=f;part=i;try{localStorage.uc07team=f}catch{}
 document.documentElement.style.setProperty('--a',colors[f]);$('fac').textContent=teams[f];$('role').textContent=['Tecnologia e difesa','Potenza e assalto','Risorse e rigenerazione','Infiltrazione e controllo'][f]
 $('teams').innerHTML=teams.map((n,k)=>'<button class="'+(k===f?'on':'')+'" disabled><span style="background-position-x:'+k*100/3+'%"></span><strong>'+n+'</strong></button>').join('')
 $('tabs').innerHTML=['Base','Drone','Nucleo','Armatura','Stemma'].map((n,k)=>'<button class="'+(i===k?'on':'')+'" onclick="choose(faction,'+k+');visual96(\'stage\',false)">'+n+'</button>').join('')
 if(showMesh)showMesh()
}
choose(faction,0)
try{
 const stage=$('stage'),ren=new THREE.WebGLRenderer({alpha:true,antialias:true}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,50),fort=new THREE.Group(),geo=UC_FORT_MODELS
 stage.appendChild(ren.domElement);scene.add(fort);cam.position.set(0,2.1,3.8);cam.lookAt(0,.47,0)
 const catalog=geo
 showMesh=()=>{
 while(fort.children.length){const o=fort.children[0];o.geometry.dispose();o.material.dispose();fort.remove(o)}
 if(part===2){
  fort.rotation.set(0,0,0);fort.scale.setScalar(1)
  const cyan=colors[faction]
  function mesh(shape,material,y){
   const obj=new THREE.Mesh(shape,material);obj.position.y=y;fort.add(obj);return obj
  }
  function base(r,y,h,c,glow=false){
   const m=glow?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshStandardMaterial({color:c,metalness:.65,roughness:.32})
   return mesh(new THREE.CylinderGeometry(r,r*1.04,h,8),m,y)
  }
  base(1,-.77,.16,0x263850);base(.95,-.66,.045,cyan,true);base(.88,-.58,.12,0x1f3145)
  base(.59,-.49,.07,0x658495);base(.51,-.445,.03,cyan,true)
  const evolution=Math.max(1,Math.min(20,Math.floor(d.l.reduce((a,b)=>a+b,0)/3))),tier=Math.floor(evolution/5);for(let j=0;j<tier;j++){const ring=mesh(new THREE.TorusGeometry(.67+j*.065,.025,6,40),new THREE.MeshBasicMaterial({color:cyan}),-.24+j*.19);ring.rotation.x=Math.PI/2;ring.name='evolutionRing'}
  const gem=mesh(new THREE.OctahedronGeometry(.46+tier*.025),new THREE.MeshStandardMaterial({color:cyan,emissive:cyan,emissiveIntensity:.39,metalness:.42,roughness:.14,flatShading:true}),.31)
  gem.scale.y=1.42;gem.name='prism'
  const wire=mesh(new THREE.OctahedronGeometry(.465+tier*.025),new THREE.MeshBasicMaterial({wireframe:true,color:0xffffff}),.31)
  wire.scale.y=1.42;wire.name='prism'
  for(let n=0;n<4;n++){
   const a=Math.PI*n/2
   for(const [r,y,h,c,glow] of [[.11,-.04,1,0x37536c,false],[.115,.46,.05,cyan,true],[.084,.57,.17,0x7394af,false]]){
    const o=base(r,y,h,c,glow);o.position.x=.77*Math.cos(a);o.position.z=.77*Math.sin(a)
   }
  }
  cam.position.set(0,1.52,3.8);cam.lookAt(0,0,0);return
 }
 const data=catalog[teams[faction]+types[part]]
 fort.rotation.set(0,0,0);fort.scale.setScalar(1)
 for(let name in data){let mesh=new THREE.BufferGeometry();mesh.setAttribute('position',new THREE.Float32BufferAttribute(data[name],3));mesh.computeVertexNormals()
 let mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:name==='Signal'?colors[faction]:name==='Graphite'?0x1b3754:0x8aaed0,metalness:.68,roughness:.28,emissive:name==='Signal'?colors[faction]:0x000000,emissiveIntensity:.72})
 fort.add(new THREE.Mesh(mesh,mat))}
 let box=new THREE.Box3().setFromObject(fort),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3())
 for(const obj of fort.children)obj.position.sub(center)
 fort.scale.setScalar(1.95/Math.max(size.x,size.y,size.z))
 const a=[.47,.47,.12,.08,0][part];cam.position.set(0,4*Math.sin(a),4*Math.cos(a));cam.lookAt(0,0,0)
 }
 showMesh()
 scene.add(new THREE.HemisphereLight(0xcfeeff,0x497ba2,1.8))
 for(let a of [[4,7,3,0xdcfaff,2.5],[-4,3,-4,0x18aaff,5],[0,2,4,0x93cbff,1.3]]){let l=new THREE.DirectionalLight(a[3],a[4]);l.position.set(...a.slice(0,3));scene.add(l)}
 function resize(){if(!stage.clientWidth)return;cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();ren.setPixelRatio(window.ucPerf946?.ratio(2)??Math.min(2,devicePixelRatio));ren.setSize(stage.clientWidth,stage.clientHeight)}
 resize();window.addEventListener('resize',resize)
 let last;stage.onpointerdown=e=>{last=e.clientX;spin=false;stage.setPointerCapture(e.pointerId)}
 stage.onpointermove=e=>{if(!spin){fort.rotation.y+=(e.clientX-last)*.012;last=e.clientX}}
 stage.onlostpointercapture=()=>spin=true
 $('note').textContent='Trascina per ruotare il modello'
 let lastFort946=0;function animate(t=performance.now()){requestAnimationFrame(animate);if(document.hidden||document.querySelector("main").hidden||stage.classList.contains('art96'))return;if(t-lastFort946<1000/(window.ucPerf946?.fps()||60)-1)return;const dt=Math.min(100,t-lastFort946);lastFort946=t;if(spin&&part<3&&!window.ucPerf946?.reduced())fort.rotation.y+=.003*dt/16.67;if(part===2&&!window.ucPerf946?.reduced())for(const obj of fort.children)if(obj.name==='prism'){obj.position.y=.31+Math.sin(performance.now()/610)*.065;obj.rotation.y=performance.now()/1750}ren.render(scene,cam)}requestAnimationFrame(animate)
}catch(e){$('stage').innerHTML='<img alt="Roccaforte" src="'+getComputedStyle(document.querySelector("#teams span")).backgroundImage.slice(5,-2)+'">';$('note').textContent='WebGL non disponibile · Modello statico'}
