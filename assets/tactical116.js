window.ucShop116Enabled=true;
window.ucTactical116=(()=>{
const base={"pulse": [0, 0, 0, 0], "plasma": [15, 0, 0, 0], "railgun": [0, 0, 0, 2], "precision": [8, 0, 0, 0], "shield": [0, 2, 0, 0], "emp": [0, 0, 45, 0], "ion": [10, 1, 0, 0], "arc": [8, 0, 25, 0], "quantum": [16, 0, 12, 0], "photon": [6, 2, 0, 0], "gravity": [4, 0, 40, 0], "fusion": [9, 1, 0, 1], "nova": [12, 0, 20, 1], "singularity": [10, 0, 16, 2]};
const tr=(a,b)=>document.documentElement.lang==='en'?b:a;
function stats(id,level=1){
 const [aim,ammo,slow,double]=base[id]||base.pulse;
 const step=['emp','shield','precision'].includes(id)?0:Math.min(5,Math.max(1,level))-1;
 return {aim:aim+2*step,ammo:ammo+(ammo&&step>=4?1:0),slow:slow+ (slow&&step?2*step:0),double:double+(double&&step>=4?1:0)}
}
function guide(){return tr('Shop · Acquista con titanio, equipaggia un oggetto e potenzia ogni arma fino a V (mira e bonus specifici dell’arma). Prova le armi gratis al Poligono AR in orizzontale. Il Tactical Assistant aggiunge consigli nel Nucleo. I progressi online e offline sono separati.','Shop · Spend titanium, equip one item and upgrade each weapon to V (aim and weapon-specific bonuses). Try weapons for free at the AR Range in landscape. Tactical Assistant adds tips in Core. Online and offline progress is separate.')}
// Presentation only. Each trigger still resolves exactly one existing combat action.
const styles149={
 pulse:['Impulso singolo','Single pulse'],
 plasma:['Sfera di plasma','Plasma orb'],
 railgun:['Raggio perforante','Piercing beam'],
 ion:['Carica ionica','Ion charge'],
 arc:['Archi elettrici','Electric arcs'],
 quantum:['Raffica quantistica','Quantum burst'],
 photon:['Tracce fotoniche','Photon streaks'],
 gravity:['Onda gravitazionale','Gravity wave'],
 fusion:['Scia a fusione','Fusion trail'],
 nova:['Esplosione radiale','Radial burst'],
 singularity:['Implosione','Implosion']
};
function shotLabel(id){return styles149[id]?tr(...styles149[id]):''}
function fx(host,id='pulse',point){
 if(!Object.hasOwn(styles149,id))id='pulse';
 window.ucSound936?.laser(id);
 if(document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
 const low=document.documentElement.dataset.battery946==='yes'||document.documentElement.dataset.quality946==='low';
 const w=host.clientWidth,h=host.clientHeight,x=point?.x??w/2,y=point?.y??h/2;
 const dx=w/2-x,dy=h-y,length=Math.hypot(dx,dy),angle=-Math.atan2(dx,dy);
 const layer=document.createElement('div');
 layer.dataset.shot149=id;layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;color:'+paint8(faction);
 host.append(layer);
 function spark(css,frames,ms,delay=0){
  const node=document.createElement('i');
  node.style.cssText='position:absolute;box-sizing:border-box;left:'+x+'px;top:'+y+'px;box-shadow:0 0 7px currentColor;'+css;
  layer.append(node);
  node.animate(frames,{duration:ms,delay,fill:'both',easing:'ease-out'})
 }
 const ring=(size,delay=0,inward=false,extra='')=>spark('border:2px solid;border-radius:50%;width:'+size+'vmin;height:'+size+'vmin;translate:-50% -50%;'+extra,
 [{transform:inward?'scale(1)':'scale(.08)',opacity:.95},{transform:inward?'scale(.05)':'scale(1)',opacity:0}],320,delay);
 function beam(width,delay=0,offset=0,extra=''){
  spark('height:'+length+'px;width:'+width+'px;margin-left:'+(-width/2)+'px;transform-origin:top;rotate:'+(angle+offset)+'rad;background:linear-gradient(90deg,currentColor,white,currentColor);'+extra,
  [{opacity:1,transform:'scaleX(1.3)'},{opacity:0,transform:'scaleX(.1)'}],205,delay)
 }
 function bolt(size,delay=0,offset=0,extra=''){
  spark('width:'+size+'px;height:'+size+'px;translate:-50% -50%;border-radius:50%;background:radial-gradient(white 12%,currentColor 55%,transparent 72%);'+extra,
   [{transform:'translate('+(dx+offset)+'px,'+dy+'px) scale(1.5)'},{transform:'translate(0,0)',offset:.8},{opacity:0,transform:'scale(.4)'}],185,delay)
 }
 switch(id){
  case 'pulse':bolt(13);ring(11,110);break;
  case 'plasma':bolt(39);ring(24,125,false,'background:currentColor;opacity:.5');break;
  case 'railgun':beam(6);beam(20,0,0,'background:linear-gradient(90deg,currentColor,transparent 12% 88%,currentColor)');break;
  case 'ion':ring(29,0,true,'border-style:dashed');beam(12,180);ring(14,195);break;
  case 'arc':
   for(const a of [-.055,.055])beam(36,a>0?45:0,a,'background:currentColor;filter:drop-shadow(0 0 3px white);clip-path:polygon(50% 0,12% 28%,68% 24%,4% 62%,70% 59%,50% 100%,85% 55%,21% 58%,85% 20%,28% 24%)');
   break;
  case 'quantum':for(const i of [-1,0,1])bolt(17,(i+1)*50,i*110,'border-radius:20%;border:1px solid white');break;
  case 'photon':for(let i=0;i<4;i++)beam(3,i*65,i%2?.04:-.04);break;
  case 'gravity':for(const i of [0,1,2])ring(34,i*70,true,'scale:1 .38;rotate:-18deg');break;
  case 'fusion':beam(11,0,0,'background:linear-gradient(currentColor,transparent);border-radius:100%');bolt(26);ring(26,140);ring(16,190);break;
  case 'nova':
   beam(4);ring(36,65);
   for(let i=0;i<(low?6:12);i++)spark('width:3px;height:7vmin;rotate:'+i*(low?60:30)+'deg;transform-origin:top;background:white',
    [{transform:'translateY(0)'},{opacity:0,transform:'translateY(15vmin)'}],250,70);
   break;
  case 'singularity':ring(38,0,true,'border-style:dotted');ring(23,60,true,'rotate:32deg;scale:1 .45');
   spark('width:12vmin;height:12vmin;translate:-50% -50%;background:#000;border-radius:50%;border:2px solid;box-shadow:0 0 15px currentColor,inset 0 0 8px currentColor',
    [{transform:'scale(.1)'},{transform:'scale(1)'},{transform:'scale(0)'}],420);break
 }
 setTimeout(()=>layer.remove(),530)
}
async function assist(host){
 host.querySelector('.assistant116')?.remove();
 if(!window.ucShop116Enabled)return;
 const el=document.createElement('aside'),online=!!window.onlineMode91,team=faction;
 el.style.setProperty('--accent116',paint8(team));el.className='assistant116';el.translate=false;
 if(host.id==='base')host.prepend(el);else host.append(el);
 try{
  const lv=await window.assistantLevel116();
  if(!lv||!el.isConnected||online!==!!window.onlineMode91||team!==faction)return el.remove();
  const tips=[],add=(rank,label)=>tips.push({rank,label}),available=!online||onlineReady91;
  const near=available&&ready7&&atlas7&&atlas7.getZoom()>=10?targets8(atlas7.getCenter().toArray()):[];
  const free=near.find(x=>owner8(x.sector)<0);
  if(free)add(40,tr('Conquista il settore neutrale ','Capture neutral sector ')+free.sector+' · '+Math.round(free.dist)+tr(' m dal centro mappa',' m from map center'));
  if(lv>=2&&available){try{await ucDefense117.tips(add)}catch{}
   const t=defenseState955(state8.cells,team,online,online?ucOnline91.profile()?.id:null).find(t=>t.risk!=='low'&&t.level<10);
   if(t)add(t.risk==='high'?95:45,tr('Rinforza ','Reinforce ')+t.key+' · LV '+t.level+' · '+t.cost+' Ti')
  }
  if(lv>=3&&available){
   const lm=online?near.map(x=>window.ucLandmarks980?.bonusFor(x.sector)).find(Boolean):null;
   if(lm)add(55,tr('Landmark attivo ','Active landmark ')+lm.name+' · +'+lm.bonus_percent+'%');
   const drop=supplyDrops956()[0];if(drop)add(50,tr('Raccogli ','Collect ')+drop.reward+' Ti · '+drop.key)
  }
  if(lv>=4&&available){
   if(online){
    const goal=near.filter(x=>owner8(x.sector)<0).map(x=>({...x,rate:triangles145(x.sector,team,true).reduce((s,t)=>s+t.rate,0)})).sort((a,b)=>b.rate-a.rate||a.dist-b.dist)[0];
    if(goal?.rate)add(88,tr('Chiudi la triangolazione in ','Complete a triangle at ')+goal.sector+' · '+Math.round(goal.dist)+tr(' m dal centro mappa · Totale campi ',' m from map center · Field total ')+goal.rate+' Ti/h')
   }
   const n=network970(team),bridge=n.expansion.find(x=>owner8(x.key)<0);
   if(bridge)add(bridge.networks>1?90:35,tr('Collega le torri tramite ','Link towers via ')+bridge.key+' · '+bridge.links+(bridge.links===1?tr(' collegamento',' link'):tr(' collegamenti',' links')));
   if(n.strategic.size)add(80,tr('Proteggi il nodo ','Protect node ')+[...n.strategic][0])
  }
  if(lv>=5){
   const enemy=near.filter(x=>state8.cells[x.sector]?.owner>=0&&owner8(x.sector)!==team).sort((a,b)=>state8.cells[a.sector].level-state8.cells[b.sector].level)[0];
   if(enemy)add(60,tr('Valuta un attacco a ','Consider attacking ')+enemy.sector+' · LV '+state8.cells[enemy.sector].level);
   let tasks=[];
   if(online){try{tasks=(await ucOnline91.missions()).missions}catch{}}
   else{const m=daily83();tasks=tasks83.map(([id,,goal])=>({eligible:m[id].length>=goal,claimed:m.claimed.includes(id),progress:m[id].length,goal}))}
   const mission=tasks.filter(x=>!x.claimed&&x.goal>0).sort((a,b)=>Number(b.eligible&&b.progress>=b.goal)-Number(a.eligible&&a.progress>=a.goal)||b.progress/b.goal-a.progress/a.goal)[0];
   if(mission?.eligible&&mission.progress>=mission.goal)add(100,tr('Riscatta la missione completata','Claim your completed mission'));
   else if(mission?.goal&&mission.progress<mission.goal)add(65,tr('Completa la missione più avanzata','Finish your closest mission')+' · '+mission.progress+'/'+mission.goal);
   tips.sort((a,b)=>b.rank-a.rank)
  }
  if(!el.isConnected||online!==!!window.onlineMode91)return el.remove();
  const title=document.createElement('strong');title.textContent='Tactical Assistant · '+['Scout','Sentinel','Pathfinder','Strategist','Oracle'][lv-1];el.append(title);
  if(!tips.length)add(0,tr('Nessuna opportunità rilevata nei dati disponibili.','No opportunities found in the available data.'));
  for(const [i,t] of tips.entries()){const p=document.createElement('p');p.textContent=(lv===5&&!i&&t.rank?tr('Priorità · ','Priority · '):'')+t.label;el.append(p)}
  const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith(tr('it','en')));
  if(voice){const b=document.createElement('button');b.textContent=tr('Ascolta / Ferma','Listen / Stop');b.onclick=()=>{if(speechSynthesis.speaking)return speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(tips.map(t=>t.label).join('. '));u.voice=voice;u.lang=voice.lang;speechSynthesis.speak(u)};el.append(b)}
 }catch{el.remove()}
}
return {guide:()=>guide()+' '+ucDefense117.guide(),stats,assist,fx,shotLabel}
})();

// Training owns a single small 3D viewport. No world, account or inventory writes.
window.droneTraining148=function(d,mode,weapon,level,tr,close){
 const find=s=>d.querySelector(s),fire=find('.demoFire1011'),hint=find('.demoHint1011'),aim=find('.demoReticle1011');
 const make=(cls,tag='div',parent=d)=>{const e=document.createElement(tag);e.className=cls;e.translate=false;parent.append(e);return e};
 const stage=make('flight148'),target=make('target148','div',stage),bar=make('hp148','progress',target);
 const hud=make('hud148'),shield=make('shield148'),result=make('result148');
 result.hidden=true;d.classList.add('training148');
 const stats=ucTactical116.stats(weapon,level),survive=mode==='survival',count={rookie:3,veteran:5,elite:8}[mode];
 const landscape=matchMedia('(orientation: landscape)'),low=document.documentElement.dataset.battery946==='yes'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const key='uc.drone148.'+mode;
 let renderer,scene,cam,drone,eye,rotors=[];
 try{
  const T=THREE;
  renderer=new T.WebGLRenderer({alpha:true,antialias:!low});
  renderer.setSize(low?144:240,low?90:150,false);target.append(renderer.domElement);
  scene=new T.Scene();cam=new T.PerspectiveCamera(32,1.6,.1,30);cam.position.z=6;
  drone=new T.Group();scene.add(drone,new T.HemisphereLight(0xd0eeff,0x443463,1.6));
  const sun=new T.DirectionalLight(0xffffff,2.4);sun.position.set(3,5,4);scene.add(sun);
  const dark=new T.MeshPhongMaterial({color:0x263446,specular:0xaaccff,shininess:30,flatShading:true});
  const metal=new T.MeshPhongMaterial({color:0x8597ae,specular:0xffffff,shininess:65,flatShading:true});
  eye=new T.MeshBasicMaterial({color:0xff405e});
  const led=new T.MeshBasicMaterial({color:0x69edff});
  function part(geometry,material,x,y,z,sx=1,sy=1,sz=1){
   const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);drone.add(m);return m
  }
  const hull=new T.IcosahedronGeometry(1,1);
  part(hull,dark,0,0,0,1.04,.7,.74);
  part(hull,metal,0,.29,.02,.93,.47,.68);
  part(new T.TorusGeometry(.38,.095,6,24),metal,0,0,.69);
  part(hull,eye,0,0,.8,.29,.29,.16);
  part(hull,led,0,0,.96,.095,.095,.05);
  for(const s of [-1,1]){
   part(hull,dark,s*1.22,.14,0,.95,.18,.28).rotation.z=s*.21;
   part(hull,metal,s*1.87,.18,0,.5,.36,.63);
   part(hull,led,s*1.87,-.18,0,.23,.17,.22);
   for(const [r,m] of [[.62,dark],[.52,led]]){
    const ring=part(new T.TorusGeometry(r,r>.6?.1:.035,5,24),m,s*1.87,.58,0);ring.rotation.x=1.27
   }
   rotors.push(part(hull,metal,s*1.87,.58,0,.51,.035,.085))
  }
 }catch{
  drone=null;renderer?.domElement.remove();
  const img=make('fallback148','img',target);img.alt='';img.src='./assets/tower-defense-117-assets/guardian_drone-eclipse.webp'
 }
 let armor,wave,kills,shots,hits,score,energy,hp,limit,t,age,last,frame,ended,delay,nextAttack,lastShot,x,y,ax,ay,phase,rank;
 const accuracy=()=>shots?Math.round(hits*100/shots):0;
 function move(a,b){ax=a;ay=b;aim.style.left=a+'px';aim.style.top=b+'px'}
 function spawn(){
  rank=survive?Math.min(10,wave+1):({rookie:1,veteran:2,elite:3})[mode];
  bar.max=hp=2+rank;bar.value=hp;age=0;phase=Math.random()*6.28;
  limit=Math.max(6,16-rank*2);nextAttack=Math.max(1.6,4-rank*.35);
  target.hidden=false
 }
 function finish(win){
  ended=true;target.hidden=true;fire.disabled=true;result.hidden=false;result.replaceChildren();
  let best=score;
  try{best=Math.max(score,Number(localStorage.getItem(key))||0);localStorage.setItem(key,String(best))}catch{}
  const lines=[win?tr('Missione completata','Mission complete'):tr('Simulazione conclusa','Training over'),
   tr('Droni abbattuti','Drones destroyed')+' '+kills+' · '+tr('Precisione','Accuracy')+' '+accuracy()+'%',
   tr('Tempo','Time')+' '+t.toFixed(1)+' s · '+tr('Punti','Score')+' '+score+' · '+tr('Record locale','Local best')+' '+best];
  lines.forEach((v,i)=>make('',i?'p':'strong',result).textContent=v);
  for(const [label,action] of [[tr('Riprova','Retry'),start],[tr('Esci','Exit'),close]]){
   const b=make('','button',result);b.textContent=label;b.onclick=action
  }
 }
 function hitPlayer(loss){
  const absorbed=Math.min(armor,loss);armor-=absorbed;
  energy=Math.max(0,energy-loss+absorbed);
  if(!low)shield.animate([{opacity:1},{opacity:0}],{duration:380});
  if(!energy)finish(false)
 }
 function shoot(){
  if(ended||delay>0||!landscape.matches||t-lastShot<Math.max(.09,.18-stats.ammo*.015))return;
  lastShot=t;shots++;
  ucTactical116.fx(d,weapon,{x:ax,y:ay});
  const r=target.offsetWidth*(.36+stats.aim/200);
  if(Math.hypot((ax-x)/r,(ay-y)/(r*.67))>1)return;
  hits++;hp-=1+(shots<=stats.double?1:0);bar.value=Math.max(0,hp);score+=10;
  if(!low)target.animate([{filter:'brightness(3)'},{filter:'none'}],{duration:140});
  if(hp>0)return;
  kills++;score+=100+Math.ceil((limit-age)*4);delay=.55;target.hidden=true;
  const burst=make('burst148','div',stage);burst.style.left=x+'px';burst.style.top=y+'px';
  setTimeout(()=>burst.remove(),500)
 }
 function tick(now){
  if(ended)return;
  const dt=(now-last)/1000;
  if(!landscape.matches){last=now;frame=requestAnimationFrame(tick);return}
  if(dt<(low?.044:.029)){frame=requestAnimationFrame(tick);return}
  last=now;t+=dt;
  if(delay>0){
   delay-=dt;
   if(delay<=0){
    if(kills===count)return finish(true);
    if(survive&&kills%3===0){wave++;armor=20;energy=Math.min(100,energy+10)}
    spawn()
   }
  }else{
   age+=dt;
   if(age>=limit){hitPlayer(35);age=0;nextAttack=3}
   if((survive||mode==='elite')&&age>=nextAttack){
    nextAttack+=Math.max(1.6,4-rank*.35);
    const bolt=make('bolt148','div',stage);bolt.style.left=x+'px';bolt.style.top=y+'px';
    if(!low)bolt.animate([{transform:'scale(1)'},{transform:'translate('+(stage.clientWidth/2-x)+'px,'+(stage.clientHeight*.8-y)+'px) scale(3)'}],{duration:290});
    setTimeout(()=>bolt.remove(),300);hitPlayer(12+rank)
   }
   if(ended)return;
   const a=phase+t*(.42+.24*rank)*(1-stats.slow/100),evasion=rank>1?.07*Math.sin(a*2.7):0;
   x=stage.clientWidth*(.5+.29*Math.sin(a)+evasion);y=stage.clientHeight*(.48+.145*Math.cos(a*1.63)+evasion*.5);
   target.style.left=x+'px';target.style.top=y+'px';
   if(drone&&renderer){
    drone.rotation.set(.16*Math.sin(a*2),-.36*Math.sin(a),-.2*Math.cos(a));
    rotors.forEach(m=>m.rotation.y=t*21);eye.color.setHex(Math.sin(t*7)>0?0xff455d:0xffab77);
    renderer.render(scene,cam)
   }
  }
  hud.textContent=tr('Energia ','Energy ')+energy+'% · '+tr('Scudo ','Shield ')+armor+' · '+(survive?tr('Ondata ','Wave ')+wave+' · ':'')+tr('Droni ','Drones ')+kills+(survive?'':'/'+count)+'  ·  '+Math.max(0,Math.ceil(limit-age))+' s';
  hint.textContent=score+' PT · '+accuracy()+'% · '+Math.floor(t)+' s';
  frame=requestAnimationFrame(tick)
 }
 function start(){
  ended=false;wave=1;kills=shots=hits=score=t=delay=0;lastShot=-1;energy=100;armor=20;
  fire.disabled=false;result.hidden=true;move(stage.clientWidth/2,stage.clientHeight/2);spawn();
  last=performance.now()-50;tick(performance.now())
 }
 let drag=null;
 const point=e=>{const b=stage.getBoundingClientRect();move(e.clientX-b.left,e.clientY-b.top)};
 stage.onpointerdown=e=>{if(!e.isPrimary)return;drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId);point(e)};
 stage.onpointermove=e=>{if(e.isPrimary&&(drag||e.pointerType==='mouse'))point(e)};
 stage.onpointerup=e=>{if(!e.isPrimary||!drag)return;point(e);if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<10)shoot();drag=null};
 stage.onpointercancel=()=>{drag=null};
 fire.textContent=tr('FUOCO','FIRE');fire.onclick=shoot;
 start();
 return ()=>{ended=true;cancelAnimationFrame(frame);scene?.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});renderer?.dispose();renderer?.forceContextLoss()}
};
